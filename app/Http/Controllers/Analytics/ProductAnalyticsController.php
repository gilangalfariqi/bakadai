<?php

declare(strict_types=1);

namespace App\Http\Controllers\Analytics;

use App\Http\Controllers\Controller;
use App\Models\SkuDailyMetric;
use App\Models\User;
use App\Modules\Analytics\Services\InventoryAnalyticsService;
use App\Modules\Authorization\Enums\FashionRole;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

final class ProductAnalyticsController extends Controller
{
    public function index(Request $request, InventoryAnalyticsService $analyticsService): Response
    {
        /** @var User $user */
        $user = $request->user();
        $orgId = (string) $user->organization_id;
        $canViewProfit = $this->canViewProfit($user);

        return Inertia::render('analytics/products', [
            'canViewProfit' => $canViewProfit,
            'analytics' => Inertia::defer(function () use ($orgId, $canViewProfit, $analyticsService): array {
                $today = now()->toDateString();

                $metrics = SkuDailyMetric::query()
                    ->with(['variant.style', 'variant.colorway'])
                    ->whereDate('metric_date', $today)
                    ->orderByDesc('gross_profit_30d_minor')
                    ->get();

                if ($metrics->isEmpty()) {
                    $analyticsService->aggregateForOrganization($orgId, 30);
                    $metrics = SkuDailyMetric::query()
                        ->with(['variant.style', 'variant.colorway'])
                        ->whereDate('metric_date', $today)
                        ->orderByDesc('gross_profit_30d_minor')
                        ->get();
                }

                $frozenCashTotal = 0;
                $brokenSizeCount = 0;
                $criticalRestockCount = 0;

                $items = $metrics->map(function (SkuDailyMetric $m) use (
                    $canViewProfit,
                    $analyticsService,
                    &$frozenCashTotal,
                    &$brokenSizeCount,
                    &$criticalRestockCount,
                ): array {
                    $frozenCashTotal += $m->frozen_cash_minor;
                    if ($m->is_broken_size) {
                        $brokenSizeCount++;
                    }
                    $rec = $analyticsService->recommendationFor($m);
                    if ($rec['tone'] === 'restock') {
                        $criticalRestockCount++;
                    }

                    return [
                        'id' => $m->id,
                        'sku' => $m->variant->sku ?? '-',
                        'short_code' => $m->variant->short_code ?? '-',
                        'style_name' => $m->variant->style->name ?? '-',
                        'color_name' => $m->variant->colorway->color_name ?? '-',
                        'size_code' => $m->variant->size_code ?? '-',
                        'qty_sold_30d' => $m->qty_sold_30d,
                        'qty_on_hand' => $m->qty_on_hand_snapshot,
                        'daily_velocity' => round($m->daily_velocity_x100 / 100, 2),
                        'days_of_supply' => $m->days_of_supply,
                        'sell_through_pct' => round($m->sell_through_bps / 100, 1),
                        'abc_class' => $m->abc_class,
                        'fsn_class' => $m->fsn_class,
                        'is_broken_size' => $m->is_broken_size,
                        'gross_profit_30d_minor' => $canViewProfit ? $m->gross_profit_30d_minor : null,
                        'frozen_cash_minor' => $canViewProfit ? $m->frozen_cash_minor : null,
                        'recommendation_tone' => $rec['tone'],
                        'recommendation_action' => $rec['action'],
                    ];
                })->values()->all();

                return [
                    'as_of_date' => $today,
                    'summary' => [
                        'total_skus' => count($items),
                        'frozen_cash_total_minor' => $canViewProfit ? $frozenCashTotal : null,
                        'broken_size_count' => $brokenSizeCount,
                        'critical_restock_count' => $criticalRestockCount,
                    ],
                    'items' => $items,
                ];
            }),
        ]);
    }

    private function canViewProfit(User $user): bool
    {
        foreach (FashionRole::cases() as $role) {
            if ($role->canViewCogsAndProfit() && $user->hasRole($role->value)) {
                return true;
            }
        }

        return false;
    }
}
