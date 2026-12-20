<?php

declare(strict_types=1);

namespace App\Modules\Analytics\Services;

use App\Models\CustomerCreditAccount;
use App\Models\InventoryBalance;
use App\Models\MarketplaceSettlement;
use App\Models\Organization;
use App\Models\ProductionOrder;
use App\Models\ProductStyle;
use App\Models\ProductVariant;
use App\Models\SalesOrder;
use App\Models\User;
use App\Modules\Bookkeeping\Services\FinancialReportService;
use Illuminate\Support\Facades\Schema;

/**
 * Provides real database-backed summary stats for the Home landing page.
 * Zero hardcoded demo metrics: every figure reflects live persisted records
 * for the authenticated store (or the active seeded showcase organization).
 */
final class HomeStatsService
{
    public function __construct(
        private readonly FinancialReportService $reportService,
    ) {}

    /**
     * @return array{
     *     store_name: string|null,
     *     catalog: array{styles_count: int, variants_count: int, ready_pcs: int},
     *     marketplace: array{gross_sales_minor: int, platform_fees_minor: int, net_profit_minor: int, settlements_count: int},
     *     wholesale: array{orders_count: int, kasbon_outstanding_minor: int, sinking_fund_minor: int},
     *     cmt: array{active_spk_count: int, completed_spk_count: int, avg_unit_cogs_minor: int}
     * }
     */
    public function build(?User $user): array
    {
        $empty = [
            'store_name' => null,
            'catalog' => ['styles_count' => 0, 'variants_count' => 0, 'ready_pcs' => 0],
            'marketplace' => ['gross_sales_minor' => 0, 'platform_fees_minor' => 0, 'net_profit_minor' => 0, 'settlements_count' => 0],
            'wholesale' => ['orders_count' => 0, 'kasbon_outstanding_minor' => 0, 'sinking_fund_minor' => 0],
            'cmt' => ['active_spk_count' => 0, 'completed_spk_count' => 0, 'avg_unit_cogs_minor' => 0],
        ];

        if (! Schema::hasTable('organizations')) {
            return $empty;
        }

        $org = $user !== null ? ($user->organization ?? Organization::query()->first()) : Organization::query()->first();

        if ($org === null) {
            return $empty;
        }

        $orgId = $org->id;

        $stylesCount = ProductStyle::withoutGlobalScopes()->where('organization_id', $orgId)->count();
        $variantsCount = ProductVariant::withoutGlobalScopes()->where('organization_id', $orgId)->count();
        $readyPcs = (int) InventoryBalance::withoutGlobalScopes()->where('organization_id', $orgId)->sum('qty_on_hand');

        $settlementAgg = MarketplaceSettlement::withoutGlobalScopes()
            ->where('organization_id', $orgId)
            ->selectRaw('COUNT(*) as cnt, COALESCE(SUM(platform_admin_fee_minor + affiliate_commission_minor), 0) as total_fees')
            ->first();

        $ordersCount = SalesOrder::withoutGlobalScopes()->where('organization_id', $orgId)->count();
        $kasbonOutstanding = (int) CustomerCreditAccount::withoutGlobalScopes()
            ->where('organization_id', $orgId)
            ->sum('current_outstanding_minor');

        $activeSpkCount = ProductionOrder::withoutGlobalScopes()
            ->where('organization_id', $orgId)
            ->whereNotIn('status', ['completed', 'cancelled'])
            ->count();

        $completedSpkCount = ProductionOrder::withoutGlobalScopes()
            ->where('organization_id', $orgId)
            ->where('status', 'completed')
            ->count();

        $avgCogs = (int) round((float) (ProductionOrder::withoutGlobalScopes()
            ->where('organization_id', $orgId)
            ->where('actual_unit_cogs_minor', '>', 0)
            ->avg('actual_unit_cogs_minor') ?? 0));

        $grossSales = 0;
        $netProfit = 0;
        $sinkingFund = 0;

        if (Schema::hasTable('accounts') && Schema::hasTable('journal_entries')) {
            $summary = $this->reportService->buildDashboardSummary($orgId, now()->startOfMonth(), now()->endOfMonth());
            $grossSales = $summary['income_statement']['gross_sales_minor'];
            $netProfit = $summary['income_statement']['net_profit_minor'];
            $sinkingFund = $summary['sinking_fund']['restock_sinking_fund_minor'];
        }

        return [
            'store_name' => $org->name,
            'catalog' => [
                'styles_count' => $stylesCount,
                'variants_count' => $variantsCount,
                'ready_pcs' => $readyPcs,
            ],
            'marketplace' => [
                'gross_sales_minor' => $grossSales,
                'platform_fees_minor' => (int) ($settlementAgg->total_fees ?? 0),
                'net_profit_minor' => $netProfit,
                'settlements_count' => (int) ($settlementAgg->cnt ?? 0),
            ],
            'wholesale' => [
                'orders_count' => $ordersCount,
                'kasbon_outstanding_minor' => $kasbonOutstanding,
                'sinking_fund_minor' => $sinkingFund,
            ],
            'cmt' => [
                'active_spk_count' => $activeSpkCount,
                'completed_spk_count' => $completedSpkCount,
                'avg_unit_cogs_minor' => $avgCogs,
            ],
        ];
    }
}
