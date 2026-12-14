// ============================================
// Calculadora de fracciones
// --------------------------------------------
// Suma, resta, multiplicación y división de dos fracciones con
// simplificación por máximo común divisor, número mixto y decimal.
// ============================================

import type { CalculatorResult } from '@/types/calculator';

export type OperacionFraccion = 'suma' | 'resta' | 'multiplicacion' | 'division';

export interface CalculadoraFraccionesInput {
  numerador1: number;
  denominador1: number;
  operacion: OperacionFraccion;
  numerador2: number;
  denominador2: number;
}

export interface Fraccion {
  numerador: number;
  denominador: number;
}

export interface CalculadoraFraccionesResult {
  resultado: Fraccion;
  sinSimplificar: Fraccion;
  decimal: number;
  mixto: string;
  pasos: string[];
}

const SIMBOLO: Record<OperacionFraccion, string> = {
  suma: '+',
  resta: '−',
  multiplicacion: '×',
  division: '÷',
};

export function mcd(a: number, b: number): number {
  let x = Math.abs(Math.trunc(a));
  let y = Math.abs(Math.trunc(b));
  while (y) {
    [x, y] = [y, x % y];
  }
  return x || 1;
}

export function simplificar(f: Fraccion): Fraccion {
  if (f.numerador === 0) return { numerador: 0, denominador: 1 };
  const d = mcd(f.numerador, f.denominador);
  const signo = f.denominador < 0 ? -1 : 1;
  return { numerador: (signo * f.numerador) / d, denominador: (signo * f.denominador) / d };
}

export function textoFraccion(f: Fraccion): string {
  return f.denominador === 1 ? String(f.numerador) : `${f.numerador}/${f.denominador}`;
}

export function numeroMixto(f: Fraccion): string {
  const s = simplificar(f);
  const entero = Math.trunc(s.numerador / s.denominador);
  const resto = Math.abs(s.numerador % s.denominador);
  if (resto === 0) return String(entero);
  if (entero === 0) return textoFraccion(s);
  return `${entero} ${resto}/${s.denominador}`;
}

function entero(valor: number, campo: string): number {
  if (!Number.isFinite(valor) || !Number.isInteger(valor)) {
    throw new Error(`El ${campo} debe ser un número entero.`);
  }
  if (Math.abs(valor) > 1_000_000_000) throw new Error(`El ${campo} es demasiado grande.`);
  return valor;
}

export function calculateCalculadoraFracciones(
  input: CalculadoraFraccionesInput,
): CalculadoraFraccionesResult {
  let a = entero(input.numerador1, 'primer numerador');
  let b = entero(input.denominador1, 'primer denominador');
  let c = entero(input.numerador2, 'segundo numerador');
  let d = entero(input.denominador2, 'segundo denominador');
  if (b === 0 || d === 0) throw new Error('Un denominador no puede ser cero.');
  // Denominadores siempre positivos: el signo queda en el numerador.
  if (b < 0) [a, b] = [-a, -b];
  if (d < 0) [c, d] = [-c, -d];
  const op = input.operacion;
  let sinSimplificar: Fraccion;
  const pasos: string[] = [];
  const f1 = `${a}/${b}`;
  const f2 = `${c}/${d}`;
  if (op === 'suma' || op === 'resta') {
    const signo = op === 'suma' ? 1 : -1;
    const comun = (b * d) / mcd(b, d);
    const n1 = a * (comun / b);
    const n2 = c * (comun / d);
    if (![comun, n1, n2].every(Number.isSafeInteger)) {
      throw new Error('Los números son demasiado grandes para calcular la fracción exacta.');
    }
    sinSimplificar = { numerador: n1 + signo * n2, denominador: comun };
    pasos.push(`Denominador común (mínimo común múltiplo): ${comun}.`);
    pasos.push(`${f1} = ${n1}/${comun} y ${f2} = ${n2}/${comun}.`);
    pasos.push(`${n1} ${SIMBOLO[op]} ${n2} = ${n1 + signo * n2}, sobre ${comun}.`);
  } else if (op === 'multiplicacion') {
    sinSimplificar = { numerador: a * c, denominador: b * d };
    pasos.push(`Numeradores: ${a} × ${c} = ${a * c}. Denominadores: ${b} × ${d} = ${b * d}.`);
  } else {
    if (c === 0) throw new Error('No se puede dividir por una fracción igual a cero.');
    sinSimplificar = { numerador: a * d, denominador: b * c };
    pasos.push(`Se multiplica por la fracción inversa: ${f1} × ${c < 0 ? -d : d}/${Math.abs(c)}.`);
    pasos.push(`Numeradores: ${a} × ${d} = ${a * d}. Denominadores: ${b} × ${c} = ${b * c}.`);
  }
  // Con numeradores y denominadores de hasta 10^9 los productos llegan a 10^18,
  // fuera del rango entero exacto de IEEE-754 (2^53): el MCD y la fracción
  // saldrían mal en silencio. Se avisa en vez de mostrar un resultado inexacto.
  if (
    !Number.isSafeInteger(sinSimplificar.numerador) ||
    !Number.isSafeInteger(sinSimplificar.denominador)
  ) {
    throw new Error('Los números son demasiado grandes para calcular la fracción exacta.');
  }
  const resultado = simplificar(sinSimplificar);
  const divisor = mcd(sinSimplificar.numerador, sinSimplificar.denominador);
  if (divisor > 1 && sinSimplificar.numerador !== 0) {
    pasos.push(`Se simplifica dividiendo por el máximo común divisor (${divisor}).`);
  }
  return {
    resultado,
    sinSimplificar,
    decimal: resultado.numerador / resultado.denominador,
    mixto: numeroMixto(resultado),
    pasos,
  };
}

export function calculadoraFraccionesToResults(r: CalculadoraFraccionesResult): CalculatorResult[] {
  return [
    {
      label: 'Resultado simplificado',
      value: r.decimal,
      format: 'text',
      textValue: textoFraccion(r.resultado),
      highlight: true,
    },
    { label: 'Número mixto', value: r.decimal, format: 'text', textValue: r.mixto },
    { label: 'Valor decimal', value: Math.round(r.decimal * 1_000_000) / 1_000_000, format: 'number' },
    {
      label: 'Desarrollo',
      value: 0,
      format: 'text',
      textValue: r.pasos.join(' '),
    },
  ];
}
