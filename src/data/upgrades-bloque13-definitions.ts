// ============================================
// Definiciones modulares — Bloque 1/3 Producto 2.0 YMYL
// --------------------------------------------
// Parches tipados para que el coordinador conecte sin colisiones en:
//   - src/data/calculators.ts (inputs, faq, sources, lastReviewed)
//   - src/lib/calculations/load-calculator.ts (adapter helpers)
//   - src/data/seo-overrides.ts (seoOverride)
//   - src/data/calculator-quick-answers.ts (quickAnswer builders)
//   - src/data/calculator-methodologies.ts (methodology)
//
// Calculadoras cubiertas:
//   1. credito-cae (CAE 2.0: 3 modos, Ley 20.027 / Ley 20.634 / TGR)
//   2. finiquito (Finiquito 2.0: fechas exactas, zona extrema, renta variable 3m, AFC Art. 13)
//   3. boleta-honorarios (Ley 21.133: 15,25% 2026 / 16,00% 2027 / 17,00% 2028 + comparativa)
// ============================================

import type {
  Calculator,
  CalculatorInput,
  CalculatorMethodology,
  FAQItem,
} from '@/types/calculator';
import type {
  QuickAnswer,
  QuickAnswerPart,
} from '@/data/calculator-quick-answers';
import type {
  CalculateFn,
  LiveCalculationValues,
} from '@/lib/calculations/load-calculator';
import {
  calculateCreditoCAE,
  creditoCAEToResults,
  type ModoCreditoCAE,
} from '@/lib/calculations/credito-cae';
import {
  calculateFiniquito,
  finiquitoToResults,
  type FiniquitoInput,
} from '@/lib/calculations/finiquito';
import {
  calculateBoletaHonorarios,
  boletaHonorariosToResults,
  type AnioBoletaLey21133,
} from '@/lib/calculations/boleta-honorarios';
import { coerceBool, coerceNumber } from '@/lib/calculations/input-coerce';
import { formatCLP, formatUF } from '@/lib/formatters';
import {
  INDEMNIZACION,
  INGRESO_MINIMO,
  RETENCION_HONORARIOS_CALENDARIO,
  UF,
} from '@/lib/values/constants';
import {
  anioEnCalendario,
  contextoHonorarios,
  formatTasa,
} from '@/lib/values/honorarios-anio';

export interface SeoOverridePatch {
  seoTitle: string;
  seoDescription: string;
}

export interface Bloque13QuickAnswerContext {
  uf: number;
  utm?: number;
  ufFecha?: string;
}

export type CalculatorSource = NonNullable<Calculator['sources']>[number];

export interface CalculatorUpgradePatch {
  id: 'credito-cae' | 'finiquito' | 'boleta-honorarios';
  slug:
    | 'calculadora-credito-cae'
    | 'calculadora-finiquito'
    | 'calculadora-boleta-honorarios';
  lastReviewed: string;
  inputs: CalculatorInput[];
  faq: FAQItem[];
  sources: CalculatorSource[];
  seoOverride: SeoOverridePatch;
  methodology: CalculatorMethodology;
  buildQuickAnswer: (ctx?: Bloque13QuickAnswerContext) => QuickAnswer;
  createAdapter: (live?: LiveCalculationValues) => CalculateFn;
}

function withLinks(parts: QuickAnswerPart[]): Pick<QuickAnswer, 'lead' | 'leadParts'> {
  return {
    lead: parts.map((p) => (typeof p === 'string' ? p : p.text)).join(''),
    leadParts: parts,
  };
}

// URLs oficiales verificadas
const URL_BCN_LEY_20027 = 'https://www.bcn.cl/leychile/navegar?idNorma=240080';
const URL_BCN_LEY_20634 = 'https://www.bcn.cl/leychile/navegar?idNorma=1044260';
const URL_INGRESA_REBAJA_10 =
  'https://portal.ingresa.cl/como-pagar/beneficios-para-pagar/rebaja-de-cuotas-al-10-de-la-renta/';
const URL_TGR_CAE =
  'https://portal-ayuda.tgr.cl/ayuda/convenios-particulares/crear-convenio-de-pago-para-el-credito-de-educacion-superior-con-aval-del-estado-cae';

const URL_BCN_CODIGO_TRABAJO = 'https://www.bcn.cl/leychile/navegar?idNorma=207436';
const URL_BCN_LEY_19728 = 'https://www.bcn.cl/leychile/navegar?idNorma=184979';
const URL_DT_FERIADO_CORRIDOS = 'https://www.dt.gob.cl/portal/1628/w3-article-60200.html';
const URL_DT_TOPE_90_UF = 'https://www.dt.gob.cl/portal/1628/w3-article-60604.html';

const URL_SII_AUMENTO_GRADUAL =
  'https://www.sii.cl/destacados/boletas_honorarios/aumento_gradual.html';
const URL_SII_FAQ_TASA_ANIO =
  'https://www.sii.cl/preguntas_frecuentes/declaracion_renta/001_140_3611.htm';
const URL_SII_BOLETAS = 'https://www.sii.cl/destacados/boletas_honorarios/';
const URL_BCN_LEY_21133 = 'https://www.bcn.cl/leychile/navegar?idNorma=1128420';

// ============================================
// 1. CRÉDITO CAE 2.0 (`credito-cae`)
// ============================================

export const CREDITO_CAE_INPUTS_V2: CalculatorInput[] = [
  {
    id: 'modo',
    label: '¿Qué quieres simular?',
    type: 'select',
    required: true,
    defaultValue: 'futuro_estudiante',
    options: [
      { value: 'futuro_estudiante', label: 'Futuro estudiante (arancel × años o monto)' },
      { value: 'deuda_vigente', label: 'Deuda vigente (cuota UF/CLP y calendario)' },
      { value: 'rebaja_tgr_prepago', label: 'Rebaja 10% renta, prepago y aviso TGR' },
    ],
    tooltip:
      'Elige si estás proyectando un crédito nuevo, revisando tu deuda vigente en UF o simulando rebaja al 10% / prepago.',
  },
  {
    id: 'arancelAnual',
    label: 'Arancel anual financiado con CAE (opcional)',
    type: 'number',
    unit: 'CLP',
    placeholder: '$3.500.000',
    required: false,
    min: 0,
    visibleWhen: { inputId: 'modo', value: 'futuro_estudiante' },
    tooltip:
      'Si completas arancel anual y años de carrera, calculamos el capital total automáticamente.',
  },
  {
    id: 'aniosCarrera',
    label: 'Años de carrera financiados (opcional)',
    type: 'number',
    unit: 'years',
    placeholder: '5',
    required: false,
    min: 0,
    max: 10,
    visibleWhen: { inputId: 'modo', value: 'futuro_estudiante' },
  },
  {
    id: 'montoCredito',
    label: 'Monto total del crédito o saldo vigente (CLP)',
    type: 'number',
    unit: 'CLP',
    placeholder: '$15.000.000',
    required: false,
    min: 0,
    tooltip:
      'Capital en pesos si no ingresas arancel × años (futuro estudiante) ni saldo en UF (deuda vigente / rebaja).',
  },
  {
    id: 'saldoVigenteUF',
    label: 'Saldo vigente adeudado (UF)',
    type: 'number',
    unit: 'UF',
    allowDotDecimal: true,
    placeholder: '300',
    required: false,
    min: 0,
    visibleWhen: { inputId: 'modo', value: ['deuda_vigente', 'rebaja_tgr_prepago'] },
    tooltip:
      'Saldo en UF informado en tu cartola bancaria o en ingresa.cl. Si lo completas, tiene prioridad sobre el monto en CLP.',
  },
  {
    id: 'cuotasRestantes',
    label: 'Cuotas mensuales restantes',
    type: 'number',
    unit: 'months',
    placeholder: '120',
    required: false,
    min: 1,
    max: 240,
    defaultValue: 120,
    visibleWhen: { inputId: 'modo', value: ['deuda_vigente', 'rebaja_tgr_prepago'] },
  },
  {
    id: 'plazoMeses',
    label: 'Plazo de pago (meses)',
    type: 'number',
    unit: 'months',
    placeholder: '180',
    required: false,
    min: 12,
    max: 240,
    defaultValue: 180,
    visibleWhen: { inputId: 'modo', value: 'futuro_estudiante' },
    tooltip: 'Máximo habitual 240 meses (20 años). Prueba 120, 180 o 240.',
  },
  {
    id: 'tasaAnual',
    label: 'Tasa real anual (UF + %)',
    type: 'number',
    unit: 'percent',
    allowDotDecimal: true,
    placeholder: '2',
    required: true,
    min: 0,
    max: 15,
    defaultValue: 2,
    tooltip: 'Tasa legal del CAE: UF + 2% real anual (Ley 20.634).',
  },
  {
    id: 'mesesGracia',
    label: 'Meses de gracia antes de la 1.ª cuota',
    type: 'number',
    unit: 'months',
    placeholder: '18',
    required: false,
    min: 0,
    max: 120,
    defaultValue: 18,
    visibleWhen: { inputId: 'modo', value: 'futuro_estudiante' },
    tooltip: 'Habitualmente 18 meses desde el egreso (Ley 20.027).',
  },
  {
    id: 'ingresoMensualBruto',
    label: 'Ingreso bruto mensual (opcional)',
    type: 'number',
    unit: 'CLP',
    placeholder: '$1.000.000',
    required: false,
    min: 0,
    visibleWhen: { inputId: 'modo', value: 'futuro_estudiante' },
    tooltip: 'Compara la cuota PMT con el tope referencial del 10% de tu ingreso (Ley 20.634).',
  },
  {
    id: 'rentaBrutaPromedio12m',
    label: 'Renta bruta promedio últimos 12 meses (CLP)',
    type: 'number',
    unit: 'CLP',
    placeholder: '$900.000',
    required: false,
    min: 0,
    visibleWhen: { inputId: 'modo', value: 'rebaja_tgr_prepago' },
    tooltip:
      'Promedio mensual de tu renta bruta de los últimos 12 meses para estimar la cuota tope del 10% y el subsidio estatal.',
  },
  {
    id: 'montoPrepago',
    label: 'Monto a prepagar (CLP, mínimo 10% del capital)',
    type: 'number',
    unit: 'CLP',
    placeholder: '$2.000.000',
    required: false,
    min: 0,
    visibleWhen: { inputId: 'modo', value: 'rebaja_tgr_prepago' },
    tooltip:
      'La Ley 20.027 permite prepagar parcialmente desde el 10% del capital adeudado o liquidar el 100%.',
  },
  {
    id: 'tieneGarantiaEstatal',
    label: '¿Mostrar garantía estatal 90%?',
    type: 'boolean',
    required: false,
    defaultValue: true,
    visibleWhen: { inputId: 'modo', value: 'futuro_estudiante' },
    tooltip: 'Informativo: el Estado garantiza hasta el 90% del crédito (Ley 20.027).',
  },
];

export const CREDITO_CAE_SOURCES_V2: CalculatorSource[] = [
  {
    name: 'BCN — Ley 20.027 (Crédito con Aval del Estado)',
    url: URL_BCN_LEY_20027,
    note: 'Marco legal del CAE, garantía estatal 90% y prepago desde 10% del capital',
  },
  {
    name: 'BCN — Ley 20.634 (Tasa UF + 2% y rebaja 10%)',
    url: URL_BCN_LEY_20634,
    note: 'Fija tasa real anual en 2% y tope de cuota al 10% de la renta bruta promedio 12 meses',
  },
  {
    name: 'Comisión Ingresa — Rebaja de cuotas al 10%',
    url: URL_INGRESA_REBAJA_10,
    note: 'Requisitos de postulación semestral y subsidio estatal no reembolsable',
  },
  {
    name: 'TGR — Convenios de pago CAE',
    url: URL_TGR_CAE,
    note: 'Derivación a Tesorería por mora, convenios y cobro fiscal',
  },
];

export const CREDITO_CAE_FAQ_V2: FAQItem[] = [
  {
    question: '¿Cómo funciona la tasa UF + 2% del CAE?',
    answer:
      'Desde la Ley 20.634, la tasa real anual del CAE es fija de 2% sobre capital expresado en UF (UF + 2%). El monto en pesos de la cuota cambia mes a mes según la variación de la UF, aunque tu cuota pactada en UF permanece fija.',
  },
  {
    question: '¿Cómo funciona la rebaja de cuota al 10% de la renta?',
    answer:
      'Quienes estén al día pueden postular cada 6 meses en ingresa.cl para rebajar su cuota mensual a un tope del 10% de la renta bruta promedio de los últimos 12 meses (Ley 20.634). La diferencia con la cuota original la subsidia el Estado y no se devuelve.',
  },
  {
    question: '¿Cuánto es el monto mínimo para prepagar el CAE?',
    answer:
      'La Ley 20.027 permite prepagar el total de la deuda o hacer prepagos parciales equivalentes a al menos el 10% del capital adeudado (más intereses devengados a la fecha). Al reducir capital, baja tu cuota mensual y ahorras intereses.',
  },
  {
    question: '¿Cuándo pasa la deuda del CAE a la Tesorería (TGR)?',
    answer:
      'Cuando se acumula mora y el banco acreedor hace efectiva la garantía estatal del 90%, el Fisco paga al banco y deriva el cobro a la Tesorería General de la República (TGR), que puede retener devoluciones de impuestos, ofrecer convenios o iniciar cobro judicial.',
  },
];

const EJ_CAE_VIGENTE = calculateCreditoCAE({
  modo: 'deuda_vigente',
  saldoVigenteUF: 300,
  cuotasRestantes: 120,
  tasaAnual: 2,
  valorUF: UF.valor,
});

const EJ_CAE_REBAJA = calculateCreditoCAE({
  modo: 'rebaja_tgr_prepago',
  saldoVigenteUF: 300,
  cuotasRestantes: 120,
  tasaAnual: 2,
  rentaBrutaPromedio12m: 900_000,
  valorUF: UF.valor,
});

export const CREDITO_CAE_METHODOLOGY_V2: CalculatorMethodology = {
  summary:
    'Simula el CAE en tres escenarios oficiales (futuro estudiante, deuda vigente en UF y rebaja 10% / prepago / aviso TGR) usando amortización francesa a tasa real fija UF + 2% anual (Ley 20.027 y Ley 20.634).',
  calculationSteps: [
    'Determina el capital en UF y CLP desde arancel × años, monto en pesos o saldo vigente en UF.',
    'Calcula la cuota francesa (PMT) con tasa mensual efectiva r = tasa anual / 12 sobre las cuotas restantes y proyecta los hitos de amortización (año 1, mitad del plazo y final).',
    'En modo rebaja 10%, compara la cuota pactada con el 10% de la renta bruta promedio de los últimos 12 meses para obtener la cuota efectiva y el subsidio estatal mensual.',
    'En prepago parcial o total, valida el mínimo legal del 10% del capital adeudado y recalcula nueva cuota e intereses ahorrados.',
  ],
  assumptions: [
    'Tasa real fija de UF + 2% anual por defecto (Ley 20.634), con UF constante en la proyección CLP.',
    'La rebaja al 10% supone estar al día y renovar semestralmente en ingresa.cl.',
  ],
  limitations: [
    'No consulta estado de cuenta bancario, cartola Ingresa ni deuda fiscal TGR.',
    'No modela el proyecto FES ni embargos/intereses penales por mora en TGR.',
  ],
  workedExample: {
    title: 'Ejemplo: Deuda vigente de 300 UF a 120 cuotas (10 años) con renta bruta de $900.000',
    inputs: [
      'Saldo vigente: 300 UF',
      'Cuotas restantes: 120 meses · Tasa: UF + 2% real anual',
      'Renta bruta promedio últimos 12 meses: $900.000',
    ],
    development: [
      `Cuota pactada PMT (UF + 2%): ${formatUF(EJ_CAE_VIGENTE.dividendoUF, 2)} (${formatCLP(EJ_CAE_VIGENTE.dividendoMensual)} con UF referencial).`,
      `Tope 10% de la renta bruta (Ley 20.634): ${formatCLP(EJ_CAE_REBAJA.rebajaDiezPct.cuotaTope10PctCLP)} mensuales.`,
      `Subsidio estatal mensual estimado: ${formatCLP(EJ_CAE_REBAJA.rebajaDiezPct.subsidioEstatalMensualCLP)} (no se devuelve).`,
    ],
    result: `Con rebaja al 10% pagarías ${formatCLP(EJ_CAE_REBAJA.rebajaDiezPct.cuotaEfectivaCLP)} al mes en vez de ${formatCLP(EJ_CAE_VIGENTE.dividendoMensual)}.`,
  },
};

export const CREDITO_CAE_SEO_OVERRIDE_V2: SeoOverridePatch = {
  seoTitle: 'Simulador CAE 2026: cuota UF, rebaja 10% y prepago', // 50 chars
  seoDescription:
    'Simulador CAE en UF + 2% (Ley 20.634): calcula cuota futura, deuda vigente con calendario, rebaja al 10% de renta, prepago mínimo y aviso TGR.',
};

export function buildCreditoCaeQuickAnswerV2(
  ctx: Bloque13QuickAnswerContext = { uf: UF.valor },
): QuickAnswer {
  const saldosUF = [150, 300, 500];
  const rows = saldosUF.map((saldoUF) => {
    const r = calculateCreditoCAE({
      modo: 'deuda_vigente',
      saldoVigenteUF: saldoUF,
      cuotasRestantes: 120,
      tasaAnual: 2,
      valorUF: ctx.uf,
    });
    return [
      `${saldoUF} UF`,
      formatUF(r.dividendoUF, 2),
      formatCLP(r.dividendoMensual),
      formatCLP(r.totalIntereses),
    ];
  });

  return {
    h1: 'Simulador CAE 2026: cuota en UF, rebaja al 10% y prepago',
    ...withLinks([
      'El Crédito con Aval del Estado (CAE) opera en UF con tasa real fija de ',
      { text: 'UF + 2% anual (Ley 20.634)', href: URL_BCN_LEY_20634 },
      '. Si estás al día puedes solicitar en ',
      { text: 'Comisión Ingresa', href: URL_INGRESA_REBAJA_10 },
      ' la rebaja de cuota al 10% de tu renta bruta promedio de los últimos 12 meses (el Fisco subsidia la diferencia) o prepagar desde el 10% del capital adeudado (',
      { text: 'Ley 20.027', href: URL_BCN_LEY_20027 },
      ').',
    ]),
    example: {
      caption:
        'Cuota vigente a 10 años (120 cuotas) con tasa real UF + 2% anual, convertida con la UF referencial del sitio.',
      headers: ['Saldo CAE', 'Cuota (UF)', 'Cuota aprox. (CLP)', 'Intereses totales'],
      rows,
    },
  };
}

export function createCreditoCaeAdapter(live?: LiveCalculationValues): CalculateFn {
  return (inputs) => {
    const modoRaw = inputs.modo;
    const modo: ModoCreditoCAE =
      modoRaw === 'deuda_vigente' || modoRaw === 'rebaja_tgr_prepago'
        ? modoRaw
        : 'futuro_estudiante';

    const result = calculateCreditoCAE({
      modo,
      montoCredito: coerceNumber(inputs.montoCredito, 0),
      arancelAnual: coerceNumber(inputs.arancelAnual, 0),
      aniosCarrera: coerceNumber(inputs.aniosCarrera, 0),
      saldoVigenteUF: coerceNumber(inputs.saldoVigenteUF, 0) || undefined,
      cuotasRestantes: coerceNumber(inputs.cuotasRestantes, 0) || undefined,
      tasaAnual: coerceNumber(inputs.tasaAnual, 2),
      plazoMeses: coerceNumber(inputs.plazoMeses, 180),
      tieneGarantiaEstatal: coerceBool(inputs.tieneGarantiaEstatal, true),
      mesesGracia: coerceNumber(inputs.mesesGracia, 0),
      ingresoMensualBruto: coerceNumber(inputs.ingresoMensualBruto, 0),
      rentaBrutaPromedio12m: coerceNumber(inputs.rentaBrutaPromedio12m, 0) || undefined,
      montoPrepago: coerceNumber(inputs.montoPrepago, 0),
      valorUF: live?.valorUF,
    });
    return creditoCAEToResults(result);
  };
}

// ============================================
// 2. FINIQUITO 2.0 (`finiquito`)
// ============================================

export const FINIQUITO_INPUTS_V2: CalculatorInput[] = [
  {
    id: 'ultimoSueldo',
    label: 'Último sueldo bruto mensual (Art. 172)',
    type: 'number',
    unit: 'CLP',
    placeholder: '$1.000.000',
    required: true,
    min: 0,
  },
  {
    id: 'causaTermino',
    label: 'Causal de término de contrato',
    type: 'select',
    required: true,
    defaultValue: 'necesidades_empresa',
    options: [
      { value: 'necesidades_empresa', label: 'Necesidades de la empresa (Art. 161)' },
      { value: 'renuncia', label: 'Renuncia voluntaria (Art. 159 N°2)' },
      { value: 'mutuo_acuerdo', label: 'Mutuo acuerdo (Art. 159 N°1)' },
      { value: 'vencimiento_plazo', label: 'Vencimiento del plazo (Art. 159 N°4)' },
      { value: 'obra_faena', label: 'Conclusión de obra o faena (Art. 159 N°5)' },
      { value: 'despido', label: 'Despido (genérico)' },
      { value: 'incumplimiento', label: 'Incumplimiento grave (Art. 160)' },
      { value: 'caso_fortuito', label: 'Caso fortuito o fuerza mayor (Art. 159 N°6)' },
      { value: 'muerte_trabajador', label: 'Muerte del trabajador (Art. 159 N°3)' },
      { value: 'jubilacion', label: 'Jubilación' },
    ],
  },
  {
    id: 'fechaIngreso',
    label: 'Fecha de ingreso al contrato (AAAA-MM-DD, opcional)',
    type: 'text',
    placeholder: '2022-03-01',
    required: false,
    tooltip:
      'Si completas fecha de ingreso y fecha de término, calculamos automáticamente años de servicio (regla > 6 meses Art. 163) y días exactos de vacaciones proporcionales.',
  },
  {
    id: 'fechaTermino',
    label: 'Fecha de término del contrato (AAAA-MM-DD, opcional)',
    type: 'text',
    placeholder: '2026-10-20',
    required: false,
    tooltip:
      'Proyecta el feriado proporcional a días corridos sumando sábados, domingos y festivos (DT) y, junto a fecha de ingreso, calcula antigüedad exacta.',
  },
  {
    id: 'añosTrabajados',
    label: 'Años trabajados (si no ingresas fechas exactas)',
    type: 'number',
    unit: 'years',
    placeholder: '4',
    required: false,
    min: 0,
    defaultValue: 0,
  },
  {
    id: 'mesesTrabajados',
    label: 'Meses adicionales (fracción de año)',
    type: 'number',
    unit: 'months',
    placeholder: '0',
    required: false,
    min: 0,
    max: 11,
    defaultValue: 0,
  },
  {
    id: 'zonaExtrema',
    label: '¿Trabajas en zona extrema? (20 días hábiles/año, Art. 67)',
    type: 'boolean',
    required: false,
    defaultValue: false,
    tooltip:
      'Aplica en Regiones de Arica y Parinacota (XV), Aysén (XI), Magallanes (XII) y Provincia de Palena: 20 días hábiles anuales en vez de 15.',
  },
  {
    id: 'aporteEmpleadorAfc',
    label: 'Descuento aporte empleador AFC (CLP, solo Art. 161)',
    type: 'number',
    unit: 'CLP',
    placeholder: '$0',
    required: false,
    min: 0,
    defaultValue: 0,
    visibleWhen: { inputId: 'causaTermino', value: 'necesidades_empresa' },
    tooltip:
      'Monto del certificado AFC (aporte empleador CIC + rentabilidad − comisiones). Solo descontable de la indemnización por años en causal Art. 161 (Art. 13 Ley 19.728).',
  },
  {
    id: 'remuneracionMes1',
    label: 'Renta variable: remuneración mes -1 (opcional)',
    type: 'number',
    unit: 'CLP',
    placeholder: '$0',
    required: false,
    min: 0,
    tooltip:
      'Si tienes sueldo variable (comisiones/tratos), ingresa las últimas 3 remuneraciones íntegras: usamos su promedio respetando tope 90 UF (Art. 172 CdT).',
  },
  {
    id: 'remuneracionMes2',
    label: 'Renta variable: remuneración mes -2 (opcional)',
    type: 'number',
    unit: 'CLP',
    placeholder: '$0',
    required: false,
    min: 0,
  },
  {
    id: 'remuneracionMes3',
    label: 'Renta variable: remuneración mes -3 (opcional)',
    type: 'number',
    unit: 'CLP',
    placeholder: '$0',
    required: false,
    min: 0,
  },
  {
    id: 'diasVacacionesPendientes',
    label: 'Días hábiles de vacaciones pendientes (año en curso)',
    type: 'number',
    unit: 'days',
    placeholder: '0',
    required: false,
    min: 0,
    defaultValue: 0,
  },
  {
    id: 'vacacionesAniosAnteriores',
    label: 'Días de feriado pendiente de años anteriores',
    type: 'number',
    unit: 'days',
    placeholder: '0',
    required: false,
    min: 0,
    defaultValue: 0,
    tooltip: 'Se pagan siempre al término del contrato (Art. 73 CdT).',
  },
  {
    id: 'diasTrabajadosUltimoMes',
    label: 'Días trabajados último mes (sueldo pendiente)',
    type: 'number',
    unit: 'days',
    placeholder: '0',
    required: false,
    min: 0,
    max: 31,
    defaultValue: 0,
  },
  {
    id: 'tieneGratificacion',
    label: '¿Incluir gratificación proporcional?',
    type: 'boolean',
    required: false,
    defaultValue: false,
  },
  {
    id: 'horasExtraPromedio',
    label: 'Horas extra pendientes (CLP)',
    type: 'number',
    unit: 'CLP',
    placeholder: '0',
    required: false,
    min: 0,
    defaultValue: 0,
  },
  {
    id: 'bonosHabituales',
    label: 'Bonos habituales pendientes (CLP)',
    type: 'number',
    unit: 'CLP',
    placeholder: '0',
    required: false,
    min: 0,
    defaultValue: 0,
  },
  {
    id: 'sueldoPromedio',
    label: 'Sueldo promedio directo (opcional, si no ingresas los 3 meses)',
    type: 'number',
    unit: 'CLP',
    placeholder: '0',
    required: false,
    min: 0,
  },
  {
    id: 'diasAdicionalesConvenio',
    label: 'Días feriado extra por convenio',
    type: 'number',
    unit: 'days',
    placeholder: '0',
    required: false,
    min: 0,
    defaultValue: 0,
  },
  {
    id: 'incluyeAvisoPrevio',
    label: '¿Pagar indemnización sustitutiva de aviso previo (30 días)?',
    type: 'boolean',
    required: false,
    defaultValue: false,
    tooltip: 'Actívalo solo si el empleador NO dio aviso con 30 días de anticipación (Art. 162, tope 90 UF).',
  },
  {
    id: 'recargoArt168Pct',
    label: 'Escenario recargo Art. 168 (solo sentencia judicial)',
    type: 'select',
    required: false,
    defaultValue: '0',
    options: [
      { value: '0', label: '0% — sin recargo (default)' },
      { value: '30', label: '30% — Art. 161 improcedente' },
      { value: '50', label: '50% — despido injustificado / sin causal' },
      { value: '80', label: '80% — causal indebida (Art. 160)' },
      { value: '100', label: '100% — aplicación indebida grave' },
    ],
  },
];

export const FINIQUITO_SOURCES_V2: CalculatorSource[] = [
  {
    name: 'BCN — Código del Trabajo (Arts. 67, 73, 159–172)',
    url: URL_BCN_CODIGO_TRABAJO,
    note: 'Feriado legal y zona extrema (20 días), indemnización Art. 163 (tope 11 años) y base 90 UF / promedio 3m',
  },
  {
    name: 'BCN — Ley 19.728, Art. 13 (Descuento aporte empleador AFC)',
    url: URL_BCN_LEY_19728,
    note: 'Imputación del aporte patronal a la CIC solo sobre indemnización por Art. 161',
  },
  {
    name: 'DT — Feriado proporcional en días corridos',
    url: URL_DT_FERIADO_CORRIDOS,
    note: 'Proyección desde el día siguiente al término sumando sábados, domingos y festivos',
  },
  {
    name: 'DT — Tope de 90 UF en indemnizaciones (Art. 172)',
    url: URL_DT_TOPE_90_UF,
    note: 'Límite mensual de 90 UF del último día del mes anterior al pago',
  },
];

export const FINIQUITO_FAQ_V2: FAQItem[] = [
  {
    question: '¿Cómo funciona el descuento del aporte del empleador a la AFC?',
    answer:
      'Según el Art. 13 de la Ley 19.728, cuando el despido es por Necesidades de la Empresa (Art. 161), el empleador puede descontar de la indemnización por años de servicio lo que aportó a tu Cuenta Individual de Cesantía (CIC) más rentabilidad menos comisiones, según certificado AFC. Nunca puede descontarse de vacaciones ni superar la indemnización por años, y no aplica en renuncia ni otras causales.',
  },
  {
    question: '¿Cómo se calculan los años de servicio con fechas exactas?',
    answer:
      'El Art. 163 del Código del Trabajo exige al menos 1 año de servicio para indemnización por años; cumplido el primer año, toda fracción superior a 6 meses (por ejemplo 3 años, 6 meses y 1 día) cuenta como 1 año adicional, con tope de 11 años para contratos celebrados desde el 14 de agosto de 1981.',
  },
  {
    question: '¿Cuántos días de vacaciones corresponden en zona extrema?',
    answer:
      'Según el Art. 67 inciso 2° del Código del Trabajo, quienes trabajan en las regiones de Arica y Parinacota (XV), Aysén (XI), Magallanes (XII) y en la Provincia de Palena devengan 20 días hábiles anuales de feriado (1,67 días/mes) en vez de los 15 días hábiles generales.',
  },
  {
    question: '¿Cómo se calcula el finiquito con sueldo variable (comisiones o bonos)?',
    answer:
      'El Art. 172 del Código del Trabajo establece que en remuneraciones variables la base de indemnización es el promedio de las últimas 3 remuneraciones íntegras mensuales, respetando siempre el tope legal de 90 UF para indemnización por años y aviso previo.',
  },
];

const EJ_FIN_V2 = calculateFiniquito({
  ultimoSueldo: 1_000_000,
  fechaIngreso: '2022-03-01',
  fechaTermino: '2026-10-20',
  causaTermino: 'necesidades_empresa',
  incluyeAvisoPrevio: true,
  tieneGratificacion: false,
  aporteEmpleadorAfc: 650_000,
  valorUF: UF.valor,
});

export const FINIQUITO_METHODOLOGY_V2: CalculatorMethodology = {
  summary:
    'Calcula el finiquito bruto, el descuento legal del aporte empleador AFC (Art. 13 Ley 19.728, solo Art. 161) y el total líquido a recibir, integrando fechas exactas de contrato, zona extrema (20 días/año) y promedio de renta variable de 3 meses con tope de 90 UF.',
  calculationSteps: [
    'Si se informan fecha de ingreso y término, determina antigüedad exacta en años, meses y días; aplica la regla Art. 163 (> 6 meses suma 1 año, tope 11 años para contratos desde el 14-ago-1981).',
    'Determina la remuneración base (promedio de las últimas 3 remuneraciones variables si se informan, o último sueldo) y aplica el tope de 90 UF (Art. 172) exclusivamente a indemnización por años y aviso previo.',
    'Calcula vacaciones proporcionales a razón de 15 días hábiles/año (o 20 en zona extrema, Art. 67) y, con fecha de término, las proyecta a días corridos sumando fines de semana y feriados nacionales (DT).',
    'Suma todos los haberes (finiquito bruto) y, únicamente en causal Art. 161, resta el aporte empleador AFC informado hasta el tope de la indemnización por años para obtener el total líquido a recibir.',
  ],
  assumptions: [
    'El aporte empleador AFC ingresado corresponde al monto certificado por AFC Chile (cotización patronal CIC + rentabilidad − costos de administración).',
    'Las vacaciones proyectadas consideran feriados nacionales vigentes, sin feriados regionales extraordinarios.',
  ],
  limitations: [
    'No reemplaza el finiquito ratificado ante ministro de fe ni verifica cotizaciones previsionales al día (Ley Bustos).',
    'Recargos Art. 168 solo proceden mediante sentencia judicial o acuerdo expreso.',
  ],
  workedExample: {
    title: 'Ejemplo: Despido Art. 161 con fechas exactas (01-03-2022 al 20-10-2026) y descuento AFC',
    inputs: [
      'Remuneración mensual: $1.000.000 · Causal: Necesidades de la Empresa (Art. 161)',
      'Ingreso: 01-03-2022 · Término: 20-10-2026 (4 años, 7 meses y 19 días → 5 años Art. 163)',
      'Sin aviso previo (30 días) · Aporte empleador AFC certificado: $650.000',
    ],
    development: [
      `Indemnización por años (${EJ_FIN_V2.desglose.añosIndemnizacion} años): ${formatCLP(EJ_FIN_V2.indemnizacion)}`,
      `Aviso previo (Art. 162): ${formatCLP(EJ_FIN_V2.indemnizacionAvisoPrevio)}`,
      `Vacaciones proporcionales (${String(EJ_FIN_V2.desglose.diasVacaciones).replace('.', ',')} días corridos): ${formatCLP(EJ_FIN_V2.vacacionesProporcionales)}`,
      `Finiquito bruto: ${formatCLP(EJ_FIN_V2.totalFiniquitoBruto)} − Descuento aporte empleador AFC: ${formatCLP(EJ_FIN_V2.descuentoAporteEmpleadorAfc)}`,
    ],
    result: `Total líquido a recibir: ${formatCLP(EJ_FIN_V2.totalLiquidoARecibir)}.`,
  },
};

export const FINIQUITO_SEO_OVERRIDE_V2: SeoOverridePatch = {
  seoTitle: 'Calculadora de finiquito Chile 2026: fechas y AFC', // 49 chars
  seoDescription:
    'Calcula tu finiquito en Chile con fechas exactas, indemnización (tope 90 UF), vacaciones en zona extrema, renta variable 3 meses y descuento AFC Art. 161.',
};

export function buildFiniquitoQuickAnswerV2(
  ctx: Bloque13QuickAnswerContext = { uf: UF.valor },
): QuickAnswer {
  const casos: Array<[number, string, number]> = [
    [INGRESO_MINIMO.mensual, '2024-03-01', 0],
    [1_000_000, '2021-03-01', 500_000],
    [1_500_000, '2018-03-01', 900_000],
  ];
  const rows = casos.map(([sueldo, ingreso, afc]) => {
    const r = calculateFiniquito({
      ultimoSueldo: sueldo,
      fechaIngreso: ingreso,
      fechaTermino: '2026-10-20',
      causaTermino: 'necesidades_empresa',
      incluyeAvisoPrevio: true,
      tieneGratificacion: false,
      aporteEmpleadorAfc: afc,
      valorUF: ctx.uf,
    });
    return [
      formatCLP(sueldo),
      `${r.desglose.añosIndemnizacion} años`,
      formatCLP(r.totalFiniquitoBruto),
      formatCLP(r.descuentoAporteEmpleadorAfc),
      formatCLP(r.totalLiquidoARecibir),
    ];
  });

  return {
    h1: 'Calculadora de finiquito Chile 2026: fechas exactas, vacaciones y descuento AFC',
    ...withLinks([
      `En un despido por Necesidades de la Empresa (Art. 161) con al menos 1 año, corresponden ${INDEMNIZACION.dias_por_año} días por año y fracción superior a 6 meses (máximo ${INDEMNIZACION.tope_años} años y base topeada en ${INDEMNIZACION.tope_uf_mensual} UF, `,
      { text: 'Código del Trabajo Arts. 163 y 172', href: URL_BCN_CODIGO_TRABAJO },
      '), feriado proporcional en días corridos (15 días/año o 20 en zona extrema, ',
      { text: 'DT', href: URL_DT_FERIADO_CORRIDOS },
      ') y el empleador puede descontar de la indemnización su aporte a la CIC (',
      { text: 'Art. 13 Ley 19.728', href: URL_BCN_LEY_19728 },
      ').',
    ]),
    example: {
      caption:
        'Despido Art. 161 sin aviso previo (término 20-10-2026) con ejemplo de imputación de aporte empleador AFC.',
      headers: ['Sueldo', 'Años Art. 163', 'Finiquito bruto', 'Descuento AFC', 'Total líquido'],
      rows,
    },
  };
}

export function createFiniquitoAdapter(live?: LiveCalculationValues): CalculateFn {
  return (inputs) => {
    let recargo = coerceNumber(inputs.recargoArt168Pct, 0) as 0 | 30 | 50 | 80 | 100;
    if (
      !inputs.recargoArt168Pct &&
      (inputs.tieneMulta168 === true || inputs.tieneMulta168 === 'true')
    ) {
      recargo = 50;
    }
    if (![0, 30, 50, 80, 100].includes(recargo)) recargo = 0;

    const result = calculateFiniquito({
      ultimoSueldo: coerceNumber(inputs.ultimoSueldo),
      añosTrabajados: coerceNumber(inputs.añosTrabajados, 0),
      mesesTrabajados: coerceNumber(inputs.mesesTrabajados, 0),
      diasVacacionesPendientes: coerceNumber(inputs.diasVacacionesPendientes, 0),
      causaTermino: (inputs.causaTermino || 'necesidades_empresa') as FiniquitoInput['causaTermino'],
      tieneGratificacion:
        inputs.tieneGratificacion !== false && inputs.tieneGratificacion !== 'false',
      horasExtraPromedio: coerceNumber(inputs.horasExtraPromedio, 0),
      bonosHabituales: coerceNumber(inputs.bonosHabituales, 0),
      diasTrabajadosUltimoMes: coerceNumber(inputs.diasTrabajadosUltimoMes, 0),
      sueldoBase: coerceNumber(inputs.sueldoBase, 0) || undefined,
      fechaIngreso: typeof inputs.fechaIngreso === 'string' ? inputs.fechaIngreso.trim() : undefined,
      fechaInicio: typeof inputs.fechaInicio === 'string' ? inputs.fechaInicio.trim() : undefined,
      fechaTermino: typeof inputs.fechaTermino === 'string' ? inputs.fechaTermino.trim() : undefined,
      zonaExtrema: coerceBool(inputs.zonaExtrema, false),
      remuneracionMes1: coerceNumber(inputs.remuneracionMes1, 0) || undefined,
      remuneracionMes2: coerceNumber(inputs.remuneracionMes2, 0) || undefined,
      remuneracionMes3: coerceNumber(inputs.remuneracionMes3, 0) || undefined,
      aporteEmpleadorAfc: coerceNumber(inputs.aporteEmpleadorAfc, 0),
      valorUF: live?.valorUF,
      incluyeAvisoPrevio: coerceBool(inputs.incluyeAvisoPrevio),
      recargoArt168Pct: recargo,
      vacacionesAniosAnteriores: coerceNumber(inputs.vacacionesAniosAnteriores, 0),
      sueldoPromedio: coerceNumber(inputs.sueldoPromedio, 0),
      diasAdicionalesConvenio: coerceNumber(inputs.diasAdicionalesConvenio, 0),
    });
    return finiquitoToResults(result);
  };
}

// ============================================
// 3. BOLETA DE HONORARIOS 2027 — 16% (`boleta-honorarios`)
// ============================================

export const BOLETA_HONORARIOS_INPUTS_V2: CalculatorInput[] = [
  {
    id: 'modo',
    label: 'Dirección del cálculo',
    type: 'select',
    required: true,
    defaultValue: 'bruto-a-liquido',
    options: [
      { value: 'bruto-a-liquido', label: 'De bruto a líquido (sé cuánto cobro en la boleta)' },
      { value: 'liquido-a-bruto', label: 'De líquido a bruto (sé cuánto quiero recibir en mano)' },
    ],
  },
  {
    id: 'montoBruto',
    label: 'Monto (bruto o líquido según dirección)',
    type: 'number',
    unit: 'CLP',
    placeholder: '$1.000.000',
    required: true,
    min: 0,
  },
  {
    id: 'ano',
    label: 'Año de emisión de la boleta (Ley 21.133)',
    type: 'select',
    required: true,
    defaultValue: String(contextoHonorarios().anioSelector),
    options: [
      { value: '2026', label: `2026 (${formatTasa(RETENCION_HONORARIOS_CALENDARIO[2026])})` },
      {
        value: '2027',
        label: `2027 (${formatTasa(RETENCION_HONORARIOS_CALENDARIO[2027])} · desde 1 ene 2027)`,
      },
      {
        value: '2028',
        label: `2028 (${formatTasa(RETENCION_HONORARIOS_CALENDARIO[2028])} · régimen definitivo)`,
      },
    ],
    tooltip:
      'Se aplica la tasa del año comercial en que emites la boleta (SII): 15,25% en 2026, 16,00% desde el 1 de enero de 2027 y 17,00% en 2028.',
  },
  {
    id: 'moneda',
    label: 'Mostrar también en UF',
    type: 'select',
    required: false,
    defaultValue: 'CLP',
    options: [
      { value: 'CLP', label: 'Solo CLP' },
      { value: 'UF', label: 'CLP + equivalente UF' },
    ],
  },
  {
    id: 'calcularCostoEmpleador',
    label: '¿Mostrar costo total para el pagador (bruto)?',
    type: 'boolean',
    required: false,
    defaultValue: false,
  },
];

export const BOLETA_HONORARIOS_SOURCES_V2: CalculatorSource[] = [
  {
    name: 'SII — Aumento gradual de retención (Ley 21.133)',
    url: URL_SII_AUMENTO_GRADUAL,
    note: 'Calendario oficial: 15,25% (2026), 16,00% (2027) y 17,00% (2028)',
  },
  {
    name: 'BCN — Ley 21.133',
    url: URL_BCN_LEY_21133,
    note: 'Incorporación gradual de trabajadores a honorarios a regímenes de protección social',
  },
  {
    name: 'SII — Tasa de retención según año de emisión (FAQ 001.140.3611)',
    url: URL_SII_FAQ_TASA_ANIO,
    note: 'Aplica la tasa vigente en la fecha de emisión de la boleta',
  },
  {
    name: 'SII — Portal Boletas de Honorarios Electrónicas',
    url: URL_SII_BOLETAS,
    note: 'Emisión, retención automática y consulta de boletas',
  },
];

export const BOLETA_HONORARIOS_FAQ_V2: FAQItem[] = [
  {
    question: '¿Cuánto sube la retención de boleta de honorarios en 2027?',
    answer:
      'El 1 de enero de 2027 la retención legal sube de 15,25% (2026) a 16,00% (+0,75 puntos porcentuales), según el calendario gradual de la Ley 21.133. Por cada $1.000.000 brutos, la retención pasa de $152.500 a $160.000.',
  },
  {
    question: '¿Cuándo llega al 17% definitivo la retención de honorarios?',
    answer:
      'El aumento gradual de la Ley 21.133 alcanza su tasa definitiva de 17,00% el 1 de enero de 2028 (después de 15,25% en 2026 y 16,00% en 2027).',
  },
  {
    question: '¿Cómo calcular el monto bruto si quiero recibir un líquido exacto en 2026 o 2027?',
    answer:
      'Divide el monto líquido deseado por (1 − tasa): en 2026 divide por 0,8475 (15,25%) y en 2027 divide por 0,84 (16,00%). Por ejemplo, para recibir $840.000 líquidos en 2027 debes emitir una boleta por $1.000.000 brutos.',
  },
  {
    question: '¿Qué tasa aplica si trabajé en diciembre 2026 pero emito la boleta en enero 2027?',
    answer:
      'Según el SII, siempre rige la tasa del año comercial en que se emite la boleta. Si la emites desde el 1 de enero de 2027 corresponde 16,00%, aunque el servicio se haya prestado en diciembre de 2026.',
  },
];

const EJ_HON_2026 = calculateBoletaHonorarios({ montoBruto: 1_000_000, anio: 2026 });
const EJ_HON_2027 = calculateBoletaHonorarios({ montoBruto: 1_000_000, anio: 2027 });
const EJ_HON_INV_2027 = calculateBoletaHonorarios({
  montoBruto: 840_000,
  anio: 2027,
  modo: 'liquido-a-bruto',
});

export const BOLETA_HONORARIOS_METHODOLOGY_V2: CalculatorMethodology = {
  summary:
    'Calcula bruto, retención SII y líquido de una boleta de honorarios en ambos sentidos para 2026 (15,25%), 2027 (16,00%, vigente desde 1 ene 2027) y 2028 (17,00%) según la Ley 21.133, e incluye comparativa directa 2026 vs 2027.',
  calculationSteps: [
    'Selecciona la tasa legal del calendario Ley 21.133 según el año de emisión (15,25% en 2026, 16,00% en 2027 y 17,00% en 2028).',
    'En modo bruto → líquido: calcula retención = bruto × tasa y líquido = bruto − retención.',
    'En modo líquido → bruto: reconstruye bruto = redondear(líquido ÷ (1 − tasa)) para asegurar el monto exacto a recibir.',
    'Calcula en paralelo el equivalente del mismo monto entre 2026 (15,25%) y 2027 (16,00%) para cuantificar el impacto del cambio de año.',
  ],
  assumptions: [
    'Boleta de honorarios electrónica chilena emitida a receptor obligado a retener (sin exención de 10 UTM, SII).',
    'La retención financia cotizaciones previsionales en Operación Renta y no se descuenta dos veces del líquido.',
  ],
  limitations: [
    'La retención mensual es un abono y no equivale al impuesto global complementario ni a la liquidación final de Operación Renta.',
    'No simula elección entre cobertura previsional total o parcial en el Formulario 22.',
  ],
  workedExample: {
    title: 'Ejemplo comparativo: boleta de $1.000.000 brutos en 2026 (15,25%) vs 2027 (16,00%)',
    inputs: [
      'Monto bruto: $1.000.000',
      'Tasas Ley 21.133: 15,25% (2026) y 16,00% (desde el 1 de enero de 2027)',
    ],
    development: [
      `Año 2026 (15,25%): retención ${formatCLP(EJ_HON_2026.retencion)} → líquido ${formatCLP(EJ_HON_2026.montoLiquido)}.`,
      `Año 2027 (16,00%): retención ${formatCLP(EJ_HON_2027.retencion)} → líquido ${formatCLP(EJ_HON_2027.montoLiquido)}.`,
      `Impacto 2026 → 2027: +${formatCLP(EJ_HON_2027.comparativa2026vs2027.diferenciaRetencion)} de retención (${formatCLP(EJ_HON_2027.comparativa2026vs2027.diferenciaLiquido)} en el líquido).`,
      `Inverso 2027: para recibir ${formatCLP(840_000)} líquidos debes emitir ${formatCLP(EJ_HON_INV_2027.montoBruto)} brutos.`,
    ],
    result: `En 2027 recibirás ${formatCLP(EJ_HON_2027.montoLiquido)} líquidos por $1.000.000 brutos (${formatCLP(Math.abs(EJ_HON_2027.comparativa2026vs2027.diferenciaLiquido))} menos que en 2026).`,
  },
};

export const BOLETA_HONORARIOS_SEO_OVERRIDE_V2: SeoOverridePatch = {
  seoTitle: 'Boleta honorarios: retención 15,25% (2026) y 16% (2027)', // 55 chars
  seoDescription:
    'Calcula tu boleta de honorarios SII de bruto a líquido y líquido a bruto: retención 15,25% (2026), 16% (2027) y 17% (2028, Ley 21.133) con comparativa.',
};

export function buildBoletaHonorariosQuickAnswerV2(): QuickAnswer {
  const montos = [500_000, 1_000_000, 1_500_000];
  const rows = montos.map((bruto) => {
    const r26 = calculateBoletaHonorarios({ montoBruto: bruto, anio: 2026 });
    const r27 = calculateBoletaHonorarios({ montoBruto: bruto, anio: 2027 });
    const r28 = calculateBoletaHonorarios({ montoBruto: bruto, anio: 2028 });
    return [
      formatCLP(bruto),
      `${formatCLP(r26.montoLiquido)} (-${formatCLP(r26.retencion)})`,
      `${formatCLP(r27.montoLiquido)} (-${formatCLP(r27.retencion)})`,
      `${formatCLP(r28.montoLiquido)} (-${formatCLP(r28.retencion)})`,
    ];
  });

  return {
    h1: 'Calculadora de boleta de honorarios: retención 15,25% (2026) y 16% (2027)',
    ...withLinks([
      'La retención de boletas de honorarios según la ',
      { text: 'Ley 21.133 (SII)', href: URL_SII_AUMENTO_GRADUAL },
      ' es de 15,25% en 2026, sube a 16,00% el 1 de enero de 2027 y llega al 17,00% definitivo en 2028. Siempre aplica la tasa del año comercial en que se emite la boleta (',
      { text: 'SII FAQ 001.140.3611', href: URL_SII_FAQ_TASA_ANIO },
      '). Por cada $1.000.000 brutos recibes ',
      `${formatCLP(EJ_HON_2026.montoLiquido)} en 2026 y ${formatCLP(EJ_HON_2027.montoLiquido)} en 2027.`,
    ]),
    example: {
      caption:
        'Líquido a recibir y retención SII por monto bruto según año de emisión (Ley 21.133).',
      headers: ['Monto bruto', '2026 (15,25%)', '2027 (16,00%)', '2028 (17,00%)'],
      rows,
    },
  };
}

export function createBoletaHonorariosAdapter(live?: LiveCalculationValues): CalculateFn {
  return (inputs) => {
    const anioRaw = inputs.anio ?? inputs.ano;
    const anoNum = coerceNumber(anioRaw, contextoHonorarios().anioSelector);
    const anioAcotado = anioEnCalendario(anoNum);
    const modo = inputs.modo === 'liquido-a-bruto' ? 'liquido-a-bruto' : 'bruto-a-liquido';

    const result = calculateBoletaHonorarios({
      modo,
      montoBruto: coerceNumber(inputs.montoBruto),
      anio:
        anioAcotado === 2026 || anioAcotado === 2027 || anioAcotado === 2028
          ? (anioAcotado as AnioBoletaLey21133)
          : undefined,
      ano: anioAcotado,
      desgloseCotizaciones: false,
      moneda: inputs.moneda === 'UF' ? 'UF' : 'CLP',
      calcularPPM: false,
      calcularCostoEmpleador: coerceBool(inputs.calcularCostoEmpleador),
      valorUF: live?.valorUF,
      valorUTM: live?.valorUTM,
    });
    return boletaHonorariosToResults(result);
  };
}

// ============================================
// REGISTRY UNIFICADO BLOQUE 1/3 (para wiring rápido del coordinador)
// ============================================

export const UPGRADES_BLOQUE13_DEFINITIONS: Record<
  'credito-cae' | 'finiquito' | 'boleta-honorarios',
  CalculatorUpgradePatch
> = {
  'credito-cae': {
    id: 'credito-cae',
    slug: 'calculadora-credito-cae',
    lastReviewed: '2026-12-03',
    inputs: CREDITO_CAE_INPUTS_V2,
    faq: CREDITO_CAE_FAQ_V2,
    sources: CREDITO_CAE_SOURCES_V2,
    seoOverride: CREDITO_CAE_SEO_OVERRIDE_V2,
    methodology: CREDITO_CAE_METHODOLOGY_V2,
    buildQuickAnswer: buildCreditoCaeQuickAnswerV2,
    createAdapter: createCreditoCaeAdapter,
  },
  finiquito: {
    id: 'finiquito',
    slug: 'calculadora-finiquito',
    lastReviewed: '2026-12-03',
    inputs: FINIQUITO_INPUTS_V2,
    faq: FINIQUITO_FAQ_V2,
    sources: FINIQUITO_SOURCES_V2,
    seoOverride: FINIQUITO_SEO_OVERRIDE_V2,
    methodology: FINIQUITO_METHODOLOGY_V2,
    buildQuickAnswer: buildFiniquitoQuickAnswerV2,
    createAdapter: createFiniquitoAdapter,
  },
  'boleta-honorarios': {
    id: 'boleta-honorarios',
    slug: 'calculadora-boleta-honorarios',
    lastReviewed: '2026-12-03',
    inputs: BOLETA_HONORARIOS_INPUTS_V2,
    faq: BOLETA_HONORARIOS_FAQ_V2,
    sources: BOLETA_HONORARIOS_SOURCES_V2,
    seoOverride: BOLETA_HONORARIOS_SEO_OVERRIDE_V2,
    methodology: BOLETA_HONORARIOS_METHODOLOGY_V2,
    buildQuickAnswer: buildBoletaHonorariosQuickAnswerV2,
    createAdapter: createBoletaHonorariosAdapter,
  },
};

export const UPGRADES_BLOQUE13_SEO_OVERRIDES: Record<string, SeoOverridePatch> = {
  'calculadora-credito-cae': CREDITO_CAE_SEO_OVERRIDE_V2,
  'calculadora-finiquito': FINIQUITO_SEO_OVERRIDE_V2,
  'calculadora-boleta-honorarios': BOLETA_HONORARIOS_SEO_OVERRIDE_V2,
};
