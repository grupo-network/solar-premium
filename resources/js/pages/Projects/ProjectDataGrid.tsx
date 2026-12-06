import { useState, useMemo, useRef, useEffect } from 'react';
import { PageHeader } from '@/components/page-header';
import { StatusPill } from '@/components/ui/status-pill';
import { InsightCard } from '@/components/ui/insight-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ViewSwitcher, type ViewMode } from '@/components/ui/view-switcher';
import { ProjectFolderCard } from './ProjectFolderCard';
import { ProjectDetailSheet } from './ProjectDetailSheet';
import { ProjectSettingsSheet } from './ProjectSettingsSheet';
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
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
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
    Search,
    ChevronDown,
    Filter,
    Plus,
    Settings,
    Archive,
    ArchiveRestore,
} from 'lucide-react';
import { formatDecimal } from '@/lib/format';
import {
    DEFAULT_PROJECT_SETTINGS,
    getKanbanColorVisual,
    type ProjectActivityItem,
    type ProjectAttachment,
    type ProjectItem,
    type ProjectMilestoneItem,
    type ProjectModuleSettings,
} from '@/types/projects';

export type {
    ProjectActivityItem,
    ProjectAttachment,
    ProjectItem,
    ProjectMilestoneItem,
    ProjectModuleSettings,
};

interface ProjectDataGridProps {
    projects?: ProjectItem[];
    projectSettings?: ProjectModuleSettings;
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

const BRAZIL_STATES = [
    'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO',
    'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI',
    'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
] as const;

function normalizeProjectStatus(status: string, validStatuses: string[]): string {
    if (validStatuses.includes(status)) {
        return status;
    }

    switch (status) {
        case 'Engenharia':
        case 'Em Engenharia':
        case 'Em Homologacao':
        case 'Em Suprimentos':
            return validStatuses.includes('Engenharia') ? 'Engenharia' : (validStatuses[0] ?? 'Engenharia');
        case 'Em Obra':
        case 'Comissionamento':
            return validStatuses.includes('Em Obra') ? 'Em Obra' : (validStatuses[0] ?? 'Em Obra');
        case 'Concluído':
        case 'Concluido':
            return validStatuses.includes('Concluído') ? 'Concluído' : (validStatuses[0] ?? 'Concluído');
        case 'Pós-Venda':
        case 'Pos-Venda':
            return validStatuses.includes('Pós-Venda') ? 'Pós-Venda' : (validStatuses[0] ?? 'Pós-Venda');
        default:
            return validStatuses[0] ?? status;
    }
}

export function ProjectDataGrid({
    projects = DEFAULT_PROJECTS,
    projectSettings,
    currentUserId,
    currentUserRole = 'engineer',
    onStatusChange,
    onSelectProject,
}: ProjectDataGridProps) {
    const [moduleSettings, setModuleSettings] = useState<ProjectModuleSettings>(
        () => projectSettings ?? DEFAULT_PROJECT_SETTINGS,
    );
    const kanbanColumns = moduleSettings.kanban_columns;
    const macroStatuses = useMemo(
        () => kanbanColumns.map((col) => col.title),
        [kanbanColumns],
    );

    const [searchTerm, setSearchTerm] = useState('');
    const [selectedListFilters, setSelectedListFilters] = useState<string[]>([]);
    const [viewMode, setViewMode] = useState<ViewMode>('kanban');
    const [localProjects, setLocalProjects] = useState<ProjectItem[]>(() =>
        projects.map((p) => ({
            ...p,
            status: normalizeProjectStatus(
                p.status,
                (projectSettings ?? DEFAULT_PROJECT_SETTINGS).kanban_columns.map((c) => c.title),
            ),
        })),
    );
    const [dragOverColumn, setDragOverColumn] = useState<string | null>(null);
    const [draggedProjectId, setDraggedProjectId] = useState<number | null>(null);
    const [selectedProjectForDetail, setSelectedProjectForDetail] = useState<ProjectItem | null>(null);
    const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);
    const [isSettingsSheetOpen, setIsSettingsSheetOpen] = useState(false);

    // Form para novo projeto
    const [newCode, setNewCode] = useState('');
    const [newClient, setNewClient] = useState('');
    const [newEngineer, setNewEngineer] = useState('');
    const [newPower, setNewPower] = useState('');
    const [newUc, setNewUc] = useState('');
    const [newCity, setNewCity] = useState('');
    const [newState, setNewState] = useState('MG');
    const [newStatus, setNewStatus] = useState(
        () => (projectSettings ?? DEFAULT_PROJECT_SETTINGS).kanban_columns[0]?.title ?? 'Engenharia',
    );

    useEffect(() => {
        if (!macroStatuses.includes(newStatus) && macroStatuses[0]) {
            setNewStatus(macroStatuses[0]);
        }
    }, [macroStatuses, newStatus]);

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
    }, [viewMode, localProjects, kanbanColumns]);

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

    // Isolamento por Engenheiro Responsável (super_admin, admin, director e operations_manager veem todas as usinas)
    const scopedProjects = useMemo(() => {
        if (
            !currentUserId ||
            currentUserRole === 'super_admin' ||
            currentUserRole === 'admin' ||
            currentUserRole === 'operations_manager' ||
            currentUserRole === 'director'
        ) {
            return localProjects;
        }
        return localProjects.filter((p) => p.responsible_engineer_id === currentUserId);
    }, [localProjects, currentUserId, currentUserRole]);

    const toggleListFilter = (filterKey: string, checked: boolean) => {
        setSelectedListFilters((prev) =>
            checked
                ? prev.includes(filterKey)
                    ? prev
                    : [...prev, filterKey]
                : prev.filter((item) => item !== filterKey)
        );
    };

    // Filtragem por busca, etapa e arquivamento (arquivadas ocultas no Kanban, mantidas na Lista)
    const filteredProjects = useMemo(() => {
        return scopedProjects.filter((p) => {
            if (viewMode === 'kanban' && p.is_archived) {
                return false;
            }

            const matchesSearch =
                p.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                p.client_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (p.city && p.city.toLowerCase().includes(searchTerm.toLowerCase())) ||
                (p.consumer_unit_code && p.consumer_unit_code.toLowerCase().includes(searchTerm.toLowerCase())) ||
                (p.responsible_engineer?.name && p.responsible_engineer.name.toLowerCase().includes(searchTerm.toLowerCase()));

            if (viewMode === 'kanban') {
                return matchesSearch;
            }

            if (selectedListFilters.length === 0) {
                return matchesSearch;
            }

            return (
                matchesSearch &&
                selectedListFilters.some((filterKey) =>
                    filterKey === 'arquivadas'
                        ? Boolean(p.is_archived)
                        : p.status === filterKey,
                )
            );
        });
    }, [scopedProjects, searchTerm, viewMode, selectedListFilters]);

    // Métricas KPI (somente usinas não arquivadas)
    const metrics = useMemo(() => {
        const nonArchived = scopedProjects.filter((p) => !p.is_archived);
        const total = nonArchived.length;
        const totalPower = nonArchived.reduce((acc, p) => acc + (p.power_kwp || 0), 0);
        const inEngineering = nonArchived.filter((p) => p.status === 'Engenharia').length;
        const inConstruction = nonArchived.filter((p) => p.status === 'Em Obra').length;

        return { total, totalPower: formatDecimal(totalPower, 1), inEngineering, inConstruction };
    }, [scopedProjects]);

    const handleArchiveProject = async (projectId: number) => {
        setLocalProjects((prev) =>
            prev.map((p) => (p.id === projectId ? { ...p, is_archived: true } : p))
        );
        const csrfToken = (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || '';
        try {
            const res = await fetch(`/api/projects/${projectId}/archive`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                },
                body: JSON.stringify({ is_archived: true }),
            });
            if (res.ok) {
                const json = await res.json();
                if (json.project) {
                    const normalized: ProjectItem = {
                        ...json.project,
                        status: normalizeProjectStatus(json.project.status, macroStatuses),
                    };
                    setLocalProjects((prev) =>
                        prev.map((p) => (p.id === projectId ? normalized : p))
                    );
                    setSelectedProjectForDetail((prev) =>
                        prev && prev.id === projectId ? normalized : prev
                    );
                }
            }
        } catch {
            // mantém estado otimista
        }
    };

    const handleUnarchiveProject = async (projectId: number) => {
        setLocalProjects((prev) =>
            prev.map((p) => (p.id === projectId ? { ...p, is_archived: false } : p))
        );
        const csrfToken = (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || '';
        try {
            const res = await fetch(`/api/projects/${projectId}/archive`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                },
                body: JSON.stringify({ is_archived: false }),
            });
            if (res.ok) {
                const json = await res.json();
                if (json.project) {
                    const normalized: ProjectItem = {
                        ...json.project,
                        status: normalizeProjectStatus(json.project.status, macroStatuses),
                    };
                    setLocalProjects((prev) =>
                        prev.map((p) => (p.id === projectId ? normalized : p))
                    );
                    setSelectedProjectForDetail((prev) =>
                        prev && prev.id === projectId ? normalized : prev
                    );
                }
            }
        } catch {
            // mantém estado otimista
        }
    };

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
                    const normalized: ProjectItem = {
                        ...json.project,
                        status: normalizeProjectStatus(json.project.status, macroStatuses),
                    };
                    setLocalProjects((prev) =>
                        prev.map((p) => (p.id === projectId ? normalized : p))
                    );
                    setSelectedProjectForDetail((prev) =>
                        prev && prev.id === projectId ? normalized : prev
                    );
                }
            }
        } catch {
            // mantém estado otimista
        }
    };

    const handleAdvanceStage = (project: ProjectItem) => {
        const currentIndex = macroStatuses.indexOf(project.status);
        if (currentIndex >= 0 && currentIndex < macroStatuses.length - 1) {
            handleStatusTransition(project.id, macroStatuses[currentIndex + 1]);
        }
    };

    const handleCreateProject = async () => {
        if (!newClient) return;

        const nextId = Math.max(...localProjects.map((p) => p.id), 0) + 1;
        const generatedCode = newCode || `USI-${String(nextId).padStart(4, '0')}`;

        const typedEngineer = newEngineer.trim();
        const payload = {
            code: newCode.trim() || undefined,
            client_name: newClient.trim(),
            responsible_engineer_name: typedEngineer || undefined,
            consumer_unit_code: newUc.trim() || undefined,
            power_kwp: parseFloat(newPower) || 45.0,
            status: newStatus,
            city: newCity.trim() || undefined,
            state: newState || 'MG',
        };

        let createdItem: ProjectItem = {
            id: nextId,
            code: generatedCode,
            client_name: newClient.trim(),
            consumer_unit_code: newUc.trim() || undefined,
            power_kwp: parseFloat(newPower) || 45.0,
            status: newStatus,
            responsible_engineer: { id: currentUserId ?? 0, name: typedEngineer || 'Engenharia' },
            responsible_engineer_id: currentUserId ?? null,
            responsible_engineer_name: typedEngineer,
            city: newCity.trim() || '',
            state: newState || 'MG',
            checklist: moduleSettings.default_checklist.map((item, idx) => ({
                id: idx + 1,
                title: item.title,
                stage: item.stage,
                done: false,
            })),
            activities: [],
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
                        status: normalizeProjectStatus(json.project.status, macroStatuses),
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
        setNewEngineer('');
        setNewPower('');
        setNewUc('');
        setNewCity('');
        setNewState('MG');
    };

    const getStatusPill = (status: string) => {
        const col = kanbanColumns.find((c) => c.title === status);
        if (col) {
            return (
                <StatusPill
                    status={getKanbanColorVisual(col.color).pillStatus}
                    label={col.title}
                />
            );
        }

        return <StatusPill status="neutral" label={status} />;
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
                        <span>Novo projeto</span>
                    </Button>
                }
            />

            {/* Faixa de KPIs Executivos Compacta */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 shrink-0">
                <InsightCard
                    label="Usinas ativas"
                    value={metrics.total}
                    footerLabel="Usinas no quadro"
                />

                <InsightCard
                    label="Potência em carteira"
                    tag="Nominal DC"
                    value={metrics.totalPower}
                    valueSuffix="kWp"
                    footerLabel="Soma da potência das usinas"
                />

                <InsightCard
                    label="Em engenharia"
                    value={metrics.inEngineering}
                    footerLabel="Projeto executivo e ART"
                />

                <InsightCard
                    label="Em construção"
                    value={metrics.inConstruction}
                    footerLabel="Usinas em canteiro"
                />
            </div>

            {/* Barra de Filtros e Seleção de Visão Compacta */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-surface-container-low rounded-xl p-3 border border-border-subtle shrink-0 shadow-xs">
                {/* Input de Busca */}
                <div className="relative w-full sm:w-80 flex items-center bg-surface-container rounded-lg px-3 py-1 border border-border-subtle">
                    <Search className="size-3.5 text-on-surface-variant mr-2 shrink-0" />
                    <input
                        placeholder="Buscar usina, código, UC ou engenheiro..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="bg-transparent border-none outline-none text-xs text-on-surface placeholder:text-on-surface-variant/60 w-full"
                    />
                    <span className="text-[11px] font-mono text-on-surface-variant bg-surface-container-high px-1 py-0.5 rounded">
                        /
                    </span>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end shrink-0">
                    {/* Filtro Suspenso Multisseleção com Checkboxes (exibido exclusivamente no modo lista) */}
                    {viewMode === 'list' && (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className={`h-8 px-3 text-xs gap-2 border-border-subtle bg-surface-container hover:bg-surface-container-high ${
                                        selectedListFilters.length > 0
                                            ? 'border-primary/40 text-primary'
                                            : 'text-on-surface'
                                    }`}
                                >
                                    <Filter className="size-3.5 shrink-0" />
                                    <span className="truncate max-w-[180px]">
                                        {selectedListFilters.length === 0
                                            ? 'Filtrar etapas'
                                            : selectedListFilters.length === 1
                                              ? selectedListFilters[0] === 'arquivadas'
                                                  ? 'Arquivadas'
                                                  : selectedListFilters[0]
                                              : `${selectedListFilters.length} filtros`}
                                    </span>
                                    <span className="px-1.5 py-0.5 rounded-full bg-surface-container-high font-mono text-[11px] text-on-surface-variant">
                                        {filteredProjects.length}
                                    </span>
                                    <ChevronDown className="size-3.5 opacity-70 shrink-0" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-60">
                                <DropdownMenuLabel className="flex items-center justify-between text-xs">
                                    <span>Etapas e status</span>
                                    {selectedListFilters.length > 0 && (
                                        <button
                                            type="button"
                                            onClick={() => setSelectedListFilters([])}
                                            className="text-[11px] font-medium text-primary hover:underline cursor-pointer"
                                        >
                                            Limpar
                                        </button>
                                    )}
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                {kanbanColumns.map((col) => {
                                    const count = scopedProjects.filter((p) => p.status === col.title).length;
                                    const isChecked = selectedListFilters.includes(col.title);
                                    const visual = getKanbanColorVisual(col.color);

                                    return (
                                        <DropdownMenuCheckboxItem
                                            key={col.title}
                                            checked={isChecked}
                                            onSelect={(e) => e.preventDefault()}
                                            onCheckedChange={(checked) =>
                                                toggleListFilter(col.title, checked === true)
                                            }
                                            className="text-xs cursor-pointer"
                                        >
                                            <span className="flex items-center justify-between gap-2 w-full">
                                                <span className="flex items-center gap-2 min-w-0">
                                                    <span className={`size-2 rounded-full shrink-0 ${visual.dotClass}`} />
                                                    <span className="truncate">{col.title}</span>
                                                </span>
                                                <span className="font-mono text-[11px] text-muted-foreground">
                                                    {count}
                                                </span>
                                            </span>
                                        </DropdownMenuCheckboxItem>
                                    );
                                })}
                                <DropdownMenuSeparator />
                                <DropdownMenuCheckboxItem
                                    checked={selectedListFilters.includes('arquivadas')}
                                    onSelect={(e) => e.preventDefault()}
                                    onCheckedChange={(checked) =>
                                        toggleListFilter('arquivadas', checked === true)
                                    }
                                    className="text-xs cursor-pointer"
                                >
                                    <span className="flex items-center justify-between gap-2 w-full">
                                        <span className="flex items-center gap-2 min-w-0">
                                            <Archive className="size-3.5 text-warning shrink-0" />
                                            <span>Arquivadas</span>
                                        </span>
                                        <span className="font-mono text-[11px] text-muted-foreground">
                                            {scopedProjects.filter((p) => p.is_archived).length}
                                        </span>
                                    </span>
                                </DropdownMenuCheckboxItem>
                                {selectedListFilters.length > 0 && (
                                    <>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem
                                            onSelect={() => setSelectedListFilters([])}
                                            className="justify-center text-xs font-medium text-primary cursor-pointer"
                                        >
                                            Limpar seleção (mostrar todos)
                                        </DropdownMenuItem>
                                    </>
                                )}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    )}

                    {/* Botão de Engrenagem: Configurações do Módulo */}
                    <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => setIsSettingsSheetOpen(true)}
                        title="Configurações de Usinas & Projetos"
                        aria-label="Configurações de Usinas e Projetos"
                        className="size-8 border-border-subtle bg-surface-container hover:bg-surface-container-high text-on-surface-variant hover:text-primary shrink-0 cursor-pointer"
                    >
                        <Settings className="size-4" />
                    </Button>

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
                        <div className="flex gap-4 min-w-[1220px] xl:min-w-0 items-start">
                            {kanbanColumns.map((col) => {
                            const stageProjects = filteredProjects.filter((p) => p.status === col.title);
                            const stagePower = formatDecimal(
                                stageProjects.reduce((acc, p) => acc + (p.power_kwp || 0), 0),
                                1,
                            );
                            const isDropTarget = dragOverColumn === col.title;
                            const visual = getKanbanColorVisual(col.color);

                            return (
                                <div
                                    key={col.title}
                                    onDragOver={(e) => {
                                        e.preventDefault();
                                        setDragOverColumn(col.title);
                                    }}
                                    onDragLeave={() => setDragOverColumn(null)}
                                    onDrop={(e) => {
                                        e.preventDefault();
                                        setDragOverColumn(null);
                                        const pId = Number(e.dataTransfer.getData('text/plain')) || draggedProjectId;
                                        if (pId) {
                                            handleStatusTransition(pId, col.title);
                                        }
                                    }}
                                    className={`flex-1 flex flex-col h-[630px] bg-surface-container-lowest/80 border rounded-xl min-w-[295px] shadow-xs transition duration-150 overflow-hidden ${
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
                                                    className={`size-2 rounded-full shrink-0 ${visual.dotClass} ${visual.glowClass || ''} ${
                                                        col.color === 'primary' || col.color === 'tertiary'
                                                            ? ''
                                                            : ''
                                                    }`}
                                                />
                                                <span className="text-xs font-medium text-on-surface truncate">
                                                    {col.title}
                                                </span>
                                            </div>
                                            <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-surface-container-high text-on-surface-variant font-semibold border border-border-subtle">
                                                {stageProjects.length}
                                            </span>
                                        </div>

                                        <div className="flex items-center justify-between text-[11px] text-on-surface-variant">
                                            <span className="truncate text-[11px] text-on-surface-variant/70">
                                                {col.subtitle || 'Etapa do fluxo'}
                                            </span>
                                            <span className="font-mono text-[11px] text-on-surface/70 font-medium shrink-0">
                                                {stagePower} kWp
                                            </span>
                                        </div>
                                    </div>

                                    {/* Área ROLÁVEL interna dos Cards (altura fixa na coluna, o que rola são os cards) */}
                                    <div className="flex-1 overflow-y-auto p-3 space-y-3 scrollbar-thin">
                                        {stageProjects.length === 0 ? (
                                            <div className="h-28 flex items-center justify-center text-xs text-on-surface-variant/40 border border-dashed border-border-subtle rounded-lg font-light">
                                                <span>Sem usinas nesta etapa</span>
                                            </div>
                                        ) : (
                                            stageProjects.map((project) => {
                                                const currentIndex = macroStatuses.indexOf(project.status);
                                                const nextStage =
                                                    currentIndex >= 0 && currentIndex < macroStatuses.length - 1
                                                        ? macroStatuses[currentIndex + 1]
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
                                                                : 0
                                                        }
                                                        nextStage={nextStage}
                                                        cardDisplay={moduleSettings.card_display}
                                                        onOpenDetails={() => {
                                                            setSelectedProjectForDetail(project);
                                                            if (onSelectProject) onSelectProject(project);
                                                        }}
                                                        onAdvanceStage={() => handleAdvanceStage(project)}
                                                        onArchive={() => handleArchiveProject(project.id)}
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
                                <TableHead className="min-w-[140px]">Código & usina</TableHead>
                                <TableHead className="min-w-[120px]">Unidade consumidora</TableHead>
                                <TableHead className="min-w-[100px]">Potência (kWp)</TableHead>
                                <TableHead className="min-w-[150px]">Engenheiro responsável</TableHead>
                                <TableHead className="min-w-[130px]">Status macro</TableHead>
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
                                        className={`cursor-pointer group transition-colors ${
                                            project.is_archived
                                                ? 'bg-surface-container-low/40 opacity-85 hover:bg-surface-container/60'
                                                : 'hover:bg-surface-container/60'
                                        }`}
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
                                            <div className="flex flex-col items-start gap-1">
                                                <span className="font-mono font-medium text-primary text-xs whitespace-nowrap">
                                                    {project.code}
                                                </span>
                                                {project.is_archived && (
                                                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-medium bg-warning-container text-on-warning-container border border-warning-border">
                                                        <Archive className="size-2.5" />
                                                        Arquivada
                                                    </span>
                                                )}
                                            </div>
                                            <div className="font-medium text-on-surface text-xs leading-snug">
                                                {project.client_name}
                                            </div>
                                            {project.city && (
                                                <span className="text-[11px] text-on-surface-variant font-light">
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
                                                <span className="font-medium text-on-surface text-xs">
                                                    {project.power_kwp}
                                                </span>
                                                <span className="text-[11px] text-on-surface-variant font-light">kWp</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-1.5">
                                                <div className="size-5 rounded-full bg-secondary-container text-secondary text-[11px] font-medium flex items-center justify-center border border-secondary/30">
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
                                            <div className="flex items-center justify-end gap-1.5">
                                                {project.is_archived ? (
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => handleUnarchiveProject(project.id)}
                                                        className="gap-1 text-xs h-7 border-warning-border text-warning hover:bg-warning-container hover:text-on-warning-container"
                                                    >
                                                        <ArchiveRestore className="size-3" />
                                                        <span>Desarquivar</span>
                                                    </Button>
                                                ) : (
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => handleArchiveProject(project.id)}
                                                        title="Arquivar usina"
                                                        className="gap-1 text-xs h-7 text-on-surface-variant hover:text-warning hover:bg-warning-container"
                                                    >
                                                        <Archive className="size-3" />
                                                        <span>Arquivar</span>
                                                    </Button>
                                                )}
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="glass" size="sm" className="h-7 gap-1 text-[11px] px-2">
                                                            <span>Status</span>
                                                            <ChevronDown className="size-3 text-on-surface-variant" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end" className="bg-surface-container-high border-border-glass">
                                                        {macroStatuses.map((status) => (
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
                                            </div>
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
                macroStatuses={macroStatuses}
                settings={moduleSettings}
                onStatusChange={(projectId, newStatus) => {
                    handleStatusTransition(projectId, newStatus);
                    setSelectedProjectForDetail((prev) =>
                        prev && prev.id === projectId ? { ...prev, status: newStatus } : prev,
                    );
                }}
                onSyncProject={(synced) => {
                    setLocalProjects((prev) =>
                        prev.map((item) => (item.id === synced.id ? synced : item)),
                    );
                    setSelectedProjectForDetail((prev) =>
                        prev && prev.id === synced.id ? synced : prev,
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
                                responsible_engineer_name:
                                    updated.responsible_engineer_name ??
                                    updated.responsible_engineer?.name ??
                                    '',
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
                                scheduled_start: updated.scheduled_start || null,
                                expected_delivery: updated.expected_delivery || null,
                                notes: updated.notes,
                                checklist: updated.checklist,
                            }),
                        });
                        if (res.ok) {
                            const json = await res.json();
                            if (json.project) {
                                const normalized = {
                                    ...json.project,
                                    status: normalizeProjectStatus(json.project.status, macroStatuses),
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
                        <DialogTitle className="text-base font-headline font-medium text-on-surface">
                            Cadastrar nova usina fotovoltaica
                        </DialogTitle>
                        <DialogDescription className="text-xs text-on-surface-variant">
                            Insira os dados técnicos iniciais para inclusão no fluxo de execução Kanban.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-3 my-2">
                        <div>
                            <label className="text-xs font-medium text-on-surface-variant block mb-1">
                                Nome do cliente ou usina *
                            </label>
                            <Input
                                placeholder="Ex: Cerâmica São Bento"
                                value={newClient}
                                onChange={(e) => setNewClient(e.target.value)}
                            />
                        </div>

                        <div>
                            <label className="text-xs font-medium text-on-surface-variant block mb-1">
                                Engenheiro responsável
                            </label>
                            <Input
                                placeholder="Ex: Eng. Carlos Eduardo"
                                value={newEngineer}
                                onChange={(e) => setNewEngineer(e.target.value)}
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="text-xs font-medium text-on-surface-variant block mb-1">
                                    Código (opcional)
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

                        <div>
                            <label className="text-xs font-medium text-on-surface-variant block mb-1">
                                Unidade consumidora (UC)
                            </label>
                            <Input
                                placeholder="Ex: UC-99112233"
                                value={newUc}
                                onChange={(e) => setNewUc(e.target.value)}
                            />
                        </div>

                        <div className="grid grid-cols-12 gap-3">
                            <div className="col-span-8">
                                <label className="text-xs font-medium text-on-surface-variant block mb-1">
                                    Cidade
                                </label>
                                <Input
                                    placeholder="Ex: Montes Claros"
                                    value={newCity}
                                    onChange={(e) => setNewCity(e.target.value)}
                                />
                            </div>
                            <div className="col-span-4">
                                <label className="text-xs font-medium text-on-surface-variant block mb-1">
                                    UF
                                </label>
                                <select
                                    value={newState}
                                    onChange={(e) => setNewState(e.target.value)}
                                    className="w-full h-9 bg-surface-container rounded-md px-3 text-xs font-mono font-medium text-on-surface border border-border-subtle focus:outline-none focus:ring-1 focus:ring-primary-container"
                                >
                                    {BRAZIL_STATES.map((uf) => (
                                        <option key={uf} value={uf}>
                                            {uf}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-medium text-on-surface-variant block mb-1">
                                Etapa inicial
                            </label>
                            <select
                                value={newStatus}
                                onChange={(e) => setNewStatus(e.target.value)}
                                className="w-full bg-surface-container rounded-xl px-3 py-1.5 text-xs text-on-surface border border-border-subtle focus:outline-none focus:ring-1 focus:ring-primary-container"
                            >
                                {macroStatuses.map((status) => (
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
                            Salvar projeto
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* DRAWER DE CONFIGURAÇÕES DO MÓDULO (ENGRENAGEM) */}
            <ProjectSettingsSheet
                open={isSettingsSheetOpen}
                onOpenChange={setIsSettingsSheetOpen}
                settings={moduleSettings}
                projects={localProjects}
                onSaved={(nextSettings, refreshedProjects) => {
                    setModuleSettings(nextSettings);
                    const nextTitles = nextSettings.kanban_columns.map((c) => c.title);
                    setSelectedListFilters((prev) =>
                        prev.filter((item) => item === 'arquivadas' || nextTitles.includes(item)),
                    );
                    if (refreshedProjects) {
                        const normalizedList = refreshedProjects.map((p) => ({
                            ...p,
                            status: normalizeProjectStatus(p.status, nextTitles),
                        }));
                        setLocalProjects(normalizedList);
                        setSelectedProjectForDetail((prev) =>
                            prev ? (normalizedList.find((item) => item.id === prev.id) ?? prev) : null,
                        );
                    }
                }}
            />
        </div>
    );
}

export default ProjectDataGrid;
