import { cn } from '@/lib/utils';
import { HTMLAttributes } from 'react';

/**
 * The KIRIMIN bold wordmark used wherever the default brand mark appears.
 */
export default function AppLogoIcon({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
    return (
        <span
            data-slot="app-logo-default"
            className={cn(
                'inline-flex items-center text-2xl leading-none font-extrabold tracking-tight uppercase select-none',
                className,
                'w-auto',
            )}
            {...props}
        >
            KIRIMIN
        </span>
    );
}
