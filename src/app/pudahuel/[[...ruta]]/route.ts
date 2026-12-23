// Enlaces cortos de la OMIL Pudahuel para afiches, historias y volantes:
//   /pudahuel                -> portada con todas las calculadoras
//   /pudahuel/finiquito      -> calculadora del tema (clic en redes)
//   /pudahuel/finiquito/qr   -> calculadora del tema (escaneo de QR)
import { resolveShortLink } from '@/lib/omil/metrics';
import { redirectOmil } from '@/lib/omil/redirect';

export const dynamic = 'force-dynamic';

export async function GET(
  request: Request,
  context: { params: Promise<{ ruta?: string[] }> },
) {
  const { ruta = [] } = await context.params;
  return redirectOmil(request, resolveShortLink('omil-pudahuel', ruta));
}
