<?php

declare(strict_types=1);

namespace App\Modules\Admin\Services;

use App\Models\ApArEntry;
use App\Models\InventoryBalance;
use App\Models\JournalEntry;
use App\Models\MarketplaceSettlement;
use App\Models\Organization;
use App\Models\ProductStyle;
use App\Models\ProductVariant;
use App\Models\SalesOrder;
use App\Models\StockMovement;
use App\Models\User;
use App\Modules\Authorization\FeatureFlags;
use App\Modules\Bookkeeping\Services\FinancialReportService;
use App\Modules\Tenancy\TenantContext;
use Illuminate\Support\Carbon;

final class PlatformAdminReportService
{
    public function __construct(
        private readonly FinancialReportService $reportService,
        private readonly TenantContext $tenantContext,
    ) {}

    /**
     * Platform-wide read-only summary across all registered organizations/accounts.
     *
     * @return array<string, mixed>
     */
    public function buildOverview(Carbon $from, Carbon $to): array
    {
        $organizations = Organization::query()
            ->with(['subscription.plan', 'users.roles'])
            ->orderBy('name')
            ->get();

        $totalUsers = User::query()->where('is_platform_admin', false)->count();
        $totalGmv = 0;
        $totalNetProfit = 0;
        $totalOffline = 0;
        $totalOnline = 0;
        $totalInventoryAsset = 0;
        $totalStockPcs = 0;
        $totalOrders = 0;
        $totalCashAndBank = 0;

        $rows = [];

        foreach ($organizations as $org) {
            $metrics = $this->runInOrganizationScope($org->id, function () use ($org, $from, $to): array {
                $summary = $this->reportService->buildDashboardSummary($org->id, $from, $to);

                /** @var array<string, int> $pnl */
                $pnl = $summary['income_statement'];
                /** @var array<string, int> $bs */
                $bs = $summary['balance_sheet'];
                /** @var array<string, int|float> $channel */
                $channel = $summary['channel_breakdown'];

                $stylesCount = ProductStyle::query()->count();
                $variantsCount = ProductVariant::query()->count();
                $stockPcs = (int) InventoryBalance::query()->sum('qty_on_hand');
                $ordersCount = SalesOrder::query()
                    ->whereBetween('sold_at', [$from->copy()->startOfDay(), $to->copy()->endOfDay()])
                    ->count();
                $settlementsCount = MarketplaceSettlement::query()
                    ->whereDate('settlement_date', '>=', $from->toDateString())
                    ->whereDate('settlement_date', '<=', $to->toDateString())
                    ->count();
                $openApArCount = ApArEntry::query()->where('status', '!=', 'paid')->count();

                $owner = $org->users->first(static fn (User $u): bool => $u->hasRole('owner')) ?? $org->users->first();
                $subscription = $org->subscription;
                $planCode = $subscription !== null && $subscription->plan !== null ? $subscription->plan->code : 'free';

                return [
                    'id' => $org->id,
                    'name' => $org->name,
                    'slug' => $org->slug,
                    'owner_name' => $owner !== null ? $owner->name : '-',
                    'owner_email' => $owner !== null ? $owner->email : '-',
                    'users_count' => $org->users->count(),
                    'subscription_status' => $subscription !== null ? $subscription->status : 'none',
                    'plan_code' => $planCode,
                    'styles_count' => $stylesCount,
                    'variants_count' => $variantsCount,
                    'stock_pcs' => $stockPcs,
                    'orders_count' => $ordersCount,
                    'settlements_count' => $settlementsCount,
                    'open_apar_count' => $openApArCount,
                    'gross_sales_minor' => (int) $pnl['gross_sales_minor'],
                    'net_profit_minor' => (int) $pnl['net_profit_minor'],
                    'offline_sales_minor' => (int) $channel['total_offline_minor'],
                    'online_sales_minor' => (int) $channel['online_marketplace_minor'],
                    'cash_and_bank_minor' => (int) $bs['cash_and_bank_minor'],
                    'inventory_asset_minor' => (int) $bs['inventory_asset_minor'],
                    'created_at' => $org->created_at?->toDateString() ?? '-',
                ];
            });

            $totalGmv += $metrics['gross_sales_minor'];
            $totalNetProfit += $metrics['net_profit_minor'];
            $totalOffline += $metrics['offline_sales_minor'];
            $totalOnline += $metrics['online_sales_minor'];
            $totalInventoryAsset += $metrics['inventory_asset_minor'];
            $totalStockPcs += $metrics['stock_pcs'];
            $totalOrders += $metrics['orders_count'];
            $totalCashAndBank += $metrics['cash_and_bank_minor'];

            $rows[] = $metrics;
        }

        usort($rows, static fn (array $a, array $b): int => $b['gross_sales_minor'] <=> $a['gross_sales_minor']);

        $offlineSharePct = $totalGmv > 0 ? round(($totalOffline / $totalGmv) * 100, 1) : 0.0;
        $onlineSharePct = $totalGmv > 0 ? round(($totalOnline / $totalGmv) * 100, 1) : 0.0;

        return [
            'period' => [
                'from' => $from->toDateString(),
                'to' => $to->toDateString(),
            ],
            'kpis' => [
                'total_organizations' => $organizations->count(),
                'total_users' => $totalUsers,
                'total_gmv_minor' => $totalGmv,
                'total_net_profit_minor' => $totalNetProfit,
                'total_offline_minor' => $totalOffline,
                'total_online_minor' => $totalOnline,
                'offline_share_pct' => $offlineSharePct,
                'online_share_pct' => $onlineSharePct,
                'total_inventory_asset_minor' => $totalInventoryAsset,
                'total_stock_pcs' => $totalStockPcs,
                'total_orders' => $totalOrders,
                'total_cash_and_bank_minor' => $totalCashAndBank,
            ],
            'organizations' => $rows,
        ];
    }

    /**
     * Full read-only deep-dive report for a single organization/account down to ledger roots.
     *
     * @return array<string, mixed>
     */
    public function buildOrganizationDeepDive(Organization $organization, Carbon $from, Carbon $to): array
    {
        $organization->load(['subscription.plan', 'users.roles']);
        $flags = FeatureFlags::activeFor($organization);

        return $this->runInOrganizationScope($organization->id, function () use ($organization, $flags, $from, $to): array {
            $financial = $this->reportService->buildDashboardSummary($organization->id, $from, $to);

            $users = $organization->users->map(static fn (User $u): array => [
                'id' => $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'roles' => $u->getRoleNames()->values()->all(),
                'created_at' => $u->created_at?->toDateString() ?? '-',
            ])->values()->all();

            $inventory = InventoryBalance::query()
                ->with(['warehouse', 'variant.style', 'variant.colorway'])
                ->orderByDesc('qty_on_hand')
                ->limit(100)
                ->get()
                ->map(static fn (InventoryBalance $b): array => [
                    'id' => $b->id,
                    'warehouse_name' => $b->warehouse->name ?? '-',
                    'sku' => $b->variant->sku ?? '-',
                    'short_code' => $b->variant->short_code ?? '-',
                    'style_name' => $b->variant->style->name ?? '-',
                    'color_name' => $b->variant->colorway->color_name ?? '-',
                    'size_code' => $b->variant->size_code ?? '-',
                    'qty_on_hand' => (int) $b->qty_on_hand,
                    'reorder_point' => (int) ($b->variant->reorder_point ?? 0),
                    'avg_unit_cost_minor' => (int) ($b->variant->avg_unit_cost_minor ?? 0),
                    'asset_value_minor' => (int) $b->qty_on_hand * (int) ($b->variant->avg_unit_cost_minor ?? 0),
                ])
                ->values()
                ->all();

            $recentOrders = SalesOrder::query()
                ->with('customer')
                ->whereBetween('sold_at', [$from->copy()->startOfDay(), $to->copy()->endOfDay()])
                ->latest('sold_at')
                ->limit(40)
                ->get()
                ->map(static fn (SalesOrder $o): array => [
                    'id' => $o->id,
                    'order_number' => $o->order_number,
                    'sold_at' => $o->sold_at->format('Y-m-d H:i'),
                    'order_type' => $o->order_type,
                    'customer_name' => $o->customer->name ?? 'Umum / Walk-in',
                    'grand_total_minor' => (int) $o->grand_total_minor,
                    'paid_minor' => (int) $o->paid_minor,
                    'outstanding_minor' => (int) $o->outstanding_minor,
                    'payment_status' => $o->payment_status,
                ])
                ->values()
                ->all();

            $settlements = MarketplaceSettlement::query()
                ->with('salesChannel')
                ->whereDate('settlement_date', '>=', $from->toDateString())
                ->whereDate('settlement_date', '<=', $to->toDateString())
                ->latest('settlement_date')
                ->limit(40)
                ->get()
                ->map(static fn (MarketplaceSettlement $s): array => [
                    'id' => $s->id,
                    'channel_name' => $s->salesChannel->account_name ?? '-',
                    'platform_order_sn' => $s->platform_order_sn,
                    'settlement_date' => $s->settlement_date->toDateString(),
                    'gross_sales_minor' => (int) $s->gross_sales_minor,
                    'deductions_minor' => (int) $s->seller_voucher_minor
                        + (int) $s->platform_admin_fee_minor
                        + (int) $s->affiliate_commission_minor
                        + (int) $s->shipping_diff_minor,
                    'net_payout_minor' => (int) $s->net_payout_minor,
                ])
                ->values()
                ->all();

            $apArEntries = ApArEntry::query()
                ->orderBy('due_date')
                ->limit(40)
                ->get()
                ->map(static fn (ApArEntry $e): array => [
                    'id' => $e->id,
                    'entry_type' => $e->entry_type,
                    'counterparty_name' => $e->counterparty_name,
                    'reference_code' => $e->reference_code,
                    'total_amount_minor' => (int) $e->total_amount_minor,
                    'remaining_minor' => max(0, (int) $e->total_amount_minor - (int) $e->paid_amount_minor),
                    'due_date' => $e->due_date->toDateString(),
                    'status' => $e->status,
                ])
                ->values()
                ->all();

            $recentJournals = JournalEntry::query()
                ->with('lines.account')
                ->whereDate('entry_date', '>=', $from->toDateString())
                ->whereDate('entry_date', '<=', $to->toDateString())
                ->latest('entry_date')
                ->latest('created_at')
                ->limit(40)
                ->get()
                ->map(static fn (JournalEntry $entry): array => [
                    'id' => $entry->id,
                    'entry_number' => $entry->entry_number,
                    'entry_date' => $entry->entry_date->toDateString(),
                    'description' => $entry->description,
                    'source_type' => $entry->source_type,
                    'lines' => $entry->lines->map(static fn ($line): array => [
                        'account_code' => $line->account->code ?? '-',
                        'account_name' => $line->account->name ?? '-',
                        'debit_minor' => (int) $line->debit_minor,
                        'credit_minor' => (int) $line->credit_minor,
                    ])->values()->all(),
                ])
                ->values()
                ->all();

            $recentMovements = StockMovement::query()
                ->with(['variant', 'warehouse'])
                ->whereBetween('moved_at', [$from->copy()->startOfDay(), $to->copy()->endOfDay()])
                ->latest('moved_at')
                ->limit(40)
                ->get()
                ->map(static fn (StockMovement $m): array => [
                    'id' => $m->id,
                    'moved_at' => $m->moved_at->format('Y-m-d H:i'),
                    'sku' => $m->variant->sku ?? '-',
                    'warehouse_name' => $m->warehouse->name ?? '-',
                    'movement_type' => $m->movement_type->value,
                    'quantity_delta' => (int) $m->quantity_delta,
                    'balance_after' => (int) $m->balance_after,
                    'reference_code' => $m->reference_code,
                ])
                ->values()
                ->all();

            $subscription = $organization->subscription;
            $planCode = $subscription !== null && $subscription->plan !== null ? $subscription->plan->code : 'free';

            return [
                'organization' => [
                    'id' => $organization->id,
                    'name' => $organization->name,
                    'slug' => $organization->slug,
                    'currency' => $organization->currency,
                    'subscription_status' => $subscription !== null ? $subscription->status : 'none',
                    'plan_code' => $planCode,
                    'created_at' => $organization->created_at?->toDateString() ?? '-',
                    'modes' => $flags,
                ],
                'financial' => $financial,
                'users' => $users,
                'inventory' => $inventory,
                'recentOrders' => $recentOrders,
                'settlements' => $settlements,
                'apArEntries' => $apArEntries,
                'recentJournals' => $recentJournals,
                'recentMovements' => $recentMovements,
            ];
        });
    }

    /**
     * Temporarily scope TenantContext for read-only inspection, always restoring previous context.
     *
     * @template T
     *
     * @param  callable(): T  $callback
     * @return T
     */
    private function runInOrganizationScope(string $organizationId, callable $callback): mixed
    {
        $prevOrgId = $this->tenantContext->organizationId();
        $prevUserId = $this->tenantContext->userId();

        $this->tenantContext->set($organizationId, $prevUserId);

        try {
            return $callback();
        } finally {
            if ($prevOrgId !== null) {
                $this->tenantContext->set($prevOrgId, $prevUserId);
            } else {
                $this->tenantContext->reset();
            }
        }
    }
}
