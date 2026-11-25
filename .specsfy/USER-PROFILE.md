# Perfil de interação do Specsfy

Este arquivo guarda somente o nível de conhecimento e as respostas confirmadas
durante o setup. Ele orienta a forma da conversa e não substitui `PROJECT.md`,
`STACK.md`, `RULES.md`, `DATABASE.md`, `INTERFACE.md`, `DESIGNSYSTEM.MD` ou uma
spec.

## Nível de conhecimento

| Campo | Valor |
| --- | --- |
| Nível atual | iniciante |
| Fonte da confirmação | Declaração explícita na conversa ("sou meio leigo nesses assuntos") |
| Última confirmação | 2026-11-25 |

Valores permitidos: `iniciante`, `intermediário` e `experiente`.

## Respostas confirmadas

Registre somente respostas dadas pela pessoa ou declarações inequívocas já
presentes nas fontes lidas. Não registre segredos, tokens, senhas ou dados de
produção.

| Área | Pergunta ou assunto | Resposta normalizada | Fonte | Confirmado em |
| --- | --- | --- | --- | --- |
| Escopo | Estratégia de fatiamento do backlog | Fatiar pelo Roadmap do PRD iniciando pela Fase 1 (MVP — Fundação: M2, M1, M3 e M6) | Conversa atual | 2026-09-29 |
| Obra / RDO | Preenchimento assíncrono do RDO | Preenchimento assíncrono quando retomar conexão, permitindo upload de fotos tiradas no local e envio posterior dos dados | Conversa atual | 2026-09-29 |
| Homologação | Tratamento de exigências e reprovações | Flag de Pendência/Exigência no card com motivo, ofício, cronômetro de prazo de resposta e suporte a retorno de etapa | Conversa atual | 2026-09-29 |
| Unidades Consumidoras | Relação Projeto x UC no MVP | 1 UC única física por usina (geração local junto à carga), postergando rateio remoto de créditos para fases futuras | Conversa atual | 2026-09-29 |
| Obra / RDO | Ciclo de vida e aprovação do RDO | RDO entra como 'Submetido' e requer validação do Engenheiro Responsável do projeto ('Aprovar' ou 'Solicitar Ajuste') | Conversa atual | 2026-09-29 |
| Projetos / Usinas | Transição de status geral da usina | 100% Manual via seletor no cabeçalho do projeto, alterado exclusivamente pelo Engenheiro Responsável ou Administrador | Conversa atual | 2026-09-29 |
| Engenharia / Obras | Publicação de nova revisão técnica | Atualização direta do repositório: nova revisão vira vigente e anterior vira obsoleta automaticamente, sem travas ou bloqueios no RDO | Conversa atual | 2026-09-29 |
| Stack / Interface | Stack tecnológica e padrão de ações | Laravel com React, Tailwind CSS e shadcn/ui; Painéis Laterais (Sheets/Drawers) para ações rápidas e páginas dedicadas para Dashboard/Kanbans | Conversa atual | 2026-09-29 |
| CRM / Propostas | Geração automática de propostas em PDF | Dimensionamento solar automático a partir do consumo em kWh/mês com ajuste manual pelo vendedor e injeção em template padronizado para geração de PDF | Conversa atual | 2026-09-29 |
| CRM / Propostas | Estruturação de múltiplas propostas por oportunidade | Múltiplas propostas por oportunidade com seleção de 'Proposta Aprovada' que transfere dados para o Projeto/Usina ao assinar o contrato | Conversa atual | 2026-09-29 |
| Persistência / Infra | Provedores de banco de dados e armazenamento | Supabase como PostgreSQL gerenciado (porta 6543 pooler) e Cloudflare R2 como Object Storage compatível com S3 (zero egress) | Conversa atual | 2026-09-29 |
| CRM / Interface | Visualização padrão do CRM | Visualização padrão em Kanban com 6 etapas de funil, colunas de altura fixa (630px) com largura ampliada (+20%), barra de rolagem horizontal no topo, drag-and-drop nativo e simulador preliminar via Sheet lateral por card | Conversa atual | 2026-10-01 |
| Engenharia / Escopo | Módulo de Pranchas Técnicas | Remoção do módulo de interface 'Pranchas Técnicas' do escopo do MVP, concentrando Engenharia estritamente no Kanban de Homologação Regulatória de 7 etapas e gestão de exigências da concessionária | Conversa atual | 2026-10-01 |
| Interface / Navegação | Ergonomia e Layout Executivo | Otimização de espaço horizontal sem barra superior, links dev ou card de status de rede; sidebar retrátil com botão recolher/expandir e barras de rolagem no topo das colunas de todos os Kanbans | Conversa atual | 2026-10-01 |
| Almoxarifado / Termos | Emissão de Termo de Responsabilidade | Lançamento pelo almoxarife com geração automática de PDF diagramado para impressão e coleta manual de assinatura física do encarregado | Conversa atual | 2026-10-01 |
| Ferramentaria / Devolução | Baixa de ferramentas e custódia | Baixa digital direta no sistema pelo almoxarife com conferência de estado e avarias; arquivamento da via assinada em pasta física sem scan obrigatório | Conversa atual | 2026-10-01 |
| Ferramentaria / Calibração | Monitoramento de calibração de instrumentos | Fora de escopo na fase inicial, mantendo ferramentas focadas em identificação patrimonial e status operacional | Conversa atual | 2026-10-01 |
| Almoxarifado / Navegação | Organização de módulos na interface | Dois módulos separados na barra lateral: 'Almoxarifado' (insumos e estoque) e 'Ferramentaria' (ativos patrimoniais e termos) | Conversa atual | 2026-10-01 |
| Almoxarifado / Saldo | Regras de saldo e estoque mínimo | Bloqueio de saldo negativo (< 0); alerta visual 'Estoque Crítico' quando saldo <= estoque mínimo; permite estoque mínimo 0 sem gerar alerta | Conversa atual | 2026-10-01 |
| Almoxarifado / Destino | Destino das saídas e retiradas | Usina/Projeto ativa (com apropriação de custos), Consumo Interno / Galpão, ou Outro Fim (com justificativa textual livre) | Conversa atual | 2026-10-01 |
| Almoxarifado / Cadastro | Cadastro e carga inicial de itens | Cadastro individual ágil via painel lateral (Sheet) e suporte a importação em lote via planilha (CSV/Excel) | Conversa atual | 2026-10-01 |
| Projetos / Interface | Colunas do Kanban de Usinas & Projetos | Versão simplificada com 4 colunas: Engenharia, Em Obra, Concluído e Pós-Venda | Conversa atual | 2026-11-03 |
| Stack / Runtime | Versão do PHP | Atualizado para PHP 8.5.12 (workspace herd-lite) e dependência no composer.json para ^8.5 | Conversa atual | 2026-11-03 |
| CRM / Drawer | Posição do Histórico e aba de Anexos | Histórico movido para local fixo abaixo do card Potência Estimada na coluna esquerda; submenu "Histórico" substituído por "Anexos" com suporte a upload de qualquer formato (contas de luz, fotos, PDFs, documentos) | Conversa atual | 2026-11-24 |
| Interface / Cards Kanban | Formato de pasta e contenção cromática | Cards de CRM (`OpportunityFolderCard`) e Usinas & Projetos (`ProjectFolderCard`) adotam silhueta em formato de pasta (folder-tab) sem código `CRM-0000`/`USI-0000`, com opacidade suavizada no valor previsto e redução de poluição visual (reservando laranja para destaques e branco suave para dados secundários) | Conversa atual | 2026-11-24 |
| Projetos / Drawer | Drawer Cockpit completo para Usinas & Projetos | Substituição do modal simples por `ProjectDetailSheet` espelhado no drawer do CRM, com KPIs e Histórico fixos à esquerda e abas Visão Geral, Engenharia & Homologação (com checklist de marcos), Obra & Cronograma e Anexos | Conversa atual | 2026-11-24 |
| Engenharia / Escopo | Módulo autônomo de Homologação | Módulo de "Homologação" (`/engineering/homologation`) removido temporariamente do escopo ativo (sidebar, dashboard e rotas web), mantendo arquivos internos preservados no repositório | Conversa atual | 2026-11-24 |
| Ferramentaria / PDF | Termo de Responsabilidade em PDF para impressão | Layout A4 minimalista em fundo branco com fios finos cinza e bloco único suave, otimizado para economia de tinta em impressoras | Conversa atual | 2026-11-24 |
| Interface / KPIs | Padronização compacta dos cards de insight | Criação de `InsightCard` espelhado no card Valor Previsto, ocupando menos espaço vertical e padronizado nos módulos CRM, Usinas & Projetos, Almoxarifado e Ferramentaria | Conversa atual | 2026-11-24 |
| Operação & Manutenção / Dados | Usinas de teste para O&M e Ferramentaria | Criação de `ProjectSeeder` com usinas de demonstração no banco (`USN-001`..`USN-004`) para seleção em Operação e Manutenção e Termos de Retirada | Conversa atual | 2026-11-24 |
| Almoxarifado & Ferramentaria / Identificação | Remoção de SKU e código patrimonial | SKU (insumos) e Código patrimonial (ferramentas) removidos do escopo e formulários de cadastro; ferramentas e insumos usam ID numérico único gerado automaticamente pelo sistema no cadastro | Conversa atual | 2026-11-25 |
| Governança / Permissões | Perfis e módulos granulares com checkboxes | Gestão de Usuários (`UserSheet`) alterada para múltiplos perfis (`users.roles`) e seleção granular de módulos acessíveis (`users.allowed_modules`) via checkboxes, com enforcement em `EnsureUserRole` e `AppSidebar` | Conversa atual | 2026-11-25 |
| Almoxarifado / Importação | Saldo atual e arquivo CSV de modelo | Importação em lote (`POST /api/inventory/import` e `InventoryImportModal`) suporta definição do saldo atual (`current_quantity`), layout ampliado (`sm:max-w-3xl`) e arquivo de exemplo em `public/exemplo-importacao-insumos.csv` | Conversa atual | 2026-11-25 |
| CRM / Kanban e Lista | Arquivamento de cards e filtro multisseleção | Cards do CRM permitem **Arquivar** pelo menu `•••` (ocultando do Kanban), mantendo visualização no modo Lista com botão **Desarquivar** e filtro suspenso multisseleção por etapas e arquivadas | Conversa atual | 2026-11-25 |
| Deploy / Infraestrutura | Hospedagem na Vercel com domínio próprio na Cloudflare | Aplicação publicada na Vercel via container `Dockerfile.vercel` (FrankenPHP + PHP 8.5, região `gru1`) e subdomínio customizado `https://solarpremium.ntec.network` via `CNAME` na Cloudflare | Conversa atual | 2026-11-25 |
| Storage / Uploads R2 | Upload direto > 4,5 MB para Cloudflare R2 | Arquivos maiores que 4,5 MB enviados diretamente do navegador ao bucket privado `solar-premium` via URLs pré-assinadas PUT/GET (`CloudflareR2StorageService` e `r2-upload.ts`) | Conversa atual | 2026-11-25 |
| Desenvolvimento Local | Localhost conectado ao banco Supabase em nuvem | Ambiente Windows configurado com PHP 8.5.13 (`pdo_pgsql`) apontando o `localhost:8000` para o Transaction Pooler Supabase (`phpunit.xml` mantido em `sqlite :memory:`) | Conversa atual | 2026-11-25 |

## Uso pelo setup

- Antes de perguntar, leia este arquivo, a conversa atual e os contextos do
  projeto disponíveis.
- Uma resposta já registrada ou explicitamente declarada em outra fonte não
  volta a ser perguntada.
- Se fontes divergirem, pergunte apenas para resolver a divergência e registre
  a nova fonte e o alcance da resposta.
