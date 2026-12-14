import { describe, it, expect } from 'vitest';
import { parseNumberInput } from '../parse-number-input';

describe('parseNumberInput', () => {
  it('formato chileno: miles con punto y decimal con coma', () => {
    expect(parseNumberInput('1.234.567')).toBe(1234567);
    expect(parseNumberInput('4,5')).toBe(4.5);
    expect(parseNumberInput('1.234,5')).toBe(1234.5);
  });
  it('en campos enteros "4.5" sigue siendo 45 (punto = miles)', () => {
    expect(parseNumberInput('4.5')).toBe(45);
  });
  it('en campos decimales acepta punto decimal cuando no es un miles chileno', () => {
    expect(parseNumberInput('4.5', true)).toBe(4.5);
    expect(parseNumberInput('6.28', true)).toBe(6.28);
    expect(parseNumberInput('3.500', true)).toBe(3500);
    expect(parseNumberInput('4,', true)).toBe(4);
  });
  it('nunca interpreta fracciones con parte entera cero como separador de miles', () => {
    expect(parseNumberInput('0.001')).toBe(0.001);
    expect(parseNumberInput('0.0001')).toBe(0.0001);
    expect(parseNumberInput('0,001')).toBe(0.001);
    expect(parseNumberInput('0.045', true)).toBe(0.045);
    expect(parseNumberInput('-0.001', true)).toBe(-0.001);
  });
  it('conserva miles chilenos y decimales con coma', () => {
    expect(parseNumberInput('1.000', true)).toBe(1000);
    expect(parseNumberInput('10.000', true)).toBe(10000);
    expect(parseNumberInput('1.250.000', true)).toBe(1250000);
    expect(parseNumberInput('1.5', true)).toBe(1.5);
    expect(parseNumberInput('12,34', true)).toBe(12.34);
    expect(parseNumberInput('1.234,56', true)).toBe(1234.56);
  });
  it('vacío o basura → 0', () => {
    expect(parseNumberInput('')).toBe(0);
    expect(parseNumberInput('abc')).toBe(0);
  });
  it('rechaza texto inválido solo al activar la validación estricta', () => {
    for (const value of ['½', 'texto', '2abc', '', '2,5,3']) {
      expect(parseNumberInput(value, true, true)).toBeNaN();
    }
    expect(parseNumberInput('2.0', true, true)).toBe(2);
    expect(parseNumberInput('-2.0', true, true)).toBe(-2);
    expect(parseNumberInput('2,5', true, true)).toBe(2.5);
    expect(parseNumberInput('½')).toBe(0);
  });
});

describe('parseNumberInput — montos pegados (auditoría 2026-12)', () => {
  it('ignora $, % y espacios (también no separables)', () => {
    expect(parseNumberInput('$100.000')).toBe(100000);
    expect(parseNumberInput('$ 1.234.567')).toBe(1234567);
    expect(parseNumberInput('1\u00a0000\u00a0000')).toBe(1000000);
    expect(parseNumberInput('15,25%', true)).toBe(15.25);
    expect(parseNumberInput('$84.750', false, true)).toBe(84750);
  });
});
