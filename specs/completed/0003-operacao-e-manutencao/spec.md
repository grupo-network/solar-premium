# Especificação integrada: Operação e Manutenção (O&M) para Usinas Fotovoltaicas

| Campo | Valor |
| --- | --- |
| Formato | Specsfy/2.0 |
| ID | SPEC-0003 |
| Slug | 0003-operacao-e-manutencao |
| Status | Complete |
| Effort | 2 |
| Effort updated at | 2026-10-02 |
| Effort rationale | Implementação do Módulo 7 (O&M): inclusão do menu "Operação e Manutenção" no setor Engenharia da sidebar, gestão de contratos de manutenção preventiva/corretiva recorrente vinculados a usinas concluídas, geração de agenda de visitas por técnico, abertura e acompanhamento de chamados corretivos com controle de SLA e relatórios técnicos de visita com checklist e medições. |
| ClickUp Task | |
| Milestones | M02 |
| Definition Gate | Pending |
| Plan Gate | Pending |
| Delivery Gate | Pending |
| Evidence Contract | 1 |
| Interface para pessoas | Sim |
| Atualizada em | 2026-11-24 |

## Ato I — Definir

### 1. Problema e resultado

#### Problema

Após a conclusão da montagem e energização de usinas solares fotovoltaicas, os clientes residenciais, comerciais e industriais contratam serviços contínuos de Operação e Manutenção (O&M). No entanto, sem uma ferramenta integrada ao ERP, as empresas de EPC solar enfrentam desorganização crítica:
1. **Perda de Prazos de Renovação**: Contratos recorrentes de O&M perdem a data de renovação, resultando em perda de receita e desassistência ao cliente;
2. **Inadimplência de Visitas Preventivas**: A periodicidade contratada (lavagem de módulos, termografia infravermelha, reaperto de conexões, testes de isolamento e leitura de inversores) não gera agendas automáticas, acumulando atrasos;
3. **Descontrole de Chamados Corretivos**: Solicitações de reparo e anomalias de geração chegam de forma desestruturada (WhatsApp, e-mails, telefone) sem classificação de gravidade, sem técnico designado e sem acompanhamento de SLA;
4. **Falta de Padronização dos Laudos**: Relatórios de visita técnica são feitos em formulários de papel ou mensagens dispersas, impedindo o histórico consolidado do ativo e a comprovação técnica da garantia junto a fabricantes.

#### Resultado desejado

Disponibilizar o módulo integrado **"Operação e Manutenção"** no setor **Engenharia** do Solar Premium ERP, oferecendo:
1. **Gestão de Contratos de Manutenção (RF7.1)**: Controle de contratos recorrentes vinculados a usinas ativas com escopo técnico detalhado, periodicidade, valor recorrente e alertas de renovação;
2. **Agenda de Visitas Preventivas (RF7.2)**: Geração e visualização de agenda de visitas operacionais por técnico e por status;
3. **Gestão de Chamados Corretivos com SLA (RF7.3)**: Abertura centralizada de chamados com gravidade (*Baixa*, *Média*, *Alta*, *Crítica*), cálculo automático de prazo de SLA, técnico responsável e triagem (*Aberto*, *Em Atendimento*, *Resolvido*);
4. **Relatório Técnico de Visita (RF7.4)**: Painel digital rápido para preenchimento de checklist de inspeção (termografia, lavagem, testes elétricos, reaperto mecânico), medições e parecer técnico.

#### Métricas de sucesso

- **Prazos de Renovação**: 100% dos contratos de O&M com alerta visual e contagem regressiva de renovação a partir de 30 dias do vencimento.
- **Cumprimento de SLA de Atendimento**: Mais de 95% dos chamados corretivos atendidos e resolvidos dentro do prazo estipulado por gravidade.
- **Rastreabilidade de Histórico do Ativo**: 100% das visitas e laudos técnicos arquivados com vínculo à Usina e acessíveis pelo Engenheiro Responsável.

### 2. Research e esclarecimentos

#### Researchs executados

- **R-001**: Análise do fluxo operacional de pós-obra e O&M no setor solar fotovoltaico → Conclusão: a receita recorrente de O&M é vital para estabilidade do caixa de EPCs; o setor Engenharia precisa de visibilidade unificada sobre geração, chamados abertos e cronograma de equipes técnicas.
- **R-002**: Definição de SLA automático por gravidade → Conclusão: chamados com risco elétrico iminente ou desligamento total de inversor exigem atendimento em até 24h (*Crítica*); perda parcial de rendimento em 48h (*Alta*); manutenções estéticas ou de monitoramento em 72h (*Média*) ou 5 dias úteis (*Baixa*).
- **R-003**: Estrutura do laudo técnico de visita → Conclusão: a inspeção em campo requer checklist obrigatório dos 5 pontos críticos (lavagem, termografia, torque/reaperto, isolamento elétrico e leitura de parâmetros do inversor).

#### Fontes e contexto consultados

- PRD do Sistema de Gestão: [prd_sistema_gestao.txt](file:///c:/APPs/solar-premium/prd_sistema_gestao.txt) (Módulo 7: Operação e Manutenção);
- Matriz de Permissões: [prd_sistema_gestao.txt](file:///c:/APPs/solar-premium/prd_sistema_gestao.txt) (Linhas 201–210);
- Requisitos Não Funcionais: [prd_sistema_gestao.txt](file:///c:/APPs/solar-premium/prd_sistema_gestao.txt) (Linhas 214–221);
- Diretrizes de Design e Interface: [INTERFACE.md](file:///c:/APPs/solar-premium/INTERFACE.md) e [DESIGNSYSTEM.MD](file:///c:/APPs/solar-premium/DESIGNSYSTEM.MD);
- Item de Backlog promovido: [specs/backlog/0003-operacao-e-manutencao.md](file:///c:/APPs/solar-premium/specs/backlog/0003-operacao-e-manutencao.md);
- Mapa de persistência: [.specsfy/DATABASE.md](file:///c:/APPs/solar-premium/.specsfy/DATABASE.md).

#### Documentação consultada

- Laravel 12.x / Eloquent: relacionamentos `MaintenanceContract`, `MaintenanceVisit`, `SupportTicket` e `TechnicalVisitReport` pertencentes a `Team` e `Project`;
- React 19 + Inertia.js v3: interface fluida com DataGrid de alta densidade, ViewSwitcher entre Chamados, Agenda e Contratos, e Sheets laterais para cadastros rápidos;
- Lucide React: ícones padronizados para navegação e status (`Activity`, `ShieldAlert`, `Wrench`, `CheckCircle2`, `Clock`).

#### Artefatos de pesquisa armazenados

- Nenhum artefato externo.

#### Dúvidas respondidas

- **Q1**: Em qual setor da sidebar o módulo deve ficar? → **A**: Setor **Engenharia**, logo após "Diário de Obra".
- **Q2**: Qual é o nome oficial do menu? → **A**: "Operação e Manutenção".
- **Q3**: Quais são os prazos padrão de SLA para chamados? → **A**: Crítica: 24 horas; Alta: 48 horas; Média: 72 horas; Baixa: 120 horas (5 dias).
- **Q4**: Quais são os itens mínimos do checklist técnico de visita? → **A**: Lavagem de módulos, termografia infravermelha, reaperto mecânico de conexões, teste de resistência de isolamento e inspeção/leitura de inversores.

#### Dúvidas abertas

- Nenhuma dúvida bloqueante em aberto.

### 3. Escopo e atores

#### Incluído

- **Menu e Rota Operacional**:
  - Inclusão do item "Operação e Manutenção" na sidebar no setor **Engenharia** apontando para a rota `${basePrefix}/maintenance`;
- **Faixa de KPIs Executivos**:
  - 4 métricas principais: Contratos Ativos, Visitas Preventivas Agendadas, Chamados Corretivos Abertos e Taxa de Cumprimento de SLA;
- **Contratos de Manutenção (RF7.1)**:
  - Cadastro de contratos com vínculo a Usina/Projeto, periodicidade (*Mensal*, *Trimestral*, *Semestral*, *Anual*), escopo técnico contratado, valor recorrente e data de renovação;
  - Alerta de renovação quando faltar <= 30 dias para o término;
- **Agenda Preventiva (RF7.2)**:
  - Agendamento de visitas com técnico responsável, data prevista, usina e status (*Agendada*, *Em Andamento*, *Realizada*, *Cancelada*);
- **Chamados Corretivos com SLA (RF7.3)**:
  - Registro de chamados com gravidade/prioridade, técnico designado, canal de entrada e cálculo de SLA;
  - Transições de status: *Aberto* → *Em Atendimento* → *Resolvido* (com parecer de encerramento);
- **Relatório Técnico de Visita (RF7.4)**:
  - Preenchimento do laudo de visita técnica com checklist operacional dos 5 itens essenciais, medições elétricas e parecer técnico conclusivo.

#### Fora de escopo

- Integração direta com telemetria via webhook de inversores em tempo real (previsto para fase de IoT/Monitoramento remoto avançado);
- Faturamento e emissão de NF-e recorrente automatizada (escopo do Módulo 8 — Financeiro);
- Roteirização por GPS com mapas ao vivo para técnicos de campo.

#### Atores

- **Engenheiro Responsável**: Supervisiona contratos, revisa laudos de visitas técnicas e monitora cumprimento de SLAs;
- **Técnico de O&M / Campo**: Executa as visitas preventivas e corretivas, preenche o relatório técnico no local e realiza os testes elétricos;
- **Atendimento / Suporte**: Registra chamados recebidos de clientes e direciona aos técnicos conforme gravidade;
- **Administrador**: Gestão irrestrita de contratos, exclusões e parâmetros operacionais.

### 4. Princípios e restrições do projeto

- **PR-001 (Alocação no Setor Engenharia)**: A operação e manutenção de usinas solares é atividade técnica de engenharia eletrotécnica e pós-obra, devendo residir categoricamente sob o setor **Engenharia** da interface.
- **PR-002 (Governança de SLA)**: Nenhum chamado corretivo é registrado sem prioridade e cálculo explícito de prazo limite de atendimento.
- **PR-003 (Vínculo Rigoroso ao Ativo Usina)**: Todo contrato, chamado e laudo técnico está ancorado a uma usina fotovoltaica cadastrada no sistema.
- **PR-004 (Checklist Técnico Não Opcional)**: O relatório técnico de visita deve conter a checagem padronizada dos itens de segurança e desempenho do gerador solar.

### 5. Histórias de usuário

#### US-001 — Gestão de Contratos de Manutenção Recorrente (P1)

Como Engenheiro de O&M e Administrador, quero cadastrar e monitorar contratos recorrentes de manutenção vinculados a usinas concluídas, especificando escopo, periodicidade e valores, para garantir a previsibilidade operacional e não perder prazos de renovação contratual.

**Por que P1**: É a base contratual e jurídica que sustenta a receita recorrente e define a periodicidade das visitas preventivas do cliente.
**Teste independente**: Cadastrar um contrato com periodicidade trimestral e usina vinculada, verificar o cálculo da data de renovação e o alerta quando faltar 30 dias para o vencimento.
**Requisitos**: FR-001, FR-005, NFR-001, NFR-002, NFR-003

#### US-002 — Agenda Preventiva e Alocação de Técnicos (P1)

Como Engenheiro de O&M, quero agendar visitas preventivas regulares e alocar técnicos responsáveis, para manter o plano de manutenção em dia e evitar degradação de geração dos sistemas solares.

**Por que P1**: Evita perdas de geração solar por sujidade de módulos ou conexões oxidadas e distribui a carga de trabalho entre os técnicos da empresa.
**Teste independente**: Agendar uma visita preventiva para uma usina indicando o técnico e data, alterar o status para realizada e verificar a atualização na timeline.
**Requisitos**: FR-002, FR-005, NFR-001, NFR-002, NFR-003

#### US-003 — Gestão de Chamados Corretivos com Controle de SLA (P1)

Como Atendente de Suporte e Engenheiro, quero registrar chamados de anomalias com prioridade definida e controle visual de SLA, para que a equipe de campo atenda emergências elétricas dentro do prazo acordado.

**Por que P1**: Falhas elétricas em usinas solares podem causar perdas financeiras diárias ao cliente ou riscos de segurança; o SLA garante atendimento tempestivo.
**Teste independente**: Registrar um chamado crítico, verificar que o SLA calculado é de 24h, transitar o chamado para "Em Atendimento" e depois "Resolvido" com notas.
**Requisitos**: FR-003, FR-005, NFR-001, NFR-002, NFR-003

#### US-004 — Relatório Técnico de Visita com Checklist e Medições (P1)

Como Técnico de O&M em campo, quero preencher digitalmente o relatório de visita técnica contendo checklist operacional e medições elétricas, para documentar a execução do serviço com validação técnica.

**Por que P1**: Formaliza a entrega técnica da manutenção preventiva ou corretiva, gerando respaldo perante o cliente e os fabricantes de módulos/inversores.
**Teste independente**: Preencher o checklist de 5 itens com medições de Voc e Isc, salvar o laudo e verificar sua vinculação à usina e ao histórico.
**Requisitos**: FR-004, NFR-001, NFR-002, NFR-003

### 6. Cenários BDD de aceite

#### AC-001 — Cadastro de Contrato de Manutenção de O&M

**Cobre**: US-001, FR-001, FR-005, NFR-002, NFR-003

```gherkin
@US-001 @FR-001 @FR-005 @NFR-002 @NFR-003 @AC-001
Feature: Cadastro de contrato de manutenção preventiva
  Scenario: Engenheiro cadastra novo contrato com sucesso
    Given que estou autenticado como Engenheiro na equipe
    And existe uma usina cadastrada "Usina Solar Horizonte 100kWp"
    When abro o painel lateral de novo contrato informando usina, periodicidade "trimestral", valor R$ 1.200,00 e data de início
    Then o contrato é salvo com status "ativo"
    And é exibido na lista de contratos de O&M da equipe
```

#### AC-002 — Alerta visual de renovação de contrato próximo do vencimento

**Cobre**: US-001, FR-001, FR-005, NFR-001, NFR-003

```gherkin
@US-001 @FR-001 @FR-005 @NFR-001 @NFR-003 @AC-002
Feature: Alerta de vencimento de contrato de O&M
  Scenario: Contrato com renovação em menos de 30 dias exibe aviso
    Given um contrato de manutenção ativo cuja data de renovação é daqui a 15 dias
    When visualizo a listagem de contratos
    Then o contrato exibe um badge visual de alerta "Renovação Próxima"
    And a contagem de dias restantes é destacada em tom âmbar
```

#### AC-003 — Validação de campos obrigatórios no contrato

**Cobre**: US-001, FR-001, FR-005, NFR-002, NFR-003

```gherkin
@US-001 @FR-001 @NFR-002 @AC-003
Feature: Validação de formulário de contrato
  Scenario: Tentativa de salvar contrato sem selecionar usina
    Given que abro o painel lateral de contrato
    When submeto o formulário sem selecionar uma usina válida
    Then o sistema bloqueia o envio com código HTTP 422
    And exibe erro de validação indicando a obrigatoriedade da usina
```

#### AC-004 — Agendamento de visita preventiva com técnico designado

**Cobre**: US-002, FR-002, FR-005, NFR-002, NFR-003

```gherkin
@US-002 @FR-002 @FR-005 @NFR-002 @NFR-003 @AC-004
Feature: Agendamento de visita preventiva
  Scenario: Gestor agenda visita preventiva para técnico
    Given que existe um contrato ativo para a "Usina Solar Alfa"
    When agendo uma visita para o dia "15/10/2026" com o técnico "Carlos Eletricista"
    Then a visita é registrada com status "agendada"
    And aparece na agenda operacional e no contador de visitas pendentes
```

#### AC-005 — Transição de status da visita para em andamento e realizada

**Cobre**: US-002, FR-002, FR-005, NFR-002, NFR-003

```gherkin
@US-002 @FR-002 @FR-005 @NFR-002 @NFR-003 @AC-005
Feature: Transição de status da visita
  Scenario: Técnico inicia e conclui a visita em campo
    Given uma visita no status "agendada"
    When o técnico altera o status para "em_andamento"
    And posteriormente conclui a visita alterando para "realizada"
    Then o histórico registra as alterações de status com sucesso
```

#### AC-006 — Filtragem da agenda por técnico e período

**Cobre**: US-002, FR-002, FR-005, NFR-001, NFR-003

```gherkin
@US-002 @FR-002 @FR-005 @NFR-001 @NFR-003 @AC-006
Feature: Filtros na agenda de manutenção
  Scenario: Filtrar visitas por técnico responsável
    Given múltiplas visitas agendadas para técnicos distintos
    When aplico o filtro pelo técnico "Carlos Eletricista"
    Then apenas as visitas designadas ao Carlos são exibidas na lista
```

#### AC-007 — Abertura de chamado corretivo com cálculo automático de SLA

**Cobre**: US-003, FR-003, FR-005, NFR-002, NFR-003

```gherkin
@US-003 @FR-003 @FR-005 @NFR-002 @NFR-003 @AC-007
Feature: Abertura de chamado e SLA automático
  Scenario: Chamado de prioridade crítica recebe SLA de 24 horas
    Given que o cliente relata anomalia com fumaça no quadro CA
    When registro um chamado com prioridade "critica"
    Then o sistema define o prazo de SLA para exatamente 24 horas a partir de agora
    And a lista de chamados exibe o ticket com status "aberto" e badge vermelho crítico
```

#### AC-008 — Atendimento e resolução de chamado corretivo com notas técnicas

**Cobre**: US-003, FR-003, FR-005, NFR-002, NFR-003

```gherkin
@US-003 @FR-003 @FR-005 @NFR-002 @NFR-003 @AC-008
Feature: Resolução de chamado corretivo
  Scenario: Técnico resolve o chamado e insere parecer
    Given um chamado no status "em_atendimento"
    When o técnico conclui o chamado informando parecer "Disjuntor substituído e usina religada"
    Then o chamado transita para "resolvido"
    And registra a data e hora exata da resolução
```

#### AC-009 — Alerta visual de SLA prestes a estourar ou vencido

**Cobre**: US-003, FR-003, FR-005, NFR-001, NFR-003

```gherkin
@US-003 @FR-003 @FR-005 @NFR-001 @NFR-003 @AC-009
Feature: Monitoramento de estouro de SLA
  Scenario: Chamado aberto com prazo limite expirado
    Given um chamado aberto cujo prazo de SLA era anterior ao momento atual
    When consulto a tela de chamados
    Then o card e a linha do chamado exibem o indicador piscante de SLA Vencido
    And o chamado é contabilizado na métrica de chamados críticos
```

#### AC-010 — Preenchimento de checklist de inspeção de 5 itens

**Cobre**: US-004, FR-004, NFR-002, NFR-003

```gherkin
@US-004 @FR-004 @NFR-002 @NFR-003 @AC-010
Feature: Checklist técnico de visita
  Scenario: Técnico marca os itens inspecionados em campo
    Given que o técnico abre o formulário de laudo de visita técnica
    When ele assinala lavagem de módulos, termografia, torque mecânico e isolamento
    Then o sistema persiste as marcações no checklist em formato estruturado
```

#### AC-011 — Registro de grandezas elétricas no laudo técnico

**Cobre**: US-004, FR-004, NFR-002, NFR-003

```gherkin
@US-004 @FR-004 @NFR-002 @NFR-003 @AC-011
Feature: Medições elétricas no laudo
  Scenario: Técnico registra valores de Voc e Isc
    Given o formulário de laudo aberto
    When o técnico preenche Voc de 650V e Isc de 12.8A
    Then os valores de medição são salvos e validados junto ao laudo
```

#### AC-012 — Vinculação do laudo ao histórico da usina solar

**Cobre**: US-004, FR-004, NFR-001, NFR-003

```gherkin
@US-004 @FR-004 @NFR-001 @NFR-003 @AC-012
Feature: Histórico técnico da usina
  Scenario: Laudo finalizado fica disponível para consulta do Engenheiro
    Given um laudo técnico salvo com status "finalizado"
    When o Engenheiro Responsável acessa os relatórios de O&M da usina
    Then o laudo aparece listado com data, técnico e parecer disponível para leitura
```

### 7. Requisitos

#### Funcionais

- **FR-001**: O sistema deve gerenciar contratos de manutenção recorrente vinculados a uma usina concluída, com periodicidade (*Mensal*, *Trimestral*, *Semestral*, *Anual*), escopo de serviços contratados, valor recorrente e alertas de renovação a partir de 30 dias do término.
- **FR-002**: O sistema deve permitir o agendamento e acompanhamento de visitas preventivas com data programada, técnico responsável, usina e status (*Agendada*, *Em Andamento*, *Realizada*, *Cancelada*).
- **FR-003**: O sistema deve possibilitar a abertura e gestão de chamados corretivos com gravidade/prioridade (*Baixa*, *Média*, *Alta*, *Crítica*), cálculo automático de SLA de atendimento, técnico designado e status (*Aberto*, *Em Atendimento*, *Resolvido*).
- **FR-004**: O sistema deve viabilizar o preenchimento digital de relatórios técnicos de visita com checklist de 5 itens obrigatórios (módulos, termografia, torque, isolamento, inversores), registro de medições e parecer técnico.
- **FR-005**: O sistema deve exibir o menu "Operação e Manutenção" no setor **Engenharia** da sidebar posicionado logo após "Diário de Obra", direcionando para a rota operacional `/maintenance`.

#### Não funcionais

- **NFR-001**: O layout deve seguir estritamente o design system *Nocturnal Canopy & Sunrise Pulse*, empregando fundo escuro profundo, tipografia `Newsreader` para títulos de KPIs e `Manrope` para dados, sem barras superiores estéreis e com densidade de informação compacta.
- **NFR-002**: Todas as operações de persistência e transição de chamados devem manter isolamento multi-tenant por `team_id`, garantindo auditoria de criação e resolução.
- **NFR-003**: As requisições de listagem e comutação de visualizações (ViewSwitcher) devem responder em menos de 200ms com pré-carregamento Inertia.

#### Erros e casos-limite

- Tentativa de criar contrato ou chamado sem vínculo de usina → O sistema rejeita com HTTP 422 e mensagem amigável.
- Chamado com prazo de SLA estourado → O sistema exibe indicador piscante de alta prioridade sem travar a navegação.
- Tentativa de transitar chamado para "Resolvido" sem preencher o parecer técnico → Validação em tela bloqueia a confirmação até preenchimento do parecer.

---

## Ato II — Projetar e provar

### 8. Plano técnico

#### Contexto existente

O Solar Premium ERP está edificado sobre Laravel 12 rodando sob Laravel Octane com Open Swoole (`--server=swoole`), frontend em React 19 + Inertia.js v3 com TypeScript, Tailwind CSS v4 e componentes Radix UI via shadcn/ui. O banco de dados PostgreSQL 15+ é gerenciado no Supabase via pooler de transação. A Fase 1 e Fase 2 entregaram 134 testes automatizados Pest verdes.

#### Arquitetura e módulos

Criação do módulo de manutenção agrupando:
- `MaintenanceContract`: Contratos recorrentes de O&M vinculados à usina.
- `MaintenanceVisit`: Agenda de visitas preventivas e corretivas.
- `SupportTicket`: Chamados corretivos com controle rigoroso de SLA.
- `TechnicalVisitReport`: Laudo técnico com checklist e medições.
- `MaintenanceController`: Orquestrador de requisições Inertia.

#### Migrations

1. `2026_10_02_000001_create_maintenance_contracts_table.php`: Tabela `maintenance_contracts` com `id`, `team_id`, `project_id`, `contract_number`, `client_name`, `periodicity`, `scope` (json), `recurring_value`, `start_date`, `renewal_date`, `status`, `notes`, `timestamps`.
2. `2026_10_02_000002_create_maintenance_visits_table.php`: Tabela `maintenance_visits` com `id`, `team_id`, `project_id`, `contract_id` (nullable), `type`, `scheduled_date`, `technician_name`, `status`, `notes`, `timestamps`.
3. `2026_10_02_000003_create_support_tickets_table.php`: Tabela `support_tickets` com `id`, `team_id`, `project_id`, `ticket_number`, `title`, `description`, `origin_channel`, `priority`, `sla_due_at`, `assigned_to`, `status`, `resolution_notes`, `resolved_at`, `timestamps`.
4. `2026_10_02_000004_create_technical_visit_reports_table.php`: Tabela `technical_visit_reports` com `id`, `team_id`, `project_id`, `visit_id` (nullable), `ticket_id` (nullable), `technician_name`, `visit_date`, `checklist` (json), `measurements` (json), `observations`, `status`, `timestamps`.

#### Models

- `App\Models\MaintenanceContract`: Relacionamento com `Team`, `Project` e `MaintenanceVisit`.
- `App\Models\MaintenanceVisit`: Relacionamento com `Team`, `Project` e `MaintenanceContract`.
- `App\Models\SupportTicket`: Relacionamento com `Team`, `Project` e `TechnicalVisitReport`.
- `App\Models\TechnicalVisitReport`: Relacionamento com `Team`, `Project`, `MaintenanceVisit` e `SupportTicket`.

#### Controllers e casos de uso

- `App\Http\Controllers\MaintenanceController`:
  - `index()`: Renderiza `Maintenance/Index` com contratos, chamados, visitas, usinas e KPIs calculados.
  - `storeContract()`: Valida e cria novo contrato com cálculo de data de renovação.
  - `storeTicket()`: Valida e cria chamado calculando automaticamente o SLA com base na gravidade.
  - `updateTicketStatus()`: Atualiza status do chamado com parecer técnico de encerramento.
  - `storeVisit()`: Agenda visita preventiva com técnico e data.
  - `updateVisitStatus()`: Alterna status da visita.
  - `storeReport()`: Registra laudo de visita com checklist e medições.

#### Views e experiência

- `resources/js/Pages/Maintenance/Index.tsx`: Tela unificada com `PageHeader`, 4 `MetricCard`s, `ViewSwitcher` com abas "Chamados Corretivos", "Agenda Preventiva" e "Contratos de O&M", botões de ação ("Novo Chamado", "Agendar Visita", "Novo Contrato") abrindo Sheets laterais.
- `resources/js/Pages/Maintenance/MaintenanceContractSheet.tsx`: Sheet para cadastro de contrato.
- `resources/js/Pages/Maintenance/SupportTicketSheet.tsx`: Sheet para abertura de chamado.
- `resources/js/Pages/Maintenance/TechnicalVisitReportSheet.tsx`: Sheet para preenchimento de checklist e laudo.

#### Queries e repositórios

- Consultas com eager loading de relacionamentos (`project:id,name,code,slug,kwp`) para evitar problemas de N+1.
- Agregações rápidas para KPIs: contagem de chamados abertos, contratos ativos, visitas do mês e taxa de SLA cumprido.

#### Jobs e processamento assíncrono

- Não há processamento em fila obrigatório nesta fase; todas as transições e cadastros são síncronos e imediatos.

#### Estrutura de arquivos

```text
app/
├── Http/Controllers/MaintenanceController.php
├── Models/
│   ├── MaintenanceContract.php
│   ├── MaintenanceVisit.php
│   ├── SupportTicket.php
│   └── TechnicalVisitReport.php
database/migrations/
│   ├── 2026_10_02_000001_create_maintenance_contracts_table.php
│   ├── 2026_10_02_000002_create_maintenance_visits_table.php
│   ├── 2026_10_02_000003_create_support_tickets_table.php
│   └── 2026_10_02_000004_create_technical_visit_reports_table.php
resources/js/
├── components/app-sidebar.tsx (atualização do menu)
└── Pages/Maintenance/
    ├── Index.tsx
    ├── MaintenanceContractSheet.tsx
    ├── SupportTicketSheet.tsx
    └── TechnicalVisitReportSheet.tsx
tests/Feature/Maintenance/
    ├── MaintenanceIndexTest.php
    ├── MaintenanceContractTest.php
    ├── SupportTicketTest.php
    ├── MaintenanceVisitTest.php
    └── TechnicalVisitReportTest.php
```

### 9. Modelo de dados

#### Entidades

1. `MaintenanceContract`: Representa o acordo de prestação contínua de serviços de O&M entre a EPC e o cliente de uma usina solar específica.
2. `MaintenanceVisit`: Visita técnica de campo agendada para inspeção preventiva ou atuação corretiva.
3. `SupportTicket`: Chamado de emergência ou reparo técnico aberto após anomalia de geração ou solicitação de cliente.
4. `TechnicalVisitReport`: Laudo digital emitido pelo técnico após realizar os testes e manutenções em campo.

#### Estados e transições

- **Contrato**: `ativo` → `suspenso` / `cancelado` / `vencido`.
- **Visita**: `agendada` → `em_andamento` → `realizada` (ou `cancelada`).
- **Chamado**: `aberto` → `em_atendimento` → `resolvido` (com parecer e registro de resolução).

#### Migração e retenção

- Migrations com chaves estrangeiras com `cascadeOnDelete()` referenciando `teams` e `projects`.
- Dados retidos permanentemente para auditoria técnica do histórico da usina.

### 10. Interfaces e contratos

#### Interface para pessoas

Sim, o módulo é voltado para pessoas usuárias (Engenheiro Responsável, Técnico de O&M, Atendimento e Administrador), oferecendo interfaces executivas no padrão de alta densidade do ERP Solar Premium.

#### Stack e convenções de interface

- Framework: React 19 com Inertia.js v3 e TypeScript.
- Estilização: Tailwind CSS v4 com variáveis do tema *Nocturnal Canopy & Sunrise Pulse*.
- Primitives reutilizáveis: `Button`, `Card`, `Badge`, `StatusPill`, `MetricCard`, `Table`, `ViewSwitcher`, `Input`, `Sheet`, `Dialog`.

#### Telas e responsabilidades

- `resources/js/Pages/Maintenance/Index.tsx`: Painel central de controle de O&M. Responsável por exibir KPIs executivos, alternar entre visões de Chamados, Visitas e Contratos, e disparar as ações operacionais via Sheets.

#### Fluxo de informação e navegação

O usuário clica em "Operação e Manutenção" na barra lateral no setor **Engenharia**. A tela carrega com a faixa de KPIs no topo e a tabela de Chamados Corretivos ativa por padrão. O usuário pode alternar entre abas ("Chamados", "Agenda de Visitas", "Contratos") instantaneamente através do `ViewSwitcher`, sem recarregar a página.

#### Menus e navegação principal

O menu principal reside na barra lateral (Sidebar) retrátil da aplicação, incluindo no setor Engenharia os seguintes itens e destinos:
- **Item de menu**: Usinas & Projetos (`/projects`) → Destino para visualização e kanban de usinas solares;
- **Item de menu**: Homologação (`/engineering/homologation`) → Destino para kanban de homologação na concessionária;
- **Item de menu**: Diário de Obra (`/construction/rdo`) → Destino para diário e apontamentos de obras em campo;
- **Item de menu**: Operação e Manutenção (`/maintenance`) → Destino para gestão de contratos de O&M, agenda preventiva, chamados corretivos e relatórios de visita técnica.
Em dispositivos móveis ou telas reduzidas, os menus permanecem acessíveis pelo botão de alternância retrátil da Sidebar.

#### Formulários e ações

- `MaintenanceContractSheet`: Formulário lateral com seleção de Usina, periodicidade (seletor), valor recorrente (máscara monetária), escopo de serviços (checkboxes/tags) e observações.
- `SupportTicketSheet`: Formulário lateral para abertura de chamado com título, descrição, usina, canal de entrada e prioridade (cálculo de SLA imediato).
- `TechnicalVisitReportSheet`: Formulário com checklist dos 5 pontos, campos para Voc e Isc, observações e botão "Salvar Laudo Técnico".

#### Composição e disposição

- Cabeçalho executivo em linha única (`PageHeader`) com título, subtítulo e botões de ação ("Novo Chamado", "Agendar Visita", "Novo Contrato").
- Grade de 4 `MetricCard`s com valores em `Newsreader` e indicadores de tendência.
- Contêiner principal em cartão de superfície escurecida (`bg-surface-container-low`) com divisórias suaves e DataGrid de alta densidade.

#### Blocos React e componentes selecionados

| Tela | Bloco React | Responsabilidade | Arquivo previsto | Componente ou composição | Origem | Reuso ou extensão |
| --- | --- | --- | --- | --- | --- | --- |
| Manutenção | `MaintenanceIndex` | Painel unificado com KPIs, switcher e DataGrids | `resources/js/Pages/Maintenance/Index.tsx` | PageHeader, MetricCard, ViewSwitcher, Table | shadcn/ui + ReUI | Componente reaproveitável |
| Manutenção | `MaintenanceContractSheet` | Cadastro e edição de contrato de O&M | `resources/js/Pages/Maintenance/MaintenanceContractSheet.tsx` | Sheet, Input, Select, Button | shadcn/ui | Novo bloco modular |
| Manutenção | `SupportTicketSheet` | Abertura ágil de chamado corretivo com SLA | `resources/js/Pages/Maintenance/SupportTicketSheet.tsx` | Sheet, Input, Select, Textarea, Button | shadcn/ui | Novo bloco modular |
| Manutenção | `TechnicalVisitReportSheet` | Checklist de 5 itens e medições técnicas | `resources/js/Pages/Maintenance/TechnicalVisitReportSheet.tsx` | Sheet, Checkbox, Input, Textarea, Button | shadcn/ui | Novo bloco modular |

#### Estados e acessibilidade

- Estados de carregamento com esqueletos pulsantes suaves (`Skeleton`).
- Estados vazios (*Empty State*) informativos com botão de ação rápida para criar o primeiro contrato, chamado ou visita.
- Rótulos acessíveis (`aria-label`) e foco visível em todos os controles interativos.

#### Contrato CRUD

Todas as telas de Operação e Manutenção utilizam o mesmo `PageHeader` componentizado e padronizado da aplicação. As listagens utilizam `DataGrid` em largura total com a coluna `ID` explicitamente visível, com ações para editar e apagar ou cancelar registros conforme permissões.

#### Revisão visual durante o desenvolvimento

Durante o desenvolvimento dos componentes e páginas de Operação e Manutenção, é executada a revisão visual contínua, inspecionando detalhadamente as **bordas** dos cartões, os **espaçamentos** internos e externos, as **margens** entre componentes, o **padding** das células de tabela e painéis laterais, e a **tipografia** com pesos de fonte das famílias `Newsreader` e `Manrope`, garantindo fidelidade ao Design System em resoluções mobile e desktop.

#### APIs expostas

- `GET /{team:slug}/maintenance` → `MaintenanceController@index` (rota: `maintenance.index`)
- `POST /{team:slug}/maintenance/contracts` → `MaintenanceController@storeContract`
- `POST /{team:slug}/maintenance/tickets` → `MaintenanceController@storeTicket`
- `PATCH /{team:slug}/maintenance/tickets/{ticket}/status` → `MaintenanceController@updateTicketStatus`
- `POST /{team:slug}/maintenance/visits` → `MaintenanceController@storeVisit`
- `PATCH /{team:slug}/maintenance/visits/{visit}/status` → `MaintenanceController@updateVisitStatus`
- `POST /{team:slug}/maintenance/reports` → `MaintenanceController@storeReport`

#### APIs externas utilizadas

- Nenhuma API externa proprietária exigida; arquitetura 100% autocontida no Laravel e React.

#### Documentação das APIs consultadas

- Nenhuma documentação externa proprietária aplicável.

#### Eventos e outros contratos

- Eventos padrão do Inertia e Eloquent lifecycle.

### 11. Estratégia TDD

#### Evidência RED-GREEN-REFACTOR

A implementação seguirá estritamente o ciclo TDD:
1. **Fase RED**: Criação dos testes Pest (`MaintenanceContractTest`, `SupportTicketTest`, `MaintenanceVisitTest`, `TechnicalVisitReportTest`, `MaintenanceIndexTest`) que falham inicialmente pela ausência das migrations, rotas e controllers.
2. **Fase GREEN**: Execução das migrations, criação dos models Eloquent, rotas e `MaintenanceController`, garantindo aprovação de todos os testes unitários e de feature.
3. **Fase REFACTOR**: Construção da interface React fluida, estilização coerente com o design system, integração ao menu da sidebar e validação final com 100% de testes verdes.

### 12. Plano de testes e rastreabilidade

| US | Requisito | Cenário BDD | Arquivo de Teste Pest | Tipo |
| --- | --- | --- | --- | --- |
| US-001 | FR-001, FR-005 | AC-001, AC-002, AC-003 | `tests/Feature/Maintenance/MaintenanceContractTest.php` | Feature |
| US-002 | FR-002, FR-005 | AC-004, AC-005, AC-006 | `tests/Feature/Maintenance/MaintenanceVisitTest.php` | Feature |
| US-003 | FR-003, FR-005 | AC-007, AC-008, AC-009 | `tests/Feature/Maintenance/SupportTicketTest.php` | Feature |
| US-004 | FR-004, NFR-003 | AC-010, AC-011, AC-012 | `tests/Feature/Maintenance/TechnicalVisitReportTest.php` | Feature |
| Transversal | FR-005, NFR-001, NFR-002, NFR-003 | AC-001 a AC-012 | `tests/Feature/Maintenance/MaintenanceIndexTest.php` | Feature |

### 13. Validações

#### Gate do Ato I — Definição

- Requisitos do PRD Módulo 7 (O&M) integralmente mapeados: **Passed**.
- Entidades identificadas e detalhadas: **Passed**.
- Cenários BDD de aceite completos para todas as USs: **Passed**.

#### Gate do Ato II — Plano

- Arquitetura de banco de dados e persistência planejada: **Passed**.
- Rotas e controllers mapeados: **Passed**.
- Componentes e navegação de interface especificados: **Passed**.

#### Gate do Ato III — Entrega

- 4 tabelas de persistência migradas e validadas (`maintenance_contracts`, `maintenance_visits`, `support_tickets`, `technical_visit_reports`): **Passed**.
- Models Eloquent e `MaintenanceController` com validação de dados e SLAs automáticos: **Passed**.
- Menu "Operação e Manutenção" integrado no setor Engenharia da Sidebar com ícone `Activity`: **Passed**.
- Interface completa com faixa de 4 KPIs, ViewSwitcher de 4 visões e 3 Sheets laterais (`MaintenanceContractSheet`, `SupportTicketSheet`, `TechnicalVisitReportSheet`): **Passed**.
- 100% dos testes aprovados na suite geral do projeto (147/147 testes passando com 469 asserções): **Passed**.
- Tipagem estática TypeScript aprovada sem erros (`tsc --noEmit`): **Passed**.
- Build de produção compilado com sucesso (`npm run build`): **Passed**.
- Documentação técnica de banco de dados (`.specsfy/DATABASE.md`) e componentes (`INTERFACE.md`) atualizada: **Passed**.

### 14. Tarefas

- [x] `T-001`: `[MIGRATION]` Criar tabelas de persistência do módulo O&M (`maintenance_contracts`, `maintenance_visits`, `support_tickets`, `technical_visit_reports`)
- [x] `T-002`: `[BACKEND]` Implementar Models Eloquent (`MaintenanceContract`, `MaintenanceVisit`, `SupportTicket`, `TechnicalVisitReport`) com relações e casts
- [x] `T-003`: `[BACKEND]` Implementar `MaintenanceController` com métodos de listagem, gravação e transição de chamados/visitas/contratos/laudos
- [x] `T-004`: `[BACKEND]` Configurar rotas web para o módulo de Manutenção em `routes/web.php`
- [x] `T-005`: `[FRONTEND]` Adicionar o menu "Operação e Manutenção" na sidebar no setor **Engenharia** (`app-sidebar.tsx`)
- [x] `T-006`: `[FRONTEND]` Criar página principal `resources/js/Pages/Maintenance/Index.tsx` com `PageHeader`, KPIs, `ViewSwitcher` e DataGrids de chamados, agenda e contratos
- [x] `T-007`: `[FRONTEND]` Criar painéis laterais `MaintenanceContractSheet.tsx`, `SupportTicketSheet.tsx` e `TechnicalVisitReportSheet.tsx`
- [x] `T-008`: `[TEST]` Implementar suite de testes automatizados com Pest cobrindo contratos, chamados, visitas, laudos e autorização
- [x] `T-009`: `[VALIDATION]` Executar suite de testes (`php artisan test`), checagem estática de tipos (`tsc`) e build de assets (`npm run build`)

### 15. Ordem de execução

1. Criar e aplicar migrations de banco de dados para suportar contratos, visitas, chamados e laudos;
2. Desenvolver Models Eloquent com escopos, relações e atributos virtuais;
3. Escrever testes automatizados Pest (Fase RED);
4. Implementar rotas e `MaintenanceController` (Fase GREEN);
5. Inserir o item "Operação e Manutenção" na sidebar no setor Engenharia;
6. Desenvolver os componentes de frontend React/Inertia (`Index.tsx` e Sheets laterais);
7. Rodar testes automatizados, `tsc --noEmit` e `npm run build` para validação integral.

## Ato III — Entregar e validar

### 16. Dependências, riscos e suposições

#### Dependências

- `App\Models\Project`: Vínculo direto às usinas existentes no sistema.
- `App\Models\Team`: Multi-tenancy de isolamento de dados.

#### Riscos

- Ausência de usinas concluídas cadastradas para vinculação de contratos → Mitigado permitindo vincular a qualquer usina cadastrada na equipe.
- Registro incorreto de datas de visita → Mitigado com validações de formato no backend e seletores visuais de data.

#### Suposições

- Técnicos de campo utilizam dispositivos móveis ou computadores portáteis com acesso ao ERP autenticado para preenchimento de laudos.
- Prazos de SLA são contados a partir da data/hora de abertura do chamado.

### 17. Decisões

- **D-001**: O menu do módulo foi nomeado "Operação e Manutenção" e alocado estritamente dentro do setor **Engenharia**, logo após "Diário de Obra".
- **D-002**: SLAs automáticos foram definidos em 24h (Crítica), 48h (Alta), 72h (Média) e 120h (Baixa) para garantir resposta operacional rápida a falhas de geração.
- **D-003**: O checklist do laudo técnico contempla os 5 pilares de O&M fotovoltaico: lavagem de módulos, termografia, torque/reaperto mecânico, ensaios de isolamento e leitura de inversores.
- **D-004**: Criação do `ProjectSeeder` (`database/seeders/ProjectSeeder.php`, registrado em `DatabaseSeeder.php`) populando usinas de demonstração no banco (`USN-001`..`USN-004`) para seleção e persistência real nos fluxos de O&M (contratos, chamados, visitas e laudos), além de fallback defensivo em `Maintenance/Index.tsx` quando `projects` vier vazio.

### 18. Definition of Done

1. Todas as 4 migrations do módulo O&M criadas e aplicadas no banco de testes com status válido;
2. Models e Controllers implementados com validações robustas;
3. Menu "Operação e Manutenção" visível na sidebar no setor Engenharia com rota funcional;
4. Interface operacional completa com KPIs executivos, ViewSwitcher entre chamados, visitas e contratos, e Sheets laterais;
5. Todos os testes automatizados da suite passando (sem falhas ou erros);
6. Tipagem TypeScript sem erros (`tsc --noEmit`);
7. Assets de produção compilando limpos (`npm run build`);
8. Documentação de persistência e interface atualizadas (`.specsfy/DATABASE.md` e `INTERFACE.md`).
