import { GlassCard } from '@/components/glass-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Download, ShieldCheck } from 'lucide-react';
import { useState } from 'react';

interface AdminDeepDiveProps {
    organization: {
        id: string;
        name: string;
        slug: string;
        currency: string;
        subscription_status: string;
        plan_code: string;
        created_at: string;
        modes: {
            marketplace_mode: boolean;
            wholesale_pasar_mode: boolean;
            garment_manufacturing: boolean;
        };
    };
    financial: {
        period: { from: string; to: string };
        income_statement: {
            gross_sales_minor: number;
            contra_revenue_minor: number;
            net_revenue_minor: number;
            cogs_minor: number;
            gross_profit_minor: number;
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
        umkm_tax: {
            year: number;
            annual_gross_turnover_minor: number;
            estimated_tax_minor: number;
        };
    };
    users: Array<{ id: string; name: string; email: string; roles: string[]; created_at: string }>;
    inventory: Array<{
        id: string;
        warehouse_name: string;
        sku: string;
        short_code: string;
        style_name: string;
        color_name: string;
        size_code: string;
        qty_on_hand: number;
        reorder_point: number;
        avg_unit_cost_minor: number;
        asset_value_minor: number;
    }>;
    recentOrders: Array<{
        id: string;
        order_number: string;
        sold_at: string;
        order_type: string;
        customer_name: string;
        grand_total_minor: number;
        paid_minor: number;
        outstanding_minor: number;
        payment_status: string;
    }>;
    settlements: Array<{
        id: string;
        channel_name: string;
        platform_order_sn: string;
        settlement_date: string;
        gross_sales_minor: number;
        deductions_minor: number;
        net_payout_minor: number;
    }>;
    apArEntries: Array<{
        id: string;
        entry_type: string;
        counterparty_name: string;
        reference_code: string;
        total_amount_minor: number;
        remaining_minor: number;
        due_date: string;
        status: string;
    }>;
    recentJournals: Array<{
        id: string;
        entry_number: string;
        entry_date: string;
        description: string;
        source_type: string | null;
        lines: Array<{ account_code: string; account_name: string; debit_minor: number; credit_minor: number }>;
    }>;
    recentMovements: Array<{
        id: string;
        moved_at: string;
        sku: string;
        warehouse_name: string;
        movement_type: string;
        quantity_delta: number;
        balance_after: number;
        reference_code: string | null;
    }>;
}

type DeepDiveTab = 'finance' | 'inventory' | 'orders' | 'journals' | 'movements' | 'users';

const formatRupiah = (amount: number): string =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);

export default function AdminOrganizationReportShowPage({
    organization,
    financial,
    users,
    inventory,
    recentOrders,
    settlements,
    apArEntries,
    recentJournals,
    recentMovements,
}: AdminDeepDiveProps) {
    const [tab, setTab] = useState<DeepDiveTab>('finance');
    const [fromDate, setFromDate] = useState(financial.period.from);
    const [toDate, setToDate] = useState(financial.period.to);

    const applyPeriod = () => {
        router.get(
            `/admin/reports/organizations/${organization.id}`,
            { from: fromDate, to: toDate },
            { preserveScroll: true },
        );
    };

    const querySuffix = `?from=${encodeURIComponent(fromDate)}&to=${encodeURIComponent(toDate)}`;
    const pnl = financial.income_statement;
    const bs = financial.balance_sheet;
    const ch = financial.channel_breakdown;
    const cf = financial.cash_flow;

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Admin Platform', href: '/admin/reports' },
                { title: organization.name, href: `/admin/reports/organizations/${organization.id}` },
            ]}
        >
            <Head title={`Admin Deep-Dive: ${organization.name} — Fashion OS`} />

            <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
                <GlassCard className="p-5 sm:p-6" variant="elevated">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                            <div className="glass-pill mb-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
                                <ShieldCheck className="h-3.5 w-3.5" />
                                READ-ONLY FULL ACCOUNT DEEP-DIVE
                            </div>
                            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                                {organization.name}
                            </h1>
                            <p className="mt-1 text-xs text-slate-500">
                                Slug: <span className="font-mono">{organization.slug}</span> · Paket:{' '}
                                <strong className="uppercase">{organization.plan_code}</strong> ({organization.subscription_status}) ·
                                Terdaftar {organization.created_at}
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <Button size="sm" variant="outline" className="ios-press rounded-full" asChild>
                                <Link href={`/admin/reports${querySuffix}`}>
                                    <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
                                    Semua Akun
                                </Link>
                            </Button>
                            <a
                                href={`/admin/reports/organizations/${organization.id}/export.csv${querySuffix}`}
                                className="ios-press inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/15 px-3.5 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-500/25 dark:text-emerald-300"
                            >
                                <Download className="mr-1.5 h-3.5 w-3.5" />
                                Export CSV Akun
                            </a>
                        </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/60 pt-4 dark:border-slate-800">
                        <div className="inline-flex flex-wrap rounded-xl border border-slate-200/80 bg-white/60 p-1 text-xs font-semibold dark:border-slate-700/70 dark:bg-slate-900/60">
                            {(
                                [
                                    ['finance', 'Keuangan & Neraca'],
                                    ['inventory', `Stok SKU (${inventory.length})`],
                                    ['orders', `Order & Settlement (${recentOrders.length + settlements.length})`],
                                    ['journals', `Jurnal (${recentJournals.length})`],
                                    ['movements', `Mutasi & AP/AR (${recentMovements.length + apArEntries.length})`],
                                    ['users', `User (${users.length})`],
                                ] as const
                            ).map(([key, label]) => (
                                <button
                                    key={key}
                                    type="button"
                                    onClick={() => setTab(key)}
                                    className={`ios-press rounded-lg px-3 py-1.5 transition ${
                                        tab === key
                                            ? 'bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-900'
                                            : 'text-slate-600 dark:text-slate-300'
                                    }`}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>

                        <div className="flex items-center gap-2">
                            <Input
                                type="date"
                                value={fromDate}
                                onChange={(e) => setFromDate(e.target.value)}
                                className="h-8 w-36 rounded-xl bg-white/75 text-xs dark:bg-slate-900/70"
                            />
                            <Input
                                type="date"
                                value={toDate}
                                onChange={(e) => setToDate(e.target.value)}
                                className="h-8 w-36 rounded-xl bg-white/75 text-xs dark:bg-slate-900/70"
                            />
                            <Button type="button" size="sm" className="ios-press h-8 rounded-xl text-xs" onClick={applyPeriod}>
                                Filter
                            </Button>
                        </div>
                    </div>
                </GlassCard>

                {tab === 'finance' && (
                    <div className="grid gap-6 lg:grid-cols-2">
                        <GlassCard className="space-y-3 p-5">
                            <h2 className="text-sm font-semibold">Laba-Rugi &amp; Kanal Penjualan</h2>
                            <dl className="divide-y divide-slate-200/60 text-xs dark:divide-slate-800">
                                <div className="flex justify-between py-2">
                                    <dt>Omset Offline (POS + Grosir — {ch.offline_share_pct}%)</dt>
                                    <dd className="font-semibold tabular-nums">{formatRupiah(ch.total_offline_minor)}</dd>
                                </div>
                                <div className="flex justify-between py-2">
                                    <dt>Omset Online Marketplace ({ch.online_share_pct}%)</dt>
                                    <dd className="font-semibold tabular-nums">{formatRupiah(ch.online_marketplace_minor)}</dd>
                                </div>
                                <div className="flex justify-between py-2">
                                    <dt>Diskon &amp; Retur</dt>
                                    <dd className="tabular-nums text-rose-600">-{formatRupiah(pnl.contra_revenue_minor)}</dd>
                                </div>
                                <div className="flex justify-between py-2">
                                    <dt>HPP Pakaian Terjual</dt>
                                    <dd className="tabular-nums text-rose-600">-{formatRupiah(pnl.cogs_minor)}</dd>
                                </div>
                                <div className="flex justify-between py-2">
                                    <dt>Total Beban Operasional &amp; Platform</dt>
                                    <dd className="tabular-nums text-rose-600">-{formatRupiah(pnl.total_opex_minor)}</dd>
                                </div>
                                <div className="flex justify-between pt-2.5 text-sm font-bold">
                                    <dt>LABA BERSIH</dt>
                                    <dd className={pnl.net_profit_minor >= 0 ? 'text-emerald-600' : 'text-rose-600'}>
                                        {formatRupiah(pnl.net_profit_minor)}
                                    </dd>
                                </div>
                            </dl>
                        </GlassCard>

                        <GlassCard className="space-y-3 p-5">
                            <h2 className="text-sm font-semibold">Neraca Ringkas, Dompet &amp; Pajak UMKM</h2>
                            <dl className="divide-y divide-slate-200/60 text-xs dark:divide-slate-800">
                                <div className="flex justify-between py-2">
                                    <dt>Kas Laci (1110) / Bank (1120)</dt>
                                    <dd className="font-semibold tabular-nums">
                                        {formatRupiah(cf.cash_drawer_balance_minor)} / {formatRupiah(cf.bank_balance_minor)}
                                    </dd>
                                </div>
                                <div className="flex justify-between py-2">
                                    <dt>Escrow Marketplace (1131) &amp; Piutang Grosir (1132)</dt>
                                    <dd className="font-semibold tabular-nums">
                                        {formatRupiah(bs.escrow_receivable_minor)} / {formatRupiah(bs.wholesale_ar_minor)}
                                    </dd>
                                </div>
                                <div className="flex justify-between py-2">
                                    <dt>Aset Persediaan (Kain + WIP + Jadi)</dt>
                                    <dd className="font-semibold tabular-nums">{formatRupiah(bs.inventory_asset_minor)}</dd>
                                </div>
                                <div className="flex justify-between py-2">
                                    <dt>Total Aset / Total Kewajiban / Ekuitas</dt>
                                    <dd className="font-semibold tabular-nums">
                                        {formatRupiah(bs.total_assets_minor)} / {formatRupiah(bs.total_liabilities_minor)} /{' '}
                                        {formatRupiah(bs.owner_equity_minor)}
                                    </dd>
                                </div>
                                <div className="flex justify-between py-2">
                                    <dt>Est. PPh Final UMKM 0,5% ({financial.umkm_tax.year})</dt>
                                    <dd className="font-semibold tabular-nums">
                                        {formatRupiah(financial.umkm_tax.estimated_tax_minor)}
                                    </dd>
                                </div>
                            </dl>
                        </GlassCard>
                    </div>
                )}

                {tab === 'inventory' && (
                    <GlassCard className="overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead className="border-b border-slate-200/70 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900/50">
                                    <tr>
                                        <th className="px-4 py-3">SKU</th>
                                        <th className="px-4 py-3">Artikel / Varian</th>
                                        <th className="px-4 py-3">Gudang</th>
                                        <th className="px-4 py-3 text-right">Stok</th>
                                        <th className="px-4 py-3 text-right">HPP Avg</th>
                                        <th className="px-4 py-3 text-right">Nilai Aset</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200/50 dark:divide-slate-800">
                                    {inventory.map((row) => (
                                        <tr key={row.id}>
                                            <td className="px-4 py-2.5 font-mono font-semibold">{row.sku}</td>
                                            <td className="px-4 py-2.5">
                                                {row.style_name} · {row.color_name}/{row.size_code}
                                            </td>
                                            <td className="px-4 py-2.5">{row.warehouse_name}</td>
                                            <td className="px-4 py-2.5 text-right font-bold tabular-nums">{row.qty_on_hand} pcs</td>
                                            <td className="px-4 py-2.5 text-right tabular-nums">{formatRupiah(row.avg_unit_cost_minor)}</td>
                                            <td className="px-4 py-2.5 text-right font-semibold tabular-nums">
                                                {formatRupiah(row.asset_value_minor)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </GlassCard>
                )}

                {tab === 'orders' && (
                    <div className="grid gap-6 lg:grid-cols-2">
                        <GlassCard className="p-5">
                            <h2 className="mb-3 text-sm font-semibold">Transaksi POS &amp; Grosir ({recentOrders.length})</h2>
                            <div className="divide-y divide-slate-200/50 text-xs dark:divide-slate-800">
                                {recentOrders.map((o) => (
                                    <div key={o.id} className="flex justify-between py-2">
                                        <div>
                                            <div className="font-mono font-semibold">{o.order_number}</div>
                                            <div className="text-slate-500">
                                                {o.sold_at} · {o.customer_name} ({o.order_type})
                                            </div>
                                        </div>
                                        <div className="text-right tabular-nums">
                                            <div className="font-semibold">{formatRupiah(o.grand_total_minor)}</div>
                                            <div className="text-[11px] text-slate-500">Sisa: {formatRupiah(o.outstanding_minor)}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </GlassCard>

                        <GlassCard className="p-5">
                            <h2 className="mb-3 text-sm font-semibold">Rekonsiliasi Marketplace ({settlements.length})</h2>
                            <div className="divide-y divide-slate-200/50 text-xs dark:divide-slate-800">
                                {settlements.map((s) => (
                                    <div key={s.id} className="flex justify-between py-2">
                                        <div>
                                            <div className="font-mono font-semibold">{s.platform_order_sn}</div>
                                            <div className="text-slate-500">
                                                {s.settlement_date} · {s.channel_name}
                                            </div>
                                        </div>
                                        <div className="text-right tabular-nums">
                                            <div className="font-semibold text-emerald-700 dark:text-emerald-400">
                                                {formatRupiah(s.net_payout_minor)}
                                            </div>
                                            <div className="text-[11px] text-rose-600">Potongan: -{formatRupiah(s.deductions_minor)}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </GlassCard>
                    </div>
                )}

                {tab === 'journals' && (
                    <GlassCard className="space-y-3 p-5">
                        <h2 className="text-sm font-semibold">Jurnal Double-Entry ({recentJournals.length} Entri)</h2>
                        {recentJournals.map((j) => (
                            <div
                                key={j.id}
                                className="rounded-xl border border-slate-200/70 bg-white/60 p-3 text-xs dark:border-slate-800 dark:bg-slate-900/50"
                            >
                                <div className="mb-1.5 flex justify-between font-medium">
                                    <span className="font-mono">
                                        {j.entry_number} · {j.description}
                                    </span>
                                    <span className="text-slate-500">{j.entry_date}</span>
                                </div>
                                <table className="w-full text-left">
                                    <tbody>
                                        {j.lines.map((l, idx) => (
                                            <tr key={idx} className="border-t border-slate-200/50 dark:border-slate-800">
                                                <td className="py-1 font-mono text-slate-500">{l.account_code}</td>
                                                <td className="py-1">{l.account_name}</td>
                                                <td className="py-1 text-right tabular-nums">
                                                    {l.debit_minor > 0 ? formatRupiah(l.debit_minor) : '-'}
                                                </td>
                                                <td className="py-1 text-right tabular-nums">
                                                    {l.credit_minor > 0 ? formatRupiah(l.credit_minor) : '-'}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ))}
                    </GlassCard>
                )}

                {tab === 'movements' && (
                    <div className="grid gap-6 lg:grid-cols-2">
                        <GlassCard className="p-5">
                            <h2 className="mb-3 text-sm font-semibold">Mutasi Stok Terakhir ({recentMovements.length})</h2>
                            <div className="divide-y divide-slate-200/50 text-xs dark:divide-slate-800">
                                {recentMovements.map((m) => (
                                    <div key={m.id} className="flex justify-between py-2">
                                        <div>
                                            <div className="font-mono font-semibold">{m.sku}</div>
                                            <div className="text-slate-500">
                                                {m.moved_at} · {m.warehouse_name} · {m.movement_type}
                                            </div>
                                        </div>
                                        <div className="text-right tabular-nums">
                                            <span className={m.quantity_delta >= 0 ? 'font-bold text-emerald-600' : 'font-bold text-rose-600'}>
                                                {m.quantity_delta > 0 ? `+${m.quantity_delta}` : m.quantity_delta}
                                            </span>
                                            <div className="text-[11px] text-slate-500">Saldo: {m.balance_after}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </GlassCard>

                        <GlassCard className="p-5">
                            <h2 className="mb-3 text-sm font-semibold">Hutang AP &amp; Piutang AR ({apArEntries.length})</h2>
                            <div className="divide-y divide-slate-200/50 text-xs dark:divide-slate-800">
                                {apArEntries.map((e) => (
                                    <div key={e.id} className="flex justify-between py-2">
                                        <div>
                                            <div className="font-semibold">{e.counterparty_name}</div>
                                            <div className="text-slate-500">
                                                {e.entry_type === 'payable_ap' ? 'HUTANG AP' : 'PIUTANG AR'} · {e.reference_code} · JT {e.due_date}
                                            </div>
                                        </div>
                                        <div className="text-right tabular-nums">
                                            <div className="font-semibold">Sisa: {formatRupiah(e.remaining_minor)}</div>
                                            <div className="text-[11px] uppercase text-slate-500">{e.status}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </GlassCard>
                    </div>
                )}

                {tab === 'users' && (
                    <GlassCard className="overflow-hidden">
                        <table className="w-full text-left text-xs">
                            <thead className="border-b border-slate-200/70 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900/50">
                                <tr>
                                    <th className="px-4 py-3">Nama</th>
                                    <th className="px-4 py-3">Email</th>
                                    <th className="px-4 py-3">Role</th>
                                    <th className="px-4 py-3">Terdaftar</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200/50 dark:divide-slate-800">
                                {users.map((u) => (
                                    <tr key={u.id}>
                                        <td className="px-4 py-2.5 font-semibold">{u.name}</td>
                                        <td className="px-4 py-2.5 font-mono">{u.email}</td>
                                        <td className="px-4 py-2.5">
                                            {u.roles.map((r) => (
                                                <span
                                                    key={r}
                                                    className="mr-1 rounded-full bg-slate-900/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase dark:bg-white/10"
                                                >
                                                    {r}
                                                </span>
                                            ))}
                                        </td>
                                        <td className="px-4 py-2.5 text-slate-500">{u.created_at}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </GlassCard>
                )}
            </div>
        </AppLayout>
    );
}
