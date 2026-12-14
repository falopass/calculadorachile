// ============================================
// Conversor de números romanos (1 a 3.999)
// --------------------------------------------
// Notación sustractiva estándar (IV, IX, XL, XC, CD, CM). La lectura
// valida la forma canónica: «IIII» o «VX» se rechazan.
// ============================================

import type { CalculatorResult } from '@/types/calculator';

export type DireccionRomanos = 'arabigo-a-romano' | 'romano-a-arabigo';

export interface ConversorNumerosRomanosInput {
  direccion: DireccionRomanos;
  valor: string;
}

export interface ConversorNumerosRomanosResult {
  arabigo: number;
  romano: string;
  desglose: string;
}

const TABLA: [number, string][] = [
  [1000, 'M'],
  [900, 'CM'],
  [500, 'D'],
  [400, 'CD'],
  [100, 'C'],
  [90, 'XC'],
  [50, 'L'],
  [40, 'XL'],
  [10, 'X'],
  [9, 'IX'],
  [5, 'V'],
  [4, 'IV'],
  [1, 'I'],
];

export function aRomano(n: number): string {
  if (!Number.isInteger(n) || n < 1 || n > 3999) {
    throw new Error('Los números romanos clásicos van de 1 a 3.999.');
  }
  let resto = n;
  let salida = '';
  for (const [valor, simbolo] of TABLA) {
    while (resto >= valor) {
      salida += simbolo;
      resto -= valor;
    }
  }
  return salida;
}

export function desdeRomano(texto: string): number {
  const limpio = texto.trim().toUpperCase();
  if (!/^[MDCLXVI]+$/.test(limpio)) throw new Error('Usa solo las letras I, V, X, L, C, D y M.');
  const valores: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  let total = 0;
  for (let i = 0; i < limpio.length; i++) {
    const actual = valores[limpio[i]];
    const siguiente = i + 1 < limpio.length ? valores[limpio[i + 1]] : 0;
    total += actual < siguiente ? -actual : actual;
  }
  if (total < 1 || total > 3999 || aRomano(total) !== limpio) {
    throw new Error(`«${limpio}» no es un número romano bien escrito.`);
  }
  return total;
}

function desglose(n: number): string {
  const partes: string[] = [];
  let resto = n;
  for (const [valor, simbolo] of TABLA) {
    while (resto >= valor) {
      partes.push(`${simbolo} (${valor.toLocaleString('es-CL')})`);
      resto -= valor;
    }
  }
  return partes.join(' + ');
}

export function calculateConversorNumerosRomanos(
  input: ConversorNumerosRomanosInput,
): ConversorNumerosRomanosResult {
  const texto = String(input.valor ?? '').trim();
  if (!texto) throw new Error('Ingresa un número o un número romano.');
  if (input.direccion === 'romano-a-arabigo') {
    const arabigo = desdeRomano(texto);
    return { arabigo, romano: aRomano(arabigo), desglose: desglose(arabigo) };
  }
  if (!/^(?:\d+|\d{1,3}\.\d{3})$/.test(texto)) {
    throw new Error('Ingresa un entero entre 1 y 3.999.');
  }
  const n = Number(texto.replace('.', ''));
  const romano = aRomano(n);
  return { arabigo: n, romano, desglose: desglose(n) };
}

export function conversorNumerosRomanosToResults(r: ConversorNumerosRomanosResult): CalculatorResult[] {
  return [
    { label: 'Número romano', value: r.arabigo, format: 'text', textValue: r.romano, highlight: true },
    { label: 'Número arábigo', value: r.arabigo, format: 'number' },
    { label: 'Desglose', value: r.arabigo, format: 'text', textValue: r.desglose },
  ];
}
