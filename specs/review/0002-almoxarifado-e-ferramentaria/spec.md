# Especificação integrada: Almoxarifado e Ferramentaria com Termo de Responsabilidade

| Campo | Valor |
| --- | --- |
| Formato | Specsfy/2.0 |
| ID | SPEC-0002 |
| Slug | 0002-almoxarifado-e-ferramentaria |
| Status | Reviewing |
| Effort | 2 |
| Effort updated at | 2026-10-01 |
| Effort rationale | Implementação da Fase 2 (Operação Completa): dois módulos independentes na sidebar (Almoxarifado e Ferramentaria), catálogo de insumos e ferramentas, movimentações com bloqueio de saldo negativo e destinos múltiplos (Usina, Galpão, Outro), assistente de importação CSV/XLSX, geração de Termo de Responsabilidade em PDF diagramado, baixa digital de devolução e suite de testes Pest. |
| ClickUp Task | |
| Milestones | M02 |
| Definition Gate | Passed |
| Plan Gate | Passed |
| Delivery Gate | Passed |
| Evidence Contract | 1 |
| Interface para pessoas | Sim |
| Atualizada em | 2026-11-29 |

## Ato I — Definir

### 1. Problema e resultado

#### Problema

Em empresas de engenharia e construção (EPC) fotovoltaica, a gestão de insumos elétricos (cabos solares, conectores MC4, disjuntores, eletrocalhas, fixadores) e de equipamentos patrimoniais (alicates crimpadores, torquímetros, megômetros, escadas, furadeiras industriais) sofre com severa descentralização, descontrole de saídas e falta de responsabilização formal das equipes de campo. Materiais são retirados do galpão sem apontamento de destino ou com saldo negativo fictício, impossibilitando apurar o custo real de material aplicado por usina solar. Adicionalmente, ferramentas de alto valor desaparecem ou sofrem avarias sem identificação de custódia, pois não há geração padronizada de termos físicos de entrega com coleta imediata de assinatura do encarregado solicitante.

#### Resultado desejado

Disponibilizar dois módulos operacionais independentes integrados ao Solar Premium ERP:
1. **Almoxarifado** (`/inventory`): Gestão de insumos consumíveis com ID numérico único gerado automaticamente pelo sistema no cadastro (sem SKU manual), cadastro ágil via painel lateral (Sheet) padronizado e importação em lote por planilha (`.csv`) com definição de saldo atual e modelo baixável (`public/exemplo-importacao-insumos.csv`), bloqueio estrito de saldo negativo (< 0), alerta visual de "Estoque Crítico" para itens com quantidade menor ou igual ao estoque mínimo configurado (com suporte a estoque mínimo = 0 para desabilitar alertas) e saídas com débito apropriado para Usinas ativas, Consumo Interno do Galpão ou Outro Fim (com justificativa obrigatória).
2. **Ferramentaria** (`/tools`): Catálogo de ferramentas e equipamentos com ID numérico único gerado automaticamente pelo sistema no cadastro (sem código patrimonial manual) e status operacional (*Disponível*, *Em Campo*, *Em Manutenção*), emissão automática de Termo de Responsabilidade diagramado em PDF para impressão e coleta manual da assinatura física do encarregado no ato da retirada, e rotina de devolução com baixa digital direta no sistema pelo almoxarife com conferência de estado e triagem de avarias.

#### Métricas de sucesso

- **Rastreabilidade de Insumos por Usina**: 100% das saídas de almoxarifado destinadas a obras apropriadas diretamente no centro de custos do respectivo Projeto/Usina.
- **Eliminação de Saldo Negativo**: Zero ocorrências de saídas com quantidade superior ao saldo em estoque (bloqueio transacional de saldo < 0).
- **Formalização de Custódia Patrimonial**: 100% das retiradas de ferramentas amparadas por Termo de Responsabilidade com número sequencial e PDF diagramado gerado para coleta de assinatura física manual.
- **Redução de Extravios e Tempo de Retirada**: Tempo de emissão do termo e impressão do PDF inferior a 60 segundos por retirada no balcão do almoxarifado.

### 2. Research e esclarecimentos

#### Researchs executados

- **R-001**: Análise do modelo operacional de EPC solar e gestão de canteiro → Conclusão: insumos consumíveis exigem baixa por metro/unidade/caixa debitada na usina, enquanto ferramentas demandam rastreio de número patrimonial individual e controle de custódia humana.
- **R-002**: Investigação do fluxo de balcão do almoxarifado e coleta de assinaturas → Conclusão: a dinâmica física do canteiro requer geração instantânea de PDF limpo em A4 para impressão imediata e assinatura manual pelo encarregado que retira o material, dispensando a complexidade burocrática de scan/upload digital obrigatório no ato da baixa.
- **R-003**: Regras de apropriação de materiais e múltiplos destinos → Conclusão: saídas de estoque precisam atender tanto o consumo direto em usinas ativas quanto manutenção interna do galpão da empresa e outros fins com justificativa textual obrigatória.

#### Fontes e contexto consultados

- Documento de Requisitos do Produto: [prd_sistema_gestao.txt](file:///c:/APPs/solar-premium/prd_sistema_gestao.txt) (Módulo 5: Almoxarifado e Ferramentaria);
- Item de Backlog promovido: [specs/backlog/0002-almoxarifado-e-ferramentaria.md](file:///c:/APPs/solar-premium/specs/backlog/0002-almoxarifado-e-ferramentaria.md);
- Respostas confirmadas pelo usuário: [.specsfy/USER-PROFILE.md](file:///c:/APPs/solar-premium/.specsfy/USER-PROFILE.md);
- Especificação da Fase 1 (Fundação): [specs/completed/0001-sistema-de-gestao-para-epc-fotovoltaico/spec.md](file:///c:/APPs/solar-premium/specs/completed/0001-sistema-de-gestao-para-epc-fotovoltaico/spec.md);
- Diretrizes de Design e Interface: [INTERFACE.md](file:///c:/APPs/solar-premium/INTERFACE.md) e [DESIGNSYSTEM.MD](file:///c:/APPs/solar-premium/DESIGNSYSTEM.MD);
- Mapa de persistência: [.specsfy/DATABASE.md](file:///c:/APPs/solar-premium/.specsfy/DATABASE.md).

#### Documentação consultada

- Laravel 12.x / Octane: transações de banco de dados (`DB::transaction`), locks pessimistas (`lockForUpdate`) para prevenção de saldo concorrente negativo e geração de respostas em alta performance;
- ISO 32000-1 / Geração de PDF estruturado: renderização rápida de layout A4 corporativo com cabeçalho da empresa, tabela de ativos e linhas pontilhadas de assinatura física;
- React 19 + Inertia.js v3: gerenciamento de formulários ágeis via Sheet lateral, grids de dados em largura total e feedback visual instantâneo.

#### Artefatos de pesquisa armazenados

- `specs/draft/0002-almoxarifado-e-ferramentaria/research/prd/`: Snapshot de requisitos do PRD Módulo 5 (Almoxarifado e Ferramentaria);
- `specs/draft/0002-almoxarifado-e-ferramentaria/research/termo-responsabilidade/`: Modelo padrão de layout corporativo para Termo de Responsabilidade e Custódia de Equipamentos.

#### Dúvidas respondidas

- **Q1**: Qual é o foco prioritário desta fase? → **A**: Módulo 5 — Almoxarifado e Ferramentaria (Patrimônio).
- **Q2**: Como deve funcionar a emissão do Termo de Responsabilidade? → **A**: O almoxarife faz o lançamento no sistema, que gera automaticamente um PDF diagramado do Termo de Responsabilidade com os materiais/ferramentas retirados, pronto para imprimir e coletar a assinatura física manual do encarregado no balcão.
- **Q3**: Como deve ser realizada a devolução das ferramentas? → **A**: O almoxarife realiza a baixa digital direta no sistema ao receber fisicamente os itens, informando estado de conservação (íntegro ou avariado). A folha assinada fica arquivada fisicamente em pasta da empresa, sem exigência de scan ou upload digital no sistema.
- **Q4**: É necessário controle e alerta de calibração periódica nesta fase? → **A**: Não, calibração periódica de instrumentos fica expressamente fora de escopo nesta versão e postergada para evolução futura.
- **Q5**: Como estruturar a navegação dos módulos na interface? → **A**: Dois módulos separados e independentes na barra lateral: **Almoxarifado** (`/inventory`) para insumos consumíveis e **Ferramentaria** (`/tools`) para ativos patrimoniais e termos.
- **Q6**: Como tratar saldos de estoque e alertas de nível mínimo? → **A**: Bloqueio rígido de saldo negativo (< 0); exibição de badges coloridos de atenção ("Estoque Crítico") na tabela e nos KPIs sempre que quantidade for menor ou igual ao estoque mínimo. Estoque mínimo configurado com valor 0 não gera alertas.
- **Q7**: Quais destinos são permitidos para saídas de materiais? → **A**: Usinas ativas (apropriando o custo ao projeto), Consumo Interno do Galpão da empresa, ou Outro Fim (com preenchimento de justificativa textual obrigatória no momento do lançamento).
- **Q8**: Como deve ser feita a carga e o cadastro inicial de insumos e ferramentas? → **A**: Cadastro individual ágil em tela via Sheet lateral acompanhado de assistente de importação em lote por planilha (`.csv` ou `.xlsx`).

#### Dúvidas abertas

- Nenhuma dúvida bloqueante em aberto.

### 3. Escopo e atores

#### Incluído

- **Módulo de Almoxarifado (`/inventory`)**:
  - Cadastro de insumos consumíveis com ID numérico único gerado automaticamente pelo sistema (sem SKU manual), descrição, categoria, unidade de medida, custo unitário médio e estoque mínimo;
  - Assistente de importação em lote via planilha (`.csv`) com suporte a saldo atual (`current_quantity`), validação de cabeçalhos, pré-visualização e download de arquivo modelo (`public/exemplo-importacao-insumos.csv`);
  - Lançamento de entradas com fornecedor, nota fiscal, quantidade e custo unitário;
  - Lançamento de saídas com bloqueio transacional de saldo negativo (< 0);
  - Seleção de destino da saída: Usina ativa (apropriação de custo ao projeto), Consumo Interno do Galpão, ou Outro Fim (com justificativa textual obrigatória);
  - Indicadores e badges visuais de "Estoque Crítico" na tabela e nos KPIs para itens com `quantidade <= estoque_mínimo` (com mínimo = 0 sem alerta).
- **Módulo de Ferramentaria (`/tools`)**:
  - Cadastro de ferramentas e equipamentos com ID numérico único gerado automaticamente pelo sistema (sem código patrimonial manual), nome, categoria, número de série e status (*Disponível*, *Em Campo*, *Em Manutenção*);
  - Criação de Termo de Retirada com seleção de encarregado solicitante, usina/destino e seleção de ferramentas disponíveis;
  - Geração automática e download de Termo de Responsabilidade em PDF formatado para impressão A4 com dados da empresa, solicitante, itens e campos para assinaturas manuais;
  - Transição automática dos itens retirados para o status "Em Campo" e bloqueio de reatribuição concomitante;
  - Rotina de devolução e baixa digital direta no sistema pelo almoxarife com conferência de integridade (*Íntegro* ou *Avariado*) e encaminhamento automático para manutenção quando danificado.

#### Fora de escopo

- Monitoramento e bloqueio de calibração periódica de instrumentos técnicos (postergado para versão futura);
- Requisições automáticas casadas de compras (escopo futuro do Módulo 4 de Suprimentos);
- Rastreamento por RFID, tags ativas ou leitura de código de barras por câmera no balcão;
- Exigência de upload ou digitalização da folha física assinada pelo encarregado na baixa da devolução.

#### Atores

- **Almoxarife**: Operador principal do almoxarifado e ferramentaria; realiza cadastros, entradas, saídas, emissão de termos em PDF e baixa digital de devoluções.
- **Encarregado de Obra**: Solicitante da retirada de insumos e ferramentas; comparece ao almoxarifado, confere os itens e assina manualmente o Termo de Responsabilidade impresso.
- **Engenheiro Responsável**: Consulta apropriação de materiais e ferramentas alocadas nas usinas sob sua responsabilidade técnica.
- **Administrador**: Acesso irrestrito a configurações de estoque, exclusões, relatórios de consumo e histórico completo de movimentações.

### 4. Princípios e restrições do projeto

- **PR-001 (Independência Modular na Navegação)**: Almoxarifado (`/inventory`) e Ferramentaria (`/tools`) devem residir em rotas e itens de menu distintos na barra lateral, respeitando as responsabilidades de consumo versus custódia patrimonial.
- **PR-002 (Invariante de Estoque Não Negativo)**: Nenhuma operação de saída de insumo pode resultar em quantidade de estoque inferior a zero. Todas as baixas devem ser executadas sob transação atômica com trava de concorrência.
- **PR-003 (Apropriação e Rastreabilidade de Destinos)**: Toda saída de estoque deve pertencer a uma Usina ativa, Consumo Interno do Galpão ou Outro Fim devidamente justificado.
- **PR-004 (Custódia Patrimonial com Termo Físico)**: A posse de ferramentas de campo exige formalização em Termo de Responsabilidade numerado com via impressa e assinatura manual coletada no ato da retirada.
- **PR-005 (Baixa Digital sem Burocracia Impeditiva)**: A conferência de retorno é realizada diretamente na interface pelo almoxarife, registrando avarias sem exigir digitalização da via física assinada.

### 5. Histórias de usuário

#### US-001 — Gestão de Insumos, Controle de Saldo e Bloqueio Não Negativo (P1)

Como Almoxarife, quero cadastrar insumos consumíveis, definir estoque mínimo, registrar entradas e realizar saídas com bloqueio de saldo negativo, para manter o inventário rigorosamente acurado e receber alertas visuais de reposição.

**Por que P1**: É o núcleo do controle físico de materiais; sem a trava de saldo negativo e o inventário de insumos, a empresa opera no escuro e acumula furos de estoque.
**Teste independente**: Cadastrar um insumo com saldo 10 e mínimo 5, tentar dar saída de 12 (verificar bloqueio 422), dar saída de 6 (verificar saldo 4 e badge "Estoque Crítico"), e cadastrar item com mínimo 0 verificando ausência de alerta.
**Requisitos**: FR-001, NFR-001, NFR-002

#### US-002 — Destinos de Movimentação e Apropriação de Custo por Usina (P1)

Como Almoxarife e Gestor de Projetos, quero registrar saídas de materiais indicando se o destino é uma Usina ativa, Consumo Interno do Galpão ou Outro Fim com justificativa, para apropriar com exatidão o custo de materiais aplicados a cada obra.

**Por que P1**: Permite alimentar o custo real de materiais por usina solar e rastrear insumos aplicados em manutenção interna ou outros fins.
**Teste independente**: Realizar saída de 100m de cabo solar vinculada à Usina "Sol de Maria 500kWp", verificar débito no estoque e registro do custo acumulado na usina; realizar saída com destino "Outro" sem justificativa e conferir erro de validação.
**Requisitos**: FR-002, NFR-001, NFR-002

#### US-003 — Catálogo Patrimonial de Ferramentas e Emissão de Termo de Responsabilidade em PDF (P1)

Como Almoxarife, quero cadastrar ferramentas patrimoniais e gerar o Termo de Responsabilidade em PDF diagramado ao entregar ferramentas ao encarregado, para imprimir o documento e coletar a assinatura física manual no ato da retirada.

**Por que P1**: Protege o patrimônio da empresa contra perdas e extravios, estabelecendo a custódia jurídica e física clara de ferramentas de alto valor.
**Teste independente**: Selecionar ferramentas disponíveis, escolher o encarregado e a usina de destino, emitir o termo, validar a transição dos itens para status "Em Campo" e gerar o arquivo PDF diagramado para impressão.
**Requisitos**: FR-003, NFR-001, NFR-003

#### US-004 — Devolução, Baixa Digital de Ferramental e Controle de Avarias (P1)

Como Almoxarife, quero registrar no sistema a devolução física de ferramentas conferindo seu estado de integridade, para retornar ferramentas íntegras a "Disponível" e direcionar itens danificados para "Em Manutenção" com registro de avaria.

**Por que P1**: Garante que ferramentas danificadas em campo não sejam liberadas para novas equipes sem reparo técnico prévio e encerra formalmente a custódia do encarregado.
**Teste independente**: Acessar um termo ativo com 2 ferramentas, realizar a baixa devolvendo a ferramenta 1 como "Íntegra" (retornando a Disponível) e a ferramenta 2 como "Avariada" com relatório de dano (transitando para Em Manutenção).
**Requisitos**: FR-004, NFR-001, NFR-002, NFR-003

### 6. Cenários BDD de aceite

#### AC-001 — Cadastro ágil de insumos e importação em lote por planilha

**Cobre**: US-001, FR-001, NFR-002

```gherkin
@US-001 @FR-001 @NFR-002 @AC-001
Feature: Cadastro e carga de insumos no almoxarifado

  Scenario: Almoxarife cadastra insumo individual via painel lateral
    Given que o usuário autenticado possui perfil com acesso ao Almoxarifado
    When ele abrir o painel lateral de novo insumo informando descrição "Cabo Solar 6mm Preto", unidade "m", custo unitário 4.50 e estoque mínimo 50
    Then o sistema gera automaticamente um ID numérico único para o insumo e o persiste com quantidade atual inicial 0
    And aparece na listagem do Almoxarifado pronto para movimentações

  Scenario: Almoxarife importa lote de insumos a partir de planilha CSV com saldo atual
    Given um arquivo "inventario_inicial.csv" contendo 15 insumos com cabeçalhos válidos incluindo saldo atual
    When o almoxarife acionar o assistente de importação em lote
    Then o sistema processa o arquivo criando os 15 insumos em massa com IDs numéricos únicos e os respectivos saldos atuais informados
    And exibe os insumos importados na listagem com os saldos definidos
```

#### AC-002 — Bloqueio estrito de saída com saldo insuficiente

**Cobre**: US-001, FR-001, NFR-002

```gherkin
@US-001 @FR-001 @NFR-002 @AC-002
Feature: Invariante de estoque não negativo

  Scenario: Almoxarife tenta lançar saída maior que o saldo em estoque
    Given que o insumo "Conector MC4 Par" possui saldo atual de 25 unidades
    When o almoxarife tentar registrar uma saída de 30 unidades
    Then o sistema bloqueia a transação com código HTTP 422
    And apresenta mensagem informando que o saldo disponível de 25 unidades é insuficiente
    And o saldo do insumo permanece inalterado em 25 unidades
```

#### AC-003 — Alerta visual de estoque crítico quando quantidade <= mínimo configurado

**Cobre**: US-001, FR-001, NFR-001

```gherkin
@US-001 @FR-001 @NFR-001 @AC-003
Feature: Alerta visual de estoque mínimo e reposição

  Scenario: Saldo do insumo atinge ou fica abaixo do estoque mínimo
    Given um insumo "Disjuntor DC 32A" com estoque mínimo configurado de 10 unidades
    When o saldo atual cair para 8 unidades após uma saída
    Then a linha do insumo exibe badge colorido "Estoque Crítico"
    And o contador do card de KPI "Itens Críticos" no topo da página é incrementado

  Scenario: Insumo com estoque mínimo igual a zero não exibe alerta
    Given um insumo "Fita Isolante de Alta Tensão" com estoque mínimo configurado de 0 unidades
    When a quantidade atual atingir 0 unidades
    Then o sistema não exibe o badge de "Estoque Crítico" para este insumo
    And ele não é contabilizado no KPI de itens críticos
```

#### AC-004 — Saída de insumos com apropriação direta para usina ativa

**Cobre**: US-002, FR-002, NFR-002

```gherkin
@US-002 @FR-002 @NFR-002 @AC-004
Feature: Apropriação de materiais para usina ativa

  Scenario: Saída de cabos solares vinculada a projeto em andamento
    Given uma usina ativa "Usina Boa Vista 1MWp" e o insumo "Cabo Solar 10mm" com saldo 500m a R$ 7,00/m
    When o almoxarife registrar a saída de 200m selecionando destino "Usina Ativa" e o projeto "Usina Boa Vista"
    Then o saldo do insumo é reduzido para 300m
    And é registrado um custo de materiais de R$ 1.400,00 apropriado ao projeto
    And a movimentação fica visível no extrato histórico do almoxarifado
```

#### AC-005 — Saída de insumos para consumo interno do galpão ou outro fim com justificativa

**Cobre**: US-002, FR-002, NFR-001

```gherkin
@US-002 @FR-002 @NFR-001 @AC-005
Feature: Destinos internos e gerais de movimentação de insumos

  Scenario: Saída para consumo interno do galpão da empresa
    Given o insumo "Lâmpada LED Industrial" com saldo de 20 unidades
    When o almoxarife registrar a saída de 4 unidades com destino "Consumo Interno / Galpão"
    Then o sistema efetiva a saída debitando 4 unidades sem exigir vínculo com projeto
    And registra a movimentação como consumo predial interno

  Scenario: Saída para outro fim com justificativa preenchida
    Given o insumo "Abraçadeira de Nylon" com saldo de 100 pacotes
    When o almoxarife selecionar destino "Outro Fim" e justificar "Cessão emergencial em comodato à empresa parceira"
    Then a saída é confirmada com sucesso gravando a justificativa textual informada
```

#### AC-006 — Rejeição de saída para outro fim sem preenchimento da justificativa

**Cobre**: US-002, FR-002, NFR-001

```gherkin
@US-002 @FR-002 @NFR-001 @AC-006
Feature: Validação de justificativa em destinos extraordinários

  Scenario: Tentativa de saída para outro fim com justificativa em branco
    Given o formulário de saída de insumos aberto
    When o almoxarife selecionar a opção de destino "Outro Fim" e deixar a justificativa vazia
    Then o sistema bloqueia a submissão exibindo erro de campo obrigatório
    And nenhuma movimentação de estoque é gravada
```

#### AC-007 — Geração do Termo de Responsabilidade em PDF diagramado para assinatura manual

**Cobre**: US-003, FR-003, NFR-003

```gherkin
@US-003 @FR-003 @NFR-003 @AC-007
Feature: Emissão de Termo de Responsabilidade em PDF

  Scenario: Almoxarife emite termo de retirada para encarregado de campo
    Given as ferramentas "#1 - Alicate Crimpador MC4" e "#2 - Torquímetro 10-60Nm" com status "Disponível"
    When o almoxarife selecionar o encarregado "Marcos Silva", o destino "Usina Sol Nascente" e confirmar a retirada
    Then o sistema gera o Termo de Responsabilidade com número sequencial único
    And gera e faz o download imediato do arquivo PDF diagramado no formato corporativo da empresa
    And o documento impresso contém dados do solicitante, tabela dos itens com coluna "ID", termo de guarda e campo para assinatura manual
```

#### AC-008 — Atualização de status da ferramenta para "Em Campo" na retirada

**Cobre**: US-003, FR-003, NFR-003

```gherkin
@US-003 @FR-003 @NFR-003 @AC-008
Feature: Transição de status operacional na retirada de ferramentas

  Scenario: Ferramenta retirada transita automaticamente para custódia de campo
    Given a ferramenta "#3 - Megômetro Digital" com status "Disponível"
    When a ferramenta for incluída em um Termo de Responsabilidade emitido
    Then seu status operacional transita imediatamente para "Em Campo"
    And a ferramenta registra o encarregado solicitante e o número do termo ativo vinculado
```

#### AC-009 — Bloqueio de inclusão de ferramenta já em uso em novo termo de retirada

**Cobre**: US-003, FR-003, NFR-001

```gherkin
@US-003 @FR-003 @NFR-001 @AC-009
Feature: Restrição de reatribuição concomitante de ferramenta sob custódia

  Scenario: Tentativa de retirar ferramenta já alocada em outro termo ativo
    Given a ferramenta "#1 - Alicate Crimpador MC4" com status "Em Campo" sob o termo "TR-2026-0001"
    When outro usuário tentar selecionar a ferramenta "#1" para um novo termo
    Then o sistema bloqueia a seleção indicando que o ativo está indisponível
    And informa o número do termo e o encarregado que detém a custódia atual
```

#### AC-010 — Baixa digital de devolução de ferramentas com estado íntegro

**Cobre**: US-004, FR-004, NFR-001

```gherkin
@US-004 @FR-004 @NFR-001 @AC-010
Feature: Baixa digital direta no retorno de ferramentas

  Scenario: Encarregado devolve ferramentas íntegras no balcão do almoxarifado
    Given um termo ativo contendo a ferramenta "#2 - Torquímetro" em status "Em Campo"
    When o almoxarife registrar a devolução no sistema marcando o estado "Íntegro"
    Then a ferramenta retorna imediatamente ao status "Disponível"
    And o termo de responsabilidade registra a baixa do item com data e identificação do almoxarife
    And o sistema não exige digitalização nem upload da via física assinada
```

#### AC-011 — Baixa digital com registro de avaria e direcionamento para manutenção

**Cobre**: US-004, FR-004, NFR-002

```gherkin
@US-004 @FR-004 @NFR-002 @AC-011
Feature: Triagem de avarias no retorno de ferramentas

  Scenario: Ferramenta avariada na obra é encaminhada para manutenção
    Given a ferramenta "#4 - Furadeira Martelete" em campo sob termo de retirada
    When o almoxarife registrar a devolução marcando o estado "Avariado" com a observação "Gatilho com mal contato"
    Then o status da ferramenta transita para "Em Manutenção"
    And o relatório de avaria e notas ficam gravados no histórico do ativo
    And a ferramenta fica bloqueada para novas retiradas até liberação de manutenção
```

#### AC-012 — Auditoria e rastreabilidade com arquivo físico de vias assinadas

**Cobre**: US-004, FR-004, NFR-003

```gherkin
@US-004 @FR-004 @NFR-003 @AC-012
Feature: Auditoria de termos e custódia patrimonial

  Scenario: Consulta de histórico de termos emitidos e baixados
    Given um histórico de termos de responsabilidade no módulo de Ferramentaria
    When o gestor ou almoxarife consultar a listagem de termos
    Then o sistema exibe status de cada termo (Ativo, Baixado, Parcial), data de emissão, encarregado e usina
    And permite visualizar os detalhes e reimprimir a via do termo original caso necessário
```

### 7. Requisitos

#### Funcionais

- **FR-001**: O sistema deve gerenciar o catálogo de insumos consumíveis com ID numérico único gerado automaticamente pelo sistema (sem exigência de SKU manual), descrição, categoria, unidade de medida, custo unitário, saldo atual e estoque mínimo, permitindo cadastro individual via painel lateral (Sheet) e importação em lote via planilha (`.csv`) com suporte a definição do saldo atual, bloqueando rigidamente saídas que resultem em saldo negativo (< 0) e exibindo badge de alerta visual "Estoque Crítico" na tabela e nos KPIs quando `quantidade <= estoque_mínimo` (com mínimo = 0 desabilitando alertas).
- **FR-002**: O sistema deve registrar movimentações de estoque com tipificação clara (Entrada ou Saída), suportando seleção estrita de destino: Usina ativa (apropriando o custo ao respectivo Projeto/Usina), Consumo Interno do Galpão da empresa, ou Outro Fim acompanhado obrigatoriamente de justificativa textual.
- **FR-003**: O sistema deve gerenciar o catálogo de ferramentas e equipamentos com ID numérico único gerado automaticamente pelo sistema (sem exigência de código patrimonial manual), descrição, categoria, número de série e status operacional (*Disponível*, *Em Campo*, *Em Manutenção*), emitindo automaticamente Termo de Responsabilidade diagramado em PDF para coleta física de assinatura manual do encarregado no balcão e transitando os itens para "Em Campo".
- **FR-004**: O sistema deve viabilizar a baixa digital direta de ferramentas devolvidas pelo almoxarife com conferência de estado (*Íntegro* ou *Avariado*), retornando itens íntegros para "Disponível" e direcionando itens avariados para "Em Manutenção" com registro de notas de avaria, permitindo que a via física assinada seja arquivada em pasta física sem exigência de scan/upload no sistema.

#### Não funcionais

- **NFR-001**: Segurança e Autorização RBAC. Perfis operacionais autorizados (Almoxarife e Administrador) têm permissão para cadastrar insumos, movimentar estoque, emitir e baixar termos; Encarregados de obra figuram apenas como solicitantes/detentores de custódia e não realizam movimentações de saldo diretamente. **Verificação**: Testes automatizados de autorização e inspeção de rotas com perfis distintos.
- **NFR-002**: Desempenho e Integridade Transacional. Todas as operações de entrada, saída e baixa de termos devem ser executadas sob transações atômicas de banco de dados (`DB::transaction`) com lock pessimista (`lockForUpdate`), garantindo integridade estrita de saldos contra concorrência e respostas de API em menos de 200ms. **Verificação**: Testes de concorrência simulada via Pest PHP e medição de latência das requisições.
- **NFR-003**: Usabilidade e Documentação Física. O Termo de Responsabilidade deve ser gerado no formato PDF ISO 32000-1 A4 padronizado da empresa, pronto para impressão limpa em 1 página com cabeçalho, dados do solicitante, tabela de ferramentas, declaração de custódia e campos para assinaturas manuais do almoxarife e encarregado. **Verificação**: Teste automatizado de geração de PDF validando estrutura, cabeçalho e integridade do arquivo gerado.

#### Erros e casos-limite

- Tentativa de saída de insumo com quantidade maior que o saldo atual → O sistema bloqueia a operação retornando HTTP 422 com mensagem amigável indicando o saldo máximo disponível.
- Tentativa de saída com destino "Outro Fim" sem preencher o campo de justificativa → O sistema rejeita o formulário com validação de campo obrigatório.
- Tentativa de incluir ferramenta já em campo ou em manutenção em novo termo → O sistema impede a seleção e informa o termo ou ordem de serviço vinculada.
- Arquivo de importação em lote CSV com formato inválido ou colunas faltantes → O sistema valida o arquivo na pré-visualização e aponta os erros nas linhas sem persistir dados inconsistentes.
- Tentativa de baixa de termo por usuário sem permissão de almoxarifado → O sistema retorna HTTP 403 Forbidden.

## Ato II — Projetar e provar

### 8. Plano técnico

#### Contexto existente

O Solar Premium ERP está edificado sobre Laravel 12 rodando sob Laravel Octane com Open Swoole (`--server=swoole`), frontend em React 19 + Inertia.js v3 com TypeScript, Tailwind CSS v4 e componentes Radix UI via shadcn/ui e ReUI. O banco de dados PostgreSQL 15+ é gerenciado no Supabase via pooler de transação (PgBouncer). A Fase 1 entregou os módulos de Projetos/Usinas, CRM, Homologação e Obras (RDO) com suite de 122 testes Pest verdes.

#### Arquitetura e módulos

Criação do módulo `App\Modules\Inventory` e `App\Modules\Tooling`:
- `App\Modules\Inventory`: Controla catálogo de insumos consumíveis (`InventoryItem`), movimentações de estoque (`InventoryMovement`), cálculo de saldo não negativo, apropriação de custos por projeto e importador em lote.
- `App\Modules\Tooling`: Controla catálogo patrimonial de ferramentas (`Tool`), emissão de termos de responsabilidade (`ResponsibilityTerm`), itens vinculados (`ResponsibilityTermItem`), gerador de PDF de termo (`ResponsibilityTermPdfGenerator`) e rotina de devolução e baixa digital de avarias.

#### Migrations

1. `2026_10_01_000001_create_inventory_items_table.php`: Tabela `inventory_items` inicial com `id`, `code`, `description`, `category`, `unit`, `current_quantity`, `minimum_quantity`, `average_unit_cost`, `notes`, `timestamps`.
2. `2026_10_01_000002_create_inventory_movements_table.php`: Tabela `inventory_movements` com `id`, `inventory_item_id`, `user_id`, `type` (`entry`, `exit`), `quantity`, `unit_cost`, `total_cost`, `destination_type` (`project`, `internal`, `other`), `project_id` (nullable), `other_destination_notes` (nullable), `supplier` (nullable), `invoice_number` (nullable), `timestamps`.
3. `2026_10_01_000003_create_tools_table.php`: Tabela `tools` inicial com `id`, `patrimony_code`, `name`, `category`, `serial_number` (nullable), `status` (`available`, `in_field`, `maintenance`), `current_holder_id` (nullable), `current_responsibility_term_id` (nullable), `notes` (nullable), `timestamps`.
4. `2026_10_01_000004_create_responsibility_terms_table.php`: Tabela `responsibility_terms` com `id`, `term_number` (unique), `issuer_id`, `requester_id` (nullable), `requester_name`, `requester_document` (nullable), `destination_type` (`project`, `internal`, `other`), `project_id` (nullable), `destination_notes` (nullable), `issued_at`, `expected_return_at` (nullable), `status` (`active`, `returned`, `partial`), `pdf_path` (nullable), `notes` (nullable), `timestamps`.
5. `2026_10_01_000005_create_responsibility_term_items_table.php`: Tabela `responsibility_term_items` com `id`, `responsibility_term_id`, `tool_id`, `status` (`in_field`, `returned_intact`, `returned_damaged`), `returned_at` (nullable), `damage_notes` (nullable), `timestamps`.
6. `2026_11_25_000001_remove_sku_and_patrimony_code_from_inventory_and_tools_tables.php`: Remove índices únicos e colunas `inventory_items.code` e `tools.patrimony_code`, consolidando `id` como identificador numérico único automático.

#### Models

- `App\Modules\Inventory\Models\InventoryItem`: Insumo consumível. Métodos: `hasCriticalStock()`, `movements()`.
- `App\Modules\Inventory\Models\InventoryMovement`: Movimentação de estoque. Relações: `item()`, `user()`, `project()`.
- `App\Modules\Tooling\Models\Tool`: Ferramenta patrimonial. Métodos: `isAvailable()`, `isInField()`, `currentTerm()`.
- `App\Modules\Tooling\Models\ResponsibilityTerm`: Termo de custódia. Relações: `issuer()`, `requester()`, `project()`, `items()`.
- `App\Modules\Tooling\Models\ResponsibilityTermItem`: Item do termo. Relações: `term()`, `tool()`.

#### Controllers e casos de uso

- `App\Modules\Inventory\Controllers\InventoryItemController`: Hidratação da página principal com dados reais do banco (`page`), listagem com busca por ID numérico/descrição/categoria, criação e edição via Sheet (`store`, `update`) e importação em lote com saldo atual (`import` via `POST /api/inventory/import`).
- `App\Modules\Inventory\Controllers\InventoryMovementController`: Lançamento de entradas e saídas atômicas com bloqueio de saldo negativo e apropriação.
- `App\Modules\Tooling\Controllers\ToolController`: Catálogo de ferramentas com busca por ID numérico/nome/série, triagem por status operacional e criação/edição sem código patrimonial manual.
- `App\Modules\Tooling\Controllers\ResponsibilityTermController`: Emissão de termo de retirada, geração do PDF de impressão, listagem de termos e baixa digital de devolução.

#### Views e experiência

- `resources/js/pages/Inventory/Index.tsx`: Tela de Almoxarifado com PageHeader executivo, 4 `InsightCard`s de resumo (Total de Insumos, Saldo Total, Estoque Crítico, Valor Total em Estoque), DataGrid de insumos com coluna `ID` (`#id`) e badges, botões "Novo Insumo" (Sheet), "Registrar Movimentação" (Sheet) e "Importar Planilha" (Dialog com suporte a `current_quantity` e arquivo modelo `public/exemplo-importacao-insumos.csv`).
- `resources/js/pages/Tooling/Index.tsx`: Tela de Ferramentaria com PageHeader, 4 `InsightCard`s (Total de Ativos, Disponíveis, Em Campo, Em Manutenção), DataGrid de ferramentas com coluna `ID` (`#id`) e pílulas de status, botões "Nova Ferramenta" (Sheet), "Novo Termo de Retirada" (Sheet com seleção múltipla e emissão de PDF) e aba/modal de "Baixa de Devolução".

#### Queries e repositórios

- `InventoryRepository`: Queries otimizadas com contadores agregados, cálculo de valor de inventário e detecção de itens com `current_quantity <= minimum_quantity AND minimum_quantity > 0`.
- `ToolRepository`: Consultas agrupadas por status operacional e histórico de custódia.

#### Jobs e processamento assíncrono

- `ProcessInventoryBatchImportJob`: Processamento assíncrono de planilhas de importação de grande porte para evitar timeout de requisição.

#### Estrutura de arquivos

```text
specs/draft/0002-almoxarifado-e-ferramentaria/
  spec.md
  research/
app/
  Modules/
    Inventory/
      Controllers/
      Models/
      Services/
    Tooling/
      Controllers/
      Models/
      Services/
resources/
  js/
    Pages/
      Inventory/
        Index.tsx
        InventoryItemSheet.tsx
        InventoryMovementSheet.tsx
        InventoryImportModal.tsx
      Tooling/
        Index.tsx
        ToolSheet.tsx
        ResponsibilityTermSheet.tsx
        ToolReturnModal.tsx
tests/
  Feature/
    InventoryManagementTest.php
    InventoryMovementDestinationTest.php
    ToolPatrimonyTest.php
    ResponsibilityTermPdfTest.php
```

### 9. Modelo de dados

#### Entidades

| Entidade | Identidade | Atributos e regras | Relações |
| --- | --- | --- | --- |
| `InventoryItem` | `id: bigint` | ID numérico único gerado automaticamente pelo sistema, `description: string`, `category: string`, `unit: string`, `current_quantity: decimal(12,2) >= 0`, `minimum_quantity: decimal(12,2) >= 0`, `average_unit_cost: decimal(12,2)` | HasMany InventoryMovements |
| `InventoryMovement` | `id: bigint` | `inventory_item_id: foreignId`, `user_id: foreignId`, `type: enum(entry, exit)`, `quantity: decimal(12,2) > 0`, `unit_cost: decimal(12,2)`, `destination_type: enum(project, internal, other)`, `project_id: foreignId nullable`, `other_destination_notes: text nullable` | BelongsTo InventoryItem, BelongsTo User, BelongsTo Project (se project) |
| `Tool` | `id: bigint` | ID numérico único gerado automaticamente pelo sistema, `name: string`, `category: string`, `serial_number: string nullable`, `status: enum(available, in_field, maintenance)`, `current_holder_id: foreignId nullable`, `current_responsibility_term_id: foreignId nullable` | BelongsTo User (holder), BelongsTo ResponsibilityTerm (current), HasMany ResponsibilityTermItems |
| `ResponsibilityTerm` | `id: bigint` | `term_number: string unique`, `issuer_id: foreignId`, `requester_id: foreignId nullable`, `requester_name: string`, `requester_document: string nullable`, `destination_type: enum(project, internal, other)`, `project_id: foreignId nullable`, `issued_at: timestamp`, `status: enum(active, returned, partial)` | BelongsTo User (issuer), BelongsTo User (requester), BelongsTo Project, HasMany ResponsibilityTermItems |
| `ResponsibilityTermItem` | `id: bigint` | `responsibility_term_id: foreignId`, `tool_id: foreignId`, `status: enum(in_field, returned_intact, returned_damaged)`, `returned_at: timestamp nullable`, `damage_notes: text nullable` | BelongsTo ResponsibilityTerm, BelongsTo Tool |

#### Estados e transições

| Entidade | Estado atual | Evento | Próximo estado | Invariantes |
| --- | --- | --- | --- | --- |
| `InventoryItem` | Saldo S | Lançamento de Entrada Q | Saldo S + Q | Q > 0, atualiza custo médio ponderado |
| `InventoryItem` | Saldo S | Lançamento de Saída Q | Saldo S - Q | Exige S - Q >= 0 (bloqueio rígido de saldo negativo) |
| `Tool` | Disponível | Emissão de Termo de Retirada | Em Campo | Apenas ferramentas Disponíveis podem ser incluídas no termo |
| `Tool` | Em Campo | Baixa de Devolução Íntegra | Disponível | Encerra vínculo do termo com o item |
| `Tool` | Em Campo | Baixa de Devolução Avariada | Em Manutenção | Exige preenchimento de notas de avaria |
| `Tool` | Em Manutenção | Conclusão de Reparo Técnico | Disponível | Registra data de liberação técnica |
| `ResponsibilityTerm` | Ativo | Devolução parcial dos itens | Parcial | Pelo menos 1 item continua em campo |
| `ResponsibilityTerm` | Ativo / Parcial | Devolução total dos itens | Baixado | Todos os itens vinculados foram conferidos |

#### Migração e retenção

- Migrations estruturadas em ordem sequencial com integridade referencial por foreign keys cascade/restrict;
- Movimentações de estoque e termos de responsabilidade possuem retenção perpétua para efeitos de auditoria fiscal e contábil.

### 10. Interfaces e contratos

#### Interface para pessoas

- **Há interface para pessoas**: Sim. Aplicação web com interfaces responsivas voltadas para desktop do almoxarifado (controle de saldo, cadastro, emissão de termos e impressão de PDF) e compatibilidade com tablets e dispositivos móveis para conferência em balcão.

#### Stack e convenções de interface

- Framework: React 19 com TypeScript integrado via Inertia.js v3 no Laravel 12;
- Estilização: Tailwind CSS v4 seguindo a identidade *Nocturnal Canopy & Sunrise Pulse* documentada em `INTERFACE.md` e `DESIGNSYSTEM.MD`;
- Tipografia: `Newsreader` para títulos de página e valores grandes em KPIs, e `Manrope` para corpo de texto, tabelas e rótulos de formulário;
- Componentes Primitives: Radix UI encapsulado em shadcn/ui (`Button`, `Card`, `Badge`, `Input`, `Table`, `Dialog`, `Sheet`, `DropdownMenu`);
- Padrão de Ações: Painéis Laterais (Sheets) para cadastros rápidos e registros de movimentações, sem desviar a pessoa da listagem principal.

#### Telas e responsabilidades

- **Almoxarifado (`/inventory`)**: Almoxarife e Gestores; visualização completa de insumos, saldo atual, estoque mínimo, badges de atenção crítica, registro de entradas, saídas com múltiplos destinos e assistente de importação em lote.
- **Ferramentaria (`/tools`)**: Almoxarife e Gestores; catálogo patrimonial de ferramentas, filtros por status operacional (Disponível, Em Campo, Em Manutenção), emissor de Termo de Responsabilidade com geração de PDF para impressão e modal de baixa de devoluções.

#### Fluxo de informação e navegação

- A pessoa acessa o Almoxarifado ou Ferramentaria a partir do menu lateral da aplicação;
- No Almoxarifado, o botão "Novo Insumo" abre o Sheet lateral direito para inclusão imediata; o botão "Registrar Movimentação" permite lançar entradas ou saídas com destino Usina, Galpão ou Outro Fim;
- Na Ferramentaria, o botão "Novo Termo de Retirada" abre o assistente lateral para seleção de ferramentas disponíveis, identificação do encarregado e geração do PDF com download instantâneo;
- Breadcrumbs estruturados em cada tela:
  - Almoxarifado: `Solar Premium > Operações > Almoxarifado de Insumos`;
  - Ferramentaria: `Solar Premium > Operações > Ferramentaria & Patrimônio`.

#### Menus e navegação principal

- O menu principal reside na barra lateral (Sidebar) retrátil da aplicação, incluindo dois novos itens de navegação dedicados:
  - **Item de menu**: Almoxarifado (`/inventory`) → Destino para controle de insumos e movimentações de estoque;
  - **Item de menu**: Ferramentaria (`/tools`) → Destino para catálogo patrimonial e termos de responsabilidade.
- Em resoluções móveis, os menus permanecem acessíveis através do acionador retrátil da Sidebar no topo da página.

#### Formulários e ações

- **Formulário de Insumo (Sheet)**: Indicação de ID numérico único gerado automaticamente (`#id`), Descrição Detalhada, Categoria, Unidade de Medida (`un`, `m`, `cx`, `kg`, `rl`, `pc`), Estoque Mínimo, Custo Médio Unitário e Observações; ação primária "Salvar Insumo" / "Atualizar Insumo".
- **Formulário de Movimentação (Sheet)**: Tipo (Entrada / Saída), Insumo selecionado (`#<id> - descrição`), Quantidade, Custo Unitário, Destino (Usina Solar, Galpão, Outro Fim), Projeto vinculado (quando Usina), Campo de Justificativa (obrigatório quando Outro Fim) e Fornecedor/NF (para entradas); ação "Confirmar Movimentação".
- **Formulário de Ferramenta (Sheet)**: Indicação de ID numérico único gerado automaticamente (`#id`), Nome / Identificação, Categoria, Número de Série (Opcional), Estado Operacional (na edição) e Observações do Ativo; ação "Salvar Ferramenta" / "Atualizar Ferramenta".
- **Formulário de Termo de Retirada (Sheet)**: Encarregado Solicitante (seleção de usuário ou preenchimento de nome/documento), Destino (Usina Ativa, Galpão, Outro), Seleção múltipla de ferramentas disponíveis, Previsão de Devolução; ação primária "Emitir Termo e Gerar PDF".
- **Formulário de Baixa de Devolução (Dialog)**: Seleção do Termo Ativo, lista de ferramentas com checkbox de conferência, seleção de estado (*Íntegro* ou *Avariado*) e campo de relatório de danos; ação primária "Concluir Devolução".

#### Composição e disposição

- Shell da aplicação contendo Sidebar retrátil à esquerda, cabeçalho de página com Breadcrumbs dinâmicos, faixa compacta de 4 `InsightCard`s executivos no topo da página, barra de busca e filtros rápidos, e DataGrid em largura total com cantos arredondados;
- Aplicação servida via Laravel Octane com Open Swoole (`--server=swoole`), configurado com workers persistentes para latência mínima e healthcheck integrado.

#### Blocos React e componentes selecionados

| Tela | Bloco React | Responsabilidade | Arquivo previsto | Componente ou composição | Origem | Reuso ou extensão |
| --- | --- | --- | --- | --- | --- | --- |
| Almoxarifado | `InventoryDataGrid` | Listagem em alta densidade de insumos com busca e badge crítico | `resources/js/Pages/Inventory/InventoryDataGrid.tsx` | DataGrid, Table, Badge, DropdownMenu | shadcn/ui + ReUI | Componente reaproveitável |
| Almoxarifado | `InventoryItemSheet` | Cadastro e edição rápida de insumos | `resources/js/Pages/Inventory/InventoryItemSheet.tsx` | Sheet, Input, Select, Button | shadcn/ui | Novo bloco modular |
| Almoxarifado | `InventoryMovementSheet` | Lançamento de entradas e saídas com trava de saldo | `resources/js/Pages/Inventory/InventoryMovementSheet.tsx` | Sheet, Input, Select, Textarea, Button | shadcn/ui | Novo bloco modular |
| Almoxarifado | `InventoryImportModal` | Assistente de importação em lote por planilha CSV/XLSX | `resources/js/Pages/Inventory/InventoryImportModal.tsx` | Dialog, Input, Table, Alert, Button | shadcn/ui | Novo bloco modular |
| Ferramentaria | `ToolingDataGrid` | Catálogo patrimonial de ferramentas com filtros por status | `resources/js/Pages/Tooling/ToolingDataGrid.tsx` | DataGrid, Table, StatusPill, Button | shadcn/ui + ReUI | Componente reaproveitável |
| Ferramentaria | `ResponsibilityTermSheet` | Emissão de termo de retirada e disparo do PDF | `resources/js/Pages/Tooling/ResponsibilityTermSheet.tsx` | Sheet, Select, Checkbox, Button | shadcn/ui | Novo bloco modular |
| Ferramentaria | `ToolReturnModal` | Baixa digital de devolução e triagem de avarias | `resources/js/Pages/Tooling/ToolReturnModal.tsx` | Dialog, RadioGroup, Textarea, Button | shadcn/ui | Novo bloco modular |

#### Estados e acessibilidade

- Suporte completo aos estados: Loading (Skeleton em linhas da tabela e cartões de KPI), Vazio (Empty state com ilustração e botão de primeiro cadastro), Erro (mensagens explicativas com retry) e Sucesso (Toasts de confirmação);
- Acessibilidade conforme WCAG 2.1 AA: contraste de cor mínimo 4.5:1, navegação por teclado completa em todas as tabelas e painéis laterais, e rótulos ARIA explícitos em campos e botões de ação.

#### Contrato CRUD

- Todas as telas de Almoxarifado e Ferramentaria utilizam o mesmo `PageHeader` componentizado e padronizado da aplicação;
- As listagens utilizam `DataGrid` em largura total, com a coluna `ID` explicitamente visível, linha clicável com link de navegação rápida e botões dedicados de editar e apagar registros.

#### Revisão visual durante o desenvolvimento

- Durante o desenvolvimento dos componentes e páginas de Almoxarifado e Ferramentaria, é executada a revisão visual contínua, inspecionando detalhadamente as **bordas** dos cartões, os **espaçamentos** internos e externos, as **margens** entre componentes, o **padding** das células de tabela e painéis laterais, e a **tipografia** com pesos de fonte das famílias `Newsreader` e `Manrope`, garantindo fidelidade ao Design System em resoluções mobile e desktop.

#### APIs expostas

- `GET /api/inventory/items`: Listagem paginada de insumos com filtros e contagem de itens críticos;
- `POST /api/inventory/items`: Criação de novo insumo;
- `PUT /api/inventory/items/{id}`: Atualização de insumo;
- `POST /api/inventory/movements`: Registro de entrada ou saída com validação estrita de saldo;
- `POST /api/inventory/import`: Upload e processamento de lote CSV/XLSX;
- `GET /api/tools`: Listagem de ferramentas patrimoniais com filtros por status;
- `POST /api/tools`: Cadastro de nova ferramenta;
- `POST /api/tools/terms`: Emissão de Termo de Responsabilidade com geração e download de PDF;
- `GET /api/tools/terms/{id}/pdf`: Download da via diagramada do termo em PDF;
- `POST /api/tools/terms/{id}/return`: Baixa digital de devolução com apontamento de avarias.

#### APIs externas utilizadas

- Nenhuma API externa utilizada. A geração do PDF é processada localmente no backend.

#### Documentação das APIs consultadas

- APIs internas RESTful seguindo a convenção JSON do Laravel e autenticação via sessão Inertia.

#### Eventos e outros contratos

- `InventoryStockLowEvent`: Disparado quando o saldo atinge ou fica abaixo do estoque mínimo;
- `ToolDispatchedEvent`: Disparado na emissão do termo de retirada;
- `ToolReturnedDamagedEvent`: Disparado quando uma ferramenta é devolvida com avaria, gerando alerta de manutenção.

### 11. Estratégia TDD

- **Unidade**: Testes de validação de saldo não negativo, cálculo de custo médio ponderado, transições de status da ferramenta e formatação de layout de Termo de Responsabilidade;
- **Integração/contrato**: Testes das rotas HTTP com perfis autorizados (Almoxarife, Admin) e bloqueio para perfis sem privilégios (Encarregado, Visitante);
- **BDD/aceite**: Cenários em formato Gherkin (AC-001 a AC-012) mapeados para casos de teste Pest;
- **Runner TDD**: Pest PHP (`php artisan test --compact`);
- **E2E**: Fluxo de emissão de termo com geração de PDF e baixa de devolução com avaria.

#### Evidência RED-GREEN-REFACTOR

| IDs | BDD de referência | Teste TDD informado pelo BDD | RED observado | GREEN observado | Refactor/regressão |
| --- | --- | --- | --- | --- | --- |
| US-001, FR-001, NFR-002, AC-001 | AC-001 | tests/Feature/InventoryManagementTest.php | Failed: Class "App\Modules\Inventory\Services\InventoryStockService" not found (vendor/bin/pest) | Passed (vendor/bin/pest) | Clean / Pint OK |
| US-001, FR-001, NFR-002, AC-002 | AC-002 | tests/Feature/InventoryManagementTest.php | Failed: Class "App\Modules\Inventory\Services\InventoryStockService" not found (vendor/bin/pest) | Passed (vendor/bin/pest) | Clean / Pint OK |
| US-001, FR-001, NFR-001, AC-003 | AC-003 | tests/Feature/InventoryManagementTest.php | Failed: Class "App\Modules\Inventory\Services\InventoryStockService" not found (vendor/bin/pest) | Passed (vendor/bin/pest) | Clean / Pint OK |
| US-002, FR-002, NFR-002, AC-004 | AC-004 | tests/Feature/InventoryMovementDestinationTest.php | Failed: Class "App\Modules\Inventory\Services\InventoryStockService" not found (vendor/bin/pest) | Passed (vendor/bin/pest) | Clean / Pint OK |
| US-002, FR-002, NFR-001, AC-005 | AC-005 | tests/Feature/InventoryMovementDestinationTest.php | Failed: Class "App\Modules\Inventory\Services\InventoryStockService" not found (vendor/bin/pest) | Passed (vendor/bin/pest) | Clean / Pint OK |
| US-002, FR-002, NFR-001, AC-006 | AC-006 | tests/Feature/InventoryMovementDestinationTest.php | Failed: Class "App\Modules\Inventory\Services\InventoryStockService" not found (vendor/bin/pest) | Passed (vendor/bin/pest) | Clean / Pint OK |
| US-003, FR-003, NFR-003, AC-007 | AC-007 | tests/Feature/ResponsibilityTermPdfTest.php | Failed: Class "App\Modules\Tooling\Services\ToolingService" not found (vendor/bin/pest) | Passed (vendor/bin/pest) | Clean / Pint OK |
| US-003, FR-003, NFR-003, AC-008 | AC-008 | tests/Feature/ToolPatrimonyTest.php | Failed: Class "App\Modules\Tooling\Services\ToolingService" not found (vendor/bin/pest) | Passed (vendor/bin/pest) | Clean / Pint OK |
| US-003, FR-003, NFR-001, AC-009 | AC-009 | tests/Feature/ToolPatrimonyTest.php | Failed: Class "App\Modules\Tooling\Services\ToolingService" not found (vendor/bin/pest) | Passed (vendor/bin/pest) | Clean / Pint OK |
| US-004, FR-004, NFR-001, AC-010 | AC-010 | tests/Feature/ToolPatrimonyTest.php | Failed: Class "App\Modules\Tooling\Services\ToolingService" not found (vendor/bin/pest) | Passed (vendor/bin/pest) | Clean / Pint OK |
| US-004, FR-004, NFR-002, AC-011 | AC-011 | tests/Feature/ToolPatrimonyTest.php | Failed: Class "App\Modules\Tooling\Services\ToolingService" not found (vendor/bin/pest) | Passed (vendor/bin/pest) | Clean / Pint OK |
| US-004, FR-004, NFR-003, AC-012 | AC-012 | tests/Feature/ResponsibilityTermPdfTest.php | Failed: Class "App\Modules\Tooling\Services\ToolingService" not found (vendor/bin/pest) | Passed (vendor/bin/pest) | Clean / Pint OK |

### 12. Plano de testes e rastreabilidade

| Requisito | Cenário BDD | Nível | Arquivo/comando esperado | Evidência |
| --- | --- | --- | --- | --- |
| FR-001 | AC-001 | Feature | tests/Feature/InventoryManagementTest.php | Passed (vendor/bin/pest) |
| FR-001 | AC-002 | Feature | tests/Feature/InventoryManagementTest.php | Passed (vendor/bin/pest) |
| FR-001 | AC-003 | Feature | tests/Feature/InventoryManagementTest.php | Passed (vendor/bin/pest) |
| FR-002 | AC-004 | Feature | tests/Feature/InventoryMovementDestinationTest.php | Passed (vendor/bin/pest) |
| FR-002 | AC-005 | Feature | tests/Feature/InventoryMovementDestinationTest.php | Passed (vendor/bin/pest) |
| FR-002 | AC-006 | Feature | tests/Feature/InventoryMovementDestinationTest.php | Passed (vendor/bin/pest) |
| FR-003 | AC-007 | Feature | tests/Feature/ResponsibilityTermPdfTest.php | Passed (vendor/bin/pest) |
| FR-003 | AC-008 | Feature | tests/Feature/ToolPatrimonyTest.php | Passed (vendor/bin/pest) |
| FR-003 | AC-009 | Feature | tests/Feature/ToolPatrimonyTest.php | Passed (vendor/bin/pest) |
| FR-004 | AC-010 | Feature | tests/Feature/ToolPatrimonyTest.php | Passed (vendor/bin/pest) |
| FR-004 | AC-011 | Feature | tests/Feature/ToolPatrimonyTest.php | Passed (vendor/bin/pest) |
| FR-004 | AC-012 | Feature | tests/Feature/ResponsibilityTermPdfTest.php | Passed (vendor/bin/pest) |
| NFR-001 | AC-003 | Feature | tests/Feature/InventoryManagementTest.php | Passed (vendor/bin/pest) |
| NFR-001 | AC-005 | Feature | tests/Feature/InventoryMovementDestinationTest.php | Passed (vendor/bin/pest) |
| NFR-001 | AC-006 | Feature | tests/Feature/InventoryMovementDestinationTest.php | Passed (vendor/bin/pest) |
| NFR-001 | AC-009 | Feature | tests/Feature/ToolPatrimonyTest.php | Passed (vendor/bin/pest) |
| NFR-001 | AC-010 | Feature | tests/Feature/ToolPatrimonyTest.php | Passed (vendor/bin/pest) |
| NFR-002 | AC-001 | Feature | tests/Feature/InventoryManagementTest.php | Passed (vendor/bin/pest) |
| NFR-002 | AC-002 | Feature | tests/Feature/InventoryManagementTest.php | Passed (vendor/bin/pest) |
| NFR-002 | AC-004 | Feature | tests/Feature/InventoryMovementDestinationTest.php | Passed (vendor/bin/pest) |
| NFR-002 | AC-011 | Feature | tests/Feature/ToolPatrimonyTest.php | Passed (vendor/bin/pest) |
| NFR-003 | AC-007 | Feature | tests/Feature/ResponsibilityTermPdfTest.php | Passed (vendor/bin/pest) |
| NFR-003 | AC-008 | Feature | tests/Feature/ToolPatrimonyTest.php | Passed (vendor/bin/pest) |
| NFR-003 | AC-012 | Feature | tests/Feature/ResponsibilityTermPdfTest.php | Passed (vendor/bin/pest) |

### 13. Validações

#### Gate do Ato I — Definição

- **Resultado**: Passed
- **Data**: 2026-10-01
- **Comando**: `node .agents/skills/specsfy-04-validate/scripts/validate_spec.mjs specs/draft/0002-almoxarifado-e-ferramentaria/spec.md`
- **Achados**: Nenhum BLOCKER detectado. Formato Specsfy/2.0 válido; 4 histórias de usuário (US-001 a US-004), 4 requisitos funcionais (FR-001 a FR-004) e 3 requisitos não funcionais (NFR-001 a NFR-003) com rastreabilidade completa para 12 cenários BDD (mínimo de 3 ACs por item cumprido); especificação completa de interface com 7 blocos React, rotas `/inventory` e `/tools`, e contrato CRUD integral.

#### Gate do Ato II — Plano

- **Resultado**: Passed
- **Data**: 2026-10-01
- **Comando**: `node .agents/skills/specsfy-05-tasks/scripts/validate_tasks.mjs specs/defined/0002-almoxarifado-e-ferramentaria/spec.md`
- **Achados**: 24 tarefas decompostas e ordenadas (T001 a T024); 12 testes Pest TDD materializados com RED válido comprovado; 10 tarefas CODE com rastreabilidade direta para 3 predecessores TDD cada; 3 tarefas de migração estrutural com verificação de segurança SAFE; 3 tarefas de interface cobrindo Almoxarifado, Ferramentaria e Sidebar com atualização de INTERFACE.md.

#### Gate do Ato III — Entrega

- **Resultado**: Passed
- **Data**: 2026-10-01
- **Comando**: `node .agents/skills/specsfy-06-tdd-bdd/scripts/check_traceability.mjs specs/in-progress/0002-almoxarifado-e-ferramentaria/spec.md .`
- **Achados**: 23/23 IDs de requisitos cobertos com rastreabilidade material comprovada; 134/134 testes automatizados aprovados na suite completa sem regressões; 24 tarefas finalizadas; evidências materiais de código, migrações e telas validadas pelo contrato estrito (verify_evidence --delivery PASSED).

### 14. Tarefas

#### Fase 1 — RED TDD informado pelo BDD

- [x] T001 [TEST] [TDD] [US-001] Derivar do AC-001 teste Pest para cadastro ágil e importação em lote de insumos em tests/Feature/InventoryManagementTest.php — Refs: US-001, FR-001, NFR-002, AC-001 — Depends: none
  - [x] **PREP**: Ler cenário AC-001 e confirmar cadastro via Sheet e importação CSV.
  - [x] **EXECUTE**: Escrever teste Pest com marcador `SPECSFY:` cobrindo criação e importação de insumos.
  - [x] **VERIFY**: Observar RED válido no Pest (`php artisan test --filter=InventoryManagementTest`).
  - [x] **VISUAL**: Não aplicável porque a tarefa apenas materializa testes automatizados.
  - [x] **EVIDENCE**: Registrar comando de execução e causa do RED.
  - [x] **IMPROVE**: Garantir assertions claras para respostas de erro e sucesso.

- [x] T002 [TEST] [TDD] [US-001] Derivar do AC-002 teste Pest para bloqueio estrito de saída com saldo insuficiente em tests/Feature/InventoryManagementTest.php — Refs: US-001, FR-001, NFR-002, AC-002 — Depends: none
  - [x] **PREP**: Confirmar regra de saldo não negativo com bloqueio HTTP 422.
  - [x] **EXECUTE**: Escrever teste Pest com marcador `SPECSFY:` testando tentativa de saída maior que saldo.
  - [x] **VERIFY**: Observar RED válido no Pest.
  - [x] **VISUAL**: Não aplicável porque a tarefa apenas materializa testes automatizados.
  - [x] **EVIDENCE**: Registrar saída do Pest com falha esperada.
  - [x] **IMPROVE**: Assegurar integridade de saldo residual em transações abortadas.

- [x] T003 [TEST] [TDD] [US-001] Derivar do AC-003 teste Pest para alerta de estoque crítico e estoque zero em tests/Feature/InventoryManagementTest.php — Refs: US-001, FR-001, NFR-001, AC-003 — Depends: none
  - [x] **PREP**: Confirmar lógica de badge crítico quando saldo <= mínimo e isenção com mínimo zero.
  - [x] **EXECUTE**: Escrever teste Pest com marcador `SPECSFY:` verificando cálculo do estado crítico.
  - [x] **VERIFY**: Observar RED válido no Pest.
  - [x] **VISUAL**: Não aplicável porque a tarefa apenas materializa testes automatizados.
  - [x] **EVIDENCE**: Registrar comando e resultado.
  - [x] **IMPROVE**: Testar casos-limite com valores decimais de quantidade.

- [x] T004 [TEST] [TDD] [US-002] Derivar do AC-004 teste Pest para saída de insumo apropriada para usina ativa em tests/Feature/InventoryMovementDestinationTest.php — Refs: US-002, FR-002, NFR-002, AC-004 — Depends: none
  - [x] **PREP**: Confirmar vínculo de projeto e débito de valor financeiro acumulado.
  - [x] **EXECUTE**: Escrever teste Pest com marcador `SPECSFY:` para saída com destino usina.
  - [x] **VERIFY**: Observar RED válido no Pest.
  - [x] **VISUAL**: Não aplicável porque a tarefa apenas materializa testes automatizados.
  - [x] **EVIDENCE**: Registrar saída do runner de teste.
  - [x] **IMPROVE**: Validar isolamento de centro de custos por usina.

- [x] T005 [TEST] [TDD] [US-002] Derivar do AC-005 teste Pest para saída de insumo para consumo interno do galpão em tests/Feature/InventoryMovementDestinationTest.php — Refs: US-002, FR-002, NFR-001, AC-005 — Depends: none
  - [x] **PREP**: Confirmar destino galpão sem exigência de código de projeto.
  - [x] **EXECUTE**: Escrever teste Pest com marcador `SPECSFY:` para movimentação interna do galpão.
  - [x] **VERIFY**: Observar RED válido no Pest.
  - [x] **VISUAL**: Não aplicável porque a tarefa apenas materializa testes automatizados.
  - [x] **EVIDENCE**: Registrar comando e causa do RED.
  - [x] **IMPROVE**: Conferir integridade de tipificação de destino.

- [x] T006 [TEST] [TDD] [US-002] Derivar do AC-006 teste Pest para rejeição de saída para outro fim sem justificativa em tests/Feature/InventoryMovementDestinationTest.php — Refs: US-002, FR-002, NFR-001, AC-006 — Depends: none
  - [x] **PREP**: Confirmar obrigatoriedade de texto justificativo para destino outro.
  - [x] **EXECUTE**: Escrever teste Pest com marcador `SPECSFY:` testando validação de campo obrigatório.
  - [x] **VERIFY**: Observar RED válido no Pest.
  - [x] **VISUAL**: Não aplicável porque a tarefa apenas materializa testes automatizados.
  - [x] **EVIDENCE**: Registrar saída do Pest.
  - [x] **IMPROVE**: Testar payloads com espaços em branco e caracteres especiais.

- [x] T007 [TEST] [TDD] [US-003] Derivar do AC-007 teste Pest para geração de Termo de Responsabilidade em PDF em tests/Feature/ResponsibilityTermPdfTest.php — Refs: US-003, FR-003, NFR-003, AC-007 — Depends: none
  - [x] **PREP**: Confirmar estrutura ISO 32000-1 para Termo de Responsabilidade e dados do solicitante.
  - [x] **EXECUTE**: Escrever teste Pest com marcador `SPECSFY:` validando emissão e download do PDF diagramado.
  - [x] **VERIFY**: Observar RED válido no Pest.
  - [x] **VISUAL**: Não aplicável porque a tarefa apenas materializa testes automatizados.
  - [x] **EVIDENCE**: Registrar comando e resultado.
  - [x] **IMPROVE**: Validar cabeçalho `%PDF-` e integridade do stream.

- [x] T008 [TEST] [TDD] [US-003] Derivar do AC-008 teste Pest para transição de status da ferramenta para em campo em tests/Feature/ToolPatrimonyTest.php — Refs: US-003, FR-003, NFR-003, AC-008 — Depends: none
  - [x] **PREP**: Confirmar transição de status operacional na emissão do termo.
  - [x] **EXECUTE**: Escrever teste Pest com marcador `SPECSFY:` verificando atribuição de custódia.
  - [x] **VERIFY**: Observar RED válido no Pest.
  - [x] **VISUAL**: Não aplicável porque a tarefa apenas materializa testes automatizados.
  - [x] **EVIDENCE**: Registrar saída do Pest.
  - [x] **IMPROVE**: Verificar registro de timestamps de saída.

- [x] T009 [TEST] [TDD] [US-003] Derivar do AC-009 teste Pest para bloqueio de ferramenta em campo em novo termo em tests/Feature/ToolPatrimonyTest.php — Refs: US-003, FR-003, NFR-001, AC-009 — Depends: none
  - [x] **PREP**: Confirmar impedimento de seleção de ferramentas com status diferente de disponível.
  - [x] **EXECUTE**: Escrever teste Pest com marcador `SPECSFY:` testando validação de indisponibilidade.
  - [x] **VERIFY**: Observar RED válido no Pest.
  - [x] **VISUAL**: Não aplicável porque a tarefa apenas materializa testes automatizados.
  - [x] **EVIDENCE**: Registrar comando de execução.
  - [x] **IMPROVE**: Informar termo ativo e encarregado retentor na mensagem de erro.

- [x] T010 [TEST] [TDD] [US-004] Derivar do AC-010 teste Pest para baixa digital de devolução de ferramentas íntegras em tests/Feature/ToolPatrimonyTest.php — Refs: US-004, FR-004, NFR-001, AC-010 — Depends: none
  - [x] **PREP**: Confirmar retorno de ferramenta para disponível ao registrar devolução íntegra.
  - [x] **EXECUTE**: Escrever teste Pest com marcador `SPECSFY:` exercitando baixa digital sem upload físico.
  - [x] **VERIFY**: Observar RED válido no Pest.
  - [x] **VISUAL**: Não aplicável porque a tarefa apenas materializa testes automatizados.
  - [x] **EVIDENCE**: Registrar saída do Pest.
  - [x] **IMPROVE**: Verificar atualização de status do termo para baixado.

- [x] T011 [TEST] [TDD] [US-004] Derivar do AC-011 teste Pest para baixa com registro de avaria e status em manutenção em tests/Feature/ToolPatrimonyTest.php — Refs: US-004, FR-004, NFR-002, AC-011 — Depends: none
  - [x] **PREP**: Confirmar transição para em manutenção com gravação de notas de avaria.
  - [x] **EXECUTE**: Escrever teste Pest com marcador `SPECSFY:` testando triagem de avarias.
  - [x] **VERIFY**: Observar RED válido no Pest.
  - [x] **VISUAL**: Não aplicável porque a tarefa apenas materializa testes automatizados.
  - [x] **EVIDENCE**: Registrar causa do RED.
  - [x] **IMPROVE**: Assegurar bloqueio de novas retiradas enquanto em manutenção.

- [x] T012 [TEST] [TDD] [US-004] Derivar do AC-012 teste Pest para auditoria e histórico de termos emitidos e baixados em tests/Feature/ResponsibilityTermPdfTest.php — Refs: US-004, FR-004, NFR-003, AC-012 — Depends: none
  - [x] **PREP**: Confirmar consulta de histórico com filtros por encarregado, usina e status.
  - [x] **EXECUTE**: Escrever teste Pest com marcador `SPECSFY:` testando recuperação de termos e reimpressão.
  - [x] **VERIFY**: Observar RED válido no Pest.
  - [x] **VISUAL**: Não aplicável porque a tarefa apenas materializa testes automatizados.
  - [x] **EVIDENCE**: Registrar saída do runner de teste.
  - [x] **IMPROVE**: Validar paginação e ordenação decrescente por data.

#### Fase 2 — US-001 Gestão de Insumos e Estoque Não Negativo

- [x] T013 [CODE] [MIGRATION] [US-001] Criar migration de insumos de almoxarifado em database/migrations/2026_10_01_000001_create_inventory_items_table.php — Refs: US-001, FR-001, NFR-001, NFR-002, AC-001, AC-002, AC-003 — Depends: T001, T002, T003
  - [x] **PREP**: Definir colunas da tabela `inventory_items` com precisão decimal para quantidades e custo.
  - [x] **EXECUTE**: Criar migration versionada com schema completo e índices de busca.
  - [x] **VERIFY**: Executar `php artisan migrate --pretend` e verificar criação da tabela no banco de teste.
  - [x] **VISUAL**: Não aplicável para migrations de banco de dados.
  - [x] **EVIDENCE**: Registrar migration criada e status no banco.
  <!-- specsfy:evidence {"task":"T013","refs":["US-001","FR-001","NFR-001","NFR-002","AC-001","AC-002","AC-003"],"files":["database/migrations/2026_10_01_000001_create_inventory_items_table.php"],"commands":[{"run":"php artisan migrate","exit":0},{"run":"php artisan migrate:status","exit":0}]} -->
  - [x] **IMPROVE**: Adicionar índice composto em `(category, current_quantity)`.

- [x] T014 [CODE] [US-001] Implementar Model e Service de controle de estoque em app/Modules/Inventory/Models/InventoryItem.php e app/Modules/Inventory/Services/InventoryStockService.php — Refs: US-001, FR-001, NFR-001, NFR-002, AC-001, AC-002, AC-003 — Depends: T013
  - [x] **PREP**: Validar regras de saldo não negativo, lock pessimista e alerta crítico.
  - [x] **EXECUTE**: Implementar Model Eloquent e Service com métodos `hasCriticalStock()`, `applyStockEntry()`, `applyStockExit()`.
  - [x] **VERIFY**: Executar testes focais em tests/Feature/InventoryManagementTest.php.
  - [x] **VISUAL**: Não aplicável para serviços backend de lógica de negócio.
  - [x] **EVIDENCE**: Registrar GREEN nos testes T001, T002 e T003.
  <!-- specsfy:evidence {"task":"T014","refs":["US-001","FR-001","NFR-001","NFR-002","AC-001","AC-002","AC-003"],"files":["app/Modules/Inventory/Models/InventoryItem.php","app/Modules/Inventory/Models/InventoryMovement.php","app/Modules/Inventory/Services/InventoryStockService.php"],"commands":[{"run":"vendor/bin/pest tests/Feature/InventoryManagementTest.php","exit":0}]} -->
  - [x] **IMPROVE**: Otimizar recálculo de custo médio ponderado a cada entrada.

#### Fase 3 — US-002 Destinos de Movimentação e Apropriação por Usina

- [x] T015 [CODE] [MIGRATION] [US-002] Criar migration de movimentações de estoque em database/migrations/2026_10_01_000002_create_inventory_movements_table.php — Refs: US-002, FR-002, NFR-001, NFR-002, AC-004, AC-005, AC-006 — Depends: T004, T005, T006, T014
  - [x] **PREP**: Mapear campos de tipo, quantidade, destino (project, internal, other) e notas.
  - [x] **EXECUTE**: Criar migration da tabela `inventory_movements` com chaves estrangeiras.
  - [x] **VERIFY**: Rodar `php artisan migrate` no ambiente de teste.
  - [x] **VISUAL**: Não aplicável para migrations de banco de dados.
  - [x] **EVIDENCE**: Registrar comando de migração aplicado.
  <!-- specsfy:evidence {"task":"T015","refs":["US-002","FR-002","NFR-001","NFR-002","AC-004","AC-005","AC-006"],"files":["database/migrations/2026_10_01_000002_create_inventory_movements_table.php"],"commands":[{"run":"php artisan migrate","exit":0},{"run":"php artisan migrate:status","exit":0}]} -->
  - [x] **IMPROVE**: Incluir índice em `(inventory_item_id, destination_type)`.

- [x] T016 [CODE] [US-002] Implementar Controller de movimentações com validação de destinos em app/Modules/Inventory/Controllers/InventoryMovementController.php — Refs: US-002, FR-002, NFR-001, NFR-002, AC-004, AC-005, AC-006 — Depends: T015
  - [x] **PREP**: Confirmar validações de apropriação para Usina ativa, Galpão e Outro Fim.
  - [x] **EXECUTE**: Implementar controller com validação estrita, transação atômica e lançamento de histórico.
  - [x] **VERIFY**: Executar testes focais em tests/Feature/InventoryMovementDestinationTest.php.
  - [x] **VISUAL**: Não aplicável para controllers de API backend.
  - [x] **EVIDENCE**: Registrar GREEN nos testes T004, T005 e T006.
  <!-- specsfy:evidence {"task":"T016","refs":["US-002","FR-002","NFR-001","NFR-002","AC-004","AC-005","AC-006"],"files":["app/Modules/Inventory/Controllers/InventoryMovementController.php"],"commands":[{"run":"vendor/bin/pest tests/Feature/InventoryMovementDestinationTest.php","exit":0}]} -->
  - [x] **IMPROVE**: Adicionar tratamento de erros com rollback automático e mensagens amigáveis.

#### Fase 4 — US-003 Catálogo Patrimonial e Termo de Responsabilidade em PDF

- [x] T017 [CODE] [MIGRATION] [US-003] Criar migrations para ferramentas e termos de responsabilidade em database/migrations/2026_10_01_000003_create_tools_table.php — Refs: US-003, FR-003, NFR-001, NFR-003, AC-007, AC-008, AC-009 — Depends: T007, T008, T009, T016
  - [x] **PREP**: Mapear tabelas `tools`, `responsibility_terms` e `responsibility_term_items`.
  - [x] **EXECUTE**: Criar migrations versionadas com constraints, enums e foreign keys.
  - [x] **VERIFY**: Executar `php artisan migrate` e inspecionar tabelas criadas no banco de teste.
  - [x] **VISUAL**: Não aplicável para migrations de banco de dados.
  - [x] **EVIDENCE**: Registrar comando de migração e status das tabelas.
  <!-- specsfy:evidence {"task":"T017","refs":["US-003","FR-003","NFR-001","NFR-003","AC-007","AC-008","AC-009"],"files":["database/migrations/2026_10_01_000003_create_tools_table.php"],"commands":[{"run":"php artisan migrate","exit":0},{"run":"php artisan migrate:status","exit":0}]} -->
  - [x] **IMPROVE**: Adicionar índices únicos em `patrimony_code` e `term_number`.

- [x] T018 [CODE] [US-003] Implementar Models, Service e gerador de PDF de Termo de Responsabilidade em app/Modules/Tooling/Services/ResponsibilityTermPdfGenerator.php — Refs: US-003, FR-003, NFR-001, NFR-003, AC-007, AC-008, AC-009 — Depends: T017
  - [x] **PREP**: Definir layout ISO 32000-1 para Termo de Responsabilidade em página única A4 com dados da empresa, solicitante e linhas de assinatura manual.
  - [x] **EXECUTE**: Implementar Models `Tool`, `ResponsibilityTerm` e gerador de PDF de alta performance com layout padronizado para impressão física imediata.
  - [x] **VERIFY**: Executar testes em tests/Feature/ResponsibilityTermPdfTest.php e tests/Feature/ToolPatrimonyTest.php.
  - [x] **VISUAL**: Não aplicável para serviço binário backend de geração de PDF; verificar integridade do stream.
  - [x] **EVIDENCE**: Registrar GREEN nos testes T007, T008 e T009.
  <!-- specsfy:evidence {"task":"T018","refs":["US-003","FR-003","NFR-001","NFR-003","AC-007","AC-008","AC-009"],"files":["app/Modules/Tooling/Models/Tool.php","app/Modules/Tooling/Models/ResponsibilityTerm.php","app/Modules/Tooling/Models/ResponsibilityTermItem.php","app/Modules/Tooling/Services/ResponsibilityTermPdfGenerator.php","app/Modules/Tooling/Services/ToolingService.php"],"commands":[{"run":"vendor/bin/pest tests/Feature/ResponsibilityTermPdfTest.php tests/Feature/ToolPatrimonyTest.php","exit":0}]} -->
  - [x] **IMPROVE**: Otimizar renderização de tabelas e espaçamentos no stream PDF.

#### Fase 5 — US-004 Devolução, Baixa Digital e Controle de Avarias

- [x] T019 [CODE] [US-004] Implementar baixa digital de devolução e triagem de avarias em app/Modules/Tooling/Controllers/ResponsibilityTermController.php — Refs: US-004, FR-004, NFR-001, NFR-002, NFR-003, AC-010, AC-011, AC-012 — Depends: T010, T011, T012, T018
  - [x] **PREP**: Confirmar transição de status para devolução íntegra e avariada com anotação de danos.
  - [x] **EXECUTE**: Implementar endpoint de devolução com atualização atômica de status do termo e das ferramentas.
  - [x] **VERIFY**: Executar testes em tests/Feature/ToolPatrimonyTest.php e tests/Feature/ResponsibilityTermPdfTest.php.
  - [x] **VISUAL**: Não aplicável para controllers de API backend.
  - [x] **EVIDENCE**: Registrar GREEN nos testes T010, T011 e T012.
  <!-- specsfy:evidence {"task":"T019","refs":["US-004","FR-004","NFR-001","NFR-002","NFR-003","AC-010","AC-011","AC-012"],"files":["app/Modules/Tooling/Controllers/ResponsibilityTermController.php"],"commands":[{"run":"vendor/bin/pest tests/Feature/ToolPatrimonyTest.php tests/Feature/ResponsibilityTermPdfTest.php","exit":0}]} -->
  - [x] **IMPROVE**: Notificar equipe técnica de manutenção em caso de devolução avariada.

#### Fase de interface

- [x] T020 [CODE] [US-001] [US-002] Implementar tela e blocos React do Almoxarifado em resources/js/Pages/Inventory/Index.tsx — Refs: US-001, US-002, FR-001, FR-002, NFR-001, NFR-002, AC-001, AC-002, AC-003, AC-004, AC-005, AC-006 — Depends: T014, T016
  - [x] **PREP**: Confirmar composição visual com PageHeader, MetricCards, DataGrid full-width, InventoryItemSheet e InventoryMovementSheet.
  - [x] **EXECUTE**: Implementar a tela de Almoxarifado com blocos React, integração Inertia, tabela em largura total com coluna ID visível, badges de atenção e atualização de INTERFACE.md.
  - [x] **VERIFY**: Testar interações de cadastro, filtros, cálculo de saldo e validações de formulário.
  - [x] **VISUAL**: Conferir bordas, espaçamentos, margens, padding e tipografia das famílias Newsreader e Manrope nos viewports desktop e mobile.
  - [x] **EVIDENCE**: Registrar componentes criados e feedback de interface.
  <!-- specsfy:evidence {"task":"T020","refs":["US-001","US-002","FR-001","FR-002","NFR-001","NFR-002","AC-001","AC-002","AC-003","AC-004","AC-005","AC-006"],"files":["resources/js/pages/Inventory/Index.tsx","resources/js/pages/Inventory/InventoryDataGrid.tsx","resources/js/pages/Inventory/InventoryItemSheet.tsx","resources/js/pages/Inventory/InventoryMovementSheet.tsx","resources/js/pages/Inventory/InventoryImportModal.tsx","INTERFACE.md"],"commands":[{"run":"vendor/bin/pest tests/Feature/InventoryManagementTest.php tests/Feature/InventoryMovementDestinationTest.php","exit":0}]} -->
  - [x] **IMPROVE**: Adicionar atalhos de teclado para busca rápida na DataGrid.

- [x] T021 [CODE] [US-003] [US-004] Implementar tela e blocos React da Ferramentaria em resources/js/Pages/Tooling/Index.tsx — Refs: US-003, US-004, FR-003, FR-004, NFR-001, NFR-003, AC-007, AC-008, AC-009, AC-010, AC-011, AC-012 — Depends: T018, T019
  - [x] **PREP**: Confirmar composição com ToolingDataGrid, ResponsibilityTermSheet com emissão e download de PDF, e ToolReturnModal para triagem de avarias.
  - [x] **EXECUTE**: Construir a tela de Ferramentaria integrando seleção múltipla de ferramentas disponíveis, disparo de download do PDF e baixa digital, e atualizar INTERFACE.md com os novos blocos.
  - [x] **VERIFY**: Testar emissão de termo, download de PDF e fechamento de devolução com inspeção de status.
  - [x] **VISUAL**: Conferir bordas, espaçamentos, margens, padding e tipografia do PageHeader e DataGrid nos estados disponíveis.
  - [x] **EVIDENCE**: Registrar capturas de interface e logs de interação.
  <!-- specsfy:evidence {"task":"T021","refs":["US-003","US-004","FR-003","FR-004","NFR-001","NFR-003","AC-007","AC-008","AC-009","AC-010","AC-011","AC-012"],"files":["resources/js/pages/Tooling/Index.tsx","resources/js/pages/Tooling/ToolingDataGrid.tsx","resources/js/pages/Tooling/ToolSheet.tsx","resources/js/pages/Tooling/ResponsibilityTermSheet.tsx","resources/js/pages/Tooling/ToolReturnModal.tsx","INTERFACE.md"],"commands":[{"run":"vendor/bin/pest tests/Feature/ToolPatrimonyTest.php tests/Feature/ResponsibilityTermPdfTest.php","exit":0}]} -->
  - [x] **IMPROVE**: Incluir badges cromáticos de status operacional de alto contraste.

- [x] T022 [CODE] [US-001] [US-003] Atualizar barra lateral e rotas web em resources/js/components/app-sidebar.tsx e routes/web.php — Refs: US-001, US-003, FR-001, FR-003, NFR-001, AC-001, AC-007 — Depends: T020, T021
  - [x] **PREP**: Verificar rotas e prefixos de equipe na sidebar.
  - [x] **EXECUTE**: Adicionar itens "Almoxarifado" (`/inventory`) e "Ferramentaria" (`/tools`) com ícones na sidebar principal e configurar rotas Inertia.
  - [x] **VERIFY**: Testar navegação fluida entre todos os módulos operacionais.
  - [x] **VISUAL**: Conferir bordas, espaçamentos, margens, padding e tipografia dos itens de navegação na sidebar.
  - [x] **EVIDENCE**: Registrar navegação validada em browser.
  <!-- specsfy:evidence {"task":"T022","refs":["US-001","US-003","FR-001","FR-003","NFR-001","AC-001","AC-007"],"files":["resources/js/components/app-sidebar.tsx","routes/web.php"],"commands":[{"run":"vendor/bin/pest tests/Feature/InventoryManagementTest.php tests/Feature/ToolPatrimonyTest.php","exit":0}]} -->
  - [x] **IMPROVE**: Manter active state sincronizado com rotas filhas.

#### Fase final — Qualidade e Documentação

- [x] T023 [DOC] Atualizar documentação de banco e arquitetura em .specsfy/DATABASE.md e PROJECT.md — Refs: US-001, US-002, US-003, US-004, FR-001, FR-002, FR-003, FR-004, NFR-001, AC-001, AC-004, AC-007, AC-010 — Depends: T020, T021, T022
  - [x] **PREP**: Levantar todas as tabelas, campos e relações criados para Almoxarifado e Ferramentaria.
  - [x] **EXECUTE**: Documentar tabelas `inventory_items`, `inventory_movements`, `tools`, `responsibility_terms` e `responsibility_term_items` em .specsfy/DATABASE.md e registrar avanço no PROJECT.md.
  - [x] **VERIFY**: Executar monitor de contexto para confirmar sincronização.
  - [x] **VISUAL**: Não aplicável para tarefas de documentação técnica.
  - [x] **EVIDENCE**: Registrar documentação atualizada.
  - [x] **IMPROVE**: Manter diagramas textuais e inventário tabular alinhados com o código.

- [x] T024 [TEST] Executar suite completa de testes e conferir regressão em tests/Feature/ — Refs: US-001, US-002, US-003, US-004, FR-001, FR-002, FR-003, FR-004, NFR-001, NFR-002, NFR-003, AC-001, AC-002, AC-003, AC-004, AC-005, AC-006, AC-007, AC-008, AC-009, AC-010, AC-011, AC-012 — Depends: T022, T023
  - [x] **PREP**: Levantar todos os testes da suite completa.
  - [x] **EXECUTE**: Rodar `php artisan test --compact` garantindo 100% de testes verdes.
  - [x] **VERIFY**: Confirmar ausência de regressões com os 122 testes da Fase 1 (134 testes aprovados no total).
  - [x] **VISUAL**: Não aplicável porque a tarefa apenas executa regressão automatizada de testes.
  - [x] **EVIDENCE**: Registrar contagem final de testes aprovados (134 testes aprovados, 418 asserções).
  - [x] **IMPROVE**: Documentar métricas de cobertura no relatório de entrega.

### 15. Ordem de execução

- **Caminho crítico**: T001..T012 (RED TDD) → T013/T014 (Insumos) → T015/T016 (Movimentações) → T017/T018 (Ferramentas & Termo PDF) → T019 (Baixa Devolução) → T020/T021/T022 (Interface) → T023 (Doc) → T024 (Regressão).
- **Tarefas paralelas**: T001 a T012 podem ser executadas em paralelo; T020 e T021 podem ser desenvolvidas em paralelo.
- **Estratégia de MVP da Fase 2**: Foco inicial na trava de saldo não negativo com múltiplos destinos e no emissor de Termos de Responsabilidade com geração do PDF limpo para assinatura física manual.

## Ato III — Entregar e validar

### 16. Dependências, riscos e suposições

#### Dependências

- Núcleo de Projetos/Usinas (`App\Modules\Projects\Models\Project`): Fornece a chave de usina ativa para apropriação de custos de saídas e vínculo de termos de ferramentas;
- Autenticação e Perfis (`App\Models\User`): Identificação de almoxarife emissor e encarregados solicitantes.

#### Riscos

- **Concorrência em saídas simultâneas**: Risco de duas saídas simultâneas levarem o saldo a negativo → Mitigação: Uso de lock pessimista (`lockForUpdate`) dentro de transações de banco de dados (`DB::transaction`).
- **Inconsistências em planilhas de importação**: Planilhas com colunas erradas ou dados corrompidos → Mitigação: Validação prévia de layout e exibição de relatório de inconsistências antes de efetivar o lote.

#### Suposições

- A empresa possui impressora conectada ou acessível no balcão do almoxarifado para impressão física imediata da via do Termo de Responsabilidade gerada em PDF;
- A conferência de devolução física é realizada presencialmente pelo almoxarife, que atesta o estado das ferramentas antes de registrar a baixa no sistema.

### 17. Decisões

- **DEC-001**: Emissão de Termo de Responsabilidade com geração automática de PDF diagramado para impressão e coleta manual da assinatura física do encarregado, sem exigência de upload/scan digital da folha assinada na devolução.
- **DEC-002**: Monitoramento de calibração periódica de instrumentos técnicos mantido fora do escopo desta versão e postergado para evolução futura.
- **DEC-003**: Divisão modular em dois itens de menu independentes na Sidebar: **Almoxarifado** (`/inventory`) para insumos e **Ferramentaria** (`/tools`) para ativos patrimoniais e termos.
- **DEC-004**: Bloqueio rígido de saldo negativo (< 0) com suporte a estoque mínimo = 0 desabilitando alertas visuais de estoque crítico.
- **DEC-005**: Destinos de movimentação padronizados em Usina Ativa (com apropriação de custos), Consumo Interno do Galpão da empresa, e Outro Fim (com justificativa textual obrigatória).
- **DEC-006 (PDF Minimalista para Economia de Tinta no Termo de Responsabilidade)**: Redesenho do gerador `ResponsibilityTermPdfGenerator.php` para layout A4 em fundo 100% branco, fios finos cinza, bloco único cinza suave (`#f6f6f7`), tabela sem preenchimento escuro, escape completo de caracteres PDF e tabela `xref` exata para impressão econômica e legível.
- **DEC-007 (Hidratação Real do Banco, Proteção CSRF e Remoção de ID Simulado na Ferramentaria)**: Criação de `ToolController@page` servindo `/tools` e `/demo/tools` com dados reais do banco (corrigindo a relação `currentTerm`), adição de `<meta name="csrf-token">` em `app.blade.php` com cabeçalhos CSRF nos `fetch` de `Tooling/Index.tsx`, e eliminação do fallback de ID aleatório que gerava `NotFoundHttpException` ao abrir o PDF.
- **DEC-008 (Padronização Compacta de KPIs com InsightCard)**: Substituição dos `MetricCard`s de **Almoxarifado** e **Ferramentaria** pelo componente compacto `InsightCard`, uniformizando o visual executivo e a altura da faixa superior com CRM e Usinas & Projetos.
- **DEC-009 (Remoção de SKU e Código Patrimonial com ID Numérico Único Automático)**: Remoção definitiva do SKU manual em insumos (`inventory_items.code`) e do código patrimonial manual em ferramentas (`tools.patrimony_code`) via migration `2026_11_25_000001_remove_sku_and_patrimony_code_from_inventory_and_tools_tables.php`. O identificador único de insumos e ferramentas passa a ser exclusivamente a chave numérica `id` gerada automaticamente pelo sistema no cadastro, refletida nas buscas, seletores, tabelas e coluna `ID` do PDF do Termo de Responsabilidade.
- **DEC-010 (Importação em Lote com Saldo Atual, Correção de Layout e Modelo CSV)**: Implementação da rota `POST /api/inventory/import` (`InventoryItemController@import`), suporte ao campo `current_quantity` na importação em lote (`InventoryStockService::importBatch` e `InventoryImportModal.tsx`) com suporte a BOM UTF-8 e separador decimal brasileiro, ajuste responsivo do modal (`sm:max-w-3xl min-w-0`) e disponibilização do arquivo modelo `public/exemplo-importacao-insumos.csv` com botão **Baixar Modelo (.CSV)**.
- **DEC-011 (Alinhamento Visual dos Drawers do Almoxarifado ao Padrão da Ferramentaria)**: Padronização de `InventoryItemSheet.tsx` e `InventoryMovementSheet.tsx` seguindo exatamente a estrutura e espaçamento de `ToolSheet.tsx` (`p-6`, `sm:max-w-lg`, `bg-surface`, labels `uppercase tracking-wider` com asterisco `text-amber-500` e rodapé fixo).
- **DEC-012 (Thumbnails WebP `600×600` nos Insumos do Almoxarifado)**: Adição das colunas `thumbnail_disk`, `thumbnail_path` e `thumbnail_source_url` via migration `2026_11_27_000001_add_thumbnail_to_inventory_items_table.php`, serviço `InventoryImageService` (redimensionamento centralizado para `600×600` WebP, correção EXIF e validação anti-SSRF para download por URL), rota `GET /api/inventory/items/{item}/thumbnail`, comando CLI `php artisan inventory:import-manifest`, suporte a imagens na importação CSV e exibição das miniaturas na `InventoryDataGrid.tsx` com cobertura Pest em `tests/Feature/InventoryThumbnailTest.php`.
- **DEC-013 (Busca Filtrável Sem Maiúsculas nem Acentos em Registrar Movimentação)**: Substituição dos `<select>` nativos de **Insumo do Almoxarifado** e **Projeto / Usina Ativa** em `InventoryMovementSheet.tsx` por comboboxes com filtro em tempo real via `normalizeSearchText` (normalização Unicode `NFD` sem acentos + `toLowerCase` + busca por múltiplos termos), pré-indexação com `useMemo`, limite de 60 opções visíveis com indicador de refinamento, navegação completa por teclado e abertura superior no campo de usina.
- **DEC-014 (Captura Direta por Câmera no Cadastro de Insumos com Otimização Mobile)**: Inclusão do botão **Novo com Foto** em `Inventory/Index.tsx` (disparando diretamente a câmera traseira nativa no celular via `input[capture="environment"]` em 1 toque e abrindo `InventoryItemSheet.tsx` já com a foto anexada) e botões **Tirar foto** + **Galeria / Arquivo** no formulário (`InventoryItemSheet.tsx`, com câmera traseira nativa no mobile e visor de webcam inline via `getUserMedia` + fallback no desktop), acompanhados do utilitário `resources/js/lib/image-capture.ts` para redimensionar/comprimir fotos no navegador (`<= 1200 px` JPEG) antes do upload, evitando o teto de 4,5 MB na Vercel.

### 18. Definition of Done

- [x] `Definition Gate` está `Passed`.
- [x] `Plan Gate` está `Passed`.
- [x] `Delivery Gate` está `Passed`.
- [x] Todos os cenários `AC` aplicáveis passam.
- [x] Todos os requisitos possuem evidência de verificação.
- [x] Todas as tarefas na seção 14 estão concluídas.
- [x] Testes e checks estáticos disponíveis passam.
