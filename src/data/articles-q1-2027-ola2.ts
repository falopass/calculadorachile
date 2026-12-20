// ============================================
// Q1 2027 — Ola 2: 6 artículos
// 1. equipaje-de-mano-latam-2027-medidas-peso-bolso (vehiculos)
// 2. equipaje-de-mano-jetsmart-sky-2027-medidas-precios (vehiculos)
// 3. cuanto-valen-puntos-cmr-falabella-millas-latam-2027 (educacion-financiera)
// 4. estacionamiento-aeropuerto-santiago-2027-tarifas-alternativas (vehiculos)
// 5. dias-de-vacaciones-legales-progresivas-chile-2027 (laboral)
// 6. impuesto-verde-autos-nuevos-chile-2027-como-calcular (vehiculos)
// Fecha editorial: 2026-12-19. Medidas de equipaje revisadas en los sitios de
// LATAM, JetSMART y SKY (SKY redujo el bolso a 45x35x20 cm el 23-11-2026).
// CMR Puntos pasó a llamarse Fpuntos en septiembre de 2026. Tarifas del
// estacionamiento de Nuevo Pudahuel: base corporativa vigente desde el
// 1-2-2025 y grilla del simulador publicada hasta el 31-12-2026. Impuesto
// verde con UTM de diciembre de 2026 ($72.802).
// ============================================

import type { Article } from './articles';

const FECHA = '2026-12-19';

const ext = (url: string, texto: string) =>
  `<a href="${url}" target="_blank" rel="noopener noreferrer">${texto}</a>`;

export const ARTICULOS_Q1_2027_OLA2: Article[] = [
  // ============================================
  // ARTÍCULO 1: Equipaje de mano LATAM 2027
  // ============================================
  {
    slug: 'equipaje-de-mano-latam-2027-medidas-peso-bolso',
    title: 'Equipaje de mano LATAM 2027: medidas de la maleta de cabina, peso y bolso de mano',
    seoTitle: 'Equipaje de mano LATAM 2027: medidas y peso',
    description:
      'Medidas de la maleta de cabina LATAM (55x35x25 cm, 12 kg), bolso de mano de 45x35x20 cm y qué incluye cada tarifa Basic, Light y Full en vuelos de Chile.',
    date: FECHA,
    updatedAt: FECHA,
    category: 'vehiculos',
    readingTime: 9,
    keywords: [
      'medidas maleta de cabina latam',
      'bolso de mano latam',
      'medidas maletas latam',
      'equipaje de mano latam',
      'peso maleta cabina latam',
      'tarifa light latam',
    ],
    relatedCalculators: ['calculadora-costo-viaje', 'calculadora-estacionamiento-aeropuerto-santiago'],
    relatedGuia: 'viajar-a-brasil-desde-chile-2027-requisitos-presupuesto',
    disclaimerOrganismo: 'LATAM Airlines',
    sources: [
      { label: 'LATAM · Dimensiones y peso del equipaje incluido', url: 'https://www.latamairlines.com/cl/es/centro-ayuda/preguntas/equipaje/incluido/dimensiones-peso' },
      { label: 'LATAM · Prepara tu viaje: equipaje', url: 'https://www.latamairlines.com/cl/es/experiencia/prepara-tu-viaje/equipaje' },
      { label: 'LATAM · Tarifas de pasajes domésticos', url: 'https://latamairlines.com/cl/es/centro-ayuda/preguntas/compras/asistencia/tarifas-pasaje-domestico' },
      { label: 'SERNAC · Derechos del pasajero aéreo', url: 'https://www.sernac.cl/portal/618/w3-article-11834.html' },
    ],
    faq: [
      {
        question: '¿Cuáles son las medidas de la maleta de cabina en LATAM?',
        answer:
          'La maleta de cabina de LATAM puede medir hasta 55 x 35 x 25 cm, con ruedas y manillas incluidas, y pesar hasta 12 kg en clase Economy. En Premium Economy el peso sube a 16 kg. No viene en todas las tarifas: en vuelos dentro de Chile la tarifa Basic no la incluye.',
      },
      {
        question: '¿Qué medidas tiene el bolso de mano en LATAM?',
        answer:
          'El bolso o artículo personal puede medir hasta 45 x 35 x 20 cm y debe caber bajo el asiento delantero. Viene incluido en todas las tarifas, también en la Basic, y sirve para una mochila pequeña, una cartera o un bolso de notebook.',
      },
      {
        question: '¿La tarifa Basic de LATAM incluye maleta de cabina?',
        answer:
          'No. En vuelos nacionales la tarifa Basic solo incluye el bolso de mano de 45 x 35 x 20 cm. La maleta de cabina se suma comprando la tarifa Light o agregándola como opcional. La tarifa Full agrega además una maleta de bodega de 23 kg y la elección de asiento.',
      },
      {
        question: '¿Cuánto pesa y mide la maleta de bodega en LATAM?',
        answer:
          'La maleta de bodega estándar puede pesar hasta 23 kg y medir hasta 158 cm lineales, que es la suma de largo, ancho y alto. Si pesa más o es más grande, LATAM cobra un cargo por sobrepeso o sobredimensión según la ruta.',
      },
      {
        question: '¿Qué pasa si mi maleta de cabina pesa más de 12 kg?',
        answer:
          'En el aeropuerto la aerolínea puede pedirte que la despaches en bodega y cobrar el cargo que corresponda a tu tarifa. Pesa la maleta en casa antes de salir y lleva lo más pesado, como el notebook o los cargadores, en el bolso personal.',
      },
    ],
    content: `
<p>La pregunta que más se repite antes de viajar con LATAM es simple: ¿qué cabe sin pagar extra? La respuesta depende de la tarifa que compraste, porque desde hace años la aerolínea separa el <strong>bolso de mano</strong>, que viene en todas las tarifas, de la <strong>maleta de cabina</strong>, que solo viene en algunas. Esta guía resume las medidas y pesos vigentes en diciembre de 2026, qué incluye cada tarifa en vuelos dentro de Chile y cómo evitar el cobro en la puerta de embarque, que es donde sale más caro.</p>

<div class="callout callout--info"><span class="callout__icon" aria-hidden="true">i</span><div class="callout__body"><p><strong>Respuesta corta:</strong> el bolso de mano LATAM mide hasta <strong>45 x 35 x 20 cm</strong> y va bajo el asiento. La maleta de cabina mide hasta <strong>55 x 35 x 25 cm</strong> y pesa hasta <strong>12 kg</strong> en Economy (16 kg en Premium Economy). La tarifa Basic nacional solo trae el bolso.</p></div></div>

<h2>Medidas y peso del equipaje de mano LATAM</h2>
<p>LATAM publica las dimensiones del equipaje incluido en su ${ext('centro de ayuda', 'https://www.latamairlines.com/cl/es/centro-ayuda/preguntas/equipaje/incluido/dimensiones-peso')}. Las medidas se toman con ruedas, manillas y bolsillos exteriores incluidos, y eso es lo que suele fallar: una maleta que el fabricante vende como de 55 cm puede medir 58 cm con las ruedas.</p>
<div class="table-responsive"><table>
<thead><tr><th>Pieza</th><th>Medidas máximas</th><th>Peso máximo</th><th>Dónde va</th></tr></thead>
<tbody>
<tr><td>Bolso o artículo personal</td><td>45 x 35 x 20 cm</td><td>Incluido en todas las tarifas</td><td>Bajo el asiento delantero</td></tr>
<tr><td>Maleta de cabina (Economy)</td><td>55 x 35 x 25 cm</td><td>12 kg</td><td>Compartimento superior</td></tr>
<tr><td>Maleta de cabina (Premium Economy)</td><td>55 x 35 x 25 cm</td><td>16 kg</td><td>Compartimento superior</td></tr>
<tr><td>Maleta de bodega estándar</td><td>158 cm lineales</td><td>23 kg</td><td>Se entrega en el counter</td></tr>
</tbody>
</table></div>
<p>Los centímetros lineales de la maleta de bodega son la suma de largo, ancho y alto. Una maleta de 75 x 50 x 30 cm suma 155 cm y cabe; una de 80 x 52 x 32 cm suma 164 cm y paga sobredimensión aunque pese menos de 23 kg.</p>

<h2>Qué incluye cada tarifa LATAM en vuelos dentro de Chile</h2>
<p>En rutas nacionales, LATAM vende sus pasajes en familias de tarifas. El precio del pasaje cambia mucho entre una y otra, pero lo que define cuánto equipaje llevas es la familia que eliges al comprar. Según la ${ext('página de tarifas domésticas de LATAM', 'https://latamairlines.com/cl/es/centro-ayuda/preguntas/compras/asistencia/tarifas-pasaje-domestico')}, el esquema es este:</p>
<div class="table-responsive"><table>
<thead><tr><th>Tarifa</th><th>Bolso de mano</th><th>Maleta de cabina 12 kg</th><th>Maleta de bodega 23 kg</th><th>Elección de asiento</th></tr></thead>
<tbody>
<tr><td>Basic</td><td>Sí</td><td>No (se compra aparte)</td><td>No</td><td>Con cargo</td></tr>
<tr><td>Light</td><td>Sí</td><td>Sí</td><td>No</td><td>Con cargo</td></tr>
<tr><td>Full</td><td>Sí</td><td>Sí</td><td>Sí, una</td><td>Incluida</td></tr>
</tbody>
</table></div>
<p>La diferencia entre Basic y Light es casi siempre la maleta de cabina. Si viajas tres o cuatro días a Calama, Concepción o Puerto Montt con una mochila, la Basic alcanza. Si llevas ropa de una semana, compara el precio de la Light con el de la Basic más el opcional de maleta de cabina, porque a veces la Light sale más barata.</p>
<p>En vuelos internacionales las familias cambian de nombre y de condiciones según la ruta. Antes de pagar, revisa el detalle que muestra la pantalla de compra, porque ahí aparece exactamente qué piezas incluye tu pasaje.</p>

<h2>Cómo saber si tu maleta cumple antes de ir al aeropuerto</h2>
<ol class="steps">
<li><strong>Mide con huincha, no con la etiqueta.</strong> Mide el alto desde el suelo hasta la parte superior de la manilla recogida, el ancho de lado a lado con ruedas y el fondo con los bolsillos llenos.</li>
<li><strong>Pésala llena.</strong> Una balanza de mano para maletas cuesta poco y evita sorpresas. Una maleta de cabina vacía de cuatro ruedas ya pesa entre 2 y 3 kg, así que te quedan unos 9 o 10 kg para ropa.</li>
<li><strong>Revisa el bolso personal.</strong> Una mochila de 30 litros llena puede pasar de 20 cm de fondo. Si va muy inflada, el personal de embarque puede pedirte que la midas en el medidor de la puerta.</li>
<li><strong>Agrega el equipaje online si te falta.</strong> Comprar la maleta de cabina o la de bodega antes del vuelo suele costar menos que pagarla en el aeropuerto.</li>
<li><strong>Haz el check-in y guarda la tarjeta de embarque.</strong> En ella aparece el equipaje que tienes incluido; si hay diferencias con lo que compraste, se corrigen antes de llegar al counter.</li>
</ol>

<h2>Ejemplo: Basic más opcional o Light</h2>
<div class="numeric-example"><p><strong>Caso:</strong> una persona viaja de Santiago a Puerto Montt por cinco días con una maleta de cabina de 10 kg y una mochila.</p>
<ul>
<li>Opción A: pasaje Basic más la maleta de cabina comprada como opcional en la web.</li>
<li>Opción B: pasaje Light, que ya trae la maleta de cabina.</li>
<li>Opción C: pasaje Basic y pagar la maleta en el aeropuerto.</li>
</ul>
<p>La opción C casi siempre es la más cara, porque el cargo en el aeropuerto es mayor que el opcional comprado con anticipación. Entre A y B, la regla práctica es comparar el total final que muestra la pantalla de pago, con tasas incluidas, y elegir el menor. Los precios cambian por ruta, fecha y anticipación, así que no conviene asumir que una opción gana siempre.</p></div>
<p>Si además vas a dejar el auto en el aeropuerto, suma ese costo al presupuesto. Puedes estimarlo con la <a href="/calculadoras/calculadora-estacionamiento-aeropuerto-santiago">calculadora de estacionamiento del aeropuerto de Santiago</a> y leer nuestra nota sobre <a href="/blog/estacionamiento-aeropuerto-santiago-2027-tarifas-alternativas">tarifas del estacionamiento del aeropuerto y alternativas</a>.</p>

<h2>Qué puedes llevar en la cabina y qué no</h2>
<p>Las reglas de seguridad son de la autoridad aeronáutica y se aplican a todas las aerolíneas. En la práctica, lo que más se olvida es esto:</p>
<ul>
<li><strong>Líquidos:</strong> en vuelos internacionales van en envases de hasta 100 ml dentro de una bolsa transparente resellable de un litro. En vuelos nacionales revisa las indicaciones vigentes del aeropuerto antes de salir.</li>
<li><strong>Baterías y power banks:</strong> siempre en cabina, nunca en la maleta de bodega. Las baterías de litio de mayor capacidad requieren autorización de la aerolínea.</li>
<li><strong>Medicamentos:</strong> llévalos en el bolso personal con la receta, sobre todo si son líquidos o necesitan frío.</li>
<li><strong>Objetos cortopunzantes:</strong> cortaplumas, tijeras grandes y herramientas van en bodega.</li>
<li><strong>Documentos y dinero:</strong> en el bolso personal, que es la única pieza que nunca se separa de ti, ni siquiera si el vuelo va lleno.</li>
</ul>
<p>Cuando el vuelo va completo, el personal a veces ofrece mandar maletas de cabina a la bodega sin costo en la puerta. Si aceptas, saca antes los remedios, las baterías y lo que necesites durante el viaje.</p>

<h2>LATAM frente a JetSMART y SKY en equipaje de mano</h2>
<p>Las tres aerolíneas que vuelan dentro de Chile usan medidas parecidas para la maleta de cabina, pero no iguales para el bolso. LATAM y SKY permiten un bolso de 45 x 35 x 20 cm; JetSMART admite 45 x 35 x 25 cm. En peso de la maleta de cabina, LATAM y SKY permiten 12 kg y JetSMART 10 kg. La diferencia de 2 kg importa si viajas con zapatos o un abrigo pesado.</p>
<div class="table-responsive"><table>
<thead><tr><th>Aerolínea</th><th>Bolso personal</th><th>Maleta de cabina</th><th>Peso cabina</th></tr></thead>
<tbody>
<tr><td>LATAM</td><td>45 x 35 x 20 cm</td><td>55 x 35 x 25 cm</td><td>12 kg (Economy)</td></tr>
<tr><td>SKY</td><td>45 x 35 x 20 cm</td><td>55 x 35 x 25 cm</td><td>12 kg</td></tr>
<tr><td>JetSMART</td><td>45 x 35 x 25 cm</td><td>55 x 35 x 25 cm</td><td>10 kg</td></tr>
</tbody>
</table></div>
<p>El detalle de precios de JetSMART y SKY está en nuestra nota sobre <a href="/blog/equipaje-de-mano-jetsmart-sky-2027-medidas-precios">equipaje de mano JetSMART y SKY 2027</a>. Para comparar las tres de una vez, usa el <a href="/equipaje-aerolineas">verificador de equipaje por aerolínea</a> o la ficha de <a href="/equipaje-aerolineas/latam">equipaje LATAM</a>.</p>

<h2>Errores comunes que terminan en cobro</h2>
<p>La mayoría de los cobros en la puerta vienen de tres situaciones. La primera es comprar una Basic pensando que incluye maleta de cabina porque en otro viaje la tenías: la condición se define en cada compra, no por la cuenta del pasajero. La segunda es la mochila grande usada como bolso personal; si no entra en el medidor, se trata como maleta de cabina. La tercera es cambiar de vuelo y bajar de tarifa sin darse cuenta: un cambio puede mantener la familia original o no, según lo que aceptes en la pantalla.</p>
<p>Si te cobran algo que tu tarifa incluía, guarda la boleta y la tarjeta de embarque. Con ellas puedes reclamar a la aerolínea y, si no responde, al ${ext('SERNAC', 'https://www.sernac.cl/portal/618/w3-article-11834.html')}, que orienta sobre los derechos del pasajero aéreo.</p>

<h2>Viajes con niños y equipaje especial</h2>
<p>Los menores con asiento propio tienen el mismo equipaje que la tarifa comprada. Los bebés que viajan en brazos normalmente pueden llevar coche plegable o silla de auto sin costo adicional, entregados en la puerta o en el counter; revisa las condiciones de tu ruta al comprar. Los instrumentos musicales, bicicletas y tablas tienen reglas propias y conviene avisarlos con anticipación.</p>
<p>Si el viaje es fuera de Chile con hijos menores, además del equipaje revisa los permisos notariales en nuestra nota sobre <a href="/blog/viajar-al-extranjero-con-menores-autorizacion-documentos">viajar al extranjero con menores</a>.</p>

<h2>Cómo armar una maleta de cabina de 12 kg para una semana</h2>
<p>Doce kilos alcanzan para siete días si eliges bien. Una forma de repartirlos es esta: unos 2,5 kg de la maleta vacía, 4 kg de ropa (cinco poleras, dos pantalones, ropa interior y un polerón), 1,5 kg de zapatos extra, 1 kg de artículos de aseo en tamaño viaje y el resto para cargadores, un libro o regalos. Lo más pesado, como el notebook o una cámara, viaja en el bolso personal, que no tiene control de peso estricto mientras respete las medidas.</p>
<p>Si el viaje es en invierno o a una ciudad fría, usa la chaqueta más pesada en el cuerpo al embarcar. Ese solo cambio libera casi un kilo en la maleta.</p>

<p>Para profundizar en documentos, seguro, dinero y presupuesto de un viaje al extranjero, revisa nuestra <a href="/guias/viajar-a-brasil-desde-chile-2027-requisitos-presupuesto">guía para viajar a Brasil desde Chile en 2027</a>, que incluye una lista de equipaje para el verano.</p>`,
  },

  // ============================================
  // ARTÍCULO 2: Equipaje de mano JetSMART y SKY 2027
  // ============================================
  {
    slug: 'equipaje-de-mano-jetsmart-sky-2027-medidas-precios',
    title: 'Equipaje de mano JetSMART y SKY 2027: medidas, peso y cuánto cuesta agregar maletas',
    seoTitle: 'Equipaje de mano JetSMART y SKY 2027: precios',
    description:
      'Bolso de mano JetSMART de 45x35x25 cm y SKY de 45x35x20 cm desde noviembre de 2026, maleta de cabina, precios del equipaje y cómo evitar cobros extra.',
    date: FECHA,
    updatedAt: FECHA,
    category: 'vehiculos',
    readingTime: 9,
    keywords: [
      'jetsmart equipaje',
      'jetsmart equipaje de mano',
      'bolso de mano jetsmart',
      'sky airlines equipaje precio',
      'sky equipaje de mano medidas',
      'maleta de cabina jetsmart precio',
    ],
    relatedCalculators: ['calculadora-costo-viaje', 'calculadora-estacionamiento-aeropuerto-santiago'],
    relatedGuia: 'viajar-a-brasil-desde-chile-2027-requisitos-presupuesto',
    disclaimerOrganismo: 'JetSMART y SKY Airline',
    sources: [
      { label: 'JetSMART · Opcionales y equipaje', url: 'https://jetsmart.com/cl/es/opcionales' },
      { label: 'JetSMART · Preguntas frecuentes', url: 'https://www.jetsmart.com/cl/es/PreguntasFrecuentes' },
      { label: 'SKY Airline · Equipaje', url: 'https://www.skyairline.com/es/chile/equipaje' },
      { label: 'SKY Airline · Tarifas y servicios', url: 'https://www.skyairline.com/es/chile/tarifas-y-servicios' },
      { label: 'SERNAC · Derechos del pasajero aéreo', url: 'https://www.sernac.cl/portal/618/w3-article-11834.html' },
    ],
    faq: [
      {
        question: '¿Qué medidas tiene el bolso de mano en JetSMART?',
        answer:
          'El bolso o artículo personal incluido en la tarifa SMART de JetSMART puede medir hasta 45 x 35 x 25 cm y pesar hasta 10 kg. Debe caber bajo el asiento delantero. La maleta de cabina es un opcional que se paga aparte.',
      },
      {
        question: '¿Cuánto cuesta la maleta de cabina en JetSMART?',
        answer:
          'Según la tabla de opcionales de JetSMART revisada en diciembre de 2026, la maleta de cabina parte en $12.900 si la agregas al comprar el pasaje y puede llegar a $34.000 si la pagas en la puerta de embarque. El precio exacto depende de la ruta y del momento de compra.',
      },
      {
        question: '¿SKY cambió las medidas del bolso de mano?',
        answer:
          'Sí. Desde el 23 de noviembre de 2026, el bolso personal de SKY mide hasta 45 x 35 x 20 cm, cinco centímetros menos de fondo que antes. Al mismo tiempo, la maleta de cabina de 55 x 35 x 25 cm subió a 12 kg.',
      },
      {
        question: '¿Cuánto cuesta una maleta de bodega en SKY?',
        answer:
          'SKY informa precios desde USD 22 por una maleta de bodega agregada como servicio adicional, según ruta y momento de compra. En las tarifas superiores la maleta ya viene incluida.',
      },
      {
        question: '¿Dónde sale más caro pagar el equipaje?',
        answer:
          'En la puerta de embarque. En JetSMART la maleta de cabina pagada en la puerta cuesta casi el triple que al comprar el pasaje. Agregar el equipaje online antes del vuelo casi siempre es la opción más barata.',
      },
    ],
    content: `
<p>JetSMART y SKY son las aerolíneas de bajo costo que más pasajeros mueven dentro de Chile, y en ambas el precio del pasaje es solo la base: la maleta de cabina, la de bodega y el asiento se pagan aparte, y el monto cambia según cuándo los compres. A fines de 2026 hubo un cambio importante: <strong>SKY redujo el fondo del bolso personal a 20 cm</strong> desde el 23 de noviembre. Esta nota reúne las medidas vigentes, los precios publicados y una forma simple de calcular cuál conviene para tu viaje.</p>

<div class="callout callout--info"><span class="callout__icon" aria-hidden="true">i</span><div class="callout__body"><p><strong>Respuesta corta:</strong> JetSMART incluye un bolso de <strong>45 x 35 x 25 cm y 10 kg</strong>; la maleta de cabina (55 x 35 x 25 cm, 10 kg) parte en <strong>$12.900</strong> al comprar el pasaje. SKY incluye un bolso de <strong>45 x 35 x 20 cm</strong>; su maleta de cabina de 55 x 35 x 25 cm admite <strong>12 kg</strong>.</p></div></div>

<h2>Equipaje de mano JetSMART: medidas y qué incluye la tarifa</h2>
<p>JetSMART vende una tarifa base llamada SMART que incluye solo el artículo personal. Todo lo demás es opcional y se agrega en la compra, en la sección Mis viajes o en el aeropuerto. Las condiciones están en su ${ext('página de opcionales', 'https://jetsmart.com/cl/es/opcionales')}.</p>
<div class="table-responsive"><table>
<thead><tr><th>Pieza JetSMART</th><th>Medidas</th><th>Peso</th><th>¿Incluida?</th></tr></thead>
<tbody>
<tr><td>Artículo personal (bolso)</td><td>45 x 35 x 25 cm</td><td>10 kg</td><td>Sí, en la tarifa SMART</td></tr>
<tr><td>Equipaje de mano (maleta de cabina)</td><td>55 x 35 x 25 cm</td><td>10 kg</td><td>No, opcional</td></tr>
<tr><td>Equipaje facturado (bodega)</td><td>Según opcional elegido</td><td>Según opcional elegido</td><td>No, opcional</td></tr>
</tbody>
</table></div>
<p>El bolso de JetSMART tiene 5 cm más de fondo que el de LATAM y SKY. En la práctica, eso permite una mochila mediana sin pagar maleta de cabina, siempre que no pase de 10 kg y entre en el medidor de la puerta.</p>

<h2>Cuánto cuesta el equipaje en JetSMART según cuándo lo compres</h2>
<p>JetSMART publica precios escalonados: el mismo opcional cuesta distinto si lo compras junto con el pasaje, después en la web, en el counter o en la puerta de embarque. Los valores de referencia revisados en diciembre de 2026 para vuelos nacionales son estos:</p>
<div class="table-responsive"><table>
<thead><tr><th>Opcional</th><th>Al comprar el pasaje</th><th>Después, online</th><th>En el counter</th><th>En la puerta de embarque</th></tr></thead>
<tbody>
<tr><td>Maleta de cabina</td><td>Desde $12.900</td><td>Más alto que en la compra</td><td>Más alto</td><td>$34.000</td></tr>
<tr><td>Maleta de bodega</td><td>Desde $13.000</td><td>Desde $16.800</td><td>$30.000</td><td>$34.000</td></tr>
<tr><td>Elección de asiento</td><td>Desde $4.000</td><td>Variable</td><td>Variable</td><td>No aplica</td></tr>
</tbody>
</table></div>
<p>Los montos con «desde» cambian por ruta, demanda y anticipación. Lo constante es el orden: comprar todo junto con el pasaje es lo más barato y pagar en la puerta, lo más caro. Una maleta de cabina pagada en la puerta cuesta unas 2,6 veces lo que cuesta agregada al comprar el pasaje.</p>
<p>JetSMART también vende paquetes que combinan maleta de cabina, bodega y asiento con descuento frente a comprarlos por separado. Si vas a necesitar dos de los tres, compara el paquete con la suma de los opcionales.</p>

<h2>Equipaje de mano SKY: el cambio de noviembre de 2026</h2>
<p>SKY modificó sus medidas el 23 de noviembre de 2026. El bolso personal bajó de 45 x 35 x 25 cm a <strong>45 x 35 x 20 cm</strong>, igual que el de LATAM. A cambio, la maleta de cabina de 55 x 35 x 25 cm subió su peso permitido a <strong>12 kg</strong>. Las condiciones vigentes están en la ${ext('página de equipaje de SKY', 'https://www.skyairline.com/es/chile/equipaje')}.</p>
<div class="table-responsive"><table>
<thead><tr><th>Pieza SKY</th><th>Antes del 23-11-2026</th><th>Desde el 23-11-2026</th></tr></thead>
<tbody>
<tr><td>Bolso personal</td><td>45 x 35 x 25 cm</td><td>45 x 35 x 20 cm (SKY no publica un peso aparte para el bolso)</td></tr>
<tr><td>Maleta de cabina</td><td>55 x 35 x 25 cm</td><td>55 x 35 x 25 cm, hasta 12 kg</td></tr>
</tbody>
</table></div>
<p>Si compraste tu pasaje antes del cambio y viajas en enero o febrero de 2027, aplica la medida nueva de 20 cm. SKY indicó que un bolso que exceda la medida «podría» ser enviado a bodega sin costo en esta etapa de transición, pero esa es una facultad de la aerolínea y no una garantía. Lo seguro es viajar con un bolso que ya cumpla los 20 cm.</p>

<h2>Tarifas SKY y precio del equipaje</h2>
<p>SKY ordena sus pasajes en familias. La más barata, Basic (antes llamada Zero), incluye solo el bolso personal. Hacia arriba están Light, Standard, Max y Max Flex, que combinan de distinta forma la maleta de cabina, la maleta de bodega y la flexibilidad para cambios. Ojo con Standard: trae bodega, pero no maleta de cabina. El detalle de cada una está en ${ext('Tarifas y servicios de SKY', 'https://www.skyairline.com/es/chile/tarifas-y-servicios')}.</p>
<div class="table-responsive"><table>
<thead><tr><th>Tarifa SKY</th><th>Qué agrega</th></tr></thead>
<tbody>
<tr><td>Basic</td><td>Solo bolso personal de 45 x 35 x 20 cm</td></tr>
<tr><td>Light</td><td>Bolso más maleta de cabina</td></tr>
<tr><td>Standard</td><td>Bolso más maleta de bodega, sin maleta de cabina</td></tr>
<tr><td>Max</td><td>Bolso, maleta de cabina y maleta de bodega</td></tr>
<tr><td>Max Flex</td><td>Lo mismo que Max, con más flexibilidad para cambios</td></tr>
</tbody>
</table></div>
<p>La maleta de bodega como servicio adicional se informa desde USD 22, cobrada en pesos al tipo de cambio del día de la compra. Igual que en JetSMART, el cargo sube a medida que se acerca el vuelo.</p>

<h2>Ejemplo: cuánto suma el equipaje en un viaje de ida y vuelta</h2>
<div class="numeric-example"><p><strong>Caso:</strong> una pareja vuela de Santiago a Antofagasta con JetSMART, ida y vuelta, y cada uno lleva una maleta de cabina.</p>
<ul>
<li>Si agregan la maleta al comprar el pasaje, a partir de $12.900 por tramo: 2 personas x 2 tramos x $12.900 = <strong>$51.600</strong> como piso.</li>
<li>Si la pagan en la puerta de embarque a $34.000 por tramo: 2 x 2 x $34.000 = <strong>$136.000</strong>.</li>
<li>Diferencia: <strong>$84.400</strong> por no haberla comprado a tiempo.</li>
</ul>
<p>Con esa diferencia se paga una noche de alojamiento o varios días de estacionamiento en el aeropuerto. Los montos usan los precios de referencia publicados y pueden variar por ruta.</p></div>
<p>Para sumar bencina, peajes, estacionamiento y comida al presupuesto, usa la <a href="/calculadoras/calculadora-costo-viaje">calculadora de costo de viaje</a>.</p>

<h2>Cómo evitar el cobro en la puerta de embarque</h2>
<ol class="steps">
<li><strong>Decide el equipaje al comprar.</strong> Si sabes que llevarás maleta, agrégala en la misma compra: es el precio más bajo que vas a ver.</li>
<li><strong>Mide el bolso con todo adentro.</strong> En SKY, el fondo máximo ahora es 20 cm; una mochila llena de 25 cm ya no cumple.</li>
<li><strong>Pesa la maleta de cabina.</strong> JetSMART controla 10 kg; SKY, 12 kg. Un kilo de más puede convertir la maleta en equipaje de bodega.</li>
<li><strong>Revisa tu reserva antes del check-in.</strong> Si olvidaste algo, agrégalo online: es más barato que en el counter.</li>
<li><strong>Llega con tiempo.</strong> Si debes pagar un opcional, el counter suele cobrar menos que la puerta.</li>
</ol>

<h2>Comparación rápida con LATAM</h2>
<p>LATAM también separa bolso y maleta de cabina, pero en su tarifa Light la maleta ya viene incluida. Las medidas son 45 x 35 x 20 cm para el bolso y 55 x 35 x 25 cm con 12 kg para la maleta en Economy. El detalle está en nuestra nota sobre <a href="/blog/equipaje-de-mano-latam-2027-medidas-peso-bolso">equipaje de mano LATAM 2027</a>.</p>
<p>Para revisar cada aerolínea por separado, mira las fichas de <a href="/equipaje-aerolineas/jetsmart">equipaje JetSMART</a> y <a href="/equipaje-aerolineas/sky">equipaje SKY</a>, que muestran medidas, peso y opcionales en un formato fácil de comparar.</p>

<h2>Qué hacer si te cobran mal</h2>
<p>Si pagaste un opcional que tu tarifa ya incluía, o te cobraron un precio distinto al informado, pide la boleta en el aeropuerto y guarda la tarjeta de embarque. Primero reclama a la aerolínea por su canal oficial; si no hay respuesta satisfactoria, el ${ext('SERNAC', 'https://www.sernac.cl/portal/618/w3-article-11834.html')} recibe reclamos de pasajeros aéreos. Las condiciones aceptadas al comprar son las que valen, así que una captura de pantalla de lo que incluía tu tarifa ayuda mucho.</p>

<h2>Viajar con niños en JetSMART o SKY</h2>
<p>En las aerolíneas de bajo costo, cada pasajero con asiento propio tiene derecho a su propio artículo personal, también los niños. Eso permite repartir el equipaje: si la familia viaja con dos adultos y dos niños, son cuatro bolsos personales sin costo. Con mochilas de 45 x 35 x 25 cm en JetSMART, o de 45 x 35 x 20 cm en SKY, una familia puede cubrir un fin de semana largo sin pagar maleta de cabina.</p>
<p>Los bebés que viajan en brazos no tienen asiento ni artículo personal propio en todas las tarifas, pero las aerolíneas suelen permitir el coche plegable y la silla de auto sin costo, entregados en el counter o en la puerta. Confirma esa condición en tu reserva antes de salir, porque las reglas para bebés cambian según la ruta y la aerolínea.</p>
<p>Si el viaje es al extranjero con hijos menores, además del equipaje necesitas la autorización notarial cuando no viajan ambos padres. Lo explicamos en <a href="/blog/viajar-al-extranjero-con-menores-autorizacion-documentos">viajar al extranjero con menores</a>.</p>

<h2>Cuándo conviene una tarifa con todo incluido</h2>
<p>Las aerolíneas de bajo costo funcionan bien para viajes cortos con poco equipaje. Cuando necesitas maleta de cabina, maleta de bodega y asiento, la suma de opcionales puede acercarse al precio de una tarifa superior de SKY o de una tarifa Full de LATAM. La forma de decidir es mirar el total final en la pantalla de pago de cada aerolínea, con los mismos servicios, para el mismo día. Si la diferencia es pequeña, la tarifa con más servicios incluidos te da además más flexibilidad para cambios.</p>
<p>Si viajas al norte en verano, recuerda que el calor y el sol cambian lo que llevas: menos ropa, más protector solar. Eso puede bajar la maleta de cabina a un bolso personal y ahorrar el opcional completo.</p>

<p>Para profundizar en los documentos, el seguro de viaje y el presupuesto de unas vacaciones fuera de Chile, revisa nuestra <a href="/guias/viajar-a-brasil-desde-chile-2027-requisitos-presupuesto">guía para viajar a Brasil desde Chile en 2027</a>.</p>`,
  },

  // ============================================
  // ARTÍCULO 3: Cuánto valen los Fpuntos (ex CMR Puntos) y las millas LATAM Pass
  // ============================================
  {
    slug: 'cuanto-valen-puntos-cmr-falabella-millas-latam-2027',
    title: 'Cuánto valen los puntos CMR (Fpuntos) y las millas LATAM Pass en 2027',
    seoTitle: 'Puntos CMR (Fpuntos) y millas LATAM Pass 2027',
    description:
      'CMR Puntos ahora se llaman Fpuntos: cuánto vale cada punto en pesos, cómo se acumulan, cuándo vencen y cómo calcular el valor real de una milla LATAM Pass.',
    date: FECHA,
    updatedAt: FECHA,
    category: 'educacion-financiera',
    readingTime: 9,
    keywords: [
      'cmr puntos canje',
      'puntos latam',
      'millas latam pass',
      'fpuntos',
      'cuanto vale un punto cmr',
      'valor milla latam pass',
    ],
    relatedCalculators: ['calculadora-cuotas-tarjeta-credito', 'calculadora-costo-viaje'],
    relatedGuia: 'viajar-a-brasil-desde-chile-2027-requisitos-presupuesto',
    disclaimerOrganismo: 'Banco Falabella, Fpuntos y LATAM Pass',
    sources: [
      { label: 'Fpuntos · Sitio oficial', url: 'https://fpuntos.cl/' },
      { label: 'Fpuntos · Reglamento vigente', url: 'https://fpuntos.cl/reglamento-fpuntos-vigente' },
      { label: 'Banco Falabella · Fpuntos', url: 'https://www.bancofalabella.cl/fpuntos' },
      { label: 'LATAM · Fecha de vencimiento de las millas', url: 'https://www.latamairlines.com/cl/es/centro-ayuda/preguntas/latam-pass/millas/fecha-vencimiento-millas' },
      { label: 'LATAM Pass · Cuánto valen realmente las millas', url: 'https://web.latampass.latam.com/es_cl/tu-mundo-con-millas/valor-de-las-millas-cuanto-realmente-valen-en-los-viajes' },
    ],
    faq: [
      {
        question: '¿Cuánto vale un punto CMR en pesos?',
        answer:
          'Desde septiembre de 2026 los CMR Puntos se llaman Fpuntos, y al canjear cada Fpunto equivale a $1. Con 20.000 Fpuntos puedes pagar $20.000 en compras o productos del catálogo. Los saldos antiguos se revalorizaron en el cambio.',
      },
      {
        question: '¿Cuándo vencen los Fpuntos?',
        answer:
          'Los Fpuntos vencen un año después de acumulados en la categoría general y dos años en las categorías Premium y Elite, según el reglamento vigente. Revisa la fecha de vencimiento en la app o en fpuntos.cl antes de que expiren.',
      },
      {
        question: '¿Se pueden pasar Fpuntos a millas LATAM Pass?',
        answer:
          'A la fecha de esta revisión no encontramos un canje oficial directo de Fpuntos a millas LATAM Pass. Lo que sí puedes hacer es usar Fpuntos para pagar pasajes en Viajes Falabella, a $1 por punto.',
      },
      {
        question: '¿Cuánto vale una milla LATAM Pass?',
        answer:
          'No tiene un valor fijo en pesos. Se calcula para cada canje restando las tasas al precio del pasaje en dinero y dividiendo por las millas que pide. Si un vuelo cuesta $105.000 sin tasas o 12.000 millas, cada milla vale $8,75 en ese canje.',
      },
      {
        question: '¿Cuándo vencen las millas LATAM Pass?',
        answer:
          'Para socios sin categoría Elite, las millas LATAM Pass vencen a los 36 meses. Volar con LATAM renueva el plazo, según el centro de ayuda de la aerolínea.',
      },
    ],
    content: `
<p>Si tienes tarjeta CMR o compras en Falabella, Sodimac o Tottus, seguramente acumulaste puntos sin pensar mucho en ellos. En septiembre de 2026 el programa cambió de nombre: los <strong>CMR Puntos ahora se llaman Fpuntos</strong> y se canjean a razón de <strong>$1 por punto</strong>. Por otro lado, las millas LATAM Pass siguen sin un valor fijo en pesos. Esta nota explica cuánto vale cada uno, cómo se acumulan, cuándo vencen y cómo decidir si conviene canjear o pagar en dinero.</p>

<div class="callout callout--info"><span class="callout__icon" aria-hidden="true">i</span><div class="callout__body"><p><strong>Respuesta corta:</strong> 1 Fpunto = <strong>$1</strong> al canjear. Una milla LATAM Pass vale lo que rinde en cada canje: precio del pasaje sin tasas dividido por las millas que pide. En los ejemplos de esta nota, entre <strong>$6 y $9 por milla</strong>.</p></div></div>

<h2>Qué cambió con el paso de CMR Puntos a Fpuntos</h2>
<p>El cambio de nombre no fue solo de marca. Según la información de ${ext('Fpuntos', 'https://fpuntos.cl/')} y de ${ext('Banco Falabella', 'https://www.bancofalabella.cl/fpuntos')}, el programa pasó a una equivalencia simple de un punto por peso al canjear. Los saldos que había se revalorizaron: una gift card que antes pedía 12.000 puntos pasó a costar 20.000 Fpuntos, porque ahora cada punto equivale a $1 y la gift card vale $20.000.</p>
<p>Los puntos se pueden usar en las tiendas del grupo, en el catálogo de experiencias, en Viajes Falabella y en la opción de pagar parte de una compra con puntos, que puede cubrir hasta el 95% del precio según la tienda y el producto.</p>

<h2>Cómo se acumulan los Fpuntos</h2>
<p>La acumulación depende de cómo pagas y de tu categoría. Las reglas generales del ${ext('reglamento de Fpuntos', 'https://fpuntos.cl/reglamento-fpuntos-vigente')} son estas:</p>
<div class="table-responsive"><table>
<thead><tr><th>Medio de pago</th><th>En tiendas del grupo Falabella</th><th>En otros comercios</th></tr></thead>
<tbody>
<tr><td>Tarjeta CMR, categoría general</td><td>1 Fpunto por cada $150</td><td>1 Fpunto por cada $300</td></tr>
<tr><td>Tarjeta CMR, categoría Premium</td><td>El doble que la general</td><td>El doble que la general</td></tr>
<tr><td>Tarjeta CMR, categoría Elite</td><td>El triple que la general</td><td>El triple que la general</td></tr>
<tr><td>Débito Banco Falabella</td><td>1 Fpunto por cada $500</td><td>1 Fpunto por cada $1.500</td></tr>
<tr><td>Solo con RUT, sin tarjeta</td><td>1 Fpunto por cada $750</td><td>No aplica</td></tr>
</tbody>
</table></div>
<p>Los Fpuntos vencen <strong>un año</strong> después de acumulados en la categoría general y <strong>dos años</strong> en Premium y Elite. Conviene revisar el saldo cada pocos meses, porque los puntos que vencen no se recuperan.</p>

<h2>Ejemplo: cuánto rinden los Fpuntos en un año</h2>
<div class="numeric-example"><p><strong>Caso:</strong> una familia gasta $600.000 al mes con su tarjeta CMR: $200.000 en tiendas del grupo (supermercado y hogar) y $400.000 en otros comercios.</p>
<ul>
<li>Categoría general: $200.000 / 150 = 1.333 Fpuntos, más $400.000 / 300 = 1.333 Fpuntos. Total: <strong>2.666 Fpuntos al mes</strong>, unos <strong>31.992 al año</strong>, equivalentes a $31.992.</li>
<li>Retorno sobre lo gastado: $31.992 / $7.200.000 = <strong>0,44%</strong>.</li>
<li>Categoría Premium (el doble): 63.984 Fpuntos al año, un retorno de 0,89%.</li>
<li>Categoría Elite (el triple): 95.976 Fpuntos al año, un retorno de 1,33%.</li>
</ul>
<p>El retorno es bajo frente al costo de financiar compras en cuotas. Si pagas en cuotas con interés para juntar puntos, pierdes plata: los intereses superan con holgura el 0,44% que devuelven los puntos.</p></div>
<p>Para ver cuánto pagas de verdad al comprar en cuotas con tu tarjeta, usa la <a href="/calculadoras/calculadora-cuotas-tarjeta-credito">calculadora de cuotas de tarjeta de crédito</a>.</p>

<h2>Cómo calcular el valor de una milla LATAM Pass</h2>
<p>LATAM Pass no publica un precio oficial por milla, porque el valor cambia en cada canje. La propia aerolínea explica en su sitio ${ext('cómo estimar cuánto valen las millas', 'https://web.latampass.latam.com/es_cl/tu-mundo-con-millas/valor-de-las-millas-cuanto-realmente-valen-en-los-viajes')}. La fórmula práctica es esta:</p>
<p><strong>Valor por milla = (precio del pasaje en dinero − tasas e impuestos) ÷ millas que pide el canje</strong></p>
<p>Las tasas se restan porque casi siempre se pagan aparte, tanto si compras con dinero como si canjeas millas. Lo que las millas reemplazan es la tarifa base.</p>
<div class="numeric-example"><p><strong>Ejemplo 1, vuelo nacional:</strong> un pasaje Santiago–Calama cuesta $129.990 con $24.990 de tasas, o 12.000 millas más tasas. Valor por milla: ($129.990 − $24.990) / 12.000 = $105.000 / 12.000 = <strong>$8,75</strong>.</p>
<p><strong>Ejemplo 2, vuelo internacional:</strong> un pasaje a Brasil cuesta $389.990 con $89.990 de tasas, o 50.000 millas más tasas. Valor por milla: $300.000 / 50.000 = <strong>$6</strong>.</p>
<p>Los precios de los ejemplos son ilustrativos: usa los que veas en la web el día que vas a decidir.</p></div>
<p>La regla para decidir es comparar canjes. Si una ruta te da $8,75 por milla y otra $6, las millas rinden más en la primera. Un canje que rinde poco por milla es mejor pagarlo en dinero y guardar las millas para otro mejor.</p>

<h2>Cuándo vencen las millas LATAM Pass</h2>
<p>Según el ${ext('centro de ayuda de LATAM', 'https://www.latamairlines.com/cl/es/centro-ayuda/preguntas/latam-pass/millas/fecha-vencimiento-millas')}, las millas de socios sin categoría Elite vencen a los <strong>36 meses</strong>. Volar con LATAM renueva el plazo. Los socios Elite tienen condiciones distintas según su categoría.</p>
<p>Si tienes millas cerca de vencer y ningún viaje en vista, el catálogo de canje de productos y gift cards existe, aunque normalmente rinde menos por milla que un pasaje. Antes de canjear por un producto, aplica la misma fórmula: divide el precio del producto en tienda por las millas que pide. Si el resultado es mucho menor que lo que te rendiría un pasaje, quizás convenga más volar una vez con LATAM para renovar el plazo y guardar las millas para un canje mejor.</p>

<h2>Fpuntos frente a millas: cuál rinde más para viajar</h2>
<p>Los Fpuntos tienen un valor fijo de $1 y se pueden usar para pagar pasajes en Viajes Falabella. Las millas LATAM Pass tienen un valor variable que depende del canje. A la fecha de esta revisión <strong>no encontramos un canje oficial directo de Fpuntos a millas LATAM Pass</strong>, así que son dos monederos separados.</p>
<div class="table-responsive"><table>
<thead><tr><th>Aspecto</th><th>Fpuntos</th><th>Millas LATAM Pass</th></tr></thead>
<tbody>
<tr><td>Valor al canjear</td><td>$1 por punto, fijo</td><td>Variable: tarifa sin tasas ÷ millas</td></tr>
<tr><td>Vencimiento</td><td>1 año (2 años Premium y Elite)</td><td>36 meses sin categoría Elite</td></tr>
<tr><td>Uso para viajar</td><td>Viajes Falabella y Viaja Ya</td><td>Pasajes LATAM y aerolíneas asociadas</td></tr>
<tr><td>Uso en compras</td><td>Tiendas del grupo, hasta 95% del precio</td><td>Catálogo de productos y comercios asociados</td></tr>
</tbody>
</table></div>
<p>Para hacer la cuenta con tus propios saldos y precios, usa la <a href="/finanzas/calculadora-puntos-cmr-latam-pass">calculadora de puntos CMR y millas LATAM Pass</a>, que muestra cuánto valen en pesos y qué rinde más en cada caso.</p>

<h2>Cómo revisar tu saldo y canjear Fpuntos paso a paso</h2>
<ol class="steps">
<li><strong>Entra a fpuntos.cl o a la app de Banco Falabella</strong> con tu RUT y clave. El saldo aparece junto con la fecha del próximo vencimiento.</li>
<li><strong>Revisa tu categoría.</strong> General, Premium o Elite cambian la velocidad de acumulación y el plazo de vencimiento. La categoría depende de tus compras en un período, según el reglamento.</li>
<li><strong>Elige cómo usarlos.</strong> Puedes pagar parte de una compra en tiendas del grupo, canjear una gift card, reservar en Viajes Falabella o elegir una experiencia del catálogo.</li>
<li><strong>Compara el precio en pesos.</strong> Como 1 Fpunto vale $1, un producto que pide 50.000 Fpuntos debería costar unos $50.000 en tienda. Si cuesta menos en tienda, conviene comprarlo con dinero y guardar los puntos.</li>
<li><strong>Guarda el comprobante del canje.</strong> Si hay un problema con la entrega o la reserva, ese comprobante es lo que te pedirán.</li>
</ol>

<h2>Ejemplo: millas o dinero en un viaje familiar</h2>
<div class="numeric-example"><p><strong>Caso:</strong> una familia de cuatro quiere volar de Santiago a Puerto Montt en febrero. Cada pasaje cuesta $98.000 con $18.000 de tasas, o 9.000 millas más tasas. La familia tiene 40.000 millas.</p>
<ul>
<li>Valor por milla en este canje: ($98.000 − $18.000) / 9.000 = <strong>$8,89</strong>.</li>
<li>Con 36.000 millas cubren los cuatro pasajes y pagan solo las tasas: 4 x $18.000 = <strong>$72.000</strong>.</li>
<li>Pagando todo en dinero, el total sería 4 x $98.000 = <strong>$392.000</strong>.</li>
<li>Ahorro por usar millas: <strong>$320.000</strong>, y les quedan 4.000 millas.</li>
</ul>
<p>Si otra ruta les diera solo $5 por milla, el mismo saldo cubriría menos y sería mejor guardarlo para un canje como este. Los precios son ilustrativos.</p></div>

<h2>Errores que hacen perder puntos y millas</h2>
<ul>
<li><strong>Dejar vencer los puntos.</strong> Es la pérdida más común. Revisa el saldo y la fecha de vencimiento cada tres o cuatro meses.</li>
<li><strong>Canjear por productos con poco valor.</strong> Un producto del catálogo puede costar más puntos que su precio en tienda. Compara antes de canjear.</li>
<li><strong>Pagar en cuotas para acumular.</strong> Los intereses de una compra en cuotas son mayores que lo que devuelven los puntos.</li>
<li><strong>Ignorar las tasas en el canje de millas.</strong> Un pasaje «gratis» con millas igual paga tasas, que en vuelos internacionales pueden ser altas.</li>
<li><strong>Caer en ofertas falsas.</strong> Los canjes se hacen en los sitios oficiales de Fpuntos y LATAM Pass. Desconfía de mensajes que piden tu clave para «evitar que venzan tus puntos».</li>
</ul>

<h2>Cómo usar los puntos en un viaje de verano</h2>
<p>Una forma ordenada de aprovecharlos es separar el presupuesto. Las millas cubren el pasaje si el canje rinde bien; los Fpuntos pueden pagar alojamiento o tours en Viajes Falabella; y el resto se paga en dinero. Con eso no dependes de un solo programa y no fuerzas canjes que rinden poco.</p>
<p>Si el viaje es al extranjero, suma también el seguro de viaje, el dinero en efectivo y las comisiones de la tarjeta en moneda extranjera. Nuestra nota sobre <a href="/blog/cuanto-dinero-llevar-viaje-verano-2027">cuánto dinero llevar a un viaje de verano</a> ayuda a armar esa parte, y la <a href="/calculadoras/calculadora-costo-viaje">calculadora de costo de viaje</a> suma el resto.</p>

<p>Para profundizar en requisitos, presupuesto y cambio de moneda de un viaje fuera de Chile, revisa nuestra <a href="/guias/viajar-a-brasil-desde-chile-2027-requisitos-presupuesto">guía para viajar a Brasil desde Chile en 2027</a>.</p>`,
  },

  // ============================================
  // ARTÍCULO 4: Estacionamiento del aeropuerto de Santiago 2027
  // ============================================
  {
    slug: 'estacionamiento-aeropuerto-santiago-2027-tarifas-alternativas',
    title: 'Estacionamiento del aeropuerto de Santiago 2027: tarifas por minuto, topes diarios y alternativas',
    seoTitle: 'Estacionamiento aeropuerto Santiago 2027',
    description:
      'Cuánto cuesta dejar el auto en el aeropuerto de Santiago: tarifa por minuto de Expreso, Patagua y Pehuén, topes diarios, ejemplos de 3 y 7 días y opciones.',
    date: FECHA,
    updatedAt: FECHA,
    category: 'vehiculos',
    readingTime: 9,
    keywords: [
      'estacionamiento aeropuerto santiago',
      'estacionamiento aeropuerto santiago precio',
      'tarifa estacionamiento aeropuerto santiago 2027',
      'estacionamiento pehuen aeropuerto',
      'estacionamiento expreso aeropuerto',
      'estacionamiento larga estadia aeropuerto',
    ],
    relatedCalculators: ['calculadora-estacionamiento-aeropuerto-santiago', 'calculadora-costo-viaje'],
    relatedGuia: 'viajar-a-brasil-desde-chile-2027-requisitos-presupuesto',
    disclaimerOrganismo: 'Nuevo Pudahuel, concesionaria del Aeropuerto Internacional Arturo Merino Benítez',
    sources: [
      { label: 'Nuevo Pudahuel · Tarifas corporativas', url: 'https://www.nuevopudahuel.cl/tarifas-corporativas?language=es' },
      { label: 'Nuevo Pudahuel · Estacionamiento', url: 'https://www.nuevopudahuel.cl/estacionamiento' },
      { label: 'Nuevo Pudahuel · Car park', url: 'https://www.nuevopudahuel.cl/car-park?language=en' },
      { label: 'SERNAC · Derechos en estacionamientos', url: 'https://www.sernac.cl/portal/618/w3-propertyvalue-8062.html' },
    ],
    faq: [
      {
        question: '¿Cuánto cuesta el estacionamiento del aeropuerto de Santiago por minuto?',
        answer:
          'La tarifa base corporativa de Nuevo Pudahuel, vigente desde el 1 de febrero de 2025, es de $49,50 por minuto en el estacionamiento Expreso y $21,46 por minuto en Pehuén y Patagua. Cada día se cobra como máximo el equivalente a 10 horas.',
      },
      {
        question: '¿Cuánto cuesta dejar el auto 7 días en el aeropuerto?',
        answer:
          'Con la grilla del simulador oficial publicada hasta el 31 de diciembre de 2026, siete días cuestan $47.600 en Pehuén, $94.954 en Patagua y $235.494 en Expreso. Con la tarifa base por minuto, siete días en Pehuén suman unos $90.100.',
      },
      {
        question: '¿Los primeros minutos del estacionamiento son gratis?',
        answer:
          'Sí. Los primeros 10 minutos no se cobran. Si te quedas más, se cobran todos los minutos desde la entrada, no solo los que pasaron de 10.',
      },
      {
        question: '¿Cuánto cobran si pierdo el ticket del estacionamiento?',
        answer:
          'Si pierdes el ticket, se cobra el equivalente a 10 horas por cada día de estadía, que es el tope diario. Guarda el ticket en la billetera y no en el auto.',
      },
      {
        question: '¿Cambia la tarifa del estacionamiento en 2027?',
        answer:
          'La tarifa base se reajusta por IPC cada 1 de febrero, así que es probable que suba en febrero de 2027. A la fecha de esta revisión, la concesionaria no había publicado la grilla para 2027.',
      },
    ],
    content: `
<p>Dejar el auto en el aeropuerto de Santiago es cómodo, pero el precio cambia mucho según el estacionamiento que elijas y los días que te quedes. La concesionaria Nuevo Pudahuel cobra por minuto, con un tope por día, y tiene tres zonas: <strong>Expreso</strong>, la más cercana al terminal, y <strong>Patagua</strong> y <strong>Pehuén</strong>, de larga estadía. Esta nota explica las dos tablas que publica la concesionaria, calcula ejemplos para viajes de 3 y 7 días y compara con otras formas de llegar al aeropuerto.</p>

<div class="callout callout--info"><span class="callout__icon" aria-hidden="true">i</span><div class="callout__body"><p><strong>Respuesta corta:</strong> la tarifa base es <strong>$49,50 por minuto en Expreso</strong> y <strong>$21,46 en Pehuén y Patagua</strong>, con tope diario de 10 horas. Con la grilla promocional del simulador vigente hasta el 31-12-2026, <strong>7 días en Pehuén cuestan $47.600</strong>.</p></div></div>

<h2>Las dos tablas de precios del aeropuerto</h2>
<p>Nuevo Pudahuel publica dos referencias distintas, y conviene no confundirlas. La primera es la <strong>tarifa base por minuto</strong>, que aparece en su ${ext('página de tarifas corporativas', 'https://www.nuevopudahuel.cl/tarifas-corporativas?language=es')}. Rige desde el 1 de febrero de 2025, se reajusta por IPC cada 1 de febrero y tiene un tope diario equivalente a 10 horas.</p>
<div class="table-responsive"><table>
<thead><tr><th>Estacionamiento</th><th>Tarifa base por minuto</th><th>Tope por día (10 horas)</th></tr></thead>
<tbody>
<tr><td>Expreso</td><td>$49,50</td><td>$29.700</td></tr>
<tr><td>Pehuén</td><td>$21,46</td><td>$12.876</td></tr>
<tr><td>Patagua</td><td>$21,46</td><td>$12.876</td></tr>
</tbody>
</table></div>
<p>La segunda es la <strong>grilla del simulador</strong> de la ${ext('página de estacionamiento', 'https://www.nuevopudahuel.cl/estacionamiento')}, publicada como vigente hasta el 31 de diciembre de 2026. Usa un precio por minuto distinto y topes que bajan a partir del segundo día, lo que la hace más barata para estadías largas en Pehuén y Patagua.</p>
<div class="table-responsive"><table>
<thead><tr><th>Estacionamiento</th><th>Por minuto</th><th>Tope día 1</th><th>Tope días siguientes</th></tr></thead>
<tbody>
<tr><td>Expreso</td><td>$68</td><td>$40.998</td><td>Día 2: $20.400; días 3 a 5: $30.700; desde el día 6: $40.998</td></tr>
<tr><td>Patagua</td><td>$50</td><td>$29.754</td><td>Días 2 y 3: $6.000; desde el día 4: $13.300</td></tr>
<tr><td>Pehuén</td><td>$22</td><td>$13.000</td><td>Días 2 a 5: $6.200; desde el día 6: $4.900</td></tr>
</tbody>
</table></div>
<p>Qué tabla te cobran depende de cómo pagues y de las condiciones vigentes el día que salgas. Antes del viaje, revisa el simulador oficial con tus fechas: es la forma más segura de conocer el monto.</p>

<h2>Ejemplos: cuánto pagas por 4 horas, 3 días y 7 días</h2>
<p>Con la tarifa base por minuto, redondeando a la centena:</p>
<div class="table-responsive"><table>
<thead><tr><th>Estadía</th><th>Expreso ($49,50/min)</th><th>Pehuén o Patagua ($21,46/min)</th></tr></thead>
<tbody>
<tr><td>30 minutos (ir a buscar a alguien)</td><td>$1.500</td><td>$600</td></tr>
<tr><td>4 horas</td><td>$11.900</td><td>$5.200</td></tr>
<tr><td>1 día</td><td>$29.700</td><td>$12.900</td></tr>
<tr><td>3 días</td><td>$89.100</td><td>$38.600</td></tr>
<tr><td>7 días</td><td>$207.900</td><td>$90.100</td></tr>
</tbody>
</table></div>
<p>Con la grilla del simulador vigente hasta el 31-12-2026:</p>
<div class="table-responsive"><table>
<thead><tr><th>Estadía</th><th>Expreso</th><th>Patagua</th><th>Pehuén</th></tr></thead>
<tbody>
<tr><td>3 días</td><td>$92.098</td><td>$41.754</td><td>$25.400</td></tr>
<tr><td>7 días</td><td>$235.494</td><td>$94.954</td><td>$47.600</td></tr>
</tbody>
</table></div>
<div class="numeric-example"><p><strong>Cómo se llega a los $47.600 de Pehuén por 7 días:</strong> día 1 con tope de $13.000, más cuatro días a $6.200 (días 2 a 5) que suman $24.800, más dos días a $4.900 (días 6 y 7) que suman $9.800. Total: $13.000 + $24.800 + $9.800 = <strong>$47.600</strong>.</p>
<p><strong>Y los $90.100 con tarifa base:</strong> 7 días x 600 minutos x $21,46 = $90.132, redondeado a $90.100.</p></div>
<p>Para tu caso exacto, con la hora de entrada y de salida, usa la <a href="/calculadoras/calculadora-estacionamiento-aeropuerto-santiago">calculadora de estacionamiento del aeropuerto de Santiago</a>, que aplica los topes por día.</p>

<h2>Reglas que cambian el monto final</h2>
<ul>
<li><strong>Los primeros 10 minutos son gratis.</strong> Si pasas de 10 minutos, se cobran todos los minutos desde la entrada.</li>
<li><strong>El tope es por día de estadía.</strong> Un día completo nunca cuesta más que 10 horas de la tarifa de esa zona.</li>
<li><strong>Si pierdes el ticket,</strong> se cobra el equivalente a 10 horas por cada día de estadía.</li>
<li><strong>El reajuste es cada 1 de febrero.</strong> Si sales en enero y vuelves en febrero de 2027, la tarifa puede cambiar en medio del viaje.</li>
<li><strong>La zona importa más que los días.</strong> Una semana en Expreso cuesta más de cuatro veces lo que cuesta en Pehuén con la grilla del simulador.</li>
</ul>

<h2>Expreso, Patagua o Pehuén: cuál elegir</h2>
<p><strong>Expreso</strong> está frente al terminal y sirve para estadías cortas: ir a dejar o buscar a alguien, o un viaje de un día. Para viajes de varios días es la opción más cara.</p>
<p><strong>Pehuén</strong> es la zona de larga estadía más económica. Está más lejos del terminal, así que conviene sumar minutos al tiempo de llegada y revisar en el sitio de la concesionaria cómo se conecta con el edificio.</p>
<p><strong>Patagua</strong> queda entre ambas en precio. Con la grilla del simulador, para tres días cuesta $41.754, frente a $25.400 de Pehuén.</p>
<p>Si el viaje dura más de un día, Pehuén casi siempre gana. La diferencia con Expreso en una semana alcanza para pagar el equipaje de cabina de toda la familia en una aerolínea de bajo costo; revisa nuestra nota sobre <a href="/blog/equipaje-de-mano-jetsmart-sky-2027-medidas-precios">equipaje de JetSMART y SKY</a>.</p>

<h2>Alternativas al estacionamiento del aeropuerto</h2>
<p>Dejar el auto no siempre es la opción más barata. Antes de decidir, compara con estas alternativas:</p>
<div class="table-responsive"><table>
<thead><tr><th>Alternativa</th><th>Cuándo conviene</th><th>Qué considerar</th></tr></thead>
<tbody>
<tr><td>Estacionamientos privados cercanos con traslado</td><td>Viajes de una semana o más</td><td>Precios de referencia de terceros entre $4.500 y $20.000 por día; revisa seguro, horarios del traslado y reseñas</td></tr>
<tr><td>Bus al aeropuerto</td><td>Viajeros con poco equipaje desde el centro o comunas con terminal</td><td>Revisa la tarifa vigente y la frecuencia de madrugada</td></tr>
<tr><td>Transfer compartido o exclusivo</td><td>Familias que salen de madrugada</td><td>Cotiza ida y vuelta, el valor cambia por comuna</td></tr>
<tr><td>Taxi o aplicación</td><td>Viajes cortos o cuando alguien te puede buscar a la vuelta</td><td>Calcula el costo de ida y vuelta, no solo de ida</td></tr>
</tbody>
</table></div>
<p>La regla práctica es comparar el costo del estacionamiento con el de dos traslados, ida y vuelta. Si el viaje dura tres días y vives cerca del aeropuerto, el estacionamiento de larga estadía suele ganar. Si dura dos semanas y vives lejos, un estacionamiento privado o un transfer pueden salir más baratos.</p>

<h2>Ejemplo: familia que viaja una semana a Brasil</h2>
<div class="numeric-example"><p><strong>Caso:</strong> una familia de Maipú vuela a Florianópolis por siete días y quiere decidir entre dejar el auto o pedir traslados.</p>
<ul>
<li>Pehuén, 7 días con la grilla del simulador: <strong>$47.600</strong>.</li>
<li>Pehuén, 7 días con tarifa base: <strong>$90.100</strong>.</li>
<li>Expreso, 7 días con la grilla del simulador: <strong>$235.494</strong>.</li>
</ul>
<p>Para comparar, la familia debe cotizar el valor de un traslado de ida y otro de vuelta para cuatro personas con maletas. Si la suma de ambos es mayor que el estacionamiento de Pehuén, conviene dejar el auto; además suman la bencina del trayecto, que puedes estimar con la <a href="/calculadoras/calculadora-costo-viaje">calculadora de costo de viaje</a>.</p></div>

<h2>Consejos para pagar menos</h2>
<ol class="steps">
<li><strong>Simula antes de salir.</strong> El simulador oficial muestra el monto con tus fechas y la zona elegida.</li>
<li><strong>Elige larga estadía si te quedas más de un día.</strong> Pehuén o Patagua cuestan menos de la mitad que Expreso.</li>
<li><strong>Suma tiempo si usas larga estadía.</strong> Unos 15 a 20 minutos extra para llegar al terminal evitan correr al embarque.</li>
<li><strong>Fotografía el ticket y el lugar donde estacionaste.</strong> Así evitas el cobro por ticket perdido y encuentras el auto a la vuelta.</li>
<li><strong>Revisa el reajuste de febrero.</strong> Si viajas en febrero o marzo de 2027, confirma la tarifa vigente ese mes.</li>
</ol>
<p>Si algo falla con el cobro o el auto sufre daños, guarda el ticket y la boleta. El ${ext('SERNAC', 'https://www.sernac.cl/portal/618/w3-propertyvalue-8062.html')} orienta sobre los derechos de los consumidores en estacionamientos, y la Ley 20.967 obliga a los estacionamientos a responder por los daños y robos dentro de sus recintos.</p>

<h2>Cuánto podría subir con el reajuste de febrero de 2027</h2>
<p>La tarifa base se reajusta por IPC cada 1 de febrero. La concesionaria no había publicado el valor para 2027 al cierre de esta nota, pero se puede estimar el orden de magnitud con un supuesto. Si el IPC acumulado fuera de 3,5%, el minuto en Expreso pasaría de $49,50 a cerca de $51,23 y el de Pehuén y Patagua, de $21,46 a cerca de $22,21.</p>
<div class="numeric-example"><p><strong>Efecto en una semana en Pehuén con tarifa base:</strong> 7 días x 600 minutos x $22,21 = unos <strong>$93.300</strong>, frente a los $90.100 actuales. La diferencia es de unos $3.200.</p>
<p>El 3,5% es solo un supuesto para ilustrar; el reajuste real depende del IPC que publique el INE.</p></div>
<p>Si sales en enero y vuelves en febrero, pregunta en la caja qué tarifa se aplica a los días posteriores al reajuste. La calculadora del sitio usa los valores publicados y se actualiza cuando la concesionaria informa la nueva tarifa.</p>

<h2>Checklist el día del viaje</h2>
<ul>
<li>Revisa en el simulador oficial el monto estimado para tus fechas y zona.</li>
<li>Saca una foto del ticket de entrada y del número del sector donde quedó el auto.</li>
<li>Deja el ticket en la billetera, no en la guantera.</li>
<li>No dejes objetos de valor a la vista dentro del auto.</li>
<li>Al volver, paga en la caja o en los tótems antes de ir al auto, y guarda la boleta.</li>
</ul>

<h2>Ir a buscar a alguien al aeropuerto</h2>
<p>Para recoger a un pasajero, la diferencia entre zonas pesa menos. Con la tarifa base, 30 minutos en Expreso cuestan unos $1.500; si te quedas una hora, unos $3.000. Si el vuelo viene atrasado, puede convenir esperar en una zona de larga estadía, más barata por minuto, y acercarse cuando el pasajero ya tenga sus maletas.</p>

<p>Para profundizar en documentos, presupuesto y dinero de un viaje fuera de Chile, revisa nuestra <a href="/guias/viajar-a-brasil-desde-chile-2027-requisitos-presupuesto">guía para viajar a Brasil desde Chile en 2027</a>.</p>`,
  },

  // ============================================
  // ARTÍCULO 5: Días de vacaciones legales y feriado progresivo 2027
  // ============================================
  {
    slug: 'dias-de-vacaciones-legales-progresivas-chile-2027',
    title: 'Días de vacaciones legales en Chile 2027: 15 días hábiles, feriado progresivo y cómo calcularlos',
    seoTitle: 'Vacaciones legales y progresivas en Chile 2027',
    description:
      'Cuántos días de vacaciones te corresponden en Chile: 15 días hábiles, 20 en zonas extremas, feriado progresivo tras 10 años y vacaciones proporcionales.',
    date: FECHA,
    updatedAt: FECHA,
    category: 'laboral',
    readingTime: 9,
    keywords: [
      'dias de vacaciones legales chile',
      'vacaciones progresivas',
      'feriado progresivo',
      'cuantos dias de vacaciones me corresponden',
      'vacaciones proporcionales',
      'feriado legal chile 2027',
    ],
    relatedCalculators: [
      'calculadora-vacaciones-proporcionales',
      'calculadora-feriado-progresivo',
      'calculadora-finiquito',
    ],
    relatedGuia: 'vacaciones-feriado-legal-chile',
    disclaimerOrganismo: 'la Dirección del Trabajo',
    sources: [
      { label: 'BCN · Código del Trabajo, arts. 67 a 76', url: 'https://www.bcn.cl/leychile/navegar?idNorma=207436' },
      { label: 'DT · ¿En qué consiste el derecho al feriado progresivo?', url: 'https://www.dt.gob.cl/portal/1628/w3-article-60194.html' },
      { label: 'DT · Cálculo del feriado proporcional', url: 'https://dt.gob.cl/portal/1628/w3-article-60200.html' },
      { label: 'DT · Ord. 2694/34 (arts. 67 a 70 del Código del Trabajo)', url: 'https://www.dt.gob.cl/legislacion/1624/w3-article-103605.html' },
      { label: 'DT · Ord. 2802/145 (acumulación, fraccionamiento y sábado inhábil)', url: 'https://dt.gob.cl/legislacion/1624/w3-article-88844.html' },
    ],
    faq: [
      {
        question: '¿Cuántos días de vacaciones me corresponden en Chile?',
        answer:
          'Después de un año de trabajo te corresponden 15 días hábiles de feriado anual con sueldo completo. En las regiones de Magallanes y Aysén y en la provincia de Palena son 20 días hábiles. El sábado no se cuenta como día hábil para las vacaciones.',
      },
      {
        question: '¿Qué es el feriado progresivo?',
        answer:
          'Es un día adicional de vacaciones por cada tres años nuevos trabajados, una vez cumplidos 10 años de trabajo. Se pueden sumar hasta 10 años trabajados con empleadores anteriores, si los acreditas. Con 16 años en la misma empresa tienes 2 días extra: 17 días hábiles.',
      },
      {
        question: '¿El sábado cuenta como día de vacaciones?',
        answer:
          'No. Para el feriado legal el sábado es inhábil, igual que el domingo y los feriados. Si sales de vacaciones un lunes y tomas 15 días hábiles, vuelves después de tres semanas completas.',
      },
      {
        question: '¿Se pueden pagar las vacaciones en dinero?',
        answer:
          'Solo cuando termina el contrato. Mientras la relación laboral sigue, el feriado no se puede compensar en dinero. Al terminar, se pagan los días pendientes y el feriado proporcional del período en curso.',
      },
      {
        question: '¿Puedo acumular vacaciones?',
        answer:
          'Sí, hasta dos períodos consecutivos, de común acuerdo con el empleador. Si ya tienes dos períodos acumulados, el empleador debe otorgarte al menos el primero antes de que completes el año que te daría un tercero.',
      },
    ],
    content: `
<p>Enero y febrero concentran las vacaciones en Chile, y con ellas vuelven las mismas preguntas: cuántos días corresponden, si el sábado cuenta, qué pasa después de 10 años de trabajo y cuánto se paga si el contrato termina antes de completar el año. Las reglas están en los artículos 67 a 76 del ${ext('Código del Trabajo', 'https://www.bcn.cl/leychile/navegar?idNorma=207436')} y la Dirección del Trabajo las interpreta en sus dictámenes. Esta nota las resume con ejemplos para 2027.</p>

<div class="callout callout--info"><span class="callout__icon" aria-hidden="true">i</span><div class="callout__body"><p><strong>Respuesta corta:</strong> son <strong>15 días hábiles</strong> por año trabajado (<strong>20</strong> en Magallanes, Aysén y Palena), el sábado no cuenta, y desde los 10 años de trabajo se suma <strong>un día por cada tres años nuevos</strong>. Al terminar el contrato se paga el <strong>feriado proporcional</strong>: 1,25 días hábiles por mes trabajado.</p></div></div>

<h2>Cuántos días de vacaciones te corresponden</h2>
<p>El artículo 67 establece que todo trabajador con más de un año de servicio tiene derecho a un feriado anual de <strong>15 días hábiles</strong> con remuneración íntegra. En la Región de Magallanes, la Región de Aysén y la Provincia de Palena son <strong>20 días hábiles</strong>. El derecho se gana al cumplir cada año de contrato, contado desde la fecha de ingreso, no por año calendario.</p>
<div class="table-responsive"><table>
<thead><tr><th>Situación</th><th>Días de feriado</th><th>Base legal</th></tr></thead>
<tbody>
<tr><td>Trabajador con más de un año de servicio</td><td>15 días hábiles</td><td>Art. 67</td></tr>
<tr><td>Trabajador en Magallanes, Aysén o Provincia de Palena</td><td>20 días hábiles</td><td>Art. 67</td></tr>
<tr><td>Con 10 años de trabajo o más</td><td>1 día extra por cada 3 años nuevos</td><td>Art. 68</td></tr>
<tr><td>Contrato que termina antes del año</td><td>Feriado proporcional en dinero</td><td>Art. 73</td></tr>
</tbody>
</table></div>

<h2>El sábado no cuenta: cómo se cuentan los días hábiles</h2>
<p>Según el artículo 69, para efectos del feriado el sábado se considera siempre inhábil. Por eso 15 días hábiles equivalen a tres semanas de lunes a viernes: si sales un lunes, vuelves el lunes de la cuarta semana. Los feriados que caen en medio de las vacaciones tampoco se cuentan, lo que alarga el descanso.</p>
<div class="numeric-example"><p><strong>Ejemplo con un feriado:</strong> si tus vacaciones de 15 días hábiles incluyen un feriado que cae de lunes a viernes, ese día no se descuenta y vuelves un día hábil más tarde. En 2027, por ejemplo, el Viernes Santo es el 26 de marzo; si estás de vacaciones esa semana, ese viernes no se descuenta de tus 15 días.</p></div>
<p>Para ver qué feriados caen en tus fechas, revisa la <a href="/guias/feriados-chile-2027">guía de feriados de Chile 2027</a> o el contador del <a href="/proximo-feriado">próximo feriado</a>.</p>

<h2>Feriado progresivo: los días extra después de 10 años</h2>
<p>El artículo 68 agrega un día de feriado por cada tres años nuevos trabajados, una vez que acumulas 10 años de trabajo, para uno o más empleadores, continuos o no. La Dirección del Trabajo lo explica en su ficha sobre el ${ext('feriado progresivo', 'https://www.dt.gob.cl/portal/1628/w3-article-60194.html')}. Hay dos reglas clave:</p>
<ul>
<li><strong>Solo se pueden hacer valer hasta 10 años trabajados con empleadores anteriores.</strong> Si trabajaste 15 años en otras empresas, solo cuentan 10.</li>
<li><strong>Los años con empleadores anteriores hay que acreditarlos</strong>, por ejemplo con el certificado de cotizaciones de la AFP o con contratos y finiquitos.</li>
</ul>
<p>La forma práctica de calcularlo es sumar los años en la empresa actual y los años anteriores (con un máximo de 10), restar 10 y dividir por 3, sin decimales.</p>
<div class="table-responsive"><table>
<thead><tr><th>Años en la empresa actual</th><th>Años con empleadores anteriores</th><th>Días progresivos</th><th>Total de vacaciones</th></tr></thead>
<tbody>
<tr><td>12</td><td>0</td><td>0</td><td>15 días hábiles</td></tr>
<tr><td>16</td><td>0</td><td>2</td><td>17 días hábiles</td></tr>
<tr><td>8</td><td>10</td><td>2</td><td>17 días hábiles</td></tr>
<tr><td>22</td><td>4</td><td>5</td><td>20 días hábiles</td></tr>
<tr><td>25</td><td>0</td><td>5</td><td>20 días hábiles</td></tr>
<tr><td>30</td><td>2</td><td>7</td><td>22 días hábiles</td></tr>
</tbody>
</table></div>
<div class="numeric-example"><p><strong>Cómo se llega a los 5 días del caso de 22 + 4 años:</strong> 22 años en la empresa actual más 4 años anteriores suman 26. Restando los 10 años que activan el derecho quedan 16. Dividido por 3 da 5,33, y sin decimales son <strong>5 días extra</strong>: 15 + 5 = 20 días hábiles.</p></div>
<p>Puedes hacer la cuenta con tus años exactos en la <a href="/calculadoras/calculadora-feriado-progresivo">calculadora de feriado progresivo</a>.</p>

<h2>Fraccionar y acumular vacaciones</h2>
<p>El artículo 70 dice que el feriado debe ser continuo, pero permite fraccionar lo que excede de 10 días hábiles de común acuerdo. En la práctica, puedes tomar 10 días seguidos en verano y dejar los otros 5 para invierno o Fiestas Patrias.</p>
<p>También se puede <strong>acumular hasta dos períodos consecutivos</strong>, de común acuerdo. Si ya tienes dos períodos acumulados, el empleador debe darte al menos el primero antes de que completes el año que te daría un tercero. La DT trata estas reglas en su ${ext('Ord. 2802/145', 'https://dt.gob.cl/legislacion/1624/w3-article-88844.html')}.</p>
<ul>
<li><strong>Fraccionamiento:</strong> al menos 10 días hábiles continuos; el resto, en partes acordadas.</li>
<li><strong>Acumulación:</strong> máximo dos períodos.</li>
<li><strong>Vacaciones colectivas:</strong> según el artículo 76, el empleador puede cerrar la empresa o una sección por al menos 15 días hábiles y dar vacaciones a todos, incluso a quienes no cumplen el año.</li>
</ul>

<h2>Cuánto se paga durante las vacaciones</h2>
<p>Según el artículo 71, durante el feriado se recibe la <strong>remuneración íntegra</strong>. Si tu sueldo es fijo, recibes lo mismo que cualquier mes. Si tienes una parte variable, como comisiones, esa parte se calcula con el promedio de lo que ganaste en los últimos tres meses trabajados.</p>
<p>Las vacaciones no se pueden cambiar por dinero mientras sigues trabajando. El artículo 73 solo permite pagarlas cuando el contrato termina.</p>

<h2>Vacaciones proporcionales cuando termina el contrato</h2>
<p>Si el contrato termina antes de completar un nuevo año, se paga el <strong>feriado proporcional</strong>: la parte del feriado que alcanzaste a ganar en el período incompleto. Se calcula a razón de <strong>1,25 días hábiles por cada mes trabajado</strong>, que es 15 dividido por 12. Luego esos días hábiles se transforman en días corridos, contando desde el día siguiente al término del contrato y sumando sábados, domingos y feriados, como explica la DT en su ficha sobre el ${ext('cálculo del feriado proporcional', 'https://dt.gob.cl/portal/1628/w3-article-60200.html')}.</p>
<div class="numeric-example"><p><strong>Caso:</strong> una persona con sueldo de $900.000 deja la empresa 7 meses después de su último aniversario de contrato.</p>
<ul>
<li>Días hábiles proporcionales: 7 x 1,25 = <strong>8,75 días hábiles</strong>.</li>
<li>Al pasarlos a días corridos se suman los sábados, domingos y feriados que caen en ese tramo. En un tramo sin feriados, 8,75 días hábiles equivalen a unos 12,75 días corridos.</li>
<li>Valor diario: $900.000 / 30 = $30.000.</li>
<li>Compensación aproximada: 12,75 x $30.000 = <strong>$382.500</strong>.</li>
</ul>
<p>El número exacto de días corridos depende de la fecha de término y de los feriados que caigan después, por eso conviene hacer el cálculo con las fechas reales.</p></div>
<p>Calcula tu caso con la <a href="/calculadoras/calculadora-vacaciones-proporcionales">calculadora de vacaciones proporcionales</a>. Si además vas a recibir indemnización, la <a href="/calculadoras/calculadora-finiquito">calculadora de finiquito</a> suma todos los conceptos.</p>

<h2>Casos especiales: jornada parcial, plazo fijo y docentes</h2>
<p><strong>Jornada parcial.</strong> Quienes trabajan media jornada o pocos días a la semana tienen los mismos 15 días hábiles de feriado. La jornada reducida no reduce los días de vacaciones, aunque sí el monto que se paga, porque la remuneración es proporcional a las horas.</p>
<p><strong>Contratos a plazo fijo renovados.</strong> Si el contrato se renueva sin interrupción, la antigüedad sigue corriendo y el año de servicio se completa igual. Si hubo finiquito entre un contrato y otro, al término de cada contrato se paga el feriado proporcional.</p>
<p><strong>Trabajadores con turnos que incluyen el sábado.</strong> Aunque trabajes los sábados, para el feriado el sábado sigue siendo inhábil. Es una regla general del artículo 69 y no depende de la distribución de tu jornada.</p>
<p><strong>Docentes de establecimientos educacionales.</strong> El artículo 75 del Código del Trabajo establece que su feriado corresponde al período de interrupción de las actividades escolares de verano, con las excepciones que fija la ley. Por eso los profesores toman sus vacaciones en enero y febrero, durante las vacaciones escolares.</p>

<h2>Cómo pedir las vacaciones paso a paso</h2>
<ol class="steps">
<li><strong>Revisa cuántos días tienes.</strong> Muchas empresas muestran el saldo en la liquidación o en su sistema de recursos humanos.</li>
<li><strong>Calcula si te corresponden días progresivos.</strong> Si tienes 10 años de trabajo o más, reúne el certificado de cotizaciones de la AFP para acreditar los años anteriores.</li>
<li><strong>Pide las fechas por escrito</strong> con anticipación, sobre todo para enero y febrero, cuando más personas las solicitan.</li>
<li><strong>Acuerda el fraccionamiento</strong> si no quieres tomar los 15 días seguidos. Al menos 10 deben ser continuos.</li>
<li><strong>Guarda el comprobante</strong> firmado de las fechas aprobadas.</li>
</ol>
<p>Si el empleador no otorga el feriado o no reconoce los días progresivos, puedes consultar o reclamar en la Dirección del Trabajo. Lleva tu contrato, las últimas liquidaciones y, si reclamas por el progresivo, el certificado de cotizaciones que acredita los años con empleadores anteriores. Una comunicación escrita con la fecha en que pediste las vacaciones también sirve como respaldo.</p>
<p>Planificar con tiempo ayuda a ambos lados. Para la empresa, saber en noviembre o diciembre quién sale en enero y febrero permite organizar los turnos; para el trabajador, asegura las fechas que necesita, por ejemplo para coincidir con las vacaciones escolares de los hijos.</p>

<h2>Errores comunes al calcular vacaciones</h2>
<ul>
<li><strong>Contar el sábado como día de vacaciones.</strong> El sábado es inhábil para el feriado, aunque trabajes ese día.</li>
<li><strong>Creer que el progresivo parte a los 10 años en la empresa actual.</strong> Se pueden sumar hasta 10 años con empleadores anteriores.</li>
<li><strong>Olvidar los feriados.</strong> Un feriado en medio de tus vacaciones no se descuenta.</li>
<li><strong>Calcular el proporcional en días hábiles y pagarlo así.</strong> Los días hábiles se transforman en corridos antes de multiplicarlos por el valor diario.</li>
</ul>

<p>Para profundizar en el cálculo del feriado legal, el progresivo y el proporcional con más ejemplos, revisa nuestra <a href="/guias/vacaciones-feriado-legal-chile">guía de vacaciones progresivas y feriado legal en Chile</a>. Si estás planificando dónde ir, la <a href="/guias/vacaciones-en-chile-2027-destinos-playas-presupuesto">guía de vacaciones en Chile 2027</a> reúne destinos y presupuestos.</p>`,
  },

  // ============================================
  // ARTÍCULO 6: Impuesto verde a autos nuevos 2027
  // ============================================
  {
    slug: 'impuesto-verde-autos-nuevos-chile-2027-como-calcular',
    title: 'Impuesto verde a autos nuevos en Chile 2027: fórmula, ejemplos en pesos y cómo revisar la patente',
    seoTitle: 'Impuesto verde autos nuevos 2027: cómo calcularlo',
    description:
      'Cómo calcular el impuesto verde de un auto nuevo en Chile: fórmula del SII, ejemplos en pesos con la UTM de diciembre 2026, exenciones y revisar patente.',
    date: FECHA,
    updatedAt: FECHA,
    category: 'vehiculos',
    readingTime: 9,
    keywords: [
      'impuesto verde',
      'impuesto verde autos nuevos',
      'como calcular impuesto verde',
      'revisar patente de auto',
      'impuesto verde sii',
      'certificado de anotaciones vigentes',
    ],
    relatedCalculators: [
      'calculadora-impuesto-verde-autos',
      'calculadora-permiso-circulacion',
      'calculadora-transferencia-auto-usado',
      'auto-electrico-vs-bencina',
    ],
    relatedGuia: 'vehiculos-chile-permiso-multas',
    disclaimerOrganismo: 'el Servicio de Impuestos Internos y la Tesorería General de la República',
    sources: [
      { label: 'SII · Impuesto verde a vehículos', url: 'https://www.sii.cl/portales/reforma_tributaria/impuestoverde.html' },
      { label: 'ChileAtiende · Certificado de anotaciones vigentes de vehículos', url: 'https://www.chileatiende.gob.cl/fichas/3370' },
      { label: 'ChileAtiende · Certificado de multas de tránsito no pagadas', url: 'https://www.chileatiende.gob.cl/fichas/3439-certificado-de-multas-de-transito-no-pagadas' },
      { label: 'ChileAtiende · Consultar el estado de la revisión técnica', url: 'https://www.chileatiende.gob.cl/fichas/86124-consultar-el-estado-de-la-revision-tecnica-de-un-vehiculo-motorizado' },
      { label: 'ChileAtiende · Permiso de circulación', url: 'https://www.chileatiende.gob.cl/fichas/9611-permiso-de-circulacion' },
    ],
    faq: [
      {
        question: '¿Cómo se calcula el impuesto verde?',
        answer:
          'Con la fórmula del SII: impuesto en UTM = [(35 ÷ rendimiento urbano en km/l) + (120 × emisiones de NOx en g/km)] × (precio de venta con IVA × 0,00000006). El resultado en UTM se multiplica por el valor de la UTM del mes de pago.',
      },
      {
        question: '¿Cuánto es el impuesto verde de un auto de $15 millones?',
        answer:
          'Depende del rendimiento y de las emisiones. Con el ejemplo del SII, un auto de $15.000.000, 15 km/l de rendimiento urbano y 0,04 g/km de NOx paga 6,42 UTM. Con la UTM de diciembre de 2026 ($72.802), son $467.389.',
      },
      {
        question: '¿Los autos eléctricos pagan impuesto verde?',
        answer:
          'No. Los vehículos eléctricos están exentos. También están exentos, entre otros, los vehículos de más de 9 asientos y las camionetas de hasta 2.000 kg de carga útil que entran al activo fijo de contribuyentes de IVA. Los taxis pagan y luego pueden pedir la devolución.',
      },
      {
        question: '¿Los autos usados pagan impuesto verde?',
        answer:
          'No. El impuesto verde se paga una sola vez, antes de la primera inscripción del vehículo nuevo en el Registro de Vehículos Motorizados. Al comprar un usado pagas el impuesto a la transferencia, no el impuesto verde.',
      },
      {
        question: '¿Cómo revisar la patente de un auto antes de comprarlo?',
        answer:
          'Pide el certificado de anotaciones vigentes al Registro Civil con ClaveÚnica, que cuesta $1.560, para ver dueño, prendas y prohibiciones. Revisa también las multas impagas, la revisión técnica y el permiso de circulación con la patente.',
      },
    ],
    content: `
<p>Quien compra un auto nuevo en Chile paga, además del precio, un impuesto que muchas veces aparece desglosado en la cotización y otras veces va incluido sin explicación: el <strong>impuesto verde</strong>. Se paga una sola vez, antes de la primera inscripción, y su monto depende del precio, del rendimiento de combustible y de las emisiones de óxidos de nitrógeno (NOx) del modelo. Esta nota explica la fórmula oficial del ${ext('SII', 'https://www.sii.cl/portales/reforma_tributaria/impuestoverde.html')}, calcula ejemplos en pesos y cierra con lo que hay que revisar de la patente antes de comprar un auto, nuevo o usado.</p>

<div class="callout callout--info"><span class="callout__icon" aria-hidden="true">i</span><div class="callout__body"><p><strong>Respuesta corta:</strong> impuesto en UTM = <strong>[(35 ÷ rendimiento urbano km/l) + (120 × NOx g/km)] × (precio con IVA × 0,00000006)</strong>. Un auto de $15.000.000 con 15 km/l y 0,04 g/km paga 6,42 UTM: <strong>$467.389</strong> con la UTM de diciembre de 2026.</p></div></div>

<h2>Qué es el impuesto verde y quién lo paga</h2>
<p>El impuesto verde a los vehículos fue creado por el artículo 3 de la Ley 20.780 y grava la <strong>primera inscripción</strong> de vehículos motorizados nuevos, livianos y medianos, en el Registro de Vehículos Motorizados. Lo paga el comprador, aunque en la práctica la automotora lo gestiona y lo incluye en el precio final o lo muestra aparte en la cotización.</p>
<p>Se paga en la Tesorería General de la República antes de inscribir el vehículo, y el comprobante es requisito para obtener la patente. Los autos usados no lo vuelven a pagar: al comprar un usado se paga el impuesto a la transferencia, que es otra cosa.</p>

<h2>La fórmula del SII paso a paso</h2>
<p>La fórmula tiene dos partes que se suman y un factor que depende del precio:</p>
<p><strong>Impuesto (UTM) = [(35 ÷ rendimiento urbano en km/l) + (120 × NOx en g/km)] × (precio de venta con IVA × 0,00000006)</strong></p>
<ul>
<li><strong>Rendimiento urbano (km/l):</strong> el dato homologado del modelo. Mientras más kilómetros recorre por litro, menor es el primer término.</li>
<li><strong>NOx (g/km):</strong> las emisiones de óxidos de nitrógeno homologadas. Los motores diésel suelen tener valores más altos que los bencineros.</li>
<li><strong>Precio de venta con IVA:</strong> el precio del auto. Multiplicado por 0,00000006, define cuánto pesa la suma anterior.</li>
</ul>
<p>El resultado sale en UTM y se convierte a pesos con la UTM del mes en que se paga. En diciembre de 2026 la UTM es de <strong>$72.802</strong>.</p>
<div class="numeric-example"><p><strong>Ejemplo del SII paso a paso:</strong> auto de $15.000.000, rendimiento urbano de 15 km/l y NOx de 0,04 g/km.</p>
<ul>
<li>Primer término: 35 ÷ 15 = 2,3333.</li>
<li>Segundo término: 120 x 0,04 = 4,8.</li>
<li>Suma: 2,3333 + 4,8 = 7,1333.</li>
<li>Factor de precio: $15.000.000 x 0,00000006 = 0,9.</li>
<li>Impuesto: 7,1333 x 0,9 = <strong>6,42 UTM</strong>.</li>
<li>En pesos: 6,42 x $72.802 = <strong>$467.389</strong>.</li>
</ul></div>

<h2>Ejemplos con distintos tipos de auto</h2>
<p>Con la misma fórmula y la UTM de diciembre de 2026, estos son cuatro casos ilustrativos. Los datos de rendimiento y emisiones son ejemplos; usa los de la ficha de homologación del modelo que vas a comprar.</p>
<div class="table-responsive"><table>
<thead><tr><th>Tipo de auto</th><th>Precio con IVA</th><th>Rendimiento urbano</th><th>NOx</th><th>Impuesto (UTM)</th><th>Impuesto en pesos</th></tr></thead>
<tbody>
<tr><td>City car bencinero</td><td>$13.990.000</td><td>14,5 km/l</td><td>0,02 g/km</td><td>4,04</td><td>$294.171</td></tr>
<tr><td>SUV mediano bencinero</td><td>$24.990.000</td><td>11,2 km/l</td><td>0,03 g/km</td><td>10,08</td><td>$734.096</td></tr>
<tr><td>Híbrido</td><td>$29.990.000</td><td>20,5 km/l</td><td>0,01 g/km</td><td>5,23</td><td>$380.858</td></tr>
<tr><td>SUV diésel grande</td><td>$34.990.000</td><td>9,4 km/l</td><td>0,05 g/km</td><td>20,41</td><td>$1.486.130</td></tr>
</tbody>
</table></div>
<p>La tabla muestra por qué el impuesto no depende solo del precio. El híbrido cuesta $5 millones más que el SUV bencinero, pero paga casi la mitad de impuesto porque rinde casi el doble y emite menos NOx. El SUV diésel, con bajo rendimiento y más emisiones, paga cinco veces lo del city car.</p>
<p>Para calcular el impuesto de un modelo concreto, usa la <a href="/calculadoras/calculadora-impuesto-verde-autos">calculadora de impuesto verde para autos</a>. El SII también tiene un asistente en línea en su sitio.</p>

<h2>Quiénes están exentos</h2>
<p>Según el SII, no pagan impuesto verde, o pueden recuperarlo:</p>
<ul>
<li><strong>Vehículos eléctricos.</strong></li>
<li><strong>Vehículos de más de 9 asientos,</strong> incluido el conductor.</li>
<li><strong>Camionetas de hasta 2.000 kg de capacidad de carga útil</strong> que entran al activo fijo de contribuyentes afectos al IVA.</li>
<li><strong>Taxis:</strong> pagan al inscribirse y pueden pedir la devolución en la TGR si cumplen los requisitos.</li>
</ul>
<p>Si compras un eléctrico, no pagas este impuesto. Para comparar el costo total de uso frente a un auto a combustión, usa la calculadora de <a href="/calculadoras/auto-electrico-vs-bencina">auto eléctrico frente a bencina</a>.</p>

<h2>Cuánto pesa el impuesto verde sobre el precio</h2>
<p>Una forma útil de comparar modelos es mirar el impuesto como porcentaje del precio. En los cuatro ejemplos anteriores, el impuesto representa entre 1,27% y 4,25% del valor del auto:</p>
<div class="table-responsive"><table>
<thead><tr><th>Tipo de auto</th><th>Impuesto en pesos</th><th>Porcentaje del precio</th></tr></thead>
<tbody>
<tr><td>City car bencinero</td><td>$294.171</td><td>2,10%</td></tr>
<tr><td>SUV mediano bencinero</td><td>$734.096</td><td>2,94%</td></tr>
<tr><td>Híbrido</td><td>$380.858</td><td>1,27%</td></tr>
<tr><td>SUV diésel grande</td><td>$1.486.130</td><td>4,25%</td></tr>
</tbody>
</table></div>

<h2>Cómo cambia el impuesto si eliges otra versión</h2>
<p>Como la fórmula premia el rendimiento y castiga las emisiones, dos versiones del mismo precio pueden pagar montos muy distintos. Tomando el SUV mediano de $24.990.000 como base:</p>
<div class="numeric-example"><ul>
<li>Con 11,2 km/l y 0,03 g/km de NOx: 10,08 UTM, <strong>$734.096</strong>.</li>
<li>Si la versión rinde 15 km/l con el mismo NOx: 8,90 UTM, <strong>$647.679</strong>.</li>
<li>Si mantiene 11,2 km/l pero emite 0,01 g/km: 6,48 UTM, <strong>$472.114</strong>.</li>
<li>Con 15 km/l y 0,01 g/km: 5,30 UTM, <strong>$385.696</strong>.</li>
</ul>
<p>En este ejemplo, bajar las emisiones de NOx ahorra más que mejorar el rendimiento, porque el término de emisiones se multiplica por 120. Por eso los motores diésel, con más NOx, suelen pagar más que un bencinero del mismo precio.</p></div>
<p>Cuando compares dos autos parecidos, pide a la automotora el impuesto verde de cada versión. La diferencia puede pagar varios años de permiso de circulación.</p>

<h2>Cómo se paga y qué revisar en la cotización</h2>
<ol class="steps">
<li><strong>Pide la cotización con el impuesto verde desglosado.</strong> Así sabes cuánto del precio final es impuesto.</li>
<li><strong>Revisa el rendimiento y el NOx del modelo exacto.</strong> Versiones del mismo auto con distinto motor o transmisión pueden pagar montos diferentes.</li>
<li><strong>Confirma quién hace el pago en la TGR.</strong> Normalmente lo gestiona la automotora; pide el comprobante.</li>
<li><strong>Verifica la UTM del mes de pago.</strong> Si el pago se hace en enero de 2027, el monto en pesos usa la UTM de enero.</li>
<li><strong>Guarda el comprobante.</strong> Es requisito para la primera inscripción y para obtener la patente.</li>
</ol>
<p>Si compras un auto importado directamente, sin automotora, el trámite queda a tu cargo: debes calcular el impuesto con los datos de homologación del modelo, pagarlo en la TGR y presentar el comprobante al inscribir el vehículo en el Registro Civil. Un error en el rendimiento o en las emisiones informadas cambia el monto, así que conviene revisar los datos dos veces antes de pagar.</p>

<h2>Revisar la patente de un auto antes de comprarlo</h2>
<p>Ya sea un auto nuevo recién inscrito o un usado, la patente es la puerta de entrada a todos sus antecedentes. Estos son los cuatro chequeos básicos:</p>
<div class="table-responsive"><table>
<thead><tr><th>Qué revisar</th><th>Dónde</th><th>Para qué sirve</th></tr></thead>
<tbody>
<tr><td>Certificado de anotaciones vigentes</td><td>Registro Civil, con ClaveÚnica ($1.560)</td><td>Confirma el dueño actual, prendas, prohibiciones y embargos</td></tr>
<tr><td>Multas de tránsito impagas</td><td>${ext('Registro Civil, certificado por patente', 'https://www.chileatiende.gob.cl/fichas/3439-certificado-de-multas-de-transito-no-pagadas')}</td><td>Las multas impagas impiden renovar el permiso de circulación</td></tr>
<tr><td>Revisión técnica</td><td>${ext('Consulta en línea por patente', 'https://www.chileatiende.gob.cl/fichas/86124-consultar-el-estado-de-la-revision-tecnica-de-un-vehiculo-motorizado')}</td><td>Muestra si está vigente y cuándo vence</td></tr>
<tr><td>Permiso de circulación</td><td>Municipalidad donde se pagó</td><td>Indica si está al día y en qué comuna</td></tr>
</tbody>
</table></div>
<p>El ${ext('certificado de anotaciones vigentes', 'https://www.chileatiende.gob.cl/fichas/3370')} es el más importante para un usado: si el auto tiene una prenda o una prohibición de enajenar, la transferencia puede quedar bloqueada. Para un nuevo, sirve para confirmar que la inscripción quedó a tu nombre.</p>
<p>Para calcular cuánto pagarás de permiso de circulación cada año, revisa la página de <a href="/permiso-circulacion">permiso de circulación</a> o la <a href="/calculadoras/calculadora-permiso-circulacion">calculadora de permiso de circulación</a>. Si compras un usado, la <a href="/calculadoras/calculadora-transferencia-auto-usado">calculadora de transferencia de auto usado</a> estima el impuesto y los gastos de la transferencia.</p>

<h2>Compra de un usado: qué impuesto pagas en vez del verde</h2>
<p>Quien compra un auto usado no paga impuesto verde, porque ese impuesto ya lo pagó el primer dueño. Lo que se paga en la transferencia es el impuesto a la transferencia de vehículos, un impuesto municipal que equivale al 1,5% del mayor valor entre el precio de venta y la tasación fiscal del SII, más los derechos de inscripción en el Registro Civil. Es una cuenta distinta y mucho más baja que el impuesto verde de un auto nuevo del mismo valor.</p>
<p>Antes de cerrar la compra de un usado, revisa con la patente que no tenga prendas, prohibiciones ni multas impagas. Las multas siguen al vehículo y pueden impedirte renovar el permiso de circulación a tu nombre hasta que se paguen.</p>

<h2>Errores comunes con el impuesto verde</h2>
<ul>
<li><strong>Pensar que es anual.</strong> Se paga una sola vez, en la primera inscripción.</li>
<li><strong>Calcularlo con el rendimiento mixto o de carretera.</strong> La fórmula usa el rendimiento urbano homologado.</li>
<li><strong>Usar el precio sin IVA.</strong> La fórmula usa el precio de venta con IVA.</li>
<li><strong>Olvidar la UTM del mes.</strong> El mismo auto paga un monto distinto en pesos según el mes del pago.</li>
<li><strong>Confundirlo con el permiso de circulación.</strong> El permiso es anual y municipal; el impuesto verde es único y lo recauda la TGR.</li>
</ul>

<p>Para profundizar en permiso de circulación, revisión técnica, multas y los demás costos de tener auto en Chile, revisa nuestra <a href="/guias/vehiculos-chile-permiso-multas">guía de vehículos: permiso, revisión técnica y multas</a>.</p>`,
  },
];
