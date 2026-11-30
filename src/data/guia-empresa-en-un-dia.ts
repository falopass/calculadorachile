import type { Guia } from './guias';

// Guía navegacional: orienta y cita el sitio oficial, sin reproducir su interfaz.
export const guiaEmpresaEnUnDia: Guia = {
  slug: 'como-crear-empresa-en-un-dia',
  title: 'Cómo crear tu empresa en un día en Chile',
  intent: '¿Cómo crear una empresa en un día en Chile?',
  description:
    'Paso a paso para constituir una empresa en Tu Empresa en un Día: requisitos, ClaveÚnica, firma, tipos de sociedad, RUT y qué hacer después en SII y municipalidad.',
  category: 'tributario',
  categoryLabel: 'Empresas y tributario',
  keywords: [
    'empresa en un día',
    'cómo crear empresa en un día',
    'crear empresa chile',
    'registro de empresas y sociedades',
    'constituir sociedad online',
    'inicio de actividades sii',
  ],
  publishedAt: '2026-11-30',
  updatedAt: '2026-11-30',
  readingTime: 10,
  sections: [
    {
      id: 'respuesta-directa',
      title: 'Respuesta directa: cómo crear una empresa en un día',
      level: 2,
      html: `<p><strong>Para crear una empresa en un día debes entrar al Registro de Empresas y Sociedades, iniciar sesión con ClaveÚnica, completar el formulario de constitución, elegir el tipo de empresa, declarar socios y capital, firmar electrónicamente o ante notario y esperar la validación del registro.</strong> El trámite de constitución no tiene costo en la plataforma, pero puede haber costo por la firma electrónica avanzada o por la gestión notarial según la modalidad elegida.</p>
<p>La plataforma actual es el Registro de Empresas y Sociedades del Ministerio de Economía. Históricamente se conoce como “Tu Empresa en un Día”, y ese nombre sigue siendo el que usa la ciudadanía. El acceso correcto es el sitio oficial del registro o la ficha de ChileAtiende, no un intermediario que prometa inscribirte por una tarifa. Esta guía explica el proceso y enlaza fuentes oficiales; no es un formulario ni representa al Gobierno.</p>`,
    },
    {
      id: 'requisitos',
      title: 'Requisitos antes de comenzar',
      level: 2,
      html: `<p>Lo primero es tener <strong>ClaveÚnica</strong>. Si no la tienes, debes obtenerla previamente en el sistema oficial. También necesitas definir el nombre o razón social, el objeto o giro del negocio, el domicilio, el capital inicial y quiénes serán los socios o accionistas. En sociedades con más de una persona, conviene acordar antes de entrar al formulario quién administrará, qué porcentaje tendrá cada uno y cómo se tomarán las decisiones.</p>
<p>La ficha de ChileAtiende explica que el registro permite constituir empresas durante todo el año, completando un formulario electrónico con los datos de la sociedad y de los socios. También advierte que existen tres modalidades de firma: firma electrónica avanzada con token, firma electrónica avanzada en línea comprada en la plataforma si cuentas con ClaveÚnica, o firma manuscrita ante notario con validación del formulario (<a href="https://www.chileatiende.gob.cl/fichas/21409" target="_blank" rel="noopener">ChileAtiende, Tu Empresa en un Día</a>).</p>
<p>Revisa además si todos los socios tienen documentos vigentes. El formulario puede pedir RUT y datos de contacto. Si alguien firma por una sociedad, verifica que tenga poder suficiente para representarla.</p>`,
    },
    {
      id: 'tipo-de-sociedad',
      title: 'Qué tipo de empresa elegir',
      level: 2,
      html: `<p>No hay una respuesta única: la forma jurídica cambia responsabilidad, administración y facilidad para incorporar socios. La página del registro resume las opciones principales. La <strong>E.I.R.L.</strong> es para una persona natural, sin socios y con un solo giro. La <strong>Sociedad de Responsabilidad Limitada</strong> admite entre dos y 50 socios y suele asociarse a vínculos familiares o de confianza. La <strong>Sociedad por Acciones —SpA—</strong> admite uno o más accionistas, permite varios giros y ofrece administración flexible. También existen sociedades anónimas, colectivas, comanditarias y sociedades de garantía recíproca, cada una con reglas particulares.</p>
<p>En la práctica muchos emprendimientos evalúan la SpA porque permite comenzar con un solo accionista e incorporar inversionistas después mediante cesión o emisión de acciones. Eso no significa que sea automáticamente la mejor: puede exigir más orden en el manejo de acciones, contratos y gobierno corporativo. Una Ltda. puede ser suficiente para un negocio familiar estable, y una E.I.R.L. puede servir cuando una sola persona quiere separar patrimonio empresarial del personal.</p>
<p>Antes de elegir, compara responsabilidad, número de socios, posibilidad de entrada de inversionistas, administración y costos futuros de modificación. No elijas solo por lo que “se usa más”. Si habrá varios socios, un pacto de socios o reglas de administración claras puede ser tan importante como el tipo jurídico.</p>`,
    },
    {
      id: 'paso-a-paso',
      title: 'Paso a paso en la plataforma oficial',
      level: 2,
      html: `<ol>
<li>Entra al <a href="https://www.registrodeempresasysociedades.cl/Constituir/Default.aspx" target="_blank" rel="noopener">Registro de Empresas y Sociedades</a> y selecciona la opción para constituir empresa o sociedad.</li>
<li>Inicia sesión con ClaveÚnica. Si vas a continuar un trámite ya empezado, usa la opción correspondiente en vez de crear uno duplicado.</li>
<li>Elige el tipo de sociedad. Lee el resumen antes de avanzar, porque después de constituirla cambiar la forma puede requerir una modificación o transformación.</li>
<li>Completa nombre o razón social, domicilio, objeto social, giro, capital y duración si corresponde. Usa información real; no declares domicilios o capital que no podrás acreditar.</li>
<li>Agrega socios, accionistas o dueño, porcentajes y administración. Si los socios son personas jurídicas, reúne antes los datos del representante legal.</li>
<li>Revisa el documento generado por el sistema. Este es el momento de detectar errores en RUT, nombres, capital y porcentajes.</li>
<li>Firma por la modalidad disponible: firma electrónica avanzada, firma en línea comprada en la plataforma o firma ante notario.</li>
<li>Envía la constitución y espera la validación. El sistema informa cuando la sociedad queda registrada.</li>
<li>Descarga y guarda el documento constitutivo, el certificado o constancia del registro y los comprobantes de firma.</li>
</ol>
<p>La plataforma puede pedir datos adicionales según el tipo jurídico. No uses capturas antiguas ni tutoriales de terceros como si fueran la pantalla actual: entra al sitio oficial y sigue sus instrucciones vigentes.</p>`,
    },
    {
      id: 'firma-costo',
      title: 'Firma, costo y plazo real',
      level: 2,
      html: `<p>El nombre “en un día” describe un régimen simplificado, no garantiza que todo el proceso empresarial quede terminado en 24 horas para cualquier caso. La constitución puede ser rápida cuando los datos están completos y todos firman sin problemas, pero puede demorar más si falta la firma de un socio, hay inconsistencias o se requiere revisión notarial.</p>
<p>Según ChileAtiende, la constitución en la plataforma no tiene costo. Sin embargo, los socios que no cuenten con firma electrónica avanzada tendrán que pagar los valores asociados a la modalidad de firma que utilicen. Por eso no es correcto prometer que crear una empresa “sale completamente gratis” en todos los casos. El ahorro real del régimen simplificado está en evitar el proceso tradicional separado de escritura, registro y publicación para muchas formas societarias.</p>
<p>La ficha de ChileAtiende también informa que la plataforma permite modificar, transformar, fusionar, dividir, disolver, rectificar y sanear una empresa o sociedad. Guarda el acceso: lo necesitarás durante toda la vida de la compañía.</p>`,
    },
    {
      id: 'despues-de-constituir',
      title: 'Qué hacer después de constituir la empresa',
      level: 2,
      html: `<p>Constituir la sociedad no equivale automáticamente a estar listo para emitir facturas. Después debes revisar el <strong>inicio de actividades ante el SII</strong>, elegir el régimen tributario si corresponde, activar la emisión de documentos electrónicos y cumplir obligaciones municipales. El SII explica que actualmente coexisten el régimen simplificado a través de Tu Empresa en un Día y el régimen tradicional, y que el proceso simplificado incorpora constitución, registro y obtención del RUT de la empresa (<a href="https://www.sii.cl/siieduca/aprende-con-nosotros/inicio-de-actividades-y-formalizacion-de-un-negocio.html" target="_blank" rel="noopener">SII Educa</a>).</p>
<p>Para iniciar actividades, el SII puede revisar la representación legal, domicilio, actividades económicas y documentación. El registro advierte que para representar legalmente una sociedad se exige ser chileno o extranjero con una visa que permita realizar actividades lícitas; ciertas visas sujetas a contrato o de estudiante no bastan. Verifica tu caso antes de constituir.</p>
<p>Después revisa si necesitas patente municipal. No toda actividad la requiere de la misma forma, pero muchas empresas con domicilio comercial sí deben tramitarla. También evalúa permisos sanitarios, recepción municipal, manipulación de alimentos, transporte u otras autorizaciones sectoriales. Para estimar el costo anual municipal sobre capital propio puedes usar la <a href="/calculadoras/calculadora-patente-comercial">calculadora de patente comercial</a>.</p>`,
    },
    {
      id: 'impuestos-y-operacion',
      title: 'Impuestos y operación inicial',
      level: 2,
      html: `<p>Una vez operativa, la empresa puede quedar afecta a IVA si vende bienes o servicios gravados, a pagos provisionales mensuales y al impuesto de primera categoría según el régimen. Si contrata trabajadores, deberá retener y pagar cotizaciones previsionales; si emite boletas de honorarios, tendrá obligaciones distintas. No uses el RUT de la empresa sin entender esas responsabilidades: constituir es solo el comienzo.</p>
<p>Para ordenar el presupuesto inicial revisa tres calculadoras relacionadas: la <a href="/calculadoras/calculadora-costo-empleado-pyme">calculadora de costo total de un empleado</a> si vas a contratar, la <a href="/calculadoras/calculadora-iva">calculadora de IVA</a> para precios netos y brutos, y la <a href="/calculadoras/calculadora-ppm">calculadora de PPM</a> si necesitas estimar pagos provisionales. Si el negocio venderá al Estado, revisa además nuestra guía de <a href="/guias/como-vender-al-estado-mercado-publico">Mercado Público</a>.</p>
<p>Si todavía no sabes si te conviene operar como persona natural con inicio de actividades o como sociedad, no decidas solo por el trámite rápido. Considera responsabilidad, impuestos, retiro de utilidades, socios futuros y costos de contabilidad. Ante una operación relevante, una asesoría contable o tributaria puede costar menos que corregir una mala constitución.</p>`,
    },
    {
      id: 'errores-frecuentes',
      title: 'Errores frecuentes al crear la empresa',
      level: 2,
      html: `<p>Un error frecuente es elegir el tipo de sociedad solo por moda. La SpA es flexible, pero puede no ser la mejor si necesitas reglas cerradas de administración. Otro es declarar un capital muy alto “para verse serio”: el capital comprometido puede tener efectos en patente, responsabilidades internas y administración. Tampoco conviene usar un domicilio que no puedes acreditar ante el SII o la municipalidad.</p>
<p>También es común terminar la constitución y creer que ya se puede facturar. Falta revisar inicio de actividades, documentos tributarios electrónicos y permisos. En sociedades con varios dueños, el error más costoso es no definir cómo se reparten decisiones, aportes y retiros antes de firmar. Finalmente, nunca compartas tu ClaveÚnica con un tercero para que “te haga la empresa”: esa clave permite representar tu identidad ante servicios públicos.</p>`,
    },
    {
      id: 'preguntas-frecuentes',
      title: 'Preguntas frecuentes',
      level: 2,
      html: `<h3>¿Crear una empresa en un día es gratis?</h3>
<p>La constitución en la plataforma no tiene costo, pero puede haber pago por firma electrónica avanzada o gestión notarial según la modalidad. Además, después pueden existir costos municipales, contables o de permisos.</p>
<h3>¿Necesito abogado para usar la plataforma?</h3>
<p>El sistema está diseñado para completar un formulario en línea. Aun así, una asesoría puede ser conveniente si hay varios socios, inversionistas, contratos, propiedad intelectual o una operación compleja.</p>
<h3>¿La empresa obtiene RUT inmediatamente?</h3>
<p>El régimen simplificado incorpora la obtención del RUT al registro según explica el SII, pero eso no elimina la necesidad de revisar inicio de actividades ni el resto de los permisos.</p>
<h3>¿Puedo crear una SpA con una sola persona?</h3>
<p>Sí, la SpA admite uno o más accionistas según la descripción del propio registro. Verifica igualmente si se adapta a tu administración y tributación.</p>
<h3>¿Dónde hago el trámite real?</h3>
<p>En el <a href="https://www.registrodeempresasysociedades.cl/Constituir/Default.aspx" target="_blank" rel="noopener">Registro de Empresas y Sociedades</a>. CalculaChile no constituye empresas ni representa al registro; esta guía solo orienta y enlaza fuentes oficiales.</p>`,
    },
  ],
  relatedCalculators: [
    'calculadora-patente-comercial',
    'calculadora-costo-empleado-pyme',
    'calculadora-iva',
    'calculadora-ppm',
  ],
  relatedArticles: [],
  sources: [
    {
      label: 'Registro de Empresas y Sociedades — Constituir sociedad',
      url: 'https://www.registrodeempresasysociedades.cl/Constituir/Default.aspx',
    },
    {
      label: 'ChileAtiende — Tu Empresa en un Día',
      url: 'https://www.chileatiende.gob.cl/fichas/21409',
    },
    {
      label: 'SII Educa — Inicio de actividades y formalización de negocios',
      url: 'https://www.sii.cl/siieduca/aprende-con-nosotros/inicio-de-actividades-y-formalizacion-de-un-negocio.html',
    },
  ],
};
