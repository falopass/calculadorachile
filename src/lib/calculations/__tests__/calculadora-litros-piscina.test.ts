import { describe, expect, it } from 'vitest';
import { calculateCalculadoraLitrosPiscina } from '../calculadora-litros-piscina';

describe('calculadora-litros-piscina', () => {
  it('usa la profundidad media en piscinas rectangulares', () => {
    const r = calculateCalculadoraLitrosPiscina({
      forma: 'rectangular',
      largo: 8,
      ancho: 4,
      profundidadMinima: 1,
      profundidadMaxima: 2,
      precioM3: 1400,
    });
    expect(r.litros).toBe(48000);
    expect(r.costoLlenado).toBe(67200);
  });

  it('calcula piscinas circulares por diámetro', () => {
    const r = calculateCalculadoraLitrosPiscina({
      forma: 'circular',
      largo: 3.66,
      ancho: 0,
      profundidadMinima: 0.76,
      profundidadMaxima: 0,
      precioM3: 0,
    });
    expect(r.litros).toBe(7996);
  });
});
