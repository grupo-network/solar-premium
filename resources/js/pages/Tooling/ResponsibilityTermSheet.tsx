import React, { useState, useMemo } from 'react';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetDescription,
    SheetFooter,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
    FileText,
    Printer,
    Search,
    AlertCircle,
    Building2,
    Warehouse,
    Compass,
    Check,
} from 'lucide-react';
import type { ToolItemData } from './ToolingDataGrid';

export interface ResponsibilityTermFormData {
    requester_name: string;
    requester_document?: string;
    destination_type: 'project' | 'internal' | 'other';
    project_id?: number | null;
    destination_notes?: string;
    expected_return_at?: string;
    tool_ids: number[];
}

interface ResponsibilityTermSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    availableTools: ToolItemData[];
    projects?: Array<{ id: number; code: string; client_name: string }>;
    preselectedToolId?: number | null;
    onConfirm: (data: ResponsibilityTermFormData) => Promise<{ id: number; term_number: string } | null | void>;
}

export function ResponsibilityTermSheet({
    open,
    onOpenChange,
    availableTools,
    projects = [],
    preselectedToolId,
    onConfirm,
}: ResponsibilityTermSheetProps) {
    const [requesterName, setRequesterName] = useState('');
    const [requesterDocument, setRequesterDocument] = useState('');
    const [destinationType, setDestinationType] = useState<'project' | 'internal' | 'other'>(
        projects.length > 0 ? 'project' : 'internal'
    );
    const [projectId, setProjectId] = useState<number | ''>(projects[0]?.id ?? '');
    const [destinationNotes, setDestinationNotes] = useState('');
    const [expectedReturnAt, setExpectedReturnAt] = useState('');
    const [selectedToolIds, setSelectedToolIds] = useState<number[]>([]);
    const [toolSearch, setToolSearch] = useState('');
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    // Sincronizar pré-seleção quando aberto
    React.useEffect(() => {
        if (open) {
            setRequesterName('');
            setRequesterDocument('');
            setDestinationType(projects.length > 0 ? 'project' : 'internal');
            setProjectId(projects[0]?.id ?? '');
            setDestinationNotes('');
            setExpectedReturnAt('');
            setToolSearch('');
            setErrorMessage(null);

            if (preselectedToolId) {
                setSelectedToolIds([preselectedToolId]);
            } else {
                setSelectedToolIds([]);
            }
        }
    }, [open, preselectedToolId, projects]);

    const filteredTools = useMemo(() => {
        const normalizedSearch = toolSearch.trim().toLowerCase();
        const normalizedIdSearch = normalizedSearch.replace(/^#/, '');

        return availableTools.filter((t) => {
            const matchesSearch =
                normalizedSearch === '' ||
                t.name.toLowerCase().includes(normalizedSearch) ||
                String(t.id).includes(normalizedIdSearch) ||
                t.category.toLowerCase().includes(normalizedSearch);
            return matchesSearch;
        });
    }, [availableTools, toolSearch]);

    const toggleToolSelection = (id: number) => {
        setSelectedToolIds((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    };

    const handleSelectAllFiltered = () => {
        const idsToAdd = filteredTools.map((t) => t.id);
        const combined = Array.from(new Set([...selectedToolIds, ...idsToAdd]));
        setSelectedToolIds(combined);
    };

    const handleDeselectAll = () => {
        setSelectedToolIds([]);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMessage(null);

        if (!requesterName.trim()) {
            setErrorMessage('O nome do encarregado solicitante é obrigatório.');
            return;
        }

        if (destinationType === 'project' && !projectId) {
            setErrorMessage('Selecione a Usina Ativa para vinculação do termo.');
            return;
        }

        if (destinationType === 'other' && !destinationNotes.trim()) {
            setErrorMessage('Para Outro Fim, a justificativa do destino é obrigatória.');
            return;
        }

        if (selectedToolIds.length === 0) {
            setErrorMessage('Selecione pelo menos uma ferramenta disponível para retirada.');
            return;
        }

        setLoading(true);
        try {
            const result = await onConfirm({
                requester_name: requesterName.trim(),
                requester_document: requesterDocument.trim() || undefined,
                destination_type: destinationType,
                project_id: destinationType === 'project' && projectId ? Number(projectId) : undefined,
                destination_notes: destinationNotes.trim() || undefined,
                expected_return_at: expectedReturnAt || undefined,
                tool_ids: selectedToolIds,
            });

            onOpenChange(false);
            if (result && result.id) {
                // Dispara abertura/download do PDF diagramado para impressão imediata no balcão
                window.open(`/api/tools/terms/${result.id}/pdf`, '_blank');
            }
        } catch (err: unknown) {
            if (err instanceof Error) {
                setErrorMessage(err.message);
            } else {
                setErrorMessage('Erro ao emitir Termo de Responsabilidade.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent
                side="right"
                className="w-full sm:max-w-xl bg-surface border-l border-border-subtle p-6 overflow-y-auto"
            >
                <form onSubmit={handleSubmit} className="flex flex-col h-full space-y-6">
                    <SheetHeader className="text-left space-y-2 border-b border-border-subtle/60 pb-4">
                        <div className="flex items-center gap-2">
                            <div className="size-8 rounded-lg bg-primary-container/20 text-primary-container flex items-center justify-center">
                                <FileText className="w-4 h-4" />
                            </div>
                            <SheetTitle className="font-headline text-xl text-on-surface">
                                Emitir Termo de Responsabilidade
                            </SheetTitle>
                        </div>
                        <SheetDescription className="text-on-surface-variant text-sm font-sans">
                            Gere o termo de retirada com emissão do PDF para coleta de assinatura física no balcão.
                        </SheetDescription>
                    </SheetHeader>

                    {errorMessage && (
                        <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive text-sm flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <span>{errorMessage}</span>
                        </div>
                    )}

                    <div className="space-y-5 flex-1">
                        {/* Dados do Solicitante / Encarregado */}
                        <div className="p-4 rounded-xl bg-surface-container-low border border-border-subtle/60 space-y-3">
                            <h4 className="text-xs uppercase tracking-wider font-semibold text-primary-container">
                                1. Encarregado Solicitante
                            </h4>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="space-y-1">
                                    <Label htmlFor="reqName" className="text-xs font-semibold text-on-surface-variant">
                                        Nome Completo <span className="text-warning">*</span>
                                    </Label>
                                    <Input
                                        id="reqName"
                                        placeholder="Ex: João da Silva Santos"
                                        value={requesterName}
                                        onChange={(e) => setRequesterName(e.target.value)}
                                        className="bg-surface-container-high border-border-subtle text-on-surface text-sm"
                                        required
                                    />
                                </div>

                                <div className="space-y-1">
                                    <Label htmlFor="reqDoc" className="text-xs font-semibold text-on-surface-variant">
                                        CPF / Matrícula
                                    </Label>
                                    <Input
                                        id="reqDoc"
                                        placeholder="000.000.000-00"
                                        value={requesterDocument}
                                        onChange={(e) => setRequesterDocument(e.target.value)}
                                        className="bg-surface-container-high border-border-subtle text-on-surface text-sm font-mono"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Destino da Retirada */}
                        <div className="p-4 rounded-xl bg-surface-container-low border border-border-subtle/60 space-y-3">
                            <h4 className="text-xs uppercase tracking-wider font-semibold text-primary-container">
                                2. Destino das Ferramentas
                            </h4>

                            <div className="grid grid-cols-3 gap-2">
                                <button
                                    type="button"
                                    onClick={() => setDestinationType('project')}
                                    className={`p-3 rounded-lg border text-left transition-all flex flex-col items-center justify-center gap-1.5 ${
                                        destinationType === 'project'
                                            ? 'bg-primary-container/20 border-primary-container text-on-surface shadow-sm'
                                            : 'bg-surface-container-high border-border-subtle text-on-surface-variant hover:text-on-surface'
                                    }`}
                                >
                                    <Building2 className="w-5 h-5 text-secondary" />
                                    <span className="text-xs font-semibold">Usina Ativa</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setDestinationType('internal')}
                                    className={`p-3 rounded-lg border text-left transition-all flex flex-col items-center justify-center gap-1.5 ${
                                        destinationType === 'internal'
                                            ? 'bg-primary-container/20 border-primary-container text-on-surface shadow-sm'
                                            : 'bg-surface-container-high border-border-subtle text-on-surface-variant hover:text-on-surface'
                                    }`}
                                >
                                    <Warehouse className="w-5 h-5 text-primary-container" />
                                    <span className="text-xs font-semibold">Galpão Interno</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setDestinationType('other')}
                                    className={`p-3 rounded-lg border text-left transition-all flex flex-col items-center justify-center gap-1.5 ${
                                        destinationType === 'other'
                                            ? 'bg-primary-container/20 border-primary-container text-on-surface shadow-sm'
                                            : 'bg-surface-container-high border-border-subtle text-on-surface-variant hover:text-on-surface'
                                    }`}
                                >
                                    <Compass className="w-5 h-5 text-tertiary" />
                                    <span className="text-xs font-semibold">Outro Fim</span>
                                </button>
                            </div>

                            {destinationType === 'project' && (
                                <div className="space-y-1 pt-1">
                                    <Label htmlFor="destProject" className="text-xs font-semibold text-on-surface-variant">
                                        Selecione o Projeto / Usina <span className="text-warning">*</span>
                                    </Label>
                                    {projects.length === 0 ? (
                                        <p className="text-xs text-on-warning-container bg-warning-container border border-warning-border rounded-md px-3 py-2">
                                            Nenhuma usina cadastrada no banco. Selecione &ldquo;Galpão Interno&rdquo; ou &ldquo;Outro Fim&rdquo;.
                                        </p>
                                    ) : (
                                        <select
                                            id="destProject"
                                            value={projectId}
                                            onChange={(e) => setProjectId(e.target.value ? Number(e.target.value) : '')}
                                            className="w-full h-9 rounded-md bg-surface-container-high border border-border-subtle text-on-surface text-sm px-3 focus:outline-none focus:ring-1 focus:ring-primary-container"
                                            required
                                        >
                                            <option value="" className="bg-surface-container-high text-on-surface-variant">
                                                Selecione uma Usina...
                                            </option>
                                            {projects.map((p) => (
                                                <option key={p.id} value={p.id} className="bg-surface-container-high text-on-surface">
                                                    [{p.code}] {p.client_name}
                                                </option>
                                            ))}
                                        </select>
                                    )}
                                </div>
                            )}

                            {destinationType === 'other' && (
                                <div className="space-y-1 pt-1">
                                    <Label htmlFor="destNotes" className="text-xs font-semibold text-on-surface-variant">
                                        Justificativa do Destino <span className="text-warning">*</span>
                                    </Label>
                                    <Input
                                        id="destNotes"
                                        placeholder="Ex: Treinamento NR-10, Manutenção em veículo da frota..."
                                        value={destinationNotes}
                                        onChange={(e) => setDestinationNotes(e.target.value)}
                                        className="bg-surface-container-high border-border-subtle text-on-surface text-sm"
                                        required
                                    />
                                </div>
                            )}

                            <div className="space-y-1 pt-1">
                                <Label htmlFor="expectedReturn" className="text-xs font-semibold text-on-surface-variant">
                                    Previsão de Devolução
                                </Label>
                                <Input
                                    id="expectedReturn"
                                    type="date"
                                    value={expectedReturnAt}
                                    onChange={(e) => setExpectedReturnAt(e.target.value)}
                                    className="bg-surface-container-high border-border-subtle text-on-surface text-sm"
                                />
                            </div>
                        </div>

                        {/* Seleção de Ferramentas Disponíveis */}
                        <div className="p-4 rounded-xl bg-surface-container-low border border-border-subtle/60 space-y-3">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <h4 className="text-xs uppercase tracking-wider font-semibold text-primary-container">
                                        3. Ferramentas Selecionadas
                                    </h4>
                                    <Badge variant="sunrise" className="text-[10px] px-2 py-0">
                                        {selectedToolIds.length} selecionada(s)
                                    </Badge>
                                </div>

                                <div className="flex items-center gap-1.5 text-xs">
                                    <button
                                        type="button"
                                        onClick={handleSelectAllFiltered}
                                        className="text-primary-container hover:underline"
                                    >
                                        Marcar todas
                                    </button>
                                    <span className="text-on-surface-variant/40">|</span>
                                    <button
                                        type="button"
                                        onClick={handleDeselectAll}
                                        className="text-on-surface-variant hover:text-on-surface"
                                    >
                                        Limpar
                                    </button>
                                </div>
                            </div>

                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-on-surface-variant/60" />
                                <Input
                                    type="text"
                                    placeholder="Filtrar por ID, nome ou categoria..."
                                    value={toolSearch}
                                    onChange={(e) => setToolSearch(e.target.value)}
                                    className="bg-surface-container-high border-border-subtle text-on-surface text-xs pl-8 h-8"
                                />
                            </div>

                            <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1 border border-border-subtle/40 rounded-lg p-2 bg-surface-container-lowest/60">
                                {filteredTools.length === 0 ? (
                                    <p className="text-xs text-on-surface-variant text-center py-4">
                                        Nenhuma ferramenta disponível encontrada.
                                    </p>
                                ) : (
                                    filteredTools.map((tool) => {
                                        const isSelected = selectedToolIds.includes(tool.id);
                                        return (
                                            <div
                                                key={tool.id}
                                                onClick={() => toggleToolSelection(tool.id)}
                                                className={`p-2 rounded-md flex items-center justify-between cursor-pointer transition-colors text-xs border ${
                                                    isSelected
                                                        ? 'bg-primary-container/15 border-primary-container text-on-surface'
                                                        : 'bg-surface-container-high/40 border-border-subtle/30 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
                                                }`}
                                            >
                                                <div className="flex items-center gap-2">
                                                    <div
                                                        className={`size-4 rounded flex items-center justify-center border transition-all ${
                                                            isSelected
                                                                ? 'bg-primary-container border-primary-container text-surface'
                                                                : 'border-border-subtle bg-surface-container-lowest'
                                                        }`}
                                                    >
                                                        {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                                                    </div>
                                                    <div>
                                                        <span className="font-mono font-semibold text-primary-container mr-2">
                                                            #{tool.id}
                                                        </span>
                                                        <span className="text-on-surface font-medium">{tool.name}</span>
                                                    </div>
                                                </div>
                                                <span className="text-[10px] text-on-surface-variant/70">
                                                    {tool.category}
                                                </span>
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        </div>
                    </div>

                    <SheetFooter className="border-t border-border-subtle/60 pt-4 flex sm:justify-between items-center gap-2">
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={() => onOpenChange(false)}
                            disabled={loading}
                            className="text-on-surface-variant hover:text-on-surface"
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            variant="sunrise"
                            disabled={loading || selectedToolIds.length === 0}
                            className="gap-2"
                        >
                            <Printer className="w-4 h-4" />
                            <span>{loading ? 'Emitindo Termo...' : 'Emitir Termo e Gerar PDF'}</span>
                        </Button>
                    </SheetFooter>
                </form>
            </SheetContent>
        </Sheet>
    );
}
