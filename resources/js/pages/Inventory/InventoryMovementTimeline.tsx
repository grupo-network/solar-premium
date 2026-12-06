import React, { useMemo, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
    ArrowDownLeft,
    ArrowUpRight,
    ArrowLeftRight,
    Package,
    Search,
    Calendar,
    User,
    MapPin,
    Receipt,
    Truck,
    Warehouse,
    Clock,
    RefreshCw,
    FileText,
} from 'lucide-react';
import type { InventoryLocation } from './InventoryDataGrid';

export interface InventoryMovementEvent {
    id: number;
    inventory_item_id: number;
    item_description: string;
    item_category: string;
    item_unit: string;
    item_thumbnail_url?: string | null;
    type: 'entry' | 'exit' | 'transfer_out' | 'transfer_in' | string;
    location: InventoryLocation | string;
    counterparty_location?: InventoryLocation | string | null;
    counterparty_item_id?: number | null;
    quantity: number;
    unit_cost: number;
    total_cost: number;
    destination_type: 'project' | 'internal' | 'external_team' | 'other' | string;
    project_id?: number | null;
    project_code?: string | null;
    project_client_name?: string | null;
    other_destination_notes?: string | null;
    responsible_name?: string | null;
    supplier?: string | null;
    invoice_number?: string | null;
    user_name?: string | null;
    occurred_at: string;
}

interface InventoryMovementTimelineProps {
    movements: InventoryMovementEvent[];
    loading?: boolean;
    compact?: boolean;
    onRefresh?: () => void;
}

function getShortLocationLabel(location?: string | null): string {
    return location === 'external' ? 'Equipe externa' : 'Interno';
}

function formatDayGroupLabel(isoDate: string): string {
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) {
        return 'Data não informada';
    }

    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    const sameDay = (a: Date, b: Date) =>
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate();

    const formatted = date.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    });

    if (sameDay(date, today)) {
        return `Hoje · ${formatted}`;
    }
    if (sameDay(date, yesterday)) {
        return `Ontem · ${formatted}`;
    }

    return date.toLocaleDateString('pt-BR', {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
}

function formatTime(isoDate: string): string {
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) {
        return '--:--';
    }

    return date.toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
    });
}

function getDayKey(isoDate: string): string {
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) {
        return 'unknown';
    }

    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function getDestinationLabel(event: InventoryMovementEvent): string {
    if (event.destination_type === 'project') {
        if (event.project_code && event.project_client_name) {
            return `Obra ${event.project_code} — ${event.project_client_name}`;
        }
        return event.project_code || 'Obra / projeto';
    }

    if (event.destination_type === 'other') {
        return 'Outro destino';
    }

    return 'Uso interno / galpão';
}

function formatCurrency(value: number): string {
    return value.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL',
    });
}

function formatQuantity(qty: number, unit: string): string {
    const formatted = Number.isInteger(qty)
        ? String(qty)
        : qty.toLocaleString('pt-BR', { maximumFractionDigits: 2 });

    return `${formatted} ${unit}`;
}

export function InventoryMovementTimeline({
    movements,
    loading = false,
    compact = false,
    onRefresh,
}: InventoryMovementTimelineProps) {
    const [searchTerm, setSearchTerm] = useState('');
    const [locationFilter, setLocationFilter] = useState<'all' | InventoryLocation>('all');
    const [typeFilter, setTypeFilter] = useState<'all' | 'entry' | 'exit' | 'transfer'>('all');

    // No modo unificado ("Todas as abas"), exibe apenas transfer_out para não duplicar o mesmo evento de transferência
    const scopedByLocation = useMemo(() => {
        if (compact) {
            return movements;
        }

        if (locationFilter === 'all') {
            return movements.filter((ev) => ev.type !== 'transfer_in');
        }

        return movements.filter((ev) => (ev.location || 'internal') === locationFilter);
    }, [movements, compact, locationFilter]);

    const filteredMovements = useMemo(() => {
        const needle = searchTerm.trim().toLowerCase();

        return scopedByLocation.filter((ev) => {
            const isTransfer = ev.type === 'transfer_out' || ev.type === 'transfer_in';
            const matchesType =
                typeFilter === 'all'
                    ? true
                    : typeFilter === 'transfer'
                      ? isTransfer
                      : ev.type === typeFilter;

            const matchesSearch =
                needle === '' ||
                ev.item_description.toLowerCase().includes(needle) ||
                ev.item_category.toLowerCase().includes(needle) ||
                (ev.supplier && ev.supplier.toLowerCase().includes(needle)) ||
                (ev.invoice_number && ev.invoice_number.toLowerCase().includes(needle)) ||
                (ev.project_code && ev.project_code.toLowerCase().includes(needle)) ||
                (ev.project_client_name && ev.project_client_name.toLowerCase().includes(needle)) ||
                (ev.other_destination_notes && ev.other_destination_notes.toLowerCase().includes(needle)) ||
                (ev.responsible_name && ev.responsible_name.toLowerCase().includes(needle)) ||
                (ev.user_name && ev.user_name.toLowerCase().includes(needle));

            return matchesType && matchesSearch;
        });
    }, [scopedByLocation, searchTerm, typeFilter]);

    const groupedByDay = useMemo(() => {
        const groups: Array<{ dayKey: string; label: string; items: InventoryMovementEvent[] }> = [];
        const map = new Map<string, { dayKey: string; label: string; items: InventoryMovementEvent[] }>();

        for (const ev of filteredMovements) {
            const key = getDayKey(ev.occurred_at);
            let group = map.get(key);
            if (!group) {
                group = {
                    dayKey: key,
                    label: formatDayGroupLabel(ev.occurred_at),
                    items: [],
                };
                map.set(key, group);
                groups.push(group);
            }
            group.items.push(ev);
        }

        return groups;
    }, [filteredMovements]);

    const counts = useMemo(
        () => ({
            all: scopedByLocation.length,
            entry: scopedByLocation.filter((m) => m.type === 'entry').length,
            exit: scopedByLocation.filter((m) => m.type === 'exit').length,
            transfer: scopedByLocation.filter((m) => m.type === 'transfer_out' || m.type === 'transfer_in').length,
        }),
        [scopedByLocation],
    );

    const isUnifiedAllView = !compact && locationFilter === 'all';

    return (
        <div className="space-y-4">
            {/* Barra de Filtros */}
            {!compact && (
                <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 bg-surface-container-low p-3 rounded-xl border border-border-subtle/50">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant/60" />
                        <Input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Buscar por insumo, obra, fornecedor, NF ou responsável..."
                            className="pl-9 bg-surface-container-lowest border-border-subtle text-xs text-on-surface"
                        />
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                        {/* Filtro de Custódia / Aba */}
                        <div className="flex items-center gap-1 bg-surface-container-lowest p-1 rounded-lg border border-border-subtle text-xs">
                            <button
                                type="button"
                                onClick={() => setLocationFilter('all')}
                                className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                                    locationFilter === 'all'
                                        ? 'bg-surface-container-high text-on-surface'
                                        : 'text-on-surface-variant hover:text-on-surface'
                                }`}
                            >
                                Todas as listas
                            </button>
                            <button
                                type="button"
                                onClick={() => setLocationFilter('internal')}
                                className={`px-2.5 py-1 rounded-md font-medium transition-colors inline-flex items-center gap-1 cursor-pointer ${
                                    locationFilter === 'internal'
                                        ? 'bg-surface-container-high text-on-surface'
                                        : 'text-on-surface-variant hover:text-on-surface'
                                }`}
                            >
                                <Warehouse className="w-3 h-3" />
                                <span>Interno</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setLocationFilter('external')}
                                className={`px-2.5 py-1 rounded-md font-medium transition-colors inline-flex items-center gap-1 cursor-pointer ${
                                    locationFilter === 'external'
                                        ? 'bg-surface-container-high text-on-surface'
                                        : 'text-on-surface-variant hover:text-on-surface'
                                }`}
                            >
                                <Truck className="w-3 h-3" />
                                <span>Equipe externa</span>
                            </button>
                        </div>

                        {/* Filtro de Tipo */}
                        <div className="flex items-center gap-1 bg-surface-container-lowest p-1 rounded-lg border border-border-subtle text-xs">
                            <button
                                type="button"
                                onClick={() => setTypeFilter('all')}
                                className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                                    typeFilter === 'all'
                                        ? 'bg-surface-container-high text-on-surface'
                                        : 'text-on-surface-variant hover:text-on-surface'
                                }`}
                            >
                                Todos ({counts.all})
                            </button>
                            <button
                                type="button"
                                onClick={() => setTypeFilter('entry')}
                                className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                                    typeFilter === 'entry'
                                        ? 'bg-tertiary/15 text-tertiary'
                                        : 'text-on-surface-variant hover:text-on-surface'
                                }`}
                            >
                                Entradas ({counts.entry})
                            </button>
                            <button
                                type="button"
                                onClick={() => setTypeFilter('exit')}
                                className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                                    typeFilter === 'exit'
                                        ? 'bg-primary-container/15 text-primary-container'
                                        : 'text-on-surface-variant hover:text-on-surface'
                                }`}
                            >
                                Saídas ({counts.exit})
                            </button>
                            <button
                                type="button"
                                onClick={() => setTypeFilter('transfer')}
                                className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                                    typeFilter === 'transfer'
                                        ? 'bg-surface-container-high text-on-surface'
                                        : 'text-on-surface-variant hover:text-on-surface'
                                }`}
                            >
                                Transferências ({counts.transfer})
                            </button>
                        </div>

                        {onRefresh && (
                            <Button
                                type="button"
                                variant="glass"
                                size="icon"
                                className="h-9 w-9"
                                onClick={onRefresh}
                                disabled={loading}
                                title="Atualizar histórico"
                            >
                                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                            </Button>
                        )}
                    </div>
                </div>
            )}

            {/* Estado de Carregamento / Vazio */}
            {loading && movements.length === 0 ? (
                <div className="rounded-xl border border-border-subtle/50 bg-surface-container-low p-10 text-center text-xs text-on-surface-variant">
                    Carregando timeline de movimentações...
                </div>
            ) : groupedByDay.length === 0 ? (
                <div className="rounded-xl border border-border-subtle/50 bg-surface-container-low p-12 text-center">
                    <div className="flex flex-col items-center justify-center gap-2 text-on-surface-variant">
                        <Clock className="w-8 h-8 opacity-40" />
                        <p className="text-sm font-medium text-on-surface">
                            Nenhuma movimentação registrada
                        </p>
                        <p className="text-xs text-on-surface-variant/75 max-w-sm">
                            Registre entradas, saídas ou transferências entre estoques para visualizar a linha do tempo cronológica.
                        </p>
                    </div>
                </div>
            ) : (
                <div className="space-y-6">
                    {groupedByDay.map((group) => (
                        <div key={group.dayKey} className="space-y-3">
                            {/* Marcador de Data */}
                            <div className="flex items-center gap-2">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-surface-container-high border border-border-subtle/60 text-xs font-medium text-on-surface-variant">
                                    <Calendar className="w-3.5 h-3.5 text-on-surface-variant" />
                                    {group.label}
                                </span>
                                <div className="flex-1 h-px bg-border-subtle/40" />
                            </div>

                            {/* Linha Vertical da Timeline */}
                            <ol className="relative ml-4 border-l-2 border-border-subtle/60 space-y-4 pl-6">
                                {group.items.map((event) => {
                                    const isEntry = event.type === 'entry';
                                    const isTransferOut = event.type === 'transfer_out';
                                    const isTransferIn = event.type === 'transfer_in';
                                    const isTransfer = isTransferOut || isTransferIn;

                                    const fromLoc = isTransferIn
                                        ? event.counterparty_location || 'internal'
                                        : event.location || 'internal';
                                    const toLoc = isTransferIn
                                        ? event.location || 'external'
                                        : event.counterparty_location || 'external';

                                    const nodeStyle = isTransfer
                                        ? 'bg-surface-container-high border-border-glass text-on-surface'
                                        : isEntry
                                          ? 'bg-tertiary/15 border-tertiary text-tertiary'
                                          : 'bg-primary-container/15 border-primary-container text-primary-container';

                                    const badgeStyle = isTransfer
                                        ? 'bg-surface-container-high text-on-surface border-border-glass'
                                        : isEntry
                                          ? 'bg-tertiary/10 text-tertiary border-tertiary/25'
                                          : 'bg-primary-container/10 text-primary-container border-primary-container/30';

                                    const badgeLabel = isTransfer
                                        ? isUnifiedAllView
                                            ? `Transferência · ${getShortLocationLabel(fromLoc)} → ${getShortLocationLabel(toLoc)}`
                                            : isTransferOut
                                              ? `Enviado para ${getShortLocationLabel(toLoc)}`
                                              : `Recebido de ${getShortLocationLabel(fromLoc)}`
                                        : isEntry
                                          ? 'Entrada de estoque'
                                          : 'Saída de estoque';

                                    const qtyPrefix = isTransfer
                                        ? isUnifiedAllView
                                            ? ''
                                            : isTransferOut
                                              ? '-'
                                              : '+'
                                        : isEntry
                                          ? '+'
                                          : '-';

                                    const qtyTone = isTransfer
                                        ? isUnifiedAllView
                                            ? 'text-on-surface'
                                            : isTransferIn
                                              ? 'text-tertiary'
                                              : 'text-primary-container'
                                        : isEntry
                                          ? 'text-tertiary'
                                          : 'text-primary-container';

                                    return (
                                        <li key={event.id} className="relative">
                                            {/* Nó Circular na Linha Vertical */}
                                            <span
                                                className={`absolute -left-[35px] top-3 size-7 rounded-full border-2 flex items-center justify-center bg-surface ${nodeStyle}`}
                                            >
                                                {isTransfer ? (
                                                    <ArrowLeftRight className="w-3.5 h-3.5" />
                                                ) : isEntry ? (
                                                    <ArrowDownLeft className="w-3.5 h-3.5" />
                                                ) : (
                                                    <ArrowUpRight className="w-3.5 h-3.5" />
                                                )}
                                            </span>

                                            {/* Card do Evento */}
                                            <div className="rounded-xl border border-border-subtle/60 bg-surface-container-low hover:border-border-subtle transition-colors p-3.5 space-y-2.5">
                                                <div className="flex flex-wrap items-start justify-between gap-2">
                                                    <div className="flex items-start gap-3 min-w-0">
                                                        {!compact && (
                                                            <div className="size-10 rounded-lg overflow-hidden border border-border-subtle/70 bg-surface-container-lowest shrink-0 flex items-center justify-center">
                                                                {event.item_thumbnail_url ? (
                                                                    <img
                                                                        src={event.item_thumbnail_url}
                                                                        alt={event.item_description}
                                                                        loading="lazy"
                                                                        className="w-full h-full object-cover"
                                                                    />
                                                                ) : (
                                                                    <Package className="w-4 h-4 text-on-surface-variant/40" />
                                                                )}
                                                            </div>
                                                        )}

                                                        <div className="min-w-0 space-y-1">
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                <span
                                                                    className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-medium ${badgeStyle}`}
                                                                >
                                                                    {badgeLabel}
                                                                </span>

                                                                {!isTransfer && !compact && (
                                                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-surface-container-highest/40 border border-border-subtle/50 text-[11px] text-on-surface-variant">
                                                                        {event.location === 'external' ? (
                                                                            <Truck className="w-3 h-3" />
                                                                        ) : (
                                                                            <Warehouse className="w-3 h-3" />
                                                                        )}
                                                                        {getShortLocationLabel(event.location)}
                                                                    </span>
                                                                )}

                                                                <span
                                                                    className={`font-mono text-xs font-semibold tabular-nums ${qtyTone}`}
                                                                >
                                                                    {qtyPrefix}
                                                                    {formatQuantity(event.quantity, event.item_unit)}
                                                                </span>

                                                                {event.total_cost > 0 && (
                                                                    <span className="font-mono text-[11px] text-on-surface-variant bg-surface-container-highest/50 px-2 py-0.5 rounded-md border border-border-subtle/40 tabular-nums">
                                                                        {formatCurrency(event.total_cost)}
                                                                        {event.unit_cost > 0
                                                                            ? ` (${formatCurrency(event.unit_cost)}/${event.item_unit})`
                                                                            : ''}
                                                                    </span>
                                                                )}
                                                            </div>

                                                            {!compact && (
                                                                <p className="text-sm font-medium text-on-surface truncate">
                                                                    {event.item_description}
                                                                    <span className="ml-2 text-[11px] font-normal text-on-surface-variant">
                                                                        · {event.item_category}
                                                                    </span>
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <span className="font-mono text-[11px] text-on-surface-variant flex items-center gap-1 shrink-0 tabular-nums">
                                                        <Clock className="w-3 h-3 opacity-60" />
                                                        {formatTime(event.occurred_at)}
                                                    </span>
                                                </div>

                                                {/* Metadados da Movimentação */}
                                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-on-surface-variant">
                                                    {isTransfer ? (
                                                        <>
                                                            <span className="inline-flex items-center gap-1.5">
                                                                <ArrowLeftRight className="w-3.5 h-3.5 text-on-surface-variant/70" />
                                                                <span>
                                                                    <strong className="font-medium text-on-surface">
                                                                        {getShortLocationLabel(fromLoc)}
                                                                    </strong>{' '}
                                                                    →{' '}
                                                                    <strong className="font-medium text-on-surface">
                                                                        {getShortLocationLabel(toLoc)}
                                                                    </strong>
                                                                </span>
                                                            </span>
                                                            {event.responsible_name && (
                                                                <span className="inline-flex items-center gap-1.5">
                                                                    <User className="w-3.5 h-3.5 text-on-surface-variant/70" />
                                                                    <span>
                                                                        Responsável:{' '}
                                                                        <strong className="font-medium text-on-surface">
                                                                            {event.responsible_name}
                                                                        </strong>
                                                                    </span>
                                                                </span>
                                                            )}
                                                        </>
                                                    ) : isEntry ? (
                                                        <>
                                                            {event.supplier && (
                                                                <span className="inline-flex items-center gap-1.5">
                                                                    <Truck className="w-3.5 h-3.5 text-on-surface-variant/70" />
                                                                    <span>
                                                                        Fornecedor:{' '}
                                                                        <strong className="font-medium text-on-surface">
                                                                            {event.supplier}
                                                                        </strong>
                                                                    </span>
                                                                </span>
                                                            )}
                                                            {event.invoice_number && (
                                                                <span className="inline-flex items-center gap-1.5 font-mono text-[11px]">
                                                                    <Receipt className="w-3.5 h-3.5 text-on-surface-variant/70" />
                                                                    NF: {event.invoice_number}
                                                                </span>
                                                            )}
                                                        </>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1.5">
                                                            <MapPin className="w-3.5 h-3.5 text-on-surface-variant/70" />
                                                            <strong className="font-medium text-on-surface">
                                                                {getDestinationLabel(event)}
                                                            </strong>
                                                        </span>
                                                    )}

                                                    {event.user_name && (
                                                        <span className="inline-flex items-center gap-1 text-[11px] text-on-surface-variant/80">
                                                            <User className="w-3 h-3 opacity-70" />
                                                            {event.user_name}
                                                        </span>
                                                    )}
                                                </div>

                                                {/* Justificativa / Observação */}
                                                {event.other_destination_notes && (
                                                    <div className="p-2.5 rounded-lg bg-surface-container-lowest border border-border-subtle/60 text-xs text-on-surface-variant flex items-start gap-2">
                                                        <FileText className="w-3.5 h-3.5 shrink-0 mt-0.5 text-on-surface-variant" />
                                                        <span>
                                                            <strong className="font-medium text-on-surface">
                                                                {isTransfer ? 'Observação:' : 'Justificativa:'}
                                                            </strong>{' '}
                                                            {event.other_destination_notes}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                        </li>
                                    );
                                })}
                            </ol>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
