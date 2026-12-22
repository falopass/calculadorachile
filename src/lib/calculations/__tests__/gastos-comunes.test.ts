// ============================================
// Tests del gasto común por prorrateo (Ley 21.442)
// ============================================

import { describe, it, expect } from 'vitest';
import { calculateGastosComunes, gastosComunesToResults } from '../gastos-comunes';

describe('calculateGastosComunes', () => {
  it('reparte el total por prorrateo y suma fondo de reserva y consumos propios', () => {
    expect(
      calculateGastosComunes({
        gastoComunTotal: 18_000_000,
        prorrateo: 0.85,
        consumosPropios: 25_000,
      }),
    ).toMatchObject({
      gastoComun: 153_000,
      fondoReserva: 7_650,
      consumosPropios: 25_000,
      totalMensual: 185_650,
    });
  });

  it('usa el recargo de fondo de reserva que fija el condominio', () => {
    const r = calculateGastosComunes({ gastoComunTotal: 10_000_000, prorrateo: 1, fondoReserva: 10 });
    expect(r.fondoReserva).toBe(10_000);
    expect(r.totalMensual).toBe(110_000);
  });

  it('avisa cuando el fondo de reserva queda bajo el mínimo legal de 5%', () => {
    const nota = (fondoReserva: number) =>
      gastosComunesToResults(
        calculateGastosComunes({ gastoComunTotal: 10_000_000, prorrateo: 1, fondoReserva }),
      )[0].note!.text;
    expect(nota(4)).toContain('al menos 5%');
    expect(nota(5)).not.toContain('al menos 5%');
  });

  it('los prorrateos que suman 100% cobran el total del condominio', () => {
    const suma = [40, 35, 25].reduce(
      (total, prorrateo) =>
        total + calculateGastosComunes({ gastoComunTotal: 2_000_000, prorrateo }).gastoComun,
      0,
    );
    expect(suma).toBe(2_000_000);
  });

  it('acota valores negativos, no numéricos y sobre 100%', () => {
    expect(calculateGastosComunes({ gastoComunTotal: -1, prorrateo: 1 }).totalMensual).toBe(0);
    expect(calculateGastosComunes({ gastoComunTotal: NaN, prorrateo: 1 }).totalMensual).toBe(0);
    expect(calculateGastosComunes({ gastoComunTotal: 1_000, prorrateo: 150 }).gastoComun).toBe(1_000);
  });
});
