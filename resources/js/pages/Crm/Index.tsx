import { useState, useMemo, useRef, useEffect } from 'react';
import { PageHeader } from '@/components/page-header';
import { ProposalSimulatorSheet } from './ProposalSimulatorSheet';
import { OpportunityDetailSheet } from './OpportunityDetailSheet';
import { StatusPill } from '@/components/ui/status-pill';
import { InsightCard } from '@/components/ui/insight-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RichTextEditor } from '@/components/ui/rich-text-editor';
import { ViewSwitcher, type ViewMode } from '@/components/ui/view-switcher';
import { OpportunityFolderCard } from './OpportunityFolderCard';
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
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Sun,
    Zap,
    ArrowUpRight,
    TrendingUp,
    Search,
    Building2,
    Plus,
    ChevronRight,
    ChevronDown,
    Filter,
    Sparkles,
    CheckCircle2,
    XCircle,
    UserCheck,
    Briefcase,
    Calendar,
    Phone,
    AlertCircle,
    Archive,
    ArchiveRestore,
} from 'lucide-react';

export type CrmStageId =
    | 'Prospecção'
    | 'Visita Técnica'
    | 'Proposta Enviada'
    | 'Negociação'
    | 'Contrato Assinado'
    | 'Perdido';

export type CrmLeadSource =
    | 'Indicação'
    | 'Inbound'
    | 'Outbound'
    | 'Parceiro'
    | 'Evento'
    | 'Outro';

export const CRM_LEAD_SOURCES: Array<{ value: CrmLeadSource; label: string }> = [
    { value: 'Indicação', label: 'Indicação' },
    { value: 'Inbound', label: 'Inbound (Site / Tráfego Pago)' },
    { value: 'Outbound', label: 'Outbound (Prospecção Ativa)' },
    { value: 'Parceiro', label: 'Parceiro / Representante' },
    { value: 'Evento', label: 'Evento / Feira' },
    { value: 'Outro', label: 'Outro' },
];

export interface OpportunityAttachment {
    id: number;
    name: string;
    size: number;
    type: string;
    category: 'Conta de Luz' | 'Foto / Vistoria' | 'Documento / PDF' | 'Outro';
    uploaded_at: string;
    uploaded_by: string;
    url?: string;
}

export interface OpportunityActivityItem {
    id: number;
    type: 'system' | 'note' | 'edit' | 'stage_change' | 'attachment' | 'archive' | 'proposal' | string;
    description: string;
    author: string;
    created_at: string;
    created_at_iso?: string | null;
}

export interface CommercialProposalItem {
    id: number;
    opportunity_id: number;
    code: string;
    option_name: string;
    client_name: string;
    city: string;
    state: string;
    proposal_date: string;
    validity_days: number;
    consumption_kwh: number;
    system_kwp: number;
    estimated_monthly_generation_kwh: number;
    area_m2: number;
    area_per_module_m2: number;
    module_brand: string;
    module_power_w: number;
    module_count: number;
    inverter_brand: string;
    inverter_model: string;
    inverter_type: string;
    inverter_count: number;
    string_box_count: number;
    transformer_count: number | null;
    total_amount: number;
    tariff_kwh: number;
    annual_adjustment_pct: number;
    application_horizon_months: number;
    grace_period_months: number;
    application_type: string;
    monthly_interest_pct: number;
    monthly_savings: number;
    payback_months: number;
    status: 'Em Análise' | 'Enviada' | 'Aprovada' | 'Não Selecionada' | string;
    print_url: string;
    created_at: string;
}

export interface CommercialOpportunity {
    id: number;
    code: string;
    client_name: string;
    city: string;
    state: string;
    consumption_kwh: number;
    estimated_kwp: number;
    module_count?: number | null;
    module_power_w?: number | null;
    inverter_count?: number | null;
    estimated_value: number;
    stage: CrmStageId;
    lead_source: CrmLeadSource | string;
    contact_name?: string;
    contact_phone?: string;
    contact_email?: string;
    consumer_unit_code?: string;
    distributor?: string;
    tariff_class?: string;
    contracted_demand?: string;
    installation_type?: 'Solo' | 'Telhado Cerâmico' | 'Telhado Metálico' | 'Fibrocimento' | 'Carport' | '';
    notes?: string;
    attachments?: OpportunityAttachment[];
    activities?: OpportunityActivityItem[];
    proposals?: CommercialProposalItem[];
    is_archived?: boolean;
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
        dotColor: 'bg-warning',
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

export interface CrmIndexProps {
    initialOpportunities?: CommercialOpportunity[];
    storageProvider?: string;
}

function getCsrfToken(): string {
    return (
        (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || ''
    );
}

export default function CrmIndex({ initialOpportunities }: CrmIndexProps) {
    const [opportunities, setOpportunities] = useState<CommercialOpportunity[]>(
        initialOpportunities !== undefined ? initialOpportunities : INITIAL_OPPORTUNITIES
    );
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedListFilters, setSelectedListFilters] = useState<Array<CrmStageId | 'arquivadas'>>([]);
    const [viewMode, setViewMode] = useState<ViewMode>('kanban');
    const [dragOverStage, setDragOverStage] = useState<CrmStageId | null>(null);
    const [draggedOpportunityId, setDraggedOpportunityId] = useState<number | null>(null);
    const [isNewOpportunityModalOpen, setIsNewOpportunityModalOpen] = useState(false);
    const [selectedOpportunity, setSelectedOpportunity] = useState<CommercialOpportunity | null>(null);
    const [detailInitialTab, setDetailInitialTab] = useState<'visao_geral' | 'propostas' | 'anexos'>('visao_geral');

    // Form para Nova Oportunidade
    const [newClientName, setNewClientName] = useState('');
    const [newConsumption, setNewConsumption] = useState('');
    const [newContactName, setNewContactName] = useState('');
    const [newContactPhone, setNewContactPhone] = useState('');
    const [newContactEmail, setNewContactEmail] = useState('');
    const [newCity, setNewCity] = useState('');
    const [newState, setNewState] = useState('');
    const [newLeadSource, setNewLeadSource] = useState<CrmLeadSource | ''>('');
    const [newInstallationType, setNewInstallationType] = useState<NonNullable<CommercialOpportunity['installation_type']>>('');
    const [newNotes, setNewNotes] = useState('');
    const [formTouched, setFormTouched] = useState<Record<string, boolean>>({});
    const [formSubmitted, setFormSubmitted] = useState(false);

    const newClientNameRef = useRef<HTMLInputElement>(null);
    const newContactNameRef = useRef<HTMLInputElement>(null);
    const newContactPhoneRef = useRef<HTMLInputElement>(null);
    const newCityRef = useRef<HTMLInputElement>(null);
    const newStateRef = useRef<HTMLInputElement>(null);
    const newContactEmailRef = useRef<HTMLInputElement>(null);
    const newLeadSourceRef = useRef<HTMLSelectElement>(null);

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

    // Filtragem por busca, etapa e arquivamento (arquivados ocultos no Kanban, mantidos na Lista)
    const filteredOpportunities = useMemo(() => {
        return opportunities.filter((op) => {
            if (viewMode === 'kanban' && op.is_archived) {
                return false;
            }

            const matchesSearch =
                op.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                op.client_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                op.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (op.contact_name && op.contact_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
                op.sales_rep.name.toLowerCase().includes(searchTerm.toLowerCase());

            const matchesStage =
                viewMode === 'kanban' ||
                selectedListFilters.length === 0 ||
                selectedListFilters.some((filterKey) =>
                    filterKey === 'arquivadas'
                        ? Boolean(op.is_archived)
                        : op.stage === filterKey
                );

            return matchesSearch && matchesStage;
        });
    }, [opportunities, searchTerm, selectedListFilters, viewMode]);

    const toggleListFilter = (filterKey: CrmStageId | 'arquivadas', checked: boolean) => {
        setSelectedListFilters((prev) =>
            checked
                ? Array.from(new Set([...prev, filterKey]))
                : prev.filter((item) => item !== filterKey)
        );
    };

    // Métricas Executivas do Pipeline Comercial
    const metrics = useMemo(() => {
        const nonArchived = opportunities.filter((o) => !o.is_archived);
        const active = nonArchived.filter((o) => o.stage !== 'Perdido');
        const closed = nonArchived.filter((o) => o.stage === 'Contrato Assinado');

        const pipelineValue = active
            .filter((o) => o.stage !== 'Contrato Assinado')
            .reduce((acc, o) => acc + o.estimated_value, 0);

        const totalKwpInNegotiation = active
            .filter((o) => o.stage !== 'Contrato Assinado')
            .reduce((acc, o) => acc + o.estimated_kwp, 0);

        const conversionRate =
            nonArchived.length > 0
                ? ((closed.length / nonArchived.length) * 100).toFixed(1)
                : '0.0';

        const highPriorityCount = active.filter((o) => o.estimated_kwp >= 75.0).length;

        return {
            totalKwp: totalKwpInNegotiation.toFixed(1),
            pipelineValue: pipelineValue,
            conversionRate: `${conversionRate}%`,
            closedCount: closed.length,
            totalCount: nonArchived.length,
            activeCount: active.length,
            highPriorityCount,
        };
    }, [opportunities]);

    const handleArchiveOpportunity = async (opportunityId: number) => {
        setOpportunities((prev) =>
            prev.map((op) => (op.id === opportunityId ? { ...op, is_archived: true } : op))
        );
        try {
            const res = await fetch(`/api/crm/opportunities/${opportunityId}/archive`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                },
                body: JSON.stringify({ is_archived: true }),
            });
            if (res.ok) {
                const json = await res.json();
                if (json.opportunity) {
                    setOpportunities((prev) =>
                        prev.map((op) => (op.id === opportunityId ? json.opportunity : op))
                    );
                    setSelectedOpportunity((prev) =>
                        prev && prev.id === opportunityId ? json.opportunity : prev
                    );
                }
            }
        } catch {
            // Mantém atualização otimista em caso de indisponibilidade momentânea
        }
    };

    const handleUnarchiveOpportunity = async (opportunityId: number) => {
        setOpportunities((prev) =>
            prev.map((op) => (op.id === opportunityId ? { ...op, is_archived: false } : op))
        );
        try {
            const res = await fetch(`/api/crm/opportunities/${opportunityId}/archive`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                },
                body: JSON.stringify({ is_archived: false }),
            });
            if (res.ok) {
                const json = await res.json();
                if (json.opportunity) {
                    setOpportunities((prev) =>
                        prev.map((op) => (op.id === opportunityId ? json.opportunity : op))
                    );
                    setSelectedOpportunity((prev) =>
                        prev && prev.id === opportunityId ? json.opportunity : prev
                    );
                }
            }
        } catch {
            // Mantém atualização otimista em caso de indisponibilidade momentânea
        }
    };

    const handleStageTransition = async (opportunityId: number, targetStage: CrmStageId) => {
        setOpportunities((prev) =>
            prev.map((op) => (op.id === opportunityId ? { ...op, stage: targetStage } : op))
        );
        try {
            const res = await fetch(`/api/crm/opportunities/${opportunityId}/stage`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                },
                body: JSON.stringify({ stage: targetStage }),
            });
            if (res.ok) {
                const json = await res.json();
                if (json.opportunity) {
                    setOpportunities((prev) =>
                        prev.map((op) => (op.id === opportunityId ? json.opportunity : op))
                    );
                    setSelectedOpportunity((prev) =>
                        prev && prev.id === opportunityId ? json.opportunity : prev
                    );
                }
            }
        } catch {
            // Mantém atualização otimista
        }
    };

    const handleAdvanceStage = (op: CommercialOpportunity) => {
        const stageIndex = CRM_STAGES.findIndex((s) => s.id === op.stage);
        if (stageIndex >= 0 && stageIndex < CRM_STAGES.length - 2) {
            // Avança para a próxima etapa (não avança automaticamente para Perdido)
            handleStageTransition(op.id, CRM_STAGES[stageIndex + 1].id);
        }
    };

    const validateNewOpportunity = () => {
        const errors: Record<string, string> = {};

        if (!newClientName.trim()) {
            errors.clientName = 'Erro: Informe o nome da oportunidade.';
        }
        if (!newContactName.trim()) {
            errors.contactName = 'Erro: Informe o nome do contato.';
        }
        const phoneDigits = newContactPhone.replace(/\D/g, '');
        if (!newContactPhone.trim()) {
            errors.contactPhone = 'Erro: Informe o telefone de contato.';
        } else if (phoneDigits.length < 8) {
            errors.contactPhone = 'Erro: Informe um telefone válido com DDD.';
        }
        if (newContactEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newContactEmail.trim())) {
            errors.contactEmail = 'Erro: Informe um e-mail no formato nome@empresa.com.br.';
        }
        if (!newCity.trim()) {
            errors.city = 'Erro: Informe a cidade.';
        }
        if (!newState.trim()) {
            errors.state = 'Erro: Informe a UF.';
        } else if (!/^[A-Za-z]{2}$/.test(newState.trim())) {
            errors.state = 'Erro: UF deve conter 2 letras (ex: SP).';
        }
        if (!newLeadSource) {
            errors.leadSource = 'Erro: Selecione a origem do lead.';
        }

        return errors;
    };

    const resetNewOpportunityForm = () => {
        setNewClientName('');
        setNewConsumption('');
        setNewContactName('');
        setNewContactPhone('');
        setNewContactEmail('');
        setNewCity('');
        setNewState('');
        setNewLeadSource('');
        setNewInstallationType('');
        setNewNotes('');
        setFormTouched({});
        setFormSubmitted(false);
    };

    const handleCreateOpportunity = async (e?: React.FormEvent<HTMLFormElement>) => {
        e?.preventDefault();
        setFormSubmitted(true);

        const errors = validateNewOpportunity();
        if (Object.keys(errors).length > 0) {
            const firstErrorKey = Object.keys(errors)[0];
            const focusMap: Record<string, React.RefObject<HTMLInputElement | HTMLSelectElement | null>> = {
                clientName: newClientNameRef,
                contactName: newContactNameRef,
                contactPhone: newContactPhoneRef,
                contactEmail: newContactEmailRef,
                city: newCityRef,
                state: newStateRef,
                leadSource: newLeadSourceRef,
            };
            focusMap[firstErrorKey]?.current?.focus();
            return;
        }

        const nextId = Math.max(...opportunities.map((o) => o.id), 0) + 1;
        const code = `CRM-${String(nextId).padStart(4, '0')}`;
        const parsedConsumption = parseFloat(newConsumption);
        const hasConsumption = Number.isFinite(parsedConsumption) && parsedConsumption > 0;
        const consumption = hasConsumption ? parsedConsumption : 0;
        const kwp = hasConsumption ? parseFloat(((consumption / 30.0) / (4.5 * 0.78)).toFixed(1)) : 0;
        const val = hasConsumption ? Math.round(kwp * 3900) : 0;
        const selectedLeadSource = newLeadSource || 'Inbound';

        const payload = {
            client_name: newClientName.trim(),
            city: newCity.trim(),
            state: newState.trim().toUpperCase(),
            consumption_kwh: consumption,
            estimated_kwp: kwp,
            estimated_value: val,
            stage: 'Prospecção' as CrmStageId,
            lead_source: selectedLeadSource,
            contact_name: newContactName.trim(),
            contact_phone: newContactPhone.trim(),
            contact_email: newContactEmail.trim() || null,
            installation_type: newInstallationType || null,
            notes: newNotes.trim() || null,
        };

        let created: CommercialOpportunity = {
            id: nextId,
            code,
            ...payload,
            contact_email: newContactEmail.trim(),
            installation_type: newInstallationType,
            notes: newNotes.trim(),
            activities: [],
            sales_rep: { id: 1, name: 'Equipe Comercial', initials: 'EC' },
            created_at: new Date().toISOString().split('T')[0],
        };

        try {
            const res = await fetch('/api/crm/opportunities', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                },
                body: JSON.stringify(payload),
            });

            if (res.ok) {
                const json = await res.json();
                if (json.opportunity) {
                    created = json.opportunity;
                }
            }
        } catch {
            // fallback local caso offline
        }

        setOpportunities((prev) => [created, ...prev]);
        setIsNewOpportunityModalOpen(false);
        resetNewOpportunityForm();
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
                            opportunities={opportunities}
                            onOpportunityUpdated={(synced) => {
                                setOpportunities((prev) =>
                                    prev.map((item) => (item.id === synced.id ? synced : item))
                                );
                                setSelectedOpportunity((prev) =>
                                    prev && prev.id === synced.id ? synced : prev
                                );
                            }}
                            trigger={
                                <Button variant="glass" size="sm" className="h-8 px-3 text-xs gap-1.5">
                                    <Sun className="size-3.5 text-primary" />
                                    <span>Nova Proposta</span>
                                </Button>
                            }
                        />
                    </div>
                }
            />

            {/* Faixa de KPIs Executivos do Pipeline Comercial */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 shrink-0">
                <InsightCard
                    label="POTÊNCIA EM NEGOCIAÇÃO"
                    tag="DIMENSÃO"
                    value={metrics.totalKwp}
                    valueSuffix="kWp"
                    footerLabel="Carteira ativa:"
                    badgeText="+18.5% ciclo"
                    badgeIcon={TrendingUp}
                />

                <InsightCard
                    label="PIPELINE COMERCIAL"
                    tag="EST. TURNKEY"
                    value={formatCompactCurrency(metrics.pipelineValue).replace(/^R\$\s*/, '')}
                    valuePrefix="R$"
                    footerLabel="Em negociação:"
                    badgeText="+14.2%"
                    badgeIcon={TrendingUp}
                />

                <InsightCard
                    label="TAXA DE CONVERSÃO"
                    tag="FUNIL"
                    value={metrics.conversionRate}
                    footerLabel="Assinados / Total:"
                    badgeText={`${metrics.closedCount} de ${metrics.totalCount}`}
                    badgeIcon={ArrowUpRight}
                />

                <InsightCard
                    label="OPORTUNIDADES ATIVAS"
                    tag="QUALIFICAÇÃO"
                    value={metrics.activeCount}
                    footerLabel="Acima de 75 kWp:"
                    badgeText={`${metrics.highPriorityCount} alta potência`}
                    badgeIcon={Zap}
                />
            </div>

            {/* Barra de Filtros Rápidos e Alternador de Visão */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 bg-surface-container-low rounded-xl p-2.5 border border-border-subtle shrink-0 shadow-xs">
                {/* Input de Busca */}
                <div className="relative w-full sm:flex-1 sm:max-w-sm flex items-center bg-surface-container rounded-lg px-3 py-1 border border-border-subtle">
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
                                    <span className="px-1.5 py-0.2 rounded-full bg-surface-container-high font-mono text-[10px] text-on-surface-variant">
                                        {filteredOpportunities.length}
                                    </span>
                                    <ChevronDown className="size-3.5 opacity-70 shrink-0" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-64">
                                <DropdownMenuLabel className="flex items-center justify-between text-xs">
                                    <span>Etapas e Status</span>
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
                                {CRM_STAGES.map((st) => {
                                    const count = opportunities.filter((o) => o.stage === st.id).length;
                                    const isChecked = selectedListFilters.includes(st.id);

                                    return (
                                        <DropdownMenuCheckboxItem
                                            key={st.id}
                                            checked={isChecked}
                                            onSelect={(e) => e.preventDefault()}
                                            onCheckedChange={(checked) =>
                                                toggleListFilter(st.id, checked === true)
                                            }
                                            className="text-xs cursor-pointer"
                                        >
                                            <span className="flex items-center justify-between gap-2 w-full">
                                                <span className="flex items-center gap-2 min-w-0">
                                                    <span className={`size-2 rounded-full shrink-0 ${st.dotColor}`} />
                                                    <span className="truncate">{st.title}</span>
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
                                            {opportunities.filter((o) => o.is_archived).length}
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
                                                <span className="font-mono text-[10px] text-on-surface/70 font-semibold shrink-0">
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
                                                        <OpportunityFolderCard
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
                                                            opportunity={op}
                                                            proposalCount={op.proposals?.length ?? 0}
                                                            nextStage={nextStage}
                                                            onOpenDetails={(tab = 'visao_geral') => {
                                                                setDetailInitialTab(tab);
                                                                setSelectedOpportunity(op);
                                                            }}
                                                            onAdvanceStage={() => handleAdvanceStage(op)}
                                                            onArchive={() => handleArchiveOpportunity(op.id)}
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
                                    <TableRow
                                        key={op.id}
                                        onClick={() => setSelectedOpportunity(op)}
                                        className={`transition-colors cursor-pointer ${
                                            op.is_archived
                                                ? 'bg-surface-container-low/40 opacity-85 hover:bg-surface-container/60'
                                                : 'hover:bg-surface-container/60'
                                        }`}
                                    >
                                        <TableCell>
                                            <div className="flex items-center gap-1.5">
                                                <span className="font-mono font-bold text-primary text-xs">
                                                    {op.code}
                                                </span>
                                                {op.is_archived && (
                                                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-warning-container text-on-warning-container border border-warning-border">
                                                        <Archive className="size-2.5" />
                                                        Arquivada
                                                    </span>
                                                )}
                                            </div>
                                            <div className="font-medium text-on-surface text-xs leading-snug">
                                                {op.client_name}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-on-surface-variant text-xs font-light">
                                            {op.city}/{op.state}
                                        </TableCell>
                                        <TableCell className="font-mono text-on-surface text-xs">
                                            {op.consumption_kwh > 0 ? `${op.consumption_kwh.toLocaleString('pt-BR')} kWh/mês` : '—'}
                                        </TableCell>
                                        <TableCell className="font-mono font-semibold text-on-surface/85 text-xs">
                                            {op.estimated_kwp > 0 ? `${op.estimated_kwp.toFixed(1)} kWp` : '—'}
                                        </TableCell>
                                        <TableCell className="font-mono text-on-surface font-semibold text-xs">
                                            {op.estimated_value > 0 ? formatCurrency(op.estimated_value) : '—'}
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
                                        <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                                            <div className="flex items-center justify-end gap-1.5">
                                                {op.is_archived ? (
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => handleUnarchiveOpportunity(op.id)}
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
                                                        onClick={() => handleArchiveOpportunity(op.id)}
                                                        title="Arquivar oportunidade"
                                                        className="gap-1 text-xs h-7 text-on-surface-variant hover:text-warning hover:bg-warning-container"
                                                    >
                                                        <Archive className="size-3" />
                                                        <span>Arquivar</span>
                                                    </Button>
                                                )}
                                                <ProposalSimulatorSheet
                                                    opportunity={op}
                                                    onOpportunityUpdated={(synced) => {
                                                        setOpportunities((prev) =>
                                                            prev.map((item) => (item.id === synced.id ? synced : item))
                                                        );
                                                        setSelectedOpportunity((prev) =>
                                                            prev && prev.id === synced.id ? synced : prev
                                                        );
                                                    }}
                                                    trigger={
                                                        <Button variant="glass" size="sm" className="gap-1 text-xs text-primary hover:text-white h-7">
                                                            <Sun className="size-3 text-primary" />
                                                            <span>Proposta</span>
                                                        </Button>
                                                    }
                                                />
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            )}

            {/* Modal de Nova Oportunidade Comercial */}
            <Dialog
                open={isNewOpportunityModalOpen}
                onOpenChange={(nextOpen) => {
                    setIsNewOpportunityModalOpen(nextOpen);
                    if (!nextOpen) {
                        resetNewOpportunityForm();
                    }
                }}
            >
                <DialogContent className="sm:max-w-xl max-h-[90dvh] overflow-y-auto bg-surface-container-high border-border-glass text-on-surface">
                    <DialogHeader>
                        <div className="flex items-center gap-2 text-primary">
                            <Sparkles className="size-5 shrink-0" />
                            <DialogTitle id="new-opportunity-dialog-title" className="font-headline text-lg">
                                Nova Oportunidade Comercial
                            </DialogTitle>
                        </div>
                        <DialogDescription className="text-xs text-on-surface-variant">
                            Campos com <span className="text-primary font-semibold">*</span> são obrigatórios. Os demais podem ficar em branco para preenchimento posterior.
                        </DialogDescription>
                    </DialogHeader>

                    {(() => {
                        const errors = validateNewOpportunity();
                        const showError = (field: string) => Boolean((formSubmitted || formTouched[field]) && errors[field]);
                        const markBlur = (field: string) => setFormTouched((prev) => ({ ...prev, [field]: true }));

                        return (
                            <form
                                onSubmit={handleCreateOpportunity}
                                noValidate
                                aria-labelledby="new-opportunity-dialog-title"
                                className="space-y-4 py-1 text-xs"
                            >
                                {/* Nome da Oportunidade* */}
                                <div className="flex flex-col gap-1.5">
                                    <Label htmlFor="clientName" className="text-on-surface text-xs font-medium">
                                        Nome da Oportunidade <span className="text-primary" aria-hidden="true">*</span>
                                    </Label>
                                    <Input
                                        ref={newClientNameRef}
                                        id="clientName"
                                        name="client_name"
                                        required
                                        autoComplete="organization"
                                        placeholder="Ex: Cerâmica São Miguel Ltda"
                                        value={newClientName}
                                        onChange={(e) => setNewClientName(e.target.value)}
                                        onBlur={() => markBlur('clientName')}
                                        aria-invalid={showError('clientName') ? 'true' : 'false'}
                                        aria-describedby={showError('clientName') ? 'clientName-error' : undefined}
                                        className={`h-9 text-xs bg-surface-container-low ${showError('clientName') ? 'border-destructive focus-visible:ring-destructive/30' : ''}`}
                                    />
                                    {showError('clientName') && (
                                        <p id="clientName-error" className="flex items-center gap-1 text-[11px] text-destructive">
                                            <AlertCircle className="size-3 shrink-0" aria-hidden="true" />
                                            <span>{errors.clientName}</span>
                                        </p>
                                    )}
                                </div>

                                {/* Nome do contato* e Telefone* */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div className="flex flex-col gap-1.5">
                                        <Label htmlFor="contactName" className="text-on-surface text-xs font-medium">
                                            Nome do contato <span className="text-primary" aria-hidden="true">*</span>
                                        </Label>
                                        <Input
                                            ref={newContactNameRef}
                                            id="contactName"
                                            name="contact_name"
                                            required
                                            autoComplete="name"
                                            placeholder="Ex: Carlos Mendes"
                                            value={newContactName}
                                            onChange={(e) => setNewContactName(e.target.value)}
                                            onBlur={() => markBlur('contactName')}
                                            aria-invalid={showError('contactName') ? 'true' : 'false'}
                                            aria-describedby={showError('contactName') ? 'contactName-error' : undefined}
                                            className={`h-9 text-xs bg-surface-container-low ${showError('contactName') ? 'border-destructive focus-visible:ring-destructive/30' : ''}`}
                                        />
                                        {showError('contactName') && (
                                            <p id="contactName-error" className="flex items-center gap-1 text-[11px] text-destructive">
                                                <AlertCircle className="size-3 shrink-0" aria-hidden="true" />
                                                <span>{errors.contactName}</span>
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                        <Label htmlFor="contactPhone" className="text-on-surface text-xs font-medium">
                                            Telefone <span className="text-primary" aria-hidden="true">*</span>
                                        </Label>
                                        <Input
                                            ref={newContactPhoneRef}
                                            id="contactPhone"
                                            name="contact_phone"
                                            type="tel"
                                            inputMode="tel"
                                            required
                                            autoComplete="tel"
                                            placeholder="Ex: (16) 99842-1200"
                                            value={newContactPhone}
                                            onChange={(e) => setNewContactPhone(e.target.value)}
                                            onBlur={() => markBlur('contactPhone')}
                                            aria-invalid={showError('contactPhone') ? 'true' : 'false'}
                                            aria-describedby={showError('contactPhone') ? 'contactPhone-error' : undefined}
                                            className={`h-9 text-xs bg-surface-container-low font-mono ${showError('contactPhone') ? 'border-destructive focus-visible:ring-destructive/30' : ''}`}
                                        />
                                        {showError('contactPhone') && (
                                            <p id="contactPhone-error" className="flex items-center gap-1 text-[11px] text-destructive">
                                                <AlertCircle className="size-3 shrink-0" aria-hidden="true" />
                                                <span>{errors.contactPhone}</span>
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* E-mail e Consumo médio */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div className="flex flex-col gap-1.5">
                                        <Label htmlFor="contactEmail" className="text-on-surface text-xs font-medium">
                                            E-mail
                                        </Label>
                                        <Input
                                            ref={newContactEmailRef}
                                            id="contactEmail"
                                            name="contact_email"
                                            type="email"
                                            autoComplete="email"
                                            autoCorrect="off"
                                            autoCapitalize="none"
                                            spellCheck={false}
                                            placeholder="Ex: contato@empresa.com.br"
                                            value={newContactEmail}
                                            onChange={(e) => setNewContactEmail(e.target.value)}
                                            onBlur={() => markBlur('contactEmail')}
                                            aria-invalid={showError('contactEmail') ? 'true' : 'false'}
                                            aria-describedby={showError('contactEmail') ? 'contactEmail-error' : undefined}
                                            className={`h-9 text-xs bg-surface-container-low ${showError('contactEmail') ? 'border-destructive focus-visible:ring-destructive/30' : ''}`}
                                        />
                                        {showError('contactEmail') && (
                                            <p id="contactEmail-error" className="flex items-center gap-1 text-[11px] text-destructive">
                                                <AlertCircle className="size-3 shrink-0" aria-hidden="true" />
                                                <span>{errors.contactEmail}</span>
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                        <Label htmlFor="consumption" className="text-on-surface text-xs font-medium">
                                            Consumo médio (kWh/mês)
                                        </Label>
                                        <Input
                                            id="consumption"
                                            name="consumption_kwh"
                                            type="number"
                                            inputMode="numeric"
                                            min="0"
                                            placeholder="Ex: 5500"
                                            value={newConsumption}
                                            onChange={(e) => setNewConsumption(e.target.value)}
                                            className="h-9 text-xs bg-surface-container-low font-mono"
                                        />
                                    </div>
                                </div>

                                {/* Cidade* e UF* */}
                                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                                    <div className="sm:col-span-9 flex flex-col gap-1.5">
                                        <Label htmlFor="city" className="text-on-surface text-xs font-medium">
                                            Cidade <span className="text-primary" aria-hidden="true">*</span>
                                        </Label>
                                        <Input
                                            ref={newCityRef}
                                            id="city"
                                            name="city"
                                            required
                                            autoComplete="address-level2"
                                            placeholder="Ex: Araraquara"
                                            value={newCity}
                                            onChange={(e) => setNewCity(e.target.value)}
                                            onBlur={() => markBlur('city')}
                                            aria-invalid={showError('city') ? 'true' : 'false'}
                                            aria-describedby={showError('city') ? 'city-error' : undefined}
                                            className={`h-9 text-xs bg-surface-container-low ${showError('city') ? 'border-destructive focus-visible:ring-destructive/30' : ''}`}
                                        />
                                        {showError('city') && (
                                            <p id="city-error" className="flex items-center gap-1 text-[11px] text-destructive">
                                                <AlertCircle className="size-3 shrink-0" aria-hidden="true" />
                                                <span>{errors.city}</span>
                                            </p>
                                        )}
                                    </div>

                                    <div className="sm:col-span-3 flex flex-col gap-1.5">
                                        <Label htmlFor="state" className="text-on-surface text-xs font-medium">
                                            UF <span className="text-primary" aria-hidden="true">*</span>
                                        </Label>
                                        <Input
                                            ref={newStateRef}
                                            id="state"
                                            name="state"
                                            list="crm-uf-options"
                                            required
                                            autoComplete="address-level1"
                                            maxLength={2}
                                            placeholder="SP"
                                            value={newState}
                                            onChange={(e) => setNewState(e.target.value.toUpperCase())}
                                            onBlur={() => markBlur('state')}
                                            aria-invalid={showError('state') ? 'true' : 'false'}
                                            aria-describedby={showError('state') ? 'state-error' : undefined}
                                            className={`h-9 text-xs bg-surface-container-low font-mono uppercase text-center ${showError('state') ? 'border-destructive focus-visible:ring-destructive/30' : ''}`}
                                        />
                                        <datalist id="crm-uf-options">
                                            {['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'].map((uf) => (
                                                <option key={uf} value={uf} />
                                            ))}
                                        </datalist>
                                        {showError('state') && (
                                            <p id="state-error" className="flex items-center gap-1 text-[11px] text-destructive">
                                                <AlertCircle className="size-3 shrink-0" aria-hidden="true" />
                                                <span>{errors.state}</span>
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* Origem do lead* e Tipo de instalação */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div className="flex flex-col gap-1.5">
                                        <Label htmlFor="leadSource" className="text-on-surface text-xs font-medium">
                                            Origem do lead <span className="text-primary" aria-hidden="true">*</span>
                                        </Label>
                                        <select
                                            ref={newLeadSourceRef}
                                            id="leadSource"
                                            name="lead_source"
                                            required
                                            value={newLeadSource}
                                            onChange={(e) => setNewLeadSource(e.target.value as CrmLeadSource | '')}
                                            onBlur={() => markBlur('leadSource')}
                                            aria-invalid={showError('leadSource') ? 'true' : 'false'}
                                            aria-describedby={showError('leadSource') ? 'leadSource-error' : undefined}
                                            className={`w-full h-9 rounded-xl border bg-surface-container-low px-3 py-1 text-xs text-on-surface focus:border-primary-container outline-none ${
                                                showError('leadSource')
                                                    ? 'border-destructive focus:border-destructive'
                                                    : 'border-border-subtle'
                                            }`}
                                        >
                                            <option value="">Selecione a origem...</option>
                                            {CRM_LEAD_SOURCES.map((source) => (
                                                <option key={source.value} value={source.value}>
                                                    {source.label}
                                                </option>
                                            ))}
                                        </select>
                                        {showError('leadSource') && (
                                            <p id="leadSource-error" className="flex items-center gap-1 text-[11px] text-destructive">
                                                <AlertCircle className="size-3 shrink-0" aria-hidden="true" />
                                                <span>{errors.leadSource}</span>
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                        <Label htmlFor="installationType" className="text-on-surface text-xs font-medium">
                                            Tipo de instalação
                                        </Label>
                                        <select
                                            id="installationType"
                                            name="installation_type"
                                            value={newInstallationType}
                                            onChange={(e) =>
                                                setNewInstallationType(
                                                    e.target.value as NonNullable<CommercialOpportunity['installation_type']>
                                                )
                                            }
                                            className="w-full h-9 rounded-xl border border-border-subtle bg-surface-container-low px-3 py-1 text-xs text-on-surface focus:border-primary-container outline-none"
                                        >
                                            <option value="">Não informado (definir depois)</option>
                                            <option value="Telhado Metálico">Telhado Metálico</option>
                                            <option value="Telhado Cerâmico">Telhado Cerâmico</option>
                                            <option value="Fibrocimento">Fibrocimento</option>
                                            <option value="Solo">Solo (Usina)</option>
                                            <option value="Carport">Carport Solar</option>
                                        </select>
                                    </div>
                                </div>

                                {/* Obs -> Notas & Observações Internas da Negociação */}
                                <div className="flex flex-col gap-1.5">
                                    <Label htmlFor="newOpportunityNotes" className="text-on-surface text-xs font-medium">
                                        Obs
                                    </Label>
                                    <span id="notes-hint" className="text-[11px] text-on-surface-variant">
                                        Será exibido em Notas & Observações Internas da Negociação. Digite <code className="font-mono text-on-surface/80">1. </code> ou <code className="font-mono text-on-surface/80">- </code> para criar listas automáticas.
                                    </span>
                                    <RichTextEditor
                                        id="newOpportunityNotes"
                                        compact
                                        value={newNotes}
                                        onChange={setNewNotes}
                                        ariaLabel="Observações iniciais da oportunidade"
                                        ariaDescribedBy="notes-hint"
                                        placeholder="Anotações iniciais, contexto da negociação, perfil do cliente..."
                                    />
                                </div>

                                <DialogFooter className="gap-2 sm:gap-0 pt-3 border-t border-border-subtle">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        onClick={() => {
                                            setIsNewOpportunityModalOpen(false);
                                            resetNewOpportunityForm();
                                        }}
                                    >
                                        Cancelar
                                    </Button>
                                    <Button type="submit" variant="sunrise">
                                        Criar Oportunidade
                                    </Button>
                                </DialogFooter>
                            </form>
                        );
                    })()}
                </DialogContent>
            </Dialog>

            {/* Aba Lateral (Drawer / Sheet) de Detalhes da Oportunidade */}
            <OpportunityDetailSheet
                opportunity={selectedOpportunity}
                open={Boolean(selectedOpportunity)}
                initialTab={detailInitialTab}
                onOpenChange={(open) => {
                    if (!open) setSelectedOpportunity(null);
                }}
                onUpdateStage={(opId, newStage) => {
                    handleStageTransition(opId, newStage);
                    setSelectedOpportunity((prev) => (prev && prev.id === opId ? { ...prev, stage: newStage } : prev));
                }}
                onSyncOpportunity={(synced) => {
                    setOpportunities((prev) => prev.map((op) => (op.id === synced.id ? synced : op)));
                    setSelectedOpportunity((prev) => (prev && prev.id === synced.id ? synced : prev));
                }}
                onSaveOpportunity={async (updated) => {
                    setOpportunities((prev) => prev.map((op) => (op.id === updated.id ? updated : op)));
                    setSelectedOpportunity(updated);
                    try {
                        const res = await fetch(`/api/crm/opportunities/${updated.id}`, {
                            method: 'PUT',
                            headers: {
                                'Content-Type': 'application/json',
                                Accept: 'application/json',
                                'X-CSRF-TOKEN': getCsrfToken(),
                            },
                            body: JSON.stringify({
                                client_name: updated.client_name,
                                city: updated.city,
                                state: updated.state,
                                consumption_kwh: updated.consumption_kwh,
                                estimated_kwp: updated.estimated_kwp,
                                module_count: updated.module_count ?? null,
                                module_power_w: updated.module_power_w ?? null,
                                inverter_count: updated.inverter_count ?? null,
                                estimated_value: updated.estimated_value,
                                stage: updated.stage,
                                lead_source: updated.lead_source,
                                contact_name: updated.contact_name,
                                contact_phone: updated.contact_phone,
                                contact_email: updated.contact_email,
                                consumer_unit_code: updated.consumer_unit_code,
                                distributor: updated.distributor,
                                tariff_class: updated.tariff_class,
                                contracted_demand: updated.contracted_demand,
                                installation_type: updated.installation_type,
                                notes: updated.notes,
                                is_archived: updated.is_archived,
                            }),
                        });
                        if (res.ok) {
                            const json = await res.json();
                            if (json.opportunity) {
                                setOpportunities((prev) =>
                                    prev.map((op) => (op.id === updated.id ? json.opportunity : op))
                                );
                                setSelectedOpportunity(json.opportunity);
                            }
                        }
                    } catch {
                        // mantém estado otimista
                    }
                }}
                crmStages={CRM_STAGES}
            />
        </div>
    );
}
