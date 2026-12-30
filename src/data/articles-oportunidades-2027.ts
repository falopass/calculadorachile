// ============================================
// Oportunidades Chile 2027 (PR 3) — Artículo dedicado Ley 21.866
// bonos-sector-publico-2027-vacaciones-escolaridad-ley-21866
// Fecha editorial: 2026-12-30.
// Cifras exactas de la Ley 21.866 publicada el 24 de diciembre de 2026
// (edición 44.632-B del Diario Oficial, CVE 2924757).
// ============================================

import type { Article } from './articles';
import { extLink as ext } from './ext-link';

const FECHA = '2026-12-30';
const LEY_21866 =
  'https://www.diariooficial.interior.gob.cl/publicaciones/2026/12/24/44632-B/01/2924757.pdf';
const BCN_LEY_21866 = 'https://www.bcn.cl/leychile/navegar?idNorma=1232095';

export const ARTICULOS_OPORTUNIDADES_2027: Article[] = [
  {
    slug: 'bonos-sector-publico-2027-vacaciones-escolaridad-ley-21866',
    title: 'Bonos del sector público 2027: vacaciones, escolaridad y cargo fiscal (Ley 21.866)',
    seoTitle: 'Bonos sector público 2027: vacaciones y escolaridad',
    seoDescription:
      'Calendario y montos oficiales de la Ley 21.866 para 2027: Bono de Vacaciones ($118.109/$59.054), Escolaridad ($93.266 + $39.399) y Cargo Fiscal ($64.350).',
    description:
      'Todos los bonos del sector público fijados por la Ley 21.866 para 2027: montos, tramos de remuneración y mes de pago de vacaciones, escolaridad y cargo fiscal.',
    date: FECHA,
    updatedAt: FECHA,
    category: 'beneficios',
    readingTime: 7,
    keywords: [
      'bono vacaciones sector publico 2027',
      'bono escolaridad sector publico 2027',
      'bono cargo fiscal 2027',
      'bonos ley 21866',
      'calendario bonos sector publico 2027',
      'bonificacion adicional escolaridad 2027',
    ],
    relatedCalculators: ['calculadora-sueldo-liquido', 'calculadora-aguinaldo'],
    relatedGuia: 'empleos-publicos-escala-unica-sueldos-chile-2027',
    disclaimerOrganismo: 'el Ministerio de Hacienda, Dipres y la unidad de personal de tu servicio',
    sources: [
      { label: 'Diario Oficial · Ley 21.866 (24 de diciembre de 2026)', url: LEY_21866 },
      { label: 'BCN Ley Chile · Ley 21.866', url: BCN_LEY_21866 },
      { label: 'Senado · Despacho ley de reajuste sector público', url: 'https://www.senado.cl/comunicaciones/noticias/ley-reajuste-para-el-sector-publico' },
    ],
    faq: [
      {
        question: '¿Cuánto es el Bono de Vacaciones del sector público en enero de 2027?',
        answer:
          'Según la Ley 21.866, es de $118.109 para remuneración líquida de noviembre de 2026 igual o inferior a $1.109.276, y de $59.054 si supera ese monto con un bruto permanente de hasta $3.673.343. Se paga en enero de 2027.',
      },
      {
        question: '¿Cuánto y cuándo se paga el Bono de Escolaridad 2027?',
        answer:
          'Son $93.266 por cada hijo o carga estudiante reconocido, pagados en dos cuotas iguales de $46.633 (marzo y junio de 2027). Además existe una bonificación adicional de escolaridad de $39.399 para el tramo de menor renta.',
      },
      {
        question: '¿El Bono Mensual de Cargo Fiscal de $64.350 se paga todos los meses?',
        answer:
          'Sí, durante 2027 para jornadas completas con remuneración bruta inferior a $779.261 (monto completo de $64.350 hasta $689.182 y decreciente hasta el tope). Desde septiembre de 2027 sube a $65.830 con cortes ajustados. Es imponible y tributable.',
      },
      {
        question: '¿Los trabajadores a honorarios reciben estos bonos?',
        answer:
          'No de forma automática por la ley general de planta y contrata. Su acceso depende exclusivamente de lo que establezca el contrato o convenio específico en cada servicio.',
      },
    ],
    content: `<aside class="callout callout--legal"><div class="callout__body"><strong>Publicada en el Diario Oficial.</strong> La ${ext(LEY_21866, 'Ley 21.866')} (edición 44.632-B del 24 de diciembre de 2026) dejó cerrados en pesos los montos del <strong>Bono de Vacaciones</strong>, <strong>Bono de Escolaridad</strong>, <strong>Bono Mensual de Cargo Fiscal</strong> y <strong>Aguinaldo de Fiestas Patrias 2027</strong>. Revisa el reajuste salarial completo en nuestro artículo sobre <a href="/blog/reajuste-sector-publico-2027-bono-termino-conflicto">reajuste sector público 2027 y bono de término de conflicto</a>.</div></aside>

<h2>Calendario anual de bonos y aguinaldos 2027 (Ley 21.866)</h2>
<div class="table-responsive"><table>
<thead><tr><th scope="col">Beneficio 2027</th><th scope="col">Tramo mayor (líquido ≤ $1.109.276)</th><th scope="col">Tramo menor (bruto ≤ $3.673.343)</th><th scope="col">Mes de pago</th></tr></thead>
<tbody>
<tr><th scope="row">Bono de Vacaciones 2027</th><td>$118.109</td><td>$59.054</td><td>Enero 2027</td></tr>
<tr><th scope="row">Bono Escolaridad 2027 (por hijo)</th><td>$93.266 (2 cuotas de $46.633)</td><td>$93.266 (2 cuotas de $46.633)</td><td>Marzo y junio 2027</td></tr>
<tr><th scope="row">Bonificación adicional de escolaridad</th><td>$39.399</td><td>No aplica</td><td>Junto al bono escolar</td></tr>
<tr><th scope="row">Bono Mensual de Cargo Fiscal (art. 14)</th><td>Hasta $64.350/mes (ene–ago) · $65.830 (sep–dic)</td><td>Según bruto &lt; $779.261 (sep: $797.184)</td><td>Mensual todo 2027</td></tr>
<tr><th scope="row">Aguinaldo de Fiestas Patrias 2027</th><td>$95.899</td><td>$66.573</td><td>Septiembre 2027</td></tr>
</tbody></table></div>
<p>El aporte a los servicios de bienestar también quedó fijado en <strong>$178.281</strong> para 2027.</p>

<h2>Detalle clave de cada bono de la Ley 21.866</h2>
<ul>
<li><strong>Bono de Vacaciones (enero 2027):</strong> no es imponible ni tributable. Para ver las fechas habituales de pago de sueldos por ministerio, revisa <a href="/blog/fecha-pago-pgu-enero-2027-afp-suf-sector-publico">fechas de pago de enero 2027</a>.</li>
<li><strong>Bono de Escolaridad (marzo y junio 2027):</strong> se paga por cada hijo o carga reconocida que curse estudios regulares (educación prebásica, básica, media, diferencial o superior reconocida por el Estado). Las cuotas se dividen en <strong>$46.633 en marzo</strong> y <strong>$46.633 en junio</strong>.</li>
<li><strong>Bono Mensual de Cargo Fiscal (art. 14):</strong> a diferencia de los bonos anuales, <strong>sí es imponible y tributable</strong>. Apoya a jornadas completas de menor remuneración bruta: completo de $64.350 hasta $689.182 y decreciente hasta $779.261 (sube a $65.830 desde septiembre con cortes de $705.033 y $797.184).</li>
<li><strong>Bono de Apoyo a la Niñez (art. 104):</strong> no es exclusivo de funcionarios públicos; paga $50.000 o $100.000 por hijo en el 80% RSH. Revisa requisitos y consulta en <a href="/bonos-2027/bono-apoyo-ninez-2027">Bono Apoyo a la Niñez 2027</a>.</li>
</ul>
<p>Para proyectar cuánto queda en tu bolsillo según grado y descuentos legales, revisa la <a href="/empleo-chile/escala-unica-sueldos">Escala Única de Sueldos</a>, el simulador del <a href="/reajuste-sector-publico-2027">reajuste del sector público 2027</a> y la <a href="/calculadoras/calculadora-sueldo-liquido">calculadora de sueldo líquido</a>.</p>`,
  },
];
