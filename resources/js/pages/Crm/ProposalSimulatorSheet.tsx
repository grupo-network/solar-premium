import { useState, useMemo, useEffect, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
    SheetFooter,
} from '@/components/ui/sheet';
import {
    Sun,
    Zap,
    Printer,
    AlertCircle,
    Calculator,
    Save,
    Loader2,
    Cpu,
    DollarSign,
} from 'lucide-react';
import type { CommercialOpportunity, CommercialProposalItem } from '@/types/crm';

interface ProposalSimulatorSheetProps {
    opportunity?: CommercialOpportunity | null;
    opportunities?: CommercialOpportunity[];
    editingProposal?: CommercialProposalItem | null;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    trigger?: ReactNode;
    onOpportunityUpdated?: (updated: CommercialOpportunity) => void;
}

function getCsrfToken(): string {
    return (
        (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || ''
    );
}

function formatTodayBr(): string {
    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = now.getFullYear();

    return `${day}/${month}/${year}`;
}

function formatCurrency(value: number): string {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(value);
}

function buildInitialState(
    opportunity: CommercialOpportunity | null,
    editingProposal: CommercialProposalItem | null,
) {
    if (editingProposal) {
        return {
            optionName: editingProposal.option_name,
            clientName: editingProposal.client_name,
            city: editingProposal.city,
            state: editingProposal.state,
            proposalDate: editingProposal.proposal_date || formatTodayBr(),
            validityDays: editingProposal.validity_days || 3,
            consumptionKwh: editingProposal.consumption_kwh || 0,
            modulePowerW: editingProposal.module_power_w || 550,
            moduleCount: editingProposal.module_count || 1,
            inverterCount: editingProposal.inverter_count || 1,
            stringBoxCount: editingProposal.string_box_count ?? editingProposal.inverter_count ?? 1,
            transformerCount: editingProposal.transformer_count ?? 0,
            systemKwp: editingProposal.system_kwp || 0,
            estimatedGenerationKwh: editingProposal.estimated_monthly_generation_kwh || 0,
            areaM2: editingProposal.area_m2 || Number(((editingProposal.module_count || 1) * 2.8).toFixed(1)),
            moduleBrand: editingProposal.module_brand || '',
            inverterBrand: editingProposal.inverter_brand || '',
            inverterModel: editingProposal.inverter_model || '',
            inverterType: editingProposal.inverter_type || 'string',
            totalAmount: editingProposal.total_amount || 0,
            tariffKwh: editingProposal.tariff_kwh || 1.01,
            annualAdjustmentPct: editingProposal.annual_adjustment_pct ?? 8,
            gracePeriodMonths: editingProposal.grace_period_months ?? 9,
            applicationType: editingProposal.application_type || 'Poupança',
            monthlyInterestPct: editingProposal.monthly_interest_pct ?? 0.4,
            status: editingProposal.status || 'Em Análise',
        };
    }

    const consumption = opportunity?.consumption_kwh || 1000;
    const modulePowerW = opportunity?.module_power_w || 550;
    const fallbackKwp = opportunity?.estimated_kwp && opportunity.estimated_kwp > 0
        ? opportunity.estimated_kwp
        : Number((consumption / 125).toFixed(2));
    const moduleCount = opportunity?.module_count && opportunity.module_count > 0
        ? opportunity.module_count
        : Math.max(1, Math.round((fallbackKwp * 1000) / modulePowerW));
    const systemKwp = opportunity?.module_count && opportunity.module_count > 0
        ? Number(((moduleCount * modulePowerW) / 1000).toFixed(2))
        : Number(fallbackKwp.toFixed(2));
    const estimatedGenerationKwh = consumption > 0
        ? Math.round(consumption)
        : Math.round(systemKwp * 125);
    const inverterCount = opportunity?.inverter_count && opportunity.inverter_count > 0
        ? opportunity.inverter_count
        : 1;
    const totalAmount = opportunity?.estimated_value && opportunity.estimated_value > 0
        ? opportunity.estimated_value
        : Math.round(systemKwp * 4000);
    const nextOptionLetter = String.fromCharCode(65 + ((opportunity?.proposals?.length ?? 0) % 26));

    return {
        optionName: `Opção ${nextOptionLetter} — ${systemKwp.toFixed(2).replace('.', ',')} kWp`,
        clientName: opportunity?.client_name || '',
        city: opportunity?.city || '',
        state: opportunity?.state || '',
        proposalDate: formatTodayBr(),
        validityDays: 3,
        consumptionKwh: consumption,
        modulePowerW,
        moduleCount,
        inverterCount,
        stringBoxCount: inverterCount,
        transformerCount: 0,
        systemKwp,
        estimatedGenerationKwh,
        areaM2: Number((moduleCount * 2.8).toFixed(1)),
        moduleBrand: `Módulo Tier-1 ${modulePowerW}W`,
        inverterBrand: 'Inversor On-Grid Homologado',
        inverterModel: '',
        inverterType: 'string',
        totalAmount,
        tariffKwh: 1.01,
        annualAdjustmentPct: 8,
        gracePeriodMonths: 9,
        applicationType: 'Poupança',
        monthlyInterestPct: 0.4,
        status: 'Em Análise',
    };
}

export function ProposalSimulatorSheet({
    opportunity = null,
    opportunities = [],
    editingProposal = null,
    open: controlledOpen,
    onOpenChange,
    trigger,
    onOpportunityUpdated,
}: ProposalSimulatorSheetProps) {
    const [internalOpen, setInternalOpen] = useState(false);
    const isControlled = controlledOpen !== undefined;
    const isOpen = isControlled ? controlledOpen : internalOpen;

    const setOpen = (next: boolean) => {
        if (!isControlled) {
            setInternalOpen(next);
        }
        onOpenChange?.(next);
    };

    const [selectedOpportunityId, setSelectedOpportunityId] = useState<number | ''>(
        opportunity?.id ?? '',
    );

    const activeOpportunity = useMemo(() => {
        if (opportunity) {
            return opportunity;
        }
        if (selectedOpportunityId !== '') {
            return opportunities.find((item) => item.id === selectedOpportunityId) ?? null;
        }
        return null;
    }, [opportunity, opportunities, selectedOpportunityId]);

    const initial = useMemo(
        () => buildInitialState(activeOpportunity, editingProposal),
        [activeOpportunity, editingProposal],
    );

    const [optionName, setOptionName] = useState(initial.optionName);
    const [clientName, setClientName] = useState(initial.clientName);
    const [city, setCity] = useState(initial.city);
    const [stateUf, setStateUf] = useState(initial.state);
    const [proposalDate, setProposalDate] = useState(initial.proposalDate);
    const [validityDays, setValidityDays] = useState<number>(initial.validityDays);
    const [consumptionKwh, setConsumptionKwh] = useState<number>(initial.consumptionKwh);
    const [modulePowerW, setModulePowerW] = useState<number>(initial.modulePowerW);
    const [moduleCount, setModuleCount] = useState<number>(initial.moduleCount);
    const [inverterCount, setInverterCount] = useState<number>(initial.inverterCount);
    const [stringBoxCount, setStringBoxCount] = useState<number>(initial.stringBoxCount);
    const [transformerCount, setTransformerCount] = useState<number>(initial.transformerCount);
    const [systemKwp, setSystemKwp] = useState<number>(initial.systemKwp);
    const [estimatedGenerationKwh, setEstimatedGenerationKwh] = useState<number>(
        initial.estimatedGenerationKwh,
    );
    const [areaM2, setAreaM2] = useState<number>(initial.areaM2);
    const [moduleBrand, setModuleBrand] = useState(initial.moduleBrand);
    const [inverterBrand, setInverterBrand] = useState(initial.inverterBrand);
    const [inverterModel, setInverterModel] = useState(initial.inverterModel);
    const [inverterType, setInverterType] = useState(initial.inverterType);
    const [totalAmount, setTotalAmount] = useState<number>(initial.totalAmount);
    const [tariffKwh, setTariffKwh] = useState<number>(initial.tariffKwh);
    const [annualAdjustmentPct, setAnnualAdjustmentPct] = useState<number>(
        initial.annualAdjustmentPct,
    );
    const [gracePeriodMonths, setGracePeriodMonths] = useState<number>(initial.gracePeriodMonths);
    const [applicationType, setApplicationType] = useState(initial.applicationType);
    const [monthlyInterestPct, setMonthlyInterestPct] = useState<number>(
        initial.monthlyInterestPct,
    );
    const [status, setStatus] = useState<string>(initial.status);

    const [isSaving, setIsSaving] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    // Reidrata o formulário sempre que o sheet abrir ou trocar a oportunidade / proposta em edição
    useEffect(() => {
        if (!isOpen) {
            return;
        }

        if (opportunity) {
            setSelectedOpportunityId(opportunity.id);
        }

        const next = buildInitialState(activeOpportunity, editingProposal);
        setOptionName(next.optionName);
        setClientName(next.clientName);
        setCity(next.city);
        setStateUf(next.state);
        setProposalDate(next.proposalDate);
        setValidityDays(next.validityDays);
        setConsumptionKwh(next.consumptionKwh);
        setModulePowerW(next.modulePowerW);
        setModuleCount(next.moduleCount);
        setInverterCount(next.inverterCount);
        setStringBoxCount(next.stringBoxCount);
        setTransformerCount(next.transformerCount);
        setSystemKwp(next.systemKwp);
        setEstimatedGenerationKwh(next.estimatedGenerationKwh);
        setAreaM2(next.areaM2);
        setModuleBrand(next.moduleBrand);
        setInverterBrand(next.inverterBrand);
        setInverterModel(next.inverterModel);
        setInverterType(next.inverterType);
        setTotalAmount(next.totalAmount);
        setTariffKwh(next.tariffKwh);
        setAnnualAdjustmentPct(next.annualAdjustmentPct);
        setGracePeriodMonths(next.gracePeriodMonths);
        setApplicationType(next.applicationType);
        setMonthlyInterestPct(next.monthlyInterestPct);
        setStatus(next.status);
        setErrorMessage(null);
    }, [isOpen, activeOpportunity, editingProposal, opportunity]);

    const handleModuleCountChange = (nextCount: number) => {
        setModuleCount(nextCount);
        if (nextCount > 0 && modulePowerW > 0) {
            const nextKwp = Number(((nextCount * modulePowerW) / 1000).toFixed(2));
            setSystemKwp(nextKwp);
            setAreaM2(Number((nextCount * 2.8).toFixed(1)));
            setEstimatedGenerationKwh(Math.round(nextKwp * 125));
        }
    };

    const handleModulePowerChange = (nextPowerW: number) => {
        setModulePowerW(nextPowerW);
        if (moduleCount > 0 && nextPowerW > 0) {
            const nextKwp = Number(((moduleCount * nextPowerW) / 1000).toFixed(2));
            setSystemKwp(nextKwp);
            setEstimatedGenerationKwh(Math.round(nextKwp * 125));
        }
    };

    const handleRecalculateFromConsumption = () => {
        if (consumptionKwh <= 0 || modulePowerW <= 0) {
            return;
        }
        const recommendedKwp = consumptionKwh / 125;
        const recommendedModules = Math.max(1, Math.round((recommendedKwp * 1000) / modulePowerW));
        const exactKwp = Number(((recommendedModules * modulePowerW) / 1000).toFixed(2));
        setModuleCount(recommendedModules);
        setSystemKwp(exactKwp);
        setAreaM2(Number((recommendedModules * 2.8).toFixed(1)));
        setEstimatedGenerationKwh(Math.round(exactKwp * 125));
    };

    const financialPreview = useMemo(() => {
        const monthlySavings = estimatedGenerationKwh * tariffKwh;
        const paybackMonths = monthlySavings > 0 ? Math.ceil(totalAmount / monthlySavings) : 0;

        let gross20Years = 0;
        const adj = annualAdjustmentPct / 100;
        for (let year = 1; year <= 20; year++) {
            gross20Years += tariffKwh * Math.pow(1 + adj, year - 1) * estimatedGenerationKwh * 12;
        }
        const net20Years = Math.max(0, gross20Years - totalAmount);

        return {
            monthlySavings,
            paybackMonths,
            net20Years,
        };
    }, [estimatedGenerationKwh, tariffKwh, totalAmount, annualAdjustmentPct]);

    const handlePersistProposal = async (openPrintAfterSave: boolean) => {
        if (!activeOpportunity) {
            setErrorMessage('Selecione uma oportunidade do CRM para vincular a proposta.');
            return;
        }

        if (!optionName.trim()) {
            setErrorMessage('Informe o nome/título da opção da proposta.');
            return;
        }

        if (moduleCount < 1 || inverterCount < 1) {
            setErrorMessage('Informe ao menos 1 placa e 1 inversor.');
            return;
        }

        if (systemKwp <= 0 || estimatedGenerationKwh <= 0) {
            setErrorMessage('Informe potência (kWp) e geração média mensal maiores que zero.');
            return;
        }

        // Abre a janela antes do await para evitar bloqueio de pop-up em navegadores
        const printWindow = openPrintAfterSave ? window.open('', '_blank') : null;

        setIsSaving(true);
        setErrorMessage(null);

        const endpoint = editingProposal
            ? `/api/crm/opportunities/${activeOpportunity.id}/proposals/${editingProposal.id}`
            : `/api/crm/opportunities/${activeOpportunity.id}/proposals`;

        const payload = {
            option_name: optionName.trim(),
            client_name: clientName.trim() || activeOpportunity.client_name,
            city: city.trim() || activeOpportunity.city,
            state: stateUf.trim().toUpperCase() || activeOpportunity.state,
            proposal_date: proposalDate.trim() || formatTodayBr(),
            validity_days: Math.max(1, Number(validityDays) || 3),
            consumption_kwh: Math.max(0, Number(consumptionKwh) || 0),
            system_kwp: Math.max(0.1, Number(systemKwp) || 0),
            estimated_monthly_generation_kwh: Math.max(1, Number(estimatedGenerationKwh) || 0),
            area_m2: Math.max(0, Number(areaM2) || 0),
            area_per_module_m2: 2.8,
            module_brand: moduleBrand.trim() || null,
            module_power_w: Math.max(100, Number(modulePowerW) || 550),
            module_count: Math.max(1, Math.round(Number(moduleCount) || 1)),
            inverter_brand: inverterBrand.trim() || null,
            inverter_model: inverterModel.trim() || null,
            inverter_type: inverterType,
            inverter_count: Math.max(1, Math.round(Number(inverterCount) || 1)),
            string_box_count: Math.max(0, Math.round(Number(stringBoxCount) || 0)),
            transformer_count: transformerCount > 0 ? Math.round(transformerCount) : null,
            total_amount: Math.max(0, Number(totalAmount) || 0),
            tariff_kwh: Math.max(0.01, Number(tariffKwh) || 1.01),
            annual_adjustment_pct: Math.max(0, Number(annualAdjustmentPct) || 0),
            grace_period_months: Math.max(0, Math.round(Number(gracePeriodMonths) || 0)),
            application_type: applicationType.trim() || 'Poupança',
            monthly_interest_pct: Math.max(0, Number(monthlyInterestPct) || 0),
            status,
        };

        try {
            const res = await fetch(endpoint, {
                method: editingProposal ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                },
                body: JSON.stringify(payload),
            });

            if (!res.ok) {
                const errJson = await res.json().catch(() => null);
                const firstErr = errJson?.message || 'Não foi possível salvar a proposta. Verifique os campos informados.';
                setErrorMessage(firstErr);
                printWindow?.close();
                return;
            }

            const json = await res.json();
            if (json.opportunity) {
                onOpportunityUpdated?.(json.opportunity as CommercialOpportunity);
            }

            if (openPrintAfterSave && json.proposal?.print_url) {
                if (printWindow) {
                    printWindow.location.href = json.proposal.print_url;
                } else {
                    window.open(json.proposal.print_url, '_blank', 'noopener,noreferrer');
                }
            } else {
                printWindow?.close();
            }

            setOpen(false);
        } catch {
            printWindow?.close();
            setErrorMessage('Erro de conexão ao salvar a proposta. Tente novamente.');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Sheet open={isOpen} onOpenChange={setOpen}>
            {trigger && <SheetTrigger asChild>{trigger}</SheetTrigger>}

            <SheetContent className="w-full sm:max-w-2xl overflow-y-auto bg-surface-container-high border-border-glass text-on-surface flex flex-col p-0 gap-0">
                <SheetHeader className="px-6 pt-5 pb-4 border-b border-border-subtle bg-surface-container-low shrink-0">
                    <div className="flex items-center gap-2.5">
                        <div className="size-8 rounded-xl bg-primary-container/20 text-primary flex items-center justify-center border border-primary/30 shrink-0">
                            <Sun className="size-4 text-primary" />
                        </div>
                        <div className="min-w-0">
                            <SheetTitle className="text-lg font-headline font-semibold text-on-surface truncate">
                                {editingProposal
                                    ? `Editar Proposta ${editingProposal.code}`
                                    : 'Gerador de Proposta Técnico-Comercial (PDF A4)'}
                            </SheetTitle>
                            <SheetDescription className="text-xs text-on-surface-variant">
                                Defina equipamentos manualmente e gere a proposta diagramada em 7 páginas A4 com gráficos dinâmicos.
                            </SheetDescription>
                        </div>
                    </div>
                </SheetHeader>

                <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5 text-xs">
                    {errorMessage && (
                        <div className="p-3 bg-destructive/10 border border-destructive/30 text-destructive text-xs rounded-lg flex items-center gap-2">
                            <AlertCircle className="size-4 shrink-0" />
                            <span>{errorMessage}</span>
                        </div>
                    )}

                    {/* Seletor de oportunidade quando aberto fora do drawer */}
                    {!opportunity && opportunities.length > 0 && (
                        <div className="space-y-1.5 bg-surface-container-low p-3.5 rounded-xl border border-border-subtle">
                            <Label htmlFor="proposal-opportunity-select" className="text-xs font-semibold text-on-surface">
                                Vincular à Oportunidade do CRM <span className="text-primary">*</span>
                            </Label>
                            <select
                                id="proposal-opportunity-select"
                                value={selectedOpportunityId}
                                onChange={(e) =>
                                    setSelectedOpportunityId(e.target.value ? Number(e.target.value) : '')
                                }
                                className="w-full h-9 rounded-lg border border-border-subtle bg-surface-container-lowest px-3 text-xs text-on-surface outline-none focus:border-primary"
                            >
                                <option value="">Selecione uma oportunidade...</option>
                                {opportunities.map((item) => (
                                    <option key={item.id} value={item.id}>
                                        {item.code} — {item.client_name} ({item.city}/{item.state})
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    {/* Resumo Dinâmico em Tempo Real (Prévia dos KPIs do PDF) */}
                    <div className="rounded-xl border border-primary/30 bg-gradient-to-br from-surface-container to-surface-container-low p-4 shadow-xs">
                        <div className="flex items-center justify-between gap-2 mb-3">
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider font-semibold text-primary">
                                <Zap className="size-3.5" />
                                Prévia Dinâmica da Proposta A4
                            </span>
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-surface-container-high text-on-surface-variant border border-border-subtle">
                                Gráficos 12m + Payback 20 anos
                            </span>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono">
                            <div className="bg-surface-container-lowest/90 rounded-lg p-2.5 border border-border-subtle">
                                <span className="block text-[10px] text-on-surface-variant font-sans">Potência UFV</span>
                                <span className="text-sm font-bold text-primary">
                                    {systemKwp.toFixed(2).replace('.', ',')} kWp
                                </span>
                                <span className="block text-[10px] text-on-surface-variant">
                                    {moduleCount} placas • {inverterCount} inv.
                                </span>
                            </div>

                            <div className="bg-surface-container-lowest/90 rounded-lg p-2.5 border border-border-subtle">
                                <span className="block text-[10px] text-on-surface-variant font-sans">Geração Média</span>
                                <span className="text-sm font-bold text-on-surface">
                                    {Math.round(estimatedGenerationKwh).toLocaleString('pt-BR')}
                                </span>
                                <span className="block text-[10px] text-on-surface-variant">kWh/mês</span>
                            </div>

                            <div className="bg-surface-container-lowest/90 rounded-lg p-2.5 border border-border-subtle">
                                <span className="block text-[10px] text-on-surface-variant font-sans">Economia / Mês</span>
                                <span className="text-sm font-bold text-tertiary">
                                    {formatCurrency(financialPreview.monthlySavings)}
                                </span>
                                <span className="block text-[10px] text-on-surface-variant">
                                    Payback ~{financialPreview.paybackMonths}m
                                </span>
                            </div>

                            <div className="bg-surface-container-lowest/90 rounded-lg p-2.5 border border-border-subtle">
                                <span className="block text-[10px] text-on-surface-variant font-sans">Retorno 20 Anos</span>
                                <span className="text-sm font-bold text-on-surface">
                                    ~R$ {Math.round(financialPreview.net20Years / 1000).toLocaleString('pt-BR')} mil
                                </span>
                                <span className="block text-[10px] text-on-surface-variant">
                                    Área {areaM2.toFixed(1).replace('.', ',')} m²
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* 1. Identificação do Cliente & Proposta */}
                    <section className="space-y-3 bg-surface-container-low rounded-xl p-4 border border-border-subtle">
                        <h4 className="text-xs font-semibold text-on-surface uppercase tracking-wider font-mono">
                            1. Identificação na Proposta
                        </h4>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="space-y-1">
                                <Label htmlFor="prop-option-name" className="text-xs">Nome da Opção / Cenário *</Label>
                                <Input
                                    id="prop-option-name"
                                    value={optionName}
                                    onChange={(e) => setOptionName(e.target.value)}
                                    placeholder="Ex: Opção A — Sistema 8,00 kWp"
                                    className="h-8.5 text-xs bg-surface-container-lowest"
                                />
                            </div>
                            <div className="space-y-1">
                                <Label htmlFor="prop-client-name" className="text-xs">Nome do Cliente na Capa *</Label>
                                <Input
                                    id="prop-client-name"
                                    value={clientName}
                                    onChange={(e) => setClientName(e.target.value)}
                                    placeholder="Ex: Paulo Henrique"
                                    className="h-8.5 text-xs bg-surface-container-lowest"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            <div className="col-span-2 sm:col-span-1 space-y-1">
                                <Label htmlFor="prop-city" className="text-xs">Cidade</Label>
                                <Input
                                    id="prop-city"
                                    value={city}
                                    onChange={(e) => setCity(e.target.value)}
                                    placeholder="Ex: Montes Claros"
                                    className="h-8.5 text-xs bg-surface-container-lowest"
                                />
                            </div>
                            <div className="space-y-1">
                                <Label htmlFor="prop-state" className="text-xs">UF</Label>
                                <Input
                                    id="prop-state"
                                    value={stateUf}
                                    maxLength={2}
                                    onChange={(e) => setStateUf(e.target.value.toUpperCase())}
                                    placeholder="MG"
                                    className="h-8.5 text-xs bg-surface-container-lowest font-mono uppercase text-center"
                                />
                            </div>
                            <div className="space-y-1">
                                <Label htmlFor="prop-date" className="text-xs">Data</Label>
                                <Input
                                    id="prop-date"
                                    value={proposalDate}
                                    onChange={(e) => setProposalDate(e.target.value)}
                                    placeholder="26/11/2026"
                                    className="h-8.5 text-xs bg-surface-container-lowest font-mono"
                                />
                            </div>
                            <div className="space-y-1">
                                <Label htmlFor="prop-validity" className="text-xs">Validade (dias)</Label>
                                <Input
                                    id="prop-validity"
                                    type="number"
                                    min={1}
                                    value={validityDays}
                                    onChange={(e) => setValidityDays(Number(e.target.value) || 3)}
                                    className="h-8.5 text-xs bg-surface-container-lowest font-mono"
                                />
                            </div>
                        </div>
                    </section>

                    {/* 2. Equipamentos & Dimensionamento Manual */}
                    <section className="space-y-3 bg-surface-container-low rounded-xl p-4 border border-border-subtle">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h4 className="inline-flex items-center gap-1.5 text-xs font-semibold text-on-surface uppercase tracking-wider font-mono">
                                <Cpu className="size-3.5 text-primary" />
                                2. Placas, Inversores &amp; Dimensionamento
                            </h4>
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={handleRecalculateFromConsumption}
                                disabled={consumptionKwh <= 0}
                                className="h-6.5 px-2 text-[11px] text-primary hover:bg-primary/10 gap-1"
                                title="Sugerir quantidade de placas e kWp com base no consumo médio"
                            >
                                <Calculator className="size-3" />
                                <span>Sugerir pelo consumo</span>
                            </Button>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            <div className="space-y-1">
                                <Label htmlFor="prop-module-count" className="text-xs font-semibold text-primary">
                                    Qtd. Placas *
                                </Label>
                                <Input
                                    id="prop-module-count"
                                    type="number"
                                    min={1}
                                    value={moduleCount || ''}
                                    onChange={(e) => handleModuleCountChange(Math.max(0, parseInt(e.target.value, 10) || 0))}
                                    className="h-8.5 text-xs bg-surface-container-lowest font-mono font-bold border-primary/40"
                                />
                            </div>
                            <div className="space-y-1">
                                <Label htmlFor="prop-module-power" className="text-xs">Pot. Placa (W)</Label>
                                <Input
                                    id="prop-module-power"
                                    type="number"
                                    min={100}
                                    step={5}
                                    value={modulePowerW || ''}
                                    onChange={(e) => handleModulePowerChange(Math.max(0, parseInt(e.target.value, 10) || 0))}
                                    className="h-8.5 text-xs bg-surface-container-lowest font-mono"
                                />
                            </div>
                            <div className="space-y-1">
                                <Label htmlFor="prop-inverter-count" className="text-xs font-semibold text-primary">
                                    Qtd. Inversores *
                                </Label>
                                <Input
                                    id="prop-inverter-count"
                                    type="number"
                                    min={1}
                                    value={inverterCount || ''}
                                    onChange={(e) => {
                                        const val = Math.max(0, parseInt(e.target.value, 10) || 0);
                                        setInverterCount(val);
                                        setStringBoxCount(val);
                                    }}
                                    className="h-8.5 text-xs bg-surface-container-lowest font-mono font-bold border-primary/40"
                                />
                            </div>
                            <div className="space-y-1">
                                <Label htmlFor="prop-stringbox-count" className="text-xs">Qtd. String Box</Label>
                                <Input
                                    id="prop-stringbox-count"
                                    type="number"
                                    min={0}
                                    value={stringBoxCount}
                                    onChange={(e) => setStringBoxCount(Math.max(0, parseInt(e.target.value, 10) || 0))}
                                    className="h-8.5 text-xs bg-surface-container-lowest font-mono"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            <div className="space-y-1">
                                <Label htmlFor="prop-system-kwp" className="text-xs">Potência (kWp) *</Label>
                                <Input
                                    id="prop-system-kwp"
                                    type="number"
                                    step="0.01"
                                    min={0.1}
                                    value={systemKwp || ''}
                                    onChange={(e) => setSystemKwp(parseFloat(e.target.value) || 0)}
                                    className="h-8.5 text-xs bg-surface-container-lowest font-mono"
                                />
                            </div>
                            <div className="space-y-1">
                                <Label htmlFor="prop-consumption" className="text-xs">Consumo (kWh/mês)</Label>
                                <Input
                                    id="prop-consumption"
                                    type="number"
                                    min={0}
                                    value={consumptionKwh || ''}
                                    onChange={(e) => setConsumptionKwh(parseFloat(e.target.value) || 0)}
                                    className="h-8.5 text-xs bg-surface-container-lowest font-mono"
                                />
                            </div>
                            <div className="space-y-1">
                                <Label htmlFor="prop-generation" className="text-xs">Geração (kWh/mês) *</Label>
                                <Input
                                    id="prop-generation"
                                    type="number"
                                    min={1}
                                    value={estimatedGenerationKwh || ''}
                                    onChange={(e) => setEstimatedGenerationKwh(parseFloat(e.target.value) || 0)}
                                    className="h-8.5 text-xs bg-surface-container-lowest font-mono"
                                />
                            </div>
                            <div className="space-y-1">
                                <Label htmlFor="prop-area" className="text-xs">Área (m²)</Label>
                                <Input
                                    id="prop-area"
                                    type="number"
                                    step="0.1"
                                    min={0}
                                    value={areaM2 || ''}
                                    onChange={(e) => setAreaM2(parseFloat(e.target.value) || 0)}
                                    className="h-8.5 text-xs bg-surface-container-lowest font-mono"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div className="space-y-1">
                                <Label htmlFor="prop-module-brand" className="text-xs">Marca / Modelo Módulo</Label>
                                <Input
                                    id="prop-module-brand"
                                    value={moduleBrand}
                                    onChange={(e) => setModuleBrand(e.target.value)}
                                    placeholder="Ex: Canadian Solar 550W"
                                    className="h-8.5 text-xs bg-surface-container-lowest"
                                />
                            </div>
                            <div className="space-y-1">
                                <Label htmlFor="prop-inverter-brand" className="text-xs">Marca / Modelo Inversor</Label>
                                <Input
                                    id="prop-inverter-brand"
                                    value={inverterBrand}
                                    onChange={(e) => setInverterBrand(e.target.value)}
                                    placeholder="Ex: Growatt 8kW"
                                    className="h-8.5 text-xs bg-surface-container-lowest"
                                />
                            </div>
                            <div className="space-y-1">
                                <Label htmlFor="prop-trafo-count" className="text-xs">Qtd. Trafo (0 = N/A)</Label>
                                <Input
                                    id="prop-trafo-count"
                                    type="number"
                                    min={0}
                                    value={transformerCount}
                                    onChange={(e) => setTransformerCount(Math.max(0, parseInt(e.target.value, 10) || 0))}
                                    className="h-8.5 text-xs bg-surface-container-lowest font-mono"
                                />
                            </div>
                        </div>
                    </section>

                    {/* 3. Investimento & Premissas Financeiras (Gráficos 20 anos) */}
                    <section className="space-y-3 bg-surface-container-low rounded-xl p-4 border border-border-subtle">
                        <h4 className="inline-flex items-center gap-1.5 text-xs font-semibold text-on-surface uppercase tracking-wider font-mono">
                            <DollarSign className="size-3.5 text-tertiary" />
                            3. Investimento &amp; Premissas dos Gráficos Financeiros
                        </h4>

                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                            <div className="space-y-1">
                                <Label htmlFor="prop-total-amount" className="text-xs font-semibold text-on-surface">
                                    Valor Investimento (R$) *
                                </Label>
                                <Input
                                    id="prop-total-amount"
                                    type="number"
                                    step="100"
                                    min={0}
                                    value={totalAmount || ''}
                                    onChange={(e) => setTotalAmount(parseFloat(e.target.value) || 0)}
                                    className="h-8.5 text-xs bg-surface-container-lowest font-mono font-bold"
                                />
                            </div>
                            <div className="space-y-1">
                                <Label htmlFor="prop-tariff" className="text-xs">Tarifa kWh (R$)</Label>
                                <Input
                                    id="prop-tariff"
                                    type="number"
                                    step="0.01"
                                    min={0.01}
                                    value={tariffKwh}
                                    onChange={(e) => setTariffKwh(parseFloat(e.target.value) || 1.01)}
                                    className="h-8.5 text-xs bg-surface-container-lowest font-mono"
                                />
                            </div>
                            <div className="space-y-1">
                                <Label htmlFor="prop-adjustment" className="text-xs">Reajuste Anual (%)</Label>
                                <Input
                                    id="prop-adjustment"
                                    type="number"
                                    step="0.5"
                                    min={0}
                                    value={annualAdjustmentPct}
                                    onChange={(e) => setAnnualAdjustmentPct(parseFloat(e.target.value) || 0)}
                                    className="h-8.5 text-xs bg-surface-container-lowest font-mono"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            <div className="space-y-1">
                                <Label htmlFor="prop-grace" className="text-xs">Carência (meses)</Label>
                                <Input
                                    id="prop-grace"
                                    type="number"
                                    min={0}
                                    value={gracePeriodMonths}
                                    onChange={(e) => setGracePeriodMonths(parseInt(e.target.value, 10) || 0)}
                                    className="h-8.5 text-xs bg-surface-container-lowest font-mono"
                                />
                            </div>
                            <div className="space-y-1">
                                <Label htmlFor="prop-interest" className="text-xs">Juros Aplic. (% a.m.)</Label>
                                <Input
                                    id="prop-interest"
                                    type="number"
                                    step="0.05"
                                    min={0}
                                    value={monthlyInterestPct}
                                    onChange={(e) => setMonthlyInterestPct(parseFloat(e.target.value) || 0)}
                                    className="h-8.5 text-xs bg-surface-container-lowest font-mono"
                                />
                            </div>
                            <div className="space-y-1">
                                <Label htmlFor="prop-app-type" className="text-xs">Tipo Aplicação</Label>
                                <Input
                                    id="prop-app-type"
                                    value={applicationType}
                                    onChange={(e) => setApplicationType(e.target.value)}
                                    className="h-8.5 text-xs bg-surface-container-lowest"
                                />
                            </div>
                            <div className="space-y-1">
                                <Label htmlFor="prop-status" className="text-xs">Status</Label>
                                <select
                                    id="prop-status"
                                    value={status}
                                    onChange={(e) => setStatus(e.target.value)}
                                    className="w-full h-8.5 rounded-md border border-border-subtle bg-surface-container-lowest px-2 text-xs text-on-surface outline-none focus:border-primary"
                                >
                                    <option value="Em Análise">Em Análise</option>
                                    <option value="Enviada">Enviada</option>
                                    <option value="Aprovada">Aprovada</option>
                                    <option value="Não Selecionada">Não Selecionada</option>
                                </select>
                            </div>
                        </div>
                    </section>
                </div>

                <SheetFooter className="px-6 py-4 border-t border-border-subtle bg-surface-container-low shrink-0 flex flex-col sm:flex-row items-center justify-end gap-2.5">
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setOpen(false)}
                        disabled={isSaving}
                        className="w-full sm:w-auto text-xs"
                    >
                        Cancelar
                    </Button>
                    <Button
                        type="button"
                        variant="glass"
                        size="sm"
                        disabled={isSaving || !activeOpportunity}
                        onClick={() => handlePersistProposal(false)}
                        className="w-full sm:w-auto text-xs gap-1.5"
                    >
                        {isSaving ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5 text-tertiary" />}
                        <span>{editingProposal ? 'Salvar Alterações' : 'Salvar Proposta'}</span>
                    </Button>
                    <Button
                        type="button"
                        variant="sunrise"
                        size="sm"
                        disabled={isSaving || !activeOpportunity}
                        onClick={() => handlePersistProposal(true)}
                        className="w-full sm:w-auto text-xs font-semibold gap-1.5"
                    >
                        {isSaving ? <Loader2 className="size-3.5 animate-spin" /> : <Printer className="size-3.5" />}
                        <span>Salvar e Abrir PDF (A4)</span>
                    </Button>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    );
}

export default ProposalSimulatorSheet;
