import { cn } from '@/lib/utils';
import { type HTMLAttributes } from 'react';

interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
    interactive?: boolean;
    padded?: boolean;
    variant?: 'default' | 'elevated';
}

export function GlassCard({
    className,
    interactive = false,
    padded = true,
    variant = 'default',
    children,
    ...props
}: GlassCardProps) {
    return (
        <div
            className={cn(
                'glass-card glass-enter rounded-2xl',
                variant === 'elevated' && 'shadow-lg shadow-slate-900/5 ring-1 ring-white/40 dark:ring-white/10',
                interactive && 'glass-card-interactive cursor-pointer',
                padded && 'p-4 sm:p-5',
                className,
            )}
            {...props}
        >
            {children}
        </div>
    );
}
