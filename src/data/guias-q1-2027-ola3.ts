// ============================================
// Q1 2027 — Ola 3: 4 guías pilar
// 1. utiles-escolares-y-uniformes-chile-2027-precios-sernac-junaeb (educación)
// 2. permiso-de-circulacion-2027-pago-atrasado-multas-comunas (vehículos)
// 3. licencia-de-conducir-chile-2027-renovacion-prorroga-clases (vehículos)
// 4. licencia-medica-fonasa-isapre-pago-compin-2027 (laboral)
// Fecha editorial: 2026-12-19. Cifras verificadas ese día en SERNAC
// (Reporte Escolares 2026), Mineduc (Calendario Escolar 2027), JUNAEB,
// Superintendencia de Educación, SII (UTM de enero de 2027: $73.239 y
// Resolución Ex. 88 de 2026), BCN (DL 3.063, Ley 18.290, Ley 21.806,
// Ley 21.850), ChileAtiende, SUSESO, COMPIN y Fonasa.
// Los montos se escriben fijos porque cada uno está anclado a una fecha o
// a un documento oficial citado; los escenarios se rotulan como tales.
// ============================================

import type { Guia } from './guias';
import { extLink } from './ext-link';

const PUBLISHED = '2026-12-19';
const UPDATED = '2026-12-19';

const ext = extLink;

export const GUIAS_Q1_2027_OLA3: Guia[] = [
  // ============================================
  // GUÍA 1: Útiles escolares y uniformes 2027
  // ============================================
  {
    slug: 'utiles-escolares-y-uniformes-chile-2027-precios-sernac-junaeb',
    title: 'Útiles y uniforme escolar 2027: precios, JUNAEB y derechos',
    intent:
      '¿Cuándo empiezan las clases en 2027, cuánto cuestan los útiles y el uniforme escolar, quién recibe el set de JUNAEB y qué no puede exigir el colegio en la lista?',
    description:
      'Clases desde el 3 de marzo de 2027. Útiles de $49.800 a $133.220 al año (SERNAC), uniformes desde $55.920, set JUNAEB y lo que el colegio no puede exigir.',
    category: 'educacion',
    categoryLabel: 'Educación',
    keywords: [
      'utiles escolares',
      'uniformes escolares',
      'uniforme escolar',
      'utiles escolares baratos',
      'cuando empiezan las clases en chile',
      'lista de utiles escolares',
      'bono utiles escolares',
      'utiles escolares junaeb',
      'pae online junaeb',
    ],
    publishedAt: PUBLISHED,
    updatedAt: UPDATED,
    readingTime: 12,
    relatedCalculators: [
      'calculadora-aporte-familiar-permanente',
      'calculadora-asignacion-familiar',
      'calculadora-subsidio-familiar-suf',
      'calculadora-sueldo-liquido',
    ],
    relatedArticles: [
      'lista-utiles-escolares-2027-por-curso-que-no-pueden-exigir',
      'uniforme-escolar-chile-2027-precios-derechos-sernac',
      'bono-marzo-2027-fecha-de-pago-quienes-reciben-monto',
      'aporte-familiar-permanente-2027-bono-marzo',
    ],
    sources: [
      { label: 'SERNAC · Reporte Escolares 2026 (PDF)', url: 'https://www.sernac.cl/portal/604/articles-88088_archivo_01.pdf' },
      { label: 'SERNAC · Cotizador de útiles y uniformes escolares 2026', url: 'https://www.sernac.cl/604/w3-article-88088.html' },
      { label: 'Mineduc · Calendario Escolar 2027', url: 'https://www.mineduc.cl/ministerio-de-educacion-publica-el-calendario-escolar-2027' },
      { label: 'JUNAEB · Programa de Útiles Escolares', url: 'https://www.junaeb.cl/programa-utiles-escolares' },
      { label: 'ChileAtiende · Programa de Útiles Escolares', url: 'https://www.chileatiende.gob.cl/fichas/2116-programa-de-utiles-escolares' },
      { label: 'JUNAEB · Cierre de entrega de útiles 2026', url: 'https://www.junaeb.cl/100-en-todo-chile-junaeb-completa-entrega-de-utiles-escolares-antes-del-plazo-comprometido-con-el-congreso' },
      { label: 'Superintendencia de Educación · Útiles, textos y uniformes', url: 'https://www.supereduc.cl/prensa/atencion-apoderados-informate-sobre-la-normativa-respecto-a-utiles-textos-y-uniformes-de-cara-al-regreso-a-clases' },
      { label: 'Superintendencia de Educación · Uso de uniforme escolar', url: 'https://www.supereduc.cl/contenidos-de-interes/lo-que-debe-saber-sobre-el-uso-de-uniforme-escolar' },
    ],
    sections: [
      {
        id: 'respuesta-corta-utiles-2027',
        title: 'Respuesta corta: fechas, costos y apoyos para marzo de 2027',
        level: 2,
        html: `<p>El año escolar 2027 parte el <strong>miércoles 3 de marzo de 2027</strong> para párvulos y estudiantes de prekínder a IV medio en las 16 regiones. Profesores y educadores vuelven antes, el lunes 1 de marzo, para planificar. Eso deja febrero como el mes real de compras, y conviene llegar con el presupuesto armado antes de que el comercio suba los precios de temporada.</p>
<p>Con los datos de la última medición disponible del ${ext('SERNAC (Reporte Escolares 2026)', 'https://www.sernac.cl/portal/604/articles-88088_archivo_01.pdf')}, una lista referencial de útiles cuesta entre <strong>$24.900 y $66.610 por semestre</strong>, es decir, entre $49.800 y $133.220 al año por estudiante. Un pack de uniforme con jumper parte en $55.920 y puede llegar a $124.920, sin zapatos ni mochila. El mismo estudio encontró brechas de hasta 3.527% en un mismo producto, lo que explica por qué comparar sí cambia la cuenta final.</p>
<div class="table-responsive"><table><thead><tr><th>Tema</th><th>Dato verificado</th><th>Fuente</th></tr></thead><tbody>
<tr><td>Ingreso de estudiantes</td><td>Miércoles 3 de marzo de 2027</td><td>Mineduc, Calendario Escolar 2027</td></tr>
<tr><td>Vacaciones de invierno (RM y otras diez regiones)</td><td>Lunes 5 al viernes 16 de julio de 2027</td><td>Mineduc</td></tr>
<tr><td>Lista de útiles referencial</td><td>$24.900 a $66.610 por semestre</td><td>SERNAC 2026</td></tr>
<tr><td>Uniforme con jumper</td><td>$55.920 a $124.920</td><td>SERNAC 2026</td></tr>
<tr><td>Set de útiles JUNAEB</td><td>No se postula; 1.904.215 sets entregados en 2026</td><td>JUNAEB</td></tr>
</tbody></table></div>
<p>Los apoyos del Estado no llegan como un "bono útiles escolares" en dinero, sino por tres vías: el set gratuito de JUNAEB, el Aporte Familiar Permanente (ex Bono Marzo) que se paga entre febrero y marzo y, para algunos estudiantes, el Bono Logro Escolar. Más abajo explicamos cada uno y cómo revisar si te corresponde.</p>`,
      },
      {
        id: 'cuando-empiezan-las-clases-2027',
        title: 'Cuándo empiezan las clases en Chile en 2027 y por qué importa para comprar',
        level: 2,
        html: `<p>El ${ext('Calendario Escolar 2027 del Mineduc', 'https://www.mineduc.cl/ministerio-de-educacion-publica-el-calendario-escolar-2027')}, publicado el 27 de noviembre de 2026, fija dos fechas de inicio. El <strong>lunes 1 de marzo</strong> ingresan docentes y educadores. El <strong>miércoles 3 de marzo</strong> ingresan los párvulos y los estudiantes de prekínder a IV medio de todo el país. Partir un miércoles deja una primera semana corta que muchos colegios usan para adaptación, horarios provisorios y entrega de listas definitivas.</p>
<p>La segunda novedad del calendario es el invierno. Después de tres años con receso en junio, las vacaciones vuelven a julio para los establecimientos de régimen semestral: en la Región Metropolitana y otras diez regiones van del 5 al 16 de julio de 2027, mientras otras zonas parten más tarde o tienen tres semanas. Para el bolsillo familiar esto significa que el primer semestre se alarga unas dos semanas y que la reposición de útiles de mitad de año cae más cerca de agosto.</p>
<p>Con esas fechas, un calendario de compras razonable es este:</p>
<ol class="steps">
<li><strong>Diciembre y enero:</strong> revisar qué útiles del año anterior siguen sirviendo (estuches, reglas, calculadoras, diccionarios, mochilas) y anotar tallas de uniforme.</li>
<li><strong>Primera quincena de febrero:</strong> comparar precios con el cotizador del SERNAC, que en 2026 se lanzó el 9 de febrero, y comprar lo genérico.</li>
<li><strong>Segunda quincena de febrero:</strong> confirmar si tu hijo recibe el set de JUNAEB, que en 2026 se distribuyó desde esa quincena, para no comprar dos veces lo mismo.</li>
<li><strong>Primera semana de clases:</strong> comprar solo lo específico que pida cada profesor, con la lista oficial en la mano.</li>
</ol>
<p>Esta secuencia evita el error más caro de marzo: comprar la lista completa del año anterior antes de saber qué entrega el Estado y qué pide realmente el colegio.</p>`,
      },
      {
        id: 'precios-utiles-uniformes-sernac',
        title: 'Cuánto cuestan los útiles escolares y el uniforme: la medición del SERNAC',
        level: 2,
        html: `<p>El SERNAC construyó su lista referencial con 22 productos tomados de los sets de primer y segundo ciclo de JUNAEB, proyectada para un semestre. Para el uniforme midió prendas base: jumper o pantalón, blusa o camisa, delantal o cotona y polerón o chaleco. Ninguna de las dos canastas incluye zapatos, mochila, textos ni accesorios, así que son un piso y no el total de marzo.</p>
<div class="table-responsive"><table><thead><tr><th>Canasta (SERNAC 2026)</th><th>Precio mínimo</th><th>Precio máximo</th></tr></thead><tbody>
<tr><td>Lista de útiles, un semestre</td><td>$24.900</td><td>$66.610</td></tr>
<tr><td>Lista de útiles, año completo (dos semestres)</td><td>$49.800</td><td>$133.220</td></tr>
<tr><td>Uniforme con jumper y blusas</td><td>$55.920</td><td>$124.920</td></tr>
<tr><td>Uniforme con pantalones y camisas</td><td>Desde $55.920</td><td>$146.920</td></tr>
<tr><td>Canasta anual útiles + uniforme</td><td>$105.720</td><td>$258.140 (niñas) y $280.140 (niños)</td></tr>
</tbody></table></div>
<p>El estudio comparó además la misma canasta con la de 2021. A precios máximos, el costo de la lista simple más uniforme subió 186,68% en el caso de niñas y 214,89% en el de niños en cinco años. Por producto, la brecha más grande fue la del lápiz pasta: <strong>$110 el más barato y $3.990 el más caro</strong>, una diferencia de 3.527%. La goma de borrar fue de $100 a $1.990 (1.890%). Estas distancias no comparan calidad, pero muestran cuánto pesa la marca y el punto de venta.</p>
<div class="numeric-example">
<h3>Ejemplo: familia con dos hijos en básica</h3>
<p>Camila tiene un hijo en 2.º básico y una hija en 6.º básico. Si compra la lista anual a precio mínimo y un uniforme con jumper también mínimo, gasta 2 × $49.800 + 2 × $55.920 = <strong>$211.440</strong>. Si compra todo a precio máximo, la cuenta sube a 2 × $133.220 + $124.920 + $146.920 = <strong>$538.280</strong>. La diferencia, $326.840, es mayor que lo que reciben muchas familias por Aporte Familiar Permanente en marzo.</p>
</div>
<p>El cotizador del SERNAC de 2026 reunió más de 150 mil precios de cerca de 60 empresas y más de 1.600 locales, y el 62,8% de los proveedores ofrecía compra en línea. Cuando se publique la versión 2027, úsalo para la parte genérica de la lista (cuadernos, lápices, gomas, pegamento, block) y deja para la tienda física lo que necesitas probar, como zapatos y uniforme.</p>`,
      },
      {
        id: 'utiles-escolares-baratos',
        title: 'Útiles escolares baratos: siete formas de bajar la cuenta sin perder calidad',
        level: 2,
        html: `<p>Las búsquedas de "útiles escolares baratos" se disparan en febrero, pero la mayor parte del ahorro no viene de encontrar una oferta puntual sino de ordenar la compra. Estas son las prácticas que más impacto tienen según la dispersión de precios que midió el SERNAC:</p>
<ol class="steps">
<li><strong>Separa lo genérico de lo específico.</strong> Cuadernos, lápices grafito, gomas y pegamento en barra no requieren marca. Compra eso por volumen y deja para después lo que el profesor pide con características técnicas.</li>
<li><strong>Reutiliza antes de comprar.</strong> Estuches, reglas, transportadores, tijeras, calculadoras y diccionarios suelen durar varios años. Revisa la mochila del año anterior antes de salir.</li>
<li><strong>Compara por unidad, no por pack.</strong> Un pack de 12 lápices con dibujos puede costar más por unidad que dos packs simples. Divide el precio por la cantidad antes de decidir.</li>
<li><strong>Organiza compras colectivas.</strong> Varios apoderados de un mismo curso pueden comprar resmas de cuadernos o cajas de lápices al por mayor en zonas de comercio mayorista, como el barrio Meiggs en Santiago, y repartir.</li>
<li><strong>Exige boleta y revisa la garantía.</strong> La Ley del Consumidor da garantía legal ante productos defectuosos; sin boleta, reclamar se vuelve difícil.</li>
<li><strong>No compres lo que entrega JUNAEB.</strong> Si tu hijo estudia en un establecimiento público o particular subvencionado con gratuidad, espera el set antes de completar la lista.</li>
<li><strong>Cuestiona lo que no corresponde.</strong> La lista no puede incluir artículos de aseo ni de oficina, ni exigir marcas. Si los incluye, no estás obligado a comprarlos (ver la sección de derechos).</li>
</ol>
<p>Una regla práctica: el gasto en útiles debería concentrarse en lo que el estudiante usa todos los días. Un buen estuche, una mochila resistente y cuadernos de calidad media rinden más que una lista completa de productos de marca que se pierden en marzo.</p>`,
      },
      {
        id: 'junaeb-programa-utiles-escolares',
        title: 'Útiles escolares JUNAEB: quién recibe el set y cómo se entrega',
        level: 2,
        html: `<p>El ${ext('Programa de Útiles Escolares (PUE) de JUNAEB', 'https://www.junaeb.cl/programa-utiles-escolares')} entrega cada año un set de útiles diferenciado por nivel. Es un beneficio <strong>no postulable</strong>: no hay formulario ni plazo, porque la entrega depende del tipo de establecimiento donde está matriculado el estudiante.</p>
<div class="table-responsive"><table><thead><tr><th>Tipo de establecimiento</th><th>¿Recibe el set?</th></tr></thead><tbody>
<tr><td>Público (municipal o Servicio Local de Educación Pública)</td><td>Sí, el 100% de los estudiantes de parvularia, básica, media, adultos y educación especial</td></tr>
<tr><td>Particular subvencionado adscrito a gratuidad</td><td>Sí, de forma focalizada según criterios de JUNAEB</td></tr>
<tr><td>Particular subvencionado sin gratuidad o particular pagado</td><td>No, salvo programas especiales</td></tr>
</tbody></table></div>
<p>Según la ${ext('ficha de ChileAtiende', 'https://www.chileatiende.gob.cl/fichas/2116-programa-de-utiles-escolares')}, hay sets individuales para primer ciclo básico (1.º a 4.º), segundo ciclo A (5.º a 7.º), segundo ciclo B (8.º), enseñanza media y educación de adultos. Además, cada establecimiento recibe un <strong>set colectivo de 65 artículos por cada 12 estudiantes</strong> o fracción: un curso de 20 alumnos recibe dos sets colectivos. Los estudiantes con necesidades educativas especiales también están considerados.</p>
<p>En 2026, ${ext('JUNAEB informó', 'https://www.junaeb.cl/100-en-todo-chile-junaeb-completa-entrega-de-utiles-escolares-antes-del-plazo-comprometido-con-el-congreso')} 1.904.215 sets entregados y cerca de 28 millones de artículos, con distribución desde la segunda quincena de febrero. El set se recibe en el colegio, no en la casa. Si al inicio de clases no lo has recibido, pregunta primero al encargado JUNAEB del establecimiento y luego revisa la opción de consulta de beneficiarios en el sitio de JUNAEB.</p>
<aside class="callout callout--info"><strong>PAE y útiles no son lo mismo.</strong> Muchas familias buscan "PAE online JUNAEB" en marzo. El Programa de Alimentación Escolar (PAE) entrega desayuno, almuerzo u once en el establecimiento y tampoco se postula en línea: la asignación depende del colegio y de la información socioeconómica de JUNAEB. Si crees que tu hijo debería recibirlo y no lo recibe, la gestión se hace con el encargado PAE del colegio y la dirección regional de JUNAEB.</aside>`,
      },
      {
        id: 'bono-utiles-escolares',
        title: 'Bono útiles escolares: qué ayudas en dinero existen en febrero y marzo',
        level: 2,
        html: `<p>No existe un beneficio estatal llamado "bono útiles escolares" que deposite dinero para comprar la lista. Lo que sí existe son pagos de comienzo de año que muchas familias destinan a ese gasto:</p>
<ul>
<li><strong>Aporte Familiar Permanente (ex Bono Marzo).</strong> En 2026 fue de $66.834 por cada carga con Subsidio Familiar o Asignación Familiar o Maternal pagada, o por familia en Chile Solidario o Seguridades y Oportunidades. Se paga en tres grupos entre febrero y marzo y no requiere postulación. El monto 2027 se reajusta por IPC; revisa la ${'<a href="/bonos-2027/bono-marzo-2027">ficha del Bono Marzo 2027</a>'} y la <a href="/calculadoras/calculadora-aporte-familiar-permanente">calculadora del Aporte Familiar Permanente</a>.</li>
<li><strong>Bono Logro Escolar.</strong> Premia a estudiantes de familias vulnerables con buen rendimiento académico. Las condiciones y fechas están en la <a href="/tramites/bono-logro-escolar">ficha del Bono Logro Escolar</a>.</li>
<li><strong>Subsidio Familiar (SUF).</strong> Es mensual ($22.601 por causante desde mayo de 2026) y además es la puerta de entrada al Aporte Familiar Permanente. Puedes estimarlo en la <a href="/calculadoras/calculadora-subsidio-familiar-suf">calculadora del SUF</a>.</li>
</ul>
<div class="numeric-example">
<h3>Ejemplo: cuánto cubre el Bono Marzo de la lista</h3>
<p>Una madre con dos hijos causantes de SUF recibió en 2026 2 × $66.834 = <strong>$133.668</strong> de Aporte Familiar Permanente. Con la lista de útiles a precio mínimo para ambos hijos ($99.600 al año), el aporte cubría la lista completa y dejaba $34.068 para parte del uniforme. Con la lista a precio máximo ($266.440), cubría la mitad.</p>
</div>
<p>Por eso conviene mirar los dos lados de la cuenta: lo que llega en febrero y marzo y lo que realmente exige el colegio. El segundo punto es donde más espacio legal hay para ahorrar.</p>`,
      },
      {
        id: 'que-no-pueden-exigir-colegios',
        title: 'Lo que el colegio no puede exigir en la lista de útiles ni con el uniforme',
        level: 2,
        html: `<p>La ${ext('Superintendencia de Educación', 'https://www.supereduc.cl/prensa/atencion-apoderados-informate-sobre-la-normativa-respecto-a-utiles-textos-y-uniformes-de-cara-al-regreso-a-clases')} reiteró en febrero de 2026 las reglas que rigen para establecimientos subvencionados y particulares pagados. El principio de fondo es que el derecho a la educación no puede verse afectado por la falta de materiales.</p>
<div class="table-responsive"><table><thead><tr><th>Situación</th><th>¿Puede el colegio?</th></tr></thead><tbody>
<tr><td>Pedir artículos de aseo (cloro, papel higiénico, jabón) en la lista</td><td>No. Son responsabilidad del sostenedor</td></tr>
<tr><td>Pedir artículos de oficina (resmas, plumones de pizarra)</td><td>No</td></tr>
<tr><td>Exigir una marca, fabricante o tienda determinada</td><td>No. Solo puede sugerir por razones pedagógicas o sanitarias acreditadas</td></tr>
<tr><td>Impedir la entrada o sancionar por no tener un útil, texto o uniforme</td><td>No</td></tr>
<tr><td>Establecer uniforme obligatorio</td><td>Sí, con acuerdo del Consejo de Profesores y del Centro de Padres, previa consulta al Centro de Estudiantes y al Comité de Seguridad Escolar</td></tr>
<tr><td>Obligar a comprar el uniforme en un proveedor</td><td>No. Los apoderados pueden comprarlo en cualquier tienda</td></tr>
<tr><td>Excluir de Educación Física por no tener buzo oficial</td><td>No</td></tr>
</tbody></table></div>
<p>Sobre el uniforme, el ${ext('Decreto 215 de 2009', 'https://www.supereduc.cl/contenidos-de-interes/lo-que-debe-saber-sobre-el-uso-de-uniforme-escolar')} exige que sea económico y no ostentoso, y que sus reglas estén en el Reglamento Interno informado al matricular. El director puede autorizar a un estudiante a no usarlo mientras su familia regulariza la situación. Si el colegio induce a comprar en una tienda específica, la Superintendencia recibe la denuncia y puede derivarla a la Fiscalía Nacional Económica por libre competencia.</p>
<aside class="callout callout--legal"><strong>Base legal:</strong> Decreto 215/2009 del Ministerio de Educación (uniforme escolar), normativa de la Superintendencia de Educación sobre listas de útiles y Decreto Ley 211 de 1974 sobre libre competencia.</aside>`,
      },
      {
        id: 'como-reclamar-lista-utiles',
        title: 'Cómo reclamar si la lista o el uniforme no cumplen la norma',
        level: 2,
        html: `<p>La mayoría de los conflictos se resuelve en el propio colegio, pero conviene dejar todo por escrito. Este es el orden recomendado:</p>
<ol class="steps">
<li><strong>Pide el Reglamento Interno.</strong> Revisa si el uniforme es obligatorio, desde qué acuerdo y con qué prendas. Si la lista pide marcas, solicita la justificación pedagógica o sanitaria por escrito.</li>
<li><strong>Escribe a la dirección.</strong> Un correo breve, con la norma citada y la petición concreta (por ejemplo, retirar el cloro de la lista o aceptar un buzo sin logo), suele bastar.</li>
<li><strong>Denuncia ante la Superintendencia de Educación.</strong> Si el colegio no responde o insiste, la denuncia se ingresa en línea en el sitio de la Superintendencia con la lista y la respuesta del colegio como respaldo.</li>
<li><strong>Usa el SERNAC para problemas de compra.</strong> Si el problema es con la tienda (producto defectuoso, precio distinto al exhibido, cobro indebido), el canal es el SERNAC, no la Superintendencia.</li>
</ol>
<p>Ninguno de estos pasos puede traducirse en represalias contra el estudiante. Si eso ocurre, también es materia de denuncia.</p>`,
      },
      {
        id: 'presupuesto-marzo-2027',
        title: 'Presupuesto de marzo 2027: útiles, uniforme y los otros pagos del mes',
        level: 2,
        html: `<p>Marzo concentra gastos que no tienen relación con el colegio pero compiten por el mismo sueldo. Para armar el presupuesto conviene listarlos juntos:</p>
<div class="table-responsive"><table><thead><tr><th>Pago</th><th>Plazo 2027</th><th>Dónde calcularlo</th></tr></thead><tbody>
<tr><td>Útiles y uniforme</td><td>Antes del miércoles 3 de marzo</td><td>Esta guía y el cotizador SERNAC</td></tr>
<tr><td>Permiso de circulación y SOAP</td><td>Hasta el miércoles 31 de marzo (o primera cuota)</td><td><a href="/calculadoras/calculadora-permiso-circulacion">Calculadora de permiso de circulación</a></td></tr>
<tr><td>Aporte Familiar Permanente (ingreso)</td><td>Pagos entre febrero y marzo, en tres grupos</td><td><a href="/bonos-2027/bono-marzo-2027">Bono Marzo 2027</a></td></tr>
<tr><td>Matrícula y mensualidad (si aplica)</td><td>Según contrato con el colegio</td><td>Contrato de prestación de servicios educacionales</td></tr>
</tbody></table></div>
<p>Si el presupuesto no alcanza, prioriza lo que el estudiante necesita el primer día (cuadernos, estuche, mochila) y compra el resto en abril, cuando bajan los precios de temporada. Recuerda que el colegio no puede excluirlo por no tener todo el primer día.</p>
<p>Para profundizar en los detalles prácticos, revisa nuestras notas sobre la <a href="/blog/lista-utiles-escolares-2027-por-curso-que-no-pueden-exigir">lista de útiles 2027 por curso</a>, el <a href="/blog/uniforme-escolar-chile-2027-precios-derechos-sernac">uniforme escolar y tus derechos</a> y la <a href="/utiles-escolares-2027">página de útiles escolares 2027</a>.</p>`,
      },
    ],
  },

  // ============================================
  // GUÍA 2: Permiso de circulación 2027
  // ============================================
  {
    slug: 'permiso-de-circulacion-2027-pago-atrasado-multas-comunas',
    title: 'Permiso de circulación 2027: valor, pago atrasado y multas',
    intent:
      '¿Cuánto vale el permiso de circulación 2027, hasta cuándo se paga, qué recargos tiene pagarlo atrasado y qué multas arriesgo si circulo sin permiso?',
    description:
      'Paga hasta el 31-03-2027 o en dos cuotas. Valor según tasación SII y UTM $73.239, recargos por atraso, multa de 1 a 1,5 UTM y condonación Ley 21.850.',
    category: 'vehiculos',
    categoryLabel: 'Vehículos',
    keywords: [
      'pagar permiso de circulacion',
      'pagar permiso de circulacion atrasado',
      'verificar permiso de circulacion',
      'valor permiso de circulacion',
      'permiso de circulacion maipu',
      'permiso de circulacion puente alto',
      'permiso de circulacion providencia',
      'permiso de circulacion puerto montt',
    ],
    publishedAt: PUBLISHED,
    updatedAt: UPDATED,
    readingTime: 13,
    relatedCalculators: [
      'calculadora-permiso-circulacion',
      'calculadora-soap-2027',
      'calculadora-multas-transito',
      'calculadora-costo-mensual-auto',
    ],
    relatedArticles: [
      'permiso-circulacion-2027-calcular-plazo',
      'revision-tecnica-chile-2027-calendario-patente',
      'permiso-circulacion-segunda-cuota-agosto-2026',
    ],
    sources: [
      { label: 'BCN · DL 3.063 de Rentas Municipales', url: 'https://www.bcn.cl/leychile/navegar?idNorma=18967' },
      { label: 'BCN Ley Fácil · Permiso de circulación', url: 'https://www.bcn.cl/api-leyfacil/servicio/ObtenerGuiaPublicadaHTML?uri=permiso-de-circulacion' },
      { label: 'Gob.cl · Plazo y cuotas del permiso de circulación', url: 'https://www.gob.cl/noticias/hasta-cuando-hay-plazo-para-pagar-permiso-de-circulacion' },
      { label: 'SII · UTM 2027', url: 'https://www.sii.cl/valores_y_fechas/utm/utm2027.htm' },
      { label: 'SII · Resolución Ex. 88 de 2026, tasa de interés penal', url: 'https://www.sii.cl/normativa_legislacion/resoluciones/2026/reso88.pdf' },
      { label: 'SII · Circular 1 de 2025, nuevo artículo 53', url: 'https://www.sii.cl/normativa_legislacion/circulares/2025/circu1.pdf' },
      { label: 'BCN · Ley 18.290 de Tránsito', url: 'https://www.bcn.cl/leychile/navegar?idNorma=1007469' },
      { label: 'CMF · Precios de referencia del SOAP', url: 'https://www.cmfchile.cl/portal/principal/613/w3-article-20321.html' },
    ],
    sections: [
      {
        id: 'resumen-permiso-2027',
        title: 'Resumen: plazos, valor y qué pasa si te atrasas',
        level: 2,
        html: `<p>El permiso de circulación 2027 de autos, camionetas, station wagons, furgones y motos se paga entre el <strong>lunes 1 de febrero y el miércoles 31 de marzo de 2027</strong>. Puedes pagarlo completo o en dos cuotas: la primera en ese mismo plazo y la segunda hasta el <strong>martes 31 de agosto de 2027</strong>, con el reajuste del IPC que corresponda.</p>
<p>El valor depende de la <strong>tasación fiscal que publica el SII</strong> para tu modelo y de una escala progresiva expresada en UTM. Con la ${ext('UTM de enero de 2027 ($73.239)', 'https://www.sii.cl/valores_y_fechas/utm/utm2027.htm')}, el permiso mínimo queda en torno a <strong>$36.620</strong> y un auto tasado en $9.500.000 paga cerca de <strong>$153.170</strong>.</p>
<p>Si pagas tarde, el monto se reajusta por IPC y suma interés penal diario. Si además te controlan circulando sin permiso vigente, arriesgas una multa municipal de hasta 35% del permiso, una infracción grave de 1 a 1,5 UTM ($73.239 a $109.858 con la UTM de enero de 2027) y el retiro del vehículo. La Ley 21.850 abrió hasta diciembre de 2027 un proceso para condonar intereses y multas de permisos impagos de 2023, 2024 y 2025.</p>
<p>Para un cálculo con tu tasación usa la <a href="/calculadoras/calculadora-permiso-circulacion">calculadora de permiso de circulación</a>.</p>`,
      },
      {
        id: 'calendario-permiso-2027',
        title: 'Calendario 2027 por tipo de vehículo',
        level: 2,
        html: `<p>Los plazos vienen del ${ext('DL 3.063 de Rentas Municipales', 'https://www.bcn.cl/leychile/navegar?idNorma=18967')} y se repiten cada año. Lo que cambia es el día de la semana y, en algunos municipios, el horario de atención presencial del último día.</p>
<div class="table-responsive"><table><thead><tr><th>Vehículo</th><th>Plazo de pago 2027</th><th>Segunda cuota</th></tr></thead><tbody>
<tr><td>Autos, station wagons, camionetas, furgones y motos particulares</td><td>1 de febrero al miércoles 31 de marzo</td><td>1 al martes 31 de agosto</td></tr>
<tr><td>Taxis, buses y vehículos de transporte público</td><td>Hasta el lunes 31 de mayo</td><td>Según municipio</td></tr>
<tr><td>Vehículos de carga</td><td>Hasta el jueves 30 de septiembre</td><td>Según municipio</td></tr>
<tr><td>Vehículos nuevos (primer permiso)</td><td>Antes de circular, en cualquier fecha</td><td>Proporcional a los meses que restan</td></tr>
</tbody></table></div>
<p>La ${ext('guía Ley Fácil de la BCN', 'https://www.bcn.cl/api-leyfacil/servicio/ObtenerGuiaPublicadaHTML?uri=permiso-de-circulacion')} recuerda que la segunda cuota lleva un recargo equivalente al IPC del período, por lo que pagar en cuotas cuesta un poco más que pagar al contado. A cambio, separa el desembolso de marzo, que coincide con útiles escolares, contribuciones y matrículas.</p>`,
      },
      {
        id: 'requisitos-pagar-permiso',
        title: 'Requisitos para pagar el permiso de circulación',
        level: 2,
        html: `<p>Antes de pagar, ten listos estos documentos. Si falta uno, el municipio no puede emitir el permiso:</p>
<ol class="steps">
<li><strong>SOAP vigente para el período 2027-2028.</strong> El seguro que compras para el permiso 2027 cubre desde el 1 de abril de 2027 hasta el 31 de marzo de 2028.</li>
<li><strong>Revisión técnica y análisis de gases vigentes</strong>, según el calendario que corresponde al último dígito de tu patente. Puedes revisarlo en la <a href="/revision-tecnica">página de revisión técnica</a>.</li>
<li><strong>Permiso del año anterior pagado.</strong> No se puede renovar si quedaron cuotas o años impagos.</li>
<li><strong>Multas de tránsito pagadas.</strong> Las multas impagas inscritas en el Registro de Multas de Tránsito No Pagadas del Registro Civil se deben pagar antes de renovar.</li>
<li><strong>Para vehículos nuevos:</strong> factura, certificado de homologación e inscripción en el Registro de Vehículos Motorizados.</li>
</ol>
<p>Cuando pagas en línea, la mayoría de los portales municipales verifica estos registros automáticamente con la patente. Si alguno aparece vencido, el sistema no deja avanzar al pago.</p>`,
      },
      {
        id: 'valor-permiso-circulacion-2027',
        title: 'Valor del permiso de circulación 2027: escala SII y ejemplos',
        level: 2,
        html: `<p>El permiso se calcula sobre la <strong>tasación fiscal</strong> que publica el SII cada año para cada marca, modelo y año de fabricación, no sobre el precio comercial. A esa tasación se aplica una escala progresiva por tramos expresados en UTM de enero: cada tramo paga su propia tasa, igual que un impuesto escalonado.</p>
<div class="table-responsive"><table><thead><tr><th>Tramo de tasación</th><th>En pesos (UTM enero 2027: $73.239)</th><th>Tasa sobre ese tramo</th></tr></thead><tbody>
<tr><td>Hasta 60 UTM</td><td>Hasta $4.394.340</td><td>1%</td></tr>
<tr><td>Más de 60 y hasta 120 UTM</td><td>$4.394.340 a $8.788.680</td><td>2%</td></tr>
<tr><td>Más de 120 y hasta 250 UTM</td><td>$8.788.680 a $18.309.750</td><td>3%</td></tr>
<tr><td>Más de 250 y hasta 400 UTM</td><td>$18.309.750 a $29.295.600</td><td>4%</td></tr>
<tr><td>Más de 400 UTM</td><td>Más de $29.295.600</td><td>4,5%</td></tr>
</tbody></table></div>
<p>El permiso nunca baja de media UTM, unos $36.620 con la UTM de enero de 2027. Con la escala anterior, estos son valores referenciales para vehículos livianos de combustión:</p>
<div class="table-responsive"><table><thead><tr><th>Tasación fiscal</th><th>Permiso anual estimado</th><th>Cada cuota (base)</th></tr></thead><tbody>
<tr><td>$3.000.000</td><td>$36.620 (mínimo)</td><td>$18.310</td></tr>
<tr><td>$6.500.000</td><td>$86.057</td><td>$43.028 y $43.029</td></tr>
<tr><td>$9.500.000</td><td>$153.170</td><td>$76.585</td></tr>
<tr><td>$14.000.000</td><td>$288.170</td><td>$144.085</td></tr>
<tr><td>$22.000.000</td><td>$565.072</td><td>$282.536</td></tr>
<tr><td>$35.000.000</td><td>$1.113.594</td><td>$556.797</td></tr>
</tbody></table></div>
<div class="numeric-example">
<h3>Cómo se llega a $153.170</h3>
<p>Una tasación de $9.500.000 equivale a 129,71 UTM. Los primeros 60 UTM pagan 1% ($43.943), los siguientes 60 pagan 2% ($87.887) y los 9,71 UTM restantes pagan 3% ($21.340). La suma es <strong>$153.170</strong>.</p>
</div>
<p>Los autos eléctricos e híbridos enchufables que figuran en la nómina del SII pagan en 2027 el 50% del permiso. La tasación fiscal 2027 se publica a comienzos de año; hasta entonces, la <a href="/calculadoras/calculadora-permiso-circulacion">calculadora de permiso de circulación</a> sirve para estimar con la última tasación disponible de tu modelo.</p>`,
      },
      {
        id: 'pagar-y-verificar-permiso',
        title: 'Cómo pagar el permiso de circulación y cómo verificar que está pagado',
        level: 2,
        html: `<p>Puedes pagar en cualquier municipalidad del país, no necesariamente en la de tu domicilio. Hay tres canales:</p>
<ul>
<li><strong>En línea</strong>, en el portal de la municipalidad o en las plataformas de pago que esta autoriza. Ingresas patente y RUT, el sistema valida SOAP, revisión técnica y multas, y emite el permiso digital.</li>
<li><strong>Presencial</strong>, en la Dirección de Tránsito o en puntos de pago habilitados en temporada. Lleva el permiso anterior y el SOAP si el sistema no los reconoce.</li>
<li><strong>En cuotas</strong>, eligiendo la opción de pago de primera cuota al momento de pagar.</li>
</ul>
<p>Para <strong>verificar el permiso de circulación</strong>, guarda el comprobante que emite el municipio: es el documento que exhibes en un control. Si compras un auto usado, pide al vendedor el permiso vigente y revisa en el portal del municipio emisor que esté pagado con esa patente; el certificado de anotaciones del Registro Civil acredita dominio y gravámenes, pero no reemplaza al permiso.</p>`,
      },
      {
        id: 'traslado-de-comuna',
        title: 'Traslado de comuna: cómo pagar en un municipio distinto',
        level: 2,
        html: `<p>Cambiar de comuna es un trámite interno entre municipios. Al pagar en una municipalidad distinta de la del año anterior, el nuevo municipio solicita el traslado de los antecedentes del vehículo. En la práctica:</p>
<ol class="steps">
<li>Elige el municipio y revisa si su portal acepta traslados en línea; algunos lo hacen automáticamente con la patente.</li>
<li>Ten a mano el permiso del año anterior, el SOAP 2027, la revisión técnica y el certificado de gases.</li>
<li>Si el portal no reconoce el vehículo, el trámite se hace presencial con esos documentos.</li>
</ol>
<p>Los municipios compiten por captar permisos porque una parte de lo recaudado va a su presupuesto. Por eso algunos ofrecen sorteos o atención extendida en marzo; el valor del permiso, en cambio, es el mismo en todas las comunas porque lo fija la ley.</p>`,
      },
      {
        id: 'permiso-de-circulacion-atrasado',
        title: 'Pagar el permiso de circulación atrasado: reajuste, intereses y multas',
        level: 2,
        html: `<p>Un permiso pagado fuera de plazo se cobra con el reajuste y los intereses del artículo 53 del Código Tributario, al que remite la Ley de Rentas Municipales. Desde 2025 ese interés <strong>ya no es 1,5% mensual</strong>: la reforma de cumplimiento tributario lo cambió a una tasa diaria que el SII fija cada semestre, sumando 3,5 puntos a la tasa de interés corriente que publica la CMF (${ext('SII, Circular 1 de 2025', 'https://www.sii.cl/normativa_legislacion/circulares/2025/circu1.pdf')}).</p>
<div class="table-responsive"><table><thead><tr><th>Concepto</th><th>Cómo opera</th></tr></thead><tbody>
<tr><td>Reajuste</td><td>IPC entre el último día del segundo mes anterior al vencimiento y el último día del segundo mes anterior al pago</td></tr>
<tr><td>Interés penal</td><td>Tasa diaria del semestre; para julio a diciembre de 2026 fue 0,0213888889% diario (7,70% anual ÷ 360)</td></tr>
<tr><td>Multa municipal</td><td>Hasta 35% del permiso si te sorprenden sin haberlo pagado</td></tr>
<tr><td>Infracción de tránsito</td><td>Grave: 1 a 1,5 UTM ($73.239 a $109.858) y posible retiro del vehículo</td></tr>
<tr><td>Renovación</td><td>No se puede renovar mientras haya años impagos</td></tr>
</tbody></table></div>
<div class="numeric-example">
<h3>Ejemplo ilustrativo: permiso de $153.170 pagado dos meses tarde</h3>
<p>Supón que el permiso vencía el 31 de marzo de 2027 y lo pagas el 31 de mayo (61 días después). Con un IPC hipotético de 1% para el período, el monto reajustado sería $154.702. Si la tasa diaria se mantuviera en el nivel del segundo semestre de 2026, el interés acumulado sería 1,30% ($2.011), para un total cercano a <strong>$156.713</strong>. Si además te controlan en la calle sin permiso, la multa municipal de hasta 35% ($53.610) y el parte de 1 a 1,5 UTM pesan mucho más que el interés. La tasa real del primer semestre de 2027 la fija el SII por resolución.</p>
</div>
<aside class="callout callout--legal"><strong>Condonación Ley 21.850:</strong> el artículo décimo transitorio de la Ley 21.850, publicada el 17 de octubre de 2026, permite pedir a la municipalidad la condonación del 100% de intereses y multas de permisos de circulación impagos de 2023, 2024 y 2025. La solicitud se presenta dentro de los 12 meses contados desde el 1 de diciembre de 2026 y, si se aprueba, hay hasta 12 meses para pagar el capital reajustado. El permiso 2026 no entra, y la ley no borra un parte ya cursado por circular sin permiso.</aside>`,
      },
      {
        id: 'permiso-por-comuna',
        title: 'Permiso de circulación en Maipú, Providencia, Puente Alto, Puerto Montt y otras comunas',
        level: 2,
        html: `<p>El valor y los plazos son iguales en todo Chile; cambian los canales de pago, los horarios y los puntos de atención. Estas son las comunas con más búsquedas y su página local:</p>
<div class="table-responsive"><table><thead><tr><th>Comuna</th><th>Qué revisar antes de pagar</th></tr></thead><tbody>
<tr><td><a href="/permiso-circulacion/maipu">Maipú</a></td><td>Portal municipal, traslados desde otras comunas y atención presencial de último día</td></tr>
<tr><td><a href="/permiso-circulacion/providencia">Providencia</a></td><td>Pago en línea con validación de SOAP y revisión técnica</td></tr>
<tr><td><a href="/permiso-circulacion/puente-alto">Puente Alto</a></td><td>Puntos de pago de temporada y pago en cuotas</td></tr>
<tr><td><a href="/permiso-circulacion/puerto-montt">Puerto Montt</a></td><td>Canales en línea y presenciales de la Dirección de Tránsito</td></tr>
<tr><td><a href="/permiso-circulacion/la-serena">La Serena</a></td><td>Calendario de revisión técnica según dígito y pago en línea</td></tr>
<tr><td><a href="/permiso-circulacion/penalolen">Peñalolén</a></td><td>Traslados y pago de deudas de años anteriores</td></tr>
<tr><td><a href="/permiso-circulacion/coyhaique">Coyhaique</a></td><td>Atención presencial y plazos de la Dirección de Tránsito</td></tr>
</tbody></table></div>
<p>Si tu comuna no aparece, el ${'<a href="/permiso-circulacion">buscador de permiso de circulación por comuna</a>'} reúne el resto. En todas ellas rige el mismo cálculo y el mismo vencimiento del 31 de marzo.</p>`,
      },
      {
        id: 'soap-y-revision-tecnica-2027',
        title: 'SOAP 2027, revisión técnica y multas: los tres filtros previos',
        level: 2,
        html: `<p>El <strong>SOAP</strong> es la puerta de entrada al permiso. Desde la Ley Jacinta (Ley 21.797) la cobertura por muerte e incapacidad total y por gastos médicos subió a 600 UF por persona, unos $24.949.260 con la UF del 19 de diciembre de 2026. La póliza es la misma en todas las compañías, pero el precio es libre: en el listado de la ${ext('CMF', 'https://www.cmfchile.cl/portal/principal/613/w3-article-20321.html')} de septiembre de 2026, el SOAP de un auto particular iba de $5.990 a $13.990. Los precios 2027 los publica cada aseguradora al abrir su temporada; puedes comparar en la <a href="/calculadoras/calculadora-soap-2027">calculadora SOAP 2027</a>.</p>
<p>La <strong>revisión técnica</strong> se rige por el calendario del último dígito de la patente. Si te toca en un mes posterior a marzo, igual necesitas tenerla vigente al pagar el permiso; si vence entre febrero y marzo, haz la revisión antes de pagar.</p>
<p>Las <strong>multas impagas</strong> son el tercer filtro. Circular sin SOAP o sin permiso son infracciones graves de 1 a 1,5 UTM, y puedes revisar montos de otras faltas en la <a href="/calculadoras/calculadora-multas-transito">calculadora de multas de tránsito</a>. Para el detalle de fechas por tipo de vehículo, revisa también nuestro artículo sobre el <a href="/blog/permiso-circulacion-2027-calcular-plazo">plazo del permiso de circulación 2027</a>.</p>`,
      },
    ],
  },

  // ============================================
  // GUÍA 3: Licencia de conducir 2027
  // ============================================
  {
    slug: 'licencia-de-conducir-chile-2027-renovacion-prorroga-clases',
    title: 'Licencia de conducir 2027: renovación, prórroga y clases',
    intent:
      '¿Sigue vigente la prórroga de las licencias de conducir en 2027, cómo se renueva la licencia, cuánto cuesta y qué requisitos piden las licencias profesionales A1 a A5?',
    description:
      'Prórroga Ley 21.806: licencias vencidas en 2025 rigieron hasta el 31-12-2026. Cómo renovar, costo en UTM, exámenes y requisitos de clases B, C y A1 a A5.',
    category: 'vehiculos',
    categoryLabel: 'Vehículos',
    keywords: [
      'licencia de conducir puente alto',
      'licencia a5',
      'licencia profesional',
      'prorroga licencias de conducir',
      'renovar licencia',
      'sacar hora licencia de conducir',
      'cuanto cuesta renovar la licencia de conducir',
      'clases de licencia de conducir',
    ],
    publishedAt: PUBLISHED,
    updatedAt: UPDATED,
    readingTime: 12,
    relatedCalculators: [
      'calculadora-multas-transito',
      'calculadora-permiso-circulacion',
      'calculadora-soap-2027',
      'calculadora-costo-mensual-auto',
    ],
    relatedArticles: [
      'permiso-circulacion-2027-calcular-plazo',
      'revision-tecnica-chile-2027-calendario-patente',
    ],
    sources: [
      { label: 'BCN · Ley 21.806 (artículo 120, prórroga de licencias)', url: 'https://www.bcn.cl/leychile/navegar?idLey=21806' },
      { label: 'BCN · Ley 18.290 de Tránsito, artículo 19', url: 'https://www.bcn.cl/leychile/navegar?idNorma=1007469' },
      { label: 'ChileAtiende · Licencia de conducir clase B', url: 'https://www.chileatiende.gob.cl/fichas/24065-licencia-de-conducir-no-profesional-clase-b' },
      { label: 'BCN Ley Fácil · Licencia de conducir', url: 'https://www.bcn.cl/api-leyfacil/servicio/ObtenerGuiaPublicadaHTML?uri=licencia-de-conducir' },
      { label: 'CONASET · Licencia clase A5', url: 'https://mejoresconductores.conaset.cl/LicenciaClaseA5' },
      { label: 'Municipalidad de Puente Alto · Licencias de conducir', url: 'https://www.mpuentealto.cl/licencias-de-conducir-2' },
      { label: 'Municipalidad de Maipú · Renovación de licencia', url: 'https://www.municipalidadmaipu.cl/portal-servicios/renovacion-de-licencia-de-conducir' },
      { label: 'SII · UTM 2027', url: 'https://www.sii.cl/valores_y_fechas/utm/utm2027.htm' },
    ],
    sections: [
      {
        id: 'resumen-licencia-2027',
        title: 'Resumen: qué cambia para tu licencia en 2027',
        level: 2,
        html: `<p>La prórroga de licencias de conducir vigente durante 2026 viene del ${ext('artículo 120 de la Ley 21.806', 'https://www.bcn.cl/leychile/navegar?idLey=21806')}, publicada el 5 de febrero de 2026. Tiene dos reglas distintas:</p>
<ul>
<li>Las licencias que vencieron en cualquier fecha de <strong>2025</strong> quedaron prorrogadas hasta el <strong>31 de diciembre de 2026</strong>. Desde el 1 de enero de 2027 ya no sirven para conducir.</li>
<li>Las licencias que vencen en <strong>2026</strong> tienen <strong>seis meses extra</strong> contados desde su fecha original de vencimiento. Una licencia que vencía el 15 de octubre de 2026 rige hasta el 15 de abril de 2027.</li>
</ul>
<p>Las licencias que vencen en 2027 no tienen prórroga a la fecha de esta guía: se renuevan en la fecha de control impresa en el documento. Fuera de la prórroga, la regla permanente del ${ext('artículo 19 de la Ley de Tránsito', 'https://www.bcn.cl/leychile/navegar?idNorma=1007469')} es que la licencia es de duración indefinida, pero su titular debe acreditar sus requisitos cada <strong>6 años</strong> en las clases B y C y cada <strong>4 años</strong> en las profesionales.</p>
<p>El costo lo fija cada municipalidad en su ordenanza, en UTM. Con la UTM de enero de 2027 ($73.239), una renovación clase B cuesta entre unos $36.620 y $54.197 en las comunas que revisamos, más fotografía y certificados.</p>`,
      },
      {
        id: 'prorroga-licencias-de-conducir',
        title: 'Prórroga de licencias de conducir: tabla de vigencias',
        level: 2,
        html: `<p>La prórroga es automática: no hay que pedir un certificado ni modificar la fecha impresa. Tampoco se suman las dos reglas; los seis meses de las licencias de 2026 se cuentan desde el vencimiento original, no desde el 31 de diciembre.</p>
<div class="table-responsive"><table><thead><tr><th>Vencimiento original</th><th>Vigencia con prórroga</th><th>Estado al 1 de enero de 2027</th></tr></thead><tbody>
<tr><td>Cualquier fecha de 2025</td><td>31 de diciembre de 2026</td><td>Vencida: debes renovar</td></tr>
<tr><td>15 de junio de 2026</td><td>15 de diciembre de 2026</td><td>Vencida</td></tr>
<tr><td>15 de julio de 2026</td><td>15 de enero de 2027</td><td>Vigente hasta esa fecha</td></tr>
<tr><td>15 de septiembre de 2026</td><td>15 de marzo de 2027</td><td>Vigente</td></tr>
<tr><td>15 de diciembre de 2026</td><td>15 de junio de 2027</td><td>Vigente</td></tr>
<tr><td>Cualquier fecha de 2027</td><td>Sin prórroga</td><td>Renovar en la fecha de control</td></tr>
</tbody></table></div>
<p>La ${ext('ficha de ChileAtiende', 'https://www.chileatiende.gob.cl/fichas/24065-licencia-de-conducir-no-profesional-clase-b')} resume lo mismo. Como muchas direcciones de tránsito tienen agendas llenas en enero y febrero, conviene pedir hora apenas sepas tu fecha. La prórroga permite conducir, pero no reemplaza los exámenes de control que se hacen al renovar.</p>`,
      },
      {
        id: 'clases-de-licencia',
        title: 'Clases de licencia de conducir en Chile',
        level: 2,
        html: `<p>La Ley de Tránsito distingue licencias profesionales (A), no profesionales (B y C) y especiales (D, E y F). Las profesionales habilitan además para conducir vehículos clase B.</p>
<div class="table-responsive"><table><thead><tr><th>Clase</th><th>Qué permite conducir</th><th>Control</th></tr></thead><tbody>
<tr><td>A1</td><td>Taxis</td><td>Cada 4 años</td></tr>
<tr><td>A2</td><td>Taxis, ambulancias y transporte de personas de 10 a 17 pasajeros (hasta 32 asientos tras dos años con la licencia, si el vehículo no supera 9 metros)</td><td>Cada 4 años</td></tr>
<tr><td>A3</td><td>Taxis, transporte escolar, ambulancias y transporte de personas sin límite de asientos</td><td>Cada 4 años</td></tr>
<tr><td>A4</td><td>Vehículos simples de carga de más de 3.500 kg de peso bruto</td><td>Cada 4 años</td></tr>
<tr><td>A5</td><td>Vehículos de carga simples o articulados de más de 3.500 kg</td><td>Cada 4 años</td></tr>
<tr><td>B</td><td>Autos, camionetas y furgones de hasta 9 asientos o carga de hasta 3.500 kg</td><td>Cada 6 años</td></tr>
<tr><td>C</td><td>Motos y vehículos de 2 o 3 ruedas con motor</td><td>Cada 6 años</td></tr>
<tr><td>D, E y F</td><td>Maquinaria automotriz, tracción animal y vehículos de FF.AA., policías y Bomberos</td><td>Según clase</td></tr>
</tbody></table></div>
<p>La clase B se puede obtener desde los 18 años, o excepcionalmente a los 17 con curso en escuela de conductores, autorización de los padres y acompañante con licencia B de más de 5 años. La clase C exige 18 años y enseñanza básica.</p>`,
      },
      {
        id: 'licencia-profesional-a1-a5',
        title: 'Licencia profesional y licencia A5: requisitos para obtenerla',
        level: 2,
        html: `<p>Según la ${ext('guía Ley Fácil de la BCN', 'https://www.bcn.cl/api-leyfacil/servicio/ObtenerGuiaPublicadaHTML?uri=licencia-de-conducir')}, todas las licencias profesionales exigen:</p>
<ul>
<li>Tener al menos <strong>20 años</strong>.</li>
<li>Haber tenido licencia <strong>clase B por al menos dos años</strong>.</li>
<li>Aprobar el curso de conductor profesional en una escuela reconocida por el Estado.</li>
</ul>
<p>Las clases A3 y A5 tienen exigencias adicionales porque habilitan para buses sin límite de pasajeros y camiones articulados:</p>
<div class="table-responsive"><table><thead><tr><th>Clase</th><th>Requisito previo</th><th>Alternativa</th></tr></thead><tbody>
<tr><td>A3</td><td>Licencia A1, A2, A4 o A5 por al menos dos años</td><td>Curso especial teórico y práctico con simuladores</td></tr>
<tr><td>A5</td><td>Licencia A2, A3 o A4 por al menos dos años</td><td>Curso especial teórico y práctico con simuladores</td></tr>
</tbody></table></div>
<p>Para A3 y A5 también hay que aprobar en la municipalidad el examen teórico de la clase. La ${ext('página de CONASET sobre la licencia A5', 'https://mejoresconductores.conaset.cl/LicenciaClaseA5')} agrega un caso particular: quien tenga una licencia A1 o A2 antigua, otorgada antes del 8 de marzo de 1997 y vigente, debe aprobar un curso en un organismo técnico de capacitación.</p>
<div class="numeric-example">
<h3>Ejemplo: camino a la A5</h3>
<p>Diego obtuvo su clase B a los 18 años y hoy tiene 23. Si quiere manejar camiones articulados, la ruta corta es sacar primero una A4 (con 20 años y dos de clase B ya cumple) y, tras dos años con la A4, optar a la A5. La alternativa es el curso especial con simuladores, que permite postular a la A5 sin la licencia previa, pero suele ser más largo y caro.</p>
</div>`,
      },
      {
        id: 'renovar-licencia-pasos',
        title: 'Renovar licencia: pasos, documentos y exámenes',
        level: 2,
        html: `<p>La renovación se hace en la Dirección de Tránsito de la municipalidad de tu domicilio, durante todo el año. El trámite tiene cinco pasos:</p>
<ol class="steps">
<li><strong>Sacar hora.</strong> Cada municipio define su canal: en línea con ClaveÚnica, por teléfono o en forma presencial.</li>
<li><strong>Reunir documentos.</strong> Cédula de identidad vigente, licencia anterior y comprobante de domicilio si lo piden. El municipio consulta tu hoja de vida del conductor y tus antecedentes.</li>
<li><strong>Exámenes de control.</strong> La ley exige acreditar idoneidad moral, física y psíquica: examen médico (visión y audición) y psicotécnico. Algunas municipalidades aplican también una evaluación de conocimientos; confírmalo al agendar.</li>
<li><strong>Pago del derecho municipal</strong>, más fotografía y certificados si se cobran aparte.</li>
<li><strong>Retiro</strong> de la licencia física o activación de la digital.</li>
</ol>
<p>Si repruebas un examen, tienes dos oportunidades: puedes repetirlo en un plazo no superior a 25 días hábiles. Si te deniegan la licencia en el primer proceso, puedes iniciar otro después de 30 días hábiles; si se deniega de nuevo, debes esperar 6 meses. Los rechazos médicos se apelan ante el Servicio Médico Legal y los de idoneidad moral ante el Juzgado de Policía Local.</p>`,
      },
      {
        id: 'cuanto-cuesta-renovar-licencia',
        title: 'Cuánto cuesta renovar la licencia de conducir en 2027',
        level: 2,
        html: `<p>No existe un precio nacional: cada municipalidad fija el derecho en su ordenanza local, expresado en UTM. Por eso el mismo trámite cuesta distinto según la comuna. Estos son valores informados por fuentes municipales o de referencia, convertidos con la UTM de enero de 2027:</p>
<div class="table-responsive"><table><thead><tr><th>Referencia</th><th>UTM</th><th>Monto con UTM enero 2027 ($73.239)</th></tr></thead><tbody>
<tr><td>Maipú, clase B (valor revisado en noviembre de 2026)</td><td>0,50</td><td>$36.620 (fotografía aparte: 0,04 UTM)</td></tr>
<tr><td>Guía Ley Fácil BCN, clase B</td><td>0,51</td><td>$37.352</td></tr>
<tr><td>Puente Alto, clase B (valor informado en enero de 2026)</td><td>0,74</td><td>$54.197 más antecedentes</td></tr>
<tr><td>Guía Ley Fácil BCN, clase A</td><td>0,36</td><td>$26.366</td></tr>
</tbody></table></div>
<p>A eso se suman, según el municipio, la fotografía, el certificado de antecedentes y, en licencias profesionales, el curso en escuela de conductores, que es por lejos el mayor costo. Antes de ir, revisa la ordenanza vigente de tu comuna: los municipios pueden actualizarla cada año.</p>`,
      },
      {
        id: 'licencia-puente-alto-maipu',
        title: 'Licencia de conducir en Puente Alto y Maipú: cómo sacar hora',
        level: 2,
        html: `<p>Puente Alto es la comuna con más búsquedas de licencia de conducir del país. Su ${ext('Dirección de Tránsito', 'https://www.mpuentealto.cl/licencias-de-conducir-2')} (Av. Concha y Toro 1820) habilitó la solicitud de horas por internet solo para <strong>renovar licencias clase B otorgadas por la propia Municipalidad de Puente Alto</strong>, con reserva para el mes en curso. Ese canal no sirve para duplicados, para licencias de otras comunas ni para quienes tienen partes o permisos provisorios de juzgado; esos casos se atienden de forma presencial.</p>
<p>En Maipú, la ${ext('municipalidad', 'https://www.municipalidadmaipu.cl/portal-servicios/renovacion-de-licencia-de-conducir')} entrega las horas de renovación solo en forma presencial, en el Edificio Consistorial de Av. Los Pajaritos 2077: se pide número en el primer piso y la hora se asigna en el tercero. Si tu licencia es de otra comuna, primero el municipio de origen debe cargar tu expediente en la plataforma digital, por lo que conviene escribir antes para solicitar la carpeta.</p>
<p>En ambos casos, la regla general es la misma: una hora por persona, cédula vigente y licencia anterior. Si vives en otra comuna, busca la sección de licencias de tu municipalidad o la ${'<a href="/licencia-de-conducir-2027">página de licencia de conducir 2027</a>'}.</p>`,
      },
      {
        id: 'conducir-con-licencia-vencida',
        title: 'Conducir con la licencia vencida: riesgos y cómo evitarlos',
        level: 2,
        html: `<p>Desde el 1 de enero de 2027, quien tenía una licencia vencida en 2025 y no la renovó conduce sin licencia vigente. Eso es una infracción a la Ley de Tránsito y, en caso de accidente, puede complicar la cobertura de seguros voluntarios, que suelen exigir licencia al día. El SOAP sigue cubriendo a las víctimas, porque protege a las personas y no al conductor.</p>
<p>Tres medidas simples evitan el problema:</p>
<ul>
<li>Anota la fecha de control impresa y suma la prórroga solo si tu licencia vence en 2026.</li>
<li>Pide hora con al menos un mes de anticipación; en enero y febrero las agendas se llenan.</li>
<li>Si tienes multas impagas, págalas antes: además de afectar la renovación de tu permiso de circulación, quedan en tu hoja de vida.</li>
</ul>
<p>Puedes revisar los montos de las infracciones en la <a href="/calculadoras/calculadora-multas-transito">calculadora de multas de tránsito</a> y, si también te toca renovar el permiso del auto, en la guía del <a href="/guias/permiso-de-circulacion-2027-pago-atrasado-multas-comunas">permiso de circulación 2027</a>.</p>
<p>Un último consejo práctico: guarda una foto del anverso y reverso de tu licencia y del comprobante de la hora agendada. Si un inspector o Carabineros te controla mientras esperas la renovación, ese comprobante no reemplaza la licencia vigente, pero sí te sirve para mostrar que el trámite está en curso y para planificar no conducir en los días previos a la cita. Si tu licencia se extravió, pide primero el duplicado en la misma municipalidad que la emitió, porque es un trámite distinto y suele ser más rápido que una renovación completa.</p>`,
      },
    ],
  },

  // ============================================
  // GUÍA 4: Licencia médica, Fonasa, Isapre y COMPIN 2027
  // ============================================
  {
    slug: 'licencia-medica-fonasa-isapre-pago-compin-2027',
    title: 'Licencia médica 2027: pago, COMPIN, Fonasa e Isapre',
    intent:
      '¿Cómo se tramita y revisa una licencia médica, cuánto pagan por ella, qué cubre Fonasa con Copago Cero, Bono PAD y telemedicina, y cómo uso o recupero mis excedentes de Isapre en 2027?',
    description:
      'Tramita y revisa tu licencia en COMPIN, calcula el subsidio con ejemplos, compara tramos Fonasa, Bono PAD y telemedicina, y usa tus excedentes de Isapre.',
    category: 'laboral',
    categoryLabel: 'Laboral y sueldo',
    keywords: [
      'pago licencia medica',
      'pad fonasa',
      'fonasa bono pad',
      'licencia medica tramitar',
      'revisar licencia medica',
      'arancel fonasa',
      'telemedicina fonasa',
      'excedentes isapre',
    ],
    publishedAt: PUBLISHED,
    updatedAt: '2026-12-30',
    readingTime: 13,
    relatedCalculators: [
      'calculadora-licencia-medica',
      'calculadora-sueldo-liquido',
      'calculadora-tope-imponible-90-uf',
    ],
    relatedArticles: [
      'subsidio-familiar-fecha-de-pago-automatico-bono-gas-2027',
      'pgu-febrero-2027-reajuste-ipc-requisitos-fecha-pago',
    ],
    sources: [
      { label: 'Dirección del Trabajo · Requisitos del subsidio por incapacidad laboral', url: 'https://www.dt.gob.cl/portal/1628/w3-article-95288.html' },
      { label: 'SUSESO · Licencias de menos de 11 días', url: 'https://www.suseso.gob.cl/606/w3-article-19931.html' },
      { label: 'SUSESO · Plazo para reclamar una licencia rechazada', url: 'https://www.suseso.gob.cl/605/w3-article-786199.html' },
      { label: 'COMPIN · Trámites en línea', url: 'https://compin.cl/tramites-en-linea' },
      { label: 'Mi Licencia Médica · Consulta del cotizante Fonasa', url: 'https://milicenciamedica.cl/cotizante' },
      { label: 'Fonasa · Tramos 2026', url: 'https://www.fonasa.gob.cl/tramos' },
      { label: 'Fonasa · Bonos PAD', url: 'https://www.fonasa.gob.cl/bonos-pad' },
      { label: 'Fonasa · Telemedicina en Modalidad Libre Elección', url: 'https://www.fonasa.gob.cl/noticias/telemedicina-teleconsulta-telerehabilitacion-con-fonasa' },
      { label: 'ChileAtiende · Excedentes y excesos de cotización', url: 'https://www.chileatiende.gob.cl/fichas/22338' },
    ],
    sections: [
      {
        id: 'resumen-licencia-fonasa-isapre',
        title: 'Resumen: licencia médica y salud previsional en 2027',
        level: 2,
        html: `<p>Esta guía cubre dos momentos en que la salud toca el bolsillo: cuando estás con licencia médica y necesitas que te paguen, y cuando necesitas atenderte y quieres pagar lo menos posible. La guía general de la <a href="/guias/licencia-medica-chile">licencia médica en Chile</a> explica quién paga cada licencia; aquí nos concentramos en tramitar, revisar, calcular y en las herramientas de Fonasa e Isapre.</p>
<div class="table-responsive"><table><thead><tr><th>Pregunta</th><th>Respuesta corta</th></tr></thead><tbody>
<tr><td>¿Desde qué día se paga una licencia?</td><td>Desde el día 1 si dura 11 días o más; desde el día 4 si dura 10 días o menos</td></tr>
<tr><td>¿Sobre qué se calcula?</td><td>Promedio de la remuneración neta de los tres meses anteriores al inicio, con tope imponible (90 UF en 2026)</td></tr>
<tr><td>¿Dónde reviso el estado?</td><td>Con ClaveÚnica en compin.cl o con RUT y folio en milicenciamedica.cl (Fonasa)</td></tr>
<tr><td>¿Qué es Copago Cero?</td><td>Atención gratuita en la red pública para todos los tramos de Fonasa desde septiembre de 2022</td></tr>
<tr><td>¿Qué es el Bono PAD?</td><td>Un paquete de cirugía o procedimiento a precio fijo en clínicas en convenio, para tramos B, C y D</td></tr>
<tr><td>¿Qué son los excedentes de Isapre?</td><td>Dinero cotizado por sobre el precio del plan, que puedes usar en bonos y medicamentos</td></tr>
</tbody></table></div>`,
      },
      {
        id: 'licencia-medica-tramitar',
        title: 'Cómo tramitar una licencia médica paso a paso',
        level: 2,
        html: `<p>Casi todas las licencias se emiten hoy en forma electrónica, lo que reduce los pasos para el trabajador. El circuito tiene cuatro actores: el médico que la emite, el trabajador, el empleador y la entidad que la resuelve (COMPIN si tienes Fonasa, la Isapre si estás en una).</p>
<ol class="steps">
<li><strong>Emisión.</strong> El profesional emite la licencia y te llega un aviso con el número de folio. Guárdalo: es tu llave para todas las consultas.</li>
<li><strong>Tramitación del empleador.</strong> El empleador completa sus datos (remuneraciones y cotizaciones) dentro del plazo legal y la envía a la COMPIN o a la Isapre. Si eres independiente, ese paso lo haces tú.</li>
<li><strong>Pronunciamiento.</strong> En licencias de afiliados a Fonasa, la COMPIN tiene siete días hábiles para pronunciarse desde que recibe el formulario. Puede ampliarlo otros siete días si el caso requiere estudio especial y hasta 60 días si pide informes complementarios.</li>
<li><strong>Pago.</strong> Una vez autorizada, la entidad pagadora (COMPIN, Caja de Compensación o Isapre) calcula y paga el subsidio. En Fonasa puedes autorizar el pago en tu CuentaRUT de BancoEstado desde ${ext('milicenciamedica.cl', 'https://milicenciamedica.cl/cotizante')}, salvo que tu empleador esté afiliado a una Caja o seas funcionario público.</li>
</ol>
<p>Si la COMPIN te pide documentos (por ejemplo, exámenes o un informe médico), súbelos en el mismo portal. Una licencia que queda pendiente por falta de antecedentes no avanza hasta que llegan.</p>`,
      },
      {
        id: 'revisar-licencia-medica',
        title: 'Revisar licencia médica: estado, folio y resolución',
        level: 2,
        html: `<p>Hay dos formas oficiales de revisar una licencia médica en línea:</p>
<div class="table-responsive"><table><thead><tr><th>Canal</th><th>Para quién</th><th>Qué necesitas</th><th>Qué puedes hacer</th></tr></thead><tbody>
<tr><td>${ext('compin.cl, trámites en línea', 'https://compin.cl/tramites-en-linea')}</td><td>Afiliados a Fonasa e Isapre</td><td>ClaveÚnica</td><td>Ver folio, estado y resolución, subir documentos, apelar</td></tr>
<tr><td>milicenciamedica.cl, opción cotizante</td><td>Afiliados a Fonasa</td><td>RUT y número de folio</td><td>Ver estado, subir documentación pendiente, presentar recurso de reposición</td></tr>
<tr><td>Sitio de tu Isapre</td><td>Afiliados a Isapre</td><td>Clave de la Isapre</td><td>Ver estado y pago del subsidio</td></tr>
</tbody></table></div>
<p>Los estados más comunes son "en tramitación", "pendiente" (falta un antecedente), "autorizada", "reducida" (te aprueban menos días) y "rechazada". Si la ves pendiente por datos del empleador, avísale: el empleador también puede subir los antecedentes con tu RUT y el folio.</p>
<h3>Si te rechazan o reducen la licencia</h3>
<ul>
<li><strong>Fonasa:</strong> presenta un recurso de reposición ante la COMPIN, en línea o en su oficina, dentro de 5 días hábiles desde la notificación.</li>
<li><strong>Isapre:</strong> reclama ante la COMPIN de tu domicilio dentro de 15 días hábiles desde que recibes la carta de la Isapre. También puedes pedirle reconsideración a la Isapre, pero no dejes pasar el plazo de la COMPIN mientras esperas.</li>
<li><strong>SUSESO:</strong> agotada la COMPIN, tienes ${ext('6 meses', 'https://www.suseso.gob.cl/605/w3-article-786199.html')} para reclamar ante la Superintendencia de Seguridad Social, contados en días corridos desde el término de la licencia.</li>
</ul>
<p>Los pasos y papeles están en <a href="/guias/licencia-medica-rechazada-compin-suseso-apelar">cómo apelar una licencia médica rechazada</a>.</p>`,
      },
      {
        id: 'pago-licencia-medica-calculo',
        title: 'Pago de licencia médica: cálculo con ejemplos en pesos',
        level: 2,
        html: `<p>El subsidio por incapacidad laboral (SIL) reemplaza tu remuneración mientras estás con licencia. Para tener derecho, la ${ext('Dirección del Trabajo', 'https://www.dt.gob.cl/portal/1628/w3-article-95288.html')} exige seis meses de afiliación a un régimen de seguridad social y tres meses de cotizaciones dentro de los seis meses anteriores a la licencia (un mes si te contratan por día o por turnos).</p>
<p>El monto diario es el <strong>promedio de la remuneración neta de los tres meses anteriores</strong> al inicio de la licencia, dividido por 30. "Neta" significa imponible menos tus cotizaciones y el impuesto, no el líquido de la liquidación: los descuentos voluntarios, como créditos o pensión de alimentos, no se restan. La base tiene el tope imponible de salud, que en 2026 es de 90 UF.</p>
<p>La regla de los días es la que más confunde: si la licencia dura <strong>10 días o menos</strong>, se paga desde el cuarto día; si dura <strong>11 días o más</strong>, se paga desde el primero. Si a una licencia corta le sigue otra con el mismo diagnóstico y entre ambas superan los 10 días, el primer subsidio se reliquida desde el día 1 (${ext('SUSESO', 'https://www.suseso.gob.cl/606/w3-article-19931.html')}).</p>
<div class="table-responsive"><table><thead><tr><th>Remuneración neta promedio</th><th>Monto diario</th><th>7 días (paga 4)</th><th>10 días (paga 7)</th><th>11 días (paga 11)</th><th>14 días (paga 14)</th></tr></thead><tbody>
<tr><td>$650.000</td><td>$21.667</td><td>$86.667</td><td>$151.667</td><td>$238.333</td><td>$303.333</td></tr>
<tr><td>$950.000</td><td>$31.667</td><td>$126.667</td><td>$221.667</td><td>$348.333</td><td>$443.333</td></tr>
<tr><td>$1.450.000</td><td>$48.333</td><td>$193.333</td><td>$338.333</td><td>$531.667</td><td>$676.667</td></tr>
</tbody></table></div>
<div class="numeric-example">
<h3>Ejemplo: la diferencia entre 10 y 11 días</h3>
<p>Con una remuneración neta promedio de $950.000, una licencia de 10 días paga $221.667 y una de 11 días paga $348.333. Un día más de reposo cambia el subsidio en $126.667, porque desaparecen los tres días de carencia. Por eso conviene revisar que las licencias continuadas por el mismo diagnóstico queden registradas como tales.</p>
</div>
<p>Puedes calcular tu caso en la <a href="/calculadoras/calculadora-licencia-medica">calculadora de licencia médica</a>. Durante la licencia, la entidad pagadora también entera tus cotizaciones de pensión y salud por todos los días, incluidos los de carencia.</p>`,
      },
      {
        id: 'fonasa-tramos-copago-cero',
        title: 'Tramos de Fonasa y Copago Cero en 2027',
        level: 2,
        html: `<p>Fonasa asigna un tramo según el ingreso imponible mensual. Los ${ext('umbrales vigentes desde el 1 de mayo de 2026', 'https://www.fonasa.gob.cl/tramos')} (Ley 21.830) son estos:</p>
<div class="table-responsive"><table><thead><tr><th>Tramo</th><th>Quiénes</th><th>Red pública (MAI)</th><th>Libre elección (MLE)</th></tr></thead><tbody>
<tr><td>A</td><td>Personas carentes de recursos y causantes de Subsidio Familiar</td><td>Copago Cero</td><td>No puede comprar bonos</td></tr>
<tr><td>B</td><td>Ingreso imponible de hasta $553.553</td><td>Copago Cero</td><td>Puede comprar bonos</td></tr>
<tr><td>C</td><td>Desde $553.554 hasta $808.187 (con 3 o más cargas pasa a B)</td><td>Copago Cero</td><td>Puede comprar bonos</td></tr>
<tr><td>D</td><td>Desde $808.188 (con 3 o más cargas pasa a C)</td><td>Copago Cero</td><td>Puede comprar bonos</td></tr>
</tbody></table></div>
<p>Desde septiembre de 2022 rige el <strong>Copago Cero</strong> en la Modalidad de Atención Institucional: consultorios, postas, centros de salud y hospitales públicos atienden sin copago a todos los tramos. En la <strong>Modalidad Libre Elección</strong> el precio del bono no depende de tu tramo sino del nivel del prestador (1, 2 o 3) que elijas: el nivel 1 tiene la mayor cobertura y el 3 el mayor copago.</p>`,
      },
      {
        id: 'bono-pad-arancel-fonasa',
        title: 'Bono PAD Fonasa y arancel: precio fijo para cirugías',
        level: 2,
        html: `<p>El ${ext('Bono PAD', 'https://www.fonasa.gob.cl/bonos-pad')} (Pago Asociado a Diagnóstico) es un paquete que incluye la cirugía o el procedimiento, los días cama, los medicamentos, los exámenes y los insumos, por un precio fijo y conocido antes de operarte. Se usa en clínicas privadas en convenio con Fonasa (Modalidad Libre Elección) y está disponible para los tramos B, C y D.</p>
<p>Con el arancel MLE 2026, vigente desde el 16 de marzo de 2026, algunos paquetes frecuentes quedan así:</p>
<div class="table-responsive"><table><thead><tr><th>Paquete PAD</th><th>Valor total del arancel</th><th>Lo que pagas (copago)</th></tr></thead><tbody>
<tr><td>Parto</td><td>$1.432.730</td><td>$358.180</td></tr>
<tr><td>Colelitiasis (vesícula)</td><td>$1.876.680</td><td>$938.340</td></tr>
<tr><td>Cataratas</td><td>$1.121.030</td><td>$560.510</td></tr>
<tr><td>Hernia abdominal simple</td><td>$905.880</td><td>$452.940</td></tr>
<tr><td>Síndrome del túnel carpiano</td><td>$1.054.110</td><td>$527.050</td></tr>
</tbody></table></div>
<p>Si no puedes pagar el copago de una vez, Fonasa ofrece un préstamo de salud. El catálogo completo, con todos los paquetes y su préstamo, está en nuestra página de <a href="/bono-pad">Bono PAD Fonasa</a>, y la comparación de aranceles entre Fonasa e Isapres en <a href="/salud/arancel-fonasa-isapres-2027">arancel Fonasa e Isapres 2027</a>. Fonasa actualiza el arancel MLE cada año; mientras no se publique el de 2027, rigen los valores de 2026.</p>`,
      },
      {
        id: 'telemedicina-fonasa',
        title: 'Telemedicina Fonasa: cómo atenderte a distancia con bono',
        level: 2,
        html: `<p>El arancel de libre elección de Fonasa incluye ${ext('teleconsulta y telerehabilitación', 'https://www.fonasa.gob.cl/noticias/telemedicina-teleconsulta-telerehabilitacion-con-fonasa')}. Funciona igual que una consulta presencial: compras un bono, Fonasa paga una parte y tú pagas el copago. La diferencia está en el requisito del prestador, que debe operar con una plataforma certificada por Fonasa.</p>
<ul>
<li><strong>Tramos B, C y D:</strong> pueden comprar bono para teleconsulta con profesionales o centros en convenio.</li>
<li><strong>Tramo A:</strong> no compra bonos; accede a atención a distancia a través de su consultorio u hospital, cuando el establecimiento ofrece esa modalidad.</li>
</ul>
<p>Antes de pagar, verifica que el prestador aparezca en convenio con Fonasa para teleconsulta y que el bono se emita a tu nombre. Si una plataforma te cobra una "consulta Fonasa" sin emitir bono, no estás usando tu cobertura.</p>`,
      },
      {
        id: 'excedentes-isapre',
        title: 'Excedentes de Isapre: qué son, cómo usarlos y cómo recuperarlos',
        level: 2,
        html: `<p>Si estás en una Isapre y tu 7% de cotización legal supera el precio de tu plan, la diferencia se acumula como <strong>excedente</strong> en una cuenta a tu nombre. Según ${ext('ChileAtiende', 'https://www.chileatiende.gob.cl/fichas/22338')}, esos fondos sirven para:</p>
<ul>
<li>Pagar copagos de bonos y compra de medicamentos.</li>
<li>Cubrir tus cotizaciones de salud si quedas cesante.</li>
<li>Pagar cotizaciones adicionales voluntarias.</li>
</ul>
<p>Las Isapres deben informar y <strong>devolver anualmente</strong> a sus afiliados el saldo acumulado de excedentes. Revisa el saldo en el sitio de tu Isapre o en su sucursal, y actualiza tu cuenta bancaria para recibir la devolución.</p>
<div class="numeric-example">
<h3>Ejemplo: cuánto excedente genera un plan</h3>
<p>Con una remuneración imponible de $1.500.000, el 7% legal son $105.000 al mes. Si tu plan cuesta el equivalente a $92.000, generas $13.000 de excedente mensual, es decir, $156.000 al año que puedes usar en salud o recibir en la devolución anual.</p>
</div>
<p>En Fonasa no existen excedentes, porque no hay precio de plan; solo existen las <strong>cotizaciones pagadas en exceso</strong>, por ejemplo cuando cotizas por sobre el tope en dos empleos. Esas se pueden pedir de vuelta dos veces al año a través de la devolución masiva en línea de Fonasa.</p>`,
      },
      {
        id: 'checklist-salud-2027',
        title: 'Checklist de salud previsional para 2027',
        level: 2,
        html: `<ol class="steps">
<li>Guarda el folio de cada licencia y revisa su estado en compin.cl a la semana de emitida.</li>
<li>Si tienes Fonasa y tu empleador no está en una Caja, autoriza el pago del subsidio en tu CuentaRUT.</li>
<li>Revisa tu tramo de Fonasa después del reajuste del ingreso mínimo: un cambio de tramo cambia tu acceso a bonos.</li>
<li>Antes de una cirugía programada, compara el Bono PAD con la cobertura por libre elección.</li>
<li>Si estás en Isapre, revisa el saldo de excedentes cada trimestre y úsalo en medicamentos.</li>
<li>Si te rechazan una licencia, anota las fechas: 15 días hábiles para apelar a la COMPIN desde la Isapre y 6 meses para ir a la SUSESO.</li>
</ol>
<p>Para el cálculo del subsidio con tu sueldo, usa la <a href="/calculadoras/calculadora-licencia-medica">calculadora de licencia médica</a>; si quieres saber cuál es tu remuneración neta, parte por la <a href="/calculadoras/calculadora-sueldo-liquido">calculadora de sueldo líquido</a>.</p>`,
      },
    ],
  },
];
