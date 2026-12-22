// ============================================
// Guía /guias/hogar-servicios-basicos-chile
// ----------------------------------------------
// Reescrita el 22-12-2026 con tarifas y leyes comprobadas en la
// fuente. Cada precio vive en una constante con su fecha de vigencia:
// para actualizar la guía basta con cambiar esas constantes.
// Sin fuente oficial verificada no se cambia un monto.
// ============================================

import type { Guia } from './guias';
import { calculateContribuciones } from '@/lib/calculations/contribuciones';
import { SUBSIDIO_ELECTRICO_6A_2027 } from '@/lib/estado-2027/bonos-2027';
import { formatCLP, formatPercentage } from '@/lib/formatters';
import { VARIACION_LUZ, type RegionLuz } from '@/lib/q1-2027/cuentas-luz-2027';
import { CONTRIBUCIONES_BIENES_RAICES, IVA, SUBSIDIO_HABITACIONAL } from '@/lib/values/constants';
import { IPC_MES_HACE_12, IPC_ULTIMO_MES, variacionIpcEntreMeses } from '@/lib/values/ipc-serie';
import { FUENTE_TARIFA_LUZ, cuentaTipoLuz } from '@/lib/values/tarifa-luz';

const ENEL_TARIFAS = 'https://www.enel.cl/es/clientes/tarifas-y-regulacion/tarifas.html';
const CHILEATIENDE_LUZ = 'https://www.chileatiende.gob.cl/fichas/124375-subsidio-electrico';
const SISS_TARIFAS = 'https://www.siss.gob.cl/589/w3-propertyvalue-9034.html';
const SISS_CUENTA_TIPO = 'https://www.siss.gob.cl/589/w3-article-19447.html';
const SISS_CONSUMO = 'https://www.siss.gob.cl/589/w3-article-23734.html';
const SISS_SOBRECONSUMO = 'https://www.siss.gob.cl/589/w3-article-24011.html';
const CHILEATIENDE_AGUA =
  'https://www.chileatiende.gob.cl/fichas/51314-subsidio-al-pago-del-consumo-de-agua-potable-y-servicio-de-alcantarillado';
const GAS_EN_LINEA = 'https://gasenlinea.gob.cl/';
const METROGAS_TARIFA = 'https://legales.cooperativa.cl/?p=253603';
const SERNAC_TELECOM = 'https://www.sernac.cl/derechos-telecomunicaciones';
const CENSO_2024 =
  'https://censo2024.ine.gob.cl/wp-content/uploads/2025/12/sintesis_resultados_censo2024.pdf';
const SII_DFL2 = 'https://www.sii.cl/preguntas_frecuentes/aval_contrib_bbrr/001_165_0616.htm';
const LEY_18101 = 'https://www.bcn.cl/leychile/navegar?idNorma=29526';
const LEY_18778 = 'https://www.bcn.cl/leychile/navegar?idNorma=30157';
const LEY_21046_NORMA_TECNICA = 'https://www.bcn.cl/leychile/navegar?idNorma=1147969';
const LEY_21442 = 'https://www.bcn.cl/leychile/navegar?idNorma=1174663';
const LEY_21461 = 'https://www.bcn.cl/leychile/navegar?idNorma=1178004';

/** Regiones que muestra la tabla de la guía. El valor de cada una está en `tarifa-luz.ts`. */
const REGIONES_TABLA: RegionLuz[] = [
  'Metropolitana',
  'Antofagasta',
  'Valparaíso',
  'Biobío',
  'La Araucanía',
  'Los Ríos',
  'Los Lagos',
  'Aysén',
];

/** Enel, tarifa residencial BT1 de Santiago, con IVA. Totales de su pliego mensual. */
const LUZ_ENEL = {
  vigencia: 'diciembre de 2026',
  cargoFijo: 738,
  porKwh: 238,
  cuentas: [
    [150, 36_466],
    [180, 43_611],
    [250, 60_284],
    [400, 96_381],
  ],
} as const;

/** Tarifas vigentes publicadas por la SISS al 22-12-2026: cargo fijo y $/m³ fuera de punta. */
const AGUA_CIUDADES = [
  { ciudad: 'Santiago', empresa: 'Aguas Andinas', fijo: 973, agua: 634.75, alcantarillado: 804.17 },
  { ciudad: 'Concepción', empresa: 'Essbio', fijo: 944, agua: 692.2, alcantarillado: 883.93 },
  { ciudad: 'Temuco', empresa: 'Aguas Araucanía', fijo: 1_980, agua: 772.23, alcantarillado: 1_251.34 },
  { ciudad: 'Valparaíso y Viña del Mar', empresa: 'Esval', fijo: 1_850, agua: 1_411.64, alcantarillado: 923.58 },
  { ciudad: 'Iquique', empresa: 'Aguas del Altiplano', fijo: 1_297, agua: 1_635.9, alcantarillado: 803.53 },
  { ciudad: 'Antofagasta', empresa: 'Aguas Antofagasta', fijo: 1_578, agua: 2_222.52, alcantarillado: 592.53 },
];

/** Cilindro de 15 kg: mediana de Gas en Línea, 3 al 10 de diciembre de 2026. */
const CILINDRO_15_KG = { fecha: 'diciembre de 2026', metropolitana: 35_000, nacional: 36_100 };

/** Metrogas RM residencial, con IVA, desde el 20-11-2026: [hasta m³, $/m³]. */
const METROGAS_TRAMOS: [number, number][] = [
  [5, 2_251],
  [10, 1_813],
  [25, 1_812],
  [40, 1_446],
  [60, 938],
  [170, 1_460],
];
/** 12.100 kcal/kg de gas licuado y 9.341 kcal/m³ de gas natural (Ministerio de Energía, BNE). */
const M3_POR_CILINDRO = (15 * 12_100) / 9_341;

const ext = (href: string, text: string) =>
  `<a href="${href}" target="_blank" rel="noopener">${text}</a>`;
const int = (href: string, text: string) => `<a href="${href}">${text}</a>`;
const tabla = (encabezados: string[], filas: string[][]) =>
  `<div class="table-responsive"><table>
<thead><tr>${encabezados.map((celda) => `<th>${celda}</th>`).join('')}</tr></thead>
<tbody>
${filas.map((fila) => `<tr>${fila.map((celda) => `<td>${celda}</td>`).join('')}</tr>`).join('\n')}
</tbody>
</table></div>`;
const redondear = (monto: number, paso: number) => formatCLP(Math.round(monto / paso) * paso);
const signo = (pct: number) =>
  `${pct > 0 ? '+' : '−'}${formatPercentage(Math.abs(pct), 1)}`;

const luz180 = (region: RegionLuz) =>
  Math.round(cuentaTipoLuz(region, '2027-1') * (1 + IVA.tasa / 100));
const cuentaAgua = (ciudad: string, m3: number) => {
  const tarifa = AGUA_CIUDADES.find((item) => item.ciudad === ciudad)!;
  return Math.round(tarifa.fijo + m3 * (tarifa.agua + tarifa.alcantarillado));
};
const cuentaMetrogas = (m3: number) =>
  METROGAS_TRAMOS.reduce((total, [hasta, precio], i) => {
    const desde = i === 0 ? 0 : METROGAS_TRAMOS[i - 1][0];
    return total + Math.max(0, Math.min(m3, hasta) - desde) * precio;
  }, 0);

const LUZ_RM = luz180('Metropolitana');
const AGUA_RM = cuentaAgua('Santiago', 15);
const TOTAL_RM = LUZ_RM + AGUA_RM + CILINDRO_15_KG.metropolitana;

const [ELECTRICO_1, ELECTRICO_2, ELECTRICO_4] = SUBSIDIO_ELECTRICO_6A_2027.tramos;

const EXENCION = CONTRIBUCIONES_BIENES_RAICES.exencionHabitacional;
const FILAS_CONTRIBUCIONES = [80_000_000, 120_000_000, 250_000_000].map((avaluoFiscal) => {
  const { contribucionAnual, contribucionCuota } = calculateContribuciones({
    avaluoFiscal,
    destino: 'habitacional',
  });
  return [formatCLP(avaluoFiscal), formatCLP(contribucionAnual), formatCLP(contribucionCuota)];
});

const ARRIENDO_EJEMPLO = 500_000;
const IPC_12_MESES = variacionIpcEntreMeses(IPC_MES_HACE_12, IPC_ULTIMO_MES);

export const guiaHogarServicios: Guia = {
  slug: 'hogar-servicios-basicos-chile',
  title: 'Hogar y servicios básicos en Chile 2026: luz, agua, gas, gastos comunes',
  intent: '¿Cuáles son los servicios básicos de una casa y cuánto se paga al mes en Chile?',
  description:
    'Cuánto se paga al mes de luz, agua y gas en Chile, qué subsidios existen, qué incluyen los gastos comunes y qué dice la ley sobre contribuciones y arriendo.',
  category: 'finanzas',
  categoryLabel: 'Finanzas del hogar',
  keywords: [
    'servicios básicos chile',
    'cuáles son los servicios básicos',
    'cuánto se paga de luz al mes',
    'cuánto cuesta el agua en chile al mes',
    'valor del kWh',
    'valor del m³ de agua',
    'gastos comunes incluye agua y luz',
    'subsidio agua potable',
    'subsidio eléctrico 2027',
    'precio cilindro de gas 15 kg',
  ],
  publishedAt: '2026-05-16',
  updatedAt: '2026-12-22',
  readingTime: 9,
  relatedCalculators: [
    'calculadora-cuenta-luz',
    'calculadora-subsidio-electrico',
    'calculadora-subsidio-agua',
    'calculadora-gastos-comunes',
    'calculadora-contribuciones',
    'calculadora-reajuste-arriendo',
    'calculadora-subsidio-arriendo',
    'calculadora-subsidio-habitacional',
    'calculadora-credito-hipotecario',
    'calculadora-ipc',
    'calculadora-uf-clp',
  ],
  relatedArticles: [
    'cuentas-de-luz-enero-2027-regiones-baja-sube',
    'reajuste-arriendo-uf-2026',
    'todo-sobre-uf-chile',
    'subsidios-minvu-2026-guia',
  ],
  sources: [
    { label: 'CNE: fijación de precios de electricidad de enero de 2027', url: FUENTE_TARIFA_LUZ },
    { label: 'Enel Distribución: tarifas de suministro', url: ENEL_TARIFAS },
    { label: 'ChileAtiende: Subsidio Eléctrico', url: CHILEATIENDE_LUZ },
    { label: 'SISS: tarifas vigentes de agua por empresa', url: SISS_TARIFAS },
    { label: 'SISS: reajustes y cuenta tipo de 10 y 15 m³', url: SISS_CUENTA_TIPO },
    { label: 'SISS: sobreconsumo de agua potable', url: SISS_SOBRECONSUMO },
    { label: 'ChileAtiende: subsidio al consumo de agua potable', url: CHILEATIENDE_AGUA },
    { label: 'Gas en Línea: precios de gas licuado por comuna', url: GAS_EN_LINEA },
    { label: 'SERNAC: derechos en telecomunicaciones', url: SERNAC_TELECOM },
    { label: 'Ley 21.442, de Copropiedad Inmobiliaria', url: LEY_21442 },
    { label: 'Ley 18.101, sobre arrendamiento de predios urbanos', url: LEY_18101 },
    { label: 'SII: beneficio DFL 2 en contribuciones', url: SII_DFL2 },
  ],
  sections: [
    {
      id: 'panorama-hogar',
      title: 'Cuáles son los servicios básicos y cuánto se paga al mes',
      level: 2,
      html: `<p>Los servicios básicos de una vivienda son la <strong>electricidad, el agua potable con alcantarillado y el gas</strong>. Internet suele contarse como el cuarto. En Santiago, un hogar que usa 180 kWh de luz, 15 m³ de agua y un cilindro de gas de 15 kg paga cerca de <strong>${redondear(TOTAL_RM, 1_000)} al mes</strong>.</p>
${tabla(
  ['Servicio', 'Consumo al mes', 'Pago en Santiago', 'De dónde sale'],
  [
    ['Luz', '180 kWh', formatCLP(LUZ_RM), 'Cuenta tipo de la CNE desde enero de 2027, con IVA'],
    ['Agua y alcantarillado', '15 m³', formatCLP(AGUA_RM), 'Cuenta tipo de la SISS, vigente desde el 17 de noviembre de 2026'],
    ['Gas licuado', '1 cilindro de 15 kg', formatCLP(CILINDRO_15_KG.metropolitana), `Mediana de Gas en Línea, ${CILINDRO_15_KG.fecha}`],
    ['<strong>Total</strong>', '', `<strong>${formatCLP(TOTAL_RM)}</strong>`, 'Sin internet ni gastos comunes'],
  ],
)}
<h3>¿Qué es más caro, el agua o la luz?</h3>
<p>En Santiago, la luz: 180 kWh cuestan ${formatCLP(LUZ_RM)} y 15 m³ de agua, ${formatCLP(AGUA_RM)}. En otras ciudades la diferencia se achica o se invierte. En Antofagasta, por ejemplo, los mismos consumos cuestan ${formatCLP(luz180('Antofagasta'))} de luz y ${formatCLP(cuentaAgua('Antofagasta', 15))} de agua.</p>
<p>Los gastos comunes, las contribuciones y el arriendo no son servicios básicos, pero también son pagos fijos de la vivienda. Los explicamos más abajo.</p>`,
    },
    {
      id: 'cuenta-luz',
      title: 'Cuánto se paga de luz al mes',
      level: 2,
      html: `<p>Desde enero de 2027, una cuenta de 180 kWh con IVA cuesta <strong>${formatCLP(LUZ_RM)}</strong> en la Región Metropolitana y ${formatCLP(luz180('Promedio nacional'))} en el promedio del país. Es el consumo de referencia que usa la ${ext(FUENTE_TARIFA_LUZ, 'Comisión Nacional de Energía')} para un hogar con tarifa BT1, la residencial más común.</p>
${tabla(
  ['Región', 'Cuenta de 180 kWh con IVA', 'Cambio en enero de 2027'],
  REGIONES_TABLA.map((region) => [region, formatCLP(luz180(region)), signo(VARIACION_LUZ[region])]),
)}
<p>Las 16 regiones están en ${int('/cuentas-de-luz-enero-2027', 'cuentas de luz de enero de 2027')}.</p>
<h3>Cuánto pagas según tu consumo</h3>
<p>Con la tarifa de ${ext(ENEL_TARIFAS, 'Enel')} en Santiago de ${LUZ_ENEL.vigencia}, cada kWh cuesta unos ${formatCLP(LUZ_ENEL.porKwh)} con IVA. Las cuentas quedan así:</p>
${tabla(
  ['Consumo del mes', 'Cuenta con IVA'],
  LUZ_ENEL.cuentas.map(([kwh, total]) => [`${kwh} kWh`, formatCLP(total)]),
)}
<p>Tu consumo aparece en la boleta en kWh. Con ese dato y tu región, la ${int('/calculadoras/calculadora-cuenta-luz', 'calculadora de cuenta de luz')} estima el total.</p>
<h3>¿Cuánto es el mínimo que se paga de luz?</h3>
<p>El cargo fijo: ${formatCLP(LUZ_ENEL.cargoFijo)} al mes en Enel. Se paga aunque no consumas nada. Cada distribuidora tiene el suyo y aparece como una línea aparte en la boleta.</p>
<h3>¿Cuánto gasta una persona en luz al mes?</h3>
<p>No hay una cifra oficial por persona. Como referencia, si repartes la cuenta de 180 kWh entre las 2,8 personas que viven en promedio en un hogar (${ext(CENSO_2024, 'Censo 2024')}), salen ${Math.round(180 / 2.8)} kWh y cerca de ${redondear(LUZ_RM / 2.8, 1_000)} por persona en Santiago. Quien vive solo suele gastar más que eso, porque el refrigerador consume casi lo mismo para uno que para tres.</p>
<h3>Subsidio Eléctrico</h3>
<p>Es un descuento en la boleta para hogares del ${SUBSIDIO_ELECTRICO_6A_2027.rshTopeGeneral}% más vulnerable del Registro Social de Hogares. No llega solo: se postula en las fechas de cada convocatoria y con las cuentas al día. La sexta convocatoria recibió solicitudes del ${SUBSIDIO_ELECTRICO_6A_2027.plazoTexto} y entrega, para el primer semestre de 2027:</p>
<ul>
<li>${ELECTRICO_1.etiqueta}: <strong>${formatCLP(ELECTRICO_1.montoSemestralCLP)}</strong>, unos ${formatCLP(ELECTRICO_1.cuotaMensualReferencialCLP)} al mes.</li>
<li>${ELECTRICO_2.etiqueta}: <strong>${formatCLP(ELECTRICO_2.montoSemestralCLP)}</strong>, unos ${formatCLP(ELECTRICO_2.cuotaMensualReferencialCLP)} al mes.</li>
<li>${ELECTRICO_4.etiqueta}: <strong>${formatCLP(ELECTRICO_4.montoSemestralCLP)}</strong>, unos ${formatCLP(ELECTRICO_4.cuotaMensualReferencialCLP)} al mes.</li>
</ul>
<p>El detalle de requisitos y fechas está en ${int('/bonos-2027/subsidio-electrico-2027', 'Subsidio Eléctrico 2027')} y en ${ext(CHILEATIENDE_LUZ, 'ChileAtiende')}.</p>`,
    },
    {
      id: 'agua',
      title: 'Cuánto cuesta el agua al mes en Chile',
      level: 2,
      html: `<p>En Santiago, 15 m³ de agua con alcantarillado cuestan <strong>${formatCLP(AGUA_RM)}</strong> al mes, y 10 m³, ${formatCLP(cuentaAgua('Santiago', 10))}. En otras ciudades el mismo consumo puede costar casi el doble, porque cada empresa sanitaria tiene su propia tarifa:</p>
${tabla(
  ['Ciudad', 'Empresa', '10 m³ al mes', '15 m³ al mes'],
  AGUA_CIUDADES.map(({ ciudad, empresa }) => [
    ciudad,
    empresa,
    formatCLP(cuentaAgua(ciudad, 10)),
    formatCLP(cuentaAgua(ciudad, 15)),
  ]),
)}
<p>Son el cargo fijo más los m³ de agua y alcantarillado, con las ${ext(SISS_TARIFAS, 'tarifas vigentes que publica la SISS')} al 22 de diciembre de 2026. La Superintendencia usa los 15 m³ como ${ext(SISS_CUENTA_TIPO, 'cuenta tipo')}. El consumo residencial promedio del país fue de ${ext(SISS_CONSUMO, '16,6 m³ al mes por cliente en 2025')}.</p>
<h3>¿Cuándo se cobra sobreconsumo?</h3>
<p>Entre el 1 de diciembre y el 31 de marzo, y solo por los m³ que pasan de 30 en el mes. Si tu promedio del resto del año es mayor que 30 m³, el límite es ese promedio (${ext(SISS_SOBRECONSUMO, 'SISS')}). En Santiago, cada m³ de agua sobre el límite cuesta $1.803,54 en vez de $628,28.</p>
<h3>Subsidio al agua potable</h3>
<p>Lo pide la jefa o el jefe de hogar en su municipalidad, en cualquier mes del año. Pueden postular los hogares que gastan 5% o más de sus ingresos en agua y están al día con la empresa.</p>
<ul>
<li><strong>Régimen general:</strong> cubre entre 25% y 85% de la cuenta, hasta 13 m³ al mes, según el nivel socioeconómico.</li>
<li><strong>Familias del Subsistema Seguridades y Oportunidades:</strong> cubre 100% de los primeros 15 m³.</li>
<li><strong>Duración:</strong> tres años. No se renueva solo: hay que volver a postular.</li>
</ul>
<p>Las reglas están en la ${ext(LEY_18778, 'Ley 18.778')} y en ${ext(CHILEATIENDE_AGUA, 'ChileAtiende')}. Con el porcentaje que te asignaron puedes estimar el descuento en la ${int('/calculadoras/calculadora-subsidio-agua', 'calculadora de subsidio de agua')}.</p>`,
    },
    {
      id: 'gas-internet',
      title: 'Cuánto se paga de gas y de internet',
      level: 2,
      html: `<p>El cilindro de gas licuado de 15 kg cuesta <strong>${formatCLP(CILINDRO_15_KG.metropolitana)}</strong> en la Región Metropolitana y ${formatCLP(CILINDRO_15_KG.nacional)} en el país, según la mediana de los precios informados a Gas en Línea en ${CILINDRO_15_KG.fecha}. El precio es libre y cambia entre distribuidores, así que conviene comparar en ${ext(GAS_EN_LINEA, 'gasenlinea.gob.cl')} antes de comprar.</p>
<h3>¿Conviene más el gas de cañería?</h3>
<p>Depende de cuánto uses. Un cilindro de 15 kg entrega el mismo calor que unos ${Math.round(M3_POR_CILINDRO)} m³ de gas natural. Esta es la comparación con la ${ext(METROGAS_TARIFA, 'tarifa residencial de Metrogas')} vigente desde el 20 de noviembre de 2026 en la Región Metropolitana:</p>
${tabla(
  ['Uso al mes', 'Con cilindros de 15 kg', 'Con gas de red'],
  [1, 2, 3].map((cilindros) => [
    `${cilindros} ${cilindros === 1 ? 'cilindro' : 'cilindros'} (${Math.round(cilindros * M3_POR_CILINDRO)} m³)`,
    formatCLP(cilindros * CILINDRO_15_KG.metropolitana),
    redondear(cuentaMetrogas(cilindros * M3_POR_CILINDRO), 100),
  ]),
)}
<p>Si solo cocinas y te duchas, el gasto es parecido. La red empieza a convenir sobre los 40 m³ al mes, por ejemplo cuando calefaccionas con gas.</p>
<h3>Internet: la velocidad que te deben entregar</h3>
<p>El precio de internet no está regulado: lo fija cada empresa. La calidad sí. En los planes por cable o fibra, la compañía debe entregar al menos <strong>95% de la velocidad promedio contratada en horario punta y 98% fuera de ese horario</strong> (${ext(LEY_21046_NORMA_TECNICA, 'norma técnica de la Ley 21.046')}). Los días en que no cumple se descuentan de la cuenta.</p>
<p>También puedes terminar el contrato cuando quieras y sin dar razones. La empresa tiene un día hábil para tramitarlo (${ext(SERNAC_TELECOM, 'SERNAC')}).</p>`,
    },
    {
      id: 'gastos-comunes',
      title: '¿Los gastos comunes incluyen agua y luz?',
      level: 2,
      html: `<p>Incluyen la parte colectiva: la luz, el agua y el gas de los espacios comunes y de los sistemas centrales. Lo que consumes dentro de tu departamento va en tu propia boleta si tienes medidor individual. Si el edificio recibe una sola cuenta, como pasa con el agua caliente central, tu consumo aparece en el aviso de cobro de la administración.</p>
<p>La ${ext(LEY_21442, 'Ley 21.442')} divide los gastos comunes ordinarios en cuatro grupos (artículo 2, número 9):</p>
<ul>
<li><strong>Administración:</strong> sueldos y cotizaciones del personal, conserjes y administrador, y gastos de oficina.</li>
<li><strong>Mantención:</strong> ascensores, equipos de emergencia y seguridad, primas de seguros y otros similares.</li>
<li><strong>Reparación:</strong> arreglo o reemplazo de lo que falla en los bienes comunes.</li>
<li><strong>Uso o consumo:</strong> servicios colectivos de calefacción, agua potable, gas, electricidad y telecomunicaciones.</li>
</ul>
<h3>Cuánto te toca pagar y en qué plazo</h3>
<p>Cada unidad paga en proporción a su derecho sobre los bienes comunes, salvo que el reglamento del edificio fije otra forma. No existe un valor legal por metro cuadrado. Con el total del condominio y tu prorrateo puedes sacar tu parte en la ${int('/calculadoras/calculadora-gastos-comunes', 'calculadora de gastos comunes')}. Otras reglas de la misma ley:</p>
<ul>
<li>Se paga dentro de los diez días siguientes a la emisión del aviso de cobro, salvo que el reglamento diga otra cosa.</li>
<li>El interés por atraso no puede superar 50% del interés corriente bancario.</li>
<li>El recargo para el fondo de reserva es de al menos 5% del gasto común del mes.</li>
<li>Con tres o más cuotas impagas, el administrador puede pedir el corte de la luz o de internet, con autorización previa del comité. No puede cortar los dos a la vez, ni la luz de una persona electrodependiente.</li>
</ul>`,
    },
    {
      id: 'contribuciones-hogar',
      title: 'Contribuciones de la vivienda',
      level: 2,
      html: `<p>Una vivienda con avalúo fiscal de hasta <strong>${formatCLP(EXENCION)}</strong> no paga contribuciones (${CONTRIBUCIONES_BIENES_RAICES.periodoLabel}). Sobre ese monto se paga solo por la diferencia:</p>
${tabla(['Avalúo fiscal', 'Contribución al año', 'Cada una de las 4 cuotas'], FILAS_CONTRIBUCIONES)}
<p>En 2027 las cuotas vencen el 30 de abril, el 30 de junio, el 30 de septiembre y el 30 de noviembre. El avalúo fiscal no es el precio de venta: lo fija el SII y lo puedes consultar con el rol de la propiedad. Calcula el tuyo en la ${int('/calculadoras/calculadora-contribuciones', 'calculadora de contribuciones')}.</p>
<h3>Rebajas que conviene revisar</h3>
<ul>
<li><strong>Personas de 65 años o más:</strong> pueden quedar exentas o pagar menos. Mira ${int('/calculadoras/calculadora-contribuciones#exencion-65', 'quién puede pedirlo y hasta cuándo')}.</li>
<li><strong>Viviendas DFL 2:</strong> pagan la mitad durante 20 años si miden hasta 70 m², 15 años si miden entre 70 y 100 m², y 10 años si miden entre 100 y 140 m² (${ext(SII_DFL2, 'SII')}).</li>
</ul>`,
    },
    {
      id: 'arriendo',
      title: 'Cuánto puede subir el arriendo en 2027',
      level: 2,
      html: `<p>Lo que diga tu contrato. La ley no fija un porcentaje máximo ni un plazo mínimo entre reajustes, y si el contrato no menciona un reajuste, el arriendo no sube solo (${ext(LEY_18101, 'Ley 18.101')}).</p>
<ul>
<li><strong>Contrato en pesos con reajuste por IPC:</strong> la variación de los últimos 12 meses publicados es de ${formatPercentage(IPC_12_MESES.variacionRedondeadaPct, 1)}. Un arriendo de ${formatCLP(ARRIENDO_EJEMPLO)} pasa a <strong>${formatCLP(ARRIENDO_EJEMPLO * IPC_12_MESES.factor)}</strong>.</li>
<li><strong>Contrato en UF:</strong> el monto en pesos cambia todos los días con la UF. No se le suma el IPC, porque la UF ya lo incorpora.</li>
</ul>
<p>El monto de la garantía y las multas por salir antes también dependen del contrato. La ${ext(LEY_21461, 'Ley 21.461')}, conocida como «Devuélveme mi casa», no regula los reajustes: agilizó la restitución del inmueble y el cobro de las rentas impagas.</p>
<p>Para revisar un aumento, usa la ${int('/calculadoras/calculadora-reajuste-arriendo', 'calculadora de reajuste de arriendo')} con el mes de inicio y el mes final de tu contrato.</p>`,
    },
    {
      id: 'subsidios-vivienda',
      title: 'Subsidios para comprar o arrendar',
      level: 2,
      html: `<p>El Ministerio de Vivienda tiene un programa distinto según el ingreso y el tramo del Registro Social de Hogares:</p>
<ul>
<li><strong>Fondo Solidario (DS 49):</strong> para familias vulnerables y sin crédito hipotecario. El subsidio base es de ${SUBSIDIO_HABITACIONAL.ds49.subsidioBaseUF} UF y puede subir según la ubicación y el tipo de proyecto.</li>
<li><strong>Sectores medios (DS 1):</strong> hasta ${SUBSIDIO_HABITACIONAL.ds01.tramo1.subsidioMaximoUF} UF en el tramo 1, hasta ${SUBSIDIO_HABITACIONAL.ds01.tramo2.subsidioMaximoUF} UF en el tramo 2 y ${SUBSIDIO_HABITACIONAL.ds01.tramo3.subsidioMaximoUF} UF en promedio en el tramo 3. Exige ahorro previo.</li>
<li><strong>Subsidio de arriendo:</strong> paga una parte de la renta mes a mes. Mira montos y requisitos en la ${int('/calculadoras/calculadora-subsidio-arriendo', 'calculadora de subsidio de arriendo')}.</li>
</ul>
<p>Los montos y las fechas cambian en cada llamado. Estima el tuyo en la ${int('/calculadoras/calculadora-subsidio-habitacional', 'calculadora de subsidio habitacional')} y, si vas a pedir un crédito, calcula el dividendo en la ${int('/calculadoras/calculadora-credito-hipotecario', 'calculadora de crédito hipotecario')}.</p>`,
    },
  ],
};
