import { BONOS_PAD } from '@/data/bonos-pad-fonasa';
import { BANCOS_DAP } from '@/data/bancos-dap';
import { RUTAS_PEAJES } from '@/data/peajes-chile';
import { SEMANAS_EMBARAZO } from '@/data/semanas-embarazo';
import { entradaConFecha } from '@/lib/seo/fechas-secciones';
import { SITE_URL, renderUrlsetXml, SITEMAP_RESPONSE_HEADERS } from '@/lib/seo/sitemap-helpers';

export const revalidate = 86400;

const rutas = [
  '/bono-pad',
  '/deposito-a-plazo',
  '/peajes-chile',
  '/pase-tardio-tag',
  '/restriccion-vehicular-santiago',
  '/ley-karin-chile',
  '/salud',
  '/salud/calculadora-embarazo',
  '/salud/calculadora-fecha-parto',
  '/salud/calculadora-dias-fertiles',
  '/salud/calculadora-deficit-calorico',
  '/salud/calculadora-calorias-macros',
  '/salud/calculadora-peso-ideal',
  '/salud/calculadora-ciclos-sueno',
  '/salud/calculadora-alcoholemia-chile',
  '/salud/edad-perro-gato',
  '/tramites',
  '/tramites/simulador-tramo-rsh',
  '/tramites/bono-logro-escolar',
  '/tramites/bono-control-nino-sano',
  '/tramites/subsidio-ds1-ds19',
  '/finanzas',
  '/finanzas/global-complementario',
  '/finanzas/comisiones-mercadolibre',
  '/finanzas/comisiones-transbank',
  '/finanzas/comisiones-paypal-chile',
  '/finanzas/impuesto-aduana-chile',
  '/movilidad',
  '/movilidad/tarifa-metro-bip',
  '/equipaje-aerolineas',
  '/equipaje-aerolineas/latam',
  '/equipaje-aerolineas/jetsmart',
  '/equipaje-aerolineas/sky',
  '/equipaje-aerolineas/iberia',
  '/equipaje-aerolineas/copa',
  '/finanzas/calculadora-puntos-cmr-latam-pass',
  '/utiles-escolares-2027',
  '/salud/arancel-fonasa-isapres-2027',
  '/licencia-de-conducir-2027',
  ...BONOS_PAD.map(({ slug }) => `/bono-pad/${slug}`),
  ...BANCOS_DAP.map(({ slug }) => `/deposito-a-plazo/${slug}`),
  ...RUTAS_PEAJES.map(({ slug }) => `/peajes-chile/${slug}`),
  ...SEMANAS_EMBARAZO.map(({ semana }) => `/salud/semanas-de-embarazo/${semana}`),
];

export async function GET() {
  const xml = renderUrlsetXml(rutas.map((path) => entradaConFecha(SITE_URL, path)));
  return new Response(xml, { status: 200, headers: SITEMAP_RESPONSE_HEADERS });
}
