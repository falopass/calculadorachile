// ============================================
// Oportunidades 2027 (PR 4) — 2 artículos
// 1. aguinaldo-fiestas-patrias-2027-feriado-17-septiembre
// 2. vivienda-nueva-sin-iva-2027
// Fuentes leídas el 30-12-2026: Ley 21.866 (Diario Oficial, arts. 2 y 5),
// Ley 20.983, SII (Res. Ex. 146 y noticia del 30-11-2026) y ChileAtiende.
// ============================================

import type { Article } from './articles';
import { extLink as ext } from './ext-link';
import { BCN_LEY_20983 } from '@/lib/feriados';

const FECHA = '2026-12-30';
const LEY_21866_PDF =
  'https://www.diariooficial.interior.gob.cl/publicaciones/2026/12/24/44632-B/01/2924757.pdf';
const SII_IVA_VIVIENDA = 'https://www.sii.cl/noticias/2026/301126noti02pcr.htm';
const CA_EXENCION =
  'https://www.chileatiende.gob.cl/fichas/149413-exencion-del-iva-en-la-compra-de-viviendas-nuevas';
const CA_DEVOLUCION =
  'https://www.chileatiende.gob.cl/fichas/149400-devolucion-del-iva-por-la-compra-de-viviendas-nuevas';

export const ARTICULOS_OPORTUNIDADES_H2_2027: Article[] = [
  // ============================================
  // ARTÍCULO 1: Aguinaldo Fiestas Patrias 2027 + Feriado 17 de septiembre
  // ============================================
  {
    slug: 'aguinaldo-fiestas-patrias-2027-feriado-17-septiembre',
    title: 'Aguinaldo de Fiestas Patrias 2027 y feriado del 17 de septiembre',
    seoTitle: 'Aguinaldo Fiestas Patrias 2027: montos y 17 de sep',
    seoDescription:
      'Ley 21.866: aguinaldo de septiembre 2027 de $95.899 o $66.573 al sector público y $25.280 a pensionados. El viernes 17 de septiembre es feriado.',
    description:
      'Cuánto es el aguinaldo de Fiestas Patrias 2027 para funcionarios públicos y pensionados según la Ley 21.866, y qué feriados hay ese fin de semana.',
    date: FECHA,
    updatedAt: FECHA,
    category: 'beneficios',
    readingTime: 4,
    keywords: [
      'aguinaldo fiestas patrias 2027',
      'aguinaldo fiestas patrias sector publico 2027',
      'aguinaldo fiestas patrias pensionados 2027',
      '17 septiembre 2027 feriado chile',
      'dia 17 de septiembre es feriado',
    ],
    relatedCalculators: ['calculadora-aguinaldo', 'calculadora-trabajo-en-feriado', 'calculadora-pgu'],
    relatedGuia: 'feriados-chile-2027',
    disclaimerOrganismo: 'el Ministerio de Hacienda, el IPS y la Dirección del Trabajo',
    sources: [
      { label: 'Diario Oficial · Ley 21.866, artículos 2 y 5', url: LEY_21866_PDF },
      { label: 'BCN · Ley 20.983 (feriado del 17 de septiembre)', url: BCN_LEY_20983 },
    ],
    faq: [
      {
        question: '¿El viernes 17 de septiembre de 2027 es feriado en Chile?',
        answer:
          'Sí. Como el 18 y el 19 de septiembre de 2027 caen sábado y domingo, la Ley 20.983 declara feriado el viernes 17. No es irrenunciable para el comercio; el 18 y el 19 sí.',
      },
      {
        question: '¿Cuánto es el aguinaldo de Fiestas Patrias 2027 del sector público?',
        answer:
          '$95.899 si la remuneración líquida es de hasta $1.109.276, y $66.573 sobre ese monto, con tope de remuneración bruta permanente de $3.673.343.',
      },
      {
        question: '¿Cuánto reciben los pensionados en septiembre de 2027?',
        answer:
          '$25.280, más $12.969 por cada carga familiar acreditada al 31 de agosto de 2027. Lo fija el artículo 5 de la Ley 21.866.',
      },
    ],
    content: `<aside class="callout callout--info"><div class="callout__body"><strong>Los montos ya están en la ley.</strong> La ${ext(LEY_21866_PDF, 'Ley 21.866')} fija para septiembre de 2027 un aguinaldo de <strong>$95.899 o $66.573</strong> en el sector público y de <strong>$25.280</strong> para pensionados, más $12.969 por carga. El <strong>viernes 17 de septiembre es feriado</strong> (${ext(BCN_LEY_20983, 'Ley 20.983')}).</div></aside>

<h2>Cuánto se paga a cada grupo</h2>
<div class="table-responsive"><table>
<thead><tr><th scope="col">Quién</th><th scope="col">Monto 2027</th><th scope="col">Condición</th></tr></thead>
<tbody>
<tr><th scope="row">Sector público, líquido de hasta $1.109.276</th><td><strong>$95.899</strong></td><td>Funcionarios cubiertos por la ley de reajuste.</td></tr>
<tr><th scope="row">Sector público, líquido sobre ese monto</th><td><strong>$66.573</strong></td><td>Bruto permanente de hasta $3.673.343.</td></tr>
<tr><th scope="row">Pensionados</th><td><strong>$25.280</strong> + $12.969 por carga</td><td>Tener la pensión o el beneficio al 31 de agosto de 2027.</td></tr>
<tr><th scope="row">Sector privado</th><td>Lo que diga tu contrato</td><td>No hay aguinaldo obligatorio por ley; se exige si está pactado.</td></tr>
</tbody></table></div>
<p>Entre los pensionados están los del IPS, ISL, cajas de previsión y mutualidades, quienes reciben PGU o pensión básica solidaria de invalidez y los de AFP con aporte previsional solidario o pensión mínima garantizada. Cada persona recibe un solo aguinaldo, aunque tenga más de una pensión.</p>

<h2>Feriados de Fiestas Patrias 2027</h2>
<div class="table-responsive"><table>
<thead><tr><th scope="col">Día</th><th scope="col">Feriado</th><th scope="col">Comercio</th></tr></thead>
<tbody>
<tr><th scope="row">Viernes 17 de septiembre</th><td>Sí</td><td>Puede abrir.</td></tr>
<tr><th scope="row">Sábado 18 de septiembre</th><td>Sí</td><td>Irrenunciable.</td></tr>
<tr><th scope="row">Domingo 19 de septiembre</th><td>Sí</td><td>Irrenunciable.</td></tr>
</tbody></table></div>
<p>Los demás bonos de la misma ley están en <a href="/blog/bonos-sector-publico-2027-vacaciones-escolaridad-ley-21866">bonos sector público 2027</a>. Revisa también el <a href="/guias/feriados-chile-2027">calendario de feriados 2027</a> y, si tu aguinaldo es del sector privado, la <a href="/calculadoras/calculadora-aguinaldo">calculadora de aguinaldo</a>.</p>`,
  },

  // ============================================
  // ARTÍCULO 2: Vivienda nueva sin IVA hasta diciembre de 2027
  // ============================================
  {
    slug: 'vivienda-nueva-sin-iva-2027',
    title: 'Vivienda nueva sin IVA en 2027: requisitos, plazo y devolución',
    seoTitle: 'Vivienda nueva sin IVA 2027: requisitos y plazo',
    seoDescription:
      'Sin IVA en viviendas nuevas con escritura hasta el 1 de diciembre de 2027 y recepción anterior al 17-10-2026. Requisitos y devolución (F3299).',
    description:
      'Qué viviendas nuevas se pueden vender sin IVA hasta el 1 de diciembre de 2027, qué exige el SII y cómo recuperar el IVA si escrituraste en 2026.',
    date: FECHA,
    updatedAt: FECHA,
    category: 'vivienda',
    readingTime: 4,
    keywords: [
      'vivienda nueva sin iva 2027',
      'exencion iva vivienda nueva',
      'casa nueva sin iva ley 21850',
      'devolucion iva vivienda nueva',
      'formulario 3299 sii',
    ],
    relatedCalculators: ['calculadora-credito-hipotecario', 'calculadora-subsidio-habitacional'],
    relatedGuia: 'reforma-mk4-fonavi-ahorro-vivienda-pie-10-por-ciento',
    disclaimerOrganismo: 'el Servicio de Impuestos Internos (SII)',
    sources: [
      { label: 'SII · Exención y devolución transitoria del IVA (30-11-2026)', url: SII_IVA_VIVIENDA },
      { label: 'ChileAtiende · Exención del IVA en viviendas nuevas', url: CA_EXENCION },
      { label: 'ChileAtiende · Devolución del IVA pagado en 2026', url: CA_DEVOLUCION },
    ],
    faq: [
      {
        question: '¿Hasta cuándo se puede comprar una vivienda nueva sin IVA?',
        answer:
          'La escritura pública de compraventa debe firmarse entre el 1 de diciembre de 2026 y el 1 de diciembre de 2027, y la vivienda debe tener recepción definitiva anterior al 17 de octubre de 2026.',
      },
      {
        question: '¿La inmobiliaria está obligada a vender sin IVA?',
        answer:
          'No. La exención es opcional: el vendedor decide si se acoge. Pregunta antes de firmar si el precio ya viene sin IVA.',
      },
      {
        question: '¿Puedo recuperar el IVA si escrituré antes de diciembre de 2026?',
        answer:
          'Si escrituraste entre el 23 de abril y el 30 de noviembre de 2026, la escritura dice que el vendedor se acoge y él te restituye el IVA, tú confirmas la restitución con el formulario 3299 del SII.',
      },
    ],
    content: `<aside class="callout callout--info"><div class="callout__body"><strong>Sin IVA hasta el 1 de diciembre de 2027</strong> para la primera venta de una vivienda nueva con recepción municipal definitiva anterior al 17 de octubre de 2026. La medida es <strong>opcional para el vendedor</strong> (${ext(SII_IVA_VIVIENDA, 'SII')}).</div></aside>

<h2>Requisitos de la exención</h2>
<ul>
<li>Vivienda nueva de uso habitacional y primera venta.</li>
<li>Recepción definitiva de obras otorgada antes del 17 de octubre de 2026.</li>
<li>Escritura pública entre el 1 de diciembre de 2026 y el 1 de diciembre de 2027.</li>
<li>Comprador y vendedor no pueden ser partes relacionadas.</li>
</ul>
<p>Las bodegas y estacionamientos que compres junto con la vivienda también quedan sin IVA (${ext(CA_EXENCION, 'ChileAtiende')}).</p>

<h2>Si escrituraste en 2026</h2>
<div class="table-responsive"><table>
<thead><tr><th scope="col">Fecha de la escritura</th><th scope="col">Qué pasa</th></tr></thead>
<tbody>
<tr><th scope="row">23 de abril a 30 de noviembre de 2026</th><td>Hay ${ext(CA_DEVOLUCION, 'devolución especial')} si la escritura dice que el vendedor se acoge. Él te restituye el IVA, tú lo confirmas con el formulario 3299 y él pide la devolución al SII.</td></tr>
<tr><th scope="row">1 de diciembre de 2026 a 1 de diciembre de 2027</th><td>El vendedor acogido emite factura exenta: no pagas IVA.</td></tr>
</tbody></table></div>
<p>Antes de reservar, pide por escrito la fecha de recepción final y si el precio considera la exención. Simula el dividendo en la <a href="/calculadoras/calculadora-credito-hipotecario">calculadora de crédito hipotecario</a> y revisa el ahorro para el pie en la <a href="/guias/reforma-mk4-fonavi-ahorro-vivienda-pie-10-por-ciento">guía de la reforma MK4 y FONAVI</a>.</p>`,
  },
];
