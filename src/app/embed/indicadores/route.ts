import { getCurrentValues, type CurrentValues } from '@/lib/api/current-values';
import { INGRESO_MINIMO } from '@/lib/values/constants';
import { buildIndicatorsWidgetViewModel } from '@/lib/widget/indicators';
import { renderIndicatorsEmbedDocument } from '@/components/widget/IndicatorsEmbed';

// Render dinámico: en Workers el render ISR/estático no puede llamar a las
// fuentes y caía siempre al snapshot («valor de respaldo»). Se consulta en
// vivo (BCentral → Mindicador → respaldo) y el CDN cachea la respuesta.
export const dynamic = 'force-dynamic';

/**
 * Un route handler evita heredar el RootLayout (Header, Footer, GA y AdSense).
 * Un nested layout no puede reemplazar el <html> global sin anidar documentos.
 */
export async function GET() {
  let current: CurrentValues | null = null;
  try {
    current = await getCurrentValues({ live: true });
  } catch {
    // Las tarjetas de UF/UTM degradan a no disponibles; el IMM legal sigue visible.
  }

  const viewModel = buildIndicatorsWidgetViewModel(current, {
    mensual: INGRESO_MINIMO.mensual,
    vigente_desde: INGRESO_MINIMO.vigente_desde,
    ley: INGRESO_MINIMO.ley,
  });
  const document = renderIndicatorsEmbedDocument(viewModel);

  return new Response(`<!doctype html>${document}`, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=1800, stale-while-revalidate=3600',
    },
  });
}
