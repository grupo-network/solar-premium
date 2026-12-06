<?php

use App\Http\Controllers\Admin\UserManagementController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\Teams\TeamInvitationController;
use App\Modules\Construction\Controllers\RdoController;
use App\Modules\Crm\Controllers\CrmController;
use App\Modules\Inventory\Controllers\InventoryItemController;
use App\Modules\Inventory\Controllers\InventoryMovementController;
use App\Modules\Maintenance\Controllers\MaintenanceController;
use App\Modules\Projects\Controllers\ProjectController;
use App\Modules\Tooling\Controllers\ResponsibilityTermController;
use App\Modules\Tooling\Controllers\ToolController;
use App\Support\AccessControl;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// Redirecionamento da Raiz (Visitantes para /login, Autenticados para o primeiro módulo acessível)
Route::get('/', function (Request $request) {
    if ($request->user()) {
        return redirect(AccessControl::homePathForUser($request->user()));
    }

    return redirect()->route('login');
})->name('home');

// Acesso Direto de Demonstração Visual (Restrito a ambiente local/testes — desabilitado em produção)
if (! app()->isProduction()) {
    Route::prefix('demo')->group(function () {
        Route::get('projects', [ProjectController::class, 'page'])->name('demo.projects');
        Route::get('crm', [CrmController::class, 'page'])->name('demo.crm');
        Route::get('rdo', [RdoController::class, 'page'])->name('demo.rdo');
        Route::get('inventory', [InventoryItemController::class, 'page'])->name('demo.inventory');
        Route::get('tools', [ToolController::class, 'page'])->name('demo.tools');
        Route::get('maintenance', [MaintenanceController::class, 'index'])->name('demo.maintenance');
        Route::get('users', [UserManagementController::class, 'index'])->name('demo.users');
    });
}

// Redirecionamento 301 Permanente de Rotas Legadas com Slug do Time para URLs Limpas
Route::get('{current_team}/{path}', function (string $currentTeam, string $path) {
    return redirect("/{$path}", 301);
})->where('path', 'dashboard|projects|crm|construction/rdo|inventory|tools|maintenance|users');

// =========================================================================
// Módulos Autenticados com Controle de Acesso Baseado em Perfis (RBAC)
// =========================================================================
Route::middleware(['auth', 'verified', 'role'])->group(function () {
    // Dashboard Operacional (Acesso Geral para todos os colaboradores ativos)
    Route::get('dashboard', DashboardController::class)->name('dashboard');

    // 1. Gestão de Usuários (Super Admin Exclusivo)
    Route::middleware('role:super_admin')->group(function () {
        Route::get('users', [UserManagementController::class, 'index'])->name('users.index');
        Route::post('users', [UserManagementController::class, 'store'])->name('users.store');
        Route::put('users/{user}', [UserManagementController::class, 'update'])->name('users.update');
        Route::delete('users/{user}', [UserManagementController::class, 'destroy'])->name('users.destroy');
    });

    // 2. Comercial & CRM (Super Admin e Comercial)
    Route::middleware('role:commercial,super_admin')->group(function () {
        Route::get('crm', [CrmController::class, 'page'])->name('crm.index');
    });

    // 3. Usinas & Projetos (Super Admin, Engenharia e Comercial)
    Route::middleware('role:engineer,commercial,super_admin')->group(function () {
        Route::get('projects', [ProjectController::class, 'page'])->name('projects.index');
    });

    // 4. Obras & Campo / O&M (Super Admin, Engenharia e Operador de Campo)
    Route::middleware('role:engineer,field_operator,super_admin')->group(function () {
        Route::get('construction/rdo', [RdoController::class, 'page'])->name('construction.rdo');
        Route::get('maintenance', [MaintenanceController::class, 'index'])->name('maintenance.index');
    });

    // 6. Administrativo: Almoxarifado & Ferramentaria (Super Admin e Administrativo)
    Route::middleware('role:administrative,super_admin')->group(function () {
        Route::get('inventory', [InventoryItemController::class, 'page'])->name('inventory.index');
        Route::get('tools', [ToolController::class, 'page'])->name('tools.index');
    });

    // Convites de Time
    Route::post('invitations/{invitation}/accept', [TeamInvitationController::class, 'accept'])->name('invitations.accept');
    Route::delete('invitations/{invitation}', [TeamInvitationController::class, 'decline'])->name('invitations.decline');
});

// Impressão / Exportação PDF A4 de Proposta Técnico-Comercial do CRM
Route::get('crm/opportunities/{opportunity}/proposals/{proposal}/print', [CrmController::class, 'printProposal'])
    ->name('crm.proposals.print');

// APIs RESTful para CRM, Projetos, RDO, Almoxarifado, Ferramentaria e O&M
Route::prefix('api')->group(function () {
    // CRM & Oportunidades + Propostas + Anexos Cloudflare R2
    Route::get('crm/opportunities', [CrmController::class, 'index'])->name('api.crm.opportunities.index');
    Route::post('crm/opportunities', [CrmController::class, 'store'])->name('api.crm.opportunities.store');
    Route::put('crm/opportunities/{opportunity}', [CrmController::class, 'update'])->name('api.crm.opportunities.update');
    Route::patch('crm/opportunities/{opportunity}/stage', [CrmController::class, 'updateStage'])->name('api.crm.opportunities.stage');
    Route::patch('crm/opportunities/{opportunity}/archive', [CrmController::class, 'toggleArchive'])->name('api.crm.opportunities.archive');
    Route::post('crm/opportunities/{opportunity}/activities', [CrmController::class, 'storeActivity'])->name('api.crm.opportunities.activities.store');
    Route::post('crm/opportunities/{opportunity}/proposals', [CrmController::class, 'storeProposal'])->name('api.crm.opportunities.proposals.store');
    Route::put('crm/opportunities/{opportunity}/proposals/{proposal}', [CrmController::class, 'updateProposal'])->name('api.crm.opportunities.proposals.update');
    Route::patch('crm/opportunities/{opportunity}/proposals/{proposal}/approve', [CrmController::class, 'approveProposal'])->name('api.crm.opportunities.proposals.approve');
    Route::delete('crm/opportunities/{opportunity}/proposals/{proposal}', [CrmController::class, 'deleteProposal'])->name('api.crm.opportunities.proposals.destroy');
    Route::post('crm/opportunities/{opportunity}/attachments/presign', [CrmController::class, 'presignAttachment'])->name('api.crm.opportunities.attachments.presign');
    Route::post('crm/opportunities/{opportunity}/attachments/confirm', [CrmController::class, 'confirmAttachment'])->name('api.crm.opportunities.attachments.confirm');
    Route::post('crm/opportunities/{opportunity}/attachments', [CrmController::class, 'uploadAttachment'])->name('api.crm.opportunities.attachments.store');
    Route::get('crm/opportunities/{opportunity}/attachments/{attachment}', [CrmController::class, 'downloadAttachment'])->name('api.crm.opportunities.attachments.show');
    Route::delete('crm/opportunities/{opportunity}/attachments/{attachment}', [CrmController::class, 'deleteAttachment'])->name('api.crm.opportunities.attachments.destroy');

    // Usinas & Projetos + Configurações + Anexos Cloudflare R2
    Route::get('projects', [ProjectController::class, 'index'])->name('api.projects.index');
    Route::get('projects/settings', [ProjectController::class, 'getSettings'])->name('api.projects.settings.show');
    Route::put('projects/settings', [ProjectController::class, 'updateSettings'])->name('api.projects.settings.update');
    Route::post('projects', [ProjectController::class, 'store'])->name('api.projects.store');
    Route::put('projects/{project}', [ProjectController::class, 'update'])->name('api.projects.update');
    Route::patch('projects/{project}/status', [ProjectController::class, 'transition'])->name('api.projects.status');
    Route::patch('projects/{project}/archive', [ProjectController::class, 'toggleArchive'])->name('api.projects.archive');
    Route::post('projects/{project}/activities', [ProjectController::class, 'storeActivity'])->name('api.projects.activities.store');
    Route::post('projects/{project}/attachments/presign', [ProjectController::class, 'presignAttachment'])->name('api.projects.attachments.presign');
    Route::post('projects/{project}/attachments/confirm', [ProjectController::class, 'confirmAttachment'])->name('api.projects.attachments.confirm');
    Route::post('projects/{project}/attachments', [ProjectController::class, 'uploadAttachment'])->name('api.projects.attachments.store');
    Route::get('projects/{project}/attachments/{attachment}', [ProjectController::class, 'downloadAttachment'])->name('api.projects.attachments.show');
    Route::delete('projects/{project}/attachments/{attachment}', [ProjectController::class, 'deleteAttachment'])->name('api.projects.attachments.destroy');

    // Diário de Obra (RDO) + Fotos Cloudflare R2
    Route::post('construction/rdo/photos/presign', [RdoController::class, 'presignPhoto'])->name('api.construction.rdo.photos.presign');
    Route::post('construction/rdo', [RdoController::class, 'submit'])->name('api.construction.rdo.submit');
    Route::post('construction/rdo/{report}/review', [RdoController::class, 'review'])->name('api.construction.rdo.review');
    Route::get('construction/rdo/{report}/photos/{photo}', [RdoController::class, 'downloadPhoto'])->name('api.construction.rdo.photos.show');
    Route::patch('construction/milestones/{milestone}', [RdoController::class, 'updateMilestone'])->name('api.construction.milestones.update');

    // Insumos e Movimentações de Estoque
    Route::get('inventory/items', [InventoryItemController::class, 'index'])->name('api.inventory.items.index');
    Route::post('inventory/items', [InventoryItemController::class, 'store'])->name('api.inventory.items.store');
    Route::put('inventory/items/{item}', [InventoryItemController::class, 'update'])->name('api.inventory.items.update');
    Route::get('inventory/items/{item}/thumbnail', [InventoryItemController::class, 'thumbnail'])->name('api.inventory.items.thumbnail');
    Route::post('inventory/import', [InventoryItemController::class, 'import'])->name('api.inventory.items.import');
    Route::get('inventory/movements', [InventoryMovementController::class, 'index'])->name('api.inventory.movements.index');
    Route::post('inventory/movements', [InventoryMovementController::class, 'store'])->name('api.inventory.movements.store');
    Route::post('inventory/transfers', [InventoryMovementController::class, 'transfer'])->name('api.inventory.transfers.store');

    // Ferramentaria e Termos de Responsabilidade
    Route::get('tools', [ToolController::class, 'index'])->name('api.tools.index');
    Route::post('tools', [ToolController::class, 'store'])->name('api.tools.store');
    Route::put('tools/{tool}', [ToolController::class, 'update'])->name('api.tools.update');
    Route::get('tools/movements', [ToolController::class, 'movements'])->name('api.tools.movements.index');
    Route::get('tools/{tool}/thumbnail', [ToolController::class, 'thumbnail'])->name('api.tools.thumbnail');
    Route::get('tools/terms', [ResponsibilityTermController::class, 'index'])->name('api.tools.terms.index');
    Route::post('tools/terms', [ResponsibilityTermController::class, 'store'])->name('api.tools.terms.store');
    Route::get('tools/terms/{term}/pdf', [ResponsibilityTermController::class, 'downloadPdf'])->name('api.tools.terms.pdf');
    Route::post('tools/terms/{termId}/return/{toolId}', [ResponsibilityTermController::class, 'returnItem'])->name('api.tools.terms.return');

    // Operação e Manutenção (O&M)
    Route::get('maintenance/contracts', [MaintenanceController::class, 'contracts'])->name('api.maintenance.contracts.index');
    Route::post('maintenance/contracts', [MaintenanceController::class, 'storeContract'])->name('api.maintenance.contracts.store');
    Route::get('maintenance/visits', [MaintenanceController::class, 'visits'])->name('api.maintenance.visits.index');
    Route::post('maintenance/visits', [MaintenanceController::class, 'storeVisit'])->name('api.maintenance.visits.store');
    Route::patch('maintenance/visits/{visit}/status', [MaintenanceController::class, 'updateVisitStatus'])->name('api.maintenance.visits.update-status');
    Route::get('maintenance/tickets', [MaintenanceController::class, 'tickets'])->name('api.maintenance.tickets.index');
    Route::post('maintenance/tickets', [MaintenanceController::class, 'storeTicket'])->name('api.maintenance.tickets.store');
    Route::patch('maintenance/tickets/{ticket}/status', [MaintenanceController::class, 'updateTicketStatus'])->name('api.maintenance.tickets.update-status');
    Route::get('maintenance/reports', [MaintenanceController::class, 'reports'])->name('api.maintenance.reports.index');
    Route::post('maintenance/reports', [MaintenanceController::class, 'storeReport'])->name('api.maintenance.reports.store');
    Route::get('maintenance/kpis', [MaintenanceController::class, 'kpis'])->name('api.maintenance.kpis');
});

require __DIR__.'/settings.php';
