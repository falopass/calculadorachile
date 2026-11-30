import type { IndicatorsWidgetViewModel, WidgetIndicator } from '@/lib/widget/indicators';

const embedStyles = `
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  html, body { margin: 0; min-width: 0; background: #ffffff; }
  body {
    color: #1a1a1a;
    font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    font-size: 12px;
    -webkit-font-smoothing: antialiased;
  }
  main { width: 100%; max-width: 680px; margin: 0 auto; padding: 8px; }
  h1 { margin: 0 0 6px; font-size: 14px; line-height: 1.25; }
  ul { display: grid; grid-template-columns: minmax(0, 1fr); gap: 6px; margin: 0; padding: 0; list-style: none; }
  li {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    column-gap: 6px;
    align-content: start;
    min-width: 0;
    padding: 7px 8px;
    border: 1px solid #d4cfc0;
    border-radius: 8px;
    background: #ffffff;
  }
  h2 { min-width: 0; margin: 0; font-size: 11px; line-height: 1.3; overflow-wrap: anywhere; }
  .amount { min-width: 0; font-size: 17px; font-weight: 700; line-height: 1.25; font-variant-numeric: tabular-nums; white-space: nowrap; }
  .detail { grid-column: 1 / -1; margin: 3px 0 0; color: #4a4a48; font-size: 10px; line-height: 1.25; overflow-wrap: anywhere; }
  .unavailable { min-width: 0; max-width: 150px; color: #7a1e1e; font-size: 11px; font-weight: 600; line-height: 1.25; text-align: right; overflow-wrap: anywhere; }
  .warning { margin: 6px 0 0; color: #6b5210; font-size: 10px; line-height: 1.3; }
  .methodology { margin: 6px 0 0; color: #4a4a48; font-size: 10px; line-height: 1.3; }
  @media (min-width: 420px) {
    ul { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (min-width: 560px) {
    main { padding: 12px; }
    h1 { margin-bottom: 8px; font-size: 15px; }
    ul { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
    li { padding: 10px; border-radius: 10px; }
    h2 { font-size: 12px; }
    .amount { font-size: 20px; }
    .detail, .warning, .methodology { font-size: 11px; line-height: 1.35; }
    .unavailable { font-size: 12px; }
  }
  @media (forced-colors: active) {
    li { border-color: ButtonText; }
  }
`;

function escapeHtml(value: string | number): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderIndicator(indicator: WidgetIndicator): string {
  const value =
    indicator.valueText !== null && indicator.value !== null
      ? `<data class="amount" value="${indicator.value}">${escapeHtml(indicator.valueText)}</data>`
      : '<span class="unavailable">No pudimos actualizar este indicador</span>';
  const fallback = indicator.status === 'fallback' ? 'valor de respaldo · ' : '';

  return `<li><h2>${escapeHtml(indicator.title)}</h2>${value}<p class="detail">${escapeHtml(
    `${indicator.dateLabel} · ${fallback}Fuente: ${indicator.sourceLabel}`,
  )}</p></li>`;
}

/** Documento SSR completo para el route handler; no pasa por app/layout.tsx. */
export function renderIndicatorsEmbedDocument(viewModel: IndicatorsWidgetViewModel): string {
  const indicators = viewModel.indicators.map(renderIndicator).join('');
  const warning = viewModel.showOfficialSourceWarning
    ? '<p class="warning"><strong>Atención:</strong> verifica la fuente oficial.</p>'
    : '';

  return `<html lang="es-CL"><head><meta charSet="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/><meta name="color-scheme" content="light"/><meta name="robots" content="noindex, follow"/><title>UF, UTM, dólar e ingreso mínimo vigente en Chile — CalculaChile</title><style>${embedStyles}</style></head><body><main aria-labelledby="widget-title"><h1 id="widget-title">UF, UTM, dólar e ingreso mínimo</h1><section aria-label="Indicadores vigentes"><ul>${indicators}</ul></section>${warning}<p class="methodology">${escapeHtml(
    viewModel.methodology,
  )}</p></main></body></html>`;
}
