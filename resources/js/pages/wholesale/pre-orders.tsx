import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { Head, router, useForm } from '@inertiajs/react';
import { CheckCircle2, Clock } from 'lucide-react';
import { FormEventHandler } from 'react';

type PreOrderRow = {
    id: string;
    customer_name: string;
    customer_phone: string;
    sku: string;
    style_name: string;
    color_name: string;
    size_code: string;
    qty_ordered: number;
    dp_paid_minor: number;
    remaining_minor: number;
    expected_ready_date: string | null;
    status: string;
};

interface PreOrdersProps {
    preOrders: PreOrderRow[];
    customers: Array<{ id: string; name: string; phone: string }>;
    variants: Array<{ id: string; label: string; retail_price_minor: number }>;
    warehouses: Array<{ id: string; name: string }>;
}

const formatRupiah = (amount: number): string =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);

export default function PreOrdersPage({ preOrders, customers, variants, warehouses }: PreOrdersProps) {
    const form = useForm({
        customer_id: customers[0]?.id ?? '',
        product_variant_id: variants[0]?.id ?? '',
        qty_ordered: 1,
        dp_paid_minor: 100000,
        remaining_minor: 150000,
        expected_ready_date: '',
        payment_account_code: '1120',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        form.post('/dashboard/wholesale/pre-orders', { preserveScroll: true });
    };

    const fulfill = (poId: string) => {
        if (!warehouses[0]) return;
        router.post(`/dashboard/wholesale/pre-orders/${poId}/fulfill`, {
            warehouse_id: warehouses[0].id,
            payment_account_code: '1120',
        });
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Pre-Order & DP Waiting List', href: '/dashboard/wholesale/pre-orders' }]}>
            <Head title="Pre-Order (PO) & DP Pelanggan — Fashion OS" />

            <div className="mx-auto max-w-6xl space-y-6 p-6">
                <header className="border-b border-stone-200 pb-4 dark:border-stone-800">
                    <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-100">
                        <Clock className="h-6 w-6 text-emerald-700" />
                        Pre-Order (PO) &amp; DP Waiting List Manager
                    </h1>
                    <p className="text-sm text-stone-600 dark:text-stone-400">
                        DP masuk ke akun Uang Muka PO (`2120`), baru diakui sebagai omset &amp; potong stok saat pelunasan &amp; kirim.
                    </p>
                </header>

                <form
                    onSubmit={submit}
                    className="grid gap-3 rounded-lg border border-stone-200 bg-white p-5 sm:grid-cols-3 dark:border-stone-800 dark:bg-stone-950"
                >
                    <div>
                        <Label htmlFor="po_cust">Pelanggan</Label>
                        <select
                            id="po_cust"
                            value={form.data.customer_id}
                            onChange={(e) => form.setData('customer_id', e.target.value)}
                            className="w-full rounded-md border border-stone-300 bg-white px-2.5 py-2 text-sm dark:border-stone-700 dark:bg-stone-900"
                        >
                            {customers.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.name} ({c.phone})
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="sm:col-span-2">
                        <Label htmlFor="po_var">Varian SKU</Label>
                        <select
                            id="po_var"
                            value={form.data.product_variant_id}
                            onChange={(e) => form.setData('product_variant_id', e.target.value)}
                            className="w-full rounded-md border border-stone-300 bg-white px-2.5 py-2 text-sm dark:border-stone-700 dark:bg-stone-900"
                        >
                            {variants.map((v) => (
                                <option key={v.id} value={v.id}>
                                    {v.label}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <Label htmlFor="po_qty">Qty PO (Pcs)</Label>
                        <Input
                            id="po_qty"
                            type="number"
                            min={1}
                            value={form.data.qty_ordered}
                            onChange={(e) => form.setData('qty_ordered', Number(e.target.value))}
                        />
                    </div>
                    <div>
                        <Label htmlFor="po_dp">DP Dibayar (Rp)</Label>
                        <Input
                            id="po_dp"
                            type="number"
                            min={0}
                            value={form.data.dp_paid_minor}
                            onChange={(e) => form.setData('dp_paid_minor', Number(e.target.value))}
                        />
                    </div>
                    <div>
                        <Label htmlFor="po_rem">Sisa Pelunasan (Rp)</Label>
                        <Input
                            id="po_rem"
                            type="number"
                            min={0}
                            value={form.data.remaining_minor}
                            onChange={(e) => form.setData('remaining_minor', Number(e.target.value))}
                        />
                    </div>
                    <div className="sm:col-span-3 flex justify-end">
                        <Button type="submit" disabled={form.processing || !form.data.customer_id || !form.data.product_variant_id}>
                            Simpan Antrean PO &amp; Jurnal DP
                        </Button>
                    </div>
                </form>

                <div className="overflow-x-auto rounded-lg border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-950">
                    <table className="w-full text-left text-xs">
                        <thead className="border-b border-stone-200 bg-stone-50 text-stone-600 dark:border-stone-800 dark:bg-stone-900">
                            <tr>
                                <th className="px-4 py-2.5">Pelanggan</th>
                                <th className="px-4 py-2.5">SKU &amp; Artikel</th>
                                <th className="px-4 py-2.5 text-right">Qty</th>
                                <th className="px-4 py-2.5 text-right">DP / Sisa</th>
                                <th className="px-4 py-2.5">Status</th>
                                <th className="px-4 py-2.5 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                            {preOrders.map((po) => (
                                <tr key={po.id}>
                                    <td className="px-4 py-2.5 font-semibold">{po.customer_name}</td>
                                    <td className="px-4 py-2.5">
                                        <span className="font-mono font-semibold">{po.sku}</span> · {po.style_name} (
                                        {po.color_name}/{po.size_code})
                                    </td>
                                    <td className="px-4 py-2.5 text-right tabular-nums">{po.qty_ordered}</td>
                                    <td className="px-4 py-2.5 text-right tabular-nums">
                                        DP {formatRupiah(po.dp_paid_minor)} · Sisa {formatRupiah(po.remaining_minor)}
                                    </td>
                                    <td className="px-4 py-2.5 font-medium uppercase">{po.status}</td>
                                    <td className="px-4 py-2.5 text-right">
                                        {po.status !== 'completed' && (
                                            <Button type="button" size="sm" variant="outline" onClick={() => fulfill(po.id)}>
                                                <CheckCircle2 className="mr-1 h-3.5 w-3.5 text-emerald-700" />
                                                Lunasi &amp; Kirim
                                            </Button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}
