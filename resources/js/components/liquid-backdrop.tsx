interface LiquidBackdropProps {
    variant?: 'app' | 'hero' | 'auth';
}

export default function LiquidBackdrop({ variant = 'app' }: LiquidBackdropProps) {
    const intensity = variant === 'hero' ? 'opacity-90' : variant === 'auth' ? 'opacity-85' : 'opacity-70';

    return (
        <div
            aria-hidden="true"
            className={`pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-gradient-to-br from-[#e7f6fa] via-[#f2fafc] to-[#dff1f7] dark:from-[#04151e] dark:via-[#061d29] dark:to-[#04121a] ${intensity}`}
        >
            {/* Primary flowing aqua currents */}
            <div
                className="liquid-flow-blob absolute -left-24 -top-28 h-[28rem] w-[28rem] rounded-full blur-3xl"
                style={{
                    background:
                        'radial-gradient(circle at 35% 35%, rgba(14, 165, 198, 0.32), rgba(56, 189, 218, 0.12) 55%, transparent 75%)',
                }}
            />
            <div
                className="liquid-flow-blob-slow absolute -right-24 top-1/4 h-[32rem] w-[32rem] rounded-full blur-3xl"
                style={{
                    background:
                        'radial-gradient(circle at 60% 40%, rgba(13, 148, 136, 0.26), rgba(34, 197, 212, 0.1) 58%, transparent 76%)',
                }}
            />
            <div
                className="liquid-flow-blob absolute -bottom-36 left-1/3 h-[26rem] w-[30rem] rounded-full blur-3xl"
                style={{
                    background:
                        'radial-gradient(circle at 50% 50%, rgba(2, 132, 199, 0.22), rgba(103, 232, 249, 0.08) 60%, transparent 78%)',
                }}
            />

            {/* Subtle animated water wave ribbons at the bottom */}
            <svg
                className="water-wave-track absolute bottom-0 left-0 h-36 w-[200%] text-cyan-500/12 dark:text-cyan-400/10"
                viewBox="0 0 1440 160"
                preserveAspectRatio="none"
            >
                <path
                    fill="currentColor"
                    d="M0,96 C180,144 360,32 540,80 C720,128 900,48 1080,88 C1260,128 1350,64 1440,96 L1440,160 L0,160 Z"
                />
            </svg>
            <svg
                className="water-wave-track absolute bottom-0 left-0 h-28 w-[200%] text-teal-500/10 dark:text-teal-300/10"
                style={{ animationDuration: '23s', animationDirection: 'reverse' }}
                viewBox="0 0 1440 160"
                preserveAspectRatio="none"
            >
                <path
                    fill="currentColor"
                    d="M0,112 C240,64 420,148 720,96 C1020,44 1200,136 1440,88 L1440,160 L0,160 Z"
                />
            </svg>
        </div>
    );
}
