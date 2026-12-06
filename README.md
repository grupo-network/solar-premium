# Solar Premium ERP

Plataforma de gestão operacional, comercial, técnica e logística para integradoras EPC de energia solar fotovoltaica.

> Histórico completo de versões em [`CHANGELOG.md`](CHANGELOG.md).

---

## Módulos Principais

| Módulo | Rota | Escopo |
| --- | --- | --- |
| **Dashboard Operacional** | `/dashboard` | Indicadores consolidados de carteira (kWp), avanço de obras, oportunidades, alertas de estoque crítico e ferramentas em campo |
| **CRM & Propostas** | `/crm` | Funil comercial em Kanban e Lista, arquivamento, simulador de dimensionamento solar, propostas em PDF e anexos no Cloudflare R2 |
| **Usinas & Projetos** | `/projects` | Kanban personalizável, drawer técnico completo (checklist, cronograma, histórico real `project_activities` e anexos R2) |
| **Diário de Obra (RDO)** | `/construction/rdo` | Relatórios diários mobile-first, marcos ponderados e upload de fotos de campo no Cloudflare R2 |
| **Almoxarifado de Insumos** | `/inventory` | Gestão de estoque em duas listas (**Almoxarifado interno** e **Equipe externa**), transferências diretas bidirecionais, fotos WebP, importação CSV em lote, trava de saldo negativo e timeline vertical |
| **Ferramentaria & Custódia** | `/tools` | Catálogo de ferramentas com fotos WebP, emissão de Termos de Responsabilidade em PDF A4 minimalista e baixa digital de devolução |
| **Operação & Manutenção (O&M)** | `/maintenance` | Contratos recorrentes, visitas preventivas, chamados corretivos com SLA automático e laudos técnicos digitais |
| **Gestão de Usuários** | `/users` | Controle de acesso exclusivo de Super Admin com múltiplos perfis (`users.roles`) e seleção granular de módulos (`users.allowed_modules`) |

---

## Stack Tecnológica

- **Backend:** PHP 8.5 · Laravel 13 · Fortify · Wayfinder
- **Frontend:** React 19 · Inertia.js v3 · TypeScript · Tailwind CSS v4 · Vite 8
- **Banco de Dados:** PostgreSQL (Supabase Transaction Pooler em produção; SQLite `:memory:` em testes automatizados)
- **Armazenamento de Arquivos:** Cloudflare R2 (com fallback automático para disco `local`)
- **Testes & Qualidade:** Pest 5 · Laravel Pint · PHPStan (Larastan) · ESLint · TypeScript
- **Runtime & Deploy:** FrankenPHP + PHP 8.5 (`Dockerfile` / GHCR para VPS/Portainer e `Dockerfile.vercel` para Vercel)

---

## Execução Local

### Pré-requisitos

- PHP `>= 8.5` com extensões `pdo_pgsql`, `pdo_sqlite`, `gd`, `mbstring`, `bcmath`, `intl`, `zip`
- Composer 2
- Node.js `>= 22` e npm

### Instalação e inicialização

```bash
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
npm install
npm run build
```

Para iniciar servidor web, fila e Vite em modo de desenvolvimento:

```bash
composer run dev
```

### Testes e Verificação

```bash
php artisan test --compact
vendor/bin/pint --dirty --format agent
npx tsc --noEmit
npm run build
```

---

## Variáveis de Ambiente Principais

Consulte [`.env.example`](.env.example) para a lista completa de variáveis. As principais categorias são:

- **Aplicação e Versionamento:** `APP_NAME`, `APP_ENV`, `APP_KEY`, `APP_URL`, `APP_VERSION`, `APP_COMMIT`, `GITHUB_REPOSITORY`, `GITHUB_TOKEN`, `APP_GITHUB_VERSION_LOOKUP`
- **Banco de Dados:** `DB_CONNECTION`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`, `DB_SSLMODE`, `DB_EMULATE_PREPARES`
- **Cloudflare R2:** `FILESYSTEM_UPLOADS_DISK`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_REGION`, `R2_BUCKET`, `R2_ENDPOINT`, `R2_PUBLIC_URL`

---

## Documentação Adicional

- [`CHANGELOG.md`](CHANGELOG.md) — Histórico de versões e lançamentos
- [`PROJECT.md`](PROJECT.md) — Contexto de negócio, capacidades e limites do produto
- [`DESIGNSYSTEM.MD`](DESIGNSYSTEM.MD) — Diretrizes visuais (*Nocturnal Canopy* 3.0.0)
- [`INTERFACE.md`](INTERFACE.md) — Inventário de componentes e telas
