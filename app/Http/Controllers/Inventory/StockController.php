<?php

declare(strict_types=1);

namespace App\Http\Controllers\Inventory;

use App\Http\Controllers\Controller;
use App\Models\InventoryBalance;
use App\Models\ProductVariant;
use App\Models\SalesChannel;
use App\Models\ShipmentReturnEvidence;
use App\Models\StockMovement;
use App\Models\User;
use App\Models\Warehouse;
use App\Modules\Authorization\Enums\FashionRole;
use App\Modules\Inventory\Enums\StockMovementType;
use App\Modules\Inventory\Services\StockLedger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

final class StockController extends Controller
{
    public function inOutPage(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();
        $orgId = (string) $user->organization_id;

        $this->ensureDefaultWarehouses($orgId);

        $warehouses = Warehouse::query()
            ->where('is_active', true)
            ->orderByDesc('is_default')
            ->orderBy('name')
            ->get(['id', 'code', 'name', 'type', 'is_default']);

        $recentMovements = StockMovement::query()
            ->with(['variant.style', 'variant.colorway', 'warehouse'])
            ->latest('moved_at')
            ->limit(25)
            ->get()
            ->map(fn (StockMovement $m): array => [
                'id' => $m->id,
                'moved_at' => $m->moved_at->toDateTimeString(),
                'movement_type' => $m->movement_type->value,
                'movement_label' => $m->movement_type->labelId(),
                'is_inbound' => $m->movement_type->isInbound(),
                'warehouse_name' => $m->warehouse->name ?? '-',
                'sku' => $m->variant->sku ?? '-',
                'short_code' => $m->variant->short_code ?? '-',
                'style_name' => $m->variant->style->name ?? '-',
                'size_code' => $m->variant->size_code ?? '-',
                'quantity_delta' => $m->quantity_delta,
                'balance_after' => $m->balance_after,
                'reference_code' => $m->reference_code,
                'needs_discrepancy_review' => $m->needs_discrepancy_review,
            ]);

        $movementTypes = array_map(
            static fn (StockMovementType $type): array => [
                'value' => $type->value,
                'label' => $type->labelId(),
                'direction' => $type->isInbound() ? 'IN' : 'OUT',
            ],
            StockMovementType::cases()
        );

        return Inertia::render('stock/in-out', [
            'warehouses' => $warehouses,
            'movementTypes' => $movementTypes,
            'recentMovements' => $recentMovements,
            'canViewCogs' => $this->canViewCogs($user),
        ]);
    }

    public function recordMovement(Request $request, StockLedger $ledger): RedirectResponse
    {
        /** @var array{warehouse_id: string, product_variant_id: string, movement_type: string, quantity: int, unit_cost_minor?: int|null, reference_code?: string|null, notes?: string|null} $validated */
        $validated = $request->validate([
            'warehouse_id' => ['required', 'uuid'],
            'product_variant_id' => ['required', 'uuid'],
            'movement_type' => ['required', Rule::enum(StockMovementType::class)],
            'quantity' => ['required', 'integer', 'min:1'],
            'unit_cost_minor' => ['nullable', 'integer', 'min:0'],
            'reference_code' => ['nullable', 'string', 'max:96'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        /** @var User $user */
        $user = $request->user();
        $warehouse = Warehouse::query()->findOrFail($validated['warehouse_id']);
        $variant = ProductVariant::query()->findOrFail($validated['product_variant_id']);
        $type = StockMovementType::from($validated['movement_type']);

        $movement = $ledger->record(
            warehouse: $warehouse,
            variant: $variant,
            type: $type,
            quantity: $validated['quantity'],
            unitCostMinor: $validated['unit_cost_minor'] ?? null,
            referenceCode: $validated['reference_code'] ?? null,
            notes: $validated['notes'] ?? null,
            userId: $user->id,
        );

        return back()->with(
            'success',
            "Mutasi tercatat ({$type->labelId()}): {$variant->sku} → Saldo akhir {$movement->balance_after} pcs."
        );
    }

    public function balancesPage(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();
        $canViewCogs = $this->canViewCogs($user);
        $selectedVariantId = (string) $request->query('variant_id', '');

        $balances = InventoryBalance::query()
            ->with(['warehouse', 'variant.style', 'variant.colorway'])
            ->orderByDesc('qty_on_hand')
            ->get();

        $totalAssetMinor = 0;

        $rows = $balances->map(function (InventoryBalance $bal) use ($canViewCogs, &$totalAssetMinor): array {
            $variant = $bal->variant;
            $unitCost = $variant->avg_unit_cost_minor;
            $assetValue = max(0, $bal->qty_on_hand) * $unitCost;
            $totalAssetMinor += $assetValue;

            return [
                'id' => $bal->id,
                'warehouse_name' => $bal->warehouse->name ?? '-',
                'warehouse_type' => $bal->warehouse->type ?? '-',
                'product_variant_id' => $bal->product_variant_id,
                'sku' => $variant->sku,
                'short_code' => $variant->short_code,
                'style_name' => $variant->style->name ?? '-',
                'color_name' => $variant->colorway->color_name ?? '-',
                'hex_code' => $variant->colorway->hex_code ?? '#1F2937',
                'size_code' => $variant->size_code,
                'is_core_size' => $variant->is_core_size,
                'qty_on_hand' => $bal->qty_on_hand,
                'reorder_point' => $variant->reorder_point,
                'avg_unit_cost_minor' => $canViewCogs ? $unitCost : null,
                'asset_value_minor' => $canViewCogs ? $assetValue : null,
            ];
        });

        $stockCard = [];
        if ($selectedVariantId !== '') {
            $stockCard = StockMovement::query()
                ->with('warehouse')
                ->where('product_variant_id', $selectedVariantId)
                ->latest('moved_at')
                ->limit(50)
                ->get()
                ->map(fn (StockMovement $m): array => [
                    'id' => $m->id,
                    'moved_at' => $m->moved_at->toDateTimeString(),
                    'warehouse_name' => $m->warehouse->name ?? '-',
                    'movement_label' => $m->movement_type->labelId(),
                    'quantity_delta' => $m->quantity_delta,
                    'balance_after' => $m->balance_after,
                    'reference_code' => $m->reference_code,
                    'notes' => $m->notes,
                ])->all();
        }

        return Inertia::render('stock/balances', [
            'balances' => $rows,
            'totalAssetMinor' => $canViewCogs ? $totalAssetMinor : null,
            'canViewCogs' => $canViewCogs,
            'selectedVariantId' => $selectedVariantId,
            'stockCard' => $stockCard,
        ]);
    }

    public function returnsResiPage(): Response
    {
        $evidences = ShipmentReturnEvidence::query()
            ->with('salesChannel')
            ->latest()
            ->limit(50)
            ->get()
            ->map(fn (ShipmentReturnEvidence $e): array => [
                'id' => $e->id,
                'platform_order_sn' => $e->platform_order_sn,
                'tracking_number' => $e->tracking_number,
                'channel_name' => $e->salesChannel->account_name ?? 'Umum',
                'status' => $e->status,
                'condition_notes' => $e->condition_notes,
                'return_unboxing_media_url' => $e->return_unboxing_media_url,
                'inspected_at' => $e->inspected_at?->toDateTimeString(),
            ]);

        $channels = SalesChannel::query()->where('is_active', true)->get(['id', 'account_name', 'channel_type']);

        return Inertia::render('stock/returns-resi', [
            'evidences' => $evidences,
            'channels' => $channels,
        ]);
    }

    public function storeReturnEvidence(Request $request): RedirectResponse
    {
        /** @var array{sales_channel_id?: string|null, platform_order_sn: string, tracking_number: string, status: string, condition_notes?: string|null, return_unboxing_media_url?: string|null} $validated */
        $validated = $request->validate([
            'sales_channel_id' => ['nullable', 'uuid'],
            'platform_order_sn' => ['required', 'string', 'max:96'],
            'tracking_number' => ['required', 'string', 'max:96'],
            'status' => ['required', 'in:shipped,returned_intact,returned_damaged,dispute_claimed'],
            'condition_notes' => ['nullable', 'string', 'max:1000'],
            'return_unboxing_media_url' => ['nullable', 'url', 'max:500'],
        ]);

        /** @var User $user */
        $user = $request->user();

        ShipmentReturnEvidence::query()->updateOrCreate(
            [
                'organization_id' => $user->organization_id,
                'sales_channel_id' => $validated['sales_channel_id'] ?? null,
                'platform_order_sn' => strtoupper(trim($validated['platform_order_sn'])),
            ],
            [
                'tracking_number' => strtoupper(trim($validated['tracking_number'])),
                'status' => $validated['status'],
                'outbound_scanned_by' => $user->id,
                'condition_notes' => $validated['condition_notes'] ?? null,
                'return_unboxing_media_url' => $validated['return_unboxing_media_url'] ?? null,
                'inspected_at' => $validated['status'] !== 'shipped' ? now() : null,
            ]
        );

        return back()->with('success', 'Resi & bukti retur berhasil disimpan di Brankas Anti-Fraud.');
    }

    private function ensureDefaultWarehouses(string $orgId): void
    {
        if (Warehouse::query()->exists()) {
            return;
        }

        Warehouse::query()->create([
            'organization_id' => $orgId,
            'code' => 'WH-MAIN',
            'name' => 'Gudang Utama',
            'type' => Warehouse::TYPE_MAIN,
            'is_default' => true,
            'is_active' => true,
        ]);

        Warehouse::query()->create([
            'organization_id' => $orgId,
            'code' => 'WH-RET',
            'name' => 'Karantina Retur COD',
            'type' => Warehouse::TYPE_RETURN_QUARANTINE,
            'is_default' => false,
            'is_active' => true,
        ]);
    }

    private function canViewCogs(User $user): bool
    {
        foreach (FashionRole::cases() as $role) {
            if ($role->canViewCogsAndProfit() && $user->hasRole($role->value)) {
                return true;
            }
        }

        return false;
    }
}
