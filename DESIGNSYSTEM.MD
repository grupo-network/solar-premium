# Design System — Solar Premium ERP

<!-- markdownlint-disable MD013 -->

Este documento é a fonte normativa das escolhas de design, tokens, componentes e padrões visuais do **Solar Premium ERP**.
Ele traduz a inspiração de design extraída do Google Stitch (`Nocturnal Canopy & Sunrise Pulse`), estabelecendo uma linguagem visual de **dark mode mineral de luxo para climate-tech**, garantindo que todos os elementos sejam 100% reutilizáveis nas telas atuais e em todos os módulos futuros.

---

## 1. Classificação & Governança

| Campo | Valor |
| --- | --- |
| Identidade Visual | *Nocturnal Canopy & Sunrise Pulse* |
| Escopo | Produto inteiro (todas as telas atuais e futuras) |
| Framework CSS | Tailwind CSS v4 + React 19 + Inertia.js v3 |
| Tipografia | `Newsreader` (Editorial Serif) + `Manrope` (Geometric Sans) |
| Status | Ativo & Normativo |
| Versão | 2.0.0 (Baseada na exportação Stitch) |

---

## 2. Princípios Estéticos Fundamentais

1. **Nocturnal Canopy (Fundação Mineral):**
   - Canvas escuro mineral profundo (`#040b08` / `#17130d`), gerando imersão cinematográfica e eliminando a poluição visual de tons cinzas genéricos.
2. **Sunrise Pulse (Luz & Ação):**
   - Laranja de alto croma (`#ff6400`) reservado para ações primárias, botões de alta prioridade, abas ativas e focos visuais cruciais.
3. **Neon Emerald Glow (Telemetria & Operação):**
   - Verde esmeralda elétrico (`#00e475`) para status operacionais ao vivo, telemetria de usinas, indicadores positivos e badges ativos com pulsing dots.
4. **Tensão Editorial na Tipografia:**
   - Contraste refinado entre títulos e cabeçalhos em serifa literária (`Newsreader`) e dados numéricos / micro-rótulos em grotesco geométrico (`Manrope`).
5. **Elevação Atmosférica & Iluminação de Borda:**
   - Em vez de sombras pesadas antiquadas, a hierarquia é construída por **camadas tonais de superfície**, **vidro fosco (glassmorphism)** e **luz de borda no topo** (`shadow-top-rim`: `inset 0 1px 0 0 rgba(245, 235, 225, 0.14)`).

---

## 3. Tokens de Cor & Superfície

### 3.1 Hierarquia de Camadas de Superfície
| Token | Cor Hex / Valor | Aplicação Prática |
| --- | --- | --- |
| `background` / `surface` | `#040b08` | Fundo principal da página (canvas mineral). |
| `surface-container-lowest` | `#0b1510` | Sidebar, cabeçalho de tabelas densas, áreas de ancoragem inferior. |
| `surface-container-low` | `#0f1d16` | Superfície padrão de cards de indicadores, filtros e caixas de ferramentas. |
| `surface-container` | `#15261e` | Cartões interativos de módulos, campos de busca internos e linhas de lista. |
| `surface-container-high` | `#1c3328` | Hover states, modais de diálogo, gavetas laterais (Sheets) e menus dropdown. |
| `surface-container-highest` | `#284437` | Ícones de suporte, fundos de avatares e barras de progresso inativas. |

### 3.2 Acentos Semânticos & Marca
| Token | Cor Hex / Valor | Aplicação Prática |
| --- | --- | --- |
| `primary` / `primary-container` | `#ff6400` | CTAs principais, botões com brilho `shadow-[0_4px_20px_rgba(255,100,0,0.35)]`, foco ativo. |
| `secondary` | `#a2d1bb` | Texto secundário, ícones botânicos, rótulos de bioma e chips institucionais. |
| `secondary-container` | `#1b382b` | Fundo de badges de status, cápsulas e contêineres de ícones. |
| `tertiary` | `#00e475` | Indicadores de usina online, telemetria de satélite, dados de conformidade. |
| `on-surface` | `#ebe1d7` | Texto principal (linho aquecido suave para evitar fadiga ocular). |
| `on-surface-variant` | `#b0a497` | Subtítulos, descrições secundárias, metadados e legendas. |
| `border-subtle` | `rgba(245, 235, 225, 0.08)` | Linhas capilares estruturais entre seções e tabelas. |
| `border-glass` | `rgba(245, 235, 225, 0.16)` | Contornos elevados em cards com foco e modais flutuantes. |
| `destructive` | `#ff5449` (dark) / `#dc2626` (light) | Exigências técnicas pendentes, cancelamentos e exclusões. |
| `warning` | `#fbbf24` (dark) / `#a14d06` (light — âmbar queimado) | Destaques elétricos, alertas, indicadores de atenção, ícones e campos obrigatórios (`*`), garantindo WCAG AA (`>= 5.1:1`) no modo claro. |
| `warning-container` / `on-warning-container` / `warning-border` | `rgba(245,158,11,0.14)` / `#fcd34d` (dark) · `#fef3c7` / `#78350f` (light) | Badges, pílulas (`StatusPill`, `Badge`) e banners de aviso com contraste `8.15:1` no modo claro e `12:1` no modo escuro. |
| Marca Oficial Solar Premium (`AppLogo` / `AppLogoIcon`) | `#2c4242` + `#f26522` (light) / `#ebe1d7` + `#f26522` (dark) | Logotipo SVG vetorizado oficial aplicado em sidebar, cabeçalhos, tela de login (`/login`), propostas em PDF e favicons (`favicon.svg`, `favicon.ico`, `apple-touch-icon.png`). |

---

## 4. Tipografia & Escala de Rótulos

### 4.1 Famílias Tipográficas
- **`font-headline` / `font-serif` (`Newsreader`):**
  - Uso: Títulos principais de tela (`h1`), cabeçalhos executivos (`PageHeader`), títulos de modais e números de destaque editorial.
- **`font-body` / `font-sans` (`Manrope`):**
  - Uso: Textos correntes, tabelas, formulários, botões, métricas operacionais e códigos sequenciais.
- **`font-label` (`Manrope` com tracking estendido):**
  - Uso: Rótulos de KPI, badges e pílulas de status em maiúsculas (`uppercase tracking-wider` ou `tracking-widest`).

---

## 5. Primitives e Componentes do Catálogo

Todos os componentes abaixo foram padronizados em `resources/js/components/ui/` para consumo direto nas telas atuais e futuras:

### 5.1 Botões (`Button` — `resources/js/components/ui/button.tsx`)
- `variant="sunrise"`: Botão primário oficial com gradiente e difusão de brilho solar (`shadow-[0_4px_20px_rgba(255,100,0,0.35)]`).
- `variant="glass"`: Botão secundário de vidro fosco com borda capilar clara e fundo florestal (`backdrop-blur-md`).
- `variant="emerald"`: Botão de telemetria com borda esmeralda e hover luminoso.
- `variant="outline"`: Borda capilar sutil para ações neutras.
- `variant="ghost"`: Ação transparente com realce sutil ao passar o mouse.
- `size="pill"`: Formato de cápsula total (`rounded-full`) para seletores rápidos.

### 5.2 Cartões de Elevação (`Card` — `resources/js/components/ui/card.tsx`)
- Suporta propriedade `variant`: `"lowest" | "low" | "default" | "high" | "highest" | "glass" | "elevated"`.
- Suporta `rimLight={true}` para iluminar sutilmente a borda superior do cartão (`shadow-top-rim`).

### 5.3 Pílula de Status (`StatusPill` — `resources/js/components/ui/status-pill.tsx`)
- Componente especializado para estados do sistema:
  - `status="live"` ou `"online"`: Esmeralda com ponto luminoso piscante (`animate-pulse`).
  - `status="active"` ou `"progress"`: Laranja Sunrise para processos em andamento.
  - `status="completed"`: Verde florestal calmo para itens homologados ou concluídos.
  - `status="review"`: Azul tecnológico para análise regulatória e vistorias.
  - `status="critical"`: Vermelho com ponto pulsante para usinas em exigência técnica.
  - `status="warning"`: Âmbar para pendências ou trabalho offline.
- Suporta contadores automáticos `count={14}` e ícones contextuais.

### 5.4 Faixa de Indicadores (`MetricCard` e `InsightCard`)
- **`MetricCard` (`resources/js/components/ui/metric-card.tsx`)**: Cartão executivo amplo para o Dashboard principal com valor em `Newsreader`, badge de tendência, barras de progresso e mini-sparklines SVG.
- **`InsightCard` (`resources/js/components/ui/insight-card.tsx`)**: Cartão compacto padronizado para os módulos operacionais (**CRM**, **Usinas & Projetos**, **Almoxarifado** e **Ferramentaria**), inspirado no card *Valor Previsto* do drawer do CRM. Exibe ponto indicador luminoso laranja (`accentDot`), rótulo uppercase mono, tag discreta à direita, valor tabular compacto (`font-mono`) e rodapé enxuto com pílula de contexto, economizando ~40% de altura vertical.
- **Contenção Cromática em Cards**: Nos cards Kanban em formato de pasta (`OpportunityFolderCard` e `ProjectFolderCard`) e nos cards `InsightCard`, deve-se evitar poluição visual com múltiplas cores vibrantes simultâneas (verde/amarelo/laranja): dados secundários usam branco com opacidade reduzida (`text-on-surface/60` a `/75`), reservando o laranja `primary` apenas para pontos de foco, pílulas primárias e CTAs.

### 5.5 Tabela em Alta Densidade (`Table` — `resources/js/components/ui/table.tsx`)
- Tabela com cantos arredondados (`rounded-2xl`), cabeçalho escurecido (`surface-container-lowest`), divisórias capilares suaves e destaque de seleção.
- Subcomponentes: `Table`, `TableHeader`, `TableBody`, `TableRow`, `TableHead`, `TableCell`, `TableCaption`.

### 5.6 Seletor de Modos (`ViewSwitcher` — `resources/js/components/ui/view-switcher.tsx`)
- Controle segmentado com ícones para alternar entre `Lista`, `Kanban` e `Calendário`.

### 5.7 Entradas de Dados (`Input` — `resources/js/components/ui/input.tsx`)
- Fundo escurecido florestal (`#0f1d16` / `bg-surface-container-low`), borda capilar e anel de foco em Laranja Sunrise (`ring-primary-container/20 border-primary-container`).

### 5.8 Cabeçalho Executivo (`PageHeader` — `resources/js/components/page-header.tsx`)
- Exibe:
  - Pílula de status no topo (`StatusPill` ou `Badge`)
  - Marcador de edição ou ciclo operacional (`• Ciclo Operacional 2025`)
  - Título orientado à tarefa em serifa editorial (`font-headline text-3xl md:text-4xl`)
  - Descrição contextual leve
  - Barra de ações à direita (`actions` slot) com exportação e ação primária.

---

## 6. Como Criar Novas Telas Seguindo o Design System

Toda nova tela deve seguir esta estrutura canônica:

```tsx
import { Head } from '@inertiajs/react';
import { PageHeader } from '@/components/page-header';
import { MetricCard } from '@/components/ui/metric-card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { StatusPill } from '@/components/ui/status-pill';
import { Button } from '@/components/ui/button';
import { Plus, Download } from 'lucide-react';

export default function MinhaNovaTela() {
    return (
        <div className="space-y-6 max-w-7xl mx-auto w-full p-6">
            {/* 1. PageHeader com ações executivas */}
            <PageHeader
                title="Título da Funcionalidade"
                description="Descrição clara da pergunta operacional respondida por esta tela."
                statusBadge={{ label: 'Operação Ativa', variant: 'live' }}
                eyebrow="Módulo Solar"
                actions={
                    <>
                        <Button variant="glass" size="default">
                            <Download className="size-3.5 text-secondary" />
                            <span>Exportar</span>
                        </Button>
                        <Button variant="sunrise" size="default">
                            <Plus className="size-4" />
                            <span>Novo Registro</span>
                        </Button>
                    </>
                }
            />

            {/* 2. Faixa de KPIs Executivos */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <MetricCard
                    title="Métrica Principal"
                    value="1.280 kWp"
                    trend="+12%"
                    trendLabel="vs. mês anterior"
                    progress={80}
                    sparklineColor="primary"
                />
                {/* Outros KPIs */}
            </div>

            {/* 3. Tabela de Investigação em Alta Densidade */}
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Identificador</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    <TableRow>
                        <TableCell className="font-mono text-primary">USI-001</TableCell>
                        <TableCell>
                            <StatusPill status="live" label="Homologado" />
                        </TableCell>
                        <TableCell className="text-right">
                            <Button variant="glass" size="sm">Ver Detalhes</Button>
                        </TableCell>
                    </TableRow>
                </TableBody>
            </Table>
        </div>
    );
}
```

---

## 7. Conformidade de Acessibilidade & Contraste

1. **Contraste de Texto:**
   - Todos os textos principais usam `--color-on-surface` (`#ebe1d7` no dark / `#1c1917` no light), atingindo taxa de contraste superior a 12:1.
   - Textos secundários usam `--color-on-surface-variant` (`#b0a497` no dark / `#6b6357` no light), mantendo conformidade WCAG AA.
   - Elementos amarelos/âmbar **nunca** devem usar classes cruas `text-amber-300`, `text-amber-400` ou `text-amber-500` diretamente (contraste `< 2.2:1` no modo claro); usar sempre os tokens semânticos `text-warning`, `bg-warning-container`, `text-on-warning-container` e `border-warning-border`.
2. **Nomes Acessíveis:**
   - Botões com ícones possuem `aria-label` ou rótulo textual visível.
3. **Foco Visível:**
   - Campos de formulário e botões utilizam anéis de foco em tom Sunrise (`ring-primary-container/20`).
4. **Sem Dependência Exclusiva de Cor:**
   - Pílulas e alertas combinam texto semântico em maiúsculas com indicadores luminosos piscantes e ícones SVG.

---

<!-- markdownlint-enable MD013 -->
