// ============================================
// Oportunidades 2027 (PR 4) — 3 guías
// 1. ley-21719-ley-21855-proteccion-datos-dicom-2027
// 2. patente-comercial-por-comuna-chile-tasas
// 3. licencia-medica-rechazada-compin-suseso-apelar
// Fuentes leídas el 30-12-2026: Diario Oficial (Leyes 21.719 y 21.855), BCN
// (Ley 19.628, Ley 20.575, DL 3.063), portales municipales, SUSESO,
// Superintendencia de Salud y ChileAtiende. La Florida queda fuera de la tabla:
// sus páginas municipales no coinciden en la tasa.
// ============================================

import type { Guia } from './guias';

const DATE = '2026-12-30';
const ext = (url: string, label: string) =>
  `<a href="${url}" target="_blank" rel="noopener">${label}</a>`;

const LEY_19628 = 'https://www.bcn.cl/leychile/navegar?idNorma=141599';
const LEY_20575 = 'https://www.bcn.cl/leychile/navegar?idNorma=1037366';
const LEY_21719 =
  'https://www.diariooficial.interior.gob.cl/publicaciones/2024/12/13/44023/01/2583630.pdf';
const LEY_21855 =
  'https://www.diariooficial.interior.gob.cl/publicaciones/2026/11/23/44606/01/2907953.pdf';
const CMF =
  'https://www.cmfchile.cl/cmf/principal/Atencion-Ciudadana/Preguntas-frecuentes/Conoce-Tu-deuda-REDEC/';
const DL_3063 = 'https://www.bcn.cl/leychile/navegar?idNorma=18967';

const MUNI = {
  lasCondes: 'https://www.lascondes.cl/tramites/patentes-municipales/',
  providencia:
    'https://providencia.cl/provi/municipalidad/servicios/patentes-comerciales/solicitud-de-patente-comercial-e-industrial',
  vitacura: 'https://vitacura.cl/tramites-online/preguntas-frecuentes-patentes-comerciales/',
  nunoa: 'https://www.nunoa.cl/servicios-y-tramites/patentes-comerciales/',
  barrioItalia: 'https://www.bcn.cl/leychile/Navegar?idNorma=1209825',
  laSerena: 'https://transparencia.laserena.cl/ptransact.php?n=133',
  concepcion: 'https://concepcion.cl/departamento-de-patentes/',
  temuco: 'https://transparencia.temuco.cl/h_tramites/FinanzasOK.htm',
};

const SUSESO_PASOS = 'https://www.suseso.gob.cl/605/w3-article-784808.html';
const SUSESO_PLAZO = 'https://www.suseso.gob.cl/605/w3-article-786199.html';
const SUSESO_REPOSICION = 'https://www.suseso.gob.cl/622/w3-propertyvalue-774962.html';
const SUPERSALUD =
  'https://www.superdesalud.gob.cl/tax-materias-isapres/licencias-medicas-y-subsidios-por-incapacidad-laboral-3468/';
const CHILEATIENDE_RECLAMO = 'https://www.chileatiende.gob.cl/fichas/84456';

export const GUIAS_OPORTUNIDADES_H2_2027: Guia[] = [
  // ============================================
  // GUÍA 1: Ley 21.719 y Ley 21.855 (15 oct 2027) — Datos y DICOM
  // ============================================
  {
    slug: 'ley-21719-ley-21855-proteccion-datos-dicom-2027',
    title: 'Ley 21.719 y 21.855: datos personales y DICOM 2027',
    intent:
      '¿Cuándo entra en vigencia la Ley 21.719 tras la Ley 21.855 y qué cambia para tus datos personales y DICOM desde el 15 de octubre de 2027?',
    description:
      'La Ley 21.855 dejó la nueva ley de datos personales para el 15 de octubre de 2027. Qué cambia para DICOM, tus derechos y qué rige mientras tanto.',
    category: 'finanzas',
    categoryLabel: 'Finanzas',
    keywords: [
      'ley 21719',
      'ley 21855',
      'ley dicom 2027',
      'ley proteccion de datos personales chile 2027',
      'vigencia ley 21719',
      'agencia de proteccion de datos chile',
    ],
    publishedAt: DATE,
    updatedAt: DATE,
    readingTime: 6,
    relatedCalculators: ['calculadora-dias-habiles'],
    relatedArticles: [],
    sources: [
      { label: 'Diario Oficial · Ley 21.719 (datos personales)', url: LEY_21719 },
      { label: 'Diario Oficial · Ley 21.855 (vigencia 15 oct 2027)', url: LEY_21855 },
      { label: 'BCN · Ley 19.628 (norma vigente hoy)', url: LEY_19628 },
      { label: 'BCN · Ley 20.575 (registro de consultas)', url: LEY_20575 },
      { label: 'CMF · Conoce tu Deuda', url: CMF },
    ],
    sections: [
      {
        id: 'vigencia-15-oct-2027',
        title: 'Rige desde el 15 de octubre de 2027 y no borra deudas vigentes',
        level: 2,
        html: `<aside class="callout callout--info"><div class="callout__body"><strong>Fecha: 15 de octubre de 2027.</strong> La ${ext(LEY_21855, 'Ley 21.855')}, publicada el 23 de noviembre de 2026, fijó ese día para la entrada en vigencia de la ${ext(LEY_21719, 'Ley 21.719')} y subió de 3 a 5 los consejeros de la nueva Agencia de Protección de Datos Personales. <strong>No condona deudas ni borra DICOM de golpe.</strong> Hasta entonces rige la ${ext(LEY_19628, 'Ley 19.628')}.</div></aside>
<p>El cambio más concreto para las deudas: la Ley 21.719 agrega al artículo 17 que las bases de datos deberán <strong>suprimir la información de obligaciones prescritas sin que tengas que pedirlo</strong> y sin orden judicial. Una deuda que no está prescrita sigue las reglas de siempre.</p>`,
      },
      {
        id: 'que-cambia-octubre-2027',
        title: 'Qué rige hoy y qué cambia el 15 de octubre de 2027',
        level: 2,
        html: `<div class="table-responsive"><table>
<thead><tr><th scope="col">Tema</th><th scope="col">Hoy</th><th scope="col">Desde el 15 oct 2027</th></tr></thead>
<tbody>
<tr><th scope="row">Quién fiscaliza</th><td>Reclamas ante los tribunales civiles.</td><td><strong>Agencia de Protección de Datos Personales</strong>, con consejo de 5 integrantes y multas de hasta 20.000 UTM.</td></tr>
<tr><th scope="row">Tus derechos</th><td>Acceso, modificación, cancelación y bloqueo.</td><td>Acceso, rectificación, supresión, oposición, <strong>portabilidad</strong> y bloqueo. Rectificar, suprimir y oponerse es gratis; el acceso es gratis al menos una vez por trimestre.</td></tr>
<tr><th scope="row">Deudas prescritas</th><td>No se comunican deudas con más de 5 años desde que se hicieron exigibles (art. 18).</td><td>Además, las bases deben eliminar de oficio lo prescrito (art. 17).</td></tr>
<tr><th scope="row">Niños y adolescentes</th><td>Sin un régimen propio.</td><td>Menores de 14 años: se requiere consentimiento de los padres o representantes. Entre 14 y 15, también para datos sensibles.</td></tr>
</tbody></table></div>
<p>Las deudas de luz, agua, teléfono, gas, educación, salud y autopistas concesionadas ya no pueden comunicarse como morosidad según el artículo 17 de la Ley 19.628.</p>`,
      },
      {
        id: 'consultar-gratis-hoy',
        title: 'Cómo revisar tus deudas gratis hoy',
        level: 2,
        html: `<ul>
<li><strong>Informe de Deudas de la CMF:</strong> créditos al día y atrasados de las entidades que reportan al registro. Es gratis y se pide con ClaveÚnica (${ext(CMF, 'Conoce tu Deuda')}).</li>
<li><strong>Equifax (DICOM):</strong> acceso gratuito a tus datos comerciales cada seis meses.</li>
<li><strong>Boletín Comercial:</strong> protestos y morosidades, gratis cada seis meses desde «Derechos del titular».</li>
</ul>
<p>El paso a paso de cada informe está en <a href="/guias/dicom-gratis-como-saber-si-estoy">cómo saber si estoy en DICOM gratis con mi RUT</a>. Si además necesitas certificados para pedir un crédito, revisa <a href="/guias/afp-y-dicom-chile-2027-consultar-afiliacion-certificados">AFP y DICOM 2027</a>.</p>`,
      },
    ],
  },

  // ============================================
  // GUÍA 2: Patente comercial por comuna
  // ============================================
  {
    slug: 'patente-comercial-por-comuna-chile-tasas',
    title: 'Patente comercial por comuna: tasas y cómo calcular',
    intent:
      '¿Qué tasa de patente comercial cobran Las Condes, Providencia, Vitacura, Ñuñoa, La Serena, Concepción y Temuco, y cómo se calcula?',
    description:
      'Tasas de patente comercial publicadas por Las Condes, Providencia, Vitacura, Ñuñoa, La Serena, Concepción y Temuco, con la regla legal y un ejemplo.',
    category: 'tributario',
    categoryLabel: 'Impuestos y SII',
    keywords: [
      'patente comercial por comuna',
      'patente comercial las condes',
      'patente comercial providencia',
      'patente comercial vitacura',
      'patente comercial nunoa',
      'patente comercial la serena',
      'patente comercial concepcion',
      'patente comercial temuco',
      'valor patente comercial',
    ],
    publishedAt: DATE,
    updatedAt: DATE,
    readingTime: 5,
    relatedCalculators: ['calculadora-patente-comercial', 'calculadora-iva', 'calculadora-ppm'],
    relatedArticles: ['patente-comercial-2027-calcular'],
    sources: [
      { label: 'BCN · DL 3.063 de Rentas Municipales (texto refundido)', url: DL_3063 },
      { label: 'Municipalidad de Las Condes · Patentes', url: MUNI.lasCondes },
      { label: 'Municipalidad de Providencia · Patente comercial', url: MUNI.providencia },
      { label: 'Municipalidad de Vitacura · Preguntas frecuentes', url: MUNI.vitacura },
      { label: 'Municipalidad de Ñuñoa · Patentes comerciales', url: MUNI.nunoa },
      { label: 'BCN · Decreto de Ñuñoa, tasa Barrio Italia', url: MUNI.barrioItalia },
      { label: 'Municipalidad de La Serena · Patentes', url: MUNI.laSerena },
      { label: 'Municipalidad de Concepción · Patentes', url: MUNI.concepcion },
      { label: 'Municipalidad de Temuco · Trámites de Finanzas', url: MUNI.temuco },
    ],
    sections: [
      {
        id: 'marco-legal-dl-3063',
        title: 'La regla en todo Chile: entre 2,5 y 5 por mil',
        level: 2,
        html: `<aside class="callout callout--info"><div class="callout__body"><strong>La patente anual va del 2,5‰ al 5‰ del capital propio</strong>, con un mínimo de 1 UTM y un máximo de 8.000 UTM (${ext(DL_3063, 'DL 3.063, art. 24')}). Cada municipio fija su tasa dentro de ese rango. El periodo va del 1 de julio al 30 de junio y se puede pagar en dos cuotas, en julio y en enero.</div></aside>
<p>Para calcular el monto con la UTM vigente, usa la <a href="/calculadoras/calculadora-patente-comercial">calculadora de patente comercial</a> con la tasa de tu comuna.</p>`,
      },
      {
        id: 'tabla-comunas-verificadas',
        title: 'Tasas publicadas por cada municipio',
        level: 2,
        html: `<div class="table-responsive"><table>
<thead><tr><th scope="col">Comuna</th><th scope="col">Tasa anual</th><th scope="col">Detalle</th></tr></thead>
<tbody>
<tr><th scope="row">Las Condes</th><td><strong>5‰</strong></td><td>${ext(MUNI.lasCondes, 'Sobre el capital propio tributario')}.</td></tr>
<tr><th scope="row">Providencia</th><td><strong>5‰</strong></td><td>${ext(MUNI.providencia, 'Mínimo 1 UTM, máximo 8.000 UTM')}.</td></tr>
<tr><th scope="row">Vitacura</th><td><strong>5‰</strong></td><td>${ext(MUNI.vitacura, '0,25% del capital por semestre')}.</td></tr>
<tr><th scope="row">Ñuñoa</th><td><strong>5‰</strong></td><td>${ext(MUNI.barrioItalia, '2,5‰ en el polígono Barrio Italia')} desde el 1 de julio de 2025.</td></tr>
<tr><th scope="row">La Serena</th><td><strong>5‰</strong></td><td>${ext(MUNI.laSerena, 'Ficha de transparencia municipal')}.</td></tr>
<tr><th scope="row">Concepción</th><td><strong>5‰</strong></td><td>${ext(MUNI.concepcion, 'Departamento de Patentes')}.</td></tr>
<tr><th scope="row">Temuco</th><td><strong>5‰</strong></td><td>${ext(MUNI.temuco, '1 UTM anual si el capital es inferior a 200 UTM')}.</td></tr>
</tbody></table></div>
<p><strong>La Florida:</strong> una ficha antigua del sitio municipal indica 3‰ y la página actual de patentes no publica la tasa. Confírmala en el Departamento de Patentes antes de calcular. Haz lo mismo si tu comuna no está en la tabla: no todas cobran el máximo.</p>`,
      },
      {
        id: 'ejemplo-y-sucursales',
        title: 'Ejemplo con $100.000.000 de capital propio',
        level: 2,
        html: `<div class="numeric-example">
<ul>
<li><strong>Con 5‰:</strong> $100.000.000 × 0,005 = <strong>$500.000 al año</strong>, en dos cuotas de $250.000 antes del reajuste.</li>
<li><strong>Con 2,5‰:</strong> $100.000.000 × 0,0025 = <strong>$250.000 al año</strong>.</li>
</ul>
<p>Si el resultado queda bajo 1 UTM, pagas 1 UTM. La segunda cuota se reajusta por IPC, y el municipio puede sumar derechos de aseo o publicidad.</p></div>
<p><strong>Con sucursales en varias comunas,</strong> el capital propio se reparte según los trabajadores de cada local. Si recién partes, revisa <a href="/guias/como-crear-empresa-en-un-dia">cómo crear tu empresa en un día</a> y <a href="/blog/patente-comercial-2027-calcular">cómo calcular la patente 2027</a>.</p>`,
      },
    ],
  },

  // ============================================
  // GUÍA 3: Licencia médica rechazada — COMPIN y SUSESO
  // ============================================
  {
    slug: 'licencia-medica-rechazada-compin-suseso-apelar',
    title: 'Licencia médica rechazada: cómo apelar paso a paso',
    intent:
      '¿Qué hago si me rechazan o reducen una licencia médica? Plazos de reclamo y reposición en la COMPIN y reclamo ante la SUSESO.',
    description:
      'Licencia rechazada: Fonasa tiene 5 días hábiles para reposición; Isapre, 15 días hábiles para reclamar en COMPIN; SUSESO, 6 meses. Pasos y papeles.',
    category: 'laboral',
    categoryLabel: 'Laboral y sueldo',
    keywords: [
      'licencia medica rechazada',
      'como apelar licencia medica rechazada',
      'recurso reposicion compin',
      'reclamo suseso licencia medica',
      'licencia medica rechazada isapre',
      'apelar compin',
    ],
    publishedAt: DATE,
    updatedAt: DATE,
    readingTime: 5,
    relatedCalculators: ['calculadora-licencia-medica', 'calculadora-dias-habiles'],
    relatedArticles: [],
    sources: [
      { label: 'SUSESO · Pasos para apelar una licencia', url: SUSESO_PASOS },
      { label: 'SUSESO · Plazo para reclamar ante la Superintendencia', url: SUSESO_PLAZO },
      { label: 'SUSESO · Recurso de reposición ante la COMPIN', url: SUSESO_REPOSICION },
      { label: 'Superintendencia de Salud · Licencias médicas en Isapre', url: SUPERSALUD },
      { label: 'ChileAtiende · Reclamo de licencia ante la SUSESO', url: CHILEATIENDE_RECLAMO },
    ],
    sections: [
      {
        id: 'ruta-segun-fonasa-isapre',
        title: 'Primero la COMPIN, después la SUSESO',
        level: 2,
        html: `<aside class="callout callout--info"><div class="callout__body"><strong>Fonasa:</strong> presenta un recurso de reposición ante la misma COMPIN dentro de <strong>5 días hábiles</strong> desde la notificación.<br><strong>Isapre:</strong> reclama ante la COMPIN dentro de <strong>15 días hábiles</strong> desde que recibes la resolución de la Isapre.<br>Si la COMPIN mantiene el rechazo, puedes ir a la <strong>SUSESO</strong>: el plazo general es de <strong>6 meses corridos</strong> desde que terminó la licencia.</div></aside>
<p>Para ver cuántos días te pagan según la duración, usa la <a href="/calculadoras/calculadora-licencia-medica">calculadora de licencia médica</a>.</p>`,
      },
      {
        id: 'tabla-plazos-apelacion',
        title: 'Plazos y canales según tu sistema de salud',
        level: 2,
        html: `<div class="table-responsive"><table>
<thead><tr><th scope="col">Paso</th><th scope="col">Fonasa</th><th scope="col">Isapre</th></tr></thead>
<tbody>
<tr><th scope="row">1</th><td>${ext(SUSESO_REPOSICION, 'Reposición ante la COMPIN')}: 5 días hábiles.</td><td>${ext(SUPERSALUD, 'Reclamo ante la COMPIN')}: 15 días hábiles.</td></tr>
<tr><th scope="row">2</th><td>Si se mantiene el rechazo, reclamo ante la SUSESO.</td><td>Si se mantiene el rechazo, ${ext(SUSESO_PASOS, 'reposición ante la misma COMPIN')}: 5 días hábiles.</td></tr>
<tr><th scope="row">3</th><td>—</td><td>Si vuelve a rechazarse, reclamo ante la SUSESO.</td></tr>
</tbody></table></div>
<p>La COMPIN se gestiona en ${ext('https://milicenciamedica.cl/', 'milicenciamedica.cl')} o en sus oficinas. El reclamo a la SUSESO se hace con ClaveÚnica en su sitio, en la app SUSESO Contigo o en ChileAtiende. ${ext(SUSESO_PLAZO, 'El plazo de 6 meses')} se cuenta por cada licencia, desde su término.</p>`,
      },
      {
        id: 'documentos-para-apelar',
        title: 'Qué adjuntar',
        level: 2,
        html: `<ol class="steps">
<li><strong>La resolución que rechaza o reduce la licencia.</strong> Ahí está la causal que tienes que contestar.</li>
<li><strong>Informe amplio del médico tratante,</strong> con diagnóstico, por qué hacía falta el reposo, tratamiento y fecha estimada de alta.</li>
<li><strong>Exámenes y atenciones</strong> del periodo: resultados, epicrisis, recetas o informes.</li>
<li><strong>Copia de la licencia</strong> por ambos lados, si era en papel.</li>
</ol>
<p>Si el rechazo fue por entrega fuera de plazo, junta el comprobante de entrega al empleador o los antecedentes de fuerza mayor. Para contar plazos, usa la <a href="/calculadoras/calculadora-dias-habiles">calculadora de días hábiles</a>.</p>`,
      },
    ],
  },
];
