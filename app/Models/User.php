<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use App\Concerns\HasTeams;
use App\Support\AccessControl;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Carbon;
use Laravel\Fortify\Contracts\PasskeyUser;
use Laravel\Fortify\PasskeyAuthenticatable;
use Laravel\Fortify\TwoFactorAuthenticatable;

/**
 * @property int $id
 * @property string $name
 * @property string $email
 * @property Carbon|null $email_verified_at
 * @property string $password
 * @property string|null $two_factor_secret
 * @property string|null $two_factor_recovery_codes
 * @property Carbon|null $two_factor_confirmed_at
 * @property string|null $remember_token
 * @property int|null $current_team_id
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Team|null $currentTeam
 * @property-read Collection<int, Team> $ownedTeams
 * @property-read Collection<int, Membership> $teamMemberships
 * @property-read Collection<int, Team> $teams
 */
#[Fillable(['id', 'name', 'email', 'password', 'role', 'roles', 'allowed_modules', 'phone', 'is_active', 'current_team_id'])]
#[Hidden(['password', 'two_factor_secret', 'two_factor_recovery_codes', 'remember_token'])]
class User extends Authenticatable implements PasskeyUser
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, HasTeams, Notifiable, PasskeyAuthenticatable, TwoFactorAuthenticatable;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'two_factor_confirmed_at' => 'datetime',
            'is_active' => 'boolean',
            'roles' => 'array',
            'allowed_modules' => 'array',
        ];
    }

    /**
     * Return all effective access roles assigned to the user.
     *
     * @return array<int, string>
     */
    public function effectiveRoles(): array
    {
        if (is_array($this->roles) && count($this->roles) > 0) {
            return array_values(array_unique(array_filter($this->roles, fn ($r) => is_string($r) && $r !== '')));
        }

        return [$this->role ?: 'member'];
    }

    /**
     * Return all effective modules accessible by the user.
     *
     * @return array<int, string>
     */
    public function effectiveModules(): array
    {
        if ($this->isSuperAdmin()) {
            return AccessControl::moduleKeys();
        }

        if (is_array($this->allowed_modules)) {
            return array_values(array_unique(array_intersect(
                AccessControl::moduleKeys(),
                $this->allowed_modules
            )));
        }

        return AccessControl::defaultModulesForRoles($this->effectiveRoles());
    }

    /**
     * Check if user is a Super Admin.
     */
    public function isSuperAdmin(): bool
    {
        return in_array('super_admin', $this->effectiveRoles(), true);
    }

    /**
     * Check if user has one of the allowed roles (Super Admin always passes).
     *
     * @param  string|array<string>  $roles
     */
    public function hasRole(string|array $roles): bool
    {
        if ($this->isSuperAdmin()) {
            return true;
        }

        $rolesList = is_array($roles) ? $roles : func_get_args();

        return count(array_intersect($this->effectiveRoles(), $rolesList)) > 0;
    }

    /**
     * Check if user has access to a specific system module.
     */
    public function canAccessModule(string $module): bool
    {
        if ($this->isSuperAdmin()) {
            return true;
        }

        return in_array($module, $this->effectiveModules(), true);
    }
}
