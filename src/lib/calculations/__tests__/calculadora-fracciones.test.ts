import { describe, expect, it } from 'vitest';
import { calculateCalculadoraFracciones, calculadoraFraccionesToResults } from '../calculadora-fracciones';

describe('calculadora-fracciones', () => {
  it('suma con mínimo común múltiplo', () => {
    const r = calculateCalculadoraFracciones({ numerador1: 1, denominador1: 2, operacion: 'suma', numerador2: 1, denominador2: 3 });
    expect(r.resultado).toEqual({ numerador: 5, denominador: 6 });
    expect(calculadoraFraccionesToResults(r)[0].textValue).toBe('5/6');
  });

  it('divide y simplifica con signo en el numerador', () => {
    const r = calculateCalculadoraFracciones({ numerador1: 3, denominador1: 4, operacion: 'division', numerador2: -3, denominador2: 8 });
    expect(r.resultado).toEqual({ numerador: -2, denominador: 1 });
  });

  it('entrega número mixto y rechaza denominador cero', () => {
    const r = calculateCalculadoraFracciones({ numerador1: 7, denominador1: 3, operacion: 'multiplicacion', numerador2: 1, denominador2: 1 });
    expect(r.mixto).toBe('2 1/3');
    expect(() =>
      calculateCalculadoraFracciones({ numerador1: 1, denominador1: 0, operacion: 'suma', numerador2: 1, denominador2: 2 }),
    ).toThrow();
  });
});

describe('calculadora-fracciones — precisión (auditoría 2026-12)', () => {
  it('productos fuera del rango entero exacto avisan en vez de simplificar mal', () => {
    expect(() =>
      calculateCalculadoraFracciones({ numerador1: 999_999_999, denominador1: 999_999_998, operacion: 'multiplicacion', numerador2: 999_999_997, denominador2: 999_999_996 }),
    ).toThrow(/demasiado grandes/);
    expect(() =>
      calculateCalculadoraFracciones({ numerador1: 999_999_999, denominador1: 999_999_998, operacion: 'suma', numerador2: 1, denominador2: 999_999_997 }),
    ).toThrow(/demasiado grandes/);
  });

  it('números grandes pero seguros siguen calculándose exacto', () => {
    const r = calculateCalculadoraFracciones({ numerador1: 1_000_000, denominador1: 3, operacion: 'multiplicacion', numerador2: 3, denominador2: 1_000_000 });
    expect(r.resultado).toEqual({ numerador: 1, denominador: 1 });
  });
});
