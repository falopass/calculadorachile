import { describe, expect, it } from 'vitest';
import { JORNADA_LEGAL } from '@/lib/values/constants';
import { calculateHorasExtra } from '../horas-extra';

describe('calculateHorasExtra', () => {
  it('usa 42 horas como jornada vigente desde abril de 2026', () => {
    const result = calculateHorasExtra({ sueldoBruto: 1_000_000, horasExtra: 0 });
    expect(result.jornadaSemanal).toBe(JORNADA_LEGAL.actual);
  });

  it('aplica la fórmula mensual de la DT', () => {
    const result = calculateHorasExtra({
      sueldoBruto: 1_000_000,
      horasExtra: 1,
      jornadaSemanal: 42,
    });
    const horaOrdinaria = ((1_000_000 / 30) * 28) / (42 * 4);
    expect(result.valorHoraNormal).toBe(Math.round(horaOrdinaria));
    expect(result.valorHoraExtra).toBe(Math.round(horaOrdinaria * 1.5));
    expect(result.valorHoraExtra).toBe(8_333);
  });

  it('reproduce el ejemplo editorial de $700.000 y 10 horas con jornada de 42', () => {
    const result = calculateHorasExtra({
      sueldoBruto: 700_000,
      horasExtra: 10,
      jornadaSemanal: 42,
    });
    expect(result.valorHoraNormal).toBe(3_889);
    expect(result.valorHoraExtra).toBe(5_833);
    expect(result.totalHorasExtra).toBe(58_333);
  });

  it.each([
    { sueldo: 800_000, horas: 10, jornada: 42 as const, total: 66_667 },
    { sueldo: 1_200_000, horas: 8, jornada: 42 as const, total: 80_000 },
    { sueldo: 553_553, horas: 10, jornada: 42 as const, total: 46_129 },
    { sueldo: 800_000, horas: 10, jornada: 44 as const, total: 63_636 },
  ])('reproduce el ejemplo editorial de $sueldo con $horas horas y jornada $jornada', (caso) => {
    const result = calculateHorasExtra({
      sueldoBruto: caso.sueldo,
      horasExtra: caso.horas,
      jornadaSemanal: caso.jornada,
    });
    expect(result.totalHorasExtra).toBe(caso.total);
  });

  it('el recargo mínimo es 50%', () => {
    const result = calculateHorasExtra({
      sueldoBruto: 800_000,
      horasExtra: 2,
      recargoPersonalizado: 20,
    });
    expect(result.recargo).toBe(50);
  });

  it('acepta un pacto más favorable', () => {
    const result = calculateHorasExtra({
      sueldoBruto: 800_000,
      horasExtra: 2,
      recargoPersonalizado: 75,
    });
    expect(result.recargo).toBe(75);
  });

  it('suma las horas extra al sueldo base', () => {
    const result = calculateHorasExtra({ sueldoBruto: 1_000_000, horasExtra: 4 });
    expect(result.totalAPagar).toBe(1_000_000 + result.totalHorasExtra);
  });

  it('usa el promedio declarado para remuneración variable', () => {
    const result = calculateHorasExtra({
      sueldoBruto: 800_000,
      horasExtra: 1,
      sueldoVariable: true,
      sueldoPromedio3Meses: 1_200_000,
    });
    expect(result.sueldoBaseCalculo).toBe(1_200_000);
  });

  it('solo expone el máximo diario de dos horas', () => {
    const result = calculateHorasExtra({
      sueldoBruto: 800_000,
      horasExtra: 0,
      mostrarTopeLegal: true,
    });
    expect(result.topeLegalDiario).toBe(2);
    expect(result).not.toHaveProperty('topeLegal.horasSemanal');
  });
});

it('cotiza solo la parte de horas extra bajo cada tope', () => {
  const base = { valorUF: 40_000, horasExtra: 10, calcularImpactoCotizaciones: true };
  const r = calculateHorasExtra({ ...base, sueldoBruto: 3_590_000 });
  expect(r.impactoCotizaciones?.afp).toBe(1_000);
  expect(r.impactoCotizaciones?.salud).toBeCloseTo(700);
  expect(r.impactoCotizaciones?.seguroCesantia).toBeGreaterThan(0);
  expect(calculateHorasExtra({ ...base, sueldoBruto: 5_408_000 }).impactoCotizaciones?.total).toBe(0);
});

it('normaliza valores no finitos de sueldoBruto', () => {
  const calcular = (sueldoBruto: number) =>
    calculateHorasExtra({ sueldoBruto, horasExtra: 0 });
  expect(calcular(NaN)).toEqual(calcular(0));
  expect(calcular(Infinity)).toEqual(calcular(0));
});
