import { GlassCard } from '@/components/glass-card';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { Deferred, Head } from '@inertiajs/react';
import { AlertTriangle, Flame, Search, Snowflake, Sparkles, TrendingUp } from 'lucide-react';
import { useMemo, useState } from 'react';

type AnalyticsRow = {
    id: string;
    sku: string;
    short_code: string;
    style_name: string;
    color_name: string;
    size_code: string;
    qty_sold_30d: number;
    qty_on_hand: number;
    daily_velocity: number;
    days_of_supply: number | null;
    sell_through_pct: number;
    abc_class: 'A' | 'B' | 'C';
    fsn_class: 'F' | 'S' | 'N';
    is_broken_size: boolean;
    gross_profit_30d_minor: number | null;
    frozen_cash_minor: number | null;
    recommendation_tone: string;
    recommendation_action: string;
};

type AnalyticsPayload = {
    as_of_date: string;
    summary: {
        total_skus: number;
        frozen_cash_total_minor: number | null;
        broken_size_count: number;
        critical_restock_count: number;
    };
    items: AnalyticsRow[];
};

interface ProductAnalyticsProps {
    canViewProfit: boolean;
    analytics?: AnalyticsPayload;
}

type SegmentFilter = 'all' | 'critical' | 'broken' | 'deadstock';

const formatRupiah = (amount: number): string =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);

const badgeTone = (abc: string, fsn: string): string => {
    if (abc === 'A' && fsn === 'F') {
        return 'bg-emerald-600 text-white';
    }
    if (fsn === 'N') {
        return 'bg-sky-600 text-white';
    }
    if (abc === 'A') {
        return 'bg-amber-600 text-white';
    }
    return 'bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900';
};

function AnalyticsContent({ analytics, canViewProfit }: { analytics: AnalyticsPayload; canViewProfit: boolean }) {
    const [segment, setSegment] = useState<SegmentFilter>('all');
    const [searchQuery, setSearchQuery] = useState('');

    const filteredItems = useMemo(() => {
        const needle = searchQuery.trim().toLowerCase();
        return analytics.items.filter((row) => {
            if (segment === 'critical' && !(row.abc_class === 'A' && row.days_of_supply !== null && row.days_of_supply <= 10)) {
                return false;
            }
            if (segment === 'broken' && !row.is_broken_size) {
                return false;
            }
            if (segment === 'deadstock' && row.fsn_class !== 'N') {
                return false;
            }
            if (!needle) return true;
            return (
                row.sku.toLowerCase().includes(needle) ||
                row.short_code.toLowerCase().includes(needle) ||
                row.style_name.toLowerCase().includes(needle) ||
                row.color_name.toLowerCase().includes(needle) ||
                row.size_code.toLowerCase().includes(needle)
            );
        });
    }, [analytics.items, segment, searchQuery]);

    return (
        <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <GlassCard className="p-4">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                        <TrendingUp className="h-4 w-4 text-emerald-600" />
                        Total SKU Dianalisis
                    </div>
                    <div className="mt-1.5 text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                        {analytics.summary.total_skus}
                    </div>
                </GlassCard>

                <GlassCard className="p-4">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                        <Flame className="h-4 w-4 text-rose-600" />
                        Kelas A Kritis Restock
                    </div>
                    <div className="mt-1.5 text-2xl font-bold tabular-nums text-rose-600 dark:text-rose-400">
                        {analytics.summary.critical_restock_count}
                    </div>
                </GlassCard>

                <GlassCard className="p-4">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                        <AlertTriangle className="h-4 w-4 text-amber-600" />
                        SKU Size Pincang
                    </div>
                    <div className="mt-1.5 text-2xl font-bold tabular-nums text-amber-600 dark:text-amber-400">
                        {analytics.summary.broken_size_count}
                    </div>
                </GlassCard>

                {canViewProfit && analytics.summary.frozen_cash_total_minor !== null && (
                    <GlassCard className="p-4">
                        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                            <Snowflake className="h-4 w-4 text-sky-600" />
                            Modal Beku (Deadstock)
                        </div>
                        <div className="mt-1.5 text-xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                            {formatRupiah(analytics.summary.frozen_cash_total_minor)}
                        </div>
                    </GlassCard>
                )}
            </div>

            <GlassCard className="p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="relative min-w-[220px] flex-1 sm:max-w-sm">
                        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <Input
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Cari SKU, artikel, warna, atau size..."
                            className="rounded-xl bg-white/70 pl-9 dark:bg-slate-900/60"
                        />
                    </div>

                    <div className="inline-flex flex-wrap rounded-xl border border-slate-200/80 bg-white/60 p-1 text-xs font-semibold dark:border-slate-700/70 dark:bg-slate-900/60">
                        {(
                            [
                                ['all', 'Semua'],
                                ['critical', 'Kelas A Kritis'],
                                ['broken', 'Size Pincang'],
                                ['deadstock', 'Deadstock (N)'],
                            ] as const
                        ).map(([key, label]) => (
                            <button
                                key={key}
                                type="button"
                                onClick={() => setSegment(key)}
                                className={`ios-press rounded-lg px-3 py-1.5 transition ${
                                    segment === key
                                        ? 'bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-900'
                                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                                }`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                </div>
            </GlassCard>

            <GlassCard className="overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-200/70 bg-slate-50/70 text-slate-600 dark:border-slate-800/70 dark:bg-slate-900/50 dark:text-slate-300">
                            <tr>
                                <th className="px-4 py-3">SKU / Produk</th>
                                <th className="px-4 py-3 text-center">ABC × FSN</th>
                                <th className="px-4 py-3 text-right">Terjual 30h</th>
                                <th className="px-4 py-3 text-right">Sisa</th>
                                <th className="px-4 py-3 text-right">Habis (Hari)</th>
                                <th className="px-4 py-3 text-right">Sell-Through</th>
                                <th className="px-4 py-3">Rekomendasi Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200/50 dark:divide-slate-800/60">
                            {filteredItems.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-4 py-10 text-center text-sm text-slate-500">
                                        Tidak ada SKU pada segmen ini.
                                    </td>
                                </tr>
                            ) : (
                                filteredItems.map((row) => (
                                    <tr
                                        key={row.id}
                                        className="transition-colors hover:bg-white/60 dark:hover:bg-slate-800/40"
                                    >
                                        <td className="px-4 py-3">
                                            <div className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                                                {row.sku}{' '}
                                                <span className="text-emerald-700 dark:text-emerald-400">
                                                    {row.short_code}
                                                </span>
                                            </div>
                                            <div className="flex flex-wrap items-center gap-1.5 text-slate-500 dark:text-slate-400">
                                                <span>
                                                    {row.style_name} · {row.color_name} / {row.size_code}
                                                </span>
                                                {row.is_broken_size && (
                                                    <span className="rounded-full bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                                                        Size Pincang
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-center font-mono font-bold">
                                            <span
                                                className={`rounded-full px-2 py-0.5 text-[11px] ${badgeTone(row.abc_class, row.fsn_class)}`}
                                            >
                                                {row.abc_class}-{row.fsn_class}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-right font-semibold tabular-nums">
                                            {row.qty_sold_30d}
                                        </td>
                                        <td className="px-4 py-3 text-right tabular-nums">{row.qty_on_hand}</td>
                                        <td className="px-4 py-3 text-right font-semibold tabular-nums">
                                            {row.days_of_supply !== null ? `${row.days_of_supply}h` : '∞'}
                                        </td>
                                        <td className="px-4 py-3 text-right tabular-nums">
                                            {row.sell_through_pct}%
                                        </td>
                                        <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                                            {row.recommendation_action}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </GlassCard>
        </div>
    );
}

export default function ProductAnalyticsPage({ canViewProfit, analytics }: ProductAnalyticsProps) {
    return (
        <AppLayout breadcrumbs={[{ title: 'Analisis Laku vs Deadstock', href: '/dashboard/analytics/products' }]}>
            <Head title="Analisis Produk ABC × FSN & Size Pincang — Fashion OS" />

            <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
                <GlassCard className="p-5 sm:p-6" variant="elevated">
                    <div className="glass-pill mb-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
                        <Sparkles className="h-3.5 w-3.5" />
                        ABC × FSN Merchandising Intelligence
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                        Inteligensi Produk: Paling Laku vs Deadstock
                    </h1>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                        Dihitung otomatis dari agregasi harian untuk mendeteksi barang cepat laku kritis, Size Pincang, dan modal membeku.
                    </p>
                </GlassCard>

                <Deferred
                    data="analytics"
                    fallback={
                        <GlassCard className="p-10 text-center text-sm text-slate-500">
                            Memuat agregasi ABC × FSN & Frozen Cash...
                        </GlassCard>
                    }
                >
                    <div>{analytics && <AnalyticsContent analytics={analytics} canViewProfit={canViewProfit} />}</div>
                </Deferred>
            </div>
        </AppLayout>
    );
}
