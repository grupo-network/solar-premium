# Projeto — Solar Premium ERP

## História e motivação

O **Solar Premium ERP** nasceu da necessidade de unificar a gestão operacional, técnica, regulatória e financeira de uma integradora EPC fotovoltaica de alto padrão. Anteriormente disperso entre planilhas desconexas, mensagens de campo e pastas manuais, o fluxo de vida útil de uma usina solar agora é rastreado de ponta a ponta: da prospecção comercial ao comissionamento, controle de almoxarifado de insumos e custódia patrimonial de ferramentas.

## Finalidade

Fornecer uma plataforma executiva de alta densidade e desempenho máximo para empresas EPC de energia solar, garantindo previsibilidade de cronograma, segurança de margem financeira, governança regulatória junto às distribuidoras de energia e rastreabilidade estrita de materiais e ativos físicos.

## Pessoas e contexto de uso

- **Diretoria & Gestores Operacionais**: Acompanham a esteira de projetos, saúde financeira, margem imobilizada em estoque e produtividade das equipes através do Dashboard Executivo.
- **Equipe Comercial**: Prospecção de clientes, qualificação de leads, simulação de dimensionamento fotovoltaico e geração instantânea de propostas comerciais em PDF.
- **Engenharia & Homologação**: Gestão de documentos técnicos, controle rígido de revisões e acompanhamento do funil regulatório de homologação junto às concessionárias (7 etapas normativas).
- **Encarregados & Equipes de Campo**: Preenchimento do Diário de Obra (RDO) com fotos e avanço físico ponderado, além de custódia formal de ferramentas retiradas para uso nas usinas.
- **Almoxarifes**: Controle de entradas e saídas de insumos com trava de saldo não negativo, apropriação de custos por Usina e emissão de Termos de Responsabilidade em PDF com coleta de assinatura manual no balcão.

## Capacidades principais

1. **CRM & Funil Comercial Fotovoltaico**: Cadastro de leads, dimensionamento solar e emissão de propostas comerciais diagramadas.
2. **Engenharia & Homologação**: Controle de revisões técnicas e Kanban regulatório de acesso à rede da concessionária.
3. **Gestão de Projetos & Obras (RDO)**: Acompanhamento de marcos de cronograma e relatórios diários de obras com registro fotográfico e avanço ponderado.
4. **Almoxarifado de Insumos (`/inventory`)**: Controle de estoque com bloqueio estrito de saldo negativo (< 0), badges de atenção para estoque crítico (`current_quantity <= minimum_quantity`, com mínimo = 0 desabilitando alertas), recálculo de custo médio ponderado e múltiplos destinos de saída (Usina Ativa com apropriação contábil, Galpão Interno ou Outro Fim justificado).
5. **Ferramentaria & Custódia (`/tools`)**: Catálogo patrimonial de ferramentas, emissão de Termos de Responsabilidade com geração automática de documento PDF diagramado (ISO 32000-1) para impressão física e assinatura manual do encarregado, e baixa digital de devolução com triagem entre Íntegro (retorno a Disponível) e Avariado (transferência para Em Manutenção com relatório de danos).

## Limites

- **Calibração Periódica de Instrumentos**: Mantida fora do escopo desta versão e postergada para evolução futura.
- **Upload Digital de Termos Físicos Assinados**: A folha impressa e assinada fisicamente no balcão é arquivada em pasta física pelo almoxarife, dispensando escaneamento ou upload digital obrigatório na devolução.
- **Faturamento e Emissão de NFe Fiscal**: O sistema foca na apropriação física e de custos gerenciais de insumos; a emissão fiscal de notas é delegada ao ERP contábil integrado.

## Contexto técnico

- **Stack**: Laravel 12 + React 19 + Inertia.js v3 + Tailwind CSS v4.
- **Persistência**: PostgreSQL 15+ gerenciado (Supabase) via Transaction Pooler PgBouncer e Cloudflare R2 para storage de mídia e relatórios.
- **Performance**: Laravel Octane com Open Swoole para latência ultra-baixa.
- **Identidade Visual**: *Nocturnal Canopy & Sunrise Pulse* (Design System documentado em `DESIGNSYSTEM.MD` e `INTERFACE.md`).
