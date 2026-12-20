import { router } from '@inertiajs/react';
import { ArrowRight, Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';

type QuickRoute = { label: string; href: string; group: string };
type LookupVariant = {
    id: string;
    sku: string;
    shortCode: string;
    styleName: string;
    colorName: string;
    sizeCode: string;
};

const QUICK_ROUTES: QuickRoute[] = [
    { label: 'Overview Toko & Alur Pedagang', href: '/dashboard', group: 'Beranda' },
    { label: 'Katalog & Matriks 3D (Artikel × Warna × Size)', href: '/dashboard/styles', group: '1. Barang Masuk' },
    { label: 'Scan Barang Masuk / Keluar (18 Kategori)', href: '/dashboard/stock/in-out', group: '1. Barang Masuk' },
    { label: 'Sisa Stok & Kartu Stok Digital', href: '/dashboard/stock/balances', group: '1. Barang Masuk' },
    { label: 'Produksi CMT & Kain Roll', href: '/dashboard/production', group: '1. Barang Masuk' },
    { label: 'Kasir POS Offline & Grosir', href: '/dashboard/pos', group: '2. Penjualan' },
    { label: 'Buku Kasbon / Tempo FIFO', href: '/dashboard/wholesale/kasbon', group: '2. Penjualan' },
    { label: 'Pelanggan Grosir & Pack Tier Seri/Kodi', href: '/dashboard/wholesale/customers', group: '2. Penjualan' },
    { label: 'Pre-Order (PO) & DP Waiting List', href: '/dashboard/wholesale/pre-orders', group: '2. Penjualan' },
    { label: 'Label Karung Kargo (Koli 1/3)', href: '/dashboard/wholesale/cargo-labels', group: '2. Penjualan' },
    { label: 'Runner Kios-Gudang', href: '/dashboard/kiosk-runner', group: '2. Penjualan' },
    { label: 'Brankas Resi Retur COD', href: '/dashboard/stock/returns-resi', group: '2. Penjualan' },
    { label: 'Analisis Laku vs Deadstock (ABC × FSN)', href: '/dashboard/analytics/products', group: '3. Analisis' },
    { label: 'Pembukuan End-to-End & Pajak UMKM', href: '/dashboard/bookkeeping', group: '3. Pembukuan' },
    { label: 'Rekonsiliasi Marketplace', href: '/dashboard/bookkeeping/settlements', group: '3. Pembukuan' },
    { label: 'Simulator Promo Anti-Boncos', href: '/dashboard/tools/margin-simulator', group: '3. Analisis' },
    { label: 'Fashion AI Copilot & GEO', href: '/dashboard/ai-geo', group: '3. Analisis' },
    { label: 'Tim, 9 Role & PIN Owner', href: '/dashboard/settings/team', group: 'Pengaturan' },
];

export default function CommandPalette() {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [variants, setVariants] = useState<LookupVariant[]>([]);

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                setOpen((prev) => !prev);
            } else if (e.key === 'Escape') {
                setOpen(false);
            }
        };
        const onOpenEvent = () => setOpen(true);

        window.addEventListener('keydown', onKeyDown);
        window.addEventListener('fos:open-command-palette', onOpenEvent);
        return () => {
            window.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('fos:open-command-palette', onOpenEvent);
        };
    }, []);

    useEffect(() => {
        if (!open || query.trim().length < 2) {
            setVariants([]);
            return;
        }
        const timer = setTimeout(async () => {
            const res = await fetch(`/internal/variants/lookup?q=${encodeURIComponent(query.trim())}`);
            if (res.ok) {
                const payload = (await res.json()) as { items: LookupVariant[] };
                setVariants(payload.items.slice(0, 6));
            }
        }, 150);
        return () => clearTimeout(timer);
    }, [open, query]);

    if (!open) {
        return null;
    }

    const filteredRoutes = QUICK_ROUTES.filter((r) =>
        `${r.label} ${r.group}`.toLowerCase().includes(query.trim().toLowerCase()),
    ).slice(0, 9);

    const navigate = (href: string) => {
        setOpen(false);
        setQuery('');
        router.visit(href);
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/45 p-4 pt-16 backdrop-blur-md sm:pt-24"
            role="dialog"
            aria-modal="true"
            aria-label="Pencarian cepat Fashion OS"
            onClick={() => setOpen(false)}
        >
            <div
                className="glass-card glass-enter w-full max-w-xl overflow-hidden rounded-3xl shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center border-b border-cyan-900/10 px-4 py-3.5 dark:border-cyan-300/15">
                    <Search className="mr-3 h-4 w-4 text-cyan-700 dark:text-cyan-400" />
                    <input
                        type="text"
                        autoFocus
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Cari menu, fitur, atau ketik kode SKU / #04SL..."
                        className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
                    />
                    <button
                        type="button"
                        onClick={() => setOpen(false)}
                        aria-label="Tutup pencarian"
                        className="rounded-full p-1 text-slate-400 transition-colors hover:bg-slate-900/10 hover:text-slate-800 dark:hover:bg-white/10 dark:hover:text-white"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                <div className="max-h-96 divide-y divide-cyan-900/10 overflow-y-auto p-2.5 text-xs dark:divide-cyan-300/10">
                    {variants.length > 0 && (
                        <div className="pb-2.5">
                            <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-cyan-800/70 dark:text-cyan-300/70">
                                Varian SKU Cocok
                            </div>
                            {variants.map((v) => (
                                <button
                                    key={v.id}
                                    type="button"
                                    onClick={() => navigate(`/dashboard/stock/balances?variant_id=${v.id}`)}
                                    className="ios-press flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-cyan-500/12"
                                >
                                    <span>
                                        <strong className="mr-1.5 rounded-md bg-cyan-500/15 px-1.5 py-0.5 font-mono text-cyan-900 dark:text-cyan-200">
                                            {v.shortCode}
                                        </strong>
                                        <span className="font-medium text-slate-900 dark:text-slate-100">{v.styleName}</span>{' '}
                                        <span className="text-slate-500 dark:text-slate-400">
                                            ({v.colorName} / {v.sizeCode})
                                        </span>
                                    </span>
                                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">{v.sku}</span>
                                </button>
                            ))}
                        </div>
                    )}

                    <div className="pt-1.5">
                        <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-cyan-800/70 dark:text-cyan-300/70">
                            Spotlight Navigasi Cepat
                        </div>
                        {filteredRoutes.map((r) => (
                            <button
                                key={r.href}
                                type="button"
                                onClick={() => navigate(r.href)}
                                className="ios-press group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-cyan-500/12"
                            >
                                <span className="font-medium text-slate-900 dark:text-slate-100">{r.label}</span>
                                <span className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                                    <span>{r.group}</span>
                                    <ArrowRight className="h-3 w-3 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
                                </span>
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
