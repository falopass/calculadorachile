// ============================================
// Cálculo de Cotizaciones Independientes (Ley 21.133) Chile 2026
// ============================================

import {
  AFP,
  AFP_OBLIGATORIA_PCT,
  UF,
  TOPE_IMPOSITIVO,
  MUTUAL,
  SALUD,
  getTasaSISIndependientes,
} from '@/lib/values/constants';
import { formatPercentage } from '@/lib/formatters';
import type { CalculatorResult } from '@/types/calculator';

export interface CotizacionIndependientesInput {
  rentaBrutaMensual: number;
  afp: keyof typeof AFP;
  salud: 'fonasa' | 'isapre';
  /** Año tributario de la Operación Renta; por defecto, el último con tasa SIS publicada. */
  anioTributario?: number;
  /** UF en vivo (UI) para el tope imponible. Default: snapshot `UF.valor`. */
  valorUF?: number;
}

export interface CotizacionIndependientesResult {
  rentaBruta: number;
  baseImponibleAnual: number;
  baseImponibleMensual: number;
  cotizacionAFP: number;
  cotizacionSalud: number;
  cotizacionSIS: number;
  tasaSIS: number;
  anioTributarioSIS: number;
  cotizacionMutual: number;
  totalCotizaciones: number;
  topeImponibleMensual: number;
  aplicaTopeImponible: boolean;
}

/**
 * Tope imponible para trabajadores independientes (Ley 21.133).
 * Es el mismo tope general AFP/Salud (90 UF en 2026).
 *
 * Fuente: `TOPE_IMPOSITIVO.afp_salud` en constants.ts.
 * Se ajusta anualmente por la Superintendencia de Pensiones según
 * la variación real de las remuneraciones (Art. 16 D.L. 3500).
 */
const TOPE_IMPONIBLE_UF = TOPE_IMPOSITIVO.afp_salud;

/**
 * Mutual de seguridad: tasa básica + adicional promedio.
 * Definido en `MUTUAL` en constants.ts (Ley 16.744).
 */
const MUTUAL_TASA = MUTUAL.total_referencial;

/**
 * Calcula las cotizaciones previsionales obligatorias para
 * trabajadores independientes que emiten boletas de honorarios.
 *
 * Bugs históricos corregidos:
 *  - El independiente sí paga SIS en la Operación Renta, sobre la
 *    misma base imponible (Superintendencia de Pensiones, ficha SIS;
 *    SII, ejemplos de cálculo previsional Operación Renta 2025). La
 *    tasa es la del año tributario (`SIS_INDEPENDIENTES_POR_ANIO_TRIBUTARIO`).
 *  - El tope imponible para independientes es el mismo tope
 *    general (`TOPE_IMPOSITIVO.afp_salud`: 90 UF en 2026).
 *  - Se agrega cotización de mutualidad (Ley 16.744) que sí
 *    aplica a independientes.
 *
 * Base imponible anual = 80% de la renta bruta anual gravable
 * (Ley 21.133 Art. 89 D.L. 3500).
 *
 * Base legal: Ley 21.133, D.L. 3500 Art. 89 y 92 F.
 */
export function calculateCotizacionIndependientes(
  input: CotizacionIndependientesInput,
): CotizacionIndependientesResult {
  const { rentaBrutaMensual, afp, salud, anioTributario } = input;

  void salud; // Tasa de salud es 7% para FONASA e Isapre mínimo.

  // NaN/±Infinity/negativos → 0 (antes NaN se propagaba a todas las cotizaciones).
  const rentaBruta =
    Number.isFinite(rentaBrutaMensual) && rentaBrutaMensual > 0 ? rentaBrutaMensual : 0;

  // Base imponible: 80% de la renta bruta (Ley 21.133)
  const baseAnualSinTope = rentaBruta * 12 * 0.8;

  // Tope mensual en CLP
  const valorUF =
    typeof input.valorUF === 'number' && Number.isFinite(input.valorUF) && input.valorUF > 0
      ? input.valorUF
      : UF.valor;
  const topeImponibleMensual = TOPE_IMPONIBLE_UF * valorUF;
  const topeAnual = topeImponibleMensual * 12;

  const baseImponibleAnual = Math.min(baseAnualSinTope, topeAnual);
  const baseImponibleMensual = baseImponibleAnual / 12;
  const aplicaTopeImponible = baseAnualSinTope > topeAnual;

  // AFP: 10% obligatorio + comisión variable.
  const afpData = AFP[afp];
  if (!afpData) {
    throw new Error(`AFP "${String(afp)}" no encontrada`);
  }
  const cotizacionAFP = Math.round(
    baseImponibleMensual * ((AFP_OBLIGATORIA_PCT + afpData.comision) / 100),
  );

  // Salud: 7% (FONASA o Isapre, mínimo legal).
  const cotizacionSalud = Math.round(
    baseImponibleMensual * (SALUD.fonasa.tasa / 100),
  );

  // SIS: tasa del año tributario sobre la base imponible (redondeo al peso).
  const { tasa: tasaSIS, anioAplicado: anioTributarioSIS } =
    getTasaSISIndependientes(anioTributario);
  const cotizacionSIS = Math.round(baseImponibleMensual * (tasaSIS / 100));

  // Seguro de accidentes (Ley 16.744): básica 0,9% + adicional referencial (MUTUAL.total_referencial)
  const cotizacionMutual = Math.round(baseImponibleMensual * (MUTUAL_TASA / 100));

  const totalCotizaciones =
    cotizacionAFP + cotizacionSalud + cotizacionSIS + cotizacionMutual;

  return {
    rentaBruta: Math.round(rentaBruta),
    baseImponibleAnual: Math.round(baseImponibleAnual),
    baseImponibleMensual: Math.round(baseImponibleMensual),
    cotizacionAFP,
    cotizacionSalud,
    cotizacionSIS,
    tasaSIS,
    anioTributarioSIS,
    cotizacionMutual,
    totalCotizaciones,
    topeImponibleMensual: Math.round(topeImponibleMensual),
    aplicaTopeImponible,
  };
}

/**
 * Convierte el resultado a formato de CalculatorResult[]
 */
export function cotizacionIndependientesToResults(
  result: CotizacionIndependientesResult,
): CalculatorResult[] {
  const results: CalculatorResult[] = [
    { label: 'Total Cotizaciones', value: result.totalCotizaciones, format: 'CLP', highlight: true },
    { label: 'Renta Bruta Mensual', value: result.rentaBruta, format: 'CLP' },
    { label: 'Base Imponible Mensual (80%)', value: result.baseImponibleMensual, format: 'CLP' },
    { label: 'Cotización AFP (10% + comisión)', value: result.cotizacionAFP, format: 'CLP' },
    { label: 'Cotización Salud (7%)', value: result.cotizacionSalud, format: 'CLP' },
    {
      label: `Seguro de Invalidez y Sobrevivencia (SIS ${formatPercentage(result.tasaSIS, 2)} de la base imponible, Operación Renta ${result.anioTributarioSIS})`,
      value: result.cotizacionSIS,
      format: 'CLP',
    },
    // La etiqueta muestra la tasa realmente aplicada (antes decía 0,9% y se cobraba 0,95%).
    {
      label: `Mutual de Seguridad (${formatPercentage(MUTUAL_TASA, 2)})`,
      value: result.cotizacionMutual,
      format: 'CLP',
    },
  ];

  if (result.aplicaTopeImponible) {
    results.push({
      label: `Tope Imponible Mensual (${TOPE_IMPONIBLE_UF} UF)`,
      value: result.topeImponibleMensual,
      format: 'CLP',
    });
  }

  return results;
}
