import { useState, useEffect, useRef, type KeyboardEvent, type DragEvent, type ChangeEvent } from 'react';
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
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { StatusPill, type StatusPillProps } from '@/components/ui/status-pill';
import { ProposalSimulatorSheet } from './ProposalSimulatorSheet';
import {
    Zap,
    Phone,
    Mail,
    User,
    MapPin,
    FileText,
    History,
    CheckCircle2,
    Send,
    Sun,
    Clock,
    MessageSquare,
    Pencil,
    Check,
    X,
    Filter,
    XCircle,
    CalendarCheck,
    Sparkles,
    TrendingUp,
    Paperclip,
    Upload,
    FileImage,
    FileSpreadsheet,
    File,
    Download,
    Trash2,
    Eye,
    Archive,
    Cpu,
    Printer,
    Award,
} from 'lucide-react';
import {
    CRM_LEAD_SOURCES,
    type CommercialOpportunity,
    type CommercialProposalItem,
    type CrmStageId,
    type OpportunityActivityItem,
    type OpportunityAttachment,
} from '@/types/crm';

interface OpportunityDetailSheetProps {
    opportunity: CommercialOpportunity | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onUpdateStage?: (opportunityId: number, newStage: CrmStageId) => void;
    onSaveOpportunity?: (updated: CommercialOpportunity) => void;
    onSyncOpportunity?: (synced: CommercialOpportunity) => void;
    crmStages?: Array<{ id: CrmStageId; title: string; dotColor: string }>;
    initialTab?: SheetTab;
}

type SheetTab = 'visao_geral' | 'unidade_consumidora' | 'propostas' | 'anexos';

interface OpportunityFormData {
    client_name: string;
    lead_source: string;
    estimated_value: number;
    estimated_kwp: number;
    module_count: number | null;
    module_power_w: number | null;
    inverter_count: number | null;
    consumption_kwh: number;
    city: string;
    state: string;
    contact_name: string;
    contact_phone: string;
    contact_email: string;
    distributor: string;
    consumer_unit_code: string;
    tariff_class: string;
    installation_type: CommercialOpportunity['installation_type'];
    contracted_demand: string;
    notes: string;
}

const STAGE_STATUS_MAP: Record<CrmStageId, NonNullable<StatusPillProps['status']>> = {
    Prospecção: 'neutral',
    'Visita Técnica': 'review',
    'Proposta Enviada': 'progress',
    Negociação: 'active',
    'Contrato Assinado': 'live',
    Perdido: 'critical',
};

const TAB_ITEMS: Array<{ id: SheetTab; label: string }> = [
    { id: 'visao_geral', label: 'Visão Geral' },
    { id: 'unidade_consumidora', label: 'Dados UC & Fatura' },
    { id: 'propostas', label: 'Propostas' },
    { id: 'anexos', label: 'Anexos' },
];

const ATTACHMENT_CATEGORIES: Array<OpportunityAttachment['category']> = [
    'Conta de Luz',
    'Foto / Vistoria',
    'Documento / PDF',
    'Outro',
];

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
): OpportunityAttachment['category'] {
    const lower = fileName.toLowerCase();
    if (
        lower.includes('conta') ||
        lower.includes('fatura') ||
        lower.includes('luz') ||
        lower.includes('energia') ||
        lower.includes('uc')
    ) {
        return 'Conta de Luz';
    }
    if (mimeType.startsWith('image/')) {
        return 'Foto / Vistoria';
    }
    if (
        mimeType === 'application/pdf' ||
        /\.(pdf|doc|docx|xls|xlsx|csv|txt|odt|ods)$/i.test(lower)
    ) {
        return 'Documento / PDF';
    }
    return 'Outro';
}

function renderAttachmentIcon(attachment: OpportunityAttachment) {
    const lower = attachment.name.toLowerCase();
    if (attachment.type.startsWith('image/')) {
        return <FileImage className="size-4 text-on-surface/80 shrink-0" />;
    }
    if (/\.(xls|xlsx|csv|ods)$/i.test(lower)) {
        return <FileSpreadsheet className="size-4 text-on-surface/80 shrink-0" />;
    }
    if (attachment.type === 'application/pdf' || /\.(pdf|doc|docx|txt|odt)$/i.test(lower)) {
        return <FileText className="size-4 text-primary shrink-0" />;
    }
    return <File className="size-4 text-on-surface-variant shrink-0" />;
}

function formatActivityTimestamp(activity: OpportunityActivityItem): string {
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
        case 'archive':
            return <Archive className="size-3 text-warning" />;
        case 'proposal':
            return <FileText className="size-3 text-primary" />;
        case 'note':
        default:
            return <MessageSquare className="size-3 text-on-surface-variant" />;
    }
}

/**
 * Monta o estado inicial do formulário editável a partir dos dados reais da oportunidade.
 */
function buildFormData(opportunity: CommercialOpportunity | null): OpportunityFormData {
    if (!opportunity) {
        return {
            client_name: '',
            lead_source: 'Inbound',
            estimated_value: 0,
            estimated_kwp: 0,
            module_count: null,
            module_power_w: null,
            inverter_count: null,
            consumption_kwh: 0,
            city: '',
            state: '',
            contact_name: '',
            contact_phone: '',
            contact_email: '',
            distributor: '',
            consumer_unit_code: '',
            tariff_class: '',
            installation_type: '',
            contracted_demand: '',
            notes: '',
        };
    }

    return {
        client_name: opportunity.client_name,
        lead_source: opportunity.lead_source || 'Inbound',
        estimated_value: opportunity.estimated_value,
        estimated_kwp: opportunity.estimated_kwp,
        module_count: opportunity.module_count ?? null,
        module_power_w: opportunity.module_power_w ?? null,
        inverter_count: opportunity.inverter_count ?? null,
        consumption_kwh: opportunity.consumption_kwh,
        city: opportunity.city,
        state: opportunity.state,
        contact_name: opportunity.contact_name ?? '',
        contact_phone: opportunity.contact_phone ?? '',
        contact_email: opportunity.contact_email ?? '',
        distributor: opportunity.distributor ?? '',
        consumer_unit_code: opportunity.consumer_unit_code ?? '',
        tariff_class: opportunity.tariff_class ?? '',
        installation_type: opportunity.installation_type ?? '',
        contracted_demand: opportunity.contracted_demand ?? '',
        notes: opportunity.notes ?? '',
    };
}

/**
 * Botões inline reutilizáveis para confirmar ou descartar a edição pontual de um campo.
 */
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
 * Drawer lateral de detalhes da oportunidade comercial do CRM em layout Cockpit dividido.
 * Suporta edição isolada em linha via duplo clique em cada campo técnico, comercial ou de UC.
 */
export function OpportunityDetailSheet({
    opportunity,
    open,
    onOpenChange,
    onUpdateStage,
    onSaveOpportunity,
    onSyncOpportunity,
    initialTab = 'visao_geral',
}: OpportunityDetailSheetProps) {
    const [activeTab, setActiveTab] = useState<SheetTab>(initialTab);
    const [editingField, setEditingField] = useState<string | null>(null);
    const [savedNotice, setSavedNotice] = useState(false);
    const [formData, setFormData] = useState<OpportunityFormData>(() => buildFormData(opportunity));
    const [newComment, setNewComment] = useState('');
    const [isSubmittingComment, setIsSubmittingComment] = useState(false);
    const [activities, setActivities] = useState<OpportunityActivityItem[]>(() => opportunity?.activities ?? []);
    const [attachments, setAttachments] = useState<OpportunityAttachment[]>(() => opportunity?.attachments ?? []);
    const [proposals, setProposals] = useState<CommercialProposalItem[]>(() => opportunity?.proposals ?? []);
    const [editingProposal, setEditingProposal] = useState<CommercialProposalItem | null>(null);
    const [isProposalEditorOpen, setIsProposalEditorOpen] = useState(false);
    const [proposalActionBusyId, setProposalActionBusyId] = useState<number | null>(null);
    const [isDraggingFiles, setIsDraggingFiles] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState<'auto' | OpportunityAttachment['category']>('auto');
    const [previewAttachment, setPreviewAttachment] = useState<OpportunityAttachment | null>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const tabRefs = useRef<Partial<Record<SheetTab, HTMLButtonElement | null>>>({});

    const opportunityId = opportunity?.id ?? null;

    // Reseta navegação/UI somente ao abrir o drawer ou trocar para outra oportunidade
    useEffect(() => {
        if (!open || opportunityId === null) {
            return;
        }
        setActiveTab(initialTab);
        setEditingField(null);
        setPreviewAttachment(null);
        setNewComment('');
        setEditingProposal(null);
        setIsProposalEditorOpen(false);
    }, [opportunityId, open, initialTab]);

    // Sincroniza dados reais (formulário, anexos, propostas e histórico) sem interromper a aba atual
    useEffect(() => {
        if (!opportunity) {
            return;
        }
        setFormData(buildFormData(opportunity));
        setAttachments(opportunity.attachments ?? []);
        setActivities(opportunity.activities ?? []);
        setProposals(opportunity.proposals ?? []);
    }, [opportunity]);

    if (!opportunity) {
        return null;
    }

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL',
            maximumFractionDigits: 0,
        }).format(value);
    };

    const formatCurrencyValue = (value: number) => {
        return new Intl.NumberFormat('pt-BR', {
            maximumFractionDigits: 0,
        }).format(value);
    };

    const handleSaveEdits = () => {
        const sanitizedNotes = sanitizeRichTextHtml(formData.notes);
        const updated: CommercialOpportunity = {
            ...opportunity,
            client_name: formData.client_name.trim() || opportunity.client_name,
            lead_source: formData.lead_source.trim() || opportunity.lead_source,
            estimated_value: Math.max(0, Number(formData.estimated_value) || 0),
            estimated_kwp: Math.max(0, Number(formData.estimated_kwp) || 0),
            module_count:
                formData.module_count !== null && formData.module_count > 0
                    ? Math.round(formData.module_count)
                    : null,
            module_power_w:
                formData.module_power_w !== null && formData.module_power_w >= 100
                    ? Math.round(formData.module_power_w)
                    : null,
            inverter_count:
                formData.inverter_count !== null && formData.inverter_count > 0
                    ? Math.round(formData.inverter_count)
                    : null,
            consumption_kwh: Math.max(0, Number(formData.consumption_kwh) || 0),
            city: formData.city.trim() || opportunity.city,
            state: formData.state.trim().toUpperCase() || opportunity.state,
            contact_name: formData.contact_name.trim(),
            contact_phone: formData.contact_phone.trim(),
            contact_email: formData.contact_email.trim(),
            distributor: formData.distributor.trim(),
            consumer_unit_code: formData.consumer_unit_code.trim(),
            tariff_class: formData.tariff_class.trim(),
            installation_type: formData.installation_type,
            contracted_demand: formData.contracted_demand.trim(),
            notes: sanitizedNotes,
            attachments,
            activities,
            proposals,
        };

        if (onSaveOpportunity) {
            onSaveOpportunity(updated);
        }
        setEditingField(null);
        setSavedNotice(true);
        setTimeout(() => setSavedNotice(false), 3000);
    };

    const handleApproveProposal = async (proposalId: number) => {
        if (proposalActionBusyId !== null) {
            return;
        }
        setProposalActionBusyId(proposalId);
        const csrfToken = (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || '';
        try {
            const res = await fetch(`/api/crm/opportunities/${opportunity.id}/proposals/${proposalId}/approve`, {
                method: 'PATCH',
                headers: {
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                },
            });
            if (res.ok) {
                const json = await res.json();
                if (json.opportunity) {
                    onSyncOpportunity?.(json.opportunity as CommercialOpportunity);
                    setSavedNotice(true);
                    setTimeout(() => setSavedNotice(false), 3000);
                }
            }
        } catch {
            // mantém estado atual
        } finally {
            setProposalActionBusyId(null);
        }
    };

    const handleDeleteProposal = async (proposalId: number) => {
        if (proposalActionBusyId !== null) {
            return;
        }
        setProposalActionBusyId(proposalId);
        const csrfToken = (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || '';
        try {
            const res = await fetch(`/api/crm/opportunities/${opportunity.id}/proposals/${proposalId}`, {
                method: 'DELETE',
                headers: {
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                },
            });
            if (res.ok) {
                const json = await res.json();
                if (json.opportunity) {
                    onSyncOpportunity?.(json.opportunity as CommercialOpportunity);
                }
            }
        } catch {
            // mantém estado atual
        } finally {
            setProposalActionBusyId(null);
        }
    };

    const handleCancelEdits = () => {
        setFormData(buildFormData(opportunity));
        setEditingField(null);
    };

    const handleFieldKeyDown = (e: KeyboardEvent<HTMLInputElement | HTMLSelectElement>) => {
        if (e.key === 'Enter') {
            handleSaveEdits();
        } else if (e.key === 'Escape') {
            handleCancelEdits();
        }
    };

    const handleAddComment = async () => {
        const text = newComment.trim();
        if (!text || isSubmittingComment) {
            return;
        }

        setIsSubmittingComment(true);
        setNewComment('');

        const csrfToken = (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || '';

        try {
            const res = await fetch(`/api/crm/opportunities/${opportunity.id}/activities`, {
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
                    const nextActivities = [json.activity as OpportunityActivityItem, ...activities];
                    setActivities(nextActivities);
                    onSyncOpportunity?.({
                        ...opportunity,
                        activities: nextActivities,
                    });
                    return;
                }
            }
        } catch {
            // fallback local caso offline
        } finally {
            setIsSubmittingComment(false);
        }

        const fallbackEntry: OpportunityActivityItem = {
            id: Date.now(),
            author: opportunity.sales_rep.name,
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
        onSyncOpportunity?.({
            ...opportunity,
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

        const uploadedItems: OpportunityAttachment[] = [];
        const newActivities: OpportunityActivityItem[] = [];

        for (let index = 0; index < files.length; index++) {
            const file = files[index];
            const category =
                selectedCategory === 'auto'
                    ? inferAttachmentCategory(file.name, file.type)
                    : selectedCategory;

            try {
                const uploaded = await uploadAttachmentToR2<OpportunityAttachment>({
                    presignUrl: `/api/crm/opportunities/${opportunity.id}/attachments/presign`,
                    confirmUrl: `/api/crm/opportunities/${opportunity.id}/attachments/confirm`,
                    directUploadUrl: `/api/crm/opportunities/${opportunity.id}/attachments`,
                    file,
                    category,
                    csrfToken,
                    onResponse: (json) => {
                        if (json.activity) {
                            newActivities.unshift(json.activity as OpportunityActivityItem);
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
                uploaded_by: opportunity.sales_rep.name,
                url: URL.createObjectURL(file),
            });
        }

        const nextAttachments = [...uploadedItems, ...attachments];
        const nextActivities = [...newActivities, ...activities];
        setAttachments(nextAttachments);
        setActivities(nextActivities);
        onSyncOpportunity?.({
            ...opportunity,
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
        onSyncOpportunity?.({
            ...opportunity,
            attachments: nextAttachments,
        });

        const csrfToken = (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || '';
        try {
            const res = await fetch(`/api/crm/opportunities/${opportunity.id}/attachments/${attachmentId}`, {
                method: 'DELETE',
                headers: {
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                },
            });
            if (res.ok) {
                const json = await res.json();
                if (json.activity) {
                    const nextActivities = [json.activity as OpportunityActivityItem, ...activities];
                    setActivities(nextActivities);
                    onSyncOpportunity?.({
                        ...opportunity,
                        attachments: nextAttachments,
                        activities: nextActivities,
                    });
                }
            }
        } catch {
            // mantém estado local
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

    const estimatedModulesCount =
        formData.module_count && formData.module_count > 0
            ? formData.module_count
            : formData.estimated_kwp > 0
              ? Math.max(1, Math.round((formData.estimated_kwp * 1000) / (formData.module_power_w || 585)))
              : 0;
    const hasPaybackEstimate = formData.consumption_kwh > 0 && formData.estimated_value > 0;
    const estimatedMonthlySavings = Math.max(1, formData.consumption_kwh * 0.85);
    const estimatedPaybackMonths = hasPaybackEstimate
        ? Math.min(60, Math.max(24, Math.round(formData.estimated_value / estimatedMonthlySavings)))
        : 0;

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent
                side="right"
                className="w-full sm:max-w-3xl md:max-w-4xl lg:max-w-5xl h-full flex flex-col p-0 gap-0 overflow-hidden bg-surface-container-lowest border-l border-border-glass text-on-surface shadow-2xl"
            >
                {/* CABEÇALHO EXECUTIVO ENXUTO */}
                <SheetHeader className="px-6 sm:px-7 pt-5 pb-4 bg-gradient-to-b from-surface-container-low to-surface-container-lowest border-b border-border-subtle shrink-0 pr-14">
                    <div className="flex flex-col gap-2.5">
                        {/* Linha única de metadados + status vivo */}
                        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-primary font-semibold tracking-wide bg-primary/10 border border-primary/40 shadow-[0_0_12px_rgba(255,100,0,0.15)]">
                                {opportunity.code}
                            </span>

                            {editingField === 'lead_source' ? (
                                <div className="inline-flex items-center gap-1 animate-in fade-in">
                                    <select
                                        autoFocus
                                        value={formData.lead_source}
                                        onChange={(e) => setFormData({ ...formData, lead_source: e.target.value })}
                                        onKeyDown={handleFieldKeyDown}
                                        aria-label="Origem do lead"
                                        className="h-7 rounded-md border border-primary/50 bg-surface-container-high px-2 text-xs font-sans text-on-surface outline-none"
                                    >
                                        {CRM_LEAD_SOURCES.map((source) => (
                                            <option key={source.value} value={source.value}>
                                                {source.label}
                                            </option>
                                        ))}
                                    </select>
                                    <InlineFieldActions onSave={handleSaveEdits} onCancel={handleCancelEdits} compact />
                                </div>
                            ) : (
                                <span
                                    onDoubleClick={() => setEditingField('lead_source')}
                                    title="Duplo clique para alterar a origem do lead"
                                    className="group cursor-pointer inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-on-surface/85 font-medium bg-surface-container border border-border-subtle hover:border-primary/40 transition-colors"
                                >
                                    <Filter className="size-3 shrink-0 text-primary" />
                                    <span>ORIGEM: {(formData.lead_source || opportunity.lead_source).toUpperCase()}</span>
                                    <Pencil className="size-2.5 text-on-surface-variant/40 group-hover:text-primary transition-opacity opacity-0 group-hover:opacity-100 shrink-0" />
                                </span>
                            )}

                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-on-surface-variant bg-surface-container border border-border-subtle">
                                <Clock className="size-3 shrink-0 text-on-surface-variant" />
                                <span>Criado em {opportunity.created_at}</span>
                            </span>

                            <StatusPill
                                status={STAGE_STATUS_MAP[opportunity.stage]}
                                size="sm"
                                label={opportunity.stage}
                                dotPulse={opportunity.stage !== 'Perdido'}
                            />
                        </div>

                        {/* Aviso de Confirmação de Salvamento */}
                        {savedNotice && (
                            <div className="flex items-center gap-2 px-3 py-1.5 bg-tertiary/10 border border-tertiary/30 rounded-lg text-tertiary text-xs animate-in fade-in">
                                <CheckCircle2 className="size-3.5 shrink-0" />
                                <span>Informações da oportunidade atualizadas com sucesso!</span>
                            </div>
                        )}

                        {/* Título Editorial + Resumo Inline */}
                        <div className="flex flex-col lg:flex-row lg:items-baseline lg:justify-between gap-1.5 min-w-0">
                            {editingField === 'client_name' ? (
                                <div className="flex-1 min-w-0 space-y-1 animate-in fade-in">
                                    <Label htmlFor="edit-client-name" className="text-[11px] text-on-surface-variant font-medium">
                                        Nome da Empresa / Decisor:
                                    </Label>
                                    <div className="flex items-center gap-1.5">
                                        <Input
                                            id="edit-client-name"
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
                                    title="Duplo clique para editar o nome da empresa"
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
                                {formData.consumer_unit_code && (
                                    <>
                                        <span className="text-border-glass">•</span>
                                        <span className="font-mono text-xs">{formData.consumer_unit_code}</span>
                                    </>
                                )}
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

                {/* CORPO COCKPIT DIVIDIDO (SPLIT-PANEL) */}
                <main className="flex-1 overflow-y-auto overscroll-contain [scrollbar-gutter:stable] px-6 sm:px-7 py-5 bg-surface-container-lowest">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                        {/* COLUNA ESQUERDA (5 cols): SIDEBAR FIXA DE MÉTRICAS & INDICADORES */}
                        <aside className="lg:col-span-5 lg:sticky lg:top-0 flex flex-col gap-3.5 min-w-0">
                            {/* Hero Card KPI: Valor Previsto + Payback */}
                            <article className="bg-gradient-to-br from-surface-container to-surface-container-low rounded-xl p-5 border border-border-glass/60 shadow-top-rim relative overflow-hidden">
                                <div className="absolute -right-4 -bottom-4 w-28 h-28 bg-primary/10 rounded-full blur-2xl pointer-events-none" />
                                <div>
                                    <div className="text-[11px] font-mono tracking-wider uppercase text-on-surface-variant mb-2 flex items-center justify-between gap-2">
                                        <span className="flex items-center gap-1.5 text-on-surface font-semibold">
                                            <span className="size-1.5 rounded-full bg-primary shadow-[0_0_8px_#ff6400]" />
                                            VALOR PREVISTO
                                        </span>
                                        <span className="text-[10px] font-sans px-2 py-0.5 rounded bg-surface-container-high text-on-surface-variant font-medium border border-border-subtle">
                                            EST. TURNKEY
                                        </span>
                                    </div>

                                    {editingField === 'estimated_value' ? (
                                        <div className="mt-2 flex items-center gap-1.5 animate-in fade-in">
                                            <span className="font-mono text-sm font-semibold text-on-surface-variant">R$</span>
                                            <Input
                                                type="number"
                                                autoFocus
                                                value={formData.estimated_value}
                                                onChange={(e) =>
                                                    setFormData({ ...formData, estimated_value: Number(e.target.value) })
                                                }
                                                onKeyDown={handleFieldKeyDown}
                                                className="h-9 text-lg font-mono font-bold bg-surface-container-high px-2.5"
                                            />
                                            <InlineFieldActions onSave={handleSaveEdits} onCancel={handleCancelEdits} />
                                        </div>
                                    ) : (
                                        <div
                                            onDoubleClick={() => setEditingField('estimated_value')}
                                            title="Duplo clique para editar o valor previsto"
                                            className="group cursor-pointer flex items-baseline justify-between gap-2 mt-2 rounded-lg p-1.5 -m-1.5 hover:bg-surface-container-high/40 transition-colors"
                                        >
                                            {formData.estimated_value > 0 ? (
                                                <div className="flex items-baseline gap-1.5">
                                                    <span className="font-mono text-base font-semibold text-on-surface-variant">R$</span>
                                                    <span className="font-mono text-3xl sm:text-[34px] font-bold text-on-surface tabular-nums tracking-tight">
                                                        {formatCurrencyValue(formData.estimated_value)}
                                                    </span>
                                                </div>
                                            ) : (
                                                <span className="font-mono text-xl sm:text-2xl font-semibold text-on-surface-variant/60 italic">
                                                    A definir
                                                </span>
                                            )}
                                            <Pencil className="size-3.5 text-on-surface-variant/40 group-hover:text-primary transition-opacity opacity-0 group-hover:opacity-100 shrink-0" />
                                        </div>
                                    )}
                                </div>

                                <div className="mt-4 pt-3 border-t border-border-subtle flex items-center justify-between gap-2 text-xs">
                                    <span className="text-on-surface-variant">Retorno Estimado:</span>
                                    {hasPaybackEstimate ? (
                                        <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-on-surface/90 bg-surface-container-high px-2 py-0.5 rounded border border-border-subtle">
                                            <TrendingUp className="size-3 shrink-0 text-primary" />
                                            Payback ~{estimatedPaybackMonths} meses
                                        </span>
                                    ) : (
                                        <span className="font-mono text-[11px] text-on-surface-variant/70">
                                            Aguardando consumo / valor
                                        </span>
                                    )}
                                </div>
                            </article>

                            {/* Card Métrica Horizontal: Consumo Médio */}
                            <article className="bg-surface-container-low rounded-xl px-4 py-3.5 border border-border-subtle shadow-xs relative overflow-hidden flex items-center justify-between gap-3 group hover:border-border-glass transition-colors">
                                <div className="min-w-0">
                                    <div className="text-[11px] font-mono tracking-wider uppercase text-on-surface-variant mb-0.5 flex flex-wrap items-center gap-1.5">
                                        <span>CONSUMO MÉDIO</span>
                                        <span className="text-[9px] font-sans px-1.5 py-0.5 rounded bg-surface-container-high text-on-surface-variant font-semibold border border-border-subtle">
                                            MÉDIA MENSAL
                                        </span>
                                    </div>
                                    <p className="text-[11px] text-on-surface-variant/80 truncate">
                                        Base de dimensionamento UC
                                    </p>
                                </div>

                                {editingField === 'consumption_kwh' ? (
                                    <div className="flex items-center gap-1 animate-in fade-in shrink-0">
                                        <Input
                                            type="number"
                                            autoFocus
                                            value={formData.consumption_kwh}
                                            onChange={(e) =>
                                                setFormData({ ...formData, consumption_kwh: Number(e.target.value) })
                                            }
                                            onKeyDown={handleFieldKeyDown}
                                            className="h-8 w-24 text-xs font-mono font-bold text-on-surface bg-surface-container-high px-2"
                                        />
                                        <InlineFieldActions onSave={handleSaveEdits} onCancel={handleCancelEdits} compact />
                                    </div>
                                ) : (
                                    <div
                                        onDoubleClick={() => setEditingField('consumption_kwh')}
                                        title="Duplo clique para editar o consumo médio"
                                        className="group/edit cursor-pointer flex items-center gap-1.5 rounded-lg p-1.5 -m-1.5 hover:bg-surface-container-high/50 transition-colors shrink-0"
                                    >
                                        <div className="flex items-baseline gap-1 font-mono">
                                            <span className={`text-2xl font-bold tabular-nums ${formData.consumption_kwh > 0 ? 'text-on-surface' : 'text-on-surface-variant/50'}`}>
                                                {formData.consumption_kwh > 0 ? formData.consumption_kwh.toLocaleString('pt-BR') : '—'}
                                            </span>
                                            <span className="text-xs font-semibold text-on-surface/65">kWh</span>
                                        </div>
                                        <Pencil className="size-3 text-on-surface-variant/40 group-hover/edit:text-primary transition-opacity opacity-0 group-hover/edit:opacity-100 shrink-0" />
                                    </div>
                                )}
                            </article>

                            {/* Card Métrica Horizontal: Potência Estimada */}
                            <article className="bg-surface-container-low rounded-xl px-4 py-3.5 border border-border-subtle shadow-xs relative overflow-hidden flex items-center justify-between gap-3 group hover:border-border-glass transition-colors">
                                <div className="min-w-0">
                                    <div className="text-[11px] font-mono tracking-wider uppercase text-on-surface-variant mb-0.5 flex flex-wrap items-center gap-1.5">
                                        <span>POTÊNCIA ESTIMADA</span>
                                        <span className="text-[9px] font-sans px-1.5 py-0.5 rounded bg-surface-container-high text-on-surface-variant font-semibold border border-border-subtle">
                                            BALANÇO 100%
                                        </span>
                                    </div>
                                    <p className="text-[11px] text-on-surface-variant/80 truncate">
                                        {formData.module_count && formData.module_count > 0
                                            ? `${formData.module_count} placas definidas (${formData.module_power_w || 550}W)`
                                            : estimatedModulesCount > 0
                                              ? `~${estimatedModulesCount} módulos estimados (585W)`
                                              : 'Aguardando consumo médio'}
                                    </p>
                                </div>

                                {editingField === 'estimated_kwp' ? (
                                    <div className="flex items-center gap-1 animate-in fade-in shrink-0">
                                        <Input
                                            type="number"
                                            step="0.1"
                                            autoFocus
                                            value={formData.estimated_kwp}
                                            onChange={(e) =>
                                                setFormData({ ...formData, estimated_kwp: Number(e.target.value) })
                                            }
                                            onKeyDown={handleFieldKeyDown}
                                            className="h-8 w-20 text-xs font-mono font-bold text-primary bg-surface-container-high px-2"
                                        />
                                        <InlineFieldActions onSave={handleSaveEdits} onCancel={handleCancelEdits} compact />
                                    </div>
                                ) : (
                                    <div
                                        onDoubleClick={() => setEditingField('estimated_kwp')}
                                        title="Duplo clique para editar a potência estimada"
                                        className="group/edit cursor-pointer flex items-center gap-1.5 rounded-lg p-1.5 -m-1.5 hover:bg-surface-container-high/50 transition-colors shrink-0"
                                    >
                                        <div className="flex items-baseline gap-1 font-mono">
                                            <span className={`text-2xl font-bold tabular-nums ${formData.estimated_kwp > 0 ? 'text-primary' : 'text-on-surface-variant/50'}`}>
                                                {formData.estimated_kwp > 0 ? formData.estimated_kwp.toFixed(1) : '—'}
                                            </span>
                                            <span className="text-xs font-semibold text-primary/80">kWp</span>
                                        </div>
                                        <Pencil className="size-3 text-on-surface-variant/40 group-hover/edit:text-primary transition-opacity opacity-0 group-hover/edit:opacity-100 shrink-0" />
                                    </div>
                                )}
                            </article>

                            {/* Card Editável Manual: Quantidade de Placas e Inversores do Projeto */}
                            <article className="bg-surface-container-low rounded-xl px-4 py-3.5 border border-border-subtle shadow-xs space-y-2.5">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="inline-flex items-center gap-1.5 text-[11px] font-mono tracking-wider uppercase text-on-surface font-semibold">
                                        <Cpu className="size-3.5 text-primary shrink-0" />
                                        EQUIPAMENTOS (MANUAL)
                                    </span>
                                    <span className="text-[10px] text-on-surface-variant">
                                        Usado nas propostas
                                    </span>
                                </div>

                                <div className="grid grid-cols-2 gap-2.5">
                                    {/* Quantidade de Placas */}
                                    <div className="bg-surface-container-lowest rounded-lg px-3 py-2 border border-border-subtle">
                                        <span className="block text-[10px] font-mono uppercase tracking-wider text-on-surface-variant mb-1">
                                            Qtd. Placas
                                        </span>
                                        {editingField === 'module_count' ? (
                                            <div className="flex items-center gap-1 animate-in fade-in">
                                                <Input
                                                    type="number"
                                                    min={1}
                                                    autoFocus
                                                    value={formData.module_count ?? ''}
                                                    onChange={(e) =>
                                                        setFormData({
                                                            ...formData,
                                                            module_count: e.target.value ? Math.max(0, parseInt(e.target.value, 10) || 0) : null,
                                                        })
                                                    }
                                                    onKeyDown={handleFieldKeyDown}
                                                    placeholder="Ex: 16"
                                                    className="h-7 text-xs font-mono font-bold bg-surface-container-high px-2"
                                                />
                                                <InlineFieldActions onSave={handleSaveEdits} onCancel={handleCancelEdits} compact />
                                            </div>
                                        ) : (
                                            <div
                                                onClick={() => setEditingField('module_count')}
                                                title="Clique para digitar manualmente a quantidade de placas"
                                                className="group/edit cursor-pointer flex items-center justify-between gap-1 rounded px-1 -mx-1 py-0.5 hover:bg-surface-container-high/50 transition-colors"
                                            >
                                                <span className={`font-mono text-base font-bold tabular-nums ${formData.module_count ? 'text-on-surface' : 'text-on-surface-variant/60 italic text-xs font-sans font-normal'}`}>
                                                    {formData.module_count ? `${formData.module_count} un` : 'Definir'}
                                                </span>
                                                <Pencil className="size-3 text-on-surface-variant/50 group-hover/edit:text-primary shrink-0" />
                                            </div>
                                        )}
                                    </div>

                                    {/* Quantidade de Inversores */}
                                    <div className="bg-surface-container-lowest rounded-lg px-3 py-2 border border-border-subtle">
                                        <span className="block text-[10px] font-mono uppercase tracking-wider text-on-surface-variant mb-1">
                                            Qtd. Inversores
                                        </span>
                                        {editingField === 'inverter_count' ? (
                                            <div className="flex items-center gap-1 animate-in fade-in">
                                                <Input
                                                    type="number"
                                                    min={1}
                                                    autoFocus
                                                    value={formData.inverter_count ?? ''}
                                                    onChange={(e) =>
                                                        setFormData({
                                                            ...formData,
                                                            inverter_count: e.target.value ? Math.max(0, parseInt(e.target.value, 10) || 0) : null,
                                                        })
                                                    }
                                                    onKeyDown={handleFieldKeyDown}
                                                    placeholder="Ex: 1"
                                                    className="h-7 text-xs font-mono font-bold bg-surface-container-high px-2"
                                                />
                                                <InlineFieldActions onSave={handleSaveEdits} onCancel={handleCancelEdits} compact />
                                            </div>
                                        ) : (
                                            <div
                                                onClick={() => setEditingField('inverter_count')}
                                                title="Clique para digitar manualmente a quantidade de inversores"
                                                className="group/edit cursor-pointer flex items-center justify-between gap-1 rounded px-1 -mx-1 py-0.5 hover:bg-surface-container-high/50 transition-colors"
                                            >
                                                <span className={`font-mono text-base font-bold tabular-nums ${formData.inverter_count ? 'text-on-surface' : 'text-on-surface-variant/60 italic text-xs font-sans font-normal'}`}>
                                                    {formData.inverter_count ? `${formData.inverter_count} un` : 'Definir'}
                                                </span>
                                                <Pencil className="size-3 text-on-surface-variant/50 group-hover/edit:text-primary shrink-0" />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </article>

                            {/* Card Fixo: Histórico & Timeline de Interações */}
                            <article className="bg-surface-container-low rounded-xl p-4 border border-border-subtle shadow-xs flex flex-col gap-3">
                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <History className="size-3.5 text-primary shrink-0" />
                                        <span className="text-[11px] font-mono tracking-wider uppercase text-on-surface font-semibold">
                                            HISTÓRICO
                                        </span>
                                        <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-surface-container-highest text-on-surface font-mono">
                                            {activities.length}
                                        </span>
                                    </div>
                                    <span className="text-[10px] text-on-surface-variant">
                                        Timeline comercial
                                    </span>
                                </div>

                                <div className="flex gap-1.5">
                                    <Input
                                        id="newComment"
                                        placeholder="Registrar apontamento..."
                                        value={newComment}
                                        onChange={(e) => setNewComment(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault();
                                                handleAddComment();
                                            }
                                        }}
                                        disabled={isSubmittingComment}
                                        className="h-8 text-xs bg-surface-container-lowest"
                                        aria-label="Registrar novo apontamento comercial"
                                    />
                                    <Button
                                        type="button"
                                        variant="sunrise"
                                        size="sm"
                                        onClick={handleAddComment}
                                        disabled={!newComment.trim() || isSubmittingComment}
                                        className="h-8 px-2.5 text-xs gap-1 shrink-0"
                                        title="Salvar apontamento no histórico"
                                    >
                                        <Send className="size-3" />
                                        <span>Salvar</span>
                                    </Button>
                                </div>

                                {activities.length === 0 ? (
                                    <div className="rounded-lg border border-dashed border-border-subtle bg-surface-container-lowest/60 px-3 py-5 text-center text-[11px] text-on-surface-variant/75">
                                        Nenhuma movimentação registrada ainda. Edições e apontamentos aparecerão aqui automaticamente.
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

                        {/* COLUNA DIREITA (7 cols): NAVEGAÇÃO POR ABAS & SEÇÕES DE DETALHES */}
                        <div className="lg:col-span-7 flex flex-col gap-4 min-w-0">
                            {/* Barra Segmentada de Abas (single-row scrollable, WAI-ARIA + WCAG 1.4.1 underline) */}
                            <div
                                role="tablist"
                                aria-label="Seções de detalhes da oportunidade"
                                onKeyDown={handleTabListKeyDown}
                                className="bg-surface-container-low/80 p-1.5 rounded-xl border border-border-subtle shadow-inner flex items-center gap-1 overflow-x-auto text-xs font-medium"
                            >
                                <button
                                    ref={(el) => {
                                        tabRefs.current.visao_geral = el;
                                    }}
                                    id="crm-tab-visao_geral"
                                    type="button"
                                    role="tab"
                                    aria-selected={activeTab === 'visao_geral'}
                                    tabIndex={activeTab === 'visao_geral' ? 0 : -1}
                                    onClick={() => setActiveTab('visao_geral')}
                                    className={`relative flex-1 min-w-max flex items-center justify-center gap-2 px-3 py-2 rounded-lg transition-all cursor-pointer shrink-0 whitespace-nowrap ${activeTab === 'visao_geral'
                                            ? 'bg-surface-container text-primary font-semibold border border-primary/30 shadow-xs after:content-[""] after:absolute after:inset-x-3 after:bottom-0 after:border-b-2 after:border-primary'
                                            : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container/60 border border-transparent'
                                        }`}
                                >
                                    <User className="size-3.5 shrink-0" />
                                    <span>Visão Geral</span>
                                </button>

                                <button
                                    ref={(el) => {
                                        tabRefs.current.unidade_consumidora = el;
                                    }}
                                    id="crm-tab-unidade_consumidora"
                                    type="button"
                                    role="tab"
                                    aria-selected={activeTab === 'unidade_consumidora'}
                                    tabIndex={activeTab === 'unidade_consumidora' ? 0 : -1}
                                    onClick={() => setActiveTab('unidade_consumidora')}
                                    className={`relative flex-1 min-w-max flex items-center justify-center gap-2 px-3 py-2 rounded-lg transition-all cursor-pointer shrink-0 whitespace-nowrap ${activeTab === 'unidade_consumidora'
                                            ? 'bg-surface-container text-primary font-semibold border border-primary/30 shadow-xs after:content-[""] after:absolute after:inset-x-3 after:bottom-0 after:border-b-2 after:border-primary'
                                            : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container/60 border border-transparent'
                                        }`}
                                >
                                    <Zap className="size-3.5 shrink-0" />
                                    <span>Dados UC & Fatura</span>
                                </button>

                                <button
                                    ref={(el) => {
                                        tabRefs.current.propostas = el;
                                    }}
                                    id="crm-tab-propostas"
                                    type="button"
                                    role="tab"
                                    aria-selected={activeTab === 'propostas'}
                                    tabIndex={activeTab === 'propostas' ? 0 : -1}
                                    onClick={() => setActiveTab('propostas')}
                                    className={`relative flex-1 min-w-max flex items-center justify-center gap-2 px-3 py-2 rounded-lg transition-all cursor-pointer shrink-0 whitespace-nowrap ${activeTab === 'propostas'
                                            ? 'bg-surface-container text-primary font-semibold border border-primary/30 shadow-xs after:content-[""] after:absolute after:inset-x-3 after:bottom-0 after:border-b-2 after:border-primary'
                                            : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container/60 border border-transparent'
                                        }`}
                                >
                                    <Sun className="size-3.5 shrink-0" />
                                    <span>Propostas</span>
                                    <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-surface-container-highest text-on-surface font-mono">
                                        {proposals.length}
                                    </span>
                                </button>

                                <button
                                    ref={(el) => {
                                        tabRefs.current.anexos = el;
                                    }}
                                    id="crm-tab-anexos"
                                    type="button"
                                    role="tab"
                                    aria-selected={activeTab === 'anexos'}
                                    tabIndex={activeTab === 'anexos' ? 0 : -1}
                                    onClick={() => setActiveTab('anexos')}
                                    className={`relative flex-1 min-w-max flex items-center justify-center gap-2 px-3 py-2 rounded-lg transition-all cursor-pointer shrink-0 whitespace-nowrap ${activeTab === 'anexos'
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

                            {/* ABA 1: VISÃO GERAL (LAYOUT COMPACTO UNIFICADO + NOTAS) */}
                            {activeTab === 'visao_geral' && (
                                <div role="tabpanel" aria-labelledby="crm-tab-visao_geral" className="space-y-4">
                                    {/* Bloco Unificado em 2 Colunas com Subgrid para Alinhamento Horizontal Estrito */}
                                    <section className="bg-surface-container-low rounded-xl border border-border-subtle shadow-xs grid grid-cols-1 md:grid-cols-2 md:grid-rows-[auto_auto_auto_auto_auto] divide-y md:divide-y-0 md:divide-x divide-border-subtle">
                                        {/* Coluna Esquerda: Contato */}
                                        <div className="p-5 grid grid-cols-1 gap-3 md:row-span-5 md:grid-rows-subgrid min-w-0">
                                            {/* Track 1: Cabeçalho */}
                                            <div className="flex items-center pb-2.5 border-b border-border-subtle gap-2">
                                                <div className="flex items-center gap-2 text-primary font-semibold text-sm min-w-0">
                                                    <User className="size-4 shrink-0" />
                                                    <h2>Contato</h2>
                                                </div>
                                            </div>

                                            {/* Track 2: Nome do Decisor */}
                                            <div className="min-w-0 text-xs">
                                                <Label className="block text-[10px] font-mono uppercase tracking-wider text-on-surface-variant mb-1">
                                                    Nome do Decisor / Representante
                                                </Label>
                                                {editingField === 'contact_name' ? (
                                                    <div className="flex items-center gap-1 animate-in fade-in">
                                                        <Input
                                                            autoFocus
                                                            value={formData.contact_name}
                                                            onChange={(e) =>
                                                                setFormData({ ...formData, contact_name: e.target.value })
                                                            }
                                                            onKeyDown={handleFieldKeyDown}
                                                            placeholder="Ex: Sérgio Mattos"
                                                            className="h-8 text-xs bg-surface-container-high"
                                                        />
                                                        <InlineFieldActions onSave={handleSaveEdits} onCancel={handleCancelEdits} compact />
                                                    </div>
                                                ) : (
                                                    <div
                                                        onDoubleClick={() => setEditingField('contact_name')}
                                                        title="Duplo clique para editar o nome do decisor"
                                                        className="group cursor-pointer flex items-center justify-between gap-1 hover:bg-surface-container/60 rounded px-1.5 py-0.5 -mx-1.5 transition-colors"
                                                    >
                                                        <p className="font-semibold text-on-surface text-[15px] leading-snug truncate">
                                                            {formData.contact_name || 'Não informado'}
                                                        </p>
                                                        <Pencil className="size-3 text-on-surface-variant/40 group-hover:text-primary transition-opacity opacity-0 group-hover:opacity-100 shrink-0" />
                                                    </div>
                                                )}
                                                <p className="text-[11px] text-on-surface-variant mt-0.5">
                                                    Contato Comercial
                                                </p>
                                            </div>

                                            {/* Track 3: Telefone / WhatsApp (sem tag WhatsApp Ativo) */}
                                            <div className="min-w-0 text-xs">
                                                <Label className="block text-[10px] font-mono uppercase tracking-wider text-on-surface-variant mb-1">
                                                    Telefone / WhatsApp
                                                </Label>
                                                {editingField === 'contact_phone' ? (
                                                    <div className="flex items-center gap-1 animate-in fade-in">
                                                        <Input
                                                            autoFocus
                                                            value={formData.contact_phone}
                                                            onChange={(e) =>
                                                                setFormData({ ...formData, contact_phone: e.target.value })
                                                            }
                                                            onKeyDown={handleFieldKeyDown}
                                                            placeholder="(16) 99842-1200"
                                                            className="h-8 text-xs bg-surface-container-high font-mono"
                                                        />
                                                        <InlineFieldActions onSave={handleSaveEdits} onCancel={handleCancelEdits} compact />
                                                    </div>
                                                ) : (
                                                    <div
                                                        onDoubleClick={() => setEditingField('contact_phone')}
                                                        title="Duplo clique para editar o telefone"
                                                        className="group cursor-pointer flex items-center justify-between gap-2 hover:bg-surface-container/60 rounded px-1.5 py-0.5 -mx-1.5 transition-colors min-h-6"
                                                    >
                                                        <a
                                                            href={`tel:${(formData.contact_phone || '16998421200').replace(/\D/g, '')}`}
                                                            className="inline-flex items-center gap-1.5 font-mono font-medium text-tertiary hover:text-tertiary/80 transition-colors text-xs truncate"
                                                            onClick={(e) => e.stopPropagation()}
                                                        >
                                                            <Phone className="size-3.5 shrink-0" />
                                                            <span>{formData.contact_phone || '(16) 99842-1200'}</span>
                                                        </a>
                                                        <Pencil className="size-3 text-on-surface-variant/40 group-hover:text-primary transition-opacity opacity-0 group-hover:opacity-100 shrink-0" />
                                                    </div>
                                                )}
                                            </div>

                                            {/* Track 4: E-mail Corporativo */}
                                            <div className="min-w-0 text-xs">
                                                <Label className="block text-[10px] font-mono uppercase tracking-wider text-on-surface-variant mb-1">
                                                    E-mail Corporativo
                                                </Label>
                                                {editingField === 'contact_email' ? (
                                                    <div className="flex items-center gap-1 animate-in fade-in">
                                                        <Input
                                                            autoFocus
                                                            value={formData.contact_email}
                                                            onChange={(e) =>
                                                                setFormData({ ...formData, contact_email: e.target.value })
                                                            }
                                                            onKeyDown={handleFieldKeyDown}
                                                            placeholder="comercial@empresa.com.br"
                                                            className="h-8 text-xs bg-surface-container-high"
                                                        />
                                                        <InlineFieldActions onSave={handleSaveEdits} onCancel={handleCancelEdits} compact />
                                                    </div>
                                                ) : (
                                                    <div
                                                        onDoubleClick={() => setEditingField('contact_email')}
                                                        title="Duplo clique para editar o e-mail"
                                                        className="group cursor-pointer flex items-center justify-between gap-1.5 hover:bg-surface-container/60 rounded px-1.5 py-0.5 -mx-1.5 transition-colors min-h-6"
                                                    >
                                                        <span className="inline-flex items-center gap-1.5 text-on-surface font-mono text-xs min-w-0">
                                                            <Mail className="size-3.5 text-secondary shrink-0" />
                                                            {formData.contact_email ? (
                                                                <span className="truncate">{formData.contact_email}</span>
                                                            ) : (
                                                                <span className="text-on-surface-variant/60 italic font-sans">Não informado</span>
                                                            )}
                                                        </span>
                                                        <Pencil className="size-3 text-on-surface-variant/40 group-hover:text-primary transition-opacity opacity-0 group-hover:opacity-100 shrink-0" />
                                                    </div>
                                                )}
                                            </div>

                                            {/* Track 5: Rodapé alinhado */}
                                            <div className="pt-2.5 border-t border-border-subtle flex items-center justify-between gap-2 text-[11px]">
                                                <span className="text-on-surface-variant shrink-0">Consultor:</span>
                                                <span className="font-mono text-on-surface bg-surface-container px-2 py-0.5 rounded border border-border-subtle truncate max-w-[160px]">
                                                    {opportunity.sales_rep.name}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Coluna Direita: Local */}
                                        <div className="p-5 grid grid-cols-1 gap-3 md:row-span-5 md:grid-rows-subgrid min-w-0">
                                            {/* Track 1: Cabeçalho */}
                                            <div className="flex items-center pb-2.5 border-b border-border-subtle gap-2">
                                                <div className="flex items-center gap-2 text-tertiary font-semibold text-sm min-w-0">
                                                    <MapPin className="size-4 shrink-0" />
                                                    <h2>Local</h2>
                                                </div>
                                            </div>

                                            {/* Track 2: Município e Estado (alinhado com Nome do Decisor) */}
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
                                                                    onChange={(e) =>
                                                                        setFormData({ ...formData, city: e.target.value })
                                                                    }
                                                                    onKeyDown={handleFieldKeyDown}
                                                                    placeholder="Cidade"
                                                                    className="h-8 text-xs bg-surface-container-high"
                                                                />
                                                            </div>
                                                            <div>
                                                                <Input
                                                                    value={formData.state}
                                                                    onChange={(e) =>
                                                                        setFormData({
                                                                            ...formData,
                                                                            state: e.target.value.toUpperCase(),
                                                                        })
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
                                                        <Pencil className="size-3 text-on-surface-variant/40 group-hover:text-tertiary transition-opacity opacity-0 group-hover:opacity-100 shrink-0" />
                                                    </div>
                                                )}
                                                <p className="text-[11px] text-on-surface-variant mt-0.5">
                                                    Região de atendimento comercial
                                                </p>
                                            </div>

                                            {/* Track 3: Tipo de Instalação (alinhado com Telefone / WhatsApp) */}
                                            <div className="min-w-0 text-xs">
                                                <Label className="block text-[10px] font-mono uppercase tracking-wider text-on-surface-variant mb-1">
                                                    Tipo de Instalação
                                                </Label>
                                                {editingField === 'installation_type' ? (
                                                    <div className="flex items-center gap-1 animate-in fade-in">
                                                        <select
                                                            autoFocus
                                                            value={formData.installation_type}
                                                            onChange={(e) =>
                                                                setFormData({
                                                                    ...formData,
                                                                    installation_type: e.target.value as CommercialOpportunity['installation_type'],
                                                                })
                                                            }
                                                            onKeyDown={handleFieldKeyDown}
                                                            className="w-full h-8 rounded-xl border border-border-subtle bg-surface-container-high px-2 text-xs text-on-surface font-semibold focus:border-primary outline-none"
                                                        >
                                                            <option value="">Não informado</option>
                                                            <option value="Telhado Metálico">Telhado Metálico</option>
                                                            <option value="Telhado Cerâmico">Telhado Cerâmico</option>
                                                            <option value="Fibrocimento">Fibrocimento</option>
                                                            <option value="Solo">Solo (Usina)</option>
                                                            <option value="Carport">Carport Solar</option>
                                                        </select>
                                                        <InlineFieldActions onSave={handleSaveEdits} onCancel={handleCancelEdits} compact />
                                                    </div>
                                                ) : (
                                                    <div
                                                        onDoubleClick={() => setEditingField('installation_type')}
                                                        title="Duplo clique para editar o tipo de instalação"
                                                        className="group cursor-pointer flex items-center justify-between gap-2 hover:bg-surface-container/60 rounded px-1.5 py-0.5 -mx-1.5 transition-colors min-h-6"
                                                    >
                                                        {formData.installation_type ? (
                                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-medium text-on-surface bg-surface-container border border-border-glass/60 truncate">
                                                                {formData.installation_type}
                                                            </span>
                                                        ) : (
                                                            <span className="text-xs text-on-surface-variant/60 italic">
                                                                Não informado
                                                            </span>
                                                        )}
                                                        <Pencil className="size-3 text-on-surface-variant/40 group-hover:text-tertiary transition-opacity opacity-0 group-hover:opacity-100 shrink-0" />
                                                    </div>
                                                )}
                                            </div>

                                            {/* Track 4: Área Estimada (alinhado com E-mail Corporativo) */}
                                            <div className="min-w-0 text-xs">
                                                <span className="block text-[10px] font-mono uppercase tracking-wider text-on-surface-variant mb-1">
                                                    Área Estimada
                                                </span>
                                                {formData.estimated_kwp > 0 ? (
                                                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 min-h-6">
                                                        <span className="font-mono text-xs sm:text-sm font-bold text-on-surface">
                                                            ~{Math.round(formData.estimated_kwp * 6.5)} m²{' '}
                                                            <span className="font-normal text-on-surface-variant">útil</span>
                                                        </span>
                                                        <span className="text-[11px] font-mono text-on-surface-variant truncate">
                                                            • ~{estimatedModulesCount} mód. 585W
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center min-h-6">
                                                        <span className="text-xs text-on-surface-variant/60 italic">A definir</span>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Track 5: Rodapé alinhado */}
                                            <div className="pt-2.5 border-t border-border-subtle flex items-center justify-between gap-2 text-[11px]">
                                                <span className="text-on-surface-variant shrink-0">Distribuidora:</span>
                                                <button
                                                    type="button"
                                                    onClick={() => setActiveTab('unidade_consumidora')}
                                                    className="font-mono text-[11px] text-on-surface/85 hover:text-primary bg-surface-container px-2 py-0.5 rounded border border-border-subtle hover:border-primary/40 transition-colors truncate cursor-pointer"
                                                    title="Abrir aba Dados UC & Fatura"
                                                >
                                                    {formData.distributor || formData.tariff_class
                                                        ? [
                                                              formData.distributor,
                                                              formData.tariff_class
                                                                  ? `${formData.tariff_class.split(' ')[0]} ${formData.tariff_class.split(' ')[1] || ''}`.trim()
                                                                  : '',
                                                          ]
                                                              .filter(Boolean)
                                                              .join(' • ')
                                                        : 'A definir'}
                                                </button>
                                            </div>
                                        </div>
                                    </section>

                                    {/* Card 3: Notas & Observações Internas da Negociação */}
                                    <article className="bg-surface-container-low rounded-xl p-5 border border-border-subtle shadow-xs">
                                        <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-border-subtle">
                                            <div className="flex items-center gap-2 text-on-surface font-semibold text-sm min-w-0">
                                                <FileText className="size-4 text-primary shrink-0" />
                                                <h2>Notas & Observações Internas da Negociação</h2>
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
                                                    ariaLabel="Notas e observações internas da negociação"
                                                    placeholder="Escreva observações da negociação, próximos passos ou digite '1. ' / '- ' para listas automáticas..."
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
                                                title="Duplo clique para editar as anotações"
                                                className="group cursor-pointer bg-surface-container-lowest p-4 rounded-lg border-l-2 border-tertiary border-y border-r border-border-subtle hover:bg-surface-container/60 transition-colors relative"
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
                                                        Nenhuma observação registrada. Clique em Editar ou dê um duplo clique para adicionar.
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

                            {/* ABA 2: DADOS UC & FATURA (EDITÁVEL INDIVIDUALMENTE) */}
                            {activeTab === 'unidade_consumidora' && (
                                <div role="tabpanel" aria-labelledby="crm-tab-unidade_consumidora" className="space-y-4">
                                    <article className="bg-surface-container-low rounded-xl p-5 border border-border-subtle space-y-4 shadow-xs">
                                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-3">
                                            <div className="flex items-center gap-2 text-warning font-semibold text-sm">
                                                <Zap className="size-4 shrink-0" />
                                                <h2>Dados Elétricos da Unidade Consumidora (RF1.3)</h2>
                                            </div>
                                            <span className="text-[10px] font-mono bg-warning-container text-on-warning-container border border-warning-border px-2.5 py-0.5 rounded">
                                                Regulatória ANEEL 14.300
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                                            {/* Distribuidora */}
                                            <div className="bg-surface-container-lowest p-3.5 rounded-lg border border-border-subtle min-w-0">
                                                <Label className="text-on-surface-variant text-[10px] font-mono uppercase tracking-wider block mb-1.5">
                                                    Distribuidora de Energia
                                                </Label>
                                                {editingField === 'distributor' ? (
                                                    <div className="flex items-center gap-1 animate-in fade-in mt-1">
                                                        <Input
                                                            autoFocus
                                                            value={formData.distributor}
                                                            onChange={(e) =>
                                                                setFormData({ ...formData, distributor: e.target.value })
                                                            }
                                                            onKeyDown={handleFieldKeyDown}
                                                            placeholder="Ex: CPFL Paulista"
                                                            className="h-8 text-xs bg-surface-container-high"
                                                        />
                                                        <InlineFieldActions onSave={handleSaveEdits} onCancel={handleCancelEdits} compact />
                                                    </div>
                                                ) : (
                                                    <div
                                                        onDoubleClick={() => setEditingField('distributor')}
                                                        title="Duplo clique para editar a distribuidora"
                                                        className="group cursor-pointer flex items-center justify-between gap-1 hover:bg-surface-container/60 rounded p-1 -m-1 transition-colors mt-1"
                                                    >
                                                        <span className={`block text-sm truncate ${formData.distributor ? 'font-semibold text-on-surface' : 'text-on-surface-variant/60 italic'}`}>
                                                            {formData.distributor || 'Não informado'}
                                                        </span>
                                                        <Pencil className="size-3 text-on-surface-variant/40 group-hover:text-warning transition-opacity opacity-0 group-hover:opacity-100 shrink-0" />
                                                    </div>
                                                )}
                                            </div>

                                            {/* Código da UC */}
                                            <div className="bg-surface-container-lowest p-3.5 rounded-lg border border-border-subtle min-w-0">
                                                <Label className="text-on-surface-variant text-[10px] font-mono uppercase tracking-wider block mb-1.5">
                                                    Código da UC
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
                                                            placeholder="Ex: UC-93821"
                                                            className="h-8 text-xs font-mono font-bold text-primary bg-surface-container-high"
                                                        />
                                                        <InlineFieldActions onSave={handleSaveEdits} onCancel={handleCancelEdits} compact />
                                                    </div>
                                                ) : (
                                                    <div
                                                        onDoubleClick={() => setEditingField('consumer_unit_code')}
                                                        title="Duplo clique para editar o código da UC"
                                                        className="group cursor-pointer flex items-center justify-between gap-1 hover:bg-surface-container/60 rounded p-1 -m-1 transition-colors mt-1"
                                                    >
                                                        <span className={`block text-sm truncate ${formData.consumer_unit_code ? 'font-mono font-bold text-primary' : 'text-on-surface-variant/60 italic'}`}>
                                                            {formData.consumer_unit_code || 'Não informado'}
                                                        </span>
                                                        <Pencil className="size-3 text-on-surface-variant/40 group-hover:text-primary transition-opacity opacity-0 group-hover:opacity-100 shrink-0" />
                                                    </div>
                                                )}
                                            </div>

                                            {/* Subgrupo Tarifário */}
                                            <div className="bg-surface-container-lowest p-3.5 rounded-lg border border-border-subtle min-w-0">
                                                <Label className="text-on-surface-variant text-[10px] font-mono uppercase tracking-wider block mb-1.5">
                                                    Subgrupo Tarifário
                                                </Label>
                                                {editingField === 'tariff_class' ? (
                                                    <div className="flex items-center gap-1 animate-in fade-in mt-1">
                                                        <select
                                                            autoFocus
                                                            value={formData.tariff_class}
                                                            onChange={(e) =>
                                                                setFormData({ ...formData, tariff_class: e.target.value })
                                                            }
                                                            onKeyDown={handleFieldKeyDown}
                                                            className="w-full h-8 rounded-xl border border-border-subtle bg-surface-container-high px-2 text-xs text-on-surface font-semibold focus:border-primary outline-none"
                                                        >
                                                            <option value="">Não informado</option>
                                                            <option value="Grupo B3 (Comercial BT)">Grupo B3 (Comercial BT)</option>
                                                            <option value="Grupo A4 (Verde Comercial)">Grupo A4 (Verde Comercial)</option>
                                                            <option value="Grupo A4 (Azul)">Grupo A4 (Azul)</option>
                                                            <option value="Grupo B1 (Residencial)">Grupo B1 (Residencial)</option>
                                                            <option value="Grupo B2 (Rural)">Grupo B2 (Rural)</option>
                                                        </select>
                                                        <InlineFieldActions onSave={handleSaveEdits} onCancel={handleCancelEdits} compact />
                                                    </div>
                                                ) : (
                                                    <div
                                                        onDoubleClick={() => setEditingField('tariff_class')}
                                                        title="Duplo clique para editar a classe e subgrupo"
                                                        className="group cursor-pointer flex items-center justify-between gap-1 hover:bg-surface-container/60 rounded p-1 -m-1 transition-colors mt-1"
                                                    >
                                                        <span className={`block text-sm truncate ${formData.tariff_class ? 'font-medium text-on-surface' : 'text-on-surface-variant/60 italic'}`}>
                                                            {formData.tariff_class || 'Não informado'}
                                                        </span>
                                                        <Pencil className="size-3 text-on-surface-variant/40 group-hover:text-warning transition-opacity opacity-0 group-hover:opacity-100 shrink-0" />
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                                            {/* Consumo Médio */}
                                            <div className="bg-surface-container-lowest p-3.5 rounded-lg border border-border-subtle min-w-0">
                                                <Label className="text-on-surface-variant text-[10px] font-mono uppercase tracking-wider block mb-1.5">
                                                    Consumo Médio Faturado
                                                </Label>
                                                {editingField === 'consumption_kwh_uc' ? (
                                                    <div className="flex items-center gap-1 animate-in fade-in mt-1">
                                                        <Input
                                                            type="number"
                                                            autoFocus
                                                            value={formData.consumption_kwh}
                                                            onChange={(e) =>
                                                                setFormData({ ...formData, consumption_kwh: Number(e.target.value) })
                                                            }
                                                            onKeyDown={handleFieldKeyDown}
                                                            className="h-8 text-xs font-mono font-bold text-warning bg-surface-container-high"
                                                        />
                                                        <InlineFieldActions onSave={handleSaveEdits} onCancel={handleCancelEdits} compact />
                                                    </div>
                                                ) : (
                                                    <div
                                                        onDoubleClick={() => setEditingField('consumption_kwh_uc')}
                                                        title="Duplo clique para editar o consumo faturado"
                                                        className="group cursor-pointer flex items-center justify-between gap-1 hover:bg-surface-container/60 rounded p-1 -m-1 transition-colors mt-1"
                                                    >
                                                        <span className="font-mono font-bold text-warning text-sm block">
                                                            {formData.consumption_kwh.toLocaleString('pt-BR')} kWh/mês
                                                        </span>
                                                        <Pencil className="size-3 text-on-surface-variant/40 group-hover:text-warning transition-opacity opacity-0 group-hover:opacity-100 shrink-0" />
                                                    </div>
                                                )}
                                            </div>

                                            {/* Demanda Contratada */}
                                            <div className="bg-surface-container-lowest p-3.5 rounded-lg border border-border-subtle min-w-0">
                                                <Label className="text-on-surface-variant text-[10px] font-mono uppercase tracking-wider block mb-1.5">
                                                    Demanda Contratada / Padrão
                                                </Label>
                                                {editingField === 'contracted_demand' ? (
                                                    <div className="flex items-center gap-1 animate-in fade-in mt-1">
                                                        <Input
                                                            autoFocus
                                                            value={formData.contracted_demand}
                                                            onChange={(e) =>
                                                                setFormData({ ...formData, contracted_demand: e.target.value })
                                                            }
                                                            onKeyDown={handleFieldKeyDown}
                                                            placeholder="Ex: 75 kW ou Trifásico 100A"
                                                            className="h-8 text-xs font-mono bg-surface-container-high"
                                                        />
                                                        <InlineFieldActions onSave={handleSaveEdits} onCancel={handleCancelEdits} compact />
                                                    </div>
                                                ) : (
                                                    <div
                                                        onDoubleClick={() => setEditingField('contracted_demand')}
                                                        title="Duplo clique para editar a demanda contratada"
                                                        className="group cursor-pointer flex items-center justify-between gap-1 hover:bg-surface-container/60 rounded p-1 -m-1 transition-colors mt-1"
                                                    >
                                                        <span className="font-mono text-on-surface text-sm block truncate">
                                                            {formData.contracted_demand}
                                                        </span>
                                                        <Pencil className="size-3 text-on-surface-variant/40 group-hover:text-warning transition-opacity opacity-0 group-hover:opacity-100 shrink-0" />
                                                    </div>
                                                )}
                                            </div>

                                            {/* Autossuficiência */}
                                            <div className="bg-surface-container-lowest p-3.5 rounded-lg border border-border-subtle min-w-0">
                                                <span className="text-on-surface-variant text-[10px] font-mono uppercase tracking-wider block">
                                                    Autossuficiência Estimada
                                                </span>
                                                <span className="font-mono text-tertiary text-sm mt-2 block font-bold">
                                                    95% de Compensação Solar
                                                </span>
                                            </div>
                                        </div>
                                    </article>
                                </div>
                            )}

                            {/* ABA 3: PROPOSTAS COMERCIAIS REAIS & GERADOR PDF A4 */}
                            {activeTab === 'propostas' && (
                                <div role="tabpanel" aria-labelledby="crm-tab-propostas" className="space-y-4">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                        <div>
                                            <h4 className="text-xs font-semibold text-on-surface">
                                                Propostas Técnico-Comerciais ({proposals.length})
                                            </h4>
                                            <p className="text-[11px] text-on-surface-variant">
                                                Gere propostas reais em formato A4 (7 páginas) com gráficos dinâmicos a partir dos dados desta oportunidade.
                                            </p>
                                        </div>
                                        <Button
                                            type="button"
                                            variant="sunrise"
                                            size="sm"
                                            onClick={() => {
                                                setEditingProposal(null);
                                                setIsProposalEditorOpen(true);
                                            }}
                                            className="h-8 text-xs gap-1.5 shadow-sm shrink-0"
                                        >
                                            <Sun className="size-3.5" />
                                            <span>Nova Proposta</span>
                                        </Button>
                                    </div>

                                    {proposals.length === 0 ? (
                                        <div className="bg-surface-container-low/70 rounded-xl p-8 border border-dashed border-border-glass/70 text-center space-y-3">
                                            <div className="size-11 rounded-full bg-surface-container-high border border-border-subtle flex items-center justify-center mx-auto text-primary">
                                                <FileText className="size-5" />
                                            </div>
                                            <div className="space-y-1 max-w-md mx-auto">
                                                <p className="text-xs font-semibold text-on-surface">
                                                    Nenhuma proposta gerada para esta oportunidade
                                                </p>
                                                <p className="text-[11px] text-on-surface-variant leading-relaxed">
                                                    Clique abaixo para configurar a quantidade de placas, inversores e investimento e gerar a proposta comercial completa em PDF A4 para impressão.
                                                </p>
                                            </div>
                                            <Button
                                                type="button"
                                                variant="sunrise"
                                                size="sm"
                                                onClick={() => {
                                                    setEditingProposal(null);
                                                    setIsProposalEditorOpen(true);
                                                }}
                                                className="h-8.5 px-4 text-xs gap-1.5"
                                            >
                                                <Sun className="size-3.5" />
                                                <span>Gerar Primeira Proposta</span>
                                            </Button>
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                                            {proposals.map((proposal) => {
                                                const isApproved = proposal.status === 'Aprovada';
                                                const isBusy = proposalActionBusyId === proposal.id;

                                                return (
                                                    <div
                                                        key={proposal.id}
                                                        className={`bg-surface-container-low rounded-xl p-5 border shadow-xs flex flex-col justify-between transition-all ${
                                                            isApproved
                                                                ? 'border-tertiary/50 ring-1 ring-tertiary/20'
                                                                : 'border-border-subtle hover:border-border-glass'
                                                        }`}
                                                    >
                                                        <div className="space-y-3">
                                                            <div className="flex items-start justify-between gap-2">
                                                                <div className="min-w-0">
                                                                    <span className="font-mono font-bold text-primary text-[11px] block">
                                                                        {proposal.code}
                                                                    </span>
                                                                    <h5 className="font-semibold text-on-surface text-xs truncate" title={proposal.option_name}>
                                                                        {proposal.option_name}
                                                                    </h5>
                                                                </div>
                                                                <span
                                                                    className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full border shrink-0 ${
                                                                        isApproved
                                                                            ? 'text-tertiary bg-secondary-container border-tertiary/30'
                                                                            : proposal.status === 'Enviada'
                                                                              ? 'text-primary bg-primary/10 border-primary/30'
                                                                              : 'text-on-surface-variant bg-surface-container border-border-subtle'
                                                                    }`}
                                                                >
                                                                    {proposal.status}
                                                                </span>
                                                            </div>

                                                            <div className="text-lg font-bold text-on-surface font-mono tabular-nums">
                                                                {formatCurrency(proposal.total_amount)}
                                                            </div>

                                                            <div className="grid grid-cols-2 gap-2 text-[11px] text-on-surface-variant pt-2.5 border-t border-border-subtle">
                                                                <span>
                                                                    Potência:{' '}
                                                                    <strong className="text-primary font-mono">
                                                                        {proposal.system_kwp.toFixed(2).replace('.', ',')} kWp
                                                                    </strong>
                                                                </span>
                                                                <span>
                                                                    Geração:{' '}
                                                                    <strong className="text-on-surface font-mono">
                                                                        {Math.round(proposal.estimated_monthly_generation_kwh).toLocaleString('pt-BR')} kWh
                                                                    </strong>
                                                                </span>
                                                                <span>
                                                                    Placas:{' '}
                                                                    <strong className="text-on-surface font-mono">
                                                                        {proposal.module_count} un ({proposal.module_power_w}W)
                                                                    </strong>
                                                                </span>
                                                                <span>
                                                                    Inversores:{' '}
                                                                    <strong className="text-on-surface font-mono">
                                                                        {proposal.inverter_count} un
                                                                    </strong>
                                                                </span>
                                                                <span>
                                                                    Payback:{' '}
                                                                    <strong className="text-tertiary font-mono">
                                                                        {proposal.payback_months > 0 ? `${proposal.payback_months} meses` : '—'}
                                                                    </strong>
                                                                </span>
                                                                <span>
                                                                    Área:{' '}
                                                                    <strong className="text-on-surface font-mono">
                                                                        {proposal.area_m2.toFixed(1).replace('.', ',')} m²
                                                                    </strong>
                                                                </span>
                                                            </div>
                                                        </div>

                                                        <div className="mt-4 pt-3 border-t border-border-subtle flex flex-wrap items-center justify-between gap-1.5">
                                                            <div className="flex items-center gap-1">
                                                                {!isApproved && (
                                                                    <Button
                                                                        type="button"
                                                                        variant="ghost"
                                                                        size="sm"
                                                                        disabled={isBusy}
                                                                        onClick={() => handleApproveProposal(proposal.id)}
                                                                        className="h-7 px-2 text-[11px] text-tertiary hover:bg-tertiary/10 gap-1"
                                                                        title="Aprovar proposta e sincronizar na oportunidade"
                                                                    >
                                                                        <Award className="size-3" />
                                                                        <span>Aprovar</span>
                                                                    </Button>
                                                                )}
                                                                <Button
                                                                    type="button"
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    disabled={isBusy}
                                                                    onClick={() => {
                                                                        setEditingProposal(proposal);
                                                                        setIsProposalEditorOpen(true);
                                                                    }}
                                                                    className="h-7 w-7 p-0 text-on-surface-variant hover:text-primary"
                                                                    title="Editar proposta"
                                                                    aria-label={`Editar proposta ${proposal.code}`}
                                                                >
                                                                    <Pencil className="size-3" />
                                                                </Button>
                                                                <Button
                                                                    type="button"
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    disabled={isBusy}
                                                                    onClick={() => handleDeleteProposal(proposal.id)}
                                                                    className="h-7 w-7 p-0 text-on-surface-variant hover:text-destructive"
                                                                    title="Excluir proposta"
                                                                    aria-label={`Excluir proposta ${proposal.code}`}
                                                                >
                                                                    <Trash2 className="size-3" />
                                                                </Button>
                                                            </div>

                                                            <a
                                                                href={proposal.print_url}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md text-[11px] font-semibold bg-primary/15 text-primary border border-primary/35 hover:bg-primary hover:text-white transition-colors"
                                                                title="Abrir proposta A4 de 7 páginas para imprimir / salvar PDF"
                                                            >
                                                                <Printer className="size-3" />
                                                                <span>Imprimir / PDF</span>
                                                            </a>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* ABA 4: ANEXOS & DOCUMENTOS DE INTERESSE */}
                            {activeTab === 'anexos' && (
                                <div role="tabpanel" aria-labelledby="crm-tab-anexos" className="space-y-4">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                        <div>
                                            <h4 className="text-xs font-semibold text-on-surface">
                                                Documentos & Anexos da Oportunidade
                                            </h4>
                                            <p className="text-[11px] text-on-surface-variant">
                                                Contas de luz, fotos de vistoria, PDFs, planilhas ou qualquer documento em qualquer formato.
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

                                    {/* Seletor rápido de categoria para o próximo envio */}
                                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                                        <span className="text-on-surface-variant mr-1">Categoria:</span>
                                        <button
                                            type="button"
                                            onClick={() => setSelectedCategory('auto')}
                                            className={`px-2.5 py-1 rounded-md border transition-colors cursor-pointer ${selectedCategory === 'auto'
                                                    ? 'bg-primary/15 text-primary border-primary/40 font-semibold'
                                                    : 'bg-surface-container-low text-on-surface-variant border-border-subtle hover:text-on-surface'
                                                }`}
                                        >
                                            Automático
                                        </button>
                                        {ATTACHMENT_CATEGORIES.map((category) => (
                                            <button
                                                key={category}
                                                type="button"
                                                onClick={() => setSelectedCategory(category)}
                                                className={`px-2.5 py-1 rounded-md border transition-colors cursor-pointer ${selectedCategory === category
                                                        ? 'bg-primary/15 text-primary border-primary/40 font-semibold'
                                                        : 'bg-surface-container-low text-on-surface-variant border-border-subtle hover:text-on-surface'
                                                    }`}
                                            >
                                                {category}
                                            </button>
                                        ))}
                                    </div>

                                    {/* Área de Upload (Drag & Drop + Clique) */}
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
                                        className={`rounded-xl p-5 border border-dashed transition-all cursor-pointer text-center flex flex-col items-center justify-center gap-2 ${isDraggingFiles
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
                                            aria-label="Selecionar arquivos para anexar"
                                        />
                                        <div className="size-10 rounded-full bg-surface-container-high border border-border-subtle flex items-center justify-center text-primary">
                                            <Upload className="size-4" />
                                        </div>
                                        <div className="space-y-0.5">
                                            <p className="text-xs font-semibold text-on-surface">
                                                Clique para selecionar ou arraste os documentos aqui
                                            </p>
                                            <p className="text-[11px] text-on-surface-variant">
                                                Aceita qualquer formato: fotos de contas de luz, PDFs, DOCX, planilhas, imagens ou arquivos técnicos.
                                            </p>
                                        </div>
                                    </div>

                                    {/* Lista de Anexos */}
                                    {attachments.length === 0 ? (
                                        <div className="bg-surface-container-low/60 rounded-xl p-6 border border-border-subtle text-center space-y-1.5">
                                            <Paperclip className="size-5 text-on-surface-variant/60 mx-auto" />
                                            <p className="text-xs font-medium text-on-surface-variant">
                                                Nenhum documento anexado ainda
                                            </p>
                                            <p className="text-[11px] text-on-surface-variant/75">
                                                Adicione contas de energia, fotos do telhado ou documentos do cliente acima.
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="space-y-2.5">
                                            {attachments.map((item) => {
                                                const isImage = item.type.startsWith('image/');
                                                const isPdf = item.type === 'application/pdf' || item.name.toLowerCase().endsWith('.pdf');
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
                                                                    className="inline-flex items-center justify-center h-8 w-8 rounded-md text-on-surface-variant hover:text-tertiary hover:bg-surface-container-high transition-colors"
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

                {/* RODAPÉ FIXO DE AÇÕES DO FUNIL */}
                <footer className="px-6 sm:px-7 py-3.5 border-t border-border-subtle bg-surface-container-lowest shrink-0 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-start">
                        {onUpdateStage && opportunity.stage !== 'Perdido' && opportunity.stage !== 'Contrato Assinado' && (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => onUpdateStage(opportunity.id, 'Perdido')}
                                className="h-8.5 px-3 text-xs text-on-surface-variant hover:text-destructive gap-1.5"
                                title="Desqualificar ou mover oportunidade para Perdido"
                            >
                                <XCircle className="size-3.5" />
                                <span>Desqualificar</span>
                            </Button>
                        )}
                    </div>

                    <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
                        {onUpdateStage && opportunity.stage === 'Prospecção' && (
                            <Button
                                variant="emerald"
                                size="sm"
                                onClick={() => onUpdateStage(opportunity.id, 'Visita Técnica')}
                                className="flex-1 sm:flex-initial h-9 px-4 text-xs gap-1.5"
                            >
                                <CalendarCheck className="size-3.5" />
                                <span>Agendar Vistoria</span>
                            </Button>
                        )}

                        {onUpdateStage &&
                            opportunity.stage !== 'Prospecção' &&
                            opportunity.stage !== 'Contrato Assinado' &&
                            opportunity.stage !== 'Perdido' && (
                                <Button
                                    variant="emerald"
                                    size="sm"
                                    onClick={() => onUpdateStage(opportunity.id, 'Contrato Assinado')}
                                    className="flex-1 sm:flex-initial h-9 px-4 text-xs gap-1.5"
                                >
                                    <Sparkles className="size-3.5" />
                                    <span>Fechar Contrato</span>
                                </Button>
                            )}

                        <Button
                            type="button"
                            variant="sunrise"
                            size="sm"
                            onClick={() => {
                                setEditingProposal(null);
                                setIsProposalEditorOpen(true);
                            }}
                            className="flex-1 sm:flex-initial h-9 px-5 text-xs font-bold gap-2"
                        >
                            <Sun className="size-3.5" />
                            <span>Gerar Nova Proposta</span>
                        </Button>
                    </div>
                </footer>
            </SheetContent>

            {/* Gerador / Editor de Propostas Técnico-Comerciais (PDF A4) */}
            <ProposalSimulatorSheet
                opportunity={opportunity}
                editingProposal={editingProposal}
                open={isProposalEditorOpen}
                onOpenChange={(nextOpen) => {
                    setIsProposalEditorOpen(nextOpen);
                    if (!nextOpen) {
                        setEditingProposal(null);
                    }
                }}
                onOpportunityUpdated={(synced) => {
                    onSyncOpportunity?.(synced);
                    setActiveTab('propostas');
                }}
            />

            {/* Modal de Pré-visualização de Anexos (Imagens e PDFs) */}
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
        </Sheet>
    );
}
