// ============================================
// SENCE — Franquicia Tributaria de Capacitación
// Ley 19.518 modificada por Reforma Ley N° 21.850 (vigencia desde 2027)
// Fuentes oficiales: sence.gob.cl, sii.cl, bcn.cl
// ============================================

import { UTM } from '@/lib/values/constants';

export type TramoPlanillaSence = 'sin_derecho' | 'tramo_7_utm' | 'tramo_9_utm' | 'porcentual';

export type TramoRentaSence = 'hasta_25_utm' | 'entre_25_y_50_utm' | 'sobre_50_utm';

export const FRANQUICIA_SENCE_PARAMETROS = {
  /** Planilla anual mínima (en UTM) para acceder a la franquicia tributaria. */
  planillaMinimaUTM: 35,
  /** Corte entre tramo de 7 UTM y tramo de 9 UTM. */
  planillaCorte7a9UTM: 45,
  /** Corte sobre el cual aplica porcentaje de planilla anual. */
  planillaCortePorcentualUTM: 900,
  /** Tope fijo para planillas >= 35 UTM y < 45 UTM. */
  topeTramo7UTM: 7,
  /** Tope fijo para planillas >= 45 UTM y <= 900 UTM. */
  topeTramo9UTM: 9,
  /** Porcentaje de planilla sobre 900 UTM antes de la Ley 21.850 (hasta 2026). */
  porcentajePlanillaAnterior: 1.0,
  /** Porcentaje de planilla sobre 900 UTM bajo Ley N° 21.850 (desde 2027). */
  porcentajePlanillaLey21850: 0.7,
  /** Tramos de renta imponible mensual por trabajador (en UTM). */
  rentaCorteTramo1UTM: 25,
  rentaCorteTramo2UTM: 50,
  /** Coberturas máximas por tramo de renta (%). */
  coberturaAnterior: {
    hasta_25_utm: 100,
    entre_25_y_50_utm: 50,
    sobre_50_utm: 15,
  },
  coberturaLey21850: {
    hasta_25_utm: 80,
    entre_25_y_50_utm: 50,
    sobre_50_utm: 15,
  },
} as const;

export const REGLAS_OBLIGATORIAS_SENCE: readonly string[] = [
  'Ser contribuyente de Primera Categoría de la Ley sobre Impuesto a la Renta (excepto rentas presuntas según normativa SII/SENCE).',
  'Mantener todas las cotizaciones previsionales y de seguridad social de los trabajadores íntegramente pagadas al día.',
  'Queda estrictamente prohibido trasladar, descontar o cobrar el copago obligatorio de la empresa al trabajador.',
  'Registrar asistencia mediante sistemas digitales en tiempo real exigidos por SENCE (biometría o ClaveÚnica según modalidad).',
  'Acreditar el gasto y la liquidación anual ante SENCE/OTIC y declararlo correctamente en la Operación Renta ante el SII.',
];

export interface ResultadoTopePlanillaSence {
  planillaAnualCLP: number;
  valorUTM: number;
  planillaEnUTM: number;
  tramoPlanilla: TramoPlanillaSence;
  topeAnteriorUTM: number;
  topeAnteriorCLP: number;
  topeLey21850UTM: number;
  topeLey21850CLP: number;
  diferenciaTopeUTM: number;
  diferenciaTopeCLP: number;
  tasaPlanillaAnteriorPct: number | null;
  tasaPlanillaLey21850Pct: number | null;
}

export interface ResultadoCoberturaTrabajadorSence {
  rentaMensualImponibleCLP: number;
  valorUTM: number;
  rentaEnUTM: number;
  tramoRenta: TramoRentaSence;
  coberturaAnteriorPct: number;
  copagoAnteriorPct: number;
  coberturaLey21850Pct: number;
  copagoLey21850Pct: number;
}

export interface EscenarioRegimenSence {
  topeAnualUTM: number;
  topeAnualCLP: number;
  coberturaPct: number;
  copagoMinimoPct: number;
  creditoBrutoPorTrabajadorCLP: number;
  creditoBrutoTotalCLP: number;
  ahorroTributarioEfectivoCLP: number;
  copagoEmpresaPorTrabajadorCLP: number;
  copagoEmpresaTotalCLP: number;
  excedeTopeAnual: boolean;
  excedenteSobreTopeCLP: number;
}

export interface SimulacionFranquiciaSenceInput {
  planillaAnualImponibleCLP: number;
  rentaMensualTrabajadorCLP: number;
  costoCursoPorTrabajadorCLP: number;
  /**
   * Monto imputable SENCE por trabajador (valor-hora oficial × horas del curso según modalidad).
   * Si se omite (`undefined`), se aplica la cobertura sobre el costo completo del curso.
   */
  montoImputablePorTrabajadorCLP?: number;
  cantidadTrabajadores?: number;
  esPrimeraCategoria?: boolean;
  cotizacionesAlDia?: boolean;
  valorUTM?: number;
}

export interface SimulacionFranquiciaSenceResult {
  elegible: boolean;
  motivosInhabilidad: string[];
  valorUTM: number;
  planillaAnualImponibleCLP: number;
  planillaEnUTM: number;
  tramoPlanilla: TramoPlanillaSence;
  rentaMensualTrabajadorCLP: number;
  rentaEnUTM: number;
  tramoRenta: TramoRentaSence;
  cantidadTrabajadores: number;
  costoCursoPorTrabajadorCLP: number;
  costoTotalCapacitacionCLP: number;
  baseImputablePorTrabajadorCLP: number;
  baseImputableTotalCLP: number;
  excedenteNoImputableCLP: number;
  regimenAnterior: EscenarioRegimenSence;
  ley21850: EscenarioRegimenSence;
  impactoReforma: {
    diferenciaTopeAnualCLP: number;
    diferenciaAhorroTributarioCLP: number;
    mayorCopagoEmpresaCLP: number;
  };
  alertaPlanillaLimite900UTM: boolean;
  reglasObligatorias: readonly string[];
}

function sanitizarMonto(valor: number): number {
  if (!Number.isFinite(valor) || valor < 0) return 0;
  return valor;
}

function sanitizarUTM(valorUTM?: number): number {
  if (typeof valorUTM === 'number' && Number.isFinite(valorUTM) && valorUTM > 0) {
    return valorUTM;
  }
  return UTM.valor;
}

/**
 * Calcula el tope anual de Franquicia Tributaria SENCE según la planilla anual
 * de remuneraciones imponibles, comparando el esquema anterior (hasta 2026)
 * contra la reforma de la Ley N° 21.850 (vigente desde 2027).
 */
export function calcularTopeAnualFranquicia(
  planillaAnualCLP: number,
  valorUTMInput?: number,
): ResultadoTopePlanillaSence {
  const planilla = sanitizarMonto(planillaAnualCLP);
  const valorUTM = sanitizarUTM(valorUTMInput);
  const planillaEnUTM = planilla / valorUTM;

  let tramoPlanilla: TramoPlanillaSence;
  let topeAnteriorUTM = 0;
  let topeLey21850UTM = 0;
  let tasaPlanillaAnteriorPct: number | null = null;
  let tasaPlanillaLey21850Pct: number | null = null;

  if (planillaEnUTM < FRANQUICIA_SENCE_PARAMETROS.planillaMinimaUTM) {
    tramoPlanilla = 'sin_derecho';
  } else if (planillaEnUTM < FRANQUICIA_SENCE_PARAMETROS.planillaCorte7a9UTM) {
    tramoPlanilla = 'tramo_7_utm';
    topeAnteriorUTM = FRANQUICIA_SENCE_PARAMETROS.topeTramo7UTM;
    topeLey21850UTM = FRANQUICIA_SENCE_PARAMETROS.topeTramo7UTM;
  } else if (planillaEnUTM <= FRANQUICIA_SENCE_PARAMETROS.planillaCortePorcentualUTM) {
    tramoPlanilla = 'tramo_9_utm';
    topeAnteriorUTM = FRANQUICIA_SENCE_PARAMETROS.topeTramo9UTM;
    topeLey21850UTM = FRANQUICIA_SENCE_PARAMETROS.topeTramo9UTM;
  } else {
    tramoPlanilla = 'porcentual';
    tasaPlanillaAnteriorPct = FRANQUICIA_SENCE_PARAMETROS.porcentajePlanillaAnterior;
    tasaPlanillaLey21850Pct = FRANQUICIA_SENCE_PARAMETROS.porcentajePlanillaLey21850;
    topeAnteriorUTM = planillaEnUTM * (tasaPlanillaAnteriorPct / 100);
    topeLey21850UTM = planillaEnUTM * (tasaPlanillaLey21850Pct / 100);
  }

  const topeAnteriorCLP = Math.round(topeAnteriorUTM * valorUTM);
  const topeLey21850CLP = Math.round(topeLey21850UTM * valorUTM);

  return {
    planillaAnualCLP: Math.round(planilla),
    valorUTM,
    planillaEnUTM: Math.round(planillaEnUTM * 100) / 100,
    tramoPlanilla,
    topeAnteriorUTM: Math.round(topeAnteriorUTM * 100) / 100,
    topeAnteriorCLP,
    topeLey21850UTM: Math.round(topeLey21850UTM * 100) / 100,
    topeLey21850CLP,
    diferenciaTopeUTM: Math.round((topeLey21850UTM - topeAnteriorUTM) * 100) / 100,
    diferenciaTopeCLP: topeLey21850CLP - topeAnteriorCLP,
    tasaPlanillaAnteriorPct,
    tasaPlanillaLey21850Pct,
  };
}

/**
 * Determina el porcentaje máximo de cobertura SENCE y el copago obligatorio
 * mínimo de la empresa según la renta imponible mensual del trabajador en UTM.
 */
export function calcularCoberturaTrabajador(
  rentaMensualImponibleCLP: number,
  valorUTMInput?: number,
): ResultadoCoberturaTrabajadorSence {
  const renta = sanitizarMonto(rentaMensualImponibleCLP);
  const valorUTM = sanitizarUTM(valorUTMInput);
  const rentaEnUTM = renta / valorUTM;

  let tramoRenta: TramoRentaSence;
  if (rentaEnUTM <= FRANQUICIA_SENCE_PARAMETROS.rentaCorteTramo1UTM) {
    tramoRenta = 'hasta_25_utm';
  } else if (rentaEnUTM <= FRANQUICIA_SENCE_PARAMETROS.rentaCorteTramo2UTM) {
    tramoRenta = 'entre_25_y_50_utm';
  } else {
    tramoRenta = 'sobre_50_utm';
  }

  const coberturaAnteriorPct = FRANQUICIA_SENCE_PARAMETROS.coberturaAnterior[tramoRenta];
  const coberturaLey21850Pct = FRANQUICIA_SENCE_PARAMETROS.coberturaLey21850[tramoRenta];

  return {
    rentaMensualImponibleCLP: Math.round(renta),
    valorUTM,
    rentaEnUTM: Math.round(rentaEnUTM * 100) / 100,
    tramoRenta,
    coberturaAnteriorPct,
    copagoAnteriorPct: 100 - coberturaAnteriorPct,
    coberturaLey21850Pct,
    copagoLey21850Pct: 100 - coberturaLey21850Pct,
  };
}

function resolverEscenarioRegimen(params: {
  elegible: boolean;
  topeAnualUTM: number;
  topeAnualCLP: number;
  coberturaPct: number;
  costoCursoPorTrabajadorCLP: number;
  baseImputablePorTrabajadorCLP: number;
  cantidadTrabajadores: number;
}): EscenarioRegimenSence {
  const {
    elegible,
    topeAnualUTM,
    topeAnualCLP,
    coberturaPct,
    costoCursoPorTrabajadorCLP,
    baseImputablePorTrabajadorCLP,
    cantidadTrabajadores,
  } = params;
  const costoTotal = Math.round(costoCursoPorTrabajadorCLP * cantidadTrabajadores);
  const baseImputableTotal = Math.round(baseImputablePorTrabajadorCLP * cantidadTrabajadores);
  const copagoMinimoPct = 100 - coberturaPct;

  if (!elegible || costoTotal <= 0) {
    return {
      topeAnualUTM,
      topeAnualCLP,
      coberturaPct,
      copagoMinimoPct,
      creditoBrutoPorTrabajadorCLP: 0,
      creditoBrutoTotalCLP: 0,
      ahorroTributarioEfectivoCLP: 0,
      copagoEmpresaPorTrabajadorCLP: Math.round(costoCursoPorTrabajadorCLP),
      copagoEmpresaTotalCLP: costoTotal,
      excedeTopeAnual: false,
      excedenteSobreTopeCLP: 0,
    };
  }

  // La cobertura por renta se aplica sobre la base imputable SENCE (<= costo del curso),
  // pero el copago real de la empresa siempre se calcula contra el costo total facturado.
  const creditoBrutoPorTrabajadorCLP = Math.round(
    (baseImputablePorTrabajadorCLP * coberturaPct) / 100,
  );
  const creditoBrutoTotalCLP = Math.round((baseImputableTotal * coberturaPct) / 100);
  const ahorroTributarioEfectivoCLP = Math.min(creditoBrutoTotalCLP, topeAnualCLP);
  const copagoEmpresaTotalCLP = Math.max(0, costoTotal - ahorroTributarioEfectivoCLP);
  const copagoEmpresaPorTrabajadorCLP =
    cantidadTrabajadores > 0 ? Math.round(copagoEmpresaTotalCLP / cantidadTrabajadores) : 0;
  const excedenteSobreTopeCLP = Math.max(0, creditoBrutoTotalCLP - topeAnualCLP);

  return {
    topeAnualUTM,
    topeAnualCLP,
    coberturaPct,
    copagoMinimoPct,
    creditoBrutoPorTrabajadorCLP,
    creditoBrutoTotalCLP,
    ahorroTributarioEfectivoCLP,
    copagoEmpresaPorTrabajadorCLP,
    copagoEmpresaTotalCLP,
    excedeTopeAnual: excedenteSobreTopeCLP > 0,
    excedenteSobreTopeCLP,
  };
}

/**
 * Simulador completo de Franquicia Tributaria SENCE: compara el régimen previo
 * (hasta 2026: 1% planilla / 100% cobertura tramo 1) contra la Ley N° 21.850
 * (desde 2027: 0,7% planilla / 80% cobertura con 20% copago mínimo empresa).
 */
export function simularFranquiciaSence(
  input: SimulacionFranquiciaSenceInput,
): SimulacionFranquiciaSenceResult {
  const valorUTM = sanitizarUTM(input.valorUTM);
  const cantidadTrabajadores = Math.max(1, Math.floor(sanitizarMonto(input.cantidadTrabajadores ?? 1)));
  const costoCursoPorTrabajadorCLP = Math.round(sanitizarMonto(input.costoCursoPorTrabajadorCLP));
  const baseImputablePorTrabajadorCLP =
    input.montoImputablePorTrabajadorCLP === undefined
      ? costoCursoPorTrabajadorCLP
      : Math.min(
          costoCursoPorTrabajadorCLP,
          Math.round(sanitizarMonto(input.montoImputablePorTrabajadorCLP)),
        );
  const esPrimeraCategoria = input.esPrimeraCategoria ?? true;
  const cotizacionesAlDia = input.cotizacionesAlDia ?? true;

  const tope = calcularTopeAnualFranquicia(input.planillaAnualImponibleCLP, valorUTM);
  const cobertura = calcularCoberturaTrabajador(input.rentaMensualTrabajadorCLP, valorUTM);

  const motivosInhabilidad: string[] = [];
  if (!esPrimeraCategoria) {
    motivosInhabilidad.push(
      'Solo pueden utilizar la franquicia tributaria los contribuyentes de Primera Categoría de la Ley de la Renta.',
    );
  }
  if (!cotizacionesAlDia) {
    motivosInhabilidad.push(
      'Las cotizaciones previsionales y de seguridad social de los trabajadores deben estar pagadas al día.',
    );
  }
  if (tope.tramoPlanilla === 'sin_derecho') {
    motivosInhabilidad.push(
      `La planilla anual imponible (${tope.planillaEnUTM.toLocaleString('es-CL')} UTM) es inferior al mínimo legal de 35 UTM.`,
    );
  }

  const elegible = motivosInhabilidad.length === 0;
  const costoTotalCapacitacionCLP = Math.round(costoCursoPorTrabajadorCLP * cantidadTrabajadores);
  const baseImputableTotalCLP = Math.round(baseImputablePorTrabajadorCLP * cantidadTrabajadores);
  const excedenteNoImputableCLP = Math.max(0, costoTotalCapacitacionCLP - baseImputableTotalCLP);

  const regimenAnterior = resolverEscenarioRegimen({
    elegible,
    topeAnualUTM: tope.topeAnteriorUTM,
    topeAnualCLP: tope.topeAnteriorCLP,
    coberturaPct: cobertura.coberturaAnteriorPct,
    costoCursoPorTrabajadorCLP,
    baseImputablePorTrabajadorCLP,
    cantidadTrabajadores,
  });

  const ley21850 = resolverEscenarioRegimen({
    elegible,
    topeAnualUTM: tope.topeLey21850UTM,
    topeAnualCLP: tope.topeLey21850CLP,
    coberturaPct: cobertura.coberturaLey21850Pct,
    costoCursoPorTrabajadorCLP,
    baseImputablePorTrabajadorCLP,
    cantidadTrabajadores,
  });

  // Empresas entre >900 y ~1.285,7 UTM ven 0,7% por debajo del tope fijo de 9 UTM;
  // comparamos en CLP exactos (sin redondeo a 2 decimales de UTM) para no perder el borde 1.285,7 UTM.
  const alertaPlanillaLimite900UTM =
    tope.tramoPlanilla === 'porcentual' &&
    tope.topeLey21850CLP < Math.round(FRANQUICIA_SENCE_PARAMETROS.topeTramo9UTM * valorUTM);

  return {
    elegible,
    motivosInhabilidad,
    valorUTM,
    planillaAnualImponibleCLP: tope.planillaAnualCLP,
    planillaEnUTM: tope.planillaEnUTM,
    tramoPlanilla: tope.tramoPlanilla,
    rentaMensualTrabajadorCLP: cobertura.rentaMensualImponibleCLP,
    rentaEnUTM: cobertura.rentaEnUTM,
    tramoRenta: cobertura.tramoRenta,
    cantidadTrabajadores,
    costoCursoPorTrabajadorCLP,
    costoTotalCapacitacionCLP,
    baseImputablePorTrabajadorCLP,
    baseImputableTotalCLP,
    excedenteNoImputableCLP,
    regimenAnterior,
    ley21850,
    impactoReforma: {
      diferenciaTopeAnualCLP: tope.diferenciaTopeCLP,
      diferenciaAhorroTributarioCLP:
        ley21850.ahorroTributarioEfectivoCLP - regimenAnterior.ahorroTributarioEfectivoCLP,
      mayorCopagoEmpresaCLP:
        ley21850.copagoEmpresaTotalCLP - regimenAnterior.copagoEmpresaTotalCLP,
    },
    alertaPlanillaLimite900UTM,
    reglasObligatorias: REGLAS_OBLIGATORIAS_SENCE,
  };
}
