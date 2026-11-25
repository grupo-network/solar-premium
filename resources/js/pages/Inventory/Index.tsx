import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { PageHeader } from '@/components/page-header';
import { InsightCard } from '@/components/ui/insight-card';
import { Button } from '@/components/ui/button';
import {
    InventoryDataGrid,
    type InventoryItemData,
} from './InventoryDataGrid';
import { InventoryItemSheet } from './InventoryItemSheet';
import { InventoryMovementSheet } from './InventoryMovementSheet';
import { InventoryImportModal } from './InventoryImportModal';
import {
    Package,
    Boxes,
    AlertTriangle,
    Coins,
    Plus,
    ArrowUpRight,
    FileSpreadsheet,
} from 'lucide-react';

interface InventoryIndexProps {
    initialItems?: InventoryItemData[];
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
    {
        id: 3,
        description: 'Disjuntor Bipolar DC 32A 1000V Curva C',
        category: 'Disjuntores e Proteção',
        unit: 'un',
        current_quantity: 6.0,
        minimum_quantity: 10.0,
        average_unit_cost: 65.0,
        created_at: '2026-09-29',
    },
    {
        id: 4,
        description: 'Kit Estrutura Fixação Telha Colonial Alumínio 6005-T6',
        category: 'Estruturas de Fixação',
        unit: 'un',
        current_quantity: 80.0,
        minimum_quantity: 20.0,
        average_unit_cost: 165.0,
        created_at: '2026-09-29',
    },
    {
        id: 5,
        description: 'Fita Isolante de Auto Fusão 19mm x 10m',
        category: 'Consumíveis Gerais',
        unit: 'rl',
        current_quantity: 35.0,
        minimum_quantity: 0.0,
        average_unit_cost: 18.0,
        created_at: '2026-09-30',
    },
];

const DEFAULT_PROJECTS = [
    { id: 1, code: 'USI-0001', client_name: 'Usina Agropecuária Santa Maria' },
    { id: 2, code: 'USI-0002', client_name: 'Usina Fazenda Esperança' },
    { id: 3, code: 'USI-0003', client_name: 'Usina Solar Sol do Sertão' },
];

export default function InventoryIndex({
    initialItems,
    projects = DEFAULT_PROJECTS,
}: InventoryIndexProps) {
    const [items, setItems] = useState<InventoryItemData[]>(
        initialItems && initialItems.length > 0 ? initialItems : DEFAULT_ITEMS
    );

    const [isItemSheetOpen, setIsItemSheetOpen] = useState(false);
    const [itemToEdit, setItemToEdit] = useState<InventoryItemData | null>(null);

    const [isMovementSheetOpen, setIsMovementSheetOpen] = useState(false);
    const [preselectedItemId, setPreselectedItemId] = useState<number | null>(null);

    const [isImportModalOpen, setIsImportModalOpen] = useState(false);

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

    const handleSaveItem = async (data: any) => {
        const isEditing = Boolean(data.id);
        const nextFallbackId =
            items.reduce((maxId, current) => Math.max(maxId, current.id), 0) + 1;

        try {
            const csrfToken = (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content;
            const res = await fetch(
                isEditing ? `/api/inventory/items/${data.id}` : '/api/inventory/items',
                {
                    method: isEditing ? 'PUT' : 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Accept: 'application/json',
                        'X-CSRF-TOKEN': csrfToken || '',
                    },
                    body: JSON.stringify(data),
                }
            );

            if (res.ok) {
                const json = await res.json();
                if (isEditing) {
                    setItems((prev) =>
                        prev.map((i) =>
                            i.id === data.id ? { ...i, ...(json.item ?? data) } : i
                        )
                    );
                } else {
                    const newItem = json.item || {
                        ...data,
                        id: nextFallbackId,
                        current_quantity: 0,
                    };
                    setItems((prev) => [newItem, ...prev]);
                }
            } else {
                if (isEditing) {
                    setItems((prev) =>
                        prev.map((i) => (i.id === data.id ? { ...i, ...data } : i))
                    );
                } else {
                    setItems((prev) => [
                        { ...data, id: nextFallbackId, current_quantity: 0 },
                        ...prev,
                    ]);
                }
            }
        } catch {
            if (isEditing) {
                setItems((prev) =>
                    prev.map((i) => (i.id === data.id ? { ...i, ...data } : i))
                );
            } else {
                setItems((prev) => [
                    { ...data, id: nextFallbackId, current_quantity: 0 },
                    ...prev,
                ]);
            }
        }
    };

    const handleConfirmMovement = async (payload: any) => {
        try {
            const csrfToken = (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content;
            await fetch('/api/inventory/movements', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': csrfToken || '',
                },
                body: JSON.stringify(payload),
            });
        } catch (e) {
            console.warn('Backend call fallback', e);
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

    const handleImportBatch = async (batch: any[]) => {
        try {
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

            if (res.ok) {
                const json = await res.json();
                if (Array.isArray(json.items) && json.items.length > 0) {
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
                        return [...added, ...merged];
                    });
                    return;
                }
            }
        } catch (e) {
            console.warn('Batch import fallback', e);
        }

        const baseId = items.reduce((maxId, current) => Math.max(maxId, current.id), 0);
        const newItems: InventoryItemData[] = batch.map((b, idx) => ({
            id: baseId + idx + 1,
            description: b.description,
            category: b.category,
            unit: b.unit,
            current_quantity: Number(b.current_quantity) || 0,
            minimum_quantity: Number(b.minimum_quantity) || 0,
            average_unit_cost: Number(b.average_unit_cost) || 0,
        }));

        setItems((prev) => [...newItems, ...prev]);
    };

    return (
        <div className="space-y-4 max-w-full mx-auto w-full p-4 sm:p-6 pb-12">
            <Head title="Almoxarifado de Insumos" />
            {/* Cabeçalho Executivo Padronizado */}
                <PageHeader
                    title="Almoxarifado de Insumos"
                    eyebrow="Operações & Logística"
                    badge="Módulo 5"
                    badgeVariant="sunrise"
                    actions={
                        <div className="flex items-center gap-2">
                            <Button
                                variant="glass"
                                size="sm"
                                onClick={() => setIsImportModalOpen(true)}
                                className="gap-1.5"
                            >
                                <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                                <span className="hidden sm:inline">Importar Planilha</span>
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
                                <ArrowUpRight className="w-4 h-4 text-amber-400" />
                                <span className="hidden sm:inline">Registrar Movimentação</span>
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
                                <span>Novo Insumo</span>
                            </Button>
                        </div>
                    }
                />

                {/* Faixa Executiva de KPIs */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
                    <InsightCard
                        label="CATÁLOGO DE INSUMOS"
                        tag="ITENS"
                        value={kpis.totalItems}
                        footerLabel="Itens cadastrados:"
                        badgeText="ERP ativo"
                        badgeIcon={Package}
                    />

                    <InsightCard
                        label="SALDO EM ESTOQUE"
                        tag="FÍSICO"
                        value={kpis.totalBalanceQty.toLocaleString('pt-BR', {
                            maximumFractionDigits: 1,
                        })}
                        valueSuffix="un"
                        footerLabel="Volume estocado:"
                        badgeText="Inventário"
                        badgeIcon={Boxes}
                    />

                    <InsightCard
                        label="ESTOQUE CRÍTICO"
                        tag="ALERTA"
                        value={kpis.criticalCount}
                        accentDot={kpis.criticalCount > 0}
                        footerLabel={
                            kpis.criticalCount > 0
                                ? 'Saldo ≤ mínimo:'
                                : 'Níveis:'
                        }
                        badgeText={kpis.criticalCount > 0 ? 'Atenção' : 'Normal'}
                        badgeIcon={AlertTriangle}
                    />

                    <InsightCard
                        label="VALOR IMOBILIZADO"
                        tag="CUSTO MÉDIO"
                        valuePrefix="R$"
                        value={kpis.totalInvested.toLocaleString('pt-BR', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                        })}
                        footerLabel="Capital em estoque:"
                        badgeText="Ponderado"
                        badgeIcon={Coins}
                    />
                </div>

                {/* DataGrid de Insumos em Largura Total */}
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
                />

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
