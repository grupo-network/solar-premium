import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { PageHeader } from '@/components/page-header';
import { InsightCard } from '@/components/ui/insight-card';
import { Button } from '@/components/ui/button';
import {
    ToolingDataGrid,
    type ToolItemData,
} from './ToolingDataGrid';
import { ToolSheet, type ToolFormData } from './ToolSheet';
import { ResponsibilityTermSheet, type ResponsibilityTermFormData } from './ResponsibilityTermSheet';
import { ToolReturnModal } from './ToolReturnModal';
import {
    Wrench,
    ShieldCheck,
    HardHat,
    AlertTriangle,
    Plus,
    FileText,
} from 'lucide-react';

interface ToolingIndexProps {
    initialTools?: ToolItemData[];
    projects?: Array<{ id: number; code: string; client_name: string }>;
    activeTerms?: Array<{ id: number; term_number: string; requester_name: string }>;
}

const DEFAULT_TOOLS: ToolItemData[] = [
    {
        id: 1,
        patrimony_code: 'FER-001',
        name: 'Alicate Crimpador MC4 Original 2.5-6.0mm²',
        category: 'Ferramentas Manuais',
        serial_number: 'SN-MC4-8842',
        status: 'available',
        notes: 'Com maleta e matrizes sobressalentes',
        created_at: '2026-09-28',
    },
    {
        id: 2,
        patrimony_code: 'FER-002',
        name: 'Torquímetro de Estalo 10-60Nm 3/8"',
        category: 'Ferramentas Manuais',
        serial_number: 'TQ-38-1920',
        status: 'in_field',
        current_responsibility_term_id: 1,
        current_term_number: 'TER-00001',
        current_holder_name: 'Marcos Silva (Encarregado)',
        notes: 'Ajuste de torque para fixação dos módulos',
        created_at: '2026-09-28',
    },
    {
        id: 3,
        patrimony_code: 'FER-003',
        name: 'Megômetro Digital de Isolamento 1000V',
        category: 'Instrumentos de Medição',
        serial_number: 'MEG-1000-441',
        status: 'available',
        notes: 'Para ensaios de isolação e homologação',
        created_at: '2026-09-28',
    },
    {
        id: 4,
        patrimony_code: 'FER-004',
        name: 'Alicate Decapador Solar Automático',
        category: 'Ferramentas Manuais',
        serial_number: 'DEC-SOLAR-09',
        status: 'in_field',
        current_responsibility_term_id: 1,
        current_term_number: 'TER-00001',
        current_holder_name: 'Marcos Silva (Encarregado)',
        notes: 'Bitolas 2.5mm a 10mm',
        created_at: '2026-09-29',
    },
    {
        id: 5,
        patrimony_code: 'FER-005',
        name: 'Parafusadeira de Impacto 18V Brushless',
        category: 'Ferramentas a Bateria',
        serial_number: 'MAK-18V-7721',
        status: 'maintenance',
        notes: 'Avaria: Gatilho com mau contato e bateria com folga',
        created_at: '2026-09-29',
    },
    {
        id: 6,
        patrimony_code: 'FER-006',
        name: 'Nível a Laser 360 Graus com Tripé',
        category: 'Instrumentos de Medição',
        serial_number: 'LASER-360-12',
        status: 'available',
        notes: 'Alinhamento de estruturas de solo',
        created_at: '2026-09-30',
    },
];

function getCsrfHeaders(): Record<string, string> {
    const metaToken =
        document
            .querySelector('meta[name="csrf-token"]')
            ?.getAttribute('content') || '';

    const xsrfCookie = document.cookie
        .split('; ')
        .find((row) => row.startsWith('XSRF-TOKEN='))
        ?.split('=')[1];

    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        Accept: 'application/json',
    };

    if (metaToken) {
        headers['X-CSRF-TOKEN'] = metaToken;
    }
    if (xsrfCookie) {
        headers['X-XSRF-TOKEN'] = decodeURIComponent(xsrfCookie);
    }

    return headers;
}

async function extractErrorMessage(res: Response, fallback: string): Promise<string> {
    try {
        const payload = await res.json();
        if (payload?.errors && typeof payload.errors === 'object') {
            const firstError = Object.values(payload.errors).flat()[0];
            if (typeof firstError === 'string' && firstError) {
                return firstError;
            }
        }
        if (typeof payload?.message === 'string' && payload.message) {
            return payload.message;
        }
    } catch {
        // Ignora falha ao fazer parse de erro JSON
    }
    return fallback;
}

export default function ToolingIndex({
    initialTools,
    projects = [],
    activeTerms = [],
}: ToolingIndexProps) {
    const [tools, setTools] = useState<ToolItemData[]>(
        initialTools !== undefined ? initialTools : DEFAULT_TOOLS
    );

    // Controle de Sheets e Modais
    const [isToolSheetOpen, setIsToolSheetOpen] = useState(false);
    const [toolToEdit, setToolToEdit] = useState<ToolFormData | null>(null);

    const [isTermSheetOpen, setIsTermSheetOpen] = useState(false);
    const [preselectedToolId, setPreselectedToolId] = useState<number | null>(null);

    const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
    const [toolToReturn, setToolToReturn] = useState<ToolItemData | null>(null);

    // Faixa de KPIs Executivos
    const kpis = useMemo(() => {
        const total = tools.length;
        const available = tools.filter((t) => t.status === 'available').length;
        const inField = tools.filter((t) => t.status === 'in_field').length;
        const maintenance = tools.filter((t) => t.status === 'maintenance').length;

        return {
            total,
            available,
            inField,
            maintenance,
        };
    }, [tools]);

    // Lista de ferramentas disponíveis para novo termo
    const availableTools = useMemo(() => {
        return tools.filter((t) => t.status === 'available');
    }, [tools]);

    // Salvar ferramenta (cadastro ou edição)
    const handleSaveTool = async (data: ToolFormData) => {
        const isEditing = Boolean(data.id);
        const res = await fetch(isEditing ? `/api/tools/${data.id}` : '/api/tools', {
            method: isEditing ? 'PUT' : 'POST',
            credentials: 'same-origin',
            headers: getCsrfHeaders(),
            body: JSON.stringify(data),
        });

        if (!res.ok) {
            throw new Error(
                await extractErrorMessage(res, 'Erro ao salvar ferramenta no servidor.')
            );
        }

        const json = await res.json();
        if (isEditing) {
            setTools((prev) =>
                prev.map((item) =>
                    item.id === data.id
                        ? { ...item, ...(json.tool ?? data) }
                        : item
                )
            );
        } else if (json.tool) {
            setTools((prev) => [json.tool, ...prev]);
        }
    };

    // Emitir Termo de Responsabilidade
    const handleIssueTerm = async (data: ResponsibilityTermFormData) => {
        const res = await fetch('/api/tools/terms', {
            method: 'POST',
            credentials: 'same-origin',
            headers: getCsrfHeaders(),
            body: JSON.stringify(data),
        });

        if (!res.ok) {
            throw new Error(
                await extractErrorMessage(res, 'Erro ao emitir Termo de Responsabilidade.')
            );
        }

        const json = await res.json();
        if (!json.term?.id) {
            throw new Error('Resposta inválida do servidor ao emitir o termo.');
        }

        const createdTerm = {
            id: Number(json.term.id),
            term_number: String(json.term.term_number),
        };

        // Atualiza estado local das ferramentas selecionadas para "in_field"
        setTools((prev) =>
            prev.map((t) => {
                if (data.tool_ids.includes(t.id)) {
                    return {
                        ...t,
                        status: 'in_field',
                        current_responsibility_term_id: createdTerm.id,
                        current_term_number: createdTerm.term_number,
                        current_holder_name: data.requester_name,
                    };
                }
                return t;
            })
        );

        return createdTerm;
    };

    // Baixa de Devolução
    const handleConfirmReturn = async (
        termId: number,
        toolId: number,
        data: { status: 'returned_intact' | 'returned_damaged'; damage_notes?: string }
    ) => {
        const res = await fetch(`/api/tools/terms/${termId}/return/${toolId}`, {
            method: 'POST',
            credentials: 'same-origin',
            headers: getCsrfHeaders(),
            body: JSON.stringify(data),
        });

        if (!res.ok) {
            throw new Error(
                await extractErrorMessage(res, 'Erro ao registrar devolução da ferramenta.')
            );
        }

        setTools((prev) =>
            prev.map((t) => {
                if (t.id === toolId) {
                    return {
                        ...t,
                        status: data.status === 'returned_intact' ? 'available' : 'maintenance',
                        current_responsibility_term_id: null,
                        current_term_number: null,
                        current_holder_name: null,
                        notes: data.damage_notes
                            ? trimNotes((t.notes ? t.notes + '\n' : '') + 'Avaria: ' + data.damage_notes)
                            : t.notes,
                    };
                }
                return t;
            })
        );
    };

    const trimNotes = (notes: string) => notes.trim();

    return (
        <div className="space-y-4 max-w-full mx-auto w-full p-4 sm:p-6 pb-12">
            <Head title="Ferramentaria & Custódia" />
            {/* Cabeçalho Executivo Padronizado */}
                <PageHeader
                    title="Ferramentaria & Custódia"
                    description="Controle patrimonial de ferramentas técnicas, emissão de termos com impressão de PDF e devoluções."
                    badge="Módulo 5"
                    actions={
                        <div className="flex items-center gap-2.5">
                            <Button
                                variant="glass"
                                size="sm"
                                onClick={() => {
                                    setToolToEdit(null);
                                    setIsToolSheetOpen(true);
                                }}
                                className="gap-1.5"
                            >
                                <Plus className="w-4 h-4" />
                                <span>Nova Ferramenta</span>
                            </Button>

                            <Button
                                variant="sunrise"
                                size="sm"
                                onClick={() => {
                                    setPreselectedToolId(null);
                                    setIsTermSheetOpen(true);
                                }}
                                className="gap-1.5"
                            >
                                <FileText className="w-4 h-4" />
                                <span>Novo Termo de Retirada</span>
                            </Button>
                        </div>
                    }
                />

                {/* Faixa Executiva de KPIs */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
                    <InsightCard
                        label="PATRIMÔNIO TOTAL"
                        tag="ATIVOS"
                        value={kpis.total}
                        footerLabel="Ferramentas registradas:"
                        badgeText="Inventário"
                        badgeIcon={Wrench}
                    />

                    <InsightCard
                        label="DISPONÍVEIS NO GALPÃO"
                        tag="ALMOXARIFADO"
                        value={kpis.available}
                        footerLabel="Prontas para retirada:"
                        badgeText="Liberadas"
                        badgeIcon={ShieldCheck}
                    />

                    <InsightCard
                        label="EM CAMPO / OBRAS"
                        tag="CUSTÓDIA"
                        value={kpis.inField}
                        footerLabel="Sob responsabilidade:"
                        badgeText="Com termo"
                        badgeIcon={HardHat}
                    />

                    <InsightCard
                        label="EM MANUTENÇÃO"
                        tag="TRIAGEM"
                        value={kpis.maintenance}
                        accentDot={kpis.maintenance > 0}
                        footerLabel={
                            kpis.maintenance > 0
                                ? 'Avariadas / conserto:'
                                : 'Estado:'
                        }
                        badgeText={kpis.maintenance > 0 ? 'Atenção' : 'Normal'}
                        badgeIcon={AlertTriangle}
                    />
                </div>

                {/* DataGrid de Ferramentas em Largura Total */}
                <ToolingDataGrid
                    tools={tools}
                    onOpenIssueTerm={(toolId) => {
                        setPreselectedToolId(toolId);
                        setIsTermSheetOpen(true);
                    }}
                    onOpenReturnModal={(tool) => {
                        setToolToReturn(tool);
                        setIsReturnModalOpen(true);
                    }}
                    onEditTool={(tool) => {
                        setToolToEdit(tool);
                        setIsToolSheetOpen(true);
                    }}
                />

                {/* Painel Lateral: Cadastro/Edição de Ferramenta */}
                <ToolSheet
                    open={isToolSheetOpen}
                    onOpenChange={setIsToolSheetOpen}
                    toolToEdit={toolToEdit}
                    onSave={handleSaveTool}
                />

                {/* Painel Lateral: Emissão de Termo de Responsabilidade & Disparo de PDF */}
                <ResponsibilityTermSheet
                    open={isTermSheetOpen}
                    onOpenChange={setIsTermSheetOpen}
                    availableTools={availableTools}
                    projects={projects}
                    preselectedToolId={preselectedToolId}
                    onConfirm={handleIssueTerm}
                />

                {/* Modal: Baixa de Devolução e Triagem de Avarias */}
                <ToolReturnModal
                    open={isReturnModalOpen}
                    onOpenChange={setIsReturnModalOpen}
                    tool={toolToReturn}
                    activeTerms={activeTerms}
                    onConfirmReturn={handleConfirmReturn}
                />
        </div>
    );
}
