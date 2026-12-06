import { Head, Link, usePage } from '@inertiajs/react';
import { Contact, HardHat, ArrowRight, Plus, Package, Wrench, Activity } from 'lucide-react';
import { useState } from 'react';
import { SolarPanel } from '@/components/icons/solar-panel';
import { PageHeader } from '@/components/page-header';
import PendingInvitationsModal from '@/components/pending-invitations-modal';
import { Button } from '@/components/ui/button';
import { MetricCard } from '@/components/ui/metric-card';
import { dashboard } from '@/routes';
import type { DashboardInvitation } from '@/types';

type DashboardStats = {
    projectsCount: number;
    totalPowerKwp: number;
    opportunitiesCount: number;
    pipelineKwp: number;
    avgMilestoneProgress: number;
    inventoryItemsCount?: number;
    criticalInventoryCount: number;
    toolsInFieldCount: number;
    toolsTotalCount?: number;
    openTicketsCount?: number;
    activeContractsCount?: number;
};

type Props = {
    pendingInvitations?: DashboardInvitation[];
    stats?: DashboardStats;
};

const kwp = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const pct = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export default function Dashboard({ pendingInvitations = [], stats }: Props) {
    const projectsCount = stats?.projectsCount ?? 0;
    const totalPowerKwp = stats?.totalPowerKwp ?? 0;
    const pipelineKwp = stats?.pipelineKwp ?? 0;
    const opportunitiesCount = stats?.opportunitiesCount ?? 0;
    const avgProgress = stats?.avgMilestoneProgress ?? 0;
    const inventoryItemsCount = stats?.inventoryItemsCount ?? 0;
    const criticalInventoryCount = stats?.criticalInventoryCount ?? 0;
    const toolsInFieldCount = stats?.toolsInFieldCount ?? 0;
    const toolsTotalCount = stats?.toolsTotalCount ?? 0;
    const openTicketsCount = stats?.openTicketsCount ?? 0;
    const activeContractsCount = stats?.activeContractsCount ?? 0;

    const page = usePage();
    const authUser = (page.props as any)?.auth?.user;
    const userRoles: string[] =
        Array.isArray(authUser?.roles) && authUser.roles.length > 0
            ? authUser.roles
            : [authUser?.role || 'member'];
    const allowedModules: string[] | null = Array.isArray(authUser?.allowed_modules)
        ? authUser.allowed_modules
        : null;

    const canAccess = (moduleKey: string, allowedRoles: string[]) => {
        if (!authUser) {
            return true;
        }
        if (userRoles.includes('super_admin')) {
            return true;
        }
        if (allowedModules !== null) {
            return allowedModules.includes(moduleKey);
        }
        return allowedRoles.some((r) => userRoles.includes(r));
    };

    const [showInvitations, setShowInvitations] = useState(pendingInvitations.length > 0);

    // Proporção carteira × negociação para a barra comparativa
    const totalKwp = totalPowerKwp + pipelineKwp;
    const portfolioShare = totalKwp > 0 ? (totalPowerKwp / totalKwp) * 100 : 0;

    const allModules = [
        {
            moduleKey: 'projects',
            allowedRoles: ['super_admin', 'engineer', 'commercial'],
            title: 'Usinas & Projetos',
            description: 'Acompanhe usinas, etapas de engenharia, obras e entregas em um só lugar',
            href: '/projects',
            icon: SolarPanel,
            sector: 'Engenharia',
            kpi: `${projectsCount} ${projectsCount === 1 ? 'usina ativa' : 'usinas ativas'}`,
        },
        {
            moduleKey: 'crm',
            allowedRoles: ['super_admin', 'commercial'],
            title: 'CRM & Propostas',
            description: 'Dimensionamento a partir do consumo em kWh/mês, opções A/B/C e propostas em PDF',
            href: '/crm',
            icon: Contact,
            sector: 'Comercial',
            kpi: `${kwp.format(pipelineKwp)} kWp em negociação`,
        },
        {
            moduleKey: 'construction_rdo',
            allowedRoles: ['super_admin', 'engineer', 'field_operator'],
            title: 'Diário de Obra',
            description: 'Registre clima, equipe em campo, fotos da obra e aprovações diárias',
            href: '/construction/rdo',
            icon: HardHat,
            sector: 'Campo',
            kpi: `Avanço médio ${pct.format(avgProgress)}%`,
        },
        {
            moduleKey: 'maintenance',
            allowedRoles: ['super_admin', 'engineer', 'field_operator'],
            title: 'Operação e Manutenção',
            description: 'Contratos preventivos, visitas técnicas, chamados corretivos com SLA e laudos',
            href: '/maintenance',
            icon: Activity,
            sector: 'O&M',
            kpi: `${activeContractsCount} ${activeContractsCount === 1 ? 'contrato' : 'contratos'} · ${openTicketsCount} ${openTicketsCount === 1 ? 'chamado aberto' : 'chamados abertos'}`,
        },
        {
            moduleKey: 'inventory',
            allowedRoles: ['super_admin', 'administrative'],
            title: 'Almoxarifado',
            description: 'Controle de insumos internos, custódia da equipe externa e transferências diretas',
            href: '/inventory',
            icon: Package,
            sector: 'Administrativo',
            kpi: `${inventoryItemsCount} ${inventoryItemsCount === 1 ? 'insumo' : 'insumos'} · ${criticalInventoryCount} ${criticalInventoryCount === 1 ? 'crítico' : 'críticos'}`,
        },
        {
            moduleKey: 'tools',
            allowedRoles: ['super_admin', 'administrative'],
            title: 'Ferramentaria',
            description: 'Catálogo de ferramentas, termos de responsabilidade em PDF e devoluções',
            href: '/tools',
            icon: Wrench,
            sector: 'Administrativo',
            kpi: `${toolsInFieldCount} em campo · ${toolsTotalCount} total`,
        },
    ];

    const modules = allModules.filter((mod) => canAccess(mod.moduleKey, mod.allowedRoles));

    return (
        <>
            <Head title="Centro de operações" />
            <PendingInvitationsModal
                invitations={pendingInvitations}
                open={pendingInvitations.length > 0 && showInvitations}
                onOpenChange={setShowInvitations}
            />

            <div className="mx-auto flex h-full w-full max-w-screen-2xl flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
                <PageHeader
                    title="Centro de operações"
                    actions={
                        canAccess('projects', ['super_admin', 'engineer', 'commercial']) ? (
                            <Button variant="sunrise" size="sm" asChild>
                                <Link href="/projects">
                                    <Plus className="size-4" />
                                    <span>Novo projeto</span>
                                </Link>
                            </Button>
                        ) : undefined
                    }
                />

                {/* Potência: o número principal da operação, com carteira × negociação */}
                <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                    <div className="flex flex-col justify-between gap-8 rounded-2xl border border-border-subtle bg-surface-container-low p-6 lg:col-span-2 lg:p-8">
                        <div className="flex items-start justify-between gap-4">
                            <div className="space-y-2">
                                <p className="text-sm text-on-surface-variant">Potência em carteira</p>
                                <p className="flex items-baseline gap-2 font-headline text-on-surface">
                                    <span className="text-5xl leading-none font-normal tabular-nums sm:text-6xl">
                                        {kwp.format(totalPowerKwp)}
                                    </span>
                                    <span className="text-xl text-on-surface-variant">kWp</span>
                                </p>
                            </div>
                            <p className="pt-1 text-right font-mono text-xs text-on-surface-variant tabular-nums">
                                {projectsCount} {projectsCount === 1 ? 'usina ativa' : 'usinas ativas'}
                            </p>
                        </div>

                        <div className="space-y-3">
                            <div
                                className="flex h-2 w-full gap-0.5 overflow-hidden rounded-full bg-surface-container-highest"
                                role="img"
                                aria-label={`Carteira ${kwp.format(totalPowerKwp)} kWp, em negociação ${kwp.format(pipelineKwp)} kWp`}
                            >
                                <div className="h-full rounded-full bg-primary" style={{ width: `${portfolioShare}%` }} />
                                {pipelineKwp > 0 && <div className="h-full flex-1 rounded-full bg-on-surface-variant/40" />}
                            </div>
                            <dl className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
                                <div className="flex items-center gap-2">
                                    <span className="size-2 rounded-full bg-primary" />
                                    <dt className="text-on-surface-variant">Carteira</dt>
                                    <dd className="font-mono text-on-surface tabular-nums">{kwp.format(totalPowerKwp)} kWp</dd>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="size-2 rounded-full bg-on-surface-variant/40" />
                                    <dt className="text-on-surface-variant">Em negociação</dt>
                                    <dd className="font-mono text-on-surface tabular-nums">
                                        {kwp.format(pipelineKwp)} kWp · {opportunitiesCount}{' '}
                                        {opportunitiesCount === 1 ? 'oportunidade' : 'oportunidades'}
                                    </dd>
                                </div>
                            </dl>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">
                        <MetricCard
                            title="Avanço físico médio"
                            value={`${pct.format(avgProgress)}%`}
                            progress={avgProgress}
                            trendLabel="Média dos marcos das usinas ativas"
                        />
                        <MetricCard
                            title="Oportunidades ativas"
                            value={opportunitiesCount}
                            trendLabel={`${kwp.format(pipelineKwp)} kWp em negociação no funil`}
                        />
                    </div>
                </section>

                {/* Pontos de atenção com dados reais do almoxarifado e da ferramentaria */}
                <section className="flex flex-wrap items-center gap-x-8 gap-y-3 rounded-xl border border-border-subtle bg-surface-container-lowest px-5 py-3 text-sm">
                    <Link
                        href="/inventory"
                        className="flex items-center gap-2 rounded-md text-on-surface-variant outline-none transition-colors hover:text-on-surface focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        <Package className="size-4" strokeWidth={1.75} />
                        <span>Estoque crítico</span>
                        <span
                            className={`font-mono tabular-nums ${criticalInventoryCount > 0 ? 'text-warning' : 'text-on-surface'}`}
                        >
                            {criticalInventoryCount} {criticalInventoryCount === 1 ? 'insumo' : 'insumos'}
                        </span>
                    </Link>
                    <Link
                        href="/tools"
                        className="flex items-center gap-2 rounded-md text-on-surface-variant outline-none transition-colors hover:text-on-surface focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        <Wrench className="size-4" strokeWidth={1.75} />
                        <span>Ferramentas em campo</span>
                        <span className="font-mono text-on-surface tabular-nums">{toolsInFieldCount}</span>
                    </Link>
                </section>

                {/* Módulos habilitados para o usuário */}
                {modules.length > 0 && (
                    <section className="space-y-4">
                        <div className="flex items-baseline justify-between gap-4">
                            <h2 className="font-headline text-xl font-normal text-on-surface sm:text-2xl">Módulos</h2>
                            <span className="hidden font-mono text-xs text-on-surface-variant sm:inline">
                                {modules.length} {modules.length === 1 ? 'habilitado' : 'habilitados'}
                            </span>
                        </div>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {modules.map((mod) => {
                                const Icon = mod.icon;

                                return (
                                    <Link
                                        key={mod.title}
                                        href={mod.href}
                                        className="group flex flex-col gap-4 rounded-xl border border-border-subtle bg-surface-container-low p-5 outline-none transition-colors hover:border-border-glass hover:bg-surface-container focus-visible:ring-2 focus-visible:ring-ring"
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="flex size-9 items-center justify-center rounded-lg border border-border-subtle bg-surface-container text-on-surface-variant">
                                                <Icon className="size-4" strokeWidth={1.75} />
                                            </span>
                                            <span className="text-xs text-on-surface-variant">{mod.sector}</span>
                                        </div>
                                        <div className="space-y-1">
                                            <h3 className="font-headline text-lg font-normal text-on-surface">{mod.title}</h3>
                                            <p className="line-clamp-2 text-sm leading-relaxed text-on-surface-variant">
                                                {mod.description}
                                            </p>
                                        </div>
                                        <div className="mt-auto flex items-center justify-between border-t border-border-subtle pt-3 text-xs">
                                            <span className="font-mono text-on-surface-variant tabular-nums">{mod.kpi}</span>
                                            <ArrowRight className="size-4 text-on-surface-variant transition-[color,transform] group-hover:translate-x-0.5 group-hover:text-on-surface" />
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    </section>
                )}
            </div>
        </>
    );
}

Dashboard.layout = () => ({
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
});
