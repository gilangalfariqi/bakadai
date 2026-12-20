import { GlassCard } from '@/components/glass-card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { AlertOctagon, Calculator, CheckCircle2, Sparkles } from 'lucide-react';
import { useState } from 'react';

type SimulatorStyle = {
    id: string;
    style_code: string;
    name: string;
    retail_price_minor: number;
    wholesale_price_minor: number;
    base_cost_minor: number | null;
};

type SimulatorChannel = {
    id: string;
    code: string;
    name: string;
    admin_fee_pct: number;
};

interface MarginSimulatorProps {
    styles: SimulatorStyle[];
    channels: SimulatorChannel[];
    canViewCogs: boolean;
}

const formatRupiah = (amount: number): string =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);

export default function MarginSimulatorPage({ styles, channels, canViewCogs }: MarginSimulatorProps) {
    const initialStyle = styles[0] ?? null;
    const initialChannel = channels[0] ?? null;

    const [selectedStyleId, setSelectedStyleId] = useState<string>(initialStyle?.id ?? '');
    const [selectedChannelId, setSelectedChannelId] = useState<string>(initialChannel?.id ?? '');
    const [listPrice, setListPrice] = useState<number>(initialStyle?.retail_price_minor ?? 0);
    const [discountPct, setDiscountPct] = useState<number>(0);
    const [voucher, setVoucher] = useState<number>(0);
    const [cogs, setCogs] = useState<number>(initialStyle?.base_cost_minor ?? 0);
    const [packing, setPacking] = useState<number>(0);
    const [adminPct, setAdminPct] = useState<number>(initialChannel?.admin_fee_pct ?? 0);
    const [affiliatePct, setAffiliatePct] = useState<number>(0);
    const [adsPct, setAdsPct] = useState<number>(0);

    const handleSelectStyle = (styleId: string) => {
        setSelectedStyleId(styleId);
        const found = styles.find((s) => s.id === styleId);
        if (!found) return;
        setListPrice(found.retail_price_minor);
        if (canViewCogs && found.base_cost_minor !== null) {
            setCogs(found.base_cost_minor);
        }
    };

    const handleSelectChannel = (channelId: string) => {
        setSelectedChannelId(channelId);
        const found = channels.find((c) => c.id === channelId);
        if (!found) return;
        setAdminPct(found.admin_fee_pct);
    };

    const discountedPrice = Math.max(0, Math.round(listPrice * (1 - discountPct / 100)) - voucher);
    const totalVarRate = Math.max(0, (adminPct + affiliatePct + adsPct) / 100);
    const variableFees = Math.round(discountedPrice * totalVarRate);
    const netProfit = discountedPrice - variableFees - cogs - packing;
    const marginPct = discountedPrice > 0 ? ((netProfit / discountedPrice) * 100).toFixed(1) : '0.0';
    const breakEvenPrice =
        cogs + packing + voucher > 0
            ? Math.ceil((cogs + packing + voucher) / Math.max(0.01, 1 - totalVarRate))
            : 0;
    const isBoncos = listPrice > 0 && netProfit <= 0;

    return (
        <AppLayout breadcrumbs={[{ title: 'Simulator Anti-Boncos', href: '/dashboard/tools/margin-simulator' }]}>
            <Head title="Simulator Harga Jual & Promo Anti-Boncos — Fashion OS" />

            <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
                <GlassCard className="p-5 sm:p-6" variant="elevated">
                    <div className="glass-pill mb-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                        <Sparkles className="h-3.5 w-3.5" />
                        Terhubung Langsung ke Katalog & Channel Toko
                    </div>
                    <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                        <Calculator className="h-6 w-6 text-emerald-600" />
                        Simulator Harga Jual, Diskon & Affiliate Anti-Boncos
                    </h1>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                        Pilih artikel dari database dan channel jualan Anda untuk menguji promo 9.9 / 11.11 / Payday Sale sebelum tayang.
                    </p>
                </GlassCard>

                <div className="grid gap-6 md:grid-cols-2">
                    <GlassCard className="space-y-4 p-5">
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                                <Label htmlFor="sim_style">Pilih Artikel Database</Label>
                                <select
                                    id="sim_style"
                                    value={selectedStyleId}
                                    onChange={(e) => handleSelectStyle(e.target.value)}
                                    className="mt-1 w-full rounded-xl border border-slate-300/80 bg-white/75 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900/70"
                                >
                                    <option value="">-- Input Manual --</option>
                                    {styles.map((s) => (
                                        <option key={s.id} value={s.id}>
                                            {s.style_code} · {s.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <Label htmlFor="sim_channel">Channel Penjualan</Label>
                                <select
                                    id="sim_channel"
                                    value={selectedChannelId}
                                    onChange={(e) => handleSelectChannel(e.target.value)}
                                    className="mt-1 w-full rounded-xl border border-slate-300/80 bg-white/75 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900/70"
                                >
                                    <option value="">-- Tarif Manual --</option>
                                    {channels.map((c) => (
                                        <option key={c.id} value={c.id}>
                                            {c.name} ({c.admin_fee_pct}%)
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <Label htmlFor="sim_list">Harga Tayang (Rp)</Label>
                                <Input
                                    id="sim_list"
                                    type="number"
                                    min={0}
                                    value={listPrice}
                                    onChange={(e) => setListPrice(Math.max(0, Number(e.target.value)))}
                                    className="mt-1 rounded-xl bg-white/75 tabular-nums dark:bg-slate-900/70"
                                />
                            </div>
                            <div>
                                <Label htmlFor="sim_disc">Diskon Coret (%)</Label>
                                <Input
                                    id="sim_disc"
                                    type="number"
                                    min={0}
                                    max={99}
                                    value={discountPct}
                                    onChange={(e) => setDiscountPct(Math.max(0, Number(e.target.value)))}
                                    className="mt-1 rounded-xl bg-white/75 tabular-nums dark:bg-slate-900/70"
                                />
                            </div>
                            <div>
                                <Label htmlFor="sim_voucher">Voucher Toko (Rp)</Label>
                                <Input
                                    id="sim_voucher"
                                    type="number"
                                    min={0}
                                    value={voucher}
                                    onChange={(e) => setVoucher(Math.max(0, Number(e.target.value)))}
                                    className="mt-1 rounded-xl bg-white/75 tabular-nums dark:bg-slate-900/70"
                                />
                            </div>
                            <div>
                                <Label htmlFor="sim_cogs">HPP Baju (Rp)</Label>
                                <Input
                                    id="sim_cogs"
                                    type="number"
                                    min={0}
                                    value={cogs}
                                    onChange={(e) => setCogs(Math.max(0, Number(e.target.value)))}
                                    className="mt-1 rounded-xl bg-white/75 tabular-nums dark:bg-slate-900/70"
                                />
                            </div>
                            <div>
                                <Label htmlFor="sim_packing">Biaya Packing (Rp)</Label>
                                <Input
                                    id="sim_packing"
                                    type="number"
                                    min={0}
                                    value={packing}
                                    onChange={(e) => setPacking(Math.max(0, Number(e.target.value)))}
                                    className="mt-1 rounded-xl bg-white/75 tabular-nums dark:bg-slate-900/70"
                                />
                            </div>
                            <div>
                                <Label htmlFor="sim_admin">Admin Platform (%)</Label>
                                <Input
                                    id="sim_admin"
                                    type="number"
                                    step="0.1"
                                    min={0}
                                    value={adminPct}
                                    onChange={(e) => setAdminPct(Math.max(0, Number(e.target.value)))}
                                    className="mt-1 rounded-xl bg-white/75 tabular-nums dark:bg-slate-900/70"
                                />
                            </div>
                            <div>
                                <Label htmlFor="sim_aff">Komisi Affiliate (%)</Label>
                                <Input
                                    id="sim_aff"
                                    type="number"
                                    step="0.1"
                                    min={0}
                                    value={affiliatePct}
                                    onChange={(e) => setAffiliatePct(Math.max(0, Number(e.target.value)))}
                                    className="mt-1 rounded-xl bg-white/75 tabular-nums dark:bg-slate-900/70"
                                />
                            </div>
                            <div>
                                <Label htmlFor="sim_ads">Alokasi Iklan Ads (%)</Label>
                                <Input
                                    id="sim_ads"
                                    type="number"
                                    step="0.1"
                                    min={0}
                                    value={adsPct}
                                    onChange={(e) => setAdsPct(Math.max(0, Number(e.target.value)))}
                                    className="mt-1 rounded-xl bg-white/75 tabular-nums dark:bg-slate-900/70"
                                />
                            </div>
                        </div>
                    </GlassCard>

                    <GlassCard
                        variant="elevated"
                        className={`flex flex-col justify-between p-6 ${
                            isBoncos
                                ? 'border-rose-400/50 bg-rose-50/75 text-rose-950 dark:border-rose-500/40 dark:bg-rose-950/40 dark:text-rose-100'
                                : 'border-emerald-400/50 bg-emerald-50/75 text-emerald-950 dark:border-emerald-500/40 dark:bg-emerald-950/40 dark:text-emerald-100'
                        }`}
                    >
                        <div className="space-y-2">
                            <div className="flex items-center gap-2 text-sm font-bold">
                                {isBoncos ? (
                                    <>
                                        <AlertOctagon className="h-5 w-5 text-rose-600" />
                                        PROMO BONCOS — RUGI PER PCS!
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                                        MARGIN AMAN & PROFITABLE
                                    </>
                                )}
                            </div>
                            <div className="text-3xl font-bold tabular-nums">
                                {formatRupiah(netProfit)}{' '}
                                <span className="text-sm font-medium">/ pcs ({marginPct}%)</span>
                            </div>
                        </div>

                        <dl className="mt-5 space-y-2 border-t border-current/15 pt-4 text-xs">
                            <div className="flex justify-between">
                                <dt>Harga Setelah Diskon & Voucher</dt>
                                <dd className="font-semibold tabular-nums">{formatRupiah(discountedPrice)}</dd>
                            </div>
                            <div className="flex justify-between">
                                <dt>Total Potongan Variabel (Admin + Aff + Ads)</dt>
                                <dd className="font-semibold tabular-nums">-{formatRupiah(variableFees)}</dd>
                            </div>
                            <div className="flex justify-between">
                                <dt>HPP + Packing</dt>
                                <dd className="font-semibold tabular-nums">-{formatRupiah(cogs + packing)}</dd>
                            </div>
                            <div className="flex justify-between border-t border-current/15 pt-2.5 text-sm font-bold">
                                <dt>Harga Jual Minimum Impas (Break-Even)</dt>
                                <dd className="tabular-nums">{formatRupiah(breakEvenPrice)}</dd>
                            </div>
                        </dl>
                    </GlassCard>
                </div>
            </div>
        </AppLayout>
    );
}
