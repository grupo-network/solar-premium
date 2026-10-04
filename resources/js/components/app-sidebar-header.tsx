import { Breadcrumbs } from '@/components/breadcrumbs';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { Calendar, Bell } from 'lucide-react';
import type { BreadcrumbItem as BreadcrumbItemType } from '@/types';

export function AppSidebarHeader({
    breadcrumbs = [],
}: {
    breadcrumbs?: BreadcrumbItemType[];
}) {
    return (
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-border-subtle bg-surface-container-lowest/80 backdrop-blur-xl px-6 transition-[width,height] ease-linear md:px-6">
            <div className="flex items-center gap-3">
                <SidebarTrigger className="-ml-1 text-on-surface-variant hover:text-on-surface" />
                <Breadcrumbs breadcrumbs={breadcrumbs} />
            </div>

            <div className="hidden sm:flex items-center gap-3">
                <div className="flex items-center gap-1.5 bg-surface-container-low px-3 py-1.5 rounded-xl border border-border-subtle text-xs text-on-surface-variant font-medium">
                    <Calendar className="size-3.5 text-secondary" />
                    <span>Últimos 30 dias</span>
                </div>
                <div className="relative flex items-center p-2 rounded-xl text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer">
                    <Bell className="size-4" />
                    <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-primary-container ring-2 ring-surface-container-lowest" />
                </div>
            </div>
        </header>
    );
}
