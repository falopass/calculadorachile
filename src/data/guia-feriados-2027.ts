// ============================================
// E-027: guía /guias/feriados-chile-2027
// ----------------------------------------------
// Todo el calendario, los conteos y los fines de semana largos se generan
// desde src/lib/feriados.ts. Solo se publican las fechas `verificado`; las
// `pendiente` (Semana Santa y Pueblos Indígenas) no aparecen hasta que
// gob.cl publique el calendario oficial 2027. No menciona elecciones.
// ============================================

import type { Guia } from './guias';
import {
  BCN_LEY_19668,
  BCN_LEY_19973,
  BCN_LEY_20299,
  BCN_LEY_20663,
  BCN_LEY_20768,
  BCN_LEY_20983,
  BCN_LEY_21357,
  BCN_LEY_2977,
  DT_IRRENUNCIABLES,
  DT_TRASLADO_LUNES,
  FERIADOS_2027,
  FERIADOS_REGIONALES_2027,
  GOB_FERIADOS_2026,
  diaSemana,
  fechaLarga,
  feriadosPublicables,
  finesDeSemanaLargos,
} from '@/lib/feriados';

const DT_VACACIONES_ART_67_70 = 'https://www.dt.gob.cl/legislacion/1624/w3-article-103605.html';
const DT_DESCANSO_SEMANAL = 'https://www.dt.gob.cl/portal/1626/w3-article-99109.html';
const DT_FESTIVO_DOMINGO = 'https://www.dt.gob.cl/portal/1628/w3-article-60263.html';
const a = (href: string, text: string) =>
  `<a href="${href}" target="_blank" rel="noopener">${text}</a>`;

const publicados = feriadosPublicables(FERIADOS_2027);
const irrenunciables = publicados.filter((f) => f.irrenunciable);
const largos = finesDeSemanaLargos(publicados);
const hayPendientes = FERIADOS_2027.some((f) => f.estado === 'pendiente');
const f17sep = publicados.find((f) => f.fecha === '2027-09-17');

const conDia = (fecha: string) => `${diaSemana(fecha)} ${fechaLarga(fecha)}`;
const listaY = (xs: string[]) =>
  xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}`;

const filasCalendario = publicados
  .map(
    (f) =>
      `<tr><td>${fechaLarga(f.fecha)}</td><td>${diaSemana(f.fecha)}</td><td>${f.nombre}</td><td>${
        f.irrenunciable ? 'Sí' : 'No'
      }</td><td>${a(f.url, f.norma)}</td></tr>`,
  )
  .join('\n');

const filasLargos = largos
  .map(
    (l) =>
      `<tr><td>${conDia(l.desde)} al ${conDia(l.hasta)}</td><td>${l.dias}</td><td>${l.feriados
        .map((f) => f.nombre)
        .join(', ')}</td></tr>`,
  )
  .join('\n');

const notaPendientes = hayPendientes
  ? `<p>Viernes Santo (26 de marzo) y Sábado Santo (27 de marzo) corresponden al cómputo litúrgico (${a('https://www.iglesia.cl/tiempos_liturgicos.php', 'Iglesia en Chile')}) y la ${a(BCN_LEY_2977, 'Ley 2.977')}, pendientes del calendario oficial de gob.cl; revisa <a href="/guias/semana-santa-2027-chile">Semana Santa 2027</a>, <a href="/guias/comercio-supermercados-semana-santa-2027">comercio y supermercados</a>, <a href="/guias/que-no-se-puede-hacer-semana-santa-chile">alcohol y prohibiciones</a> y <a href="/blog/peajes-rebajados-plan-contingencia-semana-santa-2027">peajes MOP</a>. La fecha exacta del Día Nacional de los Pueblos Indígenas (${a(BCN_LEY_21357, 'Ley 21.357')}) depende del solsticio de invierno y se confirmará cuando gob.cl y SHOA publiquen el calendario 2027.</p>`
  : '';

export const guiaFeriados2027: Guia = {
  slug: 'feriados-chile-2027',
  title: 'Feriados 2027 en Chile: calendario completo',
  intent: '¿Qué días son feriado en Chile en 2027?',
  description:
    'Revisa los feriados de 2027 en Chile: fechas, día de la semana, cuáles son irrenunciables, los fines de semana largos y los feriados regionales.',
  category: 'laboral',
  categoryLabel: 'Laboral y sueldo',
  keywords: [
    'feriados 2027 chile',
    'feriados chile 2027 calendario',
    'feriados chile 2027 irrenunciables',
    'feriados agosto chile',
    'feriados julio chile',
    'por que es feriado el 16 de julio en chile',
    'como se pagan los feriados en chile',
    'fines de semana largos 2027',
    'calendario feriados 2027',
    'feriado 17 de septiembre 2027',
  ],
  publishedAt: '2026-11-03',
  updatedAt: '2026-12-30',
  readingTime: 7,
  sections: [
    {
      id: 'resumen',
      title: 'Resumen',
      level: 2,
      html: `<p><em>Actualizado el 30 de diciembre de 2026</em></p>
<p><strong>Respuesta directa:</strong> los feriados irrenunciables para trabajadores del comercio en 2027 son 1 de enero, 1 de mayo, 18 y 19 de septiembre y 25 de diciembre. En 2027 Chile tiene <strong>${publicados.length} feriados nacionales con fecha confirmada</strong> por ley, de los cuales <strong>${irrenunciables.length} son irrenunciables</strong>, y <strong>${largos.length} fines de semana largos</strong> con esas fechas (${a(BCN_LEY_2977, 'Ley 2.977')}; ${a(DT_IRRENUNCIABLES, 'Dirección del Trabajo')}).</p>
${notaPendientes}
<p>Para ver cada mes con calendario visual, UF/UTM y vencimientos tributarios, usa el <a href="/guias/calendario-2027-chile">calendario Chile 2027</a> o entra directamente al <a href="/mes">índice mes a mes</a>.</p>`,
    },
    {
      id: 'calendario',
      title: 'Calendario de feriados 2027',
      level: 2,
      html: `<table>
<caption>Feriados nacionales 2027${hayPendientes ? ' (Semana Santa según cómputo litúrgico; Pueblos Indígenas pendiente de gob.cl)' : ''}.</caption>
<thead><tr><th>Fecha</th><th>Día</th><th>Feriado</th><th>Irrenunciable</th><th>Norma</th></tr></thead>
<tbody>
${filasCalendario}
</tbody>
</table>`,
    },
    {
      id: 'irrenunciables',
      title: 'Feriados irrenunciables 2027',
      level: 2,
      html: `<p>Son feriados obligatorios e irrenunciables para los trabajadores del comercio el 1 de enero, el 1 de mayo, el 18 y 19 de septiembre y el 25 de diciembre (${a(BCN_LEY_19973, 'Ley 19.973, art. 2')}). En 2027 caen así: ${listaY(irrenunciables.map((f) => conDia(f.fecha)))}.</p>
<p>Quienes tienen derecho a ellos <strong>no pueden trabajar esos días, aunque se les ofrezca un recargo</strong> (${a(DT_IRRENUNCIABLES, 'DT')}). El detalle del primero del año, con sus excepciones y el tope de las 20:00 del 31 de diciembre, está en el artículo sobre el <a href="/blog/feriado-irrenunciable-1-enero-2027">feriado irrenunciable del 1 de enero de 2027</a>.</p>
<p>No se aplican a quienes trabajan en clubes, restaurantes, cines, espectáculos en vivo, discotecas, pubs y cabarets, locales comerciales de aeropuertos y aeródromos civiles públicos, casinos y otros lugares de juego autorizados, bencineras y sus tiendas de conveniencia, ni farmacias de urgencia o de turno. Aun así, esos trabajadores tienen derecho a descansar en estos días una vez cada dos años con un mismo empleador, es decir, un año por medio (${a(DT_IRRENUNCIABLES, 'DT')}).</p>`,
    },
    {
      id: 'trabajar-en-feriado',
      title: '¿Qué pasa si trabajas en un feriado?',
      level: 2,
      html: `<p>Los feriados no obligan a descansar a todos por igual. La regla general del Código del Trabajo (art. 38) permite a ciertos trabajadores <strong>convenir con su empleador incluir domingos y festivos en su jornada</strong>; a cambio, el empleador debe otorgar <strong>un día de descanso en la semana por el domingo trabajado y otro día completo por cada festivo laborado</strong> (${a(DT_DESCANSO_SEMANAL, 'DT, Descanso semanal')}.</p>
<p>Dos precisiones de la DT ordenan el cálculo:</p>
<ul>
<li>Si un <strong>feriado coincide con el domingo</strong> que ya debes trabajar, corresponde <strong>un solo día de descanso compensatorio</strong>, no dos: trabajaste un solo día inhábil (${a(DT_FESTIVO_DOMINGO, 'DT')}).</li>
<li>El descanso compensatorio se origina por el <strong>solo hecho de prestar servicios</strong> ese día, cualquiera sea el número de horas; en jornadas inferiores a la semana completa no procede ese régimen (${a(DT_DESCANSO_SEMANAL, 'DT')}).</li>
</ul>
<p>Los feriados <strong>irrenunciables</strong> son la excepción: quienes tienen derecho a ellos no pueden trabajar esos días aunque se les ofrezca un recargo (ver <a href="#irrenunciables">feriados irrenunciables</a>). Para estimar el pago o el descanso de un festivo trabajado, usa la <a href="/calculadoras/calculadora-trabajo-en-feriado">calculadora de trabajo en feriado</a>.</p>`,
    },
    {
      id: 'feriados-julio-agosto',
      title: 'Feriados de julio y agosto en Chile: 16 de julio y 15 de agosto',
      level: 2,
      html: `<p>Dos de los feriados más consultados en el segundo semestre son los de julio y agosto:</p>
<ul>
<li><strong>16 de julio — Día de la Virgen del Carmen:</strong> es feriado religioso nacional en Chile desde 2007 en virtud de la ${a('https://www.bcn.cl/leychile/navegar?idNorma=257080', 'Ley 20.148')} (que reemplazó al feriado de Corpus Christi). Es fecha fija inamovible (no se traslada a lunes) y <strong>no es irrenunciable</strong>. Revisa el detalle mensual en <a href="/mes/julio-2027">julio 2027 en Chile</a>.</li>
<li><strong>15 de agosto — Asunción de la Virgen:</strong> es feriado religioso nacional establecido en la ${a(BCN_LEY_2977, 'Ley 2.977')}. Tampoco se traslada a lunes ni tiene carácter de irrenunciable. Revisa el calendario completo de ese mes en <a href="/mes/agosto-2027">agosto 2027 en Chile</a>.</li>
</ul>
<p>Si quieres saber en tiempo real si hoy o el próximo lunes es festivo y cuántos días faltan para el siguiente descanso legal, revisa nuestra página en vivo de <a href="/proximo-feriado">próximo feriado en Chile</a>.</p>`,
    },
    {
      id: 'fines-de-semana-largos',
      title: 'Fines de semana largos 2027',
      level: 2,
      html: `<p>Con las fechas confirmadas, 2027 tiene ${largos.length} fines de semana largos de tres días o más:</p>
<table>
<thead><tr><th>Fin de semana</th><th>Días</th><th>Feriado</th></tr></thead>
<tbody>
${filasLargos}
</tbody>
</table>
${hayPendientes ? '<p>Esta tabla incluye Semana Santa (26 al 28 de marzo) y se actualizará cuando se confirme el Día Nacional de los Pueblos Indígenas.</p>' : ''}`,
    },
    {
      id: 'por-que-cambian-de-dia',
      title: 'Por qué algunos feriados cambian de día',
      level: 2,
      html: `<ul>
<li><strong>San Pedro y San Pablo (29 de junio) y Encuentro de Dos Mundos (12 de octubre)</strong> se trasladan al lunes cuando caen martes, miércoles o jueves (${a(BCN_LEY_19668, 'Ley 19.668')}; ${a(DT_TRASLADO_LUNES, 'DT')}). En 2027 ambos caen martes, por eso se celebran el ${conDia('2027-06-28')} y el ${conDia('2027-10-11')}.</li>
<li><strong>Día de las Iglesias Evangélicas y Protestantes (31 de octubre)</strong> se traslada a un viernes solo cuando cae martes o miércoles (${a(BCN_LEY_20299, 'Ley 20.299')}). En 2027 cae ${diaSemana('2027-10-31')}, así que no se mueve.</li>
<li><strong>17 de septiembre</strong>: es feriado cuando el 18 y el 19 de septiembre caen sábado y domingo (${a(BCN_LEY_20983, 'Ley 20.983')}). En 2027 el 18 cae ${diaSemana('2027-09-18')}.</li>
<li><strong>Día Nacional de los Pueblos Indígenas</strong>: se celebra el día del solsticio de invierno de cada año (${a(BCN_LEY_21357, 'Ley 21.357')}).</li>
</ul>`,
    },
    {
      id: 'como-se-publica',
      title: 'Cómo se define el calendario de feriados cada año',
      level: 2,
      html: `<p>La mayoría de los feriados nacionales están fijados por ley con fecha cierta (1 de enero, 1 de mayo, 21 de mayo, 25 de diciembre), pero tres grupos dependen del año:</p>
<ul>
<li><strong><a href="/guias/semana-santa-2027-chile">Semana Santa 2027 y apertura del comercio</a>:</strong> el Viernes y el Sábado Santo se calculan con la Pascua de cada año (${a(BCN_LEY_2977, 'Ley 2.977')}).</li>
<li><strong>Fiestas Patrias:</strong> el 18 y el 19 de septiembre son fijos, pero el 17 solo es feriado cuando el 18 y el 19 caen sábado y domingo (${a(BCN_LEY_20983, 'Ley 20.983')}).</li>
<li><strong>Pueblos Indígenas:</strong> se celebra el solsticio de invierno, cuya fecha exacta varía unos días entre un año y otro (${a(BCN_LEY_21357, 'Ley 21.357')}).</li>
</ul>
<p>El Gobierno publica cada año el calendario oficial de feriados (${a(GOB_FERIADOS_2026, 'gob.cl')}) y la DT difunde las reglas de irrenunciabilidad y traslado. Esta guía solo incluye las fechas ya confirmadas por ley; las pendientes se agregan cuando se publiquen.</p>`,
    },
    {
      id: 'que-cambia-2027',
      title: 'Qué cambia en 2027 respecto de 2026',
      level: 2,
      html: `<p>El calendario de 2027 no es una copia de 2026. Tres diferencias conviene notar:</p>
<ul>
<li><strong>17 de septiembre.</strong> En 2027 sí es feriado: el 18 cae ${diaSemana('2027-09-18')} y el 19 ${diaSemana('2027-09-19')}, y la ${a(BCN_LEY_20983, 'Ley 20.983')} lo declara feriado en ese caso. En 2026 el 18 cayó viernes y el 19 sábado, así que el 17 no fue feriado.</li>
<li><strong>Traslados al lunes.</strong> San Pedro y San Pablo (29 de junio) y Encuentro de Dos Mundos (12 de octubre) caen ${diaSemana('2027-06-29')} y ${diaSemana('2027-10-12')} en 2027, así que se observan el ${conDia('2027-06-28')} y el ${conDia('2027-10-11')} (${a(BCN_LEY_19668, 'Ley 19.668')}). En 2026 ambas fechas cayeron lunes y no hubo traslado.</li>
<li><strong>Fechas pendientes.</strong> El Día Nacional de los Pueblos Indígenas (solsticio de invierno) aún espera confirmación oficial de SHOA y gob.cl; Semana Santa (26 y 27 de marzo) ya figura según el cómputo litúrgico y la ${a(BCN_LEY_2977, 'Ley 2.977')}, pendiente del calendario oficial 2027 (${a(GOB_FERIADOS_2026, 'gob.cl')}).</li>
</ul>`,
    },
    {
      id: 'feriados-regionales',
      title: 'Feriados regionales 2027',
      level: 2,
      html: `<p>Estos feriados rigen solo en su territorio y no cuentan como feriados nacionales:</p>
<ul>
${FERIADOS_REGIONALES_2027.map(
  (r) => `<li><strong>${conDia(r.fecha)}</strong>: ${r.territorio} (${a(r.url, r.norma)}).</li>`,
).join('\n')}
</ul>`,
    },
    {
      id: 'feriados-y-vacaciones',
      title: '¿Cómo afectan los feriados a tus vacaciones?',
      level: 2,
      html: `<p>Las vacaciones se cuentan en días hábiles: los domingos y feriados no se descuentan, y el sábado siempre se considera inhábil para el feriado legal (${a(DT_VACACIONES_ART_67_70, 'DT, arts. 67 a 70 del Código del Trabajo')}). Por eso, si tus vacaciones incluyen un feriado que cae de lunes a viernes, se alargan en un día corrido. Un feriado que cae sábado o domingo no agrega días, porque esos días ya no se descuentan. La <a href="/calculadoras/calculadora-vacaciones-proporcionales">calculadora de vacaciones proporcionales</a> usa esta misma lista de feriados.</p>`,
    },
    {
      id: 'preguntas-frecuentes',
      title: 'Preguntas frecuentes',
      level: 2,
      html: `<h3>¿Cuáles son los feriados irrenunciables?</h3>
<p>El 1 de enero, el 1 de mayo, el 18 y 19 de septiembre y el 25 de diciembre. Son irrenunciables para los trabajadores del comercio, con excepciones como restaurantes, cines, bencineras y farmacias de turno (${a(DT_IRRENUNCIABLES, 'DT')}).</p>
<h3>¿Hoy es feriado irrenunciable?</h3>
<p>Solo si hoy es una de esas cinco fechas. En 2027 son: ${listaY(irrenunciables.map((f) => conDia(f.fecha)))}.</p>
${
  f17sep
    ? `<h3>¿El 17 de septiembre de 2027 es feriado?</h3>
<p>Sí. El ${conDia(f17sep.fecha)} es feriado nacional porque el 18 y el 19 de septiembre caen sábado y domingo (${a(BCN_LEY_20983, 'Ley 20.983')}). No es uno de los feriados irrenunciables de la Ley 19.973.</p>`
    : ''}
<h3>¿Cuántos feriados nacionales tiene Chile en 2027?</h3>
<p>${publicados.length} incluidos en esta tabla (incluyendo Viernes y Sábado Santo por cómputo litúrgico), más el Día Nacional de los Pueblos Indígenas pendiente de confirmación oficial. ${irrenunciables.length} de ellos son irrenunciables para el comercio.</p>
<h3>¿Cuál es el fin de semana largo más largo de 2027?</h3>
<p>Con las fechas confirmadas, el más largo dura ${Math.max(...largos.map((l) => l.dias))} días. La tabla completa está en <a href="#fines-de-semana-largos">fines de semana largos 2027</a>.</p>
<h3>¿Los feriados regionales se pagan como los nacionales?</h3>
<p>Rigen solo en su territorio: para quien trabaja en esa región son feriado como cualquier otro, y fuera de él no aplican. La lista 2027 está en <a href="#feriados-regionales">feriados regionales</a>.</p>}`,
    },
  ],
  relatedCalculators: ['calculadora-vacaciones-proporcionales', 'calculadora-finiquito'],
  relatedArticles: [],
  sources: [
    { label: 'BCN, Ley 2.977 (feriados legales)', url: BCN_LEY_2977 },
    { label: 'BCN, Ley 19.973 (feriados irrenunciables)', url: BCN_LEY_19973 },
    { label: 'DT, feriados obligatorios e irrenunciables del comercio', url: DT_IRRENUNCIABLES },
    { label: 'BCN, Ley 19.668 (traslado al lunes)', url: BCN_LEY_19668 },
    { label: 'DT, traslado de feriados y Virgen del Carmen', url: DT_TRASLADO_LUNES },
    { label: 'BCN, Ley 20.983 (17 de septiembre)', url: BCN_LEY_20983 },
    { label: 'BCN, Ley 20.299 (Iglesias Evangélicas)', url: BCN_LEY_20299 },
    { label: 'BCN, Ley 21.357 (Pueblos Indígenas)', url: BCN_LEY_21357 },
    { label: 'BCN, Ley 20.663 (Arica y Parinacota)', url: BCN_LEY_20663 },
    { label: 'BCN, Ley 20.768 (Chillán y Chillán Viejo)', url: BCN_LEY_20768 },
    { label: 'DT, descanso semanal y compensatorio por domingo y festivos', url: DT_DESCANSO_SEMANAL },
    { label: 'DT, feriado que coincide con el domingo trabajado', url: DT_FESTIVO_DOMINGO },
    { label: 'gob.cl, Feriados 2026 (feriados regionales)', url: GOB_FERIADOS_2026 },
  ],
};
