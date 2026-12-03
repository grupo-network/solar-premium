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
    InventoryDataGrid,
    type InventoryItemData,
} from './InventoryDataGrid';
import {
    InventoryItemSheet,
    type InventoryItemFormData,
} from './InventoryItemSheet';
import { InventoryMovementSheet } from './InventoryMovementSheet';
import {
    InventoryImportModal,
    type InventoryImportBatchRow,
} from './InventoryImportModal';
import {
    InventoryMovementTimeline,
    type InventoryMovementEvent,
} from './InventoryMovementTimeline';
import {
    Package,
    Plus,
    ArrowUpRight,
    FileSpreadsheet,
    X,
    History,
    LayoutList,
} from 'lucide-react';

interface InventoryIndexProps {
    initialItems?: InventoryItemData[];
    initialMovements?: InventoryMovementEvent[];
    projects?: Array<{ id: number; code: string; client_name: string }>;
}

const DEFAULT_ITEMS: InventoryItemData[] = [
    {
        id: 1,
        description: 'Cabo Solar 6mm Preto 1.8kV Cobre Estanhado',
        category: 'Cabos e Condutores',
        unit: 'm',
        current_quantity: 450.0,
        minimum_quantity: 100.0,
        average_unit_cost: 4.5,
        created_at: '2026-09-28',
    },
    {
        id: 2,
        description: 'Conector MC4 Par Macho/Fêmea Original Stäubli',
        category: 'Conectores e Terminais',
        unit: 'un',
        current_quantity: 12.0,
        minimum_quantity: 50.0,
        average_unit_cost: 3.8,
        created_at: '2026-09-28',
    },
];

const DEFAULT_PROJECTS = [
    { id: 1, code: 'USI-0001', client_name: 'Usina Agropecuária Santa Maria' },
    { id: 2, code: 'USI-0002', client_name: 'Usina Fazenda Esperança' },
    { id: 3, code: 'USI-0003', client_name: 'Usina Solar Sol do Sertão' },
];

function sortItemsByDescription(list: InventoryItemData[]): InventoryItemData[] {
    return [...list].sort(
        (a, b) =>
            a.description.localeCompare(b.description, 'pt-BR', {
                sensitivity: 'base',
                numeric: true,
            }) || a.id - b.id
    );
}

function extractValidationError(json: any, fallback: string): string {
    if (json?.errors && typeof json.errors === 'object') {
        const firstKey = Object.keys(json.errors)[0];
        const firstVal = firstKey ? json.errors[firstKey] : null;
        if (Array.isArray(firstVal) && firstVal[0]) {
            return String(firstVal[0]);
        }
    }

    return json?.message || fallback;
}

export default function InventoryIndex({
    initialItems,
    initialMovements = [],
    projects = DEFAULT_PROJECTS,
}: InventoryIndexProps) {
    const [items, setItems] = useState<InventoryItemData[]>(() =>
        sortItemsByDescription(initialItems !== undefined ? initialItems : DEFAULT_ITEMS)
    );
    const [movements, setMovements] = useState<InventoryMovementEvent[]>(initialMovements);
    const [loadingMovements, setLoadingMovements] = useState(false);
    const [activeView, setActiveView] = useState<'catalog' | 'timeline'>('catalog');

    const [isItemSheetOpen, setIsItemSheetOpen] = useState(false);
    const [itemToEdit, setItemToEdit] = useState<InventoryItemData | null>(null);

    const [isMovementSheetOpen, setIsMovementSheetOpen] = useState(false);
    const [preselectedItemId, setPreselectedItemId] = useState<number | null>(null);

    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    const [importNotice, setImportNotice] = useState<{
        tone: 'success' | 'warning';
        message: string;
        details?: string[];
    } | null>(null);

    // Drawer de histórico individual de um insumo
    const [historyItem, setHistoryItem] = useState<InventoryItemData | null>(null);
    const [itemHistoryEvents, setItemHistoryEvents] = useState<InventoryMovementEvent[]>([]);
    const [loadingItemHistory, setLoadingItemHistory] = useState(false);

    const refreshMovements = useCallback(async () => {
        setLoadingMovements(true);
        try {
            const res = await fetch('/api/inventory/movements?limit=150', {
                credentials: 'same-origin',
                headers: { Accept: 'application/json' },
            });
            if (res.ok) {
                const json = await res.json();
                if (Array.isArray(json?.data)) {
                    setMovements(json.data);
                }
            }
        } catch {
            // Mantém lista atual em caso de falha de rede
        } finally {
            setLoadingMovements(false);
        }
    }, []);

    const handleOpenItemHistory = async (item: InventoryItemData) => {
        setHistoryItem(item);
        setItemHistoryEvents(movements.filter((m) => m.inventory_item_id === item.id));
        setLoadingItemHistory(true);
        try {
            const res = await fetch(
                `/api/inventory/movements?inventory_item_id=${item.id}&limit=100`,
                {
                    credentials: 'same-origin',
                    headers: { Accept: 'application/json' },
                }
            );
            if (res.ok) {
                const json = await res.json();
                if (Array.isArray(json?.data)) {
                    setItemHistoryEvents(json.data);
                }
            }
        } catch {
            // Mantém fallback local já filtrado
        } finally {
            setLoadingItemHistory(false);
        }
    };

    // KPIs Agregados
    const kpis = useMemo(() => {
        const totalItems = items.length;
        const totalBalanceQty = items.reduce((acc, i) => acc + (i.current_quantity || 0), 0);
        const criticalCount = items.filter(
            (i) => i.minimum_quantity > 0 && i.current_quantity <= i.minimum_quantity
        ).length;
        const totalInvested = items.reduce(
            (acc, i) => acc + (i.current_quantity || 0) * (i.average_unit_cost || 0),
            0
        );

        return {
            totalItems,
            totalBalanceQty,
            criticalCount,
            totalInvested,
        };
    }, [items]);

    const handleSaveItem = async (data: InventoryItemFormData) => {
        const isEditing = Boolean(data.id);
        const csrfToken = (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content;

        const formData = new FormData();
        formData.append('description', data.description);
        formData.append('category', data.category);
        formData.append('unit', data.unit);
        formData.append('minimum_quantity', String(data.minimum_quantity ?? 0));
        formData.append('average_unit_cost', String(data.average_unit_cost ?? 0));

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

        const res = await fetch(
            isEditing ? `/api/inventory/items/${data.id}` : '/api/inventory/items',
            {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': csrfToken || '',
                },
                body: formData,
            }
        );

        const json = await res.json().catch(() => null);

        if (!res.ok) {
            throw new Error(extractValidationError(json, 'Não foi possível salvar o insumo.'));
        }

        if (isEditing) {
            setItems((prev) =>
                sortItemsByDescription(
                    prev.map((i) =>
                        i.id === data.id ? { ...i, ...(json?.item ?? data) } : i
                    )
                )
            );
        } else if (json?.item) {
            setItems((prev) => sortItemsByDescription([json.item, ...prev]));
        }
    };

    const handleConfirmMovement = async (payload: any) => {
        const csrfToken = (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content;
        const res = await fetch('/api/inventory/movements', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                'X-CSRF-TOKEN': csrfToken || '',
            },
            body: JSON.stringify(payload),
        });

        const json = await res.json().catch(() => null);

        if (!res.ok) {
            throw new Error(extractValidationError(json, 'Não foi possível registrar a movimentação.'));
        }

        if (json?.movement) {
            setMovements((prev) => [json.movement, ...prev]);
        } else {
            void refreshMovements();
        }

        // Atualização imediata do saldo local
        setItems((prev) =>
            prev.map((item) => {
                if (item.id === payload.inventory_item_id) {
                    const delta =
                        payload.type === 'entry' ? payload.quantity : -payload.quantity;
                    const newQty = Math.max(0, item.current_quantity + delta);

                    let newCost = item.average_unit_cost;
                    if (payload.type === 'entry' && payload.unit_cost) {
                        const curVal = item.current_quantity * item.average_unit_cost;
                        const inVal = payload.quantity * payload.unit_cost;
                        newCost = (curVal + inVal) / (item.current_quantity + payload.quantity);
                    }

                    return {
                        ...item,
                        current_quantity: newQty,
                        average_unit_cost: Number(newCost.toFixed(2)),
                    };
                }
                return item;
            })
        );
    };

    const handleImportBatch = async (batch: InventoryImportBatchRow[]) => {
        const csrfToken = (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content;
        const res = await fetch('/api/inventory/import', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                'X-CSRF-TOKEN': csrfToken || '',
            },
            body: JSON.stringify({ items: batch }),
        });

        const json = await res.json().catch(() => null);

        if (!res.ok) {
            throw new Error(extractValidationError(json, 'Falha ao importar planilha de insumos.'));
        }

        if (Array.isArray(json?.items) && json.items.length > 0) {
            setItems((prev) => {
                const incomingById = new Map<number, InventoryItemData>(
                    json.items.map((item: InventoryItemData) => [item.id, item])
                );
                const merged = prev.map((existing) =>
                    incomingById.get(existing.id) ?? existing
                );
                const existingIds = new Set(prev.map((p) => p.id));
                const added = json.items.filter(
                    (item: InventoryItemData) => !existingIds.has(item.id)
                );
                return sortItemsByDescription([...added, ...merged]);
            });
        }

        const warnings: Array<{ description: string; reason: string }> = Array.isArray(json?.image_warnings)
            ? json.image_warnings
            : [];
        const imagesCount = Number(json?.images_imported_count || 0);
        const importedCount = Number(json?.imported_count || batch.length);

        if (warnings.length > 0) {
            setImportNotice({
                tone: 'warning',
                message: `${importedCount} insumo(s) importado(s) (${imagesCount} foto(s) importada(s)). ${warnings.length} link(s) de imagem não puderam ser processados.`,
                details: warnings.slice(0, 5).map((w) => `${w.description}: ${w.reason}`),
            });
        } else if (imagesCount > 0) {
            setImportNotice({
                tone: 'success',
                message: `${importedCount} insumo(s) importado(s) com ${imagesCount} foto(s).`,
            });
        } else {
            setImportNotice(null);
        }

        return importedCount;
    };

    return (
        <div className="space-y-4 max-w-full mx-auto w-full p-4 sm:p-6 pb-12">
            <Head title="Almoxarifado de Insumos" />
            {/* Cabeçalho Executivo Padronizado */}
            <PageHeader
                title="Almoxarifado de Insumos"
                eyebrow="Operações & Logística"
                actions={
                    <div className="flex flex-wrap items-center gap-2">
                        <Button
                            variant="glass"
                            size="sm"
                            onClick={() => setIsImportModalOpen(true)}
                            className="gap-1.5"
                        >
                            <FileSpreadsheet className="w-4 h-4 text-tertiary" />
                            <span className="hidden sm:inline">Importar planilha</span>
                        </Button>

                        <Button
                            variant="glass"
                            size="sm"
                            onClick={() => {
                                setPreselectedItemId(null);
                                setIsMovementSheetOpen(true);
                            }}
                            className="gap-1.5"
                        >
                            <ArrowUpRight className="w-4 h-4 text-warning" />
                            <span className="hidden sm:inline">Registrar movimentação</span>
                        </Button>

                        <Button
                            variant="sunrise"
                            size="sm"
                            onClick={() => {
                                setItemToEdit(null);
                                setIsItemSheetOpen(true);
                            }}
                            className="gap-1.5"
                        >
                            <Plus className="w-4 h-4" />
                            <span>Novo insumo</span>
                        </Button>
                    </div>
                }
            />

            {/* Aviso de Resultado da Importação em Lote */}
            {importNotice && (
                <div
                    role="status"
                    className={`p-3 rounded-xl border text-xs flex items-start justify-between gap-3 ${
                        importNotice.tone === 'warning'
                            ? 'bg-warning-container border-warning-border text-on-warning-container'
                            : 'bg-tertiary/10 border-tertiary/25 text-tertiary'
                    }`}
                >
                    <div className="space-y-1">
                        <p className="font-medium">{importNotice.message}</p>
                        {importNotice.details && importNotice.details.length > 0 && (
                            <ul className="list-disc pl-4 space-y-0.5 text-[11px] opacity-90">
                                {importNotice.details.map((detail, idx) => (
                                    <li key={idx}>{detail}</li>
                                ))}
                            </ul>
                        )}
                    </div>
                    <button
                        type="button"
                        onClick={() => setImportNotice(null)}
                        aria-label="Fechar aviso"
                        className="opacity-70 hover:opacity-100 transition-opacity"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}

            {/* Faixa Executiva de KPIs */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <InsightCard
                    label="Catálogo de insumos"
                    value={kpis.totalItems}
                    footerLabel="Itens cadastrados"
                />

                <InsightCard
                    label="Saldo em estoque"
                    value={kpis.totalBalanceQty.toLocaleString('pt-BR', {
                        maximumFractionDigits: 1,
                    })}
                    valueSuffix="un"
                    footerLabel="Soma dos saldos atuais"
                />

                <InsightCard
                    label="Estoque crítico"
                    value={kpis.criticalCount}
                    accentDot={kpis.criticalCount > 0}
                    footerLabel={
                        kpis.criticalCount > 0
                            ? 'Saldo igual ou abaixo do mínimo'
                            : 'Nenhum item abaixo do mínimo'
                    }
                />

                <InsightCard
                    label="Valor imobilizado"
                    tag="Custo médio"
                    valuePrefix="R$"
                    value={kpis.totalInvested.toLocaleString('pt-BR', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                    })}
                    footerLabel="Saldo × custo médio ponderado"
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
                    <span>Catálogo ({items.length})</span>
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
                <InventoryDataGrid
                    items={items}
                    onOpenNewMovement={(itemId) => {
                        setPreselectedItemId(itemId);
                        setIsMovementSheetOpen(true);
                    }}
                    onEditItem={(item) => {
                        setItemToEdit(item);
                        setIsItemSheetOpen(true);
                    }}
                    onViewHistory={handleOpenItemHistory}
                />
            ) : (
                <InventoryMovementTimeline
                    movements={movements}
                    loading={loadingMovements}
                    onRefresh={() => void refreshMovements()}
                />
            )}

            {/* Painel Lateral: Histórico Individual do Insumo */}
            <Sheet open={Boolean(historyItem)} onOpenChange={(open) => !open && setHistoryItem(null)}>
                <SheetContent
                    side="right"
                    className="w-full sm:max-w-xl bg-surface border-l border-border-subtle p-6 overflow-y-auto"
                >
                    <SheetHeader className="text-left space-y-2 border-b border-border-subtle/60 pb-4 mb-4">
                        <div className="flex items-center gap-3">
                            <div className="size-11 rounded-lg overflow-hidden border border-border-subtle bg-surface-container-lowest shrink-0 flex items-center justify-center">
                                {historyItem?.thumbnail_url ? (
                                    <img
                                        src={historyItem.thumbnail_url}
                                        alt={historyItem.description}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <Package className="w-5 h-5 text-on-surface-variant" />
                                )}
                            </div>
                            <div className="min-w-0">
                                <SheetTitle className="font-headline text-lg text-on-surface truncate">
                                    {historyItem?.description}
                                </SheetTitle>
                                <SheetDescription className="text-xs text-on-surface-variant">
                                    Timeline de entradas e saídas · {historyItem?.category} · Saldo atual:{' '}
                                    {historyItem?.current_quantity} {historyItem?.unit}
                                </SheetDescription>
                            </div>
                        </div>
                    </SheetHeader>

                    <InventoryMovementTimeline
                        movements={itemHistoryEvents}
                        loading={loadingItemHistory}
                        compact
                    />
                </SheetContent>
            </Sheet>

            {/* Painel Lateral de Cadastro/Edição de Insumo */}
            <InventoryItemSheet
                open={isItemSheetOpen}
                onOpenChange={setIsItemSheetOpen}
                itemToEdit={itemToEdit}
                onSave={handleSaveItem}
            />

            {/* Painel Lateral de Lançamento de Movimentação */}
            <InventoryMovementSheet
                open={isMovementSheetOpen}
                onOpenChange={setIsMovementSheetOpen}
                items={items}
                projects={projects}
                preselectedItemId={preselectedItemId}
                onConfirm={handleConfirmMovement}
            />

            {/* Modal de Importação em Lote */}
            <InventoryImportModal
                open={isImportModalOpen}
                onOpenChange={setIsImportModalOpen}
                onImportBatch={handleImportBatch}
            />
        </div>
    );
}
