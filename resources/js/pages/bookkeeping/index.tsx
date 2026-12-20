import { GlassCard } from '@/components/glass-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    ArrowDownLeft,
    ArrowRightLeft,
    ArrowUpRight,
    BookOpen,
    Building2,
    CalendarRange,
    Download,
    Globe,
    Landmark,
    Lock,
    PiggyBank,
    ReceiptText,
    Scale,
    Store,
    Wallet,
} from 'lucide-react';
import { FormEventHandler, useState } from 'react';

type FinancialSummary = {
    period: { from: string; to: string };
    income_statement: {
        gross_sales_minor: number;
        contra_revenue_minor: number;
        net_revenue_minor: number;
        cogs_minor: number;
        gross_profit_minor: number;
        marketplace_admin_minor: number;
        affiliate_cost_minor: number;
        ads_expense_minor: number;
        endorse_expense_minor: number;
        packing_expense_minor: number;
        shipping_rts_minor: number;
        payroll_expense_minor: number;
        store_opex_minor: number;
        total_opex_minor: number;
        net_profit_minor: number;
    };
    balance_sheet: {
        cash_and_bank_minor: number;
        escrow_receivable_minor: number;
        wholesale_ar_minor: number;
        inventory_asset_minor: number;
        total_assets_minor: number;
        total_liabilities_minor: number;
        owner_equity_minor: number;
    };
    sinking_fund: {
        cash_and_bank_minor: number;
        restock_sinking_fund_minor: number;
        safe_withdrawable_profit_minor: number;
    };
    umkm_tax: {
        year: number;
        taxpayer_type: string;
        annual_gross_turnover_minor: number;
        exemption_limit_minor: number;
        taxable_turnover_minor: number;
        estimated_tax_minor: number;
    };
    channel_breakdown: {
        pos_offline_minor: number;
        wholesale_offline_minor: number;
        total_offline_minor: number;
        online_marketplace_minor: number;
        online_platform_costs_minor: number;
        offline_share_pct: number;
        online_share_pct: number;
    };
    cash_flow: {
        cash_drawer_balance_minor: number;
        bank_balance_minor: number;
        escrow_balance_minor: number;
        period_cash_in_minor: number;
        period_cash_out_minor: number;
        period_net_cash_flow_minor: number;
    };
};

type JournalRow = {
    id: string;
    entry_number: string;
    entry_date: string;
    description: string;
    source_type: string | null;
    lines: Array<{
        account_code: string;
        account_name: string;
        debit_minor: number;
        credit_minor: number;
    }>;
};

interface BookkeepingIndexProps {
    summary: FinancialSummary;
    recentJournals: JournalRow[];
    lockedUntilDate: string | null;
    taxpayerType?: string;
    apArEntries?: Array<{
        id: string;
        entry_type: string;
        counterparty_name: string;
        reference_code: string;
        total_amount_minor: number;
        paid_amount_minor: number;
        remaining_minor: number;
        due_date: string;
        status: string;
    }>;
}

const formatRupiah = (amount: number): string =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);

const FIXED_TRANSFER_ACTIONS = new Set([
    'cash_to_bank_deposit',
    'bank_to_cash_withdraw',
    'escrow_to_bank_payout',
]);

export default function BookkeepingIndexPage({
    summary,
    recentJournals,
    lockedUntilDate,
    taxpayerType = 'individual',
    apArEntries = [],
}: BookkeepingIndexProps) {
    const [viewMode, setViewMode] = useState<'seller' | 'cashflow' | 'accountant'>('seller');
    const [fromDate, setFromDate] = useState(summary.period.from);
    const [toDate, setToDate] = useState(summary.period.to);

    const quickForm = useForm({
        action_type: 'ads_expense',
        amount_minor: 0,
        payment_account_code: '1120',
        entry_date: new Date().toISOString().slice(0, 10),
        description: '',
    });

    const lockForm = useForm({
        locked_until_date: lockedUntilDate ?? new Date().toISOString().slice(0, 10),
        notes: 'Tutup buku bulanan',
    });

    const apArForm = useForm({
        entry_type: 'payable_ap',
        counterparty_name: '',
        reference_code: '',
        total_amount_minor: 0,
        due_date: new Date(Date.now() + 14 * 86400_000).toISOString().slice(0, 10),
    });

    const applyPeriod = (nextFrom: string, nextTo: string, nextTaxpayer = taxpayerType) => {
        setFromDate(nextFrom);
        setToDate(nextTo);
        router.get(
            '/dashboard/bookkeeping',
            { from: nextFrom, to: nextTo, taxpayer_type: nextTaxpayer },
            { preserveScroll: true },
        );
    };

    const setPresetPeriod = (preset: 'this_month' | 'last_month' | '7d' | 'this_year') => {
        const now = new Date();
        const iso = (d: Date) => d.toISOString().slice(0, 10);
        if (preset === 'this_month') {
            applyPeriod(iso(new Date(now.getFullYear(), now.getMonth(), 1)), iso(new Date(now.getFullYear(), now.getMonth() + 1, 0)));
        } else if (preset === 'last_month') {
            applyPeriod(iso(new Date(now.getFullYear(), now.getMonth() - 1, 1)), iso(new Date(now.getFullYear(), now.getMonth(), 0)));
        } else if (preset === '7d') {
            const start = new Date(now);
            start.setDate(now.getDate() - 6);
            applyPeriod(iso(start), iso(now));
        } else {
            applyPeriod(iso(new Date(now.getFullYear(), 0, 1)), iso(new Date(now.getFullYear(), 11, 31)));
        }
    };

    const submitApAr: FormEventHandler = (e) => {
        e.preventDefault();
        apArForm.post('/dashboard/bookkeeping/ap-ar', {
            preserveScroll: true,
            onSuccess: () => apArForm.reset('counterparty_name', 'reference_code', 'total_amount_minor'),
        });
    };

    const submitQuickEntry: FormEventHandler = (e) => {
        e.preventDefault();
        quickForm.post('/dashboard/bookkeeping/quick-entry', {
            preserveScroll: true,
            onSuccess: () => quickForm.reset('amount_minor', 'description'),
        });
    };

    const submitLock: FormEventHandler = (e) => {
        e.preventDefault();
        lockForm.post('/dashboard/bookkeeping/period-locks', { preserveScroll: true });
    };

    const pnl = summary.income_statement;
    const channel = summary.channel_breakdown;
    const cashFlow = summary.cash_flow;
    const bs = summary.balance_sheet;
    const exportQuery = `?from=${encodeURIComponent(fromDate)}&to=${encodeURIComponent(toDate)}`;
    const isFixedTransfer = FIXED_TRANSFER_ACTIONS.has(quickForm.data.action_type);

    return (
        <AppLayout breadcrumbs={[{ title: 'Pembukuan End-to-End', href: '/dashboard/bookkeeping' }]}>
            <Head title="Pembukuan Toko Offline & Online — Fashion OS" />

            <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
                <GlassCard className="p-5 sm:p-6" variant="elevated">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                                Pembukuan Toko Offline &amp; Online
                            </h1>
                            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                                Periode {summary.period.from} s/d {summary.period.to}
                                {lockedUntilDate ? ` · Terkunci sampai ${lockedUntilDate}` : ''}
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <div className="inline-flex rounded-xl border border-slate-200/80 bg-white/60 p-1 dark:border-slate-700/70 dark:bg-slate-900/60">
                                {(
                                    [
                                        ['seller', 'Mode Mudah'],
                                        ['cashflow', 'Neraca & Kas'],
                                        ['accountant', 'Jurnal'],
                                    ] as const
                                ).map(([key, label]) => (
                                    <button
                                        key={key}
                                        type="button"
                                        onClick={() => setViewMode(key)}
                                        className={`ios-press rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                                            viewMode === key
                                                ? 'bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-900'
                                                : 'text-slate-600 dark:text-slate-300'
                                        }`}
                                    >
                                        {label}
                                    </button>
                                ))}
                            </div>
                            <a
                                href={`/dashboard/bookkeeping/export/pnl.csv${exportQuery}`}
                                className="ios-press inline-flex items-center rounded-xl border border-slate-200/80 bg-white/75 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-white dark:border-slate-700 dark:bg-slate-900/75 dark:text-slate-200"
                            >
                                <Download className="mr-1.5 h-3.5 w-3.5" />
                                CSV Laba-Rugi
                            </a>
                            <a
                                href={`/dashboard/bookkeeping/export/journal.csv${exportQuery}`}
                                className="ios-press inline-flex items-center rounded-xl border border-slate-200/80 bg-white/75 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-white dark:border-slate-700 dark:bg-slate-900/75 dark:text-slate-200"
                            >
                                <Download className="mr-1.5 h-3.5 w-3.5" />
                                CSV Jurnal
                            </a>
                        </div>
                    </div>

                    {/* Filter Periode Tanggal */}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/60 pt-4 dark:border-slate-800/70">
                        <div className="flex flex-wrap items-center gap-1.5">
                            <CalendarRange className="mr-1 h-4 w-4 text-slate-400" />
                            {(
                                [
                                    ['7d', '7 Hari'],
                                    ['this_month', 'Bulan Ini'],
                                    ['last_month', 'Bulan Lalu'],
                                    ['this_year', 'Tahun Ini'],
                                ] as const
                            ).map(([preset, label]) => (
                                <button
                                    key={preset}
                                    type="button"
                                    onClick={() => setPresetPeriod(preset)}
                                    className="ios-press rounded-full border border-slate-200/80 bg-white/70 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-white dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-300"
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <Input
                                type="date"
                                value={fromDate}
                                onChange={(e) => setFromDate(e.target.value)}
                                className="h-8 w-36 rounded-xl bg-white/75 text-xs dark:bg-slate-900/70"
                                aria-label="Tanggal Mulai"
                            />
                            <span className="text-xs text-slate-400">s/d</span>
                            <Input
                                type="date"
                                value={toDate}
                                onChange={(e) => setToDate(e.target.value)}
                                className="h-8 w-36 rounded-xl bg-white/75 text-xs dark:bg-slate-900/70"
                                aria-label="Tanggal Selesai"
                            />
                            <Button
                                type="button"
                                size="sm"
                                className="ios-press h-8 rounded-xl text-xs"
                                onClick={() => applyPeriod(fromDate, toDate)}
                            >
                                Terapkan
                            </Button>
                        </div>
                    </div>
                </GlassCard>

                {/* KPI Dompet & Pajak */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <GlassCard className="p-4">
                        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                            <Wallet className="h-4 w-4 text-slate-700 dark:text-slate-300" />
                            Saldo Kas &amp; Bank
                        </div>
                        <div className="mt-1 text-xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                            {formatRupiah(summary.sinking_fund.cash_and_bank_minor)}
                        </div>
                        <div className="mt-1 flex justify-between text-[11px] text-slate-500">
                            <span>Laci: {formatRupiah(cashFlow.cash_drawer_balance_minor)}</span>
                            <span>Bank: {formatRupiah(cashFlow.bank_balance_minor)}</span>
                        </div>
                    </GlassCard>

                    <GlassCard className="border-amber-300/60 bg-amber-50/50 p-4 dark:border-amber-700/50 dark:bg-amber-950/20">
                        <div className="flex items-center gap-1.5 text-xs font-medium text-amber-900 dark:text-amber-300">
                            <PiggyBank className="h-4 w-4 text-amber-600" />
                            Dompet Wajib Restock
                        </div>
                        <div className="mt-1 text-xl font-bold tabular-nums text-amber-950 dark:text-amber-200">
                            {formatRupiah(summary.sinking_fund.restock_sinking_fund_minor)}
                        </div>
                        <div className="mt-1 text-[11px] text-amber-800/80 dark:text-amber-300/80">
                            Modal HPP barang terjual periode ini
                        </div>
                    </GlassCard>

                    <GlassCard className="border-emerald-300/60 bg-emerald-50/50 p-4 dark:border-emerald-700/50 dark:bg-emerald-950/20">
                        <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-900 dark:text-emerald-300">
                            <Landmark className="h-4 w-4 text-emerald-600" />
                            Laba Bebas Pakai
                        </div>
                        <div className="mt-1 text-xl font-bold tabular-nums text-emerald-950 dark:text-emerald-200">
                            {formatRupiah(summary.sinking_fund.safe_withdrawable_profit_minor)}
                        </div>
                        <div className="mt-1 text-[11px] text-emerald-800/80 dark:text-emerald-300/80">
                            Escrow Marketplace: {formatRupiah(cashFlow.escrow_balance_minor)}
                        </div>
                    </GlassCard>

                    <GlassCard className="p-4">
                        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                            <ReceiptText className="h-4 w-4 text-slate-700 dark:text-slate-300" />
                            Est. PPh Final UMKM 0,5% ({summary.umkm_tax.year})
                        </div>
                        <div className="mt-1 text-xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                            {formatRupiah(summary.umkm_tax.estimated_tax_minor)}
                        </div>
                        <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                            <span>Omset: {formatRupiah(summary.umkm_tax.annual_gross_turnover_minor)}</span>
                            <button
                                type="button"
                                onClick={() =>
                                    applyPeriod(
                                        fromDate,
                                        toDate,
                                        taxpayerType === 'individual' ? 'corporate' : 'individual',
                                    )
                                }
                                className="font-semibold text-emerald-700 underline dark:text-emerald-400"
                            >
                                {taxpayerType === 'individual' ? 'WP OP' : 'WP Badan'}
                            </button>
                        </div>
                    </GlassCard>
                </div>

                {/* Perbandingan Omset Offline (Toko + Grosir) vs Online (Marketplace) */}
                <GlassCard className="p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                Performa Kanal: Offline (Toko/Grosir) vs Online (Marketplace)
                            </h2>
                            <p className="text-xs text-slate-500">
                                Memisahkan omset kasir toko &amp; grosir pasar dari penjualan marketplace beserta biaya platformnya.
                            </p>
                        </div>
                        <Link
                            href="/dashboard/bookkeeping/settlements"
                            className="ios-press rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-500/20 dark:text-emerald-300"
                        >
                            Rekonsiliasi &amp; Import CSV Marketplace →
                        </Link>
                    </div>

                    <div className="mt-4 grid gap-4 md:grid-cols-3">
                        <div className="rounded-xl border border-slate-200/70 bg-white/60 p-3.5 dark:border-slate-800 dark:bg-slate-900/50">
                            <div className="flex items-center justify-between text-xs text-slate-500">
                                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                                    <Store className="h-4 w-4 text-emerald-600" />
                                    Offline (POS + Grosir)
                                </span>
                                <span className="font-bold text-emerald-700 dark:text-emerald-400">
                                    {channel.offline_share_pct}%
                                </span>
                            </div>
                            <div className="mt-1.5 text-lg font-bold tabular-nums text-slate-900 dark:text-slate-100">
                                {formatRupiah(channel.total_offline_minor)}
                            </div>
                            <div className="mt-1 flex justify-between text-[11px] text-slate-500">
                                <span>POS Butik: {formatRupiah(channel.pos_offline_minor)}</span>
                                <span>Grosir: {formatRupiah(channel.wholesale_offline_minor)}</span>
                            </div>
                        </div>

                        <div className="rounded-xl border border-slate-200/70 bg-white/60 p-3.5 dark:border-slate-800 dark:bg-slate-900/50">
                            <div className="flex items-center justify-between text-xs text-slate-500">
                                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                                    <Globe className="h-4 w-4 text-indigo-600" />
                                    Online (Marketplace)
                                </span>
                                <span className="font-bold text-indigo-700 dark:text-indigo-400">
                                    {channel.online_share_pct}%
                                </span>
                            </div>
                            <div className="mt-1.5 text-lg font-bold tabular-nums text-slate-900 dark:text-slate-100">
                                {formatRupiah(channel.online_marketplace_minor)}
                            </div>
                            <div className="mt-1 text-[11px] text-rose-600 dark:text-rose-400">
                                Biaya Platform/Ads/Aff/RTS: -{formatRupiah(channel.online_platform_costs_minor)}
                            </div>
                        </div>

                        <div className="rounded-xl border border-slate-200/70 bg-white/60 p-3.5 dark:border-slate-800 dark:bg-slate-900/50">
                            <div className="flex items-center justify-between text-xs text-slate-500">
                                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                                    <ArrowRightLeft className="h-4 w-4 text-sky-600" />
                                    Arus Kas Periode Ini
                                </span>
                            </div>
                            <div
                                className={`mt-1.5 text-lg font-bold tabular-nums ${
                                    cashFlow.period_net_cash_flow_minor >= 0
                                        ? 'text-emerald-700 dark:text-emerald-400'
                                        : 'text-rose-700 dark:text-rose-400'
                                }`}
                            >
                                {cashFlow.period_net_cash_flow_minor >= 0 ? '+' : ''}
                                {formatRupiah(cashFlow.period_net_cash_flow_minor)}
                            </div>
                            <div className="mt-1 flex justify-between text-[11px] text-slate-500">
                                <span className="inline-flex items-center gap-0.5 text-emerald-700 dark:text-emerald-400">
                                    <ArrowDownLeft className="h-3 w-3" />
                                    {formatRupiah(cashFlow.period_cash_in_minor)}
                                </span>
                                <span className="inline-flex items-center gap-0.5 text-rose-700 dark:text-rose-400">
                                    <ArrowUpRight className="h-3 w-3" />
                                    {formatRupiah(cashFlow.period_cash_out_minor)}
                                </span>
                            </div>
                        </div>
                    </div>
                </GlassCard>

                {viewMode === 'seller' && (
                    <div className="grid gap-6 lg:grid-cols-5">
                        <GlassCard className="p-5 lg:col-span-2">
                            <form onSubmit={submitQuickEntry} className="space-y-4">
                                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                    Catat Transaksi Cepat (Offline &amp; Online)
                                </h2>

                                <div className="space-y-1">
                                    <Label htmlFor="action_type">Jenis Transaksi</Label>
                                    <select
                                        id="action_type"
                                        value={quickForm.data.action_type}
                                        onChange={(e) => quickForm.setData('action_type', e.target.value)}
                                        className="w-full rounded-xl border border-slate-300/80 bg-white/75 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900/70"
                                    >
                                        <optgroup label="Penjualan &amp; Mutasi Dompet (Offline / Online)">
                                            <option value="pos_cash_sale">Uang Masuk Penjualan Kasir Toko (POS)</option>
                                            <option value="wholesale_cash_sale">Uang Masuk Penjualan Grosir / Reseller</option>
                                            <option value="cash_to_bank_deposit">Setor Tunai Kas Laci → Rekening Bank</option>
                                            <option value="bank_to_cash_withdraw">Tarik Bank → Isi Kas Laci Kembalian</option>
                                            <option value="escrow_to_bank_payout">Cairkan Saldo Escrow Marketplace → Bank</option>
                                        </optgroup>
                                        <optgroup label="Biaya Marketplace &amp; Marketing Online">
                                            <option value="ads_expense">Bayar Iklan Digital (Shopee/TikTok/Meta Ads)</option>
                                            <option value="endorse_expense">Biaya Endorse KOL / Sample Live</option>
                                            <option value="shipping_rts_expense">Selisih Ongkir &amp; Biaya Retur COD (RTS)</option>
                                        </optgroup>
                                        <optgroup label="Biaya Operasional Toko &amp; Modal">
                                            <option value="packing_expense">Beli Packing (Polymailer, Lakban, Box)</option>
                                            <option value="payroll_expense">Bayar Gaji Staf / Komisi SPG</option>
                                            <option value="store_opex">Bayar Sewa Ruko/Kios, Listrik, Internet</option>
                                            <option value="owner_prive">Tarik Pribadi Owner (Prive)</option>
                                            <option value="owner_capital_in">Setor Modal Tambahan Owner</option>
                                        </optgroup>
                                    </select>
                                </div>

                                <div className="grid gap-3 sm:grid-cols-2">
                                    <div className="space-y-1">
                                        <Label htmlFor="amount_minor">Nominal (Rp)</Label>
                                        <Input
                                            id="amount_minor"
                                            type="number"
                                            min={1}
                                            value={quickForm.data.amount_minor}
                                            onChange={(e) => quickForm.setData('amount_minor', Number(e.target.value))}
                                            className="rounded-xl bg-white/75 tabular-nums dark:bg-slate-900/70"
                                            required
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <Label htmlFor="payment_account_code">Dompet / Rekening</Label>
                                        <select
                                            id="payment_account_code"
                                            value={quickForm.data.payment_account_code}
                                            onChange={(e) => quickForm.setData('payment_account_code', e.target.value)}
                                            disabled={isFixedTransfer}
                                            className="w-full rounded-xl border border-slate-300/80 bg-white/75 px-3 py-2 text-sm disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900/70"
                                        >
                                            <option value="1120">Rekening Bank Utama (1120)</option>
                                            <option value="1110">Kas Tunai Laci Kasir (1110)</option>
                                        </select>
                                        {isFixedTransfer && (
                                            <p className="text-[11px] text-slate-500">
                                                Akun sumber &amp; tujuan otomatis diatur sesuai jenis transfer.
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="grid gap-3 sm:grid-cols-2">
                                    <div className="space-y-1">
                                        <Label htmlFor="entry_date">Tanggal</Label>
                                        <Input
                                            id="entry_date"
                                            type="date"
                                            value={quickForm.data.entry_date}
                                            onChange={(e) => quickForm.setData('entry_date', e.target.value)}
                                            className="rounded-xl bg-white/75 dark:bg-slate-900/70"
                                            required
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <Label htmlFor="description">Keterangan</Label>
                                        <Input
                                            id="description"
                                            value={quickForm.data.description}
                                            onChange={(e) => quickForm.setData('description', e.target.value)}
                                            placeholder="Contoh: Setor kas laci ke BCA"
                                            className="rounded-xl bg-white/75 dark:bg-slate-900/70"
                                            required
                                        />
                                    </div>
                                </div>

                                {quickForm.errors.entry_date && (
                                    <p className="text-xs text-rose-600">{quickForm.errors.entry_date}</p>
                                )}

                                <Button
                                    type="submit"
                                    className="ios-press w-full rounded-xl"
                                    disabled={quickForm.processing}
                                >
                                    Simpan &amp; Auto-Jurnal
                                </Button>
                            </form>
                        </GlassCard>

                        <GlassCard className="space-y-4 p-5 lg:col-span-3">
                            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                Laporan Laba-Rugi Bersih (Real-Time)
                            </h2>
                            <dl className="divide-y divide-slate-200/60 text-sm dark:divide-slate-800">
                                <div className="flex justify-between py-2">
                                    <dt className="text-slate-600 dark:text-slate-400">Penjualan Kotor (Offline + Online)</dt>
                                    <dd className="font-semibold tabular-nums">{formatRupiah(pnl.gross_sales_minor)}</dd>
                                </div>
                                <div className="flex justify-between py-2">
                                    <dt className="text-slate-600 dark:text-slate-400">Diskon Voucher &amp; Retur</dt>
                                    <dd className="tabular-nums text-rose-600">-{formatRupiah(pnl.contra_revenue_minor)}</dd>
                                </div>
                                <div className="flex justify-between py-2">
                                    <dt className="text-slate-600 dark:text-slate-400">HPP Pakaian Terjual</dt>
                                    <dd className="tabular-nums text-rose-600">-{formatRupiah(pnl.cogs_minor)}</dd>
                                </div>
                                <div className="flex justify-between py-2 font-medium">
                                    <dt className="text-slate-700 dark:text-slate-300">Laba Kotor (Gross Profit)</dt>
                                    <dd className="tabular-nums">{formatRupiah(pnl.gross_profit_minor)}</dd>
                                </div>
                                <div className="flex justify-between py-2 text-xs">
                                    <dt className="text-slate-500">Admin Marketplace + Affiliate + Iklan + Endorse + RTS</dt>
                                    <dd className="tabular-nums text-rose-600">
                                        -
                                        {formatRupiah(
                                            pnl.marketplace_admin_minor +
                                                pnl.affiliate_cost_minor +
                                                pnl.ads_expense_minor +
                                                pnl.endorse_expense_minor +
                                                pnl.shipping_rts_minor,
                                        )}
                                    </dd>
                                </div>
                                <div className="flex justify-between py-2 text-xs">
                                    <dt className="text-slate-500">Packing + Gaji Staf/SPG + Sewa &amp; Operasional Toko</dt>
                                    <dd className="tabular-nums text-rose-600">
                                        -
                                        {formatRupiah(
                                            pnl.packing_expense_minor +
                                                pnl.payroll_expense_minor +
                                                pnl.store_opex_minor,
                                        )}
                                    </dd>
                                </div>
                                <div className="flex justify-between pt-3 text-base font-bold">
                                    <dt className="text-slate-900 dark:text-slate-100">LABA BERSIH ASLI</dt>
                                    <dd
                                        className={`tabular-nums ${
                                            pnl.net_profit_minor >= 0 ? 'text-emerald-600' : 'text-rose-600'
                                        }`}
                                    >
                                        {formatRupiah(pnl.net_profit_minor)}
                                    </dd>
                                </div>
                            </dl>

                            <form
                                onSubmit={submitLock}
                                className="flex flex-wrap items-end gap-2 border-t border-slate-200/70 pt-4 dark:border-slate-800"
                            >
                                <div>
                                    <Label htmlFor="locked_until_date" className="inline-flex items-center gap-1 text-xs">
                                        <Lock className="h-3.5 w-3.5 text-amber-600" />
                                        Kunci Tutup Buku Sampai Tanggal
                                    </Label>
                                    <Input
                                        id="locked_until_date"
                                        type="date"
                                        value={lockForm.data.locked_until_date}
                                        onChange={(e) => lockForm.setData('locked_until_date', e.target.value)}
                                        className="mt-1 rounded-xl bg-white/75 dark:bg-slate-900/70"
                                    />
                                </div>
                                <Button
                                    type="submit"
                                    size="sm"
                                    variant="outline"
                                    className="ios-press rounded-xl"
                                    disabled={lockForm.processing}
                                >
                                    Kunci Periode
                                </Button>
                            </form>
                        </GlassCard>
                    </div>
                )}

                {viewMode === 'cashflow' && (
                    <div className="grid gap-6 lg:grid-cols-2">
                        <GlassCard className="space-y-4 p-5">
                            <div className="flex items-center gap-2">
                                <Scale className="h-4 w-4 text-emerald-600" />
                                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                    Neraca Ringkas (Balance Sheet Snapshot)
                                </h2>
                            </div>
                            <dl className="divide-y divide-slate-200/60 text-sm dark:divide-slate-800">
                                <div className="flex justify-between py-2">
                                    <dt className="text-slate-600 dark:text-slate-400">Kas Tunai Laci (1110)</dt>
                                    <dd className="font-semibold tabular-nums">{formatRupiah(cashFlow.cash_drawer_balance_minor)}</dd>
                                </div>
                                <div className="flex justify-between py-2">
                                    <dt className="text-slate-600 dark:text-slate-400">Rekening Bank Utama (1120)</dt>
                                    <dd className="font-semibold tabular-nums">{formatRupiah(cashFlow.bank_balance_minor)}</dd>
                                </div>
                                <div className="flex justify-between py-2">
                                    <dt className="text-slate-600 dark:text-slate-400">Saldo Mengendap Marketplace / Escrow (1131)</dt>
                                    <dd className="font-semibold tabular-nums">{formatRupiah(bs.escrow_receivable_minor)}</dd>
                                </div>
                                <div className="flex justify-between py-2">
                                    <dt className="text-slate-600 dark:text-slate-400">Piutang Grosir / Kasbon Reseller (1132)</dt>
                                    <dd className="font-semibold tabular-nums">{formatRupiah(bs.wholesale_ar_minor)}</dd>
                                </div>
                                <div className="flex justify-between py-2">
                                    <dt className="text-slate-600 dark:text-slate-400">Aset Persediaan Kain, WIP &amp; Baju (1141-1143)</dt>
                                    <dd className="font-semibold tabular-nums">{formatRupiah(bs.inventory_asset_minor)}</dd>
                                </div>
                                <div className="flex justify-between py-2.5 font-bold">
                                    <dt>Total Aset Usaha</dt>
                                    <dd className="tabular-nums text-emerald-700 dark:text-emerald-400">
                                        {formatRupiah(bs.total_assets_minor)}
                                    </dd>
                                </div>
                            </dl>
                        </GlassCard>

                        <GlassCard className="space-y-4 p-5">
                            <div className="flex items-center gap-2">
                                <Building2 className="h-4 w-4 text-indigo-600" />
                                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                    Kewajiban, Ekuitas &amp; Arus Kas Periode
                                </h2>
                            </div>
                            <dl className="divide-y divide-slate-200/60 text-sm dark:divide-slate-800">
                                <div className="flex justify-between py-2">
                                    <dt className="text-slate-600 dark:text-slate-400">Total Kewajiban (AP Konveksi, DP PO, Pajak)</dt>
                                    <dd className="font-semibold tabular-nums text-rose-600">{formatRupiah(bs.total_liabilities_minor)}</dd>
                                </div>
                                <div className="flex justify-between py-2">
                                    <dt className="text-slate-600 dark:text-slate-400">Ekuitas Pemilik (Modal - Prive + Laba Ditahan)</dt>
                                    <dd className="font-semibold tabular-nums">{formatRupiah(bs.owner_equity_minor)}</dd>
                                </div>
                                <div className="flex justify-between py-2">
                                    <dt className="text-slate-600 dark:text-slate-400">Total Kas/Bank Masuk Periode Ini</dt>
                                    <dd className="font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                                        +{formatRupiah(cashFlow.period_cash_in_minor)}
                                    </dd>
                                </div>
                                <div className="flex justify-between py-2">
                                    <dt className="text-slate-600 dark:text-slate-400">Total Kas/Bank Keluar Periode Ini</dt>
                                    <dd className="font-semibold tabular-nums text-rose-600">
                                        -{formatRupiah(cashFlow.period_cash_out_minor)}
                                    </dd>
                                </div>
                                <div className="flex justify-between py-2.5 font-bold">
                                    <dt>Arus Kas Bersih (Net Cash Flow)</dt>
                                    <dd
                                        className={`tabular-nums ${
                                            cashFlow.period_net_cash_flow_minor >= 0 ? 'text-emerald-600' : 'text-rose-600'
                                        }`}
                                    >
                                        {formatRupiah(cashFlow.period_net_cash_flow_minor)}
                                    </dd>
                                </div>
                            </dl>
                        </GlassCard>
                    </div>
                )}

                {viewMode === 'accountant' && (
                    <GlassCard className="p-5">
                        <div className="mb-3 flex items-center gap-2">
                            <BookOpen className="h-4 w-4 text-emerald-600" />
                            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                Jurnal Umum Double-Entry (25 Entri Terakhir)
                            </h2>
                        </div>
                        <div className="space-y-3">
                            {recentJournals.map((j) => (
                                <div
                                    key={j.id}
                                    className="rounded-xl border border-slate-200/70 bg-white/60 p-3 text-xs dark:border-slate-800 dark:bg-slate-900/50"
                                >
                                    <div className="mb-2 flex justify-between font-medium">
                                        <span className="font-mono text-slate-900 dark:text-slate-100">
                                            {j.entry_number} · {j.description}
                                        </span>
                                        <span className="text-slate-500">{j.entry_date}</span>
                                    </div>
                                    <table className="w-full text-left">
                                        <tbody>
                                            {j.lines.map((line, idx) => (
                                                <tr key={idx} className="border-t border-slate-200/50 dark:border-slate-800">
                                                    <td className="py-1 font-mono text-slate-500">{line.account_code}</td>
                                                    <td className="py-1 text-slate-800 dark:text-slate-200">
                                                        {line.account_name}
                                                    </td>
                                                    <td className="py-1 text-right tabular-nums">
                                                        {line.debit_minor > 0 ? formatRupiah(line.debit_minor) : '-'}
                                                    </td>
                                                    <td className="py-1 text-right tabular-nums">
                                                        {line.credit_minor > 0 ? formatRupiah(line.credit_minor) : '-'}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ))}
                        </div>
                    </GlassCard>
                )}

                <GlassCard className="space-y-4 p-5">
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        Hutang Supplier/Konveksi (AP) &amp; Piutang Reseller (AR)
                    </h2>

                    <form
                        onSubmit={submitApAr}
                        className="grid gap-3 border-b border-slate-200/60 pb-4 sm:grid-cols-6 dark:border-slate-800"
                    >
                        <div>
                            <Label htmlFor="apar_type">Jenis</Label>
                            <select
                                id="apar_type"
                                value={apArForm.data.entry_type}
                                onChange={(e) => apArForm.setData('entry_type', e.target.value)}
                                className="mt-1 w-full rounded-xl border border-slate-300/80 bg-white/75 px-2.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-900/70"
                            >
                                <option value="payable_ap">Hutang Supplier / CMT (AP)</option>
                                <option value="receivable_ar">Piutang Reseller (AR)</option>
                            </select>
                        </div>
                        <div>
                            <Label htmlFor="apar_party">Pihak / Vendor</Label>
                            <Input
                                id="apar_party"
                                value={apArForm.data.counterparty_name}
                                onChange={(e) => apArForm.setData('counterparty_name', e.target.value)}
                                placeholder="Nama Konveksi / Reseller"
                                className="mt-1 rounded-xl bg-white/75 dark:bg-slate-900/70"
                                required
                            />
                        </div>
                        <div>
                            <Label htmlFor="apar_ref">No. Referensi</Label>
                            <Input
                                id="apar_ref"
                                value={apArForm.data.reference_code}
                                onChange={(e) => apArForm.setData('reference_code', e.target.value)}
                                placeholder="INV-CMT-01"
                                className="mt-1 rounded-xl bg-white/75 dark:bg-slate-900/70"
                                required
                            />
                        </div>
                        <div>
                            <Label htmlFor="apar_amt">Nominal (Rp)</Label>
                            <Input
                                id="apar_amt"
                                type="number"
                                min={1}
                                value={apArForm.data.total_amount_minor}
                                onChange={(e) => apArForm.setData('total_amount_minor', Number(e.target.value))}
                                className="mt-1 rounded-xl bg-white/75 tabular-nums dark:bg-slate-900/70"
                                required
                            />
                        </div>
                        <div>
                            <Label htmlFor="apar_due">Jatuh Tempo</Label>
                            <Input
                                id="apar_due"
                                type="date"
                                value={apArForm.data.due_date}
                                onChange={(e) => apArForm.setData('due_date', e.target.value)}
                                className="mt-1 rounded-xl bg-white/75 dark:bg-slate-900/70"
                                required
                            />
                        </div>
                        <div className="flex items-end">
                            <Button type="submit" size="sm" className="ios-press w-full rounded-xl" disabled={apArForm.processing}>
                                Catat AP/AR
                            </Button>
                        </div>
                    </form>

                    {apArEntries.length > 0 ? (
                        <div className="divide-y divide-slate-200/50 text-xs dark:divide-slate-800">
                            {apArEntries.map((e) => (
                                <div key={e.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                                    <div>
                                        <span className="mr-2 rounded-full bg-slate-900/10 px-2 py-0.5 font-mono text-[10px] font-bold dark:bg-white/10">
                                            {e.entry_type === 'payable_ap' ? 'HUTANG AP' : 'PIUTANG AR'}
                                        </span>
                                        <span className="font-semibold">{e.counterparty_name}</span> ({e.reference_code}) ·
                                        Jatuh Tempo {e.due_date}
                                    </div>
                                    <div className="flex items-center gap-3 tabular-nums">
                                        <span>Sisa: {formatRupiah(e.remaining_minor)}</span>
                                        {e.remaining_minor > 0 && (
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="outline"
                                                className="ios-press rounded-xl"
                                                onClick={() =>
                                                    router.post(`/dashboard/bookkeeping/ap-ar/${e.id}/pay`, {
                                                        amount_minor: e.remaining_minor,
                                                        payment_account_code: '1120',
                                                    })
                                                }
                                            >
                                                Lunasi
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-xs text-slate-500">Belum ada catatan Hutang/Piutang aktif.</p>
                    )}
                </GlassCard>
            </div>
        </AppLayout>
    );
}
