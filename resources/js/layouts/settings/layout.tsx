import { GlassCard } from '@/components/glass-card';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { type NavItem } from '@/types';
import { Link, usePage } from '@inertiajs/react';

const sidebarNavItems: NavItem[] = [
    {
        title: 'Profil Akun',
        url: '/settings/profile',
        icon: null,
    },
    {
        title: 'Kata Sandi',
        url: '/settings/password',
        icon: null,
    },
    {
        title: 'Tampilan & Tema',
        url: '/settings/appearance',
        icon: null,
    },
];

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
    const { url } = usePage();

    return (
        <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
            <GlassCard className="p-5 sm:p-6">
                <Heading title="Pengaturan Akun" description="Kelola profil pengguna, keamanan kata sandi, dan preferensi tema Liquid Glass Anda." />

                <div className="mt-6 flex flex-col space-y-6 lg:flex-row lg:space-y-0 lg:space-x-10">
                    <aside className="w-full max-w-xl lg:w-52">
                        <nav className="flex flex-col space-y-1.5">
                            {sidebarNavItems.map((item) => {
                                const isActive = url === item.url || url.startsWith(`${item.url}?`);
                                return (
                                    <Button
                                        key={item.url}
                                        size="sm"
                                        variant="ghost"
                                        asChild
                                        className={cn(
                                            'ios-press w-full justify-start rounded-xl px-3.5 text-xs font-semibold',
                                            isActive
                                                ? 'bg-gradient-to-r from-cyan-700 to-teal-600 text-white shadow-sm hover:from-cyan-700 hover:to-teal-600 hover:text-white dark:from-cyan-500 dark:to-teal-400 dark:text-slate-950'
                                                : 'text-slate-700 hover:bg-cyan-500/10 dark:text-slate-300',
                                        )}
                                    >
                                        <Link href={item.url} prefetch>
                                            {item.title}
                                        </Link>
                                    </Button>
                                );
                            })}
                        </nav>
                    </aside>

                    <Separator className="lg:hidden" />

                    <div className="flex-1 md:max-w-2xl">
                        <section className="max-w-xl space-y-8">{children}</section>
                    </div>
                </div>
            </GlassCard>
        </div>
    );
}
