// Sub-sitemap de PR 1: utilidades diarias, escala de notas, UF/UTM histórica,
// hora y cuentas regresivas, fases de la luna y descuentos en bencina.

import { entradaConFecha } from '@/lib/seo/fechas-secciones';
import { renderUrlsetXml, SITEMAP_RESPONSE_HEADERS, SITE_URL } from '@/lib/seo/sitemap-helpers';
import { UTILIDADES_PATHS, UTILIDADES_PATHS_DIARIAS } from './paths';

export const revalidate = 86400;

export function GET() {
  const entries = UTILIDADES_PATHS.map((path) => ({
    ...(UTILIDADES_PATHS_DIARIAS.has(path)
      ? { url: SITE_URL + path }
      : entradaConFecha(SITE_URL, path)),
    changeFrequency: UTILIDADES_PATHS_DIARIAS.has(path) ? ('daily' as const) : ('monthly' as const),
  }));
  return new Response(renderUrlsetXml(entries), { status: 200, headers: SITEMAP_RESPONSE_HEADERS });
}
