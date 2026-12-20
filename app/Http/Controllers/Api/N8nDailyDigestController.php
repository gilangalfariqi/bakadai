<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\InventoryBalance;
use App\Models\Organization;
use App\Models\StockMovement;
use App\Modules\Bookkeeping\Services\FinancialReportService;
use App\Modules\Tenancy\TenantContext;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

final class N8nDailyDigestController extends Controller
{
    public function __invoke(
        Request $request,
        TenantContext $tenantContext,
        FinancialReportService $reportService,
    ): JsonResponse {
        $expectedSecret = (string) config('services.n8n.webhook_secret', '');
        $providedSecret = (string) $request->header('X-N8N-Secret', '');

        if ($expectedSecret === '' || ! hash_equals($expectedSecret, $providedSecret)) {
            return response()->json(['message' => 'Unauthorized webhook secret.'], 401);
        }

        $orgId = (string) $request->query('organization_id', '');
        $organization = Organization::query()->find($orgId);

        if ($organization === null) {
            return response()->json(['message' => 'Organization not found.'], 404);
        }

        try {
            $tenantContext->set($organization->id);

            $todayStart = now()->startOfDay();
            $todayEnd = now()->endOfDay();

            $pcsInToday = (int) StockMovement::query()
                ->whereBetween('moved_at', [$todayStart, $todayEnd])
                ->where('quantity_delta', '>', 0)
                ->sum('quantity_delta');

            $pcsOutToday = (int) abs((int) StockMovement::query()
                ->whereBetween('moved_at', [$todayStart, $todayEnd])
                ->where('quantity_delta', '<', 0)
                ->sum('quantity_delta'));

            $summary = $reportService->buildDashboardSummary($organization->id, $todayStart, $todayEnd);

            $lowStockSkus = InventoryBalance::query()
                ->with('variant')
                ->join('product_variants', 'product_variants.id', '=', 'inventory_balances.product_variant_id')
                ->whereColumn('inventory_balances.qty_on_hand', '<=', 'product_variants.reorder_point')
                ->orderBy('inventory_balances.qty_on_hand')
                ->limit(5)
                ->get(['inventory_balances.*'])
                ->map(fn (InventoryBalance $b): array => [
                    'sku' => $b->variant->sku,
                    'short_code' => $b->variant->short_code,
                    'qty_on_hand' => $b->qty_on_hand,
                ])->values()->all();

            $grossSales = (int) $summary['income_statement']['gross_sales_minor'];
            $netProfit = (int) $summary['income_statement']['net_profit_minor'];
            $safeWithdrawable = (int) $summary['sinking_fund']['safe_withdrawable_profit_minor'];

            $lowStockText = $lowStockSkus !== []
                ? implode("\n", array_map(fn (array $s): string => "- {$s['sku']} ({$s['short_code']}): sisa {$s['qty_on_hand']} pcs", $lowStockSkus))
                : '- Semua stok di atas batas aman';

            $waText = implode("\n", [
                "*Laporan Malam Fashion OS — {$organization->name}*",
                'Tanggal: '.now()->format('d M Y'),
                '',
                "Stok Masuk Hari Ini: +{$pcsInToday} pcs",
                "Stok Keluar Hari Ini: -{$pcsOutToday} pcs",
                'Omset Kotor Hari Ini: Rp '.number_format($grossSales, 0, ',', '.'),
                'Estimasi Laba Bersih: Rp '.number_format($netProfit, 0, ',', '.'),
                'Laba Bebas Pakai (Setelah Sinking Fund): Rp '.number_format($safeWithdrawable, 0, ',', '.'),
                '',
                '*Stok Kritis Perlu Restock:*',
                $lowStockText,
            ]);

            return response()->json([
                'organization' => [
                    'id' => $organization->id,
                    'name' => $organization->name,
                ],
                'date' => now()->toDateString(),
                'metrics' => [
                    'pcs_in_today' => $pcsInToday,
                    'pcs_out_today' => $pcsOutToday,
                    'gross_sales_today_minor' => $grossSales,
                    'net_profit_today_minor' => $netProfit,
                    'safe_withdrawable_profit_minor' => $safeWithdrawable,
                    'low_stock_skus' => $lowStockSkus,
                ],
                'whatsapp_text' => $waText,
            ]);
        } finally {
            $tenantContext->reset();
        }
    }
}
