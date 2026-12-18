import BrandLogo from '@/components/brand-logo';
import { SharedData } from '@/types';
import { usePage } from '@inertiajs/react';

export default function AppLogo() {
    const { name, branding } = usePage<SharedData>().props;

    if (branding?.logo_url) {
        return (
            <>
                <div className="flex aspect-square size-8 items-center justify-center">
                    <BrandLogo src={branding.logo_url} darkSrc={branding.logo_dark_url} alt="" className="size-7 object-contain" />
                </div>
                <div className="ml-1 grid flex-1 text-left text-sm">
                    <span className="mb-0.5 truncate leading-none font-semibold">{name}</span>
                </div>
            </>
        );
    }

    return (
        <div className="flex flex-1 items-center text-left">
            <span className="hidden size-8 items-center justify-center text-xl font-extrabold tracking-tight select-none group-data-[collapsible=icon]:flex">
                Q
            </span>
            <img
                src="/images/quest-logo.png"
                alt="Quest"
                className="h-8 w-auto object-contain select-none group-data-[collapsible=icon]:hidden"
            />
        </div>
    );
}
