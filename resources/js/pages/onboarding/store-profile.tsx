import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { Head, router, useForm } from '@inertiajs/react';
import { CheckSquare, Factory, ShieldCheck, Sparkles, Store, UploadCloud } from 'lucide-react';
import { FormEventHandler } from 'react';

type OnboardingProps = {
    organization: {
        id: string;
        name: string;
        has_owner_pin: boolean;
        modes: {
            marketplace_mode: boolean;
            wholesale_pasar_mode: boolean;
            garment_manufacturing: boolean;
        };
    } | null;
    channels: Array<{
        id: string;
        channel_type: string;
        account_name: string;
        default_admin_fee_bps: number;
    }>;
};

type ProfileForm = {
    store_name: string;
    owner_pin: string;
    marketplace_mode: boolean;
    wholesale_pasar_mode: boolean;
    garment_manufacturing: boolean;
};

type ImportForm = {
    file: File | null;
    sales_channel_id: string;
    col_style_code: string;
    col_style_name: string;
    col_color_name: string;
    col_size_code: string;
    col_retail_price: string;
    col_external_sku: string;
};

export default function StoreProfileOnboarding({ organization, channels }: OnboardingProps) {
    const profileForm = useForm<ProfileForm>({
        store_name: organization?.name ?? '',
        owner_pin: '',
        marketplace_mode: organization?.modes.marketplace_mode ?? true,
        wholesale_pasar_mode: organization?.modes.wholesale_pasar_mode ?? false,
        garment_manufacturing: organization?.modes.garment_manufacturing ?? false,
    });

    const importForm = useForm<ImportForm>({
        file: null,
        sales_channel_id: channels[0]?.id ?? '',
        col_style_code: 'Kode Artikel',
        col_style_name: 'Nama Produk',
        col_color_name: 'Warna',
        col_size_code: 'Ukuran',
        col_retail_price: 'Harga',
        col_external_sku: 'SKU Variasi',
    });

    const submitProfile: FormEventHandler = (e) => {
        e.preventDefault();
        profileForm.post('/onboarding/store-profile');
    };

    const submitImport: FormEventHandler = (e) => {
        e.preventDefault();
        importForm.post('/onboarding/import-marketplace', { forceFormData: true });
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Onboarding Toko', href: '/onboarding/store-profile' }]}>
            <Head title="Onboarding Profil Toko — Fashion OS" />

            <div className="mx-auto max-w-4xl space-y-8 p-6">
                <header className="space-y-1 border-b border-stone-200 pb-5 dark:border-stone-800">
                    <h1 className="text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-100">
                        Siapkan Toko Fashion Anda dalam 5 Menit
                    </h1>
                    <p className="text-sm text-stone-600 dark:text-stone-400">
                        Pilih kanal operasional yang sesuai. Menu yang tidak dicentang disembunyikan otomatis agar layar tim tetap ringkas.
                    </p>
                </header>

                <form onSubmit={submitProfile} className="space-y-6 rounded-lg border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-stone-950">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-1.5">
                            <Label htmlFor="store_name">Nama Toko / Brand Fashion</Label>
                            <Input
                                id="store_name"
                                value={profileForm.data.store_name}
                                onChange={(e) => profileForm.setData('store_name', e.target.value)}
                                placeholder="Contoh: Nusantara Atelier"
                                required
                            />
                            {profileForm.errors.store_name && (
                                <p className="text-xs text-red-600">{profileForm.errors.store_name}</p>
                            )}
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="owner_pin" className="inline-flex items-center gap-1.5">
                                <ShieldCheck className="h-4 w-4 text-emerald-700" />
                                PIN Keamanan Owner (6 Digit)
                            </Label>
                            <Input
                                id="owner_pin"
                                type="password"
                                inputMode="numeric"
                                maxLength={6}
                                value={profileForm.data.owner_pin}
                                onChange={(e) => profileForm.setData('owner_pin', e.target.value)}
                                placeholder={organization?.has_owner_pin ? '•••••• (Kosongkan jika tetap)' : 'Contoh: 123456'}
                            />
                            {profileForm.errors.owner_pin && (
                                <p className="text-xs text-red-600">{profileForm.errors.owner_pin}</p>
                            )}
                        </div>
                    </div>

                    <fieldset className="space-y-3">
                        <legend className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                            Mode Usaha Adaptif (Boleh Pilih Lebih dari Satu)
                        </legend>

                        <label className="flex cursor-pointer items-start gap-3 rounded-md border border-stone-200 p-3.5 hover:border-emerald-700 dark:border-stone-800">
                            <input
                                type="checkbox"
                                checked={profileForm.data.marketplace_mode}
                                onChange={(e) => profileForm.setData('marketplace_mode', e.target.checked)}
                                className="mt-1 rounded border-stone-300"
                            />
                            <div className="space-y-0.5">
                                <div className="flex items-center gap-1.5 font-medium text-stone-900 dark:text-stone-100">
                                    <CheckSquare className="h-4 w-4 text-emerald-700" />
                                    Mode Marketplace & Online (Shopee, TikTok Shop, Tokopedia)
                                </div>
                                <p className="text-xs text-stone-600 dark:text-stone-400">
                                    Import Excel katalog fleksibel, rekonsiliasi potongan admin/affiliate, tracker iklan Ads, & brankas resi retur COD.
                                </p>
                            </div>
                        </label>

                        <label className="flex cursor-pointer items-start gap-3 rounded-md border border-stone-200 p-3.5 hover:border-emerald-700 dark:border-stone-800">
                            <input
                                type="checkbox"
                                checked={profileForm.data.wholesale_pasar_mode}
                                onChange={(e) => profileForm.setData('wholesale_pasar_mode', e.target.checked)}
                                className="mt-1 rounded border-stone-300"
                            />
                            <div className="space-y-0.5">
                                <div className="flex items-center gap-1.5 font-medium text-stone-900 dark:text-stone-100">
                                    <Store className="h-4 w-4 text-amber-700" />
                                    Mode Toko Fisik & Grosir Pasar (Gaya Tanah Abang / ITC / Klewer)
                                </div>
                                <p className="text-xs text-stone-600 dark:text-stone-400">
                                    Jual Ecer/Seri/Lusin/Kodi, kasir nego dengan Floor Price + PIN Owner, Buku Kasbon/Tempo, Label Karung Koli, & Runner Kios.
                                </p>
                            </div>
                        </label>

                        <label className="flex cursor-pointer items-start gap-3 rounded-md border border-stone-200 p-3.5 hover:border-emerald-700 dark:border-stone-800">
                            <input
                                type="checkbox"
                                checked={profileForm.data.garment_manufacturing}
                                onChange={(e) => profileForm.setData('garment_manufacturing', e.target.checked)}
                                className="mt-1 rounded border-stone-300"
                            />
                            <div className="space-y-0.5">
                                <div className="flex items-center gap-1.5 font-medium text-stone-900 dark:text-stone-100">
                                    <Factory className="h-4 w-4 text-stone-700 dark:text-stone-300" />
                                    Mode Produksi Sendiri / Konveksi (CMT)
                                </div>
                                <p className="text-xs text-stone-600 dark:text-stone-400">
                                    Pelacakan gulungan kain (Fabric Roll & Lot Shade), BOM, SPK jahit makloon, susut potong, & QC Grade A/B.
                                </p>
                            </div>
                        </label>
                    </fieldset>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                        {organization && (
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => router.post('/onboarding/demo-sandbox')}
                            >
                                <Sparkles className="mr-1.5 h-4 w-4 text-amber-700" />
                                Aktifkan Demo Sandbox (Nusantara Atelier)
                            </Button>
                        )}
                        <Button type="submit" disabled={profileForm.processing}>
                            Simpan Profil & Lanjut ke Katalog
                        </Button>
                    </div>
                </form>

                {organization && (
                    <form
                        onSubmit={submitImport}
                        className="space-y-4 rounded-lg border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-stone-950"
                    >
                        <div className="flex items-center gap-2">
                            <UploadCloud className="h-5 w-5 text-emerald-700" />
                            <div>
                                <h2 className="text-base font-semibold text-stone-900 dark:text-stone-100">
                                    1-Click Import Katalog Excel / CSV Shopee & TikTok Shop
                                </h2>
                                <p className="text-xs text-stone-600 dark:text-stone-400">
                                    Sesuaikan nama kolom jika template export marketplace Anda berubah.
                                </p>
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3">
                            <div>
                                <Label htmlFor="imp_file">File Excel / CSV</Label>
                                <Input
                                    id="imp_file"
                                    type="file"
                                    accept=".xlsx,.csv"
                                    onChange={(e) => importForm.setData('file', e.target.files?.[0] ?? null)}
                                    required
                                />
                            </div>
                            <div>
                                <Label htmlFor="col_style_name">Kolom Nama Produk</Label>
                                <Input
                                    id="col_style_name"
                                    value={importForm.data.col_style_name}
                                    onChange={(e) => importForm.setData('col_style_name', e.target.value)}
                                />
                            </div>
                            <div>
                                <Label htmlFor="col_retail_price">Kolom Harga Jual</Label>
                                <Input
                                    id="col_retail_price"
                                    value={importForm.data.col_retail_price}
                                    onChange={(e) => importForm.setData('col_retail_price', e.target.value)}
                                />
                            </div>
                            <div>
                                <Label htmlFor="col_color_name">Kolom Warna</Label>
                                <Input
                                    id="col_color_name"
                                    value={importForm.data.col_color_name}
                                    onChange={(e) => importForm.setData('col_color_name', e.target.value)}
                                />
                            </div>
                            <div>
                                <Label htmlFor="col_size_code">Kolom Ukuran</Label>
                                <Input
                                    id="col_size_code"
                                    value={importForm.data.col_size_code}
                                    onChange={(e) => importForm.setData('col_size_code', e.target.value)}
                                />
                            </div>
                            <div>
                                <Label htmlFor="col_external_sku">Kolom SKU Eksternal</Label>
                                <Input
                                    id="col_external_sku"
                                    value={importForm.data.col_external_sku}
                                    onChange={(e) => importForm.setData('col_external_sku', e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="flex justify-end">
                            <Button type="submit" disabled={importForm.processing}>
                                Import Katalog Sekarang
                            </Button>
                        </div>
                    </form>
                )}
            </div>
        </AppLayout>
    );
}
