import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { SidebarTrigger } from '@/components/ui/sidebar';
import type { AppLayoutProps } from '@/types';

export default function AppSidebarLayout({
    children,
}: AppLayoutProps) {
    return (
        <AppShell variant="sidebar">
            <AppSidebar />
            <AppContent variant="sidebar" className="relative overflow-x-hidden">
                {/* Mobile floating trigger */}
                <div className="md:hidden fixed top-3 left-3 z-40">
                    <SidebarTrigger className="bg-surface-container-low/90 backdrop-blur-md border border-border-subtle shadow-lg text-on-surface hover:text-white rounded-xl size-9" />
                </div>
                {children}
            </AppContent>
        </AppShell>
    );
}
