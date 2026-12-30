// ============================================
// Q1 2027 — Ola 1: 5 artículos
// 1. puntajes-de-corte-uc-2027-medicina-derecho-ingenieria (educacion)
// 2. puntajes-de-corte-universidad-de-chile-2027-aranceles (educacion)
// 3. rebaja-peaje-troncal-quillota-autopista-central-2027 (vehiculos)
// 4. reajuste-sector-publico-2027-bono-termino-conflicto (laboral)
// 5. cuentas-de-luz-enero-2027-regiones-baja-sube (hogar)
// Fecha editorial: 2026-12-19. Puntajes de corte: Admisión 2026 (último
// matriculado vía regular, DEMRE), usados como referencia para postular en
// enero de 2027. Montos fijos porque cada uno está anclado a un documento
// oficial con fecha.
// ============================================

import type { Article } from './articles';
import { extLink } from './ext-link';

const FECHA = '2026-12-19';

const ext = extLink;

/** Ley 21.866, reajuste del sector público. Diario Oficial del 24-12-2026, CVE 2924757. */
const LEY_21866 =
  'https://www.diariooficial.interior.gob.cl/publicaciones/2026/12/24/44632-B/01/2924757.pdf';

export const ARTICULOS_Q1_2027_OLA1: Article[] = [
  // ============================================
  // ARTÍCULO 1: Puntajes de corte UC 2027
  // ============================================
  {
    slug: 'puntajes-de-corte-uc-2027-medicina-derecho-ingenieria',
    title: 'Puntajes de corte UC 2027: cuánto necesitas en Medicina, Derecho, Ingeniería y Psicología',
    seoTitle: 'Puntajes de corte UC 2027: Medicina, Derecho e Ingeniería',
    description:
      'Puntajes de corte UC para postular en enero de 2027: último matriculado en Medicina, Derecho, Ingeniería y Psicología, ponderaciones y Talento e Inclusión.',
    date: FECHA,
    updatedAt: FECHA,
    category: 'educacion',
    readingTime: 10,
    keywords: [
      'puntajes de corte uc',
      'puntaje de corte uc 2027',
      'simulador puntaje uc',
      'medicina uc puntaje',
      'derecho uc puntaje de corte',
      'psicologia uc puntaje',
      'talento e inclusion uc',
    ],
    relatedCalculators: [
      'calculadora-puntaje-ponderado-paes',
      'calculadora-puntaje-nem-ranking',
      'calculadora-becas-gratuidad',
    ],
    relatedGuia: 'resultados-paes-2027-postulacion-matriculas',
    disclaimerOrganismo: 'el DEMRE y la Dirección de Admisión de la Pontificia Universidad Católica de Chile',
    sources: [
      { label: 'DEMRE · Oferta Definitiva de Carreras, Vacantes y Ponderaciones 2027', url: 'https://demre.cl/publicaciones/2027/2027-26-09-24-oferta-carreras-vacantes-ponderaciones-p2027' },
      { label: 'DEMRE · Calendario del Proceso de Admisión 2027', url: 'https://demre.cl/calendario/calendario-proceso-2027' },
      { label: 'Admisión UC · Talento e Inclusión', url: 'https://admision.uc.cl/vias-de-admision/talento-e-inclusion/' },
      { label: 'Admisión UC · Admisión equidad', url: 'https://admision.uc.cl/tipo_admision/admision-equidad/' },
      { label: 'DEMRE · Puntajes vigentes para postular', url: 'https://demre.cl/paes/postulacion/como-postulo-a-una-universidad/postula-puntajes-vigentes' },
    ],
    faq: [
      {
        question: '¿Cuál fue el puntaje de corte de Medicina en la UC?',
        answer:
          'En la Admisión 2026 el último matriculado por vía regular en Medicina UC entró con 958,35 puntos ponderados. Es el corte más alto de la universidad y sirve como referencia para la postulación de enero de 2027, aunque el valor final de este año dependerá de los postulantes y las vacantes.',
      },
      {
        question: '¿Qué pruebas pondera Derecho en la UC?',
        answer:
          'Derecho UC pondera NEM 20%, Ranking 20%, Competencia Lectora 25%, Matemática M1 10% e Historia y Ciencias Sociales 25%. No acepta Ciencias como electiva en ese 25%, por lo que la prueba de Historia es clave. El último matriculado regular de 2026 entró con 871,9 puntos.',
      },
      {
        question: '¿Existe un simulador de puntaje UC?',
        answer:
          'El simulador oficial de postulaciones del DEMRE cerró el 15 de diciembre de 2026. Para calcular tu ponderado en carreras UC puedes usar la calculadora de puntaje ponderado PAES de CalculaChile con las ponderaciones de la Oferta Definitiva 2027 y compararlo con los cortes de 2026.',
      },
      {
        question: '¿Todavía puedo postular por Talento e Inclusión UC para 2027?',
        answer:
          'No. La postulación a Talento e Inclusión para la Admisión 2027 se realizó entre el 1 de julio y el 22 de octubre de 2026. Quienes postularon deben igualmente rendir la PAES y seguir el calendario centralizado de enero. Los cupos Mujeres en Ciencias y Hombres en Salud se postulan del 4 al 7 de enero de 2027.',
      },
      {
        question: '¿El puntaje de corte 2026 asegura quedar en 2027?',
        answer:
          'No. El puntaje de corte es el ponderado del último estudiante matriculado en el proceso anterior. Cambia cada año según la cantidad de postulantes con puntajes altos, las vacantes y el orden de preferencias. Conviene postular con margen y ordenar las carreras por preferencia real.',
      },
    ],
    content: `<p>La Pontificia Universidad Católica de Chile concentra varios de los puntajes de corte más altos del Sistema de Acceso. Antes de que se publiquen los resultados de la PAES Regular el lunes 4 de enero de 2027 a las 08:00, la referencia más útil para estimar tus posibilidades son los ponderados del <strong>último matriculado por vía regular en la Admisión 2026</strong>. Este artículo los ordena por carrera, explica qué pruebas pesan en cada una y muestra con perfiles concretos cuánto falta o sobra para entrar.</p>

<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">i</span><div class="callout__body"><strong>Cómo leer las cifras:</strong> los cortes de esta página corresponden al proceso de admisión anterior. En la postulación de enero de 2027 el corte real puede subir o bajar según cuántas personas postulen con puntajes altos y cuántas vacantes ofrezca cada carrera en la ${ext('https://demre.cl/publicaciones/2027/2027-26-09-24-oferta-carreras-vacantes-ponderaciones-p2027', 'Oferta Definitiva del DEMRE')}.</div></aside>

<h2>Puntajes de corte UC: tabla de referencia para enero de 2027</h2>
<p>Estos son los ponderados con que entró el último estudiante matriculado en carreras UC de alta demanda durante la Admisión 2026:</p>
<div class="table-responsive"><table><thead><tr><th>Carrera UC</th><th>Último matriculado 2026</th><th>Pruebas con más peso</th></tr></thead><tbody>
<tr><td>Medicina</td><td>958,35</td><td>Ciencias 25%, NEM y Ranking 20% cada uno</td></tr>
<tr><td>Química y Farmacia</td><td>905,1</td><td>Ciencias y Matemática</td></tr>
<tr><td>Ingeniería</td><td>898,1</td><td>M1 25%, Ciencias 15%, M2 10%</td></tr>
<tr><td>Derecho</td><td>871,9</td><td>Competencia Lectora e Historia, 25% cada una</td></tr>
<tr><td>Psicología</td><td>871,65</td><td>NEM y Ranking 25% cada uno</td></tr>
<tr><td>Ingeniería Comercial</td><td>870,1</td><td>M1 30% y M2 10%</td></tr>
<tr><td>Arquitectura</td><td>855,2</td><td>Varía según ponderación de la carrera</td></tr>
<tr><td>Enfermería</td><td>831,25</td><td>Ciencias y notas</td></tr>
<tr><td>Medicina Veterinaria</td><td>826,8</td><td>Ciencias y notas</td></tr>
<tr><td>Periodismo, Dirección Audiovisual y Publicidad</td><td>816,3</td><td>Competencia Lectora e Historia</td></tr>
</tbody></table></div>
<p>La distancia entre Medicina y el resto es enorme: 53 puntos sobre Química y Farmacia y 60 sobre Ingeniería. En la parte media de la tabla, en cambio, cinco carreras quedan dentro de un rango de 17 puntos, así que pequeñas diferencias en una prueba cambian por completo cuál de ellas está a tu alcance. Puedes revisar el listado completo en la página de <a href="/puntajes-de-corte/pontificia-universidad-catolica-de-chile">puntajes de corte de la UC</a>.</p>

<h2>Ponderaciones UC 2027: por qué el mismo puntaje rinde distinto</h2>
<p>El ponderado se calcula multiplicando cada puntaje por su porcentaje. Las ponderaciones que publica la UC para la Admisión 2027 explican buena parte de las diferencias entre carreras:</p>
<div class="table-responsive"><table><thead><tr><th>Carrera UC</th><th>NEM</th><th>Ranking</th><th>C. Lectora</th><th>M1</th><th>Historia</th><th>Ciencias</th><th>M2</th></tr></thead><tbody>
<tr><td>Medicina</td><td>20%</td><td>20%</td><td>15%</td><td>20%</td><td>—</td><td>25%</td><td>—</td></tr>
<tr><td>Ingeniería</td><td>20%</td><td>20%</td><td>10%</td><td>25%</td><td>—</td><td>15%</td><td>10%</td></tr>
<tr><td>Ingeniería Comercial</td><td>20%</td><td>20%</td><td>10%</td><td>30%</td><td>10%</td><td>10%</td><td>10%</td></tr>
<tr><td>Derecho</td><td>20%</td><td>20%</td><td>25%</td><td>10%</td><td>25%</td><td>—</td><td>—</td></tr>
<tr><td>Psicología</td><td>25%</td><td>25%</td><td>10%</td><td>20%</td><td>20%</td><td>20%</td><td>—</td></tr>
</tbody></table></div>
<p>Cuando una carrera muestra porcentaje en Historia y en Ciencias, se trata de la electiva: el sistema usa la que tenga mayor puntaje, no ambas. Así, en Psicología UC la electiva pesa 20% y puede ser cualquiera de las dos; en Ingeniería Comercial pesa 10%. Medicina e Ingeniería exigen Ciencias, y Derecho exige Historia.</p>
<p>Dos rasgos destacan. Psicología es la carrera UC que más pesa las notas: NEM y Ranking suman 50%, de modo que un estudiante con buen promedio y posición destacada en su colegio parte con una ventaja que difícilmente se compensa en la PAES. Ingeniería Comercial, en cambio, pone 40% entre M1 y M2: un puntaje alto en matemáticas rinde ahí más que en cualquier otra carrera de la lista.</p>

<h2>Cuatro perfiles calculados contra los cortes UC</h2>
<p>Para aterrizar las cifras, aplicamos las ponderaciones a perfiles realistas. Los puntajes NEM se obtienen de la tabla oficial de transformación del DEMRE; los demás son puntajes PAES posibles en la escala de 100 a 1.000.</p>
<div class="numeric-example">
<h3>Perfil científico que apunta a Medicina</h3>
<p>Ciencias 920, M1 900 y Lectora 850, con un promedio de 6,8 (NEM 942) y Ranking 980. En Medicina UC obtiene 188,4 + 196 + 127,5 + 180 + 230 = <strong>921,9 puntos</strong>, 36,45 bajo el corte de 958,35. Para alcanzarlo con notas máximas (NEM y Ranking en 1.000) necesitaría, por ejemplo, Lectora 900, M1 950 y Ciencias 960: 200 + 200 + 135 + 190 + 240 = 965 puntos. En la práctica, Medicina UC exige un perfil casi perfecto en todos los factores.</p>
</div>
<div class="numeric-example">
<h3>Perfil humanista que apunta a Derecho</h3>
<p>Lectora 880 e Historia 850, pero M1 de solo 700; promedio 6,5 (NEM 856) y Ranking 900. En Derecho UC obtiene 171,2 + 180 + 220 + 70 + 212,5 = <strong>853,7 puntos</strong>, 18,2 bajo el corte de 871,9. Subir Historia a 920 agregaría 17,5 puntos y lo dejaría a menos de un punto: en esta carrera, la prueba electiva vale tanto como Lectora.</p>
</div>
<div class="numeric-example">
<h3>Perfil matemático que duda entre Ingeniería e Ingeniería Comercial</h3>
<p>Fuerte en matemáticas: M1 930 y M2 860, con Ciencias 850, Lectora 780, NEM 913 y Ranking 950. En Ingeniería UC alcanza <strong>896,6</strong>, apenas 1,5 bajo el corte de 898,1. En Ingeniería Comercial UC llega a 182,6 + 190 + 78 + 279 + 85 + 86 = <strong>900,6</strong>, unos 30 puntos sobre el corte de 870,1. Con este perfil, Ingeniería es una preferencia aspiracional y Comercial una opción realista; ponerlas en ese orden no tiene costo, porque el sistema siempre intenta primero la carrera de arriba.</p>
</div>
<div class="numeric-example">
<h3>Perfil equilibrado que apunta a Psicología</h3>
<p>NEM 856, Ranking 920, Competencia Lectora 860, M1 780, Historia 840 y Ciencias 760. Psicología UC usa la mejor electiva (Historia): 214 + 230 + 86 + 156 + 168 = <strong>854 puntos</strong>, 17,65 bajo el corte de 871,65. Como el 50% depende de las notas, este estudiante tiene poco margen de mejora en la PAES y conviene que incluya alternativas con cortes más bajos en su lista.</p>
</div>
<p>Haz el mismo ejercicio con tus puntajes en la <a href="/calculadoras/calculadora-puntaje-ponderado-paes">calculadora de puntaje ponderado PAES</a>. Si aún no tienes el NEM o el Ranking, estímalos antes con la <a href="/calculadoras/calculadora-puntaje-nem-ranking">calculadora de NEM y Ranking</a>.</p>

<h2>Simulador de puntaje UC: qué usar ahora que cerró el del DEMRE</h2>
<p>Muchas búsquedas piden un "simulador de puntaje UC". El simulador oficial de postulaciones del DEMRE, que permitía probar listas de preferencias con puntajes ficticios, cerró el 15 de diciembre de 2026. Desde ese día y hasta la publicación de resultados, la forma de simular es calcular el ponderado por tu cuenta con las ponderaciones de la Oferta Definitiva. A partir del 4 de enero, el propio portal de postulación muestra tu ponderado en cada carrera a medida que la agregas a la lista.</p>
<p>Al simular, ten en cuenta tres detalles. Primero, si rendiste la PAES más de una vez, se usa automáticamente tu resultado más alto en cada prueba dentro de los procesos vigentes (Invierno y Regular de 2025 y 2026). Segundo, la habilitación exige que Lectora y M1 promedien al menos 458 puntos, salvo que estés en el décimo superior de notas de tu generación. Tercero, Ingeniería e Ingeniería Comercial UC exigen M2: sin ella no puedes postular a esas carreras, aunque tu ponderado sin M2 parezca alto.</p>

<h2>Talento e Inclusión UC y otras vías de equidad para 2027</h2>
<p>La UC reserva cupos adicionales para estudiantes de contextos menos favorecidos a través de ${ext('https://admision.uc.cl/vias-de-admision/talento-e-inclusion/', 'Talento e Inclusión')}. Para la Admisión 2027 los requisitos fueron egresar de un colegio municipal, de servicio local o particular subvencionado; pertenecer al 15% superior de la promoción según las notas de 1.º a 3.º medio, o haber completado los programas PENTA UC o el Taller de Razonamiento Matemático; tener una calificación socioeconómica hasta el octavo decil del RSH; postular a un máximo de dos carreras y rendir la PAES. La ampliación del 10% al 15% superior fue uno de los cambios de este año.</p>
<p>Los puntajes mínimos de esta vía son más bajos que el corte regular. Algunos ejemplos publicados para 2027:</p>
<ul>
<li><strong>Ingeniería Civil:</strong> 50 vacantes, ponderado mínimo de 800 puntos y M2 de al menos 530.</li>
<li><strong>Ingeniería Comercial:</strong> 23 vacantes, ponderado mínimo de 770 y M2 de al menos 400.</li>
<li><strong>Derecho:</strong> 14 vacantes, ponderado mínimo de 765.</li>
<li><strong>Medicina:</strong> exige además una entrevista, programada entre el 11 y el 16 de diciembre de 2026.</li>
</ul>
<p>La postulación a Talento e Inclusión cerró el 22 de octubre de 2026, así que para este proceso ya no es posible inscribirse. Sí quedan dos ventanas en enero: los <strong>cupos Mujeres en Ciencias y Hombres en Salud</strong>, que se postulan del 4 al 7 de enero de 2027, en paralelo a la postulación centralizada. A eso se suman los cupos supernumerarios BEA, pensados para quienes egresan entre los mejores de su liceo, y los cupos PACE, hasta cinco por carrera, para egresados de liceos del programa. La UC reporta que las vías de equidad han aumentado la presencia de mujeres en carreras de ingeniería: en su escuela de Ingeniería, el 46% de los matriculados por Talento e Inclusión son mujeres.</p>

<h2>Cómo usar los cortes UC al armar tus 20 preferencias</h2>
<ol class="steps">
<li><strong>Calcula tu ponderado en cada carrera UC que te interese</strong> el mismo 4 de enero, con tus puntajes reales.</li>
<li><strong>Clasifica cada carrera</strong> según la distancia con el corte 2026: aspiracional si estás hasta 15 puntos bajo, realista si estás entre 0 y 20 puntos sobre, segura si tienes más de 30 de holgura.</li>
<li><strong>Ordena por preferencia verdadera</strong>, no por probabilidad. Si quedas seleccionado en tu preferencia 5, las preferencias 1 a 4 quedan en lista de espera y las 6 a 20 se eliminan.</li>
<li><strong>Incluye alternativas fuera de la UC</strong> con perfiles de ponderación parecidos. Un estudiante fuerte en notas puede comparar Psicología UC con la de otras universidades que pesen más la Competencia Lectora.</li>
<li><strong>Deja confirmada la lista antes de las 13:00 del jueves 7 de enero</strong>; el comprobante llega por correo.</li>
</ol>
<p>Los resultados de selección se publican el lunes 18 de enero a las 12:00 y la matrícula en primera etapa corre del 19 al 21 de enero. Si te interesa comparar con la otra gran universidad de Santiago, revisa los <a href="/blog/puntajes-de-corte-universidad-de-chile-2027-aranceles">puntajes de corte y aranceles de la Universidad de Chile</a>.</p>

<h2>Arancel y financiamiento en la UC</h2>
<p>La UC está adscrita a gratuidad, por lo que estudiantes del 60% de menores ingresos que la obtengan no pagan arancel ni matrícula durante la duración nominal de la carrera. Para quienes no califican, el arancel real de las carreras de alta demanda supera con holgura el arancel de referencia que usa el Estado para becas y CAE, y esa brecha la cubre la familia o un crédito adicional. Revisa cuánto podría ser en tu caso con la <a href="/calculadoras/calculadora-becas-gratuidad">calculadora de becas y gratuidad</a>.</p>
<p>Para el calendario completo de resultados, postulación, listas de espera y matrícula, profundiza en nuestra <a href="/guias/resultados-paes-2027-postulacion-matriculas">guía de resultados PAES 2027, postulación y matrícula</a>.</p>`,
  },

  // ============================================
  // ARTÍCULO 2: Puntajes de corte U. de Chile 2027 y aranceles
  // ============================================
  {
    slug: 'puntajes-de-corte-universidad-de-chile-2027-aranceles',
    title: 'Puntaje de corte Universidad de Chile 2027: carreras, aranceles y cómo pagar la matrícula',
    seoTitle: 'Puntaje de corte U. de Chile 2027 y aranceles',
    description:
      'Puntajes de corte de la Universidad de Chile para postular en 2027, aranceles por carrera, matrícula de $227.400 y formas de pago del arancel.',
    date: FECHA,
    updatedAt: FECHA,
    category: 'educacion',
    readingTime: 10,
    keywords: [
      'puntaje corte universidad de chile',
      'puntaje de corte u de chile 2027',
      'aranceles universidad de chile',
      'pago arancel universidad de chile',
      'arancel medicina universidad de chile',
      'matricula universidad de chile 2027',
    ],
    relatedCalculators: [
      'calculadora-puntaje-ponderado-paes',
      'calculadora-credito-cae',
      'calculadora-becas-gratuidad',
    ],
    relatedGuia: 'aranceles-carreras-universitarias-chile-2027',
    disclaimerOrganismo: 'el DEMRE y la Universidad de Chile',
    sources: [
      { label: 'Universidad de Chile · Aranceles 2027 para estudiantes nuevos', url: 'https://uchile.cl/admision-y-matriculas/aranceles-y-credito/aranceles/estudiantes-nuevos' },
      { label: 'Universidad de Chile · Modalidades y medios de pago', url: 'https://uchile.cl/admision-y-matriculas/aranceles-y-credito/aranceles/pago-en-linea-de-aranceles/modalidades-y-medios-de-pago' },
      { label: 'Universidad de Chile · Pago de aranceles en línea', url: 'https://pagoaranceles.uchile.cl/' },
      { label: 'DEMRE · Oferta Definitiva de Carreras 2027 (PDF)', url: 'https://demre.cl/publicaciones/pdf/2027-26-09-24-oferta-definitiva-carreras-p2027.pdf' },
      { label: 'Beneficios Estudiantiles · Aranceles de referencia', url: 'https://portal.beneficiosestudiantiles.cl/aranceles-de-referencia' },
    ],
    faq: [
      {
        question: '¿Cuál es el puntaje de corte de Medicina en la Universidad de Chile?',
        answer:
          'En la Admisión 2026 el último matriculado regular en Medicina de la Universidad de Chile entró con 930,4 puntos ponderados. La carrera pondera Ciencias al 35%, NEM al 10% y Ranking al 20%.',
      },
      {
        question: '¿Cuánto cuesta el arancel de la Universidad de Chile en 2027?',
        answer:
          'Depende de la carrera. Para estudiantes nuevos de 2027, Medicina cuesta $10.604.500 al año, Ingeniería y Ciencias $9.738.700, Derecho $7.800.000 y Psicología $6.041.200. A eso se suma el derecho básico de matrícula de $227.400.',
      },
      {
        question: '¿Cómo se paga el arancel de la Universidad de Chile?',
        answer:
          'Hay dos modalidades: al contado en una cuota, con 5% de descuento si se paga durante el proceso de matrícula, o en 10 cuotas de marzo a diciembre, firmando un pagaré o mandato único con aval. Se paga en pagoaranceles.uchile.cl con Servipag, WebPay o Santander, en Servipag presencial o con cargo automático PAC o PAT.',
      },
      {
        question: '¿Qué hago si espero gratuidad o una beca?',
        answer:
          'La universidad recomienda matricularse en plazo y elegir la modalidad en cuotas. Cuando el Mineduc asigna el beneficio, las cuotas se ajustan y lo pagado de más se devuelve o se abona. La asignación de becas y créditos suele conocerse en marzo.',
      },
      {
        question: '¿La Universidad de Chile exige puntaje ponderado mínimo en 2027?',
        answer:
          'Según la Oferta Definitiva 2027, la Universidad de Chile no exige un puntaje ponderado mínimo propio para postular. Se aplican los requisitos generales del sistema: 458 puntos promedio entre Competencia Lectora y M1 o pertenecer al 10% superior de la promoción, más las pruebas que exija cada carrera.',
      },
    ],
    content: `<p>La Universidad de Chile publica cada año sus aranceles antes de la matrícula, y el DEMRE entrega en la Oferta Definitiva las ponderaciones y vacantes de todas sus carreras. Con esos dos documentos y los puntajes de corte del proceso anterior, una familia puede responder antes del 4 de enero de 2027 las dos preguntas que más pesan: <strong>¿alcanza el puntaje?</strong> y <strong>¿cuánto costará cada año?</strong> Aquí reunimos ambas respuestas para las carreras con más demanda.</p>

<h2>Puntaje de corte Universidad de Chile: referencia para postular en 2027</h2>
<p>La tabla muestra, de mayor a menor, con cuántos puntos entró la última persona matriculada por admisión regular el año pasado. Funcionan como piso de referencia para la postulación del 4 al 7 de enero de 2027:</p>
<div class="table-responsive"><table><thead><tr><th>Carrera U. de Chile</th><th>Corte 2026 (último matriculado)</th><th>Arancel anual 2027</th></tr></thead><tbody>
<tr><td>Medicina</td><td>930,4</td><td>$10.604.500</td></tr>
<tr><td>Psicología</td><td>865,55</td><td>$6.041.200</td></tr>
<tr><td>Derecho</td><td>851,2</td><td>$7.800.000</td></tr>
<tr><td>Ingeniería y Ciencias, Plan Común</td><td>832,4</td><td>$9.738.700</td></tr>
<tr><td>Ingeniería Comercial</td><td>829,6</td><td>$8.923.900</td></tr>
<tr><td>Química y Farmacia</td><td>807,6</td><td>$7.025.000</td></tr>
<tr><td>Tecnología Médica</td><td>787,6</td><td>$7.793.200</td></tr>
<tr><td>Contador Auditor</td><td>775,55</td><td>$8.003.100</td></tr>
<tr><td>Medicina Veterinaria</td><td>770,95</td><td>$7.684.400</td></tr>
<tr><td>Obstetricia</td><td>725,75</td><td>$7.091.200</td></tr>
</tbody></table></div>
<p>La tabla deja ver algo que suele sorprender: el puntaje de corte y el arancel no siguen el mismo orden. Psicología tiene el segundo corte más alto de esta lista y uno de los aranceles más bajos, mientras Contador Auditor cuesta más que Derecho con un corte 75 puntos menor. El precio refleja el costo de impartir la carrera; el corte refleja cuántas personas con puntajes altos quieren estudiarla. El listado completo, carrera por carrera, está en nuestra sección de <a href="/puntajes-de-corte/universidad-de-chile">cortes de la Universidad de Chile</a>.</p>

<h2>Cómo pondera la Universidad de Chile y qué cambia frente a otras universidades</h2>
<p>Las ponderaciones de la Universidad de Chile para 2027 tienen un sello reconocible: en varias carreras el NEM pesa poco y el Ranking bastante, y la M2 entra con fuerza en ingeniería y negocios.</p>
<div class="table-responsive"><table><thead><tr><th>Carrera</th><th>NEM</th><th>Ranking</th><th>C. Lectora</th><th>M1</th><th>Historia</th><th>Ciencias</th><th>M2</th></tr></thead><tbody>
<tr><td>Medicina</td><td>10%</td><td>20%</td><td>15%</td><td>20%</td><td>—</td><td>35%</td><td>—</td></tr>
<tr><td>Ingeniería y Ciencias</td><td>10%</td><td>25%</td><td>10%</td><td>20%</td><td>—</td><td>15%</td><td>20%</td></tr>
<tr><td>Ingeniería Comercial</td><td>10%</td><td>20%</td><td>10%</td><td>35%</td><td>10%</td><td>10%</td><td>15%</td></tr>
<tr><td>Derecho</td><td>20%</td><td>20%</td><td>25%</td><td>10%</td><td>25%</td><td>—</td><td>—</td></tr>
<tr><td>Psicología</td><td>10%</td><td>30%</td><td>25%</td><td>20%</td><td>15%</td><td>15%</td><td>—</td></tr>
</tbody></table></div>
<p>Cuando aparecen Historia y Ciencias con el mismo porcentaje, se usa la electiva de mayor puntaje. Psicología es el caso más llamativo: el Ranking pesa 30% y la Competencia Lectora 25%, de modo que un buen lector que destacó en su colegio tiene ventaja aunque su NEM no sea el más alto. En Medicina, Ciencias pesa 35%: cada 10 puntos en esa prueba valen 3,5 puntos de ponderado.</p>
<p>Para la Admisión 2027 la universidad no fija un puntaje ponderado mínimo propio. Bastan los requisitos comunes del sistema: un promedio Lectora–M1 de 458 o más (o ubicarse en el décimo superior de notas del curso) y las pruebas vigentes que pide cada carrera.</p>

<h2>Perfiles de ejemplo frente a los cortes de la Chile</h2>
<div class="numeric-example">
<h3>Mismo estudiante, resultado opuesto en Medicina y en Derecho</h3>
<p>El mismo estudiante de ciencias del artículo sobre la UC (Ciencias 920, M1 900, Lectora 850, NEM 942, Ranking 980) suma en Medicina de la Chile 94,2 + 196 + 127,5 + 180 + 322 = <strong>919,7 puntos</strong>, 10,7 bajo el corte de 930,4. Subir Ciencias a 950 lo dejaría en 930,2, prácticamente en el límite.</p>
<p>En Derecho, la Chile y la UC usan exactamente la misma ponderación, así que un perfil humanista (Lectora 880, Historia 850, M1 700, NEM 856, Ranking 900) obtiene en ambas <strong>853,7 puntos</strong>. La diferencia está en el corte: en la Chile queda 2,5 puntos arriba del último matriculado de 2026, que entró con 851,2, mientras en la UC le faltaban más de 18.</p>
</div>
<div class="numeric-example">
<h3>Ingeniería y Comercial con margen amplio</h3>
<p>El perfil matemático (M1 930, M2 860, Ciencias 850, Lectora 780, NEM 913, Ranking 950) obtiene en Ingeniería y Ciencias <strong>892,3</strong> y en Ingeniería Comercial 91,3 + 190 + 78 + 325,5 + 85 + 129 = <strong>898,8</strong>. Ambos superan sus cortes por 60 a 70 puntos.</p>
</div>
<div class="numeric-example">
<h3>Psicología: cerca, pero abajo</h3>
<p>El perfil equilibrado (Historia 840, Lectora 860, M1 780, NEM 856, Ranking 920) obtiene en Psicología 85,6 + 276 + 215 + 156 + 126 = <strong>858,6</strong>, unos 7 puntos bajo el corte de 865,55. Es una preferencia aspiracional razonable: con algo de movimiento en las listas de espera, podría entrar en la segunda etapa de matrícula.</p>
</div>
<p>Para reemplazar estos perfiles por el tuyo, ingresa tus resultados en la <a href="/calculadoras/calculadora-puntaje-ponderado-paes">calculadora de puntaje ponderado PAES</a>.</p>

<h2>Aranceles de la Universidad de Chile 2027: lo que paga un estudiante nuevo</h2>
<p>Además del arancel anual, todo estudiante nuevo paga el <strong>derecho básico de matrícula</strong>, que para 2027 es de $227.400. La ${ext('https://uchile.cl/admision-y-matriculas/aranceles-y-credito/aranceles/estudiantes-nuevos', 'página de aranceles de la universidad')} incluye también Odontología ($10.423.800), Arquitectura ($6.817.500), Enfermería ($7.155.100), Periodismo ($5.711.300) y Bachillerato ($6.854.600), entre otras carreras.</p>
<p>Para dimensionar el primer año completo, suma ambos cobros. En Medicina son $10.604.500 + $227.400 = <strong>$10.831.900</strong>; en Derecho, $8.027.400; en Psicología, $6.268.600. Si el estudiante tiene gratuidad, la Universidad de Chile está adscrita y ninguno de esos montos se cobra durante la duración nominal de la carrera.</p>

<h2>Pago del arancel en la Universidad de Chile: contado o 10 cuotas</h2>
<p>La universidad ofrece dos modalidades, que se eligen al matricularse:</p>
<ul>
<li><strong>Contado en una cuota, con 5% de descuento</strong> si se paga durante el proceso de matrícula. En Medicina el ahorro es de $530.225; en Derecho, de $390.000.</li>
<li><strong>Diez cuotas mensuales, de marzo a diciembre.</strong> Requiere firmar un pagaré o un mandato único con aval, que respalda la deuda del año. En Medicina cada cuota sería de $1.060.450; en Derecho, de $780.000.</li>
</ul>
<p>Los medios de pago son el portal ${ext('https://pagoaranceles.uchile.cl/', 'pagoaranceles.uchile.cl')} (con Servipag, WebPay o Santander), el pago presencial en sucursales Servipag y el cargo automático a cuenta corriente (PAC) o a tarjeta de crédito (PAT). El derecho básico de matrícula también puede dividirse en dos cuotas pagadas en Servipag.</p>
<aside class="callout callout--warning"><span class="callout__icon" aria-hidden="true">!</span><div class="callout__body"><strong>Si esperas un beneficio del Mineduc:</strong> la universidad recomienda elegir la modalidad en cuotas. La asignación de gratuidad, becas y CAE se conoce alrededor de marzo; cuando llega, las cuotas se recalculan y lo pagado de más se devuelve o abona. Pagar al contado para ganar el 5% y luego recibir gratuidad obliga a esperar una devolución.</div></aside>

<h2>Arancel real y arancel de referencia en la Chile</h2>
<p>Las becas Bicentenario y el CAE no financian el arancel real que aparece en la tabla, sino el <strong>arancel de referencia</strong> que fija el Mineduc por carrera. La resolución de 2027 se dicta después de aprobada la Ley de Presupuestos, normalmente a fines de diciembre; la de 2026 salió el 29 de diciembre de 2025. Como el arancel de referencia suele ser menor que el real, una familia con beca de arancel igual debe cubrir la diferencia en las cuotas de marzo a diciembre.</p>
<p>Para calcular esa diferencia con el valor de referencia de tu carrera, usa la herramienta de <a href="/educacion/arancel-referencia">arancel de referencia</a>. Si vas a financiar parte con crédito, simula la deuda futura con la <a href="/calculadoras/calculadora-credito-cae">calculadora del crédito CAE</a>.</p>

<h2>Bachillerato: la puerta de entrada que muchos pasan por alto</h2>
<p>El Programa Académico de Bachillerato de la Universidad de Chile ofrece dos años de formación general en ciencias naturales y exactas, humanidades o ciencias sociales, tras los cuales el estudiante puede continuar en una carrera de la universidad según su rendimiento y los cupos que cada facultad reserva para esa vía. Su arancel 2027 es de $6.854.600, comparable al de Arquitectura o Psicología.</p>
<p>Para quien queda pocos puntos bajo el corte de una carrera muy demandada, el Bachillerato puede ser una alternativa razonable dentro de la lista de 20 preferencias: permite estudiar en la misma universidad desde marzo y postular internamente después. La contracara es que la continuidad no está garantizada para la carrera que uno quiere, porque depende de las notas obtenidas y de la demanda de ese año, y que el camino total suele ser más largo. Antes de incluirlo, revisa en la Oferta Definitiva su ponderación y en el sitio de la universidad las reglas de continuidad vigentes.</p>

<h2>Lista de espera en la Chile: qué hacer entre el 18 y el 28 de enero</h2>
<p>Quedar en lista de espera no significa quedar fuera. Si el lunes 18 de enero apareces convocado en tu preferencia 4 y en lista de espera en Medicina, que pusiste primero, lo prudente es matricularte en la carrera donde fuiste convocado durante la primera etapa, del 19 al 21 de enero. Si luego se libera una vacante en Medicina y te llaman en la segunda etapa, puedes cambiarte y pedir la devolución de lo pagado en la primera institución, con la retención máxima que permite la ley para el primer año.</p>
<p>Los movimientos de lista de espera en carreras de la Chile suelen ser pequeños en las carreras con cortes más altos y algo mayores en las de demanda media, porque parte de los convocados opta por otra universidad. Revisa tu correo y el portal de la universidad durante toda la segunda etapa: los plazos para aceptar un llamado son cortos.</p>

<h2>Calendario de enero para quien postula a la Universidad de Chile</h2>
<ol class="steps">
<li><strong>Lunes 4 de enero, 08:00:</strong> resultados de la PAES; desde las 09:00, postulación centralizada.</li>
<li><strong>Jueves 7 de enero, 13:00:</strong> cierre de postulaciones e instrucciones de matrícula de cada universidad.</li>
<li><strong>Lunes 18 de enero, 12:00:</strong> resultados de selección, con convocados y listas de espera.</li>
<li><strong>19 al 21 de enero:</strong> matrícula en primera etapa; aquí se elige contado o cuotas y se paga el derecho de matrícula.</li>
<li><strong>22 al 28 de enero:</strong> segunda etapa, con llamados desde las listas de espera.</li>
</ol>
<p>Si también postulas a la Universidad Católica, compara cortes y ponderaciones en nuestro artículo sobre <a href="/blog/puntajes-de-corte-uc-2027-medicina-derecho-ingenieria">puntajes de corte UC 2027</a>. Para entender la brecha entre arancel real y de referencia, cómo se compara la gratuidad con el CAE y el Fondo Solidario, y qué carreras tienen mejores ingresos, profundiza en nuestra <a href="/guias/aranceles-carreras-universitarias-chile-2027">guía de aranceles universitarios 2027</a>.</p>`,
  },

  // ============================================
  // ARTÍCULO 3: Rebaja peaje Troncal Quillota y Autopista Central
  // ============================================
  {
    slug: 'rebaja-peaje-troncal-quillota-autopista-central-2027',
    title: 'Rebaja del peaje Troncal Quillota y de Autopista Central: cuánto bajan y desde cuándo en 2027',
    seoTitle: 'Rebaja peaje Quillota y Autopista Central 2027',
    description:
      'El peaje Troncal Quillota de la Ruta 60 CH baja 33,5% en horario punta y Autopista Central rebaja hasta 25%. Nuevas tarifas, fechas y ahorro estimado.',
    date: FECHA,
    updatedAt: FECHA,
    category: 'vehiculos',
    readingTime: 9,
    keywords: [
      'rebaja peaje troncal quillota',
      'peaje quillota ruta 60',
      'rebaja autopista central 2027',
      'tag autopista central descuento',
      'peajes 2027 chile',
      'ruta 60 ch tarifas',
    ],
    relatedCalculators: [
      'calculadora-costo-viaje',
      'calculadora-costo-tag',
    ],
    relatedGuia: 'vehiculos-chile-permiso-multas',
    disclaimerOrganismo: 'el Ministerio de Obras Públicas y la Dirección General de Concesiones',
    sources: [
      { label: 'MOP · Rebaja de 33,5% en el peaje de Quillota de la Ruta 60', url: 'https://www.mop.gob.cl/presidente-jose-antonio-kast-anuncia-rebaja-de-335-en-el-peaje-de-quillota-de-la-ruta-60/' },
      { label: 'Gobierno de Chile · Anuncio de rebaja en el peaje Troncal Quillota', url: 'https://www.gob.cl/noticias/presidente-kast-anuncia-rebaja-del-335-en-el-peaje-troncal-quill' },
      { label: 'MOP · Rebaja de hasta 25% en las tarifas del TAG de Autopista Central', url: 'https://www.mop.gob.cl/presidente-jose-antonio-kast-presenta-rebaja-de-hasta-25-en-las-tarifas-del-tag-de-autopista-central' },
      { label: 'Gobierno de Chile · Rebaja en tarifas de Autopista Central', url: 'https://www.gob.cl/noticias/gobierno-anuncia-rebaja-de-hasta-25-en-tarifas-del-tag-de-autopi' },
      { label: 'Presidencia · Acuerdo de rebaja de peaje en Ruta 60 CH', url: 'https://presidencia.gob.cl/noticias/presidente-kast-anuncia-acuerdo-sobre-rebaja-de-peaje-en-ruta-60-ch' },
    ],
    faq: [
      {
        question: '¿Cuánto baja el peaje Troncal Quillota?',
        answer:
          'La tarifa en horario punta baja 33,5%. Para autos y camionetas pasa de $8.050 a $5.350; para camiones y buses de dos ejes, de $14.500 a $9.640; para vehículos de más de dos ejes, de $28.500 a $18.950; y para motos, de $2.400 a $1.590. Son valores anunciados antes del ajuste anual por IPC.',
      },
      {
        question: '¿Desde cuándo rige la rebaja del peaje de Quillota?',
        answer:
          'Desde el 10 de enero de 2027 o desde el quinto día hábil siguiente a la publicación del decreto en el Diario Oficial, lo que ocurra después. El decreto necesita la toma de razón de la Contraloría.',
      },
      {
        question: '¿Qué pasa con los peajes laterales de la Ruta 60 CH?',
        answer:
          'No cambian su tarifa de inmediato, pero se benefician de la eliminación del reajuste real anual de 3,5% que tenía el contrato. Eso alcanza a Monasterio, Panquehue, La Palma, San Isidro, Quillota Poniente y Los Laureles, que desde ahora solo se ajustarán por inflación.',
      },
      {
        question: '¿Cuánto baja el TAG de Autopista Central?',
        answer:
          'La tarifa base fuera de punta baja 10% y las tarifas punta y de saturación bajan 25%. El descuento comenzaría con la facturación de enero de 2027 para usuarios sin deudas de más de 60 días, una vez tramitado el decreto.',
      },
      {
        question: '¿Quién paga las rebajas de peajes?',
        answer:
          'Ninguna de las dos se financia con un pago directo del Fisco. En la Ruta 60 CH la concesión se extiende 35 meses y en Autopista Central unos 20 meses, hasta abril de 2036, para compensar a las concesionarias por los menores ingresos.',
      },
    ],
    content: `<p>Dos rebajas de peajes anunciadas en el último trimestre de 2026 cambian el costo de moverse en auto desde enero de 2027: una en la <strong>Ruta 60 CH</strong>, el corredor que une Los Andes con la costa de la Región de Valparaíso, y otra en <strong>Autopista Central</strong>, la concesión urbana más usada de Santiago. Ambas requieren todavía un decreto supremo con toma de razón de la Contraloría, así que conviene distinguir lo anunciado de lo que ya está vigente.</p>

<h2>Peaje Troncal Quillota: la rebaja de 33,5% en horario punta</h2>
<p>El lunes 14 de diciembre de 2026, el Presidente José Antonio Kast y el biministro de Obras Públicas y Transportes, Louis de Grange, anunciaron un acuerdo con la concesionaria Autopista de Los Andes, del grupo VíasChile, para bajar la tarifa en horario punta del peaje <strong>Troncal Quillota</strong>. Según el ${ext('https://www.mop.gob.cl/presidente-jose-antonio-kast-anuncia-rebaja-de-335-en-el-peaje-de-quillota-de-la-ruta-60/', 'Ministerio de Obras Públicas')}, el recorte es de 33,5% y beneficia a más de 78 mil usuarios que pasan por la plaza en esos horarios.</p>
<div class="table-responsive"><table><thead><tr><th>Tipo de vehículo</th><th>Tarifa punta actual</th><th>Tarifa punta rebajada</th><th>Ahorro por pasada</th></tr></thead><tbody>
<tr><td>Autos y camionetas</td><td>$8.050</td><td>$5.350</td><td>$2.700</td></tr>
<tr><td>Camiones y buses de dos ejes</td><td>$14.500</td><td>$9.640</td><td>$4.860</td></tr>
<tr><td>Vehículos de más de dos ejes</td><td>$28.500</td><td>$18.950</td><td>$9.550</td></tr>
<tr><td>Motos</td><td>$2.400</td><td>$1.590</td><td>$810</td></tr>
</tbody></table></div>
<p>Los valores corresponden a pesos sin el reajuste por IPC que se aplica cada enero, por lo que las cifras finales que aparezcan en la plaza pueden variar algunos pesos. Para autos y camionetas, la nueva tarifa punta queda igual a la tarifa normal que ya se cobraba fuera de punta, $5.350: en la práctica, desaparece el recargo por circular en horario de mayor demanda.</p>

<h2>Desde cuándo se paga menos en Quillota</h2>
<p>La rebaja comenzará a regir el <strong>10 de enero de 2027</strong> o el quinto día hábil siguiente a la publicación del decreto supremo en el Diario Oficial, lo que ocurra más tarde. Ese decreto modifica el contrato de concesión y debe pasar por la toma de razón de la Contraloría General de la República, un trámite que puede tardar semanas. Si la toma de razón se retrasa, el inicio se corre en la misma medida. La fecha del 10 de enero cae en plena temporada de verano, cuando el flujo hacia el litoral y hacia el paso fronterizo aumenta, así que los primeros días de vigencia coincidirán con un tráfico alto en la plaza.</p>
<p>La forma más simple de saber si ya rige es revisar el Diario Oficial o las publicaciones del MOP y de la concesionaria, que deben actualizar sus tablas de tarifas. Las plazas también exhiben los valores vigentes en sus letreros. Si después de la fecha de inicio te cobran la tarifa antigua en horario punta, guarda el comprobante o el detalle de tu boleta de TAG y reclama ante la concesionaria; si no hay respuesta, puedes acudir a la Dirección General de Concesiones del MOP.</p>
<aside class="callout callout--legal"><span class="callout__icon" aria-hidden="true">§</span><div class="callout__body"><strong>Estado al 19 de diciembre de 2026:</strong> el acuerdo fue aprobado por la Dirección de Presupuestos y anunciado por el Gobierno, pero el decreto aún no se publica. Hasta entonces se siguen cobrando las tarifas actuales.</div></aside>

<h2>El cambio que dura más: fin del reajuste real de 3,5%</h2>
<p>El contrato de la Ruta 60 CH contemplaba que las tarifas subieran cada año la inflación más un 3,5% real. Ese mecanismo acumuló un alza de 93% por sobre el IPC desde el inicio de la concesión. El acuerdo lo elimina: desde ahora las tarifas solo se ajustarán por inflación. Ese cambio no se limita al troncal, sino que también alcanza a las plazas laterales de <strong>Monasterio, Panquehue, La Palma, San Isidro, Quillota Poniente y Los Laureles</strong>.</p>
<p>Para los laterales no hay una rebaja inmediata anunciada, pero sí un ahorro creciente en el tiempo. Una tarifa de $1.000 que con el sistema antiguo habría subido 3,5% real cada año valdría unos $1.188 reales al cabo de cinco años; con el nuevo esquema se mantiene en $1.000 en pesos de hoy. El lateral Quillota, que hoy cobra $4.600 en punta y $3.050 en horario normal, tampoco tiene una rebaja confirmada en el anuncio.</p>

<h2>Cuánto ahorra un conductor frecuente de la Ruta 60 CH</h2>
<div class="numeric-example">
<h3>Tres usuarios tipo en horario punta</h3>
<ul>
<li><strong>Trabajador que viaja de lunes a viernes en auto</strong> y cruza el troncal a la ida y a la vuelta en punta: ahorra $2.700 × 2 = $5.400 diarios. En un mes con 20 días hábiles son <strong>$108.000</strong>, más de $1,2 millones al año.</li>
<li><strong>Familia que viaja cuatro fines de semana al mes</strong> con ida y vuelta en punta: 8 pasadas × $2.700 = <strong>$21.600 mensuales</strong>.</li>
<li><strong>Camión de dos ejes con un viaje redondo diario</strong> en punta durante 22 días: 44 pasadas × $4.860 = <strong>$213.840 al mes</strong>.</li>
</ul>
</div>
<p>Para calcular el costo total de un viaje por la Ruta 60 CH, con combustible y peajes, usa la <a href="/calculadoras/calculadora-costo-viaje">calculadora de costo de viaje</a>.</p>

<h2>Quién paga la rebaja en la Ruta 60 CH</h2>
<p>La rebaja no implica un pago directo del Estado a la concesionaria. A cambio de los menores ingresos, el plazo de la concesión se extiende en <strong>35 meses</strong>. Es la misma lógica que se usa en otras renegociaciones: el usuario paga menos cada año, pero durante más tiempo. Para quien usa la ruta todos los días, el balance es favorable en el corto plazo; el costo se traslada a quienes la usen al final del nuevo plazo.</p>

<h2>Autopista Central: hasta 25% menos en el TAG</h2>
<p>La segunda rebaja se anunció el 12 de octubre de 2026 y afecta a la autopista urbana que cruza Santiago de norte a sur por los ejes General Velásquez y Norte-Sur. Según el ${ext('https://www.mop.gob.cl/presidente-jose-antonio-kast-presenta-rebaja-de-hasta-25-en-las-tarifas-del-tag-de-autopista-central', 'MOP')}, el acuerdo baja las tarifas del TAG así:</p>
<ul>
<li><strong>Tarifa base, fuera de punta:</strong> 10% menos.</li>
<li><strong>Tarifa punta y tarifa de saturación:</strong> 25% menos.</li>
</ul>
<p>El descuento comenzaría a aplicarse desde la <strong>facturación de enero de 2027</strong> y solo para usuarios que no tengan deudas de más de 60 días con la concesionaria. La compensación es una extensión de unos 20 meses del contrato, que terminaría en abril de 2036 en vez de agosto de 2034. Como en Quillota, el cambio requiere un decreto supremo con toma de razón; a comienzos de diciembre de 2026 todavía no se había publicado.</p>
<div class="numeric-example">
<h3>Efecto sobre una boleta mensual de $100.000</h3>
<ul>
<li><strong>Si todos tus pasos son en tarifa base:</strong> la boleta baja a $90.000.</li>
<li><strong>Si todos son en punta o saturación:</strong> baja a $75.000.</li>
<li><strong>Si la mitad del gasto es en base y la otra mitad en punta:</strong> queda en $82.500.</li>
</ul>
<p>La Dirección General de Concesiones estima que, para el promedio de clientes con contrato, el descuento efectivo será de 11,6%, porque la mayoría de los pasos se hace en tarifa base.</p>
</div>
<p>Si quieres estimar tu gasto mensual en autopistas urbanas con las nuevas tarifas, usa la <a href="/calculadoras/calculadora-costo-tag">calculadora de costo del TAG</a>.</p>

<h2>Por qué la Ruta 60 CH pesa tanto en el transporte de carga</h2>
<p>La Ruta 60 CH no es solo un camino de pasajeros entre el Aconcagua y la costa. Es el acceso chileno al paso Los Libertadores, el principal cruce terrestre con Argentina, y conecta ese flujo con los puertos de la Región de Valparaíso. Por eso la rebaja en las categorías de camiones es la que mueve más dinero: un vehículo de más de dos ejes ahorra $9.550 por cada pasada en punta, y una empresa con varios camiones diarios puede bajar sus costos de peaje en millones de pesos al año.</p>
<p>Para los usuarios particulares, la ruta es la conexión habitual entre Los Andes, San Felipe, La Calera, Quillota y el Gran Valparaíso. Muchas personas viven en el valle y trabajan en la costa, o al revés, y cruzan el troncal dos veces al día. Son esos conductores, que no pueden elegir el horario de su viaje, los que más sentían el recargo de punta.</p>

<h2>El resto de las autopistas: qué esperar del reajuste de enero</h2>
<p>Las rebajas de Quillota y Autopista Central son acuerdos puntuales con dos concesionarias. El resto de las autopistas interurbanas y urbanas mantiene las reglas de sus contratos, que en enero de cada año aplican el reajuste por IPC y, en varios casos, un factor adicional pactado al momento de licitar. Es decir, en la mayoría de las rutas lo esperable para 2027 es un alza en pesos, no una baja.</p>
<p>Si usas varias autopistas urbanas de Santiago, la rebaja de Autopista Central puede compensar en parte las alzas de las demás. Un conductor que gasta $60.000 al mes en Autopista Central, la mayoría en tarifa base, ahorraría cerca de $7.000 mensuales con el descuento promedio estimado de 11,6%, aunque el resto de su boleta de TAG suba con la inflación.</p>
<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">i</span><div class="callout__body"><strong>Deuda y descuento:</strong> el beneficio de Autopista Central excluye a quienes tengan deudas de más de 60 días. Si tienes boletas impagas antiguas, revisa tu estado de cuenta en el sitio de la concesionaria antes de la facturación de enero para no quedar fuera.</div></aside>

<h2>Qué revisar en enero y febrero de 2027</h2>
<ol class="steps">
<li><strong>Publicación de los decretos:</strong> ambos deben aparecer en el Diario Oficial; sin ellos las concesionarias siguen cobrando la tarifa anterior.</li>
<li><strong>Tu boleta de Autopista Central de enero:</strong> verifica que el descuento aparezca en las tarifas base y punta. Si tienes deuda de más de 60 días, regularízala para acceder al beneficio.</li>
<li><strong>Las tarifas 2027 de la Ruta 60 CH:</strong> el reajuste anual de enero ya no debería incluir el 3,5% real, también en los peajes laterales.</li>
<li><strong>El horario punta de cada plaza:</strong> la rebaja de Quillota solo se nota si cruzas en esos horarios; fuera de punta el auto ya pagaba $5.350.</li>
</ol>
<p>Para comparar tarifas de las principales rutas del país, revisa nuestra sección de <a href="/peajes-chile">peajes de Chile</a>. Si estás planificando las vacaciones de verano, la ruta <a href="/peajes-chile/santiago-los-andes">Santiago–Los Andes</a> muestra qué plazas encontrarás en el camino. Y para otros costos de tener auto en 2027, como el permiso de circulación y las multas, profundiza en nuestra <a href="/guias/vehiculos-chile-permiso-multas">guía de vehículos en Chile</a>.</p>`,
  },

  // ============================================
  // ARTÍCULO 4: Reajuste sector público 2027 y bono de término
  // ============================================
  {
    slug: 'reajuste-sector-publico-2027-bono-termino-conflicto',
    title: 'Reajuste sector público 2027: 4,6% base, término de conflicto de $180.000 y bonos (Ley 21.866)',
    seoTitle: 'Reajuste sector público 2027: 4,6% y bonos (Ley 21.866)',
    seoDescription:
      'Ley 21.866 publicada: reajuste de 2,3% en dic 2026 y 2,3% en sep 2027, bono término de conflicto ($180.000/$90.000), vacaciones y aguinaldos.',
    description:
      'Ley 21.866 publicada el 24 de diciembre de 2026: reajuste base de 4,6% (2,3% dic + 2,3% sep con resguardo IPC), bono término de conflicto de $180.000/$90.000 y bonos 2027.',
    date: FECHA,
    updatedAt: '2026-12-30',
    category: 'laboral',
    readingTime: 9,
    keywords: [
      'reajuste sector publico 2027',
      'ley 21.866',
      'reajuste sector publico 2026',
      'bono termino de conflicto 2026',
      'bono termino negociacion sector publico',
      'reajuste funcionarios publicos',
      'bono vacaciones sector publico 2027',
      'ley de reajuste sector publico 2027 diario oficial',
    ],
    relatedCalculators: [
      'calculadora-sueldo-liquido',
      'calculadora-aguinaldo',
      'calculadora-ipc',
    ],
    relatedGuia: 'empleos-publicos-escala-unica-sueldos-chile-2027',
    disclaimerOrganismo: 'el Ministerio de Hacienda y la Dirección de Presupuestos',
    sources: [
      { label: 'Diario Oficial · Ley 21.866, 24 de diciembre de 2026', url: 'https://www.diariooficial.interior.gob.cl/publicaciones/2026/12/24/44632-B/01/2924757.pdf' },
      { label: 'Cámara de Diputadas y Diputados · Tramitación boletín 18.940-05', url: 'https://camara.cl/legislacion/ProyectosDeLey/tramitacion.aspx?prmID=19610&prmBOLETIN=18940-05' },
      { label: 'Senado · A ley el reajuste para el sector público (22 de diciembre)', url: 'https://www.senado.cl/comunicaciones/noticias/ley-reajuste-para-el-sector-publico' },
      { label: 'Cámara · Aprobación del informe de la comisión mixta (22 de diciembre)', url: 'https://www.camara.cl/cms/2026/12/22/reajuste-del-sector-publico-a-pasos-de-ser-ley' },
      { label: 'Ministerio de Hacienda · El Congreso despachó la ley de reajuste (22 de diciembre)', url: 'https://www.hacienda.cl/noticias-y-eventos/noticias/b2d6cb0c0b2b6' },
      { label: 'ASEMUCH · Pago por planilla suplementaria (23 de diciembre)', url: 'https://asemuch.cl/destacamos/asemuch-destaca-aprobacion-del-reajuste-del-sector-publico-y-logro-historico-para-funcionarios-municipales' },
      { label: 'Cámara · Aprobación del reajuste para el sector público (14 de diciembre)', url: 'https://www.camara.cl/cms/2026/12/14/camara-respaldo-reajuste-para-el-sector-publico/' },
      { label: 'Senado · Aprobación con cambios (16 de diciembre)', url: 'https://www.senado.cl/comunicaciones/noticias/tercer-tramite-reajuste-para-el-sector-publico' },
      { label: 'Dirección de Presupuestos', url: 'https://www.dipres.gob.cl/' },
    ],
    faq: [
      {
        question: '¿Cuánto es el reajuste del sector público?',
        answer:
          'La Ley 21.866 fija un reajuste de 2,3% desde el 1 de diciembre de 2026 y una segunda cuota desde el 1 de septiembre de 2027, de 2,3% con una cláusula de resguardo por inflación. Con el IPC de noviembre, Hacienda estimó esa segunda cuota en 2,54%, para un total nominal de 4,84%.',
      },
      {
        question: '¿Quién recibe el bono de término de conflicto?',
        answer:
          'Lo reciben quienes tienen derecho al aguinaldo de Navidad. Es de $180.000 para remuneraciones líquidas de noviembre de hasta $1.007.361 y de $90.000 para remuneraciones superiores con renta bruta permanente de hasta $3.673.343. No es imponible ni tributable y se paga una sola vez.',
      },
      {
        question: '¿Cuándo se paga el bono de término de negociación?',
        answer:
          'La Ley 21.866 ordena pagarlo a más tardar en diciembre de 2026. Se publicó el 24 de diciembre, así que cada servicio ya puede pagarlo. No hay un día único: si tu remuneración de diciembre ya se pagó, puede llegar en una planilla suplementaria.',
      },
      {
        question: '¿Ya salió en el Diario Oficial la ley de reajuste 2027?',
        answer:
          'Sí. Es la Ley 21.866, publicada el 24 de diciembre de 2026 en la edición 44.632-B del Diario Oficial. El reajuste está en el artículo 1, los aguinaldos y bonos en el 2 y el bono de término de conflicto en el 16.',
      },
      {
        question: '¿El reajuste de diciembre se paga con efecto retroactivo?',
        answer:
          'Sí. El reajuste rige desde el 1 de diciembre de 2026, aunque la ley se publicó el 24. Si ya te pagaron la remuneración de diciembre sin el aumento, la diferencia se liquida en un pago posterior.',
      },
      {
        question: '¿Qué otros beneficios incluye la ley de reajuste?',
        answer:
          'Incluye el aguinaldo de Navidad, el bono de vacaciones de enero de 2027, el aguinaldo de Fiestas Patrias 2027, el bono escolar y su bonificación adicional, y el aporte a servicios de bienestar, además de extender por un año las normas de teletrabajo en el sector público.',
      },
    ],
    content: `<p><strong>La ley de reajuste 2027 ya salió en el Diario Oficial: es la Ley 21.866, del 24 de diciembre de 2026.</strong> Fija un reajuste base de <strong>4,6%</strong> en dos cuotas (2,3% desde el 1 de diciembre de 2026 y 2,3% desde el 1 de septiembre de 2027 con resguardo por IPC, estimado en 2,54% por Hacienda = 4,84% nominal). Ordena pagar el bono de término de conflicto a más tardar en diciembre de 2026: <strong>$180.000 o $90.000</strong>, según tu remuneración líquida de noviembre.</p>

<aside class="callout callout--legal"><span class="callout__icon" aria-hidden="true">§</span><div class="callout__body"><strong>Ya es ley.</strong> El Congreso ${ext('https://www.senado.cl/comunicaciones/noticias/ley-reajuste-para-el-sector-publico', 'la despachó el 22 de diciembre')}, se promulgó ese mismo día y se publicó el 24 en la ${ext(LEY_21866, 'edición 44.632-B del Diario Oficial')} (CVE 2924757).</div></aside>

<h2>Cuándo pagan el término de conflicto 2027</h2>
<p>El ${ext(LEY_21866, 'artículo 16 de la Ley 21.866')} dice que el bono «se pagará a más tardar en el mes de diciembre de 2026». La ley no fija un día: lo define cada servicio.</p>
<ul>
<li><strong>Si ya recibiste el sueldo de diciembre,</strong> el bono y la diferencia del reajuste pueden llegar en una planilla suplementaria. ${ext('https://asemuch.cl/destacamos/asemuch-destaca-aprobacion-del-reajuste-del-sector-publico-y-logro-historico-para-funcionarios-municipales', 'ASEMUCH')}, la asociación de funcionarios municipales, ve posible pagar así durante diciembre.</li>
<li><strong>Si no llega antes del 31 de diciembre,</strong> pide la fecha en la unidad de personal de tu servicio.</li>
</ul>
<p>Este año la ley salió antes que las dos anteriores: la ${ext('https://www.bcn.cl/leychile/navegar?idNorma=1209939', 'Ley 21.724')}, el 3 de enero de 2025, y la ${ext('https://www.bcn.cl/leychile/navegar?idNorma=1221118', 'Ley 21.806')}, el 5 de febrero de 2026.</p>

<h2>¿Ya salió en el Diario Oficial la ley de reajuste 2027?</h2>
<p><strong>Sí.</strong> Se publicó el jueves 24 de diciembre de 2026 como Ley 21.866. Puedes leer el ${ext(LEY_21866, 'texto completo en el Diario Oficial')} (PDF de 45 páginas). El reajuste está en el artículo 1, los aguinaldos y bonos en el 2 y el bono de término de conflicto en el 16.</p>

<h2>De dónde salen estos montos</h2>
<p>Cada fin de año, el Gobierno y las organizaciones de trabajadores del Estado negocian el reajuste general de remuneraciones del sector público. En 2026 la negociación terminó el 27 de noviembre con un protocolo firmado con la Mesa del Sector Público, que agrupa a la CUT y a las principales asociaciones de funcionarios. El proyecto ingresó al Congreso el 1 de diciembre y salió como Ley 21.866 el 24. Aquí explicamos qué contiene, cuánto sube un sueldo y cuándo corresponde cada beneficio.</p>

<h2>El reajuste: 2,3% en diciembre y una segunda cuota en septiembre de 2027</h2>
<p>La ley divide el aumento en dos tramos:</p>
<ul>
<li><strong>Primer tramo, 2,3%</strong>, desde el 1 de diciembre de 2026.</li>
<li><strong>Segundo tramo, 2,3% con resguardo inflacionario</strong>, desde el 1 de septiembre de 2027. Se le suma la parte del IPC anual de noviembre que pase de 4,6%.</li>
</ul>
<p>El 15 de diciembre, con el IPC de noviembre en 4,8% a doce meses, el ${ext('https://www.hacienda.cl/', 'Ministerio de Hacienda')} actualizó la estimación del segundo tramo a <strong>2,54%</strong>. Sumados, ambos tramos dan un reajuste nominal de 4,84%; como el segundo se aplica sobre la remuneración ya reajustada, el efecto compuesto es algo mayor.</p>
<div class="numeric-example">
<h3>Cuánto sube una remuneración con los dos tramos</h3>
<ul>
<li><strong>Remuneración de $1.000.000:</strong> pasa a $1.023.000 desde diciembre de 2026 y a $1.048.984 desde septiembre de 2027, un alza acumulada de 4,9%.</li>
<li><strong>Remuneración de $700.000:</strong> sube a $716.100 en diciembre y a $734.289 en septiembre.</li>
</ul>
<p>Los porcentajes se aplican a las remuneraciones de la Escala Única y de las demás escalas del Estado; el sueldo líquido sube algo menos porque las cotizaciones e impuestos se calculan sobre el bruto reajustado.</p>
</div>
<p>Para ver cómo cambia tu líquido con la nueva remuneración bruta, usa la <a href="/calculadoras/calculadora-sueldo-liquido">calculadora de sueldo líquido</a>. Si quieres comparar el reajuste con la inflación de los últimos meses, la <a href="/calculadoras/calculadora-ipc">calculadora de IPC</a> traduce cualquier monto a pesos de otra fecha.</p>

<h2>Bono de término de conflicto: $180.000 o $90.000</h2>
<p>El beneficio más esperado del acuerdo es el <strong>bono especial por término de negociación</strong>, conocido en los servicios como bono de término de conflicto. Es un pago único, de cargo fiscal, que no es imponible ni tributable y que reciben quienes tienen derecho al aguinaldo de Navidad. Su monto depende de dos líneas de corte:</p>
<div class="table-responsive"><table><thead><tr><th>Remuneración de noviembre de 2026</th><th>Monto del bono</th></tr></thead><tbody>
<tr><td>Líquida de hasta $1.007.361</td><td>$180.000</td></tr>
<tr><td>Líquida superior a $1.007.361 y bruta permanente de hasta $3.673.343</td><td>$90.000</td></tr>
<tr><td>Bruta permanente superior a $3.673.343</td><td>No corresponde</td></tr>
</tbody></table></div>
<p>El tramo alto es $30.000 mayor que el del año anterior.</p>
<p>Quienes reciben asignación de zona tienen una regla adicional: las líneas de corte de los bonos se incrementan en <strong>$54.825</strong>. Un funcionario de zona extrema con líquido de $1.050.000 en noviembre, por ejemplo, queda bajo la línea ajustada de $1.062.186 y recibe el monto mayor.</p>

<h2>Aguinaldos y bonos del calendario 2027</h2>
<p>La misma ley fija los aguinaldos y bonos que se pagarán durante el próximo año. Los montos del bono escolar y del bono de vacaciones se reajustan 4,6%, tanto en sus valores como en sus líneas de corte.</p>
<div class="table-responsive"><table><thead><tr><th>Beneficio</th><th>Monto mayor</th><th>Monto menor</th><th>Cuándo se paga</th></tr></thead><tbody>
<tr><td>Aguinaldo de Navidad 2026</td><td>$74.481</td><td>$39.399</td><td>Diciembre de 2026</td></tr>
<tr><td>Bono de vacaciones</td><td>$118.109</td><td>$59.054</td><td>Enero de 2027</td></tr>
<tr><td>Bono escolar (por hijo)</td><td>$93.266</td><td>—</td><td>Dos cuotas de $46.633, en marzo y junio</td></tr>
<tr><td>Bonificación adicional de escolaridad</td><td>$39.399</td><td>—</td><td>Junto al bono escolar</td></tr>
<tr><td>Aguinaldo de Fiestas Patrias 2027</td><td>$95.899</td><td>$66.573</td><td>Septiembre de 2027</td></tr>
</tbody></table></div>
<p>El monto mayor de los aguinaldos, del bono de vacaciones y de la bonificación adicional corresponde a remuneraciones líquidas de hasta $1.109.276; el menor, a remuneraciones superiores con bruto permanente de hasta $3.673.343. El aporte para servicios de bienestar queda en $178.281 para 2027.</p>
<h3>Bono de vacaciones 2027 del sector público</h3>
<p>Es de <strong>$118.109</strong> si tu remuneración líquida de noviembre no pasa de $1.109.276 y de <strong>$59.054</strong> si la supera, con un bruto permanente de hasta $3.673.343. Se paga en enero de 2027.</p>
<p>¿Buscas el día del sueldo? Mira <a href="/blog/fecha-pago-pgu-enero-2027-afp-suf-sector-publico#sector-publico">qué día paga cada ministerio en enero</a>.</p>

<h3>Aguinaldo de Navidad: si ya te pagaron el monto anterior</h3>
<p>Antes de la nueva ley, el aguinaldo era de $71.206 o $37.666, con una línea de corte de $1.060.493 líquidos. Si tu servicio lo pagó así, te falta una diferencia de <strong>$3.275</strong> en el monto mayor o de <strong>$1.733</strong> en el menor. Si tu líquido de noviembre está entre $1.060.494 y $1.109.276, ahora te toca el monto mayor y la diferencia es de <strong>$36.815</strong>. Pregunta en tu servicio cuándo la pagará. Lo explicamos en el artículo sobre el <a href="/blog/aguinaldo-navidad-2026-sector-publico">aguinaldo de Navidad 2026 del sector público</a>. Puedes revisar en detalle cómo se calcula el aguinaldo con la <a href="/calculadoras/calculadora-aguinaldo">calculadora de aguinaldo</a>.</p>

<h3>Bono mensual para sueldos más bajos</h3>
<p>Durante 2027 hay un bono mensual para jornadas completas con una remuneración bruta inferior a <strong>$779.261</strong>. Es de <strong>$64.350</strong> si tu bruto no pasa de $689.182 y baja de forma gradual hasta ese límite. Desde septiembre sube a $65.830, con cortes de $705.033 y $797.184. Es imponible y tributable (artículo 14).</p>

<h2>Qué cambió en la comisión mixta</h2>
<p>El reajuste, los aguinaldos, los bonos y las líneas de corte no se modificaron. El 22 de diciembre ambas cámaras aprobaron estos acuerdos sobre las demás materias:</p>
<ul>
<li><strong>Bono por hijo:</strong> $50.000 por cada menor de hasta 16 años en hogares del 80% más vulnerable, o $100.000 si hubo cesantía. No es solo para funcionarios: revisa los requisitos del <a href="/bonos-2027/bono-apoyo-ninez-2027">Bono de Apoyo a la Niñez 2027</a>.</li>
<li><strong>Ingreso Familiar de Emergencia (IFE) para cesantes:</strong> quedó fuera de la ley.</li>
<li><strong>Asistentes de la educación:</strong> los Servicios Locales de Educación Pública podrán sumar hasta 1.906 cupos en total durante 2027.</li>
<li><strong>TVN:</strong> el aporte de capital baja a un máximo de US$12 millones.</li>
</ul>
<p>La diferencia del reajuste de diciembre que se pague de forma retroactiva es imponible y tributable como cualquier remuneración. El bono de término de conflicto llega libre de descuentos.</p>
<p>La ley también extiende hasta el 31 de marzo de 2028 las normas que permiten el teletrabajo en los servicios públicos, otra demanda de las asociaciones de funcionarios.</p>

<h2>Quiénes reciben el reajuste</h2>
<p>El reajuste general alcanza a los trabajadores de los servicios públicos, de planta y a contrata, y por la vía de sus propias leyes se extiende en general a otros sectores del Estado, como municipalidades, atención primaria de salud y educación pública. Las personas contratadas a honorarios no lo reciben de forma automática: su pago depende de lo que diga cada convenio, así que conviene revisarlo con el servicio contratante.</p>
<p>En la Escala Única de Sueldos, el reajuste se aplica sobre el sueldo base de cada grado y sobre las asignaciones que se calculan en porcentaje de ese sueldo. Para ver cómo queda la remuneración de un grado específico, revisa la <a href="/empleo-chile/escala-unica-sueldos">Escala Única de Sueldos</a> y el simulador del <a href="/reajuste-sector-publico-2027">reajuste del sector público 2027</a>.</p>

<h2>Cómo saber en qué tramo del bono estás</h2>
<p>La línea de $1.007.361 se compara con la <strong>remuneración líquida de noviembre de 2026</strong>, es decir, la remuneración bruta menos las cotizaciones de pensión y salud y el impuesto único. Los funcionarios de planta y a contrata regidos por el Estatuto Administrativo no cotizan seguro de cesantía, así que ese descuento no aparece. Pequeñas diferencias en el bruto pueden cambiar el tramo.</p>
<div class="numeric-example">
<h3>Dos funcionarios a cada lado de la línea (cálculo aproximado)</h3>
<ul>
<li><strong>Bruto de $1.200.000</strong>, AFP con comisión de 1,27% y Fonasa: descuenta $135.240 de AFP y $84.000 de salud. La renta tributable de $980.760 queda bajo el tramo exento del impuesto único, así que su líquido es $980.760. Está bajo la línea y recibe <strong>$180.000</strong>.</li>
<li><strong>Bruto de $1.250.000</strong>, misma AFP y Fonasa: descuenta $140.875 y $87.500. La renta tributable de $1.021.625 paga unos $1.550 de impuesto, y el líquido llega a cerca de $1.020.000. Supera la línea por unos $12.700 y recibe <strong>$90.000</strong>.</li>
</ul>
<p>Con $50.000 más de sueldo bruto, el segundo funcionario recibe $90.000 menos de bono. Cada servicio aplica la definición legal exacta con sus propios registros; el cálculo sirve para anticipar el tramo, no para reclamarlo.</p>
</div>

<h2>¿El reajuste compensa la inflación?</h2>
<p>El primer tramo, de 2,3% desde diciembre, queda bajo la inflación de los últimos doce meses, que en noviembre llegó a 4,8%. Durante los nueve meses entre diciembre de 2026 y agosto de 2027, la remuneración reajustada compra algo menos que un año antes. El segundo tramo, con su resguardo, está diseñado para cerrar esa brecha desde septiembre: con la estimación de Hacienda, el alza acumulada de 4,9% queda prácticamente igual al IPC de doce meses de noviembre.</p>
<p>El bono de término de conflicto, que es un pago único, compensa parte de esa pérdida transitoria. Para una remuneración líquida de $900.000, la diferencia entre un reajuste completo de 4,8% en diciembre y el 2,3% acordado equivale a unos $22.500 al mes; durante nueve meses suman cerca de $202.500, algo más que el bono de $180.000. En remuneraciones mayores la compensación es proporcionalmente menor, porque el bono baja a $90.000 o desaparece.</p>

<h2>Calendario de pagos</h2>
<ol class="steps">
<li><strong>Diciembre de 2026:</strong> aguinaldo de Navidad y bono de término de conflicto. Cada servicio define el día.</li>
<li><strong>Con la remuneración de diciembre o en un pago posterior:</strong> diferencia del reajuste de 2,3% desde el 1 de diciembre.</li>
<li><strong>Enero de 2027:</strong> bono de vacaciones, de $118.109 o $59.054.</li>
<li><strong>Marzo y junio de 2027:</strong> cuotas del bono escolar.</li>
<li><strong>1 de septiembre de 2027:</strong> segundo tramo del reajuste, de 2,54% según la estimación de Hacienda.</li>
</ol>
<p>Si estás evaluando postular a un cargo público en 2027, el reajuste ya forma parte de las rentas que verás en los avisos desde enero. Para entender grados, asignaciones y cómo se lee una renta bruta del Estado, profundiza en nuestra <a href="/guias/empleos-publicos-escala-unica-sueldos-chile-2027">guía de Empleos Públicos y Escala Única de Sueldos 2027</a>.</p>`,
  },

  // ============================================
  // ARTÍCULO 5: Cuentas de luz enero 2027
  // ============================================
  {
    slug: 'cuentas-de-luz-enero-2027-regiones-baja-sube',
    title: 'Cuentas de luz en enero de 2027: en qué regiones bajan, dónde suben y cuánto cambia tu boleta',
    seoTitle: 'Cuentas de luz enero 2027: regiones que bajan y suben',
    description:
      'Desde enero de 2027 la luz baja 4,4% en promedio. Variación por región, las tres regiones con alzas, boleta de ejemplo y subsidio eléctrico.',
    date: FECHA,
    updatedAt: FECHA,
    category: 'hogar',
    readingTime: 9,
    keywords: [
      'cuentas de luz enero 2027',
      'baja cuenta de luz 2027',
      'alza luz los rios los lagos',
      'tarifa electrica 2027 por region',
      'cuenta de luz magallanes 2027',
      'subsidio electrico 2027',
    ],
    relatedCalculators: [
      'calculadora-cuenta-luz',
      'calculadora-subsidio-electrico',
    ],
    relatedGuia: 'hogar-servicios-basicos-chile',
    disclaimerOrganismo: 'la Comisión Nacional de Energía y el Ministerio de Energía',
    sources: [
      { label: 'Ministerio de Energía · Confirmación de baja en las cuentas para 13 regiones', url: 'https://energia.gob.cl/noticias/nacional/ministra-rincon-confirma-baja-en-las-cuentas-de-electricidad-para-13-regiones-del-pais' },
      { label: 'Gobierno de Chile · Cuentas de la luz bajarían 4,4% desde enero de 2027', url: 'https://www.gob.cl/noticias/cuentas-de-la-luz-bajarian-un-44-en-promedio-desde-enero-de-2027' },
      { label: 'Comisión Nacional de Energía · Precio de Nudo Promedio', url: 'https://www.cne.cl/' },
      { label: 'Subsidio Eléctrico · Portal oficial', url: 'https://www.subsidioelectrico.cl/' },
    ],
    faq: [
      {
        question: '¿Cuánto bajan las cuentas de luz en enero de 2027?',
        answer:
          'En promedio nacional bajan 4,4%. Para un cliente residencial con consumo de 180 kWh al mes, la boleta sin IVA pasa de $39.008 a $37.286, una baja de $1.722, cerca de $2.050 con IVA incluido.',
      },
      {
        question: '¿En qué regiones sube la luz en enero de 2027?',
        answer:
          'Sube en tres regiones: Los Ríos (6%), Los Lagos (4,7%) y Magallanes (2,4%). En las otras 13 regiones baja, con las mayores caídas en Antofagasta (11%), Atacama (10,2%) y Arica y Parinacota (9,9%).',
      },
      {
        question: '¿Por qué sube la luz en Los Ríos y Los Lagos?',
        answer:
          'Por congestión en el sistema de transmisión, principalmente por el retraso en la ampliación de la línea Cautín-Ciruelos de 220 kV, que impide que esas regiones reciban energía en las mismas condiciones que el resto del país.',
      },
      {
        question: '¿Sigue el subsidio eléctrico en 2027?',
        answer:
          'Sí. La ley destina US$120 millones al subsidio eléctrico en 2027. Además, la Ley 21.866 permite al Ministerio de Energía fijar un subsidio mayor en las regiones con alzas de 2% o más, con cargo a esos mismos recursos.',
      },
      {
        question: '¿Cuándo vuelve a cambiar la tarifa eléctrica?',
        answer:
          'La tarifa regulada se fija por semestre. La próxima revisión del precio de nudo rige desde julio de 2027. Una minuta de la CNE estima que, sin nuevas medidas, Los Ríos y Los Lagos tendrían otra alza en el segundo semestre.',
      },
    ],
    content: `<p>Después de varios años de alzas, la mayoría de los hogares chilenos verá una baja en su cuenta de luz desde enero de 2027. La Comisión Nacional de Energía (CNE) publicó el 17 de noviembre de 2026 el informe técnico definitivo del precio de nudo promedio para el primer semestre de 2027, y la ministra de Energía, Ximena Rincón, reiteró el 13 de diciembre que la reducción promedio será de <strong>4,4%</strong>. La baja no es pareja: 13 regiones bajan y tres suben.</p>

<h2>Cuánto cambia una boleta típica</h2>
<p>La referencia que usa la autoridad es un cliente residencial con tarifa BT1a y un consumo de 180 kWh al mes, cercano al de una familia promedio. Para ese cliente, la boleta nacional promedio sin IVA pasa de <strong>$39.008 a $37.286</strong>: una baja de $1.722, que con IVA incluido se acerca a $2.050 al mes.</p>
<p>Ese promedio esconde diferencias grandes entre regiones. La tabla resume la cuenta tipo de 180 kWh antes y después de enero, sin IVA, según el informe de la CNE:</p>
<div class="table-responsive"><table><thead><tr><th>Región</th><th>Boleta vigente</th><th>Boleta desde enero</th><th>Variación</th></tr></thead><tbody>
<tr><td>Arica y Parinacota</td><td>$41.742</td><td>$37.592</td><td>−9,9%</td></tr>
<tr><td>Tarapacá</td><td>$40.491</td><td>$37.516</td><td>−7,3%</td></tr>
<tr><td>Antofagasta</td><td>$39.755</td><td>$35.377</td><td>−11,0%</td></tr>
<tr><td>Atacama</td><td>$39.716</td><td>$35.671</td><td>−10,2%</td></tr>
<tr><td>Coquimbo</td><td>$40.716</td><td>$37.294</td><td>−8,4%</td></tr>
<tr><td>Valparaíso</td><td>$42.673</td><td>$39.029</td><td>−8,5%</td></tr>
<tr><td>Metropolitana</td><td>$37.026</td><td>$35.556</td><td>−4,0%</td></tr>
<tr><td>O'Higgins</td><td>$38.435</td><td>$37.391</td><td>−2,7%</td></tr>
<tr><td>Maule</td><td>$39.839</td><td>$38.436</td><td>−3,5%</td></tr>
<tr><td>Ñuble</td><td>$42.591</td><td>$40.621</td><td>−4,6%</td></tr>
<tr><td>Biobío</td><td>$39.903</td><td>$38.303</td><td>−4,0%</td></tr>
<tr><td>La Araucanía</td><td>$42.933</td><td>$41.063</td><td>−4,4%</td></tr>
<tr><td>Los Ríos</td><td>$38.854</td><td>$41.186</td><td>+6,0%</td></tr>
<tr><td>Los Lagos</td><td>$39.196</td><td>$41.047</td><td>+4,7%</td></tr>
<tr><td>Aysén</td><td>$43.323</td><td>$41.994</td><td>−3,1%</td></tr>
<tr><td>Magallanes</td><td>$37.904</td><td>$38.806</td><td>+2,4%</td></tr>
</tbody></table></div>
<p>Con IVA, una boleta tipo en Antofagasta baja de $47.308 a $42.099, más de $5.200 al mes. En Valparaíso pasa de $50.781 a $46.445 y en la Región Metropolitana de $44.061 a $42.312. En Los Ríos, en cambio, sube de $46.236 a $49.011, y en Los Lagos de $46.643 a $48.846.</p>
<p>Dentro de cada región también hay diferencias por comuna, porque cada distribuidora tiene costos distintos. Calama anota una de las mayores bajas del país, de 12,4%, mientras Cochamó y Hualaihué, en Los Lagos, registran alzas de 13,1%.</p>

<h2>Por qué baja la luz en la mayor parte del país</h2>
<p>La cuenta de luz tiene tres grandes componentes: generación, transmisión y distribución. El ajuste de enero solo cambia el primero, a través del <strong>precio de nudo promedio</strong>, que refleja lo que pagan las distribuidoras por la energía que compran a los generadores en contratos de largo plazo.</p>
<p>Dos factores explican la baja. El primero es la entrada de contratos licitados en 2021, 2022 y 2025, con precios cercanos a US$67 por MWh, que reemplazan contratos antiguos de alrededor de US$100 por MWh. El segundo es el tipo de cambio: como esos contratos están en dólares, un peso más fuerte abarata la energía en la boleta. Ambos efectos se suman en el norte, donde las bajas superan el 9%.</p>

<h2>Por qué sube en Los Ríos, Los Lagos y Magallanes</h2>
<p>En Los Ríos y Los Lagos el problema no es el precio de la energía, sino el camino que recorre. Según el ${ext('https://energia.gob.cl/noticias/nacional/ministra-rincon-confirma-baja-en-las-cuentas-de-electricidad-para-13-regiones-del-pais', 'Ministerio de Energía')}, las alzas se explican por congestión en la transmisión, causada sobre todo por el retraso de la ampliación de la línea <strong>Cautín-Ciruelos de 220 kV</strong>. Mientras esa obra no esté lista, la energía barata del sistema no llega en las mismas condiciones al sur, y el costo de esa limitación se traslada a las boletas de la zona.</p>
<p>El informe definitivo dejó las alzas algo menores que las preliminares: Los Ríos pasó de 6,2% a 6% y Los Lagos de 4,9% a 4,7%. Magallanes, cuyo sistema eléctrico opera separado del Sistema Eléctrico Nacional, anota un alza de 2,4%.</p>
<aside class="callout callout--warning"><span class="callout__icon" aria-hidden="true">!</span><div class="callout__body"><strong>Ojo con julio:</strong> una minuta técnica de la CNE estima que, sin nuevas medidas, Los Ríos y Los Lagos volverían a tener alzas cercanas a 3,7% y 3,6% en el segundo semestre de 2027. Entre las soluciones en estudio está un sistema de baterías en la subestación Tineo.</div></aside>

<h2>Subsidio eléctrico 2027: más apoyo para las regiones con alza</h2>
<p>El subsidio eléctrico sigue vigente en 2027, con US$120 millones asignados por ley. La ${ext(LEY_21866, 'Ley 21.866')}, publicada el 24 de diciembre de 2026, permite al Ministerio de Energía fijar un <strong>subsidio mayor en las regiones cuya cuenta suba 2% o más en el semestre</strong>, condición que en enero cumplen Los Ríos, Los Lagos y Magallanes. Falta la resolución con los montos. Ese apoyo adicional sale de los mismos US$120 millones del año y no puede bajar el de las demás regiones (artículo 114).</p>
<p>Para recibir el subsidio hay que postular en cada convocatoria y cumplir los requisitos del Registro Social de Hogares; quienes ya lo tienen lo ven como un descuento en la boleta. Revisa requisitos, montos y fechas de la próxima convocatoria en <a href="/bonos-2027/subsidio-electrico-2027">subsidio eléctrico 2027</a> y estima el descuento con la <a href="/calculadoras/calculadora-subsidio-electrico">calculadora del subsidio eléctrico</a>.</p>

<h2>Cómo estimar tu propia boleta de enero</h2>
<p>La boleta tipo de 180 kWh sirve para comparar regiones, pero tu cuenta depende de cuánto consumes. Como el ajuste afecta principalmente el cargo por energía, la variación porcentual de tu boleta será parecida a la de tu región si consumes cerca de 180 kWh, y algo mayor si consumes más, porque los cargos fijos pesan menos en una cuenta grande.</p>
<div class="numeric-example">
<h3>Dos hogares con consumos distintos en la Región de Valparaíso</h3>
<ul>
<li><strong>Departamento con 120 kWh al mes:</strong> si su boleta con IVA era de unos $34.000, una baja cercana a 8% la dejaría en torno a $31.300.</li>
<li><strong>Casa con 350 kWh al mes:</strong> si pagaba unos $95.000, una baja de 8,5% significa unos $8.000 menos al mes, casi $97.000 en el semestre.</li>
</ul>
<p>Son estimaciones con el porcentaje regional; el valor exacto depende de tu distribuidora y tu comuna.</p>
</div>
<div class="numeric-example">
<h3>Un hogar en Santiago y otro en Puerto Montt</h3>
<ul>
<li><strong>Casa en la Región Metropolitana con 250 kWh al mes:</strong> si su boleta con IVA rondaba los $60.000, la baja regional de 4% significa unos $2.400 menos al mes, cerca de $14.400 en el semestre.</li>
<li><strong>Casa en Los Lagos con 200 kWh al mes:</strong> si pagaba unos $52.000, el alza de 4,7% suma alrededor de $2.450 mensuales, unos $14.700 en el semestre, salvo que el subsidio mayor compense parte del aumento.</li>
</ul>
</div>
<p>Para calcular tu boleta con tus kWh y la tarifa de tu región, usa la <a href="/calculadoras/calculadora-cuenta-luz">calculadora de cuenta de luz</a>. En la página de <a href="/cuentas-de-luz-enero-2027">cuentas de luz de enero de 2027</a> puedes comparar tu región con el resto del país.</p>

<h2>Qué cargos de tu boleta cambian y cuáles no</h2>
<p>La mayoría de los hogares tiene la tarifa BT1a, una tarifa simple en baja tensión. Su boleta se arma con un cargo fijo mensual, un cargo por servicio público, un cargo por transporte de electricidad y el cargo por energía, que es el valor del kWh multiplicado por tu consumo. El ajuste de enero modifica principalmente ese último, porque es donde se traspasa el precio de nudo de los contratos de generación.</p>
<p>Los cargos de distribución, que pagan las redes de tu comuna, y los de transmisión siguen sus propios procesos de fijación. Por eso dos hogares con el mismo consumo en regiones distintas pueden pagar montos diferentes aunque su variación porcentual sea parecida, y por eso la boleta tipo de una región como Aysén sigue siendo de las más altas del país pese a bajar 3,1%.</p>

<h2>Contexto: de las alzas de 2024 y 2025 a la baja de 2027</h2>
<p>La baja de enero llega después de un período de fuertes alzas. Tras el fin del congelamiento tarifario en 2024, las cuentas subieron en varias etapas para recuperar la deuda acumulada con los generadores durante los años de tarifas fijas. El subsidio eléctrico nació precisamente para amortiguar ese impacto en los hogares más vulnerables.</p>
<p>La reducción de 2027 no devuelve las tarifas a los niveles anteriores al descongelamiento, pero marca un cambio de tendencia en 13 regiones, impulsado por contratos de generación más baratos que siguen entrando en vigencia. Para los hogares del sur, en cambio, el alivio dependerá de que se terminen las obras de transmisión pendientes.</p>

<h2>Cuándo se nota el cambio en la boleta</h2>
<p>Las nuevas tarifas rigen desde enero de 2027, pero la boleta se emite después del período de lectura. Si tu medidor se lee a mediados de mes, la primera boleta con las tarifas nuevas puede mezclar días de diciembre, con la tarifa antigua, y días de enero, con la nueva. El efecto completo se ve en la boleta de febrero.</p>
<ol class="steps">
<li><strong>Revisa el período de lectura</strong> en tu boleta de enero para saber cuántos días se cobraron con la tarifa nueva.</li>
<li><strong>Compara el cargo por energía</strong> por kWh con el de tu boleta anterior: es donde debe aparecer la baja o el alza.</li>
<li><strong>Si tienes subsidio eléctrico,</strong> verifica que el descuento siga aplicándose y, si vives en Los Ríos, Los Lagos o Magallanes, que refleje el monto mayor cuando se implemente.</li>
<li><strong>Anota la fecha de julio:</strong> la siguiente fijación tarifaria puede cambiar de nuevo el panorama, sobre todo en el sur.</li>
</ol>
<p>Para entender cómo se arman las cuentas de luz, agua y gas, y cómo bajar el gasto mensual del hogar, profundiza en nuestra <a href="/guias/hogar-servicios-basicos-chile">guía de servicios básicos del hogar</a>.</p>`,
  },
];
