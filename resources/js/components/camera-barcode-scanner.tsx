import { Button } from '@/components/ui/button';
import { Camera, CameraOff } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface CameraBarcodeScannerProps {
    onDetected: (code: string) => void;
}

type BarcodeDetectorInstance = {
    detect: (source: ImageBitmapSource) => Promise<Array<{ rawValue?: string }>>;
};

export default function CameraBarcodeScanner({ onDetected }: CameraBarcodeScannerProps) {
    const [active, setActive] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const videoRef = useRef<HTMLVideoElement | null>(null);

    useEffect(() => {
        if (!active) return;

        let cancelled = false;
        let stream: MediaStream | null = null;
        let timerId: number | null = null;

        const startCamera = async () => {
            try {
                setErrorMsg(null);
                if (!navigator.mediaDevices?.getUserMedia) {
                    setErrorMsg('Browser ini tidak mendukung akses kamera.');
                    setActive(false);
                    return;
                }

                stream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: 'environment' },
                });

                if (cancelled) {
                    stream.getTracks().forEach((t) => t.stop());
                    return;
                }

                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                    await videoRef.current.play();
                }

                const DetectorCtor = (window as unknown as { BarcodeDetector?: new (opts: { formats: string[] }) => BarcodeDetectorInstance }).BarcodeDetector;

                if (!DetectorCtor) {
                    setErrorMsg('Kamera aktif, tetapi BarcodeDetector native belum didukung di browser ini. Gunakan scanner USB atau ketik #04SL.');
                    return;
                }

                const detector = new DetectorCtor({ formats: ['ean_13', 'code_128', 'qr_code'] });

                const scanLoop = async () => {
                    if (cancelled || !videoRef.current) return;
                    try {
                        const barcodes = await detector.detect(videoRef.current);
                        const first = barcodes[0]?.rawValue;
                        if (first) {
                            onDetected(first);
                            setActive(false);
                            return;
                        }
                    } catch {
                        // ignore transient frame errors
                    }
                    timerId = window.setTimeout(() => void scanLoop(), 300);
                };

                void scanLoop();
            } catch {
                setErrorMsg('Izin kamera ditolak atau kamera tidak tersedia.');
                setActive(false);
            }
        };

        void startCamera();

        return () => {
            cancelled = true;
            if (timerId !== null) window.clearTimeout(timerId);
            stream?.getTracks().forEach((t) => t.stop());
        };
    }, [active, onDetected]);

    return (
        <div className="space-y-2">
            <Button
                type="button"
                size="sm"
                variant={active ? 'destructive' : 'outline'}
                onClick={() => setActive((prev) => !prev)}
            >
                {active ? (
                    <>
                        <CameraOff className="mr-1.5 h-3.5 w-3.5" />
                        Matikan Kamera HP
                    </>
                ) : (
                    <>
                        <Camera className="mr-1.5 h-3.5 w-3.5" />
                        Scan via Kamera HP
                    </>
                )}
            </Button>

            {errorMsg && <p className="text-xs text-amber-800 dark:text-amber-400">{errorMsg}</p>}

            {active && (
                <div className="overflow-hidden rounded-md border border-stone-300 bg-black">
                    <video ref={videoRef} className="h-44 w-full object-cover" muted playsInline />
                </div>
            )}
        </div>
    );
}
