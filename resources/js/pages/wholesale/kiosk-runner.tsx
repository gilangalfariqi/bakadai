import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { Head, router, useForm } from '@inertiajs/react';
import { CheckCircle2 } from 'lucide-react';
import { FormEventHandler, useState } from 'react';

type RunnerRow = {
    id: string;
    status: string;
    from_warehouse?: { name: string };
    to_kiosk?: { name: string };
    items_json: Array<{ product_variant_id: string; qty_requested: number; qty_dispatched?: number; qty_received?: number; discrepancy_qty?: number }>;
};

interface KioskRunnerProps {
    warehouses: Array<{ id: string; code: string; name: string; type: string }>;
    variants: Array<{ id: string; label: string }>;
    requests: RunnerRow[];
}

export default function KioskRunnerPage({ warehouses, variants, requests }: KioskRunnerProps) {
    const [variantId, setVariantId] = useState(variants[0]?.id ?? '');
    const [qtyRequested, setQtyRequested] = useState(5);

    const createForm = useForm({
        from_warehouse_id: warehouses[0]?.id ?? '',
        to_kiosk_id: warehouses[1]?.id ?? warehouses[0]?.id ?? '',
    });

    const submitCreate: FormEventHandler = (e) => {
        e.preventDefault();
        if (!variantId) return;
        router.post('/dashboard/kiosk-runner', {
            from_warehouse_id: createForm.data.from_warehouse_id,
            to_kiosk_id: createForm.data.to_kiosk_id,
            items: [{ product_variant_id: variantId, qty_requested: qtyRequested }],
        });
    };

    const handleReceiveFull = (r: RunnerRow) => {
        const receivedMap: Record<string, number> = {};
        r.items_json.forEach((item) => {
            receivedMap[item.product_variant_id] = item.qty_dispatched ?? item.qty_requested;
        });
        router.post(`/dashboard/kiosk-runner/${r.id}/receive`, {
            received_quantities: receivedMap,
        });
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Runner Kios-Gudang', href: '/dashboard/kiosk-runner' }]}>
            <Head title="Runner Kios Display ↔ Gudang — Fashion OS" />

            <div className="mx-auto max-w-5xl space-y-6 p-6">
                <header className="border-b border-stone-200 pb-4 dark:border-stone-800">
                    <h1 className="text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-100">
                        Runner Permintaan Barang (Kios Display ↔ Gudang)
                    </h1>
                    <p className="text-sm text-stone-600 dark:text-stone-400">
                        Penjaga kios minta barang dari gudang → staf gudang kirim lewat runner → kios klik Terima (selisih otomatis tercatat).
                    </p>
                </header>

                <form
                    onSubmit={submitCreate}
                    className="grid gap-3 rounded-lg border border-stone-200 bg-white p-5 sm:grid-cols-5 dark:border-stone-800 dark:bg-stone-950"
                >
                    <div>
                        <Label htmlFor="rn_from">Dari Gudang</Label>
                        <select
                            id="rn_from"
                            value={createForm.data.from_warehouse_id}
                            onChange={(e) => createForm.setData('from_warehouse_id', e.target.value)}
                            className="w-full rounded-md border border-stone-300 bg-white px-2.5 py-2 text-sm dark:border-stone-700 dark:bg-stone-900"
                        >
                            {warehouses.map((w) => (
                                <option key={w.id} value={w.id}>
                                    {w.name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <Label htmlFor="rn_to">Ke Kios Tujuan</Label>
                        <select
                            id="rn_to"
                            value={createForm.data.to_kiosk_id}
                            onChange={(e) => createForm.setData('to_kiosk_id', e.target.value)}
                            className="w-full rounded-md border border-stone-300 bg-white px-2.5 py-2 text-sm dark:border-stone-700 dark:bg-stone-900"
                        >
                            {warehouses.map((w) => (
                                <option key={w.id} value={w.id}>
                                    {w.name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="sm:col-span-2">
                        <Label htmlFor="rn_var">Varian SKU</Label>
                        <select
                            id="rn_var"
                            value={variantId}
                            onChange={(e) => setVariantId(e.target.value)}
                            className="w-full rounded-md border border-stone-300 bg-white px-2.5 py-2 text-sm dark:border-stone-700 dark:bg-stone-900"
                        >
                            {variants.map((v) => (
                                <option key={v.id} value={v.id}>
                                    {v.label}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="flex items-end gap-2">
                        <div className="w-20">
                            <Label htmlFor="rn_qty">Qty</Label>
                            <Input
                                id="rn_qty"
                                type="number"
                                min={1}
                                value={qtyRequested}
                                onChange={(e) => setQtyRequested(Number(e.target.value))}
                            />
                        </div>
                        <Button type="submit" disabled={!variantId}>
                            Kirim
                        </Button>
                    </div>
                </form>

                <div className="divide-y divide-stone-100 rounded-lg border border-stone-200 bg-white dark:divide-stone-800 dark:border-stone-800 dark:bg-stone-950">
                    {requests.length === 0 ? (
                        <div className="p-6 text-center text-sm text-stone-500">
                            Belum ada permintaan runner kios-gudang.
                        </div>
                    ) : (
                        requests.map((r) => (
                            <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 p-4 text-sm">
                                <div>
                                    <div className="font-semibold text-stone-900 dark:text-stone-100">
                                        {r.from_warehouse?.name ?? 'Gudang'} → {r.to_kiosk?.name ?? 'Kios'}
                                    </div>
                                    <div className="text-xs text-stone-500">{r.items_json.length} item SKU</div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span
                                        className={`rounded px-2 py-0.5 text-xs font-semibold ${
                                            r.status === 'received_with_discrepancy'
                                                ? 'bg-red-100 text-red-900'
                                                : 'bg-stone-100 text-stone-800'
                                        }`}
                                    >
                                        {r.status}
                                    </span>
                                    {r.status === 'on_runner' && (
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            onClick={() => handleReceiveFull(r)}
                                        >
                                            <CheckCircle2 className="mr-1 h-3.5 w-3.5 text-emerald-700" />
                                            Terima di Kios
                                        </Button>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
