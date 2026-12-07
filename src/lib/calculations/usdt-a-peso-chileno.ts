// ============================================
// USDT (Tether) ↔ peso chileno (USDT/CLP)
// Motor compartido en ./divisa-extra-clp.
// ============================================

import {
  calculateDivisaExtraClp,
  divisaExtraClpToResults,
  obtenerTasaMercado,
  type DivisaExtraClpInput,
  type DivisaExtraClpResult,
  type TasaDivisa,
} from './divisa-extra-clp';
import type { CalculatorResult } from '@/types/calculator';

export interface UsdtAPesoChilenoInput extends DivisaExtraClpInput {
  tasaDisponible?: TasaDivisa | null;
}

export function calculateUsdtAPesoChileno(input: UsdtAPesoChilenoInput): DivisaExtraClpResult {
  return calculateDivisaExtraClp('USDT', input, input.tasaDisponible);
}

export function usdtAPesoChilenoToResults(result: DivisaExtraClpResult): CalculatorResult[] {
  return divisaExtraClpToResults(result);
}

export function obtenerTasaUsdtAPesoChileno(): Promise<TasaDivisa | null> {
  return obtenerTasaMercado('USDT');
}
