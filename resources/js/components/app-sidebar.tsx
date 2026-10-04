import { Link, usePage } from '@inertiajs/react';
import {
    LayoutGrid,
    Building2,
    Sun,
    FileCheck,
    HardHat,
    Package,
    Wrench,
    Activity,
    PanelLeftClose,
    PanelLeftOpen,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarRail,
    useSidebar,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import type { NavSector } from '@/types';

export function AppSidebar() {
    const page = usePage();
    const { toggleSidebar, state } = useSidebar();
    const currentTeam = (page.props as any).currentTeam;
    const teamSlug = currentTeam?.slug;
    const dashboardUrl = currentTeam ? dashboard(teamSlug) : '/';
    const basePrefix = teamSlug ? `/${teamSlug}` : '/demo';

    const navSectors: NavSector[] = [
        {
            title: 'Plataforma',
            items: [
                {
                    title: 'Dashboard',
                    href: dashboardUrl,
                    icon: LayoutGrid,
                },
            ],
        },
        {
            title: 'Comercial & Marketing',
            items: [
                {
                    title: 'CRM',
                    href: `${basePrefix}/crm`,
                    icon: Sun,
                },
            ],
        },
        {
            title: 'Engenharia',
            items: [
                {
                    title: 'Usinas & Projetos',
                    href: `${basePrefix}/projects`,
                    icon: Building2,
                },
                {
                    title: 'Homologação',
                    href: `${basePrefix}/engineering/homologation`,
                    icon: FileCheck,
                },
                {
                    title: 'Diário de Obra',
                    href: `${basePrefix}/construction/rdo`,
                    icon: HardHat,
                },
                {
                    title: 'Operação e Manutenção',
                    href: `${basePrefix}/maintenance`,
                    icon: Activity,
                },
            ],
        },
        {
            title: 'Administrativo',
            items: [
                {
                    title: 'Almoxarifado',
                    href: `${basePrefix}/inventory`,
                    icon: Package,
                },
                {
                    title: 'Ferramentaria',
                    href: `${basePrefix}/tools`,
                    icon: Wrench,
                },
            ],
        },
    ];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <div className="flex items-center justify-between gap-1 p-1 group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:justify-center">
                    <SidebarMenu className="flex-1">
                        <SidebarMenuItem>
                            <SidebarMenuButton size="lg" asChild className="group-data-[collapsible=icon]:!p-0 group-data-[collapsible=icon]:size-8">
                                <Link href={dashboardUrl} prefetch>
                                    <AppLogo />
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                    <button
                        type="button"
                        onClick={toggleSidebar}
                        title="Recolher barra lateral"
                        className="size-7 flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-surface-container rounded-lg cursor-pointer shrink-0 transition-colors group-data-[collapsible=icon]:hidden border border-transparent hover:border-border-subtle"
                    >
                        <PanelLeftClose className="size-4" />
                        <span className="sr-only">Recolher barra lateral</span>
                    </button>
                </div>
            </SidebarHeader>

            <SidebarContent>
                <NavMain sectors={navSectors} />
            </SidebarContent>

            <SidebarFooter>
                {/* Botão de Recolher / Expandir na Sidebar */}
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            onClick={toggleSidebar}
                            tooltip={state === 'collapsed' ? 'Expandir barra lateral' : 'Recolher barra lateral'}
                            className="text-on-surface-variant hover:text-primary hover:bg-surface-container cursor-pointer transition-colors"
                        >
                            {state === 'collapsed' ? (
                                <PanelLeftOpen className="size-4 shrink-0 text-primary" />
                            ) : (
                                <PanelLeftClose className="size-4 shrink-0" />
                            )}
                            <span className="font-medium text-xs">
                                {state === 'collapsed' ? 'Expandir' : 'Recolher barra lateral'}
                            </span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>

                <NavUser />
            </SidebarFooter>
            <SidebarRail />
        </Sidebar>
    );
}
