import type { Guia } from './guias';
import { getMesData, mesesDisponibles, tituloMes } from '@/lib/meses';
import {
  BCN_LEY_2977,
  DT_IRRENUNCIABLES,
  diaSemana,
  fechaLarga,
  feriadosPublicables,
} from '@/lib/feriados';
import { formatCLP } from '@/lib/formatters';
import { UTM } from '@/lib/values/constants';

const UPDATED = '2026-11-30';
const PUBLISHED = '2026-11-29';

function section(id: string, title: string, html: string) {
  return { id, title, level: 2 as const, html };
}

function base(
  input: Omit<Guia, 'category' | 'categoryLabel' | 'publishedAt' | 'updatedAt'>,
  updatedAt = UPDATED,
): Guia {
  return {
    ...input,
    category: 'chile2027',
    categoryLabel: '2027 en Chile',
    publishedAt: PUBLISHED,
    updatedAt,
  };
}

const ext = (label: string, url: string) =>
  `<a href="${url}" target="_blank" rel="noopener">${label}</a>`;

const meses2027 = mesesDisponibles.filter((m) => m.year === 2027);

function resumenFeriados2027(month: (typeof meses2027)[number]): string {
  const data = getMesData(month);
  const confirmados = data.feriados.map((f) => `${f.nombre} (${Number(f.fecha.slice(8, 10))})`);
  const pendientes = data.feriadosPendientes.map(
    (f) => `${f.nombre} (${Number(f.fecha.slice(8, 10))}, pendiente)`,
  );
  return [...confirmados, ...pendientes].join('; ') || 'Sin feriados nacionales';
}

const filasCalendario2027 = meses2027
  .map((m) => {
    const nombre = tituloMes(m);
    return `<tr><td><a href="/mes/${m.slug}">${nombre}</a></td><td>${resumenFeriados2027(m)}</td><td>UF/UTM según publicación oficial mensual</td></tr>`;
  })
  .join('');

function cuadriculaMes2027(month: (typeof meses2027)[number]): string {
  const data = getMesData(month);
  const rows = data.calendario
    .map(
      (week) =>
        `<tr>${week
          .map((d) => {
            const mark = d.feriado
              ? `<span class="print-calendar__feriado">${d.feriadoPendiente ? 'P' : 'F'}</span>`
              : '';
            return `<td class="${d.inMonth ? '' : 'print-calendar__out'}${d.feriado ? ' print-calendar__holiday' : ''}">${d.inMonth ? d.day : ''}${mark}</td>`;
          })
          .join('')}</tr>`,
    )
    .join('');
  return `<section class="print-month"><h3>${tituloMes(data)}</h3><table class="print-calendar"><thead><tr><th>L</th><th>M</th><th>X</th><th>J</th><th>V</th><th>S</th><th>D</th></tr></thead><tbody>${rows}</tbody></table></section>`;
}

const cuadriculas2027 = meses2027.map(cuadriculaMes2027).join('');

const feriadosDespuesDePascua = feriadosPublicables()
  .filter(({ fecha }) => fecha > '2027-03-28' && fecha < '2027-07-01')
  .map(({ fecha, nombre, irrenunciable, norma, url }) =>
    `<tr><th scope="row">${diaSemana(fecha)} ${fechaLarga(fecha)}</th><td>${nombre} (${ext(norma, url)})</td><td>${irrenunciable ? 'Sí, salvo excepciones' : 'No'}</td></tr>`,
  )
  .join('');

export const guias2027: Guia[] = [
  base({
    slug: 'calendario-2027-chile',
    title: 'Calendario 2027 Chile con feriados para imprimir',
    intent: 'Ver el calendario 2027 de Chile con feriados y enlazar cada mes.',
    description:
      'Calendario 2027 de Chile con feriados confirmados, fechas pendientes y acceso a cada mes con UF, UTM, sueldo mínimo y vencimientos.',
    keywords: [
      'calendario 2027',
      'calendario 2027 chile',
      'feriados 2027 chile',
      'feriados 2027 chile calendario',
      'feriados chile 2027 irrenunciables',
      'calendario 2027 con feriados chile',
      'calendario 2027 para imprimir',
    ],
    readingTime: 6,
    sections: [
      section(
        'calendario',
        'Calendario 2027 por meses',
        `<p>Este es el índice del calendario 2027. La columna de feriados se genera desde los mismos datos que las páginas mensuales; las fechas pendientes se rotulan explícitamente y no deben tratarse como confirmadas.</p><div class="table-responsive"><table><thead><tr><th>Mes</th><th>Feriados nacionales</th><th>Datos económicos</th></tr></thead><tbody>${filasCalendario2027}</tbody></table></div>`,
      ),
      section(
        'imprimir',
        'Versión para imprimir y advertencias',
        `<p>Para imprimir usa Ctrl+P o la opción de impresión del navegador. La hoja incluye las doce cuadrículas mensuales siguientes; <strong>F</strong> indica feriado confirmado y <strong>P</strong> una fecha legal pendiente de confirmación en el calendario oficial 2027.</p><div class="print-year">${cuadriculas2027}</div><p>El detalle completo de irrenunciables, fines de semana largos y fuentes está en la <a href="/guias/feriados-chile-2027">guía de feriados Chile 2027</a>, y la cuenta regresiva en vivo en <a href="/proximo-feriado">próximo feriado en Chile</a>. Esta página no estima UF ni UTM: ambas se publican oficialmente de forma diaria o mensual.</p>`,
      ),
    ],
    relatedCalculators: ['calculadora-uf-clp', 'calculadora-utm-clp'],
    relatedArticles: [],
    sources: [
      {
        label: 'BCN, Ley 2.977 de feriados',
        url: BCN_LEY_2977,
      },
      {
        label: 'Banco Central, series UF',
        url: 'https://www.bcentral.cl/web/banco-central/areas/estadisticas',
      },
      { label: 'SII, valores UTM', url: 'https://www.sii.cl/valores_y_fechas/utm/utm2026.htm' },
    ],
  }),
  base({
    slug: 'admision-escolar-2027-sae',
    title: 'Admisión escolar 2027: SAE, resultados y matrícula',
    intent:
      'Conocer calendario, resultados, listas de espera y matrícula del Sistema de Admisión Escolar 2027.',
    description:
      'Calendario oficial SAE 2027: postulación, resultados, listas de espera y matrícula. Qué hacer si quedaste en lista o sin colegio.',
    keywords: [
      'admisión escolar 2027',
      'sistema de admisión escolar 2027',
      'resultados postulación colegios 2027',
      'lista de espera colegios 2027',
      'matrícula 2027',
      'alumno prioritario 2027',
    ],
    readingTime: 8,
    sections: [
      section(
        'fechas',
        'Fechas oficiales del proceso 2027',
        `<p>El proceso de admisión al año escolar 2027 se realizó durante 2026. Según la Resolución Exenta N.º 1210 y el portal oficial SAE:</p><div class="table-responsive"><table><thead><tr><th>Etapa</th><th>Fecha 2026</th></tr></thead><tbody><tr><td>Postulación principal</td><td>4 al 27 de agosto, hasta las 14:00</td></tr><tr><td>Resultados principales</td><td>15 al 21 de octubre</td></tr><tr><td>Resultados listas de espera</td><td>28 y 29 de octubre</td></tr><tr><td>Postulación complementaria</td><td>10 al 17 de noviembre</td></tr><tr><td>Resultados complementarios</td><td>1 de diciembre</td></tr><tr><td>Matrícula</td><td>9 al 22 de diciembre; hasta el 29 en Aysén y Magallanes</td></tr></tbody></table></div>`,
      ),
      section(
        'resultados',
        'Resultados, listas de espera y matrícula',
        `<p>Los resultados se revisan con usuario y contraseña en ${ext('sistemadeadmisionescolar.cl', 'https://www.sistemadeadmisionescolar.cl/')}. Si aceptas el resultado puedes activar listas de espera solo para preferencias mejores que la asignada. Si rechazas, pierdes el cupo y debes postular en el periodo complementario.</p><p>En el periodo complementario el resultado es informativo: la matrícula se realiza directamente en el establecimiento asignado. No presentarte en el periodo de matrícula implica perder el cupo.</p><p><strong>¿Buscas vacante ahora o quieres cambiar de colegio?</strong> Revisa nuestra guía paso a paso de <a href="/guias/anotate-en-la-lista-2027-mineduc">Anótate en la Lista 2027 (fechas y cupos Mineduc)</a>.</p>`,
      ),
      section(
        'prioritario',
        'Alumno prioritario y selección',
        `<p>Los establecimientos que reciben aportes del Estado no pueden seleccionar por mérito académico ni discriminar en los procesos regulados por la Ley de Inclusión. Cuando hay más postulantes que vacantes se aplican criterios de prioridad y asignación establecidos en el reglamento; las familias pueden revisar vacantes y proyectos educativos en la vitrina oficial.</p><p>Ayuda Mineduc: 600 600 2626 y ${ext('ayudamineduc.cl', 'https://ayudamineduc.cl/')}.</p>`,
      ),
    ],
    relatedCalculators: [],
    relatedArticles: ['fuas-2027-postulacion-gratuidad-becas-octubre-2026'],
    sources: [
      {
        label: 'Resolución Exenta 1210, calendario admisión 2027',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1222522',
      },
      { label: 'Sistema de Admisión Escolar', url: 'https://www.sistemadeadmisionescolar.cl/' },
      {
        label: 'ChileAtiende, SAE',
        url: 'https://www.chileatiende.gob.cl/fichas/51141-sistema-de-admision-escolar-sae',
      },
    ],
  }, '2026-12-30'),
  base({
    slug: 'servicio-militar-2027',
    title: 'Servicio militar 2027: llamados y cómo revisar',
    intent:
      'Saber cómo revisar si fui llamado al servicio militar 2027 y qué significan listado, alistamiento y excusa.',
    description:
      'Cómo revisar el llamado al servicio militar 2027 en canales oficiales, qué es el listado, alistamiento, excusas y servicio voluntario.',
    keywords: [
      'servicio militar 2027',
      'cómo saber si fui llamado servicio militar 2027',
      'listado servicio militar 2027',
      'llamados servicio militar 2027',
    ],
    readingTime: 5,
    sections: [
      section(
        'revision',
        'Cómo saber si fui llamado',
        `<p>La única forma confiable es revisar tu situación con RUN en los canales oficiales de la Dirección General de Movilización Nacional y el portal del servicio militar. No uses listados circulados por redes sociales: un PDF o imagen compartido puede pertenecer a otra comuna, año o etapa.</p><p>Si no apareces en un resultado, verifica primero que el proceso corresponda efectivamente al llamado 2027 y conserva el comprobante o captura con fecha. En caso de error de identidad o domicilio, acude al cantón de reclutamiento que indique el portal.</p>`,
      ),
      section(
        'etapas',
        'Listado, alistamiento, excusas y voluntarios',
        `<p>El proceso distingue inscripción, citación o llamado, alistamiento y selección. Estar citado no significa automáticamente quedar seleccionado. Las excusas y causales de postergación deben presentarse dentro del plazo y con los antecedentes que exija la autoridad militar.</p><p>Quienes postulan como voluntarios tienen un trámite distinto y, según la DGMN, pueden elegir la institución a la que desean postular cuando el proceso lo permite. Las personas entre 17 y 24 años pueden consultar la inscripción voluntaria con cédula vigente.</p>`,
      ),
    ],
    relatedCalculators: [],
    relatedArticles: [],
    sources: [
      { label: 'Dirección General de Movilización Nacional', url: 'https://www.dgmn.cl/' },
      {
        label: 'DGMN, trámites y requisitos de acceso a servicios',
        url: 'https://www.dgmn.cl/transparencia/tramites.htm',
      },
    ],
  }),
  base({
    slug: 'lollapalooza-chile-2027',
    title: 'Lollapalooza Chile 2027: fechas, entradas y line up',
    intent:
      'Confirmar cuándo es Lollapalooza Chile 2027, dónde será y si ya existe line up oficial.',
    description:
      'Lollapalooza Chile 2027 será el 12, 13 y 14 de marzo en Parque O’Higgins. Estado oficial del line up, entradas y cómo calcular el viaje.',
    keywords: [
      'lollapalooza chile 2027',
      'lollapalooza 2027',
      'lollapalooza chile 2027 line up',
      'entradas lollapalooza 2027',
    ],
    readingTime: 5,
    sections: [
      section(
        'confirmado',
        'Qué está confirmado oficialmente',
        `<p>El organizador confirmó la decimoquinta edición para el <strong>12, 13 y 14 de marzo de 2027</strong> en el Parque O’Higgins de Santiago. La venta comenzó con tickets Early Bird el 31 de marzo de 2026 por Ticketmaster, según el anuncio oficial.</p><p>Al 29 de noviembre de 2026 el sitio oficial no publica el line up por día. Por lo tanto, cualquier lista de artistas que circule sin confirmación de Lollapalooza Chile o Ticketmaster debe tratarse como rumor.</p>`,
      ),
      section(
        'entradas',
        'Entradas, precios y canales seguros',
        `<p>Compra solo por los canales enlazados desde ${ext('lollapaloozacl.com', 'https://lollapaloozacl.com/')}. Los precios cambian por etapa y stock; esta página no copia valores cuando el tramo vigente no está confirmado en la tabla oficial.</p><p>Si viajas desde regiones, estima bencina, peajes y TAG con la <a href="/calculadoras/calculadora-costo-viaje">calculadora de costo de viaje</a> antes de comprar alojamiento o traslado.</p>`,
      ),
    ],
    relatedCalculators: ['calculadora-costo-viaje'],
    relatedArticles: ['cuanto-dinero-llevar-viaje-verano-2027'],
    sources: [
      {
        label: 'Lollapalooza Chile, anuncio 2027',
        url: 'https://lollapaloozacl.com/anuncio-lolla-2027/',
      },
      {
        label: 'Lollapalooza Chile, preguntas frecuentes',
        url: 'https://lollapaloozacl.com/preguntas-frecuentes/',
      },
    ],
  }),
  base({
    slug: 'festival-vina-2027',
    title: 'Festival de Viña 2027: fechas y parrilla oficial',
    intent: 'Revisar fechas, animadores y parrilla día por día del Festival de Viña 2027.',
    description:
      'Festival de Viña 2027: 22 al 27 de febrero, parrilla oficial por día, artistas confirmados, competencias y datos para organizar el viaje.',
    keywords: [
      'festival de viña 2027',
      'viña 2027',
      'parrilla festival de viña 2027',
      'festival viña 2027 artistas',
    ],
    readingTime: 6,
    sections: [
      section(
        'fechas',
        'Fechas y organización',
        `<p>La 66.ª edición se realizará del <strong>lunes 22 al sábado 27 de febrero de 2027</strong> en la Quinta Vergara. La Gala de Viña está anunciada para el viernes 19 de febrero. La animación confirmada corresponde a Karen Doggenweiler y Rafael Araneda.</p>`,
      ),
      section(
        'parrilla',
        'Parrilla oficial día por día',
        `<div class="table-responsive"><table><thead><tr><th>Día</th><th>Artistas confirmados</th></tr></thead><tbody><tr><td>Lunes 22</td><td>Laura Pausini, Silvestre Dangond</td></tr><tr><td>Martes 23</td><td>Reik, Farruko</td></tr><tr><td>Miércoles 24</td><td>Pendiente de anuncio oficial</td></tr><tr><td>Jueves 25</td><td>La Ley, Gondwana &amp; Quique Neira</td></tr><tr><td>Viernes 26</td><td>Pablo Alborán, Jihyo</td></tr><tr><td>Sábado 27</td><td>Arcángel, Damas Gratis</td></tr></tbody></table></div><p>Los humoristas y el miércoles 24 siguen pendientes. No agregues nombres de rumores: solo la parrilla publicada por la organización es válida.</p><p>Para presupuestar el traslado en auto a Viña usa la <a href="/calculadoras/calculadora-costo-viaje">calculadora de costo de viaje</a>.</p>`,
      ),
    ],
    relatedCalculators: ['calculadora-costo-viaje'],
    relatedArticles: ['cuanto-cuesta-viajar-en-auto-verano-bencina-peajes-tag'],
    sources: [
      {
        label: 'Festival de Viña, parrilla oficial',
        url: 'https://festivalvinadelmar.com/es/parrilla',
      },
      {
        label: 'Municipalidad de Viña del Mar, fechas 2027',
        url: 'https://www.munivina.cl/noticias/festival-de-vina-2027-da-a-conocer-las-fechas-de-su-proxima-edicion-y-de-la-gala/',
      },
    ],
  }),
  base({
    slug: 'conciertos-chile-2027',
    title: 'Conciertos en Chile 2027: agenda confirmada',
    intent: 'Encontrar una agenda de conciertos y festivales confirmados en Chile durante 2027.',
    description:
      'Agenda de conciertos en Chile 2027 con eventos confirmados por organizadores. Qué es oficial, qué es rumor y cómo presupuestar el viaje.',
    keywords: ['conciertos en chile 2027', 'conciertos chile 2027', 'agenda conciertos 2027 chile'],
    readingTime: 4,
    sections: [
      section(
        'agenda',
        'Eventos 2027 confirmados',
        `<div class="table-responsive"><table><thead><tr><th>Evento</th><th>Fecha</th><th>Lugar</th><th>Estado</th></tr></thead><tbody><tr><td><a href="/guias/festival-vina-2027">Festival de Viña 2027</a></td><td>22 al 27 de febrero</td><td>Quinta Vergara, Viña del Mar</td><td>Fechas y parrilla parcial oficiales</td></tr><tr><td><a href="/guias/lollapalooza-chile-2027">Lollapalooza Chile 2027</a></td><td>12 al 14 de marzo</td><td>Parque O’Higgins, Santiago</td><td>Fechas oficiales; line up pendiente</td></tr></tbody></table></div><p>Esta agenda solo incorpora eventos con fuente primaria. Un anuncio de prensa, afiche sin sitio oficial o publicación de fanpage no basta para confirmar fecha, recinto ni artistas.</p>`,
      ),
      section(
        'presupuesto',
        'Cómo presupuestar un concierto',
        `<p>Además de la entrada considera transporte, peajes, estacionamiento, alojamiento y alimentación. Si vas en auto, usa la <a href="/calculadoras/calculadora-costo-viaje">calculadora de costo de viaje</a>; si el evento es en verano, revisa también la guía de dinero para vacaciones.</p>`,
      ),
    ],
    relatedCalculators: ['calculadora-costo-viaje'],
    relatedArticles: ['cuanto-cuesta-viajar-en-auto-verano-bencina-peajes-tag'],
    sources: [
      {
        label: 'Festival de Viña, parrilla oficial',
        url: 'https://festivalvinadelmar.com/es/parrilla',
      },
      { label: 'Lollapalooza Chile', url: 'https://lollapaloozacl.com/' },
    ],
  }),
  base({
    slug: 'paes-2027',
    title: 'PAES 2027: temarios, invierno e inscripción',
    intent:
      'Revisar temarios, fechas de inscripción, rendición y resultados de la PAES del proceso de admisión 2027.',
    description:
      'PAES proceso 2027: temarios oficiales, inscripción invierno, fechas de rendición y resultados DEMRE, con enlaces a ponderación.',
    keywords: ['paes 2027', 'temario paes 2027', 'paes invierno 2027', 'inscripción paes 2027'],
    readingTime: 6,
    sections: [
      section(
        'invierno',
        'PAES de invierno, admisión 2027',
        `<p>Los temarios fueron publicados el 23 de enero de 2026. La inscripción fue del 4 al 17 de marzo de 2026 o hasta agotar 50 mil cupos. La rendición fue el 15, 16 y 17 de junio de 2026 y los resultados se publicaron el 17 de julio, según el calendario DEMRE.</p><p>La PAES de invierno está destinada a egresados de enseñanza media de 2025 o años anteriores que cumplan los requisitos DEMRE. No reemplaza la rendición regular de fin de año para quienes están cursando 4.º medio.</p>`,
      ),
      section(
        'regular',
        'PAES regular y puntajes ponderados',
        `<p>El calendario completo del proceso 2027 está en DEMRE. Las fechas de inscripción y rendición regular deben verificarse allí porque pueden tener extensiones y horarios por zona. No confundas año de rendición con proceso de admisión: la PAES de invierno 2026 pertenece a la admisión 2027.</p><p>Cada universidad define ponderaciones de NEM, ranking y pruebas. Cuando tengas los porcentajes de tu carrera, calcula el puntaje ponderado con la herramienta correspondiente del sitio antes de ordenar preferencias.</p>`,
      ),
    ],
    relatedCalculators: ['calculadora-puntaje-ponderado-paes'],
    relatedArticles: ['fuas-2027-postulacion-gratuidad-becas-octubre-2026'],
    sources: [
      {
        label: 'DEMRE, calendario proceso 2027',
        url: 'https://demre.cl/calendario/calendario-proceso-2027',
      },
      {
        label: 'DEMRE, temarios PAES invierno admisión 2027',
        url: 'https://demre.cl/la-prueba/pruebas-y-temarios/presentacion-pruebas-temarios-paes-invierno',
      },
    ],
  }),
  base({
    slug: 'semana-santa-2027-chile',
    title: 'Semana Santa 2027 en Chile: fechas, feriados y comercio',
    intent: 'Saber qué días son feriados en Semana Santa y si abren los supermercados.',
    description:
      'En Chile, el Viernes Santo 26 de marzo y el Sábado Santo 27 de marzo de 2027 son feriados. El Domingo de Resurrección cae el 28 de marzo. Viernes y sábado no son irrenunciables para el comercio. Los supermercados pueden abrir y todavía no publican sus horarios. La Iglesia pide no comer carne el viernes; el sábado no hay esa obligación.',
    keywords: [
      'semana santa 2027',
      'semana santa 2027 chile',
      'viernes santo 2027',
      'feriados semana santa 2027',
    ],
    readingTime: 4,
    sections: [
      section(
        'fechas',
        '¿Abren los supermercados en Semana Santa?',
        `<p>Si vas a comprar el viernes 26 o el sábado 27, revisa el horario de tu sucursal antes de salir. La ${ext('Dirección del Trabajo', DT_IRRENUNCIABLES)} no incluye estos días entre los feriados irrenunciables del comercio. Cada local puede tener un horario distinto.</p>
<p>El jueves 25 de marzo es Jueves Santo y no es feriado nacional. La ${ext('Ley 2.977', BCN_LEY_2977)} declara feriados el viernes y el sábado de Semana Santa. El ${ext('calendario de la Iglesia en Chile', 'https://www.iglesia.cl/tiempos_liturgicos.php')} sitúa el Domingo de Ramos el 21 de marzo y la Pascua el domingo 28.</p>
<p><strong>¿Se puede comer carne el sábado?</strong> Para quienes siguen la práctica católica, el ${ext('canon 1251', 'https://www.vatican.va/archive/cod-iuris-canonici/esp/documents/cic_libro4_cann1249-1253_sp.html')} indica ayuno y abstinencia el Viernes Santo. No extiende esa obligación al sábado ni exige comer pescado. Una opción sin carne es preparar lentejas con arroz.</p>
<p>Fuentes consultadas el 23 de diciembre de 2026.</p>`,
      ),
      section(
        'dias-libres-segun-jornada',
        '¿Cuántos días libres tengo según mi jornada?',
        `<p>Si tu jornada contempla descanso en domingos y festivos, tendrás tres días seguidos libres, del viernes 26 al domingo 28 de marzo.</p>
<table class="tabla-breve"><thead><tr><th scope="col">Jornada habitual</th><th scope="col">Qué cambia esa semana</th></tr></thead><tbody>
<tr><th scope="row">Lunes a viernes</th><td>El viernes es feriado. El sábado y el domingo ya eran días de descanso.</td></tr>
<tr><th scope="row">Lunes a sábado</th><td>Si descansas los festivos, terminas de trabajar el jueves 25 y vuelves el lunes 29.</td></tr>
<tr><th scope="row">Turnos en domingos y festivos</th><td>Confirma tu turno y revisa la <a href="/calculadoras/calculadora-trabajo-en-feriado">calculadora de trabajo en feriado</a> si te toca trabajar.</td></tr>
</tbody></table>
<p>Si ya tienes libre del viernes al domingo y pides el jueves 25 de vacaciones, puedes juntar cuatro días de descanso. Para comparar otras fechas, usa la <a href="/calculadoras/calculadora-dias-habiles">calculadora de días hábiles</a>.</p>`,
      ),
      section(
        'planificar',
        '¿Qué feriados vienen después de Semana Santa?',
        `<table class="tabla-breve"><caption>Feriados nacionales con fecha verificada de abril a junio de 2027</caption>
<thead><tr><th scope="col">Fecha</th><th scope="col">Feriado</th><th scope="col">¿Es de cierre obligatorio?</th></tr></thead>
<tbody>${feriadosDespuesDePascua}</tbody></table>
<p>El Día Nacional de los Pueblos Indígenas depende del solsticio de invierno. Su fecha queda pendiente en el <a href="/guias/feriados-chile-2027">calendario de feriados 2027</a>. Para revisar el fin de semana de Pascua, consulta <a href="/mes/marzo-2027">marzo de 2027</a>.</p>`,
      ),
      section(
        'cluster-semana-santa-2027',
        'Guía completa de Semana Santa 2027 en Chile',
        `<p>Usa este índice para ir directo a cada tema del fin de semana largo del <strong>26 al 28 de marzo de 2027</strong>:</p>
<div class="table-responsive"><table><thead><tr><th scope="col">Tema</th><th scope="col">Qué responde</th></tr></thead><tbody>
<tr><th scope="row"><a href="/guias/comercio-supermercados-semana-santa-2027">Supermercados y comercio</a></th><td>Qué abre y qué cierra, horarios por cadena, bancos y tus derechos laborales (Ley 19.973).</td></tr>
<tr><th scope="row"><a href="/guias/que-no-se-puede-hacer-semana-santa-chile">Qué está prohibido y alcohol</a></th><td>Ley civil vs tradición católica (Ley 19.925 art. 21, cánones 1251 y 1252, Sábado Santo).</td></tr>
<tr><th scope="row"><a href="/guias/que-comer-semana-santa-chile-menu-economico">Qué comer y menú económico</a></th><td>10 platos chilenos sin carne con costo estimado y receta de empanadas de mariscos (6/12/24).</td></tr>
<tr><th scope="row"><a href="/blog/peajes-rebajados-plan-contingencia-semana-santa-2027">Peajes y plan contingencia MOP</a></th><td>Tarifas vigentes por ruta y estado del anuncio «Peaje a Luca» para Semana Santa 2027.</td></tr>
<tr><th scope="row"><a href="/blog/pascua-de-resurreccion-huevitos-2027-chile">Pascua y huevitos 2027</a></th><td>Domingo 28 de marzo: cuándo se esconden los huevitos, origen e ideas de ahorro.</td></tr>
<tr><th scope="row"><a href="/cuantos-dias-faltan/semana-santa">Cuenta regresiva en vivo</a></th><td>Cuántos días faltan exactamente para el Viernes Santo 2027.</td></tr>
</tbody></table></div>`,
      ),
      section(
        'cuantos-dias',
        '¿Cuántos días faltan para Semana Santa 2027?',
        `<p>Revisa la <a href="/cuantos-dias-faltan/semana-santa">cuenta regresiva en vivo para Semana Santa 2027</a> o usa el <a href="/calculadoras/calculadora-fechas">contador de días entre fechas</a>: elige «Días entre dos fechas», ingresa la fecha de hoy y el <strong>2027-03-26</strong> (Viernes Santo). Si tu objetivo es el domingo de Pascua, usa el 2027-03-28.</p><p>Con la regla legal, el descanso va del viernes 26 al domingo 28 de marzo de 2027: un fin de semana de tres días para quienes no trabajan esos feriados. Revisa además <a href="/calculadoras/calculadora-costo-viaje">cuánto cuesta viajar en auto</a> si planeas salir de tu ciudad.</p>`,
      ),
    ],
    relatedCalculators: ['calculadora-fechas', 'calculadora-dias-habiles', 'calculadora-trabajo-en-feriado', 'calculadora-costo-viaje'],
    relatedArticles: [
      'peajes-rebajados-plan-contingencia-semana-santa-2027',
      'pascua-de-resurreccion-huevitos-2027-chile',
    ],
    sources: [
      {
        label: 'BCN, Ley 2.977 de feriados',
        url: BCN_LEY_2977,
      },
      {
        label: 'Dirección del Trabajo, feriados irrenunciables del comercio',
        url: DT_IRRENUNCIABLES,
      },
    ],
  }, '2026-12-30'),
  base({
    slug: 'proximas-elecciones-chile-2027',
    title: 'Próximas elecciones en Chile: ¿hay elecciones 2027?',
    intent:
      'Aclarar si en Chile hay elecciones municipales u otras elecciones generales durante 2027.',
    description:
      'No hay elecciones municipales ni generales programadas en Chile para 2027 según el ciclo electoral. Revisa qué viene y cómo verificarlo.',
    keywords: [
      'próximas elecciones en chile 2027',
      'elecciones municipales 2027',
      'elecciones chile 2027',
    ],
    readingTime: 4,
    sections: [
      section(
        'respuesta',
        'Respuesta corta: no hay municipales en 2027',
        `<p>Las elecciones municipales y regionales se realizaron en octubre de 2024 y su ciclo ordinario es de cuatro años, por lo que la siguiente elección municipal regular corresponde a 2028. Las elecciones presidenciales y parlamentarias ocurrieron en 2025. Por eso, <strong>no hay una elección municipal ni parlamentaria general programada para 2027</strong>.</p><p>Esta aclaración importa porque muchas búsquedas mezclan el ciclo chileno con elecciones de otros países o con primarias/partidos. Si en 2027 existiera una elección excepcional, plebiscito o primaria convocada por ley, la fuente correcta sería Servel y el calendario publicado oficialmente.</p>`,
      ),
      section(
        'calendario',
        '¿Cuándo se eligen alcaldes y presidente?',
        `<p>Por ley, las próximas municipales corresponden al <strong>29 de octubre de 2028</strong> y la presidencial al <strong>18 de noviembre de 2029</strong>. Son fechas calculadas con las reglas vigentes, pendientes del calendario oficial de Servel. La ${ext('Cancillería', 'https://www.consulado.gob.cl/comunidades/ciudadania/voto-en-el-exterior/cuando-son-las-proximas-elecciones')} hace la misma advertencia para el voto en el exterior.</p>
<table class="tabla-breve"><caption>Calendario ordinario por ley, sujeto a confirmación de Servel</caption>
<thead><tr><th scope="col">Fecha</th><th scope="col">Qué se vota</th></tr></thead><tbody>
<tr><th scope="row">2027</th><td>Sin elección general ordinaria.</td></tr>
<tr><th scope="row">11 jun. 2028</th><td>Posibles primarias para alcaldes y gobernadores regionales.</td></tr>
<tr><th scope="row">29 oct. 2028</th><td>Alcaldes, concejales, gobernadores y consejeros regionales.</td></tr>
<tr><th scope="row">26 nov. 2028</th><td>Segunda vuelta solo en las regiones donde haga falta elegir gobernador.</td></tr>
<tr><th scope="row">1 jul. 2029</th><td>Posibles primarias presidenciales y parlamentarias.</td></tr>
<tr><th scope="row">18 nov. 2029</th><td>Presidente, toda la Cámara de Diputadas y Diputados y los senadores de las regiones que renuevan sus escaños.</td></tr>
<tr><th scope="row">16 dic. 2029</th><td>Segunda vuelta presidencial si corresponde.</td></tr>
<tr><th scope="row">2030</th><td>Sin elección general ordinaria. El cambio de mando corresponde a la elección del año anterior.</td></tr>
</tbody></table>
<p>La ${ext('Ley 18.695', 'https://www.bcn.cl/leychile/navegar?idNorma=251693')} fija las municipales cada cuatro años, el último domingo de octubre. Las regionales coinciden con ellas. Si compiten más de dos candidatos a gobernador y ninguno llega al 40% de los votos válidos, los dos primeros pasan a segunda vuelta el cuarto domingo siguiente (${ext('Ley 19.175, art. 98 bis', 'https://www.bcn.cl/leychile/navegar?idNorma=243771')}). Para alcalde basta la primera mayoría.</p>
<p>La ${ext('Constitución, arts. 25, 26, 47 y 49', 'https://www.bcn.cl/leychile/navegar?idNorma=242302')} fija la presidencial y las parlamentarias el tercer domingo de noviembre anterior al cambio de mando. Si hay más de dos candidaturas presidenciales y ninguna supera la mitad de los votos válidos, las dos primeras pasan al cuarto domingo siguiente. Los votos blancos y nulos quedan fuera del cálculo.</p>
<p>Para las primarias, cuenta veinte domingos hacia atrás desde la elección general. La ${ext('Ley 20.640, art. 3', 'https://www.bcn.cl/leychile/navegar?idNorma=1107657')} fija esa fecha. Que haya una primaria en tu comuna depende de las candidaturas que inscriban los partidos o pactos.</p>`,
      ),
      section(
        'voto',
        '¿Es obligatorio votar y cuánto es la multa?',
        `<p>En Chile el voto es obligatorio en las elecciones generales y segundas vueltas. En primarias es voluntario (${ext('Constitución, art. 15', 'https://www.bcn.cl/leychile/navegar?idNorma=242302')}). La ${ext('Ley 18.700, art. 139 bis', 'https://www.bcn.cl/leychile/navegar?idNorma=1108229')} establece una multa de <strong>0,5 a 1,5 UTM</strong> para el ciudadano que no vote. Con la UTM actual son entre ${formatCLP(UTM.valor * 0.5)} y ${formatCLP(UTM.valor * 1.5)}. El monto lo decide el juzgado de policía local.</p>
<p>No pagas la multa si ese día:</p>
<ul><li>estabas enfermo;</li><li>estabas fuera de Chile o a más de 200 kilómetros de tu local de votación;</li><li>cumpliste funciones electorales, por ejemplo como vocal de mesa;</li><li>tienes discapacidad certificada o pensión de invalidez;</li><li>tuviste otro impedimento grave que puedas probar ante el juzgado.</li></ul>
<p>Guarda el respaldo, como el certificado médico o el pasaje. A los extranjeros con derecho a voto ${ext('no se les multa', 'https://www.bcn.cl/portal/leyfacil/recurso/como-votar')}, y quienes están inscritos para votar fuera de Chile ${ext('no están obligados a hacerlo', 'https://www.consulado.gob.cl/comunidades/ciudadania/voto-en-el-exterior/cuando-son-las-proximas-elecciones')}.</p>
<p>Reglas consultadas el 23 de diciembre de 2026. Antes de organizar un viaje revisa las fechas y los plazos en ${ext('Servel', 'https://www.servel.cl/')}.</p>`,
      ),
      section(
        'verificar',
        'Cómo verificar tu situación electoral',
        `<p>Para revisar domicilio electoral, mesa, local de votación o designación como vocal usa ${ext('consulta.servel.cl', 'https://consulta.servel.cl/')}. Para cambios de domicilio y plazos sigue exclusivamente el calendario de Servel, no publicaciones de partidos o redes sociales.</p>`,
      ),
    ],
    relatedCalculators: [],
    relatedArticles: [],
    sources: [
      {
        label: 'Servel, elecciones regionales y municipales 2024',
        url: 'https://www.servel.cl/biblioteca-de-documentos/procesos-electorales/elecciones-2024/documentos-elecciones-2024/elecciones-regionales-y-municipales-2024/',
      },
      { label: 'Servicio Electoral de Chile', url: 'https://www.servel.cl/' },
    ],
  }, '2026-12-23'),
  base({
    slug: 'eclipse-solar-2-agosto-2027-chile',
    title: 'Eclipse solar 2027: ¿se verá en Chile?',
    intent: 'Aclarar si el eclipse solar total del 2 de agosto de 2027 será visible desde Chile.',
    description:
      'El eclipse solar total del 2 de agosto de 2027 no será visible desde Chile. Revisa la trayectoria NASA y qué países sí lo verán.',
    keywords: [
      'eclipse solar 2 de agosto de 2027 chile',
      'eclipse solar 2027 chile',
      'eclipse agosto 2027',
    ],
    readingTime: 4,
    sections: [
      section(
        'visibilidad',
        'No será visible como eclipse total desde Chile',
        `<p>La trayectoria de totalidad del eclipse del 2 de agosto de 2027 cruza principalmente el sur de Europa, el norte de África y parte de Medio Oriente. <strong>No pasará por Chile ni por Sudamérica</strong>. Por lo tanto, no habrá oscurecimiento total observable desde territorio chileno.</p><p>Según la geometría publicada por NASA, Chile queda fuera del corredor de totalidad. Tampoco corresponde planificar turismo astronómico dentro del país para este evento.</p>`,
      ),
      section(
        'seguridad',
        'Si viajas a verlo: seguridad y costo',
        `<p>Nunca mires el sol sin protección certificada. Los lentes deben cumplir la norma ISO 12312-2 y no estar rayados ni dañados; durante la totalidad solo se puede mirar sin filtro en el intervalo exacto de totalidad. Si consideras viajar a Europa o norte de África, presupuesta transporte y alojamiento con anticipación y usa la <a href="/calculadoras/calculadora-costo-viaje">calculadora de costo de viaje</a> para la parte terrestre.</p>`,
      ),
    ],
    relatedCalculators: ['calculadora-costo-viaje'],
    relatedArticles: [],
    sources: [
      {
        label: 'NASA GSFC, trayectoria del eclipse total del 2 de agosto de 2027',
        url: 'https://eclipse.gsfc.nasa.gov/SEpath/SEpath2001/SE2027Aug02Tpath.html',
      },
    ],
  }),
  base({
    slug: 'copa-america-2027',
    title: 'Copa América 2027: ¿existe el torneo?',
    intent: 'Aclarar si hay Copa América masculina de selecciones en 2027.',
    description:
      'No hay Copa América masculina en 2027: CONMEBOL confirmó la edición 2028 en Estados Unidos, del 9 de junio al 9 de julio.',
    keywords: ['copa américa 2027', 'copa america 2027 chile', 'copa américa próxima edición'],
    readingTime: 3,
    sections: [
      section(
        'respuesta',
        'La próxima edición confirmada es 2028',
        `<p>No hay una Copa América masculina de selecciones programada por CONMEBOL para 2027. En noviembre de 2026 CONMEBOL y Concacaf anunciaron que la edición de 2028 se jugará en Estados Unidos del <strong>9 de junio al 9 de julio de 2028</strong>, con 10 selecciones CONMEBOL y 6 de Concacaf.</p><p>Las seis selecciones invitadas clasificarán por mérito deportivo mediante la Copa Oro Concacaf 2027. Esa Copa Oro sí ocurre en 2027, pero no debe confundirse con la Copa América.</p>`,
      ),
    ],
    relatedCalculators: [],
    relatedArticles: [],
    sources: [
      {
        label: 'CONMEBOL, Copa América 2028 en Estados Unidos',
        url: 'https://www.conmebol.com/noticias/conmebol-y-concacaf-extienden-alianza-estrategica-para-organizar-conjuntamente-la-conmebol-copa-america-2028-en-estados-unidos/',
      },
    ],
  }),
  base({
    slug: 'ano-nuevo-chino-2027',
    title: 'Año nuevo chino 2027: fecha y animal del zodiaco',
    intent: 'Saber cuándo es el año nuevo chino 2027 y qué animal del zodiaco comienza.',
    description:
      'El año nuevo chino 2027 comienza el sábado 6 de febrero y da inicio al año de la Cabra. Revisa cómo se calcula y si es feriado en Chile.',
    keywords: [
      'año nuevo chino 2027',
      'cuándo es el año nuevo chino 2027',
      'horóscopo chino 2027 cabra',
    ],
    readingTime: 3,
    sections: [
      section(
        'fecha',
        'Sábado 6 de febrero de 2027',
        `<p>El año nuevo lunar chino de 2027 comienza el <strong>sábado 6 de febrero</strong>. En el ciclo zodiacal corresponde al inicio del año de la Cabra. La fecha cambia cada año porque sigue el calendario lunisolar, no el calendario gregoriano.</p><p>En Chile no es un feriado legal. Celebraciones culturales, operaciones comerciales o cierres dependen de cada organización y deben verificarse directamente con el organizador o empleador.</p>`,
      ),
    ],
    relatedCalculators: [],
    relatedArticles: [],
    sources: [
      {
        label: 'Observatorio de Hong Kong, calendario lunisolar',
        url: 'https://www.hko.gov.hk/en/gts/time/calendarinfo.htm',
      },
    ],
  }),
  base({
    slug: 'fondart-fondecyt-2027',
    title: 'Fondart y Fondecyt 2027: convocatorias y fechas',
    intent:
      'Revisar si están abiertas o anunciadas las convocatorias Fondart y Fondecyt 2027 y dónde seguirlas.',
    description:
      'Estado de convocatorias Fondart y Fondecyt 2027: qué verificar en Culturas y ANID, fechas pendientes y cómo preparar postulación.',
    keywords: [
      'fondart 2027',
      'fondecyt 2027',
      'convocatoria fondart 2027',
      'concurso fondecyt 2027',
    ],
    readingTime: 4,
    sections: [
      section(
        'estado',
        'Estado al 29 de noviembre de 2026',
        `<p>Las convocatorias Fondart dependen del Ministerio de las Culturas y las Fondecyt de ANID. Cada concurso exige bases oficiales publicadas para el año correspondiente; no se puede extrapolar automáticamente una fecha de años anteriores.</p><p>Esta guía no declara abierta ninguna convocatoria 2027 mientras no exista una base o anuncio oficial vigente. La fecha de apertura, cierre y resultados debe copiarse solo desde los portales institucionales.</p>`,
      ),
      section(
        'preparar',
        'Cómo prepararte sin inventar fechas',
        `<p>Revisa periódicamente ${ext('fondosdecultura.cl', 'https://www.fondosdecultura.cl/')} y ${ext('anid.cl', 'https://anid.cl/')}. Prepara con anticipación documentos habituales —identificación, declaraciones, presupuesto, currículum o cartas de respaldo según la línea— pero no los uses como lista definitiva hasta leer las bases 2027.</p>`,
      ),
    ],
    relatedCalculators: [],
    relatedArticles: [],
    sources: [
      {
        label: 'Ministerio de las Culturas, Fondos de Cultura',
        url: 'https://www.fondosdecultura.cl/',
      },
      { label: 'ANID, concursos', url: 'https://anid.cl/concursos/' },
    ],
  }),
];
