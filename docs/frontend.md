# Frontend e design system

<!-- specsfy:documentator:start -->
## Superfícies observadas

- Componentes, páginas ou views: 126.
- Tailwind: detectado.
- Tokens CSS: --font-sans, --font-serif, --font-headline, --font-display, --font-body, --font-label, --radius-lg, --radius, --radius-md, --radius-sm, --radius-full, --color-background, --background, --color-foreground, --foreground, --color-card, --card, --color-card-foreground, --card-foreground, --color-popover, --popover, --color-popover-foreground, --popover-foreground, --color-primary, --primary, --color-primary-foreground, --primary-foreground, --color-primary-container, --primary-container, --color-on-primary, --on-primary, --color-on-primary-container, --on-primary-container, --color-secondary, --secondary, --color-secondary-foreground, --secondary-foreground, --color-secondary-container, --secondary-container, --color-on-secondary, --on-secondary, --color-on-secondary-container, --on-secondary-container, --color-tertiary, --tertiary, --color-tertiary-container, --tertiary-container, --color-on-tertiary, --on-tertiary, --color-surface, --surface, --color-surface-dim, --surface-dim, --color-surface-bright, --surface-bright, --color-surface-container-lowest, --surface-container-lowest, --color-surface-container-low, --surface-container-low, --color-surface-container, --surface-container, --color-surface-container-high, --surface-container-high, --color-surface-container-highest, --surface-container-highest, --color-on-surface, --on-surface, --color-on-surface-variant, --on-surface-variant, --color-muted, --muted, --color-muted-foreground, --muted-foreground, --color-accent, --accent, --color-accent-foreground, --accent-foreground, --color-destructive, --destructive, --color-destructive-foreground, --destructive-foreground, --color-warning, --warning, --color-warning-container, --warning-container, --color-on-warning-container, --on-warning-container, --color-warning-border, --warning-border, --color-border, --border, --color-border-subtle, --border-subtle, --color-border-glass, --border-glass, --color-input, --input, --color-ring, --ring, --color-chart-1, --chart-1, --color-chart-2, --chart-2, --color-chart-3, --chart-3, --color-chart-4, --chart-4, --color-chart-5, --chart-5, --color-sidebar, --sidebar, --color-sidebar-foreground, --sidebar-foreground, --color-sidebar-primary, --sidebar-primary, --color-sidebar-primary-foreground, --sidebar-primary-foreground, --color-sidebar-accent, --sidebar-accent, --color-sidebar-accent-foreground, --sidebar-accent-foreground, --color-sidebar-border, --sidebar-border, --color-sidebar-ring, --sidebar-ring, --radix-dropdown-menu-trigger-width, --spacing, --radix-navigation-menu-viewport-height, --radix-navigation-menu-viewport-width, --radix-select-content-available-height, --radix-select-content-transform-origin, --radix-select-trigger-height, --radix-select-trigger-width, --sidebar-width, --sidebar-width-icon, --skeleton-width, --normal-bg, --normal-text, --normal-border, --stroke-color.

| Arquivo |
| --- |
| resources\css\app.css |
| resources\js\app.tsx |
| resources\js\components\alert-error.tsx |
| resources\js\components\app-content.tsx |
| resources\js\components\app-header.tsx |
| resources\js\components\app-logo-icon.tsx |
| resources\js\components\app-logo.tsx |
| resources\js\components\app-shell.tsx |
| resources\js\components\app-sidebar-header.tsx |
| resources\js\components\app-sidebar.tsx |
| resources\js\components\appearance-tabs.tsx |
| resources\js\components\breadcrumbs.tsx |
| resources\js\components\cancel-invitation-modal.tsx |
| resources\js\components\create-team-modal.tsx |
| resources\js\components\delete-team-modal.tsx |
| resources\js\components\delete-user.tsx |
| resources\js\components\heading.tsx |
| resources\js\components\icons\solar-panel.tsx |
| resources\js\components\input-error.tsx |
| resources\js\components\invite-member-modal.tsx |
| resources\js\components\kanban\kanban-card.tsx |
| resources\js\components\leave-team-modal.tsx |
| resources\js\components\manage-passkeys.tsx |
| resources\js\components\manage-two-factor.tsx |
| resources\js\components\nav-footer.tsx |
| resources\js\components\nav-main.tsx |
| resources\js\components\nav-user.tsx |
| resources\js\components\page-header.tsx |
| resources\js\components\passkey-item.tsx |
| resources\js\components\passkey-register.tsx |
| resources\js\components\passkey-verify.tsx |
| resources\js\components\password-input.tsx |
| resources\js\components\pending-invitations-modal.tsx |
| resources\js\components\remove-member-modal.tsx |
| resources\js\components\team-invitation-alert.tsx |
| resources\js\components\team-switcher.tsx |
| resources\js\components\text-link.tsx |
| resources\js\components\theme-switch.tsx |
| resources\js\components\two-factor-recovery-codes.tsx |
| resources\js\components\two-factor-setup-modal.tsx |
| resources\js\components\ui\alert.tsx |
| resources\js\components\ui\avatar.tsx |
| resources\js\components\ui\badge.tsx |
| resources\js\components\ui\breadcrumb.tsx |
| resources\js\components\ui\button.tsx |
| resources\js\components\ui\card.tsx |
| resources\js\components\ui\checkbox.tsx |
| resources\js\components\ui\collapsible.tsx |
| resources\js\components\ui\dialog.tsx |
| resources\js\components\ui\dropdown-menu.tsx |
| resources\js\components\ui\icon.tsx |
| resources\js\components\ui\input-otp.tsx |
| resources\js\components\ui\input.tsx |
| resources\js\components\ui\insight-card.tsx |
| resources\js\components\ui\label.tsx |
| resources\js\components\ui\metric-card.tsx |
| resources\js\components\ui\navigation-menu.tsx |
| resources\js\components\ui\placeholder-pattern.tsx |
| resources\js\components\ui\rich-text-editor.tsx |
| resources\js\components\ui\select.tsx |
| resources\js\components\ui\separator.tsx |
| resources\js\components\ui\sheet.tsx |
| resources\js\components\ui\sidebar.tsx |
| resources\js\components\ui\skeleton.tsx |
| resources\js\components\ui\sonner.tsx |
| resources\js\components\ui\spinner.tsx |
| resources\js\components\ui\status-pill.tsx |
| resources\js\components\ui\table.tsx |
| resources\js\components\ui\toggle-group.tsx |
| resources\js\components\ui\toggle.tsx |
| resources\js\components\ui\tooltip.tsx |
| resources\js\components\ui\view-switcher.tsx |
| resources\js\components\user-info.tsx |
| resources\js\components\user-menu-content.tsx |
| resources\js\hooks\use-appearance.tsx |
| resources\js\hooks\use-initials.tsx |
| resources\js\hooks\use-mobile.tsx |
| resources\js\layouts\app\app-header-layout.tsx |
| resources\js\layouts\app\app-sidebar-layout.tsx |
| resources\js\layouts\app-layout.tsx |
| resources\js\layouts\auth\auth-card-layout.tsx |
| resources\js\layouts\auth\auth-simple-layout.tsx |
| resources\js\layouts\auth\auth-split-layout.tsx |
| resources\js\layouts\auth-layout.tsx |
| resources\js\layouts\settings\layout.tsx |
| resources\js\pages\Admin\Users\Index.tsx |
| resources\js\pages\Admin\Users\UserSheet.tsx |
| resources\js\pages\auth\confirm-password.tsx |
| resources\js\pages\auth\forgot-password.tsx |
| resources\js\pages\auth\login.tsx |
| resources\js\pages\auth\register.tsx |
| resources\js\pages\auth\reset-password.tsx |
| resources\js\pages\auth\two-factor-challenge.tsx |
| resources\js\pages\auth\verify-email.tsx |
| resources\js\pages\Construction\RdoMobileEditor.tsx |
| resources\js\pages\Crm\Index.tsx |
| resources\js\pages\Crm\OpportunityDetailSheet.tsx |
| resources\js\pages\Crm\OpportunityFolderCard.tsx |
| resources\js\pages\Crm\ProposalSimulatorSheet.tsx |
| resources\js\pages\dashboard.tsx |
| resources\js\pages\Engineering\HomologationBoard.tsx |
| resources\js\pages\Inventory\Index.tsx |
| resources\js\pages\Inventory\InventoryDataGrid.tsx |
| resources\js\pages\Inventory\InventoryImportModal.tsx |
| resources\js\pages\Inventory\InventoryItemSheet.tsx |
| resources\js\pages\Inventory\InventoryMovementSheet.tsx |
| resources\js\pages\Maintenance\Index.tsx |
| resources\js\pages\Maintenance\MaintenanceContractSheet.tsx |
| resources\js\pages\Maintenance\SupportTicketSheet.tsx |
| resources\js\pages\Maintenance\TechnicalVisitReportSheet.tsx |
| resources\js\pages\Projects\Index.tsx |
| resources\js\pages\Projects\ProjectDataGrid.tsx |
| resources\js\pages\Projects\ProjectDetailSheet.tsx |
| resources\js\pages\Projects\ProjectFolderCard.tsx |
| resources\js\pages\Projects\ProjectSettingsSheet.tsx |
| resources\js\pages\settings\appearance.tsx |
| resources\js\pages\settings\profile.tsx |
| resources\js\pages\settings\security.tsx |
| resources\js\pages\teams\edit.tsx |
| resources\js\pages\teams\index.tsx |
| resources\js\pages\Tooling\Index.tsx |
| resources\js\pages\Tooling\ResponsibilityTermSheet.tsx |
| resources\js\pages\Tooling\ToolingDataGrid.tsx |
| resources\js\pages\Tooling\ToolReturnModal.tsx |
| resources\js\pages\Tooling\ToolSheet.tsx |
| resources\js\pages\welcome.tsx |
<!-- specsfy:documentator:end -->

## Notas de Evolução dos Componentes

### CRM - OpportunityDetailSheet
- **Edição em Linha Isolada**: Substituída a ativação em massa de todos os campos por edição atômica pontual (`editingField`).
- **Acionamento por Duplo Clique**: Cada campo editável suporta duplo clique (`onDoubleClick`) para entrar em modo de edição diretamente no componente alvo (botões redundantes de `"Editar"` nos cabeçalhos de seção foram removidos).
- **Teclas de Atalho e Ações**: Confirmação via tecla `Enter` (ou `Ctrl+Enter` para observações) e cancelamento via `Escape` ou botões inline de confirmação (`Check`) e descarte (`X`).
- **Limpeza Visual da Aba Lateral**: Removido o bloco redundante de seletor de etapa e badge de edição do cabeçalho superior, bem como o rodapé inferior fixo (ações e textos institucionais), proporcionando uma interface mais limpa e focada no conteúdo.
- **Reorganização dos Indicadores Técnicos**: Card "Consultor" removido da faixa executiva e ordem dos indicadores ajustada para fluxo técnico: 1º Consumo Médio, 2º Potência Estimada e 3º Valor Previsto, distribuídos em grid equilibrado de 3 colunas.
- **Layout Cockpit Dividido (Split-Panel)**: Drawer expandido para até `max-w-5xl` com cabeçalho single-line (`StatusPill` vivo + título editorial + resumo inline), coluna esquerda fixa (`lg:col-span-5`) dedicada ao Hero KPI de Valor Previsto com payback estimado e cards horizontais de Consumo Médio e Potência Estimada, coluna direita (`lg:col-span-7`) com barra segmentada de abas acessíveis (`role="tablist"` / `WCAG 1.4.1`), bloco unificado **Contato** & **Local** em 2 colunas alinhadas linha a linha com CSS `subgrid` (`md:grid-rows-subgrid`), bloco de Notas e rodapé funcional com transição de etapa e acesso direto ao `ProposalSimulatorSheet`.
- **Modal de Nova Oportunidade (`Crm/Index.tsx`)**: Formulário semântico com validação após interação para campos obrigatórios (`Nome da Oportunidade*`, `Nome do contato*`, `Telefone*`, `Cidade*`, `UF*`) e campos opcionais (`Consumo médio`, `E-mail`, `Tipo de instalação`, `Obs`) preservando valores em branco na oportunidade criada e no `OpportunityDetailSheet`.

### Identidade Visual Solar Premium (`AppLogo` / `AppLogoIcon`) & Favicons
- **Vetorização SVG Oficial**: A marca oficial **Solar Premium** (sol nascente + arranjo solar de 4 células + wordmark *solar PREMIUM* nas cores `#2c4242` e `#f26522`) foi vetorizada em `public/images/solar-premium-logo.svg`, `resources/js/components/app-logo.tsx` e `resources/js/components/app-logo-icon.tsx`, substituindo o emblema genérico anterior em sidebar, cabeçalho (`app-header.tsx`), layouts de autenticação (`auth-card-layout.tsx`, `auth-simple-layout.tsx`, `auth-split-layout.tsx`), `/login` e todas as páginas de impressão de proposta (`resources/views/crm/proposal-print.blade.php`).
- **Adaptação Automática Claro/Escuro & Sidebar Recolhida**: `AppLogo` aceita `variant="auto" | "light" | "dark"` (padrão `auto`: `#2c4242` no modo claro e `#ebe1d7` no modo escuro) e alterna automaticamente para `<AppLogoIcon />` quando a barra lateral está recolhida (`collapsible`).
- **Conjunto de Favicons & Título Global**: `public/favicon.svg` (adaptativo via `prefers-color-scheme`), `public/favicon.ico` (16/32/48 px) e `public/apple-touch-icon.png` (180×180 px) referenciados em `resources/views/app.blade.php` com cache-bust (`?v=2`), além da atualização de `APP_NAME` padrão para `Solar Premium` em `config/app.php`, `.env.example`, `resources/views/app.blade.php` e `resources/js/app.tsx`.

### Tela de Login Corporativo (`/login` — `resources/js/pages/auth/login.tsx`)
- **Painel institucional sólido**: desde a revisão de dezembro de 2026, o painel esquerdo usa `bg-surface-container-low` sem gradiente nem manchas de luz; o formulário fica em `bg-surface`. As cores vêm só dos tokens do tema (sem `#040b08`, `#07110c` ou `#c24900` fixos).
- **Texto**: título *Da proposta à usina em operação* com os módulos reais do sistema; o selo `ACESSO RESTRITO` e a frase não verificável sobre criptografia foram removidos; rodapé *Acesso restrito a colaboradores Solar Premium*. Botão primário *Entrar*.
- **Marca adaptativa**: `<AppLogo variant="auto" />` mantido; link *Esqueceu a senha?* no token `primary`.

### Revisão visual de dezembro de 2026 (unslop)
Duas rodadas de revisão aplicadas a todo o app, com capturas de cada tela, drawer e modal nos temas claro e escuro. A direção foi confirmada pela pessoa responsável (ver `docs/decisions.md`).

- **Tokens (`resources/css/app.css`)**: superfícies verde-floresta mantidas com croma reduzido (`#050a08` a `#2f4239`); acento único `#f26522` (laranja do logo) com texto escuro no botão primário; laranja como texto no modo claro em `#b94a12`; verde semântico `#5cc98a` / `#15803d`; utilities `glass-panel`, `shadow-top-rim` e glows neutralizados; selects nativos com seta de linha e `color-scheme` por tema.
- **Primitives**: `Button`, `Badge`, `StatusPill`, `Card`, `Input`, `ViewSwitcher`, `Table`, `MetricCard`, `InsightCard` e `PageHeader` sem sombras coloridas, vidro, pílulas por padrão ou rótulos em maiúsculas. `StatusPill` só pulsa em `live`/`online`. `MetricCard` e `InsightCard` mostram número, rótulo e contexto, sem sparkline nem selo decorativo; props antigas aceitas por compatibilidade.
- **Varredura nas páginas**: `uppercase`/`tracking-wider` removidos, pesos reduzidos (400/500, 600 raro), texto mínimo de 11px, `transition-all` → `transition`, sem `hover:scale` nem `animate-pulse` decorativo, espaçamentos na grade de 4px, cores Tailwind cruas trocadas por tokens, 254 textos convertidos para caixa de frase (nomes de módulo e de etapa preservados).
- **Dados e números**: `resources/js/lib/format.ts` (`formatDecimal`, `formatCompactBRL`) padroniza números em pt-BR. Indicadores com valores fixos no código (`+18.5% ciclo`, `100% alocadas`, `+50 kWp`, `No prazo`, `RDO ativo`, `99.98% uptime`, `Obras no prazo 100%`) foram retirados; o Dashboard mostra apenas dados do `DashboardController`.
- **Dashboard**: cartão principal de potência em carteira (kWp em `Newsreader`, barra carteira × negociação), `MetricCard`s de avanço físico e oportunidades, faixa de atenção (estoque crítico, ferramentas em campo) e grade de módulos.
- **Seleção neutra**: abas de drawers, abas de O&M e filtros segmentados usam degrau de superfície em vez de laranja; barras de rolagem das abas ocultas.
- **Cards-pasta** (`OpportunityFolderCard`, `ProjectFolderCard`): sombra leve, valor em `Newsreader`, ícones e botão *Avançar* neutros.
- **O&M**: ação duplicada *Ação Rápida* removida; *Novo chamado* é a ação primária.
- **Diário de Obra**: card de avanço neutro, botões de clima sem âmbar, aprovação sem verde cru; o campo de serviços começa vazio com exemplo no placeholder (antes vinha preenchido com texto fictício).
- **Usuários**: badges de papel neutros (antes verde, laranja, violeta e âmbar).
- **`ThemeSwitch`** (`resources/js/components/theme-switch.tsx`): seletor segmentado *Claro / Escuro / Sistema* no rodapé da sidebar, no padrão de Configurações > Aparência; recolhida, vira um botão de ícone que alterna claro/escuro.

### Proposta comercial impressa (`resources/views/crm/proposal-print.blade.php`)
Revisão de dezembro de 2026, mantendo as 7 páginas, a ordem das seções, todos os dados e as fontes Inter + Plus Jakarta Sans (decisão da pessoa responsável).

- **Tipografia**: rótulos, cabeçalhos de tabela, pílulas e títulos em caixa de frase (sem `text-transform: uppercase`); pesos máximos em 600; nome do cliente sem caixa alta forçada; meses do gráfico como `Jan`, `Fev`…
- **Cor**: laranja do logo (`#F26522`) como acento único; texto laranja em `#B94A12` para contraste em papel; fios com gradiente, faixas laranja nos cards e bordas coloridas removidos; cartão de payback é o único bloco laranja (texto escuro); gráfico de payback sem o azul fora da marca (saldo negativo em cinza, retorno em verde-pinho, marcador do payback em laranja); cronograma com uma cor para o trabalho da Solar Premium e um tom neutro para a etapa da concessionária.
- **Capa**: título *Proposta comercial* com a potência do sistema; desenho genérico de prédios substituído por espaço neutro onde entra `public/proposal-assets/hero-solar.jpg`.
- **Imagens**: os desenhos de substituição dos projetos foram trocados por espaços neutros; fotos e logos reais entram por `public/proposal-assets/` (pasta ainda não criada no repositório).
- **Afirmações confirmadas como reais**: os 4 projetos, as 8 instituições financeiras, os fabricantes homologados e o selo *Qualidade garantida*.
- **Paginação**: o template original estourava a altura A4 nas páginas 3 (10px) e 5 (79px, cortando o rodapé); espaçamentos de tabela e dos cards de bancos foram ajustados para todas as páginas caberem em 297 mm.
