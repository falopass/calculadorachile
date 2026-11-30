import { describe, expect, it } from 'vitest';
import { calculateIMC } from '../imc';

describe('calculateIMC', () => {
  it('calcula IMC y rango saludable', () => {
    const r = calculateIMC({ pesoKg: 70, estaturaCm: 170 });
    expect(r.imc).toBe(24.2);
    expect(r.categoria).toBe('normal');
    expect(r.pesoMinimoNormal).toBe(53.5);
    expect(r.pesoMaximoNormal).toBe(72);
  });
  it('clasifica umbrales OMS', () => {
    expect(calculateIMC({ pesoKg: 50, estaturaCm: 170 }).categoria).toBe('bajo-peso');
    expect(calculateIMC({ pesoKg: 75, estaturaCm: 170 }).categoria).toBe('sobrepeso');
    expect(calculateIMC({ pesoKg: 90, estaturaCm: 170 }).categoria).toBe('obesidad');
  });
  it('valida rangos razonables', () => {
    expect(() => calculateIMC({ pesoKg: 0, estaturaCm: 170 })).toThrow();
    expect(() => calculateIMC({ pesoKg: 70, estaturaCm: 40 })).toThrow();
  });
});
