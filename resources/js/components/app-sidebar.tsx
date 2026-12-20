import CommandPalette from '@/components/command-palette';
import { NavFooter } from '@/components/nav-footer';
import { NavMain, type NavSection } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { type NavItem } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import {
    ArrowLeftRight,
    BookOpen,
    Calculator,
    ClipboardList,
    Factory,
    Grid3X3,
    Landmark,
    LayoutGrid,
    PackageCheck,
    Receipt,
    ShieldAlert,
    ShieldCheck,
    SlidersHorizontal,
    Sparkles,
    Store,
    TrendingUp,
    Truck,
    Users,
} from 'lucide-react';
import AppLogo from './app-logo';

type SharedPageProps = {
    auth?: {
        isPlatformAdmin?: boolean;
        organization?: {
            name?: string;
            marketplaceMode?: boolean;
            wholesalePasarMode?: boolean;
            garmentManufacturing?: boolean;
        } | null;
    };
};

const footerNavItems: NavItem[] = [
    {
        title: 'Tim, Role & PIN Owner',
        url: '/dashboard/settings/team',
        icon: Users,
    },
    {
        title: 'Profil Toko & Mode Usaha',
        url: '/onboarding/store-profile',
        icon: SlidersHorizontal,
    },
];

export function AppSidebar() {
    const { props } = usePage<SharedPageProps>();
    const org = props.auth?.organization;
    const isPlatformAdmin = props.auth?.isPlatformAdmin ?? false;
    const showMarketplace = org?.marketplaceMode ?? true;
    const showWholesale = org?.wholesalePasarMode ?? false;
    const showManufacturing = org?.garmentManufacturing ?? false;

    const sections: NavSection[] = [
        ...(isPlatformAdmin
            ? [
                  {
                      label: 'Platform Admin (Read-Only)',
                      items: [
                          {
                              title: 'Rekap & Analisis Akun',
                              url: '/admin/reports',
                              icon: ShieldCheck,
                          },
                      ],
                  },
              ]
            : []),
        {
            label: 'Beranda & Alur Toko',
            items: [
                {
                    title: 'Overview Toko',
                    url: '/dashboard',
                    icon: LayoutGrid,
                },
            ],
        },
        {
            label: '1. Barang Masuk & Stok',
            items: [
                {
                    title: 'Katalog & Matriks 3D',
                    url: '/dashboard/styles',
                    icon: Grid3X3,
                },
                {
                    title: 'Barang Masuk / Keluar',
                    url: '/dashboard/stock/in-out',
                    icon: ArrowLeftRight,
                },
                {
                    title: 'Sisa Stok & Kartu Stok',
                    url: '/dashboard/stock/balances',
                    icon: PackageCheck,
                },
                ...(showManufacturing
                    ? [
                          {
                              title: 'Produksi CMT & Kain Roll',
                              url: '/dashboard/production',
                              icon: Factory,
                          },
                      ]
                    : []),
            ],
        },
        {
            label: '2. Penjualan & Grosir',
            items: [
                {
                    title: 'Kasir POS',
                    url: '/dashboard/pos',
                    icon: Store,
                },
                ...(showWholesale
                    ? [
                          {
                              title: 'Buku Kasbon / Tempo',
                              url: '/dashboard/wholesale/kasbon',
                              icon: Receipt,
                          },
                          {
                              title: 'Pelanggan & Seri/Kodi',
                              url: '/dashboard/wholesale/customers',
                              icon: Users,
                          },
                          {
                              title: 'Pre-Order (PO) & DP',
                              url: '/dashboard/wholesale/pre-orders',
                              icon: ClipboardList,
                          },
                          {
                              title: 'Label Karung Kargo',
                              url: '/dashboard/wholesale/cargo-labels',
                              icon: Truck,
                          },
                          {
                              title: 'Runner Kios-Gudang',
                              url: '/dashboard/kiosk-runner',
                              icon: ArrowLeftRight,
                          },
                      ]
                    : []),
                ...(showMarketplace
                    ? [
                          {
                              title: 'Brankas Resi Retur COD',
                              url: '/dashboard/stock/returns-resi',
                              icon: ShieldAlert,
                          },
                      ]
                    : []),
            ],
        },
        {
            label: '3. Analisis & Pembukuan',
            items: [
                {
                    title: 'Analisis ABC × FSN',
                    url: '/dashboard/analytics/products',
                    icon: TrendingUp,
                },
                {
                    title: 'Pembukuan End-to-End',
                    url: '/dashboard/bookkeeping',
                    icon: BookOpen,
                },
                ...(showMarketplace
                    ? [
                          {
                              title: 'Rekonsiliasi Marketplace',
                              url: '/dashboard/bookkeeping/settlements',
                              icon: Landmark,
                          },
                      ]
                    : []),
                {
                    title: 'Simulator Anti-Boncos',
                    url: '/dashboard/tools/margin-simulator',
                    icon: Calculator,
                },
                {
                    title: 'Fashion AI & GEO',
                    url: '/dashboard/ai-geo',
                    icon: Sparkles,
                },
            ],
        },
    ];

    return (
        <Sidebar collapsible="icon" variant="inset" className="backdrop-blur-2xl">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild className="ios-press rounded-2xl">
                            <Link href="/dashboard" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain sections={sections} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
            <CommandPalette />
        </Sidebar>
    );
}
