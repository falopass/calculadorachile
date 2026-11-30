// POST /api/values/refresh — ejecuta el pipeline oficial y escribe el documento
// consolidado en R2. Protegido por VALUES_REFRESH_TOKEN cuando está configurado;
// sin token la ruta queda cerrada. El cron del Worker no depende de esta ruta.

import { getCloudflareContext } from '@opennextjs/cloudflare';
import { NextResponse } from 'next/server';
import { updateOfficialData } from '@/lib/oficiales/update';
import type { OfficialEnv } from '@/lib/oficiales/types';

export const dynamic = 'force-dynamic';

function workerEnv(): OfficialEnv & { VALUES_REFRESH_TOKEN?: string } {
  try {
    return getCloudflareContext().env as OfficialEnv & { VALUES_REFRESH_TOKEN?: string };
  } catch {
    return {};
  }
}

function authorized(request: Request): boolean {
  const expected = workerEnv().VALUES_REFRESH_TOKEN ?? process.env.VALUES_REFRESH_TOKEN;
  if (!expected) return false;
  const header = request.headers.get('authorization') ?? '';
  const url = new URL(request.url);
  return header === `Bearer ${expected}` || url.searchParams.get('token') === expected;
}

export async function POST(request: Request) {
  if (!authorized(request)) return NextResponse.json({ error: 'no autorizado' }, { status: 401 });
  const result = await updateOfficialData(workerEnv());
  if (!result.written) {
    return NextResponse.json(
      { ok: false, error: 'no se pudo escribir official-data en R2', health: result.document.health },
      { status: 503 },
    );
  }
  return NextResponse.json({ ok: true, generatedAt: result.document.generatedAt, health: result.document.health, indicadores: result.indicadoresVigentes });
}
