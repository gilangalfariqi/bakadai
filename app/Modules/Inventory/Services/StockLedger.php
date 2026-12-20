<?php

declare(strict_types=1);

namespace App\Modules\Inventory\Services;

use App\Models\InventoryBalance;
use App\Models\ProductBundle;
use App\Models\ProductVariant;
use App\Models\StockMovement;
use App\Models\Warehouse;
use App\Modules\Inventory\Enums\StockMovementType;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class StockLedger
{
    /**
     * Record a single variant movement atomically.
     */
    public function record(
        Warehouse $warehouse,
        ProductVariant $variant,
        StockMovementType $type,
        int $quantity,
        ?int $unitCostMinor = null,
        ?string $referenceType = null,
        ?string $referenceId = null,
        ?string $referenceCode = null,
        ?string $notes = null,
        ?string $userId = null,
        bool $allowNegativeOnOfflineSync = false,
    ): StockMovement {
        return $this->recordBatch(
            warehouse: $warehouse,
            type: $type,
            lines: [[
                'product_variant_id' => $variant->id,
                'quantity' => $quantity,
                'unit_cost_minor' => $unitCostMinor,
            ]],
            referenceType: $referenceType,
            referenceId: $referenceId,
            referenceCode: $referenceCode,
            notes: $notes,
            userId: $userId,
            allowNegativeOnOfflineSync: $allowNegativeOnOfflineSync,
        )->firstOrFail();
    }

    /**
     * Explode a ProductBundle into its physical bundle_items and deduct stock atomically.
     *
     * @return Collection<int, StockMovement>
     */
    public function recordBundleOutbound(
        Warehouse $warehouse,
        ProductBundle $bundle,
        int $bundleQty,
        StockMovementType $type = StockMovementType::OutSaleOnline,
        ?string $referenceType = null,
        ?string $referenceId = null,
        ?string $referenceCode = null,
        ?string $notes = null,
        ?string $userId = null,
        bool $allowNegativeOnOfflineSync = false,
    ): Collection {
        if ($bundleQty <= 0) {
            throw ValidationException::withMessages(['quantity' => 'Jumlah bundle harus lebih dari 0.']);
        }

        $bundle->loadMissing('items');

        if ($bundle->items->isEmpty()) {
            throw ValidationException::withMessages(['bundle' => 'Paket bundling tidak memiliki item varian.']);
        }

        $lines = $bundle->items->map(fn ($item): array => [
            'product_variant_id' => $item->product_variant_id,
            'quantity' => $item->qty_per_bundle * $bundleQty,
            'unit_cost_minor' => null,
        ])->values()->all();

        return $this->recordBatch(
            warehouse: $warehouse,
            type: $type,
            lines: $lines,
            referenceType: $referenceType ?? 'product_bundle',
            referenceId: $referenceId ?? $bundle->id,
            referenceCode: $referenceCode ?? $bundle->bundle_sku,
            notes: $notes ?? "Explode Bundle: {$bundle->name} (×{$bundleQty})",
            userId: $userId,
            allowNegativeOnOfflineSync: $allowNegativeOnOfflineSync,
        );
    }

    /**
     * Deadlock-free batch stock mutation:
     * 1. Sorts product_variant_id ascending BEFORE acquiring lockForUpdate().
     * 2. Computes Moving Average COGS globally per (organization_id, product_variant_id).
     * 3. Appends immutable StockMovement with balance_after.
     *
     * @param  list<array{product_variant_id: string, quantity: int, unit_cost_minor?: int|null}>  $lines
     * @return Collection<int, StockMovement>
     */
    public function recordBatch(
        Warehouse $warehouse,
        StockMovementType $type,
        array $lines,
        ?string $referenceType = null,
        ?string $referenceId = null,
        ?string $referenceCode = null,
        ?string $notes = null,
        ?string $userId = null,
        bool $allowNegativeOnOfflineSync = false,
    ): Collection {
        if ($lines === []) {
            throw ValidationException::withMessages(['lines' => 'Minimal satu baris barang wajib diisi.']);
        }

        // Merge duplicate variant IDs in the same batch and sort ascending to prevent deadlocks
        /** @var array<string, array{quantity: int, unit_cost_minor: int|null}> $aggregated */
        $aggregated = [];
        foreach ($lines as $line) {
            $qty = (int) $line['quantity'];
            if ($qty <= 0) {
                throw ValidationException::withMessages(['quantity' => 'Kuantitas mutasi harus lebih dari 0.']);
            }

            $vid = $line['product_variant_id'];
            if (! isset($aggregated[$vid])) {
                $aggregated[$vid] = [
                    'quantity' => $qty,
                    'unit_cost_minor' => $line['unit_cost_minor'] ?? null,
                ];
            } else {
                $aggregated[$vid]['quantity'] += $qty;
            }
        }

        ksort($aggregated);
        $sortedVariantIds = array_keys($aggregated);

        return DB::transaction(function () use (
            $warehouse,
            $type,
            $aggregated,
            $sortedVariantIds,
            $referenceType,
            $referenceId,
            $referenceCode,
            $notes,
            $userId,
            $allowNegativeOnOfflineSync,
        ): Collection {
            $orgId = $warehouse->organization_id;

            // Lock variants in deterministic ascending UUID order
            /** @var Collection<string, ProductVariant> $variants */
            $variants = ProductVariant::query()
                ->where('organization_id', $orgId)
                ->whereIn('id', $sortedVariantIds)
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            // Lock existing balances for this warehouse in deterministic ascending order
            /** @var Collection<string, InventoryBalance> $balances */
            $balances = InventoryBalance::query()
                ->where('organization_id', $orgId)
                ->where('warehouse_id', $warehouse->id)
                ->whereIn('product_variant_id', $sortedVariantIds)
                ->orderBy('product_variant_id')
                ->lockForUpdate()
                ->get()
                ->keyBy('product_variant_id');

            /** @var Collection<int, StockMovement> $movements */
            $movements = collect();

            foreach ($sortedVariantIds as $variantId) {
                $variant = $variants->get($variantId);
                if ($variant === null) {
                    throw ValidationException::withMessages([
                        'product_variant_id' => "Varian SKU {$variantId} tidak ditemukan pada organisasi aktif.",
                    ]);
                }

                $qty = $aggregated[$variantId]['quantity'];
                $delta = $type->isInbound() ? $qty : -$qty;

                $balance = $balances->get($variantId);
                if ($balance === null) {
                    $balance = InventoryBalance::query()->create([
                        'organization_id' => $orgId,
                        'warehouse_id' => $warehouse->id,
                        'product_variant_id' => $variantId,
                        'qty_on_hand' => 0,
                        'qty_reserved' => 0,
                    ]);
                }

                $newBalance = $balance->qty_on_hand + $delta;
                $needsDiscrepancyReview = false;

                if ($newBalance < 0) {
                    if (! $allowNegativeOnOfflineSync) {
                        throw ValidationException::withMessages([
                            'stock' => "Stok tidak mencukupi untuk SKU {$variant->sku} (sisa: {$balance->qty_on_hand}, diminta: {$qty}).",
                        ]);
                    }
                    $needsDiscrepancyReview = true;
                }

                // Determine unit cost & recalculate global Moving Average COGS per (organization_id, product_variant_id)
                $effectiveUnitCost = $aggregated[$variantId]['unit_cost_minor'] ?? $variant->avg_unit_cost_minor;

                if ($type->recalculatesMovingAverage() && $delta > 0) {
                    $totalCurrentOrgQty = (int) InventoryBalance::query()
                        ->where('organization_id', $orgId)
                        ->where('product_variant_id', $variantId)
                        ->sum('qty_on_hand');

                    $existingQty = max(0, $totalCurrentOrgQty);
                    $numerator = ($existingQty * $variant->avg_unit_cost_minor) + ($qty * $effectiveUnitCost);
                    $denominator = max(1, $existingQty + $qty);
                    $newAvgCost = (int) round($numerator / $denominator);

                    $variant->update(['avg_unit_cost_minor' => $newAvgCost]);
                } else {
                    $effectiveUnitCost = $variant->avg_unit_cost_minor;
                }

                $balance->update(['qty_on_hand' => $newBalance]);

                $movement = StockMovement::query()->create([
                    'organization_id' => $orgId,
                    'warehouse_id' => $warehouse->id,
                    'product_variant_id' => $variantId,
                    'movement_type' => $type,
                    'quantity_delta' => $delta,
                    'balance_after' => $newBalance,
                    'unit_cost_minor' => $effectiveUnitCost,
                    'total_cost_minor' => $qty * $effectiveUnitCost,
                    'reference_type' => $referenceType,
                    'reference_id' => $referenceId,
                    'reference_code' => $referenceCode,
                    'notes' => $notes,
                    'needs_discrepancy_review' => $needsDiscrepancyReview,
                    'created_by' => $userId,
                    'moved_at' => now(),
                ]);

                $movements->push($movement);
            }

            return $movements;
        });
    }
}
