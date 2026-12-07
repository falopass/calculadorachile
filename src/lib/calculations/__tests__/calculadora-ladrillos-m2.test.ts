import { describe, expect, it } from 'vitest';
import { calculateCalculadoraLadrillosM2 } from '../calculadora-ladrillos-m2';

const base = { superficie: 1, largoCm: 29, anchoCm: 14, canteriaCm: 1.5, merma: 0 };

describe('calculadora-ladrillos-m2', () => {
  it('reproduce el rendimiento del fabricante (S7 39, S9 31, S11 26 un/m²)', () => {
    expect(calculateCalculadoraLadrillosM2({ ...base, altoCm: 7.1 }).unidadesPorM2).toBe(39);
    expect(calculateCalculadoraLadrillosM2({ ...base, altoCm: 9.4 }).unidadesPorM2).toBe(31);
    expect(calculateCalculadoraLadrillosM2({ ...base, altoCm: 11.3 }).unidadesPorM2).toBe(26);
  });

  it('suma la merma a las unidades a comprar', () => {
    const r = calculateCalculadoraLadrillosM2({ ...base, superficie: 10, altoCm: 7.1, merma: 5 });
    expect(r.unidadesNetas).toBe(382);
    expect(r.unidadesConMerma).toBe(401);
  });
});
