// ============================================
// Peso uruguayo ↔ peso chileno (UYU/CLP)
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

export interface PesoUruguayoAPesoChilenoInput extends DivisaExtraClpInput {
  tasaDisponible?: TasaDivisa | null;
}

export function calculatePesoUruguayoAPesoChileno(input: PesoUruguayoAPesoChilenoInput): DivisaExtraClpResult {
  return calculateDivisaExtraClp('UYU', input, input.tasaDisponible);
}

export function pesoUruguayoAPesoChilenoToResults(result: DivisaExtraClpResult): CalculatorResult[] {
  return divisaExtraClpToResults(result);
}

export function obtenerTasaPesoUruguayoAPesoChileno(): Promise<TasaDivisa | null> {
  return obtenerTasaMercado('UYU');
}
