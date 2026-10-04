import { useState, useMemo, useRef, useEffect } from 'react';
import { PageHeader } from '@/components/page-header';
import { StatusPill } from '@/components/ui/status-pill';
import { MetricCard } from '@/components/ui/metric-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    Building2,
    Zap,
    Search,
    ChevronDown,
    HardHat,
    Plus,
    FileCheck,
    ArrowRight,
} from 'lucide-react';

export interface ProjectItem {
    id: number;
    code: string;
    client_name: string;
    consumer_unit_code?: string;
    power_kwp: number;
    status: string;
    responsible_engineer?: { id: number; name: string };
    responsible_engineer_id?: number;
    city?: string;
    state?: string;
    created_at?: string;
}

interface ProjectDataGridProps {
    projects?: ProjectItem[];
    currentUserId?: number;
    currentUserRole?: string;
    onStatusChange?: (projectId: number, newStatus: string) => void;
    onSelectProject?: (project: ProjectItem) => void;
}

const DEFAULT_PROJECTS: ProjectItem[] = [
    {
        id: 1,
        code: 'USI-0001',
        client_name: 'Agropecuária Santa Maria',
        consumer_unit_code: 'UC-98765432',
        power_kwp: 50.0,
        status: 'Em Homologacao',
        responsible_engineer: { id: 12, name: 'Eng. Carlos Eduardo' },
        responsible_engineer_id: 12,
        city: 'Ribeirão Preto',
        state: 'SP',
    },
    {
        id: 2,
        code: 'USI-0002',
        client_name: 'Indústria Metalúrgica Alfa',
        consumer_unit_code: 'UC-11223344',
        power_kwp: 75.0,
        status: 'Em Obra',
        responsible_engineer: { id: 12, name: 'Eng. Carlos Eduardo' },
        responsible_engineer_id: 12,
        city: 'Campinas',
        state: 'SP',
    },
    {
        id: 3,
        code: 'USI-0003',
        client_name: 'Posto e Conveniência Rota Solar',
        consumer_unit_code: 'UC-55443322',
        power_kwp: 30.5,
        status: 'Em Engenharia',
        responsible_engineer: { id: 12, name: 'Eng. Carlos Eduardo' },
        responsible_engineer_id: 12,
        city: 'Sorocaba',
        state: 'SP',
    },
    {
        id: 4,
        code: 'USI-0004',
        client_name: 'Condomínio Residencial Bella Vista',
        consumer_unit_code: 'UC-99887766',
        power_kwp: 120.0,
        status: 'Comissionamento',
        responsible_engineer: { id: 99, name: 'Eng. Fernando Souza' },
        responsible_engineer_id: 99,
        city: 'São Carlos',
        state: 'SP',
    },
    {
        id: 5,
        code: 'USI-0005',
        client_name: 'Cooperativa Agrícola Holambra',
        consumer_unit_code: 'UC-33445566',
        power_kwp: 65.0,
        status: 'Em Suprimentos',
        responsible_engineer: { id: 12, name: 'Eng. Carlos Eduardo' },
        responsible_engineer_id: 12,
        city: 'Holambra',
        state: 'SP',
    },
    {
        id: 6,
        code: 'USI-0006',
        client_name: 'Centro Logístico Anhanguera',
        consumer_unit_code: 'UC-77889900',
        power_kwp: 250.0,
        status: 'Concluido',
        responsible_engineer: { id: 99, name: 'Eng. Fernando Souza' },
        responsible_engineer_id: 99,
        city: 'Jundiaí',
        state: 'SP',
    },
    {
        id: 7,
        code: 'USI-0007',
        client_name: 'Vinícola Serra da Mantiqueira',
        consumer_unit_code: 'UC-44556677',
        power_kwp: 85.0,
        status: 'Em Engenharia',
        responsible_engineer: { id: 12, name: 'Eng. Carlos Eduardo' },
        responsible_engineer_id: 12,
        city: 'São Bento do Sapucaí',
        state: 'SP',
    },
    {
        id: 8,
        code: 'USI-0008',
        client_name: 'Frigorífico Boi Gordo',
        consumer_unit_code: 'UC-88990011',
        power_kwp: 180.0,
        status: 'Em Obra',
        responsible_engineer: { id: 99, name: 'Eng. Fernando Souza' },
        responsible_engineer_id: 99,
        city: 'Barretos',
        state: 'SP',
    },
];

const MACRO_STATUSES = [
    'Em Engenharia',
    'Em Homologacao',
    'Em Suprimentos',
    'Em Obra',
    'Comissionamento',
    'Concluido',
];

interface KanbanColumnConfig {
    id: string;
    title: string;
    subtitle: string;
    dotColor: string;
    glowClass?: string;
    progressPercentage: number;
}

const KANBAN_COLUMNS: KanbanColumnConfig[] = [
    {
        id: 'Em Engenharia',
        title: 'Engenharia',
        subtitle: 'Projetos & Memoriais',
        dotColor: 'bg-secondary',
        progressPercentage: 20,
    },
    {
        id: 'Em Homologacao',
        title: 'Homologação',
        subtitle: 'Distribuidora',
        dotColor: 'bg-primary',
        glowClass: 'shadow-[0_0_8px_rgba(255,100,0,0.5)]',
        progressPercentage: 40,
    },
    {
        id: 'Em Suprimentos',
        title: 'Suprimentos',
        subtitle: 'Logística & Módulos',
        dotColor: 'bg-amber-400',
        progressPercentage: 60,
    },
    {
        id: 'Em Obra',
        title: 'Em Obra',
        subtitle: 'Montagem Canteiro',
        dotColor: 'bg-primary-container',
        glowClass: 'shadow-[0_0_8px_#ff6400]',
        progressPercentage: 75,
    },
    {
        id: 'Comissionamento',
        title: 'Comissionamento',
        subtitle: 'Testes de Carga',
        dotColor: 'bg-tertiary',
        glowClass: 'shadow-[0_0_8px_#00e475]',
        progressPercentage: 90,
    },
    {
        id: 'Concluido',
        title: 'Concluído',
        subtitle: 'Operando no Grid',
        dotColor: 'bg-emerald-400',
        glowClass: 'shadow-[0_0_8px_#00e475]',
        progressPercentage: 100,
    },
];

export function ProjectDataGrid({
    projects = DEFAULT_PROJECTS,
    currentUserId,
    currentUserRole = 'engineer',
    onStatusChange,
    onSelectProject,
}: ProjectDataGridProps) {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('todos');
    const [viewMode, setViewMode] = useState<ViewMode>('kanban');
    const [localProjects, setLocalProjects] = useState<ProjectItem[]>(projects);
    const [dragOverColumn, setDragOverColumn] = useState<string | null>(null);
    const [draggedProjectId, setDraggedProjectId] = useState<number | null>(null);
    const [selectedProjectForDetail, setSelectedProjectForDetail] = useState<ProjectItem | null>(null);
    const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);

    // Form para novo projeto
    const [newCode, setNewCode] = useState('');
    const [newClient, setNewClient] = useState('');
    const [newPower, setNewPower] = useState('');
    const [newUc, setNewUc] = useState('');
    const [newCity, setNewCity] = useState('');
    const [newStatus, setNewStatus] = useState('Em Engenharia');

    // Sincronização da barra de rolagem horizontal superior das colunas Kanban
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
    }, [viewMode, localProjects]);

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

    // Isolamento por Engenheiro Responsável
    const scopedProjects = useMemo(() => {
        if (!currentUserId || currentUserRole === 'admin' || currentUserRole === 'operations_manager') {
            return localProjects;
        }
        return localProjects.filter((p) => p.responsible_engineer_id === currentUserId);
    }, [localProjects, currentUserId, currentUserRole]);

    // Filtragem por busca e status
    const filteredProjects = useMemo(() => {
        return scopedProjects.filter((p) => {
            const matchesSearch =
                p.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                p.client_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (p.city && p.city.toLowerCase().includes(searchTerm.toLowerCase())) ||
                (p.consumer_unit_code && p.consumer_unit_code.toLowerCase().includes(searchTerm.toLowerCase())) ||
                (p.responsible_engineer?.name && p.responsible_engineer.name.toLowerCase().includes(searchTerm.toLowerCase()));

            const matchesStatus =
                selectedStatusFilter === 'todos' || p.status === selectedStatusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [scopedProjects, searchTerm, selectedStatusFilter]);

    // Métricas KPI
    const metrics = useMemo(() => {
        const total = scopedProjects.length;
        const totalPower = scopedProjects.reduce((acc, p) => acc + (p.power_kwp || 0), 0);
        const inEngineering = scopedProjects.filter((p) => p.status === 'Em Engenharia').length;
        const inHomologation = scopedProjects.filter((p) => p.status === 'Em Homologacao').length;
        const inConstruction = scopedProjects.filter((p) => p.status === 'Em Obra').length;

        return { total, totalPower: totalPower.toFixed(1), inEngineering, inHomologation, inConstruction };
    }, [scopedProjects]);

    const handleStatusTransition = (projectId: number, newStatusVal: string) => {
        setLocalProjects((prev) =>
            prev.map((p) => (p.id === projectId ? { ...p, status: newStatusVal } : p))
        );
        if (onStatusChange) {
            onStatusChange(projectId, newStatusVal);
        }
    };

    const handleAdvanceStage = (project: ProjectItem) => {
        const currentIndex = MACRO_STATUSES.indexOf(project.status);
        if (currentIndex >= 0 && currentIndex < MACRO_STATUSES.length - 1) {
            handleStatusTransition(project.id, MACRO_STATUSES[currentIndex + 1]);
        }
    };

    const handleCreateProject = () => {
        if (!newClient) return;

        const nextId = Math.max(...localProjects.map((p) => p.id), 0) + 1;
        const generatedCode = newCode || `USI-${String(nextId).padStart(4, '0')}`;

        const createdItem: ProjectItem = {
            id: nextId,
            code: generatedCode,
            client_name: newClient,
            consumer_unit_code: newUc || undefined,
            power_kwp: parseFloat(newPower) || 45.0,
            status: newStatus,
            responsible_engineer: { id: 12, name: 'Eng. Carlos Eduardo' },
            responsible_engineer_id: 12,
            city: newCity || 'São Paulo',
            state: 'SP',
        };

        setLocalProjects((prev) => [createdItem, ...prev]);
        setIsNewProjectModalOpen(false);
        setNewCode('');
        setNewClient('');
        setNewPower('');
        setNewUc('');
        setNewCity('');
    };

    const getStatusPill = (status: string) => {
        switch (status) {
            case 'Em Engenharia':
                return <StatusPill status="review" label="Em Engenharia" />;
            case 'Em Homologacao':
                return <StatusPill status="active" label="Em Homologação" />;
            case 'Em Suprimentos':
                return <StatusPill status="warning" label="Em Suprimentos" />;
            case 'Em Obra':
                return <StatusPill status="progress" label="Em Obra" />;
            case 'Comissionamento':
                return <StatusPill status="live" label="Comissionamento" />;
            case 'Concluido':
                return <StatusPill status="completed" label="Concluído" />;
            default:
                return <StatusPill status="neutral" label={status} />;
        }
    };

    const getEngineerInitials = (name?: string) => {
        if (!name) return 'EN';
        const parts = name.replace('Eng. ', '').split(' ');
        if (parts.length >= 2) {
            return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
        }
        return parts[0].slice(0, 2).toUpperCase();
    };

    return (
        <div className="space-y-4 max-w-full mx-auto w-full p-4 sm:p-6 pb-12">
            {/* Cabeçalho Compacto: Apenas título reduzido e botão Novo Projeto reposicionado */}
            <PageHeader
                title="Usinas & Projetos"
                actions={
                    <Button
                        variant="sunrise"
                        size="sm"
                        onClick={() => setIsNewProjectModalOpen(true)}
                        className="h-8 px-3 text-xs gap-1.5 shadow-sm"
                    >
                        <Plus className="size-3.5" />
                        <span>Novo Projeto</span>
                    </Button>
                }
            />

            {/* Faixa de KPIs Executivos Compacta */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 shrink-0">
                <MetricCard
                    className="p-3"
                    title="Usinas Ativas"
                    value={metrics.total}
                    trend="+100%"
                    trendLabel="Com engenheiro"
                    icon={Building2}
                    iconColor="secondary"
                    progress={100}
                    sparklineColor="secondary"
                />

                <MetricCard
                    className="p-3"
                    title="Potência em Carteira"
                    value={`${metrics.totalPower} kWp`}
                    trend="+50 kWp"
                    trendLabel="Capacidade instalada"
                    icon={Zap}
                    iconColor="primary"
                    progress={75}
                    sparklineColor="primary"
                />

                <MetricCard
                    className="p-3"
                    title="Fase de Homologação"
                    value={metrics.inHomologation}
                    trend="No Prazo"
                    trendLabel="Distribuidora"
                    icon={FileCheck}
                    iconColor="tertiary"
                    progress={100}
                    sparklineColor="tertiary"
                />

                <MetricCard
                    className="p-3"
                    title="Em Construção"
                    value={metrics.inConstruction}
                    trend="RDO Ativo"
                    trendLabel="Avanço de campo"
                    icon={HardHat}
                    iconColor="warning"
                    progress={62}
                    sparklineColor="secondary"
                />
            </div>

            {/* Barra de Filtros e Seleção de Visão Compacta */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 bg-surface-container-low rounded-xl p-2.5 border border-border-subtle shrink-0 shadow-xs">
                {/* Input de Busca */}
                <div className="relative w-full sm:w-80 flex items-center bg-surface-container rounded-lg px-3 py-1 border border-border-subtle">
                    <Search className="size-3.5 text-on-surface-variant mr-2 shrink-0" />
                    <input
                        placeholder="Buscar usina, código, UC ou engenheiro..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="bg-transparent border-none outline-none text-xs text-on-surface placeholder:text-on-surface-variant/60 w-full"
                    />
                    <span className="text-[10px] font-mono text-on-surface-variant bg-surface-container-high px-1 py-0.2 rounded">
                        /
                    </span>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
                    {/* Quick Status Pills */}
                    <div className="flex items-center gap-1 overflow-x-auto pb-0.5 sm:pb-0 scrollbar-none">
                        <button
                            type="button"
                            onClick={() => setSelectedStatusFilter('todos')}
                            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                                selectedStatusFilter === 'todos'
                                    ? 'bg-surface-container-high text-primary shadow-xs border border-primary/30'
                                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                            }`}
                        >
                            Todos ({scopedProjects.length})
                        </button>
                        {MACRO_STATUSES.map((status) => {
                            const count = scopedProjects.filter((p) => p.status === status).length;
                            const isSelected = selectedStatusFilter === status;
                            return (
                                <button
                                    key={status}
                                    type="button"
                                    onClick={() => setSelectedStatusFilter(status)}
                                    className={`px-2 py-1 rounded-full text-[11px] font-medium transition-all whitespace-nowrap cursor-pointer ${
                                        isSelected
                                            ? 'bg-surface-container-high text-primary font-semibold shadow-xs border border-primary/30'
                                            : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                                    }`}
                                >
                                    {status.replace('Em ', '')} ({count})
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
                            {KANBAN_COLUMNS.map((col) => {
                            const stageProjects = filteredProjects.filter((p) => p.status === col.id);
                            const stagePower = stageProjects
                                .reduce((acc, p) => acc + (p.power_kwp || 0), 0)
                                .toFixed(1);
                            const isDropTarget = dragOverColumn === col.id;

                            return (
                                <div
                                    key={col.id}
                                    onDragOver={(e) => {
                                        e.preventDefault();
                                        setDragOverColumn(col.id);
                                    }}
                                    onDragLeave={() => setDragOverColumn(null)}
                                    onDrop={(e) => {
                                        e.preventDefault();
                                        setDragOverColumn(null);
                                        const pId = Number(e.dataTransfer.getData('text/plain')) || draggedProjectId;
                                        if (pId) {
                                            handleStatusTransition(pId, col.id);
                                        }
                                    }}
                                    className={`flex-1 flex flex-col h-[630px] bg-surface-container-lowest/80 border rounded-xl min-w-[295px] max-w-[350px] shadow-xs transition-all duration-150 overflow-hidden ${
                                        isDropTarget
                                            ? 'border-primary shadow-md bg-surface-container-high/40 ring-1 ring-primary/40'
                                            : 'border-border-subtle'
                                    }`}
                                >
                                    {/* Cabeçalho FIXO da Coluna Kanban */}
                                    <div className="shrink-0 p-3 border-b border-border-subtle bg-surface-container-lowest flex flex-col gap-1">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-1.5 truncate">
                                                <span
                                                    className={`size-2 rounded-full shrink-0 ${col.dotColor} ${col.glowClass || ''} ${
                                                        col.id === 'Em Obra' || col.id === 'Comissionamento'
                                                            ? 'animate-pulse'
                                                            : ''
                                                    }`}
                                                />
                                                <span className="text-xs font-semibold text-on-surface truncate">
                                                    {col.title}
                                                </span>
                                            </div>
                                            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-surface-container-high text-on-surface-variant font-bold border border-border-subtle">
                                                {stageProjects.length}
                                            </span>
                                        </div>

                                        <div className="flex items-center justify-between text-[11px] text-on-surface-variant">
                                            <span className="truncate text-[10px] text-on-surface-variant/70">{col.subtitle}</span>
                                            <span className="font-mono text-[10px] text-secondary font-semibold shrink-0">
                                                {stagePower} kWp
                                            </span>
                                        </div>
                                    </div>

                                    {/* Área ROLÁVEL interna dos Cards (altura fixa na coluna, o que rola são os cards) */}
                                    <div className="flex-1 overflow-y-auto p-2.5 space-y-2.5 scrollbar-thin">
                                        {stageProjects.length === 0 ? (
                                            <div className="h-28 flex items-center justify-center text-xs text-on-surface-variant/40 border border-dashed border-border-subtle rounded-lg font-light">
                                                <span>Sem usinas nesta etapa</span>
                                            </div>
                                        ) : (
                                            stageProjects.map((project) => {
                                                const currentIndex = MACRO_STATUSES.indexOf(project.status);
                                                const nextStage =
                                                    currentIndex >= 0 && currentIndex < MACRO_STATUSES.length - 1
                                                        ? MACRO_STATUSES[currentIndex + 1]
                                                        : null;

                                                return (
                                                    <div
                                                        key={project.id}
                                                        draggable
                                                        onDragStart={(e) => {
                                                            e.dataTransfer.setData('text/plain', String(project.id));
                                                            setDraggedProjectId(project.id);
                                                        }}
                                                        onDragEnd={() => {
                                                            setDraggedProjectId(null);
                                                            setDragOverColumn(null);
                                                        }}
                                                        onClick={() => {
                                                            setSelectedProjectForDetail(project);
                                                            if (onSelectProject) onSelectProject(project);
                                                        }}
                                                        className="group relative bg-surface-container-low rounded-xl p-3 shadow-xs hover:border-primary/40 hover:bg-surface-container transition-all cursor-pointer border border-border-subtle flex flex-col gap-2.5"
                                                    >
                                                        {/* Topo do Card: Código e Potência */}
                                                        <div className="flex items-center justify-between gap-1">
                                                            <span className="font-mono text-xs font-bold text-primary">
                                                                {project.code}
                                                            </span>
                                                            <span className="font-mono text-[10px] font-semibold px-2 py-0.5 rounded-full bg-surface-container-high text-secondary border border-border-subtle">
                                                                {project.power_kwp} kWp
                                                            </span>
                                                        </div>

                                                        {/* Nome do Cliente */}
                                                        <div>
                                                            <h3 className="text-xs font-semibold text-on-surface leading-snug group-hover:text-primary transition-colors line-clamp-1">
                                                                {project.client_name}
                                                            </h3>
                                                            <div className="flex items-center justify-between text-[11px] text-on-surface-variant mt-1">
                                                                <span className="flex items-center gap-1 truncate max-w-[120px]">
                                                                    <Building2 className="size-3 text-secondary shrink-0" />
                                                                    <span className="truncate">{project.city}/{project.state}</span>
                                                                </span>
                                                                <span className="font-mono text-[10px] bg-surface-container px-1.5 py-0.5 rounded border border-border-subtle text-on-surface-variant/90">
                                                                    {project.consumer_unit_code || 'Sem UC'}
                                                                </span>
                                                            </div>
                                                        </div>

                                                        {/* Barra de Avanço da Etapa */}
                                                        <div className="space-y-1">
                                                            <div className="flex items-center justify-between text-[10px] text-on-surface-variant font-mono">
                                                                <span>Avanço</span>
                                                                <span className="font-bold text-on-surface">
                                                                    {col.progressPercentage}%
                                                                </span>
                                                            </div>
                                                            <div className="w-full bg-surface-container-high h-1.5 rounded-full overflow-hidden">
                                                                <div
                                                                    className="h-full rounded-full transition-all duration-300"
                                                                    style={{
                                                                        width: `${col.progressPercentage}%`,
                                                                        backgroundColor:
                                                                            col.id === 'Em Obra'
                                                                                ? '#ff6400'
                                                                                : col.id === 'Comissionamento' || col.id === 'Concluido'
                                                                                ? '#00e475'
                                                                                : '#a2d1bb',
                                                                    }}
                                                                />
                                                            </div>
                                                        </div>

                                                        {/* Rodapé do Card: Engenheiro Responsável e Ações Rápidas */}
                                                        <div
                                                            className="flex items-center justify-between pt-2 border-t border-border-subtle/60"
                                                            onClick={(e) => e.stopPropagation()}
                                                        >
                                                            <div className="flex items-center gap-1.5">
                                                                <div className="size-5 rounded-full bg-secondary-container text-secondary text-[9px] font-bold flex items-center justify-center border border-secondary/30">
                                                                    {getEngineerInitials(project.responsible_engineer?.name)}
                                                                </div>
                                                                <span className="text-[11px] text-on-surface-variant font-medium truncate max-w-[85px]">
                                                                    {project.responsible_engineer?.name?.replace('Eng. ', '') || 'Designar'}
                                                                </span>
                                                            </div>

                                                            <div className="flex items-center gap-1">
                                                                {nextStage && (
                                                                    <button
                                                                        type="button"
                                                                        title={`Avançar para ${nextStage}`}
                                                                        onClick={() => handleAdvanceStage(project)}
                                                                        className="p-1 rounded text-on-surface-variant hover:text-primary hover:bg-surface-container-high transition-colors"
                                                                    >
                                                                        <ArrowRight className="size-3.5" />
                                                                    </button>
                                                                )}

                                                                <DropdownMenu>
                                                                    <DropdownMenuTrigger asChild>
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="sm"
                                                                            className="h-6 px-1.5 text-[10px] text-on-surface-variant hover:text-primary hover:bg-surface-container-high gap-0.5"
                                                                        >
                                                                            <span>Mover</span>
                                                                            <ChevronDown className="size-3" />
                                                                        </Button>
                                                                    </DropdownMenuTrigger>
                                                                    <DropdownMenuContent
                                                                        align="end"
                                                                        className="bg-surface-container-high border-border-glass z-50 text-xs"
                                                                    >
                                                                        {MACRO_STATUSES.map((status) => (
                                                                            <DropdownMenuItem
                                                                                key={status}
                                                                                disabled={project.status === status}
                                                                                onClick={() => handleStatusTransition(project.id, status)}
                                                                                className="text-xs text-on-surface hover:text-primary hover:bg-surface-container cursor-pointer py-1"
                                                                            >
                                                                                {status}
                                                                            </DropdownMenuItem>
                                                                        ))}
                                                                    </DropdownMenuContent>
                                                                </DropdownMenu>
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
                /* VISÃO EM TABELA / LISTA */
                <div className="flex-1 overflow-y-auto min-h-0 rounded-xl border border-border-subtle bg-surface-container-lowest/40">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-10 text-center">
                                    <span className="sr-only">Seleção</span>
                                </TableHead>
                                <TableHead className="min-w-[140px]">Código & Usina</TableHead>
                                <TableHead className="min-w-[120px]">Unidade Consumidora</TableHead>
                                <TableHead className="min-w-[100px]">Potência (kWp)</TableHead>
                                <TableHead className="min-w-[150px]">Engenheiro Responsável</TableHead>
                                <TableHead className="min-w-[130px]">Status Macro</TableHead>
                                <TableHead className="text-right min-w-[100px]">Ações</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredProjects.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="py-8 text-center text-on-surface-variant text-xs">
                                        Nenhuma usina encontrada para os critérios selecionados.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredProjects.map((project) => (
                                    <TableRow
                                        key={project.id}
                                        className="cursor-pointer group"
                                        onClick={() => {
                                            setSelectedProjectForDetail(project);
                                            if (onSelectProject) onSelectProject(project);
                                        }}
                                    >
                                        <TableCell className="text-center" onClick={(e) => e.stopPropagation()}>
                                            <div className="size-3.5 rounded border border-border-subtle bg-surface-container-high mx-auto flex items-center justify-center group-hover:border-primary/50 transition-colors">
                                                <div className="size-1.5 rounded-xs bg-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="font-mono font-semibold text-primary text-xs">
                                                {project.code}
                                            </div>
                                            <div className="font-medium text-on-surface text-xs leading-snug">
                                                {project.client_name}
                                            </div>
                                            {project.city && (
                                                <span className="text-[10px] text-on-surface-variant font-light">
                                                    {project.city}/{project.state}
                                                </span>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <span className="font-mono text-on-surface-variant text-[11px] bg-surface-container px-1.5 py-0.5 rounded border border-border-subtle">
                                                {project.consumer_unit_code || '—'}
                                            </span>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-baseline gap-1">
                                                <span className="font-semibold text-on-surface text-xs">
                                                    {project.power_kwp}
                                                </span>
                                                <span className="text-[10px] text-on-surface-variant font-light">kWp</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-1.5">
                                                <div className="size-5 rounded-full bg-secondary-container text-secondary text-[9px] font-semibold flex items-center justify-center border border-secondary/30">
                                                    {getEngineerInitials(project.responsible_engineer?.name)}
                                                </div>
                                                <span className="text-xs text-on-surface">
                                                    {project.responsible_engineer?.name || 'Não designado'}
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            {getStatusPill(project.status)}
                                        </TableCell>
                                        <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="glass" size="sm" className="h-7 gap-1 text-[11px] px-2">
                                                        <span>Status</span>
                                                        <ChevronDown className="size-3 text-on-surface-variant" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end" className="bg-surface-container-high border-border-glass">
                                                    {MACRO_STATUSES.map((status) => (
                                                        <DropdownMenuItem
                                                            key={status}
                                                            disabled={project.status === status}
                                                            onClick={() => handleStatusTransition(project.id, status)}
                                                            className="text-xs text-on-surface hover:text-primary hover:bg-surface-container cursor-pointer"
                                                        >
                                                            {status}
                                                        </DropdownMenuItem>
                                                    ))}
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            )}

            {/* MODAL DE DETALHES TÉCNICOS DA USINA */}
            <Dialog
                open={Boolean(selectedProjectForDetail)}
                onOpenChange={(open) => {
                    if (!open) setSelectedProjectForDetail(null);
                }}
            >
                <DialogContent className="max-w-md bg-surface-container-low border-border-subtle">
                    {selectedProjectForDetail && (
                        <>
                            <DialogHeader>
                                <div className="flex items-center justify-between pr-4 mb-1">
                                    <span className="font-mono text-xs font-bold text-primary">
                                        {selectedProjectForDetail.code}
                                    </span>
                                    {getStatusPill(selectedProjectForDetail.status)}
                                </div>
                                <DialogTitle className="text-base font-headline font-semibold text-on-surface">
                                    {selectedProjectForDetail.client_name}
                                </DialogTitle>
                                <DialogDescription className="text-xs text-on-surface-variant">
                                    Ficha de acompanhamento técnico e governança de campo.
                                </DialogDescription>
                            </DialogHeader>

                            <div className="space-y-3 my-2">
                                <div className="grid grid-cols-2 gap-2.5 bg-surface-container rounded-xl p-2.5 border border-border-subtle">
                                    <div>
                                        <span className="text-[10px] text-on-surface-variant uppercase tracking-wider block">
                                            Potência Nominal
                                        </span>
                                        <span className="text-xs font-bold font-mono text-on-surface">
                                            {selectedProjectForDetail.power_kwp} kWp
                                        </span>
                                    </div>
                                    <div>
                                        <span className="text-[10px] text-on-surface-variant uppercase tracking-wider block">
                                            Unidade Consumidora
                                        </span>
                                        <span className="text-xs font-mono text-secondary">
                                            {selectedProjectForDetail.consumer_unit_code || 'Pendente'}
                                        </span>
                                    </div>
                                    <div>
                                        <span className="text-[10px] text-on-surface-variant uppercase tracking-wider block">
                                            Localização
                                        </span>
                                        <span className="text-xs text-on-surface">
                                            {selectedProjectForDetail.city}/{selectedProjectForDetail.state}
                                        </span>
                                    </div>
                                    <div>
                                        <span className="text-[10px] text-on-surface-variant uppercase tracking-wider block">
                                            Engenheiro Responsável
                                        </span>
                                        <span className="text-xs text-on-surface">
                                            {selectedProjectForDetail.responsible_engineer?.name || 'Não designado'}
                                        </span>
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-xs font-semibold text-on-surface">
                                        Mudar Status Operacional
                                    </label>
                                    <div className="grid grid-cols-2 gap-1.5">
                                        {MACRO_STATUSES.map((status) => (
                                            <button
                                                key={status}
                                                type="button"
                                                onClick={() => {
                                                    handleStatusTransition(selectedProjectForDetail.id, status);
                                                    setSelectedProjectForDetail((prev) => prev ? { ...prev, status } : null);
                                                }}
                                                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all text-left border ${
                                                    selectedProjectForDetail.status === status
                                                        ? 'bg-surface-container-high border-primary text-primary font-semibold'
                                                        : 'bg-surface-container border-border-subtle text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
                                                }`}
                                            >
                                                {status}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <DialogFooter className="gap-2 sm:gap-0">
                                <Button
                                    variant="glass"
                                    size="sm"
                                    onClick={() => setSelectedProjectForDetail(null)}
                                >
                                    Fechar
                                </Button>
                            </DialogFooter>
                        </>
                    )}
                </DialogContent>
            </Dialog>

            {/* MODAL PARA NOVO PROJETO */}
            <Dialog
                open={isNewProjectModalOpen}
                onOpenChange={setIsNewProjectModalOpen}
            >
                <DialogContent className="max-w-md bg-surface-container-low border-border-subtle">
                    <DialogHeader>
                        <DialogTitle className="text-base font-headline font-semibold text-on-surface">
                            Cadastrar Nova Usina Fotovoltaica
                        </DialogTitle>
                        <DialogDescription className="text-xs text-on-surface-variant">
                            Insira os dados técnicos iniciais para inclusão no fluxo de execução Kanban.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-3 my-2">
                        <div>
                            <label className="text-xs font-medium text-on-surface-variant block mb-1">
                                Nome do Cliente ou Usina *
                            </label>
                            <Input
                                placeholder="Ex: Cerâmica São Bento"
                                value={newClient}
                                onChange={(e) => setNewClient(e.target.value)}
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-2.5">
                            <div>
                                <label className="text-xs font-medium text-on-surface-variant block mb-1">
                                    Código (Opcional)
                                </label>
                                <Input
                                    placeholder="Ex: USI-0009"
                                    value={newCode}
                                    onChange={(e) => setNewCode(e.target.value)}
                                />
                            </div>
                            <div>
                                <label className="text-xs font-medium text-on-surface-variant block mb-1">
                                    Potência (kWp) *
                                </label>
                                <Input
                                    type="number"
                                    placeholder="Ex: 75.5"
                                    value={newPower}
                                    onChange={(e) => setNewPower(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2.5">
                            <div>
                                <label className="text-xs font-medium text-on-surface-variant block mb-1">
                                    Unidade Consumidora (UC)
                                </label>
                                <Input
                                    placeholder="Ex: UC-99112233"
                                    value={newUc}
                                    onChange={(e) => setNewUc(e.target.value)}
                                />
                            </div>
                            <div>
                                <label className="text-xs font-medium text-on-surface-variant block mb-1">
                                    Cidade
                                </label>
                                <Input
                                    placeholder="Ex: Ribeirão Preto"
                                    value={newCity}
                                    onChange={(e) => setNewCity(e.target.value)}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-medium text-on-surface-variant block mb-1">
                                Etapa Inicial
                            </label>
                            <select
                                value={newStatus}
                                onChange={(e) => setNewStatus(e.target.value)}
                                className="w-full bg-surface-container rounded-xl px-3 py-1.5 text-xs text-on-surface border border-border-subtle focus:outline-none focus:ring-1 focus:ring-primary-container"
                            >
                                {MACRO_STATUSES.map((status) => (
                                    <option key={status} value={status}>
                                        {status}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <DialogFooter className="gap-2 sm:gap-0">
                        <Button
                            variant="glass"
                            size="sm"
                            onClick={() => setIsNewProjectModalOpen(false)}
                        >
                            Cancelar
                        </Button>
                        <Button
                            variant="sunrise"
                            size="sm"
                            onClick={handleCreateProject}
                            disabled={!newClient}
                        >
                            Salvar Projeto
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

export default ProjectDataGrid;
