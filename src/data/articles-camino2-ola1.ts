// ============================================
// Camino 2 — Ola 1: Artículos 2027 (Honorarios 16%, Calendario Bonos IPS 2027,
// Subsidio Eléctrico 6ª Convocatoria, Aporte Familiar Permanente 2027,
// Tope Imponible y Asignación Familiar 2027).
// Fecha editorial: 2026-12-08.
// ============================================

import type { Article } from './articles';
import { formatCLP } from '@/lib/formatters';
import { calculateBoletaHonorarios } from '@/lib/calculations/boleta-honorarios';
import { calculateSueldoLiquido } from '@/lib/calculations/sueldo-liquido';
import {
  BONO_MARZO_2027_BASE,
  PGU_2027_REF,
  SUBSIDIO_ELECTRICO_6A_2027,
  simularBonoMarzo2027,
  simularPgu2027,
} from '@/lib/estado-2027/bonos-2027';
import {
  CALENDARIOS_AFP_2027,
  CALENDARIOS_ASEGURADORAS_2027,
  CALENDARIO_CAPREDENA_2027,
  FECHA_REVISION_CALENDARIOS,
  tablaAnualPensiones2027,
} from '@/lib/estado-2027/fechas-pago-pensiones-2027';
import { REAJUSTE } from '@/lib/q1-2027/reajuste-sector-publico';
import {
  ASIGNACION_FAMILIAR_2026,
  INGRESO_MINIMO,
  RETENCION_HONORARIOS_CALENDARIO,
  RETENCION_HONORARIOS_DISTRIBUCION,
  SEGURO_SOCIAL_PREVISIONAL,
  SUBSIDIO_ELECTRICO,
  SUBSIDIO_FAMILIAR,
  TOPE_IMPOSITIVO,
  UF,
} from '@/lib/values/constants';

const ext = (url: string, texto: string) =>
  `<a href="${url}" target="_blank" rel="noopener">${texto}</a>`;

const fmtPct = (valor: number) =>
  valor.toLocaleString('es-CL', { minimumFractionDigits: 1, maximumFractionDigits: 2 });

// ============================================
// Cálculos dinámicos verificados para ejemplos
// ============================================

const MONTOS_HONORARIOS_TABLA = [100_000, 350_000, 500_000, 800_000, 1_000_000, 1_500_000, 2_500_000];

const FILAS_HONORARIOS_BRUTO = MONTOS_HONORARIOS_TABLA.map((bruto) => {
  const r26 = calculateBoletaHonorarios({ montoBruto: bruto, anio: 2026 });
  const r27 = calculateBoletaHonorarios({ montoBruto: bruto, anio: 2027 });
  const r28 = calculateBoletaHonorarios({ montoBruto: bruto, anio: 2028 });
  const diff = r27.montoLiquido - r26.montoLiquido;
  return `<tr><td>${formatCLP(bruto)}</td><td>${formatCLP(r26.montoLiquido)}</td><td>${formatCLP(r27.retencion)}</td><td><strong>${formatCLP(r27.montoLiquido)}</strong></td><td>${formatCLP(diff)}</td><td>${formatCLP(r28.montoLiquido)}</td></tr>`;
}).join('');

const LIQUIDOS_OBJETIVO = [250_000, 500_000, 750_000, 1_000_000, 1_400_000, 2_000_000];

const FILAS_HONORARIOS_INVERSO = LIQUIDOS_OBJETIVO.map((liq) => {
  const r26 = calculateBoletaHonorarios({
    montoBruto: liq,
    modo: 'liquido-a-bruto',
    anio: 2026,
  });
  const r27 = calculateBoletaHonorarios({
    montoBruto: liq,
    modo: 'liquido-a-bruto',
    anio: 2027,
  });
  const alzaBruto = r27.montoBruto - r26.montoBruto;
  return `<tr><td>${formatCLP(liq)}</td><td>${formatCLP(r26.montoBruto)}</td><td><strong>${formatCLP(r27.montoBruto)}</strong></td><td>${formatCLP(r27.retencion)}</td><td>+${formatCLP(alzaBruto)}</td></tr>`;
}).join('');

const EJ_HON_100 = calculateBoletaHonorarios({ montoBruto: 100_000, anio: 2027 });
const EJ_HON_1M = calculateBoletaHonorarios({ montoBruto: 1_000_000, anio: 2027 });
const EJ_HON_LIQ_1M = calculateBoletaHonorarios({
  montoBruto: 1_000_000,
  modo: 'liquido-a-bruto',
  anio: 2027,
});
const DIST_2027 = RETENCION_HONORARIOS_DISTRIBUCION[2027];

// Escenarios referenciales Bono Marzo 2027 sobre base verificada 2026 ($66.834)
const ESCENARIOS_IPC_MARZO = [0, 3, 4, 5].map((ipc) => {
  const uno = simularBonoMarzo2027({
    tipoCausante: 'asignacion_familiar_empleador',
    cantidadCargas: 1,
    variacionIpcReferencialPct: ipc,
  });
  const dos = simularBonoMarzo2027({
    tipoCausante: 'asignacion_familiar_empleador',
    cantidadCargas: 2,
    variacionIpcReferencialPct: ipc,
  });
  const tres = simularBonoMarzo2027({
    tipoCausante: 'asignacion_familiar_empleador',
    cantidadCargas: 3,
    variacionIpcReferencialPct: ipc,
  });
  const etiqueta = ipc === 0 ? 'Base oficial 2026 (0% ref.)' : `Escenario referencial +${ipc}% IPC`;
  return `<tr><td>${etiqueta}</td><td>${formatCLP(uno.montoUnitarioEstimado2027CLP)}</td><td>${formatCLP(dos.totalEstimado2027CLP)}</td><td>${formatCLP(tres.totalEstimado2027CLP)}</td></tr>`;
}).join('');

// Comparativa 5ª vs 6ª convocatoria Subsidio Eléctrico
const FILAS_COMPARATIVA_ELECTRICO = SUBSIDIO_ELECTRICO_6A_2027.tramos
  .map((tramo6, idx) => {
    const tramo5 = SUBSIDIO_ELECTRICO.tramos[idx];
    const diff = tramo6.montoSemestralCLP - tramo5.montoCLP;
    return `<tr><td>${tramo6.etiqueta}</td><td>${formatCLP(tramo5.montoCLP)}</td><td><strong>${formatCLP(tramo6.montoSemestralCLP)}</strong></td><td>+${formatCLP(diff)}</td><td>${formatCLP(tramo6.cuotaMensualReferencialCLP)}</td></tr>`;
  })
  .join('');

// Ejemplos de sueldo líquido para el artículo de tope imponible y cargas 2027
const TOPE_AFP_CLP = Math.round(TOPE_IMPOSITIVO.afp_salud * UF.valor);
const TOPE_AFC_CLP = Math.round(TOPE_IMPOSITIVO.seguro_cesantia * UF.valor);
const EJ_LIQ_MINIMO = calculateSueldoLiquido({
  sueldoBruto: INGRESO_MINIMO.mensual,
  afp: 'habitat',
  saludTipo: 'fonasa',
  contratoIndefinido: true,
});
const EJ_LIQ_MEDIO = calculateSueldoLiquido({
  sueldoBruto: 920_000,
  afp: 'modelo',
  saludTipo: 'fonasa',
  contratoIndefinido: true,
});
const EJ_LIQ_ALTO = calculateSueldoLiquido({
  sueldoBruto: 4_200_000,
  afp: 'uno',
  saludTipo: 'fonasa',
  contratoIndefinido: true,
});

const PGU_EJ_68_ANTES = simularPgu2027({
  edad: 68,
  pensionBaseAutofinanciadaCLP: 280_000,
  enDiezPorCientoMasRico: false,
  cumpleResidenciaChile: true,
  etapa: 'antes_sep_2027',
});
const PGU_EJ_68_SEP = simularPgu2027({
  edad: 68,
  pensionBaseAutofinanciadaCLP: 280_000,
  enDiezPorCientoMasRico: false,
  cumpleResidenciaChile: true,
  etapa: 'desde_sep_2027',
});

export const ARTICULOS_CAMINO2_OLA1: Article[] = [
  // ============================================
  // 1. Boleta de Honorarios 2027 — Retención 16%
  // ============================================
  {
    slug: 'boleta-honorarios-retencion-16-2027',
    title: 'Boleta de honorarios 2027: nueva retención del 16%, fórmulas y tabla de montos',
    seoTitle: 'Boleta de honorarios 2027: retención 16%',
    description:
      'Desde el 1 de enero de 2027 la retención de boletas de honorarios sube de 15,25% a 16,0% según la Ley 21.133. Revisa fórmulas, tabla 2026 vs 2027 y cómo ajustar tus tarifas.',
    date: '2026-12-08',
    updatedAt: '2026-12-08',
    category: 'impuestos',
    readingTime: 10,
    embedCalculatorId: 'boleta-honorarios',
    keywords: [
      'boleta de honorarios 2027',
      'retención 16 por ciento 2027',
      'calcular boleta honorarios 2027',
      'ley 21133 retencion 2027',
      'factor 0.84 boleta honorarios',
    ],
    relatedCalculators: ['calculadora-boleta-honorarios', 'calculadora-ppm', 'calculadora-iva'],
    disclaimerOrganismo:
      'el Servicio de Impuestos Internos (SII) y la Subsecretaría de Previsión Social',
    sources: [
      {
        label: 'SII · Aumento gradual de la retención de boletas de honorarios (Ley 21.133)',
        url: 'https://www.sii.cl/destacados/boletas_honorarios/aumento_gradual.html',
      },
      {
        label: 'BCN Ley Chile · Ley N° 21.133 sobre cotizaciones de trabajadores independientes',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1128420',
      },
      {
        label: 'Subsecretaría de Previsión Social · Cotización obligatoria independientes',
        url: 'https://previsionsocial.gob.cl/ley-honorarios/preguntas-frecuentes/',
      },
      {
        label: 'ChileAtiende · Boleta de honorarios electrónica',
        url: 'https://www.chileatiende.gob.cl/fichas/3088',
      },
    ],
    faq: [
      {
        question: '¿Desde qué fecha exacta aplica el 16,0% de retención en boletas de honorarios?',
        answer:
          'Entra en vigencia el 1 de enero de 2027 a las 00:00 horas. Toda boleta emitida con fecha de emisión de 2027 lleva automáticamente el 16,0% en el portal del SII, sin importar en qué mes se prestó el servicio.',
      },
      {
        question: '¿Cuál es el factor divisor para pasar de líquido a bruto en 2027?',
        answer:
          'Debes dividir el líquido pactado por 0,84 (que equivale a 1 menos 0,16). Si deseas recibir $1.000.000 líquidos en tu cuenta, la boleta debe emitirse por $1.190.476 brutos, con una retención de $190.476.',
      },
      {
        question: '¿Qué pasa si presté servicios en diciembre de 2026 pero emito la boleta en enero de 2027?',
        answer:
          'La tasa legal depende del año calendario de la fecha de emisión de la boleta. Si la emites el 2 de enero de 2027, el SII aplicará 16,0%. Si acuerdas emitirla antes del 31 de diciembre de 2026, mantiene 15,25% y tributa en la Operación Renta AT2027.',
      },
      {
        question: '¿El 16,0% en 2027 es el último aumento de la Ley 21.133?',
        answer:
          'No. Queda un último tramo legal: el 1 de enero de 2028 la tasa subirá un punto porcentual completo para fijarse de manera definitiva en 17,0%.',
      },
      {
        question: '¿Quién declara y paga el 16,0% cuando emito boleta a una persona natural?',
        answer:
          'Cuando tu cliente es una persona natural que no es agente retenedor, debes emitir la boleta sin retención del receptor y declarar tú mismo el Pago Provisional Mensual (PPM) del 16,0% en el Formulario 29 hasta el día 12 o 20 del mes siguiente.',
      },
    ],
    content: `
<p class="article-lead">A contar del <strong>1 de enero de 2027</strong>, toda boleta de honorarios electrónica emitida en Chile pasa a tener una tasa de retención legal del <strong>16,0%</strong>, subiendo 0,75 puntos porcentuales respecto del 15,25% aplicado durante 2026. Por cada ${formatCLP(100_000)} brutos facturados, la retención sube a ${formatCLP(EJ_HON_100.retencion)} y el monto líquido depositado queda en ${formatCLP(EJ_HON_100.montoLiquido)}.</p>

<p>Este incremento corresponde al penúltimo peldaño del calendario gradual aprobado en la ${ext('https://www.bcn.cl/leychile/navegar?idNorma=1128420', 'Ley N° 21.133')}, diseñado para financiar la cobertura previsional obligatoria de quienes trabajan de forma independiente mediante la retención acumulada durante el año comercial. A diferencia de reajustes ligados al IPC o decretos administrativos, el salto al 16,0% ya está fijado por norma legal y el sistema del ${ext('https://www.sii.cl/destacados/boletas_honorarios/aumento_gradual.html', 'Servicio de Impuestos Internos (SII)')} lo aplica de forma automática desde el primer minuto del año.</p>

<h2>Calendario legal completo de retención de honorarios (2023–2028)</h2>

<p>Comprender la trayectoria completa ayuda a negociar contratos anuales, cotizaciones de proyectos largos y tarifas por hora con clientes chilenos y extranjeros. Entre 2020 y 2027 el porcentaje creció exactamente 0,75 puntos porcentuales cada enero; el salto final en 2028 será de un punto completo hasta estabilizarse en el régimen permanente de 17,0%.</p>

<table>
  <thead>
    <tr>
      <th>Año comercial de emisión</th>
      <th>Tasa de retención legal</th>
      <th>Factor bruto a líquido</th>
      <th>Divisor líquido a bruto</th>
      <th>Estado normativo</th>
    </tr>
  </thead>
  <tbody>
    <tr><td>2023</td><td>${RETENCION_HONORARIOS_CALENDARIO[2023].toLocaleString('es-CL', { minimumFractionDigits: 2 })}%</td><td>0,8700</td><td>0,8700</td><td>Histórico</td></tr>
    <tr><td>2024</td><td>13,75%</td><td>0,8625</td><td>0,8625</td><td>Histórico</td></tr>
    <tr><td>2025</td><td>14,50%</td><td>0,8550</td><td>0,8550</td><td>Histórico</td></tr>
    <tr><td>2026</td><td>15,25%</td><td>0,8475</td><td>0,8475</td><td>Vigente hasta 31-12-2026</td></tr>
    <tr><td><strong>2027</strong></td><td><strong>16,00%</strong></td><td><strong>0,8400</strong></td><td><strong>0,8400</strong></td><td><strong>Rige desde 01-01-2027</strong></td></tr>
    <tr><td>2028 en adelante</td><td>17,00%</td><td>0,8300</td><td>0,8300</td><td>Régimen definitivo Ley 21.133</td></tr>
  </tbody>
</table>

<h2>Fórmulas exactas para calcular tu boleta en 2027</h2>

<p>En la práctica profesional existen dos acuerdos contractuales completamente distintos: pactar un honorario bruto (donde el costo del cliente queda fijo y tu bolsillo absorbe el alza de retención) o pactar un honorario líquido (donde tu ingreso neto queda protegido y debes ajustar al alza el monto bruto de la boleta).</p>

<div class="numeric-example">
  <h3>1. De monto bruto a monto líquido (tarifa bruta pactada)</h3>
  <p><strong>Retención 2027</strong> = Monto Bruto × 0,16<br />
  <strong>Líquido a recibir</strong> = Monto Bruto × 0,84</p>
  <p>Ejemplo con una boleta de ${formatCLP(1_000_000)} brutos: la retención alcanza ${formatCLP(EJ_HON_1M.retencion)} y recibes ${formatCLP(EJ_HON_1M.montoLiquido)} líquidos. Frente a 2026 (cuando recibías ${formatCLP(EJ_HON_1M.comparativa2026vs2027.liquido2026)}), la diferencia de liquidez mensual es de ${formatCLP(Math.abs(EJ_HON_1M.comparativa2026vs2027.diferenciaLiquido))} menos por cada millón facturado.</p>
</div>

<div class="numeric-example">
  <h3>2. De monto líquido a monto bruto (tarifa líquida pactada)</h3>
  <p><strong>Monto Bruto a emitir</strong> = Líquido deseado ÷ 0,84<br />
  <strong>Retención resultante</strong> = Monto Bruto − Líquido deseado</p>
  <p>Ejemplo para recibir exactamente ${formatCLP(1_000_000)} en tu cuenta corriente durante 2027: divides 1.000.000 por 0,84 y obtienes <strong>${formatCLP(EJ_HON_LIQ_1M.montoBruto)}</strong> brutos. La retención del 16,0% equivale a ${formatCLP(EJ_HON_LIQ_1M.retencion)}, dejando el líquido pactado intacto. Para el pagador, esto significa un ajuste de ${formatCLP(EJ_HON_LIQ_1M.comparativa2026vs2027.diferenciaBruto)} adicionales por sobre el bruto que se emitía en 2026 (${formatCLP(EJ_HON_LIQ_1M.comparativa2026vs2027.bruto2026)}).</p>
</div>

<h2>Tabla comparativa 2026 vs 2027 vs 2028 según monto bruto</h2>

<p>La siguiente tabla muestra el impacto exacto en pesos chilenos para los tramos de facturación más habituales entre profesionales independientes, docentes, prestadores de salud, técnicos y consultores que emiten a empresas u organismos públicos.</p>

<table>
  <thead>
    <tr>
      <th>Bruto boleta</th>
      <th>Líquido 2026 (15,25%)</th>
      <th>Retención 2027 (16,0%)</th>
      <th>Líquido 2027 (84,0%)</th>
      <th>Variación líquido 26→27</th>
      <th>Líquido 2028 (17,0%)</th>
    </tr>
  </thead>
  <tbody>
    ${FILAS_HONORARIOS_BRUTO}
  </tbody>
</table>

<h2>Tabla inversa: cuánto bruto emitir en 2027 para proteger tu líquido</h2>

<p>Si trabajas bajo acuerdo de honorario líquido mensual —muy frecuente en agencias, consultoras, colegios, centros médicos y prestación de servicios TI—, actualiza tus planillas de cobro antes de emitir la primera boleta de enero de 2027 para evitar diferencias con tesorería.</p>

<table>
  <thead>
    <tr>
      <th>Líquido deseado</th>
      <th>Bruto requerido 2026</th>
      <th>Bruto requerido 2027 (÷ 0,84)</th>
      <th>Retención SII 2027</th>
      <th>Alza del bruto vs 2026</th>
    </tr>
  </thead>
  <tbody>
    ${FILAS_HONORARIOS_INVERSO}
  </tbody>
</table>

<h2>A qué se destina tu retención del 16,0% en la Operación Renta</h2>

<p>Un error extendido consiste en pensar que el 16,0% retenido es un impuesto perdido. En realidad, la retención actúa como una bolsa de ahorro forzoso que el SII y la Tesorería General de la República aplican en la Operación Renta del año siguiente (abril de 2028 para las boletas emitidas durante 2027) siguiendo el orden de prelación legal definido por la ${ext('https://previsionsocial.gob.cl/ley-honorarios/preguntas-frecuentes/', 'Subsecretaría de Previsión Social')}.</p>

<p>Según la distribución referencial de la retención del 16,0% para el año comercial 2027, los componentes proyectados sobre el bruto de la boleta se reparten en cinco destinos:</p>

<ul>
  <li><strong>Impuesto a la Renta / PPM (${fmtPct(DIST_2027.impuesto_renta)}%):</strong> cubre el Impuesto Global Complementario si tus rentas anuales superan el tramo exento (13,5 UTA); si quedas exento, este remanente financia cotizaciones o genera devolución.</li>
  <li><strong>Cotización de Salud (${fmtPct(DIST_2027.salud)}%):</strong> aporta al pago del 7% obligatorio de Fonasa o plan Isapre sobre la renta imponible (80% de tus honorarios brutos anuales, con tope imponible anual).</li>
  <li><strong>Seguro de Invalidez y Sobrevivencia — SIS (${fmtPct(DIST_2027.sis)}%):</strong> financia pensiones de invalidez y sobrevivencia ante contingencias graves durante el periodo de cobertura.</li>
  <li><strong>Seguro de Accidentes del Trabajo y Ley SANNA (${fmtPct(DIST_2027.accidentes_trabajo)}%):</strong> entrega protección laboral en accidentes de trayecto, enfermedades profesionales y acompañamiento de hijos con condición grave de salud.</li>
  <li><strong>Cuenta de capitalización individual AFP (${fmtPct(DIST_2027.afp)}%):</strong> fracción creciente que entra al fondo de pensiones una vez saldados los seguros obligatorios y salud.</li>
</ul>

<aside class="callout callout--legal">
  <strong>Regla de cobertura previsional en Operación Renta:</strong> si tus honorarios brutos anuales del año comercial 2027 igualan o superan 5 ingresos mínimos mensuales (y no estás eximido por edad o por haber cotizado por el tope imponible como dependiente), en abril de 2028 debes cotizar por el 80% de tus ingresos brutos. En el calendario gradual de la Ley 21.133, la alternativa de cobertura parcial para salud y pensiones —80% de la base imponible en AT2026 (rentas 2025) y último peldaño del 90% en AT2027 (rentas 2026)— termina definitivamente en la Operación Renta AT2028 (rentas 2027), donde rige la cobertura total permanente del 100%.
</aside>

<h2>Casos borde que generan errores en diciembre 2026 y enero 2027</h2>

<p>Cada cambio de año tributario provoca rechazos de tesorería, boletas anuladas y descuadres contables que se pueden prevenir revisando cinco situaciones concretas:</p>

<h3>1. Servicios prestados en diciembre de 2026 con boleta emitida en enero de 2027</h3>
<p>En la normativa tributaria chilena, la retención aplicable se define exclusivamente por la <strong>fecha de emisión</strong> registrada en la boleta electrónica, no por los días trabajados ni por la fecha de transferencia bancaria. Si terminas un proyecto el 29 de diciembre de 2026 pero la empresa te pide emitir el documento el 4 de enero de 2027 para imputarlo al presupuesto del nuevo año, la tasa obligatoria será 16,0% y esa renta pasará a declararse recién en la Operación Renta 2028. Si necesitas mantener la tasa del 15,25% y computar ese ingreso dentro del ejercicio 2026, debes emitirla a más tardar el 31 de diciembre de 2026 antes de la medianoche.</p>

<h3>2. Boleta emitida en diciembre de 2026 pero pagada en enero de 2027</h3>
<p>Si emitiste la boleta el 30 de diciembre de 2026 con 15,25% y la empresa paga el 5 de enero de 2027, el documento sigue siendo válido con 15,25%. No corresponde anular ni reemitir con 16,0% salvo que el cliente rechace contablemente el cierre anual; en tal caso, exige renegociar el bruto si tu acuerdo era por monto líquido.</p>

<h3>3. Prestación de servicios a personas naturales o clientes en el extranjero</h3>
<p>Las personas naturales sin giro de primera categoría y los clientes domiciliados fuera de Chile no actúan como agentes retenedores ante el SII. Al emitir la boleta en el portal de ${ext('https://www.chileatiende.gob.cl/fichas/3088', 'ChileAtiende / SII')}, debes marcar la opción «El receptor no retiene el impuesto; el contribuyente efectúa el pago provisional mensual». Luego, entre el día 1 y el 20 del mes siguiente (si declaras sin pago o con pago electrónico), presentas el Formulario 29 declarando el 16,0% de PPM voluntario/obligatorio sobre tus ingresos brutos del mes. Puedes estimar tu flujo mensual en nuestra <a href="/calculadoras/calculadora-ppm">calculadora de PPM</a>.</p>

<h3>4. Contratos pactados en UF que cruzan el cambio de año</h3>
<p>Quienes facturan honorarios mensuales en UF —como arquitectos, abogados, corredores o consultores— enfrentan dos variaciones simultáneas en enero de 2027: la variación diaria de la UF y el salto de la tasa desde 15,25% a 16,0%. Si tu contrato dice «30 UF líquidas», en 2027 debes convertir las 30 UF a pesos con la UF del día acordado y dividir el resultado por 0,84 antes de cargar la boleta en el SII.</p>

<h3>5. Trabajadores mixtos (contrato dependiente más boletas de honorarios)</h3>
<p>Si tienes contrato laboral indefinido o a plazo fijo y además emites boletas ocasionales, tu empleador ya cotiza AFP y salud sobre tu sueldo imponible. En la Operación Renta siguiente, el SII suma ambos ingresos y solo te exige cotizaciones de honorarios hasta completar el tope imponible anual (90 UF mensuales en 2026, reajustable en 2027). Si tu sueldo dependiente ya cubre el tope imponible mensual todos los meses, tu retención del 16,0% no se consume en AFP ni salud adicional y va íntegramente a cubrir Global Complementario o a devolución en efectivo.</p>

<h2>Cómo renegociar tus tarifas antes del 1 de enero de 2027</h2>

<p>Para absorber el paso de 15,25% a 16,0% sin deteriorar tu flujo de caja mensual, el ajuste mínimo necesario en el valor bruto de tus honorarios es de <strong>0,8929%</strong> (resultado de dividir 0,8475 entre 0,8400). Aunque parece una fracción pequeña por factura, en un profesional que factura ${formatCLP(1_500_000)} brutos mensuales durante doce meses la menor liquidez acumulada supera ${formatCLP(135_000)} al año si mantiene el bruto congelado.</p>

<ol class="steps">
  <li><strong>Revisa la redacción de tu contrato o correo de acuerdo:</strong> identifica si el honorario fue expresado en términos brutos o líquidos.</li>
  <li><strong>Envía aviso escrito en diciembre de 2026:</strong> informa a tu cliente o área de pagos el cambio legal del SII adjuntando la tabla de equivalencia bruto/líquido con divisor 0,84.</li>
  <li><strong>Actualiza plantillas de cotización y presupuestos:</strong> si cobras precios con IVA a través de una sociedad por acciones o EIRL, compara si te conviene seguir en segunda categoría o migrar a factura usando nuestra <a href="/calculadoras/calculadora-iva">calculadora de IVA</a>.</li>
  <li><strong>Simula tu escenario anual antes de cerrar enero:</strong> usa la calculadora embebida arriba o entra directo a la <a href="/calculadoras/calculadora-boleta-honorarios">calculadora de boleta de honorarios 2027</a> para comprobar tu retención mensual y anual.</li>
</ol>

<p>Si además de emitir honorarios evalúas cómo incide tu renta en ayudas familiares o estatales del próximo año, revisa la <a href="/guias/bonos-y-subsidios-chile-2027">guía completa de bonos y subsidios en Chile 2027</a> y el calendario mensual en <a href="/mes/enero-2027">enero 2027</a>.</p>
`,
  },

  // ============================================
  // 2. Calendario Bonos y Beneficios IPS 2027
  // ============================================
  {
    slug: 'bonos-beneficios-2027-calendario-ips',
    title: 'Bonos y beneficios del IPS 2027: calendario mes a mes, requisitos y cobro',
    seoTitle: 'Bonos y beneficios IPS 2027: calendario',
    description:
      'Calendario 2027 de bonos del IPS y ChileAtiende: Subsidio Eléctrico 6ª convocatoria, Bono Marzo, PGU 65+ en septiembre, SUE, SUF y qué montos esperan decreto IPC.',
    date: '2026-12-08',
    updatedAt: '2026-12-25',
    category: 'beneficios',
    readingTime: 12,
    keywords: [
      'bonos 2027 chile',
      'calendario bonos ips 2027',
      'beneficios del estado 2027',
      'fechas de pago ips 2027',
      'bonos chileatiende 2027',
    ],
    relatedCalculators: [
      'calculadora-bono-mujer-trabajadora',
      'calculadora-sueldo-liquido',
      'calculadora-subsidio-unificado-empleo',
    ],
    relatedGuia: 'bonos-y-subsidios-chile-2027',
    disclaimerOrganismo:
      'el Instituto de Previsión Social (IPS), ChileAtiende y el Ministerio de Desarrollo Social y Familia',
    sources: [
      {
        label: 'ChileAtiende · Beneficios del Estado y Red de Protección Social',
        url: 'https://www.chileatiende.gob.cl/',
      },
      {
        label: 'ChileAtiende · Pagos por cobrar del Instituto de Previsión Social (IPS)',
        url: 'https://www.chileatiende.gob.cl/fichas/114831-pagos-por-cobrar-del-instituto-de-prevision-social-ips',
      },
      {
        label: 'BCN Ley Chile · Ley N° 21.735 Reforma Previsional (PGU y BAC)',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1212060',
      },
      {
        label: 'BCN Ley Chile · Ley N° 21.808 Subsidio Unificado de Empleo',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1222281',
      },
      {
        label: 'Portal Aporte Familiar Permanente · IPS',
        url: 'https://www.aportefamiliar.cl/',
      },
      {
        label: 'Portal Subsidio Eléctrico · Ministerio de Energía',
        url: 'https://www.subsidioelectrico.cl/',
      },
      {
        label: 'ChileAtiende · Fecha de pago de una pensión u otros beneficios (trámite 5212)',
        url: 'https://www.chileatiende.gob.cl/fichas/5212-fecha-de-pago-de-una-pension-u-otros-beneficios',
      },
      {
        label: 'Superintendencia de Pensiones · Compendio, pago de la PGU',
        url: 'https://www.spensiones.cl/portal/institucional/594/w3-article-15954.html',
      },
      {
        label: 'BCN Ley Chile · Ley N° 21.830 Ingreso mínimo y asignación familiar',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1225354',
      },
      {
        label: 'BCN Ley Chile · Decreto 159 de Hacienda, fechas de pago del sector público',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1014615',
      },
    ],
    faq: [
      {
        question: '¿Cuándo pagan la PGU en enero de 2027?',
        answer:
          'No hay un día único. Si recibes una pensión de AFP o de una compañía de seguros, la PGU llega el mismo día que esa pensión. En los demás casos el IPS asigna una fecha a cada persona, que puedes ver con tu RUN en el trámite 5212 de ChileAtiende o llamando al 101.',
      },
      {
        question: '¿Qué bonos 2027 se pagan de forma automática sin necesidad de postular?',
        answer:
          'Se pagan automáticamente el Aporte Familiar Permanente (Ex Bono Marzo), los aguinaldos IPS de Fiestas Patrias y Navidad para pensionados, el Bono de $30.000 por hijo (Ley 21.840 para nacimientos hasta el 15-03-2027) y el aumento gradual de la PGU en septiembre de 2027 si ya la recibes.',
      },
      {
        question: '¿Por qué todavía no se publican las cifras finales 2027 de PGU y Bono Marzo?',
        answer:
          'Ambas prestaciones se reajustan por ley el 1 de febrero de cada año aplicando la variación del IPC acumulado del año anterior que informa el INE durante enero. Hasta que SUSESO, la Superintendencia de Pensiones y el IPS emitan sus resoluciones, solo son oficiales las bases vigentes de 2026.',
      },
      {
        question: '¿Siguen existiendo el Bono al Trabajo de la Mujer y el Subsidio al Empleo Joven en 2027?',
        answer:
          'La Ley 21.808 instauró el Subsidio Unificado de Empleo (SUE) desde octubre de 2026 y cerró nuevas postulaciones al BTM y SEJ. Sin embargo, quienes ya tenían el beneficio concedido con anterioridad mantienen sus liquidaciones y el pago anual de agosto 2027 en SENCE.',
      },
      {
        question: '¿Cuánto tiempo duran vigentes los pagos presenciales del IPS antes de caducar?',
        answer:
          'Por regla general, beneficios anuales como el Aporte Familiar Permanente y el Bono de $30.000 por hijo otorgan 9 meses corridos desde la emisión del documento de pago. Superado ese plazo sin retiro ni solicitud de revalidación, se pierde el derecho a cobro.',
      },
      {
        question: '¿Dónde puedo revisar en un solo lugar qué bonos 2027 coinciden con mi hogar?',
        answer:
          'Puedes cruzar tu tramo RSH, edad, cargas e ingreso en nuestro simulador de Bonos 2027 (/bonos-2027) y validar siempre tu situación real con ClaveÚnica en chileatiende.gob.cl o ventanillaunicasocial.gob.cl.',
      },
    ],
    content: `
<p class="article-lead">Organizar el presupuesto familiar para 2027 en Chile exige distinguir tres tipos de hitos: los beneficios que ya tienen <strong>plazos abiertos en diciembre de 2026</strong> (como la 6ª convocatoria del Subsidio Eléctrico), las transferencias automáticas que se <strong>reajustan por IPC el 1 de febrero de 2027</strong> (Bono Marzo y PGU) y el gran cambio previsional de <strong>septiembre de 2027</strong> que extiende el monto máximo de la PGU a todas las personas de 65 años o más.</p>

<p>En muchos portales circulan montos proyectados para 2027 presentados como si fueran definitivos. Aquí separamos con rigor qué cifras ya cuentan con decreto o ley vigente y qué montos dependen todavía de la inflación de cierre de 2026 que publicará el INE en enero. Para cruzar tu caso particular de inmediato, puedes abrir el <a href="/bonos-2027">simulador interactivo de Bonos 2027</a>.</p>

<h2 id="enero-2027">Qué se paga en enero de 2027 y cómo ver tu fecha con el RUT</h2>

<p>En enero llegan los pagos de todos los meses y <strong>todavía con los montos de 2026</strong>, porque la PGU se reajusta el 1 de febrero. El IPS no publica un día general: asigna una fecha a cada persona, que se consulta con el RUT. Las AFP, las aseguradoras y los ministerios sí tienen día fijo: míralo en <a href="/blog/fecha-pago-pgu-enero-2027-afp-suf-sector-publico">fechas de pago de enero de 2027</a>.</p>

<div class="table-scroll"><table>
  <caption>Pagos de enero de 2027: monto y cómo saber el día</caption>
  <thead>
    <tr><th scope="col">Pago</th><th scope="col">Monto en enero</th><th scope="col">Cuándo llega</th></tr>
  </thead>
  <tbody>
    <tr>
      <td>${ext('https://www.chileatiende.gob.cl/fichas/102077-pension-garantizada-universal-pgu', 'PGU')}</td>
      <td>Hasta ${formatCLP(PGU_2027_REF.montoBaseFeb2026CLP)}, o hasta ${formatCLP(PGU_2027_REF.montoMaximoFeb2026CLP)} desde los ${PGU_2027_REF.edadUmbralAntesSep2027} años</td>
      <td>Si recibes una pensión de AFP o de aseguradora, ${ext('https://www.spensiones.cl/portal/institucional/594/w3-article-15954.html', 'el mismo día que esa pensión')}. Si no, en la fecha que te asigna el IPS.</td>
    </tr>
    <tr>
      <td>${ext('https://www.chileatiende.gob.cl/fichas/33112-subsidio-familiar-suf', 'SUF')}</td>
      <td>${formatCLP(SUBSIDIO_FAMILIAR.montoPorCausanteCLP)} por carga, o ${formatCLP(SUBSIDIO_FAMILIAR.montoDiscapacidadCLP)} si tiene discapacidad</td>
      <td>En la fecha que te asigna el IPS.</td>
    </tr>
    <tr>
      <td>Asignación familiar</td>
      <td>${formatCLP(ASIGNACION_FAMILIAR_2026.tramoA.montoPorCargaCLP)}, ${formatCLP(ASIGNACION_FAMILIAR_2026.tramoB.montoPorCargaCLP)} o ${formatCLP(ASIGNACION_FAMILIAR_2026.tramoC.montoPorCargaCLP)} por carga, según tu tramo</td>
      <td>Junto con el sueldo o la pensión.</td>
    </tr>
    <tr>
      <td>Subsidio eléctrico (${SUBSIDIO_ELECTRICO.convocatoria}ª convocatoria)</td>
      <td>Descuento de ${SUBSIDIO_ELECTRICO.tramos.map((t) => formatCLP(t.cuotaCLP)).join(' / ')} para 1, 2 a 3, o 4 y más integrantes</td>
      <td>5ª de ${SUBSIDIO_ELECTRICO.cuotas} cuotas, dentro de la boleta de la luz.</td>
    </tr>
    <tr>
      <td>Sueldo del sector público</td>
      <td>Tu remuneración habitual</td>
      <td>Entre el 18 y el 24, según el ministerio (${ext('https://www.bcn.cl/leychile/navegar?idNorma=1014615', 'Decreto 159')}). El 23 y el 24 caen en fin de semana: confirma el día con tu servicio.</td>
    </tr>
    <tr>
      <td>Bono de vacaciones del sector público</td>
      <td>${formatCLP(REAJUSTE.vacaciones[0])} o ${formatCLP(REAJUSTE.vacaciones[1])}, según tu sueldo líquido de noviembre</td>
      <td>A más tardar en enero.</td>
    </tr>
  </tbody>
</table></div>

<p>El reajuste del sector público ya es ley: es la ${ext('https://www.diariooficial.interior.gob.cl/publicaciones/2026/12/24/44632-B/01/2924757.pdf', 'Ley 21.866')}, publicada el 24 de diciembre. Puedes revisar los montos en el <a href="/reajuste-sector-publico-2027">simulador del reajuste 2027</a>.</p>

<h3>Cómo ver tu fecha de pago</h3>

<ol class="steps">
  <li><strong>Entra con tu RUN</strong> a la ${ext('https://www.chileatiende.gob.cl/fichas/5212-fecha-de-pago-de-una-pension-u-otros-beneficios', 'consulta de fecha de pago de ChileAtiende')} (trámite 5212). Muestra cuándo y cómo será tu próximo pago.</li>
  <li><strong>Para más información</strong>, pulsa «Más detalle» e ingresa tu ClaveÚnica.</li>
  <li><strong>Sin internet</strong>, llama al 101 (lunes a jueves de 8:00 a 20:00; viernes de 8:00 a 18:00) o ve a una sucursal con tu cédula.</li>
</ol>

<p>La consulta también sirve para la pensión básica solidaria de invalidez, el aporte previsional solidario de invalidez y el subsidio de discapacidad para menores de 18 años. Si todavía te muestra el pago de diciembre, repítela a comienzos de enero.</p>

<h3>Qué no se paga en enero</h3>

<ul>
  <li><strong>Bono Marzo:</strong> en 2026 los pagos empezaron el 16 de febrero. Las fechas de 2027 aún no se publican.</li>
  <li><strong>Reajuste de la PGU:</strong> se aplica desde febrero.</li>
  <li><strong>Subsidio eléctrico de la 6ª convocatoria:</strong> el descuento comienza con la facturación de marzo.</li>
</ul>

<p>Lo que sí cambia el 1 de enero es el <a href="/blog/sueldo-minimo-2027-reajuste-simular-liquido">sueldo mínimo</a> y, con él, los tramos de ingreso de la asignación familiar. El monto por carga no sube. El decreto con las cifras debe dictarse a más tardar el 15 de enero, según la ${ext('https://www.bcn.cl/leychile/navegar?idNorma=1225354', 'Ley 21.830')}.</p>

<h2 id="pensiones-2027">Fechas de pago de pensiones 2027 por AFP y aseguradora</h2>

<p>Si recibes pensión de una AFP o de una aseguradora, la PGU llega ese mismo día. Estas son las fechas que cada entidad publicó en su página, revisadas el ${FECHA_REVISION_CALENDARIOS}. El guion significa que aún no conocemos esa fecha.</p>

${tablaAnualPensiones2027(CALENDARIOS_AFP_2027, 'Día de pago de pensiones 2027 en las AFP')}

<p>AFP Habitat y AFP Uno todavía no publicaban su calendario 2027. La página de AFP Modelo aún dice «2026», aunque los días de la semana son los de 2027: confírmalo con la AFP.</p>

${tablaAnualPensiones2027([...CALENDARIOS_ASEGURADORAS_2027, CALENDARIO_CAPREDENA_2027], 'Día de pago de pensiones 2027 en aseguradoras y Capredena')}

<p>Santander paga en una de sus dos fechas, según la póliza. En septiembre, las entidades que ya publicaron su fecha pagan el 14, 15 o 16, antes de Fiestas Patrias.</p>

<h2>Calendario consolidado de beneficios del IPS y del Estado (dic 2026 – dic 2027)</h2>

<p>La cronología siguiente reúne las ventanas confirmadas por ley y la periodicidad histórica oficial del ${ext('https://www.chileatiende.gob.cl/', 'Instituto de Previsión Social y ChileAtiende')}, incluyendo las reformas en marcha durante 2027.</p>

<table>
  <thead>
    <tr>
      <th>Mes / Ventana</th>
      <th>Beneficio o hito legal</th>
      <th>Trámite requerido</th>
      <th>Cifra oficial verificada o regla de cálculo</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>7 al 23 dic 2026</td>
      <td>${ext('https://www.subsidioelectrico.cl/', 'Subsidio Eléctrico (6ª Convocatoria)')}</td>
      <td>Postulación con ClaveÚnica</td>
      <td>$18.216 (1 int.), $23.676 (2–3 int.) o $32.790 (4+ int.) semestrales.</td>
    </tr>
    <tr>
      <td>31 dic 2026</td>
      <td>Corte de causantes Aporte Familiar Permanente</td>
      <td>Acreditación previa</td>
      <td>Define cargas vigentes (SUF, Asignación Familiar/Maternal o SSyOO) para pago 2027.</td>
    </tr>
    <tr>
      <td>1ª quincena ene 2027</td>
      <td><a href="/bonos-2027/bono-apoyo-ninez-2027">Bono de Apoyo a la Niñez</a></td>
      <td>Automático (sin postulación)</td>
      <td>$50.000 por hijo de hasta 16 años o $100.000 si hubo cesantía; fecha anunciada por el Gobierno (Ley 21.866).</td>
    </tr>
    <tr>
      <td>Hasta 15 ene 2027</td>
      <td>Decreto Ingreso Mínimo Mensual (Ley 21.830)</td>
      <td>Automático por ley</td>
      <td>Reajusta IMM base de ${formatCLP(INGRESO_MINIMO.mensual)} por IPC mayo–dic 2026; repercute en tramos de cargas.</td>
    </tr>
    <tr>
      <td>1 feb 2027</td>
      <td>Reajuste anual IPC de PGU y Bono Marzo</td>
      <td>Resolución SP / SUSESO</td>
      <td>Actualiza base 2026 de Bono Marzo (${formatCLP(BONO_MARZO_2027_BASE.montoBase2026CLP)}) y PGU (${formatCLP(PGU_2027_REF.montoBaseFeb2026CLP)} / ${formatCLP(PGU_2027_REF.montoMaximoFeb2026CLP)}).</td>
    </tr>
    <tr>
      <td>Quincena feb 2027</td>
      <td>${ext('https://www.aportefamiliar.cl/', 'Aporte Familiar Permanente — Nómina 1')}</td>
      <td>Automático (sin postulación)</td>
      <td>Beneficiarios IPS habituales de segunda quincena (SUF, Chile Solidario, SSyOO).</td>
    </tr>
    <tr>
      <td>Marzo 2027</td>
      <td>Nóminas 2 y 3 Bono Marzo + Descuento Luz + Bono $30.000</td>
      <td>Automático / Resultados</td>
      <td>1ª semana marzo (IPS/pensionados), 2ª semana (trabajadores AF); inicio descuento eléctrico; cierre nacimientos Ley 21.840 (15 mar).</td>
    </tr>
    <tr>
      <td>Mayo 2027</td>
      <td>Bono de Invierno y revisión anual de tramos AF</td>
      <td>Automático / Declaración</td>
      <td>Bono Invierno pensionados 65+ (monto anual sujeto a reajuste); actualización ingresos semestrales de Asignación Familiar.</td>
    </tr>
    <tr>
      <td>Agosto 2027</td>
      <td>Reliquidación anual BTM/SEJ vigentes + SUE</td>
      <td>Automático en SENCE</td>
      <td>Pago anual beneficiarias antiguas BTM/SEJ y liquidación anual independientes SUE (${ext('https://www.bcn.cl/leychile/navegar?idNorma=1222281', 'Ley 21.808')}).</td>
    </tr>
    <tr>
      <td>1 sep 2027</td>
      <td><strong>Hito PGU 65+ (${ext('https://www.bcn.cl/leychile/navegar?idNorma=1212060', 'Ley 21.735')})</strong> + Aguinaldo Fiestas Patrias IPS</td>
      <td>Automático si ya recibes PGU</td>
      <td>Última etapa gradual: el aumento máximo de la PGU llega a todas las personas beneficiarias de 65 años o más.</td>
    </tr>
    <tr>
      <td>1 oct 2027</td>
      <td>Reajuste anual Bono Bodas de Oro</td>
      <td>Solicitud dentro de 1 año</td>
      <td>Reajusta 100% IPC sobre base octubre 2026 ($482.295 totales / $241.147 por cónyuge).</td>
    </tr>
    <tr>
      <td>Diciembre 2027</td>
      <td>Aguinaldo Navidad pensionados IPS y vencimiento 9 meses</td>
      <td>Automático / Retiro</td>
      <td>Pago junto a pensión de diciembre; plazo límite para cobrar Bono Marzo emitido en marzo 2027.</td>
    </tr>
  </tbody>
</table>

<h2>Qué cambia realmente en el bolsillo: tres perfiles chilenos en 2027</h2>

<p>Para visualizar cómo se acumulan los distintos aportes sin caer en cifras infladas, revisemos tres configuraciones familiares concretas usando únicamente valores oficiales verificados al cierre de 2026 (y señalando qué montos crecerán además con el decreto IPC de febrero de 2027).</p>

<div class="numeric-example">
  <h3>Perfil 1: Madre trabajadora formal con 2 cargas en RSH 40% (3 integrantes)</h3>
  <p>Supongamos una remuneración bruta mensual de ${formatCLP(610_000)} (Tramo A de Asignación Familiar según tabla mayo 2026, que exige ingreso promedio ≤ ${formatCLP(ASIGNACION_FAMILIAR_2026.tramoA.ingresoMaximoCLP)}):</p>
  <ul>
    <li><strong>Asignación Familiar mensual:</strong> 2 cargas × ${formatCLP(ASIGNACION_FAMILIAR_2026.tramoA.montoPorCargaCLP)} = <strong>${formatCLP(ASIGNACION_FAMILIAR_2026.tramoA.montoPorCargaCLP * 2)} mensuales</strong> (${formatCLP(ASIGNACION_FAMILIAR_2026.tramoA.montoPorCargaCLP * 24)} al año base 2026).</li>
    <li><strong>Aporte Familiar Permanente 2027:</strong> 2 cargas acreditadas al 31-12-2026 × ${formatCLP(BONO_MARZO_2027_BASE.montoBase2026CLP)} = <strong>${formatCLP(BONO_MARZO_2027_BASE.montoBase2026CLP * 2)}</strong> en base 2026, más el reajuste IPC que informe SUSESO en febrero de 2027 (pago estimado en Nómina 3).</li>
    <li><strong>Subsidio Eléctrico 6ª Convocatoria:</strong> al postular entre el 7 y el 23 de diciembre de 2026 con cuenta al día, recibe <strong>${formatCLP(23_676)}</strong> de descuento directo en sus boletas del primer semestre de 2027.</li>
    <li><strong>Empleo formal (BTM vigente o SUE):</strong> si ya era beneficiaria del BTM antes del cierre de postulaciones, mantiene su reliquidación en agosto de 2027 (puedes estimarla en la <a href="/calculadoras/calculadora-bono-mujer-trabajadora">calculadora BTM</a>); si reingresó al trabajo formal tras 6 meses de desempleo, evalúa el <a href="/calculadoras/calculadora-subsidio-unificado-empleo">Subsidio Unificado de Empleo (SUE)</a>.</li>
  </ul>
</div>

<div class="numeric-example">
  <h3>Perfil 2: Persona mayor de 68 años con pensión autofinanciada de ${formatCLP(280_000)}</h3>
  <p>No pertenece al 10% de mayores ingresos y acredita 20 años de residencia en Chile. En 2027 experimenta dos mejoras consecutivas:</p>
  <ul>
    <li><strong>Febrero de 2027 (reajuste IPC):</strong> su PGU base (en pesos de febrero 2026: ${formatCLP(PGU_EJ_68_ANTES.montoMensualBaseFeb2026CLP)}) se actualiza automáticamente según la inflación anual de 2026.</li>
    <li><strong>Septiembre de 2027 (hito Ley 21.735 para 65+):</strong> sin trámites nuevos, sube al tramo máximo equivalente a ${formatCLP(PGU_EJ_68_SEP.montoMensualBaseFeb2026CLP)} en pesos base febrero 2026 (un salto real adicional de <strong>+${formatCLP(PGU_EJ_68_SEP.diferenciaPorHitoSep2027CLP)} mensuales</strong> antes de sumar el IPC de febrero 2027). Su pensión total base pasa de ${formatCLP(PGU_EJ_68_ANTES.pensionTotalBaseFeb2026CLP)} a ${formatCLP(PGU_EJ_68_SEP.pensionTotalBaseFeb2026CLP)}.</li>
    <li><strong>Complementos adicionales:</strong> si además cotizó al menos 120 meses siendo mujer (o 240 meses siendo hombre), revisa el Beneficio por Años Cotizados (0,1 UF por año cotizado hasta 2,5 UF) y los aguinaldos IPS de septiembre y diciembre.</li>
  </ul>
</div>

<div class="numeric-example">
  <h3>Perfil 3: Hogar de 4 personas sin contrato formal en RSH 40% con 2 hijos menores</h3>
  <ul>
    <li><strong>Subsidio Familiar (SUF):</strong> 2 cargas × ${formatCLP(SUBSIDIO_FAMILIAR.montoPorCausanteCLP)} = <strong>${formatCLP(SUBSIDIO_FAMILIAR.montoPorCausanteCLP * 2)} mensuales</strong> (si la madre es beneficiaria directa con hijos menores viviendo con ella, puede acreditar además el aporte propio en Bono Marzo).</li>
    <li><strong>Aporte Familiar Permanente 2027:</strong> 3 aportes (2 hijos + madre causante SUF) × ${formatCLP(BONO_MARZO_2027_BASE.montoBase2026CLP)} = <strong>${formatCLP(BONO_MARZO_2027_BASE.montoBase2026CLP * 3)}</strong> en base 2026 más IPC de febrero de 2027, con cobro habitual en Nómina 1 (quincena de febrero).</li>
    <li><strong>Subsidio Eléctrico 6ª Convocatoria:</strong> tramo de 4 o más integrantes por <strong>${formatCLP(32_790)}</strong> semestrales (${formatCLP(5_465)} mensuales de referencia en 6 cuotas desde marzo de 2027).</li>
  </ul>
</div>

<h2>Cómo preparar tu Registro Social de Hogares y tus cuentas antes de enero</h2>

<p>Más del 70% de los rechazos en convocatorias estatales no se deben a que la familia tenga ingresos excesivos, sino a desactualizaciones administrativas en la Cartola Hogar, cargas mal inscritas en la caja de compensación o cambios de cuenta bancaria no informados al IPS.</p>

<ol class="steps">
  <li><strong>Descarga tu Cartola Hogar actualizada:</strong> revisa en registrosocial.gob.cl que todos los integrantes reales figuren en el hogar —especialmente en el Subsidio Eléctrico, donde pasar de 3 a 4 integrantes eleva el descuento de ${formatCLP(23_676)} a ${formatCLP(32_790)}— y comprueba el tramo vigente en nuestro <a href="/tramites/simulador-tramo-rsh">simulador de tramo RSH</a>.</li>
  <li><strong>Confirma tus cargas familiares antes del 31 de diciembre de 2026:</strong> si trabajas con contrato dependiente y tienes un hijo nacido durante 2026 o un estudiante mayor de 18 años con certificado de alumno regular, asegúrate de que la resolución de reconocimiento de carga esté emitida antes de fin de año para que el IPS la considere en el Bono Marzo 2027.</li>
  <li><strong>Registra una cuenta bancaria vigente en el IPS:</strong> quienes poseen CuentaRUT activa o cuenta vista registrada en ChileAtiende reciben sus transferencias por depósito automático, evitando filas y el riesgo de olvidar el cobro presencial dentro de los 9 meses legales.</li>
  <li><strong>Consulta pagos rezagados de años anteriores:</strong> verifica con tu RUN y fecha de nacimiento en ${ext('https://www.chileatiende.gob.cl/fichas/114831-pagos-por-cobrar-del-instituto-de-prevision-social-ips', 'Pagos por cobrar del IPS en ChileAtiende')} y en el portal No lo Cobraste de BancoEstado si quedaron órdenes de pago sin retirar de 2026.</li>
</ol>

<h2>Modalidades de cobro y cuentas bancarias habilitadas en el IPS</h2>

<p>Elegir correctamente el medio de pago evita filas extensas en meses de alta congestión como febrero, marzo y septiembre. El Instituto de Previsión Social opera bajo tres modalidades que cualquier persona puede actualizar con ClaveÚnica en <code>mi.chileatiende.gob.cl</code> o de forma presencial en sucursales:</p>

<ul>
  <li><strong>Depósito automático en CuentaRUT de BancoEstado:</strong> se activa por defecto cuando la cuenta ha registrado al menos un movimiento de giro o depósito en los últimos seis meses. No aplica comisiones por recibir transferencias fiscales y permite disponer del saldo desde la primera hora del día asignado.</li>
  <li><strong>Transferencia a otra cuenta bancaria nacional:</strong> quienes prefieren recibir su PGU, SUF o aportes anuales en una cuenta corriente, cuenta vista o cuenta de ahorro de cualquier banco comercial pueden inscribir el número y tipo de cuenta en ChileAtiende. El cambio demora habitualmente un ciclo mensual en reflejarse.</li>
  <li><strong>Retiro presencial o pago rural móvil:</strong> disponible en sucursales BancoEstado, ServiEstado y centros de pago de Caja Los Héroes presentando la cédula de identidad vigente. En zonas aisladas sin sucursal bancaria operan rutas móviles programadas mensualmente por el IPS, y las personas mayores con movilidad reducida pueden otorgar un poder simple o notarial ante ChileAtiende para que un apoderado cobre en su nombre.</li>
</ul>

<h2>Qué hacer si cambia tu situación laboral o familiar durante 2027</h2>

<p>Los beneficios del Estado se adaptan a eventos de vida que ocurren a lo largo del año calendario, siempre que informes oportunamente el cambio en los registros públicos correspondientes:</p>

<ul>
  <li><strong>Nacimiento de un hijo o hija durante 2027:</strong> inscribe al recién nacido en el Registro Civil, incorpóralo inmediatamente a tu Cartola Hogar para mejorar tu índice de necesidades del RSH y tramita el reconocimiento de carga en tu caja de compensación o municipio. Si el nacimiento ocurre hasta el 15 de marzo de 2027 en un hogar del 80% RSH, revisa además el pago posterior del Bono de $30.000 por hijo (Ley 21.840).</li>
  <li><strong>Cumplimiento de los 65 años en cualquier mes de 2027:</strong> no necesitas esperar a septiembre ni a fin de año para solicitar la PGU. Puedes ingresar la solicitud a partir del mes en que cumples 65 años; si cumples 75 años entre enero y agosto de 2027, el salto al tramo máximo aplica desde el mes de tu cumpleaños, y a partir de septiembre de 2027 rige de manera universal desde los 65 años.</li>
  <li><strong>Pérdida repentina del empleo formal:</strong> solicita primero el Seguro de Cesantía en AFC Chile (revisa tus giros estimados antes de renunciar o tras el finiquito), actualiza tus ingresos en el Registro Social de Hogares adjuntando el finiquito y evalúa el Subsidio Familiar municipal si dejas de percibir Asignación Familiar por tu empleador.</li>
</ul>

<h2>Errores habituales, incompatibilidades y cómo reclamar en el IPS</h2>

<p>Aunque gran parte de las ayudas del Estado son compatibles entre sí (por ejemplo, PGU + Subsidio Eléctrico + Aguinaldo IPS, o Asignación Familiar + Bono Marzo + Subsidio Eléctrico), existen incompatibilidades legales estrictas que conviene tener presentes para no sorprenderse con un descuento o rechazo:</p>

<ul>
  <li><strong>SUF versus Asignación Familiar:</strong> son mutuamente excluyentes respecto de la misma carga. Al conseguir un empleo con contrato formal y reconocer cargas en tu empleador o caja de compensación, cesa el SUF y pasas a recibir Asignación Familiar por liquidación de sueldo (calcula cómo cambia tu remuneración neta en la <a href="/calculadoras/calculadora-sueldo-liquido">calculadora de sueldo líquido</a>).</li>
  <li><strong>BTM/SEJ versus Subsidio Unificado de Empleo (SUE):</strong> la Ley 21.808 consolidó el acceso nuevo en el SUE y cerró postulaciones nuevas al BTM y SEJ. No puedes duplicar ambos subsidios por el mismo periodo trabajado.</li>
  <li><strong>Ingreso sobre tope en Asignación Familiar (Tramo D):</strong> acreditar una carga solo para efectos de salud o beneficios internos de la empresa cuando tu promedio semestral supera ${formatCLP(ASIGNACION_FAMILIAR_2026.tramoC.ingresoMaximoCLP)} (base mayo 2026) no genera pago monetario mensual ni habilita el Bono Marzo 2027.</li>
</ul>

<aside class="callout callout--info">
  <strong>Cómo ingresar un reclamo formal:</strong> si cumples los requisitos objetivos de un beneficio administrado por el IPS y no figuras en la nómina oficial, no recurras a gestores ni páginas de pago. Ingresa a la sucursal virtual de ChileAtiende con ClaveÚnica o acude a una oficina presencial portando tu cédula vigente y los respaldos (resolución de cargas familiares, certificado de alumno regular, cartola RSH o certificado de residencia según corresponda). Cada prestación otorga plazos legales de reclamación que llegan hasta un año en el caso del Aporte Familiar Permanente.
</aside>

<p>Para profundizar en cada mecanismo, revisa nuestros simuladores específicos de <a href="/bonos-2027/subsidio-electrico-2027">Subsidio Eléctrico 2027</a>, <a href="/bonos-2027/bono-marzo-2027">Bono Marzo 2027</a> y <a href="/bonos-2027/pgu-2027">PGU 2027</a>, o lee la <a href="/guias/bonos-y-subsidios-chile-2027">guía completa de bonos y subsidios en Chile 2027</a>.</p>
`,
  },

  // ============================================
  // 3. Subsidio Eléctrico 2027 — 6ª Convocatoria
  // ============================================
  {
    slug: 'subsidio-electrico-2027-sexta-convocatoria',
    title: 'Subsidio Eléctrico 2027 (6ª convocatoria): plazos, montos y cómo postular',
    seoTitle: 'Subsidio Eléctrico 2027: 6ª convocatoria',
    description:
      'Postulaciones abiertas del 7 al 23 de diciembre de 2026 para el 1er semestre 2027: montos oficiales ($18.216, $23.676 y $32.790), requisitos RSH 40% y electrodependientes.',
    date: '2026-12-08',
    updatedAt: '2026-12-08',
    category: 'hogar',
    readingTime: 10,
    keywords: [
      'subsidio electrico 2027',
      'sexta convocatoria subsidio electrico',
      'postular subsidio electrico diciembre 2026',
      'montos subsidio electrico 2027',
      'subsidioelectrico cl',
    ],
    relatedCalculators: ['calculadora-cuenta-luz', 'calculadora-sueldo-liquido'],
    relatedGuia: 'bonos-y-subsidios-chile-2027',
    disclaimerOrganismo:
      'el Ministerio de Energía y la Superintendencia de Electricidad y Combustibles (SEC)',
    sources: [
      {
        label: 'Portal oficial Subsidio Eléctrico · Ministerio de Energía',
        url: 'https://www.subsidioelectrico.cl/',
      },
      {
        label: 'ChileAtiende · Ficha oficial Subsidio Eléctrico (124375)',
        url: 'https://www.chileatiende.gob.cl/fichas/124375-subsidio-electrico',
      },
      {
        label: 'BCN Ley Chile · Ley N° 21.667 sobre estabilización de tarifas eléctricas',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1203005',
      },
    ],
    faq: [
      {
        question: '¿Hasta qué día está abierta la 6ª convocatoria del Subsidio Eléctrico?',
        answer:
          'El plazo oficial de postulación corre desde el lunes 7 hasta el miércoles 23 de diciembre de 2026 en subsidioelectrico.cl y en oficinas de ChileAtiende.',
      },
      {
        question: '¿Cuáles son los montos oficiales del descuento para el primer semestre de 2027?',
        answer:
          'Los montos semestrales confirmados son $18.216 para hogares de 1 integrante, $23.676 para hogares de 2 a 3 integrantes y $32.790 para hogares de 4 o más integrantes según el RSH.',
      },
      {
        question: '¿Desde qué mes aparece rebajado el subsidio en mi boleta de luz?',
        answer:
          'La publicación de resultados y el inicio de la aplicación del descuento en las cuentas de electricidad están programados desde marzo de 2027.',
      },
      {
        question: '¿Puede postular un arrendatario si la cuenta está a nombre del propietario?',
        answer:
          'Sí. Solo se exige ser cliente residencial (propietario, arrendatario o allegado), mayor de 18 años, pertenecer al 40% del RSH o tener un paciente electrodependiente inscrito, y registrar el Número de Cliente de la vivienda.',
      },
      {
        question: '¿Qué hago si tengo deuda atrasada en mi boleta de electricidad?',
        answer:
          'Debes pagar el saldo vencido o firmar un convenio de pago vigente con tu empresa distribuidora o cooperativa eléctrica antes del cierre de verificación. En hogares con pacientes electrodependientes existen canales prioritarios y mayor flexibilidad para regularizar.',
      },
    ],
    content: `
<p class="article-lead">La <strong>6ª convocatoria del Subsidio Eléctrico</strong>, correspondiente al descuento del <strong>primer semestre de 2027</strong>, mantiene sus postulaciones abiertas entre el <strong>7 y el 23 de diciembre de 2026</strong>. Los montos oficiales suben respecto del segundo semestre de 2026 y alcanzan <strong>${formatCLP(18_216)}</strong> para hogares unipersonales, <strong>${formatCLP(23_676)}</strong> para grupos de 2 a 3 integrantes y <strong>${formatCLP(32_790)}</strong> para hogares de 4 o más personas, con resultados y descuento directo en boletas a partir de <strong>marzo de 2027</strong>.</p>

<p>Creado al amparo de la ${ext('https://www.bcn.cl/leychile/navegar?idNorma=1203005', 'Ley N° 21.667')} para amortiguar el descongelamiento de las tarifas residenciales, este subsidio no entrega dinero en efectivo ni depósitos en CuentaRUT: el Ministerio de Energía instruye a cada empresa distribuidora o cooperativa eléctrica para descontar la rebaja directamente de la facturación mensual de electricidad. Puedes verificar en segundos si cumples todos los filtros en nuestro <a href="/bonos-2027/subsidio-electrico-2027">evaluador de la 6ª convocatoria</a>.</p>

<h2>Montos oficiales 6ª convocatoria vs 5ª convocatoria</h2>

<p>Cada tramo del beneficio se determina únicamente por la cantidad de personas registradas en la Cartola Hogar del Registro Social de Hogares (RSH), sin importar la distribuidora (Enel, CGE, Chilquinta, Saesa, Frontel, Edelaysen, Edelmag o cooperativas rurales) ni el consumo en kWh de la vivienda.</p>

<table>
  <thead>
    <tr>
      <th>Tamaño del hogar (RSH)</th>
      <th>5ª Convocatoria (2º sem. 2026)</th>
      <th>6ª Convocatoria (1er sem. 2027)</th>
      <th>Variación semestral</th>
      <th>Equivalente en 6 cuotas mensuales</th>
    </tr>
  </thead>
  <tbody>
    ${FILAS_COMPARATIVA_ELECTRICO}
  </tbody>
</table>

<p>Un detalle práctico del diseño tarifario: si la boleta de un mes resulta inferior a la cuota del subsidio asignada ese mes —algo común en viviendas rurales de bajo consumo o departamentos desocupados temporalmente—, el remanente no se pierde sino que se arrastra como saldo a favor para las cuentas posteriores dentro del mismo semestre.</p>

<h2>Requisitos exactos para quedar seleccionado en 2027</h2>

<p>Conforme a la ficha oficial de ${ext('https://www.chileatiende.gob.cl/fichas/124375-subsidio-electrico', 'ChileAtiende')} y las bases del Ministerio de Energía, el postulante debe cumplir simultáneamente cuatro condiciones:</p>

<ul>
  <li><strong>Mayoría de edad y ClaveÚnica:</strong> la solicitud la ingresa un integrante del hogar mayor de 18 años. Solo puede postular una persona por cada hogar del RSH.</li>
  <li><strong>Cliente residencial regulado:</strong> el suministro eléctrico debe corresponder a uso domiciliario (tarifa residencial), independientemente de si el postulante es propietario, arrendatario o allegado que paga la cuenta de la vivienda donde reside.</li>
  <li><strong>Calificación socioeconómica en el 40% más vulnerable del RSH:</strong> el hogar debe figurar en el primer tramo de la Cartola Hogar vigente al corte administrativo de la convocatoria.</li>
  <li><strong>Cuenta de electricidad al día o convenio de pago vigente:</strong> no registrar deuda morosa sin convenio con la distribuidora al momento de la verificación oficial.</li>
</ul>

<aside class="callout callout--legal">
  <strong>Prioridad y flexibilidad para hogares con pacientes electrodependientes:</strong> si en tu vivienda reside una persona inscrita en el Registro de Pacientes Electrodependientes administrado junto a la SEC y las distribuidoras eléctricas, tu postulación tiene prioridad en la asignación y flexibilización frente al corte general del 40% del RSH, además de acceso facilitado a convenios de pago. Verifica que el certificado médico y el enrolamiento ante la empresa eléctrica estén vigentes antes de cerrar la solicitud el 23 de diciembre.
</aside>

<h2>Impacto real en boletas mensuales: tres ejemplos numéricos</h2>

<p>Para evaluar cuánto alivio concreto aporta el descuento frente a las cuentas típicas de verano y otoño, revisemos tres consumos domiciliarios en Chile usando las cuotas referenciales de la 6ª convocatoria (puedes estimar tu cuenta con tus kWh y tu región en nuestra <a href="/calculadoras/calculadora-cuenta-luz">calculadora de cuenta de luz</a>).</p>

<div class="numeric-example">
  <h3>Ejemplo A: Persona sola en departamento urbano (1 integrante)</h3>
  <p>Boleta mensual promedio de ${formatCLP(24_500)} (unos 100 kWh). Con el descuento de la 6ª convocatoria (${formatCLP(18_216)} semestrales, equivalentes a ${formatCLP(3_036)} mensuales en 6 cuotas), la cuenta mensual baja a <strong>${formatCLP(21_464)}</strong>, reduciendo el gasto eléctrico mensual en un 12,4%.</p>
</div>

<div class="numeric-example">
  <h3>Ejemplo B: Pareja con un hijo en vivienda de zona central (3 integrantes)</h3>
  <p>Boleta mensual promedio de ${formatCLP(46_800)} (aproximadamente 200 kWh). Al aplicarse el tramo de 2 a 3 integrantes (${formatCLP(23_676)} semestrales; ${formatCLP(3_946)} por cuota de 6 meses), la facturación mensual desciende a <strong>${formatCLP(42_854)}</strong>, liberando ${formatCLP(23_676)} de presupuesto familiar durante el primer semestre de 2027.</p>
</div>

<div class="numeric-example">
  <h3>Ejemplo C: Familia numerosa en región del sur con calefacción eléctrica auxiliar (5 integrantes)</h3>
  <p>Boleta mensual promedio de ${formatCLP(72_000)} al comienzo del otoño. El tramo de 4 o más integrantes rebaja ${formatCLP(32_790)} en el semestre (${formatCLP(5_465)} mensuales de referencia), dejando la boleta mensual en torno a <strong>${formatCLP(66_535)}</strong>. Para una familia con sueldo mínimo de ${formatCLP(INGRESO_MINIMO.mensual)}, el subsidio cubre cerca de un 7,6% de la factura eléctrica del periodo.</p>
</div>

<h2>Paso a paso para postular en subsidioelectrico.cl antes del 23 de diciembre</h2>

<p>El trámite demora menos de cinco minutos si tienes tu última boleta física o digital a la mano. No requiere adjuntar certificados en PDF porque el cruce con el RSH y las empresas eléctricas se realiza en línea.</p>

<ol class="steps">
  <li><strong>Localiza tu Número de Cliente:</strong> revisa el recuadro superior de tu boleta de luz. En Enel suele figurar como «Número de Cliente» de 7 dígitos (ingresar sin guion ni dígito verificador); en CGE aparece en la esquina superior derecha como «N° Cliente»; en Saesa, Frontel y Chilquinta se rotula como «Número de Servicio» o «Número de Cliente».</li>
  <li><strong>Verifica estado de pago:</strong> entra al sitio o aplicación de tu distribuidora y comprueba que no existan saldos vencidos impagos. Si tienes boletas atrasadas, suscribe un convenio de pago formal en línea o en oficina comercial y guarda el comprobante.</li>
  <li><strong>Accede al portal oficial:</strong> ingresa a ${ext('https://www.subsidioelectrico.cl/', 'subsidioelectrico.cl')} y haz clic en «Postula aquí» autenticándote con tu RUN y ClaveÚnica. Quienes no cuenten con internet o ClaveÚnica pueden acudir presencialmente a sucursales de ChileAtiende o llamar al 101.</li>
  <li><strong>Completa y revisa los datos:</strong> selecciona tu región, comuna, empresa distribuidora o cooperativa, digita el Número de Cliente exacto y escribe un correo electrónico y teléfono de contacto activos.</li>
  <li><strong>Descarga tu comprobante:</strong> al finalizar, el sistema genera un folio de postulación y envía copia a tu correo. Consérvalo hasta marzo de 2027 por si necesitas consultar resultados o ingresar una reposición.</li>
</ol>

<h2>Criterios de priorización legal cuando las postulaciones superan el presupuesto</h2>

<p>Aunque el Ministerio de Energía procura cubrir a todos los hogares del 40% del RSH que cumplen las condiciones administrativas, la Ley 21.667 fija un orden estricto de prelación en caso de que la demanda exceda los recursos fiscales disponibles para la convocatoria. Comprender este orden ayuda a revisar que toda tu información familiar esté bien registrada en la Cartola Hogar:</p>

<ol class="steps">
  <li><strong>Primer nivel de prioridad absoluta:</strong> hogares que cuenten con al menos una persona inscrita en el Registro de Pacientes Electrodependientes con certificación médica vigente ante la distribuidora.</li>
  <li><strong>Segundo nivel:</strong> viviendas donde residan personas sujetas de cuidado con discapacidad o dependencia funcional severa o moderada registradas en el complemento de cuidados del RSH.</li>
  <li><strong>Tercer nivel:</strong> grupos familiares que integren niños, niñas o adolescentes menores de 18 años, personas adultas mayores de 65 años o personas cuidadoras formalmente acreditadas en el Módulo de Cuidados del Ministerio de Desarrollo Social.</li>
  <li><strong>Cuarto nivel:</strong> resto de los hogares pertenecientes al tramo del 40% más vulnerable del RSH con cuenta eléctrica al día o convenio vigente.</li>
</ol>

<h2>Cómo leer el descuento en tu boleta y verificar el saldo a favor</h2>

<p>Cuando se publique la nómina de marzo de 2027, la distribuidora no realiza depósitos en tu banco ni envía cheques; la rebaja aparece impresa dentro del desglose mensual de la factura bajo una glosa específica rotulada como «Subsidio Eléctrico Ley 21.667» o «Descuento Subsidio Eléctrico».</p>

<p>Ese abono se descuenta del monto total a pagar del documento, cubriendo energía consumida, cargo fijo y transporte eléctrico. Si el monto total de tu boleta de marzo resulta inferior a la cuota asignada, la diferencia favorable queda registrada como saldo a favor para la factura de abril y así sucesivamente hasta agotar el total semestral adjudicado (${formatCLP(18_216)}, ${formatCLP(23_676)} o ${formatCLP(32_790)}). Revisa mensualmente el recuadro de cargos y abonos de tu factura para confirmar que el descuento coincide exactamente con el tramo de integrantes de tu Cartola Hogar.</p>

<h2>Clientes regulados, cooperativas rurales y remarcadores internos</h2>

<p>Un punto técnico que suele generar rechazos evitables es el tipo de conexión eléctrica de la vivienda. El subsidio beneficia a clientes residenciales sujetos a regulación tarifaria atendidos por concesionarias de distribución (como Enel, CGE, Chilquinta, Saesa, Frontel, LuzLinares, LuzParral, Edelaysen o Edelmag) y por <strong>cooperativas eléctricas rurales</strong> (como Copelec, Coelcha, Coopelan, Crell o Socoepa), siempre que la cooperativa participe en el convenio con el Ministerio de Energía.</p>

<p>En cambio, las viviendas ubicadas en edificios o parcelas que utilizan un <strong>remarcador privado interno</strong> colgado de un único medidor maestro comercial o comunitario no poseen un Número de Cliente individual ante la distribuidora. En esos recintos no es posible asociar múltiples hogares al mismo número de servicio como si fueran suministros independientes, salvo que se gestione el empalme domiciliario individual ante la compañía eléctrica correspondiente.</p>

<h2>Casos especiales que suelen provocar confusión al postular</h2>

<h3>Arrendatarios y cambio de domicilio reciente</h3>
<p>Si te cambiaste de casa durante el segundo semestre de 2026 y ya recibías el Subsidio Eléctrico en la dirección anterior, debes ingresar al portal durante la ventana del 7 al 23 de diciembre para actualizar tu Número de Cliente. Si omites esta actualización, el descuento seguirá vinculado al medidor antiguo o se suspenderá por inconsistencia domiciliaria.</p>

<h3>Medidor compartido y familias allegadas en un mismo sitio</h3>
<p>En viviendas donde conviven dos o más grupos familiares con Cartolas Hogar distintas pero abastecidos por un único medidor residencial, el sistema prioriza y valida según el número de cliente registrado y los criterios de prelación vigentes (hogares con personas sujetas de cuidado, menores de 18 años, personas con discapacidad o adultos mayores). Evita duplicar solicitudes contradictorias sobre el mismo número de cliente sin coordinar previamente entre los hogares del sitio.</p>

<h3>Quienes ya obtuvieron el beneficio en convocatorias anteriores</h3>
<p>Las personas beneficiadas en convocatorias previas deben revisar en el portal oficial si su postulación figura activa para renovación automática o si necesitan confirmar datos (por ejemplo, si cambiaron de tramo RSH, varió la cantidad de integrantes del hogar o modificaron dirección). Entrar a verificar el estado con ClaveÚnica antes del 23 de diciembre evita quedar fuera por un error silencioso de morosidad o cambio de medidor.</p>

<h3>Qué ocurre si la postulación resulta rechazada en marzo de 2027</h3>
<p>Una vez publicada la nómina de marzo de 2027, el Ministerio de Energía habilita un plazo acotado de <strong>recurso de reposición</strong> (habitualmente de cinco días hábiles administrativos) para quienes fueron excluidos pese a cumplir requisitos —por ejemplo, si pagaron su cuenta morosa antes del cierre y la distribuidora no reportó a tiempo la regularización, o si el Registro de Pacientes Electrodependientes no cruzó correctamente—. Ante cobros erróneos en la boleta tras ser seleccionado, el reclamo se presenta primero ante la distribuidora y, sin respuesta satisfactoria, ante la Superintendencia de Electricidad y Combustibles (SEC).</p>

<p>Para complementar el ahorro en gastos básicos con tus ingresos netos del hogar, revisa el <a href="/bonos-2027">simulador global de Bonos 2027</a>, la <a href="/calculadoras/calculadora-sueldo-liquido">calculadora de sueldo líquido</a> y nuestra <a href="/guias/bonos-y-subsidios-chile-2027">guía completa de bonos y subsidios en Chile 2027</a>.</p>
`,
  },

  // ============================================
  // 4. Aporte Familiar Permanente 2027 (Ex Bono Marzo)
  // ============================================
  {
    slug: 'aporte-familiar-permanente-2027-bono-marzo',
    title: 'Aporte Familiar Permanente 2027: qué es, monto, requisitos y reajuste',
    seoTitle: 'Aporte Familiar Permanente 2027: monto y requisitos',
    seoDescription:
      'Todo sobre el Aporte Familiar Permanente (Bono Marzo) 2027: requisitos al 31 dic 2026, ref. $66.834, ajuste 1 feb y los 3 grupos de pago IPS.',
    description:
      'Qué es el Aporte Familiar Permanente 2027 (Bono Marzo), requisitos al 31 de diciembre de 2026, referencia $66.834 y reajuste IPC del 1 de febrero.',
    date: '2026-12-08',
    updatedAt: '2026-12-30',
    category: 'beneficios',
    readingTime: 10,
    keywords: [
      'bono marzo 2027',
      'aporte familiar permanente 2027',
      'nominas bono marzo 2027',
      'monto bono marzo 2027',
      'aportefamiliar cl 2027',
    ],
    relatedCalculators: ['calculadora-sueldo-liquido', 'calculadora-bono-mujer-trabajadora'],
    relatedGuia: 'bonos-y-subsidios-chile-2027',
    disclaimerOrganismo:
      'el Instituto de Previsión Social (IPS) y la Superintendencia de Seguridad Social (SUSESO)',
    sources: [
      {
        label: 'Portal oficial Aporte Familiar Permanente · IPS',
        url: 'https://www.aportefamiliar.cl/',
      },
      {
        label: 'ChileAtiende · Ficha Aporte Familiar Permanente (38913)',
        url: 'https://www.chileatiende.gob.cl/fichas/38913-aporte-familiar-permanente',
      },
      {
        label: 'BCN Ley Chile · Ley N° 20.743 que crea el Aporte Familiar Permanente',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1060484',
      },
      {
        label: 'Subsecretaría de Previsión Social · Aporte Familiar Permanente',
        url: 'https://www.previsionsocial.gob.cl/',
      },
    ],
    faq: [
      {
        question: '¿Cuál es el monto oficial del Bono Marzo 2027?',
        answer:
          'El valor definitivo 2027 aún no ha sido publicado porque la Ley 20.743 ordena reajustarlo el 1 de febrero de 2027 según la variación anual del IPC 2026. La base oficial verificada de 2026 es de $66.834 por carga o por familia.',
      },
      {
        question: '¿Hasta qué fecha deben estar acreditadas mis cargas familiares para recibirlo en 2027?',
        answer:
          'Las cargas que generan derecho a SUF, Subsidio Maternal, Asignación Familiar o Maternal —así como la pertenencia a Seguridades y Oportunidades o Chile Solidario— deben encontrarse acreditadas y vigentes al 31 de diciembre de 2026.',
      },
      {
        question: '¿Cómo sé en cuál de las tres nóminas saldré publicado?',
        answer:
          'Nómina 1 (quincena de febrero) agrupa a beneficiarios IPS de segunda quincena; Nómina 2 (primera semana de marzo) incluye beneficiarios IPS de primera quincena y pensionados IPS con cargas; Nómina 3 (segunda semana de marzo) corresponde a trabajadores y pensionados de entidades distintas al IPS que cobran Asignación Familiar.',
      },
      {
        question: '¿Recibo el Bono Marzo si tengo cargas inscritas pero mi sueldo está en el Tramo D de Asignación Familiar?',
        answer:
          'No. La ley exige haber tenido derecho al pago efectivo de Asignación Familiar o Maternal al 31 de diciembre de 2026 (tramos A, B o C). Quienes superan el tope del tramo C y reciben $0 de asignación mensual no generan Aporte Familiar Permanente.',
      },
      {
        question: '¿Qué hago si tenía derecho pero no aparezco en ninguna nómina de marzo 2027?',
        answer:
          'Una vez publicada la tercera nómina en la segunda semana de marzo de 2027, puedes ingresar un reclamo en línea en aportefamiliar.cl usando tu RUN y fecha de nacimiento dentro del plazo legal de un año.',
      },
    ],
    content: `
<p class="article-lead">El monto del <strong>Bono Marzo 2027</strong> todavía no es oficial. Parte de los <strong>${formatCLP(BONO_MARZO_2027_BASE.montoBase2026CLP)}</strong> por carga o por familia que se pagaron en 2026, y el <strong>1 de febrero de 2027</strong> sube según la variación del IPC de todo 2026.</p>

<p>Su nombre legal es <strong>Aporte Familiar Permanente</strong> y lo establece la ${ext('https://www.bcn.cl/leychile/navegar?idNorma=1060484', 'Ley N° 20.743')}. <strong>No requiere postulación</strong>: el derecho depende de las cargas familiares o de la pertenencia a programas sociales acreditadas al <strong>31 de diciembre de 2026</strong>. Para ver tu grupo de pago, revisa la <a href="/blog/bono-marzo-2027-fecha-de-pago-quienes-reciben-monto">consulta con RUT y las fechas del Bono Marzo</a>.</p>

<p>Si quieres saber cuántos aportes te corresponden, verificar la regla de la madre causante de SUF o estimar distintos escenarios de inflación antes del anuncio oficial de febrero, abre directamente nuestro <a href="/bonos-2027/bono-marzo-2027">simulador de Bono Marzo 2027</a>.</p>

<h2>Cómo se calcula el reajuste 2027 y escenarios referenciales sobre $66.834</h2>

<p>El artículo 1° de la Ley 20.743 fija un mecanismo automático de indexación: cada 1 de febrero el valor vigente del año anterior se incrementa en el 100% de la variación que haya experimentado el Índice de Precios al Consumidor (IPC) entre enero y diciembre del año precedente, según informe oficial del INE. La cifra definitiva la oficializan la Superintendencia de Seguridad Social (SUSESO) y el IPS mediante resolución durante la segunda quincena de enero o el inicio de febrero de 2027.</p>

<p>La tabla siguiente presenta únicamente escenarios <strong>ilustrativos y referenciales</strong> sobre la base verificada de 2026 (${formatCLP(BONO_MARZO_2027_BASE.montoBase2026CLP)}) para que puedas planificar tus gastos escolares o patentes de marzo sin asumir una cifra aún no decretada:</p>

<table>
  <thead>
    <tr>
      <th>Escenario (solo referencia, NO decreto oficial)</th>
      <th>1 carga o 1 familia</th>
      <th>2 cargas acreditadas</th>
      <th>3 cargas acreditadas</th>
    </tr>
  </thead>
  <tbody>
    ${ESCENARIOS_IPC_MARZO}
  </tbody>
</table>

<aside class="callout callout--legal">
  <strong>Transparencia de datos:</strong> ninguna tasa de la tabla anterior reemplaza el monto oficial 2027. En cuanto el INE publique el IPC de diciembre de 2026 y la SUSESO emita la circular anual en febrero de 2027, se actualizará el monto definitivo en pesos en todos nuestros simuladores.
</aside>

<h2>Quiénes cobran por carga y quiénes cobran por grupo familiar</h2>

<p>La arquitectura legal del beneficio divide a los beneficiarios en dos modalidades claramente diferenciadas en la ficha de ${ext('https://www.chileatiende.gob.cl/fichas/38913-aporte-familiar-permanente', 'ChileAtiende')}:</p>

<h3>Modalidad 1: Pago por cada carga acreditada al 31 de diciembre de 2026</h3>
<ul>
  <li><strong>Subsidio Familiar (SUF) y Subsidio Maternal:</strong> genera un aporte completo por cada causante que al 31 de diciembre de 2026 daba derecho al cobro del subsidio municipal o automático.</li>
  <li><strong>Excepción favorable para madres beneficiarias de SUF:</strong> la madre que percibe Subsidio Familiar por uno o más hijos menores de 18 años que viven a su cargo recibe el aporte por cada hijo <em>y además</em> un aporte propio como causante. Así, una madre con dos hijos en SUF obtiene tres aportes completos.</li>
  <li><strong>Asignación Familiar y Asignación Maternal:</strong> dirigida a trabajadores dependientes, trabajadores independientes que cotizan y acreditan cargas, y pensionados. Entrega un aporte por cada carga familiar acreditada que haya generado <strong>pago monetario efectivo</strong> (tramos A, B o C) al 31 de diciembre de 2026.</li>
</ul>

<h3>Modalidad 2: Pago único por grupo familiar</h3>
<ul>
  <li><strong>Subsistema Seguridades y Oportunidades (Ingreso Ético Familiar) y Chile Solidario:</strong> las familias que al 31 de diciembre de 2026 integraban alguno de estos programas sin registrar cargas con SUF ni Asignación Familiar reciben un único aporte por el hogar completo.</li>
</ul>

<p><strong>Regla de prelación cuando coinciden ambas causales:</strong> si una familia pertenecía a Seguridades y Oportunidades al 31-12-2026 y simultáneamente recibía SUF o Asignación Familiar por dos hijos, no se suman tres aportes (2 por carga + 1 por familia). La ley dispone que prima el mecanismo por carga, percibiendo exactamente los aportes correspondientes a sus causantes (más el aporte propio si opera la regla de madre SUF).</p>

<h2>Calendario de las 3 nóminas de pago entre febrero y marzo de 2027</h2>

<p>Para evitar congestión en sucursales bancarias y facilitar la validación de planillas enviadas por empleadores y cajas de compensación, el ${ext('https://www.aportefamiliar.cl/', 'IPS')} libera el pago en tres nóminas sucesivas:</p>

<table>
  <thead>
    <tr>
      <th>Nómina</th>
      <th>Ventana habitual de pago</th>
      <th>Grupo beneficiario incluido</th>
      <th>Canal de pago más frecuente</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Nómina 1</strong></td>
      <td>Quincena de febrero de 2027</td>
      <td>Beneficiarios habituales del IPS que cobran entre el 15 y el último día del mes (SUF, Chile Solidario y Seguridades y Oportunidades).</td>
      <td>Junto a su pago habitual IPS o depósito en CuentaRUT.</td>
    </tr>
    <tr>
      <td><strong>Nómina 2</strong></td>
      <td>Primera semana de marzo de 2027</td>
      <td>Beneficiarios del IPS con fecha de pago entre el 1 y el 14 del mes, más pensionados del IPS que acreditan cargas familiares.</td>
      <td>Junto a la pensión o beneficio mensual del IPS.</td>
    </tr>
    <tr>
      <td><strong>Nómina 3</strong></td>
      <td>Segunda semana de marzo de 2027</td>
      <td>Trabajadores dependientes y pensionados de entidades distintas al IPS (AFP, compañías de seguros o cajas de compensación) con Asignación Familiar o Maternal.</td>
      <td>Depósito automático en CuentaRUT vigente o retiro presencial en BancoEstado / Caja Los Héroes.</td>
    </tr>
  </tbody>
</table>

<h2>¿Qué nómina me corresponde?</h2>

<p>Ubica tu caso según <strong>cómo recibes hoy tus beneficios</strong>; es el mismo criterio de la tabla anterior:</p>
<ul>
  <li><strong>Cobras SUF, Chile Solidario o Seguridades y Oportunidades en el IPS entre el día 15 y fin de mes:</strong> nómina 1.</li>
  <li><strong>Cobras en el IPS entre el día 1 y el 14, o eres pensionado del IPS con cargas acreditadas:</strong> nómina 2.</li>
  <li><strong>Eres trabajador dependiente, o pensionado de una AFP, compañía de seguros o caja de compensación, con Asignación Familiar o Maternal:</strong> nómina 3.</li>
</ul>
<p><strong>Dato oficial:</strong> el pago en tres nóminas sucesivas y el corte de causantes al 31 de diciembre de 2026 los informa el IPS en ${ext('https://www.aportefamiliar.cl/', 'aportefamiliar.cl')}, donde también puedes consultar con tu RUT si estás en una nómina y en cuál. <strong>Estimación:</strong> las ventanas de fecha de la tabla (quincena de febrero y primera y segunda semana de marzo) siguen el patrón de años anteriores; las fechas exactas de 2027 valen solo cuando el IPS las publique, y el monto definitivo depende del IPC de 2026.</p>

<h2>Qué cargas familiares habilitan exactamente el pago por causante</h2>

<p>Uno de los errores más frecuentes al revisar la nómina de marzo es asumir que cualquier integrante anotado en la Cartola Hogar cuenta como carga familiar para el Aporte Familiar Permanente. En realidad, el IPS solo computa causantes legalmente reconocidos bajo el Sistema Único de Prestaciones Familiares (DFL N° 150) o el Subsidio Familiar (Ley 18.020) al 31 de diciembre de 2026:</p>

<ul>
  <li><strong>Hijos, hijas y adoptados menores de 18 años:</strong> se acreditan con certificado de nacimiento. Si cumplen entre 18 y 24 años, siguen generando derecho siempre que permanezcan solteros y cursen estudios regulares en enseñanza media, técnico-profesional o superior en instituciones reconocidas por el Estado (exige certificado de alumno regular vigente al semestre correspondiente).</li>
  <li><strong>Cónyuge o conviviente civil:</strong> puede ser causante de Asignación Familiar siempre que viva a expensas del beneficiario y no perciba ingresos mensuales propios superiores al límite legal establecido para causantes (equivalente al 50% del ingreso mínimo mensual).</li>
  <li><strong>Nietos, bisnietos y ascendientes mayores de 65 años:</strong> proceden cuando son huérfanos o abandonados (en el caso de nietos y bisnietos) o padres/madres mayores de 65 años sin pensión propia suficiente que viven a expensas del trabajador o pensionado.</li>
  <li><strong>Causantes con discapacidad acreditada ante la COMPIN:</strong> no tienen límite máximo de edad y dan derecho a doble monto en Asignación Familiar y SUF mensual; para el Aporte Familiar Permanente se computan como causantes vigentes acreditados a la fecha de corte.</li>
</ul>

<h2>Trabajadores independientes a honorarios, dependientes y pensionados</h2>

<p>El mecanismo de acreditación y la nómina de pago cambian según el vínculo previsional de quien genera el derecho:</p>

<ul>
  <li><strong>Trabajadores con contrato dependiente:</strong> acreditan sus cargas ante la caja de compensación afiliada a su empleador o ante el IPS si la empresa no pertenece a una caja. El empleador paga la Asignación Familiar dentro de la liquidación mensual y luego compensa ese monto en sus planillas previsionales; el Bono Marzo, en cambio, siempre lo transfiere directamente el IPS en la Nómina 3 de la segunda semana de marzo.</li>
  <li><strong>Trabajadores independientes obligados a cotizar (Ley 21.133):</strong> quienes emiten boletas de honorarios y cumplen con la cotización previsional anual en la Operación Renta pueden reconocer sus cargas familiares directamente ante el IPS. Una vez acreditadas y vigentes al 31 de diciembre de 2026 con renta promedio dentro de los tramos A, B o C, acceden igualmente al Aporte Familiar Permanente.</li>
  <li><strong>Pensionados del IPS versus pensionados de AFP o compañías de seguros:</strong> quienes reciben su pensión directamente a través del IPS con cargas acreditadas cobran en la Nómina 2 (primera semana de marzo), mientras que los pensionados de AFP o rentas vitalicias con cargas familiares cobran en la Nómina 3 (segunda semana de marzo).</li>
</ul>

<h2>Cinco casos borde donde suelen quedar trabajadores fuera del pago inicial</h2>

<p>Cada mes de marzo miles de familias cumplen con el espíritu de la ley pero no aparecen en la consulta inicial de <code>aportefamiliar.cl</code>. Conocer las causas frecuentes permite prevenir el problema antes del 31 de diciembre o presentar un reclamo sólido en marzo:</p>

<ol class="steps">
  <li><strong>Cargas en Tramo D ($0 de Asignación Familiar):</strong> es la causa más común de confusión. Tener al hijo inscrito en tu Isapre o en la caja de compensación solo para beneficios recreativos no basta; si tu ingreso promedio semestral superó el tope del Tramo C (${formatCLP(ASIGNACION_FAMILIAR_2026.tramoC.ingresoMaximoCLP)} según tabla vigente desde mayo de 2026), tu asignación mensual fue $0 y no se devenga Bono Marzo.</li>
  <li><strong>Acreditación retroactiva o tardía de un recién nacido o estudiante:</strong> si tu hijo nació en noviembre de 2026 o cumplió 18 años estudiando en educación superior, pero el empleador o la caja de compensación tramitó la autorización recién en enero o febrero de 2027 con efecto retroactivo al 31-12-2026, es probable que quedes fuera de la Nómina 3 inicial y debas ingresar reclamo adjuntando la resolución de carga.</li>
  <li><strong>Empleador moroso en la declaración de cargas ante la caja o IPS:</strong> aunque el trabajador tenga descuento previsional al día, si el empleador omitió informar la asignación familiar en las planillas de diciembre de 2026, el IPS no visualiza la carga en el cruce automático. Guarda siempre tu liquidación de diciembre de 2026 donde aparezca pagada la línea «Asignación Familiar».</li>
  <li><strong>Cambio de empleador a fines de 2026:</strong> al renunciar o cambiar de trabajo en noviembre o diciembre, las cargas reconocidas en el contrato antiguo caducan administrativamente y deben volver a acreditarse con el nuevo empleador. Si hubo días sin acreditación el 31 de diciembre de 2026, el cruce puede omitirte temporalmente.</li>
  <li><strong>Madre con cesantía y finiquito en diciembre:</strong> si percibías Asignación Familiar y quedaste cesante antes del 31 de diciembre de 2026, verifica si te corresponde percibir el subsidio de cesantía con cargas o tramitar el SUF en la municipalidad; revisa el impacto en tus ingresos laborales con la <a href="/calculadoras/calculadora-sueldo-liquido">calculadora de sueldo líquido</a>.</li>
</ol>

<h2>Cómo consultar, cobrar sin filas y presentar un reclamo en 2027</h2>

<p>Cuando se publique cada nómina, entra únicamente a ${ext('https://www.aportefamiliar.cl/', 'aportefamiliar.cl')} o a ${ext('https://www.chileatiende.gob.cl/fichas/38913-aporte-familiar-permanente', 'ChileAtiende')} e ingresa tu RUN y fecha de nacimiento. El sistema informará de inmediato el número de cargas contabilizadas, el monto exacto reajustado por IPC, la modalidad de pago (depósito directo en CuentaRUT o pago presencial) y la fecha exacta desde la cual el dinero estará disponible.</p>

<p>Si tienes <strong>CuentaRUT de BancoEstado</strong> activa (usada al menos una vez en los últimos seis meses), el IPS deposita automáticamente sin cobrar comisión de retiro. Si no posees CuentaRUT o el pago salió en modalidad presencial, dispones de <strong>9 meses corridos</strong> desde la fecha de emisión del documento de pago para cobrarlo con tu cédula de identidad vigente en sucursales de BancoEstado, ServiEstado o Caja Los Héroes. Vencido ese plazo de nueve meses sin retiro, el beneficio caduca por mandato legal.</p>

<p>Para ingresar un reclamo tras la publicación de la tercera nómina en marzo de 2027, utiliza el botón «Reclamos» disponible en la misma ficha de resultado de <code>aportefamiliar.cl</code>. El plazo para reclamar es de <strong>un año</strong> contado desde la publicación de la nómina, y conviene tener escaneada tu liquidación de sueldo de diciembre de 2026 o el certificado de reconocimiento de cargas emitido por tu caja de compensación o AFP. Si buscas complementar este apoyo con otros beneficios del año, revisa la <a href="/calculadoras/calculadora-bono-mujer-trabajadora">calculadora del Bono al Trabajo de la Mujer</a>, el <a href="/bonos-2027">simulador integral de Bonos 2027</a> y la <a href="/guias/bonos-y-subsidios-chile-2027">guía completa de bonos y subsidios en Chile 2027</a>.</p>
`,
  },

  // ============================================
  // 5. Tope Imponible, IMM y Asignación Familiar 2027
  // ============================================
  {
    slug: 'tope-imponible-asignacion-familiar-2027',
    title: 'Tope imponible, sueldo mínimo y asignación familiar 2027: qué cambia',
    seoTitle: 'Tope imponible y cargas 2027 en Chile',
    description:
      'Cómo cambian los parámetros de remuneraciones en 2027: tope imponible 90 UF y cesantía 135,2 UF, decreto sueldo mínimo Ley 21.830, jornada 42 h y tramos de asignación familiar.',
    date: '2026-12-08',
    updatedAt: '2026-12-08',
    category: 'laboral',
    readingTime: 10,
    keywords: [
      'tope imponible 2027 chile',
      'asignacion familiar 2027 tramos',
      'sueldo minimo enero 2027 decreto',
      'cotizacion empleador 4.25 agosto 2027',
      'remuneraciones chile 2027',
    ],
    relatedCalculators: [
      'calculadora-sueldo-liquido',
      'calculadora-horas-extra',
      'calculadora-finiquito',
    ],
    disclaimerOrganismo:
      'la Superintendencia de Pensiones, la Dirección del Trabajo y la SUSESO',
    sources: [
      {
        label: 'Superintendencia de Pensiones · Topes imponibles mensuales',
        url: 'https://www.spensiones.cl/portal/institucional/594/w3-article-16921.html',
      },
      {
        label: 'Dirección del Trabajo · Valor del Ingreso Mínimo Mensual',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-60141.html',
      },
      {
        label: 'BCN Ley Chile · Ley N° 21.830 sobre Ingreso Mínimo y Asignación Familiar',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1225354',
      },
      {
        label: 'BCN Ley Chile · Ley N° 21.561 (Reducción de jornada laboral)',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1191554',
      },
      {
        label: 'ChileAtiende · Aportes del empleador al sistema de pensiones (Ley 21.735)',
        url: 'https://www.chileatiende.gob.cl/fichas/130987-aportes-del-empleador-al-sistema-de-pensiones',
      },
    ],
    faq: [
      {
        question: '¿Cuándo se publica el nuevo Sueldo Mínimo que rige desde el 1 de enero de 2027?',
        answer:
          'La Ley 21.830 ordena reajustar el IMM de $553.553 según la variación acumulada del IPC entre el 1 de mayo y el 31 de diciembre de 2026. El Ministerio de Hacienda debe dictar el decreto respectivo a más tardar el 15 de enero de 2027, con vigencia retroactiva al 1 de enero.',
      },
      {
        question: '¿El tope imponible de 90 UF cambia automáticamente el 1 de enero de 2027?',
        answer:
          'En pesos chilenos varía todos los meses según la UF del último día del mes. En UF, el límite (90 UF para AFP/salud y 135,2 UF para Seguro de Cesantía desde febrero 2026) se reajusta solo si la variación real anual del Índice de Remuneraciones Reales (IRR) del INE resulta positiva, mediante resolución de la Superintendencia de Pensiones a inicios de año.',
      },
      {
        question: '¿Cambia la jornada laboral ordinaria durante 2027?',
        answer:
          'No. La jornada ordinaria máxima de 42 horas semanales (Ley 21.561) entró en vigencia el 26 de abril de 2026 y se mantiene en 42 horas durante todo 2027. El paso definitivo a 40 horas semanales ocurrirá el 26 de abril de 2028.',
      },
      {
        question: '¿Cuánto sube la cotización adicional del empleador en agosto de 2027?',
        answer:
          'Según el calendario de la Reforma de Pensiones (Ley 21.735), desde las remuneraciones de agosto de 2027 el aporte total del empleador sube de 3,5% a 4,25% sobre la renta imponible (incluyendo el SIS dentro del Seguro Social).',
      },
      {
        question: '¿Cómo se define mi tramo de Asignación Familiar para 2027?',
        answer:
          'El tramo se determina por el promedio mensual de tus ingresos devengados entre enero y junio del año anterior y rige desde julio de un año hasta junio del siguiente. Los montos y cortes de cada tramo se actualizan junto con el reajuste del Ingreso Mínimo Mensual.',
      },
    ],
    content: `
<p class="article-lead">Quienes administran liquidaciones de sueldo o revisan sus descuentos mes a mes en Chile enfrentan en 2027 un calendario escalonado de ajustes legales: en <strong>enero</strong> llega el reajuste legal del salario mínimo (${ext('https://www.bcn.cl/leychile/navegar?idNorma=1225354', 'norma 21.830')}) junto a la revisión anual de los techos imponibles por parte de la Superintendencia de Pensiones; durante todo el año sigue vigente la <strong>jornada legal de 42 horas semanales</strong> (${ext('https://www.bcn.cl/leychile/navegar?idNorma=1191554', 'Ley N° 21.561')}); y el <strong>1 de agosto de 2027</strong> la cotización patronal de la reforma previsional sube de 3,5% a <strong>4,25%</strong>.</p>

<p>A continuación detallamos qué parámetros están completamente vigentes, cómo se reajustan los que aún esperan resolución en enero–febrero de 2027 y cómo impactan en tres liquidaciones de sueldo reales.</p>

<h2>Mapa de parámetros laborales 2026–2027: vigentes vs pendientes de decreto</h2>

<p>Para evitar errores en planillas de Previred, presupuestos de remuneraciones y cálculos de finiquitos, conviene separar las variables ya cerradas por ley de aquellas que dependen de índices que el INE publicará en enero de 2027.</p>

<table>
  <thead>
    <tr>
      <th>Parámetro laboral / previsional</th>
      <th>Valor vigente verificado (cierre 2026)</th>
      <th>Regla de actualización 2027</th>
      <th>Organismo emisor</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Salario base mínimo (tramo general 18 a 65 años)</td>
      <td><strong>${formatCLP(INGRESO_MINIMO.mensual)}</strong> (vigencia mayo 2026)</td>
      <td>Actualización desde enero 2027 por inflación acumulada mayo–diciembre 2026 (resolución Hacienda primera quincena de enero).</td>
      <td>Ministerio de Hacienda / DT</td>
    </tr>
    <tr>
      <td>Jornada ordinaria máxima (Art. 22 CdT)</td>
      <td><strong>42 horas semanales</strong> (desde 26-04-2026)</td>
      <td>Se mantiene en 42 horas todo 2027; baja a 40 h recién el 26-04-2028.</td>
      <td>Dirección del Trabajo</td>
    </tr>
    <tr>
      <td>Tope imponible AFP, Salud y Mutual</td>
      <td><strong>${TOPE_IMPOSITIVO.afp_salud} UF</strong> (≈ ${formatCLP(TOPE_AFP_CLP)} con UF actual)</td>
      <td>Reajuste anual en UF si la variación real del IRR del INE es positiva (resolución ene–feb 2027).</td>
      <td>Superintendencia de Pensiones</td>
    </tr>
    <tr>
      <td>Tope imponible Seguro de Cesantía (AFC)</td>
      <td><strong>135,2 UF</strong> (≈ ${formatCLP(TOPE_AFC_CLP)} con UF actual)</td>
      <td>Mismo mecanismo anual según variación real del IRR del INE.</td>
      <td>Superintendencia de Pensiones</td>
    </tr>
    <tr>
      <td>Aporte empleador Ley 21.735 (incluye SIS)</td>
      <td><strong>3,5%</strong> (desde 01-08-2026)</td>
      <td>Sube a <strong>${fmtPct(SEGURO_SOCIAL_PREVISIONAL.calendario[2].tasa)}%</strong> desde remuneraciones de agosto de 2027.</td>
      <td>IPS / SP / ChileAtiende</td>
    </tr>
    <tr>
      <td>Tope indemnización años de servicio</td>
      <td><strong>90 UF</strong> mensuales (Art. 172 CdT)</td>
      <td>Fijo en 90 UF por ley; su equivalente en pesos sigue la UF del último día del mes anterior al término.</td>
      <td>Dirección del Trabajo</td>
    </tr>
  </tbody>
</table>

<h2>Tope imponible en 2027: diferencia entre 90 UF (AFP/Salud) y 135,2 UF (AFC)</h2>

<p>El tope imponible fija el techo de remuneración mensual sobre el cual se calculan las cotizaciones obligatorias. Quien gana más que ese techo no paga AFP ni el 7% legal de salud sobre el exceso, pero el impuesto único de segunda categoría sí continúa aplicándose sobre la renta tributable completa. Según la ${ext('https://www.spensiones.cl/portal/institucional/594/w3-article-16921.html', 'Superintendencia de Pensiones')}, existen dos techos distintos que no deben mezclarse:</p>

<ul>
  <li><strong>Techo de AFP, Salud (Fonasa/Isapre), Mutual y Aporte Empleador Ley 21.735:</strong> fijado en <strong>90 UF</strong> desde febrero de 2026 (Resolución Exenta N° 237 SP). Con la UF de referencia vigente (${formatCLP(Math.round(UF.valor))}), el tope equivale a ${formatCLP(TOPE_AFP_CLP)} mensuales. Además, el artículo 172 del Código del Trabajo fija en <strong>90 UF</strong> el tope para calcular indemnizaciones legales por años de servicio (puedes simular tu liquidación final en la <a href="/calculadoras/calculadora-finiquito">calculadora de finiquito</a>).</li>
  <li><strong>Techo del Seguro de Cesantía (AFC):</strong> fijado en <strong>135,2 UF</strong> desde febrero de 2026 (Resolución Exenta N° 236 SP), equivalente hoy a unos ${formatCLP(TOPE_AFC_CLP)} mensuales. Para un trabajador con contrato indefinido que gana sobre 90 UF pero bajo 135,2 UF, su descuento del 0,6% de cesantía sigue creciendo hasta alcanzar el techo AFC.</li>
</ul>

<p>¿Por qué cambia el tope imponible cada enero y febrero? Primero, porque cada mes se multiplica por la UF del último día del mes correspondiente a la remuneración. Segundo, porque en enero la Superintendencia de Pensiones dicta una resolución provisional usando la variación del Índice de Remuneraciones Reales (IRR) publicada por el INE y en febrero confirma el tope definitivo del año. Si el IRR del año anterior resulta negativo, el tope en UF no baja y se conserva el mismo valor del año previo.</p>

<h2>Sueldo Mínimo 2027 y efecto dominó sobre tu liquidación de enero</h2>

<p>El piso remuneracional general vigente desde mayo de 2026 asciende a <strong>${formatCLP(INGRESO_MINIMO.mensual)}</strong>, con escalas diferenciadas de ${formatCLP(INGRESO_MINIMO.menor_18_mayor_65)} para personas trabajadoras fuera de la franja 18–65 años y ${formatCLP(INGRESO_MINIMO.no_remuneracional)} para efectos no remuneracionales. Al comenzar enero de 2027 opera un incremento automático indexado a la inflación acumulada de mayo a diciembre de 2026, cuyo valor exacto en pesos debe oficializar Hacienda dentro de la primera quincena de enero (${ext('https://www.dt.gob.cl/portal/1628/w3-article-60141.html', 'Dirección del Trabajo')}).</p>

<p>Ese decreto no solo mueve el piso salarial de quienes ganan sueldo mínimo; arrastra automáticamente cuatro variables clave en las empresas:</p>

<ol class="steps">
  <li><strong>Tope mensual de gratificación legal (Art. 50 CdT):</strong> corresponde a 4,75 ingresos mínimos mensuales divididos en 12 meses. Con la base vigente de ${formatCLP(INGRESO_MINIMO.mensual)}, el tope mensual llega a ${formatCLP(Math.round((INGRESO_MINIMO.mensual * 4.75) / 12))}. En cuanto salga el decreto de enero 2027, el tope de gratificación subirá en idéntica proporción y beneficiará a trabajadores con sueldos medios que hoy topan ese límite.</li>
  <li><strong>Valor de la hora ordinaria y hora extra con jornada de 42 horas:</strong> bajo la jornada de 42 horas semanales vigente durante todo 2027, el factor de hora extra con recargo del 50% para jornada ordinaria distribuida en 5 o 6 días sube frente al antiguo régimen de 45 horas (puedes comprobar tu recargo exacto en la <a href="/calculadoras/calculadora-horas-extra">calculadora de horas extra</a>).</li>
  <li><strong>Cortes de Fonasa tramos B, C y D:</strong> los límites legales de Fonasa se indexan al IMM (Tramo B hasta 1 IMM; Tramo C hasta 1,46 IMM).</li>
  <li><strong>Pisos de pensión de alimentos y asignación por muerte:</strong> el mínimo alimenticio (40% IMM para un hijo; 30% por hijo desde dos) y el tope de asignación por muerte (3 IMM no remuneracionales) se ajustan al entrar en vigencia el decreto.</li>
</ol>

<h2>Tramos de Asignación Familiar y Subsidio Familiar (SUF) hacia 2027</h2>

<p>La norma 21.830 actualizó igualmente los tramos de Asignación Familiar y Maternal (trabajadores dependientes, independientes cotizantes y pensionados) y el monto del Subsidio Familiar (SUF) a contar de mayo de 2026. La actualización inflacionaria de enero de 2027 vuelve a mover esos valores y topes al publicarse la resolución ministerial correspondiente.</p>

<table>
  <thead>
    <tr>
      <th>Tramo</th>
      <th>Ingreso mensual promedio (base mayo 2026)</th>
      <th>Monto por carga (base mayo 2026)</th>
      <th>Derecho a Bono Marzo 2027</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Tramo A</strong></td>
      <td>Hasta ${formatCLP(ASIGNACION_FAMILIAR_2026.tramoA.ingresoMaximoCLP)}</td>
      <td><strong>${formatCLP(ASIGNACION_FAMILIAR_2026.tramoA.montoPorCargaCLP)}</strong></td>
      <td>Sí (por cada carga acreditada al 31-12-2026)</td>
    </tr>
    <tr>
      <td><strong>Tramo B</strong></td>
      <td>Sobre ${formatCLP(ASIGNACION_FAMILIAR_2026.tramoA.ingresoMaximoCLP)} hasta ${formatCLP(ASIGNACION_FAMILIAR_2026.tramoB.ingresoMaximoCLP)}</td>
      <td><strong>${formatCLP(ASIGNACION_FAMILIAR_2026.tramoB.montoPorCargaCLP)}</strong></td>
      <td>Sí (por cada carga acreditada al 31-12-2026)</td>
    </tr>
    <tr>
      <td><strong>Tramo C</strong></td>
      <td>Sobre ${formatCLP(ASIGNACION_FAMILIAR_2026.tramoB.ingresoMaximoCLP)} hasta ${formatCLP(ASIGNACION_FAMILIAR_2026.tramoC.ingresoMaximoCLP)}</td>
      <td><strong>${formatCLP(ASIGNACION_FAMILIAR_2026.tramoC.montoPorCargaCLP)}</strong></td>
      <td>Sí (por cada carga acreditada al 31-12-2026)</td>
    </tr>
    <tr>
      <td><strong>Tramo D</strong></td>
      <td>Sobre ${formatCLP(ASIGNACION_FAMILIAR_2026.tramoC.ingresoMaximoCLP)}</td>
      <td>$0 (solo reconocimiento sin pago)</td>
      <td>No genera Bono Marzo</td>
    </tr>
    <tr>
      <td><strong>SUF (municipal / automático)</strong></td>
      <td>Hogares RSH ≤ 60% sin previsión dependiente</td>
      <td><strong>${formatCLP(SUBSIDIO_FAMILIAR.montoPorCausanteCLP)}</strong> (${formatCLP(SUBSIDIO_FAMILIAR.montoDiscapacidadCLP)} discapacidad)</td>
      <td>Sí (incluye regla madre SUF)</td>
    </tr>
  </tbody>
</table>

<p>Recuerda que las cargas con discapacidad debidamente certificada por la COMPIN perciben el doble del monto correspondiente a su tramo en Asignación Familiar y en SUF. Además, para trabajadores contratados, el tramo vigente entre julio de 2026 y junio de 2027 depende del promedio mensual de ingresos del primer semestre de 2026; un bono puntual recibido en diciembre de 2026 no altera el tramo vigente hasta la próxima declaración jurada de ingresos de mediados de 2027.</p>

<h2>Tres liquidaciones de ejemplo: cómo operan los descuentos y cargas</h2>

<p>Los ejemplos siguientes se calculan con la función vigente de nuestra <a href="/calculadoras/calculadora-sueldo-liquido">calculadora de sueldo líquido</a> (contrato indefinido, Fonasa 7%, valores vigentes al cierre de 2026) para mostrar la diferencia práctica entre un trabajador con sueldo mínimo, un ingreso medio con cargas y un sueldo sobre el tope imponible.</p>

<div class="numeric-example">
  <h3>Caso 1: Sueldo mínimo base ${formatCLP(INGRESO_MINIMO.mensual)} (AFP Habitat, Fonasa)</h3>
  <p>Descuentos legales aproximados (AFP 11,27%, Salud 7%, AFC 0,6%, Impuesto Único $0): total descuentos ${formatCLP(EJ_LIQ_MINIMO.totalDescuentos)}. <strong>Sueldo líquido base: ${formatCLP(EJ_LIQ_MINIMO.liquido)}</strong>. Si acredita 1 carga en Tramo A, suma ${formatCLP(ASIGNACION_FAMILIAR_2026.tramoA.montoPorCargaCLP)} no imponibles al pago final (total bolsillo ${formatCLP(EJ_LIQ_MINIMO.liquido + ASIGNACION_FAMILIAR_2026.tramoA.montoPorCargaCLP)}). Al dictarse el decreto IMM de enero 2027, el bruto y el líquido subirán en el porcentaje del IPC mayo–dic 2026.</p>
</div>

<div class="numeric-example">
  <h3>Caso 2: Sueldo imponible ${formatCLP(920_000)} con 2 cargas en Tramo B (AFP Modelo, Fonasa)</h3>
  <p>Descuentos legales totales (AFP 10,58%, Salud 7%, AFC 0,6%, tributo mensual de segunda categoría ${formatCLP(EJ_LIQ_MEDIO.descuentos.impuesto)}): ${formatCLP(EJ_LIQ_MEDIO.totalDescuentos)}. <strong>Sueldo líquido: ${formatCLP(EJ_LIQ_MEDIO.liquido)}</strong>. Al sumar 2 cargas en Tramo B (${formatCLP(ASIGNACION_FAMILIAR_2026.tramoB.montoPorCargaCLP * 2)}), el monto efectivo recibido llega a <strong>${formatCLP(EJ_LIQ_MEDIO.liquido + ASIGNACION_FAMILIAR_2026.tramoB.montoPorCargaCLP * 2)}</strong>. Además, esas dos cargas acreditadas al 31-12-2026 habilitan dos aportes en la Nómina 3 del Bono Marzo 2027.</p>
</div>

<div class="numeric-example">
  <h3>Caso 3: Sueldo bruto ${formatCLP(4_200_000)} sobre el tope imponible de 90 UF (AFP Uno, Fonasa)</h3>
  <p>Como el sueldo supera el tope imponible de 90 UF (${formatCLP(TOPE_AFP_CLP)}), los descuentos de AFP y Salud se calculan únicamente hasta ese tope y no sobre los ${formatCLP(4_200_000)} completos, mientras que el Seguro de Cesantía (0,6%) sí se aplica sobre el bruto completo por estar bajo las 135,2 UF (${formatCLP(TOPE_AFC_CLP)}). El tributo mensual de segunda categoría (${formatCLP(EJ_LIQ_ALTO.descuentos.impuesto)}) grava toda la renta tributable tras restar cotizaciones: total descuentos ${formatCLP(EJ_LIQ_ALTO.totalDescuentos)}, dejando un <strong>sueldo líquido de ${formatCLP(EJ_LIQ_ALTO.liquido)}</strong>. Con este nivel de renta el trabajador queda en Tramo D ($0 de Asignación Familiar).</p>
</div>

<h2>Aumento de cotización del empleador en agosto de 2027 (Ley 21.735)</h2>

<p>Para pymes, áreas de recursos humanos y departamentos de finanzas, 2027 trae un cambio directo en el costo empresa a partir de las remuneraciones devengadas en <strong>agosto de 2027</strong>. Conforme al cronograma de la Reforma de Pensiones publicado en ${ext('https://www.chileatiende.gob.cl/fichas/130987-aportes-del-empleador-al-sistema-de-pensiones', 'ChileAtiende')}, la cotización de cargo exclusivo del empleador —que no se descuenta del sueldo líquido del trabajador— avanza desde <strong>3,5%</strong> (vigente desde agosto de 2026, con el SIS integrado dentro del Seguro Social) hasta <strong>4,25%</strong> en agosto de 2027, continuando su escala gradual hasta alcanzar 8,5% en agosto de 2033.</p>

<p>En una nómina de 10 trabajadores con remuneración imponible promedio de ${formatCLP(900_000)}, ese salto de 0,75 puntos porcentuales representa ${formatCLP(67_500)} mensuales adicionales de costo patronal a partir de agosto de 2027 (${formatCLP(337_500)} entre agosto y diciembre), monto que conviene incorporar desde enero en el presupuesto anual de la empresa.</p>

<h2>Checklist práctico para enero y febrero de 2027</h2>

<ul>
  <li><strong>Empresas y contadores:</strong> revisar el Diario Oficial en la primera quincena de enero de 2027 por la resolución salarial (norma 21.830), actualizar parámetros de Previred en febrero cuando la Superintendencia de Pensiones confirme el tope imponible 2027 en UF y reliquidar diferencias si la planilla de enero cerró antes de su publicación.</li>
  <li><strong>Trabajadores con cargas familiares:</strong> comprobar en la liquidación de diciembre de 2026 que las asignaciones familiares aparezcan pagadas para asegurar la inclusión automática en la Nómina 3 del <a href="/bonos-2027/bono-marzo-2027">Bono Marzo 2027</a>.</li>
  <li><strong>Trabajadores próximos a finiquito o cambio de empleo:</strong> confirmar la base imponible con tope 90 UF del mes anterior al término del contrato y verificar feriados proporcionales usando nuestra <a href="/calculadoras/calculadora-finiquito">calculadora de finiquito</a> y el calendario laboral de <a href="/mes/enero-2027">enero 2027</a>.</li>
</ul>
`,
  },
];
