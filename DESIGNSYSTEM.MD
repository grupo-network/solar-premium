# Design System — Solar Premium ERP

<!-- markdownlint-disable MD013 -->

Este documento é a fonte normativa das escolhas de design, tokens, componentes e padrões visuais do **Solar Premium ERP**.
Ele parte da identidade *Nocturnal Canopy* (superfícies verde-floresta escuras) e, desde a revisão de dezembro de 2026, segue uma linha **técnica, sóbria e um pouco quente**: o cromo fica quieto e a cor vai para o conteúdo que importa. Todos os elementos são reutilizáveis nas telas atuais e nos módulos futuros.

---

## 1. Classificação & Governança

| Campo | Valor |
| --- | --- |
| Identidade Visual | *Nocturnal Canopy*, revisão de dezembro de 2026 (sem glow, sem vidro, um acento) |
| Escopo | Produto inteiro (todas as telas atuais e futuras) |
| Framework CSS | Tailwind CSS v4 + React 19 + Inertia.js v3 |
| Tipografia | `Newsreader` (Editorial Serif) + `Manrope` (Geometric Sans) |
| Status | Ativo & Normativo |
| Versão | 3.0.0 (revisão de cromo silencioso) |

---

## 2. Princípios Estéticos Fundamentais

1. **Fundação verde-floresta contida:**
   - Superfícies escuras levemente esverdeadas (`#050a08` a `#2f4239`), com croma reduzido para não cansar em uso prolongado. O tom verde pertence à marca; a cor do conteúdo vem do acento e dos dados.
2. **Um acento só — o laranja do logo (`#f26522`):**
   - Usado em ação primária, seleção e no número que importa. Botão primário laranja com texto escuro (`text-on-primary-container`, contraste ≥ 5,7:1). No modo claro, o laranja usado como texto escurece para `#b94a12`.
   - Sem brilho (`glow`), sem sombras coloridas, sem gradiente de matiz.
3. **Verde, âmbar e vermelho só com significado:**
   - `tertiary` (`#5cc98a`) indica sucesso, online ou conformidade; `warning` e `destructive` indicam atenção e erro. Nunca decoram.
4. **Tensão editorial na tipografia:**
   - `Newsreader` para títulos e números de destaque em peso 400; `Manrope` para interface e dados em 400/500. Hierarquia vem de tamanho e cor, não de peso.
5. **Profundidade por degraus de superfície:**
   - A hierarquia vem dos degraus `surface-container-*` e de linhas capilares (6–10% de opacidade). Sem glassmorphism, sem `backdrop-blur`, sem luz de borda (`shadow-top-rim` virou no-op por compatibilidade).
6. **Movimento com propósito:**
   - Transições nomeadas (`transition-colors`, `transition`), sem `transition-all` e sem `hover:scale` em cards. Pulso apenas em status realmente ao vivo (`StatusPill` `live`/`online`).

---

## 3. Tokens de Cor & Superfície

### 3.1 Hierarquia de Camadas de Superfície
| Token | Cor Hex / Valor | Aplicação Prática |
| --- | --- | --- |
| `background` / `surface` | `#050a08` | Fundo principal da página (canvas mineral). |
| `surface-container-lowest` | `#0d1411` | Sidebar, cabeçalho de tabelas densas, áreas de ancoragem inferior. |
| `surface-container-low` | `#131c17` | Superfície padrão de cards de indicadores, filtros e caixas de ferramentas. |
| `surface-container` | `#19251f` | Cartões interativos de módulos, campos de busca internos e linhas de lista. |
| `surface-container-high` | `#22312a` | Hover states, modais de diálogo, gavetas laterais (Sheets) e menus dropdown. |
| `surface-container-highest` | `#2f4239` | Ícones de suporte, fundos de avatares e barras de progresso inativas. |

### 3.2 Acentos Semânticos & Marca
| Token | Cor Hex / Valor | Aplicação Prática |
| --- | --- | --- |
| `primary` / `primary-container` | `#f26522` (texto no modo claro: `#b94a12`) | Acento único: CTA principal com texto escuro `on-primary-container` (`#1a0e06`), seleção e foco. Sem sombra colorida. |
| `secondary` | `#adcdbe` | Texto secundário, ícones botânicos, rótulos de bioma e chips institucionais. |
| `secondary-container` | `#1b382b` | Fundo de badges de status, cápsulas e contêineres de ícones. |
| `tertiary` | `#5cc98a` (claro: `#15803d`) | Semântico: usina online, sucesso, conformidade. |
| `on-surface` | `#ebe1d7` | Texto principal (linho aquecido suave para evitar fadiga ocular). |
| `on-surface-variant` | `#b0a497` | Subtítulos, descrições secundárias, metadados e legendas. |
| `border-subtle` | `rgba(245, 235, 225, 0.08)` | Linhas capilares estruturais entre seções e tabelas. |
| `border-glass` | `rgba(245, 235, 225, 0.16)` | Contornos elevados em cards com foco e modais flutuantes. |
| `destructive` | `#ef6a5f` (dark) / `#b42318` (light) | Exigências técnicas pendentes, cancelamentos e exclusões. |
| `warning` | `#e8b341` (dark) / `#a14d06` (light — âmbar queimado) | Destaques elétricos, alertas, indicadores de atenção, ícones e campos obrigatórios (`*`), garantindo WCAG AA (`>= 5.1:1`) no modo claro. |
| `warning-container` / `on-warning-container` / `warning-border` | `rgba(245,158,11,0.14)` / `#fcd34d` (dark) · `#fef3c7` / `#78350f` (light) | Badges, pílulas (`StatusPill`, `Badge`) e banners de aviso com contraste `8.15:1` no modo claro e `12:1` no modo escuro. |
| Marca Oficial Solar Premium (`AppLogo` / `AppLogoIcon`) | `#2c4242` + `#f26522` (light) / `#ebe1d7` + `#f26522` (dark) | Logotipo SVG vetorizado oficial aplicado em sidebar, cabeçalhos, tela de login (`/login`), propostas em PDF e favicons (`favicon.svg`, `favicon.ico`, `apple-touch-icon.png`). |

---

## 4. Tipografia & Escala de Rótulos

### 4.1 Famílias Tipográficas
- **`font-headline` / `font-serif` (`Newsreader`):**
  - Uso: Títulos principais de tela (`h1`), cabeçalhos executivos (`PageHeader`), títulos de modais e números de destaque editorial.
- **`font-body` / `font-sans` (`Manrope`):**
  - Uso: Textos correntes, tabelas, formulários, botões, métricas operacionais e códigos sequenciais.
- **`font-label` (`Manrope`):**
  - Uso: Rótulos de KPI, badges e pílulas de status em caixa de frase (`Potência em carteira`), sem `uppercase` e sem tracking estendido.
- **Regras gerais:** pesos 400 e 500 (600 raro), tamanho mínimo `text-[11px]`, sem tracking negativo em texto pequeno, números com `tabular-nums` e formato pt-BR (`275,5 kWp`, `R$ 333 mil`) via `formatDecimal` e `formatCompactBRL` em `resources/js/lib/format.ts`; nunca `toFixed` direto na interface.
- **Caixa de frase:** títulos, botões e rótulos em caixa de frase (`Nova oportunidade`, `Registrar movimentação`). Nomes de módulo (`Usinas & Projetos`) e nomes de etapa vindos de dados mantêm a grafia original.
- **Seleção neutra:** abas, filtros segmentados e opções selecionadas usam degrau de superfície (`bg-surface-container-high text-on-surface`), não laranja. O acento fica para a ação primária e para checkboxes/opções marcadas.
- **Selects nativos:** estilizados globalmente em `app.css` (seta de linha, cores do tema, `color-scheme` por tema).

---

## 5. Primitives e Componentes do Catálogo

Todos os componentes abaixo foram padronizados em `resources/js/components/ui/` para consumo direto nas telas atuais e futuras:

### 5.1 Botões (`Button` — `resources/js/components/ui/button.tsx`)
- Raio de controle `rounded-lg` (8px) em todas as variantes; foco com anel `ring-2 ring-ring` e offset.
- `variant="sunrise"` / `default`: Botão primário laranja com texto escuro, hover por leve mudança de opacidade, sem sombra.
- `variant="glass"`: Botão secundário em superfície elevada com linha capilar (sem desfoque).
- `variant="emerald"`: Mantido por compatibilidade; superfície `secondary-container` sem brilho.
- `variant="outline"` e `variant="ghost"`: Ações neutras.
- `size="pill"`: Mantido por compatibilidade; mesmo raio dos demais controles, caixa de frase.

### 5.2 Cartões de Elevação (`Card` — `resources/js/components/ui/card.tsx`)
- Suporta `variant`: `"lowest" | "low" | "default" | "high" | "highest" | "glass" | "elevated"`; `glass` virou superfície sólida e `elevated` usa sombra neutra pequena.
- `rimLight` é aceito por compatibilidade e não altera mais o visual.

### 5.3 Pílula de Status (`StatusPill` — `resources/js/components/ui/status-pill.tsx`)
- Rótulo em caixa de frase, `rounded-md`, superfície neutra; o **ponto colorido** carrega o significado:
  - `live` / `online`: ponto verde com pulso suave (único status animado; respeita `prefers-reduced-motion`).
  - `active` / `progress`: laranja do acento.
  - `completed`: verde-pinho calmo.
  - `review` e `neutral`: neutros.
  - `critical` e `warning`: vermelho e âmbar semânticos, sem animação.
- `count` aparece como número mono discreto; `dotPulse` força ou desliga o pulso.

### 5.4 Faixa de Indicadores (`MetricCard` e `InsightCard`)
- **`MetricCard`**: rótulo, número grande em `Newsreader` 400 e variação com referência (`+12% vs. mês anterior`). Aceita `progress` para uma meta única (barra fina neutra). Sem ícone, sparkline ou pílula de tendência; as props `icon`, `iconColor`, `sparklineColor` e `rimLight` são aceitas por compatibilidade e ignoradas.
- **`InsightCard`**: rótulo em caixa de frase com ponto de acento opcional, tag mono discreta, valor em `Newsreader` e rodapé com contexto. Sem gradiente e sem mancha borrada.
- **Contenção cromática**: nos cards em formato de pasta (`OpportunityFolderCard` e `ProjectFolderCard`) e nos indicadores, dados secundários usam `text-on-surface-variant`; o laranja fica para foco, seleção e CTA.
- **Assinatura do produto**: a aba de pasta (*folder-tab*) aparece somente em registros de usina e oportunidade.

### 5.5 Tabela em Alta Densidade (`Table` — `resources/js/components/ui/table.tsx`)
- Tabela com cantos arredondados (`rounded-2xl`), cabeçalho escurecido (`surface-container-lowest`), divisórias capilares suaves e destaque de seleção.
- Subcomponentes: `Table`, `TableHeader`, `TableBody`, `TableRow`, `TableHead`, `TableCell`, `TableCaption`.

### 5.6 Seletor de Modos (`ViewSwitcher` — `resources/js/components/ui/view-switcher.tsx`)
- Controle segmentado com ícones para alternar entre `Lista`, `Kanban` e `Calendário`.

### 5.7 Entradas de Dados (`Input` — `resources/js/components/ui/input.tsx`)
- Fundo `bg-surface-container-low`, raio `rounded-lg`, borda capilar e anel de foco no acento (`ring-2 ring-primary-container/25 border-primary-container`).

### 5.8 Cabeçalho Executivo (`PageHeader` — `resources/js/components/page-header.tsx`)
- Linha única com título em `Newsreader` 400 (`text-xl sm:text-2xl`), pílula de status opcional e ações à direita (no máximo uma primária).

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
                actions={
                    <>
                        <Button variant="glass" size="default">
                            <Download className="size-4" />
                            <span>Exportar</span>
                        </Button>
                        <Button variant="sunrise" size="default">
                            <Plus className="size-4" />
                            <span>Novo registro</span>
                        </Button>
                    </>
                }
            />

            {/* 2. Faixa de KPIs Executivos */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <MetricCard
                    title="Potência em carteira"
                    value="1.280 kWp"
                    trend="+12%"
                    trendLabel="vs. mês anterior"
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
                        <TableCell className="font-mono">USI-001</TableCell>
                        <TableCell>
                            <StatusPill status="completed" label="Homologado" />
                        </TableCell>
                        <TableCell className="text-right">
                            <Button variant="glass" size="sm">Ver detalhes</Button>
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
   - Textos secundários usam `--color-on-surface-variant` (`#b0a497` no dark / `#625b50` no light), mantendo conformidade WCAG AA.
   - Elementos amarelos/âmbar **nunca** devem usar classes cruas `text-amber-300`, `text-amber-400` ou `text-amber-500` diretamente (contraste `< 2.2:1` no modo claro); usar sempre os tokens semânticos `text-warning`, `bg-warning-container`, `text-on-warning-container` e `border-warning-border`.
2. **Nomes Acessíveis:**
   - Botões com ícones possuem `aria-label` ou rótulo textual visível.
3. **Foco Visível:**
   - Campos, botões e links em forma de cartão usam anel de foco visível no acento (`focus-visible:ring-2 ring-ring`).
4. **Sem Dependência Exclusiva de Cor:**
   - Pílulas e alertas combinam texto semântico em caixa de frase com ponto de cor e, quando útil, ícone de linha.

---

<!-- markdownlint-enable MD013 -->
