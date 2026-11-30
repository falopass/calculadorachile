export const WIDGET_EMBED_URL = 'https://calculadorachile.cl/embed/indicadores';
export const WIDGET_GUIDE_URL = 'https://calculadorachile.cl/guias/uf-utm-indicadores-chile';
export const WIDGET_IFRAME_TITLE =
  'UF, UTM, dólar e ingreso mínimo vigente en Chile — CalculaChile';
export const WIDGET_IFRAME_HEIGHT = 330;

/** Snippet editorial exacto: el enlace de marca vive fuera del iframe. */
export const WIDGET_SNIPPET = `<div class="calculachile-indicadores" style="max-width: 680px; margin: 1rem 0;">
  <iframe
    src="${WIDGET_EMBED_URL}"
    title="${WIDGET_IFRAME_TITLE}"
    width="100%"
    height="${WIDGET_IFRAME_HEIGHT}"
    loading="lazy"
    sandbox
    referrerpolicy="strict-origin-when-cross-origin"
    style="display: block; width: 100%; border: 0; background: transparent;"
  ></iframe>
  <p style="margin: 0.45rem 0 0; font: 0.875rem/1.4 system-ui, sans-serif;">
    Indicadores y calculadoras de
    <a
      href="${WIDGET_GUIDE_URL}"
      target="_blank"
      rel="noopener"
    >CalculaChile</a>.
  </p>
</div>`;
