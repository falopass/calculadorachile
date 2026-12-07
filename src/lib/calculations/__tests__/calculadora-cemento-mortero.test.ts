import { describe, expect, it } from 'vitest';
import { calculateCalculadoraCementoMortero } from '../calculadora-cemento-mortero';

describe('calculadora-cemento-mortero', () => {
  it('calcula sacos de 25 kg para un radier de 4 × 5 m y 10 cm con 5 % de merma', () => {
    const r = calculateCalculadoraCementoMortero({ elemento: 'radier', largo: 4, ancho: 5, espesorCm: 10, merma: 5 });
    expect(r.volumenM3).toBe(2);
    expect(r.volumenConMermaM3).toBe(2.1);
    expect(r.sacosCemento).toBe(27);
  });

  it('el mortero de pega no lleva grava', () => {
    const r = calculateCalculadoraCementoMortero({ elemento: 'mortero-pega', largo: 1, ancho: 1, espesorCm: 100, merma: 0 });
    expect(r.sacosCemento).toBe(17);
    expect(r.gravaM3).toBe(0);
  });
});
