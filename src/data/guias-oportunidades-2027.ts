// ============================================
// Oportunidades Chile 2027 (PR 3) — 6 guías pilar
// 1. anotate-en-la-lista-2027-mineduc
// 2. chao-contribuciones-2027-adultos-mayores-65
// 3. reforma-mk4-fonavi-ahorro-vivienda-pie-10-por-ciento
// 4. admision-universitaria-2028-cambios-nem-ranking
// 5. vacaciones-de-invierno-2027-chile-por-region
// 6. vacunacion-influenza-2027-chile
// Fecha editorial: 2026-12-30.
// Todas las fechas, topes y requisitos provienen de fuentes oficiales
// verificadas (Mineduc, BCN, SII, TGR, gob.cl, Senado, Minsal, ChileAtiende).
// Donde falta decreto 2027 (ej. inicio exacto vacunación influenza 2027 o
// promulgación definitiva de MK4), se señala de forma explícita.
// ============================================

import type { Guia } from './guias';

const DATE = '2026-12-30';
const ext = (url: string, label: string) =>
  `<a href="${url}" target="_blank" rel="noopener">${label}</a>`;

export const GUIAS_OPORTUNIDADES_2027: Guia[] = [
  // ============================================
  // GUÍA 1: Anótate en la Lista 2027 (Mineduc / SAE)
  // ============================================
  {
    slug: 'anotate-en-la-lista-2027-mineduc',
    title: 'Anótate en la Lista 2027: fechas y vacantes Mineduc',
    intent:
      '¿Cómo funciona Anótate en la Lista 2027 del Mineduc, qué fechas aplican por zona y dónde consultar vacantes en colegios?',
    description:
      'Fechas oficiales de Anótate en la Lista 2027 (Mineduc) por zona, cómo pedir cupo sin colegio o cambiarte, revisión en vacantes.mineduc.cl y documentos.',
    category: 'educacion',
    categoryLabel: 'Educación',
    keywords: [
      'anotate en la lista 2027',
      'anotate en la lista',
      'vacantes colegios 2027 mineduc',
      'lista de espera colegios 2027',
      'sistema de admision escolar 2027',
      'regularizacion escolar 2027',
    ],
    publishedAt: DATE,
    updatedAt: DATE,
    readingTime: 8,
    relatedCalculators: ['calculadora-promedio-notas', 'calculadora-dias-habiles'],
    relatedArticles: [
      'lista-utiles-escolares-2027-por-curso-que-no-pueden-exigir',
      'uniforme-escolar-chile-2027-precios-derechos-sernac',
    ],
    sources: [
      {
        label: 'Sistema de Admisión Escolar · Anótate en la Lista',
        url: 'https://www.sistemadeadmisionescolar.cl/',
      },
      {
        label: 'Ayuda Mineduc · Regularización y Anótate en la Lista',
        url: 'https://ayudamineduc.cl/',
      },
      {
        label: 'Vitrina de vacantes Mineduc',
        url: 'https://vacantes.mineduc.cl/',
      },
      {
        label: 'ChileAtiende · Sistema de Admisión Escolar (SAE)',
        url: 'https://www.chileatiende.gob.cl/fichas/51141-sistema-de-admision-escolar-sae',
      },
    ],
    sections: [
      {
        id: 'respuesta-directa-anotate',
        title: 'Respuesta directa: cómo funciona Anótate en la Lista 2027',
        level: 2,
        html: `<aside class="callout callout--info"><div class="callout__body"><strong>Plataforma digital por orden de llegada.</strong> <strong>Anótate en la Lista</strong> reemplaza las antiguas filas presenciales en colegios municipales y particulares subvencionados. Para el año escolar 2027, la regularización general ya está abierta desde diciembre de 2026: <strong>14 de diciembre</strong> (zonas Norte), <strong>16 de diciembre</strong> (zonas Sur) y <strong>18 de diciembre</strong> (Región Metropolitana) en ${ext('https://www.sistemadeadmisionescolar.cl/', 'sistemadeadmisionescolar.cl')}.</div></aside>
<p>Si tu hijo o hija quedó sin colegio, repitió curso, no participó del proceso principal del SAE o necesitas cambiar de establecimiento para 2027, no tienes que ir a hacer fila de madrugada fuera del liceo. Todo registro de espera se solicita en línea y los establecimientos asignan las vacantes disponibles en <strong>estricto orden cronológico de inscripción</strong>.</p>
<p>Si buscas las fechas anteriores de postulación y matrícula del SAE, revisa nuestra <a href="/guias/admision-escolar-2027-sae">guía de Admisión Escolar 2027 (SAE)</a>.</p>`,
      },
      {
        id: 'calendario-anotate-2027',
        title: 'Calendario oficial de apertura por grupo y zona geográfica',
        level: 2,
        html: `<div class="table-responsive"><table>
<thead><tr><th scope="col">Etapa / grupo</th><th scope="col">Fecha de apertura</th><th scope="col">Regiones o quiénes aplican</th></tr></thead>
<tbody>
<tr><th scope="row">Repitentes asignados en SAE</th><td>9 de diciembre de 2026</td><td>Estudiantes con cupo SAE que repitieron curso y piden vacante en el mismo colegio en el curso que corresponde.</td></tr>
<tr><th scope="row">Sin asignación o asignados por cercanía</th><td>11 de diciembre de 2026</td><td>Quienes no obtuvieron establecimiento o quedaron por cercanía en el Periodo Complementario.</td></tr>
<tr><th scope="row">Regularización general — Zona Norte</th><td>Desde el 14 de diciembre de 2026</td><td>Arica y Parinacota, Tarapacá, Antofagasta, Atacama, Coquimbo y Valparaíso.</td></tr>
<tr><th scope="row">Regularización general — Zona Sur</th><td>Desde el 16 de diciembre de 2026</td><td>O'Higgins, Maule, Ñuble, Biobío, La Araucanía, Los Ríos, Los Lagos, Aysén y Magallanes.</td></tr>
<tr><th scope="row">Regularización general — RM</th><td>Desde el 18 de diciembre de 2026</td><td>Región Metropolitana.</td></tr>
</tbody></table></div>
<p>La plataforma continúa operando durante el verano y el año escolar 2027 mientras existan vacantes o movimiento de matrícula. Si un colegio libera un cupo, el sistema notifica al apoderado que ocupa el primer lugar de la lista para que confirme y concrete la matrícula en el plazo informado.</p>`,
      },
      {
        id: 'paso-a-paso-solicitar-vacante',
        title: 'Cómo inscribirse paso a paso y revisar vacantes reales',
        level: 2,
        html: `<ol class="steps">
<li><strong>Revisa primero si existen cupos referenciales:</strong> consulta ${ext('https://vacantes.mineduc.cl/', 'vacantes.mineduc.cl')} filtrando por región, comuna y nivel para priorizar colegios con mayor probabilidad de asignación.</li>
<li><strong>Ingresa a la plataforma oficial:</strong> entra a ${ext('https://www.sistemadeadmisionescolar.cl/', 'sistemadeadmisionescolar.cl')} con el RUN (o IPA en el caso de estudiantes extranjeros sin RUN provisorio) y la contraseña del apoderado.</li>
<li><strong>Selecciona los establecimientos y confirma tu solicitud:</strong> el sistema registra la fecha y hora exacta de tu ingreso, que determina tu posición en la lista.</li>
<li><strong>Revisa tu correo electrónico y teléfono:</strong> si se libera una vacante, recibirás la notificación oficial del establecimiento. Acepta y acude con tus documentos dentro del plazo para no perder el cupo.</li>
</ol>
<p><strong>Recuerda las fechas escolares 2027:</strong> según el Calendario Escolar del Mineduc, los docentes ingresan el lunes 1 de marzo y las clases de estudiantes parten el <strong>miércoles 3 de marzo de 2027</strong> en las 16 regiones. Revisa también <a href="/guias/vacaciones-de-invierno-2027-chile-por-region">las fechas de vacaciones de invierno 2027 por región</a> y los derechos sobre <a href="/blog/lista-utiles-escolares-2027-por-curso-que-no-pueden-exigir">útiles escolares 2027</a>.</p>`,
      },
      {
        id: 'documentos-y-preguntas',
        title: 'Documentos para matricular y preguntas frecuentes',
        level: 2,
        html: `<p>Una vez que te notifican una vacante, el establecimiento suele solicitar: copia de la cédula de identidad del estudiante (o certificado de nacimiento / IPE), cédula del apoderado y certificado de estudios o promoción del último curso aprobado. Los colegios con aportes del Estado <strong>no pueden exigir pruebas de admisión, entrevistas discriminatorias ni compra previa de útiles o uniformes</strong> para concretar la matrícula.</p>
<h3>¿Puedo anotarme si ya tengo matrícula en otro colegio?</h3>
<p>Sí. Las familias que buscan cambio de establecimiento durante el verano o el año escolar pueden usar Anótate en la Lista; solo al aceptar y formalizar una nueva matrícula se libera el cupo anterior.</p>
<h3>¿Qué hago si necesito orientación directa?</h3>
<p>Llama al call center oficial <strong>Ayuda Mineduc: 600 600 2626</strong> o revisa tu caso en ${ext('https://ayudamineduc.cl/', 'ayudamineduc.cl')}.</p>`,
      },
    ],
  },

  // ============================================
  // GUÍA 2: Chao Contribuciones 2027 (adultos mayores 65+)
  // ============================================
  {
    slug: 'chao-contribuciones-2027-adultos-mayores-65',
    title: 'Chao Contribuciones 2027: exención 65+ y plazo SII',
    intent:
      '¿Cómo pedir la exención del 100% de contribuciones para adultos mayores de 65 años en 2027 (Chao Contribuciones, Ley 21.850) y hasta cuándo hay plazo?',
    description:
      'Exención 100% de contribuciones 2027 para mayores de 65 años (Ley 21.850): plazo extendido al 30 de junio de 2027 en SII, requisitos y devolución TGR.',
    category: 'vivienda',
    categoryLabel: 'Vivienda y arriendo',
    keywords: [
      'chao contribuciones 2027',
      'exencion contribuciones adulto mayor 2027',
      'contribuciones 65 anos sii',
      'no pagar contribuciones adulto mayor',
      'ley 21850 contribuciones',
      'devolucion contribuciones tgr 2027',
    ],
    publishedAt: DATE,
    updatedAt: DATE,
    readingTime: 8,
    relatedCalculators: ['calculadora-contribuciones', 'calculadora-pgu'],
    relatedArticles: [
      'contribuciones-cuarta-cuota-noviembre-2026',
    ],
    sources: [
      {
        label: 'Gobierno de Chile · Chao Contribuciones: extensión hasta el 30 de junio de 2027',
        url: 'https://www.gob.cl/noticias/chao-contribuciones-extienden-hasta-el-30-de-junio-de-2027-el-pl/',
      },
      {
        label: 'TGR · Regularización de deudas para acceder a la exención del 100%',
        url: 'https://tgr.gob.cl/2026/12/29/tgr-llama-a-personas-mayores-a-regularizar-deudas-de-contribuciones-para-no-perder-la-exencion-del-100/noticias/',
      },
      {
        label: 'SII · Impuesto Territorial y trámites de Bienes Raíces',
        url: 'https://www.sii.cl/destacados/reavaluo/index.html',
      },
      {
        label: 'BCN Ley Chile · Ley 21.850',
        url: 'https://www.bcn.cl/leychile/navegar?idNorma=1229250',
      },
    ],
    sections: [
      {
        id: 'respuesta-directa-chao-contribuciones',
        title: 'Respuesta directa: plazo extendido hasta el 30 de junio de 2027',
        level: 2,
        html: `<aside class="callout callout--info"><div class="callout__body"><strong>100% exento para vivienda principal de 65+.</strong> La ${ext('https://www.gob.cl/noticias/chao-contribuciones-extienden-hasta-el-30-de-junio-de-2027-el-pl/', 'medida Chao Contribuciones (Ley 21.850)')} exime del 100% del impuesto territorial la <strong>vivienda principal</strong> de personas de <strong>65 años o más</strong>, <strong>sin límite de renta ni de avalúo fiscal</strong>. El plazo para presentar la declaración jurada única en el SII se extendió hasta el <strong>30 de junio de 2027</strong>.</div></aside>
<p>Quienes cumplan 65 años durante el transcurso de 2027 también pueden acceder a la exención desde el <strong>1 de enero de 2027</strong>. Si pagaste cuotas de contribuciones de 2027 mientras se procesaba tu solicitud, la <strong>Tesorería General de la República (TGR) devuelve automáticamente y con reajuste</strong> lo pagado una vez validado el trámite dentro del plazo legal.</p>
<p>Si deseas verificar cuánto paga una segunda propiedad o un inmueble que no califica al beneficio, usa la <a href="/calculadoras/calculadora-contribuciones">calculadora de contribuciones 2027</a>.</p>`,
      },
      {
        id: 'requisitos-y-restricciones',
        title: 'Requisitos exactos para acceder a la exención del 100%',
        level: 2,
        html: `<div class="table-responsive"><table>
<thead><tr><th scope="col">Requisito</th><th scope="col">Qué exige la norma</th><th scope="col">Punto de atención</th></tr></thead>
<tbody>
<tr><th scope="row">Edad del propietario</th><td>65 años o más (o cumplirlos durante 2027)</td><td>Aplica desde el 1 de enero de 2027 para quienes cumplan 65 ese año.</td></tr>
<tr><th scope="row">Destino del inmueble</th><td>Vivienda principal del contribuyente</td><td>No aplica a segundas viviendas, propiedades de arriendo ni locales comerciales.</td></tr>
<tr><th scope="row">Límite de renta o avalúo</th><td>Sin tope de ingresos ni de avalúo fiscal</td><td>A diferencia de la rebaja antigua del 50%/100%, ya no excluye por nivel de ingresos ni avalúo.</td></tr>
<tr><th scope="row">Sin deudas pendientes</th><td>Estar al día en contribuciones anteriores y derechos de aseo municipal</td><td>Según el aviso de ${ext('https://tgr.gob.cl/2026/12/29/tgr-llama-a-personas-mayores-a-regularizar-deudas-de-contribuciones-para-no-perder-la-exencion-del-100/noticias/', 'TGR del 29 de diciembre de 2026')}, regularizar deudas es indispensable para no perder la exención.</td></tr>
<tr><th scope="row">Declaración Jurada SII</th><td>Trámite único en sii.cl con ClaveÚnica o Clave Tributaria</td><td>No es necesario repetirlo cada año mientras se mantengan las condiciones.</td></tr>
</tbody></table></div>`,
      },
      {
        id: 'paso-a-paso-sii-tgr',
        title: 'Paso a paso para solicitarlo en el SII y cómo opera la devolución TGR',
        level: 2,
        html: `<ol class="steps">
<li><strong>Revisa tu situación de deuda en TGR y municipio:</strong> confirma en tgr.gob.cl que no tengas cuotas vencidas de contribuciones y valida con tu municipalidad que el derecho de aseo esté al día (o con convenio regularizado si corresponde).</li>
<li><strong>Ingresa a sii.cl con ClaveÚnica o Clave Tributaria:</strong> busca la sección de Bienes Raíces / Exención de Contribuciones para personas mayores y selecciona el rol de tu vivienda principal.</li>
<li><strong>Envía la declaración jurada única:</strong> confirma la dirección de tu residencia principal y guarda el comprobante electrónico de envío.</li>
<li><strong>Verifica la devolución en TGR si pagaste cuotas de 2027:</strong> una vez aprobada la exención dentro del plazo del 30 de junio de 2027, la Tesorería devuelve de forma automática y con reajuste los montos pagados en 2027.</li>
</ol>
<aside class="callout callout--warning"><div class="callout__body"><strong>Cuidado con correos falsos:</strong> el SII reiteró en diciembre de 2026 que <strong>no envía enlaces ni pide claves por correo o SMS</strong> para gestionar Chao Contribuciones. Entra siempre escribiendo <code>sii.cl</code> o <code>tgr.gob.cl</code> directamente en tu navegador.</div></aside>`,
      },
      {
        id: 'reavaluo-2027-y-enlaces',
        title: 'Ojo con el Reavalúo no Agrícola 2027 (18 de enero)',
        level: 2,
        html: `<p>En paralelo, el 1 de enero de 2027 entra en vigencia el <strong>Reavalúo de Bienes Raíces no Agrícolas</strong> del SII. Los nuevos avalúos fiscales y la información de cuotas se publican en <code>sii.cl</code> a partir del <strong>18 de enero de 2027</strong>. Para las viviendas principales de mayores de 65 años acogidos a Chao Contribuciones, la exención del 100% cubre la propiedad sin límite de avalúo; para el resto de los inmuebles conviene revisar el nuevo rol en enero.</p>
<p>Revisa también los beneficios de vivienda vigentes en <a href="/guias/reforma-mk4-fonavi-ahorro-vivienda-pie-10-por-ciento">Reforma MK4, FONAVI y ahorro para la vivienda</a> y nuestra <a href="/guias/comprar-vivienda-chile">guía para comprar vivienda en Chile</a>.</p>`,
      },
    ],
  },

  // ============================================
  // GUÍA 3: Reforma MK4, FONAVI y Ahorro Voluntario para la Vivienda (pie 10%)
  // ============================================
  {
    slug: 'reforma-mk4-fonavi-ahorro-vivienda-pie-10-por-ciento',
    title: 'Reforma MK4 y FONAVI 2027: ahorro y pie 10% estatal',
    intent:
      '¿Qué es la Reforma MK4, cómo funciona FONAVI y cómo obtener el aporte estatal del 3% (tope 180 UF) para completar el 10% del pie de tu primera vivienda?',
    description:
      'Despachada a ley el 22 dic 2026: FONAVI y cuenta de Ahorro Voluntario para la Vivienda (ahorras 7%, Estado aporta 3% hasta 180 UF, primera casa ≤6.000 UF).',
    category: 'vivienda',
    categoryLabel: 'Vivienda y arriendo',
    keywords: [
      'reforma mk4 chile',
      'fonavi chile',
      'ahorro voluntario para la vivienda',
      'pie 10 por ciento vivienda estado',
      'tope 180 uf ahorro vivienda',
      'financiamiento casa propia mk4',
    ],
    publishedAt: DATE,
    updatedAt: DATE,
    readingTime: 9,
    relatedCalculators: [
      'calculadora-credito-hipotecario',
      'calculadora-capacidad-credito-hipotecario',
      'calculadora-subsidio-habitacional',
      'calculadora-arrendar-vs-comprar',
    ],
    relatedArticles: [
      'subsidio-ds19-requisitos-2027-casas-con-subsidio',
    ],
    sources: [
      {
        label: 'Gobierno de Chile · Congreso despacha Reforma MK4 y Financiamiento de la Casa Propia',
        url: 'https://www.gob.cl/noticias/congreso-despacha-reforma-al-mercado-de-capitales-y-financiamien/',
      },
      {
        label: 'Senado · Despacho a ley de FONAVI y Ahorro Voluntario para la Vivienda',
        url: 'https://www.senado.cl/',
      },
      {
        label: 'SII · Viviendas nuevas exentas de IVA (Ley 21.850)',
        url: 'https://www.sii.cl/',
      },
    ],
    sections: [
      {
        id: 'resumen-mk4-2027',
        title: 'Respuesta directa: qué aprobó el Congreso el 22 de diciembre de 2026',
        level: 2,
        html: `<aside class="callout callout--info"><div class="callout__body"><strong>Despachada a ley el 22 de diciembre de 2026 (pendiente de promulgación y reglamentos).</strong> La Reforma al Mercado de Capitales y Financiamiento de la Casa Propia (<strong>MK4</strong>, Boletín 18.643-05) crea dos instrumentos clave: el <strong>FONAVI</strong> (fondo público para dar liquidez a créditos hipotecarios) y la cuenta de <strong>Ahorro Voluntario para la Vivienda (AVV)</strong>, donde ahorras el <strong>7%</strong> del valor de tu primera vivienda (hasta 6.000 UF) por al menos <strong>30 meses</strong> y el Estado aporta un <strong>3%</strong> (tope <strong>180 UF</strong>) para completar el 10% del pie.</div></aside>
<p>Al <strong>30 de diciembre de 2026</strong>, la reforma está despachada por el Congreso Nacional, a la espera de su promulgación, publicación en el Diario Oficial y la dictación de reglamentos operativos. No confundas este mecanismo con el Subsidio DS1 ni con el DS19, ni asumas que la cuenta AVV ya está abierta en bancos hoy: su operación partirá una vez vigente la ley y su reglamentación.</p>`,
      },
      {
        id: 'fonavi-y-avv-tabla',
        title: 'Cómo funcionan FONAVI y el Ahorro Voluntario para la Vivienda (AVV)',
        level: 2,
        html: `<div class="table-responsive"><table>
<thead><tr><th scope="col">Instrumento MK4</th><th scope="col">Función principal</th><th scope="col">Cifras clave despachadas</th></tr></thead>
<tbody>
<tr><th scope="row">FONAVI (Fondo Nacional para la Vivienda)</th><td>Compra carteras de créditos hipotecarios de primera vivienda (≤6.000 UF) a la banca para liberar liquidez y mejorar condiciones de tasas.</td><td>Administrado por BancoEstado; aporte fiscal de hasta US$2.000 millones y endeudamiento garantizado de hasta US$22.000 millones.</td></tr>
<tr><th scope="row">Cuenta AVV (pie 10%)</th><td>Ayuda a familias a reunir el pie de su primera vivienda nueva o usada (≤6.000 UF).</td><td>Ahorro propio del <strong>7%</strong> durante al menos <strong>30 meses</strong> constantes + aporte estatal del <strong>3%</strong> (tope <strong>180 UF</strong>).</td></tr>
<tr><th scope="row">Inembargabilidad de pensiones</th><td>Incluye un ajuste legal sobre la regla de inembargabilidad de fondos de pensiones en casos específicos.</td><td>Revisar texto definitivo publicado en el Diario Oficial una vez promulgada la ley.</td></tr>
</tbody></table></div>`,
      },
      {
        id: 'ejemplos-pie-10-uf',
        title: 'Cuánto ahorras tú y cuánto aportaría el Estado (ejemplos en UF)',
        level: 2,
        html: `<p>Bajo la regla aprobada en MK4 (7% ahorro propio + 3% bono estatal con tope de 180 UF para primera vivienda de hasta 6.000 UF), así se vería el pie total del 10% en tres precios de propiedad:</p>
<div class="table-responsive"><table>
<thead><tr><th scope="col">Precio de la vivienda</th><th scope="col">Ahorro propio mínimo (7%)</th><th scope="col">Aporte estatal (3%, tope 180 UF)</th><th scope="col">Pie total completado (10%)</th></tr></thead>
<tbody>
<tr><td>2.500 UF</td><td>175 UF</td><td>75 UF</td><td>250 UF</td></tr>
<tr><td>4.000 UF</td><td>280 UF</td><td>120 UF</td><td>400 UF</td></tr>
<tr><td>6.000 UF (tope)</td><td>420 UF</td><td>180 UF (tope legal)</td><td>600 UF</td></tr>
</tbody></table></div>
<p>Una vez que definas tu pie, simula el dividendo mensual y los requisitos de renta en la <a href="/calculadoras/calculadora-credito-hipotecario">calculadora de crédito hipotecario</a> y en la <a href="/calculadoras/calculadora-capacidad-credito-hipotecario">calculadora de capacidad de crédito</a>.</p>`,
      },
      {
        id: 'vivienda-sin-iva-y-arriendo-2027',
        title: 'Beneficios de vivienda ya vigentes en 2027: sin IVA y subsidio de arriendo',
        level: 2,
        html: `<p>Mientras se promulga y reglamenta MK4, hoy ya rigen dos apoyos concretos en vivienda:</p>
<ul>
<li><strong>Vivienda nueva sin IVA hasta el 1 de diciembre de 2027 (Ley 21.850):</strong> exención transitoria para primeras ventas de viviendas nuevas con recepción municipal definitiva anterior al 17 de octubre de 2026 (escrituras firmadas entre el 1 de diciembre de 2026 y el 1 de diciembre de 2027, incluidas bodega y estacionamiento comprados juntos, sin tope de UF). Para compras escrituradas entre el 23 de abril y el 30 de noviembre de 2026, existe devolución mediante el Formulario 3299 en el SII si la inmobiliaria se acoge al procedimiento.</li>
<li><strong>Subsidio de Arriendo (DS52):</strong> requiere un ahorro mínimo de <strong>4 UF</strong> en cuenta de ahorro para la vivienda, además del tramo RSH hasta 70% y rango de ingresos del llamado oficial. Simula tu aporte en la <a href="/calculadoras/calculadora-subsidio-arriendo">calculadora de subsidio de arriendo</a>.</li>
</ul>
<p>Si buscas comparar otras alternativas vigentes, revisa nuestra <a href="/guias/comprar-vivienda-chile">guía para comprar vivienda en Chile</a> y <a href="/guias/chao-contribuciones-2027-adultos-mayores-65">Chao Contribuciones 2027 para mayores de 65 años</a>.</p>`,
      },
    ],
  },

  // ============================================
  // GUÍA 4: Admisión Universitaria 2028 (nueva escala NEM, Ranking y M1/M2)
  // ============================================
  {
    slug: 'admision-universitaria-2028-cambios-nem-ranking',
    title: 'Admisión 2028: nueva escala NEM, ranking y PAES M1',
    intent:
      '¿Qué cambia en la Admisión Universitaria 2028 anunciada por el Mineduc? Nueva escala NEM (piso 458), Nuevo Ranking y pruebas de Matemática más cortas.',
    description:
      'Cambios oficiales del Mineduc para Admisión 2028: NEM sube su piso de 100 a 458 puntos, Nuevo Ranking por posición relativa y PAES M1/M2 más cortas.',
    category: 'educacion',
    categoryLabel: 'Educación',
    keywords: [
      'admision universitaria 2028',
      'nueva escala nem 2028',
      'nuevo ranking de notas 2028',
      'paes matematica mas corta 2028',
      'cambios demre 2028',
      'puntaje nem 458',
    ],
    publishedAt: DATE,
    updatedAt: DATE,
    readingTime: 8,
    relatedCalculators: [
      'calculadora-puntaje-nem-ranking',
      'calculadora-puntaje-ponderado-paes',
      'calculadora-promedio-notas',
    ],
    relatedArticles: [
      'puntajes-de-corte-uc-2027-medicina-derecho-ingenieria',
    ],
    sources: [
      {
        label: 'Mineduc · Admisión Universitaria 2028: Matemática, NEM y Ranking',
        url: 'https://www.mineduc.cl/admision-universitaria-2028-tendra-pruebas-de-matematica-mas-cortas-nueva-escala-nem-y-nuevo-calculo-del-ranking/',
      },
      {
        label: 'Mineduc · Preseleccionados gratuidad, becas y créditos 2027',
        url: 'https://www.mineduc.cl/mas-de-318-mil-postulantes-podrian-acceder-a-gratuidad-becas-o-creditos-segun-su-informacion-de-nivel-socioeconomico/',
      },
      {
        label: 'DEMRE · Calendario Admisión 2027',
        url: 'https://demre.cl/calendario/calendario-proceso-2027',
      },
    ],
    sections: [
      {
        id: 'resumen-admision-2028',
        title: 'Respuesta directa: qué cambia en Admisión 2028 (y qué sigue igual en 2027)',
        level: 2,
        html: `<aside class="callout callout--info"><div class="callout__body"><strong>No afecta la Admisión 2027 de enero.</strong> El Mineduc y el Comité Técnico de Acceso anunciaron tres cambios estructurales que debutan en la <strong>Admisión Universitaria 2028</strong>: 1) la escala <strong>NEM</strong> sube su piso de 100 a <strong>458 puntos</strong> (máximo 1.000); 2) el <strong>Nuevo Ranking</strong> reemplaza el bono sobre el promedio por posición relativa en cada curso (1° a 4° medio); y 3) las pruebas <strong>PAES M1 y M2</strong> serán más cortas.</div></aside>
<p>Si estás postulando ahora mismo en enero de 2027 (resultados el <strong>4 de enero</strong>, postulaciones del <strong>4 al 7 de enero</strong>), se siguen usando las tablas vigentes del proceso 2027. Consulta tus referencias en <a href="/puntajes-de-corte">puntajes de corte PAES 2027 (referencia Admisión 2026)</a> y en la <a href="/guias/resultados-paes-2027-postulacion-matriculas">guía de resultados y matrícula PAES 2027</a>.</p>`,
      },
      {
        id: 'comparativa-2027-vs-2028',
        title: 'Comparativa oficial: Admisión 2027 vs Admisión 2028',
        level: 2,
        html: `<div class="table-responsive"><table>
<thead><tr><th scope="col">Factor de admisión</th><th scope="col">Sistema vigente (Admisión 2027)</th><th scope="col">Nuevo sistema (Admisión 2028)</th></tr></thead>
<tbody>
<tr><th scope="row">Escala NEM</th><td>Rango de 100 a 1.000 puntos</td><td>Piso sube de <strong>100 a 458 puntos</strong>; techo sigue en 1.000 puntos. Ningún estudiante baja de puntaje.</td></tr>
<tr><th scope="row">Ranking de Notas</th><td>Sistema con lógica de bono cuando el promedio supera el contexto histórico</td><td><strong>Nuevo Ranking:</strong> posición relativa en 1°, 2°, 3° y 4° medio comparada con las <strong>3 generaciones anteriores</strong> del mismo colegio y modalidad; el puntaje final es el promedio de los 4 años.</td></tr>
<tr><th scope="row">PAES Competencia Matemática (M1 y M2)</th><td>Extensión actual</td><td><strong>Pruebas más cortas</strong> en cantidad de preguntas, manteniendo el rigor técnico de evaluación.</td></tr>
</tbody></table></div>
<p>Según el ${ext('https://www.mineduc.cl/admision-universitaria-2028-tendra-pruebas-de-matematica-mas-cortas-nueva-escala-nem-y-nuevo-calculo-del-ranking/', 'Ministerio de Educación')}, dos estudiantes de distintos establecimientos que ocupen la misma posición relativa dentro de sus respectivas poblaciones de referencia obtendrán el mismo puntaje de Nuevo Ranking, aunque sus notas absolutas sean diferentes.</p>`,
      },
      {
        id: 'beneficios-2027-preseleccion',
        title: 'Preselección de gratuidad, becas y créditos 2027 (datos Mineduc)',
        level: 2,
        html: `<p>En paralelo, el ${ext('https://www.mineduc.cl/mas-de-318-mil-postulantes-podrian-acceder-a-gratuidad-becas-o-creditos-segun-su-informacion-de-nivel-socioeconomico/', 'Mineduc informó el 17 de diciembre de 2026')} que <strong>más de 318 mil postulantes</strong> cumplen información socioeconómica para acceder a gratuidad, becas o créditos en 2027, mientras que otros <strong>148 mil</strong> deben acreditar antecedentes directamente ante su institución de educación superior.</p>
<p>Revisa tus opciones de financiamiento en <a href="/becas-2027/gratuidad-2027">Gratuidad 2027</a>, <a href="/educacion/beca-baes">Beca BAES</a> y <a href="/calculadoras/calculadora-puntaje-ponderado-paes">calculadora de puntaje ponderado PAES</a>. Apenas el Comité Técnico de Acceso publique las nuevas tablas de conversión oficiales de Admisión 2028, actualizaremos nuestra <a href="/calculadoras/calculadora-puntaje-nem-ranking">calculadora de NEM y ranking</a>.</p>`,
      },
    ],
  },

  // ============================================
  // GUÍA 5: Vacaciones de Invierno 2027 por región (Mineduc)
  // ============================================
  {
    slug: 'vacaciones-de-invierno-2027-chile-por-region',
    title: 'Vacaciones de invierno 2027 Chile: fechas por región',
    intent:
      '¿Cuándo son las vacaciones de invierno 2027 en Chile en cada una de las 16 regiones según el Mineduc?',
    description:
      'Fechas oficiales de vacaciones de invierno 2027 del Mineduc para las 16 regiones de Chile: mayoría del 5 al 16 de julio, excepciones y vuelta a clases.',
    category: 'educacion',
    categoryLabel: 'Educación',
    keywords: [
      'vacaciones de invierno 2027',
      'vacaciones de invierno 2027 chile por region',
      'cuando son las vacaciones de invierno 2027',
      'calendario escolar 2027 mineduc',
      'vuelta a clases julio 2027',
    ],
    publishedAt: DATE,
    updatedAt: DATE,
    readingTime: 6,
    relatedCalculators: ['calculadora-fechas', 'calculadora-dias-habiles', 'calculadora-costo-viaje'],
    relatedArticles: ['dias-de-vacaciones-legales-progresivas-chile-2027'],
    sources: [
      {
        label: 'Mineduc · Publicación del Calendario Escolar 2027',
        url: 'https://www.mineduc.cl/ministerio-de-educacion-publica-el-calendario-escolar-2027',
      },
      {
        label: 'Ayuda Mineduc · Resoluciones de Calendario Escolar 2027',
        url: 'https://ayudamineduc.cl/resoluciones-de-calendario-escolar-2027/',
      },
    ],
    sections: [
      {
        id: 'respuesta-rapida-vacaciones-2027',
        title: 'Respuesta directa: las vacaciones de invierno vuelven a julio en 2027',
        level: 2,
        html: `<aside class="callout callout--info"><div class="callout__body"><strong>Fechas principales: del lunes 5 al viernes 16 de julio de 2027.</strong> Tras varios años adelantadas a junio, en 2027 las vacaciones escolares de invierno regresan a julio en las 11 regiones centrales (incluidas RM, Valparaíso y Biobío), con jornadas docentes el 19 y 20 de julio y regreso a clases el <strong>miércoles 21 de julio de 2027</strong>.</div></aside>
<p>En la práctica, los estudiantes de esas 11 regiones tendrán <strong>18 días corridos sin clases</strong> (desde el sábado 3 hasta el martes 20 de julio). El feriado nacional de la Virgen del Carmen (<strong>viernes 16 de julio</strong>) cae dentro del receso. Sigue la cuenta regresiva en vivo en <a href="/cuantos-dias-faltan/vacaciones-de-invierno">cuántos días faltan para vacaciones de invierno</a>.</p>`,
      },
      {
        id: 'tabla-16-regiones-2027',
        title: 'Tabla completa de vacaciones de invierno 2027 por región (régimen semestral)',
        level: 2,
        html: `<div class="table-responsive"><table>
<thead><tr><th scope="col">Región</th><th scope="col">Vacaciones de invierno 2027</th><th scope="col">Duración</th><th scope="col">Planificación docente</th><th scope="col">Regreso a clases</th></tr></thead>
<tbody>
<tr><td>Arica y Parinacota</td><td>12 al 23 de julio</td><td>2 semanas</td><td>26 y 27 de julio</td><td>Miércoles 28 de julio</td></tr>
<tr><td>Tarapacá</td><td>12 al 23 de julio</td><td>2 semanas</td><td>26 y 27 de julio</td><td>Miércoles 28 de julio</td></tr>
<tr><td>Antofagasta</td><td>5 al 16 de julio</td><td>2 semanas</td><td>19 y 20 de julio</td><td>Miércoles 21 de julio</td></tr>
<tr><td>Atacama</td><td>5 al 16 de julio</td><td>2 semanas</td><td>19 y 20 de julio</td><td>Miércoles 21 de julio</td></tr>
<tr><td>Coquimbo</td><td>5 al 16 de julio</td><td>2 semanas</td><td>19 y 20 de julio</td><td>Miércoles 21 de julio</td></tr>
<tr><td>Valparaíso</td><td>5 al 16 de julio</td><td>2 semanas</td><td>19 y 20 de julio</td><td>Miércoles 21 de julio</td></tr>
<tr><td>Metropolitana</td><td>5 al 16 de julio</td><td>2 semanas</td><td>19 y 20 de julio</td><td>Miércoles 21 de julio</td></tr>
<tr><td>O'Higgins</td><td>5 al 16 de julio</td><td>2 semanas</td><td>19 y 20 de julio</td><td>Miércoles 21 de julio</td></tr>
<tr><td>Maule</td><td>5 al 16 de julio</td><td>2 semanas</td><td>19 y 20 de julio</td><td>Miércoles 21 de julio</td></tr>
<tr><td>Ñuble</td><td>5 al 16 de julio</td><td>2 semanas</td><td>19 y 20 de julio</td><td>Miércoles 21 de julio</td></tr>
<tr><td>Biobío</td><td>5 al 16 de julio</td><td>2 semanas</td><td>19 y 20 de julio</td><td>Miércoles 21 de julio</td></tr>
<tr><td>La Araucanía</td><td>12 al 30 de julio</td><td>3 semanas</td><td>2 y 3 de agosto</td><td>Miércoles 4 de agosto</td></tr>
<tr><td>Los Ríos</td><td>5 al 16 de julio</td><td>2 semanas</td><td>19 y 20 de julio</td><td>Miércoles 21 de julio</td></tr>
<tr><td>Los Lagos</td><td>5 al 16 de julio</td><td>2 semanas</td><td>19 y 20 de julio</td><td>Miércoles 21 de julio</td></tr>
<tr><td>Aysén</td><td>5 al 23 de julio</td><td>3 semanas</td><td>26 y 27 de julio</td><td>Miércoles 28 de julio</td></tr>
<tr><td>Magallanes</td><td>5 al 23 de julio</td><td>3 semanas</td><td>26 y 27 de julio</td><td>Miércoles 28 de julio</td></tr>
</tbody></table></div>
<p>Fuente: ${ext('https://ayudamineduc.cl/resoluciones-de-calendario-escolar-2027/', 'Resoluciones regionales de Calendario Escolar 2027, Ayuda Mineduc')}. Para confirmar si un colegio particular o de régimen trimestral aplica un receso distinto (en RM y Biobío suelen considerar junio y septiembre), verifica directamente con el establecimiento antes de comprar pasajes.</p>
<p>Si quieres presupuestar escapadas o revisar tus feriados del segundo semestre, consulta <a href="/guias/vacaciones-en-chile-2027-destinos-playas-presupuesto">vacaciones en Chile 2027 por presupuesto</a>, <a href="/guias/feriados-chile-2027">feriados Chile 2027</a> y la <a href="/calculadoras/calculadora-costo-viaje">calculadora de costo de viaje</a>.</p>`,
      },
    ],
  },

  // ============================================
  // GUÍA 6: Vacunación Influenza 2027 en Chile (Minsal)
  // ============================================
  {
    slug: 'vacunacion-influenza-2027-chile',
    title: 'Vacuna influenza 2027 Chile: grupos y esquema Minsal',
    intent:
      '¿Quiénes tienen vacuna gratuita contra la influenza en Chile, cuántas dosis corresponden y qué falta confirmar del calendario 2027?',
    description:
      'Grupos objetivo de vacunación gratuita contra la influenza en Chile (Minsal / ChileAtiende), esquema de dosis por edad y estado del anuncio 2027.',
    category: 'familia',
    categoryLabel: 'Familia y beneficios',
    keywords: [
      'vacuna influenza 2027 chile',
      'vacunacion influenza chile',
      'grupos objetivo vacuna influenza',
      'quienes deben vacunarse influenza',
      'dosis vacuna influenza ninos',
    ],
    publishedAt: DATE,
    updatedAt: DATE,
    readingTime: 6,
    relatedCalculators: ['calculadora-licencia-medica'],
    relatedArticles: [],
    sources: [
      { label: 'Ministerio de Salud de Chile (Minsal)', url: 'https://www.minsal.cl/' },
      { label: 'ChileAtiende · Campaña de Vacunación contra la Influenza', url: 'https://www.chileatiende.gob.cl/' },
      { label: 'Portal MeVacuno (Minsal)', url: 'https://mevacuno.gob.cl/' },
    ],
    sections: [
      {
        id: 'estado-campana-2027',
        title: 'Estado de la campaña Influenza 2027 y esquema general',
        level: 2,
        html: `<aside class="callout callout--warning"><div class="callout__body"><strong>Fecha oficial 2027 pendiente de decreto Minsal.</strong> Al <strong>30 de diciembre de 2026</strong>, el Ministerio de Salud todavía no decreta el día exacto de inicio de la campaña de vacunación contra la influenza 2027 (habitualmente parte a comienzos de marzo). Aquí detallamos los <strong>grupos objetivo gratuitos</strong> y el esquema de dosis estándar vigente en Chile.</div></aside>
<p>La vacuna contra la influenza del Programa Nacional de Inmunizaciones (PNI) es <strong>gratuita en vacunatorios públicos y privados en convenio</strong> para todos los grupos prioritarios, sin importar si la persona es Fonasa, Isapre, Capredena, Dipreca o particular. Se recomienda revisar la fecha definitiva y puntos de vacunación en ${ext('https://www.minsal.cl/', 'minsal.cl')} y en tu cesfam más cercano antes del otoño.</p>`,
      },
      {
        id: 'grupos-objetivo-influenza',
        title: 'Grupos objetivo gratuitos (referencia oficial Minsal / ChileAtiende)',
        level: 2,
        html: `<div class="table-responsive"><table>
<thead><tr><th scope="col">Grupo prioritario</th><th scope="col">Detalle</th></tr></thead>
<tbody>
<tr><th scope="row">Personas de 60 años y más</th><td>Gratuito en la red pública y privados en convenio presentando cédula.</td></tr>
<tr><th scope="row">Embarazadas</th><td>En cualquier etapa del embarazo.</td></tr>
<tr><th scope="row">Niñas y niños</th><td>Desde los 6 meses hasta 5° año básico (sin importar la edad en ese curso).</td></tr>
<tr><th scope="row">Enfermos crónicos (11 a 59 años)</th><td>Diabetes, enfermedades respiratorias, cardiovasculares, renales, obesidad mórbida, inmunodeficiencias y otras patologías definidas por el Minsal.</td></tr>
<tr><th scope="row">Personal de salud</th><td>Establecimientos públicos y privados, incluidos estudiantes en práctica.</td></tr>
<tr><th scope="row">Trabajadores de la educación</th><td>Preescolar y escolar hasta 8° año básico.</td></tr>
<tr><th scope="row">Cuidadores, ELEAM y criadores</th><td>Cuidadores de personas mayores, funcionarios de ELEAM, estrategia capullo y trabajadores avícolas, ganaderos o de criaderos de cerdos.</td></tr>
</tbody></table></div>`,
      },
      {
        id: 'esquema-dosis-covid',
        title: 'Cuántas dosis corresponden y coadministración con COVID-19',
        level: 2,
        html: `<ul>
<li><strong>Menores de 9 años:</strong> requieren <strong>2 dosis separadas por al menos 4 semanas</strong> si se vacunan por primera vez o si solo recibieron 1 dosis en años anteriores. Si ya tienen 2 o más dosis previas, corresponde <strong>1 sola dosis</strong> anual.</li>
<li><strong>Personas de 9 años y más:</strong> corresponde <strong>1 dosis anual</strong>.</li>
<li><strong>Coadministración:</strong> el Minsal autoriza recibir la vacuna contra la influenza el mismo día que la vacuna COVID-19 o vacunas del calendario escolar (en brazos distintos o sitios separados).</li>
<li><strong>Registro de vacunación:</strong> puedes revisar tu historial con ClaveÚnica en ${ext('https://mevacuno.gob.cl/', 'mevacuno.gob.cl')}.</li>
</ul>
<p>Si una enfermedad respiratoria obliga a reposo laboral, revisa cuántos días pagan según la duración en nuestra <a href="/guias/licencia-medica-fonasa-isapre-pago-compin-2027">guía de licencia médica 2027</a> o estima tu subsidio en la <a href="/calculadoras/calculadora-licencia-medica">calculadora de licencia médica</a>.</p>`,
      },
    ],
  },
];
