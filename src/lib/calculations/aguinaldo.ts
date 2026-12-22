// ============================================
// Cálculo de Aguinaldo (Fiestas Patrias / Navidad / Escolar)
// --------------------------------------------
// Montos vigentes de la Ley 21.724 (arts. 2, 8 y 13) con los valores de la Ley 21.806.
// Navidad 2026 cambia si se publica el proyecto de reajuste (boletín 18.940-05).
// ============================================

import { coerceNumber } from './input-coerce';
import { formatCLP } from '@/lib/formatters';
import { REAJUSTE } from '@/lib/q1-2027/reajuste-sector-publico';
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
  /** true mientras un proyecto de ley pueda cambiar el monto base. */
  conAumentoEnTramite: boolean;
  /** Advertencia visible (privado y/o aumento en trámite). */
  advertencia?: string;
}

const NOMBRES_TIPO: Record<AguinaldoInput['tipo'], string> = {
  fiestas_patrias: 'Fiestas Patrias 2026',
  navidad: 'Navidad 2026 (ley vigente)',
  escolar: 'Escolar 2026',
};

const NOTA_NAVIDAD = `Monto de la ley vigente (Ley 21.724, art. 2). El proyecto de reajuste lo sube a ${formatCLP(REAJUSTE.navidad[0])} y todavía no es ley.`;

/**
 * Calcula el aguinaldo proporcional según meses trabajados.
 * Base: `AGUINALDO_2026`.
 */
export function calculateAguinaldo(input: AguinaldoInput): AguinaldoResult {
  const { tipo, sueldoBruto, mesesTrabajados, esSectorPublico = false } = input;

  const sueldo = Math.max(0, coerceNumber(sueldoBruto));
  const meses = Math.max(0, Math.min(12, coerceNumber(mesesTrabajados)));

  const montoBase = AGUINALDO_2026[tipo];
  const conAumentoEnTramite = tipo === 'navidad';

  const factorProporcional = meses / 12;
  const montoProporcional = Math.round(montoBase * factorProporcional);

  const partes: string[] = [];
  if (conAumentoEnTramite) partes.push(NOTA_NAVIDAD);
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
    conAumentoEnTramite,
    advertencia: partes.length ? partes.join(' ') : undefined,
  };
}

export function aguinaldoToResults(result: AguinaldoResult): CalculatorResult[] {
  const baseLabel = result.conAumentoEnTramite
    ? 'Monto base (Navidad 2026, ley vigente)'
    : 'Monto Base (Sector Público)';
  const rows: CalculatorResult[] = [
    {
      label: 'Monto Proporcional',
      value: result.montoProporcional,
      format: 'CLP',
      highlight: true,
      ...(result.advertencia ? { note: { text: result.advertencia } } : {}),
    },
    { label: baseLabel, value: result.montoBase, format: 'CLP' },
    { label: 'Factor Proporcional', value: result.factorProporcional, format: 'number' },
    { label: 'Sueldo Bruto', value: result.sueldoBruto, format: 'CLP' },
  ];
  return rows;
}
