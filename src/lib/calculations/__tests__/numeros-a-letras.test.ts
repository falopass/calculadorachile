import { describe, expect, it } from 'vitest';
import { montoEnLetras, numeroALetras, parseMontoChileno } from '../numeros-a-letras';

describe('numeroALetras', () => {
  it.each([
    [0, 'cero'],
    [1, 'uno'],
    [15, 'quince'],
    [16, 'dieciséis'],
    [21, 'veintiuno'],
    [22, 'veintidós'],
    [31, 'treinta y uno'],
    [100, 'cien'],
    [101, 'ciento uno'],
    [115, 'ciento quince'],
    [500, 'quinientos'],
    [999, 'novecientos noventa y nueve'],
    [1000, 'mil'],
    [1001, 'mil uno'],
    [21_000, 'veintiún mil'],
    [100_000, 'cien mil'],
    [123_456, 'ciento veintitrés mil cuatrocientos cincuenta y seis'],
    [1_000_000, 'un millón'],
    [2_000_000, 'dos millones'],
    [21_000_000, 'veintiún millones'],
    [1_000_000_000, 'mil millones'],
    [2_500_000_000, 'dos mil quinientos millones'],
    [1_000_000_000_000, 'un billón'],
    [3_000_000_000_001, 'tres billones uno'],
  ])('%i → %s', (n, texto) => {
    expect(numeroALetras(n)).toBe(texto);
  });

  it('rechaza negativos y montos fuera de rango', () => {
    expect(() => numeroALetras(-1)).toThrow();
    expect(() => numeroALetras(1e15)).toThrow();
  });
});

describe('montoEnLetras (cheques)', () => {
  it('usa apócope y «de pesos» cuando corresponde', () => {
    expect(montoEnLetras(1)).toBe('un peso');
    expect(montoEnLetras(21)).toBe('veintiún pesos');
    expect(montoEnLetras(101)).toBe('ciento un pesos');
    expect(montoEnLetras(1_000_000)).toBe('un millón de pesos');
    expect(montoEnLetras(3_000_000)).toBe('tres millones de pesos');
    expect(montoEnLetras(1_500_000)).toBe('un millón quinientos mil pesos');
  });

  it('mayúsculas para cheque y centavos opcionales', () => {
    expect(montoEnLetras(350_000, { mayusculas: true })).toBe('TRESCIENTOS CINCUENTA MIL PESOS');
    expect(
      montoEnLetras(12, { moneda: { singular: 'dólar', plural: 'dólares' }, centavos: 5 }),
    ).toBe('doce dólares con 05/100');
  });
});

describe('parseMontoChileno', () => {
  it('acepta puntos de miles y coma decimal', () => {
    expect(parseMontoChileno('$1.234.567')).toEqual({ entero: 1_234_567, centavos: 0 });
    expect(parseMontoChileno('1234,5')).toEqual({ entero: 1234, centavos: 50 });
    expect(parseMontoChileno('12a')).toBeNull();
    expect(parseMontoChileno('')).toBeNull();
  });
});
