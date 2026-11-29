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
    type:
        | 'system'
        | 'note'
        | 'edit'
        | 'stage_change'
        | 'attachment'
        | 'archive'
        | 'proposal'
        | string;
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
    installation_type?:
        | 'Solo'
        | 'Telhado Cerâmico'
        | 'Telhado Metálico'
        | 'Fibrocimento'
        | 'Carport'
        | '';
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
