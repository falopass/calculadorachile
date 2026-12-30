import { ANIMALES_CHINOS } from '@/lib/astrologia/horoscopo-chino';
import { MESES_ZODIACO } from '@/lib/astrologia/zodiaco';
import { entradaConFecha } from '@/lib/seo/fechas-secciones';
import { renderUrlsetXml, SITEMAP_RESPONSE_HEADERS, SITE_URL } from '@/lib/seo/sitemap-helpers';

export const revalidate = 86400;

const rutas = [
  '/ultimo-sismo-en-chile',
  '/astrologia',
  '/astrologia/carta-astral',
  '/astrologia/calculadora-ascendente',
  '/astrologia/numerologia',
  ...MESES_ZODIACO.map((mes) => '/astrologia/signo-zodiacal/' + mes),
  ...ANIMALES_CHINOS.map(({ slug }) => '/astrologia/horoscopo-chino/' + slug),
  '/loterias',
  '/loterias/loto',
  '/loterias/kino',
  '/loterias/probabilidades-impuesto-premios',
];

export function GET() {
  return new Response(renderUrlsetXml(rutas.map((path) => entradaConFecha(SITE_URL, path))), {
    headers: SITEMAP_RESPONSE_HEADERS,
  });
}
