import { describe, expect, it } from 'vitest';
import { btuBaseEnergyStar, calculateCalculadoraBtuAireAcondicionado } from '../calculadora-btu-aire-acondicionado';

describe('calculadora-btu-aire-acondicionado', () => {
  it('usa la tabla ENERGY STAR por superficie', () => {
    expect(btuBaseEnergyStar(20)).toBe(6000);
    expect(btuBaseEnergyStar(35)).toBe(9000);
  });

  it('aplica sol, personas extra y altura de techo', () => {
    const r = calculateCalculadoraBtuAireAcondicionado({
      superficie: 35,
      alturaTecho: 2.7,
      personas: 4,
      exposicionSol: 'soleada',
      esCocina: false,
    });
    expect(r.btuCalculado).toBe(12300);
    expect(r.equipoSugerido).toBe(18000);
  });
});
