<?php

declare(strict_types=1);

namespace App\Modules\Analytics\Services;

use App\Models\Account;
use App\Models\CustomerCreditAccount;
use App\Models\InventoryBalance;
use App\Models\MarketplaceSettlement;
use App\Models\Organization;
use App\Models\ProductStyle;
use App\Models\ProductVariant;
use App\Models\SalesOrder;
use App\Models\SkuDailyMetric;
use App\Models\StockMovement;
use App\Modules\Bookkeeping\Services\ApparelCoaSeederService;
use App\Modules\Bookkeeping\Services\FinancialReportService;

/**
 * Cohesive OOP Read-Model Service for the Merchant Command Center.
 * Aggregates the full fashion store workflow (Inbound -> Stock Ready -> Sales -> Cash/Profit)
 * using efficient targeted queries without bloating the HTTP controller.
 */
final class StoreOverviewService
{
    public function __construct(
        private readonly ApparelCoaSeederService $coaSeeder,
        private readonly FinancialReportService $reportService,
    ) {}

    /**
     * @return array{
     *     store_name: string,
     *     total_styles: int,
     *     total_variants: int,
     *     total_on_hand_pcs: int,
     *     low_stock_count: int,
     *     broken_size_count: int,
     *     workflow: array{
     *         inbound_pcs_mtd: int,
     *         inbound_tx_mtd: int,
     *         ready_stock_pcs: int,
     *         ready_sku_count: int,
     *         orders_today: int,
     *         orders_mtd: int,
     *         outbound_pcs_mtd: int,
     *         kasbon_outstanding_minor: int,
     *         pending_settlements_count: int
     *     },
     *     recent_movements: list<array{
     *         id: string,
     *         moved_at: string,
     *         movement_label: string,
     *         is_inbound: bool,
     *         sku: string,
     *         style_name: string,
     *         size_code: string,
     *         quantity_delta: int,
     *         balance_after: int,
     *         warehouse_name: string
     *     }>,
     *     recent_orders: list<array{
     *         id: string,
     *         order_number: string,
     *         sold_at: string,
     *         customer_name: string,
     *         grand_total_minor: int,
     *         payment_status: string
     *     }>,
     *     finance: array{
     *         net_profit_mtd_minor: int,
     *         gross_sales_mtd_minor: int,
     *         cash_and_bank_minor: int,
     *         sinking_fund_minor: int,
     *         safe_withdrawable_minor: int
     *     }|null
     * }
     */
    public function buildForOrganization(Organization $organization, bool $canViewFinance): array
    {
        $orgId = $organization->id;
        $monthStart = now()->startOfMonth();
        $monthEnd = now()->endOfMonth();
        $today = now()->toDateString();

        $totalStyles = ProductStyle::query()->count();
        $totalVariants = ProductVariant::query()->count();
        $totalOnHandPcs = (int) InventoryBalance::query()->sum('qty_on_hand');

        $lowStockCount = InventoryBalance::query()
            ->join('product_variants', 'product_variants.id', '=', 'inventory_balances.product_variant_id')
            ->whereColumn('inventory_balances.qty_on_hand', '<=', 'product_variants.reorder_point')
            ->count();

        $brokenSizeCount = SkuDailyMetric::query()
            ->whereDate('metric_date', $today)
            ->where('is_broken_size', true)
            ->count();

        $inboundAgg = StockMovement::query()
            ->whereBetween('moved_at', [$monthStart, $monthEnd])
            ->where('quantity_delta', '>', 0)
            ->selectRaw('COUNT(*) as tx_count, COALESCE(SUM(quantity_delta), 0) as total_pcs')
            ->first();

        $outboundPcsMtd = (int) abs((int) StockMovement::query()
            ->whereBetween('moved_at', [$monthStart, $monthEnd])
            ->where('quantity_delta', '<', 0)
            ->sum('quantity_delta'));

        $ordersToday = SalesOrder::query()
            ->whereDate('sold_at', $today)
            ->count();

        $ordersMtd = SalesOrder::query()
            ->whereBetween('sold_at', [$monthStart, $monthEnd])
            ->count();

        $kasbonOutstandingMinor = (int) CustomerCreditAccount::query()->sum('current_outstanding_minor');

        $pendingSettlementsCount = MarketplaceSettlement::query()
            ->where('status', 'escrow_pending')
            ->count();

        $recentMovements = StockMovement::query()
            ->with(['variant.style', 'warehouse'])
            ->latest('moved_at')
            ->limit(6)
            ->get()
            ->map(static fn (StockMovement $m): array => [
                'id' => $m->id,
                'moved_at' => $m->moved_at->format('d M H:i'),
                'movement_label' => $m->movement_type->labelId(),
                'is_inbound' => $m->movement_type->isInbound(),
                'sku' => $m->variant->sku ?? '-',
                'style_name' => $m->variant->style->name ?? '-',
                'size_code' => $m->variant->size_code ?? '-',
                'quantity_delta' => (int) $m->quantity_delta,
                'balance_after' => (int) $m->balance_after,
                'warehouse_name' => $m->warehouse->name ?? '-',
            ])
            ->values()
            ->all();

        $recentOrders = SalesOrder::query()
            ->with('customer')
            ->latest('sold_at')
            ->limit(6)
            ->get()
            ->map(static fn (SalesOrder $order): array => [
                'id' => $order->id,
                'order_number' => $order->order_number,
                'sold_at' => $order->sold_at->format('d M H:i'),
                'customer_name' => $order->customer->name ?? 'Pembeli Umum / Walk-in',
                'grand_total_minor' => (int) $order->grand_total_minor,
                'payment_status' => $order->payment_status,
            ])
            ->values()
            ->all();

        $finance = null;
        if ($canViewFinance) {
            if (! Account::query()->exists()) {
                $this->coaSeeder->seedForOrganization($orgId);
            }

            $summary = $this->reportService->buildDashboardSummary($orgId, $monthStart, $monthEnd);

            $finance = [
                'net_profit_mtd_minor' => $summary['income_statement']['net_profit_minor'],
                'gross_sales_mtd_minor' => $summary['income_statement']['gross_sales_minor'],
                'cash_and_bank_minor' => $summary['sinking_fund']['cash_and_bank_minor'],
                'sinking_fund_minor' => $summary['sinking_fund']['restock_sinking_fund_minor'],
                'safe_withdrawable_minor' => $summary['sinking_fund']['safe_withdrawable_profit_minor'],
            ];
        }

        return [
            'store_name' => $organization->name,
            'total_styles' => $totalStyles,
            'total_variants' => $totalVariants,
            'total_on_hand_pcs' => $totalOnHandPcs,
            'low_stock_count' => $lowStockCount,
            'broken_size_count' => $brokenSizeCount,
            'workflow' => [
                'inbound_pcs_mtd' => (int) ($inboundAgg->total_pcs ?? 0),
                'inbound_tx_mtd' => (int) ($inboundAgg->tx_count ?? 0),
                'ready_stock_pcs' => $totalOnHandPcs,
                'ready_sku_count' => $totalVariants,
                'orders_today' => $ordersToday,
                'orders_mtd' => $ordersMtd,
                'outbound_pcs_mtd' => $outboundPcsMtd,
                'kasbon_outstanding_minor' => $kasbonOutstandingMinor,
                'pending_settlements_count' => $pendingSettlementsCount,
            ],
            'recent_movements' => $recentMovements,
            'recent_orders' => $recentOrders,
            'finance' => $finance,
        ];
    }
}
