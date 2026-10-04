import { useState, useMemo, useRef, useEffect } from 'react';
import { PageHeader } from '@/components/page-header';
import { ProposalSimulatorSheet } from './ProposalSimulatorSheet';
import { StatusPill } from '@/components/ui/status-pill';
import { MetricCard } from '@/components/ui/metric-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ViewSwitcher, type ViewMode } from '@/components/ui/view-switcher';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    Sun,
    Zap,
    DollarSign,
    Users,
    ArrowUpRight,
    Search,
    Building2,
    Plus,
    ChevronRight,
    Sparkles,
    CheckCircle2,
    XCircle,
    UserCheck,
    Briefcase,
    Calendar,
    Phone,
} from 'lucide-react';

export type CrmStageId =
    | 'Prospecção'
    | 'Visita Técnica'
    | 'Proposta Enviada'
    | 'Negociação'
    | 'Contrato Assinado'
    | 'Perdido';

export interface CommercialOpportunity {
    id: number;
    code: string;
    client_name: string;
    city: string;
    state: string;
    consumption_kwh: number;
    estimated_kwp: number;
    estimated_value: number;
    stage: CrmStageId;
    lead_source: 'Indicação' | 'Inbound' | 'Parceiro' | 'Outbound' | 'Evento';
    contact_name?: string;
    contact_phone?: string;
    sales_rep: {
        id: number;
        name: string;
        initials: string;
    };
    created_at: string;
}

interface CrmStageConfig {
    id: CrmStageId;
    title: string;
    subtitle: string;
    dotColor: string;
    glowClass?: string;
    probability: number;
}

const CRM_STAGES: CrmStageConfig[] = [
    {
        id: 'Prospecção',
        title: 'Prospecção',
        subtitle: 'Qualificação inicial',
        dotColor: 'bg-zinc-400',
        probability: 20,
    },
    {
        id: 'Visita Técnica',
        title: 'Visita Técnica',
        subtitle: 'Vistoria e medição',
        dotColor: 'bg-sky-400',
        glowClass: 'shadow-[0_0_8px_#38bdf8]',
        probability: 40,
    },
    {
        id: 'Proposta Enviada',
        title: 'Proposta Enviada',
        subtitle: 'Simulações A/B/C',
        dotColor: 'bg-amber-400',
        glowClass: 'shadow-[0_0_8px_#ffb596]',
        probability: 60,
    },
    {
        id: 'Negociação',
        title: 'Negociação',
        subtitle: 'Condições e fechamento',
        dotColor: 'bg-primary',
        glowClass: 'shadow-[0_0_8px_#ff6400]',
        probability: 80,
    },
    {
        id: 'Contrato Assinado',
        title: 'Contrato Assinado',
        subtitle: 'Convertido em Usina',
        dotColor: 'bg-emerald-400',
        glowClass: 'shadow-[0_0_8px_#00e475]',
        probability: 100,
    },
    {
        id: 'Perdido',
        title: 'Perdido',
        subtitle: 'Desqualificado',
        dotColor: 'bg-rose-500',
        probability: 0,
    },
];

const INITIAL_OPPORTUNITIES: CommercialOpportunity[] = [
    {
        id: 101,
        code: 'CRM-0101',
        client_name: 'Agropecuária Santa Maria',
        city: 'Ribeirão Preto',
        state: 'SP',
        consumption_kwh: 6000,
        estimated_kwp: 50.0,
        estimated_value: 195000,
        stage: 'Contrato Assinado',
        lead_source: 'Indicação',
        contact_name: 'Sr. Marcos Silveira',
        sales_rep: { id: 1, name: 'Marina Costa', initials: 'MC' },
        created_at: '2026-09-12',
    },
    {
        id: 102,
        code: 'CRM-0102',
        client_name: 'Indústria Metalúrgica Alfa',
        city: 'Campinas',
        state: 'SP',
        consumption_kwh: 9500,
        estimated_kwp: 75.0,
        estimated_value: 290000,
        stage: 'Proposta Enviada',
        lead_source: 'Inbound',
        contact_name: 'Eng. Roberto Dias',
        sales_rep: { id: 2, name: 'Lucas Brandão', initials: 'LB' },
        created_at: '2026-09-15',
    },
    {
        id: 103,
        code: 'CRM-0103',
        client_name: 'Posto e Conveniência Rota Solar',
        city: 'Sorocaba',
        state: 'SP',
        consumption_kwh: 3800,
        estimated_kwp: 30.5,
        estimated_value: 125000,
        stage: 'Visita Técnica',
        lead_source: 'Outbound',
        contact_name: 'Cláudio Ferreira',
        sales_rep: { id: 1, name: 'Marina Costa', initials: 'MC' },
        created_at: '2026-09-18',
    },
    {
        id: 104,
        code: 'CRM-0104',
        client_name: 'Condomínio Residencial Bella Vista',
        city: 'São Carlos',
        state: 'SP',
        consumption_kwh: 15000,
        estimated_kwp: 120.0,
        estimated_value: 460000,
        stage: 'Prospecção',
        lead_source: 'Parceiro',
        contact_name: 'Dra. Vanessa Lins',
        sales_rep: { id: 3, name: 'Camila Duarte', initials: 'CD' },
        created_at: '2026-09-20',
    },
    {
        id: 105,
        code: 'CRM-0105',
        client_name: 'Hotel Fazenda Serra Azul',
        city: 'Itupeva',
        state: 'SP',
        consumption_kwh: 8200,
        estimated_kwp: 65.0,
        estimated_value: 255000,
        stage: 'Negociação',
        lead_source: 'Indicação',
        contact_name: 'Sérgio Mattos',
        sales_rep: { id: 2, name: 'Lucas Brandão', initials: 'LB' },
        created_at: '2026-09-10',
    },
    {
        id: 106,
        code: 'CRM-0106',
        client_name: 'Frigorífico Boi Gordo',
        city: 'Barretos',
        state: 'SP',
        consumption_kwh: 22000,
        estimated_kwp: 180.0,
        estimated_value: 680000,
        stage: 'Contrato Assinado',
        lead_source: 'Parceiro',
        contact_name: 'Antônio Prado',
        sales_rep: { id: 1, name: 'Marina Costa', initials: 'MC' },
        created_at: '2026-09-05',
    },
    {
        id: 107,
        code: 'CRM-0107',
        client_name: 'Supermercado Econômico',
        city: 'Piracicaba',
        state: 'SP',
        consumption_kwh: 11000,
        estimated_kwp: 90.0,
        estimated_value: 345000,
        stage: 'Proposta Enviada',
        lead_source: 'Inbound',
        contact_name: 'Mauro Takahashi',
        sales_rep: { id: 3, name: 'Camila Duarte', initials: 'CD' },
        created_at: '2026-09-22',
    },
    {
        id: 108,
        code: 'CRM-0108',
        client_name: 'Clínica Médica São Lucas',
        city: 'Jundiaí',
        state: 'SP',
        consumption_kwh: 4500,
        estimated_kwp: 35.0,
        estimated_value: 140000,
        stage: 'Visita Técnica',
        lead_source: 'Inbound',
        contact_name: 'Dra. Letícia Ramos',
        sales_rep: { id: 1, name: 'Marina Costa', initials: 'MC' },
        created_at: '2026-09-24',
    },
    {
        id: 109,
        code: 'CRM-0109',
        client_name: 'Galpão Logístico Dutra',
        city: 'Guarulhos',
        state: 'SP',
        consumption_kwh: 18500,
        estimated_kwp: 150.0,
        estimated_value: 580000,
        stage: 'Negociação',
        lead_source: 'Outbound',
        contact_name: 'Eng. Flávio Gusmão',
        sales_rep: { id: 2, name: 'Lucas Brandão', initials: 'LB' },
        created_at: '2026-09-14',
    },
    {
        id: 110,
        code: 'CRM-0110',
        client_name: 'Padaria & Confeitaria Imperial',
        city: 'Limeira',
        state: 'SP',
        consumption_kwh: 2800,
        estimated_kwp: 22.0,
        estimated_value: 92000,
        stage: 'Prospecção',
        lead_source: 'Indicação',
        contact_name: 'Joaquim Silva',
        sales_rep: { id: 3, name: 'Camila Duarte', initials: 'CD' },
        created_at: '2026-09-26',
    },
    {
        id: 111,
        code: 'CRM-0111',
        client_name: 'Academia FitPower',
        city: 'Campinas',
        state: 'SP',
        consumption_kwh: 5200,
        estimated_kwp: 40.0,
        estimated_value: 160000,
        stage: 'Perdido',
        lead_source: 'Inbound',
        contact_name: 'Bruno Macedo',
        sales_rep: { id: 2, name: 'Lucas Brandão', initials: 'LB' },
        created_at: '2026-08-30',
    },
];

export default function CrmIndex() {
    const [opportunities, setOpportunities] = useState<CommercialOpportunity[]>(INITIAL_OPPORTUNITIES);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedStageFilter, setSelectedStageFilter] = useState<string>('todos');
    const [viewMode, setViewMode] = useState<ViewMode>('kanban');
    const [dragOverStage, setDragOverStage] = useState<CrmStageId | null>(null);
    const [draggedOpportunityId, setDraggedOpportunityId] = useState<number | null>(null);
    const [isNewOpportunityModalOpen, setIsNewOpportunityModalOpen] = useState(false);

    // Form para Nova Oportunidade
    const [newClientName, setNewClientName] = useState('');
    const [newCity, setNewCity] = useState('');
    const [newConsumption, setNewConsumption] = useState('');
    const [newEstimatedKwp, setNewEstimatedKwp] = useState('');
    const [newEstimatedValue, setNewEstimatedValue] = useState('');
    const [newLeadSource, setNewLeadSource] = useState<CommercialOpportunity['lead_source']>('Indicação');
    const [newStage, setNewStage] = useState<CrmStageId>('Prospecção');
    const [newContactName, setNewContactName] = useState('');

    // Sincronização da barra de rolagem horizontal superior
    const topScrollRef = useRef<HTMLDivElement>(null);
    const mainScrollRef = useRef<HTMLDivElement>(null);
    const isSyncingTopScroll = useRef(false);
    const isSyncingMainScroll = useRef(false);
    const [scrollTrackWidth, setScrollTrackWidth] = useState(1850);

    useEffect(() => {
        if (viewMode !== 'kanban') return;

        const updateScrollWidth = () => {
            if (mainScrollRef.current) {
                setScrollTrackWidth(mainScrollRef.current.scrollWidth);
            }
        };

        updateScrollWidth();

        const resizeObserver = new ResizeObserver(() => {
            updateScrollWidth();
        });

        if (mainScrollRef.current) {
            resizeObserver.observe(mainScrollRef.current);
        }

        window.addEventListener('resize', updateScrollWidth);

        return () => {
            resizeObserver.disconnect();
            window.removeEventListener('resize', updateScrollWidth);
        };
    }, [viewMode, opportunities]);

    const handleTopScroll = () => {
        if (isSyncingTopScroll.current) return;
        isSyncingMainScroll.current = true;
        if (topScrollRef.current && mainScrollRef.current) {
            mainScrollRef.current.scrollLeft = topScrollRef.current.scrollLeft;
        }
        requestAnimationFrame(() => {
            isSyncingMainScroll.current = false;
        });
    };

    const handleMainScroll = () => {
        if (isSyncingMainScroll.current) return;
        isSyncingTopScroll.current = true;
        if (topScrollRef.current && mainScrollRef.current) {
            topScrollRef.current.scrollLeft = mainScrollRef.current.scrollLeft;
        }
        requestAnimationFrame(() => {
            isSyncingTopScroll.current = false;
        });
    };

    // Filtragem por busca e etapa
    const filteredOpportunities = useMemo(() => {
        return opportunities.filter((op) => {
            const matchesSearch =
                op.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                op.client_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                op.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (op.contact_name && op.contact_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
                op.sales_rep.name.toLowerCase().includes(searchTerm.toLowerCase());

            const matchesStage = selectedStageFilter === 'todos' || op.stage === selectedStageFilter;

            return matchesSearch && matchesStage;
        });
    }, [opportunities, searchTerm, selectedStageFilter]);

    // Métricas Executivas do Pipeline Comercial
    const metrics = useMemo(() => {
        const active = opportunities.filter((o) => o.stage !== 'Perdido');
        const closed = opportunities.filter((o) => o.stage === 'Contrato Assinado');

        const pipelineValue = active
            .filter((o) => o.stage !== 'Contrato Assinado')
            .reduce((acc, o) => acc + o.estimated_value, 0);

        const totalKwpInNegotiation = active
            .filter((o) => o.stage !== 'Contrato Assinado')
            .reduce((acc, o) => acc + o.estimated_kwp, 0);

        const conversionRate = active.length > 0 ? ((closed.length / active.length) * 100).toFixed(1) : '0.0';

        const highPriorityCount = active.filter((o) => o.estimated_kwp >= 75.0).length;

        return {
            totalKwp: totalKwpInNegotiation.toFixed(1),
            pipelineValue: pipelineValue,
            conversionRate: `${conversionRate}%`,
            activeCount: active.length,
            highPriorityCount,
        };
    }, [opportunities]);

    const handleStageTransition = (opportunityId: number, targetStage: CrmStageId) => {
        setOpportunities((prev) =>
            prev.map((op) => (op.id === opportunityId ? { ...op, stage: targetStage } : op))
        );
    };

    const handleAdvanceStage = (op: CommercialOpportunity) => {
        const stageIndex = CRM_STAGES.findIndex((s) => s.id === op.stage);
        if (stageIndex >= 0 && stageIndex < CRM_STAGES.length - 2) {
            // Avança para a próxima etapa (não avança automaticamente para Perdido)
            handleStageTransition(op.id, CRM_STAGES[stageIndex + 1].id);
        }
    };

    const handleCreateOpportunity = () => {
        if (!newClientName) return;

        const nextId = Math.max(...opportunities.map((o) => o.id), 0) + 1;
        const code = `CRM-${String(nextId).padStart(4, '0')}`;
        const consumption = parseFloat(newConsumption) || 4500;
        const kwp = parseFloat(newEstimatedKwp) || parseFloat(((consumption / 30.0) / (4.5 * 0.78)).toFixed(1));
        const val = parseFloat(newEstimatedValue) || kwp * 3900;

        const created: CommercialOpportunity = {
            id: nextId,
            code,
            client_name: newClientName,
            city: newCity || 'São Paulo',
            state: 'SP',
            consumption_kwh: consumption,
            estimated_kwp: kwp,
            estimated_value: val,
            stage: newStage,
            lead_source: newLeadSource,
            contact_name: newContactName || undefined,
            sales_rep: { id: 1, name: 'Marina Costa', initials: 'MC' },
            created_at: new Date().toISOString().split('T')[0],
        };

        setOpportunities((prev) => [created, ...prev]);
        setIsNewOpportunityModalOpen(false);
        setNewClientName('');
        setNewCity('');
        setNewConsumption('');
        setNewEstimatedKwp('');
        setNewEstimatedValue('');
        setNewContactName('');
    };

    const getStagePill = (stage: CrmStageId) => {
        switch (stage) {
            case 'Contrato Assinado':
                return <StatusPill status="completed" label="Contrato Assinado" />;
            case 'Negociação':
                return <StatusPill status="active" label="Negociação" />;
            case 'Proposta Enviada':
                return <StatusPill status="progress" label="Proposta Enviada" />;
            case 'Visita Técnica':
                return <StatusPill status="review" label="Visita Técnica" />;
            case 'Perdido':
                return <StatusPill status="critical" label="Perdido" />;
            case 'Prospecção':
            default:
                return <StatusPill status="neutral" label="Prospecção" />;
        }
    };

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL',
            maximumFractionDigits: 0,
        }).format(value);
    };

    const formatCompactCurrency = (value: number) => {
        if (value >= 1000000) {
            return `R$ ${(value / 1000000).toFixed(1)}M`;
        }
        if (value >= 1000) {
            return `R$ ${(value / 1000).toFixed(0)}k`;
        }
        return `R$ ${value.toFixed(0)}`;
    };

    return (
        <div className="space-y-4 max-w-full mx-auto w-full p-4 sm:p-6 pb-12">
            {/* Cabeçalho Compacto Executivo */}
            <PageHeader
                title="CRM & Propostas"
                actions={
                    <div className="flex items-center gap-2">
                        <Button
                            variant="sunrise"
                            size="sm"
                            onClick={() => setIsNewOpportunityModalOpen(true)}
                            className="h-8 px-3 text-xs gap-1.5 shadow-sm"
                        >
                            <Plus className="size-3.5" />
                            <span>Nova Oportunidade</span>
                        </Button>
                        <ProposalSimulatorSheet
                            trigger={
                                <Button variant="glass" size="sm" className="h-8 px-3 text-xs gap-1.5">
                                    <Sun className="size-3.5 text-primary" />
                                    <span>Novo Dimensionamento</span>
                                </Button>
                            }
                        />
                    </div>
                }
            />

            {/* Faixa de KPIs Executivos do Pipeline Comercial */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 shrink-0">
                <MetricCard
                    className="p-3"
                    title="Potência em Negociação"
                    value={`${metrics.totalKwp} kWp`}
                    trend="+18.5%"
                    trendLabel="vs. ciclo anterior"
                    icon={Zap}
                    iconColor="primary"
                    progress={82}
                    sparklineColor="primary"
                />

                <MetricCard
                    title="Pipeline Comercial"
                    value={formatCompactCurrency(metrics.pipelineValue)}
                    trend="+14.2%"
                    trendLabel="Volume total em negociação"
                    icon={DollarSign}
                    iconColor="secondary"
                    progress={68}
                    sparklineColor="secondary"
                />

                <MetricCard
                    title="Taxa de Conversão"
                    value={metrics.conversionRate}
                    trend="+4.2%"
                    trendLabel="Conversão proposta -> contrato"
                    icon={ArrowUpRight}
                    iconColor="tertiary"
                    progress={parseFloat(metrics.conversionRate) || 34}
                    sparklineColor="tertiary"
                />

                <MetricCard
                    title="Oportunidades Ativas"
                    value={`${metrics.activeCount} Oportunidades`}
                    trend={`${metrics.highPriorityCount} alta potência`}
                    trendLabel="Acima de 75 kWp"
                    icon={Users}
                    iconColor="warning"
                />
            </div>

            {/* Barra de Filtros Rápidos e Alternador de Visão */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 bg-surface-container-low rounded-xl p-2.5 border border-border-subtle shrink-0 shadow-xs">
                {/* Input de Busca */}
                <div className="relative w-full sm:w-80 flex items-center bg-surface-container rounded-lg px-3 py-1 border border-border-subtle">
                    <Search className="size-3.5 text-on-surface-variant mr-2 shrink-0" />
                    <input
                        placeholder="Buscar oportunidade, cliente, cidade..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="bg-transparent border-none outline-none text-xs text-on-surface placeholder:text-on-surface-variant/60 w-full"
                    />
                    <span className="text-[10px] font-mono text-on-surface-variant bg-surface-container-high px-1 py-0.2 rounded">
                        /
                    </span>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
                    {/* Quick Stage Pills */}
                    <div className="flex items-center gap-1 overflow-x-auto pb-0.5 sm:pb-0 scrollbar-none">
                        <button
                            type="button"
                            onClick={() => setSelectedStageFilter('todos')}
                            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                                selectedStageFilter === 'todos'
                                    ? 'bg-surface-container-high text-primary shadow-xs border border-primary/30'
                                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                            }`}
                        >
                            Todos ({opportunities.length})
                        </button>
                        {CRM_STAGES.map((st) => {
                            const count = opportunities.filter((o) => o.stage === st.id).length;
                            const isSelected = selectedStageFilter === st.id;
                            return (
                                <button
                                    key={st.id}
                                    type="button"
                                    onClick={() => setSelectedStageFilter(st.id)}
                                    className={`px-2 py-1 rounded-full text-[11px] font-medium transition-all whitespace-nowrap cursor-pointer ${
                                        isSelected
                                            ? 'bg-surface-container-high text-primary font-semibold shadow-xs border border-primary/30'
                                            : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                                    }`}
                                >
                                    {st.title} ({count})
                                </button>
                            );
                        })}
                    </div>

                    {/* View Switcher (Kanban como padrão inicial) */}
                    <ViewSwitcher
                        value={viewMode}
                        onChange={setViewMode}
                        availableModes={['kanban', 'list']}
                    />
                </div>
            </div>

            {/* VISÃO KANBAN COM BARRA DE ROLAGEM NO TOPO, LARGURA +20% (295px-350px) E ALTURA FIXA (630px) */}
            {viewMode === 'kanban' ? (
                <div className="space-y-1.5">
                    {/* Barra de Rolagem Horizontal no TOPO das Colunas */}
                    <div
                        ref={topScrollRef}
                        onScroll={handleTopScroll}
                        className="overflow-x-auto overflow-y-hidden scrollbar-top h-3 bg-surface-container-lowest/80 rounded-full border border-border-subtle/80 px-1"
                        title="Barra de rolagem horizontal das colunas"
                    >
                        <div style={{ width: `${scrollTrackWidth}px`, height: '1px' }} />
                    </div>

                    {/* Track das Colunas Kanban (sem scrollbar inferior) */}
                    <div
                        ref={mainScrollRef}
                        onScroll={handleMainScroll}
                        className="overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                    >
                        <div className="flex gap-3.5 min-w-[1850px] 2xl:min-w-0 items-start">
                            {CRM_STAGES.map((col) => {
                                const stageOps = filteredOpportunities.filter((o) => o.stage === col.id);
                                const stageValue = stageOps.reduce((acc, o) => acc + o.estimated_value, 0);
                                const stagePower = stageOps.reduce((acc, o) => acc + o.estimated_kwp, 0).toFixed(1);
                                const isDropTarget = dragOverStage === col.id;

                                return (
                                    <div
                                        key={col.id}
                                        onDragOver={(e) => {
                                            e.preventDefault();
                                            setDragOverStage(col.id);
                                        }}
                                        onDragLeave={() => setDragOverStage(null)}
                                        onDrop={(e) => {
                                            e.preventDefault();
                                            setDragOverStage(null);
                                            const opId = Number(e.dataTransfer.getData('text/plain')) || draggedOpportunityId;
                                            if (opId) {
                                                handleStageTransition(opId, col.id);
                                            }
                                        }}
                                        className={`flex-1 flex flex-col h-[630px] bg-surface-container-lowest/80 border rounded-xl min-w-[295px] max-w-[350px] shadow-xs transition-all duration-150 overflow-hidden ${
                                            isDropTarget
                                                ? 'border-primary shadow-md bg-surface-container-high/40 ring-1 ring-primary/40'
                                                : 'border-border-subtle'
                                        }`}
                                    >
                                        {/* Cabeçalho FIXO da Coluna do Funil */}
                                        <div className="shrink-0 p-3 border-b border-border-subtle bg-surface-container-lowest flex flex-col gap-1">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-1.5 truncate">
                                                    <span
                                                        className={`size-2 rounded-full shrink-0 ${col.dotColor} ${col.glowClass || ''} ${
                                                            col.id === 'Proposta Enviada' || col.id === 'Negociação'
                                                                ? 'animate-pulse'
                                                                : ''
                                                        }`}
                                                    />
                                                    <span className="text-xs font-semibold text-on-surface truncate">
                                                        {col.title}
                                                    </span>
                                                </div>
                                                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-surface-container-high text-on-surface-variant font-bold border border-border-subtle">
                                                    {stageOps.length}
                                                </span>
                                            </div>

                                            <div className="flex items-center justify-between text-[11px] text-on-surface-variant">
                                                <span className="truncate text-[10px] text-on-surface-variant/70">{col.subtitle}</span>
                                                <span className="font-mono text-[10px] text-secondary font-semibold shrink-0">
                                                    {formatCompactCurrency(stageValue)} • {stagePower} kWp
                                                </span>
                                            </div>
                                        </div>

                                        {/* Área ROLÁVEL interna dos Cards (altura fixa, cards rolam internamente) */}
                                        <div className="flex-1 overflow-y-auto p-2.5 space-y-2.5 scrollbar-thin">
                                            {stageOps.length === 0 ? (
                                                <div className="h-28 flex items-center justify-center text-xs text-on-surface-variant/40 border border-dashed border-border-subtle rounded-lg font-light">
                                                    <span>Sem oportunidades nesta etapa</span>
                                                </div>
                                            ) : (
                                                stageOps.map((op) => {
                                                    const currentIndex = CRM_STAGES.findIndex((s) => s.id === op.stage);
                                                    const nextStage =
                                                        currentIndex >= 0 && currentIndex < CRM_STAGES.length - 2
                                                            ? CRM_STAGES[currentIndex + 1].id
                                                            : null;

                                                    return (
                                                        <div
                                                            key={op.id}
                                                            draggable
                                                            onDragStart={(e) => {
                                                                e.dataTransfer.setData('text/plain', String(op.id));
                                                                setDraggedOpportunityId(op.id);
                                                            }}
                                                            onDragEnd={() => {
                                                                setDraggedOpportunityId(null);
                                                                setDragOverStage(null);
                                                            }}
                                                            className="group relative bg-surface-container-low rounded-xl p-3 shadow-xs hover:border-primary/40 hover:bg-surface-container transition-all cursor-pointer border border-border-subtle flex flex-col gap-2.5"
                                                        >
                                                            {/* Topo do Card: Código, Potência e Origem */}
                                                            <div className="flex items-center justify-between gap-1">
                                                                <div className="flex items-center gap-1.5">
                                                                    <span className="font-mono text-xs font-bold text-primary">
                                                                        {op.code}
                                                                    </span>
                                                                    <span className="text-[9px] uppercase tracking-wider font-semibold px-1.5 py-0.2 rounded bg-surface-container text-on-surface-variant/80 border border-border-subtle">
                                                                        {op.lead_source}
                                                                    </span>
                                                                </div>
                                                                <span className="font-mono text-[10px] font-semibold px-2 py-0.5 rounded-full bg-surface-container-high text-secondary border border-border-subtle">
                                                                    {op.estimated_kwp.toFixed(1)} kWp
                                                                </span>
                                                            </div>

                                                            {/* Nome do Cliente e Valor */}
                                                            <div>
                                                                <h3 className="text-xs font-semibold text-on-surface leading-snug group-hover:text-primary transition-colors line-clamp-1">
                                                                    {op.client_name}
                                                                </h3>
                                                                <div className="flex items-center justify-between mt-1">
                                                                    <span className="font-mono text-xs font-bold text-on-surface">
                                                                        {formatCurrency(op.estimated_value)}
                                                                    </span>
                                                                    <span className="text-[10px] text-on-surface-variant font-mono flex items-center gap-1">
                                                                        <Zap className="size-2.5 text-amber-400" />
                                                                        <span>{op.consumption_kwh.toLocaleString('pt-BR')} kWh/mês</span>
                                                                    </span>
                                                                </div>
                                                            </div>

                                                            {/* Localização e Contato */}
                                                            <div className="flex items-center justify-between text-[11px] text-on-surface-variant">
                                                                <span className="flex items-center gap-1 truncate max-w-[130px]">
                                                                    <Building2 className="size-3 text-secondary shrink-0" />
                                                                    <span className="truncate">{op.city}/{op.state}</span>
                                                                </span>
                                                                {op.contact_name && (
                                                                    <span className="text-[10px] truncate max-w-[110px] text-on-surface-variant/70">
                                                                        {op.contact_name}
                                                                    </span>
                                                                )}
                                                            </div>

                                                            {/* Barra de Probabilidade do Funil */}
                                                            <div className="space-y-1">
                                                                <div className="flex items-center justify-between text-[10px] text-on-surface-variant font-mono">
                                                                    <span>Probabilidade</span>
                                                                    <span className="font-bold text-on-surface">
                                                                        {col.probability}%
                                                                    </span>
                                                                </div>
                                                                <div className="w-full bg-surface-container-high h-1.5 rounded-full overflow-hidden">
                                                                    <div
                                                                        className="h-full rounded-full transition-all duration-300"
                                                                        style={{
                                                                            width: `${col.probability}%`,
                                                                            backgroundColor:
                                                                                col.id === 'Contrato Assinado'
                                                                                    ? '#00e475'
                                                                                    : col.id === 'Negociação'
                                                                                    ? '#ff6400'
                                                                                    : col.id === 'Proposta Enviada'
                                                                                    ? '#ffb596'
                                                                                    : col.id === 'Visita Técnica'
                                                                                    ? '#38bdf8'
                                                                                    : col.id === 'Perdido'
                                                                                    ? '#ff5449'
                                                                                    : '#a2d1bb',
                                                                        }}
                                                                    />
                                                                </div>
                                                            </div>

                                                            {/* Rodapé do Card: Vendedor e Ações Rápidas */}
                                                            <div
                                                                className="flex items-center justify-between pt-2 border-t border-border-subtle/60"
                                                                onClick={(e) => e.stopPropagation()}
                                                            >
                                                                <div className="flex items-center gap-1.5">
                                                                    <div className="size-5 rounded-full bg-secondary-container text-secondary text-[9px] font-bold flex items-center justify-center border border-secondary/30">
                                                                        {op.sales_rep.initials}
                                                                    </div>
                                                                    <span className="text-[11px] text-on-surface-variant font-medium truncate max-w-[85px]">
                                                                        {op.sales_rep.name.split(' ')[0]}
                                                                    </span>
                                                                </div>

                                                                <div className="flex items-center gap-1.5">
                                                                    {/* Botão de Simulação de Proposta Integrado */}
                                                                    <ProposalSimulatorSheet
                                                                        leadName={op.client_name}
                                                                        initialConsumptionKwh={op.consumption_kwh}
                                                                        trigger={
                                                                            <button
                                                                                type="button"
                                                                                title="Simular Proposta A/B/C"
                                                                                className="h-6 px-2 rounded-md bg-surface-container text-on-surface-variant hover:text-primary hover:bg-surface-container-high border border-border-subtle text-[10px] font-medium flex items-center gap-1 transition-all cursor-pointer"
                                                                            >
                                                                                <Sun className="size-2.5 text-primary" />
                                                                                <span>Simular</span>
                                                                            </button>
                                                                        }
                                                                    />

                                                                    {/* Botão de Avanço Rápido */}
                                                                    {nextStage && (
                                                                        <button
                                                                            type="button"
                                                                            title={`Avançar para ${nextStage}`}
                                                                            onClick={() => handleAdvanceStage(op)}
                                                                            className="h-6 w-6 rounded-md bg-primary-container text-white hover:bg-primary flex items-center justify-center transition-all cursor-pointer shadow-xs"
                                                                        >
                                                                            <ChevronRight className="size-3.5" />
                                                                        </button>
                                                                    )}

                                                                    {op.stage === 'Contrato Assinado' && (
                                                                        <span
                                                                            title="Contrato Assinado: Usina gerada no pipeline de engenharia"
                                                                            className="text-[9px] font-mono text-tertiary bg-tertiary/10 border border-tertiary/30 px-1.5 py-0.5 rounded flex items-center gap-1"
                                                                        >
                                                                            <CheckCircle2 className="size-2.5" />
                                                                            <span>Usina Pronta</span>
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    );
                                                })
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            ) : (
                /* VISÃO EM TABELA / LISTA ALTERNATIVA */
                <div className="flex-1 overflow-y-auto min-h-0 rounded-xl border border-border-subtle bg-surface-container-lowest/40">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="min-w-[130px]">Código & Cliente</TableHead>
                                <TableHead className="min-w-[120px]">Localização</TableHead>
                                <TableHead className="min-w-[130px]">Consumo Médio</TableHead>
                                <TableHead className="min-w-[110px]">Potência (kWp)</TableHead>
                                <TableHead className="min-w-[130px]">Valor Estimado</TableHead>
                                <TableHead className="min-w-[120px]">Origem</TableHead>
                                <TableHead className="min-w-[140px]">Etapa do Funil</TableHead>
                                <TableHead className="min-w-[130px]">Consultor</TableHead>
                                <TableHead className="text-right min-w-[130px]">Ações</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredOpportunities.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={9} className="py-8 text-center text-on-surface-variant text-xs">
                                        Nenhuma oportunidade encontrada para os critérios selecionados.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredOpportunities.map((op) => (
                                    <TableRow key={op.id} className="hover:bg-surface-container/60 transition-colors">
                                        <TableCell>
                                            <div className="font-mono font-bold text-primary text-xs">
                                                {op.code}
                                            </div>
                                            <div className="font-medium text-on-surface text-xs leading-snug">
                                                {op.client_name}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-on-surface-variant text-xs font-light">
                                            {op.city}/{op.state}
                                        </TableCell>
                                        <TableCell className="font-mono text-on-surface text-xs">
                                            {op.consumption_kwh.toLocaleString('pt-BR')} kWh/mês
                                        </TableCell>
                                        <TableCell className="font-mono font-semibold text-secondary text-xs">
                                            {op.estimated_kwp.toFixed(1)} kWp
                                        </TableCell>
                                        <TableCell className="font-mono text-on-surface font-semibold text-xs">
                                            {formatCurrency(op.estimated_value)}
                                        </TableCell>
                                        <TableCell>
                                            <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-surface-container text-on-surface-variant border border-border-subtle">
                                                {op.lead_source}
                                            </span>
                                        </TableCell>
                                        <TableCell>
                                            {getStagePill(op.stage)}
                                        </TableCell>
                                        <TableCell className="text-xs text-on-surface-variant">
                                            {op.sales_rep.name}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <ProposalSimulatorSheet
                                                leadName={op.client_name}
                                                initialConsumptionKwh={op.consumption_kwh}
                                                trigger={
                                                    <Button variant="glass" size="sm" className="gap-1 text-xs text-primary hover:text-white h-7">
                                                        <Sun className="size-3 text-primary" />
                                                        <span>Simular</span>
                                                    </Button>
                                                }
                                            />
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            )}

            {/* Modal de Nova Oportunidade Comercial */}
            <Dialog open={isNewOpportunityModalOpen} onOpenChange={setIsNewOpportunityModalOpen}>
                <DialogContent className="sm:max-w-lg bg-surface-container-high border-border-glass text-on-surface">
                    <DialogHeader>
                        <div className="flex items-center gap-2 text-primary">
                            <Sparkles className="size-5" />
                            <DialogTitle className="font-headline text-lg">Nova Oportunidade Comercial</DialogTitle>
                        </div>
                        <DialogDescription className="text-xs text-on-surface-variant">
                            Cadastre um novo lead fotovoltaico para inclusão imediata no fluxo de vendas do Kanban.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-3.5 py-2 text-xs">
                        <div className="space-y-1.5">
                            <Label htmlFor="clientName" className="text-on-surface text-xs font-medium">Nome do Cliente ou Razão Social *</Label>
                            <Input
                                id="clientName"
                                placeholder="Ex: Cerâmica São Miguel Ltda"
                                value={newClientName}
                                onChange={(e) => setNewClientName(e.target.value)}
                                className="h-9 text-xs bg-surface-container-low"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-2.5">
                            <div className="space-y-1.5">
                                <Label htmlFor="city" className="text-on-surface text-xs font-medium">Município / UF</Label>
                                <Input
                                    id="city"
                                    placeholder="Ex: Araraquara/SP"
                                    value={newCity}
                                    onChange={(e) => setNewCity(e.target.value)}
                                    className="h-9 text-xs bg-surface-container-low"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="contactName" className="text-on-surface text-xs font-medium">Contato Principal</Label>
                                <Input
                                    id="contactName"
                                    placeholder="Ex: Carlos Mendes"
                                    value={newContactName}
                                    onChange={(e) => setNewContactName(e.target.value)}
                                    className="h-9 text-xs bg-surface-container-low"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2.5">
                            <div className="space-y-1.5">
                                <Label htmlFor="consumption" className="text-on-surface text-xs font-medium">Consumo (kWh/mês)</Label>
                                <Input
                                    id="consumption"
                                    type="number"
                                    placeholder="Ex: 5500"
                                    value={newConsumption}
                                    onChange={(e) => setNewConsumption(e.target.value)}
                                    className="h-9 text-xs bg-surface-container-low font-mono"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="estimatedKwp" className="text-on-surface text-xs font-medium">Potência (kWp)</Label>
                                <Input
                                    id="estimatedKwp"
                                    type="number"
                                    step="0.1"
                                    placeholder="Ex: 45.0"
                                    value={newEstimatedKwp}
                                    onChange={(e) => setNewEstimatedKwp(e.target.value)}
                                    className="h-9 text-xs bg-surface-container-low font-mono"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="estimatedValue" className="text-on-surface text-xs font-medium">Valor Estimado (R$)</Label>
                                <Input
                                    id="estimatedValue"
                                    type="number"
                                    placeholder="Ex: 180000"
                                    value={newEstimatedValue}
                                    onChange={(e) => setNewEstimatedValue(e.target.value)}
                                    className="h-9 text-xs bg-surface-container-low font-mono"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2.5">
                            <div className="space-y-1.5">
                                <Label htmlFor="leadSource" className="text-on-surface text-xs font-medium">Origem do Lead</Label>
                                <select
                                    id="leadSource"
                                    value={newLeadSource}
                                    onChange={(e) => setNewLeadSource(e.target.value as CommercialOpportunity['lead_source'])}
                                    className="w-full h-9 rounded-xl border border-border-subtle bg-surface-container-low px-3 py-1 text-xs text-on-surface focus:border-primary-container outline-none"
                                >
                                    <option value="Indicação">Indicação</option>
                                    <option value="Inbound">Inbound (Site / Redes)</option>
                                    <option value="Parceiro">Parceiro Comercial</option>
                                    <option value="Outbound">Outbound / Prospecção Ativa</option>
                                    <option value="Evento">Feira / Evento Setorial</option>
                                </select>
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="initialStage" className="text-on-surface text-xs font-medium">Etapa Inicial do Funil</Label>
                                <select
                                    id="initialStage"
                                    value={newStage}
                                    onChange={(e) => setNewStage(e.target.value as CrmStageId)}
                                    className="w-full h-9 rounded-xl border border-border-subtle bg-surface-container-low px-3 py-1 text-xs text-on-surface focus:border-primary-container outline-none"
                                >
                                    {CRM_STAGES.map((st) => (
                                        <option key={st.id} value={st.id}>
                                            {st.title}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    <DialogFooter className="gap-2 sm:gap-0 pt-2 border-t border-border-subtle">
                        <Button variant="ghost" onClick={() => setIsNewOpportunityModalOpen(false)}>
                            Cancelar
                        </Button>
                        <Button
                            variant="sunrise"
                            onClick={handleCreateOpportunity}
                            disabled={!newClientName}
                        >
                            Criar Oportunidade
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
