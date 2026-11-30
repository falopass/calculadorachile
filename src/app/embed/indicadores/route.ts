import { getCloudflareContext } from '@opennextjs/cloudflare';
import { getCurrentValues, type CurrentValues } from '@/lib/api/current-values';
import { readCurrentValuesFromOfficialStore } from '@/lib/oficiales/current-values';
import { INGRESO_MINIMO } from '@/lib/values/constants';
import { buildIndicatorsWidgetViewModel } from '@/lib/widget/indicators';
import { renderIndicatorsEmbedDocument } from '@/components/widget/IndicatorsEmbed';

// Render dinámico: el documento se cachea en el Workers Cache API y el primer
// dato se lee del store cron-fed en R2. Así un embed de terceros no abre una
// llamada a BCentral/CMF por cada carga.
export const dynamic = 'force-dynamic';

function workersCache(): Cache | null {
  try {
    return (globalThis as typeof globalThis & { caches?: { default?: Cache } }).caches?.default ?? null;
  } catch {
    return null;
  }
}

function cacheableResponse(response: Response, hit: boolean): Response {
  const headers = new Headers(response.headers);
  headers.set('X-CalculaChile-Cache', hit ? 'HIT' : 'MISS');
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function usesFallbackForWidget(current: CurrentValues | null): boolean {
  if (!current) return true;
  const freshness = current.values.freshness;
  return freshness.uf === 'fallback' || freshness.utm === 'fallback' || freshness.dolarObservado === 'fallback';
}

async function buildEmbedResponse(): Promise<Response> {
  let current: CurrentValues | null = null;
  try {
    // 1) Store consolidado por cron. Es la ruta normal de producción y evita
    // fan-out a fuentes oficiales desde iframes de terceros.
    current = await readCurrentValuesFromOfficialStore();
  } catch {
    current = null;
  }

  if (!current) {
    try {
      // 2) Solo en arranque/frío o si el cron aún no escribe el documento.
      // getCurrentValues aplica CMF/BCentral/Mindicador y, si todo falla,
      // LAST_LIVE de R2 antes del snapshot del repositorio.
      current = await getCurrentValues({ live: true });
    } catch {
      // Las tarjetas de UF/UTM degradan a no disponibles; el IMM legal sigue visible.
    }
  }

  const viewModel = buildIndicatorsWidgetViewModel(current, {
    mensual: INGRESO_MINIMO.mensual,
    vigente_desde: INGRESO_MINIMO.vigente_desde,
    ley: INGRESO_MINIMO.ley,
  });
  const document = renderIndicatorsEmbedDocument(viewModel);
  const degraded = usesFallbackForWidget(current);

  return new Response(`<!doctype html>${document}`, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      // Una respuesta en respaldo tiene TTL corto: cuando el pipeline se
      // recupere, el widget vuelve al valor vivo sin quedar pegado 30 min.
      'Cache-Control': degraded
        ? 'public, max-age=30, s-maxage=120, stale-while-revalidate=300'
        : 'public, max-age=300, s-maxage=1800, stale-while-revalidate=3600',
    },
  });
}

/**
 * Un route handler evita heredar el RootLayout (Header, Footer, GA y AdSense).
 * Cache API manual porque Cloudflare no cachea automáticamente HTML emitido
 * por un Worker aunque tenga `s-maxage`.
 */
export async function GET(request: Request) {
  const cache = workersCache();
  // Los iframes de terceros pueden agregar query strings de cache-busting;
  // el documento no depende de ellas, así que no deben fragmentar la caché.
  const cacheUrl = new URL(request.url);
  cacheUrl.search = '';
  const cacheKey = new Request(cacheUrl.toString(), { method: 'GET' });
  if (cache) {
    try {
      const cached = await cache.match(cacheKey);
      if (cached) return cacheableResponse(cached, true);
    } catch {
      // Cache API es optimización; nunca bloquea el widget.
    }
  }

  const response = cacheableResponse(await buildEmbedResponse(), false);
  const degraded = response.headers.get('Cache-Control')?.includes('s-maxage=120') ?? false;
  if (cache && !degraded) {
    try {
      const put = cache.put(cacheKey, response.clone());
      try {
        getCloudflareContext().ctx.waitUntil(put);
      } catch {
        await put;
      }
    } catch {
      // Fuera de Workers o respuesta no cacheable: se sirve igual.
    }
  }
  return response;
}
