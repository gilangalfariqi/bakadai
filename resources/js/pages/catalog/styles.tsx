import { GlassCard } from '@/components/glass-card';
import HangtagThermalPrinter, { HangtagVariantItem } from '@/components/hangtag-thermal-printer';
import MatrixOrderGrid from '@/components/matrix-order-grid';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { Head, router, useForm } from '@inertiajs/react';
import { Barcode, Grid3X3, PackagePlus, Plus } from 'lucide-react';
import { FormEventHandler, useState } from 'react';

type StyleItem = {
    id: string;
    style_code: string;
    name: string;
    category: string;
    size_scale: string;
    base_cost_minor: number | null;
    retail_price_minor: number;
    wholesale_price_minor: number;
    colorways: Array<{ id: string; color_code: string; color_name: string; hex_code: string }>;
    variants: Array<{
        id: string;
        sku: string;
        short_code: string;
        barcode: string;
        color_name: string;
        hex_code: string;
        size_code: string;
        size_sort_order: number;
        is_core_size: boolean;
        retail_price_minor: number;
        avg_unit_cost_minor: number | null;
    }>;
};

type BundleListItem = {
    id: string;
    bundle_sku: string;
    short_code: string;
    name: string;
    bundle_price_minor: number;
    items: Array<{ variant_id: string; sku: string; style_name: string; size_code: string; qty_per_bundle: number }>;
};

interface CatalogStylesProps {
    styles: StyleItem[];
    bundles: BundleListItem[];
    canViewCogs: boolean;
}

const formatRupiah = (amount: number): string =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);

export default function CatalogStylesPage({ styles, bundles, canViewCogs }: CatalogStylesProps) {
    const [selectedStyleId, setSelectedStyleId] = useState<string | null>(styles[0]?.id ?? null);
    const [matrixQuantities, setMatrixQuantities] = useState<Record<string, number>>({});
    const [printItems, setPrintItems] = useState<HangtagVariantItem[]>([]);
    const [customMatrixStyleId, setCustomMatrixStyleId] = useState<string | null>(null);
    const [matrixColorsInput, setMatrixColorsInput] = useState<string>('');
    const [matrixSizesInput, setMatrixSizesInput] = useState<string>('S, M, L, XL');

    const allVariants = styles.flatMap((s) =>
        s.variants.map((v) => ({
            id: v.id,
            label: `${v.short_code} — ${s.name} (${v.color_name} / ${v.size_code})`,
        })),
    );

    const bundleForm = useForm({
        bundle_sku: '',
        short_code: '',
        name: '',
        bundle_price_minor: 0,
        item_variant_id: allVariants[0]?.id ?? '',
        item_qty: 2,
    });

    const styleForm = useForm({
        style_code: '',
        name: '',
        category: 'KEMEJA',
        size_scale: 'alpha_standard',
        base_cost_minor: 0,
        retail_price_minor: 0,
        wholesale_price_minor: 0,
    });

    const submitStyle: FormEventHandler = (e) => {
        e.preventDefault();
        styleForm.post('/dashboard/styles', {
            onSuccess: () => styleForm.reset('style_code', 'name'),
        });
    };

    const handleCustomGenerateMatrix: FormEventHandler = (e) => {
        e.preventDefault();
        if (!customMatrixStyleId) {
            return;
        }
        const colorways = matrixColorsInput
            .split(',')
            .map((part) => part.trim())
            .filter(Boolean)
            .map((part) => {
                const [code, name, hex] = part.split(':').map((s) => s.trim());
                return {
                    color_code: (code || 'CLR').toUpperCase().slice(0, 8),
                    color_name: name || code || 'Warna',
                    hex_code: hex || '#1F2937',
                };
            });
        const sizes = matrixSizesInput
            .split(',')
            .map((s) => s.trim().toUpperCase())
            .filter(Boolean);

        if (colorways.length === 0 || sizes.length === 0) {
            return;
        }

        router.post(
            `/dashboard/styles/${customMatrixStyleId}/matrix`,
            { colorways, sizes },
            { onSuccess: () => setCustomMatrixStyleId(null) },
        );
    };

    const submitBundle: FormEventHandler = (e) => {
        e.preventDefault();
        if (!bundleForm.data.item_variant_id) {
            return;
        }
        router.post(
            '/dashboard/bundles',
            {
                bundle_sku: bundleForm.data.bundle_sku,
                short_code: bundleForm.data.short_code,
                name: bundleForm.data.name,
                bundle_price_minor: bundleForm.data.bundle_price_minor,
                items: [
                    {
                        product_variant_id: bundleForm.data.item_variant_id,
                        qty_per_bundle: bundleForm.data.item_qty,
                    },
                ],
            },
            {
                preserveScroll: true,
                onSuccess: () => bundleForm.reset('bundle_sku', 'short_code', 'name'),
            },
        );
    };

    const activeStyle = styles.find((s) => s.id === selectedStyleId) ?? styles[0] ?? null;
    const activeSizes = activeStyle
        ? Array.from(new Set(activeStyle.variants.map((v) => v.size_code)))
        : ['S', 'M', 'L', 'XL'];

    return (
        <AppLayout breadcrumbs={[{ title: 'Katalog & Matriks SKU', href: '/dashboard/styles' }]}>
            <Head title="Katalog Artikel & 3D SKU Matrix — Fashion OS" />

            <div className="mx-auto max-w-6xl space-y-6 p-6">
                <GlassCard className="p-5 sm:p-6" variant="elevated">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                                Katalog Artikel & 3D SKU Matrix
                            </h1>
                            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                                Kelola Kode Barang Pintar, Short Code Live (`#04SL`), Barcode EAN-13, & Paket Bundling.
                            </p>
                        </div>
                        <div className="glass-pill rounded-full px-3.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                            {styles.length} Artikel · {allVariants.length} Varian SKU
                        </div>
                    </div>
                </GlassCard>

                <form
                    onSubmit={submitStyle}
                    className="grid gap-3 rounded-lg border border-stone-200 bg-white p-4 sm:grid-cols-6 dark:border-stone-800 dark:bg-stone-950"
                >
                    <div className="sm:col-span-1">
                        <Label htmlFor="style_code">Kode Artikel</Label>
                        <Input
                            id="style_code"
                            value={styleForm.data.style_code}
                            onChange={(e) => styleForm.setData('style_code', e.target.value)}
                            placeholder="KLM-RY27-004"
                            required
                        />
                    </div>
                    <div className="sm:col-span-2">
                        <Label htmlFor="style_name">Nama Artikel</Label>
                        <Input
                            id="style_name"
                            value={styleForm.data.name}
                            onChange={(e) => styleForm.setData('name', e.target.value)}
                            placeholder="Kemeja Linen Oversize"
                            required
                        />
                    </div>
                    <div className="sm:col-span-1">
                        <Label htmlFor="retail_price">Harga Retail (Rp)</Label>
                        <Input
                            id="retail_price"
                            type="number"
                            value={styleForm.data.retail_price_minor}
                            onChange={(e) => styleForm.setData('retail_price_minor', Number(e.target.value))}
                            required
                        />
                    </div>
                    {canViewCogs && (
                        <div className="sm:col-span-1">
                            <Label htmlFor="base_cost">HPP Awal (Rp)</Label>
                            <Input
                                id="base_cost"
                                type="number"
                                value={styleForm.data.base_cost_minor}
                                onChange={(e) => styleForm.setData('base_cost_minor', Number(e.target.value))}
                                required
                            />
                        </div>
                    )}
                    <div className="flex items-end sm:col-span-1">
                        <Button type="submit" className="w-full" disabled={styleForm.processing}>
                            <Plus className="mr-1 h-4 w-4" />
                            Tambah
                        </Button>
                    </div>
                </form>

                <div className="space-y-4">
                    {styles.map((style) => (
                        <section
                            key={style.id}
                            className="rounded-lg border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-950"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-3 dark:border-stone-800">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="rounded bg-stone-100 px-2 py-0.5 font-mono text-xs font-semibold text-stone-800 dark:bg-stone-800 dark:text-stone-200">
                                            {style.style_code}
                                        </span>
                                        <h2 className="text-base font-semibold text-stone-900 dark:text-stone-100">
                                            {style.name}
                                        </h2>
                                    </div>
                                    <p className="mt-1 text-xs tabular-nums text-stone-600 dark:text-stone-400">
                                        Retail: {formatRupiah(style.retail_price_minor)} · Grosir:{' '}
                                        {formatRupiah(style.wholesale_price_minor)}
                                        {canViewCogs && style.base_cost_minor !== null
                                            ? ` · HPP: ${formatRupiah(style.base_cost_minor)}`
                                            : ''}
                                    </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant={customMatrixStyleId === style.id ? 'default' : 'outline'}
                                        onClick={() =>
                                            setCustomMatrixStyleId(customMatrixStyleId === style.id ? null : style.id)
                                        }
                                    >
                                        <Grid3X3 className="mr-1.5 h-3.5 w-3.5" />
                                        Generate Matriks 3D
                                    </Button>
                                    {style.variants.length > 0 && (
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            onClick={() =>
                                                setPrintItems(
                                                    style.variants.map((v) => ({
                                                        id: v.id,
                                                        sku: v.sku,
                                                        short_code: v.short_code,
                                                        barcode: v.barcode,
                                                        style_name: style.name,
                                                        color_name: v.color_name,
                                                        size_code: v.size_code,
                                                        retail_price_minor: v.retail_price_minor,
                                                    })),
                                                )
                                            }
                                        >
                                            <Barcode className="mr-1.5 h-3.5 w-3.5" />
                                            Cetak Hangtag ({style.variants.length})
                                        </Button>
                                    )}
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant={selectedStyleId === style.id ? 'default' : 'ghost'}
                                        onClick={() => setSelectedStyleId(style.id)}
                                    >
                                        Buka Grid
                                    </Button>
                                </div>
                            </div>

                            {customMatrixStyleId === style.id && (
                                <form
                                    onSubmit={handleCustomGenerateMatrix}
                                    className="mt-3 grid gap-3 rounded-md border border-emerald-200 bg-emerald-50/40 p-3 sm:grid-cols-6 dark:border-emerald-900 dark:bg-emerald-950/20"
                                >
                                    <div className="sm:col-span-3">
                                        <Label htmlFor={`colors-${style.id}`}>Warna (Kode:Nama:#Hex dipisah koma)</Label>
                                        <Input
                                            id={`colors-${style.id}`}
                                            value={matrixColorsInput}
                                            onChange={(e) => setMatrixColorsInput(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="sm:col-span-2">
                                        <Label htmlFor={`sizes-${style.id}`}>Ukuran (pisah koma)</Label>
                                        <Input
                                            id={`sizes-${style.id}`}
                                            value={matrixSizesInput}
                                            onChange={(e) => setMatrixSizesInput(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="flex items-end sm:col-span-1">
                                        <Button type="submit" size="sm" className="w-full">
                                            Sinkron SKU
                                        </Button>
                                    </div>
                                </form>
                            )}

                            {style.variants.length > 0 && (
                                <div className="mt-3 overflow-x-auto">
                                    <table className="w-full text-left text-xs">
                                        <thead className="border-b border-stone-200 text-stone-500 dark:border-stone-800">
                                            <tr>
                                                <th className="py-1.5 pr-3">SKU</th>
                                                <th className="py-1.5 pr-3">Short Code</th>
                                                <th className="py-1.5 pr-3">Barcode EAN-13</th>
                                                <th className="py-1.5 pr-3">Warna</th>
                                                <th className="py-1.5 pr-3">Ukuran</th>
                                                <th className="py-1.5 text-right">Harga Retail</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                                            {style.variants.map((v) => (
                                                <tr key={v.id}>
                                                    <td className="py-1.5 pr-3 font-mono font-medium text-stone-900 dark:text-stone-100">
                                                        {v.sku}
                                                    </td>
                                                    <td className="py-1.5 pr-3 font-mono text-emerald-800 dark:text-emerald-400">
                                                        {v.short_code}
                                                    </td>
                                                    <td className="py-1.5 pr-3 font-mono text-stone-600 dark:text-stone-400">
                                                        {v.barcode}
                                                    </td>
                                                    <td className="py-1.5 pr-3">
                                                        <span className="inline-flex items-center gap-1.5">
                                                            <span
                                                                className="h-2.5 w-2.5 rounded-full border border-stone-300"
                                                                style={{ backgroundColor: v.hex_code }}
                                                            />
                                                            {v.color_name}
                                                        </span>
                                                    </td>
                                                    <td className="py-1.5 pr-3 font-semibold">
                                                        {v.size_code}
                                                        {v.is_core_size && (
                                                            <span className="ml-1 rounded bg-amber-100 px-1 text-[10px] text-amber-900">
                                                                Inti
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="py-1.5 text-right tabular-nums">
                                                        {formatRupiah(v.retail_price_minor)}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>
                    ))}
                </div>

                {activeStyle && activeStyle.colorways.length > 0 && (
                    <MatrixOrderGrid
                        colorways={activeStyle.colorways}
                        sizes={activeSizes}
                        values={matrixQuantities}
                        onChange={setMatrixQuantities}
                    />
                )}

                {printItems.length > 0 && (
                    <HangtagThermalPrinter brandName="Fashion OS" items={printItems} />
                )}

                <section className="space-y-4 rounded-lg border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-950">
                    <div className="flex items-center gap-2">
                        <PackagePlus className="h-4 w-4 text-emerald-700" />
                        <h2 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                            Paket Bundling &amp; Promo Couple ({bundles.length})
                        </h2>
                    </div>

                    {allVariants.length > 0 && (
                        <form onSubmit={submitBundle} className="grid gap-3 border-b border-stone-100 pb-4 sm:grid-cols-6 dark:border-stone-800">
                            <div>
                                <Label htmlFor="bnd_sku">SKU Bundling</Label>
                                <Input
                                    id="bnd_sku"
                                    value={bundleForm.data.bundle_sku}
                                    onChange={(e) => bundleForm.setData('bundle_sku', e.target.value)}
                                    placeholder="BND-CPL-01"
                                    required
                                />
                            </div>
                            <div>
                                <Label htmlFor="bnd_short">Short Code</Label>
                                <Input
                                    id="bnd_short"
                                    value={bundleForm.data.short_code}
                                    onChange={(e) => bundleForm.setData('short_code', e.target.value)}
                                    placeholder="#B01"
                                    required
                                />
                            </div>
                            <div>
                                <Label htmlFor="bnd_name">Nama Paket</Label>
                                <Input
                                    id="bnd_name"
                                    value={bundleForm.data.name}
                                    onChange={(e) => bundleForm.setData('name', e.target.value)}
                                    placeholder="Paket Couple 2 Pcs"
                                    required
                                />
                            </div>
                            <div className="sm:col-span-2">
                                <Label htmlFor="bnd_var">Varian Isi Paket</Label>
                                <select
                                    id="bnd_var"
                                    value={bundleForm.data.item_variant_id}
                                    onChange={(e) => bundleForm.setData('item_variant_id', e.target.value)}
                                    className="w-full rounded-md border border-stone-300 bg-white px-2.5 py-2 text-sm dark:border-stone-700 dark:bg-stone-900"
                                >
                                    {allVariants.map((v) => (
                                        <option key={v.id} value={v.id}>
                                            {v.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <Label htmlFor="bnd_price">Harga Paket (Rp)</Label>
                                <Input
                                    id="bnd_price"
                                    type="number"
                                    min={1}
                                    value={bundleForm.data.bundle_price_minor}
                                    onChange={(e) => bundleForm.setData('bundle_price_minor', Number(e.target.value))}
                                    className="tabular-nums"
                                    required
                                />
                            </div>
                            <div className="flex items-end gap-2 sm:col-span-6">
                                <div className="w-28">
                                    <Label htmlFor="bnd_qty">Qty / Paket</Label>
                                    <Input
                                        id="bnd_qty"
                                        type="number"
                                        min={1}
                                        value={bundleForm.data.item_qty}
                                        onChange={(e) => bundleForm.setData('item_qty', Number(e.target.value))}
                                        className="tabular-nums"
                                    />
                                </div>
                                <Button type="submit" size="sm">
                                    Simpan Paket Bundling
                                </Button>
                            </div>
                        </form>
                    )}

                    {bundles.length > 0 && (
                        <div className="divide-y divide-stone-100 dark:divide-stone-800">
                            {bundles.map((b) => (
                                <div key={b.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                                    <div>
                                        <span className="mr-2 font-mono text-xs font-semibold text-emerald-800">
                                            {b.short_code}
                                        </span>
                                        <span className="font-medium text-stone-900 dark:text-stone-100">{b.name}</span>
                                        <div className="text-xs text-stone-500">
                                            Isi: {b.items.map((i) => `${i.qty_per_bundle}× ${i.sku}`).join(', ')}
                                        </div>
                                    </div>
                                    <div className="font-semibold tabular-nums text-stone-900 dark:text-stone-100">
                                        {formatRupiah(b.bundle_price_minor)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </AppLayout>
    );
}
