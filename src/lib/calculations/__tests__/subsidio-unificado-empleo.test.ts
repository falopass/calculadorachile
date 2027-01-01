// ============================================
// Tests de Subsidio Unificado de Empleo (Ley 21.808)
// ----------------------------------------------
// Golden con IMM del subsidio $554.392 (Decreto Exento N.º 406,
// DO 31-12-2026), PV primer año 10% trabajador / 20% empresa,
// tramos 1,25 IMM ($692.990) y 2,25 IMM ($1.247.382), piso
// trabajador 2,5% IMM ($13.860). Postulaciones desde 01-01-2027.
// ============================================

import { describe, it, expect } from 'vitest';
import {
  calculateSubsidioUnificadoEmpleo,
  subsidioUnificadoEmpleoToResults,
} from '../subsidio-unificado-empleo';

const baseInput = {
  tipoVinculo: 'dependiente' as const,
  grupoPrioritario: 'joven-18-24' as const,
  desempleoPrevio: true,
  rsh40: true,
};

describe('calculateSubsidioUnificadoEmpleo — montos', () => {
  it('RB $500.000 (≤ 1,25 IMM) → trabajador $50.000 / empresa $100.000', () => {
    const r = calculateSubsidioUnificadoEmpleo({
      ...baseInput,
      rentaBruta: 500000,
    });
    expect(r.aporteTrabajador).toBe(50000);
    expect(r.aporteEmpresa).toBe(100000);
  });

  it('RB $600.000 → trabajador $55.439 (tope 1 IMM) / empresa $120.000', () => {
    const r = calculateSubsidioUnificadoEmpleo({
      ...baseInput,
      rentaBruta: 600000,
    });
    expect(r.aporteTrabajador).toBe(55439);
    expect(r.aporteEmpresa).toBe(120000);
  });

  it('RB $900.000 (tramo decreciente) → trabajador $34.738 / empresa $86.846', () => {
    const r = calculateSubsidioUnificadoEmpleo({
      ...baseInput,
      rentaBruta: 900000,
    });
    expect(r.aporteTrabajador).toBe(34738);
    expect(r.aporteEmpresa).toBe(86846);
  });

  it('RB $1.150.000 → piso trabajador $13.860 / empresa $24.346', () => {
    const r = calculateSubsidioUnificadoEmpleo({
      ...baseInput,
      rentaBruta: 1150000,
    });
    // fórmula da 9.738, el piso lo sube a 13.860
    expect(r.aporteTrabajador).toBe(13860);
    expect(r.aporteEmpresa).toBe(24346);
  });

  it('RB $1.200.000 sigue dentro del tope 2,25 IMM → piso trabajador $13.860', () => {
    const r = calculateSubsidioUnificadoEmpleo({
      ...baseInput,
      rentaBruta: 1200000,
    });
    expect(r.cumpleRequisitos).toBe(true);
    expect(r.aporteTrabajador).toBe(13860);
    expect(r.aporteEmpresa).toBe(11846);
  });

  it('RB $1.247.382 (tope 2,25 IMM) → trabajador $13.860 / empresa $0', () => {
    const r = calculateSubsidioUnificadoEmpleo({
      ...baseInput,
      rentaBruta: 1247382,
    });
    expect(r.cumpleRequisitos).toBe(true);
    expect(r.aporteTrabajador).toBe(13860);
    expect(r.aporteEmpresa).toBe(0);
  });

  it('RB $1.300.000 (> 2,25 IMM en la postulación) → no califica', () => {
    const r = calculateSubsidioUnificadoEmpleo({
      ...baseInput,
      rentaBruta: 1300000,
    });
    expect(r.cumpleRequisitos).toBe(false);
    expect(r.aporteTrabajador).toBe(0);
    expect(r.aporteEmpresa).toBe(0);
    expect(r.duracionMeses).toBe(0);
  });
});

describe('calculateSubsidioUnificadoEmpleo — requisitos', () => {
  it('persona con discapacidad: 15 meses y no exige RSH 40%', () => {
    const r = calculateSubsidioUnificadoEmpleo({
      rentaBruta: 500000,
      tipoVinculo: 'dependiente',
      grupoPrioritario: 'discapacidad',
      desempleoPrevio: true,
      rsh40: false,
    });
    expect(r.cumpleRequisitos).toBe(true);
    expect(r.duracionMeses).toBe(15);
    expect(r.totalEstimadoTrabajador).toBe(50000 * 15);
  });

  it('grupo ninguno → no aplica', () => {
    const r = calculateSubsidioUnificadoEmpleo({
      ...baseInput,
      grupoPrioritario: 'ninguno',
      rentaBruta: 500000,
    });
    expect(r.cumpleRequisitos).toBe(false);
    expect(r.motivosNoAplica.length).toBeGreaterThan(0);
  });

  it('sin desempleo previo → no aplica y aportes en 0 (Ley 21.808 art. 5)', () => {
    const r = calculateSubsidioUnificadoEmpleo({
      ...baseInput,
      desempleoPrevio: false,
      rentaBruta: 500000,
    });
    expect(r.cumpleRequisitos).toBe(false);
    expect(r.aporteTrabajador).toBe(0);
    expect(r.aporteEmpresa).toBe(0);
    expect(r.pagoProvisionalMensual).toBe(0);
    expect(r.totalEstimadoTrabajador).toBe(0);
    expect(r.motivosNoAplica.join(' ')).toContain('desempleo');

    const results = subsidioUnificadoEmpleoToResults(r);
    expect(results[0].value).toBe(0);
    expect(results[0].note?.text).toContain('desempleo');
    expect(results[0].note?.source?.url).toContain('leychile');
  });

  it('sector público → no aplica (Ley 21.808, art. 1)', () => {
    const r = calculateSubsidioUnificadoEmpleo({
      ...baseInput,
      tipoVinculo: 'sector-publico',
      rentaBruta: 500000,
    });
    expect(r.cumpleRequisitos).toBe(false);
    expect(r.aporteTrabajador).toBe(0);
    expect(r.duracionMeses).toBe(0);
    expect(r.motivosNoAplica.join(' ')).toContain('sector privado');
  });

  it('pensionado por vejez 65+ → no aplica', () => {
    const r = calculateSubsidioUnificadoEmpleo({
      ...baseInput,
      tipoVinculo: 'pensionado',
      grupoPrioritario: 'mayor-55',
      rentaBruta: 500000,
    });
    expect(r.cumpleRequisitos).toBe(false);
    expect(r.aporteTrabajador).toBe(0);
  });

  it('independiente → pago anual único, no mensual (art. 20)', () => {
    const r = calculateSubsidioUnificadoEmpleo({
      ...baseInput,
      tipoVinculo: 'independiente',
      rentaBruta: 500000,
    });
    expect(r.cumpleRequisitos).toBe(false);
    expect(r.pagoProvisionalMensual).toBe(0);
    expect(r.motivosNoAplica.join(' ')).toContain('pago anual');
  });

  it('sin RSH 40% (no PcD) → no aplica', () => {
    const r = calculateSubsidioUnificadoEmpleo({
      ...baseInput,
      rsh40: false,
      rentaBruta: 500000,
    });
    expect(r.cumpleRequisitos).toBe(false);
  });

  it('pago provisional es el 90% y dura 12 meses por defecto', () => {
    const r = calculateSubsidioUnificadoEmpleo({
      ...baseInput,
      rentaBruta: 500000,
    });
    expect(r.duracionMeses).toBe(12);
    expect(r.pagoProvisionalMensual).toBe(45000);
    expect(r.totalEstimadoTrabajador).toBe(600000);
  });

  it('baseCalculo cita el Decreto Exento N.º 406 y el IMM de $554.392', () => {
    const r = calculateSubsidioUnificadoEmpleo({
      ...baseInput,
      rentaBruta: 500000,
    });
    expect(r.baseCalculo).toContain('Decreto Exento N.º 406');
    expect(r.baseCalculo).toContain('$554.392');
  });
});

it('normaliza valores no finitos de rentaBruta', () => {
  const calcular = (rentaBruta: number) =>
    calculateSubsidioUnificadoEmpleo({ ...baseInput, rentaBruta });
  expect(calcular(NaN)).toEqual(calcular(0));
  expect(calcular(Infinity)).toEqual(calcular(0));
});
