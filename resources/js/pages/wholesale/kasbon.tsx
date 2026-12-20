import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { Head, useForm } from '@inertiajs/react';
import { MessageCircle } from 'lucide-react';
import { FormEventHandler } from 'react';

type CreditAccountRow = {
    id: string;
    customer_id: string;
    customer_name: string;
    shop_name: string | null;
    phone: string;
    credit_limit_minor: number;
    current_outstanding_minor: number;
    overdue_amount_minor: number;
    wa_statement: string;
};

interface KasbonProps {
    accounts: CreditAccountRow[];
}

const formatRupiah = (amount: number): string =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);

export default function WholesaleKasbonPage({ accounts }: KasbonProps) {
    const payForm = useForm({
        customer_id: accounts[0]?.customer_id ?? '',
        amount_minor: 0,
        payment_method: 'bank_transfer',
    });

    const submitPayment: FormEventHandler = (e) => {
        e.preventDefault();
        payForm.post('/dashboard/wholesale/kasbon/pay', {
            onSuccess: () => payForm.reset('amount_minor'),
        });
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Buku Kasbon / Tempo', href: '/dashboard/wholesale/kasbon' }]}>
            <Head title="Buku Kasbon & Cicilan FIFO — Fashion OS" />

            <div className="mx-auto max-w-6xl space-y-6 p-6">
                <header className="border-b border-stone-200 pb-4 dark:border-stone-800">
                    <h1 className="text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-100">
                        Buku Kasbon, Nota Gantung & Cicilan Parsial (FIFO)
                    </h1>
                    <p className="text-sm text-stone-600 dark:text-stone-400">
                        Setiap transfer cicilan otomatis melunasi nota paling tua (FIFO) dan menjurnal pelunasan piutang AR.
                    </p>
                </header>

                <form
                    onSubmit={submitPayment}
                    className="grid gap-3 rounded-lg border border-stone-200 bg-white p-5 sm:grid-cols-4 dark:border-stone-800 dark:bg-stone-950"
                >
                    <div>
                        <Label htmlFor="kb_cust">Pelanggan Langganan</Label>
                        <select
                            id="kb_cust"
                            value={payForm.data.customer_id}
                            onChange={(e) => payForm.setData('customer_id', e.target.value)}
                            className="w-full rounded-md border border-stone-300 bg-white px-2.5 py-2 text-sm dark:border-stone-700 dark:bg-stone-900"
                        >
                            {accounts.map((a) => (
                                <option key={a.customer_id} value={a.customer_id}>
                                    {a.customer_name} ({formatRupiah(a.current_outstanding_minor)})
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <Label htmlFor="kb_amt">Nominal Cicilan Masuk (Rp)</Label>
                        <Input
                            id="kb_amt"
                            type="number"
                            min={1}
                            value={payForm.data.amount_minor}
                            onChange={(e) => payForm.setData('amount_minor', Number(e.target.value))}
                            className="tabular-nums"
                            required
                        />
                    </div>
                    <div>
                        <Label htmlFor="kb_method">Metode Bayar</Label>
                        <select
                            id="kb_method"
                            value={payForm.data.payment_method}
                            onChange={(e) => payForm.setData('payment_method', e.target.value)}
                            className="w-full rounded-md border border-stone-300 bg-white px-2.5 py-2 text-sm dark:border-stone-700 dark:bg-stone-900"
                        >
                            <option value="bank_transfer">Transfer Bank</option>
                            <option value="cash">Tunai</option>
                            <option value="qris">QRIS</option>
                        </select>
                    </div>
                    <div className="flex items-end">
                        <Button type="submit" className="w-full" disabled={payForm.processing || !payForm.data.customer_id}>
                            Catat Cicilan FIFO
                        </Button>
                    </div>
                </form>

                <div className="overflow-x-auto rounded-lg border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-950">
                    <table className="w-full text-left text-xs">
                        <thead className="border-b border-stone-200 bg-stone-50 text-stone-600 dark:border-stone-800 dark:bg-stone-900">
                            <tr>
                                <th className="px-4 py-2.5">Langganan / Toko</th>
                                <th className="px-4 py-2.5 text-right">Limit Kasbon</th>
                                <th className="px-4 py-2.5 text-right">Sisa Tagihan</th>
                                <th className="px-4 py-2.5 text-right">Rekap WA</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                            {accounts.map((acc) => (
                                <tr key={acc.id}>
                                    <td className="px-4 py-2.5">
                                        <div className="font-semibold text-stone-900 dark:text-stone-100">
                                            {acc.customer_name}
                                        </div>
                                        <div className="text-stone-500">
                                            {acc.shop_name ?? '-'} · {acc.phone}
                                        </div>
                                    </td>
                                    <td className="px-4 py-2.5 text-right tabular-nums">
                                        {formatRupiah(acc.credit_limit_minor)}
                                    </td>
                                    <td className="px-4 py-2.5 text-right font-bold tabular-nums text-amber-800 dark:text-amber-400">
                                        {formatRupiah(acc.current_outstanding_minor)}
                                    </td>
                                    <td className="px-4 py-2.5 text-right">
                                        <a
                                            href={`https://wa.me/${acc.phone.replace(/\D/g, '')}?text=${encodeURIComponent(acc.wa_statement)}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center gap-1 rounded-md border border-emerald-700 px-2.5 py-1 text-xs font-medium text-emerald-800 hover:bg-emerald-50"
                                        >
                                            <MessageCircle className="h-3.5 w-3.5" />
                                            Kirim Rekap WA
                                        </a>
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
