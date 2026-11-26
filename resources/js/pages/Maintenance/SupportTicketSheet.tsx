import React, { useState } from 'react';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetDescription,
    SheetFooter,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertTriangle, CheckCircle2, AlertCircle, Clock } from 'lucide-react';
import type { ProjectOption } from './MaintenanceContractSheet';

interface SupportTicketSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    projects: ProjectOption[];
    onSaveSuccess: () => void;
}

const PRIORITY_SLAS: Record<string, { label: string; hours: number; hint: string }> = {
    critica: {
        label: 'Crítica (SLA: 24h)',
        hours: 24,
        hint: 'Parada total da usina, risco elétrico ou desarme geral.',
    },
    alta: {
        label: 'Alta (SLA: 48h)',
        hours: 48,
        hint: 'Perda significativa de potência ou inversor travado.',
    },
    media: {
        label: 'Média (SLA: 72h)',
        hours: 72,
        hint: 'Falha de comunicação/datalogger ou anomalia parcial.',
    },
    baixa: {
        label: 'Baixa (SLA: 120h / 5 dias)',
        hours: 120,
        hint: 'Dúvidas de monitoramento, laudos preventivos ou estética.',
    },
};

export function SupportTicketSheet({
    open,
    onOpenChange,
    projects,
    onSaveSuccess,
}: SupportTicketSheetProps) {
    const [projectId, setProjectId] = useState<string>('');
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [originChannel, setOriginChannel] = useState('whatsapp');
    const [priority, setPriority] = useState('alta');
    const [assignedTo, setAssignedTo] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (!projectId) {
            setError('Por favor, selecione uma usina.');
            return;
        }

        if (!title.trim() || !description.trim()) {
            setError('Título e descrição do problema são obrigatórios.');
            return;
        }

        setLoading(true);

        try {
            const response = await fetch('/api/maintenance/tickets', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN':
                        (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || '',
                },
                body: JSON.stringify({
                    project_id: Number(projectId),
                    title,
                    description,
                    origin_channel: originChannel,
                    priority,
                    assigned_to: assignedTo || null,
                }),
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.message || 'Erro ao registrar chamado corretivo.');
            }

            onSaveSuccess();
            onOpenChange(false);
            // Reset
            setProjectId('');
            setTitle('');
            setDescription('');
            setAssignedTo('');
        } catch (err: any) {
            setError(err.message || 'Erro de comunicação ao salvar.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent
                side="right"
                className="w-full sm:max-w-lg bg-surface-container-high border-border-subtle p-6 overflow-y-auto text-on-surface"
            >
                <SheetHeader className="pb-4 border-b border-border-subtle">
                    <div className="flex items-center gap-2">
                        <div className="size-8 rounded-lg bg-warning-container flex items-center justify-center text-warning">
                            <AlertTriangle className="size-4" />
                        </div>
                        <div>
                            <SheetTitle className="text-lg font-serif font-bold text-on-surface">
                                Abertura de Chamado Corretivo
                            </SheetTitle>
                            <SheetDescription className="text-xs text-on-surface-variant">
                                Registro de anomalia técnica com determinação automática de SLA.
                            </SheetDescription>
                        </div>
                    </div>
                </SheetHeader>

                {error && (
                    <div className="mt-4 p-3 bg-error-container/20 border border-error/30 rounded-lg flex items-start gap-2 text-error text-xs">
                        <AlertCircle className="size-4 shrink-0 mt-0.5" />
                        <span>{error}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4 py-4">
                    <div className="space-y-1.5">
                        <Label htmlFor="ticket_project_id" className="text-xs font-semibold text-on-surface-variant">
                            Usina Afetada *
                        </Label>
                        <select
                            id="ticket_project_id"
                            value={projectId}
                            onChange={(e) => setProjectId(e.target.value)}
                            required
                            className="w-full h-9 rounded-md bg-surface-container-low border border-border-subtle px-3 text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                            <option value="">Selecione a usina...</option>
                            {projects.map((p) => (
                                <option key={p.id} value={p.id}>
                                    {p.code} — {p.client_name} ({p.power_kwp || 0} kWp)
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="ticket_title" className="text-xs font-semibold text-on-surface-variant">
                            Título / Resumo do Problema *
                        </Label>
                        <Input
                            id="ticket_title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Ex: Inversor 02 em alarme de falha de aterramento"
                            required
                            className="bg-surface-container-low border-border-subtle text-xs"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <Label htmlFor="ticket_origin" className="text-xs font-semibold text-on-surface-variant">
                                Canal de Entrada *
                            </Label>
                            <select
                                id="ticket_origin"
                                value={originChannel}
                                onChange={(e) => setOriginChannel(e.target.value)}
                                className="w-full h-9 rounded-md bg-surface-container-low border border-border-subtle px-3 text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                            >
                                <option value="whatsapp">WhatsApp</option>
                                <option value="telefone">Telefone</option>
                                <option value="email">E-mail</option>
                                <option value="monitoramento">Telemetria / Alerta</option>
                            </select>
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="ticket_priority" className="text-xs font-semibold text-on-surface-variant">
                                Gravidade / Prioridade *
                            </Label>
                            <select
                                id="ticket_priority"
                                value={priority}
                                onChange={(e) => setPriority(e.target.value)}
                                className="w-full h-9 rounded-md bg-surface-container-low border border-border-subtle px-3 text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                            >
                                <option value="critica">Crítica (24h)</option>
                                <option value="alta">Alta (48h)</option>
                                <option value="media">Média (72h)</option>
                                <option value="baixa">Baixa (5 dias)</option>
                            </select>
                        </div>
                    </div>

                    {/* Dica de SLA */}
                    <div className="p-3 rounded-lg bg-surface-container-low border border-border-subtle flex items-start gap-2.5">
                        <Clock className="size-4 text-primary shrink-0 mt-0.5" />
                        <div>
                            <p className="text-xs font-semibold text-on-surface">
                                SLA: {PRIORITY_SLAS[priority]?.hours} horas úteis
                            </p>
                            <p className="text-[11px] text-on-surface-variant">
                                {PRIORITY_SLAS[priority]?.hint}
                            </p>
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="ticket_assigned_to" className="text-xs font-semibold text-on-surface-variant">
                            Técnico Responsável Designado
                        </Label>
                        <Input
                            id="ticket_assigned_to"
                            value={assignedTo}
                            onChange={(e) => setAssignedTo(e.target.value)}
                            placeholder="Nome do técnico de campo encarregado"
                            className="bg-surface-container-low border-border-subtle text-xs"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="ticket_description" className="text-xs font-semibold text-on-surface-variant">
                            Descrição Detalhada do Relato do Cliente *
                        </Label>
                        <textarea
                            id="ticket_description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={4}
                            required
                            placeholder="Descreva mensagens de erro no visor do inversor, horário em que parou, ruídos estranhos ou indícios visuais..."
                            className="w-full rounded-md bg-surface-container-low border border-border-subtle p-2 text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                    </div>

                    <SheetFooter className="pt-4 border-t border-border-subtle gap-2">
                        <Button
                            type="button"
                            variant="glass"
                            size="sm"
                            onClick={() => onOpenChange(false)}
                            disabled={loading}
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            variant="sunrise"
                            size="sm"
                            disabled={loading}
                            className="flex items-center gap-1.5"
                        >
                            <CheckCircle2 className="size-4" />
                            {loading ? 'Registrando...' : 'Abrir Chamado'}
                        </Button>
                    </SheetFooter>
                </form>
            </SheetContent>
        </Sheet>
    );
}
