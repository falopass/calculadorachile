// ============================================
// Tests de boleta de honorarios (Ley 21.133 — calendario retención)
// ----------------------------------------------
// Verifica calendario de tasas 2025-2028, soporte explícito `anio` 2026/2027/2028
// en ambos sentidos, comparativa 2026 vs 2027, sin exención (E-028),
// y retrocompatibilidad completa.
// ============================================

import { describe, it, expect } from 'vitest';
import { calculateBoletaHonorarios, boletaHonorariosToResults } from '../boleta-honorarios';
import { UTM, RETENCION_HONORARIOS_CALENDARIO } from '@/lib/values/constants';
import { anioEnCalendario, contextoHonorarios } from '@/lib/values/honorarios-anio';

describe('calculateBoletaHonorarios', () => {
  it('2026: aplica retención 15,25%', () => {
    const r = calculateBoletaHonorarios({ montoBruto: 1_000_000, ano: 2026 });
    expect(r.tasaRetencion).toBe(RETENCION_HONORARIOS_CALENDARIO[2026]);
    expect(r.retencion).toBe(152_500);
    expect(r.montoLiquido).toBe(1_000_000 - 152_500);
  });

  it('calendario completo Ley 21.133: 14,5/15,25/16/17 entre 2025-2028', () => {
    const tasas = [2025, 2026, 2027, 2028].map(
      (a) => calculateBoletaHonorarios({ montoBruto: 1_000_000, ano: a as 2025 | 2026 | 2027 | 2028 }).tasaRetencion,
    );
    expect(tasas).toEqual([14.5, 15.25, 16, 17]);
  });

  it('E-028: sin exención de 10 UTM — montos bajos también retienen', () => {
    const bajo10UTM = Math.floor(10 * UTM.valor) - 1;
    const r = calculateBoletaHonorarios({ montoBruto: bajo10UTM, ano: 2026 });
    expect(r.retencion).toBe(Math.round(bajo10UTM * 0.1525));
    const r100 = calculateBoletaHonorarios({ montoBruto: 100_000, ano: 2026 });
    expect(r100.retencion).toBe(15_250);
    expect(r100.montoLiquido).toBe(84_750);
    const r500 = calculateBoletaHonorarios({ montoBruto: 500_000, ano: 2027 });
    expect(r500.retencion).toBe(80_000);
    expect(r500.montoLiquido).toBe(420_000);
  });

  it('E-028: líquido a bruto = líquido ÷ (1 − tasa)', () => {
    const tasa = RETENCION_HONORARIOS_CALENDARIO[2027] / 100;
    expect(Math.round(84_000 / (1 - tasa))).toBe(100_000);
  });

  it('E-028/E-053: default = año vigente hasta 01-01; dual + opción 2027 solo desde dic', () => {
    const nov = contextoHonorarios(new Date('2026-11-15T15:00:00Z'));
    expect(nov.anio).toBe(2026);
    expect(nov.anioSelector).toBe(2026);
    expect(nov.modoCambioDeAnio).toBe(false);
    expect(nov.siguiente).toBe(2027);
    const rNov = calculateBoletaHonorarios({
      montoBruto: 1_000_000,
      ano: nov.anioSelector,
    });
    expect(rNov.tasaRetencion).toBe(15.25);
    expect(rNov.retencion).toBe(152_500);

    const dic = contextoHonorarios(new Date('2026-12-01T03:30:00Z'));
    expect(dic.modoCambioDeAnio).toBe(true);
    expect(dic.anioSelector).toBe(2026);
    expect(dic.siguiente).toBe(2027);
    const rDic = calculateBoletaHonorarios({
      montoBruto: 1_000_000,
      ano: dic.anioSelector,
    });
    expect(rDic.tasaRetencion).toBe(15.25);
    expect(rDic.retencion).toBe(152_500);

    const fin = contextoHonorarios(new Date('2027-01-01T01:00:00Z'));
    expect(fin.anio).toBe(2026);
    expect(fin.anioSelector).toBe(2026);
    expect(fin.modoCambioDeAnio).toBe(true);

    const ene = contextoHonorarios(new Date('2027-01-10T15:00:00Z'));
    expect(ene.anio).toBe(2027);
    expect(ene.anioSelector).toBe(2027);
    expect(ene.tasa).toBe(16);
    expect(ene.modoCambioDeAnio).toBe(false);
    const rEne = calculateBoletaHonorarios({
      montoBruto: 1_000_000,
      ano: ene.anioSelector,
    });
    expect(rEne.tasaRetencion).toBe(16);
    expect(rEne.retencion).toBe(160_000);

    const dic28 = contextoHonorarios(new Date('2028-12-10T15:00:00Z'));
    expect(dic28.modoCambioDeAnio).toBe(false);
    expect(dic28.anioSelector).toBe(2028);
    expect(anioEnCalendario(2031)).toBe(2028);
  });

  it('NO descuenta cotizaciones adicionales fuera de la retención', () => {
    const monto = 2_000_000;
    const r = calculateBoletaHonorarios({ montoBruto: monto, ano: 2026 });
    expect(r.montoLiquido).toBe(monto - r.retencion);
  });

  it('PPM asociado equivale al componente impuesto-renta de la retención', () => {
    const r = calculateBoletaHonorarios({
      montoBruto: 1_000_000,
      ano: 2026,
      calcularPPM: true,
    });
    expect(r.ppmAsociado).toBe(100_000);
  });

  it('costo empleador (mandante) sin gross-up = monto bruto', () => {
    const r = calculateBoletaHonorarios({
      montoBruto: 1_000_000,
      ano: 2026,
      calcularCostoEmpleador: true,
    });
    expect(r.costoEmpleador).toBe(1_000_000);
  });

  it('moneda UF expone el equivalente UF', () => {
    const r = calculateBoletaHonorarios({
      montoBruto: 800_000,
      ano: 2026,
      moneda: 'UF',
    });
    expect(r.montoUF).toBeDefined();
    expect(r.montoUF!).toBeGreaterThan(0);
  });

  it.each([2025, 2026, 2027, 2028, 2029, 2035])('desglose de %i suma la retención del año acotado', (ano) => {
    const r = calculateBoletaHonorarios({ montoBruto: 1_000_000, ano, desgloseCotizaciones: true });
    expect(r.desgloseRetencion).toBeDefined();
    expect(r.mostrarDesglose).toBe(true);
    const sumaDesglose = Object.values(r.desgloseRetencion!).reduce((sum, value) => sum + value, 0);
    expect(sumaDesglose).toBe(r.retencion);
  });

  it.each([2023, 2024])('omite desglose sin distribución para %i', (ano) => {
    const r = calculateBoletaHonorarios({ montoBruto: 1_000_000, ano, desgloseCotizaciones: true, calcularPPM: true });
    expect(r.desgloseRetencion).toBeUndefined();
    expect(r.mostrarDesglose).toBe(false);
    expect(r.ppmAsociado).toBe(0);
    expect(boletaHonorariosToResults(r).some((item) => item.label.startsWith('—'))).toBe(false);
  });

  it('omite desglose si el receptor no retiene', () => {
    const r = calculateBoletaHonorarios({ montoBruto: 1_000_000, ano: 2027, desgloseCotizaciones: true, retencionAutomatica: false });
    expect(r.retencion).toBe(0);
    expect(r.desgloseRetencion).toBeUndefined();
    expect(r.mostrarDesglose).toBe(false);
  });

  it('desgloseCotizaciones solo controla UI, no el líquido', () => {
    const monto = 1_000_000;
    const a = calculateBoletaHonorarios({
      montoBruto: monto,
      ano: 2026,
      desgloseCotizaciones: false,
    });
    const b = calculateBoletaHonorarios({
      montoBruto: monto,
      ano: 2026,
      desgloseCotizaciones: true,
    });
    expect(a.montoLiquido).toBe(b.montoLiquido);
    expect(a.mostrarDesglose).toBe(false);
    expect(b.mostrarDesglose).toBe(true);
  });
});

describe('calculateBoletaHonorarios — modo liquido-a-bruto (E-039)', () => {
  it('2026 (15,25%): líquido $84.750 → bruto $100.000', () => {
    const r = calculateBoletaHonorarios({
      montoBruto: 84_750,
      ano: 2026,
      modo: 'liquido-a-bruto',
    });
    expect(r.modo).toBe('liquido-a-bruto');
    expect(r.tasaRetencion).toBe(15.25);
    expect(r.montoBruto).toBe(100_000);
    expect(r.retencion).toBe(15_250);
    expect(r.montoLiquido).toBe(84_750);
  });

  it('2027 (16%): líquido $84.000 → bruto $100.000', () => {
    const r = calculateBoletaHonorarios({
      montoBruto: 84_000,
      ano: 2027,
      modo: 'liquido-a-bruto',
    });
    expect(r.tasaRetencion).toBe(16);
    expect(r.montoBruto).toBe(100_000);
    expect(r.retencion).toBe(16_000);
    expect(r.montoLiquido).toBe(84_000);
  });

  it('ida y vuelta: bruto calculado devuelve el líquido original ±$1', () => {
    for (const anio of [2026, 2027, 2028] as const) {
      for (const liquido of [50_000, 84_000, 84_750, 123_456, 500_000, 999_999, 1_234_567]) {
        const ida = calculateBoletaHonorarios({
          montoBruto: liquido,
          anio,
          modo: 'liquido-a-bruto',
        });
        const vuelta = calculateBoletaHonorarios({ montoBruto: ida.montoBruto, anio });
        expect(Math.abs(vuelta.montoLiquido - liquido)).toBeLessThanOrEqual(1);
      }
    }
  });

  it('sin retención automática el bruto a emitir es el monto ingresado', () => {
    const r = calculateBoletaHonorarios({
      montoBruto: 100_000,
      ano: 2027,
      modo: 'liquido-a-bruto',
      retencionAutomatica: false,
    });
    expect(r.montoBruto).toBe(100_000);
    expect(r.retencion).toBe(0);
    expect(r.montoLiquido).toBe(100_000);
  });

  it('toResults destaca el bruto a emitir y conserva la etiqueta de retención', () => {
    const r = calculateBoletaHonorarios({
      montoBruto: 84_000,
      ano: 2027,
      modo: 'liquido-a-bruto',
    });
    const results = boletaHonorariosToResults(r);
    expect(results[0].label).toBe('Monto Bruto (a emitir en la boleta)');
    expect(results[0].highlight).toBe(true);
    expect(results[0].value).toBe(100_000);
    expect(results[1].label).toBe('Monto Líquido (a recibir)');
    expect(results[1].value).toBe(84_000);
    expect(results[2].label).toBe('Retención 2027 (16%)');
  });
});

describe('Boleta Honorarios 2027 — parámetro explícito `anio` (2026/2027/2028) y comparativa 2026 vs 2027', () => {
  it('bruto→líquido con `anio` 2026 (15,25%), 2027 (16,00%) y 2028 (17,00%)', () => {
    const r2026 = calculateBoletaHonorarios({ montoBruto: 1_000_000, anio: 2026 });
    const r2027 = calculateBoletaHonorarios({ montoBruto: 1_000_000, anio: 2027 });
    const r2028 = calculateBoletaHonorarios({ montoBruto: 1_000_000, anio: 2028 });

    expect(r2026.anio).toBe(2026);
    expect(r2026.tasaRetencion).toBe(15.25);
    expect(r2026.retencion).toBe(152_500);
    expect(r2026.montoLiquido).toBe(847_500);

    expect(r2027.anio).toBe(2027);
    expect(r2027.tasaRetencion).toBe(16);
    expect(r2027.retencion).toBe(160_000);
    expect(r2027.montoLiquido).toBe(840_000);

    expect(r2028.anio).toBe(2028);
    expect(r2028.tasaRetencion).toBe(17);
    expect(r2028.retencion).toBe(170_000);
    expect(r2028.montoLiquido).toBe(830_000);
  });

  it('líquido→bruto con `anio` 2026, 2027 y 2028', () => {
    const r2026 = calculateBoletaHonorarios({
      montoBruto: 847_500,
      anio: 2026,
      modo: 'liquido-a-bruto',
    });
    expect(r2026.montoBruto).toBe(1_000_000);
    expect(r2026.retencion).toBe(152_500);

    const r2027 = calculateBoletaHonorarios({
      montoBruto: 840_000,
      anio: 2027,
      modo: 'liquido-a-bruto',
    });
    expect(r2027.montoBruto).toBe(1_000_000);
    expect(r2027.retencion).toBe(160_000);

    const r2028 = calculateBoletaHonorarios({
      montoBruto: 830_000,
      anio: 2028,
      modo: 'liquido-a-bruto',
    });
    expect(r2028.montoBruto).toBe(1_000_000);
    expect(r2028.retencion).toBe(170_000);
  });

  it('comparativa2026vs2027 en bruto→líquido muestra +$7.500 retención / -$7.500 líquido por $1M', () => {
    const r = calculateBoletaHonorarios({ montoBruto: 1_000_000, anio: 2026 });
    expect(r.comparativa2026vs2027).toEqual({
      anioBase: 2026,
      anioComparado: 2027,
      tasa2026: 15.25,
      tasa2027: 16,
      bruto2026: 1_000_000,
      retencion2026: 152_500,
      liquido2026: 847_500,
      bruto2027: 1_000_000,
      retencion2027: 160_000,
      liquido2027: 840_000,
      diferenciaRetencion: 7_500,
      diferenciaLiquido: -7_500,
      diferenciaBruto: 0,
    });
  });

  it('comparativa2026vs2027 en líquido→bruto muestra cuánto más bruto cobrar en 2027', () => {
    const r = calculateBoletaHonorarios({
      montoBruto: 840_000,
      anio: 2027,
      modo: 'liquido-a-bruto',
    });
    expect(r.comparativa2026vs2027.bruto2027).toBe(1_000_000);
    expect(r.comparativa2026vs2027.bruto2026).toBe(Math.round(840_000 / 0.8475));
    expect(r.comparativa2026vs2027.diferenciaBruto).toBe(1_000_000 - Math.round(840_000 / 0.8475));
    expect(r.comparativa2026vs2027.diferenciaLiquido).toBe(0);
  });

  it('boletaHonorariosToResults incluye fila comparativa 2026 vs 2027 en ambos sentidos', () => {
    const rBL = calculateBoletaHonorarios({ montoBruto: 1_000_000, anio: 2026 });
    const rowsBL = boletaHonorariosToResults(rBL);
    expect(rowsBL.some((x) => x.label.includes('2027 (16%)') && x.value === 840_000)).toBe(true);

    const rLB = calculateBoletaHonorarios({
      montoBruto: 840_000,
      anio: 2026,
      modo: 'liquido-a-bruto',
    });
    const rowsLB = boletaHonorariosToResults(rLB);
    expect(rowsLB.some((x) => x.label.includes('2027 (16%)') && x.value === 1_000_000)).toBe(true);
  });
});
