import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { Head, useForm } from '@inertiajs/react';
import { Printer, Truck } from 'lucide-react';
import { FormEventHandler } from 'react';

type CargoDispatchRow = {
    id: string;
    cargo_provider_name: string;
    recipient_shop_name: string;
    destination_city: string;
    koli_total: number;
    total_pcs: number;
    porter_fee_minor: number;
    porter_charged_to: string;
    sales_order?: { order_number: string };
};

interface CargoLabelsProps {
    dispatches: CargoDispatchRow[];
    orders: Array<{ id: string; order_number: string; grand_total_minor: number }>;
}

export default function CargoLabelsPage({ dispatches, orders }: CargoLabelsProps) {
    const form = useForm({
        sales_order_id: orders[0]?.id ?? '',
        cargo_provider_name: 'MEX BARLIAN CARGO',
        recipient_shop_name: '',
        destination_city: '',
        koli_total: 3,
        total_pcs: 60,
        porter_fee_minor: 25000,
        porter_charged_to: 'buyer',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        form.post('/dashboard/wholesale/cargo-labels', {
            onSuccess: () => form.reset('recipient_shop_name', 'destination_city'),
        });
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Label Karung Kargo', href: '/dashboard/wholesale/cargo-labels' }]}>
            <Head title="Cetak Label Karung Kargo (Koli 1/3) — Fashion OS" />

            <div className="mx-auto max-w-6xl space-y-6 p-6">
                <header className="flex items-center justify-between border-b border-stone-200 pb-4 print:hidden dark:border-stone-800">
                    <div>
                        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-100">
                            <Truck className="h-6 w-6 text-emerald-700" />
                            Label Karung Kargo (`KOLI 1 DARI 3`) & Biaya Porter
                        </h1>
                        <p className="text-sm text-stone-600 dark:text-stone-400">
                            Cetak huruf ekstra besar agar tidak tertukar di ekspedisi kargo darat/laut.
                        </p>
                    </div>
                    <Button type="button" variant="outline" onClick={() => window.print()}>
                        <Printer className="mr-1.5 h-4 w-4" />
                        Cetak Label Koli
                    </Button>
                </header>

                <form
                    onSubmit={submit}
                    className="grid gap-3 rounded-lg border border-stone-200 bg-white p-5 sm:grid-cols-4 print:hidden dark:border-stone-800 dark:bg-stone-950"
                >
                    <div>
                        <Label htmlFor="cg_order">No. Nota Grosir</Label>
                        <select
                            id="cg_order"
                            value={form.data.sales_order_id}
                            onChange={(e) => form.setData('sales_order_id', e.target.value)}
                            className="w-full rounded-md border border-stone-300 bg-white px-2.5 py-2 text-sm dark:border-stone-700 dark:bg-stone-900"
                        >
                            {orders.map((o) => (
                                <option key={o.id} value={o.id}>
                                    {o.order_number}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <Label htmlFor="cg_provider">Nama Ekspedisi Kargo</Label>
                        <Input
                            id="cg_provider"
                            value={form.data.cargo_provider_name}
                            onChange={(e) => form.setData('cargo_provider_name', e.target.value)}
                            required
                        />
                    </div>
                    <div>
                        <Label htmlFor="cg_shop">Toko Penerima</Label>
                        <Input
                            id="cg_shop"
                            value={form.data.recipient_shop_name}
                            onChange={(e) => form.setData('recipient_shop_name', e.target.value)}
                            placeholder="TOKO BERKAH BUSANA"
                            required
                        />
                    </div>
                    <div>
                        <Label htmlFor="cg_city">Kota Tujuan</Label>
                        <Input
                            id="cg_city"
                            value={form.data.destination_city}
                            onChange={(e) => form.setData('destination_city', e.target.value)}
                            placeholder="MAKASSAR"
                            required
                        />
                    </div>
                    <div>
                        <Label htmlFor="cg_koli">Jumlah Karung (Koli)</Label>
                        <Input
                            id="cg_koli"
                            type="number"
                            min={1}
                            value={form.data.koli_total}
                            onChange={(e) => form.setData('koli_total', Number(e.target.value))}
                        />
                    </div>
                    <div>
                        <Label htmlFor="cg_pcs">Total Pcs</Label>
                        <Input
                            id="cg_pcs"
                            type="number"
                            min={1}
                            value={form.data.total_pcs}
                            onChange={(e) => form.setData('total_pcs', Number(e.target.value))}
                        />
                    </div>
                    <div>
                        <Label htmlFor="cg_porter">Ongkos Porter (Rp)</Label>
                        <Input
                            id="cg_porter"
                            type="number"
                            min={0}
                            value={form.data.porter_fee_minor}
                            onChange={(e) => form.setData('porter_fee_minor', Number(e.target.value))}
                        />
                    </div>
                    <div className="flex items-end">
                        <Button type="submit" className="w-full" disabled={form.processing || !form.data.sales_order_id}>
                            Buat Label Karung
                        </Button>
                    </div>
                </form>

                <div className="grid gap-4 md:grid-cols-2 print:grid-cols-1">
                    {dispatches.map((d) =>
                        Array.from({ length: d.koli_total }, (_, idx) => (
                            <div
                                key={`${d.id}-${idx}`}
                                className="rounded-lg border-2 border-stone-900 bg-white p-6 text-stone-900 print:break-after-page"
                            >
                                <div className="text-xs font-bold uppercase tracking-widest text-stone-600">
                                    EKSPEDISI: {d.cargo_provider_name}
                                </div>
                                <div className="mt-2 text-2xl font-black uppercase">
                                    KEPADA: {d.recipient_shop_name} — {d.destination_city}
                                </div>
                                <div className="mt-4 inline-block rounded bg-stone-900 px-4 py-2 text-xl font-black text-white">
                                    KOLI: {idx + 1} DARI {d.koli_total}
                                </div>
                                <div className="mt-3 text-sm font-semibold">
                                    ISI TOTAL: {d.total_pcs} PCS ({(d.total_pcs / 20).toFixed(1)} KODI) · NOTA #
                                    {d.sales_order?.order_number ?? '-'}
                                </div>
                            </div>
                        )),
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
