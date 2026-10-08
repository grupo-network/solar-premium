import { useState } from 'react';
import { PageHeader } from '@/components/page-header';
import { MetricCard } from '@/components/ui/metric-card';
import { StatusPill } from '@/components/ui/status-pill';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    Users,
    ShieldCheck,
    Briefcase,
    Wrench,
    Plus,
    Search,
    Shield,
    Mail,
    Phone,
    Edit2,
    Trash2,
    Lock,
    KeyRound,
    UserX,
    Filter,
    CheckCircle2,
    AlertTriangle,
} from 'lucide-react';
import { router, usePage } from '@inertiajs/react';
import { UserSheet, type AdminUser, type RoleOption } from './UserSheet';

interface UsersIndexProps {
    users: AdminUser[];
    stats: {
        total: number;
        super_admins: number;
        engineers: number;
        commercial: number;
        active: number;
    };
    filters: {
        search: string;
        role: string;
        status: string;
    };
    availableRoles: RoleOption[];
}

export default function UsersIndex({
    users,
    stats,
    filters,
    availableRoles,
}: UsersIndexProps) {
    const { auth } = usePage().props as any;
    const currentUserId = auth?.user?.id;

    // Filters local state
    const [searchTerm, setSearchTerm] = useState(filters.search || '');
    const [selectedRole, setSelectedRole] = useState(filters.role || 'all');
    const [selectedStatus, setSelectedStatus] = useState(filters.status || 'all');

    // Sheet state for Create / Edit
    const [isSheetOpen, setIsSheetOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<AdminUser | null>(null);

    // Delete dialog state
    const [userToDelete, setUserToDelete] = useState<AdminUser | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        router.get(
            '/users',
            {
                search: searchTerm,
                role: selectedRole !== 'all' ? selectedRole : undefined,
                status: selectedStatus !== 'all' ? selectedStatus : undefined,
            },
            { preserveState: true, replace: true }
        );
    };

    const handleRoleChange = (role: string) => {
        setSelectedRole(role);
        router.get(
            '/users',
            {
                search: searchTerm || undefined,
                role: role !== 'all' ? role : undefined,
                status: selectedStatus !== 'all' ? selectedStatus : undefined,
            },
            { preserveState: true, replace: true }
        );
    };

    const handleStatusChange = (status: string) => {
        setSelectedStatus(status);
        router.get(
            '/users',
            {
                search: searchTerm || undefined,
                role: selectedRole !== 'all' ? selectedRole : undefined,
                status: status !== 'all' ? status : undefined,
            },
            { preserveState: true, replace: true }
        );
    };

    const handleClearFilters = () => {
        setSearchTerm('');
        setSelectedRole('all');
        setSelectedStatus('all');
        router.get('/users', {}, { preserveState: true, replace: true });
    };

    const handleOpenCreate = () => {
        setEditingUser(null);
        setIsSheetOpen(true);
    };

    const handleOpenEdit = (user: AdminUser) => {
        setEditingUser(user);
        setIsSheetOpen(true);
    };

    const confirmDelete = () => {
        if (!userToDelete) return;
        setIsDeleting(true);
        router.delete(`/users/${userToDelete.id}`, {
            onSuccess: () => {
                setUserToDelete(null);
                setIsDeleting(false);
            },
            onError: () => {
                setIsDeleting(false);
            },
        });
    };

    const getRoleBadge = (role: string) => {
        switch (role) {
            case 'super_admin':
                return (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/30">
                        <ShieldCheck className="size-3.5" />
                        Super Admin
                    </span>
                );
            case 'engineer':
                return (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                        <Wrench className="size-3.5" />
                        Engenharia
                    </span>
                );
            case 'commercial':
                return (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/30">
                        <Briefcase className="size-3.5" />
                        Comercial
                    </span>
                );
            case 'field_operator':
                return (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-sky-500/10 text-sky-400 border border-sky-500/30">
                        <Wrench className="size-3.5" />
                        Operador Campo
                    </span>
                );
            case 'administrative':
                return (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-purple-500/10 text-purple-400 border border-purple-500/30">
                        <Users className="size-3.5" />
                        Administrativo
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-surface-container-high text-on-surface-variant border border-border-subtle">
                        <Users className="size-3.5" />
                        Colaborador
                    </span>
                );
        }
    };

    const getInitials = (name: string) => {
        return name
            .split(' ')
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0]?.toUpperCase())
            .join('');
    };

    const hasActiveFilters =
        Boolean(searchTerm) || selectedRole !== 'all' || selectedStatus !== 'all';

    return (
        <div className="space-y-6">
            {/* Cabeçalho da Página */}
            <PageHeader
                title="Gestão de Usuários"
                description="Governança de contas, controle de acesso e provisionamento de colaboradores corporativos."
                badge="Super Admin"
                badgeVariant="warning"
                actions={
                    <Button
                        onClick={handleOpenCreate}
                        className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-[0_0_15px_rgba(255,100,0,0.25)] flex items-center gap-2"
                    >
                        <Plus className="size-4" />
                        Novo Usuário
                    </Button>
                }
            />

            {/* Banner de Política de Segurança / Auto-Cadastro Restrito */}
            <div className="relative overflow-hidden rounded-xl border border-primary/30 bg-primary/5 p-4 backdrop-blur-sm">
                <div className="flex items-start gap-3.5">
                    <div className="size-9 rounded-lg bg-primary/20 border border-primary/40 flex items-center justify-center shrink-0 text-primary">
                        <Shield className="size-5" />
                    </div>
                    <div className="space-y-1">
                        <h3 className="text-sm font-semibold text-on-surface flex items-center gap-2">
                            Acesso Restrito & Provisionamento Corporativo
                            <span className="px-2 py-0.2 rounded text-[10px] font-mono uppercase tracking-wider bg-primary/20 text-primary border border-primary/30">
                                Cadastro Público Desativado
                            </span>
                        </h3>
                        <p className="text-xs text-on-surface-variant leading-relaxed">
                            Por diretriz de conformidade e segurança da Solar Premium, usuários comuns não possuem permissão de auto-cadastro público.
                            Novos acessos à plataforma devem ser provisionados exclusivamente por Super Administradores nesta tela.
                        </p>
                    </div>
                </div>
            </div>

            {/* KPI Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <MetricCard
                    title="Total de Usuários"
                    value={stats.total}
                    icon={Users}
                    iconColor="primary"
                    trendLabel={`${stats.active} ativos no sistema`}
                />
                <MetricCard
                    title="Super Administradores"
                    value={stats.super_admins}
                    icon={ShieldCheck}
                    iconColor="warning"
                    trendLabel="Governança global"
                />
                <MetricCard
                    title="Engenharia & Campo"
                    value={stats.engineers}
                    icon={Wrench}
                    iconColor="secondary"
                    trendLabel="Projetos e Usinas"
                />
                <MetricCard
                    title="Comercial & CRM"
                    value={stats.commercial}
                    icon={Briefcase}
                    iconColor="tertiary"
                    trendLabel="Funil & Negociações"
                />
            </div>

            {/* Filtros e Busca */}
            <div className="rounded-xl border border-border-subtle bg-surface-container-low p-4 space-y-3">
                <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                    <form onSubmit={handleSearch} className="flex-1 flex items-center gap-2">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-on-surface-variant" />
                            <Input
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Buscar por nome, e-mail ou telefone..."
                                className="pl-9 bg-surface-container-high/60 border-border-subtle"
                            />
                        </div>
                        <Button type="submit" variant="secondary" className="shrink-0">
                            Buscar
                        </Button>
                    </form>

                    <div className="flex flex-wrap items-center gap-2">
                        {/* Filtro de Papel */}
                        <select
                            value={selectedRole}
                            onChange={(e) => handleRoleChange(e.target.value)}
                            aria-label="Filtrar por perfil"
                            className="h-9 px-3 rounded-md text-xs font-medium bg-surface-container-high/80 border border-border-subtle text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
                        >
                            <option value="all">Todos os Perfis</option>
                            {availableRoles.map((r) => (
                                <option key={r.value} value={r.value}>
                                    {r.label}
                                </option>
                            ))}
                        </select>

                        {/* Filtro de Status */}
                        <select
                            value={selectedStatus}
                            onChange={(e) => handleStatusChange(e.target.value)}
                            aria-label="Filtrar por status"
                            className="h-9 px-3 rounded-md text-xs font-medium bg-surface-container-high/80 border border-border-subtle text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
                        >
                            <option value="all">Todos os Status</option>
                            <option value="active">Ativos</option>
                            <option value="inactive">Inativos</option>
                        </select>

                        {hasActiveFilters && (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={handleClearFilters}
                                className="text-xs text-on-surface-variant hover:text-on-surface"
                            >
                                Limpar
                            </Button>
                        )}
                    </div>
                </div>
            </div>

            {/* Tabela de Usuários */}
            <div className="rounded-xl border border-border-subtle bg-surface-container-low overflow-hidden shadow-sm">
                <Table>
                    <TableHeader className="bg-surface-container-high/40">
                        <TableRow className="border-border-subtle hover:bg-transparent">
                            <TableHead className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                                Colaborador
                            </TableHead>
                            <TableHead className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                                Função / Perfil
                            </TableHead>
                            <TableHead className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                                Telefone
                            </TableHead>
                            <TableHead className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                                Segurança (2FA)
                            </TableHead>
                            <TableHead className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                                Status
                            </TableHead>
                            <TableHead className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                                Cadastrado em
                            </TableHead>
                            <TableHead className="text-right text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                                Ações
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {users.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={7} className="h-44 text-center">
                                    <div className="flex flex-col items-center justify-center space-y-2 text-on-surface-variant">
                                        <Users className="size-8 opacity-40" />
                                        <p className="text-sm font-medium">Nenhum usuário encontrado</p>
                                        <p className="text-xs text-on-surface-variant/70">
                                            {hasActiveFilters
                                                ? 'Tente ajustar os filtros ou o termo de busca.'
                                                : 'Comece cadastrando o primeiro usuário.'}
                                        </p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            users.map((user) => {
                                const isCurrentUser = currentUserId === user.id;

                                return (
                                    <TableRow
                                        key={user.id}
                                        className="border-border-subtle hover:bg-surface-container-high/30 transition-colors"
                                    >
                                        {/* Colaborador */}
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <div className="size-9 rounded-full bg-surface-container-highest border border-border-subtle flex items-center justify-center font-bold text-xs text-primary shrink-0 shadow-inner">
                                                    {getInitials(user.name)}
                                                </div>
                                                <div className="space-y-0.5 truncate">
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-medium text-sm text-on-surface">
                                                            {user.name}
                                                        </span>
                                                        {isCurrentUser && (
                                                            <span className="px-1.5 py-0.2 rounded text-[10px] font-medium bg-primary/20 text-primary border border-primary/30">
                                                                Você
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="flex items-center gap-1.5 text-xs text-on-surface-variant">
                                                        <Mail className="size-3" />
                                                        <span className="truncate">{user.email}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </TableCell>

                                        {/* Função */}
                                        <TableCell>{getRoleBadge(user.role)}</TableCell>

                                        {/* Telefone */}
                                        <TableCell>
                                            {user.phone ? (
                                                <span className="text-xs text-on-surface font-mono flex items-center gap-1">
                                                    <Phone className="size-3 text-on-surface-variant" />
                                                    {user.phone}
                                                </span>
                                            ) : (
                                                <span className="text-xs text-on-surface-variant/60">—</span>
                                            )}
                                        </TableCell>

                                        {/* 2FA */}
                                        <TableCell>
                                            {user.two_factor_enabled ? (
                                                <span className="inline-flex items-center gap-1 text-xs text-tertiary">
                                                    <CheckCircle2 className="size-3.5" />
                                                    Ativado
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1 text-xs text-on-surface-variant/60">
                                                    <KeyRound className="size-3.5" />
                                                    Pendente
                                                </span>
                                            )}
                                        </TableCell>

                                        {/* Status */}
                                        <TableCell>
                                            <StatusPill
                                                status={user.is_active ? 'online' : 'critical'}
                                                label={user.is_active ? 'Ativo' : 'Inativo'}
                                            />
                                        </TableCell>

                                        {/* Criado em */}
                                        <TableCell className="text-xs text-on-surface-variant font-mono">
                                            {user.created_at}
                                        </TableCell>

                                        {/* Ações */}
                                        <TableCell className="text-right">
                                            <div className="flex items-center justify-end gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleOpenEdit(user)}
                                                    className="size-8 p-0 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high"
                                                    title="Editar colaborador"
                                                >
                                                    <Edit2 className="size-3.5" />
                                                </Button>

                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    disabled={isCurrentUser}
                                                    onClick={() => setUserToDelete(user)}
                                                    className="size-8 p-0 text-destructive/80 hover:text-destructive hover:bg-destructive/10 disabled:opacity-30 disabled:pointer-events-none"
                                                    title={isCurrentUser ? 'Você não pode excluir sua própria conta' : 'Excluir usuário'}
                                                >
                                                    <Trash2 className="size-3.5" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Slide-over Sheet de Criação / Edição de Usuário */}
            <UserSheet
                open={isSheetOpen}
                onOpenChange={setIsSheetOpen}
                userToEdit={editingUser}
                availableRoles={availableRoles}
            />

            {/* Modal de Confirmação de Exclusão */}
            <Dialog open={Boolean(userToDelete)} onOpenChange={(open) => !open && setUserToDelete(null)}>
                <DialogContent className="sm:max-w-md bg-surface-container-low border-border-subtle">
                    <DialogHeader>
                        <div className="size-11 rounded-full bg-destructive/10 border border-destructive/20 text-destructive flex items-center justify-center mb-2">
                            <AlertTriangle className="size-5" />
                        </div>
                        <DialogTitle className="text-lg font-headline text-on-surface">
                            Confirmar Exclusão de Usuário
                        </DialogTitle>
                        <DialogDescription className="text-xs text-on-surface-variant">
                            Você tem certeza que deseja remover permanentemente o acesso do usuário{' '}
                            <strong className="text-on-surface font-semibold">{userToDelete?.name}</strong>{' '}
                            ({userToDelete?.email})? Esta ação não pode ser desfeita.
                        </DialogDescription>
                    </DialogHeader>

                    <DialogFooter className="gap-2 sm:gap-0 mt-4">
                        <Button
                            variant="outline"
                            onClick={() => setUserToDelete(null)}
                            disabled={isDeleting}
                        >
                            Cancelar
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={confirmDelete}
                            disabled={isDeleting}
                            className="bg-destructive hover:bg-destructive/90"
                        >
                            {isDeleting ? 'Excluindo...' : 'Confirmar Exclusão'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
