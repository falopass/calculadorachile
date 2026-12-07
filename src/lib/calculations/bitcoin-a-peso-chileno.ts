// ============================================
// Bitcoin ↔ peso chileno (BTC/CLP)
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

export interface BitcoinAPesoChilenoInput extends DivisaExtraClpInput {
  tasaDisponible?: TasaDivisa | null;
}

export function calculateBitcoinAPesoChileno(input: BitcoinAPesoChilenoInput): DivisaExtraClpResult {
  return calculateDivisaExtraClp('BTC', input, input.tasaDisponible);
}

export function bitcoinAPesoChilenoToResults(result: DivisaExtraClpResult): CalculatorResult[] {
  return divisaExtraClpToResults(result);
}

export function obtenerTasaBitcoinAPesoChileno(): Promise<TasaDivisa | null> {
  return obtenerTasaMercado('BTC');
}
