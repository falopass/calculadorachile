import type { Article } from './articles';

const SII_CONSULTA = 'https://www2.sii.cl/stc/noauthz/consulta';
const SII_TRAMITE = 'https://www.sii.cl/como_se_hace_para/situacion_trib_terceros.html';
const SII_ALCANCE = 'https://www.sii.cl/noticias/2024/170924noti01smn.htm';
const SII_CONSULTAS = 'https://www.sii.cl/ccp/consultas_sit_trib.html';
const SII_INICIO =
  'https://www.sii.cl/preguntas_frecuentes/rut_inicio_actividades/001_105_3872.htm';
const SII_TIMBRAJE = 'https://www.sii.cl/preguntas_frecuentes/sit_tributaria/001_052_0795.htm';
const SII_CARPETA = 'https://www.sii.cl/preguntas_frecuentes/sit_tributaria/001_052_5777.htm';

export const articuloSituacionTributariaTerceros: Article = {
  slug: 'situacion-tributaria-terceros-consulta-rut-sii',
  title: 'Situación tributaria de terceros: cómo consultarla con RUT en el SII',
  description:
    'Consulta la situación tributaria de terceros en el SII con el RUT: acceso sin clave, datos del informe, advertencias, diferencias con la carpeta tributaria y límites del resultado.',
  seoTitle: 'Situación tributaria de terceros: consulta SII con RUT',
  date: '2026-11-29',
  updatedAt: '2026-11-29',
  category: 'impuestos',
  readingTime: 9,
  keywords: [
    'situación tributaria de terceros',
    'consultar situación tributaria con RUT',
    'situación tributaria SII',
    'consulta tributaria empresa',
    'verificar inicio de actividades',
    'documentos timbrados SII',
  ],
  relatedCalculators: [
    'calculadora-validador-rut',
    'calculadora-boleta-honorarios',
    'calculadora-iva',
  ],
  relatedGuia: 'iva-boleta-honorarios-chile',
  sources: [
    { label: 'SII — Consulta pública de situación tributaria de terceros', url: SII_CONSULTA },
    { label: 'SII — Descripción del trámite y requisitos', url: SII_TRAMITE },
    { label: 'SII — Alcance y límites del informe de terceros', url: SII_ALCANCE },
    { label: 'SII — Consultas de situación tributaria y confidencialidad', url: SII_CONSULTAS },
    { label: 'SII — Verificación de inicio de actividades de un tercero', url: SII_INICIO },
    { label: 'SII — Consulta de documentos timbrados', url: SII_TIMBRAJE },
    { label: 'SII — Contenido de la Carpeta Tributaria Electrónica', url: SII_CARPETA },
  ],
  content: `
<p class="article-lead">Para consultar la <strong>situación tributaria de terceros</strong> entra al servicio público del Servicio de Impuestos Internos (SII), escribe el RUT de la persona o empresa y revisa el informe. La consulta es gratuita, no exige la clave tributaria del consultado y muestra antecedentes como el inicio de actividades, los documentos autorizados y eventuales advertencias. El resultado corresponde al momento de la consulta: no es una certificación de cumplimiento ni una garantía para cerrar un negocio.</p>
<p>Esta guía se preparó con el <a href="${SII_TRAMITE}" target="_blank" rel="noopener">instructivo del trámite</a>, las preguntas frecuentes y la explicación de alcance publicada por el SII. Revisión de fuentes: 29 de noviembre de 2026. No se consultó ningún RUT real para redactarla y CalculaChile no pide ese dato: la consulta se completa en el sitio oficial.</p>

<h2>Qué es y para qué sirve esta consulta</h2>
<p>El SII la describe como un informe resumido y actualizado de la situación tributaria de un contribuyente. Está abierto a cualquier persona y sirve como una primera revisión antes de contratar, comprar, emitir un documento o aceptar antecedentes de un proveedor. Su utilidad está en mostrar información registrada por el Servicio y señalar situaciones que pueden requerir una aclaración, no en reemplazar la revisión comercial o legal de la operación.</p>
<p>La <a href="${SII_ALCANCE}" target="_blank" rel="noopener">explicación publicada por el SII</a> menciona tres grupos de antecedentes especialmente útiles: inicio de actividades, documentos tributarios autorizados y recomendaciones o advertencias sobre el comportamiento tributario. Como ejemplo de advertencia, cita el caso de un contribuyente que no fue hallado en el domicilio declarado y no tiene verificada su actividad en ese lugar.</p>
<table class="article-table">
<caption>Qué puedes revisar y qué conclusión sí permite cada antecedente</caption>
<thead><tr><th scope="col">Antecedente</th><th scope="col">Qué ayuda a comprobar</th><th scope="col">Qué no demuestra por sí solo</th></tr></thead>
<tbody>
<tr><td>Fecha de inicio de actividades</td><td>Que el RUT registra ese hito ante el SII</td><td>Que todas las actividades del negocio sean lícitas o que siga operando normalmente</td></tr>
<tr><td>Documentos tributarios autorizados o timbrados</td><td>Qué clases de documentos aparecen autorizadas para ese contribuyente</td><td>Que una factura o boleta concreta sea auténtica o esté respaldada por una operación real</td></tr>
<tr><td>Observaciones o advertencias</td><td>Si el SII informa una situación que conviene aclarar antes de operar</td><td>Una sentencia judicial ni una medida definitiva contra el contribuyente</td></tr>
<tr><td>Fecha del informe</td><td>El corte temporal de los antecedentes exhibidos</td><td>Que el mismo estado se mantendrá después de esa consulta</td></tr>
</tbody>
</table>
<p>La página de <a href="${SII_CONSULTAS}" target="_blank" rel="noopener">consultas y solicitudes del SII</a> precisa otro límite: la respuesta describe las situaciones que afectan al contribuyente, pero no revela información confidencial. Por eso no debes esperar declaraciones de renta completas, ventas, compras, deudas detalladas ni claves de acceso en esta consulta pública.</p>

<h2>Qué necesitas antes de entrar</h2>
<p>Solo necesitas el RUT del contribuyente que vas a revisar y acceso a internet. No necesitas su clave tributaria, un mandato ni acudir a una oficina. El <a href="${SII_TRAMITE}" target="_blank" rel="noopener">instructivo del SII</a> señala que el trámite no tiene restricción de acceso y está disponible en línea. La disponibilidad permanente no impide que el servicio pueda presentar una interrupción técnica; si ocurre, intenta después por el canal oficial en lugar de entregar el RUT a un sitio que prometa el mismo informe.</p>
<p>Conviene confirmar el número y su dígito verificador con el documento tributario o el antecedente entregado por la contraparte. Un RUT con dígito verificador válido solo supera una comprobación aritmética. La <a href="/calculadoras/calculadora-validador-rut">calculadora validadora de RUT</a> ayuda a detectar un error de tipeo, pero no acredita inicio de actividades, identidad ni comportamiento tributario. Esa verificación corresponde al SII.</p>

<h2>Cómo consultar la situación tributaria de un tercero paso a paso</h2>
<ol class="steps">
<li><strong>Abre el canal oficial.</strong> Puedes seguir el enlace directo a <a href="${SII_CONSULTA}" target="_blank" rel="noopener">Consultar situación tributaria de terceros</a>. También puedes entrar a sii.cl y recorrer Servicios online, Situación tributaria, Consultar y revisar situación tributaria.</li>
<li><strong>Comprueba que estás en el SII.</strong> Revisa el dominio antes de continuar. Esta consulta no requiere que ingreses tu propia clave ni la del consultado.</li>
<li><strong>Escribe el RUT completo.</strong> Incluye el dígito verificador tal como aparece en los antecedentes de la persona o empresa. No uses el RUT de un representante si quieres revisar a la sociedad.</li>
<li><strong>Ejecuta la consulta.</strong> El sistema presenta el informe asociado al RUT ingresado. Si aparece un error de comunicación, no interpretes ese fallo como una observación tributaria: es un problema técnico del servicio.</li>
<li><strong>Contrasta la identidad.</strong> Revisa que el contribuyente del informe sea la contraparte con la que vas a operar. Una coincidencia parcial en el nombre no basta cuando existen razones sociales parecidas.</li>
<li><strong>Lee el inicio de actividades, los documentos y las advertencias.</strong> No te quedes solo con la ausencia de alertas. Comprueba si los documentos autorizados son coherentes con el que recibirás y si hay alguna recomendación que necesite respaldo adicional.</li>
<li><strong>Conserva la evidencia de la fecha.</strong> Guarda el informe o anota cuándo lo obtuviste junto con el resto de los antecedentes de la operación. Si la decisión se toma semanas después, repite la consulta porque el estado puede cambiar.</li>
</ol>
<p>El SII también explica en sus <a href="${SII_INICIO}" target="_blank" rel="noopener">preguntas sobre el certificado de inicio de actividades</a> que esta vía permite verificar el inicio de un tercero. No es necesario pedirle su clave para hacer esa revisión básica.</p>

<h2>Cómo interpretar el informe sin sacar conclusiones de más</h2>
<h3>Si no aparecen observaciones</h3>
<p>Un informe sin advertencias no equivale a un certificado de buen comportamiento. El propio SII advierte que, aunque un RUT no presente observaciones, una auditoría posterior puede detectar problemas. El resultado describe lo que el sistema informa en ese momento; no predice fiscalizaciones ni certifica que todas las obligaciones estén cumplidas.</p>
<p>La lectura prudente es registrar que la consulta no mostró alertas a esa fecha y continuar con los demás resguardos de la operación. Según el caso, pueden ser el contrato, la identidad de quien firma, la revisión del documento recibido, los respaldos de la prestación y las condiciones de pago. La consulta suma evidencia; no reemplaza esas comprobaciones.</p>
<h3>Si aparece una advertencia</h3>
<p>Lee el texto completo y evita convertirlo en una acusación. Una observación sobre domicilio o verificación de actividad no tiene el mismo alcance que otra situación tributaria. Pide a la contraparte una explicación y los antecedentes que acrediten una regularización, si corresponde. Después repite la consulta para comprobar qué información aparece entonces.</p>
<p>Cuando el consultado desconoce o no está de acuerdo con lo informado, el SII señala que debe aclarar o resolver su situación en la unidad que corresponde a su domicilio. Quien hizo la consulta no puede corregir el registro de un tercero ni presentar una reclamación en su nombre desde esta herramienta.</p>
<h3>Si el tipo de documento no coincide</h3>
<p>El informe permite revisar documentos tributarios autorizados de forma general. Si la operación exige una clase de documento que no aparece, pide una aclaración antes de aceptarlo. La <a href="${SII_TIMBRAJE}" target="_blank" rel="noopener">respuesta del SII sobre documentos timbrados</a> distingue esta revisión general de la consulta de timbraje de un documento determinado. Para verificar un folio o documento concreto, utiliza el servicio específico de timbraje y no supongas que el informe general ya lo validó.</p>

<h2>Diferencias con otros antecedentes del SII</h2>
<p>“Situación tributaria” no nombra un único documento. Elegir la herramienta correcta evita pedir una clave innecesaria o aceptar un informe que no responde lo que necesitas.</p>
<table class="article-table">
<thead><tr><th scope="col">Herramienta</th><th scope="col">Quién la obtiene</th><th scope="col">Uso principal</th></tr></thead>
<tbody>
<tr><td>Consulta de situación tributaria de terceros</td><td>Cualquier persona con el RUT del consultado</td><td>Revisión pública y resumida de antecedentes y advertencias</td></tr>
<tr><td>Cartola tributaria o información personal</td><td>El propio contribuyente mediante su acceso privado</td><td>Revisar su información, pagos y declaraciones con mayor detalle</td></tr>
<tr><td>Carpeta Tributaria Electrónica</td><td>El contribuyente decide generarla o compartirla según la modalidad</td><td>Acreditar rentas, tamaño de empresa o antecedentes para una evaluación específica</td></tr>
<tr><td>Consulta de timbraje de documentos</td><td>Quien necesita verificar un documento determinado</td><td>Comprobar si ese documento figura timbrado por el SII</td></tr>
<tr><td>Validación aritmética del RUT</td><td>Cualquier persona</td><td>Detectar un dígito verificador inconsistente; no revisa la situación tributaria</td></tr>
</tbody>
</table>
<p>La <a href="${SII_CARPETA}" target="_blank" rel="noopener">descripción de la Carpeta Tributaria Electrónica</a> muestra por qué no son intercambiables. Sus versiones pueden incluir declaraciones de IVA, renta, boletas, bienes raíces y otros antecedentes según la finalidad. Esos datos no están disponibles en la consulta pública de terceros. Si un banco, una institución o un proceso de contratación exige la carpeta, pide al contribuyente ese documento por el canal correspondiente en vez de intentar reconstruirlo con el informe público.</p>

<h2>Cómo incorporarla a una compra o contratación</h2>
<p>Antes de aceptar a un nuevo proveedor, fija qué necesitas comprobar: que el RUT corresponda a la contraparte, que registre inicio de actividades, que el documento ofrecido sea coherente con sus autorizaciones y que no exista una advertencia pendiente de aclarar. La consulta responde esa primera capa. Después revisa el objeto del contrato, la prestación efectiva, la identidad de quien firma y el documento tributario concreto.</p>
<p>Si vas a recibir una boleta de honorarios, la consulta no calcula la retención ni confirma que el servicio se haya realizado. Para estimar el líquido y la retención usa la <a href="/calculadoras/calculadora-boleta-honorarios">calculadora de boleta de honorarios</a>; para la mecánica del documento y su relación con el IVA, revisa la <a href="/guias/iva-boleta-honorarios-chile">guía de IVA y boletas</a>. Mantén separadas tres preguntas: si el RUT tiene antecedentes visibles, si el documento es válido y cuánto se paga o retiene.</p>
<p>En una compra afecta a IVA ocurre algo parecido. La consulta no convierte una factura en crédito fiscal ni prueba el respaldo de la operación. Conserva el documento y los antecedentes de la compra, verifica su timbraje cuando corresponda y calcula los montos con la <a href="/calculadoras/calculadora-iva">calculadora de IVA</a>. El tratamiento tributario de una operación dudosa debe revisarlo el contribuyente con su asesor o directamente con el SII.</p>
<p>Repetir la consulta en hitos concretos es más útil que guardar una captura antigua: antes de firmar, antes de un pago relevante o cuando cambia el documento ofrecido. No hay una periodicidad universal. La frecuencia depende del riesgo y de cuánto tiempo pasa entre la revisión y la operación.</p>

<h2>Privacidad y errores que debes evitar</h2>
<ul>
<li><strong>No compartas claves.</strong> La consulta pública no las necesita. Una solicitud de la clave tributaria de la contraparte para este trámite es innecesaria y expone información privada.</li>
<li><strong>No confundas un error técnico con una observación.</strong> Si el servicio no responde, no hay un informe que interpretar.</li>
<li><strong>No uses el validador de RUT como sustituto.</strong> La aritmética del dígito verificador no revisa registros del SII.</li>
<li><strong>No afirmes que una empresa está “certificada”.</strong> El SII niega expresamente ese alcance al informe, incluso cuando no hay observaciones.</li>
<li><strong>No difundas conclusiones personales.</strong> Usa el informe para el propósito legítimo de revisar tu operación y conserva el texto oficial. Si hay una discrepancia, la corrección le corresponde al contribuyente consultado.</li>
<li><strong>No aceptes un informe recortado como toda la evidencia.</strong> Revisa la fecha, la identidad y todas las observaciones; guarda el resultado completo cuando sea posible.</li>
</ul>
<p>El siguiente paso seguro es hacer tu propia consulta en el <a href="${SII_CONSULTA}" target="_blank" rel="noopener">servicio oficial del SII</a> y leer el resultado con estos límites. Si necesitas acreditar rentas o declaraciones detalladas, pide la Carpeta Tributaria Electrónica al contribuyente; si necesitas revisar un documento puntual, usa la consulta de timbraje. Son trámites distintos y cada uno entrega una evidencia diferente.</p>
`,
  faq: [
    {
      question: '¿Necesito la clave tributaria de la otra persona o empresa?',
      answer:
        'No. La consulta pública de situación tributaria de terceros se realiza con el RUT del consultado. No debes pedir ni ingresar su clave tributaria.',
    },
    {
      question: '¿La consulta tiene costo?',
      answer:
        'No. El instructivo del SII la describe como un trámite gratuito, de libre acceso y disponible en internet.',
    },
    {
      question: '¿Un informe sin observaciones certifica que el contribuyente cumple?',
      answer:
        'No. El SII indica que el informe no constituye una certificación del comportamiento tributario y que una auditoría posterior puede detectar problemas aunque no hubiera observaciones al consultar.',
    },
    {
      question: '¿Puedo ver las declaraciones de renta o IVA de un tercero?',
      answer:
        'No en esta consulta pública. Esos antecedentes pueden formar parte de una Carpeta Tributaria Electrónica que el propio contribuyente genera o comparte según la finalidad y modalidad correspondiente.',
    },
    {
      question: '¿Esta consulta verifica que una factura o boleta específica es auténtica?',
      answer:
        'No. El informe entrega información general sobre documentos autorizados. Para revisar un documento determinado se utiliza la consulta de timbraje de documentos del SII.',
    },
    {
      question: '¿Qué pasa si el consultado no está de acuerdo con una advertencia?',
      answer:
        'El propio contribuyente debe aclarar o resolver su situación en la unidad del SII que corresponde a su domicilio. La persona que consultó no puede modificar ese registro.',
    },
  ],
};
