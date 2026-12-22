import { describe, it, expect } from 'vitest';
import { calculateAguinaldo, aguinaldoToResults } from '../aguinaldo';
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
    expect(r.conAumentoEnTramite).toBe(false);
    expect(r.advertencia).toBeUndefined();
  });

  it('Navidad 2026 usa la ley vigente y advierte del aumento en trámite', () => {
    const r = calculateAguinaldo({
      tipo: 'navidad',
      sueldoBruto: 800_000,
      mesesTrabajados: 12,
      esSectorPublico: true,
    });
    expect(r.montoBase).toBe(71_206);
    expect(AGUINALDO_2026.navidad_tramo2).toBe(37_666);
    expect(r.conAumentoEnTramite).toBe(true);
    expect(r.tipo).toBe('Navidad 2026 (ley vigente)');
    expect(r.advertencia).toContain('$74.481');
    expect(r.advertencia).toMatch(/todavía no es ley/i);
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
    expect(r.conAumentoEnTramite).toBe(false);
  });

  it('toResults etiqueta la base de Navidad con la ley vigente', () => {
    const r = calculateAguinaldo({
      tipo: 'navidad',
      sueldoBruto: 0,
      mesesTrabajados: 12,
      esSectorPublico: true,
    });
    const rows = aguinaldoToResults(r);
    expect(rows.some((x) => /Navidad 2026, ley vigente/i.test(x.label))).toBe(true);
    const highlight = rows.find((x) => x.highlight);
    expect(highlight?.note?.text).toMatch(/todavía no es ley/i);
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
