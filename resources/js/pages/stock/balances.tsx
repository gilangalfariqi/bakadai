import { GlassCard } from '@/components/glass-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import { AlertTriangle, FileSpreadsheet, PackageCheck, Search } from 'lucide-react';
import { useMemo, useState } from 'react';

type BalanceRow = {
    id: string;
    warehouse_name: string;
    product_variant_id: string;
    sku: string;
    short_code: string;
    style_name: string;
    color_name: string;
    hex_code: string;
    size_code: string;
    qty_on_hand: number;
    reorder_point: number;
    avg_unit_cost_minor: number | null;
    asset_value_minor: number | null;
};

type StockCardEntry = {
    id: string;
    moved_at: string;
    warehouse_name: string;
    movement_label: string;
    quantity_delta: number;
    balance_after: number;
    reference_code: string | null;
    notes: string | null;
};

interface StockBalancesProps {
    balances: BalanceRow[];
    totalAssetMinor: number | null;
    canViewCogs: boolean;
    selectedVariantId: string;
    stockCard: StockCardEntry[];
}

const formatRupiah = (amount: number): string =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);

export default function StockBalancesPage({
    balances,
    totalAssetMinor,
    canViewCogs,
    selectedVariantId,
    stockCard,
}: StockBalancesProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [filterMode, setFilterMode] = useState<'all' | 'low'>('all');

    const totalPcs = useMemo(() => balances.reduce((sum, b) => sum + b.qty_on_hand, 0), [balances]);
    const lowStockCount = useMemo(
        () => balances.filter((b) => b.qty_on_hand <= b.reorder_point).length,
        [balances],
    );

    const filteredBalances = useMemo(() => {
        const needle = searchQuery.trim().toLowerCase();
        return balances.filter((row) => {
            if (filterMode === 'low' && row.qty_on_hand > row.reorder_point) {
                return false;
            }
            if (!needle) return true;
            return (
                row.sku.toLowerCase().includes(needle) ||
                row.short_code.toLowerCase().includes(needle) ||
                row.style_name.toLowerCase().includes(needle) ||
                row.color_name.toLowerCase().includes(needle) ||
                row.size_code.toLowerCase().includes(needle) ||
                row.warehouse_name.toLowerCase().includes(needle)
            );
        });
    }, [balances, filterMode, searchQuery]);

    return (
        <AppLayout breadcrumbs={[{ title: 'Sisa Stok & Kartu Stok', href: '/dashboard/stock/balances' }]}>
            <Head title="Sisa Stok & Kartu Stok Digital — Fashion OS" />

            <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
                <GlassCard className="p-5 sm:p-6" variant="elevated">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <div className="glass-pill mb-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                                <PackageCheck className="h-3.5 w-3.5" />
                                Real-Time Inventory Ledger
                            </div>
                            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                                Sisa Stok Real-Time & Kartu Stok Digital
                            </h1>
                            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                                Cari berdasarkan SKU, Short Code, warna, atau gudang. Klik Mutasi untuk melihat jejak keluar-masuk layaknya mutasi bank.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            <div className="rounded-2xl border border-slate-200/70 bg-white/60 px-4 py-2 text-right dark:border-slate-700/60 dark:bg-slate-900/50">
                                <div className="text-[11px] font-medium text-slate-500">Total Stok Siap</div>
                                <div className="text-lg font-bold tabular-nums text-slate-900 dark:text-slate-100">
                                    {totalPcs.toLocaleString('id-ID')} pcs
                                </div>
                            </div>
                            {canViewCogs && totalAssetMinor !== null && (
                                <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-2 text-right">
                                    <div className="text-[11px] font-medium text-emerald-800 dark:text-emerald-300">
                                        Total Valuasi Aset
                                    </div>
                                    <div className="text-lg font-bold tabular-nums text-emerald-950 dark:text-emerald-100">
                                        {formatRupiah(totalAssetMinor)}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                        <div className="relative min-w-[240px] flex-1 sm:max-w-md">
                            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <Input
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari SKU, #short-code, nama artikel, atau gudang..."
                                className="rounded-xl bg-white/70 pl-9 dark:bg-slate-900/60"
                            />
                        </div>

                        <div className="inline-flex rounded-xl border border-slate-200/80 bg-white/60 p-1 text-xs font-semibold dark:border-slate-700/70 dark:bg-slate-900/60">
                            <button
                                type="button"
                                onClick={() => setFilterMode('all')}
                                className={`ios-press rounded-lg px-3 py-1.5 transition ${
                                    filterMode === 'all'
                                        ? 'bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-900'
                                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                                }`}
                            >
                                Semua ({balances.length})
                            </button>
                            <button
                                type="button"
                                onClick={() => setFilterMode('low')}
                                className={`ios-press inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
                                    filterMode === 'low'
                                        ? 'bg-rose-600 text-white shadow-sm'
                                        : 'text-slate-600 hover:text-rose-700 dark:text-slate-300'
                                }`}
                            >
                                <AlertTriangle className="h-3.5 w-3.5" />
                                Stok Kritis ({lowStockCount})
                            </button>
                        </div>
                    </div>
                </GlassCard>

                <GlassCard className="overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="border-b border-slate-200/70 bg-slate-50/70 text-slate-600 dark:border-slate-800/70 dark:bg-slate-900/50 dark:text-slate-300">
                                <tr>
                                    <th className="px-4 py-3">SKU & Short Code</th>
                                    <th className="px-4 py-3">Artikel / Warna / Size</th>
                                    <th className="px-4 py-3">Gudang</th>
                                    <th className="px-4 py-3 text-right">Sisa Stok</th>
                                    {canViewCogs && <th className="px-4 py-3 text-right">HPP Moving Avg</th>}
                                    {canViewCogs && <th className="px-4 py-3 text-right">Nilai Aset</th>}
                                    <th className="px-4 py-3 text-right">Kartu Stok</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200/50 dark:divide-slate-800/60">
                                {filteredBalances.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={canViewCogs ? 7 : 5}
                                            className="px-4 py-10 text-center text-sm text-slate-500"
                                        >
                                            Tidak ada varian yang cocok dengan filter saat ini.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredBalances.map((row) => {
                                        const isLow = row.qty_on_hand <= row.reorder_point;
                                        return (
                                            <tr
                                                key={row.id}
                                                className="transition-colors hover:bg-white/60 dark:hover:bg-slate-800/40"
                                            >
                                                <td className="px-4 py-3 font-mono">
                                                    <div className="font-semibold text-slate-900 dark:text-slate-100">
                                                        {row.sku}
                                                    </div>
                                                    <div className="text-emerald-700 dark:text-emerald-400">
                                                        {row.short_code}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="font-medium text-slate-900 dark:text-slate-100">
                                                        {row.style_name}
                                                    </div>
                                                    <div className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                                                        <span
                                                            className="h-2.5 w-2.5 rounded-full border border-slate-300"
                                                            style={{ backgroundColor: row.hex_code }}
                                                        />
                                                        {row.color_name} · <strong>{row.size_code}</strong>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                                                    {row.warehouse_name}
                                                </td>
                                                <td className="px-4 py-3 text-right font-bold tabular-nums">
                                                    <span
                                                        className={
                                                            isLow
                                                                ? 'rounded-full bg-rose-500/15 px-2.5 py-0.5 text-rose-700 dark:text-rose-300'
                                                                : 'text-slate-900 dark:text-slate-100'
                                                        }
                                                    >
                                                        {row.qty_on_hand} pcs
                                                    </span>
                                                </td>
                                                {canViewCogs && (
                                                    <td className="px-4 py-3 text-right tabular-nums text-slate-700 dark:text-slate-300">
                                                        {row.avg_unit_cost_minor !== null
                                                            ? formatRupiah(row.avg_unit_cost_minor)
                                                            : '-'}
                                                    </td>
                                                )}
                                                {canViewCogs && (
                                                    <td className="px-4 py-3 text-right font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                                                        {row.asset_value_minor !== null
                                                            ? formatRupiah(row.asset_value_minor)
                                                            : '-'}
                                                    </td>
                                                )}
                                                <td className="px-4 py-3 text-right">
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant={
                                                            selectedVariantId === row.product_variant_id
                                                                ? 'default'
                                                                : 'outline'
                                                        }
                                                        className="ios-press rounded-xl"
                                                        onClick={() =>
                                                            router.get(
                                                                '/dashboard/stock/balances',
                                                                { variant_id: row.product_variant_id },
                                                                { preserveScroll: true },
                                                            )
                                                        }
                                                    >
                                                        <FileSpreadsheet className="mr-1 h-3.5 w-3.5" />
                                                        Mutasi
                                                    </Button>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </GlassCard>

                {stockCard.length > 0 && (
                    <GlassCard className="p-5">
                        <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
                            Kartu Stok Digital (50 Mutasi Terakhir)
                        </h2>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead className="border-b border-slate-200/70 text-slate-500 dark:border-slate-800">
                                    <tr>
                                        <th className="py-2 pr-3">Waktu</th>
                                        <th className="py-2 pr-3">Gudang</th>
                                        <th className="py-2 pr-3">Kategori</th>
                                        <th className="py-2 pr-3">Ref</th>
                                        <th className="py-2 pr-3 text-right">Delta</th>
                                        <th className="py-2 text-right">Saldo Akhir</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200/50 dark:divide-slate-800/60">
                                    {stockCard.map((entry) => (
                                        <tr key={entry.id}>
                                            <td className="py-2 pr-3 font-mono text-slate-600 dark:text-slate-400">
                                                {entry.moved_at}
                                            </td>
                                            <td className="py-2 pr-3">{entry.warehouse_name}</td>
                                            <td className="py-2 pr-3">{entry.movement_label}</td>
                                            <td className="py-2 pr-3 font-mono text-slate-500">
                                                {entry.reference_code ?? '-'}
                                            </td>
                                            <td
                                                className={`py-2 pr-3 text-right font-semibold tabular-nums ${
                                                    entry.quantity_delta >= 0
                                                        ? 'text-emerald-700 dark:text-emerald-400'
                                                        : 'text-rose-700 dark:text-rose-400'
                                                }`}
                                            >
                                                {entry.quantity_delta > 0
                                                    ? `+${entry.quantity_delta}`
                                                    : entry.quantity_delta}
                                            </td>
                                            <td className="py-2 text-right font-bold tabular-nums">
                                                {entry.balance_after}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </GlassCard>
                )}
            </div>
        </AppLayout>
    );
}
