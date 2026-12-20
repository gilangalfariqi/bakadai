<?php

declare(strict_types=1);

namespace App\Modules\Analytics\Services;

use App\Models\InventoryBalance;
use App\Models\ProductVariant;
use App\Models\SkuDailyMetric;
use App\Models\StockMovement;
use App\Modules\Inventory\Enums\StockMovementType;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;

final class InventoryAnalyticsService
{
    /** @var list<string> */
    private const SALE_MOVEMENT_TYPES = [
        StockMovementType::OutSalePos->value,
        StockMovementType::OutSaleOnline->value,
        StockMovementType::OutSaleWholesale->value,
    ];

    /**
     * Recompute daily pre-aggregated SKU analytics snapshot (ABC x FSN, Broken Size, Frozen Cash).
     *
     * @return Collection<int, SkuDailyMetric>
     */
    public function aggregateForOrganization(string $organizationId, int $windowDays = 30, ?Carbon $asOfDate = null): Collection
    {
        $date = ($asOfDate ?? now())->copy()->startOfDay();
        $windowStart = $date->copy()->subDays($windowDays);

        /** @var Collection<int, ProductVariant> $variants */
        $variants = ProductVariant::query()
            ->where('organization_id', $organizationId)
            ->with(['style', 'colorway'])
            ->get();

        if ($variants->isEmpty()) {
            return collect();
        }

        // Sum on-hand stock per variant across all non-quarantine warehouses
        /** @var array<string, int> $stockByVariant */
        $stockByVariant = InventoryBalance::query()
            ->where('organization_id', $organizationId)
            ->selectRaw('product_variant_id, SUM(qty_on_hand) as total_qty')
            ->groupBy('product_variant_id')
            ->pluck('total_qty', 'product_variant_id')
            ->map(fn ($v): int => (int) $v)
            ->all();

        // Detect Broken Size per (product_style_id, style_colorway_id)
        /** @var array<string, bool> $brokenColorwayMap */
        $brokenColorwayMap = [];
        $groupedByColorway = $variants->groupBy(fn (ProductVariant $v): string => "{$v->product_style_id}|{$v->style_colorway_id}");

        foreach ($groupedByColorway as $groupKey => $groupVariants) {
            $totalColorStock = $groupVariants->sum(fn (ProductVariant $v): int => max(0, $stockByVariant[$v->id] ?? 0));
            $coreVariants = $groupVariants->where('is_core_size', true);

            $allCoreZero = $coreVariants->isNotEmpty()
                && $coreVariants->every(fn (ProductVariant $v): bool => ($stockByVariant[$v->id] ?? 0) <= 0);

            $brokenColorwayMap[$groupKey] = ($totalColorStock >= 5 && $allCoreZero);
        }

        // Pull 30-day sales movements
        $salesRows = StockMovement::query()
            ->where('organization_id', $organizationId)
            ->whereIn('movement_type', self::SALE_MOVEMENT_TYPES)
            ->where('moved_at', '>=', $windowStart)
            ->selectRaw('product_variant_id, SUM(ABS(quantity_delta)) as qty_sold, SUM(total_cost_minor) as total_cogs, MAX(moved_at) as last_sale_at')
            ->groupBy('product_variant_id')
            ->get()
            ->keyBy('product_variant_id');

        // Pull 30-day inbound receipts for Sell-Through %
        $inboundRows = StockMovement::query()
            ->where('organization_id', $organizationId)
            ->whereIn('movement_type', [
                StockMovementType::InSupplierPo->value,
                StockMovementType::InProductionQc->value,
            ])
            ->where('moved_at', '>=', $windowStart)
            ->selectRaw('product_variant_id, SUM(quantity_delta) as qty_in')
            ->groupBy('product_variant_id')
            ->pluck('qty_in', 'product_variant_id')
            ->map(fn ($v): int => (int) $v)
            ->all();

        // Compute raw profit & velocity per variant first to rank ABC
        /** @var list<array<string, mixed>> $computed */
        $computed = [];
        $totalOrgProfit = 0;

        foreach ($variants as $variant) {
            $saleRow = $salesRows->get($variant->id);
            $qtySold = $saleRow !== null ? (int) $saleRow->getAttribute('qty_sold') : 0;
            $cogs = $saleRow !== null ? (int) $saleRow->getAttribute('total_cogs') : 0;
            $revenue = $qtySold * $variant->retail_price_minor;
            $grossProfit = max(0, $revenue - $cogs);
            $totalOrgProfit += $grossProfit;

            $qtyOnHand = $stockByVariant[$variant->id] ?? 0;
            $dailyVelocity = $qtySold / max(1, $windowDays);
            $daysOfSupply = $dailyVelocity > 0 ? (int) floor(max(0, $qtyOnHand) / $dailyVelocity) : null;

            $qtyReceived = $inboundRows[$variant->id] ?? 0;
            $denominator = max(1, max(0, $qtyOnHand) + $qtySold, $qtyReceived);
            $sellThroughBps = (int) min(10_000, round(($qtySold / $denominator) * 10_000));

            $lastSaleRaw = $saleRow?->getAttribute('last_sale_at');
            $daysSinceLastSale = $lastSaleRaw !== null
                ? (int) Carbon::parse((string) $lastSaleRaw)->diffInDays($date)
                : null;

            // FSN classification
            $fsn = 'N';
            if ($sellThroughBps >= 5_000 || ($daysSinceLastSale !== null && $daysSinceLastSale <= 7 && $qtySold > 0)) {
                $fsn = 'F';
            } elseif ($sellThroughBps >= 1_000 || ($daysSinceLastSale !== null && $daysSinceLastSale < 45 && $qtySold > 0)) {
                $fsn = 'S';
            }

            $colorKey = "{$variant->product_style_id}|{$variant->style_colorway_id}";
            $isBrokenSize = $brokenColorwayMap[$colorKey] ?? false;
            $frozenCash = ($fsn === 'N' && $qtyOnHand > 0) ? ($qtyOnHand * $variant->avg_unit_cost_minor) : 0;

            $computed[] = [
                'variant' => $variant,
                'qty_sold_30d' => $qtySold,
                'gross_revenue_30d_minor' => $revenue,
                'cogs_30d_minor' => $cogs,
                'gross_profit_30d_minor' => $grossProfit,
                'qty_on_hand_snapshot' => $qtyOnHand,
                'daily_velocity_x100' => (int) round($dailyVelocity * 100),
                'days_of_supply' => $daysOfSupply,
                'sell_through_bps' => $sellThroughBps,
                'days_since_last_sale' => $daysSinceLastSale,
                'fsn_class' => $fsn,
                'is_broken_size' => $isBrokenSize,
                'frozen_cash_minor' => $frozenCash,
            ];
        }

        // Sort descending by gross profit for ABC Pareto (0-80% A, 80-95% B, 95-100% C)
        usort($computed, static fn (array $a, array $b): int => $b['gross_profit_30d_minor'] <=> $a['gross_profit_30d_minor']);

        $cumulativeProfit = 0;
        /** @var Collection<int, SkuDailyMetric> $saved */
        $saved = collect();

        foreach ($computed as $row) {
            /** @var ProductVariant $variant */
            $variant = $row['variant'];
            $profit = (int) $row['gross_profit_30d_minor'];

            if ($totalOrgProfit <= 0 || $profit <= 0) {
                $abc = 'C';
            } else {
                $prevPct = ($cumulativeProfit / $totalOrgProfit) * 100;
                $cumulativeProfit += $profit;

                if ($prevPct < 80.0) {
                    $abc = 'A';
                } elseif ($prevPct < 95.0) {
                    $abc = 'B';
                } else {
                    $abc = 'C';
                }
            }

            $metric = SkuDailyMetric::query()->updateOrCreate(
                [
                    'organization_id' => $organizationId,
                    'product_variant_id' => $variant->id,
                    'metric_date' => $date->toDateString(),
                ],
                [
                    'qty_sold_30d' => $row['qty_sold_30d'],
                    'gross_revenue_30d_minor' => $row['gross_revenue_30d_minor'],
                    'cogs_30d_minor' => $row['cogs_30d_minor'],
                    'gross_profit_30d_minor' => $profit,
                    'qty_on_hand_snapshot' => $row['qty_on_hand_snapshot'],
                    'daily_velocity_x100' => $row['daily_velocity_x100'],
                    'days_of_supply' => $row['days_of_supply'],
                    'sell_through_bps' => $row['sell_through_bps'],
                    'days_since_last_sale' => $row['days_since_last_sale'],
                    'abc_class' => $abc,
                    'fsn_class' => $row['fsn_class'],
                    'is_broken_size' => $row['is_broken_size'],
                    'frozen_cash_minor' => $row['frozen_cash_minor'],
                ]
            );

            $saved->push($metric);
        }

        return $saved;
    }

    /**
     * @return array{tone: string, action: string}
     */
    public function recommendationFor(SkuDailyMetric $metric): array
    {
        if ($metric->abc_class === 'A' && $metric->fsn_class === 'F' && $metric->days_of_supply !== null && $metric->days_of_supply <= 10) {
            $suggestedQty = max(10, (int) ceil(($metric->daily_velocity_x100 / 100) * 14));

            return [
                'tone' => 'restock',
                'action' => "Segera Restock / Jahit Ulang ±{$suggestedQty} pcs (Habis dalam {$metric->days_of_supply} hari)",
            ];
        }

        if ($metric->is_broken_size) {
            return [
                'tone' => 'broken_size',
                'action' => 'Ukuran Inti Habis (Size Pincang) — Aktifkan Clearance Khusus Size Sisa',
            ];
        }

        if ($metric->fsn_class === 'N' && $metric->qty_on_hand_snapshot > 0) {
            return [
                'tone' => 'deadstock',
                'action' => 'Deadstock — Pasangkan Paket Bundling dengan Kelas A atau Cuci Gudang',
            ];
        }

        return [
            'tone' => 'healthy',
            'action' => 'Perputaran stok sehat, pantau rutin',
        ];
    }
}
