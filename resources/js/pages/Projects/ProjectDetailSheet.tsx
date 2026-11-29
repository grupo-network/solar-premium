import {
    useState,
    useEffect,
    useRef,
    type KeyboardEvent,
    type DragEvent,
    type ChangeEvent,
} from 'react';
import { uploadAttachmentToR2 } from '@/lib/r2-upload';
import {
    RICH_TEXT_PROSE_CLASSES,
    isRichTextEmpty,
    sanitizeRichTextHtml,
} from '@/lib/rich-text';
import { RichTextEditor } from '@/components/ui/rich-text-editor';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { StatusPill, type StatusPillProps } from '@/components/ui/status-pill';
import {
    ArrowRight,
    Building2,
    Calendar,
    Check,
    CheckCircle2,
    Clock,
    Download,
    Eye,
    File,
    FileCheck2,
    FileImage,
    FileSpreadsheet,
    FileText,
    HardHat,
    History,
    MapPin,
    MessageSquare,
    Paperclip,
    Pencil,
    Plus,
    RotateCcw,
    Send,
    ShieldCheck,
    Sparkles,
    TrendingUp,
    Upload,
    Wrench,
    X,
    Zap,
    Trash2,
} from 'lucide-react';
import {
    DEFAULT_PROJECT_SETTINGS,
    getKanbanColorVisual,
    type ProjectActivityItem,
    type ProjectAttachment,
    type ProjectItem,
    type ProjectMilestoneItem,
    type ProjectModuleSettings,
} from '@/types/projects';

interface ProjectDetailSheetProps {
    project: ProjectItem | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    macroStatuses: string[];
    settings?: ProjectModuleSettings;
    onStatusChange?: (projectId: number, newStatus: string) => void;
    onSaveProject?: (updated: ProjectItem) => void;
    onSyncProject?: (updated: ProjectItem) => void;
}

type ProjectSheetTab = 'visao_geral' | 'engenharia' | 'obra' | 'anexos';

interface ProjectFormData {
    code: string;
    client_name: string;
    consumer_unit_code: string;
    power_kwp: number;
    city: string;
    state: string;
    address: string;
    responsible_engineer_name: string;
    distributor: string;
    installation_type: string;
    inverter_spec: string;
    module_spec: string;
    homologation_protocol: string;
    homologation_stage: string;
    field_team: string;
    scheduled_start: string;
    expected_delivery: string;
    notes: string;
}

const STATUS_PILL_MAP: Record<string, NonNullable<StatusPillProps['status']>> = {
    Engenharia: 'review',
    'Em Obra': 'progress',
    Concluído: 'live',
    'Pós-Venda': 'active',
};

const TAB_ITEMS: Array<{ id: ProjectSheetTab; label: string }> = [
    { id: 'visao_geral', label: 'Visão Geral' },
    { id: 'engenharia', label: 'Engenharia & Homologação' },
    { id: 'obra', label: 'Obra & Cronograma' },
    { id: 'anexos', label: 'Anexos' },
];

function buildFormData(project: ProjectItem | null, defaultHomologationStage = 'Não Iniciada'): ProjectFormData {
    if (!project) {
        return {
            code: '',
            client_name: '',
            consumer_unit_code: '',
            power_kwp: 0,
            city: '',
            state: 'MG',
            address: '',
            responsible_engineer_name: '',
            distributor: '',
            installation_type: '',
            inverter_spec: '',
            module_spec: '',
            homologation_protocol: '',
            homologation_stage: defaultHomologationStage,
            field_team: '',
            scheduled_start: '',
            expected_delivery: '',
            notes: '',
        };
    }

    return {
        code: project.code,
        client_name: project.client_name,
        consumer_unit_code: project.consumer_unit_code ?? '',
        power_kwp: project.power_kwp,
        city: project.city ?? '',
        state: project.state ?? 'MG',
        address: project.address ?? '',
        responsible_engineer_name:
            project.responsible_engineer_name || project.responsible_engineer?.name || '',
        distributor: project.distributor ?? '',
        installation_type: project.installation_type ?? '',
        inverter_spec: project.inverter_spec ?? '',
        module_spec: project.module_spec ?? '',
        homologation_protocol: project.homologation_protocol ?? '',
        homologation_stage: project.homologation_stage || defaultHomologationStage,
        field_team: project.field_team ?? '',
        scheduled_start: project.scheduled_start ?? '',
        expected_delivery: project.expected_delivery ?? '',
        notes: project.notes ?? '',
    };
}

function formatActivityTimestamp(activity: ProjectActivityItem): string {
    if (activity.created_at_iso) {
        const parsed = new Date(activity.created_at_iso);
        if (!Number.isNaN(parsed.getTime())) {
            return new Intl.DateTimeFormat('pt-BR', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
            }).format(parsed);
        }
    }

    return activity.created_at || '';
}

function renderActivityIcon(type: string) {
    switch (type) {
        case 'system':
            return <Sparkles className="size-3 text-primary" />;
        case 'stage_change':
            return <TrendingUp className="size-3 text-tertiary" />;
        case 'edit':
            return <Pencil className="size-3 text-warning" />;
        case 'attachment':
            return <Paperclip className="size-3 text-sky-400" />;
        case 'note':
        default:
            return <MessageSquare className="size-3 text-on-surface-variant" />;
    }
}

function formatFileSize(bytes: number): string {
    if (bytes < 1024) {
        return `${bytes} B`;
    }
    if (bytes < 1024 * 1024) {
        return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getAttachmentExtension(fileName: string): string {
    const parts = fileName.split('.');
    if (parts.length < 2) {
        return 'ARQ';
    }
    return parts[parts.length - 1].slice(0, 6).toUpperCase();
}

function inferAttachmentCategory(
    fileName: string,
    mimeType: string,
): ProjectAttachment['category'] {
    const lower = fileName.toLowerCase();
    if (lower.includes('art') || lower.includes('unifilar') || lower.includes('projeto')) {
        return 'Projeto / ART';
    }
    if (lower.includes('parecer') || lower.includes('memorial') || lower.includes('homolog')) {
        return 'Memorial / Parecer';
    }
    if (lower.includes('nf') || lower.includes('nota') || lower.includes('inversor')) {
        return 'NF / Equipamento';
    }
    if (mimeType.startsWith('image/')) {
        return 'Foto de Obra / RDO';
    }
    return 'Outro';
}

function renderAttachmentIcon(attachment: ProjectAttachment) {
    const lower = attachment.name.toLowerCase();
    if (attachment.type.startsWith('image/')) {
        return <FileImage className="size-4 text-on-surface/80 shrink-0" />;
    }
    if (/\.(xls|xlsx|csv|ods)$/i.test(lower)) {
        return <FileSpreadsheet className="size-4 text-on-surface/80 shrink-0" />;
    }
    if (attachment.type === 'application/pdf' || /\.(pdf|doc|docx|txt|odt|dwg)$/i.test(lower)) {
        return <FileText className="size-4 text-primary shrink-0" />;
    }
    return <File className="size-4 text-on-surface-variant shrink-0" />;
}

function InlineFieldActions({
    onSave,
    onCancel,
    compact = false,
}: {
    onSave: () => void;
    onCancel: () => void;
    compact?: boolean;
}) {
    const pad = compact ? 'p-1' : 'p-1.5';
    return (
        <>
            <button
                type="button"
                onClick={onSave}
                className={`${pad} text-tertiary hover:bg-tertiary/10 rounded cursor-pointer shrink-0 transition-colors`}
                title="Salvar (Enter)"
                aria-label="Salvar alteração"
            >
                <Check className="size-3.5" />
            </button>
            <button
                type="button"
                onClick={onCancel}
                className={`${pad} text-destructive hover:bg-destructive/10 rounded cursor-pointer shrink-0 transition-colors`}
                title="Cancelar (Esc)"
                aria-label="Cancelar alteração"
            >
                <X className="size-3.5" />
            </button>
        </>
    );
}

/**
 * Drawer lateral de gestão técnica e operacional de Usinas & Projetos em layout Cockpit dividido,
 * espelhado na arquitetura do módulo CRM com foco em engenharia, homologação, obra e documentos.
 */
export function ProjectDetailSheet({
    project,
    open,
    onOpenChange,
    macroStatuses,
    settings = DEFAULT_PROJECT_SETTINGS,
    onStatusChange,
    onSaveProject,
    onSyncProject,
}: ProjectDetailSheetProps) {
    const defaultHomologationStage = settings.homologation_stages[0] || 'Não Iniciada';
    const [activeTab, setActiveTab] = useState<ProjectSheetTab>('visao_geral');
    const [editingField, setEditingField] = useState<string | null>(null);
    const [savedNotice, setSavedNotice] = useState(false);
    const [formData, setFormData] = useState<ProjectFormData>(() =>
        buildFormData(project, defaultHomologationStage),
    );
    const [checklist, setChecklist] = useState<ProjectMilestoneItem[]>([]);
    const [newMilestoneTitle, setNewMilestoneTitle] = useState('');
    const [newMilestoneStage, setNewMilestoneStage] = useState('');
    const [milestoneToDelete, setMilestoneToDelete] = useState<ProjectMilestoneItem | null>(null);
    const [confirmRestoreDefaults, setConfirmRestoreDefaults] = useState(false);
    const [newLogNote, setNewLogNote] = useState('');
    const [isSubmittingLog, setIsSubmittingLog] = useState(false);
    const [activities, setActivities] = useState<ProjectActivityItem[]>(() => project?.activities ?? []);
    const [attachments, setAttachments] = useState<ProjectAttachment[]>(() => project?.attachments ?? []);
    const [isDraggingFiles, setIsDraggingFiles] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState<'auto' | string>('auto');
    const [previewAttachment, setPreviewAttachment] = useState<ProjectAttachment | null>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const tabRefs = useRef<Partial<Record<ProjectSheetTab, HTMLButtonElement | null>>>({});

    const projectId = project?.id ?? null;

    // Reseta navegação/UI somente ao abrir o drawer ou trocar para outra usina
    useEffect(() => {
        if (!open || projectId === null) {
            return;
        }
        setActiveTab('visao_geral');
        setEditingField(null);
        setPreviewAttachment(null);
        setNewLogNote('');
        setNewMilestoneTitle('');
        setNewMilestoneStage('');
        setMilestoneToDelete(null);
        setConfirmRestoreDefaults(false);
    }, [projectId, open]);

    // Sincroniza dados reais (formulário, checklist, anexos e histórico) sem interromper a aba atual
    useEffect(() => {
        if (!project) {
            return;
        }
        setFormData(buildFormData(project, defaultHomologationStage));
        setChecklist(Array.isArray(project.checklist) ? project.checklist : []);
        setAttachments(project.attachments ?? []);
        setActivities(project.activities ?? []);
    }, [project, defaultHomologationStage]);

    if (!project) {
        return null;
    }

    const completedMilestones = checklist.filter((item) => item.done).length;
    const computedProgress =
        checklist.length > 0
            ? Math.round((completedMilestones / checklist.length) * 100)
            : 0;
    const estimatedModulesCount =
        formData.power_kwp > 0
            ? Math.max(1, Math.round((formData.power_kwp * 1000) / 585))
            : 0;
    const estimatedMonthlyGeneration = Math.round(formData.power_kwp * 125);
    const estimatedAreaSqm = Math.round(formData.power_kwp * 6.5);

    const currentStatusIndex = macroStatuses.indexOf(project.status);
    const nextStatus =
        currentStatusIndex >= 0 && currentStatusIndex < macroStatuses.length - 1
            ? macroStatuses[currentStatusIndex + 1]
            : null;

    const persistProject = (overrides?: Partial<ProjectItem>) => {
        const engineerName = formData.responsible_engineer_name.trim();
        const updated: ProjectItem = {
            ...project,
            client_name: formData.client_name.trim() || project.client_name,
            consumer_unit_code: formData.consumer_unit_code.trim(),
            power_kwp: Math.max(0.1, Number(formData.power_kwp) || project.power_kwp),
            city: formData.city.trim(),
            state: formData.state.trim().toUpperCase(),
            address: formData.address.trim(),
            responsible_engineer_name: engineerName,
            responsible_engineer: engineerName
                ? {
                      id: project.responsible_engineer?.id ?? project.responsible_engineer_id ?? 0,
                      name: engineerName,
                  }
                : project.responsible_engineer,
            distributor: formData.distributor.trim(),
            installation_type: formData.installation_type,
            inverter_spec: formData.inverter_spec.trim(),
            module_spec: formData.module_spec.trim(),
            homologation_protocol: formData.homologation_protocol.trim(),
            homologation_stage: formData.homologation_stage,
            field_team: formData.field_team.trim(),
            scheduled_start: formData.scheduled_start || null,
            expected_delivery: formData.expected_delivery || null,
            notes: isRichTextEmpty(formData.notes) ? '' : sanitizeRichTextHtml(formData.notes),
            checklist,
            attachments,
            activities,
            ...overrides,
        };

        onSaveProject?.(updated);
        return updated;
    };

    const handleSaveEdits = () => {
        persistProject();
        setEditingField(null);
        setSavedNotice(true);
        setTimeout(() => setSavedNotice(false), 3000);
    };

    const handleCancelEdits = () => {
        setFormData(buildFormData(project, defaultHomologationStage));
        setEditingField(null);
    };

    const handleFieldKeyDown = (e: KeyboardEvent<HTMLInputElement | HTMLSelectElement>) => {
        if (e.key === 'Enter') {
            handleSaveEdits();
        } else if (e.key === 'Escape') {
            handleCancelEdits();
        }
    };

    const handleToggleMilestone = (milestoneId: number) => {
        const nextChecklist = checklist.map((item) =>
            item.id === milestoneId ? { ...item, done: !item.done } : item,
        );
        setChecklist(nextChecklist);
        persistProject({ checklist: nextChecklist });
    };

    const handleAddMilestone = () => {
        const title = newMilestoneTitle.trim();
        if (!title) {
            return;
        }
        const nextId = Math.max(0, ...checklist.map((item) => item.id)) + 1;
        const stage = newMilestoneStage.trim() || project.status || 'Geral';
        const nextChecklist: ProjectMilestoneItem[] = [
            ...checklist,
            { id: nextId, title, stage, done: false },
        ];
        setChecklist(nextChecklist);
        setNewMilestoneTitle('');
        setNewMilestoneStage('');
        persistProject({ checklist: nextChecklist });
    };

    const handleRemoveMilestone = (milestoneId: number) => {
        const nextChecklist = checklist.filter((item) => item.id !== milestoneId);
        setChecklist(nextChecklist);
        persistProject({ checklist: nextChecklist });
    };

    const handleApplyDefaultMilestones = () => {
        if (settings.default_checklist.length === 0) {
            return;
        }
        const nextChecklist: ProjectMilestoneItem[] = settings.default_checklist.map((item, idx) => ({
            id: idx + 1,
            title: item.title,
            stage: item.stage || 'Geral',
            done: false,
        }));
        setChecklist(nextChecklist);
        persistProject({ checklist: nextChecklist });
    };

    const currentColumnConfig = settings.kanban_columns.find((col) => col.title === project.status);
    const headerStatusPillVariant: NonNullable<StatusPillProps['status']> = currentColumnConfig
        ? getKanbanColorVisual(currentColumnConfig.color).pillStatus
        : (STATUS_PILL_MAP[project.status] ?? 'neutral');

    const homologationOptions = settings.homologation_stages.includes(formData.homologation_stage)
        ? settings.homologation_stages
        : formData.homologation_stage
          ? [formData.homologation_stage, ...settings.homologation_stages]
          : settings.homologation_stages;

    const installationTypeOptions =
        formData.installation_type && !settings.installation_types.includes(formData.installation_type)
            ? [formData.installation_type, ...settings.installation_types]
            : settings.installation_types;

    const handleAddLogNote = async () => {
        const text = newLogNote.trim();
        if (!text || isSubmittingLog) {
            return;
        }

        setIsSubmittingLog(true);
        setNewLogNote('');

        const csrfToken = (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || '';

        try {
            const res = await fetch(`/api/projects/${project.id}/activities`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                },
                body: JSON.stringify({ description: text, type: 'note' }),
            });

            if (res.ok) {
                const json = await res.json();
                if (json.activity) {
                    const nextActivities = [json.activity as ProjectActivityItem, ...activities];
                    setActivities(nextActivities);
                    onSyncProject?.({
                        ...project,
                        activities: nextActivities,
                    });
                    return;
                }
            }
        } catch {
            // fallback local caso offline
        } finally {
            setIsSubmittingLog(false);
        }

        const fallbackEntry: ProjectActivityItem = {
            id: Date.now(),
            author: formData.responsible_engineer_name || 'Engenharia',
            description: text,
            created_at: new Intl.DateTimeFormat('pt-BR', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
            }).format(new Date()),
            created_at_iso: new Date().toISOString(),
            type: 'note',
        };
        const nextActivities = [fallbackEntry, ...activities];
        setActivities(nextActivities);
        onSyncProject?.({
            ...project,
            activities: nextActivities,
        });
    };

    const handleFilesAdded = async (fileList: FileList | File[]) => {
        const files = Array.from(fileList);
        if (files.length === 0) {
            return;
        }

        const csrfToken = (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || '';
        const nowLabel = new Date().toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit',
        });

        const uploadedItems: ProjectAttachment[] = [];
        const newActivities: ProjectActivityItem[] = [];

        for (let index = 0; index < files.length; index++) {
            const file = files[index];
            const category =
                selectedCategory === 'auto'
                    ? inferAttachmentCategory(file.name, file.type)
                    : selectedCategory;

            try {
                const uploaded = await uploadAttachmentToR2<ProjectAttachment>({
                    presignUrl: `/api/projects/${project.id}/attachments/presign`,
                    confirmUrl: `/api/projects/${project.id}/attachments/confirm`,
                    directUploadUrl: `/api/projects/${project.id}/attachments`,
                    file,
                    category,
                    csrfToken,
                    onResponse: (json) => {
                        if (json.activity) {
                            newActivities.unshift(json.activity as ProjectActivityItem);
                        }
                    },
                });

                if (uploaded) {
                    uploadedItems.push(uploaded);
                    continue;
                }
            } catch {
                // fallback local
            }

            uploadedItems.push({
                id: Date.now() + index,
                name: file.name,
                size: file.size,
                type: file.type || 'application/octet-stream',
                category,
                uploaded_at: `Hoje às ${nowLabel}`,
                uploaded_by: formData.responsible_engineer_name || 'Engenharia',
                url: URL.createObjectURL(file),
            });
        }

        const nextAttachments = [...uploadedItems, ...attachments];
        const nextActivities = [...newActivities, ...activities];
        setAttachments(nextAttachments);
        setActivities(nextActivities);
        onSyncProject?.({
            ...project,
            attachments: nextAttachments,
            activities: nextActivities,
        });
    };

    const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            handleFilesAdded(e.target.files);
            e.target.value = '';
        }
    };

    const handleDropFiles = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDraggingFiles(false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            handleFilesAdded(e.dataTransfer.files);
        }
    };

    const handleRemoveAttachment = async (attachmentId: number) => {
        const target = attachments.find((item) => item.id === attachmentId);
        if (target?.url && target.url.startsWith('blob:')) {
            URL.revokeObjectURL(target.url);
        }
        if (previewAttachment?.id === attachmentId) {
            setPreviewAttachment(null);
        }
        const nextAttachments = attachments.filter((item) => item.id !== attachmentId);
        setAttachments(nextAttachments);
        onSyncProject?.({
            ...project,
            attachments: nextAttachments,
        });

        const csrfToken = (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || '';
        try {
            const res = await fetch(`/api/projects/${project.id}/attachments/${attachmentId}`, {
                method: 'DELETE',
                headers: {
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                },
            });
            if (res.ok) {
                const json = await res.json();
                if (json.activity) {
                    const nextActivities = [json.activity as ProjectActivityItem, ...activities];
                    setActivities(nextActivities);
                    onSyncProject?.({
                        ...project,
                        attachments: nextAttachments,
                        activities: nextActivities,
                    });
                }
            }
        } catch {
            // mantém remoção otimista
        }
    };

    const handleTabListKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
        const currentIndex = TAB_ITEMS.findIndex((t) => t.id === activeTab);
        let nextIndex: number | null = null;

        if (e.key === 'ArrowRight') {
            nextIndex = (currentIndex + 1) % TAB_ITEMS.length;
        } else if (e.key === 'ArrowLeft') {
            nextIndex = (currentIndex - 1 + TAB_ITEMS.length) % TAB_ITEMS.length;
        } else if (e.key === 'Home') {
            nextIndex = 0;
        } else if (e.key === 'End') {
            nextIndex = TAB_ITEMS.length - 1;
        }

        if (nextIndex !== null) {
            e.preventDefault();
            const nextTab = TAB_ITEMS[nextIndex].id;
            setActiveTab(nextTab);
            const btn = tabRefs.current[nextTab];
            btn?.focus();
            btn?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        }
    };

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent
                side="right"
                className="w-full sm:max-w-3xl md:max-w-4xl lg:max-w-5xl h-full flex flex-col p-0 gap-0 overflow-hidden bg-surface-container-lowest border-l border-border-glass text-on-surface shadow-2xl"
            >
                {/* CABEÇALHO EXECUTIVO */}
                <SheetHeader className="px-6 sm:px-7 pt-5 pb-4 bg-gradient-to-b from-surface-container-low to-surface-container-lowest border-b border-border-subtle shrink-0 pr-14">
                    <div className="flex flex-col gap-2.5">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-primary font-semibold tracking-wide bg-primary/10 border border-primary/40">
                                {project.code}
                            </span>

                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-on-surface/85 font-medium bg-surface-container border border-border-subtle">
                                <Zap className="size-3 shrink-0 text-primary" />
                                <span>{formData.consumer_unit_code || 'UC Pendente'}</span>
                            </span>

                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-on-surface-variant bg-surface-container border border-border-subtle">
                                <HardHat className="size-3 shrink-0 text-on-surface-variant" />
                                <span>{formData.responsible_engineer_name}</span>
                            </span>

                            <StatusPill
                                status={headerStatusPillVariant}
                                size="sm"
                                label={project.status}
                                dotPulse={project.status === 'Em Obra' || project.status === 'Engenharia'}
                            />
                        </div>

                        {savedNotice && (
                            <div className="flex items-center gap-2 px-3 py-1.5 bg-tertiary/10 border border-tertiary/30 rounded-lg text-tertiary text-xs animate-in fade-in">
                                <CheckCircle2 className="size-3.5 shrink-0" />
                                <span>Dados técnicos da usina atualizados com sucesso!</span>
                            </div>
                        )}

                        <div className="flex flex-col lg:flex-row lg:items-baseline lg:justify-between gap-1.5 min-w-0">
                            {editingField === 'client_name' ? (
                                <div className="flex-1 min-w-0 space-y-1 animate-in fade-in">
                                    <Label htmlFor="edit-project-client" className="text-[11px] text-on-surface-variant font-medium">
                                        Nome da Usina / Cliente:
                                    </Label>
                                    <div className="flex items-center gap-1.5">
                                        <Input
                                            id="edit-project-client"
                                            autoFocus
                                            value={formData.client_name}
                                            onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                                            onKeyDown={handleFieldKeyDown}
                                            className="h-9.5 text-base font-semibold bg-surface-container"
                                        />
                                        <InlineFieldActions onSave={handleSaveEdits} onCancel={handleCancelEdits} />
                                    </div>
                                </div>
                            ) : (
                                <div
                                    onDoubleClick={() => setEditingField('client_name')}
                                    title="Duplo clique para editar o nome da usina"
                                    className="group cursor-pointer inline-flex items-center gap-2 rounded-lg px-1.5 py-0.5 -mx-1.5 hover:bg-surface-container/60 transition-colors min-w-0"
                                >
                                    <SheetTitle className="text-2xl sm:text-[30px] font-headline font-semibold text-on-surface tracking-tight leading-tight truncate">
                                        {formData.client_name}
                                    </SheetTitle>
                                    <Pencil className="size-3.5 text-on-surface-variant/40 group-hover:text-primary transition-opacity opacity-0 group-hover:opacity-100 shrink-0" />
                                </div>
                            )}

                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-on-surface-variant shrink-0">
                                <span>{formData.installation_type || 'Estrutura a definir'}</span>
                                <span className="text-border-glass">•</span>
                                <span className="font-mono text-xs">{formData.distributor}</span>
                                <span className="text-border-glass">•</span>
                                <span className="inline-flex items-center gap-1 text-on-surface">
                                    <MapPin className="size-3.5 text-primary shrink-0" />
                                    <span>
                                        {formData.city}, {formData.state}
                                    </span>
                                </span>
                            </div>
                        </div>
                    </div>
                </SheetHeader>

                {/* CORPO COCKPIT DIVIDIDO */}
                <main className="flex-1 overflow-y-auto overscroll-contain [scrollbar-gutter:stable] px-6 sm:px-7 py-5 bg-surface-container-lowest">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                        {/* COLUNA ESQUERDA (5 cols no desktop; no mobile fica dividida para o Histórico ir para o fim) */}
                        <aside className="contents lg:col-span-5 lg:sticky lg:top-0 lg:flex lg:flex-col lg:gap-3.5 min-w-0">
                            <div className="order-1 lg:order-none flex flex-col gap-3.5 min-w-0">
                                {/* Hero Card KPI: Potência & Avanço Físico */}
                            <article className="bg-gradient-to-br from-surface-container to-surface-container-low rounded-xl p-5 border border-border-glass/60 shadow-top-rim relative overflow-hidden">
                                <div className="absolute -right-4 -bottom-4 w-28 h-28 bg-primary/10 rounded-full blur-2xl pointer-events-none" />
                                <div>
                                    <div className="text-[11px] font-mono tracking-wider uppercase text-on-surface-variant mb-2 flex items-center justify-between gap-2">
                                        <span className="flex items-center gap-1.5 text-on-surface font-semibold">
                                            <span className="size-1.5 rounded-full bg-primary shadow-[0_0_8px_#ff6400]" />
                                            POTÊNCIA INSTALADA
                                        </span>
                                        <span className="text-[10px] font-sans px-2 py-0.5 rounded bg-surface-container-high text-on-surface-variant font-medium border border-border-subtle">
                                            NOMINAL DC
                                        </span>
                                    </div>

                                    {editingField === 'power_kwp' ? (
                                        <div className="mt-2 flex items-center gap-1.5 animate-in fade-in">
                                            <Input
                                                type="number"
                                                step="0.1"
                                                autoFocus
                                                value={formData.power_kwp}
                                                onChange={(e) =>
                                                    setFormData({ ...formData, power_kwp: Number(e.target.value) })
                                                }
                                                onKeyDown={handleFieldKeyDown}
                                                className="h-9 text-lg font-mono font-bold bg-surface-container-high px-2.5"
                                            />
                                            <span className="font-mono text-xs font-semibold text-on-surface-variant">kWp</span>
                                            <InlineFieldActions onSave={handleSaveEdits} onCancel={handleCancelEdits} />
                                        </div>
                                    ) : (
                                        <div
                                            onDoubleClick={() => setEditingField('power_kwp')}
                                            title="Duplo clique para editar a potência nominal"
                                            className="group cursor-pointer flex items-baseline justify-between gap-2 mt-2 rounded-lg p-1.5 -m-1.5 hover:bg-surface-container-high/40 transition-colors"
                                        >
                                            <div className="flex items-baseline gap-1.5 font-mono">
                                                <span className="text-3xl sm:text-[34px] font-bold text-on-surface tabular-nums tracking-tight">
                                                    {formData.power_kwp.toFixed(1)}
                                                </span>
                                                <span className="text-sm font-semibold text-primary">kWp</span>
                                            </div>
                                            <Pencil className="size-3.5 text-on-surface-variant/40 group-hover:text-primary transition-opacity opacity-0 group-hover:opacity-100 shrink-0" />
                                        </div>
                                    )}
                                </div>

                                <div className="mt-4 pt-3 border-t border-border-subtle space-y-2">
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-on-surface-variant">
                                            Avanço dos Marcos ({completedMilestones}/{checklist.length}):
                                        </span>
                                        <span className="font-mono font-bold text-on-surface">
                                            {computedProgress}%
                                        </span>
                                    </div>
                                    <div className="w-full bg-surface-container-high h-1.5 rounded-full overflow-hidden">
                                        <div
                                            className="h-full rounded-full bg-primary transition-all duration-300"
                                            style={{ width: `${computedProgress}%` }}
                                        />
                                    </div>
                                    <div className="flex items-center justify-between text-[11px] font-mono text-on-surface-variant pt-0.5">
                                        <span>~{estimatedModulesCount} módulos 585W</span>
                                        <span>~{estimatedMonthlyGeneration.toLocaleString('pt-BR')} kWh/mês</span>
                                    </div>
                                </div>
                            </article>

                            {/* Card Horizontal: Homologação */}
                            <article className="bg-surface-container-low rounded-xl px-4 py-3.5 border border-border-subtle shadow-xs flex items-center justify-between gap-3 hover:border-border-glass transition-colors">
                                <div className="min-w-0">
                                    <div className="text-[11px] font-mono tracking-wider uppercase text-on-surface-variant mb-0.5 flex flex-wrap items-center gap-1.5">
                                        <span>HOMOLOGAÇÃO</span>
                                        <span className="text-[9px] font-sans px-1.5 py-0.5 rounded bg-surface-container-high text-on-surface-variant font-semibold border border-border-subtle">
                                            {formData.distributor}
                                        </span>
                                    </div>
                                    <p className="text-[11px] font-mono text-on-surface-variant/80 truncate">
                                        {formData.homologation_protocol || 'Sem protocolo'}
                                    </p>
                                </div>
                                <span className="text-xs font-semibold text-primary bg-primary/10 border border-primary/30 px-2.5 py-1 rounded-lg shrink-0">
                                    {formData.homologation_stage}
                                </span>
                            </article>

                            {/* Card Horizontal: Cronograma de Campo */}
                            <article className="bg-surface-container-low rounded-xl px-4 py-3.5 border border-border-subtle shadow-xs flex items-center justify-between gap-3 hover:border-border-glass transition-colors">
                                <div className="min-w-0">
                                    <div className="text-[11px] font-mono tracking-wider uppercase text-on-surface-variant mb-0.5">
                                        EXECUÇÃO & EQUIPE
                                    </div>
                                    <p className="text-xs font-medium text-on-surface truncate">
                                        {formData.field_team}
                                    </p>
                                </div>
                                <div className="text-right shrink-0 font-mono">
                                    <span className="text-[10px] text-on-surface-variant block">Previsão Entrega</span>
                                    <span className="text-xs font-semibold text-on-surface">
                                        {formData.expected_delivery || 'A definir'}
                                    </span>
                                </div>
                            </article>
                            </div>

                            {/* Card Fixo: Histórico / Diário de Engenharia & Obra (última posição em coluna única) */}
                            <article className="order-3 lg:order-none bg-surface-container-low rounded-xl p-4 border border-border-subtle shadow-xs flex flex-col gap-3 min-w-0">
                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <History className="size-3.5 text-primary shrink-0" />
                                        <span className="text-[11px] font-mono tracking-wider uppercase text-on-surface font-semibold">
                                            HISTÓRICO DA USINA
                                        </span>
                                        <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-surface-container-highest text-on-surface font-mono">
                                            {activities.length}
                                        </span>
                                    </div>
                                    <span className="text-[10px] text-on-surface-variant">
                                        Obra & Homologação
                                    </span>
                                </div>

                                <div className="flex gap-1.5">
                                    <Input
                                        id="newProjectLog"
                                        placeholder="Registrar ocorrência / avanço..."
                                        value={newLogNote}
                                        onChange={(e) => setNewLogNote(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault();
                                                handleAddLogNote();
                                            }
                                        }}
                                        disabled={isSubmittingLog}
                                        className="h-8 text-xs bg-surface-container-lowest"
                                        aria-label="Registrar ocorrência ou avanço da usina"
                                    />
                                    <Button
                                        type="button"
                                        variant="sunrise"
                                        size="sm"
                                        onClick={handleAddLogNote}
                                        disabled={!newLogNote.trim() || isSubmittingLog}
                                        className="h-8 px-2.5 text-xs gap-1 shrink-0"
                                        title="Salvar ocorrência no histórico"
                                    >
                                        <Send className="size-3" />
                                        <span>Salvar</span>
                                    </Button>
                                </div>

                                {activities.length === 0 ? (
                                    <div className="rounded-lg border border-dashed border-border-subtle bg-surface-container-lowest/60 px-3 py-5 text-center text-[11px] text-on-surface-variant/75">
                                        Nenhuma movimentação registrada ainda. Edições e ocorrências aparecerão aqui automaticamente.
                                    </div>
                                ) : (
                                    <div className="space-y-2.5 max-h-64 overflow-y-auto overscroll-contain pr-1">
                                        {activities.map((item) => (
                                            <div
                                                key={item.id}
                                                className="flex gap-2.5 bg-surface-container-lowest rounded-lg p-3 border border-border-subtle text-xs"
                                            >
                                                <div className="size-6 rounded-full bg-surface-container-high flex items-center justify-center shrink-0 mt-0.5 border border-border-subtle">
                                                    {renderActivityIcon(item.type)}
                                                </div>
                                                <div className="space-y-1 flex-1 min-w-0">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <span className="font-semibold text-on-surface text-[11px] truncate">
                                                            {item.author}
                                                        </span>
                                                        <span className="text-on-surface-variant text-[10px] font-mono shrink-0">
                                                            {formatActivityTimestamp(item)}
                                                        </span>
                                                    </div>
                                                    <p className="text-on-surface-variant text-[11px] leading-relaxed break-words whitespace-pre-line">
                                                        {item.description}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </article>
                        </aside>

                        {/* COLUNA DIREITA (7 cols): ABAS DE GESTÃO TÉCNICA */}
                        <div className="order-2 lg:order-none lg:col-span-7 flex flex-col gap-4 min-w-0">
                            <div
                                role="tablist"
                                aria-label="Seções de gestão da usina"
                                onKeyDown={handleTabListKeyDown}
                                className="bg-surface-container-low/80 p-1.5 rounded-xl border border-border-subtle shadow-inner flex items-center gap-1 overflow-x-auto text-xs font-medium"
                            >
                                <button
                                    ref={(el) => {
                                        tabRefs.current.visao_geral = el;
                                    }}
                                    id="project-tab-visao_geral"
                                    type="button"
                                    role="tab"
                                    aria-selected={activeTab === 'visao_geral'}
                                    tabIndex={activeTab === 'visao_geral' ? 0 : -1}
                                    onClick={() => setActiveTab('visao_geral')}
                                    className={`relative flex-1 min-w-max flex items-center justify-center gap-2 px-3 py-2 rounded-lg transition-all cursor-pointer shrink-0 whitespace-nowrap ${
                                        activeTab === 'visao_geral'
                                            ? 'bg-surface-container text-primary font-semibold border border-primary/30 shadow-xs after:content-[""] after:absolute after:inset-x-3 after:bottom-0 after:border-b-2 after:border-primary'
                                            : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container/60 border border-transparent'
                                    }`}
                                >
                                    <Building2 className="size-3.5 shrink-0" />
                                    <span>Visão Geral</span>
                                </button>

                                <button
                                    ref={(el) => {
                                        tabRefs.current.engenharia = el;
                                    }}
                                    id="project-tab-engenharia"
                                    type="button"
                                    role="tab"
                                    aria-selected={activeTab === 'engenharia'}
                                    tabIndex={activeTab === 'engenharia' ? 0 : -1}
                                    onClick={() => setActiveTab('engenharia')}
                                    className={`relative flex-1 min-w-max flex items-center justify-center gap-2 px-3 py-2 rounded-lg transition-all cursor-pointer shrink-0 whitespace-nowrap ${
                                        activeTab === 'engenharia'
                                            ? 'bg-surface-container text-primary font-semibold border border-primary/30 shadow-xs after:content-[""] after:absolute after:inset-x-3 after:bottom-0 after:border-b-2 after:border-primary'
                                            : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container/60 border border-transparent'
                                    }`}
                                >
                                    <ShieldCheck className="size-3.5 shrink-0" />
                                    <span>Engenharia & Homologação</span>
                                </button>

                                <button
                                    ref={(el) => {
                                        tabRefs.current.obra = el;
                                    }}
                                    id="project-tab-obra"
                                    type="button"
                                    role="tab"
                                    aria-selected={activeTab === 'obra'}
                                    tabIndex={activeTab === 'obra' ? 0 : -1}
                                    onClick={() => setActiveTab('obra')}
                                    className={`relative flex-1 min-w-max flex items-center justify-center gap-2 px-3 py-2 rounded-lg transition-all cursor-pointer shrink-0 whitespace-nowrap ${
                                        activeTab === 'obra'
                                            ? 'bg-surface-container text-primary font-semibold border border-primary/30 shadow-xs after:content-[""] after:absolute after:inset-x-3 after:bottom-0 after:border-b-2 after:border-primary'
                                            : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container/60 border border-transparent'
                                    }`}
                                >
                                    <Wrench className="size-3.5 shrink-0" />
                                    <span>Obra & Cronograma</span>
                                </button>

                                <button
                                    ref={(el) => {
                                        tabRefs.current.anexos = el;
                                    }}
                                    id="project-tab-anexos"
                                    type="button"
                                    role="tab"
                                    aria-selected={activeTab === 'anexos'}
                                    tabIndex={activeTab === 'anexos' ? 0 : -1}
                                    onClick={() => setActiveTab('anexos')}
                                    className={`relative flex-1 min-w-max flex items-center justify-center gap-2 px-3 py-2 rounded-lg transition-all cursor-pointer shrink-0 whitespace-nowrap ${
                                        activeTab === 'anexos'
                                            ? 'bg-surface-container text-primary font-semibold border border-primary/30 shadow-xs after:content-[""] after:absolute after:inset-x-3 after:bottom-0 after:border-b-2 after:border-primary'
                                            : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container/60 border border-transparent'
                                    }`}
                                >
                                    <Paperclip className="size-3.5 shrink-0" />
                                    <span>Anexos</span>
                                    <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-surface-container-highest text-on-surface font-mono">
                                        {attachments.length}
                                    </span>
                                </button>
                            </div>

                            {/* ABA 1: VISÃO GERAL */}
                            {activeTab === 'visao_geral' && (
                                <div role="tabpanel" aria-labelledby="project-tab-visao_geral" className="space-y-4">
                                    <section className="grid grid-cols-1 sm:grid-cols-2 items-stretch bg-surface-container-low rounded-xl border border-border-subtle shadow-xs overflow-hidden divide-y sm:divide-y-0 sm:divide-x divide-border-subtle">
                                        {/* Coluna Esquerda: Responsáveis & Sistema */}
                                        <div className="p-5 grid grid-rows-[auto_1fr_1fr_1fr_auto] gap-3.5 min-w-0">
                                            <div className="flex items-center pb-2.5 border-b border-border-subtle">
                                                <div className="flex items-center gap-2 text-primary font-semibold text-sm min-w-0">
                                                    <HardHat className="size-4 shrink-0" />
                                                    <h2>Responsáveis & Sistema</h2>
                                                </div>
                                            </div>

                                            <div className="min-w-0 text-xs">
                                                <Label className="block text-[10px] font-mono uppercase tracking-wider text-on-surface-variant mb-1">
                                                    Engenheiro Responsável
                                                </Label>
                                                {editingField === 'responsible_engineer_name' ? (
                                                    <div className="flex items-center gap-1 animate-in fade-in">
                                                        <Input
                                                            autoFocus
                                                            value={formData.responsible_engineer_name}
                                                            onChange={(e) =>
                                                                setFormData({
                                                                    ...formData,
                                                                    responsible_engineer_name: e.target.value,
                                                                })
                                                            }
                                                            onKeyDown={handleFieldKeyDown}
                                                            className="h-8 text-xs bg-surface-container-high"
                                                        />
                                                        <InlineFieldActions onSave={handleSaveEdits} onCancel={handleCancelEdits} compact />
                                                    </div>
                                                ) : (
                                                    <div
                                                        onDoubleClick={() => setEditingField('responsible_engineer_name')}
                                                        title="Duplo clique para editar o engenheiro responsável"
                                                        className="group cursor-pointer flex items-center justify-between gap-1 hover:bg-surface-container/60 rounded px-1.5 py-0.5 -mx-1.5 transition-colors"
                                                    >
                                                        <p className="font-semibold text-on-surface text-[15px] leading-snug truncate">
                                                            {formData.responsible_engineer_name || 'Não informado'}
                                                        </p>
                                                        <Pencil className="size-3 text-on-surface-variant/40 group-hover:text-primary transition-opacity opacity-0 group-hover:opacity-100 shrink-0" />
                                                    </div>
                                                )}
                                                <p className="text-[11px] text-on-surface-variant mt-0.5">
                                                    Responsável técnico pela ART e execução
                                                </p>
                                            </div>

                                            <div className="min-w-0 text-xs">
                                                <Label className="block text-[10px] font-mono uppercase tracking-wider text-on-surface-variant mb-1">
                                                    Inversor Especificado
                                                </Label>
                                                {editingField === 'inverter_spec' ? (
                                                    <div className="flex items-center gap-1 animate-in fade-in">
                                                        <Input
                                                            autoFocus
                                                            value={formData.inverter_spec}
                                                            onChange={(e) =>
                                                                setFormData({ ...formData, inverter_spec: e.target.value })
                                                            }
                                                            onKeyDown={handleFieldKeyDown}
                                                            className="h-8 text-xs bg-surface-container-high"
                                                        />
                                                        <InlineFieldActions onSave={handleSaveEdits} onCancel={handleCancelEdits} compact />
                                                    </div>
                                                ) : (
                                                    <div
                                                        onDoubleClick={() => setEditingField('inverter_spec')}
                                                        title="Duplo clique para editar o inversor"
                                                        className="group cursor-pointer flex items-center justify-between gap-1 hover:bg-surface-container/60 rounded px-1.5 py-0.5 -mx-1.5 transition-colors min-h-6"
                                                    >
                                                        <span className={`font-medium truncate ${formData.inverter_spec ? 'text-on-surface' : 'text-on-surface-variant/60 italic'}`}>
                                                            {formData.inverter_spec || 'Não especificado'}
                                                        </span>
                                                        <Pencil className="size-3 text-on-surface-variant/40 group-hover:text-primary transition-opacity opacity-0 group-hover:opacity-100 shrink-0" />
                                                    </div>
                                                )}
                                            </div>

                                            <div className="min-w-0 text-xs">
                                                <Label className="block text-[10px] font-mono uppercase tracking-wider text-on-surface-variant mb-1">
                                                    Arranjo de Módulos
                                                </Label>
                                                {editingField === 'module_spec' ? (
                                                    <div className="flex items-center gap-1 animate-in fade-in">
                                                        <Input
                                                            autoFocus
                                                            value={formData.module_spec}
                                                            onChange={(e) =>
                                                                setFormData({ ...formData, module_spec: e.target.value })
                                                            }
                                                            onKeyDown={handleFieldKeyDown}
                                                            className="h-8 text-xs bg-surface-container-high"
                                                        />
                                                        <InlineFieldActions onSave={handleSaveEdits} onCancel={handleCancelEdits} compact />
                                                    </div>
                                                ) : (
                                                    <div
                                                        onDoubleClick={() => setEditingField('module_spec')}
                                                        title="Duplo clique para editar os módulos"
                                                        className="group cursor-pointer flex items-center justify-between gap-1 hover:bg-surface-container/60 rounded px-1.5 py-0.5 -mx-1.5 transition-colors min-h-6"
                                                    >
                                                        <span className={`truncate ${formData.module_spec ? 'text-on-surface/85' : 'text-on-surface-variant/60 italic'}`}>
                                                            {formData.module_spec
                                                                ? `~${estimatedModulesCount}x ${formData.module_spec}`
                                                                : 'Não especificado'}
                                                        </span>
                                                        <Pencil className="size-3 text-on-surface-variant/40 group-hover:text-primary transition-opacity opacity-0 group-hover:opacity-100 shrink-0" />
                                                    </div>
                                                )}
                                            </div>

                                            <div className="pt-2.5 border-t border-border-subtle flex items-center justify-between gap-2 text-[11px]">
                                                <span className="text-on-surface-variant shrink-0">Equipe de Campo:</span>
                                                <span className="text-on-surface font-medium bg-surface-container px-2 py-0.5 rounded border border-border-subtle truncate">
                                                    {formData.field_team || 'Não definida'}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Coluna Direita: Local & Conexão */}
                                        <div className="p-5 grid grid-rows-[auto_1fr_1fr_1fr_auto] gap-3.5 min-w-0">
                                            <div className="flex items-center pb-2.5 border-b border-border-subtle">
                                                <div className="flex items-center gap-2 text-on-surface font-semibold text-sm min-w-0">
                                                    <MapPin className="size-4 text-primary shrink-0" />
                                                    <h2>Local & Conexão</h2>
                                                </div>
                                            </div>

                                            <div className="min-w-0 text-xs">
                                                <Label className="block text-[10px] font-mono uppercase tracking-wider text-on-surface-variant mb-1">
                                                    Município e Estado
                                                </Label>
                                                {editingField === 'city_state' ? (
                                                    <div className="flex items-center gap-1.5 animate-in fade-in">
                                                        <div className="grid grid-cols-3 gap-2 flex-1">
                                                            <div className="col-span-2">
                                                                <Input
                                                                    autoFocus
                                                                    value={formData.city}
                                                                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                                                                    onKeyDown={handleFieldKeyDown}
                                                                    placeholder="Cidade"
                                                                    className="h-8 text-xs bg-surface-container-high"
                                                                />
                                                            </div>
                                                            <div>
                                                                <Input
                                                                    value={formData.state}
                                                                    onChange={(e) =>
                                                                        setFormData({ ...formData, state: e.target.value.toUpperCase() })
                                                                    }
                                                                    onKeyDown={handleFieldKeyDown}
                                                                    placeholder="UF"
                                                                    maxLength={2}
                                                                    className="h-8 text-xs bg-surface-container-high text-center font-bold"
                                                                />
                                                            </div>
                                                        </div>
                                                        <InlineFieldActions onSave={handleSaveEdits} onCancel={handleCancelEdits} compact />
                                                    </div>
                                                ) : (
                                                    <div
                                                        onDoubleClick={() => setEditingField('city_state')}
                                                        title="Duplo clique para editar município e estado"
                                                        className="group cursor-pointer flex items-center justify-between gap-1 hover:bg-surface-container/60 rounded px-1.5 py-0.5 -mx-1.5 transition-colors"
                                                    >
                                                        <p className="font-semibold text-on-surface text-[15px] leading-snug truncate">
                                                            {formData.city} — {formData.state}
                                                        </p>
                                                        <Pencil className="size-3 text-on-surface-variant/40 group-hover:text-primary transition-opacity opacity-0 group-hover:opacity-100 shrink-0" />
                                                    </div>
                                                )}
                                                <p className="text-[11px] text-on-surface-variant mt-0.5 truncate" title={formData.address}>
                                                    {formData.address}
                                                </p>
                                            </div>

                                            <div className="min-w-0 text-xs">
                                                <Label className="block text-[10px] font-mono uppercase tracking-wider text-on-surface-variant mb-1">
                                                    Tipo de Estrutura / Instalação
                                                </Label>
                                                {editingField === 'installation_type' ? (
                                                    <div className="flex items-center gap-1 animate-in fade-in">
                                                        <select
                                                            autoFocus
                                                            value={formData.installation_type}
                                                            onChange={(e) =>
                                                                setFormData({
                                                                    ...formData,
                                                                    installation_type: e.target.value as ProjectFormData['installation_type'],
                                                                })
                                                            }
                                                            onKeyDown={handleFieldKeyDown}
                                                            className="h-8 w-full text-xs bg-surface-container-high border border-border-subtle rounded-md px-2 text-on-surface"
                                                        >
                                                            <option value="">Selecione...</option>
                                                            {installationTypeOptions.map((typeOpt) => (
                                                                <option key={typeOpt} value={typeOpt}>
                                                                    {typeOpt}
                                                                </option>
                                                            ))}
                                                        </select>
                                                        <InlineFieldActions onSave={handleSaveEdits} onCancel={handleCancelEdits} compact />
                                                    </div>
                                                ) : (
                                                    <div
                                                        onDoubleClick={() => setEditingField('installation_type')}
                                                        title="Duplo clique para editar o tipo de estrutura"
                                                        className="group cursor-pointer flex items-center justify-between gap-1 hover:bg-surface-container/60 rounded px-1.5 py-0.5 -mx-1.5 transition-colors min-h-6"
                                                    >
                                                        <span className="inline-flex items-center px-2 py-0.5 rounded bg-surface-container-high text-on-surface font-medium border border-border-subtle text-xs">
                                                            {formData.installation_type || 'Não definido'}
                                                        </span>
                                                        <Pencil className="size-3 text-on-surface-variant/40 group-hover:text-primary transition-opacity opacity-0 group-hover:opacity-100 shrink-0" />
                                                    </div>
                                                )}
                                            </div>

                                            <div className="min-w-0 text-xs">
                                                <span className="block text-[10px] font-mono uppercase tracking-wider text-on-surface-variant mb-1">
                                                    Área de Implantação & Geração
                                                </span>
                                                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 min-h-6">
                                                    <span className="font-mono text-xs sm:text-sm font-bold text-on-surface">
                                                        ~{estimatedAreaSqm} m²{' '}
                                                        <span className="font-normal text-on-surface-variant">útil</span>
                                                    </span>
                                                    <span className="text-[11px] font-mono text-on-surface-variant truncate">
                                                        • ~{estimatedMonthlyGeneration.toLocaleString('pt-BR')} kWh/mês
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="pt-2.5 border-t border-border-subtle flex items-center justify-between gap-2 text-[11px]">
                                                <span className="text-on-surface-variant shrink-0">Unidade Consumidora:</span>
                                                <button
                                                    type="button"
                                                    onClick={() => setActiveTab('engenharia')}
                                                    className="font-mono text-[11px] text-on-surface/85 hover:text-primary bg-surface-container px-2 py-0.5 rounded border border-border-subtle hover:border-primary/40 transition-colors truncate cursor-pointer"
                                                >
                                                    {formData.consumer_unit_code || 'Pendente'}
                                                </button>
                                            </div>
                                        </div>
                                    </section>

                                    {/* Notas Técnicas & Memorial da Obra */}
                                    <article className="bg-surface-container-low rounded-xl p-5 border border-border-subtle shadow-xs">
                                        <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-border-subtle">
                                            <div className="flex items-center gap-2 text-on-surface font-semibold text-sm min-w-0">
                                                <FileText className="size-4 text-primary shrink-0" />
                                                <h2>Notas Técnicas & Diretrizes de Canteiro</h2>
                                            </div>
                                            {editingField !== 'notes' && (
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => setEditingField('notes')}
                                                    className="h-7 px-2 text-xs text-on-surface-variant hover:text-primary gap-1 shrink-0"
                                                >
                                                    <Pencil className="size-3" />
                                                    <span>Editar</span>
                                                </Button>
                                            )}
                                        </div>

                                        {editingField === 'notes' ? (
                                            <div className="space-y-2.5 animate-in fade-in">
                                                <RichTextEditor
                                                    autoFocus
                                                    value={formData.notes}
                                                    onChange={(html) => setFormData({ ...formData, notes: html })}
                                                    onSubmitShortcut={handleSaveEdits}
                                                    onCancelShortcut={handleCancelEdits}
                                                    ariaLabel="Notas técnicas e diretrizes de canteiro"
                                                    placeholder="Escreva diretrizes técnicas, observações do canteiro ou digite '1. ' / '- ' para listas automáticas..."
                                                />
                                                <div className="flex flex-wrap items-center justify-between gap-2">
                                                    <span className="text-[10px] text-on-surface-variant">
                                                        Dica: digite <code className="font-mono text-on-surface/80">1. </code> ou <code className="font-mono text-on-surface/80">- </code> para listas automáticas • Ctrl+Enter salva • Esc cancela
                                                    </span>
                                                    <div className="flex items-center gap-1.5">
                                                        <Button type="button" size="sm" variant="ghost" className="h-7 text-xs px-2" onClick={handleCancelEdits}>
                                                            Cancelar
                                                        </Button>
                                                        <Button type="button" size="sm" variant="sunrise" className="h-7 text-xs px-3 font-semibold gap-1" onClick={handleSaveEdits}>
                                                            <Check className="size-3" />
                                                            <span>Salvar Nota</span>
                                                        </Button>
                                                    </div>
                                                </div>
                                            </div>
                                        ) : (
                                            <div
                                                onDoubleClick={() => setEditingField('notes')}
                                                title="Duplo clique para editar as diretrizes técnicas"
                                                className="group cursor-pointer bg-surface-container-lowest p-4 rounded-lg border border-border-subtle hover:bg-surface-container/60 transition-colors relative"
                                            >
                                                {!isRichTextEmpty(formData.notes) ? (
                                                    <div
                                                        className={`${RICH_TEXT_PROSE_CLASSES} pr-5`}
                                                        dangerouslySetInnerHTML={{
                                                            __html: sanitizeRichTextHtml(formData.notes),
                                                        }}
                                                    />
                                                ) : (
                                                    <p className="text-xs sm:text-sm text-on-surface-variant/60 italic pr-5">
                                                        Nenhuma diretriz técnica registrada. Clique em Editar ou dê um duplo clique para adicionar.
                                                    </p>
                                                )}
                                                <span className="opacity-0 group-hover:opacity-100 transition-opacity absolute top-3 right-3 p-1 text-on-surface-variant hover:text-primary">
                                                    <Pencil className="size-3" />
                                                </span>
                                            </div>
                                        )}
                                    </article>
                                </div>
                            )}

                            {/* ABA 2: ENGENHARIA & HOMOLOGAÇÃO */}
                            {activeTab === 'engenharia' && (
                                <div role="tabpanel" aria-labelledby="project-tab-engenharia" className="space-y-4">
                                    <article className="bg-surface-container-low rounded-xl p-5 border border-border-subtle space-y-4 shadow-xs">
                                        <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
                                            <div className="flex items-center gap-2 text-on-surface font-semibold text-sm">
                                                <ShieldCheck className="size-4 text-primary shrink-0" />
                                                <h2>Governança de Homologação & Grid</h2>
                                            </div>
                                            <span className="text-[11px] text-on-surface-variant font-mono">
                                                Duplo clique para editar
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                                            {/* Distribuidora */}
                                            <div className="bg-surface-container-lowest p-3.5 rounded-lg border border-border-subtle min-w-0">
                                                <Label className="text-on-surface-variant text-[10px] font-mono uppercase tracking-wider block mb-1.5">
                                                    Concessionária / Distribuidora
                                                </Label>
                                                {editingField === 'distributor' ? (
                                                    <div className="flex items-center gap-1 animate-in fade-in mt-1">
                                                        <Input
                                                            autoFocus
                                                            list="project-distributors-list"
                                                            value={formData.distributor}
                                                            onChange={(e) => setFormData({ ...formData, distributor: e.target.value })}
                                                            onKeyDown={handleFieldKeyDown}
                                                            className="h-8 text-xs bg-surface-container-high"
                                                        />
                                                        <datalist id="project-distributors-list">
                                                            {settings.distributors.map((dist) => (
                                                                <option key={dist} value={dist} />
                                                            ))}
                                                        </datalist>
                                                        <InlineFieldActions onSave={handleSaveEdits} onCancel={handleCancelEdits} compact />
                                                    </div>
                                                ) : (
                                                    <div
                                                        onDoubleClick={() => setEditingField('distributor')}
                                                        className="group cursor-pointer flex items-center justify-between gap-1 hover:bg-surface-container/60 rounded p-1 -m-1 transition-colors mt-1"
                                                    >
                                                        <span className={`font-semibold text-sm truncate ${formData.distributor ? 'text-on-surface' : 'text-on-surface-variant/60 italic font-normal'}`}>
                                                            {formData.distributor || 'Não informada'}
                                                        </span>
                                                        <Pencil className="size-3 text-on-surface-variant/40 group-hover:text-primary transition-opacity opacity-0 group-hover:opacity-100 shrink-0" />
                                                    </div>
                                                )}
                                            </div>

                                            {/* Protocolo */}
                                            <div className="bg-surface-container-lowest p-3.5 rounded-lg border border-border-subtle min-w-0">
                                                <Label className="text-on-surface-variant text-[10px] font-mono uppercase tracking-wider block mb-1.5">
                                                    Protocolo de Acesso
                                                </Label>
                                                {editingField === 'homologation_protocol' ? (
                                                    <div className="flex items-center gap-1 animate-in fade-in mt-1">
                                                        <Input
                                                            autoFocus
                                                            value={formData.homologation_protocol}
                                                            onChange={(e) =>
                                                                setFormData({ ...formData, homologation_protocol: e.target.value })
                                                            }
                                                            onKeyDown={handleFieldKeyDown}
                                                            className="h-8 text-xs font-mono bg-surface-container-high"
                                                        />
                                                        <InlineFieldActions onSave={handleSaveEdits} onCancel={handleCancelEdits} compact />
                                                    </div>
                                                ) : (
                                                    <div
                                                        onDoubleClick={() => setEditingField('homologation_protocol')}
                                                        className="group cursor-pointer flex items-center justify-between gap-1 hover:bg-surface-container/60 rounded p-1 -m-1 transition-colors mt-1"
                                                    >
                                                        <span className={`font-mono font-semibold text-sm truncate ${formData.homologation_protocol ? 'text-on-surface' : 'text-on-surface-variant/60 italic font-sans font-normal'}`}>
                                                            {formData.homologation_protocol || 'Pendente'}
                                                        </span>
                                                        <Pencil className="size-3 text-on-surface-variant/40 group-hover:text-primary transition-opacity opacity-0 group-hover:opacity-100 shrink-0" />
                                                    </div>
                                                )}
                                            </div>

                                            {/* Número da UC */}
                                            <div className="bg-surface-container-lowest p-3.5 rounded-lg border border-border-subtle min-w-0">
                                                <Label className="text-on-surface-variant text-[10px] font-mono uppercase tracking-wider block mb-1.5">
                                                    Unidade Consumidora (UC)
                                                </Label>
                                                {editingField === 'consumer_unit_code' ? (
                                                    <div className="flex items-center gap-1 animate-in fade-in mt-1">
                                                        <Input
                                                            autoFocus
                                                            value={formData.consumer_unit_code}
                                                            onChange={(e) =>
                                                                setFormData({ ...formData, consumer_unit_code: e.target.value })
                                                            }
                                                            onKeyDown={handleFieldKeyDown}
                                                            className="h-8 text-xs font-mono bg-surface-container-high"
                                                        />
                                                        <InlineFieldActions onSave={handleSaveEdits} onCancel={handleCancelEdits} compact />
                                                    </div>
                                                ) : (
                                                    <div
                                                        onDoubleClick={() => setEditingField('consumer_unit_code')}
                                                        className="group cursor-pointer flex items-center justify-between gap-1 hover:bg-surface-container/60 rounded p-1 -m-1 transition-colors mt-1"
                                                    >
                                                        <span className="font-mono font-semibold text-on-surface text-sm truncate">
                                                            {formData.consumer_unit_code || 'Pendente'}
                                                        </span>
                                                        <Pencil className="size-3 text-on-surface-variant/40 group-hover:text-primary transition-opacity opacity-0 group-hover:opacity-100 shrink-0" />
                                                    </div>
                                                )}
                                            </div>

                                            {/* Etapa da Homologação */}
                                            <div className="bg-surface-container-lowest p-3.5 rounded-lg border border-border-subtle min-w-0">
                                                <Label className="text-on-surface-variant text-[10px] font-mono uppercase tracking-wider block mb-1.5">
                                                    Etapa na Distribuidora
                                                </Label>
                                                <select
                                                    value={formData.homologation_stage}
                                                    onChange={(e) => {
                                                        const nextStage = e.target.value as ProjectFormData['homologation_stage'];
                                                        setFormData({ ...formData, homologation_stage: nextStage });
                                                        persistProject({ homologation_stage: nextStage });
                                                    }}
                                                    className="h-8 w-full text-xs bg-surface-container-high border border-border-subtle rounded-md px-2 text-on-surface mt-0.5"
                                                >
                                                    {homologationOptions.map((stage) => (
                                                        <option key={stage} value={stage}>
                                                            {stage}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>
                                    </article>

                                    {/* Checklist de Marcos Técnicos */}
                                    <article className="bg-surface-container-low rounded-xl p-5 border border-border-subtle space-y-3 shadow-xs">
                                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-border-subtle">
                                            <div className="flex items-center gap-2 text-on-surface font-semibold text-sm">
                                                <FileCheck2 className="size-4 text-primary shrink-0" />
                                                <h2>Checklist de Marcos Técnicos</h2>
                                            </div>
                                            <div className="flex items-center gap-2.5">
                                                <span className="text-xs font-mono text-on-surface-variant">
                                                    {completedMilestones}/{checklist.length} concluídos ({computedProgress}%)
                                                </span>
                                                {settings.default_checklist.length > 0 && (
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => {
                                                            if (checklist.length === 0) {
                                                                handleApplyDefaultMilestones();
                                                            } else {
                                                                setConfirmRestoreDefaults(true);
                                                            }
                                                        }}
                                                        title="Restaurar os marcos padrão configurados na engrenagem"
                                                        className="h-7 px-2 text-[11px] text-on-surface-variant hover:text-primary gap-1"
                                                    >
                                                        <RotateCcw className="size-3" />
                                                        <span>Restaurar padrão</span>
                                                    </Button>
                                                )}
                                            </div>
                                        </div>

                                        {/* Adicionar marco personalizado neste projeto */}
                                        <div className="flex flex-col sm:flex-row gap-1.5">
                                            <Input
                                                value={newMilestoneTitle}
                                                onChange={(e) => setNewMilestoneTitle(e.target.value)}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') {
                                                        e.preventDefault();
                                                        handleAddMilestone();
                                                    }
                                                }}
                                                placeholder="Adicionar marco técnico nesta usina..."
                                                className="flex-1 h-8 text-xs bg-surface-container-lowest"
                                                aria-label="Título do novo marco técnico"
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
                                                placeholder="Etapa (opcional)"
                                                className="sm:w-32 h-8 text-xs bg-surface-container-lowest"
                                                aria-label="Etapa do novo marco técnico"
                                            />
                                            <Button
                                                type="button"
                                                variant="glass"
                                                size="sm"
                                                onClick={handleAddMilestone}
                                                disabled={!newMilestoneTitle.trim()}
                                                className="h-8 px-2.5 text-xs gap-1 shrink-0"
                                            >
                                                <Plus className="size-3.5" />
                                                <span>Adicionar</span>
                                            </Button>
                                        </div>

                                        {checklist.length === 0 ? (
                                            <div className="rounded-lg border border-dashed border-border-subtle bg-surface-container-lowest/60 px-4 py-5 text-center space-y-2">
                                                <p className="text-xs text-on-surface-variant/80">
                                                    Nenhum marco técnico cadastrado nesta usina.
                                                </p>
                                                {settings.default_checklist.length > 0 && (
                                                    <Button
                                                        type="button"
                                                        variant="glass"
                                                        size="sm"
                                                        onClick={handleApplyDefaultMilestones}
                                                        className="h-7 px-3 text-[11px] gap-1"
                                                    >
                                                        <Plus className="size-3" />
                                                        <span>Carregar marcos padrão ({settings.default_checklist.length})</span>
                                                    </Button>
                                                )}
                                            </div>
                                        ) : (
                                            <div className="space-y-2">
                                                {checklist.map((item) => (
                                                    <div
                                                        key={item.id}
                                                        className={`w-full flex items-center justify-between gap-2 p-2.5 rounded-lg border transition-colors ${
                                                            item.done
                                                                ? 'bg-surface-container-lowest border-primary/30 text-on-surface'
                                                                : 'bg-surface-container-lowest/60 border-border-subtle text-on-surface-variant hover:text-on-surface hover:border-border-glass'
                                                        }`}
                                                    >
                                                        <button
                                                            type="button"
                                                            onClick={() => handleToggleMilestone(item.id)}
                                                            className="flex-1 text-left flex items-center gap-3 min-w-0 cursor-pointer"
                                                        >
                                                            <span
                                                                className={`size-4 rounded flex items-center justify-center border shrink-0 transition-colors ${
                                                                    item.done
                                                                        ? 'bg-primary border-primary text-primary-foreground'
                                                                        : 'border-border-glass bg-surface-container'
                                                                }`}
                                                            >
                                                                {item.done && <Check className="size-3" />}
                                                            </span>
                                                            <span className={`text-xs ${item.done ? 'font-medium' : ''}`}>
                                                                {item.title}
                                                            </span>
                                                        </button>
                                                        <div className="flex items-center gap-1.5 shrink-0">
                                                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-surface-container-high text-on-surface-variant border border-border-subtle">
                                                                {item.stage}
                                                            </span>
                                                            <button
                                                                type="button"
                                                                onClick={() => setMilestoneToDelete(item)}
                                                                title="Remover marco desta usina"
                                                                aria-label={`Remover marco ${item.title}`}
                                                                className="p-1 rounded text-on-surface-variant/50 hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                                                            >
                                                                <Trash2 className="size-3.5" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </article>
                                </div>
                            )}

                            {/* ABA 3: OBRA & CRONOGRAMA */}
                            {activeTab === 'obra' && (
                                <div role="tabpanel" aria-labelledby="project-tab-obra" className="space-y-4">
                                    <article className="bg-surface-container-low rounded-xl p-5 border border-border-subtle space-y-4 shadow-xs">
                                        <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
                                            <div className="flex items-center gap-2 text-on-surface font-semibold text-sm">
                                                <Calendar className="size-4 text-primary shrink-0" />
                                                <h2>Cronograma & Equipe de Canteiro</h2>
                                            </div>
                                            <span className="text-[11px] font-mono text-on-surface-variant">
                                                Duplo clique para editar
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                                            <div className="bg-surface-container-lowest p-3.5 rounded-lg border border-border-subtle">
                                                <Label className="text-on-surface-variant text-[10px] font-mono uppercase tracking-wider block mb-1.5">
                                                    Início Previsto
                                                </Label>
                                                <Input
                                                    type="date"
                                                    value={formData.scheduled_start}
                                                    onChange={(e) => {
                                                        const val = e.target.value;
                                                        setFormData({ ...formData, scheduled_start: val });
                                                        persistProject({ scheduled_start: val });
                                                    }}
                                                    className="h-8 text-xs font-mono bg-surface-container-high"
                                                />
                                            </div>

                                            <div className="bg-surface-container-lowest p-3.5 rounded-lg border border-border-subtle">
                                                <Label className="text-on-surface-variant text-[10px] font-mono uppercase tracking-wider block mb-1.5">
                                                    Previsão de Entrega
                                                </Label>
                                                <Input
                                                    type="date"
                                                    value={formData.expected_delivery}
                                                    onChange={(e) => {
                                                        const val = e.target.value;
                                                        setFormData({ ...formData, expected_delivery: val });
                                                        persistProject({ expected_delivery: val });
                                                    }}
                                                    className="h-8 text-xs font-mono bg-surface-container-high"
                                                />
                                            </div>

                                            <div className="bg-surface-container-lowest p-3.5 rounded-lg border border-border-subtle min-w-0">
                                                <Label className="text-on-surface-variant text-[10px] font-mono uppercase tracking-wider block mb-1.5">
                                                    Equipe Alocada
                                                </Label>
                                                {editingField === 'field_team' ? (
                                                    <div className="flex items-center gap-1 animate-in fade-in">
                                                        <Input
                                                            autoFocus
                                                            list="project-field-teams-list"
                                                            value={formData.field_team}
                                                            onChange={(e) => setFormData({ ...formData, field_team: e.target.value })}
                                                            onKeyDown={handleFieldKeyDown}
                                                            className="h-8 text-xs bg-surface-container-high"
                                                        />
                                                        <datalist id="project-field-teams-list">
                                                            {settings.field_teams.map((team) => (
                                                                <option key={team} value={team} />
                                                            ))}
                                                        </datalist>
                                                        <InlineFieldActions onSave={handleSaveEdits} onCancel={handleCancelEdits} compact />
                                                    </div>
                                                ) : (
                                                    <div
                                                        onDoubleClick={() => setEditingField('field_team')}
                                                        className="group cursor-pointer flex items-center justify-between gap-1 hover:bg-surface-container/60 rounded p-1 -m-1 transition-colors mt-1"
                                                    >
                                                        <span className={`font-medium text-xs truncate ${formData.field_team ? 'text-on-surface' : 'text-on-surface-variant/60 italic'}`}>
                                                            {formData.field_team || 'Não definida'}
                                                        </span>
                                                        <Pencil className="size-3 text-on-surface-variant/40 group-hover:text-primary transition-opacity opacity-0 group-hover:opacity-100 shrink-0" />
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </article>

                                    {/* Alteração de Status Operacional */}
                                    <article className="bg-surface-container-low rounded-xl p-5 border border-border-subtle space-y-3 shadow-xs">
                                        <div className="flex items-center gap-2 text-on-surface font-semibold text-sm pb-2 border-b border-border-subtle">
                                            <Clock className="size-4 text-primary shrink-0" />
                                            <h2>Etapa Operacional no Kanban</h2>
                                        </div>
                                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                            {macroStatuses.map((status) => (
                                                <button
                                                    key={status}
                                                    type="button"
                                                    onClick={() => onStatusChange?.(project.id, status)}
                                                    className={`px-3 py-2.5 rounded-lg text-xs font-medium transition-all text-left border cursor-pointer ${
                                                        project.status === status
                                                            ? 'bg-primary/15 border-primary text-primary font-semibold'
                                                            : 'bg-surface-container-lowest border-border-subtle text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                                                    }`}
                                                >
                                                    {status}
                                                </button>
                                            ))}
                                        </div>
                                    </article>
                                </div>
                            )}

                            {/* ABA 4: ANEXOS & DOCUMENTOS DA USINA */}
                            {activeTab === 'anexos' && (
                                <div role="tabpanel" aria-labelledby="project-tab-anexos" className="space-y-4">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                        <div>
                                            <h4 className="text-xs font-semibold text-on-surface">
                                                Documentos, ART, Projetos & Fotos de Obra
                                            </h4>
                                            <p className="text-[11px] text-on-surface-variant">
                                                Diagramas unifilares, parecer de acesso, RDOs, notas fiscais ou fotos em qualquer formato.
                                            </p>
                                        </div>
                                        <Button
                                            type="button"
                                            variant="sunrise"
                                            size="sm"
                                            onClick={() => fileInputRef.current?.click()}
                                            className="h-8 text-xs gap-1.5 shadow-sm shrink-0"
                                        >
                                            <Upload className="size-3.5" />
                                            <span>Anexar Arquivo</span>
                                        </Button>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                                        <span className="text-on-surface-variant mr-1">Categoria:</span>
                                        <button
                                            type="button"
                                            onClick={() => setSelectedCategory('auto')}
                                            className={`px-2.5 py-1 rounded-md border transition-colors cursor-pointer ${
                                                selectedCategory === 'auto'
                                                    ? 'bg-primary/15 text-primary border-primary/40 font-semibold'
                                                    : 'bg-surface-container-low text-on-surface-variant border-border-subtle hover:text-on-surface'
                                            }`}
                                        >
                                            Automático
                                        </button>
                                        {settings.attachment_categories.map((category) => (
                                            <button
                                                key={category}
                                                type="button"
                                                onClick={() => setSelectedCategory(category)}
                                                className={`px-2.5 py-1 rounded-md border transition-colors cursor-pointer ${
                                                    selectedCategory === category
                                                        ? 'bg-primary/15 text-primary border-primary/40 font-semibold'
                                                        : 'bg-surface-container-low text-on-surface-variant border-border-subtle hover:text-on-surface'
                                                }`}
                                            >
                                                {category}
                                            </button>
                                        ))}
                                    </div>

                                    <div
                                        role="button"
                                        tabIndex={0}
                                        onClick={() => fileInputRef.current?.click()}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' || e.key === ' ') {
                                                e.preventDefault();
                                                fileInputRef.current?.click();
                                            }
                                        }}
                                        onDragOver={(e) => {
                                            e.preventDefault();
                                            setIsDraggingFiles(true);
                                        }}
                                        onDragLeave={(e) => {
                                            e.preventDefault();
                                            setIsDraggingFiles(false);
                                        }}
                                        onDrop={handleDropFiles}
                                        className={`rounded-xl p-5 border border-dashed transition-all cursor-pointer text-center flex flex-col items-center justify-center gap-2 ${
                                            isDraggingFiles
                                                ? 'border-primary bg-primary/10 shadow-xs'
                                                : 'border-border-glass/70 bg-surface-container-low/70 hover:border-primary/50 hover:bg-surface-container-low'
                                        }`}
                                    >
                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            multiple
                                            onChange={handleFileInputChange}
                                            className="hidden"
                                            aria-label="Selecionar arquivos da usina para anexar"
                                        />
                                        <div className="size-10 rounded-full bg-surface-container-high border border-border-subtle flex items-center justify-center text-primary">
                                            <Upload className="size-4" />
                                        </div>
                                        <div className="space-y-0.5">
                                            <p className="text-xs font-semibold text-on-surface">
                                                Clique para selecionar ou arraste os documentos aqui
                                            </p>
                                            <p className="text-[11px] text-on-surface-variant">
                                                Aceita qualquer formato: PDFs, DWG, fotos de vistoria/obra, planilhas e documentos técnicos.
                                            </p>
                                        </div>
                                    </div>

                                    {attachments.length === 0 ? (
                                        <div className="bg-surface-container-low/60 rounded-xl p-6 border border-border-subtle text-center space-y-1.5">
                                            <Paperclip className="size-5 text-on-surface-variant/60 mx-auto" />
                                            <p className="text-xs font-medium text-on-surface-variant">
                                                Nenhum documento anexado a esta usina
                                            </p>
                                            <p className="text-[11px] text-on-surface-variant/75">
                                                Adicione ART, memorial descritivo, parecer da distribuidora ou fotos de campo.
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="space-y-2.5">
                                            {attachments.map((item) => {
                                                const isImage = item.type.startsWith('image/');
                                                const isPdf =
                                                    item.type === 'application/pdf' ||
                                                    item.name.toLowerCase().endsWith('.pdf');
                                                const canPreview = Boolean(item.url && (isImage || isPdf));

                                                return (
                                                    <div
                                                        key={item.id}
                                                        className="bg-surface-container-low rounded-xl p-3.5 border border-border-subtle hover:border-border-glass transition-colors flex items-center justify-between gap-3"
                                                    >
                                                        <div className="flex items-center gap-3 min-w-0 flex-1">
                                                            {isImage && item.url ? (
                                                                <img
                                                                    src={item.url}
                                                                    alt={item.name}
                                                                    className="size-10 rounded-lg object-cover border border-border-subtle shrink-0 bg-surface-container-lowest"
                                                                />
                                                            ) : (
                                                                <div className="size-10 rounded-lg bg-surface-container-lowest border border-border-subtle flex items-center justify-center shrink-0">
                                                                    {renderAttachmentIcon(item)}
                                                                </div>
                                                            )}

                                                            <div className="min-w-0 flex-1 space-y-1">
                                                                <p className="text-xs font-semibold text-on-surface truncate" title={item.name}>
                                                                    {item.name}
                                                                </p>
                                                                <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-on-surface-variant">
                                                                    <span className="font-mono px-1.5 py-0.2 rounded bg-surface-container-high text-on-surface border border-border-subtle">
                                                                        {getAttachmentExtension(item.name)}
                                                                    </span>
                                                                    <span className="font-mono">{formatFileSize(item.size)}</span>
                                                                    <span className="text-border-glass">•</span>
                                                                    <span className="px-1.5 py-0.2 rounded bg-surface-container-high text-on-surface-variant border border-border-subtle font-medium">
                                                                        {item.category}
                                                                    </span>
                                                                    <span className="text-border-glass">•</span>
                                                                    <span className="font-mono">{item.uploaded_at}</span>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div className="flex items-center gap-1 shrink-0">
                                                            {canPreview && (
                                                                <Button
                                                                    type="button"
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={() => setPreviewAttachment(item)}
                                                                    className="h-8 w-8 p-0 text-on-surface-variant hover:text-primary"
                                                                    title="Visualizar arquivo"
                                                                    aria-label={`Visualizar ${item.name}`}
                                                                >
                                                                    <Eye className="size-3.5" />
                                                                </Button>
                                                            )}
                                                            {item.url && (
                                                                <a
                                                                    href={item.url}
                                                                    download={item.name}
                                                                    className="inline-flex items-center justify-center h-8 w-8 rounded-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors"
                                                                    title="Baixar arquivo"
                                                                    aria-label={`Baixar ${item.name}`}
                                                                >
                                                                    <Download className="size-3.5" />
                                                                </a>
                                                            )}
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="sm"
                                                                onClick={() => handleRemoveAttachment(item.id)}
                                                                className="h-8 w-8 p-0 text-on-surface-variant hover:text-destructive"
                                                                title="Remover anexo"
                                                                aria-label={`Remover ${item.name}`}
                                                            >
                                                                <Trash2 className="size-3.5" />
                                                            </Button>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </main>

                {/* RODAPÉ FIXO */}
                <footer className="px-6 sm:px-7 py-3.5 border-t border-border-subtle bg-surface-container-lowest shrink-0 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs text-on-surface-variant w-full sm:w-auto justify-between sm:justify-start">
                        <span>
                            Marcos técnicos: <strong className="font-mono text-on-surface">{completedMilestones}/{checklist.length}</strong>
                        </span>
                        <span className="text-border-glass">•</span>
                        <span className="font-mono">{computedProgress}% concluído</span>
                    </div>

                    <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
                        <Button
                            type="button"
                            variant="glass"
                            size="sm"
                            onClick={() => setActiveTab('anexos')}
                            className="h-9 px-3.5 text-xs gap-1.5"
                        >
                            <Paperclip className="size-3.5" />
                            <span>Anexar Documento</span>
                        </Button>

                        {nextStatus && onStatusChange ? (
                            <Button
                                type="button"
                                variant="sunrise"
                                size="sm"
                                onClick={() => onStatusChange(project.id, nextStatus)}
                                className="flex-1 sm:flex-initial h-9 px-5 text-xs font-bold gap-2"
                            >
                                <span>Avançar para {nextStatus}</span>
                                <ArrowRight className="size-3.5" />
                            </Button>
                        ) : (
                            <Button
                                type="button"
                                variant="sunrise"
                                size="sm"
                                onClick={() => onOpenChange(false)}
                                className="h-9 px-5 text-xs font-bold"
                            >
                                Concluir Revisão
                            </Button>
                        )}
                    </div>
                </footer>
            </SheetContent>

            {/* Modal de Pré-visualização de Anexos */}
            <Dialog open={Boolean(previewAttachment)} onOpenChange={(isOpen) => !isOpen && setPreviewAttachment(null)}>
                <DialogContent className="sm:max-w-3xl bg-surface-container-lowest border border-border-glass text-on-surface">
                    <DialogHeader>
                        <DialogTitle className="text-sm font-semibold flex items-center gap-2 truncate pr-6">
                            {previewAttachment && renderAttachmentIcon(previewAttachment)}
                            <span className="truncate">{previewAttachment?.name}</span>
                        </DialogTitle>
                    </DialogHeader>
                    {previewAttachment?.url && (
                        <div className="mt-2 rounded-lg overflow-hidden border border-border-subtle bg-surface-container-low flex items-center justify-center max-h-[70vh]">
                            {previewAttachment.type.startsWith('image/') ? (
                                <img
                                    src={previewAttachment.url}
                                    alt={previewAttachment.name}
                                    className="max-h-[68vh] w-auto object-contain"
                                />
                            ) : (
                                <iframe
                                    src={previewAttachment.url}
                                    title={previewAttachment.name}
                                    className="w-full h-[68vh] bg-white"
                                />
                            )}
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Confirmação de Exclusão de Marco Técnico */}
            <Dialog
                open={Boolean(milestoneToDelete)}
                onOpenChange={(isOpen) => !isOpen && setMilestoneToDelete(null)}
            >
                <DialogContent className="sm:max-w-md bg-surface-container-low border border-border-glass text-on-surface">
                    <DialogHeader>
                        <DialogTitle className="text-base font-headline font-semibold text-on-surface">
                            Remover marco técnico?
                        </DialogTitle>
                        <DialogDescription className="text-xs text-on-surface-variant leading-relaxed">
                            Tem certeza que deseja remover o marco{' '}
                            <strong className="text-on-surface">
                                &ldquo;{milestoneToDelete?.title}&rdquo;
                            </strong>{' '}
                            do checklist desta usina?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2 sm:gap-2">
                        <Button
                            type="button"
                            variant="glass"
                            size="sm"
                            onClick={() => setMilestoneToDelete(null)}
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            onClick={() => {
                                if (milestoneToDelete) {
                                    handleRemoveMilestone(milestoneToDelete.id);
                                    setMilestoneToDelete(null);
                                }
                            }}
                        >
                            Remover marco
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Confirmação de Restauração dos Marcos Padrão */}
            <Dialog open={confirmRestoreDefaults} onOpenChange={setConfirmRestoreDefaults}>
                <DialogContent className="sm:max-w-md bg-surface-container-low border border-border-glass text-on-surface">
                    <DialogHeader>
                        <DialogTitle className="text-base font-headline font-semibold text-on-surface">
                            Restaurar marcos padrão?
                        </DialogTitle>
                        <DialogDescription className="text-xs text-on-surface-variant leading-relaxed">
                            Isso substituirá o checklist atual desta usina pelos{' '}
                            <strong className="text-on-surface">
                                {settings.default_checklist.length} marcos padrão
                            </strong>{' '}
                            configurados na engrenagem (todos desmarcados).
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2 sm:gap-2">
                        <Button
                            type="button"
                            variant="glass"
                            size="sm"
                            onClick={() => setConfirmRestoreDefaults(false)}
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="button"
                            variant="sunrise"
                            size="sm"
                            onClick={() => {
                                handleApplyDefaultMilestones();
                                setConfirmRestoreDefaults(false);
                            }}
                        >
                            Restaurar padrão
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </Sheet>
    );
}

export default ProjectDetailSheet;
