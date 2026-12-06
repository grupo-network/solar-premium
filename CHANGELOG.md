# Changelog

Todas as alterações notáveis deste projeto estão documentadas neste arquivo.

O formato segue o [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e este projeto adota o [Versionamento Semântico (SemVer)](https://semver.org/lang/pt-BR/).

---

## [1.2.0] — 2026-12-06

### Resumo do lançamento

Adiciona arquivamento de usinas em **Usinas & Projetos**, campo de estoque inicial no cadastro de novos insumos no **Almoxarifado**, redirecionamento automático para o primeiro módulo acessível em rotas não autorizadas e alinhamento completo do **Dashboard** aos dados reais de usinas, CRM e módulos habilitados.

### Adicionado

- **Usinas & Projetos — Arquivamento** (`database/migrations/2026_12_06_195718_add_is_archived_to_projects_table.php`, `app/Modules/Projects/Controllers/ProjectController.php`, `routes/web.php`, `resources/js/pages/Projects/ProjectDataGrid.tsx`, `ProjectFolderCard.tsx`):
  - Coluna `is_archived` em `projects` e endpoint `PATCH /api/projects/{project}/archive` com registro no histórico (`project_activities`).
  - Ação **Arquivar** no menu `•••` dos cards (ocultando do Kanban e dos KPIs ativos), mantendo visualização no modo Lista com tag **Arquivada**, botão **Desarquivar** e filtro suspenso `Arquivadas`.
- **Almoxarifado — Estoque Inicial no Cadastro** (`app/Modules/Inventory/Controllers/InventoryItemController.php`, `resources/js/pages/Inventory/InventoryItemSheet.tsx`, `Index.tsx`):
  - Novo campo **Estoque atual** na criação de insumos, registrando automaticamente a entrada inicial na timeline quando maior que zero.
- **Testes Automatizados** (`tests/Feature/ProjectArchiveTest.php`, `tests/Feature/DashboardTest.php`, `tests/Feature/InventoryManagementTest.php`, `tests/Feature/Auth/RoleBasedAccessControlTest.php`):
  - Cobertura para arquivamento de usinas, cálculo real do Dashboard, saldo inicial no cadastro de insumos e redirecionamento automático de acessos sem permissão.

### Alterado

- **Menu `•••` de Usinas & Projetos** (`resources/js/pages/Projects/ProjectFolderCard.tsx`): removida a seleção direta de etapas do menu suspenso, substituída pela ação **Arquivar**.
- **Dashboard Operacional** (`app/Http/Controllers/DashboardController.php`, `resources/js/pages/dashboard.tsx`):
  - Cálculo de usinas ativas, potência em carteira, avanço físico médio (checklist/marcos de usinas não arquivadas) e oportunidades ativas/em negociação alinhado aos dados reais do sistema.
  - Remoção do prefixo `/demo` dos links de módulos e exibição dinâmica de todos os módulos reais habilitados para o usuário (`Usinas & Projetos`, `CRM & Propostas`, `Diário de Obra`, `Operação e Manutenção`, `Almoxarifado` e `Ferramentaria`).
- **Controle de Acesso e Visibilidade** (`app/Http/Middleware/EnsureUserRole.php`, `app/Support/AccessControl.php`, `app/Modules/Projects/Policies/ProjectSecurityScope.php`, `resources/js/pages/Projects/ProjectDataGrid.tsx`, `resources/js/components/app-sidebar.tsx`, `routes/web.php`):
  - Navegações web (`GET`) para módulos não autorizados agora redirecionam automaticamente para o primeiro módulo acessível do usuário (mantendo `403` para APIs JSON, mutações e contas sem módulos liberados).
  - Corrigida a visibilidade irrestrita de `super_admin` e `director` em **Usinas & Projetos**.

---

## [1.1.0] — 2026-12-06

### Resumo do lançamento

Adiciona gestão completa de insumos sob custódia da **Equipe externa** no módulo de Almoxarifado com transferências diretas bidirecionais entre listas, unifica o botão de recolhimento da barra lateral e exibe a versão dinâmica da aplicação sincronizada com as tags/releases do GitHub.

### Adicionado

- **Almoxarifado — Custódia da Equipe Externa** (`database/migrations/2026_12_06_181049_add_location_and_transfer_fields_to_inventory_tables.php`, `app/Modules/Inventory/Models/InventoryItem.php`, `app/Modules/Inventory/Models/InventoryMovement.php`):
  - Coluna `location` (`internal` / `external`) em `inventory_items` e `inventory_movements`, mantendo itens existentes como `internal`.
  - Campos `counterparty_location`, `counterparty_item_id` e `responsible_name` em `inventory_movements` para rastreabilidade de transferências.
- **Transferência Direta Entre Listas** (`app/Modules/Inventory/Services/InventoryStockService.php`, `app/Modules/Inventory/Controllers/InventoryMovementController.php`, `routes/web.php`):
  - Novo endpoint `POST /api/inventory/transfers` para transferir saldo diretamente entre **Almoxarifado interno** e **Equipe externa** (ida e volta), criando automaticamente o insumo correspondente na lista de destino caso ainda não exista e recalculando o custo médio ponderado sob lock transacional.
  - Bloqueio de saldo negativo em transferências e preservação de thumbnail compartilhada quando apenas um dos lados remove a foto.
- **Interface do Almoxarifado** (`resources/js/pages/Inventory/Index.tsx`, `InventoryDataGrid.tsx`, `InventoryItemSheet.tsx`, `InventoryMovementSheet.tsx`, `InventoryMovementTimeline.tsx`, `InventoryImportModal.tsx`):
  - Nova aba **`Equipe externa`** ao lado de **`Almoxarifado interno`** e **`Histórico de movimentações`**, com indicadores do topo (`InsightCard`) acompanhando a aba ativa.
  - Ação rápida de transferência em cada linha da tabela e aba **`Transferir`** no painel lateral com inversão de sentido, prévia de saldos na origem e destino e campos opcionais de responsável e observação.
  - Seletor de lista de destino no cadastro manual e na importação em lote CSV, além de filtros por lista e tipo (`Transferências`) na timeline vertical.
- **Versão Dinâmica da Aplicação** (`app/Support/AppVersion.php`, `app/Http/Middleware/HandleInertiaRequests.php`, `config/app.php`, `resources/js/types/global.d.ts`):
  - Serviço `AppVersion` que resolve dinamicamente a versão (`APP_VERSION` de build/CI → Releases/Tags do GitHub → tag/commit Git local → `VERCEL_GIT_COMMIT_SHA`) e compartilha via Inertia no rodapé da barra lateral.
  - Workflow `.github/workflows/docker-publish.yml`, `Dockerfile` e `Dockerfile.vercel` atualizados para disparar também em tags `v*` / releases e injetar `APP_VERSION` e `APP_COMMIT` na imagem de produção.
- **Testes Automatizados** (`tests/Feature/InventoryExternalCustodyTest.php`, `tests/Feature/AppVersionTest.php`):
  - 6 testes de feature cobrindo custódia externa, entradas/saídas, importação isolada por lista, transferências bidirecionais sem duplicação, bloqueio de saldo negativo e preservação de thumbnail compartilhada.
  - 4 testes cobrindo resolução de versão por `APP_VERSION`, GitHub Releases/Tags API e compartilhamento via Inertia.

### Alterado

- **Barra Lateral (`AppSidebar`)** (`resources/js/components/app-sidebar.tsx`):
  - Unificado o controle de recolher/expandir para apenas um botão no cabeçalho (ao lado do logo quando expandida e abaixo do ícone quando recolhida), removendo o botão duplicado do rodapé.
  - Adicionada exibição discreta do número da versão no rodapé da barra lateral, sem link externo.
- **Documentação** (`INTERFACE.md`, `.specsfy/DATABASE.md`, `PROJECT.md`, `README.md`):
  - Atualizados o inventário de componentes/telas, o mapa de persistência e a documentação operacional do projeto.

---

## [1.0.0] — 2026-12-06

### Resumo do lançamento

Versão base de produção do **Solar Premium ERP** cobrindo CRM & Propostas, Usinas & Projetos, Diário de Obra (RDO), Almoxarifado de Insumos, Ferramentaria & Termos de Responsabilidade, Operação & Manutenção (O&M) e Gestão de Usuários (RBAC).

### Destaques da base `v1.0.0`

- **Identidade Visual & UX** (`652a545`, `30b2eca`, `8bdb1b0`, `4f61b33`, `54df5bb`): Design System *Nocturnal Canopy* 3.0.0, seletor de tema Claro/Escuro/Sistema no rodapé da sidebar, internacionalização pt-BR nas telas de conta/equipes e revisão visual dos módulos operacionais.
- **Almoxarifado & Ferramentaria** (`dedbc35`): Miniaturas WebP `600×600` com armazenamento no Cloudflare R2/local e timelines verticais de movimentações.
- **Deploy & CI/CD** (`607d5dc`, `c4870a5`, `e40df8f`): Otimizações de produção, stack Docker Swarm para VPS e publicação automatizada de imagens no GHCR via GitHub Actions.
