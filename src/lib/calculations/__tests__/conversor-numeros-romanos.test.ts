import { describe, expect, it } from 'vitest';
import { aRomano, calculateConversorNumerosRomanos, desdeRomano } from '../conversor-numeros-romanos';

describe('conversor-numeros-romanos', () => {
  it('convierte arábigos a romanos', () => {
    expect(aRomano(2026)).toBe('MMXXVI');
    expect(aRomano(3999)).toBe('MMMCMXCIX');
    expect(calculateConversorNumerosRomanos({ direccion: 'arabigo-a-romano', valor: '1.994' }).romano).toBe('MCMXCIV');
  });

  it('lee romanos canónicos y rechaza formas inválidas', () => {
    expect(desdeRomano('mcmxciv')).toBe(1994);
    expect(() => desdeRomano('IIII')).toThrow();
    expect(() => desdeRomano('VX')).toThrow();
    expect(() => aRomano(4000)).toThrow();
  });
});

it.each(['1.5', '1..234', '1e3', '0x10'])('rechaza arábigos mal formados (%s)', (valor) => {
  expect(() => calculateConversorNumerosRomanos({ direccion: 'arabigo-a-romano', valor })).toThrow();
});
