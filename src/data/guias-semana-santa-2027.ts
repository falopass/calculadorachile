// ============================================
// Clúster Semana Santa 2027 — 3 guías pilar
// 1. comercio-supermercados-semana-santa-2027
// 2. que-no-se-puede-hacer-semana-santa-chile
// 3. que-comer-semana-santa-chile-menu-economico
// Fecha editorial: 2026-12-30.
// Fuentes verificadas: Ley 2.977, Ley 19.973 art. 2, Ley 19.925 art. 21,
// Dirección del Trabajo, iglesia.cl, vatican.va (cánones 1251 y 1252).
// Los horarios específicos por cadena de supermercados 2027 y los decretos
// de peajes se actualizan apenas los publican las empresas/organismos.
// ============================================

import type { Guia } from './guias';
import { BCN_LEY_19973, BCN_LEY_2977, DT_IRRENUNCIABLES } from '@/lib/feriados';

const DATE = '2026-12-30';
const LEY_19925 = 'https://www.bcn.cl/leychile/navegar?i=220208';
const IGLESIA_CL = 'https://www.iglesia.cl/tiempos_liturgicos.php';
const CANONES_VATICANO =
  'https://www.vatican.va/archive/cod-iuris-canonici/esp/documents/cic_libro4_cann1249-1253_sp.html';
const DT_DESCANSO_SEMANAL = 'https://www.dt.gob.cl/portal/1626/w3-article-99109.html';
const CMF_BANCOS = 'https://www.cmfchile.cl/';

const ext = (url: string, label: string) =>
  `<a href="${url}" target="_blank" rel="noopener">${label}</a>`;

export const GUIAS_SEMANA_SANTA_2027: Guia[] = [
  // ============================================
  // GUÍA 1: Supermercados y comercio en Semana Santa 2027
  // ============================================
  {
    slug: 'comercio-supermercados-semana-santa-2027',
    title: 'Supermercados Semana Santa 2027: horarios y comercio',
    intent:
      '¿Abren los supermercados, malls, farmacias y bancos el Viernes Santo 26 y Sábado Santo 27 de marzo de 2027 en Chile?',
    description:
      'Viernes 26 y Sábado 27 de marzo de 2027 no son irrenunciables (Ley 19.973). Qué abre en Semana Santa: supermercados, malls, bancos y pago si trabajas.',
    category: 'laboral',
    categoryLabel: 'Laboral y sueldo',
    keywords: [
      'viernes santo abren los supermercados',
      'supermercados semana santa 2027',
      'horarios supermercados viernes santo 2027',
      'viernes santo es feriado irrenunciable',
      'comercio abierto semana santa chile',
      'malls abiertos viernes santo 2027',
    ],
    publishedAt: DATE,
    updatedAt: DATE,
    readingTime: 8,
    relatedCalculators: [
      'calculadora-trabajo-en-feriado',
      'calculadora-dias-habiles',
      'calculadora-horas-extra',
    ],
    relatedArticles: [
      'pascua-de-resurreccion-huevitos-2027-chile',
      'peajes-rebajados-plan-contingencia-semana-santa-2027',
    ],
    sources: [
      { label: 'BCN Ley Chile · Ley 2.977 de feriados', url: BCN_LEY_2977 },
      { label: 'BCN Ley Chile · Ley 19.973, art. 2 (feriados irrenunciables)', url: BCN_LEY_19973 },
      { label: 'Dirección del Trabajo · Feriados irrenunciables del comercio', url: DT_IRRENUNCIABLES },
      { label: 'Dirección del Trabajo · Descanso semanal y compensatorio', url: DT_DESCANSO_SEMANAL },
      { label: 'CMF · Bancos e instituciones financieras', url: CMF_BANCOS },
    ],
    sections: [
      {
        id: 'respuesta-rapida-comercio',
        title: 'Respuesta directa: ¿abren los supermercados en Semana Santa 2027?',
        level: 2,
        html: `<aside class="callout callout--info"><div class="callout__body"><strong>Sí pueden abrir.</strong> El <strong>Viernes Santo 26 de marzo</strong> y el <strong>Sábado Santo 27 de marzo de 2027</strong> son feriados nacionales, pero <strong>no son feriados irrenunciables para el comercio</strong> según el artículo 2 de la ${ext(BCN_LEY_19973, 'Ley 19.973')}. Supermercados, malls, almacenes, ferias y restaurantes pueden funcionar con normalidad o con horario de festivo, según la decisión de cada empresa.</div></aside>
<p>En Chile solo existen cinco feriados obligatorios e irrenunciables para el comercio: <strong>1 de enero, 1 de mayo, 18 y 19 de septiembre y 25 de diciembre</strong> (${ext(DT_IRRENUNCIABLES, 'Dirección del Trabajo')}). Semana Santa no forma parte de esa lista, aunque algunas cadenas o locales particulares deciden cerrar el Viernes Santo por política interna, convenio colectivo o cláusula tácita adquirida por sus trabajadores.</p>
<p>Los horarios definitivos de cada cadena de supermercados y centro comercial para el 26, 27 y 28 de marzo de 2027 se informan habitualmente la semana previa al fin de semana largo. Revisa el estado del resto de las fechas en la <a href="/guias/semana-santa-2027-chile">guía principal de Semana Santa 2027</a> y el contador en <a href="/cuantos-dias-faltan/semana-santa">cuántos días faltan para Semana Santa</a>.</p>`,
      },
      {
        id: 'tabla-que-abre-2027',
        title: 'Qué abre y qué cierra: resumen del 25 al 28 de marzo de 2027',
        level: 2,
        html: `<p>La tabla resume la regla legal aplicable a cada tipo de establecimiento durante los cuatro días clave de Semana Santa 2027.</p>
<div class="table-responsive"><table>
<thead><tr><th scope="col">Rubro o servicio</th><th scope="col">Jueves 25 (hábil)</th><th scope="col">Viernes 26 (feriado)</th><th scope="col">Sábado 27 (feriado)</th><th scope="col">Domingo 28 (Pascua)</th></tr></thead>
<tbody>
<tr><th scope="row">Supermercados</th><td>Horario habitual</td><td>Pueden abrir (revisar cierre local)</td><td>Pueden abrir (horario habitual o festivo)</td><td>Horario domingo</td></tr>
<tr><th scope="row">Malls y centros comerciales</th><td>Horario habitual</td><td>Pueden abrir (algunos locales cierran)</td><td>Abiertos según centro</td><td>Horario domingo</td></tr>
<tr><th scope="row">Bancos y oficinas públicas</th><td>Atención normal</td><td>Cerrados (feriado legal)</td><td>Cerrados</td><td>Cerrados</td></tr>
<tr><th scope="row">Farmacias y urgencias</th><td>Normal</td><td>De turno y urgencia abiertas</td><td>De turno y cadenas</td><td>De turno y cadenas</td></tr>
<tr><th scope="row">Restaurantes, cines y bencineras</th><td>Normal</td><td>Pueden abrir</td><td>Pueden abrir</td><td>Pueden abrir</td></tr>
<tr><th scope="row">Botillerías y almacenes</th><td>Normal</td><td>Pueden abrir según ordenanza comunal</td><td>Pueden abrir</td><td>Pueden abrir</td></tr>
</tbody></table></div>
<p><strong>Punto práctico para compras grandes:</strong> aunque los supermercados no están obligados a cerrar el Viernes Santo, varias sucursales operan con menos cajas, horarios acotados o quiebres de stock en mariscos y pescados frescos desde el jueves en la tarde. Si vas a comprar productos perecibles, revisa la web de la cadena antes de salir y compara nuestro <a href="/guias/que-comer-semana-santa-chile-menu-economico">menú económico para Semana Santa sin carne</a>.</p>`,
      },
      {
        id: 'supermercados-cadenas-2027',
        title: 'Horarios por cadena de supermercados en Chile',
        level: 2,
        html: `<p>Al <strong>30 de diciembre de 2026</strong>, ninguna cadena mayor ha publicado todavía su horario específico para el 26 y 27 de marzo de 2027. En años anteriores, el patrón habitual ha sido el siguiente (solo referencial; siempre confirmar la semana del 22 de marzo de 2027):</p>
<div class="table-responsive"><table>
<thead><tr><th scope="col">Cadena</th><th scope="col">Comportamiento habitual Viernes Santo</th><th scope="col">Dónde confirmar horario 2027</th></tr></thead>
<tbody>
<tr><th scope="row">Lider / Express de Lider</th><td>Operan con horario de festivo o cierre anticipado en locales seleccionados</td><td>Buscador de locales en lider.cl</td></tr>
<tr><th scope="row">Jumbo y Santa Isabel</th><td>Suelen abrir en horario dominical o diferenciado por sucursal</td><td>Localizador en jumbo.cl y santaisabel.cl</td></tr>
<tr><th scope="row">Unimarc, Alvi y Mayorista 10</th><td>Apertura habitual o de festivo según comuna</td><td>Sitio de locales de cada marca</td></tr>
<tr><th scope="row">Tottus</th><td>Apertura en horario festivo en la mayoría de las tiendas</td><td>Sección tiendas en tottus.cl</td></tr>
</tbody></table></div>
<p>Cuando cada supermercado publique su calendario oficial para Semana Santa 2027, actualizaremos esta tabla con las horas exactas de apertura y cierre. Recuerda además la diferencia legal con otras prohibiciones: revisa si existe o no ley seca y qué exige la tradición en <a href="/guias/que-no-se-puede-hacer-semana-santa-chile">qué no se puede hacer en Semana Santa en Chile</a>.</p>`,
      },
      {
        id: 'bancos-tramites-finanzas',
        title: 'Bancos, pagos electrónicos y vencimientos de fin de mes',
        level: 2,
        html: `<p>El <strong>jueves 25 de marzo de 2027</strong> es el último día hábil bancario antes del fin de semana largo. El viernes 26 es feriado legal y no habrá atención presencial en bancos, notarías, Conservador de Bienes Raíces, sucursales del SII ni oficinas municipales.</p>
<ul>
<li><strong>Transferencias electrónicas:</strong> continúan funcionando las 24 horas entre personas, aunque los pagos interbancarios de alto monto o algunos trámites sujetos a corte bancario pueden procesarse el lunes 29 de marzo.</li>
<li><strong>Arriendos, facturas y cuentas con vencimiento el 26 o 27:</strong> el lunes 29 de marzo es el primer día hábil siguiente. Para proyectar vencimientos exactos usa la <a href="/calculadoras/calculadora-dias-habiles">calculadora de días hábiles</a>.</li>
<li><strong>Supermercados y cajeros:</strong> los cajeros automáticos siguen operativos, pero conviene retirar efectivo antes del viernes en caso de viajar a balnearios o zonas rurales.</li>
</ul>`,
      },
      {
        id: 'derechos-laborales-semana-santa',
        title: 'Si te toca trabajar el Viernes o Sábado Santo: tus derechos según la DT',
        level: 2,
        html: `<p>Que Viernes y Sábado Santo no sean irrenunciables significa que el comercio puede abrir, pero no autoriza a cualquier empleador a citar a sus trabajadores fuera de su jornada habitual. Según la ${ext(DT_DESCANSO_SEMANAL, 'Dirección del Trabajo')} y el Código del Trabajo (art. 38):</p>
<ul>
<li><strong>Jornada de lunes a viernes o lunes a sábado:</strong> tienes derecho a descansar los festivos. Tu empleador no puede obligarte a trabajar el viernes 26 ni el sábado 27, salvo en las actividades legalmente exceptuadas del descanso dominical y de festivos.</li>
<li><strong>Trabajadores con turnos en domingos y festivos (comercio, salud, hotelería, restaurantes):</strong> si tu contrato incluye laborar festivos, corresponde un <strong>día de descanso compensatorio</strong> en la semana siguiente o el pago de la jornada con los recargos que indique la ley o tu contrato colectivo.</li>
<li><strong>Cláusula tácita de cierre en Viernes Santo:</strong> la Dirección del Trabajo ha reconocido dictámenes donde, si una empresa del comercio cerró históricamente en Viernes Santo durante años seguidos permitiendo el descanso de sus trabajadores, ese beneficio puede convertirse en una cláusula tácita que no puede revocarse unilateralmente.</li>
<li><strong>¿Cuánto pagan si trabajas un festivo?</strong> Simula el monto según tu sueldo bruto y tipo de recargo en la <a href="/calculadoras/calculadora-trabajo-en-feriado">calculadora de trabajo en feriado</a> o revisa la <a href="/calculadoras/calculadora-horas-extra">calculadora de horas extra</a>.</li>
</ul>
<aside class="callout callout--legal"><div class="callout__body"><strong>Norma aplicable:</strong> la ${ext(BCN_LEY_2977, 'Ley 2.977')} fija Viernes y Sábado Santo como feriados nacionales, y el art. 2 de la ${ext(BCN_LEY_19973, 'Ley 19.973')} excluye esas fechas de la nómina de irrenunciables obligatorios del comercio. Para el detalle sobre horarios de alcoholes revisa la ${ext(LEY_19925, 'Ley 19.925')}.</div></aside>`,
      },
      {
        id: 'preguntas-frecuentes-comercio',
        title: 'Preguntas frecuentes sobre comercio en Semana Santa 2027',
        level: 2,
        html: `<h3>¿El Jueves Santo 25 de marzo de 2027 es feriado?</h3>
<p>No. El jueves 25 de marzo es un día laboral hábil normal en todo Chile. Solo Viernes Santo (26) y Sábado Santo (27) son feriados nacionales legales.</p>
<h3>¿Las botillerías cierran el Viernes Santo?</h3>
<p>No existe prohibición nacional de venta de alcohol ni cierre obligatorio de botillerías en Viernes Santo. Rige el horario general de la ${ext(LEY_19925, 'Ley 19.925 (art. 21)')}, salvo que una ordenanza municipal específica disponga restricciones locales.</p>
<h3>¿Qué pasa si trabajo en un supermercado que sí abre el Viernes Santo?</h3>
<p>Si tu contrato contempla trabajar festivos, debes recibir el descanso compensatorio semanal correspondiente por el feriado trabajado o compensación acordada según el Código del Trabajo y tu contrato. Si no está contemplado o existe cláusula tácita de descanso ese día, el empleador no puede imponértelo unilateralmente.</p>
<h3>¿Abren las farmacias el 26 y 27 de marzo?</h3>
<p>Sí. Las farmacias de turno asignadas por la Seremi de Salud y las farmacias de urgencia funcionan durante todo el fin de semana largo, y las cadenas suelen abrir parte de sus sucursales en horario de festivo.</p>`,
      },
    ],
  },

  // ============================================
  // GUÍA 2: Qué no se puede hacer en Semana Santa en Chile (ley vs Iglesia)
  // ============================================
  {
    slug: 'que-no-se-puede-hacer-semana-santa-chile',
    title: 'Semana Santa en Chile: qué está prohibido y alcohol',
    intent:
      '¿Qué no se puede hacer en Semana Santa en Chile según la ley civil y según la tradición católica? Alcohol, carne el Sábado Santo y mitos.',
    description:
      'No existe ley seca nacional en Viernes Santo (Ley 19.925 art. 21). Diferencia entre ley civil y tradición católica (cánones 1251 y 1252): carne y horarios.',
    category: 'familia',
    categoryLabel: 'Familia y beneficios',
    keywords: [
      'que no se puede hacer en semana santa chile',
      'se puede vender alcohol en viernes santo chile',
      'que dias no se puede comer carne en semana santa',
      'se puede comer carne el sabado santo chile',
      'por que no se puede comer carne en semana santa',
      'ley seca viernes santo chile',
    ],
    publishedAt: DATE,
    updatedAt: DATE,
    readingTime: 9,
    relatedCalculators: ['calculadora-trabajo-en-feriado', 'calculadora-dias-habiles'],
    relatedArticles: [
      'pascua-de-resurreccion-huevitos-2027-chile',
      'peajes-rebajados-plan-contingencia-semana-santa-2027',
    ],
    sources: [
      { label: 'BCN Ley Chile · Ley 19.925 (Expendio y Consumo de Bebidas Alcohólicas)', url: LEY_19925 },
      { label: 'BCN Ley Chile · Ley 2.977 de feriados', url: BCN_LEY_2977 },
      { label: 'BCN Ley Chile · Ley 19.973 (feriados irrenunciables)', url: BCN_LEY_19973 },
      { label: 'Vaticano · Código de Derecho Canónico, cánones 1249 a 1253', url: CANONES_VATICANO },
      { label: 'Iglesia en Chile · Tiempos litúrgicos', url: IGLESIA_CL },
    ],
    sections: [
      {
        id: 'ley-vs-tradicion',
        title: 'Respuesta directa: la ley civil y la tradición católica no son lo mismo',
        level: 2,
        html: `<aside class="callout callout--info"><div class="callout__body"><strong>Sin ley seca ni prohibición legal de comer carne.</strong> En Chile <strong>no existe ninguna ley civil</strong> que prohíba vender alcohol, escuchar música, lavar ropa o comer carne en Semana Santa. La ${ext(LEY_19925, 'Ley 19.925 (art. 21)')} permite vender alcohol con el horario general de botillerías (salvo ordenanza municipal). Las reglas de ayuno y abstinencia provienen del Derecho Canónico y solo aplican como práctica voluntaria para fieles católicos.</div></aside>
<p>Cada año se viralizan en redes sociales dudas que mezclan obligaciones legales con costumbres religiosas o creencias familiares. Para el fin de semana largo de <strong>Semana Santa 2027 (26 al 28 de marzo)</strong>, conviene separar con claridad qué exige la legislación chilena, qué establece la Iglesia Católica y qué corresponde solo a tradiciones populares.</p>`,
      },
      {
        id: 'tabla-ley-vs-iglesia',
        title: 'Tabla comparativa: qué está permitido y qué pide cada norma',
        level: 2,
        html: `<div class="table-responsive"><table>
<thead><tr><th scope="col">Pregunta frecuente</th><th scope="col">¿Prohibido por ley civil?</th><th scope="col">Norma católica (cánones 1251 y 1252)</th><th scope="col">Aclaración práctica</th></tr></thead>
<tbody>
<tr><th scope="row">Vender o comprar alcohol en Viernes Santo</th><td>No (sin ley seca nacional)</td><td>No prohíbe consumo moderado</td><td>Rige horario general art. 21 Ley 19.925 (09:00 a 01:00; sábados y vísperas de feriado hasta 03:00), salvo ordenanza comunal.</td></tr>
<tr><th scope="row">Comer carne el Viernes Santo (26 mar)</th><td>No</td><td>Sí: abstinencia y ayuno</td><td>Abstinencia desde los 14 años; ayuno de 18 a 59 años cumplidos.</td></tr>
<tr><th scope="row">Comer carne el Sábado Santo (27 mar)</th><td>No</td><td>No obligatorio según canon 1251</td><td>El Derecho Canónico no extiende la abstinencia al sábado; es costumbre familiar opcional.</td></tr>
<tr><th scope="row">Comer pollo o cerdo el Viernes Santo</th><td>No</td><td>Sí (se evitan carnes de animales de sangre caliente)</td><td>Se permiten pescado, mariscos, huevos, lácteos, verduras y legumbres.</td></tr>
<tr><th scope="row">Comer carne el Jueves Santo (25 mar)</th><td>No</td><td>No obligatorio</td><td>El Jueves Santo es día laboral hábil y no tiene ayuno ni abstinencia canónica obligatoria.</td></tr>
<tr><th scope="row">Lavar ropa, barrer, trabajar o poner música</th><td>No</td><td>No son prohibiciones canónicas</td><td>Corresponden a supersticiones o costumbres de respeto familiar sin sanción legal ni religiosa.</td></tr>
<tr><th scope="row">Abrir supermercados o malls</th><td>No</td><td>No regula comercio</td><td>Viernes y Sábado Santo no son feriados irrenunciables (ver <a href="/guias/comercio-supermercados-semana-santa-2027">comercio en Semana Santa 2027</a>).</td></tr>
</tbody></table></div>`,
      },
      {
        id: 'alcohol-ley-19925',
        title: '¿Se puede vender alcohol en Viernes Santo? Qué dice la Ley 19.925',
        level: 2,
        html: `<p>En Chile, la venta y consumo de bebidas alcohólicas se rige por la ${ext(LEY_19925, 'Ley 19.925')}. Ningún artículo de esa norma impone una «ley seca» en Viernes Santo ni durante el resto de Semana Santa. Ese mito suele confundirse con la prohibición histórica de venta de alcohol en días de elecciones, que hoy también está regulada por la legislación electoral y no guarda relación con Semana Santa.</p>
<p>De acuerdo con el <strong>artículo 21 de la Ley 19.925</strong>, los depósitos de bebidas alcohólicas para consumo fuera del local (botillerías) tienen un horario general de funcionamiento entre las <strong>09:00 y la 01:00 horas del día siguiente</strong>. En las madrugadas de <strong>sábados y feriados</strong>, el cierre se amplía en dos horas, pudiendo funcionar hasta las <strong>03:00 horas</strong>.</p>
<ul>
<li><strong>Víspera de feriado (jueves 25 a madrugada del viernes 26 de marzo de 2027):</strong> rige extensión hasta las 03:00 por ser madrugada de feriado.</li>
<li><strong>Viernes 26 a madrugada del sábado 27 de marzo:</strong> rige extensión hasta las 03:00 por ser madrugada de sábado y feriado.</li>
<li><strong>Sábado 27 a madrugada del domingo 28:</strong> rige el horario general hasta la 01:00 del domingo (salvo ordenanza comunal más estricta).</li>
</ul>
<aside class="callout callout--legal"><div class="callout__body"><strong>Excepción municipal importante:</strong> el mismo artículo 21 faculta a los alcaldes, con acuerdo del concejo municipal, a fijar horarios diferenciados en su comuna mediante ordenanza local. Si compras en horario tardío, verifica el horario de cierre dispuesto por tu municipalidad.</div></aside>`,
      },
      {
        id: 'ayuno-abstinencia-canones',
        title: 'Ayuno y abstinencia católica: qué dicen los cánones 1251 y 1252',
        level: 2,
        html: `<p>Para quienes profesan la fe católica, las reglas precisas están en el ${ext(CANONES_VATICANO, 'Código de Derecho Canónico (cánones 1251 y 1252)')}, no en la legislación chilena:</p>
<ul>
<li><strong>Canon 1251 (qué días aplica):</strong> prescribe la abstinencia de carne todos los viernes del año (salvo solemnidades). Además, <strong>Miércoles de Ceniza y Viernes Santo</strong> exigen <strong>ayuno y abstinencia</strong>. El canon no extiende la abstinencia al Sábado Santo ni exige obligatoriamente comer pescado: cualquier comida sin carne roja ni blanca de animales terrestres (como legumbres, huevos, fideos con verduras o guisos) cumple la práctica.</li>
<li><strong>Canon 1252 (a qué edades obliga):</strong> la ley de <strong>abstinencia</strong> obliga a partir de los <strong>14 años cumplidos</strong>. La ley de <strong>ayuno</strong> (una sola comida fuerte al día, pudiendo tomar algo ligero en la mañana y en la noche) obliga a todos los mayores de edad —desde los <strong>18 años</strong>— hasta haber cumplido los <strong>59 años</strong>.</li>
</ul>
<p>En la práctica chilena, las personas embarazadas, adultos mayores, niños, enfermos o quienes requieren alimentación específica por salud están eximidos de la práctica del ayuno. Si buscas alternativas ricas y económicas para cumplir la abstinencia sin pagar los altos precios del pescado fresco, revisa nuestra guía de <a href="/guias/que-comer-semana-santa-chile-menu-economico">qué comer en Semana Santa con menú económico</a>.</p>`,
      },
      {
        id: 'mitos-populares-chile',
        title: 'Por qué existen tantos mitos en Semana Santa en Chile',
        level: 2,
        html: `<p>Muchas prohibiciones repetidas por abuelos o en redes sociales —como no lavar ropa, no barrerse la casa, no bañarse en el mar o no encender música fuerte— nacieron como costumbres de silencio y luto en una época en que la radio y la televisión cambiaban su programación completa el Viernes Santo. Aunque no son leyes ni mandatos de la Iglesia, respetar el descanso y el volumen moderado con los vecinos sigue siendo buena convivencia.</p>
<p>Para planificar tus días libres completos, consulta también el calendario de la <a href="/guias/semana-santa-2027-chile">guía principal de Semana Santa 2027</a>, los <a href="/guias/feriados-chile-2027">feriados de Chile 2027</a> y la guía de <a href="/blog/pascua-de-resurreccion-huevitos-2027-chile">Pascua de Resurrección y huevitos 2027</a>.</p>`,
      },
      {
        id: 'preguntas-frecuentes-prohibido',
        title: 'Preguntas frecuentes',
        level: 2,
        html: `<h3>¿Se puede comer carne el Sábado Santo en Chile?</h3>
<p>Sí. No hay prohibición legal y el canon 1251 del Derecho Canónico tampoco impone abstinencia obligatoria el Sábado Santo; guardarla es una costumbre voluntaria de cada familia.</p>
<h3>¿Puedo comer pollo el Viernes Santo?</h3>
<p>Legalmente sí. En la tradición católica, el pollo y las demás aves se consideran carne de animal terrestre y se evitan durante la abstinencia del Viernes Santo; en cambio, pescados, mariscos, huevos y legumbres sí se permiten.</p>
<h3>¿Hasta qué hora venden alcohol el Viernes Santo 2027?</h3>
<p>La Ley 19.925 (art. 21) fija el cierre general en la 01:00 horas, extendido hasta las 03:00 en madrugadas de sábado y feriados, salvo que la ordenanza de tu comuna establezca un horario más corto.</p>
<h3>¿Hay restricción de música o eventos en Viernes Santo?</h3>
<p>No a nivel nacional. Las actividades culturales, cines y espectáculos pueden realizarse respetando las ordenanzas municipales de ruidos molestos vigentes el resto del año.</p>`,
      },
    ],
  },

  // ============================================
  // GUÍA 3: Qué comer en Semana Santa en Chile + menú económico + empanadas de mariscos
  // ============================================
  {
    slug: 'que-comer-semana-santa-chile-menu-economico',
    title: 'Qué comer en Semana Santa en Chile: menú y recetas',
    intent:
      '¿Qué comer en Semana Santa en Chile sin gastar de más? 10 platos chilenos sin carne y receta de empanadas de mariscos escalable.',
    description:
      '10 platos chilenos sin carne para Semana Santa 2027 con presupuesto estimado y receta de empanadas de mariscos escalable para 6, 12 y 24 unidades.',
    category: 'familia',
    categoryLabel: 'Familia y beneficios',
    keywords: [
      'que comer en semana santa chile',
      'recetas semana santa chile economicas',
      'empanadas de mariscos',
      'empanadas de mariscos ingredientes',
      'empanadas de mariscos al horno',
      'empanadas de mariscos fritas',
      'menu semana santa sin carne chile',
    ],
    publishedAt: DATE,
    updatedAt: DATE,
    readingTime: 10,
    relatedCalculators: ['calculadora-dividir-cuenta', 'calculadora-porcentaje'],
    relatedArticles: [
      'pascua-de-resurreccion-huevitos-2027-chile',
      'peajes-rebajados-plan-contingencia-semana-santa-2027',
    ],
    sources: [
      { label: 'Vaticano · Cánones 1251 y 1252 (abstinencia)', url: CANONES_VATICANO },
      { label: 'Iglesia en Chile · Tiempos litúrgicos', url: IGLESIA_CL },
      { label: 'SERNAC · Derechos del consumidor y comparación de precios', url: 'https://www.sernac.cl/' },
    ],
    sections: [
      {
        id: 'respuesta-rapida-comida',
        title: 'La regla simple: no es obligatorio comer pescado caro',
        level: 2,
        html: `<aside class="callout callout--info"><div class="callout__body"><strong>Cualquier menú sin carne cumple la tradición.</strong> Ni la tradición católica ni el sentido común obligan a comprar reineta o merluza en los días de mayor alza. Legumbres, atún en conserva, huevos, cochayuyo y empanadas de mariscos congelados permiten armar un almuerzo familiar para 4 personas en Chile desde <strong>$6.000 a $12.000 referenciales</strong> (cotizar precios en feria local la semana previa).</div></aside>
<p>En la semana del 22 al 26 de marzo de 2027, los pescados y mariscos frescos suelen subir de precio en caletas, ferias libres y supermercados por la alta demanda puntual. Comprar con anticipación (mariscos congelados, conservas y legumbres) reduce el gasto entre un 30% y un 50% frente a comprar pescado fresco el mismo viernes.</p>`,
      },
      {
        id: 'diez-platos-chilenos',
        title: '10 platos chilenos sin carne para Semana Santa 2027 (con costo estimado)',
        level: 2,
        html: `<p>Los rangos en pesos son <strong>estimaciones referenciales para 4 porciones en casa</strong> (compra en feria libre o supermercado económico en Chile a precios de cierre de 2026). No sustituyen la cotización real de tu ciudad en marzo de 2027.</p>
<div class="table-responsive"><table>
<thead><tr><th scope="col">Plato chileno</th><th scope="col">Base sin carne</th><th scope="col">Tiempo</th><th scope="col">Costo ref. 4 porciones</th></tr></thead>
<tbody>
<tr><th scope="row">1. Lentejas con arroz</th><td>Lentejas, arroz, zapallo, zanahoria y sofrito</td><td>40 min</td><td>$4.500 – $6.500</td></tr>
<tr><th scope="row">2. Porotos con riendas</th><td>Porotos, fideos, zapallo y ají de color (sin longaniza)</td><td>60 min</td><td>$5.000 – $7.500</td></tr>
<tr><th scope="row">3. Salpicón de atún y huevo</th><td>Atún en conserva, lechuga, papa cocida, cebolla y huevo</td><td>25 min</td><td>$6.000 – $8.500</td></tr>
<tr><th scope="row">4. Charquicán de cochayuyo</th><td>Cochayuyo cocido, papas, zapallo, choclo y arvejas</td><td>45 min</td><td>$5.500 – $8.000</td></tr>
<tr><th scope="row">5. Empanadas de atún o pino de mariscos</th><td>Masa casera, cebolla y mariscos surtidos o atún</td><td>70 min</td><td>$8.000 – $12.500</td></tr>
<tr><th scope="row">6. Tortilla de acelga o espinaca con puré</th><td>Acelga, huevos, cebolla y papas</td><td>35 min</td><td>$5.500 – $8.000</td></tr>
<tr><th scope="row">7. Fideos con salsa de champiñones y crema</th><td>Tallarines, champiñones, ajo, cebolla y crema</td><td>30 min</td><td>$6.500 – $9.500</td></tr>
<tr><th scope="row">8. Pescado frito con ensalada a la chilena</th><td>Merluza o reineta congelada, harina, tomate y cebolla</td><td>35 min</td><td>$10.000 – $16.000</td></tr>
<tr><th scope="row">9. Paila marina casera</th><td>Surtido congelado, choritos, merluza, caldo y cilantro</td><td>45 min</td><td>$11.000 – $17.000</td></tr>
<tr><th scope="row">10. Chupe de jaiba o de jurel económico</th><td>Pan remojado, leche, queso, sofrito y jurel o jaiba</td><td>50 min</td><td>$9.500 – $15.500</td></tr>
</tbody></table></div>
<p>Si compartes el almuerzo familiar entre varios hogares o hermanos, usa la <a href="/calculadoras/calculadora-dividir-cuenta">calculadora para dividir la cuenta</a> para repartir el total exacto por adulto o familia sin enredos.</p>`,
      },
      {
        id: 'empanadas-de-mariscos-tabla',
        title: 'Receta de empanadas de mariscos: ingredientes para 6, 12 y 24 unidades',
        level: 2,
        html: `<p>Las empanadas de mariscos son una de las búsquedas más fuertes de Semana Santa en Chile porque permiten elegir entre versión <strong>frita</strong> (clásica de caleta) o <strong>al horno</strong> (más liviana y fácil de preparar en tanda). Esta tabla escala los ingredientes exactos del pino y la masa según cuántos comensales tengas:</p>
<div class="table-responsive"><table>
<thead><tr><th scope="col">Ingrediente</th><th scope="col">6 empanadas (2–3 pers.)</th><th scope="col">12 empanadas (4–6 pers.)</th><th scope="col">24 empanadas (8–12 pers.)</th></tr></thead>
<tbody>
<tr><th scope="row">Surtido de mariscos (congelado o fresco)</th><td>300 g</td><td>600 g</td><td>1,2 kg</td></tr>
<tr><th scope="row">Cebolla picada en cubitos</th><td>2 medianas</td><td>4 medianas</td><td>8 medianas</td></tr>
<tr><th scope="row">Ajo, ají de color y comino</th><td>1 diente / ½ cdta</td><td>2 dientes / 1 cdta</td><td>4 dientes / 2 cdtas</td></tr>
<tr><th scope="row">Vino blanco (opcional, para evaporar)</th><td>¼ taza</td><td>½ taza</td><td>1 taza</td></tr>
<tr><th scope="row">Queso mantecoso (opcional, para fritas)</th><td>100 g</td><td>200 g</td><td>400 g</td></tr>
<tr><th scope="row">Harina sin polvos (masa casera)</th><td>250 g</td><td>500 g</td><td>1 kg</td></tr>
<tr><th scope="row">Manteca o aceite vegetal</th><td>40 g</td><td>80 g</td><td>160 g</td></tr>
<tr><th scope="row">Salmuera tibia (agua + sal)</th><td>125 ml aprox.</td><td>250 ml aprox.</td><td>500 ml aprox.</td></tr>
</tbody></table></div>
<h3>Al horno vs fritas: qué cambia en la cocción</h3>
<ul>
<li><strong>Al horno:</strong> estira los discos ligeramente más gruesos, sella los bordes con tenedor o repulgue, pincela con huevo batido y hornea a <strong>200 °C durante 20 a 25 minutos</strong> hasta que doren.</li>
<li><strong>Fritas:</strong> estira los discos más delgados, asegúrate de que el pino esté frío y bien escurrido (para evitar que se rompan en el aceite) y fríe en aceite caliente (aprox. 180 °C) por 3 a 4 minutos hasta dorar.</li>
<li><strong>Truco de ahorro:</strong> si el surtido de mariscos sube mucho en marzo, reemplaza la mitad por atún o jurel desmenuzado escurrido y sofríe la cebolla lentamente con merquén o pimentón rojo.</li>
</ul>`,
      },
      {
        id: 'menu-3-dias-presupuesto',
        title: 'Ejemplo de menú de 3 días (viernes 26 al domingo 28 de marzo)',
        level: 2,
        html: `<div class="numeric-example"><div class="numeric-example__title">Plan económico familiar (4 personas, referencia)</div>
<ul>
<li><strong>Viernes Santo (26 mar):</strong> almuerzo de <em>lentejas con arroz y ensalada de repollo</em> ($5.500 ref.); once/cena de <em>empanadas de atún o mariscos al horno</em> ($9.500 ref.).</li>
<li><strong>Sábado Santo (27 mar):</strong> almuerzo de <em>salpicón de atún con papas y huevo</em> ($7.000 ref.); cena liviana de <em>tortilla de acelga</em> ($6.000 ref.).</li>
<li><strong>Domingo de Pascua (28 mar):</strong> almuerzo familiar (sin restricción de abstinencia) o <em>charquicán / tallarines</em> ($7.500 ref.).</li>
<li><strong>Total estimado 3 días de almuerzos principales:</strong> aprox. <strong>$20.000 a $26.000</strong> para 4 personas en casa (sin huevitos de chocolate ni bebestibles).</li>
</ul></div>
<p>Revisa cómo organizar la compra de supermercados en <a href="/guias/comercio-supermercados-semana-santa-2027">horarios de supermercados en Semana Santa 2027</a> y qué dice exactamente la norma sobre la carne el Sábado Santo en <a href="/guias/que-no-se-puede-hacer-semana-santa-chile">ley vs tradición en Semana Santa</a>.</p>`,
      },
      {
        id: 'consejos-ahorro-seguridad',
        title: 'Consejos de compra segura y ahorro para mariscos',
        level: 2,
        html: `<ol class="steps">
<li><strong>Compra en locales establecidos:</strong> para evitar intoxicaciones alimentarias por marea roja o pérdida de cadena de frío, exige resolución sanitaria y verifica olor fresco y conchas cerradas.</li>
<li><strong>Congela con dos semanas de anticipación:</strong> comprar surtido de mariscos o filetes congelados a inicios de marzo te protege del alza típica de la última semana.</li>
<li><strong>Cuece siempre los mariscos:</strong> el limón no cuece mariscos ni elimina bacterias o virus; hiérvelos al menos 5 minutos antes de preparar empanadas, paila o salpicón.</li>
<li><strong>Cotiza por kilo neto:</strong> en pescados congelados revisa el porcentaje de glaseado en el envase (agua añadida) para comparar el precio real del producto.</li>
</ol>
<p>Para complementar el fin de semana en familia, revisa nuestras <a href="/blog/pascua-de-resurreccion-huevitos-2027-chile">ideas económicas de huevitos de Pascua 2027</a> y la <a href="/guias/semana-santa-2027-chile">guía principal de Semana Santa 2027</a>.</p>`,
      },
    ],
  },
];
