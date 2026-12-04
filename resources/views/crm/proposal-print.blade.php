@php
  $proposalAssetsDir = public_path('proposal-assets');
  $proposalAssetExists = static fn (string $file): bool => is_file($proposalAssetsDir.DIRECTORY_SEPARATOR.$file);
@endphp
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Proposta Técnico-Comercial — Solar Premium | {{ $proposalPayload['clienteNome'] }} ({{ number_format((float) $proposalPayload['potenciaKwp'], 2, ',', '.') }} kWp)</title>
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  <link rel="icon" href="/favicon.ico" sizes="any" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap" rel="stylesheet" />
  <style>
    :root {
      --brand-dark: #0C2E2D;
      --brand-dark-2: #123D3B;
      --brand-orange: #FF740D;
      --brand-orange-soft: #FFF4EB;
      --brand-slate: #44536A;
      --brand-blue: #4E81BD;
      --brand-blue-soft: #5B9AD5;
      --ink-main: #152120;
      --ink-muted: #52615F;
      --ink-light: #7E8B89;
      --surface-bg: #F4F6F5;
      --surface-card: #FFFFFF;
      --border-hairline: #DCE3E1;
      --page-w: 210mm;
      --page-h: 297mm;
      --pad-x: 15mm;
      --pad-y: 13mm;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    html, body {
      font-family: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      color: var(--ink-main);
      background: #DDE3E1;
      -webkit-font-smoothing: antialiased;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
      font-size: 9.5pt;
      line-height: 1.45;
    }

    h1, h2, h3, h4, .display {
      font-family: 'Plus Jakarta Sans', 'Inter', system-ui, sans-serif;
      letter-spacing: -0.02em;
    }

    .tabular {
      font-variant-numeric: tabular-nums;
    }

    /* Screen toolbar (hidden on print) */
    .screen-toolbar {
      position: sticky;
      top: 0;
      z-index: 100;
      background: rgba(12, 46, 45, 0.96);
      backdrop-filter: blur(8px);
      color: #FFFFFF;
      padding: 10px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 2px solid var(--brand-orange);
      box-shadow: 0 4px 18px rgba(0, 0, 0, 0.16);
    }

    .toolbar-info {
      display: flex;
      align-items: center;
      gap: 14px;
      font-size: 13px;
      flex-wrap: wrap;
    }

    .toolbar-badge {
      background: rgba(255, 116, 13, 0.18);
      border: 1px solid rgba(255, 116, 13, 0.5);
      color: #FFB070;
      padding: 3px 10px;
      border-radius: 999px;
      font-weight: 600;
      font-size: 11px;
      letter-spacing: 0.03em;
      text-transform: uppercase;
    }

    .btn-print {
      background: var(--brand-orange);
      color: #FFFFFF;
      border: none;
      padding: 9px 18px;
      border-radius: 6px;
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-weight: 700;
      font-size: 13px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      transition: transform 0.12s ease, background 0.15s ease;
    }

    .btn-print:hover {
      background: #E86505;
      transform: translateY(-1px);
    }

    .toolbar-actions {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .btn-toggle-dynamic {
      background: rgba(255, 255, 255, 0.1);
      color: #FFFFFF;
      border: 1px solid rgba(255, 255, 255, 0.28);
      padding: 8px 13px;
      border-radius: 6px;
      font-family: 'Inter', sans-serif;
      font-weight: 600;
      font-size: 12px;
      cursor: pointer;
      transition: background 0.15s ease, border-color 0.15s ease;
    }

    .btn-toggle-dynamic:hover {
      background: rgba(255, 255, 255, 0.18);
    }

    .btn-toggle-dynamic.active {
      background: rgba(255, 116, 13, 0.22);
      border-color: var(--brand-orange);
      color: #FFD0A8;
    }

    @media screen {
      body.show-dynamic-hints [data-dynamic] {
        outline: 1.5px dashed #FF740D;
        outline-offset: 2px;
        background-color: rgba(255, 116, 13, 0.08);
        border-radius: 3px;
        position: relative;
      }

      body.show-dynamic-hints .kpi-card.accent [data-dynamic],
      body.show-dynamic-hints .kpi-card.orange [data-dynamic],
      body.show-dynamic-hints .qty-pill[data-dynamic] {
        background-color: rgba(255, 116, 13, 0.24);
      }
    }

    /* Asset fallback styling when optional image files are not yet in public/proposal-assets/ */
    .asset-fallback {
      display: none;
      width: 100%;
      height: 100%;
      align-items: center;
      justify-content: center;
    }

    .asset-is-fallback > img {
      display: none !important;
    }

    .asset-is-fallback > .asset-fallback {
      display: flex !important;
    }

    .brand-wordmark {
      font-family: 'Plus Jakarta Sans', 'Inter', sans-serif;
      font-weight: 800;
      font-size: 8.5pt;
      color: var(--brand-dark);
      letter-spacing: -0.01em;
      text-align: center;
      line-height: 1.15;
    }

    .brand-wordmark small {
      display: block;
      font-size: 6pt;
      font-weight: 600;
      color: var(--ink-light);
      text-transform: uppercase;
      letter-spacing: 0.06em;
      margin-top: 1px;
    }

    /* A4 Sheet Container */
    .pages-wrapper {
      padding: 22px 0 40px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 20px;
    }

    .page {
      width: var(--page-w);
      height: var(--page-h);
      background: #FFFFFF;
      position: relative;
      overflow: hidden;
      box-shadow: 0 18px 45px rgba(12, 46, 45, 0.16);
      display: flex;
      flex-direction: column;
    }

    .page-inner {
      padding: 12mm var(--pad-x) 14mm;
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 5.5mm;
    }

    /* Running Header & Footer (Pages 2-7) */
    .page-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 7.5mm var(--pad-x) 4mm;
      border-bottom: 1px solid var(--border-hairline);
      background: #FFFFFF;
    }

    .page-header-left {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .page-header-tag {
      font-size: 7.5pt;
      font-weight: 600;
      color: var(--brand-slate);
      text-transform: uppercase;
      letter-spacing: 0.08em;
      padding-left: 10px;
      border-left: 1.5px solid var(--border-hairline);
    }

    .page-header-right {
      font-size: 7.5pt;
      font-weight: 600;
      color: var(--ink-light);
      letter-spacing: 0.04em;
    }

    .page-header-right strong {
      color: var(--brand-dark);
    }

    .page-footer {
      margin-top: auto;
      padding: 3.5mm var(--pad-x) 6mm;
      border-top: 1px solid var(--border-hairline);
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 7.5pt;
      color: var(--ink-light);
      background: #FAFBFB;
    }

    .page-footer strong {
      color: var(--brand-dark);
      font-weight: 600;
    }

    .page-footer-dot {
      display: inline-block;
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: var(--brand-orange);
      margin-right: 6px;
      vertical-align: middle;
    }

    /* Section Title Pattern */
    .sec-head {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 3.5mm;
    }

    .sec-kicker {
      font-size: 7pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      color: var(--brand-orange);
      margin-bottom: 2px;
      display: block;
    }

    .sec-title {
      font-size: 13.5pt;
      font-weight: 800;
      color: var(--brand-dark);
      line-height: 1.15;
    }

    .sec-line {
      height: 2px;
      flex: 1;
      background: linear-gradient(90deg, var(--brand-orange) 0%, var(--border-hairline) 45%, transparent 100%);
      margin-bottom: 5px;
    }

    /* =========================================
       PAGE 1: INSTITUTIONAL BROCHURE COVER
    ========================================= */
    .cover-page {
      background: #FFFFFF;
      color: var(--ink-main);
      position: relative;
      display: block;
    }

    .cover-photo-zone {
      position: absolute;
      inset: 0;
      z-index: 1;
      clip-path: polygon(118mm 0, 210mm 0, 210mm 108mm, 140.4mm 186mm, 0 186mm, 0 132.2mm);
      background: #E9EEED;
      overflow: hidden;
    }

    .cover-photo-fallback {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
    }

    .cover-photo {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center 35%;
      filter: grayscale(100%) contrast(1.08) brightness(1.04);
      z-index: 2;
    }

    .cover-photo-wash {
      position: absolute;
      inset: 0;
      z-index: 3;
      background: linear-gradient(
        135deg,
        rgba(255, 255, 255, 0.22) 0%,
        rgba(12, 46, 45, 0.06) 55%,
        rgba(12, 46, 45, 0.16) 100%
      );
      pointer-events: none;
    }

    .cover-geometry {
      position: absolute;
      inset: 0;
      width: 210mm;
      height: 297mm;
      z-index: 2;
      pointer-events: none;
    }

    .cover-brand-zone {
      position: absolute;
      top: 13mm;
      left: 15mm;
      z-index: 4;
      display: flex;
      flex-direction: column;
      gap: 2.2mm;
      max-width: 82mm;
    }

    .cover-brand-tagline {
      font-size: 7.4pt;
      font-weight: 600;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--ink-muted);
      padding-left: 1px;
    }

    .cover-banner-content {
      position: absolute;
      top: 180mm;
      left: 0;
      width: 148mm;
      height: 58mm;
      z-index: 5;
      padding: 9mm 26mm 7mm 15mm;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }

    .cover-accent-dash {
      width: 11mm;
      height: 1.3mm;
      background: var(--brand-orange);
      border-radius: 1px;
      margin-bottom: 3.5mm;
    }

    .cover-title-main {
      font-family: 'Plus Jakarta Sans', 'Inter', sans-serif;
      font-size: 28pt;
      font-weight: 800;
      line-height: 1.02;
      letter-spacing: 0.02em;
      text-transform: uppercase;
      color: #FFFFFF;
    }

    .cover-title-sub {
      font-family: 'Plus Jakarta Sans', 'Inter', sans-serif;
      font-size: 16.5pt;
      font-weight: 600;
      line-height: 1.18;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--brand-orange);
      margin-top: 1mm;
    }

    .cover-banner-meta {
      font-size: 7.8pt;
      font-weight: 500;
      letter-spacing: 0.05em;
      color: rgba(255, 255, 255, 0.78);
      margin-top: 3mm;
    }

    .cover-footer-zone {
      position: absolute;
      left: 0;
      right: 0;
      top: 238mm;
      bottom: 0;
      z-index: 4;
      padding: 10mm 15mm 11mm;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }

    .cover-recipient-block {
      max-width: 128mm;
      border-left: 3.5px solid var(--brand-orange);
      padding-left: 4mm;
    }

    .cover-recipient-name {
      font-family: 'Plus Jakarta Sans', 'Inter', sans-serif;
      font-size: 16pt;
      font-weight: 800;
      line-height: 1.1;
      letter-spacing: 0.01em;
      color: var(--brand-dark);
    }

    .cover-recipient-city {
      font-size: 9.2pt;
      font-weight: 600;
      color: var(--ink-muted);
      margin-top: 1.2mm;
    }

    .cover-footer-divider {
      width: 118mm;
      height: 1px;
      background: var(--border-hairline);
      margin: 4.5mm 0 4mm;
    }

    .cover-meta-row {
      display: flex;
      align-items: flex-start;
      gap: 12mm;
      max-width: 128mm;
    }

    .client-field-label {
      font-size: 6.6pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.09em;
      color: var(--ink-light);
      margin-bottom: 1.5px;
    }

    .client-field-value {
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 9.8pt;
      font-weight: 800;
      color: var(--brand-dark);
    }

    /* =========================================
       PAGE 2: PORTFOLIO & ON-GRID DIAGRAM
    ========================================= */
    .portfolio-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 4.5mm;
    }

    .proj-card {
      border-radius: 8px;
      overflow: hidden;
      border: 1px solid var(--border-hairline);
      background: #FFFFFF;
      display: flex;
      flex-direction: column;
    }

    .proj-img-wrap {
      position: relative;
      height: 46mm;
      overflow: hidden;
      background: linear-gradient(135deg, #0C2E2D 0%, #1B4F4C 60%, #245E5A 100%);
    }

    .proj-img-wrap > img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      position: relative;
      z-index: 2;
    }

    .proj-badge {
      position: absolute;
      top: 3mm;
      left: 3mm;
      z-index: 3;
      background: rgba(12, 46, 45, 0.92);
      color: #FFFFFF;
      padding: 3px 9px;
      border-radius: 5px;
      border-left: 3px solid var(--brand-orange);
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-weight: 800;
      font-size: 9.5pt;
      letter-spacing: 0.01em;
    }

    .proj-meta {
      padding: 2.8mm 4mm;
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: #FAFBFB;
      border-top: 1px solid var(--border-hairline);
    }

    .proj-type {
      font-size: 8pt;
      font-weight: 700;
      color: var(--brand-dark);
    }

    .proj-sub {
      font-size: 7.5pt;
      color: var(--ink-muted);
    }

    .trust-pill {
      display: flex;
      align-items: center;
      gap: 7px;
      background: var(--surface-bg);
      border: 1px solid var(--border-hairline);
      padding: 3px 10px 3px 5px;
      border-radius: 999px;
    }

    .trust-pill-icon {
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .trust-pill-icon img {
      height: 24px;
      width: auto;
    }

    .trust-pill span {
      font-size: 7.5pt;
      font-weight: 700;
      color: var(--brand-dark);
    }

    .how-box {
      display: grid;
      grid-template-columns: 1.15fr 1fr;
      gap: 5.5mm;
      align-items: center;
      background: var(--surface-bg);
      border: 1px solid var(--border-hairline);
      border-radius: 9px;
      padding: 5.5mm;
    }

    .diagram-frame {
      background: #FFFFFF;
      border: 1px solid var(--border-hairline);
      border-radius: 7px;
      padding: 3mm;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 52mm;
    }

    .diagram-frame > img {
      width: 100%;
      height: auto;
      max-height: 55mm;
      object-fit: contain;
    }

    .how-text p {
      font-size: 8.5pt;
      color: var(--ink-muted);
      margin-bottom: 3.5mm;
      line-height: 1.5;
    }

    .step-list {
      display: flex;
      flex-direction: column;
      gap: 2.2mm;
    }

    .step-item {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      font-size: 8pt;
      color: var(--ink-main);
    }

    .step-num {
      width: 17px;
      height: 17px;
      border-radius: 50%;
      background: var(--brand-dark);
      color: #FFFFFF;
      font-size: 7pt;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      margin-top: 1px;
    }

    /* =========================================
       PAGE 3: SYSTEM SPECS + EQUIPMENT
    ========================================= */
    .intro-note {
      font-size: 8.5pt;
      color: var(--ink-muted);
      margin-bottom: 3mm;
    }

    .kpi-grid-3 {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 4mm;
      margin-bottom: 4mm;
    }

    .kpi-card {
      border: 1px solid var(--border-hairline);
      border-radius: 8px;
      padding: 3.5mm 4.5mm;
      background: #FFFFFF;
      position: relative;
      overflow: hidden;
    }

    .kpi-card.accent {
      background: var(--brand-dark);
      border-color: var(--brand-dark);
      color: #FFFFFF;
    }

    .kpi-card.orange {
      background: var(--brand-orange);
      border-color: var(--brand-orange);
      color: #FFFFFF;
    }

    .kpi-card::before {
      content: "";
      position: absolute;
      left: 0;
      top: 0;
      bottom: 0;
      width: 3.5px;
      background: var(--brand-orange);
    }

    .kpi-card.accent::before,
    .kpi-card.orange::before {
      display: none;
    }

    .kpi-label {
      font-size: 7pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--ink-light);
      margin-bottom: 2px;
    }

    .kpi-card.accent .kpi-label,
    .kpi-card.orange .kpi-label {
      color: rgba(255, 255, 255, 0.78);
    }

    .kpi-value {
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 16pt;
      font-weight: 800;
      color: var(--brand-dark);
      line-height: 1.15;
    }

    .kpi-card.accent .kpi-value,
    .kpi-card.orange .kpi-value {
      color: #FFFFFF;
    }

    .kpi-sub {
      font-size: 7.2pt;
      color: var(--ink-muted);
      margin-top: 2px;
    }

    .kpi-card.accent .kpi-sub,
    .kpi-card.orange .kpi-sub {
      color: rgba(255, 255, 255, 0.85);
    }

    .chart-card {
      border: 1px solid var(--border-hairline);
      border-radius: 8px;
      padding: 3.5mm 4.5mm 3mm;
      background: #FFFFFF;
    }

    .chart-card-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 2mm;
      gap: 8px;
    }

    .chart-title {
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 9pt;
      font-weight: 700;
      color: var(--brand-dark);
    }

    .chart-legend {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 7.2pt;
      color: var(--ink-muted);
      flex-wrap: wrap;
    }

    .legend-swatch {
      display: inline-block;
      width: 9px;
      height: 9px;
      border-radius: 2px;
      margin-right: 4px;
      vertical-align: middle;
    }

    .alert-strip {
      background: var(--brand-orange-soft);
      border: 1px solid rgba(255, 116, 13, 0.35);
      border-left: 3.5px solid var(--brand-orange);
      border-radius: 6px;
      padding: 2.6mm 3.8mm;
      font-size: 7.7pt;
      color: #5C320E;
      line-height: 1.4;
    }

    /* Equipment Table */
    .eq-table {
      width: 100%;
      border-collapse: separate;
      border-spacing: 0;
      border: 1px solid var(--border-hairline);
      border-radius: 8px;
      overflow: hidden;
    }

    .eq-table th {
      background: var(--brand-dark);
      color: #FFFFFF;
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 7.5pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      padding: 2.4mm 3.5mm;
      text-align: left;
    }

    .eq-table th:nth-child(2),
    .eq-table th:nth-child(3) {
      text-align: center;
    }

    .eq-table td {
      padding: 1.9mm 3.5mm;
      border-top: 1px solid var(--border-hairline);
      vertical-align: middle;
      font-size: 8.2pt;
    }

    .eq-table tr:nth-child(even) td {
      background: #FAFBFB;
    }

    .eq-name {
      font-weight: 700;
      color: var(--brand-dark);
    }

    .eq-desc {
      display: block;
      font-size: 7pt;
      font-weight: 400;
      color: var(--ink-light);
    }

    .eq-thumb {
      width: 48px;
      height: 30px;
      margin: 0 auto;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .eq-thumb > img {
      max-width: 100%;
      max-height: 100%;
      object-fit: contain;
    }

    .qty-pill {
      display: inline-block;
      min-width: 58px;
      text-align: center;
      padding: 2.5px 9px;
      border-radius: 999px;
      font-size: 7.5pt;
      font-weight: 700;
    }

    .qty-num {
      background: var(--brand-dark);
      color: #FFFFFF;
    }

    .qty-inc {
      background: #E6F2F0;
      color: var(--brand-dark);
      border: 1px solid #C0D8D4;
    }

    .qty-na {
      background: #F1F3F2;
      color: var(--ink-light);
    }

    /* =========================================
       PAGE 4: INVESTMENT & PAYBACK
    ========================================= */
    .sim-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 4.5mm;
    }

    .sim-card {
      border: 1px solid var(--border-hairline);
      border-radius: 8px;
      overflow: hidden;
      background: #FFFFFF;
    }

    .sim-card-head {
      background: var(--brand-slate);
      color: #FFFFFF;
      padding: 2.6mm 4mm;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .sim-card-head h4 {
      font-size: 8.5pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    .sim-card-head span {
      font-size: 7pt;
      opacity: 0.85;
    }

    .sim-rows {
      padding: 2.5mm 4mm;
    }

    .sim-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1.6mm 0;
      border-bottom: 1px dashed var(--border-hairline);
      font-size: 8pt;
    }

    .sim-row:last-child {
      border-bottom: none;
      margin-top: 1mm;
      padding-top: 2.2mm;
      border-top: 1.5px solid var(--brand-dark);
    }

    .sim-row-label {
      color: var(--ink-muted);
    }

    .sim-row-val {
      font-weight: 700;
      color: var(--ink-main);
    }

    .sim-total-val {
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 11.5pt;
      font-weight: 800;
      color: var(--brand-dark);
    }

    .payback-highlights {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 3mm;
      margin-top: 3mm;
      padding-top: 2.5mm;
      border-top: 1px solid var(--border-hairline);
    }

    .pb-stat {
      text-align: center;
    }

    .pb-stat-val {
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 10pt;
      font-weight: 800;
      color: var(--brand-dark);
    }

    .pb-stat-lbl {
      font-size: 7pt;
      color: var(--ink-light);
    }

    /* =========================================
       PAGE 5: 20-YEAR TABLE & BANKS
    ========================================= */
    .infl-table {
      width: 100%;
      border-collapse: separate;
      border-spacing: 0;
      border: 1px solid var(--border-hairline);
      border-radius: 8px;
      overflow: hidden;
      font-size: 7.9pt;
    }

    .infl-table th {
      background: var(--brand-dark);
      color: #FFFFFF;
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 7pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      padding: 2.2mm 3mm;
      text-align: right;
    }

    .infl-table th:first-child,
    .infl-table td:first-child,
    .infl-table th:nth-child(3),
    .infl-table td:nth-child(3) {
      text-align: center;
    }

    .infl-table td {
      padding: 1.55mm 3mm;
      border-top: 1px solid #EAEFEF;
      text-align: right;
      color: var(--ink-main);
    }

    .infl-table tr:nth-child(even) td {
      background: #F9FBFA;
    }

    .infl-table tr.highlight-row td {
      background: var(--brand-orange-soft);
      font-weight: 700;
      color: var(--brand-dark);
    }

    .banks-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 3.5mm;
    }

    .bank-card {
      border: 1px solid var(--border-hairline);
      border-radius: 7px;
      background: #FFFFFF;
      height: 20.5mm;
      padding: 2.8mm 3.8mm;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .bank-card > img {
      max-width: 100%;
      max-height: 100%;
      object-fit: contain;
    }

    /* =========================================
       PAGE 6: TIMELINE, SUPPLIERS, WARRANTIES
    ========================================= */
    .gantt-wrap {
      border: 1px solid var(--border-hairline);
      border-radius: 8px;
      overflow: hidden;
      background: #FFFFFF;
    }

    .gantt-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 7.5pt;
    }

    .gantt-table th {
      background: var(--brand-dark);
      color: #FFFFFF;
      padding: 2.2mm 2mm;
      font-weight: 700;
      text-align: center;
      border-left: 1px solid rgba(255, 255, 255, 0.12);
    }

    .gantt-table th:first-child {
      text-align: left;
      padding-left: 3.5mm;
      width: 38%;
      border-left: none;
    }

    .gantt-table td {
      padding: 2.3mm 0;
      border-top: 1px solid var(--border-hairline);
      border-left: 1px dashed #E1E7E5;
      position: relative;
    }

    .gantt-table td:first-child {
      padding: 2.3mm 3.5mm;
      font-weight: 600;
      color: var(--brand-dark);
      border-left: none;
      background: #FAFBFB;
    }

    .gantt-bar-cell {
      padding: 0 !important;
    }

    .gantt-fill {
      height: 11px;
      background: var(--brand-dark);
      margin: 0 2px;
      border-radius: 3px;
    }

    .gantt-fill.orange {
      background: var(--brand-orange);
    }

    .gantt-fill.slate {
      background: var(--brand-slate);
    }

    .suppliers-group-label {
      font-size: 7.5pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--brand-slate);
      margin-bottom: 2mm;
    }

    .logos-grid-6 {
      display: grid;
      grid-template-columns: repeat(6, 1fr);
      gap: 2.8mm;
      margin-bottom: 3.5mm;
    }

    .logos-grid-inv {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 2.8mm;
    }

    .logos-grid-inv .logo-tile {
      width: calc(20% - 2.3mm);
      height: 16mm;
    }

    .logo-tile {
      border: 1px solid var(--border-hairline);
      border-radius: 6px;
      background: #FFFFFF;
      height: 15.5mm;
      padding: 2mm 2.8mm;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .logo-tile > img {
      max-width: 100%;
      max-height: 100%;
      object-fit: contain;
    }

    .warranty-grid {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 3mm;
    }

    .w-card {
      border: 1px solid var(--border-hairline);
      border-top: 3px solid var(--brand-dark);
      border-radius: 7px;
      padding: 3mm 2.8mm;
      background: #FAFBFB;
      text-align: center;
    }

    .w-card.accent {
      border-top-color: var(--brand-orange);
      background: #FFFFFF;
    }

    .w-time {
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 13pt;
      font-weight: 800;
      color: var(--brand-dark);
      line-height: 1.1;
    }

    .w-card.accent .w-time {
      color: var(--brand-orange);
    }

    .w-item {
      font-size: 7.3pt;
      font-weight: 700;
      color: var(--ink-main);
      margin-top: 3px;
    }

    .w-type {
      font-size: 6.7pt;
      color: var(--ink-light);
      margin-top: 1px;
    }

    /* =========================================
       PAGE 7: REGULATIONS, SCOPE & ACCEPTANCE
    ========================================= */
    .reg-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 3.5mm;
    }

    .reg-card {
      border: 1px solid var(--border-hairline);
      border-radius: 8px;
      padding: 3.5mm 4mm;
      background: #FFFFFF;
      display: flex;
      align-items: flex-start;
      gap: 3.5mm;
    }

    .reg-icon-box {
      width: 44px;
      height: 44px;
      border-radius: 7px;
      border: 1px solid var(--border-hairline);
      background: #FAFBFB;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      padding: 4px;
    }

    .reg-icon-box > img,
    .reg-icon-box svg {
      max-width: 100%;
      max-height: 100%;
      object-fit: contain;
    }

    .reg-title {
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 8.5pt;
      font-weight: 800;
      color: var(--brand-dark);
      margin-bottom: 2px;
    }

    .reg-desc {
      font-size: 7.4pt;
      color: var(--ink-muted);
      line-height: 1.38;
    }

    .scope-grid {
      display: grid;
      grid-template-columns: 1.15fr 0.85fr;
      gap: 4.5mm;
    }

    .scope-box {
      border: 1px solid var(--border-hairline);
      border-radius: 8px;
      padding: 4mm 4.5mm;
      background: #FFFFFF;
    }

    .scope-box.included {
      border-top: 3.5px solid var(--brand-dark);
      background: #FAFBFB;
    }

    .scope-box.excluded {
      border-top: 3.5px solid var(--brand-slate);
    }

    .scope-box h4 {
      font-size: 8.8pt;
      font-weight: 800;
      color: var(--brand-dark);
      margin-bottom: 3mm;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .scope-list {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 2.3mm;
    }

    .scope-list li {
      font-size: 7.9pt;
      color: var(--ink-main);
      padding-left: 16px;
      position: relative;
      line-height: 1.38;
    }

    .scope-box.included li::before {
      content: "✓";
      position: absolute;
      left: 0;
      top: 0;
      color: var(--brand-orange);
      font-weight: 800;
    }

    .scope-box.excluded li::before {
      content: "—";
      position: absolute;
      left: 0;
      top: 0;
      color: var(--brand-slate);
      font-weight: 700;
    }

    .sign-card {
      margin-top: auto;
      background: #FFFFFF;
      color: var(--ink-main);
      border: 1px solid var(--border-hairline);
      border-radius: 9px;
      padding: 5mm 6mm 5.5mm;
      position: relative;
      overflow: hidden;
    }

    .sign-card::after {
      content: "";
      position: absolute;
      left: 0;
      top: 0;
      bottom: 0;
      width: 4.5px;
      background: var(--brand-orange);
    }

    .sign-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 4mm;
      padding-bottom: 3.2mm;
      border-bottom: 1px solid var(--border-hairline);
    }

    .sign-top-title {
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 10.8pt;
      font-weight: 800;
      color: var(--brand-dark);
    }

    .sign-top-sub {
      font-size: 7.8pt;
      color: var(--ink-muted);
      margin-top: 1px;
    }

    .sign-total-label {
      font-size: 6.8pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--ink-light);
    }

    .sign-total-val {
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 13.5pt;
      font-weight: 800;
      color: var(--brand-dark);
    }

    .sign-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12mm;
      padding-top: 10mm;
    }

    .sign-line {
      border-top: 1px solid #8A9997;
      padding-top: 2.2mm;
    }

    .sign-name {
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 8.8pt;
      font-weight: 800;
      color: var(--brand-dark);
    }

    .sign-role {
      font-size: 7.2pt;
      color: var(--ink-muted);
    }

    /* =========================================
       PRINT STYLES (TRUE A4 EXPORT)
    ========================================= */
    @page {
      size: A4 portrait;
      margin: 0;
    }

    @media print {
      html, body {
        background: #FFFFFF !important;
        margin: 0 !important;
        padding: 0 !important;
      }

      .no-print {
        display: none !important;
      }

      .pages-wrapper {
        padding: 0 !important;
        gap: 0 !important;
        display: block !important;
      }

      .page {
        width: 210mm !important;
        height: 297mm !important;
        margin: 0 !important;
        box-shadow: none !important;
        page-break-after: always;
        break-after: page;
        page-break-inside: avoid;
        break-inside: avoid;
      }

      .page:last-child {
        page-break-after: auto;
        break-after: auto;
      }
    }
  </style>
</head>
<body>
<svg xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">
  <defs>
    <symbol id="solar-premium-brand-logo" viewBox="0 0 874.6 299.7">
      <path fill="#2c4242" fill-rule="evenodd" clip-rule="evenodd" d="M243.7 100.4C243.4 106.7 238.9 111.3 235.2 116.1L223.8 131.4L209.2 151.1C205.6 156 202.1 160.8 198.2 165.4C194.1 168.9 189.9 171.5 185.2 173.9L178.2 175.8L165.2 176L142.2 176L117.2 176L107.2 175.8L103.2 173.6L101.8 171.4L101.8 167.4C103.3 164.1 105 161.5 107.2 158.7L119.2 142.6L136.2 119.7C139.8 114.9 143.2 110 147.2 105.4C151.3 101.9 155.4 99.5 160.2 97.1L167.2 95L180.2 94.9L201.2 94.9L229.2 94.9L238.2 95.1L242.2 97.4L243.7 100.4ZM353.6 99.4L353.6 103.4C351.7 107.9 348.6 111.5 345.7 115.4L333.8 131.4L319.7 150.4C315 157.1 310.4 163.5 304.2 168.9L295.2 173.9L288.2 175.8L274.2 176L250.2 176L227.2 176C223 176 219.1 176.2 215.2 175C214.3 174.1 213.3 173.2 212.4 172.4L211.8 171.4L211.8 167.4C213.2 164.2 215 161.6 217.2 158.8L232.2 138.5L249.2 115.7C253.7 109.6 257.8 104.2 264.2 100C268.5 98 272.5 96.2 277.2 95L319.2 94.9L348.2 95.1L352.2 97.4L353.6 99.4ZM504.5 153.4L516.2 153.3L516.9 154.4L516.9 167.4L516.9 189.4L516.9 216.4L516.2 217.3L504.2 217.2C503.5 212.4 503.8 207.3 503.8 202.4L503.8 179.4L503.8 154.4L504.5 153.4ZM404.2 170.9C404.7 174.1 404.7 177.2 404.7 180.4L404.2 181.1L373.2 181.1L364.2 181.1L361.5 182.4C361.2 183.1 360.9 183.8 360.6 184.4L360.7 186.4L363.2 188.4C367.8 189 372.5 188.8 377.2 188.8L399.2 188.9L404.2 191.2C405.9 193.3 407.2 195 408.5 197.4L408.6 207.4C407.2 211.2 405.4 213.4 402.2 215.9L400.2 216.7C393.6 217.7 386.8 217.3 380.2 217.3L349.2 217.3L348.3 216.4L348.5 207.4C353.2 206.7 358.3 207 363.2 207L394.2 206.8L395.2 205.8C395.6 203.7 395.7 202.6 395.5 200.4C395.5 200.4 393.2 199 393.2 199L382.2 198.9C373.6 198.9 364.4 199.9 356.2 197.9L352.2 195.8C350.4 193.7 349.1 191.9 347.9 189.4L347.8 181.4L350 176.4C351.4 175.2 352.7 174 354.2 172.9C358.9 171.2 363.2 170.9 368.2 170.9L404.2 170.9ZM441.2 171.4C446.1 170.7 451.2 170.9 456.2 170.9L467.2 171L473.2 172C475.7 172.8 477.8 173.9 480.2 175.1L484.8 179.4C486.4 182 487.6 184.5 488.6 187.4C488.8 193.2 489.4 198.9 487.5 204.4C485.7 207.6 484 209.9 481.4 212.4L475.2 215.8L470.2 216.9L453.2 217.3C446.2 217.3 439.7 217.2 433.2 214.9C430.7 213.2 428.6 211.6 426.4 209.4L423.7 205.4C420.7 196.6 420.8 187.5 425.8 179.4C427.8 177.4 429.9 175.7 432.2 174C435.1 172.9 437.9 171.9 441.2 171.4ZM536.6 171.4C547.1 169.9 558.5 170.9 569.2 170.9C574.6 170.9 579.9 170.7 585.2 171.9L589.2 174.3C590.7 176.3 591.7 178 592.6 180.4L592.8 201.4L592.8 216.4L592.2 217.3L553.2 217.3C547.7 217.3 542.4 217.7 537.2 215.8L534.2 213.5C532.7 211.5 531.8 209.7 530.8 207.4L531 198.4L533.8 193.4C535.6 192.1 537.1 190.9 539.2 189.9C543.5 188.9 547.7 188.9 552.2 188.9L568.2 188.9L579.2 188.9L579.8 188.4L579.7 184.4L578.5 182.4C573.5 180.5 568.4 181.1 563.2 181.1L537.2 181.1L536.6 180.4L536.6 171.4ZM609.7 171.4C617.9 170.2 626.8 170.9 635.2 170.9C641.9 170.9 648 170.6 654.2 173L657.6 176.4L659.5 180.4L659.7 194.4C655.6 194.9 651.4 194.8 647.2 194.7C646.7 191.4 646.8 187.9 646.5 184.4L645.2 182.4C638.7 179.7 630.2 181.1 623.2 181.1C622.5 185.8 622.7 190.6 622.7 195.4L622.7 216.4L622.2 217.3L610.2 217.3L609.7 216.4L609.7 200.4L609.7 171.4ZM445.2 181.3L441.2 182.2C439.4 183.6 438.2 184.8 436.7 186.4C435.8 189.1 435.2 191.6 434.9 194.4L435.9 200.4L437.7 203.4C439.6 204.8 441 205.9 443.2 206.9L465.2 207C467 206.7 468.4 206.5 470.2 205.8C471.7 204.5 472.9 203.2 474.2 201.6L475.6 197.4C475.7 193.9 475.5 190.8 474.6 187.4L472.6 184.4L469.2 182C461.4 180.7 453.1 180.7 445.2 181.3ZM176.2 190.2L176.5 193.4C174.9 197.8 172 201.3 169.2 205L157.2 221.2L140.2 244.1C137.1 248.3 134.2 252.6 130.6 256.4C126.9 259.4 123.2 261.6 119.2 263.9C115.9 265.1 112.7 265.9 109.2 266.6L95.2 266.7L73.2 266.7L50.2 266.7C46 266.7 42.2 266.8 38.2 265.7C36.9 264.6 35.9 263.7 34.8 262.4L34.8 257.4C36.5 253.8 38.7 250.8 41.2 247.7L55.2 228.8L69.6 209.4C73.4 203.9 77.3 198.6 82.2 194C85.5 191.7 88.8 189.9 92.2 188C99.5 185.4 106.5 185.4 114.2 185.4L135.2 185.4L162.2 185.4C166.6 185.5 170.2 185.5 174.2 187.3L176.2 190.2ZM544.7 205.4C545.5 205.9 546.4 206.5 547.2 207L559.2 207L579.2 207L579.8 206.4C579.8 204 579.7 201.7 579.4 199.4L560.2 199.3C555.5 199.3 550.7 198.9 546.2 199.9L544.7 201.4L544.7 205.4Z" />
      <path fill="#f26522" fill-rule="evenodd" clip-rule="evenodd" d="M129.1 0.4L136.2 0C137.6 6.5 137.7 12.8 137.7 19.4L138.6 28.4C136.1 28.7 133.7 28.9 131.2 28.9C129.7 22.8 129.7 16.8 129.7 10.4C129.3 7 128.8 3.8 129.1 0.4ZM201.2 13.6L207 16.4L207.6 17.4L195.6 41.4L194.2 41.7L188.2 38.5C192.3 30.2 195.9 21.2 201.2 13.6ZM67.2 21.2L82.2 44.1L81.6 45.4L76.2 48.9C72.9 45.2 70.4 40.7 67.7 36.4L60.6 25.4C62.7 23.7 64.9 22.5 67.2 21.2ZM217.7 84.4C206.8 85.7 195.2 84.9 184.2 84.8L171.2 76.9L161.2 73.2L152.2 71.1C145.1 70.7 138.3 70.8 131.2 71L125.2 72.2C120.4 73.6 115.8 75.2 111.2 77.1C106.5 79.9 101.8 82.7 97.2 86C91.4 91.3 86.2 96.9 81.7 103.4L75.8 115.4L72.7 125.4L71.7 131.4C71.4 137.8 71.4 144 71.7 150.4L73.8 160.4C76.2 167.5 79.5 174.1 83.6 180.4L75.5 186.4C71.8 189.9 68.6 193.6 65.5 197.4C58.7 189.7 54.2 180 50.8 170.4L49.7 165.4C46.8 156.9 46.3 147.5 46.4 138.4C46.7 130.2 47.9 122.3 49.7 114.4C53.2 104.2 57.8 94.6 63.8 85.4C71.2 75.9 79.5 68.1 89.2 61L104.2 53C110.4 50.8 116.8 48.9 123.2 47.1C125.6 47 127.8 46.6 130.2 46L152.2 46L164.2 48.2C170.4 50 176.6 52 182.2 54.9C187.5 57 192.4 60.4 197.2 63.8C205.1 69.6 212.2 76.4 217.7 84.4ZM256.2 60.8L257.2 61.2L260.6 66.4L260.4 67.4C252.9 72.5 245.2 78.1 237.2 82.1L233.5 76.4L233.5 75.4L256.2 60.8ZM16.8 74.4L17.9 74.4C25.7 78.1 33.4 82.9 41.2 86L42 87.4L39.2 93.3L38.2 93.8L27.2 88L14.2 81.6L13.6 80.4L16.8 74.4ZM28.2 143.1C28.6 145.5 28.8 147.9 28.9 150.4L28.2 151.1C22.9 151.8 17.6 152 12.2 152.1L1.2 152.9L0.6 152.4L0 145.4C9.2 143.6 18.8 144.1 28.2 143.1ZM286.2 190.2L286.4 193.4C284.9 197.7 282.3 200.8 279.6 204.4L267.2 221.2L250.2 244.1C247 248.3 244.2 252.6 240.6 256.4C236.9 259.4 233.2 261.6 229.2 263.9C225.9 265 222.7 265.9 219.2 266.6L205.2 266.7L184.2 266.7L160.2 266.7C156 266.7 152.2 266.8 148.2 265.7C146.9 264.6 145.9 263.7 144.7 262.4L144.7 257.4C146.5 253.9 148.7 250.8 151.2 247.7L162.6 232.4L177.2 212.7C181.7 206.6 185.9 200.3 191.2 194.9C194.7 192.1 198.4 190.1 202.2 188C209.5 185.5 216.5 185.4 224.2 185.4L245.2 185.4L272.2 185.4C276.6 185.4 280.2 185.5 284.2 187.3L286.2 190.2ZM45.2 199.6L48.8 205.4L48.4 206.4L38.2 212.9C34 215.8 29.7 218.8 25.2 221.1L21.4 215.4L21.5 214.4L44.2 199.5L45.2 199.6ZM293.2 235.7L333.2 235.7C340.8 235.7 348.9 234.9 356.2 237L360.2 239.2C363.4 242.3 365.3 245.2 366.6 249.4C367 253.9 367 257.9 366.5 262.4L364.6 267.4L361.2 271.4C358.3 273.4 355.6 274.7 352.2 275.7L340.2 275.9L307.2 276C306.2 283.7 307.2 291.7 306.5 299.4L293.2 299.7L292.6 298.4L292.6 284.4L292.6 262.4L292.6 236.4L293.2 235.7ZM383.2 235.7L423.2 235.7C430.8 235.7 438.9 234.9 446.2 237C448.9 238.5 450.9 239.8 453.2 242C454.5 244.1 455.6 246.1 456.6 248.4L457.4 256.4L456.5 263.4L453.3 269.4C450 272.3 447.4 274.1 443.2 275.3L442.4 276.4L456.2 299.3C451.1 300 445.5 299.9 440.4 299.4L426.7 276.4C422 275.7 417.1 275.9 412.2 275.9L397.2 276.2C396.5 283.9 397.4 291.8 396.6 299.4L383.2 299.7L382.6 298.4L382.6 285.4L382.6 263.4L382.6 236.4L383.2 235.7ZM475.2 235.7L544.2 235.8C544.8 239.1 544.6 242.8 544.6 246.4L543.2 247.1L524.2 247.1L489.2 247.1C488.5 251.4 488.7 255.9 488.7 260.4C494.4 261.2 500.3 260.9 506.2 260.9L539.2 261C539.6 264.8 539.6 268.6 539.6 272.4C533.3 273.4 526.6 272.9 520.2 272.9L489.2 272.9C488.5 277.7 488.7 282.6 488.7 287.4C495 288.3 501.7 287.9 508.2 287.9L544.2 288C544.7 291.8 544.7 295.6 544.4 299.4L475.2 299.7L474.5 298.4L474.5 284.4L474.5 261.4L474.5 236.4L475.2 235.7ZM562.2 235.7L574.2 236C583.9 242.6 593.3 250.1 603.2 256.2C613.5 250.1 623.1 242.2 633.2 235.7L644.2 235.7L645 236.4L645 276.4C645 284 645.6 292 644.6 299.4L631.2 299.7C630.3 294.1 630.7 288.2 630.7 282.4L630.7 254.4L629.5 254.4C623.2 258.6 616.4 262.5 610.6 267.4L610.4 299.4L596.2 299.4C595 289 595.9 278 595.9 267.4C589.8 262.4 582.7 258.4 576.2 253.9L575.6 254.4L575.6 268.4L575.4 299.4L562.2 299.7L561.5 298.4L561.5 284.4L561.5 260.4L561.5 236.4L562.2 235.7ZM664.2 235.7L677.2 235.7L678 236.4L678 276.4C678 284 678.6 292 677.6 299.4L664.2 299.7C663.5 295.1 663.7 290.2 663.7 285.4L663.7 264.4L663.7 247.4L663.7 236.4L664.2 235.7ZM698.2 235.7L711.2 235.8C711.9 239.8 711.6 244.2 711.6 248.4L711.6 268.4C711.6 273.2 711.2 277.9 712.6 282.4L714.9 285.4L717.2 286.8L722.2 287.8L734.2 287.9C740.8 287.9 747.1 288.1 753.2 285.8C754.6 284 755.6 282.6 756.5 280.4L756.8 267.4L756.8 236.4L758.2 235.7L770.2 235.7L771.2 236.4L771.2 268.4L770.6 284.4C769.8 286.9 768.9 289.1 767.6 291.4L763.2 295.8L756.2 298.6L747.2 299.7L728.2 299.7C722.7 299.7 717.6 299.2 712.2 298.5L705.2 295.7L701.2 291.8C699.9 289.3 698.7 287.1 697.9 284.4C697.3 274.5 697.5 264.4 697.5 254.4L697.5 236.4L698.2 235.7ZM791.2 235.7L803.2 235.9L832.2 256.1C836.4 254.3 840.2 251.2 844 248.4L862.2 235.8L874.2 235.8C875.6 244.2 874.6 253.8 874.6 262.4L874.4 299.4L860.2 299.4C859.6 294.2 859.9 288.7 859.9 283.4L859.8 254.4L858.8 254.4L851.4 259.4L839.7 267.4L839.4 299.4L826.2 299.7L825.6 298.4L825.6 286.4L825.6 267.4C819 262.7 812.2 258.1 805.2 254.1C803.9 269.1 806.2 284.5 804.6 299.4L791.2 299.7L790.6 298.4L790.6 285.4L790.6 263.4L790.6 236.4L791.2 235.7ZM307.2 247.2C306.5 252.5 306.8 258 306.8 263.4L308.2 264.2L334.2 264.2L348.2 263.8L350.2 262.7C351.1 261.2 351.9 260 352.6 258.4C352.7 255.4 352.5 253.2 351.5 250.4L349.5 248.4C344.5 246.6 339.4 247.1 334.2 247.1L307.2 247.2ZM397.2 247.4L396.9 263.4L398.2 264.2L424.2 264.2L438.2 263.9L440.2 262.8C441.1 261.4 442 260.1 442.7 258.4C442.7 255.4 442.6 253.2 441.7 250.4L439.6 248.4C435.4 246.9 431.6 247.1 427.2 247.1L397.2 247.4Z" />
    </symbol>
  </defs>
</svg>

  <!-- Barra de ações apenas na visualização em tela -->
  <div class="screen-toolbar no-print">
    <div class="toolbar-info">
      <strong>Solar Premium</strong>
      <span class="toolbar-badge">Formato A4 · 7 Páginas · {{ $proposalPayload['codigoProposta'] }}</span>
      <span style="opacity:0.82" data-dynamic="resumoToolbar">Cliente: {{ $proposalPayload['clienteNome'] }} · {{ $proposalPayload['cidade'] }} · {{ number_format((float) $proposalPayload['potenciaKwp'], 2, ',', '.') }} kWp</span>
    </div>
    <div class="toolbar-actions">
      <button type="button" class="btn-toggle-dynamic" id="btn-toggle-dynamic" onclick="toggleDynamicHighlights()">
        Destacar campos dinâmicos
      </button>
      <button type="button" class="btn-print" onclick="window.print()">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="6 9 6 2 18 2 18 9"></polyline>
          <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
          <rect x="6" y="14" width="12" height="8"></rect>
        </svg>
        Imprimir / Salvar PDF (A4)
      </button>
    </div>
  </div>

  <main class="pages-wrapper">

    <!-- =====================================================
         PÁGINA 1: CAPA (BROCHURA INSTITUCIONAL)
    ====================================================== -->
    <section class="page cover-page">
      <div class="cover-photo-zone">
        <!-- Fallback vetorial arquitetônico caso /proposal-assets/hero-solar.jpg não esteja presente -->
        <svg class="cover-photo-fallback" viewBox="0 0 210 297" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <linearGradient id="skyMono" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#F1F4F3"/>
              <stop offset="55%" stop-color="#D7DFDD"/>
              <stop offset="100%" stop-color="#B9C4C2"/>
            </linearGradient>
            <linearGradient id="panelFace" x1="0" y1="0" x2="0.8" y2="1">
              <stop offset="0%" stop-color="#53605F"/>
              <stop offset="55%" stop-color="#2E3A39"/>
              <stop offset="100%" stop-color="#1E2827"/>
            </linearGradient>
            <linearGradient id="panelSheen" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.34"/>
              <stop offset="45%" stop-color="#FFFFFF" stop-opacity="0.06"/>
              <stop offset="100%" stop-color="#000000" stop-opacity="0.18"/>
            </linearGradient>
          </defs>
          <rect width="210" height="297" fill="url(#skyMono)"/>
          <ellipse cx="95" cy="72" rx="58" ry="20" fill="#FFFFFF" opacity="0.55" transform="rotate(-18 95 72)"/>
          <ellipse cx="62" cy="112" rx="46" ry="15" fill="#FFFFFF" opacity="0.45" transform="rotate(-12 62 112)"/>
          <g>
            <polygon points="122,42 138,24 138,186 122,186" fill="#8C9997"/>
            <polygon points="138,24 208,58 208,162 138,186" fill="url(#panelFace)"/>
            <polygon points="138,24 208,58 208,162 138,186" fill="url(#panelSheen)"/>
            <g stroke="#DCE4E2" stroke-opacity="0.55" stroke-width="0.7">
              <line x1="152" y1="31" x2="152" y2="181"/>
              <line x1="166" y1="38" x2="166" y2="176"/>
              <line x1="180" y1="44" x2="180" y2="172"/>
              <line x1="194" y1="51" x2="194" y2="167"/>
            </g>
            <g stroke="#DCE4E2" stroke-opacity="0.48" stroke-width="0.65">
              <line x1="138" y1="42" x2="208" y2="71"/>
              <line x1="138" y1="60" x2="208" y2="85"/>
              <line x1="138" y1="78" x2="208" y2="99"/>
              <line x1="138" y1="96" x2="208" y2="112"/>
              <line x1="138" y1="114" x2="208" y2="125"/>
              <line x1="138" y1="132" x2="208" y2="138"/>
              <line x1="138" y1="150" x2="208" y2="150"/>
              <line x1="138" y1="168" x2="208" y2="162"/>
            </g>
            <polygon points="74,148 104,122 124,138 124,186 74,186" fill="#6F7D7B"/>
            <polygon points="104,122 124,138 124,186 104,186" fill="#475453"/>
            <g stroke="#E2E8E7" stroke-opacity="0.42" stroke-width="0.55">
              <line x1="84" y1="140" x2="84" y2="186"/>
              <line x1="94" y1="131" x2="94" y2="186"/>
              <line x1="114" y1="130" x2="114" y2="186"/>
              <line x1="74" y1="158" x2="124" y2="158"/>
              <line x1="74" y1="170" x2="124" y2="170"/>
            </g>
            <polygon points="24,166 46,150 64,162 64,186 24,186" fill="#8C9997"/>
            <polygon points="46,150 64,162 64,186 46,186" fill="#5D6B6A"/>
          </g>
        </svg>

        @if($proposalAssetExists('hero-solar.jpg'))
        <img class="cover-photo" src="/proposal-assets/hero-solar.jpg" alt="Usina Solar Fotovoltaica" onerror="this.style.display='none'" />
        @endif
        <div class="cover-photo-wash"></div>
      </div>

      <svg class="cover-geometry" viewBox="0 0 210 297" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <polygon points="0,0 118,0 0,132.2" fill="#FFFFFF"/>
        <polygon points="114,0 124.5,0 82,47.6 82,35.9" fill="#FF740D"/>
        <polygon points="210,108 210,112.5 149.7,180 145.7,180" fill="#FFFFFF"/>
        <polygon points="210,112.5 210,119.5 156.0,180 149.7,180" fill="#FFE5CE"/>
        <polygon points="210,119.5 210,238 96,238 156.0,180" fill="#FF740D"/>
        <polygon points="0,180 159,180 107.2,238 0,238" fill="#0C2E2D"/>
        <polygon points="107.2,238 111.2,233.5 128,233.5 132.5,238" fill="#FFFFFF"/>
        <polygon points="132.5,238 210,238 210,297 191.5,297" fill="#E9EEED"/>
      </svg>

      <div class="cover-brand-zone">
        <svg width="196" height="67" viewBox="0 0 874.6 299.7" xmlns="http://www.w3.org/2000/svg" aria-label="Solar Premium"><use href="#solar-premium-brand-logo" /></svg>
        <div class="cover-brand-tagline">Energia Fotovoltaica On-Grid</div>
      </div>

      <div class="cover-banner-content">
        <div class="cover-accent-dash"></div>
        <h1 class="cover-title-main">Proposta</h1>
        <div class="cover-title-sub">Comercial</div>
        <div class="cover-banner-meta">Estudo de Viabilidade &amp; Engenharia Solar · <span data-dynamic="codigoProposta">{{ $proposalPayload['codigoProposta'] }}</span></div>
      </div>

      <div class="cover-footer-zone">
        <div class="cover-recipient-block">
          <div class="cover-recipient-name" data-dynamic="clienteNomeUpper">{{ mb_strtoupper($proposalPayload['clienteNome']) }}</div>
          <div class="cover-recipient-city" data-dynamic="cidade">{{ $proposalPayload['cidade'] }}</div>
        </div>

        <div class="cover-footer-divider"></div>

        <div class="cover-meta-row">
          <div>
            <div class="client-field-label">Data da Proposta</div>
            <div class="client-field-value tabular" data-dynamic="dataProposta">{{ $proposalPayload['dataProposta'] }}</div>
          </div>
          <div>
            <div class="client-field-label">Validade</div>
            <div class="client-field-value" data-dynamic="validadeTexto">{{ $proposalPayload['validadeDias'] }} dias</div>
          </div>
          <div>
            <div class="client-field-label">Referência</div>
            <div class="client-field-value tabular" data-dynamic="codigoProposta">{{ $proposalPayload['codigoProposta'] }}</div>
          </div>
        </div>
      </div>
    </section>

    <!-- =====================================================
         PÁGINA 2: PORTFÓLIO & FUNCIONAMENTO
    ====================================================== -->
    <section class="page">
      <header class="page-header">
        <div class="page-header-left">
          <svg width="112" height="38" viewBox="0 0 874.6 299.7" xmlns="http://www.w3.org/2000/svg" aria-label="Solar Premium"><use href="#solar-premium-brand-logo" /></svg>
          <span class="page-header-tag">Proposta de Investimento</span>
        </div>
        <div class="page-header-right tabular">Página <strong>02</strong> de 07</div>
      </header>

      <div class="page-inner">
        <div>
          <div class="sec-head">
            <div>
              <span class="sec-kicker">Experiência Comprovada</span>
              <h2 class="sec-title">Alguns dos Nossos Projetos</h2>
            </div>
            <div class="sec-line"></div>
            <div class="trust-pill">
              <div class="trust-pill-icon @if(! $proposalAssetExists('selo-satisfacao.png')) asset-is-fallback @endif">
                @if($proposalAssetExists('selo-satisfacao.png'))
                <img src="/proposal-assets/selo-satisfacao.png" alt="100% Cliente Satisfeito" onerror="this.parentElement.classList.add('asset-is-fallback')" />
                @endif
                <div class="asset-fallback">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="12" cy="12" r="10" fill="#0C2E2D"/>
                    <path d="M7.5 12.5L10.5 15.5L16.5 9" stroke="#FF740D" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                </div>
              </div>
              <span>Qualidade Garantida</span>
            </div>
          </div>

          <div class="portfolio-grid">
            <article class="proj-card">
              <div class="proj-img-wrap @if(! $proposalAssetExists('proj-111kwp.jpg')) asset-is-fallback @endif">
                @if($proposalAssetExists('proj-111kwp.jpg'))
                <img src="/proposal-assets/proj-111kwp.jpg" alt="Projeto 111,4 kWp" onerror="this.parentElement.classList.add('asset-is-fallback')" />
                @endif
                <div class="asset-fallback">
                  <svg viewBox="0 0 320 140" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
                    <rect width="320" height="140" fill="#0C2E2D"/>
                    <polygon points="0,95 320,50 320,140 0,140" fill="#174846"/>
                    <g stroke="#8BB3B0" stroke-opacity="0.35" stroke-width="1">
                      <line x1="40" y1="89" x2="40" y2="140"/><line x1="80" y1="83" x2="80" y2="140"/>
                      <line x1="120" y1="78" x2="120" y2="140"/><line x1="160" y1="72" x2="160" y2="140"/>
                      <line x1="200" y1="67" x2="200" y2="140"/><line x1="240" y1="61" x2="240" y2="140"/>
                      <line x1="280" y1="55" x2="280" y2="140"/><line x1="0" y1="112" x2="320" y2="78"/>
                    </g>
                    <circle cx="272" cy="30" r="14" fill="#FF740D" opacity="0.9"/>
                  </svg>
                </div>
                <span class="proj-badge tabular">111,4 kWp</span>
              </div>
              <div class="proj-meta">
                <span class="proj-type">Planta Comercial / Industrial</span>
                <span class="proj-sub">Cobertura metálica</span>
              </div>
            </article>

            <article class="proj-card">
              <div class="proj-img-wrap @if(! $proposalAssetExists('proj-32kwp.jpg')) asset-is-fallback @endif">
                @if($proposalAssetExists('proj-32kwp.jpg'))
                <img src="/proposal-assets/proj-32kwp.jpg" alt="Projeto 32 kWp" onerror="this.parentElement.classList.add('asset-is-fallback')" />
                @endif
                <div class="asset-fallback">
                  <svg viewBox="0 0 320 140" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
                    <rect width="320" height="140" fill="#123D3B"/>
                    <rect x="0" y="102" width="320" height="38" fill="#0B2625"/>
                    <polygon points="24,102 64,62 178,62 146,102" fill="#215B58" stroke="#8BB3B0" stroke-opacity="0.45"/>
                    <polygon points="158,102 192,62 296,62 268,102" fill="#215B58" stroke="#8BB3B0" stroke-opacity="0.45"/>
                    <circle cx="280" cy="28" r="12" fill="#FF740D" opacity="0.88"/>
                  </svg>
                </div>
                <span class="proj-badge tabular">32 kWp</span>
              </div>
              <div class="proj-meta">
                <span class="proj-type">Usina em Solo</span>
                <span class="proj-sub">Estrutura dedicada</span>
              </div>
            </article>

            <article class="proj-card">
              <div class="proj-img-wrap @if(! $proposalAssetExists('proj-8kwp.jpg')) asset-is-fallback @endif">
                @if($proposalAssetExists('proj-8kwp.jpg'))
                <img src="/proposal-assets/proj-8kwp.jpg" alt="Projeto 8 kWp" onerror="this.parentElement.classList.add('asset-is-fallback')" />
                @endif
                <div class="asset-fallback">
                  <svg viewBox="0 0 320 140" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
                    <rect width="320" height="140" fill="#0F3534"/>
                    <polygon points="30,112 160,46 290,112" fill="#1D504D" stroke="#FF740D" stroke-opacity="0.5"/>
                    <rect x="108" y="76" width="104" height="30" rx="2" fill="#0C2E2D" stroke="#A6CBC8" stroke-opacity="0.55"/>
                    <line x1="134" y1="76" x2="134" y2="106" stroke="#A6CBC8" stroke-opacity="0.45"/>
                    <line x1="160" y1="76" x2="160" y2="106" stroke="#A6CBC8" stroke-opacity="0.45"/>
                    <line x1="186" y1="76" x2="186" y2="106" stroke="#A6CBC8" stroke-opacity="0.45"/>
                  </svg>
                </div>
                <span class="proj-badge tabular">8 kWp</span>
              </div>
              <div class="proj-meta">
                <span class="proj-type">Sistema Residencial</span>
                <span class="proj-sub">Telhado cerâmico</span>
              </div>
            </article>

            <article class="proj-card">
              <div class="proj-img-wrap @if(! $proposalAssetExists('proj-4kwp.jpg')) asset-is-fallback @endif">
                @if($proposalAssetExists('proj-4kwp.jpg'))
                <img src="/proposal-assets/proj-4kwp.jpg" alt="Projeto 4 kWp" onerror="this.parentElement.classList.add('asset-is-fallback')" />
                @endif
                <div class="asset-fallback">
                  <svg viewBox="0 0 320 140" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
                    <rect width="320" height="140" fill="#143F3D"/>
                    <polygon points="20,96 290,64 300,124 20,124" fill="#1D5350"/>
                    <rect x="75" y="76" width="150" height="36" rx="2" fill="#0C2E2D" stroke="#A6CBC8" stroke-opacity="0.55"/>
                    <line x1="112" y1="76" x2="112" y2="112" stroke="#A6CBC8" stroke-opacity="0.4"/>
                    <line x1="150" y1="76" x2="150" y2="112" stroke="#A6CBC8" stroke-opacity="0.4"/>
                    <line x1="188" y1="76" x2="188" y2="112" stroke="#A6CBC8" stroke-opacity="0.4"/>
                  </svg>
                </div>
                <span class="proj-badge tabular">4 kWp</span>
              </div>
              <div class="proj-meta">
                <span class="proj-type">Sistema Residencial</span>
                <span class="proj-sub">Telhado fibrocimento</span>
              </div>
            </article>
          </div>
        </div>

        <div>
          <div class="sec-head">
            <div>
              <span class="sec-kicker">Tecnologia Limpa</span>
              <h2 class="sec-title">Funcionamento do Sistema Fotovoltaico</h2>
            </div>
            <div class="sec-line"></div>
          </div>

          <div class="how-box">
            <div class="diagram-frame @if(! $proposalAssetExists('diagrama-ongrid.jpg')) asset-is-fallback @endif">
              @if($proposalAssetExists('diagrama-ongrid.jpg'))
              <img src="/proposal-assets/diagrama-ongrid.jpg" alt="Diagrama de Funcionamento On-Grid" onerror="this.parentElement.classList.add('asset-is-fallback')" />
              @endif
              <div class="asset-fallback">
                <svg viewBox="0 0 340 160" width="100%" height="145" xmlns="http://www.w3.org/2000/svg">
                  <!-- Sol -->
                  <circle cx="44" cy="30" r="14" fill="#FF740D"/>
                  <g stroke="#FF740D" stroke-width="2" stroke-linecap="round">
                    <line x1="44" y1="8" x2="44" y2="12"/><line x1="44" y1="48" x2="44" y2="52"/>
                    <line x1="22" y1="30" x2="26" y2="30"/><line x1="62" y1="30" x2="66" y2="30"/>
                  </g>
                  <!-- 1. Módulos -->
                  <rect x="20" y="70" width="66" height="40" rx="5" fill="#0C2E2D"/>
                  <g stroke="#A6CBC8" stroke-width="1" opacity="0.6">
                    <line x1="42" y1="70" x2="42" y2="110"/><line x1="64" y1="70" x2="64" y2="110"/>
                    <line x1="20" y1="90" x2="86" y2="90"/>
                  </g>
                  <text x="53" y="126" font-family="Plus Jakarta Sans, sans-serif" font-size="8.5" font-weight="700" fill="#0C2E2D" text-anchor="middle">1. Módulos</text>
                  <!-- Seta CC -->
                  <line x1="88" y1="90" x2="114" y2="90" stroke="#FF740D" stroke-width="2.2"/>
                  <polygon points="114,86 122,90 114,94" fill="#FF740D"/>
                  <text x="103" y="83" font-family="Inter, sans-serif" font-size="7" font-weight="700" fill="#FF740D" text-anchor="middle">CC</text>
                  <!-- 2. Inversor -->
                  <rect x="124" y="72" width="54" height="36" rx="5" fill="#F4F6F5" stroke="#0C2E2D" stroke-width="1.8"/>
                  <text x="151" y="93" font-family="Plus Jakarta Sans, sans-serif" font-size="8" font-weight="800" fill="#0C2E2D" text-anchor="middle">CC → CA</text>
                  <text x="151" y="126" font-family="Plus Jakarta Sans, sans-serif" font-size="8.5" font-weight="700" fill="#0C2E2D" text-anchor="middle">2. Inversor</text>
                  <!-- Seta CA -->
                  <line x1="180" y1="90" x2="204" y2="90" stroke="#0C2E2D" stroke-width="2.2"/>
                  <polygon points="204,86 212,90 204,94" fill="#0C2E2D"/>
                  <text x="193" y="83" font-family="Inter, sans-serif" font-size="7" font-weight="700" fill="#0C2E2D" text-anchor="middle">CA</text>
                  <!-- 3. Imóvel / Quadro -->
                  <rect x="214" y="72" width="44" height="36" rx="5" fill="#FFF4EB" stroke="#FF740D" stroke-width="1.6"/>
                  <path d="M225 89L236 80L247 89V101H225V89Z" fill="none" stroke="#FF740D" stroke-width="1.8"/>
                  <text x="236" y="126" font-family="Plus Jakarta Sans, sans-serif" font-size="8.5" font-weight="700" fill="#0C2E2D" text-anchor="middle">3. Imóvel</text>
                  <!-- Seta Bidirecional -->
                  <line x1="260" y1="90" x2="282" y2="90" stroke="#4E81BD" stroke-width="2.2"/>
                  <polygon points="282,86 289,90 282,94" fill="#4E81BD"/>
                  <!-- 4. Rede -->
                  <rect x="291" y="72" width="38" height="36" rx="5" fill="#0C2E2D"/>
                  <path d="M310 78V102M303 84H317M305 92H315" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>
                  <text x="310" y="126" font-family="Plus Jakarta Sans, sans-serif" font-size="8.5" font-weight="700" fill="#0C2E2D" text-anchor="middle">4. Rede</text>
                </svg>
              </div>
            </div>

            <div class="how-text">
              <p>
                Energia fotovoltaica é a energia elétrica produzida a partir da luz solar. Quando a luz solar incide sobre uma célula fotovoltaica, os elétrons do material semicondutor são postos em movimento, gerando eletricidade de forma limpa e silenciosa.
              </p>

              <div class="step-list">
                <div class="step-item">
                  <span class="step-num">1</span>
                  <span><strong>Módulos Fotovoltaicos:</strong> captam a radiação solar e geram energia em corrente contínua (CC).</span>
                </div>
                <div class="step-item">
                  <span class="step-num">2</span>
                  <span><strong>Inversor On-Grid:</strong> converte a energia (CC → CA) sincronizada com a rede do imóvel.</span>
                </div>
                <div class="step-item">
                  <span class="step-num">3</span>
                  <span><strong>Quadro Elétrico:</strong> distribui a energia gerada para o consumo imediato dos equipamentos.</span>
                </div>
                <div class="step-item">
                  <span class="step-num">4</span>
                  <span><strong>Medidor Bidirecional:</strong> injeta excedentes na distribuidora e gera créditos de energia.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <footer class="page-footer">
        <span><span class="page-footer-dot"></span><strong>Solar Premium</strong> · Proposta Técnico-Comercial</span>
        <span>Cliente: <strong data-dynamic="clienteNome">{{ $proposalPayload['clienteNome'] }}</strong> · <span data-dynamic="cidade">{{ $proposalPayload['cidade'] }}</span> · <span data-dynamic="dataProposta">{{ $proposalPayload['dataProposta'] }}</span></span>
      </footer>
    </section>

    <!-- =====================================================
         PÁGINA 3: CARACTERÍSTICAS & EQUIPAMENTOS
    ====================================================== -->
    <section class="page">
      <header class="page-header">
        <div class="page-header-left">
          <svg width="112" height="38" viewBox="0 0 874.6 299.7" xmlns="http://www.w3.org/2000/svg" aria-label="Solar Premium"><use href="#solar-premium-brand-logo" /></svg>
          <span class="page-header-tag">Dimensionamento Técnico</span>
        </div>
        <div class="page-header-right tabular">Página <strong>03</strong> de 07</div>
      </header>

      <div class="page-inner">
        <div>
          <div class="sec-head">
            <div>
              <span class="sec-kicker">Engenharia Aplicada</span>
              <h2 class="sec-title">Características do Seu Sistema</h2>
            </div>
            <div class="sec-line"></div>
          </div>

          <p class="intro-note">
            O projeto proposto será implantado na cidade informada na proposta (<strong data-dynamic="cidade">{{ $proposalPayload['cidade'] }}</strong>). Baseados na radiação solar local, dimensionamos o sistema que melhor se adequa ao perfil de consumo e à área disponível:
          </p>

          <div class="kpi-grid-3">
            <div class="kpi-card accent">
              <div class="kpi-label">Potência da UFV</div>
              <div class="kpi-value tabular" data-dynamic="potenciaKwpTexto">{{ number_format((float) $proposalPayload['potenciaKwp'], 2, ',', '.') }} kWp</div>
              <div class="kpi-sub" data-dynamic="qtdModulosTexto">{{ $proposalPayload['qtdModulos'] }} módulos fotovoltaicos</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">Geração Média Estimada</div>
              <div class="kpi-value tabular" data-dynamic="geracaoMediaTexto">{{ number_format((float) $proposalPayload['geracaoMediaKwhMes'], 0, ',', '.') }} kWh/mês</div>
              <div class="kpi-sub" data-dynamic="variacaoMensalTexto">Variação estimada de ±10%</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">Área Ocupada Estimada</div>
              <div class="kpi-value tabular" data-dynamic="areaOcupadaTexto">{{ number_format((float) $proposalPayload['areaOcupadaM2'], 1, ',', '.') }} m²</div>
              <div class="kpi-sub">Superfície útil requerida</div>
            </div>
          </div>

          <div class="chart-card">
            <div class="chart-card-head">
              <span class="chart-title">Geração Mensal Estimada de Energia (kWh/mês)</span>
              <div class="chart-legend">
                <span><span class="legend-swatch" style="background:#0C2E2D;"></span>Acima/na média</span>
                <span><span class="legend-swatch" style="background:#4A6E6C;"></span>Abaixo da média</span>
                <span><span class="legend-swatch" style="background:#FF740D;height:2.5px;border-radius:0;"></span><span data-dynamic="geracaoMediaLegenda">Média ({{ number_format((float) $proposalPayload['geracaoMediaKwhMes'], 0, ',', '.') }} kWh)</span></span>
              </div>
            </div>

            <svg id="chart-geracao-mensal" data-dynamic="graficoGeracaoMensal" viewBox="0 0 660 154" width="100%" height="126" xmlns="http://www.w3.org/2000/svg"></svg>
          </div>
        </div>

        <div>
          <div class="sec-head" style="margin-bottom:2.5mm;">
            <div>
              <span class="sec-kicker">Escopo Técnico</span>
              <h2 class="sec-title">Serviços e Equipamentos</h2>
            </div>
            <div class="sec-line"></div>
          </div>

          <div class="alert-strip" style="margin-bottom:3mm;">
            <strong>Nota preliminar:</strong> Esta proposta inicial considera informações preliminares; as características técnicas poderão sofrer ajustes após visita técnica (medição da área disponível, orientação do telhado, sombreamento e adequação elétrica).
          </div>

          <table class="eq-table">
            <thead>
              <tr>
                <th style="width:55%;">Produto / Serviço</th>
                <th style="width:23%;">Ilustração</th>
                <th style="width:22%;">Quantidade</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <span class="eq-name">Módulo Fotovoltaico</span>
                  <span class="eq-desc" data-dynamic="descModulo">Captação solar de alta eficiência</span>
                </td>
                <td>
                  <div class="eq-thumb @if(! $proposalAssetExists('eq-modulo.png')) asset-is-fallback @endif">
                    @if($proposalAssetExists('eq-modulo.png'))
                    <img src="/proposal-assets/eq-modulo.png" alt="Módulo Fotovoltaico" onerror="this.parentElement.classList.add('asset-is-fallback')"/>
                    @endif
                    <div class="asset-fallback">
                      <svg width="34" height="24" viewBox="0 0 34 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <rect x="2" y="2" width="30" height="20" rx="2.5" fill="#0C2E2D"/>
                        <path d="M12 2V22M22 2V22M2 12H32" stroke="#A6CBC8" stroke-width="1.2"/>
                      </svg>
                    </div>
                  </div>
                </td>
                <td style="text-align:center;"><span class="qty-pill qty-num tabular" data-dynamic="qtdModulos">{{ $proposalPayload['qtdModulos'] }}</span></td>
              </tr>
              <tr>
                <td>
                  <span class="eq-name">Inversor</span>
                  <span class="eq-desc" data-dynamic="descInversor">Conversão CC/CA e sincronismo com a rede</span>
                </td>
                <td>
                  <div class="eq-thumb @if(! $proposalAssetExists('eq-inversor.png')) asset-is-fallback @endif">
                    @if($proposalAssetExists('eq-inversor.png'))
                    <img src="/proposal-assets/eq-inversor.png" alt="Inversor" onerror="this.parentElement.classList.add('asset-is-fallback')"/>
                    @endif
                    <div class="asset-fallback">
                      <svg width="28" height="24" viewBox="0 0 28 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <rect x="3" y="2" width="22" height="20" rx="3" fill="#F4F6F5" stroke="#0C2E2D" stroke-width="1.6"/>
                        <rect x="7" y="6" width="14" height="6" rx="1" fill="#0C2E2D"/>
                        <circle cx="14" cy="17" r="2" fill="#FF740D"/>
                      </svg>
                    </div>
                  </div>
                </td>
                <td style="text-align:center;"><span class="qty-pill qty-num tabular" data-dynamic="qtdInversores">{{ $proposalPayload['qtdInversores'] }}</span></td>
              </tr>
              <tr>
                <td>
                  <span class="eq-name">String Box</span>
                  <span class="eq-desc">Proteção contra surtos e seccionamento CC</span>
                </td>
                <td>
                  <div class="eq-thumb @if(! $proposalAssetExists('eq-stringbox.png')) asset-is-fallback @endif">
                    @if($proposalAssetExists('eq-stringbox.png'))
                    <img src="/proposal-assets/eq-stringbox.png" alt="String Box" onerror="this.parentElement.classList.add('asset-is-fallback')"/>
                    @endif
                    <div class="asset-fallback">
                      <svg width="28" height="24" viewBox="0 0 28 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <rect x="4" y="3" width="20" height="18" rx="2.5" fill="#FFF4EB" stroke="#FF740D" stroke-width="1.5"/>
                        <path d="M15 7L11 12H14L13 17L17 12H14L15 7Z" fill="#0C2E2D"/>
                      </svg>
                    </div>
                  </div>
                </td>
                <td style="text-align:center;"><span class="qty-pill qty-num tabular" data-dynamic="qtdStringBox">{{ $proposalPayload['qtdStringBox'] }}</span></td>
              </tr>
              <tr>
                <td>
                  <span class="eq-name">Trafo</span>
                  <span class="eq-desc">Transformador (quando aplicável à rede)</span>
                </td>
                <td>
                  <div class="eq-thumb @if(! $proposalAssetExists('eq-trafo.png')) asset-is-fallback @endif">
                    @if($proposalAssetExists('eq-trafo.png'))
                    <img src="/proposal-assets/eq-trafo.png" alt="Trafo" onerror="this.parentElement.classList.add('asset-is-fallback')"/>
                    @endif
                    <div class="asset-fallback">
                      <svg width="28" height="24" viewBox="0 0 28 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <rect x="5" y="6" width="18" height="14" rx="2" fill="#E9EEED" stroke="#44536A" stroke-width="1.5"/>
                        <path d="M10 3V6M14 3V6M18 3V6" stroke="#44536A" stroke-width="1.8" stroke-linecap="round"/>
                      </svg>
                    </div>
                  </div>
                </td>
                <td style="text-align:center;"><span class="qty-pill qty-na" data-dynamic="qtdTrafo">—</span></td>
              </tr>
              <tr>
                <td>
                  <span class="eq-name">Sistema de Monitoramento</span>
                  <span class="eq-desc">Acompanhamento de geração via aplicativo e web</span>
                </td>
                <td>
                  <div class="eq-thumb @if(! $proposalAssetExists('eq-monitoramento.png')) asset-is-fallback @endif">
                    @if($proposalAssetExists('eq-monitoramento.png'))
                    <img src="/proposal-assets/eq-monitoramento.png" alt="Monitoramento" onerror="this.parentElement.classList.add('asset-is-fallback')"/>
                    @endif
                    <div class="asset-fallback">
                      <svg width="26" height="24" viewBox="0 0 26 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <rect x="6" y="2" width="14" height="20" rx="2.5" fill="#0C2E2D"/>
                        <path d="M9 14L12 11L14 13L17 9" stroke="#FF740D" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
                      </svg>
                    </div>
                  </div>
                </td>
                <td style="text-align:center;"><span class="qty-pill qty-inc">INCLUSO</span></td>
              </tr>
              <tr>
                <td>
                  <span class="eq-name">Estruturas de Fixação e Materiais Elétricos</span>
                  <span class="eq-desc">Perfis em alumínio, cabos solares e conectores</span>
                </td>
                <td>
                  <div class="eq-thumb @if(! $proposalAssetExists('eq-estrutura.png')) asset-is-fallback @endif">
                    @if($proposalAssetExists('eq-estrutura.png'))
                    <img src="/proposal-assets/eq-estrutura.png" alt="Estruturas de Fixação" onerror="this.parentElement.classList.add('asset-is-fallback')"/>
                    @endif
                    <div class="asset-fallback">
                      <svg width="30" height="24" viewBox="0 0 30 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M3 18L15 6L27 18" stroke="#0C2E2D" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
                        <line x1="7" y1="18" x2="23" y2="18" stroke="#FF740D" stroke-width="2" stroke-linecap="round"/>
                      </svg>
                    </div>
                  </div>
                </td>
                <td style="text-align:center;"><span class="qty-pill qty-inc">INCLUSO</span></td>
              </tr>
              <tr>
                <td>
                  <span class="eq-name">Serviços de Instalação</span>
                  <span class="eq-desc">Montagem eletromecânica e comissionamento</span>
                </td>
                <td>
                  <div class="eq-thumb @if(! $proposalAssetExists('eq-instalacao.png')) asset-is-fallback @endif">
                    @if($proposalAssetExists('eq-instalacao.png'))
                    <img src="/proposal-assets/eq-instalacao.png" alt="Serviços de Instalação" onerror="this.parentElement.classList.add('asset-is-fallback')"/>
                    @endif
                    <div class="asset-fallback">
                      <svg width="26" height="24" viewBox="0 0 26 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M6 15C6 10.6 9.1 7 13 7C16.9 7 20 10.6 20 15H6Z" fill="#FF740D"/>
                        <rect x="4" y="15" width="18" height="3" rx="1.5" fill="#0C2E2D"/>
                      </svg>
                    </div>
                  </div>
                </td>
                <td style="text-align:center;"><span class="qty-pill qty-inc">INCLUSO</span></td>
              </tr>
              <tr>
                <td>
                  <span class="eq-name">Projeto de Engenharia e Conexão à Distribuidora</span>
                  <span class="eq-desc">ART, homologação e trâmite junto à concessionária</span>
                </td>
                <td>
                  <div class="eq-thumb @if(! $proposalAssetExists('eq-projeto.png')) asset-is-fallback @endif">
                    @if($proposalAssetExists('eq-projeto.png'))
                    <img src="/proposal-assets/eq-projeto.png" alt="Projeto de Engenharia" onerror="this.parentElement.classList.add('asset-is-fallback')"/>
                    @endif
                    <div class="asset-fallback">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <rect x="4" y="2" width="16" height="20" rx="2" fill="#F4F6F5" stroke="#0C2E2D" stroke-width="1.5"/>
                        <path d="M8 8H16M8 12H16M8 16H13" stroke="#FF740D" stroke-width="1.6" stroke-linecap="round"/>
                      </svg>
                    </div>
                  </div>
                </td>
                <td style="text-align:center;"><span class="qty-pill qty-inc">INCLUSO</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <footer class="page-footer">
        <span><span class="page-footer-dot"></span><strong>Solar Premium</strong> · Proposta Técnico-Comercial</span>
        <span>Cliente: <strong data-dynamic="clienteNome">{{ $proposalPayload['clienteNome'] }}</strong> · <span data-dynamic="cidade">{{ $proposalPayload['cidade'] }}</span> · <span data-dynamic="dataProposta">{{ $proposalPayload['dataProposta'] }}</span></span>
      </footer>
    </section>

    <!-- =====================================================
         PÁGINA 4: ANÁLISE DO INVESTIMENTO & PAYBACK
    ====================================================== -->
    <section class="page">
      <header class="page-header">
        <div class="page-header-left">
          <svg width="112" height="38" viewBox="0 0 874.6 299.7" xmlns="http://www.w3.org/2000/svg" aria-label="Solar Premium"><use href="#solar-premium-brand-logo" /></svg>
          <span class="page-header-tag">Viabilidade Financeira</span>
        </div>
        <div class="page-header-right tabular">Página <strong>04</strong> de 07</div>
      </header>

      <div class="page-inner">
        <div>
          <div class="sec-head">
            <div>
              <span class="sec-kicker">Retorno Financeiro</span>
              <h2 class="sec-title">Análise do Investimento</h2>
            </div>
            <div class="sec-line"></div>
          </div>

          <div class="kpi-grid-3">
            <div class="kpi-card accent">
              <div class="kpi-label">Valor do Investimento</div>
              <div class="kpi-value tabular" data-dynamic="valorInvestimento">R$ {{ number_format((float) $proposalPayload['valorInvestimento'], 2, ',', '.') }}</div>
              <div class="kpi-sub">Sistema chave na mão (turnkey)</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">Economia Mensal Estimada</div>
              <div class="kpi-value tabular" data-dynamic="economiaMensal">—</div>
              <div class="kpi-sub" data-dynamic="economiaBaseTexto">—</div>
            </div>
            <div class="kpi-card orange">
              <div class="kpi-label">Payback Simples</div>
              <div class="kpi-value tabular" data-dynamic="paybackMesesTexto">—</div>
              <div class="kpi-sub" data-dynamic="paybackAnosTexto">—</div>
            </div>
          </div>

          <div class="sim-grid" style="margin-bottom:3.5mm;">
            <div class="sim-card">
              <div class="sim-card-head">
                <h4>Simulação de Aplicação</h4>
                <span>Após período do Payback</span>
              </div>
              <div class="sim-rows">
                <div class="sim-row">
                  <span class="sim-row-label">Valor da Aplicação Mensal</span>
                  <span class="sim-row-val tabular" data-dynamic="economiaMensal">—</span>
                </div>
                <div class="sim-row">
                  <span class="sim-row-label">Prazo de Aplicação</span>
                  <span class="sim-row-val tabular" data-dynamic="simPosPrazo">—</span>
                </div>
                <div class="sim-row">
                  <span class="sim-row-label">Tipo de Aplicação</span>
                  <span class="sim-row-val" data-dynamic="simTipoAplicacao">{{ $proposalPayload['tipoAplicacao'] }}</span>
                </div>
                <div class="sim-row">
                  <span class="sim-row-label">Juros da Aplicação (a.m.)</span>
                  <span class="sim-row-val tabular" data-dynamic="simJurosAm">—</span>
                </div>
                <div class="sim-row">
                  <span class="sim-row-label"><strong>Total Acumulado no Período</strong></span>
                  <span class="sim-total-val tabular" data-dynamic="simPosTotal">—</span>
                </div>
              </div>
            </div>

            <div class="sim-card">
              <div class="sim-card-head" style="background:var(--brand-dark);">
                <h4>Simulação de Aplicação</h4>
                <span>Durante a Carência</span>
              </div>
              <div class="sim-rows">
                <div class="sim-row">
                  <span class="sim-row-label">Valor da Aplicação Mensal</span>
                  <span class="sim-row-val tabular" data-dynamic="economiaMensal">—</span>
                </div>
                <div class="sim-row">
                  <span class="sim-row-label">Prazo de Aplicação</span>
                  <span class="sim-row-val tabular" data-dynamic="simCarenciaPrazo">—</span>
                </div>
                <div class="sim-row">
                  <span class="sim-row-label">Tipo de Aplicação</span>
                  <span class="sim-row-val" data-dynamic="simTipoAplicacao">{{ $proposalPayload['tipoAplicacao'] }}</span>
                </div>
                <div class="sim-row">
                  <span class="sim-row-label">Juros da Aplicação (a.m.)</span>
                  <span class="sim-row-val tabular" data-dynamic="simJurosAm">—</span>
                </div>
                <div class="sim-row">
                  <span class="sim-row-label"><strong>Total Acumulado no Período</strong></span>
                  <span class="sim-total-val tabular" data-dynamic="simCarenciaTotal">—</span>
                </div>
              </div>
            </div>
          </div>

          <div class="alert-strip">
            <strong>Validade comercial:</strong> Estes valores são válidos por <strong data-dynamic="validadeTexto">{{ $proposalPayload['validadeDias'] }} dias</strong> contados a partir da data da proposta (<span data-dynamic="dataProposta">{{ $proposalPayload['dataProposta'] }}</span>) e podem ser revistos após visita técnica.
          </div>
        </div>

        <div class="chart-card" style="flex:1;display:flex;flex-direction:column;justify-content:space-between;">
          <div class="chart-card-head">
            <span class="chart-title">Gráfico de Payback &amp; Fluxo de Caixa Acumulado (20 Anos)</span>
            <div class="chart-legend">
              <span><span class="legend-swatch" style="background:#FF740D;"></span>Saldo em Amortização</span>
              <span><span class="legend-swatch" style="background:#5B9AD5;"></span>Retorno Acumulado (R$)</span>
            </div>
          </div>

          <svg id="chart-payback" data-dynamic="graficoPayback" viewBox="0 0 660 238" width="100%" height="225" xmlns="http://www.w3.org/2000/svg"></svg>

          <div class="payback-highlights">
            <div class="pb-stat">
              <div class="pb-stat-val tabular" data-dynamic="paybackMesesTexto">—</div>
              <div class="pb-stat-lbl">Ponto de equilíbrio (Payback)</div>
            </div>
            <div class="pb-stat">
              <div class="pb-stat-val tabular" data-dynamic="economiaBruta20Anos">—</div>
              <div class="pb-stat-lbl">Retorno líquido acumulado (20 anos)</div>
            </div>
            <div class="pb-stat">
              <div class="pb-stat-val tabular" data-dynamic="reajusteAnualTexto">—</div>
              <div class="pb-stat-lbl">Reajuste tarifário considerado</div>
            </div>
          </div>
        </div>
      </div>

      <footer class="page-footer">
        <span><span class="page-footer-dot"></span><strong>Solar Premium</strong> · Proposta Técnico-Comercial</span>
        <span>Cliente: <strong data-dynamic="clienteNome">{{ $proposalPayload['clienteNome'] }}</strong> · <span data-dynamic="cidade">{{ $proposalPayload['cidade'] }}</span> · <span data-dynamic="dataProposta">{{ $proposalPayload['dataProposta'] }}</span></span>
      </footer>
    </section>

    <!-- =====================================================
         PÁGINA 5: CUSTO ANUAL X INFLAÇÃO & BANCOS
    ====================================================== -->
    <section class="page">
      <header class="page-header">
        <div class="page-header-left">
          <svg width="112" height="38" viewBox="0 0 874.6 299.7" xmlns="http://www.w3.org/2000/svg" aria-label="Solar Premium"><use href="#solar-premium-brand-logo" /></svg>
          <span class="page-header-tag">Projeção Tarifária &amp; Crédito</span>
        </div>
        <div class="page-header-right tabular">Página <strong>05</strong> de 07</div>
      </header>

      <div class="page-inner">
        <div>
          <div class="sec-head" style="margin-bottom:2.5mm;">
            <div>
              <span class="sec-kicker">Impacto da Inflação Energética</span>
              <h2 class="sec-title">Custo Anual × Inflação (20 Anos)</h2>
            </div>
            <div class="sec-line"></div>
          </div>

          <table class="infl-table tabular">
            <thead>
              <tr>
                <th style="width:10%;">Ano</th>
                <th style="width:20%;">Custo do kWh (R$)*</th>
                <th style="width:22%;">Geração / Consumo (kWh)*</th>
                <th style="width:24%;">Custo Mensal (Sem Solar)*</th>
                <th style="width:24%;">Custo Anual (Sem Solar)*</th>
              </tr>
            </thead>
            <tbody id="tabela-inflacao-body" data-dynamic="tabelaInflacao20Anos"></tbody>
          </table>

          <p style="font-size:7.6pt;color:var(--ink-muted);margin-top:2.5mm;">
            <strong>*Memória de Cálculo:</strong> Análise de viabilidade considerando reajuste anual médio de <strong data-dynamic="reajusteAnualPctTexto">{{ $proposalPayload['reajusteAnualPct'] }}%</strong> nos custos com energia elétrica a partir do segundo ano após a instalação.
          </p>
        </div>

        <div>
          <div class="sec-head" style="margin-bottom:2.5mm;">
            <div>
              <span class="sec-kicker">Opções de Financiamento</span>
              <h2 class="sec-title">Entidades Financeiras</h2>
            </div>
            <div class="sec-line"></div>
          </div>

          <p class="intro-note" style="margin-bottom:3.5mm;">
            A forma de pagamento será acordada na assinatura da proposta comercial. Trabalhamos com as principais linhas de crédito para energia solar:
          </p>

          @php
            $banks = [
              ['img' => 'bank-bradesco.png', 'name' => 'Bradesco', 'sub' => 'CDC Energia Solar'],
              ['img' => 'bank-caixa.png', 'name' => 'CAIXA', 'sub' => 'Linha Sustentável'],
              ['img' => 'bank-sicoob.png', 'name' => 'SICOOB', 'sub' => 'Crédito Cooperativo'],
              ['img' => 'bank-santander.png', 'name' => 'Santander', 'sub' => 'Financiamento Solar'],
              ['img' => 'bank-bndes.png', 'name' => 'BNDES', 'sub' => 'Finem / Finame'],
              ['img' => 'bank-bnb.png', 'name' => 'Banco do Nordeste', 'sub' => 'FNE Sol'],
              ['img' => 'bank-bdmg.png', 'name' => 'BDMG', 'sub' => 'Desenvolvimento'],
              ['img' => 'bank-bb.png', 'name' => 'Banco do Brasil', 'sub' => 'BB Crédito Solar'],
            ];
          @endphp
          <div class="banks-grid">
            @foreach($banks as $bank)
              <div class="bank-card @if(! $proposalAssetExists($bank['img'])) asset-is-fallback @endif">
                @if($proposalAssetExists($bank['img']))
                <img src="/proposal-assets/{{ $bank['img'] }}" alt="{{ $bank['name'] }}" onerror="this.parentElement.classList.add('asset-is-fallback')"/>
                @endif
                <div class="asset-fallback">
                  <span class="brand-wordmark">{{ $bank['name'] }}<small>{{ $bank['sub'] }}</small></span>
                </div>
              </div>
            @endforeach
          </div>
        </div>
      </div>

      <footer class="page-footer">
        <span><span class="page-footer-dot"></span><strong>Solar Premium</strong> · Proposta Técnico-Comercial</span>
        <span>Cliente: <strong data-dynamic="clienteNome">{{ $proposalPayload['clienteNome'] }}</strong> · <span data-dynamic="cidade">{{ $proposalPayload['cidade'] }}</span> · <span data-dynamic="dataProposta">{{ $proposalPayload['dataProposta'] }}</span></span>
      </footer>
    </section>

    <!-- =====================================================
         PÁGINA 6: CRONOGRAMA, FORNECEDORES & GARANTIAS
    ====================================================== -->
    <section class="page">
      <header class="page-header">
        <div class="page-header-left">
          <svg width="112" height="38" viewBox="0 0 874.6 299.7" xmlns="http://www.w3.org/2000/svg" aria-label="Solar Premium"><use href="#solar-premium-brand-logo" /></svg>
          <span class="page-header-tag">Execução &amp; Qualidade</span>
        </div>
        <div class="page-header-right tabular">Página <strong>06</strong> de 07</div>
      </header>

      <div class="page-inner">
        <div>
          <div class="sec-head" style="margin-bottom:2.5mm;">
            <div>
              <span class="sec-kicker">Planejamento de Obra</span>
              <h2 class="sec-title">Cronograma de Entrega</h2>
            </div>
            <div class="sec-line"></div>
          </div>

          <div class="gantt-wrap">
            <table class="gantt-table tabular">
              <thead>
                <tr>
                  <th>Etapas / Dias Úteis</th>
                  <th>0–15</th>
                  <th>15–30</th>
                  <th>30–45</th>
                  <th>45–60</th>
                  <th>60–75</th>
                  <th>75–90</th>
                  <th>90–105</th>
                  <th>105–120</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Elaboração do Projeto</td>
                  <td class="gantt-bar-cell"><div class="gantt-fill"></div></td>
                  <td></td><td></td><td></td><td></td><td></td><td></td><td></td>
                </tr>
                <tr>
                  <td>Parecer de Acesso (Concessionária)</td>
                  <td></td>
                  <td colspan="7" class="gantt-bar-cell"><div class="gantt-fill slate"></div></td>
                </tr>
                <tr>
                  <td>Aquisição e Entrega dos Materiais</td>
                  <td></td><td></td>
                  <td colspan="3" class="gantt-bar-cell"><div class="gantt-fill"></div></td>
                  <td></td><td></td><td></td>
                </tr>
                <tr>
                  <td>Instalação do Sistema Fotovoltaico</td>
                  <td></td><td></td><td></td><td></td>
                  <td colspan="2" class="gantt-bar-cell"><div class="gantt-fill orange"></div></td>
                  <td></td><td></td>
                </tr>
                <tr>
                  <td>Vistoria e Troca do Medidor</td>
                  <td></td><td></td><td></td><td></td><td></td><td></td>
                  <td colspan="2" class="gantt-bar-cell"><div class="gantt-fill"></div></td>
                </tr>
              </tbody>
            </table>
          </div>

          <p style="font-size:8pt;color:var(--ink-muted);margin-top:2.5mm;">
            O prazo global de entrega do projeto está estimado em <strong>120 dias úteis</strong>, <em>podendo ocorrer em prazo inferior</em> conforme agilidade da concessionária local.
          </p>
        </div>

        <div>
          <div class="sec-head" style="margin-bottom:2.5mm;">
            <div>
              <span class="sec-kicker">Marcas Tier-1</span>
              <h2 class="sec-title">Fornecedores Homologados</h2>
            </div>
            <div class="sec-line"></div>
          </div>

          @php
            $moduleSuppliers = [
              ['img' => 'mod-trina.png', 'name' => 'Trina Solar'],
              ['img' => 'mod-canadian.png', 'name' => 'Canadian Solar'],
              ['img' => 'mod-byd.png', 'name' => 'BYD'],
              ['img' => 'mod-jinko.png', 'name' => 'Jinko Solar'],
              ['img' => 'mod-jasolar.png', 'name' => 'JA Solar'],
              ['img' => 'mod-longi.png', 'name' => 'LONGi Solar'],
            ];
            $inverterSuppliers = [
              ['img' => 'inv-solis.png', 'name' => 'Solis'],
              ['img' => 'inv-huawei.jpg', 'name' => 'Huawei'],
              ['img' => 'inv-goodwe.png', 'name' => 'GoodWe'],
              ['img' => 'inv-abb.png', 'name' => 'ABB'],
              ['img' => 'inv-sungrow.png', 'name' => 'Sungrow'],
              ['img' => 'inv-sma.png', 'name' => 'SMA'],
              ['img' => 'inv-fronius.png', 'name' => 'Fronius'],
              ['img' => 'inv-canadian.png', 'name' => 'Canadian'],
              ['img' => 'inv-growatt.png', 'name' => 'Growatt'],
            ];
          @endphp

          <div class="suppliers-group-label">Módulos Fotovoltaicos</div>
          <div class="logos-grid-6">
            @foreach($moduleSuppliers as $sup)
              <div class="logo-tile @if(! $proposalAssetExists($sup['img'])) asset-is-fallback @endif">
                @if($proposalAssetExists($sup['img']))
                <img src="/proposal-assets/{{ $sup['img'] }}" alt="{{ $sup['name'] }}" onerror="this.parentElement.classList.add('asset-is-fallback')"/>
                @endif
                <div class="asset-fallback">
                  <span class="brand-wordmark">{{ $sup['name'] }}</span>
                </div>
              </div>
            @endforeach
          </div>

          <div class="suppliers-group-label">Inversores de Frequência</div>
          <div class="logos-grid-inv">
            @foreach($inverterSuppliers as $sup)
              <div class="logo-tile @if(! $proposalAssetExists($sup['img'])) asset-is-fallback @endif">
                @if($proposalAssetExists($sup['img']))
                <img src="/proposal-assets/{{ $sup['img'] }}" alt="{{ $sup['name'] }}" onerror="this.parentElement.classList.add('asset-is-fallback')"/>
                @endif
                <div class="asset-fallback">
                  <span class="brand-wordmark">{{ $sup['name'] }}</span>
                </div>
              </div>
            @endforeach
          </div>
        </div>

        <div>
          <div class="sec-head" style="margin-bottom:2.5mm;">
            <div>
              <span class="sec-kicker">Segurança do Investimento</span>
              <h2 class="sec-title">Garantias</h2>
            </div>
            <div class="sec-line"></div>
          </div>

          <div class="warranty-grid">
            <div class="w-card accent">
              <div class="w-time tabular">25 anos</div>
              <div class="w-item">Módulos Fotovoltaicos</div>
              <div class="w-type">Perda de Eficiência</div>
            </div>
            <div class="w-card">
              <div class="w-time tabular">10 anos</div>
              <div class="w-item">Módulos Fotovoltaicos</div>
              <div class="w-type">Defeito de Fabricação</div>
            </div>
            <div class="w-card">
              <div class="w-time tabular">5 anos</div>
              <div class="w-item">Inversor de Frequência</div>
              <div class="w-type">Defeito de Fabricação</div>
            </div>
            <div class="w-card">
              <div class="w-time tabular">12 anos</div>
              <div class="w-item">Estrutura de Fixação</div>
              <div class="w-type">Integridade Estrutural</div>
            </div>
            <div class="w-card accent">
              <div class="w-time tabular">12 meses</div>
              <div class="w-item">Serviço de Instalação</div>
              <div class="w-type">Garantia de Execução</div>
            </div>
          </div>
        </div>
      </div>

      <footer class="page-footer">
        <span><span class="page-footer-dot"></span><strong>Solar Premium</strong> · Proposta Técnico-Comercial</span>
        <span>Cliente: <strong data-dynamic="clienteNome">{{ $proposalPayload['clienteNome'] }}</strong> · <span data-dynamic="cidade">{{ $proposalPayload['cidade'] }}</span> · <span data-dynamic="dataProposta">{{ $proposalPayload['dataProposta'] }}</span></span>
      </footer>
    </section>

    <!-- =====================================================
         PÁGINA 7: REGULAMENTAÇÕES, ESCOPO & ACEITE
    ====================================================== -->
    <section class="page">
      <header class="page-header">
        <div class="page-header-left">
          <svg width="112" height="38" viewBox="0 0 874.6 299.7" xmlns="http://www.w3.org/2000/svg" aria-label="Solar Premium"><use href="#solar-premium-brand-logo" /></svg>
          <span class="page-header-tag">Conformidade &amp; Fechamento</span>
        </div>
        <div class="page-header-right tabular">Página <strong>07</strong> de 07</div>
      </header>

      <div class="page-inner">
        <div>
          <div class="sec-head" style="margin-bottom:2.5mm;">
            <div>
              <span class="sec-kicker">Normas &amp; Marco Legal</span>
              <h2 class="sec-title">Regulamentações</h2>
            </div>
            <div class="sec-line"></div>
          </div>

          <div class="reg-grid">
            <div class="reg-card">
              <div class="reg-icon-box @if(! $proposalAssetExists('reg-aneel.png')) asset-is-fallback @endif">
                @if($proposalAssetExists('reg-aneel.png'))
                <img src="/proposal-assets/reg-aneel.png" alt="ANEEL" onerror="this.parentElement.classList.add('asset-is-fallback')"/>
                @endif
                <div class="asset-fallback">
                  <span style="font-family:'Plus Jakarta Sans',sans-serif;font-weight:800;font-size:8pt;color:#0C2E2D;letter-spacing:-0.02em;">ANEEL</span>
                </div>
              </div>
              <div>
                <div class="reg-title">ANEEL — Lei 14.300/2022 &amp; REN 1.000/2021</div>
                <div class="reg-desc">
                  Marco Legal da Micro e Minigeração Distribuída (atualização da REN nº 482/2012): assegura ao consumidor o direito de gerar sua própria energia elétrica a partir de fontes renováveis e compensar créditos na rede.
                </div>
              </div>
            </div>

            <div class="reg-card">
              <div class="reg-icon-box">
                <svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">
                  <rect x="10" y="10" width="40" height="40" rx="5" transform="rotate(45 30 30)" fill="#FFE600" stroke="#111" stroke-width="2.5"/>
                  <text x="30" y="28" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="800" fill="#111" text-anchor="middle">NR</text>
                  <text x="30" y="42" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="800" fill="#D91E18" text-anchor="middle">35</text>
                </svg>
              </div>
              <div>
                <div class="reg-title">NR 35 — Trabalho em Altura</div>
                <div class="reg-desc">
                  Estabelece os requisitos mínimos de proteção para o trabalho em altura, envolvendo planejamento, organização e execução segura da instalação.
                </div>
              </div>
            </div>

            <div class="reg-card">
              <div class="reg-icon-box">
                <svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">
                  <rect x="10" y="10" width="40" height="40" rx="5" transform="rotate(45 30 30)" fill="#FFE600" stroke="#111" stroke-width="2.5"/>
                  <text x="30" y="28" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="800" fill="#111" text-anchor="middle">NR</text>
                  <text x="30" y="42" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="800" fill="#D91E18" text-anchor="middle">10</text>
                </svg>
              </div>
              <div>
                <div class="reg-title">NR 10 — Segurança em Eletricidade</div>
                <div class="reg-desc">
                  Diretrizes obrigatórias de segurança em instalações e serviços em eletricidade para proteção de pessoas e patrimônio.
                </div>
              </div>
            </div>

            <div class="reg-card">
              <div class="reg-icon-box @if(! $proposalAssetExists('reg-inmetro.png')) asset-is-fallback @endif">
                @if($proposalAssetExists('reg-inmetro.png'))
                <img src="/proposal-assets/reg-inmetro.png" alt="INMETRO" onerror="this.parentElement.classList.add('asset-is-fallback')"/>
                @endif
                <div class="asset-fallback">
                  <span style="font-family:'Plus Jakarta Sans',sans-serif;font-weight:800;font-size:6.8pt;color:#0C2E2D;">INMETRO</span>
                </div>
              </div>
              <div>
                <div class="reg-title">INMETRO — Avaliação da Conformidade</div>
                <div class="reg-desc">
                  Execução das políticas brasileiras de Metrologia e Avaliação da Conformidade, garantindo equipamentos certificados.
                </div>
              </div>
            </div>
          </div>
        </div>

        <div>
          <div class="sec-head" style="margin-bottom:2.5mm;">
            <div>
              <span class="sec-kicker">Condições Gerais</span>
              <h2 class="sec-title">Observações de Escopo</h2>
            </div>
            <div class="sec-line"></div>
          </div>

          <div class="scope-grid">
            <div class="scope-box included">
              <h4>Itens Inclusos na Proposta</h4>
              <ul class="scope-list">
                <li>Elaboração de todo o projeto de engenharia elétrica;</li>
                <li>Instalação da planta e conexão à rede;</li>
                <li>Autorização e atendimento às exigências da concessionária local para conexão à rede;</li>
                <li>Comissionamento do sistema fotovoltaico;</li>
                <li>Atendimento emergencial para falhas e reparos por defeitos de fabricação e/ou provindos da instalação;</li>
                <li>Cabeamento elétrico incluso equivalente a até <strong>30 metros</strong> de distância entre os módulos fotovoltaicos e o inversor de frequência;</li>
                <li>Frete dos equipamentos até o local da obra.</li>
              </ul>
            </div>

            <div class="scope-box excluded">
              <h4>Não Está Incluso no Valor</h4>
              <ul class="scope-list">
                <li>Obras civis para adaptação do telhado e/ou rede elétrica;</li>
                <li>Reforços e adaptações na rede elétrica interna (imóvel) e/ou externa (concessionária);</li>
                <li>Adequação do sistema de medição de faturamento (medidor bidirecional), caso necessário;</li>
                <li>Seguro dos equipamentos após a instalação.</li>
              </ul>
            </div>
          </div>
        </div>

        <div class="sign-card">
          <div class="sign-top">
            <div>
              <div class="sign-top-title">Formalização da Proposta</div>
              <div class="sign-top-sub" data-dynamic="formalizacaoSubtitulo">—</div>
            </div>
            <div style="text-align:right;">
              <div class="sign-total-label">Investimento Total</div>
              <div class="sign-total-val tabular" data-dynamic="valorInvestimento">—</div>
            </div>
          </div>

          <div class="sign-grid">
            <div class="sign-line">
              <div class="sign-name">SOLAR PREMIUM</div>
              <div class="sign-role">Proponente · Engenharia &amp; Comercial</div>
            </div>
            <div class="sign-line">
              <div class="sign-name" data-dynamic="clienteNomeUpper">{{ mb_strtoupper($proposalPayload['clienteNome']) }}</div>
              <div class="sign-role" data-dynamic="aceiteDataTexto">Aceite do Cliente · Data: ____ / ____ / {{ now()->format('Y') }}</div>
            </div>
          </div>
        </div>
      </div>

      <footer class="page-footer">
        <span><span class="page-footer-dot"></span><strong>Solar Premium</strong> · Proposta Técnico-Comercial</span>
        <span>Cliente: <strong data-dynamic="clienteNome">{{ $proposalPayload['clienteNome'] }}</strong> · <span data-dynamic="cidade">{{ $proposalPayload['cidade'] }}</span> · <span data-dynamic="dataProposta">{{ $proposalPayload['dataProposta'] }}</span></span>
      </footer>
    </section>

  </main>

  <script>
    window.PROPOSTA_DATA = @json($proposalPayload);

    (function () {
      const MESES = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];
      const MESES_EXTENSO = [
        'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
        'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'
      ];
      const SVG_NS = 'http://www.w3.org/2000/svg';

      const fmtInt = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });
      const fmtDec1 = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
      const fmtDec2 = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      const fmtBrl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

      function svgEl(tag, attrs = {}, textContent = null) {
        const el = document.createElementNS(SVG_NS, tag);
        for (const [k, v] of Object.entries(attrs)) {
          el.setAttribute(k, String(v));
        }
        if (textContent !== null) el.textContent = textContent;
        return el;
      }

      function setField(key, value) {
        document.querySelectorAll(`[data-dynamic="${key}"]`).forEach((el) => {
          el.textContent = value;
        });
      }

      function parseDataBr(dataStr) {
        const parts = String(dataStr || '').split('/');
        if (parts.length !== 3) {
          const now = new Date();
          return {
            dia: String(now.getDate()),
            mesNome: MESES_EXTENSO[now.getMonth()],
            ano: String(now.getFullYear())
          };
        }
        const dia = String(parseInt(parts[0], 10) || parts[0]);
        const mesIdx = Math.max(0, Math.min(11, (parseInt(parts[1], 10) || 1) - 1));
        const ano = parts[2];
        return { dia, mesNome: MESES_EXTENSO[mesIdx], ano };
      }

      function formatPaybackExtenso(totalMeses) {
        const anos = Math.floor(totalMeses / 12);
        const meses = totalMeses % 12;
        const partes = [];
        if (anos > 0) partes.push(`${anos} ${anos === 1 ? 'ano' : 'anos'}`);
        if (meses > 0) partes.push(`${meses} ${meses === 1 ? 'mês' : 'meses'}`);
        return `Aprox. ${partes.join(' e ') || '0 meses'}`;
      }

      function calcValorFuturoAnuidade(pmt, taxaMensal, meses) {
        if (meses <= 0) return 0;
        if (taxaMensal <= 0) return pmt * meses;
        return pmt * (((Math.pow(1 + taxaMensal, meses) - 1) / taxaMensal) * (1 + taxaMensal));
      }

      function calcFocusedScale(values, media) {
        const all = values.concat([media]);
        const minVal = Math.min(...all);
        const maxVal = Math.max(...all);
        const span = Math.max(maxVal - minVal, media * 0.12, 10);
        const rawMin = Math.max(0, minVal - span * 0.65);
        const rawMax = maxVal + span * 0.25;
        const roughStep = Math.max((rawMax - rawMin) / 6, 1);

        const mag = Math.pow(10, Math.floor(Math.log10(roughStep)));
        const norm = roughStep / mag;
        let mult = 1;
        if (norm > 5) mult = 10;
        else if (norm > 2.5) mult = 5;
        else if (norm > 2) mult = 2.5;
        else if (norm > 1) mult = 2;

        const step = mult * mag;
        const yMin = Math.max(0, Math.floor(rawMin / step) * step);
        const yMax = Math.ceil(rawMax / step) * step;
        const ticks = [];
        for (let v = yMin; v <= yMax + step * 0.001; v += step) {
          ticks.push(Math.round(v));
        }
        return { yMin: ticks[0], yMax: ticks[ticks.length - 1], ticks };
      }

      function renderGeracaoMensalChart(mensal, media) {
        const svg = document.getElementById('chart-geracao-mensal');
        if (!svg) return;
        svg.innerHTML = '';

        const plotLeft = 46;
        const plotRight = 646;
        const plotTop = 18;
        const plotBottom = 128;
        const plotHeight = plotBottom - plotTop;

        const { yMin, yMax, ticks } = calcFocusedScale(mensal, media);
        const range = Math.max(yMax - yMin, 1);
        const toY = (val) => plotBottom - ((val - yMin) / range) * plotHeight;

        const gridGroup = svgEl('g', { stroke: '#E3E8E6', 'stroke-width': '1', 'stroke-dasharray': '3,3' });
        const yLabels = svgEl('g', {
          'font-family': 'Inter, sans-serif',
          'font-size': '8.2',
          fill: '#647472',
          'text-anchor': 'end'
        });

        ticks.forEach((tickVal, idx) => {
          const y = toY(tickVal);
          if (idx > 0) {
            gridGroup.appendChild(svgEl('line', { x1: plotLeft, y1: y.toFixed(1), x2: plotRight, y2: y.toFixed(1) }));
          }
          yLabels.appendChild(svgEl('text', { x: plotLeft - 6, y: (y + 3).toFixed(1) }, fmtInt.format(tickVal)));
        });
        svg.appendChild(gridGroup);
        svg.appendChild(yLabels);

        svg.appendChild(svgEl('line', {
          x1: plotLeft, y1: plotBottom, x2: plotRight, y2: plotBottom,
          stroke: '#9AA8A6', 'stroke-width': '1.2'
        }));
        if (yMin > 0) {
          svg.appendChild(svgEl('text', {
            x: plotLeft, y: '10',
            'font-family': 'Inter, sans-serif', 'font-size': '6.8',
            fill: '#7E8B89', 'text-anchor': 'start'
          }, `Escala focada (${fmtInt.format(yMin)}–${fmtInt.format(yMax)} kWh)`));
        }

        const slotWidth = (plotRight - plotLeft) / 12;
        const barWidth = 28;
        const barsGroup = svgEl('g');
        const valLabels = svgEl('g', {
          'font-family': 'Plus Jakarta Sans, sans-serif',
          'font-size': '7.4',
          'font-weight': '700',
          'text-anchor': 'middle',
          style: 'paint-order: stroke; stroke: #FFFFFF; stroke-width: 3px; stroke-linejoin: round;'
        });
        const xLabels = svgEl('g', {
          'font-family': 'Plus Jakarta Sans, sans-serif',
          'font-size': '8.5',
          'font-weight': '700',
          fill: '#44536A',
          'text-anchor': 'middle'
        });

        mensal.forEach((val, idx) => {
          const cx = plotLeft + slotWidth * (idx + 0.5);
          const x = cx - barWidth / 2;
          const y = Math.min(plotBottom - 2, toY(val));
          const h = Math.max(2, plotBottom - y);
          const isAboveOrEq = val >= media;

          barsGroup.appendChild(svgEl('rect', {
            x: x.toFixed(1),
            y: y.toFixed(1),
            width: barWidth,
            height: h.toFixed(1),
            rx: '3',
            fill: isAboveOrEq ? '#0C2E2D' : '#4A6E6C'
          }));

          valLabels.appendChild(svgEl('text', {
            x: cx.toFixed(1),
            y: Math.max(10, y - 4).toFixed(1),
            fill: isAboveOrEq ? '#0C2E2D' : '#52615F'
          }, fmtInt.format(val)));

          xLabels.appendChild(svgEl('text', {
            x: cx.toFixed(1),
            y: '144'
          }, MESES[idx]));
        });

        svg.appendChild(barsGroup);

        const yMedia = toY(media);
        svg.appendChild(svgEl('line', {
          x1: plotLeft, y1: yMedia.toFixed(1), x2: plotRight, y2: yMedia.toFixed(1),
          stroke: '#FF740D', 'stroke-width': '1.9', 'stroke-dasharray': '5,3'
        }));

        svg.appendChild(valLabels);
        svg.appendChild(xLabels);
      }

      function calcPaybackScale(cashflows) {
        const minVal = Math.min(0, ...cashflows);
        const maxVal = Math.max(0, ...cashflows);
        const roughStep = Math.max((maxVal - minVal) / 6, 1000);
        const mag = Math.pow(10, Math.floor(Math.log10(roughStep)));
        const norm = roughStep / mag;
        let mult = 1;
        if (norm > 5) mult = 10;
        else if (norm > 2.5) mult = 5;
        else if (norm > 2) mult = 2.5;
        else if (norm > 1) mult = 2;

        const step = mult * mag;
        const yMin = Math.floor(minVal / step) * step;
        const yMax = Math.ceil(maxVal / step) * step;
        const ticks = [];
        for (let v = yMin; v <= yMax + step * 0.001; v += step) {
          ticks.push(Math.round(v));
        }
        return { yMin: ticks[0], yMax: ticks[ticks.length - 1], ticks };
      }

      function renderPaybackChart(cashflows, paybackMeses) {
        const svg = document.getElementById('chart-payback');
        if (!svg) return;
        svg.innerHTML = '';

        const plotLeft = 78;
        const plotRight = 646;
        const plotTop = 20;
        const plotBottom = 212;
        const plotHeight = plotBottom - plotTop;

        const { yMin, yMax, ticks } = calcPaybackScale(cashflows);
        const range = Math.max(yMax - yMin, 1);
        const toY = (val) => plotBottom - ((val - yMin) / range) * plotHeight;
        const yZero = toY(0);

        const gridGroup = svgEl('g', { stroke: '#E3E8E6', 'stroke-width': '1', 'stroke-dasharray': '3,3' });
        const yLabels = svgEl('g', {
          'font-family': 'Inter, sans-serif',
          'font-size': '8',
          fill: '#52615F',
          'text-anchor': 'end'
        });

        ticks.forEach((tickVal) => {
          const y = toY(tickVal);
          if (tickVal !== 0) {
            gridGroup.appendChild(svgEl('line', { x1: plotLeft, y1: y.toFixed(1), x2: plotRight, y2: y.toFixed(1) }));
          }
          const lbl = tickVal < 0
            ? `-${fmtBrl.format(Math.abs(tickVal))}`
            : fmtBrl.format(tickVal);
          yLabels.appendChild(svgEl('text', {
            x: plotLeft - 6,
            y: (y + 3).toFixed(1),
            ...(tickVal === 0 ? { 'font-weight': '700', fill: '#0C2E2D' } : {})
          }, lbl));
        });

        svg.appendChild(gridGroup);
        svg.appendChild(svgEl('line', {
          x1: plotLeft, y1: yZero.toFixed(1), x2: plotRight, y2: yZero.toFixed(1),
          stroke: '#0C2E2D', 'stroke-width': '1.4'
        }));
        svg.appendChild(yLabels);

        const slotWidth = (plotRight - plotLeft) / 21;
        const barWidth = 11;
        const barsGroup = svgEl('g');
        const xLabels = svgEl('g', {
          'font-family': 'Inter, sans-serif',
          'font-size': '7.5',
          'font-weight': '600',
          fill: '#44536A',
          'text-anchor': 'middle'
        });

        cashflows.forEach((val, yearIdx) => {
          const cx = plotLeft + slotWidth * (yearIdx + 0.5);
          const x = cx - barWidth / 2;
          const yVal = toY(val);
          const topY = val >= 0 ? yVal : yZero;
          const h = Math.max(1.5, Math.abs(yVal - yZero));
          const fill = val < 0 ? '#FF740D' : (yearIdx === 20 ? '#0C2E2D' : '#5B9AD5');

          barsGroup.appendChild(svgEl('rect', {
            x: x.toFixed(1),
            y: topY.toFixed(1),
            width: barWidth,
            height: h.toFixed(1),
            rx: '2',
            fill
          }));

          if (yearIdx % 2 === 0) {
            xLabels.appendChild(svgEl('text', {
              x: cx.toFixed(1),
              y: '228'
            }, yearIdx === 0 ? '0' : `Ano ${yearIdx}`));
          }
        });

        svg.appendChild(barsGroup);
        svg.appendChild(xLabels);

        const paybackAnos = Math.min(20, Math.max(0, paybackMeses / 12));
        const px = plotLeft + slotWidth * (paybackAnos + 0.5);
        const badgeW = 98;
        const badgeX = Math.min(plotRight - badgeW, Math.max(plotLeft + 2, px - badgeW / 2));
        const badgeY = Math.max(plotTop + 2, yZero - 60);

        svg.appendChild(svgEl('line', {
          x1: px.toFixed(1), y1: (badgeY + 19).toFixed(1),
          x2: px.toFixed(1), y2: (yZero + 4).toFixed(1),
          stroke: '#FF740D', 'stroke-width': '1.5', 'stroke-dasharray': '3,2'
        }));
        svg.appendChild(svgEl('rect', {
          x: badgeX.toFixed(1), y: badgeY.toFixed(1),
          width: badgeW, height: '19', rx: '4', fill: '#0C2E2D'
        }));
        svg.appendChild(svgEl('text', {
          x: (badgeX + badgeW / 2).toFixed(1),
          y: (badgeY + 12.5).toFixed(1),
          'font-family': 'Plus Jakarta Sans, sans-serif',
          'font-size': '8', 'font-weight': '700',
          fill: '#FFFFFF', 'text-anchor': 'middle'
        }, `Payback: ${paybackMeses} meses`));
      }

      window.renderProposta = function renderProposta(overrideData) {
        const d = Object.assign({}, window.PROPOSTA_DATA, overrideData || {});
        window.PROPOSTA_DATA = d;

        const clienteNome = String(d.clienteNome || 'Cliente').trim();
        const clienteUpper = clienteNome.toUpperCase();
        const cidade = String(d.cidade || '').trim();
        const dataProposta = String(d.dataProposta || '').trim();
        const codigoProposta = String(d.codigoProposta || '').trim();
        const { dia, mesNome, ano } = parseDataBr(dataProposta);
        const validadeDias = Number(d.validadeDias) || 3;
        const validadeTexto = `${validadeDias} ${validadeDias === 1 ? 'dia' : 'dias'}`;

        const potenciaKwp = Number(d.potenciaKwp) || 0;
        const qtdModulos = Number(d.qtdModulos) || 0;
        const qtdInversores = Number(d.qtdInversores) || 0;
        const qtdStringBox = Number(d.qtdStringBox) || 0;
        const areaOcupadaM2 = d.areaOcupadaM2 != null
          ? Number(d.areaOcupadaM2)
          : qtdModulos * (Number(d.areaPorModuloM2) || 2.8);

        let mensal;
        if (Array.isArray(d.geracaoMensalKwh) && d.geracaoMensalKwh.length === 12) {
          mensal = d.geracaoMensalKwh.map((v) => Math.max(0, Math.round(Number(v) || 0)));
        } else {
          const mediaBase = Number(d.geracaoMediaKwhMes) || 0;
          const fatores = Array.isArray(d.fatoresSazonais) && d.fatoresSazonais.length === 12
            ? d.fatoresSazonais
            : [1.06, 1.04, 0.99, 1.01, 0.98, 0.96, 1.00, 1.05, 1.01, 1.03, 0.96, 0.91];
          mensal = fatores.map((f) => Math.max(0, Math.round(mediaBase * f)));
        }
        const geracaoMedia = Number(d.geracaoMediaKwhMes)
          || Math.round(mensal.reduce((acc, v) => acc + v, 0) / 12);

        const minMes = Math.min(...mensal);
        const maxMes = Math.max(...mensal);
        const variacaoMaxPct = geracaoMedia > 0
          ? Math.max(1, Math.round(Math.max(maxMes - geracaoMedia, geracaoMedia - minMes) / geracaoMedia * 100))
          : 10;

        const valorInvestimento = Number(d.valorInvestimento) || 0;
        const tarifaKwh = Number(d.tarifaKwh) || 0;
        const reajusteAnualPct = Number(d.reajusteAnualPct) || 0;
        const reajusteDec = reajusteAnualPct / 100;

        const economiaMensal = geracaoMedia * tarifaKwh;
        const paybackMeses = economiaMensal > 0 ? Math.ceil(valorInvestimento / economiaMensal) : 0;

        const horizonteMeses = Number(d.horizonteMesesAplicacao) || 300;
        const prazoPosMeses = Math.max(0, horizonteMeses - paybackMeses);
        const carenciaMeses = Number(d.carenciaMeses) || 9;
        const jurosPct = Number(d.jurosAplicacaoAmPct) || 0;
        const jurosDec = jurosPct / 100;

        const simPosTotal = calcValorFuturoAnuidade(economiaMensal, jurosDec, prazoPosMeses);
        const simCarenciaTotal = calcValorFuturoAnuidade(economiaMensal, jurosDec, carenciaMeses);

        const cashflows = [-valorInvestimento];
        let acumulado = -valorInvestimento;
        let economiaBruta20Anos = 0;
        const tbody = document.getElementById('tabela-inflacao-body');
        if (tbody) tbody.innerHTML = '';

        for (let anoIdx = 1; anoIdx <= 20; anoIdx++) {
          const custoKwhAno = tarifaKwh * Math.pow(1 + reajusteDec, anoIdx - 1);
          const custoMensalAno = custoKwhAno * geracaoMedia;
          const custoAnualAno = custoMensalAno * 12;
          economiaBruta20Anos += custoAnualAno;
          acumulado += custoAnualAno;
          cashflows.push(acumulado);

          if (tbody) {
            const tr = document.createElement('tr');
            if (anoIdx === 20) tr.className = 'highlight-row';
            tr.innerHTML = `
              <td>${anoIdx}</td>
              <td>${fmtBrl.format(custoKwhAno)}</td>
              <td>${fmtInt.format(geracaoMedia)}</td>
              <td>${fmtBrl.format(custoMensalAno)}</td>
              <td>${fmtBrl.format(custoAnualAno)}</td>
            `;
            tbody.appendChild(tr);
          }
        }

        document.title = `Proposta Técnico-Comercial — Solar Premium | ${clienteNome} (${fmtDec2.format(potenciaKwp)} kWp)`;
        setField('resumoToolbar', `Cliente: ${clienteNome} · ${cidade} · ${fmtDec2.format(potenciaKwp)} kWp`);
        setField('codigoProposta', codigoProposta);

        setField('clienteNome', clienteNome);
        setField('clienteNomeUpper', clienteUpper);
        setField('cidade', cidade);
        setField('dataProposta', dataProposta);
        setField('validadeTexto', validadeTexto);
        setField('formalizacaoSubtitulo', `${cidade} · ${dia} de ${mesNome} de ${ano} · Validade: ${validadeTexto}`);
        setField('aceiteDataTexto', `Aceite do Cliente · Data: ____ / ____ / ${ano}`);

        setField('potenciaKwpTexto', `${fmtDec2.format(potenciaKwp)} kWp`);
        setField('qtdModulosTexto', `${fmtInt.format(qtdModulos)} ${qtdModulos === 1 ? 'módulo fotovoltaico' : 'módulos fotovoltaicos'}${d.potenciaModuloW ? ` (${d.potenciaModuloW}W)` : ''}`);
        setField('geracaoMediaTexto', `${fmtInt.format(geracaoMedia)} kWh/mês`);
        setField('geracaoMediaLegenda', `Média (${fmtInt.format(geracaoMedia)} kWh)`);
        setField('variacaoMensalTexto', `Variação sazonal de ±${variacaoMaxPct}%`);
        setField('areaOcupadaTexto', `${fmtDec1.format(areaOcupadaM2)} m²`);

        setField('descModulo', d.marcaModulo ? `${d.marcaModulo} · Captação solar de alta eficiência` : 'Captação solar de alta eficiência');
        setField('descInversor', d.marcaInversor ? `${d.marcaInversor}${d.modeloInversor ? ' ' + d.modeloInversor : ''} · Conversão CC/CA e sincronismo com a rede` : 'Conversão CC/CA e sincronismo com a rede');

        setField('qtdModulos', fmtInt.format(qtdModulos));
        setField('qtdInversores', fmtInt.format(qtdInversores));
        setField('qtdStringBox', fmtInt.format(qtdStringBox));

        const trafoEl = document.querySelector('[data-dynamic="qtdTrafo"]');
        if (trafoEl) {
          const temTrafo = Number(d.qtdTrafo) > 0;
          trafoEl.textContent = temTrafo ? fmtInt.format(Number(d.qtdTrafo)) : '—';
          trafoEl.classList.toggle('qty-num', temTrafo);
          trafoEl.classList.toggle('qty-na', !temTrafo);
        }

        setField('valorInvestimento', fmtBrl.format(valorInvestimento));
        setField('economiaMensal', fmtBrl.format(economiaMensal));
        setField('economiaBaseTexto', `Base: ${fmtInt.format(geracaoMedia)} kWh × ${fmtBrl.format(tarifaKwh)}/kWh`);
        setField('paybackMesesTexto', `${paybackMeses} ${paybackMeses === 1 ? 'mês' : 'meses'}`);
        setField('paybackAnosTexto', formatPaybackExtenso(paybackMeses));

        setField('simPosPrazo', `${prazoPosMeses} meses`);
        setField('simCarenciaPrazo', `${carenciaMeses} meses`);
        setField('simTipoAplicacao', d.tipoAplicacao || 'Poupança');
        setField('simJurosAm', `${fmtDec2.format(jurosPct)}%`);
        setField('simPosTotal', fmtBrl.format(simPosTotal));
        setField('simCarenciaTotal', fmtBrl.format(simCarenciaTotal));

        const net20AnosMil = Math.round((economiaBruta20Anos - valorInvestimento) / 1000);
        setField('economiaBruta20Anos', `~R$ ${fmtInt.format(net20AnosMil)} mil`);
        setField('reajusteAnualTexto', `${reajusteAnualPct}% a.a.`);
        setField('reajusteAnualPctTexto', `${reajusteAnualPct}%`);

        renderGeracaoMensalChart(mensal, geracaoMedia);
        renderPaybackChart(cashflows, paybackMeses);
      };

      window.toggleDynamicHighlights = function toggleDynamicHighlights() {
        const active = document.body.classList.toggle('show-dynamic-hints');
        const btn = document.getElementById('btn-toggle-dynamic');
        if (btn) btn.classList.toggle('active', active);
      };

      window.renderProposta();

      @if($autoPrint)
      window.addEventListener('load', () => {
        setTimeout(() => window.print(), 350);
      });
      @endif
    })();
  </script>
</body>
</html>
