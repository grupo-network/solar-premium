---
name: Solar Premium
colors:
  surface: '#17130d'
  surface-dim: '#17130d'
  surface-bright: '#3e3832'
  surface-container-lowest: '#110e08'
  surface-container-low: '#1f1b15'
  surface-container: '#231f19'
  surface-container-high: '#2e2923'
  surface-container-highest: '#39342d'
  on-surface: '#ebe1d7'
  on-surface-variant: '#e3bfb1'
  inverse-surface: '#ebe1d7'
  inverse-on-surface: '#353029'
  outline: '#aa8a7d'
  outline-variant: '#5a4136'
  surface-tint: '#ffb596'
  primary: '#ffb596'
  on-primary: '#581e00'
  primary-container: '#ff6400'
  on-primary-container: '#551c00'
  inverse-primary: '#a43e00'
  secondary: '#a2d1bb'
  on-secondary: '#073828'
  secondary-container: '#224f3e'
  on-secondary-container: '#91bfaa'
  tertiary: '#00e475'
  on-tertiary: '#003918'
  tertiary-container: '#00ac57'
  on-tertiary-container: '#003617'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#ffdbcd'
  primary-fixed-dim: '#ffb596'
  on-primary-fixed: '#360f00'
  on-primary-fixed-variant: '#7d2d00'
  secondary-fixed: '#bdedd6'
  secondary-fixed-dim: '#a2d1bb'
  on-secondary-fixed: '#002116'
  on-secondary-fixed-variant: '#224f3e'
  tertiary-fixed: '#62ff96'
  tertiary-fixed-dim: '#00e475'
  on-tertiary-fixed: '#00210b'
  on-tertiary-fixed-variant: '#005226'
  background: '#17130d'
  on-background: '#ebe1d7'
  surface-variant: '#39342d'
typography:
  display-lg:
    fontFamily: Newsreader
    fontSize: 56px
    fontWeight: '400'
    lineHeight: 64px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Newsreader
    fontSize: 38px
    fontWeight: '400'
    lineHeight: 44px
    letterSpacing: -0.01em
  headline-lg:
    fontFamily: Newsreader
    fontSize: 36px
    fontWeight: '400'
    lineHeight: 44px
    letterSpacing: -0.015em
  headline-lg-mobile:
    fontFamily: Newsreader
    fontSize: 28px
    fontWeight: '400'
    lineHeight: 34px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Newsreader
    fontSize: 26px
    fontWeight: '400'
    lineHeight: 32px
  headline-sm:
    fontFamily: Manrope
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
    letterSpacing: -0.005em
  title-lg:
    fontFamily: Manrope
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 26px
  title-md:
    fontFamily: Manrope
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
  body-lg:
    fontFamily: Manrope
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 26px
  body-md:
    fontFamily: Manrope
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 22px
  body-sm:
    fontFamily: Manrope
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 18px
  label-lg:
    fontFamily: Manrope
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.02em
  label-md:
    fontFamily: Manrope
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.04em
  label-sm:
    fontFamily: Manrope
    fontSize: 10px
    fontWeight: '700'
    lineHeight: 14px
    letterSpacing: 0.08em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
---

## Brand & Style

This design system draws direct inspiration from the rich, dramatic contrast of deep nocturnal landscapes meeting the intense warmth of dawn. Rooted in an aesthetic balance between organic depth and modern precision, it captures a mood that is at once mysterious, authoritative, and energizing.

The visual style merges contemporary dark mode minimalism with refined editorial typography and atmospheric glassmorphism. It is built for premium digital products, high-end lifestyle dashboards, climate-tech solutions, and elevated fintech experiences that demand gravitas without sacrificing dynamic energy.

- **Primary Persona:** Discerning professionals, visionaries, and aesthetes who value deliberate craftsmanship, quiet luxury, and expressive contrast.
- **Emotional Intent:** Grounded confidence, dawn-like vitality, cinematic immersion, and tactile clarity.
- **Aesthetic Pillars:**
  - *Nocturnal Canopy:* Deep forest greens and pitch-black mineral tones that provide an immersive canvas.
  - *Sunrise Pulse:* Focused, high-chroma orange accents that direct attention with warm urgency.
  - *Verdant Glow:* Subtle electric emerald highlights used sparingly for active states and kinetic feedback.
  - *Editorial Tension:* Harmonious interplay between high-contrast editorial serifs and functional geometric sans-serifs.

## Colors

The palette establishes an organic chiaroscuro: deep forest greens and carbon backdrops host radiant bursts of sunrise orange and crisp bone-toned typography.

- **Primary (`#ff6400`):** The catalytic accent color. Used for primary CTAs, critical indicators, active tab indicators, and focal highlights. It conveys vitality, dawn light, and decisive movement.
- **Secondary (`#003223`):** Deep pine forest. Anchors elevated containers, glass overlays, interactive card headers, and subdued branding surfaces. Provides organic warmth beyond cold neutrals.
- **Tertiary (`#00e676`):** Neon emerald glow. Reserved exclusively for micro-accent moments, live telemetry indicators, positive trend badges, and focal interactive rings.
- **Neutral (`#f5ebe1`):** Sun-bleached linen / warm off-white. Supplies high-contrast clarity for primary typography, icons, and hero display elements while softening the harshness of pure white against dark fields.

### Background & Surface Hierarchy
- `bg-base`: `#040b08` — True nocturnal mineral foundation.
- `surface-container-low`: `#091812` — Deep forest tinted base container.
- `surface-container`: `#0e231b` — Standard card and panel surface.
- `surface-container-high`: `#143328` — Hover states, modals, and raised navigation chrome.
- `border-subtle`: `rgba(245, 235, 225, 0.08)` — Hairline structural separation.
- `border-glass`: `rgba(245, 235, 225, 0.16)` — Highlighted card outlines and active borders.

## Typography

The typographic system creates an intentional dual rhythm:
1. **Editorial Headlines (`Newsreader`):** An expressive, literary serif with delicate italics and high character distinction. Used for titles, brand expressions, and hero moments that demand bespoke editorial quality.
2. **Interface & Data Engine (`Manrope`):** A modern, geometric grotesque with open letterforms, uniform figures, and exceptional legibility across dense metrics, charts, and utility components.

### Implementation Rules
- Italicized serifs can be selectively used for singular emotive words within headlines to mirror the editorial flourish shown in brand lockups (e.g., _Sunrise_ in orange alongside green muted serifs).
- Labels, data numbers, micro-copy, and uppercase utility trackers must strictly use `Manrope` with slight positive tracking (`0.04em` to `0.08em`) to guarantee crisp legibility over dark backdrop surfaces.

## Layout & Spacing

The layout philosophy relies on a balanced fluid grid framed by generous outer canvases. This gives content breathing space, evoking high-end editorial magazines while keeping technical data structured and readable.

- **Breakpoints:**
  - *Mobile:* 320px – 767px (4-column layout, 1.25rem margins).
  - *Tablet:* 768px – 1024px (8-column layout, 2rem margins).
  - *Desktop:* 1025px+ (12-column layout, max-width 1360px centered, 3.5rem margins).

### Vertical Rhythm & Density
Spacing scales on an 8pt base framework with a 4pt sub-unit for compact controls. Cards feature spacious internal padding (`space-lg` to `space-xl`) to contrast against tight metric pairs (`space-xs` between numerical figures and metadata tags).

## Elevation & Depth

Visual hierarchy does not rely on heavy drop shadows. Instead, it utilizes **tonal atmospheric layering** combined with **subtle tinted glassmorphism** and **aurora-style localized rim lighting**.

### Surface Elevation Strategy
- **Layer 0 (Canvas):** Pure `#040b08` dark ground with soft ambient gradients in forest green (`rgba(0, 50, 35, 0.45)`).
- **Layer 1 (Card & Section Surfaces):** Background `#091812` at `80%` opacity with a `16px` backdrop-filter blur and a hairline outer stroke of `rgba(245, 235, 225, 0.08)`.
- **Layer 2 (Floating Modals & Dropdowns):** Background `#143328` at `92%` opacity, `24px` backdrop blur, accompanied by an ambient down-shadow: `0 16px 36px -8px rgba(0, 0, 0, 0.6)`.
- **Glow Accents (Active States):** High-priority micro-elements (like interactive pills or live indicators) deploy a localized neon rim glow: `box-shadow: 0 0 16px 0 rgba(0, 230, 118, 0.4)` or sunrise burst: `0 0 24px -2px rgba(255, 100, 0, 0.45)`.

## Shapes

The design system incorporates a generous rounded geometry (`roundedness: 2`). This softens high-contrast dark mode interfaces and feels tactile, approachable, and refined.

- **Standard Elements (Buttons, Inputs, Selectors):** `0.5rem` (8px).
- **Cards, Panels, & Surfaces:** `1rem` (16px) up to `1.5rem` (24px) for prominent hero modules.
- **Pills & Status Chips:** Full pill radius (`9999px`) for interactive badges, status capsules, and drag indicators (e.g., the glowing "ARRASTE" pill).
- **Hairline Strokes:** All bounding strokes maintain a constant thickness of `1px` with low-opacity off-white tints to define silhouettes without creating rigid boxiness.

## Components

### Buttons
- **Primary:** Background in `#ff6400`, text in `#040b08` (`Manrope`, 600 weight). Hover state transitions background toward `#ff7926` with a soft orange diffuse glow (`0 4px 16px rgba(255, 100, 0, 0.35)`). Active state applies a subtle `scale(0.98)` depression.
- **Secondary (Outlined Glass):** Background in `rgba(0, 50, 35, 0.35)`, border in `1px solid rgba(245, 235, 225, 0.16)`, text in `#f5ebe1`. Hover brings surface opacity to `rgba(0, 50, 35, 0.65)` with a crisp off-white border highlight.
- **Tertiary / Utility Pill:** Pill-shaped capsules (`rounded-full`) in deep teal-black with an active neon emerald border (`#00e676`) and text in `#00e676` or `#f5ebe1`, paired with circular icon badges.

### Input Fields & Controls
- **Inputs:** Dark green-tinted background (`#091812`), padded with `0.75rem 1rem`, styled with `1px solid rgba(245, 235, 225, 0.12)`. Placeholder text in `rgba(245, 235, 225, 0.45)`. Focus state illuminates the border in `#ff6400` with a subtle orange focus ring (`0 0 0 3px rgba(255, 100, 0, 0.15)`).
- **Checkboxes & Radios:** Forest surface background with a 1px soft bone border. When selected, the interior fills with `#ff6400` featuring a custom dark-green checkmark.
- **Switches:** Capsule frame in `#0e231b` with an off-white thumb. Active track switches to `#003223` with the thumb igniting in vibrant `#ff6400`.

### Cards & Panels
- Constructed from two-tier contrast surfaces: dark translucent containers (`#091812` / `#003223`) overlaid with high-contrast content cards in `#f5ebe1` for key focus metrics, alongside deep forest green cards for media and stats.
- Feature internal border lines (`border-glass`), balanced corner radii (`1.25rem` to `1.5rem`), and optional inner soft glows at the top edge (`inset 0 1px 0 0 rgba(245, 235, 225, 0.15)`).

### Chips & Badges
- Compact pill-shaped elements using uppercase `label-sm` typography with wide tracking (`0.08em`).
- Category badges use dark green tinting (`#003223`) with off-white text. Live or operational indicators leverage dark green containers with a glowing `#00e676` dot icon and text.

### Navigation & Floating Bars
- Floating glassmorphic dock navigation with blurred backdrops (`backdrop-blur-md`), hairline borders, and glowing active markers.
- Slider / Carousel indicators follow the custom rounded pill aesthetic with directional micro-arrows encapsulated in high-contrast emerald or sunrise accents.