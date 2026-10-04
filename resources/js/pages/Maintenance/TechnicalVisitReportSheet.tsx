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
import { ClipboardCheck, CheckCircle2, AlertCircle } from 'lucide-react';
import type { ProjectOption } from './MaintenanceContractSheet';

interface TechnicalVisitReportSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    projects: ProjectOption[];
    visits?: Array<{ id: number; technician_name: string; scheduled_date: string; project_id: number }>;
    tickets?: Array<{ id: number; ticket_number: string; title: string; project_id: number }>;
    onSaveSuccess: () => void;
}

export function TechnicalVisitReportSheet({
    open,
    onOpenChange,
    projects,
    visits = [],
    tickets = [],
    onSaveSuccess,
}: TechnicalVisitReportSheetProps) {
    const [projectId, setProjectId] = useState<string>('');
    const [visitId, setVisitId] = useState<string>('');
    const [ticketId, setTicketId] = useState<string>('');
    const [technicianName, setTechnicianName] = useState('');
    const [visitDate, setVisitDate] = useState(new Date().toISOString().split('T')[0]);
    
    // Checklist items
    const [moduleWashing, setModuleWashing] = useState(true);
    const [thermography, setThermography] = useState(true);
    const [torqueMechanical, setTorqueMechanical] = useState(true);
    const [electricalInsulation, setElectricalInsulation] = useState(true);
    const [inverterReading, setInverterReading] = useState(true);

    // Measurements
    const [vocVolts, setVocVolts] = useState('680');
    const [iscAmperes, setIscAmperes] = useState('13.5');
    const [insulationMohm, setInsulationMohm] = useState('250');

    const [observations, setObservations] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (!projectId) {
            setError('Por favor, selecione a usina atendida.');
            return;
        }

        if (!technicianName.trim()) {
            setError('O nome do técnico responsável é obrigatório.');
            return;
        }

        setLoading(true);

        try {
            const response = await fetch('/api/maintenance/reports', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN':
                        (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || '',
                },
                body: JSON.stringify({
                    project_id: Number(projectId),
                    visit_id: visitId ? Number(visitId) : null,
                    ticket_id: ticketId ? Number(ticketId) : null,
                    technician_name: technicianName,
                    visit_date: visitDate,
                    checklist: {
                        module_washing: moduleWashing,
                        thermography: thermography,
                        torque_mechanical: torqueMechanical,
                        electrical_insulation: electricalInsulation,
                        inverter_reading: inverterReading,
                    },
                    measurements: {
                        voc_volts: Number(vocVolts) || null,
                        isc_amperes: Number(iscAmperes) || null,
                        insulation_mohm: Number(insulationMohm) || null,
                    },
                    observations: observations || null,
                    status: 'finalizado',
                }),
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.message || 'Erro ao registrar laudo de visita técnica.');
            }

            onSaveSuccess();
            onOpenChange(false);
            // Reset
            setObservations('');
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
                        <div className="size-8 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                            <ClipboardCheck className="size-4" />
                        </div>
                        <div>
                            <SheetTitle className="text-lg font-serif font-bold text-on-surface">
                                Relatório Técnico de Visita (Laudo O&M)
                            </SheetTitle>
                            <SheetDescription className="text-xs text-on-surface-variant">
                                Checklist operacional de 5 pontos, grandezas elétricas e conclusão técnica.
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
                        <Label htmlFor="report_project_id" className="text-xs font-semibold text-on-surface-variant">
                            Usina Inspecionada *
                        </Label>
                        <select
                            id="report_project_id"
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

                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <Label htmlFor="report_technician" className="text-xs font-semibold text-on-surface-variant">
                                Técnico Responsável *
                            </Label>
                            <Input
                                id="report_technician"
                                value={technicianName}
                                onChange={(e) => setTechnicianName(e.target.value)}
                                placeholder="Nome do técnico que realizou a visita"
                                required
                                className="bg-surface-container-low border-border-subtle text-xs"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="report_date" className="text-xs font-semibold text-on-surface-variant">
                                Data da Realização *
                            </Label>
                            <Input
                                id="report_date"
                                type="date"
                                value={visitDate}
                                onChange={(e) => setVisitDate(e.target.value)}
                                required
                                className="bg-surface-container-low border-border-subtle text-xs"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <Label htmlFor="report_visit_id" className="text-xs font-semibold text-on-surface-variant">
                                Visita Preventiva Vinculada (Opcional)
                            </Label>
                            <select
                                id="report_visit_id"
                                value={visitId}
                                onChange={(e) => setVisitId(e.target.value)}
                                className="w-full h-9 rounded-md bg-surface-container-low border border-border-subtle px-3 text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                            >
                                <option value="">Nenhuma / Visita avulsa</option>
                                {visits
                                    .filter((v) => !projectId || String(v.project_id) === projectId)
                                    .map((v) => (
                                        <option key={v.id} value={v.id}>
                                            #{v.id} - {v.scheduled_date} ({v.technician_name})
                                        </option>
                                    ))}
                            </select>
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="report_ticket_id" className="text-xs font-semibold text-on-surface-variant">
                                Chamado Vinculado (Opcional)
                            </Label>
                            <select
                                id="report_ticket_id"
                                value={ticketId}
                                onChange={(e) => setTicketId(e.target.value)}
                                className="w-full h-9 rounded-md bg-surface-container-low border border-border-subtle px-3 text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                            >
                                <option value="">Nenhum / Não corretivo</option>
                                {tickets
                                    .filter((t) => !projectId || String(t.project_id) === projectId)
                                    .map((t) => (
                                        <option key={t.id} value={t.id}>
                                            {t.ticket_number} - {t.title}
                                        </option>
                                    ))}
                            </select>
                        </div>
                    </div>

                    {/* Checklist Operacional Obrigatório dos 5 Pontos */}
                    <div className="space-y-2 pt-2 border-t border-border-subtle">
                        <Label className="text-xs font-semibold text-on-surface-variant">
                            Checklist Operacional de Inspeção
                        </Label>
                        <div className="space-y-1.5">
                            <label className="flex items-center gap-2 p-2 rounded-md bg-surface-container-low border border-border-subtle cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={moduleWashing}
                                    onChange={(e) => setModuleWashing(e.target.checked)}
                                    className="rounded border-border-subtle text-primary focus:ring-primary"
                                />
                                <span className="text-xs text-on-surface select-none">
                                    Lavagem e desobstrução física de módulos fotovoltaicos
                                </span>
                            </label>

                            <label className="flex items-center gap-2 p-2 rounded-md bg-surface-container-low border border-border-subtle cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={thermography}
                                    onChange={(e) => setThermography(e.target.checked)}
                                    className="rounded border-border-subtle text-primary focus:ring-primary"
                                />
                                <span className="text-xs text-on-surface select-none">
                                    Termografia infravermelha em quadros, fusíveis e conexões
                                </span>
                            </label>

                            <label className="flex items-center gap-2 p-2 rounded-md bg-surface-container-low border border-border-subtle cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={torqueMechanical}
                                    onChange={(e) => setTorqueMechanical(e.target.checked)}
                                    className="rounded border-border-subtle text-primary focus:ring-primary"
                                />
                                <span className="text-xs text-on-surface select-none">
                                    Reaperto de parafusos estruturais e torque mecânico
                                </span>
                            </label>

                            <label className="flex items-center gap-2 p-2 rounded-md bg-surface-container-low border border-border-subtle cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={electricalInsulation}
                                    onChange={(e) => setElectricalInsulation(e.target.checked)}
                                    className="rounded border-border-subtle text-primary focus:ring-primary"
                                />
                                <span className="text-xs text-on-surface select-none">
                                    Ensaio de resistência de isolamento CC/CA e aterramento
                                </span>
                            </label>

                            <label className="flex items-center gap-2 p-2 rounded-md bg-surface-container-low border border-border-subtle cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={inverterReading}
                                    onChange={(e) => setInverterReading(e.target.checked)}
                                    className="rounded border-border-subtle text-primary focus:ring-primary"
                                />
                                <span className="text-xs text-on-surface select-none">
                                    Inspeção de alarmes, ventilação e leituras do inversor
                                </span>
                            </label>
                        </div>
                    </div>

                    {/* Medições Técnicas */}
                    <div className="space-y-2 pt-2 border-t border-border-subtle">
                        <Label className="text-xs font-semibold text-on-surface-variant">
                            Medições Técnicas Aferidas em Campo
                        </Label>
                        <div className="grid grid-cols-3 gap-2">
                            <div className="space-y-1">
                                <Label htmlFor="voc_volts" className="text-[11px] text-on-surface-variant">
                                    Voc (Volts)
                                </Label>
                                <Input
                                    id="voc_volts"
                                    type="number"
                                    step="0.1"
                                    value={vocVolts}
                                    onChange={(e) => setVocVolts(e.target.value)}
                                    placeholder="Ex: 680"
                                    className="bg-surface-container-low border-border-subtle text-xs"
                                />
                            </div>

                            <div className="space-y-1">
                                <Label htmlFor="isc_amperes" className="text-[11px] text-on-surface-variant">
                                    Isc (Amperes)
                                </Label>
                                <Input
                                    id="isc_amperes"
                                    type="number"
                                    step="0.1"
                                    value={iscAmperes}
                                    onChange={(e) => setIscAmperes(e.target.value)}
                                    placeholder="Ex: 13.5"
                                    className="bg-surface-container-low border-border-subtle text-xs"
                                />
                            </div>

                            <div className="space-y-1">
                                <Label htmlFor="insulation_mohm" className="text-[11px] text-on-surface-variant">
                                    Isolamento (MΩ)
                                </Label>
                                <Input
                                    id="insulation_mohm"
                                    type="number"
                                    step="1"
                                    value={insulationMohm}
                                    onChange={(e) => setInsulationMohm(e.target.value)}
                                    placeholder="Ex: 250"
                                    className="bg-surface-container-low border-border-subtle text-xs"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-1.5 pt-2">
                        <Label htmlFor="report_observations" className="text-xs font-semibold text-on-surface-variant">
                            Parecer Técnico Conclusivo e Observações
                        </Label>
                        <textarea
                            id="report_observations"
                            value={observations}
                            onChange={(e) => setObservations(e.target.value)}
                            rows={3}
                            placeholder="Descreva o estado geral da usina, anomalias sanadas ou recomendações para a próxima visita..."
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
                            variant="emerald"
                            size="sm"
                            disabled={loading}
                            className="flex items-center gap-1.5"
                        >
                            <CheckCircle2 className="size-4" />
                            {loading ? 'Salvando...' : 'Salvar Laudo Técnico'}
                        </Button>
                    </SheetFooter>
                </form>
            </SheetContent>
        </Sheet>
    );
}
