// ============================================
// Clúster Semana Santa 2027 — 2 artículos
// 1. peajes-rebajados-plan-contingencia-semana-santa-2027
// 2. pascua-de-resurreccion-huevitos-2027-chile
// Fecha editorial: 2026-12-30.
// Los horarios de Peaje a Luca y restricción de camiones 2027 aún NO han
// sido anunciados por el MOP: se dejan explícitamente pendientes y se
// muestran únicamente las tarifas base de src/data/peajes-chile.ts más la
// referencia histórica del plan MOP de Semana Santa 2026.
// ============================================

import type { Article } from './articles';
import { extLink as ext } from './ext-link';
import { formatCLP } from '@/lib/formatters';
import { RUTAS_PEAJES } from './peajes-chile';

const FECHA = '2026-12-30';
const MOP_PEAJES = 'https://concesiones.mop.gob.cl/peajes-y-porticos/';
const TRANSPORTEINFORMA = 'https://www.transporteinforma.cl/';
const GOB_PLAN_2026 =
  'https://www.gob.cl/noticias/semana-santa-2026-revisa-el-plan-de-contingencia-en-carreteras-y-peaje-a-luca/';
const IGLESIA_CL = 'https://www.iglesia.cl/tiempos_liturgicos.php';
const BCN_LEY_2977 = 'https://www.bcn.cl/leychile/navegar?idNorma=23639';

const RUTAS_CLAVE_SLUGS = [
  'santiago-vina-del-mar',
  'santiago-algarrobo',
  'santiago-rancagua',
  'santiago-talca',
  'santiago-la-serena',
  'santiago-los-andes',
];

const FILAS_RUTAS = RUTAS_PEAJES.filter((r) => RUTAS_CLAVE_SLUGS.includes(r.slug))
  .map((r) => {
    const normal = r.plazas.reduce((s, p) => s + p.tarifa[0], 0);
    const punta = r.plazas.reduce((s, p) => s + p.tarifa[1], 0);
    return `<tr><td><a href="/peajes-chile/${r.slug}">Santiago a ${r.destino}</a></td><td>${r.km} km</td><td>${formatCLP(normal)}</td><td>${formatCLP(punta)}</td><td>${r.anio}</td></tr>`;
  })
  .join('\n');

export const ARTICULOS_SEMANA_SANTA_2027: Article[] = [
  // ============================================
  // ARTÍCULO 1: Peajes rebajados y plan de contingencia Semana Santa 2027
  // ============================================
  {
    slug: 'peajes-rebajados-plan-contingencia-semana-santa-2027',
    title: 'Peajes rebajados y plan de contingencia Semana Santa 2027 en Chile',
    seoTitle: 'Peajes Semana Santa 2027 Chile: rutas y contingencia',
    seoDescription:
      'Tarifas actuales de peajes en Ruta 68, 5 Sur y 5 Norte para Semana Santa 2027 (26–28 mar) y referencia del plan Peaje a Luca MOP pendiente de anuncio.',
    description:
      'Qué rutas concentran salida y retorno en Semana Santa 2027 (26 al 28 de marzo), tarifas vigentes de peajes y qué esperar del plan de contingencia MOP y Peaje a Luca.',
    date: FECHA,
    updatedAt: FECHA,
    category: 'vehiculos',
    readingTime: 8,
    keywords: [
      'peajes semana santa 2027',
      'peaje rebajado semana santa chile',
      'peaje a luca semana santa 2027',
      'plan contingencia semana santa 2027 mop',
      'salida santiago semana santa 2027',
      'tarifas ruta 68 5 sur semana santa',
    ],
    relatedCalculators: ['calculadora-costo-viaje', 'calculadora-costo-tag'],
    relatedGuia: 'semana-santa-2027-chile',
    disclaimerOrganismo: 'el Ministerio de Obras Públicas (MOP) y TransporteInforma',
    sources: [
      { label: 'MOP · Tarifas de peajes y pórticos', url: MOP_PEAJES },
      { label: 'TransporteInforma · Estado de rutas en vivo', url: TRANSPORTEINFORMA },
      { label: 'BCN Ley Chile · Ley 2.977 de feriados', url: BCN_LEY_2977 },
      { label: 'Gobierno de Chile · Plan de contingencia Semana Santa (referencia)', url: GOB_PLAN_2026 },
    ],
    faq: [
      {
        question: '¿Ya están publicados los horarios del Peaje a Luca de Semana Santa 2027?',
        answer:
          'No. Al 30 de diciembre de 2026, el MOP y las concesionarias todavía no publican el plan de contingencia ni los horarios de peaje rebajado para el 25 al 28 de marzo de 2027. Estos anuncios suelen difundirse la semana previa al fin de semana largo.',
      },
      {
        question: '¿Qué peajes suelen incluir rebaja en Semana Santa?',
        answer:
          'Históricamente el plan del MOP se enfoca en Lo Prado y Zapata (Ruta 68), Nueva Angostura (Ruta 5 Sur) y Las Vegas (Ruta 5 Norte) en bloques horarios matinales de salida y retorno. Los tramos y montos de 2027 deben confirmarse cuando se publique la resolución oficial.',
      },
      {
        question: '¿Cuánto cuesta hoy ir en auto desde Santiago a Viña o Talca?',
        answer:
          'Puedes revisar el detalle actualizado de cada plaza y simular bencina más peajes ida y vuelta en /peajes-chile y en nuestra calculadora de costo de viaje. Algunas rutas aún muestran tarifas oficiales 2026 a la espera de los tarifarios PDF 2027.',
      },
      {
        question: '¿Se aplica restricción de camiones y 3x1 en Semana Santa?',
        answer:
          'Es habitual que el MOP disponga franjas de restricción para camiones de dos o más ejes junto con rebaja nocturna y eventuales sistemas 3x1 o 4x1 según el flujo proyectado. Verifica siempre el reporte oficial días antes de salir en transporteinforma.cl.',
      },
    ],
    content: `<aside class="callout callout--warning"><div class="callout__body"><strong>Estado al 30 de diciembre de 2026:</strong> el Ministerio de Obras Públicas (MOP) <strong>aún no publica</strong> el plan de contingencia vial, los horarios de «Peaje a Luca» ni las eventuales restricciones de camiones para <strong>Semana Santa 2027 (jueves 25 al domingo 28 de marzo)</strong>. Aquí reunimos las tarifas base oficiales vigentes por ruta y la referencia del plan anterior para que planifiques tu viaje sin inventar horarios no decretados.</div></aside>

<p>El fin de semana largo de Semana Santa 2027 comienza el <strong>viernes 26 de marzo</strong> (feriado no irrenunciable) y termina el <strong>domingo 28 de marzo</strong> (Pascua de Resurrección). Las salidas masivas desde la Región Metropolitana suelen concentrarse desde la tarde del jueves 25 y la mañana del viernes 26, mientras que el retorno fuerte ocurre durante la tarde del domingo 28.</p>

<h2>Tarifas base vigentes de peajes en las rutas más usadas (solo ida)</h2>
<p>Los montos de esta tabla provienen directamente del registro oficial cargado en <a href="/peajes-chile">Peajes en Chile</a> (autos y camionetas, sin pórticos urbanos previos). En las rutas que todavía marcan año 2026, el valor corresponde al último tarifario PDF publicado por el MOP o la concesionaria a la espera de la actualización 2027:</p>
<div class="table-responsive"><table>
<thead><tr><th scope="col">Ruta desde Santiago</th><th scope="col">Distancia</th><th scope="col">Total ida normal</th><th scope="col">Total ida punta</th><th scope="col">Año tarifario</th></tr></thead>
<tbody>
${FILAS_RUTAS}
</tbody>
</table></div>
<p>¿Viajas con familia o amigos? Ingresa el rendimiento de tu auto y el valor actual de la bencina en la <a href="/calculadoras/calculadora-costo-viaje">calculadora de costo de viaje</a> para sumar bencina, peajes ida y vuelta y cuánto le corresponde pagar a cada pasajero.</p>

<h2>Referencia histórica: cómo operó el plan MOP en Semana Santa 2026</h2>
<p><em>Solo como orientación para planificar con anticipación (no corresponde a los horarios de 2027):</em> en la Semana Santa anterior el MOP concentró sus medidas de gestión de flujo en tres ejes principales:</p>
<ul>
<li><strong>Ruta 68 (Lo Prado y Zapata):</strong> rebaja «Peaje a Luca» ($1.000) en horario de mañana para salidas hacia la costa (jueves y viernes) y retorno hacia Santiago (domingo).</li>
<li><strong>Ruta 5 Sur (Nueva Angostura):</strong> peaje rebajado matinal en ambos sentidos durante la salida principal y el retorno del domingo.</li>
<li><strong>Ruta 5 Norte (Las Vegas):</strong> franjas matinales de rebaja en ambos sentidos y restricción temporal para camiones de dos o más ejes en horario punta, complementada con rebaja nocturna de 50% para transporte de carga.</li>
</ul>
<p>Apenas el ${ext(MOP_PEAJES, 'MOP / Dirección General de Concesiones')} y ${ext(TRANSPORTEINFORMA, 'TransporteInforma')} publiquen el calendario oficial de Semana Santa 2027 —habitualmente entre el 18 y el 24 de marzo de 2027—, actualizaremos este artículo con los horarios definitivos, medidas 3x1 o 4x1 y tarifas rebajadas.</p>

<h2>Recomendaciones prácticas si sales de Santiago en marzo 2027</h2>
<ol class="steps">
<li><strong>Verifica tu TAG antes de salir:</strong> revisa que no tengas deuda bloqueada ni pasadas sin TAG pendientes; los pórticos interurbanos free-flow aplican recargo si no regularizas a tiempo. Calcula bandas y plazos en la <a href="/calculadoras/calculadora-costo-tag">calculadora de TAG y Pago Tardío</a>.</li>
<li><strong>Evita el bloque punta de salida y retorno:</strong> salir el jueves antes de las 15:00 o el viernes temprano reduce tiempos de viaje y el gasto en combustible por congestión.</li>
<li><strong>Revisa la Ruta 60 CH si vas al litoral interior:</strong> recuerda la actualización anunciada sobre la <a href="/blog/rebaja-peaje-troncal-quillota-autopista-central-2027">rebaja del peaje Troncal Quillota en 2027</a> (sujeta a publicación del decreto).</li>
<li><strong>Consulta el estado de rutas en vivo:</strong> antes de partir, revisa cortes o desvíos en ${ext(TRANSPORTEINFORMA, 'transporteinforma.cl')} y confirma las fechas en nuestra <a href="/guias/semana-santa-2027-chile">guía de Semana Santa 2027</a> y en <a href="/guias/comercio-supermercados-semana-santa-2027">supermercados y comercio en Semana Santa</a>.</li>
</ol>`,
  },

  // ============================================
  // ARTÍCULO 2: Pascua de Resurrección y huevitos 2027 en Chile
  // ============================================
  {
    slug: 'pascua-de-resurreccion-huevitos-2027-chile',
    title: 'Pascua de Resurrección 2027 en Chile: fecha, huevitos e ideas económicas',
    seoTitle: 'Pascua de Resurrección 2027: fecha y huevitos Chile',
    seoDescription:
      'La Pascua de Resurrección 2027 es el domingo 28 de marzo en Chile. Cuándo se esconden los huevitos, origen del conejito y presupuesto para familias.',
    description:
      'Fecha oficial de la Pascua de Resurrección 2027 en Chile (domingo 28 de marzo), cuándo se buscan los huevitos, por qué se regalan y cómo ahorrar en casa.',
    date: FECHA,
    updatedAt: FECHA,
    category: 'familia',
    readingTime: 6,
    keywords: [
      'pascua de resurreccion 2027',
      'huevitos de pascua 2027 chile',
      'conejito de pascua 2027',
      'cuando es domingo de pascua 2027',
      'que dia es pascua en chile',
      'ideas huevitos de pascua economicos',
    ],
    relatedCalculators: ['calculadora-fechas', 'calculadora-dividir-cuenta'],
    relatedGuia: 'semana-santa-2027-chile',
    sources: [
      { label: 'Iglesia en Chile · Tiempos litúrgicos', url: IGLESIA_CL },
      { label: 'BCN Ley Chile · Ley 2.977 de feriados', url: BCN_LEY_2977 },
      { label: 'SERNAC · Derechos del consumidor', url: 'https://www.sernac.cl/' },
    ],
    faq: [
      {
        question: '¿Qué día cae la Pascua de Resurrección 2027 en Chile?',
        answer:
          'Cae el domingo 28 de marzo de 2027. Viernes Santo es el 26 de marzo y Sábado Santo el 27 de marzo, ambos feriados nacionales no irrenunciables según la Ley 2.977.',
      },
      {
        question: '¿Cuándo se esconden los huevitos de Pascua?',
        answer:
          'En la mayoría de las familias chilenas se esconden la noche del Sábado Santo 27 de marzo (o muy temprano el domingo 28) para que niñas y niños los busquen la mañana del Domingo de Resurrección.',
      },
      {
        question: '¿Es feriado irrenunciable el Domingo de Resurrección?',
        answer:
          'No. El domingo 28 de marzo es un domingo común a efectos laborales y de comercio (no forma parte de los cinco feriados irrenunciables de la Ley 19.973). Los supermercados y malls suelen abrir en horario dominical.',
      },
      {
        question: '¿Por qué la Pascua cambia de fecha cada año?',
        answer:
          'Porque se fija mediante el cómputo eclesiástico como el primer domingo posterior a la primera luna llena que ocurre después del equinoccio de marzo (20–21 de marzo). En 2027 esa regla sitúa la Pascua el 28 de marzo.',
      },
    ],
    content: `<aside class="callout callout--info"><div class="callout__body"><strong>Fecha 2027:</strong> el <strong>Domingo de Pascua de Resurrección 2027 en Chile es el 28 de marzo</strong>. Los huevitos de chocolate se esconden la noche del sábado 27 o la madrugada del domingo 28 para buscarlos por la mañana. El comercio funciona en horario dominical habitual.</div></aside>

<p>En 2027, Semana Santa llega a fines de marzo —casi una semana antes que en 2026—, por lo que el calendario familiar se cruza con el último fin de semana de ese mes. Según el cómputo litúrgico publicado por la ${ext(IGLESIA_CL, 'Iglesia en Chile')} y la ${ext(BCN_LEY_2977, 'Ley 2.977')}, el triduo y la Pascua quedan así:</p>
<div class="table-responsive"><table>
<thead><tr><th scope="col">Fecha 2027</th><th scope="col">Día</th><th scope="col">Celebración</th><th scope="col">¿Feriado?</th></tr></thead>
<tbody>
<tr><td>25 de marzo</td><td>Jueves</td><td>Jueves Santo</td><td>No (hábil)</td></tr>
<tr><td>26 de marzo</td><td>Viernes</td><td>Viernes Santo</td><td>Sí (no irrenunciable)</td></tr>
<tr><td>27 de marzo</td><td>Sábado</td><td>Sábado Santo</td><td>Sí (no irrenunciable)</td></tr>
<tr><td><strong>28 de marzo</strong></td><td><strong>Domingo</strong></td><td><strong>Domingo de Pascua de Resurrección</strong></td><td><strong>Domingo habitual</strong></td></tr>
</tbody></table></div>

<h2>¿Cuándo se esconden los huevitos y de dónde viene el conejito?</h2>
<p>En Chile, la costumbre más extendida es esconder los huevitos de chocolate durante la noche del <strong>Sábado Santo (27 de marzo)</strong> o antes del amanecer del domingo, de modo que la búsqueda ocurra en la mañana del <strong>Domingo de Resurrección</strong>. En algunas familias también se celebra una comida especial después del mediodía, donde ya no rige la tradición de abstinencia del viernes (revisa la diferencia entre ley civil e Iglesia en <a href="/guias/que-no-se-puede-hacer-semana-santa-chile">qué no se puede hacer en Semana Santa en Chile</a>).</p>
<p>El huevo es un símbolo antiguo de nueva vida y renovación asociado al inicio de la primavera en el hemisferio norte, mientras que el conejo o liebre de Pascua se popularizó en Europa central entre los siglos XVII y XIX y llegó a América a través de la cultura europea y la industria chocolatera.</p>

<h2>Ideas económicas para buscar huevitos en casa (sin gastar de más)</h2>
<p>Los precios de los chocolates de temporada suben fuerte la última semana de marzo. Estas cuatro medidas evitan sobrepagar y hacen la actividad más entretenida:</p>
<ol class="steps">
<li><strong>Compra por gramo, no por caja vistosa:</strong> revisa el precio por 100 gramos o por kilo en la etiqueta de góndola. Un paquete grande de huevitos macizos suele costar menos que varias figuras huecas con envoltorio llamativo.</li>
<li><strong>Mezcla chocolate con alternativas:</strong> combina pocos huevitos de chocolate de buena calidad con fruta de estación, stickers, lápices o pequeños vales dibujados en casa (ej. elegir la película del domingo).</li>
<li><strong>Organiza búsqueda por pistas en lugar de cantidad:</strong> en departamentos o patios pequeños, 6 o 8 pistas con rimas sencillas duran mucho más y entusiasman igual que esconder decenas de dulces.</li>
<li><strong>Evita comprar el viernes 26 en la tarde:</strong> los quiebres de stock en supermercados suelen obligar a comprar el formato más caro disponible. Confirma los horarios de locales en <a href="/guias/comercio-supermercados-semana-santa-2027">supermercados en Semana Santa 2027</a>.</li>
</ol>
<p>¿Quieres armar un panorama completo en casa? Revisa nuestra <a href="/guias/que-comer-semana-santa-chile-menu-economico">guía de menú económico y empanadas de mariscos para Semana Santa</a> y la cuenta regresiva en <a href="/cuantos-dias-faltan/semana-santa">cuántos días faltan para Semana Santa</a>.</p>

<h2>Ojo al comprar chocolates: etiquetado y sellos</h2>
<p>Al elegir productos para niñas y niños menores, revisa la lista de ingredientes (muchos productos económicos se venden como «sabor a chocolate» con grasa vegetal en lugar de manteca de cacao), los sellos de advertencia y posibles trazas de maní, frutos secos o leche si hay alergias alimentarias en el grupo.</p>
<p>Si el gasto de la reunión familiar se divide entre varios adultos, puedes calcular fácilmente el aporte por persona en la <a href="/calculadoras/calculadora-dividir-cuenta">calculadora para dividir la cuenta</a>.</p>`,
  },
];
