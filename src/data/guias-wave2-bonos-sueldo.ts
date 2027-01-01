// ============================================
// Guías Pillar SEO/AEO Wave 2 — Bonos, Subsidios y Sueldo Mínimo 2026–2027
// ----------------------------------------------
// Contenido YMYL con fuentes oficiales verificadas (IPS, ChileAtiende,
// TGR, DIPRES, Dirección del Trabajo, BCN Ley Chile, BancoEstado).
// - Ningún monto futuro de 2027 se inventa: se indica la cifra vigente
//   con fecha de corte y la regla legal de reajuste para 2027.
// - Los cálculos de sueldo líquido se ejecutan con `calculateSueldoLiquido`.
// ============================================

import type { Guia } from './guias';
import { formatCLP } from '@/lib/formatters';
import {
  AVISO_INGRESO_MINIMO_2027,
  INGRESO_MINIMO,
  getIngresoMinimoVigente,
} from '@/lib/values/constants';
import { calculateSueldoLiquido } from '@/lib/calculations/sueldo-liquido';

const PUBLISHED = '2026-12-03';
const UPDATED = '2026-12-30';

const ext = (label: string, url: string) =>
  `<a href="${url}" target="_blank" rel="noopener">${label}</a>`;

const IMM_2026 = getIngresoMinimoVigente(new Date('2026-05-01T12:00:00Z'));
const IMM_BRUTO = formatCLP(IMM_2026.mensual);
const IMM_MENORES_MAYORES = formatCLP(INGRESO_MINIMO.menor_18_mayor_65);
const IMM_NO_REM = formatCLP(INGRESO_MINIMO.no_remuneracional);

const liqImm = (afp: 'uno' | 'modelo' | 'habitat' | 'provida', indefinido: boolean) =>
  formatCLP(
    calculateSueldoLiquido({
      sueldoBruto: IMM_2026.mensual,
      afp,
      saludTipo: 'fonasa',
      contratoIndefinido: indefinido,
    }).liquido,
  );

const LIQ_UNO_IND = liqImm('uno', true);
const LIQ_MODELO_IND = liqImm('modelo', true);
const LIQ_HABITAT_IND = liqImm('habitat', true);
const LIQ_PROVIDA_IND = liqImm('provida', true);
const LIQ_HABITAT_PF = liqImm('habitat', false);

export const guiasWave2BonosSueldo: Guia[] = [
  // ============================================
  // 1. Bonos pendientes por cobrar + Chile Seguridades y Oportunidades
  // ============================================
  {
    slug: 'bonos-pendientes-por-cobrar-chile',
    title: 'Bonos pendientes por cobrar en Chile: consulta con tu RUT y Chile Seguridades y Oportunidades',
    intent:
      '¿Cómo saber si tengo bonos pendientes por cobrar con mi RUT y cómo verificar si pertenezco a Chile Seguridades y Oportunidades?',
    description:
      'Revisa paso a paso tus bonos pendientes por cobrar con tu RUT en BancoEstado (No lo Cobraste) e IPS/ChileAtiende, y verifica si perteneces a Chile Seguridades y Oportunidades.',
    category: 'familia',
    categoryLabel: 'Familia y beneficios',
    keywords: [
      'bonos pendientes',
      'bonos pendientes por cobrar',
      'no lo cobraste banco estado',
      'pagos por cobrar ips',
      'como saber si tengo algun bono',
      'como saber si pertenezco a chile seguridades y oportunidades',
      'que bonos puedo postular',
      'consultar bonos con rut',
    ],
    publishedAt: PUBLISHED,
    updatedAt: UPDATED,
    readingTime: 9,
    sections: [
      {
        id: 'respuesta-directa',
        title: 'Dónde consultar bonos pendientes por cobrar con tu RUT',
        level: 2,
        html: `<p><strong>Respuesta directa:</strong> en Chile existen dos portales oficiales gratuitos para revisar si tienes <strong>bonos pendientes por cobrar</strong> solo con tu RUT:</p>
<ul>
<li><strong>Portal «No lo Cobraste» de BancoEstado</strong> (${ext('nolocobraste.cl', 'https://www.nolocobraste.cl/')}): muestra pagos presenciales sin retirar en sucursales BancoEstado o ServiEstado (PGU, Bono de Invierno, SUF, Asignación Familiar, Aporte Familiar Permanente, becas Junaeb y otros beneficios del Estado). La información se actualiza con desfase de un día hábil (${ext('ChileAtiende', 'https://www.chileatiende.gob.cl/fichas/92327-portal-no-lo-cobraste-del-banco-estado')}).</li>
<li><strong>Pagos por cobrar del IPS en ChileAtiende</strong> (${ext('ficha oficial IPS', 'https://www.chileatiende.gob.cl/fichas/114831-pagos-por-cobrar-del-instituto-de-prevision-social-ips')}): permite consultar con tu RUN y fecha de nacimiento si tienes pensiones o beneficios del IPS sin cobrar y solicitar el depósito por transferencia bancaria o retiro presencial en BancoEstado o Caja Los Héroes.</li>
</ul>
<aside class="callout callout--legal"><strong>Cuidado con fraudes:</strong> ninguno de los portales oficiales del Estado ni BancoEstado cobra comisión ni pide claves bancarias para consultar si tienes bonos pendientes. Verifica siempre que el dominio termine en <code>.gob.cl</code>, <code>.cl</code> oficial de BancoEstado o <code>chileatiende.gob.cl</code>.</aside>`,
      },
      {
        id: 'paso-a-paso-consulta',
        title: 'Paso a paso para cobrar un bono pendiente',
        level: 2,
        html: `<ol>
<li><strong>Revisa primero el portal del IPS (ChileAtiende):</strong> ingresa tu RUN y fecha de nacimiento en la consulta de pagos por cobrar del IPS. Si aparece un beneficio disponible, puedes pedir pago por transferencia a tu cuenta bancaria (incluyendo CuentaRUT) con ClaveÚnica o ver la sucursal asignada.</li>
<li><strong>Consulta «No lo Cobraste» de BancoEstado:</strong> entra a ${ext('nolocobraste.cl', 'https://www.nolocobraste.cl/')}, digita tu RUT y valida el captcha. Si hay un monto presencial pendiente, acude a BancoEstado o ServiEstado con tu cédula de identidad vigente.</li>
<li><strong>Revisa tu fecha de vencimiento:</strong> varios aportes estatales tienen plazo de cobro presencial (habitualmente entre 6 y 9 meses según la ley de cada beneficio). Si el pago figura como próximo a vencer, cóbralo dentro del mes en curso; si requiere revisión, acude a una sucursal ChileAtiende.</li>
</ol>`,
      },
      {
        id: 'chile-seguridades-y-oportunidades',
        title: '¿Cómo saber si pertenezco a Chile Seguridades y Oportunidades?',
        level: 2,
        html: `<p><strong>Chile Seguridades y Oportunidades</strong> (Ley 20.595) es un subsistema del Ministerio de Desarrollo Social y Familia dirigido a hogares en situación de pobreza extrema o vulnerabilidad, a través de cuatro programas: <em>Familias</em>, <em>Vínculos</em>, <em>Abriendo Caminos</em> y <em>Calle</em> (${ext('chileseguridadesyoportunidades.gob.cl', 'https://www.chileseguridadesyoportunidades.gob.cl/que-es')}). <strong>No se postula directamente:</strong> el Ministerio identifica e invita a los hogares según el Registro Social de Hogares (RSH).</p>
<p>Para comprobar si perteneces actualmente al subsistema:</p>
<ul>
<li>Ingresa con tu ClaveÚnica a la ${ext('Ventanilla Única Social', 'https://www.ventanillaunicasocial.gob.cl/')} o revisa tu Cartola Hogar en el ${ext('Registro Social de Hogares', 'https://www.registrosocial.gob.cl/')}.</li>
<li>Consulta en la Dirección de Desarrollo Comunitario (DIDECO) o unidad de acompañamiento familiar de tu municipalidad.</li>
<li>Llama gratis al <strong>800 104 777</strong> (opción 2) del Ministerio de Desarrollo Social o al <strong>101</strong> de ChileAtiende.</li>
</ul>
<p>Pertenecer a Chile Seguridades y Oportunidades habilita pagos automáticos como el Bono de Protección (Bono Dueña de Casa), Bono Base Familiar, Bono por Control Niño Sano y Bono por Asistencia Escolar.</p>`,
      },
      {
        id: 'simula-tus-bonos',
        title: 'Calcula los bonos y subsidios a los que puedes acceder',
        level: 2,
        html: `<p>Además de revisar pagos pendientes, puedes estimar el monto de los principales beneficios vigentes en Chile con nuestras calculadoras gratuitas:</p>
<ul>
<li><a href="/calculadoras/calculadora-aporte-familiar-permanente">Aporte Familiar Permanente (ex Bono Marzo)</a> — monto por carga acreditada.</li>
<li><a href="/calculadoras/calculadora-subsidio-familiar-suf">Subsidio Familiar (SUF)</a> — valor por causante y duplicación por discapacidad.</li>
<li><a href="/calculadoras/calculadora-asignacion-familiar">Asignación Familiar</a> — tramos A, B y C vigentes según ingreso.</li>
<li><a href="/calculadoras/calculadora-bono-mujer-trabajadora">Bono al Trabajo de la Mujer (BTM)</a> — anticipo mensual y pago anual SENCE.</li>
<li><a href="/calculadoras/calculadora-pgu">Pensión Garantizada Universal (PGU)</a> — monto según edad y pensión base.</li>
<li><a href="/calculadoras/calculadora-bono-30-mil-por-hijo">Bono $30.000 por Hijo (Ley 21.840)</a> y <a href="/calculadoras/calculadora-bono-bodas-oro">Bono Bodas de Oro</a>.</li>
</ul>
<p>Revisa también nuestras guías específicas de <a href="/guias/bono-calefaccion-invierno-chile">Bono de Invierno y Bono Calefacción</a>, <a href="/guias/bono-por-hijo-chile">Bono por Hijo</a>, <a href="/guias/bono-post-laboral-chile">Bono Post Laboral</a> y <a href="/guias/bono-de-reconocimiento-chile">Bono de Reconocimiento</a>.</p>`,
      },
    ],
    relatedCalculators: [
      'calculadora-aporte-familiar-permanente',
      'calculadora-subsidio-familiar-suf',
      'calculadora-asignacion-familiar',
      'calculadora-pgu',
      'calculadora-bono-mujer-trabajadora',
      'calculadora-bono-30-mil-por-hijo',
    ],
    relatedArticles: [
      'bonos-beneficios-diciembre-2026-pagos-ips',
      'aporte-familiar-permanente-2026-cobro-plazo',
      'asignacion-familiar-2026-tramos-montos',
    ],
    sources: [
      {
        label: 'ChileAtiende — Portal «No lo Cobraste» de BancoEstado',
        url: 'https://www.chileatiende.gob.cl/fichas/92327-portal-no-lo-cobraste-del-banco-estado',
      },
      {
        label: 'ChileAtiende — Pagos por cobrar del IPS',
        url: 'https://www.chileatiende.gob.cl/fichas/114831-pagos-por-cobrar-del-instituto-de-prevision-social-ips',
      },
      {
        label: 'Ministerio de Desarrollo Social — Chile Seguridades y Oportunidades',
        url: 'https://www.chileseguridadesyoportunidades.gob.cl/que-es',
      },
      {
        label: 'Ventanilla Única Social',
        url: 'https://www.ventanillaunicasocial.gob.cl/',
      },
    ],
  },

  // ============================================
  // 2. Bono Post Laboral (Ley 20.305)
  // ============================================
  {
    slug: 'bono-post-laboral-chile',
    title: 'Bono Post Laboral 2027: monto ($102.123 ref. 2026), requisitos y cómo solicitarlo',
    intent: '¿Cuánto paga el Bono Post Laboral en Chile, quiénes cumplen los requisitos de la Ley 20.305 y cuándo se reajusta en 2027?',
    description:
      'Guía oficial del Bono Post Laboral (Ley 20.305): monto vigente 2026 de $102.123 mensuales (DIPRES/TGR), requisitos para funcionarios públicos, trámite y reajuste 2027.',
    category: 'previsional',
    categoryLabel: 'Previsión y pensiones',
    keywords: [
      'bono post laboral',
      'bono post laboral 2026',
      'bono post laboral 2027',
      'ley 20305 bono post laboral',
      'valor bono post laboral tgr',
      'requisitos bono post laboral',
    ],
    publishedAt: PUBLISHED,
    updatedAt: UPDATED,
    readingTime: 7,
    sections: [
      {
        id: 'monto-vigente',
        title: '¿Cuánto es el Bono Post Laboral en 2026 y qué cambia en 2027?',
        level: 2,
        html: `<p><strong>Respuesta directa:</strong> para el año <strong>2026</strong>, el valor del <strong>Bono Post Laboral</strong> (Ley N° 20.305) determinado por la Dirección de Presupuestos (DIPRES) y publicado por la Tesorería General de la República (TGR) es de <strong>$102.123 mensuales</strong> (${ext('TGR — Preguntas Frecuentes Bono Post Laboral', 'https://tgr.cl/portal-municipal/preguntas-frecuentes/')}).</p>
<p>Es un beneficio <strong>mensual y de por vida</strong> que se suma a la pensión del ex funcionario público, <strong>no es imponible ni tributable</strong> y se extingue con el fallecimiento del beneficiario. Cada año se reajusta según la variación del IPC del año anterior: el <strong>monto oficial 2027</strong> lo informará DIPRES a comienzos de 2027, por lo que mientras no se publique rige la referencia de $102.123.</p>
<div class="table-responsive"><table>
<caption>Evolución oficial del Bono Post Laboral (TGR / DIPRES)</caption>
<thead><tr><th>Año</th><th>Valor mensual</th><th>Referencia</th></tr></thead>
<tbody>
<tr><td>2023</td><td>$90.877</td><td>Reajuste IPC (Ley 20.305)</td></tr>
<tr><td>2024</td><td>$94.421</td><td>Reajuste IPC (Ley 20.305)</td></tr>
<tr><td>2025</td><td>$98.670</td><td>Reajuste IPC (Ley 20.305)</td></tr>
<tr><td><strong>2026</strong></td><td><strong>$102.123</strong></td><td><strong>Vigente 2026 (DIPRES / TGR)</strong></td></tr>
<tr><td>2027</td><td>Por publicar</td><td>Reajuste anual IPC informado por DIPRES en 2027</td></tr>
</tbody>
</table></div>`,
      },
      {
        id: 'requisitos-ley-20305',
        title: 'Requisitos legales para acceder al Bono Post Laboral (Ley 20.305)',
        level: 2,
        html: `<p>Este bono está dirigido exclusivamente a trabajadores del <strong>sector público</strong> afectados por daño previsional al pasar al sistema de AFP (DL 3.500). Según el artículo 2° de la ${ext('Ley N° 20.305', 'https://www.bcn.cl/leychile/Navegar?idLey=20305')}, debes cumplir requisitos copulativos:</p>
<ul>
<li>Estar afiliado y cotizando en el sistema de AFP (DL 3.500) por el ejercicio de tu función pública.</li>
<li>Desempeñar cargo de planta, a contrata o regido por el Código del Trabajo en los organismos públicos señalados en el art. 1° (ministerios, servicios públicos, municipalidades, universidades estatales, entre otros), tanto al postular como <strong>con anterioridad al 1 de mayo de 1981</strong>.</li>
<li>Tener al menos <strong>20 años de servicio</strong> en las instituciones cubiertas a la fecha de publicación de la ley (5 de diciembre de 2008).</li>
<li>Presentar una <strong>tasa de reemplazo líquida estimada igual o inferior al 55%</strong> (calculada por la Superintendencia de Pensiones) y acceder a una pensión de vejez líquida igual o inferior al límite máximo inicial de las ex cajas del antiguo régimen.</li>
<li>Cesar en el cargo por suspensión de empleo, renuncia voluntaria o por obtener pensión de vejez, dentro de los plazos legales (o al amparo de una ley de incentivo al retiro vigente).</li>
</ul>`,
      },
      {
        id: 'como-se-tramita',
        title: 'Cómo se solicita y quién paga el bono',
        level: 2,
        html: `<p>La postulación se presenta ante el <strong>jefe superior del servicio público, municipio o universidad estatal</strong> donde trabajas (no directamente por el trabajador ante la TGR). La institución reúne los antecedentes (certificado de tasa de reemplazo de la Superintendencia de Pensiones, antigüedad, cese de funciones y liquidación) y los remite a la <strong>Tesorería General de la República</strong> vía DocDigital o sucursal TGR (${ext('ChileAtiende — Bono Laboral', 'https://www.chileatiende.gob.cl/fichas/4420-beneficios-asociados-a-la-ley-bono-laboral')}).</p>
<p>Una vez aprobado, la TGR ordena el pago mensual que se entrega junto con tu pensión a través de tu AFP o compañía de seguros. Si buscas otros beneficios previsionales, revisa la <a href="/calculadoras/calculadora-pgu">calculadora PGU</a> o nuestra guía de <a href="/guias/bonos-pendientes-por-cobrar-chile">bonos pendientes por cobrar</a>.</p>`,
      },
    ],
    relatedCalculators: ['calculadora-pgu', 'calculadora-comparador-afp', 'calculadora-simulador-apv'],
    relatedArticles: ['reforma-pensiones-2027-que-cambia', 'pgu-aumento-septiembre-2026-75-anos'],
    sources: [
      {
        label: 'BCN Ley Chile — Ley N° 20.305 (Bono Post Laboral)',
        url: 'https://www.bcn.cl/leychile/Navegar?idLey=20305',
      },
      {
        label: 'TGR — Preguntas Frecuentes y tabla histórica Bono Post Laboral',
        url: 'https://tgr.cl/portal-municipal/preguntas-frecuentes/',
      },
      {
        label: 'ChileAtiende — Beneficios asociados a la ley Bono Laboral',
        url: 'https://www.chileatiende.gob.cl/fichas/4420-beneficios-asociados-a-la-ley-bono-laboral',
      },
    ],
  },

  // ============================================
  // 3. Bono de Invierno y Bono Calefacción (Aysén)
  // ============================================
  {
    slug: 'bono-calefaccion-invierno-chile',
    title: 'Bono de Invierno y Bono Calefacción (Aysén) 2027: montos y requisitos',
    intent: '¿Cuál es el monto del Bono de Invierno y del Bono Calefacción (ex Bono Leña) en Chile, quiénes lo reciben y cómo consultar?',
    description:
      'Guía oficial del Bono de Invierno IPS ($81.257 en 2026 y 2027) y del Subsidio de Calefacción para Aysén / ex Bono Leña ($100.000): requisitos, fechas de pago y vigencia 2027.',
    category: 'familia',
    categoryLabel: 'Familia y beneficios',
    keywords: [
      'bono calefaccion',
      'bono calefaccion 2026',
      'bono calefaccion 2027',
      'subsidio a la calefaccion aysen',
      'bono lena',
      'bono de invierno',
      'bono de invierno 2026',
      'bono de invierno 2027',
      'bono invierno ips',
      'bono invierno consultar con rut',
    ],
    publishedAt: PUBLISHED,
    updatedAt: '2026-12-30',
    readingTime: 8,
    sections: [
      {
        id: 'diferencia-dos-bonos',
        title: 'Dos beneficios distintos: Bono de Invierno (todo Chile) vs. Bono Calefacción (Aysén)',
        level: 2,
        html: `<p><strong>Respuesta directa:</strong> en Chile quienes buscan «bono calefacción» o «bono de invierno» suelen referirse a dos ayudas estatales distintas y <strong>no postulables</strong>:</p>
<div class="table-responsive"><table>
<thead><tr><th>Beneficio</th><th>Monto 2026</th><th>Quién lo recibe</th><th>Organismo y pago</th></tr></thead>
<tbody>
<tr><td><strong>Bono de Invierno</strong></td><td><strong>$81.257</strong> (pago único en mayo)</td><td>Pensionados de 65+ años en todo Chile con pensión contributiva ≤ $231.440 o beneficiarios de PGU sin otra pensión.</td><td>IPS / ChileAtiende, junto a la pensión de mayo.</td></tr>
<tr><td><strong>Subsidio de Calefacción (ex Bono Leña)</strong></td><td><strong>$100.000</strong> por hogar (pago único)</td><td>Hogares de la <strong>Región de Aysén</strong> dentro del 80% más vulnerable del RSH (priorización MDSF).</td><td>Ministerio de Desarrollo Social, vía CuentaRUT o BancoEstado (desde marzo).</td></tr>
</tbody>
</table></div>
<p>Para <strong>2027</strong>, el Bono de Invierno sigue en <strong>$81.257</strong> y se paga en mayo a quienes tengan 65 años o más el 1 de ese mes (${ext('Ley 21.866, artículo 4', 'https://www.diariooficial.interior.gob.cl/publicaciones/2026/12/24/44632-B/01/2924757.pdf')}), mientras que el Subsidio de Calefacción de Aysén depende de la confirmación anual del Ministerio de Desarrollo Social y Familia.</p>`,
      },
      {
        id: 'bono-de-invierno',
        title: 'Bono de Invierno 2026–2027 (IPS): requisitos y tope de pensión',
        level: 2,
        html: `<p>El <strong>Bono de Invierno</strong> entrega un pago único no tributable ni imponible junto con la pensión de mayo. En 2026 el monto oficial fue de <strong>$81.257</strong> para personas con <strong>65 años o más cumplidos al 1 de mayo de 2026</strong> (${ext('ChileAtiende — Bono de Invierno', 'https://www.chileatiende.gob.cl/fichas/39484-bono-de-invierno')}):</p>
<ul>
<li><strong>Pensionados contributivos (IPS, ISL, Capredena, Dipreca, mutualidades o AFP con garantía estatal):</strong> el monto de la pensión contributiva debe ser igual o inferior a <strong>$231.440</strong> (pensión mínima de vejez para mayores de 75 años vigente al 1 de mayo de 2026).</li>
<li><strong>Beneficiarios de PGU sin otra pensión:</strong> reciben el bono automáticamente aunque la PGU supere los $231.440.</li>
<li><strong>Pensiones especiales de reparación (Leyes 19.123, 19.992, 19.234 y viudez Ley 20.405):</strong> tienen derecho al bono aunque su pensión de reparación supere ese tope.</li>
</ul>
<p><strong>Tope en 2027:</strong> la ley compara tu pensión con la pensión mínima de vejez para mayores de 75 años vigente al momento del pago, que se reajusta en febrero. Por eso el tope de mayo de 2027 será distinto de los $231.440 de 2026.</p>
<p><strong>Cómo consultar:</strong> revisa tu ${ext('liquidación de pensión con ClaveÚnica', 'https://mi.chileatiende.gob.cl/tramites/5250')} en mayo o llama al 101 de ChileAtiende.</p>
<p>No requiere postulación: se paga automáticamente con la liquidación de pensión de mayo. Si quieres verificar tu elegibilidad a la Pensión Garantizada Universal, usa nuestra <a href="/calculadoras/calculadora-pgu">calculadora de PGU</a>.</p>`,
      },
      {
        id: 'bono-calefaccion-aysen',
        title: 'Bono Calefacción / Subsidio de Calefacción para Aysén (ex Bono Leña)',
        level: 2,
        html: `<p>El <strong>Subsidio de Calefacción para la Región de Aysén</strong> (regulado por el DS N° 5/2013 y modificado por el DS N° 10/2022) entrega <strong>$100.000 por hogar</strong> (vigencia 2026, pagado desde el 23 de marzo de 2026) a familias residentes en la Región de Aysén calificadas dentro del <strong>80% más vulnerable del Registro Social de Hogares</strong> (${ext('ChileAtiende — Subsidio de Calefacción Aysén', 'https://www.chileatiende.gob.cl/fichas/39514-subsidio-de-calefaccion-para-aysen-ex-bono-le%C3%B1a')}).</p>
<p>El Ministerio de Desarrollo Social prioriza, en orden, a hogares que:</p>
<ol>
<li>Participen en el subsistema <strong>Chile Seguridades y Oportunidades</strong>.</li>
<li>Tengan integrantes en el Sistema Nacional de Cuidados o personas con dependencia moderada/severa o discapacidad inscrita.</li>
<li>Cuenten con niños, niñas, adolescentes, personas mayores o mujeres jefas de hogar.</li>
</ol>
<p>El pago se deposita en CuentaRUT o se cobra presencialmente en BancoEstado (plazo de 6 meses). Para revisar si tienes este u otro pago sin retirar, revisa la guía de <a href="/guias/bonos-pendientes-por-cobrar-chile">bonos pendientes por cobrar</a>. Para ayudas en cuenta de luz en todo Chile, revisa la <a href="/calculadoras/calculadora-subsidio-electrico">calculadora del Subsidio Eléctrico</a>.</p>`,
      },
    ],
    relatedCalculators: ['calculadora-pgu', 'calculadora-subsidio-electrico', 'calculadora-aguinaldo'],
    relatedArticles: ['bonos-beneficios-diciembre-2026-pagos-ips', 'subsidio-electrico-2026-resultados-descuento-cuenta'],
    sources: [
      {
        label: 'ChileAtiende — Bono de Invierno (IPS)',
        url: 'https://www.chileatiende.gob.cl/fichas/39484-bono-de-invierno',
      },
      {
        label: 'ChileAtiende — Subsidio de Calefacción para Aysén (ex Bono Leña)',
        url: 'https://www.chileatiende.gob.cl/fichas/39514-subsidio-de-calefaccion-para-aysen-ex-bono-le%C3%B1a',
      },
    ],
  },

  // ============================================
  // 4. Bono por Hijo (Ley 20.255)
  // ============================================
  {
    slug: 'bono-por-hijo-chile',
    title: 'Bono por Hijo en Chile: cuánto es, requisitos y cómo consultar en el IPS',
    intent: '¿Cómo se calcula el Bono por Hijo (Ley 20.255), qué requisitos exige y cómo consultarlo o solicitarlo en ChileAtiende/IPS?',
    description:
      'Guía verificada del Bono por Hijo (Ley 20.255): cálculo del 10% de 18 ingresos mínimos + rentabilidad desde el nacimiento, requisitos 65+ años y cómo consultar en el IPS.',
    category: 'previsional',
    categoryLabel: 'Previsión y pensiones',
    keywords: [
      'bono hijo',
      'bono por hijo',
      'bono por hijo consultar',
      'bono por hijo requisitos',
      'cuanto es el bono por hijo',
      'bono por hijo ips chileatiende',
    ],
    publishedAt: PUBLISHED,
    updatedAt: UPDATED,
    readingTime: 8,
    sections: [
      {
        id: 'que-es-bono-por-hijo',
        title: 'Qué es el Bono por Hijo (y su diferencia con el Bono de $30.000 por hijo)',
        level: 2,
        html: `<p><strong>Respuesta directa:</strong> el <strong>Bono por Hijo</strong> (Ley N° 20.255) es un beneficio previsional permanente que incrementa la pensión de las <strong>mujeres de 65 años o más</strong> por cada hijo o hija nacido vivo o adoptado (${ext('ChileAtiende — Bono por Hijo', 'https://www.chileatiende.gob.cl/fichas/5194-bono-por-hijo')}). En caso de adopción, el beneficio se genera tanto para la madre biológica como para la madre adoptiva.</p>
<aside class="callout callout--info"><strong>No confundir con el Bono de $30.000 por hijo (Ley 21.840):</strong> el Bono por Hijo previsional de la Ley 20.255 se paga a partir de los 65 años junto con la pensión. Si buscas el aporte único de $30.000 por carga/hijo de la Ley 21.840, revisa nuestra <a href="/calculadoras/calculadora-bono-30-mil-por-hijo">calculadora del Bono $30.000 por Hijo</a>.</aside>`,
      },
      {
        id: 'como-se-calcula',
        title: 'Cuánto es el Bono por Hijo: fórmula oficial',
        level: 2,
        html: `<p>El capital base del bono equivale al <strong>10% de 18 Ingresos Mínimos Mensuales</strong> (para trabajadores de 18 a 65 años), más la rentabilidad anual promedio neta del Fondo C de las AFP acumulada desde el mes de nacimiento del hijo hasta el mes en que la madre cumple 65 años:</p>
<ul>
<li><strong>Hijos nacidos antes del 1 de julio de 2009:</strong> se toma como base el ingreso mínimo vigente en julio de 2009 (<strong>$165.000</strong>), lo que equivale a un capital inicial de $297.000 por hijo más rentabilidad desde julio de 2009.</li>
<li><strong>Hijos nacidos desde el 1 de julio de 2009 en adelante:</strong> se aplica el ingreso mínimo vigente en el mes de nacimiento del hijo (por ejemplo, con el IMM vigente desde mayo de 2026 de ${IMM_BRUTO}, el 10% de 18 IMM corresponde a ${formatCLP(Math.round(IMM_2026.mensual * 18 * 0.1))} de capital base), más rentabilidad hasta los 65 años.</li>
</ul>
<p>El monto acumulado no se entrega de una sola vez en efectivo: se deposita en la cuenta individual de AFP o se paga en cuotas mensuales junto con la PGU o pensión de sobrevivencia.</p>`,
      },
      {
        id: 'requisitos-y-consulta',
        title: 'Requisitos y cómo consultar o solicitar el Bono por Hijo',
        level: 2,
        html: `<p>Para solicitar el Bono por Hijo debes cumplir:</p>
<ul>
<li>Tener <strong>65 años de edad o más</strong>.</li>
<li>Haber residido en Chile al menos <strong>20 años</strong> (continuos o discontinuos) desde los 20 años de edad, y al menos <strong>4 de los últimos 5 años</strong> anteriores a la solicitud.</li>
<li>Encontrarse en uno de estos tres grupos: afiliada a una AFP con pensión obtenida desde el 1 de julio de 2009; titular de la <a href="/calculadoras/calculadora-pgu">PGU</a>; o beneficiaria de pensión de sobrevivencia con PGU (o afiliada a AFP) otorgada desde el 1 de julio de 2009.</li>
</ul>
<p><strong>Cómo consultar y solicitar:</strong> ingresa con tu RUN y ClaveÚnica en ${ext('Mi ChileAtiende', 'https://www.chileatiende.gob.cl/fichas/5194-bono-por-hijo')}, acude a una sucursal ChileAtiende, realiza el trámite en tu AFP o solicita videoatención en chileatiende.gob.cl. También puedes revisar si tienes otros beneficios sin cobrar en nuestra <a href="/guias/bonos-pendientes-por-cobrar-chile">guía de bonos pendientes</a>.</p>`,
      },
    ],
    relatedCalculators: ['calculadora-pgu', 'calculadora-bono-30-mil-por-hijo', 'calculadora-comparador-afp'],
    relatedArticles: ['pgu-aumento-septiembre-2026-75-anos', 'bono-30-mil-por-hijo-2026-quien-recibe-pago'],
    sources: [
      {
        label: 'ChileAtiende — Bono por Hijo (IPS)',
        url: 'https://www.chileatiende.gob.cl/fichas/5194-bono-por-hijo',
      },
      {
        label: 'BCN Ley Chile — Ley N° 20.255 (Reforma Previsional)',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=269892',
      },
    ],
  },

  // ============================================
  // 5. Bono de Reconocimiento (DL 3.500)
  // ============================================
  {
    slug: 'bono-de-reconocimiento-chile',
    title: 'Bono de Reconocimiento en Chile: qué es, requisitos, reajuste y cómo consultarlo',
    intent: '¿Qué es el Bono de Reconocimiento del antiguo sistema previsional, quién tiene derecho y cómo se calcula su reajuste (IPC + 4%)?',
    description:
      'Guía completa del Bono de Reconocimiento (DL 3.500): requisitos de cotizaciones en ex cajas INP, reajuste IPC + 4% interés real anual, cobro y consulta en AFP o IPS.',
    category: 'previsional',
    categoryLabel: 'Previsión y pensiones',
    keywords: [
      'bono de reconocimiento',
      'bono de reconocimiento ips',
      'bono de reconocimiento afp',
      'como calcular bono de reconocimiento',
      'requisitos bono de reconocimiento',
    ],
    publishedAt: PUBLISHED,
    updatedAt: UPDATED,
    readingTime: 7,
    sections: [
      {
        id: 'que-es-bono-reconocimiento',
        title: 'Qué es el Bono de Reconocimiento y cómo aumenta tu pensión',
        level: 2,
        html: `<p><strong>Respuesta directa:</strong> el <strong>Bono de Reconocimiento</strong> es un documento estatal emitido por el Instituto de Previsión Social (IPS), Capredena o Dipreca que representa en dinero los periodos de cotizaciones que una persona registró en las <strong>ex cajas del antiguo sistema previsional</strong> antes de cambiarse a una AFP (${ext('ChileAtiende — Bono de Reconocimiento', 'https://www.chileatiende.gob.cl/fichas/92716-bono-de-reconocimiento')}).</p>
<p>Su valor se reajusta permanentemente según la variación del <strong>IPC</strong> y devenga un <strong>interés real anual del 4%</strong> desde la fecha de afiliación a la AFP hasta su liquidación. Al momento de pensionarse por vejez, invalidez o fallecimiento, ese monto se suma directamente al saldo de la cuenta de capitalización individual en la AFP.</p>`,
      },
      {
        id: 'requisitos-ex-cajas',
        title: 'Requisitos para tener derecho al Bono de Reconocimiento',
        level: 2,
        html: `<p>Debes haber impuesto en alguna de las ex cajas previsionales (como EMPART, Servicio de Seguro Social —SSS—, CANAEMPU, Caja Bancaria, Capremer, Caja Ferro, entre otras) y cumplir <strong>al menos una</strong> de estas condiciones:</p>
<ul>
<li>Registrar al menos <strong>12 cotizaciones mensuales</strong> en alguna ex caja de previsión entre el <strong>1 de noviembre de 1975 y el 31 de octubre de 1980</strong>.</li>
<li>En caso de no cumplir lo anterior, registrar al menos <strong>1 cotización</strong> en alguna ex caja entre el <strong>1 de julio de 1979 y el mes anterior a tu fecha de afiliación al sistema de AFP</strong>.</li>
</ul>
<p>Existen distintas modalidades reguladas por el DL 3.500: Bono de Reconocimiento original, Complemento, Bono adicional por diferencia y Bono de Reconocimiento exonerados políticos.</p>`,
      },
      {
        id: 'consulta-y-cobro',
        title: 'Cómo consultar el estado y cobrar tu Bono de Reconocimiento',
        level: 2,
        html: `<ol>
<li><strong>Revisa tu cartola de AFP:</strong> si el bono ya está emitido y visado, su valor nominal y valor actualizado (con IPC + 4% anual) aparece informado en tu estado de cuenta de la AFP.</li>
<li><strong>Solicita emisión o reclamo a través de tu AFP:</strong> si cumpliste cotizaciones en ex cajas y nunca tramitaste el bono, solicita el formulario de <em>Solicitud de Cálculo y Emisión de Bono de Reconocimiento</em> directamente en tu AFP, que lo remite al IPS, Capredena o Dipreca.</li>
<li><strong>Cuándo se hace efectivo:</strong> el bono se liquida automáticamente cuando cumples la edad legal de pensión (60 años mujeres, 65 años hombres), al obtener pensión de invalidez definitiva o en caso de fallecimiento del titular (heredable/pensión de sobrevivencia). En casos de pensión anticipada, puede endosarse o transarse en bolsa a través de la AFP.</li>
</ol>
<p>Complementa tu planificación previsional con nuestra <a href="/calculadoras/calculadora-comparador-afp">comparativa de comisiones AFP</a> y la <a href="/calculadoras/calculadora-pgu">calculadora de PGU</a>.</p>`,
      },
    ],
    relatedCalculators: ['calculadora-comparador-afp', 'calculadora-pgu', 'calculadora-simulador-apv'],
    relatedArticles: ['reforma-pensiones-2027-que-cambia', 'comparativa-comisiones-afp-2026'],
    sources: [
      {
        label: 'ChileAtiende — Bono de Reconocimiento (IPS)',
        url: 'https://www.chileatiende.gob.cl/fichas/92716-bono-de-reconocimiento',
      },
      {
        label: 'Superintendencia de Pensiones — Bono de Reconocimiento',
        url: 'https://www.spensiones.cl/portal/institucional/594/w3-propertyvalue-9921.html',
      },
    ],
  },

  // ============================================
  // 6. Sueldo mínimo en Chile 2026–2027 (Guía Pillar)
  // ============================================
  {
    slug: 'sueldo-minimo-chile-2026-2027',
    title: 'Sueldo mínimo en Chile 2027: reajuste enero, bruto, líquido e historial',
    intent:
      '¿Cuánto es el sueldo mínimo bruto y líquido en Chile hoy, cuándo aumenta en enero y mediados de 2027 y qué establece la Ley 21.830?',
    description: `Sueldo mínimo en Chile 2026–2027: ${IMM_BRUTO} bruto vigente (Ley 21.830), cuánto queda líquido según AFP, reajuste por IPC el 1 de enero de 2027 y proyecto de ley 2027.`,
    category: 'laboral',
    categoryLabel: 'Laboral y sueldo',
    embedCalculatorId: 'sueldo-liquido',
    keywords: [
      'cuanto es el sueldo minimo en chile',
      'de cuanto es el sueldo minimo en chile',
      'sueldo minimo chile hoy',
      'sueldo minimo bruto en chile',
      'sueldo minimo de chile',
      'cuando aumenta el sueldo minimo en chile',
      'sueldo minimo chile 2027',
      'sueldo minimo chile enero 2027',
      'sueldo minimo en chile mayo 2027',
    ],
    publishedAt: PUBLISHED,
    updatedAt: '2027-01-01',
    readingTime: 9,
    sections: [
      {
        id: 'monto-vigente-hoy',
        title: '¿Cuánto es el sueldo mínimo en Chile hoy? (Bruto y tramos vigentes)',
        level: 2,
        html: `<aside class="callout callout--warning"><span class="callout__icon" aria-hidden="true">!</span><div class="callout__body"><strong>${AVISO_INGRESO_MINIMO_2027}.</strong></div></aside>
<p><strong>Respuesta directa:</strong> el <strong>sueldo mínimo bruto en Chile</strong> vigente desde el 1 de mayo de 2026 es de <strong>${IMM_BRUTO} mensuales</strong> para trabajadores mayores de 18 años y hasta 65 años, según la ${ext('Ley N° 21.830', 'https://www.bcn.cl/leychile/navegar?idNorma=1225354')} y la ${ext('Dirección del Trabajo', 'https://www.dt.gob.cl/portal/1628/w3-article-60141.html')}.</p>
<div class="table-responsive"><table>
<caption>Tramos oficiales del Ingreso Mínimo Mensual (Ley 21.830, vigente desde 1 de mayo de 2026)</caption>
<thead><tr><th>Tramo legal</th><th>Monto bruto mensual</th><th>Vigencia</th></tr></thead>
<tbody>
<tr><td>Trabajadores de 18 a 65 años</td><td><strong>${IMM_BRUTO}</strong></td><td>Desde 01-05-2026 hasta reajuste 01-01-2027</td></tr>
<tr><td>Menores de 18 y mayores de 65 años</td><td><strong>${IMM_MENORES_MAYORES}</strong></td><td>Desde 01-05-2026 hasta reajuste 01-01-2027</td></tr>
<tr><td>Fines no remuneracionales</td><td><strong>${IMM_NO_REM}</strong></td><td>Desde 01-05-2026 hasta reajuste 01-01-2027</td></tr>
</tbody>
</table></div>`,
      },
      {
        id: 'sueldo-minimo-liquido',
        title: 'Cuánto queda el sueldo mínimo líquido según tu AFP y contrato',
        level: 2,
        html: `<p>Sobre el sueldo mínimo bruto (${IMM_BRUTO}) se descuentan las cotizaciones obligatorias: 10% de AFP + comisión de tu AFP, 7% de salud (Fonasa) y 0,6% de seguro de cesantía si tienes contrato indefinido (en contrato a plazo fijo el trabajador no paga ese 0,6%). Con el IMM vigente no se paga impuesto único de segunda categoría.</p>
<div class="table-responsive"><table>
<caption>Sueldo mínimo líquido estimado con Fonasa 7% (calculado sobre ${IMM_BRUTO} brutos)</caption>
<thead><tr><th>AFP y tipo de contrato</th><th>Sueldo líquido estimado</th></tr></thead>
<tbody>
<tr><td>AFP Uno (0,46%) — Contrato indefinido</td><td><strong>${LIQ_UNO_IND}</strong></td></tr>
<tr><td>AFP Modelo (0,58%) — Contrato indefinido</td><td><strong>${LIQ_MODELO_IND}</strong></td></tr>
<tr><td>AFP Habitat (1,27%) — Contrato indefinido</td><td><strong>${LIQ_HABITAT_IND}</strong></td></tr>
<tr><td>AFP ProVida (1,45%) — Contrato indefinido</td><td><strong>${LIQ_PROVIDA_IND}</strong></td></tr>
<tr><td>AFP Habitat (1,27%) — Contrato a plazo fijo (sin 0,6% AFC)</td><td><strong>${LIQ_HABITAT_PF}</strong></td></tr>
</tbody>
</table></div>
<p>Si recibes gratificación legal, bonos, colación, movilización o trabajas part-time, usa la <a href="/calculadoras/calculadora-sueldo-liquido">calculadora de sueldo líquido</a> o la <a href="/calculadoras/calculadora-sueldo-part-time">calculadora de sueldo part-time</a>.</p>`,
      },
      {
        id: 'cuando-aumenta-2027',
        title: '¿Cuándo aumenta el sueldo mínimo en Chile en 2027? (Enero y mitad de año)',
        level: 2,
        html: `<p>La Ley N° 21.830 fija <strong>dos hitos clave en 2027</strong>:</p>
<ol>
<li><strong>1 de enero de 2027 (reajuste automático por IPC):</strong> el ingreso mínimo de ${IMM_BRUTO} se reajusta según la variación acumulada del IPC entre el 1 de mayo y el 31 de diciembre de 2026 informada por el INE. El IPC de diciembre se publica el <strong>8 de enero de 2027 a las 08:00</strong> (<a href="https://www.ine.gob.cl/inicio/agendaestadistica">Agenda Estadística del INE</a>). El monto oficial en pesos lo fijará un <strong>decreto del Ministerio de Hacienda a más tardar el 15 de enero de 2027</strong> (a diciembre de 2026 todavía no existe un monto oficial publicado). Si tu remuneración de enero se liquida antes del decreto, corresponde reliquidar la diferencia.</li>
<li><strong>¿Sube en mayo o julio de 2027?</strong> Aunque históricamente el sueldo mínimo se reajustaba en mayo, el artículo 7° de la Ley 21.830 ordena al Ejecutivo ingresar al Congreso un nuevo proyecto de ley <strong>a más tardar en junio de 2027</strong> para que el siguiente reajuste rija desde el <strong>1 de julio de 2027</strong>.</li>
</ol>
<p>Sigue el detalle del IPC acumulado en <a href="/blog/sueldo-minimo-2027-reajuste-simular-liquido">sueldo mínimo enero 2027: cálculo del reajuste por IPC</a> y revisa el desglose de valor hora y día en <a href="/blog/sueldo-minimo-2026-calcular-liquido">sueldo mínimo 2026</a>.</p>`,
      },
    ],
    relatedCalculators: [
      'calculadora-sueldo-liquido',
      'calculadora-sueldo-part-time',
      'calculadora-gratificacion-legal',
      'calculadora-asignacion-familiar',
      'calculadora-pension-alimenticia',
    ],
    relatedArticles: [
      'sueldo-minimo-2027-reajuste-simular-liquido',
      'sueldo-minimo-2026-calcular-liquido',
      'que-cambia-sueldo-2027-reajuste-cotizacion-empleador',
    ],
    sources: [
      {
        label: 'BCN Ley Chile — Ley N° 21.830 (Reajuste del Ingreso Mínimo Mensual)',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1225354',
      },
      {
        label: 'Dirección del Trabajo — ¿Cuál es el valor del ingreso mínimo mensual?',
        url: 'https://www.dt.gob.cl/portal/1628/w3-article-60141.html',
      },
      {
        label: 'Superintendencia de Pensiones — Comisiones AFP vigentes',
        url: 'https://www.spensiones.cl/portal/institucional/594/w3-propertyvalue-9893.html',
      },
    ],
  },
];
