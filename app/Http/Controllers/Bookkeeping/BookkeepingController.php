<?php

declare(strict_types=1);

namespace App\Http\Controllers\Bookkeeping;

use App\Http\Controllers\Controller;
use App\Models\AccountingPeriodLock;
use App\Models\ApArEntry;
use App\Models\JournalEntry;
use App\Models\MarketplaceSettlement;
use App\Models\ProductStyle;
use App\Models\SalesChannel;
use App\Models\User;
use App\Modules\Authorization\Enums\FashionRole;
use App\Modules\Bookkeeping\Services\ApparelCoaSeederService;
use App\Modules\Bookkeeping\Services\AutomatedJournalService;
use App\Modules\Bookkeeping\Services\FinancialReportService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Carbon;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

final class BookkeepingController extends Controller
{
    public function index(
        Request $request,
        ApparelCoaSeederService $coaSeeder,
        FinancialReportService $reportService,
    ): Response {
        /** @var User $user */
        $user = $request->user();
        $this->authorizeFinanceAccess($user);

        $orgId = (string) $user->organization_id;
        $coaSeeder->seedForOrganization($orgId);

        $from = $request->filled('from') ? Carbon::parse((string) $request->query('from')) : now()->startOfMonth();
        $to = $request->filled('to') ? Carbon::parse((string) $request->query('to')) : now()->endOfMonth();
        $taxpayerType = (string) $request->query('taxpayer_type', 'individual');

        $summary = $reportService->buildDashboardSummary($orgId, $from, $to, $taxpayerType);

        $recentJournals = JournalEntry::query()
            ->with('lines.account')
            ->latest('entry_date')
            ->latest('created_at')
            ->limit(25)
            ->get()
            ->map(fn (JournalEntry $entry): array => [
                'id' => $entry->id,
                'entry_number' => $entry->entry_number,
                'entry_date' => $entry->entry_date->toDateString(),
                'description' => $entry->description,
                'source_type' => $entry->source_type,
                'lines' => $entry->lines->map(fn ($line): array => [
                    'account_code' => $line->account->code ?? '-',
                    'account_name' => $line->account->name ?? '-',
                    'debit_minor' => $line->debit_minor,
                    'credit_minor' => $line->credit_minor,
                ])->values()->all(),
            ]);

        $latestLock = AccountingPeriodLock::query()->orderByDesc('locked_until_date')->first();
        $apArEntries = ApArEntry::query()->orderBy('due_date')->limit(30)->get()->map(fn (ApArEntry $e): array => [
            'id' => $e->id,
            'entry_type' => $e->entry_type,
            'counterparty_name' => $e->counterparty_name,
            'reference_code' => $e->reference_code,
            'total_amount_minor' => $e->total_amount_minor,
            'paid_amount_minor' => $e->paid_amount_minor,
            'remaining_minor' => max(0, $e->total_amount_minor - $e->paid_amount_minor),
            'due_date' => $e->due_date->toDateString(),
            'status' => $e->status,
        ]);

        return Inertia::render('bookkeeping/index', [
            'summary' => $summary,
            'recentJournals' => $recentJournals,
            'lockedUntilDate' => $latestLock?->locked_until_date->toDateString(),
            'apArEntries' => $apArEntries,
            'taxpayerType' => $taxpayerType,
        ]);
    }

    public function storeApAr(Request $request): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        $this->authorizeFinanceAccess($user);

        /** @var array{entry_type: string, counterparty_name: string, reference_code: string, total_amount_minor: int, due_date: string} $validated */
        $validated = $request->validate([
            'entry_type' => ['required', 'in:payable_ap,receivable_ar'],
            'counterparty_name' => ['required', 'string', 'max:160'],
            'reference_code' => ['required', 'string', 'max:96'],
            'total_amount_minor' => ['required', 'integer', 'min:1'],
            'due_date' => ['required', 'date'],
        ]);

        ApArEntry::query()->create([
            'organization_id' => $user->organization_id,
            ...$validated,
            'paid_amount_minor' => 0,
            'status' => 'open',
        ]);

        return back()->with('success', 'Catatan Hutang/Piutang berhasil disimpan.');
    }

    public function payApAr(Request $request, ApArEntry $entry, AutomatedJournalService $journalService): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        $this->authorizeFinanceAccess($user);

        /** @var array{amount_minor: int, payment_account_code: string} $validated */
        $validated = $request->validate([
            'amount_minor' => ['required', 'integer', 'min:1'],
            'payment_account_code' => ['required', 'in:1110,1120'],
        ]);

        $remaining = max(0, $entry->total_amount_minor - $entry->paid_amount_minor);
        $payAmount = min($validated['amount_minor'], $remaining);

        if ($payAmount > 0) {
            $lines = $entry->entry_type === 'payable_ap'
                ? [
                    ['account_code' => '2110', 'debit_minor' => $payAmount, 'memo' => "Bayar Hutang {$entry->counterparty_name}"],
                    ['account_code' => $validated['payment_account_code'], 'credit_minor' => $payAmount, 'memo' => "Ref {$entry->reference_code}"],
                ]
                : [
                    ['account_code' => $validated['payment_account_code'], 'debit_minor' => $payAmount, 'memo' => "Terima Piutang {$entry->counterparty_name}"],
                    ['account_code' => '1132', 'credit_minor' => $payAmount, 'memo' => "Ref {$entry->reference_code}"],
                ];

            $journalService->post(
                organizationId: (string) $user->organization_id,
                entryDate: now(),
                description: ($entry->entry_type === 'payable_ap' ? 'Pelunasan Hutang AP' : 'Penerimaan Piutang AR')." — {$entry->counterparty_name}",
                lines: $lines,
                sourceType: 'ap_ar_payment',
                sourceId: $entry->id,
                userId: $user->id,
            );

            $newPaid = $entry->paid_amount_minor + $payAmount;
            $entry->update([
                'paid_amount_minor' => $newPaid,
                'status' => $newPaid >= $entry->total_amount_minor ? 'paid' : 'partial',
            ]);
        }

        return back()->with('success', 'Pembayaran Hutang/Piutang berhasil dicatat & terjurnal.');
    }

    public function quickEntry(Request $request, AutomatedJournalService $journalService): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        $this->authorizeFinanceAccess($user);

        /** @var array{action_type: string, amount_minor: int, payment_account_code: string, entry_date: string, description: string} $validated */
        $validated = $request->validate([
            'action_type' => [
                'required',
                'in:ads_expense,packing_expense,payroll_expense,store_opex,endorse_expense,shipping_rts_expense,owner_prive,owner_capital_in,pos_cash_sale,wholesale_cash_sale,cash_to_bank_deposit,bank_to_cash_withdraw,escrow_to_bank_payout',
            ],
            'amount_minor' => ['required', 'integer', 'min:1'],
            'payment_account_code' => ['required', 'in:1110,1120'],
            'entry_date' => ['required', 'date'],
            'description' => ['required', 'string', 'max:255'],
        ]);

        $journalService->recordSimpleSellerAction(
            organizationId: (string) $user->organization_id,
            actionType: $validated['action_type'],
            amountMinor: $validated['amount_minor'],
            paymentAccountCode: $validated['payment_account_code'],
            entryDate: Carbon::parse($validated['entry_date']),
            description: $validated['description'],
            userId: $user->id,
        );

        return back()->with('success', 'Transaksi berhasil dicatat & otomatis membentuk Jurnal Double-Entry seimbang.');
    }

    public function lockPeriod(Request $request): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        $this->authorizeFinanceAccess($user);

        /** @var array{locked_until_date: string, notes?: string|null} $validated */
        $validated = $request->validate([
            'locked_until_date' => ['required', 'date'],
            'notes' => ['nullable', 'string', 'max:255'],
        ]);

        AccountingPeriodLock::query()->create([
            'organization_id' => $user->organization_id,
            'locked_until_date' => $validated['locked_until_date'],
            'locked_by' => $user->id,
            'notes' => $validated['notes'] ?? 'Tutup buku bulanan',
        ]);

        return back()->with('success', "Periode pembukuan sampai {$validated['locked_until_date']} berhasil dikunci.");
    }

    public function settlementsPage(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();
        $this->authorizeFinanceAccess($user);

        $channels = SalesChannel::query()->where('is_active', true)->get(['id', 'channel_type', 'account_name', 'default_admin_fee_bps']);

        $settlements = MarketplaceSettlement::query()
            ->with('salesChannel')
            ->latest('settlement_date')
            ->limit(50)
            ->get()
            ->map(fn (MarketplaceSettlement $s): array => [
                'id' => $s->id,
                'channel_name' => $s->salesChannel->account_name ?? '-',
                'platform_order_sn' => $s->platform_order_sn,
                'settlement_date' => $s->settlement_date->toDateString(),
                'gross_sales_minor' => $s->gross_sales_minor,
                'seller_voucher_minor' => $s->seller_voucher_minor,
                'platform_admin_fee_minor' => $s->platform_admin_fee_minor,
                'affiliate_commission_minor' => $s->affiliate_commission_minor,
                'shipping_diff_minor' => $s->shipping_diff_minor,
                'net_payout_minor' => $s->net_payout_minor,
                'status' => $s->status,
            ]);

        return Inertia::render('bookkeeping/settlements', [
            'channels' => $channels,
            'settlements' => $settlements,
        ]);
    }

    public function storeSettlement(Request $request, AutomatedJournalService $journalService): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        $this->authorizeFinanceAccess($user);

        /** @var array{sales_channel_id: string, platform_order_sn: string, settlement_date: string, gross_sales_minor: int, seller_voucher_minor: int, platform_admin_fee_minor: int, affiliate_commission_minor: int, shipping_diff_minor: int} $validated */
        $validated = $request->validate([
            'sales_channel_id' => ['required', 'uuid'],
            'platform_order_sn' => ['required', 'string', 'max:96'],
            'settlement_date' => ['required', 'date'],
            'gross_sales_minor' => ['required', 'integer', 'min:1'],
            'seller_voucher_minor' => ['required', 'integer', 'min:0'],
            'platform_admin_fee_minor' => ['required', 'integer', 'min:0'],
            'affiliate_commission_minor' => ['required', 'integer', 'min:0'],
            'shipping_diff_minor' => ['required', 'integer', 'min:0'],
        ]);

        $channel = SalesChannel::query()->findOrFail($validated['sales_channel_id']);

        $journalService->recordMarketplaceSettlement(
            organizationId: (string) $user->organization_id,
            channel: $channel,
            platformOrderSn: $validated['platform_order_sn'],
            settlementDate: Carbon::parse($validated['settlement_date']),
            grossSalesMinor: $validated['gross_sales_minor'],
            sellerVoucherMinor: $validated['seller_voucher_minor'],
            platformAdminFeeMinor: $validated['platform_admin_fee_minor'],
            affiliateCommissionMinor: $validated['affiliate_commission_minor'],
            shippingDiffMinor: $validated['shipping_diff_minor'],
            userId: $user->id,
        );

        return back()->with('success', "Pencairan Order {$validated['platform_order_sn']} berhasil direkonsiliasi & terjurnal.");
    }

    public function importSettlementsCsv(Request $request, AutomatedJournalService $journalService): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        $this->authorizeFinanceAccess($user);

        /** @var array{sales_channel_id: string, csv_file: UploadedFile} $validated */
        $validated = $request->validate([
            'sales_channel_id' => ['required', 'uuid'],
            'csv_file' => ['required', 'file', 'mimes:csv,txt', 'max:5120'],
        ]);

        $channel = SalesChannel::query()->findOrFail($validated['sales_channel_id']);
        $rawContent = (string) file_get_contents($validated['csv_file']->getRealPath());
        $lines = preg_split('/\r\n|\r|\n/', trim($rawContent)) ?: [];

        if (count($lines) < 2) {
            return back()->withErrors(['csv_file' => 'File CSV kosong atau tidak memiliki baris data.']);
        }

        $firstLine = (string) $lines[0];
        $delimiter = substr_count($firstLine, ';') > substr_count($firstLine, ',') ? ';' : ',';
        $headers = array_map(
            static fn (?string $h): string => strtolower(trim((string) preg_replace('/^\xEF\xBB\xBF/', '', (string) $h))),
            str_getcsv($firstLine, $delimiter),
        );

        $imported = 0;
        $skipped = 0;

        foreach (array_slice($lines, 1) as $line) {
            if (trim($line) === '') {
                continue;
            }

            $cols = str_getcsv($line, $delimiter);
            $row = [];
            foreach ($headers as $idx => $key) {
                $row[$key] = isset($cols[$idx]) ? trim((string) $cols[$idx]) : '';
            }

            $orderSn = $row['platform_order_sn'] ?? $row['order_sn'] ?? $row['no_pesanan'] ?? '';
            $dateStr = $row['settlement_date'] ?? $row['tanggal'] ?? now()->toDateString();
            $gross = (int) preg_replace('/[^0-9]/', '', $row['gross_sales_minor'] ?? $row['omset'] ?? '0');
            $voucher = (int) preg_replace('/[^0-9]/', '', $row['seller_voucher_minor'] ?? $row['voucher'] ?? '0');
            $adminFee = (int) preg_replace('/[^0-9]/', '', $row['platform_admin_fee_minor'] ?? $row['admin_fee'] ?? '0');
            $affiliate = (int) preg_replace('/[^0-9]/', '', $row['affiliate_commission_minor'] ?? $row['affiliate'] ?? '0');
            $shipping = (int) preg_replace('/[^0-9]/', '', $row['shipping_diff_minor'] ?? $row['ongkir'] ?? '0');

            if ($orderSn === '' || $gross <= 0) {
                $skipped++;

                continue;
            }

            try {
                $journalService->recordMarketplaceSettlement(
                    organizationId: (string) $user->organization_id,
                    channel: $channel,
                    platformOrderSn: $orderSn,
                    settlementDate: Carbon::parse($dateStr),
                    grossSalesMinor: $gross,
                    sellerVoucherMinor: $voucher,
                    platformAdminFeeMinor: $adminFee,
                    affiliateCommissionMinor: $affiliate,
                    shippingDiffMinor: $shipping,
                    userId: $user->id,
                );
                $imported++;
            } catch (ValidationException) {
                $skipped++;
            }
        }

        return back()->with('success', "Import CSV selesai: {$imported} pencairan direkonsiliasi & terjurnal, {$skipped} baris dilewati.");
    }

    public function marginSimulator(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();
        $canViewCogs = $this->canViewCogs($user);

        $styles = ProductStyle::query()
            ->orderBy('name')
            ->get(['id', 'style_code', 'name', 'retail_price_minor', 'wholesale_price_minor', 'base_cost_minor'])
            ->map(static fn (ProductStyle $s): array => [
                'id' => $s->id,
                'style_code' => $s->style_code,
                'name' => $s->name,
                'retail_price_minor' => (int) $s->retail_price_minor,
                'wholesale_price_minor' => (int) $s->wholesale_price_minor,
                'base_cost_minor' => $canViewCogs ? (int) $s->base_cost_minor : null,
            ])
            ->values()
            ->all();

        $channels = SalesChannel::query()
            ->orderBy('account_name')
            ->get(['id', 'channel_type', 'account_name', 'default_admin_fee_bps'])
            ->map(static fn (SalesChannel $c): array => [
                'id' => $c->id,
                'code' => $c->channel_type,
                'name' => $c->account_name,
                'admin_fee_pct' => round(((int) $c->default_admin_fee_bps) / 100, 2),
            ])
            ->values()
            ->all();

        return Inertia::render('tools/margin-simulator', [
            'styles' => $styles,
            'channels' => $channels,
            'canViewCogs' => $canViewCogs,
        ]);
    }

    public function exportPnlCsv(Request $request, FinancialReportService $reportService): StreamedResponse
    {
        /** @var User $user */
        $user = $request->user();
        $this->authorizeFinanceAccess($user);

        $from = $request->filled('from') ? Carbon::parse((string) $request->query('from')) : now()->startOfMonth();
        $to = $request->filled('to') ? Carbon::parse((string) $request->query('to')) : now()->endOfMonth();

        $summary = $reportService->buildDashboardSummary((string) $user->organization_id, $from, $to);
        /** @var array<string, int> $pnl */
        $pnl = $summary['income_statement'];

        return response()->streamDownload(function () use ($pnl, $from, $to): void {
            $out = fopen('php://output', 'w');
            if ($out === false) {
                return;
            }
            fputcsv($out, ['Laporan Laba-Rugi Fashion OS', "{$from->toDateString()} s/d {$to->toDateString()}"]);
            fputcsv($out, ['Komponen', 'Nominal (IDR)']);
            fputcsv($out, ['Penjualan Kotor', $pnl['gross_sales_minor']]);
            fputcsv($out, ['Diskon & Retur (Kontra)', -$pnl['contra_revenue_minor']]);
            fputcsv($out, ['Penjualan Bersih', $pnl['net_revenue_minor']]);
            fputcsv($out, ['HPP Pakaian Terjual', -$pnl['cogs_minor']]);
            fputcsv($out, ['Laba Kotor', $pnl['gross_profit_minor']]);
            fputcsv($out, ['Biaya Admin Marketplace', -$pnl['marketplace_admin_minor']]);
            fputcsv($out, ['Komisi Affiliate / KOL', -$pnl['affiliate_cost_minor']]);
            fputcsv($out, ['Biaya Iklan Digital (Ads)', -$pnl['ads_expense_minor']]);
            fputcsv($out, ['Beban Endorse / Sample', -$pnl['endorse_expense_minor']]);
            fputcsv($out, ['Biaya Packing', -$pnl['packing_expense_minor']]);
            fputcsv($out, ['Selisih Ongkir & RTS', -$pnl['shipping_rts_minor']]);
            fputcsv($out, ['Gaji Staf & SPG', -$pnl['payroll_expense_minor']]);
            fputcsv($out, ['Sewa, Listrik & Operasional', -$pnl['store_opex_minor']]);
            fputcsv($out, ['LABA BERSIH ASLI', $pnl['net_profit_minor']]);
            fclose($out);
        }, "laba-rugi-{$from->format('Ym')}.csv", ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    public function exportJournalCsv(Request $request): StreamedResponse
    {
        /** @var User $user */
        $user = $request->user();
        $this->authorizeFinanceAccess($user);

        $from = $request->filled('from') ? Carbon::parse((string) $request->query('from')) : now()->startOfMonth();
        $to = $request->filled('to') ? Carbon::parse((string) $request->query('to')) : now()->endOfMonth();

        $entries = JournalEntry::query()
            ->with('lines.account')
            ->where('is_reversed', false)
            ->whereDate('entry_date', '>=', $from->toDateString())
            ->whereDate('entry_date', '<=', $to->toDateString())
            ->orderBy('entry_date')
            ->orderBy('created_at')
            ->get();

        return response()->streamDownload(function () use ($entries): void {
            $out = fopen('php://output', 'w');
            if ($out === false) {
                return;
            }

            fputcsv($out, ['Tanggal', 'No Jurnal', 'Sumber', 'Kode Akun', 'Nama Akun', 'Keterangan', 'Debit (IDR)', 'Kredit (IDR)']);
            foreach ($entries as $entry) {
                foreach ($entry->lines as $line) {
                    fputcsv($out, [
                        $entry->entry_date->toDateString(),
                        $entry->entry_number,
                        $entry->source_type ?? 'manual',
                        $line->account->code ?? '-',
                        $line->account->name ?? '-',
                        $entry->description,
                        $line->debit_minor,
                        $line->credit_minor,
                    ]);
                }
            }
            fclose($out);
        }, "jurnal-buku-kas-{$from->format('Ymd')}-{$to->format('Ymd')}.csv", ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    private function canViewCogs(User $user): bool
    {
        foreach (FashionRole::cases() as $role) {
            if ($role->canViewCogsAndProfit() && $user->hasRole($role->value)) {
                return true;
            }
        }

        return false;
    }

    private function authorizeFinanceAccess(User $user): void
    {
        if ($this->canViewCogs($user)) {
            return;
        }

        abort(403, 'Akses laporan keuangan dan pembukuan dibatasi untuk Owner/Finance.');
    }
}
