// ============================================
// Guías pillar — Camino 2 Ola 2 (Fondos Concursables Chile 2027)
// ----------------------------------------------
// 3 guías de referencia profunda (SERCOTEC 2027, CORFO 2027 y
// Calendario Anual de Fondos Concursables 2027). Cifras numéricas
// derivadas con `calcularCofinanciamientoFondo`, `formatCLP` y `UF`.
// ============================================

import type { Guia } from './guias';
import { formatCLP } from '@/lib/formatters';
import { calcularCofinanciamientoFondo } from '@/lib/fondos/elegibilidad';
import { UF } from '@/lib/values/constants';

const FECHA_OLA2 = '2026-12-08';

function section(id: string, title: string, html: string) {
  return { id, title, level: 2 as const, html };
}

const ext = (url: string, label: string) =>
  `<a href="${url}" target="_blank" rel="noopener">${label}</a>`;

// Ejemplos numéricos calculados desde la lógica productiva (cero valores hardcodeados a mano)
const EJ_SEMILLA = calcularCofinanciamientoFondo({
  fondoSlug: 'capital-semilla-sercotec',
  montoSolicitadoClp: 3_500_000,
});
const EJ_CRECE_2 = calcularCofinanciamientoFondo({
  fondoSlug: 'crece-sercotec',
  montoSolicitadoClp: 5_000_000,
  aportePropioPctPersonalizado: 2,
  esContribuyenteIva: true,
});
const EJ_CRECE_5 = calcularCofinanciamientoFondo({
  fondoSlug: 'crece-sercotec',
  montoSolicitadoClp: 5_000_000,
  aportePropioPctPersonalizado: 5,
  esContribuyenteIva: true,
});
const EJ_INICIA_STD = calcularCofinanciamientoFondo({
  fondoSlug: 'semilla-inicia-corfo',
  montoSolicitadoClp: 15_000_000,
  liderazgoFemenino: false,
  porcentajeComprasAfectasIva: 60,
});
const EJ_INICIA_FEM = calcularCofinanciamientoFondo({
  fondoSlug: 'semilla-inicia-corfo',
  montoSolicitadoClp: 17_000_000,
  liderazgoFemenino: true,
  porcentajeComprasAfectasIva: 60,
});
const EJ_EXPANDE_E1 = calcularCofinanciamientoFondo({
  fondoSlug: 'semilla-expande-corfo',
  montoSolicitadoClp: 25_000_000,
  porcentajeComprasAfectasIva: 50,
  esContribuyenteIva: true,
});
const EJ_EXPANDE_TOTAL = calcularCofinanciamientoFondo({
  fondoSlug: 'semilla-expande-corfo',
  montoSolicitadoClp: 45_000_000,
  porcentajeComprasAfectasIva: 50,
  esContribuyenteIva: true,
});
const EJ_INNOVA = calcularCofinanciamientoFondo({
  fondoSlug: 'innova-region-corfo',
  montoSolicitadoClp: 60_000_000,
  porcentajeComprasAfectasIva: 50,
  esContribuyenteIva: true,
});
const EJ_CREA_IND = calcularCofinanciamientoFondo({
  fondoSlug: 'crea-y-valida-corfo',
  montoSolicitadoClp: 180_000_000,
  porcentajeComprasAfectasIva: 40,
  esContribuyenteIva: true,
});
const EJ_FOSIS_SEMILLA = calcularCofinanciamientoFondo({
  fondoSlug: 'emprendamos-semilla-fosis',
  montoSolicitadoClp: 500_000,
});
const TOPE_25000_UF_CLP = formatCLP(Math.round(25_000 * UF.valor));

const URL_SERCOTEC = 'https://www.sercotec.cl/';
const URL_CAPACITACION_SERCOTEC = 'https://capacitacion.sercotec.cl/';
const URL_CORFO = 'https://www.corfo.cl/';
const URL_FOSIS = 'https://www.fosis.gob.cl/';
const URL_VENTANILLA_SOCIAL = 'https://www.ventanillaunicasocial.gob.cl/';
const URL_FONDOS_GOB = 'https://www.fondos.gob.cl/';
const URL_CHILEATIENDE = 'https://www.chileatiende.gob.cl/';
const URL_CHILEATIENDE_EMPRESA = 'https://www.chileatiende.gob.cl/fichas/21409';
const URL_SII_FORMALIZACION =
  'https://www.sii.cl/siieduca/aprende-con-nosotros/inicio-de-actividades-y-formalizacion-de-un-negocio.html';
const URL_SII_F29 = 'https://www.sii.cl/siieduca/aprende-con-nosotros/docs/Declarar_Iva.pdf';
const URL_BCN_DL825 = 'https://www.bcn.cl/leychile/navegar?idNorma=6369';
const URL_BCN_LEY21389 = 'https://www.bcn.cl/leychile/Navegar?idNorma=1168463';

export const GUIAS_CAMINO2_OLA2: Guia[] = [
  // ============================================
  // GUÍA 1: SERCOTEC 2027
  // ============================================
  {
    slug: 'sercotec-2027-capital-semilla-abeja-crece',
    title: 'SERCOTEC 2027: Capital Semilla, Abeja y Crece',
    intent:
      '¿Qué fondos abre SERCOTEC en 2027, cuánto financian, cuáles exigen primera categoría SII y cuánto efectivo real necesitas para el aporte propio y el IVA?',
    description:
      'Manual operativo de los fondos SERCOTEC 2027: Capital Semilla ($3,5M), Capital Abeja para mujeres, Fondo Crece (<25.000 UF), cursos previos obligatorios y cálculo real de aporte e IVA.',
    category: 'chile2027',
    categoryLabel: '2027 en Chile',
    keywords: [
      'sercotec 2027',
      'capital semilla emprende 2027',
      'capital abeja emprende 2027',
      'fondo crece sercotec 2027',
      'cursos sercotec obligatorios',
      'aporte propio e iva sercotec',
    ],
    publishedAt: FECHA_OLA2,
    updatedAt: FECHA_OLA2,
    readingTime: 12,
    relatedCalculators: [
      'calculadora-iva',
      'calculadora-patente-comercial',
      'calculadora-ppm',
      'calculadora-costo-empleado-pyme',
    ],
    relatedArticles: [
      'capital-semilla-vs-capital-abeja-sercotec-2027',
      'como-calcular-aporte-propio-iva-sercotec-corfo-2027',
    ],
    sources: [
      { label: 'SERCOTEC — Programas y convocatorias oficiales', url: URL_SERCOTEC },
      { label: 'Portal de Capacitación SERCOTEC', url: URL_CAPACITACION_SERCOTEC },
      { label: 'ChileAtiende — Fondos SERCOTEC para emprendedores', url: URL_CHILEATIENDE },
      { label: 'SII — Inicio de actividades y formalización', url: URL_SII_FORMALIZACION },
      { label: 'BCN — Ley 21.389 Registro de Deudores de Alimentos', url: URL_BCN_LEY21389 },
      { label: 'BCN — DL 825 Ley de IVA vigente', url: URL_BCN_DL825 },
    ],
    sections: [
      section(
        'mapa-sercotec-2027',
        'Mapa de los 6 fondos SERCOTEC 2027 según tu situación ante el SII',
        `<p>El Servicio de Cooperación Técnica (<strong>SERCOTEC</strong>) divide su oferta de subsidios no reembolsables con una frontera tajante: tener o no tener inicio de actividades vigente en <strong>primera categoría ante el Servicio de Impuestos Internos (SII)</strong>. Equivocarse de vereda produce inadmisibilidad inmediata en la revisión automática de RUT, sin importar qué tan sólida sea tu idea comercial.</p>
<p>Antes de descargar formularios, revisa tu ficha tributaria en ${ext(URL_SII_FORMALIZACION, 'SII Educa')} y ubica tu negocio en el cuadro siguiente. Las cifras corresponden a referencias de convocatorias vigentes publicadas en ${ext(URL_SERCOTEC, 'sercotec.cl')} y ${ext(URL_CHILEATIENDE, 'ChileAtiende')}; cada dirección regional fija en sus bases 2027 las fechas exactas de apertura, cupos disponibles y rubros priorizados.</p>
<div class="table-responsive">
<table>
<thead>
<tr><th>Programa SERCOTEC</th><th>1ª categoría SII</th><th>Subsidio referencial neto</th><th>Aporte empresarial ref.</th><th>Curso previo</th></tr>
</thead>
<tbody>
<tr><td><a href="/fondos-concursables/capital-semilla-sercotec">Capital Semilla Emprende</a></td><td>Prohibida al postular</td><td>${formatCLP(3_500_000)} netos</td><td>3% sobre subsidio + 19% IVA</td><td>Obligatorio</td></tr>
<tr><td><a href="/fondos-concursables/capital-abeja-sercotec">Capital Abeja Emprende</a></td><td>Prohibida (solo mujeres)</td><td>${formatCLP(3_500_000)} netos</td><td>3% sobre subsidio + 19% IVA</td><td>Obligatorio</td></tr>
<tr><td><a href="/fondos-concursables/crece-sercotec">Fondo Crece</a></td><td>Obligatoria (&lt;25.000 UF)</td><td>En torno a ${formatCLP(5_000_000)} netos</td><td>2% a 5% regional + 19% IVA</td><td>Según bases</td></tr>
<tr><td><a href="/fondos-concursables/digitaliza-tu-pyme-sercotec">Digitaliza tu Pyme / Ruta Digital</a></td><td>Obligatoria (MIPYME)</td><td>Según convocatoria regional</td><td>Porcentual regional + 19% IVA</td><td>Ruta Digital</td></tr>
<tr><td><a href="/fondos-concursables/mejora-negocios-sercotec">MejoraNegocios</a></td><td>Obligatoria (MIPYME)</td><td>Según convocatoria regional</td><td>Porcentual regional + 19% IVA</td><td>Según bases</td></tr>
<tr><td><a href="/fondos-concursables/almacenes-de-chile-sercotec">Almacenes de Chile</a></td><td>Obligatoria (giro almacén)</td><td>Según convocatoria regional</td><td>Porcentual regional + 19% IVA</td><td>Obligatorio</td></tr>
</tbody>
</table>
</div>
<p>Si quieres contrastar tu perfil exacto contra estos seis programas y los demás fondos estatales en segundos, utiliza el <a href="/fondos-concursables">simulador de elegibilidad de fondos concursables 2027</a>. Cuando ya tienes un negocio en marcha pero sin formalizar y tu hogar se ubica dentro del 60% del Registro Social de Hogares, compara también las líneas del FOSIS antes de decidir si te conviene formalizarte primero o postular sin primera categoría.</p>`,
      ),
      section(
        'semilla-y-abeja-detalle',
        'Capital Semilla y Capital Abeja: reglas de los $3.500.000 netos',
        `<p>Tanto <strong>Capital Semilla Emprende</strong> como <strong>Capital Abeja Emprende</strong> apuntan a personas naturales mayores de 18 años con una oportunidad de negocio validable que todavía no han iniciado actividades en primera categoría ante el SII. El subsidio no reembolsable se sitúa en <strong>${formatCLP(3_500_000)} netos</strong> y nunca se transfiere libremente a la cuenta corriente del emprendedor para gasto discrecional: se ejecuta mediante un plan de compras estructurado en dos grandes partidas obligatorias.</p>
<ul>
<li><strong>Acciones de Gestión Empresarial (entre ${formatCLP(200_000)} y ${formatCLP(500_000)} netos):</strong> bloque obligatorio destinado a asistencia técnica, formalización legal y tributaria, capacitación específica, diseño de imagen corporativa, sitio web o acciones de marketing inicial. Ninguna postulación puede destinar cero pesos a este ítem; el rango mínimo y máximo se controla de forma automática en el presupuesto del portal.</li>
<li><strong>Inversiones (hasta ${formatCLP(3_300_000)} netos según lo asignado a gestión):</strong> financia activos fijos (maquinaria, herramientas, equipamiento gastronómico o productivo, computadores vinculados al giro), habilitación de infraestructura en el local o taller y capital de trabajo (materias primas, mercadería inicial o insumos). Las bases regionales fijan subtopes estrictos para capital de trabajo y habilitación de infraestructura para evitar que todo el fondo se consuma en arriendo o mercadería de rotación rápida.</li>
</ul>
<p>La distinción institucional entre ambos programas recae en el público habilitado: <strong>Capital Abeja Emprende</strong> es exclusivo para mujeres mayores de 18 años (sexo registral femenino) y se coordina con el Servicio Nacional de la Mujer y la Equidad de Género (<strong>SernamEG</strong>), con convocatorias y presupuestos regionales propios. Muchas postulantes se preguntan si emitir boletas de honorarios las deja fuera de Capital Semilla o Abeja. Las boletas de honorarios pertenecen a <strong>segunda categoría</strong>, no a primera categoría; por regla general no inhabilitan, siempre que tu RUT no registre giro comercial de primera categoría activo al momento del envío.</p>
<aside class="callout callout--legal"><span class="callout__icon" aria-hidden="true">⚖️</span><div class="callout__body"><strong>Inhabilidades transversales que revisa el sistema</strong><p>Las bases excluyen a personas con deudas laborales o previsionales impagas, deudas tributarias morosas y a quienes figuren inscritos en el <strong>Registro Nacional de Deudores de Pensiones de Alimentos</strong> regulado por la ${ext(URL_BCN_LEY21389, 'Ley 21.389')}. También existen restricciones para cónyuges o convivientes civiles de funcionarios de SERCOTEC y para quienes ya adjudicaron Capital Semilla o Abeja en llamados recientes.</p></div></aside>`,
      ),
      section(
        'fondo-crece-y-lineas-pyme',
        'Fondo Crece y líneas para MIPYMES formalizadas (<25.000 UF)',
        `<p>Cuando tu empresa ya cuenta con inicio de actividades en primera categoría (como persona natural con giro, E.I.R.L., SpA o Sociedad de Responsabilidad Limitada), el subsidio principal de SERCOTEC pasa a ser el <strong>Fondo Crece</strong>. Su universo objetivo son micro y pequeñas empresas con ventas netas anuales demostrables inferiores a <strong>25.000 UF</strong> —equivalentes a unos <strong>${TOPE_25000_UF_CLP}</strong> según el valor vigente de la UF— y que cumplan el piso mínimo de ventas anuales exigido en las bases de su región.</p>
<p>El monto referencial del subsidio Crece bordea los <strong>${formatCLP(5_000_000)} netos</strong>, aunque puede variar según se trate de una convocatoria regional ordinaria, sectorial (turismo, silvoagropecuario, comercio) o de sostenibilidad energética y economía circular. Al igual que en Semilla, las bases suelen exigir una porción dedicada a Gestión Empresarial y destinan el grueso a inversión productiva, equipamiento, infraestructura y capital de trabajo acotado.</p>
<p>Además de Crece, SERCOTEC opera tres instrumentos especializados para empresas formalizadas que muchas pymes pasan por alto cuando concentran toda su atención en un solo concurso:</p>
<ol>
<li><strong>Digitaliza tu Pyme / Ruta Digital:</strong> apoya la incorporación de herramientas tecnológicas concretas —desde terminales punto de venta, facturación electrónica, ERP o licencias de software hasta desarrollo de comercio electrónico y pauta digital— tras cursar los módulos de madurez digital de la plataforma.</li>
<li><strong>MejoraNegocios:</strong> cofinancia consultoría y asesoría técnica especializada para resolver cuellos de botella de gestión, contabilidad, diseño de marca, procesos productivos o cumplimiento normativo. Se complementa con el acompañamiento gratuito y permanente de los Centros de Negocios SERCOTEC.</li>
<li><strong>Almacenes de Chile:</strong> línea dedicada a almacenes de barrio y minimarkets con código de actividad compatible en el SII. Exige aprobar la capacitación gratuita del programa y financia equipamiento clave (vitrinas refrigeradas, congeladoras, balanzas, estanterías, sistemas de caja), habilitación y una fracción regulada de mercadería.</li>
</ol>
<p>Para acreditar ventas en cualquiera de estas líneas, descarga con anticipación tu <strong>Carpeta Tributaria Electrónica para Solicitar Créditos</strong> en el SII y verifica que tus Formularios 29 de los últimos doce meses estén declarados sin observaciones pendientes. Si recién estás evaluando formalizarte, revisa primero el paso a paso de <a href="/guias/como-crear-empresa-en-un-dia">cómo crear tu empresa en un día</a> y estima tu carga semestral con la <a href="/calculadoras/calculadora-patente-comercial">calculadora de patente comercial</a>.</p>`,
      ),
      section(
        'cursos-y-bloqueos',
        'Cursos previos obligatorios y filtros que eliminan postulaciones',
        `<p>Uno de los cambios operativos más estrictos consolidados por SERCOTEC en los últimos ciclos consiste en exigir la aprobación previa de cursos virtuales gratuitos en el ${ext(URL_CAPACITACION_SERCOTEC, 'Portal de Capacitación SERCOTEC')} antes de habilitar la postulación a fondos como Capital Semilla, Capital Abeja, Almacenes de Chile y líneas de Ruta Digital. No es un trámite simbólico: el sistema cruza el RUT con el certificado aprobado y bloquea o declara inadmisible a quien postula sin completar las evaluaciones dentro de plazo.</p>
<p>Para evitar tropezar en esta etapa previa conviene aplicar cuatro hábitos preventivos al menos un mes antes del primer semestre:</p>
<ul>
<li><strong>Verifica la coincidencia exacta de tu cuenta:</strong> inicia sesión con ClaveÚnica tanto en <code>sercotec.cl</code> como en <code>capacitacion.sercotec.cl</code> para que los certificados queden vinculados a tu RUT real y no a un correo secundario desconectado.</li>
<li><strong>Descarga y guarda los diplomas en PDF:</strong> aunque la validación suele ser en línea, conservar los certificados con fecha y código de verificación sirve como respaldo si necesitas presentar un reclamo de admisibilidad.</li>
<li><strong>Limpia deudas previsionales y tributarias antes del cierre:</strong> una cuota atrasada de cotizaciones en Previred, una multa laboral sin pagar en la Dirección del Trabajo o un convenio caducado en la Tesorería General de la República aparecen en el cruce interinstitucional y dejan fuera la postulación.</li>
<li><strong>Revisa el Registro Nacional de Deudores de Pensiones de Alimentos:</strong> según la Ley 21.389, mantener inscripción vigente bloquea el acceso a fondos estatales de fomento; si existe un acuerdo de pago aprobado por tribunal, asegúrate de que el alzamiento ya esté reflejado en el Registro Civil.</li>
</ul>`,
      ),
      section(
        'caja-aporte-e-iva',
        'Cuánto efectivo real necesitas: ejemplos de aporte propio e IVA 19%',
        `<p>El tropiezo financiero más frecuente al ganar un fondo SERCOTEC ocurre después de la celebración: el beneficiario descubre que debe desembolsar dinero de su bolsillo antes de recibir las máquinas o mercadería. La razón es simple y está fijada en todas las bases: <strong>SERCOTEC cofinancia montos netos</strong> y jamás subsidia impuestos establecidos en el ${ext(URL_BCN_DL825, 'Decreto Ley 825 (Ley de IVA)')}. Por lo tanto, el emprendedor financia dos conceptos: el <strong>aporte empresarial porcentual sobre el subsidio</strong> y el <strong>19% de IVA sobre el total neto de todas las compras afectas</strong>.</p>
<div class="numeric-example">
<h3>Ejemplo 1: Capital Semilla o Capital Abeja al tope (${formatCLP(EJ_SEMILLA.subsidioEstatalClp)} netos)</h3>
<ul>
<li>Subsidio estatal neto SERCOTEC: <strong>${formatCLP(EJ_SEMILLA.subsidioEstatalClp)}</strong></li>
<li>Aporte empresarial habitual (${EJ_SEMILLA.aportePropioPct}% sobre el subsidio): <strong>${formatCLP(EJ_SEMILLA.aportePropioClp)}</strong></li>
<li>Total neto del proyecto (subsidio + aporte): <strong>${formatCLP(EJ_SEMILLA.totalNetoProyectoClp)}</strong></li>
<li>IVA (${EJ_SEMILLA.tasaIvaPct}% sobre compras netas afectas): <strong>${formatCLP(EJ_SEMILLA.ivaEstimadoClp)}</strong></li>
<li><strong>Desembolso total de bolsillo requerido: ${formatCLP(EJ_SEMILLA.desembolsoBolsilloClp)}</strong></li>
<li>Costo bruto total de las facturas del proyecto: <strong>${formatCLP(EJ_SEMILLA.totalBrutoProyectoClp)}</strong></li>
</ul>
<p>Observa el peso real del impuesto: el 3% de aporte parece pequeño (${formatCLP(EJ_SEMILLA.aportePropioClp)}), pero el 19% de IVA multiplica más de seis veces esa cifra (${formatCLP(EJ_SEMILLA.ivaEstimadoClp)}). Si no cuentas con ${formatCLP(EJ_SEMILLA.desembolsoBolsilloClp)} disponibles al firmar contrato y ejecutar facturas, el proyecto queda trabado o debes renunciar al monto máximo.</p>
</div>
<div class="numeric-example">
<h3>Ejemplo 2: Fondo Crece (${formatCLP(EJ_CRECE_2.subsidioEstatalClp)} netos con aporte regional del 2% vs 5%)</h3>
<ul>
<li>Con aporte regional del 2% (${formatCLP(EJ_CRECE_2.aportePropioClp)}): total neto ${formatCLP(EJ_CRECE_2.totalNetoProyectoClp)}, IVA 19% de <strong>${formatCLP(EJ_CRECE_2.ivaEstimadoClp)}</strong> → flujo de caja requerido de <strong>${formatCLP(EJ_CRECE_2.desembolsoBolsilloClp)}</strong> (proyecto bruto ${formatCLP(EJ_CRECE_2.totalBrutoProyectoClp)}).</li>
<li>Con aporte regional del 5% (${formatCLP(EJ_CRECE_5.aportePropioClp)}): total neto ${formatCLP(EJ_CRECE_5.totalNetoProyectoClp)}, IVA 19% de <strong>${formatCLP(EJ_CRECE_5.ivaEstimadoClp)}</strong> → flujo de caja requerido de <strong>${formatCLP(EJ_CRECE_5.desembolsoBolsilloClp)}</strong> (proyecto bruto ${formatCLP(EJ_CRECE_5.totalBrutoProyectoClp)}).</li>
</ul>
<p>En empresas afectas a IVA en primera categoría, ese 19% pagado al proveedor en facturas relacionadas con el giro no se pierde definitivamente: se declara como <strong>crédito fiscal IVA</strong> en el ${ext(URL_SII_F29, 'Formulario 29 mensual del SII')} para rebajar el débito fiscal de tus ventas futuras. Aun así, necesitas la liquidez al momento de comprar. Comprueba cada factura antes de cotizar con nuestra <a href="/calculadoras/calculadora-iva">calculadora de IVA 19%</a>.</p>
</div>`,
      ),
      section(
        'evaluacion-canvas-pitch-rechazos',
        'Cómo evalúan tu Canvas, el video pitch y los 7 errores que botan proyectos',
        `<p>Superada la admisibilidad automática, SERCOTEC puntúa tu postulación en etapas sucesivas: evaluación del formulario <strong>Modelo de Negocios Canvas</strong>, evaluación del <strong>video pitch</strong> (usualmente de hasta 90 segundos, sin edición compleja pero con audio claro y estructura directa) y, para quienes superan el corte regional, evaluación técnica en terreno o entrevista ante un comité.</p>
<p>Los puntajes más altos se concentran en postulaciones que demuestran coherencia numérica entre el segmento de clientes, el canal de venta, el margen y las máquinas solicitadas. Por el contrario, siete fallas repetitivas explican la mayoría de los rechazos anuales:</p>
<ol>
<li><strong>Pedir equipamiento desconectado del modelo Canvas:</strong> listar una máquina de alto valor sin explicar cuántos clientes mensuales la amortizan ni qué cuello de botella resuelve.</li>
<li><strong>Cotizar precios brutos creyendo que el subsidio cubre el IVA:</strong> provoca un déficit inmediato de 19% al pasar a compras reales con el agente operador.</li>
<li><strong>Video pitch desenfocado o sin mostrar experiencia ni producto:</strong> dedicar un minuto a historia personal y dejar solo quince segundos para explicar qué vendes, a quién y en qué invertirás el fondo.</li>
<li><strong>Subestimar permisos sanitarios o patente municipal:</strong> en rubros de alimentos, estética o atención a público, no explicar cómo cumplirás la resolución sanitaria de la SEREMI de Salud o el uso de suelo municipal resta credibilidad técnica.</li>
<li><strong>Confundir Gestión Empresarial con compra de activos:</strong> omitir o redactar de forma vaga los ${formatCLP(200_000)}–${formatCLP(500_000)} obligatorios en capacitación, asesoría o marketing.</li>
<li><strong>Usar el mismo texto genérico en varias regiones o postulaciones:</strong> los evaluadores regionales penalizan proyectos que no mencionan proveedores locales, demanda concreta de su comuna ni competencia real del barrio.</li>
<li><strong>Subir la postulación en las últimas tres horas del cierre:</strong> las caídas de carga de video o saturación de plataforma no amplían automáticamente los plazos.</li>
</ol>`,
      ),
      section(
        'ejecucion-formalizacion-rendicion',
        'Qué ocurre después de adjudicar: formalización, compras y rendición',
        `<p>Ganar el concurso inicia la fase de formalización y ejecución junto a un <strong>Agente Operador SERCOTEC</strong>. Para Capital Semilla y Capital Abeja, debes constituir tu empresa o iniciar actividades en primera categoría ante el SII dentro del plazo contractual (habitualmente con el apoyo de tu ejecutivo y usando el ${ext(URL_CHILEATIENDE_EMPRESA, 'Registro de Empresas y Sociedades')}). El giro tributario que declares debe coincidir exactamente con las compras del proyecto para que las facturas sean válidas tributaria y administrativamente.</p>
<p>Durante la ejecución existen dos modalidades frecuentes según las bases regionales: <strong>compra asistida</strong> (depositas tu aporte empresarial e IVA al agente operador o pagas tu parte directamente al proveedor contra factura) o <strong>reembolso</strong> (compras con fondos propios siguiendo el plan aprobado y luego el agente reintegra el monto neto subsidiado). Nunca compres antes de firmar el contrato y contar con la autorización escrita de tu ejecutivo, ni cambies proveedores o ítems sin aprobar primero una modificación presupuestaria.</p>
<p>Al cerrar tu proyecto, planifica también tus obligaciones mensuales permanentes: declaración de IVA y PPM en Formulario 29 (simula tu tasa en la <a href="/calculadoras/calculadora-ppm">calculadora de PPM</a>), pago semestral de patente municipal y, si contratas personal, el costo total de remuneraciones en la <a href="/calculadoras/calculadora-costo-empleado-pyme">calculadora de costo de empleado pyme</a>. Para seguir profundizando en la diferencia específica entre los dos programas iniciales, lee el análisis <a href="/blog/capital-semilla-vs-capital-abeja-sercotec-2027">Capital Semilla vs Capital Abeja SERCOTEC 2027</a>.</p>`,
      ),
    ],
  },

  // ============================================
  // GUÍA 2: CORFO 2027
  // ============================================
  {
    slug: 'corfo-2027-fondos-emprendimiento-innovacion',
    title: 'CORFO 2027: Semilla Inicia, Expande e Innova',
    intent:
      '¿Qué fondos equity-free ofrece CORFO en 2027, cuáles son sus requisitos de antigüedad, ventas e innovación y cómo se calcula el cofinanciamiento con liderazgo femenino?',
    description:
      'Ruta completa de instrumentos CORFO 2027 sin toma de acciones: Semilla Inicia ($15M/$17M), Semilla Expande ($45M), Innova Región ($60M), Crea y Valida I+D ($180M/$220M), Activa Inversión y Garantía FOGAIN.',
    category: 'chile2027',
    categoryLabel: '2027 en Chile',
    keywords: [
      'corfo 2027',
      'semilla inicia corfo 2027',
      'semilla expande corfo 2027',
      'innova region corfo 2027',
      'crea y valida corfo 2027',
      'garantia fogain corfo',
    ],
    publishedAt: FECHA_OLA2,
    updatedAt: FECHA_OLA2,
    readingTime: 13,
    relatedCalculators: [
      'calculadora-iva',
      'calculadora-costo-empleado-pyme',
      'calculadora-operacion-renta',
      'calculadora-ppm',
    ],
    relatedArticles: ['como-calcular-aporte-propio-iva-sercotec-corfo-2027'],
    sources: [
      { label: 'CORFO — Programas y convocatorias oficiales', url: URL_CORFO },
      { label: 'Fondos.gob.cl — Catálogo de instrumentos CORFO', url: URL_FONDOS_GOB },
      { label: 'ChileAtiende — Emprendimiento e innovación CORFO', url: URL_CHILEATIENDE },
      { label: 'SII — Inicio de actividades y tributación empresas', url: URL_SII_FORMALIZACION },
      { label: 'BCN — DL 825 normativa IVA en proyectos', url: URL_BCN_DL825 },
      { label: 'BCN — Ley 21.389 Registro de Deudores de Alimentos', url: URL_BCN_LEY21389 },
    ],
    sections: [
      section(
        'logica-corfo-equity-free',
        'Arquitectura de los fondos CORFO 2027: subsidios equity-free vs garantías',
        `<p>La Corporación de Fomento de la Producción (<strong>CORFO</strong>) concentra los mayores subsidios públicos de Chile para emprendimientos dinámicos, innovación productiva e investigación y desarrollo empresarial. Sus líneas concursables de subsidio son <strong>equity-free y no reembolsables</strong>: el Estado no exige acciones de tu sociedad ni devolución de capital cuando cumples los hitos técnicos y rendiciones financieras aprobadas en las bases de ${ext(URL_CORFO, 'corfo.cl')} y ${ext(URL_FONDOS_GOB, 'fondos.gob.cl')}.</p>
<p>A diferencia de SERCOTEC, que prioriza comercios locales y microempresas tradicionales, los concursos centrales de CORFO evalúan tres criterios rigurosos: <strong>novedad o diferenciación verificable</strong>, <strong>potencial de crecimiento acelerado</strong> (nacional o internacional) y <strong>capacidad real del equipo</strong> para ejecutar presupuestos que van desde ${formatCLP(15_000_000)} hasta ${formatCLP(220_000_000)}. En paralelo, CORFO administra instrumentos de inversión productiva regional (Activa Inversión / PAR) y avales bancarios como la <strong>Garantía FOGAIN</strong>, que funcionan con una lógica completamente distinta al subsidio.</p>
<div class="table-responsive">
<table>
<thead>
<tr><th>Instrumento CORFO</th><th>Etapa / Antigüedad</th><th>Ventas exigidas</th><th>Tope subsidio referencial</th><th>Cofinanciamiento estatal</th></tr>
</thead>
<tbody>
<tr><td><a href="/fondos-concursables/semilla-inicia-corfo">Semilla Inicia</a></td><td>Persona natural o empresa ≤18 meses</td><td>Sin ventas previas</td><td>${formatCLP(15_000_000)} (${formatCLP(17_000_000)} lid. fem.)</td><td>75% (85% lid. femenino)</td></tr>
<tr><td><a href="/fondos-concursables/semilla-expande-corfo">Semilla Expande</a></td><td>Empresa formalizada &lt;36 meses</td><td>Primeras ventas (hasta ${formatCLP(80_000_000)} ref.)</td><td>${formatCLP(45_000_000)} (E1 ${formatCLP(25_000_000)} + E2 ${formatCLP(20_000_000)})</td><td>Hasta 75%</td></tr>
<tr><td><a href="/fondos-concursables/innova-region-corfo">Innova Región</a></td><td>Empresa en 1ª categoría</td><td>Según comité regional</td><td>Hasta ${formatCLP(60_000_000)} ref.</td><td>70% a 80% regional</td></tr>
<tr><td><a href="/fondos-concursables/crea-y-valida-corfo">Crea y Valida I+D</a></td><td>Empresa ≥24 meses</td><td>Ventas demostrables</td><td>${formatCLP(180_000_000)} indiv. / ${formatCLP(220_000_000)} colab.</td><td>Aprox. 60%–80% MIPYME</td></tr>
<tr><td><a href="/fondos-concursables/activa-inversion-corfo">Activa Inversión / PAR</a></td><td>PYME formalizada regional</td><td>Según bases comité</td><td>Definido por comité regional</td><td>Variable por región</td></tr>
<tr><td><a href="/fondos-concursables/garantia-fogain-corfo">Garantía FOGAIN</a></td><td>MIPYME formalizada</td><td>Evaluación bancaria</td><td>No es subsidio (aval de crédito)</td><td>Cobertura parcial deuda</td></tr>
</tbody>
</table>
</div>`,
      ),
      section(
        'semilla-inicia-y-liderazgo-femenino',
        'Semilla Inicia: validación sin ventas y ventaja por liderazgo femenino',
        `<p><strong>Semilla Inicia</strong> constituye la puerta de entrada al ecosistema CORFO. Permite postular como <strong>persona natural mayor de 18 años</strong> o como <strong>persona jurídica con hasta 18 meses desde su inicio de actividades en primera categoría</strong> ante el SII. El filtro más vigilado en admisibilidad es la ausencia total de facturación vinculada a la solución postulada: si tu startup ya emitió facturas comerciales por el producto, queda fuera de Semilla Inicia y debe evaluar Semilla Expande.</p>
<p>En la fórmula presupuestaria de CORFO, el porcentaje de cofinanciamiento se calcula sobre el <strong>costo total del proyecto</strong> y no como un recargo encima del subsidio. Eso marca una diferencia matemática crucial frente a SERCOTEC:</p>
<div class="numeric-example">
<h3>Semilla Inicia estándar vs liderazgo femenino sobre un proyecto neto de $20.000.000</h3>
<ul>
<li><strong>Modalidad estándar (75% CORFO / 25% emprendedor):</strong> subsidio máximo de <strong>${formatCLP(EJ_INICIA_STD.subsidioEstatalClp)}</strong> y aporte propio mínimo de <strong>${formatCLP(EJ_INICIA_STD.aportePropioClp)}</strong> (total neto ${formatCLP(EJ_INICIA_STD.totalNetoProyectoClp)}). Si el 60% del presupuesto se destina a compras afectas a IVA (equipamiento, servicios contratados, nube o prototipado) y el 40% a partidas sin IVA (sueldos u honorarios), el flujo de IVA referencial alcanza <strong>${formatCLP(EJ_INICIA_STD.ivaEstimadoClp)}</strong>.</li>
<li><strong>Con liderazgo femenino (85% CORFO / 15% emprendedor):</strong> el subsidio sube a <strong>${formatCLP(EJ_INICIA_FEM.subsidioEstatalClp)}</strong> y el aporte propio cae a <strong>${formatCLP(EJ_INICIA_FEM.aportePropioClp)}</strong> sobre el mismo proyecto neto de ${formatCLP(EJ_INICIA_FEM.totalNetoProyectoClp)}. Eso representa un alivio directo de ${formatCLP(EJ_INICIA_STD.aportePropioClp - EJ_INICIA_FEM.aportePropioClp)} en el aporte exigido al equipo fundador.</li>
</ul>
</div>
<p>Para activar la bonificación de liderazgo femenino, las bases exigen acreditar que la postulante persona natural es mujer o que, tratándose de una empresa constituida, la participación societaria y/o control administrativo de mujeres cumple el umbral especificado en el llamado vigente. Verifica ese requisito en el estatuto de tu SpA o Ltda. antes de cerrar la postulación; no basta con nombrar a una cofundadora en la presentación sin respaldo societario inscrito.</p>`,
      ),
      section(
        'semilla-expande-etapas',
        'Semilla Expande: estructura en dos etapas para escalar primeras ventas',
        `<p>Cuando el prototipo ya salió al mercado y registró sus primeras ventas facturadas, el instrumento natural es <strong>Semilla Expande</strong>. Está diseñado para empresas constituidas en Chile con <strong>menos de 36 meses de inicio de actividades</strong> en primera categoría y ventas netas anuales dentro del techo referencial de <strong>${formatCLP(80_000_000)}</strong>. La lógica aquí ya no es demostrar que la tecnología funciona en papel, sino acelerar tracción comercial, ampliar canales, profesionalizar el equipo y preparar eventuales rondas de inversión privada.</p>
<p>Un aspecto que suele generar confusión es el tope anunciado de <strong>${formatCLP(45_000_000)}</strong>. CORFO no entrega ese total en un solo desembolso al inicio del contrato; el financiamiento opera en dos bloques sucesivos:</p>
<ol>
<li><strong>Etapa 1 (hasta ${formatCLP(25_000_000)} CORFO, hasta 75%):</strong> financia la consolidación comercial inicial por el plazo fijado en bases. Al tope de ${formatCLP(EJ_EXPANDE_E1.subsidioEstatalClp)}, el presupuesto neto del proyecto asciende a <strong>${formatCLP(EJ_EXPANDE_E1.totalNetoProyectoClp)}</strong>, requiriendo un aporte empresarial mínimo de <strong>${formatCLP(EJ_EXPANDE_E1.aportePropioClp)}</strong>.</li>
<li><strong>Etapa 2 o extensión (hasta ${formatCLP(20_000_000)} adicionales CORFO):</strong> se aprueba únicamente si la empresa cumple metas verificables de crecimiento en ventas, levantamiento de capital o hitos comprometidos al cierre de Etapa 1. Sumando ambas etapas al máximo (${formatCLP(EJ_EXPANDE_TOTAL.subsidioEstatalClp)} de subsidio), el proyecto total alcanza <strong>${formatCLP(EJ_EXPANDE_TOTAL.totalNetoProyectoClp)}</strong> y el aporte acumulado de la empresa llega a <strong>${formatCLP(EJ_EXPANDE_TOTAL.aportePropioClp)}</strong>.</li>
</ol>
<p>En ambas etapas conviene proyectar desde el primer día si la convocatoria requiere operar junto a una entidad patrocinadora o incubadora habilitada, ya que su servicio de acompañamiento administrativo suele contemplar una comisión o tarifa regulada dentro del marco del programa.</p>`,
      ),
      section(
        'innova-region-y-crea-valida',
        'Innova Región y Crea y Valida I+D: prototipos territoriales e I+D avanzada',
        `<p>Más allá de las startups tempranas, CORFO dispone de dos motores de alto impacto para empresas consolidadas que desarrollan productos, procesos o tecnologías nuevas:</p>
<h3>Innova Región (hasta ${formatCLP(60_000_000)} referenciales)</h3>
<p>Administrado a través de convocatorias regionales focalizadas, <strong>Innova Región</strong> apoya a empresas en primera categoría que desarrollan y validan soluciones innovadoras con pertinencia territorial —desde eficiencia hídrica, agroindustria y turismo sustentable hasta proveedores mineros o logística regional. El cofinanciamiento estatal habitual oscila entre <strong>70% y 80%</strong> según tamaño de empresa, prioridades del comité regional y criterios de sostenibilidad. Con 80% de cofinanciamiento al tope de ${formatCLP(EJ_INNOVA.subsidioEstatalClp)}, el presupuesto neto total suma <strong>${formatCLP(EJ_INNOVA.totalNetoProyectoClp)}</strong> con un aporte empresarial de <strong>${formatCLP(EJ_INNOVA.aportePropioClp)}</strong>.</p>
<h3>Crea y Valida I+D (hasta ${formatCLP(180_000_000)} individual / ${formatCLP(220_000_000)} colaborativo)</h3>
<p>Es el instrumento emblema para empresas que ya tienen al menos <strong>24 meses de inicio de actividades</strong>, ventas demostrables y un desafío real de <strong>Investigación y Desarrollo (I+D)</strong> con riesgo tecnológico e incertidumbre científica o de ingeniería. Las bases emplean la escala de madurez tecnológica <strong>TRL</strong> (usualmente validando soluciones desde TRL 4 hacia entorno relevante o piloto comercial).</p>
<ul>
<li><strong>Modalidad individual (hasta ${formatCLP(180_000_000)}):</strong> la propia empresa lidera el desarrollo con su equipo I+D y proveedores técnicos. Para una MIPYME con 80% de cofinanciamiento al tope, el proyecto neto total llega a <strong>${formatCLP(EJ_CREA_IND.totalNetoProyectoClp)}</strong> y el aporte empresarial a <strong>${formatCLP(EJ_CREA_IND.aportePropioClp)}</strong> (en empresas medianas o grandes el porcentaje CORFO desciende progresivamente hacia 60% o menos según bases).</li>
<li><strong>Modalidad colaborativa (hasta ${formatCLP(220_000_000)}):</strong> aumenta el techo cuando la empresa coejecuta el desarrollo junto a una universidad, centro tecnológico o entidad de I+D habilitada, transfiriendo conocimiento y compartiendo infraestructura de laboratorio.</li>
</ul>`,
      ),
      section(
        'activa-inversion-y-fogain',
        'Activa Inversión (PAR) regional y Garantía FOGAIN ante bancos',
        `<p>No todas las PYMES chilenas necesitan desarrollar una patente científica para trabajar con CORFO. Existen dos herramientas orientadas a inversión productiva y liquidez operativa:</p>
<ul>
<li><strong>Activa Inversión / PAR Regional:</strong> convocatorias descentralizadas abiertas por los <strong>Comités de Desarrollo Productivo Regional</strong> para cofinanciar compra de maquinaria, habilitación de infraestructura productiva, eficiencia energética o capital de trabajo en PYMES formalizadas. Los montos máximos, sectores elegibles y porcentajes de cofinanciamiento cambian región a región según la agenda económica local.</li>
<li><strong>Garantía FOGAIN CORFO:</strong> aquí conviene despejar un mito muy extendido. FOGAIN <strong>no es un subsidio ni un bono</strong>: es una cobertura de garantía estatal que respalda parcialmente créditos de inversión, capital de trabajo o refinanciamiento que una MIPYME negocia ante bancos, cooperativas o instituciones financieras en convenio. No se postula en un concurso en <code>corfo.cl</code>; se solicita directamente al ejecutivo bancario al pedir el crédito para disminuir la exigencia de garantías reales (hipotecas o prendas).</li>
</ul>
<p>Si estás comparando entre pedir un crédito con respaldo FOGAIN o esperar una convocatoria de subsidio, recuerda que el crédito exige pagar capital e intereses completos bajo las condiciones de la institución financiera, pero opera durante todo el año y permite responder a oportunidades comerciales inmediatas sin esperar fallos de comité.</p>`,
      ),
      section(
        'presupuesto-pecuniario-valorizado-iva',
        'Aporte pecuniario vs valorizado, partidas sin IVA y flujo de caja',
        `<p>Formular un presupuesto CORFO exige entender dos distinciones contables que rara vez aparecen en SERCOTEC:</p>
<ol>
<li><strong>Aporte pecuniario versus aporte valorizado:</strong> el aporte <em>pecuniario</em> corresponde a dinero fresco efectivamente gastado y rendido durante la ejecución (facturas, boletas de honorarios nuevas, sueldos nuevos contratados para el proyecto). El aporte <em>valorizado</em> corresponde a recursos preexistentes de la empresa dedicados al proyecto (por ejemplo, horas de personal con contrato antiguo o uso de infraestructura propia). Cada base CORFO fija un porcentaje mínimo obligatorio de aporte pecuniario; si excedes el tope permitido de aporte valorizado, el presupuesto queda mal formulado.</li>
<li><strong>Partidas afectas a IVA frente a partidas exentas:</strong> a diferencia de un almacén que compra mercadería y equipos 100% afectos a 19% de IVA, un proyecto tecnológico CORFO suele concentrar entre 40% y 60% de su presupuesto en <strong>remuneraciones de desarrolladores o ingenieros</strong> (sin IVA) y <strong>boletas de honorarios</strong> (exentas de IVA, con retención de segunda categoría). En cambio, equipamiento de laboratorio, licencias locales o servicios facturados sí cargan 19% de IVA conforme al ${ext(URL_BCN_DL825, 'DL 825')}, que CORFO no cofinancia cuando es recuperable como crédito fiscal en tu F29.</li>
</ol>
<p>Al presupuestar equipo interno con contrato laboral, calcula el costo real empleador (sueldo bruto más aporte patronal de seguro de cesantía, SIS, mutual y reforma previsional) con la <a href="/calculadoras/calculadora-costo-empleado-pyme">calculadora de costo de empleado pyme</a>, y proyecta el desembolso de caja completo de cada línea en nuestra <a href="/fondos-concursables">calculadora de aporte propio e IVA</a>. Considera también el costo de la boleta o póliza de garantía de fiel cumplimiento cuando CORFO entrega anticipos de subsidio.</p>`,
      ),
      section(
        'errores-evaluacion-corfo',
        'Por qué se rechazan proyectos CORFO y checklist previo al cierre',
        `<p>Los comités de evaluación CORFO suelen recibir varias veces más postulaciones que cupos financiables. Incluso proyectos con buenos equipos caen por cinco errores evitables:</p>
<ul>
<li><strong>Presentar una réplica comercial sin innovación defendible:</strong> abrir un e-commerce estándar o importar un software ya masificado sin diferenciación técnica ni barreras de entrada rara vez supera el puntaje de corte en Semilla Inicia o Innova Región.</li>
<li><strong>Descalce en fechas del SII o tope de ventas:</strong> superar por diez días el límite de 18 meses en Semilla Inicia o exceder los 36 meses en Semilla Expande causa rechazo formal automático sin lectura del proyecto.</li>
<li><strong>Sobredimensionar el grado TRL o prometer ventas sin evidencia:</strong> en Crea y Valida, declarar TRL 5 sin datos de pruebas de laboratorio ni antecedentes técnicos previos alerta de inmediato a los evaluadores expertos.</li>
<li><strong>Omitir deudas impagas o Registro Nacional de Deudores de Alimentos:</strong> tanto la persona jurídica como sus representantes deben mantener al día obligaciones tributarias, laborales y la situación regulada en la ${ext(URL_BCN_LEY21389, 'Ley 21.389')}.</li>
<li><strong>Dejar la carga para el día de cierre:</strong> CORFO fija cierres horarios exactos (habitualmente 15:00 o 16:00 horas de Chile continental); la plataforma cierra el botón al minuto exacto y no recibe documentos por correo electrónico.</li>
</ul>
<p>Revisa tu escenario tributario completo antes de cerrar el año fiscal con la <a href="/calculadoras/calculadora-operacion-renta">calculadora de Operación Renta</a> y verifica tus opciones frente a SERCOTEC y FOSIS en la <a href="/guias/fondos-concursables-chile-2027-calendario">guía de calendario de fondos concursables 2027</a>.</p>`,
      ),
    ],
  },

  // ============================================
  // GUÍA 3: CALENDARIO FONDOS CONCURSABLES 2027
  // ============================================
  {
    slug: 'fondos-concursables-chile-2027-calendario',
    title: 'Fondos concursables Chile 2027: calendario',
    intent:
      '¿Cuándo abren los fondos concursables en Chile durante 2027 (SERCOTEC, CORFO, FOSIS, Fondo Social y FNDR 8%) y qué preparar en cada trimestre?',
    description:
      'Calendario anual 2027 de fondos concursables estatales en Chile: ventanas habituales de SERCOTEC, CORFO, FOSIS, Fondo Social Presidente de la República y FNDR 8% GORE, con checklist de preparación.',
    category: 'chile2027',
    categoryLabel: '2027 en Chile',
    keywords: [
      'calendario fondos concursables 2027',
      'cuando abren fondos sercotec 2027',
      'fechas fosis emprendamos 2027',
      'postulaciones corfo 2027',
      'fndr 8 por ciento 2027',
      'fondo social presidente de la republica 2027',
    ],
    publishedAt: FECHA_OLA2,
    updatedAt: FECHA_OLA2,
    readingTime: 12,
    relatedCalculators: [
      'calculadora-iva',
      'calculadora-patente-comercial',
      'calculadora-uf-clp',
      'calculadora-ppm',
    ],
    relatedArticles: [
      'fosis-emprendamos-2027-requisitos-montos',
      'capital-semilla-vs-capital-abeja-sercotec-2027',
      'como-calcular-aporte-propio-iva-sercotec-corfo-2027',
    ],
    sources: [
      { label: 'Fondos.gob.cl — Portal único de fondos públicos', url: URL_FONDOS_GOB },
      { label: 'SERCOTEC — Calendario regional de programas', url: URL_SERCOTEC },
      { label: 'CORFO — Buscador de convocatorias', url: URL_CORFO },
      { label: 'FOSIS — Convocatoria anual Emprendamos', url: URL_FOSIS },
      { label: 'Ventanilla Única Social — Postulaciones FOSIS', url: URL_VENTANILLA_SOCIAL },
      { label: 'ChileAtiende — Catálogo oficial de beneficios estatales', url: URL_CHILEATIENDE },
      { label: 'SII — Inicio de actividades y formalización', url: URL_SII_FORMALIZACION },
    ],
    sections: [
      section(
        'calendario-anual-2027',
        'Ventanas habituales de postulación en 2027 por organismo',
        `<p>En Chile no existe una única fecha nacional en la que abran todos los subsidios estatales. Cada servicio público y cada Gobierno Regional aprueba su ejecución presupuestaria anual y publica llamados con plazos que suelen durar apenas entre dos y cuatro semanas. Quien espera a leer la noticia en prensa el día de la apertura suele quedar corto de tiempo para aprobar cursos previos, actualizar su Registro Social de Hogares o reunir certificados vigentes.</p>
<p>La tabla siguiente resume las <strong>ventanas históricas habituales</strong> que orientan la planificación 2027. Ninguna fecha debe asumirse como cierre confirmado hasta que el organismo publique sus bases oficiales en ${ext(URL_FONDOS_GOB, 'fondos.gob.cl')}, ${ext(URL_SERCOTEC, 'sercotec.cl')}, ${ext(URL_CORFO, 'corfo.cl')} o ${ext(URL_FOSIS, 'fosis.gob.cl')}.</p>
<div class="table-responsive">
<table>
<thead>
<tr><th>Trimestre habitual</th><th>Organismos y líneas frecuentes</th><th>Perfil principal</th><th>Plataforma oficial</th></tr>
</thead>
<tbody>
<tr><td>Enero – Marzo</td><td>Preparación documental, primeros llamados FNDR 8% GORE, convocatorias CORFO de arrastre y operación continua de Garantía FOGAIN</td><td>Organizaciones sociales, PYMES y preparativos personales</td><td>fondos.gob.cl / GORE regional / bancos</td></tr>
<tr><td>Abril – Junio</td><td>Pico anual: FOSIS Emprendamos (Semilla, Básico y Avanzado), SERCOTEC Capital Semilla, Capital Abeja y Fondo Crece; primer ciclo Semilla Inicia / Expande CORFO; Fondo Social Presidente de la República</td><td>Emprendedores con RSH ≤60%, personas sin 1ª categoría, PYMES &lt;25.000 UF, startups y juntas de vecinos</td><td>fosis.gob.cl / ventanillaunicasocial.gob.cl / sercotec.cl / corfo.cl / fondos.gob.cl</td></tr>
<tr><td>Julio – Septiembre</td><td>Líneas focalizadas SERCOTEC (Digitaliza tu Pyme, MejoraNegocios, Almacenes de Chile), convocatorias regionales CORFO (Innova Región, Activa Inversión / PAR) y Crea y Valida I+D</td><td>MIPYMES formalizadas, almacenes de barrio y empresas innovadoras</td><td>sercotec.cl / corfo.cl / Comités Regionales</td></tr>
<tr><td>Octubre – Diciembre</td><td>Segundos llamados CORFO (sujetos a presupuesto), cierres y rendiciones de proyectos adjudicados, y renovación de cursos SERCOTEC y directivas sociales para el ciclo siguiente</td><td>Empresas en ejecución, beneficiarios rindiendo y postulantes del próximo año</td><td>sercotec.cl / corfo.cl / fondos.gob.cl</td></tr>
</tbody>
</table>
</div>
<p>El segundo trimestre (abril a junio) concentra la mayor competencia y el mayor volumen de recursos del año para personas naturales y microempresas. Preparar tu carpeta entre enero y marzo multiplica las probabilidades de llegar con todos los filtros administrativos limpios el primer día de ventanilla.</p>`,
      ),
      section(
        'ruta-segun-etapa',
        'Qué carril te corresponde según tu perfil y etapa en 2027',
        `<p>Uno de los mayores desperdicios de esfuerzo entre postulantes consiste en intentar entrar a concursos diseñados para otra etapa tributaria o jurídica. Antes de agendar alertas, clasifica tu iniciativa en uno de estos cuatro carriles —o valida los 16 instrumentos al instante en el <a href="/fondos-concursables">simulador de elegibilidad de fondos concursables</a>:</p>
<ol>
<li><strong>Carril social y de vulnerabilidad (FOSIS):</strong> si eres mayor de 18 años, estás dentro del <strong>40% del RSH</strong> con una idea inicial (Emprendamos Semilla) o hasta el <strong>60% del RSH</strong> con un negocio andando (Emprendamos Básico/Avanzado), y no cuentas con liquidez para pagar IVA ni aporte propio.</li>
<li><strong>Carril puesta en marcha sin primera categoría (SERCOTEC / CORFO Semilla Inicia):</strong> si no tienes giro de primera categoría en el SII y buscas capital de mayor escala. Negocios locales tradicionales o de servicios apuntan a <a href="/fondos-concursables/capital-semilla-sercotec">Capital Semilla</a> o <a href="/fondos-concursables/capital-abeja-sercotec">Capital Abeja</a> (${formatCLP(3_500_000)} netos); proyectos tecnológicos o escalables sin ventas apuntan a <a href="/fondos-concursables/semilla-inicia-corfo">Semilla Inicia CORFO</a> (${formatCLP(15_000_000)} o ${formatCLP(17_000_000)} con liderazgo femenino).</li>
<li><strong>Carril MIPYME formalizada en primera categoría:</strong> empresas con ventas demostrables que requieren crecer. Micro y pequeñas empresas bajo 25.000 UF combinan <a href="/fondos-concursables/crece-sercotec">Fondo Crece</a>, Digitaliza tu Pyme, MejoraNegocios o Almacenes de Chile; empresas con innovación escalable o I+D acceden a Semilla Expande, Innova Región y Crea y Valida; quienes buscan financiamiento bancario inmediato solicitan <a href="/fondos-concursables/garantia-fogain-corfo">Garantía FOGAIN</a>.</li>
<li><strong>Carril comunitario sin fines de lucro:</strong> juntas de vecinos, clubes deportivos, centros culturales, agrupaciones ambientales y fundaciones con personalidad jurídica vigente. Sus fondos naturales son el <a href="/fondos-concursables/fondo-social-presidente-republica">Fondo Social Presidente de la República</a> y el <a href="/fondos-concursables/fndr-8-por-ciento">FNDR 8% de Vinculación con la Comunidad</a> de su Gobierno Regional.</li>
</ol>`,
      ),
      section(
        'preparacion-primer-trimestre',
        'Checklist de preparación entre enero y marzo (antes del pico de abril)',
        `<p>Los trámites que más atrasan una postulación no se resuelven en 48 horas. Completar esta lista durante el primer trimestre elimina casi todas las causas evitables de inadmisibilidad:</p>
<ul>
<li><strong>ClaveÚnica activa y correo monitoreado:</strong> casi la totalidad de las plataformas estatales (SERCOTEC, FOSIS, Ventanilla Única Social, Fondos.gob.cl y GORE) exige autenticación con ClaveÚnica personal o del representante legal.</li>
<li><strong>Actualización del Registro Social de Hogares (si apuntas a FOSIS):</strong> cualquier cambio en composición del hogar o ingresos tarda semanas en reflejarse en la cartola oficial. Revisa tu tramo en febrero, no el día que abre la convocatoria de abril.</li>
<li><strong>Cursos gratuitos en capacitacion.sercotec.cl:</strong> si proyectas postular a Capital Semilla, Capital Abeja, Almacenes de Chile o Ruta Digital, aprueba los cursos requeridos en marzo para llegar con el certificado ya emitido.</li>
<li><strong>Carpeta tributaria SII y saneamiento de deudas:</strong> las empresas formalizadas deben revisar que sus declaraciones F29 y Operación Renta estén sin observaciones, sin cuotas morosas en Tesorería ni cotizaciones declaradas y no pagadas en Previred.</li>
<li><strong>Revisión del Registro Nacional de Deudores de Pensiones de Alimentos:</strong> constata que ni el postulante persona natural ni el representante legal registren inscripción vigente bajo la Ley 21.389.</li>
<li><strong>Documentación de organizaciones sociales (para Fondo Social y FNDR 8%):</strong> certificado de vigencia de personalidad jurídica y directorio al día, inscripción actualizada en el Registro Central de Colaboradores del Estado (Ley 19.862), cuenta bancaria institucional (nunca personal) y acta de asamblea que autorice la postulación.</li>
</ul>`,
      ),
      section(
        'fosis-y-organizaciones-territoriales',
        'Claves de FOSIS Emprendamos, Fondo Social y FNDR 8% regional',
        `<p>Tres bloques masivos de postulación merecen atención aparte porque siguen reglas distintas a las de la banca y el fomento empresarial tradicional:</p>
<h3>FOSIS Emprendamos (ventana nacional habitual abril–mayo)</h3>
<p>Los programas <strong>Emprendamos Semilla</strong> (RSH ≤ 40%, capital referencial ${formatCLP(430_000)} a ${formatCLP(600_000)}) y <strong>Emprendamos Básico / Avanzado</strong> (RSH ≤ 60%, capital referencial ${formatCLP(600_000)} a ${formatCLP(800_000)}) abren en una ventana nacional acotada a través de ${ext(URL_FOSIS, 'fosis.gob.cl')} y ${ext(URL_VENTANILLA_SOCIAL, 'ventanillaunicasocial.gob.cl')}. La asignación de cupos se organiza por comuna y prioriza criterios territoriales y de vulnerabilidad; además del capital en equipamiento o insumos, exige completar los talleres presenciales o virtuales y la asesoría gratuita del equipo ejecutor. Revisa el detalle completo en nuestro artículo sobre <a href="/blog/fosis-emprendamos-2027-requisitos-montos">FOSIS Emprendamos 2027: requisitos y montos</a>.</p>
<h3>Fondo Social Presidente de la República</h3>
<p>Administrado por la Subsecretaría del Interior mediante ${ext(URL_FONDOS_GOB, 'fondos.gob.cl')}, financia proyectos de <strong>equipamiento comunitario</strong> e <strong>infraestructura social</strong> presentados por entidades públicas o privadas sin fines de lucro. Su requisito más estricto en admisibilidad es no arrastrar rendiciones pendientes de años anteriores y presentar cotizaciones vigentes que respalden el 100% del monto solicitado.</p>
<h3>FNDR 8% de Vinculación con la Comunidad (16 Gobiernos Regionales)</h3>
<p>Cada Gobierno Regional (GORE) y su Consejo Regional (CORE) aprueba bases propias para distribuir el 8% del Fondo Nacional de Desarrollo Regional en líneas como <strong>cultura, deporte, seguridad ciudadana, social, medio ambiente e inclusión</strong>. Esto significa que un club deportivo en Biobío puede enfrentar fechas, topes en pesos y requisitos de antigüedad de personalidad jurídica distintos a los de una junta de vecinos en Valparaíso o Los Lagos. Revisa siempre el instructivo de tu GORE específico y confirma si exige antigüedad mínima de dos años.</p>`,
      ),
      section(
        'presupuesto-caja-comparado',
        'Cuánto efectivo en caja exige cada carril antes de postular',
        `<p>Un plan de postulación realista no solo mira el monto máximo que ofrece el Estado, sino el dinero líquido que el postulante debe reunir para ejecutar sin ahogarse. La comparación siguiente usa nuestras fórmulas productivas con valores referenciales:</p>
<div class="numeric-example">
<h3>Comparativa de desembolso de bolsillo según programa</h3>
<ul>
<li><strong>FOSIS Emprendamos Semilla (${formatCLP(EJ_FOSIS_SEMILLA.subsidioEstatalClp)}):</strong> aporte obligatorio <strong>${formatCLP(EJ_FOSIS_SEMILLA.aportePropioClp)}</strong>, IVA separado <strong>${formatCLP(EJ_FOSIS_SEMILLA.ivaEstimadoClp)}</strong> (presupuesto bruto IVA incluido) → efectivo de bolsillo requerido: <strong>${formatCLP(EJ_FOSIS_SEMILLA.desembolsoBolsilloClp)}</strong>.</li>
<li><strong>SERCOTEC Capital Semilla / Abeja (${formatCLP(EJ_SEMILLA.subsidioEstatalClp)} netos):</strong> aporte 3% (<strong>${formatCLP(EJ_SEMILLA.aportePropioClp)}</strong>) + IVA 19% sobre ${formatCLP(EJ_SEMILLA.totalNetoProyectoClp)} (<strong>${formatCLP(EJ_SEMILLA.ivaEstimadoClp)}</strong>) → efectivo de bolsillo requerido: <strong>${formatCLP(EJ_SEMILLA.desembolsoBolsilloClp)}</strong>.</li>
<li><strong>SERCOTEC Fondo Crece (${formatCLP(EJ_CRECE_2.subsidioEstatalClp)} netos al 2%):</strong> aporte empresarial (<strong>${formatCLP(EJ_CRECE_2.aportePropioClp)}</strong>) + flujo de IVA 19% (<strong>${formatCLP(EJ_CRECE_2.ivaEstimadoClp)}</strong>, recuperable luego en F29 si eres afecto) → liquidez inicial necesaria: <strong>${formatCLP(EJ_CRECE_2.desembolsoBolsilloClp)}</strong>.</li>
<li><strong>CORFO Semilla Inicia liderazgo femenino (${formatCLP(EJ_INICIA_FEM.subsidioEstatalClp)}, 85%):</strong> aporte propio 15% (<strong>${formatCLP(EJ_INICIA_FEM.aportePropioClp)}</strong>) más IVA solo sobre partidas afectas (con 60% afecto: <strong>${formatCLP(EJ_INICIA_FEM.ivaEstimadoClp)}</strong>) → desembolso estimado: <strong>${formatCLP(EJ_INICIA_FEM.desembolsoBolsilloClp)}</strong>.</li>
<li><strong>Fondo Social y FNDR 8% (organizaciones sin fines de lucro):</strong> presupuestos cotizados a valor bruto (IVA incluido) y, por regla general, sin exigencia de aporte pecuniario obligatorio, salvo líneas regionales que contemplen contraparte voluntaria.</li>
</ul>
</div>
<p>Si el tope en UF de algún concurso te genera dudas para validar si tu empresa califica como micro, pequeña o mediana, convierte el monto al día con la <a href="/calculadoras/calculadora-uf-clp">calculadora UF a CLP</a> y compara tu capacidad de caja en el <a href="/fondos-concursables">simulador de fondos concursables 2027</a>.</p>`,
      ),
      section(
        'compatibilidades-y-rechazos-frecuentes',
        'Incompatibilidades, doble financiamiento y errores de calendario',
        `<p>Postular a varios fondos en paralelo exige leer con lupa la cláusula de incompatibilidades de cada base. Existen tres reglas prácticas que rigen en casi todo el aparato público chileno:</p>
<ol>
<li><strong>Prohibición de doble financiamiento de un mismo gasto:</strong> nunca puedes rendir la misma factura, máquina o remuneración ante dos organismos estatales (por ejemplo, cargar el mismo horno a SERCOTEC y a FOSIS, o el mismo taller a FNDR 8% y al Fondo Social). Eso constituye incumplimiento grave y obliga a restituir recursos.</li>
<li><strong>Bloqueos de re-postulación tras adjudicar:</strong> varios programas establecen periodos de carencia (por ejemplo, haber ganado Capital Semilla o Capital Abeja impide volver a adjudicar la misma línea, y en algunos casos limita postulaciones simultáneas dentro del mismo año presupuestario).</li>
<li><strong>Rendiciones pendientes paralizan a toda la entidad:</strong> en organizaciones comunitarias y pymes, dejar una rendición abierta o con observaciones sin subsanar bloquea futuras adjudicaciones ante el mismo servicio o Gobierno Regional.</li>
</ol>
<p>Mantén un calendario simple con tres hitos por convocatoria: <strong>30 días antes</strong> (cursos, RSH, certificados SII o vigencia jurídica), <strong>10 días antes</strong> (cotizaciones netas y brutas con proveedores reales y borrador de presupuesto) y <strong>48 horas antes del cierre</strong> (envío definitivo en plataforma). Si necesitas revisar en detalle las reglas de cada institución, continúa con la <a href="/guias/sercotec-2027-capital-semilla-abeja-crece">guía SERCOTEC 2027</a> o la <a href="/guias/corfo-2027-fondos-emprendimiento-innovacion">guía CORFO 2027</a>.</p>`,
      ),
      section(
        'como-leer-bases-regionales',
        'Cinco puntos que debes auditar apenas se publiquen las bases 2027',
        `<p>Ningún resumen reemplaza la lectura directa del documento oficial de bases publicado al abrirse el concurso. Sin embargo, muchas bases superan las cuarenta páginas y el tiempo de postulación corre rápido. Para revisarlas con método en menos de una hora, concéntrate en cinco capítulos específicos antes de escribir una sola línea de tu formulario:</p>
<ol>
<li><strong>Anexo de rubros y gastos excluidos:</strong> revisa si tu código de actividad económica o el bien que planeas adquirir figura entre las exclusiones expresas del llamado regional. En SERCOTEC, ciertos rubros de intermediación pura o compra de vehículos suelen quedar fuera; en los Gobiernos Regionales, cada línea del FNDR 8% prohíbe determinados honorarios, pasajes o equipamiento permanente según el reglamento aprobado por el Consejo Regional.</li>
<li><strong>Hora exacta de cierre y huso horario aplicable:</strong> anota día y hora de cierre en tu agenda con una alerta previa de 72 horas. Varias convocatorias nacionales de CORFO y de la Subsecretaría del Interior cierran a las 15:00 o 16:00 horas de Chile continental, lo que en regiones extremas como Magallanes o Rapa Nui exige ajustar la conversión horaria para no quedar fuera por minutos.</li>
<li><strong>Subtopes presupuestarios internos:</strong> valida el piso y techo por partida (por ejemplo, el bloque obligatorio de Gestión Empresarial frente al tope de capital de trabajo y habilitación en SERCOTEC, o el límite máximo de aporte valorizado y de honorarios en CORFO). Un presupuesto bien sumado pero con un 1% sobre el subtope de mercadería se devuelve o pierde puntaje técnico.</li>
<li><strong>Modalidad de entrega del dinero y garantías exigidas:</strong> comprueba si el organismo opera por transferencia directa con boleta o póliza de garantía (frecuente en CORFO y proyectos GORE de mayor envergadura), compra asistida junto a un agente operador o reembolso contra factura pagada. Ese detalle cambia por completo la liquidez temporal que necesitas en cuenta bancaria.</li>
<li><strong>Plazos de ejecución, informes y rendición final:</strong> antes de firmar convenio confirma cuántos meses otorga el servicio para completar compras, ejecutar talleres o entregar el informe financiero final, y qué documentos tributarios (facturas electrónicas, comprobantes de transferencia bancaria nominativa, cotizaciones comparativas y registros fotográficos) serán auditados al cierre.</li>
</ol>
<div class="table-responsive">
<table>
<thead>
<tr><th>Hito operativo</th><th>Emprendedor / PYME (SERCOTEC · CORFO · FOSIS)</th><th>Organización sin fines de lucro (Fondo Social · FNDR 8%)</th></tr>
</thead>
<tbody>
<tr><td>60 días antes</td><td>Regularizar SII, Previred, TGR, RSH y Registro de Deudores de Alimentos</td><td>Renovar directiva, vigencia personalidad jurídica y Registro Ley 19.862</td></tr>
<tr><td>30 días antes</td><td>Aprobar cursos Portal SERCOTEC y definir liquidez para aporte + IVA</td><td>Aprobar acta de asamblea, verificar cuenta bancaria institucional y rendiciones</td></tr>
<tr><td>10 días antes</td><td>Reunir cotizaciones netas/brutas formales y grabar video pitch</td><td>Solicitar cotizaciones comparativas con RUT vigente y cartas de apoyo local</td></tr>
<tr><td>48 horas antes</td><td>Enviar formulario definitivo y guardar comprobante con número de folio</td><td>Subir anexos firmados en plataforma GORE / fondos.gob.cl y descargar respaldo</td></tr>
</tbody>
</table>
</div>`,
      ),
    ],
  },
];
