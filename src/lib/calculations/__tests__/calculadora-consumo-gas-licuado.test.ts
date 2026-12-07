import { describe, expect, it } from 'vitest';
import { calculateCalculadoraConsumoGasLicuado } from '../calculadora-consumo-gas-licuado';

describe('calculadora-consumo-gas-licuado', () => {
  it('estima la duración de un cilindro de 15 kg', () => {
    const r = calculateCalculadoraConsumoGasLicuado({
      cilindroKg: 15,
      precioCilindro: 24000,
      horasCocinaDia: 1.5,
      minutosCalefontDia: 30,
      horasEstufaDia: 0,
    });
    expect(r.kgDia).toBe(1.02);
    expect(r.diasPorCilindro).toBe(14.8);
    expect(r.costoKg).toBe(1600);
  });

  it('exige al menos un uso', () => {
    expect(() =>
      calculateCalculadoraConsumoGasLicuado({ cilindroKg: 11, precioCilindro: 0, horasCocinaDia: 0, minutosCalefontDia: 0, horasEstufaDia: 0 }),
    ).toThrow();
  });
});
