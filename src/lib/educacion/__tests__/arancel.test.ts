import { describe, expect, it } from 'vitest';
import { calcularBrechaArancel } from '../arancel';

describe('brecha de arancel', () => {
  it('compara por separado el CAE, la Gratuidad y el Fondo Solidario', () => {
    expect(calcularBrechaArancel(5_000_000, 3_500_000, 75)).toEqual({
      diferencia: 1_500_000,
      caeMaximo: 3_500_000,
      saldoCae: 1_500_000,
      fondoSolidario: 2_625_000,
      saldoFondo: 2_375_000,
      saldoGratuidad: 0,
    });
  });

  it('limita el financiamiento al costo real del arancel', () => {
    const result = calcularBrechaArancel(2_000_000, 3_000_000, 100);
    expect(result).toMatchObject({ diferencia: -1_000_000, saldoCae: 0, saldoFondo: 0 });
  });

  it.each([-1, 1000.5, Infinity, Number.NaN])('rechaza un arancel de %s pesos', (amount) => {
    expect(calcularBrechaArancel(amount, 1_000_000, 100)).toBeNull();
    expect(calcularBrechaArancel(1_000_000, amount, 100)).toBeNull();
  });

  it('valida el porcentaje y admite una cobertura del 50%', () => {
    expect(calcularBrechaArancel(10, 10, 49)).toBeNull();
    expect(calcularBrechaArancel(10, 10, 101)).toBeNull();
    expect(calcularBrechaArancel(10, 10, 50)?.fondoSolidario).toBe(5);
  });
});
