<?php

namespace App\Http\Controllers\Admin;

use App\Enums\TeamRole;
use App\Http\Controllers\Controller;
use App\Models\Team;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

class UserManagementController extends Controller
{
    /**
     * Display a listing of system users with roles and status.
     */
    public function index(Request $request): Response
    {
        $search = $request->query('search');
        $roleFilter = $request->query('role');
        $statusFilter = $request->query('status');

        $query = User::query()->latest();

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%");
            });
        }

        if ($roleFilter && $roleFilter !== 'all') {
            $query->where('role', $roleFilter);
        }

        if ($statusFilter !== null && $statusFilter !== 'all') {
            $query->where('is_active', $statusFilter === 'active');
        }

        $users = $query->get()->map(function (User $user) {
            return [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role ?? 'member',
                'phone' => $user->phone,
                'is_active' => (bool) $user->is_active,
                'created_at' => $user->created_at?->format('d/m/Y H:i') ?? '—',
                'two_factor_enabled' => ! is_null($user->two_factor_confirmed_at),
            ];
        });

        $allUsers = User::all();
        $stats = [
            'total' => $allUsers->count(),
            'super_admins' => $allUsers->where('role', 'super_admin')->count(),
            'engineers' => $allUsers->whereIn('role', ['engineer', 'field_operator'])->count(),
            'commercial' => $allUsers->where('role', 'commercial')->count(),
            'active' => $allUsers->where('is_active', true)->count(),
        ];

        $availableRoles = [
            ['value' => 'super_admin', 'label' => 'Super Administrador', 'description' => 'Acesso total, governança de usuários e configurações globais'],
            ['value' => 'engineer', 'label' => 'Engenharia & Projetos', 'description' => 'Acesso a Usinas, Diário de Obra e O&M'],
            ['value' => 'commercial', 'label' => 'Comercial & CRM', 'description' => 'Gestão de funil, oportunidades, dimensionamento e propostas'],
            ['value' => 'field_operator', 'label' => 'Operador de Campo / RDO', 'description' => 'Preenchimento de diário de obras e vistorias de campo'],
            ['value' => 'administrative', 'label' => 'Administrativo & Almoxarifado', 'description' => 'Gestão de insumos, materiais e custódia de ferramentaria'],
            ['value' => 'member', 'label' => 'Colaborador Padrão', 'description' => 'Visualização restrita da plataforma'],
        ];

        return Inertia::render('Admin/Users/Index', [
            'users' => $users,
            'stats' => $stats,
            'filters' => [
                'search' => $search ?? '',
                'role' => $roleFilter ?? 'all',
                'status' => $statusFilter ?? 'all',
            ],
            'availableRoles' => $availableRoles,
        ]);
    }

    /**
     * Store a newly created user in storage (Super Admin exclusive).
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', Password::defaults()],
            'role' => ['required', 'string', Rule::in(['super_admin', 'engineer', 'commercial', 'field_operator', 'administrative', 'member'])],
            'phone' => ['nullable', 'string', 'max:20'],
            'is_active' => ['boolean'],
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role' => $validated['role'],
            'phone' => $validated['phone'] ?? null,
            'is_active' => $validated['is_active'] ?? true,
        ]);

        // Vincula o novo usuário ao time principal / atual se disponível
        $currentTeam = $request->user()?->currentTeam ?? Team::first();
        if ($currentTeam) {
            $teamRole = $validated['role'] === 'super_admin' ? TeamRole::Admin->value : TeamRole::Member->value;
            $currentTeam->members()->attach($user, ['role' => $teamRole]);
            $user->update(['current_team_id' => $currentTeam->id]);
        }

        return back()->with('status', "Usuário {$user->name} criado com sucesso pelo Super Admin!");
    }

    /**
     * Update the specified user in storage.
     */
    public function update(Request $request, User $user): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'password' => ['nullable', 'string', Password::defaults()],
            'role' => ['required', 'string', Rule::in(['super_admin', 'engineer', 'commercial', 'field_operator', 'administrative', 'member'])],
            'phone' => ['nullable', 'string', 'max:20'],
            'is_active' => ['boolean'],
        ]);

        $updateData = [
            'name' => $validated['name'],
            'email' => $validated['email'],
            'role' => $validated['role'],
            'phone' => $validated['phone'] ?? null,
            'is_active' => $validated['is_active'] ?? true,
        ];

        if (! empty($validated['password'])) {
            $updateData['password'] = Hash::make($validated['password']);
        }

        $user->update($updateData);

        return back()->with('status', "Dados do usuário {$user->name} atualizados com sucesso!");
    }

    /**
     * Remove the specified user from storage.
     */
    public function destroy(Request $request, User $user): RedirectResponse
    {
        if ($request->user() && $request->user()->id === $user->id) {
            return back()->withErrors(['user' => 'Você não pode excluir o seu próprio usuário logado.']);
        }

        $name = $user->name;
        $user->delete();

        return back()->with('status', "Usuário {$name} removido com sucesso!");
    }
}
