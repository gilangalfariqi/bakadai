import { GlassCard } from '@/components/glass-card';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowDownLeft,
    ArrowLeftRight,
    ArrowRight,
    ArrowUpRight,
    BookOpen,
    Calculator,
    Grid3X3,
    Landmark,
    PackageCheck,
    PiggyBank,
    Receipt,
    Sparkles,
    Store,
    TrendingUp,
} from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Overview Toko',
        href: '/dashboard',
    },
];

type SharedOrgProps = {
    auth?: {
        organization?: {
            marketplaceMode?: boolean;
            wholesalePasarMode?: boolean;
            garmentManufacturing?: boolean;
        } | null;
    };
};

interface DashboardProps {
    needsOnboarding?: boolean;
    canViewFinance?: boolean;
    overview?: {
        store_name: string;
        total_styles: number;
        total_variants: number;
        total_on_hand_pcs: number;
        low_stock_count: number;
        broken_size_count: number;
        workflow: {
            inbound_pcs_mtd: number;
            inbound_tx_mtd: number;
            ready_stock_pcs: number;
            ready_sku_count: number;
            orders_today: number;
            orders_mtd: number;
            outbound_pcs_mtd: number;
            kasbon_outstanding_minor: number;
            pending_settlements_count: number;
        };
        recent_movements: Array<{
            id: string;
            moved_at: string;
            movement_label: string;
            is_inbound: boolean;
            sku: string;
            style_name: string;
            size_code: string;
            quantity_delta: number;
            balance_after: number;
            warehouse_name: string;
        }>;
        recent_orders: Array<{
            id: string;
            order_number: string;
            sold_at: string;
            customer_name: string;
            grand_total_minor: number;
            payment_status: string;
        }>;
        finance: {
            net_profit_mtd_minor: number;
            gross_sales_mtd_minor: number;
            cash_and_bank_minor: number;
            sinking_fund_minor: number;
            safe_withdrawable_minor: number;
        } | null;
    } | null;
}

const formatRupiah = (amount: number): string =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);

export default function Dashboard({ needsOnboarding = false, canViewFinance = false, overview = null }: DashboardProps) {
    const { props } = usePage<SharedOrgProps>();
    const org = props.auth?.organization;

    const restockRatioPct =
        overview?.finance && overview.finance.cash_and_bank_minor > 0
            ? Math.min(100, Math.round((overview.finance.sinking_fund_minor / overview.finance.cash_and_bank_minor) * 100))
            : 0;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Overview Toko — Fashion OS" />

            <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
                {needsOnboarding || !overview ? (
                    <GlassCard className="p-8 sm:p-10">
                        <div className="max-w-xl space-y-4">
                            <div className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-cyan-900 dark:text-cyan-200">
                                <Sparkles className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-400" />
                                Onboarding Kilat &lt; 5 Menit
                            </div>
                            <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                                Selamat Datang di Fashion OS
                            </h1>
                            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                                Atur nama toko, PIN 6-Digit Owner, dan pilih mode operasional Anda (Marketplace, Grosir Pasar Tanah Abang, atau Konveksi CMT) untuk langsung mengelola barang masuk sampai terjual & pembukuan otomatis.
                            </p>
                            <div className="pt-2">
                                <Button
                                    asChild
                                    className="ios-press rounded-full bg-gradient-to-r from-cyan-700 to-teal-600 px-6 text-white shadow-lg shadow-cyan-900/20"
                                >
                                    <Link href="/onboarding/store-profile">Mulai Setup Profil Toko</Link>
                                </Button>
                            </div>
                        </div>
                    </GlassCard>
                ) : (
                    <>
                        {/* Hero Store Header */}
                        <GlassCard className="p-5 sm:p-6">
                            <div className="flex flex-wrap items-center justify-between gap-4">
                                <div className="space-y-1.5">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-900 dark:text-cyan-200">
                                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                            Toko Aktif
                                        </span>
                                        {org?.marketplaceMode && (
                                            <span className="glass-pill rounded-full px-2.5 py-0.5 text-[11px] font-medium text-slate-700 dark:text-slate-300">
                                                Marketplace
                                            </span>
                                        )}
                                        {org?.wholesalePasarMode && (
                                            <span className="glass-pill rounded-full px-2.5 py-0.5 text-[11px] font-medium text-slate-700 dark:text-slate-300">
                                                Grosir Pasar
                                            </span>
                                        )}
                                        {org?.garmentManufacturing && (
                                            <span className="glass-pill rounded-full px-2.5 py-0.5 text-[11px] font-medium text-slate-700 dark:text-slate-300">
                                                Konveksi CMT
                                            </span>
                                        )}
                                    </div>
                                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
                                        {overview.store_name}
                                    </h1>
                                    <p className="text-xs text-slate-600 sm:text-sm dark:text-slate-300">
                                        Pusat kendali pedagang dari <strong>Barang Masuk</strong> → <strong>Stok Siap Jual</strong> →{' '}
                                        <strong>Terjual</strong> → <strong>Pembukuan & Laba Bersih</strong>.
                                    </p>
                                </div>

                                <div className="flex flex-wrap gap-2">
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        asChild
                                        className="glass-pill ios-press rounded-full border-white/80 text-cyan-950 dark:text-cyan-100"
                                    >
                                        <Link href="/dashboard/stock/in-out">
                                            <ArrowLeftRight className="mr-1.5 h-3.5 w-3.5" />
                                            Catat Barang Masuk
                                        </Link>
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        asChild
                                        className="glass-pill ios-press rounded-full border-white/80 text-cyan-950 dark:text-cyan-100"
                                    >
                                        <Link href="/dashboard/styles">
                                            <Grid3X3 className="mr-1.5 h-3.5 w-3.5" />
                                            Katalog 3D
                                        </Link>
                                    </Button>
                                    <Button
                                        size="sm"
                                        asChild
                                        className="ios-press rounded-full bg-gradient-to-r from-cyan-700 to-teal-600 text-white shadow-md shadow-cyan-900/20 hover:brightness-110 dark:from-cyan-500 dark:to-teal-400 dark:text-slate-950"
                                    >
                                        <Link href="/dashboard/pos">
                                            <Store className="mr-1.5 h-3.5 w-3.5" />
                                            Buka Kasir POS
                                        </Link>
                                    </Button>
                                </div>
                            </div>
                        </GlassCard>

                        {/* Interactive 4-Stage Merchant Workflow Pipeline */}
                        <section aria-label="Alur Kerja Pedagang End-to-End" className="space-y-3">
                            <div className="flex items-center justify-between px-1">
                                <h2 className="text-xs font-bold uppercase tracking-[0.12em] text-cyan-900/75 dark:text-cyan-200/75">
                                    Alur Operasional Toko Bulan Ini (Klik Tahap untuk Aksi Cepat)
                                </h2>
                                <span className="text-[11px] text-slate-500 dark:text-slate-400">Real-Time Ledger</span>
                            </div>

                            <div className="grid gap-3.5 md:grid-cols-2 xl:grid-cols-4">
                                {/* Stage 1: Barang Masuk */}
                                <Link href="/dashboard/stock/in-out" className="group block">
                                    <GlassCard interactive className="glass-stagger-1 h-full">
                                        <div className="flex items-center justify-between">
                                            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500/15 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                                                1
                                            </span>
                                            <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-cyan-700 dark:group-hover:text-cyan-300" />
                                        </div>
                                        <div className="mt-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
                                            Barang Masuk (Inbound)
                                        </div>
                                        <div className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
                                            +{overview.workflow.inbound_pcs_mtd.toLocaleString('id-ID')}{' '}
                                            <span className="text-xs font-medium text-slate-500">pcs</span>
                                        </div>
                                        <p className="mt-1.5 text-[11px] text-slate-600 dark:text-slate-400">
                                            {overview.workflow.inbound_tx_mtd} transaksi masuk · Scan barcode / surat jalan
                                        </p>
                                    </GlassCard>
                                </Link>

                                {/* Stage 2: Stok Siap Jual */}
                                <Link href="/dashboard/stock/balances" className="group block">
                                    <GlassCard interactive className="glass-stagger-2 h-full">
                                        <div className="flex items-center justify-between">
                                            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-cyan-500/15 text-xs font-bold text-cyan-700 dark:text-cyan-300">
                                                2
                                            </span>
                                            <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-cyan-700 dark:group-hover:text-cyan-300" />
                                        </div>
                                        <div className="mt-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
                                            Stok Siap Jual (On-Hand)
                                        </div>
                                        <div className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
                                            {overview.workflow.ready_stock_pcs.toLocaleString('id-ID')}{' '}
                                            <span className="text-xs font-medium text-slate-500">pcs</span>
                                        </div>
                                        <p className="mt-1.5 text-[11px] text-slate-600 dark:text-slate-400">
                                            {overview.total_variants} kode SKU ({overview.total_styles} artikel) ·{' '}
                                            <span className={overview.low_stock_count > 0 ? 'font-semibold text-rose-600 dark:text-rose-400' : ''}>
                                                {overview.low_stock_count} kritis
                                            </span>
                                        </p>
                                    </GlassCard>
                                </Link>

                                {/* Stage 3: Terjual */}
                                <Link href="/dashboard/pos" className="group block">
                                    <GlassCard interactive className="glass-stagger-3 h-full">
                                        <div className="flex items-center justify-between">
                                            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-sky-500/15 text-xs font-bold text-sky-700 dark:text-sky-300">
                                                3
                                            </span>
                                            <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-cyan-700 dark:group-hover:text-cyan-300" />
                                        </div>
                                        <div className="mt-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
                                            Penjualan (POS & Grosir)
                                        </div>
                                        <div className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
                                            {overview.workflow.orders_mtd.toLocaleString('id-ID')}{' '}
                                            <span className="text-xs font-medium text-slate-500">nota</span>
                                        </div>
                                        <p className="mt-1.5 text-[11px] text-slate-600 dark:text-slate-400">
                                            {overview.workflow.orders_today} nota hari ini · {overview.workflow.outbound_pcs_mtd.toLocaleString('id-ID')} pcs keluar
                                        </p>
                                    </GlassCard>
                                </Link>

                                {/* Stage 4: Pembukuan & Laba */}
                                <Link href={canViewFinance ? '/dashboard/bookkeeping' : '/dashboard/analytics/products'} className="group block">
                                    <GlassCard interactive className="glass-stagger-4 h-full">
                                        <div className="flex items-center justify-between">
                                            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-amber-500/15 text-xs font-bold text-amber-700 dark:text-amber-300">
                                                4
                                            </span>
                                            <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-cyan-700 dark:group-hover:text-cyan-300" />
                                        </div>
                                        <div className="mt-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
                                            {canViewFinance ? 'Laba Bersih Bulan Ini' : 'Radar Produk & Ukuran'}
                                        </div>
                                        <div className="mt-1 text-2xl font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
                                            {canViewFinance && overview.finance
                                                ? formatRupiah(overview.finance.net_profit_mtd_minor)
                                                : `${overview.broken_size_count} Size Pincang`}
                                        </div>
                                        <p className="mt-1.5 text-[11px] text-slate-600 dark:text-slate-400">
                                            {canViewFinance && overview.finance
                                                ? `Omset ${formatRupiah(overview.finance.gross_sales_mtd_minor)}`
                                                : 'Cek klasifikasi ABC × FSN & stok sisa'}
                                        </p>
                                    </GlassCard>
                                </Link>
                            </div>
                        </section>

                        {/* Financial Sinking Fund & Operational Alert Row */}
                        <div className="grid gap-4 lg:grid-cols-3">
                            {canViewFinance && overview.finance ? (
                                <GlassCard className="lg:col-span-2">
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                        <div>
                                            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-900 dark:text-cyan-200">
                                                <PiggyBank className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                                                Pemisahan Kas: Dompet Wajib Restock vs Laba Bebas Pakai
                                            </div>
                                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                                Melindungi modal putar barang agar tidak terpakai untuk kebutuhan pribadi sebelum restock.
                                            </p>
                                        </div>
                                        <Link
                                            href="/dashboard/bookkeeping"
                                            className="glass-pill ios-press rounded-full px-3 py-1 text-[11px] font-semibold text-cyan-800 dark:text-cyan-200"
                                        >
                                            Detail Pembukuan →
                                        </Link>
                                    </div>

                                    <div className="mt-4 grid gap-3 sm:grid-cols-3">
                                        <div className="rounded-2xl border border-white/60 bg-white/45 p-3.5 dark:border-cyan-300/15 dark:bg-slate-900/40">
                                            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Total Kas & Bank</div>
                                            <div className="mt-1 text-lg font-bold tabular-nums text-slate-900 dark:text-slate-50">
                                                {formatRupiah(overview.finance.cash_and_bank_minor)}
                                            </div>
                                        </div>
                                        <div className="rounded-2xl border border-amber-300/50 bg-amber-50/55 p-3.5 dark:border-amber-500/25 dark:bg-amber-950/25">
                                            <div className="text-[11px] font-medium text-amber-900 dark:text-amber-300">Wajib Sisihkan Restock</div>
                                            <div className="mt-1 text-lg font-bold tabular-nums text-amber-950 dark:text-amber-200">
                                                {formatRupiah(overview.finance.sinking_fund_minor)}
                                            </div>
                                        </div>
                                        <div className="rounded-2xl border border-emerald-300/50 bg-emerald-50/55 p-3.5 dark:border-emerald-500/25 dark:bg-emerald-950/25">
                                            <div className="text-[11px] font-medium text-emerald-900 dark:text-emerald-300">Laba Aman Ditarik</div>
                                            <div className="mt-1 text-lg font-bold tabular-nums text-emerald-950 dark:text-emerald-200">
                                                {formatRupiah(overview.finance.safe_withdrawable_minor)}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-3.5">
                                        <div className="mb-1 flex justify-between text-[11px] font-medium text-slate-600 dark:text-slate-300">
                                            <span>Porsi Dana Restock ({restockRatioPct}%)</span>
                                            <span>Porsi Laba Bebas ({Math.max(0, 100 - restockRatioPct)}%)</span>
                                        </div>
                                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-emerald-500/25">
                                            <div
                                                className="h-full rounded-full bg-gradient-to-r from-amber-500 to-amber-400 transition-all duration-500"
                                                style={{ width: `${restockRatioPct}%` }}
                                            />
                                        </div>
                                    </div>
                                </GlassCard>
                            ) : null}

                            {/* Priority Alerts Card */}
                            <GlassCard className={canViewFinance && overview.finance ? '' : 'lg:col-span-3'}>
                                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
                                    <AlertTriangle className="h-4 w-4" />
                                    Prioritas Tindakan Hari Ini
                                </div>
                                <div className="mt-3 space-y-2.5 text-xs">
                                    <Link
                                        href="/dashboard/stock/balances"
                                        className="ios-press flex items-center justify-between rounded-xl border border-white/60 bg-white/50 px-3 py-2.5 hover:border-rose-400/50 dark:border-cyan-300/15 dark:bg-slate-900/40"
                                    >
                                        <span className="font-medium text-slate-800 dark:text-slate-200">Stok Kritis & Size Pincang</span>
                                        <span className="rounded-full bg-rose-500/15 px-2 py-0.5 font-bold tabular-nums text-rose-700 dark:text-rose-300">
                                            {overview.low_stock_count} / {overview.broken_size_count}
                                        </span>
                                    </Link>
                                    {org?.wholesalePasarMode && (
                                        <Link
                                            href="/dashboard/wholesale/kasbon"
                                            className="ios-press flex items-center justify-between rounded-xl border border-white/60 bg-white/50 px-3 py-2.5 hover:border-amber-400/50 dark:border-cyan-300/15 dark:bg-slate-900/40"
                                        >
                                            <span className="inline-flex items-center gap-1.5 font-medium text-slate-800 dark:text-slate-200">
                                                <Receipt className="h-3.5 w-3.5 text-amber-600" />
                                                Total Kasbon / Tempo
                                            </span>
                                            <span className="font-bold tabular-nums text-amber-800 dark:text-amber-300">
                                                {formatRupiah(overview.workflow.kasbon_outstanding_minor)}
                                            </span>
                                        </Link>
                                    )}
                                    {org?.marketplaceMode && (
                                        <Link
                                            href="/dashboard/bookkeeping/settlements"
                                            className="ios-press flex items-center justify-between rounded-xl border border-white/60 bg-white/50 px-3 py-2.5 hover:border-cyan-400/50 dark:border-cyan-300/15 dark:bg-slate-900/40"
                                        >
                                            <span className="inline-flex items-center gap-1.5 font-medium text-slate-800 dark:text-slate-200">
                                                <Landmark className="h-3.5 w-3.5 text-cyan-600" />
                                                Dana Escrow Belum Cair
                                            </span>
                                            <span className="rounded-full bg-cyan-500/15 px-2 py-0.5 font-bold tabular-nums text-cyan-800 dark:text-cyan-200">
                                                {overview.workflow.pending_settlements_count} order
                                            </span>
                                        </Link>
                                    )}
                                </div>
                            </GlassCard>
                        </div>

                        {/* Live Activity Feeds: Barang Masuk/Keluar & Nota Terjual */}
                        <div className="grid gap-4 lg:grid-cols-2">
                            <GlassCard>
                                <div className="mb-3 flex items-center justify-between">
                                    <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
                                        <PackageCheck className="h-4 w-4 text-cyan-700 dark:text-cyan-400" />
                                        Aktivitas Barang Masuk & Keluar Terbaru
                                    </h2>
                                    <Link href="/dashboard/stock/in-out" className="text-xs font-semibold text-cyan-700 hover:underline dark:text-cyan-300">
                                        Lihat Semua
                                    </Link>
                                </div>
                                {overview.recent_movements.length === 0 ? (
                                    <p className="rounded-xl border border-dashed border-cyan-900/15 p-4 text-center text-xs text-slate-500 dark:border-cyan-300/15">
                                        Belum ada mutasi stok. Mulai dari menu <strong>Barang Masuk / Keluar</strong>.
                                    </p>
                                ) : (
                                    <div className="divide-y divide-cyan-900/10 text-xs dark:divide-cyan-300/10">
                                        {overview.recent_movements.map((m) => (
                                            <div key={m.id} className="flex items-center justify-between gap-2 py-2.5">
                                                <div className="min-w-0">
                                                    <div className="truncate font-semibold text-slate-900 dark:text-slate-100">
                                                        {m.style_name}{' '}
                                                        <span className="font-mono text-[11px] font-normal text-slate-500">({m.size_code})</span>
                                                    </div>
                                                    <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                                                        {m.movement_label} · {m.warehouse_name} · {m.moved_at}
                                                    </div>
                                                </div>
                                                <div className="shrink-0 text-right tabular-nums">
                                                    <span
                                                        className={`inline-flex items-center rounded-full px-2 py-0.5 font-bold ${
                                                            m.is_inbound
                                                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                                                : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                                                        }`}
                                                    >
                                                        {m.is_inbound ? (
                                                            <ArrowDownLeft className="mr-0.5 h-3 w-3" />
                                                        ) : (
                                                            <ArrowUpRight className="mr-0.5 h-3 w-3" />
                                                        )}
                                                        {m.quantity_delta > 0 ? `+${m.quantity_delta}` : m.quantity_delta}
                                                    </span>
                                                    <div className="mt-0.5 text-[10px] text-slate-500">Sisa: {m.balance_after}</div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </GlassCard>

                            <GlassCard>
                                <div className="mb-3 flex items-center justify-between">
                                    <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
                                        <Store className="h-4 w-4 text-teal-700 dark:text-teal-400" />
                                        Nota Penjualan Terbaru
                                    </h2>
                                    <Link href="/dashboard/pos" className="text-xs font-semibold text-cyan-700 hover:underline dark:text-cyan-300">
                                        Buka Kasir
                                    </Link>
                                </div>
                                {overview.recent_orders.length === 0 ? (
                                    <p className="rounded-xl border border-dashed border-cyan-900/15 p-4 text-center text-xs text-slate-500 dark:border-cyan-300/15">
                                        Belum ada nota penjualan. Mulai transaksi pertama di <strong>Kasir POS</strong>.
                                    </p>
                                ) : (
                                    <div className="divide-y divide-cyan-900/10 text-xs dark:divide-cyan-300/10">
                                        {overview.recent_orders.map((order) => (
                                            <div key={order.id} className="flex items-center justify-between gap-2 py-2.5">
                                                <div className="min-w-0">
                                                    <div className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                                                        #{order.order_number}
                                                    </div>
                                                    <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                                                        {order.customer_name} · {order.sold_at}
                                                    </div>
                                                </div>
                                                <div className="shrink-0 text-right tabular-nums">
                                                    <div className="font-bold text-slate-900 dark:text-slate-100">
                                                        {formatRupiah(order.grand_total_minor)}
                                                    </div>
                                                    <span
                                                        className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                                                            order.payment_status === 'paid'
                                                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                                                : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                                                        }`}
                                                    >
                                                        {order.payment_status === 'paid' ? 'Lunas' : order.payment_status}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </GlassCard>
                        </div>

                        {/* Quick Intelligence & Tools Dock */}
                        <section className="grid gap-4 md:grid-cols-3">
                            <Link href="/dashboard/analytics/products" className="block">
                                <GlassCard interactive className="h-full">
                                    <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-slate-100">
                                        <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                                        Radar Laku vs Deadstock
                                    </div>
                                    <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">
                                        Lihat klasifikasi ABC × FSN, estimasi hari habis, dan uang modal membeku di stok lama.
                                    </p>
                                </GlassCard>
                            </Link>

                            {canViewFinance && (
                                <Link href="/dashboard/bookkeeping" className="block">
                                    <GlassCard interactive className="h-full">
                                        <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-slate-100">
                                            <BookOpen className="h-4 w-4 text-cyan-700 dark:text-cyan-400" />
                                            Pembukuan & Pajak UMKM 0,5%
                                        </div>
                                        <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">
                                            Catat pengeluaran harian mode mudah, rekonsiliasi marketplace, & ekspor Laba-Rugi.
                                        </p>
                                    </GlassCard>
                                </Link>
                            )}

                            <Link href="/dashboard/tools/margin-simulator" className="block">
                                <GlassCard interactive className="h-full">
                                    <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-slate-100">
                                        <Calculator className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                                        Simulator Promo Anti-Boncos
                                    </div>
                                    <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">
                                        Hitung harga minimum impas sebelum ikut kampanye diskon tanggal kembar & komisi affiliate.
                                    </p>
                                </GlassCard>
                            </Link>
                        </section>
                    </>
                )}
            </div>
        </AppLayout>
    );
}
