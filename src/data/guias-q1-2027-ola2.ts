// ============================================
// Q1 2027 — Ola 2: 4 guías pilar
// 1. viajar-a-brasil-desde-chile-2027-requisitos-presupuesto (finanzas)
// 2. vacaciones-en-chile-2027-destinos-playas-presupuesto (familia)
// 3. tag-chile-2027-pase-diario-multas-pago-rut (vehiculos)
// 4. afp-y-dicom-chile-2027-consultar-afiliacion-certificados (previsional)
// Fecha editorial: 2026-12-19. Datos verificados ese día en gov.br (MRE de
// Brasil), Minrel, MINSAL, Diario Oficial, Mineduc (Calendario Escolar 2027),
// pasastesintag.cl, Costanera Norte, BCN (Ley 18.290, Ley 21.547, Ley 19.628),
// Vespucio Sur, Superintendencia de Pensiones, CMF (REDEC) y ChileAtiende.
// Tipo de cambio de referencia: real brasileño a $177,63 (Banco Central de
// Chile, 18-12-2026). UTM de diciembre de 2026: $72.802. Los montos se
// escriben fijos porque cada uno está anclado a una fecha o documento citado;
// los presupuestos de viaje se rotulan como estimaciones.
// ============================================

import type { Guia } from './guias';

const PUBLISHED = '2026-12-19';
const UPDATED = '2026-12-19';

const ext = (label: string, url: string) =>
  `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;

export const GUIAS_Q1_2027_OLA2: Guia[] = [
  // ============================================
  // GUÍA 1: Viajar a Brasil desde Chile 2027
  // ============================================
  {
    slug: 'viajar-a-brasil-desde-chile-2027-requisitos-presupuesto',
    title: 'Viajar a Brasil desde Chile 2027: requisitos y presupuesto',
    intent:
      '¿Qué necesito para viajar a Brasil desde Chile en 2027: basta la cédula o se necesita pasaporte, qué piden a los menores, qué vacunas convienen y cuánto cuesta una semana en Río, Florianópolis o el Nordeste?',
    description:
      'Requisitos para viajar a Brasil desde Chile en 2027: cédula o pasaporte, menores, fiebre amarilla, seguro y presupuesto en pesos para Río y Florianópolis.',
    category: 'finanzas',
    categoryLabel: 'Finanzas del hogar',
    keywords: [
      'para viajar a brasil se necesita pasaporte',
      'requisitos para viajar a brasil desde chile',
      'requisitos para viajar a brasil',
      'vacunas para viajar a brasil',
      'viajar a brasil con cedula de identidad',
      'presupuesto viaje brasil',
      'real brasileño a peso chileno',
      'viajar a brasil con menores',
    ],
    publishedAt: PUBLISHED,
    updatedAt: UPDATED,
    readingTime: 13,
    relatedCalculators: ['real-brasileno-a-peso-chileno', 'calculadora-costo-viaje'],
    relatedArticles: [
      'viajar-al-extranjero-con-menores-autorizacion-documentos',
      'cuanto-dinero-llevar-viaje-verano-2027',
      'equipaje-de-mano-latam-2027-medidas-peso-bolso',
      'equipaje-de-mano-jetsmart-sky-2027-medidas-precios',
      'estacionamiento-aeropuerto-santiago-2027-tarifas-alternativas',
    ],
    sources: [
      { label: 'Ministério das Relações Exteriores (Brasil) · Requisitos para ingresar a Brasil', url: 'https://www.gov.br/mre/pt-br/embaixada-lima/espanol/sector-consular/viaje-a-brasil/requisitos-para-ingresar-a-brasil' },
      { label: 'Minrel · Sé un viajero responsable', url: 'https://www.minrel.gob.cl/viajero-responsable' },
      { label: 'MINSAL · Vacunación para el viajero', url: 'https://www.minsal.cl/vacunacion-para-el-viajero' },
      { label: 'MINSAL · Fiebre amarilla', url: 'https://www.minsal.cl/recomendaciones-de-vacunacion-a-viajeros/fiebre-amarilla' },
      { label: 'Ministério da Saúde (Brasil) · Febre amarela', url: 'https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/f/febre-amarela' },
      { label: 'Diario Oficial · Acuerdo modificatorio sobre documentos de viaje Mercosur (6-11-2026)', url: 'https://www.diariooficial.interior.gob.cl/publicaciones/2026/11/06/44592/01/2895053.pdf' },
      { label: 'Registro Civil · Consulta de vigencia de documento', url: 'https://registrocivil.cl/principal/servicios-en-linea/consulta-vigencia-documento-1' },
      { label: 'Banco Central de Chile · Tipo de cambio real brasileño (F072.CLP.BRL.N.O.D)', url: 'https://si3.bcentral.cl/siete/ES/Siete/Cuadro/CAP_TIPO_CAMBIO/MN_TIPO_CAMBIO4/TCB_520_TIPO_CAMBIO_NOMINAL?idSerie=F072.CLP.BRL.N.O.D' },
    ],
    sections: [
      {
        id: 'se-necesita-pasaporte-para-brasil',
        title: '¿Para viajar a Brasil se necesita pasaporte? La respuesta corta',
        level: 2,
        html: `<p><strong>No.</strong> Una persona chilena puede entrar a Brasil como turista solo con su <strong>cédula de identidad vigente y en buen estado</strong>, sin visa y por hasta <strong>90 días</strong>. Así lo indica el ${ext('Ministerio de Relaciones Exteriores de Brasil', 'https://www.gov.br/mre/pt-br/embaixada-lima/espanol/sector-consular/viaje-a-brasil/requisitos-para-ingresar-a-brasil')}, que aplica el Acuerdo sobre Documentos de Viaje de los Estados Partes del Mercosur y Estados Asociados: a los nacionales de Chile, Argentina, Uruguay, Paraguay, Bolivia, Perú, Colombia y Ecuador no se les exige visa y pueden ingresar con cédula válida o con pasaporte válido. La lista de documentos aceptados se actualizó con un acuerdo modificatorio que rige desde el 29 de julio de 2026 y cuyo decreto se publicó en el ${ext('Diario Oficial el 6 de noviembre de 2026', 'https://www.diariooficial.interior.gob.cl/publicaciones/2026/11/06/44592/01/2895053.pdf')}; para la cédula chilena no hubo cambios.</p>
<p>El pasaporte pasa a ser necesario en tres casos concretos:</p>
<ul>
<li><strong>Tu vuelo hace escala en un país que no acepta la cédula chilena</strong> (por ejemplo, conexiones por Panamá o por Estados Unidos). La regla del destino final no te salva en la escala.</li>
<li><strong>Tu cédula está vencida, rota, con el chip dañado o plastificada en casa.</strong> La aerolínea revisa el documento antes de embarcar y puede negarte el vuelo; la Policía Federal de Brasil también puede rechazar el ingreso.</li>
<li><strong>Después de Brasil sigues hacia otro país</strong> fuera del grupo Mercosur y asociados.</li>
</ul>
<aside class="callout callout--legal"><strong>Regla práctica:</strong> compra el pasaje, haz el check-in y pasa por migraciones con el <strong>mismo documento</strong>. Si reservaste con el número de la cédula y llegas al aeropuerto con el pasaporte, o al revés, la aerolínea puede retrasar o impedir el embarque mientras corrige el registro.</aside>
<p>Antes de comprar, revisa en línea que tu cédula esté activa con la ${ext('consulta de vigencia de documento del Registro Civil', 'https://registrocivil.cl/principal/servicios-en-linea/consulta-vigencia-documento-1')}. El ${ext('Ministerio de Relaciones Exteriores de Chile', 'https://www.minrel.gob.cl/viajero-responsable')} recomienda además revisar que el chip no esté dañado: una cédula bloqueada por pérdida, aunque la encuentres después, figura como no vigente.</p>`,
      },
      {
        id: 'requisitos-para-viajar-a-brasil-desde-chile',
        title: 'Requisitos para viajar a Brasil desde Chile: tabla completa',
        level: 2,
        html: `<p>Estos son los requisitos que aplican a un turista chileno adulto que viaja por placer en el verano de 2027. Ninguno de ellos depende de si llegas en avión, bus o auto, salvo los documentos del vehículo cuando cruzas manejando.</p>
<div class="table-responsive"><table><thead><tr><th>Requisito</th><th>Qué piden</th><th>Quién lo revisa</th></tr></thead><tbody>
<tr><td>Documento de identidad</td><td>Cédula chilena vigente y en buen estado, o pasaporte vigente</td><td>Aerolínea al embarcar y Policía Federal al ingresar</td></tr>
<tr><td>Visa</td><td>No se exige para turismo</td><td>—</td></tr>
<tr><td>Estadía máxima</td><td>Hasta 90 días por ingreso; la prórroga se pide ante la Policía Federal en Brasil</td><td>Policía Federal</td></tr>
<tr><td>Vacunas</td><td>Ninguna obligatoria para entrar; fiebre amarilla recomendada según el itinerario</td><td>No se controla en la frontera</td></tr>
<tr><td>Seguro de viaje</td><td>No es requisito de ingreso; muy recomendable</td><td>—</td></tr>
<tr><td>Menores de 18 años</td><td>Documento propio y, si no viajan con ambos padres, autorización notarial</td><td>PDI al salir de Chile</td></tr>
<tr><td>Auto propio</td><td>Padrón, seguro obligatorio para Mercosur y autorización notarial si el auto no es tuyo</td><td>Aduanas de ambos países</td></tr>
</tbody></table></div>
<p>En el control migratorio la Policía Federal puede preguntarte dónde te alojarás, cuántos días estarás y cuándo vuelves. Tener la reserva del alojamiento y el pasaje de regreso a mano, en el celular o impresos, evita demoras y responde esas preguntas en segundos.</p>
<p>Si planeas quedarte más de 90 días, estudiar, trabajar o vivir en Brasil, la situación cambia y debes tramitar la visa o residencia que corresponda ante el consulado brasileño antes de viajar.</p>`,
      },
      {
        id: 'viajar-a-brasil-con-menores',
        title: 'Menores de edad: lo que se revisa al salir de Chile',
        level: 2,
        html: `<p>El control fuerte para los niños y adolescentes no ocurre en Brasil, sino en el aeropuerto o paso fronterizo chileno. La legislación chilena exige que toda persona menor de 18 años que sale del país lo haga con autorización de ambos padres o de quien tenga su cuidado. La PDI aplica estas reglas según con quién viaja:</p>
<div class="table-responsive"><table><thead><tr><th>Con quién viaja</th><th>Documentos del menor</th><th>Documento adicional</th></tr></thead><tbody>
<tr><td>Con ambos padres</td><td>Cédula o pasaporte vigente</td><td>Certificado de nacimiento o libreta de familia, más tres fotocopias simples</td></tr>
<tr><td>Con uno de los padres</td><td>Cédula o pasaporte vigente</td><td>Autorización notarial del padre o madre que no viaja (original y tres copias notariales) o resolución del Tribunal de Familia</td></tr>
<tr><td>Sin sus padres</td><td>Cédula o pasaporte vigente</td><td>Autorización notarial de ambos padres, en original y tres copias notariales</td></tr>
<tr><td>Uno de los padres fallecido</td><td>Cédula o pasaporte vigente</td><td>Certificado de defunción con tres fotocopias</td></tr>
</tbody></table></div>
<p>El Minrel advierte que para volver a Chile se presenta <strong>la misma autorización</strong> que se usó para salir, así que no la entregues ni la botes en Brasil. También recomienda incluir en la autorización el consentimiento para emitir un pasaporte nuevo si el del menor se pierde durante el viaje: sin la firma de ambos padres, el consulado no puede emitirlo.</p>
<p>El paso a paso de la notaría, los costos habituales y los casos especiales (padres separados, tuición, cuidado personal) están en nuestro artículo sobre <a href="/blog/viajar-al-extranjero-con-menores-autorizacion-documentos">cómo viajar al extranjero con menores y qué autorización necesitas</a>. Haz el trámite con al menos dos semanas de anticipación: en diciembre y enero las notarías de las comunas con más viajeros se llenan.</p>`,
      },
      {
        id: 'vacunas-para-viajar-a-brasil',
        title: 'Vacunas para viajar a Brasil: fiebre amarilla y dengue',
        level: 2,
        html: `<p><strong>Brasil no exige ninguna vacuna para entrar desde Chile.</strong> No vas a mostrar un carnet de vacunación en el control migratorio. Dicho eso, tanto el ${ext('Ministerio de Salud de Brasil', 'https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/f/febre-amarela')} como el ${ext('MINSAL', 'https://www.minsal.cl/recomendaciones-de-vacunacion-a-viajeros/fiebre-amarilla')} recomiendan la vacuna contra la <strong>fiebre amarilla</strong> para quienes visitarán zonas con riesgo de transmisión, en especial áreas rurales, de selva o de bosques.</p>
<ul>
<li><strong>Cuándo vacunarse:</strong> al menos <strong>10 días antes</strong> del viaje, que es el tiempo que tarda en generar protección. Una dosis da inmunidad de por vida según el MINSAL.</li>
<li><strong>Dónde:</strong> en los ${ext('vacunatorios internacionales autorizados por las Seremi de Salud', 'https://www.minsal.cl/vacunacion-para-el-viajero')}, con orden médica y cédula o pasaporte. No es una vacuna del Programa Nacional de Inmunizaciones para viajeros, así que tiene costo.</li>
<li><strong>Quién la necesita más:</strong> quien irá a la Amazonía, el Pantanal, cascadas y parques del interior, o zonas rurales de estados como Minas Gerais, Goiás o Mato Grosso. Para una semana de playa en Copacabana o en el centro de Florianópolis, la decisión se toma con el médico según la edad y la salud de cada persona.</li>
<li><strong>Si sigues a otro país:</strong> el MINSAL advierte que algunos países exigen el certificado internacional de fiebre amarilla a quienes llegan desde Brasil, incluso por tierra. Revísalo si tu itinerario continúa.</li>
</ul>
<p>El riesgo sanitario más frecuente para un turista chileno en verano es el <strong>dengue</strong>, que no tiene una vacuna de uso masivo para viajeros en Chile. La prevención es práctica: repelente con DEET o icaridina, ropa clara de manga larga al atardecer y alojamiento con mosquiteros o aire acondicionado. Ante fiebre alta y dolor muscular durante o después del viaje, consulta y cuenta que estuviste en Brasil.</p>`,
      },
      {
        id: 'seguro-de-viaje-brasil',
        title: 'Seguro de viaje: no lo piden, pero conviene',
        level: 2,
        html: `<p>El seguro de viaje <strong>no figura entre los requisitos para entrar a Brasil</strong> con cédula o pasaporte chileno. El Sistema Único de Salud (SUS) atiende urgencias, pero un turista puede terminar en un centro privado por cercanía o por la gravedad del caso, y ahí la cuenta corre por su cuenta. El Minrel es claro en que el consulado de Chile <strong>no paga</strong> hospitalizaciones ni traslados de connacionales.</p>
<p>Antes de contratar uno, compara cinco puntos que pesan más que el precio:</p>
<ol class="steps">
<li><strong>Tope de gastos médicos</strong> por persona, idealmente en dólares y no en pesos.</li>
<li><strong>Si cubre enfermedades preexistentes</strong> y embarazo, cuando aplica.</li>
<li><strong>Deportes</strong>: surf, buceo o kitesurf suelen quedar fuera de los planes básicos.</li>
<li><strong>Repatriación sanitaria</strong> y traslado de un acompañante.</li>
<li><strong>Cobertura de la tarjeta de crédito</strong>: algunas tarjetas incluyen asistencia en viaje si pagaste el pasaje con ellas. Pide el certificado al emisor y revisa topes y exclusiones antes de descartarlo.</li>
</ol>
<p>Como referencia, los comparadores de seguros publicaban en noviembre de 2026 planes para Brasil desde unos $2.500 a $4.000 diarios por persona adulta, según la edad y el tope de cobertura. Para un grupo familiar la diferencia entre el plan básico y uno con tope alto suele ser menor que una noche de hotel.</p>`,
      },
      {
        id: 'dinero-reales-tarjetas-pix',
        title: 'Dinero en Brasil: reales, tarjetas y Pix',
        level: 2,
        html: `<p>La moneda es el <strong>real brasileño (BRL, R$)</strong>. El 18 de diciembre de 2026 el ${ext('Banco Central de Chile', 'https://si3.bcentral.cl/siete/ES/Siete/Cuadro/CAP_TIPO_CAMBIO/MN_TIPO_CAMBIO4/TCB_520_TIPO_CAMBIO_NOMINAL?idSerie=F072.CLP.BRL.N.O.D')} informó un tipo de cambio de referencia de <strong>$177,63 por real</strong>. Las casas de cambio venden con un margen sobre ese valor, por lo que en la práctica pagarás algo más. Con la cifra del Banco Central, estos son los equivalentes de gastos típicos:</p>
<div class="table-responsive"><table><thead><tr><th>Gasto típico en Brasil</th><th>En reales</th><th>En pesos chilenos (a $177,63)</th></tr></thead><tbody>
<tr><td>Almuerzo en un restaurante de playa</td><td>R$ 100</td><td>$17.763</td></tr>
<tr><td>Cena para dos en zona turística</td><td>R$ 250</td><td>$44.408</td></tr>
<tr><td>Noche de hotel de tres estrellas en Copacabana</td><td>R$ 350</td><td>$62.170</td></tr>
<tr><td>Excursión de día completo por persona</td><td>R$ 600</td><td>$106.578</td></tr>
<tr><td>Arriendo de auto por una semana</td><td>R$ 1.200</td><td>$213.156</td></tr>
</tbody></table></div>
<p>Para pasar cualquier monto con el valor del día usa el <a href="/calculadoras/real-brasileno-a-peso-chileno">conversor de real brasileño a peso chileno</a>. Tres recomendaciones para no perder plata en el cambio:</p>
<ul>
<li><strong>Tarjeta antes que efectivo.</strong> En las ciudades turísticas se paga con tarjeta casi todo, incluso en kioscos de playa. Revisa si tu tarjeta cobra comisión por uso internacional o si factura en dólares: algunas cuentas digitales chilenas no cobran comisión por compras en el extranjero, y otras cobran entre 2% y 4% por transacción.</li>
<li><strong>Si te preguntan si quieres pagar en pesos chilenos o en reales, elige reales.</strong> La conversión dinámica que ofrece el terminal casi siempre aplica un tipo de cambio peor que el de tu banco.</li>
<li><strong>Pix.</strong> Es el sistema de pagos instantáneos del Banco Central de Brasil y lo usa todo el país, desde taxis hasta ferias. Para pagar con Pix normalmente se necesita una cuenta en un banco brasileño o una aplicación internacional que lo habilite; si usas una, compara su tipo de cambio y comisiones con los de tu tarjeta.</li>
</ul>
<p>Lleva una cantidad moderada de reales en efectivo para propinas, playas alejadas y transporte informal, y cambia el resto en el destino o retira en cajeros de bancos, que suelen dar mejor tasa que el aeropuerto. Para dimensionar cuánto efectivo y cuánto en tarjeta, revisa <a href="/blog/cuanto-dinero-llevar-viaje-verano-2027">cuánto dinero llevar a un viaje de verano en 2027</a>.</p>`,
      },
      {
        id: 'presupuesto-viaje-brasil-2027',
        title: 'Presupuesto en pesos: una semana en Río, Florianópolis o el Nordeste',
        level: 2,
        html: `<p>La tabla estima el costo de <strong>siete noches para dos adultos</strong> que viajan desde Santiago en enero o febrero de 2027, en un estándar medio: hotel o departamento de tres estrellas, comidas en restaurantes sencillos y algunas excursiones. Los pasajes son referencias de tarifa ida y vuelta en temporada alta con maleta de cabina; los gastos en destino se convirtieron con el real a $177,63.</p>
<div class="table-responsive"><table><thead><tr><th>Ítem (2 adultos, 7 noches)</th><th>Río de Janeiro</th><th>Florianópolis</th><th>Nordeste (Maceió o Salvador)</th></tr></thead><tbody>
<tr><td>Pasajes ida y vuelta (2 personas)</td><td>$960.000</td><td>$840.000</td><td>$1.440.000</td></tr>
<tr><td>Alojamiento</td><td>R$ 3.150 · $559.534</td><td>R$ 2.800 · $497.364</td><td>R$ 2.660 · $472.496</td></tr>
<tr><td>Comida</td><td>R$ 2.100 · $373.023</td><td>R$ 1.820 · $323.287</td><td>R$ 1.680 · $298.418</td></tr>
<tr><td>Transporte local</td><td>R$ 560 · $99.473 (metro y aplicaciones)</td><td>R$ 1.260 · $223.814 (auto arrendado)</td><td>R$ 1.100 · $195.393 (traslados y tours)</td></tr>
<tr><td>Paseos y extras</td><td>R$ 900 · $159.867</td><td>R$ 500 · $88.815</td><td>R$ 600 · $106.578</td></tr>
<tr><td><strong>Total estimado</strong></td><td><strong>$2.151.897</strong></td><td><strong>$1.973.280</strong></td><td><strong>$2.512.885</strong></td></tr>
<tr><td>Por persona</td><td>$1.075.948</td><td>$986.640</td><td>$1.256.442</td></tr>
</tbody></table></div>
<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">i</span><div class="callout__body"><strong>Estimación, no cotización:</strong> los montos son un ejemplo de CalculaChile para planificar. El pasaje es la partida que más varía: comprado con dos o tres meses de anticipación puede costar la mitad que una semana antes. Ajusta cada fila con tus cotizaciones reales.</div></aside>
<p>Lo que explica las diferencias entre destinos:</p>
<ul>
<li><strong>Río de Janeiro</strong> tiene vuelos directos y frecuentes desde Santiago, y se recorre bien en metro y aplicaciones, pero el alojamiento frente al mar en Copacabana o Ipanema es caro en verano.</li>
<li><strong>Florianópolis</strong> es el destino brasileño más cercano y concentra vuelos directos en temporada. Sus playas están repartidas por la isla, así que arrendar un auto suele salir más barato que moverse en aplicaciones todos los días.</li>
<li><strong>El Nordeste</strong> (Maceió, Salvador, Natal, Porto de Galinhas) normalmente exige una escala en São Paulo o Río, lo que encarece el pasaje, aunque la comida y las posadas son más baratas que en el sur.</li>
</ul>
<p>Si piensas cruzar en auto hacia el sur de Brasil, calcula bencina y peajes del tramo chileno y argentino con la <a href="/calculadoras/calculadora-costo-viaje">calculadora de costo de viaje</a>, ingresando el precio del litro en pesos chilenos.</p>`,
      },
      {
        id: 'carnaval-2027-temporada',
        title: 'Cuándo ir: Carnaval 2027, temporada alta y lluvias',
        level: 2,
        html: `<p>El <strong>Carnaval 2027</strong> cae del sábado 6 al martes 9 de febrero, con el miércoles de ceniza el 10 de febrero. Esos días los precios de alojamiento en Río, Salvador y Recife pueden duplicarse y exigen estadías mínimas. Si no viajas por la fiesta, evitar esa semana es la forma más fácil de bajar el presupuesto.</p>
<div class="table-responsive"><table><thead><tr><th>Período</th><th>Qué esperar</th><th>Conviene para</th></tr></thead><tbody>
<tr><td>Fines de diciembre y Año Nuevo</td><td>Precios máximos en Río y Florianópolis</td><td>Quien quiere el Réveillon en la playa</td></tr>
<tr><td>Enero</td><td>Temporada alta para chilenos y argentinos; calor intenso en Río</td><td>Familias con vacaciones escolares</td></tr>
<tr><td>6 al 9 de febrero de 2027</td><td>Carnaval: precios altos y ciudades llenas</td><td>Quien viaja por la fiesta</td></tr>
<tr><td>Segunda quincena de febrero y marzo</td><td>Baja la demanda; el mar sigue templado en el sur</td><td>Parejas y viajeros flexibles</td></tr>
<tr><td>Abril a julio</td><td>Temporada de lluvias en buena parte del Nordeste</td><td>Viajes por precio, con días de lluvia</td></tr>
</tbody></table></div>
<p>Las vacaciones escolares chilenas terminan con el inicio de clases del miércoles 3 de marzo de 2027, según el calendario del Mineduc. Para comparar Brasil con alternativas dentro del país, revisa nuestra guía de <a href="/guias/vacaciones-en-chile-2027-destinos-playas-presupuesto">vacaciones en Chile 2027 por presupuesto</a>.</p>`,
      },
      {
        id: 'equipaje-y-vuelos-brasil',
        title: 'Equipaje para Brasil: qué incluye cada tarifa',
        level: 2,
        html: `<p>En los vuelos entre Chile y Brasil las aerolíneas aplican las mismas reglas de cabina que en sus rutas regionales. El bolso o mochila bajo el asiento va incluido en todas las tarifas, pero la maleta de cabina de 55 × 35 × 25 cm y la maleta de bodega dependen de la tarifa que compres. Una semana de playa entra en una maleta de cabina si viajas liviano, y ese solo cambio puede ahorrar decenas de miles de pesos por persona.</p>
<p>Revisa las medidas y pesos actualizados por aerolínea en el comparador de <a href="/equipaje-aerolineas">equipaje por aerolínea</a>, y el detalle por compañía en <a href="/blog/equipaje-de-mano-latam-2027-medidas-peso-bolso">equipaje de mano LATAM 2027</a> y <a href="/blog/equipaje-de-mano-jetsmart-sky-2027-medidas-precios">equipaje de mano JetSMART y SKY 2027</a>.</p>
<p>Dos detalles propios de Brasil:</p>
<ul>
<li><strong>Enchufes y voltaje:</strong> Brasil usa el enchufe tipo N, de tres patas redondas, aunque muchos hoteles aceptan los de dos patas. El voltaje es de 127 o 220 V según la ciudad; Río y São Paulo usan 127 V. Lleva un adaptador universal y revisa que tus cargadores digan 100–240 V.</li>
<li><strong>Productos de origen animal y vegetal:</strong> Brasil controla el ingreso de frutas, carnes y quesos. No lleves alimentos frescos en la maleta.</li>
</ul>
<p>Si dejarás el auto en el aeropuerto de Santiago, compara antes el costo con el de un traslado: lo explicamos en <a href="/blog/estacionamiento-aeropuerto-santiago-2027-tarifas-alternativas">estacionamiento del aeropuerto de Santiago 2027</a>.</p>`,
      },
      {
        id: 'checklist-viaje-brasil',
        title: 'Checklist antes de viajar a Brasil',
        level: 2,
        html: `<ol class="steps">
<li><strong>Revisa la vigencia de tu cédula</strong> en el Registro Civil y que el chip esté intacto. Si vence durante el viaje, renuévala antes o viaja con pasaporte.</li>
<li><strong>Compra el pasaje con el mismo documento</strong> que vas a presentar en el check-in y en migraciones.</li>
<li><strong>Revisa las escalas</strong>: si el vuelo conecta fuera de Sudamérica, necesitas pasaporte y quizás visa de tránsito.</li>
<li><strong>Menores:</strong> autorización notarial original con tres copias si no viajan con ambos padres, y certificado de nacimiento.</li>
<li><strong>Fiebre amarilla:</strong> consulta a tu médico al menos un mes antes; la vacuna se aplica 10 días antes como mínimo.</li>
<li><strong>Seguro de viaje</strong> con tope en dólares y cobertura de deportes si harás surf o buceo.</li>
<li><strong>Tarjetas:</strong> avisa a tu banco, revisa comisiones por uso internacional y paga siempre en reales.</li>
<li><strong>Adaptador tipo N</strong> y repelente.</li>
<li><strong>Copias digitales</strong> de la cédula, el pasaje, la reserva y el seguro, guardadas en el correo o en la nube.</li>
</ol>
<p>Con estos puntos resueltos, el viaje a Brasil es uno de los más simples que puede hacer una persona chilena: sin visa, sin vacunas obligatorias y con la misma cédula que usas a diario.</p>`,
      },
    ],
  },

  // ============================================
  // GUÍA 2: Vacaciones en Chile 2027
  // ============================================
  {
    slug: 'vacaciones-en-chile-2027-destinos-playas-presupuesto',
    title: 'Vacaciones en Chile 2027: destinos por presupuesto',
    intent:
      '¿Dónde ir de vacaciones en Chile en 2027 según cuánto dinero tengo, cuáles son las mejores playas por región, cuánto cuesta un viaje en auto y cuándo son las vacaciones de invierno 2027 en cada región?',
    description:
      'Dónde ir de vacaciones en Chile en 2027 según tu presupuesto: mejores playas por región, costo de viajar en auto y vacaciones de invierno 2027 por región.',
    category: 'familia',
    categoryLabel: 'Familia y beneficios',
    keywords: [
      'vacaciones en chile',
      'mejores playas de chile',
      'lugares para vacacionar en chile',
      'donde ir de vacaciones en chile',
      'cuando son las vacaciones de invierno',
      'vacaciones de invierno en chile',
      'vacaciones de invierno 2027',
      'calendario escolar 2027',
    ],
    publishedAt: PUBLISHED,
    updatedAt: UPDATED,
    readingTime: 13,
    relatedCalculators: ['calculadora-costo-viaje', 'calculadora-costo-tag', 'calculadora-vacaciones-proporcionales'],
    relatedArticles: [
      'cuanto-cuesta-viajar-en-auto-verano-bencina-peajes-tag',
      'pases-parques-conaf-2027-entradas-requisitos',
      'dias-de-vacaciones-legales-progresivas-chile-2027',
      'cuanto-dinero-llevar-viaje-verano-2027',
    ],
    sources: [
      { label: 'Mineduc · Ministerio de Educación publica el Calendario Escolar 2027', url: 'https://www.mineduc.cl/ministerio-de-educacion-publica-el-calendario-escolar-2027' },
      { label: 'Mineduc · Resoluciones de Calendario Escolar 2027', url: 'https://www.mineduc.cl/resoluciones-de-calendario-escolar-2027' },
      { label: 'CONAF · Áreas silvestres protegidas', url: 'https://www.conaf.cl' },
      { label: 'Pases Parques · Reserva de entradas CONAF', url: 'https://www.pasesparques.cl' },
      { label: 'Comisión Nacional de Energía · Bencina en Línea', url: 'https://www.bencinaenlinea.cl' },
      { label: 'MOP · Dirección General de Concesiones', url: 'https://concesiones.mop.gob.cl' },
      { label: 'SERNATUR · Servicio Nacional de Turismo', url: 'https://www.sernatur.cl' },
    ],
    sections: [
      {
        id: 'cuando-son-las-vacaciones-2027',
        title: 'Cuándo son las vacaciones en 2027: verano, invierno y feriados',
        level: 2,
        html: `<p>El ${ext('Calendario Escolar 2027 del Mineduc', 'https://www.mineduc.cl/ministerio-de-educacion-publica-el-calendario-escolar-2027')}, publicado el 27 de noviembre de 2026, fija el regreso de los estudiantes el <strong>miércoles 3 de marzo de 2027</strong> en las 16 regiones; docentes y educadores vuelven el lunes 1 de marzo. Eso deja todo enero y febrero como temporada de vacaciones de verano para las familias con hijos en edad escolar.</p>
<p>La gran novedad del calendario es que <strong>las vacaciones de invierno vuelven a julio</strong>, dos semanas más tarde que en 2026, para los establecimientos de régimen semestral. El Ministerio explicó que la decisión combina criterios pedagógicos, sanitarios y climáticos, y acerca el receso escolar al de la educación superior.</p>
<p>Dos feriados ayudan a armar escapadas en el primer semestre: el <strong>viernes 1 de enero de 2027</strong>, que genera un fin de semana largo de Año Nuevo, y Semana Santa, con el <strong>Viernes Santo 26 y el Sábado Santo 27 de marzo</strong>. El calendario completo está en nuestra guía de <a href="/guias/feriados-chile-2027">feriados de Chile 2027</a>, y si trabajas, revisa cuántos días de vacaciones te corresponden en <a href="/blog/dias-de-vacaciones-legales-progresivas-chile-2027">días de vacaciones legales y progresivas 2027</a>.</p>`,
      },
      {
        id: 'vacaciones-de-invierno-2027-por-region',
        title: 'Vacaciones de invierno 2027 por región',
        level: 2,
        html: `<p>Estas son las fechas oficiales para colegios con régimen semestral, según las ${ext('resoluciones regionales del Calendario Escolar 2027', 'https://www.mineduc.cl/resoluciones-de-calendario-escolar-2027')}:</p>
<div class="table-responsive"><table><thead><tr><th>Regiones</th><th>Vacaciones de invierno</th><th>Jornadas sin clases</th><th>Vuelta a clases</th></tr></thead><tbody>
<tr><td>Antofagasta, Atacama, Coquimbo, Valparaíso, Metropolitana, O'Higgins, Maule, Ñuble, Biobío, Los Ríos y Los Lagos</td><td>Lunes 5 al viernes 16 de julio (2 semanas)</td><td>Lunes 19 y martes 20 de julio</td><td>Miércoles 21 de julio</td></tr>
<tr><td>Arica y Parinacota y Tarapacá</td><td>Lunes 12 al viernes 23 de julio (2 semanas)</td><td>Lunes 26 y martes 27 de julio</td><td>Miércoles 28 de julio</td></tr>
<tr><td>Aysén y Magallanes</td><td>Lunes 5 al viernes 23 de julio (3 semanas)</td><td>Lunes 26 y martes 27 de julio</td><td>Miércoles 28 de julio</td></tr>
<tr><td>La Araucanía</td><td>Lunes 12 al viernes 30 de julio (3 semanas)</td><td>Lunes 2 y martes 3 de agosto</td><td>Miércoles 4 de agosto</td></tr>
</tbody></table></div>
<p>En la práctica, los estudiantes de la mayoría de las regiones tienen libre desde el sábado 3 hasta el martes 20 de julio: <strong>18 días seguidos</strong>, porque las jornadas de evaluación del 19 y 20 son sin clases. El <strong>viernes 16 de julio</strong> es además feriado por la Virgen del Carmen, aunque cae dentro del receso.</p>
<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">i</span><div class="callout__body"><strong>Colegios trimestrales:</strong> en las resoluciones de la Región Metropolitana y Biobío, el régimen trimestral contempla una semana libre del 7 al 11 de junio y otra del 13 al 17 de septiembre, aunque cada establecimiento puede optar por las vacaciones de julio. Confirma con tu colegio cuál aplica antes de comprar pasajes.</div></aside>`,
      },
      {
        id: 'donde-ir-de-vacaciones-segun-presupuesto',
        title: 'Dónde ir de vacaciones en Chile según tu presupuesto',
        level: 2,
        html: `<p>En lugar de una lista de lugares bonitos, ordenamos los destinos por lo que cuesta llegar y quedarse <strong>cuatro o cinco noches</strong>, saliendo desde Santiago, para una pareja o una familia que comparte alojamiento. Los rangos incluyen traslado, alojamiento y comida sencilla; no incluyen tours caros ni vuelos en fechas punta.</p>
<div class="table-responsive"><table><thead><tr><th>Presupuesto total</th><th>Destinos que calzan</th><th>Cómo se logra</th></tr></thead><tbody>
<tr><td>Menos de $300.000</td><td>Litoral central (Algarrobo, El Quisco, Isla Negra, Pichilemu de lunes a jueves), Cajón del Maipo, Valle del Elqui en bus</td><td>Camping o cabaña compartida, cocina propia, viaje en bus o en auto lleno</td></tr>
<tr><td>$300.000 a $600.000</td><td>La Serena y Coquimbo, Concón y Maitencillo, Valle de Colchagua, Radal Siete Tazas, Pichilemu en fin de semana</td><td>Cabaña o departamento de arriendo corto, auto propio, comer fuera una vez al día</td></tr>
<tr><td>$600.000 a $1.000.000</td><td>Pucón y Villarrica, Puerto Varas y Frutillar, Chiloé, Valdivia y la costa de Los Ríos</td><td>Viaje largo en auto o vuelo a Puerto Montt o Temuco con auto arrendado</td></tr>
<tr><td>Más de $1.000.000</td><td>San Pedro de Atacama, Torres del Paine, Rapa Nui, Carretera Austral</td><td>Vuelos, alojamiento con reserva anticipada y excursiones guiadas</td></tr>
</tbody></table></div>
<p>Las tres variables que más mueven el presupuesto son la fecha, la forma de llegar y el tipo de alojamiento. Una cabaña en Pucón puede costar casi el doble en la primera quincena de febrero que en la segunda quincena de enero; un vuelo a Calama o Punta Arenas comprado con dos meses de anticipación puede valer la mitad. Si viajas en grupo, el auto propio casi siempre gana al bus desde la tercera persona.</p>
<h3>Escapadas bajo $300.000</h3>
<p>El litoral central es la opción más barata para salir de Santiago: a dos horas de distancia, sin peajes urbanos si sales por la Ruta 68 o la Ruta 78, y con cabañas y campings que bajan mucho de precio de domingo a jueves. El Cajón del Maipo permite pasar el día sin alojar, con un gasto que se limita a la bencina y la comida. El Valle del Elqui en bus nocturno evita pagar una noche de alojamiento.</p>
<h3>Viajes de $300.000 a $600.000</h3>
<p>La Serena y Coquimbo concentran la mayor oferta de departamentos de arriendo corto del norte chico, con playas de agua menos fría que la zona central. Colchagua combina viñas, Santa Cruz y la costa de Pichilemu en una misma semana. Radal Siete Tazas, en el Maule, es una alternativa de río y bosque con entrada a parque CONAF.</p>
<h3>Viajes de $600.000 a $1.000.000</h3>
<p>El sur de lagos y volcanes exige más kilómetros, y por eso más bencina y peajes, pero permite alojar en cabañas a precios similares a la zona central fuera de febrero. Chiloé suma el costo del transbordador en el canal de Chacao, que conviene revisar antes de salir.</p>
<h3>Viajes de más de $1.000.000</h3>
<p>San Pedro de Atacama, Torres del Paine y Rapa Nui comparten una lógica: el vuelo y el alojamiento pesan más que todo lo demás, y las excursiones o entradas se pagan aparte. Torres del Paine requiere reservar refugios o campings con meses de anticipación en temporada alta.</p>`,
      },
      {
        id: 'costo-viaje-en-auto-bencina-peajes',
        title: 'Cuánto cuesta viajar en auto: bencina, peajes y TAG',
        level: 2,
        html: `<p>El costo de un viaje en auto se calcula con tres números: kilómetros totales, rendimiento del auto y precio del litro. La fórmula es <strong>(kilómetros ida y vuelta ÷ rendimiento en km/l) × precio por litro</strong>, más los peajes de cada tramo. En la tabla usamos un auto que rinde 13 km/l y un precio de <strong>$1.300 por litro como ejemplo</strong>: no es el precio oficial de ninguna zona, así que reemplázalo por el que veas en ${ext('Bencina en Línea de la CNE', 'https://www.bencinaenlinea.cl')}.</p>
<div class="table-responsive"><table><thead><tr><th>Ruta desde Santiago (ida y vuelta)</th><th>Kilómetros</th><th>Litros (13 km/l)</th><th>Bencina a $1.300/l</th></tr></thead><tbody>
<tr><td>Pichilemu</td><td>520 km</td><td>40 l</td><td>$52.000</td></tr>
<tr><td>La Serena</td><td>940 km</td><td>72 l</td><td>$94.000</td></tr>
<tr><td>Pucón</td><td>1.560 km</td><td>120 l</td><td>$156.000</td></tr>
<tr><td>Litoral central (Algarrobo)</td><td>240 km</td><td>18,5 l</td><td>$24.000</td></tr>
</tbody></table></div>
<p>A eso hay que sumar los <strong>peajes troncales y laterales</strong> de la ruta, que en viajes largos por la Ruta 5 pueden igualar una parte importante del gasto en bencina. Consulta las plazas y tarifas de cada tramo en el simulador de <a href="/peajes-chile">peajes de Chile</a> y arma el total con la <a href="/calculadoras/calculadora-costo-viaje">calculadora de costo de viaje</a>. Desde enero de 2027 rigen rebajas en algunos peajes de la zona central que explicamos en el artículo sobre la <a href="/blog/rebaja-peaje-troncal-quillota-autopista-central-2027">rebaja del peaje Troncal Quillota y Autopista Central</a>.</p>
<p>Al salir o entrar a Santiago casi siempre se cruzan autopistas urbanas con pórticos sin barrera. Si tu auto no tiene TAG, tendrás que regularizar esos tránsitos entre el día 11 y el 30: el procedimiento está en nuestra guía de <a href="/guias/tag-chile-2027-pase-diario-multas-pago-rut">TAG en Chile 2027</a>. Para una cuenta completa por persona, con bencina, peajes y estacionamiento, revisa <a href="/blog/cuanto-cuesta-viajar-en-auto-verano-bencina-peajes-tag">cuánto cuesta viajar en auto en verano</a>.</p>`,
      },
      {
        id: 'presupuesto-familia-cuatro-personas',
        title: 'Ejemplo: una familia de cuatro, cinco noches en La Serena',
        level: 2,
        html: `<p>Para aterrizar los rangos, armamos el presupuesto de una familia de dos adultos y dos niños que sale en auto desde Santiago a La Serena por cinco noches en la segunda quincena de enero de 2027. Todos los valores son <strong>supuestos de ejemplo</strong> para mostrar el método: cámbialos por tus cotizaciones.</p>
<div class="numeric-example">
<h3>Presupuesto de ejemplo: La Serena en auto, 4 personas</h3>
<ul>
<li><strong>Bencina:</strong> 940 km ida y vuelta, auto de 13 km/l, litro a $1.300 de ejemplo: <strong>$94.000</strong>.</li>
<li><strong>Peajes:</strong> supongamos $30.000 por tramo en la Ruta 5 Norte, ida y vuelta: <strong>$60.000</strong>. Confirma el valor real en el simulador de peajes.</li>
<li><strong>Alojamiento:</strong> departamento de arriendo corto a $75.000 la noche por cinco noches: <strong>$375.000</strong>.</li>
<li><strong>Comida:</strong> supermercado para desayunos y cenas más un almuerzo fuera al día, unos $50.000 diarios para cuatro: <strong>$250.000</strong>.</li>
<li><strong>Paseos:</strong> una excursión al Valle del Elqui, un observatorio turístico y helados en la playa: <strong>$120.000</strong>.</li>
</ul>
<p>Total estimado: <strong>$899.000</strong> para la familia, unos $225.000 por persona. Si el mismo grupo viajara en bus, solo los pasajes de ida y vuelta para cuatro personas podrían superar lo que cuesta la bencina más los peajes, y perderían la movilidad en destino.</p>
</div>
<p>El ejercicio muestra dónde están los ahorros reales. El alojamiento es la partida más grande, y por eso salir de domingo a viernes, o elegir la segunda quincena de enero en lugar de la primera de febrero, mueve más el total que cualquier recorte en comida. En cambio, la bencina y los peajes son casi fijos para una ruta dada: lo único que los baja es compartir el auto entre más personas.</p>
<p>Repite el cálculo con tu destino en la <a href="/calculadoras/calculadora-costo-viaje">calculadora de costo de viaje</a> y agrega el estacionamiento en destino si alojas en el centro de una ciudad.</p>`,
      },
      {
        id: 'mejores-playas-de-chile-por-region',
        title: 'Mejores playas de Chile por región',
        level: 2,
        html: `<p>Chile tiene más de 4.000 kilómetros de costa, pero la temperatura del agua cambia mucho: en el norte grande el mar es templado todo el verano, en la zona central se mantiene fría por la corriente de Humboldt y en el sur el baño se hace en lagos y ríos. Esta selección privilegia playas aptas para bañarse o con buena infraestructura:</p>
<div class="table-responsive"><table><thead><tr><th>Región</th><th>Playas destacadas</th><th>Para quién</th></tr></thead><tbody>
<tr><td>Arica y Parinacota</td><td>La Lisera, El Laucho, Chinchorro</td><td>Agua templada, familias con niños pequeños</td></tr>
<tr><td>Tarapacá</td><td>Cavancha, Playa Brava, Huayquique</td><td>Ciudad con playa urbana, surf y bodyboard</td></tr>
<tr><td>Antofagasta</td><td>Juan López, Hornitos, playas de Mejillones</td><td>Aguas calmas y escapadas desde la ciudad</td></tr>
<tr><td>Atacama</td><td>Bahía Inglesa, La Virgen, Pan de Azúcar</td><td>Agua turquesa y arena blanca, viaje largo</td></tr>
<tr><td>Coquimbo</td><td>La Herradura, Totoralillo, Playa Blanca de Tongoy</td><td>Familias que buscan agua menos fría</td></tr>
<tr><td>Valparaíso</td><td>Zapallar, Cachagua, Maitencillo, Algarrobo</td><td>Escapadas desde Santiago, playas con servicios</td></tr>
<tr><td>O'Higgins</td><td>Punta de Lobos, La Puntilla (Pichilemu)</td><td>Surf y paisaje costero</td></tr>
<tr><td>Maule</td><td>Pelluhue, Curanipe, Iloca</td><td>Precios más bajos que la zona central</td></tr>
<tr><td>La Araucanía y Los Ríos</td><td>Playa Blanca y Playa Negra del lago Caburgua, playas del lago Villarrica, Niebla</td><td>Baño en lago, temperatura más amable</td></tr>
<tr><td>Rapa Nui</td><td>Anakena, Ovahe</td><td>Viaje especial, arena blanca y agua cálida</td></tr>
</tbody></table></div>
<p>Antes de bañarte revisa las banderas y la presencia de salvavidas: en muchas playas de la zona central hay corrientes de resaca fuertes incluso con mar calmo. En el litoral, la Armada informa el estado de los puertos y playas habilitadas; en los lagos, las municipalidades suelen delimitar las zonas de baño.</p>`,
      },
      {
        id: 'parques-nacionales-conaf-vacaciones',
        title: 'Parques nacionales CONAF: entradas y reservas',
        level: 2,
        html: `<p>Varios de los lugares más buscados para vacacionar en Chile son áreas protegidas administradas por ${ext('CONAF', 'https://www.conaf.cl')}: Torres del Paine, Conguillío, Huerquehue, Vicente Pérez Rosales, Radal Siete Tazas o La Campana. En la mayoría la entrada se compra en línea en ${ext('pasesparques.cl', 'https://www.pasesparques.cl')}, con cupos diarios que se agotan en enero y febrero.</p>
<ul>
<li><strong>Compra antes de salir:</strong> en los parques con más demanda no siempre se vende en la portería, y sin señal de celular no podrás comprar en el lugar.</li>
<li><strong>Tarifas diferenciadas:</strong> niños, adultos mayores y personas con discapacidad tienen precios rebajados o gratuidad según el parque.</li>
<li><strong>Mascotas:</strong> en general no se permite el ingreso con mascotas a parques nacionales.</li>
</ul>
<p>El listado de parques con su región y modalidad de reserva está en la página de <a href="/conaf/parques-nacionales">parques nacionales CONAF</a>, y las reglas de entradas, gratuidades y horarios en el artículo <a href="/blog/pases-parques-conaf-2027-entradas-requisitos">Pases Parques CONAF 2027</a>. Para el contexto completo, revisa la guía de <a href="/guias/conaf-parques-nacionales-pasesparques-brigadistas-2027">CONAF 2027</a>.</p>`,
      },
      {
        id: 'vacaciones-de-invierno-en-chile-que-hacer',
        title: 'Vacaciones de invierno en Chile: ideas y presupuesto',
        level: 2,
        html: `<p>Con el receso del 5 al 16 de julio en la mayoría de las regiones, las vacaciones de invierno 2027 coinciden con la temporada alta de nieve. Eso encarece los centros de ski y los alojamientos de montaña esas dos semanas. Estas son las alternativas, de más cara a más barata:</p>
<div class="table-responsive"><table><thead><tr><th>Plan de invierno</th><th>Destinos</th><th>Qué encarece el viaje</th></tr></thead><tbody>
<tr><td>Ski y nieve</td><td>Farellones, Valle Nevado, La Parva, Portillo, Nevados de Chillán, Corralco</td><td>Ticket diario, arriendo de equipo, cadenas y alojamiento en temporada alta</td></tr>
<tr><td>Termas</td><td>Termas de Chillán, termas de la zona de Pucón y Panguipulli, Puyehue</td><td>Entrada por persona y alojamiento con piscinas termales</td></tr>
<tr><td>Norte y desierto</td><td>Valle del Elqui, San Pedro de Atacama, Arica</td><td>Vuelos y tours astronómicos</td></tr>
<tr><td>Día de nieve sin ski</td><td>Sectores de juego en Farellones o Lagunillas</td><td>Cadenas, estacionamiento y comida en altura</td></tr>
<tr><td>Ciudad y cultura</td><td>Valparaíso, Santiago (museos gratuitos), Concepción</td><td>Casi nada: es la opción más barata</td></tr>
</tbody></table></div>
<p>Si quieres nieve sin pagar la temporada más alta, considera los días de la segunda semana de julio, cuando algunas regiones del norte todavía no salen de vacaciones, o el fin de semana posterior al regreso a clases. Para subir a la cordillera, revisa siempre el estado del camino y lleva cadenas: la autoridad puede exigirlas aunque el día parezca despejado.</p>`,
      },
      {
        id: 'checklist-vacaciones-chile-2027',
        title: 'Checklist para planificar tus vacaciones 2027',
        level: 2,
        html: `<ol class="steps">
<li><strong>Define el presupuesto total</strong> y divídelo en traslado, alojamiento, comida y extras antes de elegir destino.</li>
<li><strong>Elige fechas fuera de los peaks</strong>: la primera quincena de febrero y la semana del 5 al 16 de julio son las más caras.</li>
<li><strong>Calcula bencina y peajes</strong> de ida y vuelta con datos reales de tu auto y de Bencina en Línea.</li>
<li><strong>Revisa tu TAG</strong> o anota los tránsitos sin TAG para pagarlos entre el día 11 y el 30.</li>
<li><strong>Reserva parques CONAF</strong> y alojamientos de alta demanda con anticipación.</li>
<li><strong>Confirma tus días de vacaciones</strong> con tu empleador: el feriado legal es de 15 días hábiles y se suma el progresivo si corresponde.</li>
<li><strong>Prepara la revisión técnica y el permiso de circulación</strong>: si viajas en marzo, el permiso 2027 debe estar pagado.</li>
</ol>
<p>Si en cambio te tienta salir del país con un presupuesto similar al de un viaje al sur, compara con nuestra guía para <a href="/guias/viajar-a-brasil-desde-chile-2027-requisitos-presupuesto">viajar a Brasil desde Chile en 2027</a>.</p>`,
      },
    ],
  },

  // ============================================
  // GUÍA 3: TAG en Chile 2027
  // ============================================
  {
    slug: 'tag-chile-2027-pase-diario-multas-pago-rut',
    title: 'TAG en Chile 2027: pase diario, multas y pago',
    intent:
      '¿Todavía existe el pase diario de autopistas, cómo pago los tránsitos sin TAG en pasastesintag.cl, cómo pago mi cuenta TAG con el RUT, cómo pido un TAG a domicilio y cómo reviso y rebajo las multas TAG de mi patente?',
    description:
      'El pase diario ya no existe: cómo pagar tránsitos sin TAG en pasastesintag.cl (días 11 al 30), pagar con RUT, pedir TAG a domicilio y rebajar multas TAG.',
    category: 'vehiculos',
    categoryLabel: 'Vehículos y transporte',
    keywords: [
      'pase diario tag',
      'pagar tag con rut',
      'tag a domicilio',
      'mi tag',
      'tag vespucio sur',
      'multas tag por patente',
      'multas tag',
      'pasaste sin tag',
    ],
    publishedAt: PUBLISHED,
    updatedAt: UPDATED,
    readingTime: 13,
    relatedCalculators: ['calculadora-costo-tag', 'calculadora-multas-transito', 'calculadora-costo-viaje', 'calculadora-permiso-circulacion'],
    relatedArticles: [
      'rebaja-peaje-troncal-quillota-autopista-central-2027',
      'cuanto-cuesta-viajar-en-auto-verano-bencina-peajes-tag',
      'permiso-circulacion-2027-calcular-plazo',
      'estacionamiento-aeropuerto-santiago-2027-tarifas-alternativas',
    ],
    sources: [
      { label: 'Pasaste sin TAG · Portal de las concesionarias', url: 'https://pasastesintag.cl/' },
      { label: 'Costanera Norte · Usuarios sin TAG: fin del Pase Diario Único Interoperable', url: 'https://web.costaneranorte.cl/usuarios-sin-tag-informacion-importante' },
      { label: 'MOP · Dirección General de Concesiones', url: 'https://concesiones.mop.gob.cl' },
      { label: 'BCN · Ley Fácil: sitio electrónico unificado para el pago de autopistas (Ley 21.547)', url: 'https://www.bcn.cl/api-leyfacil/servicio/ObtenerGuiaPublicadaHTML?uri=sitio-electronico-unificado-para-el-pago-de-autopistas' },
      { label: 'BCN · Ley 18.290 de Tránsito, artículo 114', url: 'https://www.bcn.cl/leychile/navegar?i=1007469' },
      { label: 'Vespucio Sur · TAG a domicilio', url: 'https://www.vespuciosur.cl/televia-tag/tag-a-domicilio' },
      { label: 'Autopase (Autopista Central) · Pago de cuenta y zona de clientes', url: 'https://www.autopase.cl/' },
      { label: 'ChileAtiende · Certificado de anotaciones vigentes de vehículos', url: 'https://www.chileatiende.gob.cl/fichas/3370' },
    ],
    sections: [
      {
        id: 'pase-diario-tag-ya-no-existe',
        title: 'Pase diario TAG: por qué ya no se puede comprar',
        level: 2,
        html: `<p>Si buscas el <strong>pase diario TAG</strong> para cruzar Santiago sin televía, la respuesta corta es que <strong>el Pase Diario Único Interoperable (PDUI) terminó el 1 de julio de 2025</strong>. Así lo informaron las propias concesionarias, como ${ext('Costanera Norte', 'https://web.costaneranorte.cl/usuarios-sin-tag-informacion-importante')}: desde esa fecha la regularización dejó de ser un pase único para todas las autopistas urbanas y pasó a hacerse <strong>por cada autopista que usaste</strong>, a través del portal ${ext('pasastesintag.cl', 'https://pasastesintag.cl/')}.</p>
<p>Antes de eso ya había un cambio importante: desde el 1 de marzo de 2023 el pase diario solo podía comprarse <em>después</em> de circular, entre los días 11 y 30. Por eso muchos conductores siguen buscando "comprar pase diario" antes de salir a la carretera, cuando hoy el trámite es siempre posterior al viaje.</p>
<aside class="callout callout--legal"><strong>Lo esencial:</strong> si pasas por un pórtico sin TAG o con el TAG inhabilitado, tienes <strong>desde el día 11 hasta el día 30 corrido</strong> después del tránsito para pagarlo. Vencido ese plazo, la concesionaria informa la infracción al artículo 114 de la Ley de Tránsito y además te cobrará los tránsitos con intereses y gastos de cobranza.</aside>
<p>Cada concesionaria define cómo cobra al usuario sin contrato: algunas cobran pórtico por pórtico con un recargo sobre la tarifa normal y otras mantienen un pase diario propio. El mapa de ${ext('pasastesintag.cl', 'https://pasastesintag.cl/')} muestra el trazado de cada autopista urbana e interurbana con sistema <em>free flow</em> y el enlace para pagar en cada una. Si quieres estimar el gasto antes de salir, la <a href="/pase-tardio-tag">herramienta de pago tardío TAG</a> calcula la fecha límite de tu tránsito.</p>`,
      },
      {
        id: 'como-pagar-transitos-sin-tag',
        title: 'Cómo pagar los tránsitos sin TAG en pasastesintag.cl',
        level: 2,
        html: `<ol class="steps">
<li><strong>Anota la fecha y la hora de tu viaje.</strong> El plazo se cuenta desde el día del tránsito, no desde que te acuerdas de pagarlo.</li>
<li><strong>Espera hasta el día 11.</strong> Las concesionarias procesan las lecturas de los pórticos y las publican desde el día 11 corrido. Si consultas antes, lo normal es que no aparezca nada.</li>
<li><strong>Entra a pasastesintag.cl</strong> e ingresa la patente <strong>sin dígito verificador</strong>. El portal muestra los tránsitos pendientes por autopista.</li>
<li><strong>Paga en cada autopista</strong> desde el enlace del portal, con tarjeta de débito o crédito. Algunas concesionarias también aceptan el pago en sus oficinas o en redes de recaudación.</li>
<li><strong>Descarga el comprobante.</strong> Varias autopistas emiten un certificado de regularización que puedes verificar en su sitio. Guárdalo hasta que pase el plazo de reclamo.</li>
</ol>
<p>Las autopistas interurbanas con pórticos <em>free flow</em> que no estaban adheridas al antiguo pase, como la Ruta 68 a Valparaíso, la Ruta 78 a San Antonio, la Ruta 57 a Los Andes, Autovía Santiago–Lampa o el Acceso Nororiente, tienen sus propios canales de pago tardío, también enlazados desde el portal. En el caso de las rutas de RutaPass, por ejemplo, vencidos los 30 días los tránsitos se cobran con un recargo de 25% sobre el valor de cada pórtico, además de la infracción.</p>
<p>Para estimar cuánto cuesta circular a diario por autopistas con o sin TAG, usa la <a href="/calculadoras/calculadora-costo-tag">calculadora de costo de TAG</a>.</p>`,
      },
      {
        id: 'multa-por-pasar-sin-tag',
        title: 'Qué pasa si no pagas: la multa de 1 UTM',
        level: 2,
        html: `<p>Circular por una vía con cobro electrónico sin un dispositivo habilitado es una infracción al ${ext('artículo 114 de la Ley 18.290 de Tránsito', 'https://www.bcn.cl/leychile/navegar?i=1007469')}, calificada como grave, con una multa de <strong>1 UTM</strong>. En diciembre de 2026 la UTM vale <strong>$72.802</strong>, así que cada multa equivale a esa cifra. Si en un mismo día pasas por varios pórticos, se considera una sola infracción por día.</p>
<p>El circuito de una multa TAG funciona así:</p>
<ol class="steps">
<li>Pasan los 30 días sin regularizar y la concesionaria informa la infracción al Ministerio de Obras Públicas.</li>
<li>La municipalidad donde ocurrió el tránsito notifica la multa por carta certificada al dueño inscrito del vehículo, con la opción de pagarla en la tesorería municipal.</li>
<li>Si no se paga, la denuncia pasa al Juzgado de Policía Local, que puede aplicar la multa.</li>
<li>Si la multa queda impaga, se anota en el <strong>Registro de Multas de Tránsito No Pagadas</strong> del Registro Civil y bloquea la renovación del permiso de circulación hasta pagarla.</li>
</ol>
<p>Ojo con la diferencia entre los dos cobros: la <strong>multa</strong> es una sanción municipal, mientras que la <strong>deuda por los tránsitos</strong> se paga a la concesionaria. Pagar la multa no extingue la deuda con la autopista, y la autopista puede demandar el cobro de peajes impagos ante el juzgado de tu domicilio. Para comparar esta multa con otras infracciones de tránsito, usa la <a href="/calculadoras/calculadora-multas-transito">calculadora de multas de tránsito</a>.</p>`,
      },
      {
        id: 'ley-21547-rebaja-multas-tag',
        title: 'Ley 21.547: rebaja de 80% y pago del 20% de las multas TAG',
        level: 2,
        html: `<p>La Ley 21.547, publicada en marzo de 2023, creó dos beneficios para quienes acumulan multas por circular sin TAG. Según la ${ext('guía de Ley Fácil de la Biblioteca del Congreso', 'https://www.bcn.cl/api-leyfacil/servicio/ObtenerGuiaPublicadaHTML?uri=sitio-electronico-unificado-para-el-pago-de-autopistas')}, funcionan así:</p>
<div class="table-responsive"><table><thead><tr><th>Beneficio</th><th>Cuánto pagas</th><th>Condición</th><th>Dónde se pide</th></tr></thead><tbody>
<tr><td>Rebaja de la multa</td><td>Pagas el 20% (rebaja de 80%)</td><td>No estar en mora con las concesionarias por cobros de los últimos 5 años</td><td>Municipalidad o Juzgado de Policía Local, antes de la sentencia</td></tr>
<tr><td>Extinción de multas anotadas en el Registro Civil</td><td>El menor monto entre el 20% del total de multas TAG de la patente y 100 UTM</td><td>Ser el dueño inscrito, pagar los permisos de años anteriores y las otras multas del registro</td><td>Municipalidad donde renuevas o pagas atrasado el permiso de circulación</td></tr>
</tbody></table></div>
<p>El segundo beneficio se puede pagar en una sola cuota junto con el permiso de circulación o mediante un <strong>convenio de hasta 48 cuotas mensuales en UTM, sin intereses</strong>, firmado con la municipalidad. Solo aplica a multas no prescritas por circular sin TAG o por no pago del TAG; las demás multas del registro se pagan completas.</p>
<div class="numeric-example">
<h3>Ejemplo: tres multas TAG anotadas en el Registro Civil</h3>
<p>Una patente tiene tres multas de 1 UTM cada una por circular sin TAG. Al valor de diciembre de 2026 suman <strong>3 UTM = $218.406</strong>. Con el beneficio de extinción, el dueño paga el 20%: <strong>$43.681</strong>. Si tuviera diez multas (10 UTM, $728.020), pagaría $145.604, o unas 48 cuotas cercanas a $3.033 cada una, siempre expresadas en UTM y reajustadas según su valor al momento del pago.</p>
</div>
<p>La ley exige que la falta de mora con las autopistas se revise en un sitio electrónico unificado que deben crear las concesionarias. Mientras ese sitio no opere, una norma transitoria permite aplicar la rebaja sin esa verificación; pregunta en tu municipalidad cómo la están aplicando antes de pagar. El calendario del permiso 2027 está en el artículo sobre <a href="/blog/permiso-circulacion-2027-calcular-plazo">permiso de circulación 2027</a>, y puedes estimar su monto con la <a href="/calculadoras/calculadora-permiso-circulacion">calculadora de permiso de circulación</a>.</p>`,
      },
      {
        id: 'pagar-tag-con-rut',
        title: 'Pagar TAG con RUT: qué se paga con RUT y qué con patente',
        level: 2,
        html: `<p>Mucha gente busca "pagar TAG con RUT" y termina en el portal equivocado. La regla es simple: la <strong>cuenta mensual del TAG se paga con el RUT del titular del contrato</strong>, y los <strong>tránsitos sin TAG se buscan con la patente</strong>.</p>
<div class="table-responsive"><table><thead><tr><th>Trámite</th><th>Dato que piden</th><th>Dónde</th></tr></thead><tbody>
<tr><td>Pagar la boleta mensual de una autopista</td><td>RUT del titular</td><td>Sitio de la concesionaria (Autopase, Costanera Norte, Vespucio Sur, Vespucio Norte y otras)</td></tr>
<tr><td>Pagar las cuentas de varias autopistas a la vez</td><td>RUT del titular</td><td>Redes de recaudación como Unired (TAG Total) o Servipag (Pago Total TAG)</td></tr>
<tr><td>Pagar tránsitos sin TAG</td><td>Patente</td><td>pasastesintag.cl y el canal de cada autopista</td></tr>
<tr><td>Revisar si el TAG está habilitado</td><td>Patente</td><td>Consulta de estado de TAG en las concesionarias</td></tr>
<tr><td>Revisar multas impagas del vehículo</td><td>Patente</td><td>Registro Civil y municipalidades</td></tr>
</tbody></table></div>
<p>Como el TAG es interoperable, un mismo dispositivo sirve en todas las autopistas, pero <strong>cada concesionaria factura por separado</strong>. Si dejas impaga la boleta de una, el TAG puede quedar inhabilitado solo en esa autopista y seguir funcionando en las demás; en la inhabilitada pasarás como usuario sin TAG y tendrás que pagar esos tránsitos en el plazo de 30 días.</p>
<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">i</span><div class="callout__body"><strong>Evita estafas:</strong> paga solo en los sitios de las concesionarias, en pasastesintag.cl o en redes de recaudación conocidas. Desconfía de mensajes de texto o correos que dicen que tienes una deuda TAG y traen un enlace de pago: las concesionarias no piden datos de tarjeta por SMS.</div></aside>`,
      },
      {
        id: 'mi-tag-zona-clientes',
        title: '"Mi TAG": cómo revisar tu cuenta, boletas y tránsitos',
        level: 2,
        html: `<p>Cuando alguien busca "mi TAG" normalmente quiere entrar a la zona de clientes de su concesionaria para ver la boleta, los tránsitos facturados y no facturados o el estado del dispositivo. Cada autopista tiene la suya, con acceso por RUT y clave:</p>
<ul>
<li><strong>Autopista Central:</strong> la red ${ext('Autopase', 'https://www.autopase.cl/')} reúne en una sola boleta los servicios asociados al TAG de Autopista Central y otras concesiones, y su zona de clientes permite descargar boletas, hacer convenios de pago y suscribir el cargo automático.</li>
<li><strong>Costanera Norte y Vespucio Sur:</strong> tienen oficina virtual propia, pago en línea y centros de atención presencial.</li>
<li><strong>Rutas interurbanas de RutaPass</strong> (Ruta 68, Ruta 78 y otras): se gestionan en Mi RutaPass, con pago por RUT en su opción Paga Fácil.</li>
</ul>
<p>Revisa la boleta todos los meses aunque tengas pago automático: es la forma más rápida de detectar un TAG que dejó de leer en un pórtico, una patente mal asociada o cobros por un auto que ya vendiste. Si vendes el auto, devuelve el TAG o da de baja el contrato; si no, seguirás figurando como titular.</p>`,
      },
      {
        id: 'tag-a-domicilio',
        title: 'TAG a domicilio: cómo pedirlo y cuánto cuesta el despacho',
        level: 2,
        html: `<p>Hoy no es necesario ir a una oficina para obtener un TAG. Las concesionarias urbanas ofrecen despacho a domicilio a través de empresas asociadas:</p>
<div class="table-responsive"><table><thead><tr><th>Concesionaria</th><th>Canal de TAG a domicilio</th><th>Cobertura</th></tr></thead><tbody>
<tr><td>Costanera Norte y Vespucio Sur</td><td>Servicio prestado por Envía Express, enlazado desde ${ext('Vespucio Sur', 'https://www.vespuciosur.cl/televia-tag/tag-a-domicilio')} y Costanera Norte</td><td>Santiago y principales ciudades de todas las regiones</td></tr>
<tr><td>Autopista Central</td><td>Formulario "Obtén TAG a domicilio" desde Autopase</td><td>Según cobertura publicada en el formulario</td></tr>
</tbody></table></div>
<p>En el servicio de Costanera Norte y Vespucio Sur, el despacho estándar se publicaba en diciembre de 2026 desde <strong>$9.100 más IVA</strong> en la Región Metropolitana y desde <strong>$11.600 más IVA</strong> en regiones, aparte del arriendo mensual del dispositivo que cobra la concesionaria con la que firmas el contrato. El proceso es en línea:</p>
<ol class="steps">
<li>Completa el formulario con tus datos y los del vehículo.</li>
<li>Adjunta tu cédula y un documento que acredite el dominio: padrón, certificado de anotaciones vigentes de hasta 30 días, contrato de compraventa con firma electrónica o solicitud de inscripción ingresada en el Registro Civil.</li>
<li>Verifica tu identidad con biometría facial o ClaveÚnica.</li>
<li>Paga, y la concesionaria activa el contrato y te avisa por correo. Desde ese momento puedes circular, pero debes instalar el TAG apenas lo recibas.</li>
</ol>
<p>Si no tienes el padrón a mano, el ${ext('certificado de anotaciones vigentes', 'https://www.chileatiende.gob.cl/fichas/3370')} se descarga en línea en el Registro Civil con ClaveÚnica y cuesta $1.560 desde abril de 2026.</p>`,
      },
      {
        id: 'tag-vespucio-sur-costanera-autopista-central',
        title: 'TAG Vespucio Sur, Costanera Norte y Autopista Central: qué cambia',
        level: 2,
        html: `<p>Un error común es pensar que el TAG de Vespucio Sur solo sirve en Vespucio Sur. El dispositivo es <strong>interoperable</strong>: según las propias concesionarias, funciona en Vespucio Sur, Autopista Central, Costanera Norte, Vespucio Norte, Acceso Vial al Aeropuerto, Túnel San Cristóbal y en las autopistas interurbanas con telepeaje. Lo que cambia según dónde lo contrates es:</p>
<ul>
<li><strong>Quién te cobra el arriendo mensual del dispositivo:</strong> la concesionaria con la que firmaste el contrato.</li>
<li><strong>Dónde lo devuelves o cambias</strong> si vendes el auto.</li>
<li><strong>A qué oficina vas</strong> si el dispositivo falla.</li>
</ul>
<p>Los tránsitos, en cambio, siempre los factura la autopista por la que pasaste. Si usas a diario Vespucio Sur y Autopista Central, recibirás dos boletas distintas, aunque tengas un solo TAG. Algunas plazas de peaje interurbanas con barrera piden suscribir antes un TAG emitido por otra concesionaria; revísalo si viajas seguido a la costa o al sur.</p>
<p>Para ver cuánto pagarías al mes por tus trayectos habituales, combina la <a href="/calculadoras/calculadora-costo-tag">calculadora de costo de TAG</a> con el simulador de <a href="/peajes-chile">peajes de Chile</a>.</p>`,
      },
      {
        id: 'multas-tag-por-patente',
        title: 'Multas TAG por patente: dónde consultarlas',
        level: 2,
        html: `<p>Para saber si tu auto tiene multas TAG hay tres lugares, según en qué etapa esté la infracción:</p>
<div class="table-responsive"><table><thead><tr><th>Etapa</th><th>Dónde consultar</th><th>Con qué dato</th></tr></thead><tbody>
<tr><td>Multa recién cursada</td><td>Municipalidad donde ocurrió el tránsito (varias tienen portal de pago de multas TAG)</td><td>Patente o RUT</td></tr>
<tr><td>Denuncia en curso</td><td>Juzgado de Policía Local de esa comuna</td><td>Patente y número de causa</td></tr>
<tr><td>Multa impaga anotada</td><td>Registro de Multas de Tránsito No Pagadas del Registro Civil</td><td>Patente</td></tr>
</tbody></table></div>
<p>Si vas a comprar un auto usado, pide al vendedor el certificado de multas no pagadas además del certificado de anotaciones vigentes: las multas impagas siguen a la patente y bloquean el permiso de circulación del nuevo dueño hasta que se paguen. Pregunta también por la deuda TAG con las concesionarias, que no aparece en esos certificados porque es un cobro entre privados.</p>
<p>Para el panorama completo de permisos, revisión técnica y multas del vehículo, revisa la guía de <a href="/guias/vehiculos-chile-permiso-multas">vehículos en Chile: permiso y multas</a>.</p>`,
      },
      {
        id: 'tag-auto-arrendado-y-regiones',
        title: 'Autos arrendados, autos de regiones y motos: casos especiales',
        level: 2,
        html: `<p>Tres situaciones generan muchas multas TAG porque el conductor no sabe que pasó por un pórtico:</p>
<ul>
<li><strong>Auto arrendado:</strong> la mayoría de las arrendadoras incluyen un TAG en el vehículo y después cobran los tránsitos a la tarjeta del cliente, muchas veces con un cargo administrativo. Pregunta al retirar el auto si tiene TAG habilitado y cuánto cobran por cada día de uso de autopistas; si el auto no tiene TAG, la multa llegará a la empresa y esta la traspasará a tu tarjeta.</li>
<li><strong>Autos de regiones que visitan Santiago:</strong> basta un viaje al aeropuerto o a la costa para cruzar Vespucio, Costanera Norte o la Autopista Central. Si no tienes TAG, anota el recorrido y paga en pasastesintag.cl entre el día 11 y el 30. Si vienes seguido a la capital, el arriendo mensual del dispositivo puede salir más barato que regularizar cada viaje.</li>
<li><strong>Motos:</strong> también deben circular con TAG por las autopistas urbanas y pagan su propia tarifa. Las concesionarias entregan dispositivos para motocicletas en sus centros de atención.</li>
</ul>
<p>En todos estos casos la regla de los 30 días es la misma: el plazo corre desde el tránsito y vence aunque no hayas recibido ningún aviso.</p>`,
      },
      {
        id: 'checklist-tag-2027',
        title: 'Checklist TAG para el verano de 2027',
        level: 2,
        html: `<ol class="steps">
<li><strong>Antes de salir:</strong> revisa que tu TAG esté habilitado y bien instalado en el parabrisas.</li>
<li><strong>Si no tienes TAG:</strong> anota fecha y hora de cada paso por autopista y crea un recordatorio para el día 11.</li>
<li><strong>Entre el día 11 y el 30:</strong> paga en pasastesintag.cl con la patente sin dígito verificador.</li>
<li><strong>Cada mes:</strong> paga las boletas con el RUT del titular y revisa los tránsitos.</li>
<li><strong>Si ya tienes multas:</strong> evalúa la extinción pagando el 20% al renovar el permiso de circulación, al contado o en hasta 48 cuotas.</li>
<li><strong>Si vendes el auto:</strong> da de baja el contrato TAG o transfiérelo.</li>
</ol>
<p>Con un TAG habilitado no tendrás que recordar plazos, y el costo de arriendo mensual del dispositivo suele ser menor que una sola multa de 1 UTM.</p>`,
      },
    ],
  },

  // ============================================
  // GUÍA 4: AFP y DICOM 2027
  // ============================================
  {
    slug: 'afp-y-dicom-chile-2027-consultar-afiliacion-certificados',
    title: 'A qué AFP pertenezco y DICOM gratis: guía 2027',
    intent:
      '¿Cómo saber a qué AFP pertenezco, cómo descargo el certificado de cotizaciones de mi AFP y cómo reviso gratis y sin estafas si estoy en DICOM o cuánto debo en el sistema financiero?',
    description:
      'Cómo saber a qué AFP perteneces con tu RUT en la Superintendencia de Pensiones, descargar cotizaciones de las 7 AFP y ver gratis tus deudas en CMF y DICOM.',
    category: 'previsional',
    categoryLabel: 'Previsión y pensiones',
    keywords: [
      'dicom',
      'a que afp pertenezco',
      'cotizaciones afp habitat',
      'certificado de cotizaciones afp modelo',
      'afp capital',
      'planvital afp',
      'informe de deudas cmf',
      'dicom gratis',
    ],
    publishedAt: PUBLISHED,
    updatedAt: UPDATED,
    readingTime: 13,
    relatedCalculators: [
      'calculadora-comparador-afp',
      'calculadora-simulador-pension-afp',
      'calculadora-simulador-apv',
    ],
    relatedArticles: [
      'cambio-afp-2026-como-hacerlo',
      'comparativa-comisiones-afp-2026',
      'reforma-pensiones-2027-que-cambia',
      'cuanto-valen-puntos-cmr-falabella-millas-latam-2027',
    ],
    sources: [
      { label: 'Superintendencia de Pensiones · Consulta de afiliación', url: 'https://www.spensiones.cl/portal/institucional/597/w3-article-15721.html' },
      { label: 'Superintendencia de Pensiones · Certificado de afiliación', url: 'https://www.spensiones.cl/apps/certificados/formCertificadoAfiliacion.php' },
      { label: 'CMF · Conoce tu Deuda (Registro de Deuda Consolidada)', url: 'https://conocetudeuda.cmfchile.cl/' },
      { label: 'CMF · Conoce tu deuda - REDEC', url: 'https://www.cmfchile.cl/portal/principal/623/w4-propertyvalue-49614.html' },
      { label: 'ChileAtiende · Informe de deudas del sistema financiero', url: 'https://www.chileatiende.gob.cl/fichas/2614' },
      { label: 'BCN · Ley 19.628 sobre protección de la vida privada', url: 'https://www.bcn.cl/leychile/Navegar?idNorma=141599' },
      { label: 'Boletín Comercial (CCS) · Derechos del titular', url: 'https://boletincomercial.cl/portalpersonasbic/derechos-titular' },
      { label: 'Dirección del Trabajo · Cotizaciones previsionales', url: 'https://www.dt.gob.cl' },
    ],
    sections: [
      {
        id: 'a-que-afp-pertenezco',
        title: 'A qué AFP pertenezco: la consulta oficial con tu RUT',
        level: 2,
        html: `<p>La forma oficial y gratuita de saber a qué AFP estás afiliado es la ${ext('Consulta de Afiliación de la Superintendencia de Pensiones', 'https://www.spensiones.cl/portal/institucional/597/w3-article-15721.html')}. No necesitas ClaveÚnica ni ningún documento: ingresas tu RUT sin puntos y el sistema muestra al instante en qué AFP estás y si estás incorporado al Seguro de Cesantía (AFC).</p>
<ol class="steps">
<li>Entra a la consulta de afiliación en spensiones.cl.</li>
<li>Escribe tu RUT sin puntos.</li>
<li>Haz clic en Buscar y revisa la AFP que aparece.</li>
<li>Si necesitas un documento para presentar, genera el ${ext('Certificado de Afiliación en PDF', 'https://www.spensiones.cl/apps/certificados/formCertificadoAfiliacion.php')}, que se emite con la información que entregan las AFP.</li>
</ol>
<aside class="callout callout--legal"><strong>Desfase de un mes:</strong> la Superintendencia actualiza la información al último día hábil del mes anterior a la consulta. Si te cambiaste de AFP en diciembre de 2026, la consulta puede seguir mostrando la AFP antigua hasta que se procese el traspaso, que demora alrededor de un mes.</aside>
<p>Saber tu AFP importa por tres motivos prácticos: para descargar tus certificados, para revisar la comisión que te cobran cada mes y para decidir si te conviene cambiarte. Si llevas años sin revisar, es posible que estés en la AFP que te asignó la licitación de nuevos afiliados al empezar a trabajar y no en la que elegirías hoy.</p>`,
      },
      {
        id: 'las-7-afp-de-chile',
        title: 'Las 7 AFP de Chile y dónde descargar tus cotizaciones',
        level: 2,
        html: `<p>En Chile operan siete administradoras de fondos de pensiones. Todas permiten descargar el certificado de cotizaciones desde su sitio o aplicación, con tu RUT y una clave de acceso propia de la AFP o con ClaveÚnica, según la administradora.</p>
<div class="table-responsive"><table><thead><tr><th>AFP</th><th>Sitio web</th><th>Cómo entras</th></tr></thead><tbody>
<tr><td>AFP Capital</td><td>afpcapital.cl</td><td>RUT y clave de la AFP</td></tr>
<tr><td>AFP Cuprum</td><td>cuprum.cl</td><td>RUT y clave de la AFP</td></tr>
<tr><td>AFP Habitat</td><td>afphabitat.cl</td><td>RUT y clave de la AFP</td></tr>
<tr><td>AFP Modelo</td><td>afpmodelo.cl</td><td>RUT y clave de la AFP</td></tr>
<tr><td>AFP PlanVital</td><td>planvital.cl</td><td>RUT y clave de la AFP</td></tr>
<tr><td>AFP ProVida</td><td>provida.cl</td><td>RUT y clave de la AFP</td></tr>
<tr><td>AFP Uno</td><td>afpuno.cl</td><td>RUT y clave de la AFP</td></tr>
</tbody></table></div>
<p>La clave se pide la primera vez desde el mismo sitio de la AFP, normalmente validando tu identidad con el número de documento de la cédula o con ClaveÚnica. Varias administradoras permiten además descargar certificados desde su aplicación móvil.</p>
<p>La comisión que cobra cada AFP sobre tu sueldo imponible es distinta y es lo único en que difieren los costos de administración del ahorro obligatorio. Compárala con tu sueldo real en el <a href="/calculadoras/calculadora-comparador-afp">comparador de AFP</a> y revisa el ranking completo en la guía de <a href="/guias/afp-mas-barata-comisiones-chile">AFP más barata y comisiones</a>.</p>`,
      },
      {
        id: 'certificado-de-cotizaciones-afp',
        title: 'Certificado de cotizaciones: Habitat, Modelo, Capital y las demás',
        level: 2,
        html: `<p>El certificado de cotizaciones muestra, mes a mes, qué empleador declaró y pagó cotizaciones a tu nombre, la remuneración imponible informada y el monto ingresado a tu cuenta. Las búsquedas más frecuentes son "cotizaciones AFP Habitat" y "certificado de cotizaciones AFP Modelo", pero el procedimiento es casi idéntico en las siete:</p>
<ol class="steps">
<li>Ingresa al sitio de tu AFP con RUT y clave.</li>
<li>Busca la sección de certificados (suele llamarse "Certificados" o "Mis certificados").</li>
<li>Elige el tipo: <strong>cotizaciones de los últimos 12 meses</strong>, de un período que tú defines o el <strong>histórico</strong> completo.</li>
<li>Descarga el PDF. La mayoría incluye un código de verificación para que un tercero valide que es auténtico.</li>
</ol>
<div class="table-responsive"><table><thead><tr><th>Para qué te lo piden</th><th>Qué certificado conviene</th></tr></thead><tbody>
<tr><td>Crédito hipotecario o de consumo</td><td>Cotizaciones de los últimos 12 o 24 meses</td></tr>
<tr><td>Arriendo de una propiedad</td><td>Últimos 12 meses, junto con liquidaciones de sueldo</td></tr>
<tr><td>Postulación a subsidios habitacionales</td><td>El período que indique la convocatoria</td></tr>
<tr><td>Revisar lagunas antes de pensionarte</td><td>Histórico completo</td></tr>
<tr><td>Trabajadores independientes</td><td>Cotizaciones pagadas en la Operación Renta</td></tr>
</tbody></table></div>
<p>Los certificados son gratuitos para el afiliado. Si alguien te ofrece "conseguir" tu certificado de cotizaciones a cambio de un pago, es innecesario: lo descargas tú mismo en minutos.</p>`,
      },
      {
        id: 'lagunas-y-cotizaciones-impagas',
        title: 'Lagunas y cotizaciones impagas: qué revisar en el certificado',
        level: 2,
        html: `<p>El certificado sirve para detectar dos problemas que afectan directamente tu pensión futura:</p>
<ul>
<li><strong>Lagunas:</strong> meses sin cotizaciones porque estuviste cesante, trabajaste a honorarios sin cotizar o en la informalidad. No se pueden rellenar con cotizaciones atrasadas por tu cuenta, pero conviene identificarlas para estimar su efecto con el <a href="/calculadoras/calculadora-simulador-pension-afp">simulador de pensión AFP</a>.</li>
<li><strong>Cotizaciones declaradas y no pagadas:</strong> el empleador te descontó la cotización del sueldo y la declaró, pero no la enteró en la AFP. En el certificado suele aparecer como "declarada y no pagada" o con la marca de deuda previsional.</li>
</ul>
<p>El empleador debe declarar y pagar las cotizaciones hasta el día 10 del mes siguiente, o hasta el día 13 si lo hace en forma electrónica. Si descubres cotizaciones impagas, la AFP está obligada a iniciar la cobranza, y puedes reclamar en la AFP o ante la ${ext('Dirección del Trabajo', 'https://www.dt.gob.cl')}. Si el contrato terminó, el despido no produce el efecto de poner término al contrato mientras el empleador no pague las cotizaciones adeudadas.</p>
<p>Para aumentar el monto de la pensión además de las cotizaciones obligatorias, compara el ahorro voluntario con beneficio tributario en el <a href="/calculadoras/calculadora-simulador-apv">simulador de APV</a>. Los cambios que trae la reforma previsional están en <a href="/blog/reforma-pensiones-2027-que-cambia">reforma de pensiones 2027: qué cambia</a>.</p>`,
      },
      {
        id: 'seguro-de-cesantia-afc-certificado',
        title: 'Seguro de Cesantía (AFC): el otro certificado que te pueden pedir',
        level: 2,
        html: `<p>La consulta de afiliación de la Superintendencia también indica si estás incorporado a la <strong>Administradora de Fondos de Cesantía (AFC)</strong>. Es una cuenta distinta de la AFP: financia el Seguro de Cesantía y tiene sus propios certificados, que se descargan en ${ext('afc.cl', 'https://www.afc.cl')} con tu RUT y clave.</p>
<div class="table-responsive"><table><thead><tr><th>Tipo de contrato</th><th>Aporte del trabajador</th><th>Aporte del empleador</th></tr></thead><tbody>
<tr><td>Indefinido</td><td>0,6% de la remuneración imponible</td><td>2,4%</td></tr>
<tr><td>Plazo fijo, por obra o servicio</td><td>No aporta</td><td>3%</td></tr>
</tbody></table></div>
<p>El certificado de cotizaciones de la AFC se pide, por ejemplo, para cobrar el seguro después de un despido o para comprobar continuidad laboral en un crédito. Revísalo con el mismo criterio que el de la AFP: cada mes trabajado con contrato debería tener su cotización pagada. Si un empleador no pagó, el trabajador igual puede reclamar y la AFC inicia la cobranza.</p>
<p>Si te quedaste sin trabajo y quieres saber cuánto recibirías, simula los giros con la <a href="/calculadoras/calculadora-seguro-cesantia">calculadora de seguro de cesantía</a>.</p>`,
      },
      {
        id: 'que-es-dicom',
        title: 'Qué es DICOM y en qué se diferencia del informe de la CMF',
        level: 2,
        html: `<p><strong>DICOM</strong> es el nombre comercial del registro de morosidades de <strong>Equifax</strong>, una empresa privada. Reúne deudas impagas y protestos que informan bancos, casas comerciales y otros acreedores, y lo consultan empresas antes de dar un crédito o arrendar. No es un registro del Estado. Junto a él existe el <strong>Boletín Comercial</strong> de la Cámara de Comercio de Santiago, que publica protestos y morosidades.</p>
<p>Distinto es el <strong>Registro de Deuda Consolidada (REDEC)</strong>, un registro público creado por la Ley 21.680 y administrado por la ${ext('Comisión para el Mercado Financiero', 'https://www.cmfchile.cl/portal/principal/623/w4-propertyvalue-49614.html')}, que rige en plenitud desde el 1 de abril de 2026. Muestra todas tus deudas con las entidades que reportan, <strong>estén al día o en mora</strong>, e incorporó además de los bancos a casas comerciales, cajas de compensación y otros prestamistas grandes.</p>
<div class="table-responsive"><table><thead><tr><th></th><th>DICOM (Equifax)</th><th>Informe de deudas CMF (REDEC)</th></tr></thead><tbody>
<tr><td>Quién lo administra</td><td>Empresa privada</td><td>Comisión para el Mercado Financiero</td></tr>
<tr><td>Qué muestra</td><td>Morosidades y protestos informados</td><td>Todas las deudas, al día y morosas, con montos y tipo de crédito</td></tr>
<tr><td>Cuánto cuesta consultar lo propio</td><td>Gratis por ley (ver abajo)</td><td>Gratis, sin límite de veces</td></tr>
<tr><td>Cómo se pide</td><td>Sitio o formulario de Equifax</td><td>Portal Conoce tu Deuda con ClaveÚnica</td></tr>
<tr><td>Ley principal</td><td>Ley 19.628 y Ley 20.575</td><td>Ley 21.680</td></tr>
</tbody></table></div>`,
      },
      {
        id: 'como-ver-dicom-gratis',
        title: 'Cómo ver gratis si estás en DICOM y cuánto debes',
        level: 2,
        html: `<p>Hay tres caminos gratuitos y oficiales. Conviene usar al menos dos, porque cada uno muestra una parte distinta de tu situación:</p>
<h3>1. Informe de deudas de la CMF (el más completo)</h3>
<ol class="steps">
<li>Entra a ${ext('Conoce tu Deuda', 'https://conocetudeuda.cmfchile.cl/')} con tu RUT y ClaveÚnica.</li>
<li>Ingresa el código de verificación que llega al correo registrado en tu ClaveÚnica.</li>
<li>Revisa institución, tipo de crédito, monto y estado de pago, y descarga el informe.</li>
</ol>
<p>Según ${ext('ChileAtiende', 'https://www.chileatiende.gob.cl/fichas/2614')}, la información se actualiza semanalmente con un desfase de 10 a 20 días: una deuda que pagaste ayer puede seguir apareciendo unos días. También se puede pedir en persona con la cédula en la oficina de la CMF o en sucursales ChileAtiende.</p>
<h3>2. Informe gratuito de Equifax (Ley 20.575)</h3>
<p>Equifax entrega gratis, <strong>una vez cada cuatro meses</strong>, el informe establecido por la Ley 20.575, solicitándolo en su sitio con tu RUT y el número de documento de la cédula. Ese informe muestra quiénes consultaron tu información comercial. Si en algún paso te piden tarjeta de crédito, estás en un producto pagado y no lo necesitas.</p>
<h3>3. Derecho de acceso del artículo 12 de la Ley 19.628</h3>
<p>El ${ext('artículo 12 de la Ley 19.628', 'https://www.bcn.cl/leychile/Navegar?idNorma=141599')} permite exigir a cualquier registro de datos que te informe, de forma absolutamente gratuita, qué datos tiene sobre ti, de dónde provienen y a quién se comunican. En el Boletín Comercial se pide en la sección ${ext('Derechos del Titular', 'https://boletincomercial.cl/portalpersonasbic/derechos-titular')}; en Equifax, por su formulario de contacto, indicando expresamente que se trata del artículo 12 y adjuntando copia de la cédula.</p>
<aside class="callout callout--info"><span class="callout__icon" aria-hidden="true">i</span><div class="callout__body"><strong>Ley 21.719:</strong> la nueva ley de protección de datos personales reemplazará buena parte de la Ley 19.628. Su entrada en vigencia, prevista para el 1 de diciembre de 2026, fue postergada al 15 de octubre de 2027; hasta esa fecha siguen rigiendo las reglas descritas aquí.</div></aside>`,
      },
      {
        id: 'reglas-dicom-cinco-anos',
        title: 'Cuánto dura una deuda en DICOM y qué no pueden publicar',
        level: 2,
        html: `<p>La Ley 19.628 pone límites claros a lo que se puede comunicar sobre tus deudas:</p>
<ul>
<li><strong>No se pueden comunicar deudas con más de cinco años</strong> desde que se hicieron exigibles.</li>
<li><strong>No se pueden comunicar deudas pagadas o extinguidas</strong> por otro modo legal. Cuando pagas, el acreedor debe informarlo para que se elimine la anotación.</li>
<li>Con la Ley 20.575, la información comercial solo puede usarse para evaluar riesgo comercial y crediticio: <strong>no puede exigirse en procesos de selección de personal</strong>, admisión escolar, atención médica de urgencia ni postulación a cargos públicos.</li>
</ul>
<p>El REDEC de la CMF sigue una regla parecida: mantiene información de deudas de hasta cinco años y no incluye las prescritas ni las obligaciones suspendidas. Si en algún informe aparece una deuda que no reconoces, puede ser un error del acreedor o una señal de suplantación de identidad: reclama primero ante la entidad que la informó y, si no responde, ante la CMF o el SERNAC según corresponda.</p>
<div class="numeric-example">
<h3>Ejemplo: deuda pagada que sigue apareciendo</h3>
<p>Pagaste el 2 de diciembre de 2026 una cuota atrasada de una tarjeta de una casa comercial. El 9 de diciembre aún figura morosa en el informe CMF. Es esperable por el desfase de 10 a 20 días de la actualización semanal. Si a mediados de enero de 2027 todavía aparece, guarda el comprobante de pago y reclama al acreedor por escrito.</p>
</div>`,
      },
      {
        id: 'que-hacer-si-estas-en-dicom',
        title: 'Si estás en DICOM: pasos para ordenar las deudas',
        level: 2,
        html: `<p>Aparecer en DICOM no impide trabajar ni abrir una cuenta vista, pero sí dificulta obtener créditos, arrendar o comprar en cuotas. El camino para salir depende de cuántas deudas tienes y de si puedes pagarlas:</p>
<ol class="steps">
<li><strong>Haz el inventario completo.</strong> Descarga el informe CMF, que muestra todas tus deudas, y compáralo con el informe de Equifax para saber cuáles están publicadas como morosas.</li>
<li><strong>Ordena por costo.</strong> Las deudas de tarjetas y avances en efectivo suelen tener las tasas más altas; los créditos hipotecarios, las más bajas. Prioriza pagar o renegociar las más caras.</li>
<li><strong>Negocia con cada acreedor.</strong> Pide por escrito una propuesta de repactación con el monto total, el número de cuotas y la tasa, y compárala con la tasa máxima convencional vigente antes de firmar.</li>
<li><strong>Exige el aviso de pago.</strong> Al pagar o repactar, pide un comprobante y verifica después que la anotación desaparezca del registro.</li>
<li><strong>Si las deudas te superan:</strong> la Superintendencia de Insolvencia y Reemprendimiento (Superir) ofrece un procedimiento gratuito de renegociación para personas deudoras que cumplen los requisitos de la Ley 20.720, con una propuesta conjunta a todos los acreedores. Revisa en su sitio si calificas antes de contratar asesorías pagadas.</li>
</ol>
<p>Ordenar las deudas también tiene un efecto previsional indirecto: quien paga intereses altos por años suele dejar de ahorrar para la vejez. Una vez saldadas las deudas caras, el mismo monto mensual puede destinarse a ahorro voluntario y simularse en el <a href="/calculadoras/calculadora-simulador-apv">simulador de APV</a>.</p>`,
      },
      {
        id: 'estafas-limpiar-dicom',
        title: 'Cuidado con las estafas para "limpiar DICOM"',
        level: 2,
        html: `<p>Nadie puede "borrar" una deuda vigente de DICOM a cambio de dinero. Las únicas formas de salir del registro son pagar la deuda, renegociarla con el acreedor o que transcurra el plazo legal de cinco años. Desconfía de:</p>
<ul>
<li>Avisos que prometen <strong>limpiar tu DICOM en 24 horas</strong> o "eliminar tu historial".</li>
<li>Sitios que imitan a Equifax o a la CMF y piden pagar por el informe gratuito.</li>
<li>Mensajes con enlaces para "revisar tu deuda" que piden la ClaveÚnica fuera de claveunica.gob.cl.</li>
<li>Ofertas de créditos "sin DICOM" que exigen un pago previo para liberar el préstamo.</li>
</ul>
<p>Los informes oficiales se obtienen gratis en conocetudeuda.cmfchile.cl y en los canales propios de Equifax y del Boletín Comercial. Si ya entregaste tu clave en un sitio dudoso, cámbiala de inmediato en el Registro Civil.</p>`,
      },
      {
        id: 'checklist-afp-dicom-2027',
        title: 'Checklist de inicio de año: AFP y deudas en 15 minutos',
        level: 2,
        html: `<ol class="steps">
<li><strong>Consulta tu AFP</strong> en spensiones.cl con tu RUT.</li>
<li><strong>Descarga el certificado de cotizaciones</strong> de los últimos 12 meses y revisa que todos los meses trabajados estén pagados.</li>
<li><strong>Compara la comisión</strong> de tu AFP con las demás en el comparador.</li>
<li><strong>Descarga tu informe de deudas CMF</strong> con ClaveÚnica y revisa cada línea.</li>
<li><strong>Pide el informe gratuito de Equifax</strong> si quieres saber quién consultó tus datos.</li>
<li><strong>Anota en el calendario</strong> volver a revisar en cuatro meses.</li>
</ol>
<p>Si piensas cambiarte de administradora, el procedimiento paso a paso está en <a href="/blog/cambio-afp-2026-como-hacerlo">cómo cambiarse de AFP</a>, y el panorama del sistema en la guía de <a href="/guias/afp-pension-chile">AFP y pensiones en Chile</a>.</p>`,
      },
    ],
  },
];
