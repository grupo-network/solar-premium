# Backlog: Almoxarifado e Ferramentaria com Termo de Responsabilidade

| Metainformação | Valor |
| --- | --- |
| ID | BACKLOG-0002 |
| Status | Promoted |
| Produto | ERP Solar Premium |
| Épico | Fase 2 — Operação Completa |
| Funcionalidade | Almoxarifado de Insumos e Ferramentaria com Termos de Responsabilidade |
| Tipo | Feature |
| Prioridade | Alta |
| Milestones | M02 |
| Criado em | 2026-10-01 |
| Spec promovida | specs/planned/0002-almoxarifado-e-ferramentaria/spec.md |

## Ideia original

Controle integrado de estoque de insumos com saídas vinculadas à obra, catálogo de ferramentas patrimoniais e emissão de Termos de Responsabilidade física em PDF para o almoxarife.

## Problema percebido

Falta de controle e rastreabilidade sobre consumo de insumos elétricos e custódia de ferramentas nas obras de usinas solares, gerando extravios de maquinários e desconhecimento do custo real de materiais por projeto.

## Pessoa afetada ou beneficiada

Almoxarife, Encarregados de Obra, Engenheiro Responsável e Gestores.

## Resultado ou valor esperado

Estoque com bloqueio de saldo negativo e alerta de nível crítico, apropriação do custo de materiais por usina ou uso interno, controle patrimonial de ferramentas com status operacional e emissão automática de Termos de Responsabilidade em PDF para coleta de assinatura física.

## Contexto

Fase 2 do ERP Solar Premium (Operação Completa), integrando-se diretamente ao núcleo de Projetos/Usinas e preparando a base para o futuro módulo financeiro (M8).

## Referências relacionadas

- PRD do Sistema de Gestão: [prd_sistema_gestao.txt](file:///c:/APPs/solar-premium/prd_sistema_gestao.txt) (Módulo 5);
- Especificação Fase 1 (Fundação): [specs/completed/0001-sistema-de-gestao-para-epc-fotovoltaico/spec.md](file:///c:/APPs/solar-premium/specs/completed/0001-sistema-de-gestao-para-epc-fotovoltaico/spec.md);
- Diretrizes de Design e Interface: [INTERFACE.md](file:///c:/APPs/solar-premium/INTERFACE.md) e [DESIGNSYSTEM.MD](file:///c:/APPs/solar-premium/DESIGNSYSTEM.MD);
- Respostas confirmadas: [.specsfy/USER-PROFILE.md](file:///c:/APPs/solar-premium/.specsfy/USER-PROFILE.md).

## Comportamento esperado

- **Módulos Independentes na Barra Lateral**:
  - **Almoxarifado** (`/inventory`): Gestão de insumos consumíveis, controle de saldo, entradas por compra e saídas com débito em usinas.
  - **Ferramentaria** (`/tools`): Catálogo de ativos patrimoniais duráveis, controle de custódia, emissão de Termos de Responsabilidade em PDF e registro de devoluções.
- **Cadastro e Carga de Insumos**:
  - Cadastro ágil via painel lateral (Sheet) com Código/SKU, Descrição, Categoria, Unidade de Medida (un, m, cx, kg), Custo Unitário Médio e Estoque Mínimo.
  - Assistente de importação em lote por planilha `.csv` ou `.xlsx` para carga rápida do inventário inicial.
- **Movimentações de Estoque de Insumos**:
  - Entrada de estoque para abastecimento com quantidade, custo unitário e fornecedor.
  - Saída de estoque com bloqueio estrito de saldo negativo (< 0) e destinação para:
    1. *Usina/Projeto ativa* (com débito e registro do custo acumulado da obra);
    2. *Consumo Interno / Galpão* (para reparos e manutenção da sede);
    3. *Outro fim* (com campo de texto livre obrigatório para justificar a saída).
  - Alerta visual com badge *Estoque Crítico* na tabela e na faixa de KPIs quando saldo <= estoque mínimo configurado (exceto se estoque mínimo configurado for 0).
- **Controle de Ferramental e Termos de Responsabilidade**:
  - Cadastro de ativos com código patrimonial (ex: FER-001), nome, categoria e status operacional (*Disponível*, *Em Campo*, *Em Manutenção*).
  - Emissão de Termo de Retirada: almoxarife seleciona o encarregado solicitante, o projeto/destino e os itens, gerando automaticamente um PDF diagramado padronizado da empresa para impressão imediata e coleta de assinatura física manual.
  - Itens retirados transitam para status *Em Campo*.
  - Devolução e baixa digital direta no sistema pelo almoxarife na devolução física das ferramentas, apontando estado (*Íntegro* ou *Avariado*). Itens íntegros retornam a *Disponível*; avariados vão para *Em Manutenção*.
  - A folha física com assinatura manual é mantida em arquivo físico pelo almoxarifado em pasta física da empresa (sem exigência de upload/scan).

## Regras de negócio

- **RB-001 (Sem Estoque Negativo)**: O sistema impede qualquer saída de insumos cuja quantidade solicitada exceda o saldo disponível em estoque.
- **RB-002 (Destinos de Saída)**: Toda saída de insumo e retirada de ferramenta deve registrar um destino válido: Usina ativa cadastrada, Consumo Interno do Galpão, ou Outro Fim acompanhado de justificativa textual.
- **RB-003 (Custódia Patrimonial de Ferramentas)**: Ferramentas vinculadas a um Termo de Retirada ativo não podem ser incluídas em outro termo até que a baixa de devolução seja realizada.
- **RB-004 (Alerta de Estoque Mínimo)**: Insumos com quantidade atual <= estoque mínimo configurado recebem badge de alerta "Estoque Crítico". Itens com estoque mínimo igual a zero não geram alerta.
- **RB-005 (Perfis Operacionais)**: Apenas usuários com perfil Almoxarife ou Administrador têm permissão para cadastrar itens, registrar entradas/saídas e emitir/baixar Termos de Responsabilidade.

## Critérios de aceitação

- **AC-001**: O almoxarife cadastra novo insumo via Sheet lateral ou realiza a importação em lote a partir de planilha CSV/Excel com sucesso.
- **AC-002**: O sistema bloqueia a confirmação de saída de insumo quando a quantidade solicitada for superior ao saldo atual disponível.
- **AC-003**: Insumos com saldo menor ou igual ao estoque mínimo exibem badge visual de atenção e são contabilizados no KPI de Itens Críticos (exceto quando mínimo configurado for 0).
- **AC-004**: Saída de insumo vinculada a uma usina ativa registra a movimentação e apropria o custo àquele projeto.
- **AC-005**: Ao registrar retirada de ferramentas, o sistema gera o PDF diagramado do Termo de Responsabilidade com todos os metadados para impressão e assinatura física, marcando as ferramentas como "Em Campo".
- **AC-006**: Ao receber as ferramentas, o almoxarife executa a baixa digital no sistema, apontando integridade ou avarias, e o status dos itens é atualizado adequadamente.

## Qualidades e operação

- **Segurança**: Permissões restritas a Almoxarife e Administrador; encarregados não alteram saldos diretamente.
- **Privacidade**: Não armazena dados sensíveis ou pessoais além do nome e identificação funcional do encarregado no termo.
- **Desempenho**: Listagens de estoque e inventário carregam em menos de 200ms com paginação e busca instantânea.
- **Auditoria**: Toda entrada, saída, geração de termo e baixa de devolução mantém histórico com autor, data/hora e justificativa.

## Dependências

- `App\Modules\Projects`: Vínculo direto de saídas e termos com as usinas ativas do Módulo 2.
- DomPDF ou serviço de PDF: Geração e download do layout diagramado do Termo de Responsabilidade.

## Situações de erro

- Tentativa de saída com quantidade superior ao saldo → Erro 422 com mensagem de saldo insuficiente.
- Tentativa de retirar ferramenta já em uso ("Em Campo") → Sistema bloqueia e indica o termo ativo em que a ferramenta se encontra.
- Arquivo de importação em lote com colunas ou formatos inválidos → Sistema exibe alerta destacando as linhas com inconsistência.

## Escopo

- **Dentro**: Gestão de estoque de insumos, entradas com fornecedor, saídas por usina/galpão/outro fim, catálogo patrimonial de ferramentas, emissão de Termos em PDF, baixa digital de devolução, importação CSV/Excel.
- **Fora**: Monitoramento e bloqueio de calibração periódica de instrumentos técnicos (adiado para fase futura); requisições de compras casadas (escopo do Módulo 4 de Suprimentos); rastreamento por RFID/código de barras.

## Dúvidas, decisões e riscos

- **Decisão 1**: Termo impresso com assinatura física e baixa digital sem scan obrigatório.
- **Decisão 2**: Calibração periódica fora de escopo nesta versão.
- **Decisão 3**: Módulos separados na barra lateral: Almoxarifado e Ferramentaria.
- **Decisão 4**: Estoque não negativo com suporte a estoque mínimo = 0 sem alerta.
- **Decisão 5**: Suporte a importação em lote de inventário por CSV/Excel.

## Pronto para desenvolvimento

- [x] O problema e a pessoa beneficiada estão claros.
- [x] O evento inicial e o resultado esperado estão claros.
- [x] Permissões, regras e exceções relevantes estão claras.
- [x] O resultado pode ser verificado objetivamente.
- [x] Segurança, privacidade e desempenho foram avaliados conforme o risco.
- [x] Fora de escopo, dependências e decisões pendentes estão registrados.

## Próximo passo

Promover para especificação normativa em `specs/draft/0002-almoxarifado-e-ferramentaria/spec.md` através de `$specsfy-03-specify`.
