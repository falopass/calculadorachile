import { describe, expect, it } from 'vitest';
import { calculateCalculadoraCeramicaM2 } from '../calculadora-ceramica-m2';

describe('calculadora-ceramica-m2', () => {
  it('calcula cajas, palmetas y adhesivo con 10 % de merma', () => {
    const r = calculateCalculadoraCeramicaM2({
      largo: 4,
      ancho: 3,
      largoPalmetaCm: 45,
      anchoPalmetaCm: 45,
      m2PorCaja: 2.03,
      merma: 10,
      espesorAdhesivoMm: 5,
    });
    expect(r.superficieConMerma).toBe(13.2);
    expect(r.cajas).toBe(7);
    expect(r.palmetas).toBe(66);
    expect(r.sacosAdhesivo).toBe(5);
  });
});
