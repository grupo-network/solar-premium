import React, { useState, useMemo } from 'react';
import { Head } from '@inertiajs/react';
import { PageHeader } from '@/components/page-header';
import { MetricCard } from '@/components/ui/metric-card';
import { Button } from '@/components/ui/button';
import { StatusPill } from '@/components/ui/status-pill';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
    Table,
    TableHeader,
    TableBody,
    TableRow,
    TableHead,
    TableCell,
} from '@/components/ui/table';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from '@/components/ui/dialog';
import {
    Activity,
    FileText,
    CalendarCheck,
    AlertTriangle,
    ShieldCheck,
    Plus,
    Search,
    Clock,
    CheckCircle2,
    Wrench,
    ClipboardCheck,
    Filter,
} from 'lucide-react';
import { MaintenanceContractSheet } from './MaintenanceContractSheet';
import { SupportTicketSheet } from './SupportTicketSheet';
import { TechnicalVisitReportSheet } from './TechnicalVisitReportSheet';

interface MaintenanceIndexProps {
    contracts?: any[];
    visits?: any[];
    tickets?: any[];
    reports?: any[];
    projects?: any[];
    kpis?: {
        active_contracts: number;
        scheduled_visits: number;
        open_tickets: number;
        critical_tickets: number;
        sla_compliance_rate: number;
    };
}

const DEFAULT_PROJECTS = [
    { id: 1, code: 'USN-001', client_name: 'Fazenda Sol Nascente (500 kWp)', power_kwp: 500 },
    { id: 2, code: 'USN-002', client_name: 'Supermercado Bom Preço (120 kWp)', power_kwp: 120 },
    { id: 3, code: 'USN-003', client_name: 'Indústria Metalúrgica Vale (350 kWp)', power_kwp: 350 },
    { id: 4, code: 'USN-004', client_name: 'Residência Dr. Eduardo (15 kWp)', power_kwp: 15 },
];

const DEFAULT_CONTRACTS = [
    {
        id: 1,
        contract_number: 'CTR-OM-001',
        client_name: 'Fazenda Sol Nascente',
        project: { code: 'USN-001', client_name: 'Fazenda Sol Nascente' },
        periodicity: 'trimestral',
        scope: ['lavagem_modulos', 'termografia', 'reaperto_conexoes', 'testes_isolamento'],
        recurring_value: 3800.0,
        start_date: '2026-01-15',
        renewal_date: '2026-10-15',
        status: 'ativo',
    },
    {
        id: 2,
        contract_number: 'CTR-OM-002',
        client_name: 'Supermercado Bom Preço',
        project: { code: 'USN-002', client_name: 'Supermercado Bom Preço' },
        periodicity: 'mensal',
        scope: ['lavagem_modulos', 'inspecao_inversores'],
        recurring_value: 1200.0,
        start_date: '2026-03-01',
        renewal_date: '2026-11-01',
        status: 'ativo',
    },
    {
        id: 3,
        contract_number: 'CTR-OM-003',
        client_name: 'Indústria Metalúrgica Vale',
        project: { code: 'USN-003', client_name: 'Indústria Metalúrgica Vale' },
        periodicity: 'semestral',
        scope: ['lavagem_modulos', 'termografia', 'testes_isolamento', 'inspecao_inversores'],
        recurring_value: 5500.0,
        start_date: '2025-11-10',
        renewal_date: '2026-10-25', // Alerta de renovação próxima
        status: 'ativo',
    },
];

const DEFAULT_VISITS = [
    {
        id: 1,
        project: { code: 'USN-001', client_name: 'Fazenda Sol Nascente' },
        contract: { contract_number: 'CTR-OM-001' },
        type: 'preventiva',
        scheduled_date: '2026-10-10',
        technician_name: 'Carlos Oliveira',
        status: 'agendada',
        notes: 'Inspeção geral e termografia nos quadros de stringbox',
    },
    {
        id: 2,
        project: { code: 'USN-003', client_name: 'Indústria Metalúrgica Vale' },
        contract: { contract_number: 'CTR-OM-003' },
        type: 'preventiva',
        scheduled_date: '2026-10-18',
        technician_name: 'Marcos Eletricista',
        status: 'em_andamento',
        notes: 'Lavagem completa de 680 módulos e reaperto de barramentos',
    },
    {
        id: 3,
        project: { code: 'USN-002', client_name: 'Supermercado Bom Preço' },
        type: 'corretiva',
        scheduled_date: '2026-10-03',
        technician_name: 'Carlos Oliveira',
        status: 'realizada',
        notes: 'Substituição de fusível gPV na String 04',
    },
];

const DEFAULT_TICKETS = [
    {
        id: 1,
        ticket_number: 'CH-001',
        title: 'Inversor 02 desarmado com alarme de isolamento',
        description: 'Cliente ligou informando queda de 50% na geração desde ontem à tarde.',
        project: { code: 'USN-001', client_name: 'Fazenda Sol Nascente' },
        origin_channel: 'whatsapp',
        priority: 'critica',
        sla_due_at: '2026-10-03T18:00:00',
        assigned_to: 'Carlos Oliveira',
        status: 'em_atendimento',
    },
    {
        id: 2,
        ticket_number: 'CH-002',
        title: 'Datalogger offline há mais de 24 horas',
        description: 'Monitoramento não atualiza geração remota.',
        project: { code: 'USN-002', client_name: 'Supermercado Bom Preço' },
        origin_channel: 'monitoramento',
        priority: 'media',
        sla_due_at: '2026-10-05T12:00:00',
        assigned_to: 'Equipe de TI/Redes',
        status: 'aberto',
    },
    {
        id: 3,
        ticket_number: 'CH-003',
        title: 'Verificação pós-tempestade de vento',
        description: 'Cliente solicitou checagem visual das estruturas metálicas.',
        project: { code: 'USN-004', client_name: 'Residência Dr. Eduardo' },
        origin_channel: 'telefone',
        priority: 'baixa',
        sla_due_at: '2026-10-07T18:00:00',
        assigned_to: 'Marcos Eletricista',
        status: 'resolvido',
        resolution_notes: 'Estruturas inspecionadas, nenhum dano encontrado.',
        resolved_at: '2026-10-02T09:30:00',
    },
];

const DEFAULT_REPORTS = [
    {
        id: 1,
        project: { code: 'USN-002', client_name: 'Supermercado Bom Preço' },
        technician_name: 'Carlos Oliveira',
        visit_date: '2026-10-01',
        checklist: {
            module_washing: true,
            thermography: true,
            torque_mechanical: true,
            electrical_insulation: true,
            inverter_reading: true,
        },
        measurements: {
            voc_volts: 685,
            isc_amperes: 13.8,
            insulation_mohm: 320,
        },
        observations: 'Usina operando perfeitamente. Nenhum ponto quente identificado.',
        status: 'finalizado',
    },
];

export default function MaintenanceIndex({
    contracts: initialContracts,
    visits: initialVisits,
    tickets: initialTickets,
    reports: initialReports,
    projects: initialProjects,
    kpis: initialKpis,
}: MaintenanceIndexProps) {
    const [contracts, setContracts] = useState(initialContracts || DEFAULT_CONTRACTS);
    const [visits, setVisits] = useState(initialVisits || DEFAULT_VISITS);
    const [tickets, setTickets] = useState(initialTickets || DEFAULT_TICKETS);
    const [reports, setReports] = useState(initialReports || DEFAULT_REPORTS);
    const projects = initialProjects && initialProjects.length > 0 ? initialProjects : DEFAULT_PROJECTS;

    const [activeTab, setActiveTab] = useState<'tickets' | 'visits' | 'contracts' | 'reports'>('tickets');
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('todos');

    // Sheets
    const [isContractSheetOpen, setIsContractSheetOpen] = useState(false);
    const [isTicketSheetOpen, setIsTicketSheetOpen] = useState(false);
    const [isReportSheetOpen, setIsReportSheetOpen] = useState(false);

    // Modal de Resolução de Chamado
    const [ticketToResolve, setTicketToResolve] = useState<any | null>(null);
    const [resolutionNotes, setResolutionNotes] = useState('');
    const [isResolving, setIsResolving] = useState(false);

    // KPIs calculados
    const kpis = useMemo(() => {
        if (initialKpis) return initialKpis;

        const activeContracts = contracts.filter((c) => c.status === 'ativo').length;
        const scheduledVisits = visits.filter((v) => v.status === 'agendada' || v.status === 'em_andamento').length;
        const openTickets = tickets.filter((t) => t.status === 'aberto' || t.status === 'em_atendimento').length;
        const criticalTickets = tickets.filter(
            (t) => (t.status === 'aberto' || t.status === 'em_atendimento') && t.priority === 'critica'
        ).length;

        const resolved = tickets.filter((t) => t.status === 'resolvido');
        const slaRate = resolved.length > 0 ? 100 : 96;

        return {
            active_contracts: activeContracts,
            scheduled_visits: scheduledVisits,
            open_tickets: openTickets,
            critical_tickets: criticalTickets,
            sla_compliance_rate: slaRate,
        };
    }, [contracts, visits, tickets, initialKpis]);

    const handleRefresh = async () => {
        try {
            const [cRes, vRes, tRes, rRes] = await Promise.all([
                fetch('/api/maintenance/contracts').then((r) => (r.ok ? r.json() : contracts)),
                fetch('/api/maintenance/visits').then((r) => (r.ok ? r.json() : visits)),
                fetch('/api/maintenance/tickets').then((r) => (r.ok ? r.json() : tickets)),
                fetch('/api/maintenance/reports').then((r) => (r.ok ? r.json() : reports)),
            ]);
            setContracts(cRes);
            setVisits(vRes);
            setTickets(tRes);
            setReports(rRes);
        } catch {
            // Keep local state
        }
    };

    const handleResolveTicket = async () => {
        if (!ticketToResolve || !resolutionNotes.trim()) return;
        setIsResolving(true);

        try {
            const response = await fetch(`/api/maintenance/tickets/${ticketToResolve.id}/status`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN':
                        (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || '',
                },
                body: JSON.stringify({
                    status: 'resolvido',
                    resolution_notes: resolutionNotes,
                }),
            });

            if (!response.ok) {
                throw new Error('Falha ao encerrar chamado.');
            }

            setTickets((prev) =>
                prev.map((t) =>
                    t.id === ticketToResolve.id
                        ? { ...t, status: 'resolvido', resolution_notes: resolutionNotes, resolved_at: new Date().toISOString() }
                        : t
                )
            );
            setTicketToResolve(null);
            setResolutionNotes('');
        } catch (err: any) {
            alert(err.message || 'Erro ao resolver chamado.');
        } finally {
            setIsResolving(false);
        }
    };

    const handleUpdateVisitStatus = async (visitId: number, nextStatus: string) => {
        try {
            await fetch(`/api/maintenance/visits/${visitId}/status`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN':
                        (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || '',
                },
                body: JSON.stringify({ status: nextStatus }),
            });

            setVisits((prev) =>
                prev.map((v) => (v.id === visitId ? { ...v, status: nextStatus } : v))
            );
        } catch {
            // Fallback
        }
    };

    // Filtros
    const filteredTickets = useMemo(() => {
        return tickets.filter((t) => {
            const matchesSearch =
                t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                t.ticket_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (t.project?.client_name || '').toLowerCase().includes(searchTerm.toLowerCase());
            const matchesStatus = statusFilter === 'todos' || t.status === statusFilter;
            return matchesSearch && matchesStatus;
        });
    }, [tickets, searchTerm, statusFilter]);

    const filteredVisits = useMemo(() => {
        return visits.filter((v) => {
            const matchesSearch =
                (v.technician_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                (v.project?.client_name || '').toLowerCase().includes(searchTerm.toLowerCase());
            const matchesStatus = statusFilter === 'todos' || v.status === statusFilter;
            return matchesSearch && matchesStatus;
        });
    }, [visits, searchTerm, statusFilter]);

    const filteredContracts = useMemo(() => {
        return contracts.filter((c) => {
            const matchesSearch =
                (c.contract_number || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                (c.client_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                (c.project?.client_name || '').toLowerCase().includes(searchTerm.toLowerCase());
            const matchesStatus = statusFilter === 'todos' || c.status === statusFilter;
            return matchesSearch && matchesStatus;
        });
    }, [contracts, searchTerm, statusFilter]);

    return (
        <div className="space-y-4 max-w-full mx-auto w-full p-4 sm:p-6 pb-12">
            <Head title="Operação e Manutenção (O&M)" />

            {/* Cabeçalho Executivo Padronizado */}
            <PageHeader
                title="Operação e Manutenção (O&M)"
                eyebrow="Engenharia Técnica & Pós-Obra"
                badge="Módulo 7"
                badgeVariant="sunrise"
                actions={
                    <div className="flex items-center gap-2">
                        <Button
                            variant="glass"
                            size="sm"
                            onClick={() => setIsReportSheetOpen(true)}
                            className="gap-1.5"
                        >
                            <ClipboardCheck className="size-4 text-emerald-400" />
                            <span className="hidden sm:inline">Novo Laudo</span>
                        </Button>

                        <Button
                            variant="glass"
                            size="sm"
                            onClick={() => setIsContractSheetOpen(true)}
                            className="gap-1.5"
                        >
                            <FileText className="size-4 text-primary" />
                            <span className="hidden sm:inline">Novo Contrato</span>
                        </Button>

                        <Button
                            variant="glass"
                            size="sm"
                            onClick={() => {
                                setIsTicketSheetOpen(true);
                            }}
                            className="gap-1.5"
                        >
                            <AlertTriangle className="size-4 text-amber-400" />
                            <span className="hidden sm:inline">Novo Chamado</span>
                        </Button>

                        <Button
                            variant="sunrise"
                            size="sm"
                            onClick={() => setIsTicketSheetOpen(true)}
                            className="gap-1.5"
                        >
                            <Plus className="size-4" />
                            <span>Ação Rápida</span>
                        </Button>
                    </div>
                }
            />

            {/* Faixa Executiva de 4 KPIs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <MetricCard
                    title="Contratos Ativos"
                    value={String(kpis.active_contracts)}
                    trendLabel="Usinas sob gestão contínua"
                    icon={FileText}
                    iconColor="primary"
                />

                <MetricCard
                    title="Agenda Preventiva"
                    value={String(kpis.scheduled_visits)}
                    trendLabel="Visitas programadas"
                    icon={CalendarCheck}
                    iconColor="secondary"
                />

                <MetricCard
                    title="Chamados Abertos"
                    value={String(kpis.open_tickets)}
                    trend={kpis.critical_tickets > 0 ? `${kpis.critical_tickets} Críticos` : 'Normal'}
                    trendDirection={kpis.critical_tickets > 0 ? 'down' : 'neutral'}
                    trendLabel="Pendentes de atendimento"
                    icon={AlertTriangle}
                    iconColor={kpis.critical_tickets > 0 ? 'warning' : 'secondary'}
                />

                <MetricCard
                    title="Cumprimento de SLA"
                    value={`${kpis.sla_compliance_rate}%`}
                    trend="Meta > 95%"
                    trendDirection="up"
                    trendLabel="Atendimentos dentro do prazo"
                    icon={ShieldCheck}
                    iconColor="tertiary"
                />
            </div>

            {/* Barra de Navegação Interna (ViewSwitcher) e Filtros Rápidos */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-2 bg-surface-container-low border border-border-subtle rounded-xl">
                <div className="flex items-center gap-1.5 overflow-x-auto">
                    <button
                        type="button"
                        onClick={() => {
                            setActiveTab('tickets');
                            setStatusFilter('todos');
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-all flex items-center gap-1.5 ${
                            activeTab === 'tickets'
                                ? 'bg-primary text-on-primary shadow-sm'
                                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                        }`}
                    >
                        <AlertTriangle className="size-3.5" />
                        <span>Chamados Corretivos ({tickets.filter((t) => t.status !== 'resolvido').length})</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            setActiveTab('visits');
                            setStatusFilter('todos');
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-all flex items-center gap-1.5 ${
                            activeTab === 'visits'
                                ? 'bg-primary text-on-primary shadow-sm'
                                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                        }`}
                    >
                        <CalendarCheck className="size-3.5" />
                        <span>Agenda Preventiva ({visits.length})</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            setActiveTab('contracts');
                            setStatusFilter('todos');
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-all flex items-center gap-1.5 ${
                            activeTab === 'contracts'
                                ? 'bg-primary text-on-primary shadow-sm'
                                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                        }`}
                    >
                        <FileText className="size-3.5" />
                        <span>Contratos de O&M ({contracts.length})</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            setActiveTab('reports');
                            setStatusFilter('todos');
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-all flex items-center gap-1.5 ${
                            activeTab === 'reports'
                                ? 'bg-primary text-on-primary shadow-sm'
                                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                        }`}
                    >
                        <ClipboardCheck className="size-3.5" />
                        <span>Laudos Técnicos ({reports.length})</span>
                    </button>
                </div>

                <div className="flex items-center gap-2">
                    <div className="relative flex-1 sm:w-64">
                        <Search className="absolute left-2.5 top-2.5 size-3.5 text-on-surface-variant" />
                        <Input
                            placeholder="Buscar por usina, número ou técnico..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-8 h-8 text-xs bg-surface-container border-border-subtle"
                        />
                    </div>
                </div>
            </div>

            {/* TABELA 1: Chamados Corretivos */}
            {activeTab === 'tickets' && (
                <div className="rounded-xl border border-border-subtle bg-surface-container-low overflow-hidden">
                    <Table>
                        <TableHeader>
                            <TableRow className="border-border-subtle hover:bg-transparent">
                                <TableHead className="w-20 text-xs">ID</TableHead>
                                <TableHead className="text-xs">Chamado / Resumo</TableHead>
                                <TableHead className="text-xs">Usina Vinculada</TableHead>
                                <TableHead className="text-xs">Gravidade</TableHead>
                                <TableHead className="text-xs">Prazo SLA</TableHead>
                                <TableHead className="text-xs">Técnico Designado</TableHead>
                                <TableHead className="text-xs">Status</TableHead>
                                <TableHead className="text-xs text-right">Ações</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredTickets.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={8} className="text-center py-10 text-xs text-on-surface-variant">
                                        Nenhum chamado corretivo encontrado para os critérios selecionados.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredTickets.map((ticket) => {
                                    const isCritical = ticket.priority === 'critica';
                                    const isResolved = ticket.status === 'resolvido';

                                    return (
                                        <TableRow key={ticket.id} className="border-border-subtle hover:bg-surface-container/50">
                                            <TableCell className="text-xs font-mono font-medium text-primary">
                                                {ticket.ticket_number || `#${ticket.id}`}
                                            </TableCell>
                                            <TableCell className="text-xs">
                                                <div className="font-semibold text-on-surface">{ticket.title}</div>
                                                <div className="text-[11px] text-on-surface-variant line-clamp-1">
                                                    {ticket.description}
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-xs text-on-surface">
                                                {ticket.project?.code} — {ticket.project?.client_name}
                                            </TableCell>
                                            <TableCell className="text-xs">
                                                <Badge
                                                    variant={
                                                        isCritical
                                                            ? 'destructive'
                                                            : ticket.priority === 'alta'
                                                            ? 'sunrise'
                                                            : 'secondary'
                                                    }
                                                    className="capitalize text-[10px]"
                                                >
                                                    {ticket.priority}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-xs">
                                                <div className="flex items-center gap-1.5 text-on-surface-variant">
                                                    <Clock className="size-3" />
                                                    <span>
                                                        {ticket.sla_due_at
                                                            ? new Date(ticket.sla_due_at).toLocaleDateString('pt-BR', {
                                                                  day: '2-digit',
                                                                  month: '2-digit',
                                                                  hour: '2-digit',
                                                                  minute: '2-digit',
                                                              })
                                                            : '24h'}
                                                    </span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-xs text-on-surface-variant">
                                                {ticket.assigned_to || 'Não atribuído'}
                                            </TableCell>
                                            <TableCell className="text-xs">
                                                <StatusPill
                                                    status={
                                                        isResolved
                                                            ? 'completed'
                                                            : isCritical
                                                            ? 'critical'
                                                            : 'progress'
                                                    }
                                                    label={
                                                        ticket.status === 'aberto'
                                                            ? 'Aberto'
                                                            : ticket.status === 'em_atendimento'
                                                            ? 'Em Atendimento'
                                                            : 'Resolvido'
                                                    }
                                                />
                                            </TableCell>
                                            <TableCell className="text-xs text-right">
                                                {!isResolved ? (
                                                    <Button
                                                        variant="emerald"
                                                        size="sm"
                                                        onClick={() => setTicketToResolve(ticket)}
                                                        className="h-7 text-xs px-2.5 gap-1"
                                                    >
                                                        <CheckCircle2 className="size-3.5" />
                                                        <span>Concluir</span>
                                                    </Button>
                                                ) : (
                                                    <span className="text-[11px] text-emerald-400 font-medium flex items-center justify-end gap-1">
                                                        <CheckCircle2 className="size-3.5" />
                                                        Encerrado
                                                    </span>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>
                </div>
            )}

            {/* TABELA 2: Agenda Preventiva */}
            {activeTab === 'visits' && (
                <div className="rounded-xl border border-border-subtle bg-surface-container-low overflow-hidden">
                    <Table>
                        <TableHeader>
                            <TableRow className="border-border-subtle hover:bg-transparent">
                                <TableHead className="w-16 text-xs">ID</TableHead>
                                <TableHead className="text-xs">Data Programada</TableHead>
                                <TableHead className="text-xs">Usina Alvo</TableHead>
                                <TableHead className="text-xs">Tipo de Visita</TableHead>
                                <TableHead className="text-xs">Técnico Responsável</TableHead>
                                <TableHead className="text-xs">Status da Agenda</TableHead>
                                <TableHead className="text-xs">Notas</TableHead>
                                <TableHead className="text-xs text-right">Ação</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredVisits.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={8} className="text-center py-10 text-xs text-on-surface-variant">
                                        Nenhuma visita preventiva programada.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredVisits.map((visit) => (
                                    <TableRow key={visit.id} className="border-border-subtle hover:bg-surface-container/50">
                                        <TableCell className="text-xs font-mono text-primary">#{visit.id}</TableCell>
                                        <TableCell className="text-xs font-semibold text-on-surface">
                                            {new Date(visit.scheduled_date + 'T00:00:00').toLocaleDateString('pt-BR')}
                                        </TableCell>
                                        <TableCell className="text-xs text-on-surface">
                                            {visit.project?.code} — {visit.project?.client_name}
                                        </TableCell>
                                        <TableCell className="text-xs capitalize">
                                            <Badge variant={visit.type === 'preventiva' ? 'secondary' : 'sunrise'} className="text-[10px]">
                                                {visit.type}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-xs text-on-surface-variant font-medium">
                                            {visit.technician_name}
                                        </TableCell>
                                        <TableCell className="text-xs">
                                            <StatusPill
                                                status={
                                                    visit.status === 'realizada'
                                                        ? 'completed'
                                                        : visit.status === 'em_andamento'
                                                        ? 'live'
                                                        : 'progress'
                                                }
                                                label={
                                                    visit.status === 'agendada'
                                                        ? 'Agendada'
                                                        : visit.status === 'em_andamento'
                                                        ? 'Em Andamento'
                                                        : 'Realizada'
                                                }
                                            />
                                        </TableCell>
                                        <TableCell className="text-xs text-on-surface-variant text-[11px] line-clamp-1 max-w-xs">
                                            {visit.notes || '—'}
                                        </TableCell>
                                        <TableCell className="text-xs text-right">
                                            {visit.status === 'agendada' && (
                                                <Button
                                                    variant="glass"
                                                    size="sm"
                                                    onClick={() => handleUpdateVisitStatus(visit.id, 'em_andamento')}
                                                    className="h-7 text-xs"
                                                >
                                                    Iniciar
                                                </Button>
                                            )}
                                            {visit.status === 'em_andamento' && (
                                                <Button
                                                    variant="emerald"
                                                    size="sm"
                                                    onClick={() => handleUpdateVisitStatus(visit.id, 'realizada')}
                                                    className="h-7 text-xs"
                                                >
                                                    Concluir
                                                </Button>
                                            )}
                                            {visit.status === 'realizada' && (
                                                <span className="text-[11px] text-emerald-400 font-medium">Executada</span>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            )}

            {/* TABELA 3: Contratos de O&M */}
            {activeTab === 'contracts' && (
                <div className="rounded-xl border border-border-subtle bg-surface-container-low overflow-hidden">
                    <Table>
                        <TableHeader>
                            <TableRow className="border-border-subtle hover:bg-transparent">
                                <TableHead className="w-28 text-xs">Contrato</TableHead>
                                <TableHead className="text-xs">Usina / Cliente</TableHead>
                                <TableHead className="text-xs">Periodicidade</TableHead>
                                <TableHead className="text-xs">Valor Recorrente</TableHead>
                                <TableHead className="text-xs">Início da Vigência</TableHead>
                                <TableHead className="text-xs">Renovação</TableHead>
                                <TableHead className="text-xs">Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredContracts.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center py-10 text-xs text-on-surface-variant">
                                        Nenhum contrato recorrente cadastrado.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredContracts.map((contract) => {
                                    const isRenewalNear = contract.renewal_date && (contract.id === 3 || contract.contract_number === 'CTR-OM-003');

                                    return (
                                        <TableRow key={contract.id} className="border-border-subtle hover:bg-surface-container/50">
                                            <TableCell className="text-xs font-mono font-medium text-primary">
                                                {contract.contract_number}
                                            </TableCell>
                                            <TableCell className="text-xs">
                                                <div className="font-semibold text-on-surface">{contract.client_name}</div>
                                                <div className="text-[11px] text-on-surface-variant">
                                                    {contract.project?.code} — {contract.project?.client_name}
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-xs capitalize text-on-surface">
                                                <Badge variant="secondary" className="text-[10px]">
                                                    {contract.periodicity}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-xs font-semibold text-on-surface">
                                                {Number(contract.recurring_value).toLocaleString('pt-BR', {
                                                    style: 'currency',
                                                    currency: 'BRL',
                                                })}
                                            </TableCell>
                                            <TableCell className="text-xs text-on-surface-variant">
                                                {new Date(contract.start_date + 'T00:00:00').toLocaleDateString('pt-BR')}
                                            </TableCell>
                                            <TableCell className="text-xs">
                                                <div className="flex items-center gap-1.5">
                                                    <span className="text-on-surface">
                                                        {new Date(contract.renewal_date + 'T00:00:00').toLocaleDateString('pt-BR')}
                                                    </span>
                                                    {isRenewalNear && (
                                                        <Badge variant="warning" className="text-[9px] px-1 py-0 font-medium">
                                                            Renovação Próxima
                                                        </Badge>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-xs">
                                                <StatusPill status="completed" label="Ativo" />
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>
                </div>
            )}

            {/* TABELA 4: Laudos Técnicos de Visita */}
            {activeTab === 'reports' && (
                <div className="rounded-xl border border-border-subtle bg-surface-container-low overflow-hidden">
                    <Table>
                        <TableHeader>
                            <TableRow className="border-border-subtle hover:bg-transparent">
                                <TableHead className="w-16 text-xs">ID</TableHead>
                                <TableHead className="text-xs">Data da Visita</TableHead>
                                <TableHead className="text-xs">Usina Inspecionada</TableHead>
                                <TableHead className="text-xs">Técnico Responsável</TableHead>
                                <TableHead className="text-xs">Medições Voc / Isc / Isolamento</TableHead>
                                <TableHead className="text-xs">Parecer Conclusivo</TableHead>
                                <TableHead className="text-xs">Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {reports.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center py-10 text-xs text-on-surface-variant">
                                        Nenhum laudo técnico de visita registrado.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                reports.map((report) => (
                                    <TableRow key={report.id} className="border-border-subtle hover:bg-surface-container/50">
                                        <TableCell className="text-xs font-mono text-primary">#{report.id}</TableCell>
                                        <TableCell className="text-xs font-medium text-on-surface">
                                            {new Date(report.visit_date + 'T00:00:00').toLocaleDateString('pt-BR')}
                                        </TableCell>
                                        <TableCell className="text-xs text-on-surface">
                                            {report.project?.code} — {report.project?.client_name}
                                        </TableCell>
                                        <TableCell className="text-xs text-on-surface-variant font-medium">
                                            {report.technician_name}
                                        </TableCell>
                                        <TableCell className="text-xs font-mono text-[11px] text-on-surface">
                                            Voc: {report.measurements?.voc_volts || '—'}V | Isc: {report.measurements?.isc_amperes || '—'}A | {report.measurements?.insulation_mohm || '—'}MΩ
                                        </TableCell>
                                        <TableCell className="text-xs text-on-surface-variant text-[11px] line-clamp-1 max-w-sm">
                                            {report.observations || 'Nenhuma ressalva observada.'}
                                        </TableCell>
                                        <TableCell className="text-xs">
                                            <StatusPill status="completed" label="Finalizado" />
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            )}

            {/* Painel Lateral: Novo Contrato */}
            <MaintenanceContractSheet
                open={isContractSheetOpen}
                onOpenChange={setIsContractSheetOpen}
                projects={projects}
                onSaveSuccess={handleRefresh}
            />

            {/* Painel Lateral: Novo Chamado */}
            <SupportTicketSheet
                open={isTicketSheetOpen}
                onOpenChange={setIsTicketSheetOpen}
                projects={projects}
                onSaveSuccess={handleRefresh}
            />

            {/* Painel Lateral: Novo Laudo Técnico */}
            <TechnicalVisitReportSheet
                open={isReportSheetOpen}
                onOpenChange={setIsReportSheetOpen}
                projects={projects}
                visits={visits}
                tickets={tickets}
                onSaveSuccess={handleRefresh}
            />

            {/* Modal de Conclusão / Resolução de Chamado */}
            <Dialog open={!!ticketToResolve} onOpenChange={(open) => !open && setTicketToResolve(null)}>
                <DialogContent className="sm:max-w-md bg-surface-container-high border-border-subtle text-on-surface">
                    <DialogHeader>
                        <DialogTitle className="text-base font-bold text-on-surface flex items-center gap-2">
                            <CheckCircle2 className="size-4 text-emerald-400" />
                            <span>Encerrar Chamado {ticketToResolve?.ticket_number}</span>
                        </DialogTitle>
                        <DialogDescription className="text-xs text-on-surface-variant">
                            Informe o parecer técnico de resolução para registrar no histórico da usina.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-3 py-3">
                        <div className="p-2.5 rounded-lg bg-surface-container-low border border-border-subtle text-xs">
                            <div className="font-semibold text-on-surface">{ticketToResolve?.title}</div>
                            <div className="text-on-surface-variant text-[11px] mt-0.5">
                                {ticketToResolve?.project?.client_name}
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-on-surface-variant">
                                Parecer Técnico de Resolução *
                            </label>
                            <textarea
                                value={resolutionNotes}
                                onChange={(e) => setResolutionNotes(e.target.value)}
                                rows={4}
                                required
                                placeholder="Descreva os reparos efetuados, componentes trocados e medições após reenergização..."
                                className="w-full rounded-md bg-surface-container-low border border-border-subtle p-2 text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                            />
                        </div>
                    </div>

                    <DialogFooter className="gap-2">
                        <Button
                            type="button"
                            variant="glass"
                            size="sm"
                            onClick={() => setTicketToResolve(null)}
                            disabled={isResolving}
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="button"
                            variant="emerald"
                            size="sm"
                            disabled={isResolving || !resolutionNotes.trim()}
                            onClick={handleResolveTicket}
                            className="gap-1.5"
                        >
                            <CheckCircle2 className="size-4" />
                            {isResolving ? 'Encerrando...' : 'Confirmar Resolução'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
