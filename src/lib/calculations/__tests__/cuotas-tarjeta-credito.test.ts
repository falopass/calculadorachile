import { describe, expect, it } from 'vitest';
import {
  CUOTAS_MAX,
  CUOTAS_MIN,
  TIMBRES_TASA_MENSUAL_PCT,
  TIMBRES_TOPE_PCT,
  calculateCuotasTarjetaCredito,
  cuotasTarjetaCreditoToResults,
} from '../cuotas-tarjeta-credito';

describe('calculateCuotasTarjetaCredito', () => {
  it('golden: $1.000.000 en 12 cuotas al 2% mensual sin comisión ni timbres', () => {
    const r = calculateCuotasTarjetaCredito({
      montoCompra: 1_000_000,
      cuotas: 12,
      tasaMensual: 2,
      cuotasSinInteres: false,
      comisionMensual: 0,
      incluirImpuestoTimbres: false,
    });
    // C = 1.000.000 * 0,02 / (1 - 1,02^-12) = 94.559,596... -> 94.560
    expect(r.cuotaBase).toBe(94_560);
    expect(r.cuotaMensualTotal).toBe(94_560);
    expect(r.interesesTotales).toBe(94_560 * 12 - 1_000_000);
    expect(r.impuestoTimbres).toBe(0);
    expect(r.costoTotalCredito).toBe(1_134_720);
    expect(r.sobreprecioCLP).toBe(134_720);
    expect(r.sobreprecioPct).toBe(13.5);
    expect(r.tasaAnualNominal).toBe(24);
    expect(r.cmeMensual).toBe(2);
    expect(r.caeAnualAproximada).toBe(24);
    expect(r.tasaEfectivaAnual).toBe(26.82);
  });

  it('aplica Impuesto de Timbres y Estampillas (DL 3.475) en compras en cuotas y eleva la CAE', () => {
    const r12 = calculateCuotasTarjetaCredito({
      montoCompra: 1_000_000,
      cuotas: 12,
      tasaMensual: 2,
      incluirImpuestoTimbres: true,
    });
    // 12 * 0,066% = 0,792% -> $7.920
    expect(r12.tasaImpuestoTimbresPct).toBe(0.792);
    expect(r12.impuestoTimbres).toBe(7_920);
    expect(r12.costoTotalCredito).toBe(1_134_720 + 7_920);
    expect(r12.sobreprecioCLP).toBe(142_640);
    expect(r12.caeAnualAproximada).toBeGreaterThan(24);

    // Desde 13 cuotas alcanza el tope legal de 0,8%
    const r13 = calculateCuotasTarjetaCredito({
      montoCompra: 1_000_000,
      cuotas: 13,
      tasaMensual: 2,
      incluirImpuestoTimbres: true,
    });
    expect(r13.tasaImpuestoTimbresPct).toBe(TIMBRES_TOPE_PCT);
    expect(r13.impuestoTimbres).toBe(8_000);

    // En 48 cuotas mantiene el tope de 0,8%
    const r48 = calculateCuotasTarjetaCredito({
      montoCompra: 1_000_000,
      cuotas: 48,
      tasaMensual: 2,
      incluirImpuestoTimbres: true,
    });
    expect(r48.tasaImpuestoTimbresPct).toBe(TIMBRES_TOPE_PCT);
    expect(r48.impuestoTimbres).toBe(8_000);
  });

  it('opción "cuotas sin interés" fuerza tasa 0% incluso si tasaMensual > 0', () => {
    const r = calculateCuotasTarjetaCredito({
      montoCompra: 600_000,
      cuotas: 6,
      tasaMensual: 2.5,
      cuotasSinInteres: true,
      comisionMensual: 2_500,
      incluirImpuestoTimbres: true,
    });
    expect(r.tasaMensualAplicada).toBe(0);
    expect(r.tasaAnualNominal).toBe(0);
    expect(r.cuotaBase).toBe(100_000);
    expect(r.cuotaMensualTotal).toBe(102_500);
    expect(r.interesesTotales).toBe(0);
    expect(r.comisionesTotales).toBe(15_000);
    // 6 * 0,066% = 0,396% -> 600.000 * 0,00396 = 2.376
    expect(r.tasaImpuestoTimbresPct).toBeCloseTo(6 * TIMBRES_TASA_MENSUAL_PCT, 3);
    expect(r.impuestoTimbres).toBe(2_376);
    expect(r.costoTotalCredito).toBe(617_376);
    expect(r.sobreprecioCLP).toBe(17_376);
    expect(r.sobreprecioPct).toBe(2.9);
    // Comisiones + impuesto producen una CAE > 0 incluso sin intereses
    expect(r.caeAnualAproximada).toBeGreaterThan(0);
  });

  it('cuotas sin interés, sin comisión ni timbres no produce sobreprecio ni artefactos de redondeo', () => {
    const r = calculateCuotasTarjetaCredito({
      montoCompra: 100_000,
      cuotas: 3,
      tasaMensual: 0,
      cuotasSinInteres: true,
      comisionMensual: 0,
      incluirImpuestoTimbres: false,
    });
    expect(r.cuotaBase).toBe(33_333);
    expect(r.interesesTotales).toBe(0);
    expect(r.impuestoTimbres).toBe(0);
    expect(r.costoTotalCredito).toBe(100_000);
    expect(r.sobreprecioCLP).toBe(0);
    expect(r.sobreprecioPct).toBe(0);
    expect(r.caeAnualAproximada).toBe(0);
  });

  it('1 cuota no cobra impuesto de timbres y acota el rango de cuotas a 1..48', () => {
    const unaCuota = calculateCuotasTarjetaCredito({
      montoCompra: 250_000,
      cuotas: 1,
      tasaMensual: 0,
      incluirImpuestoTimbres: true,
    });
    expect(unaCuota.cuotas).toBe(CUOTAS_MIN);
    expect(unaCuota.impuestoTimbres).toBe(0);
    expect(unaCuota.tasaImpuestoTimbresPct).toBe(0);
    expect(unaCuota.costoTotalCredito).toBe(250_000);

    const exceso = calculateCuotasTarjetaCredito({
      montoCompra: 500_000,
      cuotas: 99,
      tasaMensual: 1.5,
    });
    expect(exceso.cuotas).toBe(CUOTAS_MAX);

    const bajo = calculateCuotasTarjetaCredito({
      montoCompra: 500_000,
      cuotas: 0,
      tasaMensual: 1.5,
    });
    expect(bajo.cuotas).toBe(CUOTAS_MIN);
  });

  it('maneja monto 0 o entradas negativas sin producir NaN ni Infinity', () => {
    const r = calculateCuotasTarjetaCredito({
      montoCompra: -50_000,
      cuotas: 12,
      tasaMensual: -3,
      comisionMensual: -1_000,
    });
    expect(r.montoCompra).toBe(0);
    expect(r.cuotaMensualTotal).toBe(0);
    expect(r.costoTotalCredito).toBe(0);
    expect(r.sobreprecioPct).toBe(0);
    expect(r.caeAnualAproximada).toBe(0);
    for (const v of Object.values(r)) {
      if (typeof v === 'number') expect(Number.isFinite(v)).toBe(true);
    }
  });

  it('cuotasTarjetaCreditoToResults entrega formato CalculatorResult[] con fuentes oficiales', () => {
    const r = calculateCuotasTarjetaCredito({
      montoCompra: 800_000,
      cuotas: 12,
      tasaMensual: 1.8,
      comisionMensual: 3_000,
      incluirImpuestoTimbres: true,
    });
    const rows = cuotasTarjetaCreditoToResults(r);
    expect(rows.length).toBeGreaterThanOrEqual(10);
    expect(rows[0]).toMatchObject({
      label: 'Cuota mensual total',
      value: r.cuotaMensualTotal,
      format: 'CLP',
      highlight: true,
    });
    expect(rows[1]).toMatchObject({
      label: 'Costo Total del Crédito (CTC)',
      value: r.costoTotalCredito,
      format: 'CLP',
      highlight: true,
    });
    const caeRow = rows.find((row) => row.label.includes('CAE'));
    expect(caeRow?.format).toBe('percentage');
    expect(caeRow?.note?.source?.url).toContain('sernac.cl');
    const timbresRow = rows.find((row) => row.label.includes('Timbres'));
    expect(timbresRow?.value).toBe(r.impuestoTimbres);
    expect(timbresRow?.note?.source?.url).toContain('bcn.cl');
  });
});

it('conserva el capital con una tasa positiva cercana a cero', () => {
  const r = calculateCuotasTarjetaCredito({
    montoCompra: 1_200_000,
    cuotas: 12,
    tasaMensual: 1e-15,
  });
  expect(r.cuotaBase).toBe(100_000);
});
