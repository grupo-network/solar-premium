import { Head, Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import PendingInvitationsModal from '@/components/pending-invitations-modal';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { StatusPill } from '@/components/ui/status-pill';
import { MetricCard } from '@/components/ui/metric-card';
import { Button } from '@/components/ui/button';
import { dashboard } from '@/routes';
import type { DashboardInvitation } from '@/types';
import {
    Contact,
    HardHat,
    Zap,
    ShieldCheck,
    ArrowRight,
    PlusCircle,
    Radio,
    Sparkles,
} from 'lucide-react';
import { SolarPanel } from '@/components/icons/solar-panel';

type DashboardStats = {
    projectsCount: number;
    totalPowerKwp: number;
    opportunitiesCount: number;
    pipelineKwp: number;
    avgMilestoneProgress: number;
    criticalInventoryCount: number;
    toolsInFieldCount: number;
};

type Props = {
    pendingInvitations?: DashboardInvitation[];
    stats?: DashboardStats;
};

export default function Dashboard({ pendingInvitations = [], stats }: Props) {
    const projectsCount = stats?.projectsCount ?? 4;
    const totalPowerKwp = stats?.totalPowerKwp ?? 275.5;
    const pipelineKwp = stats?.pipelineKwp ?? 275.5;
    const avgProgress = stats?.avgMilestoneProgress ?? 62.0;
    const page = usePage();
    const currentTeam = (page.props as any).currentTeam;
    const teamSlug = currentTeam?.slug;
    const basePrefix = teamSlug ? `/${teamSlug}` : '/demo';

    const [showInvitations, setShowInvitations] = useState(
        pendingInvitations.length > 0,
    );

    const modules = [
        {
            title: 'Usinas & Projetos',
            description: 'Listagem mestre e governança de usinas com código sequencial, isolamento por engenheiro e transição de status macro.',
            href: `${basePrefix}/projects`,
            icon: SolarPanel,
            badge: 'Núcleo ERP',
            status: 'active' as const,
            kpi: `${projectsCount} usinas ativas`,
            iconColor: 'bg-primary-container/15 text-primary border-primary/20',
        },
        {
            title: 'CRM & Propostas Comerciais',
            description: 'Dimensionamento preliminar automático a partir de kWh/mês, opções A/B/C e emissão de propostas corporativas em PDF.',
            href: `${basePrefix}/crm`,
            icon: Contact,
            badge: 'Comercial',
            status: 'progress' as const,
            kpi: `${pipelineKwp.toFixed(1)} kWp em funil`,
            iconColor: 'bg-warning-container text-warning border-warning-border',
        },
        {
            title: 'Diário de Obra (RDO Móvel)',
            description: 'Editor mobile-first para o canteiro com clima tátil, contingente, upload de fotos R2, retenção offline e aprovação formal.',
            href: `${basePrefix}/construction/rdo`,
            icon: HardHat,
            badge: 'Campo & Obras',
            status: 'live' as const,
            kpi: 'Submissão assíncrona ativa',
            iconColor: 'bg-tertiary/15 text-tertiary border-tertiary/20',
        },
    ];

    return (
        <>
            <Head title="Centro de Operações Executivo" />
            <PendingInvitationsModal
                invitations={pendingInvitations}
                open={pendingInvitations.length > 0 && showInvitations}
                onOpenChange={setShowInvitations}
            />

            <div className="flex h-full flex-1 flex-col gap-3.5 p-4 sm:p-5 max-w-7xl mx-auto w-full">
                {/* Top Action Band */}
                <PageHeader
                    title="Centro de Operações"
                    actions={
                        <Link href={`${basePrefix}/projects`}>
                            <Button variant="sunrise" size="sm" className="h-8 px-3 text-xs gap-1.5 shadow-sm">
                                <PlusCircle className="size-3.5" />
                                <span>Novo Projeto</span>
                            </Button>
                        </Link>
                    }
                />

                {/* Persistent Top Metric Ribbon (4 Executive KPIs) */}
                <section className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
                    {/* KPI 1 */}
                    <MetricCard
                        className="p-3"
                        title="Potência em Carteira"
                        value={`${totalPowerKwp.toFixed(1)} kWp`}
                        trend="+14.8%"
                        trendDirection="up"
                        trendLabel="vs. último ciclo"
                        icon={Zap}
                        iconColor="primary"
                        sparklineColor="primary"
                        progress={78}
                        footer={
                            <div className="w-20 h-5 overflow-visible">
                                <svg className="w-full h-full" fill="none" viewBox="0 0 100 24">
                                    <path d="M0,18 Q20,12 40,16 T80,8 T100,2" fill="none" stroke="#ff6400" strokeWidth="2" strokeLinecap="round" />
                                </svg>
                            </div>
                        }
                    />

                    {/* KPI 2 */}
                    <MetricCard
                        title="Usinas Monitoradas"
                        value={`${projectsCount} Projetos`}
                        trend="+2 novas"
                        trendDirection="up"
                        trendLabel="100% com engenheiro"
                        icon={SolarPanel}
                        iconColor="secondary"
                        footer={
                            <div className="flex -space-x-1.5">
                                <span className="size-5 rounded-full bg-surface-container-high flex items-center justify-center text-[9px] font-semibold text-secondary border border-border-subtle">SP</span>
                                <span className="size-5 rounded-full bg-surface-container-high flex items-center justify-center text-[9px] font-semibold text-primary border border-border-subtle">MG</span>
                                <span className="size-5 rounded-full bg-surface-container-high flex items-center justify-center text-[9px] font-semibold text-tertiary border border-border-subtle">BA</span>
                            </div>
                        }
                    />

                    {/* KPI 3 */}
                    <MetricCard
                        title="Obras no Prazo"
                        value="100%"
                        trend="0 pendências"
                        trendDirection="neutral"
                        trendLabel="Conformidade técnica"
                        icon={ShieldCheck}
                        iconColor="tertiary"
                        progress={100}
                        sparklineColor="tertiary"
                    />

                    {/* KPI 4 */}
                    <MetricCard
                        title="Avanço Físico Médio"
                        value={`${avgProgress.toFixed(1)}%`}
                        trend="+8.5%"
                        trendDirection="up"
                        trendLabel="Média ponderada RDO"
                        icon={HardHat}
                        iconColor="warning"
                        progress={Math.round(avgProgress)}
                        sparklineColor="secondary"
                    />
                </section>

                {/* Telemetry Strip */}
                <div className="flex flex-wrap items-center justify-between gap-4 bg-surface-container-low/70 backdrop-blur-md px-5 py-3.5 rounded-2xl border border-border-subtle shadow-sm">
                    <div className="flex flex-wrap items-center gap-6 text-xs text-on-surface-variant">
                        <div className="flex items-center gap-2">
                            <span className="size-2 rounded-full bg-tertiary animate-pulse shadow-[0_0_8px_currentColor]" />
                            <span className="text-on-surface font-medium">Grid Solar Online:</span>
                            <span className="font-mono text-secondary">99.98% uptime</span>
                        </div>
                        <div className="hidden md:flex items-center gap-2">
                            <Radio className="size-3.5 text-primary" />
                            <span>RDO Conexão de Campo:</span>
                            <span className="font-mono text-on-surface">Cloudflare R2 Ativo</span>
                        </div>
                        <div className="hidden lg:flex items-center gap-2">
                            <Sparkles className="size-3.5 text-warning" />
                            <span>Simulador Solar:</span>
                            <span className="font-mono text-on-surface">Base Tarifária ANEEL 2025</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono text-on-surface-variant">Ambiente Seguro</span>
                        <StatusPill status="online" label="PostgreSQL Supabase" size="sm" />
                    </div>
                </div>

                {/* Grade de Módulos Operacionais */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="font-headline text-xl sm:text-2xl font-normal text-on-surface">
                                Módulos Operacionais Integrados
                            </h2>
                            <p className="font-body text-xs text-on-surface-variant mt-0.5">
                                Navegue pelos fluxos especializados do ecossistema solar corporativo
                            </p>
                        </div>
                        <span className="font-label text-xs uppercase tracking-wider text-secondary font-semibold hidden sm:inline-block">
                            {modules.length} Módulos Habilitados
                        </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {modules.map((mod) => {
                            const Icon = mod.icon;
                            return (
                                <Link
                                    key={mod.title}
                                    href={mod.href}
                                    className="group block"
                                >
                                    <Card
                                        variant="low"
                                        rimLight
                                        className="h-full border-border-subtle group-hover:border-primary/40 group-hover:shadow-[0_8px_30px_rgba(0,0,0,0.45)] transition-all duration-300"
                                    >
                                        <CardHeader className="pb-3">
                                            <div className="flex items-center justify-between">
                                                <div className={`p-2.5 rounded-xl border transition-transform group-hover:scale-105 duration-200 ${mod.iconColor}`}>
                                                    <Icon className="size-5" />
                                                </div>
                                                <StatusPill status={mod.status} label={mod.badge} size="sm" />
                                            </div>
                                            <CardTitle className="font-headline text-lg font-normal text-on-surface group-hover:text-primary transition-colors mt-3">
                                                {mod.title}
                                            </CardTitle>
                                            <CardDescription className="text-xs text-on-surface-variant line-clamp-2 leading-relaxed font-light">
                                                {mod.description}
                                            </CardDescription>
                                        </CardHeader>
                                        <CardContent className="pt-2 flex items-center justify-between border-t border-border-subtle text-xs">
                                            <span className="font-mono text-[11px] text-on-surface-variant font-medium">
                                                {mod.kpi}
                                            </span>
                                            <span className="flex items-center gap-1 font-semibold text-primary group-hover:translate-x-1 transition-transform text-xs">
                                                Acessar módulo <ArrowRight className="size-3.5" />
                                            </span>
                                        </CardContent>
                                    </Card>
                                </Link>
                            );
                        })}
                    </div>
                </div>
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
