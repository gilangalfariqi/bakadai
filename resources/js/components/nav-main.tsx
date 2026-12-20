import { SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavItem } from '@/types';
import { Link, usePage } from '@inertiajs/react';

export interface NavSection {
    label: string;
    items: NavItem[];
}

export function NavMain({ items = [], sections }: { items?: NavItem[]; sections?: NavSection[] }) {
    const page = usePage();
    const resolvedSections: NavSection[] = sections ?? [{ label: 'Platform', items }];

    return (
        <div className="space-y-3 py-1">
            {resolvedSections.map((section) => (
                <SidebarGroup key={section.label} className="px-2 py-0">
                    <SidebarGroupLabel className="px-2.5 text-[10px] font-bold uppercase tracking-[0.12em] text-cyan-900/60 dark:text-cyan-200/55">
                        {section.label}
                    </SidebarGroupLabel>
                    <SidebarMenu className="mt-1 space-y-0.5">
                        {section.items.map((item) => {
                            const isActive =
                                item.url === '/dashboard'
                                    ? page.url === '/dashboard'
                                    : page.url === item.url || page.url.startsWith(`${item.url}?`) || page.url.startsWith(`${item.url}/`);

                            return (
                                <SidebarMenuItem key={item.url}>
                                    <SidebarMenuButton
                                        asChild
                                        isActive={isActive}
                                        tooltip={item.title}
                                        className={`ios-press rounded-xl px-2.5 py-2 text-[13px] transition-all ${
                                            isActive
                                                ? 'bg-gradient-to-r from-cyan-700 to-teal-600 font-semibold text-white shadow-md shadow-cyan-900/20 hover:from-cyan-700 hover:to-teal-600 hover:text-white dark:from-cyan-500 dark:to-teal-400 dark:text-slate-950 dark:hover:text-slate-950'
                                                : 'text-slate-700 hover:bg-white/65 hover:text-cyan-950 dark:text-slate-300 dark:hover:bg-cyan-400/12 dark:hover:text-cyan-50'
                                        }`}
                                    >
                                        <Link href={item.url} prefetch>
                                            {item.icon && <item.icon className="h-4 w-4 shrink-0" />}
                                            <span className="truncate">{item.title}</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            );
                        })}
                    </SidebarMenu>
                </SidebarGroup>
            ))}
        </div>
    );
}
