<?php

declare(strict_types=1);

namespace App\Http\Controllers\Wholesale;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\PreOrder;
use App\Models\ProductVariant;
use App\Models\User;
use App\Models\Warehouse;
use App\Modules\Bookkeeping\Services\AutomatedJournalService;
use App\Modules\Inventory\Enums\StockMovementType;
use App\Modules\Inventory\Services\StockLedger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

final class PreOrderController extends Controller
{
    public function index(): Response
    {
        $preOrders = PreOrder::query()
            ->with(['customer', 'variant.style', 'variant.colorway'])
            ->latest()
            ->limit(50)
            ->get()
            ->map(fn (PreOrder $po): array => [
                'id' => $po->id,
                'customer_name' => $po->customer->name,
                'customer_phone' => $po->customer->phone,
                'sku' => $po->variant->sku,
                'style_name' => $po->variant->style->name,
                'color_name' => $po->variant->colorway->color_name,
                'size_code' => $po->variant->size_code,
                'qty_ordered' => $po->qty_ordered,
                'dp_paid_minor' => $po->dp_paid_minor,
                'remaining_minor' => $po->remaining_minor,
                'expected_ready_date' => $po->expected_ready_date?->toDateString(),
                'status' => $po->status,
            ]);

        $customers = Customer::query()->where('is_active', true)->orderBy('name')->get(['id', 'name', 'phone']);
        $variants = ProductVariant::query()->with(['style', 'colorway'])->limit(100)->get()->map(fn (ProductVariant $v): array => [
            'id' => $v->id,
            'label' => "{$v->sku} — {$v->style->name} ({$v->colorway->color_name}/{$v->size_code})",
            'retail_price_minor' => $v->retail_price_minor,
        ]);
        $warehouses = Warehouse::query()->where('is_active', true)->orderByDesc('is_default')->get(['id', 'name']);

        return Inertia::render('wholesale/pre-orders', [
            'preOrders' => $preOrders,
            'customers' => $customers,
            'variants' => $variants,
            'warehouses' => $warehouses,
        ]);
    }

    public function store(Request $request, AutomatedJournalService $journalService): RedirectResponse
    {
        /** @var array{customer_id: string, product_variant_id: string, qty_ordered: int, dp_paid_minor: int, remaining_minor: int, expected_ready_date?: string|null, payment_account_code: string} $validated */
        $validated = $request->validate([
            'customer_id' => ['required', 'uuid'],
            'product_variant_id' => ['required', 'uuid'],
            'qty_ordered' => ['required', 'integer', 'min:1'],
            'dp_paid_minor' => ['required', 'integer', 'min:0'],
            'remaining_minor' => ['required', 'integer', 'min:0'],
            'expected_ready_date' => ['nullable', 'date'],
            'payment_account_code' => ['required', 'in:1110,1120'],
        ]);

        /** @var User $user */
        $user = $request->user();
        $orgId = (string) $user->organization_id;
        $customer = Customer::query()->findOrFail($validated['customer_id']);
        $variant = ProductVariant::query()->findOrFail($validated['product_variant_id']);

        DB::transaction(function () use ($orgId, $customer, $variant, $validated, $journalService, $user): void {
            $po = PreOrder::query()->create([
                'organization_id' => $orgId,
                'customer_id' => $customer->id,
                'product_variant_id' => $variant->id,
                'qty_ordered' => $validated['qty_ordered'],
                'dp_paid_minor' => $validated['dp_paid_minor'],
                'remaining_minor' => $validated['remaining_minor'],
                'expected_ready_date' => $validated['expected_ready_date'] ?? null,
                'status' => 'waiting_production',
            ]);

            if ($validated['dp_paid_minor'] > 0) {
                // DP Pre-Order is strictly Unearned Revenue (2120), NOT sales revenue until delivered!
                $journalService->post(
                    organizationId: $orgId,
                    entryDate: now(),
                    description: "Terima DP Pre-Order {$customer->name} ({$variant->sku})",
                    lines: [
                        ['account_code' => $validated['payment_account_code'], 'debit_minor' => $validated['dp_paid_minor'], 'memo' => "DP PO {$customer->name}"],
                        ['account_code' => '2120', 'credit_minor' => $validated['dp_paid_minor'], 'memo' => "Uang Muka PO {$variant->sku}"],
                    ],
                    sourceType: 'pre_order',
                    sourceId: $po->id,
                    userId: $user->id,
                );
            }
        });

        return back()->with('success', 'Pre-Order & DP pelanggan tercatat di akun Uang Muka PO (2120).');
    }

    public function fulfill(
        Request $request,
        PreOrder $preOrder,
        StockLedger $stockLedger,
        AutomatedJournalService $journalService,
    ): RedirectResponse {
        if ($preOrder->status === 'completed') {
            throw ValidationException::withMessages(['status' => 'Pre-Order ini sudah selesai dipenuhi.']);
        }

        /** @var array{warehouse_id: string, payment_account_code: string} $validated */
        $validated = $request->validate([
            'warehouse_id' => ['required', 'uuid'],
            'payment_account_code' => ['required', 'in:1110,1120'],
        ]);

        /** @var User $user */
        $user = $request->user();
        $orgId = (string) $user->organization_id;

        DB::transaction(function () use ($preOrder, $validated, $stockLedger, $journalService, $orgId, $user): void {
            $warehouse = Warehouse::query()->findOrFail($validated['warehouse_id']);
            $variant = ProductVariant::query()->findOrFail($preOrder->product_variant_id);

            $movement = $stockLedger->record(
                warehouse: $warehouse,
                variant: $variant,
                type: StockMovementType::OutSaleOnline,
                quantity: $preOrder->qty_ordered,
                referenceType: 'pre_order',
                referenceId: $preOrder->id,
                notes: 'Pelunasan & Pengiriman Pre-Order',
                userId: $user->id,
            );

            $totalSale = $preOrder->dp_paid_minor + $preOrder->remaining_minor;
            $lines = [];

            if ($preOrder->remaining_minor > 0) {
                $lines[] = ['account_code' => $validated['payment_account_code'], 'debit_minor' => $preOrder->remaining_minor, 'memo' => 'Pelunasan sisa PO'];
            }
            if ($preOrder->dp_paid_minor > 0) {
                $lines[] = ['account_code' => '2120', 'debit_minor' => $preOrder->dp_paid_minor, 'memo' => 'Pengakuan DP PO'];
            }
            if ($totalSale > 0) {
                $lines[] = ['account_code' => '4120', 'credit_minor' => $totalSale, 'memo' => "Penjualan PO {$variant->sku}"];
            }
            if ($movement->total_cost_minor > 0) {
                $lines[] = ['account_code' => '5100', 'debit_minor' => $movement->total_cost_minor, 'memo' => "HPP PO {$variant->sku}"];
                $lines[] = ['account_code' => '1143', 'credit_minor' => $movement->total_cost_minor, 'memo' => "Keluar stok PO {$variant->sku}"];
            }

            if (count($lines) >= 2) {
                $journalService->post(
                    organizationId: $orgId,
                    entryDate: now(),
                    description: "Pelunasan & Kirim Pre-Order ({$variant->sku})",
                    lines: $lines,
                    sourceType: 'pre_order_fulfill',
                    sourceId: $preOrder->id,
                    userId: $user->id,
                );
            }

            $preOrder->update([
                'remaining_minor' => 0,
                'status' => 'completed',
            ]);
        });

        return back()->with('success', 'Pre-Order dilunasi, stok terpotong, & pendapatan diakui secara resmi.');
    }
}
