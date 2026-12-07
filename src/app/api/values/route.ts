// API Route: Proxy para indicadores económicos chilenos.
// GET /api/values → UF, UTM, Dólar, Euro actualizados.
//
// Estrategia:
//   1. Store consolidado por cron en R2, solo si está vigente para el día
//      calendario actual de Chile (America/Santiago).
//   2. Si falta o corresponde a un día anterior, fuentes vivas:
//      CMF → BCentral → Mindicador (y actualiza LAST_LIVE en R2).
//   3. Conciliación con la serie diaria oficial de UF (BCCh) cuando el día
//      ya está publicado y las fuentes devolvieron un valor rezagado.
//   4. Si todas fallan, LAST_LIVE en R2 y luego FALLBACK_VALUES estáticos.
//
// Cache:
//   - `force-dynamic`: evita Data Cache estático en Workers.
//   - `s-maxage` ≤ 15 min y `stale-while-revalidate` ≤ 5 min, acotados a la
//     medianoche de America/Santiago para no arrastrar el día anterior.

import { NextResponse } from 'next/server';
import { getCurrentValues, type ValuesResponse } from '@/lib/api/current-values';
import { readCurrentValuesFromOfficialStore } from '@/lib/oficiales/current-values';
import {
  buildValuesCacheHeaders,
  isStoredValuesFreshForSantiago,
  reconciliarUfDelDia,
} from '@/lib/values/uf-diaria';

export const dynamic = 'force-dynamic';

function buildResponse(payload: ValuesResponse, now: Date) {
  return NextResponse.json(payload, {
    headers: buildValuesCacheHeaders(Boolean(payload.health?.allFallback), now),
  });
}

export async function GET() {
  const now = new Date();
  const stored = await readCurrentValuesFromOfficialStore().catch(() => null);
  const resolved = isStoredValuesFreshForSantiago(stored, now)
    ? stored
    : await getCurrentValues({ live: true });
  const current = reconciliarUfDelDia(resolved, now);
  const payload: ValuesResponse =
    !current.values.divisasExtra && stored?.values.divisasExtra
      ? {
          ...current.values,
          divisasExtra: stored.values.divisasExtra,
          divisasExtraFecha: stored.values.divisasExtraFecha,
        }
      : current.values;
  return buildResponse(payload, now);
}
