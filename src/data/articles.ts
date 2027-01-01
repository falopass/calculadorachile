import { getRetencionHonorarios, formatTasa as tasaHonorarios } from '@/lib/values/honorarios-anio';
// ============================================
// Blog — artículos cortos y prácticos
// ----------------------------------------------
// Cada artículo apunta a una intención de búsqueda específica con
// un formato más conciso que las guías pillar (800-1500 palabras).
// Sirve como puerta de entrada a las calculadoras y a las guías.
//
// Convenciones:
//   - HTML serializado con clases ".callout", ".numeric-example",
//     ".data-grid", ".steps" definidas en globals.css.
//   - Tipografía base (h2/h3/p/a): globals.css `.prose` — NO hay
//     @tailwindcss/typography; no uses prose-h2: de Tailwind.
//   - Tablas: <table><thead>…</thead><tbody>…</tbody></table>
//     (no inventar filas en .data-grid; ese es solo ul>li label/value).
//   - Cada artículo cierra con un párrafo "Para profundizar…" que
//     enlaza a la guía pillar correspondiente.
// ============================================

import { formatCLP, formatPercentage } from '@/lib/formatters';
import { MESES_ES_CL } from '@/lib/seo/live-value-title';
import {
  AFP,
  DESEMPLEO_INE,
  GRATIFICACION,
  INGRESO_MINIMO,
  JORNADA_LEGAL,
  SEGURO_CESANTIA_BENEFICIOS,
  UF,
  UTM,
  APV_REGIMEN_B,
  IMPUESTO_SEGUNDA_CATEGORIA_2026,
  PPM_PRESUNCION,
} from '@/lib/values/constants';
import { buildCvlistoBuscarTrabajoUrl, buildCvlistoContentUrl } from '@/lib/cvlisto';
import { calculateSueldoLiquido } from '@/lib/calculations/sueldo-liquido';
import { calculateSeguroCesantia } from '@/lib/calculations/seguro-cesantia';
import { calculateSueldoPartTime } from '@/lib/calculations/sueldo-part-time';
import { calculatePensionAlimenticia } from '@/lib/calculations/pension-alimenticia';
import { calculatePPM } from '@/lib/calculations/ppm';
import { articuloImpuestoSegundaCategoria } from './article-impuesto-segunda-categoria';
import { articuloSituacionTributariaTerceros } from './article-situacion-tributaria-terceros';
import { ARTICULOS_2027 } from './articles-2027';
import { ARTICULOS_CAMINO2_OLA1 } from './articles-camino2-ola1';
import { ARTICULOS_PAGOS_2027 } from './articles-pagos-2027';
import { ARTICULOS_CAMINO2_OLA2 } from './articles-camino2-ola2';
import { ARTICULOS_CAMINO2_OLA3 } from './articles-camino2-ola3';
import { ARTICULOS_CAMINO2_OLA4 } from './articles-camino2-ola4';
import { ARTICULOS_Q1_2027_OLA1 } from './articles-q1-2027-ola1';
import { ARTICULOS_Q1_2027_OLA2 } from './articles-q1-2027-ola2';
import { ARTICULOS_Q1_2027_OLA3 } from './articles-q1-2027-ola3';
import { ARTICULOS_SEMANA_SANTA_2027 } from './articles-semana-santa-2027';
import { ARTICULOS_OPORTUNIDADES_2027 } from './articles-oportunidades-2027';
import { ARTICULOS_OPORTUNIDADES_H2_2027 } from './articles-oportunidades-h2-2027';

const ALIMENTOS_EJEMPLO = calculatePensionAlimenticia({
  sueldoBruto: 1_000_000,
  numeroHijos: 2,
  tieneOtroIngreso: false,
});
const ALIMENTOS_UN_MENOR = calculatePensionAlimenticia({
  sueldoBruto: 1_000_000,
  numeroHijos: 1,
  tieneOtroIngreso: false,
});
const ALIMENTOS_BAJOS_INGRESOS = calculatePensionAlimenticia({
  sueldoBruto: 300_000,
  numeroHijos: 2,
  tieneOtroIngreso: false,
});

/** Tabla HTML del Fondo de Cesantía Solidario generada desde la constante (E-021). */
function tablaFcsHtml(): string {
  const { indefinido, plazoFijo } = SEGURO_CESANTIA_BENEFICIOS.fcs;
  const filas = indefinido.porcentajes
    .map(
      (pct, i) =>
        `<tr><td>${i + 1}</td><td>${pct}% (${formatCLP(indefinido.minimos[i])} a ${formatCLP(indefinido.maximos[i])})</td><td>${plazoFijo.porcentajes[i]}% (${formatCLP(plazoFijo.minimos[i])} a ${formatCLP(plazoFijo.maximos[i])})</td></tr>`,
    )
    .join('');
  return `<table><thead><tr><th>Pago</th><th>Indefinido / casa particular: % (mínimo a máximo)</th><th>Plazo fijo / obra / servicio: % (mínimo a máximo)</th></tr></thead><tbody>${filas}</tbody></table>`;
}

/** Fecha AAAA-MM-DD → "28 de febrero de 2027". */
function fechaLargaArticulo(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} de ${MESES_ES_CL[m - 1]} de ${y}`;
}

// Enlaces editoriales a páginas profundas de CVListo (dentro del texto, no CTA).
const cvlistoInline = (page: Parameters<typeof buildCvlistoContentUrl>[0], origen: string) =>
  buildCvlistoContentUrl(page, { origen, placement: 'blog_inline' });

const CVLISTO_BUSCAR_TRABAJO_CHECKLIST = buildCvlistoBuscarTrabajoUrl({
  origen: 'cesantia',
  placement: 'blog_inline',
});

// Enlace del resumen de 6 pasos del checklist: mismo helper, utm_content propio
// para medirlo aparte de la sección BNE/OMIL.
const CVLISTO_BUSCAR_TRABAJO_RESUMEN = (() => {
  const url = new URL(
    buildCvlistoBuscarTrabajoUrl({ origen: 'cesantia', placement: 'blog_inline' }),
  );
  url.searchParams.set('utm_content', 'cesantia_blog_resumen_buscar_trabajo');
  return url.toString();
})();

// APV 2026 (#23): montos de referencia desde UF/UTM vigentes; los topes
// legales se fijan con la UF y la UTM del 31 de diciembre del año del ahorro.
const APV_TOPE_ANUAL_CLP = Math.round(APV_REGIMEN_B.tope_uf_anual * UF.valor);
const APV_TOPE_MENSUAL_CLP = Math.round(50 * UF.valor);
const APV_BONIFICACION_PCT = 0.15;
const APV_BONIFICACION_TOPE_CLP = Math.round(6 * UTM.valor);
const APV_AHORRO_TOPE_BONIFICACION_CLP = Math.round(
  APV_BONIFICACION_TOPE_CLP / APV_BONIFICACION_PCT,
);
const APV_EJEMPLO_APORTE = 1_000_000;
const APV_FILAS_TRAMOS = IMPUESTO_SEGUNDA_CATEGORIA_2026.tramos
  .map(({ limiteInferiorUTA, limiteSuperiorUTA, tasa }) => {
    const rango = Number.isFinite(limiteSuperiorUTA)
      ? `${limiteInferiorUTA === 0 ? 'Hasta' : `Más de ${String(limiteInferiorUTA).replace('.', ',')} y hasta`} ${String(limiteSuperiorUTA).replace('.', ',')} UTA`
      : `Más de ${limiteInferiorUTA} UTA`;
    const tasaTexto =
      tasa === 0 ? 'Exento' : formatPercentage(tasa * 100, (tasa * 1000) % 10 === 0 ? 0 : 1);
    const bonificacion = Math.min(
      APV_EJEMPLO_APORTE * APV_BONIFICACION_PCT,
      APV_BONIFICACION_TOPE_CLP,
    );
    return `<tr><td>${rango}</td><td>${tasaTexto}</td><td>${formatCLP(Math.round(APV_EJEMPLO_APORTE * tasa))}</td><td>${formatCLP(bonificacion)}</td></tr>`;
  })
  .join('\n');

/** Fecha AAAA-MM-DD → "29-10-2026". */
function fechaCorta(iso: string): string {
  const [y, m, d] = iso.split('-');
  return `${d}-${m}-${y}`;
}

// Callout INE del checklist de despido: cifras desde DESEMPLEO_INE, nunca a mano.
const DESEMPLEO_INE_HTML = `<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">📊</span><div class="callout__body"><strong>Contexto: desempleo en Chile</strong><p>Según el INE, la tasa de desocupación fue ${formatPercentage(DESEMPLEO_INE.tasa)} en el trimestre ${DESEMPLEO_INE.trimestre}, con ${new Intl.NumberFormat('es-CL').format(DESEMPLEO_INE.desocupados)} personas desocupadas (<a href="${DESEMPLEO_INE.fuente}" target="_blank" rel="noopener">INE, boletín ENE n.º ${DESEMPLEO_INE.boletin}</a>). Dato publicado el ${fechaCorta(DESEMPLEO_INE.publicado)}.</p></div></aside>`;

export interface ArticleSource {
  label: string;
  url: string;
}

export interface Article {
  slug: string;
  title: string;
  description: string;
  date: string;
  category: string;
  keywords: string[];
  content: string;
  relatedCalculators: string[];
  /** Slug de la guía pillar relacionada (opcional). */
  relatedGuia?: string;
  /** Tiempo de lectura estimado (minutos). */
  readingTime?: number;
  /**
   * Título SEO opcional que reemplaza a `title` en `<title>` y OG.
   * Útil para subir CTR sin alterar el H1 visible. Si se omite,
   * se usa `title`.
   */
  seoTitle?: string;
  /**
   * Descripción SEO opcional que reemplaza a `description` en meta
   * y OG. Si se omite, se usa `description`.
   */
  seoDescription?: string;
  /**
   * Fecha de última actualización (ISO YYYY-MM-DD). Se usa como
   * `dateModified` en Article schema y `lastmod` en el sitemap de
   * blog, lo que ayuda a Google a detectar frescura y reindexar.
   */
  updatedAt?: string;
  /**
   * FAQ embebido para la página del artículo. Se renderiza al final
   * del contenido y se inyecta como `FAQPage` en JSON-LD, capturando
   * rich results para preguntas reales detectadas en Search Console.
   */
  faq?: { question: string; answer: string }[];
  /** Referencias primarias o institucionales mostradas al lector. */
  sources: ArticleSource[];
  /** Organismo competente para mostrar el disclaimer YMYL estándar, si aplica. */
  disclaimerOrganismo?: string;
  /**
   * `calculator.id` del catálogo para embeber la calculadora completa
   * antes del cuerpo del artículo. Si se omite, no se embebe nada.
   */
  embedCalculatorId?: string;
}

type ArticleDraft = Omit<Article, 'sources'> & {
  sources?: ArticleSource[];
};

// Respuesta directa del post de sueldo mínimo (E-016): montos y fecha
// desde las constantes y la misma función de la calculadora de sueldo
// líquido (Fonasa, contrato indefinido), nunca escritos a mano.
function formatFechaLarga(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number);
  return `${day} de ${MESES_ES_CL[month - 1]} de ${year}`;
}

function liquidoSueldoMinimo(afp: 'uno' | 'provida' | 'habitat'): string {
  return formatCLP(
    calculateSueldoLiquido({
      sueldoBruto: INGRESO_MINIMO.mensual,
      afp,
      saludTipo: 'fonasa',
      contratoIndefinido: true,
    }).liquido,
  );
}

// E-019 (part time de 20 horas): todos los montos salen de las constantes
// y de las mismas funciones de las calculadoras de sueldo part time y
// sueldo líquido (Fonasa), nunca escritos a mano.
type AfpId = keyof typeof AFP;

function partTime20() {
  const horas = 20;
  const pt = calculateSueldoPartTime({ horasSemanales: horas });
  const grat = Math.round((pt.minimoLegal * GRATIFICACION.porcentaje) / 100);
  const jornada = JORNADA_LEGAL.actual;
  const topeMes = (INGRESO_MINIMO.mensual * GRATIFICACION.tope_475_inm * horas) / jornada / 12;
  const liq = (bruto: number, afp: AfpId, indefinido = true) =>
    calculateSueldoLiquido({
      sueldoBruto: bruto,
      afp,
      saludTipo: 'fonasa',
      contratoIndefinido: indefinido,
    });
  const afps = (Object.keys(AFP) as AfpId[]).sort((a, b) => AFP[a].comision - AFP[b].comision);
  const filas = afps.map((id) => ({
    id,
    nombre: AFP[id].nombre,
    comision: AFP[id].comision,
    sin: liq(pt.minimoLegal, id).liquido,
    con: liq(pt.minimoLegal + grat, id).liquido,
  }));
  // Tramo vigente y próximo cambio de la jornada completa (Ley 21.561),
  // leídos de JORNADA_LEGAL.calendario.
  const idx = JORNADA_LEGAL.calendario.findIndex((t) => t.horas === jornada);
  const tramo = JORNADA_LEGAL.calendario[idx];
  const proximo = JORNADA_LEGAL.calendario[idx + 1] ?? null;
  return {
    pt,
    grat,
    imponible: pt.minimoLegal + grat,
    jornada,
    tramo,
    proximo,
    topeAnual: Math.round(topeMes * 12),
    topeMes: Math.round(topeMes),
    umbral: Math.round(topeMes / (GRATIFICACION.porcentaje / 100)),
    filas,
    liqMin: Math.min(...filas.map((f) => f.sin)),
    liqMax: Math.max(...filas.map((f) => f.sin)),
    liqgMin: Math.min(...filas.map((f) => f.con)),
    liqgMax: Math.max(...filas.map((f) => f.con)),
    ejemplo: liq(pt.minimoLegal + grat, 'uno'),
    pfCon: liq(pt.minimoLegal + grat, 'uno', false).liquido,
    pfSin: liq(pt.minimoLegal, 'uno', false).liquido,
    min21: calculateSueldoPartTime({ horasSemanales: Math.floor(jornada / 2) }).minimoLegal,
  };
}

const PT20 = partTime20();

// Mínimos proporcionales de las jornadas parciales más comunes (≤ 30 h),
// calculados con la misma función de la calculadora de sueldo part time.
const PT_MINIMOS = [10, 15, 20, 25, 30].map((horas) => ({
  horas,
  minimo: calculateSueldoPartTime({ horasSemanales: horas }).minimoLegal,
}));

// Ejemplo editorial del seguro de cesantía: contrato indefinido con saldo
// CIC que cubre justo los 5 pagos (todo desde la cuenta individual) y otro
// con saldo insuficiente que activa el FCS. Montos calculados con la misma
// función de la calculadora, nunca escritos a mano.
const CESANTIA_EJ_CIC = calculateSeguroCesantia({
  tipoContrato: 'indefinido',
  remuneracionPromedio: 700_000,
  cotizaciones: 24,
  ultimas3Continuas: true,
  causalFCS: true,
  saldoCIC: 1_750_000,
});
const CESANTIA_EJ_FCS = calculateSeguroCesantia({
  tipoContrato: 'indefinido',
  remuneracionPromedio: 550_000,
  cotizaciones: 12,
  ultimas3Continuas: true,
  causalFCS: true,
  saldoCIC: 300_000,
});
const filasPagosCesantia = (pagos: typeof CESANTIA_EJ_CIC.pagos) =>
  pagos
    .map(
      (p) =>
        `<tr><td>${p.numero}</td><td>${formatCLP(p.total)}</td><td>${formatCLP(p.desdeCIC)}</td><td>${formatCLP(p.desdeFCS)}</td></tr>`,
    )
    .join('\n');

export const SUELDO_MINIMO_RESPUESTA_DIRECTA = `<p>El sueldo mínimo en Chile es de <strong>${formatCLP(INGRESO_MINIMO.mensual)} brutos al mes</strong> desde el ${formatFechaLarga(INGRESO_MINIMO.vigente_desde)} (<a href="https://www.dt.gob.cl/portal/1628/w3-article-60141.html" target="_blank" rel="noopener">Ley ${INGRESO_MINIMO.ley}, Dirección del Trabajo</a>) y es el mismo monto para cada mes hasta el próximo reajuste. Con Fonasa y contrato indefinido quedan entre <strong>${liquidoSueldoMinimo('provida')}</strong> y <strong>${liquidoSueldoMinimo('uno')}</strong> líquidos, según tu AFP.</p>`;

// Ejemplos editoriales de PPM: montos calculados con la misma función
// de la calculadora (tasa honorarios del calendario Ley 21.133 y tasas
// referenciales por actividad), nunca escritos a mano.
// El ejemplo del profesional usa la tasa fijada a 2026 explícitamente:
// calculatePPM usa el año en curso y este artículo describe 2026, así
// que la cuenta se hace con la misma fórmula (base × tasa, /12) pero
// con getRetencionHonorarios(2026) para que no cambie al recompilar.
const PPM_TASA_2026 = getRetencionHonorarios(2026);
const PPM_EJ_PROFESIONAL = {
  tasaPPM: PPM_TASA_2026,
  ppmAnual: Math.round((12_000_000 * PPM_TASA_2026) / 100),
  ppmMensual: Math.round((12_000_000 * PPM_TASA_2026) / 100 / 12),
};
const PPM_EJ_COMERCIO = calculatePPM({
  ingresosBrutosAnuales: 24_000_000,
  actividad: 'comercio',
});
const PPM_EJ_TRANSPORTE = calculatePPM({
  ingresosBrutosAnuales: 18_000_000,
  actividad: 'transporte',
});
const PPM_EJ_CONSTRUCCION = calculatePPM({
  ingresosBrutosAnuales: 30_000_000,
  actividad: 'construccion',
});

const articleCatalog: ArticleDraft[] = [
  articuloImpuestoSegundaCategoria,
  articuloSituacionTributariaTerceros,
  {
    slug: 'indemnizacion-anos-servicio-tope-90-uf-2026',
    embedCalculatorId: 'indemnizacion-anos-servicio',
    title: 'Indemnización por años de servicio: cómo se aplica el tope de 90 UF',
    seoTitle: 'Indemnización por años de servicio: tope de 90 UF',
    description:
      'Calcula la indemnización por años de servicio en Chile: qué sueldo se usa, cuándo se aplica el tope de 90 UF y cómo contar la antigüedad. Ejemplos en pesos.',
    date: '2026-11-18',
    category: 'laboral',
    readingTime: 8,
    relatedGuia: 'finiquito-laboral-chile',
    relatedCalculators: ['calculadora-indemnizacion-anos-servicio', 'calculadora-finiquito'],
    keywords: [
      'indemnización por años de servicio',
      'tope de 90 UF indemnización',
      'cómo calcular indemnización por años de servicio',
      'tope de 11 años indemnización',
    ],
    sources: [
      {
        label: 'BCN — Código del Trabajo (arts. 161 a 163, 172 y 177; art. 7 transitorio)',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=207436',
      },
      {
        label: 'Dirección del Trabajo — Cuándo corresponde la indemnización por años de servicio',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-60593.html',
      },
      {
        label: 'Dirección del Trabajo — Tope de 90 UF de la base mensual',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-60604.html',
      },
      {
        label: 'Dirección del Trabajo — Pagos incluidos y excluidos de la base',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-60585.html',
      },
      {
        label: 'Dirección del Trabajo — Remuneraciones variables (Dictamen 75/8)',
        url: 'https://www.dt.gob.cl/legislacion/1624/w3-article-84625.html',
      },
      {
        label: 'Dirección del Trabajo — Aplicación del tope de 90 UF a contratos antiguos',
        url: 'https://www.dt.gob.cl/legislacion/1624/w3-article-86852.html',
      },
      {
        label: 'Dirección del Trabajo — Imputación de aportes al Seguro de Cesantía',
        url: 'https://www.dt.gob.cl/consultas/1613/w3-article-95307.html',
      },
      {
        label: 'Dirección del Trabajo — Despido, finiquito y reserva de derechos',
        url: 'https://www.dt.gob.cl/portal/1626/w3-article-96287.html',
      },
      {
        label: 'SII — Valores diarios de la UF en 2026',
        url: 'https://www.sii.cl/valores_y_fechas/uf/uf2026.htm',
      },
    ],
    faq: [
      {
        question: '¿Las 90 UF son el máximo de todo el finiquito?',
        answer:
          'No. Las 90 UF limitan la remuneración mensual que sirve de base para calcular la indemnización legal por años de servicio y la sustitutiva del aviso previo. La indemnización por varios años puede superar 90 UF; el finiquito también puede incluir otros conceptos.',
      },
      {
        question: '¿Se usa la UF del día del despido o la del día del pago?',
        answer:
          'Se usa la UF del último día del mes calendario anterior al pago, según el artículo 172 del Código del Trabajo. Para un pago en noviembre de 2026, corresponde la UF del 31 de octubre de 2026.',
      },
      {
        question: '¿Se redondean seis meses exactos a un año más?',
        answer:
          'No. El artículo 163 exige una fracción superior a seis meses. Si trabajaste cinco años y seis meses exactos, cuentan cinco años; si superaste por un día los seis meses, cuentan seis, sujeto al tope y a los demás requisitos legales.',
      },
    ],
    content: `
<p>Si te despidieron por necesidades de la empresa y tu contrato duró al menos un año, la indemnización legal por años de servicio se calcula con una remuneración mensual por cada año indemnizable. El <strong>tope de 90 UF limita esa remuneración mensual, no el total a recibir</strong>. Existe un límite distinto para la antigüedad: en la regla general se pagan hasta 11 mensualidades.</p>
<p>Para verificar la cifra de un finiquito necesitas tres datos: la base que corresponde según tus liquidaciones, las fechas de inicio y término del contrato y el mes en que se pagará la indemnización. Aquí aplicamos la regla general del <a href="https://www.bcn.cl/leychile/navegar?idNorma=207436" target="_blank" rel="noopener">Código del Trabajo</a>, revisada en noviembre de 2026. Los sueldos y las antigüedades de los ejemplos son hipotéticos; el valor histórico de la Unidad de Fomento (UF) es el publicado por el SII.</p>

<h2>Primero revisa si te corresponde</h2>
<p>La <a href="https://www.dt.gob.cl/portal/1628/w3-article-60593.html" target="_blank" rel="noopener">Dirección del Trabajo (DT)</a> indica que la indemnización del artículo 163 procede si el contrato duró <strong>un año o más</strong> y el empleador puso término al contrato por una causal del artículo 161: necesidades de la empresa, establecimiento o servicio, o desahucio del empleador en los casos en que la ley lo permite. La causal debe aparecer en la carta de despido; no se deduce a partir de la antigüedad ni de que se haya emitido un finiquito.</p>
<p>Si renunciaste o firmaste un mutuo acuerdo, llevar más de un año no genera por sí solo esta indemnización legal. Aun así, un finiquito puede incluir montos adeudados, como vacaciones pendientes o remuneraciones devengadas. También puede haber un pago pactado. Si existe una cláusula de indemnización en tu contrato, anexo o instrumento colectivo, revisa en qué causales se activa y cómo se calcula: el artículo 163 respeta la indemnización convenida cuando es superior a la legal.</p>

<h2>Qué remuneración se compara con las 90 UF</h2>
<p>La base es la <strong>última remuneración mensual</strong> en el sentido del artículo 172. No equivale automáticamente al sueldo base del contrato ni al líquido depositado en tu cuenta. Se toma la remuneración antes de descontar cotizaciones del trabajador y se consideran los pagos que corresponda incluir por la prestación de servicios. Según la <a href="https://www.dt.gob.cl/portal/1628/w3-article-60585.html" target="_blank" rel="noopener">Dirección del Trabajo</a>, por ejemplo, se incluyen la gratificación pagada mes a mes y las asignaciones mensuales de colación y movilización. Se excluyen horas extraordinarias, asignación familiar y beneficios esporádicos o pagados una vez al año, como un aguinaldo anual.</p>
<p>Si tienes <strong>remuneración variable</strong>, por ejemplo por comisiones, el artículo 172 indica usar el promedio de los últimos tres meses calendario. El <a href="https://www.dt.gob.cl/legislacion/1624/w3-article-84625.html" target="_blank" rel="noopener">Dictamen 75/8 de la DT</a> aclara que se refiere a meses con remuneración completa anteriores al mes de término. Una mensualidad cubierta en parte por un subsidio de licencia médica no se toma como si todo hubiera sido remuneración. Antes de promediar, identifica los meses que corresponden y separa en cada liquidación lo que entra y lo que queda fuera. El tope se aplica sobre la base resultante, no a cada comisión por separado.</p>
<p>Una manera de detectar una omisión es pedir el desglose de la base al empleador y compararla línea a línea con las liquidaciones. Si el finiquito usa solo el sueldo base, comprueba si faltan pagos mensuales. Si simplemente copia el total de haberes, comprueba si allí quedaron horas extras. Conviene hacer esa revisión incluso cuando ambas cifras parezcan cercanas: cada diferencia en la base puede repetirse en todas las mensualidades indemnizables, salvo que ambas bases queden por encima del tope.</p>

<h2>Cómo funcionan los dos topes</h2>
<p><strong>Tope en pesos:</strong> multiplica 90 por el valor de la UF del <strong>último día del mes anterior al pago</strong>, tal como indica el <a href="https://www.dt.gob.cl/portal/1628/w3-article-60604.html" target="_blank" rel="noopener">artículo 172, explicado por la DT</a>. Compara esa cifra con la base mensual y usa la menor. Si te despidieron en octubre y te pagan en noviembre, la fecha de referencia es el 31 de octubre. No uses la UF del día en que firmaste, la del día en que haces la simulación ni la del último día hábil si no coincide con el último día del mes.</p>
<p><strong>Tope de antigüedad:</strong> el artículo 163 reconoce 30 días de remuneración por cada año de servicio continuo al mismo empleador y por la fracción <strong>superior a seis meses</strong>. Por eso cinco años y seis meses exactos se cuentan como cinco, mientras que cinco años, seis meses y un día se cuentan como seis. Esto no elimina el requisito inicial de un año de contrato: una persona con solo ocho meses de servicio no adquiere por redondeo el derecho a esta indemnización legal. En la regla general, el máximo son 330 días de remuneración, equivalentes a 11 mensualidades.</p>
<p>El límite de antigüedad tiene una excepción histórica: el <a href="https://www.dt.gob.cl/consultas/1613/w3-article-60600.html" target="_blank" rel="noopener">artículo 7 transitorio</a> excluye del tope de 330 días a quienes fueron contratados antes del 14 de agosto de 1981 y tenían su contrato vigente al 1 de diciembre de 1990, si se cumplen las demás condiciones. La DT <a href="https://www.dt.gob.cl/legislacion/1624/w3-article-86852.html" target="_blank" rel="noopener">aclara que el límite mensual de 90 UF sí se aplica</a> a la indemnización legal de esos contratos. Si tu contrato entra en ese régimen o tienes un pacto más favorable, no tomes el resultado de una simulación de la regla general como tu liquidación.</p>

<h2>Ejemplos en pesos con y sin tope</h2>
<p>Supón que el pago se hace en noviembre de 2026. El <a href="https://www.sii.cl/valores_y_fechas/uf/uf2026.htm" target="_blank" rel="noopener">SII registra una UF de $41.247,63 para el 31 de octubre de 2026</a>. Al multiplicarla por 90, el límite mensual es de <strong>$3.712.286,70</strong>. Los ejemplos siguientes suponen término por el artículo 161, sin pacto especial. Muestran solo la indemnización por años de servicio, antes de cualquier imputación del Seguro de Cesantía, y redondean el resultado al peso al final.</p>
<table>
<caption>Indemnización legal estimada para un pago en noviembre de 2026</caption>
<thead><tr><th scope="col">Base mensual antes del tope</th><th scope="col">Antigüedad</th><th scope="col">Cálculo</th><th scope="col">Indemnización estimada</th></tr></thead>
<tbody>
<tr><td>$1.200.000</td><td>5 años y 6 meses exactos</td><td>$1.200.000 × 5</td><td>$6.000.000</td></tr>
<tr><td>$4.500.000</td><td>5 años y 7 meses</td><td>$3.712.286,70 × 6</td><td>$22.273.720</td></tr>
<tr><td>$4.500.000</td><td>13 años</td><td>$3.712.286,70 × 11</td><td>$40.835.154</td></tr>
</tbody>
</table>
<p>En el primer caso no se reduce el sueldo por el tope de UF: solo importa no sumar un año por los seis meses exactos. En el segundo, la fracción sí agrega un año, pero ese año se paga con la misma base topeada que los demás. En el tercero actúan ambos límites: no se usan los $4.500.000 completos ni se pagan las 13 mensualidades. Si cambia el mes de pago, puede cambiar la cifra en pesos del segundo y tercer caso sin que cambie la antigüedad.</p>
<p>La tabla también sirve para revisar el efecto de cada tope por separado. Si tu base mensual ya está por debajo de 90 UF, cambiar la fecha de la UF no debería reducirla mientras siga bajo el nuevo límite. Si lo que cambia es la antigüedad y ya alcanzaste los 330 días de remuneración, en la regla general esa diferencia no aumenta esta partida.</p>

<h2>Por qué la indemnización y el total del finiquito pueden ser distintos</h2>
<p>En un despido por necesidades de la empresa, si no se dio aviso con al menos 30 días de anticipación, corresponde además la <strong>indemnización sustitutiva del aviso previo</strong>. La <a href="https://www.dt.gob.cl/portal/1628/w3-article-60604.html" target="_blank" rel="noopener">DT confirma</a> que el mismo límite de 90 UF rige para la base de este pago. No es un año adicional de antigüedad: es una partida separada, equivalente a una remuneración mensual para estos efectos. El finiquito también puede incluir vacaciones pendientes o proporcionales y remuneraciones adeudadas.</p>
<p>En un término por el artículo 161, el empleador puede imputar a la indemnización por años de servicio la parte de la Cuenta Individual de Cesantía formada con sus aportes, en los términos que <a href="https://www.dt.gob.cl/consultas/1613/w3-article-95307.html" target="_blank" rel="noopener">explica la Dirección del Trabajo</a>. La Administradora de Fondos de Cesantía (AFC) determina el monto; no se trata de descontar todo el saldo de tu cuenta ni de restar tus propias cotizaciones. Si aparece esta rebaja, pide el certificado que la respalda y compárala con la línea específica de indemnización por años de servicio, no con el total de haberes del finiquito.</p>

<h2>Qué revisar antes de firmar</h2>
<ol>
<li><strong>Carta y contrato:</strong> comprueba la causal, las fechas de inicio y término y si hay un pacto de indemnización. Cuenta la fracción con las fechas, sobre todo si quedaste cerca de los seis meses.</li>
<li><strong>Liquidaciones:</strong> verifica qué pagos entraron en la base y, si tu remuneración es variable, qué meses se promediaron. Evita sumar por segunda vez un concepto ya incluido.</li>
<li><strong>Mes de pago:</strong> verifica la fecha de la UF usada en el tope. Si el cálculo se hizo antes de un cambio de mes pero el pago se hará después, vuelve a revisar la fecha de referencia.</li>
<li><strong>Desglose del finiquito:</strong> distingue indemnización por años, aviso previo, vacaciones, remuneraciones adeudadas y eventual imputación de AFC. Si alguna partida no cuadra, pide que te expliquen cómo se obtuvo antes de aceptar la liquidación.</li>
</ol>
<p>La <a href="/calculadoras/calculadora-indemnizacion-anos-servicio">calculadora de indemnización por años de servicio</a> permite estimar la regla general y separar los años de servicio del aviso previo. La herramienta usa su propia UF de referencia: si esa fecha no coincide con el último día del mes anterior al pago, verifica el tope manualmente con la UF de la fecha legal. Y si tu antigüedad supera los seis meses por días y no por un mes completo, comprueba el cómputo por fechas: la herramienta recibe años y meses, no días.</p>
<p>Si te presentan un finiquito con una diferencia que no se resuelve al revisar el cálculo, la <a href="https://www.dt.gob.cl/portal/1626/w3-article-96287.html" target="_blank" rel="noopener">DT explica cómo dejar una reserva de derechos</a> sobre los conceptos discutidos. Para revisar el trámite, consulta los <a href="/guias/finiquito-laboral-chile#plazos-legales">plazos de la guía de finiquito laboral</a>.</p>

<aside class="callout callout--warning"><div class="callout__body"><strong>Alcance de la estimación</strong><p>Este artículo es informativo y no reemplaza la asesoría laboral. Si hay una causal discutida, un pacto especial o dudas sobre la antigüedad reconocida, consulta a la Dirección del Trabajo o busca asesoría antes de firmar.</p></div></aside>
`,
  },
  {
    slug: 'aguinaldo-navidad-2026-sector-publico',
    embedCalculatorId: 'aguinaldo',
    title:
      'Aguinaldo de Navidad 2026 sector público: monto vigente, quiénes lo reciben y cuándo se paga',
    description:
      'El aguinaldo de Navidad 2026 del sector público es de $74.481 si la remuneración líquida de noviembre es de hasta $1.109.276 y de $39.399 si la supera (Ley 21.866). Requisitos, tope de $3.673.343 y qué hacer si ya te pagaron menos.',
    date: '2026-11-16',
    updatedAt: '2026-12-30',
    category: 'laboral',
    readingTime: 9,
    relatedGuia: 'sueldo-liquido-chile',
    keywords: [
      'aguinaldo navidad 2026 sector público',
      'aguinaldo navidad funcionarios públicos 2026',
      'monto aguinaldo navidad 2026',
      'ley 21.724 aguinaldo',
      'aguinaldo navidad $74.481',
      'ley 21.866 aguinaldo',
      'cuándo pagan aguinaldo navidad 2026',
    ],
    relatedCalculators: ['calculadora-aguinaldo', 'calculadora-sueldo-liquido'],
    content: `<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">📅</span><div class="callout__body"><strong>Registro Navidad 2026 (Ley 21.866):</strong><p>Para el reajuste, bono de vacaciones (enero 2027), escolaridad y aguinaldo de Fiestas Patrias 2027 ($95.899/$66.573), revisa el <a href="/blog/reajuste-sector-publico-2027-bono-termino-conflicto">detalle completo de la Ley 21.866 para 2027</a>.</p></div></aside>
<p class="article-lead">Los funcionarios públicos de planta y a contrata tienen derecho a un <strong>aguinaldo de Navidad</strong> que se paga en diciembre. Para 2026 es de <strong>$74.481</strong> si tu remuneración líquida de noviembre fue igual o inferior a <strong>$1.109.276</strong>, y de <strong>$39.399</strong> si la superó. No es imponible ni tributable, y no lo recibe quien tenga remuneraciones brutas permanentes sobre <strong>$3.673.343</strong>.</p>
<p>Son los montos de la <a href="https://www.diariooficial.interior.gob.cl/publicaciones/2026/12/24/44632-B/01/2924757.pdf" target="_blank" rel="noopener">Ley 21.866</a>, publicada en el Diario Oficial el 24 de diciembre de 2026. Si tu servicio te pagó antes con los anteriores, de $71.206 o $37.666, <a href="#diferencia">te falta una diferencia</a>. La misma ley trae el bono de término de conflicto: revísalo en el artículo sobre el <a href="/blog/reajuste-sector-publico-2027-bono-termino-conflicto">reajuste del sector público 2027</a>.</p>
<p>Este texto trata del aguinaldo de los trabajadores activos del sector público. El de jubilados y pensionados del IPS es un beneficio distinto, con otros montos y otro procedimiento: lo explicamos en el artículo sobre el <a href="/blog/aguinaldo-navidad-pensionados-2026">aguinaldo de Navidad 2026 para pensionados</a>.</p>

<h2>Por qué hay un monto vigente para 2026</h2>
<p>Hasta 2024 el aguinaldo de Navidad del sector público se concedía año a año en cada ley de reajuste. La <a href="https://www.bcn.cl/leychile/navegar?idNorma=1209939" target="_blank" rel="noopener">Ley 21.724</a> cambió eso: su artículo 2 concede el aguinaldo a quienes trabajen en las entidades señaladas "al 1 de diciembre de cada anualidad", y la <a href="https://www.bcn.cl/historiadelaley/historia-de-la-ley/vista-expandida/8359/" target="_blank" rel="noopener">historia de la ley</a> en la Biblioteca del Congreso Nacional consigna que el beneficio pasó a tener carácter permanente.</p>
<p>La <a href="https://www.bcn.cl/leychile/navegar?idNorma=1221118" target="_blank" rel="noopener">Ley 21.806</a> (Diario Oficial del 5 de febrero de 2026) modificó ese artículo: cambió la referencia de 2024 a 2025 y reemplazó los montos. La <a href="https://www.diariooficial.interior.gob.cl/publicaciones/2026/12/24/44632-B/01/2924757.pdf" target="_blank" rel="noopener">Ley 21.866</a> volvió a hacerlo para 2026.</p>
<div class="table-responsive"><table>
<thead><tr><th>Concepto</th><th>Navidad 2024 (Ley 21.724)</th><th>Navidad 2025 (Ley 21.806)</th><th>Navidad 2026 (Ley 21.866)</th></tr></thead>
<tbody>
<tr><td>Umbral de remuneración líquida de noviembre</td><td>$1.025.622</td><td>$1.060.493</td><td>$1.109.276</td></tr>
<tr><td>Monto si la líquida es igual o inferior al umbral</td><td>$68.865</td><td>$71.206</td><td><strong>$74.481</strong></td></tr>
<tr><td>Monto si la líquida supera el umbral</td><td>$36.427</td><td>$37.666</td><td><strong>$39.399</strong></td></tr>
</tbody>
</table></div>
<p>La Ley 21.866 cambió en ese artículo «año 2025» por «año 2026». Por eso los nuevos valores rigen para el aguinaldo de esta Navidad, aunque la ley se publicó el 24 de diciembre.</p>

<h2>Quiénes lo reciben</h2>
<p>El artículo 2 de la Ley 21.724 alcanza a las trabajadoras y los trabajadores que al <strong>1 de diciembre</strong> desempeñen cargos de planta o a contrata en las entidades regidas por la escala única (decreto ley 249 de 1974) y por otros estatutos que enumera. Entre ellos:</p>
<ul>
<li>Entidades regidas por la escala única del decreto ley 249 de 1974 y por los decretos leyes 3.058 de 1979 y 3.551 de 1981.</li>
<li>Personal regido por el DFL 1 (G) de 1997 del Ministerio de Defensa, el DFL 2 (I) de 1968 del Ministerio del Interior y el estatuto del personal de la Policía de Investigaciones.</li>
<li>Personal de los Tribunales Tributarios y Aduaneros, del Servicio de Biodiversidad y Áreas Silvestres Protegidas y del Servicio Nacional Forestal.</li>
<li>Trabajadores de Astilleros y Maestranzas de la Armada, Fábricas y Maestranzas del Ejército y ENAER.</li>
<li>Asistentes y profesionales de la educación de los Servicios Locales de Educación Pública.</li>
<li>Trabajadores de empresas y entidades del Estado que no negocian colectivamente y cuyas remuneraciones se fijan por ley o decreto.</li>
</ul>
<p>Los artículos 3, 5 y 6 extienden el aguinaldo, en los mismos términos, a:</p>
<ul>
<li>Trabajadores de las universidades estatales (Ley 21.094).</li>
<li>Directores, educadoras de párvulos y asistentes de jardines infantiles financiados por JUNJI vía transferencia de fondos.</li>
<li>Trabajadores de sectores de la Administración traspasados a las municipalidades.</li>
<li>Trabajadores de colegios particulares subvencionados (DFL 2 de 1998) y de liceos técnico-profesionales administrados según el decreto ley 3.166.</li>
<li>Trabajadores de instituciones colaboradoras del Servicio Nacional de Menores o su continuador y de las Corporaciones de Asistencia Judicial.</li>
</ul>
<p>La lista exacta y sus condiciones están en el texto de la ley. Si trabajas a honorarios en un servicio público no tienes cargo de planta ni a contrata, por lo que el artículo 2 no te incluye. Revisa tu convenio y consulta a tu unidad de personal.</p>

<h2>Cuánto te corresponde: la regla de noviembre</h2>
<p>El monto depende de tu <strong>remuneración líquida de noviembre</strong>. La ley la define como el total de las remuneraciones de carácter permanente de ese mes, excluidas las bonificaciones, asignaciones y bonos asociados al desempeño individual, colectivo o institucional, con la sola deducción de impuestos y cotizaciones previsionales obligatorias.</p>
<ol class="steps">
<li><strong>Toma tu liquidación de noviembre.</strong> Considera solo las remuneraciones permanentes.</li>
<li><strong>Excluye los bonos por desempeño.</strong> No cuentan para el umbral.</li>
<li><strong>Descuenta impuesto y cotizaciones obligatorias.</strong> No descuentes préstamos, cuotas sindicales u otros descuentos voluntarios.</li>
<li><strong>Compara con $1.109.276.</strong> Igual o menos: $74.481. Más: $39.399.</li>
</ol>
<div class="numeric-example"><div class="numeric-example__title">Tres casos hipotéticos con los montos de 2026</div><ul><li>Técnico con remuneración líquida permanente de noviembre de $980.000: recibe $74.481.</li><li>Profesional con remuneración líquida permanente de noviembre de $1.400.000: recibe $39.399.</li><li>Profesional con remuneraciones brutas permanentes de $3.800.000: no recibe aguinaldo, porque supera el tope de $3.673.343.</li></ul><span class="total">El aguinaldo no tiene descuentos</span></div>

<h2>El tope de $3.673.343</h2>
<p>El artículo 19 de la Ley 21.724, modificado por la Ley 21.866, establece que solo tienen derecho al aguinaldo de Navidad quienes tengan remuneraciones brutas de carácter permanente iguales o inferiores a <strong>$3.673.343</strong> en el mes que corresponda, excluidas las bonificaciones, asignaciones o bonos asociados al desempeño. Aquí la referencia es la remuneración bruta, no la líquida.</p>

<h2>Cuándo y cómo se paga</h2>
<p>La ley dispone que el aguinaldo de Navidad "se pagará en diciembre de cada año". No fija un día: cada servicio lo paga, normalmente, junto con la remuneración de diciembre. En los casos de los artículos 3, 5 y 6 (universidades, jardines VTF, traspasados, colegios subvencionados, colaboradores y CAJ), el pago lo hace el respectivo empleador, que recibe los fondos del ministerio correspondiente.</p>
<p>Otros detalles del texto vigente:</p>
<ul>
<li><strong>No es imponible ni tributable</strong> y no está afecto a descuento alguno (artículo 10).</li>
<li><strong>Con licencia médica</strong> también se recibe: el monto se determina según la última remuneración mensual percibida (artículo 11).</li>
<li><strong>Cobro indebido:</strong> quien perciba maliciosamente el aguinaldo debe restituir quintuplicada la cantidad recibida en exceso (artículo 12).</li>
</ul>

<h2 id="diferencia">Si ya te pagaron el monto anterior</h2>
<p>Si tu servicio pagó el aguinaldo antes de que saliera la ley, compara tu liquidación:</p>
<div class="table-responsive"><table>
<thead><tr><th>Tu líquido de noviembre</th><th>Monto anterior</th><th>Monto nuevo</th><th>Te falta</th></tr></thead>
<tbody>
<tr><td>Hasta $1.060.493</td><td>$71.206</td><td>$74.481</td><td><strong>$3.275</strong></td></tr>
<tr><td>Entre $1.060.494 y $1.109.276</td><td>$37.666</td><td>$74.481</td><td><strong>$36.815</strong></td></tr>
<tr><td>Sobre $1.109.276</td><td>$37.666</td><td>$39.399</td><td><strong>$1.733</strong></td></tr>
</tbody>
</table></div>
<p>Pregunta en tu servicio cuándo pagará la diferencia. El año pasado ocurrió lo mismo: la Ley 21.806 actualizó el aguinaldo de 2025 y se publicó el 5 de febrero de 2026.</p>

<h2>Qué revisar en tu liquidación</h2>
<p>El aguinaldo no se calcula sobre tu sueldo bruto del mes: depende de la remuneración líquida de noviembre y de los topes de la ley. Conviene hacer esta revisión con tu liquidación de noviembre:</p>
<ol class="steps">
<li><strong>Separa lo permanente de lo transitorio.</strong> La base son las remuneraciones de carácter permanente del mes; los bonos por desempeño individual, colectivo o institucional no cuentan para el umbral.</li>
<li><strong>Calcula la líquida como la ley la define.</strong> Descuenta solo impuestos y cotizaciones previsionales obligatorias; los préstamos, cuotas sindicales y otros descuentos voluntarios no se restan.</li>
<li><strong>Compara con $1.109.276.</strong> Si la líquida es igual o menor, el aguinaldo es $74.481; si la supera, $39.399.</li>
<li><strong>Revisa el tope bruto.</strong> Si tus remuneraciones brutas permanentes superan $3.673.343, no hay aguinaldo aunque la líquida quede bajo el umbral.</li>
<li><strong>Confirma la fecha de pago.</strong> La ley fija diciembre, no un día exacto: normalmente llega junto con la remuneración de ese mes, sin descuentos.</li>
</ol>
<p>Si llegas a diciembre con licencia médica, el artículo 11 de la Ley 21.724 dispone que también tienes derecho al aguinaldo, calculado con la última remuneración mensual percibida. Y si tu empleador no paga el aguinaldo o paga un monto distinto al que te corresponde, guarda tu liquidación de noviembre y de diciembre como respaldo antes de hacer el reclamo por el canal de tu institución.</p>

<h2>Diferencias con otros aguinaldos de diciembre</h2>
<table>
<thead><tr><th>Beneficio</th><th>Quién</th><th>Base legal</th></tr></thead>
<tbody>
<tr><td>Aguinaldo de Navidad sector público</td><td>Funcionarios de planta y contrata al 1 de diciembre, y los trabajadores de los artículos 3, 5 y 6</td><td>Ley 21.724, art. 2 (montos de la Ley 21.866)</td></tr>
<tr><td>Aguinaldo de Navidad pensionados</td><td>Pensionados IPS, PGU y otros regímenes</td><td>Ley de reajuste respectiva; ver <a href="/blog/aguinaldo-navidad-pensionados-2026">artículo de pensionados</a></td></tr>
<tr><td>Aguinaldo en el sector privado</td><td>Solo si está pactado</td><td>Contrato, convenio colectivo o práctica reiterada</td></tr>
</tbody>
</table>
<p>En el sector privado no existe un aguinaldo de Navidad obligatorio por ley. Si tu contrato lo establece, puedes estimarlo con la <a href="/calculadoras/calculadora-aguinaldo">calculadora de aguinaldo</a>.</p>

<h2>Fuentes consultadas</h2>
<p>Contenido verificado el 16 de noviembre de 2026 con el texto vigente de la <a href="https://www.bcn.cl/leychile/navegar?idNorma=1209939" target="_blank" rel="noopener">Ley 21.724</a> (artículos 2, 3, 5, 6, 7, 10, 11, 12 y 19), la <a href="https://www.bcn.cl/leychile/navegar?idNorma=1221118" target="_blank" rel="noopener">Ley 21.806</a> y la <a href="https://www.bcn.cl/historiadelaley/historia-de-la-ley/vista-expandida/8359/" target="_blank" rel="noopener">historia de la Ley 21.724</a> de la Biblioteca del Congreso Nacional. Montos de 2026 verificados el 25 de diciembre con la <a href="https://www.diariooficial.interior.gob.cl/publicaciones/2026/12/24/44632-B/01/2924757.pdf" target="_blank" rel="noopener">Ley 21.866 en el Diario Oficial</a> (CVE 2924757).</p>
<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">ℹ️</span><div class="callout__body"><strong>Ten en cuenta</strong><p>Artículo informativo. Los montos corresponden a la Ley 21.866, publicada el 24 de diciembre de 2026. Tu unidad de personal es la que determina el pago.</p></div></aside>
<p>Para profundizar en cómo se calcula una remuneración líquida, revisa la <a href="/guias/sueldo-liquido-chile">guía de sueldo líquido</a>.</p>`,
    sources: [
      {
        label: 'Ley Chile — Ley 21.724 (texto vigente)',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1209939',
      },
      {
        label: 'Ley Chile — Ley 21.806',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1221118',
      },
      {
        label: 'BCN — Historia de la Ley 21.724',
        url: 'https://www.bcn.cl/historiadelaley/historia-de-la-ley/vista-expandida/8359/',
      },
      {
        label: 'Diario Oficial — Ley 21.866, artículo 2 (24 de diciembre de 2026)',
        url: 'https://www.diariooficial.interior.gob.cl/publicaciones/2026/12/24/44632-B/01/2924757.pdf',
      },
    ],
  },
  {
    slug: 'boleta-honorarios-retencion-15-25-2026',
    title: `Retención de boleta de honorarios 2027: ${tasaHonorarios(getRetencionHonorarios(2027))} y calendario hasta el ${tasaHonorarios(getRetencionHonorarios(2028))} de 2028`,
    description: `Desde enero de 2027 la retención de las boletas de honorarios es ${tasaHonorarios(getRetencionHonorarios(2027))} y sube a ${tasaHonorarios(getRetencionHonorarios(2028))} en 2028 (Ley 21.133). Qué financia, cuánto cambia tu líquido año a año y cómo ajustar tus tarifas.`,
    date: '2026-11-16',
    updatedAt: '2026-11-18',
    category: 'impuestos',
    readingTime: 9,
    relatedGuia: 'iva-boleta-honorarios-chile',
    embedCalculatorId: 'boleta-honorarios',
    keywords: [
      'retención boleta honorarios 2027',
      `boleta honorarios ${tasaHonorarios(getRetencionHonorarios(2027))}`,
      `retención honorarios 2027 ${tasaHonorarios(getRetencionHonorarios(2027))}`,
      `retención honorarios 2028 ${tasaHonorarios(getRetencionHonorarios(2028))}`,
      'ley 21.133 calendario retención',
      'cuánto me retienen boleta honorarios',
    ],
    relatedCalculators: ['calculadora-boleta-honorarios', 'calculadora-cotizacion-independientes'],
    content: `<p class="article-lead">Si emites boletas de honorarios, desde el 1 de enero de 2027 te retendrán el <strong>${tasaHonorarios(getRetencionHonorarios(2027))}</strong> del monto bruto. No es el último cambio: la <strong>Ley 21.133</strong> fijó un calendario que lleva la retención a <strong>${tasaHonorarios(getRetencionHonorarios(2027))} en 2027</strong> y a <strong>${tasaHonorarios(getRetencionHonorarios(2028))} en 2028</strong>. Cada alza reduce lo que recibes al momento del pago, aunque esa plata no se pierde: financia tus cotizaciones de seguridad social y tu impuesto anual, y lo que sobra vuelve en la devolución de la Operación Renta.</p>
<p>Este artículo se concentra en el calendario y en sus efectos prácticos: cuánto cambia el líquido año a año, cómo ajustar una tarifa y qué revisar para las emisiones de 2027. Para el paso a paso de emisión, gastos presuntos y anulaciones, revisa nuestra <a href="/blog/boleta-honorarios-completo">guía completa de boleta de honorarios</a>. Datos verificados al 18 de noviembre de 2026 en el SII y en la Subsecretaría de Previsión Social.</p>

<h2>El calendario oficial: de ${tasaHonorarios(getRetencionHonorarios(2025))} a ${tasaHonorarios(getRetencionHonorarios(2028))}</h2>
<p>El <a href="https://www.sii.cl/destacados/boletas_honorarios/" target="_blank" rel="noopener">Servicio de Impuestos Internos</a> informa que, según la Ley 21.133, desde el 1 de enero de 2026 la retención pasó de ${tasaHonorarios(getRetencionHonorarios(2025))} a ${tasaHonorarios(getRetencionHonorarios(2026))}, y que sube de forma escalonada hasta llegar a ${tasaHonorarios(getRetencionHonorarios(2028))} en 2028. La <a href="https://previsionsocial.gob.cl/ley-honorarios/preguntas-frecuentes/" target="_blank" rel="noopener">Subsecretaría de Previsión Social</a> describe el mecanismo: desde 2020 la retención aumenta 0,75 puntos porcentuales por año durante ocho años y 1 punto el noveno año.</p>
<table>
<thead><tr><th>Año de emisión</th><th>Retención</th><th>Cambio respecto del año anterior</th></tr></thead>
<tbody>
<tr><td>2025</td><td>${tasaHonorarios(getRetencionHonorarios(2025))}</td><td>—</td></tr>
<tr><td><strong>2026</strong></td><td><strong>${tasaHonorarios(getRetencionHonorarios(2026))}</strong></td><td>+0,75 puntos</td></tr>
<tr><td>2027</td><td>${tasaHonorarios(getRetencionHonorarios(2027))}</td><td>+0,75 puntos</td></tr>
<tr><td>2028</td><td>${tasaHonorarios(getRetencionHonorarios(2028))}</td><td>+1 punto</td></tr>
</tbody>
</table>
<p>La tasa que se aplica es la del año en que se emite la boleta. Una boleta emitida el 30 de diciembre de 2026 lleva ${tasaHonorarios(getRetencionHonorarios(2026))}; una emitida el 4 de enero de 2027, ${tasaHonorarios(getRetencionHonorarios(2027))}, aunque el servicio se haya prestado en diciembre. El SII indica que, si emites en sii.cl, la aplicación calcula automáticamente la retención vigente.</p>

<h2>Por qué sube la retención</h2>
<p>La Ley 21.133 incorporó a los trabajadores independientes que emiten boletas de honorarios a la seguridad social. En lugar de pagar cotizaciones mes a mes, el sistema funciona así, según la Subsecretaría de Previsión Social:</p>
<ol class="steps">
<li><strong>Durante el año</strong> quien te paga retiene el porcentaje vigente y lo entera al Fisco.</li>
<li><strong>Antes de la Operación Renta</strong> el SII determina las cotizaciones que te corresponden con la información de las instituciones previsionales.</li>
<li><strong>En la Operación Renta</strong> la Tesorería General de la República paga esas cotizaciones a tu AFP, salud y demás instituciones, con cargo al monto que tenías disponible para la devolución.</li>
<li><strong>Lo que queda</strong>, después de impuesto y cotizaciones, se devuelve. Si no alcanza, puede quedar un saldo por pagar.</li>
</ol>
<p>La Subsecretaría lo resume así: con el alza de la retención, cada año aumenta también el monto de cotizaciones pagadas con esas retenciones. Una retención más alta no significa un impuesto más alto: significa que una parte mayor de tus obligaciones anuales se paga por adelantado.</p>

<h2>Cuánto cambia tu líquido, año a año</h2>
<div class="numeric-example"><div class="numeric-example__title">Boleta por $1.000.000 bruto</div><ul><li>2025 (${tasaHonorarios(getRetencionHonorarios(2025))}): retención $145.000, líquido $855.000.</li><li>2026 (${tasaHonorarios(getRetencionHonorarios(2026))}): retención $152.500, líquido $847.500.</li><li>2027 (${tasaHonorarios(getRetencionHonorarios(2027))}): retención $160.000, líquido $840.000.</li><li>2028 (${tasaHonorarios(getRetencionHonorarios(2028))}): retención $170.000, líquido $830.000.</li></ul><span class="total">Entre 2026 y 2028 el líquido baja $17.500 por cada millón bruto</span></div>
<p>Si emites una boleta de $1.000.000 cada mes, el líquido anual pasa de $10.170.000 en 2026 a $9.960.000 en 2028: $210.000 menos en el bolsillo durante el año, que quedan como retención para la Operación Renta siguiente.</p>

<h2>Si cobras un líquido fijo: cuánto bruto debes emitir</h2>
<p>Muchos independientes acuerdan con el cliente un monto "líquido". En ese caso, cada alza obliga a emitir una boleta bruta mayor. La fórmula es dividir el líquido por (1 − tasa):</p>
<table>
<thead><tr><th>Año</th><th>Retención</th><th>Bruto para recibir $1.000.000 líquido</th></tr></thead>
<tbody>
<tr><td>2025</td><td>${tasaHonorarios(getRetencionHonorarios(2025))}</td><td>$1.169.591</td></tr>
<tr><td>2026</td><td>${tasaHonorarios(getRetencionHonorarios(2026))}</td><td>$1.179.941</td></tr>
<tr><td>2027</td><td>${tasaHonorarios(getRetencionHonorarios(2027))}</td><td>$1.190.476</td></tr>
<tr><td>2028</td><td>${tasaHonorarios(getRetencionHonorarios(2028))}</td><td>$1.204.819</td></tr>
</tbody>
</table>
<p>Valores redondeados al peso. Al emitir, la retención se calcula sobre el bruto y puede haber diferencias de un peso por redondeo. Si tu contrato fija un bruto, el cliente no paga más y tú recibes menos; si fija un líquido, el costo para el cliente sube cada enero. Conviene dejar escrito cuál de las dos cosas se pactó antes de que empiece 2027. La <a href="/calculadoras/calculadora-boleta-honorarios">calculadora de boleta de honorarios</a> hace la conversión en ambos sentidos.</p>

<h2>Qué pasa con tus cotizaciones</h2>
<p>Según la Subsecretaría de Previsión Social, los independientes cotizan anualmente sobre una renta imponible equivalente al <strong>80 % de sus honorarios brutos</strong> del año anterior. Esa renta imponible no puede ser inferior a cuatro ingresos mínimos mensuales ni superior a 12 veces el tope imponible mensual.</p>
<p>En el período transitorio existen dos modalidades:</p>
<ul>
<li><strong>Cobertura completa:</strong> se cotiza sobre el 100 % de la renta imponible anual para salud, pensiones y los seguros sociales.</li>
<li><strong>Cobertura parcial:</strong> para 2026, salud y pensiones se cotizan sobre el 80 % de la renta imponible anual; el seguro de accidentes del trabajo, el Seguro SANNA y el Seguro de Invalidez y Sobrevivencia se cotizan sobre el 100 %.</li>
</ul>
<p>La cobertura tiene un desfase que conviene entender: con los honorarios de 2026 se pagan cotizaciones en la Operación Renta 2027, y las prestaciones quedan vigentes entre el 1 de julio de 2027 y el 30 de junio de 2028. Para estimar cuánto se descontará de tu devolución, usa la <a href="/calculadoras/calculadora-cotizacion-independientes">calculadora de cotización de independientes</a>.</p>

<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">ℹ️</span><div class="callout__body"><strong>Un error frecuente</strong><p>El ${tasaHonorarios(getRetencionHonorarios(2027))} de 2027 no se reparte mes a mes entre AFP, Fonasa y mutual. Es una retención única que se entera al Fisco y se imputa en la Operación Renta. El cálculo de cotizaciones lo hace el SII sobre la renta imponible anual, no sobre cada boleta.</p></div></aside>

<h2>Quién retiene y quién no</h2>
<p>Si quien recibe la boleta está obligado a retener, descuenta el porcentaje, te paga el líquido y entera la retención. Si no retiene, recibes el bruto y eres tú quien debe declarar y pagar el mismo porcentaje como pago provisional mensual (PPM) en el Formulario 29. En ambos casos la tasa de 2027 es ${tasaHonorarios(getRetencionHonorarios(2027))}. Las reglas sobre quién retiene, junto con el caso de las boletas de terceros, están desarrolladas en la <a href="/guias/iva-boleta-honorarios-chile">guía de IVA y boleta de honorarios</a>.</p>

<h2>Qué revisar para emitir en 2027</h2>
<ol class="steps">
<li><strong>Revisa tus contratos.</strong> Identifica si pactaste montos brutos o líquidos y cuál será el efecto de pasar a ${tasaHonorarios(getRetencionHonorarios(2027))}.</li>
<li><strong>Actualiza tus tarifas.</strong> Si cobras un líquido fijo, en 2027 necesitas emitir cerca de 0,9 % más bruto que en 2026 para recibir lo mismo.</li>
<li><strong>Proyecta tu Operación Renta 2027.</strong> Suma las retenciones de 2026 y compáralas con lo que te corresponde pagar de impuesto y cotizaciones. La devolución puede ser menor de lo que esperas si tus honorarios subieron.</li>
<li><strong>Revisa tu cobertura.</strong> Si necesitas licencias médicas o protección maternal, verifica que tu cotización cubra el período en que la vas a usar.</li>
<li><strong>Mantén orden mensual.</strong> Revisa en sii.cl tus boletas emitidas y las retenciones informadas por tus clientes.</li>
</ol>

<h2>Cómo preparar un presupuesto de 2027 sin confundir bruto y líquido</h2>
<p>Considera este caso hipotético: una diseñadora acuerda entregar un proyecto por $1.000.000 bruto y emite la boleta en enero de 2027. Con la tasa de ${tasaHonorarios(getRetencionHonorarios(2027))}, el receptor obligado a retener le paga $840.000 y entera $160.000 al Fisco. No hay un segundo descuento previsional sobre esos $840.000 al momento de emitir. Eso tampoco significa que la declaración anual vaya a terminar necesariamente con devolución: el anticipo y la obligación final son cálculos distintos.</p>
<p>Si la misma diseñadora necesita recibir $1.000.000 disponible por ese trabajo, debe negociar un bruto de aproximadamente $1.190.476 para 2027. La diferencia no es un recargo de IVA ni una comisión del cliente. Es el efecto de reconstruir un monto antes de retención desde una meta líquida. Sumar simplemente ${tasaHonorarios(getRetencionHonorarios(2027))} al líquido no produce el mismo resultado: sobre un bruto de $1.160.000, la retención de $185.600 deja $974.400, menos del millón buscado.</p>
<p>Para comparar propuestas, escribe en la cotización el año de emisión previsto, el monto bruto, la tasa de ese año y el líquido estimado. Si el trabajo cruza diciembre y enero, revisa el tratamiento de cada documento antes de facturar o emitir la boleta. No cambies una fecha para forzar otra tasa. El ejemplo de calendario sirve para presupuestar y revisar el documento, no para sustituir las reglas del SII sobre cuándo corresponde emitirlo.</p>
<p>Quien recibe el bruto porque el cliente no está obligado a retener también necesita distinguir caja de ingreso disponible. En el ejemplo de un millón bruto de 2027, recibir el millón completo en la cuenta no elimina el PPM de $160.000. Reservar ese monto evita confundir un anticipo tributario pendiente con dinero libre para gastos personales. La declaración mensual y la posterior liquidación anual siguen siendo obligaciones diferentes.</p>
<h2>Qué cambia en 2028 y qué no puedes deducir de la tasa</h2>
<p>El calendario oficial llega a ${tasaHonorarios(getRetencionHonorarios(2028))} en 2028. Mantener el mismo millón bruto deja entonces $830.000 líquidos, $10.000 menos que en 2027. Si el acuerdo es por un millón líquido, el bruto aproximado sube desde $1.190.476 a $1.204.819. Son comparaciones nominales del mismo servicio: no incorporan inflación, reajustes de contrato ni cambios en tus costos.</p>
<p>La última tasa del calendario no permite anticipar cuánto recibirás de devolución ni cuál será tu pensión. Para eso hacen falta antecedentes personales y las reglas aplicables a la declaración correspondiente. Conserva tus boletas, certificados de retención y comprobantes de PPM; compara después esos registros con la información propuesta por el SII. Si hay diferencias, identifica primero el documento y el período involucrado antes de concluir que la tasa fue aplicada incorrectamente.</p>
<h2>Preguntas frecuentes</h2>
<h3>¿Desde cuándo se aplica el ${tasaHonorarios(getRetencionHonorarios(2027))}?</h3>
<p>Desde el 1 de enero de 2027, según el calendario de la Ley 21.133 publicado por el SII. Hasta el 31 de diciembre de 2026 la tasa del calendario es ${tasaHonorarios(getRetencionHonorarios(2026))}. La siguiente etapa es ${tasaHonorarios(getRetencionHonorarios(2028))} desde enero de 2028.</p>
<h3>¿El ${tasaHonorarios(getRetencionHonorarios(2028))} es el último aumento?</h3>
<p>Según el SII y la Subsecretaría de Previsión Social, el ${tasaHonorarios(getRetencionHonorarios(2028))} de 2028 es la meta final del calendario de la Ley 21.133.</p>
<h3>¿Puedo pedir que no me retengan?</h3>
<p>Que se retenga o no depende de si quien recibe la boleta está obligado a retener, no de un acuerdo entre las partes. Si no hay retención, el mismo porcentaje se paga como PPM.</p>
<h3>¿Me devuelven todo lo retenido?</h3>
<p>No necesariamente. La devolución depende de tu impuesto anual y de las cotizaciones que se pagan con cargo a lo retenido. En muchos casos queda un saldo a favor, pero no está garantizado.</p>

<h2>Fuentes consultadas</h2>
<p>Contenido verificado el 18 de noviembre de 2026 en la <a href="https://www.sii.cl/destacados/boletas_honorarios/aumento_gradual.html" target="_blank" rel="noopener">calendario del SII sobre la retención de boletas de honorarios</a> y en las <a href="https://previsionsocial.gob.cl/ley-honorarios/preguntas-frecuentes/" target="_blank" rel="noopener">preguntas frecuentes de la Ley de Honorarios de la Subsecretaría de Previsión Social</a>.</p>
<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">ℹ️</span><div class="callout__body"><strong>Ten en cuenta</strong><p>Artículo informativo. Los ejemplos redondean al peso y no reemplazan la propuesta de declaración del SII ni asesoría tributaria. Edad, afiliación, pensión, ingresos como dependiente y regímenes especiales pueden cambiar tu resultado.</p></div></aside>
<p>Para profundizar en IVA, retenciones y el caso de los independientes, revisa la <a href="/guias/iva-boleta-honorarios-chile">guía de IVA y boleta de honorarios</a>.</p>`,
    sources: [
      {
        label: `SII — Calendario de retención de honorarios, Ley 21.133`,
        url: 'https://www.sii.cl/destacados/boletas_honorarios/',
      },
      {
        label: 'Subsecretaría de Previsión Social — Ley de Honorarios, preguntas frecuentes',
        url: 'https://previsionsocial.gob.cl/ley-honorarios/preguntas-frecuentes/',
      },
    ],
  },
  {
    slug: 'gratificacion-fin-de-ano-2026',
    title:
      'Gratificación legal 2027: 25% y tope 4,75 IMM (DT)',
    description:
      'La gratificación legal del artículo 50 del Código del Trabajo es el 25 % de lo devengado en el año con tope de 4,75 ingresos mínimos. Tope 2026 con el IMM de $553.553, anticipos mensuales, reliquidación y ejemplo con sueldo mínimo.',
    date: '2026-11-16',
    updatedAt: '2026-12-30',
    category: 'laboral',
    readingTime: 9,
    relatedGuia: 'sueldo-liquido-chile',
    embedCalculatorId: 'gratificacion-legal',
    keywords: [
      'gratificación fin de año 2026',
      'gratificación legal 2026',
      'tope gratificación 4,75 IMM 2026',
      'artículo 50 código del trabajo',
      'gratificación sueldo mínimo 2026',
      'reliquidación gratificación diciembre',
    ],
    relatedCalculators: ['calculadora-gratificacion-legal', 'calculadora-sueldo-liquido'],
    content: `<p class="article-lead">Llega diciembre y aparece la pregunta de siempre: ¿me toca gratificación de fin de año? Para la mayoría de los trabajadores del sector privado la respuesta es que ya la están recibiendo, en cuotas, mes a mes. La gratificación legal del <strong>artículo 50 del Código del Trabajo</strong> equivale al <strong>25 % de lo devengado en el año, con un tope de 4,75 ingresos mínimos mensuales (IMM)</strong>. Con el IMM vigente de <strong>$553.553</strong>, el tope anual de 2026 es <strong>$2.629.377</strong> y el tope mensual de los anticipos es <strong>$219.115</strong>.</p>
<p>Este artículo explica cómo funciona la gratificación con el texto vigente del Código del Trabajo y las respuestas de la Dirección del Trabajo (DT), con datos verificados al 16 de noviembre de 2026. No cubre bonos de Navidad pactados ni aguinaldos: esos dependen del contrato, no de la ley.</p>

<h2>Gratificación no es aguinaldo</h2>
<p>La confusión es frecuente. La <strong>gratificación legal</strong> es una obligación del empleador que cumple ciertos requisitos y se calcula sobre utilidades o sobre remuneraciones. El <strong>aguinaldo de Navidad</strong> en el sector privado es voluntario: solo es exigible si está en el contrato, en un instrumento colectivo o si se pagó de forma reiterada. Un pago de diciembre puede ser una cosa, la otra o ambas. Si quieres estimar un aguinaldo pactado, usa la <a href="/calculadoras/calculadora-aguinaldo">calculadora de aguinaldo</a>.</p>

<h2>Quién tiene derecho a gratificación</h2>
<p>El <a href="https://www.bcn.cl/leychile/navegar?idNorma=207436" target="_blank" rel="noopener">artículo 47 del Código del Trabajo</a> obliga a gratificar anualmente a sus trabajadores a los establecimientos mineros, industriales, comerciales o agrícolas, empresas y cualesquiera otros que persigan fines de lucro, y a las cooperativas, que cumplan dos condiciones:</p>
<ol class="steps">
<li><strong>Estar obligados a llevar libros de contabilidad.</strong></li>
<li><strong>Obtener utilidades o excedentes líquidos en su giro.</strong></li>
</ol>
<p>Si el empleador cumple esos requisitos, la ley le da dos caminos. El del artículo 47 consiste en repartir entre los trabajadores, en proporción a lo devengado por cada uno, no menos del 30 % de las utilidades líquidas. El del artículo 50, que es el que usa la gran mayoría de las empresas porque se puede calcular de antemano, consiste en pagar el 25 % de lo devengado por cada trabajador en el ejercicio, con tope de 4,75 IMM. Al optar por el artículo 50, el empleador queda liberado de la obligación del artículo 47, sea cual sea la utilidad que obtenga.</p>
<p>Quedan fuera, en principio, los empleadores sin fines de lucro (fundaciones, corporaciones), los que no llevan contabilidad completa y los que no tienen utilidades. Si tu contrato establece una gratificación garantizada, el empleador debe pagarla aunque no haya utilidades: ahí manda lo pactado, que nunca puede ser inferior a lo legal cuando corresponde la legal.</p>

<h2>La fórmula del artículo 50, paso a paso</h2>
<p>Según la <a href="https://www.dt.gob.cl/portal/1626/w3-article-99034.html" target="_blank" rel="noopener">Dirección del Trabajo</a>, el cálculo sigue esta lógica:</p>
<ol class="steps">
<li><strong>Suma lo devengado en el año.</strong> Se consideran las remuneraciones mensuales del ejercicio comercial (sueldo, horas extra, comisiones y otros pagos que sean remuneración).</li>
<li><strong>Calcula el 25 %.</strong> Ese es el monto bruto que te correspondería sin tope.</li>
<li><strong>Calcula el tope.</strong> Multiplica 4,75 por el IMM vigente al 31 de diciembre del año que se gratifica.</li>
<li><strong>Paga el menor de los dos.</strong> Si el 25 % supera el tope, recibes el tope.</li>
</ol>
<p>Ese tope anual es el mismo para todos los trabajadores de la empresa, sin importar cuánto ganen. Por eso, sobre cierto sueldo, la gratificación deja de crecer.</p>

<h2>El IMM que se usa en 2026</h2>
<p>La <a href="https://www.bcn.cl/leychile/navegar?idNorma=1225354" target="_blank" rel="noopener">Ley 21.830</a> fijó el ingreso mínimo mensual en <strong>$553.553</strong> desde el 1 de mayo de 2026 para trabajadores mayores de 18 y hasta 65 años, valor confirmado por la <a href="https://www.dt.gob.cl/portal/1628/w3-article-60141.html" target="_blank" rel="noopener">Dirección del Trabajo</a>. La misma ley dispone que desde el 1 de enero de 2027 el IMM se reajuste según la variación del IPC informada por el INE entre mayo y diciembre de 2026.</p>
<p>Esa fecha importa: el reajuste de enero de 2027 llega <strong>después</strong> del 31 de diciembre de 2026, de modo que no altera el tope de la gratificación 2026. Con el IMM de $553.553, el tope de 2026 queda así:</p>
<table>
<thead><tr><th>Concepto</th><th>Cálculo</th><th>Monto</th></tr></thead>
<tbody>
<tr><td>Tope anual 2026</td><td>4,75 × $553.553</td><td>$2.629.377</td></tr>
<tr><td>Tope mensual equivalente</td><td>$2.629.377 ÷ 12</td><td>$219.115</td></tr>
</tbody>
</table>
<p>Los montos se redondean al peso. El 25 % de un sueldo mensual alcanza el tope mensual cuando ese sueldo es de $876.459 o más (4,75 IMM ÷ 12 ÷ 0,25). Sobre esa cifra, la gratificación ya no aumenta.</p>

<h2>Anticipos mensuales y reliquidación de fin de año</h2>
<p>En la práctica casi nadie recibe la gratificación de una vez en abril. La mayoría de los contratos la paga como <strong>anticipo mensual</strong>: el 25 % del sueldo de cada mes, con tope de 4,75 IMM dividido por 12. Es el ítem "gratificación legal" de tu liquidación.</p>
<p>Al cierre del ejercicio el empleador debe comparar lo anticipado con lo que realmente correspondía y pagar la diferencia, si la hay. Aquí entra un detalle de 2026: el IMM cambió en mayo. Entre enero y abril el tope mensual de los anticipos se calculaba con el IMM anterior, más bajo. Como la DT indica que el tope anual se determina con el IMM vigente al 31 de diciembre, un trabajador cuyo 25 % supera el tope puede tener una pequeña diferencia a su favor al reliquidar.</p>
<p>La DT señala que la gratificación anual se paga una vez determinadas las utilidades, a más tardar en abril del año siguiente, junto con la declaración de renta de la empresa. Si tu empleador paga anticipos, revisa en tu liquidación de diciembre, o en la que corresponda según la práctica de la empresa, si aparece un ajuste de gratificación.</p>

<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">ℹ️</span><div class="callout__body"><strong>¿Y si los anticipos superaron lo que correspondía?</strong><p>Puede pasar si la empresa paga gratificación del artículo 47 y al final del ejercicio no tuvo utilidades. Lo que pueda hacer el empleador en ese caso depende de cómo se pactaron los anticipos. Ante una diferencia que no entiendes, consulta a la Dirección del Trabajo antes de firmar un descuento.</p></div></aside>

<h2>Ejemplo con sueldo mínimo</h2>
<div class="numeric-example"><div class="numeric-example__title">Trabajadora con sueldo base igual al IMM, mayo a diciembre 2026</div><ul><li>Sueldo base mensual: $553.553.</li><li>25 % mensual: $138.388.</li><li>Tope mensual: $219.115. El 25 % está bajo el tope, así que recibe $138.388.</li><li>Remuneración imponible mensual: $553.553 + $138.388 = $691.941.</li><li>Gratificación de mayo a diciembre (8 meses): 8 × $138.388 = $1.107.104.</li></ul><span class="total">Gratificación mensual: $138.388</span></div>
<p>Este ejemplo es hipotético y omite enero a abril porque el IMM de esos meses era distinto. Lo importante es la lógica: para quien gana el mínimo, la gratificación del artículo 50 equivale siempre al 25 % del sueldo, porque nunca llega al tope. La gratificación es imponible y tributable: se suma al sueldo para calcular AFP, salud, seguro de cesantía e impuesto. Para ver cuánto queda líquido, ingresa el total en la <a href="/calculadoras/calculadora-sueldo-liquido">calculadora de sueldo líquido</a>.</p>
<p>Ojo con un error común: el sueldo base no puede ser inferior al IMM. La gratificación se paga encima del mínimo, no para completarlo.</p>

<h2>Ejemplo con un sueldo que supera el tope</h2>
<div class="numeric-example"><div class="numeric-example__title">Trabajador con sueldo base de $1.200.000</div><ul><li>25 % mensual: $300.000.</li><li>Tope mensual: $219.115.</li><li>Como el 25 % supera el tope, recibe $219.115 al mes.</li><li>Si trabajó todo el año con anticipos al tope vigente en cada mes, al reliquidar se compara lo anticipado con el tope anual de $2.629.377.</li></ul><span class="total">Gratificación mensual desde mayo: $219.115</span></div>

<h2>Si no trabajaste todo el año</h2>
<p>El artículo 52 del Código del Trabajo establece que quien no alcanza a completar un año de servicios tiene derecho a la gratificación en proporción a los meses trabajados. La DT agrega que, en ese caso, el tope de 4,75 IMM también se calcula de forma proporcional al tiempo trabajado. Si entraste a la empresa en septiembre, por ejemplo, tu gratificación de 2026 se calcula sobre lo devengado entre septiembre y diciembre, con un tope proporcional a esos meses.</p>
<p>Si terminas tu contrato antes de fin de año, la gratificación proporcional que no se haya anticipado debe incluirse en el finiquito.</p>
<p>La DT también ha indicado que los períodos con licencia médica no se descuentan del cálculo proporcional del tope.</p>

<h2>Qué revisar en tu liquidación de diciembre</h2>
<ul>
<li>Que la gratificación sea el 25 % del sueldo del mes o el tope mensual, el que sea menor.</li>
<li>Que el tope usado desde mayo corresponda al IMM de $553.553 ($219.115 mensual).</li>
<li>Si tu sueldo supera $876.459, que exista un ajuste de fin de año o de abril, cuando corresponda.</li>
<li>Que la gratificación esté sumada a la base imponible para AFP, salud y seguro de cesantía.</li>
<li>Que un eventual aguinaldo pactado aparezca como ítem separado y no reemplace la gratificación.</li>
</ul>
<p>Para verificar el cálculo con tus propios números, la <a href="/calculadoras/calculadora-gratificacion-legal">calculadora de gratificación legal</a> aplica el 25 % y el tope con el IMM vigente.</p>

<h2>Fuentes consultadas</h2>
<p>Contenido verificado el 16 de noviembre de 2026 con el texto vigente del <a href="https://www.bcn.cl/leychile/navegar?idNorma=207436" target="_blank" rel="noopener">Código del Trabajo</a> (artículos 47, 50 y 52) en Ley Chile, la <a href="https://www.bcn.cl/leychile/navegar?idNorma=1225354" target="_blank" rel="noopener">Ley 21.830</a>, la consulta de la <a href="https://www.dt.gob.cl/portal/1626/w3-article-99034.html" target="_blank" rel="noopener">Dirección del Trabajo sobre gratificación</a> y la página de la DT sobre el <a href="https://www.dt.gob.cl/portal/1628/w3-article-60141.html" target="_blank" rel="noopener">ingreso mínimo mensual</a>.</p>
<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">ℹ️</span><div class="callout__body"><strong>Ten en cuenta</strong><p>Artículo informativo. Los ejemplos redondean al peso y no reemplazan una liquidación oficial ni un pronunciamiento de la Dirección del Trabajo.</p></div></aside>
<p>Para profundizar en descuentos e impuesto sobre tu remuneración, revisa la <a href="/guias/sueldo-liquido-chile">guía de sueldo líquido</a>.</p>`,
    sources: [
      {
        label: 'Ley Chile — Código del Trabajo (arts. 47, 50 y 52)',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=207436',
      },
      {
        label: 'Ley Chile — Ley 21.830 (ingreso mínimo 2026)',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1225354',
      },
      {
        label: 'Dirección del Trabajo — Gratificación legal',
        url: 'https://www.dt.gob.cl/portal/1626/w3-article-99034.html',
      },
      {
        label: 'Dirección del Trabajo — Ingreso mínimo mensual',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-60141.html',
      },
    ],
  },
  {
    slug: 'feriado-irrenunciable-25-diciembre-2026',
    embedCalculatorId: 'trabajo-en-feriado',
    title:
      'Feriado irrenunciable del 25 de diciembre de 2026: quién descansa, quién trabaja y qué pasa con el 24',
    description:
      'El viernes 25 de diciembre de 2026 es feriado irrenunciable para los trabajadores del comercio (Ley 19.973). Excepciones, multas, horario del 24 de diciembre y descanso compensatorio para quienes sí trabajan.',
    date: '2026-11-16',
    updatedAt: '2026-12-30',
    category: 'laboral',
    readingTime: 9,
    relatedGuia: 'feriados-chile-2027',
    keywords: [
      'feriado irrenunciable 25 diciembre 2026',
      'navidad 2026 comercio cerrado',
      'trabajar el 25 de diciembre',
      'ley 19.973 feriado irrenunciable',
      'horario comercio 24 diciembre 2026',
      'descanso compensatorio festivo',
    ],
    relatedCalculators: [
      'calculadora-trabajo-en-feriado',
      'calculadora-horas-extra',
      'calculadora-sueldo-liquido',
      'calculadora-aguinaldo',
    ],
    content: `<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">📅</span><div class="callout__body"><strong>Registro histórico 2026:</strong><p>Para el próximo cierre obligatorio del comercio, revisa el <a href="/blog/feriado-irrenunciable-1-enero-2027">feriado irrenunciable del 1 de enero de 2027</a> y el <a href="/guias/feriados-chile-2027">calendario de feriados 2027</a>.</p></div></aside>
<p class="article-lead">El <strong>viernes 25 de diciembre de 2026</strong> es feriado obligatorio e irrenunciable para los trabajadores dependientes del comercio. Si trabajas en una tienda, un supermercado o un mall, tu empleador no puede pedirte que vayas ese día, ni siquiera ofreciéndote un pago extra. Hay excepciones —restaurantes, cines, bencineras, farmacias de turno, aeropuertos, entre otras— y para esas personas la regla es distinta: descanso compensatorio y, al menos, un 25 de diciembre libre cada dos años con el mismo empleador.</p>
<p>Este artículo revisa el texto vigente de la Ley 19.973 y de los artículos 24, 36 y 38 del Código del Trabajo, más las respuestas publicadas por la Dirección del Trabajo (DT). Fecha de corte: 16 de noviembre de 2026. No es una lista de horarios de tiendas: explica qué derechos tienes y qué puedes reclamar.</p>

<h2>Qué dice la ley: el artículo 2 de la Ley 19.973</h2>
<p>La <a href="https://www.bcn.cl/leychile/navegar?idNorma=230132" target="_blank" rel="noopener">Ley 19.973</a>, en su artículo 2 (modificado por las leyes 20.215, 20.629 y 20.918), declara que el 1 de mayo, el 18 y 19 de septiembre, el 25 de diciembre y el 1 de enero de cada año son feriados obligatorios e irrenunciables para todos los dependientes del comercio. "Irrenunciable" tiene un efecto práctico concreto: ni tú ni tu empleador pueden pactar que trabajes ese día. Un anexo de contrato, un acuerdo verbal o una promesa de "pago doble" no valen.</p>
<p>La <a href="https://www.dt.gob.cl/portal/1628/w3-article-95017.html" target="_blank" rel="noopener">Dirección del Trabajo</a> lo dice de forma directa: los trabajadores con derecho a este descanso "no pueden trabajar en dichos días aun cuando se pretenda remunerarlos con un recargo, cualquiera que éste sea" (Dictamen 4754/57, de 14 de septiembre de 2015).</p>
<p>En 2026 Navidad cae viernes, y el 1 de enero de 2027 también es viernes. Eso deja dos fines de semana largos seguidos para el comercio, con dos jueves —el 24 y el 31 de diciembre— que tienen sus propias reglas de horario.</p>

<h2>Quiénes sí pueden trabajar el 25 de diciembre</h2>
<p>La misma norma excluye del feriado irrenunciable a quienes se desempeñan en:</p>
<ul>
<li>Clubes y restaurantes.</li>
<li>Establecimientos de entretenimiento: cines, espectáculos en vivo, discotecas, pubs y cabarets.</li>
<li>Locales comerciales en aeródromos civiles públicos y aeropuertos.</li>
<li>Casinos de juego y otros lugares de juego legalmente autorizados.</li>
<li>Expendio de combustibles (bencineras).</li>
<li>Farmacias de urgencia y farmacias que deban cumplir turnos fijados por la autoridad sanitaria.</li>
<li>Tiendas de conveniencia de las bencineras, solo si junto con la venta directa elaboran y venden alimentos preparados que el cliente puede consumir en el mismo local.</li>
</ul>
<p>La lista es cerrada. Un supermercado, una tienda de ropa, una ferretería o un local de un mall que no esté en esas categorías debe cerrar o, si abre, no puede hacerlo con trabajadores dependientes.</p>
<p>Fuera del comercio, la regla general es otra. El 25 de diciembre es festivo para todo el país y el artículo 35 del Código del Trabajo establece que los festivos son de descanso, salvo en las actividades que la ley autoriza a trabajar esos días. El artículo 38 enumera esas actividades: faenas que exigen continuidad (salud, energía, transporte), reparaciones impostergables, trabajo a bordo de naves, faenas portuarias, deportistas profesionales, plataformas digitales, entre otras. Un guardia, una enfermera de un hospital o un conductor de transporte público pueden tener turno el 25 sin que eso infrinja la Ley 19.973, porque esa ley protege específicamente a los dependientes del comercio.</p>


<h2>Si trabajas en un rubro exceptuado: qué te corresponde</h2>
<p>Estar exceptuado no significa perder todo derecho a Navidad. La ley fija dos garantías.</p>
<h3>1. Un 25 de diciembre libre, al menos cada dos años</h3>
<p>Los trabajadores exceptuados tienen derecho a los feriados irrenunciables "a lo menos, una vez cada dos años respecto de un mismo empleador", y pueden pactar con él la rotación del personal para cumplirlo. La DT lo traduce como "un año por medio". Si trabajaste el 25 de diciembre de 2025 en el mismo restaurante o la misma farmacia de turno, este 25 de diciembre de 2026 te corresponde libre.</p>
<p>La regla se cuenta por cada feriado de la lista y respecto del mismo empleador. Si cambiaste de empleo durante 2026, el contador parte de nuevo con la nueva empresa.</p>
<h3>2. Un día de descanso compensatorio</h3>
<p>El <a href="https://www.bcn.cl/leychile/navegar?idNorma=207436" target="_blank" rel="noopener">artículo 38 del Código del Trabajo</a> obliga a las empresas exceptuadas del descanso dominical a otorgar un día de descanso a la semana por las actividades realizadas en domingo y "otro por cada festivo en que los trabajadores debieron prestar servicios". Trabajar el 25 genera un día libre adicional.</p>
<p>Si en una misma semana se acumula más de un día de descanso por domingos y festivos trabajados, el mismo artículo permite que las partes acuerden pagar los días que exceden de uno semanal en lugar de darlos libres. En ese caso la remuneración no puede ser inferior a la de las horas extraordinarias del artículo 32, es decir, con un recargo mínimo de 50 % sobre el sueldo convenido.</p>

<h2>El 24 y el 31 de diciembre: hasta las 20:00</h2>
<p>El <strong>artículo 24 del Código del Trabajo</strong> regula la temporada navideña del comercio y es la regla que más se incumple en la práctica:</p>
<ol class="steps">
<li><strong>Jornada extendida limitada.</strong> El empleador puede extender la jornada ordinaria hasta en dos horas diarias durante nueve días anteriores a Navidad, elegidos dentro de los últimos quince días previos a la festividad.</li>
<li><strong>Tope de las 23:00.</strong> Durante esos nueve días nadie puede trabajar más allá de las 23 horas.</li>
<li><strong>Tope de las 20:00 el 24 de diciembre.</strong> El día inmediatamente anterior a Navidad, bajo ninguna circunstancia se trabaja más allá de las 20 horas. La misma regla rige el 31 de diciembre.</li>
<li><strong>Las horas sobre la jornada se pagan como extra.</strong> Las horas que excedan la jornada máxima legal o la convenida, si es menor, se pagan como extraordinarias. Mientras el empleador use esta facultad, no procede pactar horas extra adicionales.</li>
</ol>
<p>En 2026 el 24 de diciembre es jueves. Si tu turno habitual termina a las 21:00, ese día debes salir a las 20:00. La salida anticipada no autoriza al empleador a descontarte la hora: es una prohibición legal, no un permiso que pidas tú.</p>

<div class="numeric-example"><div class="numeric-example__title">Ejemplo hipotético: vendedora con jornada de 42 horas</div><ul><li>Jornada ordinaria de lunes a sábado, hasta las 19:00.</li><li>El empleador extiende su jornada en 2 horas, 9 días entre el 10 y el 23 de diciembre: sale a las 21:00 esos días.</li><li>Las horas que superen sus 42 horas semanales se pagan con recargo de 50 %.</li><li>Jueves 24: sale a más tardar a las 20:00.</li><li>Viernes 25: no trabaja; recibe su remuneración normal del día.</li></ul><span class="total">Calcula el recargo con la calculadora de horas extra</span></div>
<p>Para convertir esas horas en pesos, la <a href="/calculadoras/calculadora-horas-extra">calculadora de horas extra</a> aplica el valor hora con la jornada de 42 horas vigente desde el 26 de abril de 2026 (Ley 21.561) y el recargo legal de 50 %.</p>

<h2>¿Se paga el 25 de diciembre si no trabajo?</h2>
<p>Sí. El feriado es un día de descanso legal y, si tienes sueldo mensual, no se descuenta: tu remuneración de diciembre es la misma que la de cualquier mes. Lo que no existe es un "bono de Navidad" o pago doble automático por el feriado. Si quieres revisar cuánto te llega en diciembre, la <a href="/calculadoras/calculadora-sueldo-liquido">calculadora de sueldo líquido</a> descuenta AFP, salud, seguro de cesantía e impuesto con las tasas vigentes.</p>
<p>Quien trabaja con remuneración por día (jornal) o por turno debe revisar su contrato: la forma de pago del festivo depende de cómo se pactó la remuneración. Ante dudas, la DT responde consultas en su sitio.</p>
<p>En el sector privado tampoco hay aguinaldo de Navidad obligatorio por ley: solo es exigible si está en el contrato, en un convenio colectivo o si se ha pagado de forma reiterada. Puedes estimarlo con la <a href="/calculadoras/calculadora-aguinaldo">calculadora de aguinaldo</a> y revisar el detalle en nuestro artículo sobre el <a href="/blog/aguinaldo-navidad-pensionados-2026">aguinaldo de Navidad 2026</a>.</p>

<h2>Multas para el empleador</h2>
<p>Las infracciones al artículo 2 de la Ley 19.973 y al artículo 24 del Código del Trabajo tienen la misma escala de multas a beneficio fiscal, que se aplica <strong>por cada trabajador afectado</strong>:</p>
<table>
<thead><tr><th>Tamaño del empleador</th><th>Multa por trabajador afectado</th></tr></thead>
<tbody>
<tr><td>Menos de 50 trabajadores</td><td>5 UTM</td></tr>
<tr><td>50 o más trabajadores</td><td>10 UTM</td></tr>
<tr><td>200 o más trabajadores</td><td>20 UTM</td></tr>
</tbody>
</table>
<p>La multa se calcula en Unidades Tributarias Mensuales (UTM), cuyo valor en pesos cambia cada mes. Puedes convertirla con la <a href="/calculadoras/calculadora-utm-clp">calculadora de UTM a pesos</a>. Una tienda de un mall con 60 vendedores que abre el 25 con todo su personal arriesga 10 UTM por cada uno de ellos.</p>

<h2>Qué hacer si te obligan a trabajar</h2>
<ol class="steps">
<li><strong>Confirma si tu rubro está exceptuado.</strong> Revisa la lista de la Ley 19.973. Si trabajas en una tienda común, el 25 es irrenunciable.</li>
<li><strong>Si estás exceptuado, revisa el año anterior.</strong> Si trabajaste el 25 de diciembre de 2025 con el mismo empleador, este año te corresponde libre.</li>
<li><strong>Guarda evidencia.</strong> Turnos publicados, mensajes con la instrucción y registros de asistencia sirven para la denuncia.</li>
<li><strong>Denuncia en la Inspección del Trabajo.</strong> La DT indica que el camino es la denuncia ante la Inspección del Trabajo respectiva, que puede fiscalizar y aplicar la multa.</li>
</ol>

<h2>En resumen, para Navidad 2026</h2>
<table>
<thead><tr><th>Situación</th><th>Regla</th></tr></thead>
<tbody>
<tr><td>Dependiente del comercio (tienda, supermercado, mall)</td><td>No trabaja el viernes 25; no se puede pactar lo contrario.</td></tr>
<tr><td>Restaurante, cine, bencinera, farmacia de turno, aeropuerto, casino</td><td>Puede trabajar; libre al menos una vez cada dos años con el mismo empleador.</td></tr>
<tr><td>Rubro exceptuado que trabaja el 25</td><td>Día de descanso compensatorio (art. 38 CT).</td></tr>
<tr><td>Comercio el jueves 24 y el jueves 31</td><td>Salida a más tardar a las 20:00 (art. 24 CT).</td></tr>
<tr><td>Fuera del comercio</td><td>Festivo de descanso, salvo actividades del art. 38 CT.</td></tr>
</tbody>
</table>
<p>El próximo feriado irrenunciable es el viernes 1 de enero de 2027, con las mismas reglas. El calendario completo del próximo año está en la <a href="/guias/feriados-chile-2027">guía de feriados 2027</a>.</p>

<h2>Fuentes consultadas</h2>
<p>Contenido verificado el 16 de noviembre de 2026 con el texto vigente de la <a href="https://www.bcn.cl/leychile/navegar?idNorma=230132" target="_blank" rel="noopener">Ley 19.973</a> y del <a href="https://www.bcn.cl/leychile/navegar?idNorma=207436" target="_blank" rel="noopener">Código del Trabajo</a> (artículos 24, 35, 36 y 38) en Ley Chile, y la consulta de la <a href="https://www.dt.gob.cl/portal/1628/w3-article-95017.html" target="_blank" rel="noopener">Dirección del Trabajo sobre feriados irrenunciables del comercio</a>.</p>
<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">ℹ️</span><div class="callout__body"><strong>Ten en cuenta</strong><p>Artículo informativo. No reemplaza un dictamen de la Dirección del Trabajo ni asesoría legal. Ante un caso concreto, prevalece lo que resuelva la Inspección del Trabajo.</p></div></aside>
<p>Para profundizar en remuneraciones y descuentos, revisa la <a href="/guias/sueldo-liquido-chile">guía de sueldo líquido</a> y la <a href="/calculadoras/calculadora-horas-extra">calculadora de horas extra</a>.</p>`,
    sources: [
      {
        label: 'Ley Chile — Ley 19.973, artículo 2',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=230132',
      },
      {
        label: 'Ley Chile — Código del Trabajo (arts. 24, 35, 36 y 38)',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=207436',
      },
      {
        label: 'Dirección del Trabajo — Feriados irrenunciables del comercio',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-95017.html',
      },
    ],
  },
  {
    slug: 'feriado-irrenunciable-1-enero-2027',
    embedCalculatorId: 'trabajo-en-feriado',
    title:
      'Feriado irrenunciable del 1 de enero de 2027: quién descansa, quién trabaja y qué pasa con el 31',
    description:
      'El viernes 1 de enero de 2027 es feriado irrenunciable para los trabajadores del comercio (Ley 19.973). Excepciones, multas, horario del 31 de diciembre y descanso compensatorio para quienes sí trabajan.',
    date: '2026-11-26',
    category: 'laboral',
    readingTime: 9,
    relatedGuia: 'feriados-chile-2027',
    keywords: [
      'feriado irrenunciable 1 de enero 2027',
      'año nuevo 2027 comercio cerrado',
      'trabajar el 1 de enero',
      'ley 19.973 feriado irrenunciable',
      'horario comercio 31 diciembre 2026',
      'descanso compensatorio festivo',
    ],
    relatedCalculators: [
      'calculadora-trabajo-en-feriado',
      'calculadora-horas-extra',
      'calculadora-sueldo-liquido',
    ],
    content: `<p class="article-lead">El <strong>viernes 1 de enero de 2027</strong> es feriado obligatorio e irrenunciable para los trabajadores dependientes del comercio. Si trabajas en una tienda, un supermercado o un mall, tu empleador no puede pedirte que vayas ese día, ni siquiera ofreciéndote un pago extra. Hay excepciones —restaurantes, cines, bencineras, farmacias de turno, aeropuertos, entre otras— y para esas personas la regla es distinta: descanso compensatorio y, al menos, un 1 de enero libre cada dos años con el mismo empleador.</p>
<p>Este artículo revisa el texto vigente de la Ley 19.973 y de los artículos 24, 35, 36 y 38 del Código del Trabajo, más las respuestas publicadas por la Dirección del Trabajo (DT). Fecha de corte: 26 de noviembre de 2026. No es una lista de horarios de tiendas: explica qué derechos tienes y qué puedes reclamar.</p>

<h2>Qué dice la ley: el artículo 2 de la Ley 19.973</h2>
<p>La <a href="https://www.bcn.cl/leychile/navegar?idNorma=230132" target="_blank" rel="noopener">Ley 19.973</a>, en su artículo 2 (modificado por las leyes 20.215, 20.629 y 20.918), declara que el 1 de mayo, el 18 y 19 de septiembre, el 25 de diciembre y el 1 de enero de cada año son feriados obligatorios e irrenunciables para todos los dependientes del comercio. "Irrenunciable" tiene un efecto práctico concreto: ni tú ni tu empleador pueden pactar que trabajes ese día. Un anexo de contrato, un acuerdo verbal o una promesa de "pago doble" no valen.</p>
<p>La <a href="https://www.dt.gob.cl/portal/1628/w3-article-95017.html" target="_blank" rel="noopener">Dirección del Trabajo</a> lo dice de forma directa: los trabajadores con derecho a este descanso "no pueden trabajar en dichos días aun cuando se pretenda remunerarlos con un recargo, cualquiera que éste sea" (Dictamen 4754/57, de 14 de septiembre de 2015).</p>
<p>En 2027 el 1 de enero cae viernes, lo que deja un fin de semana largo de tres días (viernes 1, sábado 2 y domingo 3) para el comercio, justo una semana después del feriado irrenunciable del <a href="/blog/feriado-irrenunciable-25-diciembre-2026">viernes 25 de diciembre de 2026</a>.</p>

<h2>Quiénes sí pueden trabajar el 1 de enero</h2>
<p>La misma norma excluye del feriado irrenunciable a quienes se desempeñan en:</p>
<ul>
<li>Clubes y restaurantes.</li>
<li>Establecimientos de entretenimiento: cines, espectáculos en vivo, discotecas, pubs y cabarets.</li>
<li>Locales comerciales en aeródromos civiles públicos y aeropuertos.</li>
<li>Casinos de juego y otros lugares de juego legalmente autorizados.</li>
<li>Expendio de combustibles (bencineras).</li>
<li>Farmacias de urgencia y farmacias que deban cumplir turnos fijados por la autoridad sanitaria.</li>
<li>Tiendas de conveniencia de las bencineras, solo si junto con la venta directa elaboran y venden alimentos preparados que el cliente puede consumir en el mismo local.</li>
</ul>
<p>La enumeración funciona a modo de ejemplo: la DT incluye en la misma excepción a los circos y otros recintos de entretenimiento. En cambio, un supermercado, una tienda de ropa, una ferretería o un local de un mall que no esté en esas categorías debe cerrar o, si abre, no puede hacerlo con trabajadores dependientes.</p>
<p>Fuera del comercio, la regla general es otra. El 1 de enero es festivo para todo el país y el artículo 35 del Código del Trabajo establece que los festivos son de descanso, salvo en las actividades que la ley autoriza a trabajar esos días. El artículo 38 enumera esas actividades: faenas que exigen continuidad (salud, energía, transporte), reparaciones impostergables, trabajo a bordo de naves, faenas portuarias, deportistas profesionales, plataformas digitales, entre otras. Un guardia, una enfermera de un hospital o un conductor de transporte público pueden tener turno el 1 de enero sin que eso infrinja la Ley 19.973, porque esa ley protege específicamente a los dependientes del comercio.</p>

<h2>Si trabajas en un rubro exceptuado: qué te corresponde</h2>
<p>Estar exceptuado no significa perder todo derecho a Año Nuevo. La ley fija dos garantías.</p>
<h3>1. Un 1 de enero libre, al menos cada dos años</h3>
<p>Los trabajadores exceptuados tienen derecho a los feriados irrenunciables "a lo menos, una vez cada dos años respecto de un mismo empleador", y pueden pactar con él la rotación del personal para cumplirlo. La DT lo traduce como "un año por medio". Si trabajaste el jueves 1 de enero de 2026 en el mismo restaurante o la misma farmacia de turno, este viernes 1 de enero de 2027 te corresponde libre.</p>
<p>La regla se cuenta por cada feriado de la lista y respecto del mismo empleador. Si cambiaste de empleo durante 2026, el contador parte de nuevo con la nueva empresa.</p>
<h3>2. Un día de descanso compensatorio</h3>
<p>El <a href="https://www.bcn.cl/leychile/navegar?idNorma=207436" target="_blank" rel="noopener">artículo 38 del Código del Trabajo</a> obliga a las empresas exceptuadas del descanso dominical a otorgar un día de descanso a la semana por las actividades realizadas en domingo y "otro por cada festivo en que los trabajadores debieron prestar servicios". Trabajar el 1 de enero genera un día libre adicional. La DT precisa que esta regla corre para jornadas de al menos cinco días a la semana: con una jornada pactada de menos días no procede el descanso compensatorio.</p>
<p>Si en una misma semana se acumula más de un día de descanso por domingos y festivos trabajados, el mismo artículo permite que las partes acuerden pagar los días que exceden de uno semanal en lugar de darlos libres. En ese caso la remuneración no puede ser inferior a la de las horas extraordinarias del artículo 32, es decir, con un recargo mínimo de 50 % sobre el sueldo convenido. Para estimar ese pago con tu sueldo y tu jornada, usa la <a href="/calculadoras/calculadora-trabajo-en-feriado">calculadora de trabajo en feriado</a>.</p>

<h2>El jueves 31 de diciembre: hasta las 20:00</h2>
<p>El <strong>artículo 24 del Código del Trabajo</strong> regula la temporada de fin de año del comercio y, además de la jornada extendida previa a Navidad, fija un tope para la víspera de Año Nuevo: el 31 de diciembre, bajo ninguna circunstancia se trabaja más allá de las 20 horas. La misma regla rige el 24 de diciembre.</p>
<p>En 2026 el 31 de diciembre es jueves. Si tu turno habitual termina a las 21:00, ese día debes salir a las 20:00. La salida anticipada no autoriza al empleador a descontarte la hora: es una prohibición legal, no un permiso que pidas tú.</p>
<p>Además, ese jueves los bancos no atienden presencialmente: la <a href="https://www.bcn.cl/leychile/navegar?idNorma=1219578" target="_blank" rel="noopener">Ley 21.791</a>, publicada el 17 de diciembre de 2025, restableció que los bancos no atienden al público el 31 de diciembre de cada año. No es feriado legal para el resto de los trabajadores, pero los pagos y trámites en sucursal se corren al miércoles 30 de diciembre; las transferencias electrónicas y los cajeros automáticos funcionan con normalidad. Los vencimientos de letras de cambio no se adelantan: se trasladan al primer día hábil siguiente, el lunes 4 de enero de 2027.</p>
<p>El descanso irrenunciable del 1 de enero corre hasta las 06:00 del sábado 2, según el <a href="https://www.dt.gob.cl/portal/1628/w3-article-95018.html" target="_blank" rel="noopener">criterio de la DT</a>, salvo turnos rotativos que incidan en ese tramo.</p>

<h2>¿Se paga el 1 de enero si no trabajo?</h2>
<p>Sí. El feriado es un día de descanso legal y, si tienes sueldo mensual, no se descuenta: tu remuneración de enero es la misma que la de cualquier mes. Lo que no existe es un "bono de Año Nuevo" o pago doble automático por el feriado. Si quieres revisar cuánto te llega en enero, la <a href="/calculadoras/calculadora-sueldo-liquido">calculadora de sueldo líquido</a> descuenta AFP, salud, seguro de cesantía e impuesto con las tasas vigentes.</p>
<p>Quien cobra por día o por turno —remuneración por tiempo inferior a un mes— tiene derecho al pago del festivo por la semana corrida del artículo 45 del Código del Trabajo, que exige haber trabajado los días pactados de la semana o haber faltado por causa no imputable al trabajador. Una inasistencia no elimina por sí sola el derecho, solo puede reducir el promedio. Ante dudas sobre el pacto, la DT responde consultas en su sitio.</p>

<h2>Multas para el empleador</h2>
<p>Las infracciones al artículo 2 de la Ley 19.973 y al artículo 24 del Código del Trabajo tienen la misma escala de multas a beneficio fiscal, que se aplica <strong>por cada trabajador afectado</strong>:</p>
<table>
<thead><tr><th>Tamaño del empleador</th><th>Multa por trabajador afectado</th></tr></thead>
<tbody>
<tr><td>Menos de 50 trabajadores</td><td>5 UTM</td></tr>
<tr><td>De 50 a 199 trabajadores</td><td>10 UTM</td></tr>
<tr><td>200 o más trabajadores</td><td>20 UTM</td></tr>
</tbody>
</table>
<p>La multa se calcula en Unidades Tributarias Mensuales (UTM), cuyo valor en pesos cambia cada mes. Puedes convertirla con la <a href="/calculadoras/calculadora-utm-clp">calculadora de UTM a pesos</a>. Una tienda de un mall con 60 vendedores que abre el 1 de enero con todo su personal arriesga 10 UTM por cada uno de ellos.</p>

<h2>Qué hacer si te obligan a trabajar</h2>
<ol class="steps">
<li><strong>Confirma si tu rubro está exceptuado.</strong> Revisa la lista de la Ley 19.973. Si trabajas en una tienda común, el 1 de enero es irrenunciable.</li>
<li><strong>Si estás exceptuado, revisa el año anterior.</strong> Si trabajaste el 1 de enero de 2026 con el mismo empleador, este año te corresponde libre.</li>
<li><strong>Guarda evidencia.</strong> Turnos publicados, mensajes con la instrucción y registros de asistencia sirven para la denuncia.</li>
<li><strong>Denuncia en la Inspección del Trabajo.</strong> La DT indica que el camino es la denuncia ante la Inspección del Trabajo respectiva, que puede fiscalizar y aplicar la multa.</li>
</ol>

<h2>En resumen, para Año Nuevo 2027</h2>
<table>
<thead><tr><th>Situación</th><th>Regla</th></tr></thead>
<tbody>
<tr><td>Dependiente del comercio (tienda, supermercado, mall)</td><td>No trabaja el viernes 1 de enero; no se puede pactar lo contrario.</td></tr>
<tr><td>Restaurante, cine, bencinera, farmacia de turno, aeropuerto, casino</td><td>Puede trabajar; libre al menos una vez cada dos años con el mismo empleador.</td></tr>
<tr><td>Rubro exceptuado que trabaja el 1 de enero</td><td>Día de descanso compensatorio (art. 38 CT).</td></tr>
<tr><td>Comercio el jueves 31 de diciembre</td><td>Salida a más tardar a las 20:00 (art. 24 CT).</td></tr>
<tr><td>Fuera del comercio</td><td>Festivo de descanso, salvo actividades del art. 38 CT.</td></tr>
</tbody>
</table>
<p>El siguiente feriado irrenunciable del comercio después del 1 de enero es el sábado 1 de mayo de 2027. El calendario completo del próximo año está en la <a href="/guias/feriados-chile-2027">guía de feriados 2027</a>.</p>

<h2>Fuentes consultadas</h2>
<p>Contenido verificado el 26 de noviembre de 2026 con el texto vigente de la <a href="https://www.bcn.cl/leychile/navegar?idNorma=230132" target="_blank" rel="noopener">Ley 19.973</a> y del <a href="https://www.bcn.cl/leychile/navegar?idNorma=207436" target="_blank" rel="noopener">Código del Trabajo</a> (artículos 24, 35, 36 y 38) en Ley Chile, y la consulta de la <a href="https://www.dt.gob.cl/portal/1628/w3-article-95017.html" target="_blank" rel="noopener">Dirección del Trabajo sobre feriados irrenunciables del comercio</a>.</p>
<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">ℹ️</span><div class="callout__body"><strong>Ten en cuenta</strong><p>Artículo informativo. No reemplaza un dictamen de la Dirección del Trabajo ni asesoría legal. Ante un caso concreto, prevalece lo que resuelva la Inspección del Trabajo.</p></div></aside>
<p>Para profundizar en remuneraciones y descuentos, revisa la <a href="/guias/sueldo-liquido-chile">guía de sueldo líquido</a> y la <a href="/calculadoras/calculadora-horas-extra">calculadora de horas extra</a>.</p>`,
    sources: [
      {
        label: 'Ley Chile — Ley 19.973, artículo 2',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=230132',
      },
      {
        label: 'Ley Chile — Código del Trabajo (arts. 24, 35, 36 y 38)',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=207436',
      },
      {
        label: 'Dirección del Trabajo — Feriados irrenunciables del comercio',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-95017.html',
      },
      {
        label: 'Ley Chile — Ley 21.791 (feriado bancario 31 de diciembre)',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1219578',
      },
      {
        label: 'Dirección del Trabajo — Inicio y término del feriado irrenunciable del comercio',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-95018.html',
      },
    ],
  },
  {
    slug: 'feriado-bancario-31-diciembre-2026',
    embedCalculatorId: 'dias-habiles',
    title:
      'Feriado bancario del 31 de diciembre de 2026: los bancos no atienden y el último día hábil es el miércoles 30',
    description:
      'La Ley 21.791 restableció el feriado bancario: el jueves 31 de diciembre de 2026 las sucursales no atenderán al público. Último día hábil bancario: miércoles 30 de diciembre. Qué pasa con plazos, transferencias y trámites.',
    date: '2026-11-26',
    updatedAt: '2026-12-30',
    category: 'finanzas',
    readingTime: 8,
    relatedGuia: 'feriados-chile-2027',
    seoTitle: 'Feriado bancario 31 de diciembre 2026: último hábil es el 30',
    seoDescription:
      'El jueves 31 de diciembre de 2026 los bancos no atienden presencialmente (Ley 21.791). Último día hábil: miércoles 30-dic. Qué pasa con transferencias, cheques y trámites.',
    keywords: [
      'feriado bancario 31 de diciembre 2026',
      'bancos cerrados 31 diciembre',
      'último día hábil bancario 2026',
      'ley 21.791 feriado bancario',
      'bancos 31 de diciembre chile',
      'día hábil bancario diciembre',
    ],
    relatedCalculators: [
      'calculadora-dias-habiles',
      'calculadora-uf-clp',
      'calculadora-sueldo-liquido',
    ],
    faq: [
      {
        question: '¿El 31 de diciembre de 2026 es feriado para todos?',
        answer:
          'No. Es un cierre solo para las sucursales bancarias: por la Ley 21.791, los bancos no atienden presencialmente al público el 31 de diciembre. Para el resto de los trabajadores y del comercio es un día hábil normal; no es un feriado legal como el 25 de diciembre o el 1 de enero.',
      },
      {
        question: '¿Cuál es el último día hábil bancario de 2026?',
        answer:
          'El miércoles 30 de diciembre de 2026. El jueves 31 las sucursales están cerradas por ley y los sábados tampoco hay atención presencial, salvo autorización de la CMF. Todo trámite de ventanilla debe quedar listo a más tardar el 30.',
      },
      {
        question: '¿Funcionan la app, la banca en línea y los cajeros el 31?',
        answer:
          'La ley ordena solo el cierre de la atención presencial. Las transferencias electrónicas, la banca por internet, las aplicaciones y los cajeros automáticos no dependen de la ventanilla y operan con normalidad; aun así, conviene anticipar operaciones que puedan requerir un ejecutivo o una aprobación presencial.',
      },
      {
        question: '¿Qué pasa si un plazo o un documento vence el 31 de diciembre?',
        answer:
          'La ley establece que ese día no se considera feriado para los efectos legales, excepto para el pago y protesto de letras de cambio. Para contratos, declaraciones y otros vencimientos, el 31 de diciembre sigue siendo un día hábil aunque los bancos estén cerrados; conviene verificar cada plazo con su regla específica.',
      },
      {
        question: '¿Los bancos atienden los sábados?',
        answer:
          'La misma Ley 21.791 dispone que los bancos no atienden presencialmente al público los sábados de cada semana, salvo autorización de la Comisión para el Mercado Financiero (CMF). Si un sábado específico habilita atención, la CMF lo informa.',
      },
    ],
    content: `<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">📅</span><div class="callout__body"><strong>Registro histórico 2026:</strong><p>El próximo feriado legal es el <a href="/blog/feriado-irrenunciable-1-enero-2027">1 de enero de 2027 (irrenunciable)</a>. Revisa todos los festivos en el <a href="/guias/feriados-chile-2027">calendario de feriados 2027</a>.</p></div></aside>
<p class="article-lead">El <strong>jueves 31 de diciembre de 2026</strong> ningún banco abrirá sus puertas en Chile. La <a href="https://www.bcn.cl/leychile/navegar?idNorma=1219578" target="_blank" rel="noopener">Ley 21.791</a>, publicada en el Diario Oficial el 17 de diciembre de 2025, restableció el llamado «feriado bancario»: ese día las sucursales no atienden presencialmente al público. El <strong>último día hábil bancario del año es el miércoles 30 de diciembre</strong>, la fecha límite real para cualquier trámite de ventanilla.</p>
<p>Este artículo revisa el texto de la Ley 21.791, la Ley General de Bancos que modifica y la información publicada por la Comisión para el Mercado Financiero (CMF). Fecha de corte: 26 de noviembre de 2026. No cubre los horarios comerciales ni el feriado irrenunciable del 1 de enero: aquí solo va la regla bancaria.</p>

<h2>Qué ordena la Ley 21.791</h2>
<p>La ley agregó un inciso al artículo 38 de la Ley General de Bancos (el texto refundido fijado por el <a href="https://www.bcn.cl/leychile/navegar?idNorma=83135" target="_blank" rel="noopener">DFL N.º 3, de 1997</a>): «los bancos no atenderán presencialmente al público el 31 de diciembre de cada año, ni los días sábados de cada semana, salvo autorización de la Comisión». La norma fue promulgada el 10 de diciembre de 2025 y publicada una semana después.</p>
<p>Dos detalles del texto importan para el usuario. Primero, la palabra «presencialmente»: el cierre es de la ventanilla, no del sistema financiero. Segundo, la ley deja una puerta abierta: la CMF puede autorizar atención excepcional, algo que en la práctica se reserva para situaciones especiales y no debe darse por sentado.</p>
<p>La misma norma precisa que esos días «en ningún caso deberán considerarse festivos o feriados para los efectos legales, excepto en lo que se refiere al pago y protesto de letras de cambio». Es decir, el 31 de diciembre cierra el banco, pero no se transforma en un feriado para el resto del país.</p>

<h2>Una regla que vuelve: del feriado bancario histórico a la Ley Fintec</h2>
<p>El cierre del 31 de diciembre no es nuevo. Durante décadas la Ley General de Bancos ordenó que las sucursales no atendieran ese día, pensando en los procesos de cierre contable y de sistemas que las propias instituciones hacen al terminar el año. La <a href="https://www.bcn.cl/leychile/navegar?idNorma=1187323" target="_blank" rel="noopener">Ley 21.521</a> —la «Ley Fintec» de 2023— eliminó esa disposición, por lo que el cierre del 31 de diciembre dejó de ser obligatorio mientras estuvo derogado.</p>
<p>En diciembre de 2025 el Congreso aprobó la Ley 21.791, que repuso el cierre. La propia CMF lo comunicó el 24 de diciembre de 2025: «de acuerdo con lo dispuesto en la Ley N.º 21.791, el miércoles 31 de diciembre las sucursales bancarias no atenderán al público», y recomendó realizar los trámites presenciales con anticipación. Esa misma regla rige ahora para el jueves 31 de diciembre de 2026.</p>

<h2>El calendario real de la última semana de 2026</h2>
<p>La última semana de diciembre de 2026 encadena dos cierres distintos que conviene no confundir:</p>
<ul>
<li><strong>Viernes 25 de diciembre:</strong> feriado legal, además irrenunciable para el comercio (Ley 19.973). Bancos y comercio cerrados.</li>
<li><strong>Sábado 26 y domingo 27:</strong> fin de semana normal; sin atención bancaria presencial (los sábados están cerrados por la misma Ley 21.791).</li>
<li><strong>Lunes 28, martes 29 y miércoles 30:</strong> días hábiles bancarios con atención normal de sucursales.</li>
<li><strong>Jueves 31 de diciembre:</strong> feriado bancario. Sin atención presencial; para el resto de actividades es un día hábil.</li>
<li><strong>Viernes 1 de enero de 2027:</strong> feriado legal e irrenunciable para el comercio.</li>
</ul>
<p>En la práctica, la ventana para resolver asuntos presenciales antes de que cambie el año son solo esos tres días: lunes 28, martes 29 y miércoles 30. Una precisión: la <a href="/calculadoras/calculadora-dias-habiles">calculadora de días hábiles</a> descuenta los feriados legales generales —y los sábados solo en el cómputo administrativo/laboral; en el judicial el sábado no feriado sí cuenta—, por lo que el 31 de diciembre lo cuenta como hábil en ambos modos —correcto para plazos administrativos y judiciales, que el cierre bancario no suspende—. Para la ventana de atención presencial bancaria, la regla es la de esta lista: ventanilla hasta el miércoles 30.</p>

<h2>Qué trámites conviene cerrar antes del 30 de diciembre</h2>
<p>Todo lo que exige una sucursal abierta o un ejecutivo tiene fecha de vencimiento efectiva el miércoles 30. Los casos más frecuentes:</p>
<ul>
<li><strong>Obtener o renovar tarjetas, chequeras o documentos físicos</strong> que se retiran en sucursal.</li>
<li><strong>Firmar operaciones presenciales:</strong> apertura de productos, mandatos, instrucciones notariales o trámites hipotecarios que dependan de una firma ante el banco.</li>
<li><strong>Reclamos o requerimientos formales</strong> que la institución exige canalizar en ventanilla.</li>
<li><strong>Documentos de pago con vencimiento cercano:</strong> la ley solo trata el feriado bancario como feriado para el pago y protesto de letras de cambio; para cheques y otros trámites con plazo no hay una prórroga automática comparable, así que conviene depositarlos o presentarlos a más tardar el 30.</li>
<li><strong>Operaciones de empresas con corte anual:</strong> cierres de caja, remesas, depósitos de fin de mes o pagos de nómina programados por la tesorería.</li>
</ul>
<p>Si el trámite queda para enero, el primer día hábil bancario de 2027 es el lunes 4 de enero, porque el viernes 1 es feriado legal y el sábado 2 tampoco hay atención presencial.</p>

<h2>Lo que sigue funcionando el 31 de diciembre</h2>
<p>La ley solo cierra la puerta física. La banca digital no se detiene:</p>
<ul>
<li>Transferencias electrónicas de fondos entre bancos.</li>
<li>Pago de cuentas, tarjetas y servicios por internet o aplicación.</li>
<li>Cajeros automáticos y puntos de autoservicio.</li>
<li>Compras con tarjetas de débito y crédito.</li>
</ul>
<p>La advertencia práctica es distinta: aunque el canal funcione, cualquier operación que necesite la aprobación de una persona —un aumento de límite, un desbloqueo presencial, una carta de referencia— esperará hasta el siguiente día hábil. La CMF recomendó exactamente eso cuando restableció la regla: hacer los trámites presenciales «con la debida anticipación».</p>

<h2>No confundir con el feriado del 1 de enero</h2>
<p>Son dos reglas distintas que se tocan en el calendario. El <strong>31 de diciembre</strong> es feriado bancario: afecta solo a las sucursales y solo por la Ley General de Bancos. El <strong>1 de enero</strong> es feriado legal general y, además, irrenunciable para los trabajadores del comercio según la <a href="https://www.bcn.cl/leychile/navegar?idNorma=230132" target="_blank" rel="noopener">Ley 19.973</a>: ese día no trabaja el comercio, con las excepciones de siempre (restaurantes, combustible, farmacias de turno, casinos, aeropuertos). El detalle de ese feriado está en el artículo del <a href="/blog/feriado-irrenunciable-25-diciembre-2026">feriado irrenunciable de diciembre</a> y en la <a href="/guias/feriados-chile-2027">guía de feriados de Chile 2027</a>.</p>
<p>En resumen: el jueves 31 de diciembre de 2026 el país trabaja, pero el banco no. Cualquier firma, retiro o trámite de ventanilla debe resolverse el miércoles 30 a más tardar; el resto se mueve al lunes 4 de enero de 2027.</p>

<h2>Fuentes consultadas</h2>
<p>Contenido verificado el 26 de noviembre de 2026 con el texto de la <a href="https://www.bcn.cl/leychile/navegar?idNorma=1219578" target="_blank" rel="noopener">Ley 21.791</a> publicado en el Diario Oficial, la <a href="https://www.bcn.cl/leychile/navegar?idNorma=83135" target="_blank" rel="noopener">Ley General de Bancos (DFL N.º 3 de 1997, art. 38)</a>, la <a href="https://www.bcn.cl/leychile/navegar?idNorma=1187323" target="_blank" rel="noopener">Ley 21.521 (Ley Fintec)</a> en Ley Chile y el comunicado de la <a href="https://www.cmfchile.cl/portal/prensa/615/w3-article-102258.html" target="_blank" rel="noopener">CMF sobre el feriado bancario</a> del 24 de diciembre de 2025.</p>
<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">ℹ️</span><div class="callout__body"><strong>Ten en cuenta</strong><p>Artículo informativo. Los horarios específicos de cada institución los confirma la propia CMF o el banco; ante una obligación con plazo legal, prevalece la norma que rija ese plazo.</p></div></aside>
<p>Para planificar plazos sobre el calendario, revisa la <a href="/calculadoras/calculadora-dias-habiles">calculadora de días hábiles</a> y la <a href="/guias/feriados-chile-2027">guía de feriados 2027</a>.</p>`,
    sources: [
      {
        label: 'Ley Chile — Ley 21.791 (feriado bancario)',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1219578',
      },
      {
        label: 'Ley Chile — Ley General de Bancos, DFL N.º 3 de 1997 (art. 38)',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=83135',
      },
      {
        label: 'Ley Chile — Ley 21.521 (Ley Fintec)',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1187323',
      },
      {
        label: 'CMF — Feriado bancario (comunicado 24-dic-2025)',
        url: 'https://www.cmfchile.cl/portal/prensa/615/w3-article-102258.html',
      },
    ],
  },
  {
    slug: 'embargos-cae-tgr-2026-cuentas-bienes-raices',
    embedCalculatorId: 'credito-cae',
    title: 'Embargos CAE por TGR en Chile 2027: plazos y defensas',
    description:
      'Cómo la Tesorería cobró deudas CAE morosas en 2026: notificaciones, convenios, embargos de cuentas y bienes raíces, tramos de ingreso y debate legal. Fuentes TGR y guía práctica.',
    date: '2026-07-10',
    updatedAt: '2026-12-30',
    category: 'educacion',
    readingTime: 14,
    relatedGuia: 'credito-cae-educacion-chile',
    seoTitle: 'Embargos CAE 2026: TGR, cuentas y bienes raíces',
    seoDescription:
      'Embargos y retenciones por CAE moroso en 2026: cuentas, inmuebles, convenios TGR y tramo >$5 millones. Fuentes oficiales y qué hacer si te notifican.',
    keywords: [
      'embargo CAE 2026',
      'TGR embargos CAE',
      'embargo cuentas bancarias CAE',
      'embargo bienes raíces CAE',
      'deuda CAE Tesorería',
      'tgr.cl/cae',
      'convenio pago CAE TGR',
      'cobro fiscal CAE',
      'garantía estatal CAE mora',
      'remate judicial CAE',
    ],
    relatedCalculators: [
      'calculadora-credito-cae',
      'calculadora-uf-clp',
      'calculadora-sueldo-liquido',
      'calculadora-intereses-mora',
    ],
    faq: [
      {
        question: '¿Puede la TGR embargar mi cuenta por el CAE?',
        answer:
          'Según la Tesorería, cuando la deuda CAE está en mora y el Fisco ya asumió el cobro (garantía estatal pagada al banco), puede aplicar retenciones y embargos de activos financieros, incluidas cuentas bancarias, depósitos y fondos mutuos, conforme a la normativa que invoca. No aplica al CAE al día con el banco/Ingresa.',
      },
      {
        question: '¿También embargan bienes raíces?',
        answer:
          'Sí. El 4 de junio de 2026 la TGR informó el inicio de embargos sobre bienes raíces a deudores CAE que no regularizaron tras notificaciones, partiendo por Antofagasta, La Araucanía y Los Lagos, con extensión al resto del país, e incluso advirtió posible remate judicial si no se regulariza.',
      },
      {
        question: '¿Qué convenio CAE ofrece actualmente la TGR?',
        answer:
          'El portal de ayuda vigente de TGR informa convenios de 12, 18 o 24 cuotas para deudas morosas de al menos 1 UTM. Según el comportamiento en convenios anteriores, pie y cuota representan al menos 10%, 15% o 20% de los ingresos registrados, con mínimo de 1 UTM. El anuncio de abril dirigió cobro inmediato al tramo sobre $5 millones, pero no conviene convertir ese corte operativo en una prohibición legal permanente: consulta la oferta que aparece en tu expediente.',
      },
      {
        question: '¿Es lo mismo que el cobro de Ingresa o del banco?',
        answer:
          'No. Ingresa/banco administran el crédito vigente. La TGR actúa cuando la deuda ya es de cobro fiscal tras la garantía estatal. Identifica en la notificación quién es el acreedor antes de pagar o firmar.',
      },
      {
        question: '¿El cobro por la TGR es pacífico en tribunales?',
        answer:
          'No. En 2026 hubo decisiones contradictorias y luego fallos de cortes que respaldaron el procedimiento, además de cientos de recursos de protección declarados inadmisibles. Esa inadmisibilidad no necesariamente resuelve todas las defensas de fondo: también puede indicar que la protección no era la vía idónea. La notificación y el expediente deben ser revisados dentro de plazo por un profesional.',
      },
    ],
    content: `<aside class="callout callout--warning"><span class="callout__icon" aria-hidden="true">⚠️</span><div class="callout__body"><strong>Qué es (y qué no es) este artículo</strong><p>Es una <strong>síntesis periodística y normativa de 2026</strong> a partir de comunicados de la <strong>Tesorería General de la República (TGR)</strong> y cobertura confiable. <strong>No es asesoría legal</strong> ni un listado de quién será embargado. Si recibiste notificación o retención, prioriza <a href="https://tgr.gob.cl" target="_blank" rel="noopener">TGR</a> / <a href="https://tgr.cl/cae" target="_blank" rel="noopener">tgr.cl/cae</a> y un abogado.</p></div></aside>

<p>En 2026, miles de personas con <strong>Crédito con Aval del Estado (CAE)</strong> en mora vieron algo que antes parecía lejano: la <strong>Tesorería</strong> cobrando como si el Estado fuera el acreedor — y, en etapas sucesivas, <strong>reteniendo fondos en cuentas</strong> y <strong>embargando bienes raíces</strong>. Si buscas <em>embargo CAE</em>, <em>TGR cuentas bancarias</em> o <em>embargo inmueble CAE</em>, este texto ordena la cronología, el mecanismo y las fuentes oficiales.</p>

<p>Para simular una <strong>cuota teórica</strong> (no un embargo), usa la <a href="/calculadoras/calculadora-credito-cae">calculadora / simulador CAE</a>. Para el régimen de pago y renegociación en Ingresa, ve también <a href="/blog/cae-renegociacion-condonacion-2026">CAE 2026: cuota, renegociación y condonación</a> y la <a href="/guias/credito-cae-educacion-chile">guía pillar del CAE</a>.</p>

<h2>1. La pregunta correcta: ¿deuda al banco o deuda al Fisco?</h2>
<p>El CAE nace como financiamiento estudiantil con <strong>garantía del Estado</strong> (marco de la <a href="https://www.bcn.cl/leychile/navegar?idNorma=239034" target="_blank" rel="noopener">Ley 20.027</a>). Mientras pagas al día, tu contraparte operativa suele ser el <strong>banco</strong> y/o <strong>Comisión Ingresa</strong>.</p>
<p>La situación cambia si hay <strong>mora grave</strong> y el banco <strong>hace efectiva la garantía</strong>:</p>
<ol class="steps">
<li>Dejas de pagar cuotas al acreedor bancario.</li>
<li>El <strong>Fisco paga al banco</strong> (o parte de la deuda) por la garantía.</li>
<li>El <strong>Estado pasa a ser acreedor</strong> de esa obligación.</li>
<li>La <strong>TGR</strong> cobra para recuperar recursos fiscales.</li>
</ol>
<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">ℹ️</span><div class="callout__body"><strong>No es “todo el CAE del país”</strong><p>Tener CAE <strong>no implica</strong> embargo. El foco de los comunicados TGR es la <strong>mora ya fiscalizada</strong> y la no regularización tras notificaciones. Un egresado al día con Ingresa no es el mismo caso que un moroso en cobro TGR.</p></div></aside>

<h2>2. Cronología 2026 (fuente TGR)</h2>
<table>
<thead>
<tr><th>Fecha</th><th>Hito (resumen)</th><th>Fuente</th></tr>
</thead>
<tbody>
<tr>
<td><strong>6 abr 2026</strong></td>
<td>TGR anuncia proceso de cobro de deudas CAE; stock de deuda del orden de <strong>$4 billones</strong> (dato 2025 en el comunicado) y <strong>+550 mil</strong> personas en mora. Cobro <strong>segmentado por ingresos</strong>.</td>
<td><a href="https://tgr.gob.cl/2026/04/06/tgr-inicia-proceso-de-cobro-a-deudores-cae-y-refuerza-alternativas-para-regularizar-su-situacion/noticias/" target="_blank" rel="noopener">TGR 6-abr</a></td>
</tr>
<tr>
<td><strong>1–6 abr 2026</strong></td>
<td><strong>Convenios</strong> para ingresos mensuales <strong>menores a $5 millones</strong> (deuda ≥ 1 UTM en el diseño anunciado). Canal <strong>tgr.cl/cae</strong>.</td>
<td>Mismo comunicado</td>
</tr>
<tr>
<td><strong>6 abr 2026</strong></td>
<td>Morosos con ingresos <strong>sobre $5 millones</strong>: cobro con acciones más directas, <strong>sin acceso a esos convenios</strong> (según el anuncio).</td>
<td>Mismo comunicado</td>
</tr>
<tr>
<td><strong>23 abr 2026</strong></td>
<td>Inicio de <strong>embargos y retenciones</strong> a tramo de mayores ingresos: cuentas, DAP, fondos mutuos; también inmuebles y vehículos. Universo inicial citado: <strong>1.340 casos</strong>.</td>
<td><a href="https://tgr.gob.cl/2026/04/23/tgr-inicia-embargos-y-retenciones-a-deudores-cae-con-ingresos-sobre-5-millones/noticias/" target="_blank" rel="noopener">TGR 23-abr</a></td>
</tr>
<tr>
<td><strong>4 jun 2026</strong></td>
<td>Inicio de <strong>embargos de bienes raíces</strong> a quienes no regularizaron. Primeras regiones: <strong>Antofagasta, La Araucanía, Los Lagos</strong>; extensión al resto del país. Advertencia de posible <strong>remate judicial</strong>.</td>
<td><a href="https://tgr.gob.cl/2026/06/04/tgr-inicia-embargos-de-bienes-raices-a-deudores-del-credito-con-aval-del-estado/noticias/" target="_blank" rel="noopener">TGR 4-jun</a></td>
</tr>
</tbody>
</table>
<p>En balances de recaudación de abril, la TGR reportó cifras del orden de <strong>más de $20 mil millones</strong> en estrategias de cobro 2026 hasta ese corte, <strong>más de 7.500 convenios</strong> y montos de regularización del mes de abril en miles de millones de pesos (detalle en el comunicado del 23 de abril).</p>

<h2>3. Qué bienes ha mencionado la TGR</h2>
<ul class="data-grid">
<li><span class="data-grid__label">Cuentas y dinero</span><span class="data-grid__value">Cuentas bancarias, retenciones</span></li>
<li><span class="data-grid__label">Inversiones</span><span class="data-grid__value">DAP, fondos mutuos y similares</span></li>
<li><span class="data-grid__label">Muebles relevantes</span><span class="data-grid__value">Vehículos (citados en abr-2026)</span></li>
<li><span class="data-grid__label">Inmuebles</span><span class="data-grid__value">Bienes raíces + posible remate</span></li>
</ul>
<p>La palabra “embargo” no significa que todos esos bienes hayan sido vendidos. Según el portal de ayuda de TGR, el embargo retiene bienes para impedir su libre disposición y garantizar una obligación demandada. En una cuenta puede materializarse como retención de fondos; en un vehículo o inmueble puede quedar una prohibición inscrita; el <strong>remate</strong> es una etapa posterior y no una consecuencia instantánea de la primera notificación.</p>

<table>
<thead><tr><th>Actuación</th><th>Qué ocurre</th><th>Qué revisar</th></tr></thead>
<tbody>
<tr><td>Compensación o retención tributaria</td><td>TGR aplica una devolución o crédito fiscal disponible a una deuda</td><td>Fundamento, período y detalle de la compensación</td></tr>
<tr><td>Embargo de cuenta o inversión</td><td>El tercero retenedor inmoviliza o entrega fondos según la orden</td><td>Resolución, monto, banco y origen de los fondos</td></tr>
<tr><td>Embargo de vehículo o inmueble</td><td>Restringe su disposición y garantiza la deuda</td><td>Inscripción, tasación, deuda actualizada y eventual exceso</td></tr>
<tr><td>Remate</td><td>El bien se realiza dentro del procedimiento para pagar la obligación</td><td>Resolución, fecha, publicaciones y defensas pendientes</td></tr>
</tbody>
</table>

<h3>¿El sueldo depositado sigue protegido?</h3>
<p>El artículo 57 del Código del Trabajo declara inembargables las remuneraciones y cotizaciones previsionales, salvo la parte que exceda de <strong>56 UF</strong> y excepciones como pensiones de alimentos. El artículo 445 del Código de Procedimiento Civil también remite a esa protección. Sin embargo, en la controversia CAE de 2026 se discutió si el dinero conserva su naturaleza remuneracional una vez abonado en una cuenta bancaria. TGR ha defendido que el depósito pasa a ser un activo financiero; deudores y parlamentarios han sostenido lo contrario.</p>
<p>Por esa disputa, una persona a la que retuvieron la cuenta donde recibe su sueldo no debería asumir ni que todo el saldo era intocable ni que la orden es inapelable. Debe reunir liquidaciones, cartolas que muestren el abono, resolución de embargo y movimientos posteriores. Esa trazabilidad permite plantear una defensa concreta; una captura de redes no prueba el origen del dinero.</p>

<h3>Bienes inembargables y pertenencias de terceros</h3>
<p>El artículo 445 contiene un listado de bienes protegidos, entre ellos determinadas remuneraciones, cotizaciones previsionales, elementos indispensables para el ejercicio personal del oficio y bienes básicos del hogar en los términos de la norma. La protección no cubre automáticamente toda pertenencia dentro de una vivienda.</p>
<p>Las consultas en comunidades mostraron otro problema recurrente: la diligencia llega al domicilio de un familiar donde el deudor ya no vive. TGR indica que un tercero afectado debe hacer valer su dominio mediante una <strong>tercería ante el tribunal civil</strong> en la segunda etapa del cobro. Facturas, contratos, transferencias, inventarios y certificados pueden acreditar propiedad; decir verbalmente “esto es de mi tía” puede no bastar.</p>

<h2>4. Tramos de ingreso: $5 millones y el relato de $3,5 millones</h2>
<p>En <strong>abril</strong>, la línea dura del comunicado oficial fue <strong>ingresos mensuales superiores a $5 millones</strong> (sin convenio de ese paquete).</p>
<p>En <strong>junio</strong>, la cobertura de prensa citó a autoridades indicando que el foco efectivo se había ampliado a rentas <strong>iguales o superiores a $3,5 millones</strong>, y reportó más de 1.500 embargos en un corte de ese mes. Son datos de priorización, no un piso de inmunidad: una persona bajo ese ingreso no obtiene por ello una declaración legal de incobrabilidad.</p>
<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">ℹ️</span><div class="callout__body"><strong>Ingresos según Operación Renta</strong><p>Los tramos de convenio se anclaron a información de renta (p. ej. Operación Renta del año anterior). Cesantía o falta de F22: la TGR indicó vías para acreditar situación en Oficina Virtual. Ver siempre el instructivo vigente en <strong>tgr.cl/cae</strong>.</p></div></aside>

<h3>Condiciones del convenio que hoy publica TGR</h3>
<p>La ficha operativa vigente permite crear un convenio para una deuda CAE morosa de al menos 1 UTM. Ofrece <strong>12, 18 o 24 cuotas</strong>, dependiendo del comportamiento de pago. Pie y cuotas equivalen, como mínimo, a 10%, 15% o 20% de los ingresos registrados según convenios anteriores, y ningún pago puede ser inferior a 1 UTM.</p>
<p>Esto obliga a separar el anuncio político de abril de la oferta que el sistema muestra hoy. El corte de $5 millones explicó quién recibió acciones directas en la primera fase; no reemplaza la evaluación individual ni las condiciones actuales del portal. Antes de aceptar, descarga la deuda neta, número de cuotas, pie, reajustes y efecto del incumplimiento.</p>

<h2>5. Debate legal: ¿crédito fiscal o crédito civil?</h2>
<p>Aquí no hay un “sí/no” simple en un solo tuit:</p>
<ul>
<li><strong>TGR y Gobierno</strong> sostienen que actúan con atribuciones legales para recuperar recursos fiscales ya desembolsados por la garantía (el Estado gasta cientos de millones de dólares al año cubriendo impagos a bancos, según declaraciones de Hacienda en prensa).</li>
<li><strong>Críticos</strong> argumentan que el CAE nace como crédito civil y que el procedimiento del Código Tributario no puede extenderse sin una habilitación inequívoca. También cuestionan la afectación de remuneraciones ya depositadas.</li>
<li>En mayo y junio se conocieron decisiones de distinto signo. La Corte de Apelaciones de Valparaíso rechazó recursos —entre ellos el Rol 3249-2026 citado por TGR— y consideró amparada la recuperación de fondos públicos. En Arica también se informaron resoluciones no uniformes.</li>
<li>La Corte Suprema declaró inadmisibles cientos de recursos de protección. Eso impide tramitar esas acciones, pero no equivale por sí solo a una sentencia general que decida cada excepción, tercería o alegación dentro del procedimiento ejecutivo.</li>
</ul>
<p><strong>Conclusión práctica:</strong> la TGR está cobrando y los fallos más recientes reforzaron su posición, pero la defensa no se resume en presentar un recurso de protección idéntico al de otra persona. Importan la forma de notificación, el título cobrado, la prescripción alegada, la propiedad del bien, el exceso del embargo y el origen de los fondos. Un fallo de prensa no reemplaza el expediente individual.</p>

<h2>6. Qué hacer si te notificaron o te retuvieron fondos</h2>
<ol class="steps">
<li><strong>Identifica al acreedor</strong> en la cartola o citación: ¿TGR, banco o Ingresa?</li>
<li><strong>Descarga el expediente</strong> de cobranza en TGR o solicítalo en la oficina que lleva la ejecución. No trabajes solo con el SMS o la carta inicial.</li>
<li><strong>Consulta la deuda</strong> en <a href="https://tgr.cl/cae" target="_blank" rel="noopener">tgr.cl/cae</a> y separa capital, reajustes, intereses, pagos y eventual convenio.</li>
<li><strong>Anota fecha y forma de notificación.</strong> El portal general de cobranza de TGR informa 10 días hábiles para oponer excepciones, contados desde el requerimiento personal o desde el primer embargo cuando la notificación fue por cédula. La regla aplicable debe revisarse en el expediente.</li>
<li><strong>Documenta el origen del bien.</strong> Para una cuenta, cartolas y liquidaciones; para una casa o vehículo, inscripción y gravámenes; para bienes de terceros, prueba de propiedad.</li>
<li><strong>Evalúa convenio y defensas por separado.</strong> Firmar un convenio puede tener efectos sobre la cobranza; no lo uses solo para ganar tiempo sin entender pie, cuotas e incumplimiento.</li>
<li><strong>Busca asesoría inmediata</strong> si hay dinero retenido, inmueble, vehículo o bienes ajenos. Las excepciones y tercerías tienen requisitos que una solicitud genérica en TGR no reemplaza.</li>
</ol>

<h3>Después de pagar: el embargo no se alza solo</h3>
<p>TGR advierte que el pago total no produce automáticamente el alzamiento. Debes solicitarlo expresamente y acreditar la extinción de la deuda. La ficha oficial indica un plazo de resolución esperado de hasta siete días hábiles, aunque la eliminación efectiva de una inscripción puede tardar más por el Conservador de Bienes Raíces, Registro de Vehículos u otra entidad.</p>
<p>Si los bienes retenidos exceden claramente lo necesario, TGR permite pedir <strong>disminución</strong>; si ofreces otro bien de igual o mayor valor y sin gravámenes, puedes solicitar <strong>sustitución</strong>. Suscribir un convenio suspende el cobro de la deuda incluida, pero no da por sí solo derecho al alzamiento: la propia TGR exige pago íntegro del convenio para solicitarlo.</p>

<h3>Vivienda familiar y exclusión temporal</h3>
<p>El portal de TGR contempla una exclusión temporal excepcional cuando continuar la ejecución puede dejar al deudor y su familia sin vivienda, el único bien embargado es el inmueble en que habitan y su valor no supera considerablemente el avalúo exento de contribuciones. Se exige acreditar la situación socioeconómica con informe social o Registro Social de Hogares y suele referirse a causas cercanas al remate. No es una condonación ni una protección automática de toda vivienda: pregunta si el mecanismo es admisible en tu expediente CAE y presenta antecedentes antes de la subasta.</p>
<aside class="callout callout--warning"><span class="callout__icon" aria-hidden="true">⚠️</span><div class="callout__body"><strong>Estafas</strong><p>No pagues a terceros que te escriban por WhatsApp “por el CAE”. Usa solo dominios oficiales (<strong>tgr.gob.cl</strong> / <strong>tgr.cl</strong>, <strong>ingresa.cl</strong>) y ClaveÚnica.</p></div></aside>

<h2>7. Cómo se relaciona con la calculadora de cuota</h2>
<p>La <a href="/calculadoras/calculadora-credito-cae">calculadora CAE de CalculaChile</a> estima un <strong>dividendo teórico (PMT)</strong> a tasa 2%, plazo, gracia y opcionalmente tu cuota como <strong>% del ingreso</strong> (comparación educativa con la rebaja al 10% de la renta bruta de la Ley 20.634). Eso sirve para planificar y entender órdenes de magnitud.</p>
<p><strong>No calcula:</strong> embargos, remates, montos de retención en cuenta, ni si estás en la nómina TGR. Esas son etapas de <strong>cobranza fiscal</strong>, no de simulación de arancel.</p>
<div class="numeric-example"><div class="numeric-example__title">Ejemplo educativo (no es tu caso TGR)</div><ul>
<li>Capital simulado $15.000.000 · tasa 2% · 180 meses → dividendo PMT del orden de cientos de miles de pesos (usa la calculadora con la UF del día).</li>
<li>Si tu bruto es $1.200.000, el 10% son $120.000: la calculadora te muestra si el PMT supera ese tope de referencia.</li>
<li>Si ya estás en cobro TGR, el número relevante es el de la <strong>cartola fiscal</strong>, no el PMT del blog.</li>
</ul><span class="total">Simula aquí · regulariza allá (Ingresa o TGR)</span></div>

<h2>8. Preguntas frecuentes de búsqueda</h2>
<p><strong>¿Me pueden quitar la casa por el CAE?</strong> La TGR ha embargado bienes raíces y comunicado que un proceso puede avanzar a remate si no hay regularización. Embargo no es pérdida inmediata: revisa expediente, inscripción, deuda, alternativas de pago y posible exclusión temporal antes de la fecha de subasta.</p>
<p><strong>¿Me pueden vaciar la cuenta del sueldo?</strong> TGR incluyó cuentas entre los activos financieros retenidos. El artículo 57 protege remuneraciones hasta 56 UF, pero en 2026 se discutió si esa calidad permanece después del depósito. Guarda cartolas y liquidaciones y reclama con fundamento individual; no supongas que el banco identificará por sí solo cada peso.</p>
<p><strong>¿Esto lo inventó solo el gobierno 2026?</strong> El CAE y la garantía estatal son anteriores. Lo que se intensificó en 2026, según comunicados y coberturas, es la <strong>estrategia de cobro TGR</strong> (segmentación, convenios, embargos de cuentas e inmuebles) bajo la administración vigente ese año.</p>

<h2>9. Fuentes oficiales y de contexto</h2>
<ul>
<li><a href="https://tgr.gob.cl/2026/04/06/tgr-inicia-proceso-de-cobro-a-deudores-cae-y-refuerza-alternativas-para-regularizar-su-situacion/noticias/" target="_blank" rel="noopener">TGR — inicio proceso de cobro CAE (6 abr 2026)</a></li>
<li><a href="https://tgr.gob.cl/2026/04/23/tgr-inicia-embargos-y-retenciones-a-deudores-cae-con-ingresos-sobre-5-millones/noticias/" target="_blank" rel="noopener">TGR — embargos y retenciones &gt;$5 millones (23 abr 2026)</a></li>
<li><a href="https://tgr.gob.cl/2026/06/04/tgr-inicia-embargos-de-bienes-raices-a-deudores-del-credito-con-aval-del-estado/noticias/" target="_blank" rel="noopener">TGR — embargos de bienes raíces (4 jun 2026)</a></li>
<li><a href="https://tgr.cl/cae" target="_blank" rel="noopener">Portal tgr.cl/cae</a> · <a href="https://www.ingresa.cl" target="_blank" rel="noopener">Ingresa</a></li>
<li><a href="https://www.bcn.cl/leychile/navegar?idNorma=239034" target="_blank" rel="noopener">Ley 20.027 (CAE)</a> · <a href="https://www.bcn.cl/leychile/navegar?idNorma=1044419" target="_blank" rel="noopener">Ley 20.634</a> (tasa de 2% y rebaja de la cuota al 10% de la renta)</li>
<li><a href="https://portal-ayuda.tgr.cl/ayuda/convenios-particulares/crear-convenio-de-pago-para-el-credito-de-educacion-superior-con-aval-del-estado-cae" target="_blank" rel="noopener">TGR — convenio de pago CAE</a> · <a href="https://portal-ayuda.tgr.cl/ayuda/embargos/solicitar-alzar-sustituir-o-disminuir-bienes-embargados-por-tgr" target="_blank" rel="noopener">alzamiento, sustitución y disminución</a></li>
<li><a href="https://www.bcn.cl/leychile/navegar?idNorma=207436&idParte=8511896" target="_blank" rel="noopener">Código del Trabajo, artículo 57</a> · <a href="https://www.bcn.cl/leychile/navegar?idNorma=22740&idParte=8767318" target="_blank" rel="noopener">Código de Procedimiento Civil, artículo 445</a></li>
</ul>
<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">ℹ️</span><div class="callout__body"><strong>Ten en cuenta</strong><p>Artículo informativo actualizado a julio 2026. No es dictamen de la TGR, Ingresa, MINEDUC ni un tribunal. Montos, tramos y plazos pueden cambiar. Prevalecen la notificación oficial y la normativa vigente. CalculaChile no gestiona embargos ni pagos.</p></div></aside>
<p>Para profundizar: <a href="/calculadoras/calculadora-credito-cae">simulador de cuota CAE</a> · <a href="/blog/cae-renegociacion-condonacion-2026">renegociación y condonación</a> · <a href="/guias/credito-cae-educacion-chile">guía CAE</a> · <a href="/calculadoras/calculadora-sueldo-liquido">sueldo líquido</a> (para contrastar carga de cuota vs ingreso).</p>`,
  },
  {
    slug: 'finiquito-2026-ejemplo-sueldo-minimo',
    embedCalculatorId: 'finiquito',
    title: 'Finiquito 2026 con sueldo mínimo $553.553: ejemplos de despido y renuncia',
    description:
      'Cuánto puede dar un finiquito con sueldo base mínimo 2026 de $553.553: despido vs renuncia, gratificación mensual, vacaciones con calendario, descuento AFC y ejemplos auditables.',
    date: '2026-07-10',
    updatedAt: '2026-12-30',
    category: 'laboral',
    readingTime: 15,
    relatedGuia: 'finiquito-laboral-chile',
    seoTitle: 'Finiquito 2026 con sueldo mínimo $553.553: ejemplos',
    seoDescription:
      'Ejemplos de finiquito con IMM $553.553 (Ley 21.830): indemnización, aviso, vacaciones y renuncia. Plazo 10 días hábiles. Fuentes DT y Código del Trabajo.',
    keywords: [
      'finiquito 2026 sueldo mínimo',
      'finiquito con ingreso mínimo',
      'cuánto me toca de finiquito sueldo mínimo',
      'finiquito $553.553',
      'indemnización años de servicio sueldo mínimo',
      'finiquito renuncia vs despido',
      'plazo pago finiquito 10 días hábiles',
      'calcular finiquito Chile 2026',
    ],
    relatedCalculators: [
      'calculadora-finiquito',
      'calculadora-indemnizacion-anos-servicio',
      'calculadora-vacaciones-proporcionales',
      'calculadora-sueldo-liquido',
      'calculadora-gratificacion-legal',
    ],
    faq: [
      {
        question: '¿Cuánto finiquito me corresponde con el sueldo mínimo 2026?',
        answer:
          'No existe un monto único. Con sueldo base mínimo de $553.553, tres años computables y despido por necesidades de la empresa sin aviso, años de servicio más aviso suman $2.214.212 antes de vacaciones, remuneraciones pendientes y eventual imputación AFC. Si además recibías gratificación mensual u otra remuneración periódica que integra la base del artículo 172, el cálculo puede ser mayor.',
      },
      {
        question: '¿Si renuncio me pagan indemnización por años de servicio?',
        answer:
          'En la regla general del Código del Trabajo, la renuncia voluntaria no genera indemnización por años de servicio ni indemnización sustitutiva del aviso. Sí suelen liquidarse feriado/vacaciones pendientes o proporcionales y otros conceptos devengados. Confirma tu causal y contrato; no firmes un finiquito que no entiendas.',
      },
      {
        question: '¿Cuántos días tiene la empresa para pagar el finiquito?',
        answer:
          'Según la Dirección del Trabajo y el artículo 177 del Código del Trabajo (modificado por la Ley 20.684), el finiquito debe otorgarse y su pago ponerse a disposición del trabajador dentro de 10 días hábiles contados desde la separación. Solo si las partes lo acuerdan, el pago podría fraccionarse.',
      },
      {
        question: '¿El finiquito es lo mismo que el Seguro de Cesantía (AFC)?',
        answer:
          'No, pero pueden interactuar. Si el término es por artículo 161, el empleador puede imputar a la indemnización por años de servicio la parte de la Cuenta Individual formada por su aporte de 1,6%, certificada por AFC. No puede descontar el aporte de 0,6% del trabajador ni aplicar esa rebaja a sueldo, vacaciones o aviso previo.',
      },
      {
        question: '¿Hay tope si mi sueldo es el mínimo?',
        answer:
          'Con $553.553 brutos mensuales estás muy por debajo del tope de 90 UF que limita la base de la indemnización por años de servicio y del aviso previo (Art. 172 CdT). El tope de años (máximo 11 en la regla general) sí puede aplicar si llevas más de 11 años.',
      },
    ],
    content: `<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">📅</span><div class="callout__body"><strong>Cálculo histórico 2026:</strong><p>Los ejemplos usan el IMM de mayo–diciembre 2026 ($553.553). Para simular tu término de contrato en 2027 usa la <a href="/calculadoras/calculadora-finiquito">calculadora de finiquito 2027</a>.</p></div></aside>
<p>Calcula tu monto con la <a href="/calculadoras/calculadora-finiquito">calculadora de finiquito</a>.</p>
<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">ℹ️</span><div class="callout__body"><strong>IMM 2026 + finiquito</strong><p>Desde el <strong>1 de mayo de 2026</strong> el ingreso mínimo mensual para trabajadores de <strong>18 a 65 años</strong> es <strong>$553.553</strong> (Ley <strong>21.830</strong>; ficha de la <a href="https://www.dt.gob.cl/portal/1628/w3-article-60141.html" target="_blank" rel="noopener">Dirección del Trabajo</a>). Los ejemplos distinguen sueldo base, última remuneración para indemnizaciones y pagos pendientes: no son siempre la misma cifra.</p></div></aside>

<p>Si te despidieron o renunciaste ganando el sueldo mínimo, la pregunta suele ser la misma: <em>¿cuánto me tienen que pagar en el finiquito?</em> La respuesta no es un solo número: depende de la <strong>causal</strong>, la <strong>antigüedad</strong>, las <strong>vacaciones</strong> y lo que quede pendiente del mes. Aquí separas piezas legales y ves <strong>ejemplos con $553.553</strong>.</p>

<p>Mapa del clúster: hub <a href="/cesantia">/cesantia</a> · <a href="/blog/seguro-cesantia-finiquito-2026-afc">Seguro de Cesantía vs finiquito</a> · <a href="/blog/checklist-despues-despido-chile-2026">checklist post-despido</a> · <a href="/blog/sueldo-minimo-2026-calcular-liquido">sueldo mínimo líquido</a>.</p>

<h2>1. Qué va (y qué no va) en un finiquito</h2>
<p>El finiquito es el documento con el que se pone término al contrato y se liquidan, entre otros, conceptos como:</p>
<ul>
<li><strong>Remuneraciones pendientes</strong> (días del mes trabajados y no pagados).</li>
<li><strong>Feriado / vacaciones</strong> proporcionales o pendientes (Art. 67 y siguientes del Código del Trabajo; feriado legal general de 15 días hábiles al año).</li>
<li><strong>Indemnización por años de servicio</strong> (Art. 163), cuando la causal y la antigüedad la hacen exigible (caso típico de enseñanza: despido por necesidades de la empresa, Art. 161, con al menos un año de servicio).</li>
<li><strong>Indemnización sustitutiva del aviso previo</strong> (Art. 162): un mes de remuneración si, en las causales que lo exigen, el empleador no dio el aviso con al menos 30 días de anticipación.</li>
<li><strong>Gratificación u otros devengos</strong> solo si están pendientes. Si la gratificación fue anticipada y pagada mes a mes, no se suma otra vez todo el período en el finiquito; sí debe pagarse la cuota del último mes que aún se adeude.</li>
</ul>
<aside class="callout callout--warning"><span class="callout__icon" aria-hidden="true">⚠️</span><div class="callout__body"><strong>No sumes todos los campos de una simulación</strong><p>La calculadora separa escenarios, pero hoy no conoce la fecha exacta necesaria para incorporar sábados, domingos y festivos al feriado proporcional. Tampoco puede saber si la gratificación ya fue anticipada. Úsala como control preliminar y rehace esas líneas con liquidaciones, fecha de término y calendario.</p></div></aside>

<h2>2. Ingreso mínimo 2026 que usamos de base</h2>
<table>
<thead>
<tr><th>Tramo</th><th>IMM (desde 1 may 2026)</th><th>Fuente</th></tr>
</thead>
<tbody>
<tr>
<td>Trabajadores <strong>18 a 65 años</strong></td>
<td><strong>$553.553</strong></td>
<td><a href="https://www.dt.gob.cl/portal/1628/w3-article-60141.html" target="_blank" rel="noopener">DT — ingreso mínimo</a> · Ley 21.830</td>
</tr>
<tr>
<td><strong>Menores de 18</strong> y <strong>mayores de 65</strong></td>
<td><strong>$412.938</strong></td>
<td>Misma ficha DT</td>
</tr>
<tr>
<td>Fines <strong>no remuneracionales</strong></td>
<td><strong>$356.815</strong></td>
<td>Misma ficha DT</td>
</tr>
</tbody>
</table>
<p>El monto de $553.553 es un <strong>sueldo base mínimo</strong>, no un líquido y tampoco necesariamente el total bruto. Una liquidación puede agregar gratificación, bonos, comisiones y asignaciones. Para las indemnizaciones de los artículos 163 y 162, el artículo 172 utiliza la última remuneración mensual con sus propias inclusiones y exclusiones; para vacaciones, el artículo 71 usa remuneración íntegra. No copies el líquido depositado como base.</p>

<h3>La jornada parcial cambia el mínimo, no elimina derechos</h3>
<p>El sueldo mínimo puede ser proporcional si la jornada parcial pactada es de hasta 30 horas semanales. Una jornada superior a 30 horas y menor que la ordinaria no habilita por sí sola a rebajar el IMM. En cualquier caso, el finiquito conserva vacaciones, remuneraciones y las indemnizaciones que correspondan a la causal; lo que cambia es la base real pactada y pagada.</p>

<h2>3. Plazo de pago: 10 días hábiles</h2>
<p>La <a href="https://www.dt.gob.cl/portal/1628/w3-article-109632.html" target="_blank" rel="noopener">Dirección del Trabajo</a> y el <strong>artículo 177</strong> del Código del Trabajo (modificado por la <a href="https://www.bcn.cl/leychile/navegar?idNorma=1053719" target="_blank" rel="noopener">Ley 20.684</a>) establecen que el finiquito debe <strong>otorgarse</strong> y su <strong>pago ponerse a disposición</strong> del trabajador dentro de <strong>10 días hábiles</strong> contados desde la separación. Solo si las partes lo acuerdan, podría pagarse en cuotas.</p>
<p>Si hay diferencias (causal, montos, cotizaciones), puedes reclamar en la Inspección del Trabajo aunque aún no venza ese plazo. Detalle práctico en el <a href="/blog/checklist-despues-despido-chile-2026">checklist después de un despido</a> y en ChileAtiende (<a href="https://www.chileatiende.gob.cl/fichas/33522-finiquito-de-termino-de-contrato-de-trabajo" target="_blank" rel="noopener">ficha de finiquito</a>).</p>

<h2>4. Topes que importan (y por qué el mínimo casi no choca con 90 UF)</h2>
<ul>
<li><strong>Base de cálculo de indemnización y aviso:</strong> la remuneración mensual para ese fin no puede superar <strong>90 UF</strong> del último día del mes anterior al pago (<a href="https://www.dt.gob.cl/portal/1628/w3-article-60604.html" target="_blank" rel="noopener">DT — tope 90 UF</a>, Art. 172 CdT). Con UF del orden de ~$40.800 (snapshot del sitio), 90 UF superan los $3,6 millones: un sueldo de <strong>$553.553 no se ve limitado</strong> por ese tope.</li>
<li><strong>Años de servicio:</strong> la regla general limita a <strong>11 años</strong> la indemnización legal de contratos iniciados después del 14 de agosto de 1981. Contratos anteriores y pactos convencionales requieren revisión aparte.</li>
<li><strong>Fracción de año:</strong> solo una fracción <strong>superior a seis meses</strong> agrega otro año. Seis meses exactos no cumplen esa condición.</li>
<li><strong>Antigüedad mínima:</strong> el pago legal del artículo 163 por necesidades de la empresa exige que el contrato haya estado vigente un año o más.</li>
</ul>

<h3>Qué integra la “última remuneración mensual”</h3>
<p>El artículo 172 comprende las cantidades que el trabajador recibía por sus servicios al terminar el contrato, incluidas cotizaciones de su cargo y regalías avaluadas. Excluye asignación familiar, horas extra y beneficios esporádicos o pagados una sola vez al año. Si la remuneración es variable, utiliza el promedio de los últimos tres meses calendario.</p>
<p>La periodicidad importa. La DT ha sostenido que una gratificación pagada todos los meses puede integrar la base de años de servicio y aviso previo por su carácter mensual, aunque la gratificación anual es una exclusión expresa. En cambio, esa gratificación mensual no se incorpora a la base del feriado proporcional, sin perjuicio de pagar la cuota del mes de término. La misma palabra produce tratamientos distintos según el concepto calculado.</p>

<h2>5. Ejemplo A: artículo 161, tres años y sin aviso</h2>
<p>Supuestos: sueldo y última remuneración mensual computable de $553.553; tres años exactos; necesidades de la empresa; el empleador no avisó con 30 días; sueldo del último mes ya pagado; vacaciones y gratificación pendientes se dejan fuera para no mezclarlas.</p>
<div class="numeric-example"><div class="numeric-example__title">Indemnizaciones brutas antes de AFC</div><ul>
<li>Años de servicio: 3 × $553.553 = <strong>$1.660.659</strong></li>
<li>Sustitutiva del aviso previo: 1 × $553.553 = <strong>$553.553</strong></li>
</ul><span class="total">Subtotal verificable: $2.214.212</span></div>
<p>Si hubo aviso válido con al menos 30 días, el segundo concepto desaparece y quedan $1.660.659. Si hay feriado o sueldo pendiente, se agregan por separado. Si el empleador aplica el artículo 13 de la Ley 19.728, puede descontar de los $1.660.659 solo su aporte CIC certificado por AFC; no se descuenta de los $553.553 del aviso.</p>

<h2>6. Ejemplo B: gratificación mensual que integra la base</h2>
<p>Supongamos sueldo base $553.553 más una gratificación mensual recurrente de $138.388, equivalente al 25% en este ejemplo y aún bajo el tope anual. Si las liquidaciones muestran que se pagaba todos los meses, la base de los artículos 162 y 163 puede llegar a $691.941.</p>
<div class="numeric-example"><div class="numeric-example__title">Mismos tres años, base mensual $691.941</div><ul>
<li>Años de servicio: 3 × $691.941 = <strong>$2.075.823</strong></li>
<li>Sustitutiva de aviso: <strong>$691.941</strong></li>
</ul><span class="total">Subtotal: $2.767.764 antes de AFC y otros haberes</span></div>
<p>No agregues después otros seis o doce meses de la misma gratificación: ya fue pagada como anticipo mensual y ya incidió en la base de indemnización. Solo se suma la cuota del último mes si quedó adeudada. Si la empresa usa otro sistema de gratificación o el beneficio es anual o esporádico, este ejemplo no aplica.</p>

<h2>7. Ejemplo C: renuncia y vacaciones con fecha real</h2>
<p>Una persona renuncia con efecto el lunes 31 de agosto de 2026, después de acumular seis meses desde su última anualidad. Tiene sueldo mensual fijo de $553.553 y no usó ese feriado. Se generan 7,5 días hábiles: 15 ÷ 12 × 6.</p>
<p>Contados desde el 1 de septiembre, esos 7,5 días atraviesan el sábado 5 y domingo 6. La compensación comprende <strong>9,5 días corridos</strong>. Con valor diario de $553.553 ÷ 30 = $18.451,77, el feriado proporcional es aproximadamente $175.292.</p>
<div class="numeric-example"><div class="numeric-example__title">Renuncia con agosto ya pagado</div><ul>
<li>Indemnización por años: <strong>$0</strong></li>
<li>Indemnización de aviso: <strong>$0</strong></li>
<li>Feriado proporcional: 9,5 × $18.451,77 ≈ <strong>$175.292</strong></li>
</ul><span class="total">Finiquito del ejemplo: $175.292</span></div>
<p>Si agosto no estaba pagado, se agregan $553.553 y los demás haberes devengados. Si el término ocurre cerca de un festivo o el feriado atraviesa más fines de semana, la cifra cambia. Esta es la razón por la que “7,5 × sueldo/30” subestima el pago.</p>

<h2>8. Finiquito ≠ Seguro de Cesantía</h2>
<p>Tras el término puedes solicitar giros en la <strong>AFC</strong>. El seguro no paga sueldos, vacaciones ni aviso previo. No obstante, en un despido por artículo 161 existe una interacción con los años de servicio: el empleador puede imputar la parte de la CIC formada por su aporte de 1,6%, con rentabilidad y costos, utilizando el certificado AFC. El 0,6% del trabajador nunca forma parte de esa rebaja.</p>
<ul>
<li><a href="/blog/seguro-cesantia-finiquito-2026-afc">Seguro de Cesantía y finiquito 2026</a></li>
<li><a href="/blog/como-cobrar-seguro-cesantia-afc-2026">Cómo cobrar el Seguro de Cesantía en la AFC</a></li>
<li>Hub <a href="/cesantia">Me despidieron / cesantía</a></li>
</ul>

<h2>9. Cómo simular tu caso (sin inventar números de redes)</h2>
<ol class="steps">
<li><strong>Junta liquidaciones</strong> de los últimos meses y la carta de término con causal.</li>
<li><strong>Obtén la base del artículo 172</strong> desde liquidaciones; no uses automáticamente el sueldo base ni el líquido.</li>
<li><strong>Anota antigüedad</strong>, fecha de última anualidad, fecha exacta de término y días de feriado no usados.</li>
<li><strong>Marca si hubo aviso de 30 días</strong> (si aplica a tu causal).</li>
<li><strong>Simula las indemnizaciones</strong> en la <a href="/calculadoras/calculadora-finiquito">calculadora de finiquito</a> y corrige vacaciones con el calendario.</li>
<li><strong>Revisa pagos previos</strong> para no duplicar gratificación, sueldo o bonos ya liquidados.</li>
<li><strong>Compara línea por línea</strong> con la propuesta de finiquito y el certificado AFC antes de firmar.</li>
</ol>

<h3>Firma y reserva de derechos</h3>
<p>El finiquito debe ponerse a disposición dentro de diez días hábiles, pero rapidez no significa renunciar a revisar. En Mi DT puedes aceptar, rechazar o aceptar con reserva según las opciones vigentes. La reserva debe individualizar la materia —causal, base de indemnización, vacaciones, descuento AFC u otra— y no debería impedir el pago de los montos no discutidos.</p>
<p>Si pretendes demandar por despido injustificado, la regla general es de 60 días hábiles desde la separación. El reclamo ante la Inspección suspende el cómputo, con máximo de 90 días hábiles. El plazo de diez días para entregar el finiquito no extiende esas acciones.</p>

<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">ℹ️</span><div class="callout__body"><strong>Siguiente paso laboral</strong><p>Si el término del contrato abre una búsqueda de empleo, el hub <a href="/cesantia">/cesantia</a> ordena finiquito, AFC y reinserción. En las calculadoras laborales también hay un enlace a CVListo para revisar el match ATS de tu CV con una oferta real (sin inventar experiencia).</p></div></aside>

<ul>
<li><a href="https://www.dt.gob.cl/portal/1628/w3-article-60141.html" target="_blank" rel="noopener">DT — valor del ingreso mínimo mensual</a> (Ley 21.830).</li>
<li><a href="https://www.dt.gob.cl/portal/1628/w3-article-109632.html" target="_blank" rel="noopener">DT — plazo de finiquito y reclamo</a>.</li>
<li><a href="https://www.dt.gob.cl/portal/1628/w3-article-60604.html" target="_blank" rel="noopener">DT — tope 90 UF en indemnizaciones</a>.</li>
<li><a href="https://dt.gob.cl/portal/1628/w3-article-60200.html" target="_blank" rel="noopener">DT — cálculo de feriado proporcional con días inhábiles</a>.</li>
<li><a href="https://www.dt.gob.cl/portal/1628/w3-article-60204.html" target="_blank" rel="noopener">DT — gratificación mensual y base de feriado</a>.</li>
<li><a href="https://www.bcn.cl/leychile/navegar?idNorma=1053719" target="_blank" rel="noopener">BCN — Ley 20.684</a> (plazo 10 días hábiles).</li>
<li><a href="https://www.chileatiende.gob.cl/fichas/33522-finiquito-de-termino-de-contrato-de-trabajo" target="_blank" rel="noopener">ChileAtiende — finiquito de término de contrato</a>.</li>
</ul>
<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">ℹ️</span><div class="callout__body"><strong>Alcance</strong><p>Artículo informativo verificado al 13 de julio de 2026. Los ejemplos aíslan variables y no sustituyen liquidaciones, contrato, certificado AFC ni asesoría laboral. La calculadora aún requiere fecha de término para reproducir con exactitud el calendario del feriado; esa limitación está registrada para corrección.</p></div></aside>
<p>Para profundizar: <a href="/guias/finiquito-laboral-chile">guía de finiquito laboral</a> · <a href="/calculadoras/calculadora-finiquito">calculadora de finiquito</a> · <a href="/cesantia">hub cesantía</a> · <a href="/blog/sueldo-minimo-2026-calcular-liquido">sueldo mínimo 2026</a>.</p>`,
  },
  {
    slug: 'seguro-cesantia-finiquito-2026-afc',
    embedCalculatorId: 'seguro-cesantia',
    title: 'Finiquito y descuento AFC 2027: cuánto te descuentan',
    description:
      'Qué parte del Seguro de Cesantía puede imputar el empleador al finiquito, cuándo procede el descuento AFC, cómo revisar el certificado y qué ocurre si el despido se declara injustificado.',
    date: '2026-07-10',
    updatedAt: '2026-12-30',
    category: 'laboral',
    readingTime: 16,
    relatedGuia: 'finiquito-laboral-chile',
    seoTitle: 'AFC y finiquito 2026: cuándo pueden descontar cesantía',
    seoDescription:
      'Revisa cuándo el empleador puede descontar aportes AFC de la indemnización, qué parte de la CIC no puede tocar y cómo impugnar un descuento indebido.',
    keywords: [
      'seguro de cesantía chile',
      'seguro de cesantía AFC 2026',
      'cuenta individual de cesantía',
      'fondo de cesantía solidario',
      'seguro cesantía vs finiquito',
      'descuento AFC finiquito',
      'aporte empleador AFC indemnización',
      'artículo 13 ley 19728',
      'cómo funciona AFC chile',
      'giros seguro de cesantía',
      'cotizaciones cesantía indefinido plazo fijo',
    ],
    relatedCalculators: [
      'calculadora-seguro-cesantia',
      'calculadora-finiquito',
      'calculadora-indemnizacion-anos-servicio',
      'calculadora-vacaciones-proporcionales',
      'calculadora-sueldo-liquido',
      'calculadora-costo-empleado-pyme',
    ],
    faq: [
      {
        question: '¿El empleador puede descontar la AFC del finiquito?',
        answer:
          'Solo en casos específicos. Si el contrato termina por necesidades de la empresa o desahucio del artículo 161, el empleador puede imputar a la indemnización por años de servicio únicamente la parte de la CIC formada por sus aportes de 1,6%, con su rentabilidad y descontados los costos de administración. Debe respaldar el monto con el certificado de AFC. No puede descontar el aporte de 0,6% del trabajador ni usar esa imputación contra remuneraciones, vacaciones o aviso previo.',
      },
      {
        question: '¿Pueden descontar todo el saldo de mi Cuenta Individual de Cesantía?',
        answer:
          'No. En un contrato indefinido, la CIC también contiene el 0,6% aportado por el trabajador, y esa parte no puede imputarse a la indemnización. Tampoco se descuenta el 0,8% que el empleador destinó al Fondo de Cesantía Solidario. El monto válido es el que AFC identifica en su Certificado de Saldo Aporte Empleador para la imputación del artículo 13.',
      },
      {
        question: '¿Qué ocurre con el descuento AFC si el despido se declara injustificado?',
        answer:
          'La Corte Suprema ha sostenido que, si un tribunal declara injustificada la causal del artículo 161, desaparece el fundamento que permitía imputar el aporte del empleador y este debe restituir lo descontado, además de los efectos indemnizatorios que determine la sentencia. No ocurre automáticamente por reclamar: requiere acuerdo o resolución judicial aplicable al caso.',
      },
      {
        question: '¿Puedo cobrar el seguro si renuncié?',
        answer:
          'Sí puedes solicitar prestaciones con cargo a tu Cuenta Individual si estás cesante, acreditas la renuncia y reúnes las cotizaciones mínimas. La renuncia no habilita el Fondo de Cesantía Solidario y tampoco permite al empleador aplicar la imputación del artículo 13 a tu finiquito.',
      },
      {
        question: '¿Necesito el finiquito firmado para solicitar el Seguro de Cesantía?',
        answer:
          'No siempre. AFC admite distintos documentos para acreditar el término, según la causal: finiquito, carta de despido o renuncia, acta de comparendo, certificado de la Inspección del Trabajo o sentencia, entre otros. El documento debe cumplir los requisitos de validación de AFC. Revisa la alternativa exacta antes de retrasar innecesariamente la solicitud.',
      },
    ],
    content: `<p>Calcula tu monto con la <a href="/calculadoras/calculadora-finiquito">calculadora de finiquito</a>.</p>
<p class="article-lead">El finiquito y el Seguro de Cesantía son pagos distintos, pero existe una interacción que suele quedar mal explicada: cuando el contrato termina por <strong>necesidades de la empresa o desahucio</strong>, el artículo 13 de la Ley 19.728 permite al empleador imputar una parte determinada de sus aportes a la indemnización por años de servicio. No puede descontar todo tu saldo AFC, no puede tocar el 0,6% que salió de tu remuneración y debe acreditar el cálculo con un certificado emitido por la administradora.</p>

<p>Esta guía explica cómo auditar ese descuento en 2026, qué cambia según la causal del término y qué hacer si el despido se impugna. El trámite operativo para cobrar —documentos, plazos y calendario de pagos— está desarrollado por separado en <a href="/blog/como-cobrar-seguro-cesantia-afc-2026">cómo solicitar el Seguro de Cesantía en AFC</a>.</p>

<aside class="callout callout--warning"><span class="callout__icon" aria-hidden="true">⚠️</span><div class="callout__body"><strong>Respuesta corta</strong><p>Un renglón que diga simplemente “descuento AFC” no basta. Para un contrato indefinido terminado por artículo 161, la imputación legal corresponde a la parte de la CIC formada por el <strong>aporte de 1,6% del empleador</strong>, más su rentabilidad y menos los costos de administración. El aporte de <strong>0,6% del trabajador queda fuera</strong>. La Dirección del Trabajo indica que el empleador debe pedir a AFC el monto exacto.</p></div></aside>

<h2>Finiquito, CIC y Fondo Solidario: tres cuentas diferentes</h2>
<p>El <strong>finiquito</strong> documenta el término del contrato y liquida obligaciones del empleador: remuneraciones pendientes, feriado legal o proporcional, indemnización sustitutiva del aviso y años de servicio cuando la causal y la antigüedad lo permiten. Debe mostrar conceptos y montos, no una cifra global imposible de revisar.</p>
<p>La <strong>Cuenta Individual de Cesantía (CIC)</strong> es administrada por AFC y se forma con cotizaciones asociadas al trabajador. Sus recursos financian giros cuando la persona queda cesante y cumple los requisitos. El <strong>Fondo de Cesantía Solidario (FCS)</strong>, en cambio, complementa la cobertura si el saldo individual no alcanza y además se cumplen causal, densidad de cotizaciones y condiciones de búsqueda de empleo.</p>

<table>
<thead><tr><th>Concepto</th><th>Quién lo determina</th><th>Qué paga</th><th>Documento clave</th></tr></thead>
<tbody>
<tr><td>Finiquito</td><td>Empleador y trabajador; DT o tribunal si hay disputa</td><td>Obligaciones del término</td><td>Propuesta y finiquito ratificado</td></tr>
<tr><td>CIC</td><td>AFC según saldo y Ley 19.728</td><td>Giros con cargo a la cuenta individual</td><td>Cartola y resolución de solicitud</td></tr>
<tr><td>FCS</td><td>AFC, si se reúnen requisitos adicionales</td><td>Complemento para prestaciones con mínimos y máximos</td><td>Solicitud AFC y activación en BNE</td></tr>
<tr><td>Imputación artículo 13</td><td>AFC certifica; empleador aplica</td><td>Reduce solo la indemnización legal por años de servicio</td><td>Certificado de Saldo Aporte Empleador</td></tr>
</tbody>
</table>

<p>Por eso la frase “puedes cobrar ambas cosas” necesita una precisión: sí es posible recibir el finiquito y luego prestaciones de cesantía, pero la indemnización por años de servicio puede venir reducida por la imputación legal si se cumplen todos sus supuestos. Lo que no corresponde es presentar esa regla como una devolución total del seguro al empleador.</p>

<h2>La causal decide si existe el descuento</h2>
<table>
<thead><tr><th>Causal de término</th><th>Indemnización por años de servicio</th><th>Imputación AFC</th><th>Cobertura de cesantía</th></tr></thead>
<tbody>
<tr><td>Necesidades de la empresa o desahucio, artículo 161</td><td>Puede corresponder según antigüedad y reglas legales</td><td>Sí, limitada al aporte empleador certificado</td><td>CIC y posible FCS si reúne requisitos</td></tr>
<tr><td>Renuncia voluntaria</td><td>No existe indemnización legal por años de servicio</td><td>No procede por artículo 13</td><td>CIC posible; FCS no</td></tr>
<tr><td>Mutuo acuerdo</td><td>Solo la pactada, si existe</td><td>No procede la imputación legal del artículo 13</td><td>CIC posible; FCS no</td></tr>
<tr><td>Vencimiento del plazo, artículo 159 N.º 4</td><td>No hay indemnización legal general por años de servicio</td><td>No se aplica como si fuera artículo 161</td><td>CIC y eventual FCS bajo requisitos</td></tr>
<tr><td>Conclusión de obra o faena, artículo 159 N.º 5</td><td>Puede operar la indemnización especial por tiempo servido</td><td>Regla especial sobre aporte empleador de 2,8%</td><td>CIC y eventual FCS bajo requisitos</td></tr>
<tr><td>Causal disciplinaria, artículo 160</td><td>Normalmente no corresponde la indemnización legal</td><td>No existe una IAS a la cual aplicar artículo 13</td><td>CIC posible; la causal no está entre las comunes que habilitan FCS</td></tr>
</tbody>
</table>

<p>La Dirección del Trabajo ha señalado expresamente que la imputación no procede ante una <strong>renuncia voluntaria</strong>. Tampoco debe trasladarse por analogía a cualquier término solo porque el empleador pagó cotizaciones. La regla nace de una causal concreta y opera sobre una indemnización concreta.</p>

<p>En contratos por obra o faena, el artículo 13 contempla una variante: si el contrato termina válidamente por conclusión del trabajo o servicio que le dio origen y corresponde la indemnización especial de 2,5 días de remuneración por cada mes trabajado —aplicable bajo sus requisitos—, puede imputarse la parte de la CIC financiada con el aporte de 2,8% del empleador, con rentabilidad y costos. Antes de aceptar el cálculo hay que verificar que el contrato sea realmente por obra o faena, que la causal sea la correcta y que AFC haya certificado la suma.</p>

<h2>Qué permite exactamente el artículo 13</h2>
<p>En un contrato indefinido, el empleador cotiza 2,4% de la remuneración imponible al Seguro de Cesantía: <strong>1,6% va a la CIC</strong> y <strong>0,8% al FCS</strong>. El trabajador aporta otro 0,6% a su CIC. La imputación contra la indemnización por años de servicio considera solo el 1,6% de origen empleador acumulado para ese vínculo laboral, su rentabilidad, menos los costos de administración correspondientes.</p>

<ul>
<li><strong>Sí puede incluir:</strong> aporte CIC del empleador autorizado por la ley, rentabilidad asociada y ajuste por costos de administración.</li>
<li><strong>No puede incluir:</strong> el 0,6% descontado al trabajador, el aporte enviado al Fondo Solidario ni depósitos de otros empleadores.</li>
<li><strong>Solo se imputa contra:</strong> la indemnización por años de servicio que nace del término por artículo 161.</li>
<li><strong>No se mezcla con:</strong> sueldo adeudado, comisiones devengadas, feriado, indemnización sustitutiva del aviso previo u otros conceptos del finiquito.</li>
</ul>

<p>La expresión “aporte empleador” puede inducir a error: no significa todo lo pagado por la empresa al sistema. AFC ofrece precisamente el <a href="https://www.afc.cl/empleadores/sus-certificados/" target="_blank" rel="noopener">Certificado de Saldo Aporte Empleador para la imputación del artículo 13</a>. Ese certificado separa el monto atribuible a la relación laboral y evita que Recursos Humanos estime el descuento desde liquidaciones, una cartola parcial o una planilla propia.</p>

<h2>Ejemplo: cómo revisar una imputación sin confundir saldos</h2>
<p>Supongamos un contrato indefinido, remuneración mensual para la indemnización de $1.000.000 y cuatro años computables. El empleador invoca necesidades de la empresa. Para simplificar, no existen topes, fracciones de año ni indemnizaciones convencionales que cambien el ejemplo.</p>

<div class="numeric-example"><div class="numeric-example__title">Ejemplo ilustrativo de artículo 13</div><ul>
<li>Indemnización por años de servicio bruta: 4 × $1.000.000 = <strong>$4.000.000</strong></li>
<li>Saldo total visible en la CIC: <strong>$1.150.000</strong></li>
<li>Monto certificado por AFC como aporte empleador imputable: <strong>$850.000</strong></li>
<li>Indemnización por años de servicio después de imputación: $4.000.000 − $850.000 = <strong>$3.150.000</strong></li>
</ul><span class="total">La diferencia de $300.000 de la CIC no se descuenta solo por aparecer en la cuenta</span></div>

<p>El saldo total de $1.150.000 podría incluir aportes del trabajador, recursos ligados a empleadores anteriores o movimientos que no forman parte del certificado aplicable. El ejemplo tampoco autoriza rebajar los $850.000 de la indemnización de aviso, las vacaciones o el sueldo del último mes. Cada concepto debe quedar en una línea separada del finiquito.</p>

<p>Para aproximar la indemnización bruta antes de la imputación puedes usar la <a href="/calculadoras/calculadora-indemnizacion-anos-servicio">calculadora de años de servicio</a>. El certificado AFC y el finiquito real siguen mandando: la herramienta no conoce la composición histórica de tu CIC.</p>

<h2>Cómo auditar el certificado y el finiquito</h2>
<ol class="steps">
<li><strong>Lee la carta de término.</strong> Debe identificar la causal y los hechos que la sostienen. No revises el descuento aislado de esa carta.</li>
<li><strong>Calcula la indemnización bruta.</strong> Verifica remuneración base, años computables, fracción superior a seis meses y topes que correspondan.</li>
<li><strong>Pide el certificado AFC.</strong> Debe ser el de Saldo Aporte Empleador para artículo 13, no una captura de la cartola general.</li>
<li><strong>Compara el monto exacto.</strong> La línea descontada no debería superar el valor certificado ni involucrar aportes de otro vínculo.</li>
<li><strong>Separa los demás haberes.</strong> Revisa sueldo, feriado, aviso previo, bonos o comisiones sin restarles AFC.</li>
<li><strong>Guarda la evidencia.</strong> Carta, certificado, propuesta, liquidaciones, cartola AFC y comprobante de firma forman un expediente básico.</li>
</ol>

<p>Si el empleador no entrega el respaldo o la cifra no coincide, pide la corrección por escrito. Las dudas repetidas en foros laborales suelen formularse como “me quitaron mi AFC”, pero la pregunta verificable es otra: <em>¿qué causal se usó, cuál es la indemnización bruta y qué monto certificó AFC como aporte empleador?</em> Los foros sirvieron para detectar esa confusión; la respuesta legal proviene de la Ley 19.728, la DT y los tribunales.</p>

<h2>Qué ocurre si se declara injustificado el artículo 161</h2>
<p>La jurisprudencia laboral ha discutido qué pasa cuando el empleador aplicó artículo 161, descontó su aporte AFC y después un tribunal declaró injustificado el despido. La <a href="https://www.pjud.cl/prensa-y-comunicaciones/noticias-del-poder-judicial/78478" target="_blank" rel="noopener">Corte Suprema, en sentencia Rol 76.131-2021</a>, sostuvo que al perder sustento la causal también desaparece la base de la imputación y el empleador debe restituir lo descontado. No es una devolución automática de AFC: es una consecuencia que debe pedirse y resolverse en el caso.</p>

<p>También pueden operar los recargos del artículo 168 del Código del Trabajo sobre las indemnizaciones, según causal y sentencia. Por eso no conviene limitar un reclamo a “la cifra está mal” si la controversia real es que las necesidades de la empresa no existieron o no fueron acreditadas.</p>

<aside class="callout callout--warning"><span class="callout__icon" aria-hidden="true">⚠️</span><div class="callout__body"><strong>Los plazos corren desde la separación</strong><p>La acción por despido injustificado tiene, como regla general, un plazo de <strong>60 días hábiles</strong>. Un reclamo ante la Inspección del Trabajo suspende el plazo, pero existe un límite máximo de <strong>90 días hábiles</strong>. No esperes el resultado de AFC para recién revisar la carta de término o buscar orientación jurídica.</p></div></aside>

<h2>Firmar el finiquito: pago, reserva y descuento AFC</h2>
<p>Antes de firmar, solicita una propuesta desglosada y contrástala con la carta. Si estás de acuerdo con parte de los montos pero discrepas de la causal, la base de cálculo o la imputación AFC, el artículo 177 permite formular una <strong>reserva de derechos</strong>; esa reserva no debería impedir el pago de las sumas no disputadas. Debe identificar con claridad qué materia se cuestiona. Un texto copiado de internet puede omitir precisamente el descuento o la causal que necesitas discutir.</p>

<p>El finiquito electrónico en Mi DT permite aceptar, rechazar o aceptar con reserva según el flujo vigente. En papel, lee antes de ratificar ante ministro de fe. Si el documento incluye renuncias amplias, hechos que no reconoces o un descuento sin certificado, obtén asesoría de la Inspección del Trabajo, la Corporación de Asistencia Judicial o un abogado laboral antes de cerrar la controversia.</p>

<p>El Seguro de Cesantía no siempre exige esperar un finiquito firmado. AFC admite documentos alternativos según la causal, como carta de despido, carta de renuncia ratificada, acta de comparendo, certificado de la Inspección del Trabajo o sentencia. Esto evita que una disputa sobre el finiquito paralice necesariamente todo el trámite previsional.</p>

<h2>Cuánto se cotiza y qué parte financia cada fondo</h2>
<p>En 2026 el tope imponible del Seguro de Cesantía es <strong>135,2 UF</strong>. Las tasas oficiales publicadas por AFC distinguen contrato y destino:</p>
<table>
<thead><tr><th>Contrato</th><th>Trabajador</th><th>Empleador a CIC</th><th>Empleador a FCS</th></tr></thead>
<tbody>
<tr><td>Indefinido</td><td>0,6%</td><td>1,6%</td><td>0,8%</td></tr>
<tr><td>Plazo fijo u obra/faena</td><td>0%</td><td>2,8%</td><td>0,2%</td></tr>
<tr><td>Casa particular</td><td>0%</td><td>2,2%</td><td>0,8%</td></tr>
</tbody>
</table>
<p>En casa particular, el empleador agrega un 1,11% destinado a la cuenta de indemnización en la AFP, por lo que su costo total relacionado llega a 4,11%. Esa cuenta indemnizatoria es distinta de la CIC y no debe mezclarse en una tabla de imputación general.</p>

<h2>CIC: requisitos y cálculo de giros</h2>
<p>Para cobrar con cargo a la CIC debes estar cesante, acreditar el término y reunir al menos <strong>10 cotizaciones</strong> si el contrato era indefinido o <strong>5 cotizaciones</strong> si era a plazo fijo o por obra. Pueden ser continuas o discontinuas y provenir de uno o más empleadores, contadas desde la afiliación o el último cobro hasta el mes de término.</p>

<p>Los giros aplican 70%, 60%, 45%, 40%, 35% y luego 30% sobre la remuneración promedio de referencia, hasta donde alcance el saldo. La base no es igual para todos: AFC considera las <strong>últimas 10 remuneraciones</strong> en contratos indefinidos o de casa particular y las <strong>últimas 5</strong> en contratos a plazo fijo u obra. Por eso una estimación que usa diez meses para cualquier contrato puede ser incorrecta.</p>

<p>La CIC puede solicitarse por cualquier causal de término, incluida renuncia o mutuo acuerdo, si se cumplen los requisitos. Eso no significa que todas las causales den acceso al FCS ni que una renuncia genere indemnización por años de servicio.</p>

<h2>Fondo Solidario: no se activa solo porque la CIC sea baja</h2>
<p>Para optar al FCS se requieren, entre otras condiciones, <strong>10 cotizaciones pagadas al fondo en los 24 meses anteriores</strong>, que las últimas tres sean continuas y con el mismo empleador, saldo CIC insuficiente para financiar las prestaciones y una causal involuntaria admitida. Entre las causales habituales están vencimiento del plazo, conclusión de obra, caso fortuito o fuerza mayor, necesidades de la empresa y procedimientos concursales del empleador. Renuncia y mutuo acuerdo no habilitan este fondo.</p>

<p>Además, el beneficiario debe activar su cuenta en la Bolsa Nacional de Empleo y cumplir las acciones exigidas. Los montos tienen pisos y topes que AFC actualiza; no se obtienen multiplicando el sueldo por un porcentaje sin revisar la tabla vigente. El detalle de documentos, cinco giros y calendario está en la <a href="/blog/como-cobrar-seguro-cesantia-afc-2026">guía operativa de cobro AFC</a>.</p>

<h2>Errores que cambian el resultado</h2>
<ul>
<li>Restar todo el saldo CIC en vez del aporte empleador certificado.</li>
<li>Aplicar artículo 13 a una renuncia, mutuo acuerdo o vencimiento de plazo.</li>
<li>Descontar AFC de vacaciones, remuneraciones o aviso previo.</li>
<li>Usar el 2,4% completo del empleador en un contrato indefinido, ignorando que 0,8% fue al FCS.</li>
<li>Confundir la cartola del trabajador con el certificado especial para el empleador.</li>
<li>Suponer que impugnar el despido devuelve inmediatamente el descuento.</li>
<li>Esperar el finiquito indefinidamente cuando AFC acepta otro documento válido.</li>
<li>Usar diez remuneraciones para calcular la referencia de un contrato a plazo fijo.</li>
<li>Creer que renunciar permite FCS porque sí permite retirar la CIC.</li>
</ul>

<h2>Checklist después del término</h2>
<ol class="steps">
<li>Guarda carta de término y revisa la causal citada.</li>
<li>Simula el finiquito bruto en la <a href="/calculadoras/calculadora-finiquito">calculadora de finiquito</a>.</li>
<li>Solicita el certificado de aporte empleador si aparece una imputación AFC.</li>
<li>Comprueba que el descuento afecte solo años de servicio y coincida con el certificado.</li>
<li>Decide si aceptarás, rechazarás o firmarás con una reserva específica.</li>
<li>Solicita el Seguro de Cesantía con el documento válido que tengas.</li>
<li>Si cuestionas causal o monto, reclama sin perder los plazos judiciales.</li>
<li>Arma un presupuesto con pagos AFC confirmados, no con el saldo total de la cartola.</li>
</ol>

<p>Mientras se resuelve el pago del seguro, conviene tener el CV al día. CVListo explica <a href="${cvlistoInline('seguro-cesantia-cv', 'finiquito')}" target="_blank" rel="noopener noreferrer">cómo combinar el Seguro de Cesantía con la búsqueda de trabajo</a> sin dejar la postulación para después.</p>
<h2>Fuentes y criterio editorial</h2>
<p>Contenido verificado al 13 de julio de 2026 con la <a href="https://www.bcn.cl/leychile/navegar?idNorma=184979" target="_blank" rel="noopener">Ley 19.728 en LeyChile</a>, la respuesta vigente de la <a href="https://www.dt.gob.cl/portal/1628/w3-article-95307.html" target="_blank" rel="noopener">Dirección del Trabajo sobre imputación AFC</a>, el <a href="https://dt.gob.cl/legislacion/1624/w3-article-109220.html" target="_blank" rel="noopener">Ordinario 1916 de la DT</a>, el catálogo de <a href="https://www.afc.cl/empleadores/sus-certificados/" target="_blank" rel="noopener">certificados para empleadores de AFC</a>, la <a href="https://www.chileatiende.gob.cl/fichas/62932" target="_blank" rel="noopener">ficha oficial del Seguro de Cesantía</a> y la jurisprudencia publicada por el Poder Judicial. Noticias y foros se usaron para identificar controversias y preguntas reales; no sustituyen normas, dictámenes ni sentencias.</p>

<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">ℹ️</span><div class="callout__body"><strong>Alcance</strong><p>Información general, no asesoría jurídica o previsional personalizada. Un instrumento colectivo, una indemnización convencional, una causal discutida o una sentencia pueden cambiar el resultado. Prevalecen tu contrato, los documentos del término, la normativa vigente y las decisiones de la autoridad competente.</p></div></aside>

<p>Continúa con la <a href="/guias/finiquito-laboral-chile">guía de finiquito laboral</a>, el <a href="/blog/checklist-despues-despido-chile-2026">checklist después del despido</a> o el <a href="/cesantia">hub de cesantía</a>.</p>`,
  },
  {
    slug: 'como-cobrar-seguro-cesantia-afc-2026',
    embedCalculatorId: 'seguro-cesantia',
    title: 'Cobrar seguro de cesantía AFC 2027: pasos y pagos',
    description:
      'Pide el seguro en AFC desde el día siguiente al término. Si lo pides antes del día 30, el 1.er pago llega el jueves siguiente a ese día. Pasos y saldo.',
    date: '2026-07-10',
    updatedAt: '2026-12-30',
    category: 'laboral',
    readingTime: 17,
    relatedGuia: 'finiquito-laboral-chile',
    keywords: [
      'cómo cobrar seguro de cesantía',
      'solicitar AFC chile',
      'requisitos seguro cesantía 2026',
      'sucursal virtual AFC',
      'documentos cobro cesantía',
      'giros AFC sin finiquito',
      'cobrar cesantía plazo fijo',
      'saldo seguro de cesantía',
      'cuándo pagan el seguro de cesantía',
    ],
    relatedCalculators: [
      'calculadora-seguro-cesantia',
      'calculadora-finiquito',
      'calculadora-vacaciones-proporcionales',
      'calculadora-indemnizacion-anos-servicio',
      'calculadora-sueldo-liquido',
    ],
    faq: [
      {
        question: '¿Puedo cobrar el seguro sin finiquito firmado?',
        answer:
          'Sí es posible con otros documentos que acrediten el término: carta de despido, carta de renuncia, acta de comparendo, certificado de la Inspección del Trabajo o sentencia judicial. La AFC publica alternativas cuando aún no tienes finiquito. Revisa afc.cl antes de postergar la solicitud solo por ese papel.',
      },
      {
        question: '¿Dónde se solicita el cobro?',
        answer:
          'En la Sucursal Virtual de AFC con RUT y clave AFC o ClaveÚnica, o presencialmente en una sucursal. En línea debes cargar el documento de término completo y a color, revisar la simulación, elegir medio de pago y validar identidad con cédula vigente y reconocimiento facial.',
      },
      {
        question: '¿Qué pasa con los pagos si encuentro trabajo?',
        answer:
          'AFC suspende los pagos cuando el nuevo empleador informa el inicio laboral o paga la primera cotización. El saldo CIC no utilizado vuelve a la cuenta y no se pierde. Si la cotización posterior fue un bono pendiente del exempleador y sigues cesante, puedes aclararlo con el certificado que AFC solicita.',
      },
      {
        question: '¿Cuándo llega el primer pago del Seguro de Cesantía?',
        answer:
          'Si solicitaste antes de cumplir 30 días desde el término, se procesa el jueves siguiente a que se cumplan 30 días corridos. Si solicitaste después, se procesa el jueves siguiente a la aprobación. Para autodespido del artículo 171, el primer pago se realiza al menos 60 días después del término.',
      },
    ],
    content: `<p class="article-lead">Pide el seguro en la <a href="https://www.afc.cl/mi-seguro-de-cesantia/cobrar-seguro-de-cesantia/" target="_blank" rel="noopener">Sucursal Virtual de AFC</a> con tu RUT y ClaveÚnica (o Clave AFC), desde el día siguiente al término del contrato (<a href="https://www.afc.cl/mi-seguro-de-cesantia/requisitos-y-documentos/" target="_blank" rel="noopener">AFC</a>). Si lo pides antes de cumplir 30 días corridos desde el término, el primer pago llega el jueves siguiente a ese día 30; si lo pides después, llega el jueves siguiente a la aprobación (<a href="https://www.afc.cl/mi-seguro-de-cesantia/fechas-y-medios-de-pago/" target="_blank" rel="noopener">AFC, fechas y medios de pago</a>).</p>

<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">ℹ️</span><div class="callout__body"><strong>Finiquito y AFC son pagos distintos</strong><p>El empleador paga remuneraciones, feriado e indemnizaciones que correspondan; puedes estimarlo con la <a href="/calculadoras/calculadora-finiquito">calculadora de finiquito</a>. AFC paga prestaciones con cargo a la Cuenta Individual de Cesantía y, si se cumplen filtros adicionales, al Fondo de Cesantía Solidario. Solicitar AFC no significa aceptar la causal ni renunciar a reclamar el finiquito.</p></div></aside>

<h2>¿Cuándo pagan el seguro de cesantía?</h2>
<p>Todos los pagos se procesan los jueves (<a href="https://www.afc.cl/mi-seguro-de-cesantia/fechas-y-medios-de-pago/" target="_blank" rel="noopener">AFC</a>):</p>
<ul>
<li>Si solicitaste <strong>antes</strong> de cumplir 30 días corridos desde el término, el primer pago se procesa el jueves siguiente a que se cumplan esos 30 días. Se cuentan de lunes a domingo, incluidos los feriados.</li>
<li>Si solicitaste <strong>después</strong> de los 30 días, se procesa el jueves siguiente a la aprobación.</li>
<li>En autodespido o despido indirecto (artículo 171 del Código del Trabajo), el primer pago se realiza al menos 60 días corridos después del término.</li>
</ul>
<div class="numeric-example"><div class="numeric-example__title">Término el lunes 2 de noviembre de 2026 y solicitud el viernes 6</div><ul><li>La solicitud se hizo antes de cumplir 30 días corridos desde el término.</li><li>El día 30 corrido es el miércoles 2 de diciembre de 2026.</li><li>El primer pago se procesa el jueves siguiente: el 3 de diciembre de 2026.</li><li>Una vez aprobada la solicitud, AFC informa las fechas y montos exactos de cada pago.</li></ul><span class="total">Aprobación y fecha de pago no son lo mismo</span></div>
<p>No existe un plazo máximo para solicitar mientras conserves la condición de cesante; el derecho no desaparece al día 31. Aun así, esperar retrasa el pago y puede complicar documentos cuya vigencia es menor, como la carta de despido sin finiquito.</p>

<h2>Cómo ver tu saldo del seguro de cesantía</h2>
<p>En el <a href="https://www.afc.cl/mi-seguro-de-cesantia/cobrar-seguro-de-cesantia/" target="_blank" rel="noopener">Seguro en línea de AFC</a> entras con tu RUT y tu ClaveÚnica (también sirve la Clave AFC). Ahí puedes revisar tu saldo, solicitar el cobro y simular montos y fechas de pago (<a href="https://www.afc.cl/mi-seguro-de-cesantia/cobrar-seguro-de-cesantia/" target="_blank" rel="noopener">AFC</a>). Si aún no pides el seguro y quieres una cifra rápida sin iniciar sesión, <a href="/calculadoras/calculadora-seguro-cesantia">simula cuánto te paga el seguro</a>.</p>

<h2>1. Confirma la relación laboral y tu cartola</h2>
<p>Entra a la <a href="https://personas.afc.cl/" target="_blank" rel="noopener">Sucursal Virtual de AFC</a> con RUT y ClaveÚnica o clave AFC. Revisa el empleador, tipo de contrato informado, fecha de afiliación, cotizaciones y saldo de la CIC. Si el sistema muestra una relación activa que ya terminó o faltan pagos, no inventes otra fecha para avanzar: guarda la cartola y solicita corrección.</p>
<p>El requisito principal es estar cesante respecto de la relación cuyo término se acredita. AFC aclara que una persona con dos empleos puede solicitar el beneficio por el contrato terminado aunque mantenga el otro, sujeto a sus reglas y saldo asociado. No debe confundirse con comenzar un nuevo empleo después de pedir el seguro, situación que suspende pagos.</p>

<h2>2. Elige el documento según la causal</h2>
<p>El finiquito ratificado es el respaldo más habitual, pero no el único. AFC admite documentos distintos según la forma de término:</p>
<ul>
<li>finiquito ratificado ante ministro de fe o finiquito electrónico de la DT;</li>
<li>carta de aviso o despido emitida y firmada por el empleador;</li>
<li>carta de renuncia con sus formalidades;</li>
<li>carta de mutuo acuerdo o autodespido;</li>
<li>acta de conciliación ante la Dirección del Trabajo;</li>
<li>certificado de la Inspección, sentencia judicial u otros documentos autorizados para casos específicos.</li>
</ul>
<p>El documento debe identificar trabajador y empleador, fecha de cese y causal. En la solicitud digital se carga completo, a color, con todas las páginas y caras, en PDF, JPG, JPEG o PNG, dentro del límite indicado por el portal. Una fotografía recortada, borrosa o sin la página de firmas puede producir rechazo aunque la causal sea correcta.</p>

<h3>Cuándo una carta no basta indefinidamente</h3>
<p>La ficha vigente de AFC señala que la carta de aviso o despido es válida para presentarla dentro de los 30 días siguientes al término, salvo contratos de menos de 30 días. Después debe complementarse con el finiquito y sus formalidades. Por eso “se puede cobrar siempre solo con la carta” también es un consejo incompleto.</p>
<p>Si no tienes ningún documento y desconoces el domicilio actual del exempleador, la Dirección del Trabajo dispone una <strong>declaración jurada de término para Seguro de Desempleo</strong>. No sirve para reescribir la causal a conveniencia; permite acreditar el término bajo sus requisitos.</p>

<h2>3. Verifica las cotizaciones de la Cuenta Individual</h2>
<table>
<thead><tr><th>Contrato terminado</th><th>Mínimo para usar CIC</th><th>Promedio base del primer giro</th></tr></thead>
<tbody>
<tr><td>Indefinido o trabajador de casa particular</td><td>10 cotizaciones</td><td>Últimas 10 remuneraciones</td></tr>
<tr><td>Plazo fijo, obra o servicio</td><td>5 cotizaciones</td><td>Últimas 5 remuneraciones</td></tr>
</tbody>
</table>
<p>Las cotizaciones para CIC pueden ser continuas o discontinuas y provenir de uno o más empleadores. Se cuentan desde la afiliación o desde el último cobro, según corresponda, hasta el término. No basta contar filas de la cartola: verifica que estén pagadas y pertenezcan al período utilizable.</p>
<p>La Cuenta Individual puede utilizarse sin importar si el término fue por despido, vencimiento, renuncia o mutuo acuerdo, siempre que se cumplan los demás requisitos. La causal sí importa para acceder al Fondo Solidario.</p>

<h2>4. Comprueba si puedes pedir Fondo de Cesantía Solidario</h2>
<p>El FCS complementa cuando el saldo de la CIC no alcanza para financiar al menos cinco pagos. No se activa automáticamente por tener poco dinero. <a href="https://www.afc.cl/mi-seguro-de-cesantia/requisitos-y-documentos/" target="_blank" rel="noopener">AFC</a> exige conjuntamente:</p>
<ul>
<li>10 cotizaciones pagadas en los 24 meses anteriores al despido;</li>
<li>las tres últimas continuas y con el mismo empleador;</li>
<li>para plazo fijo, obra o servicio, que las cotizaciones estén registradas antes del término;</li>
<li>una causal que dé acceso al Fondo: vencimiento del plazo, conclusión de la obra o servicio, caso fortuito o fuerza mayor (art. 159 n.º 4, 5 y 6), necesidades de la empresa (art. 161) o quiebra del empleador (art. 163 bis), entre otras;</li>
<li>saldo CIC insuficiente para cinco pagos;</li>
<li>inscripción en la Bolsa Nacional de Empleo, con la cuenta activada dentro de 96 horas desde que te registras.</li>
</ul>
<p>Renuncia y mutuo acuerdo permiten usar CIC, pero no el FCS. En una solicitud que ofrece ambas opciones, revisa la simulación antes de escoger: Fondo Solidario tiene mínimos, máximos y obligaciones BNE; CIC usa tu saldo y puede continuar mientras alcance.</p>

<aside class="callout callout--warning"><span class="callout__icon" aria-hidden="true">⚠️</span><div class="callout__body"><strong>BNE no es un registro decorativo</strong><p>Si pides el Fondo Solidario debes inscribirte en la <a href="https://www.bne.cl/" target="_blank" rel="noopener">Bolsa Nacional de Empleo</a>. Una vez registrado, tienes 96 horas para activar tu cuenta; además debes completar tu perfil, subir tu currículum y revisar las ofertas. Si no cumples, tus pagos pueden suspenderse (<a href="https://www.afc.cl/mi-seguro-de-cesantia/requisitos-y-documentos/" target="_blank" rel="noopener">AFC</a>). La BNE pide entrar a tu perfil al menos 3 veces por semana para revisar y aceptar las invitaciones a postular (<a href="https://bne.gob.cl/faq" target="_blank" rel="noopener">BNE, preguntas frecuentes</a>).</p></div></aside>

<h2>5. Envía la solicitud en la Sucursal Virtual</h2>
<ol class="steps">
<li>Ingresa con RUT y clave AFC o ClaveÚnica.</li>
<li>Selecciona <strong>Seguro de Cesantía → Cobrar</strong> y la relación laboral terminada.</li>
<li>Escoge el tipo de documento y carga todas sus páginas.</li>
<li>Revisa la simulación: fondo, número estimado de pagos, montos y fechas.</li>
<li>Confirma datos personales y correo.</li>
<li>Elige depósito o efectivo. Para depósito, la cuenta debe corresponder al titular y no ser bipersonal.</li>
<li>Valida identidad con cédula vigente y reconocimiento facial.</li>
<li>Descarga o guarda el comprobante y revisa “Mis solicitudes de cobro”.</li>
</ol>
<p>AFC te informa por correo si aprueba o rechaza la solicitud. La aprobación no es el pago: el primer pago sigue el calendario de los jueves explicado arriba. Si el reconocimiento facial, el documento o la plataforma impiden completar el proceso, puedes ir a sucursal con cédula y documento original.</p>

<h2>6. ¿Cuánto me pagan?</h2>
<p>Con la Cuenta Individual, el primer pago es el 70% de tu remuneración promedio y los siguientes bajan a 60%, 45%, 40%, 35% y 30% desde el sexto mes, mientras tengas saldo y sigas cesante (<a href="https://www.chileatiende.gob.cl/fichas/62932-seguro-de-cesantia" target="_blank" rel="noopener">ChileAtiende</a>). Si el saldo no alcanza, el pago efectivo puede ser menor que el porcentaje.</p>
<p>El Fondo Solidario usa un porcentaje del promedio de tus remuneraciones de los 10 meses anteriores al término del contrato, con un mínimo y un máximo por pago (Ley 19.728, art. 25, modificado por la Ley 21.628, vigente desde el 31-10-2023: <a href="https://www.bcn.cl/leychile/navegar?idNorma=184979" target="_blank" rel="noopener">BCN</a> · <a href="https://www.afc.cl/mi-seguro-de-cesantia/beneficios/" target="_blank" rel="noopener">AFC</a>). Puedes recibir hasta diez pagos del Fondo Solidario en cinco años, sumando los que ya usaste, no diez pagos por cada despido (Ley 19.728, art. 24, <a href="https://www.bcn.cl/leychile/navegar?idNorma=184979" target="_blank" rel="noopener">BCN</a>). Valores vigentes hasta el ${fechaLargaArticulo(SEGURO_CESANTIA_BENEFICIOS.fcs.vigenteHasta)} (<a href="https://www.spensiones.cl/portal/institucional/594/w3-propertyvalue-9925.html" target="_blank" rel="noopener">Superintendencia de Pensiones</a>):</p>
${tablaFcsHtml()}
<p>Los mínimos y máximos se reajustan cada año. Para una estimación con tu sueldo, <a href="/calculadoras/calculadora-seguro-cesantia">simula cuánto te paga el seguro</a>. El simulador usa un solo promedio para ambos fondos: si tu sueldo varió en los 10 meses anteriores al término, el resultado es aproximado. El monto real lo calcula AFC al aprobar tu solicitud.</p>

<h2>7. Medio de pago y errores bancarios</h2>
<p>Puedes recibir depósito en CuentaRUT, cuenta vista, corriente o de ahorro, o efectivo en Servipag o BancoEstado. AFC no admite cuentas bipersonales. Si eliges efectivo tienes 60 días para cobrar; para autorizar a otra persona se requiere poder notarial aprobado por AFC.</p>
<p>Antes de confirmar depósito, revisa banco, tipo y número de cuenta. Una cuenta cerrada, bloqueada o de un tercero puede devolver el pago y mover la fecha. Si la plataforma permite modificar el medio antes del pago, el cambio queda sujeto a revisión; no asumas que editarlo el miércoles se reflejará el jueves.</p>

<h2>8. Qué hacer si rechazan la solicitud</h2>
<p>Ingresa a “Mis solicitudes de cobro” y lee la causal exacta. Los problemas operativos más frecuentes son documento incompleto, firma o ratificación ausente, fecha que no coincide, cédula vencida, cotizaciones insuficientes o relación laboral aún activa. Corrige el antecedente indicado; no envíes repetidamente el mismo archivo.</p>
<p>Si el rechazo parece incorrecto, ingresa un requerimiento en AFC con cartola, documento completo y explicación breve. Para cotizaciones impagas del empleador, también puede corresponder reclamo previsional. Una solicitud AFC rechazada no determina si el despido fue legal ni elimina un reclamo laboral.</p>

<h2>9. Nueva cotización y pagos suspendidos</h2>
<p>Si un nuevo empleador informa el inicio laboral o paga la primera cotización, AFC suspende automáticamente el beneficio porque ya no existe cesantía respecto del nuevo empleo. El saldo CIC no utilizado vuelve a la cuenta.</p>
<p>A veces la cotización posterior no es un nuevo trabajo: el exempleador puede pagar una comisión, bono u hora extra atrasada. AFC la interpreta preventivamente como relación activa. Si sigues cesante, solicita al exempleador el <strong>certificado aclaratorio</strong> y súbelo en “Seguro de Cesantía → Mis solicitudes de cobro”. AFC evaluará la reactivación.</p>
<p>El pago también puede suspenderse por incumplimiento BNE cuando se usa Fondo Solidario. Distingue la causal antes de reclamar: un certificado del exempleador no corrige una certificación laboral incumplida.</p>

<h2>10. Cobertura y presupuesto mientras recibes el seguro</h2>
<p>Mientras duran los pagos, el beneficio contempla cobertura de salud a través de Fonasa bajo sus reglas. Si estabas en Isapre, tienes cargas o tratamiento, consulta la continuidad específica. El Fondo Solidario también financia un aporte previsional conforme a la normativa aplicable.</p>
<p>Arma el presupuesto con las fechas y montos aprobados, no con el máximo del sitio. Separa finiquito, ahorro y AFC. Si una diferencia de finiquito está en reclamo, no la uses para prometer pagos mensuales. El <a href="/blog/checklist-despues-despido-chile-2026">checklist después del despido</a> ordena carta, plazos legales, salud y reinserción.</p>

<h2>Dudas frecuentes</h2>
<h3>¿Cuánto se demoran en pagar el seguro de cesantía?</h3>
<p>Depende de cuándo lo pidas. Si lo pides antes de cumplir 30 días corridos desde el término, el primer pago llega el jueves siguiente a ese día 30; si lo pides después, el jueves siguiente a la aprobación. En autodespido (artículo 171), al menos 60 días corridos después del término (<a href="https://www.afc.cl/mi-seguro-de-cesantia/fechas-y-medios-de-pago/" target="_blank" rel="noopener">AFC</a>).</p>
<h3>¿Cómo veo mi saldo del seguro de cesantía?</h3>
<p>En el Seguro en línea de afc.cl, con tu RUT y ClaveÚnica o Clave AFC. Ahí también puedes simular montos y fechas de pago (<a href="https://www.afc.cl/mi-seguro-de-cesantia/cobrar-seguro-de-cesantia/" target="_blank" rel="noopener">AFC</a>).</p>
<h3>¿Puedo cobrar el seguro de cesantía online?</h3>
<p>Sí. Se solicita en la Sucursal Virtual de AFC desde el día siguiente al término del contrato, cargando el documento que acredita el término (<a href="https://www.afc.cl/mi-seguro-de-cesantia/requisitos-y-documentos/" target="_blank" rel="noopener">AFC</a>).</p>
<h3>¿Puedo cobrar el seguro si renuncié?</h3>
<p>Sí, pero solo con los fondos de tu Cuenta Individual. Si renunciaste o terminaste por mutuo acuerdo no accedes al Fondo Solidario (<a href="https://www.afc.cl/mi-seguro-de-cesantia/requisitos-y-documentos/" target="_blank" rel="noopener">AFC</a>).</p>

<h2>Checklist final</h2>
<ul class="data-grid">
<li><span class="label">Relación laboral y cartola correctas</span><span class="value">Hecho / pendiente</span></li>
<li><span class="label">Documento completo y formal</span><span class="value">Hecho / pendiente</span></li>
<li><span class="label">CIC: 10 o 5 cotizaciones</span><span class="value">Cumple / no cumple</span></li>
<li><span class="label">FCS: 10 en 24 meses + causal + BNE</span><span class="value">Cumple / no cumple</span></li>
<li><span class="label">Simulación y fondo elegidos</span><span class="value">Revisado / pendiente</span></li>
<li><span class="label">Cuenta bancaria a nombre del titular</span><span class="value">Revisada / pendiente</span></li>
<li><span class="label">Comprobante y correo guardados</span><span class="value">Hecho / pendiente</span></li>
<li><span class="label">Fecha del primer jueves anotada</span><span class="value">Hecho / pendiente</span></li>
</ul>

<p>Para ver todo el seguro en una página, entra al <a href="/cesantia">hub de cesantía</a>. Para entender qué paga cada fondo, revisa <a href="/blog/seguro-cesantia-finiquito-2026-afc">Seguro de Cesantía versus finiquito</a>. Si el empleador aún no paga o discutirás la causal, consulta la <a href="/guias/finiquito-laboral-chile">guía de finiquito</a> y no dejes correr el plazo judicial.</p>

<p>El seguro cubre un tramo; la búsqueda empieza antes. Si no sabes cómo explicar el término del contrato en tu currículum, revisa <a href="${cvlistoInline('cv-despues-despido', 'default')}" target="_blank" rel="noopener noreferrer">qué poner en el CV después de un despido</a>.</p>
<h2>Fuentes oficiales consultadas</h2>
<p>Fechas de pago, saldo, requisitos, montos y BNE verificados al 29 de octubre de 2026; el resto del contenido, al 13 de julio de 2026. Fuentes: los <a href="https://www.afc.cl/mi-seguro-de-cesantia/requisitos-y-documentos/" target="_blank" rel="noopener">requisitos y documentos de AFC</a>, la página <a href="https://www.afc.cl/mi-seguro-de-cesantia/cobrar-seguro-de-cesantia/" target="_blank" rel="noopener">cobrar Seguro de Cesantía</a>, las <a href="https://www.afc.cl/mi-seguro-de-cesantia/fechas-y-medios-de-pago/" target="_blank" rel="noopener">fechas y medios de pago</a>, la <a href="https://www.afc.cl/mi-seguro-de-cesantia/simule-su-cobro/" target="_blank" rel="noopener">simulación de cobro</a>, la solución para <a href="https://www.afc.cl/mi-seguro-de-cesantia/pagos-suspendidos/" target="_blank" rel="noopener">pagos suspendidos</a>, la ficha de <a href="https://www.chileatiende.gob.cl/fichas/62932-seguro-de-cesantia" target="_blank" rel="noopener">ChileAtiende sobre el Seguro de Cesantía</a>, los <a href="https://www.spensiones.cl/portal/institucional/594/w3-propertyvalue-9925.html" target="_blank" rel="noopener">montos del Fondo de Cesantía Solidario de la Superintendencia de Pensiones</a>, las <a href="https://bne.gob.cl/faq" target="_blank" rel="noopener">preguntas frecuentes de la BNE</a> y la <a href="https://www.bcn.cl/leychile/navegar?idNorma=184979" target="_blank" rel="noopener">Ley 19.728</a>. Las consultas de foros se usaron para detectar fallas frecuentes de documentos y cotizaciones posteriores; no para definir requisitos.</p>`,
  },
  {
    slug: 'checklist-despues-despido-chile-2026',
    embedCalculatorId: 'finiquito',
    title: 'Qué hacer si te despiden en Chile 2027: checklist y plazos',
    description:
      'Qué hacer paso a paso tras un despido: finiquito, plazos, Seguro de Cesantía, presupuesto y cómo preparar el CV para volver a postular.',
    date: '2026-07-10',
    updatedAt: '2026-12-30',
    category: 'laboral',
    readingTime: 9,
    relatedGuia: 'finiquito-laboral-chile',
    seoTitle: 'Qué hacer si te despiden en Chile 2026: checklist y plazos',
    seoDescription:
      'Después del despido: finiquito, 10 días hábiles, Seguro de Cesantía (AFC), cobertura y reinserción. Checklist práctico + calculadoras gratis.',
    keywords: [
      'checklist despido chile',
      'qué hacer después de un despido',
      'finiquito y seguro de cesantía',
      'me despidieron qué hago',
      'reinserción laboral chile 2026',
      'AFC cesantía checklist',
    ],
    relatedCalculators: [
      'calculadora-finiquito',
      'calculadora-indemnizacion-anos-servicio',
      'calculadora-vacaciones-proporcionales',
      'calculadora-sueldo-liquido',
    ],
    faq: [
      {
        question: '¿Cuánto plazo tiene el empleador para pagar el finiquito?',
        answer:
          'El artículo 177 del Código del Trabajo obliga al empleador a otorgar el finiquito y poner su pago a disposición dentro de diez días hábiles desde la separación. Ese plazo obliga al empleador; no obliga al trabajador a firmar sin revisar. Si no se cumple, puede ingresarse un reclamo en Mi DT o en la Inspección del Trabajo.',
      },
      {
        question: '¿El Seguro de Cesantía reemplaza al finiquito?',
        answer:
          'No. El finiquito es el pago final del empleador (días, vacaciones, indemnización según causal). El Seguro de Cesantía (AFC) es un beneficio previsional con cargo a tu cuenta individual y, en algunos casos, al Fondo de Cesantía Solidario. Son complementarios.',
      },
      {
        question: '¿Debo firmar el finiquito si no estoy de acuerdo con el monto?',
        answer:
          'Puedes rechazarlo o aceptar con una reserva de derechos clara y específica. En el finiquito electrónico la reserva no necesita aceptación del exempleador. La reserva no resuelve la disputa ni detiene los plazos judiciales, por lo que conviene asesorarse antes de ratificar conceptos controvertidos.',
      },
      {
        question: '¿Cuánto plazo tengo para reclamar un despido injustificado?',
        answer:
          'La acción judicial por despido injustificado, indebido o improcedente tiene un plazo de 60 días hábiles desde la separación. Un reclamo administrativo presentado dentro de ese período suspende el cómputo mientras se tramita, pero existe un límite absoluto de 90 días hábiles desde la separación. No debe esperarse el finiquito para obtener asesoría.',
      },
    ],
    content: `<p class="article-lead">Después de un despido corren tres relojes distintos: el empleador tiene diez días hábiles para poner el finiquito y su pago a disposición; la primera prestación AFC no se paga antes de cumplirse treinta días corridos desde el término, en el caso general; y una acción por despido injustificado caduca a los sesenta días hábiles, con un máximo de noventa si hubo reclamo administrativo. Ordenar documentos y fechas el primer día evita que un trámite tape otro.</p>

<h2 id="que-hacer-si-te-despiden">Qué hacer si te despiden: resumen en 6 pasos</h2>
<p>Si te despiden, en este orden:</p>
<ol class="steps">
<li><strong>Pide y guarda la carta de despido.</strong> Revisa la causal y que tus cotizaciones estén al día.</li>
<li><strong>Calcula tu finiquito</strong> con la <a href="/calculadoras/calculadora-finiquito">calculadora de finiquito</a> y la de <a href="/calculadoras/calculadora-indemnizacion-anos-servicio">indemnización por años de servicio</a>. El empleador tiene 10 días hábiles desde la separación para pagarlo (<a href="https://www.dt.gob.cl/portal/1628/w3-article-60613.html" target="_blank" rel="noopener">DT</a>).</li>
<li><strong>No firmes si no estás de acuerdo.</strong> Tienes derecho a no firmar el finiquito o a aceptarlo con reserva de derechos, dejando constancia de lo que no compartes (<a href="https://www.chileatiende.gob.cl/fichas/33522-finiquito-de-termino-de-contrato-de-trabajo" target="_blank" rel="noopener">ChileAtiende</a>, <a href="https://dt.gob.cl/portal/1626/w3-article-117245.html" target="_blank" rel="noopener">DT</a>).</li>
<li><strong>Pide el seguro de cesantía en la AFC sin esperar el finiquito.</strong> Revisa <a href="/blog/como-cobrar-seguro-cesantia-afc-2026">cómo cobrar el seguro de cesantía</a> y <a href="/calculadoras/calculadora-seguro-cesantia">simula cuánto te paga</a>. Si pides el Fondo Solidario, activa tu cuenta de la BNE dentro de 96 horas desde que te registras (<a href="https://www.afc.cl/mi-seguro-de-cesantia/requisitos-y-documentos/" target="_blank" rel="noopener">AFC</a>).</li>
<li><strong>Si crees que el despido fue injustificado,</strong> tienes 60 días hábiles desde la separación para demandar, o hasta un máximo de 90 si antes reclamas en la Inspección del Trabajo (<a href="https://dt.gob.cl/portal/1628/w3-article-60507.html" target="_blank" rel="noopener">DT</a>).</li>
<li><strong>Empieza a buscar trabajo</strong> en la BNE, en la OMIL de tu comuna y con la guía <a href="${CVLISTO_BUSCAR_TRABAJO_RESUMEN}" target="_blank" rel="noopener noreferrer">Buscar trabajo en Chile</a> de CVListo.</li>
</ol>

${DESEMPLEO_INE_HTML}

<aside class="callout callout--warning"><span class="callout__icon" aria-hidden="true">⚠️</span><div class="callout__body"><strong>Si discutirás la causal, no esperes el finiquito</strong><p>El plazo judicial se cuenta desde la separación, no desde que pagan, ratificas o termina la conciliación. Un reclamo en la Inspección suspende el plazo mientras se tramita, pero nunca permite demandar después de 90 días hábiles desde la separación.</p></div></aside>

<h2>Primeras 24 horas: fija los hechos</h2>
<ol class="steps">
<li><strong>Anota fecha y forma de comunicación.</strong> Registra quién informó el término, a qué hora, si fue verbal, por correo, carta o portal, y cuál fue el último día efectivamente trabajado.</li>
<li><strong>Pide la carta de despido.</strong> Debe identificar la causal legal y, cuando corresponde, los hechos que la fundamentan. “Decisión de la empresa” no permite revisar por sí sola si se invocó necesidades de la empresa, una causal disciplinaria u otra.</li>
<li><strong>Guarda tus documentos personales.</strong> Contrato y anexos, liquidaciones, registro de asistencia disponible, vacaciones autorizadas, metas, comisiones, comprobantes de bonos y comunicaciones relevantes.</li>
<li><strong>No extraigas secretos de la empresa.</strong> Conservar evidencia laboral propia no autoriza copiar bases de clientes, código, credenciales ni información confidencial ajena.</li>
<li><strong>No firmes una renuncia o mutuo acuerdo para “agilizar”.</strong> Cambiar el documento de término puede afectar indemnizaciones y acceso al Fondo de Cesantía Solidario.</li>
</ol>
<p>Si el despido fue verbal y bloquean el acceso, deja constancia de lo ocurrido y consulta de inmediato en Mi DT o la Inspección. No intentes entrar por la fuerza ni alterar sistemas. Una cronología escrita el mismo día suele ser más útil que reconstruir recuerdos semanas después.</p>

<h2>Revisa la carta, la causal y las cotizaciones</h2>
<p>La causal define gran parte del finiquito. En términos generales, el artículo 161 —necesidades de la empresa o desahucio cuando procede— puede generar indemnización sustitutiva del aviso previo e indemnización por años de servicio si se cumplen sus requisitos. El vencimiento de plazo, conclusión de obra y causales disciplinarias tienen reglas diferentes. Que la carta cite un artículo no prueba que los hechos sean verdaderos o suficientes: esa calificación puede discutirse.</p>
<p>El empleador debe acompañar o poner a disposición antecedentes que acrediten el pago de las cotizaciones previsionales exigidas hasta el último día del mes anterior al despido. Revisa por separado:</p>
<ul>
<li>cartola AFP o del sistema previsional que corresponda;</li>
<li>cotizaciones de salud en Fonasa o Isapre;</li>
<li>movimientos de la Cuenta Individual de Cesantía en AFC;</li>
<li>períodos declarados pero no pagados y lagunas que no coincidan con licencias u otra explicación.</li>
</ul>
<p>Las cotizaciones impagas pueden dar lugar a la denominada nulidad del despido y al pago de remuneraciones hasta la convalidación, bajo las condiciones del artículo 162. No se activa simplemente marcando una casilla ni significa que la persona deba volver a trabajar. Es una acción con requisitos y plazos propios; si aparece deuda, busca asesoría laboral pronto.</p>

<h2>Calcula el finiquito por componentes, no con un porcentaje</h2>
<p>Un finiquito no equivale automáticamente a “un sueldo por año”. La liquidación puede contener remuneración pendiente, feriado legal o proporcional, indemnización sustitutiva del aviso, años de servicio, bonos o comisiones devengadas y otros conceptos contractuales. Cada componente usa su propia base.</p>
<ul>
<li><strong>Días trabajados:</strong> remuneración devengada hasta el término que aún no se pagó.</li>
<li><strong>Feriado:</strong> días pendientes y proporcionales, convertidos a calendario según las reglas laborales.</li>
<li><strong>Aviso previo:</strong> puede corresponder si se aplica el artículo 161 sin aviso de al menos treinta días.</li>
<li><strong>Años de servicio:</strong> normalmente exige contrato vigente por un año o más y una causal que dé derecho. Tiene límites legales y una base definida en el artículo 172.</li>
<li><strong>Variables:</strong> comisiones y remuneraciones variables pueden requerir promedios; no deben eliminarse solo porque el último mes fue incompleto.</li>
</ul>
<p>Usa la <a href="/calculadoras/calculadora-finiquito">calculadora de finiquito</a> como pauta de comparación y abre por separado la <a href="/calculadoras/calculadora-indemnizacion-anos-servicio">indemnización por años de servicio</a> y las <a href="/calculadoras/calculadora-vacaciones-proporcionales">vacaciones proporcionales</a>. Conserva los supuestos: fecha de ingreso, término, causal, remuneración base y días pendientes. Una cifra sin esos datos no permite reclamar una diferencia concreta.</p>

<div class="numeric-example"><div class="numeric-example__title">Hoja de revisión mínima</div><ul><li>Propuesta del empleador por cada concepto.</li><li>Estimación propia con documentos.</li><li>Diferencia en pesos y razón de la diferencia.</li><li>Conceptos aceptados.</li><li>Conceptos que se rechazan o reservan.</li></ul><span class="total">No mezcles todo en una sola cifra global</span></div>

<h2>El plazo de diez días hábiles no te obliga a firmar</h2>
<p>El artículo 177 obliga al empleador a otorgar el finiquito y poner su pago a disposición dentro de <strong>diez días hábiles contados desde la separación</strong>. La obligación es del empleador. El trabajador puede tomarse el tiempo necesario dentro de sus demás plazos legales para revisar y no pierde automáticamente sus derechos por no aceptar una propuesta el décimo día.</p>
<p>El documento debe identificar a las partes, fechas de inicio y término, causal, conceptos y montos. Un finiquito ratificado ante ministro de fe tiene fuerza importante respecto de lo acordado. Por eso existen tres respuestas razonables en el portal electrónico de la DT:</p>
<ul>
<li><strong>Aceptar sin reserva:</strong> solo si causal, períodos y montos están realmente conformes.</li>
<li><strong>Aceptar con reserva:</strong> permite recibir lo no discutido y dejar identificados los conceptos controvertidos.</li>
<li><strong>Rechazar:</strong> si faltan antecedentes, la propuesta cambia la causal o las diferencias no pueden aislarse.</li>
</ul>

<h3>Cómo escribir una reserva útil</h3>
<p>“Me reservo todos mis derechos” es menos informativo que nombrar el conflicto. Una reserva precisa puede indicar, por ejemplo, diferencias en base de cálculo del artículo 172, feriado de determinados períodos, comisión del mes, procedencia de recargo por despido injustificado o cotizaciones previsionales impagas. En el finiquito electrónico, la DT señala que esta reserva <strong>no necesita aceptación del exempleador</strong>.</p>
<p>La reserva no gana el caso, no crea una indemnización y no congela por sí sola los plazos. Si la controversia es relevante, redactarla con asesoría puede evitar que el texto contradiga la reclamación posterior.</p>

<h3>Pago en cuotas</h3>
<p>El pago fraccionado requiere acuerdo. Si se acepta, deja por escrito número de cuotas, montos, fechas, reajustes e intereses aplicables y una cláusula que permita exigir el saldo ante incumplimiento. Una promesa verbal de “pagar cuando haya caja” transforma una obligación clara en un problema probatorio.</p>

<h2>Reclamo administrativo y demanda: 60 no es igual a 90</h2>
<p>La persona que considera el despido injustificado, indebido o improcedente puede recurrir al tribunal laboral dentro de <strong>60 días hábiles</strong> desde la separación. Si presenta un reclamo administrativo dentro de ese plazo, el cómputo se suspende durante la tramitación y continúa después. Aun así, la ley impone un límite: no puede acudir al tribunal después de <strong>90 días hábiles</strong> desde la separación.</p>
<p>El reclamo ante la DT busca una audiencia de conciliación y puede ingresarse en Mi DT con ClaveÚnica o presencialmente. Conviene llevar:</p>
<ul>
<li>fecha de ingreso, término, jornada y función;</li>
<li>razón social, RUT y dirección del exempleador;</li>
<li>contrato, anexos, carta, liquidaciones y propuesta de finiquito;</li>
<li>cartolas previsionales y cálculo de las diferencias;</li>
<li>una cronología breve de los hechos.</li>
</ul>
<p>La Inspección no reemplaza al juez para declarar definitivamente injustificada una causal. Si la conciliación no resuelve o hay tutela de derechos fundamentales, nulidad, cuantías relevantes o hechos complejos, busca orientación de la Corporación de Asistencia Judicial, Defensoría Laboral, sindicato o abogado particular.</p>

<h2>Solicita el Seguro de Cesantía sin esperar el finiquito</h2>
<p>La AFC acepta distintos documentos válidos de término, incluida carta de despido, finiquito, carta de renuncia, acta de conciliación o documentos especiales según el caso. Si no tienes ninguno y desconoces el domicilio actual del empleador, existe una declaración jurada de término ante la DT que puede habilitar la solicitud.</p>
<p>El trámite en la Sucursal Virtual usa RUT, ClaveÚnica o clave AFC, cédula vigente para validación y el documento de término. No existe un plazo para solicitar mientras mantengas la condición de cesante, pero postergarlo puede retrasar el flujo de caja. Los pagos se procesan los jueves: si lo pides antes de cumplir 30 días corridos desde el término, el primero llega el jueves siguiente a ese día 30; si lo pides después, el jueves siguiente a la aprobación. En autodespido (artículo 171), el primer pago es al menos 60 días corridos después del término (<a href="https://www.afc.cl/mi-seguro-de-cesantia/fechas-y-medios-de-pago/" target="_blank" rel="noopener">AFC</a>).</p>

<h3>Cuenta Individual de Cesantía</h3>
<ul>
<li>Contrato indefinido o de casa particular: al menos 10 cotizaciones desde el último cobro o afiliación, según corresponda.</li>
<li>Contrato a plazo fijo, por obra o servicio: al menos 5 cotizaciones.</li>
<li>La causal puede ser voluntaria o involuntaria para usar la CIC si se cumplen los demás requisitos.</li>
</ul>

<h3>Fondo de Cesantía Solidario</h3>
<p>El FCS no se entrega solo porque la CIC tenga saldo bajo. AFC exige 10 cotizaciones pagadas en los 24 meses previos, las tres últimas continuas con el mismo empleador, una causal involuntaria admitida, y que la CIC no alcance para financiar al menos cinco pagos. En contratos a plazo fijo, las cotizaciones requeridas deben estar registradas antes del término.</p>
<p>Además, debes inscribirte en la Bolsa Nacional de Empleo y activar tu cuenta dentro de 96 horas desde que te registras. También debes completar tu perfil, subir tu currículum y revisar las ofertas; si no cumples, tus pagos pueden suspenderse (<a href="https://www.afc.cl/mi-seguro-de-cesantia/requisitos-y-documentos/" target="_blank" rel="noopener">AFC</a>).</p>
<p>Revisa saldo y simulación directamente en <a href="https://www.afc.cl/" target="_blank" rel="noopener">AFC Chile</a>. No sumes finiquito y cinco giros máximos como si ambos estuvieran garantizados: el número y monto dependen del fondo, saldo, remuneraciones, causal y continuidad de la cesantía.</p>

<h2>Salud, deudas y presupuesto de emergencia</h2>
<p>Mientras recibes prestaciones del Seguro de Cesantía existe cobertura de salud a través de Fonasa bajo las condiciones del beneficio. Si estabas en Isapre, ten cargas o tratamientos en curso, consulta por continuidad, cambio y deuda antes de asumir que el plan sigue igual. Guarda recetas, órdenes y certificados médicos necesarios sin copiar datos de otras personas.</p>
<p>Construye un presupuesto usando dinero confirmado:</p>
<ol class="steps">
<li>Suma saldo líquido disponible hoy.</li>
<li>Separa remuneración pendiente y monto de finiquito aceptado; deja la parte disputada fuera del presupuesto.</li>
<li>Agrega prestaciones AFC solo después de revisar la simulación y fecha.</li>
<li>Prioriza vivienda, alimentación, salud, servicios y transporte para entrevistas.</li>
<li>Contacta acreedores antes de caer en mora y revisa si un crédito tiene seguro de cesantía; no todos lo incluyen ni cubren todas las causales.</li>
</ol>
<p>Evita usar la indemnización completa para prepagar una deuda sin calcular cuántos meses de gastos esenciales quedan cubiertos. Una tasa alta importa, pero quedarse sin liquidez durante la búsqueda puede forzar crédito más caro.</p>

<h2>Reinserción desde la primera semana</h2>
<p>Buscar empleo no exige esperar el último giro. Empieza con una vacante objetivo y convierte el trabajo anterior en evidencia verificable: responsabilidades, herramientas, volumen, tiempos, mejoras y resultados que puedas sostener en entrevista. No inventes porcentajes ni proyectos confidenciales.</p>
<ul>
<li>Crea un CV base limpio y una versión ajustada a cada familia de cargos.</li>
<li>Usa las palabras técnicas del aviso solo cuando describan experiencia real.</li>
<li>Explica la salida en una frase neutral: cargo eliminado, término de proyecto o causal que puedas acreditar, sin convertir la entrevista en un litigio.</li>
<li>Registra empresa, cargo, fecha, versión de CV, contacto y siguiente paso.</li>
<li>Antes de aceptar, estima el <a href="/calculadoras/calculadora-sueldo-liquido">sueldo líquido</a> con AFP, salud y condiciones reales de la oferta.</li>
</ul>
<p>El puente con CVListo debe servir para revisar estructura y compatibilidad con filtros ATS, no para fabricar experiencia. Una optimización válida hace visible lo que ya hiciste y adapta prioridad y vocabulario al aviso.</p>

<h2>Dónde buscar trabajo: BNE, OMIL y SENCE</h2>
<h3>Bolsa Nacional de Empleo (BNE)</h3>
<p>Si cobras el Fondo Solidario, inscribirte en la <a href="https://www.bne.cl/" target="_blank" rel="noopener">BNE</a> es obligatorio y tienes 96 horas para activar tu cuenta después de registrarte (<a href="https://www.afc.cl/mi-seguro-de-cesantia/requisitos-y-documentos/" target="_blank" rel="noopener">AFC</a>). Mientras recibes el beneficio, entra a tu perfil al menos 3 veces por semana para revisar y aceptar las invitaciones a postular. Si te suspenden el pago por la validación de tu búsqueda de empleo, puedes apelar escribiendo a apelaciones@bne.cl; la respuesta tarda de 1 a 30 días (<a href="https://bne.gob.cl/faq" target="_blank" rel="noopener">BNE, preguntas frecuentes</a>).</p>
<h3>OMIL de tu municipio</h3>
<p>La Oficina Municipal de Información Laboral (OMIL) de tu comuna te muestra ofertas de la BNE, gestiona colocación laboral, te orienta y hace talleres para armar tu CV y preparar entrevistas. También te conecta con la capacitación sin costo de SENCE. El directorio de OMIL 2026 está en <a href="https://sence.gob.cl/personas/omil" target="_blank" rel="noopener">SENCE</a>.</p>
<h3>Capacitación SENCE</h3>
<p>Si quieres reforzar tu perfil mientras buscas, pregunta en tu OMIL por la capacitación gratuita de SENCE (<a href="https://sence.gob.cl/personas/omil" target="_blank" rel="noopener">SENCE</a>).</p>
<h3>Portales privados y tu CV</h3>
<p>Para comparar portales de empleo y preparar tu CV antes de postular, revisa la guía <a href="${CVLISTO_BUSCAR_TRABAJO_CHECKLIST}" target="_blank" rel="noopener noreferrer">Buscar trabajo en Chile</a> de CVListo.</p>

<h2>Checklist imprimible</h2>
<ul class="data-grid">
<li><span class="label">Carta, causal, hechos y fecha de separación</span><span class="value">Hecho / pendiente</span></li>
<li><span class="label">Contrato, anexos, liquidaciones y variables</span><span class="value">Hecho / pendiente</span></li>
<li><span class="label">Certificados AFP, salud y AFC revisados</span><span class="value">Hecho / pendiente</span></li>
<li><span class="label">Finiquito comparado por concepto</span><span class="value">Hecho / pendiente</span></li>
<li><span class="label">Reserva específica redactada si corresponde</span><span class="value">Hecho / pendiente</span></li>
<li><span class="label">Fecha límite judicial anotada</span><span class="value">Hecho / pendiente</span></li>
<li><span class="label">Reclamo DT ingresado si existe disputa</span><span class="value">Hecho / pendiente</span></li>
<li><span class="label">Solicitud AFC y BNE activadas</span><span class="value">Hecho / pendiente</span></li>
<li><span class="label">Presupuesto con ingresos confirmados</span><span class="value">Hecho / pendiente</span></li>
<li><span class="label">Primer CV adaptado y postulación registrada</span><span class="value">Hecho / pendiente</span></li>
</ul>

<h2>Preguntas frecuentes sobre el despido</h2>
<h3>¿Qué hago primero si me despiden?</h3>
<p>Pide la carta de despido y revisa la causal. Después calcula tu finiquito, pide el seguro de cesantía en la AFC sin esperar el finiquito, anota el plazo para reclamar y empieza a buscar trabajo. El orden completo está en el <a href="#que-hacer-si-te-despiden">resumen de 6 pasos</a>.</p>
<h3>¿Puedo cobrar el seguro de cesantía si me autodespido?</h3>
<p>Sí, con cargo a tu Cuenta Individual de Cesantía, si cumples las cotizaciones exigidas. En autodespido o despido indirecto (artículo 171 del Código del Trabajo), el primer pago llega al menos 60 días corridos después del término (<a href="https://www.afc.cl/mi-seguro-de-cesantia/fechas-y-medios-de-pago/" target="_blank" rel="noopener">AFC</a>). Para saber si además puedes usar el Fondo de Cesantía Solidario, revisa los requisitos en la guía <a href="/blog/como-cobrar-seguro-cesantia-afc-2026">cómo cobrar el seguro de cesantía</a>.</p>
<h3>¿Qué pasa con mi Isapre si me despiden?</h3>
<p>Mientras recibes pagos del seguro de cesantía tienes cobertura de salud a través de Fonasa (<a href="https://www.chileatiende.gob.cl/fichas/62932-seguro-de-cesantia" target="_blank" rel="noopener">ChileAtiende</a>). Si estás en una Isapre, consulta con ella por la continuidad de tu plan antes de asumir que sigue igual.</p>

<p>Para profundizar, consulta la <a href="/guias/finiquito-laboral-chile">guía de finiquito laboral</a>, la explicación de <a href="/blog/seguro-cesantia-finiquito-2026-afc">CIC y Fondo Solidario</a>, el paso a paso para <a href="/blog/como-cobrar-seguro-cesantia-afc-2026">cobrar en AFC</a>, el <a href="/calculadoras/calculadora-seguro-cesantia">simulador del seguro de cesantía</a> y el <a href="/cesantia">hub de cesantía</a>.</p>

<h2>Fuentes oficiales consultadas</h2>
<p>Contenido verificado al 13 de julio de 2026 y actualizado el 29 de octubre de 2026 (seguro de cesantía, BNE, OMIL y SENCE) con el texto vigente del <a href="https://www.bcn.cl/leychile/navegar?idNorma=207436" target="_blank" rel="noopener">Código del Trabajo</a>, el trámite de la DT para <a href="https://www.dt.gob.cl/portal/1626/w3-article-125086.html" target="_blank" rel="noopener">ingresar un reclamo por despido</a>, sus instrucciones para la <a href="https://dt.gob.cl/portal/1626/w3-article-117245.html" target="_blank" rel="noopener">ratificación y reserva del finiquito</a>, la guía AFC sobre <a href="https://www.afc.cl/mi-seguro-de-cesantia/cobrar-seguro-de-cesantia/" target="_blank" rel="noopener">cómo y cuándo cobrar</a>, las <a href="https://www.afc.cl/mi-seguro-de-cesantia/fechas-y-medios-de-pago/" target="_blank" rel="noopener">fechas y medios de pago</a>, los <a href="https://www.afc.cl/mi-seguro-de-cesantia/requisitos-y-documentos/" target="_blank" rel="noopener">requisitos de CIC y Fondo de Cesantía Solidario</a>, las <a href="https://bne.gob.cl/faq" target="_blank" rel="noopener">preguntas frecuentes de la BNE</a> y la página de <a href="https://sence.gob.cl/personas/omil" target="_blank" rel="noopener">OMIL de SENCE</a>. Consultas repetidas en foros laborales se usaron para priorizar dudas sobre reserva, carta, cotizaciones y plazos; no reemplazaron fuentes legales.</p>

<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">ℹ️</span><div class="callout__body"><strong>Alcance</strong><p>Esta es información general para relaciones regidas por el Código del Trabajo. Estatutos públicos, fueros, tutela, accidentes, licencias, autodespido, subcontratación y cotizaciones impagas pueden requerir análisis jurídico inmediato.</p></div></aside>`,
  },
  {
    slug: 'permiso-circulacion-segunda-cuota-agosto-2026',
    embedCalculatorId: 'permiso-circulacion',
    title: 'Segunda cuota del permiso de circulación 2026: plazo hasta el 31 de agosto',
    description:
      'Si pagaste el permiso de circulación en dos cuotas, la segunda vence el 31 de agosto de 2026. Fechas, qué necesitas y cómo estimar el monto antes de ir a la municipalidad.',
    date: '2026-07-09',
    updatedAt: '2026-12-30',
    category: 'vehiculos',
    readingTime: 15,
    seoTitle: 'Permiso de circulación 2ª cuota 2026: hasta el 31 de agosto',
    seoDescription:
      'Segunda cuota del permiso de circulación 2026: del 1 al 31 de agosto. Requisitos, multas por atraso y cómo estimar el valor. Fuente ChileAtiende.',
    keywords: [
      'permiso de circulación segunda cuota 2026',
      'permiso circulación agosto 2026',
      'segunda cuota permiso circulación',
      'permiso circulación plazo',
      'pagar permiso de circulación',
    ],
    relatedCalculators: ['calculadora-permiso-circulacion', 'calculadora-multas-transito'],
    faq: [
      {
        question: '¿Hasta cuándo se paga la segunda cuota del permiso 2026?',
        answer:
          'Para automóviles y los demás vehículos cuyo permiso anual venció el 31 de marzo, la segunda cuota se paga durante agosto y vence el 31 de agosto de 2026. Solo corresponde si en marzo se eligió pagar en dos cuotas.',
      },
      {
        question: '¿Puedo pagar la segunda cuota en cualquier municipalidad?',
        answer:
          'No. Las dos cuotas deben pagarse en la misma municipalidad. Usa el portal o caja del municipio donde se pagó la primera cuota. El cambio de comuna se gestiona para la inscripción o renovación bajo su procedimiento, no trasladando aisladamente la cuota de agosto.',
      },
      {
        question: '¿Qué pasa si no pago a tiempo?',
        answer:
          'La deuda sigue asociada al vehículo y la municipalidad aplicará los reajustes, intereses o recargos legales que correspondan. Circular sin el permiso vigente expone a fiscalización y sanciones. Solicita la liquidación atrasada al municipio; no calcules el recargo con una tasa inventada.',
      },
    ],
    content: `<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">📅</span><div class="callout__body"><strong>Proceso 2027:</strong><p>Este artículo documenta la 2ª cuota de 2026. Revisa plazos y cálculo del nuevo año en <a href="/blog/permiso-circulacion-2027-calcular-plazo">Permiso de Circulación 2027</a> y la <a href="/calculadoras/calculadora-permiso-circulacion">calculadora 2027</a>.</p></div></aside>
<p class="article-lead">La cuota de agosto no es simplemente “la otra mitad” del permiso pagado en marzo. La Ley de Rentas Municipales ordena dividir el impuesto en dos cuotas iguales, pero reajusta la segunda por la variación del IPC entre febrero y junio. Además, debe pagarse en la misma municipalidad de la primera cuota.</p>

<h2>Quién debe pagar durante agosto de 2026</h2>
<p>La segunda cuota corresponde a propietarios de automóviles particulares, motocicletas, station wagons y los demás vehículos comprendidos en el período ordinario que venció el 31 de marzo, cuando eligieron fraccionar el impuesto anual.</p>
<ul><li><strong>Primera cuota:</strong> dentro del período de renovación que termina el 31 de marzo.</li><li><strong>Segunda cuota:</strong> durante agosto, con vencimiento el 31 de agosto de 2026.</li><li><strong>Pago total en marzo:</strong> no genera otra cuota por el mismo permiso.</li></ul>
<p>El plazo de agosto no se aplica a todas las categorías. Taxis y buses renuevan en mayo y pagan su segunda cuota en junio; determinados vehículos de carga, locomoción colectiva y otros que renuevan en septiembre pagan la segunda en octubre. Revisa la clasificación del artículo 15 antes de trasladar el calendario de un automóvil a un camión o taxi.</p>
<aside class="callout callout--warning"><span class="callout__icon" aria-hidden="true">⚠️</span><div class="callout__body"><strong>Fecha confirmada por ley</strong><p>Para los vehículos cuyo permiso venció en marzo, el plazo legal es el mes de agosto. En 2026 el último día es lunes 31 de agosto. Un municipio puede habilitar pago antes, pero no reemplazar el vencimiento legal por una publicación informal.</p></div></aside>

<h2>Por qué la segunda cuota no es idéntica a la primera</h2>
<p>El artículo 15 establece dos cuotas iguales respecto del impuesto anual y ordena que la segunda se reajuste según la variación del Índice de Precios al Consumidor entre febrero y junio, ambos meses incluidos. Por eso el cobro de agosto puede ser un poco mayor que el comprobante de marzo.</p>
<div class="numeric-example"><div class="numeric-example__title">Ejemplo meramente ilustrativo</div><ul><li>Permiso anual determinado en marzo: $240.000</li><li>Primera cuota base: $120.000</li><li>Segunda cuota base: $120.000</li><li>Si el reajuste municipal aplicable fuera 2,4%: $2.880</li></ul><span class="total">Segunda cuota ilustrativa: $122.880</span></div>
<p>El 2,4% del ejemplo no sustituye la liquidación municipal. El INE informó que el IPC acumuló 2,8% entre enero y junio de 2026, pero la regla legal utiliza el período febrero-junio y su cálculo oficial. No corresponde copiar el acumulado anual completo ni sumar porcentajes mensuales sin respetar los índices.</p>

<h2>Dónde se paga: misma municipalidad</h2>
<p>La Biblioteca del Congreso resume expresamente que las dos cuotas deben pagarse en la misma municipalidad. Si la primera se pagó en Curicó, la cuota de agosto se paga allí o en los canales que esa municipalidad habilite. No debe elegirse otra comuna solo porque su portal funciona mejor.</p>
<p>El dueño puede solicitar un cambio de inscripción comunal cuando corresponda, pero es un procedimiento asociado al registro y pago del permiso, no un traslado improvisado del saldo ya fraccionado. Ante venta o cambio de domicilio, confirma la situación con el municipio de origen antes del vencimiento.</p>

<h2>Cómo localizar el municipio correcto</h2>
<ol class="steps"><li>Busca el comprobante de la primera cuota o el permiso 2026.</li><li>Identifica nombre de la municipalidad, patente y número de operación.</li><li>Entra escribiendo tú mismo el dominio municipal; evita enlaces de mensajes.</li><li>Busca “segunda cuota permiso de circulación 2026”.</li><li>Si el vehículo no aparece, contacta a tránsito o rentas municipales de esa comuna.</li></ol>
<p>Una cartola bancaria demuestra un pago, pero puede no mostrar la municipalidad o patente. Conserva también el comprobante municipal descargable.</p>

<h2>Qué datos suelen pedir</h2>
<p>Los portales normalmente identifican la deuda con placa patente y RUT del propietario; algunos solicitan número del permiso, correo o comprobante anterior. En caja presencial pueden pedir cédula, padrón o permiso de la primera cuota.</p>
<p>SOAP, revisión técnica, certificado de homologación y multas se verifican principalmente al renovar el permiso anual. No existe una regla general que obligue a presentar nuevamente todos esos documentos para pagar el saldo ya emitido. El municipio puede exigir antecedentes para resolver inconsistencias, pero no conviene afirmar que siempre debes comprar otro SOAP o repetir la revisión en agosto.</p>
<p>Si la revisión técnica o el SOAP vencieron después de marzo, debes renovarlos para circular legalmente por sus propias reglas, aunque el portal permita pagar la segunda cuota.</p>

<h2>Cómo se fijó el valor anual</h2>
<p>La municipalidad recauda, pero no inventa libremente el valor. Para vehículos livianos usados, el SII publica cada año la tasación fiscal por marca, modelo, versión y año. La Ley de Rentas Municipales aplica una escala progresiva y contempla un mínimo. Vehículos nuevos, de transporte y categorías especiales siguen reglas específicas.</p>
<p>La calculadora de CalculaChile entrega una aproximación a partir de datos ingresados. No puede reemplazar la tasación exacta del modelo ni el saldo ya registrado por el municipio. Para agosto, la fuente más precisa es la liquidación asociada a la primera cuota.</p>
<p>Si el modelo fue identificado incorrectamente en marzo, pagar la segunda cuota no necesariamente corrige la tasación. Reúne padrón, factura o antecedentes de versión y solicita una revisión municipal antes de pagar dos veces o dejar vencer el plazo. Una diferencia entre comunas no significa que cada una pueda ofrecer un precio promocional: puede revelar datos distintos, deuda previa o un error de registro.</p>

<h2>Compré o vendí el vehículo entre marzo y agosto</h2>
<p>La obligación de la segunda cuota pesa sobre el vehículo. En una compraventa debe verificarse si el permiso se pagó completo o quedó saldo. El contrato debería indicar quién asumirá ese pago, pero un acuerdo privado no borra la deuda que impide mantener el permiso al día.</p>
<p>Antes de comprar un usado, pide permiso 2026, comprobante de cuota y consulta municipal. Si vendiste y pactaste que el comprador pagaría en agosto, conserva el contrato y verifica que se regularice; no confíes solo en una promesa por mensajería.</p>

<h2>Vehículos comprados en parte del año</h2>
<p>La guía de Ley Fácil de BCN señala que los automóviles adquiridos entre el 1 de septiembre y el 31 de marzo pagan en una sola cuota. Otros vehículos nuevos pueden tener cálculo proporcional o reglas según fecha y categoría. No asumas que todo primer permiso admite las dos cuotas ordinarias.</p>
<p>Si la primera inscripción fue reciente, usa la factura, certificado de inscripción y liquidación municipal. El calendario del vehículo usado del mismo modelo no prueba tu deuda.</p>

<h2>Retirar el vehículo de circulación</h2>
<p>Dejar un auto estacionado o venderlo para desarme no elimina por sí solo la obligación. El artículo 15 permite comunicar por escrito a la unidad municipal que otorgó el permiso que el vehículo fue retirado de circulación, antes del vencimiento de la próxima renovación anual. Solo el aviso formal produce la excepción prevista por la ley.</p>
<p>Ese procedimiento no debe utilizarse como una anulación automática de una segunda cuota ya devengada. Pregunta al municipio qué períodos están pendientes y solicita comprobante de recepción del retiro.</p>

<h2>Qué ocurre después del 31 de agosto</h2>
<p>El municipio puede liquidar reajustes, intereses y recargos legales sobre el pago atrasado. La deuda permanece asociada al vehículo y reaparecerá al intentar renovar. Circular sin permiso vigente también puede generar una infracción de tránsito, retiro de circulación u otras consecuencias según fiscalización y resolución del Juzgado de Policía Local.</p>
<p>No uses la multa de tránsito como estimación del saldo municipal: son obligaciones distintas. Para regularizar, solicita al municipio la liquidación actualizada y paga por un canal verificable. Si existe una denuncia, revisa la citación y el tribunal competente.</p>

<h2>Señales de fraude en agosto</h2>
<ul><li>Mensajes que prometen “descuento por pronto pago” mediante transferencia a una persona.</li><li>Dominios parecidos al municipal con letras cambiadas.</li><li>Solicitud de clave bancaria, código de coordenadas o control remoto.</li><li>Cobro sin identificar patente, RUT, período y municipalidad.</li><li>Comprobante editable enviado solo por WhatsApp.</li></ul>
<p>Las municipalidades pueden contratar plataformas de pago, pero debes llegar a ellas desde el sitio oficial. Comprueba que el resultado muestre patente y cuota 2026 antes de autorizar.</p>

<h2>Checklist de pago</h2>
<ol class="steps"><li>Confirma que en marzo elegiste dos cuotas.</li><li>Identifica la municipalidad de la primera.</li><li>Consulta el saldo ajustado por patente y RUT.</li><li>Verifica que el cobro diga segunda cuota 2026.</li><li>Revisa monto base y reajuste; no exijas que sea idéntico a marzo.</li><li>Paga antes del 31 de agosto por canal oficial.</li><li>Descarga comprobante y permiso actualizado.</li><li>Comprueba que la operación figure pagada.</li><li>Revisa por separado SOAP y revisión técnica para seguir circulando.</li></ol>

<h2>Errores frecuentes</h2>
<ul><li>Pagar en una comuna distinta a la primera cuota.</li><li>Esperar exactamente el mismo monto de marzo.</li><li>Aplicar el IPC acumulado desde enero en vez del ajuste legal.</li><li>Confundir saldo municipal con una multa de tránsito.</li><li>Comprar un usado sin revisar la cuota pendiente.</li><li>Creer que no usar el auto extingue la deuda sin aviso.</li><li>Repetir SOAP o revisión solo porque se paga en agosto.</li><li>Usar enlaces recibidos por SMS sin validar el dominio.</li></ul>

<p>Consulta una referencia anual en la <a href="/calculadoras/calculadora-permiso-circulacion">calculadora de permiso de circulación</a> y revisa la vigencia técnica en la <a href="/blog/revision-tecnica-chile-2026-calendario-patente">guía de revisión 2026</a>. El saldo oficial sigue siendo el emitido por la municipalidad.</p>

<h2>Fuentes consultadas</h2>
<p>Contenido verificado al 13 de julio de 2026 con el <a href="https://www.bcn.cl/leychile/navegar?idNorma=18967" target="_blank" rel="noopener">artículo 15 de la Ley de Rentas Municipales</a>, la guía de <a href="https://www.bcn.cl/leyfacil/recurso/permiso-de-circulacion" target="_blank" rel="noopener">Ley Fácil sobre permiso de circulación</a>, la información de ChileAtiende y el <a href="https://www.ine.gob.cl/sala-de-prensa/prensa/general/noticia/2026/07/08/%C3%ADndice-de-precios-al-consumidor-%28ipc%29-de-junio-present%C3%B3-una-variaci%C3%B3n-mensual-de-0-0" target="_blank" rel="noopener">IPC de junio de 2026 del INE</a>. Las consultas en foros se usaron para identificar dudas sobre cambio de comuna, venta del auto y portales falsos; no como fuente legal.</p>`,
  },
  {
    slug: 'revision-tecnica-chile-2026-calendario-patente',
    embedCalculatorId: 'permiso-circulacion',
    title: 'Calendario de revisión técnica 2026 por dígito de patente',
    description:
      'En qué mes te toca la revisión técnica según el último dígito de la patente, qué dígitos faltan en 2026, si hay prórrogas y cómo sigue el calendario en 2027.',
    date: '2026-07-10',
    updatedAt: '2026-12-30',
    category: 'vehiculos',
    readingTime: 15,
    seoTitle: 'Revisión técnica 2026: calendario por patente y requisitos',
    seoDescription:
      'Calendario de revisión técnica 2026 por dígito de patente, consulta en PRT, multas y vínculo con el permiso de circulación. Fuentes ChileAtiende y MTT/PRT.',
    keywords: [
      'revisión técnica 2026',
      'calendario revisión técnica patente',
      'cuándo me toca la revisión técnica',
      'revisión técnica por dígito',
      'PRT Chile',
      'revisión técnica y permiso de circulación',
    ],
    relatedCalculators: ['calculadora-permiso-circulacion', 'calculadora-multas-transito'],
    faq: [
      {
        question: '¿En qué mes me toca la revisión técnica según mi patente?',
        answer:
          'Depende del último dígito: 9 en enero, 0 en febrero, 1 en abril, 2 en mayo, 3 en junio, 4 en julio, 5 en agosto, 6 en septiembre, 7 en octubre y 8 en noviembre. Marzo y diciembre no tienen dígito. Es la regla del artículo 7 del Decreto Supremo 156 para vehículos de revisión anual. Para saber si hoy puedes circular, revisa también la vigencia de tu certificado.',
      },
      {
        question: '¿Hay prórroga de la revisión técnica en 2026?',
        answer:
          'Al 19 de noviembre de 2026, no. La única prórroga de 2026, del Decreto 129 del MTT, cubrió los dígitos 4 y 5 en la Región de Coquimbo y la provincia del Huasco, y venció el 30 de septiembre de 2026.',
      },
      {
        question: '¿Qué dígitos faltan en 2026?',
        answer:
          'Al 19 de noviembre de 2026 solo queda noviembre para las patentes terminadas en 8; las del 7 ya pasaron su mes (octubre) y manda la vigencia de su certificado. Diciembre no tiene dígito, pero las patentes terminadas en 9 pueden adelantar a diciembre la revisión que les corresponde en enero de 2027.',
      },
      {
        question: '¿Puedo hacer la revisión técnica antes del mes que me toca?',
        answer:
          'Sí, en el mes inmediatamente anterior, sin que cambie su vigencia (artículo 7 del Decreto Supremo 156). Si quieres adelantarla más, consulta antes con la planta.',
      },
      {
        question: '¿Qué pasa si se me pasó el mes?',
        answer:
          'La revisión vence según la fecha de tu certificado. Si está vencida, debes hacerla antes de volver a circular: conducir sin revisión técnica vigente es una infracción grave y sin ella no puedes renovar el permiso de circulación.',
      },
      {
        question: '¿Cuál es el calendario de revisión técnica 2027?',
        answer:
          'El mismo. El calendario por dígito es una regla permanente del Decreto Supremo 156, así que en 2027 se repite: 9 en enero, 0 en febrero, 1 en abril y así hasta el 8 en noviembre, salvo que el MTT lo modifique.',
      },
      {
        question: '¿Cuándo hace su primera revisión técnica un auto nuevo?',
        answer:
          'Los vehículos nuevos livianos y medianos con CHI-e la hacen entre 36 y 48 meses desde la emisión del certificado, según el último dígito de la patente. Así lo fijó el Decreto 104 del MTT (Diario Oficial del 18-06-2026), que modificó el Decreto Supremo 160. Revisa la vigencia que figura en tu certificado.',
      },
      {
        question: '¿Cuánto tiempo tengo para volver si me rechazaron?',
        answer:
          '15 días corridos para volver a la planta con las fallas corregidas y pagar una tarifa rebajada, según ChileAtiende. Ese plazo no te permite circular con la revisión vencida.',
      },
    ],
    content: `<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">📅</span><div class="callout__body"><strong>¿Buscas el calendario 2027?</strong><p>Esta página conserva el registro 2026. Revisa el <a href="/blog/revision-tecnica-chile-2027-calendario-patente">calendario de revisión técnica 2027 por dígito de patente</a>.</p></div></aside>
<p>La revisión técnica anual se hace en el mes que corresponde al <strong>último dígito de la patente</strong>: 9 en enero, 0 en febrero, 1 en abril, 2 en mayo, 3 en junio, 4 en julio, 5 en agosto, 6 en septiembre, 7 en octubre y 8 en noviembre. Marzo y diciembre no tienen dígito asignado. <strong>Al 19 de noviembre de 2026 les queda noviembre a las patentes terminadas en 8</strong>; las del 7 ya pasaron su mes (octubre), y la revisión se puede hacer también en el mes anterior al que corresponde sin que cambie su vigencia (<a href="https://www.bcn.cl/leychile/navegar?idNorma=10183" target="_blank" rel="noopener">Decreto Supremo 156, art. 7</a>). <strong>No hay prórrogas vigentes</strong>: la última, del Decreto 129 del MTT para Coquimbo y la provincia del Huasco, venció el 30 de septiembre de 2026.</p>

<h2>Calendario de revisión técnica 2027 por patente</h2>
<p>El calendario por dígito no se fija cada año: es una regla permanente del artículo 7 del Decreto Supremo 156. Mientras el MTT no la modifique (puede hacerlo “cuando las circunstancias así lo hagan aconsejable”, dice el mismo artículo), en 2027 se repite el mismo orden: 9 en enero, 0 en febrero, 1 en abril, 2 en mayo, 3 en junio, 4 en julio, 5 en agosto, 6 en septiembre, 7 en octubre y 8 en noviembre, con marzo y diciembre sin dígito. El detalle mes a mes de 2027 está en el <a href="/blog/revision-tecnica-chile-2027-calendario-patente">calendario de revisión técnica 2027</a>.</p>

<h2>Calendario de revisión técnica por dígito de patente</h2>
<table>
<thead>
<tr>
<th>Último dígito de la patente</th>
<th>Mes que corresponde</th>
<th>También puedes ir en</th>
<th>Situación en 2026</th>
</tr>
</thead>
<tbody>
<tr><td>9</td><td>Enero</td><td>Diciembre del año anterior</td><td>Ya pasó · próxima: enero 2027 (o diciembre 2026)</td></tr>
<tr><td>0</td><td>Febrero</td><td>Enero</td><td>Ya pasó · próxima: febrero 2027</td></tr>
<tr><td>—</td><td>Marzo</td><td>—</td><td>Sin dígito asignado</td></tr>
<tr><td>1</td><td>Abril</td><td>Marzo</td><td>Ya pasó · próxima: abril 2027</td></tr>
<tr><td>2</td><td>Mayo</td><td>Abril</td><td>Ya pasó · próxima: mayo 2027</td></tr>
<tr><td>3</td><td>Junio</td><td>Mayo</td><td>Ya pasó · próxima: junio 2027</td></tr>
<tr><td>4</td><td>Julio</td><td>Junio</td><td>Ya pasó · próxima: julio 2027</td></tr>
<tr><td>5</td><td>Agosto</td><td>Julio</td><td>Ya pasó · próxima: agosto 2027</td></tr>
<tr><td>6</td><td>Septiembre</td><td>Agosto</td><td>Ya pasó · próxima: septiembre 2027</td></tr>
<tr><td>7</td><td>Octubre</td><td>Septiembre</td><td>Su mes ya pasó · manda la vigencia de tu certificado</td></tr>
<tr><td>8</td><td>Noviembre</td><td>Octubre</td><td><strong>Te toca ahora (noviembre)</strong></td></tr>
<tr><td>—</td><td>Diciembre</td><td>—</td><td>Sin dígito asignado</td></tr>
</tbody>
</table>

<p>Fuente: <a href="https://www.bcn.cl/leychile/navegar?idNorma=10183" target="_blank" rel="noopener">Decreto Supremo 156 del Ministerio de Transportes, art. 7</a>, y <a href="https://www.chileatiende.gob.cl/fichas/23978-revision-tecnica-de-vehiculos-motorizados" target="_blank" rel="noopener">ChileAtiende</a>, que presenta marzo y diciembre como meses “sin preferencia”. Este calendario rige para los vehículos de <strong>revisión anual</strong>, como el auto particular. Taxis, buses, camiones de carga, transporte escolar y vehículos a gas tienen otra periodicidad (<a href="#no-todos-anual">ver más abajo</a>).</p>

<h2>Lo que queda de 2026</h2>
<ul>
<li><strong>Octubre (patentes terminadas en 7):</strong> su mes ya pasó. Lo que manda es la fecha de vigencia de tu certificado; si está vencido, no circules con el vehículo hasta revisarlo.</li>
<li><strong>Noviembre (patentes terminadas en 8):</strong> les toca ahora. También pueden adelantarla a octubre sin que cambie su vigencia.</li>
<li><strong>Diciembre:</strong> no tiene dígito asignado. Como la revisión se puede hacer en el mes anterior al que corresponde, las patentes terminadas en <strong>9</strong>, que tienen enero, pueden hacerla en diciembre de 2026 sin que cambie su vigencia.</li>
<li><strong>Si tu mes ya pasó:</strong> lo que manda es la fecha de vigencia de tu certificado, no la tabla. Si está vencido, no circules con el vehículo hasta revisarlo: conducir sin revisión técnica vigente es una <strong>infracción grave</strong> (<a href="https://www.chileatiende.gob.cl/fichas/23978-revision-tecnica-de-vehiculos-motorizados" target="_blank" rel="noopener">ChileAtiende</a>). Puedes ver la sanción en pesos en la <a href="/calculadoras/calculadora-multas-transito">calculadora de multas de tránsito</a>.</li>
<li><strong>Revisa tu estado gratis:</strong> consulta por patente en el <a href="https://www.chileatiende.gob.cl/fichas/86124-consultar-el-estado-de-la-revision-tecnica-de-un-vehiculo-motorizado" target="_blank" rel="noopener">servicio oficial de ChileAtiende</a> o en <a href="https://www.prt.cl/Paginas/RevisionTecnica.aspx" target="_blank" rel="noopener">prt.cl</a>.</li>
</ul>

<h2>Prórrogas de la revisión técnica en 2026</h2>
<p>El Ministerio de Transportes (MTT) puede extender la vigencia de los certificados en zonas afectadas por una emergencia. En 2026 hubo una sola:</p>
<ul>
<li><strong>Decreto 129 del MTT, publicado en el Diario Oficial el 28 de julio de 2026</strong> (<a href="https://www.bcn.cl/leychile/navegar?idNorma=1226460" target="_blank" rel="noopener">Ley Chile</a>). Extendió <strong>hasta el 30 de septiembre de 2026</strong> la vigencia de los certificados de revisión técnica y de emisiones de los vehículos con patente terminada en <strong>4 y 5</strong> (julio y agosto), otorgados por plantas de la <strong>Región de Coquimbo y de la provincia del Huasco (Región de Atacama)</strong>, zonas declaradas de catástrofe por las lluvias (<a href="https://www.subtrans.gob.cl/mtt-aplaza-vigencia-de-certificado-de-revisiones-tecnicas-en-zonas-de-catastrofe/" target="_blank" rel="noopener">Subtrans</a>). <strong>Esta prórroga ya venció.</strong></li>
</ul>
<p>Al 19 de noviembre de 2026 no hay otra prórroga vigente. Si el MTT publica una nueva, la agregaremos aquí con su decreto. Desconfía de prórrogas que circulan en redes sociales sin un decreto o resolución que las respalde.</p>

<h2>Puedes hacerla antes: el mes anterior</h2>
<p>El artículo 7 del Decreto Supremo 156 permite hacer la revisión que corresponde según el último dígito <strong>también en el mes precedente, sin que eso afecte su vigencia</strong>. Por ejemplo, si tu patente termina en 5 (agosto), puedes hacerla en julio. La norma no contempla una ventana más amplia: si quieres adelantarla más, consulta a la planta antes de ir.</p>

<h2>Qué dato usar si la tabla y tu certificado no coinciden</h2>
<ul>
<li><strong>Mira el certificado:</strong> identifica su estado y su fecha de vigencia, no solo el mes en que lo obtuviste.</li>
<li><strong>Consulta por patente</strong> en el servicio oficial (gratuito).</li>
<li><strong>Revisa la categoría del vehículo:</strong> taxis, transporte y vehículos escuela no siguen la periodicidad anual.</li>
<li><strong>Confirma las excepciones:</strong> una prórroga debe estar respaldada por un decreto o una resolución.</li>
</ul>

<h2 id="no-todos-anual">No todos los vehículos revisan una vez al año</h2>
<p>Según el artículo 7 del Decreto Supremo 156 y <a href="https://www.chileatiende.gob.cl/fichas/23978-revision-tecnica-de-vehiculos-motorizados" target="_blank" rel="noopener">ChileAtiende</a>:</p>
<ul>
<li><strong>Cada seis meses:</strong> vehículos de transporte de personas con más de nueve asientos contando el del conductor; vehículos de carga con capacidad para más de 1.750 kg, sus remolques y semirremolques; taxis; vehículos escuela; transporte escolar; vehículos que usan GLP o GNC; y dos casos de la Región Metropolitana definidos por fecha de inscripción y titularidad.</li>
<li><strong>Cada cuatro meses:</strong> transporte escolar de peso bruto total inferior a 3.860 kg con más de 15 años de antigüedad, y buses de transporte público urbano de 20 años o más.</li>
<li><strong>Cada cuatro años:</strong> maquinaria automotriz como tractores, cosechadoras, bulldozers y retroexcavadoras.</li>
<li><strong>Cada año:</strong> el resto, donde normalmente cae el auto particular, según la tabla de arriba.</li>
</ul>
<p>Los taxis nuevos y el transporte escolar nuevo deben hacer su primera revisión a los doce meses de la emisión de su Certificado de Homologación Individual electrónico (CHI-e).</p>

<h2>Autos nuevos: primera revisión a los 36–48 meses</h2>
<p>Un vehículo nuevo homologado puede circular con su <strong>CHI-e vigente</strong> en lugar de la revisión técnica durante el período que indica ese certificado. El <strong>Decreto 104 del MTT, publicado en el Diario Oficial el 18 de junio de 2026, modificó el Decreto Supremo 160</strong> y amplió el plazo de la primera revisión de los vehículos nuevos livianos y medianos de 24–36 meses a <strong>36–48 meses</strong> desde el mes de emisión del CHI-e, según el último dígito de la patente (<a href="https://www.bcn.cl/leychile/navegar?idNorma=1225262" target="_blank" rel="noopener">Ley Chile</a>; <a href="https://mtt.gob.cl/vehiculos-livianos-medianos-y-motocicletas-mtt-extiende-el-periodo-para-realizar-la-primera-revision-tecnica-de-36-a-48-meses/" target="_blank" rel="noopener">MTT</a>). Si compraste antes de ese cambio, revisa la vigencia que figura en tu certificado: esta guía no presume que el cambio sea retroactivo.</p>

<h2>Documentos que pide la planta</h2>
<p>Según <a href="https://www.chileatiende.gob.cl/fichas/23978-revision-tecnica-de-vehiculos-motorizados" target="_blank" rel="noopener">ChileAtiende</a>:</p>
<ul>
<li><strong>Permiso de circulación:</strong> salvo vehículos nuevos, y solo si hace falta un dato que no está en los otros documentos.</li>
<li><strong>Certificado de revisión técnica anterior:</strong> si lo perdiste, sirve una declaración jurada simple.</li>
<li><strong>Certificado de anotaciones vigentes:</strong> si no presentas el certificado de emisiones contaminantes.</li>
<li><strong>Certificado de cumplimiento de normas de emisión.</strong></li>
<li><strong>Certificado anterior de emisiones contaminantes:</strong> no se exige a vehículos nuevos ni en la primera revisión.</li>
</ul>
<p>El precio lo fija cada planta según el tipo de vehículo; ChileAtiende enlaza el listado oficial de plantas y tarifas.</p>

<h2>Si te rechazan</h2>
<p>La planta entrega un certificado de rechazo con las fallas detectadas. Tienes <strong>15 días corridos</strong> para volver a la planta, acreditar que corregiste los desperfectos y acceder a una <strong>tarifa rebajada</strong> (<a href="https://www.chileatiende.gob.cl/fichas/23978-revision-tecnica-de-vehiculos-motorizados" target="_blank" rel="noopener">ChileAtiende</a>). Ese plazo no te autoriza a circular con la revisión vencida.</p>

<h2>Errores frecuentes al calcular tu fecha</h2>
<ul>
<li><strong>Confundir el dígito con el mes.</strong> El calendario asigna un mes a cada dígito, pero el dígito no es el mes: la patente que termina en 9 va en enero, no en septiembre.</li>
<li><strong>Creer que marzo y diciembre son meses de revisión.</strong> En el calendario anual no tienen dígito asignado: esos meses atienden a las patentes que se adelantan (marzo al dígito 1 y diciembre al 9), pero eso no impide una revisión atrasada u otra periodicidad en esas fechas.</li>
<li><strong>Guiarse solo por la tabla.</strong> Lo que manda es la fecha de vigencia del certificado; una prórroga la extiende.</li>
<li><strong>Asumir que todo vehículo revisa una vez al año.</strong> Taxis, buses, transporte escolar, vehículos a gas y maquinaria tienen otra periodicidad.</li>
<li><strong>Confiar en una prórroga de redes sociales.</strong> Solo vale la que está publicada como decreto o resolución del MTT.</li>
</ul>

<h2>Revisión técnica y permiso de circulación</h2>
<p>La municipalidad no puede otorgar el permiso de circulación a un vehículo sin revisión técnica vigente o, cuando corresponde, sin certificado de homologación vigente (<a href="https://www.bcn.cl/leychile/navegar?idNorma=1007469" target="_blank" rel="noopener">Ley de Tránsito, art. 89</a>). La revisión, el SOAP y el permiso tienen fechas propias: renovar uno no renueva los otros. Estima el permiso en la <a href="/calculadoras/calculadora-permiso-circulacion">calculadora de permiso de circulación</a>.</p>
<p>Sigue leyendo: <a href="/blog/permiso-circulacion-segunda-cuota-agosto-2026">segunda cuota del permiso de circulación 2026</a>.</p>

<h2>Fuentes y fecha de verificación</h2>
<p>Contenido verificado al 19 de noviembre de 2026:</p>
<ul>
<li><a href="https://www.bcn.cl/leychile/navegar?idNorma=10183" target="_blank" rel="noopener">Decreto Supremo 156 del MTT (revisiones técnicas), art. 7, versión vigente en Ley Chile</a>: calendario por dígito, mes precedente, periodicidades y facultad del MTT para modificar el calendario (<a href="https://www.bcn.cl/leychile/navegar?idNorma=10183&idParte=7139535" target="_blank" rel="noopener">artículo 7</a>).</li>
<li><a href="https://www.bcn.cl/leychile/navegar?idNorma=1226460" target="_blank" rel="noopener">Decreto 129 del MTT, Diario Oficial del 28-07-2026</a> y <a href="https://www.subtrans.gob.cl/mtt-aplaza-vigencia-de-certificado-de-revisiones-tecnicas-en-zonas-de-catastrofe/" target="_blank" rel="noopener">noticia de Subtrans (27-07-2026)</a>: prórroga en Coquimbo y Huasco hasta el 30-09-2026.</li>
<li><a href="https://www.bcn.cl/leychile/navegar?idNorma=1225262" target="_blank" rel="noopener">Decreto 104 del MTT, que modifica el DS 160, Diario Oficial del 18-06-2026</a> y <a href="https://mtt.gob.cl/vehiculos-livianos-medianos-y-motocicletas-mtt-extiende-el-periodo-para-realizar-la-primera-revision-tecnica-de-36-a-48-meses/" target="_blank" rel="noopener">noticia del MTT</a>: primera revisión a los 36–48 meses.</li>
<li><a href="https://www.chileatiende.gob.cl/fichas/23978-revision-tecnica-de-vehiculos-motorizados" target="_blank" rel="noopener">ChileAtiende: Revisión técnica de vehículos motorizados</a> y <a href="https://www.chileatiende.gob.cl/fichas/86124-consultar-el-estado-de-la-revision-tecnica-de-un-vehiculo-motorizado" target="_blank" rel="noopener">Consulta del estado de la revisión</a>.</li>
<li><a href="https://www.bcn.cl/leychile/navegar?idNorma=1007469" target="_blank" rel="noopener">Ley de Tránsito, art. 89</a>.</li>
<li><a href="https://www.chileatiende.gob.cl/fichas/9611-permiso-de-circulacion" target="_blank" rel="noopener">ChileAtiende: Permiso de circulación</a>: documentos exigidos para vehículos nuevos y usados.</li>
<li><a href="https://www.prt.cl/Paginas/RevisionTecnica.aspx" target="_blank" rel="noopener">PRT: consulta oficial de revisión técnica</a>.</li>
</ul>

<aside class="callout callout--info">
<span class="callout__icon" aria-hidden="true">ℹ️</span>
<div class="callout__body">
<strong>Alcance</strong>
<p>Información general, no un dictamen del MTT ni un diagnóstico mecánico. Si tu certificado o una resolución excepcional dice algo distinto, prevalece el documento oficial de tu vehículo.</p>
</div>
</aside>`,
  },
  {
    slug: 'cotizacion-empleador-3-5-agosto-2026-costo-pyme',
    embedCalculatorId: 'costo-empleado-pyme',
    title: 'Aporte empleador 3,5% a 4,25% en ago 2027 (Ley 21.735)',
    description:
      'Desde las remuneraciones de agosto de 2026 el aporte previsional total del empleador es 3,5% e incluye el SIS. Compara julio y agosto, calcula el costo real y evita contabilizar dos veces el seguro.',
    date: '2026-07-13',
    updatedAt: '2026-12-30',
    category: 'laboral',
    readingTime: 13,
    relatedGuia: 'sueldo-liquido-chile',
    seoTitle: 'Cotización empleador 3,5% agosto 2026: costo PYME y SIS',
    seoDescription:
      'Desde agosto 2026 el 3,5% patronal incluye SIS. Ejemplos con $800.000 y $1.500.000, diferencia frente a julio y pago en septiembre.',
    keywords: [
      'cotización empleador 3,5% 2026',
      'cotización adicional empleador',
      'Ley 21.735 cotización',
      'costo empleado Chile 2026',
      'reforma previsional empleador',
      'aportes del empleador pensiones',
    ],
    relatedCalculators: [
      'calculadora-costo-empleado-pyme',
      'calculadora-sueldo-liquido',
      'calculadora-comparador-afp',
    ],
    faq: [
      {
        question: '¿La cotización del 3,5% se descuenta del sueldo del trabajador?',
        answer:
          'No. La Ley 21.735 la establece de cargo del empleador. No se resta del sueldo líquido ni reemplaza el 10% y la comisión AFP que corresponden a la persona trabajadora. Sí forma parte del costo laboral de la empresa.',
      },
      {
        question: '¿Desde cuándo rige el 3,5%?',
        answer:
          'Aplica a las remuneraciones devengadas desde agosto de 2026 y se declara y paga en septiembre. El plazo electrónico habitual llega al día 13 del mes siguiente. No debe aplicarse a la remuneración de julio solo porque su pago material se realice en agosto.',
      },
      {
        question: '¿Se calcula sobre el sueldo bruto completo?',
        answer:
          'No necesariamente. Se calcula sobre la remuneración imponible para pensiones, con el tope previsional vigente de 90 UF en 2026. Asignaciones legalmente no imponibles no entran en la base; bonos o gratificación imponibles sí pueden entrar aunque se paguen con otro nombre.',
      },
      {
        question: '¿Debo sumar el SIS al 3,5% desde agosto de 2026?',
        answer:
          'No. Desde agosto de 2026 el 3,5% total ya incluye 2,5% destinado al Seguro Social, componente que financia el SIS y la compensación por expectativa de vida. Sumar además un SIS de 1,62% o 1,5% duplica el seguro y sobreestima el costo.',
      },
      {
        question: '¿Cuánto sube realmente el costo frente a julio de 2026?',
        answer:
          'En julio el bloque previsional patronal suma 3%: 1% de la reforma más SIS vigente de 2,00%. En agosto pasa a 3,5%, por lo que la diferencia comparable es 0,5 puntos porcentuales de la base imponible topada. Sobre $1.000.000, el aumento es $5.000 al mes, no $35.000.',
      },
    ],
    content: `<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">📅</span><div class="callout__body"><strong>Próximo tramo agosto 2027 (4,25%):</strong><p>Desde agosto de 2027 el aporte patronal sube de 3,50% a <strong>4,25%</strong> (y en septiembre 2027 la PGU sube para 65+). Revisa el desglose completo en <a href="/blog/reforma-pensiones-2027-que-cambia">Reforma de pensiones 2027: qué cambia</a>.</p></div></aside>
<aside class="callout callout--warning"><span class="callout__icon" aria-hidden="true">⚠️</span><div class="callout__body"><strong>El 3,5% ya incluye el SIS</strong><p>Desde las remuneraciones de agosto de 2026 no corresponde sumar “3,5% de reforma” más otro 1,62% o 1,5% de Seguro de Invalidez y Sobrevivencia. El <strong>3,5% es el total previsional de cargo del empleador</strong> para esta etapa e incorpora el SIS dentro de su componente de 2,5% destinado al Seguro Social.</p></div></aside>

<p>El titular “la cotización del empleador sube a 3,5%” puede producir dos errores opuestos. Algunas empresas creen que deben descontarlo del sueldo; otras agregan el 3,5% completo a un presupuesto que ya contiene SIS. La Ley 21.735 no autoriza ninguna de esas operaciones. Es una cotización patronal, calculada sobre remuneración imponible, y desde agosto reorganiza dentro del mismo 3,5% un seguro que la empresa ya financiaba.</p>

<p>La forma correcta de presupuestar es comparar períodos equivalentes. Para la remuneración de julio de 2026, el empleador paga 1% de la reforma más el SIS vigente de 2,00%, totalizando 3% en este bloque. Para la remuneración de agosto, paga 3,5% total. Por tanto, el aumento mensual comparable es <strong>0,5 puntos porcentuales</strong> de la base imponible topada.</p>

<h2>Qué cambia y cuándo se paga</h2>
<p>La reforma previsional fue publicada el 26 de marzo de 2025. Su aporte patronal comenzó con 1% sobre las remuneraciones de agosto de 2025 y aumenta por etapas hasta llegar al total definido por la ley. El segundo hito entra en las <strong>remuneraciones devengadas en agosto de 2026</strong>, no en cualquier pago bancario efectuado durante ese mes.</p>

<table>
<thead><tr><th>Período de remuneración</th><th>Aporte reforma</th><th>SIS separado</th><th>Total previsional empleador</th></tr></thead>
<tbody>
<tr><td>Julio de 2026</td><td>1,00%</td><td>2,00%</td><td><strong>3,00%</strong></td></tr>
<tr><td>Agosto de 2026 a julio de 2027</td><td>Integrado en el total</td><td>No se suma aparte</td><td><strong>3,50%</strong></td></tr>
<tr><td>Diferencia comparable</td><td colspan="2">3,50% − 3,00%</td><td><strong>0,50%</strong></td></tr>
</tbody>
</table>

<p>Las cotizaciones de agosto se declaran y pagan en septiembre. La Superintendencia de Pensiones informa como regla general el día 10 del mes siguiente; por medios electrónicos el plazo se extiende hasta el día 13, incluso si cae sábado, domingo o festivo. La plataforma y el banco pueden imponer horarios operativos, así que no conviene preparar la nómina el último minuto.</p>

<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">ℹ️</span><div class="callout__body"><strong>Ejemplo de corte</strong><p>Un sueldo de julio pagado el 2 de agosto sigue siendo remuneración de julio y usa las tasas de julio. Un sueldo devengado en agosto, aunque se pague al trabajador a fin de mes, usa el tramo de 3,5% y su cotización previsional se entera en septiembre.</p></div></aside>

<h2>Cómo se distribuye el 3,5%</h2>
<p>La tabla técnica de la Subsecretaría de Previsión Social para agosto de 2026 separa el total así:</p>

<ul>
<li><strong>0,1%</strong> va directamente a la cuenta de capitalización individual obligatoria administrada por la AFP de la persona trabajadora.</li>
<li><strong>0,9%</strong> corresponde a la Cotización con Rentabilidad Protegida (CRP), registrada a favor de la persona y reintegrada en su pensión conforme a las reglas de la Ley 21.735.</li>
<li><strong>2,5%</strong> ingresa al Fondo Autónomo de Protección Previsional para financiar el SIS y la compensación por diferencias de expectativa de vida.</li>
</ul>

<p>Ese último 2,5% puede desglosarse comunicacionalmente en 1,5% para SIS y 1% para compensación por expectativa de vida. Para la contabilidad de costo, lo decisivo es que ambos están dentro del 3,5%. El SIS deja de aparecer como cargo separado: fue 1,62% entre abril y junio de 2026 y 2,00% en julio, según los Oficios SP N°12677 y N°12934 y los indicadores de Previred.</p>

<p>La CRP tampoco debe describirse simplemente como dinero “perdido” o un impuesto general. La ley la estructura como una cotización registrada y con reintegro en la pensión, con reajustes e intereses, bajo sus requisitos. Explicar su destino no cambia quién la paga: el empleador.</p>

<h2>Ejemplo 1: remuneración imponible de $800.000</h2>
<p>El ejemplo asume un mes completo, base imponible bajo el tope de 90 UF y una persona sujeta a la obligación. No incluye cesantía, accidentes del trabajo ni otras partidas patronales.</p>

<div class="numeric-example"><div class="numeric-example__title">Julio 2026: bloque previsional patronal</div><ul><li>Reforma: $800.000 × 1% = $8.000</li><li>SIS: $800.000 × 2,00% = $16.000</li></ul><span class="total">Total julio: $24.000</span></div>

<div class="numeric-example"><div class="numeric-example__title">Agosto 2026: 3,5% total</div><ul><li>Cuenta individual 0,1%: $800</li><li>CRP 0,9%: $7.200</li><li>Seguro Social 2,5%: $20.000</li></ul><span class="total">Total agosto: $28.000</span></div>

<p>La diferencia es <strong>$4.000 mensuales</strong>: $800.000 × 0,5%. Si se mantuvieran durante doce meses la misma base y las mismas tasas, el bloque de 3,5% sumaría $336.000 anuales y el aumento frente a una referencia constante de 3% sería $48.000. Eso es una proyección, no el gasto efectivo de todo 2026, porque el nuevo tramo comienza en agosto.</p>

<h2>Ejemplo 2: remuneración imponible de $1.500.000</h2>
<div class="numeric-example"><div class="numeric-example__title">Comparación julio–agosto</div><ul><li>Julio: $1.500.000 × 3% = $45.000</li><li>Agosto: $1.500.000 × 3,5% = $52.500</li><li>Aumento: $1.500.000 × 0,5% = $7.500</li></ul><span class="total">Costo previsional agosto: $52.500 · aumento mensual: $7.500</span></div>

<p>Decir que el “costo extra” es $52.500 sería incorrecto: en julio la empresa ya destinaba $45.000 a reforma y SIS. Los $52.500 son el costo total del bloque desde agosto; el incremento marginal es $7.500.</p>

<h2>Ejemplo 3: una nómina PYME</h2>
<p>Para una nómina cuya suma de remuneraciones imponibles topadas sea $10.000.000:</p>

<ul>
<li>Total comparable en julio: $10.000.000 × 3% = <strong>$300.000</strong>.</li>
<li>Total desde agosto: $10.000.000 × 3,5% = <strong>$350.000</strong>.</li>
<li>Mayor provisión mensual: $10.000.000 × 0,5% = <strong>$50.000</strong>.</li>
</ul>

<p>La base agregada debe construirse trabajador por trabajador. No apliques un único porcentaje al gasto total del banco si allí mezclaste honorarios, asignaciones no imponibles, reembolsos, finiquitos o remuneraciones por encima del tope.</p>

<h2>Cuál es la base de cálculo</h2>
<p>La tasa se aplica a la <strong>remuneración imponible para pensiones</strong>. En 2026 el tope mensual para AFP, salud, SIS y este aporte es de 90 UF, según la Superintendencia de Pensiones. Como la UF cambia en pesos, el máximo en CLP debe calcularse con el valor aplicable al período y no copiarse de una planilla antigua.</p>

<ul>
<li><strong>Normalmente imponibles:</strong> sueldo base, comisiones, bonos remuneracionales, horas extra y gratificación pagada como remuneración.</li>
<li><strong>Normalmente no imponibles dentro de límites legales:</strong> asignaciones de movilización o colación razonables y reembolsos que realmente compensan gastos. El nombre contable no basta; importa su naturaleza.</li>
<li><strong>Sobre 90 UF:</strong> el exceso sobre el tope previsional no aumenta esta cotización, aunque puede seguir siendo remuneración para otros efectos.</li>
<li><strong>Jornada parcial:</strong> no existe una tasa menor por trabajar menos horas; cambia la base imponible, no el 3,5%.</li>
<li><strong>Dos empleadores:</strong> cada empleador mantiene sus obligaciones. Si se supera el tope conjunto, la regularización sigue reglas previsionales y no se resuelve omitiendo unilateralmente un pago.</li>
</ul>

<p>Para entender el tope y el valor UF del mes, revisa la guía de <a href="/blog/tope-imponible-2026">tope imponible 2026</a>. La <a href="/guias/sueldo-liquido-chile">guía de sueldo líquido</a> separa los haberes imponibles de las asignaciones que no integran la base.</p>

<h2>A quién se paga y qué casos requieren revisión</h2>
<p>La Subsecretaría de Previsión Social señala que la cotización al Seguro Social se paga por toda persona trabajadora dependiente respecto de quien una persona natural o jurídica tenga calidad de empleador. Incluye vínculos por contrato de trabajo y el acto administrativo equivalente del sector público.</p>

<p>La misma fuente identifica casos en que cesa la obligación al Seguro Social: cuando la persona se pensiona por vejez o invalidez total, cuando cumple 65 años o cuando está acogida válidamente a la exención del artículo 69 del DL 3.500. Esto no significa que desaparezcan automáticamente salud, accidentes, cesantía u otras obligaciones. La ficha de cada persona debe reflejar la causal y sus documentos; no marques “exento” solo por la fecha de nacimiento.</p>

<p>Quien emite boletas de honorarios no tiene empleador por esa renta. La participación del independiente en el Seguro Social es voluntaria bajo las reglas transitorias informadas por Previsión Social y no se convierte en un 3,5% que deba pagar quien recibe la boleta.</p>

<h2>Cómo integrarlo al costo total de contratación</h2>
<p>Desde agosto de 2026, una proyección básica del costo mensual debe sumar:</p>

<ol class="steps">
<li>Remuneraciones brutas y demás haberes pactados.</li>
<li>El <strong>3,5% previsional patronal</strong> sobre la base imponible topada, sin SIS separado.</li>
<li>Seguro de cesantía de cargo del empleador, según el tipo de contrato y su tope propio.</li>
<li>Cotización básica y adicional por accidentes del trabajo y enfermedades profesionales, según la entidad y el riesgo.</li>
<li>Otros costos que procedan: SANNA, beneficios pactados, provisión de vacaciones, indemnizaciones contractuales o cargas específicas.</li>
</ol>

<p>No uses el sueldo líquido como punto de partida. El líquido es lo que recibe la persona después de sus descuentos; el costo empresa parte de la remuneración bruta y agrega aportes patronales. Tampoco confundas el 0,1% que llega a la cuenta individual con la comisión AFP: la comisión sigue siendo un descuento distinto de cargo de la persona trabajadora.</p>

<aside class="callout callout--warning"><span class="callout__icon" aria-hidden="true">⚠️</span><div class="callout__body"><strong>Calculadora en transición regulatoria</strong><p>La <a href="/calculadoras/calculadora-costo-empleado-pyme">calculadora de costo empleado</a> usa todavía el esquema separado de SIS anterior a agosto. No le sumes 3,5% completo: duplicarías el SIS. Para remuneraciones de agosto en adelante, usa el cálculo de esta guía o la liquidación de tu software/Previred hasta que la herramienta incorpore el selector de período.</p></div></aside>

<h2>Checklist para cerrar la remuneración de agosto</h2>
<ol class="steps">
<li><strong>Actualiza el software:</strong> verifica que el proveedor identifique remuneración agosto 2026, no solamente fecha de pago.</li>
<li><strong>Elimina el SIS separado:</strong> comprueba que el total previsional patronal sea 3,5% y no 3,5% + 1,62%.</li>
<li><strong>Revisa bases:</strong> valida imponibles, días trabajados, licencias, topes y exenciones persona por persona.</li>
<li><strong>Compara el archivo:</strong> contrasta el total del sistema con el cálculo independiente base × 3,5%; documenta diferencias por redondeo o topes.</li>
<li><strong>Sube la nómina electrónica:</strong> Previred puede exigir campos de jornada y otros datos del Seguro Social. No reutilices sin revisión el archivo del mes anterior.</li>
<li><strong>Concilia el pago:</strong> guarda planilla, comprobante y distribución por RUT. Un débito bancario no demuestra por sí solo que cada cotización quedó bien imputada.</li>
<li><strong>Revisa la liquidación:</strong> el 3,5% puede informarse como aporte empleador, pero no debe reducir el líquido.</li>
</ol>

<h2>Qué pasa si no se declara o paga</h2>
<p>La obligación no desaparece por falta de caja. La Superintendencia de Pensiones indica que, si el empleador está atrasado, debe declarar las cotizaciones no pagadas; esto se conoce como Declaración y No Pago. Una declaración no equivale a pago y la deuda genera cobranza, reajustes e intereses.</p>

<p>La SP informa además una multa de 0,75 UF por cada persona afectada cuando la declaración no se presenta oportunamente o es incompleta o errónea, junto con las demás consecuencias aplicables. Las deudas previsionales también pueden impedir recibir ciertos pagos públicos o recursos fiscales de fomento productivo. La noticia de julio de 2026 sobre el Sistema Único de Cobranza vuelve especialmente mala idea “dejar el mes pendiente” sin regularización.</p>

<h2>Errores detectados en preguntas y comunidades</h2>
<ul>
<li><strong>“Sube de 1% a 3,5%, entonces el costo aumenta 2,5 puntos”.</strong> Omite que en julio también se pagaba SIS 2,00%; la diferencia comparable es 0,5 puntos.</li>
<li><strong>“El SIS sigue aparte porque aparece en mi fórmula histórica”.</strong> Desde agosto está incorporado en el 3,5%.</li>
<li><strong>“Se descuenta 3,5% al trabajador”.</strong> Contradice el carácter patronal de la cotización.</li>
<li><strong>“Se aplica al total de transferencias de sueldos”.</strong> La base es la remuneración imponible topada, no el líquido ni todos los desembolsos.</li>
<li><strong>“Una persona parcial paga medio porcentaje”.</strong> La tasa no baja; baja la base si la remuneración imponible es menor.</li>
<li><strong>“Previred cuadró, por tanto mi contabilidad está bien”.</strong> El portal recauda la información enviada; una clasificación errónea de haberes o un RUT mal informado todavía requiere corrección.</li>
</ul>

<h2>Fuentes y fecha de comprobación</h2>
<p>Contenido verificado al <strong>13 de julio de 2026</strong>. Las noticias y discusiones de usuarios se usaron para detectar la confusión sobre el costo incremental y la duplicación del SIS; las tasas y obligaciones provienen de fuentes oficiales.</p>
<ul>
<li><a href="https://www.bcn.cl/leychile/navegar?idNorma=1212060" target="_blank" rel="noopener">BCN LeyChile — Ley 21.735</a>, creación del sistema mixto y Seguro Social Previsional.</li>
<li><a href="https://www.spensiones.cl/portal/institucional/594/w3-propertyvalue-10906.html" target="_blank" rel="noopener">Superintendencia de Pensiones — Cotización de cargo del empleador</a>, gradualidad y destino final.</li>
<li><a href="https://www.spensiones.cl/portal/institucional/594/w3-propertyvalue-9908.html" target="_blank" rel="noopener">Superintendencia de Pensiones — Cotización previsional obligatoria</a>, tope 90 UF, plazos y mora.</li>
<li><a href="https://www.previred.com/wp-content/uploads/2026/07/Indicadores-Previsionales-Previred-Julio-2026.pdf" target="_blank" rel="noopener">Previred — Indicadores julio de 2026</a>, SIS 2,00% para remuneraciones de julio, pagaderas en agosto. SP Oficios Ordinarios <a href="https://ayuda.talana.com/hc/es-419/article_attachments/53334402731283" target="_blank" rel="noopener">N°12677, 8 de julio de 2026</a> y <a href="https://ayuda.talana.com/hc/es-419/article_attachments/53367602904339" target="_blank" rel="noopener">N°12934, 10 de julio de 2026</a> (copias alojadas en Talana), instrucción y ratificación del 2,00%.</li>
<li><a href="https://previsionsocial.gob.cl/wp-content/uploads/2025/08/Nota-Tecnica-Reforma-de-Pensiones-Ley-N%C2%B021.735.pdf" target="_blank" rel="noopener">Subsecretaría de Previsión Social — Nota técnica de la reforma</a>, tabla de agosto de 2026: 0,1% + 0,9% + 2,5%.</li>
<li><a href="https://www.chileatiende.gob.cl/preguntas-frecuentes/nueva-cotizacion-empleadores" target="_blank" rel="noopener">ChileAtiende — Preguntas frecuentes para empleadores</a>, operación en Previred y casos excluidos.</li>
<li><a href="https://hacienda.gov.cl/noticias-y-eventos/noticias/implementacion-de-la-reforma-previsional-nueva-cotizacion-del-empleador-regira" target="_blank" rel="noopener">Ministerio de Hacienda — Implementación y calendario</a>.</li>
</ul>

<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">ℹ️</span><div class="callout__body"><strong>Alcance</strong><p>Guía educativa para preparar presupuesto y control de nómina. La declaración definitiva depende de la situación de cada persona, las instrucciones vigentes de la SP, el archivo aceptado por Previred y la documentación laboral. Si tu software muestra 3,5% más SIS desde agosto, detén el cierre y pide corrección al proveedor.</p></div></aside>`,
  },
  {
    slug: 'aguinaldo-fiestas-patrias-2026-pensionados-sector-publico',
    title: 'Aguinaldo de Fiestas Patrias 2026: montos para pensionados IPS y sector público',
    description:
      'Montos oficiales del aguinaldo de Fiestas Patrias 2026: pensionados IPS ($25.280 + cargas) y funcionarios del sector público ($91.682 / $63.645). Fechas de corte, ejemplos y diferencias con la gratificación.',
    date: '2026-07-10',
    updatedAt: '2026-12-30',
    category: 'beneficios',
    readingTime: 14,
    relatedGuia: 'familia-pension-alimenticia-chile',
    seoTitle: 'Aguinaldo FP 2026: IPS $25.280 y sector público $91.682', // 55
    seoDescription:
      'Aguinaldo septiembre 2026: pensionados IPS $25.280 + $12.969 por carga; sector público $91.682 o $63.645 según líquido de agosto. Fuentes ChileAtiende y Ley 21.806.',
    keywords: [
      'aguinaldo fiestas patrias 2026',
      'aguinaldo pensionados 2026',
      'aguinaldo sector público 2026',
      'aguinaldo IPS septiembre',
      'monto aguinaldo 18 septiembre 2026',
      'Ley 21.806 aguinaldo',
      'aguinaldo fiestas patrias cuánto pagan',
      'aguinaldo PGU 2026',
    ],
    relatedCalculators: [
      'calculadora-aguinaldo',
      'calculadora-sueldo-liquido',
      'calculadora-asignacion-familiar',
      'calculadora-pgu',
    ],
    faq: [
      {
        question: '¿Cuánto es el aguinaldo de Fiestas Patrias 2026 para pensionados?',
        answer:
          'Según ChileAtiende (ficha del IPS), el monto base es $25.280. Se incrementa en $12.969 por cada carga familiar acreditada al 31 de agosto de 2026. Se paga de forma automática con la pensión de septiembre y no es imponible ni tributable.',
      },
      {
        question: '¿Cuánto pagan de aguinaldo en el sector público en 2026?',
        answer:
          'Con la Ley 21.806, el aguinaldo de Fiestas Patrias 2026 es de $91.682 si la remuneración líquida de agosto es igual o inferior a $1.060.493, y de $63.645 si es superior (según los tramos y topes de la ley). Se paga con la remuneración de septiembre.',
      },
      {
        question: '¿Cuándo se paga el aguinaldo de Fiestas Patrias 2026?',
        answer:
          'En la práctica, con la liquidación de septiembre: en pensionados IPS, junto a la pensión de septiembre; en el sector público, con la remuneración de septiembre. El derecho de pensionados se evalúa al 31 de agosto de 2026. Las fechas exactas de depósito dependen de cada entidad pagadora (IPS, Capredena, Dipreca, servicio empleador, etc.).',
      },
      {
        question: '¿Hay que postular al aguinaldo de Fiestas Patrias?',
        answer:
          'No. Si cumples los requisitos, el pago es automático. No es un bono al que se postule en un portal separado. Debes tener cargas familiares bien acreditadas si quieres el incremento por carga (pensionados) y estar pensionado o en servicio al corte legal que corresponda.',
      },
      {
        question: '¿El aguinaldo es lo mismo que la gratificación legal?',
        answer:
          'No. El aguinaldo de Fiestas Patrias del Estado (funcionarios o pensionados de regímenes cubiertos) es un beneficio fijo por ley o ficha oficial. La gratificación legal del Código del Trabajo (Arts. 47 y 50) es otra figura, típica del sector privado, calculada sobre utilidades o el 25% con tope de 4,75 ingresos mínimos. Confundirlas genera montos y expectativas incorrectas.',
      },
      {
        question: '¿En el sector privado es obligatorio el aguinaldo de Fiestas Patrias?',
        answer:
          'No por una ley general de aguinaldo privado. ChileAtiende y la Dirección del Trabajo señalan que en el privado el aguinaldo es exigible solo si está en el contrato individual o en un convenio/contrato colectivo. Si no hay cláusula ni costumbre consolidada en el contrato, el empleador no está obligado a pagarlo como aguinaldo de Fiestas Patrias.',
      },
      {
        question: '¿El aguinaldo de pensionados tiene descuentos de AFP o impuestos?',
        answer:
          'ChileAtiende indica expresamente que este dinero no tiene descuentos, no se considera para impuestos (no es tributable) y no es imponible para cotizaciones previsionales ni de salud.',
      },
    ],
    content: `<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">📅</span><div class="callout__body"><strong>Montos 2027 ya fijados para el sector público:</strong><p>Esta página conserva el registro de 2026. La <a href="/blog/reajuste-sector-publico-2027-bono-termino-conflicto">Ley 21.866 ya fijó el aguinaldo de Fiestas Patrias 2027 del sector público</a> en $95.899 y $66.573, y el de pensionados en $25.280 más $12.969 por carga. Ver <a href="/blog/aguinaldo-fiestas-patrias-2027-feriado-17-septiembre">aguinaldo de Fiestas Patrias 2027</a>.</p></div></aside>
<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">ℹ️</span><div class="callout__body"><strong>Dos beneficios distintos en septiembre</strong><p>En Chile el “aguinaldo de Fiestas Patrias” no es un solo monto nacional. Hay al menos dos regímenes que la gente confunde: (1) <strong>pensionados y pensionadas</strong> cubiertos por la ficha del <strong>IPS / ChileAtiende</strong>, y (2) <strong>trabajadoras y trabajadores del sector público</strong> bajo la <strong>Ley 21.806</strong> de reajuste. Los montos, el corte de derecho y quién paga son diferentes. Este artículo separa ambos casos con cifras 2026 y fuentes oficiales.</p></div></aside>

<p>Cada año, entre <strong>fines de agosto y mediados de septiembre</strong>, suben las búsquedas por <em>aguinaldo fiestas patrias 2026</em>, <em>cuánto pagan</em> y <em>cuándo cae</em>. El pico de interés suele concentrarse en la ventana del <strong>10 al 18 de septiembre</strong>, cuando ya se espera ver el abono en la liquidación de pensión o en el sueldo. Publicar y indexar con antelación ayuda a responder esas preguntas con fuentes, no con rumores de redes.</p>

<h2>Resumen rápido 2026 (tabla comparativa)</h2>
<table>
<thead>
<tr><th>Quién</th><th>Monto 2026</th><th>Corte / referencia</th><th>Cuándo se ve el pago</th><th>Fuente</th></tr>
</thead>
<tbody>
<tr>
<td><strong>Pensionados IPS y regímenes listados</strong></td>
<td><strong>$25.280</strong> base + <strong>$12.969</strong> por cada carga familiar acreditada al 31 ago 2026</td>
<td>Ser pensionado/a al <strong>31 de agosto de 2026</strong></td>
<td>Con la <strong>pensión de septiembre</strong> (automático)</td>
<td><a href="https://www.chileatiende.gob.cl/fichas/26553-aguinaldo-de-fiestas-patrias-para-pensionados-ips" target="_blank" rel="noopener">ChileAtiende 26553</a></td>
</tr>
<tr>
<td><strong>Sector público (funcionarios)</strong></td>
<td><strong>$91.682</strong> o <strong>$63.645</strong> según tramo de renta líquida de <strong>agosto</strong></td>
<td>Umbral tramo: líquido ago ≤ o &gt; <strong>$1.060.493</strong> (Ley 21.806 / reajuste 2026)</td>
<td>Con la <strong>remuneración de septiembre</strong></td>
<td>Ley <strong>21.806</strong> (D.O. 5 feb 2026); protocolo Hacienda–CUT/MSP</td>
</tr>
<tr>
<td><strong>Sector privado</strong></td>
<td>Lo que diga el <strong>contrato</strong> o el <strong>convenio colectivo</strong> (no hay tarifa legal única de aguinaldo FP)</td>
<td>Cláusula contractual / colectiva</td>
<td>Según pacto con el empleador</td>
<td>ChileAtiende (sección privado) · DT (gratificación ≠ aguinaldo)</td>
</tr>
</tbody>
</table>
<aside class="callout callout--warning"><span class="callout__icon" aria-hidden="true">⚠️</span><div class="callout__body"><strong>No mezcles montos</strong><p>El <strong>$91.682</strong> del funcionario público <strong>no</strong> es el aguinaldo del pensionado IPS. El <strong>$25.280</strong> del IPS <strong>no</strong> es el aguinaldo del sector público. Si usas la calculadora del sitio, interpreta el resultado como <strong>base referencial del tramo 1 del sector público</strong> (o prorrateo), no como liquidación oficial del IPS.</p></div></aside>

<h2>1. Aguinaldo de Fiestas Patrias para pensionados (IPS / ChileAtiende) 2026</h2>
<p>ChileAtiende describe el beneficio como un <strong>monto de dinero</strong> que se recibe <strong>automáticamente con la pensión de septiembre</strong> si se cumplen los requisitos. No es un “postula aquí”.</p>

<h3>1.1 Montos oficiales 2026</h3>
<ul>
<li><strong>Base:</strong> <strong>$25.280</strong>.</li>
<li><strong>Incremento por carga:</strong> <strong>$12.969</strong> por cada persona causante de asignación familiar <strong>acreditada al 31 de agosto de 2026</strong>.</li>
<li><strong>Condición de derecho:</strong> estar pensionada o pensionado al <strong>31 de agosto de 2026</strong>.</li>
</ul>
<div class="numeric-example"><div class="numeric-example__title">Ejemplo A — sin cargas acreditadas</div><ul><li>Base FP 2026</li></ul><span class="total">$25.280</span></div>
<div class="numeric-example"><div class="numeric-example__title">Ejemplo B — 1 carga familiar acreditada al 31 ago</div><ul><li>Base $25.280 + 1 × $12.969</li></ul><span class="total">$38.249</span></div>
<div class="numeric-example"><div class="numeric-example__title">Ejemplo C — 2 cargas acreditadas</div><ul><li>Base $25.280 + 2 × $12.969</li></ul><span class="total">$51.218</span></div>
<div class="numeric-example"><div class="numeric-example__title">Ejemplo D — 3 cargas acreditadas</div><ul><li>Base $25.280 + 3 × $12.969</li></ul><span class="total">$64.187</span></div>

<h3>1.2 Quiénes pueden recibirlo (lista ChileAtiende)</h3>
<p>La ficha oficial indica que corresponde el aguinaldo si, al 31 de agosto de 2026, eres pensionada o pensionado de, entre otros:</p>
<ul>
<li><strong>IPS:</strong> <a href="/calculadoras/calculadora-pgu">PGU</a>, Pensión Básica Solidaria de Invalidez (PBSI) o Subsidio de Discapacidad (menores de 18, según ficha).</li>
<li>Ex cajas de previsión o ex Servicio de Seguro Social.</li>
<li><strong>ISL</strong> (Instituto de Seguridad Laboral).</li>
<li>Leyes de <strong>exonerados políticos</strong> (Ley 19.234).</li>
<li><strong>Mutualidades</strong> de empleadores (Ley 16.744).</li>
<li><strong>Dipreca</strong> y <strong>Capredena</strong>.</li>
<li>Pensiones de reparación (<strong>Ley Valech</strong>, <strong>Ley Rettig</strong>).</li>
<li>AFP o compañías de seguro <strong>si recibes PGU</strong>, o Aporte Previsional Solidario (vejez/invalidez), o pensiones mínimas con Garantía Estatal.</li>
</ul>
<p>Si tienes más de una pensión, subsidio o indemnización cubierta, ChileAtiende señala que <strong>igual puedes tener derecho a un aguinaldo</strong> (no “uno por cada pensión” de forma automática: la regla de pago la aplica el pagador; la ficha aclara el principio de derecho al beneficio aun con múltiples beneficios).</p>

<h3>1.3 Cargas familiares: cuándo sube el monto y cuándo no</h3>
<p>El incremento de <strong>$12.969</strong> exige carga <strong>acreditada</strong> al corte. Dos matices de la ficha oficial:</p>
<ul>
<li>Si el pago de la <strong>asignación familiar</strong> lo recibe <strong>otra persona</strong>, esa persona puede tener derecho al <strong>incremento</strong> del aguinaldo (la ficha lo indica expresamente).</li>
<li>Si recibes asignación familiar por cargas que son <strong>beneficiarias de una pensión de sobrevivencia</strong>, en general <strong>solo</strong> te corresponde el aguinaldo como pensionado/a (la base), <strong>sin</strong> el incremento de $12.969; el aumento sí puede operar si las cargas tienen pensión de <strong>orfandad</strong> (se tratan como carentes de renta, según la ficha).</li>
</ul>
<p>Para entender tramos de asignación familiar (otro beneficio, no el aguinaldo), usa la <a href="/calculadoras/calculadora-asignacion-familiar">calculadora de asignación familiar</a> y valida tu acreditación en el sistema del empleador o del IPS.</p>

<h3>1.4 Tributación e imponibilidad (pensionados)</h3>
<p>ChileAtiende es explícito: este dinero <strong>no tiene descuentos</strong>, <strong>no es tributable</strong> y <strong>no es imponible</strong> para cotizaciones previsionales ni de salud. Eso diferencia el aguinaldo IPS de un “sueldo extra” sujeto a AFP o impuesto único.</p>

<h3>1.5 Sanción si lo recibes sin derecho</h3>
<p>La misma ficha advierte: si recibes el aguinaldo <strong>sin que te corresponda</strong>, deberás devolver <strong>5 veces</strong> el monto, con posibles sanciones administrativas y penales. Por eso conviene revisar la liquidación de septiembre y no asumir el abono si no estás en la lista de regímenes o no cumples el corte del 31 de agosto.</p>

<h2>2. Aguinaldo de Fiestas Patrias del sector público 2026 (Ley 21.806)</h2>
<p>Los funcionarios y funcionarias del sector público incluidos en la ley de reajuste reciben un aguinaldo de Fiestas Patrias con <strong>montos fijos por tramo</strong>, no un porcentaje del sueldo. La <strong>Ley 21.806</strong> (publicada en el Diario Oficial el <strong>5 de febrero de 2026</strong>) fija el reajuste general y actualiza bonos y aguinaldos. El protocolo de acuerdo Gobierno–CUT/Mesa del Sector Público y comunicados de servicios públicos reproducen los mismos tramos de Fiestas Patrias 2026.</p>

<h3>2.1 Montos y tramos 2026</h3>
<table>
<thead>
<tr><th>Tramo</th><th>Condición (remuneración líquida de agosto 2026)</th><th>Monto aguinaldo FP</th></tr>
</thead>
<tbody>
<tr>
<td><strong>Tramo 1</strong></td>
<td>Igual o inferior a <strong>$1.060.493</strong></td>
<td><strong>$91.682</strong></td>
</tr>
<tr>
<td><strong>Tramo 2</strong></td>
<td>Superior a <strong>$1.060.493</strong> (con los topes de elegibilidad de la ley; el acuerdo menciona alineación con rentas de hasta ~$3.511.800 en la escala de beneficios)</td>
<td><strong>$63.645</strong></td>
</tr>
</tbody>
</table>
<p>Observa la lógica: el tramo de <strong>menor renta líquida</strong> recibe el <strong>monto más alto</strong> de aguinaldo. No es un error de tabla.</p>
<div class="numeric-example"><div class="numeric-example__title">Ejemplo E — funcionario con líquido de agosto $900.000</div><ul><li>Líquido ago ≤ $1.060.493 → tramo 1</li></ul><span class="total">Aguinaldo FP 2026: $91.682</span></div>
<div class="numeric-example"><div class="numeric-example__title">Ejemplo F — funcionaria con líquido de agosto $1.200.000</div><ul><li>Líquido ago &gt; $1.060.493 → tramo 2</li></ul><span class="total">Aguinaldo FP 2026: $63.645</span></div>
<div class="numeric-example"><div class="numeric-example__title">Ejemplo G — justo en el umbral $1.060.493</div><ul><li>Igual al techo del tramo 1 → tramo 1</li></ul><span class="total">Aguinaldo FP 2026: $91.682</span></div>

<h3>2.2 ¿Qué es “remuneración líquida de agosto”?</h3>
<p>Es el <strong>líquido del mes de agosto</strong> que usa tu servicio de personal/remuneraciones para clasificar el tramo del aguinaldo, según la definición de la ley y las instrucciones internas del servicio (no el bruto, no el promedio anual). Si tu liquidación de agosto ronda el umbral, un bono o descuento puntual puede empujarte de un tramo a otro: la clasificación la hace el empleador público con la norma, no esta guía.</p>
<p>Para estimar tu líquido de un mes “normal” (AFP, salud, cesantía trabajador, impuesto único) puedes usar la <a href="/calculadoras/calculadora-sueldo-liquido">calculadora de sueldo líquido</a>. El resultado es <strong>referencial</strong>: no reemplaza la liquidación oficial de tu servicio.</p>

<h3>2.3 Cuándo se paga en el sector público</h3>
<p>El pago del aguinaldo de Fiestas Patrias 2026 se asocia a la <strong>remuneración de septiembre</strong>. La fecha exacta del depósito (si el sueldo cae el 30, el 28 o un día hábil anterior) la define cada servicio o municipalidad. Planifica el flujo de caja de Fiestas Patrias con esa liquidación, no solo con el 18 de septiembre.</p>

<h3>2.4 Relación con el reajuste 3,4%</h3>
<p>La Ley 21.806 también fija el reajuste de remuneraciones del sector público en <strong>3,4%</strong> total, en dos tramos: <strong>2,0%</strong> desde el 1 de diciembre de 2025 y <strong>1,4%</strong> desde el 1 de junio de 2026. Los aguinaldos y varios bonos se actualizaron en el mismo cuerpo legal. Si comparas tu liquidación 2025 con 2026, verás el efecto del reajuste en el sueldo base <strong>y</strong> montos de aguinaldo distintos a los del año anterior.</p>

<h2>3. Sector privado: ¿existe “el” aguinaldo de Fiestas Patrias?</h2>
<p>ChileAtiende aclara que, para empleadores privados, <strong>otorgar aguinaldo no es una obligación legal general</strong>, a diferencia de figuras como la <strong>gratificación</strong> cuando corresponde según el Código del Trabajo. Puedes exigir aguinaldo de Fiestas Patrias en el privado si:</p>
<ul>
<li>Está en tu <strong>contrato de trabajo</strong>, o</li>
<li>Existe un <strong>contrato o convenio colectivo</strong> que lo incorpore.</li>
</ul>
<p>En esos casos sí es un derecho exigible frente al empleador. Si no hay cláusula, no inventes el monto del sector público ni el del IPS en la liquidación privada: son regímenes distintos.</p>
<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">ℹ️</span><div class="callout__body"><strong>Aguinaldo ≠ gratificación legal</strong><p>La <strong>gratificación legal</strong> (Arts. 47 y 50 del Código del Trabajo) se calcula sobre utilidades o con el sistema del 25% con tope de <strong>4,75 ingresos mínimos mensuales</strong>. Es independiente del aguinaldo de Fiestas Patrias del Estado. Profundiza en la <a href="/calculadoras/calculadora-gratificacion-legal">calculadora de gratificación legal</a>.</p></div></aside>

<h2>4. Calendario práctico: agosto → septiembre 2026</h2>
<ol class="steps">
<li><strong>Hasta el 31 de agosto de 2026 (pensionados):</strong> corte de derecho. Revisa que tus cargas familiares estén acreditadas si esperas el +$12.969 por carga.</li>
<li><strong>Agosto (funcionarios públicos):</strong> el <strong>líquido de este mes</strong> define el tramo $91.682 vs $63.645.</li>
<li><strong>Septiembre:</strong> pago automático con pensión (IPS y regímenes) o con remuneración (sector público). Revisa la liquidación línea por línea.</li>
<li><strong>Ventana 10–18 de septiembre:</strong> mayor volumen de consultas y de gasto de Fiestas Patrias; ten el monto esperado claro con antelación.</li>
</ol>

<h2>5. Cómo verificar el abono en la liquidación</h2>
<ul>
<li><strong>Pensionados IPS:</strong> liquidación de pago de pensión/beneficio de septiembre; canales ChileAtiende / IPS (call center 101). Código de trámite de la ficha de aguinaldo: <strong>26553</strong>.</li>
<li><strong>Capredena / Dipreca / mutuales / otras:</strong> el pagador de tu pensión informa el abono; no asumas el mismo extracto que el IPS.</li>
<li><strong>Sector público:</strong> liquidación de remuneraciones de septiembre en tu portal de personal o unidad de remuneraciones. Busca la glosa de aguinaldo de Fiestas Patrias y el tramo aplicado.</li>
<li><strong>Privado con cláusula:</strong> liquidación de septiembre o el mes pactado; conserva contrato o convenio colectivo.</li>
</ul>

<h2>6. Errores frecuentes (y cómo evitarlos)</h2>
<ol class="steps">
<li><strong>Usar el monto del sector público para un pensionado IPS</strong> (o al revés). Son tablas distintas.</li>
<li><strong>Creer que hay que postular</strong> al aguinaldo de Fiestas Patrias del IPS o del SP. El pago es automático si cumples requisitos.</li>
<li><strong>Olvidar acreditar cargas</strong> antes del 31 de agosto y después reclamar el incremento de $12.969.</li>
<li><strong>Confundir aguinaldo con gratificación</strong> o con el bono de escolaridad / bono de vacaciones (otros montos de la Ley 21.806).</li>
<li><strong>Asumir que el privado “siempre” paga $91.682.</strong> Sin contrato o convenio, no hay tarifa legal de aguinaldo FP privado.</li>
<li><strong>No revisar la liquidación</strong> y gastar de más en Fiestas Patrias antes de confirmar el abono real.</li>
</ol>

<h2>7. Otros beneficios de la misma temporada (no confundir)</h2>
<table>
<thead>
<tr><th>Beneficio</th><th>Orden de magnitud 2026 (referencial)</th><th>Cuándo</th></tr>
</thead>
<tbody>
<tr>
<td>Aguinaldo Navidad pensionados IPS</td>
<td>Base <strong>$29.055</strong> + <strong>$16.415</strong>/carga (corte 30 nov 2026) — Ley 21.806 art. 5 · ficha ChileAtiende 30171</td>
<td>Diciembre</td>
</tr>
<tr>
<td>Aguinaldo Navidad sector público</td>
<td><strong>$74.481</strong> / <strong>$39.399</strong> (Ley 21.724, con los montos de la Ley 21.866)</td>
<td>Remuneración de diciembre</td>
</tr>
<tr>
<td>Bono de escolaridad (SP)</td>
<td><strong>$89.164</strong> en 2 cuotas de $44.582 (+ adicional en tramo bajo, según ley)</td>
<td>Marzo y junio</td>
</tr>
<tr>
<td>Gratificación legal (privado)</td>
<td>% de utilidades o 25% con tope 4,75 IMM — no es aguinaldo FP</td>
<td>Según cierre y política de la empresa</td>
</tr>
</tbody>
</table>
<p>En este sitio trataremos el aguinaldo de Navidad en piezas editoriales propias (#30 pensionados, #35 sector público del plan editorial). Hasta entonces, las fichas oficiales de ChileAtiende y el texto de la Ley 21.806 son la fuente de verdad.</p>

<h2>8. Estima y contrasta con la calculadora</h2>
<p>Puedes usar la <a href="/calculadoras/calculadora-aguinaldo">calculadora de aguinaldo</a> para ver el <strong>monto base del tramo 1 del sector público</strong> ($91.682 en Fiestas Patrias 2026) y un <strong>prorrateo por meses trabajados</strong> si tu caso o convenio lo permite. Limitaciones honestas del motor:</p>
<ul>
<li>No clasifica automáticamente tu tramo 1 vs 2 (no lee tu líquido oficial de agosto).</li>
<li>No calcula el paquete IPS de $25.280 + cargas (haz la suma de la sección 1 o revisa ChileAtiende).</li>
<li>No sustituye la liquidación de tu servicio, municipalidad, IPS, Capredena o Dipreca.</li>
</ul>
<p>Complementos útiles:</p>
<ul>
<li><a href="/calculadoras/calculadora-sueldo-liquido">Sueldo líquido</a> — para aproximar el líquido de agosto (tramo SP).</li>
<li><a href="/calculadoras/calculadora-asignacion-familiar">Asignación familiar</a> — contexto de cargas (no es el aguinaldo).</li>
<li><a href="/calculadoras/calculadora-pgu">PGU</a> — si tu pensión base es PGU y quieres entender el contexto previsional.</li>
<li><a href="/calculadoras/calculadora-gratificacion-legal">Gratificación</a> — si lo que te pagan en la empresa privada es gratificación y no aguinaldo.</li>
</ul>

<h2>9. Fuentes oficiales</h2>
<ul>
<li><a href="https://www.chileatiende.gob.cl/fichas/26553-aguinaldo-de-fiestas-patrias-para-pensionados-ips" target="_blank" rel="noopener">ChileAtiende — Aguinaldo de Fiestas Patrias para pensionados IPS</a> (base $25.280; +$12.969/carga al 31 ago 2026; pago con pensión de septiembre; no imponible ni tributable).</li>
<li><a href="https://www.chileatiende.gob.cl/fichas/30171-aguinaldo-de-navidad-para-pensionados-ips" target="_blank" rel="noopener">ChileAtiende — Aguinaldo de Navidad para pensionados IPS</a> (contexto; no es el de Fiestas Patrias).</li>
<li><a href="https://www.bcn.cl/leychile/navegar?idNorma=1221118" target="_blank" rel="noopener">Biblioteca del Congreso Nacional — Ley 21.806</a> (reajuste sector público 2026; aguinaldos y bonos).</li>
<li><a href="https://www.hacienda.cl/noticias-y-eventos/noticias/gobierno-y-cut-mesa-del-sector-publico-firman-protocolo-de-acuerdo-por-reajuste" target="_blank" rel="noopener">Ministerio de Hacienda — Protocolo de acuerdo reajuste 2025–2026</a> (tramos $91.682 / $63.645 y umbral $1.060.493).</li>
<li>Dirección del Trabajo — gratificaciones y beneficios laborales (para no confundir con aguinaldo privado).</li>
</ul>
<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">ℹ️</span><div class="callout__body"><strong>Ten en cuenta</strong><p>Artículo informativo y educativo. Los montos y requisitos se tomaron de fichas y normas públicas vigentes al publicar (julio 2026). No es un dictamen del IPS, de la Contraloría, de tu servicio de personal ni de un abogado. Antes de gastar o reclamar, confirma tu liquidación y, si hay duda, la ficha ChileAtiende 26553, la Ley 21.806 o tu unidad de remuneraciones/previsión. Si la norma o la ficha se actualizan, prevalece el texto oficial.</p></div></aside>
<p>Para profundizar en beneficios familiares y contexto de cargas, revisa la <a href="/guias/familia-pension-alimenticia-chile">guía de familia y pensión alimenticia</a> y las calculadoras enlazadas. Si buscas el sueldo del mes que define el tramo público, parte por la <a href="/calculadoras/calculadora-sueldo-liquido">calculadora de sueldo líquido</a>.</p>`,
  },
  {
    slug: 'horas-extra-jornada-42-horas-chile-2026',
    embedCalculatorId: 'horas-extra',
    title: 'Horas extra con jornada 42 horas (vigente en 2027)',
    description:
      'Normativa vigente de la Ley 21.561 (44, 42 y 40 horas): qué cuenta como hora extraordinaria, tope diario de 2 horas, pacto escrito, compensación por feriado y base legal de la DT.',
    date: '2026-07-11',
    updatedAt: '2026-12-30',
    category: 'laboral',
    readingTime: 11,
    relatedGuia: 'sueldo-liquido-chile',
    seoTitle: 'Ley 40 y 42 horas: normativa de horas extra',
    seoDescription:
      'Normativa Ley 21.561 (44, 42 y 40 horas): tope de 2 horas diarias, pacto escrito, compensación por feriado y qué entra en la base según la DT.',
    keywords: [
      'horas extra 42 horas 2026',
      'horas extraordinarias Chile',
      'recargo 50% horas extra',
      'jornada 42 horas Ley 21.561',
      'calcular horas extra sueldo',
      'Ley 40 horas etapa 2026',
      'valor hora extraordinaria',
    ],
    relatedCalculators: [
      'calculadora-horas-extra',
      'calculadora-sueldo-liquido',
      'calculadora-finiquito',
      'calculadora-costo-empleado-pyme',
    ],
    faq: [
      {
        question: '¿Cuál es la jornada semanal máxima en 2026?',
        answer:
          'Desde el 26 de abril de 2026 la jornada ordinaria máxima es de 42 horas semanales, según la gradualidad de la Ley 21.561 (conocida como Ley de 40 Horas). En 2024 bajó a 44; en 2028 baja a 40. Confirma en la Dirección del Trabajo y en tu contrato.',
      },
      {
        question: '¿Cuánto es el recargo de las horas extra?',
        answer:
          'El Código del Trabajo (Art. 32) fija un recargo legal mínimo del 50% sobre el valor de la hora ordinaria. Convenio o pacto puede ser más favorable, nunca menos. No existe un recargo nocturno automático distinto en la ley general.',
      },
      {
        question: '¿Cómo se calcula el valor de la hora ordinaria con 42 horas?',
        answer:
          'Para un sueldo mensual, la DT indica dividir el sueldo por 30, multiplicar por 28, dividir por 168 (42 horas por cuatro semanas) y aplicar el recargo de 50%. El factor directo para una hora extra es sueldo mensual × 0,0083333. Dividir por 42 × 4,33 no reproduce el procedimiento oficial.',
      },
      {
        question: '¿Pueden bajar mi sueldo porque bajó la jornada a 42 horas?',
        answer:
          'La reducción de jornada de la Ley 21.561 no autoriza por sí sola a rebajar la remuneración convenida para “compensar” menos horas. Ante dudas o cobros indebidos, consulta a la Dirección del Trabajo o a tu organización sindical.',
      },
      {
        question: '¿Hay tope de horas extra al día?',
        answer:
          'Como regla general, las horas extraordinarias no pueden exceder de dos por día (Art. 31 del Código del Trabajo), con las excepciones y regímenes especiales que la ley contempla. El exceso sobre la jornada ordinaria semanal debe tratarse como extraordinario y documentarse.',
      },
      {
        question: '¿Trabajar domingo o festivo se paga siempre con 100% de recargo?',
        answer:
          'No. La hora extraordinaria común tiene un piso de 50%. Domingos y festivos pueden generar descansos compensatorios, reglas especiales para comercio o un recargo contractual más favorable, pero no existe un 100% automático para todos los trabajadores.',
      },
      {
        question: '¿Se pueden cambiar horas extra por días libres?',
        answer:
          'Sí, mediante pacto escrito. La Ley 21.561 permite hasta cinco días hábiles adicionales por anualidad; cada hora extra equivale a una hora y media de feriado. Deben usarse dentro de seis meses, en días completos y con aviso de 48 horas. Sin pacto, corresponde el pago.',
      },
    ],
    content: `<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">📅</span><div class="callout__body"><strong>¿Baja la jornada en 2027?</strong><p>No: según la Ley 21.561, la jornada máxima de <strong>42 horas semanales rige durante todo 2027</strong>. La rebaja final a 40 horas entra en vigencia el <strong>26 de abril de 2028</strong>.</p></div></aside>
<aside class="callout callout--warning"><span class="callout__icon" aria-hidden="true">⚠️</span><div class="callout__body"><strong>La fórmula oficial no usa 4,33 semanas</strong><p>Para sueldo mensual y jornada de 42 horas, la Dirección del Trabajo indica dividir por 30, multiplicar por 28, dividir por 168 y luego aplicar 50%. El atajo es <strong>sueldo mensual × 0,0083333 por cada hora extra</strong>. Usar sueldo ÷ (42 × 4,33) produce otro monto.</p></div></aside>

<p>El 26 de abril de 2026 la jornada ordinaria máxima general bajó de 44 a 42 horas semanales. El cambio no solo acortó dos horas: elevó el valor de cada hora extraordinaria para quienes mantuvieron su sueldo mensual y obliga a revisar pactos, turnos y sistemas de asistencia. Una planilla que conserva el factor de 44 o 45 horas puede pagar menos aun cuando aplique correctamente el recargo de 50%.</p>

<p>Esta guía se concentra en la <strong>normativa de la Ley 40 y 42 horas (Ley 21.561)</strong>: cuándo existe hora extraordinaria, qué sueldo integra la base, límites diarios y pacto escrito. Si necesitas calcular el pago en pesos según cantidad de horas y recargo del 50% o 100%, usa la <a href="/calculadoras/calculadora-horas-extra">calculadora de horas extra</a>; si buscas solo la tabla de multiplicadores por jornada, revisa el <a href="/calculadoras/calculadora-factor-hora-extra">factor hora extra 40, 42, 44 y 45 horas</a>.</p>

<h2>Calendario de reducción de la jornada</h2>
<table>
<thead><tr><th>Fecha</th><th>Máximo ordinario general</th><th>Situación</th></tr></thead>
<tbody>
<tr><td>26 de abril de 2024</td><td>44 horas semanales</td><td>Etapa anterior</td></tr>
<tr><td><strong>26 de abril de 2026</strong></td><td><strong>42 horas semanales</strong></td><td>Etapa vigente</td></tr>
<tr><td>26 de abril de 2028</td><td>40 horas semanales</td><td>Etapa final programada</td></tr>
</tbody>
</table>

<p>La Ley 21.561 prohíbe que esta reducción implique una disminución de remuneraciones. Si el sueldo pactado era $800.000 por la jornada anterior y la empresa aplicó las 42 horas legales, no puede rebajarlo unilateralmente para mantener el mismo valor horario. Las partes pueden haber pactado 40 horas antes de 2028; en ese caso, el exceso se analiza desde la jornada pactada menor, no recién desde 42.</p>

<h2>Qué cuenta como hora extraordinaria</h2>
<p>El artículo 30 del Código del Trabajo define la jornada extraordinaria como la que excede el máximo legal o el máximo pactado cuando este es menor. Sin embargo, marcar quince minutos después de la salida un día no prueba por sí solo quince minutos pagables. La DT analiza el tiempo efectivamente trabajado y, como regla, cierra la semana para comprobar el exceso sobre la jornada ordinaria.</p>

<ul>
<li>Si la jornada pactada es 42 horas, se compara el total semanal con 42.</li>
<li>Si el contrato pactó 40 horas, se compara con 40.</li>
<li>Atrasos, permisos o inasistencias dentro de la semana pueden incidir en el total.</li>
<li>Quedarse voluntariamente en el lugar sin trabajar no genera sobresueldo.</li>
<li>Si el empleador conoció y aceptó trabajo efectivo en exceso, puede existir hora extraordinaria aunque falte el pacto escrito.</li>
</ul>

<p>Cuando una semana comienza en un mes y termina en otro, la consulta oficial de la DT indica determinar las horas al cierre de la semana y pagarlas en el mes en que esta terminó. Cortar arbitrariamente el domingo por la fecha contable puede alterar el exceso.</p>

<h2>Pacto escrito, necesidad temporal y límite diario</h2>
<p>Las horas extraordinarias se pactan para necesidades o situaciones temporales de la empresa. El pacto debe constar por escrito y no puede durar más de tres meses, aunque puede renovarse por acuerdo si la necesidad temporal continúa. Una cláusula indefinida que convierte la falta permanente de dotación en “horas extra habituales” no satisface esa finalidad.</p>

<p>El artículo 31 permite hasta <strong>dos horas extraordinarias por día</strong> en faenas que no perjudiquen la salud. No corresponde transformar ese máximo diario en un supuesto “tope semanal automático de doce horas”: la distribución de la jornada, descansos y régimen aplicable también importan.</p>

<p>La falta de pacto no permite quedarse con trabajo gratis. El artículo 32 reconoce como extraordinarias las horas trabajadas en exceso con conocimiento del empleador. Correos, mensajes, conexión a sistemas, turnos, accesos y geolocalización pueden complementar el registro de asistencia; deben demostrar trabajo y conocimiento, no solo disponibilidad.</p>

<h2>¿Cuál es el factor de horas extra con jornada de 42 horas?</h2>
<p>Para sueldo mensual y jornada de 42 horas, el factor de la hora extra con el recargo mínimo de 50% es <strong>0,0083333</strong>: sueldo mensual × 0,0083333 = valor de cada hora extra. Sale de dividir el sueldo por 30, multiplicar por 28, dividir por 168 (42 × 4) y multiplicar por 1,5, según la Dirección del Trabajo.</p>
<p>La consulta de la DT actualizada el 28 de abril de 2026 entrega este procedimiento:</p>

<ol class="steps">
<li>Divide el sueldo mensual por 30 para obtener una referencia diaria.</li>
<li>Multiplica por 28 para llevarla a cuatro semanas.</li>
<li>Divide por 168, resultado de 42 horas × 4 semanas.</li>
<li>Multiplica la hora ordinaria por 1,5 para aplicar el recargo mínimo de 50%.</li>
</ol>

<p>La operación completa se simplifica así:</p>
<p><code>hora extra 42 h = sueldo mensual × 0,0083333</code></p>

<p>El factor incluye el recargo. No vuelvas a multiplicarlo por 1,5. Tampoco lo uses para 40, 44 o una jornada parcial sin recalcular el divisor. Para obtenerlo directo desde tu sueldo, usa la calculadora del <a href="/calculadoras/calculadora-factor-hora-extra">factor hora extra 42 horas</a>.</p>

<div class="numeric-example"><div class="numeric-example__title">Sueldo mensual $800.000 · 10 horas extra</div><ul><li>$800.000 ÷ 30 × 28 ÷ 168 = $4.444,44 por hora ordinaria</li><li>$4.444,44 × 1,5 = $6.666,67 por hora extra</li><li>$6.666,67 × 10 = $66.666,70</li></ul><span class="total">Sobresueldo bruto aproximado: $66.667</span></div>

<div class="numeric-example"><div class="numeric-example__title">Sueldo mensual $1.200.000 · 8 horas extra</div><ul><li>$1.200.000 × 0,0083333 ≈ $10.000 por hora</li><li>$10.000 × 8 = $80.000</li></ul><span class="total">Sobresueldo bruto aproximado: $80.000</span></div>

<div class="numeric-example"><div class="numeric-example__title">Sueldo mínimo $553.553 · 10 horas extra</div><ul><li>$553.553 × 0,0083333 ≈ $4.612,94 por hora</li><li>$4.612,94 × 10 ≈ $46.129,40</li></ul><span class="total">Sobresueldo bruto aproximado: $46.129</span></div>

<h2>Cuánto cambió frente a la jornada de 44 horas</h2>
<p>Con el mismo método oficial, la hora extra de una jornada de 44 horas usa cuatro semanas de 176 horas. Para un sueldo mensual de $800.000:</p>

<table>
<thead><tr><th>Jornada</th><th>Hora extra aproximada</th><th>10 horas</th></tr></thead>
<tbody>
<tr><td>44 horas</td><td>$6.364</td><td>$63.636</td></tr>
<tr><td><strong>42 horas</strong></td><td><strong>$6.667</strong></td><td><strong>$66.667</strong></td></tr>
<tr><td>Diferencia</td><td>$303</td><td>$3.030</td></tr>
</tbody>
</table>

<p>El valor sube aproximadamente 4,76% porque la misma remuneración se distribuye en menos horas ordinarias. Si una liquidación posterior al 26 de abril conserva exactamente el valor anterior y no existe otra explicación contractual, pide el detalle del factor usado.</p>

<h2>Qué sueldo entra en la base</h2>
<p>El recargo se calcula sobre el <strong>sueldo convenido para la jornada ordinaria</strong>. No es correcto tomar sin análisis el total bruto de la liquidación. Gratificación, comisiones, colación, movilización y bonos no se agregan automáticamente como base del sobresueldo.</p>

<p>Si no existe sueldo convenido o es inferior al ingreso mínimo aplicable, el artículo 32 usa el ingreso mínimo como base. En remuneraciones diarias, semanales, por trato o mixtas hay procedimientos propios y puede intervenir la semana corrida.</p>

<h3>Persona remunerada semanalmente</h3>
<p>Para un sueldo semanal y jornada de 42 horas, la explicación de la DT es dividir por 42 y multiplicar por 1,5:</p>

<div class="numeric-example"><div class="numeric-example__title">Sueldo semanal $210.000</div><ul><li>Hora ordinaria: $210.000 ÷ 42 = $5.000</li><li>Hora extra: $5.000 × 1,5 = $7.500</li><li>4 horas extra: $30.000</li></ul><span class="total">Sobresueldo semanal bruto: $30.000</span></div>

<aside class="callout callout--warning"><span class="callout__icon" aria-hidden="true">⚠️</span><div class="callout__body"><strong>La DT publica un atajo inconsistente</strong><p>La consulta semanal actualizada el 29 de abril de 2026 también muestra el factor 0,0340909, pero ese número corresponde a dividir 1,5 por 44 y no reproduce su ejemplo de 42 horas. El procedimiento explicado entrega 1,5 ÷ 42 = <strong>0,0357143</strong>. Usa la división completa y conserva el respaldo mientras la página no sea corregida.</p></div></aside>

<h2>Domingos, festivos y trabajo nocturno</h2>
<p>El recargo mínimo general de la hora extraordinaria es 50%. No existe un 25% nocturno general ni un 100% automático para toda hora trabajada en domingo o festivo. En actividades exceptuadas del descanso dominical puede corresponder descanso compensatorio; trabajadores del comercio tienen reglas particulares; y un contrato o convenio colectivo puede mejorar el recargo.</p>

<p>El orden correcto es identificar el régimen de descanso, determinar si el tiempo fue ordinario o extraordinario y luego aplicar el recargo legal o contractual. Marcar una casilla “festivo = doble” sin esos pasos puede sobrepagar o subpagar.</p>

<h2>Compensación por días adicionales de feriado</h2>
<p>La Ley 21.561 permite pactar por escrito que las horas extra se compensen con días de feriado adicionales. La DT resume estas condiciones:</p>

<ul>
<li>Hasta cinco días hábiles adicionales por cada anualidad del contrato.</li>
<li>Cada hora extraordinaria equivale a una hora y media de feriado.</li>
<li>Los días se usan dentro de los seis meses siguientes al ciclo en que se originaron.</li>
<li>La persona avisa con 48 horas de anticipación.</li>
<li>Se utilizan días completos, no horas sueltas o medios días.</li>
</ul>

<p>Sin pacto de compensación, rige el pago. Tampoco es lo mismo devolver un permiso: ese tiempo no se considera extraordinario solo cuando el trabajador pidió el permiso por escrito y el empleador autorizó compensarlo.</p>

<h2>Pago, cotizaciones e indemnización</h2>
<p>Las horas extra se pagan junto con las remuneraciones ordinarias del período. Son imponibles y tributables, por lo que generan AFP, salud, cesantía e impuesto único hasta los topes aplicables. El líquido adicional será menor que el sobresueldo bruto de los ejemplos.</p>

<p>El artículo 172 excluye expresamente el sobresueldo de la base legal de indemnización por años de servicio. Esa exclusión no lo vuelve no imponible ni permite omitirlo del sueldo mensual. Son preguntas diferentes.</p>

<h2>Cómo auditar una liquidación después de abril de 2026</h2>
<ol class="steps">
<li>Reúne contrato, anexos, pacto de horas extra y distribución semanal.</li>
<li>Obtén el registro de asistencia completo, no una captura aislada.</li>
<li>Cierra cada semana y separa permisos, atrasos, licencias y descansos.</li>
<li>Identifica el sueldo que cumple la definición legal; no uses todo el bruto.</li>
<li>Aplica el factor de la jornada vigente o pactada.</li>
<li>Compara horas, valor unitario, recargo y mes de pago con la liquidación.</li>
<li>Comprueba que el sobresueldo figure en la base imponible.</li>
<li>Solicita por escrito la corrección y conserva la respuesta.</li>
</ol>

<h2>Fuentes y fecha de comprobación</h2>
<p>Contenido verificado al <strong>13 de julio de 2026</strong>. Las consultas en foros se utilizaron para identificar problemas de marcación, mensajes fuera de horario y recargos festivos; la regla legal proviene de las siguientes fuentes:</p>
<ul>
<li><a href="https://www.bcn.cl/leychile/navegar?idNorma=207436" target="_blank" rel="noopener">BCN LeyChile — Código del Trabajo</a>, artículos 30 a 33 y 172.</li>
<li><a href="https://www.bcn.cl/leychile/navegar?idNorma=1191554" target="_blank" rel="noopener">BCN LeyChile — Ley 21.561</a>, reducción gradual y compensación por feriado.</li>
<li><a href="https://www.dt.gob.cl/portal/1628/w3-article-125909.html" target="_blank" rel="noopener">Dirección del Trabajo — gradualidad 44, 42 y 40 horas</a>.</li>
<li><a href="https://www.dt.gob.cl/portal/1628/w3-article-95182.html" target="_blank" rel="noopener">Dirección del Trabajo — cálculo para sueldo mensual</a>.</li>
<li><a href="https://www.dt.gob.cl/portal/1628/w3-article-60191.html" target="_blank" rel="noopener">Dirección del Trabajo — cálculo para sueldo semanal</a>.</li>
<li><a href="https://www.dt.gob.cl/portal/1628/w3-article-60176.html" target="_blank" rel="noopener">Dirección del Trabajo — determinación semanal y cambio de mes</a>.</li>
<li><a href="https://www.dt.gob.cl/legislacion/1624/w3-article-125738.html" target="_blank" rel="noopener">Dirección del Trabajo — días adicionales de feriado</a>.</li>
</ul>

<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">ℹ️</span><div class="callout__body"><strong>Alcance</strong><p>Los ejemplos usan sueldo mensual fijo, jornada de 42 horas y recargo mínimo de 50%. Una jornada especial, contrato colectivo, remuneración mixta o exclusión válida del artículo 22 cambia el análisis. En caso de discrepancia, prevalecen el registro, el contrato y el criterio de la DT.</p></div></aside>`,
  },
  {
    slug: 'sueldo-minimo-2026-calcular-liquido',
    embedCalculatorId: 'sueldo-liquido',
    title: `Sueldo mínimo Chile 2026: ${formatCLP(INGRESO_MINIMO.mensual)} bruto y ${liquidoSueldoMinimo('provida')}–${liquidoSueldoMinimo('uno')} líquido`,
    description:
      'Desde el 1 de mayo de 2026 el ingreso mínimo mensual es $553.553 bruto ($448.101–$453.581 líquido con Fonasa e indefinido, Ley 21.830). Valor día, valor hora y descuentos.',
    date: '2026-07-11',
    updatedAt: '2026-12-30',
    category: 'laboral',
    readingTime: 14,
    relatedGuia: 'sueldo-liquido-chile',
    seoTitle: `Sueldo mínimo 2026: ${formatCLP(INGRESO_MINIMO.mensual)} bruto = ${liquidoSueldoMinimo('habitat')}`,
    seoDescription: `Sueldo mínimo Chile 2026: ${formatCLP(INGRESO_MINIMO.mensual)} brutos desde mayo (Ley 21.830). Líquido con Fonasa e indefinido: ${liquidoSueldoMinimo('provida')}–${liquidoSueldoMinimo('uno')} según AFP. Valor día y hora.`,
    keywords: [
      'sueldo mínimo 2026',
      'ingreso mínimo mensual 2026',
      'sueldo mínimo $553.553',
      'sueldo mínimo líquido Chile',
      'IMM mayo 2026',
      'Ley 21.830 sueldo mínimo',
      'calcular sueldo líquido mínimo',
    ],
    relatedCalculators: [
      'calculadora-sueldo-liquido',
      'calculadora-costo-empleado-pyme',
      'calculadora-finiquito',
      'calculadora-gratificacion-legal',
    ],
    faq: [
      {
        question: '¿Cuánto es el sueldo mínimo en Chile en 2026?',
        answer: `Desde el 1 de mayo de 2026 es ${formatCLP(INGRESO_MINIMO.mensual)} para trabajadores mayores de 18 y hasta 65 años. Es $412.938 para menores de 18 y mayores de 65. Los $356.815 corresponden a fines no remuneracionales: no son un tercer sueldo mínimo para otro grupo de trabajadores.`,
      },
      {
        question: '¿Cuánto líquido me queda con el sueldo mínimo 2026?',
        answer: `Con ${formatCLP(INGRESO_MINIMO.mensual)} imponibles, FONASA 7%, contrato indefinido y sin otros haberes o descuentos, el líquido de referencia va aproximadamente de $448.101 a $453.581 según la comisión AFP vigente. En un contrato a plazo fijo no se descuenta el 0,6% de cesantía al trabajador, por lo que el resultado sube. Gratificación, Isapre, cargas y descuentos personales cambian el depósito.`,
      },
      {
        question: `¿Desde cuándo rige el ${formatCLP(INGRESO_MINIMO.mensual)}?`,
        answer:
          'Rige desde el 1 de mayo de 2026 aunque la Ley 21.830 se publicó el 22 de junio. La Dirección del Trabajo ordenó reliquidar las remuneraciones ya pagadas desde mayo cuando el sueldo base quedó bajo el nuevo mínimo, y regularizar también cotizaciones y gratificación que se vean afectadas.',
      },
      {
        question: '¿Cuándo sube el sueldo mínimo?',
        answer:
          'El 1 de enero de 2027. La Ley 21.830 ordena reajustar los $553.553 según la variación acumulada del IPC entre el 1 de mayo y el 31 de diciembre de 2026, informada por el INE. Después, a más tardar en junio de 2027, el Gobierno debe enviar un proyecto de ley con un nuevo reajuste para que rija desde el 1 de julio de 2027.',
      },
      {
        question: '¿Cuánto será el sueldo mínimo en 2027?',
        answer:
          'Todavía no se sabe. Será $553.553 multiplicado por (1 + la variación acumulada del IPC de mayo a diciembre de 2026). El monto oficial lo fijará un decreto de Hacienda y del Ministerio del Trabajo a más tardar el 15 de enero de 2027, cuando ya se conozca el IPC de diciembre.',
      },
      {
        question:
          '¿El reajuste de enero cambia también el mínimo para menores de 18 y mayores de 65?',
        answer:
          'Sí. Según el artículo 6 de la Ley 21.830, el mínimo de $412.938 para menores de 18 y mayores de 65 años y el de $356.815 para fines no remuneracionales suben en la misma proporción. También suben los límites de los tramos de la asignación familiar, pero no los montos por carga.',
      },
      {
        question: '¿El sueldo mínimo es lo mismo que el sueldo líquido?',
        answer:
          'No. El ingreso mínimo es un piso de remuneración bruta (con las reglas del Código del Trabajo). El líquido es lo que recibes tras descuentos legales (AFP, salud, cesantía trabajador, IUSC si aplica) y otros pactados.',
      },
      {
        question: '¿Afecta gratificación, finiquito o asignación familiar?',
        answer:
          'Sí, de forma indirecta: varios topes y bases se anclan al IMM (por ejemplo el tope de gratificación del 4,75 IMM y tramos de asignación familiar reajustados por la misma ley). Al cambiar el IMM, conviene revisar calculadoras de gratificación, finiquito y asignación familiar.',
      },
      {
        question: '¿Se puede pagar un mínimo proporcional si trabajo menos de 42 horas?',
        answer: `Solo si la jornada pactada es parcial, es decir, de 30 horas semanales o menos. La DT indica multiplicar ${formatCLP(INGRESO_MINIMO.mensual)} por las horas semanales y dividir por 42. Si la jornada supera 30 horas, aunque sea menor que 42, corresponde el ingreso mínimo mensual completo.`,
      },
      {
        question: '¿La gratificación mensual puede completar el sueldo mínimo?',
        answer:
          'Como regla general, no. La Dirección del Trabajo señala que la gratificación legal o convencional pagada mensualmente no puede usarse para enterar el sueldo base mínimo. Hay una excepción acotada para contratos de 30 días o menos y ciertas prórrogas que no exceden 60 días.',
      },
    ],
    content: `<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">📅</span><div class="callout__body"><strong>¿Buscas el sueldo mínimo 2027?</strong><p>Este artículo conserva el cálculo histórico de mayo–diciembre de 2026 ($553.553). Revisa el <a href="/blog/sueldo-minimo-2027-reajuste-simular-liquido">reajuste del sueldo mínimo 2027 y cómo simular el líquido</a>.</p></div></aside>
${SUELDO_MINIMO_RESPUESTA_DIRECTA}

<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">ℹ️</span><div class="callout__body"><strong>Valor vigente con efecto retroactivo</strong><p>El ingreso mínimo mensual es <strong>${formatCLP(INGRESO_MINIMO.mensual)}</strong> desde el <strong>1 de mayo de 2026</strong> para trabajadores mayores de 18 y hasta 65 años, aunque la Ley 21.830 fue publicada el 22 de junio. Si mayo o junio se pagaron con el mínimo anterior, corresponde reliquidar las diferencias y regularizar las cotizaciones asociadas.</p></div></aside>

<p>El sueldo mínimo no es el monto que necesariamente llega a la cuenta bancaria. Es un piso legal para el sueldo o la remuneración aplicable, antes de cotizaciones y descuentos. También puede ser solo una parte del total si la persona recibe gratificación, bonos, horas extra o asignaciones. Por eso dos trabajadores con el mismo sueldo base de $553.553 pueden tener líquidos distintos sin que uno de los cálculos sea automáticamente ilegal.</p>

<p>La revisión de preguntas en comunidades laborales muestra tres confusiones recurrentes: llamar “sueldo líquido mínimo” a los $553.553, usar la gratificación para rellenar un sueldo base inferior y prorratear el mínimo en cualquier jornada menor a 42 horas. Las tres requieren mirar la norma, no una regla de tres genérica.</p>

<h2>¿Cuánto es el sueldo mínimo en Chile hoy?</h2>
<table>
<thead><tr><th>Situación</th><th>Ingreso mínimo mensual</th><th>Qué significa</th></tr></thead>
<tbody>
<tr><td>Trabajadores <strong>mayores de 18 y hasta 65 años</strong></td><td><strong>$553.553</strong></td><td>Piso general de sueldo o remuneración según jornada y reglas del Código del Trabajo</td></tr>
<tr><td>Trabajadores <strong>menores de 18</strong> y <strong>mayores de 65 años</strong></td><td><strong>$412.938</strong></td><td>Piso especial por edad</td></tr>
<tr><td><strong>Fines no remuneracionales</strong></td><td><strong>$356.815</strong></td><td>Unidad de referencia legal; no es el sueldo de una tercera categoría de trabajadores</td></tr>
</tbody>
</table>

<h2>Valor día y valor hora del sueldo mínimo 2026</h2>
<table>
<thead><tr><th>Referencia</th><th>Monto bruto 2026</th><th>Base de cálculo</th></tr></thead>
<tbody>
<tr><td><strong>Sueldo mínimo mensual</strong></td><td><strong>${formatCLP(INGRESO_MINIMO.mensual)}</strong></td><td>Ley ${INGRESO_MINIMO.ley} (18 a 65 años, jornada completa de ${JORNADA_LEGAL.actual} h)</td></tr>
<tr><td><strong>Valor día (base 30 días)</strong></td><td><strong>${formatCLP(Math.round(INGRESO_MINIMO.mensual / 30))}</strong></td><td>${formatCLP(INGRESO_MINIMO.mensual)} ÷ 30 días calendario (referencia mensual DT)</td></tr>
<tr><td><strong>Jornal referencial (20 días hábiles)</strong></td><td><strong>${formatCLP(INGRESO_MINIMO.jornal)}</strong></td><td>${formatCLP(INGRESO_MINIMO.mensual)} ÷ 20 jornadas laborales</td></tr>
<tr><td><strong>Valor hora ordinaria (${JORNADA_LEGAL.actual} h)</strong></td><td><strong>${formatCLP(Math.round(INGRESO_MINIMO.hora))}</strong></td><td>Fórmula DT: ÷ 30 × 28 ÷ ${JORNADA_LEGAL.actual * 4} ($${INGRESO_MINIMO.hora.toLocaleString('es-CL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} exactos)</td></tr>
<tr><td><strong>Valor hora extra (+50%)</strong></td><td><strong>${formatCLP(Math.round(INGRESO_MINIMO.hora * 1.5))}</strong></td><td>Hora ordinaria × 1,5 (recargo mínimo legal art. 32 CdT)</td></tr>
</tbody>
</table>
<p>Para simular tu liquidación con tu AFP, Fonasa o Isapre, contrato indefinido o plazo fijo y bonos, usa la <a href="/calculadoras/calculadora-sueldo-liquido">calculadora de sueldo líquido</a>.</p>

<p>La redacción exacta importa. La ley dice <strong>mayores de 18 años</strong>, no “desde los 18” sin matiz, y <strong>hasta 65 años</strong>. Si el caso está justo en el cumpleaños 18 o 65 y afecta una liquidación, conviene confirmar la aplicación con la Dirección del Trabajo en lugar de inferirla desde una tabla abreviada.</p>

<p>Los $553.553 rigen hasta el 31 de diciembre de 2026. Desde el 1 de enero de 2027 se reajustan según el IPC; el monto exacto todavía no se conoce. Te explicamos cómo se calcula en <a href="#sueldo-minimo-2027">Sueldo mínimo 2027: cómo se reajusta el 1 de enero</a>.</p>

<h2>Por qué la ley de junio se aplica desde mayo</h2>
<p>La Ley 21.830 fue publicada en el Diario Oficial el 22 de junio de 2026, pero fijó expresamente el inicio de los nuevos montos en el 1 de mayo. El Dictamen 307/28 de la Dirección del Trabajo reconoce ese efecto retroactivo y explica qué debe ocurrir cuando mayo ya estaba pagado.</p>

<ol class="steps">
<li>El empleador identifica a quienes fueron remunerados con base en el mínimo anterior o cuyo sueldo base quedó bajo $553.553.</li>
<li>Calcula la diferencia por mayo y, si corresponde, junio.</li>
<li>Emite una reliquidación comprensible, no un bono sin explicación.</li>
<li>Regulariza declaración y pago de cotizaciones de seguridad social sobre esas diferencias.</li>
<li>Revisa el efecto en anticipos o liquidación de gratificación del artículo 50.</li>
</ol>

<p>El ajuste no se resuelve pagando solo la diferencia líquida. El mayor sueldo base es remuneración imponible y modifica AFP, salud, cesantía y aportes patronales. Si el empleador depositó una diferencia sin corregir las cotizaciones, la regularización quedó incompleta.</p>

<h2 id="sueldo-minimo-2027">Sueldo mínimo 2027: cómo se reajusta el 1 de enero</h2>
<p>El sueldo mínimo de <strong>$553.553</strong> para trabajadores mayores de 18 y hasta 65 años <strong>se reajusta el 1 de enero de 2027</strong> según la <strong>variación acumulada del Índice de Precios al Consumidor (IPC) entre el 1 de mayo y el 31 de diciembre de 2026</strong>, que determina e informa el INE (<a href="https://www.diariooficial.interior.gob.cl/publicaciones/2026/06/22/44481-B/01/2829298.pdf" target="_blank" rel="noopener">Ley 21.830, art. 1</a>). El monto exacto todavía no se conoce: depende de la inflación de los meses que faltan, y lo fijará un decreto que debe dictarse <strong>a más tardar el 15 de enero de 2027</strong>.</p>

<h3>Qué dice la Ley 21.830</h3>
<p>La ley que subió el mínimo a $553.553 desde mayo de 2026 dejó fijado también el siguiente reajuste. Su artículo 1 dice: “A contar del 1 de enero de 2027, reajústese el ingreso mínimo mensual para los trabajadores mayores de 18 y de hasta 65 años conforme a la variación acumulada por el Índice de Precios al Consumidor, determinada e informada por el Instituto Nacional de Estadísticas entre el 1 de mayo de 2026 y el 31 de diciembre de 2026” (<a href="https://www.diariooficial.interior.gob.cl/publicaciones/2026/06/22/44481-B/01/2829298.pdf" target="_blank" rel="noopener">Diario Oficial, 22-06-2026</a>; <a href="https://www.bcn.cl/leychile/navegar?idNorma=1225354" target="_blank" rel="noopener">Ley Chile</a>).</p>

<h3>Cómo se calcula</h3>
<p>La regla es simple: el mínimo vigente se multiplica por la inflación acumulada del período.</p>
<p><strong>Sueldo mínimo desde el 01-01-2027 = $553.553 × (1 + variación acumulada del IPC entre mayo y diciembre de 2026, según el INE)</strong></p>
<ul>
<li><strong>Qué es la variación acumulada del IPC:</strong> cuánto subieron en total los precios en ese período, según el IPC que publica el INE cada mes.</li>
<li><strong>Qué período cuenta:</strong> del 1 de mayo al 31 de diciembre de 2026. No cuenta la inflación de enero a abril de 2026.</li>
<li><strong>Quién informa el dato:</strong> el Instituto Nacional de Estadísticas (INE). El último dato que se necesita es el IPC de diciembre de 2026, que el INE publica en enero de 2027.</li>
</ul>
<p>No damos un monto estimado: con una parte del año todavía por medir, cualquier cifra sería una suposición. Cuando el INE publique el IPC de diciembre y se dicte el decreto, actualizaremos esta página con el valor oficial.</p>

<h3>Cuándo se conocerá el monto</h3>
<ol>
<li><strong>Enero de 2027:</strong> el INE publica el IPC de diciembre de 2026, el último dato del período.</li>
<li><strong>A más tardar el 15 de enero de 2027:</strong> un decreto supremo del Ministerio de Hacienda, firmado también por el Ministro del Trabajo y Previsión Social, establece los valores resultantes (<a href="https://www.diariooficial.interior.gob.cl/publicaciones/2026/06/22/44481-B/01/2829298.pdf" target="_blank" rel="noopener">Ley 21.830, art. 6</a>).</li>
<li><strong>Desde el 1 de enero de 2027:</strong> el nuevo monto rige desde esa fecha, según la ley.</li>
</ol>

<h3>Qué otros valores suben en la misma proporción</h3>
<p>Según el artículo 6 de la Ley 21.830, desde el 1 de enero de 2027 suben en la misma proporción que el mínimo general:</p>
<ul>
<li>el <strong>ingreso mínimo para menores de 18 y mayores de 65 años</strong>, hoy <strong>$412.938</strong>;</li>
<li>el <strong>ingreso mínimo para fines no remuneracionales</strong>, hoy <strong>$356.815</strong>;</li>
<li>los <strong>tramos de ingreso de la asignación familiar y maternal</strong>, hoy con límites de <strong>$649.039</strong>, <strong>$947.990</strong> y <strong>$1.478.539</strong>.</li>
</ul>
<p>Los <strong>montos</strong> de la asignación familiar por carga ($22.601, $13.870 y $4.382) y el del Subsidio Familiar (SUF) <strong>no cambian en enero</strong> con esta regla: lo que se mueve son los límites de ingreso que definen en qué tramo queda cada persona. Revisa tu tramo en la <a href="/calculadoras/calculadora-asignacion-familiar">calculadora de asignación familiar</a>.</p>

<h3>¿Y después? El reajuste de julio de 2027</h3>
<p>La misma ley obliga al Presidente de la República a enviar al Congreso, <strong>a más tardar en junio de 2027</strong>, un proyecto de ley con un nuevo reajuste del ingreso mínimo, de la asignación familiar y maternal y del subsidio familiar, para que rija <strong>desde el 1 de julio de 2027</strong> (<a href="https://www.diariooficial.interior.gob.cl/publicaciones/2026/06/22/44481-B/01/2829298.pdf" target="_blank" rel="noopener">Ley 21.830, art. 7</a>). Ese reajuste todavía no está decidido: depende de lo que se apruebe en el Congreso.</p>

<h3>Qué revisar en tu liquidación de enero de 2027</h3>
<ul>
<li><strong>Sueldo base:</strong> si ganas el mínimo con una jornada de más de 30 horas, tu sueldo base no puede quedar bajo el nuevo monto. Calcula cuánto te queda en la <a href="/calculadoras/calculadora-sueldo-liquido">calculadora de sueldo líquido</a>: en el campo “Sueldo Bruto” va el total imponible, y la colación y la movilización van en sus campos.</li>
<li><strong>Jornada parcial:</strong> con 30 horas semanales o menos, el mínimo proporcional se recalcula con el nuevo monto. Usa la <a href="/calculadoras/calculadora-sueldo-part-time">calculadora de sueldo part time</a>.</li>
<li><strong>Gratificación:</strong> el tope de 4,75 ingresos mínimos cambia con el nuevo monto. Revísalo en la <a href="/calculadoras/calculadora-gratificacion-legal">calculadora de gratificación legal</a>.</li>
<li><strong>Finiquito:</strong> si terminas el contrato en enero, los cálculos que usan tu remuneración pueden cambiar. Usa la <a href="/calculadoras/calculadora-finiquito">calculadora de finiquito</a>.</li>
</ul>

<aside class="callout callout--info">
<span class="callout__icon" aria-hidden="true">ℹ️</span>
<div class="callout__body">
<strong>No lo confundas con el subsidio al empleo</strong>
<p>El Subsidio Unificado de Empleo usa su propio “ingreso mínimo del subsidio”, distinto del sueldo mínimo legal: desde el 1 de enero de 2027 es $554.392 (Decreto Exento N.º 406, Diario Oficial del 31-12-2026), reajustado 4,8% desde $529.000. Te lo explicamos en la <a href="/blog/subsidio-unificado-empleo-ley-21808-octubre-2026">guía de la Ley 21.808</a>.</p>
</div>
</aside>

<h2>El mínimo exige revisar el sueldo base, no solo el total</h2>
<p>Para personas afectas a jornada ordinaria, el artículo 42 letra a) del Código del Trabajo define el sueldo base como el estipendio fijo en dinero pagado por períodos iguales. La DT concluye que desde mayo de 2026 no puede ser inferior a $553.553 en la jornada que da derecho al mínimo completo.</p>

<p>No basta que la suma de sueldo base, gratificación y bonos alcance esa cifra. La DT señala que, como regla general, <strong>la gratificación legal o convencional mensual no puede completar un sueldo base inferior al mínimo</strong>. La excepción se limita a contratos de 30 días o menos y a prórrogas que, sumadas al período inicial, no excedan 60 días.</p>

<div class="numeric-example"><div class="numeric-example__title">Ejemplo de estructura incorrecta</div><ul><li>Sueldo base: $450.000</li><li>Gratificación mensual: $120.000</li><li>Total imponible: $570.000</li></ul><span class="total">El total supera $553.553, pero el sueldo base sigue $103.553 bajo el mínimo general</span></div>

<p>Para una persona excluida de limitación de jornada puede no existir la misma obligación de pactar sueldo base, pero la DT mantiene el derecho a una remuneración de al menos el ingreso mínimo y tampoco permite completarla con gratificación mensual. Los casos de comisión, trato o remuneración variable requieren revisar la estructura completa y los ajustes garantizados por el Código.</p>

<h2>Jornada parcial: cuándo se puede pagar proporcional</h2>
<p>Desde abril de 2026 la jornada ordinaria máxima general es de 42 horas semanales. La consulta oficial de la DT distingue dos situaciones:</p>

<ul>
<li><strong>Hasta 30 horas semanales:</strong> es jornada parcial y el mínimo puede calcularse proporcionalmente.</li>
<li><strong>Más de 30 y menos de 42 horas:</strong> es una jornada intermedia. No se permite prorratear el IMM; corresponde el mínimo mensual completo.</li>
</ul>

<p>Con jornadas de 30 horas semanales o menos el mínimo puede pagarse en proporción a la jornada (<a href="https://dt.gob.cl/portal/1628/w3-article-60136.html" target="_blank" rel="noopener">DT</a>). Por ejemplo, 30 horas sobre la jornada de 42 dan $395.395 <strong>brutos</strong> (no líquidos). Con 31 a 41 horas corresponde el mínimo completo.</p>

<p>Para una jornada parcial válida, la fórmula publicada por la DT es:</p>
<p><code>mínimo proporcional = $553.553 × horas semanales pactadas ÷ 42</code></p>

<div class="numeric-example"><div class="numeric-example__title">Ejemplos de jornada parcial</div><ul><li>20 horas: $553.553 × 20 ÷ 42 = $263.596,67</li><li>30 horas: $553.553 × 30 ÷ 42 = $395.395</li><li>31 horas: ya supera el límite parcial; no se prorratea</li></ul><span class="total">20 h: $263.597 · 30 h: $395.395 · 31 h: $553.553</span></div>

<p>Estos valores son sueldo base bruto antes de cotizaciones. Si la jornada cambia durante el mes, hubo ausencias, licencia o ingreso a mitad de período, la liquidación requiere separar la proporcionalidad contractual de los días efectivamente remunerados.</p>

<h2>Cómo calcular el líquido de $553.553</h2>
<p>Para un trabajador dependiente con toda la remuneración imponible, FONASA y contrato indefinido, los descuentos personales habituales son:</p>

<ul>
<li><strong>10% AFP:</strong> $55.355,30.</li>
<li><strong>Comisión AFP:</strong> entre 0,46% y 1,45% según las tasas publicadas por la Superintendencia de Pensiones en julio de 2026.</li>
<li><strong>Salud 7%:</strong> $38.748,71. Un plan Isapre puede producir una diferencia adicional.</li>
<li><strong>Cesantía 0,6%:</strong> $3.321,32 cuando el contrato es indefinido. En plazo fijo esa parte no se descuenta al trabajador.</li>
<li><strong>Impuesto único:</strong> $0 en este escenario. En julio de 2026 el tramo exento llega a una renta líquida imponible de $967.261,50, muy por encima de la base tributaria resultante.</li>
</ul>

<h3>Escenario A: AFP Uno, FONASA y contrato indefinido</h3>
<div class="numeric-example"><div class="numeric-example__title">Comisión AFP 0,46%</div><ul><li>AFP obligatoria 10%: $55.355</li><li>Comisión 0,46%: $2.546</li><li>Salud 7%: $38.749</li><li>Cesantía 0,6%: $3.321</li><li>IUSC: $0</li></ul><span class="total">Líquido referencial: $453.581</span></div>

<h3>Escenario B: AFP ProVida, FONASA y contrato indefinido</h3>
<div class="numeric-example"><div class="numeric-example__title">Comisión AFP 1,45%</div><ul><li>AFP obligatoria 10%: $55.355</li><li>Comisión 1,45%: $8.027</li><li>Salud 7%: $38.749</li><li>Cesantía 0,6%: $3.321</li><li>IUSC: $0</li></ul><span class="total">Líquido referencial: $448.101</span></div>

<p>Así, un rango más realista para este caso simple es <strong>$448.101 a $453.581</strong>, no $553.553 y tampoco un “82% universal”. Si el contrato es a plazo fijo, elimina el 0,6% personal de cesantía: el rango sube aproximadamente a $451.422–$456.903.</p>

<p>Para otro sueldo, usa la <a href="/calculadoras/calculadora-sueldo-liquido">calculadora de sueldo líquido</a>.</p>

<aside class="callout callout--warning"><span class="callout__icon" aria-hidden="true">⚠️</span><div class="callout__body"><strong>El aporte patronal no baja el líquido</strong><p>El SIS vigente hasta julio y la cotización total de 3,5% que rige desde remuneraciones de agosto de 2026 son de cargo del empleador. No deben aparecer como descuento personal. Revisa el detalle en la guía de <a href="/blog/cotizacion-empleador-3-5-agosto-2026-costo-pyme">cotización patronal 3,5%</a>.</p></div></aside>

<h2>Por qué algunas personas reciben más que ese rango</h2>
<p>El ejemplo anterior considera solo sueldo base. En muchas liquidaciones hay otros conceptos:</p>

<ul>
<li><strong>Gratificación:</strong> si el empleador utiliza anticipos mensuales del sistema del artículo 50, puede pagar 25% de las remuneraciones con el tope legal. Es imponible y debe reliquidarse según corresponda.</li>
<li><strong>Horas extra, comisiones y bonos:</strong> aumentan haberes imponibles y sus cotizaciones.</li>
<li><strong>Asignación familiar:</strong> cuando corresponde, se suma como beneficio y no se confunde con sueldo base. La Ley 21.830 actualizó montos y tramos.</li>
<li><strong>Colación y movilización:</strong> pueden ser no imponibles si compensan razonablemente el gasto y no encubren remuneración.</li>
</ul>

<div class="numeric-example"><div class="numeric-example__title">Sueldo base mínimo + anticipo mensual de gratificación 25%</div><ul><li>Sueldo base: $553.553</li><li>Gratificación referencial: $138.388</li><li>Total imponible: $691.941</li><li>FONASA, contrato indefinido, sin IUSC</li></ul><span class="total">Líquido aproximado según AFP: $560.126 a $566.977</span></div>

<p>Ese 25% no es automático para toda empresa ni convierte cada anticipo en cálculo anual definitivo. La obligación, el sistema elegido y el tope de 4,75 IMM pueden revisarse en la <a href="/calculadoras/calculadora-gratificacion-legal">calculadora de gratificación legal</a>.</p>

<h2>Por qué otras personas reciben menos</h2>
<ul>
<li>Plan Isapre por encima de la cotización legal.</li>
<li>Cuotas sindicales, APV, préstamos, anticipos o descuentos autorizados.</li>
<li>Ausencias injustificadas o ingreso/término durante el mes.</li>
<li>Embargos o retenciones judiciales dentro de sus reglas.</li>
<li>La liquidación separa un bono no devengado o una comisión que varió.</li>
</ul>

<p>Un depósito menor no demuestra por sí solo incumplimiento. Contrasta haberes, base imponible, AFP, salud, tipo de contrato, días pagados y cada descuento. Lo que sí es una señal clara es un sueldo base inferior al mínimo completo en una jornada de más de 30 horas, sin una excepción legal identificable.</p>

<h2>Qué cambia en gratificación, finiquito y otros cálculos</h2>
<ul>
<li><strong>Gratificación artículo 50:</strong> 4,75 × $553.553 entrega un tope anual de referencia de $2.629.376,75, redondeado al peso según la liquidación. La DT exige reliquidar las diferencias retroactivas que produzca el nuevo IMM.</li>
<li><strong>Horas extra:</strong> si el sueldo base aumenta, también puede aumentar el valor de la hora ordinaria usada para calcular el sobresueldo. No uses la liquidación anterior sin actualizar la base: el <a href="/calculadoras/calculadora-factor-hora-extra">factor hora extra con jornada de 42 horas</a> lo calcula desde el sueldo nuevo.</li>
<li><strong>Finiquito:</strong> días trabajados, feriado e indemnizaciones que utilicen la remuneración vigente pueden cambiar. El IMM no reemplaza los topes de 90 UF ni las reglas de causal.</li>
<li><strong>Asignación familiar y maternal:</strong> la Ley 21.830 actualizó tramos y montos desde mayo. No uses una tabla 2025: revisa los <a href="/blog/asignacion-familiar-2026-tramos-montos">tramos y montos de la asignación familiar 2026</a>.</li>
<li><strong>Costo empresa:</strong> la diferencia retroactiva genera también aportes patronales; no se limita al dinero entregado al trabajador.</li>
</ul>

<h2>Qué hacer si mayo o junio quedaron bajo el nuevo mínimo</h2>
<ol class="steps">
<li>Descarga contrato, anexos y liquidaciones desde mayo de 2026.</li>
<li>Identifica sueldo base, jornada semanal y tramo de edad; no mires solo el total haberes.</li>
<li>Calcula la diferencia bruta y solicita una reliquidación escrita al empleador.</li>
<li>Comprueba que la diferencia figure en cotizaciones AFP, salud y cesantía.</li>
<li>Si no hay corrección, usa el canal de consultas o denuncia de la Dirección del Trabajo. Conserva correos y comprobantes.</li>
</ol>

<p>Para simular, ingresa el bruto y tu AFP real en la <a href="/calculadoras/calculadora-sueldo-liquido">calculadora de sueldo líquido</a>. Si tu liquidación contiene gratificación, Isapre o descuentos especiales, replica cada dato; no ajustes el resultado hasta que “se parezca” al depósito.</p>

<p>Para comparar el mínimo legal con lo que ofrecen los avisos, CVListo publicó un <a href="${cvlistoInline('que-piden-avisos', 'sueldo')}" target="_blank" rel="noopener noreferrer">análisis de requisitos y rentas en avisos de trabajo en Chile</a>, agrupado por tipo de cargo.</p>
<h2>Fuentes y fecha de comprobación</h2>
<p>Contenido verificado al <strong>13 de noviembre de 2026</strong>. Las preguntas de foros y redes se usaron para detectar dudas sobre líquido, retroactividad y jornada parcial; no para fijar cifras.</p>
<ul>
<li><a href="https://www.diariooficial.interior.gob.cl/publicaciones/2026/06/22/44481-B/01/2829298.pdf" target="_blank" rel="noopener">Ley 21.830 en el Diario Oficial (22-06-2026)</a> y en <a href="https://www.bcn.cl/leychile/navegar?idNorma=1225354" target="_blank" rel="noopener">Ley Chile (BCN)</a>: montos desde mayo, reajuste por IPC desde el 1 de enero de 2027 (arts. 1 y 6) y proyecto de reajuste para julio de 2027 (art. 7).</li>
<li><a href="https://www.dt.gob.cl/legislacion/1624/w3-article-129410.html" target="_blank" rel="noopener">Dirección del Trabajo — Dictamen 307/28</a>, efecto retroactivo, reliquidación, cotizaciones y gratificación.</li>
<li><a href="https://www.dt.gob.cl/portal/1628/w3-article-60136.html" target="_blank" rel="noopener">Dirección del Trabajo — IMM y jornada parcial</a>, límite de 30 horas y fórmula sobre 42.</li>
<li><a href="https://www.dt.gob.cl/portal/1628/w3-article-95844.html" target="_blank" rel="noopener">Dirección del Trabajo — sueldo base y gratificación mensual</a>.</li>
<li><a href="https://www.spensiones.cl/portal/institucional/594/w3-propertyvalue-9897.html" target="_blank" rel="noopener">Superintendencia de Pensiones — comisiones AFP vigentes</a>.</li>
<li><a href="https://www.sii.cl/valores_y_fechas/impuesto_2da_categoria/impuesto2026_art52.htm" target="_blank" rel="noopener">SII — tablas mensuales de Impuesto Único 2026</a>.</li>
</ul>

<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">ℹ️</span><div class="callout__body"><strong>Alcance</strong><p>Los ejemplos redondean al peso y no sustituyen una liquidación oficial. Tu AFP, plan de salud, contrato, jornada, gratificación, días pagados y descuentos cambian el resultado. Ante una diferencia laboral, prevalecen la Ley 21.830, el Código del Trabajo y el pronunciamiento de la DT.</p></div></aside>`,
  },
  {
    slug: 'como-calcular-finiquito-chile',
    title: 'Cómo calcular tu finiquito en Chile 2027 paso a paso',
    description:
      'Guía paso a paso para calcular tu finiquito: indemnización, vacaciones proporcionales y gratificación. Con ejemplos en CLP y bases legales.',
    date: '2026-03-30',
    updatedAt: '2026-12-30',
    category: 'laboral',
    readingTime: 16,
    relatedGuia: 'finiquito-laboral-chile',
    keywords: [
      'finiquito Chile',
      'calcular finiquito',
      'indemnización años servicio',
      'vacaciones proporcionales',
      'Código del Trabajo',
      'art 161',
    ],
    relatedCalculators: [
      'calculadora-finiquito',
      'calculadora-indemnizacion-anos-servicio',
      'calculadora-vacaciones-proporcionales',
    ],
    content: `<p class="article-lead">Un finiquito no se calcula con una sola fórmula. Es una cuenta final cuyo contenido depende de la causal de término, la fecha, las vacaciones, la estructura de remuneraciones y los pagos pendientes. La revisión correcta empieza en la carta de despido o renuncia, no en el total propuesto por el empleador.</p>

<h2>Qué es el finiquito y qué efectos produce</h2>
<p>El finiquito deja constancia del término de la relación laboral, la causal aplicada, los períodos trabajados y las sumas que las partes reconocen. Cuando cumple las formalidades del artículo 177 del Código del Trabajo puede tener poder liberatorio sobre las materias acordadas: lo firmado sin reserva puede cerrar reclamos respecto de conceptos incluidos.</p>
<p>Eso no significa que cualquier documento llamado “finiquito” borre todos los derechos. La eficacia depende de la ratificación, el contenido, el consentimiento y las materias efectivamente comprendidas. El trabajador puede aceptar con reserva de derechos, rechazar la propuesta electrónica o elegir la vía presencial ante ministro de fe.</p>
<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">ℹ️</span><div class="callout__body"><strong>Firmar no es obligatorio dentro de diez días</strong><p>El plazo obliga al empleador a otorgar el finiquito y poner su pago a disposición. La DT ha aclarado que no obliga al trabajador a firmar en ese mismo lapso. Primero revisa el documento y solicita el respaldo del cálculo.</p></div></aside>

<h2>Documentos que necesitas antes de calcular</h2>
<ul><li>Contrato de trabajo y anexos.</li><li>Carta de término, renuncia o acuerdo, con fecha y causal.</li><li>Últimas seis liquidaciones de remuneraciones.</li><li>Registro de vacaciones usadas y pendientes.</li><li>Comprobantes de bonos, comisiones y horas extra.</li><li>Certificados de cotizaciones de AFP, salud y AFC.</li><li>Oferta de finiquito y detalle de descuentos.</li><li>Instrumento colectivo o cláusula de indemnización especial, si existe.</li></ul>
<p>La carta debe indicar la causal legal y los hechos que la sustentan, además de informar el estado de cotizaciones y la modalidad presencial o electrónica. Una explicación genérica como “reestructuración” no reemplaza automáticamente los hechos exigidos para defender la causal.</p>

<h2>Paso 1: identifica la causal</h2>
<p>La causal decide qué indemnizaciones pueden aparecer. No todas las formas de término pagan un mes por año.</p>
<table><thead><tr><th>Causal</th><th>Contenido habitual, además de lo ya devengado</th></tr></thead><tbody><tr><td>Renuncia, art. 159 N.º 2</td><td>Remuneraciones pendientes y feriado compensable; sin años de servicio legales</td></tr><tr><td>Mutuo acuerdo, art. 159 N.º 1</td><td>Lo devengado más la indemnización que se pacte</td></tr><tr><td>Vencimiento de plazo, art. 159 N.º 4</td><td>Lo devengado y feriado; sin años por la sola causal</td></tr><tr><td>Conclusión de obra, art. 159 N.º 5</td><td>Puede aplicar indemnización especial por tiempo servido bajo el artículo 163; no se confunde con el mes por año general</td></tr><tr><td>Necesidades de la empresa, art. 161</td><td>Años de servicio si cumple antigüedad y aviso previo si no hubo 30 días</td></tr><tr><td>Causal disciplinaria, art. 160</td><td>Sin indemnización legal por años si está correctamente aplicada</td></tr></tbody></table>
<p>Un despido impugnado no se transforma por decisión unilateral del trabajador en “sin causa”. Los recargos del artículo 168 requieren acuerdo o sentencia. Si la causal es discutible, calcula el escenario pagado y el escenario reclamado por separado.</p>

<h2>Paso 2: calcula remuneraciones pendientes</h2>
<p>Incluye los días trabajados del último período aún no pagado, horas extra ya devengadas, comisiones cuyo hecho generador se cumplió, bonos contractuales y diferencias de meses anteriores. Para un sueldo mensual fijo, el valor diario suele obtenerse dividiendo por 30, pero no todos los conceptos variables siguen esa división.</p>
<div class="numeric-example"><div class="numeric-example__title">Sueldo mensual de $750.000 y término el día 12</div><ul><li>Valor diario: $750.000 ÷ 30 = $25.000</li><li>Días devengados del mes: 12</li><li>Sueldo pendiente: $300.000</li></ul><span class="total">Antes de cotizaciones e impuesto: $300.000</span></div>
<p>Revisa si el mes anterior fue pagado completo y si existe corte de asistencia distinto. Un anticipo ya recibido se descuenta una sola vez y debe figurar identificado.</p>

<h2>Paso 3: vacaciones pendientes y proporcionales</h2>
<p>El feriado no usado se compensa en dinero al terminar el contrato. Para la parte proporcional, la DT obtiene 1,25 días hábiles por mes y una fracción diaria. Después proyecta esos días desde el día siguiente al término y agrega sábados, domingos y festivos que incidan en el período. Por eso no es correcto multiplicar únicamente “meses × 1,25 × sueldo/30”.</p>
<div class="numeric-example"><div class="numeric-example__title">Ejemplo conceptual con 10 días hábiles proporcionales</div><ul><li>Se proyectan 10 días hábiles desde el día siguiente al término.</li><li>Si en el recorrido caen dos fines de semana, se incorporan cuatro días inhábiles.</li><li>Si además hay un festivo hábil, también se incorpora.</li><li>El período indemnizable podría sumar 15 días corridos.</li></ul><span class="total">La fecha de término cambia el resultado</span></div>
<p>La remuneración íntegra del feriado depende de si la remuneración es fija, variable o mixta. En remuneración variable se usa el promedio legal de los últimos tres meses trabajados. La <a href="/calculadoras/calculadora-vacaciones-proporcionales">calculadora de vacaciones proporcionales</a> desarrolla el método y los casos de feriado progresivo.</p>
<aside class="callout callout--warning"><span class="callout__icon" aria-hidden="true">⚠️</span><div class="callout__body"><strong>La calculadora necesita fecha</strong><p>Una estimación que no pregunta el día de término no puede incorporar fines de semana y festivos reales. Úsala solo como referencia hasta que esa variable esté implementada.</p></div></aside>

<h2>Paso 4: indemnización por años de servicio</h2>
<p>En necesidades de la empresa o desahucio legal, un contrato de un año o más da derecho a treinta días de la última remuneración mensual por cada año y fracción superior a seis meses. El máximo general es once años para contratos iniciados desde el 14 de agosto de 1981. La base mensual tiene tope de 90 UF del último día del mes anterior al pago.</p>
<p>La base del artículo 172 no es solo sueldo más gratificación. Incluye pagos mensuales por la prestación, como colación y movilización permanentes conforme a la doctrina vigente de la DT, y excluye horas extra, asignación familiar y pagos esporádicos o una vez al año. Para remuneraciones variables se promedian los últimos tres meses calendario pertinentes.</p>
<div class="numeric-example"><div class="numeric-example__title">Base computable $900.000 y 5 años 8 meses</div><ul><li>5 años completos</li><li>Fracción superior a 6 meses: suma 1</li><li>Años pagables: 6</li><li>$900.000 × 6 = $5.400.000</li></ul><span class="total">Años de servicio: $5.400.000</span></div>
<p>Consulta la <a href="/calculadoras/calculadora-indemnizacion-anos-servicio">calculadora de indemnización por años</a> para topes, causales y recargos judiciales.</p>

<h2>Paso 5: aviso previo</h2>
<p>Si el empleador aplica el artículo 161 y no entrega aviso escrito con al menos treinta días de anticipación, debe pagar la indemnización sustitutiva del aviso previo, equivalente a una última remuneración mensual bajo el artículo 172 y su tope de 90 UF.</p>
<p>No es un “mes adicional” para toda causal. En renuncia, plazo fijo o artículo 160 no se agrega por la sola falta de un aviso de treinta días. Cada causal tiene plazos distintos para que el empleador comunique el término.</p>

<h2>Gratificación y otros cierres anuales</h2>
<p>La gratificación legal es anual, aunque existan anticipos mensuales. Al terminar el contrato puede corresponder revisar la proporción devengada, los anticipos reajustados y la modalidad usada por el empleador. No añadas automáticamente “25% del último sueldo” al finiquito: el artículo 50 compara remuneraciones del ejercicio y tope proporcional.</p>
<p>Bonos anuales, participación, semana corrida o comisiones postergadas dependen de su cláusula y hecho generador. Si una venta se cerró antes del término pero la comisión se paga al cobrar al cliente, revisa el contrato y conserva la trazabilidad.</p>

<h2>Descuento del Seguro de Cesantía</h2>
<p>Cuando el contrato termina por artículo 161, la Ley N.º 19.728 permite imputar a la indemnización la parte del saldo de la Cuenta Individual de Cesantía formada por cotizaciones del empleador, con la rentabilidad correspondiente, bajo los requisitos legales. No se descuenta el aporte del trabajador.</p>
<p>Si un tribunal declara improcedente la causal, la procedencia de mantener esa imputación ha sido objeto de jurisprudencia judicial. No presentes el descuento como definitivo si estás impugnando el artículo 161: identifica la cifra y resérvala expresamente.</p>

<h2>Cotizaciones impagas y nulidad del despido</h2>
<p>La carta debe acompañar antecedentes que acrediten cotizaciones pagadas hasta el último día del mes anterior cuando corresponda. Si existen deudas previsionales, puede operar la nulidad del despido del artículo 162 y generarse obligación de pagar remuneraciones y prestaciones hasta la convalidación.</p>
<p>No basta que la liquidación muestre el descuento. Descarga certificados directamente de AFP, Fonasa o Isapre y AFC. La sanción no se calcula como una línea fija del finiquito; exige analizar deuda, períodos y convalidación.</p>

<h2>Ejemplo completo simplificado</h2>
<p>Supuestos: término inmediato por necesidades de la empresa, base artículo 172 de $900.000, 5 años y 8 meses, doce días trabajados con sueldo base de $750.000 y compensación de feriado ya determinada en $450.000.</p>
<div class="numeric-example"><div class="numeric-example__title">Cuenta final antes de descuentos y ajustes</div><ul><li>Sueldo pendiente: $300.000</li><li>Feriado compensado: $450.000</li><li>Años de servicio: $5.400.000</li><li>Aviso previo: $900.000</li><li>Subtotal: $7.050.000</li></ul><span class="total">Subtotal referencial: $7.050.000</span></div>
<p>Faltaría revisar gratificación, cotizaciones, impuesto de conceptos tributables, descuento AFC, bonos y un eventual recargo judicial. El ejemplo muestra por qué sumar “sueldo × años” no produce el finiquito completo.</p>

<h2>Plazo de diez días y pago en cuotas</h2>
<p>El empleador debe otorgar el finiquito y poner su pago a disposición dentro de diez días hábiles desde la separación, contados desde el día siguiente. El trabajador puede tomarse más tiempo para revisar y firmar. En el finiquito electrónico, después de aceptar con o sin reserva, el empleador tiene cinco días hábiles para efectuar el pago comprometido por la plataforma.</p>
<p>Las partes pueden acordar cuotas cumpliendo las reglas de reajustes, intereses y ratificación. El empleador no puede imponerlas. Si no paga una cuota, el documento ratificado puede servir para exigir el cumplimiento.</p>

<h2>Firma presencial, electrónica y reserva</h2>
<p>En Mi DT puedes rechazar, aceptar sin reserva o aceptar con reserva de derechos. La vía electrónica es voluntaria: también puedes optar por ministro de fe presencial. Una reserva útil identifica materias concretas, por ejemplo “diferencias en base del artículo 172 por colación y movilización; descuento AFC; feriado progresivo”.</p>
<p>Evita firmar “conforme, nada se adeuda” si discutirás el cálculo. Tampoco supongas que una reserva genérica resuelve cualquier conflicto. Si el monto o causal tiene impacto relevante, pide orientación antes de aceptar.</p>

<h2>Plazos para reclamar</h2>
<p>Los plazos dependen de la acción. Para reclamar judicialmente un despido injustificado, indebido, improcedente o indirecto, el plazo es de 60 días hábiles desde la separación. Un reclamo ante la Inspección del Trabajo lo suspende durante su tramitación, pero nunca permite demandar después de 90 días hábiles desde el despido.</p>
<p>Las acciones de cobro y prescripción de derechos tienen reglas diferentes. Por eso es incorrecto afirmar que toda diferencia del finiquito puede impugnarse simplemente “hasta dos años”. Identifica qué se reclama y no dejes vencer el plazo corto del despido mientras negocias.</p>

<h2>Checklist antes de firmar</h2>
<ol class="steps"><li>Comprueba fechas, empleador y causal.</li><li>Lee los hechos de la carta y conserva el sobre o comprobante.</li><li>Recalcula días trabajados y variables pendientes.</li><li>Proyecta el feriado desde la fecha real de término.</li><li>Revisa base y años indemnizables solo si la causal corresponde.</li><li>Confirma si hubo aviso de treinta días.</li><li>Audita gratificación, bonos y comisiones.</li><li>Identifica cada descuento, incluido AFC.</li><li>Descarga certificados previsionales.</li><li>Define una reserva específica si aceptarás con diferencias.</li><li>Controla los 60 días hábiles si impugnarás el despido.</li><li>Guarda finiquito, comprobante de pago y acta.</li></ol>

<p>Construye una estimación con la <a href="/calculadoras/calculadora-finiquito">calculadora de finiquito</a>, teniendo presente la limitación actual de fecha en vacaciones. Para casos de remuneración variable, continuidad laboral, fuero, cotizaciones impagas o causal discutida, la revisión profesional no es reemplazable por una simulación.</p>

<h2>Fuentes consultadas</h2>
<p>Contenido verificado al 13 de julio de 2026 con el <a href="https://www.bcn.cl/leychile/navegar?idNorma=207436" target="_blank" rel="noopener">Código del Trabajo vigente</a>, las consultas de la DT sobre <a href="https://dt.gob.cl/portal/1628/w3-article-60613.html" target="_blank" rel="noopener">plazo para otorgar el finiquito</a> y <a href="https://dt.gob.cl/portal/1628/w3-article-60543.html" target="_blank" rel="noopener">formalidades de la carta</a>, el trámite oficial para <a href="https://dt.gob.cl/portal/1626/w3-article-117245.html" target="_blank" rel="noopener">ratificar con o sin reserva</a> y el método de la DT para vacaciones e indemnizaciones. Las experiencias compartidas en foros se usaron para identificar dudas sobre reserva, AFC y feriado; no como fuente legal.</p>`,
  },
  {
    slug: 'guia-iva-chile-2026',
    title: 'Guía del IVA 19% en Chile 2027: neto, bruto y F29',
    description:
      'Guía completa sobre el IVA en Chile: qué es, cómo se calcula, quién lo paga, exenciones y cuándo aplica el 19%. Con ejemplos prácticos en CLP.',
    date: '2026-03-30',
    updatedAt: '2026-12-30',
    category: 'impuestos',
    readingTime: 14,
    relatedGuia: 'iva-boleta-honorarios-chile',
    keywords: [
      'IVA Chile',
      'impuesto valor agregado',
      '19% IVA',
      'calcular IVA',
      'precio neto bruto',
      'exenciones IVA',
    ],
    relatedCalculators: [
      'calculadora-iva',
      'calculadora-boleta-honorarios',
      'calculadora-costo-empleado-pyme',
    ],
    content: `<p class="article-lead">Calcular 19% es la parte fácil del IVA. Lo difícil es determinar si la operación está gravada, qué documento corresponde, cuándo nace el débito y si una compra da derecho a crédito fiscal. Esta guía separa esas decisiones para evitar dos errores costosos: cobrar IVA donde existe una exención real o usar como crédito una factura que no cumple los requisitos.</p>

<h2>Qué es el IVA en Chile</h2>
<p>El Impuesto al Valor Agregado está regulado principalmente por el Decreto Ley N.º 825. Es un impuesto al consumo que se aplica, en términos generales, a ventas de bienes y prestaciones de servicios realizadas o utilizadas en Chile, además de importaciones y otros hechos que la ley equipara a una venta o servicio.</p>
<p>La tasa general vigente es <strong>19%</strong>. El vendedor o prestador afecto recarga el impuesto en la operación y lo incorpora a su débito fiscal. Quien compra para desarrollar una actividad afecta puede, bajo condiciones legales, utilizar el IVA soportado como crédito fiscal. El consumidor final no recupera ese impuesto y soporta económicamente el precio completo.</p>
<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">ℹ️</span><div class="callout__body"><strong>No es una retención de honorarios</strong><p>La retención de una boleta de honorarios y el IVA son mecanismos diferentes. Una boleta de honorarios emitida por una persona natural por servicios personales normalmente no agrega 19%; aplica la retención o pago provisional correspondiente. Una boleta o factura de ventas y servicios afecta sí documenta IVA.</p></div></aside>

<h2>Cómo agregar o separar el 19%</h2>
<p>Si conoces el valor neto, el impuesto se calcula multiplicando por 0,19 y el total multiplicando por 1,19. Si solo conoces un precio final que ya incluye IVA, no debes restarle 19%: debes dividirlo por 1,19 para recuperar el neto.</p>
<ul><li><strong>IVA desde un neto:</strong> neto × 0,19.</li><li><strong>Total con IVA:</strong> neto × 1,19.</li><li><strong>Neto desde un total:</strong> total ÷ 1,19.</li><li><strong>IVA incluido:</strong> total − (total ÷ 1,19), equivalente a total × 19 ÷ 119.</li></ul>
<div class="numeric-example"><div class="numeric-example__title">Venta con precio neto de $100.000</div><ul><li>Neto: $100.000</li><li>IVA débito: $100.000 × 19% = $19.000</li><li>Total del documento: $119.000</li></ul><span class="total">El cliente paga $119.000</span></div>
<div class="numeric-example"><div class="numeric-example__title">Precio final de $100.000 con IVA incluido</div><ul><li>Neto: $100.000 ÷ 1,19 = $84.033,61</li><li>IVA incluido: $15.966,39</li><li>Redondeo del documento: según las reglas del sistema de emisión</li></ul><span class="total">No son $19.000 de IVA</span></div>
<p>Esta diferencia aparece a diario en cotizaciones. “$500.000 más IVA” significa $595.000 totales. “$500.000 IVA incluido” significa que el neto es aproximadamente $420.168. La oferta, orden de compra y factura deben expresar la misma convención.</p>

<h2>Débito fiscal, crédito fiscal y monto a pagar</h2>
<p>El débito fiscal reúne el IVA generado en las ventas y servicios afectos del período, con los ajustes que correspondan. El crédito fiscal es el IVA soportado en adquisiciones o servicios que cumplen los requisitos del artículo 23 y se relacionan con operaciones gravadas u otras que dan derecho a crédito.</p>
<div class="numeric-example"><div class="numeric-example__title">Ejemplo mensual simplificado</div><ul><li>Ventas netas: $2.000.000; débito fiscal: $380.000</li><li>Compras utilizables netas: $700.000; crédito fiscal: $133.000</li><li>Diferencia: $380.000 − $133.000 = $247.000</li></ul><span class="total">IVA determinado antes de otros ajustes: $247.000</span></div>
<p>Decir que la empresa “entera todo el IVA cobrado” omite el crédito fiscal. Tampoco todo IVA de compras se descuenta. Se debe contar con documentación tributaria válida, registrar la operación, vincularla al giro y respetar exclusiones. Gastos personales, operaciones ajenas a la actividad, documentos rechazados o adquisiciones destinadas a operaciones exentas pueden impedir o limitar el crédito.</p>
<p>Cuando existen simultáneamente ventas afectas y exentas puede corresponder una proporcionalidad del crédito de utilización común. No es correcto descontar el 100% sin clasificar el destino. En activos, vehículos, combustibles, supermercados y gastos con restricciones especiales, la revisión debe ser más cuidadosa.</p>
<aside class="callout callout--warning"><span class="callout__icon" aria-hidden="true">⚠️</span><div class="callout__body"><strong>Factura recibida no equivale a crédito automático</strong><p>Que el proveedor haya emitido una factura con IVA no resuelve si el comprador puede usarlo. Revisa la realidad de la operación, recepción del documento, relación con el giro, uso afecto o exento y restricciones del DL 825.</p></div></aside>

<h2>Cuándo una venta o servicio está afecto</h2>
<p>La calificación no se hace solo mirando el nombre comercial. Importan el hecho realizado, quién lo presta, dónde se presta o utiliza y si existe una exención expresa. Desde el 1 de enero de 2023, tras la Ley N.º 21.420, la definición de servicio dejó de depender de que la actividad estuviera en determinados números de la Ley sobre Impuesto a la Renta. Como regla general, las prestaciones remuneradas están afectas, salvo una exención aplicable.</p>
<p>Por eso “consultoría”, “desarrollo”, “marketing”, “mantención” o “asesoría” pueden tener tratamientos distintos según si los presta una persona natural con boleta de honorarios, una sociedad que cumple todos los requisitos de sociedad de profesionales o una empresa común. El tipo societario escrito en el nombre no basta.</p>

<h2>Exenciones: qué está verificado y qué no debe generalizarse</h2>
<p>Los artículos 12 y 13 del DL 825 contienen exenciones para operaciones y entidades determinadas. Una lista resumida sirve para orientarse, pero no reemplaza revisar el supuesto completo.</p>
<ul><li><strong>Servicios personales con boleta de honorarios:</strong> los ingresos del artículo 42 N.º 2 de la Ley sobre Impuesto a la Renta mantienen su tratamiento, por lo que una persona natural que presta personalmente el servicio no agrega IVA solo por esa prestación.</li><li><strong>Sociedades de profesionales:</strong> pueden estar exentas si cumplen condiciones sustantivas y de registro: sociedad de personas, objeto exclusivo profesional, socios habilitados que trabajan para ella y profesiones idénticas, afines o complementarias, entre otras. No basta constituir una SpA y llamarla “de profesionales”.</li><li><strong>Salud ambulatoria:</strong> la exención incorporada cubre prestaciones y procedimientos ambulatorios destinados a recuperar la salud, bajo los términos legales. No convierte en exento todo lo vendido por una clínica ni servicios con alojamiento, alimentación o componentes ajenos.</li><li><strong>Educación:</strong> la exención ampara ingresos de establecimientos educacionales por su actividad docente, con el alcance legal. Una capacitación comercial o una plataforma digital no queda exenta automáticamente por llamarse “curso”.</li><li><strong>Transporte de pasajeros y ciertas operaciones financieras o de seguros:</strong> existen exenciones específicas cuya redacción y sujeto deben comprobarse antes de facturar.</li><li><strong>Exportaciones:</strong> tienen reglas documentales y de calificación propias; en ciertos casos permiten recuperar IVA, por lo que no deben tratarse simplemente como una venta interna “sin impuesto”.</li></ul>
<aside class="callout callout--legal"><span class="callout__icon" aria-hidden="true">⚖️</span><div class="callout__body"><strong>Los libros no tienen una exención general de IVA</strong><p>La venta de libros, diarios o revistas no debe incluirse en una lista general de exentos. En Chile, el hecho de que un producto sea cultural o educativo no elimina por sí solo el 19%.</p></div></aside>

<h2>Boleta, factura, documento exento y honorarios</h2>
<table><thead><tr><th>Documento</th><th>Uso típico</th><th>IVA</th></tr></thead><tbody><tr><td>Boleta de ventas y servicios afecta</td><td>Venta a consumidor final</td><td>Incluido en el total</td></tr><tr><td>Factura afecta</td><td>Operación entre contribuyentes o cuando procede factura</td><td>Neto e IVA separados</td></tr><tr><td>Boleta o factura no afecta o exenta</td><td>Operación cubierta por no afectación o exención</td><td>No agrega 19%</td></tr><tr><td>Boleta de honorarios electrónica</td><td>Servicio personal independiente de segunda categoría</td><td>No es IVA; opera retención o PPM</td></tr></tbody></table>
<p>Emitir un documento exento porque el cliente lo pidió no cambia la ley. Tampoco se corrige una operación afecta reemplazando la factura por una boleta de honorarios si la realidad corresponde a una empresa que vende servicios. El documento debe seguir al contribuyente y a la operación.</p>

<h2>Cuándo nace el débito y cómo afectan notas de crédito</h2>
<p>El momento en que se devenga el IVA depende del tipo de operación y de hechos como la emisión del documento, entrega del bien o percepción de la remuneración, según las reglas del artículo 9. No conviene asumir que siempre coincide con el abono bancario. En anticipos, servicios periódicos, importaciones o contratos de largo plazo se debe revisar el caso.</p>
<p>Una nota de crédito puede disminuir una venta por anulación, devolución, descuento u otra corrección admitida; una nota de débito puede aumentarla. No deben utilizarse para borrar una operación real ni alterar artificialmente un período. La referencia al documento original, el motivo y el registro contable deben ser coherentes.</p>

<h2>Formulario 29: plazo y revisión mensual</h2>
<p>El IVA se declara en el Formulario 29 por período tributario mensual. No existe un único “día 12” válido para todas las situaciones: el vencimiento cambia según si la declaración se presenta por internet, si existe pago, el medio utilizado y las extensiones vigentes. El SII publica un calendario tributario y contempla plazos diferentes, incluido un plazo posterior para determinadas declaraciones sin movimiento.</p>
<ol class="steps"><li>Concilia ventas, notas de crédito y débito con el Registro de Compras y Ventas.</li><li>Separa operaciones afectas, exentas, no afectas y exportaciones.</li><li>Revisa documentos recibidos y reclamos o aceptaciones pendientes.</li><li>Clasifica créditos utilizables, restringidos y de uso común.</li><li>Compara la propuesta del SII con tus documentos y contabilidad; no la aceptes sin revisar.</li><li>Incluye remanentes, ajustes y otros impuestos del F29 cuando correspondan.</li><li>Verifica el vencimiento exacto del mes en el calendario oficial antes de pagar.</li><li>Guarda respaldo de declaración, pago y conciliación.</li></ol>
<p>Aun sin ventas puede existir obligación de declarar. Omitir períodos genera observaciones y puede impedir trámites posteriores. Si descubriste un error después de enviar, la solución puede ser rectificar; no dupliques el ajuste en el mes siguiente sin determinar el procedimiento correcto.</p>

<h2>Errores que provocan diferencias con el SII</h2>
<ul><li>Restar 19% al precio final en vez de dividir por 1,19.</li><li>Confundir retención de honorarios con IVA.</li><li>Usar facturas personales o ajenas al giro como crédito.</li><li>Suponer que toda capacitación, salud o asesoría profesional es exenta.</li><li>Emitir documento exento sin acreditar el requisito legal.</li><li>No considerar una nota de crédito o registrarla en un período incorrecto.</li><li>Tratar la propuesta automática del F29 como una determinación infalible.</li><li>Aplicar el mismo vencimiento a todos los contribuyentes.</li></ul>

<h2>Cómo cotizar sin perder el margen</h2>
<p>Antes de enviar una cotización, indica expresamente “valor neto más IVA”, “IVA incluido” o “operación exenta”, según corresponda. Si tu precio objetivo disponible es $1.000.000 y la operación está afecta, cobrar $1.000.000 IVA incluido deja un neto aproximado de $840.336. La diferencia no es utilidad: corresponde al impuesto incorporado.</p>
<p>Calcula neto, IVA y total con la <a href="/calculadoras/calculadora-iva">calculadora de IVA</a>. Para distinguir IVA de la retención de independientes revisa la <a href="/guias/iva-boleta-honorarios-chile">guía de IVA y boleta de honorarios</a>.</p>

<h2>Fuentes consultadas</h2>
<p>Contenido verificado al 13 de julio de 2026 con el <a href="https://www.bcn.cl/leychile/Navegar?idNorma=1210921" target="_blank" rel="noopener">texto vigente del DL 825 en Ley Chile</a>, la <a href="https://www.sii.cl/normativa_legislacion/circulares/2022/circu50.pdf" target="_blank" rel="noopener">Circular N.º 50 de 2022 del SII</a>, el especial oficial sobre <a href="https://www.sii.cl/destacados/iva_prestacion_servicios/" target="_blank" rel="noopener">IVA en la prestación de servicios</a> y las instrucciones del SII para <a href="https://www.sii.cl/siieduca/aprende-con-nosotros/docs/Declarar_Iva.pdf" target="_blank" rel="noopener">declarar IVA mediante F29</a>. Las dudas observadas en comunidades se usaron para priorizar ejemplos sobre precios con IVA y facturas rechazadas; no se utilizaron como fundamento tributario.</p>`,
  },
  {
    slug: 'todo-sobre-uf-chile',
    embedCalculatorId: 'uf-clp',
    title: 'Todo sobre la UF en Chile: qué es y cómo se usa',
    description:
      'Guía completa sobre la Unidad de Fomento (UF) en Chile: qué es, cómo se actualiza, para qué se usa y cómo convertirla a pesos.',
    date: '2026-03-30',
    updatedAt: '2026-07-13',
    category: 'educacion-financiera',
    readingTime: 13,
    relatedGuia: 'uf-utm-indicadores-chile',
    keywords: [
      'UF Chile',
      'Unidad de Fomento',
      'valor UF',
      'convertir UF CLP',
      'UF inflación',
      'reajuste UF diario',
    ],
    relatedCalculators: [
      'calculadora-uf-clp',
      'calculadora-reajuste-arriendo',
      'calculadora-credito-hipotecario',
    ],
    content: `<aside class="callout callout--tip"><span class="callout__icon" aria-hidden="true">🧮</span><div class="callout__body"><strong>¿Necesitas convertir UF a pesos ahora?</strong><p>Usa la <a href="/calculadoras/calculadora-uf-clp">calculadora de UF a pesos chilenos</a> con el valor oficial del día publicado por el Banco Central de Chile.</p></div></aside>

<p class="article-lead">La Unidad de Fomento no es una moneda, una tasa de interés ni un cobro adicional: es una unidad de cuenta expresada en pesos que cambia con la inflación. Entender esa diferencia permite revisar correctamente un dividendo, un arriendo o una póliza y evita comparar montos de fechas distintas como si valieran lo mismo. Para convertir un monto al instante con el valor oficial de hoy, abre la <a href="/calculadoras/calculadora-uf-clp">calculadora de UF a pesos chilenos</a>.</p>

<h2>Qué es la UF y por qué existe</h2>
<p>La <strong>Unidad de Fomento (UF)</strong> permite expresar una obligación en un valor que se reajusta con el Índice de Precios al Consumidor (IPC). El contrato conserva una cantidad fija de UF, mientras el equivalente en pesos cambia. Si una deuda es de 100 UF, seguirá siendo de 100 UF; lo que varía es cuántos pesos se necesitan para pagarla en una fecha determinada.</p>
<p>Su origen está en el <a href="https://www.bcn.cl/leychile/Navegar?idNorma=99246&idParte=9096971" target="_blank" rel="noopener">Decreto Supremo N.º 40 de 1967</a>. La norma introdujo las “unidades de fomento” para operaciones reajustables de instituciones financieras. El mecanismo fue modificado con el tiempo: hoy el Banco Central determina valores diarios usando la variación mensual del IPC informada por el Instituto Nacional de Estadísticas (INE).</p>
<ul class="data-grid"><li><span class="data-grid__label">UF al 13 de julio de 2026</span><span class="data-grid__value">$40.844,79</span></li><li><span class="data-grid__label">IPC junio 2026</span><span class="data-grid__value">0,0% mensual</span></li><li><span class="data-grid__label">Período de reajuste</span><span class="data-grid__value">Día 10 al día 9</span></li><li><span class="data-grid__label">Fuentes oficiales</span><span class="data-grid__value">BCCh, INE y SII</span></li></ul>
<p>El valor de $40.844,79 corresponde al 13 de julio de 2026 y se puede comprobar en la <a href="https://www.sii.cl/valores_y_fechas/uf/uf2026.htm" target="_blank" rel="noopener">tabla anual de UF del SII</a>. No debe copiarse ese valor para una operación de otra fecha. En una escritura, liquidación o contrato importa la fecha de conversión que las partes hayan definido.</p>

<h2>Cómo se calcula la UF, paso a paso</h2>
<p>El INE mide mensualmente el cambio de precios de una canasta representativa del consumo de los hogares urbanos. La canasta vigente tiene base anual 2023=100 y contiene bienes y servicios con distintas ponderaciones. El IPC no representa exactamente el gasto personal de cada hogar; es un indicador agregado y oficial.</p>
<p>Una vez publicado el IPC de un mes, el Banco Central distribuye esa variación mediante una tasa geométrica diaria. El ajuste se aplica <strong>desde el día 10 del mes siguiente hasta el día 9 del subsiguiente</strong>, ambos incluidos. Al terminar ese período, la variación acumulada de la UF coincide con el IPC mensual que sirvió de referencia.</p>
<ol class="steps">
<li>El INE observa precios y publica el IPC del mes terminado.</li>
<li>El Banco Central toma esa variación mensual, no el IPC acumulado del año.</li>
<li>La variación se distribuye entre todos los días calendario del período.</li>
<li>Se publican anticipadamente los valores diarios para convertir UF a pesos.</li>
</ol>
<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">ℹ️</span><div class="callout__body"><strong>La UF también tiene valor en sábados, domingos y festivos</strong><p>No se limita a días bancarios. La tabla oficial contiene un valor para cada día calendario. Puede repetirse cuando el IPC usado fue 0,0%, pero no porque sea fin de semana. En julio de 2026, por ejemplo, la UF quedó en $40.844,79 desde el día 9 debido al IPC de junio de 0,0%.</p></div></aside>
<p>El <a href="https://www.bcentral.cl/es/web/banco-central/preguntas-frecuentes" target="_blank" rel="noopener">Banco Central explica</a> tres escenarios: con IPC positivo la UF aumenta gradualmente; con IPC de 0,0% se mantiene; y con IPC negativo disminuye. Por eso es incorrecto afirmar que la UF siempre sube. En períodos deflacionarios puede bajar, aunque históricamente los aumentos sean más frecuentes.</p>

<h2>Qué ocurrió en junio y julio de 2026</h2>
<p>El <a href="https://www.ine.gob.cl/sala-de-prensa/prensa/general/noticia/2026/07/08/%C3%ADndice-de-precios-al-consumidor-%28ipc%29-de-junio-present%C3%B3-una-variaci%C3%B3n-mensual-de-0-0" target="_blank" rel="noopener">boletín del INE publicado el 8 de julio</a> informó que el IPC de junio fue 0,0% mensual, acumuló 2,8% durante 2026 y 4,3% en doce meses. Son tres mediciones distintas: la UF usa la variación <em>mensual</em> para el período diario siguiente; no suma de una vez la inflación anual.</p>
<p>Entre el 10 de junio y el 9 de julio la UF reflejó el IPC de mayo y avanzó desde $40.766,11 hasta $40.844,79. Desde el 10 de julio y hasta el 9 de agosto se mantiene en $40.844,79 porque la variación de junio fue cero. Este caso real muestra por qué conviene consultar la tabla y no estimar el valor a partir de un titular sobre inflación anual.</p>

<h2>Cómo convertir UF a pesos y pesos a UF</h2>
<p>La conversión no requiere una fórmula financiera compleja. Para pasar de UF a pesos se multiplica por el valor oficial del día. Para pasar de pesos a UF se divide por ese mismo valor. Mantén al menos dos decimales durante el cálculo y redondea los pesos solo al final, según lo que diga el documento o la institución.</p>
<div class="numeric-example"><div class="numeric-example__title">Conversiones al 13 de julio de 2026</div><ul><li>10 UF × $40.844,79 = <strong>$408.447,90</strong></li><li>50 UF × $40.844,79 = <strong>$2.042.239,50</strong></li><li>$1.000.000 ÷ $40.844,79 = <strong>24,4829 UF</strong></li><li>3.000 UF × $40.844,79 = <strong>$122.534.370</strong></li></ul><span class="total">El resultado cambia si cambia la fecha de conversión</span></div>
<p>Ejemplo práctico: un arriendo pactado en 10 UF no “sube de 10 a 10,1 UF” por inflación. Sigue en 10 UF. Lo que cambia es su pago en pesos. En cambio, un arriendo de $400.000 reajustable cada doce meses por IPC conserva su monto en pesos entre reajustes y aplica la variación acumulada cuando llega la fecha contractual.</p>
<aside class="callout callout--warning"><span class="callout__icon" aria-hidden="true">⚠️</span><div class="callout__body"><strong>Revisa qué día exige el contrato</strong><p>“UF del día de pago”, “UF del primer día del mes” y “UF del vencimiento” pueden producir resultados distintos. Si el documento no es claro, pide que la contraparte informe por escrito el valor y la fecha usados antes de pagar o firmar.</p></div></aside>

<h2>Dónde se usa la UF en Chile</h2>
<ul>
<li><strong>Créditos hipotecarios:</strong> capital y dividendos pueden expresarse en UF. La cuota en pesos cambia por la UF, además de los seguros u otros componentes definidos en el contrato.</li>
<li><strong>Arriendos:</strong> una renta fija en UF se convierte a pesos en cada vencimiento. No debe confundirse con un arriendo en pesos reajustable por IPC.</li>
<li><strong>Seguros:</strong> primas, deducibles y montos asegurados suelen fijarse en UF para conservar su valor real.</li>
<li><strong>Precios inmobiliarios:</strong> viviendas nuevas y usadas se publican frecuentemente en UF, lo que permite comparar valores reales entre fechas, pero obliga a convertir para conocer el desembolso en pesos.</li>
<li><strong>Topes, multas e indemnizaciones:</strong> distintas leyes usan UF. El número y la fecha aplicable dependen de cada norma; no existe un “tope UF” universal.</li>
<li><strong>Contratos de largo plazo:</strong> las partes pueden usar una unidad reajustable cuando necesitan proteger el poder adquisitivo del monto.</li>
</ul>

<h2>UF, IPC y UTM: no son equivalentes</h2>
<table><thead><tr><th>Indicador</th><th>Qué representa</th><th>Frecuencia</th><th>Uso habitual</th></tr></thead><tbody><tr><td>UF</td><td>Unidad de cuenta reajustada con IPC</td><td>Valor diario</td><td>Créditos, arriendos, seguros y topes</td></tr><tr><td>IPC</td><td>Variación de precios de una canasta</td><td>Publicación mensual</td><td>Medir inflación y reajustar contratos</td></tr><tr><td>UTM</td><td>Unidad tributaria mensual</td><td>Valor mensual</td><td>Impuestos, multas y trámites</td></tr></tbody></table>
<p>La UF utiliza el IPC como insumo, pero no es el IPC. La UTM también se reajusta, aunque tiene reglas y fines diferentes. Por eso no corresponde reemplazar una unidad por otra si el contrato o la ley identifica expresamente cuál debe aplicarse.</p>

<h2>Ventajas y costos de pactar en UF</h2>
<p>Para quien presta dinero o arrienda, la UF reduce el riesgo de que la inflación erosione el valor real de lo que recibirá. Para quien paga, hace visible el costo real del compromiso, pero introduce variación mensual en su flujo de caja en pesos. No es automáticamente “mejor” para todas las partes.</p>
<p>La frase “100 UF de hoy tendrán exactamente el mismo poder adquisitivo dentro de diez años” es demasiado absoluta. La UF sigue el IPC promedio y el gasto de una persona puede evolucionar de otra manera. También existen desfases: el IPC de un mes se incorpora durante el período siguiente. La formulación precisa es que la UF está diseñada para <strong>mantener una referencia de valor real ligada al IPC oficial</strong>.</p>
<p>En un crédito hipotecario, además, la UF no reemplaza los intereses. El saldo puede estar expresado en UF y a la vez devengar una tasa de interés. El dividendo en pesos puede cambiar por la conversión de UF, por seguros y por otras condiciones del contrato. Comparar solo la tasa o solo la cuota inicial no basta.</p>

<h2>Errores frecuentes al leer un monto en UF</h2>
<ol class="steps">
<li><strong>Usar el valor de hoy para una fecha pasada.</strong> Una escritura o multa puede exigir el valor vigente al día del acto, vencimiento o pago.</li>
<li><strong>Redondear antes de tiempo.</strong> Redondear cada factor puede generar diferencias relevantes en miles de UF.</li>
<li><strong>Creer que la UF siempre sube.</strong> Baja si el IPC mensual es negativo y se mantiene si es cero.</li>
<li><strong>Sumar IPC mensual de forma simple.</strong> Para un reajuste acumulado se deben comparar índices o componer variaciones; sumarlas puede distorsionar el resultado.</li>
<li><strong>Confundir reajuste con interés.</strong> La indexación conserva valor; el interés remunera el financiamiento. Pueden coexistir.</li>
<li><strong>Tomar una cifra de una noticia sin fecha.</strong> El valor oficial es diario y debe verificarse en una fuente institucional.</li>
</ol>

<h2>Checklist antes de firmar o pagar</h2>
<ul>
<li>Identifica la cantidad exacta de UF y si incluye o excluye IVA, seguros, gastos comunes u otros conceptos.</li>
<li>Confirma la fecha de conversión a pesos y la regla para días de pago atrasados.</li>
<li>Consulta el valor oficial en Banco Central o SII, no solo en un conversor comercial.</li>
<li>Guarda el contrato, la tabla consultada y el comprobante del cálculo.</li>
<li>En un crédito, revisa tasa, CAE, plazo, seguros, comisiones y costo total, no únicamente la UF.</li>
<li>En un arriendo, distingue entre renta en UF y renta en pesos con reajuste por IPC.</li>
</ul>
<p>Para comparar la UF con UTM, IPC y dólar, consulta la <a href="/guias/uf-utm-indicadores-chile">guía de indicadores chilenos</a>. Si ya conoces la fecha y el monto, usa la <a href="/calculadoras/calculadora-uf-clp">calculadora UF a CLP</a>; para una renta, revisa además la <a href="/calculadoras/calculadora-reajuste-arriendo">calculadora de reajuste de arriendo</a>.</p>

<h2>Fuentes y criterio de actualización</h2>
<p>Esta guía fue contrastada el 13 de julio de 2026 con la <a href="https://si3.bcentral.cl/estadisticas/Principal1/Metodologias/EMF/UF_IVP.pdf" target="_blank" rel="noopener">metodología de índices de reajustabilidad del Banco Central</a>, sus <a href="https://www.bcentral.cl/es/web/banco-central/preguntas-frecuentes" target="_blank" rel="noopener">preguntas frecuentes</a>, la <a href="https://www.sii.cl/valores_y_fechas/uf/uf2026.htm" target="_blank" rel="noopener">serie diaria 2026 del SII</a>, la <a href="https://www.ine.gob.cl/estadisticas-por-tema/precios-e-inflacion/indice-de-precios-al-consumidor" target="_blank" rel="noopener">página oficial del IPC</a> y el Decreto 40 conservado por BCN. Los valores diarios cambian; el método y las fuentes oficiales son la referencia para recalcular.</p>`,
  },
  {
    slug: 'boleta-honorarios-completo',
    title: 'Guía completa de boleta de honorarios en Chile 2027',
    description: `Todo sobre la boleta de honorarios: retención ${tasaHonorarios(getRetencionHonorarios(2027))}, cómo emitirla, monto líquido y obligaciones tributarias para independientes.`,
    date: '2026-03-30',
    updatedAt: '2026-11-18',
    category: 'impuestos',
    readingTime: 14,
    relatedGuia: 'iva-boleta-honorarios-chile',
    keywords: [
      'boleta honorarios',
      `retención ${tasaHonorarios(getRetencionHonorarios(2027))}`,
      'honorarios Chile',
      'independientes SII',
      'impuesto profesionales',
      'ley 21.133',
    ],
    relatedCalculators: [
      'calculadora-boleta-honorarios',
      'calculadora-operacion-renta',
      'calculadora-ppm',
    ],
    content: `<p class="article-lead">Desde enero de 2027 la retención de una boleta de honorarios es ${tasaHonorarios(getRetencionHonorarios(2027))} del monto bruto. Ese porcentaje es un pago provisional de impuesto que ayuda a financiar cotizaciones en la Operación Renta; no se divide jurídicamente en “10% de impuesto” y “5,25% previsional”. La liquidación real se hace al año siguiente con todos los ingresos, gastos, retenciones y reglas previsionales.</p>

<h2>Qué es una boleta de honorarios electrónica</h2>
<p>Es el documento tributario utilizado por personas que obtienen rentas de segunda categoría por servicios prestados de manera independiente. Identifica al emisor, receptor, fecha, descripción, monto bruto, retención o pago provisional y monto líquido. Se genera en el sistema del Servicio de Impuestos Internos.</p>
<p>Que exista una boleta no decide por sí solo si hay relación laboral. Si en los hechos existe subordinación y dependencia —horario impuesto, instrucciones, control, continuidad y otras señales—, usar honorarios puede encubrir un contrato de trabajo. La calificación depende de la realidad de la prestación, no solo del documento tributario.</p>
<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">ℹ️</span><div class="callout__body"><strong>Boleta de honorarios y boleta de ventas son documentos distintos</strong><p>La primera corresponde a rentas por servicios independientes de segunda categoría. La boleta de ventas y servicios documenta operaciones afectas o exentas de IVA de un negocio de primera categoría. No deben intercambiarse por conveniencia.</p></div></aside>

<h2>Retención desde enero de 2027: ${tasaHonorarios(getRetencionHonorarios(2027))}</h2>
<p>La Ley N.º 21.133 estableció un aumento gradual. El <a href="https://www.sii.cl/destacados/boletas_honorarios/aumento_gradual.html" target="_blank" rel="noopener">SII informa</a> que desde el 1 de enero de 2027 hasta el 31 de diciembre de 2027 la tasa es ${tasaHonorarios(getRetencionHonorarios(2027))}:</p>
<table><thead><tr><th>Año de emisión</th><th>Retención o PPM</th><th>Cambio anual</th></tr></thead><tbody><tr><td>2025</td><td>${tasaHonorarios(getRetencionHonorarios(2025))}</td><td>+0,75 punto</td></tr><tr><td><strong>2026</strong></td><td><strong>${tasaHonorarios(getRetencionHonorarios(2026))}</strong></td><td>+0,75 punto</td></tr><tr><td>2027</td><td>${tasaHonorarios(getRetencionHonorarios(2027))}</td><td>+0,75 punto</td></tr><tr><td>2028</td><td>${tasaHonorarios(getRetencionHonorarios(2028))}</td><td>+1,00 punto</td></tr></tbody></table>
<div class="numeric-example"><div class="numeric-example__title">Boleta por $500.000 brutos en 2027</div><ul><li>Monto bruto: $500.000</li><li>Retención: $500.000 × ${tasaHonorarios(getRetencionHonorarios(2027))} = $80.000</li><li>Líquido: $500.000 − $80.000 = $420.000</li></ul><span class="total">El receptor paga $420.000 y retiene $80.000</span></div>
<p>La cifra retenida no es el impuesto anual definitivo. Funciona como crédito o pago provisional. En la declaración anual se compara con el impuesto que resulte y con las cotizaciones obligatorias. Puede haber devolución, cero devolución o saldo por pagar.</p>

<h2>El error de separar 10% y 5,25%</h2>
<p>La tasa de ${tasaHonorarios(getRetencionHonorarios(2027))} no contiene dos bolsillos predeterminados en cada boleta. Su aumento se diseñó para que las retenciones alcancen progresivamente a financiar protección social, pero la asignación efectiva ocurre en la Operación Renta según el régimen previsional y la situación de cada persona.</p>
<p>Por eso una boleta de $500.000 no prueba que exactamente $50.000 sean impuesto y $26.250 cotizaciones. El impuesto anual depende del Global Complementario, gastos y otros ingresos. Las cotizaciones dependen de renta imponible anual, topes, afiliación, cobertura y excepciones.</p>

<h2>Quién retiene y quién declara el PPM</h2>
<p>Al emitir, el sistema ofrece dos alternativas:</p>
<ol class="steps"><li><strong>El receptor retiene:</strong> una empresa o entidad obligada descuenta ${tasaHonorarios(getRetencionHonorarios(2027))}, paga el líquido al emisor y entera la retención al Fisco. El emisor no declara ese PPM mensual.</li><li><strong>El emisor paga PPM:</strong> cuando el receptor no retiene, el independiente recibe el bruto y debe declarar y pagar ${tasaHonorarios(getRetencionHonorarios(2027))} mediante Formulario 29.</li></ol>
<p>La <a href="https://www.sii.cl/preguntas_frecuentes/boleta_honorario_electr/001_120_0889.htm" target="_blank" rel="noopener">pregunta frecuente del SII actualizada en enero de 2026</a> describe ambas opciones. No es suficiente asumir que “persona natural nunca retiene” o que “toda empresa siempre retiene” sin revisar el tipo de receptor y la opción correcta del sistema.</p>
<div class="numeric-example"><div class="numeric-example__title">Boleta sin retención del receptor</div><ul><li>Honorario bruto cobrado: $500.000</li><li>El cliente paga: $500.000</li><li>PPM a cargo del emisor: $80.000</li></ul><span class="total">Disponible después de reservar PPM: $420.000</span></div>
<p>Si recibes el bruto, no significa que ganaste más. Reserva el PPM antes de usar el dinero y verifica el vencimiento mensual del F29. Pagar tarde puede generar reajustes, intereses y multas.</p>

<h2>Cuándo emitir la boleta</h2>
<p>La guía de nuevos contribuyentes del SII indica que debe emitirse al momento del pago del servicio y admite hasta 90 días posteriores a ese pago. Para una gestión ordenada y comprobable, conviene emitir cuando se percibe el honorario y no acumular documentos al cierre del año.</p>
<p>La fecha importa porque determina el año tributario, la tasa aplicable y la información que recibirá el SII. Una prestación realizada en diciembre pero pagada y documentada en enero puede tener tratamiento temporal distinto; revisa el criterio de percepción y tus contratos.</p>

<h2>Cómo emitir paso a paso</h2>
<ol class="steps"><li>Realiza inicio de actividades de segunda categoría y registra una actividad económica coherente con el servicio.</li><li>Ingresa a SII.cl con Clave Tributaria o ClaveÚnica.</li><li>Abre Servicios online → Boletas de honorarios electrónicas → Emisor.</li><li>Elige boleta, identifica al receptor y describe concretamente el servicio.</li><li>Indica monto bruto y selecciona quién efectuará la retención o PPM.</li><li>Revisa RUT, fecha, tasa y líquido antes de confirmar.</li><li>Descarga y guarda el documento junto con contrato, orden de compra y comprobante de pago.</li></ol>
<p>Evita descripciones vacías como “servicios varios”. Una descripción útil facilita acreditar qué se hizo, en qué período y para qué cliente. No incluyas datos personales innecesarios o sensibles.</p>

<h2>Cómo calcular desde un líquido acordado</h2>
<p>Si acordaste recibir una suma líquida y el receptor retiene ${tasaHonorarios(getRetencionHonorarios(2027))}, no debes dividir el líquido por 0,16. La parte que recibes representa 84% del bruto:</p>
<ul><li>Bruto = líquido ÷ 0,84.</li><li>Retención = bruto × 0,16.</li></ul>
<div class="numeric-example"><div class="numeric-example__title">Quiero recibir $500.000 líquidos</div><ul><li>Bruto: $500.000 ÷ 0,84 = $595.238,10</li><li>Retención: $595.238,10 × ${tasaHonorarios(getRetencionHonorarios(2027))} = $95.238,10</li><li>Líquido: $500.000</li></ul><span class="total">Boleta bruta, redondeada: $595.238</span></div>
<p>El redondeo del sistema puede producir un peso de diferencia. Si cotizas un proyecto, especifica si el precio ofrecido es bruto o líquido; “$500.000 por el trabajo” es ambiguo.</p>

<h2>Operación Renta: el desfase que debes entender</h2>
<p>Las boletas emitidas durante 2026 se incorporan, por regla general, en la <strong>Operación Renta 2027</strong>. La Operación Renta 2026 que se realizó en abril consideró ingresos y retenciones de 2025. Mezclar año calendario con año tributario lleva a proyectar mal la devolución.</p>
<p>En el Formulario 22 se consolidan honorarios, otros ingresos, retenciones, créditos y gastos. El impuesto resultante se calcula con la escala anual correspondiente. Las retenciones se imputan contra obligaciones tributarias y previsionales conforme al orden legal.</p>

<h2>Gastos presuntos o gastos efectivos</h2>
<p>Una persona natural de segunda categoría puede, cuando cumple los requisitos, rebajar gastos efectivos acreditados o usar la presunción de 30% de los ingresos brutos, con tope de 15 UTA. No se aplican ambos métodos a la misma base como si fueran acumulables.</p>
<p>En el Año Tributario 2026 el SII publicó un tope de 15 UTA equivalente a $12.517.560. Para las rentas obtenidas durante 2026 el valor en pesos se determinará con la UTA que corresponda al cierre del período, por lo que no debe copiarse el tope del AT 2026 a la declaración 2027.</p>
<p>Gastos efectivos exigen respaldo y relación con la generación de renta. Una compra personal no se transforma en gasto aceptado por haberse pagado desde la misma cuenta bancaria.</p>

<h2>Cotizaciones obligatorias para independientes</h2>
<p>La Ley N.º 21.133 vinculó la cotización anual de honorarios con la Operación Renta. La renta imponible anual se calcula, en términos generales, sobre 80% de las rentas brutas por honorarios del año anterior, con topes y reglas particulares. El SII determina montos y Tesorería transfiere a las instituciones previsionales.</p>
<p>La cobertura puede involucrar pensión, salud, Seguro de Invalidez y Sobrevivencia, accidentes del trabajo y enfermedades profesionales, y Seguro SANNA. No corresponde afirmar que la diferencia entre 10% y ${tasaHonorarios(getRetencionHonorarios(2027))} se reparte directamente entre AFP, Fonasa y mutual.</p>
<p>La Subsecretaría de Previsión Social informa para 2026 dos opciones del período transitorio:</p>
<ul><li><strong>Cobertura total:</strong> cotiza sobre 100% de la renta imponible anual para obtener cobertura completa.</li><li><strong>Cobertura parcial:</strong> en 2026 cotiza salud y pensiones sobre 80% de la renta imponible anual, con menor cobertura; ATEP, SANNA y SIS mantienen reglas de cobertura total sobre la base señalada.</li></ul>
<p>La cobertura derivada de la Operación Renta se extiende normalmente desde el 1 de julio hasta el 30 de junio siguiente. La elección afecta licencias médicas, protección maternal y ahorro previsional; no debe decidirse solo para maximizar una devolución.</p>

<h2>Excepciones y situaciones que requieren revisión</h2>
<p>No todas las personas que emiten honorarios terminan con idéntica obligación previsional. Edad, pensión, afiliación, monto anual, cotizaciones simultáneas como dependiente y regímenes especiales pueden modificar el resultado. La plataforma del SII propone el cálculo, pero el contribuyente debe revisar antecedentes.</p>
<p>Si trabajas además con contrato, las remuneraciones dependientes y honorarios pueden combinarse para topes previsionales e impuesto anual. Si el cliente es extranjero, el servicio se presta fuera de Chile o existe retención en otro país, se requiere un análisis tributario específico.</p>

<h2>Anulación y corrección de errores</h2>
<p>Si emitiste con RUT, monto o receptor incorrecto, no reemplaces el PDF manualmente. Usa las opciones de anulación del SII y conserva la trazabilidad. La aceptación del receptor puede ser necesaria según el tipo y momento de la anulación. Si el pago ya ocurrió, coordina la corrección contable y tributaria con la contraparte.</p>
<p>Revisa mensualmente el registro de boletas emitidas y retenciones. Esperar hasta abril dificulta corregir documentos y acreditar pagos.</p>

<h2>Boleta no significa ausencia de derechos laborales</h2>
<p>En foros chilenos es frecuente la pregunta “¿pueden obligarme a boletear si tengo jefe y horario?”. La respuesta no se obtiene calculando retención. Si existe subordinación y dependencia, la Dirección del Trabajo o los tribunales pueden reconocer una relación laboral y sus efectos, aunque las partes hayan llamado “honorarios” al contrato.</p>
<p>Guarda correos, instrucciones, horarios, accesos, comprobantes y continuidad de pagos. Para organismos públicos existen reglas y jurisprudencia propias; busca asesoría antes de asumir que todo honorario genera automáticamente un contrato indefinido.</p>

<h2>Checklist mensual del independiente</h2>
<ul><li>Emitir por el servicio efectivamente pagado y con descripción verificable.</li><li>Confirmar si retiene el receptor o paga PPM el emisor.</li><li>Separar dinero para PPM, impuesto anual y cotizaciones.</li><li>Guardar contratos, boletas, pagos y gastos aceptables.</li><li>Conciliar boletas anuladas y retenciones en el portal SII.</li><li>Proyectar ingresos acumulados y no confundir líquido con utilidad disponible.</li><li>Revisar previsión y cobertura antes de la Operación Renta.</li></ul>

<p>Calcula un bruto o líquido con la <a href="/calculadoras/calculadora-boleta-honorarios">calculadora de boleta de honorarios</a>. Para la relación con IVA, PPM y declaración anual revisa la <a href="/guias/iva-boleta-honorarios-chile">guía tributaria de independientes</a> y la <a href="/calculadoras/calculadora-operacion-renta">calculadora de Operación Renta</a>.</p>

<h2>Fuentes consultadas</h2>
<p>Contenido actualizado al 13 de julio de 2026 con el <a href="https://www.sii.cl/destacados/boletas_honorarios/" target="_blank" rel="noopener">especial de boletas 2026 del SII</a>, sus <a href="https://www.sii.cl/ayudas/nuevos_contribuyentes/boleta-honorarios.html" target="_blank" rel="noopener">instrucciones para nuevos contribuyentes</a>, el Formulario 22 e instrucciones de Renta 2026, y la información de la <a href="https://previsionsocial.gob.cl/ley-honorarios/preguntas-frecuentes/" target="_blank" rel="noopener">Subsecretaría de Previsión Social</a>. Las consultas de comunidades se usaron para identificar dudas sobre bruto/líquido y falsa dependencia, no como fuente normativa.</p>`,
  },
  {
    slug: 'guia-horas-extra-chile',
    title: 'Guía de horas extra en Chile 2027: fórmula DT y topes',
    description:
      'Todo sobre horas extraordinarias en Chile: recargo 50%, tope máximo, cómo calcular el valor hora extra y qué dice el Código del Trabajo.',
    date: '2026-03-30',
    updatedAt: '2026-12-30',
    category: 'laboral',
    readingTime: 15,
    relatedGuia: 'sueldo-liquido-chile',
    keywords: [
      'horas extra Chile',
      'horas extraordinarias',
      'recargo 50%',
      'tope horas extra',
      'Código del Trabajo',
      'art 30 32',
    ],
    relatedCalculators: [
      'calculadora-horas-extra',
      'calculadora-sueldo-liquido',
      'calculadora-costo-empleado-pyme',
    ],
    content: `<p class="article-lead">Desde el 26 de abril de 2026 la jornada ordinaria máxima general es de 42 horas semanales. Ese cambio elevó el valor de la hora extraordinaria para muchos sueldos mensuales, pero no creó un recargo automático de 100% para domingos ni autorizó jornadas ilimitadas. Para revisar un pago hay que separar jornada pactada, horas registradas, base salarial y recargo.</p>

<h2>Qué cuenta como hora extraordinaria</h2>
<p>El artículo 30 del Código del Trabajo define como jornada extraordinaria la que excede del máximo legal o del máximo pactado si este es menor. En 2026 el límite general es de 42 horas semanales; bajará a 40 horas el 26 de abril de 2028. Si el contrato pacta 40 horas en 2026, el análisis no comienza recién en 42: se compara con la jornada ordinaria pactada.</p>
<p>La existencia de una hora extra no depende únicamente de marcar después de la salida programada un día aislado. La Dirección del Trabajo indica que, como regla, debe terminar la semana para sumar el registro y determinar si se excedió la jornada semanal legal o convencional. Dentro de esa misma semana pueden incidir atrasos o inasistencias. Cuando la semana cruza dos meses, las eventuales horas extraordinarias se determinan al terminarla y se pagan en el mes en que concluyó.</p>
<aside class="callout callout--warning"><span class="callout__icon" aria-hidden="true">⚠️</span><div class="callout__body"><strong>No todo tiempo adicional es una hora extra pagable</strong><p>Quedarse voluntariamente sin trabajar, llegar antes por conveniencia o compensar un permiso bajo los requisitos legales no produce el mismo resultado. Sí puede existir hora extraordinaria sin pacto escrito cuando el exceso fue trabajado con conocimiento del empleador.</p></div></aside>

<h2>Requisitos del pacto y límite diario</h2>
<p>Las horas extraordinarias solo pueden pactarse para atender necesidades o situaciones temporales de la empresa. El pacto debe constar por escrito, describir esa necesidad y tener una vigencia transitoria no superior a tres meses. Puede renovarse por acuerdo de las partes si subsiste una situación temporal; no corresponde convertirlo en una cláusula anual genérica que normalice una dotación permanentemente insuficiente.</p>
<p>El artículo 31 permite trabajar hasta <strong>dos horas extraordinarias por día</strong> en faenas que, por su naturaleza, no perjudiquen la salud. No existe una regla general que permita elevar ese máximo a cuatro horas diarias mediante una autorización común de la DT. Los regímenes excepcionales de distribución y determinadas actividades tienen normas propias, pero no deben trasladarse a cualquier contrato.</p>
<p>Aunque falte el documento, el inciso segundo del artículo 32 reconoce como extraordinarias las horas trabajadas en exceso con conocimiento del empleador. Correos, mensajes, turnos, accesos, conexión a sistemas, geolocalización y el registro de asistencia pueden ser evidencia. El punto central es probar trabajo efectivo y conocimiento, no solo presencia.</p>

<h2>El recargo legal es 50%, no 100% automático</h2>
<p>La regla general es pagar cada hora extraordinaria con un recargo mínimo de <strong>50% sobre el sueldo convenido para la jornada ordinaria</strong>. Un contrato o instrumento colectivo puede establecer un porcentaje mayor. Si no existe sueldo convenido, o es inferior al ingreso mínimo mensual aplicable, el ingreso mínimo sirve como base para el recargo conforme al artículo 32.</p>
<p>Trabajar un domingo, festivo o de noche no duplica automáticamente el valor de la hora en todos los empleos. Puede existir descanso compensatorio, recargo sectorial, cláusula contractual o una regla especial para comercio u otra actividad. Para la hora extraordinaria común, el piso del Código sigue siendo 50%. Afirmar 100% sin leer el contrato y el régimen de jornada es incorrecto.</p>
<aside class="callout callout--legal"><span class="callout__icon" aria-hidden="true">⚖️</span><div class="callout__body"><strong>El cálculo usa sueldo, no todo el bruto</strong><p>La base legal del sobresueldo es el sueldo. Bonos, comisiones, gratificación, colación o movilización no se suman automáticamente para obtener el valor hora. El resultado puede ser distinto si el contrato o convenio fijó una base más favorable.</p></div></aside>

<h2>Fórmula oficial para sueldo mensual y jornada de 42 horas</h2>
<p>La consulta oficial de la DT actualizada el 28 de abril de 2026 entrega el procedimiento para una persona con sueldo mensual y 42 horas semanales:</p>
<ol class="steps"><li>Divide el sueldo mensual por 30.</li><li>Multiplica el resultado por 28 para llevarlo a una referencia de cuatro semanas.</li><li>Divide por 168, que corresponde a 42 horas × 4 semanas.</li><li>Multiplica la hora ordinaria por 1,5 para aplicar el recargo mínimo.</li></ol>
<p>El resultado abreviado es <strong>sueldo mensual × 0,0083333</strong>. Ese factor ya incorpora el recargo de 50% y solo corresponde a la jornada semanal de 42 horas. No debe reutilizarse sin ajuste para una jornada de 40, 44 o una jornada parcial.</p>
<div class="numeric-example"><div class="numeric-example__title">Sueldo mensual de $800.000 y jornada de 42 horas</div><ul><li>$800.000 ÷ 30 × 28 ÷ 168 = $4.444,44 por hora ordinaria</li><li>$4.444,44 × 1,5 = $6.666,67 por hora extra</li><li>Atajo: $800.000 × 0,0083333 ≈ $6.666,64</li><li>10 horas: aproximadamente $66.667 brutos</li></ul><span class="total">Valor referencial por hora extra: $6.667</span></div>
<p>El método “sueldo ÷ 30 ÷ 8” entrega $3.333 de hora extra en este ejemplo y es erróneo para la jornada semanal de 42 horas. Mezcla un valor diario calendario con ocho horas sin reconstruir correctamente la remuneración semanal.</p>

<h2>Trabajador con sueldo semanal</h2>
<p>Para una persona remunerada semanalmente y contratada por 42 horas, la DT indica dividir el sueldo semanal por 42 para obtener la hora ordinaria y multiplicar por 1,5. Esa operación da un factor directo de aproximadamente <strong>0,0357143</strong> sobre el sueldo semanal para cada hora extraordinaria.</p>
<div class="numeric-example"><div class="numeric-example__title">Sueldo semanal de $210.000</div><ul><li>Hora ordinaria: $210.000 ÷ 42 = $5.000</li><li>Hora extra: $5.000 × 1,5 = $7.500</li><li>4 horas extra: $30.000</li></ul><span class="total">Sobresueldo semanal bruto: $30.000</span></div>
<aside class="callout callout--warning"><span class="callout__icon" aria-hidden="true">⚠️</span><div class="callout__body"><strong>Inconsistencia detectada en la consulta oficial</strong><p>La página de la DT actualizada el 29 de abril de 2026 publica también el atajo 0,0340909, pero ese factor no reproduce su propio ejemplo de 42 horas: corresponde a 1,5 ÷ 44. El procedimiento explicado y la aritmética para 42 horas entregan 0,0357143. Mientras la DT no corrija la página, conviene usar la división completa y conservar el cálculo.</p></div></aside>
<p>En remuneración diaria, por hora, trato o sistemas mixtos pueden intervenir reglas de sueldo mínimo y semana corrida. No conviene convertir una remuneración variable completa en “sueldo” sin revisar cómo está pactada.</p>

<h2>Jornadas menores, parciales y personas excluidas del límite</h2>
<p>Si la jornada pactada es inferior al máximo, la definición legal considera extraordinario el exceso sobre lo pactado. Sin embargo, el factor matemático depende de la distribución y forma de remuneración. Una jornada parcial tiene reglas específicas y no se resuelve con el factor de 42 horas.</p>
<p>Quienes están válidamente excluidos de la limitación de jornada por el artículo 22 no generan horas extraordinarias del mismo modo, porque no tienen una jornada controlada. Esa exclusión es excepcional: el nombre del cargo, el teletrabajo o una cláusula no bastan si en la práctica existe fiscalización superior inmediata o control de horario. Si hay turnos, marcación o instrucciones temporales rígidas, corresponde revisar la validez de la exclusión.</p>

<h2>Registro de asistencia y prueba</h2>
<p>El empleador debe controlar asistencia y determinar las horas de trabajo mediante un sistema legal. Al cierre de cada semana se suma el tiempo registrado. Una liquidación que paga una cifra redonda sin mostrar horas, valor unitario ni período dificulta comprobar el cálculo.</p>
<ol class="steps"><li>Guarda contrato, anexos y pacto de horas extraordinarias.</li><li>Obtén copias del registro de asistencia de cada semana discutida.</li><li>Marca la jornada pactada y su distribución diaria.</li><li>Identifica permisos, atrasos, licencias, festivos y descansos.</li><li>Suma el tiempo semanal, no solo los minutos positivos de cada día.</li><li>Calcula el valor con el sueldo y factor correspondientes.</li><li>Compara cantidad y monto con la liquidación y cotizaciones.</li><li>Solicita por escrito una corrección si existe diferencia.</li></ol>
<p>Las instrucciones por WhatsApp o correo pueden acreditar conocimiento, pero evita depender de una sola captura sin fecha, remitente y contexto. Descarga respaldos de acceso o turnos antes de perder la cuenta corporativa.</p>

<h2>Pago, imposiciones e impuesto</h2>
<p>Las horas extraordinarias deben liquidarse y pagarse junto con las remuneraciones ordinarias del período. Son remuneración imponible y tributable: aumentan la base para AFP, salud, seguro de cesantía e impuesto único, hasta los topes que correspondan. Por eso el monto líquido adicional será menor que el sobresueldo bruto.</p>
<p>El sobresueldo no integra la base de la indemnización legal por años de servicio porque el artículo 172 excluye expresamente las horas extraordinarias. Eso no significa que dejen de ser imponibles durante la relación laboral ni que puedan omitirse de la liquidación.</p>

<h2>Compensar horas extra con días de feriado</h2>
<p>La Ley N.º 21.561 permite acordar por escrito que las horas extraordinarias se compensen por días adicionales de feriado. Se pueden pactar hasta cinco días hábiles por cada anualidad del contrato y cada hora extra equivale a una hora y media de feriado, manteniendo el recargo.</p>
<p>Los días deben utilizarse dentro de los seis meses siguientes al ciclo en que se originaron. La persona trabajadora avisa con 48 horas de anticipación y la compensación se usa en días completos, no en horas o medios días. Si no se solicitan oportunamente, corresponde el pago en la remuneración del período respectivo según la regla informada por la DT. Si el pacto de horas extra no dice que serán compensadas, rige el pago normal.</p>
<p>Esto es distinto de trabajar para devolver un permiso. Las horas destinadas a compensar un permiso no se consideran extraordinarias solo si el trabajador lo solicitó por escrito y el empleador lo autorizó. Un descuento o compensación impuesta unilateralmente no cumple esa condición.</p>

<h2>Domingos, festivos y comercio</h2>
<p>En actividades exceptuadas del descanso dominical puede corresponder un descanso compensatorio por el domingo o festivo trabajado. Además, ciertos trabajadores del comercio tienen recargos y descansos especiales. La coincidencia de reglas no autoriza multiplicar mecánicamente cada hora por dos: primero se determina la remuneración ordinaria o especial del día, luego si hubo exceso extraordinario y qué convenio aplica.</p>
<p>Si tu contrato indica “50% adicional”, “100% festivo” o una cláusula colectiva mejor, esa condición puede superar el piso legal. Conserva el instrumento: la calculadora general solo estima el mínimo común y no sustituye el pacto más favorable.</p>

<h2>Errores frecuentes al revisar horas extra</h2>
<ul><li>Usar el total bruto en vez del sueldo como base.</li><li>Dividir el sueldo mensual por 30 y por ocho.</li><li>Aplicar el factor de 42 horas a una jornada distinta.</li><li>Suponer recargo de 100% para todo domingo o festivo.</li><li>Contar solo días con exceso sin cerrar la semana.</li><li>Dar por válido un pacto permanente o anual sin necesidad temporal.</li><li>Afirmar que la falta de pacto elimina horas conocidas por el empleador.</li><li>Compensar con tiempo libre sin acuerdo escrito ni equivalencia de 1,5.</li><li>Confundir una cláusula de artículo 22 con ausencia real de control.</li></ul>

<p>Estima el pago con la <a href="/calculadoras/calculadora-horas-extra">calculadora de horas extra</a> y revisa el cambio específico en la <a href="/blog/horas-extra-jornada-42-horas-chile-2026">guía de jornada de 42 horas</a>. Si el registro no coincide con la liquidación, solicita el detalle al empleador y presenta una consulta o denuncia ante la Dirección del Trabajo.</p>

<h2>Fuentes consultadas</h2>
<p>Contenido verificado al 13 de julio de 2026 con el <a href="https://www.bcn.cl/leychile/navegar?idNorma=207436" target="_blank" rel="noopener">Código del Trabajo vigente en Ley Chile</a>, las fórmulas de la Dirección del Trabajo para <a href="https://www.dt.gob.cl/portal/1628/w3-article-95182.html" target="_blank" rel="noopener">sueldo mensual</a> y <a href="https://www.dt.gob.cl/portal/1628/w3-article-60191.html" target="_blank" rel="noopener">sueldo semanal</a>, su criterio sobre <a href="https://www.dt.gob.cl/portal/1628/w3-article-60176.html" target="_blank" rel="noopener">determinación semanal cuando cambia el mes</a> y los dictámenes sobre <a href="https://www.dt.gob.cl/legislacion/1624/w3-article-125738.html" target="_blank" rel="noopener">compensación por días adicionales de feriado</a>. Las consultas de trabajadores en foros se usaron para detectar dudas sobre marcación, festivos y mensajes fuera de horario; no como prueba normativa.</p>`,
  },
  {
    slug: 'reajuste-arriendo-uf-2026',
    embedCalculatorId: 'reajuste-arriendo',
    title: 'Reajuste de arriendo por UF e IPC 2027: guía legal',
    seoTitle: 'Reajuste de Arriendo por UF 2026: cómo calcularlo en Chile',
    seoDescription:
      'Aprende cómo calcular el reajuste de arriendo por UF o IPC en Chile, con ejemplo paso a paso, conversión a pesos y calculadora.',
    description:
      'Todo sobre el reajuste de arriendo: cuánto puede subir, UF vs IPC, qué dice tu contrato y cuándo puedes negociar.',
    date: '2026-03-30',
    updatedAt: '2026-12-30',
    category: 'vivienda',
    readingTime: 13,
    relatedGuia: 'comprar-vivienda-chile',
    keywords: [
      'reajuste arriendo',
      'IPC arriendo',
      'UF arriendo',
      'aumento arriendo Chile',
      'tope arriendo',
      'Ley 18.101',
      'reajuste arriendo UF 2026',
      'cómo calcular reajuste arriendo',
    ],
    relatedCalculators: [
      'calculadora-reajuste-arriendo',
      'calculadora-uf-clp',
      'calculadora-credito-hipotecario',
    ],
    faq: [
      {
        question: '¿Cómo se calcula el reajuste de arriendo por UF?',
        answer:
          'Si tu contrato está pactado en UF, el reajuste es automático y diario: el valor en UF se mantiene fijo y el pago en pesos varía según el valor de la UF de cada mes. Por ejemplo, si pagas 10 UF de arriendo y la UF sube de $40.000 a $40.500, tu arriendo pasa de $400.000 a $405.000 sin que el arrendador tenga que hacer ningún cálculo.',
      },
      {
        question: '¿Cómo se calcula el reajuste de arriendo por IPC?',
        answer:
          'Si tu arriendo está en pesos, el reajuste se calcula con el IPC acumulado del período definido en el contrato (usualmente 12 meses). Por ejemplo: arriendo $400.000 con IPC anual 4,5% → reajuste = $400.000 × 4,5% = $18.000 → nuevo arriendo $418.000. La frecuencia (anual, semestral) debe estar en el contrato.',
      },
      {
        question: '¿Cuánto puede subir el arriendo en Chile?',
        answer:
          'En los contratos urbanos habitacionales ordinarios no existe hoy un porcentaje general máximo de reajuste aplicable a todos los arriendos. Durante la vigencia del contrato manda la cláusula pactada: UF, IPC, frecuencia y fecha. Un monto nuevo que no se desprende del contrato requiere acuerdo de ambas partes; al vencer el plazo, el arrendador puede proponer otras condiciones y el arrendatario puede aceptarlas o rechazarlas.',
      },
      {
        question: '¿Puedo negarme al aumento de arriendo?',
        answer:
          'Puedes objetar por escrito un cobro que no corresponda a la cláusula vigente, pedir el cálculo y seguir pagando la suma no discutida según asesoría aplicable a tu caso. Los conflictos de arrendamiento urbano se conocen normalmente ante juzgados civiles. SERNAC solo resulta pertinente si existe una relación de consumo con un proveedor habitual; no es la vía automática para un arriendo entre dos particulares.',
      },
    ],
    content: `<p class="article-lead">Un reajuste de arriendo válido no se determina por costumbre ni por lo que “siempre cobra” una corredora. Se determina leyendo cuatro datos del contrato: unidad de la renta, índice pactado, período de cálculo y fecha de aplicación. Con eso se puede distinguir un reajuste correcto de una modificación unilateral.</p>

<h2>La regla práctica: primero identifica qué firmaste</h2>
<p>La <a href="https://www.bcn.cl/leychile/Navegar?idNorma=29526&idVersion=2022-02-12" target="_blank" rel="noopener">Ley N.º 18.101</a> regula los arriendos de bienes raíces urbanos y, en lo que no contempla, se aplica el Código Civil. La ley vigente no establece un reajuste automático por IPC para todas las rentas ni un porcentaje máximo general para cada aumento de un arriendo urbano habitacional. La obligación nace de lo pactado por las partes.</p>
<p>Esto exige separar dos situaciones. Durante un contrato vigente, la renta solo cambia conforme a la cláusula acordada o mediante un nuevo acuerdo. Al terminar el plazo, una parte puede proponer renovar con un precio distinto; la otra puede aceptar o rechazar. Que no exista un tope general no autoriza a reemplazar unilateralmente las condiciones de un contrato que aún está vigente.</p>
<aside class="callout callout--legal"><span class="callout__icon" aria-hidden="true">⚖️</span><div class="callout__body"><strong>Alcance de esta guía</strong><p>Se refiere a arriendos urbanos habitacionales ordinarios. Predios rústicos, viviendas sujetas a regímenes especiales, arriendos comerciales y relaciones de consumo con empresas pueden tener reglas o vías diferentes.</p></div></aside>

<h2>Arriendo en UF y arriendo reajustable por IPC no son lo mismo</h2>
<div class="comparison"><div class="comparison__header"><div>Renta expresada en UF</div><div>Renta expresada en pesos + IPC</div></div><div class="comparison__row"><div>La cantidad de UF permanece fija</div><div>El monto en pesos permanece fijo entre reajustes</div></div><div class="comparison__row"><div>Se convierte a pesos en la fecha pactada</div><div>Se aplica el IPC acumulado al llegar la fecha</div></div><div class="comparison__row"><div>Puede cambiar en pesos cada vencimiento</div><div>Suele cambiar semestral o anualmente</div></div><div class="comparison__row"><div>Requiere valor UF oficial del día</div><div>Requiere índice o calculadora oficial del INE</div></div></div>
<p>Si el contrato dice “10 UF mensuales, pagaderas según el valor de la UF del día 5”, cada mes se multiplican 10 UF por el valor oficial del día 5. No se aplica además el IPC, salvo que exista una cláusula adicional válida y clara. La UF ya incorpora la variación del IPC mediante el mecanismo diario del Banco Central.</p>
<p>Si dice “$400.000 reajustables cada doce meses según la variación del IPC”, la renta se mantiene en $400.000 hasta la fecha del reajuste. Entonces se calcula la variación entre los meses que el contrato identifica. La fecha de publicación del IPC y el mes de referencia son distintos: el dato de junio se publica en julio, por ejemplo.</p>

<h2>Cómo calcular un arriendo pactado en UF</h2>
<ol class="steps"><li>Ubica la cantidad de UF escrita en el contrato.</li><li>Identifica la fecha de conversión: día de pago, primer día del mes u otra.</li><li>Consulta el valor de ese día en la <a href="https://www.sii.cl/valores_y_fechas/uf/uf2026.htm" target="_blank" rel="noopener">tabla oficial del SII</a> o en Banco Central.</li><li>Multiplica cantidad de UF por valor diario y redondea al final.</li></ol>
<div class="numeric-example"><div class="numeric-example__title">Ejemplo real al 13 de julio de 2026</div><ul><li>Renta pactada: 10 UF</li><li>UF del 13 de julio: $40.844,79</li><li>10 × $40.844,79 = $408.447,90</li></ul><span class="total">Pago en pesos, antes de otros cargos: $408.448</span></div>
<p>La UF del 13 de julio de 2026 es $40.844,79. Se mantiene en ese nivel durante el período iniciado el 10 de julio porque el <a href="https://www.ine.gob.cl/sala-de-prensa/prensa/general/noticia/2026/07/08/%C3%ADndice-de-precios-al-consumidor-%28ipc%29-de-junio-present%C3%B3-una-variaci%C3%B3n-mensual-de-0-0" target="_blank" rel="noopener">IPC de junio fue 0,0%</a>. Este dato sirve como ejemplo fechado, no como valor permanente.</p>

<h2>Cómo calcular el reajuste por IPC</h2>
<p>La forma más segura es usar la <a href="https://calculadoraipc.ine.cl/" target="_blank" rel="noopener">Calculadora IPC del INE</a>. El manual metodológico explica que la herramienta usa series empalmadas y mayor precisión interna que las tablas redondeadas. Debes ingresar el monto y los períodos inicial y final exigidos por la cláusula.</p>
<p>Si el contrato establece una variación de 4,5% para el período, la operación es:</p>
<div class="numeric-example"><div class="numeric-example__title">Arriendo de $400.000 con reajuste de 4,5%</div><ul><li>Factor: 1 + 4,5 ÷ 100 = 1,045</li><li>$400.000 × 1,045 = $418.000</li><li>Diferencia mensual: $18.000</li></ul><span class="total">Nueva renta: $418.000</span></div>
<p>No sumes variaciones mensuales redondeadas ni elimines los meses negativos. En foros chilenos aparecen conflictos donde el arrendador convierte un IPC negativo en cero o calcula cada mes por separado. Esa práctica puede producir un resultado distinto al IPC acumulado del período. La cláusula y la herramienta oficial deben prevalecer sobre una planilla informal.</p>

<h2>Qué revisar en la cláusula de reajuste</h2>
<ul><li><strong>Base:</strong> UF, IPC u otro indicador claramente identificable.</li><li><strong>Frecuencia:</strong> mensual, trimestral, semestral o anual.</li><li><strong>Período:</strong> qué meses se comparan y si existe desfase.</li><li><strong>Fecha efectiva:</strong> desde qué renta se aplica el nuevo monto.</li><li><strong>Redondeo:</strong> a peso, decena o centena, si fue acordado.</li><li><strong>Aviso:</strong> quién comunica el cálculo y con cuánta anticipación.</li><li><strong>Reajustes negativos:</strong> si la cláusula permite que la renta baje o establece un piso.</li></ul>
<p>Una redacción como “reajustable según IPC” deja preguntas abiertas. Una cláusula útil diría, por ejemplo, que el monto se reajustará cada doce meses por la variación acumulada del IPC informada por el INE entre meses específicos y que el arrendador enviará el cálculo antes del vencimiento.</p>

<h2>¿Puede aplicarse un aumento que no figura en el contrato?</h2>
<p>Durante el plazo vigente, una parte no debería reemplazar por sí sola el monto o la frecuencia pactados. Si el contrato fija reajuste anual, pasar a trimestral requiere una modificación aceptada por ambas partes. Si no existe cláusula de reajuste, el arrendador puede proponer una modificación, pero la propuesta no se transforma en obligación solo por haber sido enviada.</p>
<p>Al finalizar un contrato a plazo fijo, la situación cambia: el propietario puede ofrecer una renovación con otra renta y el arrendatario decidir si acepta. Es importante revisar las cláusulas de renovación automática y aviso, porque pueden determinar cuándo y cómo se comunica el término o la nueva propuesta.</p>
<aside class="callout callout--warning"><span class="callout__icon" aria-hidden="true">⚠️</span><div class="callout__body"><strong>No confundas reajuste con mora</strong><p>El artículo 21 de la Ley 18.101 dispone que los pagos o devoluciones atrasados se reajusten según la variación de la UF entre la fecha debida y la fecha efectiva. Esa regla sobre mora no convierte automáticamente toda renta mensual en UF.</p></div></aside>

<h2>Cobros retroactivos: depende de la obligación y de la evidencia</h2>
<p>Una duda recurrente en comunidades chilenas es si el propietario puede cobrar varios reajustes meses después de haber recibido pagos sin objeción. No existe una respuesta responsable sin leer la cláusula, los comprobantes y las comunicaciones. Que el cobro se haya comunicado tarde no elimina necesariamente una obligación automática; pero la conducta de las partes y la forma en que se aceptaron los pagos pueden ser relevantes.</p>
<p>Antes de pagar una diferencia retroactiva, pide una liquidación mes a mes que indique renta base, período IPC, factor, monto resultante y pagos imputados. Guarda transferencias y mensajes. Si la cifra es significativa o se amenaza con terminar el contrato, busca orientación jurídica: una calculadora verifica aritmética, no resuelve interpretación contractual.</p>

<h2>Qué hacer si el cálculo parece incorrecto</h2>
<ol class="steps"><li>Lee el contrato completo, incluidas renovación, término, mora y anexos.</li><li>Reproduce el cálculo con la fuente oficial y conserva captura o PDF.</li><li>Solicita por escrito la fórmula y el período usados por el arrendador o corredora.</li><li>Responde señalando la cláusula concreta y la diferencia detectada.</li><li>No dejes de pagar impulsivamente: separa el monto no discutido y pide asesoría sobre cómo proceder.</li><li>Si no hay acuerdo, consulta a la Corporación de Asistencia Judicial o a un abogado.</li></ol>
<p>Los conflictos de arrendamiento de predios urbanos se tramitan normalmente ante juzgados civiles. El <a href="https://www.chileatiende.gob.cl/fichas/76249-asesoria-juridica-para-terminar-un-contrato-de-arrendamiento" target="_blank" rel="noopener">servicio de orientación de ChileAtiende y la CAJ</a> explica el desahucio y permite solicitar asesoría a quienes cumplen sus requisitos.</p>
<p>SERNAC no es automáticamente competente en todo arriendo. La Ley del Consumidor exige una relación entre consumidor y proveedor que desarrolle habitualmente la actividad. Un conflicto entre un propietario particular y su arrendatario suele ser una relación civil; si interviene una empresa proveedora, la evaluación puede ser distinta.</p>

<h2>Desahucio y restitución: corrección de plazos</h2>
<p>En contratos mes a mes o de duración indefinida, el artículo 3 de la Ley 18.101 señala que el desahucio dado por el arrendador debe realizarse judicialmente o mediante notificación personal de notario. El plazo base es de <strong>dos meses</strong> desde la notificación y aumenta un mes por cada año completo de ocupación, con un máximo total de <strong>seis meses</strong>, no cuatro.</p>
<p>El arrendatario desahuciado puede restituir antes y paga renta solo hasta el día de devolución. Esta facultad no equivale a una regla universal que permita abandonar cualquier contrato a plazo fijo con treinta días de aviso. En contratos de plazo fijo mandan sus cláusulas y las reglas legales específicas.</p>
<p>La Ley N.º 21.461, conocida como “Devuélveme mi Casa”, incorporó un procedimiento monitorio para cobro de rentas y restitución. El <a href="https://www.bcn.cl/leychile/navegar?idNorma=1178004" target="_blank" rel="noopener">texto de la ley en la BCN</a> fija sus requisitos. No autoriza desalojos de hecho: la restitución forzada requiere procedimiento judicial.</p>

<h2>Contexto 2026: proyectos sobre cobros en UF</h2>
<p>Durante 2026 reapareció el debate público sobre limitar cobros cotidianos en UF. La propia ficha de la Ley 18.101 en BCN enumera proyectos que buscan prohibir la UF en determinados arriendos o crear mayor transparencia. Debe distinguirse una moción o noticia de una norma vigente: mientras un proyecto no complete su tramitación y publicación, no modifica el contrato ni la ley actual.</p>
<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">ℹ️</span><div class="callout__body"><strong>Fecha de verificación</strong><p>Marco legal y valores revisados al 13 de julio de 2026. Si lees esta guía después, confirma si hubo una reforma a la Ley 18.101.</p></div></aside>

<h2>Checklist antes de firmar un nuevo arriendo</h2>
<ul><li>Exige contrato escrito y verifica quién está habilitado para arrendar.</li><li>Define renta, unidad, día de conversión y frecuencia de reajuste.</li><li>Evita cláusulas que mezclen UF e IPC sin explicar cómo interactúan.</li><li>Registra inventario, estado del inmueble, medidores y fotografías.</li><li>Separa renta, gastos comunes, servicios, comisión y garantía.</li><li>Define condiciones de devolución de garantía y descuentos acreditables.</li><li>Lee renovación, aviso de término, multas y solución de controversias.</li></ul>
<p>Para calcular una renta concreta usa la <a href="/calculadoras/calculadora-reajuste-arriendo">calculadora de reajuste de arriendo</a> y comprueba la UF en la <a href="/calculadoras/calculadora-uf-clp">calculadora UF a CLP</a>. Para decisiones de compra frente a arriendo, revisa la <a href="/guias/comprar-vivienda-chile">guía de vivienda en Chile</a>.</p>

<h2>Fuentes consultadas</h2>
<p>Investigación actualizada con el <a href="https://www.bcn.cl/leychile/Navegar/imprimir?idNorma=29526&idVersion=2022-02-12" target="_blank" rel="noopener">texto vigente de la Ley 18.101 en BCN</a>, la <a href="https://www.ine.gob.cl/docs/default-source/%C3%ADndice-de-precios-al-consumidor/metodologias/base-anual-2023-100/5---uso-calculadora-ipc.pdf" target="_blank" rel="noopener">guía de cálculo IPC del INE</a>, la serie oficial de UF del SII y las fichas de ChileAtiende sobre desahucio y procedimiento monitorio. Las discusiones de foros se usaron para identificar dudas recurrentes —alzas sorpresivas, retroactividad, meses negativos y frecuencia—, no como fuente jurídica.</p>`,
  },
  {
    slug: 'vacaciones-proporcionales-guia',
    title: 'Guía de vacaciones proporcionales en Chile 2027 (DT)',
    description:
      'Cómo calcular tus vacaciones proporcionales al finiquito: días que te corresponden, valor por día y pago en el finiquito.',
    date: '2026-03-30',
    updatedAt: '2026-12-30',
    category: 'laboral',
    readingTime: 14,
    relatedGuia: 'finiquito-laboral-chile',
    keywords: [
      'vacaciones proporcionales',
      'feriado proporcional',
      'días vacaciones',
      'finiquito vacaciones',
      'Art. 67',
      'vacaciones progresivas',
    ],
    relatedCalculators: [
      'calculadora-vacaciones-proporcionales',
      'calculadora-finiquito',
      'calculadora-indemnizacion-anos-servicio',
    ],
    content: `<p class="article-lead">El feriado proporcional se calcula en dos etapas: primero se obtienen días hábiles acumulados y después se proyectan desde el día siguiente al término del contrato para incorporar los sábados, domingos y festivos comprendidos. Multiplicar solo 1,25 días por el sueldo diario deja fuera la segunda etapa y puede reducir indebidamente el finiquito.</p>

<h2>Qué son las vacaciones proporcionales</h2>
<p>El nombre jurídico es <strong>feriado proporcional</strong>. El artículo 73 del Código del Trabajo dispone que, si el contrato termina antes de que el trabajador complete una nueva anualidad, debe recibir una indemnización equivalente a la remuneración íntegra calculada en proporción al tiempo transcurrido desde la contratación o desde la última anualidad.</p>
<p>No importa por sí sola la causal de término: renuncia, vencimiento de plazo, mutuo acuerdo o despido pueden generar este componente si existe tiempo acumulado. Es diferente de la indemnización por años de servicio, que sí depende de causales y requisitos específicos.</p>
<aside class="callout callout--legal"><span class="callout__icon" aria-hidden="true">⚖️</span><div class="callout__body"><strong>Base legal correcta</strong><p>Los artículos 67 y 68 determinan feriado básico y progresivo; el artículo 71 define la remuneración íntegra; el artículo 73 regula la compensación cuando termina el contrato. El cálculo proporcional no proviene del artículo 70.</p></div></aside>

<h2>Cuántos días se acumulan por mes</h2>
<p>La regla general es de 15 días hábiles de feriado por cada año de servicio. Dividir 15 por 12 entrega <strong>1,25 días hábiles por mes</strong>. Para una fracción de mes, la Dirección del Trabajo divide ese factor por 30 y lo multiplica por los días de la fracción.</p>
<ul><li>Factor mensual general: 15 ÷ 12 = 1,25 días hábiles.</li><li>Factor diario: 1,25 ÷ 30 = 0,0416667 días hábiles.</li><li>Acumulación: meses completos × 1,25 + días restantes × 0,0416667.</li></ul>
<p>El período no siempre comienza en la fecha de contratación. Si el trabajador ya cumplió uno o más años y usó o devengó su feriado anual, el proporcional se cuenta desde la última anualidad hasta el término.</p>

<h2>El paso que suele omitirse: convertir a días indemnizables</h2>
<p>Los días obtenidos con 1,25 son <em>hábiles</em>. Para saber cuántos días se pagan, deben contarse en el calendario desde el día siguiente al término del contrato y agregarse los sábados, domingos y festivos que queden dentro de ese tramo. El resultado final son días corridos indemnizables.</p>
<p>La <a href="https://www.dt.gob.cl/portal/1628/w3-article-60200.html" target="_blank" rel="noopener">consulta oficial de la DT</a> entrega este ejemplo:</p>
<div class="numeric-example"><div class="numeric-example__title">Contrato del 15 de marzo al 17 de noviembre de 2021</div><ul><li>Tiempo acumulado: 8 meses y 2 días</li><li>8 × 1,25 = 10 días hábiles</li><li>2 × (1,25 ÷ 30) = 0,08 días hábiles</li><li>Total hábil: 10,08 días</li><li>Días inhábiles comprendidos: 4</li></ul><span class="total">Total a indemnizar: 14,08 días corridos</span></div>
<p>Por eso no existe una tabla universal que convierta nueve meses en una cifra final de pago: la cantidad de fines de semana y festivos depende de la fecha exacta de término. Dos trabajadores con la misma antigüedad y remuneración pueden tener una pequeña diferencia si sus contratos terminan en fechas distintas.</p>

<h2>Cómo calcular el valor diario</h2>
<p>La compensación debe ser equivalente a la <strong>remuneración íntegra</strong> del artículo 71. El método depende del sistema de pago:</p>
<table><thead><tr><th>Tipo de remuneración</th><th>Base para feriado</th><th>Valor diario referencial</th></tr></thead><tbody><tr><td>Fija</td><td>Sueldo</td><td>Sueldo mensual ÷ 30</td></tr><tr><td>Exclusivamente variable</td><td>Promedio de los últimos 3 meses trabajados</td><td>Promedio mensual ÷ 30</td></tr><tr><td>Mixta</td><td>Sueldo + promedio variable de 3 meses</td><td>Base mensual ÷ 30</td></tr></tbody></table>
<p>La remuneración variable incluye tratos, comisiones, primas y otros conceptos cuyo resultado no es constante. Deben usarse meses <em>trabajados</em>, no reemplazarlos automáticamente por meses sin variable debido a licencia o permiso. Situaciones con menos de tres meses de historia tienen criterios particulares en la doctrina de la DT.</p>
<aside class="callout callout--warning"><span class="callout__icon" aria-hidden="true">⚠️</span><div class="callout__body"><strong>La gratificación mensual no integra esta base</strong><p>La DT ha resuelto que la gratificación legal o convencional pagada mensualmente no se incluye en el cálculo del feriado proporcional, porque el Código la define separadamente del sueldo. Esto no elimina la cuota de gratificación que corresponda en el mes de término.</p></div></aside>

<h2>Ejemplo de pago completo</h2>
<p>Supongamos una remuneración fija de $600.000 y que, después de contar desde la fecha de término, el resultado oficial sea 12,25 días corridos indemnizables:</p>
<div class="numeric-example"><div class="numeric-example__title">Remuneración fija de $600.000</div><ul><li>Valor diario: $600.000 ÷ 30 = $20.000</li><li>Días corridos indemnizables: 12,25</li><li>$20.000 × 12,25 = $245.000</li></ul><span class="total">Feriado proporcional: $245.000</span></div>
<p>Este ejemplo parte de una cifra de días ya convertida. Si se multiplicaran 8,75 días hábiles directamente por $20.000, se obtendrían $175.000 y se omitirían los días inhábiles contenidos. Esa era precisamente la falla del cálculo resumido anterior.</p>

<h2>Feriado básico, pendiente y proporcional</h2>
<ul><li><strong>Básico:</strong> descanso anual ya devengado tras más de un año de servicio, normalmente 15 días hábiles.</li><li><strong>Pendiente:</strong> feriado anual devengado que no se usó total o parcialmente.</li><li><strong>Proporcional:</strong> fracción acumulada desde la contratación o última anualidad hasta el término.</li><li><strong>Progresivo:</strong> días adicionales obtenidos por antigüedad bajo el artículo 68.</li></ul>
<p>Al terminar la relación pueden coexistir días pendientes y proporcionales. La liquidación debe mostrar cada componente o, al menos, permitir reconstruirlo. Durante la relación laboral, el feriado básico es descanso: no puede cambiarse por dinero. Solo al terminar se compensa lo pendiente.</p>

<h2>Vacaciones progresivas: la primera no nace a los 10 años</h2>
<p>El artículo 68 exige diez años de trabajo para uno o más empleadores, continuos o no, y luego concede un día adicional <strong>por cada tres nuevos años trabajados</strong>. Para el primer día progresivo se necesitan, por tanto, diez años base más tres años nuevos. Además, esos tres nuevos años deben vincularse al empleador actual conforme a la interpretación de la DT.</p>
<table><thead><tr><th>Situación acreditada</th><th>Días adicionales</th><th>Feriado básico general</th></tr></thead><tbody><tr><td>10 años base, sin 3 nuevos años</td><td>0</td><td>15 días</td></tr><tr><td>10 años base + 3 nuevos con actual empleador</td><td>1</td><td>16 días</td></tr><tr><td>10 años base + 6 nuevos con actual empleador</td><td>2</td><td>17 días</td></tr><tr><td>10 años base + 9 nuevos con actual empleador</td><td>3</td><td>18 días</td></tr></tbody></table>
<p>La ley no fija un máximo general de cinco días progresivos. La tabla antigua que detenía el beneficio en 20 días no tenía respaldo en el artículo 68. Lo que sí limita la norma es el reconocimiento de tiempo previo: solo pueden hacerse valer hasta diez años trabajados para empleadores anteriores.</p>
<p>Quien ha trabajado siempre para la misma empresa puede usar esa antigüedad para los diez años base y seguir acumulando cada bloque de tres años. Quien llega con diez años anteriores acreditados obtiene su primer progresivo tras tres años con el empleador actual, siempre que cumpla también el requisito del feriado básico.</p>

<h2>Cómo acreditar el feriado progresivo</h2>
<p>La <a href="https://www.dt.gob.cl/portal/1628/w3-article-60195.html" target="_blank" rel="noopener">Dirección del Trabajo</a> admite, entre otros medios, certificado de la Inspección del Trabajo, instrumentos públicos, sentencias, convenios, escrituras o certificados de cotizaciones previsionales de AFP. Si toda la antigüedad es con el empleador actual, se acredita con contrato y registros de ingreso.</p>
<p>La acreditación debe efectuarse antes de usar el feriado básico del año. Si se presenta tarde, la DT indica que no se pueden exigir retroactivamente los días progresivos que se habrían usado en períodos anteriores. Conviene ingresar el certificado por un canal que deje constancia de fecha y recepción.</p>
<p>A diferencia del feriado básico, el exceso progresivo sí puede negociarse individual o colectivamente para compensarlo en dinero. La suma no puede ser inferior a la remuneración íntegra que habría correspondido. Esa excepción no autoriza vender los 15 días básicos.</p>

<h2>Regiones con 20 días hábiles</h2>
<p>El artículo 67 reconoce 20 días hábiles de feriado anual a quienes prestan servicios en las regiones de Aysén, Magallanes y de la Antártica Chilena, y en la provincia de Palena. Para ellos el factor proporcional básico es:</p>
<div class="numeric-example"><div class="numeric-example__title">Factor especial de 20 días</div><ul><li>20 ÷ 12 = 1,6666667 días hábiles por mes</li><li>Factor diario: 1,6666667 ÷ 30 = 0,0555556</li></ul><span class="total">Luego también se agregan inhábiles según calendario</span></div>
<p>La regla depende del lugar donde se prestan servicios, no simplemente del domicilio personal o de la casa matriz. Modalidades remotas o traslados requieren revisar los hechos concretos.</p>

<h2>Acumulación: no se pierden los períodos por superar dos</h2>
<p>El artículo 70 permite acumular por acuerdo hasta dos períodos consecutivos. Cuando ya existen dos, el empleador debe otorgar al menos el primero antes de que se complete una tercera anualidad. La acumulación excesiva puede constituir infracción del empleador.</p>
<p>La doctrina vigente de 2024 y 2025 aclara que superar ese límite no hace desaparecer el derecho. Si por cualquier causa se acumularon más períodos, el trabajador conserva la totalidad y, al terminar el contrato, corresponde indemnizarlos. Durante la relación no pueden compensarse en dinero para corregir la acumulación: deben otorgarse como descanso.</p>

<h2>¿Prescriben las vacaciones pendientes?</h2>
<p>Decir simplemente que “nunca prescriben mientras exista contrato” es una simplificación riesgosa. El Código contiene reglas de prescripción de derechos laborales, pero la DT también sostiene que acumular más de dos períodos no provoca pérdida y que el empleador mantiene la obligación de otorgarlos. La respuesta concreta puede depender de fechas, reclamaciones y estado de la relación.</p>
<p>En vez de asumir una pérdida automática, reúne solicitudes de vacaciones, respuestas, cartolas y liquidaciones. Si hay varios períodos o una negativa sostenida, consulta a la Inspección del Trabajo antes de firmar una renuncia o finiquito sin reserva.</p>

<h2>Checklist para revisar el finiquito</h2>
<ol class="steps"><li>Confirma fecha de ingreso, última anualidad y fecha efectiva de término.</li><li>Identifica si corresponden 15 o 20 días básicos y si existen progresivos acreditados.</li><li>Calcula meses completos y fracción de mes.</li><li>Obtén días hábiles proporcionales con el factor correcto.</li><li>Proyéctalos desde el día siguiente al término y agrega sábados, domingos y festivos comprendidos.</li><li>Determina remuneración fija, variable o mixta según artículo 71.</li><li>Separa vacaciones pendientes de las proporcionales.</li><li>Comprueba que la gratificación no fue agregada indebidamente a la base ni omitida como cuota independiente.</li><li>Pide la hoja de cálculo y deja reserva de derechos si existe una diferencia no resuelta.</li></ol>

<h2>Errores habituales detectados en consultas reales</h2>
<ul><li>Pagar solo 1,25 × meses sin incorporar días inhábiles.</li><li>Contar desde una fecha distinta al día siguiente del término.</li><li>Usar sueldo base cuando existen comisiones variables computables.</li><li>Incluir gratificación mensual dentro del valor diario.</li><li>Otorgar el primer progresivo al cumplir exactamente diez años.</li><li>Aplicar un máximo ficticio de cinco días progresivos.</li><li>Usar factor 1,25 en zonas cuyo feriado básico es de 20 días.</li><li>Eliminar períodos acumulados porque superan el máximo permitido para acumular.</li></ul>
<p>Para el resto de los componentes revisa la <a href="/guias/finiquito-laboral-chile">guía de finiquito laboral</a>. Puedes estimar días y monto en la <a href="/calculadoras/calculadora-vacaciones-proporcionales">calculadora de vacaciones proporcionales</a>, pero contrasta el calendario y la base remuneracional con tus documentos.</p>

<h2>Fuentes consultadas</h2>
<p>Contenido verificado al 13 de julio de 2026 con el <a href="https://www.bcn.cl/leychile/navegar?idNorma=207436" target="_blank" rel="noopener">Código del Trabajo</a>, la consulta oficial de la DT sobre <a href="https://www.dt.gob.cl/portal/1628/w3-article-60200.html" target="_blank" rel="noopener">cálculo del feriado proporcional</a>, pronunciamientos sobre remuneración íntegra, gratificación, progresivos y acumulación, incluido el Ordinario N.º 307 de 2025. Las dudas observadas en foros laborales se utilizaron para priorizar ejemplos y errores, no como fuente normativa.</p>`,
  },
  {
    slug: 'subsidios-minvu-2026-guia',
    embedCalculatorId: 'subsidio-habitacional',
    title: 'Subsidios MINVU 2027: DS49, DS1, DS19 y arriendo',
    seoTitle: 'Subsidios MINVU 2026: DS49, DS1, DS19 y fechas',
    seoDescription:
      'Estado y requisitos de los subsidios MINVU 2026: DS49, DS1, DS19 y DS52, con ahorros, RSH, fechas oficiales y errores que pueden dejarte fuera.',
    description:
      'Qué subsidio habitacional corresponde en 2026, cómo cambian el ahorro, RSH y financiamiento entre DS49, DS1, DS19 y el subsidio de arriendo DS52.',
    date: '2026-05-16',
    updatedAt: '2026-12-30',
    category: 'vivienda',
    readingTime: 18,
    relatedGuia: 'comprar-vivienda-chile',
    keywords: [
      'subsidio MINVU 2026',
      'DS49 fondo solidario',
      'DS01 sectores medios',
      'DS19 integración social',
      'DFL2 vivienda económica',
      'serviu chile',
      'RSH 40% 70% 90%',
      'subsidio habitacional UF',
      'simulador subsidio vivienda',
      'subsidio ds49 2026',
    ],
    relatedCalculators: [
      'calculadora-subsidio-habitacional',
      'calculadora-credito-hipotecario',
      'calculadora-contribuciones',
    ],
    faq: [
      {
        question: '¿Qué subsidios MINVU hay en 2026?',
        answer:
          'Los programas no son equivalentes: DS49 apoya compra o construcción para familias vulnerables; DS1 tiene tres tramos para sectores medios; DS19 opera dentro de proyectos de integración y no es un bono universal; y DS52 apoya el arriendo. El primer llamado DS1 de 2026 cerró el 30 de junio y el llamado regular DS52 cerró el 7 de agosto.',
      },
      {
        question: '¿Cómo simular mi subsidio de vivienda en Chile?',
        answer:
          'Primero identifica programa, modalidad, comuna, tramo del Registro Social de Hogares, ahorro disponible y precio de la vivienda. Los montos cambian por tramo, zona, precio, proyecto y llamado; una calculadora sirve como orientación, pero la resolución oficial del llamado y la evaluación del SERVIU determinan el beneficio.',
      },
      {
        question: '¿El subsidio DS49 requiere crédito hipotecario?',
        answer:
          'El DS49 está diseñado para entregar una solución habitacional sin deuda hipotecaria posterior. Sin embargo, compra de vivienda construida, construcción en sitio propio y proyectos colectivos tienen requisitos y aportes distintos. No se debe reducir todo DS49 a una tabla única de montos ni asumir que existe un llamado individual abierto.',
      },
      {
        question: '¿Cuándo se abren las postulaciones a subsidios MINVU 2026?',
        answer:
          'Cada programa publica llamados, cierres y modalidades distintas en minvu.gob.cl y en el SERVIU regional. El primer llamado nacional DS1 de 2026 cerró el 30 de junio. El DS52 regular recibió postulaciones del 7 de julio al 7 de agosto de 2026. Los procesos DS49 y las inscripciones DS19 pueden ser regionales, colectivos o ligados a proyectos; no existe una fecha semestral única para todos.',
      },
    ],
    content: `<p class="article-lead">“Subsidio de vivienda” no describe un solo trámite. El DS49 financia soluciones para familias vulnerables; el DS1 separa sectores medios en tres tramos; el DS19 organiza viviendas dentro de proyectos de integración; y el DS52 ayuda a pagar arriendo. Confundirlos puede hacer que una familia inmovilice el ahorro equivocado, espere una convocatoria inexistente o reserve una propiedad que no admite su beneficio.</p>

<aside class="callout callout--warning"><span class="callout__icon" aria-hidden="true">⚠️</span><div class="callout__body"><strong>Llamados de 2026</strong><p>El primer llamado nacional DS1 de 2026 cerró el 30 de junio. El <a href="https://www.minvu.gob.cl/postulacion/llamado-regular-subsidio-de-arriendo-2026/" target="_blank" rel="noopener">llamado regular del DS52</a> cerró el 7 de agosto y el MINVU ya publicó los resultados (consulta del 22 de diciembre de 2026). Los llamados DS49 dependen de modalidad, región y proyecto; varios procesos 2026 publicados por MINVU ya figuran cerrados. No pagues a un intermediario que ofrezca “cupos” fuera de un llamado oficial.</p></div></aside>

<h2>Comparación rápida: qué problema resuelve cada programa</h2>
<table>
<thead><tr><th>Programa</th><th>Para quién</th><th>Qué financia</th><th>Dato que suele confundirse</th></tr></thead>
<tbody>
<tr><td><strong>DS49</strong></td><td>Familias sin vivienda en situación de vulnerabilidad, con reglas especiales por modalidad.</td><td>Compra de vivienda construida o alternativas de construcción, normalmente sin deuda hipotecaria posterior.</td><td>No hay una postulación individual permanentemente abierta ni un monto único para todo DS49.</td></tr>
<tr><td><strong>DS1</strong></td><td>Familias de sectores medios sin vivienda, con ahorro y capacidad de completar el precio.</td><td>Compra nueva o usada y construcción en sitio propio, mediante tres tramos.</td><td>Que el llamado no exija preaprobación bancaria no significa que el banco financiará la compra después.</td></tr>
<tr><td><strong>DS19</strong></td><td>Familias de distintas realidades que acceden a unidades de un proyecto seleccionado.</td><td>Vivienda nueva en proyectos de integración social y territorial.</td><td>No es un bono plano de 200 UF que se suma libremente a cualquier DS1 o DS49.</td></tr>
<tr><td><strong>DS52</strong></td><td>Familias que pueden pagar parte de un arriendo y cumplen RSH, ingreso y ahorro.</td><td>Una parte mensual del arriendo durante la vigencia del beneficio.</td><td>Se puede postular más adelante a subsidios de compra; no reemplaza la propiedad de una vivienda.</td></tr>
<tr><td><strong>DFL2</strong></td><td>Propietarios de viviendas económicas que cumplen el decreto.</td><td>No financia una compra.</td><td>Es un régimen legal y tributario, no un subsidio MINVU al que se postule.</td></tr>
</tbody>
</table>

<h2>DS1 2026: tres tramos y un llamado que ya cerró</h2>
<p>El Subsidio para Sectores Medios DS1 permite comprar una vivienda nueva o usada o construir en sitio propio. En zona regular, los valores máximos usuales de adquisición son <strong>1.100 UF para Tramo 1, 1.600 UF para Tramo 2 y 2.200 UF para Tramo 3</strong>. Existen máximos superiores en zonas extremas y condiciones especiales que deben comprobarse en el llamado y en la comuna donde se aplicará el beneficio.</p>
<p>En el primer llamado nacional 2026, MINVU abrió tres vías escalonadas: postulación automática del 16 al 30 de junio, postulación en línea del 17 al 30 y formulario de atención ciudadana del 19 al 30. Todas están cerradas. Haber quedado fuera no habilita una inscripción tardía; corresponde revisar resultados, una eventual apelación fundada o esperar una nueva resolución oficial.</p>

<h3>RSH y ahorro exigidos en el primer llamado</h3>
<ul>
<li><strong>Tramo 1:</strong> hasta 60% del Registro Social de Hogares y 30 UF de ahorro para adquisición.</li>
<li><strong>Tramo 2:</strong> hasta 80% del RSH y 40 UF de ahorro para adquisición.</li>
<li><strong>Tramo 3:</strong> exige estar inscrito en el RSH; si el hogar supera el 90%, se aplica el tope de ingreso mensual familiar definido para el llamado. El ahorro de adquisición fue 80 UF.</li>
<li><strong>Personas mayores:</strong> en Tramos 1 y 2, el llamado 2026 permitió pertenecer hasta el 90% del RSH.</li>
<li><strong>Construcción en sitio propio o densificación:</strong> el ahorro fue 30 UF para Tramo 2 y 50 UF para Tramo 3.</li>
</ul>
<p>La cuenta de ahorro para la vivienda debía tener al menos doce meses de antigüedad. Para este proceso tuvo que estar abierta a más tardar el 30 de mayo de 2025, y el ahorro mínimo debía aparecer como saldo disponible al 29 de mayo de 2026. Depositar dinero después del corte no reparaba el incumplimiento.</p>

<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">ℹ️</span><div class="callout__body"><strong>Preaprobación y financiamiento son cosas distintas</strong><p>El primer llamado 2026 no exigió una preaprobación de crédito hipotecario para postular. Sin embargo, al aplicar el subsidio, la familia debe completar el precio con ahorro, recursos propios o financiamiento cuando el subsidio no cubre todo. El banco puede rechazar el crédito por renta, carga financiera, antigüedad laboral, tasación o antecedentes comerciales.</p></div></aside>

<h3>Cómo evaluar una vivienda antes de reservar</h3>
<p>El valor máximo no es una recomendación de endeudamiento. Antes de pagar una reserva, confirma por escrito que el inmueble puede adquirirse con el tramo obtenido, que el precio y la tasación cumplen el límite y que el plazo de entrega calza con la vigencia del certificado. Revisa además gastos operacionales, diferencia de pie, seguros, dividendo en UF y capacidad de pago si la tasa cambia.</p>
<div class="numeric-example"><div class="numeric-example__title">Familia con DS1 Tramo 2</div><ul><li>Precio ofrecido: 1.550 UF.</li><li>Ahorro disponible: 70 UF.</li><li>Subsidio: debe obtenerse de la resolución y certificado, no de una tabla genérica.</li><li>Diferencia: precio menos ahorro y subsidio efectivo.</li><li>Crédito: sujeto a evaluación bancaria y tasación.</li></ul><span class="total">El tramo habilita un rango; no garantiza que cierre el financiamiento</span></div>

<h2>DS49: compra y construcción no son el mismo proceso</h2>
<p>El Fondo Solidario de Elección de Vivienda está orientado a familias sin vivienda en situación de vulnerabilidad. La alternativa individual de compra de vivienda construida permite adquirir una propiedad de hasta 950 UF bajo las reglas vigentes y sin deuda hipotecaria posterior. Las modalidades de construcción incluyen nuevos terrenos, pequeño condominio, construcción en sitio propio y densificación predial; varias requieren organización colectiva, terreno, proyecto y una Entidad Patrocinante.</p>
<p>En el caso general, se exige ser mayor de 18 años, tener cédula vigente, no ser propietario, integrar un núcleo acreditado en el RSH y pertenecer al 40% más vulnerable. La postulación unipersonal se reserva para excepciones como personas mayores, viudas, con discapacidad acreditada, indígenas o reconocidas en el Informe Valech. El ahorro mínimo usual es 10 UF, pero algunas postulaciones colectivas permiten integrantes de tramos superiores con ahorros mayores.</p>
<p>Por eso son incorrectas dos frases frecuentes:</p>
<ul>
<li>“Todo el que está en el 40% recibe 450 UF”: la selección considera puntaje, modalidad, proyecto, zona, cupos y aportes complementarios.</li>
<li>“Solo junto 10 UF y compro cualquier vivienda”: la propiedad, el vendedor, el precio y la documentación deben ser aprobados, y la convocatoria debe estar abierta.</li>
</ul>

<h3>Qué ocurrió con llamados DS49 en 2026</h3>
<p>MINVU ha publicado procesos específicos, incluidos llamados colectivos para construcción en nuevos terrenos, autoconstrucción asistida y condiciones especiales por región o catástrofe. No equivalen a un llamado individual nacional para comprar una casa del mercado. Algunas páginas oficiales muestran expresamente el estado <strong>cerrado</strong>; otras reciben proyectos de entidades, no postulaciones directas de familias.</p>
<p>Si una organización invita a incorporarse a un comité, solicita la resolución del llamado, el nombre de la Entidad Patrocinante, la situación jurídica del terreno y un comprobante de todo pago. No transfieras dinero a cuentas personales por “inscripción SERVIU”. La selección no se compra y un grupo organizado no garantiza subsidio.</p>

<h2>DS19: un programa ligado a proyectos, no un cupón adicional</h2>
<p>El DS19 busca integrar familias de distintos ingresos en proyectos nuevos bien localizados, con equipamiento y estándares definidos. Puede recibir a familias que ya tienen ciertos subsidios —como DS49 o DS1, según el tipo de cupo— y también a familias de sectores medios sin subsidio previo que cumplen las condiciones del programa y obtienen una unidad disponible.</p>
<p>Los montos y precios dependen del cupo, subsidio de origen, ubicación y año de selección del proyecto. Presentar “DS19 = 200 UF extra” como regla universal mezcla bonos del proyecto con el beneficio individual y puede generar una promesa falsa. El llamado especial 2026, por ejemplo, regula concursos para entidades desarrolladoras y contempla bonos asociados a la composición del proyecto; eso no convierte cada bono en dinero de libre disposición para el comprador.</p>

<h3>Cómo entra una familia a un proyecto DS19</h3>
<ul>
<li>Para cupos de familias de menores ingresos en proyectos seleccionados <strong>desde 2022</strong>, el nuevo sistema abre procesos públicos de inscripción en el sitio del SERVIU regional cuando el proyecto alcanza al menos 10% de avance real.</li>
<li>La persona ingresa con RUT y ClaveÚnica, escoge un proyecto disponible en su región y recibe comprobante. No puede participar simultáneamente en más de un proceso ni usar un subsidio obtenido en otra región.</li>
<li>La priorización considera, entre otros factores, antigüedad del subsidio, postulaciones hábiles anteriores, residencia comunal y ciertas condiciones familiares.</li>
<li>Para proyectos seleccionados antes de 2022, la orientación oficial aún contempla consultar disponibilidad directamente con la entidad desarrolladora.</li>
<li>En cupos de sectores medios, con o sin subsidio previo, la reserva y el financiamiento se coordinan con la inmobiliaria, pero siguen sujetos a requisitos del programa.</li>
</ul>
<p>Antes de firmar, verifica el proyecto en MINVU o SERVIU, pide el comprobante de inscripción, identifica el tipo de cupo y separa el precio de la vivienda de gastos operacionales. Una sala de ventas no puede reemplazar la resolución que acredita el proyecto.</p>

<h2>DS52: el llamado regular de arriendo cerró el 7 de agosto</h2>
<p>El llamado regular 2026 del subsidio de arriendo recibió postulaciones desde el 7 de julio hasta el 7 de agosto, en línea con ClaveÚnica o presencialmente en oficinas SERVIU. Entrega un total de 170 UF, aplicado mensualmente con un máximo general de 4,2 UF para arriendos de hasta 11 UF. En Arica y Parinacota, Tarapacá, Antofagasta, Atacama, Metropolitana, Aysén y Magallanes, el aporte mensual puede llegar a 4,9 UF y el arriendo a 13 UF.</p>
<p>Los requisitos anunciados incluyen:</p>
<ul>
<li>RSH hasta el 70% y una sola postulación por registro en el llamado.</li>
<li>Ahorro mínimo de 4 UF depositado, a más tardar, el día anterior a postular.</li>
<li>Ingreso familiar mensual entre 7 y 25 UF; el máximo aumenta 8 UF por cada integrante sobre tres.</li>
<li>Postular con cónyuge, conviviente o hijo, salvo personas de 60 años o más, que pueden postular solas.</li>
<li>Cédula vigente para chilenos y extranjeros.</li>
</ul>
<p>La familia paga una parte del arriendo y el Estado otra. El arrendador y el contrato deben cumplir el procedimiento del programa; recibir el subsidio no significa que MINVU entregue dinero libremente en la cuenta del beneficiario. Una ventaja importante es que después se puede postular a DS49 o DS1 si se cumplen sus condiciones.</p>

<h2>DFL2: por qué aparece en búsquedas de subsidios</h2>
<p>Una vivienda DFL2 es una vivienda económica de hasta 140 m² que cumple el decreto y conserva los beneficios que le correspondan. No existe una “postulación DFL2” para recibir dinero al comprar. Tampoco puede afirmarse que toda DFL2 paga la mitad de contribuciones por quince años o que toda herencia queda exenta: los beneficios dependen de la fecha, titularidad, superficie, antecedentes de recepción y reglas específicas.</p>
<p>Para personas naturales, la exención de rentas de arrendamiento está limitada a un máximo de dos viviendas DFL2 elegibles, normalmente las de adquisición más antigua. Esa regla tributaria no cambia el RSH ni agrega UF a un DS1, DS49 o DS19. Si quieres entender la venta posterior, revisa la guía de <a href="/blog/plusvalia-dfl2-vs-comun-chile">plusvalía DFL2 versus propiedad común</a>.</p>

<h2>Checklist antes del próximo llamado</h2>
<ol class="steps">
<li><strong>Define la solución:</strong> comprar usada, comprar nueva, construir, entrar a proyecto o arrendar. Eso determina el programa.</li>
<li><strong>Revisa el RSH completo:</strong> domicilio, integrantes e ingresos deben reflejar la realidad. Una solicitud de actualización pendiente no garantiza cambio antes del corte.</li>
<li><strong>Abre temprano la cuenta correcta:</strong> para DS1 se exige antigüedad. Evita giros después de la fecha de corte y guarda cartola.</li>
<li><strong>Calcula en UF:</strong> ahorro, precio, subsidio y crédito se expresan en UF. Convertir todo una vez a pesos oculta que el monto cambia diariamente.</li>
<li><strong>Comprueba que no exista propiedad:</strong> revisa también restricciones para cónyuge, conviviente y núcleo declarado.</li>
<li><strong>Obtén ClaveÚnica y cédula vigente:</strong> no esperes al último día para recuperar acceso.</li>
<li><strong>Lee la resolución exacta:</strong> la ficha permanente del programa orienta; el llamado fija fechas, cortes, documentos y excepciones.</li>
<li><strong>Guarda comprobante:</strong> captura, folio y cartola sirven para reclamar un error; una pantalla informal no acredita postulación.</li>
</ol>

<h2>Señales de fraude y errores vistos en consultas reales</h2>
<ul>
<li>Prometer selección por orden de llegada cuando el proceso usa puntaje o priorización.</li>
<li>Cobrar por “activar” un subsidio directamente en una inmobiliaria.</li>
<li>Usar logos de MINVU en perfiles que piden transferencia a una persona.</li>
<li>Confundir un concurso para constructoras con una postulación familiar.</li>
<li>Reservar una vivienda antes de comprobar tramo, precio máximo y proyecto.</li>
<li>Retirar el ahorro después del corte porque la plataforma ya mostró una propuesta.</li>
<li>Suponer que el RSH reemplaza la evaluación de ingresos o la evaluación bancaria.</li>
<li>Publicar montos en pesos sin fecha ni valor de UF.</li>
</ul>

<p>Usa la <a href="/calculadoras/calculadora-subsidio-habitacional">calculadora de subsidio habitacional</a> como filtro inicial y contrasta el resultado con la resolución del llamado. Si necesitarás deuda, prueba distintos escenarios en la <a href="/calculadoras/calculadora-credito-hipotecario">calculadora de crédito hipotecario</a>; el subsidio reduce el monto por financiar, pero no elimina seguros, gastos ni riesgo de variación de la UF.</p>

<h2>Fuentes oficiales consultadas</h2>
<p>Contenido verificado al 13 de julio de 2026 con el anuncio MINVU del <a href="https://www.minvu.gob.cl/noticia/minvu-anuncia-la-apertura-del-primer-llamado-de-2026-al-subsidio-para-sectores-medios/" target="_blank" rel="noopener">primer llamado DS1 de 2026</a>, las fichas permanentes de <a href="https://www.minvu.gob.cl/beneficio/vivienda/subsidio-habitacional-comprar-una-vivienda-de-hasta-1100-uf-ds1/" target="_blank" rel="noopener">DS1 Tramo 1</a> y <a href="https://www.minvu.gob.cl/beneficio/vivienda/subsidio-para-construir-una-vivienda-de-hasta-950-uf-ds49/" target="_blank" rel="noopener">construcción DS49</a>, la información para familias del <a href="https://www.minvu.gob.cl/beneficio/vivienda/informacion-para-familias-con-o-sin-subsidio-interesadas-en-incorporarse-a-proyectos-ds-19/" target="_blank" rel="noopener">programa DS19</a>, su <a href="https://www.minvu.gob.cl/nuevo-sistema-de-inscripcion-programa-de-integracion-social-y-territorial-ds19/" target="_blank" rel="noopener">sistema público de inscripción</a> y el anuncio del <a href="https://www.minvu.gob.cl/noticia/minvu-anuncia-la-proxima-apertura-del-llamado-al-subsidio-de-arriendo-de-2026/" target="_blank" rel="noopener">DS52 regular 2026</a>. Los comentarios de foros y redes se usaron para detectar fraudes, confusiones de fechas y problemas de financiamiento; los requisitos y cifras se tomaron de MINVU y SERVIU.</p>`,
  },
  {
    slug: 'cambio-afp-2026-como-hacerlo',
    embedCalculatorId: 'comparador-afp',
    title: 'Cómo cambiarse de AFP en Chile 2027: pasos y plazos',
    description:
      'Pide el cambio en la AFP de destino, revisa cuándo se traspasan tus fondos y qué verificar en tu primera liquidación. El trámite es gratis.',
    date: '2026-11-18',
    updatedAt: '2026-12-30',
    category: 'previsional',
    readingTime: 9,
    relatedGuia: 'afp-pension-chile',
    keywords: [
      'cómo cambiarse de AFP en Chile',
      'cambio de AFP online 2026',
      'orden de traspaso AFP',
      'cuánto demora el cambio de AFP',
      'traspaso de fondos AFP',
    ],
    relatedCalculators: ['calculadora-comparador-afp'],
    sources: [
      {
        label: 'Superintendencia de Pensiones — Traspaso a otra AFP',
        url: 'https://www.spensiones.cl/portal/institucional/594/w3-propertyvalue-9915.html',
      },
      {
        label: 'Compendio de Pensiones — Traspasos por Internet',
        url: 'https://www.spensiones.cl/portal/compendio/596/w3-propertyvalue-10415.html',
      },
      {
        label: 'Compendio de Pensiones — Formulario Orden de Traspaso Irrevocable',
        url: 'https://www.spensiones.cl/portal/compendio/596/w3-propertyvalue-3742.html',
      },
      {
        label: 'Compendio de Pensiones — Canje de Traspasos',
        url: 'https://www.spensiones.cl/portal/compendio/596/w3-propertyvalue-3732.html',
      },
      {
        label: 'Superintendencia de Pensiones — Licitación para nuevos afiliados 2025–2027',
        url: 'https://www.spensiones.cl/portal/institucional/594/w3-article-16714.html',
      },
      {
        label: 'Superintendencia de Pensiones — Infórmate y Decide',
        url: 'https://www.spensiones.cl/infoydec',
      },
      {
        label: 'Superintendencia de Pensiones — Régimen de Inversión de los Fondos Generacionales',
        url: 'https://www.spensiones.cl/portal/institucional/594/w3-article-17131.html',
      },
    ],
    content: `<p class="article-lead">Para cambiarte de AFP en Chile, solicita el traspaso en la <strong>AFP a la que quieres llegar</strong>, por internet o en una sucursal. El trámite es gratuito y no tienes que retirar ni depositar tus ahorros: las administradoras se transfieren el saldo. Firmar la orden no significa que el dinero se mueva ese día. Si la aceptan, la fecha de la firma determina en qué parte del mes siguiente se traspasan los fondos.</p>
<p>Esta guía sigue las instrucciones de la Superintendencia de Pensiones (SP), revisadas al 18 de noviembre de 2026. El calendario de abajo sirve para una orden aceptada. Si recién entraste al sistema por licitación, tienes una solicitud de pensión en curso o quieres mover también el APV, revisa esas condiciones antes de confirmar.</p>

<h2>Antes de firmar: ¿puedes cambiarte ahora?</h2>
<p>Si ya estás afiliado, por regla general puedes elegir otra administradora sin esperar una fecha anual. La excepción que conviene revisar primero es la permanencia por licitación de nuevos afiliados. Para quienes ingresan por primera vez al sistema entre el <strong>1 de octubre de 2025 y el 30 de septiembre de 2027</strong>, la AFP adjudicataria es AFP Uno. La permanencia general es de <strong>24 meses</strong>. No confundas el término de la licitación con el término de tu permanencia: revisa tu fecha de ingreso. Según la <a href="https://www.spensiones.cl/portal/institucional/594/w3-article-16714.html">Superintendencia de Pensiones</a>, puedes cambiarte antes si la adjudicataria sube su comisión o si otra AFP ofrece una inferior.</p>
<p>Volver a trabajar después de un período sin cotizar no es lo mismo que entrar por primera vez. Si tienes dudas sobre tu AFP actual o sobre el inicio de tu permanencia, confirma esos antecedentes con la administradora antes de iniciar la orden. Tener una AFP de destino escogida no levanta por sí solo una restricción de entrada.</p>

<h2>Cómo pedir el cambio por internet o en sucursal</h2>
<h3>Por internet: empieza en el sitio de la AFP de destino</h3>
<ol class="steps">
<li><strong>Entra al canal oficial de la AFP elegida.</strong> Busca el trámite de incorporación o traspaso. PreviRed no es el lugar para firmar la orden. Evita enlaces de anuncios o mensajes que no puedas verificar desde el sitio de la administradora.</li>
<li><strong>Identifícate con la opción que ofrezca ese canal.</strong> El <a href="https://www.spensiones.cl/portal/compendio/596/w3-propertyvalue-10415.html">Compendio de la SP sobre traspasos por internet</a> permite mecanismos remotos que pueden incluir ClaveÚnica. La ficha de la SP también describe la Clave de Seguridad para Traspaso de tu AFP actual. No des por hecho que tu clave normal de acceso sirve ni que debes ir a una oficina si el portal te ofrece otra forma de validarte.</li>
<li><strong>Revisa las cuentas y el fondo de destino.</strong> Lee qué se moverá, qué quedará en la AFP de origen y los datos de contacto que usará la nueva entidad. Si tienes más de un empleador o cambiaste de trabajo hace poco, comprueba también los antecedentes laborales que aparezcan.</li>
<li><strong>Lee el resumen y confirma la orden.</strong> Guarda la copia o comprobante que te entregue la AFP y anota el día de la firma. Si la sesión se cerró sin confirmación, consulta el estado de la solicitud antes de firmar otra.</li>
</ol>
<h3>En sucursal: lleva tu cédula a la AFP a la que quieres llegar</h3>
<p>En la sucursal de destino se suscribe la Orden de Traspaso. La <a href="https://www.spensiones.cl/portal/institucional/594/w3-propertyvalue-9915.html">ficha de traspaso de la SP</a> indica que en el trámite presencial también se firma un documento informativo sobre el costo de administración y una declaración jurada sobre la prohibición de compensación económica, y se adjunta una copia de la cédula. Pide copia de lo firmado y verifica que la orden recoja los fondos que elegiste. No necesitas pagarle a un intermediario ni aceptar regalos por trasladarte.</p>
<p>Nunca compartas contraseñas ni códigos de verificación con alguien que te esté ofreciendo el cambio. Si te llega un aviso de traspaso que no reconoces, contacta por sus canales oficiales a la AFP que figura en el aviso, pide que revise el caso y guarda el número de atención. No respondas al mensaje con una foto de tu cédula.</p>

<h2>Cuánto demora: la afiliación y el movimiento del saldo tienen fechas distintas</h2>
<p>El <a href="https://www.spensiones.cl/portal/compendio/596/w3-propertyvalue-3732.html">calendario de canje del Compendio de Pensiones</a> fija dos fechas de traspaso de fondos para las órdenes aceptadas:</p>
<table>
<thead><tr><th scope="col">Día en que firmas la orden</th><th scope="col">Día en que se traspasan los fondos</th></tr></thead>
<tbody>
<tr><td>Del 1 al 15 del mes</td><td>Día 1 del mes siguiente</td></tr>
<tr><td>Del 16 al último día del mes</td><td>Día 15 del mes siguiente</td></tr>
</tbody>
</table>
<p>Si el día previsto para mover los fondos cae en sábado, domingo o festivo, el canje pasa al día hábil siguiente. La <strong>afiliación</strong>, en cambio, rige desde el <strong>primer día del mes en que se traspasan los fondos</strong>, según el <a href="https://www.spensiones.cl/portal/compendio/596/w3-propertyvalue-3742.html">formulario oficial de la orden</a>. Por eso, si firmas el 16 de noviembre y aceptan la orden, estarás afiliado a la nueva AFP desde el 1 de diciembre, aunque el canje corresponda al 15 de diciembre o al hábil siguiente si aplica. No cuentes un número fijo de días desde que hiciste clic.</p>
<p>La AFP de destino debe comunicarte si aceptó la orden o si quedó nula, e indicarte desde cuándo estarás incorporado si procede. Omitir el fondo de destino de la cuenta obligatoria es un ejemplo de nulidad indicado en el formulario. Si pasa la fecha esperada y solo tienes un comprobante de ingreso, pide el estado de la orden y el motivo de cualquier rechazo antes de volver a solicitar el cambio.</p>
<p>El corte tiene un efecto concreto: si firmas el 15 y tu colega el 16 del mismo mes, pueden quedar afiliados a sus nuevas AFP desde la misma fecha, pero ver el abono de sus ahorros en fechas distintas. Toma como referencia tu orden aceptada, no el día en que alguien más vio sus fondos en la cartola.</p>

<h2>Qué se mueve con el traspaso y qué debes elegir</h2>
<p>El saldo de cotizaciones obligatorias se mueve completo. Cambiar de AFP significa cambiar quién administra ese ahorro; cambiar de multifondo significa cambiar cómo se invierte. Puedes mantener el tipo de fondo que ya tenías si corresponde a tu situación. Si tu saldo está repartido y quieres alterar esa distribución, comprueba el destino de cada parte antes de confirmar. Un saldo mostrado en pesos en dos cartolas de fechas distintas no es una comparación directa: primero identifica el movimiento de traspaso y su fecha, en vez de leer cualquier diferencia como un cobro por cambiarte.</p>
<p>Si tienes <strong>APV o Cuenta 2</strong>, no supongas que se moverán junto con el saldo obligatorio. Las reglas del <a href="https://www.spensiones.cl/portal/compendio/596/w3-propertyvalue-10415.html">traspaso electrónico</a> permiten seleccionar cuentas y, cuando corresponde, mover parte del saldo. Revisa qué aparece marcado y contrasta las comisiones de esos productos por separado. Si pensabas retirar dinero de la Cuenta 2 y eliges traspasarla, consulta antes la disponibilidad: el formulario prevé una restricción temporal de retiro para recursos voluntarios incluidos en la orden.</p>
<p>En 2026 rigen los multifondos A a E. La SP publicó el <a href="https://www.spensiones.cl/portal/institucional/594/w3-article-17131.html">régimen de los Fondos Generacionales</a> que los reemplazará desde el <strong>1 de abril de 2027</strong>. Esa transición no es lo mismo que pedir hoy un cambio de administradora. Si estás cerca de pensionarte, consulta qué opciones de fondo admite tu situación y coordina las fechas: el formulario oficial indica que una solicitud de pensión firmada en el mismo mes que la orden anula el traspaso.</p>

<h2>Qué mirar en tu primera liquidación después del cambio</h2>
<p>Si trabajas con contrato, <strong>la AFP nueva avisa al empleador</strong> desde qué mes corresponde pagarle las cotizaciones. La copia de tu orden no sustituye ese aviso. Cuando se procese la remuneración de ese período, revisa la AFP que figura en tu liquidación y, por separado, comprueba en la cartola que se haya acreditado el pago. La liquidación muestra lo descontado; la cartola permite verificar que llegó a la cuenta. Fíjate en el mes de remuneración y no solo en el día en que se pagó la cotización.</p>
<p>Descargar una cartola de la AFP de origen antes de firmar te deja un respaldo para cotejar el saldo y los períodos ya pagados. Si falta un abono después del cambio, anota el mes, guarda la liquidación y pregunta a la AFP de destino con qué administradora corresponde revisar el pago. Si tienes más de un empleador, identifica cuál de ellos hizo el descuento: no basta con comprobar que llegó una de las cotizaciones. No vuelvas a pagar por tu cuenta una cotización descontada sin aclarar primero qué pasó.</p>
<p>Si cotizas sin empleador, no esperes a que te llegue una liquidación para revisar el cambio. Usa la fecha de incorporación que informó la AFP de destino y conserva los comprobantes de tus propios pagos. Si tus cotizaciones se determinan en la Operación Renta, consulta a la AFP por el período que quieres revisar: el calendario de la tabla indica cuándo se mueve el saldo, no cuándo se abonarán las cotizaciones de tu declaración anual.</p>

<h2>Cómo comparar antes de elegir, sin confundir sueldo con pensión</h2>
<p>Toma la <strong>remuneración imponible</strong> de tu liquidación, no el líquido que recibiste en el banco, y usa el <a href="/calculadoras/calculadora-comparador-afp">comparador de AFP de CalculaChile</a> para estimar la diferencia de comisión. Si tu imponible cambia según el mes, prueba más de una liquidación representativa en vez de proyectar el último descuento a todo el año. La comisión afecta tu sueldo líquido: pagar menos por administración no significa que la diferencia se deposite en tu cuenta ni que tu pensión suba automáticamente.</p>
<p>En <a href="https://www.spensiones.cl/infoydec">Infórmate y Decide</a> puedes contrastar comisiones, rentabilidad real para el mismo fondo y período, y calidad de servicio. La rentabilidad pasada no asegura la futura. Si usas con frecuencia un canal de atención o estás preparando un trámite de pensión, comprueba cómo lo atendería la AFP elegida, además de mirar cuánto cobra.</p>
<p>Si todavía no eliges destino, parte por la <a href="/blog/comparativa-comisiones-afp-2026">comparativa de comisiones AFP</a> y confirma las tasas actuales en la SP. Si ya decidiste, guarda la orden y marca el mes de la primera cotización que tendrás que verificar. Para profundizar, consulta la <a href="/guias/afp-pension-chile">guía de AFP y pensiones en Chile</a>. Esta información orienta el trámite general y no reemplaza la confirmación de tu AFP para un caso particular.</p>`,
  },
  {
    slug: 'comparativa-comisiones-afp-2026',
    embedCalculatorId: 'comparador-afp',
    title: 'Comisiones AFP 2027 en Chile: tabla de las 7 AFP',
    seoTitle: 'Comisiones AFP 2026 Chile: la más barata y la más cara',
    seoDescription:
      'Compara las comisiones AFP 2026 en Chile. Revisa cuál AFP cobra menos, cuál cobra más y cuánto impacta en tu sueldo líquido.',
    description:
      'Análisis de las 7 AFP en 2026: comisión, rentabilidad histórica y SIS. Cuánto ahorras al año cambiándote de AFP cara a la más barata.',
    date: '2026-05-16',
    updatedAt: '2026-12-30',
    category: 'previsional',
    readingTime: 15,
    relatedGuia: 'afp-mas-barata-comisiones-chile',
    keywords: [
      'comisión AFP 2026',
      'cambiar de AFP',
      'AFP Uno 0.46%',
      'AFP Modelo 0.58%',
      'rentabilidad AFP',
      'tope imponible AFP',
      'tasa AFP 10%',
      'AFP más barata Chile',
      'AFP más cara Chile',
      'comisiones AFP 2026 Chile',
    ],
    relatedCalculators: [
      'calculadora-comparador-afp',
      'calculadora-sueldo-liquido',
      'calculadora-cotizacion-independientes',
    ],
    faq: [
      {
        question: '¿Cuál es la AFP más barata en Chile 2026?',
        answer:
          'En julio de 2026, AFP Uno cobra la comisión más baja sobre la remuneración imponible: 0,46%. Le sigue AFP Modelo con 0,58%. La más alta es AFP Provida con 1,45%. Para una remuneración imponible de $1.000.000 bajo el tope, la diferencia entre Uno y Provida es $9.900 mensuales.',
      },
      {
        question: '¿Cuál es la AFP más cara en Chile?',
        answer:
          'En julio de 2026, AFP Provida cobra 1,45% de la remuneración imponible; Capital y Cuprum cobran 1,44%. La comisión reduce el sueldo líquido, mientras el 10% obligatorio se deposita en la cuenta individual. No corresponde capitalizar automáticamente la diferencia de comisión como una pérdida de pensión, porque no se descuenta del 10% ahorrado.',
      },
      {
        question: '¿Conviene cambiarse de AFP por comisión?',
        answer:
          'Una comisión menor aumenta el líquido con un ahorro conocido, pero no basta para decidir. Compara comisión, rentabilidad real del mismo fondo y período, calidad de servicio y tu situación previsional. La rentabilidad futura no está garantizada y se aplica al saldo acumulado, mientras la comisión se aplica a la remuneración imponible mensual.',
      },
      {
        question: '¿Cómo me cambio de AFP en Chile?',
        answer:
          'El trámite es gratuito y se realiza con la AFP de destino, no en PreviRed. Puedes suscribir la Orden de Traspaso en el portal de destino con la autenticación que ofrezca o presencialmente en una sucursal. Después conviene verificar que las cotizaciones ingresen correctamente.',
      },
    ],
    content: `<p class="article-lead">Elegir AFP no es escoger entre siete cuentas idénticas. La comisión afecta el sueldo líquido de forma conocida; la rentabilidad afecta un saldo acumulado mucho mayor, pero es variable; y la calidad de servicio importa al pedir certificados, resolver rezagos o pensionarse. Esta comparación usa tasas oficiales de julio de 2026 y no promete cuál administradora tendrá mejores resultados futuros.</p>

<h2>Comisiones AFP vigentes en julio de 2026</h2>
<p>La comisión por depósito de cotizaciones se aplica como porcentaje de la remuneración imponible mensual. Se descuenta junto con el 10% obligatorio, pero tiene un destino diferente: el 10% se abona a la cuenta individual y la comisión remunera a la administradora.</p>
<table><thead><tr><th>AFP</th><th>Comisión</th><th>10% + comisión</th><th>Comisión sobre $1.000.000</th></tr></thead><tbody><tr><td><strong>Uno</strong></td><td>0,46%</td><td>10,46%</td><td>$4.600</td></tr><tr><td>Modelo</td><td>0,58%</td><td>10,58%</td><td>$5.800</td></tr><tr><td>Planvital</td><td>1,16%</td><td>11,16%</td><td>$11.600</td></tr><tr><td>Habitat</td><td>1,27%</td><td>11,27%</td><td>$12.700</td></tr><tr><td>Capital</td><td>1,44%</td><td>11,44%</td><td>$14.400</td></tr><tr><td>Cuprum</td><td>1,44%</td><td>11,44%</td><td>$14.400</td></tr><tr><td><strong>Provida</strong></td><td>1,45%</td><td>11,45%</td><td>$14.500</td></tr></tbody></table>
<p>La diferencia máxima es 0,99 puntos porcentuales. Con una remuneración imponible de $1.000.000, Uno cobra $9.900 menos al mes que Provida: $118.800 en doce meses si la remuneración y las tasas no cambian. Esa cifra no equivale a un sueldo extra; representa 11,88% de un sueldo de $1.000.000.</p>
<aside class="callout callout--warning"><span class="callout__icon" aria-hidden="true">⚠️</span><div class="callout__body"><strong>Fecha de corte</strong><p>Las AFP pueden modificar comisiones bajo reglas de aviso. Esta tabla fue comprobada el 13 de julio de 2026. Para una decisión posterior, consulta el comparador vigente de la Superintendencia.</p></div></aside>

<h2>Qué reduce el líquido y qué aumenta el ahorro</h2>
<p>Con imponible de $1.000.000 en Uno, se descuentan $100.000 para la cuenta obligatoria y $4.600 de comisión. En Provida se depositan igualmente $100.000 y se cobran $14.500. Cambiar a una comisión menor mejora el líquido, pero no deposita automáticamente la diferencia en la cuenta previsional.</p>
<p>Por eso es incorrecto afirmar que una comisión alta, capitalizada por treinta años, se transforma directamente en varios millones menos de pensión. Solo existiría capitalización de la diferencia si la persona ahorra o invierte ese mayor líquido. La pensión también depende de saldo inicial, cotizaciones, lagunas, rentabilidad, edad, remuneraciones, beneficiarios y modalidad.</p>

<h2>Ejemplos de ahorro por comisión</h2>
<div class="numeric-example"><div class="numeric-example__title">Pasar de Capital a Uno con imponible de $1.500.000</div><ul><li>Capital 1,44%: $21.600 al mes</li><li>Uno 0,46%: $6.900 al mes</li><li>Diferencia mensual: $14.700</li><li>Diferencia anual constante: $176.400</li></ul><span class="total">Mayor líquido anual estimado: $176.400</span></div>
<div class="numeric-example"><div class="numeric-example__title">Pasar de Habitat a Modelo con imponible de $800.000</div><ul><li>Habitat 1,27%: $10.160</li><li>Modelo 0,58%: $4.640</li><li>Diferencia mensual: $5.520</li><li>Diferencia anual: $66.240</li></ul><span class="total">Supone 12 meses con igual imponible</span></div>
<p>No proyectes una cifra nominal por treinta años como si fuera poder de compra actual. Remuneración, topes, empleo y comisiones cambian. El ahorro mensual verificable es más útil que una suma futura sin supuestos explícitos.</p>

<h2>Comisión y rentabilidad actúan sobre bases distintas</h2>
<p>La comisión mensual se aplica a la remuneración imponible. La rentabilidad se aplica al saldo del fondo, que puede ser mucho mayor que un sueldo. Una diferencia pequeña y sostenida de rentabilidad puede superar el ahorro de comisión para alguien con saldo alto; para quien recién comienza, la comisión pesa relativamente más en su flujo mensual.</p>
<p>Esto no permite escoger mirando la AFP que ganó el último año. La Superintendencia advierte que la rentabilidad es variable y nada garantiza que los resultados pasados se repitan. La comparación debe usar el <strong>mismo tipo de fondo y el mismo período</strong>, preferentemente plazos largos y rentabilidad real.</p>
<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">ℹ️</span><div class="callout__body"><strong>Evita rankings de un mes</strong><p>Una AFP puede encabezar un fondo durante un período y quedar detrás en otro. Cambiarse persiguiendo el último resultado no controla el retorno futuro.</p></div></aside>

<h2>Qué mirar además del precio</h2>
<ul><li><strong>Rentabilidad real:</strong> mismo fondo, período y fuente oficial.</li><li><strong>Calidad de servicio:</strong> tiempos de respuesta, canales, reclamos y disponibilidad.</li><li><strong>Trámites próximos:</strong> APV, pensión, certificados, beneficiarios, rezagos o cobranza.</li><li><strong>Seguridad:</strong> autenticación, alertas y manejo de solicitudes.</li><li><strong>Saldo y horizonte:</strong> cambian la importancia relativa de costo y rentabilidad.</li><li><strong>Fondo elegido:</strong> cambiar de AFP no equivale a cambiar de tipo de fondo.</li></ul>
<p>La herramienta <a href="https://www.spensiones.cl/infoydec" target="_blank" rel="noopener">Infórmate y Decide</a> reúne costo, rentabilidad y calidad de servicio. Es mejor base que publicidad, recomendaciones de vendedores o capturas de redes sociales.</p>

<h2>Tope imponible y sueldos altos</h2>
<p>En 2026 el tope para pensión es 90 UF mensuales. La comisión se calcula hasta esa base, cuyo equivalente en pesos depende de la UF del período. Dos trabajadores sobre el tope pagan la misma comisión absoluta en una AFP durante ese mes, aunque sus remuneraciones totales sean distintas.</p>
<p>El Seguro de Cesantía usa un tope diferente de 135,2 UF, pero no cambia la comisión AFP. Revisa la <a href="/blog/tope-imponible-2026">guía de topes imponibles</a> antes de aplicar una cifra en pesos fija durante todo el año.</p>

<h2>El SIS no sirve para ordenar las AFP</h2>
<p>El Seguro de Invalidez y Sobrevivencia fue 1,62% de la remuneración imponible entre abril y junio de 2026 y 2,00% en julio. Desde agosto de 2026 la tasa es 1,78%, financiada dentro de la cotización del Seguro Social de cargo del empleador. En trabajadores dependientes no es un descuento adicional, no varía según la AFP y no debe sumarse a la comisión descontada al trabajador ni presentarse como ventaja comercial.</p>
<p>Para independientes y cotizantes voluntarios el financiamiento y período pueden diferir. No extrapoles la liquidación de un dependiente a una boleta de honorarios u Operación Renta.</p>

<h2>Cómo se relaciona con la reforma previsional</h2>
<p>La nueva cotización de cargo del empleador no reemplazó el 10% ni la comisión que paga el trabajador. Entre agosto de 2025 y julio de 2026 el aporte adicional es 1%: 0,1% se destina a la cuenta individual y 0,9% al Fondo Autónomo de Protección Previsional. El calendario aumenta gradualmente la cotización patronal en los años siguientes.</p>
<p>Ese 1% no convierte una AFP cara en barata y tampoco se suma completo al saldo administrado por la AFP. Para comparar administradoras sigue usándose la comisión sobre remuneración imponible publicada por la Superintendencia. En la liquidación, además, el aporte es costo del empleador: descontarlo del líquido del trabajador sería improcedente.</p>
<p>La reforma también incorpora prestaciones y mecanismos del Seguro Social que dependen de historia de cotizaciones y requisitos propios. No deben atribuirse a la rentabilidad o servicio de una AFP particular. Si una publicidad mezcla comisión, PGU, beneficio por años cotizados y aporte patronal en una sola proyección, separa cada componente y comprueba su fuente.</p>

<h2>Nuevos afiliados desde octubre de 2025</h2>
<p>Quienes ingresan por primera vez al sistema entre el 1 de octubre de 2025 y el 30 de septiembre de 2027 deben afiliarse a AFP Uno, adjudicataria de la licitación con 0,46%, y permanecer 24 meses. La obligación se suspende si la AFP aumenta la comisión o aparece otra con una comisión menor, bajo las condiciones legales.</p>
<p>La restricción no obliga a afiliados antiguos a trasladarse. Tampoco significa que la autoridad haya declarado a Uno como la de mayor rentabilidad: la licitación de nuevos afiliados se relaciona con la comisión.</p>

<h2>Cómo cambiarse realmente de AFP</h2>
<p>El cambio se solicita en la AFP de destino, no en PreviRed. En nuestra <a href="/blog/cambio-afp-2026-como-hacerlo">guía paso a paso para cambiarte de AFP</a> puedes revisar las formas de identificarte, el calendario de traspaso y cómo comprobar el primer pago de cotizaciones después del cambio.</p>
<p>El traspaso es gratuito. No entregues claves a vendedores ni aceptes regalos o pagos por cambiarte: la orden incorpora una declaración sobre prohibición de compensación económica. Confirma siempre que estás en un dominio oficial.</p>

<h2>Qué ocurre con el saldo</h2>
<p>El saldo obligatorio se transfiere entre administradoras dentro del sistema. Cambiar de AFP no es retirar fondos ni reinicia la historia previsional. Descarga cartolas antes y después para comprobar saldo, bonos, cotizaciones y posibles rezagos.</p>
<p>AFP y fondo son decisiones diferentes. Puedes mantener el tipo de fondo al trasladarte o realizar otra operación bajo las reglas vigentes. No hagas ambos cambios simultáneamente sin entender cuál explica una eventual diferencia.</p>

<h2>Checklist para decidir sin promesas</h2>
<ol class="steps"><li>Confirma tu remuneración imponible y si alcanza el tope.</li><li>Calcula comisión mensual actual y alternativa.</li><li>Compara rentabilidad real del mismo fondo en varios períodos.</li><li>Revisa calidad de servicio y reclamos oficiales.</li><li>Considera saldo, horizonte y trámites próximos.</li><li>Verifica restricciones de nuevo afiliado.</li><li>Descarga cartola y revisa cotizaciones impagas o rezagos.</li><li>Tramita solo por un canal oficial.</li><li>Comprueba la acreditación posterior.</li></ol>

<h2>Errores frecuentes</h2>
<ul><li>Confundir comisión obligatoria con comisión de APV o Cuenta 2.</li><li>Decir que la diferencia de comisión entra a la cuenta individual.</li><li>Comparar rentabilidad de fondos o períodos distintos.</li><li>Prometer que la más barata siempre dará mejor pensión.</li><li>Proyectar treinta años sin inflación ni cambios de tasas.</li><li>Tramitar el cambio en una plataforma que no corresponde.</li><li>Sumar SIS al descuento del dependiente.</li><li>No verificar el primer pago después del traspaso.</li></ul>

<p>Calcula la diferencia de líquido con la <a href="/calculadoras/calculadora-comparador-afp">comparadora de AFP</a> y revisa el efecto en la <a href="/calculadoras/calculadora-sueldo-liquido">calculadora de sueldo líquido</a>. Para contrastar comisiones, rentabilidad y servicio con una metodología de decisión, consulta la <a href="/guias/afp-mas-barata-comisiones-chile">guía para elegir AFP por comisiones</a>. La herramienta estima costos; no predice rentabilidad ni recomienda una administradora.</p>

<h2>Fuentes consultadas</h2>
<p>Contenido verificado al 13 de julio de 2026 con la tabla de <a href="https://www.spensiones.cl/portal/institucional/594/w3-propertyvalue-9893.html" target="_blank" rel="noopener">comisiones y SIS de la Superintendencia de Pensiones</a>, su comparador <a href="https://www.spensiones.cl/infoydec" target="_blank" rel="noopener">Infórmate y Decide</a>, las instrucciones oficiales para el <a href="https://www.spensiones.cl/portal/institucional/594/w3-propertyvalue-9915.html" target="_blank" rel="noopener">traspaso a otra AFP</a> y el calendario de <a href="https://www.spensiones.cl/portal/institucional/594/w3-propertyvalue-10906.html" target="_blank" rel="noopener">cotización de cargo del empleador</a>. Las opiniones de foros se usaron para identificar dudas sobre claves, vendedores y rentabilidad reciente; ninguna se usó para recomendar una AFP.</p>`,
  },
  {
    slug: 'plusvalia-dfl2-vs-comun-chile',
    embedCalculatorId: 'plusvalia',
    title: 'Plusvalía DFL2 vs común: ¿cuándo pagas impuesto al vender?',
    description:
      'Cómo tributa la ganancia al vender un inmueble en Chile: requisitos del cupo vitalicio de 8.000 UF, costo reajustado, mejoras y diferencias reales del DFL2.',
    date: '2026-05-16',
    updatedAt: '2026-07-13',
    category: 'vivienda',
    readingTime: 16,
    relatedGuia: 'comprar-vivienda-chile',
    keywords: [
      'plusvalía DFL2',
      'plusvalía vivienda común',
      'mayor valor enajenación inmueble',
      'art 17 N°8 LIR',
      'ley 21.210 plusvalía',
      'exención 8000 UF',
      'impuesto único 10%',
    ],
    relatedCalculators: [
      'calculadora-plusvalia',
      'calculadora-credito-hipotecario',
      'calculadora-contribuciones',
    ],
    content: `<p>Vender una propiedad por más de lo que costó no significa, por sí solo, que el impuesto sea el 10% de la diferencia ni que una vivienda DFL2 quede automáticamente exenta. En Chile, el resultado depende de <strong>quién vende, cuándo adquirió y vendió, a quién se la vende, cómo determinó el costo tributario y cuánto del cupo vitalicio de 8.000 UF ya utilizó</strong>. El régimen principal está en el artículo 17 N° 8 letra b) de la Ley sobre Impuesto a la Renta (LIR).</p>

<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">ℹ️</span><div class="callout__body"><strong>Lo esencial antes de calcular</strong><p>El DFL2 no crea una exención especial para la ganancia de la venta. Una persona natural que cumple los requisitos puede tratar hasta 8.000 UF de mayor valor acumulado como ingreso no renta, sea el inmueble DFL2 o no. El exceso no siempre paga obligatoriamente 10%: bajo las condiciones legales puede existir una elección entre Impuesto Global Complementario e impuesto único sustitutivo de 10%.</p></div></aside>

<h2>Qué es el mayor valor tributario</h2>
<p>En conversación cotidiana se llama plusvalía a la diferencia entre el precio de compra y el precio de venta. Para impuestos, esa resta es incompleta. El <strong>mayor valor</strong> se obtiene comparando el precio de enajenación con el costo tributario reconocido: valor de adquisición reajustado y, cuando corresponde, mejoras que aumentaron el valor del inmueble, fueron incorporadas a él y cumplen las exigencias de respaldo e información del SII.</p>
<p>El reajuste importa especialmente si la propiedad se mantuvo durante años. Comparar $100 millones pagados una década atrás con $180 millones recibidos hoy exagera la ganancia real, porque omite inflación. Tampoco deben restarse sin análisis todos los gastos de una remodelación: una boleta o factura ayuda a probar el desembolso, pero no convierte automáticamente una reparación, decoración o mantención en mejora aceptada para el costo tributario.</p>

<div class="numeric-example"><div class="numeric-example__title">Ejemplo pedagógico de costo tributario</div><ul><li>Precio de venta: $180.000.000.</li><li>Precio histórico de compra: $100.000.000.</li><li>Costo de adquisición reajustado, supuesto para el ejemplo: $132.000.000.</li><li>Mejoras aceptadas y reajustadas, supuesto: $8.000.000.</li><li>Mayor valor preliminar: $180.000.000 − $140.000.000 = $40.000.000.</li></ul><span class="total">La base no sería la diferencia bruta de $80 millones</span></div>
<p>Este ejemplo no reemplaza el cálculo del SII: el período exacto de reajuste, el valor de las mejoras y el tratamiento de gastos deben acreditarse con los antecedentes de la operación.</p>

<h2>Quién puede usar el cupo de 8.000 UF</h2>
<p>El beneficio no está reservado a una “vivienda principal” ni depende de que el inmueble tenga recepción DFL2. Según la guía de Operación Renta del SII, puede aplicar a la enajenación de bienes raíces situados en Chile efectuada por una <strong>persona natural domiciliada o residente en Chile</strong>, siempre que se cumplan las condiciones legales. Entre ellas, el inmueble no debe estar asignado a una empresa individual que determine renta efectiva y la venta no debe realizarse a una parte relacionada en los términos del artículo 17 N° 8.</p>
<p>También se revisa el tiempo entre adquisición y venta:</p>
<ul>
<li>Debe transcurrir <strong>más de un año</strong> para terrenos, casas, departamentos, oficinas y otros inmuebles en el caso general.</li>
<li>El plazo aumenta a <strong>más de cuatro años</strong> cuando se trata de subdivisión de terrenos urbanos o rurales o de venta de edificios por pisos o departamentos, según los supuestos definidos por la ley.</li>
<li>Una venta anticipada no se arregla llamando DFL2 al inmueble: cambia el tratamiento del mayor valor y requiere revisar la tributación aplicable.</li>
</ul>
<p>La relación con el comprador es otro filtro. El asistente del SII menciona, entre otros, ventas al cónyuge o conviviente civil, ascendientes y descendientes, además de operaciones con sociedades en las que existe participación o relación legal. Una compraventa dentro de la familia o con una empresa propia, por tanto, no debe simularse con la regla general de un tercero independiente.</p>

<aside class="callout callout--warning"><span class="callout__icon" aria-hidden="true">⚠️</span><div class="callout__body"><strong>La fecha de adquisición puede cambiar el régimen</strong><p>El asistente de Renta 2026 del SII encuadra esta regla para inmuebles adquiridos desde el 1 de enero de 2004. Los adquiridos antes de esa fecha tienen normas transitorias y alternativas históricas que no conviene resumir con una fórmula automática. Si la escritura es anterior a 2004, revisa el caso con el SII o un asesor tributario antes de prometer una exención.</p></div></aside>

<h2>Cómo funciona el límite vitalicio de 8.000 UF</h2>
<p>Las 8.000 UF son un <strong>límite acumulado durante la vida del contribuyente</strong>, considerando todas las ventas que usaron el beneficio. No son 8.000 UF por propiedad, por año, por matrimonio ni por declaración. El SII mantiene información de los mayores valores declarados, pero el vendedor debe comprobar que los datos y el remanente sean correctos.</p>
<p>Para el Año Tributario 2026, correspondiente a operaciones e ingresos del año comercial 2025, el SII informó como referencia que 8.000 UF al 31 de diciembre de 2025 equivalían a <strong>$317.823.680</strong>. Esa cifra en pesos no sirve como valor fijo para ventas futuras: la conversión se determina con la UF que corresponda conforme a las instrucciones del año de la operación.</p>

<div class="numeric-example"><div class="numeric-example__title">Tres ventas y un solo cupo</div><ul><li>Primera venta: mayor valor tributario de 2.500 UF; remanente, 5.500 UF.</li><li>Segunda venta: mayor valor tributario de 4.000 UF; remanente, 1.500 UF.</li><li>Tercera venta: mayor valor tributario de 2.200 UF.</li><li>Parte cubierta por el remanente: 1.500 UF.</li><li>Exceso potencialmente afecto: 700 UF.</li></ul><span class="total">El análisis tributario se concentra en el exceso de 700 UF</span></div>
<p>Incluso en este ejemplo hay que verificar que las tres ventas cumplan plazos, independencia entre las partes y las demás condiciones. Si una operación no entra al régimen, no basta con ubicarla cronológicamente dentro del cupo.</p>

<h2>¿El exceso siempre paga impuesto único de 10%?</h2>
<p>No. Para la persona natural que cumple el régimen, el mayor valor que supera el saldo de 8.000 UF puede quedar afecto al <strong>Impuesto Global Complementario</strong> o, si se cumplen las condiciones, al <strong>impuesto único y sustitutivo de 10%</strong>. La elección y el momento en que se reconoce el ingreso dependen de la forma de pago y de las instrucciones de la Operación Renta correspondiente.</p>
<p>Decir “toda venta paga 10%” produce dos errores opuestos: puede cobrar impuesto sobre una parte cubierta por el cupo, o puede ocultar que una venta a relacionado, una operación empresarial o una enajenación que no respetó el plazo tiene otra tributación. La tasa tampoco debe aplicarse sobre el precio total, sino sobre el mayor valor afecto correctamente determinado.</p>

<h2>DFL2 versus propiedad común: la diferencia real</h2>
<p>El Decreto con Fuerza de Ley N° 2 de 1959 establece beneficios para viviendas económicas de hasta 140 m² que cumplen sus requisitos y cuya calidad consta en los antecedentes del inmueble. Esos beneficios no sustituyen el artículo 17 N° 8 de la LIR al vender.</p>
<table>
<thead><tr><th>Pregunta</th><th>Propiedad común</th><th>Vivienda DFL2 elegible</th></tr></thead>
<tbody>
<tr><td>¿Tiene cupo especial de plusvalía?</td><td>No; puede usar la regla general si cumple.</td><td>No; usa la misma regla general si cumple.</td></tr>
<tr><td>¿Las 8.000 UF son solo para vivienda?</td><td>No necesariamente; la norma cubre bienes raíces situados en Chile bajo sus requisitos.</td><td>Tampoco; la calidad DFL2 no crea el cupo.</td></tr>
<tr><td>¿El arriendo tiene el mismo tratamiento?</td><td>La renta se declara según las reglas generales.</td><td>Una persona natural puede mantener el beneficio de renta para un máximo de dos viviendas DFL2 elegibles, normalmente las más antiguas.</td></tr>
<tr><td>¿Contribuciones y herencia son siempre gratis?</td><td>No.</td><td>No debe afirmarse así: los beneficios dependen de requisitos, antigüedad, titular y normas específicas.</td></tr>
</tbody>
</table>
<p>Desde las modificaciones asociadas a la Ley 21.420, la exención por rentas de arrendamiento DFL2 está limitada para personas naturales a dos viviendas elegibles. El SII señala que se consideran las de adquisición más antigua. Esa ventaja de arriendo es distinta del impuesto al vender: una persona puede tener renta DFL2 exenta y, años después, generar un mayor valor afecto si agotó las 8.000 UF o incumple otra condición.</p>

<h2>Qué cambia si vende una sociedad</h2>
<p>Una SpA, sociedad limitada u otra persona jurídica <strong>no usa el cupo personal de 8.000 UF</strong>. La utilidad entra al régimen tributario de la empresa y su carga final depende, entre otros factores, del régimen de renta, los créditos asociados y la forma en que los propietarios retiren o distribuyan resultados. Por eso no existe un porcentaje total universal que pueda reemplazar la contabilidad de la sociedad.</p>
<p>También merece revisión una propiedad comprada personalmente pero explotada o asignada a una empresa individual. La titularidad inscrita no es el único dato: el tratamiento contable y tributario puede sacar la operación del supuesto pensado para una persona natural ajena a actividad empresarial.</p>

<h2>Documentos que conviene ordenar antes de publicar o firmar</h2>
<ol class="steps">
<li><strong>Escritura de adquisición e inscripción:</strong> permiten probar fecha, precio, titularidad y calidad del inmueble.</li>
<li><strong>Escritura o borrador de venta:</strong> identifica precio, comprador, pagos en cuotas y posibles relaciones entre las partes.</li>
<li><strong>Antecedentes de mejoras:</strong> permisos, recepciones, contratos, comprobantes tributarios y pagos. Una carpeta de facturas sin vínculo con una mejora incorporada puede ser insuficiente.</li>
<li><strong>Historial del cupo:</strong> declaraciones de renta y ventas anteriores en que se utilizó ingreso no renta.</li>
<li><strong>Certificado o escritura DFL2:</strong> sirve para beneficios propios del régimen, no para inventar una exención de plusvalía.</li>
<li><strong>Información de la contraparte:</strong> ayuda a detectar parentesco, participación societaria u otra relación antes de calcular.</li>
</ol>

<h2>Cómo se informa en Operación Renta</h2>
<p>La venta se revisa en el Formulario 22 del año tributario siguiente al año comercial de la operación. El SII dispone un asistente para la enajenación de bienes raíces y utiliza información de declaraciones juradas, notarías y registros, pero la propuesta no libera al contribuyente de corregir datos incompletos. En el Recuadro N° 2 del Formulario 22 se informan antecedentes como precio de enajenación, costo de adquisición y mejoras, de acuerdo con las instrucciones vigentes.</p>
<p>No existe una regla general que obligue a “adjuntar tres documentos” en cada declaración ni una garantía de que el sistema descontará todo correctamente sin intervención. Los respaldos deben conservarse y entregarse si el SII los solicita. Si hubo cuotas, permuta, copropiedad, herencia previa, usufructo, adquisición anterior a 2004 o una parte relacionada, conviene obtener una revisión profesional antes de presentar.</p>

<h2>Errores frecuentes que cambian el resultado</h2>
<ul>
<li>Usar precio de compra histórico sin reajustarlo.</li>
<li>Contar gastos de mantención como mejoras aceptadas.</li>
<li>Aplicar 8.000 UF por cada propiedad.</li>
<li>Creer que el DFL2 está exento por el solo texto de la escritura.</li>
<li>Ignorar ventas antiguas que ya consumieron parte del cupo.</li>
<li>Aplicar 10% al precio de venta en vez del mayor valor afecto.</li>
<li>Tratar una venta al hijo o a la propia sociedad como operación entre independientes.</li>
<li>Suponer que la sociedad puede usar el cupo del socio.</li>
<li>Convertir 8.000 UF a pesos con un valor de UF visto en una noticia o buscador.</li>
</ul>

<p>Para una primera estimación, usa la <a href="/calculadoras/calculadora-plusvalia">calculadora de plusvalía</a> con el costo reajustado y el saldo real de beneficio, no solo con los precios de las escrituras. Si estás evaluando la compra antes de vender, complementa con la <a href="/calculadoras/calculadora-credito-hipotecario">calculadora de crédito hipotecario</a> y la <a href="/calculadoras/calculadora-contribuciones">calculadora de contribuciones</a>. Ninguna simulación puede decidir por sí sola si una mejora fue aceptada o si existe relación tributaria.</p>

<h2>Fuentes oficiales consultadas</h2>
<p>Contenido revisado al 13 de julio de 2026 con el <a href="https://www.sii.cl/destacados/renta/2026/personas/documents/pap_venta_bienes_raices_2026.pdf" target="_blank" rel="noopener">asistente del SII para venta de bienes raíces, Renta 2026</a>, la <a href="https://www.sii.cl/servicios_online/renta/guia_practica_renta_2026.pdf" target="_blank" rel="noopener">Guía Práctica de Declaración de Renta 2026</a>, la respuesta del SII sobre el <a href="https://www.sii.cl/preguntas_frecuentes/declaracion_renta/001_140_3802.htm" target="_blank" rel="noopener">límite acumulado de 8.000 UF</a>, las instrucciones del <a href="https://www.sii.cl/servicios_online/renta/2026/rentaform.html" target="_blank" rel="noopener">Formulario 22 de 2026</a>, la FAQ sobre <a href="https://www.sii.cl/preguntas_frecuentes/declaracion_renta/001_140_8484.htm" target="_blank" rel="noopener">rentas de viviendas DFL2</a> y el texto vigente de la <a href="https://www.bcn.cl/leychile/navegar?idNorma=6368" target="_blank" rel="noopener">Ley sobre Impuesto a la Renta</a>. Las dudas repetidas en foros inmobiliarios se usaron solo para detectar errores de interpretación; las reglas y cifras provienen de fuentes oficiales.</p>`,
  },
  {
    slug: 'cae-renegociacion-condonacion-2026',
    embedCalculatorId: 'credito-cae',
    title: 'CAE 2027: cuota, suspensión por cesantía y rebaja 10%',
    description:
      'Qué hacer con el CAE según estés al día, con cuota alta, cesante, moroso o en TGR: rebaja al 10%, suspensión, reprogramación y estado del FES.',
    date: '2026-05-16',
    updatedAt: '2026-12-30',
    category: 'educacion',
    readingTime: 18,
    relatedGuia: 'credito-cae-educacion-chile',
    keywords: [
      'CAE 2026',
      'simulador CAE 2026',
      'calculadora CAE',
      'cuota CAE',
      'reprograma CAE',
      'renegociar CAE',
      'condonación CAE',
      'INGRESA',
      'tasa CAE 2%',
      'pago contingente al ingreso CAE',
    ],
    relatedCalculators: [
      'calculadora-credito-cae',
      'calculadora-uf-clp',
      'calculadora-sueldo-liquido',
      'calculadora-credito-hipotecario',
    ],
    content: `<p class="article-lead">“Renegociar el CAE” puede significar cuatro trámites diferentes. Una persona al día pero con cuota alta solicita rebaja al 10% de la renta; una persona cesante pide suspensión; quien acumula cuotas impagas revisa Reprograma CAE con su acreedor; y quien ya tiene garantía pagada debe identificar qué parte está en el banco, la institución educacional o Tesorería. El primer paso no es simular: es ubicar la deuda.</p>

<h2>Diagnóstico: en qué estado está tu CAE</h2>
<table><thead><tr><th>Situación</th><th>Herramienta principal</th><th>Dónde se gestiona</th></tr></thead><tbody><tr><td>Al día, cuota mayor a 10% de renta</td><td>Rebaja por seis meses renovables</td><td>Comisión Ingresa</td></tr><tr><td>Cesante o sin ingresos suficientes</td><td>Suspensión por seis meses renovables</td><td>Comisión Ingresa</td></tr><tr><td>Al menos dos cuotas impagas</td><td>Reprogramación de mora, si el portal confirma elegibilidad</td><td>Reprograma CAE / acreedores</td></tr><tr><td>Garantía estatal pagada y deuda fiscal</td><td>Convenio CAE</td><td>Tesorería General de la República</td></tr><tr><td>Al día y con ahorro disponible</td><td>Prepago total o parcial</td><td>Banco administrador</td></tr></tbody></table>
<p>Entra primero a “Mi Crédito CAE” para ver banco, desembolsos, calendario y estado de garantías. Luego revisa la Cuenta Única Tributaria en TGR si aparece deuda fiscal. Una misma persona puede tener más de un acreedor: el pago de la garantía no necesariamente elimina todos los montos cobrados por el banco.</p>

<aside class="callout callout--warning"><span class="callout__icon" aria-hidden="true">⚠️</span><div class="callout__body"><strong>No uses el proyecto FES como estado de cuenta</strong><p>Al 13 de julio de 2026, la propuesta de reorganización y condonación del Boletín 17.169-04 no es una ley vigente. No congela cuotas, no borra mora y no autoriza a dejar de pagar.</p></div></aside>

<h2>Si estás al día pero la cuota es demasiado alta</h2>
<p>La cuota CAE no queda automáticamente limitada al 10% del sueldo. Debes solicitar el beneficio en contingencia.ingresa.cl y acreditar la renta bruta del período indicado. Comisión Ingresa compara la cuota normal con 10% del promedio de renta bruta mensual de los últimos doce meses.</p>
<ul>
<li>Si 10% de la renta es menor que la cuota, se asigna la cuota rebajada.</li>
<li>El Estado subsidia la diferencia y no la agrega al final del crédito.</li>
<li>La rebaja dura seis meses y requiere una nueva solicitud para renovarse.</li>
<li>El formulario está disponible todo el año; el inicio depende de si se envía antes o después del día 15.</li>
<li>Hay que seguir pagando la cuota informada dentro del plazo bancario.</li>
</ul>

<div class="numeric-example"><div class="numeric-example__title">Cuota normal $165.000 y renta promedio $950.000</div><ul><li>10% de renta: $95.000.</li><li>Cuota aprobada: $95.000 durante seis meses.</li><li>Diferencia mensual cubierta por el Estado: $70.000.</li><li>Saldo diferido por esa diferencia: $0.</li></ul><span class="total">La rebaja es subsidio, no postergación</span></div>
<p>Si tu cuota normal ya es inferior a 10% de la renta, Ingresa mantiene el monto menor. Si no tienes ingresos en los últimos seis meses, o el promedio es igual o inferior a la cuota, corresponde evaluar suspensión, no forzar una postulación de rebaja.</p>

<h2>Si estás cesante: suspensión antes de 45 días de mora</h2>
<p>La suspensión no es automática cuando termina un contrato. Debes acreditar cesantía o desempleo y la insuficiencia de ingresos del grupo familiar. La solicitud puede requerir antecedentes del cónyuge o conviviente. Para acceder, debes estar al día o tener una mora no superior a 45 días corridos desde la última cuota pagada.</p>
<ul>
<li>Se concede por seis meses, renovables por períodos iguales mediante una nueva solicitud.</li>
<li>No existe el máximo general de 24 meses que señalaba la versión anterior.</li>
<li>Las cuotas suspendidas pasan al final del calendario con igual valor en UF.</li>
<li>No generan intereses por el período de suspensión.</li>
<li>No pueden suspenderse otra vez, pero después pueden rebajarse al 10% de la renta.</li>
</ul>
<p>Si encuentras trabajo durante el semestre aprobado, el beneficio se mantiene hasta completar el período según Ingresa. Anota cuándo recomienza el pago y tramita con anticipación una rebaja si el nuevo ingreso no soporta la cuota normal.</p>

<h2>Si tienes dos o más cuotas impagas: Reprograma CAE</h2>
<p>Comisión Ingresa sigue dirigiendo en 2026 a Reprograma CAE a deudores con al menos dos cuotas impagas, incluidos casos con demanda o garantía pagada. La información oficial describe la posibilidad de quedar al día pagando una cuota, sin cobrar intereses moratorios ni gastos de cobranza dentro de ese proceso, y recuperar beneficios de pago.</p>
<p>No lo confundas con una condonación del capital ni con un descuento universal de “hasta 50%”. Antes de aceptar:</p>
<ol class="steps"><li>Ingresa por el dominio oficial enlazado desde Comisión Ingresa.</li><li>Revisa quiénes son los acreedores y qué saldo incluye el contrato.</li><li>Comprueba monto de la cuota de activación y vencimiento.</li><li>Lee el nuevo calendario completo, no solo la primera cuota.</li><li>Confirma qué registros y acciones se regularizan.</li><li>Guarda contrato, comprobante y confirmación final.</li></ol>
<p>La cuenta pública 2025 de Comisión Ingresa describe este mecanismo como un proceso extraordinario iniciado en 2020. Debido a su origen y a que las condiciones operativas pueden cambiar, no pagues basándote solo en una nota antigua: verifica que el portal te reconozca como elegible y que el contrato corresponda a tu deuda actual.</p>

<h2>Si la garantía fue pagada: separa cada acreedor</h2>
<p>Ante mora prolongada, el banco puede solicitar que paguen las garantías. El Estado y, según la situación académica, la institución de educación superior cubren porcentajes y pasan a ser acreedores por las sumas pagadas. Tesorería se subroga en la parte estatal; el banco puede conservar otras obligaciones no cubiertas.</p>
<p>Las cuotas que fueron suspendidas por cesantía tienen un tratamiento particular: Ingresa explica que la garantía no las cubre porque el Fisco financió esa suspensión, y el banco puede encargarse de cobrarlas posteriormente. Por eso una cartola bancaria después de aparecer deuda en TGR no prueba necesariamente doble cobro. Pide desglose por origen, período y acreedor.</p>

<h2>Convenio CAE en Tesorería</h2>
<p>TGR permite crear convenios para personas naturales con deuda CAE morosa de al menos 1 UTM y sin exclusiones. El convenio puede ser de 12, 18 o 24 cuotas según comportamiento de pago. La cuota considera al menos 10%, 15% o 20% de los ingresos registrados, y pie y cuota no pueden ser inferiores a 1 UTM.</p>
<p>Si la renta registrada no refleja una cesantía actual, se pueden presentar antecedentes como finiquito o certificados previsionales para pedir una cuota menor, sujeto a evaluación. Un convenio se activa al pagar el pie; solicitarlo sin pagar no suspende por sí solo la cobranza.</p>
<p>Antes de suscribirlo revisa:</p>
<ul>
<li>deuda neta total incluida;</li>
<li>pie y fecha límite;</li>
<li>número de cuotas y porcentaje de ingreso;</li>
<li>causales de caducidad según el convenio;</li>
<li>efecto sobre acciones judiciales ya iniciadas;</li>
<li>qué deuda queda fuera y quién la cobra.</li>
</ul>
<p>El convenio suspende acciones mientras está vigente, pero no alza automáticamente un embargo ya inscrito. TGR señala que el alzamiento requiere pagar íntegramente la deuda. Si el convenio caduca, puede reactivarse la cobranza.</p>

<h2>Retención de devolución de renta</h2>
<p>Ingresa informa que TGR puede retener excedentes de devolución de impuestos de beneficiarios morosos o con garantía pagada y aplicarlos a cuotas impagas. No existe en esa explicación un porcentaje universal de 50%. Si queda remanente después de cubrir cuotas, se retira según el procedimiento informado por el banco administrador.</p>
<p>Revisa el detalle en “Mi Crédito CAE” durante el segundo semestre: cuántas cuotas se cubrieron, monto aplicado y eventual remanente. Una devolución retenida no demuestra que toda la deuda quedó saldada.</p>

<h2>Prepagar no es renegociar y sí puede tener comisión</h2>
<p>Un deudor al día puede prepagar en el banco. El abono parcial debe alcanzar al menos 10% del saldo, incluidos intereses y comisiones. El banco descuenta intereses devengados y una comisión equivalente a 1,5 meses de interés sobre el capital prepagado; el resto reduce capital.</p>
<p>Después se puede mantener el plazo con cuota menor o mantener cuota para acortar plazo. Solicita una liquidación escrita: un abono de $1 millón no reduce necesariamente el capital en $1 millón. Además, prepagar una deuda UF + 2% ofrece un ahorro real conocido, pero usar todo el fondo de emergencia puede ser perjudicial si el ingreso es inestable.</p>
<p>La <a href="/calculadoras/calculadora-credito-cae">calculadora CAE</a> compara tasa y plazo, pero no incorpora el contrato escalonado, mora ni comisión de prepago. Usa la cifra del banco para decidir.</p>

<h2>FES y condonación: estado real al 13 de julio de 2026</h2>
<p>El Boletín N° 17.169-04 propone reemplazar el CAE y otros créditos por un instrumento público, junto con un plan de reorganización y condonación. La propuesta describe condonación inicial, mensual y por pago anticipado según situación académica y de pago. Sigue siendo proyecto en tramitación y su diseño puede cambiar.</p>
<p>No están vigentes las afirmaciones “50% para quien pagó cinco años”, “total a los diez años” o “saldo eliminado a las 240 cuotas”. Tampoco hay un formulario actual para pedir esa condonación. El sitio FES de Mineduc advierte que sus respuestas corresponden al diseño del proyecto.</p>
<p>Una eventual aprobación necesitaría ley publicada, fechas de entrada, reglamento o instrucciones y proceso de adhesión. Hasta entonces, dejar de pagar puede generar mora, pérdida de beneficios, retención de devolución y cobranza.</p>

<h2>Qué consecuencias están verificadas y cuáles no</h2>
<p>Las fuentes oficiales verificadas describen cobranza bancaria, pago de garantías, subrogación de TGR, retención de devolución de renta, acciones judiciales y posibles embargos. La versión anterior afirmaba además que la mora impedía renovar pasaporte o licencia de conducir y que bastaban seis pagos para salir de un registro. No encontramos respaldo oficial para esas reglas y fueron eliminadas.</p>
<p>Desde abril de 2026 funciona el Registro de Deuda Consolidada de la CMF. Si necesitas conocer qué obligaciones reportan las entidades financieras, descarga tu informe personal en “Conoce tu Deuda” con ClaveÚnica y compáralo con Ingresa y TGR. No pagues a un tercero por “borrar DICOM” sin identificar qué registro contiene la obligación.</p>

<h2>Plan de acción por prioridad</h2>
<ol class="steps"><li><strong>Hoy:</strong> identifica banco, cuota vencida, días de mora, garantías y deuda TGR.</li><li><strong>Antes de 45 días:</strong> si estás cesante, solicita suspensión con antecedentes completos.</li><li><strong>Al día con ingreso bajo:</strong> pide la rebaja al 10% y programa renovación a seis meses.</li><li><strong>Dos o más cuotas:</strong> revisa elegibilidad y contrato en Reprograma CAE.</li><li><strong>Deuda fiscal:</strong> simula convenio TGR y calcula el pie antes de aceptar.</li><li><strong>Cobranza judicial:</strong> conserva notificaciones y obtén asesoría; no ignores plazos.</li><li><strong>Proyecto FES:</strong> monitorea el boletín, pero no lo incluyas como ingreso o condonación confirmada.</li></ol>

<h2>Fuentes oficiales consultadas</h2>
<p>Contenido verificado al 13 de julio de 2026 con las recomendaciones de <a href="https://portal.ingresa.cl/como-pagar/como-pagar-el-cae/recomendaciones-para-pagar/" target="_blank" rel="noopener">pago y Reprograma CAE de Comisión Ingresa</a>, la explicación de <a href="https://portal.ingresa.cl/preguntas-frecuentes/pago-del-credito-rebaja-cuotas-al-10-de-la-renta/" target="_blank" rel="noopener">rebaja al 10% de la renta</a>, las reglas de <a href="https://cesantia.ingresa.cl/docs/pfrecuentes.html" target="_blank" rel="noopener">suspensión por cesantía</a>, el trámite TGR para <a href="https://portal-ayuda.tgr.cl/ayuda/convenios-particulares/crear-convenio-de-pago-para-el-credito-de-educacion-superior-con-aval-del-estado-cae" target="_blank" rel="noopener">crear convenio CAE</a>, la <a href="https://www.bcn.cl/leychile/navegar?idNorma=239034" target="_blank" rel="noopener">Ley 20.027</a> y el estado legislativo del Boletín 17.169-04. Los relatos de foros se usaron para detectar confusiones sobre TGR, doble acreedor y condonación; no como fuente de beneficios.</p>`,
  },
  {
    slug: 'tope-imponible-2026',
    embedCalculatorId: 'tope-imponible-90-uf',
    title: 'Tope imponible 90 UF: qué es y por qué importa en 2026',
    seoTitle: 'Tope Imponible 2026 en Chile: AFP, salud y cesantía',
    seoDescription:
      'Revisa el tope imponible 2026 para AFP, salud y seguro de cesantía, con valores en UF, equivalente en pesos y ejemplos.',
    description:
      'Qué es el tope imponible AFP/salud (90 UF en 2026), cómo se ajusta cada año y por qué reduce las cotizaciones efectivas para sueldos altos.',
    date: '2026-05-16',
    updatedAt: '2026-12-30',
    category: 'previsional',
    readingTime: 15,
    relatedGuia: 'sueldo-liquido-chile',
    keywords: [
      'tope imponible 90 UF',
      'tope cesantía 135.2 UF',
      'imponible AFP salud',
      'D.L. 3500 art 16',
      'sueldo alto Chile',
      'cotización tope',
      'remuneración tope',
      'tope imponible 2026',
      'tope imponible julio 2026',
    ],
    relatedCalculators: [
      'calculadora-sueldo-liquido',
      'calculadora-comparador-afp',
      'calculadora-cotizacion-independientes',
      'calculadora-costo-empleado-pyme',
    ],
    faq: [
      {
        question: '¿Cuál es el tope imponible 2026 en Chile?',
        answer:
          'Para remuneraciones desde febrero de 2026, el tope mensual es 90 UF para pensiones, salud y accidentes del trabajo. El Seguro de Cesantía usa 135,2 UF. El equivalente en pesos cambia con la UF del período, por lo que no existe una cifra CLP única para todo 2026.',
      },
      {
        question: '¿Cómo afecta el tope imponible a mi sueldo líquido?',
        answer:
          'Bajo 90 UF, pensión y salud se calculan sobre toda la remuneración imponible. Sobre 90 UF, esos descuentos se topan, pero cesantía puede seguir hasta 135,2 UF y el impuesto único no usa esos topes. El resultado exacto depende de la UF, AFP, salud, contrato y descuentos del mes.',
      },
      {
        question: '¿Cuándo se actualiza el tope imponible?',
        answer:
          'La Superintendencia lo determina anualmente según la variación del Índice de Remuneraciones Reales del INE. Para 2026 informó 90 UF y 135,2 UF, aplicables desde las remuneraciones de febrero. Si la variación relevante es negativa, la legislación mantiene el valor; no lo reduce automáticamente.',
      },
      {
        question: '¿El tope imponible aplica a trabajadores independientes?',
        answer:
          'Sí, pero su cálculo anual no debe reducirse siempre a dividir por doce. En Operación Renta se considera generalmente 80% de los honorarios brutos del año anterior, topes anuales y cobertura total o parcial. Deben usarse las instrucciones del año tributario correspondiente.',
      },
    ],
    content: `<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">📅</span><div class="callout__body"><strong>Referencia 2027:</strong><p>Este artículo conserva el historial 2026 (90 UF AFP/salud y 135,2 UF AFC). Simula el monto en pesos con la <a href="/calculadoras/calculadora-tope-imponible-90-uf">calculadora de tope imponible 2027</a> (pendiente resolución SP ene–feb 2027).</p></div></aside>
<p class="article-lead">El tope imponible no limita tu sueldo ni el impuesto a la renta. Limita la base sobre la que se calculan determinadas cotizaciones. En 2026 existen al menos dos máximos relevantes: 90 UF para pensión, salud y accidentes del trabajo, y 135,2 UF para Seguro de Cesantía. Confundirlos produce liquidaciones incorrectas en remuneraciones altas.</p>

<h2>Qué significa “tope imponible”</h2>
<p>La remuneración imponible reúne los pagos afectos a cotizaciones: sueldo, gratificación, comisiones, horas extra y bonos remuneracionales, entre otros. El tope es la cantidad máxima de esa base que se utiliza para una cotización específica. La parte que excede sigue siendo remuneración y puede pagar impuesto; simplemente queda fuera de ciertas cotizaciones obligatorias.</p>
<p>Para remuneraciones desde febrero de 2026, la Superintendencia informó:</p>
<ul class="data-grid"><li><span class="data-grid__label">Pensiones, salud y accidentes</span><span class="data-grid__value">90 UF mensuales</span></li><li><span class="data-grid__label">Seguro de Cesantía</span><span class="data-grid__value">135,2 UF mensuales</span></li><li><span class="data-grid__label">Unidad</span><span class="data-grid__value">UF del período</span></li><li><span class="data-grid__label">Vigencia 2026</span><span class="data-grid__value">Remuneraciones desde febrero</span></li></ul>
<aside class="callout callout--warning"><span class="callout__icon" aria-hidden="true">⚠️</span><div class="callout__body"><strong>No congeles el equivalente en pesos</strong><p>Noventa UF no tienen el mismo valor en enero y julio. Una guía que publica $3,67 millones como tope para todo 2026 queda desactualizada aunque las 90 UF sigan vigentes.</p></div></aside>

<h2>Qué cotización usa cada máximo</h2>
<table><thead><tr><th>Concepto</th><th>Tope 2026</th><th>Quién lo financia habitualmente</th></tr></thead><tbody><tr><td>10% cuenta individual AFP</td><td>90 UF</td><td>Trabajador</td></tr><tr><td>Comisión AFP</td><td>90 UF</td><td>Trabajador</td></tr><tr><td>Salud legal 7%</td><td>90 UF</td><td>Trabajador</td></tr><tr><td>SIS dependientes</td><td>90 UF</td><td>Empleador</td></tr><tr><td>Accidentes del trabajo</td><td>90 UF</td><td>Empleador</td></tr><tr><td>Seguro de Cesantía</td><td>135,2 UF</td><td>Trabajador y/o empleador según contrato</td></tr></tbody></table>
<p>La tabla resume el régimen común. Pensionados que continúan trabajando, trabajadores de casa particular, independientes y regímenes especiales pueden tener reglas distintas. El precio de un plan Isapre que supera la cotización legal tampoco queda explicado solo con el 7% topado.</p>

<h2>Cómo convertir el tope a pesos</h2>
<p>Primero identifica el valor de UF que corresponde al período de remuneración y pago previsional. Luego multiplica:</p>
<ul><li>Tope pensión y salud = UF aplicable × 90.</li><li>Tope cesantía = UF aplicable × 135,2.</li></ul>
<p>Como ilustración, con la UF de $40.844,79 del 13 de julio de 2026, 90 UF equivalen a $3.676.031 y 135,2 UF a aproximadamente $5.522.215. Es una fotografía de ese día, no el valor normativo en pesos para todos los pagos de julio.</p>
<div class="numeric-example"><div class="numeric-example__title">Remuneración imponible de $5.000.000</div><ul><li>Base pensión/salud ilustrativa: $3.676.031</li><li>Base cesantía ilustrativa: $5.000.000, porque está bajo 135,2 UF del ejemplo</li><li>Base de impuesto: se determina con reglas tributarias, no se topa en 90 UF</li></ul><span class="total">Se usan dos bases previsionales distintas</span></div>

<h2>Ejemplo con AFP Habitat y Fonasa</h2>
<p>Supuestos: remuneración imponible de $5.000.000, contrato indefinido, AFP Habitat con comisión 1,27%, Fonasa, UF ilustrativa anterior y persona no pensionada.</p>
<div class="numeric-example"><div class="numeric-example__title">Descuentos del trabajador antes de impuesto</div><ul><li>Cuenta individual 10% sobre $3.676.031: $367.603</li><li>Comisión 1,27% sobre $3.676.031: $46.685</li><li>Salud 7% sobre $3.676.031: $257.322</li><li>Cesantía 0,6% sobre $5.000.000: $30.000</li><li>Total previsional estimado: $701.610</li></ul><span class="total">Después debe calcularse impuesto único</span></div>
<p>Si se aplicara por error 90 UF también a cesantía, se descontarían cerca de $22.056 en vez de $30.000. Si se aplicaran porcentajes previsionales sobre los $5 millones completos, se cobraría de más en pensión y salud.</p>

<h2>El porcentaje efectivo cae, pero no es una bonificación</h2>
<p>Sobre el tope, el descuento de pensión deja de crecer aunque aumente el sueldo. Por eso su porcentaje respecto del bruto total disminuye. Esto no significa que la persona reciba un beneficio especial: también deja de generar ahorro obligatorio sobre el exceso.</p>
<p>La brecha entre ingreso y base previsional puede afectar la tasa de reemplazo futura. APV u otros ahorros pueden ayudar, pero no existe una recomendación universal de usar régimen A o B. La elección depende de impuestos, horizonte, liquidez, costos y riesgo; una guía general no puede prometer mantener el nivel de vida.</p>

<h2>Seguro de Cesantía: por qué se calcula aparte</h2>
<p>El máximo de 135,2 UF es mayor que el previsional. En contratos indefinidos, el trabajador aporta normalmente 0,6% y el empleador financia componentes adicionales. En contratos a plazo o por obra, el aporte ordinario es de cargo del empleador según la Ley N.º 19.728.</p>
<p>El tope más alto permite que cotizaciones de cesantía continúen en un tramo donde pensión y salud ya se detuvieron. No demuestra por sí solo cuánto podrá retirar una persona: las prestaciones dependen de saldo, causal, número de cotizaciones y acceso al Fondo de Cesantía Solidario.</p>

<h2>Impuesto único no usa el tope de 90 UF</h2>
<p>El impuesto único de segunda categoría se calcula sobre una base tributable y una tabla mensual en UTM. Las cotizaciones obligatorias aceptadas reducen esa base bajo las reglas tributarias, pero el excedente salarial sobre 90 UF no queda exento de impuesto por superar el máximo previsional.</p>
<p>Este punto explica por qué un sueldo alto puede dejar de aumentar sus descuentos AFP y, al mismo tiempo, entrar en un tramo marginal mayor de impuesto. Para reconstruir el líquido se calculan primero haberes e imponibles, luego previsión y finalmente la tabla SII del mes.</p>

<h2>Cómo se determina cada año</h2>
<p>El artículo 16 del DL N.º 3.500 vincula el reajuste a la variación del Índice de Remuneraciones Reales del INE. La Superintendencia calcula y comunica los máximos. Si la variación relevante es negativa, los valores se mantienen; no bajan automáticamente como afirmaba el resumen anterior.</p>
<table><thead><tr><th>Año</th><th>Pensión/salud</th><th>Cesantía</th></tr></thead><tbody><tr><td>2023</td><td>83,4 UF</td><td>125,1 UF</td></tr><tr><td>2024</td><td>84,3 UF</td><td>126,5 UF</td></tr><tr><td>2025</td><td>87,8 UF</td><td>131,9 UF</td></tr><tr><td><strong>2026</strong></td><td><strong>90 UF</strong></td><td><strong>135,2 UF</strong></td></tr></tbody></table>
<p>El comunicado 2026 se publicó el 10 de febrero y aplica los nuevos máximos desde remuneraciones de febrero, pagadas previsionalmente en marzo. Para remuneraciones de enero no debe aplicarse retroactivamente el tope nuevo.</p>
<p>En enero de 2026 rigió transitoriamente un máximo de 89,9 UF para pensión, salud y accidentes, fijado por la Resolución Exenta N.º 27. La Resolución Exenta N.º 237 dejó ese acto sin efecto desde febrero y estableció las 90 UF definitivas. No corresponde volver al tope 2025 de 87,8 UF para liquidar enero de 2026.</p>

<h2>Dos empleadores y pagos en exceso</h2>
<p>El límite es por persona y período, no un máximo independiente que pueda agotarse completo con cada empleador. Si alguien recibe simultáneamente remuneraciones de dos o más empleadores, las bases deben coordinarse y sumarse para no superar el tope aplicable. También se consideran rentas independientes concurrentes bajo las reglas previsionales.</p>
<p>Cuando se enteran cotizaciones sobre una base superior pueden existir pagos en exceso y un procedimiento de regularización o devolución. No conviene simplemente ordenar a uno de los empleadores que deje de cotizar: la distribución sigue reglas y prioridades, y una omisión puede afectar salud, SIS o cobertura. Informa la situación, conserva ambas liquidaciones y solicita instrucciones a las instituciones previsionales.</p>
<p>Las gratificaciones que corresponden a varios meses también pueden requerir una distribución por los períodos a los que pertenecen. Cargarlas completas al mes de pago y aplicar un solo tope puede distorsionar la cotización.</p>

<h2>Trabajadores independientes</h2>
<p>En honorarios, la renta imponible anual suele partir del 80% de los honorarios brutos del año calendario anterior. La Operación Renta calcula cotizaciones, cobertura y topes anuales conforme a instrucciones del año tributario. Además, la persona puede optar por cobertura total o parcial durante el período transitorio cuando cumple los requisitos.</p>
<p>Dividir siempre “renta anual × 80% ÷ 12” y toparel resultado mensual es una simplificación insuficiente. La declaración anual considera límites, meses de cobertura, retenciones, gastos y exclusiones. Por ejemplo, las boletas emitidas durante 2026 se relacionan en general con la Operación Renta 2027, no con la liquidación mensual de un dependiente en julio de 2026.</p>
<p>Revisa la <a href="/guias/iva-boleta-honorarios-chile">guía de IVA y boleta de honorarios</a> antes de trasladar estos topes a un independiente.</p>

<h2>Haberes no imponibles y falsa planificación</h2>
<p>Superar el tope no autoriza reclasificar sueldo como colación, movilización o viático. Esos conceptos quedan fuera de la base solo si responden realmente a su naturaleza y monto razonable. Dividir artificialmente la remuneración puede generar deuda previsional, intereses, multas y diferencias laborales.</p>
<p>Tampoco puede pactarse que el trabajador renuncie a cotizar bajo el tope. Las cotizaciones obligatorias son de orden público. Una estructura de compensación debe revisarse por su realidad, no solo por los nombres de la liquidación.</p>

<h2>Cómo auditar una liquidación sobre el tope</h2>
<ol class="steps"><li>Suma únicamente los haberes imponibles reales.</li><li>Busca la UF aplicable al período.</li><li>Convierte 90 UF y 135,2 UF por separado.</li><li>Usa el menor entre remuneración imponible y cada tope.</li><li>Aplica 10%, comisión AFP y salud sobre la base de 90 UF.</li><li>Aplica cesantía sobre su base de 135,2 UF y según contrato.</li><li>Separa aportes del empleador de descuentos del trabajador.</li><li>Calcula después la base e impuesto único.</li><li>Compara con Previred, certificados y liquidación.</li><li>Solicita corrección escrita si una tasa usó el máximo equivocado.</li></ol>

<h2>Errores frecuentes</h2>
<ul><li>Usar un equivalente CLP fijo durante todo 2026.</li><li>Aplicar 90 UF a Seguro de Cesantía.</li><li>Aplicar 135,2 UF a AFP o salud.</li><li>Creer que el exceso queda libre de impuesto.</li><li>Restar aportes del empleador al líquido.</li><li>Aplicar el tope 2026 a remuneraciones de enero.</li><li>Suponer que un ISR negativo reduce automáticamente el máximo.</li><li>Tratar el cálculo anual del independiente como doce liquidaciones iguales.</li></ul>

<p>Simula una liquidación con la <a href="/calculadoras/calculadora-sueldo-liquido">calculadora de sueldo líquido</a> y compara comisiones con la <a href="/calculadoras/calculadora-comparador-afp">comparadora AFP</a>. Verifica siempre la UF y el período usados por la herramienta.</p>

<h2>Fuentes consultadas</h2>
<p>Contenido verificado al 13 de julio de 2026 con el <a href="https://www71.spensiones.cl/portal/institucional/594/w3-article-16921.html" target="_blank" rel="noopener">comunicado oficial de topes 2026 de la Superintendencia de Pensiones</a>, la consulta de la DT sobre el <a href="https://www.dt.gob.cl/portal/1628/w3-article-118076.html" target="_blank" rel="noopener">cambio de 89,9 a 90 UF</a>, el <a href="https://www.bcn.cl/leychile/navegar?idNorma=7147" target="_blank" rel="noopener">DL N.º 3.500, artículo 16</a> y las instrucciones de Previsión Social para honorarios. Las preguntas de foros se usaron para detectar confusiones sobre cesantía, impuesto y valor UF; no como fuente de tasas.</p>`,
  },
  {
    slug: 'subsidio-electrico-2026-resultados-descuento-cuenta',
    embedCalculatorId: 'subsidio-electrico',
    title: 'Subsidio Eléctrico 2026: cómo revisar resultados y descuento en la cuenta de luz',
    description:
      'Revisa los resultados del Subsidio Eléctrico 2026, los montos según integrantes del hogar, las seis cuotas del descuento y qué hacer si no apareces como beneficiario.',
    date: '2026-08-12',
    updatedAt: '2026-12-30',
    category: 'hogar',
    readingTime: 15,
    seoTitle: 'Subsidio Eléctrico 2026: resultados y descuento',
    seoDescription:
      'Resultados del Subsidio Eléctrico 2026: consulta, montos por integrantes, descuento de julio a diciembre, reposición y cambio de número de cliente.',
    keywords: [
      'subsidio eléctrico 2026 resultados',
      'bono de luz 2026',
      'descuento cuenta de luz 2026',
      'subsidio eléctrico cuánto paga',
      'resultado subsidio eléctrico agosto 2026',
      'subsidio eléctrico 40% RSH',
      'subsidio eléctrico número de cliente',
    ],
    relatedCalculators: ['calculadora-cuenta-luz', 'calculadora-subsidio-agua'],
    faq: [
      {
        question: '¿Cuándo se pueden revisar los resultados del Subsidio Eléctrico 2026?',
        answer:
          'La ficha oficial de ChileAtiende informa que los resultados de la quinta convocatoria se pueden revisar desde la segunda semana de agosto de 2026. La consulta debe hacerse en los canales oficiales del Ministerio de Energía, con el RUN y el mecanismo de identificación que solicite el portal.',
      },
      {
        question: '¿Cuánto descuenta el Subsidio Eléctrico 2026?',
        answer:
          'La ficha oficial indica un descuento total de $17.346 para hogares de una persona, $22.548 para hogares de dos a tres personas y $31.224 para hogares de cuatro o más integrantes. El beneficio corresponde al segundo semestre y se distribuye en seis cuotas; no es un monto mensual que se deba multiplicar nuevamente por seis.',
      },
      {
        question: '¿Qué hago si no aparezco como beneficiario?',
        answer:
          'Si crees que cumples los requisitos y no fuiste seleccionado, ChileAtiende informa que puedes presentar un recurso de reposición dentro de cinco días hábiles desde la publicación de resultados. Revisa el plazo exacto en el portal oficial y conserva el comprobante de envío.',
      },
      {
        question: '¿La cuenta de luz debe estar a mi nombre?',
        answer:
          'No necesariamente. La información oficial señala que la boleta puede estar a nombre de otra persona; la postulación se relaciona con el hogar beneficiario y el número de cliente informado. Si cambiaste de domicilio, existe un trámite específico para rectificar el número de cliente.',
      },
      {
        question: '¿El Subsidio Eléctrico se descuenta todos los meses?',
        answer:
          'El beneficio cubre el período de julio a diciembre de 2026 y se entrega en seis cuotas a partir de septiembre, según la ficha oficial. El momento exacto en que aparezca en la boleta depende del calendario de facturación de la empresa distribuidora.',
      },
    ],
    sources: [
      {
        label: 'ChileAtiende — Subsidio Eléctrico',
        url: 'https://www.chileatiende.gob.cl/fichas/124375-subsidio-electrico',
      },
      {
        label: 'Ministerio de Energía — Portal Subsidio Eléctrico',
        url: 'https://subsidioelectrico.energia.gob.cl/resumen',
      },
      {
        label: 'Ministerio de Energía — Consulta de resultados',
        url: 'https://resultados.energia.gob.cl/',
      },
    ],
    content: `<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">📅</span><div class="callout__body"><strong>Actualización 2027:</strong><p>Este registro corresponde a la 5ª convocatoria de 2026. Revisa el estado, fechas de resultados (1 de marzo de 2027) y montos de la <a href="/bonos-2027/subsidio-electrico-2027">6ª convocatoria del Subsidio Eléctrico 2027</a>.</p></div></aside>
<p class="article-lead">La quinta convocatoria del Subsidio Eléctrico 2026 ya cerró su etapa de postulación y entra en la fase que más dudas genera: cómo revisar el resultado, cuánto se descontará en la cuenta y qué hacer si el hogar no aparece seleccionado. El beneficio cubre el consumo de electricidad del segundo semestre, pero el monto informado por hogar no es una transferencia que se deba cobrar aparte ni una rebaja indefinida.</p>

<p>Esta actualización toma como fecha de corte el <strong>12 de agosto de 2026</strong>. La ficha de ChileAtiende indica que los resultados se pueden revisar desde la segunda semana de agosto y que el descuento correspondiente a julio, agosto, septiembre, octubre, noviembre y diciembre se distribuye en seis cuotas a partir de septiembre. El resultado individual debe consultarse en el portal oficial: una tabla general no confirma que un hogar específico haya sido beneficiado.</p>

<aside class="callout callout--warning"><span class="callout__icon" aria-hidden="true">⚠️</span><div class="callout__body"><strong>No pagues por consultar el resultado</strong><p>El resultado se revisa en los canales oficiales del Ministerio de Energía y ChileAtiende. No entregues claves bancarias, códigos de autorización ni dinero a alguien que prometa “activar” el bono de luz. El subsidio se refleja en la cuenta eléctrica mediante la empresa distribuidora, no como un depósito informal.</p></div></aside>

<h2>Qué es el Subsidio Eléctrico 2026</h2>
<p>Es un beneficio del Ministerio de Energía que entrega un descuento semestral en la cuenta de electricidad de determinados hogares. Para esta convocatoria, el período cubierto es el segundo semestre de 2026. La lógica es reducir temporalmente el monto facturado en hogares que cumplen los criterios de focalización y las condiciones eléctricas exigidas por la convocatoria.</p>

<p>El subsidio no cambia el precio general de la energía, no elimina el consumo registrado y no convierte la cuenta en gratuita. La boleta seguirá mostrando consumo, cargos, impuestos y otros componentes que correspondan. El beneficio se aplica como un descuento asociado al hogar y al número de cliente informado, por lo que conviene revisar cada liquidación en vez de estimar el resultado solo con el monto de una factura anterior.</p>

<h2>Cuándo se postuló y qué ocurre ahora</h2>
<p>La quinta convocatoria se desarrolló entre el 26 de mayo y el 5 de junio de 2026. Esa ventana ya terminó. En agosto corresponde consultar la selección y, si existe un problema, actuar dentro de los plazos de reclamación o rectificación que informa la autoridad.</p>

<p>ChileAtiende señala que la quinta convocatoria permite recibir el descuento por los seis meses del segundo semestre, distribuido en seis cuotas desde septiembre. La fecha de aparición no tiene por qué coincidir con el día en que revisas el resultado: las empresas distribuidoras emiten boletas en fechas distintas y pueden aplicar el beneficio según su ciclo de facturación.</p>

<table><thead><tr><th>Etapa</th><th>Fecha o período</th><th>Qué debe hacer el hogar</th></tr></thead><tbody><tr><td>Postulación</td><td>26 de mayo al 5 de junio de 2026</td><td>Etapa cerrada para la quinta convocatoria</td></tr><tr><td>Resultados</td><td>Desde la segunda semana de agosto de 2026</td><td>Consultar en el portal oficial con los datos solicitados</td></tr><tr><td>Período cubierto</td><td>Julio a diciembre de 2026</td><td>Revisar las boletas del segundo semestre</td></tr><tr><td>Aplicación</td><td>Seis cuotas desde septiembre, según la ficha oficial</td><td>Comparar el descuento informado con la boleta</td></tr></tbody></table>

<h2>Cuánto descuenta según el número de integrantes</h2>
<p>El monto depende del número de personas que integran el hogar beneficiario. La ficha oficial de ChileAtiende consultada para esta actualización informa los siguientes valores:</p>

<table><thead><tr><th>Integrantes del hogar</th><th>Descuento total informado</th><th>Cómo leerlo</th></tr></thead><tbody><tr><td>1 persona</td><td>$17.346</td><td>Beneficio total del período, aplicado en cuotas</td></tr><tr><td>2 a 3 personas</td><td>$22.548</td><td>Beneficio total del período, aplicado en cuotas</td></tr><tr><td>4 o más personas</td><td>$31.224</td><td>Beneficio total del período, aplicado en cuotas</td></tr></tbody></table>

<p>La palabra “total” es importante. Si un hogar de dos personas recibe el beneficio, no corresponde tomar $22.548 y multiplicarlo otra vez por seis para inventar un total. La autoridad define un monto semestral y la empresa lo distribuye en seis cuotas. El redondeo o la forma visual de la boleta puede variar, pero la referencia debe ser la ficha oficial de la convocatoria, no un mensaje reenviado.</p>

<div class="numeric-example"><div class="numeric-example__title">Ejemplo de lectura del descuento</div><ul><li>Hogar beneficiario: 3 integrantes.</li><li>Monto total informado para el grupo: $22.548.</li><li>Aplicación: seis cuotas durante el período definido por la autoridad y la distribuidora.</li><li>La boleta puede mostrar el descuento junto con otros cargos o ajustes.</li></ul><span class="total">No reemplaza la liquidación oficial de la empresa eléctrica</span></div>

<h2>Quiénes podían acceder</h2>
<p>El requisito socioeconómico base fue pertenecer al 40% más vulnerable del Registro Social de Hogares, considerando la calificación vigente durante la segunda quincena de mayo de 2026. Además, la persona postulante debía ser mayor de 18 años, ser cliente de una empresa o cooperativa concesionaria de distribución eléctrica y estar al día en el pago de las cuentas al corte fijado para la convocatoria.</p>

<p>La ficha oficial también contempla un tratamiento especial para hogares con una persona inscrita en el Registro de Pacientes Electrodependientes, bajo las condiciones indicadas por la convocatoria. Eso no significa que cualquier persona que consuma más electricidad reciba automáticamente el subsidio: la electrodependencia debe estar acreditada en el registro correspondiente y el hogar debe cumplir las demás reglas aplicables.</p>

<p>En esta convocatoria se priorizaron, además, hogares del tramo 0% a 40% en los que viven personas que requieren cuidados, niños, niñas o adolescentes, personas cuidadoras o personas adultas mayores. La prioridad no permite deducir el resultado por la sola presencia de uno de esos integrantes; la selección depende de la información registrada y de los criterios del proceso.</p>

<h2>Cómo revisar el resultado</h2>
<ol class="steps"><li>Escribe manualmente la dirección del portal oficial del Subsidio Eléctrico o entra desde ChileAtiende.</li><li>Selecciona la opción de consulta de resultados de la quinta convocatoria.</li><li>Ingresa el RUN y la identificación solicitada por el sistema.</li><li>Revisa si el hogar aparece como beneficiario, el número de cliente asociado y el período cubierto.</li><li>Guarda una captura o comprobante, sin exponer públicamente tu RUN ni el número completo de cliente.</li><li>Compara el resultado con la primera boleta en que deba aparecer el descuento.</li></ol>

<p>El portal de resultados es el lugar para confirmar la asignación individual. La <a href="/calculadoras/calculadora-cuenta-luz">calculadora de cuenta de luz</a> puede ayudarte a ordenar consumo, cargos y escenarios de una boleta, pero no puede saber si el Ministerio te adjudicó el subsidio ni reemplaza el saldo emitido por la distribuidora.</p>

<h2>Qué hacer si no fuiste seleccionado</h2>
<p>Si consideras que cumplías las condiciones y el resultado no coincide con tus antecedentes, revisa primero el RSH, el número de cliente, el estado de pago de la cuenta y la información del hogar que quedó asociada a la postulación. Un error en un dato puede explicar la diferencia, pero no debes corregirlo enviando documentos a cuentas de redes sociales o intermediarios no oficiales.</p>

<p>ChileAtiende informa que quienes no resulten beneficiarios y crean cumplir los requisitos pueden presentar un <strong>recurso de reposición dentro de cinco días hábiles desde la publicación de resultados</strong>. El conteo exacto depende de la fecha oficial de publicación; por eso conviene revisar el portal y no asumir que el plazo comienza el día en que un tercero comparte la noticia.</p>

<p>El recurso debe explicar el motivo de la discrepancia y acompañar los antecedentes que el canal oficial permita. Guarda el número de solicitud y la fecha de envío. Presentar una reposición no garantiza que el resultado cambie: la autoridad revisará los datos contra las reglas de la convocatoria.</p>

<h2>Si cambiaste de domicilio o de número de cliente</h2>
<p>El subsidio puede quedar vinculado al número de cliente informado en la postulación. Si el hogar se mudó, cambió de medidor o detectó un error, la ficha oficial contempla un procedimiento para actualizar o rectificar ese dato. La solicitud debe realizarla la persona postulante y puede tramitarse mediante el formulario de atención ciudadana del Ministerio de Energía o en la Secretaría Regional Ministerial que corresponda.</p>

<p>ChileAtiende informa un plazo de <strong>15 días hábiles desde la publicación de resultados</strong> para solicitar esa modificación. No confundas este trámite con la reposición por no selección: cambiar el número de cliente sirve para trasladar o corregir la aplicación del beneficio cuando la asignación es individual y el hogar cumple las condiciones.</p>

<h2>Qué revisar en la cuenta de luz</h2>
<p>Cuando llegue una boleta del período cubierto, busca una línea que identifique el subsidio o un descuento asociado. El nombre exacto puede depender del formato de la empresa. Comprueba que el número de cliente y la dirección correspondan al hogar correcto, que el descuento no se haya aplicado a otra cuenta y que la lectura de consumo sea razonable.</p>

<p>Si el monto no aparece cuando esperabas, compara la fecha de emisión de la boleta con el calendario de facturación y consulta a la empresa distribuidora. Para un problema de adjudicación, el canal competente es el Ministerio de Energía; para un error de facturación o aplicación en una cuenta beneficiaria, puede ser necesario reclamar primero ante la distribuidora y luego utilizar los canales regulatorios que correspondan.</p>

<h2>Subsidio Eléctrico no es lo mismo que subsidio de agua</h2>
<p>Ambos apoyos reducen gastos básicos, pero tienen reglas distintas. El Subsidio Eléctrico corresponde a una convocatoria nacional del Ministerio de Energía y se aplica a la cuenta eléctrica según la asignación del hogar. El <a href="/calculadoras/calculadora-subsidio-agua">subsidio de agua potable</a> se tramita normalmente a través de la municipalidad, depende de la disponibilidad y utiliza una evaluación diferente. No es válido trasladar el porcentaje de un beneficio al otro ni asumir que recibir uno concede automáticamente el segundo.</p>

<h2>Checklist para agosto y septiembre</h2>
<ol class="steps"><li>Consulta el resultado solo en el portal oficial.</li><li>Confirma el grupo familiar y el número de cliente.</li><li>Anota la fecha de publicación para contar plazos.</li><li>Presenta reposición dentro de cinco días hábiles si corresponde.</li><li>Solicita corrección del número de cliente dentro de 15 días hábiles si cambiaste de domicilio.</li><li>Revisa las seis cuotas en las boletas del segundo semestre.</li><li>Guarda comprobantes y oculta RUN, dirección y número de cliente al compartir una consulta.</li></ol>

<p>El subsidio reduce temporalmente una cuenta, pero no reemplaza la revisión de consumo, el reclamo por cobros erróneos ni la regularización de una deuda eléctrica. Para estimar una boleta completa puedes usar la <a href="/calculadoras/calculadora-cuenta-luz">calculadora de cuenta de luz</a>; para saber si fuiste seleccionado, manda la respuesta del Ministerio de Energía.</p>

<h2>Fuentes consultadas</h2>
<p>Contenido verificado el 12 de agosto de 2026 con la <a href="https://www.chileatiende.gob.cl/fichas/124375-subsidio-electrico" target="_blank" rel="noopener">ficha oficial de ChileAtiende</a>, el <a href="https://subsidioelectrico.energia.gob.cl/resumen" target="_blank" rel="noopener">portal del Subsidio Eléctrico del Ministerio de Energía</a> y el <a href="https://resultados.energia.gob.cl/" target="_blank" rel="noopener">portal oficial de resultados</a>. La ficha de ChileAtiende es la referencia para requisitos, montos y plazos; la consulta individual debe hacerse en el portal de resultados.</p>`,
  },
  {
    slug: 'bono-trabajo-mujer-sej-pago-anual-2026-sue',
    embedCalculatorId: 'sueldo-liquido',
    title: 'BTM y SEJ: pago anual y transición al SUE en 2027',
    description:
      'Qué revisan las beneficiarias del Bono al Trabajo de la Mujer y del Subsidio al Empleo Joven en el pago anual 2026, y cómo se relaciona con el nuevo SUE.',
    date: '2026-08-12',
    updatedAt: '2026-12-30',
    category: 'beneficios',
    readingTime: 16,
    seoTitle: 'BTM y SEJ 2026: pago anual de agosto y transición al SUE',
    seoDescription:
      'Guía actualizada sobre el pago anual 2026 del BTM y SEJ, las rentas que se reliquidan, cómo revisar el resultado y qué cambia con el SUE desde octubre.',
    keywords: [
      'pago anual BTM 2026',
      'pago anual SEJ 2026',
      'bono trabajo mujer agosto 2026',
      'subsidio empleo joven agosto 2026',
      'SUE Ley 21.808',
      'subsidio unificado empleo octubre 2026',
      'BTM SEJ transición SUE',
    ],
    relatedCalculators: ['calculadora-sueldo-liquido', 'calculadora-costo-empleado-pyme'],
    faq: [
      {
        question: '¿Qué paga el pago anual del BTM y del SEJ de agosto de 2026?',
        answer:
          'Corresponde a la liquidación anual asociada a las rentas del año 2025. El resultado puede ser un depósito, un pago por otra modalidad habilitada o una reliquidación distinta de cero.',
      },
      {
        question: '¿Se puede postular nuevamente al BTM o al SEJ?',
        answer:
          'ChileAtiende informa que no se reciben nuevas postulaciones a estos beneficios por la transición al Subsidio Unificado al Empleo. Las personas ya beneficiarias deben revisar su liquidación y sus datos de pago.',
      },
      {
        question: '¿Cuál es el monto fijo del pago anual BTM o SEJ?',
        answer:
          'No hay un monto único para todas las personas. El cálculo depende de las rentas, cotizaciones, modalidad de pago y reliquidación que corresponda a cada beneficiario.',
      },
      {
        question: '¿El pago anual de agosto es el nuevo SUE?',
        answer:
          'No. El pago anual de agosto de 2026 liquida beneficios BTM o SEJ por el período anterior. El SUE es un beneficio distinto creado por la Ley 21.808, cuya entrada en vigencia está prevista para el 1 de octubre de 2026.',
      },
      {
        question: '¿Quiénes son grupos prioritarios del SUE?',
        answer:
          'La ley contempla grupos como jóvenes de 18 a 24 años, mujeres de 25 a 54 años, personas de 55 años o más y personas con discapacidad desde los 18 años, sujeto a los demás requisitos legales y a la implementación del beneficio.',
      },
    ],
    sources: [
      {
        label: 'ChileAtiende — Pago anual Bono al Trabajo de la Mujer',
        url: 'https://www.chileatiende.gob.cl/fichas/12725-pago-anual-bono-al-trabajo-de-la-mujer-btm',
      },
      {
        label: 'ChileAtiende — Subsidio al Empleo Joven',
        url: 'https://www.chileatiende.gob.cl/fichas/5100-subsidio-al-empleo-joven-sej',
      },
      {
        label: 'SENCE — Fechas de pagos 2026 BTM y SEJ',
        url: 'https://sence.gob.cl/personas/noticias/estas-son-las-fechas-de-pagos-2026-del-bono-al-trabajo-de-la-mujer-y-subsidio-al-empleo-joven',
      },
      {
        label: 'Biblioteca del Congreso Nacional — Ley 21.808',
        url: 'https://www.bcn.cl/leychile/Navegar?idNorma=1222281',
      },
      {
        label: 'SENCE — Subsidio Unificado al Empleo',
        url: 'https://sence.gob.cl/personas/noticias/aprueban-ley-que-crea-subsidio-unificado-al-empleo-con-foco-en-formalidad-y-proteccion-laboral',
      },
    ],
    content: `<aside class="callout callout--legal"><span class="callout__icon" aria-hidden="true">§</span><div class="callout__body"><strong>Subsidio Unificado al Empleo (vigente desde el 1 de octubre de 2026):</strong><p>El nuevo Subsidio Unificado al Empleo reemplazó al BTM, SEJ y SPT (pagos en enero de 2027 a quienes postularon en noviembre; hasta 10% de renta bruta con tope $529.000). Simula tu aporte en la <a href="/calculadoras/calculadora-subsidio-unificado-empleo">calculadora SUE 2027</a>.</p></div></aside>
<p class="article-lead">El pago anual de agosto de 2026 del Bono al Trabajo de la Mujer (BTM) y del Subsidio al Empleo Joven (SEJ) corresponde a la liquidación de las rentas del año 2025. No es un bono nuevo de monto idéntico para todas las personas y tampoco debe confundirse con el Subsidio Unificado al Empleo (SUE), que fue creado por la Ley 21.808 y tiene una implementación posterior.</p>

<aside class="callout callout--warning"><span class="callout__icon" aria-hidden="true">!</span><div class="callout__body"><strong>La fecha y el beneficio importan</strong><p>El pago anual de agosto revisa el período anterior de BTM o SEJ. La transición al SUE no transforma automáticamente ese pago en SUE ni permite asumir un monto fijo. Revisa primero el beneficio que tienes aprobado, el período liquidado y el estado que aparece en la plataforma oficial.</p></div></aside>

<h2>Qué se paga en agosto de 2026</h2>

<p>SENCE informó el calendario de pagos 2026 del BTM y del SEJ. En agosto se realiza el pago anual correspondiente a las rentas de 2025 para quienes cumplieron las condiciones del beneficio en ese período. Por eso, el depósito o resultado que aparezca ahora no se calcula solamente con el sueldo del último mes ni equivale a una asignación universal por estar trabajando.</p>

<p>La liquidación anual puede considerar la información de remuneraciones y cotizaciones que recibió el sistema, la modalidad escogida por la persona beneficiaria y los pagos mensuales que ya fueron entregados como anticipos. Cuando el pago mensual fue un anticipo, la operación anual puede completar una diferencia, dejar un resultado sin pago adicional o generar una reliquidación que deba revisarse con atención.</p>

<div class="data-grid"><div><strong>Beneficio</strong><span>Período que se revisa</span></div><div><strong>Momento informado</strong><span>Agosto de 2026</span></div><div><strong>Resultado</strong><span>Liquidación individual</span></div><div><strong>Nuevo SUE</strong><span>Beneficio distinto, desde octubre</span></div></div>

<p>La ficha de ChileAtiende del BTM identifica este pago como el pago anual correspondiente a las rentas de 2025. La ficha del SEJ también informa el pago anual de 2025 en agosto de 2026. Estas referencias son más útiles que una cifra compartida en redes sociales, porque el monto depende de los antecedentes de cada persona y no de una tarifa plana.</p>

<h2>BTM, SEJ y SUE no son el mismo beneficio</h2>

<p>Durante 2026 pueden aparecer los tres nombres en una misma conversación, pero cumplen funciones distintas:</p>

<table class="article-table"><thead><tr><th>Nombre</th><th>A quién se asocia</th><th>Qué revisar en agosto</th></tr></thead><tbody><tr><td>BTM</td><td>Trabajadoras dependientes o independientes que obtuvieron el beneficio bajo sus reglas vigentes</td><td>Liquidación anual de rentas 2025, pagos anticipados y eventual reliquidación</td></tr><tr><td>SEJ</td><td>Trabajadores jóvenes que obtuvieron el beneficio bajo sus reglas vigentes</td><td>Liquidación anual de rentas 2025, pagos anticipados y eventual reliquidación</td></tr><tr><td>SUE</td><td>Nuevo esquema legal de subsidio al empleo</td><td>Entrada en vigencia e implementación posterior; no reemplaza el pago anual de agosto</td></tr></tbody></table>

<p>ChileAtiende informa que no se reciben nuevas postulaciones al BTM y al SEJ debido a la transición hacia el SUE. Eso no significa que desaparezca la obligación de revisar pagos de períodos anteriores ni que una persona que tuvo BTM o SEJ pase automáticamente a recibir SUE. Son preguntas separadas: primero se liquida el beneficio anterior; después se evalúa el acceso al nuevo régimen cuando estén disponibles sus reglas y canales de operación.</p>

<h2>Cómo interpretar el pago anual del BTM</h2>

<p>El BTM está dirigido a trabajadoras que cumplieron los requisitos del programa. La ficha oficial informa que el pago anual de agosto de 2026 corresponde a las rentas 2025. La edad, el tramo del Registro Social de Hogares, las rentas, las cotizaciones y la forma de trabajo son antecedentes relevantes, pero la pregunta práctica para una beneficiaria que espera el depósito es otra: ¿el sistema recibió correctamente la información que sirve para liquidar ese año?</p>

<p>Si durante 2025 recibiste pagos mensuales, no sumes esos depósitos y los compares con un supuesto monto anual estándar. El pago mensual puede operar como anticipo y la liquidación anual puede ajustar la diferencia. También puede ocurrir que el resultado sea cero, que exista un monto adicional o que aparezca una obligación de restitución, según los antecedentes que SENCE tenga registrados. Un resultado distinto del esperado no se corrige repitiendo la postulación: se revisa la liquidación y se usa el canal de atención correspondiente.</p>

<p>La liquidación también puede verse afectada si hubo cambios de empleador, períodos sin cotización, diferencias entre remuneraciones informadas y pagadas, trabajo independiente o modificaciones en la situación que dio origen al beneficio. No conviene explicar el caso solo con el sueldo líquido: el BTM no es una calculadora de salario y su liquidación usa reglas propias.</p>

<h2>Cómo interpretar el pago anual del SEJ</h2>

<p>El SEJ se orienta a trabajadores jóvenes. La información de ChileAtiende señala, entre otros requisitos, tener entre 18 y menos de 25 años, pertenecer al 40% más vulnerable según el Registro Social de Hogares y cumplir las condiciones de renta y cotizaciones del beneficio. La ficha también diferencia el caso de jóvenes que son estudiantes y las situaciones en que corresponde revisar excepciones o antecedentes adicionales.</p>

<p>Para el pago anual de agosto de 2026, la referencia es nuevamente el año 2025. Una persona puede haber cambiado de jornada, empleador o nivel de renta durante ese año. Por eso el monto anual no debe estimarse multiplicando un pago mensual por doce sin comprobar si existieron anticipos, meses sin pago, topes o ajustes. La liquidación individual es la que permite saber si existe una diferencia a favor o un resultado que requiere aclaración.</p>

<p>Si ya no tienes la edad que se exigía para postular al SEJ, eso no elimina por sí solo el derecho a que se revise un pago asociado a un período anterior en el que eras beneficiario. La edad relevante para la postulación y la liquidación de un período no debe confundirse con la edad que tienes el día en que consultas el resultado.</p>

<h2>Por qué no existe un monto único para todos</h2>

<p>En redes es frecuente encontrar cifras redondeadas como si fueran el pago anual garantizado. Esa forma de comunicarlo es riesgosa. El BTM y el SEJ consideran una fórmula y límites asociados a las rentas, además de la diferencia entre anticipos y liquidación anual. Dos personas con el mismo sueldo en un mes pueden tener resultados diferentes si una recibió anticipos, tuvo meses sin cotizaciones, cambió su modalidad laboral o aparece con información distinta en los registros.</p>

<div class="numeric-example"><strong>Ejemplo de lectura, no de monto:</strong><p>Una beneficiaria recibió pagos mensuales durante parte de 2025 y después cambió de empleador. En agosto de 2026 no debe asumir que el pago anual será el mismo monto mensual multiplicado por doce. Primero debe verificar qué rentas y cotizaciones fueron consideradas, cuánto recibió como anticipo y qué diferencia determinó la liquidación. El ejemplo explica el proceso; no predice el resultado real.</p></div>

<p>Si quieres revisar cómo cambia tu remuneración después de descuentos legales, puedes usar la <a href="/calculadoras/calculadora-sueldo-liquido">calculadora de sueldo líquido</a>. Esa herramienta sirve para separar sueldo bruto, cotizaciones y descuentos habituales; no reemplaza la liquidación oficial del BTM o del SEJ, que depende de antecedentes administrados por SENCE.</p>

<h2>Qué hacer para revisar el resultado y el pago</h2>

<ol class="steps"><li><strong>Identifica el beneficio.</strong> Confirma si tu antecedente corresponde al BTM o al SEJ. No busques el resultado del SUE para explicar un pago anual anterior.</li><li><strong>Ingresa a un canal oficial.</strong> Revisa la información de pago y liquidación en los canales de SENCE o ChileAtiende. Evita enlaces enviados por mensajes que soliciten claves o datos bancarios fuera de los portales oficiales.</li><li><strong>Compara el período.</strong> El pago anual 2026 informado para BTM y SEJ corresponde a las rentas de 2025. Comprueba que estés leyendo el año correcto.</li><li><strong>Revisa la modalidad.</strong> Confirma si el pago se realiza por depósito u otra modalidad habilitada y si tus datos están actualizados.</li><li><strong>Guarda el comprobante.</strong> Descarga o conserva la liquidación, el estado de pago y la respuesta de atención si necesitas reclamar o aclarar una diferencia.</li></ol>

<p>SENCE informó que los pagos mensuales de estos beneficios pueden operar como anticipos de hasta el 75%, quedando el saldo sujeto a la liquidación anual. Esa referencia ayuda a entender por qué el pago anual no equivale necesariamente a otro pago mensual. También explica por qué una persona puede recibir una diferencia menor a la esperada o quedar sin saldo adicional.</p>

<h2>Qué cambia con el Subsidio Unificado al Empleo</h2>

<p>La Ley 21.808 creó el Subsidio Unificado al Empleo. La norma contempla una entrada en vigencia para el 1 de octubre de 2026. SENCE ha explicado que el nuevo subsidio busca apoyar el empleo formal y reemplazar gradualmente los programas anteriores, pero la fecha de entrada en vigencia no convierte el pago anual de agosto en un pago SUE.</p>

<p>La ley contempla grupos prioritarios que incluyen a jóvenes de 18 a 24 años, mujeres de 25 a 54 años, personas de 55 años o más y personas con discapacidad desde los 18 años. También establece requisitos que deben analizarse en conjunto, como límites de ingresos, situación en el Registro Social de Hogares y períodos de desempleo, además de condiciones para el empleador y el trabajador. No es correcto tomar una sola condición —por ejemplo, la edad— como garantía de aprobación.</p>

<p>La ley contempla referencias de subsidio para trabajador y empleador, pero el monto efectivamente aplicable, las fórmulas, topes, procedimientos y documentación deben revisarse conforme a la normativa y a las instrucciones de implementación vigentes. Por esa razón, no presentamos aquí una cifra fija como si fuera el pago asegurado para todas las personas. El SUE se debe consultar cuando el canal oficial esté habilitado y con los datos del contrato y del trabajador a la vista.</p>

<p>Para una empresa que está comparando el costo de contratar, la <a href="/calculadoras/calculadora-costo-empleado-pyme">calculadora de costo empleado PYME</a> puede ordenar sueldo, cotizaciones y costo laboral. Es una estimación operativa y no incorpora automáticamente una eventual aprobación del SUE: el subsidio debe confirmarse por el canal oficial y no debe descontarse del costo como ingreso garantizado antes de la resolución.</p>

<h2>Errores frecuentes al revisar el pago</h2>

<ul><li><strong>Confundir pago anual con pago mensual:</strong> agosto puede mostrar una liquidación anual, no un nuevo anticipo mensual.</li><li><strong>Usar rentas de 2026:</strong> el pago anual informado para agosto de 2026 se refiere a rentas de 2025.</li><li><strong>Buscar un monto universal:</strong> BTM y SEJ no tienen un depósito idéntico para todas las personas.</li><li><strong>Confundir BTM o SEJ con SUE:</strong> el SUE es un beneficio nuevo y la ley fija una entrada en vigencia posterior.</li><li><strong>Contar anticipos como saldo final:</strong> la liquidación anual puede ajustar los pagos ya recibidos.</li><li><strong>Usar una calculadora de sueldo como liquidación:</strong> el sueldo líquido ayuda a entender descuentos laborales, pero no determina el beneficio SENCE.</li><li><strong>Compartir claves o datos bancarios:</strong> consulta solo en sitios oficiales y desconfía de enlaces que pidan información sensible fuera de ellos.</li></ul>

<h2>Checklist para agosto de 2026</h2>

<ol><li>Confirmar si el beneficio anterior era BTM o SEJ.</li><li>Verificar que la consulta corresponde al pago anual de rentas 2025.</li><li>Revisar liquidación, anticipos y modalidad de pago.</li><li>Comparar el resultado con tus antecedentes de trabajo y cotizaciones, sin inventar una cifra esperada.</li><li>Guardar el comprobante y solicitar aclaración por canal oficial si hay una diferencia.</li><li>No asumir que el resultado de agosto es una aprobación automática del SUE.</li><li>Volver a revisar la información oficial cuando se acerque la entrada en vigencia del SUE y estén disponibles sus instrucciones operativas.</li></ol>

<p>En resumen: el pago anual BTM o SEJ de agosto de 2026 mira las rentas de 2025; el monto depende de la liquidación individual y de los anticipos; y el SUE es un beneficio distinto con entrada en vigencia prevista para octubre. Esta separación evita dos errores habituales: esperar un monto fijo y tratar el pago anual como si fuera la primera cuota del nuevo subsidio.</p>

<h2>Fuentes consultadas</h2>
<p>Contenido verificado el 12 de agosto de 2026 con las fichas oficiales de <a href="https://www.chileatiende.gob.cl/fichas/12725-pago-anual-bono-al-trabajo-de-la-mujer-btm" target="_blank" rel="noopener">ChileAtiende para el pago anual del BTM</a> y del <a href="https://www.chileatiende.gob.cl/fichas/5100-subsidio-al-empleo-joven-sej" target="_blank" rel="noopener">SEJ</a>, el <a href="https://sence.gob.cl/personas/noticias/estas-son-las-fechas-de-pagos-2026-del-bono-al-trabajo-de-la-mujer-y-subsidio-al-empleo-joven" target="_blank" rel="noopener">calendario de pagos 2026 de SENCE</a>, la <a href="https://www.bcn.cl/leychile/Navegar?idNorma=1222281" target="_blank" rel="noopener">Ley 21.808 en LeyChile</a> y la información de SENCE sobre el <a href="https://sence.gob.cl/personas/noticias/aprueban-ley-que-crea-subsidio-unificado-al-empleo-con-foco-en-formalidad-y-proteccion-laboral" target="_blank" rel="noopener">Subsidio Unificado al Empleo</a>. Los montos y requisitos del SUE deben revalidarse cuando se publiquen sus instrucciones de implementación.</p>`,
  },
  {
    slug: 'pgu-aumento-septiembre-2026-75-anos',
    embedCalculatorId: 'pgu',
    title: 'PGU septiembre 2026: aumento para personas de 75 años o más',
    description:
      'Qué cambia en septiembre de 2026 para la PGU: quiénes de 75 años o más acceden al monto máximo, cuánto es, cuándo se aplica y qué casos deben consultarse.',
    date: '2026-08-12',
    updatedAt: '2026-12-30',
    category: 'previsional',
    readingTime: 15,
    seoTitle: 'PGU septiembre 2026: aumento para personas de 75 años o más',
    seoDescription:
      'Desde septiembre de 2026, personas beneficiarias de 75 años o más acceden al monto máximo de PGU: $250.275. Revisa fechas, casos automáticos y requisitos.',
    keywords: [
      'aumento PGU septiembre 2026',
      'PGU 75 años septiembre 2026',
      'monto PGU 2026 250275',
      'quién recibe aumento PGU 75 años',
      'PGU cumple 75 años octubre 2026',
      'reforma pensiones PGU 2026',
    ],
    relatedCalculators: ['calculadora-pgu', 'calculadora-comparador-afp'],
    relatedGuia: 'afp-pension-chile',
    faq: [
      {
        question: '¿Cuál es el monto máximo de la PGU desde septiembre de 2026?',
        answer:
          'El monto máximo informado para septiembre de 2026 es $250.275 mensuales. Es un máximo: el monto individual depende de que la persona tenga derecho a PGU y de las reglas que corresponden a su caso.',
      },
      {
        question: '¿A quiénes se les aplica el aumento de PGU en septiembre de 2026?',
        answer:
          'A las personas que tienen derecho a PGU y que al 30 de septiembre de 2026 cumplen o ya cumplieron 75 años. ChileAtiende informa que el incremento para quienes ya son beneficiarios se realiza automáticamente.',
      },
      {
        question: '¿Qué pasa si cumplo 75 años después de septiembre de 2026?',
        answer:
          'Si cumples 75 años entre octubre de 2026 y agosto de 2027, el aumento corresponde desde el mes de tu cumpleaños, siempre que tengas derecho a PGU.',
      },
      {
        question: '¿Toda persona de 75 años recibe PGU automáticamente?',
        answer:
          'No. La edad no reemplaza los requisitos de la PGU. Quienes ya reciben el beneficio pueden tener el incremento automático según su edad, pero una nueva solicitud exige cumplir las condiciones vigentes y ser evaluada por la institución competente.',
      },
      {
        question: '¿Las pensiones de gracia y leyes de reparación tienen un trámite especial?',
        answer:
          'Sí. ChileAtiende informa que ciertos nuevos grupos de 75 años o más pudieron solicitar el beneficio desde junio de 2026 para cobrarlo desde septiembre si cumplen los requisitos. La consulta individual debe hacerse por el canal oficial.',
      },
    ],
    sources: [
      {
        label: 'ChileAtiende — Aumento de la PGU',
        url: 'https://www.chileatiende.gob.cl/fichas/130457-aumento-de-la-pension-garantizada-universal-pgu',
      },
      {
        label: 'ChileAtiende — Fechas clave de la Reforma de Pensiones',
        url: 'https://www.chileatiende.gob.cl/reformadepensiones/fechas-clave',
      },
      {
        label: 'Superintendencia de Pensiones — Disposiciones transitorias Ley 21.735',
        url: 'https://www.spensiones.cl/portal/compendio/596/w3-propertyvalue-10731.html',
      },
      {
        label: 'ChileAtiende — Pensión Garantizada Universal',
        url: 'https://www.chileatiende.gob.cl/fichas/102077-pension-garantizada-universal-pgu',
      },
    ],
    content: `<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">📅</span><div class="callout__body"><strong>Próximo aumento (septiembre 2027):</strong><p>En septiembre de 2027 el monto máximo de la PGU se extiende a todos los mayores de 65 años (Ley 21.735). Revisa el detalle en <a href="/bonos-2027/pgu-2027">PGU 2027</a> y la <a href="/calculadoras/calculadora-pgu">calculadora PGU 2027</a>.</p></div></aside>
<p class="article-lead">En septiembre de 2026 cambia el tramo de edad que accede al monto máximo de la Pensión Garantizada Universal (PGU). Las personas que tienen derecho al beneficio y que al 30 de septiembre cumplen o ya cumplieron 75 años pasan al máximo vigente de <strong>$250.275 mensuales</strong>. La edad importa, pero no convierte por sí sola a una persona en beneficiaria: primero debe existir derecho a PGU.</p>

<p>Esta guía tiene fecha de corte <strong>12 de agosto de 2026</strong> y separa tres situaciones que suelen mezclarse: la persona que ya recibe PGU, la que cumple 75 años después de septiembre y la que pertenece a un nuevo grupo que debe solicitar el beneficio. El dato relevante no es solo “tener 75”, sino saber si la persona ya tiene PGU, qué fecha de nacimiento registra el IPS y si cumple los requisitos generales del beneficio.</p>

<aside class="callout callout--warning"><span class="callout__icon" aria-hidden="true">⚠️</span><div class="callout__body"><strong>El máximo no es un depósito garantizado para cualquier persona de 75 años</strong><p>$250.275 es el monto máximo informado para el nuevo tramo etario. Las personas que ya reciben PGU y cumplen la edad son verificadas por el sistema; una persona que nunca ha tenido PGU debe cumplir las condiciones vigentes y realizar el trámite cuando corresponda.</p></div></aside>

<h2>Qué cambia el 1 de septiembre de 2026</h2>

<p>La Ley 21.735 fijó una implementación gradual del aumento de la PGU por edad. El primer grupo, de 82 años o más, llegó al monto máximo en septiembre de 2025. Luego de un reajuste por IPC, ese máximo quedó en $250.275 desde febrero de 2026. El siguiente paso es septiembre de 2026: el mismo máximo alcanza a quienes tienen derecho a PGU y cumplen o ya cumplieron 75 años.</p>

<table><thead><tr><th>Etapa</th><th>Grupo etario con derecho al máximo</th><th>Monto máximo informado</th></tr></thead><tbody><tr><td>Desde septiembre de 2025</td><td>82 años o más</td><td>$250.000 antes del reajuste posterior</td></tr><tr><td>Desde febrero de 2026</td><td>82 años o más</td><td>$250.275</td></tr><tr><td>Desde septiembre de 2026</td><td>75 años o más, con derecho a PGU</td><td>$250.275</td></tr><tr><td>Desde septiembre de 2027</td><td>65 años o más, con derecho a PGU</td><td>Máximo vigente en esa fecha</td></tr></tbody></table>

<p>La tabla muestra la gradualidad del monto máximo. No sirve para calcular una pensión completa ni para reemplazar una evaluación de elegibilidad. La PGU puede ser inferior al máximo según el caso, y además existen requisitos de edad, residencia, focalización y pensión base que se revisan conforme a las reglas vigentes. Por eso una persona debe distinguir entre “me sube la PGU que ya recibo” y “quiero solicitar PGU por primera vez”.</p>

<h2>Quiénes reciben el aumento de forma automática</h2>

<p>ChileAtiende informa que si una persona ya es beneficiaria de PGU y tiene 75 años o más hasta el 30 de septiembre de 2026, el aumento opera automáticamente desde ese mes. No corresponde presentar una segunda postulación solo para que se aplique el nuevo tramo de edad. El IPS valida mensualmente la edad con los registros y sistemas de información disponibles durante la transición.</p>

<p>Automático no significa que se deba ignorar la liquidación. Cuando llegue el pago de septiembre, conviene comparar el monto de la pensión, la cartola o comprobante y la fecha de nacimiento registrada. Si el monto no refleja el cambio esperado, la persona beneficiaria o su apoderado debe consultar por el canal oficial con su RUN y fecha de nacimiento, no basarse en una tabla compartida por redes sociales.</p>

<div class="numeric-example"><div class="numeric-example__title">Ejemplo de calendario</div><ul><li>Persona que ya recibe PGU y tiene 76 años el 30 de septiembre de 2026.</li><li>Está dentro del grupo etario que accede al monto máximo vigente desde septiembre.</li><li>El IPS debe aplicar el cambio de forma automática si mantiene el derecho a PGU.</li><li>El pago real debe revisarse en el comprobante individual.</li></ul><span class="total">La edad permite el tramo; no reemplaza los requisitos del beneficio</span></div>

<h2>Qué ocurre si cumples 75 años después de septiembre</h2>

<p>La fecha de cumpleaños cambia el mes del incremento. Según ChileAtiende, quienes cumplen 75 años entre octubre de 2026 y agosto de 2027 tienen derecho al aumento desde el mes en que cumplen años, siempre que sean beneficiarios de PGU. No deben esperar hasta septiembre de 2027 para acceder al valor máximo de su tramo etario.</p>

<p>Por ejemplo, una persona que cumple 75 años el 18 de enero de 2027 no entra en la primera validación de septiembre de 2026, pero puede acceder al aumento desde enero de 2027 si ya recibe PGU y cumple las demás condiciones. En cambio, una persona que cumple 75 después de agosto de 2027 queda bajo la etapa siguiente de la gradualidad y debe revisar la regla vigente para ese período.</p>

<p>La fecha relevante es la fecha de nacimiento que consta en los registros institucionales. Si detectas un error en tus datos personales, el primer paso es resolverlo por la vía correspondiente; no es un problema que pueda corregir una calculadora de pensiones ni una solicitud enviada a un correo no oficial.</p>

<h2>Personas que no reciben PGU todavía</h2>

<p>La reforma también abrió de manera gradual el acceso para personas que reciben pensiones de gracia, beneficios de leyes de reparación o tienen calidad de exoneradas políticas, bajo las condiciones que establece la normativa. Para el grupo de 75 años o más, ChileAtiende informó una solicitud anticipada desde junio de 2026 para que, si cumplían los requisitos, pudieran recibir el beneficio desde septiembre.</p>

<p>Ese trámite no debe confundirse con el aumento automático de una persona ya beneficiaria. Si alguien no recibe PGU, tiene que consultar su caso: puede existir una condición especial que permita solicitarla, pero también pueden faltar requisitos generales. La autoridad evalúa residencia, focalización y antecedentes previsionales; la edad solo define la etapa de implementación del monto máximo.</p>

<p>Las personas pensionadas de montepío de CAPREDENA o DIPRECA tienen otra calendarización. La información pública indica que su acceso a un monto complementario para alcanzar la PGU se contempla desde septiembre de 2027, sujeto a sus requisitos. No corresponde prometerles el aumento de septiembre de 2026 como si pertenecieran al mismo grupo.</p>

<h2>Los requisitos generales de la PGU siguen importando</h2>

<p>La PGU no se otorga únicamente por cumplir una edad. ChileAtiende mantiene requisitos sobre tener 65 años o más, no pertenecer al 10% más rico de la población según el Puntaje de Focalización Previsional, acreditar residencia en Chile y cumplir las condiciones relacionadas con la pensión base. Las reglas pueden contemplar situaciones particulares y excepciones; por eso la consulta individual es indispensable para una solicitud nueva.</p>

<p>La persona que ya recibe PGU no debería usar este artículo para volver a calcular toda su elegibilidad desde cero. Debe revisar el pago y, si hay una discrepancia, preguntar por su caso. La persona que nunca ha recibido PGU tampoco debe concluir que será aprobada solo por su edad: antes de iniciar un trámite conviene reunir sus antecedentes y usar el canal de consulta del IPS o ChileAtiende.</p>

<h2>Cómo revisar si te corresponde el cambio</h2>

<ol class="steps"><li><strong>Confirma si ya recibes PGU.</strong> Revisa la liquidación de pensión, cartola o consulta oficial.</li><li><strong>Verifica la fecha de nacimiento.</strong> Distingue si al 30 de septiembre de 2026 tienes 75 años o si los cumples después.</li><li><strong>Consulta con tu RUN y fecha de nacimiento.</strong> ChileAtiende habilita una consulta oficial para conocer cuándo corresponde aumento o acceso.</li><li><strong>Revisa el pago de septiembre.</strong> Si ya eras beneficiario y estabas en el tramo, contrasta el monto y conserva el comprobante.</li><li><strong>Separa aumento de solicitud nueva.</strong> Si nunca recibiste PGU, revisa requisitos y canal de postulación; no asumas automatismo.</li><li><strong>Evita intermediarios.</strong> El trámite y las consultas se realizan por canales institucionales; no pagues a terceros por “activar” el aumento.</li></ol>

<p>La <a href="/calculadoras/calculadora-pgu">calculadora PGU</a> puede servir para explorar un escenario referencial, pero no verifica residencia, focalización ni los registros del IPS. Para entender comisiones, pensión autofinanciada y decisiones previsionales de largo plazo, revisa también la <a href="/guias/afp-pension-chile">guía de AFP y pensión en Chile</a>. Ninguna de esas herramientas reemplaza la consulta individual de la autoridad.</p>

<h2>Preguntas que aparecen en septiembre</h2>

<h3>¿El aumento se suma por completo a mi pensión?</h3>
<p>La PGU es un beneficio que se paga junto con la pensión según corresponda, pero el máximo publicado no permite inferir el total final de una persona. El monto individual puede depender de las reglas de pensión base y de la situación previsional. Revisa la liquidación y no calcules el nuevo total sumando una cifra estándar sin verificar el caso.</p>

<h3>¿Tengo que ir a una oficina si ya recibo PGU?</h3>
<p>Para el cambio etario de quienes ya son beneficiarios, ChileAtiende señala que el aumento es automático. Una visita o solicitud puede ser necesaria si hay una duda, un dato inconsistente o una situación distinta, pero no debe hacerse una postulación duplicada solo porque se acerca septiembre.</p>

<h3>¿Qué pasa con quienes reciben APSV?</h3>
<p>La normativa transitoria contempla que el IPS revise situaciones en que puede ser más favorable reemplazar un Aporte Previsional Solidario de Vejez por PGU más bono compensatorio. Para el grupo de 75 años, las notificaciones se contemplan durante octubre de 2026. No renuncies a un beneficio por una interpretación general: espera la comunicación oficial o solicita orientación institucional.</p>

<h2>Checklist antes de mirar el pago</h2>

<ul><li>¿Ya recibes PGU o sería una solicitud nueva?</li><li>¿Tienes 75 años al 30 de septiembre de 2026?</li><li>Si cumples años después, ¿identificaste el mes exacto de tu cumpleaños?</li><li>¿Consultaste el estado con RUN y fecha de nacimiento en un canal oficial?</li><li>¿Guardaste el comprobante de septiembre si esperas el incremento?</li><li>¿Evitaste compartir RUN, claves o datos bancarios en redes sociales?</li><li>¿Separaste el monto máximo de una estimación de tu pago individual?</li></ul>

<p>El cambio de septiembre es relevante porque adelanta el monto máximo de PGU a un grupo grande de pensionados. La acción concreta es sencilla: si ya recibes PGU y tienes 75 años o más, revisa el pago; si cumples 75 después, identifica tu mes de cumpleaños; y si nunca has tenido PGU, consulta los requisitos y el trámite. La diferencia entre esas tres situaciones evita promesas que el sistema no puede cumplir.</p>

<h2>Fuentes consultadas</h2>
<p>Contenido verificado el 12 de agosto de 2026 con la <a href="https://www.chileatiende.gob.cl/fichas/130457-aumento-de-la-pension-garantizada-universal-pgu" target="_blank" rel="noopener">ficha de aumento de PGU de ChileAtiende</a>, las <a href="https://www.chileatiende.gob.cl/reformadepensiones/fechas-clave" target="_blank" rel="noopener">fechas clave de la Reforma de Pensiones</a>, el <a href="https://www.spensiones.cl/portal/compendio/596/w3-propertyvalue-10731.html" target="_blank" rel="noopener">compendio transitorio de la Superintendencia de Pensiones</a> y la <a href="https://www.chileatiende.gob.cl/fichas/102077-pension-garantizada-universal-pgu" target="_blank" rel="noopener">ficha general de PGU</a>. Los requisitos y pagos individuales deben confirmarse mediante la consulta oficial.</p>`,
  },
  {
    slug: 'asignacion-familiar-2026-tramos-montos',
    embedCalculatorId: 'asignacion-familiar',
    title: 'Asignación Familiar 2026: tramos, montos y pago por cada carga',
    description:
      'Montos vigentes de la Asignación Familiar 2026, cómo leer los tramos de ingreso, quién paga el beneficio y qué revisar antes de reclamar por una carga.',
    date: '2026-08-12',
    updatedAt: '2026-12-30',
    category: 'familia',
    readingTime: 15,
    seoTitle: 'Asignación Familiar 2026: tramos, montos y pago por carga',
    seoDescription:
      'Tramos 2026: $22.601, $13.870 o $4.382 por carga (Ley 21.830). En 2027 se reajustan con el IMM; los valores salen en el decreto (hasta el 15-01).',
    keywords: [
      'asignación familiar 2026 montos',
      'tramos asignación familiar 2026',
      'cuánto pagan por carga familiar 2026',
      'asignación familiar $22601',
      'asignación familiar por invalidez doble',
      'cómo se paga asignación familiar trabajador dependiente',
    ],
    relatedCalculators: ['calculadora-asignacion-familiar', 'calculadora-sueldo-liquido'],
    relatedGuia: 'familia-pension-alimenticia-chile',
    faq: [
      {
        question: '¿Cuánto paga la Asignación Familiar en 2026?',
        answer:
          'ChileAtiende informa $22.601, $13.870 o $4.382 por causante reconocido, según el tramo de ingreso. Sobre $1.478.539 no hay pago monetario, aunque pueden mantenerse otros derechos asociados.',
      },
      {
        question: '¿La Asignación Familiar se paga por cada hijo o carga?',
        answer:
          'Se paga por cada causante de asignación familiar que esté reconocido. Antes de multiplicar un monto debes confirmar que la carga esté acreditada y que el tramo de ingreso usado sea el correcto.',
      },
      {
        question: '¿Quién paga la Asignación Familiar a un trabajador dependiente?',
        answer:
          'En el caso de trabajadores dependientes, el empleador debe pagarla mensualmente junto con el sueldo. Pensionados, independientes y personas con subsidios tienen modalidades distintas que informa ChileAtiende.',
      },
      {
        question: '¿Qué pasa si el ingreso supera $1.478.539?',
        answer:
          'No corresponde pago monetario de Asignación Familiar en ese tramo, según la ficha oficial. Eso no significa necesariamente perder todos los beneficios que puedan depender de tener una carga acreditada.',
      },
      {
        question: '¿La carga por invalidez recibe un monto distinto?',
        answer:
          'Sí. ChileAtiende señala que si la Asignación Familiar corresponde por invalidez, el monto es el doble del valor que corresponda al tramo de ingreso.',
      },
    ],
    sources: [
      {
        label: 'ChileAtiende — Asignación Familiar',
        url: 'https://www.chileatiende.gob.cl/tramites/25878',
      },
      {
        label: 'ChileAtiende — Asignación Familiar (ficha PDF)',
        url: 'https://www.chileatiende.gob.cl/fichas/25878/1/pdf',
      },
      {
        label: 'SUSESO — Compendio de normas de Asignación Familiar',
        url: 'https://www.suseso.cl/620/alt-propertyvalue-596461.pdf',
      },
      {
        label: 'SUSESO — Tabla de tramos (oficio 498133)',
        url: 'https://www.suseso.gob.cl/606/w3-article-498133.html',
      },
      {
        label: 'SUSESO — Circular 3911, plataforma integrada de prestaciones familiares',
        url: 'https://www.suseso.cl/609/articles-773957_archivo_01.pdf',
      },
      {
        label: 'BCN LeyChile — Ley 21.830 (art. 4, montos y tramos desde el 01-05-2026)',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1225354',
      },
      {
        label: 'BCN LeyChile — Ley 18.987, art. 1 (tramos de Asignación Familiar)',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=30355',
      },
    ],
    content: `<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">📅</span><div class="callout__body"><strong>Actualización 2027:</strong><p>Estos valores corresponden a mayo–diciembre de 2026. Simula tu tramo con la <a href="/calculadoras/calculadora-asignacion-familiar">calculadora de Asignación Familiar 2027</a> (se actualizará tras el decreto de la Ley 21.830).</p></div></aside>
<p class="article-lead">La Asignación Familiar 2026 no es un monto único para todos los hogares. Se paga por cada causante reconocido y cambia según el tramo de ingreso de la persona beneficiaria. Los valores publicados por ChileAtiende son <strong>$22.601, $13.870 o $4.382</strong> por carga; sobre el último umbral no corresponde pago monetario, aunque la acreditación de la carga puede seguir siendo relevante para otros beneficios.</p>
<p>El 1 de enero de 2027 los tramos de ingreso se reajustan en la misma proporción que el ingreso mínimo mensual, según el artículo 6 de la Ley 21.830. Los valores exactos de 2027 salen en un decreto, a más tardar el 15 de enero de 2027. Mientras tanto, los montos de esta guía son los vigentes desde el 1 de mayo de 2026.</p>

<p>Esta guía fue revisada el <strong>10 de noviembre de 2026</strong> con la ficha vigente de ChileAtiende y la normativa de la Superintendencia de Seguridad Social (SUSESO). Antes de calcular un total, hay que resolver cuatro preguntas: quién es la persona beneficiaria, cuántas cargas están acreditadas, qué tramo de ingreso se aplica y por qué vía se paga. Si falta una de esas piezas, multiplicar “monto por hijos” puede producir una expectativa equivocada.</p>

<aside class="callout callout--warning"><span class="callout__icon" aria-hidden="true">⚠️</span><div class="callout__body"><strong>No confundas carga familiar con pago automático</strong><p>Que una persona esté a cargo de un hijo, hija u otro causante no significa que el pago aparecerá sin reconocimiento previo. El tramo, el ingreso considerado y la entidad pagadora deben quedar correctamente registrados. Una liquidación de sueldo sin el beneficio no siempre es un error de cálculo: puede faltar acreditar o actualizar antecedentes.</p></div></aside>

<h2>Montos vigentes de la Asignación Familiar en 2026</h2>

<p>ChileAtiende informa los siguientes valores por cada causante de Asignación Familiar. Los montos son mensuales para quienes reciben el beneficio por esa modalidad y dependen del nivel de ingreso que se determine para la persona beneficiaria:</p>

<table><thead><tr><th>Ingreso informado en la ficha oficial</th><th>Monto por causante</th><th>Cómo leer el tramo</th></tr></thead><tbody><tr><td>Hasta $649.039</td><td>$22.601</td><td>Tramo de mayor monto</td></tr><tr><td>Sobre $649.039 y hasta $947.990</td><td>$13.870</td><td>Tramo intermedio</td></tr><tr><td>Sobre $947.990 y hasta $1.478.539</td><td>$4.382</td><td>Tramo de menor monto con pago</td></tr><tr><td>Sobre $1.478.539</td><td>Sin pago monetario</td><td>La carga puede conservar relevancia para otros beneficios</td></tr></tbody></table>

<p>Los bordes entre tramos deben consultarse con la entidad administradora si el ingreso queda muy cerca del corte. La ficha de ChileAtiende muestra los rangos para orientar la consulta, pero una liquidación puede considerar antecedentes que no se ven en un solo mes. No conviertas un ingreso extraordinario o un bono aislado en una conclusión definitiva sin confirmar cómo se determina el tramo en tu situación.</p>

<p>La regla “por causante” también es importante. El monto no se paga una vez por familia sin importar el número de cargas reconocidas; se aplica por cada causante acreditado. Aun así, no corresponde sumar personas solo porque viven en el hogar. Deben estar reconocidas dentro del régimen y no existir una incompatibilidad o duplicidad de pago que corresponda resolver.</p>

<div class="numeric-example"><div class="numeric-example__title">Ejemplo de lectura, no de reconocimiento</div><ul><li>Persona beneficiaria en el tramo de $13.870.</li><li>Dos causantes ya reconocidos por la entidad competente.</li><li>$13.870 × 2 = $27.740 como referencia mensual.</li><li>El resultado cambia si el tramo, número de cargas o modalidad de pago no coincide.</li></ul><span class="total">Verifica reconocimiento y tramo antes de proyectar un presupuesto</span></div>

<h2>Qué cambia el 1 de enero de 2027</h2>
<p>La Ley 21.830, artículo 6, dispone que, a contar del 1 de enero de 2027, se elevan en la misma proporción en que aumente el ingreso mínimo mensual del artículo 1 «los montos señalados en los artículos 2 y 3, así como los tramos de ingresos mensuales establecidos en los artículos 4 y 5». Un decreto supremo del Ministerio de Hacienda, suscrito también por el Ministro del Trabajo y Previsión Social, debe fijar los valores resultantes a más tardar el 15 de enero de 2027.</p>
<p>El artículo 1 reajusta el ingreso mínimo de 18 a 65 años según el IPC acumulado entre el 1 de mayo y el 31 de diciembre de 2026. Ese IPC y el decreto todavía no existen, así que esta página no anticipa montos ni cortes de 2027. El artículo 6 habla de «tramos de ingresos mensuales» en los artículos 4 y 5; no adelantamos, ni para afirmarlo ni para negarlo, qué hará el decreto con los montos por carga vigentes ($22.601, $13.870 y $4.382). Hasta que se publique, la calculadora y la tabla siguen en valores 2026. El artículo 7 solo manda enviar un proyecto de ley para un reajuste que rija desde el 1 de julio de 2027; no fija montos.</p>

<h2>Qué significa “por cada causante reconocido”</h2>

<p>El régimen usa el término <strong>causante</strong> para la persona que da origen al beneficio. En la práctica cotidiana se habla de “carga familiar”, pero el pago exige que exista reconocimiento conforme al procedimiento de la entidad administradora. La relación familiar, edad, estudio, dependencia o condición de invalidez pueden ser antecedentes relevantes según el tipo de causante; no se deben reemplazar por una declaración informal en la empresa.</p>

<p>Para revisar un pago, no basta contar hijos o integrantes de una familia. Pregunta primero qué causantes aparecen acreditados, desde qué fecha y bajo qué persona beneficiaria. En familias donde ambos padres trabajan o existe otro responsable, también hay que evitar que dos personas intenten recibir simultáneamente el mismo beneficio por un mismo causante. La entidad competente debe resolver la asignación y las actualizaciones.</p>

<p>Si la Asignación Familiar se concede por invalidez, ChileAtiende informa que corresponde el doble del monto del tramo. Esa regla requiere que la situación esté reconocida por el sistema aplicable; no se obtiene solo marcando una casilla en una calculadora o adjuntando un certificado a un correo no institucional.</p>

<h2>Quién paga según tu situación laboral</h2>

<p>El valor por causante puede ser el mismo tramo, pero el canal de pago cambia. ChileAtiende diferencia varias situaciones y conviene mirarlas por separado:</p>

<table><thead><tr><th>Situación</th><th>Forma de pago que informa ChileAtiende</th><th>Qué revisar</th></tr></thead><tbody><tr><td>Trabajadora o trabajador dependiente</td><td>El empleador la paga mensualmente junto con la remuneración</td><td>Liquidación de sueldo, causantes y tramo</td></tr><tr><td>Trabajador independiente que emite boletas</td><td>El IPS puede pagar anualmente, según obligación y períodos cotizados</td><td>Cotizaciones, reconocimiento y cierre del año</td></tr><tr><td>Trabajador que cotiza por cuenta propia</td><td>Se relaciona con el pago de cotizaciones o aportes</td><td>Entidad administradora y cotizaciones realizadas</td></tr><tr><td>Pensionada o pensionado</td><td>IPS o AFP la paga junto con la pensión, según corresponda</td><td>Liquidación de pensión y cargas vigentes</td></tr><tr><td>Personas con ciertos subsidios</td><td>Se paga mensualmente con el subsidio</td><td>Tipo de subsidio y entidad pagadora</td></tr></tbody></table>

<p>Esta diferencia evita errores frecuentes. Una persona independiente puede esperar que el beneficio aparezca cada mes en su banco, cuando su modalidad se paga de forma anual. Un trabajador dependiente puede mirar solo el sueldo líquido y no advertir que la carga dejó de aparecer porque venció un reconocimiento o cambió el ingreso utilizado. Un pensionado puede buscar la asignación en la liquidación equivocada. Antes de reclamar, identifica el régimen y quien administra el pago.</p>

<h2>Cómo se relaciona con el sueldo líquido</h2>

<p>La Asignación Familiar se paga junto con la remuneración cuando corresponde a un trabajador dependiente, pero no se debe confundir con el sueldo imponible ni con una cotización. La <a href="/calculadoras/calculadora-sueldo-liquido">calculadora de sueldo líquido</a> sirve para ordenar descuentos previsionales e impuesto sobre la remuneración; la Asignación Familiar requiere, además, la información de causantes acreditados y tramo de ingreso.</p>

<p>Por eso una diferencia entre una calculadora de sueldo y la liquidación real no prueba por sí misma que haya un error. Puede haber asignaciones familiares, movilización, colación, bonos, descuentos voluntarios u otros conceptos. La forma correcta de revisar es separar haberes imponibles, no imponibles, descuentos y beneficios familiares, y después comparar cada línea con el documento de la empresa o entidad pagadora.</p>

<h2>Cómo verificar que una carga está bien registrada</h2>

<ol class="steps"><li><strong>Identifica a la persona beneficiaria.</strong> Confirma quién recibe actualmente la asignación por el causante.</li><li><strong>Revisa los causantes reconocidos.</strong> No supongas que una carga nueva aparece de inmediato en la liquidación.</li><li><strong>Comprueba el tramo.</strong> Contrasta el ingreso utilizado con la información que maneja la entidad administradora.</li><li><strong>Ubica la modalidad de pago.</strong> Dependiente, independiente, pensionado o persona con subsidio no revisan el mismo documento.</li><li><strong>Guarda antecedentes.</strong> Conserva liquidaciones, certificados y comprobantes de la solicitud o actualización.</li><li><strong>Usa el canal competente.</strong> Si existe una diferencia, consulta a empleador, caja, IPS, AFP u organismo administrador según tu caso.</li></ol>

<p>La <a href="/calculadoras/calculadora-asignacion-familiar">calculadora de Asignación Familiar</a> permite estimar un monto a partir de tramo y número de causantes. Úsala como una comprobación inicial, no como constancia de reconocimiento. Si el sistema oficial tiene una carga distinta, prevalece esa información hasta que se actualice por la vía correspondiente.</p>

<h2>Qué significa no recibir pago desde el último umbral</h2>

<p>Sobre $1.478.539, la ficha vigente informa que no hay derecho a pago monetario de Asignación Familiar. Esa frase suele interpretarse como si la carga desapareciera para todos los efectos. ChileAtiende aclara que, aunque no exista pago, pueden mantenerse otras prestaciones y beneficios asociados. La conclusión correcta es más acotada: no proyectes un depósito mensual en ese tramo, pero tampoco elimines una carga acreditada sin revisar qué otros trámites podrían requerirla.</p>

<p>También es importante no usar un mes de ingreso alto para decidir de inmediato que el beneficio se pierde de manera permanente. Si hubo un término de contrato, cambio de jornada, comisión extraordinaria u otra variación, pregunta cómo se aplica la regla a tu período. La respuesta depende del régimen y los antecedentes registrados, no de una captura aislada de una liquidación.</p>

<h2>Errores comunes al calcular</h2>

<ul><li><strong>Multiplicar por hijos sin reconocimiento:</strong> el cálculo usa causantes acreditados, no una lista informal del hogar.</li><li><strong>Usar el tramo más alto para todos:</strong> los $22.601 solo corresponden al primer tramo informado.</li><li><strong>Confundir pago por carga con bono familiar:</strong> la Asignación Familiar no es un aporte único anual ni un beneficio idéntico para todas las familias.</li><li><strong>Esperar pago mensual siendo independiente:</strong> la modalidad puede ser anual y depender de cotizaciones.</li><li><strong>Olvidar el doble por invalidez:</strong> aplica cuando esa condición está reconocida, no como un incremento automático.</li><li><strong>Interpretar “sin pago” como pérdida de toda carga:</strong> pueden existir otros beneficios asociados que deben consultarse.</li><li><strong>Revisar solo el líquido:</strong> mira las líneas de la liquidación y el documento que administra el beneficio.</li></ul>

<h2>Checklist para una diferencia en la liquidación</h2>

<ol><li>Confirma el número de causantes reconocidos.</li><li>Ubica el tramo de ingreso informado por ChileAtiende.</li><li>Identifica si el pago debería ser mensual o anual según tu situación.</li><li>Compara el monto por causante con la liquidación o pensión.</li><li>Revisa si existe una condición de invalidez acreditada.</li><li>Guarda el comprobante antes de pedir una rectificación.</li><li>Contacta a la entidad que administra tu caso, no a un tercero que prometa “activar” la carga.</li></ol>

<p>La Asignación Familiar puede parecer una operación corta, pero depende de registros que una calculadora no ve. Los montos vigentes permiten estimar el orden de magnitud; el reconocimiento de la carga, el tramo y la modalidad de pago deciden si la estimación aparece realmente en una liquidación. Revisar esos tres puntos es más útil que buscar una cifra única para todo 2026.</p>

<h2>Más preguntas sobre la asignación familiar</h2>
<p><strong>¿La asignación familiar cambia el 1 de enero de 2027?</strong><br>Sí, en el sentido de que la Ley 21.830 ordena reajustar, en la misma proporción que el ingreso mínimo, los tramos de ingresos de los artículos 4 y 5 (y los montos de los artículos 2 y 3). Los valores resultantes los fija un decreto, a más tardar el 15 de enero de 2027.</p>
<p><strong>¿Ya se conocen los montos de la asignación familiar 2027?</strong><br>No. Ni el IPC de mayo a diciembre de 2026 ni el decreto están publicados. Hasta entonces, esta guía usa solo los tramos y montos vigentes desde el 1 de mayo de 2026.</p>
<p>Para no confundir este beneficio con el Aporte Familiar Permanente (conocido como Bono Marzo), revisa la <a href="/calculadoras/calculadora-aporte-familiar-permanente">calculadora de Aporte Familiar Permanente</a>. El ingreso mínimo que usa el reajuste de 2027 se explica en <a href="/blog/sueldo-minimo-2026-calcular-liquido">sueldo mínimo 2026</a>. La asignación familiar no es imponible: puedes ver su efecto en el <a href="/calculadoras/calculadora-sueldo-liquido">cálculo de sueldo líquido</a>.</p>

<h2>Fuentes consultadas</h2>
<p>Contenido verificado el 10 de noviembre de 2026 con la <a href="https://www.chileatiende.gob.cl/tramites/25878" target="_blank" rel="noopener">ficha de Asignación Familiar de ChileAtiende</a>, su <a href="https://www.chileatiende.gob.cl/fichas/25878/1/pdf" target="_blank" rel="noopener">versión PDF</a>, el <a href="https://www.suseso.cl/620/alt-propertyvalue-596461.pdf" target="_blank" rel="noopener">compendio de normas de SUSESO</a>, la <a href="https://www.suseso.gob.cl/606/w3-article-498133.html" target="_blank" rel="noopener">tabla de tramos de SUSESO (oficio 498133)</a>, la <a href="https://www.suseso.cl/609/articles-773957_archivo_01.pdf" target="_blank" rel="noopener">Circular 3911</a>, la <a href="https://www.bcn.cl/leychile/navegar?idNorma=1225354" target="_blank" rel="noopener">Ley 21.830 en LeyChile</a> (art. 4, que fija los montos y tramos vigentes desde el 1 de mayo de 2026) y la <a href="https://www.bcn.cl/leychile/navegar?idNorma=30355" target="_blank" rel="noopener">Ley 18.987 en LeyChile</a>. Los tramos y antecedentes individuales deben confirmarse con la entidad administradora correspondiente.</p>`,
  },
  {
    slug: 'contribuciones-cuarta-cuota-noviembre-2026',
    embedCalculatorId: 'contribuciones',
    title: 'Cuarta cuota de contribuciones 2026: vence el lunes 30 de noviembre',
    description:
      'El 30 de noviembre de 2026 vence la cuarta cuota del impuesto territorial. Cuánto pagas según avalúo fiscal con las reglas del 2º semestre 2026, cómo verificar tu aviso en el SII y dónde pagar.',
    date: '2026-09-23',
    updatedAt: '2026-12-30',
    category: 'vivienda',
    readingTime: 13,
    relatedGuia: 'hogar-servicios-basicos-chile',
    seoTitle: 'Contribuciones: cuarta cuota vence 30 de noviembre 2026',
    seoDescription:
      'La cuarta cuota de contribuciones 2026 vence el lunes 30 de noviembre. Exención $61.711.570, tasas 0,893% y 1,042%, ejemplos y canales de pago TGR.',
    keywords: [
      'contribuciones noviembre 2026',
      'cuarta cuota contribuciones',
      'pago contribuciones 30 noviembre',
      'impuesto territorial 2026',
      'exención contribuciones 2026',
      'contribuciones segunda semestre 2026',
      'avalúo fiscal sii',
      'convenio de pago contribuciones',
    ],
    relatedCalculators: ['calculadora-contribuciones', 'calculadora-utm-clp'],
    faq: [
      {
        question: '¿Cuándo vence la cuarta cuota de contribuciones 2026?',
        answer:
          'El lunes 30 de noviembre de 2026. Las cuotas del impuesto territorial vencen el 30 de abril, 30 de junio, 30 de septiembre y 30 de noviembre. Si el vencimiento cae sábado, domingo o feriado, puedes pagar el día hábil siguiente sin recargo.',
      },
      {
        question:
          '¿Cuál es la exención de contribuciones para viviendas en el segundo semestre de 2026?',
        answer:
          'Para propiedades de destino habitacional, la exención es de $61.711.570 de avalúo fiscal, vigente desde el 1 de julio de 2026. Si tu avalúo no supera ese monto, no pagas contribuciones. En el primer semestre de 2026 la exención fue de $60.030.710.',
      },
      {
        question: '¿Dónde se paga la cuarta cuota de contribuciones?',
        answer:
          'En el sitio de Tesorería General de la República (TGR), en sus oficinas, en bancos autorizados, en CajaVecina (con cupón de pago y monto menor a $200.000) y en Sencillito. También puedes inscribir pago automático PAC para las cuatro cuotas.',
      },
      {
        question: '¿Qué pasa si no pago la cuarta cuota a tiempo?',
        answer:
          'El atraso genera reajustes e intereses según el Código Tributario. El monto actualizado se consulta en TGR. Las deudas de contribuciones pueden regularizarse con un convenio de pago de hasta 24 cuotas mensuales.',
      },
    ],
    content: `<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">📅</span><div class="callout__body"><strong>Registro histórico 2026:</strong><p>Para el año 2027, estima tu cuota con la <a href="/calculadoras/calculadora-contribuciones">calculadora de contribuciones 2027</a>. Si tienes 65 años o más, revisa la exención del 100% en <a href="/guias/chao-contribuciones-2027-adultos-mayores-65">Chao Contribuciones 2027 (plazo extendido al 30 de junio)</a>.</p></div></aside>
<p>Calcula tu cuota con la <a href="/calculadoras/calculadora-contribuciones">calculadora de contribuciones</a>.</p>
<p>El <strong>lunes 30 de noviembre de 2026</strong> vence la cuarta y última cuota del impuesto territorial del año. La tercera cuota venció el 30 de septiembre. Si el aviso de pago no llegó por correo —algo frecuente—, la obligación existe igual: el propietario debe consultar su giro en el sitio de Tesorería General de la República (TGR) o del SII y pagar en la fecha.</p>
<p>Este artículo explica cuánto corresponde pagar con las reglas vigentes del segundo semestre de 2026, cómo verificar tu avalúo y tu aviso, y qué opciones hay si el pago ya está atrasado. Fecha de corte: 23 de septiembre de 2026.</p>

<h2>Calendario de contribuciones 2026</h2>
<table>
<thead><tr><th>Cuota</th><th>Vencimiento</th><th>Estado</th></tr></thead>
<tbody>
<tr><td>Primera</td><td>30 de abril de 2026</td><td>Vencida</td></tr>
<tr><td>Segunda</td><td>30 de junio de 2026</td><td>Vencida</td></tr>
<tr><td>Tercera</td><td>30 de septiembre de 2026</td><td>Vencida</td></tr>
<tr><td><strong>Cuarta</strong></td><td><strong>30 de noviembre de 2026 (lunes)</strong></td><td>Pendiente</td></tr>
</tbody>
</table>
<p>Cuando el día de vencimiento cae sábado, domingo o feriado, TGR permite pagar el día hábil inmediatamente siguiente sin recargo. El 30 de noviembre de 2026 es lunes, así que no hay extensión: el plazo corre hasta ese día.</p>

<h2>Cómo se calcula la contribución en el segundo semestre de 2026</h2>
<p>Las contribuciones se calculan sobre el <strong>avalúo fiscal</strong> de la propiedad, un valor administrativo que determina el SII y que no es el precio comercial. Los montos exentos y el punto donde cambia la tasa se reajustan por IPC cada semestre; para el segundo semestre de 2026 el SII aplicó un factor de 1,028 sobre los valores del primer semestre.</p>
<p>Para propiedades de <strong>destino habitacional</strong>, los parámetros vigentes desde el 1 de julio de 2026 son:</p>
<ul>
<li><strong>Exención habitacional:</strong> $61.711.570 de avalúo fiscal (en el primer semestre fue $60.030.710). Si el avalúo no supera ese monto, no hay contribución.</li>
<li><strong>Tasa 0,893% anual</strong> sobre la parte del avalúo que excede la exención, mientras el avalúo total no supere el umbral de cambio de tasa.</li>
<li><strong>Umbral de cambio de tasa:</strong> $220.398.431 de avalúo total. Sobre el exceso se aplica la <strong>tasa general de 1,042%</strong> más la <strong>sobretasa de beneficio fiscal de 0,025%</strong>.</li>
</ul>
<p>Para destinos <strong>no habitacionales</strong> (comercial, industrial, sitios no edificados) no hay exención: pagan 1,042% anual más la sobretasa fiscal de 0,025% sobre el avalúo completo. Los <strong>sitios no edificados, propiedades abandonadas y pozos lastreros urbanos</strong> suman además una sobretasa equivalente al 100% de la tasa vigente —con excepciones en áreas de extensión urbana o terrenos urbanizables y fuera del área de servicios de agua potable y alcantarillado—.</p>
<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">ℹ️</span><div class="callout__body"><strong>El umbral se compara contra el avalúo total</strong><p>Un detalle que cambia el resultado: el punto donde la tasa sube de 0,893% a 1,042% se compara contra el <strong>avalúo fiscal total</strong> de la propiedad, no contra la parte que excede la exención. La guía de cálculo del SII lo ejemplifica así y así lo aplica la calculadora de este sitio.</p></div></aside>

<h2>Ejemplos con las reglas del segundo semestre de 2026</h2>
<p>Los siguientes valores fueron calculados con la <a href="/calculadoras/calculadora-contribuciones">calculadora de contribuciones</a> de este sitio, que aplica los parámetros oficiales del semestre:</p>
<table>
<thead><tr><th>Caso</th><th>Avalúo fiscal</th><th>Contribución anual</th><th>Cuota (1 de 4)</th></tr></thead>
<tbody>
<tr><td>Vivienda bajo la exención</td><td>$60.000.000</td><td>$0 (exenta)</td><td>$0</td></tr>
<tr><td>Vivienda</td><td>$100.000.000</td><td>$341.916</td><td>$85.479</td></tr>
<tr><td>Vivienda sobre el umbral</td><td>$250.000.000</td><td>$1.732.922</td><td>$433.231</td></tr>
<tr><td>Local comercial</td><td>$100.000.000</td><td>$1.067.000</td><td>$266.750</td></tr>
</tbody>
</table>
<p>En la vivienda de $250 millones se ve el efecto del cambio de tasa: la porción entre la exención y el umbral tributa a 0,893%, y los $29.601.569 que superan el umbral tributan a 1,042% más 0,025% de sobretasa fiscal. En el local comercial no hay exención: los $100 millones completos tributan a 1,042% más 0,025%.</p>
<div class="numeric-example"><div class="numeric-example__title">Vivienda de avalúo $250.000.000 — desglose anual (2º semestre 2026)</div><ul><li>Tramo bajo: ($220.398.431 − $61.711.570) × 0,893% = $1.417.074</li><li>Tramo alto: ($250.000.000 − $220.398.431) × 1,042% = $308.448</li><li>Sobretasa fiscal: $29.601.569 × 0,025% = $7.400</li></ul><span class="total">Total anual $1.732.922 · cuota $433.231</span></div>
<p>El mismo desglose explica por qué una vivienda apenas por encima de la exención paga poco y una de avalúo alto concentra la diferencia en el tramo caro: a $100 millones la contribución anual es $341.916 porque todo el excedente tributa a la tasa baja de 0,893%; a $400 millones el anual sube a $3.333.422, porque los $179.601.569 que superan el umbral tributan a la tasa general más la sobretasa.</p>

<h2>Por qué los montos cambian cada semestre</h2>
<p>La ley reajusta semestralmente —cada 1 de enero y 1 de julio— los montos exentos y el umbral de cambio de tasa según la variación del IPC. Por eso la exención habitacional del primer semestre de 2026 fue $60.030.710 y para el segundo semestre el SII aplicó el factor 1,028, dejándola en $61.711.570. El umbral de cambio de tasa siguió la misma lógica hasta $220.398.431.</p>
<p>La consecuencia práctica: la tabla de "reajustes y exenciones" del SII cambia dos veces al año. Un cálculo hecho con los parámetros de enero puede quedar desactualizado en julio, y cualquier simulación para 2027 deberá esperar la nueva tabla de enero de 2027. La calculadora de este sitio usa siempre los parámetros del semestre vigente informado por el SII.</p>

<h2>Qué viene en el aviso de pago además del impuesto</h2>
<p>El aviso que emite el SII y cobra la TGR puede incluir más que la contribución territorial. Es habitual que en el mismo documento se cobren los <strong>derechos de aseo</strong> municipales, un cargo distinto que fija cada comuna para el retiro de basura y que también puede aparecer en propiedades exentas de contribuciones. Que tu vivienda no pague impuesto territorial no significa que el aviso llegue en cero.</p>
<p>También puede aparecer la sobretasa de sitio no edificado si el rol corresponde a un terreno sin construcción dentro del área urbana servida por agua potable y alcantarillado, o efectos de un <strong>reavalúo</strong>: cuando el SII actualiza el avalúo de una zona, la ley prevé un mecanismo de <strong>alza gradual</strong> que distribuye el incremento de la contribución en varios períodos en vez de cobrarlo completo de inmediato. Ese mecanismo está explicado en la guía de cálculo del SII y no se puede deducir solo del avalúo: hay que mirar el giro.</p>
<aside class="callout callout--warning"><span class="callout__icon" aria-hidden="true">⚠️</span><div class="callout__body"><strong>Tu giro puede ser distinto</strong><p>La estimación no incorpora el mecanismo de <strong>alza gradual</strong> que existe tras un reavalúo (el incremento se aplica en parte durante varios períodos), ni otras exenciones como la <strong>rebaja para adultos mayores</strong>, ni los <strong>derechos de aseo</strong> municipales que suelen venir en el mismo aviso de pago. El monto oficial es el que aparece en tu giro del SII o de TGR.</p></div></aside>

<h2>Cómo revisar tu avalúo y tu aviso de pago</h2>
<ol class="steps">
<li><strong>Obtén el rol de avalúo</strong> de la propiedad (figura en la escritura, en giros anteriores o consultando en el SII con la dirección).</li>
<li><strong>Consulta el certificado de avalúo</strong> en sii.cl: ahí está el avalúo fiscal total y los componentes del inmueble.</li>
<li><strong>Descarga o revisa el aviso de pago</strong> en el portal de contribuciones del SII o directamente en tgr.cl. El aviso detalla la cuota y, si corresponde, los derechos de aseo municipales que la Tesorería cobra junto con el impuesto.</li>
<li><strong>Compara con la estimación</strong> de la calculadora. Si hay diferencias relevantes, revisa si tu propiedad tiene alza gradual por reavalúo, otra exención o un destino distinto al registrado.</li>
</ol>

<h2>Dónde y cómo pagar la cuarta cuota</h2>
<ul>
<li><strong>En línea:</strong> el portal de pago de contribuciones de la TGR acepta tarjetas y cuentas bancarias.</li>
<li><strong>Presencial:</strong> oficinas de la Tesorería General de la República y bancos autorizados.</li>
<li><strong>CajaVecina y Sencillito:</strong> con el cupón de pago; en CajaVecina solo para montos menores a $200.000.</li>
<li><strong>PAC:</strong> puedes inscribir el pago automático con cargo a tu cuenta o tarjeta para las cuotas 1 a 4, de modo que la cuarta se descuente sola en noviembre.</li>
</ul>
<p>Si pagas fuera del sitio de la TGR, conserva el comprobante: en bancos, CajaVecina y Sencillito el documento de pago es la única prueba inmediata de que la cuota quedó cubierta mientras el sistema actualiza el estado del rol.</p>

<h2>Si ya tienes cuotas atrasadas</h2>
<p>El atraso en las contribuciones genera <strong>reajustes e intereses</strong> conforme al Código Tributario; el monto actualizado hay que consultarlo directamente en la TGR, porque cambia con el tiempo. Para regularizar, la Tesorería ofrece un <strong>convenio de pago de impuestos territoriales</strong> que permite repactar la deuda en hasta <strong>24 cuotas mensuales</strong>. El convenio se solicita en el sitio de TGR y requiere aceptar las condiciones que el sistema propone para el rol de la propiedad.</p>
<p>Si además de contribuciones el aviso incluye derechos de aseo municipales, esos también pueden quedar dentro de la repactación según lo que indique la municipalidad y la Tesorería.</p>

<h2>Casos especiales a revisar antes de pagar</h2>
<ul>
<li><strong>Adultos mayores vulnerables:</strong> pueden acceder a una rebaja de las dos últimas cuotas del segundo semestre y de las dos primeras del año siguiente, según la ficha de ChileAtiende de pago de contribuciones. Los requisitos y la postulación se detallan en esa ficha.</li>
<li><strong>Propiedad recién comprada:</strong> la obligación es del propietario al momento del giro, pero es común acordar un prorrateo en la compraventa. Si compraste este año, verifica qué cuotas corresponden a cada período y si quedaron deudas anteriores.</li>
<li><strong>Cambio de destino:</strong> si la propiedad cambió de uso (por ejemplo, de habitacional a comercial), el giro puede variar. El destino registrado en el SII manda.</li>
<li><strong>Sitio sin construir:</strong> si el terreno está en área urbana y dentro de la zona de servicios sanitarios, aplica la sobretasa del 100% sobre la tasa; el aviso lo refleja.</li>
</ul>

<h2>Fuentes consultadas</h2>
<p>Contenido verificado el 23 de septiembre de 2026 con la <a href="https://www.tgr.cl/pago-de-contribuciones-en-linea/" target="_blank" rel="noopener">página de pago de contribuciones de la TGR</a>, la <a href="https://www.chileatiende.gob.cl/fichas/12176" target="_blank" rel="noopener">ficha ChileAtiende 12176</a>, la <a href="https://www.chileatiende.gob.cl/fichas/3229-pago-de-contribuciones-de-bienes-raices-en-sii" target="_blank" rel="noopener">ficha ChileAtiende 3229 (pago de contribuciones en SII)</a>, la tabla de <a href="https://www.sii.cl/ayudas/ayudas_por_servicios/2242-reajustes_exenciones-2468.html" target="_blank" rel="noopener">reajustes y exenciones del SII</a>, la FAQ de tasas del SII, la <a href="https://www.sii.cl/destacados/reavaluo/2022/guia_para_calcular_contribucion.pdf" target="_blank" rel="noopener">guía oficial de cálculo del SII</a>, la página de <a href="https://www.sii.cl/destacados/reavaluo/2025/4449-4452.html" target="_blank" rel="noopener">reavalúo y avisos del SII</a> y la <a href="https://ayuda.tgr.gob.cl/ayuda/pagar/pagar-en-tesoreria-y-formas-de-pago" target="_blank" rel="noopener">ayuda de formas de pago y convenios de TGR</a>.</p>
<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">ℹ️</span><div class="callout__body"><strong>Ten en cuenta</strong><p>Artículo informativo. Los montos exentos y tasas corresponden al segundo semestre de 2026 según la tabla del SII; el giro oficial que emite el SII y cobra la TGR prevalece sobre cualquier estimación. No es asesoría tributaria.</p></div></aside>
<p>Para profundizar en los costos de ser propietario, revisa la <a href="/guias/hogar-servicios-basicos-chile">guía de gastos del hogar</a> y, si estás evaluando una compra, la <a href="/guias/comprar-vivienda-chile">guía para comprar vivienda</a>, que incluye el certificado de deuda de contribuciones dentro de los documentos a exigir.</p>`,
  },
  {
    slug: 'aguinaldo-navidad-pensionados-2026',
    title: 'Aguinaldo de Navidad 2026: montos para pensionados, sector público y privado',
    description:
      'El aguinaldo de Navidad 2026 para pensionados es de $29.055, más $16.415 por cada carga familiar acreditada al 30 de noviembre (Ley 21.806). Quiénes lo reciben, cuándo se paga y ejemplos.',
    date: '2026-09-23',
    updatedAt: '2026-12-30',
    category: 'beneficios',
    readingTime: 13,
    relatedGuia: 'familia-pension-alimenticia-chile',
    seoTitle: 'Aguinaldo Navidad 2026: pensionados IPS y sector público',
    seoDescription:
      'Pensionados IPS: $29.055 + $16.415 por carga (Ley 21.806). Sector público: $74.481 o $39.399 (Ley 21.866). Bono de vacaciones, con fuente.',
    keywords: [
      'aguinaldo navidad pensionados 2026',
      'aguinaldo navidad 2026 monto',
      'aguinaldo diciembre pensionados ips',
      'Ley 21.806 aguinaldo navidad',
      'aguinaldo pgu navidad',
      'aguinaldo navidad sector público 2026',
      'aguinaldo navidad cargas familiares',
    ],
    relatedCalculators: [
      'calculadora-pgu',
      'calculadora-asignacion-familiar',
      'calculadora-aguinaldo',
    ],
    faq: [
      {
        question: '¿Cuánto es el aguinaldo de Navidad 2026 para pensionados?',
        answer:
          'Según el artículo 5 de la Ley 21.806, el aguinaldo de Navidad 2026 es de $29.055, más $16.415 por cada persona acreditada como causante de asignación familiar o maternal al 30 de noviembre de 2026. Se paga automáticamente con la pensión de diciembre.',
      },
      {
        question: '¿Quiénes reciben el aguinaldo de Navidad para pensionados?',
        answer:
          'Los pensionados al 30 de noviembre de 2026 del IPS (PGU, PBSI, Subsidio de Discapacidad), ex cajas de previsión y ex Servicio de Seguro Social, pensionados por accidentes del trabajo (Ley 16.744), pensiones de reparación Valech y Rettig, pensionados de AFP o compañías de seguros en los casos que indica la ley, y de Dipreca y Capredena.',
      },
      {
        question: '¿Cuánto es el aguinaldo de Navidad del sector público en 2026?',
        answer:
          'Es de $74.481 si la remuneración líquida de noviembre fue de hasta $1.109.276, y de $39.399 si la superó. Son los montos de la Ley 21.866, publicada el 24 de diciembre de 2026. Si el servicio pagó antes $71.206 o $37.666, falta la diferencia.',
      },
      {
        question: '¿El aguinaldo de Navidad tiene descuentos o paga impuestos?',
        answer:
          'No. La Ley 21.806 establece que el aguinaldo no es imponible ni tributable y no tiene descuentos. Quien lo reciba maliciosamente sin derecho debe devolver el quíntuplo del monto.',
      },
    ],
    content: `<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">📅</span><div class="callout__body"><strong>Registro histórico Navidad 2026:</strong><p>Para consultar beneficios y pagos vigentes de pensionados en 2027, visita <a href="/bonos-2027">Bonos 2027</a> y la <a href="/calculadoras/calculadora-aguinaldo">calculadora de aguinaldo 2027</a>.</p></div></aside>
<p>Con diciembre llega el segundo aguinaldo del año para los pensionados de los regímenes previsionales cubiertos por ley. Para <strong>Navidad 2026</strong>, el artículo 5 de la <strong>Ley 21.806</strong> —la ley de reajuste del sector público publicada en el Diario Oficial el 5 de febrero de 2026— fija un monto base de <strong>$29.055</strong>, que se incrementa en <strong>$16.415</strong> por cada persona acreditada como causante de asignación familiar o maternal al <strong>30 de noviembre de 2026</strong>.</p>
<p>Este artículo ordena quiénes lo reciben, cómo se calcula con cargas, qué diferencias hay con el aguinaldo del sector público y qué pasa en el sector privado. Montos revisados el 25 de diciembre de 2026.</p>
<p>El aguinaldo del sector público es otro beneficio: la Ley 21.866, publicada el 24 de diciembre, lo fija en $74.481 o $39.399. El bono de vacaciones del sector público también es distinto y tiene otra anualidad.</p>

<h2>Monto 2026 y corte de derecho</h2>
<p>La regla es simple y está en la ley:</p>
<ul>
<li><strong>Monto base:</strong> $29.055 por beneficiario.</li>
<li><strong>Incremento por carga:</strong> $16.415 por cada persona acreditada como causante de asignación familiar o maternal <strong>al 30 de noviembre de 2026</strong>, aun cuando el beneficiario no perciba actualmente esas asignaciones por la causal del artículo 1 de la Ley 18.987.</li>
<li><strong>Un solo aguinaldo por beneficiario:</strong> aunque la persona reciba más de una pensión, subsidio o indemnización cubierta, el beneficio se paga una sola vez.</li>
</ul>
<table>
<thead><tr><th>Cargas acreditadas al 30-11-2026</th><th>Cálculo</th><th>Aguinaldo total</th></tr></thead>
<tbody>
<tr><td>0</td><td>$29.055</td><td><strong>$29.055</strong></td></tr>
<tr><td>1</td><td>$29.055 + $16.415</td><td><strong>$45.470</strong></td></tr>
<tr><td>2</td><td>$29.055 + 2 × $16.415</td><td><strong>$61.885</strong></td></tr>
<tr><td>3</td><td>$29.055 + 3 × $16.415</td><td><strong>$78.300</strong></td></tr>
</tbody>
</table>
<aside class="callout callout--warning"><span class="callout__icon" aria-hidden="true">⚠️</span><div class="callout__body"><strong>Ojo con las cargas por sobrevivencia</strong><p>ChileAtiende precisa una excepción: las cargas que a su vez <strong>perciben una pensión de sobrevivencia no generan el incremento de $16.415</strong>, salvo que se trate de pensiones de orfandad. Si tu carga recibe pensión de sobrevivencia, revisa la ficha antes de proyectar el monto.</p></div></aside>

<h2>Quiénes lo reciben: la lista oficial</h2>
<p>Tiene derecho quien, al <strong>30 de noviembre de 2026</strong>, sea pensionado de alguno de estos regímenes, según la ficha de ChileAtiende:</p>
<ul>
<li><strong>IPS:</strong> Pensión Garantizada Universal (PGU), Pensión Básica Solidaria de Invalidez (PBSI) y Subsidio de Discapacidad.</li>
<li><strong>Ex cajas de previsión</strong> y ex Servicio de Seguro Social.</li>
<li><strong>Accidentes del trabajo y enfermedades profesionales (Ley 16.744):</strong> pensionados de mutualidades y del Instituto de Seguridad Laboral (ISL).</li>
<li><strong>Pensiones de reparación</strong> Valech y Rettig.</li>
<li><strong>AFP o compañía de seguros:</strong> pensionados con garantía estatal cuando perciben la PGU, o beneficiarios del Aporte Previsional Solidario (APS) de vejez o invalidez.</li>
<li><strong>Dipreca y Capredena</strong> (regímenes de las Fuerzas Armadas y de orden).</li>
</ul>
<p>El pago es <strong>automático</strong>: no hay que postular. ChileAtiende indica que se abona <strong>junto con la pensión de diciembre</strong>, en la fecha en que cada entidad paga normalmente la pensión de ese mes. El día exacto del depósito depende del calendario de cada institución pagadora (IPS, Capredena, Dipreca, AFP, mutualidad).</p>
<p>La lista mezcla regímenes que el público suele tratar como mundos separados, pero la ley los pone en la misma bolsa para este beneficio. Un pensionado de una mutualidad por un accidente del trabajo tiene el mismo derecho que uno del IPS o de Dipreca, y una persona que recibe la pensión de reparación Valech figura junto a la que cotizó toda la vida en una AFP. La pregunta correcta no es "¿en qué institución estoy?" sino "¿estoy pensionado al 30 de noviembre en alguno de los regímenes listados?".</p>
<p>Un detalle importante del corte: el derecho se evalúa al <strong>30 de noviembre de 2026</strong>. Quien obtenga su primera pensión recién en diciembre queda fuera de esta edición del aguinaldo, porque a la fecha de corte aún no era pensionado. El corte también define las cargas: un hijo reconocido como causante de asignación familiar el 29 de noviembre suma los $16.415; el mismo reconocimiento hecho el 2 de diciembre llega tarde para este aguinaldo.</p>

<h2>Cómo se calcula el incremento por cargas</h2>
<p>El incremento no depende de que la asignación familiar se esté pagando efectivamente. La ley basta con que la persona esté <strong>acreditada como causante</strong> de asignación familiar o maternal al 30 de noviembre, "aun cuando no se encuentren percibiendo dichas asignaciones" por la causal del artículo 1 de la Ley 18.987 —la norma que regula las causas de suspensión del beneficio familiar.</p>
<p>En la práctica esto cubre un caso común: un pensionado que tiene a su cónyuge o hijo menor reconocido como carga en el sistema, pero cuya asignación está suspendida por alguna de las causales legales. Esa carga sigue generando el incremento de $16.415 para el aguinaldo. Lo que no cubre, según aclara la ficha de ChileAtiende, son las cargas que perciben <strong>pensión de sobrevivencia</strong> —con la única excepción de las pensiones de orfandad—: esas no suman.</p>
<div class="numeric-example"><div class="numeric-example__title">Pensionada IPS con 2 cargas acreditadas</div><ul><li>Base Navidad 2026: $29.055</li><li>Carga 1 (hijo menor reconocido): +$16.415</li><li>Carga 2 (cónyuge causante, sin pensión de sobrevivencia): +$16.415</li></ul><span class="total">Total con la pensión de diciembre: $61.885</span></div>

<h2>Caso particular: funcionarios públicos que también son pensionados</h2>
<p>Una persona puede ser funcionaria del sector público y, a la vez, pensionada de alguno de los regímenes anteriores. En esa situación, la ficha de ChileAtiende indica que el beneficiario solo recibe la parte del aguinaldo de sector público que <strong>exceda</strong> lo que le corresponde como pensionado —no se acumulan ambos completos.</p>

<h2>¿Y el aguinaldo de Navidad del sector público 2026?</h2>
<p>Los trabajadores y trabajadoras del sector público tienen un aguinaldo distinto: la Ley 21.724 lo dejó como beneficio permanente, que «se pagará en diciembre de cada año». Para Navidad 2026 es de $74.481 si la remuneración líquida de noviembre es igual o inferior a $1.109.276, y de $39.399 si la supera. Son los montos de la <a href="https://www.diariooficial.interior.gob.cl/publicaciones/2026/12/24/44632-B/01/2924757.pdf" target="_blank" rel="noopener">Ley 21.866</a>, publicada en el Diario Oficial el 24 de diciembre de 2026. El detalle completo está en el artículo del <a href="/blog/aguinaldo-navidad-2026-sector-publico">aguinaldo de Navidad 2026 para el sector público</a>.</p>
<p>Hasta esa fecha regían los montos de la Ley 21.806, de $71.206 y $37.666, con un umbral de $1.060.493. Si un servicio pagó el aguinaldo con ellos, falta la diferencia.</p>
<p>El <a href="https://www.bcn.cl/leychile/navegar?idNorma=1209939" target="_blank" rel="noopener">artículo 19</a> de la misma Ley 21.724 dispone que sólo tienen derecho a los beneficios de los artículos 2 (aguinaldo de Navidad), 8 (Fiestas Patrias) y 13 (bono de escolaridad) quienes tengan una remuneración bruta de carácter permanente, en el mes que corresponda, igual o inferior a $3.673.343, excluidas las bonificaciones, asignaciones o bonos asociados al desempeño individual, colectivo o institucional. Ese tope sí se aplica al aguinaldo de Navidad, aunque no esté escrito en el artículo 2. El bono de vacaciones tiene su propio tope, también de $3.673.343, en el artículo 23.</p>

<h2>Bono de vacaciones del sector público</h2>
<p>El bono de vacaciones es un beneficio distinto del aguinaldo de Navidad. La Ley 21.724, artículo 23, modificado por la Ley 21.866, artículo 2 n.º 8, concede para 2027 un bono de vacaciones no imponible, que no constituye renta, «que se pagará a más tardar en el mes de enero de cada anualidad». El monto es de $118.109 si la remuneración líquida de noviembre es igual o inferior a $1.109.276, y de $59.054 si supera esa cantidad y no excede una remuneración bruta de $3.673.343.</p>
<p>En enero de 2026 el bono era de $112.915 o $56.457, con una línea de corte de $1.060.493 y un tope bruto de $3.511.800.</p>

<h2>Sector privado: no existe aguinaldo de ley</h2>
<p>En el sector privado no hay una obligación legal general de pagar aguinaldo de Navidad. Solo es exigible cuando existe acuerdo entre las partes. Según la <a href="https://www.dt.gob.cl/portal/1627/w3-article-128296.html" target="_blank" rel="noopener">Dirección del Trabajo</a>, el empleador está obligado a pagarlo en estos casos:</p>
<ol>
<li>Está pactado por escrito en el <strong>contrato individual de trabajo</strong> o en un <strong>anexo</strong>.</li>
<li>Está pactado por escrito en un <strong>convenio o contrato colectivo</strong>.</li>
<li>No está pactado por escrito, pero se ha pagado en forma reiterada en años anteriores. Eso genera una cláusula tácita y el empleador debe seguir pagándolo.</li>
</ol>
<p>Si te corresponde, el empleador debe respetar el monto, la forma y la fecha acordados, y no puede rebajarlo de manera unilateral. Puede pagarse en dinero, en una canasta o en una combinación de ambos. Si no te lo pagan teniendo derecho, puedes presentar una denuncia en la Inspección del Trabajo.</p>

<h2>Diferencias con el aguinaldo de Fiestas Patrias</h2>
<p>Los pensionados cubiertos recibieron en septiembre un aguinaldo distinto: el de Fiestas Patrias 2026, de <strong>$25.280</strong> base más <strong>$12.969</strong> por carga acreditada al 31 de agosto. Los montos, el corte de fecha y la base legal son otros, aunque el mecanismo de pago es el mismo: automático y junto a la pensión del mes. La comparación lado a lado la desarrolla el artículo <a href="/blog/aguinaldo-fiestas-patrias-2026-pensionados-sector-publico">aguinaldo de Fiestas Patrias 2026 para pensionados y sector público</a>.</p>
<table>
<thead><tr><th></th><th>Fiestas Patrias 2026</th><th>Navidad 2026</th></tr></thead>
<tbody>
<tr><td>Monto base</td><td>$25.280</td><td>$29.055</td></tr>
<tr><td>Incremento por carga</td><td>$12.969</td><td>$16.415</td></tr>
<tr><td>Fecha de corte</td><td>31 de agosto de 2026</td><td>30 de noviembre de 2026</td></tr>
<tr><td>Se paga con</td><td>Pensión de septiembre</td><td>Pensión de diciembre</td></tr>
</tbody>
</table>

<h2>Naturaleza del beneficio y sanciones</h2>
<p>La Ley 21.806 establece que el aguinaldo <strong>no es imponible ni tributable y no tiene descuentos</strong>: no se descuentan cotizaciones previsionales ni de salud, y no se considera renta para impuestos. En la liquidación de pensión de diciembre debería verse como un concepto aparte, adicional al monto mensual habitual.</p>
<p>La misma norma advierte que quien lo perciba <strong>maliciosamente</strong> —sabiendo que no tiene derecho— deberá restituir el <strong>quíntuplo</strong> de la cantidad cobrada, sin perjuicio de las sanciones administrativas y penales que correspondan. La sanción apunta al cobro doloso; si recibes un aguinaldo que no esperabas, lo razonable es verificar tu condición en la ficha o ante la entidad pagadora antes de gastarlo, no asumir que el Estado "regaló" un depósito.</p>

<h2>Si tienes más de una pensión</h2>
<p>La ley es explícita: aunque una persona perciba <strong>más de una pensión, subsidio o indemnización</strong> dentro de los regímenes cubiertos, solo tiene derecho a <strong>un aguinaldo</strong>. Un pensionado de una ex caja de previsión que además recibe una pensión de reparación no suma $29.055 dos veces. Lo que sí puede variar es la entidad que materializa el pago: el beneficio se abona con la pensión de diciembre, y en la práctica la entidad que paga la pensión del régimen que da derecho gestiona el abono según su propio calendario.</p>

<h2>Qué conviene revisar antes de diciembre</h2>
<ol class="steps">
<li><strong>Verifica tus cargas acreditadas.</strong> El incremento de $16.415 usa la acreditación al 30 de noviembre. Si una carga nueva no está reconocida en el sistema de asignaciones, no genera el incremento.</li>
<li><strong>Revisa la excepción de sobrevivencia.</strong> Si tu carga recibe pensión de sobrevivencia (salvo orfandad), no suma el incremento.</li>
<li><strong>Confirma qué entidad te paga.</strong> IPS, Capredena, Dipreca, AFP o mutualidad tienen calendarios propios; el aguinaldo viene dentro del pago de la pensión de diciembre.</li>
<li><strong>Contrasta la liquidación de diciembre.</strong> Deberías ver el monto base más el incremento por carga en una línea separada del aguinaldo.</li>
<li><strong>No mezcles estos montos con los del sector público.</strong> Los funcionarios tienen otro aguinaldo, de $74.481 o $39.399.</li>
</ol>
<p>El patrón es el mismo que en septiembre: el beneficio existe, el monto es de ley y el corte de fecha decide derecho y cargas. Quien revisa esos tres puntos antes de diciembre llega a la liquidación sabiendo exactamente qué cifra debería aparecer —y puede reclamar con antecedentes si no coincide.</p>

<h2>Calcula tus otros pagos de fin de año</h2>
<ul>
<li><a href="/calculadoras/calculadora-gratificacion-legal">Calculadora de gratificación legal</a></li>
<li><a href="/calculadoras/calculadora-sueldo-liquido">Calculadora de sueldo líquido</a></li>
<li><a href="/calculadoras/calculadora-vacaciones-proporcionales">Calculadora de vacaciones proporcionales</a></li>
</ul>

<h2>Más preguntas sobre el aguinaldo de Navidad</h2>
<p><strong>¿Cuándo se paga el aguinaldo de Navidad?</strong><br>A los pensionados se les paga junto con la pensión de diciembre, según <a href="https://www.chileatiende.gob.cl/fichas/30171-aguinaldo-de-navidad-para-pensionados-ips" target="_blank" rel="noopener">ChileAtiende</a>.</p>
<p><strong>¿Es obligatorio el aguinaldo de Navidad en una empresa privada?</strong><br>Solo si está en el contrato, en un anexo o en un convenio colectivo, o si se ha pagado reiteradamente. Así lo indica la <a href="https://www.dt.gob.cl/portal/1627/w3-article-128296.html" target="_blank" rel="noopener">Dirección del Trabajo</a>.</p>
<p><strong>¿Los $71.206 son el aguinaldo de Navidad 2026 del sector público?</strong><br>Ya no. La Ley 21.866, publicada el 24 de diciembre, lo subió a $74.481 o $39.399, según la remuneración líquida de noviembre. Si te pagaron $71.206, te falta una diferencia de $3.275.</p>
<p><strong>¿Cuánto es el bono de vacaciones del sector público?</strong><br>Para 2027 es de $118.109 o $59.054, según la remuneración líquida de noviembre, con un tope bruto de $3.673.343. Se paga a más tardar en enero (artículo 23 de la Ley 21.724, con los montos de la Ley 21.866).</p>

<h2>Fuentes consultadas</h2>
<p>Actualizado el 10 de noviembre de 2026: sector privado según la <a href="https://www.dt.gob.cl/portal/1627/w3-article-128296.html" target="_blank" rel="noopener">Dirección del Trabajo</a>, "Conoce más sobre el aguinaldo".</p>
<p>Contenido verificado el 23 de septiembre de 2026 con la <a href="https://www.diariooficial.interior.gob.cl/publicaciones/2026/02/05/44368-B/01/2766382.pdf" target="_blank" rel="noopener">Ley 21.806 en el Diario Oficial</a>, su texto en <a href="https://www.bcn.cl/leychile/navegar?idNorma=1221118" target="_blank" rel="noopener">Biblioteca del Congreso Nacional</a> y la <a href="https://chileatiende.gob.cl/fichas/30171-aguinaldo-de-navidad-para-pensionados-ips" target="_blank" rel="noopener">ficha ChileAtiende 30171 — Aguinaldo de Navidad para pensionados IPS</a>. Los montos del sector público corresponden a la <a href="https://www.diariooficial.interior.gob.cl/publicaciones/2026/12/24/44632-B/01/2924757.pdf" target="_blank" rel="noopener">Ley 21.866</a>, revisada el 25 de diciembre de 2026.</p>
<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">ℹ️</span><div class="callout__body"><strong>Ten en cuenta</strong><p>Artículo informativo. El monto, las cargas y la fecha de pago efectiva prevalecen en la liquidación de la entidad pagadora y en el texto de la ley. No es un dictamen del IPS ni asesoría previsional.</p></div></aside>
<p>Para profundizar en beneficios familiares y cargas, revisa la <a href="/guias/familia-pension-alimenticia-chile">guía de familia</a>, la <a href="/calculadoras/calculadora-pgu">calculadora de la PGU</a> y la <a href="/calculadoras/calculadora-asignacion-familiar">calculadora de asignación familiar</a>.</p>`,
  },
  {
    slug: 'patente-comercial-2027-calcular',
    embedCalculatorId: 'patente-comercial',
    title: 'Patente comercial 2027: cuánto pagar en enero y cómo se calcula',
    description:
      'En enero 2027 vence la segunda cuota de la patente comercial, reajustada por el IPC junio–noviembre 2026. Base legal (DL 3.063), tasa 2,5–5 por mil del capital propio, topes en UTM y ejemplos.',
    date: '2026-09-23',
    updatedAt: '2026-09-23',
    category: 'empresas',
    readingTime: 13,
    relatedGuia: 'empresas-pymes-chile',
    seoTitle: 'Patente comercial 2027: cálculo, cuota de enero y topes',
    seoDescription:
      'Cómo se calcula la patente comercial: 2,5 a 5 por mil del capital propio (mínimo 1 UTM, máximo 8.000 UTM). La cuota de enero 2027 se reajusta por IPC.',
    keywords: [
      'patente comercial 2027',
      'patente comercial enero 2027',
      'cómo calcular patente comercial',
      'patente municipal capital propio',
      'patente comercial cuota enero',
      'DL 3063 patente',
      'ley de rentas municipales patente',
      'patente comercial UTM',
    ],
    relatedCalculators: [
      'calculadora-patente-comercial',
      'calculadora-costo-empleado-pyme',
      'calculadora-ppm',
    ],
    faq: [
      {
        question: '¿Cómo se calcula la patente comercial en Chile?',
        answer:
          'La patente anual es una tasa de entre 2,5 y 5 por mil del capital propio tributario de la empresa, fijada por cada municipalidad (puede haber tasas diferenciadas por zonas). El mínimo legal es 1 UTM anual y el máximo 8.000 UTM anuales (artículo 24 del DL 3.063).',
      },
      {
        question: '¿Cuándo se paga la segunda cuota de la patente?',
        answer:
          'El período de la patente corre del 1 de julio al 30 de junio. Si se paga en dos cuotas, la segunda vence dentro de enero y se reajusta por la variación del IPC entre el 1 de junio y el 30 de noviembre inmediatamente anterior (artículo 29 del DL 3.063). En enero de 2027 se paga la segunda cuota del período julio 2026–junio 2027.',
      },
      {
        question: '¿Qué es el capital propio para efectos de la patente?',
        answer:
          'Para una actividad nueva es el capital declarado inicialmente; para una actividad vigente, el capital propio del balance al 31 de diciembre inmediatamente anterior a la declaración, con los ajustes del artículo 41 de la Ley de Impuesto a la Renta. Quienes no están obligados a llevar balance pagan 1 UTM por cada 12 meses.',
      },
      {
        question: '¿Qué pasa si la empresa se instaló después del 31 de diciembre?',
        answer:
          'Según el artículo 29 del DL 3.063, el contribuyente establecido después del 31 de diciembre paga el 50% de la patente del período.',
      },
    ],
    content: `<p>Quienes pagan la patente comercial en dos cuotas tienen el próximo vencimiento en <strong>enero de 2027</strong>: la segunda cuota del período julio 2026–junio 2027, que la ley reajusta por la variación del IPC entre junio y noviembre de 2026. Y en julio de 2027 se abre un período nuevo, calculado sobre el capital propio del balance al 31 de diciembre de 2026 —la cifra que la empresa declara en la Operación Renta 2027.</p>
<p>Este artículo explica la base legal (Ley de Rentas Municipales, DL 3.063), cómo se calcula el monto, qué topes aplican y qué significan las dos fechas clave de 2027. Fecha de corte: 23 de septiembre de 2026.</p>

<h2>La base legal: artículo 24 del DL 3.063</h2>
<p>La patente comercial la cobra la municipalidad donde la empresa tiene su domicilio, local, oficina o sucursal. El artículo 24 del decreto ley 3.063 fija las reglas centrales:</p>
<ul>
<li><strong>Tasa:</strong> la patente por 12 meses equivale a entre <strong>2,5 y 5 por mil del capital propio</strong> del contribuyente (es decir, 0,25% a 0,5% anual).</li>
<li><strong>Quién fija la tasa:</strong> el alcalde, con aprobación del concejo municipal, mediante decreto alcaldicio. Puede establecer una tasa única comunal o tasas diferenciadas por zonas de la comuna.</li>
<li><strong>Mínimo:</strong> 1 UTM por 12 meses, cualquiera sea el capital.</li>
<li><strong>Máximo:</strong> 8.000 UTM por 12 meses.</li>
<li><strong>Sin balance obligado:</strong> los contribuyentes que no están obligados a llevar balance pagan 1 UTM por cada 12 meses.</li>
</ul>
<p>El <strong>capital propio</strong> tiene una definición específica en la misma norma: para una actividad nueva es el capital que el contribuyente declara inicialmente; para una actividad vigente es el capital propio del balance al <strong>31 de diciembre inmediatamente anterior</strong> a la declaración, con los ajustes del artículo 41 de la Ley sobre Impuesto a la Renta. El contribuyente lo declara ante la municipalidad acompañando copia del balance, en las fechas que fija el SII. Si no declara, la municipalidad lo estima.</p>
<p>La distinción entre capital propio y otros conceptos contables importa: la ley no toma las ventas, ni los activos, ni el capital inicial escriturado como tal, sino el <strong>capital propio tributario</strong> del balance cerrado al 31 de diciembre —patrimonio, en términos prácticos— con los reajustes del artículo 41 LIR que ordenan actualizar los componentes según la inflación. Una empresa que creció durante 2026 puede ver subir su patente de julio 2027 aunque sus ventas hayan sido planas, porque la base cambia con el balance.</p>
<div class="numeric-example"><div class="numeric-example__title">Qué capital usa cada período</div><ul><li>Período julio 2026–junio 2027 → capital propio del balance al 31-12-2025</li><li>Período julio 2027–junio 2028 → capital propio del balance al 31-12-2026 (Operación Renta 2027)</li><li>Actividad iniciada en el año → capital declarado al iniciarla</li></ul></div>

<h2>El período y las dos cuotas: artículo 29</h2>
<p>El artículo 29 ordena el calendario:</p>
<ul>
<li>El período de 12 meses corre del <strong>1 de julio al 30 de junio</strong> del año siguiente —no sigue el año calendario.</li>
<li>Se puede pagar <strong>al contado o en dos cuotas iguales</strong>: la primera dentro de julio y la segunda dentro de enero.</li>
<li>Si se paga en dos cuotas, la <strong>segunda se reajusta</strong> por la variación del IPC entre el 1 de junio y el 30 de noviembre inmediatamente anterior.</li>
<li>El contribuyente <strong>establecido después del 31 de diciembre</strong> paga el 50% de la patente del período.</li>
<li>Si se traslada la casa matriz o una sucursal a otra comuna, se paga en la nueva comuna desde el semestre siguiente, avisando dentro de <strong>30 días corridos</strong> con la patente pagada y un certificado de no adeudar tributos a la municipalidad anterior.</li>
</ul>
<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">ℹ️</span><div class="callout__body"><strong>Las dos fechas de 2027</strong><p><strong>Enero 2027:</strong> segunda cuota del período julio 2026–junio 2027, reajustada por el IPC de junio a noviembre de 2026. <strong>Julio 2027:</strong> período nuevo (julio 2027–junio 2028), calculado sobre el capital propio al 31 de diciembre de 2026, que la empresa declara en la Operación Renta 2027.</p></div></aside>

<h2>Ejemplos calculados con la calculadora del sitio</h2>
<p>La <a href="/calculadoras/calculadora-patente-comercial">calculadora de patente comercial</a> aplica la tasa comunal sobre el capital propio con los topes legales (mínimo 1 UTM, máximo 8.000 UTM anuales). Los ejemplos usan la UTM de <strong>septiembre de 2026: $71.721</strong>, y las tasas extremas del rango legal: 2,5 por mil (0,25%) y 5 por mil (0,5%).</p>
<table>
<thead><tr><th>Capital propio</th><th>Tasa 2,5‰ — anual</th><th>Tasa 5‰ — anual</th></tr></thead>
<tbody>
<tr><td>$20.000.000</td><td><strong>$71.721</strong> (aplica mínimo 1 UTM: 2,5‰ serían $50.000)</td><td><strong>$100.000</strong></td></tr>
<tr><td>$150.000.000</td><td><strong>$375.000</strong></td><td><strong>$750.000</strong></td></tr>
<tr><td>$1.500.000.000</td><td><strong>$3.750.000</strong></td><td><strong>$7.500.000</strong></td></tr>
</tbody>
</table>
<p>El primer caso muestra el piso legal: aunque 2,5 por mil de $20 millones da $50.000, la ley no permite cobrar menos de 1 UTM, así que el mínimo es $71.721 anuales. El tope máximo de 8.000 UTM equivale a $573.768.000 anuales con la UTM de septiembre de 2026: solo lo alcanzan capitales propios por sobre los $114.753 millones a la tasa de 5 por mil.</p>
<aside class="callout callout--warning"><span class="callout__icon" aria-hidden="true">⚠️</span><div class="callout__body"><strong>La segunda cuota de enero no es la mitad exacta</strong><p>La calculadora muestra una cuota referencial de 50% del total anual. En la práctica, si elegiste pago en dos cuotas, la municipalidad reajusta la segunda por el IPC entre junio y noviembre de 2026, así que la cuota de enero 2027 será levemente superior a la mitad simple. El monto exacto lo informa tu municipalidad o el portal municipal de pago.</p></div></aside>

<h2>Qué revisar en enero de 2027</h2>
<ol class="steps">
<li><strong>Confirma que tu cuota vence en enero.</strong> Si pagaste al contado en julio, no hay segunda cuota.</li>
<li><strong>Espera el IPC junio–noviembre 2026.</strong> La segunda cuota se reajusta con esa variación; el monto exacto aparecerá en el aviso o portal de tu municipalidad.</li>
<li><strong>Revisa tu tasa comunal.</strong> Está entre 2,5 y 5 por mil según el decreto alcaldicio de tu comuna; puede haber zonas con tasas distintas.</li>
<li><strong>Verifica el capital propio declarado.</strong> Para el período julio 2026–junio 2027 corresponde al balance al 31 de diciembre de 2025; el período que parte en julio de 2027 usará el balance al 31 de diciembre de 2026.</li>
<li><strong>Si te instalaste después del 31 de diciembre de 2025,</strong> corresponde pagar el 50% de la patente del período.</li>
<li><strong>Si te cambiaste de comuna,</strong> paga en la nueva desde el semestre siguiente y notifica dentro de 30 días corridos con la patente pagada y el certificado de no deuda.</li>
</ol>

<h2>Por qué la tasa no es la misma en todas las comunas</h2>
<p>El rango 2,5–5 por mil es legal; el número concreto es comunal. La norma permite al alcalde, con aprobación del concejo, fijar por decreto alcaldicio una tasa única para toda la comuna o tasas <strong>diferenciadas por zonas</strong>. Por eso dos empresas con el mismo capital propio pueden pagar montos distintos si están en comunas —o en zonas de la misma comuna— con decretos distintos. La tasa aplicable se consulta en la municipalidad o en su portal de pagos; no se puede deducir de una tabla nacional.</p>
<p>La patente, además, se cobra por actividad en cada local o establecimiento: una empresa con casa matriz y una sucursal en otra comuna puede pagar patente en ambas, con las reglas del traslado ya descritas si cambia de ubicación.</p>

<h2>Quiénes pagan solo 1 UTM</h2>
<p>Dos situaciones frecuentes terminan en el mínimo de 1 UTM por 12 meses ($71.721 con la UTM de septiembre de 2026): los capitales propios pequeños cuya tasa calculada queda bajo el piso —por ejemplo, un capital de $20 millones a 2,5 por mil— y los contribuyentes que <strong>no están obligados a llevar balance</strong>, a quienes la ley fija directamente 1 UTM por cada 12 meses. En ambos casos la cuota referencial semestral es la mitad, y la segunda cuota de enero se reajusta por IPC como cualquier otra.</p>

<h2>Cuánto sube la segunda cuota por el IPC</h2>
<p>El reajuste de enero aplica la variación del IPC acumulada entre el 1 de junio y el 30 de noviembre de 2026 sobre la mitad de la patente anual. Con una inflación semestral hipotética del 2%, una cuota base de $187.500 quedaría en torno a $191.250; con una cuota de $35.861 (media UTM), el reajuste sería de unos $717. Son montos pequeños en la mayoría de los casos, pero la diferencia existe y el cobro municipal la incluye: por eso el valor exacto de enero solo se confirma cuando el INE publica el IPC de noviembre y la municipalidad emite el aviso.</p>
<p>La referencia temporal queda fija en la ley: el reajuste usa siempre el IPC entre junio y noviembre <em>anteriores</em> al enero de pago, sin importar cuándo se emitió la primera cuota en julio.</p>

<h2>La patente dentro del costo total de operar</h2>
<p>Para una PYME, la patente es uno más de los tributos fijos del año: se suma al permiso de circulación si hay vehículos, a las contribuciones si la empresa es dueña de su local, y a las obligaciones tributarias habituales como el PPM mensual. Ordenar el calendario completo —patente en julio y enero, contribuciones en abril, junio, septiembre y noviembre, F29 mensual, Operación Renta en abril— evita sorpresas de flujo de caja, especialmente porque la cuota de enero llega justo en un mes de gastos altos.</p>
<p>Si evalúas contratar personal el próximo año, la patente es solo una fracción del costo de operar: la <a href="/calculadoras/calculadora-costo-empleado-pyme">calculadora de costo de un empleado para PYME</a> permite estimar el gasto mensual completo por trabajador, y la <a href="/calculadoras/calculadora-ppm">calculadora de PPM</a> ayuda a proyectar el pago mensual a cuenta del impuesto anual.</p>

<h2>Límites de esta estimación</h2>
<p>La calculadora estima la patente anual con la tasa y los topes legales. No incorpora el reajuste IPC de la segunda cuota —que la municipalidad aplica al cobrarla—, ni la regla del 50% para empresas establecidas después del 31 de diciembre, ni el traslado de comuna. La tasa exacta de tu comuna depende del decreto alcaldicio vigente, y el capital propio que manda es el declarado a la municipalidad con respaldo del balance, o el que la municipalidad estime si no se declaró.</p>

<h2>Fuentes consultadas</h2>
<p>Contenido verificado el 23 de septiembre de 2026 con el texto refundido de la <a href="https://www.bcn.cl/leychile/navegar?idNorma=18967" target="_blank" rel="noopener">Ley de Rentas Municipales (DL 3.063, texto fijado por decreto 2.385 de 1996) en Biblioteca del Congreso Nacional</a>, en particular sus artículos 24 y 29, y el informe de Asesoría Técnica Parlamentaria de la BCN sobre <a href="https://obtienearchivo.bcn.cl/obtienearchivo?id=repositorio%2F10221%2F37032%2F2%2F2025_Rentas_Municipales_2025_JPC__edit_PA.pdf" target="_blank" rel="noopener">rentas municipales</a>.</p>
<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">ℹ️</span><div class="callout__body"><strong>Ten en cuenta</strong><p>Artículo informativo. El monto oficial de la patente lo determina tu municipalidad conforme al DL 3.063, el decreto alcaldicio de la comuna y el capital propio declarado o estimado. No es asesoría tributaria.</p></div></aside>
<p>Para profundizar en los tributos que paga una empresa, revisa la <a href="/guias/empresas-pymes-chile">guía de empresas y PYMEs</a>, la <a href="/calculadoras/calculadora-costo-empleado-pyme">calculadora de costo de un empleado</a> y la <a href="/calculadoras/calculadora-ppm">calculadora de PPM</a>.</p>`,
  },
  {
    slug: 'cupon-gas-licuado-vence-30-septiembre-2026',
    title: 'Cupón de Gas Licuado: el saldo vence el 30 de septiembre de 2026',
    description:
      'El Cupón de Gas Licuado de $27.000 vence el 30 de septiembre de 2026 y el saldo no usado se pierde. Cómo pagarlo con CuentaRUT, RutPay o BancoEstado en distribuidores adheridos.',
    date: '2026-09-26',
    updatedAt: '2026-12-30',
    category: 'hogar',
    readingTime: 4,
    relatedGuia: 'hogar-servicios-basicos-chile',
    seoTitle: 'Cupón de Gas Licuado vence el 30 de septiembre de 2026',
    seoDescription:
      'Quedan días para usar el Cupón de Gas Licuado de $27.000: vence el 30 de septiembre de 2026 y el saldo no utilizado se pierde. Cómo cobrarlo con CuentaRUT.',
    keywords: [
      'cupón de gas licuado',
      'cupón gas vence 30 septiembre 2026',
      'cupón gas licuado $27.000',
      'cómo usar cupón de gas licuado',
      'cupón gas CuentaRUT RutPay',
      'Plan Chile Sale Adelante gas',
    ],
    relatedCalculators: ['calculadora-cuenta-luz'],
    faq: [
      {
        question: '¿Hasta cuándo puedo usar el Cupón de Gas Licuado?',
        answer:
          'Hasta el 30 de septiembre de 2026. El saldo que no se utilice hasta esa fecha vence y no podrá usarse después, según ChileAtiende.',
      },
      {
        question: '¿Qué pasa con el saldo que no alcance a gastar?',
        answer:
          'Se pierde. El cupón no es canjeable por dinero, no es transferible y el saldo sin usar al 30 de septiembre de 2026 caduca sin posibilidad de recuperarlo.',
      },
      {
        question: '¿Puedo activar el cupón ahora?',
        answer:
          'No. La activación estuvo disponible entre el 18 de mayo y el 30 de junio de 2026 con ClaveÚnica. Quien no lo activó dentro de ese plazo perdió el derecho al beneficio.',
      },
      {
        question: '¿Dónde y cómo se usa el cupón?',
        answer:
          'En distribuidores de gas licuado adheridos, de forma presencial o con despacho a domicilio. Se paga con CuentaRUT activa a través del cupón digital en la App RutPay o la App BancoEstado, o con el cupón impreso en CajaVecina. No es válido para compras en línea ni en el extranjero.',
      },
    ],
    sources: [
      {
        label: 'ChileAtiende — Cupón de Gas Licuado',
        url: 'https://www.chileatiende.gob.cl/fichas/143529-cupon-de-gas-licuado',
      },
    ],
    content: `<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">📅</span><div class="callout__body"><strong>Beneficio finalizado (2026):</strong><p>El Cupón de Gas Licuado venció el 30 de septiembre de 2026. Revisa los apoyos vigentes en <a href="/bonos-2027">Bonos 2027</a> y el <a href="/bonos-2027/subsidio-electrico-2027">Subsidio Eléctrico 2027</a>.</p></div></aside>
<p class="article-lead">El <strong>Cupón de Gas Licuado</strong> —el apoyo único de <strong>$27.000</strong> del Plan Chile Sale Adelante— tiene fecha de vencimiento: el <strong>30 de septiembre de 2026</strong> el saldo que no se haya utilizado caduca y no podrá usarse después. Si lo activaste entre mayo y junio y aún te queda saldo, quedan pocos días para usarlo en un distribuidor adherido.</p>

<aside class="callout callout--warning"><span class="callout__icon" aria-hidden="true">⚠️</span><div class="callout__body"><strong>El saldo no utilizado se pierde</strong><p>El cupón sirve exclusivamente para comprar gas licuado, es intransferible y no se puede canjear por dinero. Lo que no uses hasta el 30 de septiembre de 2026 vence sin reposición.</p></div></aside>

<h2>Qué es el cupón y a quién estaba dirigido</h2>
<p>Es un apoyo <strong>único y extraordinario</strong> del Plan Chile Sale Adelante, equivalente a $27.000, que solo puede gastarse en gas licuado. Estaba dirigido a hogares hasta el <strong>80% más vulnerable del Registro Social de Hogares (RSH)</strong> según la información registrada al <strong>16 de abril de 2026</strong>, y la persona beneficiaria debía ser jefa o jefe de hogar de 18 años o más según ese mismo registro — la edad también se evalúa según el registro de esa fecha, no la fecha de la compra.</p>
<p>Una precisión importante del portal oficial: las actualizaciones del RSH posteriores al 16 de abril de 2026 no se consideran para este beneficio. Si tu hogar cambió de tramo, se regularizó o se recalificó después de esa fecha, la evaluación se hizo con la información que existía al corte. En la práctica, el derecho no depende del porcentaje de vulnerabilidad que tu hogar tenga hoy, sino del que tenía a mediados de abril — una regla de corte común en los apoyos focalizados, que evita que los cambios recientes del registro alteren la nómina de beneficiarios.</p>
<p>Que el beneficio sea único también tiene consecuencias: no es un subsidio mensual ni un descuento permanente en la cuenta del gas. Es un saldo de $27.000 que se descuenta de las compras de gas licuado hasta agotarse —o hasta que llegue el 30 de septiembre, lo que ocurra primero. En un hogar que usa balones o cilindros con regularidad, ese monto alcanza para cubrir parte significativa de una compra, pero solo si se gasta dentro del plazo: pasada la fecha límite, el beneficio simplemente desaparece del sistema.</p>

<h2>La activación ya cerró</h2>
<p>La activación del cupón estuvo disponible entre el <strong>18 de mayo y el 30 de junio de 2026</strong>, con ClaveÚnica. Quien no completó ese paso dentro del plazo perdió el derecho al beneficio: hoy no existe una segunda ventana de activación, así que no hay trámite pendiente que habilite un cupón nuevo.</p>
<p>Para quienes sí activaron, la fecha desde la que el cupón quedó habilitado para comprar dependió de cuándo se hizo la activación:</p>
<table>
<thead><tr><th>Tramo de activación</th><th>Habilitado para usar desde</th></tr></thead>
<tbody>
<tr><td>18 al 29 de mayo</td><td>17 de junio de 2026</td></tr>
<tr><td>30 de mayo al 12 de junio</td><td>2 de julio de 2026</td></tr>
<tr><td>13 al 30 de junio</td><td>21 de julio de 2026</td></tr>
</tbody>
</table>
<p>El escalonamiento fue solo operativo: el monto del cupón y sus condiciones son idénticos para los tres grupos; lo único que cambió fue la fecha desde la que cada uno pudo empezar a comprar. A esta altura del año todos los tramos ya están habilitados: si activaste tu cupón, está disponible para usar desde hace semanas y lo que queda por resolver es cuánto saldo te resta y dónde gastarlo antes del vencimiento.</p>
<p>Si no recuerdas si activaste el cupón, la forma de saberlo es revisar la App RutPay o la App BancoEstado: el cupón activo aparece allí asociado a tu CuentaRUT. Si no aparece, el derecho ya no se puede recuperar por esta vía.</p>
<p>Esas mismas aplicaciones son donde hoy ocurre todo el ciclo del beneficio: consultar el saldo, generar el canje en el momento de la compra y confirmar que el pago se completó. Por eso el primer paso práctico, antes de llamar al distribuidor o pedir el despacho, es entrar a la app y verificar cuánto te queda disponible.</p>

<h2>Cómo usarlo antes del 30 de septiembre</h2>
<p>El cupón se usa con <strong>CuentaRUT activa</strong>. Tienes dos formas de presentarlo en el distribuidor:</p>
<ul>
<li><strong>Cupón digital:</strong> desde la App RutPay o la App BancoEstado. Son alternativas para el mismo beneficio, no cupones distintos.</li>
<li><strong>Cupón impreso:</strong> puedes obtenerlo en CajaVecina, una opción útil si no usas las aplicaciones o prefieres llevar el respaldo en papel al momento de la compra.</li>
</ul>
<p>El pago se realiza en <strong>distribuidores de gas licuado adheridos</strong>, ya sea comprando presencialmente o pidiendo despacho a domicilio. No es válido en comercio en línea ni en el extranjero: si tu distribuidor habitual vende por una tienda web, el cupón no se puede aplicar en ese canal; el canje es directo con el repartidor o en el punto de venta adherido. Puedes usarlo en una o varias compras hasta agotar el saldo —no estás obligado a gastarlo de una vez— y si el precio de la compra supera lo que te queda en el cupón, puedes complementar con el saldo de tu propia CuentaRUT.</p>
<p>Dos restricciones del diseño que conviene tener claras: el cupón es <strong>intransferible</strong>, de modo que solo la persona beneficiaria puede usarlo desde su CuentaRUT, y <strong>no es canjeable por dinero</strong>: no se puede retirar en efectivo, transferir como saldo común ni usar para pagar algo distinto de gas licuado.</p>
<div class="numeric-example"><div class="numeric-example__title">Ejemplo de uso parcial y complemento</div><ul><li>Saldo disponible en el cupón: $27.000.</li><li>Compra en distribuidor adherido: $25.000 → quedan $2.000 de cupón para una segunda compra.</li><li>Compra de $30.000 con cupón completo → se descuentan $27.000 y pagas $3.000 con tu CuentaRUT.</li></ul><span class="total">El cupón se puede dividir en varias compras y complementar con saldo propio</span></div>
<aside class="callout callout--tip"><span class="callout__icon" aria-hidden="true">💡</span><div class="callout__body"><strong>Consejo oficial para el canje</strong><p>Genera el cupón en la app solo cuando el distribuidor ya esté en tu domicilio o listo para entregar, y pídele los datos que la aplicación solicita. Así evitas activar un canje que luego no puedas concretar.</p></div></aside>

<h2>Errores que pueden costarte el beneficio</h2>
<ul>
<li><strong>No haber activado a tiempo:</strong> la ventana cerró el 30 de junio y quien no activó perdió el derecho, aunque cumpliera los requisitos del RSH.</li>
<li><strong>Generar el canje demasiado pronto:</strong> la recomendación oficial es hacerlo cuando la entrega está por concretarse, no días antes.</li>
<li><strong>Intentar usarlo fuera de los canales válidos:</strong> no funciona en compras en línea ni fuera de Chile, solo en distribuidores adheridos de forma presencial o con despacho a domicilio.</li>
<li><strong>Tratar de traspasarlo:</strong> el cupón es intransferible y está amarrado a la CuentaRUT de la persona beneficiaria.</li>
<li><strong>Dejar saldo para después:</strong> cualquier remanente al 30 de septiembre caduca, así que conviene gastar el total aunque sea en más de una compra.</li>
</ul>
<p>Todos estos errores tienen algo en común: se evitan revisando el saldo y usando el cupón con anticipación. Ninguno requiere un trámite nuevo — solo completar la compra dentro del plazo y por los canales válidos.</p>

<h2>Qué revisar esta semana</h2>
<ol class="steps">
<li><strong>Confirma si tienes saldo disponible.</strong> Revisa el estado del cupón en la App RutPay o la App BancoEstado.</li>
<li><strong>Ubica un distribuidor adherido.</strong> El portal oficial informa la cobertura; verifica que el que usas acepta el cupón antes de pedir.</li>
<li><strong>Coordina la entrega primero.</strong> Si pides despacho, confirma fecha y datos del distribuidor antes de generar el cupón en la app.</li>
<li><strong>Paga antes del 30 de septiembre.</strong> Si la compra supera el saldo, complementa con tu CuentaRUT para no dejar remanente.</li>
<li><strong>Guarda el comprobante.</strong> Conserva la confirmación de la transacción por cualquier diferencia con el saldo.</li>
</ol>
<p>Vale la pena no dejar el canje para los últimos días: el saldo se pierde igual si el distribuidor de tu zona no alcanza a despachar a tiempo o si te queda un remanente menor que no logras usar. Mientras antes lo gastes —en una compra o en varias—, más seguro está el beneficio.</p>

<h2>Qué pasa después del vencimiento</h2>
<p>El 30 de septiembre de 2026 es la fecha límite informada por el portal oficial. El saldo no utilizado vence ese día y no podrá usarse después: no hay devolución en dinero, transferencia a otra persona ni extensión anunciada. Si tu hogar depende del gas licuado, usarlo a tiempo es la única forma de aprovechar el apoyo completo —y conviene hacerlo con margen, no el último día, por si el distribuidor de tu zona tiene agenda de despacho completa.</p>
<p>Si después de revisar te queda alguna duda sobre tu caso particular —por ejemplo, si tu cupón figura activo pero con saldo distinto al esperado—, los canales oficiales del programa son la referencia correcta: ChileAtiende y las propias apps donde se opera el cupón. Este artículo es informativo y no reemplaza esa consulta.</p>
<p>Para profundizar en cómo ordenar los gastos del hogar —luz, gas, agua y otros servicios— revisa la <a href="/guias/hogar-servicios-basicos-chile">guía de servicios básicos del hogar</a> y la <a href="/calculadoras/calculadora-cuenta-luz">calculadora de cuenta de luz</a>.</p>

<h2>Fuentes consultadas</h2>
<p>Contenido verificado el 26 de septiembre de 2026 con el portal oficial del Cupón de Gas Licuado, que ya no está en línea. La <a href="https://www.chileatiende.gob.cl/fichas/143529-cupon-de-gas-licuado" target="_blank" rel="noopener">ficha de ChileAtiende</a> conserva las fechas. El estado individual del cupón debe confirmarse en los canales oficiales indicados por el programa.</p>`,
  },
  {
    slug: 'fuas-2027-postulacion-gratuidad-becas-octubre-2026',
    title: 'FUAS 2027: resultados, apelación y fechas del proceso (admisión 2027)',
    description:
      'El FUAS admisión 2027 cerró su postulación (1 de octubre al 6 de noviembre de 2026). Fechas oficiales: nivel socioeconómico el 17-12-2026, preselección el 15-01-2027, asignación el 10-03-2027 y apelación del 10 al 25 de marzo de 2027.',
    date: '2026-09-26',
    updatedAt: '2026-11-22',
    category: 'educacion',
    readingTime: 6,
    relatedGuia: 'credito-cae-educacion-chile',
    embedCalculatorId: 'becas-gratuidad',
    seoTitle: 'FUAS 2027: resultados y fechas oficiales del proceso',
    seoDescription:
      'Fechas oficiales del FUAS admisión 2027: nivel socioeconómico 17-12-2026, preselección 15-01-2027, asignación 10-03-2027 y apelación 10-25 de marzo. Qué cubre gratuidad y cada beca.',
    keywords: [
      'fuas 2027',
      'postulación gratuidad 2027',
      'resultados fuas 2027',
      'becas educación superior 2027',
      'beneficios estudiantiles mineduc',
      'cuándo salen los resultados del fuas',
    ],
    relatedCalculators: [
      'calculadora-becas-gratuidad',
      'calculadora-puntaje-ponderado-paes',
      'calculadora-puntaje-nem-ranking',
    ],
    faq: [
      {
        question: '¿Cuándo se llenó el FUAS para la admisión 2027?',
        answer:
          'El primer período fue del 1 al 22 de octubre de 2026, con extensión hasta el 6 de noviembre de 2026, en el sitio oficial (postulacion.beneficiosestudiantiles.cl/fuas o fuas.cl).',
      },
      {
        question: '¿Cuándo salen los resultados del FUAS 2027?',
        answer:
          'El nivel socioeconómico se publica el 17 de diciembre de 2026, la preselección de gratuidad y becas el 15 de enero de 2027 y los resultados de asignación el 10 de marzo de 2027, con apelación del 10 al 25 de marzo, en resultados.beneficiosestudiantiles.cl.',
      },
      {
        question: '¿Qué se postula con el FUAS?',
        answer:
          'La gratuidad, las becas y los créditos para estudiar en educación superior. El beneficio se otorga con los datos que declaras en el FUAS más la información que ya tiene el Estado; el Mineduc publica el nivel socioeconómico resultante en diciembre.',
      },
      {
        question: '¿Qué cubre la gratuidad 2027?',
        answer:
          'El arancel y la matrícula durante la duración nominal de una carrera de pregrado presencial en una institución adscrita. Requiere estar dentro del 60% de menores ingresos del país y no tener título profesional previo ni licenciatura terminal, con excepciones para pedagogía y para técnicos que continúan hacia una carrera profesional.',
      },
      {
        question: '¿Hay que volver a llenar el FUAS para renovar la gratuidad?',
        answer:
          'No. La gratuidad se renueva al matricularte, sin volver a llenar el formulario. Se pierde si te cambias a una institución no adscrita, si excedes la duración nominal de la carrera o si obtienes un título profesional.',
      },
      {
        question: '¿Qué becas existen además de la gratuidad?',
        answer:
          'Bicentenario (70% de menores ingresos, PAES ≥510 puntos o PACE, arancel de referencia universitario), Juan Gómez Millas (70%, PAES ≥510 o PACE, hasta $1.150.000), Excelencia Académica (80%, NEM en el 10% superior del establecimiento, hasta $1.150.000), Nuevo Milenio (70%, técnica, NEM ≥5,0, hasta $600.000) y Nuevo Milenio II (50%, primer año, hasta $860.000).',
      },
    ],
    sources: [
      {
        label: 'Mineduc — Postulación FUAS admisión 2027',
        url: 'https://postulacion.beneficiosestudiantiles.cl/fuas/',
      },
      {
        label: 'Ayuda Mineduc — FUAS Asignación 2027',
        url: 'https://www.ayudamineduc.cl/ficha/fuas-asignacion-2027',
      },
      {
        label: 'ChileAtiende — Gratuidad en la educación superior',
        url: 'https://www.chileatiende.gob.cl/fichas/43203-gratuidad-en-la-educacion-superior',
      },
      {
        label: 'Portal Beneficios Estudiantiles — Gratuidad',
        url: 'https://portal.beneficiosestudiantiles.cl/gratuidad',
      },
      {
        label: 'Portal Beneficios Estudiantiles — Beca Juan Gómez Millas',
        url: 'https://portal.beneficiosestudiantiles.cl/becas-y-creditos/beca-juan-gomez-millas-bjgm',
      },
      {
        label: 'Portal Beneficios Estudiantiles — Beca Nuevo Milenio',
        url: 'https://portal.beneficiosestudiantiles.cl/becas-y-creditos/beca-nuevo-milenio-bnm',
      },
    ],
    content: `<p class="article-lead">La postulación del <strong>FUAS</strong> (Formulario Único de Acreditación Socioeconómica) para la admisión 2027 cerró: fue del <strong>1 al 22 de octubre de 2026</strong>, con extensión hasta el <strong>6 de noviembre de 2026</strong>. Quienes lo completaron ahora siguen el proceso por sus hitos oficiales: nivel socioeconómico, preselección, asignación y apelación. Aquí están las fechas publicadas por el Mineduc y qué significa cada una.</p>

<aside class="callout callout--tip"><span class="callout__icon" aria-hidden="true">💡</span><div class="callout__body"><strong>Fechas oficiales del proceso FUAS 2027</strong><p>Nivel socioeconómico: <strong>17 de diciembre de 2026</strong>. Preselección de gratuidad, becas y renovantes: <strong>15 de enero de 2027</strong>. Resultados de asignación: <strong>10 de marzo de 2027</strong>. Período de apelación: <strong>del 10 al 25 de marzo de 2027</strong>. Los resultados se publican en <strong>resultados.beneficiosestudiantiles.cl</strong>.</p></div></aside>

<h2>Qué es el FUAS y por qué todo parte ahí</h2>
<p>El FUAS es el formulario que acredita la situación socioeconómica de tu hogar para los beneficios estudiantiles del Estado. No es una postulación a una beca concreta: lo que declaras en él alimenta la evaluación que determina si cumples los requisitos de ingresos de la gratuidad y de cada beca. Por eso el consejo práctico es siempre el mismo: <strong>llénalo aunque no estés seguro de calificar</strong>. Sin FUAS no hay evaluación y sin evaluación no hay beneficio, cualquiera sea tu puntaje o tus notas.</p>
<p>Un detalle que suele pasar desapercibido: el beneficio se otorga con los datos del FUAS <strong>más la información que ya tiene el Estado</strong>. El formulario no opera como una declaración aislada —el sistema cruza lo que declaras con los registros públicos—, así que conviene completarlo con datos reales y consistentes, no con estimaciones optimistas sobre los ingresos del hogar.</p>
<p>El resultado de esa evaluación no es inmediato. El Mineduc publica el <strong>nivel socioeconómico el 17 de diciembre de 2026</strong>. Ese nivel —el tramo de ingresos en que queda clasificado tu hogar— es la variable que abre o cierra cada beneficio: la gratuidad pide estar dentro del 60% de menores ingresos, y las becas usan tramos del 50%, 70% u 80% según el programa. Ojo: ese resultado informa tu nivel, <strong>no significa que el beneficio ya esté asignado</strong>.</p>

<h2>Cómo y dónde completarlo</h2>
<p>El FUAS se llenó en línea en el sitio oficial del formulario: <strong>postulacion.beneficiosestudiantiles.cl/fuas</strong> (también accesible como fuas.cl), con <strong>RUT y contraseña</strong> o con <strong>ClaveÚnica</strong>. La ventana fue del 1 al 22 de octubre de 2026, y el Ministerio habilitó un período de extensión hasta el <strong>6 de noviembre de 2026</strong> para quienes quedaron fuera del plazo inicial.</p>
<ol class="steps">
<li><strong>Reúne los datos del hogar.</strong> El formulario pregunta por los integrantes y su situación; tenlos a mano antes de empezar.</li>
<li><strong>Entra con tu RUT o ClaveÚnica.</strong> Ambas credenciales sirven; usa la que tengas operativa.</li>
<li><strong>Completa con datos reales.</strong> La información se cruza con los registros del Estado.</li>
<li><strong>Revisa los hitos.</strong> Nivel socioeconómico el 17-12-2026, preselección el 15-01-2027, asignación el 10-03-2027.</li>
</ol>
<p>Con la ventana cerrada, lo que queda es seguir el calendario oficial. Un punto que conviene tener claro: para acceder a un beneficio de la admisión 2027 hay que <strong>matricularse en el transcurso del proceso</strong>, aunque no era necesario tener la matrícula al momento de postular. Y el Registro Social de Hogares (RSH) debe estar actualizado y coherente con lo declarado en el FUAS.</p>
<h2>Resultados y próximas fechas oficiales</h2>
<p>Según el calendario publicado por el Mineduc en el portal del FUAS y en Ayuda Mineduc, el proceso 2027 tiene estos hitos:</p>
<table>
<thead><tr><th>Hito</th><th>Fecha</th><th>Qué significa</th></tr></thead>
<tbody>
<tr><td>Nivel socioeconómico</td><td>17 de diciembre de 2026</td><td>Informa el tramo de tu hogar; no asigna aún ningún beneficio.</td></tr>
<tr><td>Preselección</td><td>15 de enero de 2027</td><td>Resultados de preselección de gratuidad, becas y potenciales renovantes de beneficios.</td></tr>
<tr><td>Asignación</td><td>10 de marzo de 2027</td><td>Resultados de asignación del primer período de postulación.</td></tr>
<tr><td>Apelación</td><td>10 al 25 de marzo de 2027</td><td>Período para apelar los resultados de asignación.</td></tr>
</tbody>
</table>
<p>Todos los resultados se publican en <strong>resultados.beneficiosestudiantiles.cl</strong>. La consulta es individual —cada postulante entra con sus propias credenciales— y las etapas siguientes del proceso se avisarán por los mismos canales oficiales.</p>

<h2>La gratuidad: qué exige y qué cubre</h2>
<p>La gratuidad es el beneficio más amplio: cubre el <strong>arancel y la matrícula</strong> durante la <strong>duración nominal</strong> de la carrera. Pero su lista de requisitos es precisa y conviene revisarla completa:</p>
<ul>
<li><strong>Ingresos:</strong> el hogar debe estar dentro del 60% de menores ingresos del país, según la evaluación del FUAS.</li>
<li><strong>Institución:</strong> debes matricularte en una institución adscrita a la gratuidad.</li>
<li><strong>Carrera:</strong> debe ser de pregrado y presencial.</li>
<li><strong>Título previo:</strong> no puedes tener un título profesional previo ni una licenciatura terminal. Hay dos excepciones: los licenciados pueden estudiar pedagogía, y los técnicos pueden continuar hacia una carrera profesional.</li>
<li><strong>Duración:</strong> la cobertura corre por la duración nominal de la carrera.</li>
<li><strong>Nacionalidad:</strong> chilena, o extranjera con residencia definitiva o temporal —en este último caso se exige haber completado la enseñanza media en Chile.</li>
</ul>
<p>La renovación es automática en la práctica: la gratuidad se renueva <strong>matriculándote</strong>, sin volver a llenar el FUAS cada año. En compensación, hay tres formas de perderla que conviene conocer antes de tomar decisiones académicas: cambiarte a una institución <strong>no adscrita</strong>, exceder la <strong>duración nominal</strong> de la carrera, u obtener un <strong>título profesional</strong>. Las dos primeras dependen de decisiones o del ritmo de avance; la tercera es la culminación natural del beneficio.</p>
<p>La lista de requisitos tiene dos lecturas. Del lado de quién entra, el requisito económico —60% de menores ingresos según el FUAS— se combina con condiciones académicas y de trayectoria: pregrado presencial, sin título profesional ni licenciatura terminal previa. Del lado de las excepciones, hay dos rutas que rompen la regla del título previo: los <strong>licenciados pueden estudiar pedagogía</strong> y quienes tienen un título <strong>técnico</strong> pueden continuar hacia una carrera <strong>profesional</strong>. Son las únicas dos avenidas por las que una trayectoria previa no descalifica.</p>

<h2>Las becas: tramos de ingreso y exigencias académicas</h2>
<p>Si tu hogar supera el 60% —o si la carrera no está en una institución adscrita— las becas de arancel son el segundo nivel de apoyo. Cada una combina un tramo de ingresos con un requisito académico y un tope en pesos:</p>
<table>
<thead><tr><th>Beca</th><th>Ingresos del hogar</th><th>Exigencia académica</th><th>Cobertura</th></tr></thead>
<tbody>
<tr><td>Bicentenario (BB)</td><td>70% de menores ingresos</td><td>PAES ≥510 puntos (promedio obligatorias) o ingreso PACE</td><td>Arancel de referencia (universitaria)</td></tr>
<tr><td>Juan Gómez Millas (BJGM)</td><td>70%</td><td>PAES ≥510 o PACE</td><td>Hasta $1.150.000 del arancel anual</td></tr>
<tr><td>Excelencia Académica (BEA)</td><td>80%</td><td>NEM en el 10% más alto del establecimiento</td><td>Hasta $1.150.000</td></tr>
<tr><td>Nuevo Milenio (BNM)</td><td>70%</td><td>Carrera técnica y NEM ≥5,0</td><td>Hasta $600.000</td></tr>
<tr><td>Nuevo Milenio II</td><td>50%</td><td>Primer año, NEM ≥5,0</td><td>Hasta $860.000</td></tr>
</tbody>
</table>
<p>Algunos detalles que distinguen cada una: la BJGM aplica en <strong>cualquier institución acreditada al 31 de diciembre de 2025</strong>, no solo en universidades adscritas a la gratuidad, y el puntaje PAES se exime si ingresas por el programa <strong>PACE</strong>. La BNM II exige además que la institución esté acreditada por <strong>al menos 3 años</strong>. Y las becas tienen requisitos comunes: <strong>nacionalidad chilena</strong>, no tener título profesional o técnico ni licenciatura terminal, y <strong>no haber recibido becas de arancel Mineduc en dos oportunidades</strong>. Si ya tuviste gratuidad, una beca solo procede en una carrera distinta.</p>
<p>La lectura práctica de la tabla es por combinaciones, no por filas sueltas: un mismo estudiante puede calificar a más de un beneficio a la vez. Quien está en el 60% y estudia una carrera universitaria en una institución adscrita con buen puntaje PAES puede tener gratuidad, Bicentenario y BJGM simultáneamente como opciones —aunque en la práctica los beneficios de arancel no se suman en la misma carrera. Lo relevante es que una sola postulación FUAS habilita la evaluación de todos.</p>
<p>Nuestra <a href="/calculadoras/calculadora-becas-gratuidad">calculadora de becas y gratuidad</a> cruza exactamente estas reglas: con tu tramo socioeconómico, tipo de carrera, puntaje PAES y NEM te muestra a qué beneficios podrías optar y el tope anual de cada uno. Para proyectar tu postulación, calcula antes tu <a href="/calculadoras/calculadora-puntaje-ponderado-paes">puntaje ponderado PAES</a> y tu <a href="/calculadoras/calculadora-puntaje-nem-ranking">puntaje NEM y ranking</a>.</p>
<p>Las becas de mantención de JUNAEB van por un carril aparte del FUAS. La <a href="/becas-2027/beca-presidente-de-la-republica">Beca Presidente de la República 2027</a> (6,2 UTM al año en Enseñanza Media y 12,4 UTM en Educación Superior, solo por renovación) se postula o renueva en el Portal de Becas JUNAEB hasta el 29 de enero de 2027 a las 12:00. Revisa el resto en <a href="/becas-2027">becas del Estado 2027</a>.</p>

<h2>Qué hacer mientras avanza el proceso</h2>
<ol class="steps">
<li><strong>Mantén vigente tu ClaveÚnica o contraseña.</strong> Es la llave para consultar cada resultado en el portal.</li>
<li><strong>Actualiza tu Registro Social de Hogares.</strong> Debe ser coherente con lo declarado en el FUAS.</li>
<li><strong>Comprueba si tu institución está adscrita a la gratuidad.</strong> Es requisito para ese beneficio, no para las becas.</li>
<li><strong>Estima tus opciones.</strong> La calculadora de este sitio te muestra el escenario según tu tramo y tus métricas.</li>
<li><strong>Agenda los hitos.</strong> 17 de diciembre (nivel socioeconómico), 15 de enero (preselección), 10 de marzo (asignación) y 10–25 de marzo (apelación).</li>
</ol>
<p>El FUAS es un trámite corto frente a lo que habilita: cubre la puerta de entrada a la gratuidad, a cinco becas con topes entre $600.000 y $1.150.000, y a los créditos. Si tu resultado no es el esperado, el período de apelación del <strong>10 al 25 de marzo de 2027</strong> es la instancia para revisarlo.</p>
<p>La estructura completa del sistema apunta a una sola conclusión práctica: el FUAS no es un requisito opcional de quien cree que va a calificar, sino la puerta de evaluación de todos los beneficios estudiantiles. Llenarlo es la única forma de que el Estado determine tu nivel socioeconómico y lo cruce con los requisitos de cada programa — y quien no lo hace no aparece en esa evaluación, cualquiera sea su situación real.</p>
<p>Para profundizar en las alternativas de financiamiento cuando no alcanzas estos beneficios, revisa la <a href="/guias/credito-cae-educacion-chile">guía del crédito CAE y la educación en Chile</a>. Si estás preparando la rendición, revisa también la <a href="/guias/paes-2027">guía PAES 2027 con temarios y fechas DEMRE</a>.</p>

<h2>Fuentes consultadas</h2>
<p>Contenido verificado el 22 de noviembre de 2026 con el <a href="https://postulacion.beneficiosestudiantiles.cl/fuas/" target="_blank" rel="noopener">portal oficial de postulación del FUAS</a> y la ficha <a href="https://www.ayudamineduc.cl/ficha/fuas-asignacion-2027" target="_blank" rel="noopener">FUAS Asignación 2027 de Ayuda Mineduc</a> (fechas del proceso), la <a href="https://www.chileatiende.gob.cl/fichas/43203-gratuidad-en-la-educacion-superior" target="_blank" rel="noopener">ficha de gratuidad de ChileAtiende</a> y el portal de <a href="https://portal.beneficiosestudiantiles.cl/gratuidad" target="_blank" rel="noopener">Beneficios Estudiantiles del Mineduc</a>, incluidas las fichas de <a href="https://portal.beneficiosestudiantiles.cl/becas-y-creditos/beca-juan-gomez-millas-bjgm" target="_blank" rel="noopener">Beca Juan Gómez Millas</a> y <a href="https://portal.beneficiosestudiantiles.cl/becas-y-creditos/beca-nuevo-milenio-bnm" target="_blank" rel="noopener">Beca Nuevo Milenio</a>.</p>`,
  },
  {
    slug: 'bono-30-mil-por-hijo-2026-quien-recibe-pago',
    title: 'Bono de $30.000 por hijo: quién lo recibe, cómo se paga y plazos (Ley 21.840)',
    description:
      'El bono de $30.000 por niño es automático, único y no se postula: quiénes lo reciben, en qué orden paga el IPS, el plazo de 9 meses para cobrarlo y cómo consultar o reclamar.',
    date: '2026-09-26',
    updatedAt: '2026-12-24',
    category: 'familia',
    readingTime: 5,
    relatedGuia: 'familia-pension-alimenticia-chile',
    embedCalculatorId: 'bono-30-mil-por-hijo',
    seoTitle: 'Bono $30.000 por hijo 2026: quién lo recibe y cómo se paga',
    seoDescription:
      'Bono único y automático de $30.000 por niño (Ley 21.840): beneficiarios, orden de pago del IPS, plazo de cobro de 9 meses y consulta con RUN y ClaveÚnica.',
    keywords: [
      'bono 30 mil por hijo',
      'bono $30.000 niños 2026',
      'ley 21840 bono niñez',
      'quién recibe el bono por hijo',
      'bono niñez ips consulta',
      'bono hijo automático',
    ],
    relatedCalculators: ['calculadora-bono-30-mil-por-hijo'],
    faq: [
      {
        question: '¿Hay que postular al bono de $30.000 por hijo?',
        answer:
          'No. Es automático y por una sola vez: el IPS lo otorga a quienes cumplen los requisitos al 1 de junio de 2026. Solo debes consultar tu estado y cobrarlo dentro del plazo de 9 meses desde que se genera el documento de pago.',
      },
      {
        question: '¿Quiénes reciben el bono?',
        answer:
          'Tres grupos: niños hasta 13 años al 01-06-2026 cuyo hogar estaba en el 80% más vulnerable del RSH; la madre de niños nacidos entre el 02-06-2026 y el 15-03-2027 con ese mismo requisito (se paga después del 15-03-2027); y quien tenga el cuidado legal de niños hasta 13 años en cuidado alternativo familiar, sin exigencia de vulnerabilidad.',
      },
      {
        question: '¿Cómo consulto si soy beneficiario?',
        answer:
          'En la plataforma consulta.bononinez.cl con tu RUN y ClaveÚnica. El mismo sitio permite presentar reclamos dentro de los 15 meses desde la publicación de la ley (04-09-2026).',
      },
      {
        question: '¿El bono afecta otros beneficios o paga impuestos?',
        answer:
          'No constituye remuneración ni renta: no paga impuestos, cotizaciones ni descuentos. Si lo recibiste sin cumplir los requisitos, existe un canal de devolución en devolucionbono.ips.gob.cl.',
      },
      {
        question: '¿Cuándo se paga el bono?',
        answer:
          'El IPS prioriza a quienes reciben SUF, asignación familiar o maternal, subsidio de discapacidad o están en el Subsistema de Seguridades y Oportunidades; al resto lo paga a la jefa o jefe de hogar por CuentaRUT o presencialmente en BancoEstado. No hay fechas de pago concretas publicadas; para los nacidos en el período especial el pago es después del 15 de marzo de 2027.',
      },
    ],
    sources: [
      {
        label: 'ChileAtiende — Bono $30.000 por hijo',
        url: 'https://www.chileatiende.gob.cl/fichas/144481-bono-30-mil-por-hijo',
      },
      {
        label: 'BCN / Ley Chile — Ley 21.840',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1227843',
      },
    ],
    content: `<p class="article-lead">La <strong>Ley 21.840</strong>, publicada el 4 de septiembre de 2026, creó un bono de <strong>$30.000 por cada niño o niña</strong> beneficiario. Es un apoyo <strong>automático y por una sola vez</strong>: no se postula —el IPS lo otorga a quienes cumplen los requisitos a la fecha de corte— y lo único que hay que hacer es consultar si te corresponde y cobrarlo dentro del plazo.</p>

<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">ℹ️</span><div class="callout__body"><strong>¿Buscas el nuevo bono de $50.000 o $100.000?</strong><p>Es otro beneficio, creado por la Ley 21.866 (artículo 104), publicada en el Diario Oficial el 24 de diciembre de 2026. Revisa quién lo recibe y calcula tu monto en la página del <a href="/bonos-2027/bono-apoyo-ninez-2027">Bono de Apoyo a la Niñez 2027</a>.</p></div></aside>
<aside class="callout callout--tip"><span class="callout__icon" aria-hidden="true">💡</span><div class="callout__body"><strong>Cómo consultar</strong><p>En consulta.bononinez.cl con tu RUN y ClaveÚnica. Ahí mismo se presentan los reclamos, dentro de los 15 meses desde la publicación de la ley. El plazo para cobrarlo es de 9 meses desde que se genera el documento de pago.</p></div></aside>

<h2>Un bono que no se postula</h2>
<p>A diferencia de los subsidios que exigen formulario, este bono funciona al revés: el Estado identifica a los beneficiarios con la información que ya tiene —principalmente el Registro Social de Hogares al <strong>1 de junio de 2026</strong>— y genera el documento de pago sin que nadie presente nada. La única acción de la persona es consultar y cobrar. No es un trámite ni un proceso competitivo: si cumples las condiciones al corte, el derecho ya existe.</p>
<p>Dos características lo hacen especialmente limpio frente a otros apoyos. Primero, es <strong>por una sola vez</strong>: no es mensual ni se renueva. Segundo, <strong>no constituye remuneración ni renta</strong>: no paga impuestos, no descuenta cotizaciones y no arrastra otras consecuencias sobre beneficios o declaraciones.</p>
<p>También hay una contraparte del diseño automático: como nadie declaró nada, el sistema pudo asignar el bono a quien no debía recibirlo. Por eso existe un canal de <strong>devolución</strong> en devolucionbono.ips.gob.cl para quienes lo reciban sin cumplir los requisitos, y un canal de <strong>reclamo</strong> en la plataforma de consulta para quienes crean que sí les correspondía.</p>
<p>La otra variable que define el monto final es la más simple: el bono es <strong>por cada niño o niña</strong>, no por hogar. Un hogar con tres niños dentro de los criterios recibe tres veces los $30.000 —$90.000—, y eso aplica tanto al grupo general como al de cuidado alternativo. Lo que no escala es el requisito: la evaluación del 80% RSH es una sola por hogar y habilita a todos los niños en edad que lo conforman.</p>

<h2>Los tres grupos de beneficiarios</h2>
<p>La ley define tres vías distintas para recibir los $30.000, cada una con su propio corte y su propio beneficiario:</p>
<ul>
<li><strong>Niños hasta 13 años al 1 de junio de 2026</strong>, siempre que el hogar estuviera dentro del 80% más vulnerable del Registro Social de Hogares. Es el grupo más numeroso y el que usa el corte socioeconómico estándar.</li>
<li><strong>La madre de niños nacidos entre el 2 de junio de 2026 y el 15 de marzo de 2027</strong>, si el hogar cumplía el requisito del 80% RSH al 1 de junio de 2026. En este caso el bono <strong>se paga después del 15 de marzo de 2027</strong>: el período de nacimientos recién termina esa fecha, así que este grupo cobra más tarde que los demás.</li>
<li><strong>Niños hasta 13 años en cuidado alternativo familiar</strong> —familias de acogida, familia extensa o adultos de confianza—. Aquí el beneficiario es <strong>quien tenga el cuidado legal del niño al 1 de junio de 2026</strong>, y lo más relevante: <strong>sin exigencia de vulnerabilidad</strong>. No hace falta estar en el 80% RSH.</li>
</ul>
<p>El tercer grupo es el que más se presta a confusión: el cuidado alternativo no depende del nivel socioeconómico del hogar que acoge, sino de la condición legal del cuidado a la fecha de corte. Si un niño vive contigo en esa modalidad, el bono te corresponde a ti como cuidador, seas o no parte del 80%.</p>
<p>El segundo grupo también merece una lectura atenta: cubre a los niños nacidos <strong>después</strong> del corte del 1 de junio, pero mantiene el requisito socioeconómico evaluado a esa misma fecha. Es decir, la vulnerabilidad se mide una sola vez —al 1 de junio de 2026— y los nacimientos posteriores se agregan a esa evaluación ya hecha, con el pago diferido hasta después del 15 de marzo de 2027 cuando cierra el período.</p>
<div class="numeric-example"><div class="numeric-example__title">Ejemplos según la composición del hogar</div><ul><li>2 niños en edad, hogar en el 80% RSH → $60.000.</li><li>2 niños en edad + 1 nacido en el período especial, hogar en el 80% RSH → $90.000, de los cuales $30.000 se pagan después del 15-03-2027.</li><li>1 niño en cuidado alternativo, hogar fuera del 80% RSH → $30.000 igualmente.</li><li>2 niños en edad, hogar fuera del 80% RSH y sin cuidado alternativo → $0.</li></ul><span class="total">El 80% RSH habilita los dos primeros grupos; el cuidado alternativo no lo necesita</span></div>

<h2>En qué orden paga el IPS</h2>
<p>El IPS no paga a todos por el mismo canal. La priorización parte por quienes ya están dentro del sistema de transferencias: las personas que reciben el <strong>Subsidio Familiar (SUF)</strong>, la <strong>asignación familiar o maternal</strong>, el <strong>subsidio de discapacidad del artículo 35 de la Ley 20.255</strong> o que pertenecen al <strong>Subsistema de Seguridades y Oportunidades</strong> reciben el bono por la vía en que ya cobran esos beneficios.</p>
<p>El diseño es eficiente en un punto concreto: para esos grupos el bono llega por un canal que ya está validado y activo, sin trámite adicional. Para quienes no están en ninguno de esos programas, el pago se hace a la <strong>jefa o jefe de hogar por CuentaRUT</strong>, o de forma presencial en <strong>BancoEstado</strong>. No hay fechas de pago concretas publicadas: el diseño del beneficio prioriza los canales existentes y el documento de pago va activando el derecho de cobro.</p>
<p>Lo que sí está definido es el plazo: <strong>9 meses desde que se genera el documento de pago</strong>. Pasado ese plazo, el derecho a cobrar prescribe — no se pierde por no postular, pero sí por no cobrar. Es la única acción temporal que le queda al beneficiario: el otorgamiento es automático, pero el cobro tiene ventana.</p>

<h2>Consulta, reclamo y devolución</h2>
<p>Toda la operación del bono se concentra en tres canales oficiales, cada uno con una función distinta:</p>
<ol class="steps">
<li><strong>Consultar el beneficio:</strong> en consulta.bononinez.cl, con tu RUN y ClaveÚnica. Es la puerta de entrada para saber si el documento de pago ya se generó.</li>
<li><strong>Reclamar si corresponde:</strong> en la misma plataforma, dentro de los <strong>15 meses</strong> desde la publicación de la ley (04-09-2026). Sirve si crees que cumplías los requisitos y no fuiste incluido.</li>
<li><strong>Devolver si no correspondía:</strong> en devolucionbono.ips.gob.cl, para quienes recibieron el bono sin cumplir los requisitos.</li>
</ol>
<p>La combinación de los tres canales refleja la lógica del beneficio: el otorgamiento es automático, así que el sistema se diseñó para corregirse en ambos sentidos — incluir al que quedó fuera y recuperar lo pagado de más. Revisar la consulta una sola vez basta para saber en qué estado está tu caso.</p>
<p>El plazo del reclamo corre desde la <strong>publicación de la ley, el 4 de septiembre de 2026</strong>: 15 meses desde esa fecha, un margen amplio pero fijo. Es distinto del plazo de cobro —que corre desde el documento de pago— porque cubre una situación distinta: no el cobro de un beneficio ya otorgado, sino la solicitud de revisión cuando el bono no fue otorgado a quien creía tener derecho.</p>

<h2>Qué revisar ahora</h2>
<ol class="steps">
<li><strong>Entra a consulta.bononinez.cl</strong> con tu RUN y ClaveÚnica y confirma si se generó documento de pago.</li>
<li><strong>Cuenta los niños beneficiarios</strong> según los tres grupos: en edad al 01-06-2026, nacidos en el período especial, o bajo tu cuidado alternativo.</li>
<li><strong>Identifica tu canal de pago:</strong> si cobras SUF, asignación familiar u otro beneficio, llega por esa vía; si no, por CuentaRUT o BancoEstado.</li>
<li><strong>Cobra dentro del plazo:</strong> 9 meses desde que se genera el documento de pago; no lo dejes para el final.</li>
</ol>
<p>Si el resultado de la consulta no coincide con lo que esperabas —por ejemplo, figuras sin beneficio pese a estar en el 80% RSH al corte—, la vía es el reclamo en la misma plataforma, con el plazo de 15 meses corriendo desde septiembre de 2026. La calculadora de este sitio te permite estimar el monto total según los niños que declares.</p>
<p>En resumen, el bono se resume en tres acciones: consultar si fuiste incluido, cobrar dentro de los 9 meses del documento de pago y reclamar dentro de los 15 meses de la publicación si crees que te correspondía. El resto —la determinación del beneficio— ya está hecho: no hay postulación ni cupos, solo la fecha de corte del 1 de junio de 2026 y los datos que el Estado ya tenía de tu hogar. Quien quedó dentro, tiene el derecho activo; quien quedó fuera y está convencido de su derecho, tiene el reclamo; y quien lo recibió sin corresponderle, tiene el canal de devolución.</p>
<p>Para profundizar en los apoyos que sostienen a las familias, revisa la <a href="/guias/familia-pension-alimenticia-chile">guía de pensión alimenticia y derechos familiares</a> y la <a href="/calculadoras/calculadora-bono-30-mil-por-hijo">calculadora del bono de $30.000 por hijo</a>.</p>

<h2>Fuentes consultadas</h2>
<p>Contenido verificado el 26 de septiembre de 2026 con la <a href="https://www.chileatiende.gob.cl/fichas/144481-bono-30-mil-por-hijo" target="_blank" rel="noopener">ficha del Bono $30.000 por hijo de ChileAtiende</a> y el <a href="https://www.bcn.cl/leychile/navegar?idNorma=1227843" target="_blank" rel="noopener">texto de la Ley 21.840 en Ley Chile (BCN)</a>.</p>`,
  },
  {
    slug: 'subsidio-unificado-empleo-ley-21808-octubre-2026',
    embedCalculatorId: 'subsidio-unificado-empleo',
    title: 'Ley 21.808: de qué se trata el Subsidio Unificado de Empleo y cómo postular',
    description:
      'La Ley 21.808 crea el Subsidio Unificado de Empleo, vigente desde el 1 de octubre de 2026: quién puede recibirlo, cuánto paga con el IMM de $554.392 desde 2027, cómo postular en la Ventanilla Única Social y qué pasa con el BTM y el Subsidio al Empleo Joven.',
    date: '2026-09-26',
    updatedAt: '2027-01-01',
    category: 'laboral',
    readingTime: 6,
    seoTitle: 'Ley 21.808: de qué se trata y cómo postular',
    seoDescription:
      'Ley 21.808: Subsidio Unificado de Empleo vigente desde el 01-10-2026. Montos 2027 ($554.392), quién accede, cómo postular y qué pasa con el BTM.',
    keywords: [
      'subsidio unificado de empleo',
      'ley 21808',
      'sue subsidio empleo 2027',
      'bono trabajo mujer sue',
      'subsidio empleo joven transición',
      'aporte estatal contratación 2027',
    ],
    relatedCalculators: ['calculadora-subsidio-unificado-empleo'],
    faq: [
      {
        question: '¿De qué se trata la Ley 21.808?',
        answer:
          'Crea el Subsidio Unificado de Empleo, un aporte mensual del Estado administrado por el SENCE para personas trabajadoras de cuatro grupos prioritarios (jóvenes de 18 a 24 años, mujeres de 25 a 54, personas desde 55 años y personas con discapacidad inscritas en el RND) y para las empresas que las contratan. Rige desde el 1 de octubre de 2026 y reemplaza al Subsidio al Empleo Joven, al Bono al Trabajo de la Mujer y al Subsidio Previsional a los Trabajadores Jóvenes.',
      },
      {
        question:
          '¿Por qué no se acoge mi postulación al BTM o al SEJ por la entrada en vigencia de la Ley 21.808?',
        answer:
          'Porque la ley dispuso que, desde su publicación el 13 de marzo de 2026, no se conceden nuevos Bonos al Trabajo de la Mujer, Subsidios al Empleo Joven ni Subsidios Previsionales a Trabajadores Jóvenes. No es una evaluación de tu caso. Si cumples los requisitos, debes postular al Subsidio Unificado de Empleo en la Ventanilla Única Social.',
      },
      {
        question: '¿Cómo postulo al Subsidio Unificado de Empleo?',
        answer:
          'En línea y gratis, en la Ventanilla Única Social: la persona trabajadora entra con ClaveÚnica y la empresa con Clave Tributaria, con el consentimiento del trabajador y dentro de los 3 meses desde el inicio de la relación laboral. El SENCE fija los períodos de postulación, y el primer pago se hace a más tardar antes del término del mes subsiguiente al de postulación.',
      },
      {
        question: '¿Cuál es el tope de sueldo para recibir el subsidio?',
        answer:
          'La renta bruta mensual del trabajo debe ser de hasta $1.247.382 (2,25 veces el ingreso mínimo del subsidio, de $554.392 desde el 1 de enero de 2027). Si un mes la supera, ese mes no hay pago, pero cuenta en la duración del beneficio.',
      },
      {
        question: '¿Ya se publicó el decreto de la Ley 21.808?',
        answer:
          'Sí. El reglamento (Decreto 75 del Ministerio del Trabajo) se publicó el 30 de septiembre de 2026 y el decreto de parámetros del primer año (Decreto 273 exento de Hacienda) el 1 de octubre de 2026: 40% del Registro Social de Hogares, 20% para la empresa y 10% para la persona trabajadora. Además, el Decreto Exento N.º 406 de Hacienda (Diario Oficial del 31 de diciembre de 2026) reajustó en 4,8% el ingreso mínimo del subsidio a $554.392 desde el 1 de enero de 2027, solo para postulaciones desde esa fecha.',
      },
      {
        question: '¿Cuánto recibe la persona trabajadora?',
        answer:
          'El primer año, el 10% de su renta bruta, con un máximo de $55.439 al mes con el IMM del subsidio de $554.392. Sobre $692.990 el aporte baja gradualmente, pero nunca podrá ser inferior al 2,5% del ingreso mínimo del subsidio ($13.860). Cada pago mensual es provisional por el 90% y el resto se paga en la reliquidación de agosto del año siguiente.',
      },
      {
        question: '¿Qué pasa si ya recibía el BTM o el SEJ?',
        answer:
          'Los pagos se mantuvieron por el tiempo que correspondía o hasta seis meses desde la publicación de la ley, lo que ocurriera primero. Quienes cumplían las condiciones postulan en forma automática al Subsidio Unificado de Empleo al terminar ese período.',
      },
      {
        question: '¿Cuánto dura el aporte?',
        answer:
          'Hasta 12 meses para la persona trabajadora (15 si es persona con discapacidad). Para la empresa, 12 meses mientras siga la relación laboral, o 15 si es micro o pequeña empresa.',
      },
    ],
    sources: [
      {
        label: 'Diario Oficial — Ley 21.808 (13-03-2026)',
        url: 'https://www.diariooficial.interior.gob.cl/publicaciones/2026/03/13/44399/01/2782286.pdf',
      },
      {
        label: 'BCN / Ley Chile — Ley 21.808',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1222281',
      },
      {
        label: 'Diario Oficial — Decreto 406 exento de Hacienda (31-12-2026)',
        url: 'https://www.diariooficial.interior.gob.cl/publicaciones/2026/12/31/44637/01/2927933.pdf',
      },
      {
        label: 'SENCE — Bono al Trabajo de la Mujer',
        url: 'https://sence.gob.cl/personas/bono-al-trabajo-de-la-mujer',
      },
      {
        label: 'SENCE — Subsidio al Empleo Joven',
        url: 'https://sence.gob.cl/personas/subsidio-al-empleo-joven',
      },
    ],
    content: `<p class="article-lead">La <strong>Ley 21.808</strong> crea el <strong>Subsidio Unificado de Empleo (SUE)</strong>: un aporte mensual del Estado, administrado por el SENCE, para personas trabajadoras de cuatro grupos (jóvenes de 18 a 24 años, mujeres de 25 a 54 años, personas desde los 55 años y personas con discapacidad inscritas en el Registro Nacional de la Discapacidad) y para las empresas que las contratan. Rige desde el <strong>1 de octubre de 2026</strong>, reemplaza al Subsidio al Empleo Joven, al Bono al Trabajo de la Mujer y al Subsidio Previsional a los Trabajadores Jóvenes, y se postula en la <strong>Ventanilla Única Social</strong>. El primer año paga el <strong>10% de la remuneración bruta a la persona trabajadora (hasta $55.439 al mes con el IMM del subsidio de $554.392 vigente desde el 1 de enero de 2027)</strong> y el <strong>20% a la empresa</strong> (<a href="https://www.diariooficial.interior.gob.cl/publicaciones/2026/03/13/44399/01/2782286.pdf" target="_blank" rel="noopener">Ley 21.808</a>; <a href="https://www.diariooficial.interior.gob.cl/publicaciones/2026/10/01/44563/01/2881073.pdf" target="_blank" rel="noopener">Decreto 273 exento</a>; <a href="https://www.diariooficial.interior.gob.cl/publicaciones/2026/12/31/44637/01/2927933.pdf" target="_blank" rel="noopener">Decreto 406 exento</a>).</p>

<aside class="callout callout--warning">
<span class="callout__icon" aria-hidden="true">⚠️</span>
<div class="callout__body">
<strong>¿Postulaste al Bono al Trabajo de la Mujer o al Subsidio al Empleo Joven y te dijeron que no se acoge por la entrada en vigencia de la Ley 21.808?</strong>
<p>Esa respuesta no evalúa tu situación. La ley dispuso que, desde su publicación el 13 de marzo de 2026, ya no se conceden nuevos subsidios de ese tipo, y el SENCE dejó de recibir postulaciones a ellos. Si cumples los requisitos, lo que corresponde ahora es postular al Subsidio Unificado de Empleo. Te explicamos cómo más abajo.</p>
</div>
</aside>

<aside class="callout callout--info">
<span class="callout__icon" aria-hidden="true">ℹ️</span>
<div class="callout__body">
<strong>Actualizado: decretos publicados y reajuste 2027 vigente</strong>
<p>El reglamento de la ley (<a href="https://www.diariooficial.interior.gob.cl/publicaciones/2026/09/30/44562/01/2880088.pdf" target="_blank" rel="noopener">Decreto 75 del Ministerio del Trabajo</a>) se publicó en el Diario Oficial el 30 de septiembre de 2026, y el decreto que fija los parámetros del primer año (<a href="https://www.diariooficial.interior.gob.cl/publicaciones/2026/10/01/44563/01/2881073.pdf" target="_blank" rel="noopener">Decreto 273 exento de Hacienda</a>) el 1 de octubre de 2026. El <strong>Decreto Exento N.º 406 de Hacienda</strong> (Diario Oficial del 31 de diciembre de 2026) reajustó en 4,8% el ingreso mínimo del subsidio, de $529.000 a <strong>$554.392</strong>, desde el 1 de enero de 2027 y solo para postulaciones desde esa fecha. Los montos de esta guía ya usan el valor 2027; los beneficios otorgados con anterioridad mantienen sus condiciones.</p>
</div>
</aside>

<h2>¿De qué se trata la Ley 21.808?</h2>
<ul>
<li><strong>Qué es:</strong> un subsidio en dinero, de cargo fiscal, que se paga por separado a la persona trabajadora y a la empresa que la contrata. Lo administra y paga el SENCE.</li>
<li><strong>A quién va dirigido:</strong> a personas de cuatro grupos prioritarios que vienen de un período sin trabajo formal y, el primer año, pertenecen al 40% más vulnerable del Registro Social de Hogares (salvo personas con discapacidad).</li>
<li><strong>Cuánto paga:</strong> el primer año, el 10% de la remuneración bruta a la persona trabajadora y el 20% a la empresa, con tramos que se explican más abajo.</li>
<li><strong>Desde cuándo:</strong> desde el 1 de octubre de 2026, primer día del séptimo mes desde su publicación en el Diario Oficial (13 de marzo de 2026).</li>
<li><strong>Qué reemplaza:</strong> el Subsidio al Empleo Joven (SEJ), el Bono al Trabajo de la Mujer (BTM) y el Subsidio Previsional a los Trabajadores Jóvenes (SPTJ) (<a href="https://www.ventanillaunicasocial.gob.cl/ficha/640/subsidio-unificado-al-empleo-sue" target="_blank" rel="noopener">Ventanilla Única Social</a>).</li>
</ul>

<h2>¿Por qué no se acoge una postulación al BTM o al SEJ “por entrada en vigencia de la Ley 21.808”?</h2>
<p><strong>Qué significa.</strong> El artículo cuarto transitorio de la Ley 21.808 dice que, desde la publicación de la ley en el Diario Oficial, no proceden nuevas concesiones del Subsidio al Empleo (Ley 20.338, el que usaba el SEJ), del Subsidio al Empleo de la Mujer (Ley 20.595, el BTM) ni del Subsidio Previsional a los Trabajadores Jóvenes. Por eso el SENCE informa en sus páginas que ya no recibe nuevas postulaciones al <a href="https://sence.gob.cl/subsidio/bono-al-trabajo-de-la-mujer/" target="_blank" rel="noopener">Bono al Trabajo de la Mujer</a> ni al <a href="https://sence.gob.cl/subsidio/subsidio-al-empleo-joven/" target="_blank" rel="noopener">Subsidio al Empleo Joven</a>. Si postulaste a uno de esos beneficios, la respuesta negativa se debe al cambio de ley, no a tus ingresos ni a tu Registro Social de Hogares.</p>
<p><strong>Qué hacer ahora.</strong> Revisa si cumples los requisitos del Subsidio Unificado de Empleo (sección siguiente) y, si los cumples, postula en la <a href="https://www.ventanillaunicasocial.gob.cl/ficha/640/subsidio-unificado-al-empleo-sue" target="_blank" rel="noopener">Ventanilla Única Social</a>. Que te hayan rechazado el BTM o el SEJ no significa que te corresponda el SUE: los requisitos son otros.</p>
<p><strong>Si ya recibías el BTM o el SEJ.</strong> Las personas que ya eran beneficiarias mantuvieron sus pagos por el tiempo que correspondía según su normativa o hasta seis meses desde la publicación de la ley, lo que ocurriera primero. El pago anual del BTM correspondiente a 2025 se realizó en agosto de 2026 (<a href="https://www.chileatiende.gob.cl/fichas/12725-bono-al-trabajo-de-la-mujer" target="_blank" rel="noopener">ChileAtiende</a>). Además, quienes cumplían las condiciones al entrar en vigencia la ley postulan <strong>en forma automática</strong> al SUE al terminar ese período (artículo tercero transitorio). Si reclamaste una resolución del SEJ o del BTM, el SENCE tiene plazo hasta el 30 de noviembre de 2027 para resolverla (<a href="https://www.suseso.gob.cl/612/w3-article-776830.html" target="_blank" rel="noopener">SUSESO</a>).</p>

<h2>Quién puede recibir el Subsidio Unificado de Empleo</h2>
<p>La persona trabajadora debe cumplir <strong>todo</strong> lo siguiente (<a href="https://www.diariooficial.interior.gob.cl/publicaciones/2026/03/13/44399/01/2782286.pdf" target="_blank" rel="noopener">Ley 21.808, arts. 3, 6 y 7</a>):</p>
<ol>
<li><strong>Pertenecer a un grupo prioritario:</strong>
<ul>
<li>jóvenes de entre 18 y 24 años, 11 meses y 30 días;</li>
<li>mujeres de entre 25 y 54 años, 11 meses y 30 días;</li>
<li>personas desde los 55 años;</li>
<li>personas con discapacidad inscritas en el Registro Nacional de la Discapacidad, desde los 18 años.</li>
</ul></li>
<li><strong>Renta bruta del trabajo de hasta 2,25 ingresos mínimos del subsidio</strong>, es decir, <strong>$1.247.382</strong> al mes con el IMM vigente desde el 1 de enero de 2027.</li>
<li><strong>Desempleo previo:</strong> al menos 6 meses de desempleo continuos u 8 discontinuos <strong>en los 18 meses anteriores a la postulación</strong>. El SENCE lo revisa con los datos del Seguro de Cesantía (AFC) y, si no bastan, con cotizaciones o registros laborales.</li>
<li><strong>Registro Social de Hogares:</strong> durante el primer año, pertenecer al <strong>40% más vulnerable</strong> al momento de postular. Este requisito no se exige a personas con discapacidad (<a href="https://www.diariooficial.interior.gob.cl/publicaciones/2026/10/01/44563/01/2881073.pdf" target="_blank" rel="noopener">Decreto 273 exento</a>).</li>
</ol>
<p>El subsidio es solo para personas que trabajan en el <strong>sector privado</strong>: no pueden recibirlo quienes trabajan en el sector público ni las personas mayores de 65 años pensionadas por vejez (<a href="https://www.diariooficial.interior.gob.cl/publicaciones/2026/03/13/44399/01/2782286.pdf" target="_blank" rel="noopener">Ley 21.808</a>).</p>
<p>La empresa debe tributar en primera categoría, estar al día en cotizaciones y obligaciones laborales y no tener ciertas condenas en los últimos dos años. No puede postular por una persona con la que tuvo relación laboral en los 12 meses anteriores al nuevo contrato.</p>

<h2>Cuánto paga el primer año</h2>
<p>El cálculo usa el <strong>ingreso mínimo mensual del subsidio, de $554.392 desde el 1 de enero de 2027</strong> (<a href="https://www.diariooficial.interior.gob.cl/publicaciones/2026/12/31/44637/01/2927933.pdf" target="_blank" rel="noopener">Decreto Exento N.º 406 de Hacienda</a>), que es distinto del sueldo mínimo legal. En el primer año el porcentaje es 10% para la persona trabajadora y 20% para la empresa (<a href="https://www.diariooficial.interior.gob.cl/publicaciones/2026/10/01/44563/01/2881073.pdf" target="_blank" rel="noopener">Decreto 273 exento</a>). El reajuste rige para postulaciones desde el 1 de enero de 2027 y no altera los beneficios ya otorgados.</p>
<table>
<thead>
<tr><th>Renta bruta mensual</th><th>Aporte a la persona trabajadora</th><th>Aporte a la empresa</th></tr>
</thead>
<tbody>
<tr><td>Hasta $692.990 (1,25 ingresos mínimos del subsidio)</td><td>10% de la renta, con un máximo de $55.439</td><td>20% de la renta</td></tr>
<tr><td>Sobre $692.990 y hasta $1.247.382 (2,25 ingresos mínimos)</td><td>$55.439 menos el 10% de lo que la renta supere $692.990</td><td>$138.598 menos el 25% de lo que la renta supere $692.990</td></tr>
<tr><td>Sobre $1.247.382</td><td>Sin aporte ese mes</td><td>Sin aporte ese mes</td></tr>
</tbody>
</table>
<p>El aporte a la persona trabajadora <strong>nunca podrá ser inferior al 2,5% del ingreso mínimo del subsidio, es decir, $13.860</strong>, cualquiera sea su renta, también si es baja. Entre $554.392 y $692.990 el aporte se mantiene en el máximo de $55.439.</p>
<p><strong>Ejemplos</strong>, calculados con los tramos de la <a href="https://www.diariooficial.interior.gob.cl/publicaciones/2026/03/13/44399/01/2782286.pdf" target="_blank" rel="noopener">Ley 21.808</a> y los parámetros del <a href="https://www.diariooficial.interior.gob.cl/publicaciones/2026/10/01/44563/01/2881073.pdf" target="_blank" rel="noopener">Decreto 273 exento</a>, con el IMM actualizado por el Decreto 406:</p>
<ul>
<li>Renta bruta $500.000 → trabajador $50.000 / empresa $100.000 al mes.</li>
<li>Renta bruta $600.000 → trabajador $55.439 / empresa $120.000.</li>
<li>Renta bruta $900.000 → trabajador $34.738 / empresa $86.846.</li>
<li>Renta bruta $1.150.000 → trabajador $13.860 (rige el mínimo) / empresa $24.346. El aporte a la empresa no tiene un mínimo: baja hasta llegar a $0 en $1.247.382.</li>
<li>Renta bruta $1.300.000 → sin aporte ese mes, porque supera $1.247.382.</li>
</ul>
<aside class="callout callout--info">
<span class="callout__icon" aria-hidden="true">ℹ️</span>
<div class="callout__body">
<strong>Valores históricos de 2026</strong>
<p>Entre el 1 de octubre y el 31 de diciembre de 2026 el IMM del subsidio fue $529.000 (1,25 IMM $661.250; 2,25 IMM $1.190.250; piso $13.225). Esos valores se mantienen para los beneficios otorgados o postulados antes del 1 de enero de 2027, conforme al artículo 8 de la Ley 21.808 y al Decreto 406.</p>
</div>
</aside>
<p><strong>Cómo se paga a la persona trabajadora.</strong> Si es dependiente, recibe pagos mensuales por transferencia que son <strong>provisionales y equivalen al 90%</strong> del monto. El 10% restante se paga en la <strong>reliquidación de agosto del año siguiente</strong>, que también puede generar reintegros si se pagó de más (<a href="https://www.diariooficial.interior.gob.cl/publicaciones/2026/09/30/44562/01/2880088.pdf" target="_blank" rel="noopener">Reglamento, Decreto 75</a>). Por ejemplo, con un aporte de $55.439, el pago mensual provisional es de $49.895 ($55.439 × 90%, redondeado). Las personas <strong>independientes reciben un pago anual único en agosto, después de terminar el subsidio</strong> (<a href="https://www.diariooficial.interior.gob.cl/publicaciones/2026/03/13/44399/01/2782286.pdf" target="_blank" rel="noopener">Ley 21.808, art. 20</a>). Si una persona dependiente empieza a tener rentas de honorarios, se suspende su pago mensual y el resto del subsidio se le paga en forma anual.</p>
<p>El subsidio <strong>no es renta para efectos tributarios ni remuneración</strong>, es inembargable y no puede estar sujeto a descuento alguno (<a href="https://www.diariooficial.interior.gob.cl/publicaciones/2026/03/13/44399/01/2782286.pdf" target="_blank" rel="noopener">Ley 21.808, art. 22</a>). Por eso no se suma al sueldo bruto ni al líquido.</p>
<p>Si en un mes la renta supera $1.247.382, ese mes no hay pago, pero cuenta para la duración total del beneficio.</p>
<p>Puedes estimar tu caso en la <a href="/calculadoras/calculadora-subsidio-unificado-empleo">calculadora del Subsidio Unificado de Empleo</a>.</p>

<h2>Cómo postular, paso a paso</h2>
<ol>
<li>Entra a la <a href="https://www.ventanillaunicasocial.gob.cl/ficha/640/subsidio-unificado-al-empleo-sue" target="_blank" rel="noopener">ficha del SUE en la Ventanilla Única Social</a> y presiona <strong>Postular</strong>. Es gratis y en línea.</li>
<li><strong>Si eres persona trabajadora</strong>, inicia sesión con tu ClaveÚnica e informa tus datos personales, tu cuenta bancaria y si eres trabajador dependiente o independiente.</li>
<li><strong>Si eres empresa</strong>, entra con la Clave Tributaria del representante legal o mandatario y completa la nómina de trabajadores. Necesitas el consentimiento expreso de cada trabajador para usar sus datos, y debes postular <strong>dentro de los 3 meses desde el inicio de la relación laboral</strong> (<a href="https://www.diariooficial.interior.gob.cl/publicaciones/2026/09/30/44562/01/2880088.pdf" target="_blank" rel="noopener">Reglamento, art. 21</a>). Si la empresa postula y se aprueba, se entiende que también postuló la persona trabajadora: no necesita hacerlo de nuevo.</li>
<li><strong>Plazos:</strong> el SENCE fija los períodos de postulación, más de uno al año, y los publica en su <a href="https://www.subsidioalempleo.cl/SUE/index.html" target="_blank" rel="noopener">portal del SUE</a> con al menos 30 días de anticipación. El subsidio se cuenta desde el mes de la solicitud, y el primer pago se hace <strong>a más tardar, antes del término del mes subsiguiente al de postulación</strong> (<a href="https://www.diariooficial.interior.gob.cl/publicaciones/2026/09/30/44562/01/2880088.pdf" target="_blank" rel="noopener">Reglamento, art. 30</a>). Por ejemplo, si postulas en noviembre, el primer pago llega antes de que termine enero.</li>
<li><strong>Seguimiento:</strong> revisa el estado en la Ventanilla Única Social, en “Seguimiento de trámites” → “Postulaciones/Solicitudes”. El SENCE avisa por correo qué requisitos cumpliste y cuáles no.</li>
</ol>

<h2>Cuánto dura y reglas para las empresas</h2>
<ul>
<li><strong>Persona trabajadora:</strong> hasta 12 meses continuos; 15 meses si es persona con discapacidad.</li>
<li><strong>Empresa:</strong> 12 meses mientras siga la relación laboral; 15 meses si es micro o pequeña empresa.</li>
<li><strong>Tope:</strong> 200 personas beneficiarias por empresa. Si postula por más, la prioridad es primero para las personas con discapacidad y luego para las de mayor remuneración. El tope no aplica a quien postula por su cuenta (<a href="https://www.diariooficial.interior.gob.cl/publicaciones/2026/03/13/44399/01/2782286.pdf" target="_blank" rel="noopener">Ley 21.808, art. 12</a>).</li>
<li><strong>Pago por tramos a la empresa:</strong> en empresas de 1 a 199 trabajadores se paga el 50% el primer mes, el 75% el segundo y el 100% el tercero. En el cuarto mes se paga el 100% más el saldo de los meses 1 y 2, si la relación laboral sigue. Desde el quinto mes se paga el 100%. En empresas de 200 o más trabajadores, los meses 1 a 4 se pagan juntos en el cuarto mes (<a href="https://www.diariooficial.interior.gob.cl/publicaciones/2026/03/13/44399/01/2782286.pdf" target="_blank" rel="noopener">Ley 21.808, art. 13</a>; <a href="https://www.diariooficial.interior.gob.cl/publicaciones/2026/09/30/44562/01/2880088.pdf" target="_blank" rel="noopener">Reglamento, arts. 40 y 41</a>).</li>
<li><strong>Cotizaciones al día:</strong> si la empresa se atrasa en cualquier cotización, el subsidio de la empresa se suspende hasta que se ponga al día. Si acumula 2 meses de cotizaciones impagas, continuos o no, termina su subsidio por esos trabajadores. La persona trabajadora no pierde el suyo: lo cobra cuando se regularizan las cotizaciones (<a href="https://www.diariooficial.interior.gob.cl/publicaciones/2026/03/13/44399/01/2782286.pdf" target="_blank" rel="noopener">Ley 21.808, art. 15</a>; <a href="https://www.diariooficial.interior.gob.cl/publicaciones/2026/09/30/44562/01/2880088.pdf" target="_blank" rel="noopener">Reglamento, art. 53</a>).</li>
<li><strong>Un solo subsidio a la contratación:</strong> para la empresa, el SUE es incompatible con otros subsidios a la contratación financiados por la Ley de Presupuestos, y debe elegir uno (<a href="https://www.diariooficial.interior.gob.cl/publicaciones/2026/03/13/44399/01/2782286.pdf" target="_blank" rel="noopener">Ley 21.808, art. 16</a>; <a href="https://www.diariooficial.interior.gob.cl/publicaciones/2026/09/30/44562/01/2880088.pdf" target="_blank" rel="noopener">Reglamento, art. 47</a>).</li>
</ul>

<h2>Qué cambia en enero de 2027</h2>
<p>El ingreso mínimo del subsidio se reajustó en <strong>4,8%</strong> desde el 1 de enero de 2027: pasó de $529.000 a <strong>$554.392</strong> por el <a href="https://www.diariooficial.interior.gob.cl/publicaciones/2026/12/31/44637/01/2927933.pdf" target="_blank" rel="noopener">Decreto Exento N.º 406 de Hacienda (Diario Oficial del 31 de diciembre de 2026)</a>, en aplicación del <a href="https://www.diariooficial.interior.gob.cl/publicaciones/2026/03/13/44399/01/2782286.pdf" target="_blank" rel="noopener">art. 8 de la Ley 21.808</a>. Con él suben los tramos y montos: 1,25 IMM = $692.990; 2,25 IMM = $1.247.382; tope del Tramo A = $554.392; piso del trabajador = $13.860. El decreto rige <strong>solo para postulaciones desde el 1 de enero de 2027</strong> y no modifica las condiciones de beneficios otorgados con anterioridad. Los porcentajes de aporte (10% trabajador / 20% empresa en el primer año) no cambian. Este valor es distinto del <a href="/blog/sueldo-minimo-2026-calcular-liquido">sueldo mínimo legal de $553.553</a>, que tiene su propio reajuste en enero.</p>

<p>El subsidio parte cuando consigues un empleo en el sector privado después de un período sin trabajo. Si estás en esa búsqueda, en CVListo hay <a href="${cvlistoInline('ejemplos-cv', 'default')}" target="_blank" rel="noopener noreferrer">ejemplos de CV por cargo</a> con lo que suelen pedir los avisos chilenos.</p>
<h2>Fuentes consultadas</h2>
<p>Contenido actualizado el 1 de enero de 2027 (verificado originalmente el 20 de octubre de 2026) con:</p>
<ul>
<li><a href="https://www.diariooficial.interior.gob.cl/publicaciones/2026/03/13/44399/01/2782286.pdf" target="_blank" rel="noopener">Ley 21.808, Diario Oficial del 13-03-2026</a> y <a href="https://www.bcn.cl/leychile/navegar?idNorma=1222281" target="_blank" rel="noopener">Ley Chile (BCN)</a>.</li>
<li><a href="https://www.diariooficial.interior.gob.cl/publicaciones/2026/09/30/44562/01/2880088.pdf" target="_blank" rel="noopener">Decreto 75 del Ministerio del Trabajo, reglamento de la ley, Diario Oficial del 30-09-2026</a>.</li>
<li><a href="https://www.diariooficial.interior.gob.cl/publicaciones/2026/10/01/44563/01/2881073.pdf" target="_blank" rel="noopener">Decreto 273 exento del Ministerio de Hacienda, parámetros del primer año, Diario Oficial del 01-10-2026</a>.</li>
<li>Ventanilla Única Social: <a href="https://www.ventanillaunicasocial.gob.cl/ficha/640/subsidio-unificado-al-empleo-sue" target="_blank" rel="noopener">ficha del SUE</a> (cómo postular).</li>
<li>SENCE: <a href="https://www.subsidioalempleo.cl/SUE/index.html" target="_blank" rel="noopener">portal del SUE</a>, <a href="https://sence.gob.cl/subsidio/bono-al-trabajo-de-la-mujer/" target="_blank" rel="noopener">Bono al Trabajo de la Mujer</a> y <a href="https://sence.gob.cl/subsidio/subsidio-al-empleo-joven/" target="_blank" rel="noopener">Subsidio al Empleo Joven</a>.</li>
<li><a href="https://www.suseso.gob.cl/612/w3-article-776830.html" target="_blank" rel="noopener">SUSESO, dictamen O-01-S-01364-2026</a>.</li>
<li><a href="https://www.chileatiende.gob.cl/fichas/12725-bono-al-trabajo-de-la-mujer" target="_blank" rel="noopener">ChileAtiende, pago anual del BTM</a>.</li>
</ul>

<aside class="callout callout--info">
<span class="callout__icon" aria-hidden="true">ℹ️</span>
<div class="callout__body">
<strong>Alcance</strong>
<p>Información general. La concesión, los montos y los pagos los resuelve el SENCE según tu caso. Ante cualquier diferencia, prevalecen la Ley 21.808, su reglamento, el decreto vigente y la resolución del SENCE.</p>
</div>
</aside>`,
  },
  {
    slug: 'bono-bodas-de-oro-octubre-2026-monto-requisitos',
    title: 'Bono Bodas de Oro: $482.295 (oct 2026 a sep 2027)',
    description:
      'Desde el 1 de octubre de 2026 el Bono Bodas de Oro sube a $482.295 ($241.147 por cónyuge vivo) por el reajuste del IPC. Requisitos, plazo de un año desde el 50º aniversario y cómo solicitarlo.',
    date: '2026-09-26',
    updatedAt: '2026-12-30',
    category: 'familia',
    readingTime: 5,
    relatedGuia: 'familia-pension-alimenticia-chile',
    embedCalculatorId: 'bono-bodas-oro',
    seoTitle: 'Bono Bodas de Oro 2026: $482.295 desde el 1 de octubre',
    seoDescription:
      'El Bono Bodas de Oro se reajusta cada octubre con el IPC: desde el 01-10-2026 paga $482.295 por matrimonio ($241.147 por cónyuge). Requisitos y cómo pedirlo.',
    keywords: [
      'bono bodas de oro 2026',
      'bodas de oro monto octubre 2026',
      'bono 50 años de matrimonio',
      'requisitos bono bodas de oro',
      'bono bodas de oro chileatiende',
      'cuánto paga el bono bodas de oro',
    ],
    relatedCalculators: ['calculadora-bono-bodas-oro'],
    faq: [
      {
        question: '¿Cuánto paga el Bono Bodas de Oro desde octubre de 2026?',
        answer:
          '$482.295 por matrimonio, repartidos en partes iguales: $241.147 por cada cónyuge vivo. Se paga una sola vez y se reajusta cada octubre por el 100% del IPC; hasta septiembre de 2026 el monto era de $463.166 ($231.583 por cónyuge).',
      },
      {
        question: '¿Cuáles son los requisitos?',
        answer:
          'Cumplir 50 años de matrimonio y solicitarlo dentro del año siguiente (con el cónyuge). No estar separados ni divorciados, estar en el 80% más vulnerable del RSH, convivir (o residir en un hogar de larga estadía) y acreditar residencia en Chile por 4 de los últimos 5 años.',
      },
      {
        question: '¿Qué pasa si uno de los cónyuges falleció?',
        answer:
          'Si el matrimonio llegó a los 50 años y la solicitud se presenta dentro del plazo, el viudo o viuda puede recibir su parte. La ficha contempla el caso de viudez dentro del año desde el aniversario.',
      },
      {
        question: '¿Cómo se solicita?',
        answer:
          'Por videoatención de ChileAtiende o presencialmente en una sucursal. En videoatención se muestra la cédula por ambos lados y se dan los datos bancarios; en sucursal basta la cédula, y si va un apoderado debe llevar un poder notarial. ChileAtiende recomienda llamar al 101 antes de ir.',
      },
      {
        question: '¿Y si el matrimonio fue en el extranjero?',
        answer:
          'Debe estar inscrito en el Registro de la Primera Sección de Santiago, con los antecedentes legalizados ante el Ministerio de Relaciones Exteriores.',
      },
    ],
    sources: [
      {
        label: 'ChileAtiende — Bono Bodas de Oro',
        url: 'https://www.chileatiende.gob.cl/fichas/5369-bono-bodas-de-oro',
      },
    ],
    content: `<p class="article-lead">Desde el <strong>1 de octubre de 2026</strong> el <strong>Bono Bodas de Oro</strong> sube a <strong>$482.295 por matrimonio</strong> —$241.147 por cada cónyuge vivo— por el reajuste anual que aplica el beneficio. El bono premia los 50 años de matrimonio con un pago único, pero tiene una regla estricta: hay un <strong>plazo de un año desde el 50º aniversario</strong> para pedirlo.</p>

<aside class="callout callout--tip"><span class="callout__icon" aria-hidden="true">💡</span><div class="callout__body"><strong>Reajuste de octubre</strong><p>El monto se actualiza cada octubre por el 100% del IPC. Hasta el 30 de septiembre de 2026 el bono era de $463.166 ($231.583 por cónyuge); desde el 1 de octubre es de $482.295 ($241.147 por cónyuge vivo).</p></div></aside>

<h2>Un pago único, en partes iguales</h2>
<p>El Bono Bodas de Oro es un aporte de ChileAtiende que se paga <strong>una sola vez</strong> y <strong>en partes iguales</strong> entre los cónyuges vivos: no es un monto compartido que se divide a decisión, sino dos mitades fijas de $241.147 cada una. Y se solicita <strong>junto al cónyuge</strong>: el trámite es del matrimonio, no de una sola persona.</p>
<p>El reajuste es automático y anual: cada <strong>octubre</strong> el monto se actualiza por el <strong>100% del IPC</strong>. En la práctica eso produjo el salto registrado este año: de $463.166 por matrimonio —$231.583 por cónyuge— vigente entre octubre de 2025 y septiembre de 2026, a $482.295 —$241.147 por cónyuge— desde el 1 de octubre de 2026. Como el pago usa el monto vigente al momento de otorgarse, el valor que recibe un matrimonio depende de cuándo se concrete el beneficio dentro de su año de ventana.</p>
<p>La regla que sí es innegociable es el plazo: hay <strong>un año desde el 50º aniversario</strong> para presentar la solicitud. Quien se pasa de ese plazo pierde el derecho, aunque cumpla todos los demás requisitos. Es la única variable del beneficio que no admite corrección posterior —el RSH se puede actualizar, los documentos se pueden reordenar, pero el año de ventana no se reabre.</p>

<h2>El monto: cómo quedó con el reajuste</h2>
<table>
<thead><tr><th>Período de vigencia</th><th>Por matrimonio</th><th>Por cónyuge vivo</th></tr></thead>
<tbody>
<tr><td>Octubre 2025 – septiembre 2026</td><td>$463.166</td><td>$231.583</td></tr>
<tr><td>Desde el 1 de octubre de 2026</td><td>$482.295</td><td>$241.147</td></tr>
</tbody>
</table>
<p>El reajuste de cada octubre por el 100% del IPC hace que el bono tenga dos valores conviviendo en el mismo año calendario: entre el 1 de octubre de 2025 y el 30 de septiembre de 2026 el valor fue $463.166, y a partir del 1 de octubre de 2026 es $482.295. La diferencia es de $19.129 por matrimonio —$9.564 por cónyuge—. ChileAtiende informa el valor vigente desde cada fecha; si tu solicitud quedó entre ambos periodos, confirma con el IPS (101) qué monto te corresponde.</p>
<p>Como el reajuste es anual y sigue al IPC, el monto de cada octubre siguiente vuelve a moverse: quien esté dentro de su ventana al cierre de este año puede esperar que el valor de octubre de 2027 se reajuste de nuevo por el mismo mecanismo, aunque el monto concreto dependerá del IPC acumulado.</p>
<p>La división en partes iguales tiene una consecuencia en los casos de viudez: como el bono son dos mitades individuales —$241.147 por cada cónyuge vivo—, el pago se calcula por cónyuge y la solicitud es conjunta. Si tu cónyuge fallece después de cumplir los 50 años de matrimonio y dentro del año de plazo, ChileAtiende indica que puedes optar a su parte del bono, además de la tuya.</p>

<h2>Los requisitos, uno por uno</h2>
<ul>
<li><strong>50 años de matrimonio</strong> y solicitud dentro del año siguiente al aniversario.</li>
<li><strong>No estar separados ni divorciados.</strong></li>
<li><strong>Pertencer al 80% más vulnerable</strong> del Registro Social de Hogares.</li>
<li><strong>Convivir</strong> —o residir en un hogar de larga estadía—.</li>
<li><strong>Residencia en Chile</strong> durante 4 de los últimos 5 años.</li>
</ul>
<p>Cada requisito tiene su propia lógica. La condición civil es la obvia: el bono premia el matrimonio vigente, así que la separación o el divorcio lo excluyen. La condición socioeconómica se mide con el Registro Social de Hogares: el hogar debe estar dentro del <strong>80% más vulnerable</strong>, un umbral amplio pero que exige tener el registro actualizado — si el hogar nunca ingresó al RSH o sus datos están desactualizados, la evaluación puede salir distinta de la realidad.</p>
<p>El requisito de convivencia tiene una excepción explícita: residir en un <strong>hogar de larga estadía</strong> también habilita, de modo que un cónyuge institucionalizado no excluye el beneficio del matrimonio. Y la residencia en Chile se mide sobre una ventana móvil: <strong>4 de los últimos 5 años</strong>, no cinco años corridos ni presencia permanente.</p>
<p>En cuanto a la <strong>viudez</strong>, la ficha de ChileAtiende contempla dos casos para que el beneficio no se pierda por el fallecimiento de un cónyuge dentro del período habilitante; en ambos, el sobreviviente conserva la posibilidad de acceder según las condiciones de la solicitud dentro del plazo de un año desde el aniversario. Es el escenario donde más conviene confirmar los detalles por el 101 antes de iniciar el trámite.</p>

<h2>Si te casaste en el extranjero</h2>
<p>Los matrimonios celebrados fuera de Chile no son automáticamente legibles por el registro local: el bono exige que el matrimonio esté <strong>inscrito en el Registro de la Primera Sección de Santiago</strong>, y los antecedentes deben llegar <strong>legalizados ante el Ministerio de Relaciones Exteriores</strong>. Si tu matrimonio fue en el extranjero y aún no lo inscribes, ese trámite previo es lo primero que hay que resolver —la inscripción es condición, no formalidad posterior— y conviene hacerlo con tiempo, porque consume parte del año de ventana.</p>

<h2>Cómo solicitarlo: los dos canales</h2>
<p>Hay dos vías, ambas por ChileAtiende:</p>
<ol class="steps">
<li><strong>Videoatención de ChileAtiende:</strong> la solicitud se hace a distancia; debes mostrar la cédula de identidad por ambos lados y entregar los datos bancarios para el pago.</li>
<li><strong>Sucursal ChileAtiende:</strong> presencial, con la cédula de identidad. Si asiste un apoderado, debe llevar un <strong>poder notarial</strong>.</li>
</ol>
<p>La diferencia práctica entre los dos canales está en los documentos: la videoatención exige la cédula por ambos lados más los datos bancarios (porque el pago se coordina en la misma atención), mientras que en la sucursal basta la cédula y solo se pide el poder notarial cuando no asiste el titular. En ambos casos la solicitud es del matrimonio, así que conviene coordinar la presencia o la representación antes de iniciarla.</p>
<p>La recomendación oficial antes de moverte es <strong>llamar al 101</strong> —el teléfono de ChileAtiende— para confirmar los requisitos vigentes y la disponibilidad del canal que vas a usar. Como el plazo corre desde el aniversario y no desde la solicitud, cada semana cuenta: un matrimonio que cumplió 50 años en noviembre de 2025, por ejemplo, ya está dentro de su año de ventana y el reloj lleva meses corriendo.</p>
<p>El orden recomendable es el inverso al intuitivo: antes de agendar la atención, verificar primero la fecha del aniversario y el estado del RSH —los dos requisitos que no se resuelven en el mostrador— y dejar la elección de canal para el final. La videoatención es la vía más cómoda si se tienen los datos bancarios a mano; la sucursal es la opción cuando interviene un apoderado o falta acceso digital. En ambos casos, la solicitud la hace el matrimonio y el pago se divide en las dos mitades iguales.</p>

<h2>Qué revisar si estás en la ventana</h2>
<ol class="steps">
<li><strong>Confirma la fecha del 50º aniversario</strong> y calcula si estás dentro del año de plazo.</li>
<li><strong>Revisa tu RSH:</strong> el hogar debe figurar dentro del 80% más vulnerable; si está desactualizado, actualízalo antes de pedir.</li>
<li><strong>Verifica la residencia:</strong> 4 de los últimos 5 años en Chile.</li>
<li><strong>Ordena los documentos:</strong> cédula para ambos canales; poder notarial si va un apoderado; datos bancarios en videoatención.</li>
<li><strong>Si el matrimonio fue fuera de Chile,</strong> inscríbelo primero en el Registro de la Primera Sección de Santiago.</li>
<li><strong>Llama al 101</strong> para confirmar los requisitos antes de la atención, especialmente en casos de viudez.</li>
<li><strong>Estima el monto</strong> con la <a href="/calculadoras/calculadora-bono-bodas-oro">calculadora de Bodas de Oro</a> según tu situación (ambos vivos o viudez).</li>
</ol>
<p>Con el reajuste de octubre, el bono queda en su valor más alto hasta la fecha: $482.295 por matrimonio. Como el pago es único y el plazo es de un año desde el aniversario, la operación real es simple pero no admite demora: cumplidos los 50 años, la solicitud debe entrar dentro de los doce meses siguientes.</p>
<p>El beneficio es de los menos conocidos del catálogo de ChileAtiende y al mismo tiempo de los más perecibles: no hay una segunda oportunidad si se pasa el año, y el monto completo —casi medio millón de pesos repartido entre los cónyuges— se pierde por una fecha, no por falta de requisitos. Vale la pena revisar la fecha exacta del 50º aniversario y tomar el trámite con margen, sobre todo si hay que resolver antes la inscripción de un matrimonio celebrado fuera de Chile o la documentación de un caso de viudez.</p>
<p>Para profundizar en los derechos y beneficios de las familias, revisa la <a href="/guias/familia-pension-alimenticia-chile">guía de pensión alimenticia y derechos familiares</a> y la <a href="/calculadoras/calculadora-bono-bodas-oro">calculadora del Bono Bodas de Oro</a>.</p>

<h2>Fuentes consultadas</h2>
<p>Contenido verificado el 26 de septiembre de 2026 con la <a href="https://www.chileatiende.gob.cl/fichas/5369-bono-bodas-de-oro" target="_blank" rel="noopener">ficha del Bono Bodas de Oro de ChileAtiende</a>.</p>`,
  },
  {
    slug: 'sueldo-part-time-30-horas-2026-minimo-proporcional',
    title: 'Sueldo part-time de 30 horas en 2026: el mínimo proporcional y sus reglas',
    description:
      'Con 30 horas semanales o menos se puede pagar el ingreso mínimo proporcional: IMM × horas pactadas / 42. Entre 30 y 42 horas corresponde el IMM íntegro. Ejemplos con el IMM de $553.553.',
    date: '2026-09-26',
    updatedAt: '2026-12-30',
    category: 'laboral',
    readingTime: 5,
    relatedGuia: 'sueldo-liquido-chile',
    embedCalculatorId: 'sueldo-part-time',
    seoTitle: 'Sueldo part-time 30 horas 2026: mínimo proporcional $395.395',
    seoDescription:
      'El sueldo mínimo de un contrato part-time de 30 horas es $395.395 en 2026 (IMM × 30/42). Qué pasa entre 30 y 42 horas, fórmula del valor hora y ejemplos.',
    keywords: [
      'sueldo part time 30 horas',
      'sueldo mínimo proporcional',
      'cuánto gano trabajando 30 horas',
      'jornada parcial sueldo mínimo',
      'imm proporcional 2026',
      'sueldo part time chile',
    ],
    relatedCalculators: [
      'calculadora-sueldo-part-time',
      'calculadora-horas-extra',
      'calculadora-sueldo-liquido',
    ],
    faq: [
      {
        question: '¿Cuánto es el sueldo mínimo por 30 horas semanales?',
        answer:
          '$395.395 mensuales en 2026: el ingreso mínimo de $553.553 multiplicado por 30 horas y dividido por 42, la jornada legal completa vigente. La fórmula es IMM × horas pactadas / 42.',
      },
      {
        question: '¿Qué pasa si trabajo entre 30 y 42 horas?',
        answer:
          'Corresponde el ingreso mínimo íntegro, sin proporcionalidad: la jornada parcial —la que permite pagar en proporción— es de 30 horas semanales o menos. Con 36 horas, por ejemplo, el mínimo es $553.553.',
      },
      {
        question: '¿Cuánto vale la hora en un trabajo de 30 horas?',
        answer:
          'Al mínimo proporcional de $395.395 le corresponde un valor hora de $3.075, con la fórmula sueldo ÷ 30 × 28 ÷ (4 × horas semanales). Sirve de referencia para revisar lo pactado en el contrato.',
      },
      {
        question: '¿Puedo hacer horas extra en un contrato part-time?',
        answer:
          'La norma de la Dirección del Trabajo permite un máximo de 2 horas extraordinarias por día. Las horas extra se calculan con la fórmula de la hora ordinaria más el recargo correspondiente.',
      },
    ],
    sources: [
      {
        label: 'Dirección del Trabajo — Jornada parcial y remuneración',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-60136.html',
      },
      {
        label: 'Dirección del Trabajo — Horas extraordinarias',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-60157.html',
      },
    ],
    content: `<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">📅</span><div class="callout__body"><strong>Referencia 2026:</strong><p>Este artículo detalla el mínimo proporcional de mayo–diciembre 2026 ($395.395 bruto por 30 h). Simula el valor actualizado con la <a href="/calculadoras/calculadora-sueldo-part-time">calculadora part time 2027</a>.</p></div></aside>
<p class="article-lead">Un contrato de <strong>30 horas semanales</strong> tiene en 2026 un suelo mínimo de <strong>$395.395</strong>. La regla de la Dirección del Trabajo es precisa: la jornada parcial es de <strong>30 horas o menos</strong>, y solo ella permite pagar el ingreso mínimo <strong>de forma proporcional</strong> —el sueldo no puede bajar de <strong>IMM × horas pactadas / 42</strong>. Por encima de 30 horas y hasta las 42 de la jornada completa, corresponde el mínimo íntegro.</p>

<aside class="callout callout--tip"><span class="callout__icon" aria-hidden="true">💡</span><div class="callout__body"><strong>La regla en una línea</strong><p>30 horas o menos → IMM proporcional: $553.553 × horas ÷ 42. Más de 30 y menos de 42 horas → IMM íntegro ($553.553), sin proporcionalidad.</p></div></aside>

<h2>La jornada parcial y su piso de proporcionalidad</h2>
<p>La jornada parcial es la de <strong>30 horas semanales o menos</strong>. Para ella, la ley permite que el ingreso mínimo se pague en proporción a las horas pactadas, usando como divisor la jornada ordinaria completa vigente: <strong>42 horas desde el 26 de abril de 2026</strong>. La fórmula del piso mensual es directa:</p>
<div class="numeric-example"><div class="numeric-example__title">Mínimo proporcional</div><ul><li>Sueldo mínimo part-time = IMM × horas pactadas ÷ 42</li><li>Con IMM $553.553 y 30 horas: $553.553 × 30 ÷ 42 = $395.395</li></ul><span class="total">$395.395 es el mínimo legal para 30 horas semanales en 2026</span></div>
<p>El punto clave es el denominador: se divide por <strong>42</strong>, que es la jornada ordinaria máxima vigente, no por las horas del propio contrato. Eso significa que el mínimo proporcional se calcula siempre contra la jornada completa, y lo que queda es un piso —el empleador puede pactar más, nunca menos.</p>
<p>El ingreso mínimo usado es el de la <strong>Ley 21.830: $553.553 desde el 1 de mayo de 2026</strong>. Como ese valor se reajusta, la fórmula sigue siendo la misma cuando cambie el IMM: solo se actualiza el multiplicando.</p>

<h2>La zona intermedia: entre 30 y 42 horas no hay proporcionalidad</h2>
<p>La regla que más se confunde es la del tramo intermedio. Una jornada de <strong>más de 30 y menos de 42 horas</strong> no es "parcial" a los efectos del piso proporcional: corresponde el <strong>ingreso mínimo íntegro</strong>, sin rebaja. Trabajar 36 o 38 horas no habilita a pagar 36/42 o 38/42 del mínimo —el piso legal es el IMM completo de $553.553.</p>
<p>La lógica es de protección: la proporcionalidad existe para jornadas claramente reducidas (hasta 30 horas). Entre ese punto y la jornada completa, el beneficio de la rebaja proporcional desaparece y el piso vuelve a ser el sueldo mínimo entero. Para el cálculo práctico es la diferencia entre dos mundos: a 30 horas el piso es $395.395, a 36 horas el piso ya es $553.553 —casi $158.000 más por seis horas de contrato, en términos de mínimo legal.</p>
<p>Ese salto tiene una consecuencia poco intuitiva que vale la pena notar: cerca del borde, <strong>una sola hora de contrato cambia mucho el piso mensual</strong>. A 31 horas el piso sigue siendo el IMM completo ($553.553), mientras que a 30 horas baja a $395.395 —una hora menos de contrato puede mover el piso mensual en cerca de $158.000. Por eso la línea de las 30 horas es la que define todo el ejercicio: no es un punto cualquiera del rango, sino el corte donde la proporcionalidad entra y sale.</p>

<h2>El valor hora de referencia</h2>
<p>Para comparar lo pactado con lo mínimo sirve el <strong>valor hora</strong>. La fórmula de la hora ordinaria es <strong>sueldo ÷ 30 × 28 ÷ (4 × horas semanales)</strong>. Sobre el mínimo de 30 horas ($395.395), el resultado es <strong>$3.075 por hora</strong>: es la referencia para revisar si lo que ofrece un contrato part-time está por encima del piso legal.</p>
<p>La fórmula convierte el sueldo mensual a un valor diario (÷30), lo lleva a semanas de referencia (×28, es decir los días trabajados de cuatro semanas) y lo reparte entre las horas de ese período (÷ por 4 veces las horas semanales). Es la misma mecánica que se usa para la hora ordinaria en general; en el part-time sirve para expresar el piso en una unidad comparable con ofertas que se pactan por hora.</p>
<div class="numeric-example"><div class="numeric-example__title">Ejemplos con el IMM $553.553</div><ul><li>30 horas al mínimo → $395.395 mensuales; valor hora $3.075.</li><li><a href="/blog/part-time-20-horas-sueldo-liquido">20 horas al mínimo proporcional</a> → $263.597 ($553.553 × 20 ÷ 42).</li><li>36 horas → $553.553: corresponde el IMM íntegro, no hay proporcionalidad.</li><li>20 horas pactadas en $250.000 → faltan $13.597 para llegar al mínimo de $263.597.</li></ul><span class="total">El mínimo proporcional es piso: un sueldo pactado por debajo es insuficiente</span></div>
<p>El último ejemplo muestra para qué sirve la cuenta: un contrato de 20 horas que ofrece $250.000 parece razonable en términos absolutos, pero queda <strong>$13.597 bajo el mínimo proporcional</strong> de $263.597. Sin la fórmula es difícil notar la diferencia; con ella, el incumplimiento es un número concreto.</p>
<p>El ejercicio en reversa también es útil: con un valor hora pactado y las horas semanales, se puede estimar el sueldo mensual equivalente y compararlo con el piso proporcional. Un valor hora por encima de $3.075 aplicado a 30 horas semanales produce un sueldo por sobre el mínimo; por debajo, aunque el total mensual suene razonable, el contrato está bajo el piso.</p>
<p>La <a href="/calculadoras/calculadora-sueldo-part-time">calculadora de sueldo part-time</a> hace exactamente este cálculo: con las horas pactadas y el sueldo acordado muestra el mínimo proporcional, el valor hora y cuánto falta —o sobra— frente al piso legal.</p>

<h2>Qué sigue en el calendario de la jornada</h2>
<p>La jornada ordinaria máxima está en proceso de reducción por la <strong>Ley 21.561</strong>: son <strong>42 horas desde el 26 de abril de 2026</strong> y bajará a <strong>40 horas desde el 26 de abril de 2028</strong>. Ese cambio importa para el part-time porque el denominador de la fórmula es la jornada completa: cuando la jornada legal sea de 40 horas, el divisor del cálculo proporcional cambia con ella.</p>
<p>El efecto concreto se anticipa con la misma fórmula: con un divisor menor, el mismo número de horas pactadas produce un proporcional más alto. Las reglas vistas en esta nota —el corte en 30 horas, el mínimo íntegro entre 30 y la jornada completa— no dependen del denominador sino de la línea de las 30 horas; lo que sí cambia con la reducción de la jornada es el valor exacto del piso proporcional que resulta de dividir por 42 hoy y por 40 a partir de 2028.</p>
<p>Sobre las horas extraordinarias, la regla aplicable es un máximo de <strong>2 horas extra por día</strong>. Para estimar su valor se usa la misma fórmula de la hora ordinaria con el recargo correspondiente —la <a href="/calculadoras/calculadora-horas-extra">calculadora de horas extra</a> lo resuelve con la jornada que declares.</p>

<h2>Qué revisar en tu contrato part-time</h2>
<ol class="steps">
<li><strong>Cuenta tus horas semanales pactadas</strong> y verifica si son 30 o menos (jornada parcial) o más (mínimo íntegro).</li>
<li><strong>Aplica la fórmula del piso:</strong> IMM × horas ÷ 42 si es parcial; IMM completo si es intermedia.</li>
<li><strong>Compara con tu sueldo pactado:</strong> el mínimo proporcional es piso, no tope.</li>
<li><strong>Calcula el valor hora</strong> con sueldo ÷ 30 × 28 ÷ (4 × horas) para referencia.</li>
<li><strong>Ojo con el divisor de 42:</strong> usa la jornada legal vigente, no las horas de tu contrato.</li>
</ol>
<p>Con el IMM de $553.553 vigente desde mayo de 2026, los pisos prácticos quedan en $395.395 a 30 horas, $263.597 a 20 horas y $553.553 para cualquier jornada entre 30 y 42 horas. El part-time es más bajo solo si las horas son más bajas; entre 30 y 42, el mínimo legal no baja.</p>
<p>La regla completa se reduce a una prueba de dos preguntas: primero, ¿la jornada es de 30 horas o menos? Si sí, el piso es la fórmula proporcional. Segundo, ¿está entre 30 y 42? Si sí, el piso es el IMM completo. Todo lo demás —el valor hora, la comparación con lo pactado, la estimación de horas extra— son cuentas derivadas de ese par de reglas con los valores vigentes de 2026.</p>
<p>Para quien evalúa una oferta, el punto de partida es siempre la misma cuenta: tomar el IMM vigente, multiplicarlo por las horas pactadas y dividir por 42. Ese número es el piso indiscutible de cualquier jornada parcial este año —todo acuerdo por debajo de él es insuficiente, y todo acuerdo por encima es legítimo aunque siga siendo "part-time". La calculadora del sitio hace la cuenta en segundos y muestra también el valor hora resultante para comparar ofertas pactadas por hora.</p>
<p>Y el punto de vigilancia es el borde: una oferta de 31 horas tiene el mismo piso que una de 41, porque entre 30 y 42 el mínimo no se mueve. La proporcionalidad solo aparece cuando la jornada baja de las 30 horas —y ahí baja en proporción exacta, hora por hora, hasta el piso que resulte de la fórmula.</p>
<p>Para profundizar en cómo se compone el sueldo y los descuentos que lo transforman en líquido, revisa la <a href="/guias/sueldo-liquido-chile">guía del sueldo líquido en Chile</a> y la <a href="/calculadoras/calculadora-sueldo-liquido">calculadora de sueldo líquido</a>.</p>

<h2>Fuentes consultadas</h2>
<p>Contenido verificado el 26 de septiembre de 2026 con la <a href="https://www.dt.gob.cl/portal/1628/w3-article-60136.html" target="_blank" rel="noopener">ficha de jornada parcial y remuneración de la Dirección del Trabajo</a> y la <a href="https://www.dt.gob.cl/portal/1628/w3-article-60157.html" target="_blank" rel="noopener">norma de horas extraordinarias del DT</a>.</p>`,
  },
  {
    slug: 'part-time-20-horas-sueldo-liquido',
    title: 'Sueldo part time 20 horas 2027 en Chile: líquido real',
    description: `Con 20 horas semanales el mínimo legal es ${formatCLP(PT20.pt.minimoLegal)}. Cuánto queda líquido según tu AFP, con y sin gratificación, y qué reglas tiene el contrato part time.`,
    date: '2026-10-29',
    updatedAt: '2026-12-30',
    category: 'laboral',
    readingTime: 9,
    relatedGuia: 'sueldo-liquido-chile',
    embedCalculatorId: 'sueldo-part-time',
    seoTitle: `Cuánto gana un part time de 20 horas (${INGRESO_MINIMO.vigente_desde.slice(0, 4)})`,
    seoDescription: `Con 20 horas semanales el sueldo base mínimo es ${formatCLP(PT20.pt.minimoLegal)}. Cuánto queda líquido con y sin gratificación, cotizaciones y reglas del contrato part time.`,
    keywords: [
      'cuánto gana un part time de 20 horas',
      'sueldo líquido part time 20 horas',
      'contrato part time 20 horas',
      'si trabajo 20 horas semanales cuánto debo ganar',
      'sueldo media jornada chile',
    ],
    relatedCalculators: [
      'calculadora-sueldo-part-time',
      'calculadora-sueldo-liquido',
      'calculadora-gratificacion-legal',
      'calculadora-horas-extra',
      'calculadora-finiquito',
    ],
    faq: [
      {
        question: '¿Cuánto gana un part time de 20 horas en Chile?',
        answer: `El sueldo base no puede ser menor a ${formatCLP(PT20.pt.minimoLegal)} brutos al mes (${formatCLP(INGRESO_MINIMO.mensual)} × 20 ÷ ${PT20.jornada}). Con Fonasa y contrato indefinido quedan entre ${formatCLP(PT20.liqMin)} y ${formatCLP(PT20.liqMax)} líquidos según la AFP, o entre ${formatCLP(PT20.liqgMin)} y ${formatCLP(PT20.liqgMax)} si te pagan la gratificación mensual del 25%.`,
      },
      {
        question: 'Si trabajo 20 horas semanales, ¿cuánto debo ganar como mínimo?',
        answer: `${formatCLP(PT20.pt.minimoLegal)} brutos al mes, el ingreso mínimo proporcional a 20 de las ${PT20.jornada} horas de la jornada completa. Es un piso: el empleador puede pagar más, nunca menos. El valor hora de ese mínimo es ${formatCLP(PT20.pt.valorHora)}.`,
      },
      {
        question: '¿Cuánto es el sueldo líquido de un part time de 20 horas?',
        answer: `Con el sueldo base mínimo, Fonasa y contrato indefinido, entre ${formatCLP(PT20.liqMin)} y ${formatCLP(PT20.liqMax)} sin gratificación y entre ${formatCLP(PT20.liqgMin)} y ${formatCLP(PT20.liqgMax)} con ella. Con contrato a plazo fijo queda un poco más, porque no pagas el 0,6% del seguro de cesantía.`,
      },
      {
        question: '¿Cuánto es el sueldo de media jornada en Chile?',
        answer: `La ley no define la "media jornada": habla de jornada parcial, de hasta 30 horas semanales. Si la entiendes como la mitad de la jornada completa de ${PT20.jornada} horas, es decir ${Math.floor(PT20.jornada / 2)} horas, el mínimo proporcional es ${formatCLP(PT20.min21)} al mes.`,
      },
      {
        question: '¿Qué reglas tiene un contrato part time de 20 horas?',
        answer:
          'Jornada diaria continua de hasta 10 horas, colación de entre 30 minutos y 1 hora, horas extra pactadas por escrito de hasta 2 por día, los mismos 15 días hábiles de vacaciones que en jornada completa y todos los demás derechos del Código del Trabajo.',
      },
    ],
    sources: [
      {
        label: 'Dirección del Trabajo — Ingreso mínimo en jornada parcial',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-60136.html',
      },
      {
        label: 'Dirección del Trabajo — Valor del ingreso mínimo mensual',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-60141.html',
      },
      {
        label: 'Dirección del Trabajo — Jornada parcial (art. 40 bis)',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-60756.html',
      },
      {
        label: 'Dirección del Trabajo — Derechos en jornada parcial',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-60089.html',
      },
      {
        label: 'Dirección del Trabajo — Jornada diaria y colación en jornada parcial',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-60085.html',
      },
      {
        label: 'Dirección del Trabajo — Ord. 339/27 sobre jornada parcial',
        url: 'https://dt.gob.cl/legislacion/1624/w3-article-63196.html',
      },
      {
        label: 'Dirección del Trabajo — Gratificación legal y anticipos del 25%',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-60162.html',
      },
      {
        label: 'Dirección del Trabajo — Feriado anual en cualquier jornada',
        url: 'https://dt.gob.cl/portal/1628/w3-article-60177.html',
      },
      {
        label: 'Dirección del Trabajo — Jornada de 42 horas',
        url: 'https://dt.gob.cl/portal/1626/w3-article-129225.html',
      },
      {
        label: 'Superintendencia de Pensiones — Comisiones de las AFP',
        url: 'https://www.spensiones.cl/portal/institucional/594/w3-propertyvalue-9897.html',
      },
      {
        label: 'Superintendencia de Pensiones — Seguro de cesantía',
        url: 'https://www.spensiones.cl/portal/institucional/594/w3-article-3590.html',
      },
      {
        label: 'SII — Impuesto único de segunda categoría',
        url: 'https://www.sii.cl/valores_y_fechas/impuesto_2da_categoria/impuesto2026.htm',
      },
      { label: 'BCN — Ley 21.561', url: 'https://www.bcn.cl/leychile/navegar?idNorma=1191554' },
      { label: 'BCN — Ley 21.830', url: 'https://www.bcn.cl/leychile/navegar?idNorma=1225354' },
    ],
    content: `<p class="article-lead">Con un contrato de <strong>20 horas semanales</strong>, el sueldo base no puede ser menor a <strong>${formatCLP(PT20.pt.minimoLegal)}</strong> al mes: es el ingreso mínimo de ${formatCLP(INGRESO_MINIMO.mensual)} multiplicado por 20 y dividido por ${PT20.jornada}, la jornada completa vigente (<a href="https://www.dt.gob.cl/portal/1628/w3-article-60136.html" target="_blank" rel="noopener">Dirección del Trabajo</a>). Con ese sueldo, Fonasa y contrato indefinido, te quedan entre <strong>${formatCLP(PT20.liqMin)} y ${formatCLP(PT20.liqMax)} líquidos</strong> según tu AFP. Si además te pagan la gratificación mensual del 25%, quedan entre <strong>${formatCLP(PT20.liqgMin)} y ${formatCLP(PT20.liqgMax)}</strong>. Si tu jornada es otra, <a href="/calculadoras/calculadora-sueldo-part-time">calcula el mínimo de tu jornada</a>.</p>

<h2>¿Cuánto cambia el sueldo entre 20 y 32 horas?</h2><p>Con 32 horas semanales te corresponde el <strong>mínimo completo</strong>. Solo hasta 30 horas se calcula en proporción a la jornada, según la <a href="https://www.dt.gob.cl/portal/1628/w3-article-60136.html">Dirección del Trabajo</a>.</p><table class="tabla-breve"><caption>Montos mensuales con AFP Uno, Fonasa y contrato indefinido, sin gratificación</caption><thead><tr><th scope="col">Horas por semana</th><th scope="col">Base mínima</th><th scope="col">Líquido aprox.</th></tr></thead><tbody>${[20, 22, 30, 32].map((horasSemanales) => { const { minimoLegal } = calculateSueldoPartTime({ horasSemanales }); const { liquido } = calculateSueldoLiquido({ sueldoBruto: minimoLegal, afp: 'uno', saludTipo: 'fonasa', contratoIndefinido: true }); return `<tr><th scope="row">${horasSemanales} h</th><td>${formatCLP(minimoLegal)}</td><td>${formatCLP(liquido)}</td></tr>`; }).join('')}</tbody></table><p>El líquido descuenta pensión, comisión de AFP, salud y seguro de cesantía. Si trabajas en otra AFP, revisa la comparación de abajo.</p><table class="tabla-breve"><caption>Derechos según la jornada pactada</caption><thead><tr><th scope="col">Tema</th><th scope="col">Qué revisar en tu turno</th></tr></thead><tbody><tr><th scope="row">Vacaciones</th><td>En las cuatro jornadas, la regla general es de <a href="https://dt.gob.cl/portal/1628/w3-article-60177.html">15 días hábiles tras más de un año</a>. No se dividen por las horas del contrato.</td></tr><tr><th scope="row">Colación</th><td>Con 20, 22 o 30 horas, de media hora a una hora si corresponde interrumpir el turno. Con 32 rige la regla general de al menos media hora, salvo trabajos de proceso continuo.</td></tr><tr><th scope="row">Domingo</th><td>En comercio con atención directa al público, las horas ordinarias del domingo llevan <a href="https://www.dt.gob.cl/portal/1628/w3-article-105584.html">al menos 30% de recargo</a>, incluso con 20 horas. En cambio, la garantía de <a href="https://www.dt.gob.cl/portal/1628/w3-article-60273.html">dos domingos libres al mes</a> no rige con 20 horas o menos. Con 22, 30 o 32 horas revisa también si tu contrato dura 30 días o menos o si solo trabajas sábados, domingos o festivos, pues son otras excepciones.</td></tr><tr><th scope="row">Feriados</th><td>En general se descansa. Si tu actividad está exceptuada y trabajas un festivo, revisa el descanso compensatorio. El recargo dominical no se aplica solo por ser feriado.</td></tr><tr><th scope="row">Licencia</th><td>En las cuatro jornadas puedes tener reposo médico. El pago del subsidio depende de que cumplas los <a href="https://www.chileatiende.gob.cl/fichas/53052">requisitos de la licencia</a>.</td></tr></tbody></table><p>Consulta del 23 de diciembre de 2026. Ver <a href="https://www.bcn.cl/leychile/navegar?idNorma=207436">Código del Trabajo, artículos 34, 35, 38 y 40 bis A</a> y <a href="https://www.dt.gob.cl/portal/1628/w3-article-60141.html">mínimo vigente</a>.</p>

<h2>De bruto a líquido con 20 horas: el cálculo paso a paso</h2>
<p>Este ejemplo usa el sueldo base mínimo de 20 horas, AFP Uno, Fonasa, contrato indefinido y la gratificación mensual del 25% (artículo 50 del Código del Trabajo, <a href="https://www.dt.gob.cl/portal/1626/w3-article-99034.html" target="_blank" rel="noopener">DT</a>).</p>
<div class="numeric-example"><div class="numeric-example__title">Part time de 20 horas, AFP Uno y Fonasa</div><ul><li>Sueldo base: ${formatCLP(PT20.pt.minimoLegal)}</li><li>Gratificación (25%): ${formatCLP(PT20.grat)}. Queda bajo el tope proporcional de ${formatCLP(PT20.topeMes)} al mes.</li><li>Total imponible: ${formatCLP(PT20.imponible)}</li><li>AFP Uno (10% + comisión de ${formatPercentage(AFP.uno.comision, 2)}): −${formatCLP(PT20.ejemplo.descuentos.afp)} (<a href="https://www.spensiones.cl/portal/institucional/594/w3-propertyvalue-9897.html" target="_blank" rel="noopener">Superintendencia de Pensiones</a>)</li><li>Salud Fonasa (7%): −${formatCLP(PT20.ejemplo.descuentos.salud)} (<a href="https://www.spensiones.cl/portal/institucional/594/w3-article-12683.html" target="_blank" rel="noopener">Superintendencia de Pensiones</a>)</li><li>Seguro de cesantía (0,6%, contrato indefinido): −${formatCLP(PT20.ejemplo.descuentos.seguroCesantia)} (<a href="https://www.spensiones.cl/portal/institucional/594/w3-article-3590.html" target="_blank" rel="noopener">Superintendencia de Pensiones</a>)</li><li>Impuesto único: $0. La renta queda en el tramo exento, que llega hasta 13,5 UTM al mes (<a href="https://www.sii.cl/valores_y_fechas/impuesto_2da_categoria/impuesto2026.htm" target="_blank" rel="noopener">SII</a>).</li></ul><span class="total">Total: ${formatCLP(PT20.ejemplo.liquido)} líquidos</span></div>
<p>La tabla muestra el líquido con cada AFP. Las diferencias vienen solo de la comisión de cada una; el 10% para tu cuenta es igual en todas.</p>
<table>
<thead>
<tr><th>AFP (comisión)</th><th>Líquido sin gratificación</th><th>Líquido con gratificación del 25%</th></tr>
</thead>
<tbody>
${PT20.filas.map((f) => `<tr><td>${f.nombre} (${formatPercentage(f.comision, 2)})</td><td>${formatCLP(f.sin)}</td><td>${formatCLP(f.con)}</td></tr>`).join('\n')}
</tbody>
</table>

<h3>¿Y si mi contrato es a plazo fijo?</h3>
<p>Con contrato a plazo fijo, el trabajador no paga el 0,6% del seguro de cesantía: lo financia el empleador (<a href="https://www.spensiones.cl/portal/institucional/594/w3-article-3590.html" target="_blank" rel="noopener">Superintendencia de Pensiones</a>). Con AFP Uno te quedan ${formatCLP(PT20.pfCon)} con gratificación y ${formatCLP(PT20.pfSin)} sin ella.</p>
<p>Para otro sueldo, otra AFP o una isapre, usa la <a href="/calculadoras/calculadora-sueldo-liquido">calculadora de sueldo líquido</a>.</p>

<h2>La gratificación en un part time</h2>
<p>La gratificación legal también corre en un part time, con las mismas dos modalidades que en jornada completa. La más común es el artículo 50: el 25% de lo que ganas en el año, con un tope de 4,75 ingresos mínimos. En jornada parcial, ese tope <strong>puede reducirse</strong> en proporción a las horas que pactaste frente a la jornada ordinaria (<a href="https://www.dt.gob.cl/portal/1628/w3-article-60089.html" target="_blank" rel="noopener">DT</a>; <a href="https://dt.gob.cl/legislacion/1624/w3-article-63196.html" target="_blank" rel="noopener">Ord. 339/27</a>).</p>
<p>Con 20 horas, si el empleador aplica esa rebaja, el tope queda en <strong>${formatCLP(PT20.topeAnual)} al año</strong>, o <strong>${formatCLP(PT20.topeMes)} al mes</strong>. Con el sueldo base mínimo, el 25% (${formatCLP(PT20.grat)}) queda bajo ese tope, así que la rebaja no cambia nada. Solo empieza a importar si tu sueldo base supera los ${formatCLP(PT20.umbral)} al mes.</p>
<p>Calcula tu caso en la <a href="/calculadoras/calculadora-gratificacion-legal">calculadora de gratificación legal</a>.</p>

<h2>La otra modalidad: el 30% de las utilidades (artículo 47)</h2>
<p>La gratificación legal tiene dos modalidades. La del artículo 50 —el 25% de lo devengado en el año, con tope de 4,75 ingresos mínimos— es la que casi siempre se pacta en contratos individuales y en jornada parcial. La otra es el artículo 47: un 30% de las utilidades líquidas de la empresa. Son alternativas, no acumulables: si el empleador paga la del artículo 50, queda eximido de la del artículo 47 (<a href="https://www.dt.gob.cl/portal/1628/w3-article-60162.html" target="_blank" rel="noopener">DT</a>).</p>
<p>Si tu empleador paga anticipos mensuales del 25% de lo devengado, al cierre del ejercicio compara lo pagado —reajustado por IPC— contra la gratificación que corresponde por la fórmula, y la diferencia es la que debes recibir (<a href="https://www.dt.gob.cl/portal/1628/w3-article-60162.html" target="_blank" rel="noopener">DT</a>). En jornada parcial el tope de 4,75 ingresos mínimos se reduce en la misma proporción que el sueldo mínimo, como se explicó arriba.</p>

<h2>Semana corrida: el descanso también se paga</h2>
<p>El artículo 45 del Código del Trabajo garantiza el descanso semanal <strong>remunerado</strong>. Si tu sueldo es exclusivamente mensual fijo, ese descanso ya está pagado dentro de la remuneración mensual y no aparece como un pago aparte. La <strong>semana corrida</strong> como suma adicional se calcula sobre la parte variable: lo variable devengado en la semana se divide por los días que legalmente debías trabajar y ese promedio diario se paga por cada domingo y festivo de la semana (<a href="https://www.dt.gob.cl/portal/1628/w3-article-60203.html" target="_blank" rel="noopener">DT</a>). Integran la base solo las remuneraciones variables devengadas diariamente, como comisiones o tratos; los pagos accesorios o extraordinarios quedan fuera (<a href="https://www.dt.gob.cl/portal/1628/w3-article-95845.html" target="_blank" rel="noopener">DT</a>). En jornada parcial este beneficio procede solo cuando la jornada se distribuye en cinco o seis días; con menos días a la semana no corresponde (<a href="https://dt.gob.cl/legislacion/1624/w3-article-63196.html" target="_blank" rel="noopener">Ord. 339/27</a>). Estima tu caso en la <a href="/calculadoras/calculadora-semana-corrida">calculadora de semana corrida</a>.</p>

<h2>Si tus horas o tu sueldo varían mes a mes</h2>
<p>Con horas extra pactadas o comisiones, el líquido cambia mes a mes. Las horas extra se pagan con un recargo sobre el valor hora ordinaria, y en jornada parcial su base no puede ser menor al ingreso mínimo proporcional (<a href="https://www.dt.gob.cl/legislacion/1624/w3-propertyvalue-156999.html" target="_blank" rel="noopener">DT</a>). Estima una hora extra en la <a href="/calculadoras/calculadora-horas-extra">calculadora de horas extra</a>.</p>
<p>Para el sueldo base del mes, la AFP y el impuesto se calculan sobre lo imponible del período: sueldo base, gratificación y horas extra. Con el sueldo base mínimo el impuesto sigue en $0, pero suben el 10% más la comisión de la AFP y el 7% de salud. Con la <a href="/calculadoras/calculadora-sueldo-liquido">calculadora de sueldo líquido</a> puedes comparar un mes con y sin horas extra antes de aceptar el turno.</p>

<h2>Reglas del contrato part time</h2>
<p>La ley no habla de "part time" ni de "media jornada" sino de <strong>jornada parcial</strong>: la que se pacta por 30 horas semanales o menos (artículo 40 bis del Código del Trabajo, <a href="https://www.dt.gob.cl/portal/1628/w3-article-60756.html" target="_blank" rel="noopener">DT</a>). Un contrato de 20 horas cumple esa condición, y estas son sus reglas:</p>
<ol class="steps">
<li><strong>Jornada diaria continua.</strong> Puede durar hasta 10 horas al día y solo se interrumpe para colación, entre media hora y una hora (<a href="https://www.dt.gob.cl/portal/1628/w3-article-60085.html" target="_blank" rel="noopener">DT</a>). Si tu jornada diaria es corta, no corresponde cortarla para colación (<a href="https://dt.gob.cl/legislacion/1624/w3-article-63196.html" target="_blank" rel="noopener">Ord. 339/27</a>).</li>
<li><strong>Horas extra.</strong> Se pueden pactar, con las reglas generales: por escrito y hasta dos por día. Su base de cálculo no puede ser menor al ingreso mínimo proporcional (artículo 40 bis A, <a href="https://www.dt.gob.cl/legislacion/1624/w3-propertyvalue-156999.html" target="_blank" rel="noopener">DT</a>; <a href="https://dt.gob.cl/legislacion/1624/w3-article-63196.html" target="_blank" rel="noopener">Ord. 339/27</a>). Calcula su valor en la <a href="/calculadoras/calculadora-horas-extra">calculadora de horas extra</a>.</li>
<li><strong>Distribución de la jornada.</strong> El contrato puede dejar pactadas varias alternativas de horario. El empleador elige una y te la avisa con al menos una semana de anticipación (<a href="https://www.dt.gob.cl/portal/1628/w3-article-60089.html" target="_blank" rel="noopener">DT</a>).</li>
<li><strong>Vacaciones.</strong> Con más de un año en la empresa tienes los mismos 15 días hábiles de feriado anual que en jornada completa, pagados con tu remuneración habitual. No se reducen por trabajar menos horas ni menos días a la semana (<a href="https://dt.gob.cl/portal/1628/w3-article-60177.html" target="_blank" rel="noopener">DT</a>; <a href="https://dt.gob.cl/legislacion/1624/w3-article-63196.html" target="_blank" rel="noopener">Ord. 339/27</a>).</li>
<li><strong>Los demás derechos.</strong> Tienes todos los demás derechos de un trabajador de jornada completa (<a href="https://www.dt.gob.cl/portal/1628/w3-article-60089.html" target="_blank" rel="noopener">DT</a>).</li>
<li><strong>Indemnización por años de servicio.</strong> Se calcula con el promedio de lo que ganaste durante el contrato, o en sus últimos 11 años, reajustado por IPC. Si la regla general del artículo 163 te da más, se paga esa (<a href="https://www.dt.gob.cl/portal/1628/w3-article-60089.html" target="_blank" rel="noopener">DT</a>). Estima tu caso en la <a href="/calculadoras/calculadora-finiquito">calculadora de finiquito</a>.</li>
</ol>

<h2>¿Y si trabajo menos de 20 horas?</h2>
<p>La misma regla proporcional aplica: ingreso mínimo × horas ÷ ${PT20.jornada}. Con 10 horas semanales el mínimo es ${formatCLP(PT_MINIMOS[0].minimo)} y con 15 horas ${formatCLP(PT_MINIMOS[1].minimo)}. Por debajo de 30 horas semanales siempre corresponde el mínimo proporcional; recién desde 31 horas se paga el ingreso mínimo completo (<a href="https://www.dt.gob.cl/portal/1628/w3-article-60136.html" target="_blank" rel="noopener">DT</a>). La <a href="/calculadoras/calculadora-sueldo-part-time">calculadora de sueldo part time</a> calcula el mínimo de cualquier jornada que ingreses.</p>
<p>Ojo con el valor hora: a menor jornada, el mismo sueldo base se reparte en menos horas, así que tu hora vale más. Eso también eleva el valor de las horas extra pactadas, porque su base no puede ser menor al ingreso mínimo proporcional de tu jornada. Si tu empleador te ofrece un sueldo base bajo ese mínimo, la Dirección del Trabajo lo fiscaliza: el piso es un derecho, no una sugerencia.</p>

<h2>¿Y si son más de 20 horas?</h2>
<p>Hasta 30 horas semanales el mínimo sigue siendo proporcional: ingreso mínimo × horas ÷ ${PT20.jornada}. Desde 31 horas y hasta ${PT20.jornada - 1} horas es una jornada intermedia, y corresponde el ingreso mínimo completo de ${formatCLP(INGRESO_MINIMO.mensual)}, no una parte (<a href="https://www.dt.gob.cl/portal/1628/w3-article-60136.html" target="_blank" rel="noopener">DT</a>; <a href="https://www.dt.gob.cl/legislacion/1624/w3-propertyvalue-147716.html" target="_blank" rel="noopener">Ord. 355 de 2026</a>). La <a href="/calculadoras/calculadora-sueldo-part-time">calculadora de sueldo part time</a> tiene la tabla con el mínimo de cada jornada, y el caso de 30 horas está explicado en <a href="/blog/sueldo-part-time-30-horas-2026-minimo-proporcional">sueldo part time de 30 horas</a>.</p>
<p>Estos son los mínimos proporcionales de las jornadas parciales más comunes, calculados con la misma regla (ingreso mínimo × horas ÷ ${PT20.jornada}):</p>
<table>
<thead><tr><th>Jornada semanal</th><th>Mínimo legal mensual</th></tr></thead>
<tbody>
${PT_MINIMOS.map((m) => `<tr><td>${m.horas} horas</td><td>${formatCLP(m.minimo)}</td></tr>`).join('\n')}
</tbody>
</table>

<h2>La jornada completa que se usa para el cálculo</h2>
<p>La jornada completa vigente es de <strong>${PT20.jornada} horas semanales desde el ${formatFechaLarga(PT20.tramo.vigenteDesde)}</strong>${PT20.proximo ? `, y baja a ${PT20.proximo.horas} horas el ${formatFechaLarga(PT20.proximo.vigenteDesde)}` : ''} (<a href="https://dt.gob.cl/portal/1626/w3-article-129225.html" target="_blank" rel="noopener">DT</a>; <a href="https://www.bcn.cl/leychile/navegar?idNorma=1191554" target="_blank" rel="noopener">Ley 21.561</a>).${PT20.proximo ? ' Como el mínimo de un part time se divide por la jornada completa, ese cambio subirá el mínimo de 20 horas.' : ''} Además, el ingreso mínimo se reajusta desde el 1 de enero de 2027 (<a href="https://www.bcn.cl/leychile/navegar?idNorma=1225354" target="_blank" rel="noopener">Ley 21.830</a>). Actualizaremos esta página con cada valor oficial.</p>

<p>Para entender cada descuento de tu liquidación, revisa la <a href="/guias/sueldo-liquido-chile">guía del sueldo líquido en Chile</a> y el post del <a href="/blog/sueldo-minimo-2026-calcular-liquido">sueldo mínimo 2026 y su líquido</a>.</p>

<h2>Fuentes consultadas</h2>
<p>Contenido verificado el 19 de noviembre de 2026 con fichas y dictámenes de la Dirección del Trabajo, la Superintendencia de Pensiones, el SII y la BCN (lista de fuentes al pie).</p>`,
  },
  {
    slug: 'aporte-familiar-permanente-2026-cobro-plazo',
    title: 'Aporte Familiar Permanente 2026: plazo de cobro y aportes pendientes',
    description:
      'El Aporte Familiar Permanente es de $66.834 por carga y tiene un plazo de 9 meses desde que se genera el documento de pago. Cómo consultar, cobrar y recuperar aportes de años anteriores.',
    date: '2026-09-26',
    updatedAt: '2026-12-30',
    category: 'familia',
    readingTime: 5,
    relatedGuia: 'familia-pension-alimenticia-chile',
    embedCalculatorId: 'aporte-familiar-permanente',
    seoTitle: 'Aporte Familiar Permanente 2026: plazo y cobro',
    seoDescription:
      'Aporte Familiar Permanente de $66.834 por carga: plazo de 9 meses para cobrar, consulta con RUN y fecha de nacimiento, formas de pago y trámite de aportes de años anteriores.',
    keywords: [
      'aporte familiar permanente 2026',
      'aporte familiar plazo cobro',
      'aporte familiar pendiente años anteriores',
      'cobrar aporte familiar 2026',
      'consulta aporte familiar permanente',
      'aporte familiar $66.834',
    ],
    relatedCalculators: ['calculadora-aporte-familiar-permanente'],
    faq: [
      {
        question: '¿Cuánto paga el Aporte Familiar Permanente?',
        answer:
          '$66.834 por cada carga que al 31-12-2025 daba derecho a SUF/maternal o asignación familiar/maternal, o por el grupo familiar en Chile Solidario/SSyOO a esa fecha. Si una carga califica por ambas vías, se paga una sola vez por ella.',
      },
      {
        question: '¿Cuál es el plazo para cobrarlo?',
        answer:
          '9 meses desde que se genera el documento de pago. Como el plazo corre por cada documento, no hay una sola fecha límite universal: hay que revisar cuándo se generó el pago de cada aporte.',
      },
      {
        question: '¿Cómo consulto si tengo aporte pendiente?',
        answer:
          'Con tu RUN y fecha de nacimiento en consulta.aportefamiliar.cl. Los aportes de años anteriores que quedaron sin cobrar se recuperan con un trámite en mi.chileatiende.gob.cl/tramites/114831.',
      },
      {
        question: '¿Por dónde se paga el aporte?',
        answer:
          'Por depósito bancario, por CuentaRUT o presencialmente en Caja Los Héroes o BancoEstado.',
      },
      {
        question: '¿Qué pasa si el pago lo recibe alguien que no vive con la carga?',
        answer:
          'Tiene 30 días para entregar el dinero a quien corresponde; si no lo hace, la vía de reclamo es el Tribunal de Familia.',
      },
    ],
    sources: [
      {
        label: 'ChileAtiende — Aporte Familiar Permanente',
        url: 'https://www.chileatiende.gob.cl/fichas/38913-aporte-familiar-permanente',
      },
    ],
    content: `<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">📅</span><div class="callout__body"><strong>¿Buscas el Bono Marzo 2027?</strong><p>Esta guía conserva las reglas de cobro y plazo (9 meses) de 2026. Para el nuevo proceso, revisa cómo <a href="/blog/bono-marzo-2027-fecha-de-pago-quienes-reciben-monto">consultar el Bono Marzo 2027 con RUT y fechas de pago</a> o usa el <a href="/bonos-2027/bono-marzo-2027">simulador Bono Marzo 2027</a>.</p></div></aside>
<p class="article-lead">El <strong>Aporte Familiar Permanente</strong> es un pago de <strong>$66.834 por cada carga</strong> que califica, más un aporte por el grupo familiar en ciertos programas. Lo que suele complicarlo no es el monto sino el <strong>plazo</strong>: hay <strong>9 meses para cobrar cada documento de pago</strong>, y pasado ese plazo el aporte queda pendiente y requiere un trámite específico para recuperarlo.</p>

<aside class="callout callout--tip"><span class="callout__icon" aria-hidden="true">💡</span><div class="callout__body"><strong>Cómo consultar</strong><p>Con tu RUN y fecha de nacimiento en consulta.aportefamiliar.cl. El plazo para cobrar es de 9 meses desde que se genera cada documento de pago; los aportes de años anteriores que quedaron sin cobrar se recuperan con un trámite aparte.</p></div></aside>

<h2>Quién recibe el aporte y por cuánto</h2>
<p>El aporte es de <strong>$66.834 por cada carga familiar</strong> que al <strong>31 de diciembre de 2025</strong> daba derecho a uno de los beneficios habilitantes: el Subsidio Familiar (SUF), el subsidio maternal, la <a href="/blog/asignacion-familiar-2026-tramos-montos">asignación familiar</a> o la asignación maternal. A eso se suma una segunda modalidad: <strong>$66.834 por el grupo familiar</strong> que al 31-12-2025 pertenecía a Chile Solidario o al Subsistema de Seguridades y Oportunidades (SSyOO).</p>
<p>El aporte por carga y el aporte por grupo familiar son dos piezas distintas que pueden coexistir: un hogar en SSyOO con dos cargas que daban derecho a SUF recibe tres pagos de $66.834 —uno por cada carga y uno por el grupo—. La segunda modalidad no depende de que haya cargas: un grupo familiar en esos programas sin cargas calificadas recibe igualmente su $66.834.</p>
<p>Dos reglas evitan el pago doble. Si una misma carga califica por ambas vías —por ejemplo, es carga de SUF y el hogar está en SSyOO—, el aporte se paga <strong>una sola vez por ella</strong>: la regla de no-duplicidad opera por persona, no por beneficio. Y hay una excepción específica que sí suma: la <strong>madre que recibe el SUF por hijos menores de 18 años que viven con ella tiene derecho a un aporte adicional de $66.834 por sí misma</strong>, sobre lo que ya le corresponde por cada hijo.</p>
<p>Un requisito transversal es que las cargas <strong>estén al día</strong>: el derecho existe sobre cargas vigentes y calificadas, no sobre las que perdieron esa condición. El corte del 31 de diciembre de 2025 define quién califica; la vigencia de la carga define que el pago efectivamente proceda.</p>
<div class="numeric-example"><div class="numeric-example__title">Ejemplos según composición del hogar</div><ul><li>2 cargas + grupo familiar SSyOO → $133.668 (dos por carga, uno por el grupo).</li><li>0 cargas + grupo familiar SSyOO → $66.834 (solo el aporte por el grupo).</li><li>3 cargas por SUF o asignación familiar → $200.502.</li><li>2 cargas + madre que recibe SUF por ellas → $200.502 (incluye el aporte de la madre).</li></ul><span class="total">El aporte por el grupo familiar y el de la madre SUF se suman a los de cada carga</span></div>
<p>El último ejemplo es el que más conviene leer con atención: dos hijos que dan derecho a SUF ya generan dos aportes de $66.834, y la madre que los recibe suma un tercero por la excepción. Así, un hogar con dos cargas y madre beneficiaria del SUF llega a $200.502 —el mismo total que un hogar con tres cargas, pero por una composición distinta.</p>

<h2>El plazo: 9 meses por cada documento de pago</h2>
<p>La regla que más conviene retener es esta: el plazo para cobrar es de <strong>9 meses desde que se genera el documento de pago</strong>. Como cada aporte tiene su propio documento, <strong>no hay una sola fecha límite universal</strong> —el plazo corre por pago, no por proceso. Un aporte cuyo documento se generó en marzo vence en un mes distinto al que se generó en junio.</p>
<p>Eso explica dos cosas que suelen confundir. Primero, por qué no existe una fecha de cierre única para el aporte: el vencimiento es individual por documento. Segundo, por qué hay personas con "aporte pendiente" de años anteriores: un documento no cobrado dentro de sus 9 meses queda fuera del circuito normal de pago, pero <strong>no se pierde definitivamente</strong>. ChileAtiende habilita un trámite específico para recuperar los aportes de años anteriores en <strong>mi.chileatiende.gob.cl/tramites/114831</strong>, que es la vía para rescatar lo que quedó sin cobrar.</p>
<p>En la práctica, entonces, hay dos situaciones de cobro posibles: el aporte vigente dentro de su ventana de 9 meses, que se cobra por los canales normales, y el aporte vencido de años anteriores, que requiere el trámite de recuperación. Confundirlas es lo que lleva a muchas personas a creer que un aporte viejo "ya no existe".</p>

<h2>Fechas de consulta 2026 y formas de pago</h2>
<p>El proceso 2026 escalonó la consulta según el grupo beneficiario. Las fechas en que se habilitó la consulta fueron: <strong>16 de febrero</strong> para el primer grupo —cargas de SUF, Chile Solidario y SSyOO de la segunda quincena—, <strong>2 de marzo</strong> para el segundo grupo —la primera quincena— y <strong>16 de marzo</strong> para las cargas de asignación familiar. Consultar en esas fechas permitía saber si se generó el documento de pago; quien consulta después sigue pudiendo revisar su estado en la misma plataforma.</p>
<p>Las <strong>formas de pago</strong> son tres: depósito bancario, CuentaRUT o pago presencial en <strong>Caja Los Héroes o BancoEstado</strong>. La consulta se hace en <strong>consulta.aportefamiliar.cl</strong> con el RUN y la fecha de nacimiento, sin ClaveÚnica ni registro previo —una barrera menor que en otros trámites del Estado.</p>
<p>El calendario escalonado tiene una lectura práctica para quien consulta hoy: todas las fechas de habilitación ya pasaron en 2026, así que la consulta muestra directamente si quedó un documento de pago generado a tu nombre y en qué ventana de 9 meses está. Lo que las fechas de febrero y marzo determinan es desde cuándo corre el plazo de cada grupo — el primer grupo tiene el plazo más avanzado y el de asignación familiar el más reciente.</p>

<h2>Aportes pendientes de años anteriores</h2>
<p>La ventana de 9 meses explica el fenómeno de los aportes "viejos": cada proceso deja documentos de pago que no fueron cobrados a tiempo, y esos aportes no desaparecen — quedan pendientes y requieren un trámite específico para recuperarlos. ChileAtiende canaliza esa recuperación en <strong>mi.chileatiende.gob.cl/tramites/114831</strong>, la vía destinada a los aportes de procesos anteriores que quedaron sin cobrar.</p>
<p>El escenario típico es el del beneficiario que no revisó la consulta a tiempo: el derecho existió, el documento se generó, pero nadie cobró dentro de los 9 meses. El trámite de aportes pendientes existe justamente para ese caso — no es un reproceso del beneficio ni una nueva evaluación, sino la vía para cobrar lo que ya se había otorgado. Si al consultar aparece un aporte de un año anterior, esa es la ruta a seguir.</p>

<h2>La regla de los 30 días</h2>
<p>Hay una obligación que apunta a la protección del dinero: si el pago lo recibe una persona que <strong>no vive con la carga</strong> que dio derecho al aporte, tiene <strong>30 días para entregar ese dinero</strong> a quien corresponde. Si no lo hace, la vía de reclamo es el <strong>Tribunal de Familia</strong>. Es una regla pensada para el caso en que el beneficiario nominal del pago no es quien efectivamente cuida a la carga.</p>
<p>Esta norma convierte al aporte en algo más que un pago automático: la persona que lo recibe tiene una obligación activa sobre ese dinero cuando no convive con la carga. El plazo de 30 días y la vía judicial dan el mecanismo de reclamo cuando la entrega no ocurre —y es la pieza del diseño que protege que el aporte llegue efectivamente a quien está a cargo del causante.</p>

<h2>Qué revisar si crees que te corresponde</h2>
<ol class="steps">
<li><strong>Consulta en consulta.aportefamiliar.cl</strong> con tu RUN y fecha de nacimiento para ver si se generó un documento de pago.</li>
<li><strong>Cuenta tus cargas al 31-12-2025</strong> según los beneficios habilitantes y suma el aporte del grupo si estuviste en Chile Solidario o SSyOO.</li>
<li><strong>Revisa el plazo:</strong> 9 meses desde que se generó cada documento; estima si aún estás dentro.</li>
<li><strong>Si quedó sin cobrar,</strong> usa el trámite de aportes pendientes en mi.chileatiende.gob.cl/tramites/114831.</li>
<li><strong>Estima el monto</strong> con la <a href="/calculadoras/calculadora-aporte-familiar-permanente">calculadora del Aporte Familiar Permanente</a> según tus cargas y tu situación.</li>
</ol>
<p>El Aporte Familiar Permanente es de los beneficios que más se pierden por desconocimiento del plazo, no por falta de derecho: $66.834 por carga es una suma relevante que queda pendiente cuando nadie revisa la consulta. La ventana de 9 meses es generosa pero corre sola — revisar una vez basta para saber si hay algo que cobrar.</p>
<p>Y si ya venció, no es el final: el trámite de aportes pendientes existe porque el escenario es suficientemente común como para tener canal propio. La consulta con RUN y fecha de nacimiento es el punto de partida de las dos situaciones —cobrar el vigente dentro de sus 9 meses o recuperar el vencido por el trámite de años anteriores—.</p>
<p>Para profundizar en los apoyos a las familias, revisa la <a href="/guias/familia-pension-alimenticia-chile">guía de pensión alimenticia y derechos familiares</a> y la <a href="/calculadoras/calculadora-aporte-familiar-permanente">calculadora del Aporte Familiar Permanente</a>.</p>

<h2>Fuentes consultadas</h2>
<p>Contenido verificado el 26 de septiembre de 2026 con la <a href="https://www.chileatiende.gob.cl/fichas/38913-aporte-familiar-permanente" target="_blank" rel="noopener">ficha del Aporte Familiar Permanente de ChileAtiende</a>.</p>`,
  },
  {
    slug: 'formulario-29-iva-mensual-plazos-2026',
    title: 'Plazo para pagar el IVA de diciembre 2026 (F29) y calendario 2027',
    seoTitle: 'Plazo pago IVA diciembre 2026: 12 y 20 de enero de 2027',
    description:
      'El IVA de diciembre 2026 se paga hasta el martes 12 de enero de 2027, o el miércoles 20 si emites factura electrónica y pagas en sii.cl. Calendario del F29 de todo 2027, PPM y multas por atraso.',
    seoDescription:
      'El IVA de diciembre 2026 vence el martes 12 de enero, o el miércoles 20 si facturas electrónico y pagas en sii.cl. Fechas del F29 de todo 2027.',
    date: '2026-11-18',
    updatedAt: '2026-12-25',
    category: 'impuestos',
    readingTime: 9,
    keywords: [
      'formulario 29',
      'f29 plazo',
      'f29 día 20',
      'declaración mensual iva',
      'plazo pago iva diciembre 2026',
      'pago iva enero 2027',
      'calendario iva 2027',
      'f29 sin movimiento',
      'ppm formulario 29',
      'multa f29 atrasado',
    ],
    relatedCalculators: ['calculadora-iva', 'calculadora-ppm', 'calculadora-boleta-honorarios'],
    relatedGuia: 'iva-boleta-honorarios-chile',
    embedCalculatorId: 'iva',
    faq: [
      {
        question: '¿Cuándo se paga el IVA de diciembre de 2026?',
        answer:
          'Hasta el martes 12 de enero de 2027 como regla general. Si emites documentos electrónicos y declaras y pagas en sii.cl, hasta el miércoles 20 de enero. Si la declaración por internet sale sin pago, hasta el jueves 28 de enero.',
      },
      {
        question: '¿Hasta qué día se puede declarar el Formulario 29?',
        answer:
          'La regla general del SII es hasta el día 12 del mes siguiente al período que se declara. Si declaras y pagas por sii.cl y eres facturador electrónico de primera categoría o emisor de boletas de honorarios electrónicas, el plazo es el día 20. Las declaraciones por internet sin pago vencen el día 28. Si el día 12 o el 20 cae en sábado, domingo, feriado o 31 de diciembre, se corre al primer día hábil siguiente.',
      },
      {
        question: '¿Qué es un F29 sin movimiento?',
        answer:
          'Es la declaración de un mes en que no hubo ventas, compras ni otros impuestos que informar. Igual debe presentarse si estás afecto a declarar, solo por internet en sii.cl, y su plazo es el día 28 del mes siguiente.',
      },
      {
        question: '¿El PPM se paga en el mismo Formulario 29?',
        answer:
          'Sí. El F29 reúne el IVA, los pagos provisionales mensuales (PPM), las retenciones y otros impuestos mensuales. El PPM se calcula sobre los ingresos brutos del mes sin IVA, según el artículo 29 de la Ley sobre Impuesto a la Renta.',
      },
      {
        question: '¿Qué pasa si declaro el F29 fuera de plazo?',
        answer:
          'El impuesto se reajusta por IPC y devenga interés penal por mora (artículo 53 del Código Tributario). Además hay multa: si se trata de impuestos de retención o recargo, como el IVA, es de 10% de lo adeudado, más 2% por cada mes o fracción de retardo, con tope de 30% (artículo 97 N° 11).',
      },
    ],
    sources: [
      {
        label: 'SII — Plazos de declaración de IVA (pregunta frecuente 001.130.1060)',
        url: 'https://www.sii.cl/preguntas_frecuentes/impuestos_mensuales/001_130_1060.htm',
      },
      {
        label: 'SII — Guía del Formulario 29',
        url: 'https://www.sii.cl/pagina/iva/guia_f29.htm',
      },
      {
        label: 'SII — Calendario de IVA (PPM)',
        url: 'https://misii.sii.cl/cgi_calendario/calendario.cgi',
      },
      {
        label: 'SII — Base imponible del PPM (pregunta frecuente 001.130.1908)',
        url: 'https://www.sii.cl/preguntas_frecuentes/impuestos_mensuales/001_130_1908.htm',
      },
      {
        label: 'BCN — Código Tributario (DL 830), artículos 36, 53 y 97',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=6374',
      },
    ],
    content: `
<p class="article-lead">El IVA de <strong>diciembre de 2026</strong> se declara y paga hasta el <strong>martes 12 de enero de 2027</strong>. Si emites documentos electrónicos y pagas en sii.cl, tienes hasta el <strong>miércoles 20 de enero</strong>. Si tu declaración sale sin pago, hasta el <strong>jueves 28 de enero</strong>.</p>
<p>¿Te falta el IVA de noviembre? Los plazos con pago vencieron el 14 y el 21 de diciembre; como su sitio falló, el SII <a href="https://www.sii.cl/noticias/2026/211226noti01pcr.htm" target="_blank" rel="noopener">recibió declaraciones por internet hasta el 22</a> sin multas ni intereses. La declaración sin pago se puede presentar hasta el <strong>lunes 28 de diciembre</strong>. Más abajo está el <a href="#calendario-2027">calendario de todo 2027</a>.</p>
<p>El IVA se paga con el <strong>Formulario 29 (F29)</strong>, la declaración mensual que presentan ante el Servicio de Impuestos Internos (SII) las empresas, pymes y personas con inicio de actividades. Se presenta al mes siguiente: las ventas de diciembre se declaran en enero. Según cómo declares y pagues, vence el día 12, el 20 o el 28, y los plazos con pago se corren cuando caen en fin de semana o feriado.</p>
<p>Esta nota explica cuál de esos plazos te toca, qué impuestos van dentro del F29, cómo se calcula lo que pagas y qué cuesta atrasarse. Las fechas vienen de la <a href="https://www.sii.cl/preguntas_frecuentes/impuestos_mensuales/001_130_1060.htm" target="_blank" rel="noopener">pregunta frecuente del SII sobre plazos de IVA</a> (actualizada el 17 de junio de 2025) y del <a href="https://misii.sii.cl/cgi_calendario/calendario.cgi" target="_blank" rel="noopener">calendario de IVA (PPM) del SII</a>, consultados el 25 de diciembre de 2026.</p>

<h2>Los tres plazos del F29: día 12, día 20 y día 28</h2>
<p>El SII distingue tres situaciones. La diferencia no está en el tamaño de la empresa, sino en el medio de declaración, si hay pago y si emites documentos electrónicos.</p>
<table>
<thead><tr><th>Situación</th><th>Vence</th><th>Quién</th></tr></thead>
<tbody>
<tr><td>Regla general, con pago</td><td>Día 12 del mes siguiente</td><td>Cualquier contribuyente que declara y paga, por internet o en papel</td></tr>
<tr><td>Con pago por internet, contribuyente que cumple requisitos</td><td>Día 20 del mes siguiente</td><td>Facturadores electrónicos de primera categoría, o contribuyentes de segunda categoría que emiten boletas de honorarios electrónicas, que declaran y pagan en sii.cl</td></tr>
<tr><td>Sin pago (incluye sin movimiento)</td><td>Día 28 del mes siguiente</td><td>Declaraciones por internet cuyo total a pagar es cero</td></tr>
</tbody>
</table>
<p>Para el plazo del día 20, el SII exige las dos condiciones a la vez: <strong>declarar y pagar a través de sii.cl</strong> y estar en uno de esos dos grupos de emisores electrónicos. El SII también admite en este grupo a quienes, por su actividad, no están obligados a emitir documentación tributaria. Si pagas en un banco con formulario en papel, o no eres facturador electrónico, tu plazo es el día 12 aunque declares por internet.</p>
<p>El día 28 aplica a la declaración <strong>sin pago</strong>: aquella en que el código 91 (total a pagar dentro del plazo) queda en cero. Eso pasa cuando el crédito fiscal del mes cubre todo el débito y no hay otros impuestos, o cuando el mes fue <strong>sin movimiento</strong>. El SII aclara que la declaración sin movimiento se presenta solo de forma electrónica.</p>

<h2>Cuando el plazo cae en fin de semana o feriado</h2>
<p>El artículo 36 del <a href="https://www.bcn.cl/leychile/navegar?idNorma=6374" target="_blank" rel="noopener">Código Tributario</a> dispone que si el plazo de declaración y pago vence en día feriado, sábado o el 31 de diciembre, se prorroga hasta el <strong>primer día hábil siguiente</strong>. Por eso las fechas reales del calendario del SII no siempre coinciden con el 12 o el 20. En 2027, por ejemplo, el plazo general para el IVA de mayo pasa al lunes 14 de junio, porque el 12 es sábado, y el del día 20 pasa al martes 22, porque el 20 es domingo y el 21 es feriado. Según el SII, esta prórroga aplica a las declaraciones con pago: el día 28 de las declaraciones sin pago se mantiene aunque caiga en fin de semana.</p>
<p>Hay un matiz: esa prórroga no cuenta para calcular los reajustes. Si no pagas dentro del plazo prorrogado, el reajuste se determina como si el vencimiento hubiera sido el día original (artículo 53 del mismo código).</p>

<h2 id="calendario-2027">Calendario de pago del IVA 2027, mes a mes</h2>
<p>Busca el mes de tus ventas en la primera columna y luego tu caso.</p>
<div class="table-responsive"><table>
<thead><tr><th>IVA del mes</th><th>Regla general, con pago</th><th>Pago en sii.cl, si cumples los requisitos</th><th>Sin pago</th></tr></thead>
<tbody>
<tr><td>Noviembre 2026</td><td>Lunes 14 de diciembre</td><td>Lunes 21 de diciembre (ampliado al martes 22)</td><td>Lunes 28 de diciembre</td></tr>
<tr><td>Diciembre 2026</td><td>Martes 12 de enero</td><td>Miércoles 20 de enero</td><td>Jueves 28 de enero</td></tr>
<tr><td>Enero 2027</td><td>Viernes 12 de febrero</td><td>Lunes 22 de febrero</td><td>Domingo 28 de febrero</td></tr>
<tr><td>Febrero 2027</td><td>Viernes 12 de marzo</td><td>Lunes 22 de marzo</td><td>Domingo 28 de marzo</td></tr>
<tr><td>Marzo 2027</td><td>Lunes 12 de abril</td><td>Martes 20 de abril</td><td>Miércoles 28 de abril</td></tr>
<tr><td>Abril 2027</td><td>Miércoles 12 de mayo</td><td>Jueves 20 de mayo</td><td>Viernes 28 de mayo</td></tr>
<tr><td>Mayo 2027</td><td>Lunes 14 de junio</td><td>Martes 22 de junio</td><td>Lunes 28 de junio</td></tr>
<tr><td>Junio 2027</td><td>Lunes 12 de julio</td><td>Martes 20 de julio</td><td>Miércoles 28 de julio</td></tr>
<tr><td>Julio 2027</td><td>Jueves 12 de agosto</td><td>Viernes 20 de agosto</td><td>Sábado 28 de agosto</td></tr>
<tr><td>Agosto 2027</td><td>Lunes 13 de septiembre</td><td>Lunes 20 de septiembre</td><td>Martes 28 de septiembre</td></tr>
<tr><td>Septiembre 2027</td><td>Martes 12 de octubre</td><td>Miércoles 20 de octubre</td><td>Jueves 28 de octubre</td></tr>
<tr><td>Octubre 2027</td><td>Viernes 12 de noviembre</td><td>Lunes 22 de noviembre</td><td>Domingo 28 de noviembre</td></tr>
<tr><td>Noviembre 2027</td><td>Lunes 13 de diciembre</td><td>Lunes 20 de diciembre</td><td>Martes 28 de diciembre</td></tr>
</tbody>
</table></div>
<p>Las fechas de diciembre de 2026 son las del calendario del SII. El 25 de diciembre de 2026 el SII todavía no cargaba 2027, así que las demás salen de la regla legal: día 12, 20 o 28, y si un plazo con pago cae en sábado, domingo o feriado, pasa al primer día hábil. Por eso el IVA de enero vence el lunes 22 de febrero, ya que el 20 es sábado. El plazo del 22 de junio supone que el lunes 21 es feriado por el Día Nacional de los Pueblos Indígenas. Confirma en el calendario oficial antes de pagar.</p>
<p>Si pagas con mandato, es decir, con cargo automático en tu cuenta (PEC), hazlo un día antes: en 2026 el SII fijó ese vencimiento el día anterior a cada fecha con pago.</p>

<h2>Qué se declara en el Formulario 29</h2>
<p>Aunque se le conoce como "la declaración del IVA", el F29 es más amplio. Según la <a href="https://www.sii.cl/pagina/iva/guia_f29.htm" target="_blank" rel="noopener">guía del Formulario 29 del SII</a>, en él se declaran y pagan mensualmente:</p>
<ul>
<li><strong>IVA:</strong> el débito fiscal de tus ventas y servicios menos el crédito fiscal de tus compras con factura.</li>
<li><strong>PPM:</strong> los pagos provisionales mensuales, un abono anticipado al impuesto a la renta que se liquida en la Operación Renta de abril.</li>
<li><strong>Retenciones:</strong> por ejemplo, el impuesto único de segunda categoría retenido a trabajadores y las retenciones de boletas de honorarios recibidas.</li>
<li><strong>Otros impuestos mensuales</strong> que correspondan a la actividad, como impuestos adicionales a ciertos productos.</li>
</ul>
<p>Si emites documentos electrónicos, el SII muestra una propuesta de F29 armada con tus facturas y boletas registradas. Sirve como punto de partida, pero la responsabilidad de revisar que esté completa, por ejemplo con compras pendientes de aceptar en el Registro de Compras, sigue siendo tuya.</p>

<h2>Cómo se calcula el IVA a pagar</h2>
<p>El IVA es de 19% sobre el valor neto. Lo que pagas en el F29 es la diferencia entre el IVA que cobraste y el que pagaste a proveedores. Un ejemplo con montos redondos para un mes:</p>
<table>
<thead><tr><th>Concepto</th><th>Neto</th><th>IVA 19%</th></tr></thead>
<tbody>
<tr><td>Ventas con factura y boleta</td><td>$5.000.000</td><td>$950.000 (débito fiscal)</td></tr>
<tr><td>Compras con factura</td><td>$3.000.000</td><td>$570.000 (crédito fiscal)</td></tr>
<tr><td><strong>IVA a pagar</strong></td><td></td><td><strong>$380.000</strong></td></tr>
</tbody>
</table>
<p>Si el crédito supera al débito, no hay IVA a pagar y el saldo queda como remanente de crédito fiscal para el mes siguiente. Para separar el neto del IVA en cada documento puedes usar la <a href="/calculadoras/calculadora-iva">calculadora de IVA</a>, que convierte montos netos a brutos y al revés.</p>

<h2>El PPM dentro del F29</h2>
<p>El PPM se calcula aplicando una tasa sobre los <strong>ingresos brutos del mes sin IVA</strong>. Así lo indica la <a href="https://www.sii.cl/preguntas_frecuentes/impuestos_mensuales/001_130_1908.htm" target="_blank" rel="noopener">pregunta frecuente del SII sobre la base del PPM</a>, que remite al artículo 29 de la Ley sobre Impuesto a la Renta. En el ejemplo anterior, la base sería $5.000.000, no $5.950.000.</p>
<p>La tasa depende de tu régimen tributario y de tu historial: para la mayoría de las empresas el SII la recalcula según el impuesto del año anterior, y la que te corresponde aparece en la propuesta de F29. Si tu tasa fuera, por ejemplo, 1%, el PPM del mes sería $50.000 y el total del F29 sumaría $430.000. Para el F29, la cuenta mensual es directa: ventas netas del mes por tu tasa. La <a href="/calculadoras/calculadora-ppm">calculadora de PPM</a> sirve para una estimación anual por tipo de actividad, con tasas de referencia; la tasa exacta de tu empresa es la de tu propuesta F29.</p>
<p>Los trabajadores independientes que emiten boletas de honorarios sin retención (porque el cliente es una persona natural) también enteran su pago provisional en el F29, con la misma tasa de la retención vigente. Para las boletas emitidas desde el 1 de enero de 2027 esa tasa es ${tasaHonorarios(getRetencionHonorarios(2027))}; durante 2026 fue 15,25%, según el calendario de la Ley 21.133. Revisa el <a href="/blog/boleta-honorarios-retencion-15-25-2026">calendario de retención de honorarios y el cambio de 2027</a> y estima tu bruto o líquido con la <a href="/calculadoras/calculadora-boleta-honorarios">calculadora de boleta de honorarios</a>, seleccionando el año de emisión.</p>

<h2>Qué pasa si declaras o pagas atrasado</h2>
<p>El Código Tributario fija tres costos que se suman al impuesto:</p>
<ol>
<li><strong>Reajuste por IPC</strong> (artículo 53): el impuesto se actualiza según la variación del IPC. Si pagas fuera de plazo pero dentro del mismo mes calendario del vencimiento, no hay reajuste.</li>
<li><strong>Interés penal por mora</strong> (artículo 53): se calcula por cada día de retraso sobre el monto reajustado. El SII publica la tasa vigente en su sección de <a href="https://www.sii.cl/valores_y_fechas/index_valores_y_fechas.html" target="_blank" rel="noopener">valores y fechas</a>.</li>
<li><strong>Multa</strong> (artículo 97): para el IVA y otros impuestos de retención o recargo, el retardo en enterarlos se sanciona con 10% de lo adeudado, que aumenta 2% por cada mes o fracción de mes de retardo, con un máximo de 30% (N° 11). Si el atraso es solo en presentar una declaración que es base de un impuesto, la multa es de 10% hasta los 5 meses y luego sube 2% por mes, también con tope de 30% (N° 2).</li>
</ol>
<p>En el ejemplo de $380.000 de IVA, la multa base por atraso sería de $38.000 antes de reajuste e intereses, y podría llegar a $114.000 si el retardo se prolonga. Atrasarse con un F29 sin pago o sin movimiento tiene una multa distinta, de una UTM a una UTA, porque no hay impuesto inmediato que pagar.</p>

<h2>Checklist antes de presentar el F29</h2>
<ol>
<li><strong>Identifica tu plazo:</strong> día 12, día 20 o día 28, según si pagas en sii.cl, si eres emisor electrónico y si hay monto a pagar.</li>
<li><strong>Revisa el calendario del SII</strong> del mes: si tu fecha con pago (día 12 o día 20) cae en fin de semana o feriado, se corre al día hábil siguiente. El día 28 sin pago no se corre: en febrero de 2027 vence el domingo 28.</li>
<li><strong>Cuadra ventas y compras</strong> con el Registro de Compras y Ventas; acepta o reclama las facturas recibidas que falten.</li>
<li><strong>Calcula el IVA</strong> neto contra bruto con la <a href="/calculadoras/calculadora-iva">calculadora de IVA</a> y verifica el remanente del mes anterior.</li>
<li><strong>Calcula el PPM</strong> multiplicando las ventas netas del mes, sin IVA, por la tasa de tu propuesta F29; para una estimación anual usa la <a href="/calculadoras/calculadora-ppm">calculadora de PPM</a>.</li>
<li><strong>Declara aunque no haya movimiento</strong>: un mes en cero también se presenta, a más tardar el día 28.</li>
</ol>
<p>El F29 no exige grandes cálculos, pero sí orden: la mayoría de los recargos aparecen por confundir el día 20 con un plazo que aplica a todos, o por olvidar declarar un mes sin ventas. Conocer cuál de las tres fechas te corresponde evita multas que, en un mes normal, pueden ser más altas que el costo de un contador.</p>
<p>Para el panorama completo de IVA, boletas y PPM revisa la <a href="/guias/iva-boleta-honorarios-chile">guía de IVA y boleta de honorarios</a> y la <a href="/blog/guia-iva-chile-2026">guía del IVA en Chile 2026</a>.</p>

<aside class="callout callout--warning"><span class="callout__icon" aria-hidden="true">⚠️</span><div class="callout__body"><strong>Importante</strong><p>Este artículo es informativo y no reemplaza la asesoría de un contador. Las fechas pueden cambiar por resolución del SII o por feriados; confirma siempre en el calendario oficial antes de declarar.</p></div></aside>

<h2>Fuentes consultadas</h2>
<p>Fechas revisadas el 25 de diciembre de 2026 y el resto del contenido, el 18 de noviembre, con la <a href="https://www.sii.cl/preguntas_frecuentes/impuestos_mensuales/001_130_1060.htm" target="_blank" rel="noopener">pregunta frecuente del SII sobre plazos de IVA</a>, el <a href="https://misii.sii.cl/cgi_calendario/calendario.cgi" target="_blank" rel="noopener">calendario de IVA (PPM) del SII</a>, la <a href="https://www.sii.cl/pagina/iva/guia_f29.htm" target="_blank" rel="noopener">guía del Formulario 29</a>, la <a href="https://www.sii.cl/preguntas_frecuentes/impuestos_mensuales/001_130_1908.htm" target="_blank" rel="noopener">pregunta frecuente sobre la base del PPM</a> y el <a href="https://www.bcn.cl/leychile/navegar?idNorma=6374" target="_blank" rel="noopener">Código Tributario en Ley Chile</a> (artículos 36, 53 y 97).</p>`,
  },
  // #38 — Satélite de familia: referencias legales, no pensión sugerida.
  {
    slug: 'pension-alimenticia-2026-ejemplo-calculo',
    title: 'Pensión alimenticia 2027: ejemplo de cálculo en UTM',
    description:
      'Ejemplo con dos menores y sueldo de $1.000.000: piso del IMM, límite general del 50%, vigencia 2026 y diferencias con una pensión fijada en UTM.',
    date: '2026-11-19',
    updatedAt: '2026-12-30',
    category: 'familia',
    readingTime: 9,
    keywords: [
      'pensión alimenticia 2026',
      'mínimo pensión alimenticia',
      'calcular pensión alimenticia',
      'pensión dos hijos',
      'Ley 14.908',
    ],
    relatedCalculators: ['calculadora-pension-alimenticia'],
    relatedGuia: 'familia-pension-alimenticia-chile',
    embedCalculatorId: 'pension-alimenticia',
    sources: [
      {
        label: 'BCN — Ley 14.908, texto refundido en DFL 1 de 2000 (artículos 3, 5, 6 y 7)',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=172986&idParte=8720734',
      },
      {
        label: 'BCN — Ley 19.741, artículo 1 número 3: mínimos del IMM',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=187930',
      },
      {
        label: 'BCN — Ley 21.389, artículo 1: UTM y excepción al límite general',
        url: 'https://www.bcn.cl/leychile/Navegar?idNorma=1168463',
      },
      {
        label: 'BCN — Ley 21.830, artículo 1: IMM desde mayo de 2026',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1225354',
      },
      {
        label: 'Dirección del Trabajo — Valor del ingreso mínimo mensual',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-60141.html',
      },
      {
        label: 'BCN — Ley 21.751, artículo 1: IMM desde enero de 2026',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1214530',
      },
    ],
    faq: [
      {
        question: '¿La pensión alimenticia es el 40% del sueldo?',
        answer:
          'No. Para un menor, el artículo 3 de la Ley 14.908 establece un piso presunto del 40% del ingreso mínimo remuneracional que corresponda según la edad del alimentante, no de su sueldo. Para dos o más menores, la referencia es 30% del IMM por cada uno. El juez puede rebajar el piso si se acredita falta de medios.',
      },
      {
        question: '¿Cuánto da el ejemplo para dos hijos menores en 2026?',
        answer: `Con el IMM usado por la calculadora (${formatCLP(ALIMENTOS_EJEMPLO.ingresoMinimoVigente)}), el piso referencial es ${formatCLP(ALIMENTOS_EJEMPLO.pisoLegalPorHijo)} por menor y ${formatCLP(ALIMENTOS_EJEMPLO.pisoLegalTotal)} en total. Con ingresos hipotéticos de $1.000.000, el límite general es $500.000. Son referencias separadas, no una pensión recomendada ni una resolución judicial.`,
      },
      {
        question: '¿El límite del 50% es absoluto?',
        answer:
          'No. El artículo 7 de la Ley 14.908 permite superarlo por razones fundadas, considerando especialmente el interés superior del niño, niña o adolescente y un reparto equitativo entre todos los alimentarios. La calculadora muestra el límite general, pero no decide si corresponde una excepción.',
      },
      {
        question: '¿El piso en pesos reemplaza una pensión fijada en UTM?',
        answer:
          'No. La Ley 21.389 establece que la resolución debe expresar la pensión en UTM. Para cumplir una resolución vigente se debe atender a su monto, período y modalidad de pago; no sustituirla por el piso referencial de este ejemplo.',
      },
    ],
    content: `
<p>Con un ingreso hipotético de <strong>$1.000.000 mensuales y dos hijos menores</strong>, la calculadora muestra un piso legal total referencial de <strong>${formatCLP(ALIMENTOS_EJEMPLO.pisoLegalTotal)}</strong> y un límite general de <strong>${formatCLP(ALIMENTOS_EJEMPLO.limiteGeneralIngresos)}</strong>. No son dos alternativas para escoger ni una recomendación de pago. El primer monto depende del ingreso mínimo mensual (IMM); el segundo, de las rentas declaradas del alimentante. La pensión concreta requiere evaluar las circunstancias de la familia.</p>
<p>Este ejemplo, revisado el <strong>19 de noviembre de 2026</strong>, explica los artículos 3 y 7 de la Ley 14.908 y las modificaciones de la Ley 21.389. Usa las mismas constantes y función que la <a href="/calculadoras/calculadora-pension-alimenticia">calculadora de pensión alimenticia</a>. Está pensado para menores de edad y un alimentante adulto en el tramo general del IMM. No permite deducir cuánto ordenará pagar un tribunal a partir del sueldo solamente.</p>

<h2>Qué ingreso mínimo corresponde usar en 2026</h2>
<p>El año tiene dos valores relevantes. El artículo 1 de la <a href="https://www.bcn.cl/leychile/navegar?idNorma=1214530" target="_blank" rel="noopener">Ley 21.751</a> fijó el IMM en <strong>$539.000 desde el 1 de enero de 2026</strong> para trabajadores mayores de 18 y hasta 65 años. Luego, la <a href="https://www.bcn.cl/leychile/navegar?idNorma=1225354" target="_blank" rel="noopener">Ley 21.830</a> lo elevó a <strong>$553.553 a contar del 1 de mayo de 2026</strong>, valor corroborado por la <a href="https://www.dt.gob.cl/portal/1628/w3-article-60141.html" target="_blank" rel="noopener">Dirección del Trabajo</a>. Por eso no corresponde aplicar el monto de enero a todo el año.</p>
<p>El desarrollo numérico de este artículo corresponde al tramo que comienza en mayo de 2026: la calculadora utiliza ${formatCLP(ALIMENTOS_EJEMPLO.ingresoMinimoVigente)}, desde el ${formatFechaLarga(INGRESO_MINIMO.vigente_desde)} según la Ley ${INGRESO_MINIMO.ley}. La Ley 21.830 contempla otro reajuste a partir de enero de 2027; estas cifras no deben proyectarse como montos de ese año. Si revisas un período anterior, primero identifica el IMM que regía entonces.</p>
<p>La edad que importa para elegir el ingreso mínimo remuneracional es la del <strong>alimentante</strong>, es decir, quien debe dar alimentos. La ley contempla un valor distinto para menores de 18 y mayores de 65 años. El simulador usa el tramo general y no solicita la edad: si tu situación está fuera de ese tramo, el ejemplo no representa el piso aplicable a tu caso. Tampoco corresponde usar el ingreso mínimo para fines no remuneracionales como base de este cálculo.</p>

<h2>El mínimo no es un porcentaje del sueldo del padre o madre</h2>
<p>El artículo 3 de la Ley 14.908 presume que el padre o madre tiene medios para otorgar alimentos a un menor. Sobre esa presunción establece el mínimo del <strong>40% del ingreso mínimo remuneracional para un menor</strong> y del <strong>30% del mismo ingreso por cada menor cuando son dos o más</strong>. La regla está documentada en el <a href="https://www.bcn.cl/leychile/navegar?idNorma=187930" target="_blank" rel="noopener">artículo 1 número 3 de la Ley 19.741</a>, que reemplazó ese artículo.</p>
<p>La distinción cambia la cuenta. Un sueldo más alto no modifica por sí solo ese piso basado en el IMM; sí puede ser relevante al evaluar la capacidad económica y el monto concreto de la pensión. Del mismo modo, que el piso sea una referencia legal no significa que satisfaga todas las necesidades del niño o niña. No es una tarifa que permita dar por resuelta la discusión sobre alimentación, vivienda, salud o educación.</p>
<p>Además, el propio artículo 3 admite que el juez rebaje prudencialmente el mínimo si el alimentante justifica que carece de medios para pagarlo. No basta con seleccionar un sueldo bajo en una calculadora: acreditar esa situación y resolver sus consecuencias corresponde al procedimiento judicial. El resultado del simulador conserva esa advertencia en lugar de presentar una cifra como obligación definitiva.</p>

<h2>Ejemplo paso a paso: sueldo de $1.000.000 y dos menores</h2>
<p>Supongamos un padre o madre dentro del tramo general de edad del IMM, con sueldo bruto mensual de <strong>$1.000.000</strong>, sin otros ingresos declarados y con <strong>dos hijos menores</strong>. El sueldo y la composición familiar son supuestos didácticos, no datos estadísticos ni exigencias legales. Para reproducirlos, ingresa ese sueldo, indica dos menores y responde que no existen otros ingresos en el simulador.</p>
<div class="numeric-example"><div class="numeric-example__title">Referencias para dos menores, con el IMM desde mayo de 2026</div><ol>
<li><strong>Identificar la base:</strong> IMM de ${formatCLP(ALIMENTOS_EJEMPLO.ingresoMinimoVigente)}, no el sueldo de $1.000.000.</li>
<li><strong>Elegir el porcentaje:</strong> al ser dos menores, corresponde el ${ALIMENTOS_EJEMPLO.porcentajeMinimoPorHijo}% del IMM por cada uno.</li>
<li><strong>Calcular por menor:</strong> ${formatCLP(ALIMENTOS_EJEMPLO.ingresoMinimoVigente)} × 0,30 = $166.065,90; redondeado al peso, ${formatCLP(ALIMENTOS_EJEMPLO.pisoLegalPorHijo)}.</li>
<li><strong>Calcular el total:</strong> $166.065,90 × 2 = $332.131,80; redondeado al peso, ${formatCLP(ALIMENTOS_EJEMPLO.pisoLegalTotal)}.</li>
<li><strong>Comparar separadamente las rentas:</strong> $1.000.000 × 0,50 = ${formatCLP(ALIMENTOS_EJEMPLO.limiteGeneralIngresos)} como límite general.</li>
</ol><span class="total">Piso total referencial: ${formatCLP(ALIMENTOS_EJEMPLO.pisoLegalTotal)}</span></div>
<p>La función calcula primero con decimales y redondea cada resultado mostrado al peso más cercano. No suma montos ya redondeados para obtener el total: multiplica el piso sin redondear por el número de menores. En este caso ambos caminos coinciden al peso, pero la precisión explica por qué conviene comparar las salidas de la herramienta y no reconstruirlas desde una captura parcial.</p>
<p>El piso total del ejemplo queda bajo el límite general. Esa comparación no demuestra que cualquier cifra situada entre ambos montos sea adecuada, ni que deba fijarse exactamente el mínimo. Faltan antecedentes sobre necesidades y capacidad económica de las partes. La utilidad del ejercicio es separar dos referencias que suelen confundirse al intentar hacer el cálculo con una sola multiplicación del sueldo.</p>

<h2>Qué cambia si hay un solo menor</h2>
<p>Si mantienes el mismo ingreso hipotético, pero seleccionas un menor, la base sigue siendo el IMM y cambia el porcentaje a 40%. La operación es ${formatCLP(ALIMENTOS_UN_MENOR.ingresoMinimoVigente)} × 0,40 = $221.421,20, que el simulador presenta como <strong>${formatCLP(ALIMENTOS_UN_MENOR.pisoLegalTotal)}</strong>. El límite general continúa en ${formatCLP(ALIMENTOS_UN_MENOR.limiteGeneralIngresos)}, porque las rentas declaradas no cambiaron.</p>
<p>No corresponde calcular el primer hijo al 40% y agregar el segundo al 30%. Para dos o más menores, la referencia del artículo 3 es 30% por cada uno. Tampoco sería correcto tomar el piso correspondiente a un menor y dividirlo entre hermanos: eso usaría una regla distinta de la que aplica la ley y de la implementada en la calculadora.</p>

<h2>El 50% de las rentas es un límite general con excepciones</h2>
<p>El <a href="https://www.bcn.cl/leychile/navegar?idNorma=172986&idParte=8720735" target="_blank" rel="noopener">artículo 7 de la Ley 14.908</a> establece el límite general de la mitad de las rentas del alimentante. La <a href="https://www.bcn.cl/leychile/Navegar?idNorma=1168463" target="_blank" rel="noopener">Ley 21.389, artículo 1 número 6</a>, incorporó la posibilidad de superarlo por razones fundadas, atendiendo especialmente al interés superior del niño, niña o adolescente y al reparto equitativo entre todos los alimentarios.</p>
<p>Para ver por qué no debe tratarse como un recorte automático, cambia solamente el ingreso hipotético a <strong>$300.000</strong> y conserva los dos menores. El piso del IMM sigue siendo ${formatCLP(ALIMENTOS_BAJOS_INGRESOS.pisoLegalTotal)}, pero la mitad de los ingresos baja a <strong>${formatCLP(ALIMENTOS_BAJOS_INGRESOS.limiteGeneralIngresos)}</strong>. La herramienta advierte que el piso supera el límite general y que se requiere evaluación judicial de capacidad de pago.</p>
<p>La calculadora no reemplaza entonces el piso por el límite, ni ordena pagar ambos, ni decide cuál excepción procede. La tensión entre las referencias requiere antecedentes y una decisión fundada. Por eso una persona con ingresos bajos no debería interpretar el resultado como autorización para rebajar unilateralmente una pensión ya fijada, y quien recibe alimentos tampoco debería leer el piso como garantía de una resolución idéntica en todos los casos.</p>

<h2>Qué ingresos y antecedentes quedan fuera del ejercicio</h2>
<p>El simulador suma el sueldo bruto y el otro ingreso que declares si marcas esa opción. No verifica documentos, no calcula descuentos previsionales y no determina judicialmente qué partidas integran las rentas. En este ejercicio no hay otros ingresos, por lo que la suma coincide con el sueldo ingresado. Si existen arriendos, honorarios u otras entradas, el antecedente debe ser revisado y no omitido solo porque el ejemplo sea más sencillo sin él.</p>
<p>El artículo 5 de la Ley 14.908 contempla antecedentes para determinar patrimonio y capacidad económica; la Ley 21.389 amplió las posibilidades de obtener información de organismos públicos y privados. Esa revisión documental es distinta de completar un formulario. Como preparación práctica, reúne tus liquidaciones, antecedentes tributarios y respaldo de ingresos, junto con los comprobantes de los gastos que necesites explicar. La calculadora ayuda a ordenar la conversación, no a sustituir esa prueba.</p>

<h2>Una pensión fijada en UTM no se paga recalculando este piso</h2>
<p>La Ley 21.389 modificó los artículos 3 y 6 para que la resolución exprese la pensión en <strong>unidades tributarias mensuales (UTM)</strong> y disponga su pago mensual y anticipado. También exige señalar el período de pago y especificar las circunstancias económicas consideradas y la proporción de contribución a gastos extraordinarios. Esas condiciones no aparecen resueltas en el ejemplo, que solo entrega referencias en pesos.</p>
<p>Si ya tienes una resolución, revisa su monto en UTM, las instrucciones de pago y el período correspondiente. No sustituyas esa obligación por el resultado del simulador aunque el IMM haya cambiado. El piso ligado al ingreso mínimo y la expresión de una pensión concreta en UTM cumplen funciones distintas: confundirlos puede llevar a pagar menos de lo debido o a reclamar un monto que no corresponde a lo ordenado.</p>
<p>Antes de usar el resultado, comprueba entonces el período del IMM, la edad del alimentante, cuántos menores comprende la consulta y si declaraste todos los ingresos pertinentes. Conserva por separado las necesidades y antecedentes económicos que el formulario no pregunta. Si el piso supera la mitad de las rentas, o existe una resolución que necesitas modificar, busca orientación jurídica para evaluar tu situación; ninguna salida de esta herramienta modifica por sí misma lo resuelto.</p>

<aside class="callout callout--warning"><div class="callout__body"><strong>Referencia educativa, no asesoría jurídica</strong><p>Los ingresos y casos familiares son hipotéticos. Los mínimos, sus excepciones y el límite general provienen de la normativa citada. El tribunal determina la pensión según los antecedentes del caso; la herramienta no recomienda una suma ni reemplaza una resolución judicial.</p></div></aside>
<h2>Fuentes y fecha de revisión</h2>
<p>Revisión documental: 19 de noviembre de 2026. Se consultaron la Ley 14.908 y las leyes modificatorias 19.741 y 21.389 en BCN para mínimos, capacidad económica, UTM y límite general; las leyes 21.751 y 21.830 para los períodos del IMM de 2026; y la ficha de la Dirección del Trabajo para corroborar el monto desde mayo. Las multiplicaciones y redondeos son elaboración propia, obtenidos con la función de la calculadora a partir de esas reglas.</p>
<p>Para profundizar en el contexto familiar y sus límites, revisa la <a href="/guias/familia-pension-alimenticia-chile">guía de pensión alimenticia y derechos familiares</a> y reproduce tus referencias en la <a href="/calculadoras/calculadora-pension-alimenticia">calculadora de pensión alimenticia</a>.</p>`,
  },
  {
    slug: 'vacaciones-proporcionales-2026-calcular',
    title: 'Vacaciones proporcionales 2027: cómo calcular pago',
    seoTitle: 'Vacaciones proporcionales 2026: cómo calcular días y pago',
    description:
      'Cómo calcular el feriado proporcional al terminar tu contrato en Chile: 1,25 días hábiles por mes, días corridos, remuneración íntegra y ejemplo paso a paso.',
    date: '2026-11-19',
    updatedAt: '2026-12-30',
    category: 'laboral',
    readingTime: 7,
    keywords: [
      'vacaciones proporcionales 2026',
      'feriado proporcional',
      'calcular vacaciones finiquito',
      '1,25 días por mes',
      'remuneración íntegra vacaciones',
    ],
    relatedCalculators: ['calculadora-vacaciones-proporcionales', 'calculadora-finiquito'],
    relatedGuia: 'vacaciones-feriado-legal-chile',
    embedCalculatorId: 'vacaciones-proporcionales',
    faq: [
      {
        question: '¿Cuántos días de vacaciones proporcionales corresponden por mes?',
        answer:
          'En el régimen general de 15 días hábiles anuales, corresponden 1,25 días hábiles por mes trabajado (15 ÷ 12). Según la DT, se consideran también las fracciones de mes y después se suman los sábados, domingos y festivos comprendidos en el período contado desde el día siguiente al término del contrato.',
      },
      {
        question: '¿Me pagan vacaciones proporcionales si renuncio?',
        answer:
          'Sí, como regla general. El artículo 73 contempla la compensación del feriado al dejar la empresa, también por renuncia. Hay una excepción en el artículo 44: en contratos de treinta días o menos, el feriado y demás derechos proporcionales se entienden incluidos en la remuneración convenida; esa regla no rige para prórrogas que, sumadas al período inicial, excedan de sesenta días. Debe distinguirse además el feriado completo pendiente del proporcional desde la contratación o última anualidad.',
      },
      {
        question: '¿Se calculan con el sueldo líquido o con el bruto?',
        answer:
          'La base es la remuneración íntegra definida en el artículo 71, no el sueldo líquido. Con remuneración fija corresponde el sueldo; con remuneración variable, el promedio de los últimos tres meses trabajados; con remuneración mixta, el sueldo más ese promedio variable, según explica la DT.',
      },
      {
        question: '¿Puedo cobrar 1,25 días cada mes sin terminar el contrato?',
        answer:
          'No como sustitución del feriado legal. El artículo 73 establece que el feriado del artículo 67 no puede compensarse en dinero mientras sigue vigente la relación laboral. El factor mensual permite calcular la indemnización proporcional al término del contrato.',
      },
    ],
    sources: [
      {
        label: 'BCN — Código del Trabajo, artículos 67 a 73',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=207436',
      },
      {
        label: 'DT — Cómo se calcula el feriado proporcional',
        url: 'https://dt.gob.cl/portal/1628/w3-article-60200.html',
      },
      {
        label: 'DT — Remuneración íntegra, ORD. 4624',
        url: 'https://www.dt.gob.cl/legislacion/1624/w3-article-107236.html',
      },
      {
        label: 'DT — Feriado progresivo',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-60194.html',
      },
      {
        label: 'DT — Fracciones de día, ORD. 826/13',
        url: 'https://www.dt.gob.cl/legislacion/1624/w3-article-94453.html',
      },
      {
        label: 'DT — Remuneración fija mensual y divisor 30',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-60221.html',
      },
    ],
    content: `
<p>Las <strong>vacaciones proporcionales</strong> son la indemnización por el feriado que generaste y que debe compensarse cuando termina tu contrato antes de completar la anualidad correspondiente. No son un bono ni días corridos que se acumulen automáticamente cada mes: el <a href="https://www.bcn.cl/leychile/navegar?idNorma=207436" target="_blank" rel="noopener">artículo 73 del Código del Trabajo</a> las vincula al tiempo transcurrido desde la contratación o la última anualidad hasta el término de los servicios.</p>
<p>Esta explicación, revisada al 19 de noviembre de 2026, aborda el régimen del Código del Trabajo y el procedimiento de la Dirección del Trabajo (DT). La pregunta práctica es cómo pasar de los meses trabajados a una suma que puedas contrastar con tu finiquito. No cubre estatutos especiales ni anuncia un cambio de fórmula para 2026: distingue días hábiles, días indemnizables y remuneración íntegra, porque mezclar esas tres cantidades cambia el resultado.</p>

<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">🧮</span><div class="callout__body"><strong>Estima tus vacaciones pendientes</strong><p>Usa la <a href="/calculadoras/calculadora-vacaciones-proporcionales">calculadora de vacaciones proporcionales</a> para estimar días y monto. Contrasta el resultado con tus fechas, liquidaciones y los días inhábiles que efectivamente caen en el período. Revisa antes la excepción del <a href="https://www.bcn.cl/leychile/Navegar?idNorma=207436&amp;idParte=8511902" target="_blank" rel="noopener">artículo 44 para contratos de treinta días o menos</a>, cuyo feriado puede estar incluido en la remuneración convenida.</p><p>La calculadora usa el factor general de 15 días anuales y no permite seleccionar 20 días ni feriado progresivo. Si te corresponden más días, calcula aparte el factor como días anuales ÷ 12 y vuelve a contar los inhábiles; no ajustes solo el monto final.</p></div></aside>

<h2>Qué se paga al terminar el contrato</h2>
<p><strong>Excepción para contratos breves:</strong> el <a href="https://www.bcn.cl/leychile/Navegar?idNorma=207436&amp;idParte=8511902" target="_blank" rel="noopener">artículo 44 del Código del Trabajo</a> dispone que, en contratos de treinta días o menos, se entiende incluido en la remuneración convenida todo lo que corresponde por feriado y demás derechos proporcionales. Esta regla no rige para prórrogas que, sumadas al período inicial, excedan de sesenta días. Antes de calcular un pago separado al término, verifica si tu contrato cae en esta excepción.</p>
<p>El artículo 73 distingue dos situaciones: si ya cumpliste los requisitos para el feriado y dejas la empresa, se compensa el descanso pendiente; si el contrato termina antes de completar el año que da derecho al feriado, corresponde la indemnización proporcional. Por eso, si llevas más de un año, no se calcula todo desde cero: separa las anualidades pendientes del período proporcional posterior a la última anualidad.</p>
<p>La regla no depende de que exista un despido: el mismo artículo habla de dejar de pertenecer a la empresa por cualquier circunstancia. Una renuncia no elimina este concepto. Tampoco debe confundirse con la indemnización por años de servicio: son partidas distintas que conviene revisar por separado en la <a href="/calculadoras/calculadora-finiquito">calculadora de finiquito</a>.</p>

<h2>De 15 días al año a 1,25 días por mes</h2>
<p>El régimen general del <a href="https://www.bcn.cl/leychile/navegar?idNorma=207436" target="_blank" rel="noopener">artículo 67</a> contempla 15 días hábiles de feriado anual con remuneración íntegra. No es una regla universal: el mismo artículo establece 20 días hábiles para quienes prestan servicios en las regiones de Magallanes y de Aysén y en la provincia de Palena. Verifica tu régimen antes de usar el factor general.</p>
<p>Según el <a href="https://dt.gob.cl/portal/1628/w3-article-60200.html" target="_blank" rel="noopener">procedimiento oficial de la Dirección del Trabajo</a>, primero se divide el feriado anual que corresponde por los 12 meses del año. En el caso general: <strong>15 ÷ 12 = 1,25 días hábiles por mes trabajado</strong>. Para fracciones de mes, la DT utiliza 1,25 ÷ 30, equivalente a aproximadamente 0,04167 días hábiles por día.</p>
<ol class="steps">
<li><strong>Identifica el período:</strong> desde la contratación o desde la última anualidad hasta el término del contrato.</li>
<li><strong>Calcula los días hábiles:</strong> multiplica 1,25 por los meses y agrega la fracción correspondiente a los días adicionales.</li>
<li><strong>Lleva el resultado al calendario:</strong> cuenta desde el día siguiente al término y agrega los inhábiles comprendidos en el período.</li>
<li><strong>Valoriza:</strong> multiplica los días indemnizables por el valor diario de la remuneración íntegra.</li>
</ol>

<h2>Por qué se agregan sábados, domingos y festivos</h2>
<p>Los 1,25 días son <strong>hábiles, no corridos</strong>. El artículo 69 considera siempre inhábil el sábado para efectos del feriado. La DT indica que, al proyectar los días hábiles desde el día siguiente al término del contrato, deben agregarse los sábados, domingos y festivos incluidos en ese lapso. No sirve aplicar un multiplicador fijo para todos los casos: las fechas cambian el resultado.</p>
<p>También importan los decimales. El <a href="https://www.dt.gob.cl/legislacion/1624/w3-article-94453.html" target="_blank" rel="noopener">dictamen 826/13 de la DT</a> aclara que, si queda una fracción después del último día hábil anterior a un fin de semana o festivo, esa fracción pasa al siguiente día hábil y los inhábiles intermedios se incluyen en el pago. Redondear antes de contar puede dejar fuera parte de la indemnización.</p>

<h2>Base de cálculo: última remuneración íntegra</h2>
<p>Para valorizar el feriado al término del contrato, usa la última remuneración íntegra que corresponda conforme al <a href="https://www.bcn.cl/leychile/navegar?idNorma=207436" target="_blank" rel="noopener">artículo 71</a>. No equivale necesariamente al total de la última liquidación ni al líquido depositado. La <a href="https://www.dt.gob.cl/legislacion/1624/w3-article-107236.html" target="_blank" rel="noopener">DT distingue según el sistema de remuneraciones</a>:</p>
<ul>
<li><strong>Fija:</strong> la remuneración íntegra está constituida por el sueldo.</li>
<li><strong>Variable:</strong> corresponde al promedio de lo ganado en los últimos tres meses trabajados.</li>
<li><strong>Mixta:</strong> se suma el sueldo al promedio de las remuneraciones variables de esos tres meses.</li>
</ul>
<p>El artículo 71 también contempla la remuneración del artículo 45 cuando corresponda. Si existen comisiones diferidas u otros beneficios, revisa su tratamiento y evita duplicarlos con el promedio: la DT explica esos casos en el mismo pronunciamiento. Para una remuneración fija mensual, el <a href="https://www.dt.gob.cl/portal/1628/w3-article-60221.html" target="_blank" rel="noopener">criterio de remuneración diaria de la DT</a> utiliza el divisor 30, aunque el mes tenga otra cantidad de días.</p>

<h2>Ejemplo paso a paso: días hábiles y monto</h2>
<p>Para no atribuir feriados sin verificar al calendario 2026, tomemos el <strong>ejemplo histórico publicado por la DT</strong> en su <a href="https://dt.gob.cl/portal/1628/w3-article-60200.html" target="_blank" rel="noopener">respuesta sobre feriado proporcional</a>: ingreso el 15 de marzo de 2021 y término el 17 de noviembre de 2021. Son 8 meses y 2 días. Agregamos como supuesto ilustrativo un sueldo fijo mensual de $900.000, sin otras partidas ni feriado progresivo.</p>
<div class="numeric-example">
<p><strong>1. Meses:</strong> 8 × 1,25 = 10 días hábiles.</p>
<p><strong>2. Fracción:</strong> 2 × (1,25 ÷ 30) = 0,08333 días hábiles aproximadamente.</p>
<p><strong>3. Calendario:</strong> desde el 18 de noviembre hasta el 2 de diciembre de 2021, la DT contabiliza 4 días inhábiles. El total es 14,08333 días indemnizables aproximadamente.</p>
<p><strong>4. Valor diario supuesto:</strong> $900.000 ÷ 30 = $30.000.</p>
<p><strong>5. Pago ilustrativo:</strong> (10 + 2 × 1,25 ÷ 30 + 4) × $30.000 = <strong>$422.500</strong>.</p>
</div>
<p>La DT presenta los días con dos decimales; aquí conservamos la precisión hasta el monto final. Los $900.000 no son un sueldo mínimo ni una cifra legal de 2026: son un supuesto para mostrar la operación. Para un término de contrato en 2026, hay que rehacer el conteo con las fechas y festivos aplicables, no copiar los cuatro inhábiles de este ejemplo.</p>

<h2>¿Qué cambia si tienes feriado progresivo?</h2>
<p>El <a href="https://www.bcn.cl/leychile/navegar?idNorma=207436" target="_blank" rel="noopener">artículo 68</a> reconoce un día adicional por cada tres nuevos años de trabajo a quien tenga diez años trabajados, continuos o no; solo pueden hacerse valer hasta diez años con empleadores anteriores. La <a href="https://www.dt.gob.cl/portal/1628/w3-article-60194.html" target="_blank" rel="noopener">DT explica que los tres nuevos años deben cumplirse con el actual empleador</a>.</p>
<p>Si ese derecho ya corresponde, el procedimiento de la DT incluye los días progresivos en el feriado anual antes de dividir por 12. No se mantiene automáticamente el factor 1,25. Revisa la antigüedad acreditada y el régimen aplicable antes de calcular; cambiar de empleador no conserva los días progresivos del trabajo anterior, según la misma respuesta oficial.</p>
<p>La calculadora incrustada mantiene el factor general de 15 ÷ 12 y no incorpora automáticamente los días progresivos. Para tu revisión, reemplaza ese factor por el total de días anuales que te corresponda dividido por 12 y proyecta nuevamente el período en el calendario conforme al procedimiento de la DT.</p>

<h2>Qué revisar antes de aceptar el cálculo</h2>
<p>Empieza por reconstruir el saldo, no por multiplicar el sueldo. En una hoja separa las vacaciones ya utilizadas, las anualidades completas pendientes y el tramo desde la última anualidad hasta la separación. Así puedes identificar qué parte de la propuesta corresponde a cada período. Si el documento solo trae una suma bajo el título “vacaciones”, pide el detalle de fechas, días y valor diario: sin esa separación no podrás comprobar el procedimiento del artículo 73.</p>
<p>Ten a mano contrato, fecha de ingreso, última anualidad, registro de vacaciones tomadas y liquidaciones. Compara por separado el saldo de feriado completo y el proporcional; después revisa el calendario y la base remuneracional. Los errores habituales son tratar días hábiles como corridos, omitir la fracción de mes o usar solo el sueldo fijo cuando existen variables.</p>
<p>El resultado cero también necesita explicación. Que no queden vacaciones de una anualidad anterior no demuestra por sí solo que el tramo posterior no haya generado feriado proporcional. A la inversa, no agregues nuevamente un descanso ya utilizado. La operación debe partir de un saldo respaldado por registros y de las fechas pertinentes; la fórmula mensual de la DT no permite conocer, por sí sola, cuántos días tomaste.</p>
<p>Para revisar el calendario, marca primero el día siguiente al término. Recorre los días hábiles hasta consumir el saldo y conserva las fracciones. Luego identifica los sábados, domingos y festivos intermedios. Este orden reproduce el <a href="https://www.dt.gob.cl/legislacion/1624/w3-article-94453.html" target="_blank" rel="noopener">criterio del dictamen 826/13</a>; partir del total en pesos e intentar deducir después cuántos días representa puede esconder un error de conteo.</p>

<h2>Cómo revisar comisiones sin usar solo la última liquidación</h2>
<p>La explicación general del promedio supone al menos tres meses trabajados. Para el caso específico de remuneración mixta con dos meses completos de trabajo durante los cuales se generaron variables, el <a href="https://www.dt.gob.cl/legislacion/1624/w3-article-103857.html" target="_blank" rel="noopener">ORD. 3343/49 de la DT</a> indica sumar las variables percibidas en ese período y dividirlas por 60 para obtener su valor diario; se multiplica por los días a compensar y se añade la proporción correspondiente al sueldo base. Para otros períodos inferiores a tres meses, consulta a la DT con tus liquidaciones: no extiendas automáticamente esa regla a casos distintos.</p>
<p>El promedio de variables merece una comprobación propia. Como ejercicio hipotético de remuneración mixta, considera un sueldo de $600.000 y remuneraciones variables de $180.000, $240.000 y $300.000 en los últimos tres meses trabajados. El promedio variable es ($180.000 + $240.000 + $300.000) ÷ 3 = $240.000. La suma ilustrativa conforme al artículo 71 sería $840.000, antes de revisar otros conceptos que pudieran corresponder.</p>
<p>Usar solamente los $300.000 del último mes daría una base distinta. Usar solamente el sueldo de $600.000 dejaría fuera el promedio. Ninguna de esas dos operaciones aplica la regla de remuneración mixta descrita por la <a href="https://www.dt.gob.cl/legislacion/1624/w3-article-107236.html" target="_blank" rel="noopener">DT en el ORD. 4624</a>. Las cifras de este ejercicio son supuestas y no describen un caso real ni fijan una base mínima.</p>
<p>La palabra “trabajados” también importa: la fuente no indica simplemente tomar los tres últimos depósitos bancarios. Reúne las liquidaciones y verifica a qué período corresponde cada comisión. Si se paga con desfase, el pronunciamiento de la DT distingue el promedio que sustituye las variables durante el feriado de los pagos diferidos devengados anteriormente que no se consideraron en él. No clasifiques un bono solo por el nombre que aparece en la liquidación; revisa cómo está pactado y a qué período pertenece.</p>
<p>Si la diferencia con el empleador está en esa clasificación, conserva ambas operaciones por escrito: qué conceptos incluyó cada una, qué meses promedió y qué saldo de días utilizó. Esa información permite llevar una consulta concreta a la DT, en vez de discutir únicamente un monto final. La calculadora ayuda a ordenar una estimación, pero no resuelve por sí misma una controversia sobre la naturaleza de una remuneración o el registro de un descanso.</p>
<aside class="callout callout--warning"><span class="callout__icon" aria-hidden="true">⚠️</span><div class="callout__body"><strong>Importante</strong><p>Este artículo es informativo y no reemplaza asesoría laboral. La estimación debe ajustarse a tu régimen, remuneraciones y antecedentes. Si hay diferencias en el finiquito, consulta a la Dirección del Trabajo antes de dar por correcto el monto.</p></div></aside>

<h2>Fuentes consultadas</h2>
<p>Contenido revisado el 19 de noviembre de 2026 con el Código del Trabajo en BCN (artículos 67 a 73) y las respuestas y dictámenes de la Dirección del Trabajo enlazados en cada sección. No se utiliza un calendario de festivos 2026 ni se afirma un cambio legal específico para ese año.</p>
<p>Para profundizar, revisa la <a href="/guias/vacaciones-feriado-legal-chile">guía de vacaciones y feriado legal</a> y vuelve a la <a href="/calculadoras/calculadora-vacaciones-proporcionales">calculadora de vacaciones proporcionales</a> con tus antecedentes.</p>`,
  },
  {
    slug: 'apv-2026-simulador-ahorro-tributario',
    title: 'APV 2027: beneficio tributario Régimen A y B (SII)',
    seoTitle: 'APV 2026: beneficio tributario antes del 31 de diciembre', // 56
    description: `Régimen A (bonificación de 15%, tope 6 UTM) o régimen B (rebaja de la base del impuesto, tope 600 UF): cuánto devuelve cada uno según tu tramo, por qué el depósito debe hacerse antes del 31 de diciembre de 2026 y cómo se recupera en la Operación Renta 2027.`,
    seoDescription:
      'APV 2026: depósito antes del 31-12 para la Operación Renta 2027. Régimen A con bonificación de 15% (tope 6 UTM) vs régimen B con rebaja de impuesto (tope 600 UF). Ejemplos por tramo.',
    date: '2026-11-18',
    updatedAt: '2026-12-30',
    category: 'pension',
    readingTime: 9,
    keywords: [
      'apv 2026',
      'apv beneficio tributario',
      'apv 31 de diciembre',
      'apv regimen a o b',
      'tope apv 600 uf',
      'bonificacion fiscal apv',
      'apv devolucion impuestos',
      'apv operacion renta 2027',
    ],
    relatedCalculators: [
      'calculadora-simulador-apv',
      'calculadora-impuesto-segunda-categoria',
      'calculadora-operacion-renta',
      'calculadora-uf-clp',
    ],
    relatedGuia: 'afp-pension-chile',
    embedCalculatorId: 'simulador-apv',
    faq: [
      {
        question:
          '¿Hasta cuándo puedo hacer APV para rebajar impuestos en la Operación Renta 2027?',
        answer:
          'Hasta el 31 de diciembre de 2026. La Ley sobre Impuesto a la Renta (artículo 42 bis) considera los depósitos efectuados en el año calendario, y la Operación Renta de abril de 2027 reliquida el impuesto de 2026. Un depósito hecho el 2 de enero de 2027 ya cuenta para la Operación Renta 2028.',
      },
      {
        question: '¿Cuál es el tope del APV con beneficio tributario?',
        answer:
          'En régimen B, el descuento por planilla tiene un tope de 50 UF mensuales y el total anual, sumando planilla y depósitos directos, no puede superar 600 UF según el valor de la UF al 31 de diciembre. En régimen A la bonificación fiscal es de 15% de lo ahorrado, con un máximo de 6 UTM por año calendario. El artículo 20 L del DL 3.500 dispone que, sumando ambos regímenes, los aportes no pueden exceder 600 UF por año calendario.',
      },
      {
        question: '¿Me conviene el régimen A o el B?',
        answer:
          'Como regla aritmética, si tu tasa marginal del impuesto es menor a 15% (tramo exento, 4%, 8% o 13,5%), la bonificación del régimen A entrega más por cada peso hasta su tope de 6 UTM. Desde el tramo de 23%, la rebaja del régimen B devuelve más. Pero la bonificación del A se recibe al pensionarse, y retirar fondos del B antes de pensionarse paga un impuesto único con recargo, así que también importa si podrías necesitar el dinero.',
      },
      {
        question: '¿Cómo recupero el beneficio si hice el APV directo en la AFP o en un banco?',
        answer:
          'En régimen B, si el aporte no se descontó por planilla, el beneficio se pide en la declaración anual de renta: la institución informa el depósito al SII y la rebaja aparece en el Formulario 22 (en el año tributario 2026 fue el código 765 para dependientes y el 770 para independientes). El resultado es un menor impuesto o una devolución. En régimen A no hay devolución en abril: el SII calcula la bonificación y la Tesorería la deposita en tu cuenta de APV.',
      },
    ],
    sources: [
      {
        label:
          'Superintendencia de Pensiones — Beneficios tributarios y bonificación del Estado (APV y APVC)',
        url: 'https://www.spensiones.cl/portal/institucional/594/w3-article-5795.html',
      },
      {
        label: 'Superintendencia de Pensiones — Ahorro Previsional Voluntario (APV)',
        url: 'https://www.spensiones.cl/portal/institucional/594/w3-propertyvalue-9929.html',
      },
      {
        label: 'SII — Guía Práctica de Declaración de Renta 2026 (APV, págs. 30 a 33)',
        url: 'https://www.sii.cl/servicios_online/renta/guia_practica_renta_2026.pdf',
      },
      {
        label: 'BCN — Ley sobre Impuesto a la Renta (DL 824), artículo 42 bis',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=6368',
      },
      {
        label: 'BCN — DL 3.500, artículos 20 L y 20 O',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=7147',
      },
    ],
    content: `
<p>El <strong>Ahorro Previsional Voluntario (APV)</strong> es el único ahorro para la pensión en que el Estado pone dinero o te cobra menos impuestos el mismo año. Pero el beneficio es por <strong>año calendario</strong>: lo que deposites hasta el <strong>31 de diciembre de 2026</strong> cuenta para la Operación Renta de abril de 2027, y lo que deposites desde el 1 de enero ya queda para la de 2028. Si estabas pensando en hacer un aporte este año, la fecha que importa es esa.</p>
<p>Esta nota explica los dos regímenes tributarios, sus topes, cuánto devuelve cada uno según tu tramo de impuesto y qué hacer antes de fin de año. Las reglas vienen del <a href="https://www.bcn.cl/leychile/navegar?idNorma=6368" target="_blank" rel="noopener">artículo 42 bis de la Ley sobre Impuesto a la Renta</a>, de los <a href="https://www.bcn.cl/leychile/navegar?idNorma=7147" target="_blank" rel="noopener">artículos 20 L y 20 O del DL 3.500</a>, de la <a href="https://www.spensiones.cl/portal/institucional/594/w3-article-5795.html" target="_blank" rel="noopener">Superintendencia de Pensiones</a> y de la <a href="https://www.sii.cl/servicios_online/renta/guia_practica_renta_2026.pdf" target="_blank" rel="noopener">Guía Práctica de Declaración de Renta 2026 del SII</a>, consultadas el 18 de noviembre de 2026.</p>

<h2>Qué es el APV y dónde se contrata</h2>
<p>Según la <a href="https://www.spensiones.cl/portal/institucional/594/w3-propertyvalue-9929.html" target="_blank" rel="noopener">Superintendencia de Pensiones</a>, el APV es un ahorro adicional a la cotización obligatoria de 10% en la AFP, pensado para aumentar la pensión o compensar lagunas. Se puede contratar en una AFP, un banco, una compañía de seguros de vida, una administradora de fondos mutuos, de fondos de inversión, de fondos para la vivienda, una administradora general de fondos o un intermediario de valores, siempre que el plan esté aprobado por la CMF. También existe el <strong>APV Colectivo (APVC)</strong>, que contrata el empleador y se financia con aportes de ambas partes.</p>
<p>El APV no es lo mismo que la <strong>Cuenta 2</strong> (cuenta de ahorro voluntario de la AFP): según la Superintendencia, la Cuenta 2 permite hasta 24 giros al año y no tiene carácter de cotización previsional, así que su tratamiento tributario es distinto.</p>

<h2>Régimen A y régimen B: las dos formas del beneficio</h2>
<p>Al depositar, eliges uno de dos regímenes (artículo 20 L del DL 3.500). Puedes cambiar de régimen para los aportes siguientes, pero cada aporte queda con el régimen que elegiste al hacerlo.</p>
<table>
<thead><tr><th></th><th>Régimen A: bonificación fiscal</th><th>Régimen B: rebaja de impuestos</th></tr></thead>
<tbody>
<tr><td>Qué recibes</td><td>El Estado agrega 15% de lo ahorrado en el año</td><td>El aporte se descuenta de la base del impuesto único o del global complementario</td></tr>
<tr><td>Tope anual</td><td>Bonificación máxima de 6 UTM (UTM vigente al 31 de diciembre del año del ahorro)</td><td>600 UF por año (UF al 31 de diciembre); por planilla, máximo 50 UF al mes</td></tr>
<tr><td>Cuándo se materializa</td><td>La bonificación se deposita en una cuenta aparte y se usa para la pensión</td><td>Cada mes (descuento por planilla) o en la Operación Renta (depósito directo)</td></tr>
<tr><td>Si retiras antes de pensionarte</td><td>El aporte no paga impuesto; la rentabilidad sí, y se devuelve a la Tesorería 15% de lo retirado desde la cuenta de bonificación</td><td>Lo retirado paga un impuesto único con recargo; la institución retiene 15% a cuenta</td></tr>
</tbody>
</table>
<p>El artículo 20 L del DL 3.500 agrega que, sumando ambos regímenes, el total de aportes no puede exceder <strong>600 UF por año calendario</strong>. Con la UF del ${fechaLargaArticulo(UF.fecha_actualizacion)} (${formatCLP(UF.valor)}), 600 UF equivalen a unos <strong>${formatCLP(APV_TOPE_ANUAL_CLP)}</strong> y 50 UF a unos ${formatCLP(APV_TOPE_MENSUAL_CLP)}. El monto exacto se fija con la UF del 31 de diciembre de 2026. Como referencia, el SII calculó el tope del año tributario 2026 en $23.836.776, con la UF del 31 de diciembre de 2025.</p>
<p>La bonificación del régimen A tiene además un límite propio: se calcula sobre el ahorro del año que no supere <strong>diez veces las cotizaciones obligatorias</strong> que hiciste ese mismo año (artículo 20 O del DL 3.500). Con la UTM de ${MESES_ES_CL[Number(UTM.fecha_actualizacion.slice(5, 7)) - 1]} de ${UTM.fecha_actualizacion.slice(0, 4)} (${formatCLP(UTM.valor)}), el tope de 6 UTM es de unos <strong>${formatCLP(APV_BONIFICACION_TOPE_CLP)}</strong>, y para alcanzarlo basta ahorrar 40 UTM en el año, unos ${formatCLP(APV_AHORRO_TOPE_BONIFICACION_CLP)}. Lo que ahorres por sobre eso en régimen A no recibe más bonificación.</p>

<h2>Por qué la fecha es el 31 de diciembre</h2>
<p>El artículo 42 bis de la Ley sobre Impuesto a la Renta mide el beneficio del régimen B por año: el tope anual se calcula con la UF del 31 de diciembre "del año respectivo" y cada depósito se valora con la UF del día en que se hizo. La Operación Renta 2027 reliquida el impuesto de los ingresos de 2026, así que solo entran los aportes hechos entre el 1 de enero y el 31 de diciembre de 2026. Lo mismo ocurre con la bonificación del régimen A, que el DL 3.500 calcula por año calendario.</p>
<p>En 2026 el 31 de diciembre cae jueves. Cada institución tiene sus propios horarios y plazos de abono para transferencias y cargos, y un depósito que la institución registre en enero ya no cuenta para 2026. Si vas a aportar, hazlo con días de margen y guarda el comprobante con la fecha del depósito.</p>

<h3>Por planilla o directo: dos caminos distintos</h3>
<ul>
<li><strong>Por planilla (descuento del empleador):</strong> el empleador rebaja el aporte de la base del impuesto único cada mes, con tope de 50 UF mensuales. El beneficio se ve de inmediato en la liquidación. Para que un aporte cuente en 2026 tiene que descontarse de una remuneración de 2026; si quieres sumar un aporte en diciembre, pregunta a tu empleador si alcanza a la liquidación de ese mes.</li>
<li><strong>Directo en la AFP o institución:</strong> el aporte no cambia tu sueldo mensual. El beneficio se pide en la declaración anual de renta, reliquidando el impuesto. Según el SII, la institución informa el depósito y la rebaja aparece en el Formulario 22; en el año tributario 2026 fue el código 765 para trabajadores dependientes y el código 770 para independientes. Este camino es el que permite aportar a última hora sin pasar por el empleador.</li>
</ul>

<h2>Cuánto devuelve cada régimen según tu tramo</h2>
<p>En el régimen B el beneficio es el impuesto que dejas de pagar: si el aporte no te cambia de tramo, es el aporte multiplicado por tu tasa marginal. En el régimen A es 15% del aporte, hasta el tope. Este es el ejemplo de un depósito directo de <strong>${formatCLP(APV_EJEMPLO_APORTE)}</strong> en 2026, tramo por tramo de la tabla anual del impuesto (artículo 52 de la Ley sobre Impuesto a la Renta, en UTA):</p>
<table>
<thead><tr><th>Renta tributable anual</th><th>Tasa marginal</th><th>Régimen B: menos impuesto</th><th>Régimen A: bonificación</th></tr></thead>
<tbody>
${APV_FILAS_TRAMOS}
</tbody>
</table>
<p>La renta tributable es la remuneración después de descontar cotizaciones de AFP, salud y seguro de cesantía, no el sueldo bruto. Si el aporte te baja de tramo, el beneficio del régimen B es algo menor que el de la tabla, porque parte del aporte rebaja renta que tributaba a una tasa más baja. El SII publica un caso práctico en su guía de renta 2026: un trabajador con $15.600.000 de remuneraciones y un APV directo de $400.000 en régimen B rebajó su base a $15.200.000 y su impuesto anual quedó en $157.368.</p>
<p>La lectura aritmética de la tabla es directa: <strong>con tasa marginal bajo 15%, la bonificación del régimen A entrega más por cada peso</strong> (hasta su tope); <strong>desde el tramo de 23%, el régimen B devuelve más</strong>. En el tramo exento el régimen B no devuelve nada, porque no hay impuesto que rebajar. Esto no es una recomendación: la bonificación del A queda en tu cuenta para la pensión, mientras que la rebaja del B se recibe como menor impuesto o devolución en abril, y retirar el B antes de pensionarte cuesta más.</p>

<h2>Lo que cuesta retirar antes de pensionarte</h2>
<p>El APV se puede retirar, pero el costo depende del régimen:</p>
<ul>
<li><strong>Régimen B:</strong> el monto retirado paga un impuesto único que se declara junto con el global complementario. Su tasa es la tasa efectiva que el retiro agrega a tu impuesto, multiplicada por 1,1 y más 3 puntos porcentuales (artículo 42 bis, número 3). La institución retiene 15% al momento del retiro, a cuenta de ese impuesto.</li>
<li><strong>Régimen A:</strong> el capital que aportaste no paga impuesto al retirarlo, pero la rentabilidad sí, y la institución devuelve a la Tesorería 15% de lo retirado desde la cuenta de bonificación. La institución informa esa rentabilidad al SII para la declaración de renta.</li>
</ul>
<p>Los traspasos entre instituciones no se consideran retiro, así que puedes cambiar de administradora sin perder el beneficio. Antes de un retiro, pide a tu institución el detalle del régimen de cada aporte.</p>

<h2>Checklist antes del 31 de diciembre de 2026</h2>
<ol>
<li><strong>Calcula tu tramo:</strong> estima tu renta tributable anual de 2026 con la <a href="/calculadoras/calculadora-impuesto-segunda-categoria">calculadora de impuesto de segunda categoría</a>.</li>
<li><strong>Elige el régimen</strong> con la regla de la tabla: tasa marginal bajo 15%, el A suele entregar más; desde 23%, el B. Considera si podrías necesitar el dinero antes de pensionarte.</li>
<li><strong>Revisa lo que ya aportaste en 2026</strong> por planilla, para no pasar el tope de 600 UF del régimen B ni ahorrar en el A por sobre lo que da bonificación.</li>
<li><strong>Proyecta el ahorro</strong> con el <a href="/calculadoras/calculadora-simulador-apv">simulador APV</a>: muestra el saldo acumulado con rentabilidad compuesta y el beneficio tributario anual del régimen B. El simulador ubica tu tramo a partir del sueldo bruto, así que su beneficio es una aproximación.</li>
<li><strong>Deposita con margen</strong> antes del 31 de diciembre y guarda el comprobante con la fecha.</li>
<li><strong>En abril de 2027</strong>, revisa que la propuesta del Formulario 22 incluya tu APV directo. Puedes estimar el resultado con la <a href="/calculadoras/calculadora-operacion-renta">calculadora de Operación Renta</a> y prepararte con la <a href="/guias/preparacion-operacion-renta-2027-checklist">guía de Operación Renta 2027</a>.</li>
</ol>
<p>El APV no es urgente para todos: si estás en el tramo exento y podrías necesitar el dinero pronto, una cuenta de ahorro común puede servirte más. Pero si este año ya pagas impuesto y tienes un excedente, depositar antes del 31 de diciembre es la diferencia entre recibir el beneficio en abril de 2027 o esperar un año más.</p>
<p>Para el panorama del sistema de pensiones, la cotización obligatoria y el ahorro voluntario, revisa la <a href="/guias/afp-pension-chile">guía de AFP y pensión en Chile</a>.</p>

<aside class="callout callout--warning"><span class="callout__icon" aria-hidden="true">⚠️</span><div class="callout__body"><strong>Importante</strong><p>Este artículo es informativo y no es asesoría tributaria ni de inversión. Los montos en pesos se calculan con UF y UTM de referencia; los topes reales se fijan con los valores del 31 de diciembre de 2026. La rentabilidad del APV no está garantizada. Antes de un aporte grande o un retiro, confirma el tratamiento con tu institución y el SII.</p></div></aside>

<h2>Fuentes consultadas</h2>
<p>Contenido verificado el 18 de noviembre de 2026 con la página de <a href="https://www.spensiones.cl/portal/institucional/594/w3-article-5795.html" target="_blank" rel="noopener">beneficios tributarios y bonificación del APV de la Superintendencia de Pensiones</a>, la <a href="https://www.spensiones.cl/portal/institucional/594/w3-propertyvalue-9929.html" target="_blank" rel="noopener">ficha del APV de la misma Superintendencia</a>, la <a href="https://www.sii.cl/servicios_online/renta/guia_practica_renta_2026.pdf" target="_blank" rel="noopener">Guía Práctica de Declaración de Renta 2026 del SII</a> (págs. 30 a 33), la <a href="https://www.bcn.cl/leychile/navegar?idNorma=6368" target="_blank" rel="noopener">Ley sobre Impuesto a la Renta</a> (artículos 42 bis y 52) y el <a href="https://www.bcn.cl/leychile/navegar?idNorma=7147" target="_blank" rel="noopener">DL 3.500</a> (artículos 20 L y 20 O) en Ley Chile.</p>`,
  },
  {
    slug: 'total-haberes-vs-sueldo-bruto-liquidacion',
    title: '¿Total haberes es lo mismo que sueldo bruto? Las diferencias en tu liquidación',
    description: `Total haberes es la suma de todo lo ganado; el sueldo bruto (imponible) es la base de los descuentos. No siempre coinciden: hay haberes no imponibles. Qué es cada columna de la liquidación y cómo llega el sueldo a líquido.`,
    date: '2026-11-22',
    updatedAt: '2026-11-22',
    category: 'laboral',
    readingTime: 6,
    relatedGuia: 'sueldo-liquido-chile',
    seoTitle: 'Total haberes vs sueldo bruto: tu liquidación explicada',
    seoDescription:
      'Total haberes suma todo lo que ganaste; el sueldo bruto imponible es la base de descuentos. Diferencias con haberes no imponibles, ejemplo de liquidación y cómo llegar al líquido.',
    keywords: [
      'total haberes es lo mismo que sueldo bruto',
      'diferencia sueldo bruto y total haberes',
      'haberes imponibles y no imponibles',
      'cómo leer la liquidación de sueldo',
      'sueldo base sueldo bruto sueldo líquido',
    ],
    relatedCalculators: [
      'calculadora-sueldo-liquido',
      'calculadora-sueldo-part-time',
      'calculadora-horas-extra',
    ],
    faq: [
      {
        question: '¿Total haberes es lo mismo que sueldo bruto?',
        answer:
          'No siempre. El total haberes es la suma de todos los ítems ganados, incluidos los no imponibles (colación, movilización, asignaciones). El sueldo bruto que se usa para calcular descuentos es solo la parte imponible. Si tienes haberes no imponibles, el total haberes es mayor que el bruto imponible.',
      },
      {
        question: '¿Cuál es la diferencia entre sueldo base y sueldo bruto?',
        answer:
          'El sueldo base es el monto fijo del contrato. El bruto imponible es el sueldo base más los demás haberes imponibles (gratificación, horas extra, comisiones, bonos). El sueldo base es un componente del bruto, no lo mismo.',
      },
      {
        question: '¿La gratificación es parte del sueldo bruto?',
        answer:
          'Sí: la gratificación es un haber imponible, así que se suma al sueldo base para formar el bruto imponible sobre el que se calculan las cotizaciones y el impuesto.',
      },
      {
        question: '¿Qué haberes no se descuentan?',
        answer:
          'Los haberes no imponibles, como asignaciones de colación y movilización dentro de los límites legales, no pagan cotizaciones ni impuesto: se suman directo al líquido después de los descuentos.',
      },
    ],
    sources: [
      {
        label: 'Código del Trabajo — Remuneración y haberes (arts. 41 a 54)',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=207436',
      },
      {
        label: 'Dirección del Trabajo — Últimas remuneraciones para la indemnización (art. 172)',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-60585.html',
      },
    ],
    content: `<p class="article-lead">La respuesta corta: <strong>no, no siempre</strong>. En una liquidación chilena, el <strong>total haberes</strong> es la suma de todo lo que ganaste en el mes —imponible y no imponible—, mientras que el <strong>sueldo bruto</strong> que sirve para calcular descuentos es solo la parte imponible. Si tu liquidación incluye colación, movilización u otras asignaciones no imponibles, el total haberes es mayor que el bruto sobre el que se calcula tu líquido.</p>

<aside class="callout callout--warning"><span class="callout__icon" aria-hidden="true">⚠️</span><div class="callout__body"><strong>Importante</strong><p>Este artículo es informativo y no es asesoría laboral ni legal. Los ejemplos usan montos y porcentajes vigentes en noviembre de 2026; tu liquidación real depende de tu contrato, AFP, sistema de salud y pactos. Ante una discrepancia con tu liquidación, la referencia es tu contrato y la Dirección del Trabajo.</p></div></aside>

<p>Esta nota desarma la estructura de la liquidación de sueldo: qué entra en cada columna, por qué el "total haberes" no siempre coincide con el "total imponible", y cómo se llega del bruto al líquido. Verificado el 22 de noviembre de 2026 con las fichas de la <a href="https://www.dt.gob.cl/portal/1628/w3-article-60136.html" target="_blank" rel="noopener">Dirección del Trabajo</a>.</p>

<h2>Las tres cifras que se confunden</h2>
<p>En una liquidación aparecen varios montos que parecen intercambiables pero no lo son:</p>
<ul>
<li><strong>Sueldo base:</strong> el monto fijo pactado en el contrato por la jornada ordinaria. Es un componente, no el total.</li>
<li><strong>Total haberes (o total devengado):</strong> la suma de todos los ítems ganados en el mes: sueldo base, gratificación, horas extra, comisiones, bonos y asignaciones, tanto imponibles como no imponibles.</li>
<li><strong>Remuneración imponible ("bruto"):</strong> la parte de los haberes sobre la que se calculan cotizaciones e impuesto. Coincide con el total haberes solo cuando no hay haberes no imponibles.</li>
</ul>
<p>La diferencia práctica es directa: <strong>total haberes = imponible + no imponible</strong>. Si tu liquidación solo tiene sueldo base y gratificación, ambos números coinciden; si además hay colación o movilización, el total haberes sube sin mover el bruto imponible.</p>

<h2>Haberes imponibles y no imponibles</h2>
<p>La línea que separa a los haberes es la tributaria, no el nombre del ítem:</p>
<ul>
<li><strong>Imponibles:</strong> sueldo base, sobresueldo, gratificación, horas extraordinarias, comisiones, bonos de producción o desempeño, aguinaldos que la ley no exime. Todo esto forma el bruto sobre el que se descuentan AFP, salud, seguro de cesantía e impuesto.</li>
<li><strong>No imponibles:</strong> asignaciones de colación y movilización (dentro de los límites razonables que fija la práctica y la ley), viáticos de gasto, asignaciones familiares o de pérdida de caja cuando corresponden por ley. Se suman al líquido después de los descuentos.</li>
</ul>
<p>El punto que más importa al leer la liquidación: <strong>los descuentos se calculan sobre el imponible, no sobre el total haberes</strong>. Una colación de $100.000 no aumenta tu descuento de AFP ni tu impuesto —llega íntegra al líquido—. Ojo: que no cotice no la excluye de todo —la Dirección del Trabajo sí la incluye en la base de la indemnización por años de servicio (art. 172) cuando es mensual—.</p>

<h2>Del total haberes al líquido: el camino completo</h2>
<p>La liquidación se lee en dos columnas: haberes (lo ganado) y descuentos (lo descontado). El recorrido es:</p>
<div class="numeric-example"><div class="numeric-example__title">De haberes a líquido</div><ul>
<li>Total haberes = imponible + no imponible.</li>
<li>Descuentos = cotización AFP (10% + comisión) + salud (7%) + seguro de cesantía (0,6% del trabajador con contrato indefinido) + impuesto único, todo sobre el imponible con sus topes.</li>
<li>Sueldo líquido = total haberes − descuentos.</li></ul>
<span class="total">El líquido = total haberes menos descuentos legales y pactados</span></div>
<p>Un ejemplo con el sueldo mínimo vigente desde mayo de 2026 ($553.553, jornada completa, Fonasa, AFP Provida, sin haberes no imponibles): el total haberes y el imponible coinciden en $553.553, y el líquido queda en torno a $448.000 tras los descuentos. Si el mismo trabajador tuviera además $60.000 de colación no imponible, su total haberes sería $613.553, el imponible seguiría en $553.553 y el líquido subiría a unos $508.000 —la colación llega completa porque no paga descuentos.</p>
<p>Los topes importan: el imponible que alimenta AFP y salud tiene tope de <strong>90 UF</strong> y el del seguro de cesantía de <strong>135,2 UF</strong> en 2026, por lo que en sueldos altos el descuento efectivo baja en porcentaje. La <a href="/calculadoras/calculadora-sueldo-liquido">calculadora de sueldo líquido</a> aplica esos topes y muestra el detalle por ítem.</p>

<h2>Ejemplo con gratificación: el bruto crece sin tocar el sueldo base</h2>
<p>La gratificación del artículo 50 del Código del Trabajo —la modalidad más común— es el 25% de la remuneración con un tope anual de 4,75 ingresos mínimos —unos $219.000 mensuales de tope con el IMM de $553.553, calculado como 4,75 × $553.553 ÷ 12. Un trabajador con sueldo base de $500.000 y gratificación completa ($125.000 mensuales, bajo el tope) tiene:</p>
<ul>
<li>Sueldo base: $500.000</li>
<li>Total haberes: $625.000 (base + gratificación, todo imponible)</li>
<li>Imponible ("bruto"): $625.000 — mismo número porque no hay haberes no imponibles</li>
<li>Líquido estimado con Fonasa y AFP Provida: en torno a $505.000 tras los descuentos legales</li>
</ul>
<p>Si a ese mismo trabajador le agregan $80.000 de colación y $40.000 de movilización, el total haberes pasa a $745.000, el imponible sigue en $625.000 y el líquido sube cerca de $625.000: los $120.000 de asignaciones llegan íntegros. Es la demostración numérica de la regla: <strong>los haberes no imponibles engordan el total y el líquido sin engordar los descuentos</strong>.</p>

<h2>Para qué se usa cada cifra</h2>
<p>Cada monto de la liquidación alimenta cálculos distintos, y confundirlos cambia el resultado:</p>
<ul>
<li><strong>Imponible:</strong> base de cotizaciones (AFP, salud, cesantía, mutual), del impuesto único y de beneficios con tope. También es la referencia de indemnizaciones y del cálculo de vacaciones en la práctica.</li>
<li><strong>Total haberes:</strong> lo que realmente recibiste antes de descuentos; es la cifra que describe tu ingreso devengado del mes.</li>
<li><strong>Líquido:</strong> lo que llega a la cuenta. Sirve para presupuestar, pero no para estimar cotizaciones ni beneficios que miran el imponible.</li>
<li><strong>Sueldo base:</strong> el piso contractual; las horas extra y muchos bonos se calculan sobre él.</li>
</ul>
<p>Por eso una liquidación "sana" se verifica con dos cruces: el imponible debe ser el total haberes menos los no imponibles, y el líquido debe ser el total haberes menos los descuentos. Si alguno no cuadra, el error está en la columna que se desvía.</p>

<h2>Errores comunes al leer la liquidación</h2>
<ul>
<li><strong>Tomar el total haberes como base de descuentos:</strong> los descuentos solo miran el imponible; si el contador liquidó cotizaciones sobre la colación, hay un error.</li>
<li><strong>Confundir sueldo base con bruto:</strong> el contrato puede pactar $500.000 de base y aun así el bruto del mes ser $700.000 por gratificación y horas extra.</li>
<li><strong>Esperar que el líquido sea "el total haberes menos un porcentaje fijo":</strong> el porcentaje real cambia con tu AFP (comisión distinta), tu sistema de salud y los topes.</li>
<li><strong>Olvidar los descuentos pactados:</strong> cuentas de ahorro, préstamos u órdenes judiciales también restan del líquido sin ser cotizaciones ni impuestos.</li>
</ul>

<h2>Los topes hacen que el porcentaje de descuento no sea fijo</h2>
<p>Otra razón por la que el líquido no es "el total haberes menos un porcentaje fijo": las cotizaciones tienen topes en UF. En 2026, la base imponible de AFP y salud se topa en <strong>90 UF</strong> y la del seguro de cesantía en <strong>135,2 UF</strong>. Un sueldo de $4.000.000 y uno de $5.000.000 pagan los mismos pesos de AFP y salud —ambos están por encima de las 90 UF (~$3,7 millones)—, por lo que el descuento efectivo cae de ~19% a menos. Esa es también la razón por la que la calculadora de sueldo líquido pide la UF del día: el tope se mueve con el indicador.</p>
<p>Y hay un descuento que no es tuyo: el <strong>aporte del empleador</strong> al seguro de cesantía (2,4% con contrato indefinido) y a la mutualidad sale de la columna del empleador, no de tus haberes. Aparece como costo de la empresa, no como descuento en tu liquidación —confundirlo con un descuento propio es el error más común al comparar ofertas.</p>
<p>Finalmente, el impuesto único de segunda categoría se calcula sobre la <strong>renta tributable</strong> —el imponible menos las cotizaciones— y solo entra cuando esa base supera el tramo exento (unas 13,5 UTM, cerca de $978.000 mensuales en noviembre de 2026): un imponible de $1.100.000 deja una base de unos $890.000 y queda exento. En sueldos bajos y medios el impuesto no aparece, y nunca se calcula sobre los haberes no imponibles.</p>

<h2>Los descuentos pactados también entran a la columna</h2>
<p>Después de los descuentos legales, la liquidación puede tener <strong>descuentos pactados</strong>: cuotas de préstamos del empleador, aportes a cuentas de ahorro (Cuenta 2 de la AFP, APV), seguros complementarios, órdenes judiciales como pensión de alimentos o cuotas sindicales. Estos ítems restan del líquido pero <strong>no son cotizaciones ni impuestos</strong>: no se calculan sobre el imponible, no tienen tope legal de UF y dependen de acuerdos propios. Un "descuento" que no sea legal ni pactado no debería estar en la liquidación —la Dirección del Trabajo exige que toda rebaja tenga respaldo.</p>
<p>Eso completa el mapa: haberes (imponibles y no imponibles) menos descuentos legales menos descuentos pactados igual líquido. Cualquier cifra que no entre en esa identidad merece una pregunta al área de remuneraciones.</p>

<h2>Qué revisar en tu propia liquidación</h2>
<ol class="steps">
<li><strong>Ubica el total haberes</strong> y separa qué ítems son imponibles y cuáles no.</li>
<li><strong>Verifica el imponible:</strong> debe ser el total haberes menos los no imponibles.</li>
<li><strong>Revisa los descuentos:</strong> AFP + salud + cesantía + impuesto sobre el imponible (y los pactados, si hay).</li>
<li><strong>Comprueba el líquido:</strong> total haberes − descuentos.</li>
<li><strong>Ojo con el nombre "bruto":</strong> en la <a href="/calculadoras/calculadora-sueldo-liquido">calculadora de sueldo líquido</a> el campo "Sueldo Bruto" pide solo el <strong>imponible</strong>, no el total haberes con no imponibles.</li>
<li><strong>Simúlalo</strong> en la <a href="/calculadoras/calculadora-sueldo-liquido">calculadora de sueldo líquido</a> para confirmar que los números cuadran.</li>
</ol>
<p>Para profundizar en cada componente —cotizaciones, topes, impuesto y casos de part time— la <a href="/guias/sueldo-liquido-chile">guía del sueldo líquido en Chile</a> desarrolla el cálculo completo con ejemplos.</p>

<h2>Fuentes consultadas</h2>
<p>Contenido verificado el 22 de noviembre de 2026 con el <a href="https://www.bcn.cl/leychile/navegar?idNorma=207436" target="_blank" rel="noopener">Código del Trabajo</a> (arts. 41 a 54, remuneraciones y haberes; art. 172, base de la indemnización) y la <a href="https://www.dt.gob.cl/portal/1628/w3-article-60585.html" target="_blank" rel="noopener">ficha de la Dirección del Trabajo sobre las últimas remuneraciones</a>.</p>`,
  },
  {
    slug: 'uf-a-pesos-chilenos-2026-cuanto-es',
    title: 'UF a pesos chilenos 2027: qué es y valores referencia',
    description: `Tabla de UF a pesos con la UF al 22-nov-2026: 90 UF, 200 UF, 1.000 UF y 3.000 UF en CLP, cómo se calcula la conversión y por qué el valor cambia cada día con el IPC.`,
    date: '2026-11-22',
    updatedAt: '2026-12-30',
    category: 'finanzas',
    readingTime: 5,
    relatedGuia: 'uf-utm-indicadores-chile',
    embedCalculatorId: 'uf-clp',
    seoTitle: '200, 1.000 y 3.000 UF en pesos al 22-nov-2026',
    seoDescription:
      'Al 22-nov-2026, con la UF a $41.384,81: 200 UF son $8.276.962, 1.000 UF son $41.384.810 y 3.000 UF son $124.154.430. Fórmula y tabla.',
    keywords: [
      '3000 uf a pesos chilenos',
      '1000 uf a pesos chilenos',
      '200 uf a pesos chilenos',
      'cuánto es la uf en pesos',
      'valor uf hoy',
      'uf a clp',
    ],
    relatedCalculators: [
      'calculadora-uf-clp',
      'calculadora-tope-imponible-90-uf',
      'calculadora-utm-clp',
    ],
    faq: [
      {
        question: '¿Cuánto es 3.000 UF en pesos chilenos?',
        answer:
          'Con la UF a $41.384,81, 3.000 UF equivalen a $124.154.430. La cifra cambia a diario: la conversión exacta es UF × valor del día en el Banco Central.',
      },
      {
        question: '¿Cuánto es 1.000 UF en pesos?',
        answer:
          'A $41.384,81 por UF, 1.000 UF son $41.384.810. El valor se reajusta todos los días con la variación del IPC del mes anterior.',
      },
      {
        question: '¿Cuánto es 200 UF en pesos chilenos?',
        answer:
          '200 UF equivalen a $8.276.962 con la UF a $41.384,81. Es un monto típico en multas, seguros y contratos expresados en UF.',
      },
      {
        question: '¿Por qué la UF cambia de valor todos los días?',
        answer:
          'Porque la UF se reajusta diariamente según la variación del IPC del mes anterior, publicada por el Banco Central. No es un precio de mercado: es un índice que acompaña la inflación.',
      },
      {
        question: '¿Cuál es la diferencia entre UF y UTM?',
        answer:
          'La UF se reajusta a diario con el IPC y se usa para contratos, créditos y topes; la UTM es una unidad tributaria que se reajusta una vez al mes y se usa en impuestos, multas y tramos del SII. A noviembre de 2026: UF $41.384,81 y UTM $72.440.',
      },
    ],
    sources: [
      {
        label: 'Banco Central — Serie diaria de la UF',
        url: 'https://si3.bcentral.cl/Indicadoressiete/secure/Serie.aspx?gcode=UF',
      },
      {
        label: 'SII — Valores de la UF 2026',
        url: 'https://www.sii.cl/valores_y_fechas/uf/uf2026.htm',
      },
      {
        label: 'Dirección del Trabajo — ORD. 1480 (tope de 90 UF)',
        url: 'https://www.dt.gob.cl/legislacion/1624/w3-article-111687.html',
      },
      {
        label: 'SII — Valores de UTM vigentes',
        url: 'https://www.sii.cl/valores_y_fechas/utm/utm2026.htm',
      },
    ],
    content: `<p class="article-lead">Con la UF a <strong>$41.384,81</strong>, las conversiones más buscadas quedan así: <strong>200 UF = $8.276.962</strong>, <strong>1.000 UF = $41.384.810</strong> y <strong>3.000 UF = $124.154.430</strong>. La cuenta es siempre la misma —UF × valor del día— pero el valor cambia a diario porque la unidad se reajusta con el IPC. Esta nota da la tabla de referencia y explica de dónde sale el número.</p>

<aside class="callout callout--warning"><span class="callout__icon" aria-hidden="true">⚠️</span><div class="callout__body"><strong>Importante</strong><p>Este artículo es informativo y no es asesoría financiera ni legal. Las cifras en pesos usan la UF publicada al 22 de noviembre de 2026 ($41.384,81); la unidad se reajusta a diario, así que para un contrato, pago o cálculo formal la referencia válida es el valor del día de la operación que publica el Banco Central.</p></div></aside>

<aside class="callout callout--tip"><span class="callout__icon" aria-hidden="true">💡</span><div class="callout__body"><strong>La fórmula en una línea</strong><p>Pesos = UF × valor del día. Con la UF a $41.384,81: 200 UF = $8.276.962 · 1.000 UF = $41.384.810 · 3.000 UF = $124.154.430.</p></div></aside>

<p>Los valores usados aquí corresponden a la UF publicada al 22 de noviembre de 2026. Como la unidad se mueve todos los días, para una cifra al día exacta usa la <a href="/calculadoras/calculadora-uf-clp">calculadora de UF a pesos</a>, que lee el valor vigente.</p>

<h2>Tabla de referencia: UF a pesos</h2>
<div class="numeric-example"><div class="numeric-example__title">Conversión con UF a $41.384,81</div><ul>
<li>1 UF → $41.385</li>
<li>5 UF → $206.924</li>
<li>90 UF → $3.724.633 (el tope imponible de AFP y salud)</li>
<li>200 UF → $8.276.962</li>
<li>500 UF → $20.692.405</li>
<li>1.000 UF → $41.384.810</li>
<li>3.000 UF → $124.154.430</li></ul>
<span class="total">Con la UF del 22 de noviembre de 2026; para otro día, multiplica por el valor vigente ese día</span></div>
<p>Los montos más preguntados responden a usos concretos: las <strong>90 UF</strong> son el tope de la base imponible para cotizaciones de AFP y salud (la <a href="/calculadoras/calculadora-tope-imponible-90-uf">calculadora del tope imponible</a> lo aplica); los montos de 200 a 3.000 UF aparecen en primas de seguros, multas de contratos, garantías y presupuestos de proyectos.</p>

<h2>De dónde sale el valor de la UF</h2>
<p>La Unidad de Fomento no es un precio de mercado: es un <strong>índice que el Banco Central publica y reajusta a diario</strong> según la variación del IPC del mes anterior, repartida entre los días del mes siguiente. Por eso la UF "sube un poco todos los días" en vez de saltar una vez al mes: cada jornada suma una fracción del IPC informado por el INE.</p>
<p>La consecuencia práctica es que una cifra en pesos calculada hoy queda desactualizada mañana —en porcentaje pequeño, pero a diario. En montos grandes la diferencia se nota: 3.000 UF cambian decenas de miles de pesos en una semana de inflación alta. Para operaciones formales (un pago, una liquidación, un contrato) la conversión válida es la del <strong>día de la operación</strong>, no la de una tabla fija.</p>
<p>El valor oficial lo fija el Banco Central de Chile, que publica la <a href="https://si3.bcentral.cl/Indicadoressiete/secure/Serie.aspx?gcode=UF" target="_blank" rel="noopener">serie diaria de la UF</a> con anticipación del mes siguiente.</p>

<h2>Para qué se usa la UF en la práctica</h2>
<p>Las búsquedas de "tantas UF a pesos" casi siempre vienen de un trámite concreto. Estos son los usos que más pesan:</p>
<ul>
<li><strong>Créditos hipotecarios y dividendos:</strong> los bancos pactan el dividendo en UF para que acompañe la inflación; por eso el monto en pesos sube mes a mes aunque el número de UF sea el mismo. Un dividendo de 15 UF equivale a $620.772 con la UF del 22 de noviembre.</li>
<li><strong>Seguros:</strong> las primas y deducibles de muchos seguros están en UF (2 UF de deducible = $82.770).</li>
<li><strong>Arriendos y garantías:</strong> el valor garantía de arriendos comerciales y algunas mensualidades se pacta en UF.</li>
<li><strong>Multas y contratos:</strong> contratos de servicios, cláusulas de cumplimiento y multas administrativas fijan montos en UF para no perder valor con el tiempo.</li>
<li><strong>Topes legales:</strong> el tope imponible de cotizaciones (90 UF, $3.724.633 al 22 de noviembre) y el del seguro de cesantía (135,2 UF, $5.595.226 a esa fecha) se reajustan con la misma unidad.</li>
<li><strong>El SII y el Tesoro:</strong> tasaciones, contribuciones y algunos tramos tributarios usan UF (los tramos de impuesto de segunda categoría usan UTM en vez de UF).</li>
</ul>
<p>En todos estos casos la lógica es idéntica: el monto en UF está fijo en el contrato o la ley, y lo que se mueve es el valor diario que el Banco Central publica. Por eso la pregunta correcta no es "cuánto es X UF" a secas, sino "cuánto es X UF <strong>al día de hoy</strong>".</p>

<h2>Cómo se calcula el reajuste diario</h2>
<p>El Banco Central toma la variación del IPC del mes anterior que informa el INE y la reparte en partes iguales entre los días del mes siguiente —entre el día 10 de un mes y el 9 del siguiente, para ser exactos. Si el IPC subió 0,3%, cada día la UF sube aproximadamente un 0,01%. En un año con inflación de un 4%, la UF termina subiendo ese mismo 4% en doce meses, pero en pequeños pasos diarios en vez de un salto.</p>
<p>Por eso la UF del 22 de noviembre ($41.384,81) no es la misma que la del 1° de noviembre ni la que regirá en diciembre. La serie completa se publica por adelantado en el sitio del Banco Central, de modo que siempre se puede conocer el valor que regirá una fecha de pago futura cercana.</p>

<h2>Casos prácticos: leer un monto en UF</h2>
<div class="numeric-example"><div class="numeric-example__title">Ejemplos con UF a $41.384,81</div><ul>
<li>Dividendo hipotecario de 15 UF → $620.772</li>
<li>Prima de seguro de 3 UF mensuales → $124.154</li>
<li>Multa contractual de 200 UF → $8.276.962</li>
<li>Garantía de 1.000 UF → $41.384.810</li>
<li>Proyecto o presupuesto de 3.000 UF → $124.154.430</li></ul>
<span class="total">Si el documento o la ley fijan la fecha, se usa la UF de esa fecha; si nada la fija, la del día del pago</span></div>
<p>Cuando el monto viene de un contrato hay que revisar qué UF manda: algunos fijan "la UF vigente a la fecha de pago", otros la de la firma o la del vencimiento. Y la ley puede fijar otra —el tope de 90 UF de la indemnización por años de servicio se convierte con la UF del último día del mes anterior al pago, según el <a href="https://www.dt.gob.cl/legislacion/1624/w3-article-111687.html" target="_blank" rel="noopener">ORD. 1480 de la Dirección del Trabajo</a>—. En una deuda de 3.000 UF, una diferencia de un mes con inflación puede significar cientos de miles de pesos en el total.</p>

<h2>UF y UTM: dos unidades que no se deben confundir</h2>
<p>La consulta "cuánto es X UF en pesos" se cruza a menudo con la <strong>UTM</strong>, la unidad tributaria mensual del SII. Son índices distintos: la UF se reajusta <strong>a diario</strong> y manda en contratos, créditos, seguros y topes previsionales; la UTM se reajusta <strong>una vez al mes</strong> y manda en impuestos, multas y tramos del SII. A noviembre de 2026 la UTM está en <strong>$72.440</strong>, bastante por encima de la UF —confundirlas en una multa o un tramo cambia la cuenta por casi el doble.</p>
<p>Para convertir UTM a pesos se usa la misma lógica (UTM × valor del mes) en la <a href="/calculadoras/calculadora-utm-clp">calculadora de UTM a CLP</a>.</p>

<h2>Cómo convertir bien, paso a paso</h2>
<div class="steps"><ol>
<li><strong>Toma el monto en UF</strong> tal como aparece en el contrato, la multa o la cotización.</li>
<li><strong>Busca el valor de la UF del día que corresponde</strong> —el del pago, el del vencimiento o el de hoy— en la <a href="https://si3.bcentral.cl/Indicadoressiete/secure/Serie.aspx?gcode=UF" target="_blank" rel="noopener">serie oficial del Banco Central</a> o la <a href="https://www.sii.cl/valores_y_fechas/uf/uf2026.htm" target="_blank" rel="noopener">tabla diaria del SII</a>; la calculadora muestra el valor vigente de hoy.</li>
<li><strong>Multiplica sin redondear la UF:</strong> usa el valor con todos sus decimales y redondea solo el total final a pesos.</li>
<li><strong>Verifica la unidad:</strong> si el documento dice UTM, no UF, la conversión es otra (UTM × valor del mes en la calculadora de UTM).</li></ol></div>

<h2>¿La UF puede bajar de valor?</h2>
<p>En teoría sí —si el IPC fuera negativo, la UF se reajustaría a la baja— pero en la práctica solo sube, porque Chile ha tenido inflación positiva todos los años recientes. En la década 2014–2024 la UF pasó de unos $24.000 a más de $39.000: quien pacta en UF acepta que el monto en pesos crecerá con el costo de la vida, y quien cobra en UF protege el valor real de su dinero.</p>
<p>Esa es justamente la razón de ser de la unidad: nació en 1967 como "unidad de fomento" para que los contratos de largo plazo no perdieran valor con la inflación, y hoy es la medida estándar de todo lo que se paga en cuotas o se pacta a futuro en Chile.</p>

<h2>Errores comunes al convertir UF a pesos</h2>
<ul>
<li><strong>Usar un valor viejo de una tabla fija:</strong> la UF se mueve a diario; la referencia válida es la del día de la operación.</li>
<li><strong>Confundir UF con UTM:</strong> casi duplica el monto en 2026.</li>
<li><strong>Redondear la UF antes de multiplicar:</strong> en 3.000 UF, un peso de diferencia en el valor diario son $3.000 en el total.</li>
<li><strong>Asumir que "UF de contrato" es la de hoy:</strong> los contratos suelen fijar la UF de una fecha concreta (firma, pago, vencimiento); revisa qué fecha manda el documento.</li>
</ul>

<h2>Para la conversión exacta al día</h2>
<p>La tabla de esta nota sirve como referencia rápida con la UF de $41.384,81. Para el monto al día —o la conversión inversa de pesos a UF— la <a href="/calculadoras/calculadora-uf-clp">calculadora UF ⇄ CLP</a> toma el indicador vigente del día y muestra ambos sentidos de la cuenta. Para entender qué es la UF, cómo se reajusta y en qué se diferencia de otros indicadores, revisa la <a href="/guias/uf-utm-indicadores-chile">guía de UF y UTM en Chile</a>.</p>

<h2>Fuentes consultadas</h2>
<p>Contenido verificado el 22 de noviembre de 2026 con la <a href="https://si3.bcentral.cl/Indicadoressiete/secure/Serie.aspx?gcode=UF" target="_blank" rel="noopener">serie diaria de la UF del Banco Central de Chile</a>, la <a href="https://www.sii.cl/valores_y_fechas/uf/uf2026.htm" target="_blank" rel="noopener">tabla de UF del SII</a> y los <a href="https://www.sii.cl/valores_y_fechas/utm/utm2026.htm" target="_blank" rel="noopener">valores de UTM del SII</a>.</p>`,
  },
  {
    slug: 'seguro-cesantia-cuanto-pagan-por-mes-2026',
    title: 'Seguro de cesantía AFC 2027: cuánto pagan por mes',
    description: `Cuánto paga el seguro de cesantía en Chile: primer pago de 70% del promedio de tus últimas remuneraciones, pagos decrecientes hasta agotar el saldo, y los montos mínimos y máximos del Fondo Solidario vigentes hasta febrero de 2027.`,
    date: '2026-11-24',
    updatedAt: '2026-12-30',
    category: 'laboral',
    readingTime: 7,
    relatedGuia: 'finiquito-laboral-chile',
    embedCalculatorId: 'seguro-cesantia',
    seoTitle: 'Seguro de cesantía: cuánto pagan por mes (cálculo 2026)',
    seoDescription:
      'Primer pago de 70% de tu promedio de remuneraciones, hasta 13 pagos según tu saldo CIC y 5 pagos del Fondo Solidario con mínimos y máximos 2026. Ejemplos en pesos.',
    keywords: [
      'seguro de cesantia simulador',
      'simular seguro de cesantia',
      'calcular seguro de cesantia',
      'cuanto pagan de seguro de cesantia',
      'fondo de cesantia solidario montos 2026',
    ],
    relatedCalculators: [
      'calculadora-seguro-cesantia',
      'calculadora-finiquito',
      'calculadora-sueldo-liquido',
    ],
    faq: [
      {
        question: '¿Cuánto paga el seguro de cesantía el primer mes?',
        answer:
          'El 70% del promedio de tus últimas 10 remuneraciones si tu contrato era indefinido, y el 70% del promedio de las últimas 5 si era a plazo fijo. Desde el segundo pago el porcentaje baja (60%, 45%, 40%, 35% y 30% en adelante) hasta agotar el saldo de tu cuenta individual.',
      },
      {
        question: '¿Por cuántos meses se puede cobrar el seguro de cesantía?',
        answer:
          'La Cuenta Individual de Cesantía permite entre 1 y 13 pagos, según tu saldo y tu promedio de remuneraciones. Si el saldo no alcanza para 5 pagos y cumples los requisitos, el Fondo de Cesantía Solidario complementa hasta 5 pagos con montos mínimos y máximos fijados por resolución.',
      },
      {
        question: '¿Cuántas cotizaciones necesito para cobrar el seguro?',
        answer:
          'Para la Cuenta Individual: 10 cotizaciones pagadas con contrato indefinido o trabajo de casa particular, y 5 con contrato a plazo fijo, obra o servicio, por cualquier causal de término. El Fondo Solidario exige además 10 cotizaciones en los últimos 24 meses, las 3 últimas continuas con el mismo empleador y una causal con derecho.',
      },
      {
        question: '¿Si renuncié puedo cobrar el seguro de cesantía?',
        answer:
          'Puedes cobrar desde tu cuenta individual si cumples las cotizaciones mínimas, porque la CIC no exige una causal específica. Lo que no aplica es el Fondo de Cesantía Solidario, que solo cubre despidos por necesidades de la empresa, quiebra, vencimiento del plazo, conclusión de la obra o caso fortuito.',
      },
      {
        question: '¿Cuánto es el descuento mensual por seguro de cesantía?',
        answer:
          'Con contrato indefinido descuenta 0,6% de tu imponible (con tope de 135,2 UF en 2026) y el empleador aporta 2,4%. A plazo fijo no hay descuento del trabajador: el empleador aporta el 3% completo.',
      },
    ],
    sources: [
      {
        label: 'ChileAtiende — Seguro de Cesantía (Cuenta Individual)',
        url: 'https://www.chileatiende.gob.cl/fichas/62932-seguro-de-cesantia',
      },
      {
        label: 'ChileAtiende — Fondo de Cesantía Solidario',
        url: 'https://www.chileatiende.gob.cl/fichas/36646-fondo-de-cesantia-solidario',
      },
      {
        label: 'Ley 19.728 — Seguro de desempleo (Ley Chile)',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=184979',
      },
      {
        label: 'AFC — Administradora de Fondos de Cesantía',
        url: 'https://www.afc.cl/',
      },
    ],
    content: `<p class="article-lead">La respuesta corta: el seguro de cesantía paga el <strong>70% del promedio de tus últimas remuneraciones en el primer mes</strong> —sobre las últimas 10 remuneraciones si tu contrato era indefinido, sobre las últimas 5 si era a plazo fijo— y luego los pagos bajan en porcentaje fijo hasta agotar el saldo de tu cuenta. Si el saldo no alcanza para financiar los 5 pagos del Fondo y cumples los requisitos, entra el <strong>Fondo de Cesantía Solidario</strong>, que paga mientras sigas cesante con pisos y topes vigentes hasta el 28 de febrero de 2027.</p>

<aside class="callout callout--warning"><span class="callout__icon" aria-hidden="true">⚠️</span><div class="callout__body"><strong>Importante</strong><p>Este artículo es informativo y no es asesoría laboral ni legal. Los montos usan los porcentajes de la Ley 19.728 y los mínimos/máximos del FCS vigentes hasta el 28-02-2027 (Res. Ex. N°383 de la Superintendencia de Pensiones). Tu pago real depende del saldo exacto de tu Cuenta Individual de Cesantía, que puedes consultar en <a href="https://www.afc.cl/" target="_blank" rel="noopener">afc.cl</a>.</p></div></aside>

<p>Verificado el 24 de noviembre de 2026 con las fichas de <a href="https://www.chileatiende.gob.cl/fichas/62932-seguro-de-cesantia" target="_blank" rel="noopener">Seguro de Cesantía</a> y <a href="https://www.chileatiende.gob.cl/fichas/36646-fondo-de-cesantia-solidario" target="_blank" rel="noopener">Fondo de Cesantía Solidario</a> de ChileAtiende. Para simular tu caso con cifras propias, la <a href="/calculadoras/calculadora-seguro-cesantia">calculadora de seguro de cesantía</a> (embebida arriba) entrega el detalle pago a pago.</p>

<h2>Las dos fuentes del pago: CIC y Fondo Solidario</h2>
<p>El seguro de cesantía chileno (Ley 19.728) paga desde dos bolsillos distintos, y confundirlos cambia por completo la estimación:</p>
<ul>
<li><strong>Cuenta Individual de Cesantía (CIC):</strong> tus propios ahorros —lo que se descontó de tu sueldo más el aporte del empleador—. Se cobra por <strong>cualquier causal</strong> de término (despido, renuncia, mutuo acuerdo), con un mínimo de 10 cotizaciones pagadas si el contrato era indefinido o de casa particular, y 5 si era a plazo fijo, obra o servicio.</li>
<li><strong>Fondo de Cesantía Solidario (FCS):</strong> un fondo común que complementa cuando el saldo de tu CIC <strong>no alcanza para financiar los 5 pagos del Fondo</strong>. Exige causal con derecho —necesidades de la empresa, quiebra, vencimiento del plazo, conclusión de la obra o caso fortuito/fuerza mayor—, 10 cotizaciones en los últimos 24 meses, las últimas 3 continuas con el mismo empleador e inscripción en la Bolsa Nacional de Empleo.</li>
</ul>
<p>La regla práctica: <strong>primero se gasta tu CIC y el Fondo solo completa lo que falta</strong> hasta los montos del FCS. Los giros se mantienen mientras sigas cesante: se suspenden al encontrar un nuevo trabajo, y en períodos de desempleo alto —cuando la tasa nacional del INE supera en más de 1 punto porcentual el promedio de los últimos cuatro años— pueden sumarse 2 giros adicionales para quienes estén cobrando el quinto giro del Fondo (Ley 19.728, art. 25). Quien renuncia cobra solo de su CIC; quien es despedido por necesidades de la empresa puede además acceder al Fondo si su saldo es bajo.</p>

<h2>Cuánto paga cada mes: la tabla de porcentajes</h2>
<p>Cada pago es un porcentaje fijo del promedio de tus últimas remuneraciones (10 con contrato indefinido, 5 con plazo fijo), y el porcentaje baja con cada pago:</p>
<div class="numeric-example"><div class="numeric-example__title">Porcentaje del promedio por pago (CIC)</div><ul>
<li>Pago 1: <strong>70%</strong> · Pago 2: <strong>60%</strong> · Pago 3: <strong>45%</strong></li>
<li>Pago 4: <strong>40%</strong> · Pago 5: <strong>35%</strong> · Pago 6 en adelante: <strong>30%</strong></li>
<li>Máximo 13 pagos; el último porcentaje (30%) se repite hasta agotar el saldo.</li></ul>
<span class="total">Cada pago = % del promedio, hasta consumir el saldo CIC</span></div>
<p>El número de pagos no es fijo: depende de cuánto saldo tienes. Con un promedio de $700.000 y un saldo CIC de $1.750.000, los pagos quedan así:</p>
<table><thead><tr><th>Pago</th><th>Total del mes</th><th>Desde tu CIC</th><th>Desde el Fondo</th></tr></thead><tbody>${filasPagosCesantia(CESANTIA_EJ_CIC.pagos)}</tbody></table>
<p>Total cobrado: <strong>${formatCLP(CESANTIA_EJ_CIC.totalEstimado)}</strong> en ${CESANTIA_EJ_CIC.pagos.length} pagos. Como el saldo alcanzaba justo para los 5 pagos, el Fondo Solidario no entra: todo sale de la cuenta individual. Con más saldo la cadena sigue a 30% mensual hasta agotarlo (máx. 13 giros); con menos, entra el Fondo.</p>

<h2>Cuando el saldo no alcanza: entra el Fondo Solidario</h2>
<p>Si tu saldo CIC no cubre 5 pagos completos y cumples los requisitos, el FCS garantiza 5 pagos mensuales con un piso y un tope por tramo. La tabla vigente hasta el 28 de febrero de 2027 es:</p>
${tablaFcsHtml()}
<p>Ejemplo con promedio de $550.000 y solo ${formatCLP(CESANTIA_EJ_FCS.pagos[0].desdeCIC)} de saldo: el primer pago sale ${formatCLP(CESANTIA_EJ_FCS.pagos[0].total)} —${formatCLP(CESANTIA_EJ_FCS.pagos[0].desdeCIC)} de la CIC y ${formatCLP(CESANTIA_EJ_FCS.pagos[0].desdeFCS)} que pone el Fondo— y los siguientes se financian enteros por el FCS:</p>
<table><thead><tr><th>Pago</th><th>Total del mes</th><th>Desde tu CIC</th><th>Desde el Fondo</th></tr></thead><tbody>${filasPagosCesantia(CESANTIA_EJ_FCS.pagos)}</tbody></table>
<p>Total cobrado: <strong>${formatCLP(CESANTIA_EJ_FCS.totalEstimado)}</strong>. Sin el Fondo, esa persona habría recibido solo sus ${formatCLP(CESANTIA_EJ_FCS.pagos[0].desdeCIC)} de saldo; el FCS casi quintuplica lo que llega al bolsillo. Por eso la causal de despido importa tanto: <strong>con necesidades de la empresa el Fondo responde; con renuncia voluntaria, no</strong>.</p>

<h2>Requisitos según tu tipo de contrato</h2>
<ul>
<li><strong>Contrato indefinido y casa particular:</strong> 10 cotizaciones pagadas para cobrar la CIC, por cualquier causal. Para el FCS: causal con derecho + 10 cotizaciones en 24 meses + últimas 3 continuas con el mismo empleador.</li>
<li><strong>Plazo fijo, obra o servicio:</strong> 5 cotizaciones para la CIC. En el FCS los porcentajes son otros (60%, 40%, 35%, 30%, 30%) y los mínimos/máximos también, como muestra la tabla de arriba.</li>

</ul>
<p>El descuento que alimenta este seguro: con contrato indefinido te descuentan <strong>0,6%</strong> de tu imponible (tope de 135,2 UF en 2026) y el empleador aporta 2,4%; a plazo fijo no hay descuento del trabajador y el empleador aporta el 3% completo. Ese detalle ya aparece en tu liquidación —puedes verificarlo con la <a href="/calculadoras/calculadora-sueldo-liquido">calculadora de sueldo líquido</a>.</p>

<h2>Cómo simular tu caso, paso a paso</h2>
<div class="steps"><ol>
<li><strong>Define tu tipo de contrato</strong> en la <a href="/calculadoras/calculadora-seguro-cesantia">calculadora de seguro de cesantía</a>: indefinido o plazo fijo.</li>
<li><strong>Calcula tu promedio de remuneraciones imponibles</strong> (el de tus liquidaciones): la Cuenta Individual promedia las últimas 10 con contrato indefinido y las últimas 5 a plazo fijo; para el Fondo Solidario la base es el promedio de los últimos 10 meses.</li>
<li><strong>Ingresa tus cotizaciones pagadas</strong> —las revisas en afc.cl o en tus liquidaciones— y si las últimas 3 fueron continuas con el mismo empleador.</li>
<li><strong>Declara la causal de término:</strong> la calculadora aplica el FCS solo si corresponde (necesidades de la empresa, quiebra, vencimiento de plazo, fin de obra, caso fortuito).</li>
<li><strong>Agrega tu saldo CIC si lo conoces:</strong> sin él, la calculadora solo estima el primer pago. El saldo exacto está en tu cartola de <a href="https://www.afc.cl/" target="_blank" rel="noopener">afc.cl</a>.</li>
<li><strong>Lee el detalle pago a pago:</strong> total del mes, cuánto sale de tu CIC y cuánto del Fondo.</li></ol></div>

<h2>Errores comunes al estimar el seguro</h2>
<ul>
<li><strong>Asumir que siempre son 5 pagos:</strong> el CIC puede dar de 1 a 13 pagos según el saldo; los 5 pagos "garantizados" son del Fondo, no de tu cuenta.</li>
<li><strong>Creer que la renuncia no da derecho:</strong> sí da derecho a la CIC con las cotizaciones mínimas; lo que se pierde es el FCS.</li>
<li><strong>Usar el sueldo líquido como base:</strong> el porcentaje se aplica sobre el promedio de <em>remuneraciones imponibles</em>, no sobre el líquido ni sobre el total haberes con asignaciones no imponibles.</li>
<li><strong>Olvidar que el porcentaje baja:</strong> el segundo pago ya no es 70% sino 60%, y el tercero 45%. Planificar con el primer monto para todos los meses sobreestima el ingreso.</li>
<li><strong>No inscribirse en la Bolsa Nacional de Empleo:</strong> es requisito del FCS; la cuenta se activa en el sitio de la <a href="https://www.bne.cl/" target="_blank" rel="noopener">BNE</a> una vez solicitado el beneficio.</li>
</ul>

<h2>El seguro no es el finiquito: van por separado</h2>
<p>El seguro de cesantía se paga mes a mes desde tus cotizaciones y el Fondo; el <strong>finiquito</strong> es lo que te debe el empleador al término (indemnización por años de servicio, feriado proporcional, remuneraciones pendientes). Son derechos independientes: puedes cobrar ambos. Para estimar el finiquito usa la <a href="/calculadoras/calculadora-finiquito">calculadora de finiquito</a> y para el panorama completo del despido revisa la <a href="/guias/finiquito-laboral-chile">guía de finiquito laboral en Chile</a>. Si buscas cómo cobrar el seguro paso a paso, está la nota <a href="/blog/como-cobrar-seguro-cesantia-afc-2026">cómo cobrar el Seguro de Cesantía AFC</a>, y para el cruce con el finiquito, <a href="/blog/seguro-cesantia-finiquito-2026-afc">seguro de cesantía y finiquito 2026</a>.</p>

<h2>Fuentes consultadas</h2>
<p>Contenido verificado el 24 de noviembre de 2026 con la <a href="https://www.chileatiende.gob.cl/fichas/62932-seguro-de-cesantia" target="_blank" rel="noopener">ficha del Seguro de Cesantía de ChileAtiende</a> (porcentajes 70/60/45/40/35/30%, cotizaciones mínimas y pagos de la CIC), la <a href="https://www.chileatiende.gob.cl/fichas/36646-fondo-de-cesantia-solidario" target="_blank" rel="noopener">ficha del Fondo de Cesantía Solidario</a> (requisitos y montos con piso/tope vigentes hasta el 28-02-2027 según Res. Ex. N°383 de la Superintendencia de Pensiones), la <a href="https://www.bcn.cl/leychile/navegar?idNorma=184979" target="_blank" rel="noopener">Ley 19.728</a> en Ley Chile y <a href="https://www.afc.cl/" target="_blank" rel="noopener">afc.cl</a>.</p>`,
  },
  {
    slug: 'ppm-2026-calcular-independientes',
    title: 'PPM 2027 independientes: tasas y cálculo mensual F29',
    description: `Qué es el PPM, quién lo paga y cómo se calcula: tasa del ${tasaHonorarios(getRetencionHonorarios(2026))} para boletas de honorarios en 2026 y tasas referenciales por actividad, con ejemplos en pesos y plazos del Formulario 29.`,
    date: '2026-11-25',
    updatedAt: '2026-12-30',
    category: 'impuestos',
    readingTime: 7,
    relatedGuia: 'iva-boleta-honorarios-chile',
    embedCalculatorId: 'ppm',
    seoTitle: 'PPM 2026: tasa, cálculo y plazos del F29 en Chile',
    seoDescription: `El PPM son los pagos mensuales a cuenta del impuesto anual. En 2026 la tasa de honorarios es ${tasaHonorarios(getRetencionHonorarios(2026))}; comercio, transporte y construcción usan tasas referenciales. Ejemplos y plazos.`,
    keywords: [
      'ppm',
      'pagos provisionales mensuales',
      'ppm independientes',
      'ppm sii',
      'calcular ppm 2026',
      'tasa ppm honorarios',
    ],
    relatedCalculators: ['calculadora-ppm', 'calculadora-boleta-honorarios', 'calculadora-iva'],
    faq: [
      {
        question: '¿Qué es el PPM en Chile?',
        answer:
          'Los Pagos Provisionales Mensuales son anticipos del impuesto anual a la renta que se declaran y pagan en el Formulario 29. En abril, en la Operación Renta, se restan del impuesto definitivo: si pagaste de más, el SII devuelve la diferencia (para independientes obligados a cotizar, parte del saldo puede cubrir cotizaciones previsionales, por lo que la devolución efectiva puede ser menor).',
      },
      {
        question: '¿Cuál es la tasa de PPM en 2026?',
        answer: `Para boletas de honorarios la tasa es ${tasaHonorarios(getRetencionHonorarios(2026))} según el calendario de la Ley 21.133. Para primera categoría se usan tasas referenciales de 1% en comercio, 0,3% en transporte y 0,2% en construcción; la tasa exacta de cada actividad la fija el SII.`,
      },
      {
        question: '¿Cuándo se paga el PPM?',
        answer:
          'En el Formulario 29, dentro del mes siguiente al período declarado. El plazo general es el día 12; llega al día 20 para quienes declaran y pagan por internet cumpliendo los requisitos del SII.',
      },
      {
        question: '¿Se puede suspender o variar el PPM?',
        answer:
          'Sí, pero son trámites distintos: la variación del PPM reduce el abono si fundamentas que tu renta anual será menor; la suspensión total tiene requisitos propios que el SII fija por resolución cada año y, cumplidos, rige desde el mes siguiente a presentada la solicitud.',
      },
      {
        question: '¿Qué pasa si no pago el PPM?',
        answer:
          'Se generan intereses y multas, y en la Operación Renta tendrás que pagar el impuesto completo de una vez porque no tendrás los abonos mensuales.',
      },
    ],
    sources: [
      {
        label: 'SII — Base imponible de los PPM',
        url: 'https://www.sii.cl/preguntas_frecuentes/impuestos_mensuales/001_130_1908.htm',
      },
      {
        label: 'SII — Guía del Formulario 29',
        url: 'https://www.sii.cl/pagina/iva/guia_f29.htm',
      },
      {
        label: 'SII — Plazos para declarar y pagar el Formulario 29',
        url: 'https://www.sii.cl/preguntas_frecuentes/impuestos_mensuales/001_130_1060.htm',
      },
      {
        label: 'SII — Profesionales y trabajadores independientes',
        url: 'https://www.sii.cl/siieduca/aprende-con-nosotros/contribuyentes-de-tipo-profesionales-y-trabajadores-independientes.html',
      },
      {
        label: 'BCN — Ley 21.133 (calendario de retención de honorarios)',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1128420',
      },
    ],
    content: `<p class="article-lead">El <strong>PPM</strong> (Pago Provisional Mensual) es un anticipo del impuesto anual a la renta que se declara y paga cada mes en el <strong>Formulario 29</strong>. Para una boleta de honorarios emitida en 2026 la tasa es <strong>${tasaHonorarios(getRetencionHonorarios(2026))}</strong>; para primera categoría se usan tasas referenciales de <strong>1% en comercio, 0,3% en transporte y 0,2% en construcción</strong>. Todo lo pagado durante el año se descuenta del impuesto definitivo en la Operación Renta de abril.</p>

<aside class="callout callout--warning"><span class="callout__icon" aria-hidden="true">⚠️</span><div class="callout__body"><strong>Importante</strong><p>Este artículo es informativo y no es asesoría tributaria. Las tasas de primera categoría son referencias usadas por la calculadora: la tasa exacta de cada actividad la fija el SII por resolución y puede cambiar año a año, así que confírmala en sii.cl antes de declarar.</p></div></aside>

<p>Para una estimación inmediata usa la <a href="/calculadoras/calculadora-ppm">calculadora de PPM</a> embebida arriba: ingresas tus ingresos brutos anuales sin IVA y tu actividad, y obtiene el PPM anual y su promedio mensual.</p>

<h2>Qué son los PPM y para qué existen</h2>
<p>Los Pagos Provisionales Mensuales son <strong>pagos a cuenta</strong>: en vez de pagar todo el impuesto a la renta una vez al año en abril, el contribuyente va abonando mes a mes una fracción calculada sobre sus ingresos. En la Operación Renta el SII calcula el impuesto real del año y le resta los PPM ya pagados: si pagaste de más, hay devolución; si pagaste de menos, se paga la diferencia.</p>
<p>El mecanismo cumple dos funciones: le ordena el flujo de caja al contribuyente (nunca enfrenta un solo pago gigante) y le asegura al fisco un ingreso mensual. Por eso la obligación no es opcional mientras estés en el régimen que corresponde: no pagar el PPM genera <strong>intereses y multas</strong>, y en abril no tendrás abonos que restar del impuesto anual.</p>

<h2>Tasas de PPM en 2026</h2>
<p>La tasa depende de la actividad y del régimen:</p>
<table><thead><tr><th>Actividad / régimen</th><th>Tasa 2026</th><th>Base legal</th></tr></thead><tbody>
<tr><td>Honorarios e independientes (2ª categoría)</td><td>${tasaHonorarios(getRetencionHonorarios(2026))}</td><td>Calendario de retención, Ley 21.133</td></tr>
<tr><td>Comercio (1ª categoría)</td><td>1% referencial</td><td>Tasa que fija el SII por actividad</td></tr>
<tr><td>Transporte</td><td>0,3% referencial</td><td>Tasa que fija el SII por actividad</td></tr>
<tr><td>Construcción</td><td>0,2% referencial</td><td>Tasa que fija el SII por actividad</td></tr>
</tbody></table>
<p>La tasa de honorarios sube un tramo cada año por la <a href="https://www.bcn.cl/leychile/navegar?idNorma=1128420" target="_blank" rel="noopener">Ley 21.133</a>: fue 14,5% en 2025, es <strong>${tasaHonorarios(getRetencionHonorarios(2026))} en 2026</strong> y llegará a ${tasaHonorarios(getRetencionHonorarios(2027))} en 2027 y 17% en 2028. Las tasas de primera categoría señaladas son las referencias que usa la calculadora; el porcentaje aplicable exacto lo determina el SII según tu actividad, y la tasa de PPM del régimen Pro Pyme general depende del tramo de ingresos del año anterior según las tablas del SII.</p>

<h2>Ejemplos de cálculo en pesos</h2>
<div class="numeric-example"><div class="numeric-example__title">PPM anual y promedio mensual por actividad</div><ul>
<li>Profesional con $12.000.000 de honorarios brutos al ${tasaHonorarios(PPM_EJ_PROFESIONAL.tasaPPM)} → PPM anual ${formatCLP(PPM_EJ_PROFESIONAL.ppmAnual)}, promedio mensual ${formatCLP(PPM_EJ_PROFESIONAL.ppmMensual)}</li>
<li>Comercio con $24.000.000 al 1% → PPM anual ${formatCLP(PPM_EJ_COMERCIO.ppmAnual)}, promedio mensual ${formatCLP(PPM_EJ_COMERCIO.ppmMensual)}</li>
<li>Transporte con $18.000.000 al 0,3% → PPM anual ${formatCLP(PPM_EJ_TRANSPORTE.ppmAnual)}, promedio mensual ${formatCLP(PPM_EJ_TRANSPORTE.ppmMensual)}</li>
<li>Construcción con $30.000.000 al 0,2% → PPM anual ${formatCLP(PPM_EJ_CONSTRUCCION.ppmAnual)}, promedio mensual ${formatCLP(PPM_EJ_CONSTRUCCION.ppmMensual)}</li></ul>
<span class="total">La base es siempre el ingreso bruto sin IVA, sin deducir gastos</span></div>
<p>La cuenta es simple: <strong>ingresos brutos × tasa</strong>. Lo que no es simple es la base —se declaran los ingresos brutos del mes sin IVA y sin deducir gastos— ni la tasa exacta de tu actividad, que conviene confirmar en el SII antes de presentar el F29.</p>

<h2>Quién lo paga y cuándo vence</h2>
<p>Pagan PPM los contribuyentes de primera categoría (empresas y personas con negocio) y los de segunda categoría cuando nadie les retiene —por ejemplo, el profesional que emite boleta a una <strong>persona natural</strong>, caso en que él mismo declara y paga el PPM en su F29 con la misma tasa del año. Cuando la boleta va a una empresa u otro obligado a retener, es el pagador quien retiene y entera el monto al fisco.</p>
<p>El pago se hace en el Formulario 29 dentro del mes siguiente al período declarado: la regla general es hasta el <strong>día 12</strong>, y el plazo se extiende hasta el <strong>día 20</strong> para facturadores electrónicos y emisores de boleta electrónica que declaran y pagan en sii.cl. Los fines de semana y feriados corren el vencimiento al día hábil siguiente; el calendario mensual del SII publica la fecha exacta de cada período.</p>

<h2>PPM y retención de honorarios: no son dos cobros</h2>
<p>Una confusión frecuente es pensar que la retención de la boleta y el PPM son impuestos distintos. Son <strong>el mismo anticipo por dos vías</strong>: si el pagador retuvo, esa retención es tu pago provisional; si nadie retuvo (boleta a persona natural), tú declaras el PPM por tu cuenta en el F29. En ambos casos el monto se abona al impuesto anual de segunda categoría en abril. Para el detalle de la retención del año —${tasaHonorarios(getRetencionHonorarios(2026))} en 2026— está la nota <a href="/blog/boleta-honorarios-retencion-15-25-2026">boleta de honorarios: retención ${tasaHonorarios(getRetencionHonorarios(2026))} en 2026</a>.</p>
<p>Ojo con otro punto: el impuesto anual se calcula sobre la renta después de gastos. El profesional que no declara gastos efectivos puede deducir el <strong>${PPM_PRESUNCION.porcentaje}% de presunción de gastos</strong> con tope de ${PPM_PRESUNCION.tope_uta} UTA (art. 50 de la Ley de Impuesto a la Renta), lo que suele dejar el impuesto final por debajo de lo retenido durante el año —la razón por la que muchos independientes reciben devolución cada abril.</p>

<h2>Cómo variar o suspender el PPM</h2>
<p>Si tus ingresos del año van a ser menores a lo proyectado —por ejemplo, dejaste de emitir boletas o la empresa bajó sus ventas— puedes solicitar al SII una <strong>variación del PPM</strong> para bajar el abono. La solicitud se fundamenta con antecedentes (declaraciones, presupuestos, contratos) y el SII acepta o rechaza. La <strong>suspensión total</strong> de los PPM es un trámite distinto, con requisitos propios que el SII fija por resolución cada año; no basta con pedir la variación. Cumplidos los requisitos, la suspensión rige desde el mes siguiente a presentada la solicitud al SII.</p>

<h2>En la Operación Renta: de abono a saldo final</h2>
<p>En abril se declara el impuesto definitivo del año anterior. El F22 liquida el impuesto real y le resta todos los PPM y retenciones del año: si abonaste más que el impuesto, el SII <strong>devuelve</strong> la diferencia en mayo —ojo: para independientes obligados a cotizar, parte del saldo cubre las cotizaciones previsionales del año, por lo que la devolución efectiva puede ser menor—; si pagaste menos, pagas el saldo. Por eso el PPM no es un "impuesto extra": es el mismo impuesto pagado por adelantado.</p>

<h2>Errores comunes con el PPM</h2>
<ul>
<li><strong>Confundir la tasa de honorarios con la del año anterior:</strong> el calendario sube cada año; en 2026 es ${tasaHonorarios(getRetencionHonorarios(2026))}, no 14,5%.</li>
<li><strong>Declarar sobre el líquido:</strong> la base es el ingreso bruto sin IVA, antes de cualquier descuento de cotizaciones.</li>
<li><strong>Creer que boleta a persona natural no paga:</strong> el emisor declara y paga el PPM en su propio F29 cuando nadie le retiene.</li>
<li><strong>Olvidar el plazo:</strong> el F29 vence cada mes, aunque el monto sea cero —declarar fuera de plazo genera multa.</li>
<li><strong>Asumir la tasa referencial como definitiva:</strong> la calculadora usa 1%, 0,3% y 0,2% como referencia; la tasa aplicable la confirma el SII.</li>
</ul>

<h2>Para estimar tu PPM</h2>
<p>La <a href="/calculadoras/calculadora-ppm">calculadora de PPM</a> entrega el abono anual y su promedio mensual según actividad. Para entender cómo se cruza con la retención de boletas y el IVA mensual, revisa la <a href="/guias/iva-boleta-honorarios-chile">guía de IVA y boleta de honorarios</a>, y para el pago mes a mes del IVA y otros impuestos, la nota sobre <a href="/blog/formulario-29-iva-mensual-plazos-2026">fechas del Formulario 29 para pagar el IVA en 2027</a>.</p>

<h2>Fuentes consultadas</h2>
<p>Contenido verificado el 25 de noviembre de 2026 con las <a href="https://www.sii.cl/preguntas_frecuentes/impuestos_mensuales/001_130_1908.htm" target="_blank" rel="noopener">preguntas frecuentes del SII sobre la base imponible de los PPM</a>, la <a href="https://www.sii.cl/pagina/iva/guia_f29.htm" target="_blank" rel="noopener">guía del Formulario 29</a>, los <a href="https://www.sii.cl/preguntas_frecuentes/impuestos_mensuales/001_130_1060.htm" target="_blank" rel="noopener">plazos del F29</a>, la <a href="https://www.sii.cl/siieduca/aprende-con-nosotros/contribuyentes-de-tipo-profesionales-y-trabajadores-independientes.html" target="_blank" rel="noopener">página del SII sobre profesionales e independientes</a> (se cita solo por el criterio de quién declara; la tasa que allí aparece es histórica —la vigente es la del calendario de la Ley 21.133) y la <a href="https://www.bcn.cl/leychile/navegar?idNorma=1128420" target="_blank" rel="noopener">Ley 21.133 en Ley Chile</a>.</p>`,
  },
  // Carril contenido 2027 (src/data/articles-2027.ts)
  ...ARTICULOS_2027,
  // Camino 2 (Olas 1–4): 2027 Estado, fondos, becas, SENCE, empleo y CONAF
  ...ARTICULOS_CAMINO2_OLA1,
  ...ARTICULOS_CAMINO2_OLA2,
  ...ARTICULOS_CAMINO2_OLA3,
  ...ARTICULOS_CAMINO2_OLA4,
  // Expansión Q1 2027 (SE Ranking Chile + Noticias Dic 2026)
  ...ARTICULOS_Q1_2027_OLA1,
  ...ARTICULOS_Q1_2027_OLA2,
  ...ARTICULOS_Q1_2027_OLA3,
  // Páginas mensuales de pagos 2027 (PGU, pensiones, SUF, sector público)
  ...ARTICULOS_PAGOS_2027,
  // Clúster Semana Santa 2027
  ...ARTICULOS_SEMANA_SANTA_2027,
  // Oportunidades Chile 2027 (PR 3)
  ...ARTICULOS_OPORTUNIDADES_2027,
  // Aguinaldo de septiembre 2027 y vivienda sin IVA (PR 4)
  ...ARTICULOS_OPORTUNIDADES_H2_2027,
];

export const RETIRED_ARTICLE_REDIRECTS = {
  'guia-horas-extra-chile': '/blog/horas-extra-jornada-42-horas-chile-2026',
  'vacaciones-proporcionales-guia': '/calculadoras/calculadora-vacaciones-proporcionales',
  'como-calcular-finiquito-chile': '/guias/finiquito-laboral-chile',
  'boleta-honorarios-completo': '/guias/iva-boleta-honorarios-chile',
  'guia-iva-chile-2026': '/calculadoras/calculadora-iva',
} as const;

const OFFICIAL_SOURCE_HOSTS = [
  'afc.cl',
  'anid.cl',
  'aportefamiliar.cl',
  'bcentral.cl',
  'bcn.cl',
  'beneficiosestudiantiles.cl',
  'bne.cl',
  'chileatiende.gob.cl',
  'cmfchile.cl',
  'conaf.cl',
  'conservador.cl',
  'corfo.cl',
  'dipres.gob.cl',
  'dt.gob.cl',
  'empleospublicos.cl',
  'fondos.gob.cl',
  'fosis.gob.cl',
  'fuas.cl',
  'hacienda.cl',
  'ine.gob.cl',
  'ingresa.cl',
  'ips.gob.cl',
  'junaeb.cl',
  'minvu.gob.cl',
  'pasesparques.cl',
  'previsionsocial.gob.cl',
  'registrosocial.gob.cl',
  'sence.gob.cl',
  'sercotec.cl',
  'serviciocivil.cl',
  'sii.cl',
  'spensiones.cl',
  'subsidioelectrico.cl',
  'tgr.cl',
  'tne.cl',
  'ventanillaunicasocial.gob.cl',
];

function extractOfficialSources(content: string): ArticleSource[] {
  const sources = new Map<string, ArticleSource>();
  const anchorPattern = /<a\s+[^>]*href="(https?:\/\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;

  for (const match of content.matchAll(anchorPattern)) {
    const url = match[1];
    const hostname = new URL(url).hostname.replace(/^www\d*\./, '');
    const isOfficial = OFFICIAL_SOURCE_HOSTS.some(
      (host) => hostname === host || hostname.endsWith(`.${host}`),
    );
    if (!isOfficial || sources.has(url)) continue;

    const label = match[2]
      .replace(/<[^>]+>/g, '')
      .replace(/&[^;]+;/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    sources.set(url, {
      label: label || hostname,
      url,
    });
  }

  return [...sources.values()].slice(0, 8);
}

export const articles: Article[] = articleCatalog
  .filter((article) => !(article.slug in RETIRED_ARTICLE_REDIRECTS))
  .map((article) => ({
    ...article,
    sources:
      article.sources && article.sources.length > 0
        ? article.sources
        : extractOfficialSources(article.content),
  }));

// ============================================
// Helpers
// ============================================

export function getArticleBySlug(slug: string): Article | undefined {
  return articles.find((a) => a.slug === slug);
}

export function getRelatedCalculators(article: Article): string[] {
  return article.relatedCalculators;
}
