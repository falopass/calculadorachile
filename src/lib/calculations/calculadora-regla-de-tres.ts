// ============================================
// Regla de tres simple (directa e inversa)
// --------------------------------------------
// Directa: si A corresponde a B, C corresponde a X = B × C ÷ A.
// Inversa: si A corresponde a B, C corresponde a X = A × B ÷ C.
// ============================================

import type { CalculatorResult } from '@/types/calculator';

export type TipoReglaDeTres = 'directa' | 'inversa';

export interface CalculadoraReglaDeTresInput {
  tipo: TipoReglaDeTres;
  valorA: number;
  valorB: number;
  valorC: number;
}

export interface CalculadoraReglaDeTresResult {
  tipo: TipoReglaDeTres;
  x: number;
  formula: string;
}

function fmt(n: number): string {
  return n.toLocaleString('es-CL', { maximumFractionDigits: 6 });
}

export function calculateCalculadoraReglaDeTres(
  input: CalculadoraReglaDeTresInput,
): CalculadoraReglaDeTresResult {
  const { valorA: a, valorB: b, valorC: c } = input;
  if (![a, b, c].every(Number.isFinite)) throw new Error('Ingresa los tres valores conocidos.');
  if (input.tipo === 'inversa') {
    if (c === 0) throw new Error('En la regla de tres inversa C no puede ser cero.');
    return { tipo: 'inversa', x: (a * b) / c, formula: `X = ${fmt(a)} × ${fmt(b)} ÷ ${fmt(c)}` };
  }
  if (a === 0) throw new Error('En la regla de tres directa A no puede ser cero.');
  return { tipo: 'directa', x: (b * c) / a, formula: `X = ${fmt(b)} × ${fmt(c)} ÷ ${fmt(a)}` };
}

export function calculadoraReglaDeTresToResults(r: CalculadoraReglaDeTresResult): CalculatorResult[] {
  return [
    { label: 'Valor de X', value: Math.round(r.x * 1_000_000) / 1_000_000, format: 'number', highlight: true },
    { label: 'Fórmula aplicada', value: r.x, format: 'text', textValue: r.formula },
    {
      label: 'Tipo de proporción',
      value: 0,
      format: 'text',
      textValue:
        r.tipo === 'directa'
          ? 'Directa: si una magnitud aumenta, la otra aumenta en la misma proporción.'
          : 'Inversa: si una magnitud aumenta, la otra disminuye en la misma proporción.',
    },
  ];
}
