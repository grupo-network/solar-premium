import React, { useMemo, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
    ArrowUpRight,
    CheckCircle2,
    AlertTriangle,
    Wrench,
    Search,
    Calendar,
    User,
    MapPin,
    FileText,
    Clock,
    RefreshCw,
    ExternalLink,
} from 'lucide-react';

export interface ToolMovementEvent {
    id: string;
    event_type: 'checkout' | 'return_intact' | 'return_damaged';
    occurred_at: string;
    tool_id: number;
    tool_name: string;
    tool_category: string;
    tool_serial_number?: string | null;
    tool_thumbnail_url?: string | null;
    term_id: number;
    term_number: string;
    requester_name: string;
    requester_document?: string | null;
    issuer_name?: string | null;
    destination_type: 'project' | 'internal' | 'other' | string;
    project_code?: string | null;
    project_client_name?: string | null;
    destination_notes?: string | null;
    expected_return_at?: string | null;
    damage_notes?: string | null;
}

interface ToolingMovementTimelineProps {
    movements: ToolMovementEvent[];
    loading?: boolean;
    compact?: boolean;
    onRefresh?: () => void;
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

function formatDateOnly(isoDate: string): string {
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) {
        return isoDate;
    }

    return date.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    });
}

function getDayKey(isoDate: string): string {
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) {
        return 'unknown';
    }

    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function getDestinationLabel(event: ToolMovementEvent): string {
    if (event.destination_type === 'project') {
        if (event.project_code && event.project_client_name) {
            return `Obra ${event.project_code} — ${event.project_client_name}`;
        }
        return event.project_code || 'Obra / projeto';
    }

    if (event.destination_type === 'other') {
        return event.destination_notes ? `Outro: ${event.destination_notes}` : 'Outro destino';
    }

    return 'Uso interno / galpão';
}

export function ToolingMovementTimeline({
    movements,
    loading = false,
    compact = false,
    onRefresh,
}: ToolingMovementTimelineProps) {
    const [searchTerm, setSearchTerm] = useState('');
    const [typeFilter, setTypeFilter] = useState<'all' | 'checkout' | 'return_intact' | 'return_damaged'>('all');

    const filteredMovements = useMemo(() => {
        const needle = searchTerm.trim().toLowerCase();

        return movements.filter((ev) => {
            const matchesType = typeFilter === 'all' || ev.event_type === typeFilter;
            const matchesSearch =
                needle === '' ||
                ev.tool_name.toLowerCase().includes(needle) ||
                ev.tool_category.toLowerCase().includes(needle) ||
                (ev.tool_serial_number && ev.tool_serial_number.toLowerCase().includes(needle)) ||
                ev.term_number.toLowerCase().includes(needle) ||
                ev.requester_name.toLowerCase().includes(needle) ||
                (ev.project_code && ev.project_code.toLowerCase().includes(needle)) ||
                (ev.project_client_name && ev.project_client_name.toLowerCase().includes(needle)) ||
                (ev.damage_notes && ev.damage_notes.toLowerCase().includes(needle));

            return matchesType && matchesSearch;
        });
    }, [movements, searchTerm, typeFilter]);

    const groupedByDay = useMemo(() => {
        const groups: Array<{ dayKey: string; label: string; items: ToolMovementEvent[] }> = [];
        const map = new Map<string, { dayKey: string; label: string; items: ToolMovementEvent[] }>();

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
            all: movements.length,
            checkout: movements.filter((m) => m.event_type === 'checkout').length,
            return_intact: movements.filter((m) => m.event_type === 'return_intact').length,
            return_damaged: movements.filter((m) => m.event_type === 'return_damaged').length,
        }),
        [movements]
    );

    return (
        <div className="space-y-4">
            {/* Barra de Filtros da Timeline */}
            {!compact && (
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-surface-container-low p-3 rounded-xl border border-border-subtle/50">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant/60" />
                        <Input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Buscar por ferramenta, termo, responsável ou obra..."
                            className="pl-9 bg-surface-container-lowest border-border-subtle text-xs text-on-surface"
                        />
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                        <div className="flex items-center gap-1 bg-surface-container-lowest p-1 rounded-lg border border-border-subtle text-xs">
                            <button
                                type="button"
                                onClick={() => setTypeFilter('all')}
                                className={`px-3 py-1 rounded-md font-medium transition-colors ${
                                    typeFilter === 'all'
                                        ? 'bg-surface-container-high text-on-surface'
                                        : 'text-on-surface-variant hover:text-on-surface'
                                }`}
                            >
                                Todos ({counts.all})
                            </button>
                            <button
                                type="button"
                                onClick={() => setTypeFilter('checkout')}
                                className={`px-3 py-1 rounded-md font-medium transition-colors ${
                                    typeFilter === 'checkout'
                                        ? 'bg-primary-container/15 text-primary-container'
                                        : 'text-on-surface-variant hover:text-on-surface'
                                }`}
                            >
                                Retiradas ({counts.checkout})
                            </button>
                            <button
                                type="button"
                                onClick={() => setTypeFilter('return_intact')}
                                className={`px-3 py-1 rounded-md font-medium transition-colors ${
                                    typeFilter === 'return_intact'
                                        ? 'bg-tertiary/15 text-tertiary'
                                        : 'text-on-surface-variant hover:text-on-surface'
                                }`}
                            >
                                Devolvidas ({counts.return_intact})
                            </button>
                            <button
                                type="button"
                                onClick={() => setTypeFilter('return_damaged')}
                                className={`px-3 py-1 rounded-md font-medium transition-colors ${
                                    typeFilter === 'return_damaged'
                                        ? 'bg-destructive/15 text-destructive'
                                        : 'text-on-surface-variant hover:text-on-surface'
                                }`}
                            >
                                Avarias ({counts.return_damaged})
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
                            Emita um Termo de Retirada ou registre uma devolução para acompanhar a linha do tempo completa.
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
                                    const isCheckout = event.event_type === 'checkout';
                                    const isDamaged = event.event_type === 'return_damaged';

                                    const nodeStyle = isCheckout
                                        ? 'bg-primary-container/15 border-primary-container text-primary-container'
                                        : isDamaged
                                        ? 'bg-destructive/15 border-destructive text-destructive'
                                        : 'bg-tertiary/15 border-tertiary text-tertiary';

                                    const badgeStyle = isCheckout
                                        ? 'bg-primary-container/10 text-primary-container border-primary-container/30'
                                        : isDamaged
                                        ? 'bg-destructive/10 text-destructive border-destructive/30'
                                        : 'bg-tertiary/10 text-tertiary border-tertiary/25';

                                    const eventTitle = isCheckout
                                        ? 'Retirada em campo'
                                        : isDamaged
                                        ? 'Devolução com avaria → manutenção'
                                        : 'Devolução íntegra ao almoxarifado';

                                    return (
                                        <li key={event.id} className="relative">
                                            {/* Nó Circular na Linha Vertical */}
                                            <span
                                                className={`absolute -left-[35px] top-3 size-7 rounded-full border-2 flex items-center justify-center bg-surface ${nodeStyle}`}
                                            >
                                                {isCheckout ? (
                                                    <ArrowUpRight className="w-3.5 h-3.5" />
                                                ) : isDamaged ? (
                                                    <AlertTriangle className="w-3.5 h-3.5" />
                                                ) : (
                                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                                )}
                                            </span>

                                            {/* Card do Evento */}
                                            <div className="rounded-xl border border-border-subtle/60 bg-surface-container-low hover:border-border-subtle transition-colors p-3.5 space-y-2.5">
                                                <div className="flex flex-wrap items-start justify-between gap-2">
                                                    <div className="flex items-start gap-3 min-w-0">
                                                        {!compact && (
                                                            <div className="size-10 rounded-lg overflow-hidden border border-border-subtle/70 bg-surface-container-lowest shrink-0 flex items-center justify-center">
                                                                {event.tool_thumbnail_url ? (
                                                                    <img
                                                                        src={event.tool_thumbnail_url}
                                                                        alt={event.tool_name}
                                                                        loading="lazy"
                                                                        className="w-full h-full object-cover"
                                                                    />
                                                                ) : (
                                                                    <Wrench className="w-4 h-4 text-on-surface-variant/40" />
                                                                )}
                                                            </div>
                                                        )}

                                                        <div className="min-w-0 space-y-1">
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                <span
                                                                    className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-medium ${badgeStyle}`}
                                                                >
                                                                    {eventTitle}
                                                                </span>
                                                                <a
                                                                    href={`/api/tools/terms/${event.term_id}/pdf`}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    title="Abrir PDF do Termo de Responsabilidade"
                                                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-surface-container-highest/60 border border-border-subtle/60 font-mono text-[11px] text-secondary hover:text-on-surface transition-colors"
                                                                >
                                                                    <FileText className="w-3 h-3" />
                                                                    {event.term_number}
                                                                    <ExternalLink className="w-2.5 h-2.5 opacity-70" />
                                                                </a>
                                                            </div>

                                                            {!compact && (
                                                                <p className="text-sm font-medium text-on-surface truncate">
                                                                    {event.tool_name}
                                                                    {event.tool_serial_number && (
                                                                        <span className="ml-2 font-mono text-[11px] font-normal text-on-surface-variant">
                                                                            SN: {event.tool_serial_number}
                                                                        </span>
                                                                    )}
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
                                                    <span className="inline-flex items-center gap-1.5">
                                                        <User className="w-3.5 h-3.5 text-on-surface-variant/70" />
                                                        <strong className="font-medium text-on-surface">
                                                            {event.requester_name}
                                                        </strong>
                                                        {event.requester_document && (
                                                            <span className="font-mono text-[11px] opacity-75">
                                                                ({event.requester_document})
                                                            </span>
                                                        )}
                                                    </span>

                                                    <span className="inline-flex items-center gap-1.5">
                                                        <MapPin className="w-3.5 h-3.5 text-on-surface-variant/70" />
                                                        <span>{getDestinationLabel(event)}</span>
                                                    </span>

                                                    {isCheckout && event.expected_return_at && (
                                                        <span className="inline-flex items-center gap-1 text-[11px] text-warning">
                                                            Prev. devolução: {formatDateOnly(event.expected_return_at)}
                                                        </span>
                                                    )}

                                                    {event.issuer_name && (
                                                        <span className="text-[11px] text-on-surface-variant/75">
                                                            Registrado por {event.issuer_name}
                                                        </span>
                                                    )}
                                                </div>

                                                {/* Destaque para relato de avaria */}
                                                {isDamaged && event.damage_notes && (
                                                    <div className="p-2.5 rounded-lg bg-destructive/10 border border-destructive/30 text-xs text-destructive flex items-start gap-2">
                                                        <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                                                        <span>
                                                            <strong>Avaria registrada:</strong> {event.damage_notes}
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
