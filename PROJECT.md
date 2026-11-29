# Projeto — Solar Premium ERP

## História e motivação

O **Solar Premium ERP** nasceu da necessidade de unificar a gestão operacional, técnica, regulatória e financeira de uma integradora EPC fotovoltaica de alto padrão. Anteriormente disperso entre planilhas desconexas, mensagens de campo e pastas manuais, o fluxo de vida útil de uma usina solar agora é rastreado de ponta a ponta: da prospecção comercial ao comissionamento, controle de almoxarifado de insumos e custódia patrimonial de ferramentas.

## Finalidade

Fornecer uma plataforma executiva de alta densidade e desempenho máximo para empresas EPC de energia solar, garantindo previsibilidade de cronograma, segurança de margem financeira, governança regulatória junto às distribuidoras de energia e rastreabilidade estrita de materiais e ativos físicos.

## Pessoas e contexto de uso

- **Diretoria & Gestores Operacionais**: Acompanham a esteira de projetos, saúde financeira, margem imobilizada em estoque e produtividade das equipes através do Dashboard Executivo.
- **Equipe Comercial**: Prospecção de clientes, qualificação de leads, simulação de dimensionamento fotovoltaico, gestão de anexos comerciais e geração instantânea de propostas comerciais em PDF.
- **Engenharia & O&M**: Gestão de usinas e projetos em drawer técnico completo (dados de conexão, marcos técnicos, cronograma, anexos e histórico), diário de obra e manutenção pós-entrega.
- **Encarregados & Equipes de Campo**: Preenchimento do Diário de Obra (RDO) com fotos e avanço físico ponderado, além de custódia formal de ferramentas retiradas para uso nas usinas.
- **Almoxarifes**: Controle de entradas e saídas de insumos com trava de saldo não negativo, apropriação de custos por Usina e emissão de Termos de Responsabilidade em PDF minimalista (economia de tinta) com coleta de assinatura manual no balcão.

## Capacidades principais

1. **CRM & Funil Comercial Fotovoltaico (`/crm`)**: Cadastro de leads e oportunidades persistidos no PostgreSQL/Supabase via `CrmController`, Kanban em cards formato pasta com contenção visual de cores e ação **Arquivar** no menu `•••`, modo Lista preservando oportunidades arquivadas com botão **Desarquivar** e filtro suspenso multisseleção com checkboxes por etapas/arquivadas, drawer Cockpit com histórico persistido (`opportunity_activities`) e aba de Anexos armazenados no Cloudflare R2 (`opportunity_attachments` com upload direto por URL pré-assinada > 4,5 MB), dimensionamento solar e emissão de propostas comerciais diagramadas. Os tipos compartilhados ficam isolados em `resources/js/types/crm.ts` para evitar dependência circular no Vite 8 e garantir a entrada de `Crm/Index.tsx` no `manifest.json` em acessos diretos por URL na Vercel.
2. **Usinas & Projetos (`/projects`)**: Listagem mestre e Kanban persistidos no banco via `ProjectController` em cards formato pasta com ícone próprio `SolarPanel` (sem sol, padronizado na grade `24×24` do `lucide-react`) e drawer Cockpit completo (`ProjectDetailSheet`: visão geral técnica, engenharia/homologação com checklist de marcos, cronograma/equipe, diário histórico fixo e anexos no Cloudflare R2 via `project_attachments`), além de seeder de usinas (`ProjectSeeder`) para testes integrados com O&M e Ferramentaria.
3. **Gestão de Obras — RDO (`/construction/rdo`)**: Acompanhamento de marcos de cronograma e relatórios diários de obras persistidos via `RdoController` (`daily_work_reports`, `construction_milestones`) com upload de fotos no Cloudflare R2 (`rdo_photos`, suporte a upload direto pré-assinado > 4,5 MB) e avanço ponderado.
4. **Almoxarifado de Insumos (`/inventory`)**: Controle de estoque hidratado do banco via `InventoryItemController@page` com identificação por ID numérico único gerado automaticamente pelo sistema (sem SKU manual), thumbnails WebP `600×600 px` servidas em `/api/inventory/items/{item}/thumbnail` (via `InventoryImageService`), botão **Novo com Foto** / **Tirar foto** abrindo diretamente a câmera traseira no celular ou webcam inline no desktop com otimização no cliente (`resources/js/lib/image-capture.ts`), importação em lote via planilha CSV ou manifesto (`php artisan inventory:import-manifest`) com definição de saldo atual e suporte a links de imagem, busca filtrável sem distinção de maiúsculas nem acentos em *Registrar Movimentação* para insumos e usinas de destino, bloqueio estrito de saldo negativo (< 0), badges de atenção para estoque crítico (`current_quantity <= minimum_quantity`, com mínimo = 0 desabilitando alertas), recálculo de custo médio ponderado e múltiplos destinos de saída (Usina Ativa com apropriação contábil, Galpão Interno ou Outro Fim justificado).
5. **Ferramentaria & Custódia (`/tools`)**: Catálogo de ferramentas com ID numérico único gerado automaticamente pelo sistema (sem código patrimonial manual) carregado diretamente do banco via `ToolController@page`, emissão de Termos de Responsabilidade com proteção CSRF e geração automática de documento PDF A4 minimalista (ISO 32000-1) otimizado para economia de tinta e assinatura manual do encarregado, e baixa digital de devolução com triagem entre Íntegro e Avariado.
6. **Operação e Manutenção — O&M (`/maintenance`)**: Contratos recorrentes, agenda preventiva, chamados corretivos com SLA automático e laudos técnicos vinculados às usinas cadastradas.
7. **Gestão de Usuários & Controle de Acesso (`/users`)**: Governança exclusiva de Super Admin com seleção múltipla via checkboxes de **Perfis de Acesso** (`users.roles`) e **Módulos com Acesso Liberado** (`users.allowed_modules`), aplicada em tempo real nas rotas (`EnsureUserRole`), no menu lateral (`AppSidebar`) e no redirecionamento pós-login, com mascaramento seguro de senha sem exposição em texto puro, exibição da coluna `Cadastrado em` convertida para `America/Sao_Paulo` (`-03:00`) e busca insensível a maiúsculas e acentos gráficos (`Str::ascii`).

## Limites

- **Módulo Autônomo de Homologação (`/engineering/homologation`)**: Removido temporariamente do escopo ativo (sidebar, dashboard e rotas web), preservando os arquivos internos no repositório para eventual reativação futura.
- **Calibração Periódica de Instrumentos**: Mantida fora do escopo desta versão e postergada para evolução futura.
- **Upload Digital de Termos Físicos Assinados**: A folha impressa e assinada fisicamente no balcão é arquivada em pasta física pelo almoxarife, dispensando escaneamento ou upload digital obrigatório na devolução.
- **Faturamento e Emissão de NFe Fiscal**: O sistema foca na apropriação física e de custos gerenciais de insumos; a emissão fiscal de notas é delegada ao ERP contábil integrado.

## Contexto técnico

- **Stack**: Laravel 13 + React 19 + Inertia.js v3 + Tailwind CSS v4.
- **Persistência**: PostgreSQL 17.11 gerenciado no Supabase (projeto `solar-premium` / `zrblleaeyfkwdkfzrdxf`, região `sa-east-1`, 41 tabelas com RLS habilitado, acesso `anon`/`authenticated` revogado e Transaction Pooler PgBouncer na porta `6543`) e Cloudflare R2 (bucket privado `solar-premium` via `App\Support\CloudflareR2StorageService` e `resources/js/lib/r2-upload.ts` com URLs pré-assinadas PUT/GET para arquivos > 4,5 MB e fallback local automático quando sem credenciais/adapter S3) para uploads de CRM, Usinas & Projetos e fotos de RDO.
- **Deploy e Domínio**: Container stateless FrankenPHP + PHP 8.5 (`Dockerfile.vercel`, `docker/Caddyfile`, `docker/php.ini`, `docker/entrypoint.sh`) na Vercel Functions (região `gru1`, proxy HTTPS confiável) publicado em `https://solarpremium.ntec.network` via registro DNS `CNAME` gerenciado na Cloudflare. Repositório Git configurado com push duplo no `origin` (`grupo-network/solar-premium` e `operacoesnetwork-cmd/solar-premium`) + remote dedicado `vercel` para sincronizar organização e deploy pessoal da Vercel. Ambiente local configurado com PHP 8.5.13 (`pdo_pgsql`) conectado ao Supabase, mantendo `phpunit.xml` isolado em `sqlite :memory:`.
- **Performance**: Laravel Octane com Open Swoole para latência ultra-baixa.
- **Identidade Visual**: *Nocturnal Canopy & Sunrise Pulse* (Design System documentado em `DESIGNSYSTEM.MD` e `INTERFACE.md`, com suporte a modo claro/escuro e tokens `warning` em âmbar queimado `#a14d06` no modo claro para conformidade WCAG AA).
