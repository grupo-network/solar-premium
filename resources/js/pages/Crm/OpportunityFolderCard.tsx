import * as React from 'react';
import { cn } from '@/lib/utils';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Archive,
    ArrowRight,
    ArrowUpRight,
    FileText,
    MoreHorizontal,
    Paperclip,
    Sun,
    Zap,
} from 'lucide-react';
import type { CommercialOpportunity, CrmStageId } from '@/types/crm';
import { formatDecimal } from '@/lib/format';

interface OpportunityFolderCardProps
    extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onSelect'> {
    opportunity: CommercialOpportunity;
    nextStage?: CrmStageId | null;
    proposalCount?: number;
    onOpenDetails: (tab?: 'visao_geral' | 'propostas' | 'anexos') => void;
    onAdvanceStage?: () => void;
    onOpenSimulator?: () => void;
    onArchive?: () => void;
}

function formatCurrencyDigits(value: number): string {
    return new Intl.NumberFormat('pt-BR', {
        maximumFractionDigits: 0,
    }).format(value);
}

/**
 * Card de oportunidade do CRM em formato de pasta (folder-tab),
 * inspirado no wireframe de organização rápida de informações comerciais.
 */
export function OpportunityFolderCard({
    opportunity,
    nextStage,
    proposalCount,
    onOpenDetails,
    onAdvanceStage,
    onOpenSimulator,
    onArchive,
    className,
    ...props
}: OpportunityFolderCardProps) {
    const attachmentsCount = opportunity.attachments?.length ?? 0;
    const resolvedProposalCount = proposalCount ?? opportunity.proposals?.length ?? 0;

    return (
        <div
            data-slot="crm-folder-card"
            onClick={() => onOpenDetails('visao_geral')}
            className={cn(
                'group relative cursor-pointer select-none transition duration-200',
                'drop-shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:drop-shadow-[0_2px_8px_rgba(0,0,0,0.35)]',
                className,
            )}
            {...props}
        >
            {/* Topo da Pasta: Aba esquerda elevada + recorte direito com menu ••• */}
            <div className="relative z-10 flex items-end">
                {/* Aba esquerda da pasta (sobrepõe 1px da borda superior do corpo) */}
                <div className="relative w-[64%] h-7 -mb-px rounded-tl-[20px] bg-surface-container-low group-hover:bg-surface-container border-t border-l border-border-subtle group-hover:border-primary/40 transition-colors" />

                {/* Curva S suave conectando o topo da aba esquerda ao ombro direito */}
                <svg
                    viewBox="0 0 28 29"
                    aria-hidden="true"
                    className="relative -ml-px w-7 h-7 -mb-px shrink-0 overflow-visible pointer-events-none"
                >
                    <path
                        d="M 0 0 C 12 0, 16 28, 28 28 L 28 29 L 0 29 Z"
                        className="fill-surface-container-low group-hover:fill-surface-container transition-colors"
                    />
                    <path
                        d="M 0 0.5 C 12 0.5, 16 28, 28 28"
                        fill="none"
                        strokeWidth="1"
                        className="stroke-border-subtle group-hover:stroke-primary/40 transition-colors"
                    />
                </svg>

                {/* Recorte superior direito com os 3 pontinhos (ações rápidas) */}
                <div
                    className="flex-1 h-7 flex items-center justify-end pr-3 pb-1"
                    onClick={(e) => e.stopPropagation()}
                >
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button
                                type="button"
                                title="Ações da oportunidade"
                                aria-label={`Ações de ${opportunity.client_name}`}
                                className="h-6 px-2 rounded-full flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-surface-container-high/80 transition-colors cursor-pointer"
                            >
                                <MoreHorizontal className="size-4" />
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                            <DropdownMenuItem onClick={() => onOpenDetails('visao_geral')}>
                                <ArrowUpRight className="size-3.5 mr-2 text-primary" />
                                <span>Abrir detalhes</span>
                            </DropdownMenuItem>
                            {onOpenSimulator && (
                                <DropdownMenuItem onClick={onOpenSimulator}>
                                    <Sun className="size-3.5 mr-2 text-primary" />
                                    <span>Simular proposta A/B/C</span>
                                </DropdownMenuItem>
                            )}
                            {nextStage && onAdvanceStage && (
                                <>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={onAdvanceStage}>
                                        <ArrowRight className="size-3.5 mr-2 text-on-surface-variant" />
                                        <span>Mover para {nextStage}</span>
                                    </DropdownMenuItem>
                                </>
                            )}
                            {onArchive && (
                                <>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onArchive();
                                        }}
                                    >
                                        <Archive className="size-3.5 mr-2 text-warning" />
                                        <span>Arquivar</span>
                                    </DropdownMenuItem>
                                </>
                            )}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>

            {/* Corpo Principal da Pasta */}
            <div className="relative rounded-b-[22px] rounded-tr-[20px] bg-surface-container-low group-hover:bg-surface-container border border-border-subtle group-hover:border-primary/40 transition-colors px-4 pb-4 pt-0.5">
                {/* Cabeçalho: Avatar circular + Cidade/UF + Nome do Cliente */}
                <div className="relative z-20 flex items-center gap-3 -mt-4">
                    <div
                        className="size-10 rounded-full shrink-0 flex items-center justify-center border border-border-subtle bg-surface-container-high text-on-surface/80 font-mono text-xs font-semibold shadow-xs"
                        title={`${opportunity.sales_rep.name} • ${opportunity.stage}`}
                    >
                        {opportunity.sales_rep.initials}
                    </div>

                    <div className="min-w-0 flex-1 pt-0.5">
                        <p className="text-[11px] text-on-surface-variant/80 truncate">
                            {opportunity.city} – {opportunity.state}
                        </p>
                        <h3 className="text-[15px] font-medium text-on-surface truncate leading-snug group-hover:text-primary transition-colors">
                            {opportunity.client_name}
                        </h3>
                    </div>
                </div>

                {/* Métrica Hero: Valor Estimado */}
                <div className="mt-4 flex items-baseline gap-1">
                    {opportunity.estimated_value > 0 ? (
                        <>
                            <span className="text-xs text-on-surface-variant">
                                R$
                            </span>
                            <span className="font-headline text-2xl leading-none font-normal text-on-surface tabular-nums">
                                {formatCurrencyDigits(opportunity.estimated_value)}
                            </span>
                        </>
                    ) : (
                        <span className="text-sm text-on-surface-variant">
                            Valor a definir
                        </span>
                    )}
                </div>

                {/* Especificações Técnicas: Potência (kWp) e Consumo (kWh/mês) */}
                <div className="mt-3 flex items-center justify-between gap-2 text-xs font-mono">
                    <span className="inline-flex items-center gap-1 text-on-surface/85 font-medium">
                        <Zap className="size-3 text-on-surface-variant shrink-0" />
                        <span>
                            {opportunity.estimated_kwp > 0
                                ? `${formatDecimal(opportunity.estimated_kwp, 1)} kWp`
                                : '— kWp'}
                        </span>
                    </span>
                    <span className="text-on-surface/60 truncate">
                        {opportunity.consumption_kwh > 0
                            ? `${opportunity.consumption_kwh.toLocaleString('pt-BR')} kWh/mês`
                            : 'Consumo em branco'}
                    </span>
                </div>

                {/* Pílulas de Rodapé: Propostas e Anexos */}
                <div
                    className="mt-3 flex flex-wrap items-center gap-2"
                    onClick={(e) => e.stopPropagation()}
                >
                    <button
                        type="button"
                        onClick={() => onOpenDetails('propostas')}
                        className="inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1 rounded-full text-[11px] font-medium bg-surface-container-high/80 hover:bg-primary/15 text-on-surface/90 hover:text-primary border border-border-subtle hover:border-primary/40 transition-colors cursor-pointer"
                    >
                        <FileText className="size-3 text-primary shrink-0" />
                        <span>Propostas</span>
                        <span className="min-w-4 h-4 px-1 rounded-full bg-primary/20 text-primary font-mono text-[11px] font-semibold flex items-center justify-center">
                            {resolvedProposalCount}
                        </span>
                    </button>

                    <button
                        type="button"
                        onClick={() => onOpenDetails('anexos')}
                        className="inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1 rounded-full text-[11px] font-medium bg-surface-container-high/80 hover:bg-surface-container-highest text-on-surface/80 hover:text-on-surface border border-border-subtle transition-colors cursor-pointer"
                    >
                        <Paperclip className="size-3 text-on-surface-variant shrink-0" />
                        <span>Anexos</span>
                        <span className="min-w-4 h-4 px-1 rounded-full bg-surface-container-highest text-on-surface/75 font-mono text-[11px] font-semibold flex items-center justify-center">
                            {attachmentsCount}
                        </span>
                    </button>
                </div>
            </div>
        </div>
    );
}

export default OpportunityFolderCard;
