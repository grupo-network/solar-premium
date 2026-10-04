# Backlog: Operação e Manutenção (O&M) para Usinas Fotovoltaicas

| Metainformação | Valor |
| --- | --- |
| ID | BACKLOG-0003 |
| Status | Ready |
| Produto | ERP Solar Premium |
| Épico | Fase 2 — Operação e Pós-Obra |
| Funcionalidade | Gestão de Contratos de O&M, Agenda Preventiva, Chamados Corretivos e Relatório Técnico de Visita |
| Tipo | Feature |
| Prioridade | Alta |
| Milestones | M02 |
| Criado em | 2026-10-02 |
| Spec promovida | specs/draft/0003-operacao-e-manutencao/spec.md |

## Ideia original

Inclusão do módulo "Operação e Manutenção" no setor Engenharia da sidebar, permitindo a gestão de contratos de manutenção preventiva/corretiva recorrente vinculados a usinas concluídas, geração de agenda de visitas por técnico, abertura e acompanhamento de chamados corretivos com SLA, e preenchimento de relatório técnico de visita com checklist e fotos.

## Problema percebido

Após a energização e entrega da usina solar, os clientes contratam serviços de manutenção e suporte (O&M). Sem um módulo centralizado no ERP, os contratos recorrentes perdem prazos de renovação, as visitas preventivas (lavagem de módulos, termografia, reaperto de conexões e testes de isolamento) deixam de ser agendadas pontualmente, chamados corretivos abertos por WhatsApp ou telefone ficam sem controle de SLA ou técnico responsável, e os laudos técnicos de visita não são padronizados ou arquivados junto ao histórico do ativo.

## Pessoa afetada ou beneficiada

Engenheiros Responsáveis, Técnicos de O&M em campo, Equipe de Suporte e Atendimento, Gestores de EPC e Clientes Finais proprietários das usinas.

## Resultado ou valor esperado

Módulo "Operação e Manutenção" perfeitamente integrado à barra lateral no setor **Engenharia**, disponibilizando:
1. Gestão e monitoramento de **Contratos de Manutenção Recorrente** vinculados a usinas solares concluídas/operacionais;
2. **Agenda de Visitas Preventivas** gerada a partir da periodicidade contratual com calendário operacional por técnico;
3. Gestão e triagem de **Chamados Corretivos** com controle rigoroso de prioridade, SLA, técnico responsável e status (*Aberto*, *Em Atendimento*, *Resolvido*);
4. **Relatório Técnico de Visita** mobile-friendly com checklist de procedimentos (termografia, lavagem, testes elétricos de isolamento e aperto mecânico), registro fotográfico e conclusão técnica.

## Contexto

Módulo 7 do PRD do ERP Solar Premium, alocado sob a governança da Engenharia Técnica e de Operações, ampliando o ciclo de vida do cliente do pré-venda (CRM) e construção (Projetos/Homologação/RDO) para o pós-venda operacional de longo prazo.

## Referências relacionadas

- PRD do Sistema de Gestão: [prd_sistema_gestao.txt](file:///c:/APPs/solar-premium/prd_sistema_gestao.txt) (Módulo 7 — Operação e Manutenção);
- Matriz de Permissões: [prd_sistema_gestao.txt](file:///c:/APPs/solar-premium/prd_sistema_gestao.txt) (Linhas 201–210);
- Requisitos Não Funcionais (mobile-first, fotos, auditoria): [prd_sistema_gestao.txt](file:///c:/APPs/solar-premium/prd_sistema_gestao.txt) (Linhas 214–221);
- Diretrizes de Design e Interface: [INTERFACE.md](file:///c:/APPs/solar-premium/INTERFACE.md) e [DESIGNSYSTEM.MD](file:///c:/APPs/solar-premium/DESIGNSYSTEM.MD);
- Especificação Fase 1 (Fundação): [specs/completed/0001-sistema-de-gestao-para-epc-fotovoltaico/spec.md](file:///c:/APPs/solar-premium/specs/completed/0001-sistema-de-gestao-para-epc-fotovoltaico/spec.md);
- Especificação Fase 2 (Almoxarifado e Ferramentaria): [specs/review/0002-almoxarifado-e-ferramentaria/spec.md](file:///c:/APPs/solar-premium/specs/review/0002-almoxarifado-e-ferramentaria/spec.md).

## Comportamento esperado

- **Menu de Navegação no Setor Engenharia**:
  - Item "Operação e Manutenção" posicionado no setor **Engenharia** da sidebar após "Diário de Obra", apontando para a rota operacional `${basePrefix}/maintenance`.
- **Visão Geral e Faixa de KPIs Executivos**:
  - Indicadores no topo da página: *Contratos Ativos*, *Visitas Preventivas Agendadas*, *Chamados Corretivos Abertos*, *Taxa de Cumprimento de SLA*.
- **Gestão de Contratos de Manutenção (RF7.1)**:
  - Vínculo direto a uma Usina/Projeto ativa concluída.
  - Campos: Usina vinculada, Periodicidade (*Mensal*, *Trimestral*, *Semestral*, *Anual*), Escopo Contratado (tags de seleção: Lavagem de módulos, Termografia infravermelha, Reaperto mecânico/torque, Testes de isolamento elétrico, Inspeção de inversores), Valor Recorrente (R$), Data de Início e Data de Renovação.
  - Alerta de vencimento próximo (30 dias antes da renovação).
- **Agenda de Manutenção Preventiva (RF7.2)**:
  - Projeção e agendamento de visitas preventivas com base na periodicidade do contrato.
  - Visualização alternável entre Lista e Calendário/Timeline com filtro por Técnico Responsável e status (*Pendente*, *Em Execução*, *Concluída*).
- **Chamados Corretivos (RF7.3)**:
  - Abertura rápida de chamados com vínculo à Usina.
  - Campos: Título/Assunto, Descrição da anomalia relatada pelo cliente, Canal de origem (WhatsApp, Telefone, E-mail, Monitoramento remoto), Gravidade/Prioridade (*Baixa*, *Média*, *Alta*, *Crítica*), Prazo de Resolução (SLA), Técnico Designado e Status (*Aberto*, *Em Atendimento*, *Resolvido*).
  - Pílula luminosa indicando se o chamado está dentro do SLA ou se está em risco/estourado.
- **Relatório Técnico de Visita (RF7.4)**:
  - Registro de visita técnica (seja de ordem preventiva ou corretiva) com suporte a preenchimento ágil.
  - Checklist interativo dos itens inspecionados:
    - [ ] Lavagem e desobstrução dos módulos fotovoltaicos
    - [ ] Termografia em quadros e conexões (pontos quentes)
    - [ ] Reaperto de parafusos e torques estruturais
    - [ ] Medição de resistência de isolamento e aterramento
    - [ ] Teste operacional e leitura de inversores/controladores
  - Medições elétricas registradas (Tensão de circuito aberto Voc, Corrente de curto-circuito Isc, Resistência de isolamento MΩ).
  - Fotos de antes e depois (ou evidências de anomalias).
  - Parecer técnico e assinatura/validação do técnico responsável.

## Regras de negócio

- **RB-001 (Vínculo Obrigatório com Usina)**: Todo contrato de O&M e chamado corretivo deve estar associado a uma Usina/Projeto cadastrada no sistema.
- **RB-002 (Geração de SLA para Chamados)**: Todo chamado corretivo define automaticamente um prazo limite (SLA) de atendimento baseado na gravidade: Crítica (24h), Alta (48h), Média (72h) e Baixa (5 dias úteis).
- **RB-003 (Encerramento de Chamado condicionado ao Laudo)**: A transição de um chamado corretivo para o status *Resolvido* requer o preenchimento ou vinculação de um Relatório Técnico de Visita ou parecer técnico de resolução.
- **RB-004 (Agenda Preventiva Recorrente)**: Ao cadastrar ou renovar um contrato de O&M, o sistema projeta automaticamente os agendamentos preventivos do período contratado.
- **RB-005 (Perfis e Permissões)**: Apenas Administrador, Engenheiro Responsável e equipe de O&M podem gerenciar contratos, abrir chamados e cadastrar visitas. Técnicos de campo podem preencher e submeter seus próprios relatórios de visita.

## Critérios de aceitação

- **AC-001**: O item "Operação e Manutenção" aparece no setor **Engenharia** da sidebar com ícone condizente e navegação para a rota do módulo.
- **AC-002**: É possível cadastrar e editar um contrato de manutenção vinculado a uma usina com escopo, periodicidade e valor definidos.
- **AC-003**: É possível registrar e filtrar chamados corretivos com gravidade, técnico responsável, SLA e status.
- **AC-004**: É possível agendar visitas preventivas e visualizar o calendário/cronograma por técnico.
- **AC-005**: O técnico consegue preencher e salvar o Relatório Técnico de Visita com checklist de itens, medições técnicas e parecer final.

## Dependências

- `App\Modules\Projects`: Vínculo direto às usinas existentes no sistema.
- Modelos e Migrations do módulo O&M: `MaintenanceContract`, `MaintenanceVisit`, `SupportTicket`, `TechnicalVisitReport`.
