// ============================================
// Camino 2 — Ola 4: 4 Artículos 2027
// 1. franquicia-tributaria-sence-ley-21850-2027 (empresas)
// 2. cursos-sence-gratis-despega-mipe-talento-digital-2027 (laboral)
// 3. como-postular-empleos-publicos-chile-2027 (laboral)
// 4. pases-parques-conaf-2027-entradas-requisitos (familia)
// Fecha editorial: 2026-12-08.
// ============================================

import type { Article } from './articles';
import { formatCLP, formatUTM } from '@/lib/formatters';
import {
  calcularTopeAnualFranquicia,
  simularFranquiciaSence,
} from '@/lib/sence/franquicia-tributaria';
import { simularRemuneracionEus } from '@/lib/empleo/eus';
import { planificarVisitaParqueConaf } from '@/lib/conaf/pases-parques';
import { INGRESO_MINIMO, UTM } from '@/lib/values/constants';

const FECHA = '2026-12-08';

const ext = (url: string, texto: string) =>
  `<a href="${url}" target="_blank" rel="noopener noreferrer">${texto}</a>`;

// ============================================
// Cálculos dinámicos verificados — Artículo 1 (Franquicia SENCE)
// ============================================

const ART1_PYME_40 = simularFranquiciaSence({
  planillaAnualImponibleCLP: Math.round(40 * UTM.valor),
  rentaMensualTrabajadorCLP: 780_000,
  costoCursoPorTrabajadorCLP: 240_000,
  cantidadTrabajadores: 2,
});

const ART1_CLINICA_320 = simularFranquiciaSence({
  planillaAnualImponibleCLP: Math.round(320 * UTM.valor),
  rentaMensualTrabajadorCLP: 1_950_000,
  costoCursoPorTrabajadorCLP: 360_000,
  cantidadTrabajadores: 4,
});

const ART1_AGRO_2500 = simularFranquiciaSence({
  planillaAnualImponibleCLP: Math.round(2_500 * UTM.valor),
  rentaMensualTrabajadorCLP: 960_000,
  costoCursoPorTrabajadorCLP: 210_000,
  cantidadTrabajadores: 12,
});

const ART1_ING_6000 = simularFranquiciaSence({
  planillaAnualImponibleCLP: Math.round(6_000 * UTM.valor),
  rentaMensualTrabajadorCLP: 3_950_000,
  costoCursoPorTrabajadorCLP: 650_000,
  cantidadTrabajadores: 6,
});

const ART1_FILAS_PRESUPUESTO = [
  { etiqueta: 'Comercio minorista (40 UTM)', sim: ART1_PYME_40 },
  { etiqueta: 'Clínica dental (320 UTM)', sim: ART1_CLINICA_320 },
  { etiqueta: 'Agroexportadora (2.500 UTM)', sim: ART1_AGRO_2500 },
  { etiqueta: 'Consultora ingeniería (6.000 UTM)', sim: ART1_ING_6000 },
]
  .map(({ etiqueta, sim }) => {
    const aumentoCaja = Math.max(0, sim.impactoReforma.mayorCopagoEmpresaCLP);
    const aumentoTexto = aumentoCaja > 0 ? `+${formatCLP(aumentoCaja)}` : formatCLP(0);
    return `<tr><td><strong>${etiqueta}</strong></td><td>${formatCLP(sim.costoTotalCapacitacionCLP)}</td><td>${formatCLP(sim.regimenAnterior.ahorroTributarioEfectivoCLP)}</td><td><strong>${formatCLP(sim.ley21850.ahorroTributarioEfectivoCLP)}</strong></td><td>${formatCLP(sim.ley21850.copagoEmpresaTotalCLP)}</td><td>${aumentoTexto}</td></tr>`;
  })
  .join('');

const ART1_TOPE_1000 = calcularTopeAnualFranquicia(1_000 * UTM.valor, UTM.valor);
const ART1_TOPE_5000 = calcularTopeAnualFranquicia(5_000 * UTM.valor, UTM.valor);

// ============================================
// Cálculos dinámicos verificados — Artículo 3 (Empleos Públicos)
// ============================================

const ART3_CONTRATA_G12 = simularRemuneracionEus({
  modoEntrada: 'bruto_publicado',
  grado: 12,
  estamento: 'profesionales',
  rentaBrutaPublicadaCLP: 1_620_000,
  reajusteTramo1Pct: 2.3,
  reajusteTramo2Pct: 2.3,
  afp: 'uno',
  saludTipo: 'fonasa',
});

const ART3_ADMIN_G16 = simularRemuneracionEus({
  modoEntrada: 'bruto_publicado',
  grado: 16,
  estamento: 'administrativos',
  rentaBrutaPublicadaCLP: 1_080_000,
  reajusteTramo1Pct: 2.3,
  reajusteTramo2Pct: 2.3,
  afp: 'modelo',
  saludTipo: 'fonasa',
});

const ART3_CON_TRIM = simularRemuneracionEus({
  modoEntrada: 'desglose_componentes',
  grado: 10,
  estamento: 'profesionales',
  sueldoBaseCLP: 560_000,
  asignacionProfesionalCLP: 540_000,
  modernizacionTrimestralCLP: 1_140_000,
  asignacionAntiguedadBieniosCLP: 0,
  asignacionZonaCLP: 0,
  otrasAsignacionesCLP: 170_000,
  reajusteTramo1Pct: 2.3,
  reajusteTramo2Pct: 2.3,
  afp: 'habitat',
  saludTipo: 'fonasa',
});

// ============================================
// Cálculos dinámicos verificados — Artículo 4 (Pases Parques CONAF)
// ============================================

const ART4_FAMILIA_RADAL = planificarVisitaParqueConaf({
  parqueSlug: 'radal-siete-tazas',
  ninosMenores12Nacionales: 2,
  adolescentes13a17Nacionales: 1,
  adultos18a59Nacionales: 2,
  adultosMayores60Nacionales: 1,
  personasDiscapacidadNacionales: 0,
  visitantesExtranjeros: 0,
  medioPago: 'online',
  horasAnticipacion: 96,
  llevaMascota: false,
  tieneReservaAlojamientoConcesionado: false,
});

const ART4_PAINE_O = planificarVisitaParqueConaf({
  parqueSlug: 'torres-del-paine',
  ninosMenores12Nacionales: 0,
  adolescentes13a17Nacionales: 0,
  adultos18a59Nacionales: 2,
  adultosMayores60Nacionales: 0,
  personasDiscapacidadNacionales: 0,
  visitantesExtranjeros: 0,
  medioPago: 'online',
  horasAnticipacion: 240,
  llevaMascota: false,
  tieneReservaAlojamientoConcesionado: true,
  haraCircuitoLargoMacizoPaine: true,
});

export const ARTICULOS_CAMINO2_OLA4: Article[] = [
  // ============================================
  // ARTÍCULO 1: Franquicia Tributaria SENCE Ley 21.850 (2027)
  // ============================================
  {
    slug: 'franquicia-tributaria-sence-ley-21850-2027',
    title: 'Franquicia Tributaria SENCE 2027: cuánto cambia el copago con la Ley N° 21.850',
    seoTitle: 'Franquicia SENCE 2027: reforma Ley 21.850',
    description:
      'Presupuesta tu capacitación 2027 bajo la Ley N° 21.850: baja del tope al 0,7% sobre 900 UTM, copago patronal mínimo del 20%, ejemplos en pesos y control de asistencia.',
    date: FECHA,
    updatedAt: FECHA,
    category: 'empresas',
    readingTime: 9,
    keywords: [
      'franquicia tributaria sence 2027',
      'ley 21850 sence copago 20',
      'tope 0,7 por ciento planilla sence',
      'calcular franquicia sence utm',
      'prohibicion descontar copago sence',
    ],
    relatedCalculators: [
      'calculadora-costo-empleado-pyme',
      'calculadora-utm-clp',
      'calculadora-operacion-renta',
    ],
    relatedGuia: 'sence-2027-franquicia-tributaria-cursos-subsidios',
    disclaimerOrganismo: 'el Servicio Nacional de Capacitación y Empleo (SENCE) y el SII',
    sources: [
      { label: 'SENCE · Franquicia Tributaria de Capacitación', url: 'https://www.sence.gob.cl/' },
      { label: 'SII · Servicio de Impuestos Internos', url: 'https://www.sii.cl/' },
      { label: 'BCN · Ley N° 21.850 (Reforma Franquicia SENCE)', url: 'https://www.bcn.cl/leychile/navegar?idNorma=1229250' },
      { label: 'BCN · Ley N° 19.518 (modificada por Ley N° 21.850)', url: 'https://www.bcn.cl/leychile/navegar?idNorma=76201' },
      { label: 'Dirección del Trabajo · Descuentos Prohibidos', url: 'https://www.dt.gob.cl/' },
    ],
    faq: [
      {
        question: '¿Desde cuándo aplica el copago mínimo de 20% y el tope de 0,7% en SENCE?',
        answer:
          'Los cambios introducidos por la Ley N° 21.850 rigen para el ejercicio 2027: las empresas sobre 900 UTM pasan de un techo de 1,0% a 0,7% de su planilla anual imponible y las capacitaciones de trabajadores con renta igual o inferior a 25 UTM pasan de 100% a 80% de cobertura.',
      },
      {
        question: '¿Afecta la Ley N° 21.850 a una empresa cuya planilla anual está entre 45 y 900 UTM?',
        answer:
          'Su techo anual en UTM sigue siendo de 9 UTM, pero sí siente el cambio en la cobertura por trabajador: al desaparecer la cobertura del 100% en el tramo de hasta 25 UTM, la pyme debe asumir al menos un 20% de copago directo en caja por cada curso.',
      },
      {
        question: '¿Puedo pactar por escrito que el trabajador pague el 20% de copago del curso?',
        answer:
          'No. Aunque exista firma o anexo voluntario, la ley prohíbe estrictamente trasladar el copago al trabajador. Cualquier cobro o descuento en remuneraciones expone a la empresa a multas laborales y al rechazo del crédito tributario.',
      },
      {
        question: '¿Qué pasa con el exceso si gasto más que mi tope anual en UTM?',
        answer:
          'El monto que sobrepasa el límite anual (7 UTM, 9 UTM o 0,7% de la planilla según corresponda) no puede imputarse como crédito contra el Impuesto de Primera Categoría; debe evaluarse como gasto ordinario según las reglas del artículo 31 de la Ley sobre Impuesto a la Renta ante el SII.',
      },
      {
        question: '¿Cómo verifico si una OTEC cumple la nueva exigencia de asistencia?',
        answer:
          'Antes de inscribir el curso solicita el código SENCE vigente y confirma que la OTEC opere registro digital de asistencia en tiempo real (biometría presencial o ClaveÚnica en línea), indispensable para que el gasto sea liquidable.',
      },
    ],
    content: `<p>Al armar el presupuesto de recursos humanos para 2027, los equipos de finanzas y gerencias pyme en Chile enfrentan un giro concreto en las cuentas de capacitación: la reforma de la <strong>Ley N° 21.850</strong> termina con los cursos "costo cero" para el empleador y recorta en tres décimas porcentuales el cupo máximo anual de las compañías medianas y grandes. Quien replique las planillas de 2026 sin recalcular ambos parámetros descubrirá en abril de 2028 un desembolso de caja no provisionado ante el ${ext('https://www.sii.cl/', 'Servicio de Impuestos Internos')}.</p>

<p>Si necesitas probar ahora mismo las cifras exactas de tu compañía con la UTM vigente (${formatCLP(UTM.valor)} según nuestra última actualización), abre la <a href="/sence/franquicia-tributaria">calculadora de Franquicia Tributaria SENCE 2027</a> y guarda el comparativo en texto.</p>

<h2>El cambio presupuestario real: de 1,0% a 0,7% y de 100% a 80%</h2>
<p>Durante décadas, el incentivo de la ${ext('https://www.bcn.cl/leychile/navegar?idNorma=76201', 'Ley N° 19.518')} operó bajo dos grandes pilares: un techo anual proporcional al tamaño salarial de la firma y una tabla escalonada según el ingreso mensual del trabajador capacitado. La reforma de la Ley N° 21.850 rediseña ambos engranajes para orientar la inversión hacia programas con retorno productivo verificable y compromiso financiero compartido.</p>

<p>En el <strong>techo anual</strong>, los tramos de empresas más pequeñas conservan sus montos fijos en UTM: menos de 35 UTM de planilla anual imponible sigue sin derecho (0 UTM); desde 35 hasta menos de 45 UTM mantiene 7 UTM anuales; y desde 45 hasta 900 UTM conserva 9 UTM anuales. El ajuste fuerte golpea sobre las 900 UTM anuales: una empresa con planilla de 5.000 UTM (${formatCLP(ART1_TOPE_5000.planillaAnualCLP)}) veía un techo anterior de ${formatUTM(ART1_TOPE_5000.topeAnteriorUTM)} (${formatCLP(ART1_TOPE_5000.topeAnteriorCLP)}), pero desde 2027 su techo baja al <strong>0,7%</strong>, es decir, ${formatUTM(ART1_TOPE_5000.topeLey21850UTM)} (${formatCLP(ART1_TOPE_5000.topeLey21850CLP)}), una contracción de ${formatCLP(Math.abs(ART1_TOPE_5000.diferenciaTopeCLP))} en crédito disponible.</p>

<p>En el <strong>copago por trabajador</strong>, la modificación alcanza a todas las empresas elegibles sin importar su tamaño. Cualquier persona con renta mensual imponible igual o inferior a 25 UTM (${formatCLP(Math.round(25 * UTM.valor))}) pasa de 100% de cobertura a <strong>80%</strong>, obligando a presupuestar un <strong>20% de copago patronal mínimo</strong>. Los trabajadores con renta superior a 25 UTM y hasta 50 UTM (${formatCLP(Math.round(50 * UTM.valor))}) mantienen cobertura de 50% (50% empresa), y quienes superan 50 UTM conservan 15% (85% empresa).</p>

<h2>Cuatro empresas tipo: cuánto dinero extra sale de caja en 2027</h2>
<p>Para visualizar el impacto real sin fórmulas abstractas, modelamos cuatro perfiles empresariales con UTM referencial de ${formatCLP(UTM.valor)} —todas contribuyentes de Primera Categoría y con cotizaciones previsionales al día— comparando el régimen que cerró en 2026 frente al marco de la Ley N° 21.850.</p>

<div class="table-responsive"><table><thead><tr><th>Perfil empresa (planilla anual)</th><th>Inversión bruta cursos</th><th>Crédito régimen anterior</th><th>Crédito Ley N° 21.850 (2027)</th><th>Copago empresa 2027</th><th>Aumento caja vs 2026</th></tr></thead><tbody>${ART1_FILAS_PRESUPUESTO}</tbody></table></div>

<div class="numeric-example">
<h3>Lectura financiera de los cuatro ejemplos</h3>
<ul>
<li><strong>Comercio minorista (planilla 40 UTM, 2 vendedores con renta $780.000, curso de $240.000 c/u):</strong> Su tope anual se queda en 7 UTM (${formatCLP(ART1_PYME_40.ley21850.topeAnualCLP)}). El costo total ($480.000) cabe dentro del tope, pero el paso de 100% a 80% crea un copago obligatorio de <strong>${formatCLP(ART1_PYME_40.ley21850.copagoEmpresaTotalCLP)}</strong>.</li>
<li><strong>Clínica dental (planilla 320 UTM, 4 profesionales con renta $1.950.000):</strong> Como cada sueldo supera 25 UTM (${formatUTM(ART1_CLINICA_320.rentaEnUTM)}), el tramo ya aplicaba 50% de cobertura. El tope de 9 UTM (${formatCLP(ART1_CLINICA_320.ley21850.topeAnualCLP)}) acota el crédito en ambos escenarios, por lo que no hay variación por reforma.</li>
<li><strong>Agroexportadora (planilla 2.500 UTM, 12 operarios con renta $960.000, cursos de $210.000 c/u = $2.520.000):</strong> Aquí golpean las dos pinzas a la vez. El tope cae de 25 UTM a 17,5 UTM (${formatCLP(ART1_AGRO_2500.ley21850.topeAnualCLP)}) y la cobertura individual baja a 80%. El crédito efectivo retrocede en <strong>${formatCLP(Math.abs(ART1_AGRO_2500.impactoReforma.diferenciaAhorroTributarioCLP))}</strong>, suma que la compañía debe financiar directamente.</li>
<li><strong>Consultora de ingeniería (planilla 6.000 UTM, 6 especialistas con renta $3.950.000):</strong> Al superar 50 UTM mensuales, cada especialista solo cubre 15% del valor del curso; el crédito total (${formatCLP(ART1_ING_6000.ley21850.ahorroTributarioEfectivoCLP)}) queda muy por debajo del techo anual de 42 UTM, manteniendo estable el desembolso neto de la empresa.</li>
</ul>
</div>

<h2>Atención a la franja crítica entre 901 y 1.285,7 UTM de planilla</h2>
<p>Un fenómeno aritmético que las áreas contables deben vigilar aparece justo por encima de las 900 UTM de planilla anual imponible. Tomemos una empresa con exactamente <strong>1.000 UTM</strong> de remuneraciones imponibles anuales (${formatCLP(ART1_TOPE_1000.planillaAnualCLP)}): aplicar el 0,7% directo arroja <strong>${formatUTM(ART1_TOPE_1000.topeLey21850UTM)}</strong> (${formatCLP(ART1_TOPE_1000.topeLey21850CLP)}), una cifra inferior a las 9 UTM fijas de una firma con 890 UTM. Antes de comprometer cursos cercanos al techo en esa zona gris, el contador debe verificar las instrucciones vigentes emitidas por ${ext('https://www.sence.gob.cl/', 'SENCE')} y el SII para el cierre del año tributario 2027.</p>

<h2>El filtro oculto: cómo interactúa el valor-hora SENCE con el nuevo copago del 20%</h2>
<p>Quienes administran presupuestos de formación por primera vez cometen un cálculo incompleto al multiplicar el precio de factura de la OTEC por 80%. En el sistema chileno existe una segunda barrera técnica llamada <strong>valor-hora SENCE máximo imputable</strong>, diferenciada por modalidad (presencial, sincrónica en vivo o e-learning asincrónico). El porcentaje de franquicia de la Ley N° 21.850 no se aplica sobre cualquier tarifa libre del mercado, sino sobre el menor monto entre el precio cobrado por el proveedor y ese arancel tope por hora cronológica.</p>

<p>Supongamos que una empresa contrata un curso presencial especializado de 20 horas a $16.000 por hora ($320.000 por trabajador) para un técnico con renta bajo 25 UTM, mientras el valor-hora SENCE referencial para esa modalidad cubre una fracción menor del precio comercial. La diferencia entre la tarifa de mercado y el techo horario recae en un 100% sobre la empresa, y adicionalmente sobre la porción imputable rige el 20% de copago mínimo obligatorio. Al comparar dos OTEC antes de emitir orden de compra, solicita siempre la desagregación exacta entre <strong>monto imputable a franquicia</strong> y <strong>diferencia de arancel no franquiciable</strong> para evitar sorpresas en la liquidación anual.</p>

<h2>Operación directa vs aportes vía OTIC bajo el techo de 0,7%</h2>
<p>Muchas firmas medianas y grandes canalizan su franquicia mediante un Organismo Técnico Intermedio para Capacitación (OTIC), depositando el monto anual antes del 31 de diciembre y ejecutando cursos durante el año siguiente. Con la reducción del techo de 1,0% a 0,7% sobre planillas mayores a 900 UTM, conviene revisar la matemática de la intermediación: el porcentaje de comisión administrativa que cobra el OTIC se descuenta dentro del mismo límite legal del 0,7% (no por encima del techo), lo que reduce los fondos netos disponibles para horas efectivas de capacitación.</p>

<p>Para una compañía con planilla anual de 2.500 UTM, evaluar si tiene capacidad administrativa interna para comunicar cursos directamente en la plataforma SENCE o si el volumen de trabajadores justifica delegar la gestión documental y la cobranza de facturas en un OTIC puede significar varios millones de pesos de diferencia en horas de formación útil a lo largo del ejercicio.</p>

<h2>Calendario contable 2027 en cuatro trimestres para blindar tu crédito SII</h2>
<ul>
<li><strong>Primer trimestre (enero a marzo):</strong> Proyecta la planilla anual imponible de 2027 en UTM (cruza contrataciones y reajustes con nuestra <a href="/calculadoras/calculadora-costo-empleado-pyme">calculadora de costo de empleado pyme</a>), valida que no existan deudas previsionales en Previred y fija un presupuesto separado para el 20% de copago patronal.</li>
<li><strong>Segundo y tercer trimestre (abril a septiembre):</strong> Ejecuta al menos el 70% de los cursos planificados. Solicita a la OTEC reportes mensuales de asistencia digital en tiempo real para detectar trabajadores en riesgo de quedar bajo el porcentaje mínimo de aprobación antes de que termine el curso.</li>
<li><strong>Cuarto trimestre (octubre a diciembre):</strong> Cierra acciones de capacitación idealmente antes de la última semana de noviembre si deseas imputar el gasto completo en el ejercicio 2027, paga las facturas antes del cierre del año comercial y revisa si corresponde efectuar aportes finales vía OTIC antes del 31 de diciembre.</li>
<li><strong>Operación Renta siguiente (marzo y abril):</strong> Descarga la liquidación final validada por SENCE, contrasta los montos contra las declaraciones juradas del SII y registra contablemente la separación entre crédito imputado al Impuesto de Primera Categoría y copago empresarial cargado a gasto tributario.</li>
</ul>

<h2>Auditoría preventiva: las cuatro reglas que invalidan el crédito tributario</h2>
<p>Superar los cálculos en UTM no sirve si la fiscalización posterior rechaza la liquidación. Un control interno trimestral debería revisar cuatro barreras no negociables:</p>
<ol class="steps">
<li><strong>Estatus tributario y morosidad previsional:</strong> Confirma que la razón social tribute efectivamente en Primera Categoría (y no bajo régimen excluido) y descarga el certificado de cumplimiento de obligaciones laborales y previsionales antes de cada inscripción. Cotizaciones declaradas y no pagadas bloquean la imputación.</li>
<li><strong>Cero traslado de copago al trabajador:</strong> Prohíbe internamente cualquier cláusula de reembolso, descuento por planilla o préstamo encubierto para cubrir el 20% patronal. La ${ext('https://www.dt.gob.cl/', 'Dirección del Trabajo')} sanciona los descuentos no autorizados por ley y SENCE revoca la franquicia ante denuncia acreditada.</li>
<li><strong>Trazabilidad digital de asistencia en tiempo real:</strong> Verifica que la OTEC utilice validación electrónica oficial en cada sesión (lector biométrico o ClaveÚnica en plataforma). Las planillas firmadas a mano o los registros retroactivos carecen de validez probatoria.</li>
<li><strong>Control de valor hora SENCE y excedentes OTIC:</strong> El porcentaje de cobertura se aplica sobre el menor valor entre el precio cobrado por la OTEC y el tope valor-hora fijado por SENCE según modalidad; cualquier sobreprecio sobre el arancel máximo siempre corre por cuenta exclusiva de la empresa.</li>
</ol>

<h2>Cómo optimizar el presupuesto 2027 sin frenar la formación del equipo</h2>
<p>Frente a un menor techo tributario y un copago mínimo de 20%, las empresas con mejor retorno aplican tres tácticas limpias. Primero, priorizan cursos técnicos directamente ligados a productividad, seguridad operacional o cumplimiento normativo (donde el 20% propio se recupera en menos mermas o accidentes) y recortan talleres genéricos de bajo impacto. Segundo, si la empresa es micro o pequeña y cumple las bases de ventas, deriva cursos de ofimática, finanzas y marketing digital hacia <strong>Despega Mipe</strong>, reservando su escaso cupo de franquicia tributaria para certificaciones especializadas que no existen en el catálogo gratuito. Tercero, revisa la conveniencia real de operar directo versus un OTIC, evaluando el costo de administración frente a la capacidad interna de gestión.</p>

<p>Para revisar el ecosistema completo de capacitación, intermediación OTIC y subsidios al empleo de la institución, profundiza en nuestra <a href="/guias/sence-2027-franquicia-tributaria-cursos-subsidios">guía completa de SENCE 2027</a> o vuelve al <a href="/sence">hub SENCE</a>.</p>`,
  },

  // ============================================
  // ARTÍCULO 2: Cursos SENCE Gratis 2027
  // ============================================
  {
    slug: 'cursos-sence-gratis-despega-mipe-talento-digital-2027',
    title: 'Cursos SENCE gratis 2027: guía para postular a Despega Mipe y Talento Digital',
    seoTitle: 'Cursos SENCE gratis 2027: Mipe y Talento',
    description:
      'Cómo acceder a cursos 100% gratuitos de SENCE en 2027: requisitos de Despega Mipe, becas Talento Digital con subsidios de conectividad y cuidado, y compatibilidad con BNE y BTM.',
    date: FECHA,
    updatedAt: FECHA,
    category: 'laboral',
    readingTime: 9,
    keywords: [
      'cursos sence gratis 2027',
      'despega mipe 2027 postular',
      'talento digital chile becas 2027',
      'cursos sence en linea certificado gratis',
      'subsidio conectividad talento digital',
    ],
    relatedCalculators: [
      'calculadora-bono-mujer-trabajadora',
      'calculadora-subsidio-unificado-empleo',
      'calculadora-sueldo-liquido',
      'calculadora-seguro-cesantia',
    ],
    relatedGuia: 'sence-2027-franquicia-tributaria-cursos-subsidios',
    disclaimerOrganismo: 'el Servicio Nacional de Capacitación y Empleo (SENCE)',
    sources: [
      { label: 'SENCE · Oferta de Cursos Gratuitos', url: 'https://www.sence.gob.cl/' },
      { label: 'Talento Digital para Chile · Becas', url: 'https://www.talentodigitalparachile.cl/' },
      { label: 'ChileAtiende · Cursos y Becas SENCE', url: 'https://www.chileatiende.gob.cl/' },
      { label: 'Bolsa Nacional de Empleo (BNE)', url: 'https://www.bne.cl/' },
      { label: 'AFC Chile · Fondo de Cesantía Solidario', url: 'https://www.afc.cl/' },
    ],
    faq: [
      {
        question: '¿Cuánto cuestan los cursos de Despega Mipe y Talento Digital en 2027?',
        answer:
          'Ambos programas son 100% gratuitos para quienes cumplen los requisitos de cada convocatoria. Ningún organismo autorizado puede cobrar matrícula, materiales obligatorios ni emisión de diploma al beneficiario.',
      },
      {
        question: '¿Puedo postular a Talento Digital si nunca he programado?',
        answer:
          'Sí. Las líneas Reinvéntate y Trainee están diseñadas precisamente para reconversión laboral; no piden título informático previo, pero sí superar pruebas de comprensión lógica y disponibilidad horaria intensiva.',
      },
      {
        question: '¿Pierdo mi Seguro de Cesantía o el Bono al Trabajo de la Mujer si tomo un curso SENCE?',
        answer:
          'No. Capacitarse en cursos gratuitos de SENCE es plenamente compatible con el cobro del Seguro de Cesantía (incluso fortalece tu perfil en la Bolsa Nacional de Empleo) y con la percepción de BTM, SEJ o el Subsidio Unificado al Empleo si mantienes empleo formal.',
      },
      {
        question: '¿Qué ocurre si me matriculo en un curso gratis SENCE y dejo de asistir?',
        answer:
          'El abandono injustificado o no cumplir el mínimo de asistencia digital puede provocar inhabilitación temporal para postular a nuevas becas financiadas por SENCE, porque cada cupo asignado consume presupuesto estatal.',
      },
      {
        question: '¿Los cursos gratuitos entregan subsidio de conectividad o apoyo para cuidar hijos?',
        answer:
          'Los complementos varían por línea y convocatoria. Talento Digital contempla subsidios de conectividad o avance y apoyos económicos para cuidado de dependientes en convocatorias habilitadas; revisa siempre las bases específicas antes de firmar matrícula.',
      },
    ],
    content: `<p>Capacitarse en Chile sin pagar matrículas de cientos de miles de pesos es totalmente viable si se conoce la diferencia entre los programas gratuitos de ${ext('https://www.sence.gob.cl/', 'SENCE')} y las fechas en que abren sus llamados. Mientras la reforma de la Ley N° 21.850 exige mayor cofinanciamiento a las empresas que usan franquicia tributaria, la oferta financiada directamente por el Estado mantiene tres puertas abiertas para microempresarios, personas cesantes y trabajadores que buscan reconvertirse hacia áreas tecnológicas o comerciales.</p>

<p>Puedes consultar el resumen rápido de programas y enlaces directos en nuestra ficha operativa de <a href="/empleo-chile/cursos-sence-gratis">cursos SENCE gratis 2027</a> o comparar cómo se complementan con los subsidios al empleo en el <a href="/sence">hub SENCE 2027</a>.</p>

<h2>Primera puerta: Despega Mipe para dueños y equipos de micro y pequeñas empresas</h2>
<p><strong>Despega Mipe</strong> está pensado para resolver un problema concreto del emprendimiento formal en Chile: la mayoría de las microempresas tienen una planilla anual por debajo de las 35 UTM (${formatCLP(Math.round(35 * UTM.valor))}) o son administradas por sus propios dueños sin tiempo para asistir a clases presenciales en horario comercial. El programa financia cursos 100% gratuitos, con amplia oferta <strong>e-learning</strong>, dirigidos a <strong>dueños, socios, representantes legales y trabajadores</strong> de micro y pequeñas empresas formalizadas ante el SII.</p>

<p>Su malla aborda las brechas que más dinero cuestan cuando se manejan por intuición: <strong>marketing digital y pauta publicitaria, administración financiera y flujo de caja, contabilidad práctica y tributación pyme, comercio electrónico (e-commerce) y ofimática aplicada (Excel intermedio y herramientas colaborativas)</strong>. Tomemos el caso de una dueña de tienda de insumos en Rancagua con dos trabajadores: sin gastar un peso de su flujo de caja ni depender de franquicia tributaria, puede inscribir a su equipo en turnos alternados de e-commerce y control de inventarios, validando su condición de Mipe directamente con ClaveÚnica y el RUT tributario de la empresa.</p>

<h2>Segunda puerta: Talento Digital para Chile (Reinvéntate y Trainee)</h2>
<p>Para personas que desean dar un salto salarial cambiando de rubro hacia tecnología, ${ext('https://www.talentodigitalparachile.cl/', 'Talento Digital para Chile')} opera bajo el formato de bootcamps intensivos impartidos por entidades capacitadoras seleccionadas por SENCE y el ecosistema industrial. Sus becas cubren el 100% del arancel en especialidades de alta demanda verificada: <strong>programación y desarrollo de software (Full Stack Java, JavaScript, Python), ciencia y análisis de datos, diseño UX/UI y ciberseguridad</strong>.</p>

<p>A diferencia de un taller asincrónico de 20 horas, un bootcamp exige constancia diaria —usualmente de lunes a viernes durante cuatro a seis meses— y trabajo en proyectos reales de portafolio. Para evitar que personas con talento abandonen por falta de recursos durante la cursada, las convocatorias contemplan <strong>subsidio de conectividad o de avance</strong> y <strong>apoyo económico para cuidado de personas dependientes</strong> (niños pequeños o adultos con dependencia bajo las reglas del llamado), verificables en ${ext('https://www.chileatiende.gob.cl/', 'ChileAtiende')} y en las bases publicadas en cada apertura.</p>

<p>Un ejemplo frecuente es el de un trabajador administrativo de Puerto Montt que gana cerca del ingreso mínimo vigente (${formatCLP(INGRESO_MINIMO.mensual)}) o acaba de quedar cesante: al ingresar a la línea <strong>Reinvéntate</strong> para personas desempleadas o <strong>Trainee</strong> para inserción laboral, obtiene formación intensiva en análisis de datos sin endeudarse con créditos educativos, sumando además acompañamiento de apresto laboral al egresar.</p>

<h2>Tercera puerta: Cursos en Línea SENCE de acceso abierto</h2>
<p>Si necesitas un certificado rápido para reforzar tu currículum en semanas —sin esperar ventanas concursales ni filtros socioeconómicos estrictos— el catálogo de <strong>Cursos en Línea</strong> en el portal de SENCE permite inscribirse durante todo el año solo con RUT chileno, edad igual o superior a 18 años y ClaveÚnica. Incluye módulos cortos de liderazgo, inglés laboral, herramientas de Google y Microsoft, gestión de proyectos, atención al cliente y alfabetización digital que entregan diploma descargable al aprobar la evaluación final.</p>

<h2>Cómo elegir ruta dentro de Talento Digital: programación, datos o ciberseguridad</h2>
<p>Una causa común de abandono en bootcamps gratuitos es postular al primer curso con cupo abierto sin evaluar afinidad diaria con la disciplina. Antes de marcar tu preferencia en el formulario de admisión conviene distinguir qué hace realmente cada perfil en su jornada laboral:</p>
<ul>
<li><strong>Desarrollo de software y programación Full Stack (Java, JavaScript o Python):</strong> Ideal si disfrutas construir aplicaciones paso a paso, depurar errores de código y resolver acertijos lógicos durante varias horas seguidas. Exige practicar fuera del horario de clases para consolidar un repositorio público de proyectos funcionales en GitHub.</li>
<li><strong>Análisis y ciencia de datos:</strong> Muy recomendable para personas con experiencia previa en administración, contabilidad, ingeniería comercial, logística o ventas que ya dominan planillas Excel. Permite aprender SQL, visualización de tableros e introducción a modelos analíticos sin partir de cero en comprensión de negocio.</li>
<li><strong>Ciberseguridad y operación defensiva:</strong> Orientado a perfiles metódicos con interés en redes, sistemas operativos, normativas de protección de datos y análisis de vulnerabilidades. En Chile la demanda crece en bancos, telecomunicaciones, retail y organismos estatales obligados por la nueva legislación marco de ciberseguridad.</li>
<li><strong>Diseño UX/UI:</strong> Adecuado para personas provenientes de comunicaciones, diseño gráfico, psicología o atención a clientes que buscan estructurar interfaces claras, realizar pruebas con usuarios y prototipar flujos digitales.</li>
</ul>

<h2>Despega Mipe en la práctica: cómo capacitar sin cerrar el negocio</h2>
<p>El mayor obstáculo en una microempresa —un taller mecánico en Talca, un minimarket en Valdivia o una cafetería familiar en La Serena— no es el precio del curso sino el tiempo operativo durante el horario de atención al público. Despega Mipe mitiga ese roce mediante aulas virtuales asincrónicas y sesiones grabadas que permiten estudiar en bloques de 45 a 60 minutos antes de abrir o al cerrar la caja.</p>

<p>Para extraer rentabilidad real en menos de un mes, asigna una meta comercial concreta antes de comenzar el curso: si tomas contabilidad práctica, aplica cada módulo a ordenar tu libro de compras y ventas y separar tus retiros personales de la caja del local; si eliges e-commerce o marketing digital, termina las clases con tu catálogo publicado, costos de despacho calculados y campañas medidas por costo de adquisición. Recuerda que pueden postular tanto los dueños o representantes legales como trabajadores contratados de la misma micro o pequeña empresa, validando la calidad de Mipe formalizada ante el SII.</p>

<h2>Errores administrativos que bloquean tu beca y cómo esquivarlos</h2>
<p>Cada convocatoria concentra miles de postulaciones para cupos limitados y muchos candidatos quedan eliminados por descuidos técnicos evitables:</p>
<ul>
<li><strong>Correos desactualizados o bandeja llena:</strong> El aviso de preselección y el enlace para rendir los test de Talento Digital suelen caducar en 48 a 72 horas. Usa un correo electrónico que revises a diario y añade los dominios <code>.gob.cl</code> y <code>talentodigitalparachile.cl</code> a remitentes seguros.</li>
<li><strong>No formalizar la matrícula electrónica a tiempo:</strong> Aprobar las pruebas no te matricula automáticamente; debes firmar el compromiso digital con ClaveÚnica ante la entidad ejecutora dentro del plazo asignado.</li>
<li><strong>Descuidar el registro de asistencia digital:</strong> En sesiones sincrónicas por videollamada la plataforma valida inicio y término con tu cuenta oficial. Conectarse desde un enlace sin iniciar sesión o desconectarse antes del cierre puede computar la clase como inasistente.</li>
<li><strong>Ignorar incompatibilidades de becas simultáneas:</strong> Por regla general no puedes cursar dos programas intensivos financiados por SENCE en paralelo; cierra y certifica primero tu curso actual antes de postular a una nueva convocatoria.</li>
</ul>

<h2>Matriz comparativa para elegir la beca correcta según tu situación</h2>
<div class="table-responsive"><table><thead><tr><th>Situación actual</th><th>Programa recomendado</th><th>Exigencia principal</th><th>Ventaja diferencial</th></tr></thead><tbody><tr><td>Dueño, socio o trabajador de pyme formal</td><td><strong>Despega Mipe</strong></td><td>Empresa formalizada en tramo Mipe (SII)</td><td>E-learning flexible en finanzas, contabilidad, e-commerce y marketing digital.</td></tr><tr><td>Cesante o reconversión hacia empleos TI</td><td><strong>Talento Digital (Reinvéntate / Trainee)</strong></td><td>Aprobar test de admisión y dedicación diaria</td><td>Bootcamp intensivo + subsidio de conectividad/avance y cuidado de dependientes.</td></tr><tr><td>Necesito certificado breve en 2 a 4 semanas</td><td><strong>Cursos en Línea SENCE</strong></td><td>Mayor de 18 años con RUT y ClaveÚnica</td><td>Matrícula inmediata todo el año a ritmo propio sin cupos agotados.</td></tr><tr><td>Trabajo en empresa formal &gt;= 35 UTM</td><td><strong>Franquicia Tributaria (vía empleador)</strong></td><td>Solicitud a RR.HH. / empresa 1ª Categoría</td><td>Permite elegir OTEC específica con código SENCE (copago 20% cargo empresa).</td></tr></tbody></table></div>

<h2>Cómo preparar una postulación exitosa paso a paso</h2>
<ol class="steps">
<li><strong>Actualiza tu ClaveÚnica y correo habitual:</strong> Todas las notificaciones de selección, pruebas técnicas y firma electrónica de matrícula llegan por correo y suelen dar plazos cortos de 48 a 72 horas para confirmar el cupo.</li>
<li><strong>Revisa tu Cartola Hogar (RSH) y cotizaciones:</strong> Varios llamados focalizados de Talento Digital y programas regionales priorizan hasta el 80% del Registro Social de Hogares o validan condición de cesantía mediante cotizaciones previsionales recientes. Si tus ingresos bajaron hace poco, solicita actualización en nuestro <a href="/tramites/simulador-tramo-rsh">simulador y guía de tramo RSH</a>.</li>
<li><strong>Activa tu perfil en la Bolsa Nacional de Empleo:</strong> Mantener actualizado el currículum en ${ext('https://www.bne.cl/', 'bne.cl')} no solo abre postulaciones laborales; resulta indispensable si estás cobrando el Fondo de Cesantía Solidario en ${ext('https://www.afc.cl/', 'AFC Chile')}.</li>
<li><strong>Prepárate para el test de admisión de Talento Digital:</strong> Antes de rendir la evaluación en línea busca un lugar silencioso con conexión estable; las pruebas miden comprensión lectora, razonamiento lógico-matemático básico y motivación para completar el programa.</li>
<li><strong>Calcula tu disponibilidad real antes de aceptar la beca:</strong> Verifica si el horario sincrónico calza con tu trabajo o responsabilidades familiares. La asistencia se fiscaliza digitalmente con ClaveÚnica y no cumplir el mínimo exigido deja el curso reprobado.</li>
</ol>

<h2>Cómo combinar cursos gratis con subsidios SENCE y búsqueda de empleo</h2>
<p>Una ventaja poco difundida es la acumulación inteligente de beneficios públicos. Si estás trabajando con contrato formal y sueldo acotado mientras estudias un curso nocturno de Despega Mipe o un curso en línea, puedes postular simultáneamente al <strong>Bono al Trabajo de la Mujer (BTM)</strong> o revisar tu calce en la transición hacia el <strong>Subsidio Unificado al Empleo (Ley N° 21.808)</strong>. Verifica ambos montos en la <a href="/calculadoras/calculadora-bono-mujer-trabajadora">calculadora BTM</a> y en la <a href="/calculadoras/calculadora-subsidio-unificado-empleo">calculadora de Subsidio Unificado al Empleo</a>.</p>

<p>Por otro lado, si atraviesas un despido reciente, coordina primero tu finiquito y tus giros de seguro de cesantía en el <a href="/cesantia">hub de Cesantía</a>, inscríbete en BNE y aprovecha esos meses financiados para completar una certificación SENCE con empleabilidad comprobada antes de volver a postular en el sector privado o en el Estado a través de nuestro <a href="/empleo-chile">hub Empleo Chile 2027</a>.</p>

<p>Para conocer también las reglas empresariales de la reforma tributaria y la estructura legal completa de la institución, consulta nuestra <a href="/guias/sence-2027-franquicia-tributaria-cursos-subsidios">guía completa de SENCE 2027</a>.</p>`,
  },

  // ============================================
  // ARTÍCULO 3: Cómo postular a Empleos Públicos Chile 2027
  // ============================================
  {
    slug: 'como-postular-empleos-publicos-chile-2027',
    title: 'Cómo postular a Empleos Públicos en Chile 2027 paso a paso sin rechazos formales',
    seoTitle: 'Postular a Empleos Públicos Chile 2027',
    description:
      'Manual práctico para postular en empleospublicos.cl en 2027: carpeta de documentos obligatorios, cómo leer la renta bruta EUS, filtro de admisibilidad y etapas de selección.',
    date: FECHA,
    updatedAt: FECHA,
    category: 'laboral',
    readingTime: 9,
    keywords: [
      'como postular a empleos publicos chile 2027',
      'empleospublicos cl requisitos documentos',
      'admisibilidad empleos publicos',
      'sueldo liquido empleos publicos chile',
      'concursos contrata planta servicio civil',
    ],
    relatedCalculators: [
      'calculadora-sueldo-liquido',
      'calculadora-finiquito',
      'calculadora-vacaciones-proporcionales',
      'calculadora-boleta-honorarios',
    ],
    relatedGuia: 'empleos-publicos-escala-unica-sueldos-chile-2027',
    disclaimerOrganismo: 'la Dirección Nacional del Servicio Civil y el organismo público convocante',
    sources: [
      { label: 'Portal Empleos Públicos · Servicio Civil', url: 'https://www.empleospublicos.cl/' },
      { label: 'Dirección Nacional del Servicio Civil', url: 'https://www.serviciocivil.cl/' },
      { label: 'ChileAtiende · Postulación a Empleos Públicos', url: 'https://www.chileatiende.gob.cl/' },
      { label: 'DIPRES · Dirección de Presupuestos', url: 'https://www.dipres.gob.cl/' },
      { label: 'Bolsa Nacional de Empleo (BNE)', url: 'https://www.bne.cl/' },
    ],
    faq: [
      {
        question: '¿Por qué me dejan fuera de un concurso en empleospublicos.cl aunque cumplo el perfil?',
        answer:
          'La causa número uno de eliminación temprana es el incumplimiento documental en la etapa de admisibilidad: subir un certificado de experiencia sin timbre/firma o sin fechas exactas de inicio y término, omitir la cédula por ambos lados o adjuntar un formato de currículum distinto al exigido en las bases.',
      },
      {
        question: '¿Sirven las cotizaciones de AFP para acreditar experiencia laboral en el Estado?',
        answer:
          'Normalmente NO bastan por sí solas. Las bases exigen certificados de experiencia emitidos por el empleador (o resoluciones/decretos si trabajaste en el sector público) que detallen cargo, funciones desempeñadas y periodo exacto; las cotizaciones solo operan como respaldo complementario si las bases lo permiten.',
      },
      {
        question: '¿La renta bruta que aparece en la oferta es lo que recibiré todos los meses?',
        answer:
          'No exactamente. Primero debes restar AFP, salud (7% o plan Isapre) e Impuesto Único de Segunda Categoría (no se descuenta 0,6% de seguro de cesantía en Estatuto Administrativo). Además, si la oferta informa renta bruta mensualizada incluyendo bono de modernización trimestral, ocho meses al año recibirás un monto menor y cuatro meses (marzo, junio, septiembre y diciembre) recibirás un pago mayor.',
      },
      {
        question: '¿Cuánto demora normalmente un proceso en empleospublicos.cl?',
        answer:
          'Un concurso de contrata o planta suele tardar entre seis semanas y cuatro meses desde el cierre de postulaciones hasta la notificación de selección, ya que atraviesa admisibilidad, análisis curricular, evaluación técnica, entrevista psicolaboral y entrevista final ante comité.',
      },
      {
        question: '¿Puedo postular a un cargo público si vengo exclusivamente del sector privado?',
        answer:
          'Sí. Las convocatorias abiertas en empleospublicos.cl reciben postulantes del sector privado y público en igualdad de condiciones, salvo los concursos internos de promoción de planta restringidos expresamente a funcionarios de carrera.',
      },
    ],
    content: `<p>Miles de profesionales, técnicos y administrativos con excelente trayectoria pierden oportunidades en ${ext('https://www.empleospublicos.cl/', 'empleospublicos.cl')} antes de que alguien lea su experiencia laboral. El motivo rara vez es falta de mérito: los concursos administrados bajo lineamientos de la ${ext('https://www.serviciocivil.cl/', 'Dirección Nacional del Servicio Civil')} aplican reglas estrictas de legalidad formal donde un archivo incompleto o un certificado mal fechado implica eliminación automática en el primer filtro.</p>

<p>Si ya estás mirando un aviso con grado y renta publicada y quieres saber cuánto te quedará líquido cada mes y cómo impactaría un eventual reajuste escalonado, prueba nuestro <a href="/empleo-chile/escala-unica-sueldos">simulador de Escala Única de Sueldos (EUS)</a>.</p>

<h2>Paso 1: arma tu carpeta maestra con ClaveÚnica antes de ver ofertas</h2>
<p>Las convocatorias públicas suelen permanecer abiertas apenas entre cinco y diez días hábiles. Si esperas a encontrar la vacante ideal para pedir certificados a ex empleadores, llegarás tarde al cierre de la plataforma (que bloquea envíos exactamente a la hora fijada en las bases, muchas veces a las 14:00 o 17:00 horas, no a medianoche). Mantén una carpeta digital lista en PDF livianos con los seis documentos base que repiten casi todas las convocatorias consultables en ${ext('https://www.chileatiende.gob.cl/', 'ChileAtiende')}:</p>

<ul>
<li><strong>Cédula de identidad vigente</strong> escaneada por ambos lados en un solo archivo legible.</li>
<li><strong>Certificado de título profesional, técnico o licencia de enseñanza media</strong> descargado con código de verificación (Mineduc o universidad) y apostillado/convalidado si estudiaste en el extranjero.</li>
<li><strong>Certificados de experiencia laboral específica y general:</strong> Deben llevar membrete, firma o timbre del área de personas de tu empleador anterior, indicar explícitamente <strong>cargo, funciones ejecutadas y fechas de inicio y término (día/mes/año)</strong>. Los contratos de trabajo sin finiquito o las meras cartolas de AFP suelen ser declarados insuficientes porque no prueban funciones ni término real.</li>
<li><strong>Diplomas de capacitación y posgrados</strong> que especifiquen horas cronológicas o pedagógicas y año de realización; muchos concursos solo puntúan cursos de los últimos cinco años con un mínimo de 16 o 20 horas.</li>
<li><strong>Currículum vitae en formato libre y formato estandarizado</strong> del portal, asegurando que las fechas coincidan al milímetro con los certificados adjuntos.</li>
<li><strong>Declaraciones juradas simples</strong> exigidas por el Estatuto Administrativo (no estar inhabilitado, no haber cesado por calificación deficiente o medida disciplinaria), las cuales habitualmente se descargan como anexos desde las mismas bases del concurso.</li>
</ul>

<h2>Paso 2: lee la oferta más allá del título — cómo traducir la renta bruta a líquido real</h2>
<p>Cada ficha publicada informa calidad jurídica (contrata, planta o Alta Dirección Pública), estamento, grado EUS y <strong>renta bruta promedio mensual</strong>. No confundas ese monto con sueldo líquido ni supongas que todos los meses entra idéntica suma a tu cuenta bancaria. Dos factores cambian el número final que recibes:</p>

<p>Primero, los descuentos legales obligatorios del Estatuto Administrativo: cotización de AFP (10% más comisión de tu administradora, topada a 90 UF), salud (7% Fonasa o plan pactado en Isapre) e Impuesto Único de Segunda Categoría del SII. A diferencia del sector privado, en planta y contrata <strong>no se descuenta el 0,6% de Seguro de Cesantía</strong>. Segundo, la <strong>estacionalidad del bono de modernización (PMG)</strong>, que en la gran mayoría de los servicios de la ${ext('https://www.dipres.gob.cl/', 'DIPRES')} se paga en marzo, junio, septiembre y diciembre.</p>

<div class="numeric-example">
<h3>Tres ejemplos concretos de ofertas publicadas convertidas a bolsillo</h3>
<ul>
<li><strong>Oferta Profesional Contrata Grado 12 (renta bruta promedio publicada $1.620.000):</strong> Con AFP Uno y Fonasa 7%, los descuentos estimados suman ${formatCLP(ART3_CONTRATA_G12.descuentosActual.totalDescuentosCLP)} (AFP ${formatCLP(ART3_CONTRATA_G12.descuentosActual.afpCLP)}, salud ${formatCLP(ART3_CONTRATA_G12.descuentosActual.saludCLP)}, impuesto único ${formatCLP(ART3_CONTRATA_G12.descuentosActual.impuestoUnicoCLP)}, cesantía $0), dejando un líquido promedio referencial de <strong>${formatCLP(ART3_CONTRATA_G12.descuentosActual.liquidoEstimadoCLP)}</strong>.</li>
<li><strong>Oferta Administrativo Contrata Grado 16 (renta bruta promedio publicada $1.080.000):</strong> Con AFP Modelo y Fonasa 7%, el líquido promedio estimado alcanza <strong>${formatCLP(ART3_ADMIN_G16.descuentosActual.liquidoEstimadoCLP)}</strong>.</li>
<li><strong>Efecto bono trimestral en un Profesional Grado 10 (base $560.000 + asig. profesional $540.000 + otras $170.000 + modernización trimestral $1.140.000):</strong> La ficha publicaría un bruto promedio de ${formatCLP(ART3_CON_TRIM.brutoMensualPromedioActualCLP)}, pero durante ocho meses del año tu bruto efectivo será <strong>${formatCLP(ART3_CON_TRIM.brutoMesSinTrimestralCLP)}</strong> y en los cuatro meses con bono saltará a <strong>${formatCLP(ART3_CON_TRIM.brutoMesConTrimestralCLP)}</strong>. Organizar tus gastos fijos mirando el mes normal evita endeudarte en abril o agosto.</li>
</ul>
</div>

<h2>Paso 3: entiende las cinco etapas del concurso y dónde se ganan los puntos</h2>
<p>Los procesos de selección de empleos públicos están pautados en bases públicas que incluyen la matriz exacta de ponderación. Leer esa tabla antes de postular permite saber si vale la pena invertir tiempo:</p>

<div class="table-responsive"><table><thead><tr><th>Etapa del proceso</th><th>Qué evalúa el comité</th><th>Error fatal más frecuente</th></tr></thead><tbody><tr><td><strong>1. Admisibilidad formal</strong></td><td>Cumplimiento exacto de título, anexos y certificados exigidos</td><td>Olvidar un anexo obligatorio o adjuntar certificado sin fechas exactas de inicio/fin.</td></tr><tr><td><strong>2. Evaluación curricular</strong></td><td>Años de experiencia pertinente, cursos acreditados y posgrados</td><td>Subir cursos sin horas indicadas o no acreditar funciones vinculadas al perfil del cargo.</td></tr><tr><td><strong>3. Prueba técnica o caso</strong></td><td>Dominio normativo, software, compras públicas o gestión del área</td><td>No leer la ley orgánica ni los objetivos estratégicos vigentes del servicio convocante.</td></tr><tr><td><strong>4. Evaluación psicolaboral</strong></td><td>Competencias conductuales, trabajo en equipo, probidad y estrés</td><td>Responder con frases genéricas sin ejemplos verificables de situaciones laborales pasadas.</td></tr><tr><td><strong>5. Entrevista final (comité)</strong></td><td>Adecuación al cargo, criterio público y motivación concreta</td><td>Desconocer la diferencia entre planta/contrata o el alcance territorial del ministerio.</td></tr></tbody></table></div>

<h2>Radiografía de un certificado de experiencia que sí aprueba admisibilidad</h2>
<p>Si quieres evitar la causal más frecuente de rechazo en la primera semana de revisión, audita cada certificado laboral que subirás al portal con esta lista de siete puntos obligatorios: (1) razón social y RUT de la institución o empresa emisora; (2) tu nombre completo y RUT sin errores; (3) denominación exacta del cargo desempeñado; (4) descripción concreta de tres a cinco funciones principales alineadas con el perfil del concurso al que postulas; (5) fecha de inicio y fecha de término expresadas en formato día/mes/año (si sigues trabajando allí, debe indicar explícitamente "a la fecha" con una fecha de emisión reciente, idealmente no mayor a 30 o 60 días según exijan las bases); (6) nombre, cargo y firma manuscrita con timbre o firma electrónica avanzada de jefatura o recursos humanos; y (7) correo institucional o teléfono de verificación.</p>

<p>¿Qué sucede si trabajaste varios años a <strong>honorarios o por cuenta propia</strong>? En esos casos la sola cartola del SII tampoco acredita funciones. Solicita a tus clientes o servicios públicos mandantes certificados de prestación de servicios o actas de recepción conforme que indiquen periodo y materias ejecutadas, y acompáñalos en un solo PDF ordenado junto al resumen de boletas emitidas para demostrar continuidad real.</p>

<h2>Planta, contrata y Alta Dirección Pública: cómo cambia tu estrategia según la modalidad</h2>
<p>Aunque todos los avisos comparten el mismo portal, la dinámica interna de selección varía sustancialmente según la calidad jurídica convocada:</p>
<ul>
<li><strong>Concursos a contrata:</strong> Constituyen el volumen principal de vacantes. Suelen priorizar experiencia específica demostrable en funciones muy parecidas a las del cargo y disponibilidad de ingreso relativamente pronta. La contratación rige hasta el 31 de diciembre del año en curso y se renueva anualmente según evaluación y presupuesto.</li>
<li><strong>Concursos públicos de planta:</strong> Son procesos formales regulados en detalle por el Estatuto Administrativo para cubrir cargos titulares permanentes. Exigen puntajes más rígidos en formación académica, años de servicio y capacitaciones certificadas, y la toma de razón del nombramiento puede demorar varias semanas adicionales.</li>
<li><strong>Alta Dirección Pública (ADP):</strong> Aplica a directores nacionales, directores regionales y jefaturas de división de primer y segundo nivel jerárquico. Intervienen empresas consultoras especializadas que realizan entrevistas por competencias directivas y verificación de referencias de pares y subalternos, conformando una nómina final que decide la autoridad competente bajo un convenio de desempeño a tres años.</li>
</ul>

<h2>Cómo prepararte para la prueba técnica y la entrevista psicolaboral del Servicio Civil</h2>
<p>Una vez superada la admisibilidad y el puntaje curricular, dos filtros deciden quién llega a la terna final. Para la <strong>prueba técnica</strong>, el método más efectivo consiste en descargar tres documentos públicos del servicio convocante antes del examen: su ley orgánica, la cuenta pública más reciente y las definiciones estratégicas en DIPRES. Si el cargo toca compras, contrataciones o presupuesto, repasa nociones actualizadas de la Ley de Compras Públicas (Mercado Público), el Estatuto Administrativo (Ley N° 18.834), la Ley de Procedimiento Administrativo (Ley N° 19.880) y la Ley de Probidad y Transparencia.</p>

<p>En la <strong>entrevista psicolaboral y ante comité</strong>, los evaluadores utilizan entrevistas por incidentes críticos: en lugar de preguntar definiciones teóricas, piden relatar una situación laboral real en la que resolviste un conflicto con un usuario, detectaste un error en un expediente o coordinaste un equipo bajo plazos legales estrechos. Prepara cuatro historias breves estructuradas en contexto, acción concreta que ejecutaste personalmente y resultado verificable, demostrando orientación al servicio ciudadano, apego a la probidad administrativa y capacidad para trabajar con equipos multidisciplinarios.</p>

<h2>Cómo gestionar tu renuncia al sector privado sin quedarte sin flujo de caja</h2>
<p>Un error delicado al ganar un concurso estatal es renunciar al empleo privado apenas recibes un llamado telefónico informal de recursos humanos. En la Administración del Estado el vínculo solo queda firme cuando existe <strong>notificación formal de selección y fecha confirmada de asunción de funciones</strong> (en muchos casos mientras se tramita el decreto o resolución ante Contraloría). Adicionalmente, el primer pago mensual en un servicio público puede sufrir un desfase administrativo de 30 a 45 días mientras se activa tu ficha presupuestaria y se liquida el mes inicial.</p>

<p>Por seguridad financiera, coordina tu fecha de salida con al menos un mes de colchón líquido, revisa las vacaciones que deberán pagarte al renunciar en nuestra <a href="/calculadoras/calculadora-vacaciones-proporcionales">calculadora de vacaciones proporcionales</a> y estima tu liquidación final de salida con la <a href="/calculadoras/calculadora-finiquito">calculadora de finiquito</a> antes de entregar la carta formal.</p>

<h2>Paso 4: qué hacer mientras esperas resultados o si quedas en lista elegible</h2>
<p>Un dato poco aprovechado: si llegas a la etapa final y quedas como segundo o tercer lugar en la nómina de postulantes idóneos, varios servicios mantienen esa nómina vigente durante meses para proveer vacantes equivalentes sin abrir un nuevo concurso. Mantén tu teléfono y correo atentos incluso semanas después del cierre.</p>

<p>Mientras avanzan las etapas, no detengas tus ingresos ni tus postulaciones paralelas. Mantén activo tu currículum en la ${ext('https://www.bne.cl/', 'Bolsa Nacional de Empleo (bne.cl)')}, refuerza tu perfil técnico con certificaciones gratuitas de <a href="/empleo-chile/cursos-sence-gratis">cursos SENCE gratis 2027</a> y, si recibes una oferta del sector privado en el intertanto, compara ambas opciones en igualdad de condiciones usando la <a href="/calculadoras/calculadora-sueldo-liquido">calculadora de sueldo líquido</a> y revisando tus derechos laborales en el <a href="/empleo-chile">hub Empleo Chile 2027</a>.</p>

<p>Para dominar en profundidad la arquitectura de los 28 grados del DL N° 249, las asignaciones de zona, bienios y servicios fiscalizadores, continúa leyendo nuestra <a href="/guias/empleos-publicos-escala-unica-sueldos-chile-2027">guía completa de Empleos Públicos y Escala Única de Sueldos 2027</a>.</p>`,
  },

  // ============================================
  // ARTÍCULO 4: Pases Parques CONAF 2027
  // ============================================
  {
    slug: 'pases-parques-conaf-2027-entradas-requisitos',
    title: 'Pases Parques CONAF 2027: cómo comprar entradas en pasesparques.cl sin contratiempos',
    seoTitle: 'Pases Parques CONAF 2027: entradas y reglas',
    description:
      'Paso a paso para emitir entradas en pasesparques.cl en 2027: boletos gratis <=12 y >=60 años, pago efectivo Sencillito 48 h, prohibición mascotas Ley SBAP y checklist sin señal.',
    date: FECHA,
    updatedAt: FECHA,
    category: 'familia',
    readingTime: 9,
    keywords: [
      'pasesparques cl 2027 entradas',
      'entradas parques nacionales conaf 2027',
      'ticket gratis adulto mayor ninos conaf',
      'pagar pasesparques en sencillito',
      'puedo llevar perro parque nacional chile',
    ],
    relatedCalculators: ['calculadora-costo-viaje', 'calculadora-horas-extra'],
    relatedGuia: 'conaf-parques-nacionales-pasesparques-brigadistas-2027',
    disclaimerOrganismo: 'la Corporación Nacional Forestal (CONAF)',
    sources: [
      { label: 'Pases Parques · Portal Oficial de Entradas', url: 'https://www.pasesparques.cl/' },
      { label: 'CONAF · Parques Nacionales y Reservas', url: 'https://www.conaf.cl/parques-nacionales/' },
      { label: 'BCN · Ley N° 21.600 (Ley SBAP)', url: 'https://www.bcn.cl/leychile/navegar?idNorma=1195666' },
      { label: 'ChileAtiende · Ingreso a Parques Nacionales', url: 'https://www.chileatiende.gob.cl/' },
    ],
    faq: [
      {
        question: '¿Se pueden comprar entradas en efectivo directamente en la puerta del parque?',
        answer:
          'En la gran mayoría de las unidades administradas mediante pasesparques.cl la compra es anticipada y digital. Si prefieres pagar en efectivo, debes reservar primero en el sitio web y cancelar el cupón en un punto Sencillito al menos 48 horas antes de tu visita.',
      },
      {
        question: '¿Cómo saco la entrada gratis para niños hasta 12 años y adultos mayores de 60?',
        answer:
          'Al armar tu carrito en pasesparques.cl debes agregar a cada niño o niña hasta 12 años y adulto mayor desde 60 años (chilenos o residentes) con su RUT real. El sistema calculará costo $0 para ellos, pero emitirá un ticket digital nominativo con código QR que deben presentar en portería junto a su carnet. Los extranjeros de 60+ sin residencia pagan tarifa general extranjera salvo norma específica del parque.',
      },
      {
        question: '¿Por qué no aparecen todavía todos los precios exactos de 2027 en blogs externos?',
        answer:
          'Porque las tarifas de CONAF se reajustan cada año según la variación oficial del IPC tras una pausa temporal de venta a fin de año y la apertura gradual del calendario 2027 desde diciembre de 2026. El valor vigente real siempre se confirma al seleccionar fecha en pasesparques.cl.',
      },
      {
        question: '¿Qué pasa si ya tengo reservado camping o refugio dentro del parque?',
        answer:
          'Contar con una reserva vigente en un alojamiento o camping concesionado al interior de la unidad asegura disponibilidad de acceso; lleva siempre el comprobante de esa reserva junto con tus pases nominativos y documentos de identidad.',
      },
      {
        question: '¿Existe alguna excepción para entrar con mascotas pequeñas o en auto cerrado?',
        answer:
          'No. Por normativa de conservación bajo la Ley SBAP está estrictamente prohibido el ingreso de perros, gatos u otras mascotas, aunque permanezcan con correa, bolso transportador o dentro del vehículo, para evitar transmisión de enfermedades y estrés a la fauna silvestre.',
      },
    ],
    content: `<p>Planificar una escapada familiar a un parque nacional en Chile durante el verano o los feriados de 2027 requiere mucho más que cargar el auto y partir temprano. Desde la masificación del sistema digital ${ext('https://www.pasesparques.cl/', 'pasesparques.cl')}, los aforos diarios se completan con días de anticipación en unidades muy demandadas —como Río Clarillo, Radal Siete Tazas, Conguillío, Queulat o Torres del Paine— y miles de visitantes pierden su viaje en portería por detalles evitables como no haber emitido boletos de cortesía para los niños o llegar sin cobertura móvil para abrir el correo.</p>

<p>Antes de iniciar tu reserva, arma la composición exacta de tu grupo en nuestro <a href="/conaf/parques-nacionales">planificador de pasesparques.cl y directorio de 20 parques CONAF</a> para obtener tu checklist personalizado y evitar bloqueos en terreno.</p>

<h2>Calendario 2027 y ajuste anual por IPC: cómo consultar tarifas sin caer en precios desactualizados</h2>
<p>Cada fin de año el sistema de ${ext('https://www.conaf.cl/parques-nacionales/', 'CONAF')} aplica un reajuste anual de tarifas vinculado a la variación del Índice de Precios al Consumidor (IPC). Debido a ese proceso administrativo suele producirse una pausa breve en la venta online hacia el término del calendario anterior, seguida de la apertura progresiva de fechas para la temporada 2027 desde diciembre de 2026.</p>

<p>Por ese motivo conviene desconfiar de listados de precios copiados de temporadas viejas: el valor real y definitivo que pagará tu grupo según categoría (adulto nacional o residente, adolescente de 13 a 17 años, persona con credencial de discapacidad o visitante extranjero) se despliega actualizado en pantalla al momento de elegir parque y día dentro de pasesparques.cl y puede verificarse también en las fichas informativas de ${ext('https://www.chileatiende.gob.cl/', 'ChileAtiende')}.</p>

<h2>Boletos nominativos y el error más común con niños y personas mayores</h2>
<p>Una confusión sumamente habitual en familias multigeneracionales es comprar únicamente los boletos de los adultos que pagan y dejar fuera del formulario a los abuelos o a los niños pequeños "porque entran gratis". En pasesparques.cl <strong>todos los asistentes ocupan cupo en el aforo diario y necesitan un boleto nominativo con RUT o pasaporte</strong>.</p>

<p>En el caso de <strong>niños y niñas hasta 12 años y personas mayores desde 60 años chilenos o residentes</strong>, la tarifa es $0, pero el portal emite un <strong>ticket digital de cortesía</strong> obligatorio (en contraste, los turistas extranjeros de 60 o más años no tienen exención general por edad y deben adquirir entrada internacional, salvo norma especial del parque). Veamos cómo se estructura un viaje típico de seis personas al <strong>Parque Nacional Radal Siete Tazas</strong> en la Región del Maule:</p>

<div class="numeric-example">
<h3>Ejemplo de emisión familiar: 6 integrantes en Radal Siete Tazas</h3>
<ul>
<li><strong>Composición del grupo:</strong> 2 adultos nacionales (18–59 años), 1 adolescente (15 años), 2 niños hasta 12 años y 1 abuela de 66 años.</li>
<li><strong>Tickets nominativos totales a emitir en pasesparques.cl:</strong> <strong>${ART4_FAMILIA_RADAL.totalTicketsNominativosEmitir} boletos individuales</strong> (cada uno asociado a su RUT exacto).</li>
<li><strong>Boletos de cortesía ($0 obligatorios):</strong> <strong>${ART4_FAMILIA_RADAL.boletosCortesiaObligatorios}</strong> (${ART4_FAMILIA_RADAL.detalleCortesia.ninosMenores12Nacionales} niños &lt;= 12 + ${ART4_FAMILIA_RADAL.detalleCortesia.adultosMayores60Nacionales} adulto mayor &gt;= 60).</li>
<li><strong>Boletos pagados nacionales:</strong> <strong>${ART4_FAMILIA_RADAL.boletosPagadosNacionales}</strong> (2 adultos + 1 adolescente). Si hubiera un integrante con credencial del Registro Nacional de la Discapacidad o un amigo extranjero sin residencia, se seleccionan sus categorías específicas en el mismo pedido.</li>
</ul>
</div>

<h2>Cómo pagar paso a paso: tarjeta online vs efectivo en Sencillito (regla 48 horas)</h2>
<p>No es indispensable tener tarjeta de crédito bancaria para conocer las áreas protegidas de Chile. El portal oficial dispone de dos mecanismos claramente diferenciados:</p>

<div class="table-responsive"><table><thead><tr><th>Medio de pago</th><th>Plazo mínimo antes de viajar</th><th>Cómo recibes el pase</th><th>Recomendación práctica</th></tr></thead><tbody><tr><td><strong>Online (débito, crédito o transferencia)</strong></td><td>Idealmente días antes por aforo; validación rápida</td><td>Correo electrónico con PDF y código QR casi inmediato</td><td>Revisa carpeta de spam y descarga el PDF apenas llegue la confirmación.</td></tr><tr><td><strong>Efectivo en puntos Sencillito (+3.000 locales)</strong></td><td><strong>Mínimo 48 horas de anticipación</strong> obligatorias</td><td>Recibes el QR tras acreditarse el pago en efectivo</td><td>No dejes el pago para la tarde anterior: sin las 48 h la entrada no se valida en portería.</td></tr></tbody></table></div>

<h2>Cuatro alertas rojas que pueden arruinar tu viaje si no las revisas antes</h2>
<ol class="steps">
<li><strong>Prohibición absoluta de mascotas (Ley SBAP):</strong> Bajo la normativa ambiental vigente (${ext('https://www.bcn.cl/leychile/navegar?idNorma=1195666', 'Ley N° 21.600')}) no se permite el acceso con perros, gatos ni ningún otro animal de compañía. Los guardaparques rechazan el ingreso incluso si el animal va en mochila, correa corta o dentro del auto estacionado. Planifica guardería o alojamiento externo antes de viajar.</li>
<li><strong>Código QR sin señal celular:</strong> Desde Bosque Fray Jorge hasta Chiloé y la Carretera Austral, la mayoría de las porterías carecen de cobertura 4G. Nunca confíes en "abrir el correo llegando allá": descarga el archivo PDF en tu teléfono, saca capturas de pantalla de cada QR con el brillo disponible y, si viajas en grupo grande, lleva una copia impresa de respaldo.</li>
<li><strong>Cédula o pasaporte coincidente:</strong> Al ser entradas nominativas, el guardaparque puede exigir cédula de identidad física, pasaporte o credencial de discapacidad para verificar edades de cortesía y titularidad del pase. Errores de tipeo en el RUT complican el ingreso.</li>
<li><strong>Circuitos de montaña y reservas concesionadas:</strong> Quienes tienen reserva de camping, refugio o cabaña concesionada dentro de una unidad tienen asegurada la disponibilidad de entrada llevando su comprobante. En <strong>Parque Nacional Torres del Paine</strong>, si realizarás circuitos largos como el <strong>Macizo Paine ("La O")</strong> (como en un viaje planificado de ${ART4_PAINE_O.totalVisitantes} senderistas con pernoctación), además de tu pase en pasesparques.cl debes gestionar el registro complementario y acreditar tus campamentos confirmados.</li>
</ol>

<h2>Paso a paso dentro de pasesparques.cl: elegir sector, ingresar RUT y guardar el QR</h2>
<p>Aunque la interfaz del portal oficial es directa, conviene seguir un orden estricto para no comprar el sector equivocado ni perder el correo de confirmación:</p>
<ol class="steps">
<li><strong>Selecciona la unidad y verifica el sector exacto de ingreso:</strong> Varios parques poseen entradas separadas por decenas de kilómetros de ruta. En <strong>Parque Nacional La Campana</strong> debes elegir entre Granizo, Cajón Grande o Palmar de Ocoa; en <strong>Conguillío</strong> entre acceso Truful-Truful o Captrén; en <strong>Radal Siete Tazas</strong> entre sector Siete Tazas o Parque Inglés; y en <strong>Alerce Costero</strong> entre sector Mirador o Chaihuín. Comprar un sector distinto obliga a dar vueltas largas o impide acceder si el aforo del otro acceso está lleno.</li>
<li><strong>Elige la fecha y confirma disponibilidad de aforo:</strong> Si la fecha aparece agotada en verano, revisa días de semana (martes a jueves suelen liberar mayor disponibilidad) o comprueba si cuentas con reserva de alojamiento concesionado al interior.</li>
<li><strong>Registra uno por uno a todos los visitantes:</strong> Ingresa nombre, apellidos, RUT o pasaporte y categoría de edad o residencia de cada persona, incluyendo obligatoriamente a los niños hasta 12 años y adultos mayores de 60 años chilenos o residentes para emitir sus pases de cortesía a costo $0.</li>
<li><strong>Revisa dos veces el correo electrónico antes de pagar:</strong> Un error de una sola letra en el email retrasa la recepción del PDF con los códigos QR. Si eliges pago en efectivo mediante Sencillito, descarga el comprobante de recaudación de inmediato y págalo cumpliendo el mínimo de 48 horas de anticipación.</li>
<li><strong>Archiva los QR en modo sin conexión:</strong> Guarda el PDF en la carpeta de descargas locales del teléfono, toma capturas de pantalla nítidas de cada boleto y compártelas en el chat familiar antes de tomar carretera para que más de un celular lleve respaldo en caso de quedarse sin batería.</li>
</ol>

<h2>Horarios límite en senderos, alertas climáticas y cierres preventivos en verano e invierno</h2>
<p>Tener entrada comprada no autoriza a iniciar cualquier caminata a cualquier hora de la tarde. En parques de montaña y cordillera —como Altos de Lircay (subida al Enladrillado), Huerquehue (sendero Los Lagos), Queulat (mirador Ventisquero Colgante), Cerro Castillo o Base Torres en Torres del Paine— los guardaparques aplican <strong>horarios máximos de ingreso al sendero</strong> para garantizar que todos los caminantes regresen con luz natural. Llegar después del corte horario bloquea el paso al mirador aunque el pase esté vigente para ese día.</p>

<p>También es indispensable consultar las redes institucionales y el sitio de CONAF la tarde previa a tu viaje. Durante el verano de la zona central y sur, las alertas rojas por calor extremo o riesgo de incendios forestales motivan cierres preventivos transitorios en parques como La Campana, Río Clarillo o Radal Siete Tazas. En otoño e invierno, las unidades cordilleranas como Laguna del Laja, Nahuelbuta, Tolhuaca, Villarrica o Puyehue pueden exigir porte obligatorio de cadenas o restringir el tránsito por nieve acumulada y actividad volcánica monitoreada por SERNAGEOMIN.</p>

<h2>Logística familiar: niños, personas mayores, accesibilidad y principio No Deje Rastro</h2>
<p>Para viajes intergeneracionales con adultos mayores o niños pequeños, revisa previamente qué unidades ofrecen senderos universales o miradores cortos de baja pendiente —destacan las pasarelas interpretativas de Bosque Fray Jorge, los miradores habilitados en Saltos del Petrohué (Vicente Pérez Rosales) y sectores planos junto al lago en Conguillío o Chiloé—. Si viaja una persona con discapacidad, recuerda portar la credencial física o digital del Registro Nacional de la Discapacidad para acreditar la tarifa preferente o gratuidad vigente en la unidad.</p>

<p>Finalmente, en la gran mayoría de las áreas protegidas no existen basureros en los senderos ni kioscos internos de abastecimiento. Lleva al menos un litro y medio de agua por persona en jornadas calurosas, abrigo cortaviento en el sur y Patagonia incluso en enero, y una bolsa resistente para <strong>regresar el 100% de tus residuos orgánicos e inorgánicos</strong> hasta la ciudad más cercana. Alimentar zorros, pájaros o fauna nativa está prohibido y altera gravemente su supervivencia en invierno.</p>

<h2>Consejos rápidos por zona geográfica para tu itinerario 2027</h2>
<p>Si viajas al <strong>Norte</strong> (Lauca, Pan de Azúcar o Bosque Fray Jorge), considera aclimatación por altura sobre 4.500 metros en el altiplano, reserva de horarios de subida al bosque de neblina y agua potable abundante. En la <strong>Zona Central</strong> (La Campana, Río Clarillo, Radal Siete Tazas y Altos de Lircay), vigila las alertas tempranas de incendios forestales y calor extremo que pueden activar cierres preventivos o prohibición total de fogatas. Hacia el <strong>Sur y Patagonia</strong> (Laguna del Laja, Nahuelbuta, Tolhuaca, Conguillío, Villarrica, Huerquehue, Alerce Costero, Vicente Pérez Rosales, Puyehue, Chiloé, Queulat, Cerro Castillo y Torres del Paine), suma vestuario impermeable en capas, cadenas en meses fríos y horarios de corte para senderos extensos.</p>

<p>Para estimar bencina y peajes de tu ruta carretera utiliza nuestra <a href="/calculadoras/calculadora-costo-viaje">calculadora de costo de viaje</a>. Si además quieres conocer los requisitos y sueldos de las brigadas que protegen estos bosques cada verano, explora nuestra <a href="/guias/conaf-parques-nacionales-pasesparques-brigadistas-2027">guía completa de CONAF 2027</a> o entra al <a href="/conaf">hub CONAF</a>.</p>`,
  },
];
