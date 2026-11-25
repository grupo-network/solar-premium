import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { StatusPill } from '@/components/ui/status-pill';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Search,
    Filter,
    ArrowUpRight,
    Edit2,
    Package,
    AlertTriangle,
    CheckCircle2,
} from 'lucide-react';

export interface InventoryItemData {
    id: number;
    description: string;
    category: string;
    unit: string;
    current_quantity: number;
    minimum_quantity: number;
    average_unit_cost: number;
    notes?: string;
    created_at?: string;
}

interface InventoryDataGridProps {
    items: InventoryItemData[];
    onOpenNewMovement: (itemId: number) => void;
    onEditItem: (item: InventoryItemData) => void;
}

export function InventoryDataGrid({
    items,
    onOpenNewMovement,
    onEditItem,
}: InventoryDataGridProps) {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('todos');
    const [statusFilter, setStatusFilter] = useState<'todos' | 'criticos' | 'normais'>('todos');
    const searchInputRef = useRef<HTMLInputElement>(null);

    // Atalho de teclado '/' para focar na busca rapidamente (IMPROVE item)
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === '/' && document.activeElement !== searchInputRef.current) {
                e.preventDefault();
                searchInputRef.current?.focus();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    const categories = useMemo(() => {
        const cats = new Set(items.map((i) => i.category).filter(Boolean));
        return Array.from(cats).sort();
    }, [items]);

    const filteredItems = useMemo(() => {
        const normalizedSearch = searchTerm.trim().toLowerCase();
        const normalizedIdSearch = normalizedSearch.replace(/^#/, '');

        return items.filter((item) => {
            const matchesSearch =
                normalizedSearch === '' ||
                String(item.id).includes(normalizedIdSearch) ||
                item.description.toLowerCase().includes(normalizedSearch) ||
                item.category.toLowerCase().includes(normalizedSearch);

            const matchesCategory =
                selectedCategory === 'todos' || item.category === selectedCategory;

            const isCritical =
                item.minimum_quantity > 0 && item.current_quantity <= item.minimum_quantity;

            const matchesStatus =
                statusFilter === 'todos'
                    ? true
                    : statusFilter === 'criticos'
                    ? isCritical
                    : !isCritical;

            return matchesSearch && matchesCategory && matchesStatus;
        });
    }, [items, searchTerm, selectedCategory, statusFilter]);

    return (
        <div className="space-y-4">
            {/* Barra de Filtros e Busca */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-surface-container-low p-3 rounded-xl border border-border-subtle/50">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant/60" />
                    <Input
                        ref={searchInputRef}
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Buscar por ID, descrição ou categoria... (pressione / para buscar)"
                        className="pl-9 pr-8 bg-surface-container-lowest border-border-subtle text-xs text-on-surface"
                    />
                    {searchTerm && (
                        <button
                            type="button"
                            onClick={() => setSearchTerm('')}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-on-surface-variant hover:text-on-surface"
                        >
                            ✕
                        </button>
                    )}
                </div>

                <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
                    <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="h-9 rounded-lg bg-surface-container-lowest border border-border-subtle px-3 text-xs text-on-surface focus:outline-none focus:ring-1 focus:ring-primary-container"
                    >
                        <option value="todos">Todas as Categorias</option>
                        {categories.map((c) => (
                            <option key={c} value={c} className="bg-surface-container text-on-surface">
                                {c}
                            </option>
                        ))}
                    </select>

                    <div className="flex items-center p-1 bg-surface-container-lowest rounded-lg border border-border-subtle text-xs">
                        <button
                            type="button"
                            onClick={() => setStatusFilter('todos')}
                            className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                                statusFilter === 'todos'
                                    ? 'bg-surface-container-high text-on-surface font-semibold shadow-xs'
                                    : 'text-on-surface-variant hover:text-on-surface'
                            }`}
                        >
                            Todos ({items.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setStatusFilter('criticos')}
                            className={`px-2.5 py-1 rounded-md font-medium transition-colors flex items-center gap-1 ${
                                statusFilter === 'criticos'
                                    ? 'bg-destructive/20 text-destructive font-semibold shadow-xs'
                                    : 'text-destructive/80 hover:text-destructive'
                            }`}
                        >
                            <AlertTriangle className="w-3 h-3" />
                            Críticos (
                            {
                                items.filter(
                                    (i) => i.minimum_quantity > 0 && i.current_quantity <= i.minimum_quantity
                                ).length
                            }
                            )
                        </button>
                    </div>
                </div>
            </div>

            {/* Tabela de Insumos em Largura Total */}
            <div
                tabIndex={0}
                role="region"
                aria-label="Catálogo de insumos"
                className="rounded-xl border border-border-subtle/50 bg-surface-container-low overflow-x-auto shadow-xs"
            >
                <Table className="w-full">
                    <TableHeader className="bg-surface-container-lowest/80">
                        <TableRow className="border-border-subtle/50 hover:bg-transparent">
                            <TableHead className="w-20 text-center font-mono text-[11px] text-on-surface-variant font-semibold">
                                ID
                            </TableHead>
                            <TableHead className="text-xs text-on-surface-variant font-semibold">
                                Descrição do Material
                            </TableHead>
                            <TableHead className="text-xs text-on-surface-variant font-semibold">
                                Categoria
                            </TableHead>
                            <TableHead className="text-center text-xs text-on-surface-variant font-semibold">
                                Unid
                            </TableHead>
                            <TableHead className="text-right text-xs text-on-surface-variant font-semibold">
                                Custo Médio
                            </TableHead>
                            <TableHead className="text-right text-xs text-on-surface-variant font-semibold">
                                Est. Mínimo
                            </TableHead>
                            <TableHead className="text-right text-xs text-on-surface-variant font-semibold">
                                Saldo Atual
                            </TableHead>
                            <TableHead className="text-center text-xs text-on-surface-variant font-semibold">
                                Estado de Estoque
                            </TableHead>
                            <TableHead className="w-24 text-right text-xs text-on-surface-variant font-semibold pr-4">
                                Ações
                            </TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {filteredItems.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={9} className="h-44 text-center">
                                    <div className="flex flex-col items-center justify-center gap-2 text-on-surface-variant">
                                        <Package className="w-8 h-8 opacity-40" />
                                        <p className="text-sm font-medium">Nenhum insumo localizado</p>
                                        <p className="text-xs text-on-surface-variant/70">
                                            Ajuste os filtros ou realize o primeiro cadastro de material
                                        </p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredItems.map((item) => {
                                const isCritical =
                                    item.minimum_quantity > 0 &&
                                    item.current_quantity <= item.minimum_quantity;

                                return (
                                    <TableRow
                                        key={item.id}
                                        className="border-border-subtle/30 hover:bg-surface-container-high/40 transition-colors group"
                                    >
                                        <TableCell className="text-center">
                                            <span className="font-mono text-xs font-bold text-primary-container bg-primary-container/10 px-2 py-0.5 rounded-md border border-primary-container/20">
                                                #{item.id}
                                            </span>
                                        </TableCell>

                                        <TableCell className="font-medium text-xs text-on-surface max-w-xs truncate">
                                            {item.description}
                                        </TableCell>

                                        <TableCell className="text-xs text-on-surface-variant">
                                            <span className="px-2 py-0.5 rounded-md bg-surface-container-highest/40 border border-border-subtle/40 text-[11px]">
                                                {item.category}
                                            </span>
                                        </TableCell>

                                        <TableCell className="text-center font-mono uppercase text-xs text-on-surface-variant">
                                            {item.unit}
                                        </TableCell>

                                        <TableCell className="text-right font-mono text-xs text-on-surface">
                                            R$ {item.average_unit_cost.toFixed(2)}
                                        </TableCell>

                                        <TableCell className="text-right font-mono text-xs text-on-surface-variant">
                                            {item.minimum_quantity > 0 ? (
                                                <span>{item.minimum_quantity}</span>
                                            ) : (
                                                <span className="text-[11px] text-on-surface-variant/50">Isento (0)</span>
                                            )}
                                        </TableCell>

                                        <TableCell
                                            className={`text-right font-mono text-xs font-bold ${
                                                isCritical
                                                    ? 'text-destructive'
                                                    : 'text-emerald-400'
                                            }`}
                                        >
                                            {item.current_quantity.toFixed(1)} {item.unit}
                                        </TableCell>

                                        <TableCell className="text-center">
                                            {isCritical ? (
                                                <StatusPill
                                                    status="critical"
                                                    label="Estoque Crítico"
                                                    dot
                                                />
                                            ) : (
                                                <StatusPill
                                                    status="online"
                                                    label="Normal"
                                                />
                                            )}
                                        </TableCell>

                                        <TableCell className="text-right pr-4">
                                            <div className="flex items-center justify-end gap-1.5 opacity-90 group-hover:opacity-100">
                                                <Button
                                                    variant="glass"
                                                    size="icon"
                                                    className="w-7 h-7"
                                                    title="Registrar Movimentação"
                                                    onClick={() => onOpenNewMovement(item.id)}
                                                >
                                                    <ArrowUpRight className="w-3.5 h-3.5 text-primary-container" />
                                                </Button>
                                                <Button
                                                    variant="glass"
                                                    size="icon"
                                                    className="w-7 h-7"
                                                    title="Editar Insumo"
                                                    onClick={() => onEditItem(item)}
                                                >
                                                    <Edit2 className="w-3.5 h-3.5 text-on-surface-variant" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
