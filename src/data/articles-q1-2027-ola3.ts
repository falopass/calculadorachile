// ============================================
// Q1 2027 — Ola 3: 6 artículos
// 1. lista-utiles-escolares-2027-por-curso-que-no-pueden-exigir (educacion)
// 2. uniforme-escolar-chile-2027-precios-derechos-sernac (educacion)
// 3. bono-marzo-2027-fecha-de-pago-quienes-reciben-monto (beneficios)
// 4. subsidio-ds19-requisitos-2027-casas-con-subsidio (vivienda)
// 5. subsidio-familiar-fecha-de-pago-automatico-bono-gas-2027 (beneficios)
// 6. pgu-febrero-2027-reajuste-ipc-requisitos-fecha-pago (pension)
// Fecha editorial: 2026-12-19. Cifras verificadas ese día en SERNAC
// (Reporte Escolares 2026), Superintendencia de Educación, JUNAEB, IPS,
// ChileAtiende, Minvu, Superintendencia de Pensiones, INE y SII.
// Los montos 2027 que dependen del IPC de 2026 se presentan como
// escenarios rotulados; los montos fijos están anclados a una fuente.
// ============================================

import type { Article } from './articles';
import { extLink } from './ext-link';
import {
  CALENDARIOS_AFP_2027,
  CALENDARIOS_ASEGURADORAS_2027,
  CALENDARIO_CAPREDENA_2027,
  FECHA_REVISION_CALENDARIOS,
  filasPagoPensiones2027,
} from '@/lib/estado-2027/fechas-pago-pensiones-2027';

const FECHA = '2026-12-19';

const ext = extLink;

export const ARTICULOS_Q1_2027_OLA3: Article[] = [
  // ============================================
  // ARTÍCULO 1: Lista de útiles escolares 2027
  // ============================================
  {
    slug: 'lista-utiles-escolares-2027-por-curso-que-no-pueden-exigir',
    title: 'Lista de útiles escolares 2027 por curso: qué piden en cada nivel y qué no pueden exigir',
    seoTitle: 'Lista de útiles escolares 2027: qué no pueden exigir',
    description:
      'Qué trae la lista de útiles 2027 en prebásica, básica y media, cuánto cuesta según SERNAC, qué no puede exigir el colegio y cómo comprar más barato.',
    date: FECHA,
    updatedAt: FECHA,
    category: 'educacion',
    readingTime: 9,
    keywords: [
      'lista de utiles escolares 2027',
      'lista de utiles por curso',
      'utiles escolares 2027',
      'que no pueden pedir en la lista de utiles',
      'utiles escolares meiggs',
      'cotizador escolar sernac',
      'superintendencia de educacion utiles',
    ],
    relatedCalculators: [
      'calculadora-aporte-familiar-permanente',
      'calculadora-subsidio-familiar-suf',
      'calculadora-asignacion-familiar',
    ],
    relatedGuia: 'utiles-escolares-y-uniformes-chile-2027-precios-sernac-junaeb',
    disclaimerOrganismo: 'la Superintendencia de Educación, el SERNAC y JUNAEB',
    sources: [
      { label: 'SERNAC · Reporte de precios Escolares 2026 (PDF)', url: 'https://www.sernac.cl/portal/604/articles-88088_archivo_01.pdf' },
      { label: 'SERNAC · Cotizador escolar', url: 'https://www.sernac.cl/app/cotizador-escolar/' },
      { label: 'Superintendencia de Educación · Normativa sobre útiles, textos y uniformes', url: 'https://www.supereduc.cl/prensa/atencion-apoderados-informate-sobre-la-normativa-respecto-a-utiles-textos-y-uniformes-de-cara-al-regreso-a-clases' },
      { label: 'JUNAEB · Programa Útiles Escolares', url: 'https://www.junaeb.cl/programa-utiles-escolares' },
    ],
    faq: [
      {
        question: '¿El colegio puede pedir resmas de papel, cloro o papel higiénico en la lista de útiles?',
        answer:
          'No como exigencia. La Superintendencia de Educación indica que la lista solo puede incluir materiales de uso pedagógico del estudiante. Artículos de aseo, de oficina o de mantención del establecimiento pueden pedirse como aporte voluntario, pero no condicionar la matrícula ni la asistencia.',
      },
      {
        question: '¿Me pueden obligar a comprar una marca o en una librería determinada?',
        answer:
          'No. La lista puede describir el material (por ejemplo, cuaderno universitario de 100 hojas cuadro grande), pero no exigir una marca ni un proveedor. Puedes comprar donde te resulte más conveniente, incluido el comercio mayorista o tiendas en línea.',
      },
      {
        question: '¿Qué pasa si mi hijo llega sin todos los útiles el primer día de clases?',
        answer:
          'El establecimiento no puede impedirle entrar a clases, dejarlo fuera de actividades ni sancionarlo por no tener la lista completa. Lo razonable es conversar con el profesor jefe y acordar un plazo para completar los materiales.',
      },
      {
        question: '¿Cuánto cuesta la lista de útiles escolares para 2027?',
        answer:
          'El SERNAC aún no publica su reporte de precios para la temporada 2027. La referencia más reciente es la de 2026: una lista de 22 productos costaba entre $24.900 y $66.610 por semestre según la tienda y las marcas elegidas.',
      },
      {
        question: '¿Cómo sé si mi hijo recibe el set de útiles de JUNAEB?',
        answer:
          'El set no se postula: JUNAEB lo asigna a estudiantes de establecimientos públicos y particulares subvencionados según su focalización y lo entrega en el colegio. Pregunta al encargado JUNAEB del establecimiento antes de comprar la lista completa.',
      },
    ],
    content: `<p>Entre diciembre y enero los colegios envían la lista de útiles para el año siguiente, y con ella aparece la misma duda en muchas casas: ¿todo lo que aparece ahí es obligatorio? Para el año escolar que comienza el <strong>miércoles 3 de marzo de 2027</strong>, las reglas siguen siendo las mismas que fija la Superintendencia de Educación: la lista debe servir al aprendizaje del estudiante, no al funcionamiento del colegio. Este artículo repasa qué piden normalmente los colegios en cada nivel, cuánto cuesta reunir esos materiales y qué ítems puedes cuestionar sin miedo a represalias.</p>

<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">i</span><div class="callout__body"><strong>Respuesta corta:</strong> el colegio puede pedir materiales pedagógicos para uso del propio alumno, pero no puede exigir marcas, proveedores específicos, artículos de aseo o de oficina para el establecimiento, ni dejar a un estudiante fuera de clases por no tener la lista completa. Así lo recuerda la ${ext('https://www.supereduc.cl/prensa/atencion-apoderados-informate-sobre-la-normativa-respecto-a-utiles-textos-y-uniformes-de-cara-al-regreso-a-clases', 'Superintendencia de Educación')}.</div></aside>

<h2>Qué suele incluir la lista de útiles según el curso</h2>
<p>No existe una lista nacional única: cada establecimiento arma la suya según su proyecto educativo y los textos que usa. Aun así, al revisar listas de distintos colegios aparecen patrones bastante estables por nivel. La tabla resume lo que es habitual encontrar y en qué conviene fijarse antes de salir a comprar.</p>
<div class="table-responsive"><table><thead><tr><th>Nivel</th><th>Materiales frecuentes</th><th>Qué revisar</th></tr></thead><tbody>
<tr><td>Prekínder y kínder</td><td>Lápices de cera gruesos, plasticina, témpera, pegamento en barra, tijera punta roma, carpeta con elástico, block de dibujo</td><td>Que los materiales sean para el trabajo del niño y no un stock general de sala</td></tr>
<tr><td>1.° a 4.° básico</td><td>Cuadernos college de caligrafía y matemática, lápiz grafito, goma, sacapuntas con depósito, lápices de colores, estuche</td><td>Cantidad de cuadernos por asignatura; muchos alcanzan para todo el año</td></tr>
<tr><td>5.° a 8.° básico</td><td>Cuadernos universitarios, regla, transportador, compás, calculadora básica, diccionario, materiales de artes y tecnología</td><td>Calculadoras o diccionarios de cursos anteriores suelen servir de nuevo</td></tr>
<tr><td>1.° a 4.° medio</td><td>Cuadernos universitarios o carpetas de argollas, calculadora científica, tabla periódica, materiales para laboratorio y artes</td><td>Que no se exija una marca o un modelo específico de calculadora</td></tr>
</tbody></table></div>
<p>En prebásica la lista suele ser más larga y con más materiales de consumo, porque buena parte del trabajo ocurre con témperas, papeles y masas. En la enseñanza media el volumen baja, pero aparecen ítems más caros, como la calculadora científica. Si tienes hijos en dos niveles distintos, ordena primero lo que puede compartirse (reglas, tijeras, diccionario) y compra después lo individual.</p>

<h2>Cuánto cuesta completar la lista en 2027</h2>
<p>El SERNAC publica cada verano un reporte de precios escolares. El de la temporada 2027 todavía no está disponible a la fecha de este artículo, de modo que la referencia más reciente es el ${ext('https://www.sernac.cl/portal/604/articles-88088_archivo_01.pdf', 'Reporte Escolares 2026')}. Ese estudio cotizó una canasta de 22 productos de una lista básica y encontró que reunirla costaba <strong>desde $24.900 hasta $66.610 por semestre</strong>, dependiendo del comercio y de las marcas.</p>
<p>Las diferencias más llamativas aparecieron en productos pequeños. Un mismo tipo de lápiz pasta podía comprarse por $110 o por $3.990, y una goma de borrar iba de $100 a $1.990. Ninguno de esos montos por sí solo arruina un presupuesto, pero sumados en una lista de más de veinte ítems explican por qué dos familias con la misma lista pueden gastar casi el triple una que la otra.</p>
<p>Para estimar tu propio gasto, cuenta los ítems de la lista, separa los que ya tienes en casa y aplica la regla del rango: si compras todo en comercio mayorista o en grandes superficies con marcas propias, tu cuenta se acercará al piso del SERNAC; si eliges marcas reconocidas y compras en librerías de barrio en la última semana de febrero, irás al techo. El ${ext('https://www.sernac.cl/app/cotizador-escolar/', 'cotizador escolar del SERNAC')} permite comparar tiendas producto por producto cuando la institución actualiza sus datos.</p>

<h2>Lo que el colegio no puede exigir en la lista</h2>
<p>La normativa educacional distingue entre lo que el colegio puede solicitar y lo que puede imponer. Estas son las prohibiciones que la Superintendencia de Educación ha reiterado en sus orientaciones a apoderados:</p>
<ul>
<li><strong>Materiales de aseo o de oficina para el establecimiento.</strong> Papel higiénico, toallas de papel, cloro, resmas para la fotocopiadora o plumones para la pizarra son gastos de funcionamiento. Pueden pedirse como colaboración voluntaria, nunca como requisito.</li>
<li><strong>Marcas determinadas.</strong> La lista puede describir el producto con detalle (tamaño, tipo de hoja, cantidad), pero no indicar una marca obligatoria.</li>
<li><strong>Proveedores exclusivos.</strong> Ningún establecimiento puede obligarte a comprar en una librería, tienda o plataforma específica, ni a pagarle directamente al colegio por un pack armado.</li>
<li><strong>Sanciones por no tener los útiles.</strong> No se puede negar la matrícula, impedir el ingreso a clases, excluir de una evaluación ni aplicar medidas disciplinarias porque falten materiales.</li>
</ul>
<p>Si detectas alguna de estas situaciones, el primer paso es conversarlo con el profesor jefe o la dirección. Si no hay respuesta, puedes presentar una denuncia ante la Superintendencia de Educación. Cuando el problema involucra a un proveedor que actúa en coordinación con el establecimiento, la Superintendencia ha señalado que puede derivar antecedentes a la Fiscalía Nacional Económica.</p>

<h2>Qué sí puede pedir el colegio y cómo negociar la lista</h2>
<p>Que un ítem sea cuestionable no significa que todos lo sean. El colegio sí puede pedir cuadernos, lápices, materiales de artes o de laboratorio que use el propio estudiante, y puede fijar características para que el trabajo en clase sea parejo, por ejemplo que todos tengan cuadernos de cuadro grande en primero básico. También puede recomendar libros de lectura complementaria, aunque en ese caso conviene preguntar si existen ejemplares en la biblioteca del establecimiento.</p>
<p>Una conversación breve en la primera reunión de apoderados suele resolver más que un reclamo formal. Algunas preguntas útiles:</p>
<ul>
<li>¿Cuántos cuadernos se usan realmente en el año? Muchas listas piden uno por asignatura y por semestre, aunque al final del año quedan hojas en blanco.</li>
<li>¿Se pueden reutilizar materiales del año anterior, como estuches, reglas, compases o mochilas en buen estado?</li>
<li>¿Los materiales de artes son individuales o se guardan en la sala para uso compartido? Si son compartidos, la lista se puede ajustar por curso.</li>
<li>¿Hay un plazo razonable para completar la lista? Comprar en abril, cuando bajan los precios, es una alternativa legítima.</li>
</ul>

<h2>Dónde comprar: Meiggs, mayoristas, supermercados y tiendas en línea</h2>
<p>El barrio Meiggs, en Estación Central, sigue siendo el punto de referencia en Santiago para comprar útiles por volumen. Los precios por unidad bajan cuando se compran packs de cuadernos o cajas de lápices, por lo que conviene organizarse con otros apoderados del curso y repartir. En regiones, el equivalente suelen ser los mayoristas de cada ciudad y las ferias escolares que algunas municipalidades organizan en enero y febrero.</p>
<p>Los supermercados y grandes tiendas ofrecen marcas propias con precios cercanos al piso del SERNAC, aunque la variedad es menor y los quiebres de stock son frecuentes en la segunda quincena de febrero. Las tiendas en línea permiten comparar con calma, pero hay que sumar el despacho y revisar plazos de entrega, que en temporada escolar pueden alargarse más de una semana.</p>
<p>Un orden práctico de compra: primero los ítems caros y durables (calculadora, mochila, estuche), luego los cuadernos por volumen, y al final los materiales de consumo que se agotan rápido. Así, si el presupuesto no alcanza, lo que queda pendiente es lo más barato y fácil de conseguir en marzo.</p>

<h2>El set de útiles de JUNAEB: quién lo recibe y cuándo llega</h2>
<p>JUNAEB entrega cada año un set de útiles a estudiantes de establecimientos públicos y particulares subvencionados que cumplen su criterio de focalización. No hay postulación: el beneficio se asigna con la información que JUNAEB ya tiene y se entrega en el colegio. En 2026 se repartieron más de 1,9 millones de sets, con distribución desde la segunda quincena de febrero.</p>
<p>Si tu hijo podría ser beneficiario, pregunta al encargado JUNAEB del establecimiento antes de comprar todo. El set cubre materiales básicos como cuadernos, lápices y goma, por lo que puedes concentrar tu gasto en lo que el set no incluye. El detalle de contenidos por nivel aparece en la página del ${ext('https://www.junaeb.cl/programa-utiles-escolares', 'Programa Útiles Escolares')}.</p>

<h2>Calendario de compra y apoyos que llegan antes de marzo</h2>
<p>Planificar el gasto según las fechas en que entra dinero al hogar ayuda a no endeudarse en la tarjeta. El <a href="/bonos-2027/bono-marzo-2027">Bono Marzo 2027</a> se paga en tres grupos entre la segunda quincena de febrero y la segunda semana de marzo, y el monto 2027 se conocerá tras el reajuste por IPC del 1 de febrero. Puedes estimar cuánto te corresponde con la <a href="/calculadoras/calculadora-aporte-familiar-permanente">calculadora de Aporte Familiar Permanente</a>.</p>
<div class="table-responsive"><table><thead><tr><th>Período</th><th>Qué hacer</th></tr></thead><tbody>
<tr><td>Diciembre</td><td>Recibir la lista, revisar qué materiales sirven del año anterior y detectar ítems que no corresponden</td></tr>
<tr><td>Enero</td><td>Comparar precios, organizar compras colectivas y aprovechar ofertas antes de la temporada alta</td></tr>
<tr><td>Febrero</td><td>Confirmar si llega el set JUNAEB y comprar lo restante; evitar la última semana, cuando suben los precios</td></tr>
<tr><td>Marzo y abril</td><td>Completar ítems menores; consultar con el profesor jefe qué materiales se usan realmente</td></tr>
</tbody></table></div>
<p>Para la mirada completa del gasto escolar, que incluye uniforme, set JUNAEB y calendario del año, revisa la <a href="/guias/utiles-escolares-y-uniformes-chile-2027-precios-sernac-junaeb">guía de útiles y uniformes 2027</a> y la sección especial de <a href="/utiles-escolares-2027">útiles escolares 2027</a>. Si tu duda es el uniforme, en el artículo sobre <a href="/blog/uniforme-escolar-chile-2027-precios-derechos-sernac">uniforme escolar 2027</a> revisamos precios y reglas de uso.</p>

<h2>Cómo reclamar si la lista no cumple la norma</h2>
<p>Ante una exigencia indebida, guarda una copia de la lista (foto o PDF) y cualquier comunicación del colegio que muestre que el ítem es obligatorio o que hay sanción por no traerlo. Con eso puedes ingresar una denuncia en el sitio de la Superintendencia de Educación, que no exige abogado y permite hacer seguimiento en línea. Si el problema es con una tienda, por ejemplo un precio publicado que no se respeta o un producto defectuoso, el canal correcto es el SERNAC.</p>
<p>Recuerda que estos derechos aplican tanto en colegios municipales y de los Servicios Locales de Educación Pública como en particulares subvencionados. En los particulares pagados también rige la prohibición de exigir marcas o proveedores, aunque el contrato de prestación de servicios educacionales puede detallar otros compromisos que conviene leer antes de firmar la matrícula.</p>`,
  },

  // ============================================
  // ARTÍCULO 2: Uniforme escolar 2027
  // ============================================
  {
    slug: 'uniforme-escolar-chile-2027-precios-derechos-sernac',
    title: 'Uniforme escolar 2027: cuánto cuesta, quién decide su uso y qué derechos tienes',
    seoTitle: 'Uniforme escolar 2027: precios SERNAC y tus derechos',
    description:
      'Precios del uniforme escolar según SERNAC, quién decide si es obligatorio, qué pasa si tu hijo no lo tiene en marzo y cómo ahorrar en jumper y buzo.',
    date: FECHA,
    updatedAt: FECHA,
    category: 'educacion',
    readingTime: 9,
    keywords: [
      'uniforme escolar 2027',
      'precio uniforme escolar',
      'uniforme escolar sernac',
      'uniforme escolar obligatorio',
      'decreto 215 uniforme escolar',
      'jumper escolar precio',
      'buzo colegio precio',
    ],
    relatedCalculators: [
      'calculadora-aporte-familiar-permanente',
      'calculadora-asignacion-familiar',
      'calculadora-sueldo-liquido',
    ],
    relatedGuia: 'utiles-escolares-y-uniformes-chile-2027-precios-sernac-junaeb',
    disclaimerOrganismo: 'la Superintendencia de Educación y el SERNAC',
    sources: [
      { label: 'SERNAC · Reporte de precios Escolares 2026 (PDF)', url: 'https://www.sernac.cl/portal/604/articles-88088_archivo_01.pdf' },
      { label: 'Superintendencia de Educación · Lo que debe saber sobre el uso de uniforme escolar', url: 'https://www.supereduc.cl/contenidos-de-interes/lo-que-debe-saber-sobre-el-uso-de-uniforme-escolar' },
      { label: 'Superintendencia de Educación · Normativa sobre útiles, textos y uniformes', url: 'https://www.supereduc.cl/prensa/atencion-apoderados-informate-sobre-la-normativa-respecto-a-utiles-textos-y-uniformes-de-cara-al-regreso-a-clases' },
      { label: 'ChileAtiende · Aporte Familiar Permanente', url: 'https://www.chileatiende.gob.cl/fichas/38913-aporte-familiar-permanente' },
    ],
    faq: [
      {
        question: '¿El uniforme escolar es obligatorio en Chile?',
        answer:
          'Depende de cada establecimiento. El Decreto 215 de 2009 del Mineduc permite que el colegio establezca un uniforme, pero la decisión debe tomarse con participación de la comunidad escolar, en especial del Consejo Escolar y del centro de padres, y quedar en el reglamento interno.',
      },
      {
        question: '¿Pueden dejar a mi hijo sin clases por no llevar uniforme?',
        answer:
          'No. La Superintendencia de Educación señala que el incumplimiento del uniforme no puede sancionarse con la prohibición de ingresar al establecimiento, la suspensión o la exclusión de actividades educativas. La dirección incluso puede eximir temporalmente a un estudiante por razones justificadas.',
      },
      {
        question: '¿Cuánto cuesta un uniforme escolar completo?',
        answer:
          'En el reporte 2026 del SERNAC, un uniforme con jumper costaba entre $55.920 y $124.920, y la versión con pantalones llegaba hasta $146.920 en el precio más alto, sin contar zapatos ni mochila. El reporte 2027 aún no se publica.',
      },
      {
        question: '¿El colegio puede exigir que compre el uniforme en una tienda específica?',
        answer:
          'No. El uniforme debe poder adquirirse en el lugar que la familia prefiera. El colegio puede definir colores y modelo, pero no imponer marca ni proveedor, y tampoco exigir prendas con insignias que solo vende un comercio.',
      },
      {
        question: '¿Puede cambiarse el uniforme de un año a otro?',
        answer:
          'Un cambio de uniforme debe acordarse con la comunidad escolar y comunicarse con anticipación. Si se aprueba, lo razonable es fijar un período de transición para que las familias usen las prendas que ya compraron.',
      },
    ],
    content: `<p>El uniforme es, junto con la matrícula y la lista de útiles, uno de los gastos que más pesan en el regreso a clases. A diferencia de los cuadernos, que se renuevan cada año, un jumper o un buzo bien elegido puede durar dos o tres temporadas, de modo que la decisión de compra tiene más de inversión que de gasto puntual. Aquí revisamos cuánto cuesta vestir a un estudiante para el año escolar que parte el <strong>3 de marzo de 2027</strong>, quién decide si el uniforme es obligatorio y qué protecciones tienen las familias cuando no pueden comprarlo a tiempo.</p>

<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">i</span><div class="callout__body"><strong>En resumen:</strong> el uniforme solo es exigible si el colegio lo acordó con su comunidad y lo incluyó en el reglamento interno. Aun así, ningún estudiante puede quedar sin clases por no tenerlo, y la familia elige dónde comprarlo. Las reglas están resumidas por la ${ext('https://www.supereduc.cl/contenidos-de-interes/lo-que-debe-saber-sobre-el-uso-de-uniforme-escolar', 'Superintendencia de Educación')}.</div></aside>

<h2>Precio del uniforme escolar: lo que midió el SERNAC</h2>
<p>El último estudio disponible del SERNAC sobre la temporada escolar, publicado a comienzos de 2026, cotizó prendas en decenas de comercios de todo el país. Las cifras siguen siendo la mejor referencia mientras no salga el reporte de 2027, que normalmente se conoce entre enero y febrero.</p>
<div class="table-responsive"><table><thead><tr><th>Conjunto cotizado</th><th>Precio más bajo</th><th>Precio más alto</th></tr></thead><tbody>
<tr><td>Uniforme con jumper (niñas)</td><td>$55.920</td><td>$124.920</td></tr>
<tr><td>Uniforme con pantalón (niños)</td><td>No informado por separado</td><td>$146.920</td></tr>
<tr><td>Uniforme más lista de útiles, por año</td><td>$105.720</td><td>$258.140 (niñas) / $280.140 (niños)</td></tr>
</tbody></table></div>
<p class="text-sm">Fuente: ${ext('https://www.sernac.cl/portal/604/articles-88088_archivo_01.pdf', 'SERNAC, Reporte Escolares 2026')}. Los precios no incluyen calzado ni mochila.</p>
<p>La brecha entre el valor más bajo y el más alto supera los $69.000 en el caso del jumper y los $90.000 en la versión con pantalón. Parte de esa diferencia responde a la calidad de la tela y las terminaciones, pero otra parte se explica por el canal de venta: las tiendas especializadas en uniformes de un colegio en particular tienden a ubicarse en el extremo superior, mientras que los supermercados y las ferias escolares ofrecen prendas genéricas en el inferior.</p>

<h2>Quién decide si el uniforme es obligatorio</h2>
<p>El marco legal es el <strong>Decreto 215 de 2009</strong> del Ministerio de Educación, que regula el uso del uniforme escolar. Ese reglamento no obliga a ningún colegio a tener uniforme; permite que cada establecimiento lo establezca si su comunidad lo considera adecuado. Para hacerlo, la decisión debe considerar la opinión del Consejo Escolar, del centro de padres y apoderados y, cuando corresponde, de los estudiantes, y quedar escrita en el reglamento interno que se entrega al momento de la matrícula.</p>
<p>Esto tiene una consecuencia práctica: si el reglamento no menciona el uniforme o lo deja como opcional, el colegio no puede exigirlo de un día para otro. Y si existe, lo que el colegio puede fijar es el modelo y los colores, no dónde se compra ni qué marca se usa.</p>

<h2>Qué no pueden hacer los colegios con el uniforme</h2>
<ul>
<li><strong>Impedir el ingreso o la asistencia a clases</strong> porque el estudiante no lleva uniforme o lo lleva incompleto.</li>
<li><strong>Sancionar con suspensión o exclusión</strong> de evaluaciones, actividades o salidas pedagógicas por motivos de vestimenta.</li>
<li><strong>Obligar a comprar en un proveedor determinado</strong>, sea una tienda, el propio colegio o un sitio en línea.</li>
<li><strong>Exigir marcas</strong> o prendas con logotipos que solo vende un comercio.</li>
<li><strong>Desconocer la identidad de género</strong> del estudiante: las orientaciones de la Superintendencia piden que el reglamento permita usar el uniforme que corresponda a esa identidad.</li>
</ul>
<p>Además, el director del establecimiento puede <strong>eximir</strong> del uso total o parcial del uniforme por un período determinado cuando existen razones justificadas, como dificultades económicas de la familia. Solicitarlo por escrito al inicio del año deja constancia y evita conflictos con inspectoría.</p>

<h2>Cuándo y cómo puede cambiarse un uniforme</h2>
<p>Los cambios de diseño son uno de los reclamos más comunes, porque obligan a desechar prendas en buen estado. Un cambio debe pasar por el mismo proceso participativo con que se creó el uniforme original y comunicarse con anticipación suficiente para que las familias puedan planificar la compra. Lo recomendable es que el colegio fije un período de transición en que ambos modelos convivan, de modo que nadie tenga que comprar de nuevo antes de que la prenda antigua deje de quedarle al estudiante.</p>
<p>Si el colegio anuncia un cambio en diciembre para aplicarlo en marzo sin consulta ni transición, puedes pedir por escrito el acta del Consejo Escolar donde se aprobó. Si no existe, o si se condiciona la matrícula a comprar el nuevo modelo, corresponde una denuncia ante la Superintendencia de Educación.</p>

<h2>Cómo ahorrar en uniforme sin perder calidad</h2>
<p>Las familias que más ahorran combinan tres estrategias: comprar en el momento adecuado, priorizar las prendas que más se desgastan y reutilizar lo que se pueda.</p>
<ul>
<li><strong>Compra una talla arriba en prendas de abrigo.</strong> El polerón o el chaleco suelen durar más de un año si se elige con margen; las poleras de diario, en cambio, conviene comprarlas a la talla.</li>
<li><strong>Prioriza el buzo deportivo.</strong> Es la prenda que más se usa y se lava, por lo que la calidad de la tela importa más que en el uniforme formal.</li>
<li><strong>Usa los roperos solidarios y ferias de segunda mano.</strong> Muchos centros de padres organizan intercambios en diciembre y marzo. Las prendas genéricas, como pantalón gris o falda azul marino, son fáciles de encontrar.</li>
<li><strong>Compara precio por uso.</strong> Un jumper de $25.000 que dura dos años sale más barato que uno de $15.000 que se deshilacha en seis meses.</li>
<li><strong>Revisa si el colegio permite prendas genéricas con insignia cosida.</strong> Comprar la insignia por separado y coserla en una prenda estándar reduce bastante el costo.</li>
</ul>

<h2>Ejemplo de presupuesto para dos hijos</h2>
<p>Supongamos una familia con dos hijos en básica, uno que necesita uniforme nuevo completo y otro que puede heredar parte del de su hermano. Si el primero compra un conjunto con pantalón cercano al precio más bajo medido por el SERNAC, unos $56.000, y el segundo solo necesita polera, polerón y buzo por un tercio de ese valor, el gasto total en uniforme ronda los $75.000. Si en cambio ambos compran todo nuevo en tienda especializada, la cuenta puede superar los $250.000.</p>
<p>Ese rango coincide con lo que muchas familias reciben por <a href="/bonos-2027/bono-marzo-2027">Bono Marzo</a>: en 2026, el Aporte Familiar Permanente fue de $66.834 por carga, y para 2027 se reajustará por IPC el 1 de febrero. Con la <a href="/calculadoras/calculadora-aporte-familiar-permanente">calculadora de Aporte Familiar Permanente</a> puedes estimar cuánto cubriría en tu caso, y con la de <a href="/calculadoras/calculadora-asignacion-familiar">asignación familiar</a> revisar si tus cargas están en un tramo con pago.</p>

<h2>Cuándo conviene comprar el uniforme</h2>
<p>El precio del uniforme se mueve con la demanda. Entre la última semana de febrero y la primera de marzo se concentran las compras, los probadores tienen filas y las tallas más comunes se agotan, lo que deja poco margen para comparar. Comprar en enero, o incluso en las liquidaciones de diciembre, permite elegir con calma y revisar costuras y telas. La excepción son los niños que están creciendo rápido: para ellos conviene esperar lo más posible antes de comprar pantalones y faldas, y adelantar en cambio las prendas con más holgura, como polerones y parkas.</p>
<p>Otra opción es dividir la compra: en febrero solo lo indispensable para la primera semana de clases, y el resto después de recibir el Bono Marzo o la remuneración de marzo. Como el colegio no puede impedir la asistencia por falta de uniforme, no hay motivo para endeudarse en cuotas con interés por adelantar toda la compra.</p>

<h2>Buzo, zapatos y accesorios: qué puede pedir el colegio</h2>
<p>El reglamento puede indicar un buzo deportivo con colores definidos para educación física, y también el color de los zapatos o zapatillas. Lo que no puede hacer es exigir una marca de calzado ni un modelo que solo vende una tienda. Mochilas, estuches y loncheras no forman parte del uniforme, de modo que la familia puede elegirlos libremente. Si la lista de prendas incluye ítems como delantal o cotona para los primeros cursos, aplica la misma regla: el colegio puede fijar color y tipo, pero la compra es donde la familia prefiera.</p>

<h2>Uniforme, útiles y otros gastos de marzo</h2>
<p>El uniforme no es el único gasto de inicio de año. La lista de útiles, la matrícula en particulares pagados, el transporte escolar y los textos de lectura complementaria se concentran en las mismas semanas. Para ordenar ese presupuesto, la <a href="/guias/utiles-escolares-y-uniformes-chile-2027-precios-sernac-junaeb">guía de útiles y uniformes 2027</a> reúne precios, apoyos estatales y el calendario escolar. Si quieres revisar qué materiales puede exigir el colegio, el artículo sobre la <a href="/blog/lista-utiles-escolares-2027-por-curso-que-no-pueden-exigir">lista de útiles 2027</a> detalla cada caso, y en la sección de <a href="/utiles-escolares-2027">útiles escolares 2027</a> encuentras herramientas para comparar.</p>

<h2>Dónde reclamar</h2>
<p>Las exigencias indebidas del colegio sobre el uniforme se denuncian ante la Superintendencia de Educación, con copia del reglamento interno y de la comunicación recibida. Los problemas con la tienda, como prendas que se desarman a las pocas semanas, cobros distintos al precio exhibido o negativa a cambiar una talla dentro del plazo ofrecido, corresponden al SERNAC. Guardar la boleta y fotografiar la etiqueta de la prenda facilita cualquier reclamo posterior.</p>
<p>Las familias que no pueden comprar el uniforme por razones económicas no deben esperar a que surja un conflicto: una carta simple a la dirección pidiendo la exención temporal, con copia al profesor jefe, suele bastar para que el estudiante asista con ropa de calle sin problemas mientras se resuelve la compra.</p>`,
  },

  // ============================================
  // ARTÍCULO 3: Bono Marzo 2027, fecha de pago
  // ============================================
  {
    slug: 'bono-marzo-2027-fecha-de-pago-quienes-reciben-monto',
    title: 'Bono Marzo 2027: consultar con RUT y fecha de pago por grupo',
    seoTitle: 'Bono Marzo 2027: consultar con RUT y fecha de pago',
    seoDescription:
      'Revisa cuándo pagan el Bono Marzo 2027 por grupo (febrero y marzo) y cómo consultar con tu RUT en aportefamiliar.cl. Requisitos y monto IPC.',
    description:
      'Consulta el Bono Marzo 2027 en aportefamiliar.cl con tu RUT. Se paga en tres grupos, desde la segunda quincena de febrero hasta la segunda semana de marzo.',
    date: FECHA,
    updatedAt: '2026-12-30',
    category: 'beneficios',
    readingTime: 9,
    keywords: [
      'bono marzo 2027',
      'bono marzo 2027 fecha de pago',
      'bono marzo consulta rut',
      'quienes reciben el bono marzo',
      'aporte familiar permanente fecha de pago',
      'cuanto es el bono marzo 2027',
    ],
    relatedCalculators: [
      'calculadora-aporte-familiar-permanente',
      'calculadora-subsidio-familiar-suf',
      'calculadora-asignacion-familiar',
    ],
    relatedGuia: 'bonos-y-subsidios-chile-2027',
    disclaimerOrganismo: 'el Instituto de Previsión Social (IPS)',
    sources: [
      { label: 'IPS · Portal Aporte Familiar Permanente', url: 'https://www.aportefamiliar.cl/' },
      { label: 'ChileAtiende · Aporte Familiar Permanente (ficha 38913)', url: 'https://www.chileatiende.gob.cl/fichas/38913-aporte-familiar-permanente' },
      { label: 'BCN · Ley 20.743, Aporte Familiar Permanente', url: 'https://www.bcn.cl/leychile/navegar?idNorma=1060484' },
      { label: 'ChileAtiende · Pagos por cobrar del IPS', url: 'https://www.chileatiende.gob.cl/fichas/114831-pagos-por-cobrar-del-instituto-de-prevision-social-ips' },
    ],
    faq: [
      {
        question: '¿Cuándo pagan el Bono Marzo 2027?',
        answer:
          'El IPS lo paga en tres grupos: el primero desde la segunda quincena de febrero, el segundo en la primera semana de marzo y el tercero en la segunda semana de marzo de 2027. En 2026 las fechas de inicio fueron el 16 de febrero, el 2 de marzo y el 16 de marzo.',
      },
      {
        question: '¿Cómo consulto si recibo el Bono Marzo?',
        answer:
          'En aportefamiliar.cl, ingresando tu RUN y fecha de nacimiento. El resultado muestra si tienes derecho, el monto, la fecha y el lugar de pago. También puedes llamar al 101 de ChileAtiende o acudir a una sucursal.',
      },
      {
        question: '¿De cuánto será el Bono Marzo 2027?',
        answer:
          'El monto oficial se conocerá tras el reajuste del 1 de febrero de 2027, que aplica la variación del IPC de 2026 sobre los $66.834 de 2026. Como escenario, un IPC anual de 5% dejaría el aporte en unos $70.176 por carga.',
      },
      {
        question: '¿Hay que postular al Bono Marzo?',
        answer:
          'No. El pago es automático para quienes, al 31 de diciembre de 2026, tenían cargas con Asignación Familiar o Maternal pagada, recibían Subsidio Familiar o pertenecían a Seguridades y Oportunidades o Chile Solidario.',
      },
      {
        question: '¿Cuánto plazo tengo para cobrar el Bono Marzo?',
        answer:
          'El pago queda disponible por nueve meses desde su emisión. Si no lo cobras dentro de ese plazo, puedes revisar si figura entre los pagos pendientes del IPS antes de darlo por perdido.',
      },
    ],
    content: `<p>Para saber si recibes el <strong>Bono Marzo 2027</strong>, entra a ${ext('https://www.aportefamiliar.cl/', 'aportefamiliar.cl')} con tu RUT y tu fecha de nacimiento. El pago es automático y se hace en tres grupos: segunda quincena de febrero, primera semana de marzo y segunda semana de marzo de 2027. Las fechas exactas se publican en enero.</p>

<p>Aquí revisas qué grupo te toca, quiénes lo reciben y qué hacer si el sistema dice que no te corresponde. Para saber cuánto es y cómo se reajusta, revisa el <a href="/blog/aporte-familiar-permanente-2027-bono-marzo">monto del Aporte Familiar Permanente 2027</a>.</p>

<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">i</span><div class="callout__body"><strong>Monto:</strong> en 2026 fue de $66.834 por carga o por familia. El de 2027 se fija el 1 de febrero según el IPC de 2026.</div></aside>

<h2>Fecha de pago del Bono Marzo 2027 por grupo</h2>
<p>El Instituto de Previsión Social reparte el pago en tres grupos para no saturar sucursales ni cuentas. El grupo en que quedas depende de cómo recibes tus otros beneficios, no de tu apellido ni de tu RUT.</p>
<div class="table-responsive"><table><thead><tr><th>Grupo</th><th>Ventana 2027</th><th>Inicio en 2026 (referencia)</th><th>Quiénes</th></tr></thead><tbody>
<tr><td>Grupo 1</td><td>Segunda quincena de febrero</td><td>16 de febrero</td><td>Familias que cobran beneficios del IPS en la segunda quincena del mes, como SUF o Seguridades y Oportunidades</td></tr>
<tr><td>Grupo 2</td><td>Primera semana de marzo</td><td>2 de marzo</td><td>Beneficiarios del IPS con pago en la primera quincena y pensionados del IPS con cargas</td></tr>
<tr><td>Grupo 3</td><td>Segunda semana de marzo</td><td>16 de marzo</td><td>Trabajadores y pensionados de AFP, compañías de seguros o cajas de compensación con asignación familiar</td></tr>
</tbody></table></div>
<p>Las fechas exactas de 2027 se publican en enero. Mientras tanto, las de 2026 son una buena referencia: el IPS ha mantenido el mismo esquema de tres grupos durante varios años, con inicio a mediados de febrero, a comienzos de marzo y a mediados de marzo.</p>

<h2>Cómo consultar con tu RUT si recibes el Bono Marzo</h2>
<p>La consulta oficial se hace en ${ext('https://www.aportefamiliar.cl/', 'aportefamiliar.cl')}, el sitio del IPS para este beneficio. Necesitas dos datos: tu <strong>RUN</strong> y tu <strong>fecha de nacimiento</strong>. No se pide Clave Única. El resultado indica si tienes derecho, cuántos aportes te corresponden, la fecha desde la que puedes cobrar y el medio de pago.</p>
<p>La consulta suele habilitarse días antes de que empiece cada grupo. Si entras en enero y el sistema no muestra información, lo más probable es que aún no se haya cargado la nómina, no que hayas perdido el derecho. Vuelve a revisar al inicio de cada ventana de pago. Si no tienes acceso a internet, puedes llamar al <strong>101</strong> de ChileAtiende o acudir a una sucursal con tu cédula de identidad.</p>

<h2>Quiénes reciben el Bono Marzo 2027</h2>
<p>La regla de la ${ext('https://www.bcn.cl/leychile/navegar?idNorma=1060484', 'Ley 20.743')} es que el derecho se mide con la situación del hogar al <strong>31 de diciembre de 2026</strong>. Reciben el pago:</p>
<ul>
<li><strong>Personas con cargas que generaron pago de asignación familiar o maternal</strong> en diciembre de 2026. Esto incluye a trabajadores dependientes, independientes que cotizan y pensionados, siempre que su ingreso los ubicara en un tramo con monto mayor a cero.</li>
<li><strong>Personas que recibían Subsidio Familiar (SUF)</strong> por uno o más causantes. Las madres que cobran SUF por sus hijos reciben además un aporte por sí mismas.</li>
<li><strong>Familias de los subsistemas Seguridades y Oportunidades o Chile Solidario</strong>, que reciben un aporte por familia cuando no tienen cargas que generen el pago individual.</li>
</ul>
<p>Quien tiene cargas inscritas, pero gana sobre el límite del último tramo con pago de asignación familiar, no recibe el bono. Es la causa de rechazo más frecuente y la razón por la que dos trabajadores con el mismo número de hijos pueden tener resultados distintos. La <a href="/calculadoras/calculadora-asignacion-familiar">calculadora de asignación familiar</a> te muestra en qué tramo quedas.</p>

<h2>Monto del Bono Marzo 2027: escenarios con el IPC</h2>
<p>En 2026 el aporte fue de <strong>$66.834</strong> por carga o por familia. La ley ordena reajustarlo cada 1 de febrero según la variación del IPC del año anterior, de modo que el valor de 2027 depende del IPC de diciembre de 2026, que el INE publicará a comienzos de enero. Hasta noviembre, el IPC acumulado de 2026 sumaba 5,0%.</p>
<div class="table-responsive"><table><thead><tr><th>Escenario de IPC 2026</th><th>1 carga</th><th>2 cargas</th><th>3 cargas</th></tr></thead><tbody>
<tr><td>Sin reajuste (monto 2026)</td><td>$66.834</td><td>$133.668</td><td>$200.502</td></tr>
<tr><td>IPC anual de 4,5%</td><td>$69.842</td><td>$139.684</td><td>$209.526</td></tr>
<tr><td>IPC anual de 5,0%</td><td>$70.176</td><td>$140.352</td><td>$210.528</td></tr>
</tbody></table></div>
<p class="text-sm">Escenarios ilustrativos calculados por CalculaChile sobre el monto 2026; no reemplazan la cifra oficial que publicará el IPS.</p>
<p>Para tu caso puntual, la <a href="/calculadoras/calculadora-aporte-familiar-permanente">calculadora de Aporte Familiar Permanente</a> suma los aportes según el tipo de beneficio que recibes. Si eres madre con SUF, recuerda agregar el aporte propio: con dos hijos en SUF el pago es de tres aportes, no de dos.</p>

<h2>Cómo se cobra: CuentaRUT, pago presencial y plazos</h2>
<p>El IPS deposita el bono en la cuenta donde recibes tus otros pagos, por lo general la CuentaRUT de BancoEstado. Si no tienes una cuenta registrada, el resultado de la consulta indica el lugar de pago presencial, que puede ser una sucursal de BancoEstado o de la red de pagos del IPS. Los trabajadores dependientes del grupo 3 no reciben el bono por la liquidación de sueldo: el dinero llega directamente desde el IPS.</p>
<p>El pago queda disponible por <strong>nueve meses</strong>. Pasado ese plazo, vale la pena revisar el portal de ${ext('https://www.chileatiende.gob.cl/fichas/114831-pagos-por-cobrar-del-instituto-de-prevision-social-ips', 'pagos por cobrar del IPS')}, donde aparecen beneficios emitidos que nadie retiró. En la guía de <a href="/guias/bonos-pendientes-por-cobrar-chile">bonos pendientes por cobrar</a> explicamos cómo revisar ese y otros registros.</p>

<h2>Ejemplos: cuánto recibe cada familia</h2>
<p>Con el monto de 2026 como referencia y un escenario de reajuste de 5%, así se vería el pago en tres hogares típicos. Los valores de 2027 cambiarán cuando el IPS publique el monto oficial.</p>
<ul>
<li><strong>Andrea, madre con dos hijos en SUF.</strong> Recibe un aporte por cada hijo y uno propio: tres aportes. Con el monto de 2026 serían $200.502; con el escenario de 5%, unos $210.528. Normalmente cobra en el grupo 1, desde la segunda quincena de febrero.</li>
<li><strong>Jorge, trabajador dependiente con un hijo y su cónyuge como cargas.</strong> Si su ingreso lo dejó en un tramo con pago de asignación familiar en diciembre de 2026, recibe dos aportes: $133.668 con el monto de 2026 o unos $140.352 con el escenario de 5%. Cobra en el grupo 3, en la segunda semana de marzo.</li>
<li><strong>Familia del subsistema Seguridades y Oportunidades sin cargas con pago.</strong> Recibe un aporte por familia: $66.834 con el monto de 2026 o unos $70.176 en el escenario de 5%.</li>
</ul>
<p>Si en tu hogar hay más de una persona con cargas, cada una cobra por las suyas. Por ejemplo, si la madre recibe SUF por un hijo y el padre cobra asignación familiar por otro, cada uno aparece por separado en la consulta y puede quedar en grupos distintos.</p>

<h2>Cómo evitar estafas con el Bono Marzo</h2>
<p>Cada verano circulan mensajes que ofrecen "activar" o "adelantar" el Bono Marzo a cambio de datos bancarios o de un pago. El beneficio no requiere postulación ni activación, y el IPS no pide claves bancarias, códigos de verificación ni transferencias. La única consulta válida es la de aportefamiliar.cl o los canales de ChileAtiende. Si recibes un enlace por WhatsApp o SMS, no lo abras: escribe tú mismo la dirección del sitio oficial en el navegador.</p>

<h2>Qué hacer si no apareces en la nómina</h2>
<p>Si la consulta dice que no tienes derecho y crees que sí, revisa en este orden:</p>
<ol>
<li><strong>Espera el último grupo.</strong> Si eres trabajador con asignación familiar, tu pago sale en la segunda semana de marzo. Una consulta negativa en febrero no es definitiva.</li>
<li><strong>Verifica que tus cargas estaban vigentes al 31 de diciembre.</strong> Un hijo que cumplió 18 años sin acreditar estudios, o una carga que venció y no se renovó, deja de contar.</li>
<li><strong>Revisa tu tramo de ingreso.</strong> Si tu remuneración de referencia te dejó en el tramo sin pago, no hay derecho al bono aunque las cargas estén inscritas.</li>
<li><strong>Presenta un reclamo.</strong> Una vez publicado el tercer grupo, el formulario de reclamo está disponible en aportefamiliar.cl y en sucursales de ChileAtiende. Adjunta el certificado de cargas o la resolución de SUF.</li>
</ol>

<h2>Bono Marzo y otros pagos de comienzo de año</h2>
<p>El Bono Marzo no es el único apoyo que llega en esa época. Quienes reciben SUF siguen cobrando su subsidio mensual, y los hogares del Subsistema Seguridades y Oportunidades pueden recibir otras transferencias del Ingreso Ético Familiar. Para ver el panorama completo, revisa la <a href="/guias/bonos-y-subsidios-chile-2027">guía de bonos y subsidios 2027</a> y la página del <a href="/bonos-2027/bono-marzo-2027">simulador de Bono Marzo 2027</a>, donde iremos actualizando el monto oficial en cuanto el IPS lo publique.</p>
<p>Un consejo práctico: si el dinero se destinará a útiles y uniforme, considera que el grupo 3 cobra a mediados de marzo, cuando las clases ya empezaron. En ese caso conviene comprar en febrero solo lo indispensable para el primer día y dejar el resto para después del pago, cuando además bajan los precios de temporada.</p>
<p>Por último, anota en tu calendario la fecha en que se abre la consulta de tu grupo y el plazo de nueve meses para cobrar. Si cambiaste de número de teléfono, de domicilio o de cuenta durante 2026, actualiza esos datos en ChileAtiende antes de febrero: así reduces el riesgo de que el pago quede retenido o se emita para cobro presencial en una sucursal lejana.</p>`,
  },
  // ============================================
  // ARTÍCULO 4: Subsidio DS19 2027
  // ============================================
  {
    slug: 'subsidio-ds19-requisitos-2027-casas-con-subsidio',
    title: 'Subsidio DS19 2027: requisitos, precios en UF y cómo encontrar casas con subsidio',
    seoTitle: 'Subsidio DS19 2027: requisitos y casas con subsidio',
    description:
      'Cómo funciona el DS19 en 2027: requisitos, ahorro en UF, precios por tramo, cómo inscribirte en un proyecto con subsidio y alternativas si aún no postulas.',
    date: FECHA,
    updatedAt: FECHA,
    category: 'vivienda',
    readingTime: 10,
    keywords: [
      'subsidio ds19',
      'ds19 requisitos 2027',
      'casas con subsidio',
      'proyectos ds19',
      'departamentos con subsidio ds19',
      'integracion social ds19',
      'subsidio ds1 2027',
    ],
    relatedCalculators: ['calculadora-subsidio-habitacional', 'calculadora-subsidio-arriendo'],
    relatedGuia: 'comprar-vivienda-chile',
    disclaimerOrganismo: 'el Ministerio de Vivienda y Urbanismo (Minvu) y los Serviu regionales',
    sources: [
      { label: 'Minvu · Subsidio de Integración Social y Territorial DS19', url: 'https://www.minvu.gob.cl/beneficio/vivienda/subsidio-de-integracion-social-y-territorial-ds19/' },
      { label: 'Minvu · Información para familias interesadas en proyectos DS19', url: 'https://www.minvu.gob.cl/beneficio/vivienda/informacion-para-familias-con-o-sin-subsidio-interesadas-en-incorporarse-a-proyectos-ds-19/' },
      { label: 'Minvu · Nuevo sistema de inscripción en proyectos DS19', url: 'https://www.minvu.gob.cl/nuevo-sistema-de-inscripcion-programa-de-integracion-social-y-territorial-ds19/' },
      { label: 'Minvu · Folleto DS19 (PDF)', url: 'https://www.minvu.gob.cl/wp-content/uploads/2026/03/DS19_folleto.pdf' },
      { label: 'Minvu · Subsidio para sectores medios DS1', url: 'https://www.minvu.gob.cl/beneficio/vivienda/subsidio-habitacional-comprar-una-vivienda-de-hasta-1100-uf-ds1/' },
    ],
    faq: [
      {
        question: '¿Cuándo se postula al DS19 en 2027?',
        answer:
          'El DS19 no tiene una fecha única de postulación para las familias. Te incorporas durante todo el año a un proyecto aprobado, a través de la entidad desarrolladora que lo construye, y en ese momento se revisa tu subsidio o tu postulación.',
      },
      {
        question: '¿Necesito tener subsidio aprobado para comprar en un proyecto DS19?',
        answer:
          'No siempre. Los proyectos reservan cupos para familias vulnerables con DS49, para sectores medios con DS1 y para compradores sin subsidio. Si no tienes subsidio, puedes postular a través del mismo proyecto cumpliendo los requisitos del tramo que te corresponda.',
      },
      {
        question: '¿Cuánto ahorro necesito para el DS19?',
        answer:
          'Para los cupos de sectores medios se aplica el ahorro del DS1: 40 UF en el tramo 2 y 80 UF en el tramo 3. Con la UF del 19 de diciembre de 2026 ($41.582,1) eso equivale a unos $1.663.284 y $3.326.568, respectivamente.',
      },
      {
        question: '¿Dónde veo los proyectos DS19 disponibles?',
        answer:
          'El Minvu habilitó un sistema de inscripción de proyectos DS19 donde se informan los proyectos con cupos y la entidad desarrolladora a cargo. También puedes consultar en el Serviu de tu región.',
      },
      {
        question: '¿Puedo postular al DS19 si ya fui propietario de una vivienda?',
        answer:
          'Por regla general no. Los cupos con subsidio exigen no ser propietario de una vivienda ni haber recibido antes un subsidio habitacional. Los cupos sin subsidio no tienen esa restricción, aunque el precio será el de mercado del proyecto.',
      },
    ],
    content: `<p>Buena parte de las <strong>casas y departamentos con subsidio</strong> que se ofrecen hoy en Chile pertenecen al programa DS19 de Integración Social y Territorial. Su lógica es distinta a la de los llamados tradicionales: en vez de postular primero y buscar vivienda después, la familia elige un proyecto ya aprobado por el Minvu y se incorpora a él. Este artículo explica qué es el DS19, qué requisitos se piden en 2027, cuánto ahorro necesitas según tu tramo y cómo evitar los errores más comunes al reservar.</p>

<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">i</span><div class="callout__body"><strong>En una frase:</strong> el DS19 financia proyectos donde conviven familias vulnerables, de sectores medios y sin subsidio. La incorporación se hace todo el año a través de la entidad desarrolladora del proyecto, y el Minvu publica los proyectos en su ${ext('https://www.minvu.gob.cl/nuevo-sistema-de-inscripcion-programa-de-integracion-social-y-territorial-ds19/', 'sistema de inscripción DS19')}.</div></aside>

<h2>Qué es el subsidio DS19 y por qué se habla de integración social</h2>
<p>El Decreto Supremo 19 creó un programa en que inmobiliarias y constructoras presentan proyectos al Minvu con la condición de reservar una parte de las viviendas para familias con distintos niveles de ingreso. Si el proyecto cumple estándares de ubicación, equipamiento y calidad, el Estado aporta subsidios a las familias y, en algunos casos, incentivos adicionales al proyecto. El resultado son barrios mixtos, con acceso a transporte y servicios, en lugar de conjuntos aislados en la periferia.</p>
<p>Los cupos se distribuyen así, según las reglas del ${ext('https://www.minvu.gob.cl/beneficio/vivienda/subsidio-de-integracion-social-y-territorial-ds19/', 'programa DS19')}:</p>
<div class="table-responsive"><table><thead><tr><th>Grupo de familias</th><th>Proporción del proyecto</th><th>Subsidio asociado</th></tr></thead><tbody>
<tr><td>Familias vulnerables</td><td>Al menos 25% de las viviendas</td><td>DS49, Fondo Solidario de Elección de Vivienda</td></tr>
<tr><td>Sectores medios</td><td>Entre 15% y 60%</td><td>DS1, tramos 1, 2 y 3</td></tr>
<tr><td>Compradores sin subsidio</td><td>Entre 15% y 60%</td><td>Sin subsidio; compran a precio del proyecto</td></tr>
</tbody></table></div>

<h2>Requisitos para incorporarte a un proyecto DS19 en 2027</h2>
<p>Los requisitos dependen del cupo al que apuntes, pero hay una base común para las familias que usarán subsidio:</p>
<ul>
<li>Tener <strong>18 años o más</strong> y cédula de identidad vigente.</li>
<li>Contar con <strong>Registro Social de Hogares</strong> y que tu calificación socioeconómica esté dentro del límite del subsidio que usarás.</li>
<li><strong>No ser propietario</strong> de una vivienda ni haber recibido antes un subsidio habitacional, tú ni tu cónyuge o conviviente civil.</li>
<li>Tener el <strong>ahorro mínimo</strong> depositado en una cuenta de ahorro para la vivienda a tu nombre.</li>
<li>Acreditar <strong>capacidad de financiamiento</strong> para la diferencia entre el precio y la suma de subsidio y ahorro, normalmente con un crédito hipotecario preaprobado.</li>
</ul>
<p>Si ya tienes un certificado de subsidio DS1 vigente, puedes aplicarlo en un proyecto DS19 que tenga cupos para tu tramo. Si no lo tienes, la entidad desarrolladora puede ingresar tu postulación al subsidio vinculada al proyecto, siempre que cumplas los requisitos del tramo.</p>

<h2>Cuánto ahorro y qué precio de vivienda según tramo</h2>
<p>Para las familias de sectores medios, el DS19 toma como base las reglas del ${ext('https://www.minvu.gob.cl/beneficio/vivienda/subsidio-habitacional-comprar-una-vivienda-de-hasta-1100-uf-ds1/', 'subsidio DS1')}, con precios de vivienda más altos que en los llamados regulares porque los proyectos están mejor localizados. La tabla resume los rangos de precio que informa el Minvu para los proyectos de integración y el ahorro mínimo de cada tramo, convertido a pesos con la UF del 19 de diciembre de 2026, de $41.582,1.</p>
<div class="table-responsive"><table><thead><tr><th>Tramo</th><th>Precio de vivienda en DS19</th><th>Ahorro mínimo</th><th>Ahorro en pesos</th></tr></thead><tbody>
<tr><td>Tramo 1</td><td>Hasta 1.600 UF ($66.531.360)</td><td>30 UF</td><td>$1.247.463</td></tr>
<tr><td>Tramo 2</td><td>Entre 1.600 y 1.900 UF</td><td>40 UF</td><td>$1.663.284</td></tr>
<tr><td>Tramo 3</td><td>Entre 1.800 y 3.000 UF</td><td>80 UF</td><td>$3.326.568</td></tr>
</tbody></table></div>
<p class="text-sm">Los rangos son referenciales: cada proyecto publica su precio final y puede variar por región y por llamado. Conversiones calculadas por CalculaChile.</p>
<p>Como punto de comparación, en los llamados regulares del DS1 el tramo 1 compra viviendas de hasta 1.100 UF (1.200 UF en zonas extremas) con un subsidio de hasta 600 UF, el tramo 2 llega a 1.600 UF y el tramo 3 a 2.200 UF (2.600 UF en zonas extremas). Con la <a href="/calculadoras/calculadora-subsidio-habitacional">calculadora de subsidio habitacional</a> puedes estimar cuánto aporta el Estado en tu tramo y cuánto tendrías que financiar con crédito.</p>

<h2>Cómo encontrar casas y departamentos con subsidio DS19</h2>
<p>El paso más importante es ubicar los proyectos con cupos disponibles en tu comuna o en comunas cercanas a tu trabajo. Hay tres caminos:</p>
<ol>
<li><strong>Sistema de inscripción del Minvu.</strong> Reúne los proyectos DS19 vigentes y te permite registrar tu interés. Es el canal oficial para saber qué proyectos existen y qué entidad desarrolladora está a cargo.</li>
<li><strong>Serviu regional.</strong> Las oficinas de atención entregan el listado de proyectos aprobados en la región y pueden orientarte sobre el tramo que te corresponde.</li>
<li><strong>Salas de venta.</strong> Los proyectos DS19 se identifican con la señalética del programa. Antes de reservar, pide a la sala de venta el número de resolución del proyecto y verifícalo con el Serviu.</li>
</ol>
<p>Una vez elegido el proyecto, la entidad desarrolladora revisa tus antecedentes, te indica el cupo al que puedes acceder y gestiona el ingreso de tu postulación o la aplicación de tu certificado de subsidio. La ${ext('https://www.minvu.gob.cl/beneficio/vivienda/informacion-para-familias-con-o-sin-subsidio-interesadas-en-incorporarse-a-proyectos-ds-19/', 'orientación del Minvu para familias')} detalla los documentos que suelen pedirse.</p>

<h2>Errores frecuentes al reservar en un proyecto DS19</h2>
<ul>
<li><strong>Pagar reservas sin verificar el proyecto.</strong> Confirma con el Serviu que el proyecto está aprobado y tiene cupos para tu tramo antes de entregar dinero, y pide siempre un comprobante con las condiciones de devolución.</li>
<li><strong>No considerar el crédito hipotecario.</strong> El subsidio y el ahorro cubren solo una parte del precio. Si el banco no aprueba el crédito por la diferencia, la compra no se concreta. Pide una preaprobación antes de firmar la promesa.</li>
<li><strong>Usar un ahorro que no está en una cuenta para la vivienda.</strong> El ahorro debe estar en una cuenta de ahorro para la vivienda a tu nombre; tenerlo en una cuenta corriente o en efectivo no sirve.</li>
<li><strong>Confundir el precio del cupo sin subsidio con el del cupo con subsidio.</strong> Una misma tipología puede tener precios distintos según el cupo. Pregunta por escrito qué valor aplica a tu caso.</li>
</ul>

<h2>Ejemplo de financiamiento en un proyecto DS19</h2>
<p>Supongamos una familia del tramo 2 que elige un departamento de 1.800 UF, unos $74.847.780 con la UF del 19 de diciembre de 2026. Tiene el ahorro mínimo de 40 UF y, para efectos del ejemplo, un subsidio de 300 UF ($12.474.630); el monto real depende del precio de la vivienda, del tramo y de las reglas del llamado. La cuenta queda así: 1.800 UF menos 40 UF de ahorro y menos 300 UF de subsidio deja 1.460 UF por financiar con crédito hipotecario, alrededor de $60.709.866.</p>
<p>Con ese número la familia puede pedir una simulación al banco y ver si el dividendo cabe en su presupuesto. Los bancos suelen exigir que el dividendo no supere cerca de un cuarto del ingreso líquido del hogar, por lo que conviene hacer la simulación antes de reservar. Si el dividendo no cabe, hay dos caminos: buscar un proyecto de menor precio o aumentar el ahorro, que reduce el crédito necesario uno a uno en UF.</p>

<h2>Documentos que conviene tener listos</h2>
<ul>
<li>Cédula de identidad vigente de quien postula y de su cónyuge o conviviente civil.</li>
<li>Cartola del Registro Social de Hogares actualizada, con la composición correcta del hogar.</li>
<li>Certificado o cartola de la cuenta de ahorro para la vivienda, con el saldo exigido.</li>
<li>Liquidaciones de sueldo, boletas de honorarios o declaración de renta para acreditar ingresos ante el banco.</li>
<li>Preaprobación del crédito hipotecario, cuando el precio supera la suma de ahorro y subsidio.</li>
</ul>

<h2>Calendario 2027: DS1 y otros llamados del Minvu</h2>
<p>A diferencia del DS19, el DS1 tradicional funciona por llamados con fechas fijas. El segundo llamado nacional de 2026 estuvo abierto del 17 al 27 de noviembre y ya cerró. A la fecha de este artículo, el Minvu no ha publicado el calendario de llamados de 2027, que suele anunciarse durante el primer trimestre. Si apuntas al DS1, aprovecha estos meses para revisar tu Registro Social de Hogares y completar el ahorro, de modo que llegues al próximo llamado con los papeles listos.</p>
<p>Para el tramo 1, el ahorro de 30 UF equivale a unos $1.247.463, y la vivienda puede costar hasta 1.100 UF, es decir, alrededor de $45.740.310 con la UF de diciembre. Para el tramo 3, un tope de 2.200 UF equivale a unos $91.480.620.</p>

<h2>Si aún no puedes comprar: subsidio de arriendo DS52</h2>
<p>Cuando el ahorro o la capacidad de crédito todavía no alcanzan, el subsidio de arriendo DS52 puede servir como paso intermedio. En el ${ext('https://www.minvu.gob.cl/noticia/minvu-anuncia-la-apertura-del-llamado-al-subsidio-de-arriendo-de-2026/', 'llamado regular de 2026')} el subsidio total fue de 170 UF, con un aporte mensual de hasta 4,2 UF para arriendos de hasta 11 UF. En Arica y Parinacota, Tarapacá, Antofagasta, Atacama, Metropolitana, Aysén y Magallanes los topes fueron de 4,9 UF de aporte y 13 UF de arriendo. Exige Registro Social de Hogares hasta el 70%, un ahorro de 4 UF y un ingreso familiar entre 7 y 25 UF, con un margen adicional de 8 UF por cada integrante sobre tres. En 2026 hubo un llamado regular en julio y agosto y uno especial para personas mayores en septiembre y octubre; al 22 de diciembre de 2026 aún no se anuncia el de 2027. Puedes simular el aporte con la <a href="/calculadoras/calculadora-subsidio-arriendo">calculadora de subsidio de arriendo</a>.</p>
<p>Para comparar todas las rutas de compra, incluido el crédito hipotecario y los gastos de cierre, revisa la <a href="/guias/comprar-vivienda-chile">guía para comprar vivienda en Chile</a> y la página de trámite del <a href="/tramites/subsidio-ds1-ds19">subsidio DS1 y DS19</a>, donde explicamos paso a paso la postulación.</p>`,
  },

  // ============================================
  // ARTÍCULO 5: Subsidio Familiar 2027
  // ============================================
  {
    slug: 'subsidio-familiar-fecha-de-pago-automatico-bono-gas-2027',
    title: 'Subsidio Familiar 2027: fecha de pago, SUF automático, monto y qué pasó con el bono gas',
    seoTitle: 'Subsidio Familiar 2027: fecha de pago y SUF automático',
    description:
      'Monto del Subsidio Familiar ($22.601 por carga), cómo saber si recibes el SUF automático, cuándo se paga en 2027 y el estado del cupón de gas licuado.',
    date: FECHA,
    updatedAt: '2026-12-25',
    category: 'beneficios',
    readingTime: 9,
    keywords: [
      'subsidio familiar 2027',
      'suf fecha de pago',
      'suf automatico',
      'subsidio familiar monto',
      'subsidio familiar requisitos',
      'bono gas 2027',
      'cupon de gas licuado',
    ],
    relatedCalculators: [
      'calculadora-subsidio-familiar-suf',
      'calculadora-aporte-familiar-permanente',
      'calculadora-asignacion-familiar',
    ],
    relatedGuia: 'bonos-pendientes-por-cobrar-chile',
    disclaimerOrganismo: 'el Instituto de Previsión Social (IPS) y las municipalidades',
    sources: [
      { label: 'ChileAtiende · Subsidio Familiar (SUF)', url: 'https://www.chileatiende.gob.cl/fichas/33112-subsidio-familiar-suf' },
      { label: 'ChileAtiende · Pagos por cobrar del IPS', url: 'https://www.chileatiende.gob.cl/fichas/114831-pagos-por-cobrar-del-instituto-de-prevision-social-ips' },
      { label: 'ChileAtiende · Portal No lo Cobraste de BancoEstado', url: 'https://www.chileatiende.gob.cl/fichas/92327-portal-no-lo-cobraste-del-banco-estado' },
      { label: 'ChileAtiende · Cupón de Gas Licuado', url: 'https://www.chileatiende.gob.cl/fichas/143529-cupon-de-gas-licuado' },
      { label: 'Registro Social de Hogares', url: 'https://www.registrosocial.gob.cl/' },
    ],
    faq: [
      {
        question: '¿Cuánto es el Subsidio Familiar en 2027?',
        answer:
          'Desde el 1 de mayo de 2026 el SUF es de $22.601 por causante y de $45.202 cuando el causante tiene discapacidad. Ese monto rige hasta que una nueva ley lo reajuste, lo que normalmente ocurre junto con el reajuste del ingreso mínimo.',
      },
      {
        question: '¿Qué es el SUF automático?',
        answer:
          'Es la concesión del Subsidio Familiar sin postulación para menores de 18 años de hogares que están en el 40% más vulnerable del Registro Social de Hogares y que cumplen los demás requisitos. El IPS identifica a los beneficiarios con la información del Registro y les asigna el pago.',
      },
      {
        question: '¿Qué día se paga el Subsidio Familiar?',
        answer:
          'El SUF se paga mensualmente por el IPS. La fecha y el lugar dependen de tu modalidad de pago y se mantienen de un mes a otro; puedes revisarlos con tu RUN en ChileAtiende o en las sucursales del IPS.',
      },
      {
        question: '¿Qué pasa si no cobro el SUF por varios meses?',
        answer:
          'Si el subsidio no se cobra durante seis meses seguidos, el beneficio se extingue y hay que volver a solicitarlo. Por eso conviene tener el pago asociado a una CuentaRUT.',
      },
      {
        question: '¿Habrá bono o cupón de gas en 2027?',
        answer:
          'A la fecha no se ha anunciado un cupón de gas licuado para 2027. El de 2026 entregó $27.000 por hogar del 80% más vulnerable del Registro Social de Hogares, se activó entre mayo y junio y venció el 30 de septiembre de 2026.',
      },
    ],
    content: `<p>El <strong>Subsidio Familiar (SUF)</strong> es la transferencia mensual que reciben las familias de menores ingresos por sus hijos y otras cargas que no tienen acceso a la asignación familiar de un trabajador formal. No es un monto grande por sí solo, pero se cobra todos los meses, da derecho al Bono Marzo y, desde la creación del SUF automático, llega a muchas familias sin que tengan que hacer trámites. Aquí respondemos las tres preguntas más consultadas para 2027: cuánto es, cuándo se paga y cómo saber si te corresponde sin postular. Al final revisamos qué pasó con el cupón de gas licuado.</p>

<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">i</span><div class="callout__body"><strong>Montos vigentes:</strong> $22.601 por causante y $45.202 por causante con discapacidad, desde el 1 de mayo de 2026, según la ${ext('https://www.chileatiende.gob.cl/fichas/33112-subsidio-familiar-suf', 'ficha del SUF en ChileAtiende')}. El pago es mensual y lo realiza el IPS.</div></aside>

<h2>Monto del Subsidio Familiar en 2027</h2>
<p>El valor del SUF se fija por ley y se reajusta habitualmente junto con el ingreso mínimo mensual. El último reajuste, de la Ley 21.830, rige desde el 1 de mayo de 2026 y se mantiene en enero, febrero y marzo de 2027.</p>
<div class="table-responsive"><table><thead><tr><th>Tipo de causante</th><th>Monto mensual</th><th>Ejemplo: 2 causantes</th><th>Ejemplo: 3 causantes</th></tr></thead><tbody>
<tr><td>Causante general</td><td>$22.601</td><td>$45.202</td><td>$67.803</td></tr>
<tr><td>Causante con discapacidad</td><td>$45.202</td><td>$90.404</td><td>$135.606</td></tr>
</tbody></table></div>
<p>Una madre con tres hijos que reciben SUF obtiene $67.803 al mes. Si uno de esos hijos tiene discapacidad acreditada, el total sube a $90.404. Con la <a href="/calculadoras/calculadora-subsidio-familiar-suf">calculadora de Subsidio Familiar</a> puedes combinar causantes y ver el total mensual y anual.</p>

<h2>Quiénes pueden recibir el SUF</h2>
<p>El subsidio está pensado para hogares que no reciben asignación familiar porque sus integrantes no tienen un empleo formal o porque sus ingresos son muy bajos. Los requisitos generales son:</p>
<ul>
<li>Pertenecer al <strong>60% más vulnerable</strong> según el ${ext('https://www.registrosocial.gob.cl/', 'Registro Social de Hogares')}, cuando se solicita por la vía municipal.</li>
<li>No percibir asignación familiar por el mismo causante.</li>
<li>Que el causante viva a expensas de quien solicita el beneficio.</li>
<li>Para niños y niñas, mantener al día los <strong>controles de salud</strong> en la primera infancia y acreditar la <strong>matrícula escolar</strong> desde la edad escolar.</li>
</ul>
<p>Pueden ser causantes los hijos menores de 18 años, la madre que vive a cargo de sus hijos beneficiarios, las embarazadas desde el quinto mes, las personas con discapacidad sin límite de edad y, en ciertos casos, otros familiares a cargo.</p>

<h2>SUF automático: cómo saber si te llega sin postular</h2>
<p>Desde la Ley 21.550, el IPS concede el SUF de oficio a los menores de 18 años de hogares que están en el <strong>40% más vulnerable</strong> del Registro Social de Hogares y que cumplen los demás requisitos. No hay que ir a la municipalidad: el Estado cruza la información del Registro con sus bases de pagos y asigna el beneficio a la persona que tiene el cuidado del niño o niña.</p>
<p>Para saber si estás en ese grupo, el IPS habilitó una consulta de SUF automático en línea, donde ingresas el RUN y la fecha de nacimiento del adulto. También puedes preguntar en una sucursal de ChileAtiende. Si tu hogar está en el tramo del 41% al 60%, el SUF no llega solo: hay que solicitarlo en el departamento social de tu municipalidad.</p>
<p>Un punto clave es mantener actualizado el Registro Social de Hogares. Si cambió la composición del hogar, por ejemplo por el nacimiento de un hijo o porque alguien se fue a vivir a otra parte, actualízalo cuanto antes. La calificación se recalcula y eso puede abrir o cerrar el acceso al pago automático. Para revisar en qué tramo quedarías, usa el <a href="/tramites/simulador-tramo-rsh">simulador de tramo del Registro Social de Hogares</a>.</p>

<h2>Fecha de pago del Subsidio Familiar en 2027</h2>
<p>El SUF se paga una vez al mes. El día exacto no es igual para todos: depende de la modalidad de pago asignada a cada beneficiario y se mantiene de un mes a otro, salvo que el IPS informe un cambio. Las formas de pago habituales son:</p>
<ul>
<li><strong>Depósito en CuentaRUT</strong> u otra cuenta bancaria registrada, que es la vía más cómoda porque evita filas y el riesgo de dejar pasar un pago.</li>
<li><strong>Pago presencial</strong> en sucursales de BancoEstado o en los puntos de la red de pagos del IPS.</li>
</ul>
<p>Puedes revisar la fecha y el lugar de pago con tu RUN en ChileAtiende o llamando al 101; los pasos están en <a href="/blog/fecha-pago-pgu-enero-2027-afp-suf-sector-publico#ips">fechas de pago de enero de 2027</a>. Para quienes reciben SUF, además, hay un pago extra a comienzos de año: el <a href="/blog/bono-marzo-2027-fecha-de-pago-quienes-reciben-monto">Bono Marzo 2027</a>, que se paga a las familias con SUF vigente al 31 de diciembre de 2026, por lo general en el primer grupo, desde la segunda quincena de febrero.</p>

<h2>Cómo solicitar el SUF en la municipalidad</h2>
<p>Si tu hogar no está en el 40% más vulnerable, o si el causante no es un menor de 18 años, el subsidio se pide en el municipio. El trámite es gratuito y no requiere intermediarios. Los pasos habituales son:</p>
<ol>
<li>Verifica que tu Registro Social de Hogares esté vigente y que la calificación sea del 60% o menos. Si no tienes Registro, solicítalo primero.</li>
<li>Acude al departamento social o a la oficina de subsidios de tu municipalidad con tu cédula de identidad y la del causante.</li>
<li>Presenta los antecedentes que correspondan: certificado de nacimiento del hijo, certificado de alumno regular si tiene edad escolar, carné de control de salud si es menor de seis años o certificado de embarazo desde el quinto mes.</li>
<li>Espera la resolución. La municipalidad informa si el subsidio fue concedido y el IPS asigna la modalidad de pago.</li>
</ol>
<p>Después de la concesión, es importante mantener al día los certificados que se renuevan, como la matrícula escolar cada año. Si el municipio no los recibe, el pago puede suspenderse.</p>

<h2>SUF por discapacidad y por embarazo</h2>
<p>Dos casos tienen reglas propias. Cuando el causante tiene una discapacidad acreditada, el monto se duplica a $45.202 y no hay límite de edad, lo que permite mantener el beneficio en la adultez. La discapacidad se acredita con la evaluación correspondiente, y conviene presentarla al solicitar el subsidio para no recibir el monto simple. En el caso del embarazo, la mujer puede ser causante desde el quinto mes de gestación, lo que se conoce como subsidio maternal; después del nacimiento, el hijo pasa a ser el causante.</p>

<h2>Cuidado con los pagos que no cobras</h2>
<p>El SUF tiene una regla que sorprende a muchas familias: si el subsidio <strong>no se cobra durante seis meses seguidos</strong>, se extingue. Esto ocurre con frecuencia cuando el pago es presencial y la familia se cambia de ciudad o simplemente olvida retirarlo. Recuperarlo exige volver a solicitarlo, y los meses no cobrados pueden perderse.</p>
<p>Antes de dar por perdido un pago, revisa dos registros: los ${ext('https://www.chileatiende.gob.cl/fichas/114831-pagos-por-cobrar-del-instituto-de-prevision-social-ips', 'pagos por cobrar del IPS')} y el portal ${ext('https://www.chileatiende.gob.cl/fichas/92327-portal-no-lo-cobraste-del-banco-estado', 'No lo Cobraste de BancoEstado')}. En la guía de <a href="/guias/bonos-pendientes-por-cobrar-chile">bonos pendientes por cobrar</a> explicamos cómo usar ambos.</p>

<h2>SUF, asignación familiar y Bono Marzo: cómo se relacionan</h2>
<p>El SUF y la asignación familiar no se pueden cobrar por el mismo causante. Si una madre consigue un empleo formal y su empleador empieza a pagarle asignación familiar por sus hijos, el SUF por esos hijos termina. Lo mismo al revés: si se pierde el empleo, puede corresponder volver al SUF. La <a href="/calculadoras/calculadora-asignacion-familiar">calculadora de asignación familiar</a> sirve para comparar cuál de los dos beneficios entrega más en tu situación.</p>
<p>Ambos dan derecho al Bono Marzo, pero con una diferencia: la madre que recibe SUF por sus hijos obtiene un aporte adicional por sí misma, cosa que no ocurre con la asignación familiar. Puedes simular el total con la <a href="/calculadoras/calculadora-aporte-familiar-permanente">calculadora de Aporte Familiar Permanente</a>.</p>

<h2>Errores frecuentes que hacen perder el SUF</h2>
<ul>
<li><strong>No renovar el certificado de alumno regular.</strong> Cuando el hijo entra a la edad escolar, el municipio pide acreditar la matrícula. Si el certificado no llega, el pago puede suspenderse hasta que se presente.</li>
<li><strong>Dejar el Registro Social de Hogares desactualizado.</strong> Un cambio de domicilio o de integrantes que no se informa puede mover la calificación y dejar al hogar fuera del tramo exigido.</li>
<li><strong>Empezar a recibir asignación familiar sin avisar.</strong> Si un nuevo empleador paga asignación por el mismo causante, el SUF se vuelve incompatible y el IPS puede pedir la devolución de lo cobrado de más.</li>
<li><strong>Cambiar de banco o cerrar la CuentaRUT.</strong> Si el depósito rebota, el pago pasa a modalidad presencial y es fácil olvidar retirarlo, con el riesgo de llegar a los seis meses sin cobro.</li>
</ul>
<p>Revisar estos puntos una vez al año, por ejemplo en marzo, cuando también se consulta el Bono Marzo, evita la mayoría de los problemas.</p>

<h2>Qué pasó con el bono gas y el cupón de gas licuado</h2>
<p>En 2026 el Gobierno entregó un ${ext('https://www.chileatiende.gob.cl/fichas/143529-cupon-de-gas-licuado', 'cupón de gas licuado')} de <strong>$27.000 por hogar</strong> a las familias que al 16 de abril de 2026 estaban en el 80% más vulnerable del Registro Social de Hogares. El cupón se activó entre el 18 de mayo y el 30 de junio, y podía usarse hasta el 30 de septiembre de 2026. Ese beneficio ya venció: los cupones no usados no se pueden canjear ni transformar en dinero.</p>
<p>A la fecha de este artículo no se ha anunciado un cupón de gas para 2027. Si se repite, lo esperable es que vuelva a usar el Registro Social de Hogares como criterio y que se anuncie antes del invierno. Mantener el Registro al día es, otra vez, la mejor preparación. En la sección de <a href="/bonos-2027">bonos 2027</a> iremos agregando los beneficios a medida que se confirmen.</p>`,
  },

  // ============================================
  // ARTÍCULO 6: PGU febrero 2027
  // ============================================
  {
    slug: 'pgu-febrero-2027-reajuste-ipc-requisitos-fecha-pago',
    title: 'PGU febrero 2027: reajuste por IPC, montos, requisitos y fecha de pago',
    seoTitle: 'PGU febrero 2027: reajuste IPC, requisitos y pago',
    description:
      'Cuánto sube la PGU en febrero de 2027 con el IPC, montos vigentes de $231.732 y $250.275, requisitos, cómo postular desde los 64 años y 9 meses y el pago.',
    date: FECHA,
    updatedAt: '2026-12-25',
    category: 'pension',
    readingTime: 9,
    keywords: [
      'pgu febrero 2027',
      'reajuste pgu 2027',
      'pgu 2027 monto',
      'pension garantizada universal requisitos',
      'pgu fecha de pago',
      'pgu 75 años',
      'como postular a la pgu',
    ],
    relatedCalculators: ['calculadora-pgu'],
    relatedGuia: 'afp-pension-chile',
    disclaimerOrganismo: 'el Instituto de Previsión Social (IPS) y la Superintendencia de Pensiones',
    sources: [
      { label: 'ChileAtiende · Pensión Garantizada Universal (PGU)', url: 'https://www.chileatiende.gob.cl/fichas/130457-pension-garantizada-universal-pgu' },
      { label: 'ChileAtiende · Aumento de la PGU', url: 'https://www.chileatiende.gob.cl/fichas/130457-aumento-de-la-pension-garantizada-universal-pgu' },
      { label: 'Superintendencia de Pensiones · Pensión Garantizada Universal', url: 'https://www.spensiones.cl/portal/institucional/594/w3-article-16886.html' },
      { label: 'BCN · Ley 21.419, Pensión Garantizada Universal', url: 'https://www.bcn.cl/leychile/navegar?idNorma=1171923' },
      { label: 'Subsecretaría de Previsión Social · Nota técnica Ley 21.735 (PDF)', url: 'https://previsionsocial.gob.cl/wp-content/uploads/2025/08/Nota-Tecnica-Reforma-de-Pensiones-Ley-N%C2%B021.735.pdf' },
    ],
    faq: [
      {
        question: '¿Cuánto sube la PGU en febrero de 2027?',
        answer:
          'La PGU se reajusta automáticamente el 1 de febrero de cada año según la variación del IPC de los doce meses anteriores. El porcentaje exacto se conocerá cuando el INE publique el IPC de diciembre de 2026; hasta noviembre, la inflación acumulada del año era 5,0%.',
      },
      {
        question: '¿Cuánto es la PGU hoy?',
        answer:
          'Hasta enero de 2027, la PGU es de $231.732 para personas de 65 a 74 años y de $250.275 para personas de 75 años o más. Ambos montos se reajustarán en febrero.',
      },
      {
        question: '¿Quiénes pueden recibir la PGU?',
        answer:
          'Personas de 65 años o más que no pertenezcan al 10% de mayores ingresos de la población de 65 años o más, que acrediten 20 años de residencia en Chile desde los 20 años de edad (incluidos 4 de los últimos 5 años) y cuya pensión base sea menor a $1.252.602.',
      },
      {
        question: '¿Cuándo puedo postular a la PGU?',
        answer:
          'Desde los 64 años y 9 meses, en ChileAtiende, en el sitio del IPS o en tu AFP o compañía de seguros. Así el pago puede comenzar apenas cumples 65 años.',
      },
      {
        question: '¿Cuándo se paga la PGU?',
        answer:
          'La PGU se paga mensualmente. Si tienes pensión de AFP o compañía de seguros, llega junto con esa pensión; si no tienes otra pensión, la paga el IPS en la fecha y lugar asignados. El monto reajustado se verá en el pago de febrero de 2027.',
      },
    ],
    content: `<p>La <strong>Pensión Garantizada Universal (PGU)</strong> es el beneficio que el Estado paga a la mayoría de las personas mayores de 65 años, tengan o no ahorros en una AFP. En febrero de 2027 se cumple el reajuste anual por inflación, y además se acerca el próximo hito de la reforma de pensiones: desde septiembre de 2027 el monto mayor que hoy reciben las personas de 75 años o más se extiende a todos los beneficiarios desde los 65 años. Aquí explicamos cuánto podría quedar la PGU, quién tiene derecho y cuándo se ve el cambio en la cuenta.</p>

<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">i</span><div class="callout__body"><strong>Montos vigentes hasta enero de 2027:</strong> $231.732 para personas de 65 a 74 años y $250.275 desde los 75 años. El 1 de febrero de 2027 ambos se reajustan por el IPC de 2026, según la ${ext('https://www.chileatiende.gob.cl/fichas/130457-pension-garantizada-universal-pgu', 'ficha de la PGU en ChileAtiende')}.</div></aside>

<h2>Reajuste de la PGU en febrero de 2027</h2>
<p>La ${ext('https://www.bcn.cl/leychile/navegar?idNorma=1171923', 'Ley 21.419')} establece que el monto de la PGU y los umbrales de pensión que determinan cuánto recibe cada persona se reajustan el 1 de febrero de cada año en el 100% de la variación del IPC de los doce meses anteriores. No hay que hacer ningún trámite: el IPS aplica el nuevo monto de oficio.</p>
<p>La cifra exacta depende del IPC de diciembre de 2026, que el INE publica a comienzos de enero. Con el dato a noviembre, la inflación acumulada del año era 5,0% y la anual 4,8%. La tabla muestra dos escenarios razonables:</p>
<div class="table-responsive"><table><thead><tr><th>Concepto</th><th>Vigente a enero de 2027</th><th>Escenario IPC 4,5%</th><th>Escenario IPC 5,0%</th></tr></thead><tbody>
<tr><td>PGU de 65 a 74 años</td><td>$231.732</td><td>$242.160</td><td>$243.319</td></tr>
<tr><td>PGU de 75 años o más</td><td>$250.275</td><td>$261.537</td><td>$262.789</td></tr>
<tr><td>Pensión inferior (umbral)</td><td>$789.139</td><td>$824.650</td><td>$828.596</td></tr>
<tr><td>Pensión superior (umbral)</td><td>$1.252.602</td><td>$1.308.969</td><td>$1.315.232</td></tr>
</tbody></table></div>
<p class="text-sm">Escenarios ilustrativos calculados por CalculaChile; el monto oficial lo publicará el IPS a fines de enero.</p>

<h2>Cuánto recibes según tu pensión base</h2>
<p>La PGU no es igual para todos los beneficiarios. Depende de la <strong>pensión base</strong>, que es la pensión autofinanciada que recibes de tu AFP o compañía de seguros, más otras pensiones de regímenes distintos si las tienes.</p>
<ul>
<li>Si tu pensión base es <strong>igual o menor a la pensión inferior</strong> ($789.139 hasta enero), recibes la PGU completa.</li>
<li>Si está <strong>entre la pensión inferior y la superior</strong>, la PGU baja de forma proporcional a medida que tu pensión base se acerca al umbral superior.</li>
<li>Si es <strong>igual o mayor a la pensión superior</strong> ($1.252.602 hasta enero), no recibes PGU.</li>
</ul>
<p>Un ejemplo con los montos vigentes: una persona de 70 años con una pensión base de $1.000.000 está a $252.602 del umbral superior, en un tramo de $463.463 entre ambos umbrales. Su PGU es la fracción proporcional del monto completo: $231.732 multiplicado por 252.602 y dividido por 463.463, es decir, unos <strong>$126.301</strong> al mes. Si tuviera 75 años o más, el mismo cálculo sobre $250.275 daría unos $136.408. La <a href="/calculadoras/calculadora-pgu">calculadora de PGU</a> hace este cálculo para cualquier pensión base.</p>

<h2>Casos frecuentes: cuánto recibe cada persona</h2>
<p>Con los montos vigentes hasta enero de 2027, estos ejemplos muestran cómo cambia el total mensual según la situación:</p>
<div class="table-responsive"><table><thead><tr><th>Situación</th><th>Pensión base</th><th>PGU</th><th>Total mensual</th></tr></thead><tbody>
<tr><td>Persona de 66 años sin pensión propia</td><td>$0</td><td>$231.732</td><td>$231.732</td></tr>
<tr><td>Persona de 70 años con pensión de AFP</td><td>$400.000</td><td>$231.732</td><td>$631.732</td></tr>
<tr><td>Persona de 72 años con pensión de AFP</td><td>$1.100.000</td><td>$76.301</td><td>$1.176.301</td></tr>
<tr><td>Persona de 78 años con pensión de AFP</td><td>$1.100.000</td><td>$82.407</td><td>$1.182.407</td></tr>
</tbody></table></div>
<p class="text-sm">Cálculos de CalculaChile con la fórmula proporcional de la Ley 21.419 y los umbrales vigentes; no consideran descuentos de salud.</p>
<p>El caso de los $400.000 muestra por qué la PGU es tan relevante para quienes tienen pensiones bajas: como la pensión base está bajo el umbral inferior, la PGU se suma completa. En cambio, quien tiene una pensión cercana al umbral superior recibe una fracción menor.</p>

<h2>PGU, trabajo y otros beneficios</h2>
<p>Recibir la PGU no obliga a dejar de trabajar. Lo que cuenta para el monto es la pensión base, no el sueldo, aunque los ingresos del hogar sí pesan en el test de focalización que define si estás fuera del 10% de mayores ingresos. Si tus ingresos cambian, el IPS puede revisar ese resultado en sus evaluaciones periódicas.</p>
<p>Los beneficiarios de la PGU también pueden recibir los aguinaldos de Fiestas Patrias y de Navidad que paga el IPS, y otros apoyos para personas mayores que dependen de su pensión, como el bono de invierno. Cada uno tiene requisitos propios, de modo que conviene revisarlos por separado en ChileAtiende.</p>

<h2>Requisitos para recibir la PGU</h2>
<p>Los requisitos son los mismos para todas las edades:</p>
<ul>
<li>Tener <strong>65 años o más</strong>.</li>
<li><strong>No integrar el 10% de mayores ingresos</strong> de la población de 65 años o más, según el test de focalización que aplica el IPS.</li>
<li>Acreditar <strong>20 años de residencia en Chile</strong> desde los 20 años de edad, incluyendo al menos 4 de los últimos 5 años antes de postular.</li>
<li>Tener una pensión base <strong>menor a la pensión superior</strong>.</li>
<li>No ser beneficiario de pensiones de Dipreca o Capredena, salvo que se trate de pensiones de sobrevivencia.</li>
</ul>
<p>Las personas que ya recibían la Pensión Básica Solidaria de Vejez o el Aporte Previsional Solidario pasaron a la PGU automáticamente cuando entró en vigor la ley, por lo que no necesitan postular.</p>

<h2>Cómo y cuándo postular</h2>
<p>La solicitud se puede presentar desde los <strong>64 años y 9 meses</strong>, lo que permite que el pago empiece apenas se cumplen los 65. Los canales son ChileAtiende (en línea con Clave Única o en sucursales), el sitio del IPS, y la AFP o compañía de seguros donde tienes tu pensión. El IPS revisa la residencia y la focalización con información de registros públicos, por lo que en la mayoría de los casos no se piden documentos adicionales. La resolución se informa por correo o en la misma plataforma donde postulaste.</p>
<p>Si te rechazan por el test de focalización y crees que hubo un error, por ejemplo porque los datos de ingresos del hogar no están actualizados, puedes pedir una reconsideración y volver a postular cuando tu situación cambie. Para entender cómo se combina la PGU con tu pensión de AFP, revisa la <a href="/guias/afp-pension-chile">guía de AFP y pensiones</a>.</p>

<h2>Fecha de pago de la PGU en febrero de 2027</h2>
<p>La PGU se paga mes a mes, y la fecha depende de quién la entrega:</p>
<ul>
<li><strong>Si tienes pensión de AFP o renta vitalicia,</strong> la PGU llega sumada a esa pensión, en la fecha habitual de pago de tu AFP o compañía de seguros.</li>
<li><strong>Si no tienes otra pensión,</strong> la paga el IPS, por depósito en cuenta o en el lugar de pago presencial asignado, con la fecha que figura en tu comprobante. También puedes verla con tu RUT en la ${ext('https://www.chileatiende.gob.cl/fichas/5212-fecha-de-pago-de-una-pension-u-otros-beneficios', 'consulta de ChileAtiende')}.</li>
</ul>
<div class="table-scroll"><table><caption>Día de pago de pensiones y PGU en febrero de 2027</caption><thead><tr><th scope="col">Quién te paga</th><th scope="col">Febrero de 2027</th></tr></thead><tbody>${filasPagoPensiones2027([...CALENDARIOS_AFP_2027, ...CALENDARIOS_ASEGURADORAS_2027, CALENDARIO_CAPREDENA_2027], [2])}</tbody></table></div>
<p>Son las fechas que cada entidad publicó en su página, revisadas el ${FECHA_REVISION_CALENDARIOS}. AFP Habitat y AFP Uno aún no publicaban las suyas. ¿Buscas el mes anterior? Mira las <a href="/blog/fecha-pago-pgu-enero-2027-afp-suf-sector-publico">fechas de pago de enero</a>.</p>
<p>El monto reajustado se refleja en el <strong>pago de febrero de 2027</strong>. Si al revisar tu liquidación de febrero el aumento no aparece, espera el pago de marzo antes de reclamar: en algunos casos el ajuste se informa con un mes de desfase y se paga con retroactivo. Puedes revisar el detalle en la página de <a href="/bonos-2027/pgu-2027">PGU 2027</a>.</p>

<h2>Qué revisar en tu liquidación de febrero</h2>
<p>El reajuste no siempre es fácil de identificar a simple vista, porque la PGU suele aparecer sumada a otros conceptos. Estos son los puntos que conviene revisar cuando llegue el pago de febrero de 2027:</p>
<ol>
<li><strong>La línea de la PGU.</strong> En la liquidación de tu AFP o compañía de seguros figura como un ítem separado de la pensión autofinanciada. Compárala con la de enero: la diferencia debería ser cercana al porcentaje del IPC anual de 2026.</li>
<li><strong>Los descuentos de salud.</strong> El 7% de cotización de salud se calcula sobre el total, de modo que también sube un poco. Si tienes exención o rebaja de cotización, verifica que se mantenga.</li>
<li><strong>La pensión autofinanciada.</strong> Si tienes una renta vitalicia en UF, su valor en pesos también cambia mes a mes, lo que afecta el total aunque la PGU no varíe.</li>
<li><strong>El cálculo proporcional.</strong> Si tu pensión base está entre los umbrales, la PGU reajustada se calcula con los nuevos umbrales, no con los de enero, así que el aumento porcentual puede no ser idéntico al IPC.</li>
</ol>
<p>Si encuentras una diferencia que no se explica, consulta primero a tu AFP o compañía de seguros y luego al IPS a través de ChileAtiende, con la liquidación de enero y la de febrero a mano.</p>

<h2>Lo que viene: PGU mayor para todos desde los 65 años</h2>
<p>La reforma de pensiones, ${ext('https://previsionsocial.gob.cl/wp-content/uploads/2025/08/Nota-Tecnica-Reforma-de-Pensiones-Ley-N%C2%B021.735.pdf', 'Ley 21.735')}, subió la PGU de forma escalonada por edad. Primero benefició a las personas de 82 años o más, luego, desde septiembre de 2026, a las de 75 años o más, y desde <strong>septiembre de 2027</strong> el monto mayor se extenderá a todos los beneficiarios desde los 65 años. Para ese momento el monto ya incluirá el reajuste de febrero. Revisamos los detalles de la etapa anterior en el artículo sobre el <a href="/blog/pgu-aumento-septiembre-2026-75-anos">aumento de la PGU para mayores de 75 años</a>.</p>
<p>En la práctica, una persona de 68 años que hoy recibe $231.732 verá dos aumentos en 2027: el de febrero por IPC y el de septiembre por la reforma. Si su pensión base está entre los dos umbrales, ambos aumentos se aplican sobre la fórmula proporcional, por lo que el alza en pesos será menor que la de quien recibe la PGU completa.</p>`,
  },
];
