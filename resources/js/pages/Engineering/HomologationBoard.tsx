import { useState, useRef, useEffect } from 'react';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { StatusPill } from '@/components/ui/status-pill';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    AlertTriangle,
    Clock,
    FileText,
    CheckCircle2,
    ArrowRight,
    ShieldAlert,
    Building2,
    Zap,
    Filter,
} from 'lucide-react';

export interface HomologationCardItem {
    id: number;
    project_code: string;
    client_name: string;
    distributor: string;
    power_kwp: number;
    current_stage: string;
    is_in_requirement: boolean;
    days_remaining?: number;
    deadline_at?: string;
    official_letter_path?: string;
    requirement_notes?: string;
}

const HOMOLOGATION_STAGES = [
    'Solicitacao de Acesso',
    'Analise de Acesso',
    'Parecer de Acesso Emitido',
    'Ajuste de Canteiro',
    'Solicitacao de Vistoria',
    'Vistoria Concessionaria',
    'Aprovado e Conectado',
];

const STAGE_LABELS: Record<string, string> = {
    'Solicitacao de Acesso': '1. Solicitação de Acesso',
    'Analise de Acesso': '2. Análise de Acesso',
    'Parecer de Acesso Emitido': '3. Parecer Emitido',
    'Ajuste de Canteiro': '4. Ajuste de Canteiro',
    'Solicitacao de Vistoria': '5. Solicit. Vistoria',
    'Vistoria Concessionaria': '6. Vistoria',
    'Aprovado e Conectado': '7. Conectado',
};

const INITIAL_CARDS: HomologationCardItem[] = [
    {
        id: 1,
        project_code: 'USI-0001',
        client_name: 'Agropecuária Santa Maria',
        distributor: 'CPFL Paulista',
        power_kwp: 50.0,
        current_stage: 'Analise de Acesso',
        is_in_requirement: true,
        days_remaining: 18,
        requirement_notes: 'Apresentar cálculo de curto-circuito no ponto de conexão.',
    },
    {
        id: 2,
        project_code: 'USI-0002',
        client_name: 'Indústria Metalúrgica Alfa',
        distributor: 'Enel SP',
        power_kwp: 75.0,
        current_stage: 'Parecer de Acesso Emitido',
        is_in_requirement: false,
    },
    {
        id: 3,
        project_code: 'USI-0003',
        client_name: 'Posto Rota Solar',
        distributor: 'Elektro',
        power_kwp: 30.5,
        current_stage: 'Solicitacao de Acesso',
        is_in_requirement: false,
    },
    {
        id: 4,
        project_code: 'USI-0004',
        client_name: 'Condomínio Bella Vista',
        distributor: 'CPFL Paulista',
        power_kwp: 120.0,
        current_stage: 'Vistoria Concessionaria',
        is_in_requirement: false,
    },
];

export function HomologationBoard() {
    const [cards, setCards] = useState<HomologationCardItem[]>(INITIAL_CARDS);
    const [selectedCardForRequirement, setSelectedCardForRequirement] = useState<HomologationCardItem | null>(null);
    const [deadlineDays, setDeadlineDays] = useState<number>(30);
    const [requirementNotes, setRequirementNotes] = useState('');
    const [fallbackStage, setFallbackStage] = useState('Ajuste de Canteiro');

    const handleOpenRequirementModal = (card: HomologationCardItem) => {
        setSelectedCardForRequirement(card);
        setDeadlineDays(30);
        setRequirementNotes('');
        setFallbackStage(card.current_stage === 'Vistoria Concessionaria' ? 'Ajuste de Canteiro' : card.current_stage);
    };

    const handleSaveRequirement = () => {
        if (!selectedCardForRequirement) return;

        setCards((prev) =>
            prev.map((c) =>
                c.id === selectedCardForRequirement.id
                    ? {
                          ...c,
                          is_in_requirement: true,
                          days_remaining: deadlineDays,
                          current_stage: fallbackStage,
                          requirement_notes: requirementNotes || 'Exigência documental notificada pela distribuidora.',
                      }
                    : c
            )
        );

        setSelectedCardForRequirement(null);
    };

    const handleResolveRequirement = (cardId: number) => {
        setCards((prev) =>
            prev.map((c) =>
                c.id === cardId
                    ? {
                          ...c,
                          is_in_requirement: false,
                          days_remaining: undefined,
                          requirement_notes: undefined,
                      }
                    : c
            )
        );
    };

    const handleAdvanceStage = (cardId: number, currentStage: string) => {
        const currentIndex = HOMOLOGATION_STAGES.indexOf(currentStage);
        if (currentIndex < HOMOLOGATION_STAGES.length - 1) {
            const nextStage = HOMOLOGATION_STAGES[currentIndex + 1];
            setCards((prev) =>
                prev.map((c) => (c.id === cardId ? { ...c, current_stage: nextStage } : c))
            );
        }
    };

    const inRequirementCount = cards.filter((c) => c.is_in_requirement).length;

    // Sincronização da barra de rolagem horizontal superior
    const topScrollRef = useRef<HTMLDivElement>(null);
    const mainScrollRef = useRef<HTMLDivElement>(null);
    const isSyncingTopScroll = useRef(false);
    const isSyncingMainScroll = useRef(false);
    const [scrollTrackWidth, setScrollTrackWidth] = useState(1750);

    useEffect(() => {
        const updateScrollWidth = () => {
            if (mainScrollRef.current) {
                setScrollTrackWidth(mainScrollRef.current.scrollWidth);
            }
        };

        updateScrollWidth();

        const resizeObserver = new ResizeObserver(() => {
            updateScrollWidth();
        });

        if (mainScrollRef.current) {
            resizeObserver.observe(mainScrollRef.current);
        }

        window.addEventListener('resize', updateScrollWidth);

        return () => {
            resizeObserver.disconnect();
            window.removeEventListener('resize', updateScrollWidth);
        };
    }, [cards]);

    const handleTopScroll = () => {
        if (isSyncingTopScroll.current) return;
        isSyncingMainScroll.current = true;
        if (topScrollRef.current && mainScrollRef.current) {
            mainScrollRef.current.scrollLeft = topScrollRef.current.scrollLeft;
        }
        requestAnimationFrame(() => {
            isSyncingMainScroll.current = false;
        });
    };

    const handleMainScroll = () => {
        if (isSyncingMainScroll.current) return;
        isSyncingTopScroll.current = true;
        if (topScrollRef.current && mainScrollRef.current) {
            topScrollRef.current.scrollLeft = mainScrollRef.current.scrollLeft;
        }
        requestAnimationFrame(() => {
            isSyncingTopScroll.current = false;
        });
    };

    return (
        <div className="space-y-4 max-w-full p-4 sm:p-6 pb-12">
            <PageHeader
                title="Quadro de Homologação"
                actions={
                    <div className="flex items-center gap-2">
                        {inRequirementCount > 0 ? (
                            <StatusPill status="critical" label={`${inRequirementCount} em Exigência`} />
                        ) : (
                            <StatusPill status="online" label="Sem Exigências Pendentes" />
                        )}
                    </div>
                }
            />

            {/* Kanban Horizontal com Altura Fixa (600px), Largura +20% (240px-290px) e Barra de Rolagem no TOPO */}
            <div className="space-y-1.5">
                {/* Barra de Rolagem Horizontal no TOPO das Colunas */}
                <div
                    ref={topScrollRef}
                    onScroll={handleTopScroll}
                    className="overflow-x-auto overflow-y-hidden scrollbar-top h-3 bg-surface-container-lowest/80 rounded-full border border-border-subtle/80 px-1"
                    title="Barra de rolagem horizontal das colunas"
                >
                    <div style={{ width: `${scrollTrackWidth}px`, height: '1px' }} />
                </div>

                {/* Track das Colunas Kanban (sem scrollbar inferior) */}
                <div
                    ref={mainScrollRef}
                    onScroll={handleMainScroll}
                    className="overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                >
                    <div className="flex gap-3 min-w-[1750px] 2xl:min-w-0 items-start">
                        {HOMOLOGATION_STAGES.map((stage, idx) => {
                            const stageCards = cards.filter((c) => c.current_stage === stage);

                            return (
                                <div
                                    key={stage}
                                    className="flex-1 flex flex-col h-[600px] bg-surface-container-low/70 border border-border-subtle rounded-xl min-w-[240px] max-w-[290px] shadow-xs overflow-hidden"
                                >
                                <div className="shrink-0 p-2 border-b border-border-subtle bg-surface-container-lowest/80 flex items-center justify-between">
                                    <div className="flex items-center gap-1.5 truncate">
                                        <span className="size-2 rounded-full bg-secondary shrink-0" />
                                        <span className="text-[11px] font-semibold text-on-surface truncate">
                                            {STAGE_LABELS[stage] || stage}
                                        </span>
                                    </div>
                                    <span className="text-[9px] font-mono px-1.5 py-0.2 rounded-full bg-surface-container-high text-on-surface-variant font-bold border border-border-subtle">
                                        {stageCards.length}
                                    </span>
                                </div>

                                <div className="flex-1 overflow-y-auto p-2 space-y-2 scrollbar-thin">
                                    {stageCards.length === 0 ? (
                                        <div className="h-24 flex items-center justify-center text-[10px] text-on-surface-variant/50 border border-dashed border-border-subtle rounded-lg font-light">
                                            Sem usinas nesta etapa
                                        </div>
                                    ) : (
                                        stageCards.map((card) => (
                                            <div
                                                key={card.id}
                                                className={`rounded-lg p-2.5 bg-surface-container border transition-all duration-150 shadow-xs ${
                                                    card.is_in_requirement
                                                        ? 'border-destructive/60 bg-destructive/10'
                                                        : 'border-border-subtle hover:border-primary/40 hover:shadow-sm'
                                                }`}
                                            >
                                                <div className="space-y-2">
                                                    <div className="flex items-center justify-between">
                                                        <span className="font-mono font-bold text-primary text-xs">
                                                            {card.project_code}
                                                        </span>
                                                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-surface-container-high text-on-surface-variant border border-border-subtle">
                                                            {card.power_kwp} kWp
                                                        </span>
                                                    </div>

                                                    <div className="font-medium text-on-surface text-xs line-clamp-1">
                                                        {card.client_name}
                                                    </div>

                                                    <div className="text-[11px] text-on-surface-variant flex items-center gap-1.5">
                                                        <Building2 className="size-3 text-secondary" />
                                                        <span>{card.distributor}</span>
                                                    </div>

                                                    {/* Alerta de Exigência */}
                                                    {card.is_in_requirement && (
                                                        <div className="mt-2 p-2.5 rounded-xl bg-destructive/15 border border-destructive/30 space-y-1.5">
                                                            <div className="flex items-center gap-1.5 text-destructive font-semibold text-[11px]">
                                                                <AlertTriangle className="size-3.5 shrink-0" />
                                                                <span>Em Exigência Técnica</span>
                                                            </div>
                                                            <div className="flex items-center gap-1.5 text-destructive text-[10px] font-mono">
                                                                <Clock className="size-3 shrink-0" />
                                                                <span>{card.days_remaining} dias restantes</span>
                                                            </div>
                                                            {card.requirement_notes && (
                                                                <p className="text-[10px] text-on-surface-variant line-clamp-2">
                                                                    {card.requirement_notes}
                                                                </p>
                                                            )}
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                className="w-full h-7 text-[10px] text-tertiary border-tertiary/40 bg-secondary-container/50 hover:bg-secondary-container mt-1"
                                                                onClick={() => handleResolveRequirement(card.id)}
                                                            >
                                                                <CheckCircle2 className="size-3 mr-1" />
                                                                Concluir Exigência
                                                            </Button>
                                                        </div>
                                                    )}

                                                    {/* Ações */}
                                                    <div className="pt-2 flex items-center justify-between border-t border-border-subtle">
                                                        {!card.is_in_requirement && (
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                className="h-6 px-2 text-[10px] text-destructive hover:bg-destructive/15"
                                                                onClick={() => handleOpenRequirementModal(card)}
                                                            >
                                                                <ShieldAlert className="size-3 mr-1" />
                                                                Notificar
                                                            </Button>
                                                        )}

                                                        <Button
                                                            variant="glass"
                                                            size="sm"
                                                            className="h-6 px-2.5 text-[10px] ml-auto text-primary hover:text-white"
                                                            onClick={() => handleAdvanceStage(card.id, card.current_stage)}
                                                        >
                                                            <span>Avançar</span>
                                                            <ArrowRight className="size-3 ml-1" />
                                                        </Button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>

            {/* Modal de Registro de Exigência */}
            <Dialog open={!!selectedCardForRequirement} onOpenChange={(open) => !open && setSelectedCardForRequirement(null)}>
                <DialogContent className="sm:max-w-md bg-surface-container-high border-border-glass text-on-surface">
                    <DialogHeader>
                        <div className="flex items-center gap-2 text-destructive">
                            <AlertTriangle className="size-5" />
                            <DialogTitle className="font-headline text-lg">Registrar Exigência de Homologação</DialogTitle>
                        </div>
                        <DialogDescription className="text-xs text-on-surface-variant">
                            Sinalize a notificação técnica da distribuidora, configure os dias limites para cumprimento e defina o retorno de etapa.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-2 text-xs">
                        <div className="space-y-1.5">
                            <Label htmlFor="days" className="text-on-surface text-xs">Prazo Limite para Atendimento (Dias)</Label>
                            <Input
                                id="days"
                                type="number"
                                min="1"
                                max="90"
                                value={deadlineDays}
                                onChange={(e) => setDeadlineDays(parseInt(e.target.value) || 30)}
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="fallback" className="text-on-surface text-xs">Retornar para Etapa Corretiva</Label>
                            <select
                                id="fallback"
                                className="w-full h-10 rounded-xl border border-border-subtle bg-surface-container-low px-3 py-1 text-xs text-on-surface focus:border-primary-container outline-none"
                                value={fallbackStage}
                                onChange={(e) => setFallbackStage(e.target.value)}
                            >
                                {HOMOLOGATION_STAGES.map((st) => (
                                    <option key={st} value={st}>
                                        {STAGE_LABELS[st] || st}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="notes" className="text-on-surface text-xs">Parecer Textual da Distribuidora</Label>
                            <textarea
                                id="notes"
                                rows={3}
                                className="w-full rounded-xl border border-border-subtle bg-surface-container-low px-3 py-2 text-xs text-on-surface focus:border-primary-container outline-none placeholder:text-on-surface-variant/50"
                                placeholder="Descreva os pontos exigidos pelo ofício técnico..."
                                value={requirementNotes}
                                onChange={(e) => setRequirementNotes(e.target.value)}
                            />
                        </div>
                    </div>

                    <DialogFooter className="gap-2 sm:gap-0 pt-2 border-t border-border-subtle">
                        <Button variant="ghost" onClick={() => setSelectedCardForRequirement(null)}>
                            Cancelar
                        </Button>
                        <Button variant="destructive" onClick={handleSaveRequirement}>
                            Salvar Exigência
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

export default HomologationBoard;
