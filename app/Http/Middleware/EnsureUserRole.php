<?php

namespace App\Http\Middleware;

use App\Support\AccessControl;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserRole
{
    /**
     * Handle an incoming request and ensure the user is active and possesses an authorized role or module access.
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

        // Super Admin tem acesso irrestrito a todos os setores e módulos
        if ($user->isSuperAdmin()) {
            return $next($request);
        }

        $module = AccessControl::resolveModuleForRequest($request);

        // Quando o usuário possui lista explícita de módulos configurada, ela governa o acesso aos módulos
        if ($module !== null && is_array($user->allowed_modules)) {
            if ($user->canAccessModule($module)) {
                return $next($request);
            }

            abort(403, 'Acesso não autorizado para este módulo.');
        }

        // Se nenhum papel específico foi solicitado (apenas verificação de conta ativa)
        if (empty($roles)) {
            return $next($request);
        }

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

        if ($user->hasRole($allowedRoles)) {
            return $next($request);
        }

        // Retorna 403 Forbidden para requisições não autorizadas
        abort(403, 'Acesso não autorizado para o perfil do seu usuário.');
    }
}
