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
    Users,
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
import type { NavSector } from '@/types';

export function AppSidebar() {
    const page = usePage();
    const { toggleSidebar, state } = useSidebar();

    // Usuário autenticado e seu perfil no sistema
    const authUser = (page.props as any)?.auth?.user;
    const userRole = authUser?.role || 'member';

    // Regra de autorização por perfil (Super Admin possui acesso irrestrito)
    const canAccess = (allowedRoles: string[]) => {
        if (!authUser) return false;
        if (userRole === 'super_admin') return true;
        return allowedRoles.includes(userRole);
    };

    // URL limpa do Dashboard (sem slug de time na URL)
    const dashboardUrl = '/dashboard';

    // Setores operacionais com URLs 100% limpas e mapeamento de perfis autorizados
    const rawSectors = [
        {
            title: 'Plataforma',
            items: [
                {
                    title: 'Dashboard',
                    href: dashboardUrl,
                    icon: LayoutGrid,
                    allowedRoles: [
                        'super_admin',
                        'engineer',
                        'commercial',
                        'field_operator',
                        'administrative',
                        'member',
                    ],
                },
            ],
        },
        {
            title: 'Comercial & Marketing',
            items: [
                {
                    title: 'CRM',
                    href: '/crm',
                    icon: Sun,
                    allowedRoles: ['super_admin', 'commercial'],
                },
            ],
        },
        {
            title: 'Engenharia',
            items: [
                {
                    title: 'Usinas & Projetos',
                    href: '/projects',
                    icon: Building2,
                    allowedRoles: ['super_admin', 'engineer', 'commercial'],
                },
                {
                    title: 'Homologação',
                    href: '/engineering/homologation',
                    icon: FileCheck,
                    allowedRoles: ['super_admin', 'engineer'],
                },
                {
                    title: 'Diário de Obra',
                    href: '/construction/rdo',
                    icon: HardHat,
                    allowedRoles: ['super_admin', 'engineer', 'field_operator'],
                },
                {
                    title: 'Operação e Manutenção',
                    href: '/maintenance',
                    icon: Activity,
                    allowedRoles: ['super_admin', 'engineer', 'field_operator'],
                },
            ],
        },
        {
            title: 'Administrativo',
            items: [
                {
                    title: 'Almoxarifado',
                    href: '/inventory',
                    icon: Package,
                    allowedRoles: ['super_admin', 'administrative'],
                },
                {
                    title: 'Ferramentaria',
                    href: '/tools',
                    icon: Wrench,
                    allowedRoles: ['super_admin', 'administrative'],
                },
                {
                    title: 'Gestão de Usuários',
                    href: '/users',
                    icon: Users,
                    allowedRoles: ['super_admin'],
                },
            ],
        },
    ];

    // Filtra os itens autorizados e remove setores vazios
    const navSectors: NavSector[] = rawSectors
        .map((sector) => ({
            title: sector.title,
            items: sector.items.filter((item) => canAccess(item.allowedRoles)),
        }))
        .filter((sector) => sector.items.length > 0);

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
