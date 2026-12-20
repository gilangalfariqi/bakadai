import { useState } from 'react';

export type DailyTrendPoint = {
    label: string;
    date: string;
    revenue_minor: number;
    profit_minor: number;
    units_sold: number;
};

export type CategoryBarItem = {
    label: string;
    value: number;
    sublabel?: string;
    tone?: 'aqua' | 'teal' | 'sky' | 'amber' | 'rose';
};

export type DonutSlice = {
    label: string;
    value: number;
    color: string;
};

const formatCompactIdr = (amount: number): string => {
    const abs = Math.abs(amount);
    const sign = amount < 0 ? '-' : '';
    if (abs >= 1_000_000_000) {
        return `${sign}Rp ${(abs / 1_000_000_000).toFixed(1)}M`;
    }
    if (abs >= 1_000_000) {
        return `${sign}Rp ${(abs / 1_000_000).toFixed(1)}jt`;
    }
    if (abs >= 1_000) {
        return `${sign}Rp ${Math.round(abs / 1_000)}rb`;
    }
    return `${sign}Rp ${abs}`;
};

const formatFullIdr = (amount: number): string =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);

export function LiquidAreaChart({
    data,
    showProfit = true,
    emptyMessage = 'Belum ada riwayat penjualan pada periode ini.',
}: {
    data: DailyTrendPoint[];
    showProfit?: boolean;
    emptyMessage?: string;
}) {
    const [activeIndex, setActiveIndex] = useState<number | null>(null);

    if (data.length === 0) {
        return (
            <div className="flex h-52 items-center justify-center rounded-xl border border-dashed border-cyan-700/20 text-xs text-slate-500 dark:text-slate-400">
                {emptyMessage}
            </div>
        );
    }

    const width = 620;
    const height = 210;
    const padX = 18;
    const padTop = 18;
    const padBottom = 30;
    const plotW = width - padX * 2;
    const plotH = height - padTop - padBottom;

    const maxVal = Math.max(
        1,
        ...data.map((d) => Math.max(d.revenue_minor, showProfit ? Math.max(0, d.profit_minor) : 0)),
    );

    const xAt = (idx: number) =>
        data.length === 1 ? padX + plotW / 2 : padX + (idx / (data.length - 1)) * plotW;
    const yAt = (val: number) => padTop + plotH - (Math.max(0, val) / maxVal) * plotH;

    const revenuePts = data.map((d, i) => `${xAt(i)},${yAt(d.revenue_minor)}`).join(' ');
    const revenueArea = `${padX},${padTop + plotH} ${revenuePts} ${xAt(data.length - 1)},${padTop + plotH}`;

    const profitPts = data.map((d, i) => `${xAt(i)},${yAt(Math.max(0, d.profit_minor))}`).join(' ');
    const activePoint = activeIndex !== null ? data[activeIndex] : data[data.length - 1];

    return (
        <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-200">
                        <span className="h-2.5 w-2.5 rounded-full bg-cyan-600 dark:bg-cyan-400" />
                        Penjualan
                    </span>
                    {showProfit && (
                        <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-200">
                            <span className="h-2.5 w-2.5 rounded-full bg-teal-500" />
                            Untung Bersih
                        </span>
                    )}
                </div>
                {activePoint && (
                    <div className="rounded-full bg-cyan-950/5 px-2.5 py-1 font-medium tabular-nums text-cyan-950 dark:bg-cyan-400/10 dark:text-cyan-100">
                        {activePoint.label}: <strong>{formatFullIdr(activePoint.revenue_minor)}</strong>
                        {showProfit ? ` · Untung ${formatCompactIdr(activePoint.profit_minor)}` : ` · ${activePoint.units_sold} pcs`}
                    </div>
                )}
            </div>

            <div className="w-full overflow-x-auto">
                <svg viewBox={`0 0 ${width} ${height}`} className="h-52 w-full min-w-[320px]">
                    <defs>
                        <linearGradient id="fosLiquidRevGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#0891b2" stopOpacity="0.42" />
                            <stop offset="100%" stopColor="#0891b2" stopOpacity="0.02" />
                        </linearGradient>
                    </defs>

                    {[0.25, 0.5, 0.75, 1].map((ratio) => {
                        const y = padTop + plotH * (1 - ratio);
                        return (
                            <line
                                key={ratio}
                                x1={padX}
                                y1={y}
                                x2={width - padX}
                                y2={y}
                                stroke="currentColor"
                                className="text-cyan-900/10 dark:text-cyan-200/10"
                                strokeDasharray="4 4"
                            />
                        );
                    })}

                    <polygon points={revenueArea} fill="url(#fosLiquidRevGrad)" />
                    <polyline
                        fill="none"
                        stroke="#0891b2"
                        strokeWidth="2.75"
                        strokeLinejoin="round"
                        strokeLinecap="round"
                        points={revenuePts}
                    />

                    {showProfit && (
                        <polyline
                            fill="none"
                            stroke="#14b8a6"
                            strokeWidth="2.25"
                            strokeDasharray="6 4"
                            strokeLinejoin="round"
                            strokeLinecap="round"
                            points={profitPts}
                        />
                    )}

                    {data.map((d, i) => {
                        const cx = xAt(i);
                        const cy = yAt(d.revenue_minor);
                        const isSelected = activeIndex === i;
                        const showLabel = data.length <= 8 || i % 2 === 0 || i === data.length - 1;
                        return (
                            <g
                                key={d.date}
                                onMouseEnter={() => setActiveIndex(i)}
                                onClick={() => setActiveIndex(i)}
                                className="cursor-pointer"
                            >
                                <circle
                                    cx={cx}
                                    cy={cy}
                                    r={isSelected ? 5.5 : 3.5}
                                    className="fill-cyan-600 stroke-white transition-all dark:fill-cyan-300 dark:stroke-slate-900"
                                    strokeWidth="2"
                                />
                                {showLabel && (
                                    <text
                                        x={cx}
                                        y={height - 8}
                                        textAnchor="middle"
                                        className="fill-slate-500 text-[10px] font-medium dark:fill-slate-400"
                                    >
                                        {d.label}
                                    </text>
                                )}
                            </g>
                        );
                    })}
                </svg>
            </div>
        </div>
    );
}

const BAR_TONE_CLASSES: Record<NonNullable<CategoryBarItem['tone']>, string> = {
    aqua: 'from-cyan-500 to-teal-500',
    teal: 'from-teal-500 to-emerald-500',
    sky: 'from-sky-500 to-cyan-500',
    amber: 'from-amber-400 to-orange-500',
    rose: 'from-rose-400 to-red-500',
};

export function LiquidBarChart({
    items,
    valueFormatter = (v) => `${v}`,
    emptyMessage = 'Belum ada data untuk ditampilkan.',
}: {
    items: CategoryBarItem[];
    valueFormatter?: (value: number) => string;
    emptyMessage?: string;
}) {
    if (items.length === 0) {
        return <p className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">{emptyMessage}</p>;
    }

    const maxVal = Math.max(1, ...items.map((item) => item.value));

    return (
        <div className="space-y-3">
            {items.map((item) => {
                const pct = Math.max(6, Math.round((item.value / maxVal) * 100));
                const tone = BAR_TONE_CLASSES[item.tone ?? 'aqua'];
                return (
                    <div key={item.label} className="space-y-1">
                        <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="truncate font-medium text-slate-800 dark:text-slate-200">{item.label}</span>
                            <span className="shrink-0 font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                                {valueFormatter(item.value)}
                                {item.sublabel ? (
                                    <span className="ml-1 font-normal text-slate-500 dark:text-slate-400">
                                        ({item.sublabel})
                                    </span>
                                ) : null}
                            </span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-cyan-950/10 dark:bg-cyan-300/10">
                            <div
                                className={`h-full rounded-full bg-gradient-to-r ${tone} transition-all duration-500`}
                                style={{ width: `${pct}%` }}
                            />
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

export function LiquidDonutChart({
    slices,
    centerLabel,
    centerValue,
}: {
    slices: DonutSlice[];
    centerLabel: string;
    centerValue: string;
}) {
    const total = slices.reduce((acc, s) => acc + Math.max(0, s.value), 0);
    const radius = 52;
    const circumference = 2 * Math.PI * radius;
    let cumulative = 0;

    return (
        <div className="flex flex-col items-center gap-4 sm:flex-row">
            <div className="relative h-36 w-36 shrink-0">
                <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
                    <circle
                        cx="70"
                        cy="70"
                        r={radius}
                        fill="none"
                        stroke="currentColor"
                        className="text-cyan-950/10 dark:text-cyan-200/10"
                        strokeWidth="16"
                    />
                    {total > 0 &&
                        slices.map((slice) => {
                            const frac = Math.max(0, slice.value) / total;
                            const dash = frac * circumference;
                            const offset = -cumulative * circumference;
                            cumulative += frac;
                            return (
                                <circle
                                    key={slice.label}
                                    cx="70"
                                    cy="70"
                                    r={radius}
                                    fill="none"
                                    stroke={slice.color}
                                    strokeWidth="16"
                                    strokeDasharray={`${dash} ${circumference}`}
                                    strokeDashoffset={offset}
                                    strokeLinecap="butt"
                                />
                            );
                        })}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {centerLabel}
                    </span>
                    <span className="text-sm font-bold tabular-nums text-slate-900 dark:text-slate-100">
                        {centerValue}
                    </span>
                </div>
            </div>

            <div className="w-full space-y-2 text-xs">
                {slices.map((slice) => {
                    const pct = total > 0 ? Math.round((slice.value / total) * 100) : 0;
                    return (
                        <div key={slice.label} className="flex items-center justify-between gap-2">
                            <span className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                                <span
                                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                                    style={{ backgroundColor: slice.color }}
                                />
                                {slice.label}
                            </span>
                            <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                                {pct}%
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
