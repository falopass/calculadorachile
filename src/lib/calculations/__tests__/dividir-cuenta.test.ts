// Tests de dividir cuenta en Chile (Ley 20.918 propina sugerida, redondeo $100/$500 CLP).
import { describe, it, expect } from 'vitest';
import {
  calculateDividirCuenta,
  dividirCuentaToResults,
  LEY_20918_URL,
} from '../dividir-cuenta';

describe('calculateDividirCuenta', () => {
  it('divide cuenta estándar de restaurante con propina 10% y redondeo a $100 CLP', () => {
    // $40.000 + 10% ($4.000) = $44.000 / 3 = $14.666,67 → redondeo $100 = $14.700
    // Total recaudado = $44.100 → diferencia +$100
    const r = calculateDividirCuenta({
      montoSubtotal: 40_000,
      porcentajePropina: 10,
      personas: 3,
      redondeo: '100',
    });

    expect(r.subtotal).toBe(40_000);
    expect(r.propina).toBe(4_000);
    expect(r.totalConPropina).toBe(44_000);
    expect(r.totalFinal).toBe(44_000);
    expect(r.porPersonaExacto).toBe(14_666.67);
    expect(r.porPersonaRedondeado).toBe(14_700);
    expect(r.totalRecaudado).toBe(44_100);
    expect(r.diferenciaRedondeo).toBe(100);
    expect(r.esPropinaObligatoria).toBe(false);
  });

  it('redondea hacia arriba a $500 CLP y cubre el 100% de la cuenta', () => {
    const r = calculateDividirCuenta({
      montoSubtotal: 40_000,
      porcentajePropina: 10,
      personas: 3,
      redondeo: '500',
    });

    expect(r.porPersonaRedondeado).toBe(15_000);
    expect(r.totalRecaudado).toBe(45_000);
    expect(r.diferenciaRedondeo).toBe(1_000);
  });

  it('no infla cuando la división ya es múltiplo exacto de $100 o $500', () => {
    // $60.000 + 10% = $66.000 / 4 = $16.500 (múltiplo exacto de $500)
    const r = calculateDividirCuenta({
      montoSubtotal: 60_000,
      porcentajePropina: 10,
      personas: 4,
      redondeo: '500',
    });

    expect(r.porPersonaExacto).toBe(16_500);
    expect(r.porPersonaRedondeado).toBe(16_500);
    expect(r.totalRecaudado).toBe(66_000);
    expect(r.diferenciaRedondeo).toBe(0);
  });

  it('respeta propina 0% explícita (sin caer al default de 10%)', () => {
    const r = calculateDividirCuenta({
      montoSubtotal: 30_000,
      porcentajePropina: 0,
      personas: 3,
      redondeo: '100',
    });

    expect(r.porcentajePropina).toBe(0);
    expect(r.propina).toBe(0);
    expect(r.totalFinal).toBe(30_000);
    expect(r.porPersonaRedondeado).toBe(10_000);
    expect(r.diferenciaRedondeo).toBe(0);
  });

  it('aplica gastos extra (delivery) sin recargar propina sobre ellos y descuenta cupones antes de propina', () => {
    // Consumo neto: $28.000 - $5.000 = $23.000; propina 10% = $2.300; + despacho $2.500 = $27.800
    // Entre 2 = $13.900 → redondeo $100 = $13.900 (diferencia $0)
    const r = calculateDividirCuenta({
      montoSubtotal: 28_000,
      porcentajePropina: 10,
      personas: 2,
      gastosExtra: 2_500,
      descuento: 5_000,
      redondeo: '100',
    });

    expect(r.propina).toBe(2_300);
    expect(r.totalConPropina).toBe(25_300);
    expect(r.totalFinal).toBe(27_800);
    expect(r.porPersonaExacto).toBe(13_900);
    expect(r.porPersonaRedondeado).toBe(13_900);
    expect(r.diferenciaRedondeo).toBe(0);
  });

  it('modo sin-redondeo entrega cuota al peso más cercano', () => {
    const r = calculateDividirCuenta({
      montoSubtotal: 40_000,
      porcentajePropina: 10,
      personas: 3,
      redondeo: 'sin-redondeo',
    });
    expect(r.porPersonaRedondeado).toBe(14_667);
    expect(r.totalRecaudado).toBe(44_001);
    expect(r.diferenciaRedondeo).toBe(1);
  });

  it('acota totalFinal a 0 cuando el descuento supera el monto total', () => {
    const r = calculateDividirCuenta({
      montoSubtotal: 10_000,
      porcentajePropina: 10,
      personas: 2,
      descuento: 20_000,
      redondeo: '100',
    });
    expect(r.totalFinal).toBe(0);
    expect(r.porPersonaExacto).toBe(0);
    expect(r.porPersonaRedondeado).toBe(0);
    expect(r.diferenciaRedondeo).toBe(0);
  });

  it('usa defaults (10% propina y redondeo $100) cuando no se especifican', () => {
    const r = calculateDividirCuenta({ montoSubtotal: 50_000, personas: 4 });
    expect(r.porcentajePropina).toBe(10);
    expect(r.propina).toBe(5_000);
    expect(r.redondeo).toBe('100');
    expect(r.porPersonaRedondeado).toBe(13_800);
  });

  it('lanza error si personas < 1 o montoSubtotal < 0', () => {
    expect(() => calculateDividirCuenta({ montoSubtotal: 20_000, personas: 0 })).toThrow();
    expect(() => calculateDividirCuenta({ montoSubtotal: 20_000, personas: -3 })).toThrow();
    expect(() => calculateDividirCuenta({ montoSubtotal: -1_000, personas: 2 })).toThrow();
  });
});

describe('dividirCuentaToResults', () => {
  it('devuelve desglose completo con destacado en CLP y fuente Ley 20.918', () => {
    const r = calculateDividirCuenta({
      montoSubtotal: 40_000,
      porcentajePropina: 10,
      personas: 3,
      gastosExtra: 2_000,
      descuento: 1_000,
      redondeo: '100',
    });
    const rows = dividirCuentaToResults(r);

    expect(rows[0].highlight).toBe(true);
    expect(rows[0].format).toBe('CLP');
    expect(rows[0].value).toBe(r.porPersonaRedondeado);

    const propinaRow = rows.find((row) => row.label.includes('Propina sugerida'));
    expect(propinaRow?.note?.source?.url).toBe(LEY_20918_URL);
    expect(propinaRow?.note?.text).toContain('voluntaria');

    expect(rows.some((row) => row.label.includes('Gastos extra'))).toBe(true);
    expect(rows.some((row) => row.label.includes('Descuento'))).toBe(true);
    expect(rows.some((row) => row.label.includes('Diferencia por redondeo'))).toBe(true);
  });

  it('omite filas de gastos extra y descuento cuando son 0', () => {
    const rows = dividirCuentaToResults(
      calculateDividirCuenta({ montoSubtotal: 30_000, personas: 3 }),
    );
    expect(rows.some((row) => row.label.includes('Gastos extra'))).toBe(false);
    expect(rows.some((row) => row.label.includes('Descuento'))).toBe(false);
  });
});
