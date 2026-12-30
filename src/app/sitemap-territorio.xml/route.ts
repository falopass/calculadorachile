import { COMUNAS_POSTALES } from '@/data/codigos-postales-chile';
import { PLANTAS_REVISION_TECNICA } from '@/data/plantas-revision-tecnica';
import { entradaConFecha } from '@/lib/seo/fechas-secciones';
import { SITE_URL, SITEMAP_RESPONSE_HEADERS, renderUrlsetXml } from '@/lib/seo/sitemap-helpers';

export const dynamic = 'force-static';
export const revalidate = 604800;

export function GET() {
  const paths = [
    '/codigo-postal',
    ...COMUNAS_POSTALES.map(({ slug }) => '/codigo-postal/' + slug),
    '/revision-tecnica',
    ...PLANTAS_REVISION_TECNICA.map(({ slug }) => '/revision-tecnica/' + slug),
  ];
  return new Response(renderUrlsetXml(paths.map((path) => entradaConFecha(SITE_URL, path))), {
    headers: SITEMAP_RESPONSE_HEADERS,
  });
}
