import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { PageHeader } from '@/components/page-header';
import { MetricCard } from '@/components/ui/metric-card';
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

const DEFAULT_PROJECTS = [
    { id: 1, code: 'UFV-001', client_name: 'Fazenda Boa Esperança 150kWp' },
    { id: 2, code: 'UFV-002', client_name: 'Centro Logístico Solar 300kWp' },
    { id: 3, code: 'UFV-003', client_name: 'Residencial Alphaville 15kWp' },
];

export default function ToolingIndex({
    initialTools = [],
    projects = DEFAULT_PROJECTS,
    activeTerms = [],
}: ToolingIndexProps) {
    const [tools, setTools] = useState<ToolItemData[]>(
        initialTools.length > 0 ? initialTools : DEFAULT_TOOLS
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
        try {
            // Chamada de API se em ambiente integrado
            const res = await fetch('/api/tools', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                },
                body: JSON.stringify(data),
            });

            if (res.ok) {
                const json = await res.json();
                if (data.id) {
                    setTools((prev) =>
                        prev.map((item) => (item.id === data.id ? { ...item, ...data } : item))
                    );
                } else if (json.tool) {
                    setTools((prev) => [json.tool, ...prev]);
                    return;
                }
            }
        } catch {
            // Fallback no estado local para demonstração/testes
        }

        if (data.id) {
            setTools((prev) =>
                prev.map((item) => (item.id === data.id ? { ...item, ...data } : item))
            );
        } else {
            const newTool: ToolItemData = {
                id: tools.length > 0 ? Math.max(...tools.map((t) => t.id)) + 1 : 1,
                patrimony_code: data.patrimony_code,
                name: data.name,
                category: data.category,
                serial_number: data.serial_number,
                status: data.status || 'available',
                notes: data.notes,
                created_at: new Date().toISOString().split('T')[0],
            };
            setTools((prev) => [newTool, ...prev]);
        }
    };

    // Emitir Termo de Responsabilidade
    const handleIssueTerm = async (data: ResponsibilityTermFormData) => {
        let createdTerm: { id: number; term_number: string } | null = null;

        try {
            const res = await fetch('/api/tools/terms', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                },
                body: JSON.stringify(data),
            });

            if (res.ok) {
                const json = await res.json();
                if (json.term) {
                    createdTerm = { id: json.term.id, term_number: json.term.term_number };
                }
            }
        } catch {
            // Em caso de offline ou demo, continua com mock
        }

        const termNumber = createdTerm ? createdTerm.term_number : `TER-${String(Math.floor(Math.random() * 90000) + 10000)}`;
        const termId = createdTerm ? createdTerm.id : Math.floor(Math.random() * 1000) + 1;

        // Atualiza estado local das ferramentas selecionadas para "in_field"
        setTools((prev) =>
            prev.map((t) => {
                if (data.tool_ids.includes(t.id)) {
                    return {
                        ...t,
                        status: 'in_field',
                        current_responsibility_term_id: termId,
                        current_term_number: termNumber,
                        current_holder_name: data.requester_name,
                    };
                }
                return t;
            })
        );

        return { id: termId, term_number: termNumber };
    };

    // Baixa de Devolução
    const handleConfirmReturn = async (
        termId: number,
        toolId: number,
        data: { status: 'returned_intact' | 'returned_damaged'; damage_notes?: string }
    ) => {
        try {
            await fetch(`/api/tools/terms/${termId}/return/${toolId}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                },
                body: JSON.stringify(data),
            });
        } catch {
            // Fallback no estado local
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
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <MetricCard
                        title="Patrimônio Total"
                        value={String(kpis.total)}
                        trendLabel="Ferramentas registradas"
                        icon={Wrench}
                        iconColor="primary"
                    />

                    <MetricCard
                        title="Disponíveis no Galpão"
                        value={String(kpis.available)}
                        trendLabel="Prontas para alocação"
                        icon={ShieldCheck}
                        iconColor="secondary"
                    />

                    <MetricCard
                        title="Em Campo / Obras"
                        value={String(kpis.inField)}
                        trendLabel="Sob custódia de encarregados"
                        icon={HardHat}
                        iconColor="warning"
                    />

                    <MetricCard
                        title="Em Manutenção"
                        value={String(kpis.maintenance)}
                        trend={kpis.maintenance > 0 ? "Atenção" : "Normal"}
                        trendDirection={kpis.maintenance > 0 ? "down" : "neutral"}
                        trendLabel={
                            kpis.maintenance > 0
                                ? 'Avariadas / em conserto'
                                : 'Nenhum ativo danificado'
                        }
                        icon={AlertTriangle}
                        iconColor={kpis.maintenance > 0 ? "warning" : "muted"}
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
