// ============================================
// Tests de Crédito con Aval del Estado (Ley 20.027 / Ley 20.634)
// ----------------------------------------------
// Verifica retrocompatibilidad y los 3 modos de CAE 2.0:
// 1. futuro_estudiante (arancel × años o monto directo, UF+2%, gracia)
// 2. deuda_vigente (saldo en UF/CLP, cuota UF/CLP, calendario resumido)
// 3. rebaja_tgr_prepago (tope 10% renta, subsidio estatal, prepago >= 10%, aviso TGR)
// ============================================

import { describe, it, expect } from 'vitest';
import { calculateCreditoCAE, creditoCAEToResults } from '../credito-cae';
import { CREDITO_CAE } from '@/lib/values/constants';

describe('calculateCreditoCAE — retrocompatibilidad', () => {
  it('por defecto usa modo futuro_estudiante y tasa fija legal del 2% (UF+2%)', () => {
    const r = calculateCreditoCAE({
      montoCredito: 10_000_000,
      plazoMeses: 240,
      tieneGarantiaEstatal: true,
    });
    expect(r.modo).toBe('futuro_estudiante');
    expect(r.tasaAnual).toBe(CREDITO_CAE.tasa_anual_legal);
  });

  it('garantía estatal cubre el 90% del monto', () => {
    const r = calculateCreditoCAE({
      montoCredito: 10_000_000,
      plazoMeses: 240,
      tieneGarantiaEstatal: true,
    });
    expect(r.montoGarantiaEstatal).toBe(9_000_000);
  });

  it('sin garantía estatal: monto garantizado = 0', () => {
    const r = calculateCreditoCAE({
      montoCredito: 10_000_000,
      plazoMeses: 240,
      tieneGarantiaEstatal: false,
    });
    expect(r.montoGarantiaEstatal).toBe(0);
  });

  it('dividendo > 0 con tasa positiva', () => {
    const r = calculateCreditoCAE({
      montoCredito: 10_000_000,
      plazoMeses: 240,
      tieneGarantiaEstatal: true,
    });
    expect(r.dividendoMensual).toBeGreaterThan(0);
    expect(r.totalIntereses).toBeGreaterThan(0);
  });

  it('totalPago ≈ dividendoMensual × plazoMeses (con redondeo)', () => {
    const r = calculateCreditoCAE({
      montoCredito: 8_000_000,
      plazoMeses: 120,
      tieneGarantiaEstatal: true,
    });
    expect(r.totalPago).toBeCloseTo(r.dividendoMensual * r.plazoMeses, -2);
  });

  it('costoCredito = totalPago / monto (multiplicador)', () => {
    const r = calculateCreditoCAE({
      montoCredito: 10_000_000,
      plazoMeses: 240,
      tieneGarantiaEstatal: true,
    });
    expect(r.costoCredito).toBe(
      Math.round((r.totalPago / r.montoCredito) * 100) / 100,
    );
    expect(r.costoCredito).toBeGreaterThan(1);
  });

  it('meses de gracia retrasan el n.º de mes de la 1.ª cuota', () => {
    const r = calculateCreditoCAE({
      montoCredito: 5_000_000,
      plazoMeses: 120,
      tieneGarantiaEstatal: true,
      mesesGracia: 18,
    });
    expect(r.mesesGracia).toBe(18);
    expect(r.mesPrimeraCuota).toBe(19);
    expect(r.dividendoUF).toBeGreaterThan(0);
    expect(r.dividendoAnual).toBe(r.dividendoMensual * 12);
  });

  it('con ingreso bruto compara cuota PMT vs tope 10%', () => {
    const r = calculateCreditoCAE({
      montoCredito: 15_000_000,
      plazoMeses: 180,
      tieneGarantiaEstatal: true,
      ingresoMensualBruto: 1_000_000,
    });
    expect(r.topeDiezPctIngreso).toBe(100_000);
    expect(r.cuotaSobreIngresoPct).toBeGreaterThan(0);
    expect(r.avisoCobranza).toContain('TGR');
  });

  it('aviso menciona FES / Ingresa (no es estado de cuenta)', () => {
    const r = calculateCreditoCAE({
      montoCredito: 5_000_000,
      plazoMeses: 120,
      tieneGarantiaEstatal: true,
    });
    expect(r.aviso).toContain('FES');
    expect(r.aviso).toContain('ingresa.cl');
  });

  it('tasa personalizada anula la tasa legal', () => {
    const r = calculateCreditoCAE({
      montoCredito: 10_000_000,
      tasaAnual: 5,
      plazoMeses: 240,
      tieneGarantiaEstatal: true,
    });
    expect(r.tasaAnual).toBe(5);
  });

  it('plazo se redondea y se acota a >= 1', () => {
    const r = calculateCreditoCAE({
      montoCredito: 1_000_000,
      plazoMeses: 0,
      tieneGarantiaEstatal: true,
    });
    expect(r.plazoMeses).toBe(1);
  });
});

describe('calculateCreditoCAE 2.0 — modo futuro_estudiante (arancel × años)', () => {
  it('calcula capital total desde arancelAnual × aniosCarrera a tasa UF+2%', () => {
    const r = calculateCreditoCAE({
      modo: 'futuro_estudiante',
      arancelAnual: 3_500_000,
      aniosCarrera: 5,
      plazoMeses: 240,
      mesesGracia: 18,
      valorUF: 40_000,
    });
    expect(r.montoCredito).toBe(17_500_000);
    expect(r.arancelAnual).toBe(3_500_000);
    expect(r.aniosCarrera).toBe(5);
    expect(r.saldoUF).toBe(437.5);
    expect(r.tasaAnual).toBe(2);
    expect(r.mesesGracia).toBe(18);
    expect(r.mesPrimeraCuota).toBe(19);
    // PMT($17.500.000, 2%/12, 240) ≈ $88.530
    expect(r.dividendoMensual).toBeCloseTo(88_530, -1);
  });
});

describe('calculateCreditoCAE 2.0 — modo deuda_vigente', () => {
  it('calcula cuota real en UF y CLP desde saldoVigenteUF y cuotasRestantes', () => {
    const r = calculateCreditoCAE({
      modo: 'deuda_vigente',
      saldoVigenteUF: 300,
      cuotasRestantes: 120,
      valorUF: 40_000,
    });
    expect(r.modo).toBe('deuda_vigente');
    expect(r.saldoUF).toBe(300);
    expect(r.montoCredito).toBe(12_000_000);
    expect(r.plazoMeses).toBe(120);
    // PMT(300 UF, 2%/12, 120) ≈ 2.7604 UF → ~$110.416 CLP
    expect(r.dividendoUF).toBeCloseTo(2.76, 2);
    expect(r.dividendoMensual).toBeCloseTo(110_416, -1);
    expect(r.totalInteresesUF).toBeGreaterThan(30);
    expect(r.totalIntereses).toBeGreaterThan(1_200_000);
  });

  it('genera calendario resumido con hitos año 1, mitad y final', () => {
    const r = calculateCreditoCAE({
      modo: 'deuda_vigente',
      saldoVigenteUF: 300,
      cuotasRestantes: 120,
      valorUF: 40_000,
    });
    expect(r.calendarioResumido).toHaveLength(3);
    const [anio1, mitad, final] = r.calendarioResumido;
    expect(anio1.etiqueta).toBe('anio_1');
    expect(anio1.cuotaNumero).toBe(12);
    expect(anio1.saldoRestanteUF).toBeLessThan(300);
    expect(anio1.saldoRestanteUF).toBeGreaterThan(250);

    expect(mitad.etiqueta).toBe('mitad');
    expect(mitad.cuotaNumero).toBe(60);
    expect(mitad.saldoRestanteUF).toBeLessThan(anio1.saldoRestanteUF);
    expect(mitad.saldoRestanteUF).toBeGreaterThan(140);

    expect(final.etiqueta).toBe('final');
    expect(final.cuotaNumero).toBe(120);
    expect(final.saldoRestanteUF).toBe(0);
    expect(final.capitalAmortizadoUF).toBeCloseTo(300, 1);
    expect(final.interesesAcumuladosUF).toBeCloseTo(r.totalInteresesUF, 1);
  });

  it('creditoCAEToResults expone cuotas UF/CLP y calendario en deuda_vigente', () => {
    const r = calculateCreditoCAE({
      modo: 'deuda_vigente',
      saldoVigenteUF: 200,
      cuotasRestantes: 60,
      valorUF: 40_000,
    });
    const rows = creditoCAEToResults(r);
    expect(rows.some((x) => x.label.includes('Cuota mensual vigente (CLP)'))).toBe(true);
    expect(rows.some((x) => x.label.includes('Cuota mensual vigente (UF)'))).toBe(true);
    expect(rows.some((x) => x.label.includes('Año 1'))).toBe(true);
    expect(rows.some((x) => x.label.includes('Mitad del plazo'))).toBe(true);
    expect(rows.some((x) => x.label.includes('Final del plazo'))).toBe(true);
  });
});

describe('calculateCreditoCAE 2.0 — modo rebaja_tgr_prepago', () => {
  it('calcula rebaja al 10% de renta bruta 12m y subsidio estatal mensual (Ley 20.634)', () => {
    // Saldo 400 UF a $40.000 = $16.000.000, 120 cuotas, 2% → cuota PMT ≈ $147.222
    // Renta bruta 12m = $900.000 → tope 10% = $90.000 → subsidio estatal ≈ $57.222/mes
    const r = calculateCreditoCAE({
      modo: 'rebaja_tgr_prepago',
      saldoVigenteUF: 400,
      cuotasRestantes: 120,
      rentaBrutaPromedio12m: 900_000,
      valorUF: 40_000,
    });
    expect(r.rebajaDiezPct.aplicaRebaja).toBe(true);
    expect(r.rebajaDiezPct.cuotaTope10PctCLP).toBe(90_000);
    expect(r.rebajaDiezPct.cuotaEfectivaCLP).toBe(90_000);
    expect(r.rebajaDiezPct.subsidioEstatalMensualCLP).toBe(r.dividendoMensual - 90_000);
    expect(r.rebajaDiezPct.subsidioEstatalSemestralCLP).toBe(
      r.rebajaDiezPct.subsidioEstatalMensualCLP * 6,
    );
    expect(r.rebajaDiezPct.subsidioEstatalAnualCLP).toBe(
      r.rebajaDiezPct.subsidioEstatalMensualCLP * 12,
    );
  });

  it('si el 10% de la renta supera la cuota pactada, no cobra extra ni aplica subsidio', () => {
    const r = calculateCreditoCAE({
      modo: 'rebaja_tgr_prepago',
      montoCredito: 10_000_000,
      cuotasRestantes: 180,
      rentaBrutaPromedio12m: 2_500_000,
      valorUF: 40_000,
    });
    expect(r.rebajaDiezPct.aplicaRebaja).toBe(false);
    expect(r.rebajaDiezPct.subsidioEstatalMensualCLP).toBe(0);
    expect(r.rebajaDiezPct.cuotaEfectivaCLP).toBe(r.dividendoMensual);
  });

  it('prepago parcial >= 10% del capital reduce cuota e intereses (Ley 20.027)', () => {
    const r = calculateCreditoCAE({
      modo: 'rebaja_tgr_prepago',
      montoCredito: 10_000_000,
      cuotasRestantes: 120,
      montoPrepago: 2_000_000, // 20% del capital (>= 10%)
      valorUF: 40_000,
    });
    expect(r.prepago.prepagoMinimoLegalCLP).toBe(1_000_000);
    expect(r.prepago.cumpleMinimoLegal).toBe(true);
    expect(r.prepago.esPrepagoTotal).toBe(false);
    expect(r.prepago.saldoPostPrepagoCLP).toBe(8_000_000);
    expect(r.prepago.nuevaCuotaMensualCLP).toBeLessThan(r.dividendoMensual);
    expect(r.prepago.ahorroMensualCuotaCLP).toBe(
      r.dividendoMensual - r.prepago.nuevaCuotaMensualCLP,
    );
    expect(r.prepago.ahorroInteresesTotalCLP).toBeGreaterThan(0);
  });

  it('prepago parcial menor al 10% del capital marca cumpleMinimoLegal = false', () => {
    const r = calculateCreditoCAE({
      modo: 'rebaja_tgr_prepago',
      montoCredito: 10_000_000,
      cuotasRestantes: 120,
      montoPrepago: 500_000, // 5% < 10%
    });
    expect(r.prepago.prepagoMinimoLegalCLP).toBe(1_000_000);
    expect(r.prepago.cumpleMinimoLegal).toBe(false);
  });

  it('prepago total deja saldo 0, nueva cuota 0 y ahorra todos los intereses restantes', () => {
    const r = calculateCreditoCAE({
      modo: 'rebaja_tgr_prepago',
      montoCredito: 10_000_000,
      cuotasRestantes: 120,
      montoPrepago: 10_000_000,
    });
    expect(r.prepago.esPrepagoTotal).toBe(true);
    expect(r.prepago.cumpleMinimoLegal).toBe(true);
    expect(r.prepago.saldoPostPrepagoCLP).toBe(0);
    expect(r.prepago.nuevaCuotaMensualCLP).toBe(0);
    expect(r.prepago.ahorroInteresesTotalCLP).toBe(r.totalIntereses);
  });

  it('creditoCAEToResults incluye rebaja 10%, prepago y aviso TGR en modo rebaja_tgr_prepago', () => {
    const r = calculateCreditoCAE({
      modo: 'rebaja_tgr_prepago',
      montoCredito: 12_000_000,
      cuotasRestantes: 120,
      rentaBrutaPromedio12m: 800_000,
      montoPrepago: 2_000_000,
      valorUF: 40_000,
    });
    const rows = creditoCAEToResults(r);
    expect(rows.some((x) => x.label.includes('rebaja 10%'))).toBe(true);
    expect(rows.some((x) => x.label.includes('Subsidio estatal mensual'))).toBe(true);
    expect(rows.some((x) => x.label.includes('Prepago parcial mínimo legal'))).toBe(true);
    expect(rows.some((x) => x.label.includes('TGR') && x.advisory === true)).toBe(true);
  });
});

it('conserva el capital con una tasa positiva cercana a cero', () => {
  const r = calculateCreditoCAE({
    montoCredito: 1_200_000,
    tasaAnual: 1e-15,
    plazoMeses: 12,
  });
  expect(r.dividendoMensual).toBe(100_000);
});

it.each([241, Infinity])('rechaza plazos fuera del simulador antes de generar el calendario (%s)', (cuotasRestantes) => {
  expect(() =>
    calculateCreditoCAE({ modo: 'deuda_vigente', montoCredito: 1_000_000, cuotasRestantes }),
  ).toThrow(/240/);
});
