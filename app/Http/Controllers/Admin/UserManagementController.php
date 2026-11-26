<?php

namespace App\Http\Controllers\Admin;

use App\Enums\TeamRole;
use App\Http\Controllers\Controller;
use App\Models\Team;
use App\Models\User;
use App\Support\AccessControl;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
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
        $search = trim((string) $request->query('search', ''));
        $roleFilter = $request->query('role');
        $statusFilter = $request->query('status');

        $query = User::query()->latest();

        if ($roleFilter && $roleFilter !== 'all') {
            $query->where(function ($q) use ($roleFilter) {
                $q->where('role', $roleFilter)
                    ->orWhereJsonContains('roles', $roleFilter);
            });
        }

        if ($statusFilter !== null && $statusFilter !== 'all') {
            $query->where('is_active', $statusFilter === 'active');
        }

        $matchedUsers = $query->get();

        if ($search !== '') {
            $normalizedSearch = $this->normalizeSearchText($search);

            $matchedUsers = $matchedUsers->filter(function (User $user) use ($normalizedSearch) {
                return str_contains($this->normalizeSearchText($user->name), $normalizedSearch)
                    || str_contains($this->normalizeSearchText($user->email), $normalizedSearch)
                    || str_contains($this->normalizeSearchText($user->phone), $normalizedSearch);
            })->values();
        }

        $users = $matchedUsers->map(function (User $user) {
            $roles = $user->effectiveRoles();

            return [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $roles[0] ?? ($user->role ?? 'member'),
                'roles' => $roles,
                'allowed_modules' => $user->effectiveModules(),
                'phone' => $user->phone,
                'is_active' => (bool) $user->is_active,
                'created_at' => $user->created_at?->timezone('America/Sao_Paulo')->format('d/m/Y H:i') ?? '—',
                'created_at_iso' => $user->created_at?->toIso8601String(),
                'two_factor_enabled' => ! is_null($user->two_factor_confirmed_at),
            ];
        });

        $allUsers = User::all();
        $stats = [
            'total' => $allUsers->count(),
            'super_admins' => $allUsers->filter(fn (User $u) => in_array('super_admin', $u->effectiveRoles(), true))->count(),
            'engineers' => $allUsers->filter(fn (User $u) => count(array_intersect(['engineer', 'field_operator'], $u->effectiveRoles())) > 0)->count(),
            'commercial' => $allUsers->filter(fn (User $u) => in_array('commercial', $u->effectiveRoles(), true))->count(),
            'active' => $allUsers->where('is_active', true)->count(),
        ];

        $availableRoles = AccessControl::roleOptions();
        $availableModules = AccessControl::moduleOptions();

        return Inertia::render('Admin/Users/Index', [
            'users' => $users,
            'stats' => $stats,
            'filters' => [
                'search' => $search ?? '',
                'role' => $roleFilter ?? 'all',
                'status' => $statusFilter ?? 'all',
            ],
            'availableRoles' => $availableRoles,
            'availableModules' => $availableModules,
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
            'role' => ['nullable', 'string', Rule::in(AccessControl::roleKeys())],
            'roles' => ['required_without:role', 'array', 'min:1'],
            'roles.*' => ['string', Rule::in(AccessControl::roleKeys())],
            'allowed_modules' => ['nullable', 'array'],
            'allowed_modules.*' => ['string', Rule::in(AccessControl::moduleKeys())],
            'phone' => ['nullable', 'string', 'max:20'],
            'is_active' => ['boolean'],
        ]);

        $roles = ! empty($validated['roles'])
            ? array_values(array_unique($validated['roles']))
            : [$validated['role']];

        $primaryRole = in_array('super_admin', $roles, true) ? 'super_admin' : ($roles[0] ?? 'member');
        $allowedModules = $request->has('allowed_modules')
            ? ($primaryRole === 'super_admin'
                ? AccessControl::moduleKeys()
                : array_values(array_unique($validated['allowed_modules'] ?? [])))
            : null;

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role' => $primaryRole,
            'roles' => $roles,
            'allowed_modules' => $allowedModules,
            'phone' => $validated['phone'] ?? null,
            'is_active' => $validated['is_active'] ?? true,
        ]);

        // Vincula o novo usuário ao time principal / atual se disponível
        $currentTeam = $request->user()?->currentTeam ?? Team::first();
        if ($currentTeam) {
            $teamRole = $primaryRole === 'super_admin' ? TeamRole::Admin->value : TeamRole::Member->value;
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
            'role' => ['nullable', 'string', Rule::in(AccessControl::roleKeys())],
            'roles' => ['required_without:role', 'array', 'min:1'],
            'roles.*' => ['string', Rule::in(AccessControl::roleKeys())],
            'allowed_modules' => ['nullable', 'array'],
            'allowed_modules.*' => ['string', Rule::in(AccessControl::moduleKeys())],
            'phone' => ['nullable', 'string', 'max:20'],
            'is_active' => ['boolean'],
        ]);

        $roles = ! empty($validated['roles'])
            ? array_values(array_unique($validated['roles']))
            : [$validated['role']];

        $primaryRole = in_array('super_admin', $roles, true) ? 'super_admin' : ($roles[0] ?? 'member');

        $updateData = [
            'name' => $validated['name'],
            'email' => $validated['email'],
            'role' => $primaryRole,
            'roles' => $roles,
            'phone' => $validated['phone'] ?? null,
            'is_active' => $validated['is_active'] ?? true,
        ];

        if ($request->has('allowed_modules')) {
            $updateData['allowed_modules'] = $primaryRole === 'super_admin'
                ? AccessControl::moduleKeys()
                : array_values(array_unique($validated['allowed_modules'] ?? []));
        }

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

    /**
     * Normalize text for case- and accent-insensitive search matching.
     */
    private function normalizeSearchText(?string $value): string
    {
        return mb_strtolower(Str::ascii(trim((string) $value), 'pt'), 'UTF-8');
    }
}
