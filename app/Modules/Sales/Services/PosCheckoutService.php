<?php

declare(strict_types=1);

namespace App\Modules\Sales\Services;

use App\Models\Customer;
use App\Models\CustomerCreditAccount;
use App\Models\ProductPackTier;
use App\Models\ProductVariant;
use App\Models\SalesOrder;
use App\Models\SalesOrderItem;
use App\Models\SalesPayment;
use App\Models\Warehouse;
use App\Modules\Bookkeeping\Services\AutomatedJournalService;
use App\Modules\Inventory\Enums\StockMovementType;
use App\Modules\Inventory\Services\StockLedger;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

final class PosCheckoutService
{
    public function __construct(
        private readonly StockLedger $stockLedger,
        private readonly AutomatedJournalService $journalService,
    ) {}

    /**
     * @param  list<array{product_variant_id?: string|null, product_pack_tier_id?: string|null, uom_type: string, qty_packs: int, negotiated_unit_price_minor?: int|null}>  $items
     * @param  list<array{payment_method: string, amount_minor: int, reference_no?: string|null}>  $payments
     */
    public function checkout(
        string $organizationId,
        Warehouse $warehouse,
        array $items,
        array $payments,
        string $orderType = 'pos_retail',
        ?Customer $customer = null,
        int $porterFeeMinor = 0,
        ?string $clientUuid = null,
        bool $isOfflineSync = false,
        bool $ownerPinApproved = false,
        ?string $cashierId = null,
    ): SalesOrder {
        // Offline idempotency: if client_uuid was already synced, return existing order immediately
        if ($clientUuid !== null && $clientUuid !== '') {
            $existing = SalesOrder::query()
                ->where('organization_id', $organizationId)
                ->where('client_uuid', $clientUuid)
                ->first();

            if ($existing !== null) {
                return $existing->load(['items', 'payments']);
            }
        }

        if ($items === []) {
            throw ValidationException::withMessages(['items' => 'Keranjang belanja tidak boleh kosong.']);
        }

        return DB::transaction(function () use (
            $organizationId,
            $warehouse,
            $items,
            $payments,
            $orderType,
            $customer,
            $porterFeeMinor,
            $clientUuid,
            $isOfflineSync,
            $ownerPinApproved,
            $cashierId,
        ): SalesOrder {
            /** @var list<array{product_variant_id: string, quantity: int, unit_cost_minor: int|null}> $stockLines */
            $stockLines = [];
            /** @var list<array<string, mixed>> $orderItemPayloads */
            $orderItemPayloads = [];

            $subtotalMinor = 0;
            $negotiatedDiscountMinor = 0;
            $totalCogsMinor = 0;

            foreach ($items as $idx => $item) {
                $qtyPacks = max(1, (int) $item['qty_packs']);
                $uomType = $item['uom_type'];

                if (! empty($item['product_pack_tier_id'])) {
                    /** @var ProductPackTier $tier */
                    $tier = ProductPackTier::query()
                        ->with('items.variant')
                        ->findOrFail($item['product_pack_tier_id']);

                    $originalPerPcs = $tier->tier_price_per_pcs_minor;
                    $negotiatedPerPcs = $item['negotiated_unit_price_minor'] ?? $originalPerPcs;
                    $floorPrice = $tier->floor_price_per_pcs_minor;

                    if ($negotiatedPerPcs < $floorPrice) {
                        if ($isOfflineSync) {
                            throw ValidationException::withMessages([
                                "items.{$idx}" => 'Override harga di bawah Floor Price wajib dilakukan secara online dengan PIN Owner.',
                            ]);
                        }
                        if (! $ownerPinApproved) {
                            throw ValidationException::withMessages([
                                'owner_pin' => "Harga nego (Rp {$negotiatedPerPcs}) di bawah Floor Price (Rp {$floorPrice}). Wajib PIN 6-Digit Owner.",
                            ]);
                        }
                    }

                    $totalPcs = 0;
                    if ($tier->items->isNotEmpty()) {
                        foreach ($tier->items as $tierItem) {
                            $deductQty = $tierItem->qty_per_pack * $qtyPacks;
                            $totalPcs += $deductQty;
                            $totalCogsMinor += $deductQty * $tierItem->variant->avg_unit_cost_minor;
                            $stockLines[] = [
                                'product_variant_id' => $tierItem->product_variant_id,
                                'quantity' => $deductQty,
                                'unit_cost_minor' => null,
                            ];
                        }
                    } elseif (! empty($item['product_variant_id'])) {
                        $variant = ProductVariant::query()->findOrFail($item['product_variant_id']);
                        $totalPcs = $tier->pcs_multiplier * $qtyPacks;
                        $totalCogsMinor += $totalPcs * $variant->avg_unit_cost_minor;
                        $stockLines[] = [
                            'product_variant_id' => $variant->id,
                            'quantity' => $totalPcs,
                            'unit_cost_minor' => null,
                        ];
                    } else {
                        throw ValidationException::withMessages([
                            "items.{$idx}" => 'Pack tier belum memiliki item varian di product_pack_tier_items.',
                        ]);
                    }

                    $lineOriginal = $originalPerPcs * $totalPcs;
                    $lineTotal = $negotiatedPerPcs * $totalPcs;
                    $subtotalMinor += $lineOriginal;
                    $negotiatedDiscountMinor += max(0, $lineOriginal - $lineTotal);

                    $orderItemPayloads[] = [
                        'product_variant_id' => $item['product_variant_id'] ?? null,
                        'product_pack_tier_id' => $tier->id,
                        'uom_type' => $tier->uom_type,
                        'qty_packs' => $qtyPacks,
                        'qty_pcs' => $totalPcs,
                        'original_unit_price_minor' => $originalPerPcs,
                        'negotiated_unit_price_minor' => $negotiatedPerPcs,
                        'line_total_minor' => $lineTotal,
                    ];
                } else {
                    $variant = ProductVariant::query()->findOrFail((string) ($item['product_variant_id'] ?? ''));
                    $originalPerPcs = $orderType === 'wholesale_pasar'
                        ? $variant->wholesale_price_minor
                        : $variant->retail_price_minor;
                    $negotiatedPerPcs = $item['negotiated_unit_price_minor'] ?? $originalPerPcs;

                    if ($negotiatedPerPcs < $variant->avg_unit_cost_minor) {
                        if ($isOfflineSync) {
                            throw ValidationException::withMessages([
                                "items.{$idx}" => 'Harga di bawah HPP tidak diperbolehkan saat mode offline.',
                            ]);
                        }
                        if (! $ownerPinApproved) {
                            throw ValidationException::withMessages([
                                'owner_pin' => "Harga nego SKU {$variant->sku} di bawah HPP modal! Wajib PIN 6-Digit Owner.",
                            ]);
                        }
                    }

                    $lineOriginal = $originalPerPcs * $qtyPacks;
                    $lineTotal = $negotiatedPerPcs * $qtyPacks;
                    $subtotalMinor += $lineOriginal;
                    $negotiatedDiscountMinor += max(0, $lineOriginal - $lineTotal);
                    $totalCogsMinor += $qtyPacks * $variant->avg_unit_cost_minor;

                    $stockLines[] = [
                        'product_variant_id' => $variant->id,
                        'quantity' => $qtyPacks,
                        'unit_cost_minor' => null,
                    ];

                    $orderItemPayloads[] = [
                        'product_variant_id' => $variant->id,
                        'product_pack_tier_id' => null,
                        'uom_type' => $uomType,
                        'qty_packs' => $qtyPacks,
                        'qty_pcs' => $qtyPacks,
                        'original_unit_price_minor' => $originalPerPcs,
                        'negotiated_unit_price_minor' => $negotiatedPerPcs,
                        'line_total_minor' => $lineTotal,
                    ];
                }
            }

            $grandTotal = ($subtotalMinor - $negotiatedDiscountMinor) + $porterFeeMinor;

            // Split payment tally
            $cashPaid = 0;
            $bankQrisPaid = 0;
            $kasbonAmount = 0;

            foreach ($payments as $p) {
                $amt = max(0, (int) $p['amount_minor']);
                if ($p['payment_method'] === 'cash') {
                    $cashPaid += $amt;
                } elseif (in_array($p['payment_method'], ['qris', 'bank_transfer'], true)) {
                    $bankQrisPaid += $amt;
                } elseif ($p['payment_method'] === 'tempo_kasbon') {
                    $kasbonAmount += $amt;
                }
            }

            $paidMinor = $cashPaid + $bankQrisPaid;
            $outstandingMinor = max(0, $grandTotal - $paidMinor);

            if ($outstandingMinor > 0 || $kasbonAmount > 0) {
                if ($isOfflineSync) {
                    throw ValidationException::withMessages([
                        'payments' => 'Transaksi Kasbon / Tempo baru wajib dilakukan saat koneksi online.',
                    ]);
                }

                if ($customer === null) {
                    throw ValidationException::withMessages([
                        'customer_id' => 'Pilih pelanggan langganan terdaftar untuk transaksi Kasbon / Tempo.',
                    ]);
                }

                /** @var CustomerCreditAccount $creditAccount */
                $creditAccount = CustomerCreditAccount::query()->firstOrCreate(
                    ['organization_id' => $organizationId, 'customer_id' => $customer->id],
                    ['credit_limit_minor' => 0, 'default_tempo_days' => 14, 'current_outstanding_minor' => 0, 'overdue_amount_minor' => 0]
                );

                $projectedOutstanding = $creditAccount->current_outstanding_minor + $outstandingMinor;
                $exceedsLimit = $creditAccount->credit_limit_minor > 0 && $projectedOutstanding > $creditAccount->credit_limit_minor;
                $hasOverdue = $creditAccount->overdue_amount_minor > 0 || $creditAccount->is_blocked_at_pos;

                if (($exceedsLimit || $hasOverdue) && ! $ownerPinApproved) {
                    throw ValidationException::withMessages([
                        'owner_pin' => 'Pelanggan melebihi limit kasbon atau memiliki nota jatuh tempo! Wajib PIN 6-Digit Owner.',
                    ]);
                }

                $creditAccount->increment('current_outstanding_minor', $outstandingMinor);
                $dueDate = now()->addDays($creditAccount->default_tempo_days)->toDateString();
            } else {
                $dueDate = null;
            }

            $paymentStatus = $outstandingMinor === 0
                ? 'paid'
                : ($paidMinor > 0 ? 'partial_dp' : 'tempo_unpaid');

            $orderNumber = sprintf(
                '%s-%s-%s',
                $orderType === 'wholesale_pasar' ? 'TA' : 'POS',
                now()->format('Ymd'),
                Str::upper(Str::random(5))
            );

            $order = SalesOrder::query()->create([
                'organization_id' => $organizationId,
                'order_number' => $orderNumber,
                'client_uuid' => $clientUuid,
                'warehouse_id' => $warehouse->id,
                'customer_id' => $customer?->id,
                'order_type' => $orderType,
                'subtotal_minor' => $subtotalMinor,
                'negotiated_discount_minor' => $negotiatedDiscountMinor,
                'porter_fee_minor' => $porterFeeMinor,
                'grand_total_minor' => $grandTotal,
                'paid_minor' => $paidMinor,
                'outstanding_minor' => $outstandingMinor,
                'payment_status' => $paymentStatus,
                'due_date' => $dueDate,
                'is_offline_sync' => $isOfflineSync,
                'owner_pin_approved' => $ownerPinApproved,
                'cashier_id' => $cashierId,
                'sold_at' => now(),
            ]);

            foreach ($orderItemPayloads as $payload) {
                SalesOrderItem::query()->create([
                    'organization_id' => $organizationId,
                    'sales_order_id' => $order->id,
                    ...$payload,
                ]);
            }

            foreach ($payments as $p) {
                if ((int) $p['amount_minor'] <= 0) {
                    continue;
                }
                SalesPayment::query()->create([
                    'organization_id' => $organizationId,
                    'sales_order_id' => $order->id,
                    'payment_method' => $p['payment_method'],
                    'amount_minor' => (int) $p['amount_minor'],
                    'reference_no' => $p['reference_no'] ?? null,
                    'paid_at' => now(),
                    'received_by' => $cashierId,
                ]);
            }

            // Deduct physical stock atomically via StockLedger (with offline conflict policy)
            $movementType = $orderType === 'wholesale_pasar'
                ? StockMovementType::OutSaleWholesale
                : StockMovementType::OutSalePos;

            $this->stockLedger->recordBatch(
                warehouse: $warehouse,
                type: $movementType,
                lines: $stockLines,
                referenceType: 'sales_order',
                referenceId: $order->id,
                referenceCode: $order->order_number,
                userId: $cashierId,
                allowNegativeOnOfflineSync: $isOfflineSync,
            );

            // Post balanced double-entry journal for revenue + COGS
            $revenueCode = $orderType === 'wholesale_pasar' ? '4130' : '4110';
            $journalLines = [];

            if ($cashPaid > 0) {
                $journalLines[] = ['account_code' => '1110', 'debit_minor' => $cashPaid, 'memo' => "Kas tunai {$orderNumber}"];
            }
            if ($bankQrisPaid > 0) {
                $journalLines[] = ['account_code' => '1120', 'debit_minor' => $bankQrisPaid, 'memo' => "QRIS/Transfer {$orderNumber}"];
            }
            if ($outstandingMinor > 0) {
                $journalLines[] = ['account_code' => '1132', 'debit_minor' => $outstandingMinor, 'memo' => "Piutang Kasbon {$orderNumber}"];
            }
            if ($grandTotal > 0) {
                $journalLines[] = ['account_code' => $revenueCode, 'credit_minor' => $grandTotal, 'memo' => "Penjualan {$orderNumber}"];
            }
            if ($totalCogsMinor > 0) {
                $journalLines[] = ['account_code' => '5100', 'debit_minor' => $totalCogsMinor, 'memo' => "HPP {$orderNumber}"];
                $journalLines[] = ['account_code' => '1143', 'credit_minor' => $totalCogsMinor, 'memo' => "Keluar persediaan {$orderNumber}"];
            }

            if (count($journalLines) >= 2) {
                $this->journalService->post(
                    organizationId: $organizationId,
                    entryDate: now(),
                    description: "Penjualan {$orderNumber}",
                    lines: $journalLines,
                    sourceType: 'sales_order',
                    sourceId: $order->id,
                    userId: $cashierId,
                );
            }

            return $order->load(['items', 'payments']);
        });
    }
}
