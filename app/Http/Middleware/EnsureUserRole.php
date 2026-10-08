<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserRole
{
    /**
     * Handle an incoming request and ensure the user is active and possesses an authorized role.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        if (! $user) {
            return redirect()->route('login');
        }

        // Bloqueia usuários explicitamente desativados
        if ($user->is_active === false || $user->is_active === 0) {
            auth()->logout();

            return redirect()->route('login')->withErrors([
                'email' => 'Sua conta de colaborador foi desativada. Entre em contato com o Super Admin.',
            ]);
        }

        // Se nenhum papel específico foi solicitado (apenas verificação de conta ativa)
        if (empty($roles)) {
            return $next($request);
        }

        // Super Admin tem acesso irrestrito a todos os setores e módulos
        if ($user->isSuperAdmin()) {
            return $next($request);
        }

        // Obtém o perfil configurado do usuário (padrão: member)
        $userRole = $user->role ?? 'member';

        // Suporta lista de papéis separados por vírgula ou parâmetros múltiplos
        $allowedRoles = [];
        foreach ($roles as $roleParam) {
            foreach (explode(',', $roleParam) as $subRole) {
                $trimmed = trim($subRole);
                if ($trimmed !== '') {
                    $allowedRoles[] = $trimmed;
                }
            }
        }

        if (in_array($userRole, $allowedRoles, true)) {
            return $next($request);
        }

        // Retorna 403 Forbidden para requisições não autorizadas
        abort(403, 'Acesso não autorizado para o perfil do seu usuário.');
    }
}
