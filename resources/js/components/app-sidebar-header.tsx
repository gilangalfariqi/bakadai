import AppearanceToggleDropdown from '@/components/appearance-dropdown';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { type BreadcrumbItem as BreadcrumbItemType } from '@/types';
import { Link } from '@inertiajs/react';
import { ArrowLeftRight, Search, Store } from 'lucide-react';

export function AppSidebarHeader({ breadcrumbs = [] }: { breadcrumbs?: BreadcrumbItemType[] }) {
    const openSpotlight = () => {
        window.dispatchEvent(new CustomEvent('fos:open-command-palette'));
    };

    return (
        <header className="glass-topbar sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 px-4 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-14 md:px-6">
            <div className="flex min-w-0 items-center gap-2">
                <SidebarTrigger className="ios-press -ml-1 rounded-xl" />
                <Breadcrumbs breadcrumbs={breadcrumbs} />
            </div>

            <div className="flex items-center gap-2">
                <button
                    type="button"
                    onClick={openSpotlight}
                    className="glass-pill ios-press hidden items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:text-cyan-900 sm:inline-flex dark:text-slate-300 dark:hover:text-cyan-100"
                    title="Cari cepat halaman atau kode SKU (Ctrl+K)"
                >
                    <Search className="h-3.5 w-3.5 text-cyan-700 dark:text-cyan-400" />
                    <span className="hidden lg:inline">Cari SKU / Menu...</span>
                    <kbd className="rounded-md bg-slate-900/8 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">
                        Ctrl K
                    </kbd>
                </button>

                <Link
                    href="/dashboard/stock/in-out"
                    className="glass-pill ios-press hidden items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-cyan-900 hover:border-cyan-500/50 md:inline-flex dark:text-cyan-100"
                >
                    <ArrowLeftRight className="h-3.5 w-3.5 text-cyan-700 dark:text-cyan-400" />
                    <span>Masuk/Keluar</span>
                </Link>

                <Link
                    href="/dashboard/pos"
                    className="ios-press inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-cyan-700 to-teal-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-md shadow-cyan-900/20 hover:brightness-110 dark:from-cyan-500 dark:to-teal-400 dark:text-slate-950"
                >
                    <Store className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Kasir POS</span>
                </Link>

                <AppearanceToggleDropdown />
            </div>
        </header>
    );
}
