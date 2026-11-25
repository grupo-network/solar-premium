# Interface do Projeto — Solar Premium ERP

<!-- markdownlint-disable MD013 -->

Este arquivo é a fonte canônica para construir e reaproveitar a interface.
Ele registra componentes, blocos e telas locais; as diretrizes gerais de design vivem em `DESIGNSYSTEM.MD`.

---

## 1. Base Observada

- **Stack:** Laravel 13 + React 19 + Inertia.js v3 + Tailwind CSS v4.
- **Identidade:** *Nocturnal Canopy & Sunrise Pulse* (Dark mode executivo para climate-tech/solar).
- **Tipografia:** `Newsreader` (Editorial Serif) para títulos e `Manrope` (Geometric Sans) para interface e dados.
- **Padrão de Layout:** Layout full-bleed imersivo sem barra superior estéril, com Sidebar minimalista retrátil organizada em 4 setores executivos (*Plataforma*, *Comercial & Marketing*, *Engenharia*, *Administrativo* com títulos de setor discretos e alta hierarquia operacional, botão de recolher/expandir no topo e no rodapé, e perfil sem card de status de rede), Faixa de KPIs persistente, PageHeader executivo com barra de ações, DataGrids densas, Kanbans regulatórios com barra de rolagem horizontal posicionada no topo das colunas e Painéis Laterais (Sheets) para simulação.

---

## 2. Inventário de Primitives e Componentes Reutilizáveis

| Componente | Tipo | Arquivo | Finalidade e API Pública | Variantes Suportadas | Consumidores |
| --- | --- | --- | --- | --- | --- |
| `Button` | Primitive | `resources/js/components/ui/button.tsx` | Botão com transições táteis e efeitos luminosos | `sunrise` (primário), `glass`, `emerald`, `secondary`, `outline`, `ghost`, `destructive`. Tamanhos: `sm`, `default`, `lg`, `pill`, `icon`. | Todas as telas |
| `Card` | Primitive | `resources/js/components/ui/card.tsx` | Contêiner com hierarquia de camadas e realce de borda | `lowest`, `low`, `default`, `high`, `highest`, `glass`, `elevated`. Prop `rimLight={true}` para iluminação de borda no topo. | Dashboard, CRM, Obras |
| `Badge` | Primitive | `resources/js/components/ui/badge.tsx` | Emblema de identificação e categorias em formato cápsula | `default`, `sunrise`, `secondary`, `forest`, `emerald`, `live`, `destructive`, `warning`, `outline`. Prop `dot={true}`. | Todas as telas |
| `StatusPill` | Primitive | `resources/js/components/ui/status-pill.tsx` | Pílula de status operacional com ponto luminoso piscante | `live`, `online`, `active`, `progress`, `completed`, `review`, `critical`, `warning`, `neutral`. Suporta `count` e `icon`. | Projetos, Homologação, Dashboard |
| `MetricCard` | Primitive | `resources/js/components/ui/metric-card.tsx` | Cartão executivo para faixa de KPIs | Título, valor grande em `Newsreader`, badge de tendência com ícone, barra de progresso, mini-sparkline SVG e metadados. | Dashboard |
| `InsightCard` | Primitive | `resources/js/components/ui/insight-card.tsx` | Card compacto de insight executivo espelhado no cartão *Valor Previsto* (menor altura vertical e contenção cromática) | `label`, `tag`, `value`, `valuePrefix`, `valueSuffix`, `footerLabel`, `badgeText`, `badgeIcon`, `accentDot`. | CRM, Usinas & Projetos, Almoxarifado, Ferramentaria |
| `Table` | Primitive | `resources/js/components/ui/table.tsx` | Tabela em alta densidade com cantos arredondados e divisórias suaves | `Table`, `TableHeader`, `TableBody`, `TableFooter`, `TableRow`, `TableHead`, `TableCell`, `TableCaption`. | Projetos, CRM, Documentos |
| `ViewSwitcher` | Primitive | `resources/js/components/ui/view-switcher.tsx` | Controle segmentado para alternar modos de visualização | `value="list" \| "kanban" \| "calendar"`, `onChange`. | Projetos & Operações |
| `Input` | Primitive | `resources/js/components/ui/input.tsx` | Campo de entrada com fundo escurecido florestal e anel de foco Sunrise | Classes padrão, anel de foco `ring-primary-container/20 border-primary-container`. | CRM, Obras, Engenharia, Almoxarifado |
| `PageHeader` | Composição | `resources/js/components/page-header.tsx` | Cabeçalho executivo compacto em linha única com serifa editorial reduzida (`text-lg sm:text-xl`) e ações alinhadas à direita | Props `title`, `description` (opcional inline), `badge`, `statusBadge`, `actions`, `children`. | Todas as páginas autenticadas |
| `InventoryDataGrid` | Bloco React | `resources/js/pages/Inventory/InventoryDataGrid.tsx` | Listagem em alta densidade com coluna ID numérico único gerado pelo sistema (sem SKU), busca rápida (tecla `/`), filtro por categoria e pílulas de estoque crítico | Props `items`, `onOpenNewMovement`, `onEditItem` | `Inventory/Index.tsx` |
| `InventoryItemSheet` | Bloco React | `resources/js/pages/Inventory/InventoryItemSheet.tsx` | Painel lateral retrátil padronizado no estilo de `ToolSheet` (`p-6`, `bg-surface`, labels `uppercase`) para cadastro e edição ágil de insumos com ID numérico único automático e suporte a estoque mínimo = 0 | Props `open`, `onOpenChange`, `itemToEdit`, `onSave` | `Inventory/Index.tsx` |
| `InventoryMovementSheet` | Bloco React | `resources/js/pages/Inventory/InventoryMovementSheet.tsx` | Lançamento de movimentações de entrada e saída padronizado (`p-6`, `bg-surface`), identificação dos insumos por `#id`, bloqueio rígido de saldo negativo e destinos múltiplos | Props `open`, `onOpenChange`, `items`, `projects`, `preselectedItemId`, `onConfirm` | `Inventory/Index.tsx` |
| `InventoryImportModal` | Bloco React | `resources/js/pages/Inventory/InventoryImportModal.tsx` | Assistente responsivo (`sm:max-w-3xl min-w-0`) de importação em lote por planilha CSV com definição de saldo atual, validação prévia de linhas e botão para baixar modelo (`public/exemplo-importacao-insumos.csv`) | Props `open`, `onOpenChange`, `onImportBatch` | `Inventory/Index.tsx` |
| `ToolingDataGrid` | Bloco React | `resources/js/pages/Tooling/ToolingDataGrid.tsx` | Catálogo de ferramentas em alta densidade com coluna ID numérico único gerado pelo sistema (sem código patrimonial manual), busca rápida (tecla `/`), filtro por categoria/status e pílulas StatusPill | Props `tools`, `onOpenIssueTerm`, `onOpenReturnModal`, `onEditTool` | `Tooling/Index.tsx` |
| `ToolSheet` | Bloco React | `resources/js/pages/Tooling/ToolSheet.tsx` | Painel lateral retrátil para cadastro e edição ágil de ferramentas com ID numérico único automático | Props `open`, `onOpenChange`, `toolToEdit`, `onSave` | `Tooling/Index.tsx` |
| `ResponsibilityTermSheet` | Bloco React | `resources/js/pages/Tooling/ResponsibilityTermSheet.tsx` | Emissão de Termo de Responsabilidade com seleção de ferramentas disponíveis, destinos múltiplos e geração/download instantâneo do PDF | Props `open`, `onOpenChange`, `availableTools`, `projects`, `preselectedToolId`, `onConfirm` | `Tooling/Index.tsx` |
| `ToolReturnModal` | Bloco React | `resources/js/pages/Tooling/ToolReturnModal.tsx` | Modal de baixa digital de devolução de ferramentas no balcão com triagem entre Íntegro e Avariado (com relatório de danos obrigatório) | Props `open`, `onOpenChange`, `tool`, `activeTerms`, `onConfirmReturn` | `Tooling/Index.tsx` |
| `MaintenanceContractSheet` | Bloco React | `resources/js/pages/Maintenance/MaintenanceContractSheet.tsx` | Painel lateral retrátil para contratação de O&M com tags de escopo, periodicidade e cálculo automático de renovação | Props `open`, `onOpenChange`, `projects`, `onSave` | `Maintenance/Index.tsx` |
| `SupportTicketSheet` | Bloco React | `resources/js/pages/Maintenance/SupportTicketSheet.tsx` | Painel retrátil para abertura de chamado corretivo com cálculo automático de SLA por gravidade (24h a 120h) | Props `open`, `onOpenChange`, `projects`, `onSave` | `Maintenance/Index.tsx` |
| `TechnicalVisitReportSheet` | Bloco React | `resources/js/pages/Maintenance/TechnicalVisitReportSheet.tsx` | Laudo técnico de campo com checklist de 5 pontos essenciais, grandezas elétricas medidas e conclusão automática | Props `open`, `onOpenChange`, `visit`, `ticket`, `onSave` | `Maintenance/Index.tsx` |
| `OpportunityFolderCard` | Bloco React | `resources/js/pages/Crm/OpportunityFolderCard.tsx` | Card de oportunidade em formato de pasta (folder-tab) com curva S, menu `•••` (incluindo ação **Arquivar**), valor suavizado, specs em branco e pílulas para Propostas/Anexos | Props `opportunity`, `nextStage`, `proposalCount`, `onOpenDetails`, `onAdvanceStage`, `onOpenSimulator`, `onArchive` | `Crm/Index.tsx` |
| `OpportunityDetailSheet` | Bloco React | `resources/js/pages/Crm/OpportunityDetailSheet.tsx` | Painel lateral retrátil (Sheet à direita) da oportunidade com Histórico fixo persistido via API abaixo de Potência Estimada e 4 abas (`Visão Geral`, `Dados UC & Fatura`, `Propostas`, `Anexos` integrados ao Cloudflare R2 via `resources/js/lib/r2-upload.ts` com URLs pré-assinadas > 4,5 MB e pré-visualização) | Props `opportunity`, `open`, `onOpenChange`, `onUpdateStage`, `onSaveOpportunity`, `crmStages`, `initialTab` | `Crm/Index.tsx` |
| `ProjectFolderCard` | Bloco React | `resources/js/pages/Projects/ProjectFolderCard.tsx` | Card de usina/projeto em formato de pasta (folder-tab) adaptado com iniciais do engenheiro, potência `kWp`, UC, barra de progresso e avanço rápido | Props `project`, `progressPercentage`, `nextStage`, `allStatuses`, `onOpenDetails`, `onAdvanceStage`, `onSelectStatus` | `Projects/ProjectDataGrid.tsx` |
| `ProjectDetailSheet` | Bloco React | `resources/js/pages/Projects/ProjectDetailSheet.tsx` | Painel lateral Cockpit completo de gestão técnica da usina (KPIs e Histórico da Usina fixos à esquerda; abas `Visão Geral`, `Engenharia & Homologação` com checklist de 6 marcos, `Obra & Cronograma` e `Anexos` integrados ao Cloudflare R2 via `resources/js/lib/r2-upload.ts` e `ProjectController`) | Props `project`, `open`, `onOpenChange`, `macroStatuses`, `onStatusChange`, `onSaveProject` | `Projects/ProjectDataGrid.tsx` |
| `UserSheet` | Bloco React | `resources/js/pages/Admin/Users/UserSheet.tsx` | Painel lateral retrátil (Sheet à direita) para provisionamento e edição de colaboradores por Super Admin, com checkboxes múltiplos para **Perfis de Acesso** e **Módulos com Acesso Liberado**, gerador de senhas e status operacional | Props `open`, `onOpenChange`, `userToEdit`, `availableRoles`, `availableModules` | `Admin/Users/Index.tsx` |

---

## 3. Telas Integradas ao Design System

| Tela ou Rota | Arquivo | Componentes Utilizados | Recursos Visuais Aplicados |
| --- | --- | --- | --- |
| **Login Corporativo** (`/login`) | `resources/js/pages/auth/login.tsx` | Split-Screen Layout, `Input`, `Button`, `StatusPill`, `Badge` | Layout imersivo em tela cheia sem molduras genéricas (*Nocturnal Canopy & Sunrise Pulse*), lado esquerdo com credenciais, passkeys, link de recuperação e aviso institucional de governança (auto-cadastro público restrito); lado direito com vitrine climate-tech com gradientes degradê solares, métricas fotovoltaicas em tempo real e selo de segurança. |
| **Gestão de Usuários** (`/users`) | `resources/js/pages/Admin/Users/Index.tsx` | `PageHeader`, `MetricCard`, `Table`, `StatusPill`, `Button`, `UserSheet`, `Checkbox`, `Dialog`, `Input` | Módulo administrativo exclusivo para Super Admin com barra de busca e filtros rápidos de papel/status, DataGrid exibindo todos os perfis atribuídos e contagem de módulos liberados, indicador 2FA, e exclusão com diálogo de segurança. |
| **Dashboard Operacional** | `resources/js/pages/dashboard.tsx` | `PageHeader`, `MetricCard`, `StatusPill`, `Card`, `Button` | Faixa de 4 KPIs hidratados em tempo real via `DashboardController` (potência em carteira, projetos ativos, obras no prazo, avanço físico médio) e grade com os módulos habilitados. |
| **Usinas & Projetos** | `resources/js/pages/Projects/ProjectDataGrid.tsx`, `ProjectFolderCard.tsx` e `ProjectDetailSheet.tsx` | `PageHeader`, `InsightCard`, `ProjectFolderCard`, `ProjectDetailSheet`, `Table`, `StatusPill`, `ViewSwitcher`, `Input`, `DropdownMenu`, `Dialog` | Visão padrão inicial em Kanban simplificado com 4 colunas (`Engenharia`, `Em Obra`, `Concluído`, `Pós-Venda`), hidratação e persistência real via `ProjectController`, faixa compacta de 4 `InsightCard`s, cards em formato de pasta (`ProjectFolderCard`) com avanço físico dinâmico, Drag & Drop nativo, alternância para Lista e drawer Cockpit completo (`ProjectDetailSheet`) com histórico fixo, checklist interativo e anexos no Cloudflare R2. |
| **Quadro de Homologação** *(Suspenso por hora)* | `resources/js/pages/Engineering/HomologationBoard.tsx` | `PageHeader`, `Card`, `StatusPill`, `Button`, `Dialog`, `Input` | Módulo removido temporariamente da navegação (sidebar), dashboard e rotas ativas; arquivos preservados no repositório para eventual reativação futura. |
| **CRM & Propostas** | `resources/js/pages/Crm/Index.tsx`, `OpportunityFolderCard.tsx`, `ProposalSimulatorSheet.tsx` e `OpportunityDetailSheet.tsx` | `PageHeader`, `InsightCard`, `OpportunityFolderCard`, `Table`, `StatusPill`, `Button`, `ViewSwitcher`, `DropdownMenu`, `Sheet`, `Dialog`, `Input` | Funil comercial hidratado e persistido via `CrmController` com visão padrão inicial em Kanban de 6 etapas, faixa compacta de 4 `InsightCard`s, cards em formato de pasta (`OpportunityFolderCard`) com opção **Arquivar** no menu `•••` (ocultando do Kanban), modo Lista mantendo oportunidades arquivadas com badge **Arquivada**, botão **Desarquivar** e filtro suspenso multisseleção com checkboxes (`DropdownMenuCheckboxItem`), Drag & Drop nativo, simulador lateral e drawer Cockpit (`OpportunityDetailSheet`) com anexos no Cloudflare R2. |
| **Diário de Obra (RDO)** | `resources/js/pages/Construction/RdoMobileEditor.tsx` | `PageHeader`, `Card`, `StatusPill`, `Button`, `Input` | Editor mobile-first hidratado via `RdoController@page` para o canteiro com upload real de fotos no Cloudflare R2 (URL pré-assinada > 4,5 MB + multipart fallback), indicador de sincronização Online/Offline, barras de avanço físico ponderado (`construction_milestones`) e aprovação técnica. |
| **Almoxarifado de Insumos** (`/inventory`) | `resources/js/pages/Inventory/Index.tsx` | `PageHeader`, `InsightCard`, `Table`, `StatusPill`, `Button`, `Sheet`, `Dialog`, `Input` | Painel operacional hidratado do banco via `InventoryItemController@page` com faixa compacta de 4 `InsightCard`s, DataGrid de alta densidade com ID numérico único gerado automaticamente pelo sistema (sem SKU), badges de alerta para estoque crítico, atalho de busca `/`, drawers padronizados no estilo da Ferramentaria e importação em lote CSV com saldo atual e modelo baixável. |
| **Ferramentaria & Custódia** (`/tools`) | `resources/js/pages/Tooling/Index.tsx` | `PageHeader`, `InsightCard`, `Table`, `StatusPill`, `Button`, `Sheet`, `Dialog`, `Input` | Painel operacional hidratado via banco (`ToolController@page`), faixa compacta de 4 `InsightCard`s, DataGrid de alta densidade com ID numérico único gerado automaticamente pelo sistema (sem código patrimonial), badges de status, emissão de termo com proteção CSRF e PDF minimalista A4 com coluna `ID`. |
| **Operação & Manutenção (O&M)** (`/maintenance`) | `resources/js/pages/Maintenance/Index.tsx` | `PageHeader`, `MetricCard`, `Table`, `StatusPill`, `ViewSwitcher`, `Button`, `Sheet`, `Dialog`, `Input` | Painel operacional do setor Engenharia com faixa de 4 KPIs (Contratos Ativos, Chamados Abertos, Críticos/SLA, Visitas no Mês), ViewSwitcher de 4 abas (Chamados, Visitas Técnicas, Contratos O&M, Laudos), busca rápida com atalho `/`, badges cromáticos de severidade de SLA e renovação contratual (<= 30 dias), emissão de laudo técnico digital de campo com checklist de 5 itens e resolução guiada. |

---

## 4. Recomendações para Telas Futuras

1. **Reutilize as Primitives Existentes:**
   - Não crie novos botões com classes Tailwind ad-hoc (`bg-amber-500`, etc.); use sempre `<Button variant="sunrise">` para ações primárias e `<Button variant="glass">` para secundárias.
2. **Utilize a Faixa de KPIs Executivos Compacta:**
   - Telas operacionais de listagem e Kanban devem começar com `PageHeader` e de 2 a 4 `InsightCard`s (`resources/js/components/ui/insight-card.tsx`), reservando `MetricCard` apenas para painéis executivos que exijam sparklines ou barras de progresso amplas.
3. **Contenção Cromática e Cards em Formato de Pasta:**
   - Evite competição visual entre múltiplas cores de destaque (verde/amarelo/laranja simultâneos); utilize branco/branco com opacidade reduzida (`text-on-surface/70`) para métricas secundárias e reserve `primary` (`#ff6400`) apenas para focos de ação e pontos indicadores.
4. **Mantenha a Consistência de Status:**
   - Use `<StatusPill status="..." label="..." />` para garantir que as cores, pontos luminosos e tracking tipográfico sigam o padrão do sistema.
5. **Respeite a Hierarquia de Camadas:**
   - Superfície base: `bg-surface` (`#040b08`)
   - Cards e painéis: `bg-surface-container-low` (`#0f1d16`) ou `<Card variant="low" rimLight>`
   - Modais e menus: `bg-surface-container-high` (`#1c3328`)
   - Textos: `text-on-surface` (`#ebe1d7`) para títulos/valores e `text-on-surface-variant` (`#b0a497`) para legendas.

---

<!-- markdownlint-enable MD013 -->
