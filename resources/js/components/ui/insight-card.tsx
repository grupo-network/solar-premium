import * as React from 'react';
import { cn } from '@/lib/utils';

export interface InsightCardProps extends React.HTMLAttributes<HTMLDivElement> {
    /** Rótulo superior em caixa de frase (ex: "Pipeline comercial") */
    label: string;
    /** Tag discreta no canto superior direito (ex: "Est. turnkey") */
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
    /** Exibe um ponto de atenção (âmbar) ao lado do rótulo */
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
    accentDot = false,
    ...props
}: InsightCardProps) {
    return (
        <article
            className={cn(
                'flex flex-col justify-between gap-2 rounded-xl border border-border-subtle bg-surface-container-low px-4 py-3',
                className,
            )}
            {...props}
        >
            <div>
                <div className="flex items-center justify-between gap-2 text-xs text-on-surface-variant">
                    <span className="flex min-w-0 items-center gap-2">
                        {accentDot && <span className="size-1.5 shrink-0 rounded-full bg-warning" />}
                        <span className="truncate">{label}</span>
                    </span>
                    {tag && (
                        <span className="shrink-0 font-mono text-[11px] text-on-surface-variant/80">
                            {tag}
                        </span>
                    )}
                </div>

                <div className="mt-2 flex items-baseline gap-1">
                    {valuePrefix && (
                        <span className="text-sm text-on-surface-variant">{valuePrefix}</span>
                    )}
                    <span className="font-headline text-2xl leading-none font-normal text-on-surface tabular-nums">
                        {value}
                    </span>
                    {valueSuffix && (
                        <span className="text-sm text-on-surface-variant">{valueSuffix}</span>
                    )}
                </div>
            </div>

            {(footerLabel || badgeText) && (
                <div className="flex items-center justify-between gap-2 border-t border-border-subtle pt-2 text-xs">
                    {footerLabel ? (
                        <span className="truncate text-on-surface-variant">{footerLabel}</span>
                    ) : (
                        <span />
                    )}
                    {badgeText && (
                        <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] text-on-surface-variant tabular-nums">
                            {BadgeIcon && <BadgeIcon className="size-3 shrink-0" />}
                            <span>{badgeText}</span>
                        </span>
                    )}
                </div>
            )}
        </article>
    );
}

export default InsightCard;
