import { cn } from '@/lib/utils';

interface GlassSkeletonProps {
    className?: string;
}

export function GlassSkeleton({ className }: GlassSkeletonProps) {
    return <div aria-hidden="true" className={cn('glass-skeleton rounded-xl', className)} />;
}

export function GlassDashboardSkeleton() {
    return (
        <div className="mx-auto w-full max-w-6xl space-y-5 p-4 sm:p-6" aria-label="Memuat data toko">
            <div className="space-y-2">
                <GlassSkeleton className="h-7 w-56" />
                <GlassSkeleton className="h-4 w-80 max-w-full" />
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                <GlassSkeleton className="h-28 rounded-2xl" />
                <GlassSkeleton className="h-28 rounded-2xl" />
                <GlassSkeleton className="h-28 rounded-2xl" />
                <GlassSkeleton className="h-28 rounded-2xl" />
            </div>
            <div className="grid gap-4 lg:grid-cols-3">
                <GlassSkeleton className="h-64 rounded-2xl lg:col-span-2" />
                <GlassSkeleton className="h-64 rounded-2xl" />
            </div>
            <GlassSkeleton className="h-44 rounded-2xl" />
        </div>
    );
}

export function GlassTableSkeleton({ rows = 5 }: { rows?: number }) {
    return (
        <div className="glass-card space-y-3 rounded-2xl p-4 sm:p-5" aria-label="Memuat tabel">
            <GlassSkeleton className="h-5 w-48" />
            <div className="space-y-2.5">
                {Array.from({ length: rows }).map((_, i) => (
                    <GlassSkeleton key={i} className="h-10 w-full" />
                ))}
            </div>
        </div>
    );
}
