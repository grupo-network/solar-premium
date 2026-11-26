import { useState, useEffect } from 'react';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetDescription,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { router } from '@inertiajs/react';
import {
    User,
    Mail,
    Phone,
    Shield,
    Lock,
    KeyRound,
    Sparkles,
    Check,
    ShieldCheck,
    Eye,
    EyeOff,
    LayoutGrid,
} from 'lucide-react';

export interface AdminUser {
    id: number;
    name: string;
    email: string;
    role: string;
    roles?: string[];
    allowed_modules?: string[];
    phone?: string | null;
    is_active: boolean;
    created_at: string;
    two_factor_enabled: boolean;
}

export interface RoleOption {
    value: string;
    label: string;
    description: string;
    default_modules?: string[];
}

export interface ModuleOption {
    value: string;
    label: string;
    description: string;
    sector: string;
    path: string;
}

interface UserSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    userToEdit?: AdminUser | null;
    availableRoles: RoleOption[];
    availableModules: ModuleOption[];
}

export function UserSheet({
    open,
    onOpenChange,
    userToEdit,
    availableRoles,
    availableModules,
}: UserSheetProps) {
    const isEditing = Boolean(userToEdit);

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [selectedRoles, setSelectedRoles] = useState<string[]>(['engineer']);
    const [selectedModules, setSelectedModules] = useState<string[]>([]);
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [isActive, setIsActive] = useState(true);
    const [showPassword, setShowPassword] = useState(false);
    const [processing, setProcessing] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const allModuleKeys = availableModules.map((m) => m.value);

    const defaultModulesFor = (rolesList: string[]) => {
        const collected = new Set<string>();
        rolesList.forEach((roleValue) => {
            const found = availableRoles.find((r) => r.value === roleValue);
            (found?.default_modules ?? []).forEach((mod) => collected.add(mod));
        });
        return Array.from(collected);
    };

    useEffect(() => {
        if (userToEdit) {
            const initialRoles =
                userToEdit.roles && userToEdit.roles.length > 0
                    ? userToEdit.roles
                    : [userToEdit.role || 'member'];
            const initialModules =
                userToEdit.allowed_modules && userToEdit.allowed_modules.length >= 0
                    ? userToEdit.allowed_modules
                    : defaultModulesFor(initialRoles);

            setName(userToEdit.name);
            setEmail(userToEdit.email);
            setSelectedRoles(initialRoles);
            setSelectedModules(
                initialRoles.includes('super_admin') ? allModuleKeys : initialModules
            );
            setPhone(userToEdit.phone || '');
            setPassword('');
            setIsActive(userToEdit.is_active);
            setErrors({});
        } else {
            const defaultRoles = ['engineer'];
            setName('');
            setEmail('');
            setSelectedRoles(defaultRoles);
            setSelectedModules(defaultModulesFor(defaultRoles));
            setPhone('');
            setPassword('');
            setIsActive(true);
            setErrors({});
        }
    }, [userToEdit, open]);

    const isSuperAdminSelected = selectedRoles.includes('super_admin');

    const toggleRole = (roleValue: string, checked: boolean) => {
        const nextRoles = checked
            ? Array.from(new Set([...selectedRoles, roleValue]))
            : selectedRoles.filter((r) => r !== roleValue);

        setSelectedRoles(nextRoles);

        if (nextRoles.includes('super_admin')) {
            setSelectedModules(allModuleKeys);
            return;
        }

        const roleMeta = availableRoles.find((r) => r.value === roleValue);
        const toggledRoleDefaults = roleMeta?.default_modules ?? [];

        if (checked) {
            setSelectedModules((prev) =>
                Array.from(new Set([...prev, ...toggledRoleDefaults]))
            );
        } else {
            const remainingDefaults = new Set(defaultModulesFor(nextRoles));
            setSelectedModules((prev) =>
                prev.filter(
                    (mod) => !toggledRoleDefaults.includes(mod) || remainingDefaults.has(mod)
                )
            );
        }
    };

    const toggleModule = (moduleValue: string, checked: boolean) => {
        if (isSuperAdminSelected) {
            return;
        }

        setSelectedModules((prev) =>
            checked
                ? Array.from(new Set([...prev, moduleValue]))
                : prev.filter((m) => m !== moduleValue)
        );
    };

    const handleSelectAllModules = () => {
        setSelectedModules(allModuleKeys);
    };

    const handleClearModules = () => {
        if (isSuperAdminSelected) {
            return;
        }
        setSelectedModules([]);
    };

    const generateRandomPassword = () => {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%';
        let result = '';
        for (let i = 0; i < 12; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        setPassword(result);
        setShowPassword(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setErrors({});

        if (selectedRoles.length === 0) {
            setErrors({ roles: 'Selecione pelo menos um perfil de acesso.' });
            return;
        }

        setProcessing(true);

        const primaryRole = selectedRoles.includes('super_admin')
            ? 'super_admin'
            : selectedRoles[0];

        const payload: Record<string, any> = {
            name,
            email,
            role: primaryRole,
            roles: selectedRoles,
            allowed_modules: isSuperAdminSelected ? allModuleKeys : selectedModules,
            phone: phone || null,
            is_active: isActive,
        };

        if (password) {
            payload.password = password;
        }

        if (isEditing && userToEdit) {
            router.put(`/users/${userToEdit.id}`, payload, {
                onSuccess: () => {
                    setProcessing(false);
                    onOpenChange(false);
                },
                onError: (errs) => {
                    setProcessing(false);
                    setErrors(errs);
                },
            });
        } else {
            router.post('/users', payload, {
                onSuccess: () => {
                    setProcessing(false);
                    onOpenChange(false);
                },
                onError: (errs) => {
                    setProcessing(false);
                    setErrors(errs);
                },
            });
        }
    };

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent
                side="right"
                className="w-full sm:max-w-xl md:max-w-2xl h-full flex flex-col p-0 overflow-hidden bg-surface-container-low border-l border-border-glass text-on-surface shadow-2xl"
            >
                {/* Cabeçalho */}
                <SheetHeader className="p-6 pb-4 bg-surface-container-lowest border-b border-border-subtle shrink-0 pr-12">
                    <div className="flex items-center gap-2 mb-1.5">
                        <span className="font-mono text-xs font-bold text-primary bg-primary/10 px-2.5 py-1 rounded border border-primary/20 flex items-center gap-1.5">
                            <ShieldCheck className="size-3.5" />
                            <span>SUPER ADMIN • GOVERNANÇA</span>
                        </span>
                        <span className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded bg-surface-container-high text-on-surface-variant border border-border-subtle">
                            {isEditing ? 'Edição de Usuário' : 'Novo Cadastro'}
                        </span>
                    </div>
                    <SheetTitle className="text-2xl font-headline font-semibold text-on-surface tracking-tight">
                        {isEditing ? `Editar Usuário: ${userToEdit?.name}` : 'Provisionar Novo Usuário'}
                    </SheetTitle>
                    <SheetDescription className="text-xs text-on-surface-variant">
                        {isEditing
                            ? 'Atualize o perfil funcional, dados de contato ou redefina a senha de acesso.'
                            : 'Cadastre credenciais corporativas e atribua o perfil correspondente na operação de EPC.'}
                    </SheetDescription>
                </SheetHeader>

                {/* Formulário com rolagem */}
                <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
                    <div className="flex-1 overflow-y-auto p-6 space-y-5 scrollbar-thin">
                        {/* Seção 1: Dados Pessoais & Contato */}
                        <div className="bg-surface-container rounded-2xl p-5 border border-border-subtle space-y-4 shadow-xs">
                            <div className="flex items-center gap-2 text-primary font-semibold text-xs border-b border-border-subtle pb-2.5">
                                <User className="size-4" />
                                <span>Identificação do Colaborador</span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                                <div className="space-y-1.5 sm:col-span-2">
                                    <Label htmlFor="user-name" className="text-xs font-medium text-on-surface">
                                        Nome Completo *
                                    </Label>
                                    <Input
                                        id="user-name"
                                        required
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="Ex: Carlos Eduardo Silveira"
                                        className="h-9.5 text-xs bg-surface-container-high"
                                    />
                                    {errors.name && <span className="text-[11px] text-destructive">{errors.name}</span>}
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="user-email" className="text-xs font-medium text-on-surface flex items-center gap-1.5">
                                        <Mail className="size-3 text-secondary" />
                                        <span>E-mail Corporativo *</span>
                                    </Label>
                                    <Input
                                        id="user-email"
                                        type="email"
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="carlos@solarpremium.com.br"
                                        className="h-9.5 text-xs bg-surface-container-high"
                                    />
                                    {errors.email && <span className="text-[11px] text-destructive">{errors.email}</span>}
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="user-phone" className="text-xs font-medium text-on-surface flex items-center gap-1.5">
                                        <Phone className="size-3 text-secondary" />
                                        <span>Telefone / WhatsApp</span>
                                    </Label>
                                    <Input
                                        id="user-phone"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        placeholder="(11) 98765-4321"
                                        className="h-9.5 text-xs bg-surface-container-high font-mono"
                                    />
                                    {errors.phone && <span className="text-[11px] text-destructive">{errors.phone}</span>}
                                </div>
                            </div>
                        </div>

                        {/* Seção 2: Perfis de Acesso com Checkboxes */}
                        <div className="bg-surface-container rounded-2xl p-5 border border-border-subtle space-y-4 shadow-xs">
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-2.5">
                                <div className="flex items-center gap-2 text-secondary font-semibold text-xs">
                                    <Shield className="size-4" />
                                    <span>Perfis de Acesso *</span>
                                </div>
                                <span className="text-[11px] font-mono text-on-surface-variant">
                                    {selectedRoles.length} selecionado(s)
                                </span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                {availableRoles.map((roleOpt) => {
                                    const isSelected = selectedRoles.includes(roleOpt.value);
                                    const checkboxId = `role-checkbox-${roleOpt.value}`;

                                    return (
                                        <label
                                            key={roleOpt.value}
                                            htmlFor={checkboxId}
                                            className={`p-3 rounded-xl border transition-all cursor-pointer flex items-start gap-3 ${
                                                isSelected
                                                    ? 'bg-surface-container-high border-primary/50 shadow-xs ring-1 ring-primary/30'
                                                    : 'bg-surface-container-low border-border-subtle hover:border-border-glass hover:bg-surface-container'
                                            }`}
                                        >
                                            <Checkbox
                                                id={checkboxId}
                                                checked={isSelected}
                                                onCheckedChange={(checked) =>
                                                    toggleRole(roleOpt.value, checked === true)
                                                }
                                                className="mt-0.5"
                                            />
                                            <div className="min-w-0 flex-1">
                                                <span
                                                    className={`text-xs font-semibold block ${
                                                        isSelected ? 'text-primary' : 'text-on-surface'
                                                    }`}
                                                >
                                                    {roleOpt.label}
                                                </span>
                                                <p className="text-[10px] text-on-surface-variant mt-1 leading-snug">
                                                    {roleOpt.description}
                                                </p>
                                            </div>
                                        </label>
                                    );
                                })}
                            </div>
                            {(errors.roles || errors.role) && (
                                <span role="alert" className="text-[11px] text-destructive block">
                                    {errors.roles || errors.role}
                                </span>
                            )}
                        </div>

                        {/* Seção 3: Módulos com Acesso Liberado */}
                        <div className="bg-surface-container rounded-2xl p-5 border border-border-subtle space-y-4 shadow-xs">
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-2.5">
                                <div className="flex items-center gap-2 text-primary font-semibold text-xs">
                                    <LayoutGrid className="size-4" />
                                    <span>Módulos com Acesso Liberado</span>
                                </div>
                                <div className="flex items-center gap-2 text-[11px]">
                                    <span className="font-mono text-on-surface-variant">
                                        {selectedModules.length}/{availableModules.length}
                                    </span>
                                    {!isSuperAdminSelected && (
                                        <>
                                            <span className="text-on-surface-variant/40">|</span>
                                            <button
                                                type="button"
                                                onClick={handleSelectAllModules}
                                                className="text-primary hover:underline cursor-pointer"
                                            >
                                                Marcar todos
                                            </button>
                                            <span className="text-on-surface-variant/40">|</span>
                                            <button
                                                type="button"
                                                onClick={handleClearModules}
                                                className="text-on-surface-variant hover:text-on-surface cursor-pointer"
                                            >
                                                Limpar
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>

                            {isSuperAdminSelected && (
                                <p className="text-[11px] text-on-warning-container bg-warning-container border border-warning-border rounded-lg px-3 py-2">
                                    O perfil Super Administrador concede acesso irrestrito a todos os módulos da plataforma.
                                </p>
                            )}

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                {availableModules.map((mod) => {
                                    const isChecked = isSuperAdminSelected || selectedModules.includes(mod.value);
                                    const checkboxId = `module-checkbox-${mod.value}`;

                                    return (
                                        <label
                                            key={mod.value}
                                            htmlFor={checkboxId}
                                            className={`p-3 rounded-xl border transition-all flex items-start gap-3 ${
                                                isSuperAdminSelected
                                                    ? 'cursor-not-allowed opacity-80'
                                                    : 'cursor-pointer'
                                            } ${
                                                isChecked
                                                    ? 'bg-surface-container-high border-secondary/50 shadow-xs ring-1 ring-secondary/20'
                                                    : 'bg-surface-container-low border-border-subtle hover:border-border-glass hover:bg-surface-container'
                                            }`}
                                        >
                                            <Checkbox
                                                id={checkboxId}
                                                checked={isChecked}
                                                disabled={isSuperAdminSelected}
                                                onCheckedChange={(checked) =>
                                                    toggleModule(mod.value, checked === true)
                                                }
                                                className="mt-0.5"
                                            />
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center justify-between gap-2">
                                                    <span
                                                        className={`text-xs font-semibold truncate ${
                                                            isChecked ? 'text-on-surface' : 'text-on-surface-variant'
                                                        }`}
                                                    >
                                                        {mod.label}
                                                    </span>
                                                    <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-surface-container-lowest text-on-surface-variant border border-border-subtle/60 shrink-0">
                                                        {mod.sector}
                                                    </span>
                                                </div>
                                                <p className="text-[10px] text-on-surface-variant mt-1 leading-snug">
                                                    {mod.description}
                                                </p>
                                            </div>
                                        </label>
                                    );
                                })}
                            </div>
                            {errors.allowed_modules && (
                                <span role="alert" className="text-[11px] text-destructive block">
                                    {errors.allowed_modules}
                                </span>
                            )}
                        </div>

                        {/* Seção 3: Credencial de Acesso (Senha) */}
                        <div className="bg-surface-container rounded-2xl p-5 border border-border-subtle space-y-4 shadow-xs">
                            <div className="flex items-center justify-between border-b border-border-subtle pb-2.5">
                                <div className="flex items-center gap-2 text-on-surface font-semibold text-xs">
                                    <Lock className="size-4 text-tertiary" />
                                    <span>{isEditing ? 'Redefinir Senha (Opcional)' : 'Senha Inicial de Acesso *'}</span>
                                </div>
                                <Button
                                    type="button"
                                    variant="glass"
                                    size="sm"
                                    onClick={generateRandomPassword}
                                    className="h-7 text-[11px] gap-1.5 text-primary hover:text-white"
                                >
                                    <Sparkles className="size-3 text-primary" />
                                    <span>Gerar Senha Segura</span>
                                </Button>
                            </div>

                            <div className="space-y-2 text-xs">
                                <Label htmlFor="user-password" className="text-xs font-medium text-on-surface">
                                    {isEditing ? 'Nova Senha (deixe em branco para manter a atual):' : 'Senha Inicial (mínimo 8 caracteres):'}
                                </Label>
                                <div className="relative">
                                    <Input
                                        id="user-password"
                                        type={showPassword ? 'text' : 'password'}
                                        required={!isEditing}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder={isEditing ? 'Manter senha atual' : 'Defina uma senha forte'}
                                        className="h-9.5 text-xs bg-surface-container-high pr-10 font-mono"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface"
                                    >
                                        {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                                    </button>
                                </div>
                                {errors.password && <span className="text-[11px] text-destructive">{errors.password}</span>}

                                {password && (
                                    <div className="flex items-center gap-2 px-3 py-1.5 bg-surface-container-high rounded-lg text-[11px] text-secondary font-mono">
                                        <KeyRound className="size-3.5 text-primary shrink-0" />
                                        <span>Senha digitada: <strong>{password}</strong> (anote e envie com segurança ao colaborador)</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Seção 4: Status Operacional */}
                        <div className="bg-surface-container rounded-2xl p-4.5 border border-border-subtle flex items-center justify-between text-xs">
                            <div>
                                <span className="font-semibold text-on-surface block">Status do Usuário</span>
                                <span className="text-on-surface-variant text-[11px] block mt-0.5">
                                    Usuários inativos são bloqueados no login imediatamente.
                                </span>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsActive(!isActive)}
                                className={`px-3 py-1.5 rounded-xl font-semibold text-xs border transition-all cursor-pointer ${
                                    isActive
                                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                                        : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                                }`}
                            >
                                {isActive ? 'Ativo na Plataforma' : 'Acesso Desativado'}
                            </button>
                        </div>
                    </div>

                    {/* Rodapé fixo com botões */}
                    <div className="p-4 px-6 bg-surface-container-lowest border-t border-border-subtle flex items-center justify-end gap-3 shrink-0">
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => onOpenChange(false)}
                            className="h-9 text-xs px-4"
                            disabled={processing}
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            variant="sunrise"
                            size="sm"
                            className="h-9 text-xs px-5 gap-1.5 shadow-sm font-semibold"
                            disabled={processing}
                        >
                            <Check className="size-3.5" />
                            <span>{isEditing ? 'Salvar Alterações' : 'Criar Usuário'}</span>
                        </Button>
                    </div>
                </form>
            </SheetContent>
        </Sheet>
    );
}
