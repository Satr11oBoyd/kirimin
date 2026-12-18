import { cn } from '@/lib/utils';
import { ImgHTMLAttributes } from 'react';

/**
 * The Quest logo for headers, footers and auth screens.
 */
export default function ProjectSendLogo({ className, ...props }: ImgHTMLAttributes<HTMLImageElement>) {
    return (
        // Marked so an installed package can restyle the default wordmark;
        // only drawn when no logo was uploaded in Branding.
        <img
            data-slot="app-wordmark-default"
            src="/images/quest-logo.png"
            alt="Quest"
            className={cn('h-14 w-auto object-contain select-none', className)}
            {...props}
        />
    );
}
