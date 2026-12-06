<?php

namespace App\Support;

use App\Models\User;
use Illuminate\Http\Request;

class AccessControl
{
    /**
     * Catálogo canônico de perfis de acesso e seus módulos padrão.
     *
     * @var array<string, array{label: string, description: string, default_modules: array<int, string>}>
     */
    public const ROLES = [
        'super_admin' => [
            'label' => 'Super Administrador',
            'description' => 'Acesso total, governança de usuários e configurações globais',
            'default_modules' => ['dashboard', 'crm', 'projects', 'construction_rdo', 'maintenance', 'inventory', 'tools', 'users'],
        ],
        'engineer' => [
            'label' => 'Engenharia & Projetos',
            'description' => 'Acesso a Usinas, Diário de Obra e O&M',
            'default_modules' => ['dashboard', 'projects', 'construction_rdo', 'maintenance'],
        ],
        'commercial' => [
            'label' => 'Comercial & CRM',
            'description' => 'Gestão de funil, oportunidades, dimensionamento e propostas',
            'default_modules' => ['dashboard', 'crm', 'projects'],
        ],
        'field_operator' => [
            'label' => 'Operador de Campo / RDO',
            'description' => 'Preenchimento de diário de obras e vistorias de campo',
            'default_modules' => ['dashboard', 'construction_rdo', 'maintenance'],
        ],
        'administrative' => [
            'label' => 'Administrativo & Almoxarifado',
            'description' => 'Gestão de insumos, materiais e custódia de ferramentaria',
            'default_modules' => ['dashboard', 'inventory', 'tools'],
        ],
        'member' => [
            'label' => 'Colaborador Padrão',
            'description' => 'Visualização restrita da plataforma',
            'default_modules' => ['dashboard'],
        ],
    ];

    /**
     * Catálogo canônico de módulos operacionais protegidos por controle de acesso.
     *
     * @var array<string, array{label: string, description: string, sector: string, path: string}>
     */
    public const MODULES = [
        'dashboard' => [
            'label' => 'Dashboard',
            'description' => 'Visão geral operacional e indicadores',
            'sector' => 'Plataforma',
            'path' => '/dashboard',
        ],
        'crm' => [
            'label' => 'CRM',
            'description' => 'Funil comercial, oportunidades e propostas',
            'sector' => 'Comercial',
            'path' => '/crm',
        ],
        'projects' => [
            'label' => 'Usinas & Projetos',
            'description' => 'Gestão de usinas, engenharia e entregas',
            'sector' => 'Engenharia',
            'path' => '/projects',
        ],
        'construction_rdo' => [
            'label' => 'Diário de Obra',
            'description' => 'RDO de canteiro, fotos e avanço físico',
            'sector' => 'Engenharia',
            'path' => '/construction/rdo',
        ],
        'maintenance' => [
            'label' => 'Operação e Manutenção',
            'description' => 'Contratos O&M, visitas técnicas e chamados',
            'sector' => 'Engenharia',
            'path' => '/maintenance',
        ],
        'inventory' => [
            'label' => 'Almoxarifado',
            'description' => 'Insumos, estoque e movimentações',
            'sector' => 'Administrativo',
            'path' => '/inventory',
        ],
        'tools' => [
            'label' => 'Ferramentaria',
            'description' => 'Ferramentas e termos de responsabilidade',
            'sector' => 'Administrativo',
            'path' => '/tools',
        ],
        'users' => [
            'label' => 'Gestão de Usuários',
            'description' => 'Contas, perfis de acesso e permissões',
            'sector' => 'Governança',
            'path' => '/users',
        ],
    ];

    /**
     * @return array<int, string>
     */
    public static function roleKeys(): array
    {
        return array_keys(self::ROLES);
    }

    /**
     * @return array<int, string>
     */
    public static function moduleKeys(): array
    {
        return array_keys(self::MODULES);
    }

    /**
     * @return array<int, array{value: string, label: string, description: string, default_modules: array<int, string>}>
     */
    public static function roleOptions(): array
    {
        $options = [];
        foreach (self::ROLES as $key => $meta) {
            $options[] = [
                'value' => $key,
                'label' => $meta['label'],
                'description' => $meta['description'],
                'default_modules' => $meta['default_modules'],
            ];
        }

        return $options;
    }

    /**
     * @return array<int, array{value: string, label: string, description: string, sector: string, path: string}>
     */
    public static function moduleOptions(): array
    {
        $options = [];
        foreach (self::MODULES as $key => $meta) {
            $options[] = [
                'value' => $key,
                'label' => $meta['label'],
                'description' => $meta['description'],
                'sector' => $meta['sector'],
                'path' => $meta['path'],
            ];
        }

        return $options;
    }

    /**
     * Retorna a união dos módulos padrão para os perfis informados.
     *
     * @param  array<int, string>  $roles
     * @return array<int, string>
     */
    public static function defaultModulesForRoles(array $roles): array
    {
        $modules = [];
        foreach ($roles as $role) {
            foreach (self::ROLES[$role]['default_modules'] ?? [] as $module) {
                $modules[$module] = true;
            }
        }

        if (empty($modules)) {
            return ['dashboard'];
        }

        return array_values(array_intersect(self::moduleKeys(), array_keys($modules)));
    }

    /**
     * Mapeia a rota atual para a chave de módulo correspondente.
     */
    public static function resolveModuleForRequest(Request $request): ?string
    {
        $routeName = $request->route()?->getName();

        if ($routeName === 'dashboard') {
            return 'dashboard';
        }

        if ($routeName !== null) {
            if (str_starts_with($routeName, 'users.')) {
                return 'users';
            }
            if (str_starts_with($routeName, 'crm.')) {
                return 'crm';
            }
            if (str_starts_with($routeName, 'projects.')) {
                return 'projects';
            }
            if (str_starts_with($routeName, 'construction.rdo')) {
                return 'construction_rdo';
            }
            if (str_starts_with($routeName, 'maintenance.')) {
                return 'maintenance';
            }
            if (str_starts_with($routeName, 'inventory.')) {
                return 'inventory';
            }
            if (str_starts_with($routeName, 'tools.')) {
                return 'tools';
            }
        }

        $path = trim($request->path(), '/');

        return match (true) {
            $path === 'dashboard' => 'dashboard',
            str_starts_with($path, 'users') => 'users',
            str_starts_with($path, 'crm') => 'crm',
            str_starts_with($path, 'projects') => 'projects',
            str_starts_with($path, 'construction/rdo') => 'construction_rdo',
            str_starts_with($path, 'maintenance') => 'maintenance',
            str_starts_with($path, 'inventory') => 'inventory',
            str_starts_with($path, 'tools') => 'tools',
            default => null,
        };
    }

    /**
     * Retorna a primeira URL permitida para o usuário, ou null caso não tenha nenhum módulo habilitado.
     */
    public static function firstAllowedPathForUser(User $user): ?string
    {
        foreach (self::MODULES as $moduleKey => $meta) {
            if ($user->canAccessModule($moduleKey)) {
                return $meta['path'];
            }
        }

        return null;
    }

    /**
     * Retorna a primeira URL permitida para o usuário ao efetuar login.
     */
    public static function homePathForUser(User $user): string
    {
        return self::firstAllowedPathForUser($user) ?? '/dashboard';
    }
}
