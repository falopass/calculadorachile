import { getCloudflareContext } from '@opennextjs/cloudflare';
import { getCurrentValues, type CurrentValues } from '@/lib/api/current-values';
import { readCurrentValuesFromOfficialStore } from '@/lib/oficiales/current-values';

export function escapeHtml(value: string | number): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Serializa JSON seguro para incrustar dentro de un bloque <script>. */
export function safeInlineJson(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

const BASE_EMBED_STYLES = `
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  html, body { margin: 0; min-width: 0; background: #ffffff; }
  body {
    color: #1a1a1a;
    font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    font-size: 13px;
    line-height: 1.4;
    -webkit-font-smoothing: antialiased;
  }
  main { width: 100%; max-width: 680px; margin: 0 auto; padding: 12px; }
  .card {
    border: 1px solid #d4cfc0;
    border-radius: 10px;
    background: #ffffff;
    padding: 12px;
  }
  .header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 10px;
  }
  h1 {
    margin: 0;
    font-size: 15px;
    font-weight: 700;
    line-height: 1.25;
    letter-spacing: -0.01em;
    color: #111827;
  }
  .badge {
    display: inline-flex;
    align-items: center;
    padding: 2px 8px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 600;
    line-height: 1.3;
    border: 1px solid #cbd5e1;
    background: #f8fafc;
    color: #334155;
  }
  .badge-warn {
    border-color: #f59e0b;
    background: #fffbeb;
    color: #92400e;
  }
  .badge-accent {
    border-color: #bfdbfe;
    background: #eff6ff;
    color: #1e40af;
  }
  .grid-2 {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 8px;
  }
  .metric {
    padding: 10px;
    border: 1px solid #e5e1d5;
    border-radius: 8px;
    background: #faf9f5;
    min-width: 0;
  }
  .metric-label {
    margin: 0;
    font-size: 11px;
    font-weight: 600;
    color: #4a4a48;
  }
  .metric-value {
    margin: 3px 0 0;
    font-size: 20px;
    font-weight: 700;
    line-height: 1.2;
    font-variant-numeric: tabular-nums;
    color: #111827;
  }
  .metric-sub {
    margin: 3px 0 0;
    font-size: 11px;
    color: #4a4a48;
  }
  .controls {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 8px;
    margin-bottom: 10px;
  }
  label {
    display: block;
    font-size: 11px;
    font-weight: 600;
    color: #374151;
    margin-bottom: 4px;
  }
  input[type="number"], select {
    width: 100%;
    min-height: 36px;
    padding: 6px 10px;
    border: 1px solid #b8b2a0;
    border-radius: 8px;
    background: #ffffff;
    color: #111827;
    font: inherit;
    font-variant-numeric: tabular-nums;
  }
  input[type="number"]:focus, select:focus, button:focus-visible, a:focus-visible {
    outline: 2px solid #1d4ed8;
    outline-offset: 2px;
  }
  .seg {
    display: inline-flex;
    width: 100%;
    border: 1px solid #b8b2a0;
    border-radius: 8px;
    overflow: hidden;
    background: #faf9f5;
  }
  .seg button {
    flex: 1 1 0;
    min-height: 34px;
    padding: 6px 8px;
    border: 0;
    background: transparent;
    color: #374151;
    font: inherit;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
  }
  .seg button[aria-pressed="true"] {
    background: #1d4ed8;
    color: #ffffff;
  }
  .note {
    margin: 8px 0 0;
    font-size: 11px;
    line-height: 1.35;
    color: #4a4a48;
  }
  .footer {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    margin-top: 10px;
    padding-top: 8px;
    border-top: 1px solid #e5e1d5;
    font-size: 11px;
    color: #4a4a48;
  }
  .footer a {
    color: #1d4ed8;
    font-weight: 600;
    text-decoration: underline;
    text-underline-offset: 2px;
  }
  @media (min-width: 440px) {
    .grid-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .controls-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (forced-colors: active) {
    .card, .metric, input, select, .seg { border-color: ButtonText; }
  }
`;

export interface EmbedDocumentOptions {
  title: string;
  body: string;
  extraStyles?: string;
  inlineScript?: string;
}

export function renderEmbedShell({
  title,
  body,
  extraStyles = '',
  inlineScript,
}: EmbedDocumentOptions): string {
  const scriptTag = inlineScript ? `<script>${inlineScript}</script>` : '';
  return `<!doctype html><html lang="es-CL"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/><meta name="color-scheme" content="light"/><meta name="robots" content="noindex, follow"/><title>${escapeHtml(title)}</title><style>${BASE_EMBED_STYLES}${extraStyles}</style></head><body>${body}${scriptTag}</body></html>`;
}

export async function resolveEmbedCurrentValues(): Promise<CurrentValues | null> {
  try {
    const stored = await readCurrentValuesFromOfficialStore();
    if (stored) return stored;
  } catch {
    // Continúa al fallback en vivo.
  }
  try {
    return await getCurrentValues({ live: true });
  } catch {
    return null;
  }
}

function workersCache(): Cache | null {
  try {
    return (globalThis as typeof globalThis & { caches?: { default?: Cache } }).caches?.default ?? null;
  } catch {
    return null;
  }
}

function withCacheHeader(response: Response, hit: boolean): Response {
  const headers = new Headers(response.headers);
  headers.set('X-CalculaChile-Cache', hit ? 'HIT' : 'MISS');
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export async function serveCachedEmbedHtml(
  request: Request,
  buildHtml: () => Promise<{ html: string; degraded?: boolean }> | { html: string; degraded?: boolean },
): Promise<Response> {
  const cache = workersCache();
  const cacheUrl = new URL(request.url);
  cacheUrl.search = '';
  const cacheKey = new Request(cacheUrl.toString(), { method: 'GET' });

  if (cache) {
    try {
      const cached = await cache.match(cacheKey);
      if (cached) return withCacheHeader(cached, true);
    } catch {
      // Cache API es opcional y nunca bloquea el render.
    }
  }

  const { html, degraded = false } = await buildHtml();
  const response = new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': degraded
        ? 'public, max-age=30, s-maxage=120, stale-while-revalidate=300'
        : 'public, max-age=300, s-maxage=1800, stale-while-revalidate=3600',
    },
  });

  const out = withCacheHeader(response, false);
  if (cache && !degraded) {
    try {
      const put = cache.put(cacheKey, out.clone());
      try {
        getCloudflareContext().ctx.waitUntil(put);
      } catch {
        await put;
      }
    } catch {
      // Fuera de Cloudflare Workers: servir normalmente.
    }
  }
  return out;
}
