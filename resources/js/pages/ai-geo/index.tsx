import { GlassCard } from '@/components/glass-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';
import { Globe, Mic, MicOff, QrCode, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface AiAndGeoProps {
    sampleJsonLd: Record<string, unknown> | null;
    samplePassportCode: string | null;
}

type SpeechRecognitionLike = {
    lang: string;
    continuous: boolean;
    interimResults: boolean;
    onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
    onerror: (() => void) | null;
    onend: (() => void) | null;
    start: () => void;
    stop: () => void;
};

export default function AiAndGeoPage({ sampleJsonLd, samplePassportCode }: AiAndGeoProps) {
    const [transcript, setTranscript] = useState('');
    const [voiceParsed, setVoiceParsed] = useState<Array<Record<string, unknown>>>([]);
    const [reviewsText, setReviewsText] = useState('');
    const [fitResult, setFitResult] = useState<Record<string, unknown> | null>(null);
    const [isListening, setIsListening] = useState(false);
    const [speechSupported, setSpeechSupported] = useState(false);
    const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

    useEffect(() => {
        const win = window as unknown as {
            SpeechRecognition?: new () => SpeechRecognitionLike;
            webkitSpeechRecognition?: new () => SpeechRecognitionLike;
        };
        const SpeechApi = win.SpeechRecognition ?? win.webkitSpeechRecognition;
        if (SpeechApi) {
            setSpeechSupported(true);
            const rec = new SpeechApi();
            rec.lang = 'id-ID';
            rec.continuous = false;
            rec.interimResults = false;
            rec.onresult = (event) => {
                const spoken = event.results[0]?.[0]?.transcript ?? '';
                if (spoken) {
                    setTranscript((prev) => (prev ? `${prev}, ${spoken}` : spoken));
                }
            };
            rec.onerror = () => setIsListening(false);
            rec.onend = () => setIsListening(false);
            recognitionRef.current = rec;
        }
        return () => {
            recognitionRef.current?.stop();
        };
    }, []);

    const toggleMicrophone = () => {
        if (!recognitionRef.current) return;
        if (isListening) {
            recognitionRef.current.stop();
            setIsListening(false);
        } else {
            setIsListening(true);
            recognitionRef.current.start();
        }
    };

    const csrfToken = () => document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content ?? '';

    const runVoiceParse = async () => {
        if (!transcript.trim()) return;
        const res = await fetch('/internal/ai/voice-opname-parse', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': csrfToken() },
            body: JSON.stringify({ transcript }),
        });
        if (res.ok) {
            const payload = (await res.json()) as { items: Array<Record<string, unknown>> };
            setVoiceParsed(payload.items);
        }
    };

    const runFitAudit = async () => {
        const reviews = reviewsText
            .split('\n')
            .map((r) => r.trim())
            .filter(Boolean);
        if (reviews.length === 0) return;
        const res = await fetch('/internal/geo/audit-fit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': csrfToken() },
            body: JSON.stringify({ reviews }),
        });
        if (res.ok) {
            setFitResult((await res.json()) as Record<string, unknown>);
        }
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Fashion AI & GEO', href: '/dashboard/ai-geo' }]}>
            <Head title="Fashion AI Copilot, Voice Opname & GEO — Fashion OS" />

            <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
                <GlassCard className="p-5 sm:p-6" variant="elevated">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                                <Sparkles className="h-6 w-6 text-emerald-600" />
                                Fashion AI Copilot, Voice Opname & GEO Visibility
                            </h1>
                            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                                Dikte stok gudang via mikrofon (`id-ID`), analisis sentimen ukuran ulasan, QR Garment Passport, & Schema.org `ProductGroup`.
                            </p>
                        </div>
                        {samplePassportCode && (
                            <Button size="sm" variant="outline" className="ios-press rounded-full" asChild>
                                <Link href={`/passport/${samplePassportCode}`}>
                                    <QrCode className="mr-1.5 h-4 w-4" />
                                    Preview QR Garment Passport
                                </Link>
                            </Button>
                        )}
                    </div>
                </GlassCard>

                <div className="grid gap-6 lg:grid-cols-2">
                    <GlassCard className="space-y-3 p-5">
                        <div className="flex items-center justify-between gap-2">
                            <h2 className="flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                                <Mic className="h-4 w-4 text-emerald-600" />
                                Hands-Free Voice Stock Opname & QC
                            </h2>
                            {speechSupported && (
                                <Button
                                    type="button"
                                    size="sm"
                                    variant={isListening ? 'destructive' : 'outline'}
                                    className="ios-press rounded-full text-xs"
                                    onClick={toggleMicrophone}
                                >
                                    {isListening ? (
                                        <>
                                            <MicOff className="mr-1.5 h-3.5 w-3.5" />
                                            Hentikan Rekam
                                        </>
                                    ) : (
                                        <>
                                            <Mic className="mr-1.5 h-3.5 w-3.5" />
                                            Dikte Suara (id-ID)
                                        </>
                                    )}
                                </Button>
                            )}
                        </div>
                        <div>
                            <Label htmlFor="voice_txt">Transkripsi Suara Gudang / QC</Label>
                            <Input
                                id="voice_txt"
                                value={transcript}
                                onChange={(e) => setTranscript(e.target.value)}
                                placeholder="Ucapkan atau ketik misal: Kemeja Linen Sage M 24 pcs, L 18 pcs..."
                                className="mt-1 rounded-xl bg-white/75 dark:bg-slate-900/70"
                            />
                        </div>
                        <Button
                            type="button"
                            size="sm"
                            className="ios-press rounded-xl"
                            disabled={!transcript.trim()}
                            onClick={() => void runVoiceParse()}
                        >
                            Ekstrak ke Tabel Opname
                        </Button>
                        {voiceParsed.length > 0 && (
                            <pre className="overflow-x-auto rounded-xl bg-slate-950 p-3.5 font-mono text-xs text-emerald-300">
                                {JSON.stringify(voiceParsed, null, 2)}
                            </pre>
                        )}
                    </GlassCard>

                    <GlassCard className="space-y-3 p-5">
                        <h2 className="flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                            <Globe className="h-4 w-4 text-indigo-600" />
                            Fashion GEO — NLP Fit-Feedback Review Analyzer
                        </h2>
                        <textarea
                            rows={4}
                            value={reviewsText}
                            onChange={(e) => setReviewsText(e.target.value)}
                            placeholder="Tempel 1 ulasan pembeli per baris (misal: bahan adem tapi size M agak sempit di bahu)..."
                            className="w-full rounded-xl border border-slate-300/80 bg-white/75 p-3 text-xs dark:border-slate-700 dark:bg-slate-900/70"
                        />
                        <Button
                            type="button"
                            size="sm"
                            className="ios-press rounded-xl"
                            disabled={!reviewsText.trim()}
                            onClick={() => void runFitAudit()}
                        >
                            Analisis Fit Sentiment
                        </Button>
                        {fitResult && (
                            <pre className="overflow-x-auto rounded-xl bg-slate-950 p-3.5 font-mono text-xs text-sky-300">
                                {JSON.stringify(fitResult, null, 2)}
                            </pre>
                        )}
                    </GlassCard>
                </div>

                {sampleJsonLd && (
                    <GlassCard className="space-y-2 p-5">
                        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                            Generated Schema.org `ProductGroup` JSON-LD (AI Shopping Ready)
                        </h2>
                        <pre className="max-h-72 overflow-auto rounded-xl bg-slate-950 p-3.5 font-mono text-xs text-slate-100">
                            {JSON.stringify(sampleJsonLd, null, 2)}
                        </pre>
                    </GlassCard>
                )}
            </div>
        </AppLayout>
    );
}
