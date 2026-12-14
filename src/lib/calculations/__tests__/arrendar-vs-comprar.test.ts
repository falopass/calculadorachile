import { describe, expect, it } from 'vitest';
import {
  CONTRIBUCIONES_MANTENCION_DEFAULT_PCT,
  GASTOS_OPERACIONALES_DEFAULT_PCT,
  arrendarVsComprarToResults,
  calculateArrendarVsComprar,
} from '../arrendar-vs-comprar';

describe('calculateArrendarVsComprar', () => {
  it('golden: propiedad 3.000 UF, pie 20%, 4,5% a 25 años, horizonte 10 años, UF $40.000', () => {
    const r = calculateArrendarVsComprar({
      valorPropiedadUF: 3_000,
      piePct: 20,
      tasaAnualHipotecario: 4.5,
      plazoHipotecarioAnos: 25,
      arriendoMensualCLP: 600_000,
      valorUF: 40_000,
      gastosOperacionalesPct: 2,
      contribucionesMantencionAnualPct: 1,
      horizonteAnos: 10,
    });

    expect(r.valorPropiedadCLP).toBe(120_000_000);
    expect(r.pieUF).toBe(600);
    expect(r.pieCLP).toBe(24_000_000);
    expect(r.montoCreditoUF).toBe(2_400);
    expect(r.montoCreditoCLP).toBe(96_000_000);
    expect(r.gastosOperacionalesCLP).toBe(2_400_000);
    expect(r.desembolsoInicialCLP).toBe(26_400_000);
    // Dividendo francés: 2400 * 0,00375 / (1 - 1,00375^-300) = 13,34 UF -> $533.599
    expect(r.dividendoMensualUF).toBe(13.34);
    expect(r.dividendoMensualCLP).toBe(533_599);
    expect(r.contribucionesMantencionMensualCLP).toBe(100_000);
    expect(r.costoMensualPropietarioCLP).toBe(633_599);
    expect(r.costoAcumuladoArrendarCLP).toBe(72_000_000);
    expect(r.contribucionesMantencionHorizonteCLP).toBe(12_000_000);
    // Identidad contable: desembolso acumulado comprar = costo neto + patrimonio acumulado
    expect(
      Math.abs(
        r.costoAcumuladoComprarCLP - (r.costoNetoComprarCLP + r.patrimonioAcumuladoHorizonteCLP),
      ),
    ).toBeLessThanOrEqual(2);
    expect(r.conclusion).toBe('comprar');
    expect(r.diferenciaCostoNetoCLP).toBeLessThan(0);
    expect(r.anioEquilibrioCostoNeto).not.toBeNull();
    expect(r.anioEquilibrioCostoNeto!).toBeLessThanOrEqual(10);
  });

  it('horizonte corto (2 años) favorece arrendar por el peso de gastos operacionales e intereses iniciales', () => {
    const r = calculateArrendarVsComprar({
      valorPropiedadUF: 3_000,
      piePct: 20,
      tasaAnualHipotecario: 4.8,
      plazoHipotecarioAnos: 25,
      arriendoMensualCLP: 450_000,
      valorUF: 40_000,
      gastosOperacionalesPct: 2.5,
      contribucionesMantencionAnualPct: 1,
      horizonteAnos: 2,
    });
    expect(r.costoAcumuladoArrendarCLP).toBe(10_800_000);
    expect(r.costoNetoComprarCLP).toBeGreaterThan(r.costoAcumuladoArrendarCLP);
    expect(r.conclusion).toBe('arrendar');
    expect(r.diferenciaCostoNetoCLP).toBeGreaterThan(0);
    expect(r.conclusionTexto).toContain('Arrendar conviene más');
  });

  it('respeta valorUF inyectado dinámicamente sin hardcodeo fijo', () => {
    const base = {
      valorPropiedadUF: 2_500,
      piePct: 20,
      tasaAnualHipotecario: 4.5,
      plazoHipotecarioAnos: 20,
      arriendoMensualCLP: 550_000,
      horizonteAnos: 10,
    };
    const conUf38 = calculateArrendarVsComprar({ ...base, valorUF: 38_000 });
    const conUf42 = calculateArrendarVsComprar({ ...base, valorUF: 42_000 });

    expect(conUf38.valorUF).toBe(38_000);
    expect(conUf42.valorUF).toBe(42_000);
    expect(conUf38.dividendoMensualUF).toBe(conUf42.dividendoMensualUF);
    expect(conUf42.dividendoMensualCLP).toBeGreaterThan(conUf38.dividendoMensualCLP);
    expect(conUf42.valorPropiedadCLP).toBe(105_000_000);
    expect(conUf38.valorPropiedadCLP).toBe(95_000_000);
    expect(conUf38.gastosOperacionalesPct).toBe(GASTOS_OPERACIONALES_DEFAULT_PCT);
    expect(conUf38.contribucionesMantencionAnualPct).toBe(
      CONTRIBUCIONES_MANTENCION_DEFAULT_PCT,
    );
  });

  it('horizonte mayor al plazo del hipotecario deja de cobrar dividendos tras terminar el crédito', () => {
    const r = calculateArrendarVsComprar({
      valorPropiedadUF: 2_000,
      piePct: 20,
      tasaAnualHipotecario: 4,
      plazoHipotecarioAnos: 15,
      arriendoMensualCLP: 500_000,
      valorUF: 40_000,
      gastosOperacionalesPct: 2,
      contribucionesMantencionAnualPct: 1,
      horizonteAnos: 20,
    });
    expect(r.saldoRemanenteHorizonteCLP).toBe(0);
    expect(r.capitalAmortizadoHorizonteCLP).toBe(r.montoCreditoCLP);
    expect(r.patrimonioAcumuladoHorizonteCLP).toBe(r.valorPropiedadCLP);
  });

  it('soporta pie 100% (compra al contado sin crédito) y tasa 0% sin división por cero', () => {
    const contado = calculateArrendarVsComprar({
      valorPropiedadUF: 2_000,
      piePct: 100,
      tasaAnualHipotecario: 5,
      plazoHipotecarioAnos: 20,
      arriendoMensualCLP: 500_000,
      valorUF: 40_000,
      horizonteAnos: 10,
    });
    expect(contado.montoCreditoUF).toBe(0);
    expect(contado.dividendoMensualUF).toBe(0);
    expect(contado.dividendoMensualCLP).toBe(0);
    expect(contado.interesesHorizonteCLP).toBe(0);
    expect(contado.patrimonioAcumuladoHorizonteCLP).toBe(contado.valorPropiedadCLP);

    const tasaCero = calculateArrendarVsComprar({
      valorPropiedadUF: 2_400,
      piePct: 0,
      tasaAnualHipotecario: 0,
      plazoHipotecarioAnos: 20,
      arriendoMensualCLP: 500_000,
      valorUF: 40_000,
      horizonteAnos: 10,
    });
    expect(tasaCero.dividendoMensualUF).toBe(10); // 2400 / 240 meses
    expect(tasaCero.interesesHorizonteCLP).toBe(0);
    expect(tasaCero.capitalAmortizadoHorizonteCLP).toBe(48_000_000);
  });

  it('arrendarVsComprarToResults devuelve conclusión en texto, dividendo, inicial y totales con fuentes', () => {
    const r = calculateArrendarVsComprar({
      valorPropiedadUF: 3_000,
      piePct: 20,
      tasaAnualHipotecario: 4.5,
      plazoHipotecarioAnos: 25,
      arriendoMensualCLP: 600_000,
      valorUF: 41_446.78,
      horizonteAnos: 10,
    });
    const rows = arrendarVsComprarToResults(r);
    expect(rows.length).toBe(12);
    expect(rows[0]).toMatchObject({
      format: 'text',
      textValue: r.conclusionTexto,
      highlight: true,
    });
    expect(rows[1]).toMatchObject({
      label: 'Dividendo mensual estimado (CLP)',
      value: r.dividendoMensualCLP,
      format: 'CLP',
      highlight: true,
    });
    expect(rows[2]).toMatchObject({
      label: 'Desembolso inicial (pie + gastos operacionales)',
      value: r.desembolsoInicialCLP,
      format: 'CLP',
      highlight: true,
    });
    expect(rows[2].note?.source?.url).toContain('cmfchile.cl');
    const ufRow = rows.find((row) => row.label.includes('Valor UF'));
    expect(ufRow?.value).toBe(41_447);
    expect(ufRow?.note?.text).toContain('41.446,78');
  });
});

it('conserva el capital con una tasa positiva cercana a cero', () => {
  const r = calculateArrendarVsComprar({
    valorPropiedadUF: 1200,
    piePct: 0,
    plazoHipotecarioAnos: 1,
    tasaAnualHipotecario: 1e-15,
    horizonteAnos: 1,
    arriendoMensualCLP: 0,
  });
  expect(r.dividendoMensualUF).toBe(100);
});
