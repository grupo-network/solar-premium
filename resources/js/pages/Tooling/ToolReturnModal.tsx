import React, { useState, useEffect } from 'react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
    CheckCircle2,
    AlertTriangle,
    RotateCcw,
    ShieldCheck,
    Wrench,
    AlertCircle,
} from 'lucide-react';
import type { ToolItemData } from './ToolingDataGrid';

interface ToolReturnModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    tool: ToolItemData | null;
    activeTerms?: Array<{ id: number; term_number: string; requester_name: string }>;
    onConfirmReturn: (termId: number, toolId: number, data: { status: 'returned_intact' | 'returned_damaged'; damage_notes?: string }) => Promise<boolean | void>;
}

export function ToolReturnModal({
    open,
    onOpenChange,
    tool,
    activeTerms = [],
    onConfirmReturn,
}: ToolReturnModalProps) {
    const [status, setStatus] = useState<'returned_intact' | 'returned_damaged'>('returned_intact');
    const [damageNotes, setDamageNotes] = useState('');
    const [termId, setTermId] = useState<number | ''>('');
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    useEffect(() => {
        if (open) {
            setStatus('returned_intact');
            setDamageNotes('');
            setErrorMessage(null);

            if (tool?.current_responsibility_term_id) {
                setTermId(tool.current_responsibility_term_id);
            } else if (activeTerms.length > 0) {
                setTermId(activeTerms[0].id);
            } else {
                setTermId('');
            }
        }
    }, [open, tool, activeTerms]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMessage(null);

        if (!tool) {
            setErrorMessage('Nenhuma ferramenta selecionada para devolução.');
            return;
        }

        if (!termId) {
            setErrorMessage('Selecione ou vincule o termo de responsabilidade para baixa.');
            return;
        }

        if (status === 'returned_damaged' && !damageNotes.trim()) {
            setErrorMessage('Para ferramentas avariadas, o relatório de danos é obrigatório.');
            return;
        }

        setLoading(true);
        try {
            await onConfirmReturn(Number(termId), tool.id, {
                status,
                damage_notes: status === 'returned_damaged' ? damageNotes.trim() : undefined,
            });
            onOpenChange(false);
        } catch (err: unknown) {
            if (err instanceof Error) {
                setErrorMessage(err.message);
            } else {
                setErrorMessage('Erro ao registrar baixa de devolução.');
            }
        } finally {
            setLoading(false);
        }
    };

    if (!tool) return null;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md bg-surface border-border-subtle p-6">
                <form onSubmit={handleSubmit} className="space-y-5">
                    <DialogHeader className="text-left space-y-2 border-b border-border-subtle/60 pb-3">
                        <div className="flex items-center gap-2">
                            <div className="size-8 rounded-lg bg-secondary/20 text-secondary flex items-center justify-center">
                                <RotateCcw className="w-4 h-4" />
                            </div>
                            <DialogTitle className="font-headline text-lg text-on-surface">
                                Baixa de Devolução no Balcão
                            </DialogTitle>
                        </div>
                        <DialogDescription className="text-on-surface-variant text-xs font-sans">
                            Conferência física de retorno da ferramenta e triagem de avarias.
                        </DialogDescription>
                    </DialogHeader>

                    {errorMessage && (
                        <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive text-xs flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <span>{errorMessage}</span>
                        </div>
                    )}

                    {/* Resumo do Ativo */}
                    <div className="p-3 rounded-lg bg-surface-container-low border border-border-subtle/60 space-y-1">
                        <div className="flex items-center justify-between">
                            <span className="font-mono text-xs font-semibold text-primary-container">
                                {tool.patrimony_code}
                            </span>
                            <Badge variant="outline" className="text-[10px]">
                                {tool.category}
                            </Badge>
                        </div>
                        <p className="text-sm font-medium text-on-surface">{tool.name}</p>
                        {tool.current_term_number && (
                            <p className="text-[11px] text-on-surface-variant">
                                Termo Atual: <span className="font-mono font-semibold text-secondary">{tool.current_term_number}</span>
                                {tool.current_holder_name && ` (${tool.current_holder_name})`}
                            </p>
                        )}
                    </div>

                    {/* Triagem do Estado de Retorno */}
                    <div className="space-y-2">
                        <Label className="text-xs uppercase font-semibold text-on-surface-variant tracking-wider">
                            Estado Físico na Devolução <span className="text-amber-500">*</span>
                        </Label>

                        <div className="grid grid-cols-2 gap-3">
                            <div
                                onClick={() => setStatus('returned_intact')}
                                className={`p-3.5 rounded-xl border cursor-pointer transition-all flex flex-col items-center text-center gap-2 ${
                                    status === 'returned_intact'
                                        ? 'bg-secondary/15 border-secondary text-secondary shadow-sm'
                                        : 'bg-surface-container-high/40 border-border-subtle/40 text-on-surface-variant hover:text-on-surface'
                                }`}
                            >
                                <ShieldCheck className="w-6 h-6 text-emerald-400" />
                                <div>
                                    <div className="text-xs font-semibold text-on-surface">Íntegro / Operacional</div>
                                    <div className="text-[10px] text-on-surface-variant">
                                        Retorna imediatamente para Disponível
                                    </div>
                                </div>
                            </div>

                            <div
                                onClick={() => setStatus('returned_damaged')}
                                className={`p-3.5 rounded-xl border cursor-pointer transition-all flex flex-col items-center text-center gap-2 ${
                                    status === 'returned_damaged'
                                        ? 'bg-destructive/15 border-destructive text-destructive shadow-sm'
                                        : 'bg-surface-container-high/40 border-border-subtle/40 text-on-surface-variant hover:text-on-surface'
                                }`}
                            >
                                <AlertTriangle className="w-6 h-6 text-amber-500" />
                                <div>
                                    <div className="text-xs font-semibold text-on-surface">Avariado / Danificado</div>
                                    <div className="text-[10px] text-on-surface-variant">
                                        Transfere para Em Manutenção
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Campo de Danos (obrigatório se avariado) */}
                    {status === 'returned_damaged' && (
                        <div className="space-y-1.5 animate-in fade-in-50 duration-200">
                            <Label htmlFor="damageNotes" className="text-xs uppercase font-semibold text-destructive tracking-wider flex items-center gap-1">
                                <AlertTriangle className="w-3.5 h-3.5" />
                                Relatório de Avaria / Danos <span className="text-destructive">*</span>
                            </Label>
                            <textarea
                                id="damageNotes"
                                rows={3}
                                placeholder="Descreva os danos observados (ex: cabo partido, display quebrado, mordente gasto)..."
                                value={damageNotes}
                                onChange={(e) => setDamageNotes(e.target.value)}
                                className="w-full rounded-md bg-surface-container-high border border-destructive/40 text-on-surface text-xs p-2.5 focus:outline-none focus:ring-1 focus:ring-destructive resize-none"
                                required
                            />
                        </div>
                    )}

                    <DialogFooter className="border-t border-border-subtle/60 pt-3 flex sm:justify-between items-center gap-2">
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={() => onOpenChange(false)}
                            disabled={loading}
                            className="text-on-surface-variant hover:text-on-surface text-xs"
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            variant={status === 'returned_damaged' ? 'destructive' : 'sunrise'}
                            disabled={loading}
                            className="gap-1.5 text-xs"
                        >
                            {status === 'returned_damaged' ? (
                                <Wrench className="w-3.5 h-3.5" />
                            ) : (
                                <CheckCircle2 className="w-3.5 h-3.5" />
                            )}
                            <span>{loading ? 'Processando...' : 'Concluir Devolução'}</span>
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
