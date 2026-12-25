import { getCloudflareContext } from '@opennextjs/cloudflare';
import { NextResponse } from 'next/server';
import { isAutomatedUserAgent, recordOmilEvent, type OmilRedirectTarget } from './metrics';

/** Cuenta la visita (sin datos personales) y redirige con 302 para poder cambiar el destino. */
export async function redirectOmil(
  request: Request,
  target: OmilRedirectTarget,
): Promise<NextResponse> {
  if (!isAutomatedUserAgent(request.headers.get('user-agent'))) {
    const promise = recordOmilEvent({
      partner: target.partner.id,
      event: target.event,
      channel: target.channel,
      target: target.calculatorSlug,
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

  const response = NextResponse.redirect(new URL(target.destinationPath, request.url), 302);
  response.headers.set('cache-control', 'no-store, no-cache, must-revalidate');
  response.headers.set('x-robots-tag', 'noindex, nofollow');
  return response;
}
