import { Link, usePage } from '@inertiajs/react';
import {
    LayoutGrid,
    Contact,
    HardHat,
    Package,
    Wrench,
    Activity,
    Users,
    PanelLeftClose,
    PanelLeftOpen,
    GitBranch,
} from 'lucide-react';
import { SolarPanel } from '@/components/icons/solar-panel';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { ThemeSwitch } from '@/components/theme-switch';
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

    // Usuário autenticado, perfis, módulos permitidos e versão dinâmica da aplicação
    const authUser = (page.props as any)?.auth?.user;
    const appVersion = page.props.appVersion;
    const versionLabel = appVersion?.label || 'v1.0.0';
    const userRoles: string[] = Array.isArray(authUser?.roles) && authUser.roles.length > 0
        ? authUser.roles
        : [authUser?.role || 'member'];
    const allowedModules: string[] | null = Array.isArray(authUser?.allowed_modules)
        ? authUser.allowed_modules
        : null;

    // Regra de autorização por módulos e perfis (Super Admin possui acesso irrestrito)
    const canAccess = (moduleKey: string, allowedRoles: string[]) => {
        if (!authUser) return false;
        if (userRoles.includes('super_admin')) return true;
        if (allowedModules !== null) {
            return allowedModules.includes(moduleKey);
        }
        return allowedRoles.some((r) => userRoles.includes(r));
    };

    // Setores operacionais com URLs 100% limpas e mapeamento de módulo/perfis autorizados
    const rawSectors = [
        {
            title: 'Plataforma',
            items: [
                {
                    moduleKey: 'dashboard',
                    title: 'Dashboard',
                    href: '/dashboard',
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
                    moduleKey: 'crm',
                    title: 'CRM',
                    href: '/crm',
                    icon: Contact,
                    allowedRoles: ['super_admin', 'commercial'],
                },
            ],
        },
        {
            title: 'Engenharia',
            items: [
                {
                    moduleKey: 'projects',
                    title: 'Usinas & Projetos',
                    href: '/projects',
                    icon: SolarPanel,
                    allowedRoles: ['super_admin', 'engineer', 'commercial'],
                },
                {
                    moduleKey: 'construction_rdo',
                    title: 'Diário de Obra',
                    href: '/construction/rdo',
                    icon: HardHat,
                    allowedRoles: ['super_admin', 'engineer', 'field_operator'],
                },
                {
                    moduleKey: 'maintenance',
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
                    moduleKey: 'inventory',
                    title: 'Almoxarifado',
                    href: '/inventory',
                    icon: Package,
                    allowedRoles: ['super_admin', 'administrative'],
                },
                {
                    moduleKey: 'tools',
                    title: 'Ferramentaria',
                    href: '/tools',
                    icon: Wrench,
                    allowedRoles: ['super_admin', 'administrative'],
                },
                {
                    moduleKey: 'users',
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
            items: sector.items
                .filter((item) => canAccess(item.moduleKey, item.allowedRoles))
                .map(({ title, href, icon }) => ({ title, href, icon })),
        }))
        .filter((sector) => sector.items.length > 0);

    // Destino inicial ao clicar no logo: primeiro módulo acessível ao usuário
    const homeUrl = navSectors[0]?.items[0]?.href ?? '/dashboard';

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <div className="flex items-center justify-between gap-1 p-1 group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-2 group-data-[collapsible=icon]:p-0">
                    <SidebarMenu className="flex-1 group-data-[collapsible=icon]:flex-none">
                        <SidebarMenuItem>
                            <SidebarMenuButton
                                size="lg"
                                asChild
                                className="group-data-[collapsible=icon]:!p-0 group-data-[collapsible=icon]:size-8"
                            >
                                <Link href={homeUrl}>
                                    <AppLogo />
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                    <button
                        type="button"
                        onClick={toggleSidebar}
                        title={state === 'collapsed' ? 'Expandir barra lateral' : 'Recolher barra lateral'}
                        aria-label={state === 'collapsed' ? 'Expandir barra lateral' : 'Recolher barra lateral'}
                        className="size-7 group-data-[collapsible=icon]:size-8 flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-surface-container rounded-lg cursor-pointer shrink-0 transition-colors border border-transparent hover:border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        {state === 'collapsed' ? (
                            <PanelLeftOpen className="size-4 text-primary" />
                        ) : (
                            <PanelLeftClose className="size-4" />
                        )}
                    </button>
                </div>
            </SidebarHeader>

            <SidebarContent>
                <NavMain sectors={navSectors} />
            </SidebarContent>

            <SidebarFooter>
                {/* Alternância de tema claro / escuro */}
                <ThemeSwitch />

                <NavUser />

                {/* Versão dinâmica da aplicação */}
                <div className="border-t border-border-subtle/50 pt-1.5 px-1 group-data-[collapsible=icon]:px-0">
                    <div
                        title={`Versão ${versionLabel}`}
                        className="flex items-center justify-between gap-2 px-1.5 py-1 text-[11px] text-on-surface-variant/80 select-none group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
                    >
                        <span className="inline-flex items-center gap-1.5 group-data-[collapsible=icon]:hidden">
                            <GitBranch className="size-3 shrink-0 opacity-70" />
                            <span>Versão</span>
                        </span>
                        <span className="font-mono tabular-nums truncate group-data-[collapsible=icon]:text-[10px]">
                            {versionLabel}
                        </span>
                    </div>
                </div>
            </SidebarFooter>
            <SidebarRail />
        </Sidebar>
    );
}
