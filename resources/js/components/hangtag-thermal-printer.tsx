import { Button } from '@/components/ui/button';
import { Printer, Smartphone } from 'lucide-react';
import { useState } from 'react';

export type HangtagVariantItem = {
    id: string;
    sku: string;
    short_code: string;
    barcode: string;
    style_name: string;
    color_name: string;
    size_code: string;
    retail_price_minor: number;
};

interface HangtagThermalPrinterProps {
    brandName: string;
    items: HangtagVariantItem[];
}

const formatRupiah = (amount: number): string =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);

export default function HangtagThermalPrinter({ brandName, items }: HangtagThermalPrinterProps) {
    const [showPrice, setShowPrice] = useState(true);

    const handleDesktopPrint = () => {
        window.print();
    };

    const handleRawBtAndroidPrint = () => {
        const lines = items.map((item) => {
            const priceLine = showPrice ? `${formatRupiah(item.retail_price_minor)}\n` : '';
            return [
                brandName.toUpperCase(),
                `${item.style_name}`,
                `${item.color_name} | SIZE: ${item.size_code}`,
                `SKU: ${item.sku} (${item.short_code})`,
                `BARCODE: ${item.barcode}`,
                priceLine,
                '--------------------------------',
            ].join('\n');
        });

        const base64Payload = btoa(unescape(encodeURIComponent(lines.join('\n'))));
        window.location.href = `rawbt:base64,${base64Payload}`;
    };

    if (items.length === 0) {
        return null;
    }

    return (
        <div className="space-y-4 rounded-lg border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-950">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-3 dark:border-stone-800 print:hidden">
                <div>
                    <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                        Cetak Stiker Hangtag & Barcode ({items.length} label)
                    </h3>
                    <p className="text-xs text-stone-600 dark:text-stone-400">
                        Mendukung Thermal 50×30mm / A4 Desktop serta ESC/POS Bluetooth Android (RawBT).
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-700 dark:text-stone-300">
                        <input
                            type="checkbox"
                            checked={showPrice}
                            onChange={(e) => setShowPrice(e.target.checked)}
                            className="rounded border-stone-300"
                        />
                        Tampilkan Harga
                    </label>
                    <Button type="button" size="sm" variant="outline" onClick={handleRawBtAndroidPrint}>
                        <Smartphone className="mr-1.5 h-3.5 w-3.5" />
                        Cetak Bluetooth HP (RawBT)
                    </Button>
                    <Button type="button" size="sm" onClick={handleDesktopPrint}>
                        <Printer className="mr-1.5 h-3.5 w-3.5" />
                        Cetak Thermal / A4
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 print:grid-cols-2 print:gap-2">
                {items.map((item) => (
                    <div
                        key={item.id}
                        className="flex flex-col justify-between rounded-md border border-dashed border-stone-300 bg-white p-2.5 text-stone-900 print:break-inside-avoid print:border-solid print:border-stone-900"
                    >
                        <div className="flex items-start justify-between gap-1">
                            <div className="min-w-0">
                                <div className="truncate text-[10px] font-bold uppercase tracking-wider text-stone-600">
                                    {brandName}
                                </div>
                                <div className="truncate text-xs font-semibold text-stone-900">{item.style_name}</div>
                                <div className="truncate text-[11px] text-stone-600">{item.color_name}</div>
                            </div>
                            <span className="shrink-0 rounded bg-stone-900 px-1.5 py-0.5 text-xs font-bold text-white">
                                {item.size_code}
                            </span>
                        </div>

                        <div className="my-2 flex flex-col items-center">
                            <img
                                src={`/internal/variants/${item.id}/barcode.svg`}
                                alt={`Barcode ${item.sku}`}
                                className="h-9 w-full object-contain"
                            />
                            <div className="mt-1 font-mono text-[10px] text-stone-700">
                                {item.sku} · {item.short_code}
                            </div>
                        </div>

                        {showPrice && (
                            <div className="border-t border-stone-200 pt-1 text-right text-xs font-bold tabular-nums text-stone-900">
                                {formatRupiah(item.retail_price_minor)}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
