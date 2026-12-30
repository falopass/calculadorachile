import type { Guia } from './guias';

const datos = 'https://www.bcn.cl/leychile/navegar?idNorma=141599';
const consultas = 'https://www.bcn.cl/leychile/navegar?idNorma=1037366';
const equifax = 'https://soluciones.equifax.cl/legal/terminos-y-condiciones';
const boletin = 'https://www.boletincomercial.cl/boletincomercial/derechos-titular';
const quienConsulto = 'https://sec.equifax.cl/compraonline/ficha-producto/8/informe-ley-20575';
const aplazamiento = 'https://www.bcn.cl/leychile/navegar?idNorma=1230520';
const cmf = 'https://www.cmfchile.cl/cmf/principal/Atencion-Ciudadana/Preguntas-frecuentes/Conoce-Tu-deuda-REDEC/';
const cedula = 'https://www.chileatiende.gob.cl/fichas/3430';
const sence = 'https://www.chileatiende.gob.cl/fichas/54910';
const sii = 'https://www.sii.cl/iva/poderes.htm';
const chilexpress = 'https://centrodeayuda.chilexpress.cl/categoria/envio_nacional/3';

export const guiasTramites: Guia[] = [
  {
    slug: 'dicom-gratis-como-saber-si-estoy',
    title: 'Cómo saber si estoy en DICOM gratis con mi RUT',
    intent: '¿Dónde veo mis deudas y cómo corrijo una que ya pagué?',
    description: 'Pide a Equifax el informe gratuito de tus propios datos. El RUT por sí solo no basta. Con ClaveÚnica puedes ver por separado tus deudas en la CMF.',
    category: 'finanzas',
    categoryLabel: 'Finanzas',
    keywords: ['dicom gratis', 'informe de deudas CMF', 'boletín comercial'],
    publishedAt: '2026-12-23',
    updatedAt: '2026-12-30',
    readingTime: 4,
    sections: [
      {
        id: 'equifax',
        title: 'Qué pedir para saber si tienes una deuda informada',
        level: 2,
        modelo: 'mensaje',
        html: `<p>Escribe a <strong>contactanos@equifax.cl</strong> o acude a una sucursal de <a href="${equifax}">Equifax</a>. Pide el informe de la Ley 19.628. Puedes copiar este mensaje y esperar las instrucciones para acreditar tu identidad antes de enviar documentos.</p>
<blockquote contenteditable="true" role="textbox" aria-multiline="true" aria-label="Mensaje para Equifax">Quiero ejercer mi derecho de acceso del artículo 12 de la Ley 19.628. Solicito el informe gratuito de mis datos comerciales, con el origen de cada anotación. ¿Cómo valido mi identidad por un canal seguro?</blockquote>
<p>Busca el nombre del acreedor, la obligación y su vencimiento. Si el documento solo dice quién revisó tu RUT, pediste el registro de consultas. Que un banco te haya consultado no significa que estés en mora.</p>
<table class="tabla-breve"><thead><tr><th scope="col">Dónde mirar</th><th scope="col">Qué incluye y cuánto cuesta</th></tr></thead><tbody>
<tr><th scope="row"><a href="${equifax}">Equifax (DICOM)</a></th><td>Datos comerciales que mantiene la empresa sobre ti, como morosidades y protestos. Acceso gratuito cada seis meses. Los informes comerciales que vende son productos aparte.</td></tr>
<tr><th scope="row"><a href="${boletin}">Boletín Comercial de la CCS</a></th><td>Protestos de cheques, letras y pagarés, cuotas morosas y aclaraciones. Regístrate y pide el informe de la Ley 19.628 en «Derechos del titular», gratis cada seis meses. Los demás certificados pueden tener costo.</td></tr>
<tr><th scope="row"><a href="${cmf}">CMF</a></th><td>Créditos al día y atrasados de las entidades que reportan al Registro de Deuda Consolidada. Gratis cada vez que lo necesites.</td></tr>
</tbody></table>
<p><strong>¿Y el informe gratis cada cuatro meses?</strong> El artículo 3 de la <a href="${consultas}">Ley 20.575</a> permite pedir a los distribuidores el registro de accesos de los últimos doce meses. Sirve para identificar quién consultó tus datos y Equifax lo entrega <a href="${quienConsulto}">gratis en su sitio</a>. Para saber qué información guardan, pide el de la <a href="${datos}">Ley 19.628, artículo 12</a>.</p>`,
      },
      {
        id: 'informe-cmf',
        title: 'Cómo descargar el informe de la CMF con ClaveÚnica',
        level: 2,
        html: `<ol><li>Abre <a href="https://conocetudeuda.cmfchile.cl/">Conoce tu Deuda</a> e ingresa con tu RUN y ClaveÚnica.</li>
<li>Revisa el correo registrado en ClaveÚnica e ingresa el código de verificación en el portal de la CMF. No lo compartas.</li>
<li>Abre el Informe de Deudas y elige la opción de descarga. Guarda el archivo y revisa su fecha de corte antes de comparar los saldos con tus comprobantes.</li></ol>
<p>Si estás preparando una solicitud de <a href="/guias/credito-hipotecario-chile">crédito hipotecario</a>, separa las cuotas que ya pagas de los atrasos. Un crédito al día también figura en este informe. Si además necesitas acreditar ingresos, revisa <a href="/guias/afp-y-dicom-chile-2027-consultar-afiliacion-certificados">cómo descargar tus cotizaciones</a>.</p>`,
      },
      {
        id: 'no-se-publica',
        title: 'Qué deudas no pueden aparecer en DICOM',
        level: 2,
        html: `<p>El <a href="${datos}">artículo 17 de la Ley 19.628</a> prohíbe a los registros comerciales informar estas deudas:</p>
<ul><li>Cuentas de luz, agua, teléfono y gas.</li>
<li>Estudios de cualquier nivel, incluidos el crédito universitario y el Crédito con Aval del Estado (CAE).</li>
<li>Atenciones de salud, sean consultas, exámenes, hospitalizaciones o urgencias, en centros públicos o privados.</li>
<li>Autopistas concesionadas.</li>
<li>Deudas que ya repactaste, renegociaste o novaste.</li></ul>
<p>Que no se publiquen no las borra. Quien te cobra puede seguir haciéndolo. Si encuentras una de ellas en tu informe, pide al registro que la elimine y cita ese artículo.</p>
<p><strong>¿Estás sin trabajo?</strong> Las morosidades que nacieron durante tu cesantía tampoco se pueden informar. Si cobras el seguro, la AFC avisa al Boletín Comercial. Si no estás en el seguro, presenta tu finiquito al Boletín y pide el bloqueo, que es gratuito y dura tres meses, renovables una vez. No se aplica si ya tenías anotaciones en el año anterior al término de tu contrato.</p>`,
      },
      {
        id: 'deuda-pagada',
        title: 'Ya pagué y la deuda sigue apareciendo',
        level: 2,
        modelo: 'mensaje',
        html: `<p><strong>Si aparece en la CMF</strong>, compara la fecha del pago con el corte del informe. Si el saldo está equivocado, pide la rectificación a la entidad que lo informó. Guarda el folio para recurrir a la <a href="${cmf}">CMF</a> si corresponde.</p>
<p><strong>Si es una morosidad comercial</strong>, reúne el comprobante, el número de operación y la anotación. Pide al acreedor que avise al registro y solicita la aclaración directamente al registro con esos antecedentes. Si el acreedor intervino en el pago, tiene hasta siete días hábiles para avisar. Ese plazo es para el aviso, no una garantía de que todos los informes cambien ese día.</p>
<blockquote contenteditable="true" role="textbox" aria-multiline="true" aria-label="Mensaje para corregir una deuda pagada">La obligación [número] con [acreedor] quedó pagada el [fecha]. Adjunto el comprobante. Solicito corregir la anotación de mora y confirmar a qué registro se comunicó el pago.</blockquote>
<p>Los <a href="${datos}">artículos 18 y 19 de la Ley 19.628</a> impiden comunicar la deuda comercial una vez pagada o extinguida. Si sigue impaga, el límite para comunicarla es de <strong>cinco años desde que se hizo exigible</strong>. Cuenta desde que podían exigirte el pago, no desde la última llamada de cobranza. El fin de la publicación por sí solo no extingue la deuda.</p>
<p>Fuentes consultadas el 30 de diciembre de 2026. La nueva ley de datos personales cambiará estas reglas el 15 de octubre de 2027, fecha fijada por la <a href="${aplazamiento}">Ley 21.855</a>. Revisa el detalle completo en <a href="/guias/ley-21719-ley-21855-proteccion-datos-dicom-2027">Ley 21.719 y Ley 21.855: datos personales y DICOM 2027</a>.</p>`,
      },
    ],
    relatedCalculators: ['calculadora-dias-habiles'],
    relatedArticles: [],
    sources: [
      { label: 'CMF · Acceso al informe', url: 'https://www.cmfchile.cl/educa/621/w3-article-78824.html' },
      { label: 'CMF · Consulta y rectificación', url: cmf },
      { label: 'CCS · Contenido del Boletín Comercial', url: 'https://www.ccs.cl/boletin-comercial/' },
      { label: 'Boletín Comercial · Derechos del titular', url: boletin },
      { label: 'Equifax · Derechos del titular', url: equifax },
      { label: 'BCN · Ley 19.628', url: datos },
      { label: 'BCN · Ley 20.575', url: consultas },
      { label: 'BCN · Ley 21.855, vigencia de la nueva ley de datos', url: aplazamiento },
    ],
  },
  {
    slug: 'poder-simple-chile-modelo',
    title: 'Poder simple en Chile: tres modelos para copiar e imprimir',
    intent: '¿Qué escribo para que otra persona haga un trámite por mí?',
    description: 'Confirma primero si aceptan una firma simple. Copia el modelo de trámite, retiro o junta, completa los datos entre corchetes, imprime y firma.',
    category: 'familia',
    categoryLabel: 'Familia',
    keywords: ['poder simple', 'modelo poder simple', 'retiro de encomienda'],
    publishedAt: '2026-12-23',
    updatedAt: '2026-12-23',
    readingTime: 3,
    sections: [
      {
        id: 'tramite',
        title: 'Para presentar documentos en un banco o servicio',
        level: 2,
        modelo: 'documento',
        html: `<p>Pregunta si la sucursal acepta una carta o tiene un formulario propio. Si solo necesitas entregar antecedentes para un <a href="/guias/credito-hipotecario-chile">crédito hipotecario</a>, deja fuera la firma del contrato.</p>
<blockquote contenteditable="true" role="textbox" aria-multiline="true" aria-label="Modelo de poder para un trámite"><p><strong>Poder simple para presentar documentos</strong><br>[Comuna], [fecha]</p>
<p>Yo, [nombre completo], RUN [RUN], autorizo a [nombre completo], RUN [RUN], a presentar en [institución y sucursal] los siguientes documentos [lista] para el trámite [nombre y folio] y a recibir el comprobante de ingreso.</p>
<p>Esta autorización vale por una sola gestión hasta [fecha]. No permite contratar productos, solicitar créditos ni retirar dinero.</p>
<p>Firma de quien autoriza __________________<br>Nombre y teléfono [datos]</p></blockquote>`,
      },
      {
        id: 'retiro',
        title: 'Para retirar un documento o una encomienda',
        level: 2,
        modelo: 'documento',
        html: `<blockquote contenteditable="true" role="textbox" aria-multiline="true" aria-label="Modelo de poder para retirar documentos o encomiendas"><p><strong>Poder simple para retiro</strong><br>[Comuna], [fecha]</p>
<p>Yo, [nombre completo], RUN [RUN], autorizo a [nombre completo], RUN [RUN], a retirar en mi nombre [documento o encomienda], identificado con [folio o número de envío], en [institución y dirección de la sucursal]. Puede firmar únicamente la constancia de recepción.</p>
<p>El poder termina al retirar lo indicado o el [fecha], lo que ocurra primero.</p>
<p>Firma de quien autoriza __________________<br>Nombre y teléfono [datos]</p></blockquote>
<p>Para retirar un certificado original de participación en programas <a href="${sence}">Sence</a>, la persona debe llevar el poder simple y copia de tu cédula a la dirección regional indicada. Para una encomienda, <a href="${chilexpress}">Chilexpress</a> pide el poder simple, copia de ambas cédulas y el número de la orden de transporte. Si usas otra empresa, confirma sus requisitos con el número de envío.</p>`,
      },
      {
        id: 'junta',
        title: 'Para que alguien te represente en una junta',
        level: 2,
        modelo: 'documento',
        html: `<p>Pide la convocatoria y revisa quién puede representar a un integrante. Si solo quieres que asista y escuche, elimina la autorización para votar.</p>
<blockquote contenteditable="true" role="textbox" aria-multiline="true" aria-label="Modelo de poder para una junta"><p><strong>Poder simple para una junta</strong><br>[Comuna], [fecha]</p>
<p>Yo, [nombre completo], RUN [RUN], en calidad de [socio o integrante] de [organización], autorizo a [nombre completo], RUN [RUN], a representarme en la junta de [fecha, hora y lugar].</p>
<p>Podrá registrar mi asistencia, intervenir y votar exclusivamente en estos puntos de la tabla [temas e instrucciones de voto]. No podrá delegar este poder. La autorización termina al concluir esa sesión.</p>
<p>Firma de quien autoriza __________________<br>Nombre y teléfono [datos]</p></blockquote>`,
      },
      {
        id: 'notaria',
        title: 'Cuándo necesitas un poder ante notario',
        level: 2,
        html: `<p><strong>Retiro de cédula en el Registro Civil.</strong> Según <a href="${cedula}">ChileAtiende</a>, quien retira por ti debe llevar el comprobante de solicitud, su cédula vigente y un poder notarial o uno otorgado ante oficial civil. Pregunta por esta última opción cuando solicites tu cédula.</p>
<p><strong>Trámites presenciales del SII.</strong> Para los formularios 29, 50 y 3229, el <a href="${sii}">SII publica modelos de poder</a> y exige autorización notarial de la firma. Si encargas la declaración de <a href="/guias/iva-boleta-honorarios-chile">IVA</a>, usa el formato que corresponda al trámite. No entregues tu clave tributaria.</p><p>Fuentes consultadas el 23 de diciembre de 2026.</p>`,
      },
    ],
    relatedCalculators: [],
    relatedArticles: [],
    sources: [
      { label: 'ChileAtiende · Retiro de certificados Sence', url: sence },
      { label: 'Chilexpress · Retiro por otra persona', url: chilexpress },
      { label: 'Registro Civil en ChileAtiende · Retiro de cédula', url: cedula },
      { label: 'SII · Poder para mandatario', url: sii },
    ],
  },
];
