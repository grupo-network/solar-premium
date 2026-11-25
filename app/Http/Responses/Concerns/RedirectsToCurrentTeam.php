<?php

namespace App\Http\Responses\Concerns;

use App\Models\Team;
use App\Support\AccessControl;
use Illuminate\Http\Request;

trait RedirectsToCurrentTeam
{
    /**
     * Get clean redirect path without exposing team slug in the URL.
     */
    protected function redirectPathForCurrentTeam(Request $request, string $redirect): string
    {
        $user = $request->user();
        if ($user && $redirect === '/dashboard' && ! $user->canAccessModule('dashboard')) {
            return AccessControl::homePathForUser($user);
        }

        return $redirect;
    }

    protected function currentTeam(Request $request): Team
    {
        $user = $request->user();

        abort_if(! $user, 403);

        $team = $user->currentTeam ?? $user->personalTeam();

        abort_if(! $team, 403);

        return $team;
    }
}
