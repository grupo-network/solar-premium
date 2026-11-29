import { Form, Head } from '@inertiajs/react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import TeamInvitationAlert from '@/components/team-invitation-alert';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import AppLogo from '@/components/app-logo';
import { store } from '@/routes/login';
import { request } from '@/routes/password';
import type { TeamInvitationContext } from '@/types';
import {
    Zap,
    ShieldCheck,
    Mail,
    Lock,
    Sparkles,
    CheckCircle2,
} from 'lucide-react';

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
        <div className="h-screen h-dvh w-full flex flex-col lg:flex-row bg-surface text-on-surface dark:bg-[#040b08] dark:text-[#ebe1d7] selection:bg-primary/20 dark:selection:bg-primary/30 selection:text-on-surface dark:selection:text-white overflow-hidden">
            <Head title="Acesso à Plataforma • Solar Premium ERP" />

            {/* PAINEL INSTITUCIONAL & ENGENHARIA SOLAR (ESQUERDA) */}
            <div className="relative hidden lg:flex lg:w-1/2 xl:w-7/12 flex-col justify-between p-8 xl:p-12 border-r border-border dark:border-[rgba(245,235,225,0.08)] bg-gradient-to-br from-[#f3ede2] via-[#f7f5f0] to-[#efe4d4] dark:from-[#07130e] dark:via-[#040b08] dark:to-[#120a04] overflow-hidden">
                {/* Iluminação Atmosférica & Glow Sunrise Pulse */}
                <div className="absolute -top-32 -left-32 w-96 h-96 bg-primary/15 dark:bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
                <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-emerald-600/10 dark:bg-emerald-500/10 rounded-full blur-[140px] pointer-events-none" />

                {/* Topo: Logo Solar Premium */}
                <div className="relative z-10 flex items-center">
                    <AppLogo
                        collapsible={false}
                        logoClassName="h-10 max-w-[200px]"
                    />
                </div>

                {/* Centro: Hero Editorial de Alta Performance */}
                <div className="relative z-10 max-w-lg space-y-5 my-auto">
                    <span className="text-xs uppercase font-bold tracking-wider px-3 py-1.5 rounded-md bg-surface-container-lowest/90 dark:bg-surface-container text-secondary border border-border dark:border-border-subtle shadow-xs dark:shadow-none inline-flex items-center gap-1.5">
                        <Sparkles className="size-3.5 text-primary" />
                        <span>Plataforma Integrada de Alta Performance</span>
                    </span>
                    <h1 className="font-headline text-3xl sm:text-4xl xl:text-5xl font-semibold leading-[1.18] text-on-surface tracking-tight">
                        Gestão Inteligente de Usinas Solares & Ciclo EPC
                    </h1>
                    <p className="text-sm text-on-surface-variant leading-relaxed font-sans">
                        Eficiência operacional, controle de engenharia e governança técnica para projetos fotovoltaicos de ponta a ponta.
                    </p>
                </div>

                {/* Rodapé do Painel Esquerdo: Garantia de Segurança */}
                <div className="relative z-10 flex items-center justify-between text-xs text-on-surface-variant border-t border-border dark:border-border-subtle/50 pt-4">
                    <div className="flex items-center gap-2">
                        <ShieldCheck className="size-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                        <span>Ambiente corporativo blindado • Criptografia ponta a ponta</span>
                    </div>
                    <span className="font-mono text-[11px] font-medium text-secondary">
                        Solar Premium Cloud
                    </span>
                </div>
            </div>

            {/* PAINEL DE FORMULÁRIO DE LOGIN (DIREITA) */}
            <div className="flex-1 flex flex-col justify-between p-6 sm:p-8 lg:p-12 xl:p-16 bg-surface-container-lowest dark:bg-[#07110c] relative overflow-hidden h-full">
                {/* Logo visível em telas menores (mobile/tablet) */}
                <div className="lg:hidden flex items-center justify-between pb-3 border-b border-border dark:border-border-subtle">
                    <AppLogo
                        collapsible={false}
                        logoClassName="h-8 max-w-[160px]"
                    />
                    <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded bg-surface-container-low dark:bg-surface-container text-on-surface-variant border border-border dark:border-border-subtle">
                        Acesso Restrito
                    </span>
                </div>

                {/* Formulário Central (Totalmente ajustado para caber sem rolagem) */}
                <div className="w-full max-w-sm sm:max-w-md mx-auto my-auto space-y-6">
                    {/* Cabeçalho do Login */}
                    <div className="space-y-2">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-orange-50 text-[#c24900] border border-orange-200/90 dark:bg-surface-container text-[11px] font-semibold dark:text-primary dark:border-primary/20">
                            <Lock className="size-3 text-[#c24900] dark:text-primary" />
                            <span>ACESSO RESTRITO</span>
                        </div>
                        <h2 className="font-headline text-2xl sm:text-3xl font-semibold text-on-surface tracking-tight">
                            Entrar na Plataforma
                        </h2>
                        <p className="text-xs text-on-surface-variant leading-relaxed">
                            Informe suas credenciais corporativas para acessar o painel de usinas, propostas e operações.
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
                        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 dark:bg-emerald-500/10 dark:border-emerald-500/30 dark:text-emerald-400 text-xs flex items-center gap-2">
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
                                    <Label htmlFor="email" className="text-xs font-semibold text-on-surface flex items-center gap-1.5">
                                        <Mail className="size-3.5 text-secondary" />
                                        <span>E-mail Corporativo</span>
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
                                        className="h-10 text-xs bg-surface-container-low/80 dark:bg-surface-container border-border dark:border-border-subtle focus:border-primary focus:ring-1 focus:ring-primary transition-all text-on-surface placeholder:text-on-surface-variant/70"
                                    />
                                    <InputError message={errors.email} />
                                </div>

                                {/* Campo: Senha */}
                                <div className="space-y-1.5">
                                    <div className="flex items-center justify-between">
                                        <Label htmlFor="password" className="text-xs font-semibold text-on-surface flex items-center gap-1.5">
                                            <Lock className="size-3.5 text-secondary" />
                                            <span>Senha de Acesso</span>
                                        </Label>
                                        {canResetPassword && (
                                            <TextLink
                                                href={request()}
                                                className="text-xs font-semibold text-[#c24900] decoration-[#c24900]/40 hover:text-[#9a3800] dark:text-primary dark:decoration-primary/40 dark:hover:text-primary/90 hover:underline"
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
                                        className="h-10 text-xs bg-surface-container-low/80 dark:bg-surface-container border-border dark:border-border-subtle focus:border-primary text-on-surface placeholder:text-on-surface-variant/70"
                                    />
                                    <InputError message={errors.password} />
                                </div>

                                {/* Lembrar de Mim */}
                                <div className="flex items-center space-x-2.5 pt-0.5">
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

                                {/* Botão de Acesso Primário Sunrise Pulse */}
                                <Button
                                    type="submit"
                                    variant="sunrise"
                                    className="w-full h-11 text-sm font-semibold tracking-wide gap-2 shadow-[0_4px_20px_rgba(255,100,0,0.35)] mt-1"
                                    tabIndex={4}
                                    disabled={processing}
                                    data-test="login-button"
                                >
                                    {processing ? (
                                        <>
                                            <Spinner className="size-4" />
                                            <span>Autenticando...</span>
                                        </>
                                    ) : (
                                        <>
                                            <span>Acessar Plataforma</span>
                                            <Zap className="size-4" />
                                        </>
                                    )}
                                </Button>
                            </>
                        )}
                    </Form>
                </div>

                {/* Rodapé Discreto */}
                <div className="text-center text-[11px] text-on-surface-variant/80 dark:text-on-surface-variant/60 pt-3 border-t border-border dark:border-border-subtle/30">
                    <span>© {new Date().getFullYear()} Solar Premium EPC • Todos os direitos reservados.</span>
                </div>
            </div>
        </div>
    );
}
