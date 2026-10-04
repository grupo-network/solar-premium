# Backlog: Sistema de Gestão para Empresa de Projetos, Instalação e Manutenção de UFV

| Metainformação | Valor |
| --- | --- |
| ID | BACKLOG-0001 |
| Status | Promoted |
| Produto | ERP EPC Fotovoltaico (Solar Premium) |
| Épico | Ciclo de Vida da Usina Solar (da Venda ao O&M) |
| Funcionalidade | Plataforma Central de Gestão Integrada |
| Tipo | Épico |
| Prioridade | Alta |
| Milestones | M01 (MVP - Fundação) |
| Criado em | 2026-09-29 |
| Spec promovida | specs/draft/0001-sistema-de-gestao-para-epc-fotovoltaico/spec.md |

## Ideia original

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

## Problema percebido

Operação dependente de processos fragmentados (WhatsApp, planilhas e pastas soltas), causando retrabalho em obras por uso de projetos desatualizados, falta de rastreabilidade de ferramentas e materiais, ausência de visão consolidada de custo real/margem por projeto, e dificuldade no controle de prazos regulatórios junto às concessionárias.

## Pessoa afetada ou beneficiada

Administrador/Diretoria, Comercial/Vendedor, Engenheiro Responsável, Encarregado de Campo/Instalador, Almoxarife, Técnico de O&M e Financeiro/Administrativo.

## Resultado ou valor esperado

Centralizar o ciclo de vida completo da usina (CRM → Engenharia → Homologação → Obra → O&M) em fonte única da verdade, garantindo rastreabilidade documental e de ferramentas, visibilidade financeira em tempo real do previsto vs. realizado por projeto, receita recorrente de O&M e controle granular de permissões por projeto alocado.

## Contexto

ERP setorial completo para EPC de energia solar fotovoltaica (micro e minigeração) articulado em torno da entidade central Projeto/Usina, com 8 módulos integrados e roadmap dividido em Fase 1 (MVP: Projetos + CRM + Engenharia/Homologação + Obra/RDO), Fase 2 (Suprimentos + Almoxarifado + Financeiro) e Fase 3 (O&M + integrações).

## Referências relacionadas

- [specs/inbox/2026-09-29-153324-sistema-de-gestao-para-empresa-de-projetos-instalacao-e-manutencao-de-ufv.md](file:///c:/APPs/solar-premium/specs/inbox/2026-09-29-153324-sistema-de-gestao-para-empresa-de-projetos-instalacao-e-manutencao-de-ufv.md) (Captura original da Inbox)
- [prd_sistema_gestao.txt](file:///c:/APPs/solar-premium/prd_sistema_gestao.txt) (PRD de especificação do produto)

## Comportamento esperado

- **Criação do Projeto:** Ao marcar um Contrato Comercial como "Assinado", o sistema instancia automaticamente a entidade central `Projeto/Usina`, herdando dados de cliente, unidades consumidoras (UC) e escopo técnico vendido.
- **Painel Central do Projeto:** Cada projeto concentra abas de Engenharia, Homologação, Compras, Obra/RDO, Financeiro e O&M (pós-entrega).
- **Controle de Revisões Técnicas:** Ao subir uma nova revisão de documento técnico (R00, R01, etc.), o sistema marca a versão anterior como "Obsoleta" e a nova como "Vigente", disponibilizando apenas a versão vigente em destaque para os instaladores de campo.
- **Kanban de Homologação:** Gerencia as 7 etapas regulatórias sequenciais com cronômetro de dias parados e campo de anexos comprobatórios (protocolos/pareceres).
- **Vínculo Obrigatório por Projeto:** Requisições de compra, pedidos e retiradas de insumos do almoxarifado exigem associação explícita ao ID do Projeto.
- **Termo Digital de Ferramentas:** Registro de retirada e devolução com conferência de avarias e aceite digital do encarregado/engenheiro.
- **RDO Móvel:** Preenchimento diário por obra via celular/tablet com upload de fotos, registro climático, contingente e ocorrências.
- **Ciclo Preventivo e Corretivo de O&M:** Geração automática de cronograma de visitas preventivas baseado em contrato e controle de chamados com SLA.
- **Centro de Custo e DRE:** Cálculo contínuo em tempo real de custo previsto vs. realizado e margem de contribuição da obra.

## Regras de negócio

- **RN1 (Criação de Usinas):** Nenhuma usina pode ser criada sem contrato assinado vinculado, exceto por administradores para cadastro de usinas legadas.
- **RN2 (Isolamento de Engenharia):** Usuários com perfil "Engenheiro Responsável" só visualizam e gerenciam projetos nos quais estão nominalmente designados.
- **RN3 (Isolamento de Campo):** Encarregados e instaladores só acessam o RDO e o cronograma dos projetos em que estão alocados como equipe.
- **RN4 (Custo Casado por Obra):** Toda saída física de estoque e requisição de compra precisa apontar obrigatoriamente para um Projeto.
- **RN5 (Versionamento de Documentos):** Ao subir nova revisão técnica (ex: R01), o sistema marca a anterior (R00) como obsoleta e a nova como vigente de forma direta no repositório; a equipe de campo acessa sempre e exclusivamente a revisão vigente, sem impor bloqueios ao preenchimento de RDOs.
- **RN6 (Responsabilidade Patrimonial):** Toda movimentação de instrumentos e ferramentas com calibração periódica exige termo digital de responsabilidade.
- **RN7 (Alertas de Prazo):** Alertas visuais e notificações automáticas para cards de homologação parados acima do limiar configurado e ferramentas com calibração próxima do vencimento.
- **RN8 (Exigências e Reprovações da Concessionária):** Quando a concessionária emitir pendência técnica ou reprovar vistoria, o card de homologação pode ser marcado com a flag "Em Exigência", registrando o ofício da concessionária, prazo limite para atendimento e permitindo o retorno à etapa necessária para readequação sem perda do histórico.
- **RN9 (Relação 1:1 de UC no MVP):** No MVP da Fase 1, cada Projeto/Usina vincula-se a exatamente uma Unidade Consumidora (UC) física local onde os painéis/equipamentos são instalados (modelo de geração junto à carga); rateio de créditos para múltiplas UCs remotas/beneficiárias fica fora do escopo do MVP.
- **RN10 (Aprovação Técnica de RDO):** O RDO submetido pela equipe de campo entra no status "Submetido" (pendente de análise). O Engenheiro Responsável pelo projeto (ou Administrador) deve revisar as fotos, contingente e atividades executadas, podendo "Aprovar" (consolidando o avanço oficial da obra) ou "Solicitar Ajuste" com apontamento textual de correção para o encarregado.
- **RN11 (Transição Manual de Status Geral do Projeto):** A mudança entre os status macro da usina (`Em Engenharia`, `Em Homologação`, `Em Obra`, `Concluído`) é 100% manual por dropdown no cabeçalho do projeto, restrita ao Engenheiro Responsável designado ou ao Administrador, dando total controle de governança à equipe técnica.
- **RN12 (Arquitetura e Interface):** Aplicação estruturada com backend Laravel (API REST e policies) e frontend React com Tailwind CSS e componentes shadcn/ui. Formulários rápidos (novo RDO, envio de revisão, criação de lead) abrem em Painéis Laterais (Sheets/Drawers), enquanto o Dashboard do Projeto, listagens e funis utilizam páginas dedicadas com DataGrid e Kanbans.
- **RN13 (Dimensionamento e Geração Automática de Propostas):** O sistema deve fornecer dimensionamento solar preliminar a partir da média de consumo mensal (kWh/mês) da UC, sugerindo potência (kWp), estimativa de geração mensal e equipamentos; o vendedor pode ajustar manualmente os parâmetros (marca/modelo de módulos e inversores, valor final e condições de pagamento) e acionar a geração do documento em PDF padronizado com o modelo visual da empresa.
- **RN14 (Múltiplas Propostas e Seleção de Opção Vencedora):** A oportunidade comercial pode conter múltiplas propostas técnico-comerciais (diferentes opções de equipamentos, marcas, potência ou formas de pagamento). Ao avançar a oportunidade para "Contrato Assinado", o vendedor seleciona a proposta que foi aprovada pelo cliente; apenas os dados técnicos e financeiros dessa proposta vencedora são transferidos para compor o escopo do `Projeto/Usina`. As demais propostas permanecem registradas no histórico do CRM com status "Não Selecionada".

## Critérios de aceitação

- **Cenário 1 — Transição de Contrato para Projeto:**
  - *Given* um contrato comercial em negociação com proposta aprovada,
  - *When* o vendedor marcar o status como "Assinado",
  - *Then* uma nova entidade `Projeto/Usina` deve ser criada automaticamente com código único, vinculada ao cliente e UC, e com status inicial "Em Engenharia".
- **Cenário 2 — Isolamento de Acesso do Engenheiro:**
  - *Given* um Engenheiro autenticado no sistema,
  - *When* ele acessar a listagem de projetos,
  - *Then* a listagem deve exibir estritamente os projetos onde seu identificador consta como responsável técnico designado.
- **Cenário 3 — Versionamento Automático de Documento Técnico:**
  - *Given* um projeto com diagrama unifilar vigente na revisão R00,
  - *When* o engenheiro fizer upload da revisão R01 com notas de alteração,
  - *Then* o arquivo R00 deve ter status alterado para "Obsoleto", R01 torna-se "Vigente", e o painel de campo deve exibir exclusivamente a R01.
- **Cenário 4 — Bloqueio de Saída sem Projeto:**
  - *Given* uma tentativa de baixa de materiais de consumo no almoxarifado,
  - *When* o operador não selecionar um Projeto/Usina de destino,
  - *Then* o sistema deve rejeitar a operação e impedir a saída do estoque.
- **Cenário 5 — Fechamento Diário de RDO:**
  - *Given* uma equipe alocada em campo executando montagem de estruturas,
  - *When* o encarregado preencher o RDO com dados climáticos, atividades, fotos da câmera e submeter,
  - *Then* o RDO fica gravado com carimbo de data/hora e autor, associado ao projeto e acessível à diretoria e engenharia.
- **Cenário 6 — Dimensionamento e Emissão de Proposta em PDF:**
  - *Given* uma Unidade Consumidora com histórico de consumo informado (ex: 800 kWh/mês),
  - *When* o vendedor acionar "Gerar Proposta",
  - *Then* o sistema dimensiona automaticamente a potência recomendada, permite ajustes de preço/condições e gera um arquivo PDF diagramado com base no modelo visual da empresa contendo memorial descritivo, estimativa de geração e condições comerciais.
- **Cenário 7 — Múltiplas Propostas e Seleção da Vencedora:**
  - *Given* uma oportunidade no CRM com três propostas distintas geradas (Opção A com inversor string, Opção B com microinversores, Opção C com condição à vista),
  - *When* o cliente aprovar a Opção B e o vendedor marcar a oportunidade como "Contrato Assinado",
  - *Then* o sistema exige a indicação da proposta aprovada, gera o `Projeto/Usina` herdando os dados e lista de equipamentos exclusivamente da Opção B, e atualiza o status da Opção B para "Aprovada" e das opções A e C para "Não Selecionada".

## Qualidades e operação

- **Segurança:** Controle granular de acesso baseado em papéis (RBAC) com filtros a nível de linha (Row Level Security) para engenheiros e equipes de campo.
- **Privacidade e Sigilo:** Dados comerciais e margem financeira dos projetos ocultos para instaladores, almoxarifes e engenheiros terceirizados.
- **Usabilidade / Mobile-first:** Interfaces de RDO, devolução de ferramentas e vistorias de O&M desenhadas com componentes otimizados para toque em telas móveis e upload direto da câmera.
- **Desempenho e Volume:** Suporte a múltiplos anexos fotográficos e documentos técnicos com otimização/compressão de imagem no client-side para redes móveis instáveis.
- **Auditoria e Observabilidade:** Logs imutáveis de criação, edição e alteração de status em documentos técnicos, ordens de compra, termos de responsabilidade e estoque.

## Dependências

- Entidade central `Projeto/Usina` requer dados cadastrais de Clientes e Unidades Consumidoras (CRM);
- Módulos dependentes de `Projeto`: Engenharia, Homologação, Compras, Almoxarifado, Obra/RDO, Financeiro e O&M;
- Provedor de armazenamento de arquivos/objetos (Blob/S3) para fotos de RDO e documentos de engenharia.

## Situações de erro

- Tentativa de acesso a projeto não designado: exibir mensagem informativa e registrar log de tentativa não autorizada;
- Falha de conexão durante preenchimento de RDO: retenção dos dados localmente no navegador/dispositivo para reenvio;
- Tentativa de retirar instrumento de medição com calibração vencida: alerta impeditivo com direcionamento ao almoxarife.

## Escopo

- **Dentro (Fase 1 — MVP / Fundação):**
  - Módulo 2: Cadastro Central de Projeto/Usina e dashboard consolidado;
  - Módulo 1: CRM comercial (Leads, UCs, Propostas e conversão automática para Projeto);
  - Módulo 3: Engenharia com versionamento R00/R01 e Kanban de Homologação;
  - Módulo 6: Gestão de Obras com cronograma de marcos e RDO digital mobile-first.
- **Dentro (Fase 2 — Operação Completa):**
  - Módulo 4: Suprimentos e Compras casadas por projeto;
  - Módulo 5: Almoxarifado e Ferramentaria com Termos de Responsabilidade digitais;
  - Módulo 8: Financeiro e DRE de Obra (previsto vs realizado).
- **Dentro (Fase 3 — Recorrência):**
  - Módulo 7: Operação e Manutenção (O&M) com contratos recorrentes, agenda preventiva e chamados.
- **Fora de Escopo (Explicitamente mapeado no PRD para fases futuras):**
  - Integração via API ou RPA com portais das distribuidoras de energia (SGA, CPFL, Enel, Cemig, etc.);
  - Telemetria e integração via API com monitoramento de inversores (Deye, Growatt, Huawei, Sungrow);
  - Portal web ou aplicativo externo de autoatendimento para o cliente final.

## Dúvidas, decisões e riscos

- **Decisão Confirmada 1 (Estratégia de Fatiamento das Especificações):** Fatiar pelo Roadmap do PRD iniciando pela Fase 1 (MVP — Fundação), cobrindo Módulo 2 (Projetos), Módulo 1 (CRM), Módulo 3 (Engenharia/Homologação) e Módulo 6 (Obras/RDO).
- **Decisão Confirmada 2 (Conectividade e Preenchimento do RDO em Campo):** Preenchimento assíncrono. O encarregado/operador tira as fotos no local da obra e, quando retomar a conexão (ou ao final da jornada), preenche o RDO com a data correspondente e faz o upload das fotos armazenadas no dispositivo.
- **Decisão Confirmada 3 (Homologação — Exigências e Reprovações):** Flag de "Em Exigência" no card do Kanban com registro de ofício da concessionária, prazo limite e suporte a retorno de etapa para readequação.
- **Decisão Confirmada 4 (Unidades Consumidoras):** 1 UC única física local por usina instalada no MVP (geração junto à carga); rateio de créditos para múltiplas UCs remotas/beneficiárias fica fora do escopo do MVP.
- **Decisão Confirmada 5 (Ciclo de Vida do RDO):** O RDO entra como "Submetido" e requer validação do Engenheiro Responsável do projeto ("Aprovar" ou "Solicitar Ajuste").
- **Decisão Confirmada 6 (Transição de Status Geral do Projeto):** 100% manual por dropdown no cabeçalho do projeto, alterado exclusivamente pelo Engenheiro Responsável ou Administrador.
- **Decisão Confirmada 7 (Versionamento Técnico e Obra):** Atualização direta no repositório; nova revisão torna-se vigente e anterior obsoleta automaticamente, sem travas ou bloqueios no envio de RDOs.
- **Decisão Confirmada 8 (Stack Tecnológica e Interface):** Backend Laravel (PHP) com Octane/Swoole e frontend React com Tailwind CSS e shadcn/ui; Painéis Laterais (Sheets/Drawers) para ações rápidas e páginas dedicadas com DataGrid e Kanbans para Dashboard e funis.
- **Decisão Confirmada 9 (Geração Automática de Proposta Comercial):** O sistema integra dimensionamento solar preliminar baseado no consumo da UC (potência kWp, geração estimada, equipamentos) com ajuste pelo vendedor e injeção automática em template visual padronizado para geração do PDF formal.
- **Decisão Confirmada 10 (Estruturação de Múltiplas Propostas):** Múltiplas propostas por oportunidade no CRM com seleção obrigatória da "Proposta Aprovada" no momento da assinatura do contrato, que transfere o escopo vencedor diretamente para a usina criada.
- **Decisão Confirmada 11 (Infraestrutura de Banco e Storage):** Adoção do Supabase como PostgreSQL gerenciado (conectado via Transaction Pooler na porta 6543 para integração com workers persistentes do Laravel Octane) e Cloudflare R2 como Object Storage compatível com a API S3 da AWS com custo zero de tráfego de saída (zero egress fees) para armazenamento de fotos de RDO e pranchas técnicas de engenharia.
- **Risco Identificado:** Aderência das equipes de instalação de campo e técnicos ao preenchimento rigoroso do RDO no retorno da conectividade.

## Pronto para desenvolvimento

- [x] O problema e a pessoa beneficiada estão claros.
- [x] O evento inicial e o resultado esperado estão claros.
- [x] Permissões, regras e exceções relevantes estão claras.
- [x] O resultado pode ser verificado objetivamente.
- [x] Segurança, privacidade e desempenho foram avaliados conforme o risco.
- [x] Fora de escopo, dependências e decisões pendentes estão registrados.

## Próximo passo

Item 100% refinado e pronto para especificação formal. Avançar para `$specsfy-03-specify`.
