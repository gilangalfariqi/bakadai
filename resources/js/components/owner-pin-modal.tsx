import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ShieldCheck, X } from 'lucide-react';
import { FormEventHandler, useState } from 'react';

interface OwnerPinModalProps {
    open: boolean;
    title?: string;
    description?: string;
    onClose: () => void;
    onVerified: (pin: string) => void;
}

export default function OwnerPinModal({
    open,
    title = 'Otorisasi PIN 6-Digit Owner',
    description = 'Aksi sensitif ini memerlukan persetujuan PIN 6-Digit Owner (maks 5x percobaan sebelum dikunci 15 menit).',
    onClose,
    onVerified,
}: OwnerPinModalProps) {
    const [pin, setPin] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [verifying, setVerifying] = useState(false);

    if (!open) {
        return null;
    }

    const handleSubmit: FormEventHandler = async (e) => {
        e.preventDefault();
        setError(null);

        if (!/^\d{6}$/.test(pin)) {
            setError('PIN Owner harus tepat 6 digit angka.');
            return;
        }

        setVerifying(true);
        try {
            const csrfToken =
                document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content ?? '';
            const response = await fetch('/internal/owner-pin/verify', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                    'X-Owner-Pin': pin,
                },
                body: JSON.stringify({ owner_pin: pin }),
            });

            const payload = (await response.json()) as { verified?: boolean; message?: string };

            if (!response.ok || !payload.verified) {
                setError(payload.message ?? 'PIN Owner tidak valid.');
                return;
            }

            const verifiedPin = pin;
            setPin('');
            onVerified(verifiedPin);
        } catch {
            setError('Gagal menghubungi server untuk verifikasi PIN.');
        } finally {
            setVerifying(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-lg border border-stone-200 bg-white p-5 shadow-xl dark:border-stone-800 dark:bg-stone-950">
                <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <ShieldCheck className="h-5 w-5 text-emerald-700" />
                        <h2 className="text-base font-bold text-stone-900 dark:text-stone-100">{title}</h2>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded p-1 text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                <p className="mb-4 text-xs text-stone-600 dark:text-stone-400">{description}</p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <Label htmlFor="owner_pin_modal_input">PIN 6-Digit Owner</Label>
                        <Input
                            id="owner_pin_modal_input"
                            type="password"
                            inputMode="numeric"
                            maxLength={6}
                            value={pin}
                            onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                            placeholder="••••••"
                            className="text-center font-mono text-lg tracking-[0.4em]"
                            autoFocus
                            required
                        />
                    </div>

                    {error && (
                        <p className="rounded bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:bg-red-950/40 dark:text-red-300">
                            {error}
                        </p>
                    )}

                    <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" size="sm" onClick={onClose}>
                            Batal
                        </Button>
                        <Button type="submit" size="sm" disabled={verifying || pin.length !== 6}>
                            {verifying ? 'Memverifikasi...' : 'Verifikasi PIN'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
