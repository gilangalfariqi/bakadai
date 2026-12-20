import { GlassCard } from '@/components/glass-card';
import LiquidBackdrop from '@/components/liquid-backdrop';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Head, router } from '@inertiajs/react';
import { Lock, Store, Unlock } from 'lucide-react';
import { FormEventHandler, useState } from 'react';

interface PrivateCatalogProps {
    store_name: string;
    slug: string;
    is_verified_wholesaler: boolean;
    customer_name: string | null;
    styles: Array<{
        id: string;
        style_code: string;
        name: string;
        category: string;
        colorways: string[];
        sizes: string[];
        wholesale_price_minor: number | null;
    }>;
}

const formatRupiah = (amount: number): string =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);

export default function PrivateWholesaleCatalogPage({
    store_name,
    slug,
    is_verified_wholesaler,
    customer_name,
    styles,
}: PrivateCatalogProps) {
    const [phone, setPhone] = useState('');

    const verifyPhone: FormEventHandler = (e) => {
        e.preventDefault();
        router.get(`/catalog/wholesale/${slug}`, { phone });
    };

    return (
        <div className="fos-liquid-shell relative min-h-[100dvh] p-4 sm:p-6">
            <Head title={`Katalog Grosir — ${store_name}`} />
            <LiquidBackdrop variant="app" />

            <div className="mx-auto max-w-5xl space-y-6">
                <GlassCard className="p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="space-y-1">
                            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-800 dark:text-cyan-300">
                                <Store className="h-3.5 w-3.5" />
                                Katalog Grosir Privat (Seri / Kodi)
                            </div>
                            <h1 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-slate-50">{store_name}</h1>
                            <p className="text-xs text-slate-600 sm:text-sm dark:text-slate-300">
                                {is_verified_wholesaler
                                    ? `Selamat datang, ${customer_name}. Harga grosir Seri/Kodi telah terbuka.`
                                    : 'Masukkan nomor WhatsApp langganan terdaftar untuk membuka harga grosir Seri/Kodi.'}
                            </p>
                        </div>

                        {!is_verified_wholesaler ? (
                            <form onSubmit={verifyPhone} className="flex flex-wrap items-center gap-2">
                                <Input
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    placeholder="0812xxxxxxxx"
                                    className="w-44 rounded-full bg-white/80 px-4 dark:bg-slate-900/60"
                                    required
                                />
                                <Button
                                    type="submit"
                                    size="sm"
                                    className="ios-press rounded-full bg-gradient-to-r from-cyan-700 to-teal-600 px-4 font-semibold text-white shadow-md hover:brightness-110 dark:from-cyan-500 dark:to-teal-400 dark:text-slate-950"
                                >
                                    <Lock className="mr-1.5 h-3.5 w-3.5" />
                                    Buka Harga Grosir
                                </Button>
                            </form>
                        ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3.5 py-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                                <Unlock className="h-3.5 w-3.5" />
                                Langganan Terverifikasi
                            </span>
                        )}
                    </div>
                </GlassCard>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {styles.map((s) => (
                        <GlassCard key={s.id} interactive className="flex flex-col justify-between">
                            <div>
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-mono text-[11px] font-semibold text-cyan-800 dark:text-cyan-300">{s.style_code}</span>
                                    <span className="glass-pill rounded-full px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:text-slate-300">
                                        {s.category}
                                    </span>
                                </div>
                                <h2 className="mt-1.5 text-base font-bold text-slate-950 dark:text-slate-50">{s.name}</h2>
                                <div className="mt-2 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                                    <div>
                                        <strong className="text-slate-700 dark:text-slate-200">Warna:</strong> {s.colorways.join(', ') || '-'}
                                    </div>
                                    <div>
                                        <strong className="text-slate-700 dark:text-slate-200">Size:</strong> {s.sizes.join(', ') || '-'}
                                    </div>
                                </div>
                            </div>

                            <div className="mt-4 border-t border-cyan-900/10 pt-3 text-sm font-bold tabular-nums dark:border-cyan-300/15">
                                {s.wholesale_price_minor !== null ? (
                                    <span className="text-emerald-700 dark:text-emerald-300">
                                        {formatRupiah(s.wholesale_price_minor)} <span className="text-xs font-normal">/ pcs (Grosir)</span>
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
                                        <Lock className="h-3 w-3" />
                                        Harga Grosir Terkunci (Khusus Langganan)
                                    </span>
                                )}
                            </div>
                        </GlassCard>
                    ))}
                </div>
            </div>
        </div>
    );
}
