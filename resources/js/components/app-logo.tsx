export default function AppLogo() {
    return (
        <>
            <div className="flex aspect-square size-8 items-center justify-center rounded-md bg-stone-900 font-mono text-xs font-bold tracking-tighter text-stone-50 dark:bg-stone-100 dark:text-stone-900">
                FOS
            </div>
            <div className="ml-1.5 grid flex-1 text-left text-sm">
                <span className="truncate leading-none font-bold tracking-tight">Fashion OS</span>
                <span className="truncate text-[10px] text-stone-500">Store &amp; Garment ERP</span>
            </div>
        </>
    );
}
