import { GlassCard } from '@/components/glass-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Download, UploadCloud } from 'lucide-react';
import { FormEventHandler } from 'react';

type ChannelOption = { id: string; channel_type: string; account_name: string; default_admin_fee_bps: number };
type SettlementRow = {
    id: string;
    channel_name: string;
    platform_order_sn: string;
    settlement_date: string;
    gross_sales_minor: number;
    seller_voucher_minor: number;
    platform_admin_fee_minor: number;
    affiliate_commission_minor: number;
    shipping_diff_minor: number;
    net_payout_minor: number;
    status: string;
};

interface SettlementsProps {
    channels: ChannelOption[];
    settlements: SettlementRow[];
}

const formatRupiah = (amount: number): string =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);

export default function MarketplaceSettlementsPage({ channels, settlements }: SettlementsProps) {
    const form = useForm({
        sales_channel_id: channels[0]?.id ?? '',
        platform_order_sn: '',
        settlement_date: new Date().toISOString().slice(0, 10),
        gross_sales_minor: 0,
        seller_voucher_minor: 0,
        platform_admin_fee_minor: 0,
        affiliate_commission_minor: 0,
        shipping_diff_minor: 0,
    });

    const csvForm = useForm<{ sales_channel_id: string; csv_file: File | null }>({
        sales_channel_id: channels[0]?.id ?? '',
        csv_file: null,
    });

    const netPreview =
        form.data.gross_sales_minor -
        form.data.seller_voucher_minor -
        form.data.platform_admin_fee_minor -
        form.data.affiliate_commission_minor -
        form.data.shipping_diff_minor;

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        form.post('/dashboard/bookkeeping/settlements', {
            onSuccess: () => form.reset('platform_order_sn'),
        });
    };

    const submitCsv: FormEventHandler = (e) => {
        e.preventDefault();
        if (!csvForm.data.csv_file) return;
        csvForm.post('/dashboard/bookkeeping/settlements/import', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => csvForm.reset('csv_file'),
        });
    };

    const downloadCsvTemplate = () => {
        const csv = [
            'platform_order_sn,settlement_date,gross_sales_minor,seller_voucher_minor,platform_admin_fee_minor,affiliate_commission_minor,shipping_diff_minor',
            `SHP-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-001,${new Date().toISOString().slice(0, 10)},250000,10000,20000,12500,0`,
        ].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'template-rekonsiliasi-marketplace.csv';
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Rekonsiliasi Marketplace', href: '/dashboard/bookkeeping/settlements' }]}>
            <Head title="Rekonsiliasi Pencairan Marketplace — Fashion OS" />

            <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
                <GlassCard className="p-5 sm:p-6" variant="elevated">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                                Rekonsiliasi Pencairan Marketplace &amp; Potongan Admin/Affiliate
                            </h1>
                            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                                Dilindungi anti-double counting berbasis `platform_order_sn` per akun toko. Mendukung input satuan maupun import CSV massal.
                            </p>
                        </div>
                        <Button size="sm" variant="outline" className="ios-press rounded-full" asChild>
                            <Link href="/dashboard/bookkeeping">
                                <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
                                Kembali ke Pembukuan
                            </Link>
                        </Button>
                    </div>
                </GlassCard>

                {/* Import CSV Massal untuk Seller Online */}
                <GlassCard className="p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                                <UploadCloud className="h-4 w-4 text-emerald-600" />
                                Import Massal Pencairan Marketplace (CSV)
                            </h2>
                            <p className="text-xs text-slate-500">
                                Unggah file CSV dari Shopee / TikTok Shop / Tokopedia. Order SN duplikat otomatis dilewati.
                            </p>
                        </div>
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="ios-press rounded-xl text-xs"
                            onClick={downloadCsvTemplate}
                        >
                            <Download className="mr-1.5 h-3.5 w-3.5" />
                            Unduh Template CSV
                        </Button>
                    </div>

                    <form onSubmit={submitCsv} className="mt-4 grid gap-3 sm:grid-cols-3">
                        <div>
                            <Label htmlFor="csv_channel">Akun Toko Marketplace</Label>
                            <select
                                id="csv_channel"
                                value={csvForm.data.sales_channel_id}
                                onChange={(e) => csvForm.setData('sales_channel_id', e.target.value)}
                                className="mt-1 w-full rounded-xl border border-slate-300/80 bg-white/75 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900/70"
                            >
                                {channels.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.account_name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <Label htmlFor="csv_file">File CSV Pencairan</Label>
                            <Input
                                id="csv_file"
                                type="file"
                                accept=".csv,.txt"
                                onChange={(e) => csvForm.setData('csv_file', e.target.files?.[0] ?? null)}
                                className="mt-1 rounded-xl bg-white/75 dark:bg-slate-900/70"
                                required
                            />
                            {csvForm.errors.csv_file && (
                                <p className="mt-1 text-xs text-rose-600">{csvForm.errors.csv_file}</p>
                            )}
                        </div>
                        <div className="flex items-end">
                            <Button
                                type="submit"
                                className="ios-press w-full rounded-xl"
                                disabled={csvForm.processing || !csvForm.data.csv_file}
                            >
                                Import &amp; Auto-Jurnal CSV
                            </Button>
                        </div>
                    </form>
                </GlassCard>

                {/* Input Satuan */}
                <GlassCard className="p-5">
                    <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
                        Input Satuan Rekonsiliasi Pencairan
                    </h2>
                    <form onSubmit={submit} className="grid gap-3 sm:grid-cols-4">
                        <div>
                            <Label htmlFor="sales_channel_id">Akun Toko Marketplace</Label>
                            <select
                                id="sales_channel_id"
                                value={form.data.sales_channel_id}
                                onChange={(e) => form.setData('sales_channel_id', e.target.value)}
                                className="mt-1 w-full rounded-xl border border-slate-300/80 bg-white/75 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900/70"
                            >
                                {channels.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.account_name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <Label htmlFor="platform_order_sn">Order SN</Label>
                            <Input
                                id="platform_order_sn"
                                value={form.data.platform_order_sn}
                                onChange={(e) => form.setData('platform_order_sn', e.target.value)}
                                placeholder="261215SHP001"
                                className="mt-1 rounded-xl bg-white/75 dark:bg-slate-900/70"
                                required
                            />
                        </div>
                        <div>
                            <Label htmlFor="settlement_date">Tanggal Cair</Label>
                            <Input
                                id="settlement_date"
                                type="date"
                                value={form.data.settlement_date}
                                onChange={(e) => form.setData('settlement_date', e.target.value)}
                                className="mt-1 rounded-xl bg-white/75 dark:bg-slate-900/70"
                                required
                            />
                        </div>
                        <div>
                            <Label htmlFor="gross_sales_minor">Omset Bruto (Rp)</Label>
                            <Input
                                id="gross_sales_minor"
                                type="number"
                                min={1}
                                value={form.data.gross_sales_minor}
                                onChange={(e) => form.setData('gross_sales_minor', Number(e.target.value))}
                                className="mt-1 rounded-xl bg-white/75 tabular-nums dark:bg-slate-900/70"
                                required
                            />
                        </div>

                        <div>
                            <Label htmlFor="seller_voucher_minor">Voucher Toko (Rp)</Label>
                            <Input
                                id="seller_voucher_minor"
                                type="number"
                                min={0}
                                value={form.data.seller_voucher_minor}
                                onChange={(e) => form.setData('seller_voucher_minor', Number(e.target.value))}
                                className="mt-1 rounded-xl bg-white/75 tabular-nums dark:bg-slate-900/70"
                            />
                        </div>
                        <div>
                            <Label htmlFor="platform_admin_fee_minor">Biaya Admin Platform (Rp)</Label>
                            <Input
                                id="platform_admin_fee_minor"
                                type="number"
                                min={0}
                                value={form.data.platform_admin_fee_minor}
                                onChange={(e) => form.setData('platform_admin_fee_minor', Number(e.target.value))}
                                className="mt-1 rounded-xl bg-white/75 tabular-nums dark:bg-slate-900/70"
                            />
                        </div>
                        <div>
                            <Label htmlFor="affiliate_commission_minor">Komisi Affiliate (Rp)</Label>
                            <Input
                                id="affiliate_commission_minor"
                                type="number"
                                min={0}
                                value={form.data.affiliate_commission_minor}
                                onChange={(e) => form.setData('affiliate_commission_minor', Number(e.target.value))}
                                className="mt-1 rounded-xl bg-white/75 tabular-nums dark:bg-slate-900/70"
                            />
                        </div>
                        <div>
                            <Label htmlFor="shipping_diff_minor">Selisih Ongkir / RTS (Rp)</Label>
                            <Input
                                id="shipping_diff_minor"
                                type="number"
                                min={0}
                                value={form.data.shipping_diff_minor}
                                onChange={(e) => form.setData('shipping_diff_minor', Number(e.target.value))}
                                className="mt-1 rounded-xl bg-white/75 tabular-nums dark:bg-slate-900/70"
                            />
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 sm:col-span-4">
                            <div className="text-sm">
                                Dana Bersih Masuk Bank:{' '}
                                <strong className="tabular-nums text-emerald-700 dark:text-emerald-400">
                                    {formatRupiah(netPreview)}
                                </strong>
                            </div>
                            <Button type="submit" className="ios-press rounded-xl" disabled={form.processing}>
                                Rekonsiliasi &amp; Auto-Jurnal
                            </Button>
                        </div>
                        {form.errors.platform_order_sn && (
                            <p className="text-xs text-rose-600 sm:col-span-4">{form.errors.platform_order_sn}</p>
                        )}
                    </form>
                </GlassCard>

                <GlassCard className="overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="border-b border-slate-200/70 bg-slate-50/70 text-slate-600 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-300">
                                <tr>
                                    <th className="px-4 py-3">Tanggal</th>
                                    <th className="px-4 py-3">Kanal</th>
                                    <th className="px-4 py-3">Order SN</th>
                                    <th className="px-4 py-3 text-right">Omset Bruto</th>
                                    <th className="px-4 py-3 text-right">Potongan Total</th>
                                    <th className="px-4 py-3 text-right">Dana Cair Bank</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200/50 dark:divide-slate-800">
                                {settlements.map((s) => {
                                    const deductions =
                                        s.seller_voucher_minor +
                                        s.platform_admin_fee_minor +
                                        s.affiliate_commission_minor +
                                        s.shipping_diff_minor;
                                    return (
                                        <tr
                                            key={s.id}
                                            className="transition-colors hover:bg-white/60 dark:hover:bg-slate-800/40"
                                        >
                                            <td className="px-4 py-3 font-mono">{s.settlement_date}</td>
                                            <td className="px-4 py-3">{s.channel_name}</td>
                                            <td className="px-4 py-3 font-mono font-semibold">{s.platform_order_sn}</td>
                                            <td className="px-4 py-3 text-right tabular-nums">
                                                {formatRupiah(s.gross_sales_minor)}
                                            </td>
                                            <td className="px-4 py-3 text-right tabular-nums text-rose-600">
                                                -{formatRupiah(deductions)}
                                            </td>
                                            <td className="px-4 py-3 text-right font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                                                {formatRupiah(s.net_payout_minor)}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </GlassCard>
            </div>
        </AppLayout>
    );
}
