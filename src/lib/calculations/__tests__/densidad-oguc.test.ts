import { describe, it, expect } from 'vitest';
import {
  calculateDensidadOguc,
  densidadOgucToResults,
} from '../densidad-oguc';

describe('calculateDensidadOguc — coeficiente de densidad', () => {
  it('1.000 m² con 100 viv/ha y sin proximidad → coef 2,8 y 14 viviendas', () => {
    const r = calculateDensidadOguc({
      superficieM2: 1000,
      densidadNorma: 100,
      unidadDensidad: 'viv_ha',
      proximidad: 'ninguna',
    });
    expect(r.densidadHabHa).toBe(400);
    expect(r.coeficiente).toBe(2.8);
    expect(r.densidadMaxVivHa).toBeCloseTo(142.857, 2);
    expect(r.viviendasMaximas).toBe(14);
    expect(r.poblacionMaxima).toBe(40);
    expect(r.aplicaProximidad).toBe(false);
    expect(r.rebajaEstacionamientosPct).toBe(0);
  });

  it('misma norma con proximidad a transporte → coef 1,4 y 28 viviendas', () => {
    const r = calculateDensidadOguc({
      superficieM2: 1000,
      densidadNorma: 100,
      unidadDensidad: 'viv_ha',
      proximidad: 'transporte_600m',
    });
    expect(r.densidadHabHa).toBe(400);
    expect(r.coeficiente).toBe(1.4);
    expect(r.densidadMaxVivHa).toBeCloseTo(285.714, 2);
    expect(r.viviendasMaximas).toBe(28);
    expect(r.aplicaProximidad).toBe(true);
    expect(r.rebajaEstacionamientosPct).toBe(50);
  });

  it('densidad expresada en hab/ha no se multiplica por 4', () => {
    const r = calculateDensidadOguc({
      superficieM2: 500,
      densidadNorma: 280,
      unidadDensidad: 'hab_ha',
      proximidad: 'via_expresa',
    });
    expect(r.densidadHabHa).toBe(280);
    expect(r.coeficiente).toBe(1.4);
    expect(r.poblacionMaxima).toBe(14);
    expect(r.densidadMaxVivHa).toBe(200);
    expect(r.viviendasMaximas).toBe(10);
  });

  it.each(['via_expresa', 'via_troncal', 'transporte_600m'] as const)(
    '%s aplica coeficiente 1,4',
    (proximidad) => {
      const r = calculateDensidadOguc({
        superficieM2: 1000,
        densidadNorma: 100,
        unidadDensidad: 'hab_ha',
        proximidad,
      });
      expect(r.coeficiente).toBe(1.4);
    },
  );
});

describe('calculateDensidadOguc — estacionamientos y conjunto armónico', () => {
  it('rebaja máxima de 50% sobre la dotación del PRC solo con proximidad', () => {
    const r = calculateDensidadOguc({
      superficieM2: 1000,
      densidadNorma: 100,
      unidadDensidad: 'viv_ha',
      proximidad: 'via_troncal',
      estacionamientosPRC: 10,
    });
    expect(r.estacionamientosRebajaMax).toBe(5);
    expect(r.estacionamientosResultantes).toBe(5);
  });

  it('sin proximidad no rebaja estacionamientos', () => {
    const r = calculateDensidadOguc({
      superficieM2: 1000,
      densidadNorma: 100,
      unidadDensidad: 'viv_ha',
      proximidad: 'ninguna',
      estacionamientosPRC: 10,
    });
    expect(r.estacionamientosRebajaMax).toBeUndefined();
    expect(r.estacionamientosResultantes).toBeUndefined();
  });

  it('conjunto armónico desde 2.500 m²', () => {
    const base = {
      densidadNorma: 100,
      unidadDensidad: 'viv_ha' as const,
      proximidad: 'ninguna' as const,
    };
    expect(calculateDensidadOguc({ ...base, superficieM2: 2499 }).conjuntoArmonicoAplica).toBe(false);
    expect(calculateDensidadOguc({ ...base, superficieM2: 2500 }).conjuntoArmonicoAplica).toBe(true);
  });

  it('entradas negativas o NaN se normalizan a cero', () => {
    const r = calculateDensidadOguc({
      superficieM2: -10,
      densidadNorma: Number.NaN,
      unidadDensidad: 'viv_ha',
      proximidad: 'ninguna',
    });
    expect(r.superficieM2).toBe(0);
    expect(r.densidadNorma).toBe(0);
    expect(r.viviendasMaximas).toBe(0);
  });

  it('resultados incluyen rebaja de estacionamientos y aviso de conjunto armónico', () => {
    const r = calculateDensidadOguc({
      superficieM2: 2500,
      densidadNorma: 100,
      unidadDensidad: 'viv_ha',
      proximidad: 'transporte_600m',
      estacionamientosPRC: 20,
    });
    const results = densidadOgucToResults(r);
    expect(results[0].note?.href).toBe('/guias/decreto-68-oguc-2027-densidad-estacionamientos');
    expect(results.some((row) => row.label === 'Estacionamientos con rebaja máxima (50%)')).toBe(true);
    const conjunto = results.find((row) => row.label === 'Conjunto armónico');
    expect(conjunto?.note?.text).toContain('2.500');
  });
});
