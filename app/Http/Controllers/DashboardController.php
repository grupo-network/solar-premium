<?php

namespace App\Http\Controllers;

use App\Models\TeamInvitation;
use App\Modules\Construction\Models\ConstructionMilestone;
use App\Modules\Crm\Models\Opportunity;
use App\Modules\Inventory\Models\InventoryItem;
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

        $projectsCount = Project::count();
        $totalPowerKwp = round((float) Project::sum('power_kwp'), 1);
        $activeOpportunities = Opportunity::where('is_archived', false)->get(['estimated_kwp', 'estimated_value']);
        $pipelineKwp = round((float) $activeOpportunities->sum('estimated_kwp'), 1);
        $avgProgress = round((float) (ConstructionMilestone::avg('progress_percentage') ?? 0), 1);
        $criticalInventoryCount = InventoryItem::where('minimum_quantity', '>', 0)
            ->whereColumn('current_quantity', '<=', 'minimum_quantity')
            ->count();
        $toolsInFieldCount = Tool::where('status', 'in_field')->count();

        return Inertia::render('dashboard', [
            'pendingInvitations' => $pendingInvitations,
            'stats' => [
                'projectsCount' => $projectsCount,
                'totalPowerKwp' => $totalPowerKwp,
                'opportunitiesCount' => $activeOpportunities->count(),
                'pipelineKwp' => $pipelineKwp,
                'avgMilestoneProgress' => $avgProgress,
                'criticalInventoryCount' => $criticalInventoryCount,
                'toolsInFieldCount' => $toolsInFieldCount,
            ],
        ]);
    }
}
