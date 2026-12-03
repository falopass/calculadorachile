import { NextResponse } from 'next/server';
import { getCurrentValues, type CurrentValues } from '@/lib/api/current-values';
import { readCurrentValuesFromOfficialStore } from '@/lib/oficiales/current-values';
import {
  API_V1_CACHE_CONTROL,
  API_V1_CORS_HEADERS,
  buildParametrosChilePayload,
} from '@/lib/widget/parametros';

export const dynamic = 'force-dynamic';

async function resolveCurrentValues(): Promise<CurrentValues | null> {
  const stored = await readCurrentValuesFromOfficialStore().catch(() => null);
  if (stored) return stored;
  return getCurrentValues({ live: true }).catch(() => null);
}

export async function GET() {
  const current = await resolveCurrentValues();
  const payload = buildParametrosChilePayload(current);

  return NextResponse.json(payload, {
    status: 200,
    headers: {
      ...API_V1_CORS_HEADERS,
      'Cache-Control': API_V1_CACHE_CONTROL,
      'CDN-Cache-Control': 'public, s-maxage=3600',
    },
  });
}

export function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: {
      ...API_V1_CORS_HEADERS,
      'Cache-Control': API_V1_CACHE_CONTROL,
    },
  });
}
