// ============================================
// Tests de comparador AFP
// ----------------------------------------------
// Verifica que la AFP más barata sea Uno, que las comparaciones
// respeten el tope imponible y que el ahorro sea consistente.
// ============================================

import { describe, it, expect } from 'vitest';
import { calculateComparadorAFP } from '../comparador-afp';
import { AFP, UF, TOPE_IMPOSITIVO } from '@/lib/values/constants';

describe('calculateComparadorAFP', () => {
  it('AFP Uno (0,46%) es la más barata en 2026', () => {
    const r = calculateComparadorAFP({
      sueldoBruto: 1_000_000,
      afpActual: 'habitat',
      anosPension: 30,
    });
    expect(r.mejorAFP).toBe(AFP.uno.nombre);
  });

  it('desglose ordenado por costo anual creciente', () => {
    const r = calculateComparadorAFP({
      sueldoBruto: 1_500_000,
      afpActual: 'capital',
      anosPension: 20,
    });
    for (let i = 1; i < r.desgloseAFP.length; i++) {
      expect(r.desgloseAFP[i].costoAnual).toBeGreaterThanOrEqual(
        r.desgloseAFP[i - 1].costoAnual,
      );
    }
  });

  it('aplica tope imponible 90 UF para sueldos altos', () => {
    const sueldoTop = 10_000_000;
    const topeCLP = TOPE_IMPOSITIVO.afp_salud * UF.valor;
    const r = calculateComparadorAFP({
      sueldoBruto: sueldoTop,
      afpActual: 'habitat',
      anosPension: 1,
    });
    // Costo anual con tope = topeCLP × comisión × 12
    const esperadoHabitat = topeCLP * (AFP.habitat.comision / 100) * 12;
    expect(r.costoAnualActual).toBeCloseTo(esperadoHabitat, -1);
  });

  it('ahorro total = ahorro anual × años', () => {
    const r = calculateComparadorAFP({
      sueldoBruto: 1_000_000,
      afpActual: 'provida',
      anosPension: 25,
    });
    expect(r.ahorroTotalPeriodo).toBe(r.ahorroAnual * r.anosPension);
  });

  it('si el usuario ya está en la más barata, ahorro es cero', () => {
    const r = calculateComparadorAFP({
      sueldoBruto: 800_000,
      afpActual: 'uno',
      anosPension: 10,
    });
    expect(r.ahorroAnual).toBe(0);
    expect(r.ahorroTotalPeriodo).toBe(0);
  });

  it('todas las 7 AFP están en el desglose', () => {
    const r = calculateComparadorAFP({
      sueldoBruto: 1_000_000,
      afpActual: 'habitat',
      anosPension: 10,
    });
    expect(r.desgloseAFP).toHaveLength(7);
  });
});

it('usa la UF recibida en el tope de la base', () => {
  const base = { afpActual: 'habitat', anosPension: 10, valorUF: 40_000 } as const;
  const alto = calculateComparadorAFP({ ...base, sueldoBruto: 6_000_000 });
  const tope = calculateComparadorAFP({ ...base, sueldoBruto: 3_600_000 });
  expect(alto.costoAnualActual).toBe(tope.costoAnualActual);
  expect(alto.costoAnualActual).toBe(548_640);
});

it('normaliza valores no finitos de sueldoBruto', () => {
  const calcular = (sueldoBruto: number) =>
    calculateComparadorAFP({ sueldoBruto, afpActual: 'habitat', anosPension: 30 });
  expect(calcular(NaN)).toEqual(calcular(0));
  expect(calcular(Infinity)).toEqual(calcular(0));
});

it('desempata por comisión y calcula el ahorro con los costos publicados', () => {
  const base = { afpActual: 'habitat', anosPension: 1 } as const;
  expect(calculateComparadorAFP({ ...base, sueldoBruto: 0 }).mejorAFP).toBe(AFP.uno.nombre);
  const r = calculateComparadorAFP({ ...base, sueldoBruto: 553_554 });
  expect(r.desgloseAFP[0].ahorroVsActual).toBe(r.ahorroAnual);
  expect(() => calculateComparadorAFP({ ...base, sueldoBruto: 1, afpActual: 'x' as 'uno' })).toThrow('AFP válida');
});
