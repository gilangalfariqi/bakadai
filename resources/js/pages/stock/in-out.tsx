import CameraBarcodeScanner from '@/components/camera-barcode-scanner';
import { GlassCard } from '@/components/glass-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { Head, useForm } from '@inertiajs/react';
import { ArrowDownLeft, ArrowUpRight, CheckCircle2, ScanBarcode, Search } from 'lucide-react';
import { FormEventHandler, useMemo, useState } from 'react';

type WarehouseOption = { id: string; code: string; name: string; type: string; is_default: boolean };
type MovementTypeOption = { value: string; label: string; direction: 'IN' | 'OUT' };
type RecentMovementRow = {
    id: string;
    moved_at: string;
    movement_label: string;
    is_inbound: boolean;
    warehouse_name: string;
    sku: string;
    short_code: string;
    style_name: string;
    size_code: string;
    quantity_delta: number;
    balance_after: number;
    reference_code: string | null;
    needs_discrepancy_review: boolean;
};

type LookupVariant = {
    id: string;
    sku: string;
    shortCode: string;
    barcode: string;
    styleName: string;
    colorName: string;
    sizeCode: string;
    avgUnitCostMinor: number | null;
};

interface StockInOutProps {
    warehouses: WarehouseOption[];
    movementTypes: MovementTypeOption[];
    recentMovements: RecentMovementRow[];
    canViewCogs: boolean;
}

export default function StockInOutPage({
    warehouses,
    movementTypes,
    recentMovements,
    canViewCogs,
}: StockInOutProps) {
    const [direction, setDirection] = useState<'IN' | 'OUT'>('IN');
    const [scanQuery, setScanQuery] = useState('');
    const [lookupResults, setLookupResults] = useState<LookupVariant[]>([]);
    const [selectedVariant, setSelectedVariant] = useState<LookupVariant | null>(null);

    const filteredTypes = useMemo(
        () => movementTypes.filter((m) => m.direction === direction),
        [movementTypes, direction],
    );

    const form = useForm({
        warehouse_id: warehouses[0]?.id ?? '',
        product_variant_id: '',
        movement_type: 'in_supplier_po',
        quantity: 1,
        unit_cost_minor: 0,
        reference_code: '',
        notes: '',
    });

    const switchDirection = (next: 'IN' | 'OUT') => {
        setDirection(next);
        const firstForDir = movementTypes.find((m) => m.direction === next);
        if (firstForDir) {
            form.setData('movement_type', firstForDir.value);
        }
    };

    const handleSearch = async (query: string) => {
        setScanQuery(query);
        if (query.trim().length < 2) {
            setLookupResults([]);
            return;
        }
        const res = await fetch(`/internal/variants/lookup?q=${encodeURIComponent(query.trim())}`);
        if (res.ok) {
            const payload = (await res.json()) as { items: LookupVariant[] };
            setLookupResults(payload.items);
            if (payload.items.length === 1) {
                selectVariant(payload.items[0]);
            }
        }
    };

    const selectVariant = (item: LookupVariant) => {
        setSelectedVariant(item);
        form.setData((prev) => ({
            ...prev,
            product_variant_id: item.id,
            unit_cost_minor: item.avgUnitCostMinor ?? prev.unit_cost_minor,
        }));
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        form.post('/dashboard/stock/in-out', {
            preserveScroll: true,
            onSuccess: () => {
                form.setData('quantity', 1);
                form.setData('notes', '');
            },
        });
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Barang Masuk & Keluar', href: '/dashboard/stock/in-out' }]}>
            <Head title="Scan Barang Masuk & Keluar — Fashion OS" />

            <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
                <GlassCard className="p-5">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                                Scan Barang Masuk & Keluar
                            </h1>
                            <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
                                Scan barcode USB/Kamera HP atau ketik Short Code (<code className="font-mono">#04SL</code>). Setiap mutasi tercatat permanen (*append-only*) di Kartu Stok.
                            </p>
                        </div>

                        {/* iOS Segmented Glass Control */}
                        <div className="glass-pill inline-flex rounded-full p-1">
                            <button
                                type="button"
                                onClick={() => switchDirection('IN')}
                                className={`ios-press inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition-all ${
                                    direction === 'IN'
                                        ? 'bg-emerald-600 text-white shadow-sm'
                                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                                }`}
                            >
                                <ArrowDownLeft className="h-3.5 w-3.5" />
                                Barang Masuk (+)
                            </button>
                            <button
                                type="button"
                                onClick={() => switchDirection('OUT')}
                                className={`ios-press inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition-all ${
                                    direction === 'OUT'
                                        ? 'bg-amber-600 text-white shadow-sm'
                                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                                }`}
                            >
                                <ArrowUpRight className="h-3.5 w-3.5" />
                                Barang Keluar (-)
                            </button>
                        </div>
                    </div>
                </GlassCard>

                <div className="grid gap-6 lg:grid-cols-5">
                    <GlassCard className="lg:col-span-2">
                        <form onSubmit={submit} className="space-y-4">
                            <div className="space-y-1.5">
                                <Label htmlFor="scan_lookup" className="inline-flex items-center gap-1.5 text-xs font-semibold">
                                    <ScanBarcode className="h-4 w-4 text-cyan-700 dark:text-cyan-400" />
                                    1. Scan Barcode / Ketik Kode Barang
                                </Label>
                                <div className="relative">
                                    <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
                                    <Input
                                        id="scan_lookup"
                                        value={scanQuery}
                                        onChange={(e) => void handleSearch(e.target.value)}
                                        placeholder="Scan EAN-13 atau ketik #04SL..."
                                        className="rounded-xl bg-white/75 pl-9 font-mono dark:bg-slate-900/60"
                                        autoFocus
                                    />
                                </div>
                                <CameraBarcodeScanner onDetected={(code) => void handleSearch(code)} />

                                {lookupResults.length > 0 && (
                                    <div className="max-h-44 divide-y divide-cyan-900/10 overflow-y-auto rounded-xl border border-white/70 bg-white/80 text-xs shadow-sm dark:divide-cyan-300/10 dark:border-cyan-300/15 dark:bg-slate-900/80">
                                        {lookupResults.map((item) => (
                                            <button
                                                key={item.id}
                                                type="button"
                                                onClick={() => selectVariant(item)}
                                                className="ios-press flex w-full items-center justify-between px-3 py-2 text-left hover:bg-cyan-500/10"
                                            >
                                                <div>
                                                    <span className="mr-1.5 rounded bg-cyan-500/15 px-1.5 py-0.5 font-mono font-bold text-cyan-900 dark:text-cyan-200">
                                                        {item.shortCode}
                                                    </span>
                                                    <span className="font-medium text-slate-900 dark:text-slate-100">{item.styleName}</span>
                                                </div>
                                                <span className="font-mono text-slate-500">
                                                    {item.colorName} / {item.sizeCode}
                                                </span>
                                            </button>
                                        ))}
                                    </div>
                                )}

                                {selectedVariant && (
                                    <div className="flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/12 px-3 py-2.5 text-xs text-emerald-950 dark:text-emerald-200">
                                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                                        <div>
                                            Terpilih: <strong className="font-mono">{selectedVariant.sku}</strong> ({selectedVariant.colorName} /{' '}
                                            {selectedVariant.sizeCode})
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2">
                                <div className="space-y-1">
                                    <Label htmlFor="warehouse_id" className="text-xs font-semibold">
                                        2. Gudang / Lokasi
                                    </Label>
                                    <select
                                        id="warehouse_id"
                                        value={form.data.warehouse_id}
                                        onChange={(e) => form.setData('warehouse_id', e.target.value)}
                                        className="w-full rounded-xl border border-input bg-white/75 px-3 py-2 text-sm dark:bg-slate-900/60"
                                    >
                                        {warehouses.map((w) => (
                                            <option key={w.id} value={w.id}>
                                                {w.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="space-y-1">
                                    <Label htmlFor="quantity" className="text-xs font-semibold">
                                        Jumlah (Pcs)
                                    </Label>
                                    <Input
                                        id="quantity"
                                        type="number"
                                        min={1}
                                        value={form.data.quantity}
                                        onChange={(e) => form.setData('quantity', Number(e.target.value))}
                                        className="rounded-xl bg-white/75 tabular-nums dark:bg-slate-900/60"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="movement_type" className="text-xs font-semibold">
                                    3. Alasan {direction === 'IN' ? 'Barang Masuk' : 'Barang Keluar'}
                                </Label>
                                <select
                                    id="movement_type"
                                    value={form.data.movement_type}
                                    onChange={(e) => form.setData('movement_type', e.target.value)}
                                    className="w-full rounded-xl border border-input bg-white/75 px-3 py-2 text-sm dark:bg-slate-900/60"
                                >
                                    {filteredTypes.map((m) => (
                                        <option key={m.value} value={m.value}>
                                            {m.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {canViewCogs && direction === 'IN' && (
                                <div className="space-y-1">
                                    <Label htmlFor="unit_cost_minor" className="text-xs font-semibold">
                                        Harga Modal / HPP Masuk (Rp / pcs)
                                    </Label>
                                    <Input
                                        id="unit_cost_minor"
                                        type="number"
                                        min={0}
                                        value={form.data.unit_cost_minor}
                                        onChange={(e) => form.setData('unit_cost_minor', Number(e.target.value))}
                                        className="rounded-xl bg-white/75 tabular-nums dark:bg-slate-900/60"
                                    />
                                </div>
                            )}

                            <div className="space-y-1">
                                <Label htmlFor="reference_code" className="text-xs font-semibold">
                                    No. Surat Jalan / Resi / Nota
                                </Label>
                                <Input
                                    id="reference_code"
                                    value={form.data.reference_code}
                                    onChange={(e) => form.setData('reference_code', e.target.value)}
                                    placeholder="Contoh: SJ-2027-019 / ENDORSE-KOL"
                                    className="rounded-xl bg-white/75 dark:bg-slate-900/60"
                                />
                            </div>

                            <Button
                                type="submit"
                                className={`ios-press w-full rounded-full font-semibold text-white shadow-md ${
                                    direction === 'IN'
                                        ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:brightness-110'
                                        : 'bg-gradient-to-r from-amber-600 to-orange-600 hover:brightness-110'
                                }`}
                                disabled={form.processing || !form.data.product_variant_id}
                            >
                                {direction === 'IN' ? 'Simpan Barang Masuk (+)' : 'Simpan Barang Keluar (-)'}
                            </Button>
                        </form>
                    </GlassCard>

                    <GlassCard className="lg:col-span-3">
                        <div className="mb-3 flex items-center justify-between">
                            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                                Riwayat Mutasi Terakhir (Immutable Stock Card)
                            </h2>
                            <span className="glass-pill rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                                {recentMovements.length} baris terbaru
                            </span>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead className="border-b border-cyan-900/10 text-slate-500 dark:border-cyan-300/15 dark:text-slate-400">
                                    <tr>
                                        <th className="py-2.5 pr-2">SKU / Item</th>
                                        <th className="py-2.5 pr-2">Kategori</th>
                                        <th className="py-2.5 pr-2">Gudang</th>
                                        <th className="py-2.5 pr-2 text-right">Delta</th>
                                        <th className="py-2.5 text-right">Saldo</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-cyan-900/10 dark:divide-cyan-300/10">
                                    {recentMovements.map((m) => (
                                        <tr key={m.id} className="transition-colors hover:bg-cyan-500/5">
                                            <td className="py-2.5 pr-2">
                                                <div className="font-mono font-semibold text-slate-900 dark:text-slate-100">{m.sku}</div>
                                                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                                    {m.style_name} · {m.size_code}
                                                </div>
                                            </td>
                                            <td className="py-2.5 pr-2 text-slate-700 dark:text-slate-300">
                                                {m.movement_label}
                                                {m.needs_discrepancy_review && (
                                                    <span className="ml-1.5 rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold text-rose-700 dark:text-rose-300">
                                                        CEK SELISIH
                                                    </span>
                                                )}
                                            </td>
                                            <td className="py-2.5 pr-2 text-slate-600 dark:text-slate-400">{m.warehouse_name}</td>
                                            <td className="py-2.5 pr-2 text-right font-semibold tabular-nums">
                                                <span
                                                    className={`inline-flex items-center rounded-full px-2 py-0.5 ${
                                                        m.is_inbound
                                                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                                            : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                                                    }`}
                                                >
                                                    {m.is_inbound ? (
                                                        <ArrowDownLeft className="mr-0.5 h-3 w-3" />
                                                    ) : (
                                                        <ArrowUpRight className="mr-0.5 h-3 w-3" />
                                                    )}
                                                    {m.quantity_delta > 0 ? `+${m.quantity_delta}` : m.quantity_delta}
                                                </span>
                                            </td>
                                            <td className="py-2.5 text-right font-bold tabular-nums text-slate-900 dark:text-slate-100">
                                                {m.balance_after}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </GlassCard>
                </div>
            </div>
        </AppLayout>
    );
}
