// GET /api/values/health — salud operativa del pipeline de datos oficiales.

import { NextResponse } from 'next/server';
import { readOfficialData } from '@/lib/oficiales/store';
import { FALLBACK_VALUES } from '@/lib/values/fallback';

export const dynamic = 'force-dynamic';

export async function GET() {
  const doc = await readOfficialData();
  const generatedAt = doc?.generatedAt ?? null;
  const ageHours = generatedAt ? Math.round(((Date.now() - Date.parse(generatedAt)) / 3_600_000) * 10) / 10 : null;
  const indicadores = doc?.indicadores ?? {};
  const corePresent = Boolean(indicadores.uf && indicadores.utm && indicadores.dolar);
  const anySourceOk = Boolean(doc?.health.some((h) => h.estado === 'ok'));
  const freshPipeline = ageHours !== null && ageHours <= 36;
  return NextResponse.json(
    {
      // Salud real del pipeline: documento reciente + observaciones centrales
      // + al menos una fuente oficial que haya respondido en la última corrida.
      ok: Boolean(doc && freshPipeline && corePresent && anySourceOk),
      generatedAt,
      ageHours,
      corePresent,
      anySourceOk,
      fallbackSnapshot: { asOf: FALLBACK_VALUES.asOf, generatedAt: FALLBACK_VALUES.generatedAt },
      sources: doc?.health ?? [],
      indicadores: Object.fromEntries(
        Object.entries(indicadores).map(([key, value]) => [
          key,
          { fecha: value?.fecha, fuente: value?.fuente, unidad: value?.unidad },
        ]),
      ),
    },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
