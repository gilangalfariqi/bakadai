import AppearanceToggleDropdown from '@/components/appearance-dropdown';
import { GlassCard } from '@/components/glass-card';
import LiquidBackdrop from '@/components/liquid-backdrop';
import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowDownLeft,
    ArrowRight,
    ArrowUpRight,
    BookOpen,
    Calculator,
    CheckCircle2,
    Factory,
    Grid3X3,
    Landmark,
    PackageCheck,
    PiggyBank,
    QrCode,
    ShieldCheck,
    Sparkles,
    Store,
    TrendingUp,
} from 'lucide-react';
import { useState } from 'react';

type PreviewMode = 'marketplace' | 'wholesale' | 'cmt';

interface PlatformStats {
    store_name: string | null;
    catalog: { styles_count: number; variants_count: number; ready_pcs: number };
    marketplace: { gross_sales_minor: number; platform_fees_minor: number; net_profit_minor: number; settlements_count: number };
    wholesale: { orders_count: number; kasbon_outstanding_minor: number; sinking_fund_minor: number };
    cmt: { active_spk_count: number; completed_spk_count: number; avg_unit_cogs_minor: number };
}

const formatCompactRupiah = (amount: number): string => {
    const abs = Math.abs(amount);
    const sign = amount < 0 ? '-' : '';
    if (abs >= 1_000_000) {
        return `${sign}Rp ${(abs / 1_000_000).toFixed(1).replace('.', ',')} jt`;
    }
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);
};

function buildModePreviews(stats: PlatformStats): Record<
    PreviewMode,
    {
        badge: string;
        headline: string;
        summary: string;
        metrics: Array<{ label: string; value: string; tone: string }>;
        highlights: string[];
    }
> {
    return {
        marketplace: {
            badge: 'Shopee · TikTok Shop · Tokopedia',
            headline: 'Tahu Untung Bersih Asli Setelah Potongan Platform',
            summary: 'Import katalog Excel 1-klik, lacak dana escrow yang belum cair, potong biaya admin & komisi affiliate otomatis, plus brankas bukti resi retur COD.',
            metrics: [
                { label: 'Omset Bulan Ini', value: formatCompactRupiah(stats.marketplace.gross_sales_minor), tone: 'text-slate-900 dark:text-slate-50' },
                { label: 'Potongan Platform', value: formatCompactRupiah(-stats.marketplace.platform_fees_minor), tone: 'text-rose-600 dark:text-rose-400' },
                { label: 'Laba Bersih Asli', value: formatCompactRupiah(stats.marketplace.net_profit_minor), tone: 'text-emerald-700 dark:text-emerald-300' },
            ],
            highlights: [
                `${stats.marketplace.settlements_count} Rekonsiliasi Settlement Tercatat di DB`,
                'Brankas Scan Resi & Bukti Unboxing Retur COD',
                'Simulator Harga Jual & Promo Tanggal Kembar Anti-Boncos',
            ],
        },
        wholesale: {
            badge: 'Tanah Abang · ITC · Pasar Baru · Klewer',
            headline: 'Kasir Grosir Seri/Kodi, Kasbon Tempo & Label Karung',
            summary: 'Jual Ecer, Seri, Lusin, hingga Kodi dengan proteksi Floor Price + PIN Owner, pantau limit kasbon langganan, dan cetak label karung kargo Koli 1/3.',
            metrics: [
                { label: 'Total Nota Tercatat', value: `${stats.wholesale.orders_count} Nota`, tone: 'text-slate-900 dark:text-slate-50' },
                { label: 'Kasbon Aktif (FIFO)', value: formatCompactRupiah(stats.wholesale.kasbon_outstanding_minor), tone: 'text-amber-700 dark:text-amber-300' },
                { label: 'Wajib Restock', value: formatCompactRupiah(stats.wholesale.sinking_fund_minor), tone: 'text-cyan-800 dark:text-cyan-300' },
            ],
            highlights: [
                `${stats.catalog.ready_pcs.toLocaleString('id-ID')} Pcs Siap Jual di ${stats.catalog.variants_count} SKU Matriks`,
                'Kasir Nego Harga + Pengaman Floor Price PIN 6-Digit',
                'Runner Kios Display ↔ Gudang & Katalog WA Privat',
            ],
        },
        cmt: {
            badge: 'Brand Lokal · Garment · Makloon',
            headline: 'Kendali Kain Roll, Susut Potong & HPP Aktual per Pcs',
            summary: 'Pantau nomor Roll & Lot Dye-Batch kain agar tidak belang, alur SPK Cutting → Sewing → QC Grade A/B/Reject, serta upah borongan jahit.',
            metrics: [
                { label: 'SPK Berjalan', value: `${stats.cmt.active_spk_count} SPK`, tone: 'text-slate-900 dark:text-slate-50' },
                { label: 'SPK Selesai QC', value: `${stats.cmt.completed_spk_count} Batch`, tone: 'text-emerald-700 dark:text-emerald-300' },
                { label: 'Rata2 HPP Aktual', value: formatCompactRupiah(stats.cmt.avg_unit_cogs_minor), tone: 'text-cyan-800 dark:text-cyan-300' },
            ],
            highlights: [
                `${stats.catalog.styles_count} Artikel Induk Terhubung ke Matriks Warna × Size`,
                'Pemisahan Otomatis Hasil QC Grade A, Grade B & Reject',
                'Jurnal Otomatis Bahan Baku → WIP → Barang Jadi',
            ],
        },
    };
}

const WORKFLOW_STAGES = [
    {
        step: '01',
        title: 'Barang Masuk & Kode 3D',
        desc: 'Buat 1 artikel otomatis jadi matriks Warna × Size lengkap dengan Short Code #04SL & Barcode EAN-13.',
        icon: ArrowDownLeft,
        accent: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
    },
    {
        step: '02',
        title: 'Sisa Stok & Size Pincang',
        desc: 'Kartu stok permanen (18 kategori termasuk Endorse & Retur COD) + alarm ukuran inti M/L habis.',
        icon: PackageCheck,
        accent: 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300',
    },
    {
        step: '03',
        title: 'Terjual POS, Grosir & Online',
        desc: 'Kasir cepat tahan sinyal lemah (PWA), jual Seri/Kodi, Pre-Order DP, hingga tukar ukuran atomik.',
        icon: ArrowUpRight,
        accent: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
    },
    {
        step: '04',
        title: 'Pembukuan & Dompet Restock',
        desc: 'Mode mudah tanpa istilah Debit/Kredit yang otomatis menghasilkan Laba Rugi, Neraca & Pajak UMKM 0,5%.',
        icon: PiggyBank,
        accent: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
    },
];

export default function Welcome({ platformStats }: { platformStats?: PlatformStats }) {
    const { auth } = usePage<SharedData>().props;
    const [activeMode, setActiveMode] = useState<PreviewMode>('marketplace');
    const resolvedStats: PlatformStats = platformStats ?? {
        store_name: null,
        catalog: { styles_count: 0, variants_count: 0, ready_pcs: 0 },
        marketplace: { gross_sales_minor: 0, platform_fees_minor: 0, net_profit_minor: 0, settlements_count: 0 },
        wholesale: { orders_count: 0, kasbon_outstanding_minor: 0, sinking_fund_minor: 0 },
        cmt: { active_spk_count: 0, completed_spk_count: 0, avg_unit_cogs_minor: 0 },
    };
    const preview = buildModePreviews(resolvedStats)[activeMode];

    return (
        <div className="fos-liquid-shell relative min-h-[100dvh] text-slate-900 dark:text-slate-100">
            <Head title="Fashion OS — Sistem Operasional Toko, Stok & Pembukuan Fashion Indonesia" />
            <LiquidBackdrop variant="hero" />

            {/* Sticky Frosted iOS Topbar */}
            <header className="glass-topbar sticky top-0 z-30">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
                    <Link href="/" className="ios-press flex items-center gap-2.5">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-700 to-teal-600 font-mono text-xs font-extrabold text-white shadow-md shadow-cyan-900/20 dark:from-cyan-500 dark:to-teal-400 dark:text-slate-950">
                            FOS
                        </span>
                        <div className="leading-tight">
                            <div className="text-sm font-bold tracking-tight text-slate-900 dark:text-slate-50">Fashion OS</div>
                            <div className="text-[10px] font-medium text-cyan-800/75 dark:text-cyan-300/75">Apparel &amp; Store ERP</div>
                        </div>
                    </Link>

                    <div className="hidden items-center gap-6 text-xs font-semibold text-slate-600 md:flex dark:text-slate-300">
                        <a href="#alur-toko" className="transition-colors hover:text-cyan-800 dark:hover:text-cyan-200">
                            Alur Pedagang
                        </a>
                        <a href="#fitur-unggulan" className="transition-colors hover:text-cyan-800 dark:hover:text-cyan-200">
                            Fitur Utama
                        </a>
                        <a href="#keamanan" className="transition-colors hover:text-cyan-800 dark:hover:text-cyan-200">
                            Keamanan &amp; Pembukuan
                        </a>
                    </div>

                    <nav className="flex items-center gap-2 text-xs sm:text-sm">
                        <AppearanceToggleDropdown />
                        {auth.user ? (
                            <Link
                                href="/dashboard"
                                className="ios-press inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-cyan-700 to-teal-600 px-4 py-2 font-semibold text-white shadow-md shadow-cyan-900/20 hover:brightness-110 dark:from-cyan-500 dark:to-teal-400 dark:text-slate-950"
                            >
                                Buka Dashboard
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href="/login"
                                    className="glass-pill ios-press rounded-full px-4 py-2 font-semibold text-slate-800 hover:text-cyan-900 dark:text-slate-200 dark:hover:text-cyan-100"
                                >
                                    Masuk
                                </Link>
                                <Link
                                    href="/register"
                                    className="ios-press inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-cyan-700 to-teal-600 px-4 py-2 font-semibold text-white shadow-md shadow-cyan-900/20 hover:brightness-110 dark:from-cyan-500 dark:to-teal-400 dark:text-slate-950"
                                >
                                    Mulai Gratis
                                    <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                            </>
                        )}
                    </nav>
                </div>
            </header>

            <main className="mx-auto max-w-7xl space-y-20 px-4 py-12 sm:px-6 lg:py-16">
                {/* Asymmetric Hero Section */}
                <section className="grid items-center gap-10 lg:grid-cols-12">
                    <div className="glass-enter space-y-6 lg:col-span-7">
                        <div className="glass-pill inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold text-cyan-950 dark:text-cyan-100">
                            <Sparkles className="h-3.5 w-3.5 text-cyan-700 dark:text-cyan-400" />
                            Dual-Segment: Marketplace Seller · Grosir Pasar Tanah Abang · Konveksi CMT
                        </div>

                        <h1 className="text-4xl leading-[1.12] font-extrabold tracking-tight text-slate-950 sm:text-5xl lg:text-[3.35rem] dark:text-slate-50">
                            Semudah nota pasar, seakurat rekonsiliasi marketplace,{' '}
                            <span className="bg-gradient-to-r from-cyan-700 via-teal-600 to-emerald-600 bg-clip-text text-transparent dark:from-cyan-300 dark:via-teal-300 dark:to-emerald-300">
                                sekuat akuntansi korporat.
                            </span>
                        </h1>

                        <p className="max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
                            Kelola operasional toko fashion dari <strong>Barang Masuk sampai Terjual</strong> dalam satu sistem:
                            kode barang 3D (<code className="font-mono text-sm">Artikel × Warna × Size</code>), deteksi{' '}
                            <strong>Size Pincang</strong> &amp; <strong>Modal Beku Deadstock</strong>, pemisahan{' '}
                            <strong>Dompet Wajib Restock</strong>, hingga kasir grosir Seri/Kodi + Buku Kasbon FIFO.
                        </p>

                        <div className="flex flex-wrap items-center gap-3 pt-1">
                            <Link
                                href={auth.user ? '/dashboard' : '/register'}
                                className="ios-press inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-700 to-teal-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-cyan-900/25 hover:brightness-110 dark:from-cyan-500 dark:to-teal-400 dark:text-slate-950"
                            >
                                {auth.user ? 'Lanjut ke Dashboard' : 'Setup Toko dalam 5 Menit'}
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                            <Link
                                href="/login"
                                className="glass-pill ios-press inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-slate-800 hover:border-cyan-500/50 dark:text-slate-100"
                            >
                                Masuk &amp; Coba Demo Sandbox
                            </Link>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                            <span className="inline-flex items-center gap-1.5">
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                                Isolasi Multi-Tenant PostgreSQL RLS
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                                Scan Barcode via Kamera HP &amp; USB
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                                PIN 6-Digit Pengaman Owner
                            </span>
                        </div>
                    </div>

                    {/* Interactive Glass Mode Switcher Card */}
                    <div className="lg:col-span-5">
                        <GlassCard className="p-5 sm:p-6">
                            <div className="mb-4 flex items-center justify-between gap-2">
                                <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-cyan-900/75 dark:text-cyan-200/75">
                                    3 Profil Usaha Adaptif
                                </span>
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                    Live Preview
                                </span>
                            </div>

                            {/* iOS Segmented Mode Switcher */}
                            <div className="glass-pill mb-5 grid grid-cols-3 rounded-2xl p-1 text-xs">
                                {(
                                    [
                                        { id: 'marketplace', label: 'Marketplace', icon: TrendingUp },
                                        { id: 'wholesale', label: 'Grosir Pasar', icon: Store },
                                        { id: 'cmt', label: 'Konveksi CMT', icon: Factory },
                                    ] as const
                                ).map((tab) => {
                                    const Icon = tab.icon;
                                    const active = activeMode === tab.id;
                                    return (
                                        <button
                                            key={tab.id}
                                            type="button"
                                            onClick={() => setActiveMode(tab.id)}
                                            className={`ios-press flex items-center justify-center gap-1 rounded-xl px-2 py-2 font-semibold transition-all ${
                                                active
                                                    ? 'bg-gradient-to-r from-cyan-700 to-teal-600 text-white shadow-sm dark:from-cyan-500 dark:to-teal-400 dark:text-slate-950'
                                                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                                            }`}
                                        >
                                            <Icon className="h-3.5 w-3.5 shrink-0" />
                                            <span className="truncate">{tab.label}</span>
                                        </button>
                                    );
                                })}
                            </div>

                            <div key={activeMode} className="glass-enter space-y-4">
                                <div>
                                    <div className="text-[11px] font-semibold text-cyan-700 dark:text-cyan-300">{preview.badge}</div>
                                    <h2 className="mt-0.5 text-lg font-bold text-slate-900 dark:text-slate-50">{preview.headline}</h2>
                                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{preview.summary}</p>
                                </div>

                                <div className="grid grid-cols-3 gap-2">
                                    {preview.metrics.map((metric) => (
                                        <div
                                            key={metric.label}
                                            className="rounded-2xl border border-white/70 bg-white/55 p-2.5 dark:border-cyan-300/15 dark:bg-slate-900/45"
                                        >
                                            <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400">{metric.label}</div>
                                            <div className={`mt-1 text-sm font-bold tabular-nums ${metric.tone}`}>{metric.value}</div>
                                        </div>
                                    ))}
                                </div>

                                <ul className="space-y-2 pt-1 text-xs text-slate-700 dark:text-slate-200">
                                    {preview.highlights.map((item) => (
                                        <li key={item} className="flex items-start gap-2">
                                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-700 dark:text-cyan-400" />
                                            <span>{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </GlassCard>
                    </div>
                </section>

                {/* 4-Stage End-to-End Merchant Workflow */}
                <section id="alur-toko" className="space-y-6">
                    <div className="max-w-2xl space-y-2">
                        <div className="text-xs font-bold uppercase tracking-[0.14em] text-cyan-800 dark:text-cyan-300">
                            Alur Pedagang End-to-End
                        </div>
                        <h2 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl dark:text-slate-50">
                            Dari barang datang ke gudang hingga uang cair &amp; laba bersih tercatat
                        </h2>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        {WORKFLOW_STAGES.map((stage, idx) => {
                            const Icon = stage.icon;
                            return (
                                <GlassCard key={stage.step} interactive className={`glass-stagger-${idx + 1} flex flex-col justify-between`}>
                                    <div>
                                        <div className="flex items-center justify-between">
                                            <span className={`inline-flex h-9 w-9 items-center justify-center rounded-2xl ${stage.accent}`}>
                                                <Icon className="h-4 w-4" />
                                            </span>
                                            <span className="font-mono text-xs font-bold text-slate-400 dark:text-slate-500">
                                                TAHAP {stage.step}
                                            </span>
                                        </div>
                                        <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-slate-50">{stage.title}</h3>
                                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{stage.desc}</p>
                                    </div>
                                </GlassCard>
                            );
                        })}
                    </div>
                </section>

                {/* Core Capabilities Bento Grid */}
                <section id="fitur-unggulan" className="space-y-6">
                    <div className="max-w-2xl space-y-2">
                        <div className="text-xs font-bold uppercase tracking-[0.14em] text-cyan-800 dark:text-cyan-300">
                            Dibangun untuk Realita Toko Fashion
                        </div>
                        <h2 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl dark:text-slate-50">
                            Setiap fitur dirancang untuk menutup kebocoran stok &amp; profit
                        </h2>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        <GlassCard interactive>
                            <Grid3X3 className="h-5 w-5 text-cyan-700 dark:text-cyan-400" />
                            <h3 className="mt-3 text-sm font-bold text-slate-900 dark:text-slate-50">Smart Code #04SL &amp; EAN-13</h3>
                            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                                Generate puluhan varian warna × ukuran dalam 1 klik lengkap dengan stiker barcode thermal &amp; cetak Bluetooth.
                            </p>
                        </GlassCard>

                        <GlassCard interactive>
                            <BookOpen className="h-5 w-5 text-emerald-700 dark:text-emerald-400" />
                            <h3 className="mt-3 text-sm font-bold text-slate-900 dark:text-slate-50">Mode Mudah → Double-Entry</h3>
                            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                                Catat transaksi bahasa sehari-hari tanpa pusing Debit/Kredit, namun menghasilkan Laba-Rugi, Neraca, &amp; Pajak UMKM 0,5%.
                            </p>
                        </GlassCard>

                        <GlassCard interactive>
                            <Calculator className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                            <h3 className="mt-3 text-sm font-bold text-slate-900 dark:text-slate-50">Simulator Promo Anti-Boncos</h3>
                            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                                Hitung Break-Even Price sebelum ikut diskon tanggal kembar, voucher toko, komisi affiliate, &amp; budget iklan.
                            </p>
                        </GlassCard>

                        <GlassCard interactive>
                            <Landmark className="h-5 w-5 text-sky-700 dark:text-sky-400" />
                            <h3 className="mt-3 text-sm font-bold text-slate-900 dark:text-slate-50">Analisis ABC × FSN &amp; Deadstock</h3>
                            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                                Pisahkan produk bintang penyumbang 80% laba dari stok tidak laku agar modal tidak membeku di gudang.
                            </p>
                        </GlassCard>

                        <GlassCard interactive>
                            <QrCode className="h-5 w-5 text-teal-700 dark:text-teal-400" />
                            <h3 className="mt-3 text-sm font-bold text-slate-900 dark:text-slate-50">QR Garment Passport &amp; GEO</h3>
                            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                                Sertifikat keaslian &amp; panduan cuci pada label baju, plus audit Schema.org agar brand direkomendasikan AI Shopping.
                            </p>
                        </GlassCard>

                        <GlassCard id="keamanan" interactive>
                            <ShieldCheck className="h-5 w-5 text-rose-700 dark:text-rose-400" />
                            <h3 className="mt-3 text-sm font-bold text-slate-900 dark:text-slate-50">Anti-Bocor &amp; PIN 6-Digit Owner</h3>
                            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                                Kartu stok &amp; jurnal bersifat append-only, HPP tersembunyi dari kasir, dan aksi sensitif dilindungi PIN 6-Digit Owner.
                            </p>
                        </GlassCard>
                    </div>
                </section>

                {/* Final Call to Action */}
                <GlassCard className="p-6 sm:p-10">
                    <div className="flex flex-wrap items-center justify-between gap-6">
                        <div className="max-w-xl space-y-2">
                            <h2 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-slate-50">
                                Siap rapikan stok &amp; pembukuan toko fashion Anda hari ini?
                            </h2>
                            <p className="text-sm text-slate-600 dark:text-slate-300">
                                Aktifkan Demo Sandbox 1-klik atau langsung import katalog toko Anda dalam hitungan menit.
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <Link
                                href={auth.user ? '/dashboard' : '/register'}
                                className="ios-press inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-700 to-teal-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-cyan-900/20 hover:brightness-110 dark:from-cyan-500 dark:to-teal-400 dark:text-slate-950"
                            >
                                {auth.user ? 'Buka Overview Toko' : 'Buat Akun Toko Gratis'}
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>
                    </div>
                </GlassCard>
            </main>

            <footer className="border-t border-cyan-900/10 py-6 text-center text-xs text-slate-500 dark:border-cyan-300/10 dark:text-slate-400">
                Fashion OS — Sistem Operasional, Stok &amp; Pembukuan End-to-End untuk Pedagang Fashion Indonesia.
            </footer>
        </div>
    );
}
