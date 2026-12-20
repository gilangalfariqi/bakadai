import { GlassCard } from '@/components/glass-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { Head, router, useForm } from '@inertiajs/react';
import { AlertTriangle, CheckCircle2, Factory, Layers, Scissors } from 'lucide-react';
import { FormEventHandler, useState } from 'react';

type ProductionOrderRow = {
    id: string;
    spk_number: string;
    product_style_id: string;
    status: string;
    planned_qty: number;
    actual_cut_qty: number;
    wastage_variance_bps: number;
    high_wastage_alert: boolean;
    lot_shade_warning: boolean;
    actual_unit_cogs_minor: number | null;
    style?: { style_code: string; name: string } | null;
    vendor?: { name: string } | null;
};

type FabricRollRow = {
    id: string;
    roll_number: string;
    lot_dye_batch: string;
    remaining_length_x100: number;
    uom: string;
    status: string;
    raw_material?: { name: string };
};

type VariantOption = {
    id: string;
    product_style_id: string;
    sku: string;
    short_code: string;
    size_code: string;
};

interface ProductionIndexProps {
    orders: ProductionOrderRow[];
    rolls: FabricRollRow[];
    styles: Array<{ id: string; style_code: string; name: string }>;
    variants?: VariantOption[];
    warehouses: Array<{ id: string; name: string }>;
    canViewCogs?: boolean;
}

const formatRupiah = (amount: number): string =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);

export default function ProductionIndexPage({
    orders,
    rolls,
    styles,
    variants = [],
    warehouses,
    canViewCogs = true,
}: ProductionIndexProps) {
    const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
    const [activeAction, setActiveAction] = useState<'issue' | 'cut' | 'qc' | null>(null);

    // Inline SPK Action States
    const [selectedRollId, setSelectedRollId] = useState<string>(rolls[0]?.id ?? '');
    const [issuedLengthX100, setIssuedLengthX100] = useState<number>(3000);
    const [actualCutQty, setActualCutQty] = useState<number>(100);
    const [qcVariantId, setQcVariantId] = useState<string>(variants[0]?.id ?? '');
    const [qtyGradeA, setQtyGradeA] = useState<number>(95);
    const [qtyGradeB, setQtyGradeB] = useState<number>(3);
    const [qtyReject, setQtyReject] = useState<number>(2);
    const [defectNotes, setDefectNotes] = useState<string>('');
    const [submittingAction, setSubmittingAction] = useState<boolean>(false);

    const spkForm = useForm({
        product_style_id: styles[0]?.id ?? '',
        target_warehouse_id: warehouses[0]?.id ?? '',
        planned_qty: 100,
        cmt_rate_per_pcs_minor: 32000,
        finishing_cost_minor: 0,
    });

    const rollForm = useForm({
        material_name: '',
        roll_number: '',
        lot_dye_batch: '',
        length_x100: 6000,
        unit_cost_minor: 35000,
    });

    const submitSpk: FormEventHandler = (e) => {
        e.preventDefault();
        spkForm.post('/dashboard/production/orders');
    };

    const submitRoll: FormEventHandler = (e) => {
        e.preventDefault();
        rollForm.post('/dashboard/production/rolls', { onSuccess: () => rollForm.reset('roll_number') });
    };

    const openAction = (order: ProductionOrderRow, action: 'issue' | 'cut' | 'qc') => {
        setActiveOrderId(order.id);
        setActiveAction(action);
        if (action === 'issue' && rolls[0]) {
            setSelectedRollId(rolls[0].id);
            setIssuedLengthX100(Math.min(rolls[0].remaining_length_x100, order.planned_qty * 150));
        }
        if (action === 'cut') {
            setActualCutQty(order.planned_qty);
        }
        if (action === 'qc') {
            const styleVariants = variants.filter((v) => v.product_style_id === order.product_style_id);
            setQcVariantId(styleVariants[0]?.id ?? variants[0]?.id ?? '');
            setQtyGradeA(order.actual_cut_qty);
            setQtyGradeB(0);
            setQtyReject(0);
            setDefectNotes('');
        }
    };

    const closeAction = () => {
        setActiveOrderId(null);
        setActiveAction(null);
    };

    const handleIssueRolls: FormEventHandler = (e) => {
        e.preventDefault();
        if (!activeOrderId || !selectedRollId) {
            return;
        }
        setSubmittingAction(true);
        router.post(
            `/dashboard/production/orders/${activeOrderId}/issue-rolls`,
            { rolls: [{ fabric_roll_id: selectedRollId, issued_length_x100: issuedLengthX100 }] },
            {
                preserveScroll: true,
                onFinish: () => setSubmittingAction(false),
                onSuccess: () => closeAction(),
            },
        );
    };

    const handleRecordCutting: FormEventHandler = (e) => {
        e.preventDefault();
        if (!activeOrderId) {
            return;
        }
        setSubmittingAction(true);
        router.post(
            `/dashboard/production/orders/${activeOrderId}/record-cutting`,
            { actual_cut_qty: actualCutQty },
            {
                preserveScroll: true,
                onFinish: () => setSubmittingAction(false),
                onSuccess: () => closeAction(),
            },
        );
    };

    const handleCompleteQc: FormEventHandler = (e) => {
        e.preventDefault();
        if (!activeOrderId || !qcVariantId) {
            return;
        }
        setSubmittingAction(true);
        router.post(
            `/dashboard/production/orders/${activeOrderId}/complete-qc`,
            {
                qc_lines: [
                    {
                        product_variant_id: qcVariantId,
                        qty_grade_a: qtyGradeA,
                        qty_grade_b: qtyGradeB,
                        qty_reject: qtyReject,
                        defect_notes: defectNotes || null,
                    },
                ],
            },
            {
                preserveScroll: true,
                onFinish: () => setSubmittingAction(false),
                onSuccess: () => closeAction(),
            },
        );
    };

    const activeOrder = orders.find((o) => o.id === activeOrderId) ?? null;
    const activeStyleVariants = activeOrder
        ? variants.filter((v) => v.product_style_id === activeOrder.product_style_id)
        : variants;

    return (
        <AppLayout breadcrumbs={[{ title: 'Produksi CMT & Kain Roll', href: '/dashboard/production' }]}>
            <Head title="Manufaktur Garmen CMT & Fabric Roll — Fashion OS" />

            <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
                <GlassCard className="p-5 sm:p-6" variant="elevated">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                                <Factory className="h-6 w-6 text-emerald-600" />
                                Manufaktur Garmen CMT, Fabric Roll &amp; SPK Konveksi
                            </h1>
                            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                                Lacak gulungan kain (`Lot/Shade`), susut potong (Cutting Wastage), QC Grade A/B, &amp; HPP Aktual per SPK.
                            </p>
                        </div>
                        <div className="glass-pill rounded-full px-3.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                            {orders.length} SPK · {rolls.length} Roll Kain
                        </div>
                    </div>
                </GlassCard>

                <div className="grid gap-6 lg:grid-cols-2">
                    <form
                        onSubmit={submitRoll}
                        className="space-y-3 rounded-lg border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-950"
                    >
                        <h2 className="text-sm font-semibold">Terima Gulungan Kain Baru (Fabric Roll)</h2>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                                <Label htmlFor="mat_name">Nama Bahan Kain</Label>
                                <Input
                                    id="mat_name"
                                    value={rollForm.data.material_name}
                                    onChange={(e) => rollForm.setData('material_name', e.target.value)}
                                    required
                                />
                            </div>
                            <div>
                                <Label htmlFor="roll_no">No. Roll</Label>
                                <Input
                                    id="roll_no"
                                    value={rollForm.data.roll_number}
                                    onChange={(e) => rollForm.setData('roll_number', e.target.value)}
                                    placeholder="R-2027-01"
                                    required
                                />
                            </div>
                            <div>
                                <Label htmlFor="lot_batch">Lot / Dye-Batch</Label>
                                <Input
                                    id="lot_batch"
                                    value={rollForm.data.lot_dye_batch}
                                    onChange={(e) => rollForm.setData('lot_dye_batch', e.target.value)}
                                    required
                                />
                            </div>
                            <div>
                                <Label htmlFor="len_x100">Panjang (Yard × 100)</Label>
                                <Input
                                    id="len_x100"
                                    type="number"
                                    value={rollForm.data.length_x100}
                                    onChange={(e) => rollForm.setData('length_x100', Number(e.target.value))}
                                    className="tabular-nums"
                                />
                            </div>
                        </div>
                        <Button type="submit" size="sm" disabled={rollForm.processing}>
                            Simpan Fabric Roll
                        </Button>
                    </form>

                    <form
                        onSubmit={submitSpk}
                        className="space-y-3 rounded-lg border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-950"
                    >
                        <h2 className="flex items-center gap-1.5 text-sm font-semibold">
                            <Scissors className="h-4 w-4 text-emerald-700" />
                            Buat SPK Jahit Makloon / CMT Baru
                        </h2>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                                <Label htmlFor="spk_style">Artikel</Label>
                                <select
                                    id="spk_style"
                                    value={spkForm.data.product_style_id}
                                    onChange={(e) => spkForm.setData('product_style_id', e.target.value)}
                                    className="w-full rounded-md border border-stone-300 bg-white px-2.5 py-2 text-sm dark:border-stone-700 dark:bg-stone-900"
                                >
                                    {styles.map((s) => (
                                        <option key={s.id} value={s.id}>
                                            {s.style_code} — {s.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <Label htmlFor="spk_wh">Gudang Tujuan FG</Label>
                                <select
                                    id="spk_wh"
                                    value={spkForm.data.target_warehouse_id}
                                    onChange={(e) => spkForm.setData('target_warehouse_id', e.target.value)}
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
                                <Label htmlFor="spk_qty">Rencana Produksi (Pcs)</Label>
                                <Input
                                    id="spk_qty"
                                    type="number"
                                    value={spkForm.data.planned_qty}
                                    onChange={(e) => spkForm.setData('planned_qty', Number(e.target.value))}
                                    className="tabular-nums"
                                />
                            </div>
                            <div>
                                <Label htmlFor="spk_rate">Upah Borongan CMT / Pcs (Rp)</Label>
                                <Input
                                    id="spk_rate"
                                    type="number"
                                    value={spkForm.data.cmt_rate_per_pcs_minor}
                                    onChange={(e) => spkForm.setData('cmt_rate_per_pcs_minor', Number(e.target.value))}
                                    className="tabular-nums"
                                />
                            </div>
                        </div>
                        <Button type="submit" size="sm" disabled={spkForm.processing || !spkForm.data.product_style_id}>
                            Terbitkan SPK
                        </Button>
                    </form>
                </div>

                {activeOrder && activeAction && (
                    <section className="rounded-lg border-2 border-emerald-700 bg-emerald-50/40 p-5 dark:border-emerald-600 dark:bg-emerald-950/20">
                        <div className="mb-3 flex items-center justify-between">
                            <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100">
                                {activeAction === 'issue' && `Keluarkan Kain Roll ke WIP — ${activeOrder.spk_number}`}
                                {activeAction === 'cut' && `Catat Hasil Potong Aktual — ${activeOrder.spk_number}`}
                                {activeAction === 'qc' && `QC Grading Grade A/B/Reject — ${activeOrder.spk_number}`}
                            </h3>
                            <Button type="button" size="sm" variant="ghost" onClick={closeAction}>
                                Batal
                            </Button>
                        </div>

                        {activeAction === 'issue' && (
                            <form onSubmit={handleIssueRolls} className="grid gap-3 sm:grid-cols-3">
                                <div>
                                    <Label htmlFor="issue_roll">Pilih Fabric Roll</Label>
                                    <select
                                        id="issue_roll"
                                        value={selectedRollId}
                                        onChange={(e) => setSelectedRollId(e.target.value)}
                                        className="w-full rounded-md border border-stone-300 bg-white px-2.5 py-2 text-sm dark:border-stone-700 dark:bg-stone-900"
                                        required
                                    >
                                        {rolls.map((r) => (
                                            <option key={r.id} value={r.id}>
                                                {r.roll_number} ({r.lot_dye_batch}) — Sisa {(r.remaining_length_x100 / 100).toFixed(1)} {r.uom}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <Label htmlFor="issue_len">Panjang Keluar (Yard × 100)</Label>
                                    <Input
                                        id="issue_len"
                                        type="number"
                                        min={1}
                                        value={issuedLengthX100}
                                        onChange={(e) => setIssuedLengthX100(Number(e.target.value))}
                                        className="tabular-nums"
                                        required
                                    />
                                </div>
                                <div className="flex items-end">
                                    <Button type="submit" size="sm" disabled={submittingAction || !selectedRollId}>
                                        Konfirmasi Keluarkan Kain
                                    </Button>
                                </div>
                            </form>
                        )}

                        {activeAction === 'cut' && (
                            <form onSubmit={handleRecordCutting} className="grid gap-3 sm:grid-cols-3">
                                <div>
                                    <Label htmlFor="cut_qty">Jumlah Hasil Potong Aktual (Pcs)</Label>
                                    <Input
                                        id="cut_qty"
                                        type="number"
                                        min={1}
                                        value={actualCutQty}
                                        onChange={(e) => setActualCutQty(Number(e.target.value))}
                                        className="tabular-nums"
                                        required
                                    />
                                </div>
                                <div className="flex items-end sm:col-span-2">
                                    <Button type="submit" size="sm" disabled={submittingAction}>
                                        Simpan Hasil Potong &amp; Hitung Susut
                                    </Button>
                                </div>
                            </form>
                        )}

                        {activeAction === 'qc' && (
                            <form onSubmit={handleCompleteQc} className="grid gap-3 sm:grid-cols-6">
                                <div className="sm:col-span-2">
                                    <Label htmlFor="qc_sku">Varian SKU Hasil Jadi</Label>
                                    <select
                                        id="qc_sku"
                                        value={qcVariantId}
                                        onChange={(e) => setQcVariantId(e.target.value)}
                                        className="w-full rounded-md border border-stone-300 bg-white px-2.5 py-2 text-sm dark:border-stone-700 dark:bg-stone-900"
                                        required
                                    >
                                        {(activeStyleVariants.length > 0 ? activeStyleVariants : variants).map((v) => (
                                            <option key={v.id} value={v.id}>
                                                {v.short_code} — {v.sku} ({v.size_code})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <Label htmlFor="qc_a">Grade A</Label>
                                    <Input
                                        id="qc_a"
                                        type="number"
                                        min={0}
                                        value={qtyGradeA}
                                        onChange={(e) => setQtyGradeA(Number(e.target.value))}
                                        className="tabular-nums"
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="qc_b">Grade B</Label>
                                    <Input
                                        id="qc_b"
                                        type="number"
                                        min={0}
                                        value={qtyGradeB}
                                        onChange={(e) => setQtyGradeB(Number(e.target.value))}
                                        className="tabular-nums"
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="qc_r">Reject</Label>
                                    <Input
                                        id="qc_r"
                                        type="number"
                                        min={0}
                                        value={qtyReject}
                                        onChange={(e) => setQtyReject(Number(e.target.value))}
                                        className="tabular-nums"
                                    />
                                </div>
                                <div className="flex items-end">
                                    <Button type="submit" size="sm" className="w-full" disabled={submittingAction || !qcVariantId}>
                                        Selesaikan QC
                                    </Button>
                                </div>
                                <div className="sm:col-span-6">
                                    <Label htmlFor="qc_notes">Catatan Cacat / QC (Opsional)</Label>
                                    <Input
                                        id="qc_notes"
                                        value={defectNotes}
                                        onChange={(e) => setDefectNotes(e.target.value)}
                                        placeholder="Contoh: 3 pcs jahitan miring dipindah ke SKU -GRB"
                                    />
                                </div>
                            </form>
                        )}
                    </section>
                )}

                <section className="overflow-x-auto rounded-lg border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-950">
                    <table className="w-full text-left text-xs">
                        <thead className="border-b border-stone-200 bg-stone-50 text-stone-600 dark:border-stone-800 dark:bg-stone-900">
                            <tr>
                                <th className="px-4 py-2.5">No. SPK</th>
                                <th className="px-4 py-2.5">Artikel</th>
                                <th className="px-4 py-2.5">Status</th>
                                <th className="px-4 py-2.5 text-right">Target / Potong</th>
                                {canViewCogs && <th className="px-4 py-2.5 text-right">HPP Aktual</th>}
                                <th className="px-4 py-2.5">Peringatan</th>
                                <th className="px-4 py-2.5 text-right">Aksi Produksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                            {orders.map((o) => (
                                <tr key={o.id}>
                                    <td className="px-4 py-2.5 font-mono font-semibold">{o.spk_number}</td>
                                    <td className="px-4 py-2.5">{o.style?.name ?? '-'}</td>
                                    <td className="px-4 py-2.5 font-medium uppercase">{o.status}</td>
                                    <td className="px-4 py-2.5 text-right tabular-nums">
                                        {o.planned_qty} / {o.actual_cut_qty} pcs
                                    </td>
                                    {canViewCogs && (
                                        <td className="px-4 py-2.5 text-right font-semibold tabular-nums">
                                            {o.actual_unit_cogs_minor && o.actual_unit_cogs_minor > 0
                                                ? formatRupiah(o.actual_unit_cogs_minor)
                                                : '-'}
                                        </td>
                                    )}
                                    <td className="px-4 py-2.5">
                                        {o.high_wastage_alert && (
                                            <span className="mr-1 inline-flex items-center gap-1 rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-semibold text-red-900">
                                                <AlertTriangle className="h-3 w-3" /> Susut &gt; 5%
                                            </span>
                                        )}
                                        {o.lot_shade_warning && (
                                            <span className="inline-flex items-center gap-1 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900">
                                                Campur Lot Shade
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-4 py-2.5 text-right">
                                        {o.status === 'draft' && (
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="outline"
                                                disabled={rolls.length === 0}
                                                onClick={() => openAction(o, 'issue')}
                                            >
                                                <Layers className="mr-1 h-3 w-3" />
                                                Keluarkan Kain
                                            </Button>
                                        )}
                                        {o.status === 'material_issued' && (
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="outline"
                                                onClick={() => openAction(o, 'cut')}
                                            >
                                                <Scissors className="mr-1 h-3 w-3" />
                                                Catat Potong
                                            </Button>
                                        )}
                                        {['cutting', 'sewing', 'finishing', 'qc_inspection'].includes(o.status) && (
                                            <Button
                                                type="button"
                                                size="sm"
                                                onClick={() => openAction(o, 'qc')}
                                            >
                                                <CheckCircle2 className="mr-1 h-3 w-3" />
                                                Selesaikan QC
                                            </Button>
                                        )}
                                        {o.status === 'completed' && (
                                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                                                <CheckCircle2 className="h-3.5 w-3.5" /> Selesai
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </section>

                <section className="rounded-lg border border-stone-200 bg-white p-4 text-xs dark:border-stone-800 dark:bg-stone-950">
                    <h2 className="mb-2 text-sm font-semibold">Stok Gulungan Kain Aktif ({rolls.length} Roll)</h2>
                    <div className="divide-y divide-stone-100 dark:divide-stone-800">
                        {rolls.map((r) => (
                            <div key={r.id} className="flex justify-between py-1.5">
                                <span className="font-mono font-semibold">
                                    {r.roll_number} ({r.lot_dye_batch}) — {r.raw_material?.name ?? 'Kain'}
                                </span>
                                <span className="tabular-nums">
                                    Sisa {(r.remaining_length_x100 / 100).toFixed(2)} {r.uom}
                                </span>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </AppLayout>
    );
}
