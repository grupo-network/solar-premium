import { Form, Head } from '@inertiajs/react';
import {
    ShieldCheck,
    Mail,
    Lock,
    CheckCircle2,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import TeamInvitationAlert from '@/components/team-invitation-alert';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { store } from '@/routes/login';
import { request } from '@/routes/password';
import type { TeamInvitationContext } from '@/types';

type Props = {
    status?: string;
    canResetPassword: boolean;
    teamInvitation?: TeamInvitationContext | null;
};

export default function Login({
    status,
    canResetPassword,
    teamInvitation,
}: Props) {
    return (
        <div className="h-screen h-dvh w-full flex flex-col lg:flex-row bg-surface text-on-surface selection:bg-primary/20 selection:text-on-surface overflow-hidden">
            <Head title="Entrar" />

            {/* PAINEL INSTITUCIONAL & ENGENHARIA SOLAR (ESQUERDA) */}
            <div className="relative hidden lg:flex lg:w-1/2 xl:w-7/12 flex-col justify-between p-8 xl:p-12 border-r border-border-subtle bg-surface-container-low overflow-hidden">

                {/* Topo: Logo Solar Premium */}
                <div className="relative z-10 flex items-center">
                    <AppLogo
                        collapsible={false}
                        logoClassName="h-10 max-w-[200px]"
                    />
                </div>

                {/* Centro: o que a plataforma cobre, com os módulos reais */}
                <div className="relative z-10 max-w-lg space-y-4 my-auto">
                    <h1 className="font-headline text-4xl xl:text-5xl font-normal leading-[1.1] text-on-surface tracking-tight">
                        Da proposta à usina em operação
                    </h1>
                    <p className="text-sm text-on-surface-variant leading-relaxed font-sans">
                        Funil comercial e propostas, engenharia e homologação, diário de obra, almoxarifado, ferramentaria e O&M das usinas fotovoltaicas em um só sistema.
                    </p>
                </div>

                {/* Rodapé do Painel Esquerdo: Garantia de Segurança */}
                <div className="relative z-10 flex items-center justify-between text-xs text-on-surface-variant border-t border-border-subtle pt-4">
                    <div className="flex items-center gap-2">
                        <ShieldCheck className="size-4 text-on-surface-variant shrink-0" />
                        <span>Acesso restrito a colaboradores Solar Premium</span>
                    </div>
                </div>
            </div>

            {/* PAINEL DE FORMULÁRIO DE LOGIN (DIREITA) */}
            <div className="flex-1 flex flex-col justify-between p-6 sm:p-8 lg:p-12 xl:p-16 bg-surface relative overflow-hidden h-full">
                {/* Logo visível em telas menores (mobile/tablet) */}
                <div className="lg:hidden flex items-center justify-between pb-3 border-b border-border dark:border-border-subtle">
                    <AppLogo
                        collapsible={false}
                        logoClassName="h-8 max-w-[160px]"
                    />
                    <span className="text-[11px] font-mono font-medium px-2 py-0.5 rounded bg-surface-container-low dark:bg-surface-container text-on-surface-variant border border-border dark:border-border-subtle">
                        Acesso restrito
                    </span>
                </div>

                {/* Formulário Central (Totalmente ajustado para caber sem rolagem) */}
                <div className="w-full max-w-sm sm:max-w-md mx-auto my-auto space-y-6">
                    {/* Cabeçalho do Login */}
                    <div className="space-y-2">
                        <h2 className="font-headline text-2xl sm:text-3xl font-medium text-on-surface tracking-tight">
                            Entrar
                        </h2>
                        <p className="text-xs text-on-surface-variant leading-relaxed">
                            Use seu e-mail corporativo para acessar usinas, propostas e operações.
                        </p>
                    </div>

                    {/* Mensagem de Convite de Equipe (se houver) */}
                    {teamInvitation && (
                        <TeamInvitationAlert
                            invitation={teamInvitation}
                            action="Log in"
                        />
                    )}

                    {/* Mensagem de Status de Sessão */}
                    {status && (
                        <div className="p-3 rounded-xl bg-tertiary/10 border border-tertiary/25 text-tertiary text-xs flex items-center gap-2">
                            <CheckCircle2 className="size-4 shrink-0" />
                            <span>{status}</span>
                        </div>
                    )}

                    {/* Formulário de Acesso */}
                    <Form
                        {...store.form()}
                        resetOnSuccess={['password']}
                        className="space-y-4"
                    >
                        {({ processing, errors }) => (
                            <>
                                {/* Campo: E-mail Corporativo */}
                                <div className="space-y-1.5">
                                    <Label htmlFor="email" className="text-xs font-medium text-on-surface flex items-center gap-1.5">
                                        <Mail className="size-3.5 text-secondary" />
                                        <span>E-mail corporativo</span>
                                    </Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        name="email"
                                        required
                                        autoFocus
                                        tabIndex={1}
                                        autoComplete="email"
                                        placeholder="usuario@solarpremium.com.br"
                                        className="h-10 text-xs bg-surface-container-low border-border-subtle text-on-surface placeholder:text-on-surface-variant/70"
                                    />
                                    <InputError message={errors.email} />
                                </div>

                                {/* Campo: Senha */}
                                <div className="space-y-1.5">
                                    <div className="flex items-center justify-between">
                                        <Label htmlFor="password" className="text-xs font-medium text-on-surface flex items-center gap-1.5">
                                            <Lock className="size-3.5 text-secondary" />
                                            <span>Senha</span>
                                        </Label>
                                        {canResetPassword && (
                                            <TextLink
                                                href={request()}
                                                className="text-xs font-medium text-primary decoration-primary/40 hover:text-primary/80 hover:underline"
                                                tabIndex={5}
                                            >
                                                Esqueceu a senha?
                                            </TextLink>
                                        )}
                                    </div>
                                    <PasswordInput
                                        id="password"
                                        name="password"
                                        required
                                        tabIndex={2}
                                        autoComplete="current-password"
                                        placeholder="Digite sua senha"
                                        className="h-10 text-xs bg-surface-container-low border-border-subtle text-on-surface placeholder:text-on-surface-variant/70"
                                    />
                                    <InputError message={errors.password} />
                                </div>

                                {/* Lembrar de Mim */}
                                <div className="flex items-center space-x-3 pt-0.5">
                                    <Checkbox
                                        id="remember"
                                        name="remember"
                                        tabIndex={3}
                                        className="border-on-surface-variant/40 bg-surface-container-lowest dark:bg-surface-container dark:border-border-subtle data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                                    />
                                    <Label
                                        htmlFor="remember"
                                        className="text-xs text-on-surface-variant font-medium cursor-pointer"
                                    >
                                        Lembrar de mim neste dispositivo
                                    </Label>
                                </div>

                                {/* Botão primário */}
                                <Button
                                    type="submit"
                                    variant="sunrise"
                                    className="w-full h-11 text-sm font-medium gap-2 mt-1"
                                    tabIndex={4}
                                    disabled={processing}
                                    data-test="login-button"
                                >
                                    {processing ? (
                                        <>
                                            <Spinner className="size-4" />
                                            <span>Entrando</span>
                                        </>
                                    ) : (
                                        <>
                                            <span>Entrar</span>
                                        </>
                                    )}
                                </Button>
                            </>
                        )}
                    </Form>
                </div>

                {/* Rodapé Discreto */}
                <div className="text-center text-[11px] text-on-surface-variant/80 dark:text-on-surface-variant/60 pt-3 border-t border-border dark:border-border-subtle/30">
                    <span>© {new Date().getFullYear()} Solar Premium EPC</span>
                </div>
            </div>
        </div>
    );
}
