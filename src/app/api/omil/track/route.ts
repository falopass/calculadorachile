import { NextResponse } from 'next/server';
import {
  isAutomatedUserAgent,
  OMIL_PARTNERS,
  recordOmilEvent,
  type OmilChannel,
  type OmilEventType,
} from '@/lib/omil/metrics';

export const dynamic = 'force-dynamic';

const ALLOWED_EVENTS = new Set<OmilEventType>(['page_open', 'calc_click', 'stay']);
const ALLOWED_CHANNELS = new Set<OmilChannel>(['qr', 'redes', 'directo']);

export async function POST(request: Request) {
  if (isAutomatedUserAgent(request.headers.get('user-agent'))) {
    return NextResponse.json({ ok: true, ignored: true }, { status: 202 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'JSON inválido' }, { status: 400 });
  }

  const partner = typeof body.partner === 'string' ? body.partner.trim() : '';
  const event = typeof body.event === 'string' ? (body.event.trim() as OmilEventType) : ('' as OmilEventType);
  const channel = typeof body.channel === 'string' ? (body.channel.trim() as OmilChannel) : 'directo';
  const target = typeof body.target === 'string' ? body.target.trim().replace(/[^a-z0-9\-/]/gi, '') : undefined;
  const staySeconds = typeof body.staySeconds === 'number' ? body.staySeconds : undefined;

  if (!OMIL_PARTNERS[partner] || !ALLOWED_EVENTS.has(event) || !ALLOWED_CHANNELS.has(channel)) {
    return NextResponse.json({ error: 'Parámetros no válidos' }, { status: 400 });
  }

  await recordOmilEvent({ partner, event, channel, target, staySeconds });
  const res = NextResponse.json({ ok: true }, { status: 202 });
  res.headers.set('cache-control', 'no-store');
  return res;
}
