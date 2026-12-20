<?php

declare(strict_types=1);

namespace App\Modules\Bookkeeping\Services;

use App\Models\JournalEntryLine;
use App\Models\StockMovement;
use App\Modules\Inventory\Enums\StockMovementType;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

final class FinancialReportService
{
    /**
     * Computes Profit & Loss (Income Statement), Balance Sheet snapshot,
     * Restock Sinking Fund vs Safe Withdrawable Profit, and UMKM 0.5% Tax (PP 55).
     *
     * @return array<string, mixed>
     */
    public function buildDashboardSummary(
        string $organizationId,
        Carbon $from,
        Carbon $to,
        string $taxpayerType = 'individual', // individual (500jt exemption) or corporate
    ): array {
        $balancesByCode = $this->accountBalancesByCode($organizationId, $from, $to);
        $cumulativeBalances = $this->accountBalancesByCode($organizationId);

        // Income Statement (Period)
        $posOfflineSales = $balancesByCode['4110'] ?? 0;
        $onlineMarketplaceSales = $balancesByCode['4120'] ?? 0;
        $wholesaleOfflineSales = $balancesByCode['4130'] ?? 0;
        $grossSales = $posOfflineSales + $onlineMarketplaceSales + $wholesaleOfflineSales;
        $totalOfflineSales = $posOfflineSales + $wholesaleOfflineSales;
        $offlineSharePct = $grossSales > 0 ? round(($totalOfflineSales / $grossSales) * 100, 1) : 0.0;
        $onlineSharePct = $grossSales > 0 ? round(($onlineMarketplaceSales / $grossSales) * 100, 1) : 0.0;
        $contraRevenue = ($balancesByCode['4210'] ?? 0) + ($balancesByCode['4220'] ?? 0);
        $netRevenue = $grossSales - $contraRevenue;

        $cogs = ($balancesByCode['5100'] ?? 0) + ($balancesByCode['5200'] ?? 0);
        $grossProfit = $netRevenue - $cogs;

        $marketplaceAdmin = $balancesByCode['6110'] ?? 0;
        $affiliateCost = $balancesByCode['6120'] ?? 0;
        $adsExpense = $balancesByCode['6130'] ?? 0;
        $endorseExpense = $balancesByCode['6140'] ?? 0;
        $packingExpense = $balancesByCode['6150'] ?? 0;
        $shippingRtsExpense = $balancesByCode['6160'] ?? 0;
        $payrollExpense = $balancesByCode['6210'] ?? 0;
        $storeOpex = $balancesByCode['6220'] ?? 0;
        $roundingVariance = $balancesByCode['6990'] ?? 0;

        $totalOperatingExpenses = $marketplaceAdmin + $affiliateCost + $adsExpense + $endorseExpense
            + $packingExpense + $shippingRtsExpense + $payrollExpense + $storeOpex + $roundingVariance;

        $netProfit = $grossProfit - $totalOperatingExpenses;

        // Balance Sheet Snapshot (Cumulative)
        $cashDrawerBalance = $cumulativeBalances['1110'] ?? 0;
        $bankBalance = $cumulativeBalances['1120'] ?? 0;
        $cashAndBank = $cashDrawerBalance + $bankBalance;
        $escrowReceivable = $cumulativeBalances['1131'] ?? 0;
        $wholesaleAr = $cumulativeBalances['1132'] ?? 0;
        $inventoryAsset = ($cumulativeBalances['1141'] ?? 0) + ($cumulativeBalances['1142'] ?? 0) + ($cumulativeBalances['1143'] ?? 0);
        $totalAssets = $cashAndBank + $escrowReceivable + $wholesaleAr + $inventoryAsset;

        $totalLiabilities = ($cumulativeBalances['2110'] ?? 0) + ($cumulativeBalances['2120'] ?? 0) + ($cumulativeBalances['2130'] ?? 0);
        $ownerEquity = ($cumulativeBalances['3100'] ?? 0) - ($cumulativeBalances['3200'] ?? 0) + ($cumulativeBalances['3300'] ?? 0);

        $periodCashFlow = $this->cashAndBankPeriodFlows($organizationId, $from, $to);

        // Restock Sinking Fund vs Safe Withdrawable Profit
        $replacementCogsSold = (int) StockMovement::query()
            ->where('organization_id', $organizationId)
            ->whereIn('movement_type', [
                StockMovementType::OutSalePos->value,
                StockMovementType::OutSaleOnline->value,
                StockMovementType::OutSaleWholesale->value,
            ])
            ->whereBetween('moved_at', [$from->copy()->startOfDay(), $to->copy()->endOfDay()])
            ->sum('total_cost_minor');

        $sinkingFundRequired = max($cogs, $replacementCogsSold);
        $safeWithdrawableProfit = max(0, $cashAndBank - $sinkingFundRequired);

        // UMKM Final Tax 0.5% (PP 55 Tahun 2022)
        $umkmTax = $this->calculateUmkmTax($organizationId, $to->year, $taxpayerType);

        return [
            'period' => [
                'from' => $from->toDateString(),
                'to' => $to->toDateString(),
            ],
            'income_statement' => [
                'gross_sales_minor' => $grossSales,
                'contra_revenue_minor' => $contraRevenue,
                'net_revenue_minor' => $netRevenue,
                'cogs_minor' => $cogs,
                'gross_profit_minor' => $grossProfit,
                'marketplace_admin_minor' => $marketplaceAdmin,
                'affiliate_cost_minor' => $affiliateCost,
                'ads_expense_minor' => $adsExpense,
                'endorse_expense_minor' => $endorseExpense,
                'packing_expense_minor' => $packingExpense,
                'shipping_rts_minor' => $shippingRtsExpense,
                'payroll_expense_minor' => $payrollExpense,
                'store_opex_minor' => $storeOpex,
                'total_opex_minor' => $totalOperatingExpenses,
                'net_profit_minor' => $netProfit,
            ],
            'balance_sheet' => [
                'cash_and_bank_minor' => $cashAndBank,
                'escrow_receivable_minor' => $escrowReceivable,
                'wholesale_ar_minor' => $wholesaleAr,
                'inventory_asset_minor' => $inventoryAsset,
                'total_assets_minor' => $totalAssets,
                'total_liabilities_minor' => $totalLiabilities,
                'owner_equity_minor' => $ownerEquity,
            ],
            'sinking_fund' => [
                'cash_and_bank_minor' => $cashAndBank,
                'restock_sinking_fund_minor' => $sinkingFundRequired,
                'safe_withdrawable_profit_minor' => $safeWithdrawableProfit,
            ],
            'umkm_tax' => $umkmTax,
            'channel_breakdown' => [
                'pos_offline_minor' => $posOfflineSales,
                'wholesale_offline_minor' => $wholesaleOfflineSales,
                'total_offline_minor' => $totalOfflineSales,
                'online_marketplace_minor' => $onlineMarketplaceSales,
                'online_platform_costs_minor' => $marketplaceAdmin + $affiliateCost + $adsExpense + $shippingRtsExpense,
                'offline_share_pct' => $offlineSharePct,
                'online_share_pct' => $onlineSharePct,
            ],
            'cash_flow' => [
                'cash_drawer_balance_minor' => $cashDrawerBalance,
                'bank_balance_minor' => $bankBalance,
                'escrow_balance_minor' => $escrowReceivable,
                'period_cash_in_minor' => $periodCashFlow['in_minor'],
                'period_cash_out_minor' => $periodCashFlow['out_minor'],
                'period_net_cash_flow_minor' => $periodCashFlow['in_minor'] - $periodCashFlow['out_minor'],
            ],
        ];
    }

    /**
     * PP 55 Tahun 2022 UMKM 0.5% Final Tax Calculation.
     * - WP Orang Pribadi (individual): first Rp 500.000.000/year gross turnover is Rp 0 tax; excess * 0.5%.
     * - WP Badan (corporate): 0.5% * gross turnover.
     *
     * @return array{year: int, taxpayer_type: string, annual_gross_turnover_minor: int, exemption_limit_minor: int, taxable_turnover_minor: int, estimated_tax_minor: int}
     */
    public function calculateUmkmTax(string $organizationId, int $year, string $taxpayerType = 'individual'): array
    {
        $yearStart = Carbon::create($year, 1, 1)->startOfDay();
        $yearEnd = Carbon::create($year, 12, 31)->endOfDay();

        $balances = $this->accountBalancesByCode($organizationId, $yearStart, $yearEnd);
        $grossTurnover = max(
            0,
            ($balances['4110'] ?? 0) + ($balances['4120'] ?? 0) + ($balances['4130'] ?? 0) - ($balances['4220'] ?? 0)
        );

        $exemption = $taxpayerType === 'individual' ? 500_000_000 : 0;
        $taxable = max(0, $grossTurnover - $exemption);
        $estimatedTax = (int) round($taxable * 0.005);

        return [
            'year' => $year,
            'taxpayer_type' => $taxpayerType,
            'annual_gross_turnover_minor' => $grossTurnover,
            'exemption_limit_minor' => $exemption,
            'taxable_turnover_minor' => $taxable,
            'estimated_tax_minor' => $estimatedTax,
        ];
    }

    /**
     * Anti-Boncos Margin & Break-Even Simulator.
     *
     * @return array{discounted_price_minor: int, variable_fees_minor: int, net_profit_minor: int, margin_pct: float, break_even_price_minor: int, is_boncos: bool}
     */
    public function simulateMargin(
        int $listPriceMinor,
        float $discountPct,
        int $sellerVoucherMinor,
        int $cogsMinor,
        int $packingCostMinor,
        float $platformAdminPct,
        float $affiliatePct,
        float $adsAllocationPct,
    ): array {
        $discountedPrice = (int) round($listPriceMinor * (1 - ($discountPct / 100))) - $sellerVoucherMinor;
        $totalVariableRate = ($platformAdminPct + $affiliatePct + $adsAllocationPct) / 100;
        $variableFees = (int) round(max(0, $discountedPrice) * $totalVariableRate);

        $netProfit = $discountedPrice - $variableFees - $cogsMinor - $packingCostMinor;
        $marginPct = $discountedPrice > 0 ? round(($netProfit / $discountedPrice) * 100, 2) : -100.0;

        $denominator = max(0.01, 1 - $totalVariableRate);
        $breakEvenPrice = (int) ceil(($cogsMinor + $packingCostMinor + $sellerVoucherMinor) / $denominator);

        return [
            'discounted_price_minor' => $discountedPrice,
            'variable_fees_minor' => $variableFees,
            'net_profit_minor' => $netProfit,
            'margin_pct' => $marginPct,
            'break_even_price_minor' => $breakEvenPrice,
            'is_boncos' => $netProfit <= 0,
        ];
    }

    /**
     * @return array<int|string, int>
     */
    private function accountBalancesByCode(string $organizationId, ?Carbon $from = null, ?Carbon $to = null): array
    {
        $query = JournalEntryLine::query()
            ->join('journal_entries', 'journal_entries.id', '=', 'journal_entry_lines.journal_entry_id')
            ->join('accounts', 'accounts.id', '=', 'journal_entry_lines.account_id')
            ->where('journal_entry_lines.organization_id', $organizationId)
            ->where('journal_entries.is_reversed', false);

        if ($from !== null && $to !== null) {
            $query->whereDate('journal_entries.entry_date', '>=', $from->toDateString())
                ->whereDate('journal_entries.entry_date', '<=', $to->toDateString());
        }

        $rows = $query
            ->select([
                'accounts.code',
                'accounts.normal_balance',
                DB::raw('SUM(journal_entry_lines.debit_minor) as total_debit'),
                DB::raw('SUM(journal_entry_lines.credit_minor) as total_credit'),
            ])
            ->groupBy('accounts.code', 'accounts.normal_balance')
            ->get();

        /** @var array<int|string, int> $result */
        $result = [];
        foreach ($rows as $row) {
            $debit = (int) $row->getAttribute('total_debit');
            $credit = (int) $row->getAttribute('total_credit');
            $normal = (string) $row->getAttribute('normal_balance');
            $code = (string) $row->getAttribute('code');

            $result[$code] = $normal === 'debit' ? ($debit - $credit) : ($credit - $debit);
        }

        return $result;
    }

    /**
     * @return array{in_minor: int, out_minor: int}
     */
    private function cashAndBankPeriodFlows(string $organizationId, Carbon $from, Carbon $to): array
    {
        $row = JournalEntryLine::query()
            ->join('journal_entries', 'journal_entries.id', '=', 'journal_entry_lines.journal_entry_id')
            ->join('accounts', 'accounts.id', '=', 'journal_entry_lines.account_id')
            ->where('journal_entry_lines.organization_id', $organizationId)
            ->where('journal_entries.is_reversed', false)
            ->whereIn('accounts.code', ['1110', '1120'])
            ->whereDate('journal_entries.entry_date', '>=', $from->toDateString())
            ->whereDate('journal_entries.entry_date', '<=', $to->toDateString())
            ->select([
                DB::raw('COALESCE(SUM(journal_entry_lines.debit_minor), 0) as total_in'),
                DB::raw('COALESCE(SUM(journal_entry_lines.credit_minor), 0) as total_out'),
            ])
            ->first();

        return [
            'in_minor' => $row !== null ? (int) $row->getAttribute('total_in') : 0,
            'out_minor' => $row !== null ? (int) $row->getAttribute('total_out') : 0,
        ];
    }
}
