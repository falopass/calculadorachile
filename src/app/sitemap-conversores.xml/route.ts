import { UNIVERSIDADES_PAES } from '@/data/puntajes-corte-demre';
import { CONVERSION_PAIRS, CURATED_CONVERSIONS } from '@/lib/conversions/units';
import { entradaConFecha } from '@/lib/seo/fechas-secciones';
import { SITE_URL, SITEMAP_RESPONSE_HEADERS, renderUrlsetXml } from '@/lib/seo/sitemap-helpers';

export const dynamic = 'force-static';
export const revalidate = 604800;

export function GET() {
  const paths = [
    '/conversor',
    ...CONVERSION_PAIRS.map(({ slug }) => '/conversor/' + slug),
    ...CURATED_CONVERSIONS.map(({ par, valor }) => '/conversor/' + par + '/' + valor),
    '/puntajes-de-corte',
    ...UNIVERSIDADES_PAES.map(({ slug }) => '/puntajes-de-corte/' + slug),
    '/educacion/beca-baes',
    '/educacion/arancel-referencia',
  ];
  return new Response(renderUrlsetXml(paths.map((path) => entradaConFecha(SITE_URL, path))), {
    headers: SITEMAP_RESPONSE_HEADERS,
  });
}
