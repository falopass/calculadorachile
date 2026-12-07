// ============================================
// Dólar australiano ↔ peso chileno (AUD/CLP)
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

export interface DolarAustralianoAPesoChilenoInput extends DivisaExtraClpInput {
  tasaDisponible?: TasaDivisa | null;
}

export function calculateDolarAustralianoAPesoChileno(input: DolarAustralianoAPesoChilenoInput): DivisaExtraClpResult {
  return calculateDivisaExtraClp('AUD', input, input.tasaDisponible);
}

export function dolarAustralianoAPesoChilenoToResults(result: DivisaExtraClpResult): CalculatorResult[] {
  return divisaExtraClpToResults(result);
}

export function obtenerTasaDolarAustralianoAPesoChileno(): Promise<TasaDivisa | null> {
  return obtenerTasaMercado('AUD');
}
