// GET /api/values/health — salud operativa del pipeline de datos oficiales.

import { NextResponse } from 'next/server';
import { readOfficialData } from '@/lib/oficiales/store';
import { FALLBACK_VALUES } from '@/lib/values/fallback';

export const dynamic = 'force-dynamic';

export async function GET() {
  const doc = await readOfficialData();
  const generatedAt = doc?.generatedAt ?? null;
  const ageHours = generatedAt ? Math.round(((Date.now() - Date.parse(generatedAt)) / 3_600_000) * 10) / 10 : null;
  return NextResponse.json(
    {
      ok: Boolean(doc && ageHours !== null && ageHours <= 36),
      generatedAt,
      ageHours,
      fallbackSnapshot: { asOf: FALLBACK_VALUES.asOf, generatedAt: FALLBACK_VALUES.generatedAt },
      sources: doc?.health ?? [],
      indicadores: Object.fromEntries(
        Object.entries(doc?.indicadores ?? {}).map(([key, value]) => [
          key,
          { fecha: value?.fecha, fuente: value?.fuente, unidad: value?.unidad },
        ]),
      ),
    },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
