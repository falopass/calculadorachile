import { getCloudflareContext } from '@opennextjs/cloudflare';
import { NextResponse } from 'next/server';
import {
  isAutomatedUserAgent,
  recordOmilEvent,
  resolveRedirectSlug,
} from '@/lib/omil/metrics';

export const dynamic = 'force-dynamic';

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const target = resolveRedirectSlug(slug);
  if (!target) {
    return NextResponse.json({ error: 'Enlace no encontrado' }, { status: 404 });
  }

  const ua = request.headers.get('user-agent');
  if (!isAutomatedUserAgent(ua)) {
    const promise = recordOmilEvent({
      partner: target.partner.id,
      event: target.event,
      channel: target.channel,
    });
    try {
      const { ctx } = getCloudflareContext();
      if (ctx?.waitUntil) {
        ctx.waitUntil(promise);
      } else {
        await promise;
      }
    } catch {
      await promise.catch(() => undefined);
    }
  }

  const destination = new URL(target.destinationPath, request.url);
  const response = NextResponse.redirect(destination, 302);
  response.headers.set('cache-control', 'no-store, no-cache, must-revalidate');
  response.headers.set('x-robots-tag', 'noindex, nofollow');
  return response;
}
