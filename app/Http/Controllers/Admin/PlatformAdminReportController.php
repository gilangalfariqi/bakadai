<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Organization;
use App\Modules\Admin\Services\PlatformAdminReportService;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

final class PlatformAdminReportController extends Controller
{
    public function index(Request $request, PlatformAdminReportService $service): Response
    {
        $from = $request->filled('from') ? Carbon::parse((string) $request->query('from')) : now()->startOfMonth();
        $to = $request->filled('to') ? Carbon::parse((string) $request->query('to')) : now()->endOfMonth();

        return Inertia::render('admin/reports/index', [
            'overview' => $service->buildOverview($from, $to),
        ]);
    }

    public function show(
        Request $request,
        Organization $organization,
        PlatformAdminReportService $service,
    ): Response {
        $from = $request->filled('from') ? Carbon::parse((string) $request->query('from')) : now()->startOfMonth();
        $to = $request->filled('to') ? Carbon::parse((string) $request->query('to')) : now()->endOfMonth();

        return Inertia::render('admin/reports/show', $service->buildOrganizationDeepDive($organization, $from, $to));
    }

    public function exportOrganizationCsv(
        Request $request,
        Organization $organization,
        PlatformAdminReportService $service,
    ): StreamedResponse {
        $from = $request->filled('from') ? Carbon::parse((string) $request->query('from')) : now()->startOfMonth();
        $to = $request->filled('to') ? Carbon::parse((string) $request->query('to')) : now()->endOfMonth();

        $deepDive = $service->buildOrganizationDeepDive($organization, $from, $to);
        /** @var array<string, mixed> $financial */
        $financial = $deepDive['financial'];
        /** @var array<string, int> $pnl */
        $pnl = $financial['income_statement'];
        /** @var array<string, int> $bs */
        $bs = $financial['balance_sheet'];
        /** @var array<string, int|float> $ch */
        $ch = $financial['channel_breakdown'];

        return response()->streamDownload(function () use ($organization, $from, $to, $pnl, $bs, $ch): void {
            $out = fopen('php://output', 'w');
            if ($out === false) {
                return;
            }

            fputcsv($out, ['Admin Read-Only Account Report', $organization->name, "{$from->toDateString()} s/d {$to->toDateString()}"]);
            fputcsv($out, ['Bagian', 'Metrik', 'Nilai (IDR)']);
            fputcsv($out, ['Kanal', 'Omset Offline POS', $ch['pos_offline_minor']]);
            fputcsv($out, ['Kanal', 'Omset Offline Grosir', $ch['wholesale_offline_minor']]);
            fputcsv($out, ['Kanal', 'Omset Online Marketplace', $ch['online_marketplace_minor']]);
            fputcsv($out, ['Laba-Rugi', 'Penjualan Kotor', $pnl['gross_sales_minor']]);
            fputcsv($out, ['Laba-Rugi', 'Diskon & Retur', -$pnl['contra_revenue_minor']]);
            fputcsv($out, ['Laba-Rugi', 'HPP Pakaian Terjual', -$pnl['cogs_minor']]);
            fputcsv($out, ['Laba-Rugi', 'Total Beban Operasional & Platform', -$pnl['total_opex_minor']]);
            fputcsv($out, ['Laba-Rugi', 'LABA BERSIH', $pnl['net_profit_minor']]);
            fputcsv($out, ['Neraca', 'Kas & Bank', $bs['cash_and_bank_minor']]);
            fputcsv($out, ['Neraca', 'Escrow Marketplace', $bs['escrow_receivable_minor']]);
            fputcsv($out, ['Neraca', 'Piutang Grosir AR', $bs['wholesale_ar_minor']]);
            fputcsv($out, ['Neraca', 'Aset Persediaan', $bs['inventory_asset_minor']]);
            fputcsv($out, ['Neraca', 'Total Aset', $bs['total_assets_minor']]);
            fputcsv($out, ['Neraca', 'Total Kewajiban', $bs['total_liabilities_minor']]);
            fputcsv($out, ['Neraca', 'Ekuitas Pemilik', $bs['owner_equity_minor']]);
            fclose($out);
        }, "admin-report-{$organization->slug}-{$from->format('Ymd')}-{$to->format('Ymd')}.csv", ['Content-Type' => 'text/csv; charset=UTF-8']);
    }
}
