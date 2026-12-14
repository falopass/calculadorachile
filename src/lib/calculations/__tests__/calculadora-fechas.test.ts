import { describe, expect, it } from 'vitest';
import { calculateCalculadoraFechas } from '../calculadora-fechas';

describe('calculateCalculadoraFechas', () => {
  it('cuenta días corridos, semanas y descomposición calendario', () => {
    const r = calculateCalculadoraFechas({ modo: 'diferencia', fechaInicio: '2026-01-01', fechaFin: '2027-03-02' });
    expect(r.diasCorridos).toBe(425);
    expect(r.diasIncluyendoAmbos).toBe(426);
    expect(r.anosCompletos).toBe(1);
    expect(r.mesesCompletos).toBe(2);
    expect(r.diasRestantesMes).toBe(1);
  });
  it('cuenta correctamente fin de semana y valida proyecciones', () => {
    const r = calculateCalculadoraFechas({ modo: 'diferencia', fechaInicio: '2026-01-30', fechaFin: '2026-02-02' });
    expect(r.diasCorridos).toBe(3);
    expect(r.finesDeSemana).toBe(2);
    expect(calculateCalculadoraFechas({ modo: 'sumar', fechaInicio: '2026-12-20', dias: 20 }).fechaResultado).toBe('2027-01-09');
    expect(calculateCalculadoraFechas({ modo: 'restar', fechaInicio: '2027-01-09', dias: 20 }).fechaResultado).toBe('2026-12-20');
  });
  it('rechaza fechas imposibles', () => {
    expect(() => calculateCalculadoraFechas({ modo: 'diferencia', fechaInicio: '2026-02-30', fechaFin: '2026-03-01' })).toThrow();
  });


it('descompone un aniversario anual aunque el inicio sea 31 de enero', () => {
  const r = calculateCalculadoraFechas({ modo: 'diferencia', fechaInicio: '2025-01-31', fechaFin: '2026-01-31' });
  expect(r.anosCompletos).toBe(1);
  expect(r.mesesCompletos).toBe(0);
  expect(r.diasRestantesMes).toBe(0);
});

});

it('respeta los años de cuatro cifras y rechaza fechas fuera de rango', () => {
  const r = calculateCalculadoraFechas({
    modo: 'diferencia',
    fechaInicio: '0098-01-31',
    fechaFin: '0098-02-28',
  });
  expect(r.mesesCompletos).toBe(1);
  expect(r.diasRestantesMes).toBe(0);
  for (const fechaInicio of ['0000-01-01', '2026-13-01', '9999-12-31']) {
    expect(() => calculateCalculadoraFechas({ modo: 'sumar', fechaInicio, dias: 1 })).toThrow(/fecha/);
  }
});
