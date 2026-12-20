<?php

declare(strict_types=1);

namespace App\Modules\Wholesale\Services;

use App\Models\ArInstallmentPayment;
use App\Models\CargoDispatch;
use App\Models\Customer;
use App\Models\CustomerCreditAccount;
use App\Models\KioskRestockRequest;
use App\Models\SalesOrder;
use App\Models\Warehouse;
use App\Modules\Bookkeeping\Services\AutomatedJournalService;
use App\Modules\Inventory\Enums\StockMovementType;
use App\Modules\Inventory\Services\StockLedger;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class WholesaleOperationsService
{
    public function __construct(
        private readonly StockLedger $stockLedger,
        private readonly AutomatedJournalService $journalService,
    ) {}

    /**
     * Allocate a partial/full customer installment payment in FIFO order (oldest open invoices first).
     *
     * @return Collection<int, ArInstallmentPayment>
     */
    public function payInstallmentFifo(
        string $organizationId,
        Customer $customer,
        int $amountMinor,
        string $paymentMethod = 'bank_transfer',
        ?string $userId = null,
    ): Collection {
        if ($amountMinor <= 0) {
            throw ValidationException::withMessages(['amount_minor' => 'Nominal cicilan harus lebih besar dari Rp 0.']);
        }

        return DB::transaction(function () use ($organizationId, $customer, $amountMinor, $paymentMethod, $userId): Collection {
            $openOrders = SalesOrder::query()
                ->where('organization_id', $organizationId)
                ->where('customer_id', $customer->id)
                ->where('outstanding_minor', '>', 0)
                ->orderBy('sold_at')
                ->lockForUpdate()
                ->get();

            if ($openOrders->isEmpty()) {
                throw ValidationException::withMessages(['customer_id' => 'Pelanggan tidak memiliki nota kasbon yang belum lunas.']);
            }

            $remainingToAllocate = $amountMinor;
            $totalApplied = 0;
            /** @var Collection<int, ArInstallmentPayment> $payments */
            $payments = collect();

            $debitAccount = $paymentMethod === 'cash' ? '1110' : '1120';

            foreach ($openOrders as $order) {
                if ($remainingToAllocate <= 0) {
                    break;
                }

                $apply = min($remainingToAllocate, $order->outstanding_minor);
                $newPaid = $order->paid_minor + $apply;
                $newOutstanding = $order->outstanding_minor - $apply;

                $order->update([
                    'paid_minor' => $newPaid,
                    'outstanding_minor' => $newOutstanding,
                    'payment_status' => $newOutstanding === 0 ? 'paid' : 'partial_dp',
                ]);

                $journal = $this->journalService->post(
                    organizationId: $organizationId,
                    entryDate: now(),
                    description: "Cicilan Kasbon {$customer->name} — {$order->order_number}",
                    lines: [
                        ['account_code' => $debitAccount, 'debit_minor' => $apply, 'memo' => "Terima cicilan {$order->order_number}"],
                        ['account_code' => '1132', 'credit_minor' => $apply, 'memo' => "Pelunasan AR {$order->order_number}"],
                    ],
                    sourceType: 'ar_installment',
                    sourceId: $order->id,
                    userId: $userId,
                );

                $payment = ArInstallmentPayment::query()->create([
                    'organization_id' => $organizationId,
                    'customer_id' => $customer->id,
                    'sales_order_id' => $order->id,
                    'amount_paid_minor' => $apply,
                    'payment_method' => $paymentMethod,
                    'paid_at' => now(),
                    'received_by' => $userId,
                    'journal_entry_id' => $journal->id,
                ]);

                $payments->push($payment);
                $remainingToAllocate -= $apply;
                $totalApplied += $apply;
            }

            /** @var CustomerCreditAccount|null $creditAccount */
            $creditAccount = CustomerCreditAccount::query()
                ->where('organization_id', $organizationId)
                ->where('customer_id', $customer->id)
                ->lockForUpdate()
                ->first();

            if ($creditAccount !== null) {
                $creditAccount->update([
                    'current_outstanding_minor' => max(0, $creditAccount->current_outstanding_minor - $totalApplied),
                ]);
            }

            return $payments;
        });
    }

    public function buildStatementOfAccountWhatsapp(Customer $customer, string $storeName): string
    {
        $openOrders = SalesOrder::query()
            ->where('customer_id', $customer->id)
            ->where('outstanding_minor', '>', 0)
            ->orderBy('sold_at')
            ->get();

        $totalOutstanding = (int) $openOrders->sum('outstanding_minor');

        $lines = [
            "Halo Kak *{$customer->name}*".($customer->shop_name ? " ({$customer->shop_name})" : '').',',
            "Berikut rekap nota gantung dari *{$storeName}*:",
            '',
        ];

        foreach ($openOrders as $o) {
            $due = $o->due_date ? $o->due_date->format('d M Y') : '-';
            $lines[] = "- #{$o->order_number} (Jatuh Tempo {$due}): Sisa Rp ".number_format($o->outstanding_minor, 0, ',', '.');
        }

        $lines[] = '';
        $lines[] = '*Total Sisa Tagihan: Rp '.number_format($totalOutstanding, 0, ',', '.').'*';
        $lines[] = 'Terima kasih banyak atas kerja samanya, Kak.';

        return implode("\n", $lines);
    }

    public function createCargoDispatch(
        string $organizationId,
        SalesOrder $order,
        string $cargoProviderName,
        string $recipientShopName,
        string $destinationCity,
        int $koliTotal,
        int $totalPcs,
        int $porterFeeMinor,
        string $porterChargedTo,
        ?string $waybillNo = null,
        ?string $userId = null,
    ): CargoDispatch {
        return DB::transaction(function () use (
            $organizationId,
            $order,
            $cargoProviderName,
            $recipientShopName,
            $destinationCity,
            $koliTotal,
            $totalPcs,
            $porterFeeMinor,
            $porterChargedTo,
            $waybillNo,
            $userId,
        ): CargoDispatch {
            $dispatch = CargoDispatch::query()->create([
                'organization_id' => $organizationId,
                'sales_order_id' => $order->id,
                'cargo_provider_name' => $cargoProviderName,
                'recipient_shop_name' => $recipientShopName,
                'destination_city' => $destinationCity,
                'koli_total' => max(1, $koliTotal),
                'total_pcs' => max(0, $totalPcs),
                'porter_fee_minor' => max(0, $porterFeeMinor),
                'porter_charged_to' => $porterChargedTo,
                'waybill_no' => $waybillNo,
                'dispatched_at' => now(),
            ]);

            if ($porterFeeMinor > 0 && $porterChargedTo === 'store_expense') {
                $this->journalService->post(
                    organizationId: $organizationId,
                    entryDate: now(),
                    description: "Ongkos Porter Kargo {$cargoProviderName} ({$order->order_number})",
                    lines: [
                        ['account_code' => '6160', 'debit_minor' => $porterFeeMinor, 'memo' => "Porter {$cargoProviderName}"],
                        ['account_code' => '1110', 'credit_minor' => $porterFeeMinor, 'memo' => 'Kas laci kasir'],
                    ],
                    sourceType: 'cargo_dispatch',
                    sourceId: $dispatch->id,
                    userId: $userId,
                );
            }

            return $dispatch;
        });
    }

    /**
     * Receive a runner transfer at the destination kiosk:
     * - Deducts out_transfer_branch from source warehouse (if not already deducted)
     * - Credits in_transfer_branch to destination kiosk for qty_received
     * - If qty_received < qty_dispatched, records out_transit_discrepancy and marks received_with_discrepancy!
     *
     * @param  array<string, int>  $receivedQtyByVariantId
     */
    public function receiveRunner(
        KioskRestockRequest $request,
        array $receivedQtyByVariantId,
        ?string $userId = null,
    ): KioskRestockRequest {
        return DB::transaction(function () use ($request, $receivedQtyByVariantId, $userId): KioskRestockRequest {
            /** @var Warehouse $fromWarehouse */
            $fromWarehouse = Warehouse::query()->findOrFail($request->from_warehouse_id);
            /** @var Warehouse $toKiosk */
            $toKiosk = Warehouse::query()->findOrFail($request->to_kiosk_id);

            $outLines = [];
            $inLines = [];
            $discrepancyLines = [];
            $updatedItems = [];
            $hasDiscrepancy = false;

            foreach ($request->items_json as $item) {
                $vid = $item['product_variant_id'];
                $dispatched = (int) ($item['qty_dispatched'] ?? $item['qty_requested']);
                $received = max(0, (int) ($receivedQtyByVariantId[$vid] ?? $dispatched));
                $diff = max(0, $dispatched - $received);

                if ($dispatched > 0) {
                    $outLines[] = ['product_variant_id' => $vid, 'quantity' => $dispatched, 'unit_cost_minor' => null];
                }
                if ($received > 0) {
                    $inLines[] = ['product_variant_id' => $vid, 'quantity' => $received, 'unit_cost_minor' => null];
                }
                if ($diff > 0) {
                    $hasDiscrepancy = true;
                    $discrepancyLines[] = ['product_variant_id' => $vid, 'quantity' => $diff, 'unit_cost_minor' => null];
                }

                $updatedItems[] = [
                    ...$item,
                    'qty_dispatched' => $dispatched,
                    'qty_received' => $received,
                    'discrepancy_qty' => $diff,
                ];
            }

            if ($outLines !== []) {
                $this->stockLedger->recordBatch(
                    warehouse: $fromWarehouse,
                    type: StockMovementType::OutTransferBranch,
                    lines: $outLines,
                    referenceType: 'kiosk_restock',
                    referenceId: $request->id,
                    userId: $userId,
                );
            }

            if ($inLines !== []) {
                $this->stockLedger->recordBatch(
                    warehouse: $toKiosk,
                    type: StockMovementType::InTransferBranch,
                    lines: $inLines,
                    referenceType: 'kiosk_restock',
                    referenceId: $request->id,
                    userId: $userId,
                );
            }

            if ($discrepancyLines !== []) {
                // Record transit loss discrepancy against destination kiosk ledger for owner investigation
                $this->stockLedger->recordBatch(
                    warehouse: $toKiosk,
                    type: StockMovementType::OutTransitDiscrepancy,
                    lines: $discrepancyLines,
                    referenceType: 'kiosk_restock',
                    referenceId: $request->id,
                    notes: 'Selisih hilang saat pengiriman runner Kios-Gudang',
                    userId: $userId,
                    allowNegativeOnOfflineSync: true,
                );
            }

            $request->update([
                'items_json' => $updatedItems,
                'status' => $hasDiscrepancy ? 'received_with_discrepancy' : 'received',
                'fulfilled_by' => $userId,
                'received_at' => now(),
            ]);

            return $request->fresh() ?? $request;
        });
    }
}
