import { usePage } from '@inertiajs/react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { useEffect, useState } from 'react';

type FlashProps = {
    flash?: {
        success?: string | null;
        error?: string | null;
    };
};

export default function GlassToast() {
    const { props } = usePage<FlashProps>();
    const success = props.flash?.success;
    const error = props.flash?.error;

    const [visibleMessage, setVisibleMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    useEffect(() => {
        if (error) {
            setVisibleMessage({ type: 'error', text: error });
        } else if (success) {
            setVisibleMessage({ type: 'success', text: success });
        } else {
            return;
        }

        const timer = window.setTimeout(() => {
            setVisibleMessage(null);
        }, 5200);

        return () => window.clearTimeout(timer);
    }, [success, error]);

    if (!visibleMessage) {
        return null;
    }

    const isError = visibleMessage.type === 'error';

    return (
        <div
            role="status"
            aria-live="polite"
            className="ios-island-enter glass-card fixed left-1/2 top-4 z-50 flex max-w-md -translate-x-1/2 items-center gap-2.5 rounded-full px-4 py-2.5 text-xs font-medium shadow-2xl"
        >
            {isError ? (
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
            ) : (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            )}
            <span className="text-slate-900 dark:text-slate-100">{visibleMessage.text}</span>
            <button
                type="button"
                onClick={() => setVisibleMessage(null)}
                aria-label="Tutup notifikasi"
                className="ml-1 rounded-full p-0.5 text-slate-500 transition-colors hover:bg-slate-900/10 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
            >
                <X className="h-3.5 w-3.5" />
            </button>
        </div>
    );
}
