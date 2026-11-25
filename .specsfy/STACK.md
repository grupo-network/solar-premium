# Stack do sistema

Documente tecnologias estruturais e a evidência executável que confirma cada
uma. Preserve decisões humanas nas seções livres deste arquivo.

## Inventário detectado

<!-- specsfy:stack:start -->
| Camada | Tecnologia | Evidência |
| --- | --- | --- |
| Framework | Laravel | `composer.json` (`laravel/framework`) |
| Linguagem | PHP | `composer.json` (`php`) |
| Testes | Pest | `composer.json` (`pestphp/pest`) |
| Biblioteca | React | `package.json` (`react`) |
| Linguagem | TypeScript | `package.json` (`typescript`) |
| Runtime | Node.js | `package.json` |
| Framework | A confirmar | Nenhum manifest reconhecido |
<!-- specsfy:stack:end -->

## Decisões e observações do projeto

- **Backend:** Laravel 13 (`^13.17`, PHP `^8.5`) servido em produção por **FrankenPHP + PHP 8.5** via container stateless (`Dockerfile.vercel`, `docker/Caddyfile`, `docker/entrypoint.sh`) na Vercel Functions (região `gru1`, proxy HTTPS confiável). Desenvolvimento local em Windows configurado com PHP 8.5.13 (`pdo_pgsql`, `gd`, `curl`, `openssl`, `intl`, `zip`).
- **Frontend:** React 19 + TypeScript + Inertia.js v3 + Wayfinder com Tailwind CSS v4 e componentes shadcn/ui.
- **Padrão de Interface:** Ações rápidas (novo RDO, edição de usina/oportunidade, usuários, insumos e ferramentas) abrem em Painéis Laterais (Sheets/Drawers), enquanto o Dashboard Executivo (`DashboardController`), CRM (`CrmController`), Usinas (`ProjectController`), Almoxarifado (`InventoryItemController`), Ferramentaria (`ToolController`) e O&M (`MaintenanceController`) operam com hidratação direta do banco e Kanbans/DataGrids.
- **Persistência de Dados:** PostgreSQL 17.11 hospedado e gerenciado no Supabase (`zrblleaeyfkwdkfzrdxf`, região `sa-east-1`), conectado via Transaction Pooler (porta `6543` / PgBouncer com `DB_EMULATE_PREPARES=true` e `sslmode=require`), 41 tabelas com RLS ativo e migrations versionadas sincronizadas.
- **Armazenamento de Objetos (Storage):** Cloudflare R2 (bucket privado `solar-premium`, endpoint S3 compatível + CORS configurado e `league/flysystem-aws-s3-v3:^3.0` no container), operado por `App\Support\CloudflareR2StorageService` e `resources/js/lib/r2-upload.ts` com URLs pré-assinadas PUT/GET para uploads > 4,5 MB na Vercel e fallback automático para disco `local` quando sem adapter S3/credenciais no ambiente local.
- **DNS e Domínio:** Domínio customizado `https://solarpremium.ntec.network` publicado via `CNAME` na zona Cloudflare `ntec.network` apontando para o projeto Vercel `solar-premium` com certificado TLS gerenciado automaticamente.
- **Autorização:** `App\Support\AccessControl`, `EnsureUserRole`, `AppSidebar` e `ProjectSecurityScope` aplicando múltiplos perfis (`users.roles`) e permissões granulares por módulo (`users.allowed_modules`).
