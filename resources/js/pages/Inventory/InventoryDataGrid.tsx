import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from '@/components/ui/dialog';
import { StatusPill } from '@/components/ui/status-pill';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatDecimal } from '@/lib/format';
import {
    Search,
    ArrowUpRight,
    ArrowLeftRight,
    Edit2,
    Package,
    AlertTriangle,
    ZoomIn,
    History,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    X,
} from 'lucide-react';

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100, 200] as const;

function buildPageNumbers(current: number, total: number): Array<number | 'ellipsis'> {
    if (total <= 7) {
        return Array.from({ length: total }, (_, idx) => idx + 1);
    }

    const pages: Array<number | 'ellipsis'> = [1];

    if (current > 3) {
        pages.push('ellipsis');
    }

    const start = Math.max(2, current - 1);
    const end = Math.min(total - 1, current + 1);

    for (let p = start; p <= end; p++) {
        pages.push(p);
    }

    if (current < total - 2) {
        pages.push('ellipsis');
    }

    pages.push(total);

    return pages;
}

export type InventoryLocation = 'internal' | 'external';

export function getLocationLabel(location?: InventoryLocation | string | null): string {
    return location === 'external' ? 'Equipe externa' : 'Almoxarifado interno';
}

export interface InventoryItemData {
    id: number;
    description: string;
    category: string;
    unit: string;
    location: InventoryLocation;
    current_quantity: number;
    minimum_quantity: number;
    average_unit_cost: number;
    notes?: string;
    thumbnail_url?: string | null;
    thumbnail_source_url?: string | null;
    created_at?: string;
}

interface InventoryDataGridProps {
    items: InventoryItemData[];
    location: InventoryLocation;
    onOpenNewMovement: (itemId: number) => void;
    onOpenTransfer: (item: InventoryItemData) => void;
    onEditItem: (item: InventoryItemData) => void;
    onViewHistory: (item: InventoryItemData) => void;
}

export function InventoryDataGrid({
    items,
    location,
    onOpenNewMovement,
    onOpenTransfer,
    onEditItem,
    onViewHistory,
}: InventoryDataGridProps) {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('todos');
    const [statusFilter, setStatusFilter] = useState<'todos' | 'criticos' | 'normais'>('todos');
    const [pageSize, setPageSize] = useState<number>(25);
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [previewItem, setPreviewItem] = useState<InventoryItemData | null>(null);
    const [brokenImageIds, setBrokenImageIds] = useState<Record<number, boolean>>({});
    const searchInputRef = useRef<HTMLInputElement>(null);
    const tableTopRef = useRef<HTMLDivElement>(null);

    // Atalho de teclado '/' para focar na busca rapidamente
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (
                e.key === '/' &&
                document.activeElement !== searchInputRef.current &&
                !(document.activeElement instanceof HTMLInputElement) &&
                !(document.activeElement instanceof HTMLTextAreaElement)
            ) {
                e.preventDefault();
                searchInputRef.current?.focus();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    // Limpa estado de erro de imagem quando a URL da thumbnail for atualizada
    useEffect(() => {
        setBrokenImageIds({});
    }, [items]);

    const categories = useMemo(() => {
        const cats = new Set(items.map((i) => i.category).filter(Boolean));
        return Array.from(cats).sort();
    }, [items]);

    const filteredItems = useMemo(() => {
        const normalizedSearch = searchTerm.trim().toLowerCase();

        return items
            .filter((item) => {
                const matchesSearch =
                    normalizedSearch === '' ||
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
            })
            .sort(
                (a, b) =>
                    a.description.localeCompare(b.description, 'pt-BR', {
                        sensitivity: 'base',
                        numeric: true,
                    }) || a.id - b.id
            );
    }, [items, searchTerm, selectedCategory, statusFilter]);

    // Volta para a página 1 quando filtros, aba ou tamanho de página mudam
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, selectedCategory, statusFilter, pageSize, location]);

    // Reseta filtro de categoria caso a aba mude e a categoria selecionada não exista nela
    useEffect(() => {
        if (selectedCategory !== 'todos' && !categories.includes(selectedCategory)) {
            setSelectedCategory('todos');
        }
    }, [location, categories, selectedCategory]);

    const totalFiltered = filteredItems.length;
    const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));
    const safeCurrentPage = Math.min(currentPage, totalPages);
    const startIndex = (safeCurrentPage - 1) * pageSize;
    const endIndex = Math.min(startIndex + pageSize, totalFiltered);

    const paginatedItems = useMemo(
        () => filteredItems.slice(startIndex, startIndex + pageSize),
        [filteredItems, startIndex, pageSize]
    );

    const visiblePages = useMemo(
        () => buildPageNumbers(safeCurrentPage, totalPages),
        [safeCurrentPage, totalPages]
    );

    const handlePageChange = (nextPage: number) => {
        const clamped = Math.max(1, Math.min(nextPage, totalPages));
        setCurrentPage(clamped);
        tableTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };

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
                        placeholder="Buscar por descrição ou categoria (/)"
                        className="pl-9 pr-8 bg-surface-container-lowest border-border-subtle text-xs text-on-surface"
                    />
                    {searchTerm && (
                        <button
                            type="button"
                            onClick={() => setSearchTerm('')}
                            aria-label="Limpar busca"
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface cursor-pointer"
                        >
                            <X className="size-3.5" />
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
                            className={`px-3 py-1 rounded-md font-medium transition-colors ${
                                statusFilter === 'todos'
                                    ? 'bg-surface-container-high text-on-surface font-medium shadow-xs'
                                    : 'text-on-surface-variant hover:text-on-surface'
                            }`}
                        >
                            Todos ({items.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setStatusFilter('criticos')}
                            className={`px-3 py-1 rounded-md font-medium transition-colors flex items-center gap-1 ${
                                statusFilter === 'criticos'
                                    ? 'bg-destructive/20 text-destructive font-medium shadow-xs'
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
                ref={tableTopRef}
                tabIndex={0}
                role="region"
                aria-label={
                    location === 'external'
                        ? 'Catálogo de insumos sob custódia da equipe externa'
                        : 'Catálogo de insumos do almoxarifado interno'
                }
                className="rounded-xl border border-border-subtle/50 bg-surface-container-low overflow-x-auto shadow-xs"
            >
                <Table className="w-full">
                    <TableHeader className="bg-surface-container-lowest/80">
                        <TableRow className="border-border-subtle/50 hover:bg-transparent">
                            <TableHead className="w-16 text-center text-xs text-on-surface-variant font-medium">
                                Foto
                            </TableHead>
                            <TableHead className="text-xs text-on-surface-variant font-medium">
                                Descrição do material
                            </TableHead>
                            <TableHead className="text-xs text-on-surface-variant font-medium">
                                Categoria
                            </TableHead>
                            <TableHead className="text-center text-xs text-on-surface-variant font-medium">
                                Unid
                            </TableHead>
                            <TableHead className="text-right text-xs text-on-surface-variant font-medium">
                                Custo médio
                            </TableHead>
                            <TableHead className="text-right text-xs text-on-surface-variant font-medium">
                                Est. mínimo
                            </TableHead>
                            <TableHead className="text-right text-xs text-on-surface-variant font-medium">
                                Saldo atual
                            </TableHead>
                            <TableHead className="text-center text-xs text-on-surface-variant font-medium">
                                Estado de estoque
                            </TableHead>
                            <TableHead className="w-36 text-right text-xs text-on-surface-variant font-medium pr-4">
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
                                        <p className="text-sm font-medium">
                                            {location === 'external'
                                                ? 'Nenhum insumo sob custódia da equipe externa'
                                                : 'Nenhum insumo localizado'}
                                        </p>
                                        <p className="text-xs text-on-surface-variant/70">
                                            {location === 'external'
                                                ? 'Ajuste os filtros, cadastre um material ou transfira insumos do almoxarifado interno'
                                                : 'Ajuste os filtros ou realize o primeiro cadastro de material'}
                                        </p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            paginatedItems.map((item) => {
                                const isCritical =
                                    item.minimum_quantity > 0 &&
                                    item.current_quantity <= item.minimum_quantity;
                                const hasThumbnail = Boolean(item.thumbnail_url) && !brokenImageIds[item.id];

                                return (
                                    <TableRow
                                        key={item.id}
                                        className="border-border-subtle/30 hover:bg-surface-container-high/40 transition-colors group"
                                    >
                                        <TableCell className="py-2 text-center">
                                            <div className="flex items-center justify-center">
                                                {hasThumbnail && item.thumbnail_url ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => setPreviewItem(item)}
                                                        title={`Ampliar foto: ${item.description}`}
                                                        className="relative size-10 rounded-lg overflow-hidden border border-border-subtle/70 bg-surface-container-lowest hover:border-primary-container transition group/thumb focus:outline-none focus:ring-2 focus:ring-primary-container/60"
                                                    >
                                                        <img
                                                            src={item.thumbnail_url}
                                                            alt={item.description}
                                                            loading="lazy"
                                                            onError={() =>
                                                                setBrokenImageIds((prev) => ({
                                                                    ...prev,
                                                                    [item.id]: true,
                                                                }))
                                                            }
                                                            className="w-full h-full object-cover"
                                                        />
                                                        <span className="absolute inset-0 bg-black/40 opacity-0 group-hover/thumb:opacity-100 transition-opacity flex items-center justify-center">
                                                            <ZoomIn className="w-3.5 h-3.5 text-white" />
                                                        </span>
                                                    </button>
                                                ) : (
                                                    <div
                                                        title="Sem imagem cadastrada"
                                                        className="size-10 rounded-lg bg-surface-container-highest/30 border border-dashed border-border-subtle/60 flex items-center justify-center text-on-surface-variant/40"
                                                    >
                                                        <Package className="w-4 h-4" />
                                                    </div>
                                                )}
                                            </div>
                                        </TableCell>

                                        <TableCell className="font-medium text-xs text-on-surface max-w-xs truncate" title={item.description}>
                                            {item.description}
                                        </TableCell>

                                        <TableCell className="text-xs text-on-surface-variant">
                                            <span className="px-2 py-0.5 rounded-md bg-surface-container-highest/40 border border-border-subtle/40 text-[11px]">
                                                {item.category}
                                            </span>
                                        </TableCell>

                                        <TableCell className="text-center font-mono text-xs text-on-surface-variant">
                                            {item.unit}
                                        </TableCell>

                                        <TableCell className="text-right font-mono text-xs text-on-surface">
                                            R$ {formatDecimal(item.average_unit_cost, 2)}
                                        </TableCell>

                                        <TableCell className="text-right font-mono text-xs text-on-surface-variant">
                                            {item.minimum_quantity > 0 ? (
                                                <span>{item.minimum_quantity}</span>
                                            ) : (
                                                <span className="text-[11px] text-on-surface-variant/50">Isento (0)</span>
                                            )}
                                        </TableCell>

                                        <TableCell
                                            className={`text-right font-mono text-xs font-medium tabular-nums ${
                                                isCritical
                                                    ? 'text-destructive'
                                                    : 'text-on-surface'
                                            }`}
                                        >
                                            {formatDecimal(item.current_quantity, 1)} {item.unit}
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
                                                    title={
                                                        location === 'internal'
                                                            ? 'Transferir para Equipe externa'
                                                            : 'Devolver para Almoxarifado interno'
                                                    }
                                                    aria-label={
                                                        location === 'internal'
                                                            ? `Transferir ${item.description} para Equipe externa`
                                                            : `Devolver ${item.description} para Almoxarifado interno`
                                                    }
                                                    onClick={() => onOpenTransfer(item)}
                                                >
                                                    <ArrowLeftRight className="w-3.5 h-3.5 text-tertiary" />
                                                </Button>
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
                                                    title="Histórico de Movimentações"
                                                    onClick={() => onViewHistory(item)}
                                                >
                                                    <History className="w-3.5 h-3.5 text-on-surface-variant" />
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

            {/* Barra de Paginação */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-surface-container-low px-4 py-3 rounded-xl border border-border-subtle/50 text-xs">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 text-on-surface-variant">
                    <span>
                        {totalFiltered === 0 ? (
                            <>Mostrando <strong className="font-mono text-on-surface">0</strong> insumos</>
                        ) : (
                            <>
                                Mostrando{' '}
                                <strong className="font-mono text-on-surface">
                                    {startIndex + 1}–{endIndex}
                                </strong>{' '}
                                de{' '}
                                <strong className="font-mono text-on-surface">
                                    {totalFiltered}
                                </strong>{' '}
                                insumos
                            </>
                        )}
                    </span>

                    <div className="flex items-center gap-2">
                        <label
                            htmlFor="inventory-page-size"
                            className="text-on-surface-variant whitespace-nowrap"
                        >
                            Itens por página:
                        </label>
                        <select
                            id="inventory-page-size"
                            value={pageSize}
                            onChange={(e) => setPageSize(Number(e.target.value))}
                            className="h-8 rounded-lg bg-surface-container-lowest border border-border-subtle px-3 text-xs font-mono text-on-surface focus:outline-none focus:ring-1 focus:ring-primary-container"
                        >
                            {PAGE_SIZE_OPTIONS.map((option) => (
                                <option
                                    key={option}
                                    value={option}
                                    className="bg-surface-container text-on-surface"
                                >
                                    {option}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {totalPages > 1 && (
                    <nav
                        aria-label="Paginação de insumos"
                        className="flex items-center gap-1"
                    >
                        <Button
                            type="button"
                            variant="glass"
                            size="icon"
                            className="w-8 h-8"
                            title="Primeira página"
                            disabled={safeCurrentPage <= 1}
                            onClick={() => handlePageChange(1)}
                        >
                            <ChevronsLeft className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                            type="button"
                            variant="glass"
                            size="icon"
                            className="w-8 h-8"
                            title="Página anterior"
                            disabled={safeCurrentPage <= 1}
                            onClick={() => handlePageChange(safeCurrentPage - 1)}
                        >
                            <ChevronLeft className="w-3.5 h-3.5" />
                        </Button>

                        <div className="flex items-center gap-1 px-1">
                            {visiblePages.map((entry, idx) =>
                                entry === 'ellipsis' ? (
                                    <span
                                        key={`ellipsis-${idx}`}
                                        className="px-1.5 text-on-surface-variant/60 select-none"
                                    >
                                        …
                                    </span>
                                ) : (
                                    <button
                                        key={entry}
                                        type="button"
                                        onClick={() => handlePageChange(entry)}
                                        aria-current={entry === safeCurrentPage ? 'page' : undefined}
                                        className={`min-w-8 h-8 px-2 rounded-lg font-mono text-xs transition-colors ${
                                            entry === safeCurrentPage
                                                ? 'bg-primary-container text-on-primary-container font-medium'
                                                : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                                        }`}
                                    >
                                        {entry}
                                    </button>
                                )
                            )}
                        </div>

                        <Button
                            type="button"
                            variant="glass"
                            size="icon"
                            className="w-8 h-8"
                            title="Próxima página"
                            disabled={safeCurrentPage >= totalPages}
                            onClick={() => handlePageChange(safeCurrentPage + 1)}
                        >
                            <ChevronRight className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                            type="button"
                            variant="glass"
                            size="icon"
                            className="w-8 h-8"
                            title="Última página"
                            disabled={safeCurrentPage >= totalPages}
                            onClick={() => handlePageChange(totalPages)}
                        >
                            <ChevronsRight className="w-3.5 h-3.5" />
                        </Button>
                    </nav>
                )}
            </div>

            {/* Lightbox de Pré-visualização do Insumo */}
            <Dialog open={Boolean(previewItem)} onOpenChange={(open) => !open && setPreviewItem(null)}>
                <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto bg-surface-container-low border-border-subtle text-on-surface">
                    <DialogHeader>
                        <DialogTitle className="font-headline text-base text-on-surface pr-6">
                            {previewItem?.description}
                        </DialogTitle>
                        <DialogDescription className="text-xs text-on-surface-variant">
                            {previewItem?.category}
                        </DialogDescription>
                    </DialogHeader>

                    {previewItem?.thumbnail_url && (
                        <div className="aspect-square w-full max-w-[280px] mx-auto rounded-xl overflow-hidden border border-border-subtle bg-surface-container-lowest">
                            <img
                                src={previewItem.thumbnail_url}
                                alt={previewItem.description}
                                className="w-full h-full object-cover"
                            />
                        </div>
                    )}

                    {previewItem && (() => {
                        const isPreviewCritical =
                            previewItem.minimum_quantity > 0 &&
                            previewItem.current_quantity <= previewItem.minimum_quantity;
                        const totalValue =
                            previewItem.current_quantity * previewItem.average_unit_cost;

                        return (
                            <div className="rounded-xl border border-border-subtle bg-surface-container-lowest overflow-hidden">
                                <table className="w-full text-xs">
                                    <tbody className="divide-y divide-border-subtle/60">
                                        <tr>
                                            <th className="py-2 px-3 text-left font-medium text-on-surface-variant w-44">
                                                Código
                                            </th>
                                            <td className="py-2 px-3 text-right font-mono text-on-surface">
                                                #{previewItem.id}
                                            </td>
                                        </tr>
                                        <tr>
                                            <th className="py-2 px-3 text-left font-medium text-on-surface-variant">
                                                Custódia / estoque
                                            </th>
                                            <td className="py-2 px-3 text-right text-on-surface">
                                                {getLocationLabel(previewItem.location)}
                                            </td>
                                        </tr>
                                        <tr>
                                            <th className="py-2 px-3 text-left font-medium text-on-surface-variant">
                                                Categoria
                                            </th>
                                            <td className="py-2 px-3 text-right text-on-surface">
                                                {previewItem.category}
                                            </td>
                                        </tr>
                                        <tr>
                                            <th className="py-2 px-3 text-left font-medium text-on-surface-variant">
                                                Saldo em estoque
                                            </th>
                                            <td
                                                className={`py-2 px-3 text-right font-mono font-medium tabular-nums ${
                                                    isPreviewCritical
                                                        ? 'text-destructive'
                                                        : 'text-on-surface'
                                                }`}
                                            >
                                                {previewItem.current_quantity.toLocaleString('pt-BR', {
                                                    maximumFractionDigits: 2,
                                                })}{' '}
                                                {previewItem.unit}
                                            </td>
                                        </tr>
                                        <tr>
                                            <th className="py-2 px-3 text-left font-medium text-on-surface-variant">
                                                Estoque mínimo
                                            </th>
                                            <td className="py-2 px-3 text-right font-mono text-on-surface">
                                                {previewItem.minimum_quantity > 0
                                                    ? `${previewItem.minimum_quantity.toLocaleString('pt-BR', {
                                                          maximumFractionDigits: 2,
                                                      })} ${previewItem.unit}`
                                                    : 'Isento (0)'}
                                            </td>
                                        </tr>
                                        <tr>
                                            <th className="py-2 px-3 text-left font-medium text-on-surface-variant">
                                                Custo médio unitário
                                            </th>
                                            <td className="py-2 px-3 text-right font-mono text-on-surface">
                                                R${' '}
                                                {previewItem.average_unit_cost.toLocaleString('pt-BR', {
                                                    minimumFractionDigits: 2,
                                                    maximumFractionDigits: 2,
                                                })}
                                            </td>
                                        </tr>
                                        <tr>
                                            <th className="py-2 px-3 text-left font-medium text-on-surface-variant">
                                                Valor total em estoque
                                            </th>
                                            <td className="py-2 px-3 text-right font-mono font-medium text-on-surface">
                                                R${' '}
                                                {totalValue.toLocaleString('pt-BR', {
                                                    minimumFractionDigits: 2,
                                                    maximumFractionDigits: 2,
                                                })}
                                            </td>
                                        </tr>
                                        <tr>
                                            <th className="py-2 px-3 text-left font-medium text-on-surface-variant">
                                                Situação
                                            </th>
                                            <td className="py-2 px-3 text-right">
                                                {isPreviewCritical ? (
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
                                            </td>
                                        </tr>
                                        {previewItem.notes && previewItem.notes.trim() !== '' && (
                                            <tr>
                                                <th className="py-2 px-3 text-left font-medium text-on-surface-variant align-top">
                                                    Observações
                                                </th>
                                                <td className="py-2 px-3 text-right text-on-surface whitespace-pre-wrap">
                                                    {previewItem.notes}
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        );
                    })()}
                </DialogContent>
            </Dialog>
        </div>
    );
}
