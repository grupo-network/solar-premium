import React, { useState, useMemo, useCallback } from 'react';
import { Head } from '@inertiajs/react';
import { PageHeader } from '@/components/page-header';
import { InsightCard } from '@/components/ui/insight-card';
import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetDescription,
} from '@/components/ui/sheet';
import {
    ToolingDataGrid,
    type ToolItemData,
} from './ToolingDataGrid';
import { ToolSheet, type ToolFormData } from './ToolSheet';
import { ResponsibilityTermSheet, type ResponsibilityTermFormData } from './ResponsibilityTermSheet';
import { ToolReturnModal } from './ToolReturnModal';
import {
    ToolingMovementTimeline,
    type ToolMovementEvent,
} from './ToolingMovementTimeline';
import {
    Wrench,
    Plus,
    FileText,
    History,
    LayoutList,
} from 'lucide-react';

interface ToolingIndexProps {
    initialTools?: ToolItemData[];
    initialMovements?: ToolMovementEvent[];
    projects?: Array<{ id: number; code: string; client_name: string }>;
    activeTerms?: Array<{ id: number; term_number: string; requester_name: string }>;
}

const DEFAULT_TOOLS: ToolItemData[] = [
    {
        id: 1,
        name: 'Alicate Crimpador MC4 Original 2.5-6.0mm²',
        category: 'Ferramentas Manuais',
        serial_number: 'SN-MC4-8842',
        status: 'available',
        notes: 'Com maleta e matrizes sobressalentes',
        created_at: '2026-09-28',
    },
    {
        id: 2,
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
        name: 'Megômetro Digital de Isolamento 1000V',
        category: 'Instrumentos de Medição',
        serial_number: 'MEG-1000-441',
        status: 'available',
        notes: 'Para ensaios de isolação e homologação',
        created_at: '2026-09-28',
    },
];

function getCsrfHeaders(includeJsonContentType = true): Record<string, string> {
    const metaToken =
        document
            .querySelector('meta[name="csrf-token"]')
            ?.getAttribute('content') || '';

    const xsrfCookie = document.cookie
        .split('; ')
        .find((row) => row.startsWith('XSRF-TOKEN='))
        ?.split('=')[1];

    const headers: Record<string, string> = {
        Accept: 'application/json',
    };

    if (includeJsonContentType) {
        headers['Content-Type'] = 'application/json';
    }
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
    initialMovements = [],
    projects = [],
    activeTerms = [],
}: ToolingIndexProps) {
    const [tools, setTools] = useState<ToolItemData[]>(
        initialTools !== undefined ? initialTools : DEFAULT_TOOLS
    );
    const [movements, setMovements] = useState<ToolMovementEvent[]>(initialMovements);
    const [loadingMovements, setLoadingMovements] = useState(false);
    const [activeView, setActiveView] = useState<'catalog' | 'timeline'>('catalog');

    // Controle de Sheets e Modais
    const [isToolSheetOpen, setIsToolSheetOpen] = useState(false);
    const [toolToEdit, setToolToEdit] = useState<ToolFormData | null>(null);

    const [isTermSheetOpen, setIsTermSheetOpen] = useState(false);
    const [preselectedToolId, setPreselectedToolId] = useState<number | null>(null);

    const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
    const [toolToReturn, setToolToReturn] = useState<ToolItemData | null>(null);

    // Drawer de histórico de uma ferramenta específica
    const [historyTool, setHistoryTool] = useState<ToolItemData | null>(null);
    const [toolHistoryEvents, setToolHistoryEvents] = useState<ToolMovementEvent[]>([]);
    const [loadingToolHistory, setLoadingToolHistory] = useState(false);

    const refreshMovements = useCallback(async () => {
        setLoadingMovements(true);
        try {
            const res = await fetch('/api/tools/movements?limit=150', {
                credentials: 'same-origin',
                headers: getCsrfHeaders(false),
            });
            if (res.ok) {
                const json = await res.json();
                if (Array.isArray(json?.data)) {
                    setMovements(json.data);
                }
            }
        } catch {
            // Mantém lista atual em caso de erro de rede
        } finally {
            setLoadingMovements(false);
        }
    }, []);

    const handleOpenToolHistory = async (tool: ToolItemData) => {
        setHistoryTool(tool);
        setToolHistoryEvents(movements.filter((m) => m.tool_id === tool.id));
        setLoadingToolHistory(true);
        try {
            const res = await fetch(`/api/tools/movements?tool_id=${tool.id}&limit=100`, {
                credentials: 'same-origin',
                headers: getCsrfHeaders(false),
            });
            if (res.ok) {
                const json = await res.json();
                if (Array.isArray(json?.data)) {
                    setToolHistoryEvents(json.data);
                }
            }
        } catch {
            // Mantém fallback local já filtrado
        } finally {
            setLoadingToolHistory(false);
        }
    };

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

    // Salvar ferramenta (cadastro ou edição com foto WebP)
    const handleSaveTool = async (data: ToolFormData) => {
        const isEditing = Boolean(data.id);
        const formData = new FormData();
        formData.append('name', data.name);
        formData.append('category', data.category);

        if (data.serial_number !== undefined) {
            formData.append('serial_number', data.serial_number);
        }
        if (data.status !== undefined) {
            formData.append('status', data.status);
        }
        if (data.notes !== undefined) {
            formData.append('notes', data.notes);
        }
        if (isEditing) {
            formData.append('_method', 'PUT');
        }
        if (data.imageFile instanceof File) {
            formData.append('image', data.imageFile);
        } else if (data.removeImage) {
            formData.append('remove_image', '1');
        }

        const res = await fetch(isEditing ? `/api/tools/${data.id}` : '/api/tools', {
            method: 'POST',
            credentials: 'same-origin',
            headers: getCsrfHeaders(false),
            body: formData,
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
            headers: getCsrfHeaders(true),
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

        void refreshMovements();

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
            headers: getCsrfHeaders(true),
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
                            ? ((t.notes ? t.notes + '\n' : '') + 'Avaria: ' + data.damage_notes).trim()
                            : t.notes,
                    };
                }
                return t;
            })
        );

        void refreshMovements();
    };

    return (
        <div className="space-y-4 max-w-full mx-auto w-full p-4 sm:p-6 pb-12">
            <Head title="Ferramentaria & Custódia" />
            {/* Cabeçalho Executivo Padronizado */}
            <PageHeader
                title="Ferramentaria & Custódia"
                description="Controle de ferramentas técnicas, emissão de termos com impressão de PDF e devoluções."
                actions={
                    <div className="flex items-center gap-3">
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
                            <span>Nova ferramenta</span>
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
                            <span>Novo termo de retirada</span>
                        </Button>
                    </div>
                }
            />

            {/* Faixa Executiva de KPIs */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <InsightCard
                    label="Ferramentas totais"
                    value={kpis.total}
                    footerLabel="Ferramentas cadastradas"
                />

                <InsightCard
                    label="Disponíveis no galpão"
                    value={kpis.available}
                    footerLabel="Prontas para retirada"
                />

                <InsightCard
                    label="Em campo / obras"
                    value={kpis.inField}
                    footerLabel="Com termo de responsabilidade"
                />

                <InsightCard
                    label="Em manutenção"
                    value={kpis.maintenance}
                    accentDot={kpis.maintenance > 0}
                    footerLabel={
                        kpis.maintenance > 0
                            ? 'Avariadas ou em conserto'
                            : 'Nenhuma em conserto'
                    }
                />
            </div>

            {/* Alternador Catálogo ↔ Histórico em Timeline Vertical */}
            <div className="inline-flex items-center gap-0.5 bg-surface-container-low p-1 rounded-lg border border-border-subtle">
                <button
                    type="button"
                    onClick={() => setActiveView('catalog')}
                    className={`h-8 px-3 rounded-md text-xs font-medium transition-colors inline-flex items-center gap-2 cursor-pointer select-none ${
                        activeView === 'catalog'
                            ? 'bg-surface-container-high text-on-surface'
                            : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container/50'
                    }`}
                >
                    <LayoutList className="w-3.5 h-3.5" />
                    <span>Catálogo ({tools.length})</span>
                </button>
                <button
                    type="button"
                    onClick={() => {
                        setActiveView('timeline');
                        void refreshMovements();
                    }}
                    className={`h-8 px-3 rounded-md text-xs font-medium transition-colors inline-flex items-center gap-2 cursor-pointer select-none ${
                        activeView === 'timeline'
                            ? 'bg-surface-container-high text-on-surface'
                            : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container/50'
                    }`}
                >
                    <History className="w-3.5 h-3.5" />
                    <span>Histórico de movimentações ({movements.length})</span>
                </button>
            </div>

            {/* Conteúdo Principal */}
            {activeView === 'catalog' ? (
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
                    onViewHistory={handleOpenToolHistory}
                />
            ) : (
                <ToolingMovementTimeline
                    movements={movements}
                    loading={loadingMovements}
                    onRefresh={() => void refreshMovements()}
                />
            )}

            {/* Painel Lateral: Histórico Individual da Ferramenta */}
            <Sheet open={Boolean(historyTool)} onOpenChange={(open) => !open && setHistoryTool(null)}>
                <SheetContent
                    side="right"
                    className="w-full sm:max-w-xl bg-surface border-l border-border-subtle p-6 overflow-y-auto"
                >
                    <SheetHeader className="text-left space-y-2 border-b border-border-subtle/60 pb-4 mb-4">
                        <div className="flex items-center gap-3">
                            <div className="size-11 rounded-lg overflow-hidden border border-border-subtle bg-surface-container-lowest shrink-0 flex items-center justify-center">
                                {historyTool?.thumbnail_url ? (
                                    <img
                                        src={historyTool.thumbnail_url}
                                        alt={historyTool.name}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <Wrench className="w-5 h-5 text-on-surface-variant" />
                                )}
                            </div>
                            <div className="min-w-0">
                                <SheetTitle className="font-headline text-lg text-on-surface truncate">
                                    {historyTool?.name}
                                </SheetTitle>
                                <SheetDescription className="text-xs text-on-surface-variant">
                                    Timeline de retiradas e devoluções · {historyTool?.category}
                                    {historyTool?.serial_number ? ` · SN: ${historyTool.serial_number}` : ''}
                                </SheetDescription>
                            </div>
                        </div>
                    </SheetHeader>

                    <ToolingMovementTimeline
                        movements={toolHistoryEvents}
                        loading={loadingToolHistory}
                        compact
                    />
                </SheetContent>
            </Sheet>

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
