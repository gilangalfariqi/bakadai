import { GlassCard } from '@/components/glass-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { Head, router, useForm } from '@inertiajs/react';
import { Minus, Plus, RefreshCw, ScanBarcode, ShieldCheck, Store, Trash2, Wifi, WifiOff } from 'lucide-react';
import { FormEventHandler, useEffect, useState } from 'react';

type WarehouseOption = { id: string; code: string; name: string; type: string };
type CustomerOption = {
    id: string;
    name: string;
    shop_name: string | null;
    credit_account?: { credit_limit_minor: number; current_outstanding_minor: number; overdue_amount_minor: number } | null;
};
type LookupVariant = {
    id: string;
    sku: string;
    shortCode: string;
    styleName: string;
    colorName: string;
    sizeCode: string;
    retailPriceMinor: number;
    wholesalePriceMinor: number;
};
type CartLine = {
    variant: LookupVariant;
    qty: number;
    negotiatedPrice: number;
};

interface PosCashierProps {
    warehouses: WarehouseOption[];
    customers: CustomerOption[];
    recentOrders: Array<{
        id: string;
        order_number: string;
        grand_total_minor: number;
        paid_minor: number;
        outstanding_minor: number;
        payment_status: string;
        is_offline_sync: boolean;
    }>;
}

const OFFLINE_QUEUE_KEY = 'fos_offline_pos_queue_v1';

const formatRupiah = (amount: number): string =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);

export default function PosCashierPage({ warehouses, customers, recentOrders }: PosCashierProps) {
    const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
    const [queuedCount, setQueuedCount] = useState(0);
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<LookupVariant[]>([]);
    const [cart, setCart] = useState<CartLine[]>([]);
    const [warehouseId, setWarehouseId] = useState(warehouses[0]?.id ?? '');
    const [customerId, setCustomerId] = useState('');
    const [orderType, setOrderType] = useState<'pos_retail' | 'wholesale_pasar'>('pos_retail');
    const [cashPaid, setCashPaid] = useState(0);
    const [qrisPaid, setQrisPaid] = useState(0);
    const [ownerPin, setOwnerPin] = useState('');

    const closingForm = useForm({
        warehouse_id: warehouses[0]?.id ?? '',
        actual_cash_minor: 0,
        notes: '',
    });

    useEffect(() => {
        const updateStatus = () => setIsOnline(navigator.onLine);
        window.addEventListener('online', updateStatus);
        window.addEventListener('offline', updateStatus);
        const existing = JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY) ?? '[]') as unknown[];
        setQueuedCount(existing.length);
        return () => {
            window.removeEventListener('online', updateStatus);
            window.removeEventListener('offline', updateStatus);
        };
    }, []);

    const searchVariant = async (q: string) => {
        setQuery(q);
        if (q.trim().length < 2) {
            setResults([]);
            return;
        }
        const res = await fetch(`/internal/variants/lookup?q=${encodeURIComponent(q.trim())}`);
        if (res.ok) {
            const payload = (await res.json()) as { items: LookupVariant[] };
            setResults(payload.items);
        }
    };

    const addToCart = (v: LookupVariant) => {
        setCart((prev) => {
            const idx = prev.findIndex((c) => c.variant.id === v.id);
            if (idx >= 0) {
                const next = [...prev];
                next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
                return next;
            }
            const unitPrice = orderType === 'wholesale_pasar' ? v.wholesalePriceMinor : v.retailPriceMinor;
            return [...prev, { variant: v, qty: 1, negotiatedPrice: unitPrice }];
        });
        setQuery('');
        setResults([]);
    };

    const updateQty = (idx: number, delta: number) => {
        setCart((prev) => {
            const next = [...prev];
            const updated = next[idx].qty + delta;
            if (updated <= 0) {
                return prev.filter((_, i) => i !== idx);
            }
            next[idx] = { ...next[idx], qty: updated };
            return next;
        });
    };

    const removeLine = (idx: number) => {
        setCart((prev) => prev.filter((_, i) => i !== idx));
    };

    const grandTotal = cart.reduce((sum, c) => sum + c.qty * c.negotiatedPrice, 0);
    const totalPaid = cashPaid + qrisPaid;
    const balanceDelta = totalPaid - grandTotal;

    const handleCheckout = () => {
        if (cart.length === 0) return;

        const itemsPayload = cart.map((c) => ({
            product_variant_id: c.variant.id,
            uom_type: 'pcs',
            qty_packs: c.qty,
            negotiated_unit_price_minor: c.negotiatedPrice,
        }));

        const paymentsPayload = [
            ...(cashPaid > 0 ? [{ payment_method: 'cash', amount_minor: cashPaid }] : []),
            ...(qrisPaid > 0 ? [{ payment_method: 'qris', amount_minor: qrisPaid }] : []),
        ];

        const effectivePayments =
            paymentsPayload.length > 0 ? paymentsPayload : [{ payment_method: 'cash', amount_minor: grandTotal }];

        if (!isOnline) {
            const offlineEntry = {
                client_uuid: crypto.randomUUID(),
                warehouse_id: warehouseId,
                items: itemsPayload,
                payments: effectivePayments,
            };
            const existing = JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY) ?? '[]') as unknown[];
            const next = [...existing, offlineEntry];
            localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(next));
            setQueuedCount(next.length);
            setCart([]);
            return;
        }

        router.post(
            '/dashboard/pos/checkout',
            {
                warehouse_id: warehouseId,
                customer_id: customerId || null,
                order_type: orderType,
                owner_pin: ownerPin || null,
                items: itemsPayload,
                payments: effectivePayments,
            },
            {
                onSuccess: () => {
                    setCart([]);
                    setCashPaid(0);
                    setQrisPaid(0);
                    setOwnerPin('');
                },
            },
        );
    };

    const syncOfflineQueue = async () => {
        const queue = JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY) ?? '[]') as Array<Record<string, unknown>>;
        const remaining: Array<Record<string, unknown>> = [];

        for (const entry of queue) {
            const res = await fetch('/internal/pos/offline-sync', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN':
                        document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content ?? '',
                },
                body: JSON.stringify(entry),
            });
            if (!res.ok) {
                remaining.push(entry);
            }
        }

        localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(remaining));
        setQueuedCount(remaining.length);
        router.reload();
    };

    const submitClosing: FormEventHandler = (e) => {
        e.preventDefault();
        closingForm.post('/dashboard/pos/daily-closing', { preserveScroll: true });
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Kasir POS & Grosir', href: '/dashboard/pos' }]}>
            <Head title="Kasir POS Offline & Nego Grosir — Fashion OS" />

            <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
                <GlassCard className="p-5 sm:p-6" variant="elevated">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                                <Store className="h-6 w-6 text-emerald-600" />
                                Kasir Toko & Grosir Pasar
                            </h1>
                            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                                Harga nego + Floor Price Guard (PIN Owner), Split Payment Tunai/QRIS, & antrean offline-tolerant.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <span
                                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                                    isOnline
                                        ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'
                                        : 'bg-amber-500/20 text-amber-900 dark:text-amber-300'
                                }`}
                            >
                                {isOnline ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
                                {isOnline ? 'Online' : 'Offline Mode'}
                            </span>
                            {queuedCount > 0 && isOnline && (
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    className="ios-press rounded-full"
                                    onClick={() => void syncOfflineQueue()}
                                >
                                    <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                                    Sinkronkan {queuedCount} Nota
                                </Button>
                            )}
                        </div>
                    </div>
                </GlassCard>

                <div className="grid gap-6 lg:grid-cols-3">
                    <GlassCard className="space-y-4 p-5 lg:col-span-2">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="inline-flex rounded-xl border border-slate-200/80 bg-white/60 p-1 text-xs font-semibold dark:border-slate-700/70 dark:bg-slate-900/60">
                                <button
                                    type="button"
                                    onClick={() => setOrderType('pos_retail')}
                                    className={`ios-press rounded-lg px-3 py-1.5 transition ${
                                        orderType === 'pos_retail'
                                            ? 'bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-900'
                                            : 'text-slate-600 dark:text-slate-300'
                                    }`}
                                >
                                    Eceran / Butik
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setOrderType('wholesale_pasar')}
                                    className={`ios-press rounded-lg px-3 py-1.5 transition ${
                                        orderType === 'wholesale_pasar'
                                            ? 'bg-indigo-600 text-white shadow-sm'
                                            : 'text-slate-600 dark:text-slate-300'
                                    }`}
                                >
                                    Grosir Pasar (Nego / Tempo)
                                </button>
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                                <Label htmlFor="pos_wh">Kios / Gudang</Label>
                                <select
                                    id="pos_wh"
                                    value={warehouseId}
                                    onChange={(e) => setWarehouseId(e.target.value)}
                                    className="mt-1 w-full rounded-xl border border-slate-300/80 bg-white/75 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900/70"
                                >
                                    {warehouses.map((w) => (
                                        <option key={w.id} value={w.id}>
                                            {w.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <Label htmlFor="pos_cust">Pelanggan Langganan</Label>
                                <select
                                    id="pos_cust"
                                    value={customerId}
                                    onChange={(e) => setCustomerId(e.target.value)}
                                    className="mt-1 w-full rounded-xl border border-slate-300/80 bg-white/75 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900/70"
                                >
                                    <option value="">Umum / Walk-in</option>
                                    {customers.map((c) => (
                                        <option key={c.id} value={c.id}>
                                            {c.name} {c.shop_name ? `(${c.shop_name})` : ''}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="pos_scan" className="inline-flex items-center gap-1.5">
                                <ScanBarcode className="h-4 w-4 text-emerald-600" />
                                Scan Barcode / Ketik Kode Cepat (contoh: `#01` atau nama produk)
                            </Label>
                            <Input
                                id="pos_scan"
                                value={query}
                                onChange={(e) => void searchVariant(e.target.value)}
                                placeholder="Scan barcode atau ketik kode barang..."
                                className="rounded-xl bg-white/75 font-mono dark:bg-slate-900/70"
                            />
                            {results.length > 0 && (
                                <div className="divide-y divide-slate-200/60 overflow-hidden rounded-xl border border-slate-200/80 bg-white/90 text-xs shadow-lg dark:divide-slate-800 dark:border-slate-700 dark:bg-slate-900/95">
                                    {results.map((r) => (
                                        <button
                                            key={r.id}
                                            type="button"
                                            onClick={() => addToCart(r)}
                                            className="flex w-full items-center justify-between px-3.5 py-2.5 text-left transition hover:bg-emerald-50/70 dark:hover:bg-slate-800"
                                        >
                                            <span>
                                                <strong className="font-mono text-emerald-700 dark:text-emerald-400">
                                                    {r.shortCode}
                                                </strong>{' '}
                                                {r.styleName} ({r.colorName}/{r.sizeCode})
                                            </span>
                                            <span className="font-semibold tabular-nums">
                                                {formatRupiah(
                                                    orderType === 'wholesale_pasar'
                                                        ? r.wholesalePriceMinor
                                                        : r.retailPriceMinor,
                                                )}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead className="border-b border-slate-200/70 text-slate-500 dark:border-slate-800">
                                    <tr>
                                        <th className="py-2">Item</th>
                                        <th className="py-2 text-center">Qty</th>
                                        <th className="py-2 text-right">Harga Nego (Rp)</th>
                                        <th className="py-2 text-right">Subtotal</th>
                                        <th className="py-2 text-right" />
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200/50 dark:divide-slate-800/60">
                                    {cart.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="py-8 text-center text-slate-400">
                                                Keranjang masih kosong. Scan atau cari produk di atas.
                                            </td>
                                        </tr>
                                    ) : (
                                        cart.map((c, idx) => (
                                            <tr key={c.variant.id}>
                                                <td className="py-2.5">
                                                    <div className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                                                        {c.variant.sku}
                                                    </div>
                                                    <div className="text-slate-500">
                                                        {c.variant.styleName} · {c.variant.colorName}/{c.variant.sizeCode}
                                                    </div>
                                                </td>
                                                <td className="py-2.5">
                                                    <div className="flex items-center justify-center gap-1">
                                                        <button
                                                            type="button"
                                                            onClick={() => updateQty(idx, -1)}
                                                            className="ios-press rounded-lg border border-slate-200 p-1 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                                                        >
                                                            <Minus className="h-3 w-3" />
                                                        </button>
                                                        <input
                                                            type="number"
                                                            min={1}
                                                            value={c.qty}
                                                            onChange={(e) => {
                                                                const next = [...cart];
                                                                next[idx] = {
                                                                    ...c,
                                                                    qty: Math.max(1, Number(e.target.value)),
                                                                };
                                                                setCart(next);
                                                            }}
                                                            className="w-12 rounded-lg border border-slate-300 bg-white/70 px-1 py-1 text-center tabular-nums dark:border-slate-700 dark:bg-slate-900"
                                                        />
                                                        <button
                                                            type="button"
                                                            onClick={() => updateQty(idx, 1)}
                                                            className="ios-press rounded-lg border border-slate-200 p-1 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                                                        >
                                                            <Plus className="h-3 w-3" />
                                                        </button>
                                                    </div>
                                                </td>
                                                <td className="py-2.5 text-right">
                                                    <input
                                                        type="number"
                                                        min={0}
                                                        value={c.negotiatedPrice}
                                                        onChange={(e) => {
                                                            const next = [...cart];
                                                            next[idx] = {
                                                                ...c,
                                                                negotiatedPrice: Math.max(0, Number(e.target.value)),
                                                            };
                                                            setCart(next);
                                                        }}
                                                        className="w-28 rounded-lg border border-slate-300 bg-white/70 px-2 py-1 text-right tabular-nums dark:border-slate-700 dark:bg-slate-900"
                                                    />
                                                </td>
                                                <td className="py-2.5 text-right font-semibold tabular-nums">
                                                    {formatRupiah(c.qty * c.negotiatedPrice)}
                                                </td>
                                                <td className="py-2.5 text-right">
                                                    <button
                                                        type="button"
                                                        onClick={() => removeLine(idx)}
                                                        className="ios-press rounded-lg p-1 text-slate-400 hover:bg-rose-500/10 hover:text-rose-600"
                                                        aria-label="Hapus item"
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </GlassCard>

                    <div className="space-y-4">
                        <GlassCard className="space-y-4 p-5" variant="elevated">
                            <div className="flex items-baseline justify-between border-b border-slate-200/70 pb-3 dark:border-slate-800">
                                <span className="text-xs font-medium text-slate-500">Grand Total</span>
                                <span className="text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                                    {formatRupiah(grandTotal)}
                                </span>
                            </div>

                            <div className="flex gap-2">
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    className="ios-press flex-1 rounded-xl text-xs"
                                    disabled={grandTotal === 0}
                                    onClick={() => {
                                        setCashPaid(grandTotal);
                                        setQrisPaid(0);
                                    }}
                                >
                                    Pas Tunai
                                </Button>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    className="ios-press flex-1 rounded-xl text-xs"
                                    disabled={grandTotal === 0}
                                    onClick={() => {
                                        setCashPaid(0);
                                        setQrisPaid(grandTotal);
                                    }}
                                >
                                    Pas QRIS
                                </Button>
                            </div>

                            <div className="grid grid-cols-2 gap-2.5">
                                <div>
                                    <Label htmlFor="pay_cash">Tunai (Rp)</Label>
                                    <Input
                                        id="pay_cash"
                                        type="number"
                                        min={0}
                                        value={cashPaid}
                                        onChange={(e) => setCashPaid(Number(e.target.value))}
                                        className="mt-1 rounded-xl bg-white/75 tabular-nums dark:bg-slate-900/70"
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="pay_qris">QRIS / Transfer</Label>
                                    <Input
                                        id="pay_qris"
                                        type="number"
                                        min={0}
                                        value={qrisPaid}
                                        onChange={(e) => setQrisPaid(Number(e.target.value))}
                                        className="mt-1 rounded-xl bg-white/75 tabular-nums dark:bg-slate-900/70"
                                    />
                                </div>
                            </div>

                            {grandTotal > 0 && totalPaid > 0 && (
                                <div className="flex items-center justify-between rounded-xl bg-slate-900/5 px-3 py-2 text-xs dark:bg-white/5">
                                    <span className="text-slate-500">
                                        {balanceDelta >= 0 ? 'Kembalian' : 'Sisa Tempo / Kasbon'}
                                    </span>
                                    <span
                                        className={`font-bold tabular-nums ${
                                            balanceDelta >= 0
                                                ? 'text-emerald-700 dark:text-emerald-400'
                                                : 'text-amber-700 dark:text-amber-400'
                                        }`}
                                    >
                                        {formatRupiah(Math.abs(balanceDelta))}
                                    </span>
                                </div>
                            )}

                            <div>
                                <Label htmlFor="pos_pin" className="inline-flex items-center gap-1 text-xs">
                                    <ShieldCheck className="h-3.5 w-3.5 text-amber-600" />
                                    PIN 6-Digit Owner (Override Floor Price / Kasbon)
                                </Label>
                                <Input
                                    id="pos_pin"
                                    type="password"
                                    maxLength={6}
                                    value={ownerPin}
                                    onChange={(e) => setOwnerPin(e.target.value)}
                                    placeholder="Opsional"
                                    className="mt-1 rounded-xl bg-white/75 dark:bg-slate-900/70"
                                />
                            </div>

                            <Button
                                type="button"
                                className="ios-press w-full rounded-xl"
                                disabled={cart.length === 0}
                                onClick={handleCheckout}
                            >
                                {isOnline ? 'Selesaikan Transaksi & Cetak Nota' : 'Simpan ke Antrean Offline'}
                            </Button>
                        </GlassCard>

                        <GlassCard className="p-4">
                            <form onSubmit={submitClosing} className="space-y-3">
                                <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                    Tutup Kasir Harian (Daily Shift Closing)
                                </h2>
                                <div>
                                    <Label htmlFor="actual_cash">Uang Tunai Fisik di Laci (Rp)</Label>
                                    <Input
                                        id="actual_cash"
                                        type="number"
                                        min={0}
                                        value={closingForm.data.actual_cash_minor}
                                        onChange={(e) => closingForm.setData('actual_cash_minor', Number(e.target.value))}
                                        className="mt-1 rounded-xl bg-white/75 tabular-nums dark:bg-slate-900/70"
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="closing_notes">Catatan Shift</Label>
                                    <Input
                                        id="closing_notes"
                                        value={closingForm.data.notes}
                                        onChange={(e) => closingForm.setData('notes', e.target.value)}
                                        placeholder="Opsional, misal: Shift sore laci sesuai"
                                        className="mt-1 rounded-xl bg-white/75 dark:bg-slate-900/70"
                                    />
                                </div>
                                <Button type="submit" size="sm" variant="outline" className="ios-press w-full rounded-xl">
                                    Catat Tutup Kasir Shift
                                </Button>
                            </form>
                        </GlassCard>
                    </div>
                </div>

                {recentOrders.length > 0 && (
                    <GlassCard className="p-5">
                        <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
                            Transaksi Terakhir
                        </h2>
                        <div className="divide-y divide-slate-200/50 text-xs dark:divide-slate-800/60">
                            {recentOrders.map((o) => (
                                <div key={o.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                                    <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                                        {o.order_number}{' '}
                                        {o.is_offline_sync && (
                                            <span className="ml-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] text-amber-800 dark:text-amber-300">
                                                OFFLINE SYNC
                                            </span>
                                        )}
                                    </span>
                                    <span className="tabular-nums text-slate-600 dark:text-slate-300">
                                        Total <strong>{formatRupiah(o.grand_total_minor)}</strong> · Sisa Kasbon{' '}
                                        <span className={o.outstanding_minor > 0 ? 'font-semibold text-amber-700 dark:text-amber-400' : ''}>
                                            {formatRupiah(o.outstanding_minor)}
                                        </span>
                                    </span>
                                </div>
                            ))}
                        </div>
                    </GlassCard>
                )}
            </div>
        </AppLayout>
    );
}
