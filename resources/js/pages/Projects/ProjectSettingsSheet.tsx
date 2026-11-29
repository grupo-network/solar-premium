import { useEffect, useMemo, useState } from 'react';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    AlertTriangle,
    ArrowDown,
    ArrowUp,
    Check,
    Columns3,
    Eye,
    FileCheck2,
    ListChecks,
    Loader2,
    Plus,
    RotateCcw,
    Settings,
    Trash2,
    X,
} from 'lucide-react';
import {
    DEFAULT_PROJECT_SETTINGS,
    KANBAN_COLOR_LIST,
    type ChecklistTemplateItem,
    type KanbanColumnColorKey,
    type KanbanColumnConfig,
    type ProjectCardDisplayConfig,
    type ProjectItem,
    type ProjectModuleSettings,
} from '@/types/projects';

type SettingsTab = 'kanban' | 'checklist' | 'lists' | 'card';

interface EditableColumn extends KanbanColumnConfig {
    originalTitle: string | null;
    uid: string;
}

interface ProjectSettingsSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    settings: ProjectModuleSettings;
    projects: ProjectItem[];
    onSaved: (settings: ProjectModuleSettings, refreshedProjects?: ProjectItem[]) => void;
}

function StringListEditor({
    title,
    description,
    items,
    placeholder,
    minItems = 0,
    onChange,
}: {
    title: string;
    description: string;
    items: string[];
    placeholder: string;
    minItems?: number;
    onChange: (next: string[]) => void;
}) {
    const [draft, setDraft] = useState('');

    const handleAdd = () => {
        const trimmed = draft.trim();
        if (!trimmed) {
            return;
        }
        const exists = items.some((i) => i.toLowerCase() === trimmed.toLowerCase());
        if (!exists) {
            onChange([...items, trimmed]);
        }
        setDraft('');
    };

    const handleRemove = (index: number) => {
        if (items.length <= minItems) {
            return;
        }
        onChange(items.filter((_, idx) => idx !== index));
    };

    const handleMove = (index: number, direction: -1 | 1) => {
        const target = index + direction;
        if (target < 0 || target >= items.length) {
            return;
        }
        const copy = [...items];
        const [item] = copy.splice(index, 1);
        copy.splice(target, 0, item);
        onChange(copy);
    };

    return (
        <div className="bg-surface-container-low rounded-xl p-4 border border-border-subtle space-y-3">
            <div>
                <h3 className="text-xs font-semibold text-on-surface">{title}</h3>
                <p className="text-[11px] text-on-surface-variant mt-0.5">{description}</p>
            </div>

            <div className="flex gap-1.5">
                <Input
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAdd();
                        }
                    }}
                    placeholder={placeholder}
                    className="h-8 text-xs bg-surface-container-lowest"
                />
                <Button
                    type="button"
                    variant="glass"
                    size="sm"
                    onClick={handleAdd}
                    disabled={!draft.trim()}
                    className="h-8 px-2.5 text-xs gap-1 shrink-0"
                >
                    <Plus className="size-3.5" />
                    <span>Adicionar</span>
                </Button>
            </div>

            {items.length === 0 ? (
                <p className="text-[11px] text-on-surface-variant/70 italic py-1">
                    Nenhum item configurado.
                </p>
            ) : (
                <div className="flex flex-wrap gap-1.5">
                    {items.map((item, idx) => (
                        <div
                            key={`${item}-${idx}`}
                            className="inline-flex items-center gap-1 pl-2.5 pr-1 py-1 rounded-lg bg-surface-container-lowest border border-border-subtle text-xs text-on-surface"
                        >
                            <span>{item}</span>
                            <button
                                type="button"
                                onClick={() => handleMove(idx, -1)}
                                disabled={idx === 0}
                                title="Mover para antes"
                                className="p-0.5 text-on-surface-variant/60 hover:text-on-surface disabled:opacity-25 cursor-pointer"
                            >
                                <ArrowUp className="size-3 -rotate-90" />
                            </button>
                            <button
                                type="button"
                                onClick={() => handleMove(idx, 1)}
                                disabled={idx === items.length - 1}
                                title="Mover para depois"
                                className="p-0.5 text-on-surface-variant/60 hover:text-on-surface disabled:opacity-25 cursor-pointer"
                            >
                                <ArrowDown className="size-3 -rotate-90" />
                            </button>
                            <button
                                type="button"
                                onClick={() => handleRemove(idx)}
                                disabled={items.length <= minItems}
                                title="Remover"
                                className="p-0.5 text-on-surface-variant/60 hover:text-destructive disabled:opacity-25 cursor-pointer"
                            >
                                <X className="size-3" />
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export function ProjectSettingsSheet({
    open,
    onOpenChange,
    settings,
    projects,
    onSaved,
}: ProjectSettingsSheetProps) {
    const [activeTab, setActiveTab] = useState<SettingsTab>('kanban');
    const [columns, setColumns] = useState<EditableColumn[]>([]);
    const [deletedColumnReassignments, setDeletedColumnReassignments] = useState<Record<string, string>>({});
    const [checklist, setChecklist] = useState<ChecklistTemplateItem[]>([]);
    const [newMilestoneTitle, setNewMilestoneTitle] = useState('');
    const [newMilestoneStage, setNewMilestoneStage] = useState('');
    const [homologationStages, setHomologationStages] = useState<string[]>([]);
    const [distributors, setDistributors] = useState<string[]>([]);
    const [fieldTeams, setFieldTeams] = useState<string[]>([]);
    const [installationTypes, setInstallationTypes] = useState<string[]>([]);
    const [attachmentCategories, setAttachmentCategories] = useState<string[]>([]);
    const [cardDisplay, setCardDisplay] = useState<ProjectCardDisplayConfig>(
        DEFAULT_PROJECT_SETTINGS.card_display,
    );
    const [isSaving, setIsSaving] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const hydrateFromSettings = (source: ProjectModuleSettings) => {
        setColumns(
            source.kanban_columns.map((col, idx) => ({
                ...col,
                originalTitle: col.title,
                uid: `col-${idx}-${col.title}`,
            })),
        );
        setDeletedColumnReassignments({});
        setChecklist(source.default_checklist.map((item) => ({ ...item })));
        setHomologationStages([...source.homologation_stages]);
        setDistributors([...source.distributors]);
        setFieldTeams([...source.field_teams]);
        setInstallationTypes([...source.installation_types]);
        setAttachmentCategories([...source.attachment_categories]);
        setCardDisplay({ ...source.card_display });
        setErrorMessage(null);
    };

    useEffect(() => {
        if (open) {
            hydrateFromSettings(settings);
        }
    }, [open, settings]);

    // Contagem de projetos atuais por nome original da coluna
    const projectCountsByStatus = useMemo(() => {
        const counts: Record<string, number> = {};
        for (const project of projects) {
            counts[project.status] = (counts[project.status] || 0) + 1;
        }
        return counts;
    }, [projects]);

    // Colunas originais que foram removidas mas possuem projetos existentes
    const deletedColumnsWithProjects = useMemo(() => {
        const survivingOriginalTitles = new Set(
            columns.map((c) => c.originalTitle).filter((t): t is string => Boolean(t)),
        );
        return settings.kanban_columns
            .map((c) => c.title)
            .filter(
                (origTitle) =>
                    !survivingOriginalTitles.has(origTitle) && (projectCountsByStatus[origTitle] || 0) > 0,
            );
    }, [columns, settings.kanban_columns, projectCountsByStatus]);

    const handleAddColumn = () => {
        const nextIndex = columns.length + 1;
        setColumns((prev) => [
            ...prev,
            {
                id: `Nova Etapa ${nextIndex}`,
                title: `Nova Etapa ${nextIndex}`,
                subtitle: '',
                color: KANBAN_COLOR_LIST[prev.length % KANBAN_COLOR_LIST.length].key,
                progress_percentage: Math.min(100, Math.round((nextIndex / (nextIndex + 1)) * 100)),
                originalTitle: null,
                uid: `col-new-${Date.now()}-${nextIndex}`,
            },
        ]);
    };

    const handleUpdateColumn = (uid: string, patch: Partial<EditableColumn>) => {
        setColumns((prev) =>
            prev.map((col) => (col.uid === uid ? { ...col, ...patch } : col)),
        );
    };

    const handleMoveColumn = (index: number, direction: -1 | 1) => {
        const target = index + direction;
        if (target < 0 || target >= columns.length) {
            return;
        }
        setColumns((prev) => {
            const copy = [...prev];
            const [item] = copy.splice(index, 1);
            copy.splice(target, 0, item);
            return copy;
        });
    };

    const handleRemoveColumn = (uid: string) => {
        if (columns.length <= 1) {
            return;
        }
        const target = columns.find((c) => c.uid === uid);
        const remaining = columns.filter((c) => c.uid !== uid);
        setColumns(remaining);

        if (target?.originalTitle && (projectCountsByStatus[target.originalTitle] || 0) > 0) {
            const fallbackTarget = remaining[0]?.title ?? '';
            setDeletedColumnReassignments((prev) => ({
                ...prev,
                [target.originalTitle!]: fallbackTarget,
            }));
        }
    };

    const handleAddMilestone = () => {
        const title = newMilestoneTitle.trim();
        if (!title) {
            return;
        }
        const nextId = Math.max(0, ...checklist.map((i) => i.id)) + 1;
        setChecklist((prev) => [
            ...prev,
            {
                id: nextId,
                title,
                stage: newMilestoneStage.trim() || columns[0]?.title || 'Geral',
            },
        ]);
        setNewMilestoneTitle('');
        setNewMilestoneStage('');
    };

    const handleMoveMilestone = (index: number, direction: -1 | 1) => {
        const target = index + direction;
        if (target < 0 || target >= checklist.length) {
            return;
        }
        setChecklist((prev) => {
            const copy = [...prev];
            const [item] = copy.splice(index, 1);
            copy.splice(target, 0, item);
            return copy;
        });
    };

    const handleSave = async () => {
        setErrorMessage(null);

        const cleanedColumns = columns.map((c) => ({
            ...c,
            title: c.title.trim(),
            subtitle: c.subtitle.trim(),
        }));

        if (cleanedColumns.length === 0 || cleanedColumns.some((c) => c.title === '')) {
            setErrorMessage('Todas as colunas do Kanban precisam ter um nome.');
            setActiveTab('kanban');
            return;
        }

        const uniqueCheck = new Set(cleanedColumns.map((c) => c.title.toLowerCase()));
        if (uniqueCheck.size !== cleanedColumns.length) {
            setErrorMessage('Os nomes das colunas do Kanban não podem se repetir.');
            setActiveTab('kanban');
            return;
        }

        const columnRenames: Record<string, string> = {};
        for (const col of cleanedColumns) {
            if (col.originalTitle && col.originalTitle !== col.title) {
                columnRenames[col.originalTitle] = col.title;
            }
        }

        const columnReassignments: Record<string, string> = {};
        for (const deletedTitle of deletedColumnsWithProjects) {
            const chosen = deletedColumnReassignments[deletedTitle] || cleanedColumns[0].title;
            const validTarget = cleanedColumns.some((c) => c.title === chosen)
                ? chosen
                : cleanedColumns[0].title;
            columnReassignments[deletedTitle] = validTarget;
        }

        const cleanedChecklist = checklist
            .map((item, idx) => ({
                id: idx + 1,
                title: item.title.trim(),
                stage: item.stage.trim() || 'Geral',
            }))
            .filter((item) => item.title !== '');

        const payload = {
            kanban_columns: cleanedColumns.map((c) => ({
                id: c.title,
                title: c.title,
                subtitle: c.subtitle,
                color: c.color,
                progress_percentage: c.progress_percentage,
            })),
            default_checklist: cleanedChecklist,
            homologation_stages: homologationStages,
            distributors,
            field_teams: fieldTeams,
            installation_types: installationTypes,
            attachment_categories: attachmentCategories,
            card_display: cardDisplay,
            column_renames: columnRenames,
            column_reassignments: columnReassignments,
        };

        setIsSaving(true);
        const csrfToken =
            (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || '';

        try {
            const res = await fetch('/api/projects/settings', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                },
                body: JSON.stringify(payload),
            });

            const json = await res.json().catch(() => null);

            if (!res.ok) {
                setErrorMessage(
                    json?.message || 'Não foi possível salvar as configurações. Verifique os dados.',
                );
                return;
            }

            if (json?.settings) {
                onSaved(
                    json.settings as ProjectModuleSettings,
                    Array.isArray(json.projects) ? (json.projects as ProjectItem[]) : undefined,
                );
                onOpenChange(false);
            }
        } catch {
            setErrorMessage('Erro de conexão ao salvar as configurações.');
        } finally {
            setIsSaving(false);
        }
    };

    const handleRestoreDefaults = () => {
        hydrateFromSettings(DEFAULT_PROJECT_SETTINGS);
        // Preserva reatribuição se o usuário tinha colunas customizadas com projetos
        const defaultTitles = new Set(DEFAULT_PROJECT_SETTINGS.kanban_columns.map((c) => c.title));
        const nextReassignments: Record<string, string> = {};
        for (const col of settings.kanban_columns) {
            if (!defaultTitles.has(col.title) && (projectCountsByStatus[col.title] || 0) > 0) {
                nextReassignments[col.title] = DEFAULT_PROJECT_SETTINGS.kanban_columns[0].title;
            }
        }
        setDeletedColumnReassignments(nextReassignments);
    };

    const cardToggleItems: Array<{
        key: keyof ProjectCardDisplayConfig;
        label: string;
        hint: string;
    }> = [
        {
            key: 'show_uc',
            label: 'Unidade Consumidora (UC)',
            hint: 'Mostra o código da UC abaixo do nome da usina',
        },
        {
            key: 'show_engineer',
            label: 'Engenheiro Responsável',
            hint: 'Mostra o avatar e nome do engenheiro no rodapé do card',
        },
        {
            key: 'show_location',
            label: 'Município / UF',
            hint: 'Mostra cidade e estado da instalação',
        },
        {
            key: 'show_progress',
            label: 'Barra de Progresso',
            hint: 'Calculada pelo checklist de marcos técnicos da usina',
        },
        {
            key: 'show_distributor',
            label: 'Concessionária / Distribuidora',
            hint: 'Exibe a distribuidora como etiqueta no card',
        },
        {
            key: 'show_field_team',
            label: 'Equipe de Campo',
            hint: 'Exibe a equipe alocada no card do Kanban',
        },
    ];

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent
                side="right"
                className="w-full sm:max-w-2xl lg:max-w-3xl h-full flex flex-col p-0 gap-0 overflow-hidden bg-surface-container-lowest border-l border-border-glass text-on-surface shadow-2xl"
            >
                <SheetHeader className="px-6 pt-5 pb-4 bg-gradient-to-b from-surface-container-low to-surface-container-lowest border-b border-border-subtle shrink-0 pr-14">
                    <div className="flex items-center gap-2.5">
                        <div className="size-9 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center text-primary shrink-0">
                            <Settings className="size-4" />
                        </div>
                        <div className="min-w-0">
                            <SheetTitle className="font-headline text-lg text-on-surface">
                                Configurações de Usinas & Projetos
                            </SheetTitle>
                            <SheetDescription className="text-xs text-on-surface-variant">
                                Personalize colunas do Kanban, marcos padrão do checklist, listas rápidas e exibição dos cards.
                            </SheetDescription>
                        </div>
                    </div>

                    {/* Navegação por abas */}
                    <div className="mt-3 bg-surface-container-low/80 p-1 rounded-xl border border-border-subtle flex items-center gap-1 overflow-x-auto text-xs font-medium">
                        {(
                            [
                                { id: 'kanban', label: 'Colunas Kanban', icon: Columns3 },
                                { id: 'checklist', label: 'Marcos Padrão', icon: FileCheck2 },
                                { id: 'lists', label: 'Listas & Opções', icon: ListChecks },
                                { id: 'card', label: 'Card do Kanban', icon: Eye },
                            ] as const
                        ).map((tab) => {
                            const Icon = tab.icon;
                            const isActive = activeTab === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`flex-1 min-w-max flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                                        isActive
                                            ? 'bg-surface-container text-primary font-semibold border border-primary/30 shadow-xs'
                                            : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container/60 border border-transparent'
                                    }`}
                                >
                                    <Icon className="size-3.5 shrink-0" />
                                    <span>{tab.label}</span>
                                </button>
                            );
                        })}
                    </div>
                </SheetHeader>

                <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-5 space-y-4">
                    {errorMessage && (
                        <div
                            role="alert"
                            className="p-3 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive text-xs flex items-center gap-2"
                        >
                            <AlertTriangle className="size-4 shrink-0" />
                            <span>{errorMessage}</span>
                        </div>
                    )}

                    {/* ABA 1: COLUNAS DO KANBAN */}
                    {activeTab === 'kanban' && (
                        <div className="space-y-4">
                            <div className="flex items-center justify-between gap-2">
                                <div>
                                    <h3 className="text-sm font-semibold text-on-surface">
                                        Colunas do Quadro ({columns.length})
                                    </h3>
                                    <p className="text-xs text-on-surface-variant">
                                        Defina ordem, nome, subtítulo e cor de cada etapa. Ao renomear, as usinas da coluna acompanham automaticamente.
                                    </p>
                                </div>
                                <Button
                                    type="button"
                                    variant="sunrise"
                                    size="sm"
                                    onClick={handleAddColumn}
                                    disabled={columns.length >= 12}
                                    className="h-8 px-3 text-xs gap-1.5 shrink-0"
                                >
                                    <Plus className="size-3.5" />
                                    <span>Nova Coluna</span>
                                </Button>
                            </div>

                            {deletedColumnsWithProjects.length > 0 && (
                                <div className="p-3.5 rounded-xl bg-warning-container border border-warning-border space-y-2.5 text-xs">
                                    <div className="flex items-center gap-2 text-on-warning-container font-semibold">
                                        <AlertTriangle className="size-4 shrink-0 text-warning" />
                                        <span>Mover usinas de colunas removidas</span>
                                    </div>
                                    <p className="text-[11px] text-on-warning-container/85">
                                        Escolha para qual coluna as usinas existentes devem ser movidas ao salvar:
                                    </p>
                                    <div className="space-y-2">
                                        {deletedColumnsWithProjects.map((deletedTitle) => (
                                            <div
                                                key={deletedTitle}
                                                className="flex flex-wrap items-center justify-between gap-2 bg-surface-container-lowest/80 px-3 py-2 rounded-lg border border-border-subtle"
                                            >
                                                <span className="text-on-surface font-medium">
                                                    &ldquo;{deletedTitle}&rdquo; ({projectCountsByStatus[deletedTitle]} usina
                                                    {projectCountsByStatus[deletedTitle] === 1 ? '' : 's'}) →
                                                </span>
                                                <select
                                                    value={
                                                        deletedColumnReassignments[deletedTitle] ||
                                                        columns[0]?.title ||
                                                        ''
                                                    }
                                                    onChange={(e) =>
                                                        setDeletedColumnReassignments((prev) => ({
                                                            ...prev,
                                                            [deletedTitle]: e.target.value,
                                                        }))
                                                    }
                                                    className="h-8 rounded-lg bg-surface-container border border-border-subtle px-2.5 text-xs text-on-surface"
                                                >
                                                    {columns.map((col) => (
                                                        <option key={col.uid} value={col.title}>
                                                            {col.title || '(Sem nome)'}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="space-y-3">
                                {columns.map((col, idx) => {
                                    const projectCount = col.originalTitle
                                        ? projectCountsByStatus[col.originalTitle] || 0
                                        : 0;
                                    return (
                                        <div
                                            key={col.uid}
                                            className="bg-surface-container-low rounded-xl p-4 border border-border-subtle space-y-3"
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <div className="flex items-center gap-2 min-w-0">
                                                    <span className="text-[11px] font-mono text-on-surface-variant bg-surface-container-high px-2 py-0.5 rounded border border-border-subtle">
                                                        #{idx + 1}
                                                    </span>
                                                    {projectCount > 0 && (
                                                        <span className="text-[11px] font-mono text-primary bg-primary/10 px-2 py-0.5 rounded border border-primary/25">
                                                            {projectCount} usina{projectCount === 1 ? '' : 's'}
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => handleMoveColumn(idx, -1)}
                                                        disabled={idx === 0}
                                                        className="size-7 text-on-surface-variant hover:text-on-surface"
                                                        title="Mover para cima"
                                                    >
                                                        <ArrowUp className="size-3.5" />
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => handleMoveColumn(idx, 1)}
                                                        disabled={idx === columns.length - 1}
                                                        className="size-7 text-on-surface-variant hover:text-on-surface"
                                                        title="Mover para baixo"
                                                    >
                                                        <ArrowDown className="size-3.5" />
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => handleRemoveColumn(col.uid)}
                                                        disabled={columns.length <= 1}
                                                        className="size-7 text-on-surface-variant hover:text-destructive"
                                                        title="Remover coluna"
                                                    >
                                                        <Trash2 className="size-3.5" />
                                                    </Button>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                                <div className="space-y-1">
                                                    <Label className="text-[10px] font-mono uppercase text-on-surface-variant">
                                                        Nome da Coluna *
                                                    </Label>
                                                    <Input
                                                        value={col.title}
                                                        onChange={(e) =>
                                                            handleUpdateColumn(col.uid, {
                                                                title: e.target.value,
                                                            })
                                                        }
                                                        placeholder="Ex: Homologação"
                                                        className="h-8 text-xs bg-surface-container-lowest"
                                                    />
                                                </div>
                                                <div className="space-y-1">
                                                    <Label className="text-[10px] font-mono uppercase text-on-surface-variant">
                                                        Subtítulo
                                                    </Label>
                                                    <Input
                                                        value={col.subtitle}
                                                        onChange={(e) =>
                                                            handleUpdateColumn(col.uid, {
                                                                subtitle: e.target.value,
                                                            })
                                                        }
                                                        placeholder="Ex: Projetos & ART"
                                                        className="h-8 text-xs bg-surface-container-lowest"
                                                    />
                                                </div>
                                            </div>

                                            <div className="space-y-1.5">
                                                <Label className="text-[10px] font-mono uppercase text-on-surface-variant block">
                                                    Cor do Indicador
                                                </Label>
                                                <div className="flex flex-wrap items-center gap-2">
                                                    {KANBAN_COLOR_LIST.map((colorOpt) => {
                                                        const selected = col.color === colorOpt.key;
                                                        return (
                                                            <button
                                                                key={colorOpt.key}
                                                                type="button"
                                                                title={colorOpt.label}
                                                                aria-label={colorOpt.label}
                                                                aria-pressed={selected}
                                                                onClick={() =>
                                                                    handleUpdateColumn(col.uid, {
                                                                        color: colorOpt.key as KanbanColumnColorKey,
                                                                    })
                                                                }
                                                                className={`size-6 rounded-full flex items-center justify-center transition-all cursor-pointer border ${
                                                                    selected
                                                                        ? 'border-primary ring-2 ring-primary/40 scale-110 bg-surface-container-high'
                                                                        : 'border-border-subtle hover:scale-105 bg-surface-container-lowest'
                                                                }`}
                                                            >
                                                                <span
                                                                    className={`size-3.5 rounded-full ${colorOpt.dotClass}`}
                                                                />
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* ABA 2: MARCOS PADRÃO DO CHECKLIST */}
                    {activeTab === 'checklist' && (
                        <div className="space-y-4">
                            <div>
                                <h3 className="text-sm font-semibold text-on-surface">
                                    Marcos Técnicos Padrão ({checklist.length})
                                </h3>
                                <p className="text-xs text-on-surface-variant mt-0.5">
                                    Todos os novos projetos cadastrados receberão esta lista de marcos <strong>desmarcados</strong>. Dentro de cada usina você também poderá adicionar, editar ou remover marcos livremente.
                                </p>
                            </div>

                            <div className="bg-surface-container-low rounded-xl p-3.5 border border-border-subtle space-y-2">
                                <Label className="text-[10px] font-mono uppercase text-on-surface-variant">
                                    Adicionar Novo Marco Padrão
                                </Label>
                                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                                    <Input
                                        value={newMilestoneTitle}
                                        onChange={(e) => setNewMilestoneTitle(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault();
                                                handleAddMilestone();
                                            }
                                        }}
                                        placeholder="Ex: Emissão de ART e diagrama unifilar"
                                        className="sm:col-span-7 h-8 text-xs bg-surface-container-lowest"
                                    />
                                    <Input
                                        value={newMilestoneStage}
                                        onChange={(e) => setNewMilestoneStage(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault();
                                                handleAddMilestone();
                                            }
                                        }}
                                        placeholder="Etapa (ex: Engenharia)"
                                        className="sm:col-span-3 h-8 text-xs bg-surface-container-lowest"
                                    />
                                    <Button
                                        type="button"
                                        variant="sunrise"
                                        size="sm"
                                        onClick={handleAddMilestone}
                                        disabled={!newMilestoneTitle.trim()}
                                        className="sm:col-span-2 h-8 text-xs gap-1"
                                    >
                                        <Plus className="size-3.5" />
                                        <span>Incluir</span>
                                    </Button>
                                </div>
                            </div>

                            {checklist.length === 0 ? (
                                <div className="rounded-xl border border-dashed border-border-subtle bg-surface-container-low/60 px-4 py-8 text-center text-xs text-on-surface-variant">
                                    Nenhum marco padrão configurado — novas usinas nascerão com o checklist em branco.
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    {checklist.map((item, idx) => (
                                        <div
                                            key={`${item.id}-${idx}`}
                                            className="bg-surface-container-low rounded-xl p-3 border border-border-subtle flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
                                        >
                                            <span className="text-[11px] font-mono text-on-surface-variant w-6 shrink-0">
                                                {idx + 1}.
                                            </span>
                                            <Input
                                                value={item.title}
                                                onChange={(e) =>
                                                    setChecklist((prev) =>
                                                        prev.map((m, i) =>
                                                            i === idx ? { ...m, title: e.target.value } : m,
                                                        ),
                                                    )
                                                }
                                                className="flex-1 h-8 text-xs bg-surface-container-lowest"
                                            />
                                            <Input
                                                value={item.stage}
                                                onChange={(e) =>
                                                    setChecklist((prev) =>
                                                        prev.map((m, i) =>
                                                            i === idx ? { ...m, stage: e.target.value } : m,
                                                        ),
                                                    )
                                                }
                                                placeholder="Etapa"
                                                className="sm:w-32 h-8 text-xs font-mono bg-surface-container-lowest"
                                            />
                                            <div className="flex items-center gap-1 justify-end shrink-0">
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => handleMoveMilestone(idx, -1)}
                                                    disabled={idx === 0}
                                                    className="size-7 text-on-surface-variant"
                                                    title="Mover para cima"
                                                >
                                                    <ArrowUp className="size-3.5" />
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => handleMoveMilestone(idx, 1)}
                                                    disabled={idx === checklist.length - 1}
                                                    className="size-7 text-on-surface-variant"
                                                    title="Mover para baixo"
                                                >
                                                    <ArrowDown className="size-3.5" />
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() =>
                                                        setChecklist((prev) => prev.filter((_, i) => i !== idx))
                                                    }
                                                    className="size-7 text-on-surface-variant hover:text-destructive"
                                                    title="Remover marco padrão"
                                                >
                                                    <Trash2 className="size-3.5" />
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* ABA 3: LISTAS & OPÇÕES */}
                    {activeTab === 'lists' && (
                        <div className="space-y-3.5">
                            <StringListEditor
                                title="Etapas de Homologação"
                                description="Opções disponíveis no seletor 'Etapa na Distribuidora' dentro dos detalhes da usina."
                                items={homologationStages}
                                placeholder="Ex: Vistoria Reagendada"
                                minItems={1}
                                onChange={setHomologationStages}
                            />

                            <StringListEditor
                                title="Concessionárias / Distribuidoras"
                                description="Sugestões rápidas ao editar a distribuidora da usina (continua aceitando digitação livre)."
                                items={distributors}
                                placeholder="Ex: CEMIG, CPFL Paulista..."
                                onChange={setDistributors}
                            />

                            <StringListEditor
                                title="Equipes de Campo"
                                description="Sugestões rápidas para alocação de equipe no canteiro (continua aceitando digitação livre)."
                                items={fieldTeams}
                                placeholder="Ex: Equipe Delta (Terceirizada)"
                                onChange={setFieldTeams}
                            />

                            <StringListEditor
                                title="Tipos de Estrutura / Instalação"
                                description="Opções exibidas no seletor de estrutura da usina."
                                items={installationTypes}
                                placeholder="Ex: Laje Impermeabilizada"
                                minItems={1}
                                onChange={setInstallationTypes}
                            />

                            <StringListEditor
                                title="Categorias de Anexos"
                                description="Categorias disponíveis ao enviar arquivos e documentos técnicos na aba Anexos."
                                items={attachmentCategories}
                                placeholder="Ex: Termo de Vistoria"
                                minItems={1}
                                onChange={setAttachmentCategories}
                            />
                        </div>
                    )}

                    {/* ABA 4: EXIBIÇÃO DO CARD DO KANBAN */}
                    {activeTab === 'card' && (
                        <div className="space-y-4">
                            <div>
                                <h3 className="text-sm font-semibold text-on-surface">
                                    Informações Visíveis no Card do Kanban
                                </h3>
                                <p className="text-xs text-on-surface-variant mt-0.5">
                                    Escolha quais campos aparecem nos cartões do quadro para manter a visão mais limpa ou mais detalhada.
                                </p>
                            </div>

                            <div className="space-y-2">
                                {cardToggleItems.map((item) => {
                                    const active = cardDisplay[item.key];
                                    return (
                                        <button
                                            key={item.key}
                                            type="button"
                                            onClick={() =>
                                                setCardDisplay((prev) => ({
                                                    ...prev,
                                                    [item.key]: !prev[item.key],
                                                }))
                                            }
                                            className="w-full text-left flex items-center justify-between gap-3 p-3.5 rounded-xl bg-surface-container-low border border-border-subtle hover:border-border-glass transition-colors cursor-pointer"
                                        >
                                            <div className="min-w-0">
                                                <div className="text-xs font-semibold text-on-surface">
                                                    {item.label}
                                                </div>
                                                <div className="text-[11px] text-on-surface-variant mt-0.5">
                                                    {item.hint}
                                                </div>
                                            </div>
                                            <span
                                                className={`size-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                                                    active
                                                        ? 'bg-primary border-primary text-primary-foreground'
                                                        : 'bg-surface-container-lowest border-border-glass text-transparent'
                                                }`}
                                            >
                                                <Check className="size-3.5" />
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>

                {/* Rodapé fixo */}
                <footer className="px-6 py-3.5 border-t border-border-subtle bg-surface-container-lowest shrink-0 flex flex-wrap items-center justify-between gap-2">
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={handleRestoreDefaults}
                        className="h-8 px-2.5 text-xs text-on-surface-variant hover:text-on-surface gap-1.5"
                    >
                        <RotateCcw className="size-3.5" />
                        <span>Restaurar padrões</span>
                    </Button>

                    <div className="flex items-center gap-2">
                        <Button
                            type="button"
                            variant="glass"
                            size="sm"
                            onClick={() => onOpenChange(false)}
                            disabled={isSaving}
                            className="h-8 px-3 text-xs"
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="button"
                            variant="sunrise"
                            size="sm"
                            onClick={handleSave}
                            disabled={isSaving}
                            className="h-8 px-4 text-xs font-semibold gap-1.5"
                        >
                            {isSaving ? (
                                <>
                                    <Loader2 className="size-3.5 animate-spin" />
                                    <span>Salvando...</span>
                                </>
                            ) : (
                                <>
                                    <Check className="size-3.5" />
                                    <span>Salvar Configurações</span>
                                </>
                            )}
                        </Button>
                    </div>
                </footer>
            </SheetContent>
        </Sheet>
    );
}

export default ProjectSettingsSheet;
