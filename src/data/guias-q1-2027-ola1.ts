// ============================================
// Q1 2027 — Ola 1: 4 guías pilar
// 1. resultados-paes-2027-postulacion-matriculas (educación)
// 2. aranceles-carreras-universitarias-chile-2027 (educación)
// 3. boleta-honorarios-16-por-ciento-2027-guia (tributario)
// 4. finiquito-y-sueldo-liquido-chile-2027 (laboral)
// Fecha editorial: 2026-12-19. Cifras verificadas ese día en DEMRE,
// Acceso Mineduc, uchile.cl, SII, Subsecretaría de Previsión Social,
// BCN (Ley 21.830 y Código del Trabajo) y mifuturo.cl.
// Los montos se escriben fijos (no dependen de constantes vivas) porque
// cada uno está anclado a una fecha o a un documento oficial citado.
// ============================================

import type { Guia } from './guias';

const PUBLISHED = '2026-12-19';
const UPDATED = '2026-12-19';

const ext = (label: string, url: string) =>
  `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;

export const GUIAS_Q1_2027_OLA1: Guia[] = [
  // ============================================
  // GUÍA 1: Resultados PAES 2027, postulación y matrícula
  // ============================================
  {
    slug: 'resultados-paes-2027-postulacion-matriculas',
    title: 'Resultados PAES 2027: fechas, postulación y matrícula',
    intent:
      '¿Cuándo y dónde se ven los resultados de la PAES de la Admisión 2027, cómo se convierte el NEM a puntaje y cómo ordenar las 20 preferencias para quedar seleccionado y matricularse a tiempo?',
    description:
      'Resultados PAES el 4 de enero de 2027 a las 08:00, postulación hasta el 7 de enero, selección el 18 y matrícula del 19 al 28. NEM a puntaje y estrategia.',
    category: 'educacion',
    categoryLabel: 'Educación',
    keywords: [
      'resultados paes',
      'cuando entregan los resultados de la paes',
      'donde ver los resultados de la paes',
      'resultados paes por colegio',
      'ranking colegios paes',
      'nem a puntaje',
      'paes invierno',
      'postulacion universidades 2027',
    ],
    publishedAt: PUBLISHED,
    updatedAt: UPDATED,
    readingTime: 13,
    relatedCalculators: [
      'calculadora-puntaje-ponderado-paes',
      'calculadora-puntaje-nem-ranking',
      'calculadora-becas-gratuidad',
      'calculadora-promedio-notas',
    ],
    relatedArticles: [
      'puntajes-de-corte-uc-2027-medicina-derecho-ingenieria',
      'puntajes-de-corte-universidad-de-chile-2027-aranceles',
      'resultados-fuas-2027-fechas-apelacion',
      'fuas-2027-postulacion-gratuidad-becas-octubre-2026',
    ],
    sources: [
      { label: 'DEMRE · Calendario del Proceso de Admisión 2027', url: 'https://demre.cl/calendario/calendario-proceso-2027' },
      { label: 'DEMRE · Conceptos clave del Portal de Postulación', url: 'https://demre.cl/mesa-de-ayuda/conceptos-claves/conceptos-claves-postulacion' },
      { label: 'DEMRE · Tabla de transformación NEM, Admisión 2027', url: 'https://demre.cl/paes/factores-seleccion/tabla-transformacion-nem' },
      { label: 'DEMRE · Puntaje Ranking', url: 'https://demre.cl/paes/factores-seleccion/puntaje-ranking' },
      { label: 'Acceso Mineduc · Portal de Postulación Centralizada', url: 'https://acceso.mineduc.cl/postulacioncentralizada' },
      { label: 'DEMRE · Oferta Definitiva de Carreras, Vacantes y Ponderaciones 2027', url: 'https://demre.cl/publicaciones/pdf/2027-26-09-24-oferta-definitiva-carreras-p2027.pdf' },
      { label: 'Mineduc · Datos abiertos de pruebas de admisión', url: 'https://datosabiertos.mineduc.cl/pruebas-de-admision-a-la-educacion-superior/' },
      { label: 'Beneficios Estudiantiles · FUAS y becas', url: 'https://portal.beneficiosestudiantiles.cl/' },
    ],
    sections: [
      {
        id: 'cuando-entregan-resultados-paes',
        title: 'Cuándo entregan los resultados de la PAES 2027: el calendario de enero',
        level: 2,
        html: `<p>Los puntajes de la PAES Regular rendida el 30 de noviembre, el 1 y el 2 de diciembre de 2026 se publican el <strong>lunes 4 de enero de 2027 a las 08:00 horas</strong> (hora de Chile continental). Una hora después, a las 09:00, se abre la postulación centralizada a las 47 universidades del Sistema de Acceso, que cierra el <strong>jueves 7 de enero a las 13:00</strong>. Son poco más de tres días y medio para revisar puntajes, simular ponderados y confirmar la lista de preferencias, así que conviene llegar al 4 de enero con el trabajo previo hecho.</p>
<p>El calendario oficial del ${ext('DEMRE para el Proceso de Admisión 2027', 'https://demre.cl/calendario/calendario-proceso-2027')} fija además estos hitos posteriores, que conviene anotar en la agenda familiar desde ahora:</p>
<div class="table-responsive"><table><thead><tr><th>Fecha</th><th>Hora</th><th>Hito</th><th>Qué debes hacer</th></tr></thead><tbody>
<tr><td>Lunes 4 de enero de 2027</td><td>08:00</td><td>Resultados de puntajes PAES Regular</td><td>Revisar puntajes, NEM, Ranking y puntajes vigentes</td></tr>
<tr><td>Lunes 4 de enero de 2027</td><td>09:00</td><td>Inicio de postulaciones</td><td>Elegir y ordenar hasta 20 carreras</td></tr>
<tr><td>Jueves 7 de enero de 2027</td><td>13:00</td><td>Cierre de postulaciones</td><td>Confirmar con la contraseña DEMRE y guardar el comprobante</td></tr>
<tr><td>Jueves 7 de enero de 2027</td><td>—</td><td>Instrucciones de matrícula</td><td>Leer requisitos y documentos de cada universidad</td></tr>
<tr><td>Lunes 18 de enero de 2027</td><td>12:00</td><td>Resultados de selección</td><td>Ver si quedaste convocado o en lista de espera</td></tr>
<tr><td>19 al 21 de enero de 2027</td><td>—</td><td>Primera etapa de matrícula</td><td>Matricularte si fuiste convocado</td></tr>
<tr><td>22 al 28 de enero de 2027</td><td>—</td><td>Segunda etapa de matrícula</td><td>Llamados de listas de espera según vacantes liberadas</td></tr>
</tbody></table></div>
<aside class="callout callout--legal"><strong>Dato verificado:</strong> el DEMRE reiteró estas fechas el 15 de diciembre de 2026, al cerrar la aplicación de la PAES Regular con 86,5% de asistencia. El simulador de postulaciones cerró ese mismo día, por lo que la práctica que quede pendiente debe hacerse con una calculadora externa.</aside>
<p>Para llegar con números propios al 4 de enero, prepara una planilla con las ponderaciones de tus carreras y prueba distintos escenarios en la <a href="/calculadoras/calculadora-puntaje-ponderado-paes">calculadora de puntaje ponderado PAES</a>.</p>`,
      },
      {
        id: 'donde-ver-resultados-paes',
        title: 'Dónde ver los resultados de la PAES y qué trae el reporte',
        level: 2,
        html: `<p>Los resultados se consultan en línea en los sitios del ${ext('DEMRE', 'https://demre.cl/paes/resultados/resultados-paes-regular')} y de ${ext('Acceso Mineduc', 'https://acceso.mineduc.cl/postulacioncentralizada')}, ingresando con el RUT y la contraseña personal creada al inscribirse en la PAES. Esa misma contraseña sirve para entrar al portal de postulación y para confirmar la lista de preferencias, así que conviene recuperarla antes del 4 de enero si no la recuerdas: a las 08:00 de ese día los servidores reciben cientos de miles de visitas y el correo de recuperación puede tardar.</p>
<p>El reporte de resultados no es solo una lista de puntajes. Trae cuatro bloques que vas a usar en la postulación:</p>
<ul>
<li><strong>Puntajes por prueba</strong> en escala 100–1.000: Competencia Lectora, Competencia Matemática 1 (M1) y, si las rendiste, Competencia Matemática 2 (M2), Historia y Ciencias Sociales y Ciencias.</li>
<li><strong>Puntaje NEM</strong>, que transforma tu promedio de notas de enseñanza media a la misma escala.</li>
<li><strong>Puntaje Ranking</strong>, que mide tu posición relativa frente a tres generaciones anteriores de tu colegio.</li>
<li><strong>Puntajes vigentes</strong>: para la Admisión 2027 valen la PAES de Invierno 2025, la Regular 2025, la de Invierno 2026 y la Regular 2026. Si rendiste una prueba más de una vez, el sistema usa automáticamente el puntaje más alto de cada prueba.</li>
</ul>
<p>Si un dato académico aparece mal (por ejemplo, un promedio de 2.º medio distinto al de tu certificado), el canal de corrección es la mesa de ayuda del DEMRE y el ${ext('portal de certificados del Mineduc', 'https://certificados.mineduc.cl/mvc/home/index')}, no la universidad. Hazlo el mismo 4 de enero: el NEM y el Ranking pesan entre 20% y 50% del ponderado en muchas carreras.</p>`,
      },
      {
        id: 'nem-a-puntaje',
        title: 'NEM a puntaje: cómo se transforma tu promedio y cuánto vale cada décima',
        level: 2,
        html: `<p>El NEM se convierte con tablas oficiales del DEMRE que distinguen tres grupos de establecimientos: <strong>Grupo A</strong> (Humanístico-Científico diurno), <strong>Grupo B</strong> (HC adultos, vespertino, nocturno, exámenes libres y estudios en el extranjero) y <strong>Grupo C</strong> (Técnico-Profesional). Un 4,0 equivale a 100 puntos y un 7,0 a 1.000 en los tres grupos, pero los valores intermedios cambian levemente entre tablas.</p>
<p>En el Grupo A, la tabla de la Admisión 2027 entrega estas equivalencias exactas:</p>
<div class="table-responsive"><table><thead><tr><th>Promedio NEM</th><th>Puntaje NEM (Grupo A)</th><th>Diferencia con la fila anterior</th></tr></thead><tbody>
<tr><td>5,5</td><td>572</td><td>—</td></tr>
<tr><td>5,8</td><td>657</td><td>+85</td></tr>
<tr><td>6,0</td><td>713</td><td>+56</td></tr>
<tr><td>6,2</td><td>771</td><td>+58</td></tr>
<tr><td>6,5</td><td>856</td><td>+85</td></tr>
<tr><td>6,8</td><td>942</td><td>+86</td></tr>
<tr><td>7,0</td><td>1.000</td><td>+58</td></tr>
</tbody></table></div>
<p>La pendiente es casi lineal: cada décima de promedio vale cerca de 28 a 29 puntos NEM. Si una carrera pondera el NEM al 20%, una décima de diferencia en notas se traduce en unos 5,7 puntos de ponderado, lo mismo que subir unos 23 puntos en una prueba que pese 25%. Por eso las notas de 4.º medio todavía importan cuando ya rendiste la PAES: entran al NEM y al Ranking.</p>
<div class="numeric-example">
<h3>Ejemplo: dos estudiantes con la misma PAES</h3>
<p>Valentina (NEM 6,5 → 856) y Matías (NEM 6,0 → 713) obtienen exactamente los mismos puntajes en todas las pruebas. En una carrera que pondera NEM 20% y Ranking 20%, solo el NEM le da a Valentina 0,20 × (856 − 713) = <strong>28,6 puntos de ventaja</strong> en el ponderado, antes de sumar el efecto del Ranking, que normalmente amplía la diferencia.</p>
</div>
<p>El <strong>Ranking</strong> se calcula aparte. El DEMRE compara tu promedio de cada nivel (1.º a 4.º medio) con el de las tres generaciones anteriores de tu mismo colegio, obtiene cuatro rankings parciales y los promedia. Si tu promedio supera el máximo histórico del colegio, el Ranking puede llegar a 1.000 aunque tu NEM sea menor. Puedes estimar ambos valores con la <a href="/calculadoras/calculadora-puntaje-nem-ranking">calculadora de puntaje NEM y Ranking</a>.</p>`,
      },
      {
        id: 'puntaje-ponderado-ejemplo',
        title: 'Puntaje ponderado: la cuenta que define si quedas seleccionado',
        level: 2,
        html: `<p>Cada carrera publica en la ${ext('Oferta Definitiva de Carreras 2027', 'https://demre.cl/publicaciones/pdf/2027-26-09-24-oferta-definitiva-carreras-p2027.pdf')} cuánto pesa cada factor: NEM, Ranking, Competencia Lectora, M1, Historia o Ciencias y, en algunas, M2. La suma siempre da 100%. El ponderado se obtiene multiplicando cada puntaje por su peso y sumando. Cuando una carrera acepta Historia o Ciencias, se usa la electiva con mayor puntaje; si exige M2 y no la rendiste, no puedes postular a esa carrera.</p>
<div class="numeric-example">
<h3>Un mismo perfil en Ingeniería UC y en Ingeniería U. de Chile</h3>
<p>Perfil de referencia: NEM 913, Ranking 950, Competencia Lectora 780, M1 930, Ciencias 850 y M2 860.</p>
<ul>
<li><strong>Ingeniería UC</strong> (NEM 20, Ranking 20, CL 10, M1 25, Ciencias 15, M2 10): 182,6 + 190 + 78 + 232,5 + 127,5 + 86 = <strong>896,6 puntos</strong>. El último matriculado regular de la Admisión 2026 entró con 898,1.</li>
<li><strong>Ingeniería y Ciencias Plan Común U. de Chile</strong> (NEM 10, Ranking 25, CL 10, M1 20, Ciencias 15, M2 20): 91,3 + 237,5 + 78 + 186 + 127,5 + 172 = <strong>892,3 puntos</strong>. El último matriculado 2026 entró con 832,4.</li>
</ul>
<p>Con el mismo perfil, el estudiante queda a 1,5 puntos del corte UC y casi 60 puntos sobre el de la U. de Chile. La diferencia no está solo en la exigencia: la U. de Chile pondera M2 al doble y el NEM a la mitad.</p>
</div>
<p>Antes de cerrar tu lista, revisa los cortes históricos por universidad en las páginas de <a href="/puntajes-de-corte/pontificia-universidad-catolica-de-chile">puntajes de corte de la UC</a> y de <a href="/puntajes-de-corte/universidad-de-chile">puntajes de corte de la Universidad de Chile</a>. Recuerda que el corte de 2026 es una referencia, no una promesa: depende de cuántas personas postulen con puntajes altos en 2027 y de las vacantes que publique cada carrera.</p>`,
      },
      {
        id: 'requisitos-habilitacion',
        title: 'Requisitos para postular: 458 puntos o 10% superior, electiva y M2',
        level: 2,
        html: `<p>Los criterios de habilitación del Sistema de Acceso son comunes a las 47 universidades y se verifican automáticamente al entrar al portal:</p>
<ol class="steps">
<li><strong>Puntajes vigentes</strong> en Competencia Lectora, M1 y al menos una electiva (Historia y Ciencias Sociales o Ciencias), de la PAES de Invierno o Regular de 2025 o 2026.</li>
<li><strong>Promedio de 458 puntos o más</strong> entre Competencia Lectora y M1, <em>o</em> pertenecer al 10% superior de notas de tu promoción de egreso. El porcentaje lo calcula el Mineduc y aparece en el certificado de ubicación de egreso.</li>
<li><strong>M2 vigente</strong> si la carrera la exige, lo que ocurre sobre todo en ingenierías, ciencias exactas y algunas carreras de negocios.</li>
<li><strong>Requisitos propios de la carrera</strong>, como un puntaje ponderado mínimo o pruebas especiales. Para la Admisión 2027 la Universidad de Chile declaró en la Oferta Definitiva que no exigirá puntaje ponderado mínimo adicional; otras universidades sí lo hacen, y las pedagogías tienen exigencias de la Ley Docente.</li>
</ol>
<p>Cumplir estos requisitos te permite postular, pero no asegura una vacante: la selección se decide por orden de puntaje ponderado dentro de cada carrera. Si quedas bajo un mínimo ponderado declarado, la postulación a esa carrera simplemente no se considera válida, aunque el resto de tu lista sí lo sea.</p>
<aside class="callout callout--info"><strong>Antes del 4 de enero:</strong> descarga tu certificado de ubicación de egreso y revisa en la Oferta Definitiva qué carreras de tu lista exigen M2 o un mínimo ponderado. Es la forma más rápida de no perder preferencias por un requisito que no cumples.</aside>`,
      },
      {
        id: 'estrategia-20-preferencias',
        title: 'Cómo ordenar las 20 preferencias: el error más caro de la postulación',
        level: 2,
        html: `<p>El sistema de selección respeta estrictamente el orden de preferencias. Funciona así: los postulantes de cada carrera se ordenan de mayor a menor ponderado y se llenan las vacantes; si quedas seleccionado en tu preferencia número 3, las preferencias 4 a 20 se eliminan automáticamente y las preferencias 1 y 2 quedan como <strong>lista de espera</strong>. Nunca quedarás seleccionado en dos carreras a la vez.</p>
<p>La consecuencia práctica es contraintuitiva: <strong>ordenar por probabilidad de quedar en vez de por gusto real es un error</strong>. Poner primero una carrera "segura" bloquea las carreras que más querías y que estaban más abajo, aunque tu puntaje alcanzara para ellas. Como subir una carrera en la lista no te perjudica en las demás, el orden correcto es siempre el de tus preferencias verdaderas.</p>
<div class="numeric-example">
<h3>Ejemplo de lista bien armada (ponderados estimados)</h3>
<ul>
<li><strong>Preferencias 1 a 3 (aspiracionales):</strong> carreras donde tu ponderado está hasta 15 puntos bajo el corte 2026. Si no quedas, entras en lista de espera y puedes subir en la segunda etapa.</li>
<li><strong>Preferencias 4 a 10 (realistas):</strong> carreras donde tu ponderado iguala o supera el corte 2026 por menos de 20 puntos.</li>
<li><strong>Preferencias 11 a 16 (seguras):</strong> carreras con 30 puntos o más de holgura, idealmente en universidades adscritas a gratuidad si dependes de ese beneficio.</li>
<li><strong>Preferencias 17 a 20:</strong> alternativas que cursarías de verdad. Si no te ves estudiando una carrera, no la pongas solo para llenar espacios.</li>
</ul>
</div>
<p>Dos detalles más: las universidades no limitan cuántas veces puedes postular a sus carreras ni en qué lugar las pones, y puedes anular y rehacer la postulación hasta el cierre del 7 de enero a las 13:00. Lo que cuenta es la última postulación confirmada con tu contraseña.</p>`,
      },
      {
        id: 'lista-espera-matricula',
        title: 'Resultados del 18 de enero, listas de espera y matrícula en dos etapas',
        level: 2,
        html: `<p>El lunes 18 de enero a las 12:00 sabrás si quedaste <strong>convocado</strong> (con derecho a matrícula) en alguna carrera o si estás en <strong>lista de espera</strong> en las preferencias superiores. La matrícula se formaliza en una sola universidad del sistema: si no te matriculas dentro del plazo, liberas la vacante y la carrera llama al siguiente de la lista.</p>
<ul>
<li><strong>Primera etapa (19 al 21 de enero):</strong> se matriculan los convocados. Cada universidad define horarios y documentos en sus instrucciones, publicadas el 7 de enero.</li>
<li><strong>Segunda etapa (22 al 28 de enero):</strong> las carreras con vacantes liberadas llaman a sus listas de espera en orden de puntaje. Puedes matricularte en la carrera donde quedaste convocado y, si después te llaman de una preferencia superior, trasladarte.</li>
</ul>
<p>El ${ext('artículo 3 ter de la Ley 19.496', 'https://www.bcn.cl/leychile/navegar?idNorma=61438')} da a quienes se matriculan en primer año un derecho de retracto dentro de los diez días siguientes a la primera publicación de resultados de postulación: si te cambias, la institución que dejas debe devolver lo pagado, con una retención máxima del 1% del arancel anual. Guarda los comprobantes de pago y de matrícula.</p>
<aside class="callout callout--warning"><strong>Gratuidad y becas:</strong> la preselección de beneficios del FUAS se publica a mediados de enero y la asignación en marzo. Si esperas gratuidad, matricúlate igual en plazo y elige la modalidad de pago en cuotas que ofrezca la universidad mientras se carga el beneficio. Revisa fechas y apelaciones en <a href="/blog/resultados-fuas-2027-fechas-apelacion">resultados FUAS 2027</a>.</aside>`,
      },
      {
        id: 'bea-pace-vias-especiales',
        title: 'Cupos BEA, PACE y vías de equidad: otras puertas con la misma PAES',
        level: 2,
        html: `<p>Además de la admisión regular, la Oferta Definitiva informa por carrera los <strong>cupos supernumerarios BEA</strong> (Beca Excelencia Académica), destinados a estudiantes del 10% superior de su establecimiento que cumplan los requisitos del beneficio, y los cupos del <strong>PACE</strong> (Programa de Acompañamiento y Acceso Efectivo), para egresados de liceos adscritos al programa. Estos cupos se suman a las vacantes regulares y tienen sus propios puntajes de corte, normalmente más bajos.</p>
<p>Varias universidades tienen además vías de equidad propias. La Pontificia Universidad Católica, por ejemplo, ofrece <strong>Talento e Inclusión</strong> para estudiantes de colegios públicos o subvencionados del 15% superior de su generación y hasta el 8.º decil del Registro Social de Hogares; su postulación para la Admisión 2027 cerró el 22 de octubre de 2026 y exige puntajes mínimos PAES menores que el corte regular. Si postulaste por una vía especial, sigue igual el calendario centralizado: los resultados y la matrícula se coordinan con las mismas fechas de enero.</p>
<p>Quien no alcanza el requisito de 458 puntos tampoco queda fuera de la educación superior: institutos profesionales y centros de formación técnica tienen admisión directa y muchos están adscritos a gratuidad. Para comparar costos de alternativas, revisa la <a href="/guias/aranceles-carreras-universitarias-chile-2027">guía de aranceles universitarios 2027</a>.</p>`,
      },
      {
        id: 'resultados-paes-por-colegio-ranking',
        title: 'Resultados PAES por colegio y ranking de colegios: cómo leerlos sin engañarte',
        level: 2,
        html: `<p>Cada año, tras la entrega de puntajes, el Mineduc publica en su portal de ${ext('datos abiertos', 'https://datosabiertos.mineduc.cl/pruebas-de-admision-a-la-educacion-superior/')} bases con los resultados anonimizados de las pruebas de admisión, y con ellas medios y plataformas arman los rankings de colegios por promedio PAES. No existe un ranking oficial del DEMRE que ordene colegios del mejor al peor: los listados que circulan son elaboraciones propias con criterios distintos.</p>
<p>Al usarlos para elegir colegio o evaluar tu resultado, considera tres sesgos frecuentes:</p>
<ul>
<li><strong>Selección de estudiantes:</strong> colegios que seleccionan por rendimiento o por capacidad de pago parten con ventaja. Un promedio alto dice tanto de quién entra como de lo que el colegio enseña.</li>
<li><strong>Quién rinde:</strong> si en un colegio rinde solo la mitad de 4.º medio, su promedio no es comparable con uno donde rinde todo el curso.</li>
<li><strong>Ranking de notas:</strong> en colegios muy exigentes es más difícil destacar frente a las tres generaciones previas, y eso baja el puntaje Ranking. En colegios con promedios bajos, un buen estudiante puede alcanzar Ranking cercano a 1.000.</li>
</ul>
<p>Para tu postulación personal, el promedio de tu colegio no cambia nada: lo que cuenta es tu ponderado. Úsalo solo como contexto para interpretar tu Ranking.</p>`,
      },
      {
        id: 'paes-invierno',
        title: 'PAES de invierno: cuándo conviene rendirla y cómo se combina con la regular',
        level: 2,
        html: `<p>Desde 2022 la PAES se puede rendir dos veces al año. La aplicación de invierno de 2026 se rindió el 15, 16 y 17 de junio, con resultados el 17 de julio, y estaba dirigida principalmente a egresados de años anteriores. Sus puntajes son vigentes para dos procesos de admisión y se combinan con los de la regular: el sistema toma el mejor puntaje de cada prueba, aunque provengan de rendiciones distintas.</p>
<p>Para quien no queda en la carrera que quería en enero de 2027, la PAES de invierno 2027 (válida para la Admisión 2028) es una segunda oportunidad para mejorar solo las pruebas que bajaron el ponderado, sin perder las que salieron bien. El DEMRE publica el calendario de inscripción en el primer trimestre del año; en 2026 la inscripción fue del 4 al 17 de marzo y tuvo cupos limitados, así que conviene seguir el calendario desde enero.</p>
<div class="numeric-example">
<h3>Cuánto puede mover el ponderado una sola prueba</h3>
<p>Si tu carrera pondera M1 al 35% y en invierno subes de 760 a 820 puntos, tu ponderado sube 0,35 × 60 = <strong>21 puntos</strong>, suficiente para cruzar el corte de muchas carreras que en 2027 quedaron fuera de alcance.</p>
</div>`,
      },
      {
        id: 'checklist-enero-2027',
        title: 'Checklist del 4 al 28 de enero de 2027',
        level: 2,
        html: `<ol class="steps">
<li><strong>Antes del 4 de enero:</strong> recupera tu contraseña DEMRE, descarga el certificado de ubicación de egreso y arma la planilla de ponderaciones de tus 20 carreras candidatas.</li>
<li><strong>4 de enero, 08:00:</strong> revisa puntajes, NEM, Ranking y puntajes vigentes; reporta errores el mismo día.</li>
<li><strong>4 al 6 de enero:</strong> calcula tus ponderados reales, compara con los cortes 2026 y ordena las preferencias por gusto verdadero.</li>
<li><strong>Antes del 7 de enero a las 13:00:</strong> confirma la postulación con tu contraseña y guarda el comprobante que llega al correo.</li>
<li><strong>18 de enero, 12:00:</strong> revisa la selección; si quedaste en lista de espera en tus primeras preferencias, sigue atento a la segunda etapa.</li>
<li><strong>19 al 21 de enero:</strong> matricúlate en plazo; si esperas gratuidad o becas, elige pago en cuotas mientras se cargan los beneficios.</li>
<li><strong>22 al 28 de enero:</strong> responde a los llamados de listas de espera y usa el retracto si cambias de universidad.</li>
</ol>
<p>Para financiar la carrera elegida, simula tu caso en la <a href="/calculadoras/calculadora-becas-gratuidad">calculadora de becas y gratuidad</a> y revisa el calendario completo de beneficios en <a href="/becas-2027">Becas 2027</a>.</p>`,
      },
    ],
  },

  // ============================================
  // GUÍA 2: Aranceles de carreras universitarias 2027
  // ============================================
  {
    slug: 'aranceles-carreras-universitarias-chile-2027',
    title: 'Aranceles universitarios 2027: real, referencia y brecha',
    intent:
      '¿Cuánto cuesta estudiar una carrera universitaria en Chile en 2027, qué diferencia hay entre arancel real y arancel de referencia, y cómo se cubre la brecha con Gratuidad, CAE o Fondo Solidario?',
    description:
      'Aranceles 2027 de la U. de Chile, brecha entre arancel real y de referencia, Gratuidad vs CAE vs FSCU, estado del FES y carreras mejor pagadas.',
    category: 'educacion',
    categoryLabel: 'Educación',
    keywords: [
      'arancel de referencia',
      'aranceles universidad de chile',
      'carreras mejor pagadas en chile',
      'carreras con mas campo laboral en chile',
      'empleabilidad',
      'gratuidad universitaria chile',
      'fes fin del cae',
      'aranceles universitarios 2027',
    ],
    publishedAt: PUBLISHED,
    updatedAt: UPDATED,
    readingTime: 13,
    relatedCalculators: [
      'calculadora-credito-cae',
      'calculadora-becas-gratuidad',
      'calculadora-puntaje-ponderado-paes',
      'calculadora-ipc',
    ],
    relatedArticles: [
      'puntajes-de-corte-universidad-de-chile-2027-aranceles',
      'cae-vs-fondo-solidario-fscu-2027',
      'resultados-fuas-2027-fechas-apelacion',
      'cae-renegociacion-condonacion-2026',
    ],
    sources: [
      { label: 'Universidad de Chile · Valor de aranceles 2027 para estudiantes nuevos', url: 'https://uchile.cl/admision-y-matriculas/aranceles-y-credito/aranceles/estudiantes-nuevos' },
      { label: 'Universidad de Chile · Modalidades y medios de pago', url: 'https://uchile.cl/admision-y-matriculas/aranceles-y-credito/aranceles/pago-en-linea-de-aranceles/modalidades-y-medios-de-pago' },
      { label: 'Beneficios Estudiantiles · Aranceles de referencia', url: 'https://portal.beneficiosestudiantiles.cl/aranceles-de-referencia' },
      { label: 'Mineduc · Ficha de aranceles de referencia (Ayuda Mineduc)', url: 'https://www.ayudamineduc.cl/ficha/aranceles-de-referencia-5' },
      { label: 'Subsecretaría de Educación Superior · Regulación de aranceles', url: 'https://educacionsuperior.mineduc.cl/acerca-de-la-comision/documentos' },
      { label: 'Mi Futuro (SIES) · Buscador de empleabilidad e ingresos', url: 'https://www.mifuturo.cl/indicadores-de-empleabilidad-e-ingresos' },
      { label: 'FUAS · Beneficios para la educación superior', url: 'https://fuas.cl/beneficios.html' },
      { label: 'Comisión Ingresa · Crédito con Aval del Estado', url: 'https://portal.ingresa.cl/' },
    ],
    sections: [
      {
        id: 'arancel-real-referencia-regulado',
        title: 'Arancel real, arancel de referencia y arancel regulado: tres números distintos',
        level: 2,
        html: `<p>Cuando una familia pregunta cuánto cuesta una carrera, en Chile hay al menos tres respuestas oficiales y conviene no mezclarlas:</p>
<ul>
<li><strong>Arancel real:</strong> el valor anual que cobra la universidad por la carrera, sin contar la matrícula. Lo fija cada institución y es el que aparece en la boleta o en el pagaré.</li>
<li><strong>Arancel de referencia:</strong> el monto que el Mineduc fija cada año por carrera como tope de financiamiento para la Beca Bicentenario, el CAE y el Fondo Solidario. Se publica por resolución en diciembre, después de aprobada la Ley de Presupuestos: la de 2026 se dictó el 29 de diciembre de 2025 y la de 2027 sigue esa misma secuencia.</li>
<li><strong>Arancel regulado:</strong> el valor que fija la Subsecretaría de Educación Superior para las instituciones adscritas a gratuidad, con bases técnicas y vigencia de cinco años. Es lo que el Estado paga por cada estudiante con gratuidad.</li>
</ul>
<p>A eso se suma el <strong>derecho básico de matrícula</strong>, un cobro anual aparte. En la Universidad de Chile, para quienes ingresan en 2027, es de <strong>$227.400</strong>. La gratuidad cubre arancel regulado y matrícula; las becas de arancel, en general, no cubren la matrícula.</p>
<aside class="callout callout--legal"><strong>Por qué importa la diferencia:</strong> según el ${ext('Mineduc', 'https://www.ayudamineduc.cl/ficha/aranceles-de-referencia-5')}, el arancel de referencia es por lo general menor que el arancel real. Esa diferencia, la <em>brecha</em>, no la cubren ni la Beca Bicentenario ni el CAE por sí solos, y es la que termina pagando la familia.</aside>`,
      },
      {
        id: 'aranceles-universidad-de-chile-2027',
        title: 'Aranceles de la Universidad de Chile 2027 para estudiantes nuevos',
        level: 2,
        html: `<p>La ${ext('Universidad de Chile publicó sus aranceles 2027', 'https://uchile.cl/admision-y-matriculas/aranceles-y-credito/aranceles/estudiantes-nuevos')} para quienes ingresan este año. Estos son algunos de los programas con más postulantes, con su equivalente si se paga en las 10 cuotas mensuales de marzo a diciembre:</p>
<div class="table-responsive"><table><thead><tr><th>Carrera (U. de Chile)</th><th>Arancel anual 2027</th><th>En 10 cuotas</th><th>Al contado con 5% de descuento</th></tr></thead><tbody>
<tr><td>Medicina</td><td>$10.604.500</td><td>$1.060.450</td><td>$10.074.275</td></tr>
<tr><td>Odontología</td><td>$10.423.800</td><td>$1.042.380</td><td>$9.902.610</td></tr>
<tr><td>Ingeniería y Ciencias, Plan Común</td><td>$9.738.700</td><td>$973.870</td><td>$9.251.765</td></tr>
<tr><td>Ingeniería Comercial</td><td>$8.923.900</td><td>$892.390</td><td>$8.477.705</td></tr>
<tr><td>Contador Auditor</td><td>$8.003.100</td><td>$800.310</td><td>$7.602.945</td></tr>
<tr><td>Derecho</td><td>$7.800.000</td><td>$780.000</td><td>$7.410.000</td></tr>
<tr><td>Tecnología Médica</td><td>$7.793.200</td><td>$779.320</td><td>$7.403.540</td></tr>
<tr><td>Arquitectura</td><td>$6.817.500</td><td>$681.750</td><td>$6.476.625</td></tr>
<tr><td>Psicología</td><td>$6.041.200</td><td>$604.120</td><td>$5.739.140</td></tr>
<tr><td>Periodismo</td><td>$5.711.300</td><td>$571.130</td><td>$5.425.735</td></tr>
</tbody></table></div>
<p>El descuento de 5% por pago al contado rige durante el proceso de matrícula. El pago en 10 cuotas exige firmar un pagaré o mandato único con aval, y se puede automatizar con cargo a cuenta corriente (PAC) o a tarjeta de crédito (PAT). Si estás esperando el resultado de becas o créditos del Mineduc, la universidad recomienda elegir cuotas: cuando el beneficio se carga, las cuotas se ajustan y los excedentes se devuelven.</p>
<p>Para saber qué puntaje necesitas en esas mismas carreras, revisa los <a href="/puntajes-de-corte/universidad-de-chile">puntajes de corte de la Universidad de Chile</a>.</p>`,
      },
      {
        id: 'brecha-arancel-ejemplos',
        title: 'La brecha en pesos: arancel real menos arancel de referencia',
        level: 2,
        html: `<p>La fórmula es simple: <strong>brecha anual = arancel real − arancel de referencia</strong>. Lo difícil es conocer ambos valores del mismo año y la misma carrera. Mientras se publica la resolución 2027, la mejor referencia agregada es una minuta presentada durante la tramitación del FES, elaborada con datos 2025 del Mineduc: en universidades, el arancel real promedio fue de <strong>$4.222.526</strong> y el arancel de referencia promedio, de <strong>$2.864.532</strong>. El real era 1,47 veces el de referencia.</p>
<div class="numeric-example">
<h3>Tres casos de brecha mensual para una familia</h3>
<ul>
<li><strong>Carrera promedio universitaria (datos 2025):</strong> $4.222.526 − $2.864.532 = $1.357.994 al año. En 10 cuotas son <strong>$135.799 al mes</strong>, más la matrícula.</li>
<li><strong>Ingeniería Comercial U. de Chile, con la proporción promedio 1,47 (estimación):</strong> si el arancel de referencia fuera $8.923.900 ÷ 1,47 = $6.070.680, la brecha sería $2.853.220 al año, es decir, <strong>$285.322 al mes</strong> durante 10 meses.</li>
<li><strong>Misma carrera con gratuidad:</strong> brecha $0 y matrícula $0 durante la duración nominal. El Estado paga el arancel regulado directamente a la universidad.</li>
</ul>
</div>
<p>El segundo caso es una estimación con la proporción promedio: el valor exacto de cada carrera debe buscarse en la ${ext('tabla oficial de aranceles de referencia', 'https://portal.beneficiosestudiantiles.cl/aranceles-de-referencia')} del año que corresponda. Para hacer el cálculo con tus propios números, usa la herramienta de <a href="/educacion/arancel-referencia">arancel de referencia y brecha</a>.</p>`,
      },
      {
        id: 'gratuidad-cae-fscu-comparacion',
        title: 'Gratuidad, CAE y Fondo Solidario: qué cubre cada uno y cuánto cuesta después',
        level: 2,
        html: `<p>Los tres instrumentos se postulan con el mismo FUAS, pero funcionan de manera muy distinta. La gratuidad no se devuelve; el CAE y el Fondo Solidario son créditos que se pagan después de egresar.</p>
<div class="table-responsive"><table><thead><tr><th>Instrumento</th><th>Quién accede</th><th>Qué cubre</th><th>Cómo se paga</th></tr></thead><tbody>
<tr><td><strong>Gratuidad</strong></td><td>Hogares del 60% de menores ingresos, en instituciones adscritas</td><td>Arancel regulado y matrícula durante la duración nominal</td><td>No se devuelve</td></tr>
<tr><td><strong>CAE</strong></td><td>Estudiantes que cumplen requisitos socioeconómicos y académicos del FUAS</td><td>Hasta el arancel de referencia (puede complementar becas hasta el arancel real)</td><td>Tasa UF + 2% anual; cuota limitada al 10% de la renta con el beneficio de contingencia</td></tr>
<tr><td><strong>Fondo Solidario (FSCU)</strong></td><td>Estudiantes de universidades del Consejo de Rectores, según nivel socioeconómico</td><td>Entre 50% y 100% del arancel de referencia, en UTM</td><td>Tasa de 2% anual; pago según un porcentaje de los ingresos</td></tr>
</tbody></table></div>
<p>En 2026 estudiaron con gratuidad 634.229 personas, el 45,98% de la matrícula de pregrado según el Mineduc. Para quienes no califican, la combinación más común es una beca de arancel más CAE: la Beca Bicentenario, por ejemplo, exige para 2027 pertenecer al 70% de menores ingresos y un promedio de 510 puntos en las pruebas obligatorias, y cubre el arancel de referencia; el CAE puede financiar parte del saldo dentro de su propio tope.</p>
<p>Para comparar la cuota futura de cada crédito, simula montos y plazos en la <a href="/calculadoras/calculadora-credito-cae">calculadora del crédito CAE</a> y revisa la comparación detallada en <a href="/blog/cae-vs-fondo-solidario-fscu-2027">CAE vs Fondo Solidario</a>.</p>`,
      },
      {
        id: 'fes-fin-del-cae-estado',
        title: 'FES y fin del CAE: en qué está el proyecto a diciembre de 2026',
        level: 2,
        html: `<p>El proyecto que crea el Financiamiento para la Educación Superior (FES) y reemplaza al CAE y al Fondo Solidario fue aprobado por la Cámara de Diputados en agosto de 2025 y pasó a la Comisión de Educación del Senado en octubre de ese año. En marzo de 2026 el ministro de Hacienda, Jorge Quiroz, anunció que el Gobierno del Presidente José Antonio Kast no apoyaría la iniciativa.</p>
<p>Al cierre de esta guía, el 19 de diciembre de 2026, el FES <strong>no es ley</strong>. Para la Admisión 2027 rigen las reglas actuales: el FUAS ofrece CAE y Fondo Solidario, y las deudas vigentes siguen administradas por la Comisión Ingresa y la Tesorería. Cualquier cambio requeriría una ley publicada, con reglas de transición; mientras eso no ocurra, conviene no posponer decisiones de matrícula esperando una condonación.</p>
<aside class="callout callout--info"><strong>Si ya tienes CAE:</strong> el beneficio de cuota contingente al 10% de la renta, las suspensiones por cesantía y las opciones de reprogramación siguen disponibles. Revisa tu situación en <a href="/blog/cae-renegociacion-condonacion-2026">renegociación y condonación del CAE</a>.</aside>`,
      },
      {
        id: 'carreras-mejor-pagadas-chile',
        title: 'Carreras mejor pagadas en Chile según Mi Futuro 2026-2027',
        level: 2,
        html: `<p>El portal ${ext('Mi Futuro', 'https://www.mifuturo.cl/indicadores-de-empleabilidad-e-ingresos')}, del Servicio de Información de Educación Superior (SIES), cruza registros de titulados con datos tributarios del SII. Su edición 2026-2027 expresa los ingresos en pesos de septiembre de 2026. Estas son las carreras universitarias con mayor ingreso bruto mensual promedio al cuarto año de titulación:</p>
<div class="table-responsive"><table><thead><tr><th>Carrera (universidades)</th><th>Ingreso promedio al 4.º año</th><th>Empleabilidad al 1.er año</th></tr></thead><tbody>
<tr><td>Medicina</td><td>$3.828.465</td><td>89,4%</td></tr>
<tr><td>Ingeniería Civil Metalúrgica</td><td>$3.662.402</td><td>79,1%</td></tr>
<tr><td>Ingeniería Civil en Minas</td><td>$3.294.257</td><td>82,2%</td></tr>
<tr><td>Ingeniería Civil Eléctrica</td><td>$3.021.984</td><td>90,4%</td></tr>
<tr><td>Geología</td><td>$2.997.953</td><td>67,2%</td></tr>
<tr><td>Ingeniería Civil Mecánica</td><td>$2.919.142</td><td>85,3%</td></tr>
<tr><td>Ingeniería Civil Industrial</td><td>$2.835.924</td><td>88,3%</td></tr>
<tr><td>Química y Farmacia</td><td>$2.452.075</td><td>98,2%</td></tr>
</tbody></table></div>
<p>Son promedios de todos los titulados de cada carrera genérica, no sueldos garantizados ni de entrada. El ingreso varía mucho según la institución, la región y la especialidad: el buscador por carrera e institución de Mi Futuro permite ver esa dispersión, que en Derecho o Ingeniería Comercial puede superar el millón de pesos entre universidades.</p>`,
      },
      {
        id: 'empleabilidad-campo-laboral',
        title: 'Empleabilidad y carreras con más campo laboral: qué mide el indicador',
        level: 2,
        html: `<p>La <strong>empleabilidad al primer año</strong> de Mi Futuro es el porcentaje de titulados que registra ingresos laborales formales durante el primer año después de titularse, según la información tributaria disponible. No mide si el trabajo es de la especialidad ni la calidad del contrato, y deja fuera a quienes trabajan sin boleta ni contrato. Aun así, es la mejor medida pública de cuán rápido se inserta una carrera.</p>
<p>En la edición 2026-2027 destacan por empleabilidad combinaciones de carrera e institución como Ingeniería en Seguridad Privada en institutos profesionales (98,8%), Química y Farmacia en universidades (98,2%), Administración Pública en institutos profesionales (96,3%) e Ingeniería Industrial en institutos profesionales (96,0%, con un ingreso cercano a $3.449.366 al cuarto año). Que varias de ellas sean carreras de institutos profesionales, con aranceles anuales de entre $2 y $2,5 millones, muestra que <strong>campo laboral y costo no siempre van juntos</strong>.</p>
<div class="numeric-example">
<h3>Retorno simple: cuántos meses de sueldo cuesta un año de carrera</h3>
<ul>
<li><strong>Química y Farmacia U. de Chile:</strong> arancel 2027 $7.025.000 ÷ ingreso al 4.º año $2.452.075 ≈ <strong>2,9 meses</strong> de ingreso bruto por cada año de arancel.</li>
<li><strong>Medicina U. de Chile:</strong> $10.604.500 ÷ $3.828.465 ≈ <strong>2,8 meses</strong>, pero con una duración formal de siete años.</li>
<li><strong>Psicología U. de Chile:</strong> $6.041.200 frente a un ingreso promedio de la carrera cercano a $1,3 millones al cuarto año según Mi Futuro 2025-2026: alrededor de <strong>4,6 meses</strong> por año de arancel.</li>
</ul>
</div>`,
      },
      {
        id: 'costo-total-carrera',
        title: 'Costo total de una carrera: el número que pocas familias calculan',
        level: 2,
        html: `<p>El arancel anual engaña porque se repite cinco, seis o siete veces, y cada año se reajusta. Una estimación mínima, sin reajustes ni años de atraso, se obtiene multiplicando el arancel y la matrícula por la duración formal:</p>
<div class="table-responsive"><table><thead><tr><th>Carrera U. de Chile</th><th>Duración formal usada</th><th>Arancel × años</th><th>Matrícula × años</th><th>Total nominal mínimo</th></tr></thead><tbody>
<tr><td>Medicina</td><td>7 años</td><td>$74.231.500</td><td>$1.591.800</td><td>$75.823.300</td></tr>
<tr><td>Ingeniería (Plan Común y especialidad)</td><td>6 años</td><td>$58.432.200</td><td>$1.364.400</td><td>$59.796.600</td></tr>
<tr><td>Derecho</td><td>5 años</td><td>$39.000.000</td><td>$1.137.000</td><td>$40.137.000</td></tr>
</tbody></table></div>
<p>En la práctica el costo es mayor por dos razones. Primero, los aranceles se reajustan cada año. Segundo, la duración real suele superar la formal: según Mi Futuro, Medicina tarda en promedio 7,6 años en titularse, Ingeniería Civil en Minas 8,0 e Ingeniería Civil Metalúrgica 8,2. Con gratuidad, el beneficio cubre la duración nominal y luego hay reglas de cobro parcial, así que atrasarse también tiene costo para quien estudia gratis.</p>
<p>Si quieres traer esos montos a pesos de hoy o proyectar reajustes con inflación, usa la <a href="/calculadoras/calculadora-ipc">calculadora de IPC</a>.</p>`,
      },
      {
        id: 'becas-arancel-2027-montos',
        title: 'Becas de arancel 2027: cuánto cubren y cuándo se conocen',
        level: 2,
        html: `<p>Quien no queda en el tramo de gratuidad todavía puede reducir la brecha con las becas de arancel del Estado, que se postulan con el mismo FUAS. Para la Admisión 2027 las principales son:</p>
<div class="table-responsive"><table><thead><tr><th>Beca</th><th>Requisito socioeconómico</th><th>Requisito académico</th><th>Monto máximo anual</th></tr></thead><tbody>
<tr><td>Bicentenario</td><td>Hasta el 70% de menores ingresos</td><td>510 puntos promedio en las pruebas obligatorias</td><td>Arancel de referencia</td></tr>
<tr><td>Juan Gómez Millas</td><td>Hasta el 70%</td><td>510 puntos promedio</td><td>$1.150.000</td></tr>
<tr><td>Excelencia Académica</td><td>Hasta el 80%</td><td>10% superior de notas de tu colegio</td><td>$1.150.000</td></tr>
<tr><td>Nuevo Milenio</td><td>Hasta el 70%</td><td>Promedio de notas de enseñanza media desde 5,0, en carreras técnicas o profesionales de IP</td><td>$600.000</td></tr>
</tbody></table></div>
<p>El calendario de beneficios también corre en paralelo a la matrícula: la preselección se publica a mediados de enero de 2027, la asignación definitiva llega alrededor del 10 de marzo y las apelaciones se pueden presentar hasta el 25 de marzo. Eso significa que muchas familias firman el pagaré de la universidad sin saber todavía qué beca recibirán. Si quedas preseleccionado para la Bicentenario y tu carrera tiene un arancel real muy superior al de referencia, prepara de todas formas un plan para la diferencia.</p>
<p>Revisa requisitos detallados y fechas de cada beneficio en <a href="/becas-2027">Becas 2027</a>.</p>`,
      },
      {
        id: 'plan-familiar-aranceles',
        title: 'Plan familiar en cinco pasos para la matrícula de enero',
        level: 2,
        html: `<ol class="steps">
<li><strong>Confirma tu tramo socioeconómico:</strong> el resultado del FUAS indica si calificas para gratuidad. Si no postulaste en octubre, queda el segundo proceso de postulación de febrero y marzo de 2027.</li>
<li><strong>Anota los tres aranceles de cada carrera candidata:</strong> real (sitio de la universidad), de referencia (tabla del Mineduc) y la matrícula.</li>
<li><strong>Calcula la brecha mensual:</strong> divide la brecha anual por el número de cuotas que ofrece la institución y compárala con el presupuesto familiar.</li>
<li><strong>Decide contado o cuotas:</strong> el 5% de descuento al contado de la U. de Chile equivale a $446.195 en Ingeniería Comercial, pero solo conviene si no estás esperando un beneficio que luego tendrían que devolverte.</li>
<li><strong>Revisa el retorno esperado:</strong> cruza arancel, duración real e ingreso al cuarto año en Mi Futuro antes de endeudarte con CAE.</li>
</ol>
<p>Para revisar requisitos y montos de cada beneficio estatal, entra a <a href="/becas-2027">Becas 2027</a> y simula tu caso en la <a href="/calculadoras/calculadora-becas-gratuidad">calculadora de becas y gratuidad</a>.</p>`,
      },
    ],
  },

  // ============================================
  // GUÍA 3: Boleta de honorarios 16% (2027)
  // ============================================
  {
    slug: 'boleta-honorarios-16-por-ciento-2027-guia',
    title: 'Boleta de honorarios 2027: cálculo con la retención del 16%',
    intent:
      '¿Cómo calcular una boleta de honorarios desde el 1 de enero de 2027, con la retención del 16% de la Ley 21.133, qué fórmula convierte líquido en bruto y qué pasa con esa retención en la Operación Renta?',
    description:
      'Calcula tu boleta de honorarios 2027 con la retención del 16%: fórmula bruto = líquido ÷ 0,84, tabla de montos, emisión en el SII y Operación Renta.',
    category: 'tributario',
    categoryLabel: 'Tributario',
    keywords: [
      'calcular boleta de honorarios',
      'calculo boleta honorarios',
      'calculadora boleta de honorarios',
      'boleta de honorarios sii',
      'generar boleta de honorarios',
      'impuesto boleta honorarios',
      'retencion 16 por ciento 2027',
      'ley 21133 honorarios',
    ],
    publishedAt: PUBLISHED,
    updatedAt: UPDATED,
    readingTime: 12,
    relatedCalculators: [
      'calculadora-boleta-honorarios',
      'calculadora-operacion-renta',
      'calculadora-ppm',
      'calculadora-utm-clp',
    ],
    relatedArticles: [
      'boleta-honorarios-retencion-16-2027',
      'contrato-indefinido-plazo-fijo-honorarios-2026',
      'reforma-pensiones-2027-que-cambia',
    ],
    sources: [
      { label: 'SII · Retención de boletas de honorarios por año', url: 'https://www.sii.cl/ayudas/nuevos_contribuyentes/boleta-honorarios.html' },
      { label: 'SII · Preguntas frecuentes: tasas de retención por año comercial', url: 'https://www.sii.cl/preguntas_frecuentes/declaracion_renta/001_140_7297.htm' },
      { label: 'Subsecretaría de Previsión Social · Qué dice la Ley de Honorarios', url: 'https://previsionsocial.gob.cl/ley-honorarios/que-dice-la-ley' },
      { label: 'Subsecretaría de Previsión Social · Preguntas frecuentes Ley 21.133', url: 'https://previsionsocial.gob.cl/ley-honorarios/preguntas-frecuentes' },
      { label: 'Subsecretaría de Previsión Social · Independientes, consideraciones generales', url: 'https://previsionsocial.gob.cl/wp-content/uploads/2026/05/Independientes-Consideraciones-Generales-VF.pdf' },
      { label: 'BCN · Ley 21.133', url: 'https://www.bcn.cl/leychile/navegar?idNorma=1128420' },
    ],
    sections: [
      {
        id: 'que-cambia-1-enero-2027',
        title: 'Qué cambia el 1 de enero de 2027: la retención pasa de 15,25% a 16%',
        level: 2,
        html: `<p>Desde el <strong>1 de enero de 2027</strong>, toda boleta de honorarios lleva una retención de <strong>16%</strong> sobre el monto bruto. En 2026 la tasa fue 15,25% y en 2028 llegará a 17%, el último escalón del calendario de la ${ext('Ley 21.133', 'https://www.bcn.cl/leychile/navegar?idNorma=1128420')}, que desde 2020 sube la retención 0,75 puntos por año y un punto completo el último año.</p>
<div class="table-responsive"><table><thead><tr><th>Año de emisión</th><th>Retención</th><th>Operación Renta donde se liquida</th><th>Por cada $100.000 brutos recibes</th></tr></thead><tbody>
<tr><td>2025</td><td>14,5%</td><td>Abril de 2026</td><td>$85.500</td></tr>
<tr><td>2026</td><td>15,25%</td><td>Abril de 2027</td><td>$84.750</td></tr>
<tr><td><strong>2027</strong></td><td><strong>16%</strong></td><td><strong>Abril de 2028</strong></td><td><strong>$84.000</strong></td></tr>
<tr><td>2028</td><td>17%</td><td>Abril de 2029</td><td>$83.000</td></tr>
</tbody></table></div>
<p>La regla que más confusiones produce en enero es que manda la <strong>fecha de emisión</strong>, no la fecha en que prestaste el servicio. Según el ${ext('SII', 'https://www.sii.cl/preguntas_frecuentes/declaracion_renta/001_140_7297.htm')}, la tasa es la del año comercial en que se emite la boleta: un trabajo hecho en diciembre y boleteado el 4 de enero de 2027 ya lleva 16%; si lo emitiste el 30 de diciembre de 2026, lleva 15,25%. Si tu cliente paga en enero pero la boleta es de diciembre, se mantiene la tasa de diciembre.</p>
<aside class="callout callout--legal"><strong>Base legal:</strong> la retención no es un impuesto adicional. Es un pago anticipado que se imputa en la declaración anual: primero a cotizaciones de seguridad social de quienes están obligados a cotizar y después al impuesto global complementario. Lo que sobra se devuelve.</aside>`,
      },
      {
        id: 'formula-calculo-boleta',
        title: 'Cómo calcular una boleta de honorarios: las tres fórmulas de 2027',
        level: 2,
        html: `<p>Toda boleta tiene tres montos: el <strong>bruto</strong> (lo que se factura), la <strong>retención</strong> (lo que se entera al Fisco) y el <strong>líquido</strong> (lo que llega a tu cuenta). En 2027 se relacionan así:</p>
<ul>
<li><strong>Retención</strong> = bruto × 0,16</li>
<li><strong>Líquido</strong> = bruto × 0,84</li>
<li><strong>Bruto</strong> = líquido ÷ 0,84</li>
</ul>
<p>La tercera es la que más se usa cuando se negocia "en líquido": si te ofrecen $800.000 líquidos, la boleta debe ir por $800.000 ÷ 0,84 = <strong>$952.381</strong>. Un error frecuente es sumar el 16% al líquido ($800.000 × 1,16 = $928.000): así recibirías solo $779.520, porque la retención se aplica sobre el bruto, no sobre el líquido.</p>
<div class="numeric-example">
<h3>Comprobación rápida de una boleta de $1.000.000 brutos</h3>
<p>Retención: $1.000.000 × 0,16 = $160.000. Líquido: $1.000.000 − $160.000 = <strong>$840.000</strong>. En 2026 la misma boleta dejaba $847.500 líquidos, así que el cambio de tasa reduce lo que recibes en $7.500 por cada millón bruto.</p>
</div>
<p>La <a href="/calculadoras/calculadora-boleta-honorarios">calculadora de boleta de honorarios</a> hace las tres conversiones y permite elegir el año de emisión, útil en enero cuando conviven boletas de 2026 y de 2027.</p>`,
      },
      {
        id: 'tabla-liquido-bruto-2027',
        title: 'Tabla de montos: cuánto debe decir la boleta para recibir un líquido',
        level: 2,
        html: `<p>Esta tabla resume el bruto necesario para recibir montos líquidos frecuentes, comparando las tasas de 2026, 2027 y 2028. La última columna muestra cuánto más debe facturar en 2027 quien quiere mantener el mismo líquido que en 2026.</p>
<div class="table-responsive"><table><thead><tr><th>Líquido deseado</th><th>Bruto 2026 (15,25%)</th><th>Bruto 2027 (16%)</th><th>Retención 2027</th><th>Bruto 2028 (17%)</th><th>Alza de bruto 2026→2027</th></tr></thead><tbody>
<tr><td>$500.000</td><td>$589.971</td><td>$595.238</td><td>$95.238</td><td>$602.410</td><td>$5.267</td></tr>
<tr><td>$1.000.000</td><td>$1.179.941</td><td>$1.190.476</td><td>$190.476</td><td>$1.204.819</td><td>$10.535</td></tr>
<tr><td>$1.500.000</td><td>$1.769.912</td><td>$1.785.714</td><td>$285.714</td><td>$1.807.229</td><td>$15.802</td></tr>
<tr><td>$2.000.000</td><td>$2.359.882</td><td>$2.380.952</td><td>$380.952</td><td>$2.409.639</td><td>$21.070</td></tr>
<tr><td>$3.000.000</td><td>$3.539.823</td><td>$3.571.429</td><td>$571.429</td><td>$3.614.458</td><td>$31.606</td></tr>
</tbody></table></div>
<p>En proporción, mantener el mismo líquido exige subir el bruto 0,89% entre 2026 y 2027 (0,8475 ÷ 0,84). Si tus contratos están pactados en bruto, el efecto es el inverso: tu líquido baja 0,88% sin que nadie te avise.</p>`,
      },
      {
        id: 'quien-retiene-ppm',
        title: 'Quién retiene y quién paga: cliente empresa, persona natural y boleta de terceros',
        level: 2,
        html: `<p>La retención la hace quien paga cuando es una empresa, una institución pública o una persona que lleva contabilidad: descuenta el 16%, te paga el líquido y entera la retención en su Formulario 29 del mes siguiente. Si tu cliente es una persona natural sin obligación de retener, recibes el bruto completo y eres tú quien debe declarar y pagar ese 16% como pago provisional mensual (PPM) en tu propio F29.</p>
<ul>
<li><strong>Retención por el receptor:</strong> marcas esa opción al emitir; tu cliente asume la obligación de enterar el impuesto.</li>
<li><strong>Retención por el contribuyente (emisor):</strong> recibes el bruto y declaras el PPM al mes siguiente. Si no lo pagas, en abril tendrás menos crédito para cubrir cotizaciones e impuesto.</li>
<li><strong>Boleta de prestación de servicios de terceros:</strong> la emite la empresa que te paga cuando no tienes iniciación de actividades; la retención de 2027 también es 16%.</li>
</ul>
<p>El F29 se presenta todos los meses, incluso sin movimiento si tienes obligaciones pendientes. Para entender cómo se cruzan PPM, IVA y retenciones en la declaración mensual, revisa la <a href="/guias/iva-boleta-honorarios-chile">guía de IVA y boleta de honorarios</a> y la <a href="/calculadoras/calculadora-ppm">calculadora de PPM</a>.</p>`,
      },
      {
        id: 'generar-boleta-honorarios-sii',
        title: 'Cómo generar una boleta de honorarios en el SII paso a paso',
        level: 2,
        html: `<p>La boleta electrónica se emite gratis en ${ext('sii.cl', 'https://www.sii.cl/ayudas/nuevos_contribuyentes/boleta-honorarios.html')} o en la app del SII, con RUT y clave tributaria. Para emitirla necesitas haber hecho la iniciación de actividades en segunda categoría.</p>
<ol class="steps">
<li>Ingresa a <strong>Servicios online → Boletas de honorarios electrónicas → Emisor de boleta de honorarios</strong> y elige emitir una boleta.</li>
<li>Indica si la retención la hace el receptor o el contribuyente. Esta decisión cambia quién paga el 16% al Fisco.</li>
<li>Completa el RUT, nombre y domicilio del receptor, la fecha de la prestación y una glosa clara del servicio.</li>
<li>Ingresa el <strong>monto bruto</strong>. El sistema aplica automáticamente la tasa vigente según la fecha de emisión y muestra retención y líquido.</li>
<li>Revisa, emite y descarga el PDF; el receptor puede verla en su propio registro del SII.</li>
</ol>
<p>Si te equivocaste en el monto o en el receptor, la boleta se puede anular desde el mismo menú mientras el receptor no la haya registrado o pagado. Emitir una boleta nueva con fecha de 2027 para corregir una de 2026 cambia la tasa aplicada, así que revisa el año antes de reemplazarla.</p>`,
      },
      {
        id: 'operacion-renta-cotizaciones',
        title: 'Operación Renta: cotizaciones obligatorias, cobertura total y parcial',
        level: 2,
        html: `<p>En abril de cada año, el SII usa las retenciones del año anterior para pagar las cotizaciones de seguridad social de quienes están obligados a cotizar. La base imponible anual es el <strong>80% de los honorarios brutos</strong>, con el tope imponible que corresponda, y el pago sigue este orden: Seguro de Invalidez y Sobrevivencia, seguro de accidentes del trabajo, Seguro SANNA, salud y, al final, pensión en la AFP. Lo que queda se imputa al impuesto global complementario y el saldo se devuelve.</p>
<p>Las cotizaciones pagadas en la Operación Renta dan cobertura desde el 1 de julio de ese año hasta el 30 de junio del siguiente, según la ${ext('Subsecretaría de Previsión Social', 'https://previsionsocial.gob.cl/ley-honorarios/preguntas-frecuentes')}. Durante la transición existe una opción de <strong>cobertura parcial</strong>, que cotiza salud y pensión sobre una fracción de la base: en la Operación Renta 2027, que liquida los honorarios de 2026, esa fracción es 90%; desde la Operación Renta 2028, que liquidará las boletas emitidas con el 16%, la cobertura parcial desaparece y todos cotizan sobre el total.</p>
<div class="table-responsive"><table><thead><tr><th>Operación Renta</th><th>Honorarios de</th><th>Retención aplicada</th><th>Cobertura parcial disponible</th></tr></thead><tbody>
<tr><td>Abril de 2026</td><td>2025</td><td>14,5%</td><td>Sí, 80% de la base</td></tr>
<tr><td>Abril de 2027</td><td>2026</td><td>15,25%</td><td>Sí, 90% de la base</td></tr>
<tr><td>Abril de 2028</td><td>2027</td><td>16%</td><td>No: cobertura total obligatoria</td></tr>
</tbody></table></div>
<aside class="callout callout--warning"><strong>Quién no cotiza por esta vía:</strong> la Ley 21.133 contempla excepciones, como quienes tenían 55 años o más (hombres) o 50 o más (mujeres) al 1 de enero de 2018, pensionados y afiliados a otras cajas como IPS, Dipreca o Capredena, además de quienes no superan el umbral anual de ingresos. Para ellos la retención se imputa solo al impuesto y la devolución suele ser mayor.</aside>`,
      },
      {
        id: 'ejemplo-anual-honorarios-2027',
        title: 'Ejemplo anual: cuánto vuelve en abril de 2028 de un año boleteando',
        level: 2,
        html: `<p>Camila es diseñadora independiente, está obligada a cotizar y en 2027 emite cada mes una boleta de $1.190.476 brutos para recibir $1.000.000 líquidos. Su cliente es una empresa que retiene.</p>
<div class="numeric-example">
<h3>Cálculo aproximado de la Operación Renta 2028</h3>
<ul>
<li><strong>Honorarios brutos del año:</strong> $1.190.476 × 12 = $14.285.712.</li>
<li><strong>Retenciones del año (16%):</strong> $2.285.714.</li>
<li><strong>Base imponible (80%):</strong> $11.428.570.</li>
<li><strong>Salud (7%):</strong> $800.000. <strong>Pensión (10% + comisión AFP de 0,46%):</strong> $1.195.428.</li>
<li><strong>SIS, accidentes del trabajo y SANNA (cerca de 2,46% de la base):</strong> unos $281.000.</li>
<li><strong>Total de cotizaciones:</strong> alrededor de $2.276.000, casi el 99,6% de lo retenido.</li>
</ul>
<p>Con esos ingresos, la renta afecta al global complementario (después del 30% de gastos presuntos) queda bajo el tramo exento de 13,5 UTA, por lo que no paga impuesto. La devolución de abril de 2028 sería de apenas unos <strong>$9.000</strong>. A cambio, Camila tendrá salud, licencias médicas, seguro de accidentes y ahorro previsional desde julio de 2028.</p>
</div>
<p>El ejemplo usa tasas de seguros de referencia de años recientes; los porcentajes exactos del año tributario 2028 los fijan la Superintendencia de Pensiones y el SII. La lección es estable: con la cobertura total y retenciones del 16%, la mayor parte de la retención se transforma en cotizaciones y la devolución deja de ser un ingreso extra con el que conviene contar.</p>`,
      },
      {
        id: 'tarifas-contratos-2027',
        title: 'Cómo ajustar tarifas y contratos al 16% sin perder ingreso',
        level: 2,
        html: `<p>El alza de retención pasa inadvertida en contratos pactados en bruto, porque el líquido baja solo. Tres prácticas evitan sorpresas en enero:</p>
<ol class="steps">
<li><strong>Define en el contrato si el monto es bruto o líquido.</strong> Un honorario "de $1.000.000" sin aclarar es la principal fuente de conflictos en enero.</li>
<li><strong>Actualiza tus tarifas por el factor 0,8475 ÷ 0,84.</strong> Para mantener el líquido de 2026, multiplica tu bruto anterior por 1,0089. Una tarifa de $35.000 brutos por hora pasa a $35.312.</li>
<li><strong>Agenda la próxima alza.</strong> En 2028 la retención sube un punto completo; el factor entre 2027 y 2028 será 0,84 ÷ 0,83, es decir, 1,2% más de bruto para el mismo líquido.</li>
</ol>
<p>Si trabajas a la vez con contrato y con boletas, recuerda que cada ingreso se trata por separado durante el año y se suman en la declaración anual. Para comparar ambos esquemas, revisa <a href="/blog/contrato-indefinido-plazo-fijo-honorarios-2026">contrato indefinido, plazo fijo u honorarios</a>.</p>`,
      },
      {
        id: 'revisar-retenciones-abril',
        title: 'Cómo revisar tus retenciones antes de la Operación Renta',
        level: 2,
        html: `<p>Las boletas emitidas en 2027 se liquidan recién en abril de 2028, pero conviene ordenar la información durante el año. El SII arma la propuesta de declaración con dos fuentes: tus propias boletas electrónicas y las declaraciones juradas que presentan en marzo las empresas que te retuvieron (la DJ 1879 para honorarios). Si un cliente retuvo el 16% pero no lo declaró ni lo enteró, esa retención no aparecerá en tu propuesta y tendrás menos crédito para cubrir cotizaciones e impuesto.</p>
<ol class="steps">
<li><strong>Cada mes:</strong> descarga el informe de boletas emitidas desde el menú de boletas de honorarios electrónicas y verifica que la retención figure como hecha por el receptor o por ti, según corresponda.</li>
<li><strong>Si eres tú quien retiene:</strong> confirma que el PPM quedó pagado en tu F29 del mes siguiente. Un F29 sin pagar no se convierte en crédito en abril.</li>
<li><strong>En marzo de 2028:</strong> revisa en el SII el detalle de retenciones informadas por terceros y compáralo con tu planilla. Las diferencias se aclaran con el cliente antes de declarar.</li>
<li><strong>En abril de 2028:</strong> antes de aceptar la propuesta, mira el bloque de cotizaciones para ver cuánto fue a salud, a pensión y a seguros. Si tienes otras rentas, como un sueldo, se suman a tus honorarios en el global complementario.</li>
</ol>
<p>Para anticipar el resultado de la declaración anual con tus montos, usa la <a href="/calculadoras/calculadora-operacion-renta">calculadora de Operación Renta</a>.</p>`,
      },
      {
        id: 'errores-frecuentes-honorarios',
        title: 'Errores frecuentes al calcular boletas en enero de 2027',
        level: 2,
        html: `<ul>
<li><strong>Usar la tasa del año del servicio:</strong> la tasa es la del año de emisión. Una boleta de enero de 2027 por un trabajo de diciembre lleva 16%.</li>
<li><strong>Calcular el bruto sumando el 16%:</strong> el bruto se obtiene dividiendo el líquido por 0,84, no multiplicándolo por 1,16.</li>
<li><strong>Olvidar el PPM cuando el cliente es persona natural:</strong> si nadie retiene, tú declaras el 16% en el F29 del mes siguiente.</li>
<li><strong>Contar con la devolución completa:</strong> si estás obligado a cotizar, casi toda la retención se destina a cotizaciones en abril.</li>
<li><strong>Corregir una boleta de 2026 emitiendo otra en 2027:</strong> la nueva queda con 16% y cambia el líquido acordado.</li>
<li><strong>Confundir honorarios con factura:</strong> si te constituiste como empresa o emites facturas exentas, no aplica la retención de honorarios; las reglas de esta guía son para personas naturales que emiten boletas de segunda categoría.</li>
<li><strong>Olvidar que el cliente también debe declarar:</strong> si una empresa retuvo pero no informó la retención, el crédito no aparecerá en tu propuesta de abril. Pide el certificado de retenciones cuando termine el año.</li>
</ul>
<p>Revisa los demás cambios que trae el primer mes del año en <a href="/mes/enero-2027">enero de 2027</a> y calcula cada boleta con la <a href="/calculadoras/calculadora-boleta-honorarios">calculadora de boleta de honorarios</a>.</p>`,
      },
    ],
  },

  // ============================================
  // GUÍA 4: Finiquito y sueldo líquido 2027
  // ============================================
  {
    slug: 'finiquito-y-sueldo-liquido-chile-2027',
    title: 'Finiquito y sueldo líquido 2027: cálculo con ejemplos',
    intent:
      '¿Cómo calcular un finiquito por necesidades de la empresa con mes de aviso, años de servicio con tope de 90 UF, feriado proporcional y descuento AFC, y cuánto queda de sueldo líquido en 2027 con AFP, salud e impuesto único?',
    description:
      'Calcula tu finiquito 2027: años de servicio con tope 90 UF, mes de aviso, feriado proporcional y descuento AFC, más sueldo líquido con AFP y salud.',
    category: 'laboral',
    categoryLabel: 'Laboral',
    keywords: [
      'calcular finiquito',
      'calculadora finiquito',
      'simulador de finiquito',
      'calcular mi finiquito',
      'calcular sueldo liquido',
      'sueldo liquido',
      'sueldo empresarial',
      'cual es el sueldo minimo',
    ],
    publishedAt: PUBLISHED,
    updatedAt: UPDATED,
    readingTime: 14,
    relatedCalculators: [
      'calculadora-finiquito',
      'calculadora-sueldo-liquido',
      'calculadora-vacaciones-proporcionales',
      'calculadora-indemnizacion-anos-servicio',
      'calculadora-seguro-cesantia',
      'calculadora-impuesto-segunda-categoria',
    ],
    relatedArticles: [
      'indemnizacion-anos-servicio-tope-90-uf-2026',
      'seguro-cesantia-finiquito-2026-afc',
      'sueldo-minimo-2027-reajuste-simular-liquido',
      'checklist-despues-despido-chile-2026',
    ],
    sources: [
      { label: 'BCN · Código del Trabajo (arts. 159 a 177)', url: 'https://www.bcn.cl/leychile/navegar?idNorma=207436' },
      { label: 'Dirección del Trabajo · Finiquito y término de contrato', url: 'https://www.dt.gob.cl/portal/1628/w3-propertyvalue-22104.html' },
      { label: 'BCN · Ley 19.728 sobre Seguro de Cesantía', url: 'https://www.bcn.cl/leychile/navegar?idNorma=184979' },
      { label: 'BCN · Ley 21.830 (ingreso mínimo 2026-2027)', url: 'https://www.bcn.cl/leychile/navegar?idNorma=1225354' },
      { label: 'Dirección del Trabajo · Ord. N° 307/28 sobre ingreso mínimo', url: 'https://www.dt.gob.cl/legislacion/1624/w3-article-129410.html' },
      { label: 'SII · Impuesto Único de Segunda Categoría', url: 'https://www.sii.cl/valores_y_fechas/impuesto_2da_categoria/impuesto2026.htm' },
      { label: 'Superintendencia de Pensiones · Topes imponibles', url: 'https://www.spensiones.cl/' },
    ],
    sections: [
      {
        id: 'que-incluye-finiquito',
        title: 'Qué incluye un finiquito y en qué plazo se paga',
        level: 2,
        html: `<p>El finiquito es el documento que cierra la relación laboral: indica la causal de término y los montos que el empleador paga por todos los conceptos pendientes. Según la causal, puede incluir:</p>
<ul>
<li><strong>Remuneraciones pendientes:</strong> los días trabajados del último mes, horas extra y comisiones devengadas.</li>
<li><strong>Feriado proporcional y feriado pendiente:</strong> las vacaciones no tomadas, que siempre se pagan, sea cual sea la causal.</li>
<li><strong>Indemnización sustitutiva del aviso previo:</strong> un mes de remuneración cuando el despido por necesidades de la empresa o desahucio no se avisó con 30 días de anticipación.</li>
<li><strong>Indemnización por años de servicio:</strong> 30 días de la última remuneración por cada año y fracción superior a seis meses, con tope de 90 UF por mes y de 11 años.</li>
<li><strong>Gratificación proporcional</strong> y otros beneficios pactados en el contrato.</li>
</ul>
<p>El ${ext('Código del Trabajo', 'https://www.bcn.cl/leychile/navegar?idNorma=207436')} obliga a otorgar y pagar el finiquito dentro de los <strong>10 días hábiles</strong> siguientes a la separación. Para tener poder liberatorio debe firmarse ante un ministro de fe (inspector del trabajo, notario u oficial del registro civil) o mediante el finiquito electrónico de la ${ext('Dirección del Trabajo', 'https://www.dt.gob.cl/portal/1628/w3-propertyvalue-22104.html')}. Si no estás de acuerdo con un monto, puedes firmar con reserva de derechos y reclamar después.</p>`,
      },
      {
        id: 'causales-que-pagan',
        title: 'Qué se paga según la causal de término',
        level: 2,
        html: `<div class="table-responsive"><table><thead><tr><th>Causal</th><th>Artículo</th><th>Mes de aviso</th><th>Años de servicio</th><th>Feriado proporcional</th></tr></thead><tbody>
<tr><td>Renuncia voluntaria</td><td>159 N° 2</td><td>No</td><td>No</td><td>Sí</td></tr>
<tr><td>Mutuo acuerdo</td><td>159 N° 1</td><td>No</td><td>Solo si se pacta</td><td>Sí</td></tr>
<tr><td>Vencimiento del plazo o término de la obra</td><td>159 N° 4 y 5</td><td>No</td><td>No</td><td>Sí</td></tr>
<tr><td>Necesidades de la empresa</td><td>161</td><td>Sí, si no hubo aviso de 30 días</td><td>Sí</td><td>Sí</td></tr>
<tr><td>Desahucio (cargos de confianza y casa particular)</td><td>161 inc. 2</td><td>Sí, si no hubo aviso</td><td>Según el caso</td><td>Sí</td></tr>
<tr><td>Despido disciplinario</td><td>160</td><td>No</td><td>No</td><td>Sí</td></tr>
</tbody></table></div>
<p>Si un despido por necesidades de la empresa resulta injustificado, el tribunal aumenta la indemnización por años de servicio en 30%; si la causal invocada fue del artículo 160 y no se acredita, el recargo puede llegar a 80% o 100%. El plazo para demandar es de 60 días hábiles desde la separación, que se suspende mientras se tramita un reclamo en la Inspección del Trabajo (con un máximo de 90 días hábiles).</p>`,
      },
      {
        id: 'ejemplo-finiquito-161',
        title: 'Ejemplo completo: despido por necesidades de la empresa al 31 de diciembre',
        level: 2,
        html: `<p>Andrea trabajó desde el 1 de marzo de 2021 con contrato indefinido. Gana un sueldo base de $1.200.000 y recibe mensualmente la gratificación legal con tope (4,75 ingresos mínimos al año): $219.115 al mes con el ingreso mínimo de $553.553. Su remuneración mensual es <strong>$1.419.115</strong>. La empresa la despide por necesidades de la empresa con fecha 31 de diciembre de 2026, sin aviso previo. Ya tomó todas sus vacaciones del período anterior.</p>
<div class="numeric-example">
<h3>Cálculo paso a paso</h3>
<ul>
<li><strong>Antigüedad:</strong> 5 años y 10 meses. La fracción supera seis meses, así que se pagan <strong>6 años</strong>.</li>
<li><strong>Indemnización por años de servicio:</strong> 6 × $1.419.115 = <strong>$8.514.690</strong>.</li>
<li><strong>Mes de aviso:</strong> <strong>$1.419.115</strong>.</li>
<li><strong>Feriado proporcional:</strong> 10 meses desde el último aniversario (1 de marzo) dan 15 ÷ 12 × 10 = 12,5 días hábiles. Contados desde el 1 de enero de 2027, que es feriado, y sumando sábados y domingos, equivalen a 19,5 días corridos. Valor diario: $1.419.115 ÷ 30 = $47.304. Total: <strong>$922.425</strong>.</li>
<li><strong>Subtotal bruto del finiquito:</strong> $10.856.230.</li>
<li><strong>Descuento por aporte del empleador al seguro de cesantía:</strong> cerca de 70 meses × 1,6% × $1.419.115 = <strong>$1.589.409</strong> (sin rentabilidad).</li>
<li><strong>Pago neto del empleador:</strong> alrededor de <strong>$9.266.821</strong>, más los días trabajados de diciembre que no se hubieran pagado.</li>
</ul>
</div>
<p>La indemnización por años de servicio y la sustitutiva del aviso no son imponibles ni tributables. El feriado proporcional sí es remuneración y paga cotizaciones. Puedes reproducir el cálculo con tus fechas en la <a href="/calculadoras/calculadora-finiquito">calculadora de finiquito</a>.</p>`,
      },
      {
        id: 'tope-90-uf-11-anos',
        title: 'Tope de 90 UF y de 11 años: cuándo se aplican',
        level: 2,
        html: `<p>El artículo 172 del Código del Trabajo limita la base de cálculo de las indemnizaciones a <strong>90 UF</strong> por mes. Con la UF del 19 de diciembre de 2026 ($41.582,10), el tope equivale a <strong>$3.742.389</strong>. Además, la indemnización por años de servicio tiene un máximo de 330 días (11 años) para contratos iniciados después del 14 de agosto de 1981, salvo que el contrato o un convenio colectivo pacte algo mejor.</p>
<div class="numeric-example">
<h3>Ejemplo con remuneración sobre el tope</h3>
<p>Rodrigo gana $4.500.000 mensuales y tiene 8 años de antigüedad. Sin tope, su indemnización sería 8 × $4.500.000 = $36.000.000. Con el tope de 90 UF, se calcula 8 × $3.742.389 = <strong>$29.939.112</strong>: $6.060.888 menos. El mes de aviso también se paga con base topada.</p>
</div>
<p>La UF cambia todos los días, así que el tope se calcula con el valor de la fecha de término. Si quieres profundizar en esta regla y sus excepciones, revisa <a href="/blog/indemnizacion-anos-servicio-tope-90-uf-2026">indemnización por años de servicio y tope de 90 UF</a> o usa la <a href="/calculadoras/calculadora-indemnizacion-anos-servicio">calculadora de indemnización por años de servicio</a>.</p>`,
      },
      {
        id: 'descuento-afc-cesantia',
        title: 'El descuento del seguro de cesantía: por qué tu finiquito baja y qué recuperas',
        level: 2,
        html: `<p>Cuando el despido es por necesidades de la empresa, el artículo 13 de la ${ext('Ley 19.728', 'https://www.bcn.cl/leychile/navegar?idNorma=184979')} permite al empleador descontar de la indemnización por años de servicio lo que aportó a tu <strong>Cuenta Individual de Cesantía</strong> (1,6% de la remuneración imponible en contratos indefinidos) más su rentabilidad. El aporte al Fondo de Cesantía Solidario (0,8%) no se descuenta.</p>
<p>Ese dinero no se pierde: está en tu cuenta de la AFC y lo retiras al solicitar el seguro de cesantía. En la práctica, el finiquito baja, pero tu primer giro de la AFC sube en una cantidad parecida. Si el tribunal declara injustificado el despido, la jurisprudencia de la Corte Suprema ha ordenado restituir el descuento, por lo que conviene revisarlo con asesoría si vas a demandar.</p>
<aside class="callout callout--info"><strong>Para cobrar la AFC:</strong> necesitas el finiquito o la carta de despido y, para el Fondo Solidario, inscribirte en la Bolsa Nacional de Empleo. Simula los giros en la <a href="/calculadoras/calculadora-seguro-cesantia">calculadora de seguro de cesantía</a>.</aside>`,
      },
      {
        id: 'feriado-proporcional-conteo',
        title: 'Feriado proporcional: por qué los días hábiles se convierten en corridos',
        level: 2,
        html: `<p>Cada año trabajado da derecho a 15 días hábiles de vacaciones, es decir, 1,25 días por mes. Al terminar el contrato, los días acumulados se pagan como feriado proporcional, pero no se multiplican directamente por el valor diario: la Dirección del Trabajo indica que se cuentan como si las vacaciones empezaran el día siguiente al término y se agregan los sábados, domingos y feriados que caigan en ese período.</p>
<p>Por eso el mismo saldo de días vale distinto según la fecha. En el ejemplo de Andrea, los 12,5 días hábiles contados desde el viernes 1 de enero de 2027 (feriado) se extienden hasta el miércoles 20 de enero e incluyen tres fines de semana: se pagan 19,5 días corridos. Un término el lunes 15 de marzo, sin feriados en las dos semanas siguientes, habría convertido los mismos días en solo 16,5 días corridos.</p>
<p>Si además tenías días de feriado de años anteriores sin tomar, se suman al proporcional. La <a href="/calculadoras/calculadora-vacaciones-proporcionales">calculadora de vacaciones proporcionales</a> hace la conversión con el calendario de feriados de 2027.</p>`,
      },
      {
        id: 'sueldo-liquido-2027-descuentos',
        title: 'Sueldo líquido 2027: los cuatro descuentos legales',
        level: 2,
        html: `<p>El sueldo líquido es lo que queda del bruto imponible después de cuatro descuentos obligatorios. En 2027 se calculan igual que en 2026:</p>
<ol class="steps">
<li><strong>AFP:</strong> 10% para tu cuenta de pensión más la comisión de tu AFP. En diciembre de 2026 las comisiones iban desde 0,46% (Uno) hasta 1,45% (ProVida).</li>
<li><strong>Salud:</strong> 7% para Fonasa, o el valor de tu plan de Isapre con un mínimo de 7%.</li>
<li><strong>Seguro de cesantía:</strong> 0,6% en contratos indefinidos; 0% en contratos a plazo fijo o por obra, donde el empleador paga el 3%.</li>
<li><strong>Impuesto único de segunda categoría:</strong> se aplica sobre la renta tributable (bruto menos AFP, salud y cesantía) según tramos en UTM. Con la UTM de diciembre de 2026 ($72.802), el tramo exento llega hasta $982.827.</li>
</ol>
<p>Las cotizaciones de cargo del empleador que creó la reforma de pensiones no se descuentan de tu sueldo: aumentan el costo de contratar, no reducen tu líquido. Los descuentos de AFP y salud se calculan con un tope imponible de 90 UF mensuales en 2026; el de cesantía, con un tope de 135,2 UF.</p>`,
      },
      {
        id: 'tabla-sueldo-liquido-2027',
        title: 'Tabla de sueldo líquido 2027 por tramo de sueldo bruto',
        level: 2,
        html: `<p>Esta tabla usa contrato indefinido, Fonasa y la UTM de diciembre de 2026. Compara la AFP más barata (Uno, 10,46%) con una de comisión intermedia (Habitat, 11,27%).</p>
<div class="table-responsive"><table><thead><tr><th>Bruto imponible</th><th>Impuesto único (AFP Uno)</th><th>Líquido AFP Uno</th><th>Líquido AFP Habitat</th></tr></thead><tbody>
<tr><td>$553.553 (sueldo mínimo)</td><td>$0</td><td>$453.581</td><td>$449.098</td></tr>
<tr><td>$800.000</td><td>$0</td><td>$655.520</td><td>$649.040</td></tr>
<tr><td>$1.000.000</td><td>$0</td><td>$819.400</td><td>$811.300</td></tr>
<tr><td>$1.500.000</td><td>$9.851</td><td>$1.219.249</td><td>$1.207.585</td></tr>
<tr><td>$2.000.000</td><td>$26.239</td><td>$1.612.561</td><td>$1.597.009</td></tr>
<tr><td>$2.500.000</td><td>$42.627</td><td>$2.005.873</td><td>$1.986.433</td></tr>
<tr><td>$3.500.000</td><td>$102.757</td><td>$2.765.143</td><td>$2.739.061</td></tr>
</tbody></table></div>
<p>La diferencia de comisión entre AFP pesa más de lo que parece: con un bruto de $2.000.000 son $15.552 al mes, más de $186.000 al año. La UTM de enero de 2027 se reajusta con el IPC, por lo que el impuesto puede variar unos pesos respecto de esta tabla. Calcula tu caso exacto en la <a href="/calculadoras/calculadora-sueldo-liquido">calculadora de sueldo líquido</a>.</p>`,
      },
      {
        id: 'sueldo-minimo-enero-2027',
        title: 'Cuál es el sueldo mínimo en enero de 2027 y cuándo se conoce el monto',
        level: 2,
        html: `<p>Durante todo diciembre de 2026 rige un ingreso mínimo mensual de <strong>$553.553</strong> para quienes tienen entre 18 y 65 años. Es el monto que la ${ext('Ley 21.830', 'https://www.bcn.cl/leychile/navegar?idNorma=1225354')} fijó en mayo de 2026. Esa ley no deja el valor congelado: ordena actualizarlo al empezar 2027 con la inflación acumulada de mayo a diciembre de 2026, y le da a Hacienda plazo hasta el viernes <strong>15 de enero de 2027</strong> para publicar el decreto con las nuevas cifras.</p>
<p>El INE publica el IPC de diciembre en los primeros días de enero, así que nadie puede dar hoy el monto exacto. Un cálculo propio con el IPC conocido hasta noviembre da cerca de $566.000 si diciembre marca 0%; tómalo como orden de magnitud, no como cifra oficial. Lo importante para las liquidaciones es que el nuevo valor se aplica a todo enero, aunque el decreto aparezca a mediados de mes: si tu empleador paga antes con el monto antiguo, queda debiendo la diferencia.</p>
<p>El decreto también actualiza, en igual porcentaje, el ingreso mínimo de quienes tienen menos de 18 o más de 65 años ($412.938 antes del ajuste) y el monto que se usa para fines no remuneracionales ($356.815), como explica el ${ext('Ord. N° 307/28 de la Dirección del Trabajo', 'https://www.dt.gob.cl/legislacion/1624/w3-article-129410.html')}. Para julio de 2027 la ley anticipa otro proyecto de reajuste. Como el tope de la gratificación legal se calcula sobre el ingreso mínimo, el ejemplo de finiquito de esta guía cambiará unos pesos cuando se conozca el decreto.</p>`,
      },
      {
        id: 'sueldo-empresarial-socios',
        title: 'Sueldo empresarial: cuándo el socio de una pyme puede pagarse un sueldo',
        level: 2,
        html: `<p>El <strong>sueldo empresarial</strong> es la remuneración que una sociedad paga a un socio, accionista o dueño que trabaja efectivamente en ella. La Ley sobre Impuesto a la Renta permite rebajarlo como gasto de la empresa siempre que se cumplan tres condiciones: que el socio trabaje en forma permanente en el negocio, que el monto sea razonable frente a lo que se pagaría a un tercero por la misma función, y que se paguen las cotizaciones y el impuesto único como cualquier remuneración.</p>
<p>Para el socio, el sueldo empresarial funciona como un sueldo normal: tiene liquidación, cotiza para pensión y salud y genera derecho a licencias médicas. Para la empresa, reduce la base del impuesto de primera categoría. Por eso el SII revisa que no sea un retiro disfrazado: un sueldo de $15 millones en una pyme con ventas modestas probablemente será objetado.</p>
<div class="numeric-example">
<h3>Ejemplo de sueldo empresarial de $1.800.000</h3>
<p>Con AFP Uno y Fonasa, los descuentos del socio son $188.280 de AFP, $126.000 de salud y $10.800 de cesantía si tiene contrato indefinido. La renta tributable de $1.474.920 paga cerca de $19.700 de impuesto único con la UTM de diciembre de 2026, y el líquido queda en unos $1.455.200. La empresa rebaja como gasto los $1.800.000 más sus cotizaciones de cargo del empleador.</p>
</div>
<p>Si además retiras utilidades, esos retiros tributan en el global complementario con los créditos que correspondan según el régimen de la empresa. Conviene definir el sueldo empresarial con el contador al inicio del año y documentarlo en un contrato.</p>`,
      },
      {
        id: 'checklist-termino-contrato-2027',
        title: 'Checklist al recibir un finiquito en enero de 2027',
        level: 2,
        html: `<ol class="steps">
<li><strong>Revisa la causal y la fecha:</strong> la carta de despido debe indicar la causal, los hechos y el estado de las cotizaciones.</li>
<li><strong>Verifica la base de cálculo:</strong> sueldo base, gratificación mensual y asignaciones fijas forman parte de la última remuneración; las variables se promedian.</li>
<li><strong>Confirma años, tope de 90 UF y mes de aviso:</strong> si no hubo aviso de 30 días, debe aparecer la indemnización sustitutiva.</li>
<li><strong>Cuenta tus días de feriado:</strong> exige la conversión a días corridos desde el día siguiente al término.</li>
<li><strong>Controla el descuento AFC:</strong> solo procede en despidos por necesidades de la empresa y solo por el aporte del empleador a tu cuenta individual.</li>
<li><strong>Firma ante ministro de fe o en línea:</strong> si discrepas, agrega reserva de derechos y anota el plazo de 60 días hábiles para demandar.</li>
<li><strong>Solicita el seguro de cesantía:</strong> con el finiquito en mano, pide los giros en la AFC.</li>
</ol>
<p>Antes de firmar, simula el resultado en la <a href="/calculadoras/calculadora-finiquito">calculadora de finiquito</a> y revisa la <a href="/guias/finiquito-laboral-chile">guía completa de finiquito laboral</a>.</p>`,
      },
    ],
  },
];
