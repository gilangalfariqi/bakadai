import { GlassCard } from '@/components/glass-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, router } from '@inertiajs/react';
import {
    Building2,
    CalendarRange,
    Eye,
    Globe,
    Layers,
    Search,
    ShieldCheck,
    Store,
    TrendingUp,
    Users,
    Wallet,
} from 'lucide-react';
import { useMemo, useState } from 'react';

type AdminOrgRow = {
    id: string;
    name: string;
    slug: string;
    owner_name: string;
    owner_email: string;
    users_count: number;
    subscription_status: string;
    plan_code: string;
    styles_count: number;
    variants_count: number;
    stock_pcs: number;
    orders_count: number;
    settlements_count: number;
    open_apar_count: number;
    gross_sales_minor: number;
    net_profit_minor: number;
    offline_sales_minor: number;
    online_sales_minor: number;
    cash_and_bank_minor: number;
    inventory_asset_minor: number;
    created_at: string;
};

type AdminOverviewPayload = {
    period: { from: string; to: string };
    kpis: {
        total_organizations: number;
        total_users: number;
        total_gmv_minor: number;
        total_net_profit_minor: number;
        total_offline_minor: number;
        total_online_minor: number;
        offline_share_pct: number;
        online_share_pct: number;
        total_inventory_asset_minor: number;
        total_stock_pcs: number;
        total_orders: number;
        total_cash_and_bank_minor: number;
    };
    organizations: AdminOrgRow[];
};

const formatRupiah = (amount: number): string =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);

export default function AdminReportsIndexPage({ overview }: { overview: AdminOverviewPayload }) {
    const [fromDate, setFromDate] = useState(overview.period.from);
    const [toDate, setToDate] = useState(overview.period.to);
    const [searchQuery, setSearchQuery] = useState('');

    const applyPeriod = (nextFrom: string, nextTo: string) => {
        setFromDate(nextFrom);
        setToDate(nextTo);
        router.get('/admin/reports', { from: nextFrom, to: nextTo }, { preserveScroll: true });
    };

    const setPreset = (preset: '7d' | 'this_month' | 'last_month' | 'this_year') => {
        const now = new Date();
        const iso = (d: Date) => d.toISOString().slice(0, 10);
        if (preset === '7d') {
            const start = new Date(now);
            start.setDate(now.getDate() - 6);
            applyPeriod(iso(start), iso(now));
        } else if (preset === 'this_month') {
            applyPeriod(iso(new Date(now.getFullYear(), now.getMonth(), 1)), iso(new Date(now.getFullYear(), now.getMonth() + 1, 0)));
        } else if (preset === 'last_month') {
            applyPeriod(iso(new Date(now.getFullYear(), now.getMonth() - 1, 1)), iso(new Date(now.getFullYear(), now.getMonth(), 0)));
        } else {
            applyPeriod(iso(new Date(now.getFullYear(), 0, 1)), iso(new Date(now.getFullYear(), 11, 31)));
        }
    };

    const filteredOrgs = useMemo(() => {
        const needle = searchQuery.trim().toLowerCase();
        if (!needle) return overview.organizations;
        return overview.organizations.filter(
            (o) =>
                o.name.toLowerCase().includes(needle) ||
                o.slug.toLowerCase().includes(needle) ||
                o.owner_name.toLowerCase().includes(needle) ||
                o.owner_email.toLowerCase().includes(needle),
        );
    }, [overview.organizations, searchQuery]);

    const { kpis } = overview;
    const querySuffix = `?from=${encodeURIComponent(fromDate)}&to=${encodeURIComponent(toDate)}`;

    return (
        <AppLayout breadcrumbs={[{ title: 'Admin Platform — Rekap Akun', href: '/admin/reports' }]}>
            <Head title="Admin Platform: Rekap & Analisis Semua Akun — Fashion OS" />

            <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
                <GlassCard className="p-5 sm:p-6" variant="elevated">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                            <div className="glass-pill mb-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
                                <ShieldCheck className="h-3.5 w-3.5" />
                                PLATFORM ADMIN · READ-ONLY ANALYTICS
                            </div>
                            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                                Rekap &amp; Analisis Seluruh Akun Pengguna
                            </h1>
                            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                                Pantau performa semua toko terdaftar secara read-only, bandingkan omset Offline vs Online, dan klik akun untuk drill-down sampai akarnya.
                            </p>
                        </div>
                        <div className="rounded-2xl border border-indigo-500/20 bg-indigo-500/10 px-4 py-2 text-right">
                            <div className="text-[11px] font-medium text-indigo-800 dark:text-indigo-300">
                                Periode Laporan
                            </div>
                            <div className="text-sm font-bold tabular-nums text-indigo-950 dark:text-indigo-100">
                                {overview.period.from} s/d {overview.period.to}
                            </div>
                        </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/60 pt-4 dark:border-slate-800">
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
                                    onClick={() => setPreset(preset)}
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
                            />
                            <span className="text-xs text-slate-400">s/d</span>
                            <Input
                                type="date"
                                value={toDate}
                                onChange={(e) => setToDate(e.target.value)}
                                className="h-8 w-36 rounded-xl bg-white/75 text-xs dark:bg-slate-900/70"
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

                {/* KPI Agregat Platform */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <GlassCard className="p-4">
                        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                            <Building2 className="h-4 w-4 text-indigo-600" />
                            Total Akun Toko &amp; Pengguna
                        </div>
                        <div className="mt-1.5 text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                            {kpis.total_organizations} Toko
                        </div>
                        <div className="mt-1 inline-flex items-center gap-1 text-[11px] text-slate-500">
                            <Users className="h-3.5 w-3.5" />
                            {kpis.total_users} akun pengguna terdaftar
                        </div>
                    </GlassCard>

                    <GlassCard className="p-4">
                        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                            <TrendingUp className="h-4 w-4 text-emerald-600" />
                            Total GMV Lintas Akun
                        </div>
                        <div className="mt-1.5 text-xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                            {formatRupiah(kpis.total_gmv_minor)}
                        </div>
                        <div className="mt-1 flex justify-between text-[11px] text-slate-500">
                            <span className="inline-flex items-center gap-1">
                                <Store className="h-3 w-3 text-emerald-600" />
                                Off {kpis.offline_share_pct}%
                            </span>
                            <span className="inline-flex items-center gap-1">
                                <Globe className="h-3 w-3 text-indigo-600" />
                                On {kpis.online_share_pct}%
                            </span>
                        </div>
                    </GlassCard>

                    <GlassCard className="p-4">
                        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                            <Wallet className="h-4 w-4 text-sky-600" />
                            Total Laba Bersih Platform
                        </div>
                        <div
                            className={`mt-1.5 text-xl font-bold tabular-nums ${
                                kpis.total_net_profit_minor >= 0
                                    ? 'text-emerald-700 dark:text-emerald-400'
                                    : 'text-rose-600'
                            }`}
                        >
                            {formatRupiah(kpis.total_net_profit_minor)}
                        </div>
                        <div className="mt-1 text-[11px] text-slate-500">
                            Kas &amp; Bank Akumulasi: {formatRupiah(kpis.total_cash_and_bank_minor)}
                        </div>
                    </GlassCard>

                    <GlassCard className="p-4">
                        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                            <Layers className="h-4 w-4 text-amber-600" />
                            Total Aset Stok &amp; Order
                        </div>
                        <div className="mt-1.5 text-xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                            {formatRupiah(kpis.total_inventory_asset_minor)}
                        </div>
                        <div className="mt-1 text-[11px] text-slate-500">
                            {kpis.total_stock_pcs.toLocaleString('id-ID')} pcs · {kpis.total_orders} order periode ini
                        </div>
                    </GlassCard>
                </div>

                {/* Tabel Rekap Semua Akun */}
                <GlassCard className="space-y-4 p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                Daftar Akun / Toko Terdaftar ({filteredOrgs.length})
                            </h2>
                            <p className="text-xs text-slate-500">
                                Diurutkan berdasarkan omset bruto tertinggi pada periode terpilih.
                            </p>
                        </div>
                        <div className="relative min-w-[240px] sm:w-80">
                            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <Input
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari nama toko, owner, atau email..."
                                className="rounded-xl bg-white/75 pl-9 text-xs dark:bg-slate-900/70"
                            />
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="border-b border-slate-200/70 bg-slate-50/70 text-slate-600 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-300">
                                <tr>
                                    <th className="px-3 py-3">Akun Toko &amp; Owner</th>
                                    <th className="px-3 py-3">Paket</th>
                                    <th className="px-3 py-3 text-right">Omset Offline</th>
                                    <th className="px-3 py-3 text-right">Omset Online</th>
                                    <th className="px-3 py-3 text-right">Laba Bersih</th>
                                    <th className="px-3 py-3 text-right">Kas &amp; Bank</th>
                                    <th className="px-3 py-3 text-right">Stok</th>
                                    <th className="px-3 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200/50 dark:divide-slate-800">
                                {filteredOrgs.length === 0 ? (
                                    <tr>
                                        <td colSpan={8} className="px-4 py-10 text-center text-sm text-slate-500">
                                            Tidak ada akun toko yang cocok dengan pencarian.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredOrgs.map((org) => (
                                        <tr
                                            key={org.id}
                                            className="transition-colors hover:bg-white/60 dark:hover:bg-slate-800/40"
                                        >
                                            <td className="px-3 py-3">
                                                <div className="font-semibold text-slate-900 dark:text-slate-100">
                                                    {org.name}
                                                </div>
                                                <div className="text-[11px] text-slate-500">
                                                    {org.owner_name} ({org.owner_email}) · {org.users_count} user
                                                </div>
                                            </td>
                                            <td className="px-3 py-3">
                                                <span className="rounded-full bg-slate-900/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase dark:bg-white/10">
                                                    {org.plan_code} · {org.subscription_status}
                                                </span>
                                            </td>
                                            <td className="px-3 py-3 text-right tabular-nums">
                                                {formatRupiah(org.offline_sales_minor)}
                                            </td>
                                            <td className="px-3 py-3 text-right tabular-nums">
                                                {formatRupiah(org.online_sales_minor)}
                                            </td>
                                            <td
                                                className={`px-3 py-3 text-right font-semibold tabular-nums ${
                                                    org.net_profit_minor >= 0
                                                        ? 'text-emerald-700 dark:text-emerald-400'
                                                        : 'text-rose-600'
                                                }`}
                                            >
                                                {formatRupiah(org.net_profit_minor)}
                                            </td>
                                            <td className="px-3 py-3 text-right tabular-nums">
                                                {formatRupiah(org.cash_and_bank_minor)}
                                            </td>
                                            <td className="px-3 py-3 text-right tabular-nums">
                                                <div>{org.stock_pcs.toLocaleString('id-ID')} pcs</div>
                                                <div className="text-[10px] text-slate-500">
                                                    {org.variants_count} SKU
                                                </div>
                                            </td>
                                            <td className="px-3 py-3 text-right">
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    className="ios-press rounded-xl text-xs"
                                                    asChild
                                                >
                                                    <Link href={`/admin/reports/organizations/${org.id}${querySuffix}`}>
                                                        <Eye className="mr-1 h-3.5 w-3.5" />
                                                        Drill-Down
                                                    </Link>
                                                </Button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </GlassCard>
            </div>
        </AppLayout>
    );
}
