import type { Guia } from './guias';

// Guía navegacional: orienta y cita el sitio oficial, sin reproducir su interfaz.
export const guiaPagarCotizacionesPrevired: Guia = {
  slug: 'como-pagar-cotizaciones-previred',
  title: 'Cómo pagar cotizaciones en Previred paso a paso',
  intent: '¿Cómo pagar cotizaciones previsionales en Previred?',
  description:
    'Guía para pagar cotizaciones en Previred: empresas, independientes y casa particular. Plazos oficiales, medios de pago, errores frecuentes y enlaces al sitio real.',
  category: 'previsional',
  categoryLabel: 'Previsional y empleadores',
  keywords: [
    'previred',
    'cómo pagar cotizaciones en previred',
    'pagar cotizaciones previsionales',
    'previred empresas',
    'previred independientes',
    'plazo cotizaciones previsionales',
  ],
  publishedAt: '2026-11-30',
  updatedAt: '2026-11-30',
  readingTime: 10,
  sections: [
    {
      id: 'respuesta-directa',
      title: 'Respuesta directa: cómo se paga en Previred',
      level: 2,
      html: `<p><strong>Para pagar cotizaciones en Previred debes entrar al sitio oficial www.previred.com, iniciar sesión con RUT y clave, elegir el módulo que corresponda —Empresas, Independientes o Casa Particular—, declarar o revisar la nómina, seleccionar el medio de pago y confirmar la transacción.</strong> Si no tienes usuario, primero debes inscribirte en la opción de nuevos usuarios del propio sitio.</p>
<p>Esta guía es orientativa y no reemplaza la plataforma. Previred cambia pantallas, convenios y medios de pago; la instrucción vigente es la que aparezca dentro de tu sesión. Nunca ingreses tu clave en enlaces recibidos por correo, WhatsApp o redes sociales: escribe la dirección oficial en el navegador y verifica que el certificado corresponda a Previred.</p>`,
    },
    {
      id: 'antes-de-empezar',
      title: 'Qué preparar antes de entrar',
      level: 2,
      html: `<p>Antes de pagar conviene tener claro tres datos: el período de remuneraciones que vas a declarar, la nómina de trabajadores o tu renta imponible si eres independiente, y la cuenta o medio de pago que usarás. En una empresa también debes revisar altas, bajas, licencias, cambios de AFP o salud, cargas familiares y contratos vigentes. Si esos datos están mal, el problema no lo resuelve el botón de pago: primero debes corregir la declaración o el movimiento de personal según corresponda.</p>
<p>Si eres empleador, ten a mano el RUT de la empresa y la clave del usuario autorizado. Si administras más de una empresa, entra a la ficha correcta antes de cargar la nómina. Si eres trabajador independiente, la infografía oficial de Previred indica que debes seleccionar el módulo Independientes y registrar datos como renta imponible, sistema previsional y sistema de salud adherido; después la plataforma muestra las instituciones que debes pagar (<a href="https://www.previred.com/documents/80476/80730/C%C3%B3mo+pagar+mis+cotizaciones+-+TI.pdf" target="_blank" rel="noopener">Previred, trabajador independiente</a>).</p>
<p>No uses una clave compartida si varias personas administran la empresa. Lo correcto es que el acceso esté asignado a quien tenga autorización real, porque con esa sesión se declaran obligaciones previsionales y se generan pagos.</p>`,
    },
    {
      id: 'pago-empresas',
      title: 'Paso a paso para empresas',
      level: 2,
      html: `<p>El flujo publicado por Previred para empresas parte en su página de inicio. Estos son los pasos explicados en su infografía oficial:</p>
<ol>
<li>Entra a <a href="https://www.previred.com" target="_blank" rel="noopener">www.previred.com</a> e inicia sesión en “usuarios inscritos” con RUT y clave. Si no estás inscrito, usa la opción de nuevos usuarios.</li>
<li>Selecciona el módulo <strong>Empresas</strong>.</li>
<li>Ingresa a la empresa que vas a pagar. Si todavía no está asociada al usuario, agrégala con la opción “Agregar Nueva Empresa”.</li>
<li>Ve a <strong>Pago Cotizaciones</strong> y abre el botón <strong>Remuneraciones</strong>.</li>
<li>Agrega la nómina de trabajadores de forma manual o electrónica y revisa que instituciones, rentas imponibles, contratos y movimientos estén correctos.</li>
<li>Elige la forma de pago que ofrezca la plataforma —por ejemplo, pago electrónico o cupón de pago— y confirma.</li>
<li>Guarda el comprobante, la planilla y la confirmación de la transacción para respaldar la declaración.</li>
</ol>
<p>El detalle operativo puede variar según tu convenio, banco y tipo de usuario. La referencia oficial consultada es la infografía <a href="https://www.previred.com/wp-content/uploads/2025/08/COMO-PAGAR-LAS-COTIZACIONES-PREVISIONALES-A-MIS-TRABAJADORES.pdf" target="_blank" rel="noopener">“Cómo pagar las cotizaciones previsionales a mis trabajadores”</a> de Previred. No copies una planilla del mes anterior sin revisarla: una licencia, una baja o una AFP incorrecta puede dejar cotizaciones mal pagadas aunque la transferencia salga bien.</p>
<p>Para estimar cuánto representa un trabajador para la empresa —cotizaciones del empleador, mutual, seguro de cesantía y aporte previsional— puedes usar la <a href="/calculadoras/calculadora-costo-empleado-pyme">calculadora de costo total de un empleado</a>. Esa estimación no reemplaza la planilla de Previred, pero sirve para anticipar el monto y detectar diferencias grandes antes de pagar.</p>`,
    },
    {
      id: 'independientes-casa-particular',
      title: 'Independientes y trabajadores de casa particular',
      level: 2,
      html: `<p>El flujo de un trabajador independiente no es igual al de una empresa. Según Previred, después de inscribirte e ingresar con RUT y clave debes seleccionar el módulo <strong>Independientes</strong>, registrar tus datos como trabajador —renta imponible, sistema previsional y sistema de salud adherido, entre otros— y luego revisar las instituciones que debes pagar. Si necesitas corregir información, el menú lateral tiene la opción “Modificar Datos del Trabajador”. Finalmente eliges la forma de pago disponible.</p>
<p>En el caso de trabajadores de casa particular, la infografía de Previred indica entrar al módulo <strong>Casa Particular</strong>, seleccionar la opción de pago y agregar al trabajador si aún no está registrado. La plataforma calcula las cotizaciones con los datos declarados. Si la persona tiene cargas familiares autorizadas en IPS o una Caja de Compensación, el valor puede ajustarse automáticamente en las planillas, siempre que el empleador esté correctamente inscrito según el caso (<a href="https://www.previred.com/documents/80476/80730/C%C3%B3mo+pagar+las+cotizaciones+a+mi+trabajador+de+casa+particular.pdf" target="_blank" rel="noopener">Previred, casa particular</a>).</p>
<p>Antes de declarar, puedes estimar el costo con la <a href="/calculadoras/calculadora-sueldo-casa-particular">calculadora de sueldo de trabajadora de casa particular</a> o revisar las cotizaciones de un independiente con la <a href="/calculadoras/calculadora-cotizacion-independientes">calculadora de cotizaciones de independientes</a>. La declaración final siempre debe salir de la institución recaudadora.</p>`,
    },
    {
      id: 'plazos',
      title: 'Plazos legales: día 10, día 13 e independientes',
      level: 2,
      html: `<p>Para trabajadores dependientes, la Superintendencia de Pensiones informa que las cotizaciones deben pagarse por el empleador dentro de los <strong>10 primeros días del mes siguiente</strong> al devengo de las remuneraciones. Si ese plazo vence en sábado, domingo o festivo, puede extenderse hasta el primer día hábil siguiente. Cuando la declaración y el pago se hacen por un medio electrónico, el plazo se extiende hasta el <strong>día 13 de cada mes</strong>, aunque sea sábado, domingo o festivo (<a href="https://www.spensiones.gob.cl/portal/institucional/594/w3-article-2728.html" target="_blank" rel="noopener">Superintendencia de Pensiones</a>).</p>
<p>FONASA agrega una precisión práctica importante: el plazo hasta el día 13 aplica cuando declaración y pago se hacen simultáneamente en modalidad electrónica; además, puede haber una hora de corte operativa. Si declaras electrónicamente dentro del plazo legal pero imprimes un cupón para pagar presencialmente, la regla no necesariamente es la misma. En su página de recaudación, FONASA diferencia la modalidad “full electrónica” de la modalidad mixta y explica los horarios de cada una (<a href="https://www.fonasa.gob.cl/empleadores/recaudacion-de-cotizaciones/" target="_blank" rel="noopener">FONASA Empleadores</a>).</p>
<p>Para trabajadores independientes y afiliados voluntarios, el plazo general es hasta el último día del mes calendario siguiente al devengo de las rentas imponibles, cualquiera sea el medio de pago. No pagues a última hora sin revisar si el sistema acepta tu medio de pago, porque una transacción rechazada no equivale a una cotización enterada.</p>`,
    },
    {
      id: 'medios-de-pago',
      title: 'Medios de pago y comprobantes',
      level: 2,
      html: `<p>Previred muestra los medios disponibles dentro de la sesión del usuario. En las infografías oficiales se mencionan pago electrónico, cupón de pago y tarjetas o convenios según el tipo de usuario. En pago electrónico con banco, el flujo puede redirigir al botón de pago de la institución financiera; en cupón, debes respetar el vencimiento y canal presencial indicado. No asumas que todos los bancos permiten pagar desde la cuenta de un tercero: algunos exigen que la cuenta sea del propio empleador o aplican validaciones adicionales.</p>
<p>Después de pagar revisa tres cosas: que la transacción quede aceptada, que el período pagado sea correcto y que la nómina declarada coincida con tus trabajadores. Descarga o guarda el comprobante y la planilla. En una fiscalización o en una duda del trabajador no basta con mostrar un cargo bancario: necesitas acreditar qué cotizaciones fueron declaradas y para qué instituciones.</p>
<p>Si usas varios usuarios o externalizas la contabilidad, define quién revisa el pago final. Un error común es que una persona carga la nómina y otra cree que ya fue pagada porque existe un cupón. El cupón impreso no es pago; es solo un documento para efectuarlo.</p>`,
    },
    {
      id: 'errores-frecuentes',
      title: 'Errores frecuentes al pagar cotizaciones',
      level: 2,
      html: `<p>El primer error es confundir la fecha de pago de remuneraciones con el período devengado. Las cotizaciones se declaran por el mes en que se devengaron, aunque la empresa pague sueldos a fin de mes o en los primeros días del siguiente. El segundo es copiar la planilla anterior y no incorporar licencias médicas, contratos nuevos, términos de contrato, cambios de AFP o movimientos de salud.</p>
<p>Otro problema es pagar el total sin revisar el detalle. La suma de AFP, salud, seguro de cesantía, indemnización adicional, mutual, asignación familiar y otros conceptos puede parecer correcta aunque esté distribuida en instituciones equivocadas. Si el monto difiere mucho de tu estimación, detente y compara la base imponible. La calculadora de costo empleador ayuda a detectar una diferencia gruesa, pero no decide cuál planilla es correcta.</p>
<p>También es frecuente dejar el pago para el día 13 sin confirmar que el caso realmente califica como declaración y pago electrónico simultáneo. FONASA advierte condiciones y horarios específicos. Si el cupón vencía el día 10, no se vuelve válido por haberlo descargado después. Por último, nunca compartas la clave por correo o WhatsApp ni la ingreses en una página que llegó como enlace externo.</p>`,
    },
    {
      id: 'si-hubo-atraso',
      title: 'Qué hacer si te atrasaste',
      level: 2,
      html: `<p>Si el plazo ya pasó, no lo ocultes mezclando el pago con el mes siguiente. Revisa dentro de Previred si el período atrasado está disponible y qué reajustes, intereses o multas calcula la plataforma. La AFC indica que, para cotizaciones del seguro de cesantía, Previred puede permitir pagos atrasados de declaraciones y no pago dentro de un período limitado, con reglas propias; el detalle vigente debe confirmarse en la entidad recaudadora o en la AFC (<a href="https://www.afc.cl/empleadores/pagos-y-dudas-sobre-cotizaciones/medios-de-pago/" target="_blank" rel="noopener">AFC Chile</a>).</p>
<p>Cuando hay atraso, documenta la causa y conserva los comprobantes. Si el problema fue una baja no informada, una licencia o una institución incorrecta, quizás no baste pagar: puede ser necesario rectificar movimientos o declaraciones. En caso de cobranza, nómina compleja o dudas sobre trabajadores de casa particular, consulta con un contador o directamente con la Superintendencia de Pensiones, FONASA, la AFC o la institución afectada.</p>`,
    },
    {
      id: 'preguntas-frecuentes',
      title: 'Preguntas frecuentes sobre Previred',
      level: 2,
      html: `<h3>¿Previred es el dueño de las cotizaciones?</h3>
<p>No. Es una plataforma recaudadora. Las cotizaciones van a las instituciones previsionales y de salud correspondientes, según la afiliación y el tipo de trabajador.</p>
<h3>¿Puedo pagar cotizaciones sin estar inscrito?</h3>
<p>El flujo oficial parte por la inscripción del usuario y la asociación de la empresa o trabajador. Sin una sesión válida no deberías declarar ni pagar por esa vía.</p>
<h3>¿Hasta qué día puedo pagar por Previred?</h3>
<p>La regla legal para dependientes es dentro de los 10 primeros días del mes siguiente, y puede llegar al día 13 cuando la declaración y el pago se hacen por medio electrónico. FONASA exige revisar la modalidad y hora de corte. Independientes tienen plazo hasta el último día del mes siguiente.</p>
<h3>¿Un cupón de pago significa que ya pagué?</h3>
<p>No. El cupón solo permite efectuar el pago. La obligación queda cumplida cuando el pago es aceptado dentro del plazo y por el medio correcto.</p>
<h3>¿Puedo pagar desde la cuenta de otra persona?</h3>
<p>Depende del banco y del medio. Algunos botones de pago no aceptan cuentas de terceros. Verifica la condición antes de transferir dinero a una cuenta distinta.</p>
<h3>¿Dónde hago el trámite real?</h3>
<p>En el sitio oficial <a href="https://www.previred.com" target="_blank" rel="noopener">www.previred.com</a>. CalculaChile no cobra, declara ni recibe cotizaciones; esta página solo explica el proceso y enlaza fuentes oficiales.</p>`,
    },
  ],
  relatedCalculators: [
    'calculadora-costo-empleado-pyme',
    'calculadora-cotizacion-independientes',
    'calculadora-sueldo-casa-particular',
    'calculadora-sueldo-liquido',
  ],
  relatedArticles: [],
  sources: [
    { label: 'Previred — sitio oficial', url: 'https://www.previred.com' },
    {
      label: 'Previred — Cómo pagar cotizaciones de trabajadores (empresa)',
      url: 'https://www.previred.com/wp-content/uploads/2025/08/COMO-PAGAR-LAS-COTIZACIONES-PREVISIONALES-A-MIS-TRABAJADORES.pdf',
    },
    {
      label: 'Superintendencia de Pensiones — plazo para pagar cotizaciones',
      url: 'https://www.spensiones.gob.cl/portal/institucional/594/w3-article-2728.html',
    },
    {
      label: 'FONASA Empleadores — recaudación de cotizaciones',
      url: 'https://www.fonasa.gob.cl/empleadores/recaudacion-de-cotizaciones/',
    },
    {
      label: 'AFC Chile — medios de pago',
      url: 'https://www.afc.cl/empleadores/pagos-y-dudas-sobre-cotizaciones/medios-de-pago/',
    },
  ],
};
