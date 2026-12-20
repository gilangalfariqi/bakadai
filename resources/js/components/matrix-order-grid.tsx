import { Button } from '@/components/ui/button';
import { Copy, SlidersHorizontal } from 'lucide-react';
import { KeyboardEvent, useRef, useState } from 'react';

export type MatrixColorwayRow = {
    id: string;
    color_code: string;
    color_name: string;
    hex_code: string;
};

interface MatrixOrderGridProps {
    colorways: MatrixColorwayRow[];
    sizes: string[];
    values: Record<string, number>; // key: `${colorwayId}:${size}`
    availability?: Record<string, number>;
    onChange: (nextValues: Record<string, number>) => void;
}

const DEFAULT_RATIO = [1, 3, 5, 5, 2];

export default function MatrixOrderGrid({
    colorways,
    sizes,
    values,
    availability,
    onChange,
}: MatrixOrderGridProps) {
    const [targetRowTotal, setTargetRowTotal] = useState<number>(80);
    const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

    const cellKey = (colorwayId: string, size: string) => `${colorwayId}:${size}`;

    const setCellValue = (colorwayId: string, size: string, qty: number) => {
        onChange({
            ...values,
            [cellKey(colorwayId, size)]: Math.max(0, Number.isFinite(qty) ? qty : 0),
        });
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>, rowIdx: number, colIdx: number) => {
        let nextRow = rowIdx;
        let nextCol = colIdx;

        if (e.key === 'ArrowRight') nextCol = Math.min(sizes.length - 1, colIdx + 1);
        else if (e.key === 'ArrowLeft') nextCol = Math.max(0, colIdx - 1);
        else if (e.key === 'ArrowDown' || e.key === 'Enter') nextRow = Math.min(colorways.length - 1, rowIdx + 1);
        else if (e.key === 'ArrowUp') nextRow = Math.max(0, rowIdx - 1);
        else return;

        e.preventDefault();
        const targetColor = colorways[nextRow];
        const targetSize = sizes[nextCol];
        if (targetColor && targetSize) {
            inputRefs.current[cellKey(targetColor.id, targetSize)]?.focus();
            inputRefs.current[cellKey(targetColor.id, targetSize)]?.select();
        }
    };

    const applySizeCurve = (colorwayId: string) => {
        const weights = sizes.map((_, idx) => DEFAULT_RATIO[idx] ?? 2);
        const weightSum = weights.reduce((acc, w) => acc + w, 0);
        const next = { ...values };
        let allocated = 0;

        sizes.forEach((size, idx) => {
            if (idx === sizes.length - 1) {
                next[cellKey(colorwayId, size)] = Math.max(0, targetRowTotal - allocated);
            } else {
                const portion = Math.round((targetRowTotal * weights[idx]) / weightSum);
                next[cellKey(colorwayId, size)] = portion;
                allocated += portion;
            }
        });

        onChange(next);
    };

    const copyPreviousRow = (rowIdx: number) => {
        if (rowIdx <= 0) return;
        const prev = colorways[rowIdx - 1];
        const curr = colorways[rowIdx];
        const next = { ...values };

        sizes.forEach((size) => {
            next[cellKey(curr.id, size)] = values[cellKey(prev.id, size)] ?? 0;
        });

        onChange(next);
    };

    const grandTotal = colorways.reduce(
        (sum, c) => sum + sizes.reduce((rowSum, s) => rowSum + (values[cellKey(c.id, s)] ?? 0), 0),
        0,
    );

    return (
        <div className="space-y-3 rounded-lg border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-950">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-3 dark:border-stone-800">
                <div>
                    <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                        Matrix Order Grid (Warna × Ukuran)
                    </h3>
                    <p className="text-xs text-stone-600 dark:text-stone-400">
                        Gunakan tombol panah / Tab untuk pindah cepat antar sel ukuran.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <label htmlFor="curve-total" className="text-xs font-medium text-stone-700 dark:text-stone-300">
                        Target Pcs / Warna:
                    </label>
                    <input
                        id="curve-total"
                        type="number"
                        min={1}
                        value={targetRowTotal}
                        onChange={(e) => setTargetRowTotal(Number(e.target.value) || 0)}
                        className="w-20 rounded-md border border-stone-300 px-2 py-1 text-right text-xs font-medium tabular-nums dark:border-stone-700 dark:bg-stone-900"
                    />
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                    <thead>
                        <tr className="border-b border-stone-200 text-left text-xs uppercase tracking-wide text-stone-600 dark:border-stone-800 dark:text-stone-400">
                            <th className="py-2 pr-4 font-semibold">Colorway</th>
                            {sizes.map((size) => (
                                <th key={size} className="px-2 py-2 text-center font-semibold">
                                    {size}
                                </th>
                            ))}
                            <th className="px-3 py-2 text-right font-semibold">Subtotal</th>
                            <th className="py-2 pl-3 text-right font-semibold">Aksi Cepat</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                        {colorways.map((color, rowIdx) => {
                            const rowSubtotal = sizes.reduce((acc, s) => acc + (values[cellKey(color.id, s)] ?? 0), 0);

                            return (
                                <tr key={color.id} className="hover:bg-stone-50 dark:hover:bg-stone-900/50">
                                    <td className="py-2 pr-4">
                                        <div className="flex items-center gap-2">
                                            <span
                                                className="h-3.5 w-3.5 shrink-0 rounded-full border border-stone-300"
                                                style={{ backgroundColor: color.hex_code }}
                                                aria-hidden="true"
                                            />
                                            <span className="font-medium text-stone-900 dark:text-stone-100">
                                                {color.color_name}
                                            </span>
                                        </div>
                                    </td>

                                    {sizes.map((size, colIdx) => {
                                        const key = cellKey(color.id, size);
                                        const val = values[key] ?? 0;
                                        const avail = availability?.[key];
                                        const isOver = avail !== undefined && val > avail;

                                        return (
                                            <td key={size} className="px-1.5 py-2 text-center">
                                                <input
                                                    ref={(el) => {
                                                        inputRefs.current[key] = el;
                                                    }}
                                                    type="number"
                                                    min={0}
                                                    aria-label={`${color.color_name} ukuran ${size}`}
                                                    value={val}
                                                    onChange={(e) => setCellValue(color.id, size, Number(e.target.value))}
                                                    onKeyDown={(e) => handleKeyDown(e, rowIdx, colIdx)}
                                                    className={`w-16 rounded-md border px-2 py-1 text-center font-medium tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-700 ${
                                                        isOver
                                                            ? 'border-red-500 bg-red-50 text-red-900'
                                                            : 'border-stone-300 bg-white text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100'
                                                    }`}
                                                />
                                                {avail !== undefined && (
                                                    <div className="mt-0.5 text-[11px] tabular-nums text-stone-500">
                                                        Avail: {avail}
                                                    </div>
                                                )}
                                            </td>
                                        );
                                    })}

                                    <td className="px-3 py-2 text-right font-semibold tabular-nums text-stone-900 dark:text-stone-100">
                                        {rowSubtotal} pcs
                                    </td>
                                    <td className="py-2 pl-3 text-right">
                                        <div className="inline-flex items-center gap-1">
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="outline"
                                                onClick={() => applySizeCurve(color.id)}
                                                title="Terapkan rasio kurva ukuran"
                                            >
                                                <SlidersHorizontal className="mr-1 h-3.5 w-3.5" />
                                                Rasio
                                            </Button>
                                            {rowIdx > 0 && (
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="ghost"
                                                    onClick={() => copyPreviousRow(rowIdx)}
                                                    title="Salin jumlah dari baris di atas"
                                                >
                                                    <Copy className="h-3.5 w-3.5" />
                                                </Button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                    <tfoot>
                        <tr className="border-t-2 border-stone-200 bg-stone-50 font-semibold dark:border-stone-700 dark:bg-stone-900">
                            <td className="py-2 pr-4 text-stone-800 dark:text-stone-200">Total per Ukuran</td>
                            {sizes.map((size) => {
                                const colTotal = colorways.reduce(
                                    (sum, c) => sum + (values[cellKey(c.id, size)] ?? 0),
                                    0,
                                );
                                return (
                                    <td key={size} className="px-2 py-2 text-center tabular-nums text-stone-900 dark:text-stone-100">
                                        {colTotal}
                                    </td>
                                );
                            })}
                            <td className="px-3 py-2 text-right tabular-nums text-emerald-800 dark:text-emerald-400">
                                {grandTotal} pcs
                            </td>
                            <td />
                        </tr>
                    </tfoot>
                </table>
            </div>
        </div>
    );
}
