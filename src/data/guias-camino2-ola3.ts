// ============================================
// Guías pillar — Camino 2 Ola 3 (Becas del Estado, JUNAEB, ANID y Créditos 2027)
// ----------------------------------------------
// 3 guías de referencia (>= 1.650 palabras reales c/u) con montos calculados
// dinámicamente desde `UTM.valor`, `UF.valor`, `simulador-becas.ts` y `credito-cae.ts`.
// Fecha editorial: 2026-12-08.
// ============================================

import type { Guia } from './guias';
import { formatCLP } from '@/lib/formatters';
import {
  CONSTANTES_BECAS_2027,
  calcularBecaAnid2027,
  calcularBrechaArancelBeca,
  calcularEquivalenciaBprUtm,
} from '@/lib/becas/simulador-becas';
import { calculateCreditoCAE } from '@/lib/calculations/credito-cae';
import { BAES_AMOUNTS } from '@/lib/educacion/baes';
import { UF, UTM } from '@/lib/values/constants';

const FECHA_OLA3 = '2026-12-08';

function section(id: string, title: string, html: string) {
  return { id, title, level: 2 as const, html };
}

const ext = (url: string, label: string) =>
  `<a href="${url}" target="_blank" rel="noopener">${label}</a>`;

// URLs oficiales verificadas
const URL_JUNAEB = 'https://www.junaeb.cl/';
const URL_TNE = 'https://www.tne.cl/';
const URL_CONADI = 'https://www.conadi.gob.cl/';
const URL_FUAS = 'https://www.fuas.cl/';
const URL_BENEFICIOS = 'https://portal.beneficiosestudiantiles.cl/';
const URL_GRATUIDAD = 'https://portal.beneficiosestudiantiles.cl/gratuidad';
const URL_ARANCEL_REF = 'https://portal.beneficiosestudiantiles.cl/aranceles-de-referencia';
const URL_BVP =
  'https://portal.beneficiosestudiantiles.cl/becas-y-creditos/beca-vocacion-de-profesor-pedagogias-bvp-pedagogia';
const URL_FSCU =
  'https://portal.beneficiosestudiantiles.cl/becas-y-creditos/fondo-solidario-de-credito-universitario-fscu';
const URL_AYUDA_MINEDUC = 'https://www.ayudamineduc.cl/';
const URL_ANID = 'https://www.anid.cl/';
const URL_FONDOS_GOB = 'https://www.fondos.gob.cl/';
const URL_INGRESA = 'https://portal.ingresa.cl/';
const URL_CHILEATIENDE = 'https://www.chileatiende.gob.cl/';
const URL_BCN_LEY_19287 = 'https://www.bcn.cl/leychile/navegar?idNorma=30654';
const URL_BCN_LEY_20027 = 'https://www.bcn.cl/leychile/navegar?idNorma=239034';
const URL_BCN_LEY_20634 = 'https://www.bcn.cl/leychile/navegar?idNorma=1044419';
const URL_BCN_LEY_20903 = 'https://www.bcn.cl/leychile/navegar?idNorma=1087343';
const URL_BCN_LEY_21091 = 'https://www.bcn.cl/leychile/navegar?idNorma=1118991';
const URL_BCN_LEY_21105 = 'https://www.bcn.cl/leychile/navegar?idNorma=1121682';

// ============================================
// Cálculos dinámicos verificados (cero montos UTM/UF inventados)
// ============================================
const BPR_EQ = calcularEquivalenciaBprUtm(UTM.valor);
const BI = CONSTANTES_BECAS_2027.indigena;
const BMES = CONSTANTES_BECAS_2027.bmes;
const BI_BASICA_CUOTA = Math.round(BI.basicaAnualClp / BI.basicaCuotas);
const BI_MEDIA_CUOTA = Math.round(BI.mediaAnualClp / BI.mediaCuotas);
const BI_SUPERIOR_CUOTA = Math.round(BI.superiorAnualClp / BI.superiorCuotasMax);
const BMES_CUOTA = Math.round(BMES.anualClp / BMES.cuotas);
const BAES_ANUAL_RESTO = BAES_AMOUNTS.resto * 10;
const BAES_ANUAL_MAGALLANES = BAES_AMOUNTS.magallanes * 10;

// Ejemplo familia JUNAEB (2 hijos: Media con BPR + Superior con Beca Indígena y BAES)
const FAMILIA_JUNAEB_EFECTIVO = BPR_EQ.mediaAnualClp + BI.superiorAnualClp;
const FAMILIA_JUNAEB_MENSUAL_10 = BPR_EQ.mediaCuotaMensual10Clp + BI_SUPERIOR_CUOTA;
const FAMILIA_JUNAEB_CON_BAES = FAMILIA_JUNAEB_EFECTIVO + BAES_ANUAL_RESTO;

// Cálculos ANID dinámicos
const ANID_MAG_BASE = calcularBecaAnid2027({
  tipo: 'magister',
  anosDuracion: 2,
  numeroHijosMenores18: 0,
  arancelAnualPrograma: 3_100_000,
});
const ANID_MAG_1_HIJO = calcularBecaAnid2027({
  tipo: 'magister',
  anosDuracion: 2,
  numeroHijosMenores18: 1,
  arancelAnualPrograma: 3_100_000,
});
const ANID_DOC_BASE = calcularBecaAnid2027({
  tipo: 'doctorado',
  anosDuracion: 4,
  numeroHijosMenores18: 0,
  arancelAnualPrograma: 4_100_000,
  incluyeGastosOperacionales: true,
  anosGastosOperacionales: 2,
});
const ANID_DOC_IPC25 = calcularBecaAnid2027({
  tipo: 'doctorado',
  anosDuracion: 4,
  numeroHijosMenores18: 0,
  arancelAnualPrograma: 4_100_000,
  reajusteIpcPct: 25,
  incluyeGastosOperacionales: true,
  anosGastosOperacionales: 2,
});
const ANID_DOC_IPC35_2H = calcularBecaAnid2027({
  tipo: 'doctorado',
  anosDuracion: 4,
  numeroHijosMenores18: 2,
  arancelAnualPrograma: 4_100_000,
  reajusteIpcPct: 35,
  incluyeGastosOperacionales: true,
  anosGastosOperacionales: 2,
});
const ANID_DOC_IPC45 = calcularBecaAnid2027({
  tipo: 'doctorado',
  anosDuracion: 4,
  numeroHijosMenores18: 0,
  arancelAnualPrograma: 4_100_000,
  reajusteIpcPct: 45,
  incluyeGastosOperacionales: true,
  anosGastosOperacionales: 2,
});

// Cálculos Pregrado Educación Superior (arancel real vs referencia, FSCU, CAE)
const EJ_GRAT = calcularBrechaArancelBeca({
  arancelRealAnual: 5_400_000,
  arancelReferenciaAnual: 4_150_000,
  matriculaAnual: 260_000,
  modalidad: 'gratuidad',
});
const EJ_BICENT = calcularBrechaArancelBeca({
  arancelRealAnual: 5_400_000,
  arancelReferenciaAnual: 4_150_000,
  matriculaAnual: 260_000,
  modalidad: 'arancel_referencia',
});
const EJ_BJGM = calcularBrechaArancelBeca({
  arancelRealAnual: 4_350_000,
  arancelReferenciaAnual: 3_400_000,
  matriculaAnual: 220_000,
  modalidad: 'monto_fijo',
  montoFijoAnualClp: CONSTANTES_BECAS_2027.mineduc.bjgmAnualReferencialClp,
});
const EJ_BNM = calcularBrechaArancelBeca({
  arancelRealAnual: 2_350_000,
  arancelReferenciaAnual: 2_050_000,
  matriculaAnual: 180_000,
  modalidad: 'monto_fijo',
  montoFijoAnualClp: 600_000,
});
const EJ_FSCU_80 = calcularBrechaArancelBeca({
  arancelRealAnual: 5_400_000,
  arancelReferenciaAnual: 4_150_000,
  matriculaAnual: 260_000,
  modalidad: 'fscu',
  porcentajeCoberturaFscu: 80,
});

const EJ_CAE_5ANOS = calculateCreditoCAE({
  arancelAnual: 4_150_000,
  aniosCarrera: 5,
  plazoMeses: 180,
  valorUF: UF.valor,
  ingresoMensualBruto: 1_200_000,
});
const TOPE_200_UTM_CLP = Math.round(200 * UTM.valor);

export const GUIAS_CAMINO2_OLA3: Guia[] = [
  // ============================================
  // GUÍA 1: Becas JUNAEB y TNE 2027
  // ============================================
  {
    slug: 'becas-junaeb-2027-postulacion-renovacion',
    title: 'Becas JUNAEB 2027: postulación, montos y TNE',
    intent:
      '¿Qué becas administra JUNAEB para 2027, cuáles cierran el 29 de enero a las 12:00 horas, cuánto depositan en UTM o pesos y cómo revalidar la TNE?',
    description:
      'Becas JUNAEB 2027: plazo hasta el 29 de enero (12 de marzo para la de práctica), requisitos y montos de la Presidente de la República, Indígena, BIT, BAES y TNE.',
    category: 'educacion',
    categoryLabel: 'Educación',
    keywords: [
      'becas junaeb 2027',
      'postulacion becas junaeb 2027',
      'renovacion becas junaeb 2027',
      'beca presidente de la republica 2027',
      'beca indigena junaeb 2027',
      'beca mantencion educacion superior bmes',
      'tne 2027 revalidacion',
      'portal de becas junaeb',
    ],
    publishedAt: FECHA_OLA3,
    updatedAt: '2026-12-25',
    readingTime: 13,
    relatedCalculators: [
      'calculadora-utm-clp',
      'calculadora-promedio-notas',
      'calculadora-becas-gratuidad',
      'calculadora-puntaje-ponderado-paes',
    ],
    relatedArticles: [
      'beca-presidente-republica-indigena-junaeb-2027',
      'resultados-fuas-2027-fechas-apelacion',
    ],
    sources: [
      { label: 'JUNAEB — Portal oficial de Becas 2027', url: URL_JUNAEB },
      { label: 'ChileAtiende — Becas JUNAEB y requisitos vigentes', url: URL_CHILEATIENDE },
      { label: 'TNE — Tarjeta Nacional Estudiantil', url: URL_TNE },
      { label: 'CONADI — Certificado de Calidad Indígena', url: URL_CONADI },
      { label: 'Ayuda Mineduc — Becas de mantención', url: URL_AYUDA_MINEDUC },
    ],
    sections: [
      section(
        'ventana-junaeb-2027',
        'Calendario oficial JUNAEB 2027: por qué postular aunque no tengas matrícula',
        `<p>La Junta Nacional de Auxilio Escolar y Becas (<strong>JUNAEB</strong>) mantiene abierta la convocatoria unificada de postulación y renovación 2027 desde el <strong>1 de diciembre de 2026 hasta el 29 de enero de 2027 a las 12:00 horas</strong>. Quienes esperan al mediodía del último día suelen toparse con saturación de la plataforma en ${ext(URL_JUNAEB, 'junaeb.cl')} o descubrir a destiempo que les faltaba actualizar el Registro Social de Hogares (RSH) o tramitar su certificado CONADI.</p>
<p>Un dato operativo decisivo evita que miles de escolares y jóvenes de educación superior pierdan el plazo cada verano: <strong>no necesitas estar matriculado en 2027 ni tener el año escolar cerrado para iniciar y enviar el formulario</strong>. El Portal de Becas permite registrar tu establecimiento, carrera o institución estimada; una vez que cierran las actas escolares y las casas de estudios reportan sus matrículas definitivas en marzo, JUNAEB cruza esos registros con el Ministerio de Educación para activar los pagos.</p>
<aside class="callout callout--info"><div class="callout__body"><strong>Diferencia clave con el FUAS del Mineduc</strong><p>Completar el FUAS en octubre o en el segundo periodo de verano sirve para Gratuidad, becas de arancel y créditos (FSCU y CAE), pero <strong>no reemplaza la solicitud en el Portal de Becas JUNAEB</strong>. Si quieres postular o renovar la Beca Presidente de la República, la Beca Indígena o la Beca de Integración Territorial, debes enviar una solicitud propia en junaeb.cl antes del 29 de enero de 2027 a las 12:00 horas. La Beca Práctica Técnico Profesional también se pide ahí, pero su plazo llega hasta el 12 de marzo de 2027 a las 12:00 horas. Verifica además las fichas actualizadas en ${ext(URL_CHILEATIENDE, 'ChileAtiende')}.</p></div></aside>
<p>Antes de revisar beca por beca, conviene ubicar tu situación familiar con nuestro <a href="/becas-2027">simulador integral de becas del Estado 2027</a>, que cruza nivel educacional, tramo RSH, promedio de notas y puntaje PAES para mostrar qué programas admiten ingreso nuevo y cuáles operan exclusivamente por renovación.</p>`,
      ),
      section(
        'matriz-programas-junaeb-2027',
        'Mapa comparativo de todas las becas y apoyos JUNAEB 2027',
        `<p>JUNAEB gestiona beneficios con naturaleza distinta: becas monetarias de libre disposición depositadas en CuentaRUT, apoyos de alimentación mensual mediante tarjeta electrónica y rebajas de transporte público. La tabla siguiente consolida los parámetros vigentes para 2027 usando el valor de la UTM de referencia (${formatCLP(UTM.valor)} al ${UTM.fecha_actualizacion}).</p>
<div class="table-scroll">
<table>
<thead>
<tr><th>Programa JUNAEB</th><th>Acceso 2027</th><th>Nivel cubierto</th><th>Monto referencial y cuotas</th><th>Tope RSH y notas mínimas</th></tr>
</thead>
<tbody>
<tr><td><a href="/becas-2027/beca-presidente-de-la-republica">Beca Presidente de la República (BPR)</a></td><td>Nueva solo en Media; en Superior solo renovación</td><td>Media y pregrado Superior</td><td>6,2 UTM Media (${formatCLP(BPR_EQ.mediaAnualClp)} ref.) · 12,4 UTM Superior (${formatCLP(BPR_EQ.superiorAnualClp)} ref.) en hasta 10 cuotas</td><td>RSH hasta 40% (renovación: hasta 70% si te becaron hasta 2022) · Nota &ge; 6,0 Media; &ge; 5,0 Superior + PAES &ge; 485 en Ues</td></tr>
<tr><td><a href="/becas-2027/beca-indigena-junaeb">Beca Indígena (BI)</a></td><td>Postulación nueva y renovación</td><td>Básica (5°–8°*), Media y Superior</td><td>Básica ${formatCLP(BI.basicaAnualClp)} (2 cuotas) · Media ${formatCLP(BI.mediaAnualClp)} (2 cuotas) · Superior ${formatCLP(BI.superiorAnualClp)} (10 cuotas)</td><td>CONADI + RSH &le; 60% (70% para renovar; 80% Rapa Nui) · Nota &ge; 5,0 escolar; &ge; 4,5 Superior</td></tr>
<tr><td><a href="/becas-2027/beca-mantencion-educacion-superior">Beca Mantención Ed. Superior (BMES)</a></td><td>Sin postulación nueva (solo renovación automática)</td><td>Cohortes vigentes pregrado</td><td>${formatCLP(BMES.anualClp)}/año en 10 cuotas (~${formatCLP(BMES_CUOTA)}/mes)</td><td>Cohorte histórica vigente con beneficio de arancel Mineduc activo</td></tr>
<tr><td><a href="/becas-2027/beca-integracion-territorial">Beca Integración Territorial (BIT)</a></td><td>Postulación y renovación</td><td>Media y Superior zonas aisladas</td><td>18,7 UTM al año (${formatCLP(Math.round(18.7 * UTM.valor))} ref.) en 10 cuotas + traslado en 2 cuotas (3,73 a 18,65 UTM según origen)</td><td>Domicilio familiar en Aysén, Magallanes, Palena, Chiloé, Isla de Pascua o Juan Fernández + RSH &le; 80% · Nota &ge; 5,0</td></tr>
<tr><td><a href="/becas-2027/beca-practica-tecnico-profesional">Beca Práctica Técnico Profesional (BPTP)</a></td><td>Postulación online hasta el 12 de marzo de 2027</td><td>Estudiantes desde 3° medio y egresados EMTP en práctica</td><td>$65.000 en una cuota</td><td>Matrícula de práctica e informe del docente supervisor</td></tr>
<tr><td><a href="/educacion/beca-baes">Beca Alimentación Ed. Superior (BAES)</a></td><td>Asignación automática (sin postulación aparte)</td><td>Pregrado con beneficio Mineduc</td><td>${formatCLP(BAES_AMOUNTS.resto)}/mes nacional · ${formatCLP(BAES_AMOUNTS.magallanes)}/mes Magallanes (10 cargas ref.)</td><td>Deciles 1 al 6 con Gratuidad, beca de arancel, FSCU o CAE</td></tr>
<tr><td><a href="/becas-2027/tne-2027-revalidacion">Tarjeta Nacional Estudiantil (TNE)</a></td><td>Gestión colegio/IES + foto o revalidación</td><td>5° básico a 4° medio y Superior</td><td>Tarifa liberada en Básica y rebajada en Media/Superior los 365 días</td><td>Sin RSH en subvencionados/públicos; carta de desmedro en particulares pagados</td></tr>
</tbody>
</table>
</div>
<p><small>*Excepción Beca Indígena en Educación Básica: estudiantes acreditados de los pueblos Yagán y Kawésqar pueden acceder desde 1° básico en adelante.</small></p>`,
      ),
      section(
        'bpr-indigena-bmes-reglas',
        'BPR, Beca Indígena y BMES: las reglas que suelen frenar el pago',
        `<p>Quienes se acercan por primera vez a las becas de mantención cometen tres equivocaciones recurrentes que derivan en rechazo automático o pérdida de continuidad. Revisar la mecánica exacta de cada programa evita falsas expectativas cuando ya cerraron los plazos.</p>
<h3>Beca Presidente de la República (BPR): valor en UTM y cierre de ingreso en Superior</h3>
<p>La BPR se expresa por ley en Unidades Tributarias Mensuales, lo que protege el poder adquisitivo frente a la inflación anual: entrega <strong>6,2 UTM al año en Enseñanza Media</strong> y <strong>12,4 UTM al año en Educación Superior</strong>, fraccionadas en hasta diez depósitos mensuales entre marzo y diciembre. Con la UTM de referencia actual (${formatCLP(UTM.valor)}), eso representa aproximadamente <strong>${formatCLP(BPR_EQ.mediaAnualClp)} anuales</strong> (~${formatCLP(BPR_EQ.mediaCuotaMensual10Clp)} por cuota) en liceo y <strong>${formatCLP(BPR_EQ.superiorAnualClp)} anuales</strong> (~${formatCLP(BPR_EQ.superiorCuotaMensual10Clp)} por cuota) en universidad, IP o CFT. Si quieres proyectar meses futuros, usa la <a href="/calculadoras/calculadora-utm-clp">calculadora UTM a pesos chilenos</a>.</p>
<p>El punto intransable de la BPR es su puerta de entrada: <strong>en Educación Superior NO existen postulaciones nuevas</strong>. Solo acceden a los 12,4 UTM anuales quienes ya ganaron la beca en Enseñanza Media (con RSH hasta 40% y promedio &ge; 6,0) y la renuevan sin interrupción al entrar a educación superior cumpliendo dos condiciones adicionales: mantener un promedio universitario o técnico &ge; 5,0 y, si ingresan a una universidad, acreditar puntaje promedio PAES &ge; 485 puntos entre Competencia Lectora y Matemática 1.</p>
<h3>Beca Indígena (BI): certificado CONADI y flexibilidad de RSH</h3>
<p>Administrada junto con el registro de ${ext(URL_CONADI, 'CONADI')}, la Beca Indígena sí permite postulaciones nuevas en los tres niveles. Sus montos referenciales ascienden a <strong>${formatCLP(BI.basicaAnualClp)} anuales</strong> en Básica (dos cuotas semestrales de ~${formatCLP(BI_BASICA_CUOTA)}), <strong>${formatCLP(BI.mediaAnualClp)} anuales</strong> en Media (dos cuotas de ~${formatCLP(BI_MEDIA_CUOTA)}) y <strong>${formatCLP(BI.superiorAnualClp)} anuales</strong> en Educación Superior (hasta diez pagos mensuales de ~${formatCLP(BI_SUPERIOR_CUOTA)}).</p>
<p>Fíjate en la escalera de requisitos socioeconómicos: para postular por primera vez el hogar debe ubicarse hasta el <strong>60% del RSH</strong>; sin embargo, si ya eras becario y renuevas en el mismo nivel, el límite se amplía hasta el <strong>70% del RSH</strong> para no castigar mejoras salariales moderadas del grupo familiar, mientras en Rapa Nui el techo llega al <strong>80%</strong>. En rendimiento escolar se pide promedio &ge; 5,0 en Básica, Media y egreso de cuarto medio al entrar a primer año superior; luego, para continuar renovando en educación superior, el umbral baja a &ge; 4,5. Revisa el análisis detallado de ambos programas en nuestro artículo <a href="/blog/beca-presidente-republica-indigena-junaeb-2027">Beca Presidente de la República y Beca Indígena JUNAEB 2027</a>.</p>
<h3>Beca de Mantención Educación Superior (BMES): por qué no aparece botón de postulación</h3>
<p>Muchos estudiantes que egresan de cuarto medio buscan en el portal cómo solicitar la BMES (${formatCLP(BMES.anualClp)} anuales en diez cuotas de ~${formatCLP(BMES_CUOTA)}). La respuesta es directa: <strong>la BMES no admite postulaciones nuevas</strong>. Funciona exclusivamente por renovación automática para cohortes antiguas que ya venían recibiendo el aporte y conservan vigente un beneficio de arancel del Mineduc. Si ingresas a primer año en 2027, el respaldo alimentario que se asigna automáticamente con Gratuidad, becas Mineduc o créditos (dentro del 60% RSH) es la <a href="/educacion/beca-baes">Beca BAES</a>.</p>`,
      ),
      section(
        'territoriales-bptp-baes',
        'Becas territoriales (BIT), Práctica Técnico Profesional (BPTP) y enlace con BAES',
        `<p>Fuera de las tres becas masivas de mantención, JUNAEB sostiene líneas focalizadas que marcan la diferencia en presupuesto familiar para regiones extremas y liceos técnicos:</p>
<ul>
<li><strong>Beca de Integración Territorial (BIT) y becas de zonas aisladas:</strong> dirigida a estudiantes de Enseñanza Media y Educación Superior con domicilio familiar en Aysén, Magallanes, Palena, Chiloé, Isla de Pascua o Juan Fernández que deben mudarse fuera de su localidad porque no existe oferta formativa equivalente. Paga 18,7 UTM al año en 10 cuotas y una asignación de traslado en 2 cuotas: 18,65 UTM desde Isla de Pascua, 5,79 UTM desde Los Lagos, Aysén y Magallanes, y 3,73 UTM desde Juan Fernández. Exige RSH hasta el 80%; en paralelo operan la <em>Beca Patagonia Aysén</em> y la <em>Beca Residencia Indígena</em>, sujetas a verificación de domicilio en el RSH.</li>
<li><strong>Beca Práctica Técnico Profesional (BPTP):</strong> paga $65.000 en una cuota a estudiantes desde 3° medio y egresados de Enseñanza Media Técnico Profesional (EMTP) matriculados para hacer su práctica. Se postula hasta el <strong>12 de marzo de 2027 a las 12:00 horas</strong>, más tarde que las demás. No exige un tramo máximo del RSH, pero el docente que supervisa la práctica debe subir el informe a la plataforma JUNAEB. Es compatible con las becas de mantención, como la Presidente de la República y la Indígena.</li>
<li><strong>Beca de Alimentación para la Educación Superior (BAES):</strong> no requiere formulario adicional; al adjudicarte Gratuidad, una beca de arancel, FSCU o CAE dentro de los deciles 1 al 6, JUNAEB carga automáticamente el monto mensual (${formatCLP(BAES_AMOUNTS.resto)} en territorio continental y ${formatCLP(BAES_AMOUNTS.magallanes)} en Magallanes, referencia vigente) utilizable solo en comercios adheridos de Pluxee o Edenred sin productos con tres o más sellos «Alto en». Calcula tu gasto diario hábil en la <a href="/educacion/beca-baes">calculadora de Beca BAES</a>.</li>
</ul>
<div class="numeric-example">
<p class="numeric-example__title">Ejemplo presupuestario real: hogar RSH 40% con calidad indígena y dos hijos estudiando en 2027</p>
<p>Supongamos una familia de Concepción en el tramo 40% del RSH: la hija menor cursa 2° medio con promedio 6,3 (gana BPR Media) y el hijo mayor cursa 2° año de Técnico en Enfermería con Gratuidad, acreditación CONADI y promedio 5,2 (renueva Beca Indígena Superior y recibe BAES automática):</p>
<ul>
<li>BPR Enseñanza Media (6,2 UTM con UTM ${formatCLP(UTM.valor)}): <strong>${formatCLP(BPR_EQ.mediaAnualClp)}/año</strong> (~${formatCLP(BPR_EQ.mediaCuotaMensual10Clp)}/mes en 10 cuotas).</li>
<li>Beca Indígena Educación Superior (10 cuotas): <strong>${formatCLP(BI.superiorAnualClp)}/año</strong> (~${formatCLP(BI_SUPERIOR_CUOTA)}/mes).</li>
<li>Ingreso en efectivo mensual conjunto (marzo a diciembre): <strong>${formatCLP(FAMILIA_JUNAEB_MENSUAL_10)}/mes</strong> (${formatCLP(FAMILIA_JUNAEB_EFECTIVO)} al año en CuentaRUT).</li>
<li>Beca BAES automática del hijo mayor (10 cargas ref. ${formatCLP(BAES_AMOUNTS.resto)}/mes): <strong>${formatCLP(BAES_ANUAL_RESTO)}/año</strong> exclusivos para alimentación (en Magallanes equivaldría a ${formatCLP(BAES_ANUAL_MAGALLANES)}/año).</li>
</ul>
<p class="total">Respaldo anual combinado JUNAEB del hogar: ${formatCLP(FAMILIA_JUNAEB_CON_BAES)} (sin contar el ahorro en pasajes con TNE 365 días)</p>
</div>`,
      ),
      section(
        'tne-2027-primera-vez-revalidacion',
        'TNE 2027: primera vez, colegios particulares pagados y revalidación',
        `<p>La <strong>Tarjeta Nacional Estudiantil (TNE)</strong> reduce de forma permanente el costo de movilización diaria: concede <strong>tarifa liberada en Educación Básica</strong> y <strong>tarifa escolar rebajada en Enseñanza Media y Educación Superior</strong> las 24 horas del día, los <strong>365 días del año</strong>, incluyendo vacaciones de verano, fines de semana y feriados, conforme a la regulación difundida en ${ext(URL_TNE, 'tne.cl')}.</p>
<p>El trámite correcto en 2027 depende de si cambias de ciclo escolar o continúas en el mismo nivel:</p>
<ol>
<li><strong>Tarjeta por primera vez (5° básico, 1° medio y 1° año de Educación Superior):</strong> debes realizar la captura fotográfica oficial en línea a través de tne.cl o en módulos presenciales habilitados apenas te matricules. En Educación Superior, además, tu casa de estudios te inscribe en la nómina institucional y gestiona el arancel administrativo de emisión.</li>
<li><strong>Estudiantes de colegios particulares pagados:</strong> la TNE no se habilita automáticamente por matrícula. El establecimiento debe emitir y gestionar ante JUNAEB la <strong>carta de desmedro socioeconómico</strong> que respalda la necesidad del beneficio según los criterios vigentes.</li>
<li><strong>Revalidación anual (quienes siguen con plástico vigente en buen estado):</strong> el periodo de vigencia del año previo suele expirar a fines de mayo. Antes de ese cierre debes revalidar: en la <strong>Región Metropolitana</strong> basta con insertar la tarjeta en un tótem bip! hasta visualizar el aviso «Pase extendido»; en <strong>regiones</strong> corresponde acercarse al módulo de pegado del sello holográfico 2027 o validación electrónica del transporte local.</li>
<li><strong>Reposición por extravío o daño:</strong> si el chip dejó de leer o perdiste la tarjeta, tramita la reposición en tne.cl adjuntando cédula vigente y certificado de alumno regular (en colegios públicos y subvencionados es gratuita; en educación superior contempla un cobro administrativo reducido).</li>
</ol>
<aside class="callout callout--warning"><div class="callout__body"><strong>Evita quedar pagando tarifa adulto en junio</strong><p>Si dejas vencer el plazo habitual de mayo sin pasar tu tarjeta por un tótem bip! o sin pegar el sello regional 2027, el validador del transporte público cobrará tarifa completa de adulto desde el día siguiente al vencimiento hasta que regularices la revalidación.</p></div></aside>`,
      ),
      section(
        'pasos-cuentarut-incompatibilidades',
        'Paso a paso en el Portal JUNAEB, CuentaRUT y reglas de compatibilidad',
        `<p>Para evitar observaciones que congelen los depósitos hasta el segundo semestre, sigue esta secuencia ordenada antes del <strong>29 de enero de 2027 a las 12:00 horas</strong>:</p>
<ol>
<li><strong>Audita tu Registro Social de Hogares (RSH):</strong> ingresa a registrosocial.gob.cl con ClaveÚnica y confirma que tu tramo esté actualizado y refleje tu comuna real (vital para BIT y Rapa Nui). JUNAEB asigna las becas con el tramo que tengas el <strong>1 de febrero de 2027</strong>. Si pediste corrección de ingresos, recuerda que el cambio puede demorar entre 1 y 2 meses en consolidarse.</li>
<li><strong>Verifica acreditación CONADI si postulas a Beca Indígena:</strong> descarga o solicita con antelación tu certificado oficial en ${ext(URL_CONADI, 'conadi.gob.cl')}; una carta de comunidad local no reemplaza el registro nacional.</li>
<li><strong>Completa el formulario en junaeb.cl sin esperar matrícula definitiva:</strong> crea o recupera tu clave en el Portal de Becas, selecciona postulación o renovación, ingresa tus datos estimados de establecimiento o carrera y presiona <em>Enviar</em>. Descarga el comprobante en PDF con fecha y folio.</li>
<li><strong>Habilita tu CuentaRUT BancoEstado a nombre del estudiante:</strong> JUNAEB deposita las cuotas de BPR, Beca Indígena, BMES y BPTP directamente en la CuentaRUT del beneficiario (o del tutor legal habilitado en educación básica). Una cuenta bloqueada o inactiva retrasa el abono aunque la beca figure aprobada.</li>
<li><strong>Revisa compatibilidades entre programas:</strong> las becas monetarias de libre disposición de JUNAEB (como BPR, Beca Indígena y BMES) son compatibles con beneficios de arancel del Mineduc (Gratuidad, Bicentenario, Nuevo Milenio) y con la BAES, pero <strong>no se acumulan dos becas de mantención en dinero de JUNAEB a la vez</strong>. Si obtienes más de una, JUNAEB mantiene la de mayor monto. La Beca Práctica Técnico Profesional es la excepción: es complementaria y se puede recibir junto con ellas.</li>
</ol>
<p>¿También postulaste a financiamiento de arancel universitario o técnico? Revisa nuestra <a href="/guias/becas-y-creditos-educacion-superior-chile-2027">guía de becas y créditos de educación superior 2027</a> y el calendario completo de <a href="/blog/resultados-fuas-2027-fechas-apelacion">resultados y apelación FUAS 2027</a>.</p>`,
      ),
    ],
  },

  // ============================================
  // GUÍA 2: Becas ANID Magíster y Doctorado 2027
  // ============================================
  {
    slug: 'becas-anid-magister-doctorado-2027',
    title: 'Becas ANID Magíster y Doctorado 2027: montos',
    intent:
      '¿Cuánto pagan las becas ANID de Magíster Nacional y Doctorado Nacional en 2027, cómo opera el reajuste por IPC, qué brecha de arancel queda de bolsillo y cómo se comparan con Becas Chile Extranjero?',
    description:
      'Guía práctica de Becas ANID Postgrado 2027: manutención base y reajuste IPC, topes de arancel ($1.000.000 y $2.700.000), salud ($407.880), 5% hijos, gastos de tesis y Becas Chile.',
    category: 'educacion',
    categoryLabel: 'Educación',
    keywords: [
      'becas anid 2027',
      'beca magister nacional anid 2027',
      'beca doctorado nacional anid 2027',
      'montos beca anid reajuste ipc',
      'gastos operacionales tesis doctorado anid',
      'becas chile extranjero retribucion',
      'brecha arancel beca anid',
    ],
    publishedAt: FECHA_OLA3,
    updatedAt: FECHA_OLA3,
    readingTime: 14,
    relatedCalculators: [
      'calculadora-ipc',
      'calculadora-uf-clp',
      'calculadora-promedio-notas',
      'calculadora-utm-clp',
    ],
    relatedArticles: [
      'beca-magister-nacional-anid-2027-requisitos-montos',
      'cae-vs-fondo-solidario-fscu-2027',
    ],
    sources: [
      { label: 'ANID — Subdirección de Capital Humano y concursos', url: URL_ANID },
      { label: 'Fondos.gob.cl — Convocatorias de postgrado ANID', url: URL_FONDOS_GOB },
      { label: 'ChileAtiende — Becas de Magíster y Doctorado Nacional ANID', url: URL_CHILEATIENDE },
      { label: 'BCN — Ley 21.105 que crea el Ministerio de Ciencia y la ANID', url: URL_BCN_LEY_21105 },
      { label: 'BCN — Ley 21.091 sobre Educación Superior y acreditación CNA', url: URL_BCN_LEY_21091 },
    ],
    sections: [
      section(
        'estructura-anid-postgrado-2027',
        'Arquitectura de las Becas ANID 2027: mérito académico sin filtro RSH',
        `<p>A diferencia de Gratuidad o las becas JUNAEB, los concursos de postgrado de la Agencia Nacional de Investigación y Desarrollo (<strong>ANID</strong>) <strong>no exigen Registro Social de Hogares ni evaluación socioeconómica FUAS</strong>. La selección en ${ext(URL_ANID, 'anid.cl')} y ${ext(URL_FONDOS_GOB, 'fondos.gob.cl')} se decide por mérito académico, trayectoria investigativa, coherencia de los objetivos de estudio y calidad acreditada del programa de destino.</p>
<p>Comprender la estructura exacta de sus asignaciones antes de aceptar una carta de admisión universitaria resulta decisivo por dos motivos prácticos: primero, la <strong>manutención anual se reajusta por IPC mediante resolución exenta de ANID</strong>, de modo que la cifra normativa original difiere del depósito efectivo de cada convocatoria; segundo, el <strong>aporte estatal para arancel y matrícula tiene un techo fijo anual</strong> que suele quedar por debajo del arancel real que cobran muchos programas chilenos, generando una brecha mensual que debes presupuestar o negociar con tu facultad.</p>
<div class="table-scroll">
<table>
<thead>
<tr><th>Componente de la beca</th><th><a href="/becas-2027/beca-magister-nacional-anid">Magíster Nacional ANID</a></th><th><a href="/becas-2027/beca-doctorado-nacional-anid">Doctorado Nacional ANID</a></th></tr>
</thead>
<tbody>
<tr><td>Duración máxima ordinaria</td><td>Hasta 2 años (24 meses)</td><td>Hasta 4 años (48 meses) + hasta 6 meses extensión redacción tesis</td></tr>
<tr><td>Manutención base anual referencial</td><td>Hasta ${formatCLP(CONSTANTES_BECAS_2027.anid.magister.manutencionBaseAnualClp)}/año (${formatCLP(ANID_MAG_BASE.manutencionMensualClp)}/mes ref., reajustable por IPC)</td><td>Base original ${formatCLP(CONSTANTES_BECAS_2027.anid.doctorado.manutencionBaseAnualClp)}/año reajustable anualmente por IPC vía resolución ANID</td></tr>
<tr><td>Tope anual arancel y matrícula (pagado a la U)</td><td>Hasta ${formatCLP(CONSTANTES_BECAS_2027.anid.magister.arancelTopeAnualClp)}/año</td><td>Hasta ${formatCLP(CONSTANTES_BECAS_2027.anid.doctorado.arancelTopeAnualClp)}/año</td></tr>
<tr><td>Cobertura de salud anual</td><td>Hasta ${formatCLP(CONSTANTES_BECAS_2027.anid.saludAnualClp)}/año</td><td>Hasta ${formatCLP(CONSTANTES_BECAS_2027.anid.saludAnualClp)}/año</td></tr>
<tr><td>Asignación por hijo/a menor de 18 años</td><td>5% de la manutención mensual por cada hijo/a</td><td>5% de la manutención mensual por cada hijo/a</td></tr>
<tr><td>Extensión pre y postnatal</td><td>Hasta 6 meses adicionales</td><td>Hasta 6 meses adicionales</td></tr>
<tr><td>Beneficios complementarios de investigación</td><td>No contempla gastos operacionales de tesis</td><td>Gastos operacionales hasta ${formatCLP(CONSTANTES_BECAS_2027.anid.doctorado.gastosOperacionalesAnualClp)}/año (renovables 2° año), pasantías y cotutelas concursables</td></tr>
</tbody>
</table>
</div>
<p>Puedes proyectar tu flujo exacto según tus años de estudio, cantidad de hijos y arancel real directamente en la <a href="/becas-2027">Calculadora ANID 2027 del hub de becas</a>.</p>`,
      ),
      section(
        'reajuste-ipc-y-simulaciones',
        'Cómo funciona el reajuste por IPC y escenarios financieros reales',
        `<p>Quienes leen por primera vez el decreto o las fichas históricas de ${ext(URL_CHILEATIENDE, 'ChileAtiende')} suelen alarmarse al ver la base normativa de ${formatCLP(CONSTANTES_BECAS_2027.anid.doctorado.manutencionBaseAnualClp)} anuales en Doctorado Nacional. Esa cifra representa la base normativa original sobre la cual ANID dicta cada año una resolución que incorpora la variación acumulada del Índice de Precios al Consumidor (IPC). En Magíster Nacional ocurre el mismo principio de actualización por IPC sobre la base de ${formatCLP(CONSTANTES_BECAS_2027.anid.magister.manutencionBaseAnualClp)} anuales.</p>
<p>Por el contrario, los <strong>topes de arancel</strong> (${formatCLP(1_000_000)} en Magíster y ${formatCLP(2_700_000)} en Doctorado) y la <strong>asignación anual de salud</strong> (${formatCLP(407_880)}) permanecen establecidos como techos fijos en las bases concursales hasta que una modificación reglamentaria los altere. La siguiente tabla ilustra cuatro escenarios calculados con nuestra función productiva para un Doctorado Nacional de 4 años con arancel real de ${formatCLP(4_100_000)} anuales y dos años adjudicados de gastos operacionales de tesis (${formatCLP(2_678_000)} × 2 = ${formatCLP(ANID_DOC_BASE.gastosOperacionalesTotalClp)}):</p>
<div class="table-scroll">
<table>
<thead>
<tr><th>Escenario Doctorado (4 años · arancel ${formatCLP(4_100_000)}/año)</th><th>Manutención anual</th><th>Ingreso mensual (incl. hijos)</th><th>Brecha arancel bolsillo/año</th><th>Total beneficio estatal 4 años*</th></tr>
</thead>
<tbody>
<tr><td>Base original (0% IPC · 0 hijos)</td><td>${formatCLP(ANID_DOC_BASE.manutencionAnualClp)}</td><td>${formatCLP(ANID_DOC_BASE.ingresoMensualTotalClp)}/mes</td><td>${formatCLP(ANID_DOC_BASE.brechaArancelAnualBolsilloClp)}/año</td><td>${formatCLP(ANID_DOC_BASE.totalBeneficioEstatalProgramaClp)}</td></tr>
<tr><td>Simulación +25% IPC acumulado (0 hijos)</td><td>${formatCLP(ANID_DOC_IPC25.manutencionAnualClp)}</td><td>${formatCLP(ANID_DOC_IPC25.ingresoMensualTotalClp)}/mes</td><td>${formatCLP(ANID_DOC_IPC25.brechaArancelAnualBolsilloClp)}/año</td><td>${formatCLP(ANID_DOC_IPC25.totalBeneficioEstatalProgramaClp)}</td></tr>
<tr><td>Simulación +35% IPC acumulado (2 hijos &lt; 18)</td><td>${formatCLP(ANID_DOC_IPC35_2H.manutencionAnualClp)}</td><td><strong>${formatCLP(ANID_DOC_IPC35_2H.ingresoMensualTotalClp)}/mes</strong></td><td>${formatCLP(ANID_DOC_IPC35_2H.brechaArancelAnualBolsilloClp)}/año</td><td>${formatCLP(ANID_DOC_IPC35_2H.totalBeneficioEstatalProgramaClp)}</td></tr>
<tr><td>Simulación +45% IPC acumulado (0 hijos)</td><td>${formatCLP(ANID_DOC_IPC45.manutencionAnualClp)}</td><td>${formatCLP(ANID_DOC_IPC45.ingresoMensualTotalClp)}/mes</td><td>${formatCLP(ANID_DOC_IPC45.brechaArancelAnualBolsilloClp)}/año</td><td>${formatCLP(ANID_DOC_IPC45.totalBeneficioEstatalProgramaClp)}</td></tr>
</tbody>
</table>
</div>
<p><small>*Incluye 4 años de manutención, asignación por hijos, cobertura de salud (${formatCLP(407_880)}/año), aporte de arancel (${formatCLP(2_700_000)}/año) más 2 años concursables de gastos operacionales (${formatCLP(5_356_000)}). Para verificar la variación histórica del IPC en Chile, consulta nuestra <a href="/calculadoras/calculadora-ipc">calculadora de IPC</a>.</small></p>
<div class="numeric-example">
<p class="numeric-example__title">Comparación rápida en Magíster Nacional (2 años · arancel real ${formatCLP(3_100_000)}/año)</p>
<p>Un postulante con un hijo menor de 18 años en un Magíster acreditado de ${formatCLP(3_100_000)} anuales recibe sobre la base referencial:</p>
<ul>
<li>Manutención mensual base: ${formatCLP(ANID_MAG_1_HIJO.manutencionMensualClp)}/mes + 5% por 1 hijo (${formatCLP(ANID_MAG_1_HIJO.asignacionHijosMensualTotalClp)}/mes) = <strong>${formatCLP(ANID_MAG_1_HIJO.ingresoMensualTotalClp)}/mes</strong>.</li>
<li>Aporte ANID directo a la universidad: <strong>${formatCLP(ANID_MAG_1_HIJO.aporteArancelAnualAnidClp)}/año</strong> (tope legal), más cobertura de salud de ${formatCLP(ANID_MAG_1_HIJO.coberturaSaludAnualClp)}/año.</li>
<li>Brecha real de arancel de bolsillo: ${formatCLP(ANID_MAG_1_HIJO.brechaArancelAnualBolsilloClp)}/año (${formatCLP(ANID_MAG_1_HIJO.brechaArancelTotalProgramaClp)} en los 2 años, equivalentes a ~${formatCLP(ANID_MAG_1_HIJO.brechaArancelMensualReferencialClp)}/mes si la universidad no condona la diferencia).</li>
</ul>
<p class="total">Total beneficio estatal 2 años (sin reajuste IPC): ${formatCLP(ANID_MAG_1_HIJO.totalBeneficioEstatalProgramaClp)}</p>
</div>`,
      ),
      section(
        'brecha-arancel-y-beneficios-complementarios',
        'Brecha de arancel, gastos operacionales de tesis, salud y pre/postnatal',
        `<p>El cálculo anterior muestra el punto financiero más delicado del postgrado en Chile: si tu universidad cobra ${formatCLP(3_100_000)} por un Magíster o ${formatCLP(4_100_000)} por un Doctorado y no ofrece exención de arancel a becarios ANID, entre un 25% y un 40% de tu manutención mensual terminará devolviéndose a la misma casa de estudios en forma de cuotas de arancel.</p>
<p><strong>Qué preguntar por escrito antes de firmar matrícula:</strong> numerosas universidades chilenas (en particular estatales y CRUCH con políticas activas de investigación) otorgan <em>beca interna de exención de arancel</em> que cubre el 100% de la diferencia sobre el tope ANID para becarios adjudicados, a cambio de mantener buen rendimiento o colaborar en ayudantías acotadas. Pide ese compromiso por escrito a la dirección de postgrado antes de matricular tu programa.</p>
<h3>Cómo se tramitan los beneficios complementarios de Doctorado Nacional</h3>
<p>En Doctorado Nacional, el paquete base cubre hasta 4 años, pero a partir de la aprobación del proyecto de tesis o del examen de calificación el becario puede postular a herramientas concursables adicionales en la plataforma de ANID:</p>
<ul>
<li><strong>Gastos operacionales de tesis:</strong> hasta <strong>${formatCLP(CONSTANTES_BECAS_2027.anid.doctorado.gastosOperacionalesAnualClp)} anuales</strong>, renovables por un segundo año previa rendición técnica y financiera aprobada. Financian reactivos, licencias de software estadístico, trabajo de campo, transcripciones, acceso a archivos, insumos de laboratorio o equipamiento menor indispensable para la tesis.</li>
<li><strong>Pasantías doctorales y cotutelas en el extranjero:</strong> cubren estadías de investigación en universidades o centros internacionales entre 3 y 10 meses (pasantía) o doble grado (cotutela), incluyendo pasajes, manutención diferenciada y seguro médico en el país de acogida según las bases de beneficios complementarios.</li>
<li><strong>Extensión para redacción de tesis (hasta 6 meses):</strong> pensada para becarios que agotan los 48 meses ordinarios y requieren un semestre final para defender su tesis doctoral con informe favorable del profesor guía.</li>
<li><strong>Extensión por pre y postnatal (hasta 6 meses):</strong> disponible tanto en Magíster como en Doctorado Nacional; suspende el reloj ordinario de término de la beca y garantiza continuidad de la manutención durante el periodo de maternidad.</li>
</ul>`,
      ),
      section(
        'becas-chile-extranjero-retribucion',
        'Becas Chile en el Extranjero: cobertura OCDE y obligación legal de retorno',
        `<p>Si evalúas cursar tu Magíster o Doctorado fuera del país mediante <strong>Becas Chile Extranjero</strong> de ANID, el esquema financiero cambia por completo frente a los concursos nacionales. En vez de un monto único en pesos chilenos y un tope bajo de matrícula, las convocatorias al exterior suelen contemplar pasajes aéreos de ida y retorno para el becario (y su núcleo acreditado cuando corresponda), cobertura de arancel y matrícula conforme a los convenios y límites de las bases, asignación mensual de manutención indexada por país de destino según costo de vida, prima anual de seguro de salud, asignación para libros e instalación y beneficios por cónyuge e hijos.</p>
<aside class="callout callout--legal"><div class="callout__body"><strong>Obligación legal de retorno y retribución en Chile</strong><p>Adjudicar una Beca Chile en el Extranjero genera un convenio formal ante el Estado de Chile con <strong>obligación estricta de retornar físicamente al país y acreditar residencia/retribución</strong> por el doble del tiempo financiado (con reglas específicas de reducción cuando la retribución se realiza en regiones distintas de la Región Metropolitana). Incumplir la retribución, no obtener el grado o abandonar injustificadamente habilita a ANID a exigir la restitución total de los fondos en moneda reajustable y ejecutar las garantías del pagaré suscrito.</p></div></aside>
<p>En cambio, las becas nacionales (Magíster Nacional y Doctorado Nacional) se enfocan en la obtención del grado académico dentro del plazo convenido, la entrega de informes anuales de avance y el cumplimiento de la dedicación exclusiva declarada, sin la cláusula migratoria de retorno desde el exterior. Compara ambos caminos evaluando no solo el prestigio del departamento extranjero, sino también tu proyecto familiar y laboral a cinco años plazo.</p>`,
      ),
      section(
        'checklist-admisibilidad-anid-2027',
        'Checklist de admisibilidad y criterios de evaluación que definen el puntaje',
        `<p>En los concursos ANID, un porcentaje elevado de postulantes con excelente promedio queda <em>fuera de bases</em> en el filtro administrativo inicial antes de que el comité disciplinar lea su propuesta. Para que tu carpeta supere la admisibilidad sin tropiezos y maximice puntaje, prepara estos seis respaldos con al menos un mes de margen:</p>
<ol>
<li><strong>Acreditación CNA vigente del programa:</strong> comprueba en el registro de la Comisión Nacional de Acreditación que tu Magíster o Doctorado aparezca acreditado (no «en proceso» ni vencido sin prórroga legal) al cierre de la convocatoria.</li>
<li><strong>Certificado oficial de notas y ranking de egreso de pregrado:</strong> ANID exige acreditar tanto tu nota final de licenciatura o título (en escala de 1,0 a 7,0 o equivalente oficial) como tu <strong>posición en el ranking de egreso de tu cohorte</strong> emitida por la universidad de origen. Solicitar el certificado de ranking demora semanas en varias universidades; pídelo primero.</li>
<li><strong>Cartas de recomendación confidenciales cargadas a tiempo:</strong> dos evaluadores académicos deben subir directamente sus cartas en la plataforma antes del cierre exacto. Aunque tú envíes tu postulación, si falta una carta al vencerse la hora límite la solicitud queda inadmisible.</li>
<li><strong>Declaración de intereses, objetivos de estudio y retribución:</strong> redacta metas verificables ligadas a líneas de investigación del claustro receptor, brechas del país y productos concretos (tesis, publicaciones, transferencia tecnológica). Evita párrafos genéricos que sirvan para cualquier universidad.</li>
<li><strong>Productividad científica y experiencia acreditada:</strong> respalda cada artículo publicado, ponencia en congreso, ayudantía universitaria o participación en proyectos FONDECYT/CORFO con certificados o DOI verificables; lo que no tiene documento adjunto no suma puntos en el panel.</li>
<li><strong>Compatibilidad laboral y dedicación exclusiva:</strong> revisa las bases anuales sobre horas máximas permitidas en docencia o actividades remuneradas compatibles con la beca para evitar incumplimientos contractuales posteriores.</li>
</ol>`,
      ),
      section(
        'convenio-dedicacion-rendicion-anid',
        'Convenio ANID, dedicación exclusiva, docencia compatible y renovaciones anuales',
        `<p>Ganar el concurso en la lista de seleccionados es apenas la mitad del trámite administrativo: ningún depósito se activa mientras no aceptes la adjudicación y suscribas el <strong>convenio de beca</strong> dentro del plazo fijado en las bases. Para firmar el convenio necesitas adjuntar la carta de aceptación definitiva (sin condiciones pendientes), el certificado de alumno regular o comprobante de matrícula vigente en el programa acreditado CNA y la documentación de identificación o residencia definitiva en Chile.</p>
<p>Una vez en curso el Magíster o Doctorado, la continuidad del financiamiento durante los 2 o 4 años depende de cumplir reglas de renovación anual estrictas que conviene calendarizar desde el primer semestre:</p>
<ul>
<li><strong>Informe anual de avance académico:</strong> cada año ANID solicita el certificado oficial de notas del periodo cursado, la acreditación de alumno regular vigente y la evaluación del director de programa o profesor guía que certifique avance satisfactorio conforme al plan de estudios. Un retraso en la carga de estos respaldos congela automáticamente los depósitos mensuales siguientes hasta regularizar la carpeta.</li>
<li><strong>Dedicación exclusiva y actividades remuneradas compatibles:</strong> tanto Magíster Nacional como Doctorado Nacional exigen dedicación exclusiva al programa de postgrado. Las bases suelen autorizar actividades académicas o de investigación complementarias (ayudantías de cátedra, docencia universitaria acotada o colaboración en proyectos vinculados a la tesis) siempre que no excedan los topes horarios reglamentarios ni comprometan el plazo de graduación. Mantener un empleo a jornada completa paralelo sin respaldo de bases constituye incumplimiento grave del convenio.</li>
<li><strong>Prohibición de doble financiamiento estatal:</strong> no es posible percibir simultáneamente dos becas de manutención financiadas por el Estado chileno para el mismo periodo de estudios. Sí se permiten aportes institucionales de la universidad receptora orientados a rebajar la brecha de arancel o premios académicos específicos cuando las bases no los prohíben.</li>
<li><strong>Suspensión temporal y cambios extraordinarios:</strong> ante licencias médicas prolongadas, fuerza mayor acreditada o necesidades académicas calificadas (como un cambio de profesor guía o ajustes de tesis), debes elevar una solicitud formal mediante el portal de ayuda al becario de ANID <em>antes</em> de interrumpir el programa; abandonar cursos sin autorización previa arriesga el término anticipado y la restitución de fondos.</li>
</ul>
<p>Si estás preparando tu carpeta para postgrado inicial, profundiza en nuestro artículo <a href="/blog/beca-magister-nacional-anid-2027-requisitos-montos">Beca Magíster Nacional ANID 2027: requisitos, montos y estrategia de arancel</a> o abre directamente la ficha de <a href="/becas-2027/beca-doctorado-nacional-anid">Beca Doctorado Nacional ANID 2027</a>.</p>`,
      ),
    ],
  },

  // ============================================
  // GUÍA 3: Becas y Créditos Educación Superior Chile 2027
  // ============================================
  {
    slug: 'becas-y-creditos-educacion-superior-chile-2027',
    title: 'Becas y créditos educación superior 2027',
    intent:
      '¿Cómo se combinan Gratuidad, las becas de arancel Mineduc, el Fondo Solidario (FSCU) y el CAE en Admisión 2027, cuáles son las fechas oficiales del FUAS y qué rige respecto al proyecto FES?',
    description:
      'Guía integral de financiamiento de pregrado 2027: Gratuidad (RSH <= 60%), Bicentenario, Juan Gómez Millas, Nuevo Milenio, Vocación de Profesor (formulario separado), FSCU, CAE y estado FES.',
    category: 'educacion',
    categoryLabel: 'Educación',
    keywords: [
      'becas y creditos educacion superior 2027',
      'gratuidad 2027 requisitos rsh',
      'beca bicentenario juan gomez millas nuevo milenio 2027',
      'beca vocacion de profesor formulario separado',
      'fondo solidario vs cae 2027',
      'resultados fuas 2027 fechas',
      'proyecto fes admision 2027',
    ],
    publishedAt: FECHA_OLA3,
    updatedAt: FECHA_OLA3,
    readingTime: 15,
    relatedCalculators: [
      'calculadora-becas-gratuidad',
      'calculadora-credito-cae',
      'calculadora-puntaje-ponderado-paes',
      'calculadora-puntaje-nem-ranking',
      'calculadora-utm-clp',
      'calculadora-uf-clp',
    ],
    relatedArticles: [
      'resultados-fuas-2027-fechas-apelacion',
      'cae-vs-fondo-solidario-fscu-2027',
      'beca-presidente-republica-indigena-junaeb-2027',
    ],
    sources: [
      { label: 'Mineduc — Portal Beneficios Estudiantiles', url: URL_BENEFICIOS },
      { label: 'FUAS — Formulario Único de Acreditación Socioeconómica', url: URL_FUAS },
      { label: 'Comisión Ingresa — Crédito con Garantía Estatal (CAE)', url: URL_INGRESA },
      { label: 'ChileAtiende — Becas, Gratuidad y créditos de educación superior', url: URL_CHILEATIENDE },
      { label: 'BCN — Ley 19.287 Fondo Solidario de Crédito Universitario', url: URL_BCN_LEY_19287 },
      { label: 'BCN — Ley 20.027 Crédito con Garantía Estatal (CAE)', url: URL_BCN_LEY_20027 },
      { label: 'BCN — Ley 20.634 Tasa 2% y rebaja 10% renta CAE', url: URL_BCN_LEY_20634 },
      { label: 'BCN — Ley 20.903 Desarrollo Profesional Docente', url: URL_BCN_LEY_20903 },
    ],
    sections: [
      section(
        'mapa-financiamiento-pregrado-2027',
        'Cómo funciona la pirámide de financiamiento universitario y técnico en 2027',
        `<p>Financiar una carrera de pregrado en Chile durante 2027 exige entender dos filtros que corren en paralelo: tu <strong>tramo socioeconómico del Registro Social de Hogares (RSH)</strong> validado mediante el FUAS y el <strong>tipo de institución</strong> donde formalizas matrícula (universidad CRUCH adscrita a Gratuidad, universidad privada acreditada, Instituto Profesional o Centro de Formación Técnica). Una elección de plantel equivocada puede costar millones de pesos al año incluso teniendo el mismo puntaje PAES y el mismo tramo RSH.</p>
<p>Los beneficios que otorga la Subsecretaría de Educación Superior del Mineduc en ${ext(URL_BENEFICIOS, 'beneficiosestudiantiles.cl')} se ordenan en tres peldaños claros: primero la <strong>Gratuidad</strong> (sin copago ni deuda), luego las <strong>becas de arancel</strong> (no reembolsables, pero dejan brecha y matrícula fuera) y por último los <strong>créditos estatales</strong> (Fondo Solidario y CAE), que financian hasta el arancel de referencia o complementan saldos impagos.</p>
<div class="table-scroll">
<table>
<thead>
<tr><th>Beneficio 2027</th><th>Instituciones elegibles</th><th>Tope RSH</th><th>Cobertura oficial</th><th>Requisito académico clave</th></tr>
</thead>
<tbody>
<tr><td><a href="/becas-2027/gratuidad-2027">Gratuidad 2027</a></td><td>Universidades, IP y CFT adscritos</td><td>Hasta 60%</td><td>100% matrícula y arancel (duración formal)</td><td>Sin puntaje PAES mínimo propio (sí admisión carrera)</td></tr>
<tr><td><a href="/becas-2027/beca-bicentenario-2027">Beca Bicentenario (BB)</a></td><td>Universidades CRUCH y privadas adscritas elegibles</td><td>Hasta 70%</td><td>Hasta 100% arancel de referencia anual</td><td>PAES promedio vigente (CL + M1) según bases Mineduc</td></tr>
<tr><td><a href="/becas-2027/beca-juan-gomez-millas-2027">Beca Juan Gómez Millas (BJGM)</a></td><td>Universidades, IP y CFT acreditados (incl. modalidad extranjeros)</td><td>Hasta 70%</td><td>Hasta ${formatCLP(CONSTANTES_BECAS_2027.mineduc.bjgmAnualReferencialClp)}/año al arancel</td><td>PAES promedio vigente (CL + M1) según bases Mineduc</td></tr>
<tr><td><a href="/becas-2027/beca-nuevo-milenio-2027">Beca Nuevo Milenio (BNM)</a></td><td>CFT e IP acreditados</td><td>Hasta 70%</td><td>Aporte anual fijo según tramo y años de acreditación</td><td>Promedio NEM &ge; 5,0 (no exige PAES)</td></tr>
<tr><td><a href="/becas-2027/beca-vocacion-de-profesor-2027">Beca Vocación de Profesor (BVP)</a></td><td>Universidades acreditadas con Pedagogías elegibles</td><td>Sin tope RSH</td><td>Hasta 100% matrícula y arancel + compromiso docente</td><td>PAES destacado + <strong>formulario SEPARADO</strong> (Ley 20.903)</td></tr>
<tr><td><a href="/becas-2027/fondo-solidario-credito-universitario">Fondo Solidario (FSCU)</a></td><td>Exclusivo universidades del CRUCH</td><td>Hasta 80%</td><td>50% a 100% del arancel de referencia (UTM + 2%)</td><td>PAES mínimo vigente + pagaré universitario anual</td></tr>
<tr><td><a href="/calculadoras/calculadora-credito-cae">Crédito CAE</a></td><td>Universidades, IP y CFT acreditados participantes</td><td>Sin tope estricto RSH</td><td>Hasta 100% arancel de referencia (UF + 2%)</td><td>Requisitos académicos de Comisión Ingresa</td></tr>
</tbody>
</table>
</div>`,
      ),
      section(
        'gratuidad-y-becas-mineduc-alerta-bvp',
        'Gratuidad, becas de arancel y la alerta crítica de Vocación de Profesor',
        `<p>Dentro del tramo <strong>RSH hasta 60%</strong>, la <strong>Gratuidad</strong> marca una diferencia patrimonial enorme porque elimina simultáneamente el pago de matrícula anual y la brecha entre arancel real y arancel de referencia durante todos los semestres de la duración formal de tu carrera. Además, adjudicar Gratuidad (o becas/créditos dentro de los seis primeros deciles) dispara automáticamente la entrega de la <a href="/educacion/beca-baes">Beca BAES</a> de JUNAEB para alimentación mensual. Si excedes la duración formal por reprobar ramos, el primer año de atraso tiene un cobro legal acotado hasta el 50% del arancel regulado según las reglas de ${ext(URL_GRATUIDAD, 'Gratuidad Mineduc')}, pero pierdes la cobertura total.</p>
<p>Si tu hogar está entre el <strong>61% y el 70% del RSH</strong> (o si te matriculas en un plantel no adscrito a Gratuidad), entran en acción las becas de arancel del Mineduc:</p>
<ul>
<li><strong>Beca Bicentenario:</strong> la más robusta para carreras universitarias caras, porque financia hasta el 100% del arancel de referencia Mineduc en universidades del CRUCH y privadas adscritas elegibles.</li>
<li><strong>Beca Juan Gómez Millas (y línea Extranjeros):</strong> entrega un aporte referencial de ${formatCLP(CONSTANTES_BECAS_2027.mineduc.bjgmAnualReferencialClp)} al año en universidades, IP y CFT acreditados. Es útil en carreras con aranceles moderados o como base que se complementa con beca interna o crédito.</li>
<li><strong>Beca Nuevo Milenio:</strong> diseñada para el mundo técnico-profesional (CFT e IP acreditados). Su ventaja operativa es que <strong>no pide puntaje PAES</strong>, bastando promedio NEM igual o superior a 5,0 y RSH hasta 70%, con montos escalonados según los años de acreditación institucional.</li>
</ul>
<aside class="callout callout--warning"><div class="callout__body"><strong>ALERTA CRÍTICA: Beca Vocación de Profesor requiere formulario separado</strong><p>Rellenar únicamente el FUAS general <strong>NO te postula a la Beca Vocación de Profesor (BVP)</strong>. Quienes ingresan a Pedagogía, Educación Parvularia, Educación Diferencial o programas de Licenciados/Profesionales elegibles bajo la ${ext(URL_BCN_LEY_20903, 'Ley 20.903')} deben completar un formulario específico e independiente en ${ext(URL_BVP, 'Beneficios Estudiantiles Mineduc')}. La BVP no pide tope RSH, pero obliga a firmar un convenio de retribución laboral en establecimientos municipales, SLEP o particulares subvencionados tras la titulación.</p></div></aside>`,
      ),
      section(
        'brecha-arancel-real-vs-referencia',
        'El costo oculto del pregrado: arancel real vs arancel de referencia',
        `<p>Casi todas las dudas presupuestarias en marzo nacen de confundir dos números distintos: el <strong>arancel real</strong> (el precio anual que fija libremente la universidad, IP o CFT) y el <strong>arancel de referencia</strong> (el techo máximo anual que define el Mineduc para cada carrera en ${ext(URL_ARANCEL_REF, 'aranceles de referencia')}). Salvo en Gratuidad y Vocación de Profesor en carreras elegibles, el Estado nunca financia por sobre el arancel de referencia ni cubre la matrícula anual.</p>
<p>Observa cuánto dinero efectivo sale del bolsillo familiar durante un solo año académico al comparar cinco escenarios reales de financiamiento sobre una carrera universitaria tipo con arancel real de ${formatCLP(5_400_000)}, arancel de referencia de ${formatCLP(4_150_000)} y matrícula de ${formatCLP(260_000)} (más dos referentes técnicos/privados):</p>
<div class="table-scroll">
<table>
<thead>
<tr><th>Escenario de financiamiento</th><th>Arancel real + matrícula</th><th>Cobertura estatal anual</th><th>Brecha de arancel</th><th>Copago anual total (10 cuotas ref.)</th></tr>
</thead>
<tbody>
<tr><td>Gratuidad (IES adscrita · RSH &le; 60%)</td><td>${formatCLP(5_400_000)} + ${formatCLP(260_000)}</td><td>${formatCLP(EJ_GRAT.coberturaArancelAnualClp + EJ_GRAT.coberturaMatriculaClp)}</td><td>${formatCLP(EJ_GRAT.brechaArancelAnualClp)}</td><td><strong>${formatCLP(EJ_GRAT.copagoTotalAnualClp)}</strong> (${formatCLP(EJ_GRAT.copagoMensual10CuotasClp)}/mes)</td></tr>
<tr><td>Beca Bicentenario (100% arancel ref.)</td><td>${formatCLP(5_400_000)} + ${formatCLP(260_000)}</td><td>${formatCLP(EJ_BICENT.coberturaArancelAnualClp)}</td><td>${formatCLP(EJ_BICENT.brechaArancelAnualClp)}</td><td><strong>${formatCLP(EJ_BICENT.copagoTotalAnualClp)}</strong> (~${formatCLP(EJ_BICENT.copagoMensual10CuotasClp)}/mes)</td></tr>
<tr><td>Fondo Solidario CRUCH (cobertura 80% ref.)</td><td>${formatCLP(5_400_000)} + ${formatCLP(260_000)}</td><td>${formatCLP(EJ_FSCU_80.coberturaArancelAnualClp)}</td><td>${formatCLP(EJ_FSCU_80.brechaArancelAnualClp)}</td><td><strong>${formatCLP(EJ_FSCU_80.copagoTotalAnualClp)}</strong> (~${formatCLP(EJ_FSCU_80.copagoMensual10CuotasClp)}/mes)</td></tr>
<tr><td>Beca Juan Gómez Millas (arancel ${formatCLP(4_350_000)} + mat. ${formatCLP(220_000)})</td><td>${formatCLP(4_350_000)} + ${formatCLP(220_000)}</td><td>${formatCLP(EJ_BJGM.coberturaArancelAnualClp)}</td><td>${formatCLP(EJ_BJGM.brechaArancelAnualClp)}</td><td><strong>${formatCLP(EJ_BJGM.copagoTotalAnualClp)}</strong> (~${formatCLP(EJ_BJGM.copagoMensual10CuotasClp)}/mes)</td></tr>
<tr><td>Beca Nuevo Milenio base (arancel ${formatCLP(2_350_000)} + mat. ${formatCLP(180_000)})</td><td>${formatCLP(2_350_000)} + ${formatCLP(180_000)}</td><td>${formatCLP(EJ_BNM.coberturaArancelAnualClp)}</td><td>${formatCLP(EJ_BNM.brechaArancelAnualClp)}</td><td><strong>${formatCLP(EJ_BNM.copagoTotalAnualClp)}</strong> (~${formatCLP(EJ_BNM.copagoMensual10CuotasClp)}/mes)</td></tr>
</tbody>
</table>
</div>
<p>Antes de firmar contrato de prestación de servicios educacionales, ingresa los valores exactos de tu carrera en nuestra herramienta dedicada de <a href="/educacion/arancel-referencia">arancel real versus arancel de referencia</a> y revisa además los <a href="/puntajes-de-corte">puntajes de corte PAES</a> de tus opciones preferidas.</p>`,
      ),
      section(
        'fscu-vs-cae-y-proyecto-fes',
        'Fondo Solidario (FSCU) vs CAE en 2027 y situación real del proyecto FES',
        `<p>Cuando las becas no cubren el arancel o el hogar supera el 70% del RSH, los dos créditos estudiantiles vigentes en Chile son el <strong>Fondo Solidario de Crédito Universitario (FSCU)</strong> y el <strong>Crédito con Garantía Estatal (CAE)</strong>. Aunque ambos cargan una tasa de interés real del <strong>2% anual</strong> sobre la unidad de reajuste, su funcionamiento tras egresar es profundamente distinto:</p>
<ul>
<li><strong>Fondo Solidario (FSCU — ${ext(URL_BCN_LEY_19287, 'Ley 19.287')}):</strong> opera únicamente en universidades del Consejo de Rectores (CRUCH) para estudiantes dentro del <strong>80% del RSH</strong>. La deuda se pacta en UTM con tasa real del 2% anual, se comienza a pagar dos años después de egresar y la cuota anual equivale al <strong>5% del ingreso anual</strong> declarado cada mayo ante la universidad. Si cumples tus declaraciones y pagos anuales, el saldo impago se condona tras <strong>12 años</strong> de servicio de deuda (o <strong>15 años</strong> cuando la deuda inicial excede las 200 UTM, equivalentes a ${formatCLP(TOPE_200_UTM_CLP)} con la UTM actual). Revisa sus detalles en ${ext(URL_FSCU, 'Mineduc FSCU')}.</li>
<li><strong>Crédito CAE (${ext(URL_BCN_LEY_20027, 'Ley 20.027')} y ${ext(URL_BCN_LEY_20634, 'Ley 20.634')}):</strong> disponible en universidades, IP y CFT acreditados participantes a través de ${ext(URL_INGRESA, 'Comisión Ingresa')}, sin un tope socioeconómico rígido de RSH. Se otorga mediante un banco licitado en <strong>UF + 2% anual</strong>, se paga en cuotas mensuales fijas (10, 15 o 20 años tras 18 meses de gracia) y permite solicitar la <strong>rebaja contingente al 10% de tu renta bruta promedio</strong> de los últimos 12 meses (o suspensión temporal por cesantía). Por ejemplo, financiar cinco años de ${formatCLP(4_150_000)} anuales con CAE a 15 años (UF ${formatCLP(Math.round(UF.valor))}) genera un dividendo pactado cercano a <strong>${formatCLP(EJ_CAE_5ANOS.dividendoMensual)}/mes</strong>, rebajable a <strong>${formatCLP(EJ_CAE_5ANOS.rebajaDiezPct.cuotaTope10PctCLP)}/mes</strong> si ganas ${formatCLP(1_200_000)} brutos.</li>
</ul>
<aside class="callout callout--legal"><div class="callout__body"><strong>Estado legislativo del proyecto FES para Admisión 2027</strong><p>El proyecto de Financiamiento Público para la Educación Superior (<strong>FES</strong>) impulsado para reemplazar progresivamente el CAE y reorganizar deudas estudiantiles es una <strong>iniciativa legislativa en tramitación</strong>. Mientras no exista una ley aprobada por el Congreso, promulgada y publicada en el Diario Oficial con fechas de entrada en vigencia, <strong>para el proceso de Admisión 2027 rigen íntegramente las normas vigentes de Gratuidad, becas Mineduc, Fondo Solidario (CRUCH) y CAE</strong>. Planifica tu matrícula 2027 únicamente sobre reglas legales vigentes hoy y contrasta tus cuotas en la <a href="/calculadoras/calculadora-credito-cae">calculadora de Crédito CAE</a> o en nuestra comparativa <a href="/blog/cae-vs-fondo-solidario-fscu-2027">CAE vs Fondo Solidario 2027</a>.</p></div></aside>`,
      ),
      section(
        'hitos-fuas-2027-y-estrategia-combinada',
        'Fechas clave FUAS 2027 y cómo combinar beneficios sin perder dinero',
        `<p>El proceso de asignación de beneficios Mineduc para Admisión 2027 contempla hitos inamovibles publicados en ${ext(URL_FUAS, 'fuas.cl')}, ${ext(URL_BENEFICIOS, 'beneficiosestudiantiles.cl')} y ${ext(URL_CHILEATIENDE, 'ChileAtiende')}:</p>
<ol>
<li><strong>14 de enero de 2027 — Resultados de Preselección:</strong> el Mineduc informa a qué beneficios (Gratuidad, becas de arancel o créditos) precalificas según la información socioeconómica y tus puntajes PAES/NEM. Si aparece aviso de acreditación socioeconómica, junta certificados de liquidaciones, boletas o cotizaciones para entregarlos en tu casa de estudios al matricularte.</li>
<li><strong>10 de marzo de 2027 — Resultados de Asignación Inicial:</strong> una vez que tu universidad, IP o CFT confirma tu matrícula 2027 al Mineduc, se publica la asignación efectiva del beneficio. Si el beneficio cubre lo que ya pagaste de matrícula o primera cuota, la institución debe gestionar la devolución o imputación correspondiente.</li>
<li><strong>10 al 25 de marzo de 2027 — Periodo de Apelación online:</strong> si quedaste sin beneficio o recibiste uno menor al esperado por diferencias de ingresos, cesantía reciente de un sostenedor, enfermedad grave o cambios en el grupo familiar, puedes ingresar una apelación digital con respaldo documental en beneficiosestudiantiles.cl.</li>
<li><strong>Segundo periodo FUAS (febrero–marzo 2027):</strong> orientado a quienes no alcanzaron a postular en la primera ventana. No asumas una fecha fija por rumores de redes sociales: confirma el día exacto de apertura y cierre directamente en ${ext(URL_FUAS, 'fuas.cl')}.</li>
</ol>
<p><strong>Regla de oro para combinar apoyos:</strong> las becas de mantención JUNAEB (BPR en renovación, Beca Indígena y BAES) son compatibles con los beneficios de arancel del Mineduc. Además, cuando una beca de arancel (como Bicentenario, Juan Gómez Millas o Nuevo Milenio) o el Fondo Solidario deja una brecha respecto del arancel real, puedes evaluar <strong>complementar el saldo con CAE</strong> (dentro del tope permitido) o negociar becas internas de tu casa de estudios.</p>`,
      ),
      section(
        'renovacion-cambios-carrera-congelamiento',
        'Renovación anual, cambio de carrera, congelamiento y duración formal',
        `<p>Conservar el financiamiento durante toda la carrera suele ser tan determinante como ganarlo en primer año. Cada beneficio del Mineduc aplica reglas propias para renovarse año a año, y desconocer un límite administrativo puede traducirse en perder la cobertura a mitad de camino:</p>
<div class="table-scroll">
<table>
<thead>
<tr><th>Situación académica durante la carrera</th><th>Gratuidad</th><th>Becas de arancel (BB, BJGM, BNM)</th><th>Créditos (FSCU y CAE)</th></tr>
</thead>
<tbody>
<tr><td>¿Requiere volver a llenar el FUAS?</td><td>No; se renueva al matricularte dentro de la duración formal</td><td>No; se renueva vía matrícula y avance curricular informado por la IES</td><td>No; requiere matrícula y ratificación anual (y firma/monto en CAE o pagaré en FSCU)</td></tr>
<tr><td>Avance mínimo de ramos aprobados</td><td>No fija porcentaje mínimo anual, pero corre el reloj de la duración formal</td><td>Exige aprobar porcentaje mínimo de ramos inscritos (60% primer año y 70% desde segundo año según regla general Mineduc)</td><td>FSCU exige avance reglamentario universitario; CAE exige aprobación mínima según normas de Comisión Ingresa</td></tr>
<tr><td>Cambio de carrera o de institución</td><td>Permite un cambio conservando Gratuidad, descontando los semestres ya utilizados y siempre hacia otra IES adscrita</td><td>Permite cambio sujeto a elegibilidad del nuevo plantel y descontando semestres consumidos</td><td>Permite cambio de carrera por única vez conforme a topes de semestres del crédito</td></tr>
<tr><td>Congelamiento o suspensión temporal</td><td>Debes tramitar suspensión formal del beneficio ante la DAE para detener el consumo de semestres</td><td>Requiere respaldo formal de suspensión académica en bienestar estudiantil</td><td>Requiere informar suspensión académica para no activar cobranza prematura</td></tr>
</tbody>
</table>
</div>
<p><strong>Cuidado con la duración formal de la carrera:</strong> si estudias una carrera de 10 semestres con Gratuidad y repruebas ramos que te obligan a cursar dos semestres adicionales, la cobertura gratuita termina al completar el décimo semestre. Durante el primer año de atraso (semestres 11 y 12) la ley limita lo que tu institución adscrita puede cobrarte como máximo al 50% del arancel regulado; desde el segundo año de extensión adicional la institución puede cobrar el arancel completo o bien puedes cubrir ese tramo con crédito si cumples requisitos. Planificar la carga académica desde el primer semestre y tramitar formalmente cualquier suspensión por enfermedad o trabajo evita quemar semestres valiosos.</p>
<p>Empieza simulando tu perfil completo en el <a href="/becas-2027">Simulador de Becas y Créditos 2027</a> y revisa el paso a paso de apelación en <a href="/blog/resultados-fuas-2027-fechas-apelacion">Resultados FUAS 2027: fechas y apelación</a>.</p>`,
      ),
    ],
  },
];
