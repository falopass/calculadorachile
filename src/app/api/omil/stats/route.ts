import { getCloudflareContext } from '@opennextjs/cloudflare';
import { NextResponse } from 'next/server';
import { OMIL_PARTNERS, readOmilStats } from '@/lib/omil/metrics';

export const dynamic = 'force-dynamic';

function readExpectedSecret(): string | undefined {
  try {
    const { env: bindings } = getCloudflareContext();
    const typed = bindings as {
      OMIL_STATS_TOKEN?: string;
      VALUES_REFRESH_TOKEN?: string;
    };
    return typed.OMIL_STATS_TOKEN ?? typed.VALUES_REFRESH_TOKEN;
  } catch {
    return undefined;
  }
}

export async function GET(request: Request) {
  const expected = readExpectedSecret();
  if (!expected || request.headers.get('authorization') !== `Bearer ${expected}`) {
    return NextResponse.json({ error: 'no autorizado' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const partner = (searchParams.get('partner') || 'omil-pudahuel').trim();
  const day = searchParams.get('day')?.trim() || undefined;
  const cursor = searchParams.get('cursor')?.trim() || undefined;
  if (!OMIL_PARTNERS[partner]) {
    return NextResponse.json({ error: 'aliado no encontrado' }, { status: 404 });
  }
  if (day && !/^\d{4}-\d{2}(-\d{2})?$/.test(day)) {
    return NextResponse.json({ error: 'formato de fecha inválido (usa YYYY-MM o YYYY-MM-DD)' }, { status: 400 });
  }

  const stats = await readOmilStats(partner, { dayPrefix: day, cursor });
  if (!stats) {
    return NextResponse.json({ error: 'almacenamiento R2 no disponible' }, { status: 503 });
  }

  const res = NextResponse.json(stats);
  res.headers.set('cache-control', 'no-store');
  return res;
}
