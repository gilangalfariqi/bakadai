import AppearanceToggleDropdown from '@/components/appearance-dropdown';
import { GlassCard } from '@/components/glass-card';
import LiquidBackdrop from '@/components/liquid-backdrop';
import { Link } from '@inertiajs/react';
import { ArrowLeft, ShieldCheck } from 'lucide-react';

interface AuthLayoutProps {
    children: React.ReactNode;
    name?: string;
    title?: string;
    description?: string;
}

export default function AuthSimpleLayout({ children, title, description }: AuthLayoutProps) {
    return (
        <div className="fos-liquid-shell relative flex min-h-[100dvh] flex-col items-center justify-center p-4 sm:p-6 md:p-10">
            <LiquidBackdrop variant="auth" />

            {/* Floating top bar actions */}
            <div className="fixed inset-x-0 top-0 z-20 mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
                <Link
                    href={route('home')}
                    className="glass-pill ios-press inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:text-cyan-900 dark:text-slate-200 dark:hover:text-cyan-100"
                >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Beranda
                </Link>
                <AppearanceToggleDropdown />
            </div>

            <div className="w-full max-w-md pt-12">
                <GlassCard className="p-6 sm:p-8">
                    <div className="flex flex-col gap-6">
                        <div className="flex flex-col items-center gap-3 text-center">
                            <Link href={route('home')} className="ios-press flex flex-col items-center gap-2 font-medium">
                                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-700 to-teal-600 font-mono text-sm font-extrabold text-white shadow-lg shadow-cyan-900/25 dark:from-cyan-500 dark:to-teal-400 dark:text-slate-950">
                                    FOS
                                </span>
                                <span className="sr-only">{title}</span>
                            </Link>

                            <div className="space-y-1">
                                <h1 className="text-xl font-bold tracking-tight text-slate-950 dark:text-slate-50">{title}</h1>
                                <p className="text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-300">{description}</p>
                            </div>
                        </div>

                        {children}
                    </div>
                </GlassCard>

                <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-400">
                    <ShieldCheck className="h-3.5 w-3.5 text-cyan-700 dark:text-cyan-400" />
                    <span>Fashion OS · Isolasi Multi-Tenant PostgreSQL RLS</span>
                </div>
            </div>
        </div>
    );
}
