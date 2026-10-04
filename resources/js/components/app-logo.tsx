import { usePage } from '@inertiajs/react';

import AppLogoIcon from '@/components/app-logo-icon';

export default function AppLogo() {
    const { name } = usePage().props;

    return (
        <div className="flex items-center gap-2.5">
            <div className="flex aspect-square size-8 items-center justify-center rounded-xl bg-primary-container text-white shadow-[0_2px_12px_rgba(255,100,0,0.35)]">
                <AppLogoIcon className="size-5 fill-current text-white" />
            </div>
            <div className="flex flex-col text-left">
                <span className="font-headline text-base font-semibold leading-none tracking-tight text-on-surface">
                    {name || 'Solar Premium'}
                </span>
                <span className="font-label text-[9px] uppercase tracking-widest text-primary font-semibold mt-1">
                    Solar Premium Ops
                </span>
            </div>
        </div>
    );
}
