import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { Head, useForm } from '@inertiajs/react';
import { Layers, Users } from 'lucide-react';
import { FormEventHandler } from 'react';

interface CustomersAndTiersProps {
    customers: Array<{
        id: string;
        code: string;
        name: string;
        phone: string;
        shop_name: string | null;
        city: string | null;
        customer_type: string;
        credit_limit_minor: number;
        default_tempo_days: number;
        current_outstanding_minor: number;
    }>;
    packTiers: Array<{
        id: string;
        style_name: string;
        uom_type: string;
        pcs_multiplier: number;
        tier_price_per_pcs_minor: number;
        floor_price_per_pcs_minor: number;
        items: Array<{ sku: string; size_code: string; qty_per_pack: number }>;
    }>;
    styles: Array<{
        id: string;
        name: string;
        variants: Array<{ id: string; label: string }>;
    }>;
}

const formatRupiah = (amount: number): string =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);

export default function WholesaleCustomersPage({ customers, packTiers, styles }: CustomersAndTiersProps) {
    const custForm = useForm({
        name: '',
        phone: '',
        shop_name: '',
        city: '',
        customer_type: 'wholesale_pasar',
        credit_limit_minor: 10000000,
        default_tempo_days: 14,
    });

    const tierForm = useForm({
        product_style_id: styles[0]?.id ?? '',
        uom_type: 'seri',
        pcs_multiplier: 4,
        tier_price_per_pcs_minor: 165000,
        floor_price_per_pcs_minor: 150000,
        variant_ids: styles[0]?.variants.slice(0, 4).map((v) => v.id) ?? [],
    });

    const submitCustomer: FormEventHandler = (e) => {
        e.preventDefault();
        custForm.post('/dashboard/wholesale/customers', {
            onSuccess: () => custForm.reset('name', 'phone', 'shop_name', 'city'),
        });
    };

    const submitTier: FormEventHandler = (e) => {
        e.preventDefault();
        tierForm.post('/dashboard/wholesale/pack-tiers');
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Pelanggan Grosir & Seri/Kodi', href: '/dashboard/wholesale/customers' }]}>
            <Head title="Pelanggan Langganan & Pack Tier Seri/Kodi — Fashion OS" />

            <div className="mx-auto max-w-6xl space-y-6 p-6">
                <header className="border-b border-stone-200 pb-4 dark:border-stone-800">
                    <h1 className="text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-100">
                        Pelanggan Langganan &amp; Pengaturan Satuan Seri / Lusin / Kodi
                    </h1>
                    <p className="text-sm text-stone-600 dark:text-stone-400">
                        Kelola limit kasbon langganan grosir (sekaligus akses Katalog WA Privat) dan batas Floor Price per satuan pack.
                    </p>
                </header>

                <div className="grid gap-6 lg:grid-cols-2">
                    <form
                        onSubmit={submitCustomer}
                        className="space-y-3 rounded-lg border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-950"
                    >
                        <h2 className="flex items-center gap-1.5 text-sm font-semibold">
                            <Users className="h-4 w-4 text-emerald-700" />
                            Tambah Pelanggan Langganan Grosir / Reseller
                        </h2>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                                <Label htmlFor="c_name">Nama Pembeli</Label>
                                <Input
                                    id="c_name"
                                    value={custForm.data.name}
                                    onChange={(e) => custForm.setData('name', e.target.value)}
                                    required
                                />
                            </div>
                            <div>
                                <Label htmlFor="c_phone">No. WhatsApp (Akses Katalog Privat)</Label>
                                <Input
                                    id="c_phone"
                                    value={custForm.data.phone}
                                    onChange={(e) => custForm.setData('phone', e.target.value)}
                                    placeholder="0812xxxxxxxx"
                                    required
                                />
                            </div>
                            <div>
                                <Label htmlFor="c_shop">Nama Toko</Label>
                                <Input
                                    id="c_shop"
                                    value={custForm.data.shop_name}
                                    onChange={(e) => custForm.setData('shop_name', e.target.value)}
                                />
                            </div>
                            <div>
                                <Label htmlFor="c_city">Kota</Label>
                                <Input
                                    id="c_city"
                                    value={custForm.data.city}
                                    onChange={(e) => custForm.setData('city', e.target.value)}
                                />
                            </div>
                            <div>
                                <Label htmlFor="c_limit">Limit Kasbon (Rp)</Label>
                                <Input
                                    id="c_limit"
                                    type="number"
                                    value={custForm.data.credit_limit_minor}
                                    onChange={(e) => custForm.setData('credit_limit_minor', Number(e.target.value))}
                                />
                            </div>
                            <div>
                                <Label htmlFor="c_tempo">Tempo Default (Hari)</Label>
                                <Input
                                    id="c_tempo"
                                    type="number"
                                    value={custForm.data.default_tempo_days}
                                    onChange={(e) => custForm.setData('default_tempo_days', Number(e.target.value))}
                                />
                            </div>
                        </div>
                        <Button type="submit" size="sm" disabled={custForm.processing}>
                            Daftarkan Pelanggan
                        </Button>
                    </form>

                    <form
                        onSubmit={submitTier}
                        className="space-y-3 rounded-lg border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-950"
                    >
                        <h2 className="flex items-center gap-1.5 text-sm font-semibold">
                            <Layers className="h-4 w-4 text-amber-700" />
                            Atur Harga Seri / Lusin / Kodi &amp; Floor Price
                        </h2>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="sm:col-span-2">
                                <Label htmlFor="pt_style">Artikel</Label>
                                <select
                                    id="pt_style"
                                    value={tierForm.data.product_style_id}
                                    onChange={(e) => {
                                        const st = styles.find((s) => s.id === e.target.value);
                                        tierForm.setData({
                                            ...tierForm.data,
                                            product_style_id: e.target.value,
                                            variant_ids: st ? st.variants.slice(0, 4).map((v) => v.id) : [],
                                        });
                                    }}
                                    className="w-full rounded-md border border-stone-300 bg-white px-2.5 py-2 text-sm dark:border-stone-700 dark:bg-stone-900"
                                >
                                    {styles.map((s) => (
                                        <option key={s.id} value={s.id}>
                                            {s.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <Label htmlFor="pt_uom">Satuan Jual</Label>
                                <select
                                    id="pt_uom"
                                    value={tierForm.data.uom_type}
                                    onChange={(e) => tierForm.setData('uom_type', e.target.value)}
                                    className="w-full rounded-md border border-stone-300 bg-white px-2.5 py-2 text-sm dark:border-stone-700 dark:bg-stone-900"
                                >
                                    <option value="seri">Seri</option>
                                    <option value="lusin">Lusin (12 pcs)</option>
                                    <option value="kodi">Kodi (20 pcs)</option>
                                    <option value="bal">Bal / Karung</option>
                                </select>
                            </div>
                            <div>
                                <Label htmlFor="pt_mult">Isi per Pack (Pcs)</Label>
                                <Input
                                    id="pt_mult"
                                    type="number"
                                    min={1}
                                    value={tierForm.data.pcs_multiplier}
                                    onChange={(e) => tierForm.setData('pcs_multiplier', Number(e.target.value))}
                                />
                            </div>
                            <div>
                                <Label htmlFor="pt_price">Harga Tier / Pcs (Rp)</Label>
                                <Input
                                    id="pt_price"
                                    type="number"
                                    value={tierForm.data.tier_price_per_pcs_minor}
                                    onChange={(e) => tierForm.setData('tier_price_per_pcs_minor', Number(e.target.value))}
                                />
                            </div>
                            <div>
                                <Label htmlFor="pt_floor">Floor Price / Pcs (Rp)</Label>
                                <Input
                                    id="pt_floor"
                                    type="number"
                                    value={tierForm.data.floor_price_per_pcs_minor}
                                    onChange={(e) => tierForm.setData('floor_price_per_pcs_minor', Number(e.target.value))}
                                />
                            </div>
                        </div>
                        <Button type="submit" size="sm" disabled={tierForm.processing || !tierForm.data.product_style_id}>
                            Simpan Aturan Pack Tier
                        </Button>
                    </form>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                    <section className="rounded-lg border border-stone-200 bg-white p-4 text-xs dark:border-stone-800 dark:bg-stone-950">
                        <h2 className="mb-2 text-sm font-semibold">Daftar Pelanggan ({customers.length})</h2>
                        <div className="divide-y divide-stone-100 dark:divide-stone-800">
                            {customers.map((c) => (
                                <div key={c.id} className="flex justify-between py-2">
                                    <div>
                                        <div className="font-semibold">{c.name}</div>
                                        <div className="text-stone-500">
                                            {c.shop_name ?? '-'} · {c.phone}
                                        </div>
                                    </div>
                                    <div className="text-right tabular-nums">
                                        <div>Limit: {formatRupiah(c.credit_limit_minor)}</div>
                                        <div className="text-amber-700">
                                            Sisa Bon: {formatRupiah(c.current_outstanding_minor)}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="rounded-lg border border-stone-200 bg-white p-4 text-xs dark:border-stone-800 dark:bg-stone-950">
                        <h2 className="mb-2 text-sm font-semibold">Pack Tiers Aktif ({packTiers.length})</h2>
                        <div className="divide-y divide-stone-100 dark:divide-stone-800">
                            {packTiers.map((t) => (
                                <div key={t.id} className="flex justify-between py-2">
                                    <div>
                                        <div className="font-semibold">
                                            {t.style_name} ({t.uom_type.toUpperCase()} × {t.pcs_multiplier})
                                        </div>
                                        <div className="text-stone-500">
                                            {t.items.map((i) => i.sku).join(', ') || 'Semua varian'}
                                        </div>
                                    </div>
                                    <div className="text-right tabular-nums">
                                        <div>Tier: {formatRupiah(t.tier_price_per_pcs_minor)}</div>
                                        <div className="text-red-700">
                                            Floor: {formatRupiah(t.floor_price_per_pcs_minor)}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>
            </div>
        </AppLayout>
    );
}
