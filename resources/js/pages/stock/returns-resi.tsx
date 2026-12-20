import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { Head, useForm } from '@inertiajs/react';
import { ShieldAlert } from 'lucide-react';
import { FormEventHandler } from 'react';

type EvidenceRow = {
    id: string;
    platform_order_sn: string;
    tracking_number: string;
    channel_name: string;
    status: string;
    condition_notes: string | null;
    return_unboxing_media_url: string | null;
    inspected_at: string | null;
};

type ChannelOption = { id: string; account_name: string; channel_type: string };

interface ReturnsResiProps {
    evidences: EvidenceRow[];
    channels: ChannelOption[];
}

export default function ReturnsResiVaultPage({ evidences, channels }: ReturnsResiProps) {
    const form = useForm({
        sales_channel_id: channels[0]?.id ?? '',
        platform_order_sn: '',
        tracking_number: '',
        status: 'returned_intact',
        condition_notes: '',
        return_unboxing_media_url: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        form.post('/dashboard/stock/returns-resi', {
            onSuccess: () => form.reset('platform_order_sn', 'tracking_number', 'condition_notes', 'return_unboxing_media_url'),
        });
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Brankas Resi Retur COD', href: '/dashboard/stock/returns-resi' }]}>
            <Head title="Brankas Resi & Bukti Retur COD — Fashion OS" />

            <div className="mx-auto max-w-6xl space-y-6 p-6">
                <header className="border-b border-stone-200 pb-4 dark:border-stone-800">
                    <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-100">
                        <ShieldAlert className="h-6 w-6 text-amber-700" />
                        Brankas Scan Resi & Bukti Unboxing Retur COD
                    </h1>
                    <p className="text-sm text-stone-600 dark:text-stone-400">
                        Rekam nomor pesanan (`order_sn`), resi ekspedisi, & tautan bukti unboxing untuk menang klaim banding marketplace.
                    </p>
                </header>

                <form
                    onSubmit={submit}
                    className="grid gap-3 rounded-lg border border-stone-200 bg-white p-5 sm:grid-cols-3 dark:border-stone-800 dark:bg-stone-950"
                >
                    <div>
                        <Label htmlFor="platform_order_sn">No. Pesanan Marketplace (Order SN)</Label>
                        <Input
                            id="platform_order_sn"
                            value={form.data.platform_order_sn}
                            onChange={(e) => form.setData('platform_order_sn', e.target.value)}
                            placeholder="261215ABCDE123"
                            required
                        />
                    </div>
                    <div>
                        <Label htmlFor="tracking_number">No. Resi Ekspedisi</Label>
                        <Input
                            id="tracking_number"
                            value={form.data.tracking_number}
                            onChange={(e) => form.setData('tracking_number', e.target.value)}
                            placeholder="SPXID06123456789"
                            required
                        />
                    </div>
                    <div>
                        <Label htmlFor="status">Status Paket</Label>
                        <select
                            id="status"
                            value={form.data.status}
                            onChange={(e) => form.setData('status', e.target.value)}
                            className="w-full rounded-md border border-stone-300 bg-white px-2.5 py-2 text-sm dark:border-stone-700 dark:bg-stone-900"
                        >
                            <option value="shipped">Dikirim Keluar (Shipped)</option>
                            <option value="returned_intact">Retur COD — Kondisi Utuh</option>
                            <option value="returned_damaged">Retur COD — Rusak / Tukar Isi</option>
                            <option value="dispute_claimed">Sedang Banding Klaim Marketplace</option>
                        </select>
                    </div>
                    <div className="sm:col-span-2">
                        <Label htmlFor="condition_notes">Catatan Kondisi Paket</Label>
                        <Input
                            id="condition_notes"
                            value={form.data.condition_notes}
                            onChange={(e) => form.setData('condition_notes', e.target.value)}
                            placeholder="Segel plastik robek, isi sesuai / tidak sesuai..."
                        />
                    </div>
                    <div className="flex items-end">
                        <Button type="submit" className="w-full" disabled={form.processing}>
                            Simpan Bukti Resi
                        </Button>
                    </div>
                </form>

                <div className="overflow-x-auto rounded-lg border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-950">
                    <table className="w-full text-left text-xs">
                        <thead className="border-b border-stone-200 bg-stone-50 text-stone-600 dark:border-stone-800 dark:bg-stone-900">
                            <tr>
                                <th className="px-4 py-2.5">Order SN</th>
                                <th className="px-4 py-2.5">No. Resi</th>
                                <th className="px-4 py-2.5">Kanal</th>
                                <th className="px-4 py-2.5">Status</th>
                                <th className="px-4 py-2.5">Catatan Kondisi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                            {evidences.map((ev) => (
                                <tr key={ev.id}>
                                    <td className="px-4 py-2.5 font-mono font-semibold">{ev.platform_order_sn}</td>
                                    <td className="px-4 py-2.5 font-mono text-stone-600">{ev.tracking_number}</td>
                                    <td className="px-4 py-2.5">{ev.channel_name}</td>
                                    <td className="px-4 py-2.5 font-medium">{ev.status}</td>
                                    <td className="px-4 py-2.5 text-stone-600">{ev.condition_notes ?? '-'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}
