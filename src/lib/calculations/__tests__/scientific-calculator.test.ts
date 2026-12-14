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

describe('evaluateScientific — auditoría 2026-12', () => {
  it('las funciones inversas devuelven grados en modo grados y radianes en modo radianes', () => {
    expect(evaluateScientific('asin(1)')).toBeCloseTo(90);
    expect(evaluateScientific('acos(0)')).toBeCloseTo(90);
    expect(evaluateScientific('atan(1)')).toBeCloseTo(45);
    expect(evaluateScientific('asin(1)', { degrees: false })).toBeCloseTo(Math.PI / 2);
  });
  it('tan(90) es indefinida', () => {
    expect(() => evaluateScientific('tan(90)')).toThrow(/no definido/);
    expect(evaluateScientific('tan(45)')).toBeCloseTo(1);
  });
  it('multiplicación implícita antes de una función', () => {
    expect(evaluateScientific('2sin(30)')).toBeCloseTo(1);
    expect(evaluateScientific('3sqrt(4)')).toBe(6);
  });
});

describe('evaluateScientific — multiplicación implícita con precedencia', () => {
  it('2^3(2) = 16 y 2^3sqrt(4) = 16', () => {
    expect(evaluateScientific('2^3(2)')).toBe(16);
    expect(evaluateScientific('2^3sqrt(4)')).toBe(16);
    expect(evaluateScientific('2(3+4)')).toBe(14);
    expect(evaluateScientific('2pi')).toBeCloseTo(2 * Math.PI);
  });
});

describe('evaluateScientific — menos unario', () => {
  it('exponente negativo y signos', () => {
    expect(evaluateScientific('2^-3')).toBe(0.125);
    expect(evaluateScientific('-2^2')).toBe(-4);
    expect(evaluateScientific('2*-3')).toBe(-6);
    expect(evaluateScientific('--2')).toBe(2);
    expect(() => evaluateScientific('2*/3')).toThrow();
  });
});
