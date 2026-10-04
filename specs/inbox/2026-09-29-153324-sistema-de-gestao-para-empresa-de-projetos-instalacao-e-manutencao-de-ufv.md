# Inbox: Sistema de Gestão para Empresa de Projetos, Instalação e Manutenção de UFV

| Metadado | Valor |
| --- | --- |
| Status | Capturada |
| Capturada em | 2026-09-29T18:33:24Z |
| Slug | sistema-de-gestao-para-empresa-de-projetos-instalacao-e-manutencao-de-ufv |
| Origem | Input do usuário |
| Processamento | Análise inicial sem perguntas |
| Sessão de descoberta | Captura de PRD inicial via Inbox |
| Turno da conversa | 1 |
| Integridade do original | SHA-256 `43040fb3e6998e5ce98af10d1905e59230012107fda2a1b72f6288f993eaef74` |
| Backlog derivado | Nenhum |
| Spec derivada | Nenhuma |

## Texto original

# PRD — Sistema de Gestão para Empresa de Projetos, Instalação e Manutenção de UFV

**Versão:** 1.0 (Rascunho Inicial) | **Data:** Setembro/2026 | **Autor:** Produto Interno

---

## 1. Visão Geral do Produto

### 1.1 Resumo Executivo
Sistema de gestão integrado (ERP setorial) para empresa de EPC (Engineering, Procurement and Construction) fotovoltaico com foco em **minigeração** e **microgeração**, cobrindo todo o ciclo de vida da usina: da prospecção comercial até a manutenção recorrente pós-obra, unificando CRM, engenharia, suprimentos, almoxarifado/ferramentaria, obras de campo, O&M e financeiro por projeto.

### 1.2 Problema a ser Resolvido
Hoje a operação depende de processos fragmentados (WhatsApp, planilhas, pastas soltas de arquivos), causando: retrabalho em obra por uso de projetos desatualizados, falta de rastreabilidade de ferramentas e materiais, ausência de visão consolidada de custo real por projeto, e dificuldade de controlar prazos regulatórios junto às concessionárias.

### 1.3 Objetivos do Produto
- Centralizar o ciclo de vida completo da usina (CRM → Engenharia → Homologação → Obra → O&M) em uma única fonte de verdade.
- Garantir rastreabilidade de documentos técnicos, materiais e ferramentas.
- Dar visibilidade financeira em tempo real por projeto (previsto vs. realizado).
- Viabilizar a receita recorrente de O&M com gestão de contratos e agenda preventiva.
- Permitir controle de acesso granular por papel/projeto (engenheiro só vê seus projetos).

### 1.4 Fora de Escopo (nesta versão)
- Integração automática com portais de concessionárias (SGA, CPFL, etc.).
- Integração via API com monitoramento de inversores (Deye, Growatt, Huawei, Sungrow).
- Portal externo de autoatendimento para o cliente final.

> Esses itens ficam mapeados como **Fase 2 (Roadmap Futuro)**.

---

## 2. Personas e Perfis de Acesso

| Perfil | Descrição | Nível de Acesso |
|---|---|---|
| **Administrador/Diretoria** | Visão completa da empresa | Total, todos os módulos e projetos |
| **Comercial/Vendedor** | Gerencia funil e propostas | CRM completo; sem acesso a custos internos de obra |
| **Engenheiro Responsável (fixo ou terceiro)** | Responde tecnicamente pelos projetos designados | **Restrito apenas aos projetos em que está alocado como responsável** |
| **Encarregado de Campo/Instalador** | Executa a obra, preenche RDO | Apenas projetos/obras designados; sem acesso financeiro |
| **Almoxarife** | Controla estoque e ferramentaria | Módulo de Almoxarifado e Ferramentaria |
| **Técnico de O&M** | Executa manutenções preventivas/corretivas | Agenda e chamados designados a ele |
| **Financeiro/Administrativo** | Gestão de custos, contas a pagar/receber | Módulo Financeiro e Centro de Custos |

---

## 3. Arquitetura Funcional — Macrosetores e Módulos

O sistema é organizado em **7 macrosetores**, todos conectados por uma entidade central: **Projeto/Usina**.

```
CRM → PROJETO/USINA (núcleo) → Engenharia → Suprimentos → Obra/Campo → O&M
                                     ↓
                        Almoxarifado/Ferramentaria (transversal)
                                     ↓
                          Financeiro (transversal, por projeto)
```

---

## 4. Requisitos Funcionais Detalhados por Módulo

### MÓDULO 1 — CRM / Comercial

**Entidades principais:** `Lead`, `Unidade Consumidora (UC)`, `Proposta`, `Contrato`

**Requisitos Funcionais (RF):**
- RF1.1 — Cadastrar lead com dados de contato, origem (indicação, site, evento) e responsável comercial.
- RF1.2 — Funil de vendas em Kanban com etapas: Prospecção → Visita Técnica/Vistoria Preliminar → Proposta Enviada → Negociação → Contrato Assinado → Perdido.
- RF1.3 — Cadastrar Unidade(s) Consumidora(s) do cliente: concessionária, número da UC, classe (Grupo A/B), histórico de consumo (kWh/mês), demanda contratada.
- RF1.4 — Gerar proposta técnico-comercial com escopo (kWp, qtd. módulos, modelo de inversor, prazo estimado, condições de pagamento).
- RF1.5 — Ao marcar contrato como "Assinado", o sistema deve **criar automaticamente** a entidade Projeto/Usina, herdando dados do cliente, UC e escopo vendido.
- RF1.6 — Histórico completo de interações por cliente (timeline).

**Critério de Aceite:** Nenhuma usina pode existir no sistema sem estar vinculada a um contrato assinado ou ser criada manualmente por um Administrador (para casos legados).

---

### MÓDULO 2 — Cadastro Central de Projeto/Usina (Núcleo do Sistema)

**Entidade principal:** `Projeto` (chave estrangeira para todos os outros módulos)

**Campos essenciais:**
- Código único do projeto, cliente vinculado, UC vinculada, potência (kWp), tipo (solo/telhado/carport), status geral (Em Engenharia / Em Homologação / Em Obra / Concluído / Em O&M).
- Endereço/coordenadas da usina.
- Engenheiro(s) responsável(is) designado(s) — **campo obrigatório que define a permissão de acesso**.
- Equipe de instalação designada (própria ou terceirizada).

**RF2.1** — Cada projeto deve ter uma "página única" (dashboard do projeto) agregando abas: Engenharia, Homologação, Compras, Obra/RDO, Financeiro, O&M (pós-entrega).

**RF2.2** — Controle de permissão: usuário com perfil "Engenheiro" só visualiza projetos onde consta como responsável designado.

---

### MÓDULO 3 — Engenharia e Homologação

**Entidades:** `Documento Técnico`, `Revisão`, `Etapa de Homologação`

**RF3.1 — Repositório com Versionamento Simplificado:**
- Upload de documentos (unifilar, memorial descritivo, ART/TRT, laudo estrutural) vinculados ao projeto.
- Cada documento possui: `Número da Revisão` (R00, R01, R02...), `Status` (Vigente / Obsoleto), `Notas da Alteração` (texto livre descrevendo o motivo da mudança).
- Ao subir uma nova revisão do mesmo documento, o sistema marca automaticamente a anterior como "Obsoleta" e a nova como "Vigente".
- Apenas o documento marcado como "Vigente" aparece em destaque para a equipe de obra.

**RF3.2 — Kanban de Homologação junto à Concessionária:**
- Colunas fixas: Solicitação de Acesso → Parecer de Acesso Emitido → Projeto Aprovado → Execução de Obra da Concessionária (se houver) → Pedido de Vistoria → Vistoria Aprovada → Ligação/Troca de Medidor → Usina Energizada.
- Cada card = 1 projeto, com data de entrada em cada etapa (para medir prazo médio por fase) e campo de anexo (protocolo, parecer, ofício).
- Alertas de prazo (ex: sinalizar visualmente se um card está parado há mais de X dias em uma etapa).

---

### MÓDULO 4 — Suprimentos e Compras

**Entidades:** `Lista de Materiais (BOM)`, `Requisição de Compra`, `Pedido de Compra`, `Fornecedor`

**RF4.1** — Engenharia gera a Lista de Materiais (BOM) do projeto (módulos, inversores, estruturas, cabos CC/CA, proteções, transformador/subestação se aplicável).

**RF4.2** — Compras são feitas por projeto (compra casada): cada requisição vincula-se obrigatoriamente a um Projeto.

**RF4.3** — Pedido de compra registra fornecedor, prazo de entrega prometido, valor, nota fiscal e local de entrega (direto na obra ou no galpão/almoxarifado).

**RF4.4** — Status de rastreamento: Requisitado → Pedido Enviado → Em Trânsito → Entregue (Parcial/Total).

**RF4.5** — Cadastro de fornecedores com histórico de preços e prazos por item, útil para comparação em compras futuras.

---

### MÓDULO 5 — Almoxarifado e Ferramentaria (Patrimônio)

**Entidades:** `Item de Estoque`, `Movimentação de Estoque`, `Ativo/Ferramenta`, `Termo de Responsabilidade`

**RF5.1 — Estoque de Insumos:**
- Cadastro de itens consumíveis (conectores, terminais, eletrodutos, parafusaria) com quantidade mínima, unidade de medida e custo médio.
- Entrada de estoque vinculada à nota fiscal do fornecedor.
- Saída de estoque **obrigatoriamente vinculada a um Projeto** (para alimentar o custo real do projeto no módulo financeiro).

**RF5.2 — Ferramentaria e Maquinário:**
- Cadastro de ativos: torquímetros, cravadeiras, alicates amperímetros/termográficos, drones, caminhão munck, EPIs, com número de patrimônio e data de aquisição.
- Campo de **calibração/manutenção periódica** para instrumentos de medição, com alerta de vencimento.

**RF5.3 — Termo de Responsabilidade Digital:**
- Ao retirar um ativo, o sistema registra: responsável (encarregado/engenheiro), data de saída, projeto de destino, e assinatura/aceite digital (pode ser via confirmação em app/tela).
- Ao devolver, registra data de devolução e estado do equipamento (íntegro/avariado).
- Relatório de "quem está com o quê" em tempo real.

---

### MÓDULO 6 — Gestão de Obras e Campo

**Entidades:** `Cronograma/Marco de Obra`, `RDO (Relatório Diário de Obra)`, `Equipe`

**RF6.1 — Cronograma por Marcos:**
- Etapas padrão configuráveis: Mobilização/Cerca → Terraplanagem/Fundações → Montagem de Estruturas → Instalação de Módulos → Cabeamento CC/CA → Instalação de Inversores/Subestação → Comissionamento → Entrega Técnica.
- Data prevista vs. data realizada por marco, com % de avanço da obra.

**RF6.2 — RDO Digital:**
- Preenchimento diário via dispositivo móvel pela equipe de campo (própria ou terceirizada).
- Campos: data, condição climática, número de colaboradores em campo, atividades executadas no dia, ocorrências/imprevistos, upload de fotos.
- RDOs ficam associados ao projeto e visíveis ao engenheiro responsável e à diretoria.

**RF6.3 — Gestão de Equipes:**
- Cadastro de equipes (próprias e terceirizadas) e alocação a projetos específicos.
- Vínculo entre equipe alocada e permissão de acesso (equipe só vê RDO e cronograma dos projetos em que está alocada).

---

### MÓDULO 7 — Operação e Manutenção (O&M)

**Entidades:** `Contrato de Manutenção`, `Agenda Preventiva`, `Chamado Corretivo`, `Relatório de Visita Técnica`

**RF7.1 — Contratos de Manutenção Recorrente:**
- Vinculados ao projeto/usina já concluído.
- Periodicidade (mensal/trimestral/semestral), escopo contratado (lavagem de módulos, termografia, reaperto de conexões, testes de isolamento), valor recorrente e data de renovação.

**RF7.2 — Agenda Preventiva:**
- Geração automática de próximas visitas com base na periodicidade contratada.
- Visão de calendário/agenda por técnico responsável.

**RF7.3 — Chamados Corretivos:**
- Abertura manual pela equipe interna (ao receber solicitação do cliente por telefone/e-mail/WhatsApp).
- Campos: descrição do problema, gravidade/prioridade, prazo (SLA) de atendimento, técnico designado, status (Aberto/Em Atendimento/Resolvido).

**RF7.4 — Relatório Técnico de Visita:**
- Preenchido pelo técnico em campo: checklist de itens verificados, medições (tensão/corrente/isolamento), fotos de antes/depois, observações e assinatura de conclusão.

---

### MÓDULO 8 — Financeiro e Administrativo (por Projeto)

**Entidades:** `Contas a Pagar`, `Contas a Receber`, `Centro de Custo do Projeto`

**RF8.1** — Contas a receber vinculadas aos marcos contratuais de pagamento do cliente (ex: sinal, medição intermediária, entrega final).

**RF8.2** — Contas a pagar vinculadas a fornecedores (compras) e terceiros (medições de mão de obra).

**RF8.3 — Centro de Custo por Projeto (DRE da Obra):**
- Comparativo automático: Valor Vendido vs. Custo Real Acumulado (soma de saídas de almoxarifado + pedidos de compra + pagamentos a terceiros vinculados ao projeto).
- Indicador de margem em tempo real por projeto.

---

## 5. Controle de Acesso e Permissões (Regra Transversal)

| Ação | Admin | Comercial | Engenheiro | Campo/Instalador | Almoxarife | O&M | Financeiro |
|---|---|---|---|---|---|---|---|
| Ver todos os projetos | ✅ | ❌ | ❌ (só os seus) | ❌ (só os seus) | ❌ | ❌ (só os seus) | ✅ |
| Criar/editar propostas | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Upload de documento técnico | ✅ | ❌ | ✅ (projetos próprios) | ❌ | ❌ | ❌ | ❌ |
| Preencher RDO | ✅ | ❌ | ✅ (projetos próprios) | ✅ (projetos próprios) | ❌ | ❌ | ❌ |
| Movimentar estoque/ferramenta | ✅ | ❌ | ❌ | Solicita | ✅ | Solicita | ❌ |
| Ver custos/financeiro do projeto | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| Abrir/gerenciar chamado O&M | ✅ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ |

---

## 6. Requisitos Não Funcionais

- **Acesso mobile-first** para RDO, termos de responsabilidade e relatórios de O&M (equipe de campo usa celular/tablet).
- **Anexos e fotos** devem suportar upload direto de câmera do dispositivo.
- **Auditoria:** todo registro crítico (documento técnico, movimentação de estoque, termo de ferramenta) deve manter log de quem fez e quando.
- **Notificações/alertas:** prazos de homologação parados, calibração de instrumento vencendo, estoque abaixo do mínimo, contrato de O&M próximo do vencimento.
- **Escalabilidade:** modelo de dados deve suportar múltiplos projetos simultâneos e múltiplas equipes.

---

## 7. Roadmap Sugerido

**Fase 1 — MVP (Fundação):**
Módulo 2 (Cadastro Central de Projeto) → Módulo 1 (CRM) → Módulo 3 (Engenharia/Homologação) → Módulo 6 (Obra/RDO).

**Fase 2 — Operação Completa:**
Módulo 4 (Suprimentos) → Módulo 5 (Almoxarifado/Ferramentaria) → Módulo 8 (Financeiro).

**Fase 3 — Recorrência e Expansão:**
Módulo 7 (O&M completo) → Integrações futuras (concessionárias, monitoramento de inversores, portal do cliente).

---

## 8. Métricas de Sucesso do Sistema

- Redução do tempo médio de homologação (visibilidade por etapa do Kanban).
- Redução de retrabalho em obra por uso de documento desatualizado (rastreado via módulo de revisão).
- % de RDOs preenchidos no prazo (adoção pela equipe de campo).
- Margem real vs. margem prevista por projeto (Centro de Custo).
- Taxa de renovação de contratos de O&M.

## Contexto consultado

`prd_sistema_gestao.txt` (PRD da empresa de engenharia e instalação solar fotovoltaica)

## Resumo processado

**Inferência:** ERP setorial integrado para empresa de EPC fotovoltaico com foco em micro e minigeração, unificando CRM, núcleo central de projetos/usinas, engenharia com controle de revisões técnicas, homologação com concessionárias, compras casadas por projeto, almoxarifado e ferramentaria com termos de responsabilidade, gestão de obras de campo via RDO móvel, contratos e chamados de O&M, e módulo financeiro com DRE em tempo real por projeto.

## Análise inicial

### Problema ou oportunidade

**Declaração ou inferência identificada:** Declaração: Dependência de processos fragmentados e informais (WhatsApp, planilhas e pastas soltas), resultando em retrabalho em obras por uso de projetos desatualizados, perda de rastreabilidade de ferramentas e insumos, falta de visibilidade do custo real e margem por projeto, além de dificuldade no controle de prazos regulatórios junto às concessionárias de energia.

### Pessoas afetadas ou beneficiadas

**Declaração ou inferência identificada:** Declaração:
- Administrador/Diretoria: visão completa de todos os módulos, projetos e finanças;
- Comercial/Vendedor: gestão de funil Kanban, UCs, propostas e contratos, sem acesso a custos internos;
- Engenheiro Responsável: gestão técnica restrita aos projetos em que está designado;
- Encarregado de Campo/Instalador: execução da obra e preenchimento de RDO nos projetos alocados, sem acesso financeiro;
- Almoxarife: controle de estoque, insumos e ferramentaria com alertas de calibração;
- Técnico de O&M: agenda preventiva e atendimento de chamados corretivos designados;
- Financeiro/Administrativo: gestão de contas a pagar/receber e apuração do centro de custo/DRE por projeto.

### Resultado ou valor esperado

**Declaração ou inferência identificada:** Declaração:
- Centralização de todo o ciclo de vida da usina (CRM → Engenharia → Homologação → Obra → O&M) em fonte única da verdade;
- Rastreabilidade integral de documentos técnicos, ferramentas e materiais consumidos;
- Visibilidade financeira em tempo real do previsto vs. realizado com margem por projeto;
- Estruturação de receita recorrente de pós-venda via contratos e agenda preventiva de O&M;
- Controle de acesso e sigilo granular por perfil e alocação por projeto.

### Sinais de escopo, regras ou solução

**Sinais extraídos, não decisões:** Declaração:
- 8 macrosetores/módulos articulados em torno da entidade Projeto/Usina como chave central;
- Regra de criação: Projeto/Usina só nasce a partir de Contrato Comercial marcado como 'Assinado' ou criação manual por Administrador (casos legados);
- Versionamento documental rigoroso (R00, R01, etc.) onde cada nova versão torna a anterior obsoleta e apenas a vigente fica visível em destaque para o campo;
- Kanban de Homologação com 7 colunas sequenciais e alertas de dias parado por etapa;
- Compras e saídas de almoxarifado obrigatoriamente vinculadas ao centro de custo de um Projeto;
- Termo de Responsabilidade digital para ferramentas e maquinários com registro de estado na entrega e devolução;
- RDO digital mobile-first com registro de clima, efetivo, fotos e ocorrências;
- Gestão de contratos de O&M (lavagem, termografia, reaperto) com agenda preventiva automática e chamados corretivos com SLA;
- Itens expressamente fora de escopo no MVP: integração automática de portais de concessionárias, APIs de monitoramento de inversores e portal externo do cliente final (previstos para fases posteriores).

### Informações que talvez precisem ser guardadas

**Sinais para conversar depois, não confirmação:** Declaração:
- CRM: Lead, Unidade Consumidora (UC: concessionária, número, Grupo A/B, histórico kWh/mês, demanda), Proposta Comercial, Contrato Assinado;
- Núcleo: Projeto/Usina (código, cliente, UC, kWp, tipo solo/telhado/carport, status, endereço/coordenadas, engenheiros responsáveis, equipes alocadas);
- Engenharia/Homologação: Documento Técnico (tipo, anexo, ART/TRT), Revisão (número, status vigente/obsoleto, notas de alteração), Etapa de Homologação (protocolo, parecer, ofício, prazos);
- Suprimentos e Estoque: Lista de Materiais (BOM), Fornecedor, Requisição de Compra, Pedido de Compra (nota fiscal, local de entrega), Item de Estoque, Movimentação de Estoque;
- Patrimônio/Ferramentas: Ativo/Ferramenta (patrimônio, data aquisição, calibração, manutenção), Termo de Responsabilidade (responsável, data saída/devolução, estado, aceite digital);
- Obra/Campo: Marco de Cronograma (previsto vs realizado, % avanço), Equipe (própria/terceirizada), RDO (data, clima, equipe, atividades, imprevistos, fotos);
- O&M: Contrato de Manutenção (periodicidade, escopo, valor, renovação), Agenda Preventiva, Chamado Corretivo (problema, prioridade, SLA, status), Relatório de Visita Técnica (checklist, medições V/I/isolamento, fotos, assinatura);
- Financeiro: Contas a Receber (marcos de pagamento), Contas a Pagar (fornecedores/terceiros), Centro de Custo/DRE do Projeto;
- Auditoria: Logs de data, hora e autor para alterações em documentos, estoque e termos.

### Riscos e dependências

**Análise preliminar:** Declaração/Inferência:
- Aderência e conectividade da equipe de campo no preenchimento do RDO e baixa de ferramentas em locais remotos de usinas de solo;
- Complexidade nas políticas de autorização e isolamento de dados (engenheiros e técnicos só acessam seus projetos alocados);
- Armazenamento e tráfego de mídia (fotos de obras, relatórios de visita e PDFs técnicos pesados);
- Risco regulatório de mudança de normas/prazos de concessionárias exigindo flexibilidade no fluxo de homologação;
- Risco de subnotificação de avarias em ferramentas na devolução.

## Possíveis direções futuras

**Hipóteses para backlog ou spec, não requisitos:** Inferência:
- Fase 1 (MVP/Fundação): Cadastro Central de Projetos (M2) + CRM essencial (M1) + Engenharia/Homologação básica (M3) + Gestão de Obra e RDO móvel (M6);
- Fase 2 (Operação Completa): Suprimentos (M4) + Almoxarifado/Ferramentaria com termos digitais (M5) + Financeiro e DRE de projeto (M8);
- Fase 3 (O&M e Integrações): Módulo O&M completo (M7) + integrações com concessionárias, portais de telemetria de inversores e portal do cliente.

## Pontos a revisar no futuro

**A revisar:**
- Tecnologia de assinatura/aceite digital dos termos de responsabilidade (rubrica touch em tela, token SMS/WhatsApp ou confirmação autenticada);
- Mecanismo de sincronização offline para o RDO e relatórios de campo em áreas sem cobertura de dados 4G/5G;
- Definição da stack tecnológica (backend, frontend, mobile/PWA, banco de dados relacional e storage para fotos/arquivos);
- Regras de importação e saneamento para projetos em andamento ou legados já energizados;
- Estratégia de precificação e faturamento dos contratos recorrentes de O&M.

## Rastreabilidade

- Formulação original preservada integralmente nesta captura.
- Análises não substituem decisões do usuário.
- Backlogs e specs derivados devem referenciar este arquivo.

## Próximo passo

Manter em `specs/inbox/` ou refinar com `$specsfy-02-backlog`.
