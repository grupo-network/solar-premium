<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\Teams\TeamInvitationController;
use App\Http\Middleware\EnsureTeamMembership;
use App\Modules\Inventory\Controllers\InventoryItemController;
use App\Modules\Inventory\Controllers\InventoryMovementController;
use App\Modules\Maintenance\Controllers\MaintenanceController;
use App\Modules\Tooling\Controllers\ResponsibilityTermController;
use App\Modules\Tooling\Controllers\ToolController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::inertia('/', 'welcome')->name('home');

// Acesso Direto de Demonstração (Para Teste das Telas no Navegador sem Bloqueio de Auth)
Route::prefix('demo')->group(function () {
    Route::get('projects', fn () => Inertia::render('Projects/ProjectDataGrid'))->name('demo.projects');
    Route::get('crm', fn () => Inertia::render('Crm/Index'))->name('demo.crm');
    Route::get('homologation', fn () => Inertia::render('Engineering/HomologationBoard'))->name('demo.homologation');
    Route::get('rdo', fn () => Inertia::render('Construction/RdoMobileEditor'))->name('demo.rdo');
    Route::get('inventory', fn () => Inertia::render('Inventory/Index'))->name('demo.inventory');
    Route::get('tools', fn () => Inertia::render('Tooling/Index'))->name('demo.tools');
    Route::get('maintenance', [MaintenanceController::class, 'index'])->name('demo.maintenance');
});

// Acesso Direto Conveniente (/inventory, /tools e /maintenance)
Route::get('inventory', fn () => Inertia::render('Inventory/Index'))->name('inventory.direct');
Route::get('tools', fn () => Inertia::render('Tooling/Index'))->name('tools.direct');
Route::get('maintenance', [MaintenanceController::class, 'index'])->name('maintenance.direct');

Route::prefix('{current_team}')
    ->middleware(['auth', 'verified', EnsureTeamMembership::class])
    ->group(function () {
        Route::get('dashboard', DashboardController::class)->name('dashboard');

        // Módulos ERP Solar (Autenticados)
        Route::get('projects', fn () => Inertia::render('Projects/ProjectDataGrid'))->name('projects.index');
        Route::get('crm', fn () => Inertia::render('Crm/Index'))->name('crm.index');
        Route::get('engineering/homologation', fn () => Inertia::render('Engineering/HomologationBoard'))->name('engineering.homologation');
        Route::get('construction/rdo', fn () => Inertia::render('Construction/RdoMobileEditor'))->name('construction.rdo');
        Route::get('inventory', fn () => Inertia::render('Inventory/Index'))->name('inventory.index');
        Route::get('tools', fn () => Inertia::render('Tooling/Index'))->name('tools.index');
        Route::get('maintenance', [MaintenanceController::class, 'index'])->name('maintenance.index');
    });

// APIs RESTful para Almoxarifado, Ferramentaria e Operação & Manutenção
Route::prefix('api')->group(function () {
    // Insumos e Movimentações de Estoque
    Route::get('inventory/items', [InventoryItemController::class, 'index'])->name('api.inventory.items.index');
    Route::post('inventory/items', [InventoryItemController::class, 'store'])->name('api.inventory.items.store');
    Route::put('inventory/items/{item}', [InventoryItemController::class, 'update'])->name('api.inventory.items.update');
    Route::get('inventory/movements', [InventoryMovementController::class, 'index'])->name('api.inventory.movements.index');
    Route::post('inventory/movements', [InventoryMovementController::class, 'store'])->name('api.inventory.movements.store');

    // Ferramentaria e Termos de Responsabilidade
    Route::get('tools', [ToolController::class, 'index'])->name('api.tools.index');
    Route::post('tools', [ToolController::class, 'store'])->name('api.tools.store');
    Route::put('tools/{tool}', [ToolController::class, 'update'])->name('api.tools.update');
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

Route::middleware(['auth'])->group(function () {
    Route::post('invitations/{invitation}/accept', [TeamInvitationController::class, 'accept'])->name('invitations.accept');
    Route::delete('invitations/{invitation}', [TeamInvitationController::class, 'decline'])->name('invitations.decline');
});

require __DIR__.'/settings.php';
