import { describe, it, expect } from 'vitest';
import { calculateAguinaldo, aguinaldoToResults } from '../aguinaldo';
import { REAJUSTE } from '@/lib/q1-2027/reajuste-sector-publico';
import { AGUINALDO_2026 } from '@/lib/values/constants';

describe('calculateAguinaldo', () => {
  it('12 meses FP 2026 pagan el monto base completo', () => {
    const r = calculateAguinaldo({
      tipo: 'fiestas_patrias',
      sueldoBruto: 800_000,
      mesesTrabajados: 12,
      esSectorPublico: true,
    });
    expect(r.montoBase).toBe(AGUINALDO_2026.fiestas_patrias);
    expect(r.montoProporcional).toBe(AGUINALDO_2026.fiestas_patrias);
    expect(r.advertencia).toBeUndefined();
  });

  it('Navidad 2026 usa la Ley 21.866 y avisa de la diferencia con el monto anterior', () => {
    const r = calculateAguinaldo({
      tipo: 'navidad',
      sueldoBruto: 800_000,
      mesesTrabajados: 12,
      esSectorPublico: true,
    });
    expect(r.montoBase).toBe(74_481);
    expect(AGUINALDO_2026.navidad_tramo2).toBe(39_399);
    expect([AGUINALDO_2026.navidad, AGUINALDO_2026.navidad_tramo2]).toEqual([...REAJUSTE.navidad]);
    expect(AGUINALDO_2026.navidad_umbral_liquido).toBe(REAJUSTE.corteAguinaldo);
    expect(AGUINALDO_2026.navidad_tope_bruto).toBe(REAJUSTE.topeBruto);
    expect(r.tipo).toBe('Navidad 2026 (Ley 21.866)');
    expect(r.advertencia).toContain('$71.206');
    expect(r.advertencia).toContain('$3.275');
  });

  it('6 meses Navidad pagan ~50% del monto vigente', () => {
    const r = calculateAguinaldo({
      tipo: 'navidad',
      sueldoBruto: 800_000,
      mesesTrabajados: 6,
      esSectorPublico: true,
    });
    expect(r.montoProporcional).toBe(Math.round(AGUINALDO_2026.navidad * 0.5));
  });

  it('0 meses pagan $0', () => {
    const r = calculateAguinaldo({
      tipo: 'escolar',
      sueldoBruto: 600_000,
      mesesTrabajados: 0,
      esSectorPublico: true,
    });
    expect(r.montoProporcional).toBe(0);
  });

  it('escolar 2026 usa AGUINALDO_2026.escolar', () => {
    const r = calculateAguinaldo({
      tipo: 'escolar',
      sueldoBruto: 0,
      mesesTrabajados: 12,
      esSectorPublico: true,
    });
    expect(r.montoBase).toBe(AGUINALDO_2026.escolar);
  });

  it('toResults muestra en Navidad la nota de la Ley 21.866', () => {
    const r = calculateAguinaldo({
      tipo: 'navidad',
      sueldoBruto: 0,
      mesesTrabajados: 12,
      esSectorPublico: true,
    });
    const rows = aguinaldoToResults(r);
    const highlight = rows.find((x) => x.highlight);
    expect(highlight?.note?.text).toMatch(/Ley 21\.866/);
    expect(rows.every((x) => x.label !== 'Nota')).toBe(true);
  });

  it('sector privado incluye advertencia', () => {
    const r = calculateAguinaldo({
      tipo: 'fiestas_patrias',
      sueldoBruto: 800_000,
      mesesTrabajados: 12,
      esSectorPublico: false,
    });
    expect(r.advertencia).toMatch(/sector privado/i);
  });
});

it('normaliza valores no finitos de sueldoBruto', () => {
  const calcular = (sueldoBruto: number) =>
    calculateAguinaldo({ tipo: 'fiestas_patrias', sueldoBruto, mesesTrabajados: 12, esSectorPublico: true });
  expect(calcular(NaN)).toEqual(calcular(0));
  expect(calcular(Infinity)).toEqual(calcular(0));
});
