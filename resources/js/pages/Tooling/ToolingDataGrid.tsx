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
import {
    Search,
    Filter,
    Edit2,
    Wrench,
    RotateCcw,
    FileText,
    ShieldAlert,
    ZoomIn,
    History,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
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

export interface ToolItemData {
    id: number;
    name: string;
    category: string;
    serial_number?: string;
    status: 'available' | 'in_field' | 'maintenance';
    notes?: string;
    thumbnail_url?: string | null;
    thumbnail_source_url?: string | null;
    current_responsibility_term_id?: number | null;
    current_term_number?: string | null;
    current_holder_name?: string | null;
    created_at?: string;
}

interface ToolingDataGridProps {
    tools: ToolItemData[];
    onOpenIssueTerm: (toolId: number) => void;
    onOpenReturnModal: (tool: ToolItemData) => void;
    onEditTool: (tool: ToolItemData) => void;
    onViewHistory: (tool: ToolItemData) => void;
}

export function ToolingDataGrid({
    tools,
    onOpenIssueTerm,
    onOpenReturnModal,
    onEditTool,
    onViewHistory,
}: ToolingDataGridProps) {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('todos');
    const [statusFilter, setStatusFilter] = useState<'todos' | 'available' | 'in_field' | 'maintenance'>('todos');
    const [pageSize, setPageSize] = useState<number>(25);
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [previewTool, setPreviewTool] = useState<ToolItemData | null>(null);
    const [brokenImageIds, setBrokenImageIds] = useState<Record<number, boolean>>({});
    const searchInputRef = useRef<HTMLInputElement>(null);
    const tableTopRef = useRef<HTMLDivElement>(null);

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

    useEffect(() => {
        setBrokenImageIds({});
    }, [tools]);

    const categories = useMemo(() => {
        const cats = new Set(tools.map((t) => t.category).filter(Boolean));
        return Array.from(cats).sort();
    }, [tools]);

    const filteredTools = useMemo(() => {
        const normalizedSearch = searchTerm.trim().toLowerCase();

        return tools.filter((tool) => {
            const matchesSearch =
                normalizedSearch === '' ||
                tool.name.toLowerCase().includes(normalizedSearch) ||
                tool.category.toLowerCase().includes(normalizedSearch) ||
                (tool.serial_number && tool.serial_number.toLowerCase().includes(normalizedSearch)) ||
                (tool.current_holder_name && tool.current_holder_name.toLowerCase().includes(normalizedSearch));

            const matchesCategory =
                selectedCategory === 'todos' || tool.category === selectedCategory;

            const matchesStatus =
                statusFilter === 'todos' || tool.status === statusFilter;

            return matchesSearch && matchesCategory && matchesStatus;
        });
    }, [tools, searchTerm, selectedCategory, statusFilter]);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, selectedCategory, statusFilter, pageSize]);

    const totalFiltered = filteredTools.length;
    const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));
    const safeCurrentPage = Math.min(currentPage, totalPages);
    const startIndex = (safeCurrentPage - 1) * pageSize;
    const endIndex = Math.min(startIndex + pageSize, totalFiltered);

    const paginatedTools = useMemo(
        () => filteredTools.slice(startIndex, startIndex + pageSize),
        [filteredTools, startIndex, pageSize]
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

    const getStatusPill = (status: ToolItemData['status']) => {
        switch (status) {
            case 'available':
                return <StatusPill status="online" label="Disponível" />;
            case 'in_field':
                return <StatusPill status="progress" label="Em campo" />;
            case 'maintenance':
                return <StatusPill status="critical" label="Em manutenção" />;
            default:
                return <StatusPill status="neutral" label={status} />;
        }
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
                        placeholder="Buscar ferramenta"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-9 bg-surface-container-lowest border-border-subtle text-on-surface text-xs"
                    />
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                    {/* Filtro por Categoria */}
                    <div className="flex items-center gap-1.5 bg-surface-container-lowest px-2.5 h-9 rounded-lg border border-border-subtle">
                        <Filter className="w-3.5 h-3.5 text-on-surface-variant" />
                        <select
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                            aria-label="Filtrar ferramentas por categoria"
                            className="bg-transparent text-xs text-on-surface focus:outline-none cursor-pointer"
                        >
                            <option value="todos" className="bg-surface-container-high text-on-surface">
                                Todas as Categorias
                            </option>
                            {categories.map((cat) => (
                                <option key={cat} value={cat} className="bg-surface-container-high text-on-surface">
                                    {cat}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Filtro por Status Operacional */}
                    <div className="flex items-center gap-1 bg-surface-container-lowest p-1 rounded-lg border border-border-subtle text-xs">
                        <button
                            type="button"
                            onClick={() => setStatusFilter('todos')}
                            className={`px-3 py-1 rounded-md transition-colors ${
                                statusFilter === 'todos'
                                    ? 'bg-surface-container-high text-on-surface font-medium'
                                    : 'text-on-surface-variant hover:text-on-surface'
                            }`}
                        >
                            Todas
                        </button>
                        <button
                            type="button"
                            onClick={() => setStatusFilter('available')}
                            className={`px-3 py-1 rounded-md transition-colors ${
                                statusFilter === 'available'
                                    ? 'bg-surface-container-high text-on-surface font-medium'
                                    : 'text-on-surface-variant hover:text-on-surface'
                            }`}
                        >
                            Disponíveis
                        </button>
                        <button
                            type="button"
                            onClick={() => setStatusFilter('in_field')}
                            className={`px-3 py-1 rounded-md transition-colors ${
                                statusFilter === 'in_field'
                                    ? 'bg-surface-container-high text-on-surface font-medium'
                                    : 'text-on-surface-variant hover:text-on-surface'
                            }`}
                        >
                            Em campo
                        </button>
                        <button
                            type="button"
                            onClick={() => setStatusFilter('maintenance')}
                            className={`px-3 py-1 rounded-md transition-colors ${
                                statusFilter === 'maintenance'
                                    ? 'bg-destructive/20 text-destructive font-medium'
                                    : 'text-on-surface-variant hover:text-on-surface'
                            }`}
                        >
                            Manutenção
                        </button>
                    </div>
                </div>
            </div>

            {/* Tabela em Largura Total */}
            <div
                ref={tableTopRef}
                tabIndex={0}
                role="region"
                aria-label="Catálogo de ferramentas"
                className="rounded-xl border border-border-subtle/50 bg-surface-container-low overflow-x-auto shadow-xs"
            >
                <Table className="w-full">
                    <TableHeader className="bg-surface-container-lowest/80 border-b border-border-subtle/50">
                        <TableRow className="hover:bg-transparent border-border-subtle/50">
                            <TableHead className="w-16 text-center text-xs font-medium text-on-surface-variant">
                                Foto
                            </TableHead>
                            <TableHead className="text-xs font-medium text-on-surface-variant">
                                Ferramenta / ativo
                            </TableHead>
                            <TableHead className="w-40 text-xs font-medium text-on-surface-variant">
                                Categoria
                            </TableHead>
                            <TableHead className="w-36 text-xs font-medium text-on-surface-variant">
                                Nº de série
                            </TableHead>
                            <TableHead className="w-36 text-xs font-medium text-on-surface-variant">
                                Estado
                            </TableHead>
                            <TableHead className="w-48 text-xs font-medium text-on-surface-variant">
                                Custódia / termo
                            </TableHead>
                            <TableHead className="w-44 text-right text-xs font-medium text-on-surface-variant pr-4">
                                Ações
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredTools.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={7}
                                    className="h-44 text-center text-on-surface-variant"
                                >
                                    <div className="flex flex-col items-center justify-center gap-2">
                                        <Wrench className="w-8 h-8 text-on-surface-variant/40" />
                                        <p className="text-sm font-medium">Nenhuma ferramenta encontrada</p>
                                        <p className="text-xs text-on-surface-variant/70">
                                            Ajuste os filtros de busca ou cadastre uma nova ferramenta.
                                        </p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            paginatedTools.map((tool) => {
                                const hasThumbnail = Boolean(tool.thumbnail_url) && !brokenImageIds[tool.id];

                                return (
                                    <TableRow
                                        key={tool.id}
                                        className="border-b border-border-subtle/40 hover:bg-surface-container-high/40 transition-colors"
                                    >
                                        {/* Foto / Thumbnail */}
                                        <TableCell className="py-2 text-center">
                                            <div className="flex items-center justify-center">
                                                {hasThumbnail && tool.thumbnail_url ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => setPreviewTool(tool)}
                                                        title={`Ampliar foto: ${tool.name}`}
                                                        className="relative size-10 rounded-lg overflow-hidden border border-border-subtle/70 bg-surface-container-lowest hover:border-primary-container transition group/thumb focus:outline-none focus:ring-2 focus:ring-primary-container/60"
                                                    >
                                                        <img
                                                            src={tool.thumbnail_url}
                                                            alt={tool.name}
                                                            loading="lazy"
                                                            onError={() =>
                                                                setBrokenImageIds((prev) => ({
                                                                    ...prev,
                                                                    [tool.id]: true,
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
                                                        title="Sem foto cadastrada"
                                                        className="size-10 rounded-lg bg-surface-container-highest/30 border border-dashed border-border-subtle/60 flex items-center justify-center text-on-surface-variant/40"
                                                    >
                                                        <Wrench className="w-4 h-4" />
                                                    </div>
                                                )}
                                            </div>
                                        </TableCell>

                                        {/* Nome da Ferramenta */}
                                        <TableCell>
                                            <div className="space-y-0.5">
                                                <span className="text-sm font-medium text-on-surface block">
                                                    {tool.name}
                                                </span>
                                                {tool.notes && (
                                                    <span className="text-[11px] text-on-surface-variant/80 line-clamp-1">
                                                        {tool.notes}
                                                    </span>
                                                )}
                                            </div>
                                        </TableCell>

                                        {/* Categoria */}
                                        <TableCell className="text-xs text-on-surface-variant">
                                            {tool.category}
                                        </TableCell>

                                        {/* Nº de Série */}
                                        <TableCell className="font-mono text-xs text-on-surface-variant">
                                            {tool.serial_number || '—'}
                                        </TableCell>

                                        {/* Status Operacional */}
                                        <TableCell>
                                            {getStatusPill(tool.status)}
                                        </TableCell>

                                        {/* Custódia / Termo */}
                                        <TableCell>
                                            {tool.status === 'in_field' ? (
                                                <div className="space-y-0.5 text-xs">
                                                    <div className="font-medium text-on-surface">
                                                        {tool.current_holder_name || 'Encarregado'}
                                                    </div>
                                                    {tool.current_term_number && (
                                                        <span className="font-mono text-[11px] text-secondary font-medium">
                                                            {tool.current_term_number}
                                                        </span>
                                                    )}
                                                </div>
                                            ) : tool.status === 'maintenance' ? (
                                                <span className="text-xs text-warning font-medium flex items-center gap-1">
                                                    <ShieldAlert className="w-3 h-3" />
                                                    Reparo técnico
                                                </span>
                                            ) : (
                                                <span className="text-xs text-on-surface-variant/60">
                                                    No almoxarifado
                                                </span>
                                            )}
                                        </TableCell>

                                        {/* Ações */}
                                        <TableCell className="text-right pr-4">
                                            <div className="flex items-center justify-end gap-1.5">
                                                {tool.status === 'available' ? (
                                                    <Button
                                                        variant="sunrise"
                                                        size="sm"
                                                        onClick={() => onOpenIssueTerm(tool.id)}
                                                        className="h-7 text-xs px-3 gap-1 shadow-none"
                                                        title="Emitir termo de retirada"
                                                    >
                                                        <FileText className="w-3 h-3" />
                                                        <span>Retirar</span>
                                                    </Button>
                                                ) : tool.status === 'in_field' ? (
                                                    <Button
                                                        variant="secondary"
                                                        size="sm"
                                                        onClick={() => onOpenReturnModal(tool)}
                                                        className="h-7 text-xs px-3 gap-1 bg-surface-container-high border border-border-subtle text-secondary hover:text-on-surface shadow-none"
                                                        title="Registrar devolução no balcão"
                                                    >
                                                        <RotateCcw className="w-3 h-3" />
                                                        <span>Devolver</span>
                                                    </Button>
                                                ) : null}

                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => onViewHistory(tool)}
                                                    className="h-7 w-7 p-0 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high"
                                                    title="Histórico de movimentações"
                                                >
                                                    <History className="w-3.5 h-3.5" />
                                                </Button>

                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => onEditTool(tool)}
                                                    className="h-7 w-7 p-0 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high"
                                                    title="Editar ferramenta"
                                                >
                                                    <Edit2 className="w-3.5 h-3.5" />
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
                            <>Mostrando <strong className="font-mono text-on-surface">0</strong> ferramentas</>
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
                                ferramentas
                            </>
                        )}
                    </span>

                    <div className="flex items-center gap-2">
                        <label
                            htmlFor="tooling-page-size"
                            className="text-on-surface-variant whitespace-nowrap"
                        >
                            Itens por página:
                        </label>
                        <select
                            id="tooling-page-size"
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
                        aria-label="Paginação de ferramentas"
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
                                                ? 'bg-primary-container text-on-primary-container font-semibold shadow-xs'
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

            {/* Lightbox de Pré-visualização da Ferramenta com Tabela Resumo */}
            <Dialog open={Boolean(previewTool)} onOpenChange={(open) => !open && setPreviewTool(null)}>
                <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto bg-surface-container-low border-border-subtle text-on-surface">
                    <DialogHeader>
                        <DialogTitle className="font-headline text-base text-on-surface pr-6">
                            {previewTool?.name}
                        </DialogTitle>
                        <DialogDescription className="text-xs text-on-surface-variant">
                            {previewTool?.category}
                        </DialogDescription>
                    </DialogHeader>

                    {previewTool?.thumbnail_url && (
                        <div className="aspect-square w-full max-w-[280px] mx-auto rounded-xl overflow-hidden border border-border-subtle bg-surface-container-lowest">
                            <img
                                src={previewTool.thumbnail_url}
                                alt={previewTool.name}
                                className="w-full h-full object-cover"
                            />
                        </div>
                    )}

                    {previewTool && (
                        <div className="rounded-xl border border-border-subtle bg-surface-container-lowest overflow-hidden">
                            <table className="w-full text-xs">
                                <tbody className="divide-y divide-border-subtle/60">
                                    <tr>
                                        <th className="py-2 px-3 text-left font-medium text-on-surface-variant w-40">
                                            Código
                                        </th>
                                        <td className="py-2 px-3 text-right font-mono text-on-surface">
                                            #{previewTool.id}
                                        </td>
                                    </tr>
                                    <tr>
                                        <th className="py-2 px-3 text-left font-medium text-on-surface-variant">
                                            Categoria
                                        </th>
                                        <td className="py-2 px-3 text-right text-on-surface">
                                            {previewTool.category}
                                        </td>
                                    </tr>
                                    <tr>
                                        <th className="py-2 px-3 text-left font-medium text-on-surface-variant">
                                            Nº de série
                                        </th>
                                        <td className="py-2 px-3 text-right font-mono text-on-surface">
                                            {previewTool.serial_number || '—'}
                                        </td>
                                    </tr>
                                    <tr>
                                        <th className="py-2 px-3 text-left font-medium text-on-surface-variant">
                                            Situação
                                        </th>
                                        <td className="py-2 px-3 text-right">
                                            {getStatusPill(previewTool.status)}
                                        </td>
                                    </tr>
                                    {previewTool.status === 'in_field' && (
                                        <tr>
                                            <th className="py-2 px-3 text-left font-medium text-on-surface-variant">
                                                Custódia atual
                                            </th>
                                            <td className="py-2 px-3 text-right text-on-surface">
                                                {previewTool.current_holder_name || 'Encarregado'}
                                                {previewTool.current_term_number
                                                    ? ` (${previewTool.current_term_number})`
                                                    : ''}
                                            </td>
                                        </tr>
                                    )}
                                    {previewTool.notes && previewTool.notes.trim() !== '' && (
                                        <tr>
                                            <th className="py-2 px-3 text-left font-medium text-on-surface-variant align-top">
                                                Observações
                                            </th>
                                            <td className="py-2 px-3 text-right text-on-surface whitespace-pre-wrap">
                                                {previewTool.notes}
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
