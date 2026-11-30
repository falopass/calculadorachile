import { describe, expect, it } from 'vitest';
import { evaluateScientific } from '../scientific-calculator';

describe('evaluateScientific', () => {
  it('respeta precedencia y paréntesis', () => {
    expect(evaluateScientific('2+3*4')).toBe(14);
    expect(evaluateScientific('(2+3)*4')).toBe(20);
  });
  it('evalúa potencias, porcentaje y multiplicación implícita', () => {
    expect(evaluateScientific('2^3^2')).toBe(512);
    expect(evaluateScientific('50%+1')).toBe(1.5);
    expect(evaluateScientific('2(3+4)')).toBe(14);
  });
  it('evalúa funciones científicas en grados por defecto', () => {
    expect(evaluateScientific('sin(90)')).toBeCloseTo(1);
    expect(evaluateScientific('sqrt(9)+log(100)')).toBe(5);
  });
  it('rechaza expresiones incompletas o no soportadas', () => {
    expect(() => evaluateScientific('2+')).toThrow();
    expect(() => evaluateScientific('eval(1)')).toThrow();
  });
});
