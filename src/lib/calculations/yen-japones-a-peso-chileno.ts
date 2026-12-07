// ============================================
// Yen japonés ↔ peso chileno (JPY/CLP)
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

export interface YenJaponesAPesoChilenoInput extends DivisaExtraClpInput {
  tasaDisponible?: TasaDivisa | null;
}

export function calculateYenJaponesAPesoChileno(input: YenJaponesAPesoChilenoInput): DivisaExtraClpResult {
  return calculateDivisaExtraClp('JPY', input, input.tasaDisponible);
}

export function yenJaponesAPesoChilenoToResults(result: DivisaExtraClpResult): CalculatorResult[] {
  return divisaExtraClpToResults(result);
}

export function obtenerTasaYenJaponesAPesoChileno(): Promise<TasaDivisa | null> {
  return obtenerTasaMercado('JPY');
}
