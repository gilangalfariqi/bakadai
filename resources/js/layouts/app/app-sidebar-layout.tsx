import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import GlassToast from '@/components/glass-toast';
import LiquidBackdrop from '@/components/liquid-backdrop';
import MobileBottomNav from '@/components/mobile-bottom-nav';
import { type BreadcrumbItem } from '@/types';

export default function AppSidebarLayout({ children, breadcrumbs = [] }: { children: React.ReactNode; breadcrumbs?: BreadcrumbItem[] }) {
    return (
        <div className="fos-liquid-shell relative min-h-[100dvh]">
            <LiquidBackdrop variant="app" />
            <GlassToast />
            <AppShell variant="sidebar">
                <AppSidebar />
                <AppContent variant="sidebar" className="bg-transparent pb-24 md:pb-8">
                    <AppSidebarHeader breadcrumbs={breadcrumbs} />
                    <div className="glass-enter">{children}</div>
                </AppContent>
            </AppShell>
            <MobileBottomNav />
        </div>
    );
}
