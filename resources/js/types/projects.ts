import type { StatusPillProps } from '@/components/ui/status-pill';

export type KanbanColumnColorKey =
    | 'secondary'
    | 'primary'
    | 'emerald'
    | 'tertiary'
    | 'warning'
    | 'sky'
    | 'indigo'
    | 'rose';

export interface KanbanColumnConfig {
    id: string;
    title: string;
    subtitle: string;
    color: KanbanColumnColorKey;
    progress_percentage: number;
}

export interface ChecklistTemplateItem {
    id: number;
    title: string;
    stage: string;
}

export interface ProjectCardDisplayConfig {
    show_uc: boolean;
    show_engineer: boolean;
    show_location: boolean;
    show_progress: boolean;
    show_distributor: boolean;
    show_field_team: boolean;
}

export interface ProjectModuleSettings {
    kanban_columns: KanbanColumnConfig[];
    default_checklist: ChecklistTemplateItem[];
    homologation_stages: string[];
    distributors: string[];
    field_teams: string[];
    installation_types: string[];
    attachment_categories: string[];
    card_display: ProjectCardDisplayConfig;
}

export interface ProjectAttachment {
    id: number;
    name: string;
    size: number;
    type: string;
    category: string;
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

export interface ProjectActivityItem {
    id: number;
    type: string;
    description: string;
    author: string;
    created_at: string;
    created_at_iso?: string;
}

export interface ProjectItem {
    id: number;
    code: string;
    client_name: string;
    consumer_unit_code?: string;
    power_kwp: number;
    status: string;
    is_archived?: boolean;
    responsible_engineer?: { id: number; name: string } | null;
    responsible_engineer_id?: number | null;
    responsible_engineer_name?: string;
    city?: string;
    state?: string;
    address?: string;
    distributor?: string;
    installation_type?: string;
    inverter_spec?: string;
    module_spec?: string;
    homologation_protocol?: string;
    homologation_stage?: string | null;
    field_team?: string;
    scheduled_start?: string | null;
    expected_delivery?: string | null;
    notes?: string;
    checklist?: ProjectMilestoneItem[] | null;
    attachments?: ProjectAttachment[];
    activities?: ProjectActivityItem[];
    created_at?: string;
}

export interface KanbanColorVisual {
    key: KanbanColumnColorKey;
    label: string;
    dotClass: string;
    glowClass?: string;
    pillStatus: NonNullable<StatusPillProps['status']>;
}

export const KANBAN_COLOR_PALETTE: Record<KanbanColumnColorKey, KanbanColorVisual> = {
    secondary: {
        key: 'secondary',
        label: 'Âmbar / Dourado',
        dotClass: 'bg-secondary',
        pillStatus: 'review',
    },
    primary: {
        key: 'primary',
        label: 'Laranja Solar',
        dotClass: 'bg-primary-container',
        glowClass: 'shadow-[0_0_8px_#ff6400]',
        pillStatus: 'progress',
    },
    emerald: {
        key: 'emerald',
        label: 'Esmeralda',
        dotClass: 'bg-emerald-400',
        glowClass: 'shadow-[0_0_8px_#00e475]',
        pillStatus: 'completed',
    },
    tertiary: {
        key: 'tertiary',
        label: 'Verde Floresta',
        dotClass: 'bg-tertiary',
        glowClass: 'shadow-[0_0_8px_#00e475]',
        pillStatus: 'live',
    },
    warning: {
        key: 'warning',
        label: 'Terracota',
        dotClass: 'bg-warning',
        pillStatus: 'warning',
    },
    sky: {
        key: 'sky',
        label: 'Azul Celeste',
        dotClass: 'bg-sky-400',
        pillStatus: 'active',
    },
    indigo: {
        key: 'indigo',
        label: 'Índigo',
        dotClass: 'bg-indigo-400',
        pillStatus: 'review',
    },
    rose: {
        key: 'rose',
        label: 'Rubi',
        dotClass: 'bg-rose-400',
        pillStatus: 'critical',
    },
};

export const KANBAN_COLOR_LIST: KanbanColorVisual[] = Object.values(KANBAN_COLOR_PALETTE);

export function getKanbanColorVisual(color?: string): KanbanColorVisual {
    if (color && color in KANBAN_COLOR_PALETTE) {
        return KANBAN_COLOR_PALETTE[color as KanbanColumnColorKey];
    }
    return KANBAN_COLOR_PALETTE.secondary;
}

export const DEFAULT_PROJECT_SETTINGS: ProjectModuleSettings = {
    kanban_columns: [
        {
            id: 'Engenharia',
            title: 'Engenharia',
            subtitle: 'Projetos & Homologação',
            color: 'secondary',
            progress_percentage: 25,
        },
        {
            id: 'Em Obra',
            title: 'Em Obra',
            subtitle: 'Montagem & Canteiro',
            color: 'primary',
            progress_percentage: 65,
        },
        {
            id: 'Concluído',
            title: 'Concluído',
            subtitle: 'Operando no Grid',
            color: 'emerald',
            progress_percentage: 100,
        },
        {
            id: 'Pós-Venda',
            title: 'Pós-Venda',
            subtitle: 'O&M & Garantia',
            color: 'tertiary',
            progress_percentage: 100,
        },
    ],
    default_checklist: [
        {
            id: 1,
            title: 'Vistoria técnica e levantamento fotográfico em campo',
            stage: 'Engenharia',
        },
        {
            id: 2,
            title: 'Projeto executivo, diagrama unifilar e emissão de ART',
            stage: 'Engenharia',
        },
        {
            id: 3,
            title: 'Parecer de acesso aprovado pela distribuidora',
            stage: 'Homologação',
        },
        {
            id: 4,
            title: 'Recebimento de módulos, inversores e estruturas no canteiro',
            stage: 'Suprimentos',
        },
        {
            id: 5,
            title: 'Montagem mecânica, string box, aterramento e cabeamento CA/CC',
            stage: 'Obra',
        },
        {
            id: 6,
            title: 'Comissionamento, testes de isolação e troca do medidor bidirecional',
            stage: 'Grid',
        },
    ],
    homologation_stages: [
        'Não Iniciada',
        'ART & Memorial',
        'Aguardando Parecer',
        'Parecer Aprovado',
        'Vistoria Solicitada',
        'Conectado ao Grid',
    ],
    distributors: [
        'CPFL Paulista',
        'CEMIG',
        'Enel SP',
        'Energisa',
        'Neoenergia Coelba',
        'Equatorial',
        'Copel',
        'Celesc',
    ],
    field_teams: ['Equipe Interna', 'Equipe Alfa', 'Equipe Bravo'],
    installation_types: [
        'Telhado Metálico',
        'Telhado Cerâmico',
        'Fibrocimento',
        'Solo',
        'Carport',
    ],
    attachment_categories: [
        'Projeto / ART',
        'Memorial / Parecer',
        'Foto de Obra / RDO',
        'NF / Equipamento',
        'Outro',
    ],
    card_display: {
        show_uc: true,
        show_engineer: true,
        show_location: true,
        show_progress: true,
        show_distributor: false,
        show_field_team: false,
    },
};
