// Entrypoint personalizado del Worker: conserva el fetch generado por OpenNext,
// agrega caché de borde manual aislada por versión de despliegue y el handler scheduled.

// @ts-ignore — `.open-next/worker.js` se genera durante `opennextjs-cloudflare build`.
import handler from '../.open-next/worker.js';
import { updateOfficialData } from '../src/lib/oficiales/update';
import type { OfficialEnv } from '../src/lib/oficiales/types';
import { updateLoteriasChile } from '../src/lib/loterias/update';

type WorkerContext = { waitUntil(promise: Promise<unknown>): void };
type WorkerEnv = OfficialEnv & {
  CF_VERSION_METADATA?: { id?: string };
};

const NEXT_ROUTER_HEADERS = [
  'rsc',
  'next-action',
  'next-router-prefetch',
  'next-router-state-tree',
  'next-url',
];

const BYPASS_EXACT_PATHS = new Set([
  '/api/values/live',
  '/api/values/health',
  '/api/values/refresh',
  '/mes/actual',
  '/buscar',
]);

const CACHEABLE_EXACT_PATHS = new Set([
  '/api/values',
  '/api/search-index',
  '/api/v1/parametros',
  '/api/v1/openapi.json',
  '/robots.txt',
  '/llms.txt',
  '/blog/feed.xml',
]);

const LIVE_INDICATOR_PATHS = new Set([
  '/calculadoras/calculadora-uf-clp',
  '/calculadoras/calculadora-utm-clp',
  '/calculadoras/calculadora-conversor-divisas',
]);

// Parámetros de atribución puros: no afectan el SSR y se ignoran en la clave
// de caché del borde. Cualquier otro query param funcional hace bypass en HTML.
const TRACKING_QUERY_PARAMS = new Set([
  'fbclid',
  'gclid',
  'gbraid',
  'wbraid',
  'dclid',
  'msclkid',
  'ttclid',
  'twclid',
  'srsltid',
  'mc_cid',
  'mc_eid',
  'igshid',
  '_ga',
  '_gl',
]);

function isTrackingQueryParam(name: string): boolean {
  const lower = name.toLowerCase();
  return lower.startsWith('utm_') || TRACKING_QUERY_PARAMS.has(lower);
}

function hasNonTrackingQueryParams(url: URL): boolean {
  for (const key of url.searchParams.keys()) {
    if (!isTrackingQueryParam(key)) return true;
  }
  return false;
}

function hasSessionCookie(request: Request): boolean {
  const cookie = request.headers.get('cookie');
  return !!cookie && /(?:^|;\s*)[^=;]*(session|auth|token|sid)[^=;]*=/i.test(cookie);
}

function isBypassedPath(pathname: string): boolean {
  return (
    BYPASS_EXACT_PATHS.has(pathname) ||
    pathname.startsWith('/ir/') ||
    pathname.startsWith('/omil-pudahuel/ficha') ||
    pathname.startsWith('/embed/') ||
    pathname.startsWith('/_next/')
  );
}

function isCacheablePath(pathname: string): boolean {
  if (isBypassedPath(pathname)) return false;
  if (CACHEABLE_EXACT_PATHS.has(pathname)) return true;
  if (pathname.startsWith('/sitemap') && pathname.endsWith('.xml')) return true;
  if (pathname.startsWith('/api/')) return false;
  return true;
}

function positiveMaxAge(headerValue: string | null): number | null {
  if (!headerValue) return null;
  const match =
    headerValue.match(/(?:^|[,\s])s-maxage=(\d+)/i) ??
    headerValue.match(/(?:^|[,\s])max-age=(\d+)/i);
  if (!match) return null;
  const seconds = Number.parseInt(match[1], 10);
  return seconds > 0 ? seconds : null;
}

function isStaleOriginResponse(headers: Headers): boolean {
  const openNextState = headers.get('x-opennext-cache')?.toUpperCase() ?? '';
  const nextJsState = headers.get('x-nextjs-cache')?.toUpperCase() ?? '';
  return openNextState === 'STALE' || nextJsState === 'STALE';
}

function originTtlSeconds(headers: Headers): number | null {
  if (isStaleOriginResponse(headers)) return null;
  const cacheControl = headers.get('cache-control');
  const cdnCacheControl = headers.get('cdn-cache-control');
  const combined = `${cacheControl ?? ''},${cdnCacheControl ?? ''}`.toLowerCase();
  if (
    combined.includes('private') ||
    combined.includes('no-store') ||
    combined.includes('no-cache')
  ) {
    return null;
  }
  const ccTtl = positiveMaxAge(cacheControl);
  const cdnTtl = positiveMaxAge(cdnCacheControl);
  if (ccTtl !== null && cdnTtl !== null) return Math.min(ccTtl, cdnTtl);
  return ccTtl ?? cdnTtl;
}

// Páginas que se arman en cada visita con el último sorteo guardado en R2: una copia de
// 5 minutos por colo basta y evita que un despliegue devuelva resultados viejos.
const DRAW_RESULT_PATHS = new Set(['/loterias/kino', '/loterias/loto']);
const DRAW_RESULT_TTL_SECONDS = 300;

// Noches de sorteo en Chile (Loto 21:00, Kino 22:30). Debe coincidir con wrangler.jsonc.
const DRAW_CRON = '*/20 0-5 * * *';

function secondsUntilSantiagoMidnight(now: Date = new Date()): number {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'America/Santiago',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const h = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
  const m = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
  const s = Number(parts.find((p) => p.type === 'second')?.value ?? '0');
  return Math.max(1, 86400 - (h * 3600 + m * 60 + s));
}

function ttlCapSeconds(pathname: string, contentType: string): number {
  const cleanPath = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
  if (cleanPath === '/api/values') return Math.min(900, secondsUntilSantiagoMidnight());
  if (LIVE_INDICATOR_PATHS.has(cleanPath)) return Math.min(900, secondsUntilSantiagoMidnight());
  if (contentType.includes('text/html')) return 3600;
  return 86400;
}

function cacheableTtlSeconds(response: Response, url: URL): number | null {
  if (response.status !== 200 || response.headers.has('set-cookie')) return null;
  const contentType = response.headers.get('content-type')?.toLowerCase() ?? '';
  if (contentType.includes('text/html') && hasNonTrackingQueryParams(url)) return null;
  if (contentType.includes('text/html') && DRAW_RESULT_PATHS.has(url.pathname)) return DRAW_RESULT_TTL_SECONDS;
  const originTtl = originTtlSeconds(response.headers);
  if (!originTtl || originTtl < 5) return null;
  return Math.min(originTtl, ttlCapSeconds(url.pathname, contentType));
}

function canUseEdgeCache(request: Request, url: URL): boolean {
  if (request.method !== 'GET') return false;
  if (NEXT_ROUTER_HEADERS.some((header) => request.headers.has(header))) return false;
  if (url.search.includes('_rsc=')) return false;
  if (hasSessionCookie(request)) return false;
  return isCacheablePath(url.pathname);
}

function buildVersionedCacheKey(url: URL, env: WorkerEnv): Request {
  const keyedUrl = new URL(url.toString());
  for (const key of [...new Set(keyedUrl.searchParams.keys())]) {
    if (isTrackingQueryParam(key)) {
      keyedUrl.searchParams.delete(key);
    }
  }
  const versionId = env?.CF_VERSION_METADATA?.id;
  if (versionId) keyedUrl.searchParams.set('__cf_v', versionId);
  return new Request(keyedUrl.toString(), { method: 'GET' });
}

async function fetchWithEdgeCache(
  request: Request,
  env: WorkerEnv,
  ctx: WorkerContext,
): Promise<Response> {
  const url = new URL(request.url);
  if (!canUseEdgeCache(request, url)) return handler.fetch(request, env, ctx);

  // Isolate edge cache entries by Worker deployment version so HTML never points to retired _next/static chunks.
  const versionId = env?.CF_VERSION_METADATA?.id;
  if (!versionId) return handler.fetch(request, env, ctx);

  const cache = (caches as unknown as { default: Cache }).default;
  const cacheKey = buildVersionedCacheKey(url, env);
  const cached = await cache.match(cacheKey);
  if (cached) return cached;

  const response = await handler.fetch(request, env, ctx);
  const ttl = cacheableTtlSeconds(response, url);
  const responseForCache = ttl ? response.clone() : null;
  const clientResponse = new Response(response.body, response);
  clientResponse.headers.set('x-edge-cache', 'MISS');

  if (responseForCache && ttl) {
    const storedResponse = new Response(responseForCache.body, responseForCache);
    storedResponse.headers.set('vary', 'Accept-Encoding');
    storedResponse.headers.set('cache-control', `public, max-age=0, s-maxage=${ttl}`);
    storedResponse.headers.delete('cdn-cache-control');
    storedResponse.headers.set('x-edge-cache', 'HIT');
    ctx.waitUntil(cache.put(cacheKey, storedResponse).catch(() => undefined));
  }

  return clientResponse;
}

export default {
  fetch: fetchWithEdgeCache,
  async scheduled(controller: unknown, env: OfficialEnv, ctx: WorkerContext) {
    ctx.waitUntil((async () => {
      const cron = (controller as { cron?: string })?.cron;
      try {
        if (cron !== DRAW_CRON) await updateOfficialData(env);
      } finally {
        try {
          await updateLoteriasChile(env);
        } catch (error) {
          console.error('[loterías] Error al actualizar R2', error);
        }
      }
    })());
  },
};

// @ts-ignore — reexport requerido por la cola incremental de OpenNext.
export { DOQueueHandler } from '../.open-next/worker.js';
