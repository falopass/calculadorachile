import { describe, expect, it } from 'vitest';
import { calculateCalculadoraReglaDeTres } from '../calculadora-regla-de-tres';

describe('calculadora-regla-de-tres', () => {
  it('resuelve la proporción directa', () => {
    expect(calculateCalculadoraReglaDeTres({ tipo: 'directa', valorA: 3, valorB: 1500, valorC: 5 }).x).toBe(2500);
  });

  it('resuelve la proporción inversa', () => {
    expect(calculateCalculadoraReglaDeTres({ tipo: 'inversa', valorA: 4, valorB: 6, valorC: 3 }).x).toBe(8);
  });

  it('rechaza divisiones por cero', () => {
    expect(() => calculateCalculadoraReglaDeTres({ tipo: 'directa', valorA: 0, valorB: 1, valorC: 1 })).toThrow();
  });
});
