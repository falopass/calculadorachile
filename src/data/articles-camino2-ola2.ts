// ============================================
// Artículos de blog — Camino 2 Ola 2 (Fondos Concursables Chile 2027)
// ----------------------------------------------
// 3 artículos prácticos (>= 1.650 palabras reales c/u) con cifras
// derivadas desde `calcularCofinanciamientoFondo` y `formatCLP`.
// ============================================

import type { Article } from './articles';
import { formatCLP } from '@/lib/formatters';
import { calcularCofinanciamientoFondo } from '@/lib/fondos/elegibilidad';

const FECHA_OLA2 = '2026-12-08';

const ext = (url: string, texto: string) =>
  `<a href="${url}" target="_blank" rel="noopener">${texto}</a>`;

const URL_SERCOTEC = 'https://www.sercotec.cl/';
const URL_CAPACITACION = 'https://capacitacion.sercotec.cl/';
const URL_CORFO = 'https://www.corfo.cl/';
const URL_FOSIS = 'https://www.fosis.gob.cl/';
const URL_VENTANILLA = 'https://www.ventanillaunicasocial.gob.cl/';
const URL_FONDOS = 'https://www.fondos.gob.cl/';
const URL_CHILEATIENDE = 'https://www.chileatiende.gob.cl/';
const URL_SII_FORMALIZACION =
  'https://www.sii.cl/siieduca/aprende-con-nosotros/inicio-de-actividades-y-formalizacion-de-un-negocio.html';
const URL_SII_F29 = 'https://www.sii.cl/siieduca/aprende-con-nosotros/docs/Declarar_Iva.pdf';
const URL_SII_IVA = 'https://www.sii.cl/destacados/iva/';
const URL_BCN_DL825 = 'https://www.bcn.cl/leychile/navegar?idNorma=6369';
const URL_BCN_LEY21389 = 'https://www.bcn.cl/leychile/Navegar?idNorma=1168463';

// Escenarios calculados con la función productiva
const SEMILLA_MAX = calcularCofinanciamientoFondo({
  fondoSlug: 'capital-semilla-sercotec',
  montoSolicitadoClp: 3_500_000,
});
const SEMILLA_PARCIAL = calcularCofinanciamientoFondo({
  fondoSlug: 'capital-semilla-sercotec',
  montoSolicitadoClp: 2_500_000,
});
const CRECE_2 = calcularCofinanciamientoFondo({
  fondoSlug: 'crece-sercotec',
  montoSolicitadoClp: 5_000_000,
  aportePropioPctPersonalizado: 2,
  esContribuyenteIva: true,
});
const CRECE_5 = calcularCofinanciamientoFondo({
  fondoSlug: 'crece-sercotec',
  montoSolicitadoClp: 5_000_000,
  aportePropioPctPersonalizado: 5,
  esContribuyenteIva: true,
});
const INICIA_100_IVA = calcularCofinanciamientoFondo({
  fondoSlug: 'semilla-inicia-corfo',
  montoSolicitadoClp: 15_000_000,
  liderazgoFemenino: false,
  porcentajeComprasAfectasIva: 100,
});
const INICIA_50_IVA = calcularCofinanciamientoFondo({
  fondoSlug: 'semilla-inicia-corfo',
  montoSolicitadoClp: 15_000_000,
  liderazgoFemenino: false,
  porcentajeComprasAfectasIva: 50,
});
const INICIA_FEM_50_IVA = calcularCofinanciamientoFondo({
  fondoSlug: 'semilla-inicia-corfo',
  montoSolicitadoClp: 17_000_000,
  liderazgoFemenino: true,
  porcentajeComprasAfectasIva: 50,
});
const EXPANDE_E1_60_IVA = calcularCofinanciamientoFondo({
  fondoSlug: 'semilla-expande-corfo',
  montoSolicitadoClp: 25_000_000,
  porcentajeComprasAfectasIva: 60,
  esContribuyenteIva: true,
});

export const ARTICULOS_CAMINO2_OLA2: Article[] = [
  // ============================================
  // ARTÍCULO 1: Capital Semilla vs Capital Abeja SERCOTEC 2027
  // ============================================
  {
    slug: 'capital-semilla-vs-capital-abeja-sercotec-2027',
    title: 'Capital Semilla vs Capital Abeja SERCOTEC 2027: diferencias y cuál conviene',
    seoTitle: 'Capital Semilla vs Abeja SERCOTEC 2027',
    description:
      'Compara Capital Semilla y Capital Abeja SERCOTEC 2027: $3.500.000 netos, alianza SernamEG, presupuestos reales, aporte del 3% más IVA 19% y errores de postulación.',
    date: FECHA_OLA2,
    updatedAt: FECHA_OLA2,
    category: 'empresas',
    readingTime: 10,
    disclaimerOrganismo: 'SERCOTEC',
    relatedGuia: 'sercotec-2027-capital-semilla-abeja-crece',
    relatedCalculators: [
      'calculadora-iva',
      'calculadora-patente-comercial',
      'calculadora-boleta-honorarios',
    ],
    keywords: [
      'capital semilla vs capital abeja',
      'diferencia capital semilla y abeja sercotec',
      'capital abeja emprende 2027',
      'capital semilla emprende 2027',
      'sercotec mujeres sernameg',
    ],
    sources: [
      { label: 'SERCOTEC — Programas Capital Semilla y Capital Abeja', url: URL_SERCOTEC },
      { label: 'Portal de Capacitación SERCOTEC', url: URL_CAPACITACION },
      { label: 'ChileAtiende — Emprendimiento SERCOTEC', url: URL_CHILEATIENDE },
      { label: 'SII — Formalización e inicio de actividades', url: URL_SII_FORMALIZACION },
      { label: 'BCN — Ley 21.389 Registro Nacional de Deudores de Alimentos', url: URL_BCN_LEY21389 },
    ],
    faq: [
      {
        question: '¿Capital Abeja entrega más dinero que Capital Semilla en SERCOTEC?',
        answer:
          'No. Ambos fondos mantienen la misma estructura referencial de $3.500.000 netos no reembolsables ($200.000 a $500.000 obligatorios en Gestión Empresarial y hasta $3.300.000 en Inversiones), con aporte empresarial habitual del 3% más el 19% de IVA sobre las compras.',
      },
      {
        question: 'Si soy mujer, ¿puedo postular a los dos concursos el mismo año?',
        answer:
          'Depende de las reglas de incompatibilidad publicadas en las bases regionales de cada año. Por regla general no puedes adjudicar ambos fondos y muchas convocatorias fijan fechas diferenciadas entre Semilla y Abeja; verifica siempre la cláusula de postulación simultánea en tu región.',
      },
      {
        question: '¿Si tengo boletas de honorarios pierdo el derecho a Capital Semilla o Abeja?',
        answer:
          'No por ese solo hecho. Emitir boletas de honorarios corresponde a segunda categoría del SII, mientras la restricción de ambos fondos apunta a NO tener inicio de actividades vigente en primera categoría.',
      },
      {
        question: '¿Qué pasa si quiero emprender con mi pareja o un socio hombre y postular a Capital Abeja?',
        answer:
          'A Capital Abeja postula una persona natural mujer con su propio RUT y, al adjudicar, debe quedar como titular o socia mayoritaria/representante conforme a las reglas de formalización de las bases regionales. Si el negocio tendrá socios con participación distinta, revisa la cláusula de propiedad societaria antes de elegir Abeja.',
      },
      {
        question: '¿Cuánto efectivo debo juntar si pido menos de $3.500.000?',
        answer:
          'El desembolso escala en forma proporcional. Por ejemplo, si solicitas $2.500.000 netos, el 3% de aporte equivale a $75.000 y el 19% de IVA sobre el proyecto neto ($2.575.000) suma $489.250, dando un total de bolsillo de $564.250.',
      },
    ],
    content: `
<p class="article-lead"><strong>Capital Semilla Emprende y Capital Abeja Emprende de SERCOTEC financian exactamente el mismo monto referencial de ${formatCLP(3_500_000)} netos, exigen no tener inicio de actividades en primera categoría ante el SII y aplican el mismo 3% de aporte empresarial más el 19% de IVA.</strong> La diferencia decisiva está en quién puede postular, qué presupuesto regional compite por los cupos y cómo conviene elegir cuando una emprendedora planifica su formalización en 2027.</p>

<p>Cada primer semestre, miles de personas con una idea comercial o un oficio informal buscan financiamiento estatal sin deuda bancaria en ${ext(URL_SERCOTEC, 'sercotec.cl')}. Al ver dos nombres distintos con requisitos casi gemelos surge la misma duda práctica: si soy mujer, ¿conviene esperar Capital Abeja o entrar apenas abra Capital Semilla? Y si tengo un proyecto familiar mixto, ¿cómo afecta elegir uno u otro al momento de crear la sociedad?</p>

<h2>Cuadro cara a cara: Capital Semilla vs Capital Abeja</h2>
<p>Revisa los parámetros clave que comparten y los puntos concretos donde se separan ambos programas, contrastados con la información institucional publicada por SERCOTEC y ${ext(URL_CHILEATIENDE, 'ChileAtiende')}.</p>

<div class="table-responsive">
<table>
<thead>
<tr><th>Criterio clave</th><th>Capital Semilla Emprende</th><th>Capital Abeja Emprende</th></tr>
</thead>
<tbody>
<tr><td>Quién postula</td><td>Personas naturales mayores de 18 años de cualquier género</td><td>Exclusivo para mujeres mayores de 18 años (sexo registral femenino)</td></tr>
<tr><td>Alianza institucional</td><td>Ejecutado por SERCOTEC y agentes operadores regionales</td><td>Ejecutado por SERCOTEC en alianza con SernamEG</td></tr>
<tr><td>Primera categoría SII</td><td>Prohibida al momento de postular</td><td>Prohibida al momento de postular</td></tr>
<tr><td>Boletas de honorarios (2ª cat.)</td><td>Permitidas si no hay giro en 1ª categoría</td><td>Permitidas si no hay giro en 1ª categoría</td></tr>
<tr><td>Subsidio neto referencial</td><td>${formatCLP(3_500_000)} netos no reembolsables</td><td>${formatCLP(3_500_000)} netos no reembolsables</td></tr>
<tr><td>Bloque Gestión Empresarial</td><td>Obligatorio entre ${formatCLP(200_000)} y ${formatCLP(500_000)}</td><td>Obligatorio entre ${formatCLP(200_000)} y ${formatCLP(500_000)}</td></tr>
<tr><td>Bloque Inversiones</td><td>Hasta ${formatCLP(3_300_000)} según gasto en gestión</td><td>Hasta ${formatCLP(3_300_000)} según gasto en gestión</td></tr>
<tr><td>Aporte propio + IVA (al tope)</td><td>${formatCLP(SEMILLA_MAX.aportePropioClp)} (3%) + ${formatCLP(SEMILLA_MAX.ivaEstimadoClp)} IVA = <strong>${formatCLP(SEMILLA_MAX.desembolsoBolsilloClp)}</strong></td><td>${formatCLP(SEMILLA_MAX.aportePropioClp)} (3%) + ${formatCLP(SEMILLA_MAX.ivaEstimadoClp)} IVA = <strong>${formatCLP(SEMILLA_MAX.desembolsoBolsilloClp)}</strong></td></tr>
<tr><td>Cursos previos obligatorios</td><td>Aprobar módulos en capacitacion.sercotec.cl</td><td>Aprobar módulos en capacitacion.sercotec.cl</td></tr>
<tr><td>Ventana habitual</td><td>Primer semestre (abril a junio, fechas regionales)</td><td>Primer semestre (abril a junio, fechas regionales)</td></tr>
</tbody>
</table>
</div>

<h2>Cuándo conviene elegir Capital Abeja y cuándo Capital Semilla</h2>
<p>Para un postulante hombre, la ruta queda zanjada desde el inicio: su única puerta de entrada sin primera categoría en SERCOTEC es <a href="/fondos-concursables/capital-semilla-sercotec">Capital Semilla Emprende</a>. Para una emprendedora mujer, la elección estratégica depende de tres variables concretas que rara vez se explican en los folletos resumidos.</p>

<h3>1. Competencia regional y calendario desfasado</h3>
<p>Las direcciones regionales de SERCOTEC administran presupuestos separados para ambos fondos y con frecuencia abren las ventanillas en semanas diferentes dentro del primer semestre. En regiones con gran volumen de postulaciones masculinas en rubros de transporte, construcción menor o talleres mecánicos, <a href="/fondos-concursables/capital-abeja-sercotec">Capital Abeja</a> concentra una bolsa exclusiva destinada a reducir la brecha de formalización femenina en coordinación con SernamEG. Revisar qué convocatoria abre primero en tu región permite decidir si postulas de inmediato o afinas cotizaciones y cursos para la segunda ventana.</p>

<h3>2. Estructura societaria si emprendes con socios</h3>
<p>Quien gana cualquiera de los dos subsidios está obligado a formalizarse en primera categoría ante el SII durante la etapa de ejecución (ya sea como persona natural con giro o constituyendo una E.I.R.L., SpA o Ltda.). En Capital Abeja, las bases regionales suelen resguardar que la beneficiaria mujer mantenga la titularidad individual o una participación mayoritaria y representación efectiva de la sociedad formalizada. Si proyectas crear una sociedad 50% y 50% con un socio hombre o donde otra persona administrará el negocio, revisar esa cláusula antes de elegir Abeja te evitará problemas contractuales al formalizar.</p>

<h3>3. Compatibilidad con postulaciones simultáneas</h3>
<p>Algunas regiones cierran Capital Abeja antes de abrir Capital Semilla (o viceversa). Si postulaste a una de las dos líneas y no fuiste preseleccionada antes de que cierre la otra, revisa las bases regionales para confirmar si se permite volver a intentar en la segunda convocatoria del mismo año. Lo que nunca se autoriza es cobrar ambos subsidios por el mismo proyecto o volver a ganar la misma línea si ya fuiste beneficiaria en ciclos recientes.</p>

<h2>Cómo repartir los $3.500.000 netos sin que te rechacen el presupuesto</h2>
<p>Uno de los aciertos más valorados por el comité técnico es presentar un presupuesto coherente, respaldado en precios netos reales de mercado y respetando la regla obligatoria de los dos bloques. A continuación revisamos dos presupuestos ilustrativos de rubros comunes en Chile.</p>

<div class="numeric-example">
<h3>Escenario A (Capital Abeja al tope): taller de repostería saludable a pedido</h3>
<ul>
<li><strong>Subsidio neto solicitado:</strong> ${formatCLP(SEMILLA_MAX.subsidioEstatalClp)} | <strong>Aporte empresarial 3%:</strong> ${formatCLP(SEMILLA_MAX.aportePropioClp)} | <strong>Total neto disponible:</strong> ${formatCLP(SEMILLA_MAX.totalNetoProyectoClp)}.</li>
<li><strong>Gestión Empresarial (${formatCLP(405_000)} netos):</strong> asesoría de tramitación de resolución sanitaria y formalización (${formatCLP(205_000)}), identidad visual, etiquetas nutricionales y sitio de pedidos por WhatsApp/catálogo (${formatCLP(200_000)}).</li>
<li><strong>Inversiones — Activos fijos (${formatCLP(2_350_000)} netos):</strong> horno convector eléctrico industrial, batidora planetaria de 10 litros, mesón de acero inoxidable y vitrina refrigerada vertical.</li>
<li><strong>Inversiones — Habilitación e insumos iniciales (${formatCLP(850_000)} netos):</strong> instalación de lavamanos y revestimiento lavable exigido por SEREMI de Salud más materias primas iniciales dentro del tope regional de capital de trabajo.</li>
<li><strong>Efectivo total a desembolsar por la emprendedora:</strong> ${formatCLP(SEMILLA_MAX.aportePropioClp)} de aporte + ${formatCLP(SEMILLA_MAX.ivaEstimadoClp)} de IVA (19%) = <strong>${formatCLP(SEMILLA_MAX.desembolsoBolsilloClp)}</strong>.</li>
</ul>
</div>

<div class="numeric-example">
<h3>Escenario B (Capital Semilla parcial): servicio móvil de mantención de bicicletas y aire acondicionado</h3>
<p>No es obligatorio pedir el techo de ${formatCLP(3_500_000)} si tu flujo de caja actual no alcanza para cubrir casi ochocientos mil pesos de bolsillo. Observa qué ocurre cuando el emprendedor ajusta su solicitud a <strong>${formatCLP(SEMILLA_PARCIAL.subsidioEstatalClp)} netos</strong>:</p>
<ul>
<li><strong>Aporte empresarial (3% sobre ${formatCLP(SEMILLA_PARCIAL.subsidioEstatalClp)}):</strong> ${formatCLP(SEMILLA_PARCIAL.aportePropioClp)}.</li>
<li><strong>Total neto del proyecto:</strong> ${formatCLP(SEMILLA_PARCIAL.totalNetoProyectoClp)} (por ejemplo, ${formatCLP(275_000)} en Gestión Empresarial y ${formatCLP(2_300_000)} en herramientas profesionales, bomba de vacío, manómetros y repuestos iniciales).</li>
<li><strong>IVA 19% estimado sobre compras netas:</strong> ${formatCLP(SEMILLA_PARCIAL.ivaEstimadoClp)}.</li>
<li><strong>Desembolso total de bolsillo:</strong> <strong>${formatCLP(SEMILLA_PARCIAL.desembolsoBolsilloClp)}</strong> —es decir, ${formatCLP(SEMILLA_MAX.desembolsoBolsilloClp - SEMILLA_PARCIAL.desembolsoBolsilloClp)} menos de liquidez inmediata que al pedir el máximo.</li>
</ul>
</div>

<p>Para transformar cada cotización de proveedor entre valor bruto (el precio que suele mostrar el comercio minorista) y valor neto (el que acepta la planilla SERCOTEC), utiliza la <a href="/calculadoras/calculadora-iva">calculadora de IVA 19%</a>. Si todavía dudas cuánto capital de bolsillo te conviene comprometer, prueba distintos montos en el <a href="/fondos-concursables">simulador de fondos concursables 2027</a>.</p>

<h2>Segunda categoría SII, honorarios y la trampa del inicio de actividades</h2>
<p>Antes de abrir la convocatoria, entra a tu perfil en el SII y revisa la sección <em>Mi SII → Datos personales y tributarios → Actividades económicas</em>. Muchas personas creen que "no tienen empresa" porque nunca constituyeron una SpA, pero años atrás activaron un código de comercio al por menor o transporte como persona natural para emitir una factura esporádica y jamás hicieron término de giro.</p>
<p>Ese código antiguo de <strong>primera categoría</strong> bloquea de inmediato tanto Capital Semilla como Capital Abeja. Por el contrario, si tu única actividad registrada corresponde a <strong>segunda categoría</strong> (emisión de boletas de honorarios por servicios profesionales o técnicos independientes), puedes postular con normalidad; recuerda revisar cómo evoluciona tu retención anual con la <a href="/calculadoras/calculadora-boleta-honorarios">calculadora de boleta de honorarios</a>. Si descubres un giro de primera categoría inactivo, el término de giro ante el ${ext(URL_SII_FORMALIZACION, 'Servicio de Impuestos Internos')} puede demorar varias semanas y exigir declaraciones pendientes, así que verifícalo antes de marzo.</p>

<h2>Guion práctico de 90 segundos para el video pitch</h2>
<p>En ambas convocatorias, el video pitch grabado con celular suele tener un límite estricto de tiempo (habitualmente 90 segundos). No se puntúa la calidad cinematográfica, pero sí la claridad del negocio y tu dominio de los números. Una estructura probada reparte el tiempo en cuatro bloques precisos:</p>
<ol>
<li><strong>Segundos 0 a 20 — Quién eres y qué problema concreto resuelves:</strong> di tu nombre, comuna y el dolor real que observaste en tus futuros clientes (evita introducciones largas sin dato concreto).</li>
<li><strong>Segundos 20 a 45 — Tu solución y muestra física del producto o servicio:</strong> muestra a cámara una muestra real, prototipo o herramienta de trabajo; explica qué te diferencia de la oferta existente en tu barrio o ciudad.</li>
<li><strong>Segundos 45 a 70 — Clientes, precio y canal de venta:</strong> menciona a quién le venderás, cuál será el precio promedio estimado y por qué canales concretos cobrarás desde el primer mes (local, reparto, redes sociales o convenios locales).</li>
<li><strong>Segundos 70 a 90 — Para qué usarás el subsidio SERCOTEC:</strong> resume las dos o tres inversiones principales que te permitirán formalizar, aumentar capacidad o cumplir normativa sanitaria/técnica, y cierra agradeciendo.</li>
</ol>

<h2>Seis motivos reales de rechazo que puedes evitar antes de abrir el concurso</h2>
<ul>
<li><strong>No aprobar los cursos del ${ext(URL_CAPACITACION, 'Portal de Capacitación SERCOTEC')} antes de postular:</strong> sin el certificado emitido para tu RUT, la postulación queda fuera de admisibilidad.</li>
<li><strong>Registrar inscripción en el Registro Nacional de Deudores de Pensiones de Alimentos:</strong> la ${ext(URL_BCN_LEY21389, 'Ley 21.389')} impide adjudicar o transferir subsidios públicos mientras exista deuda vigente inscrita.</li>
<li><strong>Tener multas laborales o cotizaciones previsionales impagas</strong> de empleadores anteriores o de un RUT personal vinculado a deudas morosas en Tesorería.</li>
<li><strong>Incluir gastos prohibidos por bases:</strong> compra de vehículos motorizados que requieren permiso de circulación (salvo excepciones explícitas), pago de deudas previas, compra de bienes raíces, alcohol o arriendos a familiares directos.</li>
<li><strong>Cotizar maquinaria usada sin factura formal:</strong> SERCOTEC exige documentos tributarios electrónicos válidos emitidos por proveedores formales; una compra informal por redes sociales no se puede rendir.</li>
<li><strong>Olvidar los costos posteriores a la adjudicación:</strong> una vez formalizado en primera categoría tendrás que tramitar patente municipal (puedes estimarla con la <a href="/calculadoras/calculadora-patente-comercial">calculadora de patente comercial</a>) y declarar mensualmente el Formulario 29 incluso en meses sin movimiento.</li>
</ul>

<h2>Cómo funciona el embudo de evaluación y qué pasa los primeros 60 días si ganas</h2>
<p>Comprender cómo filtra SERCOTEC a las miles de personas que compiten por los cupos regionales permite concentrar esfuerzo donde realmente se ganan puntos. El proceso no se resuelve con un sorteo: avanza por cuatro filtros sucesivos con puntajes ponderados en las bases de cada región.</p>
<ol>
<li><strong>Admisibilidad automática de RUT y cursos:</strong> la plataforma verifica edad, ausencia de giro vigente en primera categoría SII, aprobación de los módulos en el portal de capacitación y chequeo de inhabilidades legales (deudas tributarias, laborales y Registro de Deudores de Alimentos).</li>
<li><strong>Evaluación del perfil emprendedor y test de caracterización:</strong> cuestionario estandarizado que mide prácticas de gestión, tolerancia a la formalización y orientación comercial del postulante.</li>
<li><strong>Revisión técnica del Canvas y video pitch:</strong> evaluadores externos califican claridad del cliente objetivo, propuesta de valor diferenciada, realismo de costos, coherencia de las máquinas solicitadas y viabilidad de operar formalmente en la comuna declarada.</li>
<li><strong>Entrevista o comité técnico regional:</strong> quienes superan la nota de corte regional defienden su proyecto brevemente, responden preguntas sobre precios, proveedores y permisos sanitarios o municipales, y presentan respaldos de identidad y domicilio.</li>
</ol>
<p>Una vez notificada la adjudicación, los primeros sesenta días definen el éxito del proyecto. Tendrás que asistir a la reunión inicial con tu agente operador asignado, confirmar el presupuesto final ajustado a precios netos vigentes, constituir tu empresa o iniciar actividades en primera categoría (si optas por constituir una SpA o E.I.R.L., sigue el tutorial de <a href="/guias/como-crear-empresa-en-un-dia">cómo crear tu empresa en un día</a>), depositar tu aporte empresarial del 3% dentro del plazo perentorio y coordinar cada compra únicamente con facturas electrónicas emitidas a tu nuevo RUT comercial. Mantener una carpeta ordenada con cotizaciones, transferencias bancarias nominativas y guías de despacho garantiza una rendición limpia sin devoluciones forzadas.</p>

<p>Para profundizar en los demás instrumentos del servicio —incluido Fondo Crece, Digitaliza tu Pyme, MejoraNegocios y Almacenes de Chile— revisa la <a href="/guias/sercotec-2027-capital-semilla-abeja-crece">guía completa de SERCOTEC 2027</a>.</p>
`,
  },

  // ============================================
  // ARTÍCULO 2: FOSIS Emprendamos 2027
  // ============================================
  {
    slug: 'fosis-emprendamos-2027-requisitos-montos',
    title: 'FOSIS Emprendamos 2027: requisitos de RSH, montos y cómo postular',
    seoTitle: 'FOSIS Emprendamos 2027: RSH y montos',
    description:
      'Guía práctica de FOSIS Emprendamos 2027 (Semilla, Básico y Avanzado): requisitos de RSH ≤40% y ≤60%, montos de $430.000 a $800.000 sin aporte propio y postulación.',
    date: FECHA_OLA2,
    updatedAt: FECHA_OLA2,
    category: 'empresas',
    readingTime: 10,
    disclaimerOrganismo: 'FOSIS',
    relatedGuia: 'fondos-concursables-chile-2027-calendario',
    relatedCalculators: ['calculadora-iva', 'calculadora-patente-comercial', 'calculadora-ppm'],
    keywords: [
      'fosis emprendamos 2027',
      'emprendamos semilla fosis 2027',
      'yo emprendo semilla fosis requisitos',
      'rsh 40 por ciento fosis',
      'postulacion fosis ventanilla unica social',
    ],
    sources: [
      { label: 'FOSIS — Programas de emprendimiento Emprendamos', url: URL_FOSIS },
      { label: 'Ventanilla Única Social — Postulación en línea', url: URL_VENTANILLA },
      { label: 'ChileAtiende — Programas de emprendimiento FOSIS', url: URL_CHILEATIENDE },
      { label: 'SII — Formalización de microempresas', url: URL_SII_FORMALIZACION },
    ],
    faq: [
      {
        question: '¿Cuánto dinero entrega FOSIS Emprendamos Semilla frente a Básico y Avanzado?',
        answer:
          'Los rangos referenciales habituales se ubican entre $430.000 y $600.000 en Emprendamos Semilla (ex Yo Emprendo Semilla) y entre $600.000 y $800.000 en Emprendamos Básico y Avanzado, sumando capacitación y asesoría gratuita. Cada región publica los montos exactos de su convocatoria anual.',
      },
      {
        question: '¿Debo pagar IVA aparte o poner plata de mi bolsillo en FOSIS?',
        answer:
          'No. A diferencia de SERCOTEC, el capital de FOSIS se presupuesta a valor bruto (IVA incluido) y no exige aporte obligatorio porcentual ni desembolso de 19% adicional de tu bolsillo.',
      },
      {
        question: '¿Puedo postular a FOSIS Emprendamos Semilla si mi RSH marca 50%?',
        answer:
          'No para la línea Semilla, que focaliza en el 40% más vulnerable del Registro Social de Hogares. Con un RSH entre 41% y 60% y un negocio que ya genera ventas puedes postular a Emprendamos Básico o Avanzado.',
      },
      {
        question: '¿Me piden iniciar actividades en el SII para ganar FOSIS?',
        answer:
          'En Emprendamos Semilla y en la mayoría de los cupos de Emprendamos Básico NO exigen inicio de actividades. La iniciación de actividades ante el SII suele pedirse específicamente en las líneas de Emprendamos Avanzado.',
      },
      {
        question: '¿Cuándo suelen abrir las postulaciones nacionales de FOSIS?',
        answer:
          'La convocatoria nacional habitual abre entre abril y mayo a través de fosis.gob.cl y ventanillaunicasocial.gob.cl, con cupos distribuidos por comuna y región.',
      },
    ],
    content: `
<p class="article-lead"><strong>Los programas Emprendamos del FOSIS permiten despegar o fortalecer un microemprendimiento en Chile sin exigir ahorro previo ni pago aparte de IVA, entregando capital referencial de ${formatCLP(430_000)} a ${formatCLP(600_000)} en Semilla (RSH ≤ 40%) y de ${formatCLP(600_000)} a ${formatCLP(800_000)} en Básico y Avanzado (RSH ≤ 60%), junto con capacitación y asesoría gratuita.</strong></p>

<p>Muchas familias con un oficio concreto —costura, cocina casera, peluquería, jardinería, venta en ferias libres o reparaciones— quedan fuera de SERCOTEC simplemente porque reunir casi ${formatCLP(790_000)} en efectivo para cubrir aporte empresarial e IVA resulta inviable en su etapa inicial. El Fondo de Solidaridad e Inversión Social (${ext(URL_FOSIS, 'FOSIS')}) cubre precisamente ese escalón: acompaña a personas mayores de 18 años en situación de vulnerabilidad socioeconómica para comprar herramientas, máquinas o insumos y ordenar el manejo financiero del negocio.</p>

<h2>Diferencias entre Emprendamos Semilla, Básico y Avanzado</h2>
<p>Bajo la marca actual <strong>Emprendamos</strong> (anteriormente conocida como <em>Yo Emprendo</em>), FOSIS agrupa tres niveles de madurez. Postular al nivel equivocado reduce drásticamente el puntaje de priorización comunal, por lo que conviene distinguir bien dónde calza tu actividad hoy:</p>

<div class="table-responsive">
<table>
<thead>
<tr><th>Línea FOSIS</th><th>Perfil del postulante</th><th>Tope RSH</th><th>Inicio actividades SII</th><th>Capital referencial (IVA incluido)</th></tr>
</thead>
<tbody>
<tr><td><a href="/fondos-concursables/emprendamos-semilla-fosis">Emprendamos Semilla</a></td><td>Idea de negocio o actividad muy incipiente</td><td>Hasta 40%</td><td>No exigido</td><td>${formatCLP(430_000)} a ${formatCLP(600_000)} + talleres</td></tr>
<tr><td><a href="/fondos-concursables/emprendamos-fosis">Emprendamos Básico</a></td><td>Negocio ya en funcionamiento con ventas iniciales</td><td>Hasta 60%</td><td>No exigido (salvo base específica)</td><td>${formatCLP(600_000)} a ${formatCLP(800_000)} + asesoría</td></tr>
<tr><td><a href="/fondos-concursables/emprendamos-fosis">Emprendamos Avanzado</a></td><td>Microemprendimiento con ingresos regulares buscando crecer</td><td>Hasta 60%</td><td>Exigido habitualmente en líneas avanzadas</td><td>${formatCLP(600_000)} a ${formatCLP(800_000)} + acompañamiento</td></tr>
</tbody>
</table>
</div>

<p>Los montos exactos varían levemente según la región y el presupuesto anual asignado por el servicio; las cifras indicadas reflejan las referencias publicadas por FOSIS y ${ext(URL_CHILEATIENDE, 'ChileAtiende')} en sus convocatorias recientes. Verifica la disponibilidad de cupos de tu comuna apenas se abra el llamado 2027.</p>

<h2>Cómo preparar tu Registro Social de Hogares (RSH) antes de abril</h2>
<p>El primer filtro electrónico del FOSIS cruza tu RUT con el tramo del <strong>Registro Social de Hogares</strong>. Ninguna entrevista ni carta de recomendación puede saltarse el corte del 40% (para Semilla) o del 60% (para Básico y Avanzado). Si tus ingresos disminuyeron durante los últimos meses, hubo nacimiento de un hijo, pérdida de empleo de un integrante o cambio de domicilio, tu cartola puede estar desactualizada mostrando un tramo superior al real.</p>
<p>Sigue esta secuencia preventiva entre enero y marzo:</p>
<ol>
<li>Ingresa con tu ClaveÚnica al portal del Registro Social de Hogares o acude a la Dirección de Desarrollo Comunitario (DIDECO) de tu municipalidad.</li>
<li>Descarga la cartola actual y revisa dos datos críticos: el <strong>tramo porcentual vigente</strong> y la <strong>comuna de residencia declarada</strong>. FOSIS asigna los cupos por comuna; si tu ficha figura en otra ciudad donde vivías antes, no aparecerán los programas de tu comuna actual.</li>
<li>Si necesitas rectificar integrantes, cesantía o domicilio, solicita la actualización de inmediato: el recálculo oficial suele actualizarse el primer día hábil del mes siguiente tras la validación municipal.</li>
</ol>

<h2>Paso a paso para postular en fosis.gob.cl o Ventanilla Única Social</h2>
<p>La convocatoria nacional habitual se concentra entre <strong>abril y mayo</strong>. El trámite es 100% gratuito y nunca requiere intermediarios ni gestores pagados. Puedes completarlo desde tu celular o computador siguiendo cinco pasos:</p>
<ol>
<li><strong>Accede al portal oficial:</strong> entra a ${ext(URL_FOSIS, 'fosis.gob.cl')} o a ${ext(URL_VENTANILLA, 'ventanillaunicasocial.gob.cl')} e inicia sesión con tu <strong>ClaveÚnica</strong> (también existe atención presencial asistida en oficinas regionales FOSIS y municipios en convenio para personas sin acceso a internet).</li>
<li><strong>Revisa la oferta disponible para tu RUT y comuna:</strong> el sistema filtra automáticamente las líneas compatibles con tu tramo RSH y territorio. Si en tu comuna se abrió Semilla y cumples RSH ≤ 40%, verás la ficha habilitada.</li>
<li><strong>Describe tu negocio con claridad operativa:</strong> evita respuestas de tres palabras como "vender ropa". Explica qué producto o servicio ofreces, a qué vecinos o clientes apuntas, si ya tienes experiencia previa en ese oficio y exactamente qué herramienta o insumo te falta para aumentar tus ingresos.</li>
<li><strong>Confirma tu disponibilidad horaria:</strong> FOSIS no es un bono en efectivo sin seguimiento. Aceptar la postulación implica comprometer asistencia a los talleres presenciales o virtuales y recibir las visitas de acompañamiento técnico del organismo ejecutor.</li>
<li><strong>Guarda el comprobante de envío:</strong> descarga o captura el número de folio. La publicación de preseleccionados y el llamado a entrevistas o confirmación de cupos suele comunicarse por teléfono, correo y en el mismo portal durante las semanas posteriores al cierre.</li>
</ol>

<h2>Ejemplos reales de planes de inversión con IVA incluido ($0 de bolsillo)</h2>
<p>Una ventaja concreta del FOSIS frente a otros subsidios es que las compras se realizan a <strong>valor bruto (con el 19% de IVA incluido)</strong> dentro del presupuesto asignado, y con acompañamiento del monitor para cotizar proveedores formales que entreguen boleta o factura. Dos ejemplos ilustran cómo rinde el capital sin endeudarte:</p>

<div class="numeric-example">
<h3>Ejemplo 1 — Emprendamos Semilla (${formatCLP(500_000)} referenciales, sin inicio de actividades)</h3>
<p>Una emprendedora con RSH en 40% que hace arreglos de ropa y confecciona bolsos reutilizables desde su casa distribuye su plan de compras bruto así:</p>
<ul>
<li>Máquina overlock doméstica reforzada (boleta con IVA incluido): <strong>${formatCLP(295_000)}</strong>.</li>
<li>Plancha a vapor vertical y mesa de corte plegable: <strong>${formatCLP(95_000)}</strong>.</li>
<li>Insumos iniciales (rollos de tela resistente, hilos industriales, cierres y tijeras de sastre): <strong>${formatCLP(110_000)}</strong>.</li>
<li><strong>Aporte obligatorio exigido a la postulante: ${formatCLP(0)}</strong> | <strong>IVA adicional fuera del fondo: ${formatCLP(0)}</strong>.</li>
</ul>
</div>

<div class="numeric-example">
<h3>Ejemplo 2 — Emprendamos Básico / Avanzado (${formatCLP(750_000)} referenciales, negocio en marcha)</h3>
<p>Un técnico independiente en mantención de jardines y poda con RSH en 60% que ya atiende clientes semanales en su comuna arma el siguiente plan:</p>
<ul>
<li>Desbrozadora profesional a combustión o batería con accesorios (precio bruto): <strong>${formatCLP(360_000)}</strong>.</li>
<li>Sopladora de hojas y tijerón telescópico de poda: <strong>${formatCLP(240_000)}</strong>.</li>
<li>Implementos de seguridad (antiparras, protector auditivo, guantes reforzados), insumos de corte y tarjetas/pendón de difusión local: <strong>${formatCLP(150_000)}</strong>.</li>
<li><strong>Total ejecutado: ${formatCLP(750_000)}</strong> con asesoría gratuita para fijar tarifas por metro cuadrado y ordenar caja personal vs caja del negocio.</li>
</ul>
</div>

<h2>FOSIS vs SERCOTEC: cuál te conviene si cumples requisitos para ambos</h2>
<p>Una persona sin inicio de actividades con RSH del 40% cumple el perfil base tanto de <strong>Emprendamos Semilla FOSIS</strong> como de <strong>Capital Semilla / Abeja SERCOTEC</strong>. Elegir bien ahorra meses de frustración:</p>
<ul>
<li><strong>Elige FOSIS si no tienes liquidez para IVA ni deseas formalizarte todavía:</strong> FOSIS pide ${formatCLP(0)} de bolsillo, no obliga a iniciar primera categoría en Semilla ni a pagar patente municipal al mes siguiente, y entrega formación práctica desde cero para ordenar tus costos.</li>
<li><strong>Elige SERCOTEC si tu negocio necesita maquinaria cara y ya tienes ahorrados ${formatCLP(SEMILLA_MAX.desembolsoBolsilloClp)}:</strong> el salto de capital de ${formatCLP(500_000)} a ${formatCLP(3_500_000)} netos permite equipar cocinas industriales, talleres completos o locales establecidos, siempre que asumas la formalización ante el ${ext(URL_SII_FORMALIZACION, 'SII')}, la declaración mensual del F29 y el pago de patente (simúlala en la <a href="/calculadoras/calculadora-patente-comercial">calculadora de patente comercial</a>).</li>
</ul>
<p>Si quieres ver en una sola pantalla si calificas a FOSIS, SERCOTEC o ambos según tus datos reales, prueba el <a href="/fondos-concursables">simulador de elegibilidad de fondos concursables 2027</a>.</p>

<h2>Seis causas habituales por las que se pierde un cupo en FOSIS</h2>
<ol>
<li><strong>Teléfono o correo inactivo tras postular:</strong> los ejecutores llaman para confirmar inscripción y citar al primer taller; no contestar durante el plazo de contacto cede el cupo a la lista de espera comunal.</li>
<li><strong>Inasistencia reiterada a los talleres obligatorios:</strong> el capital de compra se libera recién cuando el participante aprueba el plan de negocios y cumple el porcentaje mínimo de asistencia exigido por el programa.</li>
<li><strong>Haber participado recientemente en el mismo programa FOSIS:</strong> el servicio prioriza a personas que no han recibido el mismo nivel de intervención en ciclos recientes para ampliar la cobertura comunal.</li>
<li><strong>Confundir la dirección de la cartola RSH con la comuna donde trabajas:</strong> la postulación se vincula a la comuna registrada en tu RSH.</li>
<li><strong>Intentar comprar bienes prohibidos o sin boleta:</strong> FOSIS no permite gastar el capital en pago de deudas personales, arriendo de vivienda, mercadería de origen informal sin respaldo tributario ni artículos de uso exclusivamente doméstico desconectados del plan aprobado.</li>
<li><strong>Esperar al último día de mayo para conseguir ClaveÚnica:</strong> tramitar o recuperar la ClaveÚnica ante el Registro Civil cuando el cierre está encima deja fuera a muchos postulantes cada año.</li>
</ol>

<h2>Qué ocurre realmente dentro de los talleres y la asesoría gratuita del FOSIS</h2>
<p>Muchos postulantes dudan si los talleres obligatorios del FOSIS son meras charlas teóricas o si tienen utilidad concreta para un negocio pequeño. En la ejecución real, el programa se extiende durante varios meses y divide el acompañamiento en cuatro bloques prácticos diseñados para que el capital no se diluya en gastos del hogar:</p>
<ul>
<li><strong>Diagnóstico inicial del oficio y de la economía familiar:</strong> un asesor visita o entrevista al participante para levantar qué sabe hacer, qué activos ya tiene en casa, cuánto tiempo semanal puede dedicar al negocio y qué compromisos familiares condicionan su horario productivo.</li>
<li><strong>Talleres prácticos de costos, margen y precio justo:</strong> uno de los problemas más frecuentes en emprendimientos informales es cobrar por debajo del costo real olvidando luz, gas, pasajes, mermas y horas trabajadas. En estas sesiones se construye una ficha de costeo simple por producto o servicio y se enseña a separar la billetera personal de la caja del negocio.</li>
<li><strong>Armado del Plan de Financiamiento supervisado:</strong> antes de liberar los recursos, cada participante cotiza formalmente sus máquinas, herramientas o insumos con el visto bueno del monitor, verificando que los bienes sean nuevos o cuenten con respaldo tributario válido y sirvan directamente al giro declarado.</li>
<li><strong>Acompañamiento en compras y seguimiento en terreno:</strong> el ejecutor supervisa la adquisición contra boleta o factura (muchas veces en jornadas coordinadas o visitas a proveedores formales) y realiza visitas posteriores para comprobar la instalación del equipamiento y resolver dificultades comerciales iniciales.</li>
</ul>

<h2>Cómo dar el salto desde FOSIS hacia la formalización SII y fondos mayores</h2>
<p>Ganar Emprendamos Semilla o Básico suele ser el primer peldaño de una escalera más larga. Cuando tu oficio comienza a generar ventas constantes semana a semana y aparecen clientes que exigen boleta o factura (colegios, empresas locales, restaurantes o ventas por internet), conviene planificar una transición ordenada hacia la formalización en lugar de improvisar de un día para otro.</p>
<ol>
<li><strong>Evalúa la figura de Microempresa Familiar (MEF) en tu municipio:</strong> si trabajas desde tu casa habitación en un rubro inofensivo (repostería seca, costura, artesanía, peluquería o taller pequeño), la Ley de Microempresa Familiar facilita la obtención de patente municipal y autorización sanitaria simplificada sin exigir cambio comercial completo de uso de suelo.</li>
<li><strong>Revisa el impacto real de iniciar actividades en primera categoría:</strong> antes de activar tu giro en el SII, simula tu pago semestral en la <a href="/calculadoras/calculadora-patente-comercial">calculadora de patente comercial</a>, calcula cómo separar el 19% de IVA en tus precios con la <a href="/calculadoras/calculadora-iva">calculadora de IVA</a> y estima tu retención mensual de PPM en la <a href="/calculadoras/calculadora-ppm">calculadora de PPM</a>.</li>
<li><strong>Decide tu próximo concurso antes de formalizarte:</strong> recuerda la frontera tributaria clave. Si tu siguiente meta es postular a <a href="/fondos-concursables/capital-semilla-sercotec">Capital Semilla</a> o <a href="/fondos-concursables/capital-abeja-sercotec">Capital Abeja</a> de SERCOTEC (${formatCLP(3_500_000)} netos), debes hacerlo <em>antes</em> de iniciar primera categoría en el SII. Si ya formalizaste tu actividad y declaras ventas regulares en F29, tu paso natural pasa a ser Emprendamos Avanzado del FOSIS o <a href="/fondos-concursables/crece-sercotec">Fondo Crece de SERCOTEC</a>.</li>
</ol>

<p>Para planificar tus fechas de postulación junto a los demás llamados estatales del año, revisa la <a href="/guias/fondos-concursables-chile-2027-calendario">guía de calendario de fondos concursables Chile 2027</a>.</p>
`,
  },

  // ============================================
  // ARTÍCULO 3: Cómo calcular aporte propio e IVA SERCOTEC y CORFO 2027
  // ============================================
  {
    slug: 'como-calcular-aporte-propio-iva-sercotec-corfo-2027',
    title: 'Cómo calcular el aporte propio y el IVA en SERCOTEC y CORFO 2027',
    seoTitle: 'Aporte propio e IVA SERCOTEC y CORFO 2027',
    description:
      'Aprende a calcular el desembolso real en efectivo de SERCOTEC y CORFO 2027: por qué el 3% más 19% IVA equivale a $789.950, fórmulas CORFO con liderazgo femenino y crédito fiscal F29.',
    date: FECHA_OLA2,
    updatedAt: FECHA_OLA2,
    category: 'empresas',
    readingTime: 11,
    disclaimerOrganismo: 'SERCOTEC, CORFO y SII',
    relatedGuia: 'corfo-2027-fondos-emprendimiento-innovacion',
    relatedCalculators: [
      'calculadora-iva',
      'calculadora-ppm',
      'calculadora-costo-empleado-pyme',
      'calculadora-operacion-renta',
    ],
    keywords: [
      'calcular aporte propio sercotec',
      'iva capital semilla sercotec',
      'cofinanciamiento corfo semilla inicia',
      'cuanto debo poner en sercotec',
      'credito fiscal iva subsidio sercotec',
    ],
    sources: [
      { label: 'BCN — Decreto Ley 825 Ley de IVA vigente', url: URL_BCN_DL825 },
      { label: 'SII — IVA en bienes y declaración F29', url: URL_SII_IVA },
      { label: 'SII Educa — Cómo declarar IVA en Formulario 29', url: URL_SII_F29 },
      { label: 'SERCOTEC — Condiciones de cofinanciamiento y aporte', url: URL_SERCOTEC },
      { label: 'CORFO — Bases de cofinanciamiento e instrumentos', url: URL_CORFO },
      { label: 'Fondos.gob.cl — Guía de postulación a fondos públicos', url: URL_FONDOS },
    ],
    faq: [
      {
        question: '¿Por qué un 3% de aporte en Capital Semilla SERCOTEC termina costando $789.950?',
        answer:
          'Porque al 3% de aporte sobre el subsidio ($105.000) debes sumarle el 19% de IVA sobre el total neto del proyecto ($3.605.000 × 19% = $684.950). En conjunto, $105.000 + $684.950 suman $789.950 de caja real que el emprendedor debe desembolsar.',
      },
      {
        question: '¿En CORFO el 25% de aporte se calcula sobre los $15.000.000 o sobre $20.000.000?',
        answer:
          'Se calcula sobre el costo total del proyecto ($20.000.000), nunca sobre el subsidio. Si CORFO financia el 75% ($15.000.000), el 25% restante corresponde a $5.000.000 (y no a $3.750.000, que es el error de cálculo más común).',
      },
      {
        question: '¿Qué pasa con el IVA si mi proyecto CORFO paga principalmente sueldos y honorarios?',
        answer:
          'Las remuneraciones con contrato laboral y las boletas de honorarios no pagan IVA. Solo generan desembolso de 19% de IVA las compras afectas a factura (equipos, insumos, arriendos afectos o consultorías facturadas). Por eso, un proyecto CORFO intensivo en equipo técnico necesita mucho menos flujo de caja para IVA que un proyecto 100% en maquinaria.',
      },
      {
        question: '¿Puedo recuperar el IVA pagado en compras de SERCOTEC o CORFO?',
        answer:
          'Sí, siempre que seas contribuyente de primera categoría afecto a IVA, la factura esté emitida a nombre de tu empresa y el bien o servicio se vincule directamente con tu giro afecto según el DL 825. En ese caso, ese IVA entra como crédito fiscal en tu F29 para descontar el IVA de tus ventas futuras.',
      },
      {
        question: '¿Si el proveedor me da un precio de $1.190.000 IVA incluido, cuánto paga SERCOTEC?',
        answer:
          'El valor neto de esa factura es $1.000.000 ($1.190.000 ÷ 1,19) y el IVA es $190.000. El subsidio más tu aporte cubren el $1.000.000 neto, y los $190.000 de impuesto salen íntegramente de tu bolsillo.',
      },
    ],
    content: `
<p class="article-lead"><strong>Quien postula a un fondo concursable estatal en Chile suele mirar solo el porcentaje de aporte publicado en el afiche —3% en SERCOTEC o 25% en CORFO— y olvidar dos variables que multiplican la caja necesaria: la base sobre la que se aplica el porcentaje y el 19% de IVA sobre las compras netas.</strong> Comprender ambas fórmulas antes de enviar tu proyecto evita ganar un subsidio y tener que renunciar por falta de liquidez.</p>

<p>En la práctica chilena conviven dos métodos matemáticos completamente distintos para calcular el aporte propio, además del efecto del Impuesto al Valor Agregado establecido en el ${ext(URL_BCN_DL825, 'Decreto Ley 825')} y administrado por el ${ext(URL_SII_IVA, 'Servicio de Impuestos Internos (SII)')}. A continuación desarmamos paso a paso cada fórmula con ejemplos verificados en pesos chilenos.</p>

<h2>La diferencia matemática clave: base subsidio (SERCOTEC) vs base proyecto (CORFO)</h2>
<p>Confundir la base de cálculo genera errores de cientos de miles o millones de pesos al armar el presupuesto.</p>

<h3>Fórmula 1 — Regla SERCOTEC (porcentaje sobre el subsidio neto)</h3>
<p>En Capital Semilla, Capital Abeja, Fondo Crece, Digitaliza tu Pyme y Almacenes de Chile, las bases de ${ext(URL_SERCOTEC, 'SERCOTEC')} definen el aporte empresarial como un porcentaje directo aplicado <strong>encima del subsidio estatal</strong>:</p>
<ul>
<li><code>Aporte empresarial = Subsidio neto × (% aporte regional)</code></li>
<li><code>Total neto del proyecto = Subsidio neto + Aporte empresarial</code></li>
<li><code>IVA estimado (19%) = Total neto afecto × 0,19</code></li>
<li><code>Desembolso real de bolsillo = Aporte empresarial + IVA estimado</code></li>
</ul>
<p>Cuando solicitas el tope de <strong>${formatCLP(SEMILLA_MAX.subsidioEstatalClp)}</strong> en Capital Semilla o Capital Abeja con un 3% habitual de aporte, el aporte empresarial es <strong>${formatCLP(SEMILLA_MAX.aportePropioClp)}</strong> y el proyecto neto llega a <strong>${formatCLP(SEMILLA_MAX.totalNetoProyectoClp)}</strong>. Al sumar el 19% de IVA sobre todas las compras netas (<strong>${formatCLP(SEMILLA_MAX.ivaEstimadoClp)}</strong>), tu salida real de caja sube a <strong>${formatCLP(SEMILLA_MAX.desembolsoBolsilloClp)}</strong> —equivalente al <strong>22,57%</strong> del subsidio adjudicado, no a un simple 3%.</p>

<h3>Fórmula 2 — Regla CORFO (porcentaje sobre el costo total del proyecto)</h3>
<p>En Semilla Inicia, Semilla Expande, Innova Región y Crea y Valida, ${ext(URL_CORFO, 'CORFO')} fija el cofinanciamiento estatal como un porcentaje del <strong>costo total neto del proyecto</strong>, no del subsidio:</p>
<ul>
<li><code>Total neto del proyecto = Subsidio CORFO ÷ (% cofinanciamiento CORFO)</code></li>
<li><code>Aporte del beneficiario = Total neto del proyecto − Subsidio CORFO</code></li>
<li><code>IVA de flujo de caja = (Total neto del proyecto × % partidas afectas a IVA) × 0,19</code></li>
</ul>
<p>Aquí ocurre el error más repetido entre fundadores primerizos: pensar que pedir ${formatCLP(15_000_000)} al 75% en Semilla Inicia exige aportar el 25% de quince millones (${formatCLP(3_750_000)}). Falso: ${formatCLP(15_000_000)} representa el 75% del total, de modo que el proyecto completo vale <code>$15.000.000 ÷ 0,75 = ${formatCLP(INICIA_100_IVA.totalNetoProyectoClp)}</code> y el 25% que aporta el emprendedor asciende a <strong>${formatCLP(INICIA_100_IVA.aportePropioClp)}</strong>. Ese error de cálculo provoca un hoyo inmediato de ${formatCLP(1_250_000)} en tu plan financiero.</p>

<h2>Tabla maestra de seis escenarios reales en CLP (2027)</h2>
<p>Compara cuánto dinero líquido exige cada instrumento según sus parámetros vigentes. Todas las cifras han sido calculadas con la misma lógica exacta que corre en nuestro <a href="/fondos-concursables">simulador de aporte propio e IVA</a>.</p>

<div class="table-responsive">
<table>
<thead>
<tr><th>Fondo y escenario</th><th>Subsidio estatal neto</th><th>Aporte propio</th><th>Total neto proyecto</th><th>IVA 19% (partidas afectas)</th><th>Caja total requerida</th></tr>
</thead>
<tbody>
<tr><td>Capital Semilla / Abeja (3% · 100% afecto)</td><td>${formatCLP(SEMILLA_MAX.subsidioEstatalClp)}</td><td>${formatCLP(SEMILLA_MAX.aportePropioClp)}</td><td>${formatCLP(SEMILLA_MAX.totalNetoProyectoClp)}</td><td>${formatCLP(SEMILLA_MAX.ivaEstimadoClp)}</td><td><strong>${formatCLP(SEMILLA_MAX.desembolsoBolsilloClp)}</strong></td></tr>
<tr><td>Fondo Crece (2% regional · 100% afecto)</td><td>${formatCLP(CRECE_2.subsidioEstatalClp)}</td><td>${formatCLP(CRECE_2.aportePropioClp)}</td><td>${formatCLP(CRECE_2.totalNetoProyectoClp)}</td><td>${formatCLP(CRECE_2.ivaEstimadoClp)}</td><td><strong>${formatCLP(CRECE_2.desembolsoBolsilloClp)}</strong></td></tr>
<tr><td>Fondo Crece (5% regional · 100% afecto)</td><td>${formatCLP(CRECE_5.subsidioEstatalClp)}</td><td>${formatCLP(CRECE_5.aportePropioClp)}</td><td>${formatCLP(CRECE_5.totalNetoProyectoClp)}</td><td>${formatCLP(CRECE_5.ivaEstimadoClp)}</td><td><strong>${formatCLP(CRECE_5.desembolsoBolsilloClp)}</strong></td></tr>
<tr><td>CORFO Semilla Inicia 75% (50% compras afectas)</td><td>${formatCLP(INICIA_50_IVA.subsidioEstatalClp)}</td><td>${formatCLP(INICIA_50_IVA.aportePropioClp)}</td><td>${formatCLP(INICIA_50_IVA.totalNetoProyectoClp)}</td><td>${formatCLP(INICIA_50_IVA.ivaEstimadoClp)}</td><td><strong>${formatCLP(INICIA_50_IVA.desembolsoBolsilloClp)}</strong></td></tr>
<tr><td>CORFO Semilla Inicia lid. femenino 85% (50% afecto)</td><td>${formatCLP(INICIA_FEM_50_IVA.subsidioEstatalClp)}</td><td>${formatCLP(INICIA_FEM_50_IVA.aportePropioClp)}</td><td>${formatCLP(INICIA_FEM_50_IVA.totalNetoProyectoClp)}</td><td>${formatCLP(INICIA_FEM_50_IVA.ivaEstimadoClp)}</td><td><strong>${formatCLP(INICIA_FEM_50_IVA.desembolsoBolsilloClp)}</strong></td></tr>
<tr><td>CORFO Semilla Expande Etapa 1 (75% · 60% afecto)</td><td>${formatCLP(EXPANDE_E1_60_IVA.subsidioEstatalClp)}</td><td>${formatCLP(EXPANDE_E1_60_IVA.aportePropioClp)}</td><td>${formatCLP(EXPANDE_E1_60_IVA.totalNetoProyectoClp)}</td><td>${formatCLP(EXPANDE_E1_60_IVA.ivaEstimadoClp)}</td><td><strong>${formatCLP(EXPANDE_E1_60_IVA.desembolsoBolsilloClp)}</strong></td></tr>
</tbody>
</table>
</div>

<p>Observa el impacto de dos palancas clave en CORFO Semilla Inicia: primero, activar el criterio de <strong>liderazgo femenino</strong> reduce el aporte propio de ${formatCLP(INICIA_50_IVA.aportePropioClp)} a ${formatCLP(INICIA_FEM_50_IVA.aportePropioClp)} sobre el mismo proyecto de ${formatCLP(INICIA_FEM_50_IVA.totalNetoProyectoClp)} (${formatCLP(2_000_000)} menos de bolsillo). Segundo, si el 50% de tu presupuesto corresponde a remuneraciones y boletas de honorarios —exentas de IVA— frente a un proyecto 100% en equipamiento afecto, la exigencia de flujo de caja por IVA baja de <strong>${formatCLP(INICIA_100_IVA.ivaEstimadoClp)}</strong> a <strong>${formatCLP(INICIA_50_IVA.ivaEstimadoClp)}</strong>.</p>

<h2>Flujo de caja vs costo definitivo: cuándo recuperas el 19% de IVA en el F29</h2>
<p>Una duda recurrente entre emprendedores chilenos es si el IVA pagado en las compras de un subsidio estatal se "pierde para siempre". La respuesta tributaria depende de tu condición frente al DL 825 al momento de facturar:</p>
<ol>
<li><strong>Empresa formalizada afecta a IVA (regla general en Crece, Expande y emprendedores de Capital Semilla tras formalizarse):</strong> al comprar las máquinas o insumos con factura electrónica emitida a nombre de tu empresa y vinculados a tu giro afecto, debes tener la plata en efectivo para pagar el 19% al proveedor o al agente operador. Sin embargo, ese impuesto se registra como <strong>crédito fiscal IVA</strong> en tu ${ext(URL_SII_F29, 'Formulario 29 mensual')}. Durante los meses siguientes, cuando vendas tus productos o servicios afectos a IVA, ese saldo a favor rebajará el IVA que debas enterar al Fisco hasta agotarse. Es decir: afecta tu <em>liquidez inicial</em>, no tu costo definitivo de largo plazo.</li>
<li><strong>Actividades exentas de IVA o compras sin derecho a crédito fiscal:</strong> si tu giro presta exclusivamente servicios exentos de IVA (por ejemplo, ciertas actividades educacionales o de salud exentas) o si adquieres bienes que el SII no permite usar como crédito fiscal, ese 19% no se recupera en el F29 y pasa a ser un costo real definitivo del proyecto.</li>
<li><strong>Activos fijos y devolución del artículo 27 bis (casos específicos):</strong> empresas que acumulan remanente de crédito fiscal IVA por adquisición de activo fijo durante el plazo y requisitos del artículo 27 bis del DL 825 pueden evaluar con su contador el mecanismo legal de solicitud de devolución ante el SII y Tesorería, sujeto a fiscalización y restitución vía ventas futuras.</li>
</ol>
<p>Recuerda además que el crédito fiscal IVA solo compensa débito fiscal IVA; no elimina el pago mensual obligatorio de los Pagos Provisionales Mensuales (PPM) sobre tus ventas netas. Proyecta tu carga mensual combinada con la <a href="/calculadoras/calculadora-ppm">calculadora de PPM</a> y valida tu resultado anual en la <a href="/calculadoras/calculadora-operacion-renta">calculadora de Operación Renta</a>.</p>

<div class="numeric-example">
<h3>Ejemplo mes a mes: cómo se recupera el IVA de Fondo Crece en el Formulario 29</h3>
<p>Supón una pequeña panadería formalizada en primera categoría afecta a IVA que adjudica Fondo Crece por ${formatCLP(CRECE_2.subsidioEstatalClp)} netos con 2% de aporte (${formatCLP(CRECE_2.aportePropioClp)}). Al comprar su horno y amasadora por ${formatCLP(CRECE_2.totalNetoProyectoClp)} netos, paga en caja <strong>${formatCLP(CRECE_2.ivaEstimadoClp)} de IVA</strong>. Si la panadería vende ${formatCLP(2_000_000)} netos cada mes (generando ${formatCLP(380_000)} mensuales de débito fiscal IVA por sus boletas de venta), el calendario tributario de su crédito fiscal evoluciona así:</p>
<ul>
<li><strong>Mes 1 (mes de la compra):</strong> débito fiscal ${formatCLP(380_000)} menos crédito fiscal ${formatCLP(CRECE_2.ivaEstimadoClp)} → paga <strong>${formatCLP(0)} de IVA</strong> y arrastra remanente a favor de <strong>${formatCLP(CRECE_2.ivaEstimadoClp - 380_000)}</strong> (reajustado por UTM según norma SII).</li>
<li><strong>Mes 2:</strong> débito fiscal ${formatCLP(380_000)} contra el remanente disponible → vuelve a pagar <strong>${formatCLP(0)} de IVA</strong> y conserva un saldo cercano a <strong>${formatCLP(CRECE_2.ivaEstimadoClp - 760_000)}</strong>.</li>
<li><strong>Mes 3:</strong> el saldo cubre parte del débito de ${formatCLP(380_000)} y la empresa solo entera la diferencia (alrededor de <strong>${formatCLP(380_000 - (CRECE_2.ivaEstimadoClp - 760_000))}</strong>, sin contar el reajuste UTM mensual). En tres meses recuperó vía menor pago al Fisco la totalidad del IVA adelantado.</li>
</ul>
<p>Atención: durante los tres meses la empresa sigue obligada a declarar y pagar oportunamente su PPM sobre las ventas netas y sus cotizaciones previsionales si tiene personal contratado.</p>
</div>

<h2>Errores de facturación que bloquean la rendición y el crédito fiscal</h2>
<p>Reunir el dinero del aporte y del IVA es solo la mitad del trabajo; la otra mitad consiste en documentar cada operación sin fallas formales ante el agente operador y el SII:</p>
<ol>
<li><strong>Facturar a nombre personal cuando ya existe sociedad:</strong> si formalizaste una SpA o E.I.R.L. para ejecutar el proyecto, todas las facturas electrónicas deben emitirse al RUT de la sociedad y con giro coherente. Una factura emitida al RUT personal del socio no entra al registro de compras de la empresa y genera observaciones en la rendición.</li>
<li><strong>Aceptar boleta de compraventa en lugar de factura electrónica:</strong> una boleta tradicional impide desglosar y usar el 19% de IVA como crédito fiscal en el F29 y en la mayoría de las bases SERCOTEC y CORFO no sirve para rendir compras de activos fijos ni insumos.</li>
<li><strong>Pagar desde cuentas de terceros o en efectivo sin trazabilidad:</strong> las rendiciones estatales exigen acreditar el flujo bancario mediante transferencia electrónica o cheque nominativo desde la cuenta autorizada del beneficiario o de la empresa hacia el proveedor emisor de la factura.</li>
<li><strong>Ignorar notas de crédito por devoluciones o descuentos posteriores:</strong> si un proveedor emite una nota de crédito rebajando el precio de un equipo, disminuye tanto el valor neto subsidiable como el IVA crédito fiscal; debes informar el ajuste al ejecutivo antes de cerrar la rendición final para no descuadrar los porcentajes de cofinanciamiento.</li>
</ol>

<h2>Aporte pecuniario vs valorizado en CORFO y remuneraciones sin IVA</h2>
<p>En SERCOTEC, el aporte empresarial suele ser 100% pecuniario (dinero efectivo depositado o pagado contra factura). En CORFO, en cambio, las bases suelen distinguir entre <strong>aporte pecuniario</strong> (nuevos desembolsos verificables con factura, boleta de honorarios o contrato laboral nuevo) y <strong>aporte valorizado</strong> (horas de personal ya contratado antes del proyecto o uso de equipos existentes de la empresa).</p>
<p>Eso significa que una PYME con tres ingenieros ya en planilla que postula a Innova Región o Crea y Valida puede cubrir una parte regulada de su aporte propio imputando horas de su equipo preexistente —reduciendo el dinero fresco a inyectar—, siempre sin sobrepasar el tope de aporte valorizado que fijan las bases técnicas. Para dimensionar correctamente cuánto cuesta cada persona contratada al presupuesto del proyecto (incluyendo cotizaciones patronales), revisa la <a href="/calculadoras/calculadora-costo-empleado-pyme">calculadora de costo de empleado pyme</a>.</p>

<h2>Cómo cotizar correctamente a valor neto para no quedarte corto</h2>
<p>Casi todas las tiendas de retail, ferreterías y comercios en línea en Chile exhiben precios <strong>brutos (IVA incluido)</strong>. Si armas tu presupuesto de SERCOTEC o CORFO copiando el precio de vitrina sin quitarle el IVA, descalzarás todo el plan de compras cuando el agente operador revise las facturas.</p>

<div class="numeric-example">
<h3>Conversión práctica de una cotización de vitrina</h3>
<p>Supón que cotizas una máquina selladora industrial publicada en tienda a <strong>${formatCLP(1_190_000)} IVA incluido</strong>:</p>
<ul>
<li><strong>Valor neto a ingresar en la planilla del fondo:</strong> <code>$1.190.000 ÷ 1,19 = ${formatCLP(1_000_000)}</code>.</li>
<li><strong>IVA (19%) que paga el beneficiario aparte:</strong> <strong>${formatCLP(190_000)}</strong>.</li>
<li>Si ingresaste erróneamente ${formatCLP(1_190_000)} como si fuera el valor neto, estarías presupuestando ${formatCLP(190_000)} de más en el subsidio para una máquina que cuesta ${formatCLP(1_000_000)} netos, distorsionando tus topes por ítem y tu aporte propio.</li>
</ul>
</div>

<p>Pide siempre cotizaciones formales con <strong>precio unitario neto, IVA separado y total bruto</strong>, con vigencia mínima de 30 días y RUT del proveedor activo en el SII. Usa la <a href="/calculadoras/calculadora-iva">calculadora de IVA 19%</a> para verificar cada línea en segundos antes de subir tu presupuesto.</p>

<h2>Checklist de liquidez antes de firmar el contrato del subsidio</h2>
<ul>
<li><strong>Separa el dinero de bolsillo en una cuenta aparte antes de adjudicar:</strong> en SERCOTEC el plazo para depositar el aporte empresarial suele ser muy breve (días hábiles tras la notificación); no llegar a tiempo implica perder el fondo a favor de la lista de espera.</li>
<li><strong>Verifica la modalidad de ejecución (compra asistida vs reembolso):</strong> si tu convocatoria regional opera por reembolso, necesitarás temporalmente una caja mayor (no solo el aporte e IVA, sino el valor total de la factura hasta que el agente reintegre el neto).</li>
<li><strong>Considera el costo de garantías en CORFO:</strong> cuando CORFO entrega recursos por adelantado (anticipo), exige tomar una boleta bancaria de garantía o póliza de seguro de ejecución inmediata cuya prima anual debes cubrir como gasto operativo.</li>
<li><strong>Confirma tus cotizaciones con proveedores que emitan factura electrónica:</strong> una boleta de compra simple o un comprobante informal impide rendir el gasto ante el agente operador y te deja sin crédito fiscal IVA en el SII.</li>
</ul>

<p>Para profundizar en los montos, requisitos y calendarios de todos los instrumentos, consulta la <a href="/guias/corfo-2027-fondos-emprendimiento-innovacion">guía CORFO 2027</a>, la <a href="/guias/sercotec-2027-capital-semilla-abeja-crece">guía SERCOTEC 2027</a> y el <a href="/fondos-concursables">simulador interactivo de los 16 fondos concursables</a>.</p>
`,
  },
];
