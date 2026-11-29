import React, { useState, useMemo } from 'react';
import { Head } from '@inertiajs/react';
import { PageHeader } from '@/components/page-header';
import { InsightCard } from '@/components/ui/insight-card';
import { Button } from '@/components/ui/button';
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
    Package,
    Boxes,
    AlertTriangle,
    Coins,
    Plus,
    ArrowUpRight,
    FileSpreadsheet,
    Camera,
    X,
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
    projects = DEFAULT_PROJECTS,
}: InventoryIndexProps) {
    const [items, setItems] = useState<InventoryItemData[]>(
        initialItems !== undefined ? initialItems : DEFAULT_ITEMS
    );

    const [isItemSheetOpen, setIsItemSheetOpen] = useState(false);
    const [itemToEdit, setItemToEdit] = useState<InventoryItemData | null>(null);
    const [capturedItemPhoto, setCapturedItemPhoto] = useState<File | null>(null);

    const [isMovementSheetOpen, setIsMovementSheetOpen] = useState(false);
    const [preselectedItemId, setPreselectedItemId] = useState<number | null>(null);

    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    const [importNotice, setImportNotice] = useState<{
        tone: 'success' | 'warning';
        message: string;
        details?: string[];
    } | null>(null);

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
        } else if (data.imageUrl && data.imageUrl.trim() !== '') {
            formData.append('image_url', data.imageUrl.trim());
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
                prev.map((i) =>
                    i.id === data.id ? { ...i, ...(json?.item ?? data) } : i
                )
            );
        } else if (json?.item) {
            setItems((prev) => [json.item, ...prev]);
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
                return [...added, ...merged];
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
                message: `${importedCount} insumo(s) importado(s) (${imagesCount} foto(s) convertida(s) em WebP). ${warnings.length} link(s) de imagem não puderam ser processados.`,
                details: warnings.slice(0, 5).map((w) => `${w.description}: ${w.reason}`),
            });
        } else if (imagesCount > 0) {
            setImportNotice({
                tone: 'success',
                message: `${importedCount} insumo(s) importado(s) com ${imagesCount} thumbnail(s) otimizada(s) em WebP 600×600 px.`,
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
                badge="Módulo 5"
                badgeVariant="sunrise"
                actions={
                    <div className="flex flex-wrap items-center gap-2">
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
                            <ArrowUpRight className="w-4 h-4 text-warning" />
                            <span className="hidden sm:inline">Registrar Movimentação</span>
                        </Button>

                        <label
                            title="Abrir câmera e cadastrar novo insumo com foto"
                            className="cursor-pointer inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-md text-xs font-medium border border-primary/40 bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                        >
                            <Camera className="w-4 h-4 shrink-0" />
                            <span>Novo com Foto</span>
                            <input
                                type="file"
                                accept="image/*"
                                capture="environment"
                                onChange={(e) => {
                                    const file = e.target.files?.[0] ?? null;
                                    e.target.value = '';
                                    if (!file) return;
                                    setItemToEdit(null);
                                    setCapturedItemPhoto(file);
                                    setIsItemSheetOpen(true);
                                }}
                                className="sr-only"
                            />
                        </label>

                        <Button
                            variant="sunrise"
                            size="sm"
                            onClick={() => {
                                setItemToEdit(null);
                                setCapturedItemPhoto(null);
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

            {/* Aviso de Resultado da Importação em Lote */}
            {importNotice && (
                <div
                    role="status"
                    className={`p-3 rounded-xl border text-xs flex items-start justify-between gap-3 ${
                        importNotice.tone === 'warning'
                            ? 'bg-warning/10 border-warning/30 text-warning'
                            : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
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
                    setCapturedItemPhoto(null);
                    setItemToEdit(item);
                    setIsItemSheetOpen(true);
                }}
            />

            {/* Painel Lateral de Cadastro/Edição de Insumo */}
            <InventoryItemSheet
                open={isItemSheetOpen}
                onOpenChange={(nextOpen) => {
                    setIsItemSheetOpen(nextOpen);
                    if (!nextOpen) {
                        setCapturedItemPhoto(null);
                    }
                }}
                itemToEdit={itemToEdit}
                initialImageFile={capturedItemPhoto}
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
