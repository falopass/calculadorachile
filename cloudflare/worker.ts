// Entrypoint personalizado del Worker: conserva el fetch generado por OpenNext,
// agrega caché de borde manual y el handler scheduled requerido por wrangler.

// @ts-ignore — `.open-next/worker.js` se genera durante `opennextjs-cloudflare build`.
import handler from '../.open-next/worker.js';
import { updateOfficialData } from '../src/lib/oficiales/update';
import type { OfficialEnv } from '../src/lib/oficiales/types';
import { updateLoteriasChile } from '../src/lib/loterias/update';

type WorkerContext = { waitUntil(promise: Promise<unknown>): void };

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

function hasSessionCookie(request: Request): boolean {
  const cookie = request.headers.get('cookie');
  return !!cookie && /(?:^|;\s*)[^=;]*(session|auth|token|sid)[^=;]*=/i.test(cookie);
}

function isBypassedPath(pathname: string): boolean {
  return (
    BYPASS_EXACT_PATHS.has(pathname) ||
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

function originTtlSeconds(headers: Headers): number | null {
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
  return positiveMaxAge(cdnCacheControl) ?? positiveMaxAge(cacheControl);
}

function ttlCapSeconds(pathname: string, contentType: string): number {
  if (pathname === '/api/values') return 900;
  if (contentType.includes('text/html')) return 3600;
  return 86400;
}

function cacheableTtlSeconds(response: Response, url: URL): number | null {
  if (response.status !== 200 || response.headers.has('set-cookie')) return null;
  const contentType = response.headers.get('content-type')?.toLowerCase() ?? '';
  if (contentType.includes('text/html') && url.search !== '') return null;
  const originTtl = originTtlSeconds(response.headers);
  if (!originTtl) return null;
  return Math.min(originTtl, ttlCapSeconds(url.pathname, contentType));
}

function canUseEdgeCache(request: Request, url: URL): boolean {
  if (request.method !== 'GET') return false;
  if (NEXT_ROUTER_HEADERS.some((header) => request.headers.has(header))) return false;
  if (url.search.includes('_rsc=')) return false;
  if (hasSessionCookie(request)) return false;
  return isCacheablePath(url.pathname);
}

async function fetchWithEdgeCache(
  request: Request,
  env: unknown,
  ctx: WorkerContext,
): Promise<Response> {
  const url = new URL(request.url);
  if (!canUseEdgeCache(request, url)) return handler.fetch(request, env, ctx);

  const cache = (caches as unknown as { default: Cache }).default;
  const cacheKey = new Request(url.toString(), { method: 'GET' });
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
        if (cron !== '30 1 * * 1,3,5') await updateOfficialData(env);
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
