import { useState, useEffect } from 'react';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ProposalSimulatorSheet } from './ProposalSimulatorSheet';
import {
    Zap,
    DollarSign,
    Calendar,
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
    Sparkles,
    Shield,
    MessageSquare,
    Pencil,
    Check,
    X,
} from 'lucide-react';
import type { CommercialOpportunity, CrmStageId } from './Index';

interface OpportunityDetailSheetProps {
    opportunity: CommercialOpportunity | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onUpdateStage: (opportunityId: number, newStage: CrmStageId) => void;
    onSaveOpportunity?: (updated: CommercialOpportunity) => void;
    crmStages: Array<{ id: CrmStageId; title: string; dotColor: string }>;
}

type SheetTab = 'visao_geral' | 'unidade_consumidora' | 'propostas' | 'timeline';

export function OpportunityDetailSheet({
    opportunity,
    open,
    onOpenChange,
    onUpdateStage,
    onSaveOpportunity,
    crmStages,
}: OpportunityDetailSheetProps) {
    if (!opportunity) return null;

    const [activeTab, setActiveTab] = useState<SheetTab>('visao_geral');
    const [isEditing, setIsEditing] = useState(false);
    const [savedNotice, setSavedNotice] = useState(false);

    // Estado do formulário de dados editáveis da oportunidade
    const [formData, setFormData] = useState({
        client_name: opportunity.client_name,
        estimated_value: opportunity.estimated_value,
        estimated_kwp: opportunity.estimated_kwp,
        consumption_kwh: opportunity.consumption_kwh,
        city: opportunity.city,
        state: opportunity.state,
        contact_name: opportunity.contact_name || '',
        contact_phone: opportunity.contact_phone || '(16) 99842-1200',
        contact_email:
            opportunity.contact_email ||
            `comercial@${opportunity.client_name.toLowerCase().replace(/[^a-z0-9]/g, '')}.com.br`,
        distributor:
            opportunity.distributor ||
            (opportunity.state === 'SP' ? 'CPFL Paulista' : 'Enel Distribuição'),
        consumer_unit_code:
            opportunity.consumer_unit_code || `UC-${opportunity.id}93821`,
        tariff_class:
            opportunity.tariff_class ||
            (opportunity.consumption_kwh > 10000
                ? 'Grupo A4 (Verde Comercial)'
                : 'Grupo B3 (Comercial BT)'),
        installation_type:
            opportunity.installation_type ||
            (opportunity.estimated_kwp > 75 ? 'Solo' : 'Telhado Metálico'),
        contracted_demand:
            opportunity.contracted_demand ||
            (opportunity.consumption_kwh > 10000
                ? '75 kW (Ponta/Fora Ponta)'
                : 'Trifásico 100A (220/127V)'),
        notes:
            opportunity.notes ||
            'Cliente demonstrou forte interesse em redução de custo operacional da conta de energia. Possui telhado com boa orientação norte e disponibilidade de espaço no solo para expansão futura. Apresentada simulação com opções de financiamento bancário com carência de 90 dias.',
    });

    // Sincroniza o estado do formulário sempre que a oportunidade selecionada mudar
    useEffect(() => {
        if (opportunity) {
            setFormData({
                client_name: opportunity.client_name,
                estimated_value: opportunity.estimated_value,
                estimated_kwp: opportunity.estimated_kwp,
                consumption_kwh: opportunity.consumption_kwh,
                city: opportunity.city,
                state: opportunity.state,
                contact_name: opportunity.contact_name || '',
                contact_phone: opportunity.contact_phone || '(16) 99842-1200',
                contact_email:
                    opportunity.contact_email ||
                    `comercial@${opportunity.client_name.toLowerCase().replace(/[^a-z0-9]/g, '')}.com.br`,
                distributor:
                    opportunity.distributor ||
                    (opportunity.state === 'SP' ? 'CPFL Paulista' : 'Enel Distribuição'),
                consumer_unit_code:
                    opportunity.consumer_unit_code || `UC-${opportunity.id}93821`,
                tariff_class:
                    opportunity.tariff_class ||
                    (opportunity.consumption_kwh > 10000
                        ? 'Grupo A4 (Verde Comercial)'
                        : 'Grupo B3 (Comercial BT)'),
                installation_type:
                    opportunity.installation_type ||
                    (opportunity.estimated_kwp > 75 ? 'Solo' : 'Telhado Metálico'),
                contracted_demand:
                    opportunity.contracted_demand ||
                    (opportunity.consumption_kwh > 10000
                        ? '75 kW (Ponta/Fora Ponta)'
                        : 'Trifásico 100A (220/127V)'),
                notes:
                    opportunity.notes ||
                    'Cliente demonstrou forte interesse em redução de custo operacional da conta de energia. Possui telhado com boa orientação norte e disponibilidade de espaço no solo para expansão futura. Apresentada simulação com opções de financiamento bancário com carência de 90 dias.',
            });
            setIsEditing(false);
        }
    }, [opportunity]);

    const [newComment, setNewComment] = useState('');
    const [localComments, setLocalComments] = useState<
        Array<{ id: number; author: string; text: string; time: string; type: string }>
    >([
        {
            id: 1,
            author: opportunity.sales_rep.name,
            text: `Oportunidade cadastrada via ${opportunity.lead_source}. Primeiro contato realizado com sucesso.`,
            time: '2 dias atrás',
            type: 'contato',
        },
        {
            id: 2,
            author: 'Engenharia Fotovoltaica',
            text: `Pré-dimensionamento realizado para ${opportunity.estimated_kwp.toFixed(1)} kWp considerando consumo de ${opportunity.consumption_kwh.toLocaleString('pt-BR')} kWh/mês.`,
            time: '1 dia atrás',
            type: 'proposta',
        },
    ]);

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL',
            maximumFractionDigits: 0,
        }).format(value);
    };

    const handleSaveEdits = () => {
        const updated: CommercialOpportunity = {
            ...opportunity,
            client_name: formData.client_name.trim() || opportunity.client_name,
            estimated_value: Number(formData.estimated_value) || opportunity.estimated_value,
            estimated_kwp: Number(formData.estimated_kwp) || opportunity.estimated_kwp,
            consumption_kwh: Number(formData.consumption_kwh) || opportunity.consumption_kwh,
            city: formData.city.trim() || opportunity.city,
            state: formData.state.trim().toUpperCase() || opportunity.state,
            contact_name: formData.contact_name.trim(),
            contact_phone: formData.contact_phone.trim(),
            contact_email: formData.contact_email.trim(),
            distributor: formData.distributor.trim(),
            consumer_unit_code: formData.consumer_unit_code.trim(),
            tariff_class: formData.tariff_class.trim(),
            installation_type: formData.installation_type as any,
            contracted_demand: formData.contracted_demand.trim(),
            notes: formData.notes.trim(),
        };

        if (onSaveOpportunity) {
            onSaveOpportunity(updated);
        }
        setIsEditing(false);
        setSavedNotice(true);
        setTimeout(() => setSavedNotice(false), 3000);
    };

    const handleCancelEdits = () => {
        if (opportunity) {
            setFormData({
                client_name: opportunity.client_name,
                estimated_value: opportunity.estimated_value,
                estimated_kwp: opportunity.estimated_kwp,
                consumption_kwh: opportunity.consumption_kwh,
                city: opportunity.city,
                state: opportunity.state,
                contact_name: opportunity.contact_name || '',
                contact_phone: opportunity.contact_phone || '(16) 99842-1200',
                contact_email:
                    opportunity.contact_email ||
                    `comercial@${opportunity.client_name.toLowerCase().replace(/[^a-z0-9]/g, '')}.com.br`,
                distributor:
                    opportunity.distributor ||
                    (opportunity.state === 'SP' ? 'CPFL Paulista' : 'Enel Distribuição'),
                consumer_unit_code:
                    opportunity.consumer_unit_code || `UC-${opportunity.id}93821`,
                tariff_class:
                    opportunity.tariff_class ||
                    (opportunity.consumption_kwh > 10000
                        ? 'Grupo A4 (Verde Comercial)'
                        : 'Grupo B3 (Comercial BT)'),
                installation_type:
                    opportunity.installation_type ||
                    (opportunity.estimated_kwp > 75 ? 'Solo' : 'Telhado Metálico'),
                contracted_demand:
                    opportunity.contracted_demand ||
                    (opportunity.consumption_kwh > 10000
                        ? '75 kW (Ponta/Fora Ponta)'
                        : 'Trifásico 100A (220/127V)'),
                notes:
                    opportunity.notes ||
                    'Cliente demonstrou forte interesse em redução de custo operacional da conta de energia. Possui telhado com boa orientação norte e disponibilidade de espaço no solo para expansão futura. Apresentada simulação com opções de financiamento bancário com carência de 90 dias.',
            });
        }
        setIsEditing(false);
    };

    const handleAddComment = () => {
        if (!newComment.trim()) return;
        const entry = {
            id: Date.now(),
            author: opportunity.sales_rep.name,
            text: newComment.trim(),
            time: 'Agora mesmo',
            type: 'nota',
        };
        setLocalComments([entry, ...localComments]);
        setNewComment('');
    };

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent
                side="right"
                className="w-full sm:max-w-xl md:max-w-2xl lg:max-w-3xl h-full flex flex-col p-0 overflow-hidden bg-surface-container-low border-l border-border-glass text-on-surface shadow-2xl"
            >
                {/* TOPO EXECUTIVO DA ABA LATERAL */}
                <SheetHeader className="p-6 pb-4 bg-surface-container-lowest border-b border-border-subtle shrink-0 pr-12">
                    <div className="flex flex-col gap-3">
                        {/* Metadados, Etapa e Ações de Edição */}
                        <div className="flex flex-wrap items-center justify-between gap-2.5">
                            <div className="flex items-center gap-2">
                                <span className="font-mono text-xs font-bold text-primary bg-primary/10 px-2.5 py-1 rounded border border-primary/20">
                                    {opportunity.code}
                                </span>
                                <span className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded bg-surface-container-high text-on-surface-variant border border-border-subtle">
                                    Origem: {opportunity.lead_source}
                                </span>
                                <span className="text-[11px] text-on-surface-variant/80 hidden sm:flex items-center gap-1">
                                    <Clock className="size-3 text-secondary shrink-0" />
                                    <span>Criado em {opportunity.created_at}</span>
                                </span>
                            </div>

                            <div className="flex items-center gap-2">
                                {/* Seletor Rápido de Etapa do Funil */}
                                <div className="flex items-center gap-1.5">
                                    <span className="text-xs text-on-surface-variant font-medium hidden sm:inline">
                                        Etapa:
                                    </span>
                                    <select
                                        value={opportunity.stage}
                                        onChange={(e) => onUpdateStage(opportunity.id, e.target.value as CrmStageId)}
                                        className="h-8 rounded-xl border border-border-subtle bg-surface-container px-2.5 text-xs text-on-surface font-semibold focus:border-primary outline-none transition-all cursor-pointer shadow-xs"
                                    >
                                        {crmStages.map((stage) => (
                                            <option key={stage.id} value={stage.id} className="bg-surface-container-high text-on-surface">
                                                {stage.title}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Botão de Edição de Informações */}
                                {isEditing ? (
                                    <div className="flex items-center gap-1.5">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={handleCancelEdits}
                                            className="h-8 px-2.5 text-xs gap-1 text-on-surface-variant hover:text-on-surface"
                                        >
                                            <X className="size-3.5" />
                                            <span>Cancelar</span>
                                        </Button>
                                        <Button
                                            variant="sunrise"
                                            size="sm"
                                            onClick={handleSaveEdits}
                                            className="h-8 px-3 text-xs gap-1.5 font-semibold shadow-xs"
                                        >
                                            <Check className="size-3.5" />
                                            <span>Salvar</span>
                                        </Button>
                                    </div>
                                ) : (
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setIsEditing(true)}
                                        className="h-8 px-2.5 text-xs gap-1.5 border-border-subtle hover:border-primary/50 text-on-surface hover:text-primary bg-surface-container/60 shadow-xs"
                                    >
                                        <Pencil className="size-3 text-primary" />
                                        <span>Editar</span>
                                    </Button>
                                )}
                            </div>
                        </div>

                        {/* Aviso de Confirmação de Salvamento */}
                        {savedNotice && (
                            <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-emerald-400 text-xs animate-in fade-in">
                                <CheckCircle2 className="size-3.5 shrink-0" />
                                <span>Informações da oportunidade atualizadas com sucesso!</span>
                            </div>
                        )}

                        {/* Nome do Cliente com Tipografia Editorial Elegante ou Campo Editável */}
                        {isEditing ? (
                            <div className="space-y-1">
                                <Label htmlFor="edit-client-name" className="text-[11px] text-on-surface-variant font-medium">
                                    Nome da Empresa / Decisor:
                                </Label>
                                <Input
                                    id="edit-client-name"
                                    value={formData.client_name}
                                    onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                                    className="h-9.5 text-base font-semibold bg-surface-container"
                                />
                            </div>
                        ) : (
                            <SheetTitle className="text-2xl sm:text-3xl font-headline font-semibold text-on-surface tracking-tight leading-tight">
                                {formData.client_name}
                            </SheetTitle>
                        )}

                        {/* FAIXA RESUMO TÉCNICO-FINANCEIRO COM ESPAÇAMENTO GENEROSO */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-border-subtle/60">
                            {/* Valor Previsto */}
                            <div className="bg-surface-container rounded-xl p-3 border border-border-subtle/50 shadow-xs">
                                <span className="text-[10px] uppercase font-semibold text-on-surface-variant tracking-wider block">
                                    Valor Previsto
                                </span>
                                {isEditing ? (
                                    <div className="mt-1">
                                        <Input
                                            type="number"
                                            value={formData.estimated_value}
                                            onChange={(e) =>
                                                setFormData({ ...formData, estimated_value: Number(e.target.value) })
                                            }
                                            className="h-7 text-xs font-mono font-bold bg-surface-container-high px-2"
                                        />
                                    </div>
                                ) : (
                                    <span className="font-mono text-base sm:text-lg font-bold text-on-surface mt-0.5 block">
                                        {formatCurrency(formData.estimated_value)}
                                    </span>
                                )}
                            </div>

                            {/* Potência Estimada */}
                            <div className="bg-surface-container rounded-xl p-3 border border-border-subtle/50 shadow-xs">
                                <span className="text-[10px] uppercase font-semibold text-on-surface-variant tracking-wider block">
                                    Potência Estimada
                                </span>
                                {isEditing ? (
                                    <div className="mt-1">
                                        <Input
                                            type="number"
                                            step="0.1"
                                            value={formData.estimated_kwp}
                                            onChange={(e) =>
                                                setFormData({ ...formData, estimated_kwp: Number(e.target.value) })
                                            }
                                            className="h-7 text-xs font-mono font-bold text-secondary bg-surface-container-high px-2"
                                        />
                                    </div>
                                ) : (
                                    <span className="font-mono text-base sm:text-lg font-bold text-secondary mt-0.5 block">
                                        {formData.estimated_kwp.toFixed(1)} kWp
                                    </span>
                                )}
                            </div>

                            {/* Consumo Médio */}
                            <div className="bg-surface-container rounded-xl p-3 border border-border-subtle/50 shadow-xs">
                                <span className="text-[10px] uppercase font-semibold text-on-surface-variant tracking-wider block">
                                    Consumo Médio
                                </span>
                                {isEditing ? (
                                    <div className="mt-1">
                                        <Input
                                            type="number"
                                            value={formData.consumption_kwh}
                                            onChange={(e) =>
                                                setFormData({ ...formData, consumption_kwh: Number(e.target.value) })
                                            }
                                            className="h-7 text-xs font-mono font-bold text-amber-400 bg-surface-container-high px-2"
                                        />
                                    </div>
                                ) : (
                                    <span className="font-mono text-base sm:text-lg font-bold text-amber-400 mt-0.5 block">
                                        {formData.consumption_kwh.toLocaleString('pt-BR')} kWh
                                    </span>
                                )}
                            </div>

                            {/* Consultor */}
                            <div className="bg-surface-container rounded-xl p-3 border border-border-subtle/50 shadow-xs">
                                <span className="text-[10px] uppercase font-semibold text-on-surface-variant tracking-wider block">
                                    Consultor
                                </span>
                                <div className="flex items-center gap-1.5 mt-1">
                                    <span className="size-5 rounded-full bg-secondary-container text-secondary text-[10px] font-bold flex items-center justify-center shrink-0">
                                        {opportunity.sales_rep.initials}
                                    </span>
                                    <span className="text-xs font-semibold text-on-surface truncate">
                                        {opportunity.sales_rep.name}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </SheetHeader>

                {/* BARRA DE NAVEGAÇÃO POR ABAS OTIMIZADA: 4 ABAS SEMPRE VISÍVEIS NA TELA */}
                <div className="px-6 py-2.5 bg-surface-container-lowest border-b border-border-subtle shrink-0">
                    <div className="grid grid-cols-4 gap-1.5 p-1 bg-surface-container/60 rounded-xl border border-border-subtle/70">
                        {/* Aba 1: Visão Geral */}
                        <button
                            type="button"
                            onClick={() => setActiveTab('visao_geral')}
                            className={`flex items-center justify-center gap-1.5 py-2 px-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                                activeTab === 'visao_geral'
                                    ? 'bg-surface-container-low text-primary shadow-xs font-bold border border-primary/20'
                                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/40'
                            }`}
                        >
                            <User className="size-3.5 shrink-0" />
                            <span className="truncate">Visão Geral</span>
                        </button>

                        {/* Aba 2: Dados UC */}
                        <button
                            type="button"
                            onClick={() => setActiveTab('unidade_consumidora')}
                            className={`flex items-center justify-center gap-1.5 py-2 px-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                                activeTab === 'unidade_consumidora'
                                    ? 'bg-surface-container-low text-primary shadow-xs font-bold border border-primary/20'
                                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/40'
                            }`}
                        >
                            <Zap className="size-3.5 shrink-0 text-amber-400" />
                            <span className="truncate">Dados UC</span>
                        </button>

                        {/* Aba 3: Propostas */}
                        <button
                            type="button"
                            onClick={() => setActiveTab('propostas')}
                            className={`flex items-center justify-center gap-1.5 py-2 px-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                                activeTab === 'propostas'
                                    ? 'bg-surface-container-low text-primary shadow-xs font-bold border border-primary/20'
                                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/40'
                            }`}
                        >
                            <Sun className="size-3.5 shrink-0 text-primary" />
                            <span className="truncate">Propostas</span>
                        </button>

                        {/* Aba 4: Histórico */}
                        <button
                            type="button"
                            onClick={() => setActiveTab('timeline')}
                            className={`flex items-center justify-center gap-1.5 py-2 px-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                                activeTab === 'timeline'
                                    ? 'bg-surface-container-low text-primary shadow-xs font-bold border border-primary/20'
                                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/40'
                            }`}
                        >
                            <History className="size-3.5 shrink-0 text-secondary" />
                            <span className="truncate">Histórico</span>
                        </button>
                    </div>
                </div>

                {/* CORPO ROLÁVEL COM ESPAÇO E RESPIRAÇÃO */}
                <div className="flex-1 overflow-y-auto p-6 space-y-5 scrollbar-thin">
                    {/* ABA 1: VISÃO GERAL & DADOS DE CONTATO (EDITÁVEL) */}
                    {activeTab === 'visao_geral' && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* Card: Contato Comercial */}
                                <div className="bg-surface-container rounded-2xl p-4.5 border border-border-subtle space-y-3.5 shadow-xs">
                                    <div className="flex items-center justify-between border-b border-border-subtle pb-2.5">
                                        <div className="flex items-center gap-2 text-primary font-semibold text-xs">
                                            <User className="size-4" />
                                            <span>Contato Comercial Principal</span>
                                        </div>
                                        {!isEditing && (
                                            <button
                                                type="button"
                                                onClick={() => setIsEditing(true)}
                                                className="text-[11px] text-on-surface-variant hover:text-primary flex items-center gap-1 transition-colors"
                                            >
                                                <Pencil className="size-3" />
                                                <span>Editar</span>
                                            </button>
                                        )}
                                    </div>

                                    <div className="space-y-3 text-xs">
                                        <div>
                                            <Label className="text-on-surface-variant block text-[11px] font-medium mb-1">
                                                Nome do Decisor / Representante:
                                            </Label>
                                            {isEditing ? (
                                                <Input
                                                    value={formData.contact_name}
                                                    onChange={(e) =>
                                                        setFormData({ ...formData, contact_name: e.target.value })
                                                    }
                                                    placeholder="Ex: Sérgio Mattos"
                                                    className="h-8.5 text-xs bg-surface-container-high"
                                                />
                                            ) : (
                                                <span className="font-semibold text-on-surface text-sm block">
                                                    {formData.contact_name || 'Não informado'}
                                                </span>
                                            )}
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                                            <div>
                                                <Label className="text-on-surface-variant block text-[11px] font-medium mb-1">
                                                    Telefone / WhatsApp:
                                                </Label>
                                                {isEditing ? (
                                                    <Input
                                                        value={formData.contact_phone}
                                                        onChange={(e) =>
                                                            setFormData({ ...formData, contact_phone: e.target.value })
                                                        }
                                                        placeholder="(16) 99842-1200"
                                                        className="h-8.5 text-xs bg-surface-container-high font-mono"
                                                    />
                                                ) : (
                                                    <a
                                                        href={`tel:${(formData.contact_phone || '16998421200').replace(/\D/g, '')}`}
                                                        className="font-mono text-on-surface hover:text-primary transition-colors flex items-center gap-1.5 text-xs font-semibold mt-0.5"
                                                    >
                                                        <Phone className="size-3.5 text-secondary shrink-0" />
                                                        <span>{formData.contact_phone || '(16) 99842-1200'}</span>
                                                    </a>
                                                )}
                                            </div>

                                            <div>
                                                <Label className="text-on-surface-variant block text-[11px] font-medium mb-1">
                                                    E-mail Corporativo:
                                                </Label>
                                                {isEditing ? (
                                                    <Input
                                                        value={formData.contact_email}
                                                        onChange={(e) =>
                                                            setFormData({ ...formData, contact_email: e.target.value })
                                                        }
                                                        placeholder="comercial@empresa.com.br"
                                                        className="h-8.5 text-xs bg-surface-container-high"
                                                    />
                                                ) : (
                                                    <span className="text-on-surface flex items-center gap-1.5 text-xs truncate mt-0.5">
                                                        <Mail className="size-3.5 text-secondary shrink-0" />
                                                        <span className="truncate">{formData.contact_email}</span>
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Card: Localização e Instalação */}
                                <div className="bg-surface-container rounded-2xl p-4.5 border border-border-subtle space-y-3.5 shadow-xs">
                                    <div className="flex items-center justify-between border-b border-border-subtle pb-2.5">
                                        <div className="flex items-center gap-2 text-secondary font-semibold text-xs">
                                            <MapPin className="size-4" />
                                            <span>Localização & Características Físicas</span>
                                        </div>
                                        {!isEditing && (
                                            <button
                                                type="button"
                                                onClick={() => setIsEditing(true)}
                                                className="text-[11px] text-on-surface-variant hover:text-secondary flex items-center gap-1 transition-colors"
                                            >
                                                <Pencil className="size-3" />
                                                <span>Editar</span>
                                            </button>
                                        )}
                                    </div>

                                    <div className="space-y-3 text-xs">
                                        <div>
                                            <Label className="text-on-surface-variant block text-[11px] font-medium mb-1">
                                                Município e Estado:
                                            </Label>
                                            {isEditing ? (
                                                <div className="grid grid-cols-3 gap-2">
                                                    <div className="col-span-2">
                                                        <Input
                                                            value={formData.city}
                                                            onChange={(e) =>
                                                                setFormData({ ...formData, city: e.target.value })
                                                            }
                                                            placeholder="Cidade"
                                                            className="h-8.5 text-xs bg-surface-container-high"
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
                                                            placeholder="UF"
                                                            maxLength={2}
                                                            className="h-8.5 text-xs bg-surface-container-high text-center font-bold"
                                                        />
                                                    </div>
                                                </div>
                                            ) : (
                                                <span className="font-semibold text-on-surface text-sm block">
                                                    {formData.city} — {formData.state}
                                                </span>
                                            )}
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                                            <div>
                                                <Label className="text-on-surface-variant block text-[11px] font-medium mb-1">
                                                    Tipo de Instalação:
                                                </Label>
                                                {isEditing ? (
                                                    <select
                                                        value={formData.installation_type}
                                                        onChange={(e) =>
                                                            setFormData({
                                                                ...formData,
                                                                installation_type: e.target.value as any,
                                                            })
                                                        }
                                                        className="w-full h-8.5 rounded-xl border border-border-subtle bg-surface-container-high px-2.5 text-xs text-on-surface font-semibold focus:border-primary outline-none"
                                                    >
                                                        <option value="Telhado Metálico">Telhado Metálico</option>
                                                        <option value="Telhado Cerâmico">Telhado Cerâmico</option>
                                                        <option value="Fibrocimento">Fibrocimento</option>
                                                        <option value="Solo">Solo (Usina)</option>
                                                        <option value="Carport">Carport Solar</option>
                                                    </select>
                                                ) : (
                                                    <span className="font-medium text-on-surface bg-surface-container-high px-2.5 py-1 rounded-md text-xs inline-block border border-border-subtle mt-0.5">
                                                        {formData.installation_type}
                                                    </span>
                                                )}
                                            </div>
                                            <div>
                                                <span className="text-on-surface-variant block text-[11px] font-medium">
                                                    Área Estimada Necessária:
                                                </span>
                                                <span className="font-mono text-on-surface text-xs font-semibold mt-1.5 block">
                                                    ~{Math.round(formData.estimated_kwp * 6.5)} m² de área útil
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Card: Notas / Apontamentos Comerciais */}
                            <div className="bg-surface-container rounded-2xl p-4.5 border border-border-subtle space-y-2.5 shadow-xs">
                                <div className="flex items-center justify-between border-b border-border-subtle pb-2">
                                    <div className="flex items-center gap-2 text-on-surface font-semibold text-xs">
                                        <FileText className="size-4 text-tertiary" />
                                        <span>Notas & Observações Internas da Negociação</span>
                                    </div>
                                    {!isEditing && (
                                        <button
                                            type="button"
                                            onClick={() => setIsEditing(true)}
                                            className="text-[11px] text-on-surface-variant hover:text-primary flex items-center gap-1 transition-colors"
                                        >
                                            <Pencil className="size-3" />
                                            <span>Editar</span>
                                        </button>
                                    )}
                                </div>
                                {isEditing ? (
                                    <textarea
                                        rows={3}
                                        value={formData.notes}
                                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                        placeholder="Observações da negociação, perfil do cliente, restrições..."
                                        className="w-full rounded-xl border border-border-subtle bg-surface-container-high p-3 text-xs text-on-surface outline-none focus:border-primary leading-relaxed resize-none"
                                    />
                                ) : (
                                    <p className="text-xs text-on-surface-variant leading-relaxed">
                                        {formData.notes}
                                    </p>
                                )}
                            </div>
                        </div>
                    )}

                    {/* ABA 2: DADOS UC & ENERGIA (EDITÁVEL) */}
                    {activeTab === 'unidade_consumidora' && (
                        <div className="space-y-4">
                            <div className="bg-surface-container rounded-2xl p-5 border border-border-subtle space-y-4 shadow-xs">
                                <div className="flex items-center justify-between border-b border-border-subtle pb-3">
                                    <div className="flex items-center gap-2 text-amber-400 font-semibold text-xs">
                                        <Zap className="size-4" />
                                        <span>Dados Elétricos da Unidade Consumidora (RF1.3)</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-[10px] font-mono bg-amber-400/10 text-amber-300 border border-amber-400/20 px-2.5 py-0.5 rounded">
                                            Regulatória ANEEL 14.300
                                        </span>
                                        {!isEditing && (
                                            <button
                                                type="button"
                                                onClick={() => setIsEditing(true)}
                                                className="text-[11px] text-on-surface-variant hover:text-amber-400 flex items-center gap-1 transition-colors ml-1"
                                            >
                                                <Pencil className="size-3" />
                                                <span>Editar</span>
                                            </button>
                                        )}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-xs">
                                    {/* Distribuidora */}
                                    <div className="bg-surface-container-low p-3.5 rounded-xl border border-border-subtle">
                                        <Label className="text-on-surface-variant text-[11px] block mb-1">
                                            Distribuidora de Energia
                                        </Label>
                                        {isEditing ? (
                                            <Input
                                                value={formData.distributor}
                                                onChange={(e) =>
                                                    setFormData({ ...formData, distributor: e.target.value })
                                                }
                                                placeholder="Ex: CPFL Paulista"
                                                className="h-8 text-xs bg-surface-container-high"
                                            />
                                        ) : (
                                            <span className="font-semibold text-on-surface mt-1 block text-sm">
                                                {formData.distributor}
                                            </span>
                                        )}
                                    </div>

                                    {/* Código da UC */}
                                    <div className="bg-surface-container-low p-3.5 rounded-xl border border-border-subtle">
                                        <Label className="text-on-surface-variant text-[11px] block mb-1">
                                            Código da UC
                                        </Label>
                                        {isEditing ? (
                                            <Input
                                                value={formData.consumer_unit_code}
                                                onChange={(e) =>
                                                    setFormData({ ...formData, consumer_unit_code: e.target.value })
                                                }
                                                placeholder="Ex: UC-93821"
                                                className="h-8 text-xs font-mono font-bold text-primary bg-surface-container-high"
                                            />
                                        ) : (
                                            <span className="font-mono font-bold text-primary mt-1 block text-sm">
                                                {formData.consumer_unit_code}
                                            </span>
                                        )}
                                    </div>

                                    {/* Subgrupo Tarifário */}
                                    <div className="bg-surface-container-low p-3.5 rounded-xl border border-border-subtle">
                                        <Label className="text-on-surface-variant text-[11px] block mb-1">
                                            Classe & Subgrupo Tarifário
                                        </Label>
                                        {isEditing ? (
                                            <select
                                                value={formData.tariff_class}
                                                onChange={(e) =>
                                                    setFormData({ ...formData, tariff_class: e.target.value })
                                                }
                                                className="w-full h-8 rounded-xl border border-border-subtle bg-surface-container-high px-2 text-xs text-on-surface font-semibold focus:border-primary outline-none"
                                            >
                                                <option value="Grupo B3 (Comercial BT)">Grupo B3 (Comercial BT)</option>
                                                <option value="Grupo A4 (Verde Comercial)">Grupo A4 (Verde Comercial)</option>
                                                <option value="Grupo A4 (Azul)">Grupo A4 (Azul)</option>
                                                <option value="Grupo B1 (Residencial)">Grupo B1 (Residencial)</option>
                                                <option value="Grupo B2 (Rural)">Grupo B2 (Rural)</option>
                                            </select>
                                        ) : (
                                            <span className="font-medium text-on-surface mt-1 block text-sm">
                                                {formData.tariff_class}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-xs">
                                    {/* Consumo Médio */}
                                    <div className="bg-surface-container-low p-3.5 rounded-xl border border-border-subtle">
                                        <Label className="text-on-surface-variant text-[11px] block mb-1">
                                            Consumo Médio Faturado
                                        </Label>
                                        {isEditing ? (
                                            <Input
                                                type="number"
                                                value={formData.consumption_kwh}
                                                onChange={(e) =>
                                                    setFormData({ ...formData, consumption_kwh: Number(e.target.value) })
                                                }
                                                className="h-8 text-xs font-mono font-bold text-amber-400 bg-surface-container-high"
                                            />
                                        ) : (
                                            <span className="font-mono font-bold text-amber-400 text-sm mt-1 block">
                                                {formData.consumption_kwh.toLocaleString('pt-BR')} kWh/mês
                                            </span>
                                        )}
                                    </div>

                                    {/* Demanda Contratada */}
                                    <div className="bg-surface-container-low p-3.5 rounded-xl border border-border-subtle">
                                        <Label className="text-on-surface-variant text-[11px] block mb-1">
                                            Demanda Contratada / Padrão
                                        </Label>
                                        {isEditing ? (
                                            <Input
                                                value={formData.contracted_demand}
                                                onChange={(e) =>
                                                    setFormData({ ...formData, contracted_demand: e.target.value })
                                                }
                                                placeholder="Ex: 75 kW ou Trifásico 100A"
                                                className="h-8 text-xs font-mono bg-surface-container-high"
                                            />
                                        ) : (
                                            <span className="font-mono text-on-surface text-sm mt-1 block">
                                                {formData.contracted_demand}
                                            </span>
                                        )}
                                    </div>

                                    {/* Autossuficiência */}
                                    <div className="bg-surface-container-low p-3.5 rounded-xl border border-border-subtle">
                                        <span className="text-on-surface-variant text-[11px] block">
                                            Autossuficiência Estimada
                                        </span>
                                        <span className="font-mono text-emerald-400 text-sm mt-2 block font-bold">
                                            95% de Compensação Solar
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ABA 3: PROPOSTAS COMERCIAIS & SIMULADOR */}
                    {activeTab === 'propostas' && (
                        <div className="space-y-4">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                <div>
                                    <h4 className="text-xs font-semibold text-on-surface">Cenários Técnico-Comerciais Propostos (RF1.4)</h4>
                                    <p className="text-[11px] text-on-surface-variant">Simulações de potências, inversores e retornos financeiros geradas para este lead.</p>
                                </div>
                                <ProposalSimulatorSheet
                                    leadName={formData.client_name}
                                    initialConsumptionKwh={formData.consumption_kwh}
                                    trigger={
                                        <Button variant="sunrise" size="sm" className="h-8 text-xs gap-1.5 shadow-sm">
                                            <Sun className="size-3.5" />
                                            <span>Nova Simulação A/B/C</span>
                                        </Button>
                                    }
                                />
                            </div>

                            {/* Lista de Propostas Simuladas */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                                {/* Proposta A - Padrão */}
                                <div className="bg-surface-container rounded-2xl p-5 border border-primary/30 relative shadow-sm flex flex-col justify-between">
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between">
                                            <span className="font-mono font-bold text-primary text-xs">PRO-001 (Opção Recomendada)</span>
                                            <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-400/10 border border-emerald-400/30 px-2.5 py-0.5 rounded-full">
                                                Aprovada
                                            </span>
                                        </div>
                                        <div className="text-lg font-bold text-on-surface font-mono">
                                            {formatCurrency(formData.estimated_value)}
                                        </div>
                                        <div className="grid grid-cols-2 gap-2 text-[11px] text-on-surface-variant pt-2 border-t border-border-subtle">
                                            <span>Potência: <strong className="text-secondary font-mono">{formData.estimated_kwp.toFixed(1)} kWp</strong></span>
                                            <span>Geração: <strong className="text-amber-400 font-mono">~{Math.round(formData.estimated_kwp * 125)} kWh/mês</strong></span>
                                            <span>Módulos: <strong className="text-on-surface">{Math.round((formData.estimated_kwp * 1000) / 585)}x 585W</strong></span>
                                            <span>Inversor: <strong className="text-on-surface">String Trifásico</strong></span>
                                        </div>
                                    </div>
                                    <div className="mt-4 pt-3 border-t border-border-subtle flex items-center justify-between">
                                        <span className="text-[11px] text-on-surface-variant">Payback estimado: 3.2 anos</span>
                                        <Button variant="glass" size="sm" className="h-7 text-xs gap-1 text-primary">
                                            <FileText className="size-3.5" />
                                            <span>Ver PDF</span>
                                        </Button>
                                    </div>
                                </div>

                                {/* Proposta B - Alta Eficiência */}
                                <div className="bg-surface-container rounded-2xl p-5 border border-border-subtle flex flex-col justify-between opacity-85 hover:opacity-100 transition-opacity">
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between">
                                            <span className="font-mono font-bold text-on-surface-variant text-xs">PRO-002 (Opção Alta Eficiência)</span>
                                            <span className="text-[10px] text-on-surface-variant bg-surface-container-high px-2.5 py-0.5 rounded-full border border-border-subtle">
                                                Enviada
                                            </span>
                                        </div>
                                        <div className="text-lg font-bold text-on-surface font-mono">
                                            {formatCurrency(formData.estimated_value * 1.15)}
                                        </div>
                                        <div className="grid grid-cols-2 gap-2 text-[11px] text-on-surface-variant pt-2 border-t border-border-subtle">
                                            <span>Potência: <strong className="text-secondary font-mono">{(formData.estimated_kwp * 1.1).toFixed(1)} kWp</strong></span>
                                            <span>Geração: <strong className="text-amber-400 font-mono">~{Math.round(formData.estimated_kwp * 1.1 * 130)} kWh/mês</strong></span>
                                            <span>Módulos: <strong className="text-on-surface">{Math.round((formData.estimated_kwp * 1.1 * 1000) / 650)}x 650W TOPCon</strong></span>
                                            <span>Inversor: <strong className="text-on-surface">Híbrido</strong></span>
                                        </div>
                                    </div>
                                    <div className="mt-4 pt-3 border-t border-border-subtle flex items-center justify-between">
                                        <span className="text-[11px] text-on-surface-variant">Payback estimado: 3.6 anos</span>
                                        <Button variant="ghost" size="sm" className="h-7 text-xs gap-1 text-on-surface-variant">
                                            <FileText className="size-3.5" />
                                            <span>Ver PDF</span>
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ABA 4: HISTÓRICO & TIMELINE DE INTERAÇÕES (RF1.6) */}
                    {activeTab === 'timeline' && (
                        <div className="space-y-4">
                            {/* Input de Novo Apontamento */}
                            <div className="bg-surface-container rounded-2xl p-4 border border-border-subtle space-y-2.5 shadow-xs">
                                <Label htmlFor="newComment" className="text-xs text-on-surface font-semibold flex items-center gap-1.5">
                                    <MessageSquare className="size-3.5 text-primary" />
                                    <span>Registrar Novo Apontamento / Atividade Comercial</span>
                                </Label>
                                <div className="flex gap-2">
                                    <Input
                                        id="newComment"
                                        placeholder="Ex: Cliente solicitou reajuste no prazo de entrega e enviou cópia da conta de energia..."
                                        value={newComment}
                                        onChange={(e) => setNewComment(e.target.value)}
                                        onKeyDown={(e) => {
                                             if (e.key === 'Enter') handleAddComment();
                                        }}
                                        className="h-9.5 text-xs bg-surface-container-low"
                                    />
                                    <Button
                                        variant="sunrise"
                                        size="sm"
                                        onClick={handleAddComment}
                                        disabled={!newComment.trim()}
                                        className="h-9.5 px-4 gap-1.5 shrink-0"
                                    >
                                        <Send className="size-3.5" />
                                        <span>Salvar</span>
                                    </Button>
                                </div>
                            </div>

                            {/* Lista da Linha do Tempo */}
                            <div className="space-y-3">
                                {localComments.map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex gap-3.5 bg-surface-container-low rounded-2xl p-4 border border-border-subtle text-xs"
                                    >
                                        <div className="size-7 rounded-full bg-secondary-container text-secondary flex items-center justify-center shrink-0 mt-0.5">
                                            <History className="size-3.5" />
                                        </div>
                                        <div className="space-y-1.5 flex-1">
                                            <div className="flex items-center justify-between text-xs">
                                                <span className="font-semibold text-on-surface">{item.author}</span>
                                                <span className="text-on-surface-variant text-[11px] font-mono">{item.time}</span>
                                            </div>
                                            <p className="text-on-surface-variant text-xs leading-relaxed">{item.text}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* RODAPÉ FIXO DA ABA LATERAL COM AÇÕES PRINCIPAIS */}
                <div className="p-4 px-6 bg-surface-container-lowest border-t border-border-subtle flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
                    <div className="text-xs text-on-surface-variant flex items-center gap-1.5">
                        <Shield className="size-3.5 text-secondary shrink-0" />
                        <span>Módulo Comercial integrado ao fluxo de Engenharia e Usinas (PRD RF1.5)</span>
                    </div>

                    <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
                        {isEditing ? (
                            <>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={handleCancelEdits}
                                    className="h-8.5 text-xs px-3"
                                >
                                    Cancelar
                                </Button>
                                <Button
                                    variant="sunrise"
                                    size="sm"
                                    onClick={handleSaveEdits}
                                    className="h-8.5 text-xs gap-1.5 shadow-sm px-4 font-semibold"
                                >
                                    <Check className="size-3.5" />
                                    <span>Salvar Alterações</span>
                                </Button>
                            </>
                        ) : (
                            <>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => onOpenChange(false)}
                                    className="h-8.5 text-xs px-3"
                                >
                                    Fechar
                                </Button>

                                {opportunity.stage === 'Contrato Assinado' ? (
                                    <Button
                                        variant="sunrise"
                                        size="sm"
                                        className="h-8.5 text-xs gap-1.5 shadow-sm px-4"
                                        onClick={() => {
                                            alert(`Contrato Assinado! Usina criada no módulo Usinas & Projetos herdando os dados de ${formData.client_name}.`);
                                            onOpenChange(false);
                                        }}
                                    >
                                        <CheckCircle2 className="size-3.5" />
                                        <span>Ver Usina na Engenharia</span>
                                    </Button>
                                ) : (
                                    <Button
                                        variant="glass"
                                        size="sm"
                                        className="h-8.5 text-xs gap-1.5 text-primary hover:text-white px-4"
                                        onClick={() => {
                                            onUpdateStage(opportunity.id, 'Contrato Assinado');
                                            alert(`Oportunidade ${opportunity.code} convertida para Contrato Assinado!`);
                                        }}
                                    >
                                        <Sparkles className="size-3.5 text-primary" />
                                        <span>Fechar Contrato</span>
                                    </Button>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
}
