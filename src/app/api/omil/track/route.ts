import { NextResponse } from 'next/server';
import {
  isAutomatedUserAgent,
  OMIL_ALLOWED_CALC_TARGETS,
  OMIL_PARTNERS,
  recordOmilEvent,
  type OmilChannel,
  type OmilEventType,
} from '@/lib/omil/metrics';

export const dynamic = 'force-dynamic';

const ALLOWED_EVENTS = new Set<OmilEventType>(['page_open', 'calc_click', 'stay']);
const ALLOWED_CHANNELS = new Set<OmilChannel>(['qr', 'redes', 'directo']);

function isTrustedLandingOrigin(
  request: Request,
  landingPath: string,
  event: OmilEventType,
): boolean {
  const reqUrl = new URL(request.url);
  const origin = request.headers.get('origin');
  const referer = request.headers.get('referer');

  if (origin) {
    try {
      if (new URL(origin).host !== reqUrl.host) return false;
    } catch {
      return false;
    }
  }

  if (!referer) return false;
  try {
    const refUrl = new URL(referer);
    if (refUrl.host !== reqUrl.host) return false;
    // Al navegar por SPA desde la landing hacia una calculadora, Next.js actualiza
    // location.pathname antes de correr el cleanup de OmilTracker que envía 'stay'.
    if (event === 'stay') {
      return (
        refUrl.pathname.startsWith(landingPath) ||
        refUrl.pathname.startsWith('/calculadoras')
      );
    }
    return refUrl.pathname.startsWith(landingPath);
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  if (isAutomatedUserAgent(request.headers.get('user-agent'))) {
    return NextResponse.json({ ok: true, ignored: true }, { status: 202 });
  }

  const contentLength = Number(request.headers.get('content-length') || '0');
  if (contentLength > 1024) {
    return NextResponse.json({ error: 'Payload demasiado grande' }, { status: 413 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'JSON inválido' }, { status: 400 });
  }

  const partnerId = typeof body.partner === 'string' ? body.partner.trim() : '';
  const partnerCfg = OMIL_PARTNERS[partnerId];
  const event = typeof body.event === 'string' ? (body.event.trim() as OmilEventType) : ('' as OmilEventType);
  const channel = typeof body.channel === 'string' ? (body.channel.trim() as OmilChannel) : 'directo';
  const target = typeof body.target === 'string' ? body.target.trim() : undefined;
  const staySeconds = typeof body.staySeconds === 'number' ? body.staySeconds : undefined;

  if (!partnerCfg || !ALLOWED_EVENTS.has(event) || !ALLOWED_CHANNELS.has(channel)) {
    return NextResponse.json({ error: 'Parámetros no válidos' }, { status: 400 });
  }

  if (!isTrustedLandingOrigin(request, partnerCfg.landingPath, event)) {
    return NextResponse.json({ error: 'Origen no permitido' }, { status: 403 });
  }

  if (event === 'calc_click' && (!target || !OMIL_ALLOWED_CALC_TARGETS.has(target))) {
    return NextResponse.json({ error: 'Calculadora no reconocida' }, { status: 400 });
  }

  if (event === 'stay' && (typeof staySeconds !== 'number' || !Number.isFinite(staySeconds) || staySeconds < 1 || staySeconds > 1800)) {
    return NextResponse.json({ error: 'Estadía fuera de rango' }, { status: 400 });
  }

  await recordOmilEvent({
    partner: partnerId,
    event,
    channel,
    target: event === 'calc_click' ? target : undefined,
    staySeconds: event === 'stay' ? staySeconds : undefined,
  });

  const res = NextResponse.json({ ok: true }, { status: 202 });
  res.headers.set('cache-control', 'no-store');
  return res;
}
