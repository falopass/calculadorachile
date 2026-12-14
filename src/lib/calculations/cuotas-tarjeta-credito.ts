// ============================================
// Calculadora de Cuotas de Tarjeta de Crédito (Chile 2026)
// Compra contado vs. cuotas (1 a 48), cuotas sin interés,
// comisión mensual, Impuesto de Timbres y Estampillas (DL 3.475)
// y CAE aproximada por TIR mensual linealizada (Guía SERNAC).
// ============================================

import type { CalculatorResult } from '@/types/calculator';

/** Tasa mensual del Impuesto de Timbres y Estampillas (DL 3.475 art. 1° N° 3). */
export const TIMBRES_TASA_MENSUAL_PCT = 0.066;

/** Tope máximo del Impuesto de Timbres y Estampillas (DL 3.475 art. 1° N° 3, desde 13 meses). */
export const TIMBRES_TOPE_PCT = 0.8;

/** Rango admitido de cuotas mensuales. */
export const CUOTAS_MIN = 1;
export const CUOTAS_MAX = 48;

export const FUENTE_CMF_TARJETA =
  'https://www.cmfchile.cl/educa/621/w3-article-27793.html';
export const FUENTE_SERNAC_CAE =
  'https://www.sernac.cl/portal/618/articles-9200_archivo_01.pdf';
export const FUENTE_SERNAC_TARJETA =
  'https://www.sernac.cl/portal/618/w3-propertyvalue-28422.html';
export const FUENTE_DL_3475 =
  'https://www.bcn.cl/leychile/navegar?idNorma=7137';

export interface CuotasTarjetaCreditoInput {
  /** Precio de la compra al contado en CLP. */
  montoCompra: number;
  /** Número de cuotas mensuales (1 a 48). */
  cuotas: number;
  /** Tasa de interés mensual en % (ej. 2.5 para 2,5% mensual). Se ignora si `cuotasSinInteres` es true. */
  tasaMensual: number;
  /** Si es true, aplica tasa 0% ("cuotas sin interés"). */
  cuotasSinInteres?: boolean;
  /** Comisión mensual de mantención o administración imputable a la compra en CLP (opcional, default 0). */
  comisionMensual?: number;
  /**
   * Si es true (default), aplica el Impuesto de Timbres y Estampillas (DL 3.475 art. 1° N° 3:
   * 0,066% mensual, tope 0,8%, cargado en el primer estado de cuenta) en compras de 2 o más cuotas.
   * Desactivar para compras en 1 cuota o modalidad exenta de 3 cuotas precio contado donde el comercio
   * recibe el pago en cuotas sin operación de crédito de dinero (FAQ SII 001.390.3438.010).
   */
  incluirImpuestoTimbres?: boolean;
}

export interface CuotasTarjetaCreditoResult {
  montoCompra: number;
  cuotas: number;
  cuotasSinInteres: boolean;
  /** Tasa mensual aplicada (%). Es 0 cuando `cuotasSinInteres` es true. */
  tasaMensualAplicada: number;
  /** Tasa anual nominal lineal de referencia (`tasaMensualAplicada × 12`, %). */
  tasaAnualNominal: number;
  /** Cuota mensual base (capital + intereses, amortización francesa), redondeada al peso. */
  cuotaBase: number;
  /** Comisión mensual de mantención/administración declarada en CLP. */
  comisionMensual: number;
  /** Cuota mensual total (`cuotaBase + comisionMensual`) en CLP. */
  cuotaMensualTotal: number;
  /** Intereses totales del financiamiento en CLP. */
  interesesTotales: number;
  /** Comisiones acumuladas en el plazo (`comisionMensual × cuotas`) en CLP. */
  comisionesTotales: number;
  /** Tasa aplicada de Impuesto de Timbres y Estampillas (%). */
  tasaImpuestoTimbresPct: number;
  /** Monto estimado del Impuesto de Timbres y Estampillas (DL 3.475) en CLP, cargado en mes 1. */
  impuestoTimbres: number;
  /** Costo Total del Crédito (CTC): capital + intereses + comisiones + impuesto de timbres. */
  costoTotalCredito: number;
  /** Diferencia en pesos respecto de comprar al contado (`costoTotalCredito − montoCompra`). */
  sobreprecioCLP: number;
  /** Sobreprecio porcentual frente al precio al contado (% con 1 decimal). */
  sobreprecioPct: number;
  /**
   * Carga Mensual Equivalente (CME / TIR mensual en %) que iguala el valor presente de los pagos
   * (cuota exacta + comisión + impuesto de timbres en mes 1) al monto de la compra.
   */
  cmeMensual: number;
  /**
   * CAE anual equivalente aproximada (% con 2 decimales), calculada como `CME × 12` según
   * la Guía de Alcance Financiero del SERNAC para compras en cuotas con tarjeta de crédito (CAEC).
   */
  caeAnualAproximada: number;
  /** Tasa efectiva anual compuesta equivalente (`((1 + cme)^12 − 1) × 100`, % con 2 decimales). */
  tasaEfectivaAnual: number;
}

function safeNonNegative(value: number): number {
  return Number.isFinite(value) ? Math.max(0, value) : 0;
}

/**
 * Cuota del sistema francés (cuota constante):
 * C = P · i / (1 − (1 + i)^(−n)). Con i = 0, C = P / n.
 */
function cuotaFrancesaExacta(principal: number, tasaMensualDecimal: number, cuotas: number): number {
  if (principal <= 0 || cuotas <= 0) return 0;
  if (tasaMensualDecimal === 0) return principal / cuotas;
  return (principal * tasaMensualDecimal) / -Math.expm1(-cuotas * Math.log1p(tasaMensualDecimal));
}

/**
 * Calcula la TIR mensual (CME) por bisección para un flujo donde:
 *   flujos[0] = +montoCompra
 *   flujos[k] = -pago del mes k (k = 1..n)
 */
function calcularTirMensual(flujos: number[]): number | null {
  const npv = (r: number): number => {
    let sum = 0;
    for (let k = 0; k < flujos.length; k++) {
      sum += flujos[k] / Math.pow(1 + r, k);
    }
    return sum;
  };

  let low = 0;
  let high = 1.0; // 100% mensual inicial
  let npvLow = npv(low);

  // Si la suma de pagos es menor o igual al capital, TIR es 0.
  if (npvLow >= 0) return 0;

  // Ampliar techo si comisión alta sobre monto pequeño requiere TIR > 100% mensual.
  while (npv(high) < 0 && high < 1000) {
    high *= 2;
  }
  if (npv(high) < 0) return null;

  for (let iter = 0; iter < 120; iter++) {
    const mid = (low + high) / 2;
    const npvMid = npv(mid);
    if (Math.abs(npvMid) < 1e-9 || high - low < 1e-11) {
      return mid;
    }
    if (npvMid < 0) {
      low = mid;
      npvLow = npvMid;
    } else {
      high = mid;
    }
  }
  void npvLow;
  return (low + high) / 2;
}

/**
 * Compara comprar al contado vs. pagar en cuotas (1 a 48) con tarjeta de crédito en Chile.
 *
 * Metodología y redondeo:
 * - Amortización francesa con cuota base redondeada al peso chileno (`Math.round`).
 * - Cuando la tasa aplicada es 0% (cuotas sin interés), los intereses totales son exactamente $0
 *   y el capital total pagado equivale al monto contado, evitando desviaciones de ±$1 por redondeo.
 * - Impuesto de Timbres y Estampillas (DL 3.475 art. 1° N° 3): 0,066% por cuota con tope 0,8%
 *   (desde 13 cuotas), aplicable cuando `incluirImpuestoTimbres` es true y `cuotas >= 2`,
 *   cargado íntegramente en el primer estado de cuenta (Oficio SII N° 2925/2022).
 * - CAE anual aproximada: se obtiene la TIR mensual (CME) sobre los flujos exactos (cuota +
 *   comisión mensual + impuesto en mes 1) y se anualiza linealmente (`CME × 12`), siguiendo la
 *   fórmula CAEC de la Guía de Alcance Financiero del SERNAC para tarjetas de crédito.
 */
export function calculateCuotasTarjetaCredito(
  input: CuotasTarjetaCreditoInput,
): CuotasTarjetaCreditoResult {
  const montoCompra = Math.round(safeNonNegative(input.montoCompra));
  const cuotasRaw = Number.isFinite(input.cuotas) ? Math.round(input.cuotas) : CUOTAS_MIN;
  const cuotas = Math.max(CUOTAS_MIN, Math.min(CUOTAS_MAX, cuotasRaw));
  const cuotasSinInteres = Boolean(input.cuotasSinInteres);
  const tasaMensualAplicada = cuotasSinInteres
    ? 0
    : Math.min(100, safeNonNegative(input.tasaMensual));
  const comisionMensual = Math.round(safeNonNegative(input.comisionMensual ?? 0));
  const incluirImpuestoTimbres = input.incluirImpuestoTimbres ?? true;

  const tasaDecimal = tasaMensualAplicada / 100;
  const cuotaExacta = cuotaFrancesaExacta(montoCompra, tasaDecimal, cuotas);
  const cuotaBase = Math.round(cuotaExacta);
  const cuotaMensualTotal = cuotaBase + comisionMensual;

  // Para tasa 0% los intereses son exactamente 0 (evita artefactos de redondeo en montos no divisibles).
  const interesesTotales =
    montoCompra === 0 || tasaDecimal === 0
      ? 0
      : Math.max(0, cuotaBase * cuotas - montoCompra);

  const comisionesTotales = comisionMensual * cuotas;

  // Impuesto de Timbres y Estampillas (DL 3.475 art. 1° N° 3): aplica en compras en 2 o más cuotas.
  const aplicaTimbres = incluirImpuestoTimbres && cuotas >= 2 && montoCompra > 0;
  const tasaImpuestoTimbresPct = aplicaTimbres
    ? Math.min(Math.round(cuotas * TIMBRES_TASA_MENSUAL_PCT * 1000) / 1000, TIMBRES_TOPE_PCT)
    : 0;
  const impuestoTimbres = aplicaTimbres
    ? Math.round(montoCompra * (tasaImpuestoTimbresPct / 100))
    : 0;

  const costoTotalCredito = montoCompra + interesesTotales + comisionesTotales + impuestoTimbres;
  const sobreprecioCLP = costoTotalCredito - montoCompra;
  const sobreprecioPct =
    montoCompra > 0 ? Math.round((sobreprecioCLP / montoCompra) * 1000) / 10 : 0;

  // Flujos exactos para TIR mensual (CME) y CAE aproximada.
  let cmeMensualDecimal = 0;
  if (montoCompra > 0 && sobreprecioCLP > 0) {
    const flujos: number[] = [montoCompra];
    for (let k = 1; k <= cuotas; k++) {
      const pagoMes = cuotaExacta + comisionMensual + (k === 1 ? impuestoTimbres : 0);
      flujos.push(-pagoMes);
    }
    const tir = calcularTirMensual(flujos);
    cmeMensualDecimal = tir ?? tasaDecimal;
  }

  const cmeMensual = Math.round(cmeMensualDecimal * 100 * 100) / 100;
  const caeAnualAproximada = Math.round(cmeMensualDecimal * 12 * 100 * 100) / 100;
  const tasaEfectivaAnual =
    Math.round((Math.pow(1 + cmeMensualDecimal, 12) - 1) * 100 * 100) / 100;
  const tasaAnualNominal = Math.round(tasaMensualAplicada * 12 * 100) / 100;

  return {
    montoCompra,
    cuotas,
    cuotasSinInteres,
    tasaMensualAplicada,
    tasaAnualNominal,
    cuotaBase,
    comisionMensual,
    cuotaMensualTotal,
    interesesTotales,
    comisionesTotales,
    tasaImpuestoTimbresPct,
    impuestoTimbres,
    costoTotalCredito,
    sobreprecioCLP,
    sobreprecioPct,
    cmeMensual,
    caeAnualAproximada,
    tasaEfectivaAnual,
  };
}

export function cuotasTarjetaCreditoToResults(
  result: CuotasTarjetaCreditoResult,
): CalculatorResult[] {
  const notaCuota =
    result.comisionMensual > 0
      ? `Incluye cuota base ($${result.cuotaBase.toLocaleString('es-CL')}) más comisión mensual ($${result.comisionMensual.toLocaleString('es-CL')}).`
      : result.cuotasSinInteres
        ? 'Calculada con tasa 0% ("cuotas sin interés"). Verifica en tu estado de cuenta si tu tarjeta cobra comisión mensual o impuesto de timbres.'
        : 'Cuota constante calculada con sistema de amortización francesa.';

  const notaTimbres =
    result.impuestoTimbres > 0
      ? `Tasa ${result.tasaImpuestoTimbresPct.toLocaleString('es-CL', { maximumFractionDigits: 3 })}% (0,066% por cuota, tope 0,8% desde 13 meses) cargada en el primer estado de cuenta según DL 3.475 art. 1° N° 3 y Oficio SII N° 2925/2022.`
      : result.cuotas === 1
        ? 'En 1 cuota (pago contado al cierre del ciclo sin financiamiento en cuotas) no se aplica impuesto de timbres en esta simulación.'
        : 'No incluido en esta simulación. Si tu compra configura operación de crédito de dinero (incluso en cuotas sin interés bancarias), el emisor cobra 0,066% por mes (tope 0,8%) según DL 3.475.';

  return [
    {
      label: 'Cuota mensual total',
      value: result.cuotaMensualTotal,
      format: 'CLP',
      highlight: true,
      note: {
        text: notaCuota,
        source: { name: 'CMF Educa — Cobros de Tarjeta de Crédito', url: FUENTE_CMF_TARJETA },
      },
    },
    {
      label: 'Costo Total del Crédito (CTC)',
      value: result.costoTotalCredito,
      format: 'CLP',
      highlight: true,
      note: {
        text: 'Suma de capital, intereses, comisiones del plazo e Impuesto de Timbres y Estampillas (si aplica).',
        source: { name: 'SERNAC — Tarjeta de Crédito', url: FUENTE_SERNAC_TARJETA },
      },
    },
    {
      label: 'Sobreprecio vs. contado',
      value: result.sobreprecioCLP,
      format: 'CLP',
      highlight: result.sobreprecioCLP > 0,
    },
    {
      label: 'Sobreprecio vs. contado (%)',
      value: result.sobreprecioPct,
      format: 'percentage',
    },
    {
      label: 'CAE anual equivalente aproximada',
      value: result.caeAnualAproximada,
      format: 'percentage',
      note: {
        text: 'Estimación por TIR mensual (CME × 12) incluyendo intereses, comisiones e impuesto de timbres en el mes 1, según criterio CAEC de la Guía del SERNAC. Referencial: no reemplaza la CAE contractual de tu estado de cuenta.',
        source: { name: 'SERNAC — Guía CAE Tarjetas de Crédito', url: FUENTE_SERNAC_CAE },
      },
    },
    {
      label: 'Precio de compra al contado',
      value: result.montoCompra,
      format: 'CLP',
    },
    {
      label: 'Intereses totales',
      value: result.interesesTotales,
      format: 'CLP',
    },
    {
      label: 'Comisiones de mantención acumuladas',
      value: result.comisionesTotales,
      format: 'CLP',
    },
    {
      label: 'Impuesto de Timbres y Estampillas (DL 3.475)',
      value: result.impuestoTimbres,
      format: 'CLP',
      note: {
        text: notaTimbres,
        source: { name: 'BCN Ley Chile — DL 3.475', url: FUENTE_DL_3475 },
      },
    },
    {
      label: 'Tasa mensual aplicada',
      value: result.tasaMensualAplicada,
      format: 'percentage',
    },
    {
      label: 'Tasa anual nominal (mensual × 12)',
      value: result.tasaAnualNominal,
      format: 'percentage',
    },
    {
      label: 'Cantidad de cuotas',
      value: result.cuotas,
      format: 'number',
    },
  ];
}
