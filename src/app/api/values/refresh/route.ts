// POST /api/values/refresh — ejecuta el pipeline oficial y escribe el documento
// consolidado en R2. Protegido por VALUES_REFRESH_TOKEN cuando está configurado;
// sin token la ruta queda cerrada. El cron del Worker no depende de esta ruta.

import { NextResponse } from 'next/server';
import { updateOfficialData } from '@/lib/oficiales/update';

export const dynamic = 'force-dynamic';

function authorized(request: Request): boolean {
  const expected = process.env.VALUES_REFRESH_TOKEN;
  if (!expected) return false;
  const header = request.headers.get('authorization') ?? '';
  const url = new URL(request.url);
  return header === `Bearer ${expected}` || url.searchParams.get('token') === expected;
}

export async function POST(request: Request) {
  if (!authorized(request)) return NextResponse.json({ error: 'no autorizado' }, { status: 401 });
  const doc = await updateOfficialData();
  return NextResponse.json({ ok: true, generatedAt: doc.generatedAt, health: doc.health });
}
