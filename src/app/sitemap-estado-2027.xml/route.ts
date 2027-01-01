import { BECAS_ESTADO_2027 } from '@/data/becas-estado-2027';
import { FONDOS_CONCURSABLES_2027 } from '@/data/fondos-concursables-2027';
import { entradaConFecha } from '@/lib/seo/fechas-secciones';
import { SITE_URL, renderUrlsetXml, SITEMAP_RESPONSE_HEADERS } from '@/lib/seo/sitemap-helpers';

export const revalidate = 86400;

const rutas = [
  '/bonos-2027',
  '/bonos-2027/subsidio-electrico-2027',
  '/bonos-2027/bono-marzo-2027',
  '/bonos-2027/pgu-2027',
  '/bonos-2027/bono-apoyo-ninez-2027',
  '/bonos-2027/apoyo-contratacion-2027',
  '/reajuste-sector-publico-2027',
  '/cuentas-de-luz-enero-2027',
  '/sala-cuna-universal-2027',
  '/fondos-concursables',
  ...FONDOS_CONCURSABLES_2027.map(({ slug }) => `/fondos-concursables/${slug}`),
  '/becas-2027',
  ...BECAS_ESTADO_2027.map(({ slug }) => `/becas-2027/${slug}`),
  '/sence',
  '/sence/franquicia-tributaria',
  '/empleo-chile',
  '/empleo-chile/escala-unica-sueldos',
  '/empleo-chile/cursos-sence-gratis',
  '/conaf',
  '/conaf/parques-nacionales',
  '/conaf/brigadistas',
];

export async function GET() {
  const xml = renderUrlsetXml(rutas.map((path) => entradaConFecha(SITE_URL, path)));
  return new Response(xml, { status: 200, headers: SITEMAP_RESPONSE_HEADERS });
}
