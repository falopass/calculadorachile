// ============================================
// Horas extraordinarias de trabajadores con sueldo mensual
// ============================================

import { coerceNumber } from './input-coerce';
import {
  AFP_OBLIGATORIA_PCT,
  HORAS_EXTRA,
  JORNADA_LEGAL,
  SALUD,
  SEGURO_CESANTIA,
  TOPE_IMPOSITIVO,
  UF,
} from '@/lib/values/constants';
import type { CalculatorResult } from '@/types/calculator';

export interface HorasExtraInput {
  sueldoBruto: number;
  horasExtra: number;
  valorUF?: number;
  jornadaSemanal?: 40 | 42 | 44 | 45;
  /** Un pacto puede mejorar el 50%; valores inferiores se elevan al mínimo legal. */
  recargoPersonalizado?: number;
  sueldoVariable?: boolean;
  sueldoPromedio3Meses?: number;
  calcularImpactoCotizaciones?: boolean;
  mostrarTopeLegal?: boolean;
}

export interface HorasExtraResult {
  sueldoBaseCalculo: number;
  horasExtra: number;
  valorHoraNormal: number;
  valorHoraExtra: number;
  recargo: number;
  totalHorasExtra: number;
  totalAPagar: number;
  impactoCotizaciones?: {
    afp: number;
    salud: number;
    seguroCesantia: number;
    total: number;
  };
  topeLegalDiario?: number;
  jornadaSemanal: number;
}

/**
 * Fórmula DT para sueldo mensual:
 *
 * valor hora ordinaria = (sueldo / 30 × 28) / (jornada semanal × 4)
 * valor hora extra = valor hora ordinaria × 1,5
 *
 * No aplica un recargo automático distinto por domingo, festivo o noche. Un
 * contrato o convenio puede pactar un porcentaje superior al mínimo de 50%.
 */
export function calculateHorasExtra(input: HorasExtraInput): HorasExtraResult {
  const jornadaSemanal = coerceNumber(input.jornadaSemanal, JORNADA_LEGAL.actual);
  const sueldoBaseCalculo = Math.max(
    0,
    input.sueldoVariable && coerceNumber(input.sueldoPromedio3Meses) > 0
      ? coerceNumber(input.sueldoPromedio3Meses)
      : coerceNumber(input.sueldoBruto),
  );
  const horasExtra = Math.max(0, coerceNumber(input.horasExtra));
  const valorHoraNormalExacto =
    jornadaSemanal > 0
      ? ((sueldoBaseCalculo / 30) * 28) / (jornadaSemanal * 4)
      : 0;
  const recargo = Math.max(
    HORAS_EXTRA.recargo_normal,
    coerceNumber(input.recargoPersonalizado, HORAS_EXTRA.recargo_normal),
  );
  const valorHoraExtraExacto = valorHoraNormalExacto * (1 + recargo / 100);
  const totalHorasExtra = valorHoraExtraExacto * horasExtra;

  let impactoCotizaciones: HorasExtraResult['impactoCotizaciones'];
  if (input.calcularImpactoCotizaciones) {
    const uf = input.valorUF && Number.isFinite(input.valorUF) && input.valorUF > 0 ? input.valorUF : UF.valor;
    const adicional = (tope: number) =>
      Math.min(totalHorasExtra, Math.max(0, tope * uf - sueldoBaseCalculo));
    const base = adicional(TOPE_IMPOSITIVO.afp_salud);
    const afp = base * (AFP_OBLIGATORIA_PCT / 100);
    const salud = base * (SALUD.fonasa.tasa / 100);
    const seguroCesantia =
      adicional(TOPE_IMPOSITIVO.seguro_cesantia) * (SEGURO_CESANTIA.contrato_indefinido.trabajador / 100);
    impactoCotizaciones = { afp, salud, seguroCesantia, total: afp + salud + seguroCesantia };
  }

  return {
    sueldoBaseCalculo: Math.round(sueldoBaseCalculo),
    horasExtra,
    valorHoraNormal: Math.round(valorHoraNormalExacto),
    valorHoraExtra: Math.round(valorHoraExtraExacto),
    recargo,
    totalHorasExtra: Math.round(totalHorasExtra),
    totalAPagar: Math.round(sueldoBaseCalculo + totalHorasExtra),
    impactoCotizaciones,
    topeLegalDiario: input.mostrarTopeLegal ? HORAS_EXTRA.tope_diario : undefined,
    jornadaSemanal,
  };
}

export function horasExtraToResults(result: HorasExtraResult): CalculatorResult[] {
  const results: CalculatorResult[] = [
    { label: 'Total sueldo más horas extra', value: result.totalAPagar, format: 'CLP', highlight: true },
    { label: `Pago por ${result.horasExtra} horas extra`, value: result.totalHorasExtra, format: 'CLP' },
    { label: 'Base mensual usada', value: result.sueldoBaseCalculo, format: 'CLP' },
    { label: 'Valor hora ordinaria', value: result.valorHoraNormal, format: 'CLP' },
    { label: `Valor hora extra (+${result.recargo}%)`, value: result.valorHoraExtra, format: 'CLP' },
    { label: 'Jornada semanal', value: result.jornadaSemanal, format: 'number' },
  ];

  if (result.impactoCotizaciones) {
    results.push({
      label: 'Descuentos previsionales estimados sobre horas extra',
      value: result.impactoCotizaciones.total,
      format: 'CLP',
    });
  }
  if (result.topeLegalDiario !== undefined) {
    results.push({ label: 'Máximo legal por día', value: result.topeLegalDiario, format: 'number' });
  }
  return results;
}
