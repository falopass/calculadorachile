// ============================================
// Artículos de blog — Camino 2 Ola 3 (Becas del Estado, FUAS, JUNAEB, ANID y Créditos 2027)
// ----------------------------------------------
// 4 artículos prácticos (>= 1.650 palabras reales c/u) con cifras calculadas
// dinámicamente desde `UTM.valor`, `UF.valor`, `simulador-becas.ts` y `credito-cae.ts`.
// Fecha editorial: 2026-12-08.
// ============================================

import type { Article } from './articles';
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

const ext = (url: string, texto: string) =>
  `<a href="${url}" target="_blank" rel="noopener">${texto}</a>`;

const URL_FUAS = 'https://www.fuas.cl/';
const URL_BENEFICIOS = 'https://portal.beneficiosestudiantiles.cl/';
const URL_RESULTADOS_FUAS = 'https://resultados.beneficiosestudiantiles.cl/';
const URL_BVP =
  'https://portal.beneficiosestudiantiles.cl/becas-y-creditos/beca-vocacion-de-profesor-pedagogias-bvp-pedagogia';
const URL_JUNAEB = 'https://www.junaeb.cl/';
const URL_TNE = 'https://www.tne.cl/';
const URL_CONADI = 'https://www.conadi.gob.cl/';
const URL_ANID = 'https://www.anid.cl/';
const URL_FONDOS_GOB = 'https://www.fondos.gob.cl/';
const URL_INGRESA = 'https://portal.ingresa.cl/';
const URL_TGR = 'https://www.tgr.cl/';
const URL_CHILEATIENDE = 'https://www.chileatiende.gob.cl/';
const URL_BCN_LEY_19287 = 'https://www.bcn.cl/leychile/navegar?idNorma=30654';
const URL_BCN_LEY_20027 = 'https://www.bcn.cl/leychile/navegar?idNorma=239034';
const URL_BCN_LEY_20634 = 'https://www.bcn.cl/leychile/navegar?idNorma=1044419';
const URL_BCN_LEY_20903 = 'https://www.bcn.cl/leychile/navegar?idNorma=1087343';
const URL_BCN_LEY_21091 = 'https://www.bcn.cl/leychile/navegar?idNorma=1118991';
const URL_BCN_LEY_21105 = 'https://www.bcn.cl/leychile/navegar?idNorma=1121682';

// ============================================
// Cálculos dinámicos verificados para los 4 artículos
// ============================================
const BPR_ACTUAL = calcularEquivalenciaBprUtm(UTM.valor);
const BPR_UTM_ESCENARIO_ALZA = calcularEquivalenciaBprUtm(Math.round(UTM.valor * 1.04));
const INDIG = CONSTANTES_BECAS_2027.indigena;
const INDIG_CUOTA_BASICA = Math.round(INDIG.basicaAnualClp / INDIG.basicaCuotas);
const INDIG_CUOTA_MEDIA = Math.round(INDIG.mediaAnualClp / INDIG.mediaCuotas);
const INDIG_CUOTA_SUP = Math.round(INDIG.superiorAnualClp / INDIG.superiorCuotasMax);
const BMES_ANUAL = CONSTANTES_BECAS_2027.bmes.anualClp;
const BMES_MENSUAL = Math.round(BMES_ANUAL / CONSTANTES_BECAS_2027.bmes.cuotas);

// Escenarios FUAS (arancel real $4.950.000, referencia $3.850.000, matrícula $250.000)
const FUAS_EJ_SIN_BENEFICIO = 4_950_000 + 250_000;
const FUAS_EJ_BB = calcularBrechaArancelBeca({
  arancelRealAnual: 4_950_000,
  arancelReferenciaAnual: 3_850_000,
  matriculaAnual: 250_000,
  modalidad: 'arancel_referencia',
});
const FUAS_EJ_BJGM = calcularBrechaArancelBeca({
  arancelRealAnual: 4_950_000,
  arancelReferenciaAnual: 3_850_000,
  matriculaAnual: 250_000,
  modalidad: 'monto_fijo',
  montoFijoAnualClp: CONSTANTES_BECAS_2027.mineduc.bjgmAnualReferencialClp,
});
const FUAS_EJ_GRAT = calcularBrechaArancelBeca({
  arancelRealAnual: 4_950_000,
  arancelReferenciaAnual: 3_850_000,
  matriculaAnual: 250_000,
  modalidad: 'gratuidad',
});

// Escenarios Magíster Nacional ANID 2027 (3 niveles de arancel y 0/1/2 hijos)
const MAG_ESTATAL = calcularBecaAnid2027({
  tipo: 'magister',
  anosDuracion: 2,
  numeroHijosMenores18: 0,
  arancelAnualPrograma: 1_850_000,
});
const MAG_TRADICIONAL = calcularBecaAnid2027({
  tipo: 'magister',
  anosDuracion: 2,
  numeroHijosMenores18: 1,
  arancelAnualPrograma: 3_250_000,
});
const MAG_PRIVADO = calcularBecaAnid2027({
  tipo: 'magister',
  anosDuracion: 2,
  numeroHijosMenores18: 2,
  arancelAnualPrograma: 4_900_000,
});
const MAG_IPC_15 = calcularBecaAnid2027({
  tipo: 'magister',
  anosDuracion: 2,
  numeroHijosMenores18: 0,
  arancelAnualPrograma: 3_250_000,
  reajusteIpcPct: 15,
});

// Escenarios CAE vs Fondo Solidario (5 años de $3.800.000 = $19.000.000 de capital inicial)
const CAPITAL_CREDITO_EJ = 19_000_000;
const SALDO_EQUIV_UTM = Math.round(CAPITAL_CREDITO_EJ / UTM.valor);
const UMBRAL_200_UTM_CLP = Math.round(200 * UTM.valor);

const RENTAS_COMP = [750_000, 1_150_000, 1_650_000, 2_400_000];
const FILAS_CAE_VS_FSCU = RENTAS_COMP.map((renta) => {
  const cae = calculateCreditoCAE({
    montoCredito: CAPITAL_CREDITO_EJ,
    plazoMeses: 180,
    valorUF: UF.valor,
    ingresoMensualBruto: renta,
    rentaBrutaPromedio12m: renta,
  });
  const fscuAnual = Math.round(renta * 12 * 0.05);
  const fscuMensualEquiv = Math.round(fscuAnual / 12);
  const caeEfectivoMes = cae.rebajaDiezPct.cuotaEfectivaCLP;
  const difMensual = caeEfectivoMes - fscuMensualEquiv;
  return `<tr><td>${formatCLP(renta)}</td><td>${formatCLP(fscuAnual)}/año (~${formatCLP(fscuMensualEquiv)}/mes)</td><td>${formatCLP(cae.dividendoMensual)}/mes</td><td><strong>${formatCLP(caeEfectivoMes)}/mes</strong>${cae.rebajaDiezPct.aplicaRebaja ? ' (tope 10%)' : ' (cuota pactada)'}</td><td>${difMensual >= 0 ? `+${formatCLP(difMensual)}/mes más en CAE` : `${formatCLP(Math.abs(difMensual))}/mes menos en CAE`}</td></tr>`;
}).join('');

const CAE_BASE_19M = calculateCreditoCAE({
  montoCredito: CAPITAL_CREDITO_EJ,
  plazoMeses: 180,
  valorUF: UF.valor,
  ingresoMensualBruto: 1_150_000,
  rentaBrutaPromedio12m: 1_150_000,
});

export const ARTICULOS_CAMINO2_OLA3: Article[] = [
  // ============================================
  // ARTÍCULO 1: Resultados FUAS 2027, fechas y apelación
  // ============================================
  {
    slug: 'resultados-fuas-2027-fechas-apelacion',
    title: 'Resultados FUAS 2027: fechas de preselección, asignación inicial y guía de apelación',
    seoTitle: 'Resultados FUAS 2027: fechas y apelación',
    description:
      'Calendario oficial FUAS Admisión 2027: Preselección 14 de enero, Asignación Inicial 10 de marzo y Apelación online del 10 al 25 de marzo. Documentos, acreditación y formulario BVP.',
    date: FECHA_OLA3,
    updatedAt: FECHA_OLA3,
    category: 'educacion',
    readingTime: 10,
    disclaimerOrganismo: 'el Mineduc (Subsecretaría de Educación Superior)',
    relatedGuia: 'becas-y-creditos-educacion-superior-chile-2027',
    relatedCalculators: [
      'calculadora-becas-gratuidad',
      'calculadora-puntaje-ponderado-paes',
      'calculadora-puntaje-nem-ranking',
      'calculadora-credito-cae',
    ],
    keywords: [
      'resultados fuas 2027',
      'preseleccion fuas 14 enero 2027',
      'asignacion inicial fuas 10 marzo 2027',
      'apelacion fuas 2027 fechas',
      'acreditacion socioeconomica fuas',
      'segundo periodo fuas 2027',
      'beca vocacion de profesor formulario separado',
    ],
    sources: [
      { label: 'Resultados Beneficios Estudiantiles Mineduc', url: URL_RESULTADOS_FUAS },
      { label: 'FUAS — Formulario Único de Acreditación Socioeconómica', url: URL_FUAS },
      { label: 'ChileAtiende — Gratuidad, becas y apelación FUAS', url: URL_CHILEATIENDE },
      { label: 'Mineduc — Beca Vocación de Profesor (formulario específico)', url: URL_BVP },
      { label: 'BCN — Ley 20.903 requisitos pedagógicos', url: URL_BCN_LEY_20903 },
    ],
    faq: [
      {
        question: '¿Qué significa quedar «preseleccionado» el 14 de enero de 2027?',
        answer:
          'Significa que, según tu evaluación socioeconómica y tus antecedentes académicos preliminares, cumples las condiciones para optar a los beneficios indicados en pantalla. La preselección no deposita dinero ni rebaja tu arancel todavía: el beneficio recién se activa en la Asignación Inicial del 10 de marzo de 2027, tras confirmar matrícula en una institución elegible.',
      },
      {
        question: '¿Si ya pagué matrícula y en marzo me asignan Gratuidad, pierdo esa plata?',
        answer:
          'No. Si te matriculaste en una universidad, IP o CFT adscrito a Gratuidad y el 10 de marzo de 2027 recibes asignación definitiva (o luego mediante apelación aprobada), la institución debe restituirte los pagos de matrícula y cuotas de arancel que hayas desembolsado dentro del periodo cubierto.',
      },
      {
        question: '¿Cuál es el plazo exacto para apelar los resultados del FUAS 2027?',
        answer:
          'El periodo oficial de apelación online para los resultados de Asignación Inicial se extiende desde el 10 hasta el 25 de marzo de 2027 en la plataforma oficial de Beneficios Estudiantiles del Mineduc. Debes subir todos los documentos de respaldo en PDF dentro de esa ventana.',
      },
      {
        question: '¿Qué hago si no alcancé a llenar el FUAS en el primer periodo?',
        answer:
          'El Mineduc habilita un segundo periodo de postulación entre febrero y marzo para quienes no postularon en la ventana inicial. No te fíes de calendarios no oficiales: confirma el día exacto de apertura y cierre directamente en fuas.cl.',
      },
      {
        question: '¿Si quiero Beca Vocación de Profesor basta con haber enviado el FUAS?',
        answer:
          'No. La Beca Vocación de Profesor exige completar un formulario separado y específico en la plataforma oficial de Beneficios Estudiantiles del Mineduc. Quien envía solo el FUAS general queda fuera de la evaluación de BVP.',
      },
    ],
    content: `
<p class="article-lead"><strong>El calendario oficial de resultados del FUAS para Admisión 2027 fija tres fechas decisivas: el 14 de enero de 2027 se publica la Preselección, el 10 de marzo de 2027 sale la Asignación Inicial tras tu matrícula y entre el 10 y el 25 de marzo de 2027 opera la Apelación online.</strong> Entender qué exige cada hito evita que pierdas Gratuidad o becas por un certificado faltante o un error de trámite en bienestar estudiantil.</p>

<p>Miles de postulantes revisan su RUT en ${ext(URL_RESULTADOS_FUAS, 'resultados.beneficiosestudiantiles.cl')} sin distinguir entre el mensaje de nivel socioeconómico, la preselección de enero y la asignación definitiva de marzo. Esa confusión lleva a cometer dos fallos costosos: matricularse en una institución no adscrita creyendo que la Gratuidad ya está asegurada, o dejar pasar la ventana de apelación de quince días cuando el ingreso familiar real bajó durante el último año.</p>

<h2>Calendario oficial de hitos FUAS 2027 y qué debes hacer en cada fecha</h2>
<p>Revisa la secuencia verificada para Admisión 2027 en ${ext(URL_BENEFICIOS, 'beneficiosestudiantiles.cl')} y ${ext(URL_CHILEATIENDE, 'ChileAtiende')}, junto con la acción concreta que exige cada etapa:</p>

<div class="table-scroll">
<table>
<thead>
<tr><th>Fecha oficial 2027</th><th>Hito del proceso</th><th>Qué informa el Mineduc</th><th>Acción obligatoria del estudiante</th></tr>
</thead>
<tbody>
<tr><td><strong>14 de enero de 2027</strong></td><td>Resultados de Preselección</td><td>Lista de beneficios (Gratuidad, becas de arancel, FSCU o CAE) a los que precalificas con tus notas/PAES y tu RSH</td><td>Verificar si tu institución elegida está adscrita y revisar si debes presentar acreditación socioeconómica al matricularte</td></tr>
<tr><td><strong>Febrero–marzo 2027 (a confirmar en fuas.cl)</strong></td><td>Segundo periodo de postulación FUAS</td><td>Nueva ventana de inscripción para rezagados o quienes ingresaron sin postular en la primera etapa</td><td>Revisar apertura exacta en ${ext(URL_FUAS, 'fuas.cl')}; nunca asumir fechas sin decreto o publicación oficial</td></tr>
<tr><td><strong>10 de marzo de 2027</strong></td><td>Resultados de Asignación Inicial</td><td>Beneficio efectivamente adjudicado tras el cruce de matrícula 2027 reportado por universidades, IP y CFT</td><td>Descargar comprobante de asignación, confirmar rebaja o devolución en finanzas y verificar activación de BAES</td></tr>
<tr><td><strong>10 al 25 de marzo de 2027</strong></td><td>Periodo de Apelación online</td><td>Ventana digital para objetar rechazos, actualizar cambios de ingresos o corregir errores del grupo familiar</td><td>Seleccionar causal exacta, reunir certificados vigentes en PDF y enviar antes del cierre del 25 de marzo</td></tr>
</tbody>
</table>
</div>

<p>Si aún estás proyectando a qué beneficios puedes acceder según tu RSH, promedio NEM y puntaje PAES, realiza primero una verificación completa en nuestro <a href="/becas-2027">simulador de becas y créditos del Estado 2027</a>.</p>

<h2>Cómo leer la «pila» de resultados y los avisos de acreditación socioeconómica</h2>
<p>Cuando entras con tu RUT a la plataforma del Mineduc, el sistema muestra una barra gráfica («pila») y un recuadro de texto que resume tu tramo socioeconómico y la necesidad o no de respaldo documental. Existen cuatro escenarios habituales que conviene interpretar con precisión:</p>
<ol>
<li><strong>Pila completa (100% llena) sin aviso de acreditación:</strong> el cruce entre tu declaración FUAS, el Registro Social de Hogares, el SII y la Superintendencia de Pensiones validó que tu hogar pertenece al 60% de menores ingresos. Precalificas a <a href="/becas-2027/gratuidad-2027">Gratuidad 2027</a> (siempre que la institución esté adscrita), a todas las becas de arancel y a créditos.</li>
<li><strong>Pila en tres cuartos o mitad:</strong> corresponde a los tramos del 70% u 80% de menores ingresos. No alcanzas Gratuidad por tramo RSH, pero sí puedes optar a <a href="/becas-2027/beca-bicentenario-2027">Beca Bicentenario</a>, <a href="/becas-2027/beca-juan-gomez-millas-2027">Beca Juan Gómez Millas</a>, <a href="/becas-2027/beca-nuevo-milenio-2027">Beca Nuevo Milenio</a> (hasta 70%) o <a href="/becas-2027/fondo-solidario-credito-universitario">Fondo Solidario</a> (hasta 80% en universidades del CRUCH) y CAE.</li>
<li><strong>Aviso de «Evaluación Socioeconómica / Acreditación en la institución»:</strong> aparece cuando el Mineduc detecta inconsistencias entre lo declarado en el FUAS y las bases administrativas (por ejemplo, integrantes del hogar que no coinciden con el RSH, ingresos informales no registrados en el SII o padres separados con domicilios distintos). <strong>No equivale a un rechazo</strong>, pero te obliga a entregar una carpeta de respaldo en la Dirección de Asuntos Estudiantiles (DAE) o bienestar de tu institución al matricularte.</li>
<li><strong>Sin pila o sin preselección:</strong> puede deberse a no haber completado el RSH, a superar los cortes de puntaje PAES/NEM, a tener un título profesional previo o a haber omitido un formulario específico.</li>
</ol>

<aside class="callout callout--warning"><div class="callout__body"><strong>Alerta para postulantes a Pedagogía: el FUAS NO postula a Beca Vocación de Profesor</strong><p>Un tropiezo clásico en enero consiste en revisar los resultados del FUAS buscando la <a href="/becas-2027/beca-vocacion-de-profesor-2027">Beca Vocación de Profesor (BVP)</a> y no encontrarla. La BVP —regida por los estándares de la ${ext(URL_BCN_LEY_20903, 'Ley 20.903')}— <strong>exige llenar un formulario separado y específico</strong> en ${ext(URL_BVP, 'Beneficios Estudiantiles')}. No tiene tope de RSH, pero requiere ese formulario independiente más compromiso de ejercicio docente en establecimientos públicos o subvencionados.</p></div></aside>

<h2>Impacto real en tu bolsillo: cuánto ahorras si regularizas tu asignación o apelación</h2>
<p>Para dimensionar por qué vale la pena reunir cada certificado durante enero y marzo, observa la diferencia de copago en una carrera universitaria con arancel real de <strong>${formatCLP(4_950_000)}</strong>, arancel de referencia de <strong>${formatCLP(3_850_000)}</strong> y matrícula de <strong>${formatCLP(250_000)}</strong>:</p>

<div class="numeric-example">
<p class="numeric-example__title">Comparativa de desembolso anual según resultado definitivo del 10 de marzo de 2027</p>
<ul>
<li>Sin beneficios asignados (por ejemplo, si no realizaste acreditación ni apelación): pagas <strong>${formatCLP(FUAS_EJ_SIN_BENEFICIO)}/año</strong> (~${formatCLP(Math.round(FUAS_EJ_SIN_BENEFICIO / 10))}/mes en 10 cuotas).</li>
<li>Con Beca Juan Gómez Millas (${formatCLP(CONSTANTES_BECAS_2027.mineduc.bjgmAnualReferencialClp)}/año): cubres ${formatCLP(FUAS_EJ_BJGM.coberturaArancelAnualClp)} y queda un copago anual de <strong>${formatCLP(FUAS_EJ_BJGM.copagoTotalAnualClp)}</strong> (~${formatCLP(FUAS_EJ_BJGM.copagoMensual10CuotasClp)}/mes).</li>
<li>Con Beca Bicentenario (100% arancel de referencia): el Estado cubre ${formatCLP(FUAS_EJ_BB.coberturaArancelAnualClp)} y tu copago baja a <strong>${formatCLP(FUAS_EJ_BB.copagoTotalAnualClp)}/año</strong> (~${formatCLP(FUAS_EJ_BB.copagoMensual10CuotasClp)}/mes entre brecha y matrícula).</li>
<li>Con Gratuidad en universidad adscrita: cobertura integral de <strong>${formatCLP(FUAS_EJ_GRAT.coberturaArancelAnualClp + FUAS_EJ_GRAT.coberturaMatriculaClp)}/año</strong>, dejando tu copago en <strong>${formatCLP(FUAS_EJ_GRAT.copagoTotalAnualClp)}</strong> (además de activar la <a href="/educacion/beca-baes">Beca BAES</a> de ${formatCLP(BAES_AMOUNTS.resto)}/mes en territorio continental o ${formatCLP(BAES_AMOUNTS.magallanes)}/mes en Magallanes).</li>
</ul>
<p class="total">Ahorro anual directo entre quedar sin asignación y acreditar Gratuidad: ${formatCLP(FUAS_EJ_SIN_BENEFICIO)} por cada año formal de carrera</p>
</div>

<p>Si el 10 de marzo recibes una beca de arancel y necesitas medir cuánto falta hasta el arancel real de tu universidad o IP, usa el comparador de <a href="/educacion/arancel-referencia">arancel real y de referencia</a>.</p>

<h2>Guía paso a paso para apelar del 10 al 25 de marzo de 2027</h2>
<p>El sistema de apelación online del Mineduc no acepta cartas redactadas libremente sin respaldo: cada solicitud debe encuadrarse en una de las <strong>causales oficiales vigentes</strong> publicadas para el proceso. Estas son las situaciones que concentran la mayoría de las apelaciones aprobadas y la documentación que debes digitalizar con anticipación:</p>
<ul>
<li><strong>Diferencia en la composición del grupo familiar:</strong> cuando el FUAS incluyó a una persona que ya no vive contigo o faltó incorporar a un recién nacido o carga dependiente. Respalda con cartola actualizada del RSH, certificados de nacimiento y declaración jurada cuando corresponda.</li>
<li><strong>Diferencia en los ingresos del hogar o error al tipear cifras:</strong> muy común cuando alguien digitó el ingreso anual en la casilla de promedio mensual (multiplicando por doce la renta del grupo familiar) o incluyó finiquitos únicos como sueldo recurrente. Acompaña Carpeta Tributaria Electrónica del SII, certificados de cotizaciones AFP de los últimos 12 meses y liquidaciones de sueldo.</li>
<li><strong>Cesantía reciente de un integrante proveedor:</strong> si tu madre, padre o sostenedor quedó sin empleo formal durante el año previo o inicios de 2027, adjunta el finiquito ratificado ante notario o Inspección del Trabajo, carta de despido y cartola de Seguro de Cesantía (AFC).</li>
<li><strong>Gasto permanente por enfermedad grave o discapacidad:</strong> respaldado mediante certificado médico emitido por especialista o credencial del Registro Nacional de la Discapacidad (SENADIS), junto a boletas o presupuestos de tratamientos recurrentes de alto costo.</li>
<li><strong>Estudiante con hermano/a cursando educación superior:</strong> requiere certificado de alumno regular vigente 2027 de los hermanos que estudian simultáneamente y residen en el mismo hogar.</li>
<li><strong>Fallecimiento de un sostenedor o pensión de alimentos impaga:</strong> certificado de defunción o resolución judicial/liquidación de deuda de alimentos emitida por tribunal de familia.</li>
</ul>

<h3>Cinco reglas técnicas para que tu apelación no sea rechazada por forma</h3>
<ol>
<li><strong>Escanea en PDF legible y sin contraseñas:</strong> los archivos borrosos, fotos cortadas donde no se ve el RUT o documentos bloqueados con clave producen rechazo automático en la revisión remota.</li>
<li><strong>Acredita a TODOS los mayores de 18 años del hogar:</strong> incluso si un hermano o abuelo no percibe renta, debes subir su respaldo (certificado de alumno regular, certificado de cotizaciones sin movimientos o declaración de gastos según pida la causal).</li>
<li><strong>Verifica la fecha de emisión de certificados:</strong> usa documentos descargados dentro de los últimos 30 días en SII, AFP, Registro Civil y RSH.</li>
<li><strong>No mezcles causales sin respaldo:</strong> marcar cinco causales «por si acaso» cuando solo tienes papeles para una suele demorar o entrabar la revisión; selecciona únicamente aquellas que acreditas íntegramente.</li>
<li><strong>Guarda el comprobante de envío de apelación:</strong> al cerrar el envío entre el 10 y el 25 de marzo de 2027, descarga el PDF de respaldo y revisa tu correo electrónico ante eventuales avisos de resultados de apelación.</li>
</ol>

<h2>Carpeta exacta para la Acreditación Socioeconómica al matricularte</h2>
<p>Si el 14 de enero de 2027 tu pantalla muestra el mensaje de <strong>Evaluación Socioeconómica</strong>, no esperes al último día de matrícula para reunir los respaldos. Cada universidad, IP y CFT habilita asistentes sociales que validan la ficha socioeconómica en línea o presencialmente y remiten el informe al Mineduc para que salgas asignado el 10 de marzo. Los papeles concretos dependen del tipo de actividad de cada integrante mayor de 18 años de tu hogar:</p>

<div class="table-scroll">
<table>
<thead>
<tr><th>Situación laboral del integrante del hogar</th><th>Respaldos obligatorios habituales para bienestar estudiantil</th></tr>
</thead>
<tbody>
<tr><td>Trabajador dependiente con contrato</td><td>Últimas liquidaciones de sueldo (o resumen anual), certificado de cotizaciones previsionales AFP de 12 meses y copia de contrato o anexo vigente</td></tr>
<tr><td>Independiente con boletas de honorarios</td><td>Resumen anual de boletas de honorarios emitido en sii.cl y Carpeta Tributaria Electrónica para acreditar renta mensual promedio</td></tr>
<tr><td>Comerciante o socio de empresa</td><td>Formulario 22 (declaración anual de renta SII), Formularios 29 de IVA recientes o balance simplificado según régimen tributario</td></tr>
<tr><td>Actividad informal sin boletas ni contrato</td><td>Declaración de gastos mensuales del hogar firmada ante la unidad de bienestar estudiantil, respaldada con cuentas básicas, arriendo y cartola RSH</td></tr>
<tr><td>Pensionado o cesante reciente</td><td>Liquidaciones de pensión (AFP, IPS o PGU) o finiquito ratificado junto a cartola de pagos del Seguro de Cesantía (AFC)</td></tr>
</tbody>
</table>
</div>

<p>¿Y qué pasa si te matriculas en primera opción y luego corres en lista de espera hacia otra universidad o te cambias antes de cerrar el periodo de retracto? El beneficio del FUAS te sigue a la institución definitiva donde mantengas tu matrícula vigente, pero debes repetir la entrega de antecedentes de acreditación socioeconómica en la nueva casa de estudios y confirmar que esa institución esté adscrita al beneficio esperado (sobre todo si buscas Gratuidad).</p>

<h2>Qué revisar en paralelo: becas JUNAEB y segundo periodo FUAS</h2>
<p>Recuerda que mientras esperas los resultados de Preselección del 14 de enero de 2027, la ventana de <strong>JUNAEB</strong> (Beca Presidente de la República, Beca Indígena y BIT) corre por un carril aparte y <strong>cierra el 29 de enero de 2027 a las 12:00 horas</strong> en ${ext(URL_JUNAEB, 'junaeb.cl')}. No dejes tu renovación JUNAEB para marzo pensando que el FUAS la incluye. La excepción es la <a href="/becas-2027/beca-practica-tecnico-profesional">Beca Práctica Técnico Profesional</a>, que recibe postulaciones hasta el 12 de marzo de 2027 a las 12:00 horas.</p>
<p>Para profundizar en cómo se integran Gratuidad, becas de arancel, Fondo Solidario y CAE a lo largo de toda tu carrera, consulta nuestra guía completa de <a href="/guias/becas-y-creditos-educacion-superior-chile-2027">becas y créditos de educación superior en Chile 2027</a>.</p>
`,
  },

  // ============================================
  // ARTÍCULO 2: Beca Presidente de la República y Beca Indígena JUNAEB 2027
  // ============================================
  {
    slug: 'beca-presidente-republica-indigena-junaeb-2027',
    title: 'Beca Presidente de la República y Beca Indígena JUNAEB 2027: montos, requisitos y plazos',
    seoTitle: 'BPR y Beca Indígena JUNAEB 2027: montos',
    description:
      'Guía práctica de BPR (6,2 y 12,4 UTM) y Beca Indígena ($100.550, $208.280 y $654.600) JUNAEB 2027: ventana abierta hasta el 29 de enero (12:00 h), CONADI, RSH y renovación en Superior.',
    date: FECHA_OLA3,
    updatedAt: '2026-12-25',
    category: 'educacion',
    readingTime: 10,
    disclaimerOrganismo: 'JUNAEB y CONADI',
    relatedGuia: 'becas-junaeb-2027-postulacion-renovacion',
    relatedCalculators: [
      'calculadora-utm-clp',
      'calculadora-promedio-notas',
      'calculadora-becas-gratuidad',
      'calculadora-puntaje-ponderado-paes',
    ],
    keywords: [
      'beca presidente de la republica 2027',
      'beca indigena junaeb 2027',
      'cuanto paga beca presidente de la republica',
      'requisitos beca indigena conadi 2027',
      'plazo postulacion junaeb 29 enero 2027',
      'renovacion bpr educacion superior paes 485',
    ],
    sources: [
      { label: 'JUNAEB — Portal de Becas 2027 (BPR y Beca Indígena)', url: URL_JUNAEB },
      { label: 'ChileAtiende — Beca Presidente de la República y Beca Indígena', url: URL_CHILEATIENDE },
      { label: 'CONADI — Certificado de Acreditación de Calidad Indígena', url: URL_CONADI },
      { label: 'TNE — Tarjeta Nacional Estudiantil 2027', url: URL_TNE },
    ],
    faq: [
      {
        question: '¿Hasta qué día y hora se puede postular a BPR y Beca Indígena para 2027?',
        answer:
          'La ventana oficial en el Portal de Becas JUNAEB está abierta desde el 1 de diciembre de 2026 hasta el 29 de enero de 2027 a las 12:00 horas (mediodía). Puedes ingresar y enviar tu solicitud incluso si todavía no tienes matrícula 2027 ni notas finales cerradas.',
      },
      {
        question: '¿Puedo postular por primera vez a la Beca Presidente de la República si entro a la universidad en 2027?',
        answer:
          'No. La BPR admite postulaciones nuevas únicamente en Enseñanza Media (con RSH hasta 40% y promedio igual o superior a 6,0). En Educación Superior solo pueden recibir los 12,4 UTM anuales quienes ya tenían la beca en Media y la renuevan cumpliendo promedio >= 5,0 y PAES >= 485 al ingresar a una universidad.',
      },
      {
        question: '¿Desde qué curso pueden postular a la Beca Indígena los niños de Educación Básica?',
        answer:
          'La norma general cubre desde 5° hasta 8° año básico, pero existe una excepción específica para estudiantes acreditados de los pueblos Yagán y Kawésqar, quienes pueden acceder desde 1° año básico.',
      },
      {
        question: '¿Si estoy renovando la Beca Indígena y mi RSH subió al 70%, la pierdo?',
        answer:
          'No la pierdes por ese motivo. Para postular se exige RSH hasta el 60%, pero para renovar en el mismo nivel (Básica, Media o Educación Superior) el tope es 70%, y en Isla de Pascua, 80%. Si pasas de Media a Educación Superior debes postular de nuevo, con tope de 60%.',
      },
      {
        question: '¿Puedo cobrar al mismo tiempo la Beca Presidente de la República y la Beca Indígena?',
        answer:
          'Por regla general de bases JUNAEB, no se acumulan dos becas monetarias de mantención de libre disposición en paralelo: si obtienes ambas, JUNAEB mantiene la de mayor monto. Aun así, cualquiera de las dos sí es compatible con Gratuidad, becas de arancel del Mineduc y con la tarjeta de alimentación BAES.',
      },
    ],
    content: `
<p class="article-lead"><strong>Quienes postulan o renuevan beneficios monetarios en JUNAEB para 2027 tienen ventana abierta desde el 1 de diciembre de 2026 hasta el 29 de enero de 2027 a las 12:00 horas: la Beca Presidente de la República entrega 6,2 UTM en Media (${formatCLP(BPR_ACTUAL.mediaAnualClp)} ref.) y 12,4 UTM en Superior (${formatCLP(BPR_ACTUAL.superiorAnualClp)} ref.), mientras la Beca Indígena aporta ${formatCLP(INDIG.basicaAnualClp)} en Básica, ${formatCLP(INDIG.mediaAnualClp)} en Media y ${formatCLP(INDIG.superiorAnualClp)} en Educación Superior.</strong></p>

<p>Aunque ambos aportes se solicitan en el mismo Portal de Becas de ${ext(URL_JUNAEB, 'junaeb.cl')} y se depositan directo en la CuentaRUT del beneficiario para gastos de libre disposición (materiales, transporte, arriendo o manutención familiar), sus reglas de ingreso, tramos de Registro Social de Hogares (RSH) y exigencias de notas son muy distintas. Conocer dónde calzas antes de las 12:00 horas del 29 de enero evita postular a una línea donde serás rechazado por normativa.</p>

<h2>Cara a cara: Beca Presidente de la República vs Beca Indígena 2027</h2>
<p>Compara punto por punto las condiciones verificadas en JUNAEB y ${ext(URL_CHILEATIENDE, 'ChileAtiende')} (valores de BPR expresados con la UTM vigente de ${formatCLP(UTM.valor)} al ${UTM.fecha_actualizacion}):</p>

<div class="table-scroll">
<table>
<thead>
<tr><th>Parámetro 2027</th><th><a href="/becas-2027/beca-presidente-de-la-republica">Beca Presidente de la República (BPR)</a></th><th><a href="/becas-2027/beca-indigena-junaeb">Beca Indígena (BI)</a></th></tr>
</thead>
<tbody>
<tr><td>Acreditación especial</td><td>Ninguna adicional al RSH y notas</td><td>Certificado de Calidad Indígena emitido por ${ext(URL_CONADI, 'CONADI')}</td></tr>
<tr><td>Postulación nueva en Básica</td><td>No disponible</td><td>Sí: 5° a 8° básico (desde 1° básico pueblos Yagán y Kawésqar)</td></tr>
<tr><td>Postulación nueva en Media</td><td>Sí (1° a 4° medio)</td><td>Sí (1° a 4° medio)</td></tr>
<tr><td>Postulación nueva en Superior</td><td><strong>NO existe</strong> (solo renovación de becarios de Media)</td><td>Sí (pregrado en universidades, IP y CFT reconocidos)</td></tr>
<tr><td>Tope RSH postulación</td><td>Hasta 40% RSH</td><td>Hasta 60% RSH (hasta 80% en Rapa Nui)</td></tr>
<tr><td>Tope RSH para renovar</td><td>Hasta 40% RSH si te becaron desde 2023; hasta 70% si te becaron hasta 2022</td><td>Hasta 70% RSH en todos los niveles (80% Rapa Nui)</td></tr>
<tr><td>Nota mínima exigida</td><td>&ge; 6,0 en Media · &ge; 5,0 en Superior (+ PAES &ge; 485 al ingresar a U)</td><td>&ge; 5,0 en Básica/Media (y egreso Media) · &ge; 4,5 en Superior</td></tr>
<tr><td>Monto anual y cuotas</td><td>6,2 UTM Media (${formatCLP(BPR_ACTUAL.mediaAnualClp)}, ~${formatCLP(BPR_ACTUAL.mediaCuotaMensual10Clp)} × 10) · 12,4 UTM Superior (${formatCLP(BPR_ACTUAL.superiorAnualClp)}, ~${formatCLP(BPR_ACTUAL.superiorCuotaMensual10Clp)} × 10)</td><td>Básica ${formatCLP(INDIG.basicaAnualClp)} (2 cuotas de ~${formatCLP(INDIG_CUOTA_BASICA)}) · Media ${formatCLP(INDIG.mediaAnualClp)} (2 cuotas de ~${formatCLP(INDIG_CUOTA_MEDIA)}) · Superior ${formatCLP(INDIG.superiorAnualClp)} (10 cuotas de ~${formatCLP(INDIG_CUOTA_SUP)})</td></tr>
</tbody>
</table>
</div>

<h2>Cómo se calcula la Beca Presidente de la República en pesos y qué pasa si sube la UTM</h2>
<p>A diferencia de la Beca Indígena y la BMES, cuyos montos se fijan en pesos chilenos nominales cada año, la Beca Presidente de la República está indexada legalmente a la <strong>Unidad Tributaria Mensual (UTM)</strong>. Esto implica que si el IPC impulsa la UTM durante 2027, el valor en pesos de las cuotas se actualiza de acuerdo con el valor oficial utilizado por JUNAEB al emitir los pagos.</p>

<div class="numeric-example">
<p class="numeric-example__title">Sensibilidad del depósito anual BPR ante el valor de la UTM</p>
<ul>
<li><strong>Con UTM vigente de referencia (${formatCLP(UTM.valor)}):</strong> en Media recibes ${formatCLP(BPR_ACTUAL.mediaAnualClp)} al año (~${formatCLP(BPR_ACTUAL.mediaCuotaMensual10Clp)} por cuota en 10 meses) y en Educación Superior (renovación) percibes <strong>${formatCLP(BPR_ACTUAL.superiorAnualClp)} al año</strong> (~${formatCLP(BPR_ACTUAL.superiorCuotaMensual10Clp)} por cuota de marzo a diciembre).</li>
<li><strong>Escenario ilustrativo con UTM +4% (${formatCLP(BPR_UTM_ESCENARIO_ALZA.valorUtm)}):</strong> la BPR Media subiría a ${formatCLP(BPR_UTM_ESCENARIO_ALZA.mediaAnualClp)}/año (~${formatCLP(BPR_UTM_ESCENARIO_ALZA.mediaCuotaMensual10Clp)}/cuota) y la BPR Superior alcanzaría <strong>${formatCLP(BPR_UTM_ESCENARIO_ALZA.superiorAnualClp)}/año</strong> (~${formatCLP(BPR_UTM_ESCENARIO_ALZA.superiorCuotaMensual10Clp)}/cuota).</li>
</ul>
<p class="total">Diferencia entre BPR Superior (${formatCLP(BPR_ACTUAL.superiorAnualClp)}) y Beca Indígena Superior (${formatCLP(INDIG.superiorAnualClp)}): ${formatCLP(BPR_ACTUAL.superiorAnualClp - INDIG.superiorAnualClp)} anuales a favor de BPR para quien ya venía con ella desde Media</p>
</div>

<p>Para recalcular las cuotas con la UTM de cualquier mes de 2027, utiliza la <a href="/calculadoras/calculadora-utm-clp">calculadora UTM a CLP</a> o la ficha dedicada de la <a href="/becas-2027/beca-presidente-de-la-republica">Beca Presidente de la República 2027</a>.</p>

<h2>Reglas finas de renovación BPR en Educación Superior (el filtro de 485 puntos PAES)</h2>
<p>Uno de los motivos más amargos de pérdida de beca ocurre al egresar de cuarto medio: estudiantes que recibieron la BPR durante toda la enseñanza media asumen que la renovación hacia la universidad es automática. No lo es. Para conservar los 12,4 UTM anuales al dar el salto a Educación Superior debes cumplir cuatro condiciones simultáneas:</p>
<ol>
<li><strong>Ingresar tu solicitud de renovación antes del 29 de enero de 2027 a las 12:00 horas:</strong> aunque todavía no te hayas matriculado ni conozcas tu carrera definitiva, debes completar la renovación en el Portal JUNAEB con datos estimados.</li>
<li><strong>Acreditar PAES promedio &ge; 485 puntos si entras a universidad:</strong> se considera el promedio entre las pruebas obligatorias de Competencia Lectora y Matemática 1 (M1). Quienes ingresan a un Instituto Profesional (IP) o Centro de Formación Técnica (CFT) reconocido por el Estado quedan exentos del requisito PAES, pero mantienen las exigencias de notas.</li>
<li><strong>Mantener promedio mínimo de notas &ge; 5,0 en Educación Superior:</strong> en Media el mínimo exigido era 6,0; una vez dentro de la carrera técnica o universitaria, el umbral baja a 5,0 (y debes sostener matrícula regular continua, salvo suspensiones formalmente informadas a JUNAEB por causales justificadas).</li>
<li><strong>Verificar que tu universidad o CFT informe la matrícula 2027:</strong> JUNAEB no paga marzo si el plantel aún no carga tu estado de alumno regular en el sistema de validación institucional.</li>
</ol>

<h2>Beca Indígena 2027: cómo destrabar el certificado CONADI y aprovechar los tramos RSH</h2>
<p>Para miles de familias con ascendencia reconocida por el Estado (mapuche, aymara, rapa nui, atacameño/lickanantay, quechua, colla, diaguita, chango, kawésqar, yagán o selk’nam según registro vigente), la Beca Indígena representa la vía más flexible de financiamiento en dinero directo porque <strong>sí permite postular por primera vez en Educación Superior</strong> y tolera tramos RSH más amplios que la BPR.</p>
<p>Cuatro verificaciones prácticas te ahorrarán el rechazo por inconsistencia administrativa:</p>
<ul>
<li><strong>Certificado oficial CONADI al día:</strong> el cruce de JUNAEB valida contra el registro de ${ext(URL_CONADI, 'conadi.gob.cl')}. Si tus apellidos o tu filiación nunca fueron inscritos en CONADI, inicia el trámite en línea con ClaveÚnica o en la oficina regional correspondiente cuanto antes; una constancia firmada por una asociación vecinal o comunidad no sirve para acreditar calidad indígena ante JUNAEB.</li>
<li><strong>Regla de primer año superior vs cursos superiores:</strong> si entras a primer año de universidad, IP o CFT recién egresado del colegio, JUNAEB evalúa tu promedio de cuarto medio (&ge; 5,0). Si ya cursaste al menos un año en educación superior y postulas o renuevas, el mínimo baja a promedio &ge; 4,5.</li>
<li><strong>Calendario de cuotas diferenciado:</strong> en Básica (${formatCLP(INDIG.basicaAnualClp)}) y Media (${formatCLP(INDIG.mediaAnualClp)}) el monto se liquida en dos cuotas semestrales; en Educación Superior (${formatCLP(INDIG.superiorAnualClp)}) se fracciona en hasta diez cuotas mensuales de marzo a diciembre (~${formatCLP(INDIG_CUOTA_SUP)} cada mes).</li>
<li><strong>Excepción territorial Rapa Nui y pueblos australes:</strong> en Rapa Nui el techo del RSH alcanza el 80% para facilitar cobertura insular, y para niños de los pueblos Yagán y Kawésqar el beneficio escolar comienza en 1° básico en vez de 5° básico.</li>
</ul>

<h2>Qué pasa con la BMES, la BAES y la TNE 2027 en paralelo</h2>
<p>Al abrir el Portal de Becas JUNAEB muchos postulantes confunden cuatro siglas distintas que conviven en el mismo ecosistema estudiantil:</p>
<ul>
<li><strong>BMES (${formatCLP(BMES_ANUAL)}/año en 10 cuotas de ~${formatCLP(BMES_MENSUAL)}):</strong> no tiene postulación nueva en 2027; solo renueva automáticamente a estudiantes de cohortes previas que mantienen un beneficio de arancel Mineduc.</li>
<li><strong>BAES (${formatCLP(BAES_AMOUNTS.resto)}/mes nacional y ${formatCLP(BAES_AMOUNTS.magallanes)}/mes Magallanes):</strong> tarjeta mensual de alimentación asignada automáticamente al obtener Gratuidad, becas Mineduc o créditos en deciles 1 al 6. Es 100% compatible con BPR y Beca Indígena; simula tu presupuesto diario en <a href="/educacion/beca-baes">Beca BAES</a>.</li>
<li><strong>Beca de Integración Territorial (BIT) y BPTP:</strong> si te mudas desde una zona aislada o egresas de liceo técnico profesional hacia práctica supervisada, revisa sus fichas dedicadas en nuestro <a href="/becas-2027">simulador de becas 2027</a>. La BIT cierra el 29 de enero; la BPTP, que paga $65.000 en una cuota, recibe postulaciones hasta el 12 de marzo a las 12:00 horas.</li>
<li><strong>TNE 2027:</strong> pase escolar con tarifa liberada en Básica y rebajada en Media y Superior los 365 días del año. Quienes entran a 5° básico, 1° medio o 1° año superior deben tomarse la foto en ${ext(URL_TNE, 'tne.cl')}; los renovantes revalidan habitualmente hasta mayo en tótems bip! (RM) o con sello regional.</li>
</ul>

<h2>Congelamiento, cambio de institución y seguimiento de pagos en CuentaRUT</h2>
<p>Una vez adjudicada la BPR o la Beca Indígena, conservar la continuidad durante todos los años de estudio depende de gestionar correctamente cualquier cambio en tu trayectoria académica:</p>
<ul>
<li><strong>Suspensión temporal de estudios:</strong> si por motivos de salud grave, embarazo, fuerza mayor familiar o problemas económicos debes congelar un semestre o un año académico, tienes que tramitar la <em>suspensión oficial de la beca</em> en la dirección regional de JUNAEB o mediante el departamento de bienestar estudiantil de tu universidad, IP o CFT. Si simplemente dejas de asistir sin informar suspensión, el sistema te registra como desertor y pierdes la calidad de becario (lo que en BPR Superior es irreversible al no existir postulación nueva).</li>
<li><strong>Cambio de carrera o de casa de estudios:</strong> tanto la BPR como la Beca Indígena permiten continuar recibiendo el aporte tras un cambio de carrera o institución reconocida por el Estado, siempre que notifiques el cambio durante el proceso de renovación anual (1 de diciembre al 29 de enero) y cumplas los requisitos de notas del nuevo ciclo.</li>
<li><strong>Calendario efectivo de abonos en CuentaRUT:</strong> aunque las bases hablan de diez cuotas de marzo a diciembre en Educación Superior (y dos cuotas semestrales para Beca Indígena Básica y Media), el primer depósito anual suele liberarse recién una vez que tu establecimiento confirma tu calidad de alumno regular en el sistema JUNAEB. Cuando la matrícula se valida en abril o mayo, JUNAEB paga retroactivamente las cuotas acumuladas de los meses previos en un solo abono.</li>
<li><strong>Cómo verificar el estado de tu beca:</strong> revisa periódicamente el visor de resultados y pagos en ${ext(URL_JUNAEB, 'junaeb.cl')} con tu RUT. Si el portal indica «matrícula pendiente de verificación», acércate de inmediato a la coordinación de becas de tu colegio o a la DAE de tu universidad para que suban tu certificado de alumno regular antes del cierre de nóminas mensuales.</li>
</ul>

<h2>Errores críticos que dejan fuera tu postulación antes del 29 de enero</h2>
<ol>
<li><strong>Esperar el resultado de postulación PAES o la matrícula definitiva para abrir el portal:</strong> JUNAEB permite declarar institución y carrera estimadas; si esperas a matricularte en segunda lista o te confías, el reloj cierra el 29 de enero a las 12:00 horas en punto.</li>
<li><strong>Dejar el formulario en «Borrador» sin presionar envío final:</strong> solo tiene validez el trámite que genera comprobante descargable en PDF con número de folio.</li>
<li><strong>Tener CuentaRUT bloqueada o sin activar a nombre del estudiante:</strong> las transferencias rebotan cuando la cuenta del titular está inhabilitada; confirma su vigencia en BancoEstado antes de marzo.</li>
<li><strong>Confundir el plazo de apelación FUAS (marzo) con el cierre JUNAEB (29 de enero):</strong> son organismos, plataformas y cierres independientes.</li>
</ol>
<p>Para profundizar en todo el mapa JUNAEB —incluidas becas territoriales, BPTP, incompatibilidades y revalidación TNE en colegios particulares pagados— lee la guía completa <a href="/guias/becas-junaeb-2027-postulacion-renovacion">Becas JUNAEB 2027: postulación, renovación y TNE</a>.</p>
`,
  },

  // ============================================
  // ARTÍCULO 3: Beca Magíster Nacional ANID 2027
  // ============================================
  {
    slug: 'beca-magister-nacional-anid-2027-requisitos-montos',
    title: 'Beca Magíster Nacional ANID 2027: montos, requisitos y cómo cubrir la brecha de arancel',
    seoTitle: 'Beca Magíster ANID 2027: montos y brecha',
    description:
      'Desglose completo de la Beca Magíster Nacional ANID 2027: manutención base $5.883.360 reajustable por IPC, arancel hasta $1.000.000, salud $407.880, hijos 5% y estrategia de brecha.',
    date: FECHA_OLA3,
    updatedAt: FECHA_OLA3,
    category: 'educacion',
    readingTime: 10,
    disclaimerOrganismo: 'la ANID (Agencia Nacional de Investigación y Desarrollo)',
    relatedGuia: 'becas-anid-magister-doctorado-2027',
    relatedCalculators: [
      'calculadora-ipc',
      'calculadora-promedio-notas',
      'calculadora-uf-clp',
      'calculadora-utm-clp',
    ],
    keywords: [
      'beca magister nacional anid 2027',
      'requisitos beca magister anid',
      'cuanto paga beca magister anid mensual',
      'tope arancel beca magister anid 1000000',
      'asignacion hijos beca anid 5 por ciento',
      'brecha arancel magister chile',
    ],
    sources: [
      { label: 'ANID — Concurso Beca de Magíster Nacional', url: URL_ANID },
      { label: 'Fondos.gob.cl — Concursos de Capital Humano ANID', url: URL_FONDOS_GOB },
      { label: 'ChileAtiende — Beca de Magíster Nacional ANID', url: URL_CHILEATIENDE },
      { label: 'BCN — Ley 21.091 sobre Educación Superior y acreditación CNA', url: URL_BCN_LEY_21091 },
      { label: 'BCN — Ley 21.105 que crea el Ministerio de Ciencia y la ANID', url: URL_BCN_LEY_21105 },
    ],
    faq: [
      {
        question: '¿Cuánto deposita mensualmente la Beca Magíster Nacional ANID?',
        answer:
          'Sobre la manutención base anual referencial de $5.883.360, el depósito mensual corresponde a $490.280 aproximados, cifra que ANID reajusta anualmente según variación del IPC vía resolución exenta. Si tienes hijos/as menores de 18 años, se suma un 5% mensual adicional por cada uno.',
      },
      {
        question: '¿La Beca Magíster Nacional paga todo el arancel de mi universidad?',
        answer:
          'Solo si tu programa cuesta $1.000.000 o menos al año. ANID transfiere directo a la universidad un techo máximo anual de $1.000.000 por arancel y matrícula; cualquier monto por encima constituye una brecha que debes cubrir con exención universitaria interna o aporte propio.',
      },
      {
        question: '¿Necesito estar en cierto tramo del Registro Social de Hogares para ganar la beca ANID?',
        answer:
          'No. La Beca Magíster Nacional ANID es un concurso por mérito académico y trayectoria formativa, sin requisitos de Registro Social de Hogares ni de ingresos familiares.',
      },
      {
        question: '¿Puedo postular si todavía no tengo la carta de aceptación definitiva del Magíster?',
        answer:
          'Sí, las bases suelen permitir postular «en proceso de postulación» presentando comprobante de ingreso al proceso de admisión de un programa acreditado CNA, pero para firmar el convenio y recibir pagos deberás acreditar aceptación y matrícula formal.',
      },
      {
        question: '¿Qué ocurre si tengo un hijo durante el Magíster financiado por ANID?',
        answer:
          'Puedes solicitar la extensión de beca por pre y postnatal de hasta 6 meses adicionales al plazo de 2 años, además de incorporar la asignación mensual del 5% por hijo/a menor de 18 años presentando el certificado de nacimiento.',
      },
    ],
    content: `
<p class="article-lead"><strong>La Beca Magíster Nacional de ANID financia hasta dos años de estudio en programas acreditados por la CNA en Chile, con manutención base anual de ${formatCLP(CONSTANTES_BECAS_2027.anid.magister.manutencionBaseAnualClp)} (reajustable por IPC), cobertura de salud hasta ${formatCLP(CONSTANTES_BECAS_2027.anid.saludAnualClp)}/año, 5% mensual por cada hijo/a menor de 18 años, extensión pre/postnatal de 6 meses y un aporte directo al arancel topado en ${formatCLP(CONSTANTES_BECAS_2027.anid.magister.arancelTopeAnualClp)} anuales.</strong></p>

<p>Para quien planea cursar un Magíster de investigación o profesionalizante en 2027, el gran desafío financiero no es solo ganar el concurso en ${ext(URL_ANID, 'anid.cl')}, sino calcular con frialdad cuánto dinero realmente queda disponible cada mes después de descontar la diferencia entre el arancel real del programa y el tope estatal de un millón de pesos. Aquí desarmamos cada partida, los documentos que deciden el puntaje y tres escenarios numéricos concretos.</p>

<h2>Desglose de beneficios de la Beca Magíster Nacional ANID 2027</h2>
<p>De acuerdo con las fichas vigentes de ${ext(URL_ANID, 'ANID')}, ${ext(URL_FONDOS_GOB, 'Fondos.gob.cl')} y ${ext(URL_CHILEATIENDE, 'ChileAtiende')}, la beca cubre hasta un máximo de <strong>24 meses (2 años)</strong> contados desde el inicio del programa de Magíster y combina cinco asignaciones diferenciadas:</p>
<ul>
<li><strong>Manutención mensual directa:</strong> parte desde una base anual de <strong>${formatCLP(CONSTANTES_BECAS_2027.anid.magister.manutencionBaseAnualClp)}</strong> (${formatCLP(MAG_ESTATAL.manutencionMensualClp)}/mes referenciales), actualizada cada año según IPC mediante resolución exenta de ANID. Por ejemplo, si el reajuste acumulado por IPC alcanzara un 15% sobre la base original, la manutención anual ascendería a ${formatCLP(MAG_IPC_15.manutencionAnualClp)} (${formatCLP(MAG_IPC_15.manutencionMensualClp)}/mes).</li>
<li><strong>Aporte anual de arancel y matrícula:</strong> hasta <strong>${formatCLP(CONSTANTES_BECAS_2027.anid.magister.arancelTopeAnualClp)} anuales</strong> transferidos directamente a la universidad chilena donde cursas el programa.</li>
<li><strong>Prima de cobertura de salud:</strong> hasta <strong>${formatCLP(CONSTANTES_BECAS_2027.anid.saludAnualClp)} al año</strong> destinados a respaldar tu afiliación en FONASA o Isapre durante el programa.</li>
<li><strong>Asignación por hijo/a menor de 18 años:</strong> equivale al <strong>5% de la manutención mensual por cada hijo/a</strong> (${formatCLP(MAG_TRADICIONAL.asignacionHijoMensualUnitariaClp)}/mes por hijo sobre la base referencial; ${formatCLP(MAG_PRIVADO.asignacionHijosMensualTotalClp)}/mes con dos hijos).</li>
<li><strong>Extensión por pre y postnatal:</strong> hasta <strong>6 meses</strong> adicionales de cobertura de manutención para resguardar el avance académico durante la maternidad.</li>
</ul>

<h2>El cálculo que nadie hace a tiempo: brecha real de arancel en 3 tipos de programas</h2>
<p>Mientras en muchos programas de universidades regionales el arancel anual ronda los ${formatCLP(1_850_000)}, en facultades metropolitanas de ingeniería, economía, salud pública o derecho un Magíster acreditado supera fácilmente los ${formatCLP(3_250_000)} o ${formatCLP(4_900_000)} al año. Observa cuánto cuesta realmente cursar dos años si tu universidad <em>no</em> te condona la diferencia sobre el tope de ${formatCLP(1_000_000)} de ANID:</p>

<div class="table-scroll">
<table>
<thead>
<tr><th>Tipo de programa (2 años · base sin reajuste IPC)</th><th>Arancel anual real</th><th>Ingreso mensual (manut. + hijos)</th><th>Brecha anual de bolsillo</th><th>Brecha total en 2 años (~mensual)</th></tr>
</thead>
<tbody>
<tr><td>Magíster regional estatal (0 hijos)</td><td>${formatCLP(MAG_ESTATAL.arancelAnualProgramaClp)}</td><td>${formatCLP(MAG_ESTATAL.ingresoMensualTotalClp)}/mes</td><td>${formatCLP(MAG_ESTATAL.brechaArancelAnualBolsilloClp)}/año</td><td>${formatCLP(MAG_ESTATAL.brechaArancelTotalProgramaClp)} (~${formatCLP(MAG_ESTATAL.brechaArancelMensualReferencialClp)}/mes)</td></tr>
<tr><td>Magíster tradicional alta demanda (1 hijo &lt; 18)</td><td>${formatCLP(MAG_TRADICIONAL.arancelAnualProgramaClp)}</td><td>${formatCLP(MAG_TRADICIONAL.ingresoMensualTotalClp)}/mes</td><td>${formatCLP(MAG_TRADICIONAL.brechaArancelAnualBolsilloClp)}/año</td><td>${formatCLP(MAG_TRADICIONAL.brechaArancelTotalProgramaClp)} (~${formatCLP(MAG_TRADICIONAL.brechaArancelMensualReferencialClp)}/mes)</td></tr>
<tr><td>Magíster privado de arancel alto (2 hijos &lt; 18)</td><td>${formatCLP(MAG_PRIVADO.arancelAnualProgramaClp)}</td><td>${formatCLP(MAG_PRIVADO.ingresoMensualTotalClp)}/mes</td><td>${formatCLP(MAG_PRIVADO.brechaArancelAnualBolsilloClp)}/año</td><td><strong>${formatCLP(MAG_PRIVADO.brechaArancelTotalProgramaClp)}</strong> (~${formatCLP(MAG_PRIVADO.brechaArancelMensualReferencialClp)}/mes)</td></tr>
</tbody>
</table>
</div>

<div class="numeric-example">
<p class="numeric-example__title">Flujo neto real en el escenario intermedio (arancel ${formatCLP(3_250_000)}/año y 1 hijo menor de 18)</p>
<ul>
<li>Beneficio estatal total en los 2 años (manutención + asignación hijo + salud + ${formatCLP(2_000_000)} de arancel ANID): <strong>${formatCLP(MAG_TRADICIONAL.totalBeneficioEstatalProgramaClp)}</strong>.</li>
<li>Ingreso mensual en mano (base + 5% hijo): ${formatCLP(MAG_TRADICIONAL.ingresoMensualTotalClp)}/mes.</li>
<li>Si la universidad no otorga exención interna de brecha, prorratear ${formatCLP(MAG_TRADICIONAL.brechaArancelAnualBolsilloClp)}/año consume <strong>~${formatCLP(MAG_TRADICIONAL.brechaArancelMensualReferencialClp)}/mes</strong>, reduciendo tu liquidez neta a <strong>${formatCLP(MAG_TRADICIONAL.ingresoMensualTotalClp - MAG_TRADICIONAL.brechaArancelMensualReferencialClp)}/mes</strong>.</li>
</ul>
<p class="total">Negociar una beca interna de exención de brecha con tu facultad equivale a aumentar tu liquidez real en ${formatCLP(MAG_TRADICIONAL.brechaArancelTotalProgramaClp)} durante los dos años</p>
</div>

<p>Para probar con el arancel real de tu universidad y con el monto exacto de la última resolución IPC de ANID, abre la <a href="/becas-2027/beca-magister-nacional-anid">Calculadora de Beca Magíster Nacional ANID 2027</a>.</p>

<h2>Cuatro formas concretas de cerrar la brecha de arancel antes de matricularte</h2>
<ol>
<li><strong>Beca interna de exención para becarios ANID:</strong> pregunta directamente en la dirección de postgrado si la universidad rebaja al 100% la diferencia sobre ${formatCLP(1_000_000)} a quienes llegan con Beca ANID adjudicada. Varias universidades estatales y privadas tradicionales aplican esta exención automática para elevar sus indicadores de graduación oportuna.</li>
<li><strong>Ayudantías remuneradas y docencia compatible:</strong> las bases de ANID permiten actividades académicas remuneradas acotadas siempre que no vulneren la dedicación declarada ni retrasen tu tesis. Un par de ayudantías semestrales suele cubrir la cuota mensual de brecha en programas intermedios.</li>
<li><strong>Becas de arancel institucionales o convenios exalumnos:</strong> si postulas a la misma casa de estudios donde cursaste pregrado, los descuentos de titulados (15% a 30% sobre arancel) suelen ser compatibles con el aporte estatal ANID sobre el saldo remanente.</li>
<li><strong>Comparar programas acreditados equivalentes:</strong> antes de casarte con un solo Magíster de ${formatCLP(4_900_000)}, compara la malla y claustro contra programas CNA acreditados de arancel cercano a ${formatCLP(1_800_000)}–${formatCLP(2_500_000)}; el grado académico y el respaldo ANID valen igual, pero tu endeudamiento personal cambia drásticamente.</li>
</ol>

<h2>Requisitos de postulación y qué pesa más en la evaluación ANID</h2>
<p>Para ser declarado admisible en el Sistema de Postulación en Línea de ${ext(URL_ANID, 'anid.cl')} necesitas acreditar:</p>
<ul>
<li><strong>Nacionalidad o residencia:</strong> ser chileno o extranjero con permanencia definitiva vigente en Chile al cierre del concurso.</li>
<li><strong>Grado previo y excelencia académica:</strong> título profesional o grado de licenciado con concentración oficial de notas de pregrado (en escala 1,0 a 7,0) y <strong>certificado de ranking de egreso de pregrado</strong> emitido por tu universidad. Si tu universidad no emite ranking histórico para tu cohorte, pide el certificado formal de «no emisión de ranking» conforme al formato exigido en bases para no quedar inadmisible.</li>
<li><strong>Acreditación CNA vigente del Magíster:</strong> el programa debe figurar acreditado por la Comisión Nacional de Acreditación a la fecha de cierre de postulaciones. Un programa nuevo sin resolución de acreditación vigente queda descartado automáticamente.</li>
<li><strong>Cartas de recomendación académicas y objetivos de estudio:</strong> las dos cartas se cargan directamente por los recomendadores en la plataforma ANID antes del cierre. Además, tu ensayo de objetivos de estudio y declaración de intereses debe demostrar alineamiento explícito con el claustro académico, viabilidad del tema de tesis y aporte al desarrollo del país.</li>
</ul>

<h2>Cómo pesa tu perfil en el puntaje y cronograma de preparación (8 semanas antes)</h2>
<p>Los paneles disciplinares de ANID evalúan cada carpeta con pautas públicas que combinan indicadores objetivos de rendimiento de pregrado y evaluación cualitativa de pares académicos. Aunque las ponderaciones exactas se publican en las bases de cada convocatoria, la estructura competitiva gira en torno a tres pilares que puedes reforzar estratégicamente:</p>
<ol>
<li><strong>Antecedentes académicos de pregrado:</strong> combina tu nota final de licenciatura o título profesional con tu posición relativa en el ranking de egreso de tu generación. Por esta razón, dos postulantes con nota 6,0 obtienen puntajes distintos si uno salió en el 5% superior de una carrera exigente y el otro en el 40% superior. Si tu promedio no está en el decil más alto, compensa mostrando productividad verificable, ayudantías formales o experiencia profesional pertinente al programa.</li>
<li><strong>Trayectoria académica, laboral e investigación:</strong> aquí suman publicaciones indexadas, capítulos de libros, ponencias en congresos científicos, participación en proyectos financiados (FONDECYT, FONDEF, CORFO) y experiencia laboral directa en el área del Magíster. Cada mérito debe llevar certificado adjunto; las menciones sin respaldo en el currículum no se ponderan.</li>
<li><strong>Coherencia de objetivos de estudio y cartas de recomendación:</strong> los evaluadores castigan ensayos vagos que solo elogian a la universidad. Explica el problema concreto que investigarás o resolverás, por qué el claustro académico y la malla de ese Magíster específico son idóneos, y cómo se transferirán esos resultados a Chile. Pide tus dos cartas a profesores o jefaturas técnicas que conozcan tu trabajo en detalle y entrégales tu resumen de objetivos con al menos tres semanas de anticipación.</li>
</ol>

<div class="table-scroll">
<table>
<thead>
<tr><th>Hito previo al cierre ANID</th><th>Acción concreta recomendada</th><th>Riesgo evitado</th></tr>
</thead>
<tbody>
<tr><td>8 semanas antes</td><td>Verificar acreditación CNA vigente del Magíster y pedir certificado de notas + ranking de egreso en tu universidad de origen</td><td>Demoras burocráticas en emisión de certificados de ranking</td></tr>
<tr><td>6 semanas antes</td><td>Confirmar formalmente a tus dos recomendadores académicos y consultar en la facultad si existe beca interna de exención de brecha de arancel</td><td>Descubrir tarde una brecha de bolsillo impagable o falta de cartas</td></tr>
<tr><td>4 semanas antes</td><td>Postular a la admisión del programa de Magíster y reunir certificados de ayudantías, publicaciones o experiencia laboral</td><td>Quedar sin comprobante de postulación/aceptación para admisibilidad</td></tr>
<tr><td>2 semanas antes</td><td>Redactar y revisar objetivos de estudio, declaración de intereses y subir borradores PDF al Sistema de Postulación en Línea</td><td>Errores de formato o archivos ilegibles en revisión administrativa</td></tr>
<tr><td>72 horas antes del cierre</td><td>Confirmar en pantalla que ambas cartas de recomendación figuren cargadas y enviar postulación descargando comprobante final</td><td>Caídas del servidor en la última tarde o inadmisibilidad por carta faltante</td></tr>
</tbody>
</table>
</div>

<h2>Qué ocurre tras adjudicar: convenio, pagos y compatibilidades</h2>
<p>Una vez publicada la resolución de adjudicación en ${ext(URL_ANID, 'anid.cl')}, cuentas con un plazo perentorio para aceptar la beca y tramitar la firma de tu convenio adjuntando carta de aceptación definitiva y comprobante de matrícula vigente. El aporte de arancel (hasta ${formatCLP(1_000_000)}/año) se transfiere directamente desde ANID a la tesorería de tu universidad, mientras la manutención mensual, la asignación por hijos y la prima de salud (${formatCLP(407_880)}/año) se depositan en tu cuenta bancaria chilena una vez tramitado el convenio y aprobada la resolución.</p>
<p>Prepara un fondo de liquidez propio equivalente a uno o dos meses de gastos al inicio del primer semestre: entre la matrícula de marzo, la validación del convenio y la primera remesa efectiva suele existir un desfase administrativo que luego se regulariza retroactivamente. Finalmente, verifica en las bases anuales las reglas sobre horas semanales compatibles en ayudantías o docencia y recuerda que la Beca Magíster Nacional no puede acumularse con otra beca estatal de manutención de postgrado durante el mismo periodo.</p>

<h2>Errores frecuentes que dejan inadmisibles a buenos promedios</h2>
<p>Cada convocatoria registra cientos de postulaciones descartadas sin evaluación técnica por cuatro descuidos evitables: subir certificados de notas sin firma ni timbre verificable, olvidar pedir el certificado de ranking de egreso con tres semanas de antelación, confiar en que el profesor cargará su carta de recomendación la última noche (cuando cae el servidor), y confundir Magíster Nacional con <a href="/becas-2027/beca-doctorado-nacional-anid">Doctorado Nacional ANID</a> (que sí ofrece gastos operacionales de tesis hasta ${formatCLP(2_678_000)}/año y arancel hasta ${formatCLP(2_700_000)}/año).</p>
<p>Si quieres contrastar en profundidad Magíster Nacional, Doctorado Nacional (con escenarios de IPC y gastos de tesis) y Becas Chile Extranjero con su obligación de retorno, revisa nuestra guía pillar <a href="/guias/becas-anid-magister-doctorado-2027">Becas ANID Magíster y Doctorado 2027</a>.</p>
`,
  },

  // ============================================
  // ARTÍCULO 4: CAE vs Fondo Solidario (FSCU) 2027
  // ============================================
  {
    slug: 'cae-vs-fondo-solidario-fscu-2027',
    title: 'CAE vs Fondo Solidario (FSCU) 2027: tasa 2%, pago 5% vs 10% y estado real del FES',
    seoTitle: 'CAE vs Fondo Solidario FSCU 2027: tasas',
    description:
      'Comparativa numérica 2027 entre Fondo Solidario (CRUCH, UTM + 2%, 5% ingreso, tope 12/15 años) y Crédito CAE (UF + 2%, cuota tope 10% renta), con reglas vigentes y aclaración del FES.',
    date: FECHA_OLA3,
    updatedAt: FECHA_OLA3,
    category: 'educacion',
    readingTime: 10,
    disclaimerOrganismo: 'la Comisión Ingresa y el Mineduc',
    relatedGuia: 'becas-y-creditos-educacion-superior-chile-2027',
    relatedCalculators: [
      'calculadora-credito-cae',
      'calculadora-utm-clp',
      'calculadora-uf-clp',
      'calculadora-becas-gratuidad',
    ],
    keywords: [
      'cae vs fondo solidario 2027',
      'diferencia cae y fscu',
      'fondo solidario 5 por ciento ingreso',
      'cae tasa uf mas 2 por ciento',
      'condonacion fondo solidario 12 15 anos',
      'estado proyecto fes 2027',
    ],
    sources: [
      { label: 'Comisión Ingresa — Reglas y pago del Crédito CAE', url: URL_INGRESA },
      { label: 'Mineduc — Fondo Solidario de Crédito Universitario (FSCU)', url: URL_BENEFICIOS },
      { label: 'BCN — Ley 19.287 Fondo Solidario de Crédito Universitario', url: URL_BCN_LEY_19287 },
      { label: 'BCN — Ley 20.027 Crédito con Garantía Estatal (CAE)', url: URL_BCN_LEY_20027 },
      { label: 'BCN — Ley 20.634 Tasa 2% y rebaja al 10% renta CAE', url: URL_BCN_LEY_20634 },
      { label: 'ChileAtiende — Créditos estatales para educación superior', url: URL_CHILEATIENDE },
      { label: 'TGR — Cobranza fiscal CAE ejecutado', url: URL_TGR },
    ],
    faq: [
      {
        question: '¿Cuál crédito conviene más financieramente si puedo elegir entre Fondo Solidario y CAE?',
        answer:
          'Si ingresas a una universidad del CRUCH y tu hogar está hasta el 80% del RSH, el Fondo Solidario (FSCU) suele ser más benigno en flujo de pago: limita el desembolso anual al 5% de tu ingreso (frente al 10% contingente del CAE) y condona el saldo insoluto tras 12 años de pago regular (o 15 años si tu deuda supera 200 UTM).',
      },
      {
        question: '¿Puedo pedir Fondo Solidario en una universidad privada no CRUCH, IP o CFT?',
        answer:
          'No. El Fondo Solidario de Crédito Universitario existe exclusivamente para las universidades pertenecientes al Consejo de Rectores (CRUCH). En universidades privadas no CRUCH, Institutos Profesionales y Centros de Formación Técnica acreditados, el crédito estatal vigente es el CAE.',
      },
      {
        question: '¿Qué pasa si olvido hacer la Declaración Jurada de Ingresos del Fondo Solidario en mayo?',
        answer:
          'Si no presentas la declaración anual de ingresos en el plazo de mayo ante la administración de tu universidad, el sistema pierde la referencia del 5% de tu renta y te fija una cuota anual fija elevada proporcional al saldo total adeudado.',
      },
      {
        question: '¿En 2027 ya rige el proyecto FES en reemplazo del CAE y el Fondo Solidario?',
        answer:
          'No mientras no exista una ley aprobada, promulgada y publicada en el Diario Oficial. El proyecto FES es una iniciativa legislativa en tramitación; para el proceso de Admisión 2027 rigen íntegramente el CAE y el Fondo Solidario bajo sus leyes vigentes.',
      },
      {
        question: '¿Se puede usar el CAE para pagar la brecha que deja el Fondo Solidario o una beca?',
        answer:
          'Sí, la normativa permite complementar becas de arancel o Fondo Solidario con CAE respetando el arancel real y los topes de financiamiento vigentes; verifica el monto exacto antes de firmar contrato en beneficiosestudiantiles.cl e ingresa.cl.',
      },
    ],
    content: `
<p class="article-lead"><strong>Aunque el Fondo Solidario de Crédito Universitario (FSCU) y el Crédito con Garantía Estatal (CAE) comparten una tasa real de interés del 2% anual, su impacto en el sueldo tras egresar difiere radicalmente: el FSCU es exclusivo de universidades del CRUCH (RSH &le; 80%), cobra un 5% del ingreso anual y condona el saldo a los 12 o 15 años; el CAE opera en universidades, IP y CFT acreditados, se pacta en UF + 2% con bancos y su rebaja contingente tiene techo en el 10% de la renta bruta.</strong></p>

<p>Para miles de estudiantes del tramo 61% a 100% del Registro Social de Hogares —o matriculados en instituciones no adscritas a Gratuidad— elegir bien cómo endeudarse para Admisión 2027 marca una diferencia de varios millones de pesos durante la primera década laboral. A continuación ponemos ambos instrumentos frente a frente con simulaciones reales en pesos chilenos y aclaramos qué pasa con el debate del proyecto FES.</p>

<h2>Matriz legal y financiera: FSCU vs Crédito CAE en 2027</h2>
<p>Revisa las diferencias estructurales fijadas por la ${ext(URL_BCN_LEY_19287, 'Ley 19.287')} (FSCU), la ${ext(URL_BCN_LEY_20027, 'Ley 20.027')} y la ${ext(URL_BCN_LEY_20634, 'Ley 20.634')} (CAE), verificadas con ${ext(URL_INGRESA, 'Comisión Ingresa')} y ${ext(URL_CHILEATIENDE, 'ChileAtiende')}:</p>

<div class="table-scroll">
<table>
<thead>
<tr><th>Variable clave</th><th><a href="/becas-2027/fondo-solidario-credito-universitario">Fondo Solidario (FSCU)</a></th><th><a href="/calculadoras/calculadora-credito-cae">Crédito CAE</a></th></tr>
</thead>
<tbody>
<tr><td>Instituciones habilitadas</td><td>Exclusivo universidades del Consejo de Rectores (CRUCH)</td><td>Universidades, IP y CFT acreditados adheridos a Ingresa</td></tr>
<tr><td>Tope socioeconómico RSH</td><td>Hasta el 80% de menores ingresos</td><td>Sin tope estricto de RSH (postulación vía FUAS)</td></tr>
<tr><td>Unidad de reajuste y tasa</td><td><strong>UTM + 2% real anual</strong></td><td><strong>UF + 2% real anual</strong></td></tr>
<tr><td>Acreedor operativo</td><td>Fondo de crédito administrado por tu propia universidad CRUCH</td><td>Banco licitado (y ${ext(URL_TGR, 'TGR')} si se ejecuta garantía estatal por mora)</td></tr>
<tr><td>Periodo de gracia tras egreso</td><td>2 años desde el egreso (o 2 años seguidos sin matrícula)</td><td>18 meses desde el egreso</td></tr>
<tr><td>Regla de pago contingente</td><td><strong>5% del ingreso anual</strong> declarado cada mayo</td><td>Cuota fija pactada, rebajable semestralmente al <strong>10% de renta bruta</strong></td></tr>
<tr><td>Tope de años y extinción de saldo</td><td>Condonación legal del saldo tras <strong>12 años</strong> de pago (<strong>15 años</strong> si deuda supera 200 UTM, hoy ~${formatCLP(UMBRAL_200_UTM_CLP)})</td><td>Plazo de 10, 15 o 20 años según deuda; el subsidio estatal cubre solo la diferencia de cuotas rebajadas al 10% durante su vigencia</td></tr>
<tr><td>Cobertura sobre arancel</td><td>50% a 100% del arancel de referencia (no cubre matrícula ni brecha real)</td><td>Hasta 100% del arancel de referencia (puede complementar becas/FSCU)</td></tr>
</tbody>
</table>
</div>

<h2>Simulación numérica real: cuánto pagas cada mes según tu sueldo al egresar</h2>
<p>Imaginemos a un profesional que financió <strong>5 años de carrera</strong> con un arancel de referencia de ${formatCLP(3_800_000)} anuales, acumulando un capital de referencia de <strong>${formatCLP(CAPITAL_CREDITO_EJ)}</strong> (aproximadamente ${SALDO_EQUIV_UTM} UTM con UTM ${formatCLP(UTM.valor)}, por lo que en FSCU aplica el tope máximo de 15 años al superar 200 UTM; y en CAE simulado a 15 años / 180 cuotas con UF ${formatCLP(Math.round(UF.valor))}, lo que arroja una cuota pactada base de <strong>${formatCLP(CAE_BASE_19M.dividendoMensual)}/mes</strong>).</p>
<p>Mira cómo cambia el desembolso efectivo mensual en cuatro tramos salariales chilenos:</p>

<div class="table-scroll">
<table>
<thead>
<tr><th>Sueldo bruto mensual al egresar</th><th>Fondo Solidario (5% ingreso anual)</th><th>Cuota CAE pactada (15 años)</th><th>Cuota CAE efectiva (con rebaja 10%)</th><th>Diferencia mensual entre ambos créditos</th></tr>
</thead>
<tbody>
${FILAS_CAE_VS_FSCU}
</tbody>
</table>
</div>

<div class="numeric-example">
<p class="numeric-example__title">Lectura financiera del cuadro con renta bruta de ${formatCLP(1_150_000)}/mes</p>
<ul>
<li>Con <strong>Fondo Solidario (FSCU)</strong>, declarando ingresos cada mayo, pagas el 5% anual (${formatCLP(Math.round(1_150_000 * 12 * 0.05))}/año, equivalente a <strong>${formatCLP(Math.round(1_150_000 * 0.05))}/mes</strong>). Si tu renta se mantiene moderada, al cumplir los 15 años de cuotas acreditadas el saldo remanente se extingue por ley.</li>
<li>Con <strong>Crédito CAE</strong>, la cuota pactada a 15 años llega a ${formatCLP(CAE_BASE_19M.dividendoMensual)}/mes, pero solicitando cada seis meses la rebaja de la Ley 20.634 en ingresa.cl tu pago baja al tope del 10%: <strong>${formatCLP(CAE_BASE_19M.rebajaDiezPct.cuotaEfectivaCLP)}/mes</strong> (el Estado subsidia la diferencia mensual de ${formatCLP(CAE_BASE_19M.rebajaDiezPct.subsidioEstatalMensualCLP)} mientras estés al día).</li>
<li>Aun usando la rebaja del 10% del CAE, el flujo mensual del CAE duplica al del Fondo Solidario (${formatCLP(CAE_BASE_19M.rebajaDiezPct.cuotaEfectivaCLP)} vs ${formatCLP(Math.round(1_150_000 * 0.05))}) en ese rango de ingresos.</li>
</ul>
<p class="total">Ahorro mensual de flujo con FSCU frente al CAE rebajado en una renta de ${formatCLP(1_150_000)}: ${formatCLP(CAE_BASE_19M.rebajaDiezPct.cuotaEfectivaCLP - Math.round(1_150_000 * 0.05))}/mes (${formatCLP((CAE_BASE_19M.rebajaDiezPct.cuotaEfectivaCLP - Math.round(1_150_000 * 0.05)) * 12)}/año)</p>
</div>

<p>Para ingresar el arancel exacto de tu carrera, simular prepago parcial (mínimo 10% del capital según Ley 20.027) o calcular tu cuota exacta en UF, abre la <a href="/calculadoras/calculadora-credito-cae">calculadora de Crédito CAE</a>.</p>

<h2>Trampas operativas de cada crédito que encarecen la deuda</h2>
<p>Ninguno de los dos créditos se administra solo tras salir de la universidad. Tanto en FSCU como en CAE existen obligaciones administrativas periódicas cuyo descuido duplica o dispara la cuota:</p>
<ul>
<li><strong>En el Fondo Solidario (FSCU), olvidar la Declaración Jurada de Ingresos de mayo:</strong> si no acreditas renta en mayo ante tu universidad (incluso cuando estuviste cesante o ganando poco), el administrador aplica una cuota fija máxima según la tabla legal de la Ley 19.287 y pierdes ese año el beneficio del 5%. Además, el retraso acumula intereses penales que traban convenios futuros.</li>
<li><strong>En el Crédito CAE, atrasarse y perder el subsidio de tasa o rebaja al 10%:</strong> la rebaja al 10% de la renta en ${ext(URL_INGRESA, 'ingresa.cl')} se renueva cada seis meses y exige estar al día (o regularizado). Si dejas de pagar y el banco ejecuta la garantía estatal del 90%, la deuda migra a la <strong>Tesorería General de la República (${ext(URL_TGR, 'tgr.cl')})</strong>, que puede retener tu devolución de impuestos de Operación Renta cada mayo mientras no firmes convenio.</li>
<li><strong>Ignorar la brecha entre arancel real y de referencia:</strong> ni el FSCU ni el CAE financian la matrícula ni cubren por sí solos el tramo por sobre el arancel de referencia. Antes de matricularte, mide ese diferencial en <a href="/educacion/arancel-referencia">arancel real vs arancel de referencia</a>.</li>
</ul>

<h2>Prepago, suspensión por cesantía y continuidad en postgrado: reglas comparadas</h2>
<p>Al proyectar una deuda de 10 a 15 años conviene analizar cómo responde cada crédito cuando cambian tus ingresos o decides ahorrar para liquidar antes el saldo:</p>
<ul>
<li><strong>Prepago parcial o total:</strong> en el <strong>Crédito CAE</strong>, la ${ext(URL_BCN_LEY_20027, 'Ley 20.027')} autoriza prepagar en cualquier momento sin comisión penal, exigiendo un monto mínimo equivalente al <strong>10% del capital adeudado</strong> para prepagos parciales (al prepagar reduces directamente capital en UF e intereses futuros). En el <strong>Fondo Solidario (FSCU)</strong>, los abonos extraordinarios voluntarios se coordinan ante la administración universitaria y permiten extinguir deuda anticipadamente con descuentos previstos en normativa vigente para pago total o anticipado según las reglas del fondo de tu plantel.</li>
<li><strong>Suspensión por cesantía o renta cero:</strong> en el CAE puedes solicitar la suspensión de cobro por desempleo en tramos de seis meses renovables a través del portal de ${ext(URL_INGRESA, 'Comisión Ingresa')} acreditando finiquito o falta de ingresos, lo que congela temporalmente la exigibilidad de la cuota sin caer en mora. En el Fondo Solidario el mecanismo es automático siempre que cumplas con tu <strong>Declaración Jurada de Ingresos en mayo</strong>: si acreditas ingresos nulos durante el año anterior, el 5% de cero resulta en cuota anual cero (o el mínimo reglamentario cuando aplica), manteniendo tu situación al día sin interés penal.</li>
<li><strong>Estudios de postgrado (Magíster o Doctorado):</strong> en el CAE existe causal específica para suspender cuotas mientras cursas un programa de postgrado en el extranjero (y si estudias en Chile con ingresos bajos o beca ANID, puedes invocar la rebaja al 10% o suspensión por falta de renta tributable conforme a las bases de Ingresa). En el FSCU, el pago sigue atado estrictamente a los ingresos anuales acreditados en tu declaración jurada de mayo (las becas de manutención no remuneracionales tienen tratamiento particular; confirma cada año con la administración del fondo de tu universidad CRUCH).</li>
</ul>

<h2>Guía rápida de decisión según tu perfil en Admisión 2027</h2>
<div class="table-scroll">
<table>
<thead>
<tr><th>Perfil de postulante 2027</th><th>Crédito disponible</th><th>Recomendación operativa principal</th></tr>
</thead>
<tbody>
<tr><td>Universidad CRUCH · RSH 61% a 80% · sin Gratuidad</td><td>FSCU y CAE</td><td>Priorizar Beca Bicentenario si cumples PAES y usar <strong>FSCU</strong> por sobre CAE para el saldo del arancel de referencia (menor carga mensual del 5% y condonación a 12/15 años)</td></tr>
<tr><td>Universidad privada no CRUCH · RSH 71% a 100%</td><td>Solo CAE</td><td>Pedir únicamente el monto necesario (no el 100% automático si tu familia puede cubrir parte) y revisar descuentos internos de la universidad</td></tr>
<tr><td>CFT o IP acreditado · RSH 61% a 70% · NEM &ge; 5,0</td><td>BNM + CAE complementario</td><td>Combinar Beca Nuevo Milenio con CAE solo por la brecha remanente para reducir el capital final en UF</td></tr>
<tr><td>Estudiante CRUCH con Beca Bicentenario y brecha alta</td><td>FSCU o CAE complementario</td><td>Medir primero la brecha real vs referencia y evaluar si existe beca interna universitaria antes de sumar crédito complementario</td></tr>
</tbody>
</table>
</div>

<h2>¿Qué pasa con el proyecto FES para Admisión 2027?</h2>
<aside class="callout callout--legal"><div class="callout__body"><strong>Aclaración normativa vigente para Admisión 2027</strong><p>El proyecto de ley que crea el <strong>Financiamiento Público para la Educación Superior (FES)</strong> —con la intención de reemplazar gradualmente el CAE y abrir un mecanismo de reorganización de deudas estudiantiles— constituye una <strong>iniciativa legislativa en tramitación</strong>. Mientras no se apruebe en el Congreso, se promulgue y se publique en el Diario Oficial definiendo sus fechas exactas de vigencia, <strong>para la Admisión 2027 rigen íntegramente las normas vigentes de Gratuidad, becas Mineduc, Fondo Solidario (FSCU) y Crédito CAE</strong>.</p></div></aside>
<p>Tomar decisiones de matrícula 2027 asumiendo condiciones hipotéticas de un proyecto que todavía puede sufrir indicaciones parlamentarias expone al presupuesto familiar a un riesgo innecesario. Evalúa tu carrera como si fueras a pagarla íntegramente bajo la Ley 19.287 (FSCU) o las Leyes 20.027 y 20.634 (CAE).</p>

<h2>Cómo combinar becas y créditos para endeudarte lo menos posible</h2>
<ol>
<li><strong>Prioriza siempre financiamiento sin deuda:</strong> revisa primero si calificas a Gratuidad (RSH &le; 60% en institución adscrita) o becas de arancel (Bicentenario, Juan Gómez Millas, Nuevo Milenio, Vocación de Profesor). Recuerda las fechas de <a href="/blog/resultados-fuas-2027-fechas-apelacion">Preselección (14 de enero), Asignación Inicial (10 de marzo) y Apelación (10 al 25 de marzo)</a>.</li>
<li><strong>Si estás en universidad CRUCH y RSH &le; 80%, evalúa FSCU antes que CAE:</strong> cuando necesitas crédito puro para cubrir el arancel de referencia, el pago contingente al 5% y el horizonte legal de extinción del FSCU ofrecen menor presión mensual que el CAE.</li>
<li><strong>Solicita solo el monto estrictamente necesario:</strong> tanto en FSCU como en CAE puedes pedir un monto menor al tope anual si tu familia cubre una parte o si cuentas con beca interna universitaria. Pedir menos capital reduce drásticamente el saldo final en UTM o UF.</li>
<li><strong>Complementa mantención con JUNAEB sin endeudarte:</strong> si cumples requisitos de <a href="/blog/beca-presidente-republica-indigena-junaeb-2027">BPR (renovación) o Beca Indígena</a> y recibes <a href="/educacion/beca-baes">BAES</a>, ese ingreso no reembolsable alivia gastos cotidianos para no usar créditos de consumo bancarios.</li>
</ol>
<p>Para ver todo el ecosistema de pregrado, compatibilidades entre beneficios y simulaciones de arancel en un solo lugar, revisa nuestra guía <a href="/guias/becas-y-creditos-educacion-superior-chile-2027">Becas y créditos de educación superior en Chile 2027</a> o usa el <a href="/becas-2027">simulador de becas del Estado 2027</a>.</p>
`,
  },
];
