import { cn } from '@/lib/utils';
import { HTMLAttributes } from 'react';

/**
 * The KIRIMIN bold wordmark for headers, footers and auth screens.
 */
export default function ProjectSendLogo({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
    return (
        // Marked so an installed package can restyle the default wordmark;
        // only drawn when no logo was uploaded in Branding.
        <span
            data-slot="app-wordmark-default"
            className={cn(
                'inline-flex items-center text-4xl font-extrabold tracking-tight uppercase select-none',
                className,
            )}
            {...props}
        >
            KIRIMIN
        </span>
    );
}
