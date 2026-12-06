<?php

namespace App\Http\Controllers;

use App\Models\TeamInvitation;
use App\Modules\Crm\Models\Opportunity;
use App\Modules\Inventory\Models\InventoryItem;
use App\Modules\Maintenance\Models\MaintenanceContract;
use App\Modules\Maintenance\Models\SupportTicket;
use App\Modules\Projects\Models\Project;
use App\Modules\Tooling\Models\Tool;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $email = strtolower($request->user()->email);

        $pendingInvitations = TeamInvitation::query()
            ->with(['inviter', 'team'])
            ->whereRaw('LOWER(email) = ?', [$email])
            ->whereNull('accepted_at')
            ->where(fn ($query) => $query
                ->whereNull('expires_at')
                ->orWhere('expires_at', '>=', now()))
            ->latest()
            ->get()
            ->map(fn (TeamInvitation $invitation) => [
                'code' => $invitation->code,
                'inviterName' => $invitation->inviter->name,
                'team' => [
                    'name' => $invitation->team->name,
                    'slug' => $invitation->team->slug,
                ],
            ]);

        // 1. Usinas & Projetos ativos (não arquivados)
        $activeProjects = Project::query()
            ->where('is_archived', false)
            ->with('milestones:id,project_id,progress_percentage')
            ->get(['id', 'power_kwp', 'status', 'checklist']);

        $projectsCount = $activeProjects->count();
        $totalPowerKwp = round((float) $activeProjects->sum('power_kwp'), 1);

        // 2. Avanço físico médio calculado somente sobre usinas ativas (checklist da usina ou marcos do RDO)
        $projectProgressValues = $activeProjects
            ->map(function (Project $project): ?float {
                if (is_array($project->checklist) && count($project->checklist) > 0) {
                    $doneCount = collect($project->checklist)
                        ->filter(fn ($item): bool => is_array($item) && ! empty($item['done']))
                        ->count();

                    return ($doneCount / count($project->checklist)) * 100.0;
                }

                if ($project->milestones->isNotEmpty()) {
                    return (float) $project->milestones->avg('progress_percentage');
                }

                return null;
            })
            ->filter(fn (?float $value): bool => $value !== null)
            ->values();

        $avgProgress = $projectProgressValues->isNotEmpty()
            ? round((float) $projectProgressValues->avg(), 1)
            : 0.0;

        // 3. CRM: oportunidades ativas (não arquivadas e não perdidas) e kWp em negociação (espelhado no Crm/Index)
        $nonArchivedOpportunities = Opportunity::query()
            ->where('is_archived', false)
            ->get(['stage', 'estimated_kwp', 'estimated_value']);

        $activeOpportunities = $nonArchivedOpportunities
            ->filter(fn (Opportunity $op): bool => $op->stage !== 'Perdido');

        $inNegotiationOpportunities = $activeOpportunities
            ->filter(fn (Opportunity $op): bool => $op->stage !== 'Contrato Assinado');

        $opportunitiesCount = $activeOpportunities->count();
        $pipelineKwp = round((float) $inNegotiationOpportunities->sum('estimated_kwp'), 1);

        // 4. Almoxarifado, Ferramentaria e O&M (dados reais)
        $inventoryItemsCount = InventoryItem::count();
        $criticalInventoryCount = InventoryItem::where('minimum_quantity', '>', 0)
            ->whereColumn('current_quantity', '<=', 'minimum_quantity')
            ->count();
        $toolsInFieldCount = Tool::where('status', 'in_field')->count();
        $toolsTotalCount = Tool::count();
        $openTicketsCount = SupportTicket::whereNotIn('status', ['resolved', 'closed'])->count();
        $activeContractsCount = MaintenanceContract::where('status', 'active')->count();

        return Inertia::render('dashboard', [
            'pendingInvitations' => $pendingInvitations,
            'stats' => [
                'projectsCount' => $projectsCount,
                'totalPowerKwp' => $totalPowerKwp,
                'opportunitiesCount' => $opportunitiesCount,
                'pipelineKwp' => $pipelineKwp,
                'avgMilestoneProgress' => $avgProgress,
                'inventoryItemsCount' => $inventoryItemsCount,
                'criticalInventoryCount' => $criticalInventoryCount,
                'toolsInFieldCount' => $toolsInFieldCount,
                'toolsTotalCount' => $toolsTotalCount,
                'openTicketsCount' => $openTicketsCount,
                'activeContractsCount' => $activeContractsCount,
            ],
        ]);
    }
}
