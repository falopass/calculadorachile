// ============================================
// Cálculo de Aguinaldo (Fiestas Patrias / Navidad / Escolar)
// --------------------------------------------
// Montos de la Ley 21.724 (arts. 2, 8 y 13): Fiestas Patrias y escolaridad 2026 con los
// valores de la Ley 21.806; Navidad 2026 con los de la Ley 21.866 (24-12-2026).
// ============================================

import { coerceNumber } from './input-coerce';
import { AGUINALDO_2026 } from '@/lib/values/constants';
import type { CalculatorResult } from '@/types/calculator';

export interface AguinaldoInput {
  tipo: 'fiestas_patrias' | 'navidad' | 'escolar';
  /**
   * Sueldo bruto del trabajador (informativo). El monto del aguinaldo
   * lo fija la Ley anual de Reajuste del Sector Público — no depende
   * del sueldo individual.
   */
  sueldoBruto: number;
  /** Meses trabajados en el año. Si es 0, no hay aguinaldo. */
  mesesTrabajados: number;
  /**
   * Si es false (default), aclara que el monto es referencial al
   * sector público y que en el sector privado depende del convenio
   * colectivo o liberalidad del empleador.
   */
  esSectorPublico?: boolean;
}

export interface AguinaldoResult {
  tipo: string;
  montoBase: number;
  factorProporcional: number;
  montoProporcional: number;
  sueldoBruto: number;
  esSectorPublico: boolean;
  /** Advertencia visible (privado y/o cambio de monto en Navidad 2026). */
  advertencia?: string;
}

const NOMBRES_TIPO: Record<AguinaldoInput['tipo'], string> = {
  fiestas_patrias: 'Fiestas Patrias 2026',
  navidad: 'Navidad 2026 (Ley 21.866)',
  escolar: 'Escolar 2026',
};

const NOTA_NAVIDAD =
  'Monto de la Ley 21.866, publicada el 24 de diciembre de 2026. Si tu servicio te pagó antes $71.206, te falta una diferencia de $3.275.';

/**
 * Calcula el aguinaldo proporcional según meses trabajados.
 * Base: `AGUINALDO_2026`.
 */
export function calculateAguinaldo(input: AguinaldoInput): AguinaldoResult {
  const { tipo, sueldoBruto, mesesTrabajados, esSectorPublico = false } = input;

  const sueldo = Math.max(0, coerceNumber(sueldoBruto));
  const meses = Math.max(0, Math.min(12, coerceNumber(mesesTrabajados)));

  const montoBase = AGUINALDO_2026[tipo];

  const factorProporcional = meses / 12;
  const montoProporcional = Math.round(montoBase * factorProporcional);

  const partes: string[] = [];
  if (tipo === 'navidad') partes.push(NOTA_NAVIDAD);
  if (!esSectorPublico) {
    partes.push(
      'Los aguinaldos en el sector privado no son obligatorios por ley general; dependen de convenio colectivo o política de la empresa. El monto mostrado corresponde al sector público (Ley anual de Reajuste) o a su referencia publicada.',
    );
  }

  return {
    tipo: NOMBRES_TIPO[tipo],
    montoBase,
    factorProporcional: Math.round(factorProporcional * 1000) / 1000,
    montoProporcional,
    sueldoBruto: sueldo,
    esSectorPublico,
    advertencia: partes.length ? partes.join(' ') : undefined,
  };
}

export function aguinaldoToResults(result: AguinaldoResult): CalculatorResult[] {
  const rows: CalculatorResult[] = [
    {
      label: 'Monto Proporcional',
      value: result.montoProporcional,
      format: 'CLP',
      highlight: true,
      ...(result.advertencia ? { note: { text: result.advertencia } } : {}),
    },
    { label: 'Monto Base (Sector Público)', value: result.montoBase, format: 'CLP' },
    { label: 'Factor Proporcional', value: result.factorProporcional, format: 'number' },
    { label: 'Sueldo Bruto', value: result.sueldoBruto, format: 'CLP' },
  ];
  return rows;
}
