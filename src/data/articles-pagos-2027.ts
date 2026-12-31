// ============================================
// Páginas mensuales de pagos 2027 (PGU, pensiones, SUF y sector público).
// Una por mes: las fechas salen de fechas-pago-pensiones-2027.ts y los
// montos de constants.ts. Fecha editorial: 2026-12-25.
// ============================================

import type { Article } from './articles';
import { extLink as ext } from './ext-link';
import { formatCLP } from '@/lib/formatters';
import { PGU_2027_REF } from '@/lib/estado-2027/bonos-2027';
import {
  AFP_SIN_CALENDARIO_2027,
  CALENDARIOS_AFP_2027,
  CALENDARIOS_ASEGURADORAS_2027,
  CALENDARIO_CAPREDENA_2027,
  FECHA_REVISION_CALENDARIOS,
  filasPagoPensiones2027,
} from '@/lib/estado-2027/fechas-pago-pensiones-2027';
import { REAJUSTE } from '@/lib/q1-2027/reajuste-sector-publico';
import {
  ASIGNACION_FAMILIAR_2026,
  SUBSIDIO_ELECTRICO,
  SUBSIDIO_FAMILIAR,
} from '@/lib/values/constants';

const FICHA_5212 =
  'https://www.chileatiende.gob.cl/fichas/5212-fecha-de-pago-de-una-pension-u-otros-beneficios';
const FICHA_PGU =
  'https://www.chileatiende.gob.cl/fichas/102077-pension-garantizada-universal-pgu';
const FICHA_SUF = 'https://www.chileatiende.gob.cl/fichas/33112-subsidio-familiar-suf';
const FICHA_POR_COBRAR =
  'https://www.chileatiende.gob.cl/fichas/114831-pagos-por-cobrar-del-instituto-de-prevision-social-ips';
const SP_PAGO_PGU = 'https://www.spensiones.cl/portal/institucional/594/w3-article-15954.html';
const DECRETO_159 = 'https://www.bcn.cl/leychile/navegar?idNorma=1014615';
const DECRETO_815 = 'https://www.bcn.cl/leychile/navegar?idNorma=1227798';
const SUE_PAGOS = 'https://www.subsidioalempleo.cl/SUE/calendario_pagos.html';

const PGU_BASE = formatCLP(PGU_2027_REF.montoBaseFeb2026CLP);
const PGU_MAYOR = formatCLP(PGU_2027_REF.montoMaximoFeb2026CLP);
const SUF = formatCLP(SUBSIDIO_FAMILIAR.montoPorCausanteCLP);
const SUF_DISCAPACIDAD = formatCLP(SUBSIDIO_FAMILIAR.montoDiscapacidadCLP);

const FILAS_SIN_CALENDARIO = AFP_SIN_CALENDARIO_2027.map(
  ({ nombre, fuente }) =>
    `<tr><td>${ext(fuente, nombre)}</td><td>Aún no publica 2027</td><td>Aún no publica 2027</td></tr>`,
).join('');

export const ARTICULOS_PAGOS_2027: Article[] = [
  {
    slug: 'fecha-pago-pgu-enero-2027-afp-suf-sector-publico',
    title: 'Fecha de pago de la PGU en enero de 2027: día por AFP, SUF y sector público',
    seoTitle: 'Pago PGU enero 2027: fechas por AFP, SUF y sector público',
    description:
      'Qué día pagan la PGU y las pensiones en enero de 2027 en cada AFP y aseguradora, cómo ver tu fecha del IPS con el RUT y cuándo paga cada ministerio.',
    date: '2026-12-25',
    updatedAt: '2026-12-25',
    category: 'beneficios',
    readingTime: 5,
    keywords: [
      'pago pgu enero 2027',
      'fecha de pago pgu enero 2027',
      'fecha de pago pensiones enero 2027',
      'pago ips enero 2027',
      'pago suf enero 2027',
      'fecha de pago sector publico enero 2027',
      'bonos enero 2027',
    ],
    relatedCalculators: [
      'calculadora-pgu',
      'calculadora-subsidio-familiar-suf',
      'calculadora-asignacion-familiar',
    ],
    relatedGuia: 'bonos-y-subsidios-chile-2027',
    disclaimerOrganismo:
      'el Instituto de Previsión Social (IPS), tu AFP o tu compañía de seguros',
    faq: [
      {
        question: '¿Cuándo pagan la PGU en enero de 2027?',
        answer:
          'Depende de quién te pague. Si recibes pensión de una AFP o de una aseguradora, la PGU llega ese mismo día: el 15 en Cuprum, el 18 o 19 en Capital, el 19 en ProVida, el 20 en PlanVital y el 22 en Modelo. Si no recibes otra pensión, el IPS te asigna una fecha que ves con tu RUT en ChileAtiende.',
      },
      {
        question: '¿Sube la PGU en enero de 2027?',
        answer: `No. En enero se paga el mismo monto de 2026: hasta ${PGU_BASE}, o hasta ${PGU_MAYOR} desde los ${PGU_2027_REF.edadUmbralAntesSep2027} años. El reajuste por inflación se aplica desde el 1 de febrero de 2027.`,
      },
      {
        question: '¿Qué día pagan el SUF en enero de 2027?',
        answer: `No hay un día igual para todos. El IPS asigna una fecha a cada persona y la muestra la consulta de ChileAtiende con el RUT. El monto es de ${SUF} por carga, o ${SUF_DISCAPACIDAD} si la carga tiene discapacidad.`,
      },
      {
        question: '¿Cuándo pagan los sueldos del sector público en enero de 2027?',
        answer:
          'El Decreto 159 fija el 18 para Educación, el 19 para Interior, Hacienda, Congreso y Poder Judicial, el 21 para Defensa, el 22 para Justicia, Economía y Vivienda, el 23 para Obras Públicas, Agricultura y Trabajo, y el 24 para Salud. En 2027 el 23 y el 24 caen en fin de semana, así que cada servicio debe confirmar el día.',
      },
      {
        question: '¿Qué hago si pasó la fecha y no me llegó el pago?',
        answer:
          'Si te paga una AFP o una aseguradora, llama primero ahí. Si te paga el IPS, llama al 101 o revisa los pagos por cobrar en ChileAtiende con tu ClaveÚnica.',
      },
    ],
    sources: [
      { label: 'ChileAtiende · Fecha de pago de una pensión u otros beneficios', url: FICHA_5212 },
      { label: 'Superintendencia de Pensiones · Compendio, pago de la PGU', url: SP_PAGO_PGU },
      { label: 'ChileAtiende · Pensión Garantizada Universal (PGU)', url: FICHA_PGU },
      { label: 'ChileAtiende · Subsidio Familiar (SUF)', url: FICHA_SUF },
      { label: 'BCN Ley Chile · Decreto 159, fechas de pago del sector público', url: DECRETO_159 },
      { label: 'BCN Ley Chile · Decreto 815 de 2026, calendario de Hacienda', url: DECRETO_815 },
      { label: 'Capredena · Fechas de pago 2027', url: CALENDARIO_CAPREDENA_2027.fuente },
      { label: 'Subsidio Unificado de Empleo · Calendario de pagos', url: SUE_PAGOS },
    ],
    content: `
<p class="article-lead">En enero de 2027 <strong>la PGU no se paga el mismo día a todas las personas</strong>. Si recibes pensión de una AFP o de una aseguradora, llega junto con ella: <strong>entre el viernes 15 y el viernes 22</strong> en las entidades que ya publicaron su calendario. Si no recibes otra pensión, el IPS te asigna una fecha, que puedes ver con tu RUT. El monto todavía es el de 2026: hasta <strong>${PGU_BASE}</strong>, o hasta <strong>${PGU_MAYOR}</strong> desde los ${PGU_2027_REF.edadUmbralAntesSep2027} años.</p>

<h2 id="afp">Fechas de pago de enero de 2027 por AFP y aseguradora</h2>

<p>Busca quién te paga la pensión. Ese mismo día ${ext(SP_PAGO_PGU, 'llega también la PGU')}, si la tienes. Tomamos cada fecha de la página oficial de la entidad el ${FECHA_REVISION_CALENDARIOS}.</p>

<div class="table-scroll"><table>
<caption>Día de pago de pensiones y PGU en enero y febrero de 2027</caption>
<thead><tr><th scope="col">Quién te paga</th><th scope="col">Enero</th><th scope="col">Febrero</th></tr></thead>
<tbody>${filasPagoPensiones2027(CALENDARIOS_AFP_2027, [1, 2])}${FILAS_SIN_CALENDARIO}${filasPagoPensiones2027([...CALENDARIOS_ASEGURADORAS_2027, CALENDARIO_CAPREDENA_2027], [1, 2])}</tbody>
</table></div>

<ul>
<li><strong>AFP Modelo:</strong> su página todavía dice «Calendario año 2026», pero los días de la semana son los de 2027. Confírmalo con la AFP antes de ir a cobrar.</li>
<li><strong>AFP Habitat y AFP Uno:</strong> todavía muestran el calendario de 2026. Habitat paga por grupos, así que la fecha cambia de una persona a otra.</li>
<li><strong>Santander:</strong> usa dos fechas y la tuya depende de la póliza.</li>
<li><strong>Capredena:</strong> si cobras en ventanilla de BancoEstado, el día puede variar.</li>
<li><strong>Confuturo, EuroAmerica, MetLife y 4Life:</strong> aún no publicaban sus fechas de 2027.</li>
</ul>

<p>¿Quieres ver marzo y los meses que siguen? Está el <a href="/blog/bonos-beneficios-2027-calendario-ips#pensiones-2027">calendario de pensiones de todo 2027</a>.</p>

<h2 id="ips">Si te paga el IPS: cómo ver tu fecha con el RUT</h2>

<p>Aquí entran la PGU de quienes no reciben otra pensión, el SUF y el subsidio de discapacidad para menores de 18 años. El IPS no publica un día general: cada persona tiene el suyo.</p>

<ol class="steps">
<li><strong>Entra con tu RUT</strong> a la ${ext(FICHA_5212, 'consulta de fecha de pago de ChileAtiende')}. Muestra cuándo y cómo será tu próximo pago.</li>
<li><strong>Si quieres el detalle</strong>, pulsa «Más detalle» e ingresa tu ClaveÚnica.</li>
<li><strong>Sin internet</strong>, llama al 101, de lunes a jueves de 8:00 a 20:00 y los viernes hasta las 18:00.</li>
</ol>

<p>Si la consulta todavía muestra el pago de diciembre, repítela a comienzos de enero.</p>

<h2 id="sector-publico">Qué día pagan al sector público en enero de 2027</h2>

<p>El ${ext(DECRETO_159, 'Decreto 159 de Hacienda')} fija un día por ministerio para todos los meses:</p>

<div class="table-scroll"><table>
<caption>Pago de sueldos del sector público, enero de 2027</caption>
<thead><tr><th scope="col">Día</th><th scope="col">Quiénes cobran</th></tr></thead>
<tbody>
<tr><td><strong>Lunes 18</strong></td><td>Educación</td></tr>
<tr><td><strong>Martes 19</strong></td><td>Presidencia, Congreso, Poder Judicial, Contraloría, Ministerio Público, Interior, Hacienda, Secretaría General de Gobierno, Secretaría General de la Presidencia y el antiguo Ministerio de Planificación, hoy Desarrollo Social</td></tr>
<tr><td><strong>Jueves 21</strong></td><td>Defensa</td></tr>
<tr><td><strong>Viernes 22</strong></td><td>Relaciones Exteriores, Economía, Justicia, Bienes Nacionales y Vivienda</td></tr>
<tr><td><strong>Sábado 23</strong></td><td>Obras Públicas, Agricultura, Trabajo, Minería y Transportes</td></tr>
<tr><td><strong>Domingo 24</strong></td><td>Salud</td></tr>
</tbody>
</table></div>

<p>El decreto no dice qué pasa cuando la fecha cae en fin de semana. En el ${ext(DECRETO_815, 'último calendario que fijó Hacienda')}, los pagos que caían en sábado se adelantaron al viernes, y los de domingo pasaron unas veces al viernes y otras al lunes. Si te toca el 23 o el 24, pregunta en tu servicio. Los ministerios creados después, como Energía, Medio Ambiente o Seguridad Pública, no aparecen en el decreto.</p>

<p>Las municipalidades, las universidades y los servicios locales de educación fijan su propia fecha. Por ejemplo, la ${ext('https://personas.ufro.cl/calendario-pagos/', 'Universidad de La Frontera')} y el ${ext('https://slepvallecachapoal.gob.cl/calendario-de-pago', 'SLEP Valle Cachapoal')} pagan el viernes 29.</p>

<h2 id="montos">Cuánto se paga en enero</h2>

<div class="table-scroll"><table>
<caption>Montos de enero de 2027</caption>
<thead><tr><th scope="col">Pago</th><th scope="col">Monto</th></tr></thead>
<tbody>
<tr><td><a href="/calculadoras/calculadora-pgu">PGU</a></td><td>Hasta ${PGU_BASE} de 65 a ${PGU_2027_REF.edadUmbralAntesSep2027 - 1} años; hasta ${PGU_MAYOR} desde los ${PGU_2027_REF.edadUmbralAntesSep2027}</td></tr>
<tr><td><a href="/blog/subsidio-familiar-fecha-de-pago-automatico-bono-gas-2027">SUF</a></td><td>${SUF} por carga; ${SUF_DISCAPACIDAD} si tiene discapacidad</td></tr>
<tr><td><a href="/calculadoras/calculadora-asignacion-familiar">Asignación familiar</a></td><td>${formatCLP(ASIGNACION_FAMILIAR_2026.tramoA.montoPorCargaCLP)}, ${formatCLP(ASIGNACION_FAMILIAR_2026.tramoB.montoPorCargaCLP)} o ${formatCLP(ASIGNACION_FAMILIAR_2026.tramoC.montoPorCargaCLP)} por carga, según tu ingreso</td></tr>
<tr><td>Subsidio eléctrico, 5ª de ${SUBSIDIO_ELECTRICO.cuotas} cuotas</td><td>${SUBSIDIO_ELECTRICO.tramos.map((t) => formatCLP(t.cuotaCLP)).join(', ')} para 1, 2 a 3, o 4 y más integrantes; se descuenta en la boleta de la luz</td></tr>
</tbody>
</table></div>

<h2 id="extras">Otros pagos que pueden llegar en enero</h2>

<ul>
<li><strong>Bono de Apoyo a la Niñez:</strong> $50.000 por hijo de hasta 16 años, o $100.000 si hubo cesantía en el hogar. Ya es ley (21.866) y <a href="https://www.chileatiende.gob.cl/fichas/149907">ChileAtiende</a> informa que se paga a partir del 13 de enero de 2027. Mira <a href="/bonos-2027/bono-apoyo-ninez-2027">quién lo recibe</a>.</li>
<li><strong>Bono de vacaciones del sector público:</strong> ${formatCLP(REAJUSTE.vacaciones[0])} o ${formatCLP(REAJUSTE.vacaciones[1])}, según tu sueldo. Se paga a más tardar en enero, según la <a href="/reajuste-sector-publico-2027">ley de reajuste</a>.</li>
<li><strong>Subsidio Unificado de Empleo (SUE):</strong> quienes lo pidieron en noviembre reciben el primer pago a más tardar el viernes 29, según el ${ext(SUE_PAGOS, 'calendario del SUE')}.</li>
</ul>

<h2 id="no-enero">Qué no se paga en enero</h2>

<ul>
<li><strong>El reajuste de la PGU:</strong> parte en febrero. Aquí están los <a href="/blog/pgu-febrero-2027-reajuste-ipc-requisitos-fecha-pago">montos posibles y las fechas de febrero</a>.</li>
<li><strong>El Bono Marzo:</strong> en 2026 empezó a pagarse el 16 de febrero. Las <a href="/blog/bono-marzo-2027-fecha-de-pago-quienes-reciben-monto">fechas de 2027</a> aún no se publican.</li>
<li><strong>El aguinaldo:</strong> el de Navidad se pagó en diciembre y el próximo es el de Fiestas Patrias.</li>
</ul>

<h2 id="no-llego">Si pasó la fecha y no llegó</h2>

<p>Cuando te paga una AFP o una aseguradora, llama primero ahí: ellas depositan la pensión y la PGU juntas. Cuando te paga el IPS, llama al 101 o revisa tus ${ext(FICHA_POR_COBRAR, 'pagos por cobrar')} con ClaveÚnica. Nadie debe pedirte claves ni dinero para entregarte un pago.</p>
`,
  },
];
