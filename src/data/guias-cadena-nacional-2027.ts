// ============================================
// Guías Cadena Nacional 2026-2027 / Diario Oficial 01-01-2027
// 1. impuesto-primera-categoria-2027-calendario (Ley 21.850 y Ley 21.866)
// 2. decreto-68-oguc-2027-densidad-estacionamientos (D.S. N.º 68 de 2026 MINVU)
// Fuentes: BCN Ley Chile, Diario Oficial y texto oficial del decreto.
// ============================================

import type { Guia } from './guias';

const DATE = '2027-01-01';
const ext = (url: string, label: string) =>
  `<a href="${url}" target="_blank" rel="noopener">${label}</a>`;

const LEY_21850_URL = 'https://www.bcn.cl/leychile/navegar?idNorma=1229250';
const LEY_21866_URL =
  'https://www.diariooficial.interior.gob.cl/publicaciones/2026/12/24/44632-B/01/2924757.pdf';
const DS68_URL =
  'https://www.diariooficial.interior.gob.cl/publicaciones/2026/10/02/44564-B/01/2882089.pdf';
const DS68_BCN_URL =
  'https://nuevo.leychile.cl/navegar?idNorma=1228860&idParte=10612518&idVersion=2026-10-02';

export const GUIAS_CADENA_NACIONAL_2027: Guia[] = [
  // ============================================
  // 1. Impuesto de Primera Categoría 2027–2029
  // ============================================
  {
    slug: 'impuesto-primera-categoria-2027-calendario',
    title: 'Impuesto de Primera Categoría 2027: tasas y calendario 2026–2029',
    intent:
      '¿Qué tasa de Impuesto de Primera Categoría rige en 2027 para el régimen 14 A y Pro Pyme 14 D N.º 3, cómo cambia el PPM y qué año declara cada Operación Renta?',
    description:
      'Tasas del IDPC 2027–2029 (14 A de 27 % a 23 %; Pro Pyme 14 D N.º 3 de 12,5 % a 23 %), rebaja de PPM de 5,56 % en enero–marzo de 2027 y aviso de que abril de 2027 declara 2026 al 27 %.',
    category: 'tributario',
    categoryLabel: 'Tributario y empresas',
    embedCalculatorId: 'impuesto-primera-categoria',
    keywords: [
      'impuesto primera categoría 2027',
      'tasa IDPC 2027',
      'PPM 14 A 2027',
      'calendario impuesto empresas 2026 2029',
      'Pro Pyme 14 D N.º 3 tasa',
      'ley 21.850 impuesto primera categoría',
    ],
    publishedAt: DATE,
    updatedAt: DATE,
    readingTime: 9,
    relatedCalculators: [
      'calculadora-impuesto-primera-categoria',
      'calculadora-ppm',
      'calculadora-operacion-renta',
    ],
    relatedArticles: [],
    sources: [
      {
        label: 'BCN / Ley Chile — Ley 21.850',
        url: LEY_21850_URL,
      },
      {
        label: 'Diario Oficial — Ley 21.866 (24-12-2026)',
        url: LEY_21866_URL,
      },
    ],
    sections: [
      {
        id: 'respuesta-directa-idpc-2027',
        title: 'Respuesta directa: qué tasa de Primera Categoría rige en 2027',
        level: 2,
        html: `<aside class="callout callout--legal"><div class="callout__body"><strong>Calendario legal.</strong> La ${ext(LEY_21850_URL, 'Ley 21.850')} (D.O. 17-10-2026), modificada por la ${ext(LEY_21866_URL, 'Ley 21.866')} (D.O. 24-12-2026, art. 87), fija las tasas del Impuesto de Primera Categoría por año comercial: <strong>14 A: 27 % (2026), 25,5 % (2027), 24 % (2028) y 23 % desde 2029</strong>; <strong>Pro Pyme 14 D N.º 3: 12,5 % (2026–2027), 15 % (2028) y 23 % desde 2029</strong>.</div></aside>
<p>Las tasas se aplican a las rentas <strong>devengadas o percibidas en cada año comercial</strong>, no al año en que se prepara la declaración. Por eso, la <strong>Operación Renta de abril de 2027 todavía declara el año comercial 2026 al 27 %</strong> en el régimen general 14 A (y al 12,5 % en Pro Pyme 14 D N.º 3). La tasa de 25,5 % del 14 A rige para las rentas de 2027, que se declaran en abril de 2028.</p>
<p>El primer efecto de caja de la rebaja se ve en el <strong>PPM de enero a marzo de 2027</strong>, que se reduce 5,56 % respecto de la tasa de diciembre de 2026; desde abril de 2027 el SII recalcula la tasa con el Impuesto de Primera Categoría de 25,5 %.</p>`,
      },
      {
        id: 'calendario-tasas-2026-2029',
        title: 'Tabla de tasas IDPC por régimen y año comercial',
        level: 2,
        html: `<div class="table-responsive"><table>
<caption>Tasas de Impuesto de Primera Categoría por año comercial (Ley 21.850, art. sexto transitorio)</caption>
<thead><tr><th>Año comercial</th><th>Régimen general 14 A</th><th>Pro Pyme 14 D N.º 3</th><th>Se declara en la Operación Renta de</th></tr></thead>
<tbody>
<tr><td>2026</td><td><strong>27 %</strong></td><td><strong>12,5 %</strong></td><td>Abril de 2027</td></tr>
<tr><td>2027</td><td><strong>25,5 %</strong></td><td><strong>12,5 %</strong></td><td>Abril de 2028</td></tr>
<tr><td>2028</td><td><strong>24 %</strong></td><td><strong>15 %</strong></td><td>Abril de 2029</td></tr>
<tr><td>2029 y siguientes</td><td><strong>23 %</strong></td><td><strong>23 %</strong></td><td>Abril de 2030</td></tr>
</tbody></table></div>
<p>La tasa del 14 A no aplica a los contribuyentes del artículo 14 letra G) de la Ley sobre Impuesto a la Renta. Para el 14 D N.º 3, la Ley 21.850 remite a la Ley 21.755; confirma tu régimen en el SII antes de declarar.</p>
<p>Puedes estimar el monto sobre tu RLI o utilidad en la <a href="/calculadoras/calculadora-impuesto-primera-categoria">calculadora de Impuesto de Primera Categoría</a>.</p>`,
      },
      {
        id: 'ppm-14a-2027',
        title: 'Efecto en el PPM del régimen 14 A: rebaja de 5,56 % en enero–marzo de 2027',
        level: 2,
        html: `<p>El artículo séptimo transitorio de la Ley 21.850 establece que, para los contribuyentes del 14 A, la tasa de PPM aplicable a los ingresos brutos de <strong>enero, febrero y marzo de 2027</strong> será la tasa de diciembre de 2026 <strong>reducida en 5,56 %</strong>. La rebaja es <strong>porcentual sobre la tasa</strong>, no una resta de 5,56 puntos porcentuales.</p>
<div class="table-responsive"><table>
<caption>Rebaja transitoria de PPM para el régimen 14 A (Ley 21.850, art. séptimo transitorio)</caption>
<thead><tr><th>Meses</th><th>Rebaja sobre la tasa de diciembre del año anterior</th><th>Tasa IDPC que rige ese año calendario</th></tr></thead>
<tbody>
<tr><td>Enero–marzo de 2027</td><td><strong>5,56 %</strong></td><td>25,5 %</td></tr>
<tr><td>Enero–marzo de 2028</td><td><strong>5,88 %</strong></td><td>24 %</td></tr>
<tr><td>Enero–marzo de 2029</td><td><strong>4,17 %</strong></td><td>23 %</td></tr>
</tbody></table></div>
<p><strong>Ejemplo:</strong> si tu PPM mensual de diciembre de 2026 es $1.000.000 y tu tasa es 1 %, la tasa rebajada para enero–marzo de 2027 es 0,9444 % y el PPM estimado de esos meses es $944.400.</p>
<p>Desde <strong>abril de 2027</strong> el SII recalcula la tasa de PPM con el impuesto de 25,5 %. La tasa definitiva aparece en tu propuesta del Formulario 29 y es la que debes usar al declarar. Puedes simularla en la <a href="/calculadoras/calculadora-ppm">calculadora de PPM</a> (modo régimen 14 A).</p>`,
      },
      {
        id: 'operacion-renta-abril-2027',
        title: 'Aviso clave: la Operación Renta de abril de 2027 declara 2026 al 27 %',
        level: 2,
        html: `<aside class="callout callout--warning"><div class="callout__body"><strong>No adelantes la tasa nueva a la declaración de 2027.</strong> La Operación Renta que se presenta en abril de 2027 corresponde al año comercial 2026: usa <strong>27 % en 14 A</strong> y <strong>12,5 % en 14 D N.º 3</strong>. La rebaja a 25,5 % del 14 A se aplica a las rentas del año comercial 2027, que se declaran en abril de 2028.</div></aside>
<p>Antes de presentar el Formulario 22, revisa que la tasa corresponda al año comercial de las rentas y no al año calendario de la declaración. También debes considerar los PPM pagados durante el año, los créditos y las pérdidas de arrastre, que esta calculadora no descuenta.</p>
<p>Para revisar el proceso completo, consulta la <a href="/guias/preparacion-operacion-renta-2027-checklist">guía de preparación de la Operación Renta 2027</a> y la <a href="/calculadoras/calculadora-operacion-renta">calculadora de Operación Renta</a>.</p>`,
      },
      {
        id: 'fuentes-idpc',
        title: 'Fuentes oficiales y alcance',
        level: 2,
        html: `<p>Contenido verificado el 1 de enero de 2027 con la ${ext(LEY_21850_URL, 'Ley 21.850 en Ley Chile (BCN)')} y la ${ext(LEY_21866_URL, 'Ley 21.866 publicada en el Diario Oficial del 24 de diciembre de 2026')}. Las instrucciones operativas del SII (circulares y propuestas de PPM) pueden precisar aspectos de aplicación; revisa siempre tu propuesta del F29 y el Formulario 22 antes de declarar. Esta guía es información general y no constituye asesoría tributaria.</p>`,
      },
    ],
  },

  // ============================================
  // 2. D.S. N.º 68 de 2026 (OGUC): densidad y estacionamientos
  // ============================================
  {
    slug: 'decreto-68-oguc-2027-densidad-estacionamientos',
    title: 'Decreto 68 OGUC 2027: densidad y estacionamientos',
    intent:
      '¿Qué cambia el D.S. N.º 68 de 2026 de la OGUC en densidad máxima, estacionamientos y conjuntos armónicos, y cómo calcular las viviendas de un predio?',
    description:
      'D.S. N.º 68 de 2026 (MINVU, D.O. 02-10-2026): densidad de 2,8 o 1,4 habitantes por vivienda, rebaja de estacionamientos hasta 50 %, conjunto armónico desde 2.500 m² y transición de dos años.',
    category: 'vivienda',
    categoryLabel: 'Vivienda y hogar',
    embedCalculatorId: 'densidad-oguc',
    keywords: [
      'decreto 68 oguc',
      'densidad 2,8 habitantes por vivienda',
      'rebaja estacionamientos 50%',
      'conjunto armónico 2.500 m²',
      'densidad máxima oguc 2027',
      'coeficiente 1,4 transporte',
    ],
    publishedAt: DATE,
    updatedAt: DATE,
    readingTime: 8,
    relatedCalculators: [
      'calculadora-densidad-oguc',
      'calculadora-contribuciones',
      'calculadora-credito-hipotecario',
    ],
    relatedArticles: [],
    sources: [
      {
        label: 'Diario Oficial — D.S. N.º 68 de 2026 (MINVU)',
        url: DS68_URL,
      },
      {
        label: 'BCN / Ley Chile — D.S. N.º 68 de 2026',
        url: DS68_BCN_URL,
      },
    ],
    sections: [
      {
        id: 'respuesta-directa-ds68',
        title: 'Respuesta directa: qué cambió con el D.S. N.º 68 de 2026',
        level: 2,
        html: `<aside class="callout callout--legal"><div class="callout__body"><strong>Vigente desde el 2 de octubre de 2026.</strong> El ${ext(DS68_URL, 'Decreto Supremo N.º 68 de 2026 del MINVU')} (D.O. 02-10-2026, edición 44.564-B) modificó la Ordenanza General de Urbanismo y Construcciones (OGUC). El Tribunal Constitucional rechazó un requerimiento de inconstitucionalidad contra la OGUC el 28 de diciembre de 2026.</div></aside>
<ul>
<li><strong>Densidad:</strong> el coeficiente general baja de 4 a <strong>2,8 habitantes por vivienda</strong>; en condiciones de proximidad a transporte o vías se aplica <strong>1,4</strong>.</li>
<li><strong>Estacionamientos:</strong> proyectos de vivienda o equipamiento clase servicio en esas condiciones de proximidad pueden <strong>rebajar hasta 50 %</strong> la dotación exigida por el plan regulador.</li>
<li><strong>Conjunto armónico:</strong> el terreno mínimo baja a <strong>2.500 m²</strong> (antes 5.000 m² o cinco veces la superficie predial mínima).</li>
<li><strong>Reconstrucción y transición:</strong> se incorporan facilidades para proyectos de reconstrucción y una transición de <strong>dos años</strong> para permisos ya otorgados, con aumento de superficie edificada de hasta <strong>20 %</strong>.</li>
</ul>`,
      },
      {
        id: 'como-calcular-densidad-oguc',
        title: 'Cómo calcular la densidad máxima de un predio',
        level: 2,
        html: `<p>La regla del artículo 2.1.22 de la OGUC, modificado por el D.S. 68, distingue dos situaciones:</p>
<ol>
<li><strong>El plan regulador fija la densidad en habitantes por hectárea (hab/ha):</strong> se divide esa densidad por el coeficiente (2,8 o 1,4) para obtener viviendas por hectárea.</li>
<li><strong>El plan regulador fija la densidad en viviendas por hectárea (viv/ha):</strong> primero se multiplica la norma por <strong>4</strong> para convertirla a habitantes por hectárea y luego se divide por el coeficiente.</li>
</ol>
<p>Luego se multiplica la densidad de viviendas por hectárea por la superficie del predio expresada en hectáreas (m² ÷ 10.000):</p>
<div class="numeric-example"><div class="numeric-example__title">Ejemplo: predio de 1.000 m² con PRC de 100 viv/ha</div><ul><li>Conversión: 100 viv/ha × 4 = 400 hab/ha</li><li>Sin proximidad (coef. 2,8): 400 ÷ 2,8 = 142,9 viv/ha → 142,9 × 0,1 ha = 14,3 → 14 viviendas</li><li>Con proximidad (coef. 1,4): 400 ÷ 1,4 = 285,7 viv/ha → 285,7 × 0,1 ha = 28,6 → 28 viviendas</li></ul><span class="total">La misma densidad del PRC permite hasta el doble de viviendas con el coeficiente 1,4</span></div>
<p>Puedes hacer la estimación con tu superficie y la densidad de tu comuna en la <a href="/calculadoras/calculadora-densidad-oguc">calculadora de densidad y estacionamientos OGUC</a>.</p>`,
      },
      {
        id: 'condiciones-proximidad',
        title: 'Cuándo se aplica el coeficiente de 1,4',
        level: 2,
        html: `<p>El inciso tercero del artículo 2.1.22 de la OGUC considera <strong>1,4 habitantes por vivienda</strong> para proyectos que se encuentren en alguna de estas situaciones:</p>
<ul>
<li>A una distancia no superior a <strong>600 metros de recorrido peatonal</strong>, por vías de tránsito público, de una estación de metro, tren, teleférico o similar, existente o proyectada. Si la estación está proyectada, debe acreditarse contrato de construcción o concesión adjudicado.</li>
<li>Dentro de una franja de <strong>400 metros de ancho total</strong> (200 metros a cada costado del eje) de vías expresas existentes.</li>
<li>Dentro de una franja de <strong>200 metros de ancho total</strong> (100 metros a cada costado del eje) de vías troncales existentes.</li>
</ul>
<p>La proximidad se mide respecto del acceso del proyecto en las franjas viales y por recorrido peatonal en el caso de estaciones. Si el proyecto no cumple ninguna condición, se aplica el coeficiente general de 2,8.</p>`,
      },
      {
        id: 'estacionamientos-oguc',
        title: 'Rebaja de estacionamientos de hasta 50 %',
        level: 2,
        html: `<p>El artículo 2.4.1 de la OGUC permite que los proyectos de <strong>vivienda y/o equipamiento clase servicio</strong> que estén en alguna de las condiciones de proximidad del artículo 2.1.22 rebajen <strong>hasta la mitad</strong> la dotación de estacionamientos exigida por el respectivo instrumento de planificación territorial.</p>
<p>La rebaja no es automática: debe ser aprobada en la revisión del proyecto por la Dirección de Obras Municipales y se calcula sobre la dotación que exige el plan regulador comunal. Quedan excluidos los <strong>condominios de vivienda de interés público</strong>, que deben cumplir el artículo 60 de la Ley 21.442 de copropiedad inmobiliaria.</p>`,
      },
      {
        id: 'conjunto-armonico-y-transicion',
        title: 'Conjunto armónico y transición para permisos previos',
        level: 2,
        html: `<p>El D.S. 68 modificó el artículo 2.6.4 de la OGUC: un conjunto armónico puede emplazarse en un terreno de <strong>2.500 m² o más</strong> (antes se exigía una superficie mínima de 5.000 m² o cinco veces la superficie predial mínima). La norma mantiene otras exigencias, como el frente mínimo a una vía existente o proyectada de 20 metros y condiciones de rasantes y distanciamiento.</p>
<p>La disposición transitoria permite que los propietarios de proyectos con <strong>permiso de edificación otorgado antes de la entrada en vigor</strong> del decreto, que aún no hayan obtenido recepción definitiva, soliciten una modificación de proyecto para acogerse a las nuevas normas dentro de un plazo de <strong>dos años</strong> desde la vigencia. La modificación no puede aumentar la superficie edificada autorizada en más de <strong>20 %</strong> ni incorporar nuevos destinos no admitidos por la normativa vigente al momento de solicitarla.</p>
<aside class="callout callout--warning"><div class="callout__body"><strong>El resultado es referencial.</strong> La aplicación de la OGUC depende del plan regulador comunal, del certificado de informaciones previas y de la Dirección de Obras Municipales (DOM). Esta guía y la calculadora no reemplazan el permiso de edificación ni la revisión técnica del proyecto.</div></aside>`,
      },
      {
        id: 'fuentes-ds68',
        title: 'Fuentes oficiales',
        level: 2,
        html: `<p>Contenido verificado el 1 de enero de 2027 con el ${ext(DS68_URL, 'texto del D.S. N.º 68 de 2026 en el Diario Oficial')} y su ${ext(DS68_BCN_URL, 'registro en Ley Chile (BCN)')}. Para revisar el marco general de la edificación y los permisos, consulta también la <a href="/guias/comprar-vivienda-chile">guía de compra de vivienda</a> y la <a href="/calculadoras/calculadora-contribuciones">calculadora de contribuciones</a>.</p>`,
      },
    ],
  },
];
