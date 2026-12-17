import { type SharedData } from '@/types';
import { usePage } from '@inertiajs/react';

export function PoweredBy({ className }: { className?: string }) {
    const { attribution } = usePage<SharedData>().props;

    if (!attribution) {
        return null;
    }

    return <span className={className}>&copy; {new Date().getFullYear()} KIRIMIN</span>;
}
