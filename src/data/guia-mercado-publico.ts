import type { Guia } from './guias';

// Guía navegacional: orienta y cita el sitio oficial, sin reproducir su interfaz.
export const guiaMercadoPublico: Guia = {
  slug: 'como-vender-al-estado-mercado-publico',
  title: 'Cómo usar Mercado Público para vender al Estado',
  intent: '¿Cómo vender al Estado en Mercado Público?',
  description:
    'Aprende a registrarte en Mercado Público, buscar licitaciones, leer bases, preparar ofertas y vender al Estado. Diferencias con ChileProveedores y errores frecuentes.',
  category: 'tributario',
  categoryLabel: 'Empresas y compras públicas',
  keywords: [
    'mercado público',
    'cómo vender al estado',
    'registrarse en mercado público',
    'licitaciones públicas chile',
    'chilecompra proveedores',
    'registro de proveedores del estado',
  ],
  publishedAt: '2026-11-30',
  updatedAt: '2026-11-30',
  readingTime: 11,
  sections: [
    {
      id: 'respuesta-directa',
      title: 'Respuesta directa: cómo vender al Estado',
      level: 2,
      html: `<p><strong>Para vender al Estado debes registrarte en www.mercadopublico.cl, validar tu identidad con ClaveÚnica, completar tus datos de proveedor, buscar licitaciones acordes a tus productos o servicios, leer íntegramente las bases y enviar la oferta dentro del plazo por la plataforma.</strong> El registro como usuario en la plataforma es el primer paso; ganar un contrato exige además cumplir los requisitos técnicos, administrativos y económicos de cada proceso.</p>
<p>Mercado Público es la plataforma de compras públicas operada por la Dirección de Compras y Contratación Pública, ChileCompra. Esta guía explica el flujo y enlaza el sitio oficial, pero no es una ventanilla de ChileCompra ni garantiza adjudicaciones. La única instrucción válida para cada licitación es la publicada en sus bases y en las respuestas formales del comprador.</p>`,
    },
    {
      id: 'antes-de-registrarte',
      title: 'Qué conviene preparar antes de registrarte',
      level: 2,
      html: `<p>Antes de crear la cuenta, define qué vendes y a qué organismos podrías interesarles. Reúne el RUT de la persona natural o jurídica, datos del representante legal, correo de contacto, dirección, actividades económicas y documentación básica de la empresa. También conviene revisar el catálogo de bienes y servicios que usa la plataforma para clasificar productos: si eliges rubros que no corresponden, recibirás oportunidades irrelevantes y podrías perder las que sí importan.</p>
<p>Si aún no tienes empresa constituida, primero revisa nuestra guía de <a href="/guias/como-crear-empresa-en-un-dia">cómo crear tu empresa en un día</a>. Para cotizar también necesitas entender tus costos. Si la oferta requiere personal, estima remuneraciones con la <a href="/calculadoras/calculadora-costo-empleado-pyme">calculadora de costo total de un empleado</a>; si venderás productos afectos, revisa el IVA con la <a href="/calculadoras/calculadora-iva">calculadora de IVA</a>.</p>
<p>Ten en cuenta que vender al Estado no es solo “poner un precio”. Las bases pueden exigir experiencia previa, certificaciones, garantías, plazos de entrega, facturación electrónica, declaraciones juradas, documentos tributarios o cumplimiento de normas laborales. Evalúa eso antes de ofertar.</p>`,
    },
    {
      id: 'registro-proveedor',
      title: 'Registro en Mercado Público paso a paso',
      level: 2,
      html: `<p>El centro de ayuda de Mercado Público indica estos pasos para inscribirse como proveedor:</p>
<ol>
<li>Entra al sitio oficial <a href="https://www.mercadopublico.cl" target="_blank" rel="noopener">www.mercadopublico.cl</a>.</li>
<li>Haz clic en “Regístrate”, ubicado en la parte superior de la página principal.</li>
<li>Completa el formulario con los datos solicitados por el sistema.</li>
<li>Valida tu identidad con ClaveÚnica. Si no tienes, obténla primero en el portal oficial de ClaveÚnica.</li>
<li>Al terminar, accede a tu escritorio de proveedor para mantener tus datos, revisar oportunidades y participar en licitaciones.</li>
</ol>
<p>La fuente consultada es la página oficial <a href="https://ayuda.mercadopublico.cl/preguntasfrecuentes/article/KA-01951/es-es" target="_blank" rel="noopener">“¿Cómo me puedo inscribir para venderle al Estado?”</a>. Las pantallas pueden cambiar, pero la puerta de entrada correcta siempre debe ser el dominio oficial. No compartas ClaveÚnica con un gestor ni la ingreses en sitios que imiten la plataforma.</p>
<p>Después de registrarte, completa y actualiza tus datos. Un correo mal escrito, una dirección antigua o un representante legal incorrecto puede hacer que pierdas notificaciones o que el comprador no pueda validar tu oferta.</p>`,
    },
    {
      id: 'registro-chileproveedores',
      title: 'Usuario registrado, Registro de Proveedores y ChileProveedores',
      level: 2,
      html: `<p>No confundas tres conceptos. Primero está el <strong>registro de usuario</strong> en Mercado Público, que permite entrar a la plataforma como proveedor. Segundo está la inscripción o habilitación en el <strong>Registro de Proveedores</strong>, relacionada con la verificación de idoneidad comercial, financiera y técnica. Tercero están los servicios o membresías asociados a ChileProveedores, que pueden incluir gestión documental u otras funcionalidades.</p>
<p>El centro de ayuda de Mercado Público indica que el registro de usuario en Mercado Público sí es necesario para operar, pero la inscripción adicional en el Registro de Proveedores no es obligatoria actualmente para participar en licitaciones públicas, aunque el pago de la membresía habilita herramientas adicionales y permite a compradores revisar información acreditada. Esta distinción puede cambiar o depender del proceso concreto: algunas bases pueden pedir documentos o condiciones específicas aunque la inscripción general no sea exigible. Revisa siempre las bases antes de asumir que no necesitas nada más (<a href="https://ayuda.mercadopublico.cl/tramitedigital/" target="_blank" rel="noopener">Mercado Público, trámites digitales</a>).</p>
<p>Para proveedores extranjeros, el centro de ayuda exige acreditar existencia y vigencia legal en el país de origen, certificado de vigencia y poderes del representante legal, con apostilla o legalización según corresponda. Esos documentos no sustituyen los requisitos chilenos de cada licitación.</p>`,
    },
    {
      id: 'buscar-licitaciones',
      title: 'Cómo buscar licitaciones sin perder tiempo',
      level: 2,
      html: `<p>Una vez dentro del escritorio, la ruta indicada por el centro de ayuda es la sección <strong>Licitaciones → Búsqueda de licitaciones para ofertar</strong>. Allí puedes filtrar por rubro, organismo, región, tipo de compra, fecha de publicación o cierre y palabras clave. Lo importante no es revisar cientos de procesos, sino encontrar los que de verdad puedes cumplir.</p>
<p>Antes de abrir una carpeta de documentos, haz una lectura rápida de cuatro elementos: quién compra, qué está comprando, cuándo cierra y cuáles son los requisitos eliminatorios. Si la licitación exige una certificación que no tienes o un plazo de entrega imposible, no la uses para “probar suerte” con un precio bajo. Ofertar sin capacidad de cumplir puede terminar en observaciones, multas, incumplimiento y mala reputación frente al comprador.</p>
<p>Guarda alertas de rubros pertinentes y revisa fechas de preguntas. Muchas licitaciones tienen un período para consultar dudas y el comprador responde de manera formal. Esas respuestas pueden aclarar cantidades, especificaciones, lugares de entrega o criterios de evaluación. Son parte del proceso.</p>`,
    },
    {
      id: 'leer-bases',
      title: 'Cómo leer las bases antes de ofertar',
      level: 2,
      html: `<p>Las bases son el contrato del proceso de compra antes de la adjudicación. Debes leerlas completas, no solo el resumen. Revisa por lo menos estos puntos:</p>
<ul>
<li><strong>Objeto y cantidades:</strong> qué se compra, en qué unidad y para qué período.</li>
<li><strong>Lugar y plazo de entrega:</strong> dónde debes entregar o ejecutar y desde cuándo corre el compromiso.</li>
<li><strong>Requisitos administrativos:</strong> documentos de constitución, poderes, situación tributaria, certificados o declaraciones.</li>
<li><strong>Requisitos técnicos:</strong> especificaciones, experiencia, personal, certificaciones, muestras o visitas.</li>
<li><strong>Criterios de evaluación:</strong> precio, puntaje técnico, experiencia, plazo, garantías y ponderaciones.</li>
<li><strong>Forma de cotización:</strong> si el precio es neto, con IVA, por unidad, total o por ítem.</li>
<li><strong>Garantías:</strong> de seriedad de oferta, cumplimiento u otras exigidas.</li>
<li><strong>Fechas clave:</strong> preguntas, respuestas, cierre, apertura, adjudicación estimada y firma.</li>
</ul>
<p>Una oferta completa pero fuera de plazo queda fuera. Una oferta barata pero sin documentos obligatorios también puede quedar fuera. Y una oferta técnicamente perfecta puede perder si el criterio de evaluación pondera más el precio. No existe una estrategia universal: hay que leer cada base.</p>`,
    },
    {
      id: 'preparar-oferta',
      title: 'Preparar y enviar una oferta',
      level: 2,
      html: `<p>La página oficial “¿Cómo ofertar?” explica que primero debes generar una oferta a una licitación e ingresar todos los requerimientos solicitados por el comprador. También advierte que el envío de antecedentes está sujeto al plazo de las bases y que una oferta incompleta o fuera de tiempo queda fuera del proceso (<a href="https://www.mercadopublico.cl/Home/Contenidos/ComoOferto" target="_blank" rel="noopener">Mercado Público, cómo ofertar</a>).</p>
<p>Prepara los documentos con anticipación y usa nombres de archivo claros. Revisa que los certificados estén vigentes y que la persona que firma tenga representación legal. Cotiza con el precio correcto: algunos procesos piden valores netos, otros totales o por unidad de medida. Si ofreces servicios, incluye costos laborales, traslados, equipamiento, seguros, impuestos, contingencias y margen. Si vendes productos, considera compra, almacenaje, flete, garantía, devoluciones e inflación durante el contrato.</p>
<p>Después de enviar, guarda el comprobante o constancia. No esperes hasta el último minuto: una caída de internet, un archivo demasiado grande o una validación fallida puede impedir la carga. La plataforma no es responsable de que tu conexión falle al cierre.</p>`,
    },
    {
      id: 'despues-de-adjudicar',
      title: 'Qué pasa después de adjudicar',
      level: 2,
      html: `<p>Adjudicar no significa solo emitir una factura. Debes cumplir el contrato o la orden de compra en los plazos, cantidades y condiciones ofertadas. Mantén comunicación formal por los canales de la plataforma o los indicados por el comprador. Si hay problemas de stock o ejecución, informarlos tarde no los soluciona.</p>
<p>Prepara tu facturación y cobranza. Verifica si debes emitir factura electrónica, qué datos usa el organismo y qué respaldos exige para recepcionar el producto o servicio. La falta de recepción conforme puede atrasar el pago. También conserva guías, actas, informes, certificaciones y correos relevantes.</p>
<p>Si el proceso exige garantía de cumplimiento, controla su vigencia y devolución. Si existe una multa por atraso, evalúa antes si conviene pedir modificación formal según las reglas del contrato. Cada organismo compra bajo la Ley de Compras Públicas y su reglamento; no se negocia como una venta privada informal.</p>`,
    },
    {
      id: 'errores-frecuentes',
      title: 'Errores frecuentes de proveedores nuevos',
      level: 2,
      html: `<p>El error más común es registrarse y esperar que lleguen ventas automáticamente. Mercado Público es una vitrina de procesos competitivos, no una asignación directa de clientes. Hay que buscar, analizar, cotizar y cumplir. Otro error es copiar el precio del competidor sin calcular costos. Si ganas por debajo del costo real, la adjudicación se convierte en una pérdida obligada.</p>
<p>También es frecuente no leer anexos. Muchas exigencias están en especificaciones técnicas, formularios o archivos adjuntos. Otra falla es subir documentos vencidos o del representante incorrecto. Finalmente, algunos proveedores confunden el registro en la plataforma con estar habilitados en todos los sentidos. Las bases mandan: incluso un usuario correctamente registrado puede quedar fuera por falta de experiencia, certificación, garantía o documentos.</p>`,
    },
    {
      id: 'preguntas-frecuentes',
      title: 'Preguntas frecuentes sobre Mercado Público',
      level: 2,
      html: `<h3>¿Registrarse en Mercado Público tiene costo?</h3>
<p>El registro como usuario proveedor sigue el flujo gratuito indicado por la plataforma. Los servicios asociados al Registro de Proveedores o membresías de ChileProveedores pueden tener costo y funcionalidades adicionales; revisa la página oficial antes de contratarlos.</p>
<h3>¿Necesito ser empresa para vender al Estado?</h3>
<p>Pueden registrarse personas naturales o jurídicas, nacionales o extranjeras, siempre que acrediten la idoneidad y cumplan los requisitos de cada licitación según el centro de ayuda oficial.</p>
<h3>¿Estar inscrito garantiza ventas?</h3>
<p>No. Solo te habilita a participar. Debes encontrar licitaciones, ofertar correctamente y cumplir los requisitos. La adjudicación depende del criterio de evaluación publicado.</p>
<h3>¿Puedo ofertar sin inscribirme en ChileProveedores?</h3>
<p>Según la ayuda oficial, la inscripción en el Registro de Proveedores no es obligatoria actualmente para participar en todas las licitaciones, pero las bases de cada proceso pueden pedir antecedentes específicos. Verifica antes de descartarla.</p>
<h3>¿Dónde está el sitio oficial?</h3>
<p>En <a href="https://www.mercadopublico.cl" target="_blank" rel="noopener">www.mercadopublico.cl</a>. CalculaChile no administra licitaciones ni recibe ofertas; esta guía solo explica el proceso y enlaza las fuentes oficiales.</p>`,
    },
  ],
  relatedCalculators: [
    'calculadora-costo-empleado-pyme',
    'calculadora-iva',
    'calculadora-ppm',
    'calculadora-patente-comercial',
  ],
  relatedArticles: [],
  sources: [
    { label: 'Mercado Público — sitio oficial', url: 'https://www.mercadopublico.cl' },
    {
      label: 'Mercado Público — cómo inscribirse para venderle al Estado',
      url: 'https://ayuda.mercadopublico.cl/preguntasfrecuentes/article/KA-01951/es-es',
    },
    {
      label: 'Mercado Público — trámites digitales y Registro de Proveedores',
      url: 'https://ayuda.mercadopublico.cl/tramitedigital/',
    },
    {
      label: 'Mercado Público — cómo ofertar',
      url: 'https://www.mercadopublico.cl/Home/Contenidos/ComoOferto',
    },
    {
      label: 'Mercado Público — proveedores extranjeros',
      url: 'https://ayuda.mercadopublico.cl/preguntasfrecuentes/article/KA-01952/es-es',
    },
  ],
};
