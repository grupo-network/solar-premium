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

1. **CRM & Funil Comercial Fotovoltaico (`/crm`)**: Cadastro de leads, Kanban em cards formato pasta com contenção visual de cores e ação **Arquivar** no menu `•••`, modo Lista preservando oportunidades arquivadas com botão **Desarquivar** e filtro suspenso multisseleção com checkboxes por etapas/arquivadas, drawer Cockpit com histórico fixo e aba de Anexos (qualquer formato com pré-visualização), dimensionamento solar e emissão de propostas comerciais diagramadas.
2. **Usinas & Projetos (`/projects`)**: Listagem mestre e Kanban em cards formato pasta com drawer Cockpit completo (`ProjectDetailSheet`: visão geral técnica, engenharia/homologação com checklist de marcos, cronograma/equipe, diário histórico fixo e anexos), além de seeder de usinas (`ProjectSeeder`) para testes integrados com O&M e Ferramentaria.
3. **Gestão de Obras — RDO (`/construction/rdo`)**: Acompanhamento de marcos de cronograma e relatórios diários de obras com registro fotográfico e avanço ponderado.
4. **Almoxarifado de Insumos (`/inventory`)**: Controle de estoque com identificação por ID numérico único gerado automaticamente pelo sistema (sem SKU manual), importação em lote via planilha CSV com definição de saldo atual e modelo baixável (`public/exemplo-importacao-insumos.csv`), bloqueio estrito de saldo negativo (< 0), badges de atenção para estoque crítico (`current_quantity <= minimum_quantity`, com mínimo = 0 desabilitando alertas), recálculo de custo médio ponderado e múltiplos destinos de saída (Usina Ativa com apropriação contábil, Galpão Interno ou Outro Fim justificado).
5. **Ferramentaria & Custódia (`/tools`)**: Catálogo de ferramentas com ID numérico único gerado automaticamente pelo sistema (sem código patrimonial manual) carregado diretamente do banco via `ToolController@page`, emissão de Termos de Responsabilidade com proteção CSRF e geração automática de documento PDF A4 minimalista (ISO 32000-1) otimizado para economia de tinta e assinatura manual do encarregado, e baixa digital de devolução com triagem entre Íntegro e Avariado.
6. **Operação e Manutenção — O&M (`/maintenance`)**: Contratos recorrentes, agenda preventiva, chamados corretivos com SLA automático e laudos técnicos vinculados às usinas cadastradas.
7. **Gestão de Usuários & Controle de Acesso (`/users`)**: Governança exclusiva de Super Admin com seleção múltipla via checkboxes de **Perfis de Acesso** (`users.roles`) e **Módulos com Acesso Liberado** (`users.allowed_modules`), aplicada em tempo real nas rotas (`EnsureUserRole`), no menu lateral (`AppSidebar`) e no redirecionamento pós-login.

## Limites

- **Módulo Autônomo de Homologação (`/engineering/homologation`)**: Removido temporariamente do escopo ativo (sidebar, dashboard e rotas web), preservando os arquivos internos no repositório para eventual reativação futura.
- **Calibração Periódica de Instrumentos**: Mantida fora do escopo desta versão e postergada para evolução futura.
- **Upload Digital de Termos Físicos Assinados**: A folha impressa e assinada fisicamente no balcão é arquivada em pasta física pelo almoxarife, dispensando escaneamento ou upload digital obrigatório na devolução.
- **Faturamento e Emissão de NFe Fiscal**: O sistema foca na apropriação física e de custos gerenciais de insumos; a emissão fiscal de notas é delegada ao ERP contábil integrado.

## Contexto técnico

- **Stack**: Laravel 13 + React 19 + Inertia.js v3 + Tailwind CSS v4.
- **Persistência**: PostgreSQL 17 gerenciado no Supabase (projeto `solar-premium` / `zrblleaeyfkwdkfzrdxf`, região `sa-east-1`, 41 tabelas com RLS habilitado e Transaction Pooler PgBouncer) e Cloudflare R2 (bucket privado `solar-premium` via `App\Support\CloudflareR2StorageService` com suporte a URLs pré-assinadas PUT/GET para arquivos acima de 4,5 MB) para uploads de CRM, Usinas & Projetos e fotos de RDO.
- **Deploy**: Container Linux FrankenPHP + PHP 8.5 (`Dockerfile.vercel` + `docker/Caddyfile` + `docker/entrypoint.sh`) pronto para execução stateless na Vercel Functions com proxy HTTPS confiável.
- **Performance**: Laravel Octane com Open Swoole para latência ultra-baixa.
- **Identidade Visual**: *Nocturnal Canopy & Sunrise Pulse* (Design System documentado em `DESIGNSYSTEM.MD` e `INTERFACE.md`).
