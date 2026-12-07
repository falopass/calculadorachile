// ============================================
// Libra esterlina ↔ peso chileno (GBP/CLP)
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

export interface LibraEsterlinaAPesoChilenoInput extends DivisaExtraClpInput {
  tasaDisponible?: TasaDivisa | null;
}

export function calculateLibraEsterlinaAPesoChileno(input: LibraEsterlinaAPesoChilenoInput): DivisaExtraClpResult {
  return calculateDivisaExtraClp('GBP', input, input.tasaDisponible);
}

export function libraEsterlinaAPesoChilenoToResults(result: DivisaExtraClpResult): CalculatorResult[] {
  return divisaExtraClpToResults(result);
}

export function obtenerTasaLibraEsterlinaAPesoChileno(): Promise<TasaDivisa | null> {
  return obtenerTasaMercado('GBP');
}
