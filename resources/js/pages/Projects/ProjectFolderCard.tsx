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
    ArrowRight,
    ArrowUpRight,
    Building2,
    Check,
    HardHat,
    MoreHorizontal,
    Users,
    Zap,
} from 'lucide-react';
import {
    DEFAULT_PROJECT_SETTINGS,
    type ProjectCardDisplayConfig,
    type ProjectItem,
} from '@/types/projects';

interface ProjectFolderCardProps
    extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onSelect'> {
    project: ProjectItem;
    progressPercentage: number;
    nextStage?: string | null;
    allStatuses: string[];
    cardDisplay?: ProjectCardDisplayConfig;
    onOpenDetails: () => void;
    onAdvanceStage?: () => void;
    onSelectStatus: (status: string) => void;
}

function getEngineerInitials(name?: string): string {
    if (!name) {
        return 'US';
    }
    const cleaned = name.replace(/^Eng\.?\s+/i, '').trim();
    const parts = cleaned.split(/\s+/).filter(Boolean);
    if (parts.length === 0) {
        return 'US';
    }
    if (parts.length === 1) {
        return parts[0].slice(0, 2).toUpperCase();
    }
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * Card de usina/projeto em formato de pasta (folder-tab),
 * seguindo o mesmo layout e contenção visual dos cards do CRM.
 */
export function ProjectFolderCard({
    project,
    progressPercentage,
    nextStage,
    allStatuses,
    cardDisplay = DEFAULT_PROJECT_SETTINGS.card_display,
    onOpenDetails,
    onAdvanceStage,
    onSelectStatus,
    className,
    ...props
}: ProjectFolderCardProps) {
    const engineerInitials = getEngineerInitials(project.responsible_engineer?.name);
    const locationLabel =
        project.city && project.state
            ? `${project.city} – ${project.state}`
            : project.city || project.state || 'Localização a definir';

    return (
        <div
            data-slot="project-folder-card"
            onClick={onOpenDetails}
            className={cn(
                'group relative cursor-pointer select-none transition-all duration-200',
                'drop-shadow-[0_4px_16px_rgba(0,0,0,0.45)] hover:drop-shadow-[0_8px_24px_rgba(0,0,0,0.65)]',
                className,
            )}
            {...props}
        >
            {/* Topo da Pasta: Aba esquerda elevada + recorte direito com menu ••• */}
            <div className="relative z-10 flex items-end">
                {/* Aba esquerda da pasta (sobrepõe 1px da borda superior do corpo) */}
                <div className="relative w-[64%] h-[29px] -mb-px rounded-tl-[20px] bg-surface-container-low group-hover:bg-surface-container border-t border-l border-border-subtle group-hover:border-primary/40 transition-colors" />

                {/* Curva S suave conectando o topo da aba esquerda ao ombro direito */}
                <svg
                    viewBox="0 0 28 29"
                    aria-hidden="true"
                    className="w-7 h-[29px] -mb-px shrink-0 overflow-visible pointer-events-none"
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
                    className="flex-1 h-7 flex items-center justify-end pr-2.5 pb-1"
                    onClick={(e) => e.stopPropagation()}
                >
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button
                                type="button"
                                title="Ações do projeto"
                                aria-label={`Ações de ${project.client_name}`}
                                className="h-6 px-2 rounded-full flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-surface-container-high/80 transition-colors cursor-pointer"
                            >
                                <MoreHorizontal className="size-4" />
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                            <DropdownMenuItem onClick={onOpenDetails}>
                                <ArrowUpRight className="size-3.5 mr-2 text-primary" />
                                <span>Abrir detalhes</span>
                            </DropdownMenuItem>
                            {nextStage && onAdvanceStage && (
                                <DropdownMenuItem onClick={onAdvanceStage}>
                                    <ArrowRight className="size-3.5 mr-2 text-on-surface-variant" />
                                    <span>Avançar para {nextStage}</span>
                                </DropdownMenuItem>
                            )}
                            <DropdownMenuSeparator />
                            {allStatuses.map((status) => (
                                <DropdownMenuItem
                                    key={status}
                                    disabled={project.status === status}
                                    onClick={() => onSelectStatus(status)}
                                    className="text-xs"
                                >
                                    <Check
                                        className={cn(
                                            'size-3.5 mr-2',
                                            project.status === status
                                                ? 'opacity-100 text-primary'
                                                : 'opacity-0',
                                        )}
                                    />
                                    <span>{status}</span>
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>

            {/* Corpo Principal da Pasta */}
            <div className="relative rounded-b-[22px] rounded-tr-[20px] bg-surface-container-low group-hover:bg-surface-container border border-border-subtle group-hover:border-primary/40 transition-colors px-4 pb-3.5 pt-0.5">
                {/* Cabeçalho: Avatar circular + Localização + Nome do Cliente */}
                <div className="relative z-20 flex items-center gap-3 -mt-3.5">
                    <div
                        className="size-10 rounded-full shrink-0 flex items-center justify-center border border-border-subtle bg-surface-container-high text-on-surface/80 font-mono text-xs font-bold shadow-xs"
                        title={
                            project.responsible_engineer?.name ||
                            'Responsável técnico'
                        }
                    >
                        {engineerInitials}
                    </div>

                    <div className="min-w-0 flex-1 pt-0.5">
                        {cardDisplay.show_location && (
                            <p className="text-[11px] text-on-surface-variant/80 truncate">
                                {locationLabel}
                            </p>
                        )}
                        <h3 className="text-[15px] font-semibold text-on-surface truncate leading-snug group-hover:text-primary transition-colors">
                            {project.client_name}
                        </h3>
                    </div>
                </div>

                {/* Métrica Hero: Potência Instalada */}
                <div className="mt-3.5 flex items-baseline gap-1 font-mono">
                    <Zap className="size-4 text-primary shrink-0 self-center mr-0.5" />
                    <span className="text-[26px] leading-none font-bold text-on-surface tracking-tight tabular-nums">
                        {project.power_kwp.toFixed(1)}
                    </span>
                    <span className="text-sm font-semibold text-on-surface/60">
                        kWp
                    </span>
                </div>

                {/* UC e Barra de Avanço Físico */}
                {(cardDisplay.show_uc || cardDisplay.show_progress) && (
                    <div className="mt-2.5 space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-xs font-mono">
                            {cardDisplay.show_uc ? (
                                <span className="text-on-surface/60 truncate">
                                    {project.consumer_unit_code || 'Sem UC'}
                                </span>
                            ) : (
                                <span className="text-[11px] text-on-surface/60">Avanço</span>
                            )}
                            {cardDisplay.show_progress && (
                                <span className="text-on-surface/85 font-semibold shrink-0">
                                    {progressPercentage}%
                                </span>
                            )}
                        </div>
                        {cardDisplay.show_progress && (
                            <div className="w-full bg-surface-container-high h-1.5 rounded-full overflow-hidden">
                                <div
                                    className="h-full rounded-full bg-primary transition-all duration-300"
                                    style={{ width: `${progressPercentage}%` }}
                                />
                            </div>
                        )}
                    </div>
                )}

                {/* Etiquetas opcionais configuráveis: Distribuidora e Equipe de Campo */}
                {((cardDisplay.show_distributor && project.distributor) ||
                    (cardDisplay.show_field_team && project.field_team)) && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                        {cardDisplay.show_distributor && project.distributor && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium bg-surface-container-high/70 text-on-surface-variant border border-border-subtle truncate max-w-full">
                                <Building2 className="size-2.5 shrink-0" />
                                <span className="truncate">{project.distributor}</span>
                            </span>
                        )}
                        {cardDisplay.show_field_team && project.field_team && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium bg-surface-container-high/70 text-on-surface-variant border border-border-subtle truncate max-w-full">
                                <Users className="size-2.5 shrink-0" />
                                <span className="truncate">{project.field_team}</span>
                            </span>
                        )}
                    </div>
                )}

                {/* Pílulas de Rodapé: Engenheiro Responsável e Ação Rápida */}
                <div
                    className="mt-3 flex items-center justify-between gap-2"
                    onClick={(e) => e.stopPropagation()}
                >
                    {cardDisplay.show_engineer ? (
                        <span
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-surface-container-high/80 text-on-surface/80 border border-border-subtle min-w-0 truncate"
                            title={
                                project.responsible_engineer?.name ||
                                'Sem responsável'
                            }
                        >
                            <HardHat className="size-3 text-on-surface-variant shrink-0" />
                            <span className="truncate">
                                {project.responsible_engineer?.name ||
                                    'Sem responsável'}
                            </span>
                        </span>
                    ) : (
                        <span className="text-[11px] font-mono text-on-surface-variant/75">
                            {project.code}
                        </span>
                    )}

                    {nextStage && onAdvanceStage ? (
                        <button
                            type="button"
                            onClick={onAdvanceStage}
                            title={`Avançar para ${nextStage}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-primary/15 hover:bg-primary/25 text-primary border border-primary/30 transition-colors cursor-pointer shrink-0"
                        >
                            <span>Avançar</span>
                            <ArrowRight className="size-3 shrink-0" />
                        </button>
                    ) : (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium bg-surface-container-high/80 text-on-surface/75 border border-border-subtle shrink-0">
                            {project.status}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}

export default ProjectFolderCard;
