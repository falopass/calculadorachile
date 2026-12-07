// ============================================
// Dólar canadiense ↔ peso chileno (CAD/CLP)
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

export interface DolarCanadienseAPesoChilenoInput extends DivisaExtraClpInput {
  tasaDisponible?: TasaDivisa | null;
}

export function calculateDolarCanadienseAPesoChileno(input: DolarCanadienseAPesoChilenoInput): DivisaExtraClpResult {
  return calculateDivisaExtraClp('CAD', input, input.tasaDisponible);
}

export function dolarCanadienseAPesoChilenoToResults(result: DivisaExtraClpResult): CalculatorResult[] {
  return divisaExtraClpToResults(result);
}

export function obtenerTasaDolarCanadienseAPesoChileno(): Promise<TasaDivisa | null> {
  return obtenerTasaMercado('CAD');
}
