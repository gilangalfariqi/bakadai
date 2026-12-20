import { Link, usePage } from '@inertiajs/react';
import { BookOpen, Grid3X3, LayoutGrid, PackageCheck, Store } from 'lucide-react';

const MOBILE_TABS = [
    { label: 'Beranda', href: '/dashboard', icon: LayoutGrid },
    { label: 'Kasir', href: '/dashboard/pos', icon: Store },
    { label: 'Produk', href: '/dashboard/styles', icon: Grid3X3 },
    { label: 'Stok', href: '/dashboard/stock/in-out', icon: PackageCheck },
    { label: 'Keuangan', href: '/dashboard/bookkeeping', icon: BookOpen },
];

export default function MobileBottomNav() {
    const { url } = usePage();

    return (
        <nav
            aria-label="Navigasi cepat ponsel"
            className="glass-card fixed inset-x-3 bottom-3 z-40 flex items-center justify-around rounded-2xl px-1 py-1.5 md:hidden"
        >
            {MOBILE_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = tab.href === '/dashboard' ? url === '/dashboard' : url.startsWith(tab.href);
                return (
                    <Link
                        key={tab.href}
                        href={tab.href}
                        className={`flex min-h-11 min-w-14 flex-col items-center justify-center rounded-xl px-2 py-1 text-[11px] font-medium transition-colors ${
                            active
                                ? 'bg-cyan-700 text-white shadow-sm dark:bg-cyan-500 dark:text-slate-950'
                                : 'text-slate-600 hover:bg-cyan-950/5 hover:text-cyan-900 dark:text-slate-300 dark:hover:bg-cyan-300/10'
                        }`}
                    >
                        <Icon className="mb-0.5 h-4 w-4" />
                        <span>{tab.label}</span>
                    </Link>
                );
            })}
        </nav>
    );
}
