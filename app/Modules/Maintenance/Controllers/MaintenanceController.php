<?php

namespace App\Modules\Maintenance\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Maintenance\Models\MaintenanceContract;
use App\Modules\Maintenance\Models\MaintenanceVisit;
use App\Modules\Maintenance\Models\SupportTicket;
use App\Modules\Maintenance\Models\TechnicalVisitReport;
use App\Modules\Projects\Models\Project;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MaintenanceController extends Controller
{
    /**
     * Página principal do módulo Operação e Manutenção.
     */
    public function index(Request $request): Response
    {
        $contracts = MaintenanceContract::with('project:id,code,client_name,power_kwp')
            ->latest()
            ->get();

        $visits = MaintenanceVisit::with(['project:id,code,client_name', 'contract:id,contract_number'])
            ->orderBy('scheduled_date', 'asc')
            ->get();

        $tickets = SupportTicket::with('project:id,code,client_name')
            ->latest()
            ->get();

        $reports = TechnicalVisitReport::with(['project:id,code,client_name', 'visit:id,scheduled_date', 'ticket:id,ticket_number'])
            ->latest()
            ->get();

        $projects = Project::select('id', 'code', 'client_name', 'power_kwp', 'status')->get();

        $kpis = $this->calculateKpis();

        return Inertia::render('Maintenance/Index', [
            'contracts' => $contracts,
            'visits' => $visits,
            'tickets' => $tickets,
            'reports' => $reports,
            'projects' => $projects,
            'kpis' => $kpis,
        ]);
    }

    /**
     * Listagem de contratos (JSON).
     */
    public function contracts(): JsonResponse
    {
        $contracts = MaintenanceContract::with('project:id,code,client_name')->latest()->get();

        return response()->json($contracts);
    }

    /**
     * Cadastro de contrato de O&M.
     */
    public function storeContract(Request $request): JsonResponse|RedirectResponse
    {
        $validated = $request->validate([
            'project_id' => 'required|exists:projects,id',
            'client_name' => 'required|string|max:255',
            'periodicity' => 'required|string|in:mensal,trimestral,semestral,anual',
            'scope' => 'nullable|array',
            'recurring_value' => 'required|numeric|min:0',
            'start_date' => 'required|date',
            'notes' => 'nullable|string',
        ]);

        $startDate = Carbon::parse($validated['start_date']);
        $renewalDate = match ($validated['periodicity']) {
            'mensal' => (clone $startDate)->addMonth(),
            'trimestral' => (clone $startDate)->addMonths(3),
            'semestral' => (clone $startDate)->addMonths(6),
            'anual' => (clone $startDate)->addYear(),
            default => (clone $startDate)->addMonths(3),
        };

        $contractCount = MaintenanceContract::count();
        $contractNumber = 'CTR-OM-'.str_pad((string) ($contractCount + 1), 3, '0', STR_PAD_LEFT);

        $contract = MaintenanceContract::create([
            'project_id' => $validated['project_id'],
            'contract_number' => $contractNumber,
            'client_name' => $validated['client_name'],
            'periodicity' => $validated['periodicity'],
            'scope' => $validated['scope'] ?? [
                'lavagem_modulos',
                'termografia',
                'reaperto_conexoes',
                'testes_isolamento',
            ],
            'recurring_value' => (float) $validated['recurring_value'],
            'start_date' => $startDate->toDateString(),
            'renewal_date' => $renewalDate->toDateString(),
            'status' => 'ativo',
            'notes' => $validated['notes'] ?? null,
        ]);

        if ($request->wantsJson()) {
            return response()->json($contract, 201);
        }

        return redirect()->back()->with('success', 'Contrato de O&M cadastrado com sucesso.');
    }

    /**
     * Listagem de visitas (JSON).
     */
    public function visits(): JsonResponse
    {
        $visits = MaintenanceVisit::with(['project:id,code,client_name', 'contract:id,contract_number'])
            ->orderBy('scheduled_date', 'asc')
            ->get();

        return response()->json($visits);
    }

    /**
     * Agendamento de visita de manutenção.
     */
    public function storeVisit(Request $request): JsonResponse|RedirectResponse
    {
        $validated = $request->validate([
            'project_id' => 'required|exists:projects,id',
            'contract_id' => 'nullable|exists:maintenance_contracts,id',
            'type' => 'required|string|in:preventiva,corretiva',
            'scheduled_date' => 'required|date',
            'technician_name' => 'required|string|max:255',
            'notes' => 'nullable|string',
        ]);

        $visit = MaintenanceVisit::create([
            'project_id' => $validated['project_id'],
            'contract_id' => $validated['contract_id'] ?? null,
            'type' => $validated['type'],
            'scheduled_date' => $validated['scheduled_date'],
            'technician_name' => $validated['technician_name'],
            'status' => 'agendada',
            'notes' => $validated['notes'] ?? null,
        ]);

        if ($request->wantsJson()) {
            return response()->json($visit, 201);
        }

        return redirect()->back()->with('success', 'Visita agendada com sucesso.');
    }

    /**
     * Atualização de status da visita.
     */
    public function updateVisitStatus(Request $request, MaintenanceVisit $visit): JsonResponse|RedirectResponse
    {
        $validated = $request->validate([
            'status' => 'required|string|in:agendada,em_andamento,realizada,cancelada',
        ]);

        $visit->update(['status' => $validated['status']]);

        if ($request->wantsJson()) {
            return response()->json($visit);
        }

        return redirect()->back()->with('success', 'Status da visita atualizado.');
    }

    /**
     * Listagem de chamados (JSON).
     */
    public function tickets(): JsonResponse
    {
        $tickets = SupportTicket::with('project:id,code,client_name')->latest()->get();

        return response()->json($tickets);
    }

    /**
     * Abertura de chamado corretivo com cálculo automático de SLA.
     */
    public function storeTicket(Request $request): JsonResponse|RedirectResponse
    {
        $validated = $request->validate([
            'project_id' => 'required|exists:projects,id',
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'origin_channel' => 'required|string|in:whatsapp,telefone,email,monitoramento',
            'priority' => 'required|string|in:baixa,media,alta,critica',
            'assigned_to' => 'nullable|string|max:255',
        ]);

        $slaDueAt = SupportTicket::calculateSlaDueAt($validated['priority']);
        $ticketCount = SupportTicket::count();
        $ticketNumber = 'CH-'.str_pad((string) ($ticketCount + 1), 3, '0', STR_PAD_LEFT);

        $ticket = SupportTicket::create([
            'project_id' => $validated['project_id'],
            'ticket_number' => $ticketNumber,
            'title' => $validated['title'],
            'description' => $validated['description'],
            'origin_channel' => $validated['origin_channel'],
            'priority' => $validated['priority'],
            'sla_due_at' => $slaDueAt,
            'assigned_to' => $validated['assigned_to'] ?? null,
            'status' => 'aberto',
        ]);

        if ($request->wantsJson()) {
            return response()->json($ticket, 201);
        }

        return redirect()->back()->with('success', 'Chamado corretivo aberto com sucesso.');
    }

    /**
     * Atualização de status e encerramento de chamado.
     */
    public function updateTicketStatus(Request $request, SupportTicket $ticket): JsonResponse|RedirectResponse
    {
        $validated = $request->validate([
            'status' => 'required|string|in:aberto,em_atendimento,resolvido,cancelado',
            'resolution_notes' => 'required_if:status,resolvido|nullable|string',
        ]);

        $data = ['status' => $validated['status']];

        if ($validated['status'] === 'resolvido') {
            $data['resolution_notes'] = $validated['resolution_notes'] ?? null;
            $data['resolved_at'] = Carbon::now();
        }

        $ticket->update($data);

        if ($request->wantsJson()) {
            return response()->json($ticket);
        }

        return redirect()->back()->with('success', 'Chamado atualizado com sucesso.');
    }

    /**
     * Listagem de relatórios técnicos de visita (JSON).
     */
    public function reports(): JsonResponse
    {
        $reports = TechnicalVisitReport::with(['project:id,code,client_name', 'visit:id,scheduled_date', 'ticket:id,ticket_number'])
            ->latest()
            ->get();

        return response()->json($reports);
    }

    /**
     * Registro de relatório técnico de visita (Laudo).
     */
    public function storeReport(Request $request): JsonResponse|RedirectResponse
    {
        $validated = $request->validate([
            'project_id' => 'required|exists:projects,id',
            'visit_id' => 'nullable|exists:maintenance_visits,id',
            'ticket_id' => 'nullable|exists:support_tickets,id',
            'technician_name' => 'required|string|max:255',
            'visit_date' => 'required|date',
            'checklist' => 'required|array',
            'measurements' => 'nullable|array',
            'observations' => 'nullable|string',
            'status' => 'nullable|string|in:rascunho,finalizado',
        ]);

        $report = TechnicalVisitReport::create([
            'project_id' => $validated['project_id'],
            'visit_id' => $validated['visit_id'] ?? null,
            'ticket_id' => $validated['ticket_id'] ?? null,
            'technician_name' => $validated['technician_name'],
            'visit_date' => $validated['visit_date'],
            'checklist' => $validated['checklist'],
            'measurements' => $validated['measurements'] ?? [],
            'observations' => $validated['observations'] ?? null,
            'status' => $validated['status'] ?? 'finalizado',
        ]);

        // Se a visita vinculada foi finalizada com sucesso
        if (! empty($validated['visit_id']) && ($validated['status'] ?? 'finalizado') === 'finalizado') {
            MaintenanceVisit::where('id', $validated['visit_id'])->update(['status' => 'realizada']);
        }

        // Se o chamado vinculado foi finalizado com o laudo
        if (! empty($validated['ticket_id']) && ($validated['status'] ?? 'finalizado') === 'finalizado') {
            SupportTicket::where('id', $validated['ticket_id'])->update([
                'status' => 'resolvido',
                'resolved_at' => Carbon::now(),
                'resolution_notes' => 'Encerrado com emissão do laudo técnico de visita.',
            ]);
        }

        if ($request->wantsJson()) {
            return response()->json($report, 201);
        }

        return redirect()->back()->with('success', 'Relatório técnico de visita registrado com sucesso.');
    }

    /**
     * KPIs executivos de O&M.
     */
    public function kpis(): JsonResponse
    {
        return response()->json($this->calculateKpis());
    }

    /**
     * Cálculo consolidado de indicadores de O&M.
     */
    private function calculateKpis(): array
    {
        $activeContracts = MaintenanceContract::where('status', 'ativo')->count();
        $scheduledVisits = MaintenanceVisit::whereIn('status', ['agendada', 'em_andamento'])->count();
        $openTickets = SupportTicket::whereIn('status', ['aberto', 'em_atendimento'])->count();

        $criticalTickets = SupportTicket::whereIn('status', ['aberto', 'em_atendimento'])
            ->where(function ($query) {
                $query->where('priority', 'critica')
                    ->orWhere('sla_due_at', '<', Carbon::now());
            })
            ->count();

        $resolvedTickets = SupportTicket::where('status', 'resolvido')->get();
        if ($resolvedTickets->count() > 0) {
            $withinSla = $resolvedTickets->filter(function ($t) {
                return $t->resolved_at && $t->sla_due_at && Carbon::parse($t->resolved_at)->lessThanOrEqualTo(Carbon::parse($t->sla_due_at));
            })->count();
            $slaRate = round(($withinSla / $resolvedTickets->count()) * 100);
        } else {
            $slaRate = 100;
        }

        return [
            'active_contracts' => $activeContracts,
            'scheduled_visits' => $scheduledVisits,
            'open_tickets' => $openTickets,
            'critical_tickets' => $criticalTickets,
            'sla_compliance_rate' => $slaRate,
        ];
    }
}
