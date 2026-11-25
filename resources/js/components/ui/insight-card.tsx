import * as React from 'react';
import { cn } from '@/lib/utils';

export interface InsightCardProps extends React.HTMLAttributes<HTMLDivElement> {
    /** Rótulo superior em caixa alta (ex: "PIPELINE COMERCIAL") */
    label: string;
    /** Tag discreta no canto superior direito (ex: "EST. TURNKEY") */
    tag?: string;
    /** Valor principal exibido em destaque */
    value: React.ReactNode;
    /** Prefixo opcional antes do valor (ex: "R$") */
    valuePrefix?: string;
    /** Sufixo/unidade opcional após o valor (ex: "kWp") */
    valueSuffix?: string;
    /** Texto descritivo no rodapé à esquerda */
    footerLabel?: string;
    /** Pílula compacta no rodapé à direita */
    badgeText?: string;
    /** Ícone opcional dentro da pílula do rodapé */
    badgeIcon?: React.ComponentType<{ className?: string }>;
    /** Exibe o ponto laranja luminoso ao lado do rótulo */
    accentDot?: boolean;
}

/**
 * Card compacto de insight executivo espelhado no cartão "Valor Previsto" do drawer do CRM.
 * Padronizado para ocupar menos altura vertical mantendo leitura rápida em CRM e Usinas & Projetos.
 */
export function InsightCard({
    className,
    label,
    tag,
    value,
    valuePrefix,
    valueSuffix,
    footerLabel,
    badgeText,
    badgeIcon: BadgeIcon,
    accentDot = true,
    ...props
}: InsightCardProps) {
    return (
        <article
            className={cn(
                'bg-gradient-to-br from-surface-container to-surface-container-low rounded-xl px-3.5 py-2.5 border border-border-glass/60 shadow-top-rim relative overflow-hidden flex flex-col justify-between gap-2',
                className,
            )}
            {...props}
        >
            <div className="absolute -right-4 -bottom-4 w-20 h-20 bg-primary/8 rounded-full blur-2xl pointer-events-none" />

            <div className="relative">
                <div className="text-[10px] font-mono tracking-wider uppercase text-on-surface-variant flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-on-surface font-semibold truncate">
                        {accentDot && (
                            <span className="size-1.5 rounded-full bg-primary shadow-[0_0_8px_#ff6400] shrink-0" />
                        )}
                        <span className="truncate">{label}</span>
                    </span>
                    {tag && (
                        <span className="text-[9px] font-sans px-1.5 py-0.5 rounded bg-surface-container-high text-on-surface-variant font-medium border border-border-subtle shrink-0">
                            {tag}
                        </span>
                    )}
                </div>

                <div className="mt-1.5 flex items-baseline gap-1 font-mono">
                    {valuePrefix && (
                        <span className="text-xs font-semibold text-on-surface/55">
                            {valuePrefix}
                        </span>
                    )}
                    <span className="text-xl sm:text-[22px] leading-none font-bold text-on-surface tabular-nums tracking-tight">
                        {value}
                    </span>
                    {valueSuffix && (
                        <span className="text-xs font-semibold text-on-surface/60">
                            {valueSuffix}
                        </span>
                    )}
                </div>
            </div>

            {(footerLabel || badgeText) && (
                <div className="relative pt-1.5 border-t border-border-subtle flex items-center justify-between gap-2 text-[11px]">
                    {footerLabel ? (
                        <span className="text-on-surface-variant truncate">
                            {footerLabel}
                        </span>
                    ) : (
                        <span />
                    )}
                    {badgeText && (
                        <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-on-surface/90 bg-surface-container-high px-1.5 py-0.5 rounded border border-border-subtle shrink-0">
                            {BadgeIcon && <BadgeIcon className="size-2.5 text-primary shrink-0" />}
                            <span>{badgeText}</span>
                        </span>
                    )}
                </div>
            )}
        </article>
    );
}

export default InsightCard;
