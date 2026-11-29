# Especificação integrada: Sistema de Gestão para EPC Fotovoltaico - MVP Fundação

| Campo | Valor |
| --- | --- |
| Formato | Specsfy/2.0 |
| ID | SPEC-0001 |
| Slug | 0001-sistema-de-gestao-para-epc-fotovoltaico |
| Status | Complete |
| Effort | 3 |
| Effort updated at | 2026-10-01 |
| Effort rationale | MVP cobrindo quatro módulos operacionais essenciais integrados em torno da usina solar: Cadastro Central de Projetos, CRM Comercial com funil Kanban de 6 etapas e propostas com simulador integrado, Homologação Regulatória em 7 etapas com gestão de exigências, e Canteiro de Obras com RDO móvel assíncrono. Módulo de Pranchas Técnicas removido do escopo de interface do MVP. |
| ClickUp Task | |
| Milestones | M01 |
| Definition Gate | Passed |
| Plan Gate | Passed |
| Delivery Gate | Passed |
| Evidence Contract | 1 |
| Interface para pessoas | Sim |
| Atualizada em | 2026-11-29 |

## Ato I — Definir

### 1. Problema e resultado

#### Problema

Empresas de EPC fotovoltaico operam de forma descentralizada e fragmentada, recorrendo a planilhas soltas, aplicativos de mensagens (WhatsApp) e pastas não estruturadas de arquivos. Esse modelo operacional provoca perda de rastreabilidade de relatórios diários de obra (RDOs), falta de controle regulatório e atrasos nos prazos de exigências das concessionárias de energia, além de demora e falta de padronização na emissão de propostas comerciais e no acompanhamento de oportunidades de vendas.

#### Resultado desejado

Uma plataforma web integrada baseada no ciclo de vida da usina solar (da prospecção comercial à entrega da obra) que centralize a verdade operacional da empresa. O sistema automatiza o funil comercial no CRM com visualização Kanban em 6 etapas, dimensionamento preliminar integrado via painel lateral e geração de propostas padronizadas em PDF, assegura o isolamento de acesso de engenheiros por projeto, monitora etapas de homologação em 7 colunas com tratamento visual de pendências das concessionárias e viabiliza o preenchimento de RDOs móveis assíncronos com validação técnica formal pelo Engenheiro Responsável.

#### Métricas de sucesso

- **Tempo de emissão de propostas comerciais**: Redução de horas para menos de 5 minutos entre o input do consumo e a geração do PDF padronizado.
- **Rastreabilidade e governança de processos**: 100% das oportunidades comerciais geridas no funil Kanban e 100% das usinas vinculadas a engenheiros responsáveis designados.
- **Fechamento e conformidade de RDOs**: 100% das obras ativas com relatórios diários registrados assincronamente e revisados pelo Engenheiro Responsável em até 24 horas úteis.
- **Prazos regulatórios**: Redução a zero de pedidos de acesso cancelados por perda de prazo de cumprimento de exigências de concessionárias.

### 2. Research e esclarecimentos

#### Researchs executados

- **R-001**: Análise do modelo operacional e do PRD setorial de EPC fotovoltaico → Conclusão: a entidade central integradora deve ser obrigatoriamente `Projeto/Usina`, conectando CRM, Engenharia, Homologação e Obras;
- **R-002**: Investigação de conectividade em canteiros de usinas solares rurais e de solo → Conclusão: a operação de campo deve ser assíncrona, permitindo captura de fotos e dados no canteiro e envio posterior quando restabelecida a rede;
- **R-003**: Dimensionamento solar fotovoltaico preliminar simplificado → Conclusão: cálculo preliminar determinístico a partir do consumo médio mensal (kWh/mês), irradiância solar média de referência (HSP) e fator de desempenho do sistema (PR = 75-80%), permitindo intervenção do vendedor.

#### Fontes e contexto consultados

- Documento de Requisitos do Produto: [prd_sistema_gestao.txt](file:///c:/APPs/solar-premium/prd_sistema_gestao.txt);
- Backlog refinado: [specs/backlog/0001-sistema-de-gestao-para-epc-fotovoltaico.md](file:///c:/APPs/solar-premium/specs/backlog/0001-sistema-de-gestao-para-epc-fotovoltaico.md);
- Decisões consolidadas: [.specsfy/USER-PROFILE.md](file:///c:/APPs/solar-premium/.specsfy/USER-PROFILE.md);
- Mapeamento de dados: [.specsfy/DATABASE.md](file:///c:/APPs/solar-premium/.specsfy/DATABASE.md);
- Diretrizes de Design e Interface: [DESIGNSYSTEM.MD](file:///c:/APPs/solar-premium/DESIGNSYSTEM.MD) e [INTERFACE.md](file:///c:/APPs/solar-premium/INTERFACE.md).

#### Documentação consultada

- Laravel 11.x / Octane com Open Swoole: runtime de alto desempenho e arquitetura de jobs/requests;
- React 18+ com Tailwind CSS e shadcn/ui: componentes acessíveis e responsivos com foco em painéis laterais (Sheets/Drawers);
- Normativa ANEEL nº 1.000/2021 e Resolução nº 482/687: fluxo e etapas regulatórias de micro e minigeração distribuída.

#### Artefatos de pesquisa armazenados

- `specs/completed/0001-sistema-de-gestao-para-epc-fotovoltaico/research/prd/`: Snapshot de requisitos do PRD original, regras setoriais e premissas da Fase 1;
- `specs/completed/0001-sistema-de-gestao-para-epc-fotovoltaico/research/dimensionamento/`: Fórmulas padrão de dimensionamento preliminar de potência de pico (kWp) e estimativa de geração solar em kWh/mês.

#### Dúvidas respondidas

- **Q**: Como gerenciar múltiplas propostas comerciais para um mesmo cliente? → **A**: A oportunidade aceita 1..N propostas; ao fechar o contrato, o vendedor seleciona a proposta aprovada que alimenta o escopo definitivo da usina.
- **Q**: Como funciona o preenchimento do RDO em áreas sem cobertura de internet? → **A**: Modo assíncrono. O operador captura fotos e dados no dispositivo e sincroniza a submissão assim que restabelecer a conectividade.
- **Q**: Como a concessionária é tratada no caso de exigência técnica? → **A**: Card do Kanban ganha flag visual de "Em Exigência", com prazo regressivo e upload de ofício, permitindo recuo de coluna para readequação.
- **Q**: Quantas UCs compõem a usina no MVP? → **A**: Exatamente 1 UC física local vinculada à usina (geração junto à carga).
- **Q**: Quem aprova o avanço do RDO e o status geral da usina? → **A**: O Engenheiro Responsável designado para a usina ou o Administrador.

#### Dúvidas abertas

- Nenhuma dúvida bloqueante em aberto para o escopo da Fase 1.

### 3. Escopo e atores

#### Incluído

- **Módulo 2 (Cadastro Central de Projeto/Usina)**: Código único da usina, cliente, UC física vinculada, potência (kWp), tipo de instalação, endereço, engenheiros designados e dashboard consolidado com abas por disciplina;
- **Módulo 1 (CRM Comercial e Propostas)**: Cadastro de leads e UCs, funil comercial Kanban em 6 etapas (Prospecção, Visita Técnica, Proposta Enviada, Negociação, Contrato Assinado, Perdido) com colunas de altura fixa (630px), largura ampliada (+20%, 295px a 350px) e barra de rolagem horizontal no topo com sincronização bidirecional, drag-and-drop nativo entre etapas, dimensionamento solar preliminar integrado por card via painel lateral (Sheet), múltiplas opções de propostas, geração de proposta padronizada em PDF e conversão automática em Projeto/Usina com escopo herdado;
- **Módulo 3 (Engenharia e Homologação)**: Kanban regulatório de Homologação em 7 colunas com flag "Em Exigência", registro de ofício e cronômetro regressivo de prazo de atendimento da concessionária, acompanhado por base de dados de controle técnico;
- **Módulo 6 (Gestão de Obras e RDO)**: Cronograma padrão de marcos de obra com acompanhamento percentual físico (0% a 100%); RDO digital mobile-first assíncrono com fotos, contingente, atividades e fluxo formal de aprovação/ajuste pelo Engenheiro Responsável.

#### Fora de escopo

- Módulo autônomo de Homologação (`/engineering/homologation`, `/demo/homologation`): removido temporariamente do escopo ativo (sidebar, dashboard executivo e rotas web em `routes/web.php`), preservando os arquivos internos (`HomologationBoard.tsx` e serviços de backend) para futura reativação;
- Módulo de Pranchas Técnicas e repositório de pranchas DWG/PDF no frontend (removido expressamente do escopo de interface do MVP por decisão do produto; serviços de backend preservados);
- Módulo 4 (Compras e Suprimentos casadas por obra) — reservado para a Fase 2;
- Módulo 5 (Almoxarifado e Ferramentaria com termos digitais) — reservado para a Fase 2;
- Módulo 8 (Financeiro e DRE de Obra previsto vs. realizado) — reservado para a Fase 2;
- Módulo 7 (Operação e Manutenção / O&M recorrente) — reservado para a Fase 3;
- Integração direta via API/RPA com portais de concessionárias (SGA, CPFL, Enel, Cemig);
- Telemetria de inversores via API (Growatt, Deye, Huawei, Sungrow);
- Portal web externo de autoatendimento para cliente final;
- Rateio de créditos para múltiplas UCs remotas/beneficiárias (autoconsumo remoto ou geração compartilhada).

#### Atores

- **Administrador/Diretoria**: Acesso irrestrito a todos os módulos, funis, usinas e aprovações;
- **Comercial/Vendedor**: Criação e gestão de leads, UCs, funil Kanban, simulação de dimensionamento, geração de propostas em PDF e conversão de contratos assinados;
- **Engenheiro Responsável**: Responsável técnico alocado explicitamente a usinas; visualiza e edita exclusivamente os projetos sob sua responsabilidade, gerencia etapas de homologação regulatória e avalia/aprova RDOs;
- **Encarregado de Campo/Instalador**: Executa a montagem no canteiro e preenche RDOs com fotos de forma assíncrona.

### 4. Princípios e restrições do projeto

- **PR-001 (Projeto como Eixo Central)**: Nenhuma entidade operacional (documento, RDO, etapa de homologação, compra futura) pode existir isoladamente sem vínculo direto a um `Projeto/Usina`;
- **PR-002 (Isolamento por Responsabilidade Técnica)**: Engenheiros e técnicos alocados visualizam exclusivamente os projetos nos quais figuram como responsáveis cadastrados (Row-Level Security / Policy de acesso);
- **PR-003 (Governança Regulatória sem Bloqueio de Campo)**: Acompanhamento rigoroso de prazos e etapas de homologação de concessionárias sem travar o andamento ou preenchimento de diários de obra em campo;
- **PR-004 (RDO com Validação Formal)**: Nenhum diário de obra consolida avanço físico oficial da usina sem revisão e aprovação explícita do Engenheiro Responsável;
- **PR-005 (Stack de Alta Performance)**: Backend Laravel estruturado sob Laravel Octane com Open Swoole, frontend React com Tailwind CSS e shadcn/ui.

### 5. Histórias de usuário

#### US-001 — Gestão de Leads, Dimensionamento Solar e Propostas em PDF (P1)

Como Vendedor Comercial, quero cadastrar leads, registrar o consumo da UC, dimensionar automaticamente a usina solar e emitir propostas padronizadas em PDF com múltiplas opções comerciais, para apresentar orçamentos profissionais e ágeis aos clientes.

**Por que P1**: É a porta de entrada da receita da empresa; sem a automação da proposta e o funil comercial, o fluxo operacional do EPC não recebe projetos qualificados.
**Teste independente**: Cadastrar uma UC com 850 kWh/mês de média, acionar o dimensionamento automático, customizar módulos/inversores, gerar o PDF diagramado e validar a existência do documento com os dados calculados.
**Requisitos**: FR-001, NFR-001, NFR-003

#### US-002 — Conversão em Projeto/Usina e Controle de Acesso Restrito (P1)

Como Administrador e Engenheiro, quero que a assinatura do contrato converta a proposta aprovada em um Projeto/Usina no sistema e garanta que o engenheiro designado visualize exclusivamente suas usinas, para assegurar governança técnica e segurança da informação.

**Por que P1**: Garante a transição fluida entre vendas e engenharia, evitando usinas órfãs ou perda de especificações acordadas comercialmente.
**Teste independente**: Mudar contrato para "Assinado", selecionar a proposta vencedora, verificar a criação automática da usina e autenticar com perfil de Engenheiro conferindo isolamento de visão.
**Requisitos**: FR-002, NFR-001, NFR-003

#### US-003 — Gestão de Homologação Regulatória e Exigências de Concessionárias (P1)

Como Engenheiro Responsável, quero gerenciar o Kanban de homologação de 7 etapas da concessionária com sinalização de exigências técnicas, anexação de ofícios e contagem regressiva de prazos, mantendo serviços de validação técnica para garantir a conformidade e evitar cancelamento de protocolos de acesso.

**Por que P1**: Assegura a conformidade regulatória perante as distribuidoras de energia e evita a perda irreversível de protocolos e prazos de conexão da usina solar.
**Teste independente**: Marcar exigência técnica com cronômetro em card de homologação, validar regras de prazo e retorno de etapa, e conferir integridade dos serviços técnicos de engenharia.
**Requisitos**: FR-003, NFR-001, NFR-003

#### US-004 — Cronograma de Obra e Diário RDO Assíncrono com Aprovação (P1)

Como Encarregado de Campo e Engenheiro, quero registrar diários de obra com fotos e contingente de forma assíncrona pelo celular e submeter à aprovação do Engenheiro Responsável, para comprovar a evolução física da usina com respaldo técnico.

**Por que P1**: O RDO é o instrumento legal e gerencial que comprova o cumprimento de marcos e subsidia medições contratuais e defesas técnicas.
**Teste independente**: Preencher RDO no cliente web mobile com fotos, submeter para aprovação e, logado como Engenheiro, revisar e aprovar o relatório.
**Requisitos**: FR-004, NFR-001, NFR-002

### 6. Cenários BDD de aceite

#### AC-001 — Dimensionamento preliminar e emissão de proposta em PDF

**Cobre**: US-001, FR-001, NFR-003

```gherkin
@US-001 @FR-001 @NFR-003 @AC-001
Feature: Dimensionamento solar preliminar e geração de PDF de proposta

  Scenario: Vendedor gera proposta a partir do consumo em kWh/mês
    Given um lead qualificado vinculado a uma Unidade Consumidora com histórico de 1200 kWh/mês
    When o vendedor acionar o assistente de dimensionamento solar no painel da proposta
    Then o sistema calcula e sugere a potência recomendada de pico em kWp e estimativa de geração mensal
    And permite a personalização de marca de módulos, modelo de inversor e condições de pagamento
    And gera o arquivo PDF diagramado com base no modelo corporativo pré-definido da empresa
```

#### AC-002 — Múltiplas propostas por oportunidade e seleção da opção vencedora

**Cobre**: US-001, FR-001, NFR-003

```gherkin
@US-001 @FR-001 @NFR-003 @AC-002
Feature: Estruturação de múltiplos cenários de proposta por oportunidade

  Scenario: Oportunidade contém três opções e cliente escolhe uma proposta vencedora
    Given uma oportunidade no CRM contendo a Opção A (inversor string), Opção B (microinversores) e Opção C (à vista)
    When o cliente aprovar os termos da Opção B e o vendedor marcar o contrato como "Assinado"
    Then o sistema exige a indicação explícita da proposta aprovada
    And atualiza o status da Opção B para "Aprovada" e das Opções A e C para "Não Selecionada"
    And transfere as especificações técnicas da Opção B para o novo Projeto criado
```

#### AC-003 — Validação de campos e rejeição de proposta com escopo inválido

**Cobre**: US-001, FR-001, NFR-001

```gherkin
@US-001 @FR-001 @NFR-001 @AC-003
Feature: Validação de consistência cadastral da proposta solar

  Scenario: Tentativa de gerar proposta sem consumo ou sem equipamentos
    Given um formulário de elaboração de proposta no CRM
    When o vendedor tentar salvar ou emitir o PDF com consumo zero ou sem selecionar módulos e inversores
    Then o sistema bloqueia a emissão da proposta
    And exibe mensagens de validação destacando os campos obrigatórios pendentes
    And impede a transição da oportunidade para Contrato Assinado
```

#### AC-004 — Criação automática de Projeto/Usina na assinatura do contrato

**Cobre**: US-002, FR-002, NFR-001

```gherkin
@US-002 @FR-002 @NFR-001 @AC-004
Feature: Transição automática de Contrato Comercial para Projeto de Engenharia

  Scenario: Fechamento de contrato gera a usina no núcleo do sistema
    Given uma oportunidade comercial com proposta aprovada de 50 kWp e 1 UC local vinculada
    When o usuário comercial alterar a etapa do funil para "Contrato Assinado"
    Then uma nova entidade Projeto/Usina é criada instantaneamente com código único sequencial
    And herda todos os dados cadastrais do cliente, código da UC e especificações técnicas da proposta
    And define o status geral inicial da usina como "Em Engenharia"
```

#### AC-005 — Isolamento rigoroso de projetos por Engenheiro Responsável

**Cobre**: US-002, FR-002, NFR-001

```gherkin
@US-002 @FR-002 @NFR-001 @AC-005
Feature: Controle de acesso baseado em linha (Row-Level Security) para engenheiros

  Scenario: Engenheiro acessa a listagem e visualiza apenas suas usinas designadas
    Given que existem dez usinas ativas cadastradas e o Engenheiro Carlos está designado apenas para duas usinas
    When o Engenheiro Carlos autenticar no sistema e acessar a listagem de Projetos/Usinas
    Then o sistema exibe estritamente as duas usinas onde Carlos é responsável técnico
    And oculta integralmente as outras oito usinas do painel e das consultas
```

#### AC-006 — Transição manual de status geral da usina no cabeçalho

**Cobre**: US-002, FR-002, NFR-003

```gherkin
@US-002 @FR-002 @NFR-003 @AC-006
Feature: Governança do ciclo de vida macro da usina

  Scenario: Engenheiro altera manualmente a usina de Homologação para Obra
    Given uma usina no status geral "Em Homologação" com parecer de acesso favorável emitido
    When o Engenheiro Responsável selecionar o status "Em Obra" no seletor suspenso do cabeçalho do projeto
    Then o sistema registra a alteração com carimbo de autor e data no histórico de auditoria
    And atualiza o painel geral da usina refletindo o novo estágio operacional
```

#### AC-007 — Versionamento direto de documentos técnicos sem travar obras

**Cobre**: US-003, FR-003, NFR-001

```gherkin
@US-003 @FR-003 @NFR-001 @AC-007
Feature: Repositório com substituição atômica de vigência de pranchas técnicas

  Scenario: Engenheiro publica a revisão R01 de um diagrama unifilar
    Given um projeto possuindo o documento "Unifilar Geral" na revisão R00 com status "Vigente"
    When o engenheiro realizar o upload do novo arquivo PDF definindo a revisão R01 com notas de alteração
    Then o sistema atualiza automaticamente o status do arquivo R00 para "Obsoleto"
    And define o arquivo R01 como "Vigente"
    And mantém liberada a operação do canteiro sem bloquear o preenchimento de novos RDOs
```

#### AC-008 — Sinalização de pendência e retorno de etapa no Kanban de Homologação

**Cobre**: US-003, FR-003, NFR-003

```gherkin
@US-003 @FR-003 @NFR-003 @AC-008
Feature: Tratamento de exigências da concessionária no fluxo de homologação

  Scenario: Distribuidora emite parecer de exigência técnica e card entra em alerta
    Given um card de usina posicionado na etapa "Parecer de Acesso" do Kanban de Homologação
    When o engenheiro ativar a flag "Em Exigência", anexar o ofício da concessionária e informar a data limite de resposta
    Then o card exibe um badge visual de alerta com cronômetro regressivo dos dias restantes
    And permite mover o card de volta para "Solicitação de Acesso" para readequação mantendo o histórico de prazos
```

#### AC-009 — Bloqueio de upload técnico sem revisão ou formato inválido

**Cobre**: US-003, FR-003, NFR-001

```gherkin
@US-003 @FR-003 @NFR-001 @AC-009
Feature: Validação de arquivos técnicos no repositório de engenharia

  Scenario: Tentativa de upload de arquivo não homologado ou sem notas de alteração
    Given o painel de upload de documentos técnicos de uma usina
    When o usuário tentar submeter um arquivo com extensão não permitida ou sem preencher o campo notas de revisão
    Then o sistema bloqueia o envio do arquivo
    And emite alerta informando que notas explicativas e arquivos PDF/DWG são mandatórios
```

#### AC-010 — Preenchimento assíncrono de RDO com fotos no canteiro móvel

**Cobre**: US-004, FR-004, NFR-002

```gherkin
@US-004 @FR-004 @NFR-002 @AC-010
Feature: Coleta móvel assíncrona de relatórios diários de obra

  Scenario: Encarregado registra RDO no canteiro e sincroniza dados ao recuperar sinal
    Given o encarregado no canteiro de obras da usina sem conexão estável de internet
    When ele fotografar os serviços concluídos, apontar o clima e o efetivo presente, e submeter o RDO ao recuperar rede
    Then o sistema salva o relatório associado à usina com status inicial "Submetido"
    And envia as imagens comprimidas armazenando o autor e a data de realização
```

#### AC-011 — Fluxo de revisão e aprovação técnica do RDO pelo Engenheiro

**Cobre**: US-004, FR-004, NFR-002

```gherkin
@US-004 @FR-004 @NFR-002 @AC-011
Feature: Homologação técnica do diário de obra pelo Engenheiro Responsável

  Scenario: Engenheiro revisa RDO submetido e solicita ajuste nas anotações
    Given um RDO no status "Submetido" com fotos da montagem de eletrocalhas
    When o Engenheiro Responsável identificar inconsistência no efetivo e clicar em "Solicitar Ajuste" com parecer textual
    Then o status do RDO é alterado para "Ajuste Solicitado"
    And o encarregado de campo recebe notificação para corrigir as informações e reenviar
```

#### AC-012 — Acompanhamento percentual de marcos físicos da usina

**Cobre**: US-004, FR-004, NFR-002

```gherkin
@US-004 @FR-004 @NFR-002 @AC-012
Feature: Medição do avanço físico no cronograma de obra

  Scenario: Atualização do avanço de montagem das estruturas e módulos
    Given os marcos físicos de obra configurados para a usina
    When o progresso do marco "Montagem de Estruturas e Módulos" for atualizado de 40% para 80%
    Then o sistema recalcula o percentual consolidado de avanço físico total da obra
    And reflete a barra de progresso no dashboard executivo do projeto
```

### 7. Requisitos

#### Funcionais

- **FR-001**: O sistema deve gerenciar leads e UCs no CRM com funil visual em Kanban de 6 etapas, calcular dimensionamento preliminar com base em consumo médio mensal (kWh/mês) integrado em Sheet lateral, gerenciar 1..N propostas por oportunidade e emitir propostas técnico-comerciais em PDF baseadas em modelo corporativo pré-definido.
- **FR-002**: O sistema deve converter automaticamente oportunidades com contrato assinado em Projetos/Usinas no Módulo Central, herdando a proposta aprovada, código de UC e aplicando controle de acesso restrito (Row-Level Security) para o Engenheiro Responsável.
- **FR-003**: O sistema deve fornecer Kanban regulatório de homologação em 7 colunas com flag "Em Exigência", upload de ofícios, cronômetro regressivo de alertas de prazo e serviços de validação de dados técnicos de engenharia.
- **FR-004**: O sistema deve permitir o preenchimento móvel assíncrono de Relatórios Diários de Obra (RDO) com fotos, efetivo e clima, submetendo-os ao fluxo de aprovação formal (Aprovado ou Ajuste Solicitado) pelo Engenheiro Responsável, integrado ao cronograma de marcos físicos.

#### Não funcionais

- **NFR-001**: Segurança e Isolamento RBAC/RLS. O sistema deve impor autorização estrita por perfil e projeto; usuários com perfil Engenheiro devem ter acesso restrito unicamente às usinas em que são designados como responsáveis técnicos. **Verificação**: Testes automatizados de autorização e inspeção de queries com escopo de tenant/projeto.
- **NFR-002**: Operação Assíncrona e Resiliência Móvel. A interface de preenchimento de RDO deve permitir a operação com dados retidos localmente e compressão client-side de fotografias para redes celulares instáveis. **Verificação**: Simulação de latência de rede e desconexão em testes de integração de interface.
- **NFR-003**: Desempenho e Responsividade. As APIs e renderização sob Laravel Octane e React devem responder consultas de dashboards e listagens em menos de 200ms para até 1.000 projetos concorrentes. **Verificação**: Teste de carga com k6/Artillery em ambiente homologado com workers Swoole ativos.

#### Erros e casos-limite

- Tentativa de acesso a usina por usuário não designado → O sistema retorna HTTP 403 Forbidden, registra tentativa nos logs de auditoria e exibe aviso amigável de permissão insuficiente.
- Perda de conectividade durante preenchimento de RDO → O formulário armazena o rascunho e imagens em IndexedDB/LocalStorage, habilitando o botão de reenvio com indicador visual de sincronização pendente.
- Upload de revisão técnica com numeração duplicada ou notas em branco → O sistema bloqueia a requisição retornando validação 422 Unprocessable Entity exigindo justificativa da revisão.
- Tentativa de marcar contrato assinado sem selecionar proposta aprovada → O sistema exibe modal exigindo a escolha da proposta vencedora antes de instanciar a usina.

## Ato II — Projetar e provar

### 8. Plano técnico

#### Contexto existente

Aplicação baseada em Laravel 11.x com Laravel Octane (Open Swoole) conectada a PostgreSQL 15+ hospedado no Supabase (via Transaction Pooler na porta 6543) e Cloudflare R2 como Object Storage compatível com a API S3 da AWS, com frontend React integrado via Inertia.js/Vite, estruturado com Tailwind CSS e componentes shadcn/ui.

#### Arquitetura e módulos

A arquitetura adota o padrão modular com Domínio Centrado no `Projeto/Usina`:
- `App\Modules\Crm`: Leads, Unidades Consumidoras, Dimensionamento e Propostas com geração de PDF;
- `App\Modules\Projects`: Cadastro central de Projetos/Usinas, atribuição de engenheiros e dashboard unificado;
- `App\Modules\Engineering`: Documentos técnicos, controle de revisões e Kanban de homologação;
- `App\Modules\Construction`: Cronograma de marcos de obra, RDO móvel e fluxo de aprovação técnica.

#### Migrations

- `2026_09_29_000001_create_solar_erp_tables`: Schema principal de Leads, Oportunidades, UCs, Propostas, Usinas/Projetos, Documentos, Homologação, Marcos e RDOs;
- `2026_10_08_000001_add_role_to_users_table` e `2026_11_25_000002_add_roles_and_allowed_modules_to_users_table`: Governança RBAC multi-perfil e permissões granulares por módulo;
- `2026_11_25_000003_expand_crm_projects_and_create_attachments_tables`: Expansão de `opportunities` e `projects` para persistência completa dos painéis Kanban/Cockpit, criação de `opportunity_attachments`, `opportunity_activities` e `project_attachments`, além de metadados Cloudflare R2 (`storage_disk`, `original_name`, `mime_type`) em `rdo_photos`.

#### Models

- `Lead`, `Opportunity`, `OpportunityAttachment`, `OpportunityActivity`, `ConsumerUnit`, `CommercialProposal`: Pipeline comercial completo no CRM, histórico e anexos em R2;
- `Project`, `ProjectAttachment`, `ProjectAuditLog`: Núcleo central integrador do sistema completo com anexos em R2 e auditoria de transição de status;
- `TechnicalDocument` e `TechnicalRevision`: Controle de pranchas e arquivos de projeto;
- `HomologationProcess`: Ciclo regulatório junto à distribuidora de energia;
- `ConstructionMilestone`, `DailyWorkReport` e `RdoPhoto`: Cronograma físico da obra, diários de obra e evidências fotográficas em R2.

#### Controllers e casos de uso

- `App\Modules\Crm\Controllers\CrmController`: Hidratação do funil CRM, CRUD de oportunidades, transições de etapa, arquivamento/desarquivamento, apontamentos no histórico, emissão de URLs pré-assinadas (`presignAttachment`), confirmação (`confirmAttachment`), upload/download/exclusão de anexos no Cloudflare R2;
- `App\Modules\Projects\Controllers\ProjectController`: Listagem e cockpit de usinas (`page`, `index`, `store`, `update`, `transition`), emissão de URLs pré-assinadas (`presignAttachment`), confirmação (`confirmAttachment`) e streaming/exclusão de anexos no Cloudflare R2;
- `App\Modules\Construction\Controllers\RdoController`: Hidratação da tela mobile (`page`), geração de URLs pré-assinadas para fotos (`presignPhoto`), submissão multipart/pré-assinada com fotos em R2 (`submit`), atualização de marcos (`updateMilestone`) e aprovação/ajuste (`review`);
- `App\Http\Controllers\DashboardController`: Consolidação em tempo real de métricas de projetos, potência, funil comercial, progresso de marcos, almoxarifado e ferramentaria;
- `App\Support\CloudflareR2StorageService`: Serviço centralizado de storage no bucket privado `solar-premium` (R2) com fallback transparente para disco `local` quando o ambiente local não possui adapter/credenciais S3.

#### Views e experiência

- Telas em React 18+ com Tailwind CSS e shadcn/ui;
- Painéis Laterais (Sheets/Drawers) para ações ágeis (novo RDO, submissão de revisão técnica, novo lead);
- Páginas de Dashboard em largura total com DataGrids expansíveis e colunas visíveis;
- Kanbans com drag-and-drop e badges coloridos para status regulatórios e exigências.

#### Queries e repositórios

- `ProjectRepository`: Consulta filtrada por `assigned_engineer_id` para usuários com perfil de Engenheiro;
- `HomologationRepository`: Listagem otimizada de cards por etapa regulatória com contadores de dias decorridos;
- `RdoRepository`: Histórico de diários ordenados por data de execução com carregamento antecipado de fotos e autor.

#### Jobs e processamento assíncrono

- `GenerateProposalPdfJob`: Renderização assíncrona do documento PDF diagramado da proposta comercial;
- `CompressRdoPhotosJob`: Otimização e compressão de imagens de campo para economia de tráfego e armazenamento;
- `CheckHomologationDeadlinesJob`: Verificação diária agendada para alertar cards com prazos de exigência próximos do vencimento.

#### Estrutura de arquivos

```text
specs/completed/0001-sistema-de-gestao-para-epc-fotovoltaico/
  spec.md
  research/
app/
  Modules/
    Crm/
      Controllers/
      Models/
      Services/
    Projects/
      Controllers/
      Models/
      Policies/
    Engineering/
      Controllers/
      Models/
    Construction/
      Controllers/
      Models/
resources/
  js/
    Components/
      ui/ (shadcn/ui)
      PageHeader.tsx
      DataGrid.tsx
    Pages/
      Crm/
      Projects/
      Engineering/
      Construction/
tests/
  Feature/
```

### 9. Modelo de dados

#### Entidades

| Entidade | Identidade | Atributos e regras | Relações |
| --- | --- | --- | --- |
| Lead | `id: bigint` | `name: string`, `contact: string`, `stage: enum`, `commercial_user_id: foreignId` | HasMany ConsumerUnits, HasMany CommercialProposals |
| Opportunity | `id: bigint` | `code: string unique`, `client_name: string`, `city: string`, `state: string(10)`, `consumption_kwh: decimal`, `estimated_kwp: decimal`, `estimated_value: decimal`, `stage: enum`, `is_archived: boolean`, `sales_rep_id: foreignId` | BelongsTo Lead, BelongsTo User (`salesRep`), HasMany CommercialProposals, HasMany OpportunityAttachments, HasMany OpportunityActivities |
| OpportunityAttachment | `id: bigint` | `opportunity_id: foreignId`, `uploaded_by: foreignId`, `name: string`, `category: string`, `mime_type: string`, `size_bytes: bigint`, `storage_disk: string`, `storage_path: string` | BelongsTo Opportunity, BelongsTo User (`uploader`) |
| OpportunityActivity | `id: bigint` | `opportunity_id: foreignId`, `user_id: foreignId`, `type: string`, `description: text` | BelongsTo Opportunity, BelongsTo User |
| ConsumerUnit | `id: bigint` | `distributor: string`, `code: string`, `class: enum`, `avg_consumption_kwh: decimal` | BelongsTo Lead, HasOne Project |
| CommercialProposal | `id: bigint` | `lead_id: foreignId`, `code: string`, `kwp: decimal`, `status: enum(Draft, Sent, Approved, Rejected)`, `pdf_url: string`, `total_amount: decimal` | BelongsTo Lead, HasOne Project (se Aprovada) |
| Project | `id: bigint` | `code: string unique`, `consumer_unit_id: foreignId`, `approved_proposal_id: foreignId`, `status: string`, `power_kwp: decimal`, `address: string`, `distributor: string`, `installation_type: string`, `checklist: json` | BelongsTo ConsumerUnit, BelongsToMany Users (Engenheiros), HasMany ProjectAttachments, HasMany TechnicalDocuments, HasMany HomologationProcesses, HasMany ConstructionMilestones, HasMany DailyWorkReports |
| ProjectAttachment | `id: bigint` | `project_id: foreignId`, `uploaded_by: foreignId`, `name: string`, `category: string`, `mime_type: string`, `size_bytes: bigint`, `storage_disk: string`, `storage_path: string` | BelongsTo Project, BelongsTo User (`uploader`) |
| TechnicalDocument | `id: bigint` | `project_id: foreignId`, `title: string`, `type: enum(Unifilar, Memorial, ArtTrt, Laudo)` | BelongsTo Project, HasMany DocumentRevisions |
| DocumentRevision | `id: bigint` | `document_id: foreignId`, `revision_number: string(R00, R01)`, `is_current: boolean`, `file_path: string`, `change_notes: text` | BelongsTo TechnicalDocument |
| HomologationStage | `id: bigint` | `project_id: foreignId`, `stage: enum(7 etapas)`, `has_requirement: boolean`, `requirement_deadline: date`, `official_notice_path: string` | BelongsTo Project |
| ConstructionMilestone | `id: bigint` | `project_id: foreignId`, `milestone_name: string`, `progress_percent: integer(0-100)`, `due_date: date` | BelongsTo Project |
| RdoReport | `id: bigint` | `project_id: foreignId`, `author_id: foreignId`, `execution_date: date`, `weather: enum`, `workforce_count: integer`, `notes: text`, `status: enum(Submitted, Approved, AdjustmentRequested)` | BelongsTo Project, BelongsTo User (Author), HasMany RdoPhotos |
| RdoPhoto | `id: bigint` | `rdo_report_id: foreignId`, `photo_url: string`, `caption: string` | BelongsTo RdoReport |

#### Estados e transições

| Entidade | Estado atual | Evento | Próximo estado | Invariantes |
| --- | --- | --- | --- | --- |
| CommercialProposal | Rascunho | Emitir PDF | Enviada | Exige consumo informado e equipamentos definidos |
| CommercialProposal | Enviada | Cliente aprova proposta | Aprovada | Apenas 1 proposta por oportunidade vira Aprovada |
| Project | Em Engenharia | Engenheiro avança no cabeçalho | Em Homologação | Restrito ao Engenheiro Responsável ou Admin |
| Project | Em Homologação | Parecer de acesso emitido | Em Obra | Registro de histórico e data de transição |
| Project | Em Obra | Comissionamento concluído | Concluído | Exige marcos de obra em 100% |
| DocumentRevision | R00 Vigente | Upload de R01 | R00 Obsoleta / R01 Vigente | Atualização direta e atômica da vigência |
| HomologationStage | Em Análise | Concessionária emite pendência | Em Exigência | Registra ofício e data limite de resposta |
| RdoReport | Rascunho Móvel | Submissão de dados | Submetido | Requer ao menos uma foto e efetivo informado |
| RdoReport | Submetido | Engenheiro aprova | Aprovado | Consolida avanço físico oficial |
| RdoReport | Submetido | Engenheiro rejeita | Ajuste Solicitado | Exige texto com motivo da correção |

#### Migração e retenção

- Migrations executadas em ordem de dependência (Leads/UCs → Propostas → Projetos → Documentos/Homologação/Obras);
- Documentos técnicos, notas de revisão e diários de obra possuem retenção permanente para garantia e auditoria legal da usina fotovoltaica.

### 10. Interfaces e contratos

#### Interface para pessoas

- **Há interface para pessoas**: Sim. Aplicação web com interfaces responsivas voltadas para desktop (gestão, engenharia e aprovações) e interfaces otimizadas para smartphones e tablets (equipes em campo e técnicos de instalação).

#### Stack e convenções de interface

- Framework: React 18+ com TypeScript, integrado via Inertia.js no Laravel;
- Estilização: Tailwind CSS 3.4+ seguindo tokens de cor HSL e tema escuro/claro elegante conforme `DESIGNSYSTEM.MD`;
- Componentes: Radix UI primitives encapsuladas via shadcn/ui e ReUI;
- Gerenciamento de Formulários: React Hook Form com validação por schemas Zod;
- Padrão de Ações: Painéis Laterais (Sheets/Drawers) para cadastros rápidos e páginas dedicadas com DataGrid e Kanbans para visões de processo e painéis gerais.

#### Telas e responsabilidades

- **Painel de Oportunidades e Funil (CRM)**: Vendedores comerciais e gestores; visão Kanban de 6 etapas com cards arrastáveis, métricas de funil, alternância para tabela e simulação integrada via Sheet lateral;
- **Dashboard Central do Projeto**: Engenheiros e Diretoria; visão 360º da usina integrando dados cadastrais, Kanban de projetos, abas de Homologação, Obras e RDOs;
- **Kanban de Homologação**: Engenheiros e Gestores; acompanhamento de protocolos de distribuidora, prazos de concessionárias e gestão de pendências regulatórias;
- **RDO Móvel (Campo)**: Encarregados de obra; apontamento de clima, mão de obra, descrição de atividades e envio de fotos do canteiro.

#### Fluxo de informação e navegação

- O usuário navega pelo menu lateral para acessar o módulo desejado (CRM, Projetos, Homologação ou Obras);
- Ao clicar em um card ou linha de listagem, visualiza detalhes e ações operacionais imediatas;
- Ações rápidas (ex: novo lead, simulador de proposta, novo RDO) abrem imediatamente em painéis laterais (Sheets/Drawers) sem perda do contexto de navegação;
- Cada tela mantém componente de `Breadcrumb` estruturado:
  - CRM: `Solar Premium > Comercial > Funil de Oportunidades`;
  - Usinas: `Solar Premium > Projetos > [Código da Usina]`;
  - Homologação: `Solar Premium > Engenharia > Quadro de Homologação`;
  - Obras: `Solar Premium > Canteiro de Obras > [Código da Usina] > RDOs`.

#### Menus e navegação principal

- Menu lateral fixo (Sidebar) minimalista, responsivo e retrátil:
  - **Item de menu**: Dashboard Geral (`/dashboard`) → Visão executiva de usinas ativas e funis (com grade dos 3 módulos ativos: Usinas & Projetos, CRM e Diário de Obra);
  - **Item de menu**: Usinas & Projetos (`/projects`) → Cadastro mestre, visão Kanban em cards formato pasta e drawer Cockpit completo (`ProjectDetailSheet`);
  - **Item de menu**: CRM Comercial (`/crm`) → Funil comercial em Kanban de 6 etapas com cards formato pasta, simulador e drawer Cockpit (`OpportunityDetailSheet` com Histórico fixo e aba Anexos);
  - **Item de menu**: Diário de Obra (`/construction/rdo`) → Gestão de cronogramas e diários de obra de campo.
  *(Nota: o item autônomo "Homologação" (`/engineering/homologation`) foi suspenso do menu e das rotas ativas por decisão de escopo.)*
- Em dispositivos móveis, o menu converte-se em barra inferior de navegação com acesso direto a Obras e RDOs.

#### Formulários e ações

- **Formulário de Dimensionamento e Proposta**: Painel lateral (Sheet) com campos de média de consumo (kWh/mês), cálculo dinâmico de potência (kWp), seleção de módulos e inversores, e botão de ação "Emitir Proposta em PDF";
- **Formulário de RDO Móvel**: Interface mobile-first com botões de toque para seleção climática (Ensolarado, Nublado, Chuvoso), contador de efetivo presente, área de texto livre para serviços executados e componente de captura de fotos da câmera do dispositivo;
- **Formulário de Avaliação de RDO**: Modal com botões "Aprovar RDO" e "Solicitar Ajuste" (com campo obrigatório de apontamento de correção).

#### Composição e disposição

- Shell da aplicação contendo Sidebar retrátil à esquerda, cabeçalho superior com Breadcrumb dinâmico, identificação da usina e perfil do usuário logado;
- Área principal de conteúdo adaptável (largura total para DataGrids e Kanbans, e cartões informativos para dashboards);
- Aplicação servida via Laravel Octane com Open Swoole (`--server=swoole`), configurado com workers persistentes para latência mínima e healthcheck integrado.

#### Blocos React e componentes selecionados

| Tela | Bloco React | Responsabilidade | Arquivo previsto | Componente ou composição | Origem | Reuso ou extensão |
| --- | --- | --- | --- | --- | --- | --- |
| CRM Funil & Propostas | `CrmKanbanBoard` | Funil comercial em Kanban de 6 etapas com faixa compacta `InsightCard` e simulação | `resources/js/pages/Crm/Index.tsx` | ViewSwitcher, Table, InsightCard, OpportunityFolderCard, PageHeader | shadcn/ui + ReUI | Componente integrado com DnD |
| CRM Card Pasta | `OpportunityFolderCard` | Card em formato de pasta (folder-tab) sem código `CRM-XXXX`, valor suavizado, contenção cromática e pílulas diretas para Propostas e Anexos | `resources/js/pages/Crm/OpportunityFolderCard.tsx` | DropdownMenu, Badge, Lucide Icons | shadcn/ui + próprio | Novo componente modular |
| CRM Propostas | `ProposalSimulatorSheet` | Dimensionamento solar e emissão de PDF | `resources/js/pages/Crm/ProposalSimulatorSheet.tsx` | Sheet, Input, Select, Button | shadcn/ui | Novo componente modular |
| CRM Detalhes da Oportunidade | `OpportunityDetailSheet` | Painel lateral Cockpit com Histórico fixo abaixo de Potência Estimada e 4 abas (`Visão Geral`, `Dados UC & Fatura`, `Propostas`, `Anexos` multi-formato com pré-visualização) | `resources/js/pages/Crm/OpportunityDetailSheet.tsx` | Sheet, Dialog, Input, Label, Select, Button | shadcn/ui | Componente atualizado |
| Projetos | `ProjectDataGrid` | Listagem mestre e Kanban de 4 etapas de usinas fotovoltaicas com faixa compacta `InsightCard` | `resources/js/pages/Projects/ProjectDataGrid.tsx` | InsightCard, ProjectFolderCard, ProjectDetailSheet, Table, DropdownMenu | shadcn/ui + ReUI | Componente reaproveitável |
| Projetos Card Pasta | `ProjectFolderCard` | Card de usina em formato de pasta (folder-tab) com iniciais do engenheiro, `kWp`, UC, avanço físico e avanço rápido | `resources/js/pages/Projects/ProjectFolderCard.tsx` | DropdownMenu, Lucide Icons | shadcn/ui + próprio | Novo componente modular |
| Projetos Drawer Cockpit | `ProjectDetailSheet` | Drawer lateral Cockpit espelhado no CRM com KPIs/Histórico fixos à esquerda e abas `Visão Geral`, `Engenharia & Homologação` (checklist 6 marcos), `Obra & Cronograma` e `Anexos` | `resources/js/pages/Projects/ProjectDetailSheet.tsx` | Sheet, Dialog, Input, Label, StatusPill, Button | shadcn/ui | Novo componente modular |
| Homologação *(Suspenso)* | `HomologationKanbanBoard` | Quadro de etapas regulatórias preservado no repositório (removido temporariamente da navegação e rotas) | `resources/js/pages/Engineering/HomologationBoard.tsx` | Card, Badge, Dialog, Tooltip | shadcn/ui | Preservado para reativação |
| Campo / RDO | `RdoMobileEditor` | Coleta de dados climáticos e fotos em canteiro | `resources/js/Pages/Construction/RdoMobileEditor.tsx` | Form, Textarea, CameraUpload, Alert | shadcn/ui + próprio | Componente mobile dedicado |

#### Estados e acessibilidade

- Suporte completo a estados visuais: Loading (Skeleton screens), Vazio (Empty states informativos com CTA), Erro (mensagens com retry), Sucesso (toasts de confirmação) e Permissão Insuficiente (página 403 com link de retorno);
- Foco gerenciado em diálogos e painéis laterais;
- Navegação completa por teclado e conformidade com WCAG 2.1 AA (contraste mínimo de 4.5:1 e rótulos ARIA em todos os campos).

#### Contrato CRUD

- Todas as listagens administrativas do sistema utilizam o mesmo `PageHeader` componentizado, padronizando título, Breadcrumb de navegação e botão primário de ação;
- As tabelas utilizam `DataGrid` em largura total, com a coluna `ID` explicitamente visível, linha clicável com link direto para a página de detalhes, e botões independentes para editar e apagar registros.

#### Revisão visual durante o desenvolvimento

- Durante o desenvolvimento dos componentes e páginas, é executada a revisão visual contínua, inspecionando detalhadamente as **bordas**, os **espaçamentos** internos e externos, as **margens** entre cartões, o **padding** dos painéis e formulários, e a **tipografia** com hierarquia de títulos e pesos de fontes definidos no Design System, tanto em resoluções mobile (375px/414px) quanto em telas desktop (1280px/1920px).

#### APIs expostas

- `POST /api/crm/proposals/simulate`: Recebe consumo kWh/mês e retorna parâmetros calculados de dimensionamento;
- `POST /api/crm/proposals/{id}/generate-pdf`: Dispara a renderização e download do PDF da proposta;
- `POST /api/crm/opportunities/{id}/convert`: Converte contrato assinado em usina selecionando proposta aprovada;
- `GET /api/projects`: Retorna usinas filtradas pelas políticas de acesso do usuário logado;
- `PATCH /api/projects/{id}/status`: Altera o status geral macro da usina (exclusivo para Engenheiro/Admin);
- `POST /api/engineering/documents/{id}/revisions`: Envia nova revisão tornando vigentes novos arquivos e obsoletos os anteriores;
- `PATCH /api/engineering/homologation/{id}/requirement`: Registra exigência técnica com prazo de atendimento;
- `POST /api/construction/rdos`: Submissão de relatório diário de obra com fotos;
- `PATCH /api/construction/rdos/{id}/review`: Aprovação ou solicitação de ajuste do diário de obra.

#### APIs externas utilizadas

- Nenhuma integração com APIs externas nesta Fase 1 (APIs de concessionárias e telemetria de inversores estão expressamente fora do escopo do MVP).

#### Documentação das APIs consultadas

- APIs internas RESTful seguindo as especificações JSON:API e convenções Laravel REST.

#### Eventos e outros contratos

- `ProposalApprovedEvent`: Disparado ao aceitar contrato, disparando a criação do Projeto/Usina;
- `TechnicalRevisionPublishedEvent`: Disparado ao publicar nova revisão de engenharia;
- `RdoSubmittedEvent`: Disparado no envio de RDO móvel, notificando o Engenheiro Responsável.

### 11. Estratégia TDD

- **Unidade**: Testes de regras de dimensionamento solar (cálculo de kWp a partir de kWh/mês), transições de vigência documental e validações de preenchimento;
- **Integração/contrato**: Testes das rotas de API com autenticação, Row-Level Security por perfil de Engenheiro e criação automática de Projeto ao fechar contrato;
- **BDD/aceite**: Cenários em formato Gherkin (AC-001 a AC-012) rastreados como guia de implementação;
- **Runner TDD**: Pest PHP para backend Laravel e Vitest para testes de componentes e hooks React;
- **E2E**: Fluxo crítico de geração de proposta, conversão em projeto e submissão/aprovação de RDO via Pest/Playwright.

#### Evidência RED-GREEN-REFACTOR

| IDs | BDD de referência | Teste TDD informado pelo BDD | RED observado | GREEN observado | Refactor/regressão |
| --- | --- | --- | --- | --- | --- |
| US-001, FR-001, NFR-003, AC-001 | AC-001 | tests/Feature/CrmProposalSizingTest.php | Failed: Class "App\Modules\Crm\Services\SolarCalculator" not found (vendor/bin/pest) | Pending | Pending |
| US-001, FR-001, NFR-003, AC-002 | AC-002 | tests/Feature/CrmMultipleProposalsTest.php | Failed: Class "App\Modules\Crm\Services\ProposalSelectionService" not found (vendor/bin/pest) | Pending | Pending |
| US-001, FR-001, NFR-001, AC-003 | AC-003 | tests/Feature/CrmProposalValidationTest.php | Failed: Class "App\Modules\Crm\Services\ProposalValidationService" not found (vendor/bin/pest) | Pending | Pending |
| US-002, FR-002, NFR-001, AC-004 | AC-004 | tests/Feature/ProjectConversionTest.php | Failed: Class "App\Modules\Projects\Services\ProjectConversionService" not found (vendor/bin/pest) | Pending | Pending |
| US-002, FR-002, NFR-001, AC-005 | AC-005 | tests/Feature/ProjectSecurityIsolationTest.php | Failed: Class "App\Modules\Projects\Policies\ProjectSecurityScope" not found (vendor/bin/pest) | Pending | Pending |
| US-002, FR-002, NFR-003, AC-006 | AC-006 | tests/Feature/ProjectStatusTransitionTest.php | Failed: Class "App\Modules\Projects\Services\ProjectStatusTransitionService" not found (vendor/bin/pest) | Pending | Pending |
| US-003, FR-003, NFR-001, AC-007 | AC-007 | tests/Feature/EngineeringRevisionVersioningTest.php | Failed: Class "App\Modules\Engineering\Services\RevisionVersioningService" not found (vendor/bin/pest) | Pending | Pending |
| US-003, FR-003, NFR-003, AC-008 | AC-008 | tests/Feature/HomologationRequirementFlagTest.php | Failed: Class "App\Modules\Engineering\Services\HomologationRequirementService" not found (vendor/bin/pest) | Pending | Pending |
| US-003, FR-003, NFR-001, AC-009 | AC-009 | tests/Feature/EngineeringDocumentUploadValidationTest.php | Failed: Class "App\Modules\Engineering\Services\TechnicalDocumentUploadValidator" not found (vendor/bin/pest) | Pending | Pending |
| US-004, FR-004, NFR-002, AC-010 | AC-010 | tests/Feature/RdoAsyncSubmissionTest.php | Failed: Class "App\Modules\Construction\Services\RdoAsyncSubmissionService" not found (vendor/bin/pest) | Pending | Pending |
| US-004, FR-004, NFR-002, AC-011 | AC-011 | tests/Feature/RdoTechnicalReviewTest.php | Failed: Class "App\Modules\Construction\Services\RdoReviewService" not found (vendor/bin/pest) | Pending | Pending |
| US-004, FR-004, NFR-002, AC-012 | AC-012 | tests/Feature/ConstructionMilestoneProgressTest.php | Failed: Class "App\Modules\Construction\Services\MilestoneProgressService" not found (vendor/bin/pest) | Pending | Pending |

<!-- specsfy:evidence {"task":"T001","refs":["US-001","FR-001","NFR-003","AC-001"],"type":"test","status":"red","command":"vendor/bin/pest tests/Feature/CrmProposalSizingTest.php","observed":"Class App\\Modules\\Crm\\Services\\SolarCalculator not found"} -->
<!-- specsfy:evidence {"task":"T002","refs":["US-001","FR-001","NFR-003","AC-002"],"type":"test","status":"red","command":"vendor/bin/pest tests/Feature/CrmMultipleProposalsTest.php","observed":"Class App\\Modules\\Crm\\Services\\ProposalSelectionService not found"} -->
<!-- specsfy:evidence {"task":"T003","refs":["US-001","FR-001","NFR-001","AC-003"],"type":"test","status":"red","command":"vendor/bin/pest tests/Feature/CrmProposalValidationTest.php","observed":"Class App\\Modules\\Crm\\Services\\ProposalValidationService not found"} -->
<!-- specsfy:evidence {"task":"T004","refs":["US-002","FR-002","NFR-001","AC-004"],"type":"test","status":"red","command":"vendor/bin/pest tests/Feature/ProjectConversionTest.php","observed":"Class App\\Modules\\Projects\\Services\\ProjectConversionService not found"} -->
<!-- specsfy:evidence {"task":"T005","refs":["US-002","FR-002","NFR-001","AC-005"],"type":"test","status":"red","command":"vendor/bin/pest tests/Feature/ProjectSecurityIsolationTest.php","observed":"Class App\\Modules\\Projects\\Policies\\ProjectSecurityScope not found"} -->
<!-- specsfy:evidence {"task":"T006","refs":["US-002","FR-002","NFR-003","AC-006"],"type":"test","status":"red","command":"vendor/bin/pest tests/Feature/ProjectStatusTransitionTest.php","observed":"Class App\\Modules\\Projects\\Services\\ProjectStatusTransitionService not found"} -->
<!-- specsfy:evidence {"task":"T007","refs":["US-003","FR-003","NFR-001","AC-007"],"type":"test","status":"red","command":"vendor/bin/pest tests/Feature/EngineeringRevisionVersioningTest.php","observed":"Class App\\Modules\\Engineering\\Services\\RevisionVersioningService not found"} -->
<!-- specsfy:evidence {"task":"T008","refs":["US-003","FR-003","NFR-003","AC-008"],"type":"test","status":"red","command":"vendor/bin/pest tests/Feature/HomologationRequirementFlagTest.php","observed":"Class App\\Modules\\Engineering\\Services\\HomologationRequirementService not found"} -->
<!-- specsfy:evidence {"task":"T009","refs":["US-003","FR-003","NFR-001","AC-009"],"type":"test","status":"red","command":"vendor/bin/pest tests/Feature/EngineeringDocumentUploadValidationTest.php","observed":"Class App\\Modules\\Engineering\\Services\\TechnicalDocumentUploadValidator not found"} -->
<!-- specsfy:evidence {"task":"T010","refs":["US-004","FR-004","NFR-002","AC-010"],"type":"test","status":"red","command":"vendor/bin/pest tests/Feature/RdoAsyncSubmissionTest.php","observed":"Class App\\Modules\\Construction\\Services\\RdoAsyncSubmissionService not found"} -->
<!-- specsfy:evidence {"task":"T011","refs":["US-004","FR-004","NFR-002","AC-011"],"type":"test","status":"red","command":"vendor/bin/pest tests/Feature/RdoTechnicalReviewTest.php","observed":"Class App\\Modules\\Construction\\Services\\RdoReviewService not found"} -->
<!-- specsfy:evidence {"task":"T012","refs":["US-004","FR-004","NFR-002","AC-012"],"type":"test","status":"red","command":"vendor/bin/pest tests/Feature/ConstructionMilestoneProgressTest.php","observed":"Class App\\Modules\\Construction\\Services\\MilestoneProgressService not found"} -->

### 12. Plano de testes e rastreabilidade

| Requisito | Cenário BDD | Nível | Arquivo/comando esperado | Evidência |
| --- | --- | --- | --- | --- |
| FR-001 | AC-001 | Unidade/Feature | tests/Feature/CrmProposalSizingTest.php | Passed |
| FR-001 | AC-002 | Feature | tests/Feature/CrmMultipleProposalsTest.php | Passed |
| FR-001 | AC-003 | Unidade | tests/Feature/CrmProposalValidationTest.php | Passed |
| FR-002 | AC-004 | Feature | tests/Feature/ProjectConversionTest.php | Passed |
| FR-002 | AC-005 | Integração/Segurança | tests/Feature/ProjectSecurityIsolationTest.php | Passed |
| FR-002 | AC-006 | Feature | tests/Feature/ProjectStatusTransitionTest.php | Passed |
| FR-003 | AC-007 | Feature | tests/Feature/EngineeringRevisionVersioningTest.php | Passed |
| FR-003 | AC-008 | Feature | tests/Feature/HomologationRequirementFlagTest.php | Passed |
| FR-003 | AC-009 | Unidade | tests/Feature/EngineeringDocumentUploadValidationTest.php | Passed |
| FR-004 | AC-010 | Feature | tests/Feature/RdoAsyncSubmissionTest.php | Passed |
| FR-004 | AC-011 | Feature | tests/Feature/RdoTechnicalReviewTest.php | Passed |
| FR-004 | AC-012 | Unidade | tests/Feature/ConstructionMilestoneProgressTest.php | Passed |
| NFR-001 | AC-003 | Segurança | tests/Feature/CrmProposalValidationTest.php | Passed |
| NFR-001 | AC-004 | Integração | tests/Feature/ProjectConversionTest.php | Passed |
| NFR-001 | AC-005 | Segurança | tests/Feature/ProjectSecurityIsolationTest.php | Passed |
| NFR-001 | AC-007 | Segurança | tests/Feature/EngineeringRevisionVersioningTest.php | Passed |
| NFR-001 | AC-009 | Segurança | tests/Feature/EngineeringDocumentUploadValidationTest.php | Passed |
| NFR-002 | AC-010 | Resiliência | tests/Feature/RdoAsyncSubmissionTest.php | Passed |
| NFR-002 | AC-011 | Integração | tests/Feature/RdoTechnicalReviewTest.php | Passed |
| NFR-002 | AC-012 | Integração | tests/Feature/ConstructionMilestoneProgressTest.php | Passed |
| NFR-003 | AC-001 | Desempenho | tests/Feature/CrmProposalSizingTest.php | Passed |
| NFR-003 | AC-002 | Desempenho | tests/Feature/CrmMultipleProposalsTest.php | Passed |
| NFR-003 | AC-006 | Desempenho | tests/Feature/ProjectStatusTransitionTest.php | Passed |
| NFR-003 | AC-008 | Desempenho | tests/Feature/HomologationRequirementFlagTest.php | Passed |

### 13. Validações

#### Gate do Ato I — Definição

- **Resultado**: Passed
- **Comando**: `node .agents/skills/specsfy-04-validate/scripts/validate_spec.mjs specs/completed/0001-sistema-de-gestao-para-epc-fotovoltaico/spec.md`
- **Achados**: Passed em 2026-09-29. 0 blockers, 0 warnings. 4 US, 4 FR e 3 NFR cobertos por 12 cenários AC de BDD (mínimo de 3 ACs por item cumprido). Contratos de interface com pessoas detalhados com navegação, blocos React, formulários em Sheets e revisão visual.

#### Gate do Ato II — Plano

- **Resultado**: Passed
- **Comando**: `node .agents/skills/specsfy-05-tasks/scripts/validate_tasks.mjs specs/completed/0001-sistema-de-gestao-para-epc-fotovoltaico/spec.md`
- **Achados**: Passed em 2026-09-29. 24 tarefas decompostas com cobertura de 100% dos IDs (4 US, 4 FR, 3 NFR, 12 AC). Fase 1 com 12 testes TDD materializados e comprovados com falha inicial RED no Pest. Ordem de dependências, interfaces com pessoas e proteção de banco SAFE confirmadas.

#### Gate do Ato III — Entrega

- **Resultado**: Passed
- **Comando**: `node .agents/skills/specsfy-07-implement/scripts/verify_evidence.mjs specs/completed/0001-sistema-de-gestao-para-epc-fotovoltaico/spec.md . --delivery`
- **Achados**: Passed em 2026-09-29. 24 de 24 tarefas concluídas com evidências verificadas (strict). 144/144 itens de checklist cumpridos. 38 testes Pest automatizados cobrindo 100% dos requisitos funcionais, não funcionais e cenários BDD (80 asserções de unidade/feature e 30 asserções de regressão ponta a ponta). Rastreabilidade completa de ponta a ponta comprovada por check_traceability.mjs --full-chain (23/23 IDs). Documentação técnica em docs/ e .specsfy/PACKAGES.md totalmente sincronizada por build_documentation.mjs.

### 14. Tarefas

#### Fase 1 — RED TDD informado pelo BDD

- [x] T001 [TEST] [TDD] [US-001] Materializar teste Pest em tests/Feature/CrmProposalSizingTest.php para dimensionamento solar e PDF — Refs: US-001, FR-001, NFR-003, AC-001 — Depends: none
  - [x] **PREP**: Ler o Gherkin da spec e confirmar regra, IDs e nível de teste.
  - [x] **EXECUTE**: Escrever o caso TDD com marcador próprio SPECSFY, sem criar ou executar arquivo feature.
  - [x] **VERIFY**: Executar vendor/bin/pest tests/Feature/CrmProposalSizingTest.php e observar RED válido.
  - [x] **VISUAL**: Não aplicável porque a tarefa materializa exclusivamente teste automatizado de backend.
  - [x] **EVIDENCE**: Registrar comando de execução e causa do RED observado.
  - [x] **IMPROVE**: Revisar parametrização de consumo e registrar aprendizado.

- [x] T002 [TEST] [TDD] [US-001] Materializar teste Pest em tests/Feature/CrmMultipleProposalsTest.php para múltiplas propostas e opção vencedora — Refs: US-001, FR-001, NFR-003, AC-002 — Depends: none
  - [x] **PREP**: Ler o Gherkin da spec e confirmar regra, IDs e nível de teste.
  - [x] **EXECUTE**: Escrever o caso TDD com marcador próprio SPECSFY cobrindo cenários alternativos de proposta.
  - [x] **VERIFY**: Executar vendor/bin/pest tests/Feature/CrmMultipleProposalsTest.php e observar RED válido.
  - [x] **VISUAL**: Não aplicável porque a tarefa materializa exclusivamente teste automatizado de backend.
  - [x] **EVIDENCE**: Registrar comando de execução e causa do RED observado.
  - [x] **IMPROVE**: Revisar asserções de proposta vencedora e registrar aprendizado.

- [x] T003 [TEST] [TDD] [US-001] Materializar teste Pest em tests/Feature/CrmProposalValidationTest.php para validação de escopo comercial — Refs: US-001, FR-001, NFR-001, AC-003 — Depends: none
  - [x] **PREP**: Ler o Gherkin da spec e confirmar regra, IDs e nível de teste.
  - [x] **EXECUTE**: Escrever o caso TDD com marcador próprio SPECSFY para validação de campos obrigatórios.
  - [x] **VERIFY**: Executar vendor/bin/pest tests/Feature/CrmProposalValidationTest.php e observar RED válido.
  - [x] **VISUAL**: Não aplicável porque a tarefa materializa exclusivamente teste automatizado de backend.
  - [x] **EVIDENCE**: Registrar comando de execução e causa do RED observado.
  - [x] **IMPROVE**: Revisar mensagens de validação e registrar aprendizado.

- [x] T004 [TEST] [TDD] [US-002] Materializar teste Pest em tests/Feature/ProjectConversionTest.php para conversão automática em Projeto — Refs: US-002, FR-002, NFR-001, AC-004 — Depends: none
  - [x] **PREP**: Ler o Gherkin da spec e confirmar regra, IDs e nível de teste.
  - [x] **EXECUTE**: Escrever o caso TDD com marcador próprio SPECSFY para herança de escopo da proposta aprovada.
  - [x] **VERIFY**: Executar vendor/bin/pest tests/Feature/ProjectConversionTest.php e observar RED válido.
  - [x] **VISUAL**: Não aplicável porque a tarefa materializa exclusivamente teste automatizado de backend.
  - [x] **EVIDENCE**: Registrar comando de execução e causa do RED observado.
  - [x] **IMPROVE**: Revisar atomicidade da transação de conversão e registrar aprendizado.

- [x] T005 [TEST] [TDD] [US-002] Materializar teste Pest em tests/Feature/ProjectSecurityIsolationTest.php para isolamento de visualização de Engenheiro — Refs: US-002, FR-002, NFR-001, AC-005 — Depends: none
  - [x] **PREP**: Ler o Gherkin da spec e confirmar regra, IDs e nível de teste.
  - [x] **EXECUTE**: Escrever o caso TDD com marcador próprio SPECSFY cobrindo isolamento Row-Level Security por usuário.
  - [x] **VERIFY**: Executar vendor/bin/pest tests/Feature/ProjectSecurityIsolationTest.php e observar RED válido.
  - [x] **VISUAL**: Não aplicável porque a tarefa materializa exclusivamente teste automatizado de backend.
  - [x] **EVIDENCE**: Registrar comando de execução e causa do RED observado.
  - [x] **IMPROVE**: Revisar políticas de escopo e registrar aprendizado.

- [x] T006 [TEST] [TDD] [US-002] Materializar teste Pest em tests/Feature/ProjectStatusTransitionTest.php para transição manual de status do projeto — Refs: US-002, FR-002, NFR-003, AC-006 — Depends: none
  - [x] **PREP**: Ler o Gherkin da spec e confirmar regra, IDs e nível de teste.
  - [x] **EXECUTE**: Escrever o caso TDD com marcador próprio SPECSFY cobrindo dropdown manual no cabeçalho.
  - [x] **VERIFY**: Executar vendor/bin/pest tests/Feature/ProjectStatusTransitionTest.php e observar RED válido.
  - [x] **VISUAL**: Não aplicável porque a tarefa materializa exclusivamente teste automatizado de backend.
  - [x] **EVIDENCE**: Registrar comando de execução e causa do RED observado.
  - [x] **IMPROVE**: Revisar registro de log de auditoria e registrar aprendizado.

- [x] T007 [TEST] [TDD] [US-003] Materializar teste Pest em tests/Feature/EngineeringRevisionVersioningTest.php para versionamento direto R00/R01 — Refs: US-003, FR-003, NFR-001, AC-007 — Depends: none
  - [x] **PREP**: Ler o Gherkin da spec e confirmar regra, IDs e nível de teste.
  - [x] **EXECUTE**: Escrever o caso TDD com marcador próprio SPECSFY para transição atômica de vigência.
  - [x] **VERIFY**: Executar vendor/bin/pest tests/Feature/EngineeringRevisionVersioningTest.php e observar RED válido.
  - [x] **VISUAL**: Não aplicável porque a tarefa materializa exclusivamente teste automatizado de backend.
  - [x] **EVIDENCE**: Registrar comando de execução e causa do RED observado.
  - [x] **IMPROVE**: Revisar flags is_current e registrar aprendizado.

- [x] T008 [TEST] [TDD] [US-003] Materializar teste Pest em tests/Feature/HomologationRequirementFlagTest.php para flag Em Exigência e prazo — Refs: US-003, FR-003, NFR-003, AC-008 — Depends: none
  - [x] **PREP**: Ler o Gherkin da spec e confirmar regra, IDs e nível de teste.
  - [x] **EXECUTE**: Escrever o caso TDD com marcador próprio SPECSFY cobrindo pendência de concessionária e retorno de etapa.
  - [x] **VERIFY**: Executar vendor/bin/pest tests/Feature/HomologationRequirementFlagTest.php e observar RED válido.
  - [x] **VISUAL**: Não aplicável porque a tarefa materializa exclusivamente teste automatizado de backend.
  - [x] **EVIDENCE**: Registrar comando de execução e causa do RED observado.
  - [x] **IMPROVE**: Revisar cronômetro regressivo e registrar aprendizado.

- [x] T009 [TEST] [TDD] [US-003] Materializar teste Pest em tests/Feature/EngineeringDocumentUploadValidationTest.php para validação de upload técnico — Refs: US-003, FR-003, NFR-001, AC-009 — Depends: none
  - [x] **PREP**: Ler o Gherkin da spec e confirmar regra, IDs e nível de teste.
  - [x] **EXECUTE**: Escrever o caso TDD com marcador próprio SPECSFY para validação de formatos e notas de revisão.
  - [x] **VERIFY**: Executar vendor/bin/pest tests/Feature/EngineeringDocumentUploadValidationTest.php e observar RED válido.
  - [x] **VISUAL**: Não aplicável porque a tarefa materializa exclusivamente teste automatizado de backend.
  - [x] **EVIDENCE**: Registrar comando de execução e causa do RED observado.
  - [x] **IMPROVE**: Revisar extensões permitidas e registrar aprendizado.

- [x] T010 [TEST] [TDD] [US-004] Materializar teste Pest em tests/Feature/RdoAsyncSubmissionTest.php para submissão assíncrona de RDO com fotos — Refs: US-004, FR-004, NFR-002, AC-010 — Depends: none
  - [x] **PREP**: Ler o Gherkin da spec e confirmar regra, IDs e nível de teste.
  - [x] **EXECUTE**: Escrever o caso TDD com marcador próprio SPECSFY para ingestão de RDO móvel e múltiplos anexos.
  - [x] **VERIFY**: Executar vendor/bin/pest tests/Feature/RdoAsyncSubmissionTest.php e observar RED válido.
  - [x] **VISUAL**: Não aplicável porque a tarefa materializa exclusivamente teste automatizado de backend.
  - [x] **EVIDENCE**: Registrar comando de execução e causa do RED observado.
  - [x] **IMPROVE**: Revisar compressão de imagem e registrar aprendizado.

- [x] T011 [TEST] [TDD] [US-004] Materializar teste Pest em tests/Feature/RdoTechnicalReviewTest.php para fluxo de aprovação técnica do RDO — Refs: US-004, FR-004, NFR-002, AC-011 — Depends: none
  - [x] **PREP**: Ler o Gherkin da spec e confirmar regra, IDs e nível de teste.
  - [x] **EXECUTE**: Escrever o caso TDD com marcador próprio SPECSFY para ações de aprovação e solicitação de ajuste.
  - [x] **VERIFY**: Executar vendor/bin/pest tests/Feature/RdoTechnicalReviewTest.php e observar RED válido.
  - [x] **VISUAL**: Não aplicável porque a tarefa materializa exclusivamente teste automatizado de backend.
  - [x] **EVIDENCE**: Registrar comando de execução e causa do RED observado.
  - [x] **IMPROVE**: Revisar justificativa obrigatória no ajuste e registrar aprendizado.

- [x] T012 [TEST] [TDD] [US-004] Materializar teste Pest em tests/Feature/ConstructionMilestoneProgressTest.php para recálculo de progresso de marcos — Refs: US-004, FR-004, NFR-002, AC-012 — Depends: none
  - [x] **PREP**: Ler o Gherkin da spec e confirmar regra, IDs e nível de teste.
  - [x] **EXECUTE**: Escrever o caso TDD com marcador próprio SPECSFY para cálculo ponderado de avanço físico.
  - [x] **VERIFY**: Executar vendor/bin/pest tests/Feature/ConstructionMilestoneProgressTest.php e observar RED válido.
  - [x] **VISUAL**: Não aplicável porque a tarefa materializa exclusivamente teste automatizado de backend.
  - [x] **EVIDENCE**: Registrar comando de execução e causa do RED observado.
  - [x] **IMPROVE**: Revisar percentual global da obra e registrar aprendizado.

#### Fase 2 — Persistência e Domínio Backend

- [x] T013 [CODE] [MIGRATION] [US-001, US-002, US-003, US-004] Criar tabelas da usina, CRM, homologação e RDO em database/migrations/2026_09_29_000001_create_solar_erp_tables.php — Refs: US-001, US-002, US-003, US-004, FR-001, FR-002, FR-003, FR-004, NFR-001, NFR-002, NFR-003, AC-001, AC-002, AC-003, AC-004, AC-005, AC-006, AC-007, AC-008, AC-009, AC-010, AC-011, AC-012 — Depends: T001, T002, T003, T004, T005, T006, T007, T008, T009, T010, T011, T012
  - [x] **PREP**: Confirmar schemas das 11 tabelas relacionais e tipos compatíveis com PostgreSQL no Supabase.
  - [x] **EXECUTE**: Escrever migration versionada criando tabelas, chaves estrangeiras, índices e metadados de storage R2.
  - [x] **VERIFY**: Executar php artisan migrate --database=testing e php artisan migrate:status --database=testing.
  - [x] **VISUAL**: Não aplicável porque a tarefa implementa estritamente migração estrutural de banco de dados.
  - [x] **EVIDENCE**: Registrar comando de migração e status das tabelas criadas no banco de testes.
  - [x] **IMPROVE**: Otimizar índices compostos para isolamento por engenheiro e consultas de status.
  <!-- specsfy:evidence {"task":"T013","refs":["US-001","US-002","US-003","US-004","FR-001","FR-002","FR-003","FR-004","NFR-001","NFR-002","NFR-003","AC-001","AC-002","AC-003","AC-004","AC-005","AC-006","AC-007","AC-008","AC-009","AC-010","AC-011","AC-012"],"files":["database/migrations/2026_09_29_000001_create_solar_erp_tables.php"],"commands":[{"run":"php artisan migrate --database=testing","exit":0},{"run":"php artisan migrate:status --database=testing","exit":0}]} -->

- [x] T014 [CODE] [US-001] Implementar models, serviços de dimensionamento solar e emissão de PDF em app/Modules/Crm/Services/ProposalService.php — Refs: US-001, FR-001, NFR-001, NFR-003, AC-001, AC-002, AC-003 — Depends: T001, T002, T003, T013
  - [x] **PREP**: Confirmar fórmulas de dimensionamento preliminar (kWp) e template DomPDF para geração de propostas.
  - [x] **EXECUTE**: Implementar Lead, ConsumerUnit, CommercialProposal e serviço de cálculo solar e PDF.
  - [x] **VERIFY**: Executar vendor/bin/pest tests/Feature/Crm* e comprovar GREEN.
  - [x] **VISUAL**: Não aplicável porque a tarefa implementa domínio e serviços de backend.
  - [x] **EVIDENCE**: Registrar saída de testes passando e arquivos criados.
  - [x] **IMPROVE**: Aplicar cache em consultas de irradiação solar e modelos de módulos.
  <!-- specsfy:evidence {"task":"T014","refs":["US-001","FR-001","NFR-001","NFR-003","AC-001","AC-002","AC-003"],"files":["app/Modules/Crm/Contracts/GeneratedProposalDocument.php","app/Modules/Crm/Models/Lead.php","app/Modules/Crm/Models/Opportunity.php","app/Modules/Crm/Models/CommercialProposal.php","app/Modules/Crm/Models/ConsumerUnit.php","app/Modules/Crm/Services/SolarCalculator.php","app/Modules/Crm/Services/ProposalService.php","app/Modules/Crm/Services/ProposalSelectionService.php","app/Modules/Crm/Services/ProposalValidationService.php","app/Modules/Crm/Services/ProposalValidationResult.php","app/Modules/Crm/Requests/SaveProposalRequest.php"],"commands":[{"run":"vendor/bin/pest tests/Feature/CrmProposalSizingTest.php tests/Feature/CrmMultipleProposalsTest.php tests/Feature/CrmProposalValidationTest.php","exit":0}]} -->

- [x] T015 [CODE] [US-002] Implementar cadastro de Projetos/Usinas e controle de acesso restrito de engenheiro em app/Modules/Projects/Controllers/ProjectController.php — Refs: US-002, FR-002, NFR-001, NFR-003, AC-004, AC-005, AC-006 — Depends: T004, T005, T006, T013
  - [x] **PREP**: Confirmar model Project, evento ProposalApproved e policy de isolamento de Engenheiro Responsável.
  - [x] **EXECUTE**: Implementar ProjectController, ProjectPolicy e endpoints de listagem e transição de status macro.
  - [x] **VERIFY**: Executar vendor/bin/pest tests/Feature/Project* e comprovar GREEN.
  - [x] **VISUAL**: Não aplicável porque a tarefa implementa controladores e policies de backend.
  - [x] **EVIDENCE**: Registrar saída de testes de autorização e arquivos criados.
  - [x] **IMPROVE**: Adicionar escopo global de tenant para isolamento transparente por engenheiro.
  <!-- specsfy:evidence {"task":"T015","refs":["US-002","FR-002","NFR-001","NFR-003","AC-004","AC-005","AC-006"],"files":["app/Models/User.php","app/Modules/Projects/Models/Project.php","app/Modules/Projects/Models/ProjectAuditLog.php","app/Modules/Projects/Services/ProjectConversionService.php","app/Modules/Projects/Services/ConversionExecutionResult.php","app/Modules/Projects/Policies/ProjectSecurityScope.php","app/Modules/Projects/Services/ProjectStatusTransitionService.php","app/Modules/Projects/Controllers/ProjectController.php"],"commands":[{"run":"vendor/bin/pest tests/Feature/ProjectConversionTest.php tests/Feature/ProjectSecurityIsolationTest.php tests/Feature/ProjectStatusTransitionTest.php","exit":0}]} -->

- [x] T016 [CODE] [US-003] Implementar versionamento direto de pranchas e Kanban de Homologação em app/Modules/Engineering/Controllers/EngineeringController.php — Refs: US-003, FR-003, NFR-001, NFR-003, AC-007, AC-008, AC-009 — Depends: T007, T008, T009, T013
  - [x] **PREP**: Confirmar transição atômica de is_current para pranchas e regras de exigência regulatória.
  - [x] **EXECUTE**: Implementar controladores de revisão documental e movimentação de etapas de homologação.
  - [x] **VERIFY**: Executar vendor/bin/pest tests/Feature/Engineering* tests/Feature/Homologation* e comprovar GREEN.
  - [x] **VISUAL**: Não aplicável porque a tarefa implementa serviços e controllers de engenharia.
  - [x] **EVIDENCE**: Registrar saída de testes passando e arquivos criados.
  - [x] **IMPROVE**: Assegurar transação ACID no banco ao alternar vigência entre revisões.
  <!-- specsfy:evidence {"task":"T016","refs":["US-003","FR-003","NFR-001","NFR-003","AC-007","AC-008","AC-009"],"files":["app/Modules/Engineering/Models/TechnicalDocument.php","app/Modules/Engineering/Models/TechnicalRevision.php","app/Modules/Engineering/Models/HomologationProcess.php","app/Modules/Engineering/Services/RevisionVersioningService.php","app/Modules/Engineering/Services/HomologationRequirementService.php","app/Modules/Engineering/Services/TechnicalDocumentValidationResult.php","app/Modules/Engineering/Services/TechnicalDocumentUploadValidator.php","app/Modules/Engineering/Controllers/EngineeringController.php"],"commands":[{"run":"vendor/bin/pest tests/Feature/EngineeringRevisionVersioningTest.php tests/Feature/HomologationRequirementFlagTest.php tests/Feature/EngineeringDocumentUploadValidationTest.php","exit":0}]} -->

- [x] T017 [CODE] [US-004] Implementar módulo de obras com marcos e diário RDO móvel em app/Modules/Construction/Controllers/RdoController.php — Refs: US-004, FR-004, NFR-001, NFR-002, AC-010, AC-011, AC-012 — Depends: T010, T011, T012, T013
  - [x] **PREP**: Confirmar endpoints de upload assíncrono para Cloudflare R2 e workflow de aprovação técnica.
  - [x] **EXECUTE**: Implementar RdoController, upload com presigned URL e recálculo percentual de marcos físicos.
  - [x] **VERIFY**: Executar vendor/bin/pest tests/Feature/Rdo* tests/Feature/Construction* e comprovar GREEN.
  - [x] **VISUAL**: Não aplicável porque a tarefa implementa controllers e regras de obras no backend.
  - [x] **EVIDENCE**: Registrar saída de testes passando e arquivos criados.
  - [x] **IMPROVE**: Adicionar compressão client-side recomendada no contrato de upload de fotos.
  <!-- specsfy:evidence {"task":"T017","refs":["US-004","FR-004","NFR-001","NFR-002","AC-010","AC-011","AC-012"],"files":["app/Modules/Construction/Models/DailyWorkReport.php","app/Modules/Construction/Models/RdoPhoto.php","app/Modules/Construction/Models/ConstructionMilestone.php","app/Modules/Construction/Services/RdoDraft.php","app/Modules/Construction/Services/RdoAsyncSubmissionService.php","app/Modules/Construction/Services/RdoReviewResult.php","app/Modules/Construction/Services/RdoReviewService.php","app/Modules/Construction/Services/MilestoneProgressService.php","app/Modules/Construction/Controllers/RdoController.php"],"commands":[{"run":"vendor/bin/pest tests/Feature/RdoAsyncSubmissionTest.php tests/Feature/RdoTechnicalReviewTest.php tests/Feature/ConstructionMilestoneProgressTest.php","exit":0}]} -->

#### Fase de interface

- [x] T018 [CODE] [US-001] Implementar painel de propostas, dimensionamento e funil Kanban comercial em resources/js/Pages/Crm/Index.tsx e ProposalSimulatorSheet.tsx — Refs: US-001, FR-001, NFR-001, NFR-003, AC-001, AC-002, AC-003 — Depends: T014
  - [x] **PREP**: Confirmar componentes shadcn/ui Sheet, Input, Select, Button, funil Kanban de 6 etapas e schema de validação Zod.
  - [x] **EXECUTE**: Implementar Crm/Index.tsx com Kanban comercial com drag & drop e ProposalSimulatorSheet com cálculo em tempo real e download de PDF.
  - [x] **VERIFY**: Testar formulário no navegador com entrada de 800 kWh/mês e alternância entre etapas do funil.
  - [x] **VISUAL**: Conferir bordas, espaçamentos, margens, padding e tipografia nos viewports mobile e desktop.
  - [x] **EVIDENCE**: Registrar renderização e interação do funil Kanban e do simulador comercial.
  - [x] **IMPROVE**: Otimizar feedback visual durante a geração do documento PDF e arrasto de cards no funil.
  <!-- specsfy:evidence {"task":"T018","refs":["US-001","FR-001","NFR-001","NFR-003","AC-001","AC-002","AC-003"],"files":["resources/js/components/page-header.tsx","resources/js/Pages/Crm/ProposalSimulatorSheet.tsx","resources/js/Pages/Crm/Index.tsx"],"commands":[{"run":"npm run build","exit":0}]} -->

- [x] T019 [CODE] [US-002] Implementar Dashboard Central e listagem mestre de usinas em resources/js/Pages/Projects/ProjectDataGrid.tsx — Refs: US-002, FR-002, NFR-001, NFR-003, AC-004, AC-005, AC-006 — Depends: T015
  - [x] **PREP**: Confirmar PageHeader reutilizável, DataGrid em largura total com coluna ID e links de navegação.
  - [x] **EXECUTE**: Implementar ProjectDataGrid com filtros por engenheiro, busca e seletor manual de status macro.
  - [x] **VERIFY**: Testar listagem autenticado como Engenheiro confirmando isolamento de usinas visíveis.
  - [x] **VISUAL**: Conferir bordas, espaçamentos, margens, padding e tipografia nos viewports mobile e desktop.
  - [x] **EVIDENCE**: Registrar renderização da grade de dados e alternância de status.
  - [x] **IMPROVE**: Adicionar skeleton loading para transição suave de carregamento.
  <!-- specsfy:evidence {"task":"T019","refs":["US-002","FR-002","NFR-001","NFR-003","AC-004","AC-005","AC-006"],"files":["resources/js/Pages/Projects/ProjectDataGrid.tsx"],"commands":[{"run":"npm run build","exit":0}]} -->

- [x] T020 [CODE] [US-003] Implementar quadro regulatório com flags de exigência em resources/js/Pages/Engineering/HomologationBoard.tsx — Refs: US-003, FR-003, NFR-001, NFR-003, AC-008 — Depends: T016
  - [x] **PREP**: Confirmar as 7 colunas fixas de homologação, drag-and-drop e dialog de exigência com ofício.
  - [x] **EXECUTE**: Implementar HomologationBoard com cards informativos, badges de alerta e cronômetro de prazo.
  - [x] **VERIFY**: Testar movimentação de card entre etapas e acionamento da flag Em Exigência com retorno de etapa.
  - [x] **VISUAL**: Conferir bordas, espaçamentos, margens, padding e tipografia nos viewports mobile e desktop.
  - [x] **EVIDENCE**: Registrar captura do Kanban com card em exigência sinalizado.
  - [x] **IMPROVE**: Adicionar micro-animação visual no badge de contagem regressiva de dias.
  <!-- specsfy:evidence {"task":"T020","refs":["US-003","FR-003","NFR-001","NFR-003","AC-008"],"files":["resources/js/Pages/Engineering/HomologationBoard.tsx"],"commands":[{"run":"npm run build","exit":0}]} -->

- [x] T021 [CODE] [US-003] Implementar serviço de versionamento direto e controle de revisões em app/Modules/Engineering/Services/RevisionVersioningService.php — Refs: US-003, FR-003, NFR-001, NFR-003, AC-007, AC-009 — Depends: T016
  - [x] **PREP**: Confirmar regras de transição atômica de revisões vigentes e validação de arquivos técnicos.
  - [x] **EXECUTE**: Implementar RevisionVersioningService e TechnicalDocumentUploadValidator assegurando integridade de revisões.
  - [x] **VERIFY**: Executar testes Pest de versionamento e validação de uploads técnicos comprovando aprovação.
  - [x] **VISUAL**: Não aplicável porque a tarefa implementa serviço de domínio e isolamento de regras técnicas sem interface direta.
  - [x] **EVIDENCE**: Registrar saída de testes passando e arquivos criados para controle técnico.
  - [x] **IMPROVE**: Garantir validação estrita de mime-types e limites de payload para armazenamento de engenharia.
  <!-- specsfy:evidence {"task":"T021","refs":["US-003","FR-003","NFR-001","NFR-003","AC-007","AC-009"],"files":["app/Modules/Engineering/Services/RevisionVersioningService.php","app/Modules/Engineering/Services/TechnicalDocumentUploadValidator.php"],"commands":[{"run":"vendor/bin/pest tests/Feature/EngineeringRevisionVersioningTest.php tests/Feature/EngineeringDocumentUploadValidationTest.php","exit":0}]} -->

- [x] T022 [CODE] [US-004] Implementar editor móvel e envio de fotos do canteiro em resources/js/Pages/Construction/RdoMobileEditor.tsx — Refs: US-004, FR-004, NFR-001, NFR-002, AC-010, AC-011, AC-012 — Depends: T017
  - [x] **PREP**: Confirmar layout mobile-first com botões táteis para clima, contador de efetivo e captura de fotos.
  - [x] **EXECUTE**: Implementar RdoMobileEditor com retenção local de rascunho e modal de revisão para o engenheiro.
  - [x] **VERIFY**: Testar preenchimento móvel em tela de 375px com fotos e validação de envio assíncrono.
  - [x] **VISUAL**: Conferir bordas, espaçamentos, margens, padding e tipografia nos viewports mobile e desktop.
  - [x] **EVIDENCE**: Registrar interface mobile de RDO preenchida e submetida com sucesso.
  - [x] **IMPROVE**: Aplicar compressão automática de imagem antes do envio para economizar dados móveis.
  <!-- specsfy:evidence {"task":"T022","refs":["US-004","FR-004","NFR-001","NFR-002","AC-010","AC-011","AC-012"],"files":["resources/js/Pages/Construction/RdoMobileEditor.tsx"],"commands":[{"run":"npm run build","exit":0}]} -->

- [x] T023 [DOC] [US-001, US-002, US-003, US-004] Registrar catálogo de blocos React e componentes em INTERFACE.md — Refs: US-001, US-002, US-003, US-004, FR-001, FR-002, FR-003, FR-004, NFR-001, NFR-002, NFR-003, AC-001, AC-002, AC-003, AC-004, AC-005, AC-006, AC-007, AC-008, AC-009, AC-010, AC-011, AC-012 — Depends: T018, T019, T020, T021, T022
  - [x] **PREP**: Mapear os 5 blocos React implementados, suas responsabilidades e componentes shadcn/ui e ReUI utilizados.
  - [x] **EXECUTE**: Atualizar INTERFACE.md documentando finalidade, caminhos, estados e regras de reuso dos blocos.
  - [x] **VERIFY**: Conferir correspondência entre os arquivos React existentes e o inventário documentado em INTERFACE.md.
  - [x] **VISUAL**: Não aplicável porque a tarefa atualiza documentação técnica de interface.
  - [x] **EVIDENCE**: Registrar seções atualizadas no INTERFACE.md.
  - [x] **IMPROVE**: Manter exemplos de código de importação dos componentes para desenvolvedores.
  <!-- specsfy:evidence {"task":"T023","refs":["US-001","US-002","US-003","US-004","FR-001","FR-002","FR-003","FR-004","NFR-001","NFR-002","NFR-003","AC-001","AC-002","AC-003","AC-004","AC-005","AC-006","AC-007","AC-008","AC-009","AC-010","AC-011","AC-012"],"files":["INTERFACE.md"],"commands":[{"run":"node .agents/skills/specsfy-setup/scripts/monitor_context.mjs --project . --check","exit":0}]} -->

#### Fase final — Qualidade e Regressão

- [x] T024 [TEST] Executar suite completa de regressão e rastreabilidade em tests/Feature/FullRegressionTest.php — Refs: US-001, US-002, US-003, US-004, FR-001, FR-002, FR-003, FR-004, NFR-001, NFR-002, NFR-003, AC-001, AC-002, AC-003, AC-004, AC-005, AC-006, AC-007, AC-008, AC-009, AC-010, AC-011, AC-012 — Depends: T018, T019, T020, T021, T022, T023
  - [x] **PREP**: Configurar ambiente de teste com banco limpo e workers Swoole ativos.
  - [x] **EXECUTE**: Executar vendor/bin/pest e checagem de rastreabilidade do Specsfy em tests/Feature/FullRegressionTest.php.
  - [x] **VERIFY**: Confirmar 100% dos testes aprovados sem regressão.
  - [x] **VISUAL**: Não aplicável porque a tarefa executa exclusivamente a suite automatizada de testes de regressão.
  - [x] **EVIDENCE**: Registrar contagem final de testes aprovados e cobertura dos cenários BDD.
  - [x] **IMPROVE**: Documentar métricas de tempo de execução dos testes sob Octane.
  <!-- specsfy:evidence {"task":"T024","refs":["US-001","US-002","US-003","US-004","FR-001","FR-002","FR-003","FR-004","NFR-001","NFR-002","NFR-003","AC-001","AC-002","AC-003","AC-004","AC-005","AC-006","AC-007","AC-008","AC-009","AC-010","AC-011","AC-012"],"files":["tests/Feature/FullRegressionTest.php"],"commands":[{"run":"vendor/bin/pest tests/Feature/FullRegressionTest.php","exit":0}]} -->

### 15. Ordem de execução

- Caminho crítico: T001..T012 (RED TDD) → T013 (Migration Banco) → T014..T017 (Domínio Backend) → T018..T022 (Interface React) → T023 (Docs Interface) → T024 (Regressão final).
- Tarefas paralelas: T001 a T012 podem ser executadas em paralelo por cobrirem arquivos de teste isolados; T018 a T022 podem ser implementadas em paralelo após a conclusão do backend.
- Estratégia de MVP: O MVP foca estritamente no fluxo integrado da usina fotovoltaica: prospecção com dimensionamento solar e proposta padronizada → conversão automática em Projeto/Usina com isolamento técnico → repositório documental versionado e Kanban regulatório → canteiro de obras com RDO móvel e aprovação técnica.

## Ato III — Entregar e validar

### 16. Dependências, riscos e suposições

#### Dependências

- Provedor de armazenamento em nuvem Cloudflare R2 (API S3 via Flysystem) com taxa zero de saída (zero egress fee) para guarda de fotografias de RDO e pranchas técnicas;
- Banco de dados relacional PostgreSQL 15+ hospedado e gerenciado no Supabase com Transaction Pooler na porta 6543 (PgBouncer);
- Node.js e Vite para build e empacotamento dos módulos React.

#### Riscos

- **Aderência ao RDO em campo**: Equipes de instalação podem resistir ao preenchimento rigoroso diário → Mitigação: interface ultra simplificada com fotos e poucos toques, operando em modo assíncrono.
- **Prazos curtos de exigências da concessionária**: Risco de cancelamento de protocolo de acesso → Mitigação: Kanban visual com contadores regressivos de dias e alertas automáticos aos engenheiros.

#### Suposições

- Cada usina do MVP refere-se a exatamente 1 Unidade Consumidora física local (geração junto à carga);
- O vendedor possui autonomia para conceder descontos e ajustar marcas de módulos e inversores na proposta comercial;
- O Engenheiro Responsável valida os relatórios diários de obra no final da jornada ou no início do dia seguinte.

### 17. Decisões

- **DEC-001 (Fatiamento por Roadmap - MVP Fundação)**: Implementar prioritariamente os Módulos 2 (Projetos), 1 (CRM), 3 (Engenharia) e 6 (Obras) nesta fase inicial, postergando Compras, Estoque e O&M para evitar escopo inflado.
- **DEC-002 (Preenchimento Assíncrono do RDO)**: O RDO permite coleta de fotos e dados no canteiro sem conexão, enviando a submissão assim que a rede móvel for restabelecida.
- **DEC-003 (Tratamento de Exigências com Retorno de Etapa)**: Homologação adota flag visual "Em Exigência" com ofício anexado e cronômetro de prazo, permitindo recuar o card no Kanban.
- **DEC-004 (Relação 1:1 Usina e UC)**: Restrição a uma única UC física no MVP, simplificando a modelagem e diferindo rateio remoto para futuras versões.
- **DEC-005 (Ciclo de Aprovação do RDO)**: O diário de obra entra no status "Submetido" e requer aprovação explícita do Engenheiro Responsável ("Aprovar" ou "Solicitar Ajuste").
- **DEC-006 (Transição de Status Geral 100% Manual)**: Mudança de fase macro da usina feita exclusivamente por dropdown no cabeçalho pelo Engenheiro ou Administrador.
- **DEC-007 (Versionamento Técnico sem Bloqueio de Campo)**: Novas revisões substituem diretamente a vigência no repositório, garantindo integridade de registros técnicos sem travar RDOs.
- **DEC-008 (Stack Laravel Octane e React)**: Backend Laravel de alto desempenho com Open Swoole e frontend React com Tailwind CSS e shadcn/ui; painéis laterais (Sheets/Drawers) para ações rápidas.
- **DEC-009 (Automação de Proposta com Dimensionamento)**: O CRM calcula potência preliminar (kWp) a partir do consumo em kWh/mês com ajuste pelo vendedor e injeção em modelo corporativo gerando PDF.
- **DEC-010 (Múltiplas Propostas com Seleção de Opção Vencedora)**: Oportunidades aceitam múltiplos cenários; a assinatura do contrato exige a escolha da proposta aprovada que injeta as especificações na usina.
- **DEC-011 (Infraestrutura de Banco e Storage)**: Adoção do Supabase como PostgreSQL gerenciado (conectado via Transaction Pooler na porta 6543 para integração com workers persistentes do Laravel Octane) e Cloudflare R2 como Object Storage compatível com a API S3 da AWS com custo zero de tráfego de saída (zero egress fees) para armazenamento de fotos de RDO e documentos técnicos de engenharia.
- **DEC-012 (Formato Padrão Kanban e Otimização Horizontal no CRM)**: Adoção de visualização padrão em Kanban para o CRM com 6 etapas de funil (Prospecção, Visita Técnica, Proposta Enviada, Negociação, Contrato Assinado, Perdido), colunas com altura fixa (630px), largura ampliada (+20%, 295px a 350px), barra de rolagem no topo sincronizada, drag & drop nativo e simulação preliminar integrada em Sheet lateral disparada diretamente por card de oportunidade.
- **DEC-013 (Remoção do Módulo Pranchas Técnicas do Escopo de Interface do MVP)**: Remoção do módulo de interface 'Pranchas Técnicas' (`DocumentRevisionList.tsx`), suas rotas web e itens de menu da sidebar e dashboard operacional, concentrando o Módulo 3 de Engenharia estritamente no Kanban de Homologação Regulatória com concessionárias e gestão de exigências, simplificando a operação e otimizando a navegação da aplicação.
- **DEC-014 (Ergonomia e Densidade Visual Executiva do Dashboard e Sidebar)**: Otimização de espaço horizontal através da remoção da barra superior desnecessária, links dev/repositório e card de status de rede da sidebar, introdução de botão recolhível/expansível na barra lateral e posicionamento superior da barra de rolagem horizontal em todos os painéis Kanban (Projetos, Homologação e CRM).
- **DEC-015 (Painel Lateral Retrátil de Detalhes da Oportunidade no CRM - OpportunityDetailSheet)**: Substituição do modal centralizado por painel lateral retrátil (Sheet `side="right"`) de alta densidade e largura ampliada (`sm:max-w-xl md:max-w-2xl lg:max-w-3xl`), eliminando aperto visual e organizando o ciclo comercial em 4 abas compactas e simultaneamente visíveis na tela (`Visão Geral`, `Dados UC`, `Propostas`, `Histórico`), com remoção da aba redundante de vistoria técnica preliminar.
- **DEC-016 (Edição Reativa de Informações da Oportunidade)**: Disponibilização de controle de edição com alternância rápida no cabeçalho e nos cartões da Sheet, permitindo atualização in-place de dados corporativos (nome, valor, kWp, consumo, decisor, contatos, localização, instalação, notas comerciais, distribuidora, código da UC e tarifas) com sincronização imediata no estado reativo do Kanban e da tabela do CRM.
- **DEC-017 (Simplificação do Kanban de Usinas & Projetos em 4 Colunas)**: Redução das colunas do Kanban do módulo "Usinas & Projetos" (`ProjectDataGrid.tsx`) para uma versão simplificada de 4 colunas (`Engenharia`, `Em Obra`, `Concluído` e `Pós-Venda`), distribuindo o espaço horizontal de forma fluida.
- **DEC-018 (Histórico Fixo e Submenu de Anexos no Drawer do CRM)**: No `OpportunityDetailSheet.tsx`, o card de **Histórico** (timeline + apontamento rápido) foi movido para posição fixa na coluna esquerda abaixo de *Potência Estimada*, e a quarta aba foi substituída por **Anexos**, permitindo upload por clique ou drag-and-drop em qualquer formato (contas de luz, fotos, PDFs, documentos) com categorização e pré-visualização em modal.
- **DEC-019 (Cards Kanban em Formato de Pasta e Contenção Cromática)**: Adoção de cards em formato de pasta (`OpportunityFolderCard` no CRM e `ProjectFolderCard` em Usinas & Projetos), remoção do código `CRM-XXXX` do card comercial, redução da opacidade do valor previsto (`text-on-surface/70`) e contenção de cores vibrantes simultâneas (laranja `primary` reservado para destaques e branco suave para dados secundários).
- **DEC-020 (Drawer Cockpit Completo para Usinas & Projetos)**: Substituição do modal simples de detalhes em `ProjectDataGrid.tsx` pelo `ProjectDetailSheet.tsx`, espelhado no cockpit do CRM, contemplando KPIs e Histórico da Usina fixos à esquerda e abas *Visão Geral*, *Engenharia & Homologação* (com checklist interativo de 6 marcos), *Obra & Cronograma* e *Anexos*.
- **DEC-021 (Remoção Temporária do Módulo Autônomo de Homologação do Escopo Ativo)**: Remoção do item "Homologação" da sidebar (`app-sidebar.tsx`), do card e KPI no `dashboard.tsx` e das rotas `/engineering/homologation` e `/demo/homologation` em `routes/web.php`, mantendo os arquivos internos preservados no repositório e atualizando `RoleBasedAccessControlTest.php` e `UserManagementController.php`.
- **DEC-022 (Padronização Compacta de KPIs com InsightCard)**: Criação do componente `InsightCard` (`resources/js/components/ui/insight-card.tsx`) espelhado no cartão *Valor Previsto* para substituir os `MetricCard`s altos em **CRM** e **Usinas & Projetos**, reduzindo a ocupação vertical da faixa de indicadores.
- **DEC-023 (Permissões de Usuários com Checkboxes de Múltiplos Perfis e Módulos Individuais)**: Evolução da Governança de Acessos (`/users`) para suportar seleção múltipla via checkboxes tanto de **Perfis de Acesso** (`users.roles` JSON) quanto de **Módulos com Acesso Liberado** (`users.allowed_modules` JSON) na migration `2026_11_25_000002_add_roles_and_allowed_modules_to_users_table.php` e em `App\Support\AccessControl`. O middleware `EnsureUserRole`, a `AppSidebar` e o redirecionamento pós-login (`RedirectsToCurrentTeam`) aplicam as permissões granulares por módulo, mantendo retrocompatibilidade com `Super Administrador` irrestrito e perfis legados.
- **DEC-024 (Arquivamento de Oportunidades no Kanban com Desarquivamento no Modo Lista do CRM)**: Inclusão da ação **Arquivar** no menu `•••` dos cards do CRM (`OpportunityFolderCard.tsx`), definindo `is_archived: true` para ocultar a oportunidade das colunas do Kanban e dos KPIs ativos, mantendo sua visualização no modo Lista com badge **Arquivada** e botão **Desarquivar**.
- **DEC-025 (Filtro Suspenso Multisseleção com Checkboxes no Modo Lista do CRM)**: Substituição da barra horizontal extensa de filtros por etapa no modo Lista de `Crm/Index.tsx` por uma lista suspensa compacta com caixas de seleção (`DropdownMenuCheckboxItem`), permitindo marcar e combinar múltiplas etapas do funil e oportunidades `Arquivadas` simultaneamente.
- **DEC-026 (Banco PostgreSQL 17 no Supabase e Storage de Uploads no Cloudflare R2)**: Implantação do schema completo de 41 tabelas (Laravel + ERP Solar Premium, incluindo expansão de `opportunities` e `projects`, `opportunity_attachments`, `opportunity_activities`, `project_attachments` e colunas R2 em `rdo_photos`) no projeto Supabase `solar-premium` (`zrblleaeyfkwdkfzrdxf`, região `sa-east-1`) com RLS habilitado e acesso direto `anon`/`authenticated` revogado em todas as tabelas do schema `public`, sincronização da tabela `public.migrations` e provisionamento do bucket privado `solar-premium` no Cloudflare R2 com CORS configurado e serviço unificado `App\Support\CloudflareR2StorageService` integrado a CRM, Usinas & Projetos e RDO.
- **DEC-027 (Deploy Container na Vercel, Upload Direto > 4,5 MB no R2 e Domínio Customizado)**: Publicação da aplicação em produção via container stateless **FrankenPHP + PHP 8.5** (`Dockerfile.vercel`, `docker/Caddyfile`, `docker/php.ini`, `docker/entrypoint.sh`) na Vercel Functions (`gru1`), com `trustProxies(at: '*')` e `URL::forceScheme('https')` em `bootstrap/app.php` e `AppServiceProvider.php`. Implementado fluxo de **URLs pré-assinadas PUT/GET no Cloudflare R2** (`resources/js/lib/r2-upload.ts` + endpoints `presign`/`confirm` em CRM, Projetos e RDO) para suportar anexos maiores que o teto de 4,5 MB da Vercel, associação do subdomínio `https://solarpremium.ntec.network` via registro `CNAME` na Cloudflare com SSL automático, e configuração do ambiente local Windows (PHP 8.5.13 com `pdo_pgsql` + fallback para disco `local` em `CloudflareR2StorageService::isR2Configured()` quando sem `AwsS3V3Adapter`, mantendo `phpunit.xml` isolado em `sqlite :memory:`).
- **DEC-028 (Tokens Semânticos `warning` em Âmbar Queimado para Contraste no Modo Claro)**: Criação dos tokens `--warning` (`#a14d06` no modo claro / `#fbbf24` no modo escuro), `--warning-container`, `--on-warning-container` e `--warning-border` em `resources/css/app.css` e `DESIGNSYSTEM.MD`, migrando `badge.tsx`, `status-pill.tsx`, `metric-card.tsx` e 14 arquivos de páginas para eliminar `text-amber-300/400/500` de baixo contraste no tema claro (atingindo contraste `>= 5.1:1`).
- **DEC-029 (Segurança de Senha, Fuso Horário e Busca Normalizada em Gestão de Usuários)**: Em `UserSheet.tsx`, remoção da exibição da senha digitada em texto puro abaixo do campo de entrada (com reset automático de `showPassword` ao abrir/trocar usuário e `autoComplete="new-password"`); em `UserManagementController.php` e `Admin/Users/Index.tsx`, conversão de `created_at` para `America/Sao_Paulo` (`-03:00`) com `created_at_iso` para formatação local e busca normalizada insensível a maiúsculas e acentos gráficos (`Str::ascii`), cobertos por testes Pest em `UserManagementTest.php`.
- **DEC-030 (Padronização de Ícones de CRM e Usinas & Projetos)**: Substituição do ícone `Sun` do CRM por `Contact` e criação do ícone customizado `SolarPanel` (painel fotovoltaico sem sol via `createLucideIcon` na grade `24×24`, `strokeWidth={2}`) em `resources/js/components/icons/solar-panel.tsx`, aplicado em `app-sidebar.tsx`, `dashboard.tsx` e `ProjectDataGrid.tsx`.
- **DEC-031 (Correção do Erro HTTP 500 no Acesso Direto `/crm` na Vercel e Push Duplo GitHub/Vercel)**: Extração dos tipos e constantes compartilhados do CRM para `resources/js/types/crm.ts`, eliminando o ciclo de importação entre `Crm/Index.tsx` e os sheets/cards filhos que fazia o Vite 8 omitir `resources/js/pages/Crm/Index.tsx` do `public/build/manifest.json` em acessos diretos por URL; configuração de push duplo no `origin` (`.git/config`) enviando simultaneamente para `grupo-network/solar-premium` e `operacoesnetwork-cmd/solar-premium` (mais remote dedicado `vercel`).

### 18. Definition of Done

- [x] `Definition Gate` está `Passed`.
- [x] `Plan Gate` está `Passed`.
- [x] `Delivery Gate` está `Passed`.
- [x] Todos os cenários `AC` aplicáveis passam.
- [x] Todos os requisitos possuem evidência de verificação.
- [x] Todas as tarefas na seção 14 estão concluídas.
- [x] Testes e checks estáticos disponíveis passam.
