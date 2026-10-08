import { Head, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { login } from '@/routes';

export default function Register() {
    return (
        <div className="flex flex-col items-center justify-center text-center space-y-6 py-8">
            <Head title="Cadastro Restrito" />

            <div className="size-16 rounded-2xl bg-primary/10 border border-primary/30 flex items-center justify-center text-primary shadow-[0_0_20px_rgba(255,100,0,0.15)]">
                <ShieldAlert className="size-8" />
            </div>

            <div className="space-y-2 max-w-sm">
                <h1 className="text-xl font-headline font-semibold text-on-surface">
                    Auto-cadastro Desativado
                </h1>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                    Por razões de governança e segurança corporativa da Solar Premium, novos acessos à plataforma são provisionados exclusivamente pelo Super Administrador.
                </p>
            </div>

            <div className="rounded-lg border border-border-subtle bg-surface-container-high/40 p-4 text-xs text-on-surface-variant/80 max-w-sm">
                Entre em contato com o gestor de TI ou com a administração da sua unidade para solicitar a criação de suas credenciais de acesso.
            </div>

            <Button asChild className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold">
                <Link href={login()} className="flex items-center gap-2">
                    <ArrowLeft className="size-4" />
                    Voltar para o Login
                </Link>
            </Button>
        </div>
    );
}

Register.layout = {
    title: 'Cadastro Restrito',
    description: 'Acesso corporativo controlado por administradores',
};
