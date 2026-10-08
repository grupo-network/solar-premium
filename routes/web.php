<?php

use App\Http\Controllers\Admin\UserManagementController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\Teams\TeamInvitationController;
use App\Modules\Inventory\Controllers\InventoryItemController;
use App\Modules\Inventory\Controllers\InventoryMovementController;
use App\Modules\Maintenance\Controllers\MaintenanceController;
use App\Modules\Tooling\Controllers\ResponsibilityTermController;
use App\Modules\Tooling\Controllers\ToolController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// Redirecionamento da Raiz (Visitantes para /login, Autenticados para /dashboard)
Route::get('/', function () {
    if (auth()->check()) {
        return redirect()->route('dashboard');
    }

    return redirect()->route('login');
})->name('home');

// Acesso Direto de Demonstração Visual (Apenas para Testes no Navegador)
Route::prefix('demo')->group(function () {
    Route::get('projects', fn () => Inertia::render('Projects/ProjectDataGrid'))->name('demo.projects');
    Route::get('crm', fn () => Inertia::render('Crm/Index'))->name('demo.crm');
    Route::get('homologation', fn () => Inertia::render('Engineering/HomologationBoard'))->name('demo.homologation');
    Route::get('rdo', fn () => Inertia::render('Construction/RdoMobileEditor'))->name('demo.rdo');
    Route::get('inventory', fn () => Inertia::render('Inventory/Index'))->name('demo.inventory');
    Route::get('tools', fn () => Inertia::render('Tooling/Index'))->name('demo.tools');
    Route::get('maintenance', [MaintenanceController::class, 'index'])->name('demo.maintenance');
    Route::get('users', [UserManagementController::class, 'index'])->name('demo.users');
});

// Redirecionamento 301 Permanente de Rotas Legadas com Slug do Time para URLs Limpas
Route::get('{current_team}/{path}', function (string $currentTeam, string $path) {
    return redirect("/{$path}", 301);
})->where('path', 'dashboard|projects|crm|engineering/homologation|construction/rdo|inventory|tools|maintenance|users');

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
        Route::get('crm', fn () => Inertia::render('Crm/Index'))->name('crm.index');
    });

    // 3. Usinas & Projetos (Super Admin, Engenharia e Comercial)
    Route::middleware('role:engineer,commercial,super_admin')->group(function () {
        Route::get('projects', fn () => Inertia::render('Projects/ProjectDataGrid'))->name('projects.index');
    });

    // 4. Engenharia & Homologação (Super Admin e Engenharia)
    Route::middleware('role:engineer,super_admin')->group(function () {
        Route::get('engineering/homologation', fn () => Inertia::render('Engineering/HomologationBoard'))->name('engineering.homologation');
    });

    // 5. Obras & Campo / O&M (Super Admin, Engenharia e Operador de Campo)
    Route::middleware('role:engineer,field_operator,super_admin')->group(function () {
        Route::get('construction/rdo', fn () => Inertia::render('Construction/RdoMobileEditor'))->name('construction.rdo');
        Route::get('maintenance', [MaintenanceController::class, 'index'])->name('maintenance.index');
    });

    // 6. Administrativo: Almoxarifado & Ferramentaria (Super Admin e Administrativo)
    Route::middleware('role:administrative,super_admin')->group(function () {
        Route::get('inventory', fn () => Inertia::render('Inventory/Index'))->name('inventory.index');
        Route::get('tools', fn () => Inertia::render('Tooling/Index'))->name('tools.index');
    });

    // Convites de Time
    Route::post('invitations/{invitation}/accept', [TeamInvitationController::class, 'accept'])->name('invitations.accept');
    Route::delete('invitations/{invitation}', [TeamInvitationController::class, 'decline'])->name('invitations.decline');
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

require __DIR__.'/settings.php';
