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
    Wrench,
    RotateCcw,
    FileText,
    ShieldAlert,
} from 'lucide-react';

export interface ToolItemData {
    id: number;
    patrimony_code: string;
    name: string;
    category: string;
    serial_number?: string;
    status: 'available' | 'in_field' | 'maintenance';
    notes?: string;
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
}

export function ToolingDataGrid({
    tools,
    onOpenIssueTerm,
    onOpenReturnModal,
    onEditTool,
}: ToolingDataGridProps) {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('todos');
    const [statusFilter, setStatusFilter] = useState<'todos' | 'available' | 'in_field' | 'maintenance'>('todos');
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
        const cats = new Set(tools.map((t) => t.category).filter(Boolean));
        return Array.from(cats).sort();
    }, [tools]);

    const filteredTools = useMemo(() => {
        return tools.filter((tool) => {
            const matchesSearch =
                tool.patrimony_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                tool.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (tool.serial_number && tool.serial_number.toLowerCase().includes(searchTerm.toLowerCase())) ||
                (tool.current_holder_name && tool.current_holder_name.toLowerCase().includes(searchTerm.toLowerCase()));

            const matchesCategory =
                selectedCategory === 'todos' || tool.category === selectedCategory;

            const matchesStatus =
                statusFilter === 'todos' || tool.status === statusFilter;

            return matchesSearch && matchesCategory && matchesStatus;
        });
    }, [tools, searchTerm, selectedCategory, statusFilter]);

    const getStatusPill = (status: ToolItemData['status']) => {
        switch (status) {
            case 'available':
                return <StatusPill status="online" label="Disponível" />;
            case 'in_field':
                return <StatusPill status="progress" label="Em Campo" />;
            case 'maintenance':
                return <StatusPill status="critical" label="Em Manutenção" />;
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
                        placeholder="Buscar por código, nome, serial ou encarregado... (Pressione '/' para buscar)"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-9 bg-surface-container-high border-border-subtle text-on-surface text-sm"
                    />
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                    {/* Filtro por Categoria */}
                    <div className="flex items-center gap-1.5 bg-surface-container-high px-2 py-1 rounded-lg border border-border-subtle">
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
                    <div className="flex items-center gap-1 bg-surface-container-high p-1 rounded-lg border border-border-subtle text-xs">
                        <button
                            type="button"
                            onClick={() => setStatusFilter('todos')}
                            className={`px-2.5 py-1 rounded-md transition-colors ${
                                statusFilter === 'todos'
                                    ? 'bg-primary-container text-surface font-semibold shadow-xs'
                                    : 'text-on-surface-variant hover:text-on-surface'
                            }`}
                        >
                            Todas
                        </button>
                        <button
                            type="button"
                            onClick={() => setStatusFilter('available')}
                            className={`px-2.5 py-1 rounded-md transition-colors ${
                                statusFilter === 'available'
                                    ? 'bg-secondary text-surface font-semibold shadow-xs'
                                    : 'text-on-surface-variant hover:text-on-surface'
                            }`}
                        >
                            Disponíveis
                        </button>
                        <button
                            type="button"
                            onClick={() => setStatusFilter('in_field')}
                            className={`px-2.5 py-1 rounded-md transition-colors ${
                                statusFilter === 'in_field'
                                    ? 'bg-primary-container text-surface font-semibold shadow-xs'
                                    : 'text-on-surface-variant hover:text-on-surface'
                            }`}
                        >
                            Em Campo
                        </button>
                        <button
                            type="button"
                            onClick={() => setStatusFilter('maintenance')}
                            className={`px-2.5 py-1 rounded-md transition-colors ${
                                statusFilter === 'maintenance'
                                    ? 'bg-destructive text-destructive-foreground font-semibold shadow-xs'
                                    : 'text-on-surface-variant hover:text-on-surface'
                            }`}
                        >
                            Manutenção
                        </button>
                    </div>
                </div>
            </div>

            {/* Tabela em Largura Total */}
            <div className="rounded-xl border border-border-subtle bg-surface-container-low overflow-hidden shadow-sm">
                <Table className="w-full">
                    <TableHeader className="bg-surface-container-high/60 border-b border-border-subtle">
                        <TableRow className="hover:bg-transparent border-border-subtle">
                            <TableHead className="w-16 font-label uppercase text-[11px] font-semibold text-on-surface-variant tracking-wider">
                                ID
                            </TableHead>
                            <TableHead className="w-32 font-label uppercase text-[11px] font-semibold text-on-surface-variant tracking-wider">
                                Patrimônio
                            </TableHead>
                            <TableHead className="font-label uppercase text-[11px] font-semibold text-on-surface-variant tracking-wider">
                                Ferramenta / Ativo
                            </TableHead>
                            <TableHead className="w-40 font-label uppercase text-[11px] font-semibold text-on-surface-variant tracking-wider">
                                Categoria
                            </TableHead>
                            <TableHead className="w-36 font-label uppercase text-[11px] font-semibold text-on-surface-variant tracking-wider">
                                Nº de Série
                            </TableHead>
                            <TableHead className="w-36 font-label uppercase text-[11px] font-semibold text-on-surface-variant tracking-wider">
                                Estado
                            </TableHead>
                            <TableHead className="w-48 font-label uppercase text-[11px] font-semibold text-on-surface-variant tracking-wider">
                                Custódia / Termo
                            </TableHead>
                            <TableHead className="w-40 text-right font-label uppercase text-[11px] font-semibold text-on-surface-variant tracking-wider">
                                Ações
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredTools.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={8}
                                    className="h-44 text-center text-on-surface-variant"
                                >
                                    <div className="flex flex-col items-center justify-center gap-2">
                                        <Wrench className="w-8 h-8 text-on-surface-variant/40" />
                                        <p className="text-sm font-medium">Nenhuma ferramenta encontrada</p>
                                        <p className="text-xs text-on-surface-variant/70">
                                            Ajuste os filtros de busca ou cadastre uma nova ferramenta patrimonial.
                                        </p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredTools.map((tool) => (
                                <TableRow
                                    key={tool.id}
                                    className="border-b border-border-subtle/40 hover:bg-surface-container-high/40 transition-colors"
                                >
                                    {/* Coluna ID explícita (contrato CRUD do Design System) */}
                                    <TableCell className="font-mono text-xs text-on-surface-variant/80 font-medium">
                                        #{tool.id}
                                    </TableCell>

                                    {/* Código Patrimonial */}
                                    <TableCell>
                                        <span className="font-mono text-xs font-bold text-primary-container bg-primary-container/10 px-2 py-0.5 rounded-md border border-primary-container/20">
                                            {tool.patrimony_code}
                                        </span>
                                    </TableCell>

                                    {/* Nome da Ferramenta */}
                                    <TableCell>
                                        <div className="space-y-0.5">
                                            <span className="text-sm font-semibold text-on-surface block">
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
                                                    <span className="font-mono text-[10px] text-secondary font-semibold">
                                                        {tool.current_term_number}
                                                    </span>
                                                )}
                                            </div>
                                        ) : tool.status === 'maintenance' ? (
                                            <span className="text-xs text-amber-500/90 font-medium flex items-center gap-1">
                                                <ShieldAlert className="w-3 h-3" />
                                                Reparo Técnico
                                            </span>
                                        ) : (
                                            <span className="text-xs text-on-surface-variant/60">
                                                No Almoxarifado
                                            </span>
                                        )}
                                    </TableCell>

                                    {/* Ações */}
                                    <TableCell className="text-right">
                                        <div className="flex items-center justify-end gap-1.5">
                                            {tool.status === 'available' ? (
                                                <Button
                                                    variant="sunrise"
                                                    size="sm"
                                                    onClick={() => onOpenIssueTerm(tool.id)}
                                                    className="h-7 text-xs px-2.5 gap-1 shadow-none"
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
                                                    className="h-7 text-xs px-2.5 gap-1 bg-surface-container-high border border-border-subtle text-secondary hover:text-on-surface shadow-none"
                                                    title="Registrar devolução no balcão"
                                                >
                                                    <RotateCcw className="w-3 h-3" />
                                                    <span>Devolver</span>
                                                </Button>
                                            ) : null}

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
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
