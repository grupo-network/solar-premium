import React, { useState, useEffect, useMemo, useRef } from 'react';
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
import {
    ArrowDownLeft,
    ArrowUpRight,
    ArrowLeftRight,
    ArrowRight,
    AlertTriangle,
    Building2,
    Warehouse,
    Truck,
    HelpCircle,
    Search,
    Check,
    X,
    ChevronDown,
} from 'lucide-react';
import { getLocationLabel, type InventoryLocation } from './InventoryDataGrid';

function normalizeSearchText(value: string): string {
    return value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
}

const MAX_VISIBLE_OPTIONS = 60;

export type InventoryMovementMode = 'exit' | 'entry' | 'transfer';

export interface InventoryItemOption {
    id: number;
    description: string;
    unit: string;
    location: InventoryLocation;
    current_quantity: number;
    average_unit_cost: number;
}

export interface ProjectOption {
    id: number;
    code: string;
    client_name: string;
}

export interface InventoryMovementPayload {
    inventory_item_id: number;
    type: 'entry' | 'exit';
    quantity: number;
    unit_cost?: number;
    destination_type?: 'project' | 'internal' | 'other';
    project_id?: number | null;
    other_destination_notes?: string | null;
    supplier?: string | null;
    invoice_number?: string | null;
}

export interface InventoryTransferPayload {
    source_item_id: number;
    quantity: number;
    responsible_name?: string | null;
    notes?: string | null;
}

interface InventoryMovementSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    items: InventoryItemOption[];
    activeLocation: InventoryLocation;
    projects: ProjectOption[];
    preselectedItemId?: number | null;
    initialMode?: InventoryMovementMode;
    onConfirm: (payload: InventoryMovementPayload) => Promise<boolean | void>;
    onConfirmTransfer: (payload: InventoryTransferPayload) => Promise<boolean | void>;
}

export function InventoryMovementSheet({
    open,
    onOpenChange,
    items,
    activeLocation,
    projects,
    preselectedItemId,
    initialMode = 'exit',
    onConfirm,
    onConfirmTransfer,
}: InventoryMovementSheetProps) {
    const [mode, setMode] = useState<InventoryMovementMode>(initialMode);
    const [sourceLocation, setSourceLocation] = useState<InventoryLocation>(activeLocation);
    const [selectedItemId, setSelectedItemId] = useState<number>(0);
    const [itemSearch, setItemSearch] = useState<string>('');
    const [isItemDropdownOpen, setIsItemDropdownOpen] = useState(false);
    const [highlightedIndex, setHighlightedIndex] = useState(0);
    const itemPickerRef = useRef<HTMLDivElement>(null);
    const itemSearchInputRef = useRef<HTMLInputElement>(null);
    const [quantity, setQuantity] = useState<string>('');
    const [unitCost, setUnitCost] = useState<string>('');
    const [destinationType, setDestinationType] = useState<'project' | 'internal' | 'other'>('project');
    const [projectId, setProjectId] = useState<number | ''>('');
    const [projectSearch, setProjectSearch] = useState<string>('');
    const [isProjectDropdownOpen, setIsProjectDropdownOpen] = useState(false);
    const [highlightedProjectIndex, setHighlightedProjectIndex] = useState(0);
    const projectPickerRef = useRef<HTMLDivElement>(null);
    const projectSearchInputRef = useRef<HTMLInputElement>(null);
    const [otherNotes, setOtherNotes] = useState<string>('');
    const [supplier, setSupplier] = useState<string>('');
    const [invoiceNumber, setInvoiceNumber] = useState<string>('');
    const [responsibleName, setResponsibleName] = useState<string>('');
    const [transferNotes, setTransferNotes] = useState<string>('');
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const targetLocation: InventoryLocation = sourceLocation === 'internal' ? 'external' : 'internal';

    useEffect(() => {
        if (open) {
            setMode(initialMode);

            const preselected = preselectedItemId
                ? items.find((i) => i.id === preselectedItemId) ?? null
                : null;

            if (preselected) {
                setSourceLocation(preselected.location || activeLocation);
                setSelectedItemId(preselected.id);
            } else {
                setSourceLocation(activeLocation);
                setSelectedItemId(0);
            }

            setItemSearch('');
            setIsItemDropdownOpen(false);
            setHighlightedIndex(0);
            setQuantity('');
            setUnitCost('');
            setDestinationType('project');
            setProjectId('');
            setProjectSearch('');
            setIsProjectDropdownOpen(false);
            setHighlightedProjectIndex(0);
            setOtherNotes('');
            setSupplier('');
            setInvoiceNumber('');
            setResponsibleName('');
            setTransferNotes('');
            setErrorMessage(null);
        }
    }, [open, preselectedItemId, initialMode, activeLocation, items, projects]);

    useEffect(() => {
        if (!isItemDropdownOpen && !isProjectDropdownOpen) {
            return;
        }

        const handleOutsideClick = (event: MouseEvent) => {
            const targetNode = event.target as Node;
            if (isItemDropdownOpen && itemPickerRef.current && !itemPickerRef.current.contains(targetNode)) {
                setIsItemDropdownOpen(false);
                setItemSearch('');
            }
            if (isProjectDropdownOpen && projectPickerRef.current && !projectPickerRef.current.contains(targetNode)) {
                setIsProjectDropdownOpen(false);
                setProjectSearch('');
            }
        };

        document.addEventListener('mousedown', handleOutsideClick);
        return () => document.removeEventListener('mousedown', handleOutsideClick);
    }, [isItemDropdownOpen, isProjectDropdownOpen]);

    const scopedItems = useMemo(
        () => items.filter((item) => (item.location || 'internal') === sourceLocation),
        [items, sourceLocation],
    );

    const indexedItems = useMemo(
        () =>
            scopedItems.map((item) => ({
                item,
                searchKey: normalizeSearchText(`#${item.id} ${item.id} ${item.description} ${item.unit}`),
            })),
        [scopedItems],
    );

    const filteredItems = useMemo(() => {
        const normalizedQuery = normalizeSearchText(itemSearch);
        if (!normalizedQuery) {
            return scopedItems;
        }
        const terms = normalizedQuery.split(/\s+/).filter(Boolean);
        return indexedItems
            .filter(({ searchKey }) => terms.every((term) => searchKey.includes(term)))
            .map(({ item }) => item);
    }, [scopedItems, indexedItems, itemSearch]);

    const visibleItems = useMemo(
        () => filteredItems.slice(0, MAX_VISIBLE_OPTIONS),
        [filteredItems],
    );

    useEffect(() => {
        setHighlightedIndex(0);
    }, [itemSearch, isItemDropdownOpen]);

    const currentSelectedItem = useMemo(() => {
        return scopedItems.find((i) => i.id === selectedItemId) || null;
    }, [scopedItems, selectedItemId]);

    // Item correspondente na outra lista (para pré-visualização da transferência)
    const matchingTargetItem = useMemo(() => {
        if (!currentSelectedItem || mode !== 'transfer') {
            return null;
        }

        const normalizedDesc = currentSelectedItem.description.trim().toLowerCase();

        return (
            items.find(
                (candidate) =>
                    (candidate.location || 'internal') === targetLocation &&
                    candidate.description.trim().toLowerCase() === normalizedDesc &&
                    candidate.unit === currentSelectedItem.unit,
            ) || null
        );
    }, [currentSelectedItem, items, targetLocation, mode]);

    const handleSwitchSourceLocation = (nextLocation: InventoryLocation) => {
        if (nextLocation === sourceLocation) {
            return;
        }
        setSourceLocation(nextLocation);
        setSelectedItemId(0);
        setItemSearch('');
        setIsItemDropdownOpen(false);
        setErrorMessage(null);
    };

    const handleSelectItem = (item: InventoryItemOption) => {
        setSelectedItemId(item.id);
        setItemSearch('');
        setIsItemDropdownOpen(false);
        if (mode === 'entry') {
            setUnitCost(String(item.average_unit_cost || '0.00'));
        }
    };

    const handleClearSelectedItem = () => {
        setSelectedItemId(0);
        setItemSearch('');
        setIsItemDropdownOpen(true);
        itemSearchInputRef.current?.focus();
    };

    const handleItemSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (!isItemDropdownOpen) {
                setIsItemDropdownOpen(true);
                return;
            }
            setHighlightedIndex((prev) =>
                visibleItems.length > 0 ? Math.min(prev + 1, visibleItems.length - 1) : 0,
            );
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setHighlightedIndex((prev) => Math.max(prev - 1, 0));
        } else if (e.key === 'Enter' && isItemDropdownOpen) {
            e.preventDefault();
            const target = visibleItems[highlightedIndex];
            if (target) {
                handleSelectItem(target);
            }
        } else if (e.key === 'Escape' && isItemDropdownOpen) {
            e.preventDefault();
            setIsItemDropdownOpen(false);
            setItemSearch('');
        }
    };

    const indexedProjects = useMemo(
        () =>
            projects.map((project) => ({
                project,
                searchKey: normalizeSearchText(`${project.code} ${project.client_name} #${project.id}`),
            })),
        [projects],
    );

    const filteredProjects = useMemo(() => {
        const normalizedQuery = normalizeSearchText(projectSearch);
        if (!normalizedQuery) {
            return projects;
        }
        const terms = normalizedQuery.split(/\s+/).filter(Boolean);
        return indexedProjects
            .filter(({ searchKey }) => terms.every((term) => searchKey.includes(term)))
            .map(({ project }) => project);
    }, [projects, indexedProjects, projectSearch]);

    const visibleProjects = useMemo(
        () => filteredProjects.slice(0, MAX_VISIBLE_OPTIONS),
        [filteredProjects],
    );

    useEffect(() => {
        setHighlightedProjectIndex(0);
    }, [projectSearch, isProjectDropdownOpen]);

    const currentSelectedProject = useMemo(() => {
        return projects.find((p) => p.id === projectId) || null;
    }, [projects, projectId]);

    const handleSelectProject = (project: ProjectOption) => {
        setProjectId(project.id);
        setProjectSearch('');
        setIsProjectDropdownOpen(false);
    };

    const handleClearSelectedProject = () => {
        setProjectId('');
        setProjectSearch('');
        setIsProjectDropdownOpen(true);
        projectSearchInputRef.current?.focus();
    };

    const handleProjectSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (!isProjectDropdownOpen) {
                setIsProjectDropdownOpen(true);
                return;
            }
            setHighlightedProjectIndex((prev) =>
                visibleProjects.length > 0 ? Math.min(prev + 1, visibleProjects.length - 1) : 0,
            );
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setHighlightedProjectIndex((prev) => Math.max(prev - 1, 0));
        } else if (e.key === 'Enter' && isProjectDropdownOpen) {
            e.preventDefault();
            const target = visibleProjects[highlightedProjectIndex];
            if (target) {
                handleSelectProject(target);
            }
        } else if (e.key === 'Escape' && isProjectDropdownOpen) {
            e.preventDefault();
            setIsProjectDropdownOpen(false);
            setProjectSearch('');
        }
    };

    // Atualiza custo unitário sugerido quando seleciona item para entrada
    useEffect(() => {
        if (currentSelectedItem && mode === 'entry' && !unitCost) {
            setUnitCost(String(currentSelectedItem.average_unit_cost || '0.00'));
        }
    }, [currentSelectedItem, mode, unitCost]);

    const parsedQuantity = parseFloat(quantity) || 0;

    const isExceedingBalance = useMemo(() => {
        if (mode === 'entry' || !currentSelectedItem) {
            return false;
        }
        return parsedQuantity > currentSelectedItem.current_quantity;
    }, [mode, parsedQuantity, currentSelectedItem]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMessage(null);

        if (!selectedItemId || !currentSelectedItem) {
            setErrorMessage('Selecione um insumo.');
            return;
        }

        const numQty = parseFloat(quantity);
        if (!numQty || numQty <= 0) {
            setErrorMessage('A quantidade deve ser maior que zero.');
            return;
        }

        if (mode === 'transfer') {
            if (numQty > currentSelectedItem.current_quantity) {
                setErrorMessage(
                    `Saldo insuficiente na origem! Saldo atual em ${getLocationLabel(sourceLocation)}: ${currentSelectedItem.current_quantity} ${currentSelectedItem.unit}.`,
                );
                return;
            }

            setLoading(true);
            try {
                await onConfirmTransfer({
                    source_item_id: selectedItemId,
                    quantity: numQty,
                    responsible_name: responsibleName.trim() || null,
                    notes: transferNotes.trim() || null,
                });
                onOpenChange(false);
            } catch (err: any) {
                setErrorMessage(err?.response?.data?.message || err?.message || 'Erro ao transferir insumo.');
            } finally {
                setLoading(false);
            }

            return;
        }

        if (mode === 'exit') {
            if (numQty > currentSelectedItem.current_quantity) {
                setErrorMessage(
                    `Saldo insuficiente! Saldo atual: ${currentSelectedItem.current_quantity} ${currentSelectedItem.unit}. Saídas negativas são bloqueadas.`,
                );
                return;
            }

            if (destinationType === 'project' && !projectId) {
                setErrorMessage('Selecione a Usina/Projeto ativa para apropriação dos custos.');
                return;
            }

            if (destinationType === 'other' && !otherNotes.trim()) {
                setErrorMessage('A justificativa é obrigatória para retiradas com destino Outro fim.');
                return;
            }
        }

        setLoading(true);
        try {
            await onConfirm({
                inventory_item_id: selectedItemId,
                type: mode,
                quantity: numQty,
                unit_cost: mode === 'entry' ? parseFloat(unitCost) || 0 : undefined,
                destination_type: mode === 'exit' ? destinationType : undefined,
                project_id: mode === 'exit' && destinationType === 'project' ? Number(projectId) : null,
                other_destination_notes: mode === 'exit' && destinationType === 'other' ? otherNotes.trim() : null,
                supplier: mode === 'entry' ? supplier.trim() || null : null,
                invoice_number: mode === 'entry' ? invoiceNumber.trim() || null : null,
            });
            onOpenChange(false);
        } catch (err: any) {
            setErrorMessage(err?.response?.data?.message || err?.message || 'Erro ao registrar movimentação.');
        } finally {
            setLoading(false);
        }
    };

    const headerIconTone =
        mode === 'exit'
            ? 'bg-warning-container text-warning'
            : mode === 'entry'
              ? 'bg-tertiary/10 text-tertiary'
              : 'bg-primary-container/15 text-primary-container';

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent
                side="right"
                className="w-full sm:max-w-lg bg-surface border-l border-border-subtle p-6 overflow-y-auto"
            >
                <form onSubmit={handleSubmit} className="flex flex-col h-full space-y-6">
                    <SheetHeader className="text-left space-y-2 border-b border-border-subtle/60 pb-4">
                        <div className="flex items-center gap-2">
                            <div className={`size-8 rounded-lg flex items-center justify-center ${headerIconTone}`}>
                                {mode === 'exit' ? (
                                    <ArrowUpRight className="w-4 h-4" />
                                ) : mode === 'entry' ? (
                                    <ArrowDownLeft className="w-4 h-4" />
                                ) : (
                                    <ArrowLeftRight className="w-4 h-4" />
                                )}
                            </div>
                            <SheetTitle className="font-headline text-xl text-on-surface">
                                {mode === 'transfer' ? 'Transferir entre listas' : 'Registrar movimentação'}
                            </SheetTitle>
                        </div>
                        <SheetDescription className="text-on-surface-variant text-sm font-sans">
                            {mode === 'transfer'
                                ? 'Movimente insumos diretamente entre o almoxarifado interno e a custódia da equipe externa.'
                                : 'Lançamento de entradas de compra, saídas para usinas ou transferências entre estoques.'}
                        </SheetDescription>
                    </SheetHeader>

                    {errorMessage && (
                        <div
                            role="alert"
                            className="p-3 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive text-sm flex items-center gap-2"
                        >
                            <AlertTriangle className="w-4 h-4 shrink-0" />
                            <span>{errorMessage}</span>
                        </div>
                    )}

                    <div className="space-y-4 flex-1">
                        {/* Alternador de Tipo de Movimentação (3 modos) */}
                        <div className="grid grid-cols-3 gap-1.5 p-1 bg-surface-container-low rounded-lg border border-border-subtle">
                            <button
                                type="button"
                                onClick={() => setMode('exit')}
                                className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                                    mode === 'exit'
                                        ? 'bg-warning-container text-on-warning-container border border-warning-border shadow-xs'
                                        : 'text-on-surface-variant hover:text-on-surface'
                                }`}
                            >
                                <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                                <span>Saída</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setMode('entry')}
                                className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                                    mode === 'entry'
                                        ? 'bg-tertiary/10 text-tertiary border border-tertiary/25 shadow-xs'
                                        : 'text-on-surface-variant hover:text-on-surface'
                                }`}
                            >
                                <ArrowDownLeft className="w-3.5 h-3.5 shrink-0" />
                                <span>Entrada</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setMode('transfer')}
                                className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                                    mode === 'transfer'
                                        ? 'bg-surface-container-high text-on-surface border border-border-glass shadow-xs'
                                        : 'text-on-surface-variant hover:text-on-surface'
                                }`}
                            >
                                <ArrowLeftRight className="w-3.5 h-3.5 shrink-0" />
                                <span>Transferir</span>
                            </button>
                        </div>

                        {/* Seleção de Direção (Transferência) ou Lista de Estoque (Entrada/Saída) */}
                        {mode === 'transfer' ? (
                            <div className="p-3 rounded-xl bg-surface-container-low border border-border-subtle space-y-2.5">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-medium text-on-surface-variant">
                                        Sentido da transferência
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => handleSwitchSourceLocation(targetLocation)}
                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium bg-surface-container border border-border-subtle text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer"
                                    >
                                        <ArrowLeftRight className="w-3 h-3" />
                                        <span>Inverter sentido</span>
                                    </button>
                                </div>

                                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-xs">
                                    <div className="p-2.5 rounded-lg bg-surface-container-lowest border border-border-subtle/70 flex items-center gap-2 min-w-0">
                                        {sourceLocation === 'internal' ? (
                                            <Warehouse className="w-4 h-4 text-on-surface-variant shrink-0" />
                                        ) : (
                                            <Truck className="w-4 h-4 text-on-surface-variant shrink-0" />
                                        )}
                                        <div className="min-w-0">
                                            <p className="text-[11px] text-on-surface-variant">Origem</p>
                                            <p className="font-medium text-on-surface truncate">
                                                {getLocationLabel(sourceLocation)}
                                            </p>
                                        </div>
                                    </div>

                                    <ArrowRight className="w-4 h-4 text-primary-container shrink-0" />

                                    <div className="p-2.5 rounded-lg bg-surface-container-lowest border border-border-subtle/70 flex items-center gap-2 min-w-0">
                                        {targetLocation === 'internal' ? (
                                            <Warehouse className="w-4 h-4 text-tertiary shrink-0" />
                                        ) : (
                                            <Truck className="w-4 h-4 text-tertiary shrink-0" />
                                        )}
                                        <div className="min-w-0">
                                            <p className="text-[11px] text-on-surface-variant">Destino</p>
                                            <p className="font-medium text-on-surface truncate">
                                                {getLocationLabel(targetLocation)}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-surface-container-low border border-border-subtle">
                                <span className="text-xs text-on-surface-variant">Lista de estoque</span>
                                <div className="inline-flex items-center gap-1 p-0.5 rounded-md bg-surface-container-lowest border border-border-subtle">
                                    <button
                                        type="button"
                                        onClick={() => handleSwitchSourceLocation('internal')}
                                        className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors inline-flex items-center gap-1 cursor-pointer ${
                                            sourceLocation === 'internal'
                                                ? 'bg-surface-container-high text-on-surface'
                                                : 'text-on-surface-variant hover:text-on-surface'
                                        }`}
                                    >
                                        <Warehouse className="w-3 h-3" />
                                        <span>Interno</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleSwitchSourceLocation('external')}
                                        className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors inline-flex items-center gap-1 cursor-pointer ${
                                            sourceLocation === 'external'
                                                ? 'bg-surface-container-high text-on-surface'
                                                : 'text-on-surface-variant hover:text-on-surface'
                                        }`}
                                    >
                                        <Truck className="w-3 h-3" />
                                        <span>Equipe externa</span>
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Seleção do Insumo com Busca (ignora maiúsculas e acentos) */}
                        <div className="space-y-1.5" ref={itemPickerRef}>
                            <Label htmlFor="mov-item-search" className="text-xs font-medium text-on-surface-variant">
                                {mode === 'transfer'
                                    ? `Insumo em ${getLocationLabel(sourceLocation)}`
                                    : sourceLocation === 'external'
                                      ? 'Insumo sob custódia da equipe externa'
                                      : 'Insumo do almoxarifado interno'}{' '}
                                <span className="text-warning">*</span>
                            </Label>

                            <div className="relative">
                                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-on-surface-variant" />
                                <Input
                                    ref={itemSearchInputRef}
                                    id="mov-item-search"
                                    type="text"
                                    role="combobox"
                                    aria-expanded={isItemDropdownOpen}
                                    aria-controls="mov-item-listbox"
                                    aria-autocomplete="list"
                                    autoComplete="off"
                                    value={
                                        isItemDropdownOpen
                                            ? itemSearch
                                            : currentSelectedItem
                                              ? `#${currentSelectedItem.id} - ${currentSelectedItem.description}`
                                              : itemSearch
                                    }
                                    onFocus={() => {
                                        setIsItemDropdownOpen(true);
                                    }}
                                    onChange={(e) => {
                                        setItemSearch(e.target.value);
                                        if (!isItemDropdownOpen) {
                                            setIsItemDropdownOpen(true);
                                        }
                                    }}
                                    onKeyDown={handleItemSearchKeyDown}
                                    placeholder={
                                        currentSelectedItem
                                            ? `#${currentSelectedItem.id} - ${currentSelectedItem.description}`
                                            : 'Digite o nome ou #código do insumo...'
                                    }
                                    className="pl-9 pr-14 h-9 bg-surface-container-low border-border-subtle text-on-surface text-sm"
                                />

                                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
                                    {(itemSearch || currentSelectedItem) && (
                                        <button
                                            type="button"
                                            onClick={handleClearSelectedItem}
                                            aria-label="Limpar seleção de insumo"
                                            className="p-1 rounded text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors"
                                        >
                                            <X className="size-3.5" />
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setIsItemDropdownOpen((prev) => {
                                                const next = !prev;
                                                if (next) {
                                                    itemSearchInputRef.current?.focus();
                                                } else {
                                                    setItemSearch('');
                                                }
                                                return next;
                                            });
                                        }}
                                        aria-label={isItemDropdownOpen ? 'Fechar lista de insumos' : 'Abrir lista de insumos'}
                                        className="p-1 rounded text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors"
                                    >
                                        <ChevronDown
                                            className={`size-4 transition-transform ${isItemDropdownOpen ? 'rotate-180' : ''}`}
                                        />
                                    </button>
                                </div>

                                {isItemDropdownOpen && (
                                    <div
                                        id="mov-item-listbox"
                                        role="listbox"
                                        className="absolute z-50 mt-1.5 w-full rounded-xl border border-border-glass bg-surface-container-high shadow-2xl overflow-hidden"
                                    >
                                        <div className="max-h-60 overflow-y-auto divide-y divide-border-subtle/40">
                                            {visibleItems.length === 0 ? (
                                                <div className="px-4 py-6 text-center text-xs text-on-surface-variant">
                                                    {scopedItems.length === 0
                                                        ? `Nenhum insumo cadastrado em ${getLocationLabel(sourceLocation)}.`
                                                        : `Nenhum insumo encontrado para "${itemSearch}".`}
                                                </div>
                                            ) : (
                                                visibleItems.map((item, idx) => {
                                                    const isSelected = item.id === selectedItemId;
                                                    const isHighlighted = idx === highlightedIndex;

                                                    return (
                                                        <button
                                                            key={item.id}
                                                            type="button"
                                                            role="option"
                                                            aria-selected={isSelected}
                                                            onMouseEnter={() => setHighlightedIndex(idx)}
                                                            onMouseDown={(e) => {
                                                                e.preventDefault();
                                                                handleSelectItem(item);
                                                            }}
                                                            className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                                                                isHighlighted
                                                                    ? 'bg-primary/15 text-on-surface'
                                                                    : isSelected
                                                                      ? 'bg-surface-container text-on-surface'
                                                                      : 'text-on-surface/90 hover:bg-surface-container'
                                                            }`}
                                                        >
                                                            <div className="min-w-0 flex-1">
                                                                <div className="flex items-center gap-1.5">
                                                                    <span className="font-mono text-[11px] text-primary shrink-0">
                                                                        #{item.id}
                                                                    </span>
                                                                    <span className="font-medium truncate">
                                                                        {item.description}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center gap-2 shrink-0">
                                                                <span
                                                                    className={`font-mono text-[11px] px-1.5 py-0.5 rounded tabular-nums ${
                                                                        item.current_quantity > 0
                                                                            ? 'bg-surface-container-low text-on-surface-variant'
                                                                            : 'bg-destructive/10 text-destructive'
                                                                    }`}
                                                                >
                                                                    {item.current_quantity} {item.unit}
                                                                </span>
                                                                {isSelected && <Check className="size-3.5 text-primary" />}
                                                            </div>
                                                        </button>
                                                    );
                                                })
                                            )}
                                        </div>

                                        {filteredItems.length > MAX_VISIBLE_OPTIONS && (
                                            <div className="px-3 py-1.5 bg-surface-container-lowest border-t border-border-subtle text-[11px] text-on-surface-variant flex items-center justify-between">
                                                <span>
                                                    Mostrando {MAX_VISIBLE_OPTIONS} de {filteredItems.length} insumos
                                                </span>
                                                <span className="text-primary font-medium">Digite para refinar</span>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Cartão de Saldo Atual (e prévia de destino na transferência) */}
                        {currentSelectedItem && mode !== 'transfer' && (
                            <div className="px-3 py-2 rounded-lg bg-surface-container-low border border-border-subtle/60 flex items-center justify-between text-xs">
                                <span className="text-on-surface-variant">
                                    {sourceLocation === 'external'
                                        ? 'Saldo sob custódia da equipe'
                                        : 'Saldo disponível no galpão'}
                                </span>
                                <span className="font-mono font-semibold text-on-surface tabular-nums">
                                    {currentSelectedItem.current_quantity} {currentSelectedItem.unit}
                                </span>
                            </div>
                        )}

                        {currentSelectedItem && mode === 'transfer' && (
                            <div className="grid grid-cols-2 gap-2 text-xs">
                                <div className="px-3 py-2 rounded-lg bg-surface-container-low border border-border-subtle/60 space-y-0.5">
                                    <p className="text-[11px] text-on-surface-variant">
                                        Saldo na origem ({sourceLocation === 'internal' ? 'Interno' : 'Equipe externa'})
                                    </p>
                                    <p className="font-mono font-semibold text-on-surface tabular-nums">
                                        {currentSelectedItem.current_quantity} {currentSelectedItem.unit}
                                        {parsedQuantity > 0 && !isExceedingBalance && (
                                            <span className="text-on-surface-variant font-normal">
                                                {' '}→ {Math.max(0, Number((currentSelectedItem.current_quantity - parsedQuantity).toFixed(2)))}
                                            </span>
                                        )}
                                    </p>
                                </div>
                                <div className="px-3 py-2 rounded-lg bg-surface-container-low border border-border-subtle/60 space-y-0.5">
                                    <p className="text-[11px] text-on-surface-variant">
                                        Saldo no destino ({targetLocation === 'internal' ? 'Interno' : 'Equipe externa'})
                                    </p>
                                    {matchingTargetItem ? (
                                        <p className="font-mono font-semibold text-tertiary tabular-nums">
                                            {matchingTargetItem.current_quantity} {matchingTargetItem.unit}
                                            {parsedQuantity > 0 && !isExceedingBalance && (
                                                <span>
                                                    {' '}→ {Number((matchingTargetItem.current_quantity + parsedQuantity).toFixed(2))}
                                                </span>
                                            )}
                                        </p>
                                    ) : (
                                        <p className="text-[11px] text-tertiary font-medium">
                                            {parsedQuantity > 0 && !isExceedingBalance
                                                ? `Será criado com ${parsedQuantity} ${currentSelectedItem.unit}`
                                                : 'Será criado automaticamente'}
                                        </p>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Quantidade */}
                        <div className="space-y-1.5">
                            <Label htmlFor="mov-qty" className="text-xs font-medium text-on-surface-variant">
                                {mode === 'transfer' ? 'Quantidade a transferir' : 'Quantidade a movimentar'}{' '}
                                <span className="text-warning">*</span>
                            </Label>
                            <Input
                                id="mov-qty"
                                type="number"
                                step="any"
                                min="0.0001"
                                value={quantity}
                                onChange={(e) => setQuantity(e.target.value)}
                                placeholder="0"
                                className={`bg-surface-container-low border-border-subtle text-on-surface font-mono ${
                                    isExceedingBalance ? 'border-destructive focus-visible:ring-destructive' : ''
                                }`}
                                required
                            />
                            {isExceedingBalance && (
                                <p className="text-[11px] text-destructive flex items-center gap-1">
                                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                                    Quantidade excede o saldo atual ({currentSelectedItem?.current_quantity} {currentSelectedItem?.unit}). Saldo negativo é bloqueado!
                                </p>
                            )}
                        </div>

                        {/* Campos específicos para TRANSFERÊNCIA */}
                        {mode === 'transfer' && (
                            <div className="space-y-3 pt-2 border-t border-border-subtle/40">
                                <div className="space-y-1.5">
                                    <Label htmlFor="mov-responsible" className="text-xs font-medium text-on-surface-variant">
                                        Responsável / equipe (opcional)
                                    </Label>
                                    <Input
                                        id="mov-responsible"
                                        value={responsibleName}
                                        onChange={(e) => setResponsibleName(e.target.value)}
                                        placeholder="Ex: João Silva · Equipe de instalação 01"
                                        className="bg-surface-container-low border-border-subtle text-on-surface"
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="mov-transfer-notes" className="text-xs font-medium text-on-surface-variant">
                                        Observação (opcional)
                                    </Label>
                                    <textarea
                                        id="mov-transfer-notes"
                                        rows={2}
                                        value={transferNotes}
                                        onChange={(e) => setTransferNotes(e.target.value)}
                                        placeholder="Ex: Material entregue para atendimentos da semana ou devolução de sobra..."
                                        className="w-full rounded-md bg-surface-container-low border border-border-subtle text-on-surface text-sm p-3 focus:outline-none focus:ring-1 focus:ring-primary-container resize-none"
                                    />
                                </div>
                            </div>
                        )}

                        {/* Campos específicos para ENTRADA */}
                        {mode === 'entry' && (
                            <div className="space-y-3 pt-2 border-t border-border-subtle/40">
                                <div className="space-y-1.5">
                                    <Label htmlFor="mov-cost" className="text-xs font-medium text-on-surface-variant">
                                        Custo unitário de entrada (R$)
                                    </Label>
                                    <Input
                                        id="mov-cost"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={unitCost}
                                        onChange={(e) => setUnitCost(e.target.value)}
                                        placeholder="0.00"
                                        className="bg-surface-container-low border-border-subtle text-on-surface font-mono text-sm"
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div className="space-y-1.5">
                                        <Label htmlFor="mov-supplier" className="text-xs font-medium text-on-surface-variant">
                                            Fornecedor
                                        </Label>
                                        <Input
                                            id="mov-supplier"
                                            value={supplier}
                                            onChange={(e) => setSupplier(e.target.value)}
                                            placeholder="Ex: Prysmian Brasil"
                                            className="bg-surface-container-low border-border-subtle text-on-surface"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="mov-invoice" className="text-xs font-medium text-on-surface-variant">
                                            Número da NF
                                        </Label>
                                        <Input
                                            id="mov-invoice"
                                            value={invoiceNumber}
                                            onChange={(e) => setInvoiceNumber(e.target.value)}
                                            placeholder="NF-e 12345"
                                            className="bg-surface-container-low border-border-subtle text-on-surface font-mono text-sm"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Campos específicos para SAÍDA / RETIRADA */}
                        {mode === 'exit' && (
                            <div className="space-y-3 pt-2 border-t border-border-subtle/40">
                                <div className="space-y-1.5">
                                    <Label className="text-xs font-medium text-on-surface-variant">
                                        Destino da retirada <span className="text-warning">*</span>
                                    </Label>
                                    <div className="grid grid-cols-3 gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setDestinationType('project')}
                                            className={`p-3 rounded-lg text-xs font-medium border flex flex-col items-center gap-1 transition-colors cursor-pointer ${
                                                destinationType === 'project'
                                                    ? 'bg-primary-container/20 border-primary-container text-primary-container'
                                                    : 'bg-surface-container-low border-border-subtle text-on-surface-variant hover:text-on-surface'
                                            }`}
                                        >
                                            <Building2 className="w-4 h-4" />
                                            <span>Usina solar</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setDestinationType('internal')}
                                            className={`p-3 rounded-lg text-xs font-medium border flex flex-col items-center gap-1 transition-colors cursor-pointer ${
                                                destinationType === 'internal'
                                                    ? 'bg-primary-container/20 border-primary-container text-primary-container'
                                                    : 'bg-surface-container-low border-border-subtle text-on-surface-variant hover:text-on-surface'
                                            }`}
                                        >
                                            <Warehouse className="w-4 h-4" />
                                            <span>Galpão</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setDestinationType('other')}
                                            className={`p-3 rounded-lg text-xs font-medium border flex flex-col items-center gap-1 transition-colors cursor-pointer ${
                                                destinationType === 'other'
                                                    ? 'bg-primary-container/20 border-primary-container text-primary-container'
                                                    : 'bg-surface-container-low border-border-subtle text-on-surface-variant hover:text-on-surface'
                                            }`}
                                        >
                                            <HelpCircle className="w-4 h-4" />
                                            <span>Outro fim</span>
                                        </button>
                                    </div>
                                </div>

                                {/* Destino: USINA ATIVA com Busca (ignora maiúsculas e acentos) */}
                                {destinationType === 'project' && (
                                    <div className="space-y-1.5" ref={projectPickerRef}>
                                        <Label htmlFor="mov-proj-search" className="text-xs font-medium text-on-surface-variant">
                                            Projeto / usina ativa <span className="text-warning">*</span>
                                        </Label>

                                        <div className="relative">
                                            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-on-surface-variant" />
                                            <Input
                                                ref={projectSearchInputRef}
                                                id="mov-proj-search"
                                                type="text"
                                                role="combobox"
                                                aria-expanded={isProjectDropdownOpen}
                                                aria-controls="mov-proj-listbox"
                                                aria-autocomplete="list"
                                                autoComplete="off"
                                                value={
                                                    isProjectDropdownOpen
                                                        ? projectSearch
                                                        : currentSelectedProject
                                                          ? `[${currentSelectedProject.code}] ${currentSelectedProject.client_name}`
                                                          : projectSearch
                                                }
                                                onFocus={() => {
                                                    setIsProjectDropdownOpen(true);
                                                }}
                                                onChange={(e) => {
                                                    setProjectSearch(e.target.value);
                                                    if (!isProjectDropdownOpen) {
                                                        setIsProjectDropdownOpen(true);
                                                    }
                                                }}
                                                onKeyDown={handleProjectSearchKeyDown}
                                                placeholder={
                                                    currentSelectedProject
                                                        ? `[${currentSelectedProject.code}] ${currentSelectedProject.client_name}`
                                                        : 'Digite o nome ou código da usina...'
                                                }
                                                className="pl-9 pr-14 h-9 bg-surface-container-low border-border-subtle text-on-surface text-sm"
                                            />

                                            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
                                                {(projectSearch || currentSelectedProject) && (
                                                    <button
                                                        type="button"
                                                        onClick={handleClearSelectedProject}
                                                        aria-label="Limpar seleção de usina"
                                                        className="p-1 rounded text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors"
                                                    >
                                                        <X className="size-3.5" />
                                                    </button>
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setIsProjectDropdownOpen((prev) => {
                                                            const next = !prev;
                                                            if (next) {
                                                                projectSearchInputRef.current?.focus();
                                                            } else {
                                                                setProjectSearch('');
                                                            }
                                                            return next;
                                                        });
                                                    }}
                                                    aria-label={isProjectDropdownOpen ? 'Fechar lista de usinas' : 'Abrir lista de usinas'}
                                                    className="p-1 rounded text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors"
                                                >
                                                    <ChevronDown
                                                        className={`size-4 transition-transform ${isProjectDropdownOpen ? 'rotate-180' : ''}`}
                                                    />
                                                </button>
                                            </div>

                                            {isProjectDropdownOpen && (
                                                <div
                                                    id="mov-proj-listbox"
                                                    role="listbox"
                                                    className="absolute bottom-full mb-1.5 z-50 w-full rounded-xl border border-border-glass bg-surface-container-high shadow-2xl overflow-hidden"
                                                >
                                                    <div className="max-h-60 overflow-y-auto divide-y divide-border-subtle/40">
                                                        {visibleProjects.length === 0 ? (
                                                            <div className="px-4 py-6 text-center text-xs text-on-surface-variant">
                                                                {projects.length === 0
                                                                    ? 'Nenhuma usina cadastrada.'
                                                                    : `Nenhuma usina encontrada para "${projectSearch}".`}
                                                            </div>
                                                        ) : (
                                                            visibleProjects.map((project, idx) => {
                                                                const isSelected = project.id === projectId;
                                                                const isHighlighted = idx === highlightedProjectIndex;

                                                                return (
                                                                    <button
                                                                        key={project.id}
                                                                        type="button"
                                                                        role="option"
                                                                        aria-selected={isSelected}
                                                                        onMouseEnter={() => setHighlightedProjectIndex(idx)}
                                                                        onMouseDown={(e) => {
                                                                            e.preventDefault();
                                                                            handleSelectProject(project);
                                                                        }}
                                                                        className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                                                                            isHighlighted
                                                                                ? 'bg-primary/15 text-on-surface'
                                                                                : isSelected
                                                                                  ? 'bg-surface-container text-on-surface'
                                                                                  : 'text-on-surface/90 hover:bg-surface-container'
                                                                        }`}
                                                                    >
                                                                        <div className="min-w-0 flex-1 flex items-center gap-1.5">
                                                                            <span className="font-mono text-[11px] text-primary shrink-0">
                                                                                [{project.code}]
                                                                            </span>
                                                                            <span className="font-medium truncate">
                                                                                {project.client_name}
                                                                            </span>
                                                                        </div>
                                                                        {isSelected && <Check className="size-3.5 text-primary shrink-0" />}
                                                                    </button>
                                                                );
                                                            })
                                                        )}
                                                    </div>

                                                    {filteredProjects.length > MAX_VISIBLE_OPTIONS && (
                                                        <div className="px-3 py-1.5 bg-surface-container-lowest border-t border-border-subtle text-[11px] text-on-surface-variant flex items-center justify-between">
                                                            <span>
                                                                Mostrando {MAX_VISIBLE_OPTIONS} de {filteredProjects.length} usinas
                                                            </span>
                                                            <span className="text-primary font-medium">Digite para refinar</span>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Destino: OUTRO FIM */}
                                {destinationType === 'other' && (
                                    <div className="space-y-1.5">
                                        <Label htmlFor="mov-other-notes" className="text-xs font-medium text-on-surface-variant">
                                            Justificativa obrigatória <span className="text-warning">*</span>
                                        </Label>
                                        <textarea
                                            id="mov-other-notes"
                                            rows={3}
                                            value={otherNotes}
                                            onChange={(e) => setOtherNotes(e.target.value)}
                                            placeholder="Especifique detalhadamente a finalidade desta saída de insumo..."
                                            className="w-full rounded-md bg-surface-container-low border border-border-subtle text-on-surface text-sm p-3 focus:outline-none focus:ring-1 focus:ring-primary-container resize-none"
                                            required
                                        />
                                    </div>
                                )}
                            </div>
                        )}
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
                            variant={mode === 'entry' ? 'emerald' : 'sunrise'}
                            disabled={loading || isExceedingBalance}
                            className="gap-2"
                        >
                            <span>
                                {loading
                                    ? 'Processando...'
                                    : mode === 'transfer'
                                      ? 'Confirmar transferência'
                                      : 'Confirmar movimentação'}
                            </span>
                        </Button>
                    </SheetFooter>
                </form>
            </SheetContent>
        </Sheet>
    );
}
