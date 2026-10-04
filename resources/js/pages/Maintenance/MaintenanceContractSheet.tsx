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
import { FileText, CheckCircle2, AlertCircle } from 'lucide-react';

export interface ProjectOption {
    id: number;
    code: string;
    client_name: string;
    power_kwp?: number;
}

interface MaintenanceContractSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    projects: ProjectOption[];
    onSaveSuccess: () => void;
}

const SCOPE_OPTIONS = [
    { id: 'lavagem_modulos', label: 'Lavagem de Módulos Fotovoltaicos' },
    { id: 'termografia', label: 'Termografia Infravermelha (Quadros e Módulos)' },
    { id: 'reaperto_conexoes', label: 'Reaperto de Conexões e Torque Mecânico' },
    { id: 'testes_isolamento', label: 'Testes de Resistência de Isolamento Elétrico' },
    { id: 'inspecao_inversores', label: 'Inspeção Funcional e Leitura de Inversores' },
];

export function MaintenanceContractSheet({
    open,
    onOpenChange,
    projects,
    onSaveSuccess,
}: MaintenanceContractSheetProps) {
    const [projectId, setProjectId] = useState<string>('');
    const [clientName, setClientName] = useState('');
    const [periodicity, setPeriodicity] = useState('trimestral');
    const [recurringValue, setRecurringValue] = useState('1500.00');
    const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
    const [selectedScope, setSelectedScope] = useState<string[]>([
        'lavagem_modulos',
        'termografia',
        'reaperto_conexoes',
        'testes_isolamento',
    ]);
    const [notes, setNotes] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleProjectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const pId = e.target.value;
        setProjectId(pId);
        const selected = projects.find((p) => String(p.id) === pId);
        if (selected) {
            setClientName(selected.client_name);
        }
    };

    const toggleScope = (scopeId: string) => {
        setSelectedScope((prev) =>
            prev.includes(scopeId)
                ? prev.filter((s) => s !== scopeId)
                : [...prev, scopeId]
        );
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (!projectId) {
            setError('Por favor, selecione uma usina vinculada.');
            return;
        }

        if (!clientName.trim()) {
            setError('O nome do cliente contratante é obrigatório.');
            return;
        }

        setLoading(true);

        try {
            const response = await fetch('/api/maintenance/contracts', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN':
                        (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || '',
                },
                body: JSON.stringify({
                    project_id: Number(projectId),
                    client_name: clientName,
                    periodicity,
                    recurring_value: Number(recurringValue) || 0,
                    start_date: startDate,
                    scope: selectedScope,
                    notes: notes || null,
                }),
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.message || 'Erro ao salvar contrato de O&M.');
            }

            onSaveSuccess();
            onOpenChange(false);
            // Reset
            setProjectId('');
            setClientName('');
            setNotes('');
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
                        <div className="size-8 rounded-lg bg-primary-container/20 flex items-center justify-center text-primary">
                            <FileText className="size-4" />
                        </div>
                        <div>
                            <SheetTitle className="text-lg font-serif font-bold text-on-surface">
                                Novo Contrato de O&M
                            </SheetTitle>
                            <SheetDescription className="text-xs text-on-surface-variant">
                                Cadastre um contrato de manutenção recorrente para usina entregue.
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
                        <Label htmlFor="project_id" className="text-xs font-semibold text-on-surface-variant">
                            Usina / Projeto Concluído *
                        </Label>
                        <select
                            id="project_id"
                            value={projectId}
                            onChange={handleProjectChange}
                            required
                            className="w-full h-9 rounded-md bg-surface-container-low border border-border-subtle px-3 text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                            <option value="">Selecione a usina solar...</option>
                            {projects.map((p) => (
                                <option key={p.id} value={p.id}>
                                    {p.code} — {p.client_name} ({p.power_kwp || 0} kWp)
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="client_name" className="text-xs font-semibold text-on-surface-variant">
                            Cliente / Titular do Contrato *
                        </Label>
                        <Input
                            id="client_name"
                            value={clientName}
                            onChange={(e) => setClientName(e.target.value)}
                            placeholder="Nome do cliente ou razão social"
                            required
                            className="bg-surface-container-low border-border-subtle text-xs"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <Label htmlFor="periodicity" className="text-xs font-semibold text-on-surface-variant">
                                Periodicidade *
                            </Label>
                            <select
                                id="periodicity"
                                value={periodicity}
                                onChange={(e) => setPeriodicity(e.target.value)}
                                className="w-full h-9 rounded-md bg-surface-container-low border border-border-subtle px-3 text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                            >
                                <option value="mensal">Mensal</option>
                                <option value="trimestral">Trimestral (Recomendado)</option>
                                <option value="semestral">Semestral</option>
                                <option value="anual">Anual</option>
                            </select>
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="recurring_value" className="text-xs font-semibold text-on-surface-variant">
                                Valor Recorrente (R$) *
                            </Label>
                            <Input
                                id="recurring_value"
                                type="number"
                                step="0.01"
                                min="0"
                                value={recurringValue}
                                onChange={(e) => setRecurringValue(e.target.value)}
                                required
                                className="bg-surface-container-low border-border-subtle text-xs"
                            />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="start_date" className="text-xs font-semibold text-on-surface-variant">
                            Data de Início da Vigência *
                        </Label>
                        <Input
                            id="start_date"
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            required
                            className="bg-surface-container-low border-border-subtle text-xs"
                        />
                    </div>

                    <div className="space-y-2 pt-2 border-t border-border-subtle">
                        <Label className="text-xs font-semibold text-on-surface-variant">
                            Escopo Contratado de Manutenção
                        </Label>
                        <div className="space-y-2">
                            {SCOPE_OPTIONS.map((item) => (
                                <label
                                    key={item.id}
                                    className="flex items-center gap-2 p-2 rounded-md bg-surface-container-low border border-border-subtle cursor-pointer hover:border-primary/50 transition-colors"
                                >
                                    <input
                                        type="checkbox"
                                        checked={selectedScope.includes(item.id)}
                                        onChange={() => toggleScope(item.id)}
                                        className="rounded border-border-subtle text-primary focus:ring-primary"
                                    />
                                    <span className="text-xs text-on-surface select-none">
                                        {item.label}
                                    </span>
                                </label>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-1.5 pt-2">
                        <Label htmlFor="notes" className="text-xs font-semibold text-on-surface-variant">
                            Observações Contratuais
                        </Label>
                        <textarea
                            id="notes"
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            rows={3}
                            placeholder="Garantias especiais, inversores cobertos ou contatos locais de acesso..."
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
                            {loading ? 'Salvando...' : 'Cadastrar Contrato'}
                        </Button>
                    </SheetFooter>
                </form>
            </SheetContent>
        </Sheet>
    );
}
