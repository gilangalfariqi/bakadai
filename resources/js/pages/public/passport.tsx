import { GlassCard } from '@/components/glass-card';
import LiquidBackdrop from '@/components/liquid-backdrop';
import { Head } from '@inertiajs/react';
import { CheckCircle2, ShieldCheck, Sparkles } from 'lucide-react';

interface PassportProps {
    brand_name: string;
    authenticity_hash: string;
    sku: string;
    style_name: string;
    style_code: string;
    category: string;
    color_name: string;
    hex_code: string;
    size_code: string;
    retail_price_minor: number;
    care_guide: string[];
}

const formatRupiah = (amount: number): string =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);

export default function PublicGarmentPassportPage(props: PassportProps) {
    return (
        <div className="fos-liquid-shell relative flex min-h-[100dvh] items-center justify-center p-4 sm:p-6">
            <Head title={`Digital Garment Passport — ${props.style_name}`} />
            <LiquidBackdrop variant="auth" />

            <main className="w-full max-w-md">
                <GlassCard className="space-y-5 p-6 sm:p-7">
                    <div className="flex items-start justify-between gap-3 border-b border-cyan-900/10 pb-4 dark:border-cyan-300/15">
                        <div>
                            <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-cyan-800/80 dark:text-cyan-300/80">
                                Digital Garment Passport
                            </div>
                            <h1 className="mt-0.5 text-lg font-bold text-slate-950 dark:text-slate-50">{props.brand_name}</h1>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                            <ShieldCheck className="h-3.5 w-3.5" />
                            Verified Authentic
                        </span>
                    </div>

                    <div className="space-y-2">
                        <div className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                            {props.style_code} · SKU {props.sku}
                        </div>
                        <h2 className="text-2xl font-extrabold tracking-tight text-slate-950 dark:text-slate-50">{props.style_name}</h2>
                        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                            <span className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-semibold text-slate-800 dark:text-slate-100">
                                <span
                                    className="h-3 w-3 rounded-full border border-slate-300 shadow-inner"
                                    style={{ backgroundColor: props.hex_code }}
                                />
                                {props.color_name}
                            </span>
                            <span className="glass-pill rounded-full px-3 py-1 font-bold text-cyan-900 dark:text-cyan-200">
                                Size {props.size_code}
                            </span>
                            <span className="glass-pill rounded-full px-3 py-1 font-medium text-slate-600 dark:text-slate-300">
                                {props.category}
                            </span>
                        </div>
                        {props.retail_price_minor > 0 && (
                            <div className="pt-2 text-base font-bold tabular-nums text-cyan-900 dark:text-cyan-200">
                                Harga Resmi: {formatRupiah(props.retail_price_minor)}
                            </div>
                        )}
                    </div>

                    <section className="space-y-2.5 rounded-2xl border border-white/70 bg-white/55 p-4 dark:border-cyan-300/15 dark:bg-slate-900/45">
                        <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-900 dark:text-cyan-200">
                            <Sparkles className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                            Smart Care Guide (Panduan Perawatan)
                        </h3>
                        <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-200">
                            {props.care_guide.map((step, idx) => (
                                <li key={idx} className="flex items-start gap-2">
                                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                                    <span>{step}</span>
                                </li>
                            ))}
                        </ul>
                    </section>

                    <footer className="border-t border-cyan-900/10 pt-3 font-mono text-[10px] break-all text-slate-500 dark:border-cyan-300/15 dark:text-slate-400">
                        SHA-256 Authenticity Hash: {props.authenticity_hash}
                    </footer>
                </GlassCard>
            </main>
        </div>
    );
}
