// ============================================
// Camino 2 — Ola 1: Guía Pillar 2027
// Bonos y subsidios en Chile 2027 (arquitectura por tramo RSH,
// etapa de vida, compatibilidades y cobro seguro).
// Fecha editorial: 2026-12-08.
// ============================================

import type { Guia } from './guias';
import { formatCLP, formatUF } from '@/lib/formatters';
import {
  APORTE_FAMILIAR_PERMANENTE,
  ASIGNACION_FAMILIAR_2026,
  BENEFICIO_ANOS_COTIZADOS,
  BONO_APOYO_NINEZ,
  BONO_BODAS_ORO,
  INGRESO_MINIMO,
  PGU_2026,
  SUBSIDIO_FAMILIAR,
  SUBSIDIO_UNIFICADO_EMPLEO,
  UF,
} from '@/lib/values/constants';
import {
  SUBSIDIO_ELECTRICO_6A_2027,
  simularPgu2027,
} from '@/lib/estado-2027/bonos-2027';

const PUBLISHED = '2026-12-08';
const UPDATED = '2026-12-30';

const ext = (label: string, url: string) =>
  `<a href="${url}" target="_blank" rel="noopener">${label}</a>`;

const SUE_TOPE_RENTA = Math.round(
  SUBSIDIO_UNIFICADO_EMPLEO.immSubsidioCLP * SUBSIDIO_UNIFICADO_EMPLEO.tope_IMM,
);
const SUE_MAX_TRABAJADOR = Math.round(
  (SUBSIDIO_UNIFICADO_EMPLEO.immSubsidioCLP * SUBSIDIO_UNIFICADO_EMPLEO.pvTrabajador) / 100,
);
const SUE_PISO_TRABAJADOR = Math.round(
  (SUBSIDIO_UNIFICADO_EMPLEO.immSubsidioCLP * SUBSIDIO_UNIFICADO_EMPLEO.pisoTrabajadorPctIMM) / 100,
);
const BODAS_ORO_VIGENTE = BONO_BODAS_ORO.calendario[BONO_BODAS_ORO.calendario.length - 1];

// Escenario persona mayor 70 años con pensión autofinanciada $420.000 y 18 años cotizados (mujer)
const PGU_70_ENE = simularPgu2027({
  edad: 70,
  pensionBaseAutofinanciadaCLP: 420_000,
  enDiezPorCientoMasRico: false,
  cumpleResidenciaChile: true,
  etapa: 'antes_sep_2027',
});
const PGU_70_SEP = simularPgu2027({
  edad: 70,
  pensionBaseAutofinanciadaCLP: 420_000,
  enDiezPorCientoMasRico: false,
  cumpleResidenciaChile: true,
  etapa: 'desde_sep_2027',
});
const BAC_18_ANIOS_UF = 18 * BENEFICIO_ANOS_COTIZADOS.ufPorAno; // 1,8 UF
const BAC_18_ANIOS_CLP = Math.round(BAC_18_ANIOS_UF * UF.valor);

export const GUIAS_CAMINO2_OLA1: Guia[] = [
  {
    slug: 'bonos-y-subsidios-chile-2027',
    title: 'Bonos y subsidios Chile 2027: guía y fechas',
    intent:
      '¿Qué bonos y subsidios estatales aplican en Chile durante 2027, qué tramos del Registro Social de Hogares exige cada programa y cómo planificar el presupuesto familiar sin cifras falsas?',
    description:
      'Guía maestra de bonos y subsidios en Chile 2027: matriz por tramo RSH, Subsidio Eléctrico 6ª convocatoria, Bono Marzo, PGU 65+ en septiembre, SUE, SUF y rutas de cobro seguro.',
    category: 'chile2027',
    categoryLabel: '2027 en Chile',
    keywords: [
      'bonos y subsidios chile 2027',
      'guia bonos 2027 chile',
      'requisitos bonos estado 2027',
      'subsidios rsh 2027',
      'beneficios ips 2027',
      'pgu septiembre 2027 65 anos',
      'subsidio electrico 2027',
      'bono marzo 2027',
    ],
    publishedAt: PUBLISHED,
    updatedAt: UPDATED,
    readingTime: 13,
    relatedArticles: [
      'bonos-beneficios-2027-calendario-ips',
      'subsidio-electrico-2027-sexta-convocatoria',
      'aporte-familiar-permanente-2027-bono-marzo',
      'boleta-honorarios-retencion-16-2027',
      'tope-imponible-asignacion-familiar-2027',
    ],
    relatedCalculators: [
      'calculadora-pgu',
      'calculadora-subsidio-electrico',
      'calculadora-aporte-familiar-permanente',
      'calculadora-subsidio-unificado-empleo',
      'calculadora-bono-mujer-trabajadora',
      'calculadora-asignacion-familiar',
      'calculadora-subsidio-familiar-suf',
      'calculadora-sueldo-liquido',
    ],
    sources: [
      {
        label: 'ChileAtiende · Red de Protección Social y trámites del Estado',
        url: 'https://www.chileatiende.gob.cl/',
      },
      {
        label: 'Ministerio de Desarrollo Social y Familia · Ventanilla Única Social',
        url: 'https://www.ventanillaunicasocial.gob.cl/',
      },
      {
        label: 'Portal Subsidio Eléctrico · 6ª Convocatoria 2027',
        url: 'https://www.subsidioelectrico.cl/',
      },
      {
        label: 'Portal Aporte Familiar Permanente · IPS',
        url: 'https://www.aportefamiliar.cl/',
      },
      {
        label: 'BCN Ley Chile · Ley N° 21.735 (Reforma de Pensiones)',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1212060',
      },
      {
        label: 'BCN Ley Chile · Ley N° 21.808 (Subsidio Unificado de Empleo)',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1222281',
      },
      {
        label: 'BCN Ley Chile · Ley N° 21.830 (Ingreso Mínimo y Asignación Familiar)',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1225354',
      },
      {
        label: 'Superintendencia de Pensiones · Valores y normativa PGU',
        url: 'https://www.spensiones.cl/portal/institucional/594/w3-article-16886.html',
      },
    ],
    sections: [
      {
        id: 'arquitectura-transferencias-2027',
        title: 'Mapa del ecosistema de bonos y subsidios estatales en 2027',
        level: 2,
        html: `<p>El sistema de protección social chileno no funciona como un bono único, sino como un conjunto de programas legales administrados por organismos distintos —principalmente el Instituto de Previsión Social (IPS), SENCE, el Ministerio de Energía, las municipalidades y el Ministerio de Desarrollo Social y Familia— que responden a reglas de acceso independientes. Entender cómo se ensamblan permite aprovechar apoyos compatibles sin perder convocatorias por desconocimiento de fechas.</p>
<p>Para ordenar la planificación familiar hacia 2027 conviene clasificar cada aporte según dos ejes operativos: <strong>si exige postulación activa</strong> y <strong>si su monto ya está cerrado por norma o espera reajuste por inflación</strong>. Cuando una ley ordena indexar un beneficio el 1 de enero o el 1 de febrero según el IPC acumulado de 2026, ninguna institución pública conoce la cifra exacta en pesos hasta que el Instituto Nacional de Estadísticas (INE) publica el índice de diciembre y la autoridad competente dicta el decreto o circular.</p>
<div class="table-responsive">
<table>
  <thead>
    <tr>
      <th>Programa estatal</th>
      <th>Naturaleza del apoyo</th>
      <th>Mecanismo de acceso</th>
      <th>Regla de monto para 2027</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Subsidio Eléctrico (6ª Convocatoria)</strong></td>
      <td>Rebaja directa en boleta de electricidad</td>
      <td>Postulación digital o presencial (7 al 23 dic 2026)</td>
      <td>Cifras cerradas: ${formatCLP(18_216)}, ${formatCLP(23_676)} o ${formatCLP(32_790)} semestrales.</td>
    </tr>
    <tr>
      <td><strong>Aporte Familiar Permanente</strong></td>
      <td>Transferencia anual en efectivo / depósito</td>
      <td>Concesión automática según corte 31-12-2026</td>
      <td>Base 2026 (${formatCLP(APORTE_FAMILIAR_PERMANENTE.montoCLP)}) indexada por IPC el 1 feb 2027.</td>
    </tr>
    <tr>
      <td><strong>Pensión Garantizada Universal (PGU)</strong></td>
      <td>Complemento previsional mensual vitalicio</td>
      <td>Solicitud inicial única; aumentos automáticos</td>
      <td>Base feb 2026 (${formatCLP(PGU_2026.montoMaximo65a81CLP)} / ${formatCLP(PGU_2026.montoMaximo82MasCLP)}) + IPC feb 2027 + alza 65+ en sep 2027.</td>
    </tr>
    <tr>
      <td><strong>Beneficio por Años Cotizados (BAC)</strong></td>
      <td>Bono previsional mensual en UF</td>
      <td>Automático para pensionados 65+ que cumplen meses</td>
      <td>0,1 UF mensual por cada 12 meses cotizados (techo 2,5 UF).</td>
    </tr>
    <tr>
      <td><strong>Subsidio Unificado de Empleo (SUE)</strong></td>
      <td>Incentivo mensual o anual al trabajo formal</td>
      <td>Postulación en SENCE (reemplaza nuevos BTM/SEJ)</td>
      <td>Curva legal sobre IMM del subsidio (${formatCLP(SUBSIDIO_UNIFICADO_EMPLEO.immSubsidioCLP)}); tope renta ${formatCLP(SUE_TOPE_RENTA)}.</td>
    </tr>
    <tr>
      <td><strong>Asignación Familiar y SUF</strong></td>
      <td>Aporte mensual por causante acreditado</td>
      <td>Reconocimiento ante empleador, caja o municipio</td>
      <td>Tabla mayo 2026 (${formatCLP(ASIGNACION_FAMILIAR_2026.tramoA.montoPorCargaCLP)} a ${formatCLP(ASIGNACION_FAMILIAR_2026.tramoC.montoPorCargaCLP)} / SUF ${formatCLP(SUBSIDIO_FAMILIAR.montoPorCausanteCLP)}), ligada al decreto IMM.</td>
    </tr>
    <tr>
      <td><strong>Bono $30.000 por hijo (Ley 21.840)</strong></td>
      <td>Pago único no imponible para la niñez</td>
      <td>Automático (rezagados y nacidos hasta 15-03-2027)</td>
      <td>Fijo por ley en ${formatCLP(BONO_APOYO_NINEZ.montoPorNinoCLP)} por cada niña o niño elegible.</td>
    </tr>
    <tr>
      <td><strong><a href="/bonos-2027/bono-apoyo-ninez-2027">Bono de Apoyo a la Niñez de $50.000 o $100.000 por hijo</a></strong></td>
      <td>Pago único para hogares del 80% más vulnerable del RSH</td>
      <td>Automático; pago a partir del 13 de enero de 2027</td>
      <td>Ley 21.866, artículo 104, publicada el 24-12-2026. <a href="https://www.chileatiende.gob.cl/fichas/149907">ChileAtiende</a>: pago desde el 13-01-2027.</td>
    </tr>
    <tr>
      <td><strong>Bono Bodas de Oro</strong></td>
      <td>Reconocimiento único a los 50 años de matrimonio</td>
      <td>Solicitud conjunta dentro del año posterior</td>
      <td>Base oct 2026 (${formatCLP(BODAS_ORO_VIGENTE.montoTotalCLP)} totales) reajustada 100% IPC en oct 2027.</td>
    </tr>
  </tbody>
</table>
</div>
<p>Si deseas obtener en menos de un minuto una lista personalizada según los integrantes, edades e ingresos de tu casa, abre el <a href="/bonos-2027">simulador central de Bonos 2027</a> y guarda el resumen para revisarlo con tu familia.</p>`,
      },
      {
        id: 'filtro-cartola-hogar-rsh',
        title: 'El Registro Social de Hogares como filtro maestro: tramos, cruces y correcciones',
        level: 2,
        html: `<p>Casi todos los subsidios concursables en Chile se apoyan en la Calificación Socioeconómica (CSE) construida por el ${ext('Ministerio de Desarrollo Social y Familia', 'https://www.ventanillaunicasocial.gob.cl/')}. Conocer exactamente qué mide tu Cartola Hogar evita la sorpresa habitual de postular confiando en un sueldo reciente bajo y descubrir un tramo superior al esperado.</p>
<p>La CSE no fotografía un mes aislado: suma el promedio de ingresos formales e informales de los últimos doce meses de todas las personas que integran el hogar, divide ese total por un índice de necesidades (que pondera cantidad de integrantes, edad y situaciones de discapacidad o dependencia) y luego aplica una evaluación de medios basada en el avalúo fiscal de bienes raíces, vehículos motorizados, planes de Isapre y matrículas en establecimientos particulares pagados. Esos registros provienen de cruces periódicos con el SII, Previred, AFC, el Registro Civil y la Superintendencia de Salud.</p>
<div class="table-responsive">
<table>
  <thead>
    <tr>
      <th>Corte socioeconómico</th>
      <th>Programas habilitados en el ciclo 2027</th>
      <th>Matiz normativo relevante</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Tramo 40%</strong></td>
      <td>Subsidio Eléctrico (6ª convocatoria), SUE primer año, SUF Automático, DS49 vivienda.</td>
      <td>Electrodependientes y personas con discapacidad en RND disponen de excepciones específicas según programa.</td>
    </tr>
    <tr>
      <td><strong>Tramo 60%</strong></td>
      <td>SUF tradicional municipal, Gratuidad educación superior, DS1 Tramo 1 vivienda.</td>
      <td>En educación superior también aplica el proceso FUAS del Mineduc.</td>
    </tr>
    <tr>
      <td><strong>Tramo 70% a 80%</strong></td>
      <td>Bono $30.000 por hijo (80%), Bono Bodas de Oro (80%), Subsidio de Arriendo (70%), becas universitarias (70%–80%), DS1 Tramo 2 (80%).</td>
      <td>Cada convocatoria fija una fecha de corte de la Cartola; actualizar después del corte no altera retroactivamente un llamado cerrado.</td>
    </tr>
    <tr>
      <td><strong>Exclusión del 10% más rico</strong></td>
      <td>Pensión Garantizada Universal (PGU).</td>
      <td>La focalización PGU usa un instrumento propio del IPS sobre el universo adulto mayor; no equivale automáticamente a estar en el 90% del RSH general.</td>
    </tr>
    <tr>
      <td><strong>Sin filtro RSH</strong></td>
      <td>Asignación Familiar, Aporte Familiar Permanente (vía cargas laborales), Beneficio por Años Cotizados (BAC), aguinaldos IPS.</td>
      <td>Dependen de tramos de remuneración imponible, causantes acreditados o meses efectivamente cotizados.</td>
    </tr>
  </tbody>
</table>
</div>
<aside class="callout callout--legal"><strong>Cuándo pedir rectificación de Cartola Hogar:</strong> si en tu casa bajaron bruscamente las remuneraciones, nació un hijo, falleció un aportante o un integrante dejó de vivir en la vivienda, solicita la actualización mediante ClaveÚnica en el portal oficial del Registro Social o en la dirección de desarrollo comunitario (DIDECO) de tu municipalidad. Las modificaciones aprobadas se reflejan en el corte mensual siguiente; puedes ensayar cómo incide la composición familiar en nuestro <a href="/tramites/simulador-tramo-rsh">simulador de tramo RSH</a>.</aside>`,
      },
      {
        id: 'energia-y-carga-estacional-q1',
        title: 'Alivio de verano y marzo: Subsidio Eléctrico 6ª convocatoria y Bono Marzo',
        level: 2,
        html: `<p>Los primeros noventa días del año concentran presiones fuertes sobre las finanzas familiares: matrícula y útiles escolares, permisos de circulación, seguros obligatorios y cuentas básicas. En ese tramo del calendario confluyen dos mecanismos estatales completamente distintos en su tramitación, pero compatibles entre sí.</p>
<h3>La ventana crítica de diciembre: 6ª convocatoria eléctrica</h3>
<p>Quienes necesitan rebajar sus facturas de luz durante el primer semestre de 2027 deben actuar antes de que termine 2026: la sexta convocatoria del ${ext('Subsidio Eléctrico', 'https://www.subsidioelectrico.cl/')} recibe solicitudes exclusivamente entre el <strong>7 y el 23 de diciembre de 2026</strong>. A diferencia de otros aportes, aquí los montos en pesos ya fueron confirmados por la autoridad energética: <strong>${formatCLP(SUBSIDIO_ELECTRICO_6A_2027.tramos[0].montoSemestralCLP)}</strong> para viviendas unipersonales, <strong>${formatCLP(SUBSIDIO_ELECTRICO_6A_2027.tramos[1].montoSemestralCLP)}</strong> para hogares de dos a tres personas y <strong>${formatCLP(SUBSIDIO_ELECTRICO_6A_2027.tramos[2].montoSemestralCLP)}</strong> desde cuatro integrantes.</p>
<p>Los requisitos exigidos son cuatro: ser mayor de 18 años, ocupar un suministro eléctrico con tarifa residencial regulada (incluidos arrendatarios), figurar en el 40% del RSH y mantener la boleta al día o amparada por un convenio de pago vigente. Los hogares con un paciente inscrito en el Registro de Pacientes Electrodependientes gozan de prioridad y flexibilidad frente al límite general del 40%. La asignación de resultados y la aplicación efectiva en las cuentas comienzan en marzo de 2027. Evalúa tu cumplimiento exacto en el <a href="/bonos-2027/subsidio-electrico-2027">evaluador del Subsidio Eléctrico 2027</a>.</p>
<h3>Cierre de causantes al 31 de diciembre y despliegue de nóminas de marzo</h3>
<p>En paralelo, el ${ext('Aporte Familiar Permanente', 'https://www.aportefamiliar.cl/')} opera sin formularios de postulación: el IPS fotografía la red de causantes al <strong>31 de diciembre de 2026</strong>. Si para esa fecha tenías derecho a cobro efectivo de Subsidio Familiar, Subsidio Maternal, Asignación Familiar o Asignación Maternal, percibes un pago por cada carga reconocida (y la madre titular de SUF con hijos menores residentes recibe un aporte propio adicional). Si careces de cargas pagadas pero integrabas Seguridades y Oportunidades o Chile Solidario a esa misma fecha, te corresponde un pago único por grupo familiar.</p>
<p>Sobre la base oficial de 2026 (${formatCLP(APORTE_FAMILIAR_PERMANENTE.montoCLP)}), la SUSESO y el IPS aplicarán el 1 de febrero de 2027 el reajuste legal equivalente a la variación anual del IPC 2026. Luego los depósitos y pagos presenciales se escalonan en tres entregas: quincena de febrero (beneficiarios IPS de segunda mitad de mes), primera semana de marzo (beneficiarios IPS de primera mitad y pensionados IPS con cargas) y segunda semana de marzo (asalariados y pensionados externos al IPS con Asignación Familiar). Simula tus aportes y tu nómina probable en la herramienta de <a href="/bonos-2027/bono-marzo-2027">Bono Marzo 2027</a>.</p>`,
      },
      {
        id: 'vejez-y-reforma-previsional-2027',
        title: 'Personas mayores en 2027: PGU 65+ en septiembre, BAC y aguinaldos IPS',
        level: 2,
        html: `<p>El año 2027 representa el punto de llegada del incremento gradual de la Pensión Garantizada Universal aprobado en la ${ext('Reforma de Pensiones (Ley N° 21.735)', 'https://www.bcn.cl/leychile/navegar?idNorma=1212060')}. Tras la incorporación de mayores de 82 años en septiembre de 2025 y del grupo desde 75 años en septiembre de 2026, a partir del <strong>1 de septiembre de 2027</strong> todas las personas beneficiarias de <strong>65 años o más</strong> acceden al escalón máximo del beneficio.</p>
<p>Conviene no confundir los dos movimientos que experimentará la PGU durante 2027:</p>
<ol class="steps">
  <li><strong>Reajuste inflacionario del 1 de febrero de 2027:</strong> la ${ext('Superintendencia de Pensiones', 'https://www.spensiones.cl/portal/institucional/594/w3-article-16886.html')} actualiza tanto los montos máximos (en pesos base febrero 2026: ${formatCLP(PGU_2026.montoMaximo65a81CLP)} para 65–74 años y ${formatCLP(PGU_2026.montoMaximo82MasCLP)} desde 75 años) como los dos umbrales de pensión base autofinanciada (${formatCLP(PGU_2026.tramos[0].ingresoMaximoCLP)} para PGU íntegra y ${formatCLP(PGU_2026.tramos[1].ingresoMaximoCLP)} como tope donde la PGU llega a cero).</li>
  <li><strong>Convergencia de edad el 1 de septiembre de 2027:</strong> quienes tienen entre 65 y 74 años saltan automáticamente al monto máximo reajustado, equiparándose con las cohortes mayores sin presentar nuevas solicitudes ante ChileAtiende.</li>
</ol>
<p>Para personas pensionadas de 65 años o más, la reforma incorporó además el <strong>Beneficio por Años Cotizados (BAC)</strong>: una transferencia mensual permanente de <strong>0,1 UF por cada 12 meses cotizados</strong> (con techo de 2,5 UF, equivalentes a 25 años de densidad previsional). Durante todo 2027 se mantiene vigente el umbral transitorio de <strong>120 meses (10 años)</strong> para las mujeres —antes de iniciar su incremento gradual en enero de 2028— y de <strong>240 meses (20 años)</strong> para los hombres. Quienes cumplen los requisitos legales de edad y densidad combinan su pensión autofinanciada, la PGU y el BAC.</p>
<p>A ese ingreso mensual se agregan los aguinaldos IPS de Fiestas Patrias (septiembre) y Navidad (diciembre), que para 2027 la Ley 21.866 fijó en $25.280 y $29.055 (más el incremento por carga), y el Bono Bodas de Oro para matrimonios que celebran cincuenta años de vínculo y postulan dentro de los doce meses siguientes (base octubre 2026: ${formatCLP(BODAS_ORO_VIGENTE.montoTotalCLP)} repartidos en partes iguales). Prueba tu proyección exacta en el <a href="/bonos-2027/pgu-2027">simulador PGU 2027</a> o en la <a href="/calculadoras/calculadora-beneficio-anos-cotizados">calculadora del Beneficio por Años Cotizados</a>.</p>`,
      },
      {
        id: 'insercion-laboral-y-crianza-2027',
        title: 'Empleo formal y crianza: SUE (Ley 21.808), cargas familiares y Bono por hijo',
        level: 2,
        html: `<p>En el ámbito laboral y familiar, 2027 consolida la transformación introducida por la ${ext('Ley N° 21.808', 'https://www.bcn.cl/leychile/navegar?idNorma=1222281')}, que creó el <strong>Subsidio Unificado de Empleo (SUE)</strong> en reemplazo de las nuevas incorporaciones al Bono al Trabajo de la Mujer (BTM) y al Subsidio al Empleo Joven (SEJ). Esta distinción práctica ahorra trámites innecesarios:</p>
<ul>
  <li><strong>Nuevas postulaciones en 2027:</strong> se canalizan exclusivamente hacia el SUE en SENCE. Exige desempeñarse en el sector privado formal, pertenecer a un grupo prioritario (jóvenes entre 18 y 24 años, mujeres de 25 a 54 años, personas desde 55 años o personas con discapacidad inscritas en el RND), acreditar desempleo previo (6 meses continuos u 8 discontinuos en los últimos 18 meses) y estar en el 40% del RSH durante el primer año (regla eximida para discapacidad). Su fórmula usa un IMM propio de ${formatCLP(SUBSIDIO_UNIFICADO_EMPLEO.immSubsidioCLP)}, con tope de renta bruta de 2,25 IMM (${formatCLP(SUE_TOPE_RENTA)}), aporte trabajador primer año de hasta ${formatCLP(SUE_MAX_TRABAJADOR)} mensuales (piso ${formatCLP(SUE_PISO_TRABAJADOR)}) y aporte paralelo al empleador.</li>
  <li><strong>Beneficiarias vigentes de BTM y SEJ anteriores:</strong> quienes obtuvieron su concesión antes del cierre de nuevas postulaciones no pierden los períodos en curso y reciben en agosto de 2027 la reliquidación anual correspondiente ante SENCE.</li>
</ul>
<p>En materia de crianza, conviven tres líneas de apoyo. Primero, la <strong>Asignación Familiar</strong> para trabajadores formales y pensionados con renta promedio dentro de los tramos A, B o C (base mayo 2026 de la ${ext('Ley N° 21.830', 'https://www.bcn.cl/leychile/navegar?idNorma=1225354')}: ${formatCLP(ASIGNACION_FAMILIAR_2026.tramoA.montoPorCargaCLP)}, ${formatCLP(ASIGNACION_FAMILIAR_2026.tramoB.montoPorCargaCLP)} y ${formatCLP(ASIGNACION_FAMILIAR_2026.tramoC.montoPorCargaCLP)} por carga, reajustables al actualizarse el IMM en enero de 2027). Segundo, el <strong>Subsidio Familiar (SUF)</strong> para hogares hasta el 60% del RSH sin cobertura previsional dependiente (${formatCLP(SUBSIDIO_FAMILIAR.montoPorCausanteCLP)} por causante o ${formatCLP(SUBSIDIO_FAMILIAR.montoDiscapacidadCLP)} en caso de discapacidad). Tercero, el <strong>Bono de ${formatCLP(BONO_APOYO_NINEZ.montoPorNinoCLP)} por niño o niña (Ley 21.840)</strong>, que en 2027 mantiene pagos posteriores al 15 de marzo para madres de recién nacidos entre el 2 de junio de 2026 y el 15 de marzo de 2027 en el 80% del RSH, además del plazo de 9 meses para retiros pendientes.</p>
<p>Si trabajas por cuenta propia emitiendo boletas, recuerda además que desde el 1 de enero de 2027 la retención sube al 16,0% (ver detalle en <a href="/blog/boleta-honorarios-retencion-16-2027">boleta de honorarios 2027</a>), lo que impacta directamente tu liquidez mensual y tus cotizaciones anuales.</p>`,
      },
      {
        id: 'presupuestos-integrados-2027',
        title: 'Cuatro escenarios familiares integrados: cómo sumar ayudas sin duplicar',
        level: 2,
        html: `<p>Para mostrar cómo interactúan las reglas anteriores sobre presupuestos reales en Chile, construimos cuatro situaciones tipo con cifras verificadas base 2026–2027 (señalando en cada caso qué conceptos crecerán además con el decreto IPC de enero o febrero de 2027).</p>
<div class="numeric-example">
  <h3>Escenario 1: Joven de 22 años en RSH 40% que firma contrato tras 7 meses cesante</h3>
  <p>Vive solo (1 integrante) y comienza con una remuneración bruta equivalente al sueldo mínimo base (${formatCLP(INGRESO_MINIMO.mensual)}). Puede postular al <strong>Subsidio Unificado de Empleo (SUE)</strong> como grupo prioritario 18–24 años (aporte trabajador primer año cercano a ${formatCLP(SUE_MAX_TRABAJADOR)}/mes durante 12 meses, con anticipo mensual del 90% y reliquidación anual) y a la <strong>6ª convocatoria del Subsidio Eléctrico</strong> (${formatCLP(18_216)} semestrales en su cuenta residencial si postula entre el 7 y el 23 de diciembre). Como no tiene cargas acreditadas al 31-12-2026 ni pertenece a SSyOO, no recibe Bono Marzo.</p>
</div>
<div class="numeric-example">
  <h3>Escenario 2: Familia de 5 integrantes en RSH 60% con hijo electrodependiente y 2 cargas en SUF</h3>
  <p>Aunque su tramo RSH supera el 40%, la inscripción vigente en el <strong>Registro de Pacientes Electrodependientes</strong> habilita el acceso prioritario a la 6ª convocatoria del Subsidio Eléctrico por el tramo de 4 o más integrantes: <strong>${formatCLP(32_790)}</strong> en el primer semestre de 2027. Por sus 2 cargas acreditadas en SUF percibe ${formatCLP(SUBSIDIO_FAMILIAR.montoPorCausanteCLP * 2)} mensuales base mayo 2026 (${formatCLP(SUBSIDIO_FAMILIAR.montoPorCausanteCLP * 24)} al año antes de reajuste) y, en febrero de 2027 (Nómina 1), la madre titular de SUF recibe 3 aportes del Bono Marzo: <strong>${formatCLP(APORTE_FAMILIAR_PERMANENTE.montoCLP * 3)}</strong> en base 2026 más el IPC oficial de febrero.</p>
</div>
<div class="numeric-example">
  <h3>Escenario 3: Trabajador dependiente de 44 años en RSH 70% con 1 carga escolar y sueldo bruto de ${formatCLP(860_000)}</h3>
  <p>Por superar el 40% del RSH sin paciente electrodependiente, no califica al Subsidio Eléctrico ni al SUE. Sin embargo, su sueldo promedio lo sitúa en el <strong>Tramo B de Asignación Familiar</strong> (ingreso entre ${formatCLP(ASIGNACION_FAMILIAR_2026.tramoA.ingresoMaximoCLP)} y ${formatCLP(ASIGNACION_FAMILIAR_2026.tramoB.ingresoMaximoCLP)}): cobra ${formatCLP(ASIGNACION_FAMILIAR_2026.tramoB.montoPorCargaCLP)} mensuales por su carga (${formatCLP(ASIGNACION_FAMILIAR_2026.tramoB.montoPorCargaCLP * 12)} al año base mayo 2026) y esa misma acreditación vigente al 31-12-2026 le asegura 1 pago en la <strong>Nómina 3 del Bono Marzo 2027</strong> (${formatCLP(APORTE_FAMILIAR_PERMANENTE.montoCLP)} base 2026 más IPC de febrero).</p>
</div>
<div class="numeric-example">
  <h3>Escenario 4: Mujer pensionada de 70 años con pensión base de ${formatCLP(420_000)} y 18 años cotizados</h3>
  <p>Cumple residencia y no integra el 10% más rico. Entre enero y agosto de 2027 recibe PGU completa en tramo base (${formatCLP(PGU_70_ENE.montoMensualBaseFeb2026CLP)} en pesos febrero 2026, reajustada por IPC desde el 1 de febrero). Desde el <strong>1 de septiembre de 2027</strong> salta automáticamente al monto máximo de la Ley 21.735 (${formatCLP(PGU_70_SEP.montoMensualBaseFeb2026CLP)} en pesos base 2026, es decir <strong>+${formatCLP(PGU_70_SEP.diferenciaPorHitoSep2027CLP)}</strong> mensuales adicionales reales). Además, por superar los 120 meses cotizados exigidos a mujeres en 2027, califica al <strong>Beneficio por Años Cotizados (BAC)</strong>: ${formatUF(BAC_18_ANIOS_UF, 1)} mensuales (≈ ${formatCLP(BAC_18_ANIOS_CLP)} con la UF de referencia vigente), más los aguinaldos IPS de septiembre y diciembre.</p>
</div>`,
      },
      {
        id: 'cobro-seguro-y-reclamacion-2027',
        title: 'Cobro seguro, plazos de caducidad y canales oficiales de reclamo',
        level: 2,
        html: `<p>Cada vez que se anuncian pagos masivos de febrero, marzo o septiembre proliferan enlaces falsos por SMS, correo electrónico y redes sociales que imitan portales gubernamentales para capturar claves bancarias o ClaveÚnica. Blindar tus trámites durante 2027 requiere aplicar cinco reglas prácticas de higiene operativa:</p>
<ol class="steps">
  <li><strong>Escribe siempre la dirección oficial en el navegador:</strong> valida que el dominio corresponda a ${ext('chileatiende.gob.cl', 'https://www.chileatiende.gob.cl/')}, <code>ventanillaunicasocial.gob.cl</code>, <code>subsidioelectrico.cl</code>, <code>aportefamiliar.cl</code>, <code>sence.gob.cl</code> o <code>nolocobraste.cl</code>. Ninguna institución estatal solicita tu clave de tarjeta ni pagos por transferencia para liberar un bono.</li>
  <li><strong>Prioriza el depósito bancario registrado:</strong> mantener una CuentaRUT activa o inscribir tu cuenta bancaria personal en la sucursal virtual del IPS elimina los traslados presenciales y reduce casi a cero la posibilidad de que expire una orden de pago.</li>
  <li><strong>Vigila el reloj de caducidad de 9 meses:</strong> los pagos presenciales emitidos por el IPS para aportes anuales (como el Bono Marzo o el Bono de $30.000) vencen exactamente nueve meses después de la fecha de emisión. Si cobras en caja, revisa el calendario y evita dejar el retiro para fin de año.</li>
  <li><strong>Reúne evidencia documental antes de reclamar:</strong> si un cruce automático te deja fuera, guarda tres respaldos mínimos: Cartola Hogar vigente en el mes de corte, liquidaciones de sueldo o resoluciones de cargas familiares de la caja/AFP, y comprobantes de pago o convenio eléctrico según el beneficio reclamado.</li>
  <li><strong>Escala por la vía administrativa correcta:</strong> reclamos de Bono Marzo y PGU se gestionan en el IPS / ChileAtiende (con apelación técnica ante SUSESO o Superintendencia de Pensiones); reclamos del Subsidio Eléctrico se presentan vía reposición ante el Ministerio de Energía y quejas de facturación ante la SEC; consultas sobre SUE, BTM o SEJ se resuelven en el buzón ciudadano de SENCE.</li>
</ol>
<p>Para pasar de la lectura a los números de tu propio hogar, visita el <a href="/bonos-2027">simulador completo de Bonos 2027</a>, revisa las fechas tributarias y feriados en <a href="/mes/enero-2027">enero 2027</a> y compara tus remuneraciones netas con la <a href="/calculadoras/calculadora-sueldo-liquido">calculadora de sueldo líquido</a>.</p>`,
      },
    ],
  },
];
