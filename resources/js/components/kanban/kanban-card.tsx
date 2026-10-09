import * as React from 'react';
import { cn } from '@/lib/utils';
import { ArrowUpRight, Bell, ChevronDown } from 'lucide-react';

export interface KanbanCardProps extends React.HTMLAttributes<HTMLDivElement> {
    /** Identificador / Título no topo do card (ex: "CRM-0104", "USI-0012" ou nome do cliente) */
    clientName: React.ReactNode;
    /** Subtítulo descritivo (ex: "Indicação • Campinas/SP", "Residencial") */
    subtitle?: React.ReactNode;
    /** Avatar opcional no topo esquerdo (se omitido, nenhum avatar é renderizado) */
    clientAvatar?: React.ReactNode;

    /** Slot para botões customizados no canto superior direito */
    topActions?: React.ReactNode;
    /** Callback para o botão de abrir/expandir do topo direito */
    onOpenDetails?: (e: React.MouseEvent) => void;
    /** Sinalizador de alerta no botão de notificação do topo */
    hasAlert?: boolean;
    /** Tooltip do botão de alerta/sino */
    alertTooltip?: string;
    /** Callback ao clicar no botão de sino */
    onAlertClick?: (e: React.MouseEvent) => void;

    /** Ícone temático central no círculo translúcido (ex: Sun, Zap, Building2, FileText) */
    heroIcon?: React.ReactNode;
    /** Título central do card (ex: "Send Proposal", "OP-0042", "USI-0012") */
    title: string;
    /** Rótulo da métrica principal (ex: "Amount", "Valor", "Potência") */
    metricLabel?: string;
    /** Valor formatado em destaque (ex: "R$ 145.000", "$ 20,000", "45.0 kWp") */
    metricValue: React.ReactNode;
    /** Conteúdo extra no corpo (ex: kWh/mês, barra de progresso, alertas de exigência técnica) */
    extraContent?: React.ReactNode;

    /** Rótulo sobre a pílula de status (padrão: "Status") */
    statusLabel?: string;
    /** Texto do status atual (ex: "Waiting Proposal", "Negociação", "Em Obra") */
    statusText: string;
    /** Avatar do responsável na pílula de status (vendedor, engenheiro ou técnico) */
    assigneeAvatar?: React.ReactNode;
    /** Callback ao clicar na pílula de status */
    onStatusClick?: (e: React.MouseEvent) => void;

    /** Botão circular de ação primária no canto inferior direito */
    primaryAction?: React.ReactNode;

    /** Se o card está em alerta crítico ou exigência regulatória */
    isRequirement?: boolean;
    /** Se o card está destacado como alvo de drag and drop */
    isDropTarget?: boolean;
}

export function KanbanCard({
    className,
    clientName,
    subtitle,
    clientAvatar,
    topActions,
    onOpenDetails,
    hasAlert = false,
    alertTooltip = 'Atividade',
    onAlertClick,
    heroIcon,
    title,
    metricLabel = 'Valor',
    metricValue,
    extraContent,
    statusLabel = 'Status',
    statusText,
    assigneeAvatar,
    onStatusClick,
    primaryAction,
    isRequirement = false,
    isDropTarget = false,
    onClick,
    ...props
}: KanbanCardProps) {
    return (
        <div
            data-slot="kanban-card"
            onClick={onClick}
            className={cn(
                'group relative flex flex-col justify-between rounded-[26px] p-3.5 sm:p-4 transition-all duration-200 cursor-pointer select-none',
                'bg-surface-container-low/95 hover:bg-surface-container border text-on-surface',
                'shadow-[0_4px_20px_-4px_rgba(0,0,0,0.5)] hover:shadow-[0_8px_28px_-4px_rgba(0,0,0,0.7)]',
                isRequirement
                    ? 'border-destructive/60 bg-destructive/10 hover:border-destructive'
                    : isDropTarget
                    ? 'border-primary ring-2 ring-primary/40 bg-surface-container-high/60 scale-[1.01]'
                    : 'border-border-subtle hover:border-primary/40',
                className
            )}
            {...props}
        >
            {/* Topo do Card: Avatar, Identificação e Recesso de Ações no Canto Superior Direito */}
            <div className="flex items-start justify-between gap-2">
                {/* Lado Esquerdo: Identificação e Subtítulo (sem avatar forçado) */}
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    {clientAvatar && (
                        <div className="size-9 rounded-full shrink-0 flex items-center justify-center overflow-hidden border border-border-glass bg-secondary-container text-secondary text-xs font-bold shadow-xs">
                            {clientAvatar}
                        </div>
                    )}
                    <div className="min-w-0 flex-1">
                        <div className="text-xs sm:text-[13px] font-semibold text-on-surface truncate leading-tight group-hover:text-primary transition-colors">
                            {clientName}
                        </div>
                        {subtitle && (
                            <div className="text-[10px] text-on-surface-variant truncate mt-0.5 font-normal">
                                {subtitle}
                            </div>
                        )}
                    </div>
                </div>

                {/* Canto Superior Direito: Botões Circulares no nicho esculpido */}
                <div
                    className="flex items-center gap-1.5 shrink-0 bg-surface-container-lowest/80 border border-border-subtle/80 rounded-full p-1 shadow-inner"
                    onClick={(e) => e.stopPropagation()}
                >
                    {topActions ? (
                        topActions
                    ) : (
                        <>
                            {/* Botão de Alerta / Notificação */}
                            <button
                                type="button"
                                title={alertTooltip}
                                onClick={onAlertClick}
                                className={cn(
                                    'size-7 rounded-full flex items-center justify-center transition-all cursor-pointer border',
                                    hasAlert
                                        ? 'bg-destructive/20 border-destructive/40 text-destructive animate-pulse'
                                        : 'bg-surface-container-low/70 border-border-subtle/40 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
                                )}
                            >
                                <Bell className="size-3.5" />
                            </button>

                            {/* Botão de Abrir / Detalhes (Arrow Up Right) */}
                            <button
                                type="button"
                                title="Abrir Detalhes"
                                onClick={(e) => {
                                    if (onOpenDetails) {
                                        onOpenDetails(e);
                                    } else if (onClick) {
                                        (onClick as unknown as React.MouseEventHandler<HTMLButtonElement>)(e);
                                    }
                                }}
                                className="size-7 rounded-full flex items-center justify-center bg-surface-container-low/70 border border-border-subtle/40 text-on-surface-variant hover:text-primary hover:bg-surface-container-high transition-all cursor-pointer"
                            >
                                <ArrowUpRight className="size-3.5" />
                            </button>
                        </>
                    )}
                </div>
            </div>

            {/* Centro / Hero do Card: Ícone em Destaque + Título Principal + Métrica Formatada */}
            <div className="my-3 space-y-2">
                <div className="flex items-center gap-3">
                    {/* Círculo do Ícone Temático */}
                    {heroIcon && (
                        <div className="size-11 rounded-full shrink-0 flex items-center justify-center bg-surface-container-high/90 border border-border-subtle/90 text-on-surface-variant group-hover:text-primary group-hover:border-primary/30 transition-all shadow-inner">
                            {heroIcon}
                        </div>
                    )}

                    <div className="min-w-0 flex-1">
                        <div className="text-sm font-bold text-on-surface truncate leading-tight group-hover:text-primary transition-colors tracking-tight">
                            {title}
                        </div>
                        <div className="flex items-baseline gap-1.5 mt-0.5 text-xs text-on-surface-variant">
                            {metricLabel && (
                                <span className="text-[11px] font-normal text-on-surface-variant/80">
                                    {metricLabel}
                                </span>
                            )}
                            <span className="font-mono font-bold text-on-surface text-xs sm:text-[13px]">
                                {metricValue}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Conteúdo Extra (se houver: badges secundários, barra de avanço, alertas de exigência) */}
                {extraContent && (
                    <div className="pt-1">
                        {extraContent}
                    </div>
                )}
            </div>

            {/* Rodapé: Rótulo "Status" + Pílula de Status com Avatar + Botão Circular de Ação Primária de Alto Contraste */}
            <div className="space-y-1 mt-1">
                {statusLabel && (
                    <div className="text-[9px] font-mono uppercase tracking-wider text-on-surface-variant/70 font-semibold px-0.5">
                        {statusLabel}
                    </div>
                )}

                <div className="flex items-center gap-2">
                    {/* Pílula de Status Alongada */}
                    <div
                        onClick={onStatusClick}
                        className={cn(
                            'flex-1 h-9 bg-surface-container-lowest/90 border border-border-subtle rounded-full px-2.5 flex items-center justify-between gap-2 shadow-inner transition-all',
                            onStatusClick && 'hover:border-border-glass hover:bg-surface-container-lowest cursor-pointer'
                        )}
                    >
                        <div className="flex items-center gap-2 min-w-0">
                            {assigneeAvatar && (
                                <div className="size-5.5 rounded-full shrink-0 overflow-hidden flex items-center justify-center bg-secondary-container border border-secondary/30 text-secondary text-[9px] font-bold">
                                    {assigneeAvatar}
                                </div>
                            )}
                            <span className="text-[11px] font-medium text-on-surface truncate">
                                {statusText}
                            </span>
                        </div>
                        <ChevronDown className="size-3 text-on-surface-variant/70 shrink-0" />
                    </div>

                    {/* Botão Circular de Ação Primária de Alto Contraste (Canto Inferior Direito) */}
                    {primaryAction && (
                        <div
                            className="shrink-0"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {primaryAction}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export function KanbanCardActionButton({
    className,
    children,
    icon,
    title,
    onClick,
    ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
    icon?: React.ReactNode;
}) {
    return (
        <button
            type="button"
            title={title}
            onClick={onClick}
            className={cn(
                'size-10 rounded-full flex items-center justify-center cursor-pointer transition-all duration-200 shrink-0',
                'bg-on-surface text-surface-container-lowest hover:bg-white hover:text-black',
                'shadow-[0_4px_16px_rgba(0,0,0,0.4)] hover:scale-105 active:scale-95 border border-white/20',
                className
            )}
            {...props}
        >
            {icon || children}
        </button>
    );
}

export default KanbanCard;
