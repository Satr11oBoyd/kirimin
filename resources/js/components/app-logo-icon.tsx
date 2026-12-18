import { cn } from '@/lib/utils';
import { ImgHTMLAttributes } from 'react';

/**
 * The Quest logo used wherever the default brand mark appears.
 */
export default function AppLogoIcon({ className, ...props }: ImgHTMLAttributes<HTMLImageElement>) {
    return (
        <img
            data-slot="app-logo-default"
            src="/images/quest-logo.png"
            alt="Quest"
            className={cn('h-8 w-auto object-contain select-none', className, 'w-auto')}
            {...props}
        />
    );
}
