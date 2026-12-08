// ============================================
// Camino 2 — Ola 4: 3 Guías Pillar 2027
// 1. SENCE 2027: Franquicia Tributaria (Ley 21.850), cursos gratis y subsidios
// 2. Empleos Públicos y Escala Única de Sueldos (EUS) Chile 2027
// 3. CONAF 2027: Parques Nacionales (pasesparques.cl) y Brigadistas Forestales
// Fecha editorial: 2026-12-08.
// ============================================

import type { Guia } from './guias';
import { formatCLP, formatUTM } from '@/lib/formatters';
import {
  calcularTopeAnualFranquicia,
  simularFranquiciaSence,
} from '@/lib/sence/franquicia-tributaria';
import { simularRemuneracionEus } from '@/lib/empleo/eus';
import {
  CARGOS_BRIGADISTA_CONAF,
  PARQUES_CONAF,
  simularSueldoBrigadistaConaf,
} from '@/lib/conaf/pases-parques';
import { JORNADA_LEGAL, UTM } from '@/lib/values/constants';

const PUBLISHED = '2026-12-08';
const UPDATED = '2026-12-08';

const ext = (label: string, url: string) =>
  `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;

// ============================================
// Cálculos dinámicos verificados — Guía 1 (SENCE)
// ============================================

const SENCE_TOPE_7_CLP = Math.round(7 * UTM.valor);
const SENCE_TOPE_9_CLP = Math.round(9 * UTM.valor);
const SENCE_PISO_35_CLP = Math.round(35 * UTM.valor);
const SENCE_CORTE_45_CLP = Math.round(45 * UTM.valor);
const SENCE_CORTE_900_CLP = Math.round(900 * UTM.valor);
const SENCE_RENTA_25_CLP = Math.round(25 * UTM.valor);
const SENCE_RENTA_50_CLP = Math.round(50 * UTM.valor);

const EJ_TALLER_CONCE = simularFranquiciaSence({
  planillaAnualImponibleCLP: Math.round(160 * UTM.valor),
  rentaMensualTrabajadorCLP: 920_000,
  costoCursoPorTrabajadorCLP: 180_000,
  cantidadTrabajadores: 3,
});

const EJ_LOGISTICA_ANTOF = simularFranquiciaSence({
  planillaAnualImponibleCLP: Math.round(1_400 * UTM.valor),
  rentaMensualTrabajadorCLP: 1_250_000,
  costoCursoPorTrabajadorCLP: 220_000,
  cantidadTrabajadores: 8,
});

const EJ_PANADERIA_TEMUCO = simularFranquiciaSence({
  planillaAnualImponibleCLP: Math.round(28 * UTM.valor),
  rentaMensualTrabajadorCLP: 620_000,
  costoCursoPorTrabajadorCLP: 150_000,
  cantidadTrabajadores: 2,
});

const FILAS_TOPES_SENCE_GUIA = [30, 40, 120, 900, 1_500, 4_000]
  .map((utms) => {
    const t = calcularTopeAnualFranquicia(utms * UTM.valor, UTM.valor);
    return `<tr><td>${utms.toLocaleString('es-CL')} UTM (${formatCLP(t.planillaAnualCLP)})</td><td>${formatUTM(t.topeAnteriorUTM)} (${formatCLP(t.topeAnteriorCLP)})</td><td><strong>${formatUTM(t.topeLey21850UTM)} (${formatCLP(t.topeLey21850CLP)})</strong></td><td>${formatCLP(t.diferenciaTopeCLP)}</td></tr>`;
  })
  .join('');

// ============================================
// Cálculos dinámicos verificados — Guía 2 (EUS)
// ============================================

const EJ_EUS_VALPO = simularRemuneracionEus({
  modoEntrada: 'desglose_componentes',
  grado: 11,
  estamento: 'profesionales',
  sueldoBaseCLP: 510_000,
  asignacionProfesionalCLP: 495_000,
  modernizacionTrimestralCLP: 1_050_000,
  asignacionAntiguedadBieniosCLP: 20_400,
  asignacionZonaCLP: 0,
  otrasAsignacionesCLP: 145_000,
  reajusteTramo1Pct: 2.3,
  reajusteTramo2Pct: 2.3,
  afp: 'habitat',
  saludTipo: 'fonasa',
});

const EJ_EUS_AYSEN = simularRemuneracionEus({
  modoEntrada: 'desglose_componentes',
  grado: 15,
  estamento: 'tecnicos',
  sueldoBaseCLP: 390_000,
  asignacionProfesionalCLP: 0,
  modernizacionTrimestralCLP: 660_000,
  asignacionAntiguedadBieniosCLP: 15_600,
  asignacionZonaCLP: 312_000,
  otrasAsignacionesCLP: 210_000,
  reajusteTramo1Pct: 2.3,
  reajusteTramo2Pct: 2.3,
  afp: 'modelo',
  saludTipo: 'fonasa',
});

const EJ_EUS_ADP = simularRemuneracionEus({
  modoEntrada: 'bruto_publicado',
  grado: 4,
  estamento: 'directivos',
  rentaBrutaPublicadaCLP: 4_200_000,
  reajusteTramo1Pct: 2.3,
  reajusteTramo2Pct: 2.3,
  afp: 'uno',
  saludTipo: 'fonasa',
});

// ============================================
// Cálculos dinámicos verificados — Guía 3 (CONAF)
// ============================================

const EJ_BRIG_CUADRILLA = simularSueldoBrigadistaConaf({
  cargo: 'jefe_cuadrilla',
  sueldoBaseCLP: 670_000,
  horasExtraMes: 36,
  jornadaSemanal: JORNADA_LEGAL.actual as 40 | 42 | 44 | 45,
  bonosTurnosOtrosCLP: 45_000,
  afp: 'uno',
  saludTipo: 'fonasa',
});

const EJ_BRIG_JEFE = simularSueldoBrigadistaConaf({
  cargo: 'jefe_brigada',
  sueldoBaseCLP: 770_000,
  horasExtraMes: 42,
  jornadaSemanal: JORNADA_LEGAL.actual as 40 | 42 | 44 | 45,
  bonosTurnosOtrosCLP: 60_000,
  afp: 'habitat',
  saludTipo: 'fonasa',
});

const FILAS_PARQUES_RESUMEN = PARQUES_CONAF.filter((p) =>
  ['lauca', 'bosque-fray-jorge', 'rio-clarillo', 'conguillio', 'queulat', 'torres-del-paine'].includes(
    p.slug,
  ),
)
  .map(
    (p) =>
      `<tr><td><strong>${p.nombre}</strong></td><td>${p.region}</td><td>${p.atractivosPrincipales.slice(0, 2).join(', ')}</td><td>${p.exigenciasEspeciales}</td></tr>`,
  )
  .join('');

const FILAS_CARGOS_BRIG = CARGOS_BRIGADISTA_CONAF.map((c) => {
  const sim = simularSueldoBrigadistaConaf({
    cargo: c.id,
    horasExtraMes: 28,
    jornadaSemanal: JORNADA_LEGAL.actual as 40 | 42 | 44 | 45,
    afp: 'uno',
    saludTipo: 'fonasa',
  });
  return `<tr><td><strong>${c.nombre}</strong></td><td>${c.rangoTexto}</td><td>${formatCLP(sim.valorHoraExtraCLP)}</td><td>${formatCLP(sim.brutoMensualEstimadoCLP)}</td><td>${formatCLP(sim.liquidoMensualEstimadoCLP)}</td></tr>`;
}).join('');

export const GUIAS_CAMINO2_OLA4: Guia[] = [
  // ============================================
  // GUÍA 1: SENCE 2027
  // ============================================
  {
    slug: 'sence-2027-franquicia-tributaria-cursos-subsidios',
    title: 'SENCE 2027: Franquicia Ley 21.850 y cursos',
    intent:
      '¿Cómo opera el nuevo sistema SENCE en 2027 con la reforma de la Ley N° 21.850, qué topes y copagos rigen para empresas y qué alternativas gratuitas o subsidios laborales existen?',
    description:
      'Guía maestra de SENCE 2027: cambios de la Ley N° 21.850 en Franquicia Tributaria, copago mínimo del 20%, cursos gratuitos Despega Mipe y Talento Digital, y subsidios BTM, SEJ y SUE.',
    category: 'laboral',
    categoryLabel: 'Laboral',
    keywords: [
      'sence 2027',
      'franquicia tributaria sence ley 21850',
      'copago obligatorio sence 20 por ciento',
      'cursos sence gratis 2027',
      'despega mipe 2027',
      'talento digital sence 2027',
      'subsidio unificado empleo sence',
    ],
    publishedAt: PUBLISHED,
    updatedAt: UPDATED,
    readingTime: 11,
    relatedCalculators: [
      'calculadora-bono-mujer-trabajadora',
      'calculadora-subsidio-unificado-empleo',
      'calculadora-costo-empleado-pyme',
      'calculadora-utm-clp',
      'calculadora-operacion-renta',
    ],
    relatedArticles: [
      'franquicia-tributaria-sence-ley-21850-2027',
      'cursos-sence-gratis-despega-mipe-talento-digital-2027',
    ],
    sources: [
      { label: 'SENCE · Servicio Nacional de Capacitación y Empleo', url: 'https://www.sence.gob.cl/' },
      { label: 'SII · Crédito por gastos de capacitación', url: 'https://www.sii.cl/' },
      { label: 'BCN · Ley N° 21.850 (Reforma Franquicia SENCE)', url: 'https://www.bcn.cl/leychile/navegar?idNorma=1229250' },
      { label: 'BCN · Ley 19.518 Estatuto de Capacitación y Empleo', url: 'https://www.bcn.cl/leychile/navegar?idNorma=76201' },
      { label: 'ChileAtiende · Subsidios al Empleo SENCE', url: 'https://www.chileatiende.gob.cl/' },
      { label: 'Talento Digital para Chile', url: 'https://www.talentodigitalparachile.cl/' },
    ],
    sections: [
      {
        id: 'arquitectura-sence-2027',
        title: 'Arquitectura de SENCE 2027: tres carriles distintos para empresas y trabajadores',
        level: 2,
        html: `<p>El Servicio Nacional de Capacitación y Empleo (${ext('sence.gob.cl', 'https://www.sence.gob.cl/')}) concentra tres líneas de políticas públicas que suelen confundirse al planificar el año laboral: el incentivo tributario para empresas regulado por la ${ext('Ley N° 19.518', 'https://www.bcn.cl/leychile/navegar?idNorma=76201')} y modificado por la <strong>Ley N° 21.850</strong>, los programas de formación sin costo para personas y microempresas, y las transferencias directas a remuneraciones formales como BTM, SEJ y el Subsidio Unificado al Empleo (Ley N° 21.808).</p>
<p>Distinguir cuál carril aplica evita errores costosos. Una empresa que no alcanza el piso legal de planilla de remuneraciones imponibles pierde tiempo cotizando cursos con código SENCE cuando podría capacitar gratis a su equipo mediante <strong>Despega Mipe</strong>. A la inversa, una compañía mediana que presupuesta el 100% de recuperación fiscal bajo reglas antiguas sufrirá un descuadre de caja en la Operación Renta ante el ${ext('Servicio de Impuestos Internos (SII)', 'https://www.sii.cl/')} al enfrentar el nuevo copago obligatorio del 20%.</p>
<aside class="callout callout--legal"><strong>Marco legal vigente desde 2027:</strong> La Ley N° 21.850 introduce dos ajustes estructurales en la Franquicia Tributaria de Capacitación: reduce el porcentaje tope de la planilla anual de 1,0% a <strong>0,7%</strong> para empresas sobre 900 UTM y rebaja el techo de cobertura del tramo de menores rentas desde 100% a <strong>80%</strong>, creando un copago patronal mínimo irrenunciable de 20%.</aside>
<p>Para estimar inmediatamente el impacto en tu empresa o elegir tu ruta de formación, puedes abrir el <a href="/sence">hub SENCE 2027</a> o ejecutar directamente nuestra <a href="/sence/franquicia-tributaria">calculadora de Franquicia Tributaria Ley 21.850</a>.</p>`,
      },
      {
        id: 'reforma-ley-21850-topes',
        title: 'Topes anuales por tamaño de planilla: qué se mantiene y qué baja con la Ley N° 21.850',
        level: 2,
        html: `<p>El crédito máximo que un contribuyente de Primera Categoría puede imputar en un año calendario depende de la suma anual de remuneraciones imponibles pagadas a su dotación, expresada en Unidades Tributarias Mensuales (UTM). Con la UTM referencial vigente en nuestro sistema de <strong>${formatCLP(UTM.valor)}</strong> (observada el ${UTM.fecha_actualizacion}), los umbrales legales quedan estructurados en cuatro tramos.</p>
<p>Primero, las firmas con planilla anual inferior a <strong>35 UTM</strong> (${formatCLP(SENCE_PISO_35_CLP)}) tienen derecho igual a cero en franquicia tributaria. Segundo, aquellas ubicadas desde <strong>35 UTM</strong> y bajo <strong>45 UTM</strong> (${formatCLP(SENCE_CORTE_45_CLP)}) conservan un tope fijo de <strong>7 UTM anuales</strong> (${formatCLP(SENCE_TOPE_7_CLP)}). Tercero, el amplio universo pyme con planilla entre <strong>45 UTM y 900 UTM</strong> (hasta ${formatCLP(SENCE_CORTE_900_CLP)}) mantiene su techo fijo de <strong>9 UTM anuales</strong> (${formatCLP(SENCE_TOPE_9_CLP)}).</p>
<p>El recorte directo sobre el tope recae en las organizaciones cuya planilla anual imponible supera las <strong>900 UTM</strong>. Bajo la regla histórica aplicable hasta 2026 podían imputar hasta el 1,0% de su masa salarial imponible; a partir de 2027 la Ley N° 21.850 fija ese techo en <strong>0,7%</strong>, lo que representa una disminución relativa de 30% en el cupo tributario anual disponible para empresas medianas y grandes.</p>
<div class="table-responsive"><table><thead><tr><th>Planilla anual imponible (UTM / CLP ref.)</th><th>Tope esquema anterior (hasta 2026)</th><th>Tope reforma Ley N° 21.850 (2027)</th><th>Variación del tope anual</th></tr></thead><tbody>${FILAS_TOPES_SENCE_GUIA}</tbody></table></div>
<p>Quienes se ubican justo por encima de 900 UTM (sobre 900 y hasta 1.285,7 UTM) deben prestar atención especial al cierre de planilla y a la circular operativa del SII y SENCE, pues el 0,7% aritmético en esa franja estrecha arroja un resultado menor a 9 UTM. Para proyectar tu masa imponible real del ejercicio, cruza tus dotaciones en la <a href="/calculadoras/calculadora-costo-empleado-pyme">calculadora de costo de empleado pyme</a>.</p>`,
      },
      {
        id: 'cobertura-copago-prohibicion',
        title: 'Tramos de renta del trabajador, copago del 20% y prohibición de descuento salarial',
        level: 2,
        html: `<p>El segundo filtro actúa curso por curso sobre cada participante según su remuneración bruta imponible mensual medida en UTM. Antes de la reforma, las empresas recuperaban el 100% del valor hora SENCE cuando el trabajador ganaba hasta 25 UTM (${formatCLP(SENCE_RENTA_25_CLP)}). Desde 2027 la Ley N° 21.850 fija un máximo de <strong>80% de cobertura tributaria</strong> para ese primer segmento, obligando al empleador a cofinanciar al menos el <strong>20%</strong> restante.</p>
<p>Los tramos superiores no cambian porcentualmente: entre más de 25 UTM y hasta 50 UTM (${formatCLP(SENCE_RENTA_50_CLP)}) la cobertura sigue en <strong>50%</strong> (50% copago patronal), mientras que para remuneraciones sobre 50 UTM el beneficio permanece en <strong>15%</strong> (85% copago patronal). Esta arquitectura busca que toda compañía evalúe la pertinencia productiva de cada curso al comprometer caja propia en todos los niveles salariales.</p>
<div class="numeric-example">
<h3>Tres casos reales comparados con UTM ${formatCLP(UTM.valor)}</h3>
<ul>
<li><strong>Taller metalmecánico en Concepción (planilla 160 UTM, 3 trabajadores con renta $920.000, cursos de $180.000 c/u = $540.000):</strong> Mantiene tope anual de 9 UTM (${formatCLP(EJ_TALLER_CONCE.ley21850.topeAnualCLP)}). Antes recuperaba ${formatCLP(EJ_TALLER_CONCE.regimenAnterior.ahorroTributarioEfectivoCLP)} con copago $0. Bajo Ley 21.850 el crédito baja a <strong>${formatCLP(EJ_TALLER_CONCE.ley21850.ahorroTributarioEfectivoCLP)}</strong> y la empresa asume un copago obligatorio de <strong>${formatCLP(EJ_TALLER_CONCE.ley21850.copagoEmpresaTotalCLP)}</strong>.</li>
<li><strong>Operadora logística en Antofagasta (planilla 1.400 UTM, 8 operarios con renta $1.250.000, cursos de $220.000 c/u = $1.760.000):</strong> Su tope anual cae de ${formatCLP(EJ_LOGISTICA_ANTOF.regimenAnterior.topeAnualCLP)} (1,0%) a <strong>${formatCLP(EJ_LOGISTICA_ANTOF.ley21850.topeAnualCLP)}</strong> (0,7%). Aunque el 80% de los cursos suma ${formatCLP(EJ_LOGISTICA_ANTOF.ley21850.creditoBrutoTotalCLP)}, el techo anual limita el ahorro efectivo a <strong>${formatCLP(EJ_LOGISTICA_ANTOF.ley21850.ahorroTributarioEfectivoCLP)}</strong>, elevando el desembolso neto de la empresa a <strong>${formatCLP(EJ_LOGISTICA_ANTOF.ley21850.copagoEmpresaTotalCLP)}</strong>.</li>
<li><strong>Panadería en Temuco (planilla 28 UTM, 2 trabajadores):</strong> Al ubicarse bajo 35 UTM su crédito tributario es <strong>${formatCLP(EJ_PANADERIA_TEMUCO.ley21850.ahorroTributarioEfectivoCLP)}</strong>. Su alternativa correcta no es la franquicia, sino postular gratis a Despega Mipe.</li>
</ul>
</div>
<p>Una regla legal irrenunciable protege a las personas trabajadoras: <strong>está estrictamente prohibido trasladar el copago al trabajador</strong>. Ningún empleador puede descontar ese 20%, 50% u 85% por liquidación, exigir pagarés, ni condicionar el pago de bonos a la devolución del curso. Hacerlo vulnera la normativa laboral fiscalizable por la ${ext('Dirección del Trabajo', 'https://www.dt.gob.cl/')} y expone a la empresa al rechazo íntegro de la franquicia y a sanciones tributarias.</p>`,
      },
      {
        id: 'flujo-operativo-otic-asistencia',
        title: 'Flujo operativo ante OTEC, OTIC, asistencia digital y Operación Renta SII',
        level: 2,
        html: `<p>Para que el gasto no sea objetado en abril durante la Operación Renta, la empresa debe cuidar cinco hitos técnicos desde la inscripción hasta la declaración jurada. Primero, verificar su condición tributaria: solo acceden contribuyentes de Primera Categoría con <strong>cotizaciones previsionales y de seguridad social pagadas al día</strong>. Una laguna impaga o deuda declarada y no pagada en Previred bloquea la liquidación del beneficio.</p>
<p>Segundo, elegir modalidad directa o intermediada. En gestión directa la empresa contrata directamente a un Organismo Técnico de Capacitación (OTEC) con curso inscrito y código SENCE vigente, comunicando la acción en el portal antes del inicio. En gestión intermediada realiza un aporte a un Organismo Técnico Intermedio para Capacitación (OTIC), el cual administra cuentas de capacitación, coordina OTEC y entrega certificados anuales de aportes (cobrando una comisión regulada sobre el aporte).</p>
<p>Tercero, vigilar el <strong>registro digital de asistencia en tiempo real</strong>. Los libros de papel quedaron obsoletos: SENCE exige marcación biométrica o autenticación con ClaveÚnica en plataformas e-learning integradas, exigiendo el cumplimiento del porcentaje mínimo de asistencia del curso (habitualmente 75% en modalidad presencial/sincrónica o finalización validada en asincrónica). Si un trabajador no registra salida o abandona la capacitación, la empresa pierde el crédito asociado a ese cupo.</p>
<p>Cuarto, pagar las facturas dentro del ejercicio comercial correspondiente y obtener la liquidación aprobada por SENCE antes de presentar la declaración anual de renta. Quinto, reflejar correctamente el crédito y el copago como gasto en el Formulario 22 del SII, distinguiendo entre el tramo recuperable vía franquicia y el remanente no imputable cuando el gasto supera el tope anual. Puedes revisar plazos tributarios del año en nuestra <a href="/calculadoras/calculadora-operacion-renta">calculadora de Operación Renta</a>.</p>`,
      },
      {
        id: 'cursos-gratuitos-despega-talento',
        title: 'Programas 100% gratuitos SENCE 2027: Despega Mipe y Talento Digital',
        level: 2,
        html: `<p>Cuando no existe cupo de franquicia tributaria o cuando una persona busca reinventarse laboralmente por cuenta propia, SENCE ejecuta convocatorias financiadas directamente con presupuesto público. Dos líneas concentran la mayor demanda práctica en 2027 por su pertinencia comercial y salarial.</p>
<p><strong>Despega Mipe</strong> atiende a dueños, socios, representantes legales y trabajadores de micro y pequeñas empresas formalizadas (ventas anuales hasta 25.000 UF según tramos del Ministerio de Economía). Sus cursos —con fuerte despliegue en modalidad e-learning para compatibilizar horarios comerciales— cubren <strong>marketing digital, finanzas para pymes, contabilidad práctica, comercio electrónico (e-commerce) y ofimática aplicada</strong>. No exige cofinanciamiento ni planilla mínima en UTM y se postula con ClaveÚnica desde el portal institucional.</p>
<p><strong>Talento Digital para Chile</strong> (en sus vías Reinvéntate y Trainee, coordinada en ${ext('talentodigitalparachile.cl', 'https://www.talentodigitalparachile.cl/')}) ofrece becas 100% gratuitas tipo bootcamp intensivo en <strong>programación full stack, ciencia y análisis de datos, ciberseguridad y desarrollo de software</strong>. A diferencia de cursos breves introductorios, exige aprobar evaluaciones de diagnóstico y dedicar varias horas diarias durante meses; a cambio incorpora <strong>subsidio de conectividad o avance</strong> y <strong>apoyo económico para cuidado de dependientes</strong> en las convocatorias que contemplan esos complementos, reduciendo la deserción de jefas de hogar y personas cesantes.</p>
<p>Explora el detalle operativo de requisitos y postulación en nuestra página de <a href="/empleo-chile/cursos-sence-gratis">cursos SENCE gratis 2027</a>.</p>`,
      },
      {
        id: 'subsidios-laborales-btm-sej-sue',
        title: 'Subsidios laborales SENCE: BTM, SEJ y transición al Subsidio Unificado al Empleo',
        level: 2,
        html: `<p>Además de capacitación, SENCE administra las bonificaciones que complementan el salario formal de personas pertenecientes a hogares del 40% más vulnerable del Registro Social de Hogares (RSH). Históricamente operaron por separado el <strong>Bono al Trabajo de la Mujer (BTM)</strong> para trabajadoras de 25 a 59 años y el <strong>Subsidio al Empleo Joven (SEJ)</strong> para trabajadores de 18 a 24 años, con opción de pago mensual (anticipo sujeto a reliquidación anual) o pago anual único en agosto.</p>
<p>Con la entrada en vigencia gradual de la <strong>Ley N° 21.808</strong>, el país transita hacia el <strong>Subsidio Unificado al Empleo (SUE)</strong>, diseñado para integrar estos incentivos bajo reglas más previsibles para trabajador y empleador, evitando el castigo por devoluciones bruscas al cambiar de tramo salarial. Quienes ya perciben BTM o SEJ deben revisar en ${ext('ChileAtiende', 'https://www.chileatiende.gob.cl/')} y en su expediente SENCE las reglas de transición y la modalidad de pago elegida.</p>
<p>Para verificar montos referenciales según tus remuneraciones formales, utiliza nuestra <a href="/calculadoras/calculadora-bono-mujer-trabajadora">calculadora de Bono al Trabajo de la Mujer (BTM)</a> y la <a href="/calculadoras/calculadora-subsidio-unificado-empleo">calculadora del Subsidio Unificado al Empleo</a>. Si estás evaluando además un cambio de trabajo hacia el sector estatal o necesitas revisar tu finiquito previo, continúa en el <a href="/empleo-chile">hub de Empleo Chile 2027</a>.</p>`,
      },
      {
        id: 'casos-borde-fiscalizacion-sence',
        title: 'Casos borde y errores frecuentes que rechazan el crédito tributario en el SII',
        level: 2,
        html: `<p>En la práctica contable chilena, perder la Franquicia Tributaria suele deberse a fallas administrativas evitables y no a errores en la tabla de UTM. El primer caso borde aparece con los <strong>socios o dueños que figuran en planilla</strong>: para imputar cursos a su nombre deben percibir sueldo empresarial debidamente cotizado y cumplir con los topes imponibles y límites de remuneración vigentes en el SII.</p>
<p>Un segundo punto crítico son los <strong>cursos precontrato y postcontrato</strong>. La Ley N° 19.518 autoriza capacitar personas antes de firmar contrato de trabajo (mediante contrato de capacitación por un máximo legal acotado y sin generar relación laboral previa) o después del término de la relación laboral dentro de los plazos legales, siempre que exista una comunicación formal previa en el sistema SENCE. Sin inscripción previa a la fecha de inicio de clases, el gasto queda automáticamente fuera de franquicia.</p>
<p>Finalmente, las empresas que utilizan intermediación de un OTIC deben revisar la fecha límite de aporte anual (31 de diciembre) y los plazos de uso de excedentes en el ejercicio siguiente. Si el curso termina en enero del año posterior, la imputación tributaria sigue las reglas de devengo parcial o total fijadas por el SII para cursos interanuales, por lo que conviene cerrar la calendarización de la OTEC antes de la segunda quincena de noviembre.</p>`,
      },
    ],
  },

  // ============================================
  // GUÍA 2: EMPLEOS PÚBLICOS Y EUS 2027
  // ============================================
  {
    slug: 'empleos-publicos-escala-unica-sueldos-chile-2027',
    title: 'Empleos Públicos y Escala Única EUS 2027',
    intent:
      '¿Cómo funcionan los grados 1 al 28 de la Escala Única de Sueldos (EUS), por qué dos cargos con el mismo grado pagan distinto y cómo postular en empleospublicos.cl en 2027?',
    description:
      'Guía de referencia sobre Empleos Públicos y Escala Única de Sueldos (DL 249 / Dipres) en Chile 2027: estamentos, asignaciones, reajuste escalonado, BNE, AFC y derechos laborales.',
    category: 'laboral',
    categoryLabel: 'Laboral',
    keywords: [
      'escala unica de sueldos chile 2027',
      'grados eus chile 1 al 28',
      'empleos publicos chile 2027',
      'sueldo grado 10 contrata chile',
      'asignacion de modernizacion pmg',
      'reajuste sector publico 2027',
      'alta direccion publica adp',
    ],
    publishedAt: PUBLISHED,
    updatedAt: UPDATED,
    readingTime: 11,
    relatedCalculators: [
      'calculadora-sueldo-liquido',
      'calculadora-finiquito',
      'calculadora-vacaciones-proporcionales',
      'calculadora-seguro-cesantia',
      'calculadora-boleta-honorarios',
    ],
    relatedArticles: ['como-postular-empleos-publicos-chile-2027'],
    sources: [
      { label: 'Portal Empleos Públicos · Servicio Civil', url: 'https://www.empleospublicos.cl/' },
      { label: 'Dirección Nacional del Servicio Civil', url: 'https://www.serviciocivil.cl/' },
      { label: 'DIPRES · Dirección de Presupuestos', url: 'https://www.dipres.gob.cl/' },
      { label: 'Ministerio de Hacienda', url: 'https://www.hacienda.cl/' },
      { label: 'BCN · Decreto Ley N° 249 (Escala Única de Sueldos)', url: 'https://www.bcn.cl/leychile/navegar?idNorma=5904' },
      { label: 'Bolsa Nacional de Empleo (BNE)', url: 'https://www.bne.cl/' },
      { label: 'AFC Chile · Seguro de Cesantía', url: 'https://www.afc.cl/' },
    ],
    sections: [
      {
        id: 'modalidades-contratacion-estado',
        title: 'Planta, contrata, honorarios y Alta Dirección Pública: diferencias contractuales',
        level: 2,
        html: `<p>Trabajar para el Estado de Chile no responde a un único contrato laboral. El portal centralizado ${ext('empleospublicos.cl', 'https://www.empleospublicos.cl/')}, administrado por la ${ext('Dirección Nacional del Servicio Civil', 'https://www.serviciocivil.cl/')}, agrupa llamados de distinta naturaleza jurídica cuyas reglas de estabilidad, descuentos previsionales y término de funciones difieren radicalmente.</p>
<p>Los cargos de <strong>planta</strong> forman parte de la dotación permanente fijada por ley para cada ministerio o servicio; el ingreso ocurre mediante concurso público formal y otorgan estabilidad titular bajo el Estatuto Administrativo (Ley N° 18.834). Los empleos a <strong>contrata</strong>, que representan la mayor proporción de avisos abiertos, se asimilan a un grado de la Escala Única de Sueldos y rigen transitoriamente hasta el 31 de diciembre de cada año, renovándose anualmente según evaluación de desempeño y presupuesto del servicio.</p>
<p>En paralelo existen los concursos de <strong>Alta Dirección Pública (ADP)</strong> para jefes de servicio (primer nivel jerárquico) y cargos directivos de segundo nivel, seleccionados mediante nóminas concursales supervisadas por el Consejo de Alta Dirección Pública. Por último, la contratación a <strong>honorarios</strong> se rige por el Código Civil mediante boletas sujetas a la retención legal del SII (16,0% en 2027 según Ley 21.133), sin grado EUS formal aunque muchas veces referenciada a uno; puedes proyectar ese régimen en nuestra <a href="/calculadoras/calculadora-boleta-honorarios">calculadora de boleta de honorarios</a>.</p>
<aside class="callout callout--legal"><strong>Diferencia clave en descuentos legales:</strong> Quienes ingresan a planta o contrata bajo Estatuto Administrativo cotizan AFP, salud (Fonasa o Isapre) e Impuesto Único de Segunda Categoría, pero <strong>no cotizan el 0,6% de Seguro de Cesantía</strong> (Ley N° 19.728 excluye a funcionarios públicos estatutarios). Quienes trabajan bajo Código del Trabajo en organismos específicos sí cotizan AFC.</aside>`,
      },
      {
        id: 'mapa-estamentos-grados-eus',
        title: 'Estamentos y grados 1 al 28 del Decreto Ley N° 249',
        level: 2,
        html: `<p>La Escala Única de Sueldos creada por el ${ext('Decreto Ley N° 249', 'https://www.bcn.cl/leychile/navegar?idNorma=5904')} y actualizada anualmente en las tablas de la ${ext('Dirección de Presupuestos (DIPRES)', 'https://www.dipres.gob.cl/')} ordena las remuneraciones del gobierno central del <strong>grado 1</strong> (nivel superior de jefatura) al <strong>grado 28</strong> (nivel base operativo). A menor número de grado corresponde una remuneración base más alta.</p>
<div class="table-responsive"><table><thead><tr><th>Estamento referencial</th><th>Rango habitual de grados</th><th>Perfil de formación típico</th><th>Observación práctica en concursos</th></tr></thead><tbody><tr><td><strong>Directivos / Jefes de Servicio</strong></td><td>Grados 1 a 9</td><td>Título profesional + experiencia directiva acreditada</td><td>Incluye jefaturas de división y concursos ADP con convenios de desempeño.</td></tr><tr><td><strong>Profesionales</strong></td><td>Grados 4 a 18</td><td>Título profesional universitario (8 o 10 semestres)</td><td>Los grados 12 a 16 concentran ingresos iniciales; grados 6 a 10 exigen experiencia especializada.</td></tr><tr><td><strong>Técnicos</strong></td><td>Grados 9 a 24</td><td>Título técnico nivel superior (CFT/IP) o medio</td><td>Frecuente en áreas de soporte TI, contabilidad gubernamental, salud y terreno.</td></tr><tr><td><strong>Administrativos</strong></td><td>Grados 10 a 25</td><td>Licencia de enseñanza media completa</td><td>Atención ciudadana, gestión documental, oficina de partes y soporte interno.</td></tr><tr><td><strong>Auxiliares</strong></td><td>Grados 18 a 28</td><td>Educación media o requisitos de oficio / licencia conducir</td><td>Conducción institucional, estafetas, mantención y apoyo logístico.</td></tr></tbody></table></div>
<p>Revisa la lista grado por grado y verifica la compatibilidad de tu estamento en la página interactiva de <a href="/empleo-chile/escala-unica-sueldos">Escala Única de Sueldos (EUS) 2027</a>.</p>`,
      },
      {
        id: 'componentes-asignaciones-dipres',
        title: 'Por qué no existe un único sueldo por grado: anatomía de las asignaciones',
        level: 2,
        html: `<p>Un error recurrente entre postulantes es buscar en internet una tabla única de "cuánto gana un grado 10 en Chile" y asumir que esa cifra aplica por igual en todo el aparato público. En la realidad presupuestaria chilena, el <strong>Sueldo Base EUS</strong> apenas constituye una fracción minoritaria de la remuneración bruta total; la mayor parte del ingreso proviene de un mosaico de asignaciones legales que cambian según ministerio, ubicación geográfica y antigüedad.</p>
<ul>
<li><strong>Asignación Profesional (DL N° 479):</strong> Incremento mensual permanente para estamentos profesional y directivo que acreditan título profesional y jornada completa.</li>
<li><strong>Asignación de Modernización / PMG (Leyes N° 19.553 y 20.212):</strong> Combina componente base, incremento por desempeño institucional y desempeño colectivo. Su porcentaje efectivo depende de las metas cumplidas por el servicio y suele pagarse en cuatro cuotas trimestrales (marzo, junio, septiembre y diciembre).</li>
<li><strong>Bienios de antigüedad (DL N° 249 art. 6°):</strong> Premio mensual por cada dos años servidos en un mismo grado. Quien ingresa por primera vez a la Administración del Estado parte habitualmente con cero bienios.</li>
<li><strong>Asignación de Zona (DL N° 249 art. 7°):</strong> Sobresueldo territorial destinado a regiones extremas y localidades aisladas (como Arica y Parinacota, Tarapacá, Aysén, Magallanes o territorios insulares), donde puede elevar sustancialmente la renta frente a un cargo idéntico en Santiago.</li>
<li><strong>Escalas de servicios fiscalizadores y especiales:</strong> Instituciones como el Servicio de Impuestos Internos, Aduanas, Dirección del Trabajo, CMF, Poder Judicial o servicios de salud operan bajo escalas o bonos propios de fiscalización que superan la EUS estándar.</li>
</ul>
<p>Por rigor financiero, nunca debe estimarse un sueldo estatal desde listas genéricas desactualizadas. El procedimiento confiable consiste en leer el monto bruto publicado en la ficha del concurso en <strong>empleospublicos.cl</strong> o descargar la última planilla de dotación de contrata/planta en el portal de <strong>Transparencia Activa</strong> del servicio específico, y sobre esa cifra real simular descuentos y flujo de caja.</p>`,
      },
      {
        id: 'simulador-flujo-trimestral-reajuste',
        title: 'Flujo de caja mensual vs bono trimestral y escenario de reajuste 2026–2027',
        level: 2,
        html: `<p>Cuando un aviso en empleospublicos.cl informa "renta bruta promedio mensual", generalmente está promediando las ocho mensualidades normales con las cuatro mensualidades reforzadas donde se paga la asignación de modernización trimestral. Quien calcula su arriendo o dividendo sobre el promedio anual sin considerar esa estacionalidad suele quedar corto de liquidez en enero, febrero, abril, mayo, julio, agosto, octubre y noviembre.</p>
<p>Respecto al <strong>reajuste general del sector público 2026–2027</strong>, el porcentaje definitivo depende siempre de la ley que discute y aprueba el Congreso Nacional a propuesta del ${ext('Ministerio de Hacienda', 'https://www.hacienda.cl/')}. Como ejercicio estrictamente referencial, los escenarios escalonados en discusión contemplan dos tramos cercanos a <strong>2,3% en diciembre de 2026</strong> y <strong>2,3% en septiembre de 2027</strong> (variación acumulada compuesta de 4,65%). Dichos porcentajes no garantizan el guarismo final de la ley, pero permiten sensibilizar presupuestos familiares.</p>
<div class="numeric-example">
<h3>Tres escenarios ilustrativos calculados sobre cifras ingresadas (no son tablas oficiales fijas)</h3>
<ul>
<li><strong>Profesional Grado 11 en Valparaíso (desglose ingresado: base $510.000 + asig. profesional $495.000 + bienios $20.400 + otras $145.000 + modernización trimestral $1.050.000):</strong> En un mes sin bono recibe <strong>${formatCLP(EJ_EUS_VALPO.brutoMesSinTrimestralCLP)}</strong> bruto; en marzo/junio/septiembre/diciembre sube a <strong>${formatCLP(EJ_EUS_VALPO.brutoMesConTrimestralCLP)}</strong> bruto. Su promedio mensual bruto es ${formatCLP(EJ_EUS_VALPO.brutoMensualPromedioActualCLP)}, que con AFP Habitat y Fonasa equivale a un líquido promedio estimado de <strong>${formatCLP(EJ_EUS_VALPO.descuentosActual.liquidoEstimadoCLP)}</strong>. Bajo escenario referencial +2,3% y +2,3%, el líquido promedio pasaría a <strong>${formatCLP(EJ_EUS_VALPO.reajuste.liquidoTrasTramo2CLP)}</strong>.</li>
<li><strong>Técnico Grado 15 en Aysén con asignación de zona (desglose ingresado con zona $312.000 y trimestral $660.000):</strong> Promedio bruto de ${formatCLP(EJ_EUS_AYSEN.brutoMensualPromedioActualCLP)} y líquido estimado (AFP Modelo, Fonasa) de <strong>${formatCLP(EJ_EUS_AYSEN.descuentosActual.liquidoEstimadoCLP)}</strong>, demostrando el peso decisivo del componente zonal en regiones extremas.</li>
<li><strong>Cargo directivo ADP Grado 4 (oferta publicada referencial de $4.200.000 bruto mensual):</strong> Descontando AFP Uno (topada a 90 UF), Fonasa 7% (topado a 90 UF) e Impuesto Único de Segunda Categoría —sin 0,6% AFC—, el líquido estimado resulta en <strong>${formatCLP(EJ_EUS_ADP.descuentosActual.liquidoEstimadoCLP)}</strong>.</li>
</ul>
</div>
<p>Para ingresar la cifra real de tu concurso o liquidación de Transparencia Activa, utiliza nuestro <a href="/empleo-chile/escala-unica-sueldos">simulador EUS con modo bruto y modo desglose</a>.</p>`,
      },
      {
        id: 'ecosistema-empleo-bne-afc-karin',
        title: 'Ecosistema laboral completo: BNE, Seguro de Cesantía, Ley Karin y derechos',
        level: 2,
        html: `<p>Un proceso concursal del Estado suele tardar entre seis semanas y cuatro meses desde el cierre de postulaciones hasta el decreto de nombramiento. Quien postula mientras está desempleado necesita coordinar simultáneamente sus prestaciones privadas y sus herramientas de intermediación para no perder ingresos durante la espera.</p>
<p>Si vienes de un contrato bajo Código del Trabajo, revisa tu término contractual en el <a href="/cesantia">hub de Cesantía</a>, calcula tu indemnización con la <a href="/calculadoras/calculadora-finiquito">calculadora de finiquito</a> y valida los días pendientes en la <a href="/calculadoras/calculadora-vacaciones-proporcionales">calculadora de vacaciones proporcionales</a>. Para cobrar los cinco giros del Fondo de Cesantía Solidario ante ${ext('AFC Chile', 'https://www.afc.cl/')}, resulta <strong>obligatorio</strong> inscribirse y certificar búsqueda activa en la ${ext('Bolsa Nacional de Empleo (bne.cl)', 'https://www.bne.cl/')} dentro de los plazos mensuales fijados por la ley.</p>
<p>En paralelo, quienes ya ejercen en el sector público o privado cuentan desde la Ley N° 21.643 con protocolos estrictos frente al acoso laboral, acoso sexual y violencia en el trabajo. En la Administración del Estado las denuncias se canalizan a través de procedimientos disciplinarios regulados y de la Contraloría General de la República; puedes consultar los cómputos de plazos de investigación en nuestra herramienta de <a href="/ley-karin-chile">plazos de la Ley Karin</a>. Para comparar una oferta estatal frente a una propuesta de empresa privada con gratificación y seguro de cesantía, contrasta ambas cifras en la <a href="/calculadoras/calculadora-sueldo-liquido">calculadora de sueldo líquido</a>.</p>`,
      },
      {
        id: 'auditoria-transparencia-activa-y-comparacion',
        title: 'Cómo auditar una oferta en Transparencia Activa antes de postular o renunciar',
        level: 2,
        html: `<p>Antes de aceptar un cargo a contrata o renunciar a un contrato indefinido en el sector privado, existe una verificación pública gratuita que casi ningún candidato realiza: revisar la sección de <strong>Personal y Remuneraciones</strong> en el banner de Transparencia Activa del servicio convocante. Allí cada ministerio, subsecretaría y servicio público publica mensualmente las planillas nominativas de personal de planta y contrata, indicando estamento, grado EUS, región, remuneración bruta mensualizada y asignaciones especiales pagadas en ese mes.</p>
<p>Cruzar tres meses consecutivos —por ejemplo, febrero (mes normal sin bono trimestral) frente a marzo (mes con pago de modernización/PMG)— revela de inmediato la brecha real de liquidez entre meses bajos y meses reforzados. También permite comprobar si el servicio paga asignación de zona en esa región específica, si otorga horas extraordinarias habituales en áreas operativas o si cuenta con asignaciones de fiscalización propias.</p>
<p>Al contrastar la oferta estatal con un contrato privado indefinido conviene comparar el <strong>paquete anual neto completo</strong>, no solamente un mes aislado. En el sector privado existen gratificación legal (tope 4,75 ingresos mínimos anuales cuando se paga por art. 50 del Código del Trabajo), indemnización por años de servicio al término por necesidades de la empresa y aporte patronal a la Cuenta Individual de Cesantía. En la contrata pública estatutaria no existe indemnización por años de servicio ni seguro de cesantía AFC, pero existen seis días administrativos anuales con goce de remuneraciones, feriado legal escalonado por antigüedad (15, 20 y 25 días hábiles según años de servicio acreditados en la Administración) y estabilidad sujeta a renovación anual fundada.</p>
<p>Tener claras estas diferencias patrimoniales evita sorpresas cuando llega diciembre y corresponde la renovación de contratas, o cuando se solicita un crédito hipotecario donde los bancos evalúan el promedio de liquidaciones de los últimos seis meses y la antigüedad continua en el servicio.</p>`,
      },
      {
        id: 'errores-frecuentes-sector-publico',
        title: 'Casos borde en la carrera funcionaria: cambio de grado, bienios y licencias médicas',
        level: 2,
        html: `<p>Tres situaciones administrativas generan dudas recurrentes una vez dentro del aparato estatal. La primera ocurre al ascender o postular a un concurso en otro servicio con un grado más alto: el reloj de <strong>bienios</strong> premia la permanencia en un mismo grado, por lo que al pasar a un grado superior la asignación de antigüedad puede ajustarse según las reglas del Estatuto Administrativo y el reconocimiento de servicios previos.</p>
<p>La segunda situación concierne a las <strong>licencias médicas</strong>. A diferencia del sector privado —donde el subsidio por incapacidad laboral se calcula con tope imponible y carencia de tres días en licencias cortas de hasta diez días—, los funcionarios públicos regidos por el Estatuto Administrativo mantienen el derecho al pago íntegro de su remuneración habitual por parte del servicio empleador durante la licencia aprobada, recuperando posteriormente la institución el subsidio ante Fonasa o la Isapre correspondiente.</p>
<p>La tercera situación refiere al <strong>cómputo de feriado legal progresivo en el Estado</strong>: con menos de 15 años de servicios se tienen 15 días hábiles; entre 15 y menos de 20 años se accede a 20 días hábiles; y con 20 o más años de servicios reconocidos se alcanzan 25 días hábiles anuales, sumando además días adicionales en zonas extremas según la ley vigente. Acreditar correctamente los años cotizados previos al ingresar permite activar antes estos umbrales de descanso.</p>`,
      },
    ],
  },

  // ============================================
  // GUÍA 3: CONAF PARQUES Y BRIGADISTAS 2027
  // ============================================
  {
    slug: 'conaf-parques-nacionales-pasesparques-brigadistas-2027',
    title: 'CONAF 2027: Parques Nacionales y Brigadistas',
    intent:
      '¿Cómo funcionan las entradas digitales en pasesparques.cl, la gratuidad, la prohibición de mascotas y las convocatorias laborales de brigadistas forestales de CONAF en 2027?',
    description:
      'Guía integral CONAF 2027: normativa de acceso a 20 parques nacionales en pasesparques.cl, reajuste IPC, pago Sencillito 48 h, Ley SBAP y sueldos/requisitos de brigadistas forestales.',
    category: 'chile2027',
    categoryLabel: '2027 en Chile',
    keywords: [
      'conaf 2027',
      'pasesparques cl 2027',
      'entradas parques nacionales chile 2027',
      'gratuidad parques nacionales conaf',
      'brigadistas forestales conaf sueldo 2027',
      'requisitos brigadista conaf',
      'prohibicion mascotas parques nacionales ley sbap',
    ],
    publishedAt: PUBLISHED,
    updatedAt: UPDATED,
    readingTime: 11,
    relatedCalculators: ['calculadora-horas-extra', 'calculadora-sueldo-liquido', 'calculadora-costo-viaje'],
    relatedArticles: ['pases-parques-conaf-2027-entradas-requisitos'],
    sources: [
      { label: 'CONAF · Corporación Nacional Forestal', url: 'https://www.conaf.cl/' },
      { label: 'Pases Parques · Portal Oficial de Entradas', url: 'https://www.pasesparques.cl/' },
      { label: 'BCN · Ley N° 21.600 (SBAP — Servicio de Biodiversidad y Áreas Protegidas)', url: 'https://www.bcn.cl/leychile/navegar?idNorma=1195666' },
      { label: 'Portal Empleos Públicos', url: 'https://www.empleospublicos.cl/' },
      { label: 'Dirección del Trabajo · Horas Extraordinarias', url: 'https://www.dt.gob.cl/' },
    ],
    sections: [
      {
        id: 'doble-mision-conaf-2027',
        title: 'CONAF en 2027: conservación de áreas protegidas y combate de incendios forestales',
        level: 2,
        html: `<p>La Corporación Nacional Forestal (${ext('conaf.cl', 'https://www.conaf.cl/')}) concentra dos frentes que movilizan millones de consultas ciudadanas cada temporada estival en Chile: el ordenamiento de visitas en los parques nacionales y reservas administradas por el Estado —en transición institucional junto a la ${ext('Ley N° 21.600 (Ley SBAP)', 'https://www.bcn.cl/leychile/navegar?idNorma=1195666')}— y el reclutamiento y operación de brigadas forestales desde Atacama hasta Magallanes.</p>
<p>Esta guía reúne las reglas verificadas para ambos ámbitos en 2027 sin especular con tarifas que dependen de decretos de IPC ni con bonos de emergencia no publicados. Si buscas planificar de inmediato tu grupo visitante o simular un salario de brigada, entra al <a href="/conaf">hub CONAF 2027</a>, al <a href="/conaf/parques-nacionales">planificador de 20 parques nacionales</a> o al <a href="/conaf/brigadistas">simulador de brigadistas forestales</a>.</p>`,
      },
      {
        id: 'sistema-pasesparques-ipc-2027',
        title: 'Cómo opera pasesparques.cl: nominatividad, reajuste IPC 2027 y Sencillito 48 horas',
        level: 2,
        html: `<p>El acceso a las Áreas Silvestres Protegidas del Estado se gestiona de forma anticipada a través de ${ext('pasesparques.cl', 'https://www.pasesparques.cl/')}. Cada boleto es estrictamente <strong>nominativo</strong>, vinculado al RUT (para chilenos y residentes) o número de pasaporte (para extranjeros) de la persona que ingresa, con fecha y unidad específica. Esta trazabilidad permite controlar la capacidad de carga ecológica de los senderos y actuar con rapidez ante extravíos o alertas climáticas.</p>
<p>Respecto a los valores de entrada para la temporada 2027, CONAF aplica un <strong>ajuste anual por variación del IPC</strong>, motivo por el cual el sistema realiza una pausa temporal de venta hacia el cierre del año calendario y habilita la emisión de fechas 2027 desde diciembre de 2026. Por transparencia, no publicamos listas de precios proyectados sin confirmación oficial: el arancel exacto por parque y categoría debe comprobarse al seleccionar la fecha directamente dentro de pasesparques.cl.</p>
<p>Existen dos vías oficiales de pago. La vía inmediata opera en línea con tarjetas de débito, crédito o transferencia electrónica, entregando el código QR al correo electrónico en minutos. Para quienes prefieren pagar en efectivo, el portal permite emitir un cupón pagadero en los <strong>más de 3.000 puntos Sencillito</strong> distribuidos en el país, siempre que el trámite y el pago se ejecuten con <strong>al menos 48 horas de anticipación</strong> a la visita. Pagar fuera de ese margen impide la validación automática en la base de portería.</p>
<aside class="callout callout--info"><strong>Regla de oro sin cobertura móvil:</strong> La mayoría de las guarderías cordilleranas y australes (como Queulat, Alerce Costero, Conguillío o Torres del Paine) carecen de señal celular estable. Descarga el PDF del boleto y guarda una captura de pantalla del código QR antes de abandonar la última ciudad con internet.</aside>`,
      },
      {
        id: 'gratuidad-mascotas-alojamiento-o',
        title: 'Gratuidad con ticket de cortesía, prohibición de mascotas y circuitos especiales',
        level: 2,
        html: `<p>Gran parte de los contratiempos en portería no ocurren por falta de cupos, sino por desconocer cuatro reglas administrativas de cumplimiento riguroso.</p>
<ol>
<li><strong>Gratuidad con emisión obligatoria:</strong> Niños y niñas hasta 12 años y adultos mayores desde 60 años (chilenos o extranjeros con residencia legal en Chile) están exentos de pago, pero <strong>deben emitir igualmente su ticket digital de cortesía ($0)</strong> en pasesparques.cl. Llegar sin ese comprobante nominativo arriesga quedar fuera si el aforo diario se completó.</li>
<li><strong>Categorías diferenciadas y extranjeros 60+:</strong> El tarifario distingue entre adultos nacionales/residentes, adolescentes (13 a 17 años), personas acreditadas en el Registro Nacional de la Discapacidad (que deben portar su credencial física o digital) y visitantes extranjeros no residentes. Los turistas extranjeros mayores de 60 años no acceden a la gratuidad de tercera edad y pagan la tarifa general extranjera, salvo disposición particular del parque.</li>
<li><strong>Prohibición absoluta de mascotas:</strong> En virtud de la normativa de conservación y la Ley SBAP, queda estrictamente prohibido ingresar perros, gatos u otros animales domésticos a los parques y reservas nacionales, incluso con correa, arnés o dentro de automóviles. Los animales domésticos transmiten enfermedades (como distemper o parvovirus) a zorros nativos, pudúes y huemules, además de alterar la nidificación de aves.</li>
<li><strong>Alojamientos concesionados y circuito "La O":</strong> Contar con una reserva vigente en un camping, hotel o refugio concesionado dentro de la unidad asegura disponibilidad de acceso, presentando el comprobante junto al pase. En el caso de <strong>Parque Nacional Torres del Paine</strong>, quienes emprenden circuitos largos de montaña como el Macizo Paine ("La O") deben completar un registro complementario y acreditar sus pernoctaciones autorizadas.</li>
</ol>`,
      },
      {
        id: 'corredor-20-parques-norte-sur',
        title: 'Muestra territorial de norte a sur: de Lauca a Torres del Paine',
        level: 2,
        html: `<p>Nuestro <a href="/conaf/parques-nacionales">directorio interactivo</a> reúne 20 áreas silvestres protegidas verificadas desde Arica y Parinacota hasta Magallanes (Lauca, Pan de Azúcar, Bosque Fray Jorge, La Campana, Río Clarillo, Radal Siete Tazas, Altos de Lircay, Laguna del Laja, Nahuelbuta, Tolhuaca, Conguillío, Villarrica, Huerquehue, Alerce Costero, Vicente Pérez Rosales, Puyehue, Chiloé, Queulat, Cerro Castillo y Torres del Paine). Cada macrozona impone exigencias logísticas propias: altura sobre 4.500 metros en el altiplano, cierres preventivos por calor extremo e incendios en la zona central, caminos con nieve invernal en Biobío y La Araucanía, y aforos acotados con baja conectividad en la Carretera Austral.</p>
<div class="table-responsive"><table><thead><tr><th>Área protegida</th><th>Región</th><th>Atractivos destacados</th><th>Exigencias críticas</th></tr></thead><tbody>${FILAS_PARQUES_RESUMEN}</tbody></table></div>
<p>Si el desplazamiento se realiza en vehículo particular a través de rutas concesionadas o tramos extensos de la Ruta 5 y Carretera Austral, organiza bencina y peajes anticipadamente con la <a href="/calculadoras/calculadora-costo-viaje">calculadora de costo de viaje</a>.</p>`,
      },
      {
        id: 'brigadistas-requisitos-seleccion',
        title: 'Brigadistas Forestales CONAF 2027: convocatoria nacional y filtros médicos',
        level: 2,
        html: `<p>En paralelo al turismo de naturaleza, CONAF despliega cada temporada convocatorias nacionales desde <strong>Atacama hasta Magallanes</strong> para conformar brigadas terrestres, mecanizadas y helitransportadas de prevención y combate de incendios forestales. Las postulaciones oficiales se canalizan exclusivamente mediante ${ext('conaf.cl', 'https://www.conaf.cl/')} y el portal ${ext('empleospublicos.cl', 'https://www.empleospublicos.cl/')}.</p>
<p>Los requisitos generales verificados para ingresar como postulante son: tener al menos <strong>18 años cumplidos</strong>, acreditar mínimo <strong>8° año básico rendido</strong>, no registrar inhabilidades legales para cargos públicos ni destituciones disciplinarias previas, y superar el filtro de <strong>condición física y salud compatible</strong>. Por la exposición a calor extremo, humo, pendientes pronunciadas y carga de herramientas manuales, quedan inhabilitadas médicamente las personas con vértigo severo, epilepsia, dolencias cardíacas o respiratorias crónicas invalidantes o problemas graves de movilidad.</p>
<p>El proceso de selección en terreno contempla pruebas físicas estandarizadas (resistencia aeróbica, marcha con carga y capacidad operativa), evaluación médica ocupacional y entrevista técnica. Para posiciones de mando como <strong>Jefe/a de Cuadrilla</strong> o <strong>Jefe/a de Brigada</strong>, las bases regionales suelen valorar experiencia documentada en temporadas previas, liderazgo en línea de fuego y capacitación en sistema de comando de incidentes.</p>`,
      },
      {
        id: 'brigadistas-sueldos-horas-extra',
        title: 'Sueldos referenciales de brigadistas y simulación de horas extraordinarias al 50%',
        level: 2,
        html: `<p>Las remuneraciones publicadas en las convocatorias de brigadas distinguen claramente entre el <strong>sueldo bruto base referencial</strong> del cargo y el ingreso total efectivo de la temporada, el cual aumenta de forma relevante durante los meses de mayor ocurrencia de incendios debido a turnos de emergencia, acuartelamiento y <strong>horas extraordinarias</strong> pagadas con el recargo mínimo legal de 50% regulado por el Código del Trabajo y la ${ext('Dirección del Trabajo', 'https://www.dt.gob.cl/')}.</p>
<p>Como referencia verificada antes de recargos y horas extra, un <strong>Brigadista base</strong> se sitúa en un rango de <strong>$500.000 a $600.000 bruto</strong>, un <strong>Jefe de Cuadrilla</strong> rodea los <strong>$670.000 bruto</strong> y un <strong>Jefe de Brigada</strong> parte entre <strong>$750.000 y $780.000+ bruto</strong>. Con la jornada ordinaria vigente de ${JORNADA_LEGAL.actual} horas semanales, la fórmula oficial de la Dirección del Trabajo determina el valor hora ordinaria como <em>(sueldo base ÷ 30 × 28) ÷ (${JORNADA_LEGAL.actual} × 4)</em> y le aplica el recargo del 50%.</p>
<div class="table-responsive"><table><thead><tr><th>Cargo CONAF</th><th>Base referencial publicada</th><th>Valor hora extra (+50%)</th><th>Bruto estimado (28 h extra)</th><th>Líquido estimado (AFP Uno / Fonasa)</th></tr></thead><tbody>${FILAS_CARGOS_BRIG}</tbody></table></div>
<div class="numeric-example">
<h3>Escenarios intensivos de temporada alta (enero–febrero)</h3>
<ul>
<li><strong>Jefe de Cuadrilla (base $670.000 + 36 horas extra + $45.000 asignación turno/zona):</strong> Las 36 horas extra a ${formatCLP(EJ_BRIG_CUADRILLA.valorHoraExtraCLP)} suman ${formatCLP(EJ_BRIG_CUADRILLA.montoHorasExtraCLP)}, llevando el bruto mensual estimado a <strong>${formatCLP(EJ_BRIG_CUADRILLA.brutoMensualEstimadoCLP)}</strong> y el líquido estimado (contrato temporal sin 0,6% AFC trabajador) a <strong>${formatCLP(EJ_BRIG_CUADRILLA.liquidoMensualEstimadoCLP)}</strong>.</li>
<li><strong>Jefe de Brigada (base $770.000 + 42 horas extra + $60.000 asignación turno/zona):</strong> Las 42 horas extra aportan ${formatCLP(EJ_BRIG_JEFE.montoHorasExtraCLP)}, alcanzando un bruto estimado de <strong>${formatCLP(EJ_BRIG_JEFE.brutoMensualEstimadoCLP)}</strong> y un líquido estimado (AFP Habitat / Fonasa) de <strong>${formatCLP(EJ_BRIG_JEFE.liquidoMensualEstimadoCLP)}</strong>.</li>
</ul>
</div>
<p>Comprueba si cumples todos los filtros de ingreso y ajusta tus propias horas extra esperadas en nuestro <a href="/conaf/brigadistas">verificador y simulador de Brigadistas CONAF</a>, o contrasta el recargo horario general en la <a href="/calculadoras/calculadora-horas-extra">calculadora de horas extraordinarias</a>.</p>`,
      },
      {
        id: 'seguridad-senderos-ley-sbap',
        title: 'Seguridad en montaña, prevención de incendios y sanciones ambientales en áreas protegidas',
        level: 2,
        html: `<p>Más allá de la compra del boleto en pasesparques.cl, cada visitante queda sometido al reglamento interno de la unidad y al régimen de fiscalización ambiental reforzado por la Ley N° 21.600 (SBAP). Una infracción reiterada en verano es el uso de <strong>cocinillas a gas o carbón fuera de áreas concesionadas expresamente habilitadas</strong>. En parques con alerta preventiva por altas temperaturas y baja humedad —muy frecuente entre Valparaíso, la Región Metropolitana, Maule y La Araucanía— encender fuego o fumar en senderos puede derivar en expulsión inmediata, multas cuantiosas e incluso persecución penal si origina un amago de incendio forestal.</p>
<p>También rige prohibición general sobre el vuelo de <strong>drones recreativos sin permiso escrito previo</strong> de la administración regional, porque el ruido perturba aves rapaces, cóndores y mamíferos vulnerables en época reproductiva. Respecto al equipamiento personal, las unidades cordilleranas y australes exigen acatar horarios máximos de subida (por ejemplo en Altos de Lircay, Huerquehue, Queulat y Base Torres): si el grupo llega pasado el corte horario establecido por los guardaparques, el acceso al sendero se cierra aunque se posea entrada pagada para ese día.</p>
<p>En viajes familiares con niños pequeños o personas mayores conviene confirmar previamente si los senderos interpretativos cuentan con pasarelas accesibles (como en Bosque Fray Jorge, Saltos del Petrohué o sectores planos de Conguillío) y revisar el parte climático regional 24 horas antes. Cuando CONAF decreta cierre preventivo por viento extremo, lluvia intensa, actividad volcánica informada por SERNAGEOMIN o riesgo de incendio, las entradas emitidas se rigen por las políticas de reprogramación publicadas en el portal oficial.</p>`,
      },
      {
        id: 'contrato-temporada-brigadistas-seguridad',
        title: 'Contrato de temporada, protección previsional y proyección laboral en brigadas CONAF',
        level: 2,
        html: `<p>Para quienes postulan por primera vez a las brigadas forestales, comprender la naturaleza estacional del vínculo laboral ayuda a ordenar las finanzas del año completo. Los brigadistas suelen contratarse por faena o plazo fijo durante el periodo de mayor ocurrencia de incendios (generalmente entre primavera y comienzos de otoño, con calendarios diferenciados según macrozona), regidos por las normas de seguridad laboral, mutualidad contra accidentes del trabajo (Ley N° 16.744) y cotizaciones íntegras de AFP y salud.</p>
<p>Un detalle financiero relevante al concluir la temporada es el <strong>finiquito y el acceso al Seguro de Cesantía</strong>: en contratos a plazo fijo o por obra, el trabajador no sufre descuento del 0,6% en su liquidación mensual porque el empleador financia íntegramente el 3,0% ante la AFC. Al concluir la campaña estival, si el brigadista acumula al menos 5 cotizaciones en su Cuenta Individual de Cesantía (o cumple las 10 cotizaciones en 24 meses más inscripción en BNE para Fondo Solidario), puede solicitar sus giros mientras se capacita gratis vía <a href="/empleo-chile/cursos-sence-gratis">SENCE</a> o retoma actividades en invierno.</p>
<p>Quienes demuestran alto desempeño en terreno, disciplina de seguridad y asistencia completa suelen ser priorizados en los llamados de la temporada siguiente, abriendo una trayectoria real desde Brigadista inicial hacia motosierrista, operador de maquinaria o agua, <strong>Jefe de Cuadrilla</strong> y <strong>Jefe de Brigada</strong>. Para estimar el término de un contrato estacional, puedes cruzar tus fechas en la <a href="/calculadoras/calculadora-finiquito">calculadora de finiquito</a> y en el <a href="/cesantia">hub de Cesantía</a>.</p>`,
      },
    ],
  },
];
