// ============================================
// Cálculo de Boleta de Honorarios Chile (2026–2028, Ley 21.133)
// ============================================

import {
  UF,
  RETENCION_HONORARIOS_CALENDARIO,
  RETENCION_HONORARIOS_DISTRIBUCION,
  type AnioRetencionHonorarios,
} from '@/lib/values/constants';
import {
  anioEnCalendario,
  contextoHonorarios,
  formatTasa,
  getRetencionHonorarios,
} from '@/lib/values/honorarios-anio';
import type { CalculatorResult } from '@/types/calculator';

/** Años vigentes/próximos del calendario gradual Ley 21.133 (15,25% → 16,00% → 17,00%). */
export type AnioBoletaLey21133 = 2026 | 2027 | 2028;

export interface ComparativaHonorarios2026vs2027 {
  anioBase: 2026;
  anioComparado: 2027;
  tasa2026: number;
  tasa2027: number;
  bruto2026: number;
  retencion2026: number;
  liquido2026: number;
  bruto2027: number;
  retencion2027: number;
  liquido2027: number;
  /** retencion2027 - retencion2026 (positivo = mayor retención en 2027). */
  diferenciaRetencion: number;
  /** liquido2027 - liquido2026 (negativo en bruto→líquido; 0 en líquido→bruto). */
  diferenciaLiquido: number;
  /** bruto2027 - bruto2026 (0 en bruto→líquido; positivo en líquido→bruto). */
  diferenciaBruto: number;
}

export interface BoletaHonorariosInput {
  /**
   * Dirección del cálculo. En 'bruto-a-liquido' (default) `montoBruto` es el
   * bruto de la boleta; en 'liquido-a-bruto' `montoBruto` es el líquido
   * deseado y el bruto se obtiene dividiendo por (1 − tasa).
   */
  modo?: 'bruto-a-liquido' | 'liquido-a-bruto';
  montoBruto: number;
  retencionAutomatica?: boolean;
  /**
   * Año comercial de emisión (Ley 21.133: 2026=15,25%, 2027=16,00%, 2028=17,00%).
   * Prioritario sobre `ano` cuando se informa.
   */
  anio?: AnioBoletaLey21133;
  /** Año del calendario de tasas (alias histórico retrocompatible). */
  ano?: number;
  /**
   * Si true, se expone desglose informativo de la retención.
   * Nunca descuenta cotizaciones adicionales al líquido.
   */
  desgloseCotizaciones?: boolean;
  moneda?: 'CLP' | 'UF';
  calcularPPM?: boolean;
  calcularCostoEmpleador?: boolean;
  /** UF en vivo (UI). Default: snapshot `UF.valor`. */
  valorUF?: number;
  /** UTM en vivo (UI). Ya no se usa en el cálculo (no existe exención de 10 UTM). */
  valorUTM?: number;
}

export interface BoletaHonorariosResult {
  /** Dirección usada: 'bruto-a-liquido' por defecto. */
  modo: 'bruto-a-liquido' | 'liquido-a-bruto';
  montoBruto: number;
  /** Retención del SII (impuesto + cotizaciones futuras). */
  retencion: number;
  /** Monto efectivo que recibe el trabajador (bruto - retención). */
  montoLiquido: number;
  tasaRetencion: number;
  /** Año efectivo usado (alias histórico). */
  ano: number;
  /** Año efectivo usado (espejo de `ano`). */
  anio: number;
  mostrarDesglose: boolean;
  /**
   * Desglose informativo de qué financia la retención del SII.
   * Estos montos NO se descuentan adicionalmente del líquido.
   */
  desgloseRetencion?: {
    impuestoRenta: number;
    afp: number;
    salud: number;
    seguroInvalidezSobrevivencia: number;
    accidentesTrabajo: number;
  };
  /** Comparativa directa 2026 (15,25%) vs 2027 (16,00%) para el mismo monto y dirección. */
  comparativa2026vs2027: ComparativaHonorarios2026vs2027;
  ppmAsociado: number;
  costoEmpleador: number;
  montoUF?: number;
}

/** Tasa en puntos base enteros (15,25% → 1525) para operar sin ruido de coma flotante. */
function tasaEnPuntosBase(tasaPct: number): number {
  return Math.round(tasaPct * 100);
}

/**
 * Monto × tasa redondeado al peso: fracciones < $0,50 se desprecian y las de
 * $0,50 o más suben al peso siguiente (Ley 18.267 art. 21; ejemplos SII:
 * $1.666.666 × 14,5% = $241.666,57 → $241.667; $555.000 × 15,25% = $84.637,5 → $84.638).
 * Se opera en enteros (monto × puntos base) para que los ,5 exactos no se
 * pierdan por representación binaria (0,1525 no es exacto en IEEE-754).
 */
function aplicarTasaAlPeso(montoEntero: number, puntosBase: number): number {
  return Math.round((montoEntero * puntosBase) / 10_000);
}

/**
 * Retención SII de un bruto entero. El líquido SIEMPRE es `bruto − retención`
 * (como en la boleta del SII), así `retención + líquido === bruto` al peso.
 */
function retencionAlPeso(bruto: number, tasaPct: number): number {
  return aplicarTasaAlPeso(bruto, tasaEnPuntosBase(tasaPct));
}

/**
 * Bruto entero cuya boleta deja EXACTAMENTE `liquido` (líquido = bruto − retención
 * al peso). Parte de líquido ÷ (1 − tasa), la cuenta del simulador del SII, y
 * corrige ±$1 si el redondeo de la retención lo desplaza. f(b) = b − ret(b) es
 * no decreciente con saltos de 0 o 1 (tasa < 50%), así que todo líquido entero
 * tiene un bruto exacto. Iteraciones acotadas: en montos fuera del rango entero
 * seguro de IEEE-754 se devuelve la aproximación sin bucle infinito.
 */
function brutoParaLiquido(liquido: number, tasaPct: number): number {
  const bp = tasaEnPuntosBase(tasaPct);
  const neto = (b: number) => b - aplicarTasaAlPeso(b, bp);
  let bruto = Math.round((liquido * 10_000) / (10_000 - bp));
  for (let i = 0; i < 8 && neto(bruto) < liquido; i++) bruto += 1;
  for (let i = 0; i < 8 && bruto > 0 && neto(bruto) > liquido; i++) bruto -= 1;
  return bruto;
}

/** Normaliza el monto de entrada a pesos enteros ≥ 0 (NaN/±Infinity/negativos → 0). */
function montoEnPesos(monto: number): number {
  if (typeof monto !== 'number' || !Number.isFinite(monto) || monto <= 0) return 0;
  return Math.round(monto);
}

function calcularParAnio(
  monto: number,
  modo: 'bruto-a-liquido' | 'liquido-a-bruto',
  retencionAutomatica: boolean,
  tasaPct: number,
): { bruto: number; retencion: number; liquido: number } {
  if (!retencionAutomatica) {
    return { bruto: monto, retencion: 0, liquido: monto };
  }
  const bruto = modo === 'liquido-a-bruto' ? brutoParaLiquido(monto, tasaPct) : monto;
  const retencion = retencionAlPeso(bruto, tasaPct);
  return { bruto, retencion, liquido: bruto - retencion };
}

/**
 * Reparte la retención (ya redondeada al peso) entre sus componentes
 * informativos con el método del mayor resto, para que la suma de las filas
 * del desglose sea exactamente la retención mostrada (sin descuadres de $1).
 */
function repartirRetencion(
  bruto: number,
  retencion: number,
  porcentajes: readonly number[],
): number[] {
  const crudos = porcentajes.map((pct) => (bruto * tasaEnPuntosBase(pct)) / 10_000);
  const partes = crudos.map(Math.floor);
  let resto = retencion - partes.reduce((s, v) => s + v, 0);
  const orden = crudos
    .map((c, i) => ({ i, frac: c - Math.floor(c) }))
    .sort((a, b) => b.frac - a.frac || a.i - b.i);
  // Con porcentajes que suman la tasa total, 0 ≤ resto ≤ nº de componentes.
  for (let k = 0; k < orden.length && resto > 0; k++) {
    partes[orden[k].i] += 1;
    resto -= 1;
  }
  // Salvaguarda si la tabla no sumara la tasa total: el ajuste va al primer componente.
  if (resto !== 0 && partes.length > 0) partes[0] = Math.max(0, partes[0] + resto);
  return partes;
}

/**
 * Calcula la retención de boleta de honorarios (Ley 21.133).
 *
 * Tasas oficiales del calendario gradual:
 * - 2026: 15,25%
 * - 2027: 16,00% (entra en vigor el 1 de enero de 2027)
 * - 2028: 17,00% (régimen definitivo)
 *
 * Bajo la Ley 21.133 la retención YA financia cotizaciones que se liquidan en
 * la Operación Renta. El trabajador recibe `bruto − retención`.
 *
 * E-028: no existe exención de 10 UTM (SII FAQ 001.140.2667.010). Toda boleta
 * lleva la tasa del año comercial de emisión.
 */
export function calculateBoletaHonorarios(input: BoletaHonorariosInput): BoletaHonorariosResult {
  const {
    modo = 'bruto-a-liquido',
    montoBruto,
    retencionAutomatica = true,
    anio,
    ano,
    desgloseCotizaciones = false,
    moneda = 'CLP',
    calcularPPM = false,
    calcularCostoEmpleador = false,
  } = input;

  const anioPedido = anio ?? ano;
  // Año no finito (NaN/Infinity) → año vigente en Chile; decimales → año entero.
  const anioEfectivo =
    typeof anioPedido === 'number' && Number.isFinite(anioPedido)
      ? Math.trunc(anioPedido)
      : contextoHonorarios().anio;
  // La boleta se emite en pesos enteros: NaN/±Infinity/negativos → 0; decimales → al peso.
  const monto = montoEnPesos(montoBruto);

  // Tasa según año (Ley 21.133) — calendario en constants.
  const tasaRetencion = getRetencionHonorarios(anioEfectivo);

  const valorUF =
    typeof input.valorUF === 'number' && Number.isFinite(input.valorUF) && input.valorUF > 0
      ? input.valorUF
      : UF.valor;

  const { bruto, retencion, liquido: montoLiquido } = calcularParAnio(
    monto,
    modo,
    retencionAutomatica,
    tasaRetencion,
  );

  // Comparativa 2026 (15,25%) vs 2027 (16,00%) para el mismo monto y dirección
  const tasa2026 = RETENCION_HONORARIOS_CALENDARIO[2026];
  const tasa2027 = RETENCION_HONORARIOS_CALENDARIO[2027];
  const par2026 = calcularParAnio(monto, modo, retencionAutomatica, tasa2026);
  const par2027 = calcularParAnio(monto, modo, retencionAutomatica, tasa2027);

  const comparativa2026vs2027: ComparativaHonorarios2026vs2027 = {
    anioBase: 2026,
    anioComparado: 2027,
    tasa2026,
    tasa2027,
    bruto2026: par2026.bruto,
    retencion2026: par2026.retencion,
    liquido2026: par2026.liquido,
    bruto2027: par2027.bruto,
    retencion2027: par2027.retencion,
    liquido2027: par2027.liquido,
    diferenciaRetencion: par2027.retencion - par2026.retencion,
    diferenciaLiquido: par2027.liquido - par2026.liquido,
    diferenciaBruto: par2027.bruto - par2026.bruto,
  };

  const distribucion =
    RETENCION_HONORARIOS_DISTRIBUCION[anioEnCalendario(anioEfectivo) as AnioRetencionHonorarios];
  // Reparto al peso por mayor resto: la suma de componentes = retención exacta.
  const partes =
    distribucion && retencionAutomatica
      ? repartirRetencion(bruto, retencion, [
          distribucion.impuesto_renta,
          distribucion.afp,
          distribucion.salud,
          distribucion.sis,
          distribucion.accidentes_trabajo,
        ])
      : undefined;
  const desgloseRetencion = partes
    ? {
        impuestoRenta: partes[0],
        afp: partes[1],
        salud: partes[2],
        seguroInvalidezSobrevivencia: partes[3],
        accidentesTrabajo: partes[4],
      }
    : undefined;

  // Mismo valor que la fila «Impuesto Renta» del desglose (no se recalcula aparte).
  const ppmAsociado =
    calcularPPM && distribucion
      ? (desgloseRetencion?.impuestoRenta ??
        aplicarTasaAlPeso(bruto, tasaEnPuntosBase(distribucion.impuesto_renta)))
      : 0;

  const costoEmpleador = calcularCostoEmpleador ? bruto : 0;
  const montoUF = moneda === 'UF' ? Math.round((bruto / valorUF) * 100) / 100 : undefined;

  return {
    modo,
    montoBruto: bruto,
    retencion,
    montoLiquido,
    tasaRetencion,
    ano: anioEfectivo,
    anio: anioEfectivo,
    mostrarDesglose: Boolean(desgloseCotizaciones && desgloseRetencion),
    desgloseRetencion,
    comparativa2026vs2027,
    ppmAsociado,
    costoEmpleador,
    montoUF,
  };
}

/**
 * Convierte el resultado a formato de CalculatorResult[]
 */
export function boletaHonorariosToResults(result: BoletaHonorariosResult): CalculatorResult[] {
  const results: CalculatorResult[] = [];

  if (result.modo === 'liquido-a-bruto') {
    results.push({
      label: 'Monto Bruto (a emitir en la boleta)',
      value: result.montoBruto,
      format: 'CLP',
      highlight: true,
    });
    results.push({
      label: 'Monto Líquido (a recibir)',
      value: result.montoLiquido,
      format: 'CLP',
    });
  } else {
    results.push({
      label: 'Monto Líquido',
      value: result.montoLiquido,
      format: 'CLP',
      highlight: true,
    });
    results.push({
      label: 'Monto Bruto',
      value: result.montoBruto,
      format: 'CLP',
    });
  }

  {
    results.push({
      // Tasa en formato chileno (15,25%), igual que el selector de año y las FAQ.
      label: `Retención ${result.ano} (${formatTasa(result.tasaRetencion)})`,
      value: result.retencion,
      format: 'CLP',
    });

    // Solo si el usuario pidió desglose informativo (no es descuento extra).
    if (result.mostrarDesglose && result.desgloseRetencion) {
      results.push({
        label: '— Impuesto Renta (est. dentro de retención)',
        value: result.desgloseRetencion.impuestoRenta,
        format: 'CLP',
      });
      results.push({
        label: '— Salud (est. dentro de retención)',
        value: result.desgloseRetencion.salud,
        format: 'CLP',
      });
      results.push({
        label: '— AFP (est. dentro de retención)',
        value: result.desgloseRetencion.afp,
        format: 'CLP',
      });
      results.push({
        label: '— SIS (est. dentro de retención)',
        value: result.desgloseRetencion.seguroInvalidezSobrevivencia,
        format: 'CLP',
      });
      results.push({
        label: '— Accidentes del trabajo (est. dentro de retención)',
        value: result.desgloseRetencion.accidentesTrabajo,
        format: 'CLP',
      });
    }
  }

  // Comparativa impacto 2026 (15,25%) vs 2027 (16,00%) cuando hay retención activa
  if (result.retencion > 0) {
    const comp = result.comparativa2026vs2027;
    if (result.modo === 'liquido-a-bruto') {
      if (result.ano === 2026) {
        results.push({
          label: 'Bruto necesario en 2027 (16%) para el mismo líquido',
          value: comp.bruto2027,
          format: 'CLP',
          note: {
            text: `Desde el 1 de enero de 2027 (Ley 21.133) la retención sube de 15,25% a 16,00%: deberás emitir la boleta por $${comp.diferenciaBruto.toLocaleString('es-CL')} más bruto para recibir el mismo líquido.`,
            source: {
              name: 'SII — Aumento gradual Ley 21.133',
              url: 'https://www.sii.cl/destacados/boletas_honorarios/aumento_gradual.html',
            },
          },
        });
      } else {
        results.push({
          label: 'Referencia 2026 (15,25%) — bruto para el mismo líquido',
          value: comp.bruto2026,
          format: 'CLP',
          note: {
            text: `El salto 2026 → 2027 (15,25% a 16,00%, Ley 21.133) aumenta el bruto a cobrar en $${comp.diferenciaBruto.toLocaleString('es-CL')} para mantener el mismo líquido.`,
          },
        });
      }
    } else if (result.ano === 2026) {
      results.push({
        label: 'Líquido equivalente en 2027 (16%) por el mismo bruto',
        value: comp.liquido2027,
        format: 'CLP',
        note: {
          text: `Desde el 1 de enero de 2027 (Ley 21.133) la retención sube de 15,25% a 16,00%: recibirás $${Math.abs(comp.diferenciaLiquido).toLocaleString('es-CL')} menos líquido por esta misma boleta.`,
          source: {
            name: 'SII — Aumento gradual Ley 21.133',
            url: 'https://www.sii.cl/destacados/boletas_honorarios/aumento_gradual.html',
          },
        },
      });
    } else {
      results.push({
        label: 'Referencia 2026 (15,25%) — líquido por el mismo bruto',
        value: comp.liquido2026,
        format: 'CLP',
        note: {
          text: `El salto 2026 → 2027 (15,25% a 16,00%, Ley 21.133) retiene $${comp.diferenciaRetencion.toLocaleString('es-CL')} adicionales ($${Math.abs(comp.diferenciaLiquido).toLocaleString('es-CL')} menos líquido).`,
        },
      });
    }
  }

  if (result.ppmAsociado > 0) {
    results.push({
      label: 'PPM Asociado',
      value: result.ppmAsociado,
      format: 'CLP',
    });
  }

  if (result.costoEmpleador > 0) {
    results.push({
      label: 'Costo Total para Pagador',
      value: result.costoEmpleador,
      format: 'CLP',
    });
  }

  if (result.montoUF !== undefined) {
    results.push({
      label: 'Monto Bruto en UF',
      value: result.montoUF,
      format: 'UF',
    });
  }

  return results;
}
