// API Route: Proxy para indicadores económicos chilenos.
// GET /api/values → UF, UTM, Dólar, Euro actualizados.
//
// Estrategia:
//   1. Store consolidado por cron en R2 (camino normal de producción).
//   2. Si falta, fuentes vivas: CMF → BCentral → Mindicador.
//   3. Si todas fallan, LAST_LIVE en R2 y luego FALLBACK_VALUES estáticos.
//
// Cache:
//   - `force-dynamic`: la regeneración ISR no consultaba las fuentes en
//     vivo (los fetch de contexto estático enrutan al Data Cache, que
//     fallaba en el Worker) y la entrada salía con respaldo. La respuesta
//     se sigue cacheando una hora en CDN vía `Cache-Control`/`CDN-Cache-Control`.
//   - `memoGet` deduplica ráfagas a 30 s dentro del isolate.

import { NextResponse } from 'next/server';
import { getCurrentValues, type ValuesResponse } from '@/lib/api/current-values';
import { readCurrentValuesFromOfficialStore } from '@/lib/oficiales/current-values';

const ONE_HOUR = 60 * 60;
const ONE_DAY = 24 * ONE_HOUR;

export const dynamic = 'force-dynamic';

function buildResponse(payload: ValuesResponse) {
  return NextResponse.json(payload, {
    headers: {
      'Cache-Control': payload.health?.allFallback
        ? 'public, max-age=30, s-maxage=120, stale-while-revalidate=300'
        : `public, s-maxage=${ONE_HOUR}, stale-while-revalidate=${ONE_DAY}`,
      'CDN-Cache-Control': payload.health?.allFallback
        ? 'public, s-maxage=120'
        : `public, s-maxage=${ONE_HOUR}`,
    },
  });
}

export async function GET() {
  const stored = await readCurrentValuesFromOfficialStore().catch(() => null);
  const { values } = stored ?? (await getCurrentValues({ live: true }));
  return buildResponse(values);
}
