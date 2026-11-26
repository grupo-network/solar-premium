import { useState, useMemo, useRef, useEffect } from 'react';
import { PageHeader } from '@/components/page-header';
import { StatusPill } from '@/components/ui/status-pill';
import { InsightCard } from '@/components/ui/insight-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ViewSwitcher, type ViewMode } from '@/components/ui/view-switcher';
import { ProjectFolderCard } from './ProjectFolderCard';
import { ProjectDetailSheet } from './ProjectDetailSheet';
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
    Zap,
    Search,
    ChevronDown,
    HardHat,
    Plus,
    FileCheck,
    ArrowRight,
} from 'lucide-react';
import { SolarPanel } from '@/components/icons/solar-panel';

export interface ProjectAttachment {
    id: number;
    name: string;
    size: number;
    type: string;
    category: 'Projeto / ART' | 'Memorial / Parecer' | 'Foto de Obra / RDO' | 'NF / Equipamento' | 'Outro';
    uploaded_at: string;
    uploaded_by: string;
    url?: string;
}

export interface ProjectMilestoneItem {
    id: number;
    title: string;
    stage: string;
    done: boolean;
}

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
    address?: string;
    distributor?: string;
    installation_type?: 'Solo' | 'Telhado Cerâmico' | 'Telhado Metálico' | 'Fibrocimento' | 'Carport' | '';
    inverter_spec?: string;
    module_spec?: string;
    homologation_protocol?: string;
    homologation_stage?:
        | 'Não Iniciada'
        | 'ART & Memorial'
        | 'Aguardando Parecer'
        | 'Parecer Aprovado'
        | 'Vistoria Solicitada'
        | 'Conectado ao Grid';
    field_team?: string;
    scheduled_start?: string;
    expected_delivery?: string;
    notes?: string;
    checklist?: ProjectMilestoneItem[];
    attachments?: ProjectAttachment[];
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
        status: 'Engenharia',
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
        status: 'Engenharia',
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
        status: 'Concluído',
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
        status: 'Em Obra',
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
        status: 'Pós-Venda',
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
        status: 'Concluído',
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
        status: 'Pós-Venda',
        responsible_engineer: { id: 99, name: 'Eng. Fernando Souza' },
        responsible_engineer_id: 99,
        city: 'Barretos',
        state: 'SP',
    },
];

const MACRO_STATUSES = [
    'Engenharia',
    'Em Obra',
    'Concluído',
    'Pós-Venda',
];

function normalizeProjectStatus(status: string): string {
    switch (status) {
        case 'Engenharia':
        case 'Em Engenharia':
        case 'Em Homologacao':
        case 'Em Suprimentos':
            return 'Engenharia';
        case 'Em Obra':
        case 'Comissionamento':
            return 'Em Obra';
        case 'Concluído':
        case 'Concluido':
            return 'Concluído';
        case 'Pós-Venda':
        case 'Pos-Venda':
            return 'Pós-Venda';
        default:
            return 'Engenharia';
    }
}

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
        id: 'Engenharia',
        title: 'Engenharia',
        subtitle: 'Projetos & Homologação',
        dotColor: 'bg-secondary',
        progressPercentage: 25,
    },
    {
        id: 'Em Obra',
        title: 'Em Obra',
        subtitle: 'Montagem & Canteiro',
        dotColor: 'bg-primary-container',
        glowClass: 'shadow-[0_0_8px_#ff6400]',
        progressPercentage: 65,
    },
    {
        id: 'Concluído',
        title: 'Concluído',
        subtitle: 'Operando no Grid',
        dotColor: 'bg-emerald-400',
        glowClass: 'shadow-[0_0_8px_#00e475]',
        progressPercentage: 100,
    },
    {
        id: 'Pós-Venda',
        title: 'Pós-Venda',
        subtitle: 'O&M & Garantia',
        dotColor: 'bg-tertiary',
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
    const [localProjects, setLocalProjects] = useState<ProjectItem[]>(() =>
        projects.map((p) => ({ ...p, status: normalizeProjectStatus(p.status) }))
    );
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
    const [newStatus, setNewStatus] = useState('Engenharia');

    // Sincronização da barra de rolagem horizontal superior das colunas Kanban
    const topScrollRef = useRef<HTMLDivElement>(null);
    const mainScrollRef = useRef<HTMLDivElement>(null);
    const isSyncingTopScroll = useRef(false);
    const isSyncingMainScroll = useRef(false);
    const [scrollTrackWidth, setScrollTrackWidth] = useState(1220);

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
        const inEngineering = scopedProjects.filter((p) => p.status === 'Engenharia').length;
        const inConstruction = scopedProjects.filter((p) => p.status === 'Em Obra').length;

        return { total, totalPower: totalPower.toFixed(1), inEngineering, inConstruction };
    }, [scopedProjects]);

    const handleStatusTransition = async (projectId: number, newStatusVal: string) => {
        setLocalProjects((prev) =>
            prev.map((p) => (p.id === projectId ? { ...p, status: newStatusVal } : p))
        );
        if (onStatusChange) {
            onStatusChange(projectId, newStatusVal);
        }

        const csrfToken = (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || '';
        try {
            const res = await fetch(`/api/projects/${projectId}/status`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                },
                body: JSON.stringify({ status: newStatusVal }),
            });
            if (res.ok) {
                const json = await res.json();
                if (json.project) {
                    setLocalProjects((prev) =>
                        prev.map((p) =>
                            p.id === projectId
                                ? { ...json.project, status: normalizeProjectStatus(json.project.status) }
                                : p
                        )
                    );
                }
            }
        } catch {
            // mantém estado otimista
        }
    };

    const handleAdvanceStage = (project: ProjectItem) => {
        const currentIndex = MACRO_STATUSES.indexOf(project.status);
        if (currentIndex >= 0 && currentIndex < MACRO_STATUSES.length - 1) {
            handleStatusTransition(project.id, MACRO_STATUSES[currentIndex + 1]);
        }
    };

    const handleCreateProject = async () => {
        if (!newClient) return;

        const nextId = Math.max(...localProjects.map((p) => p.id), 0) + 1;
        const generatedCode = newCode || `USI-${String(nextId).padStart(4, '0')}`;

        const payload = {
            code: newCode.trim() || undefined,
            client_name: newClient.trim(),
            consumer_unit_code: newUc.trim() || undefined,
            power_kwp: parseFloat(newPower) || 45.0,
            status: newStatus,
            city: newCity.trim() || 'São Paulo',
            state: 'SP',
        };

        let createdItem: ProjectItem = {
            id: nextId,
            code: generatedCode,
            client_name: newClient,
            consumer_unit_code: newUc || undefined,
            power_kwp: parseFloat(newPower) || 45.0,
            status: newStatus,
            responsible_engineer: { id: 12, name: 'Engenharia' },
            responsible_engineer_id: 12,
            city: newCity || 'São Paulo',
            state: 'SP',
        };

        const csrfToken = (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || '';
        try {
            const res = await fetch('/api/projects', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                },
                body: JSON.stringify(payload),
            });
            if (res.ok) {
                const json = await res.json();
                if (json.project) {
                    createdItem = {
                        ...json.project,
                        status: normalizeProjectStatus(json.project.status),
                    };
                }
            }
        } catch {
            // fallback local
        }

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
            case 'Engenharia':
            case 'Em Engenharia':
                return <StatusPill status="review" label="Engenharia" />;
            case 'Em Obra':
                return <StatusPill status="progress" label="Em Obra" />;
            case 'Concluído':
            case 'Concluido':
                return <StatusPill status="completed" label="Concluído" />;
            case 'Pós-Venda':
            case 'Pos-Venda':
                return <StatusPill status="live" label="Pós-Venda" />;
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
                <InsightCard
                    label="USINAS ATIVAS"
                    tag="CARTEIRA"
                    value={metrics.total}
                    footerLabel="Responsável técnico:"
                    badgeText="100% alocadas"
                    badgeIcon={SolarPanel}
                />

                <InsightCard
                    label="POTÊNCIA EM CARTEIRA"
                    tag="NOMINAL DC"
                    value={metrics.totalPower}
                    valueSuffix="kWp"
                    footerLabel="Capacidade total:"
                    badgeText="+50 kWp"
                    badgeIcon={Zap}
                />

                <InsightCard
                    label="EM ENGENHARIA"
                    tag="PROJETOS"
                    value={metrics.inEngineering}
                    footerLabel="Executivo & ART:"
                    badgeText="No prazo"
                    badgeIcon={FileCheck}
                />

                <InsightCard
                    label="EM CONSTRUÇÃO"
                    tag="CAMPO"
                    value={metrics.inConstruction}
                    footerLabel="Canteiro de obras:"
                    badgeText="RDO ativo"
                    badgeIcon={HardHat}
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
                                    {status} ({count})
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

            {/* VISÃO KANBAN SIMPLIFICADA COM 4 COLUNAS, BARRA DE ROLAGEM NO TOPO E ALTURA FIXA (630px) */}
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
                        <div className="flex gap-3.5 min-w-[1220px] xl:min-w-0 items-start">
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
                                    className={`flex-1 flex flex-col h-[630px] bg-surface-container-lowest/80 border rounded-xl min-w-[295px] shadow-xs transition-all duration-150 overflow-hidden ${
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
                                                        col.id === 'Em Obra' || col.id === 'Pós-Venda'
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
                                            <span className="font-mono text-[10px] text-on-surface/70 font-semibold shrink-0">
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
                                                    <ProjectFolderCard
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
                                                        project={project}
                                                        progressPercentage={
                                                            project.checklist && project.checklist.length > 0
                                                                ? Math.round(
                                                                      (project.checklist.filter((item) => item.done).length /
                                                                          project.checklist.length) *
                                                                          100,
                                                                  )
                                                                : col.progressPercentage
                                                        }
                                                        nextStage={nextStage}
                                                        allStatuses={MACRO_STATUSES}
                                                        onOpenDetails={() => {
                                                            setSelectedProjectForDetail(project);
                                                            if (onSelectProject) onSelectProject(project);
                                                        }}
                                                        onAdvanceStage={() => handleAdvanceStage(project)}
                                                        onSelectStatus={(status) => handleStatusTransition(project.id, status)}
                                                    />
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

            {/* DRAWER LATERAL DE GESTÃO TÉCNICA DA USINA */}
            <ProjectDetailSheet
                project={selectedProjectForDetail}
                open={Boolean(selectedProjectForDetail)}
                onOpenChange={(open) => {
                    if (!open) setSelectedProjectForDetail(null);
                }}
                macroStatuses={MACRO_STATUSES}
                onStatusChange={(projectId, newStatus) => {
                    handleStatusTransition(projectId, newStatus);
                    setSelectedProjectForDetail((prev) =>
                        prev && prev.id === projectId ? { ...prev, status: newStatus } : prev,
                    );
                }}
                onSaveProject={async (updated) => {
                    setLocalProjects((prev) =>
                        prev.map((item) => (item.id === updated.id ? updated : item)),
                    );
                    setSelectedProjectForDetail(updated);

                    const csrfToken = (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || '';
                    try {
                        const res = await fetch(`/api/projects/${updated.id}`, {
                            method: 'PUT',
                            headers: {
                                'Content-Type': 'application/json',
                                Accept: 'application/json',
                                'X-CSRF-TOKEN': csrfToken,
                            },
                            body: JSON.stringify({
                                code: updated.code,
                                client_name: updated.client_name,
                                consumer_unit_code: updated.consumer_unit_code,
                                power_kwp: updated.power_kwp,
                                status: updated.status,
                                city: updated.city,
                                state: updated.state,
                                address: updated.address,
                                distributor: updated.distributor,
                                installation_type: updated.installation_type,
                                inverter_spec: updated.inverter_spec,
                                module_spec: updated.module_spec,
                                homologation_protocol: updated.homologation_protocol,
                                homologation_stage: updated.homologation_stage,
                                field_team: updated.field_team,
                                scheduled_start: updated.scheduled_start,
                                expected_delivery: updated.expected_delivery,
                                notes: updated.notes,
                                checklist: updated.checklist,
                            }),
                        });
                        if (res.ok) {
                            const json = await res.json();
                            if (json.project) {
                                const normalized = {
                                    ...json.project,
                                    status: normalizeProjectStatus(json.project.status),
                                };
                                setLocalProjects((prev) =>
                                    prev.map((item) => (item.id === updated.id ? normalized : item)),
                                );
                                setSelectedProjectForDetail(normalized);
                            }
                        }
                    } catch {
                        // mantém estado otimista
                    }
                }}
            />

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
