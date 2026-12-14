import { describe, expect, it } from 'vitest';
import {
  BTM_MAX_ANTICIPO_MENSUAL_2026,
  BTM_MAX_ANUAL_2026,
  BTM_MAX_DEVENGADO_MENSUAL_2026,
  BTM_TRAMOS_ANUAL_2026,
  BTM_TRAMOS_MENSUAL_2026,
  bonoMujerTrabajadoraToResults,
  calculateBonoMujerTrabajadora,
} from '../bono-mujer-trabajadora';
import {
  OCEANO_AZUL_CALCULATORS,
  OCEANO_AZUL_CLUSTER_LINKS,
  OCEANO_AZUL_METHODOLOGIES,
  OCEANO_AZUL_QUICK_ANSWERS,
  OCEANO_AZUL_RELATED,
  OCEANO_AZUL_SEO_OVERRIDES,
  OCEANO_AZUL_YMYL_MATRIX,
  runBonoMujerTrabajadoraAdapter,
} from '@/data/oceano-azul-2027';
import { SITE_NAME } from '@/lib/site';

describe('calculateBonoMujerTrabajadora (SENCE 2026 — Ley 20.595 / Ley 20.338)', () => {
  it('golden Tramo A mensual dependiente ($250.000): 20% trabajadora, 75% anticipo, 10% empleador', () => {
    const r = calculateBonoMujerTrabajadora({
      rentaBruta: 250_000,
      modalidadPago: 'mensual',
      tipoTrabajadora: 'dependiente',
      edad: 32,
    });
    expect(r.tramo).toBe('A');
    expect(r.cumpleEdad).toBe(true);
    expect(r.subsidioTrabajadoraTotal).toBe(50_000); // 20%
    expect(r.anticipoMensual75).toBe(37_500); // 75% de $50.000
    expect(r.reliquidacionAnual25).toBe(12_500); // 25% de $50.000
    expect(r.anticipoMensual75 + r.reliquidacionAnual25).toBe(r.subsidioTrabajadoraTotal);
    expect(r.subsidioEmpleador).toBe(25_000); // 10% (1/3 del 30%)
    expect(r.subsidioTotalCombinado).toBe(75_000);
    expect(r.porcentajeEfectivoTrabajadora).toBe(20);
    expect(r.pagoAnualEstimadoTrabajadora).toBe(600_000);
  });

  it('golden Tramo B mensual dependiente ($350.000): coincide exactamente con tope SENCE 2026 ($45.658 anticipo 75%)', () => {
    const r = calculateBonoMujerTrabajadora({
      rentaBruta: 350_000,
      modalidadPago: 'mensual',
      tipoTrabajadora: 'dependiente',
      edad: 40,
    });
    expect(r.tramo).toBe('B');
    expect(r.subsidioTrabajadoraTotal).toBe(BTM_MAX_DEVENGADO_MENSUAL_2026); // $60.877
    expect(r.anticipoMensual75).toBe(BTM_MAX_ANTICIPO_MENSUAL_2026); // $45.658
    expect(r.reliquidacionAnual25).toBe(60_877 - 45_658); // $15.219
    expect(r.subsidioEmpleador).toBe(30_439); // Math.round(304.386 * 0.10)
    expect(r.subsidioTotalCombinado).toBe(60_877 + 30_439);
  });

  it('golden Tramo C mensual dependiente ($550.000): decreciente lineal exacto 20% × (684.868 − renta)', () => {
    const renta = 550_000;
    const baseEsperada = BTM_TRAMOS_MENSUAL_2026.tramoCMax - renta; // 134.868
    const r = calculateBonoMujerTrabajadora({
      rentaBruta: renta,
      modalidadPago: 'mensual',
      tipoTrabajadora: 'dependiente',
      edad: 28,
    });
    expect(r.tramo).toBe('C');
    expect(r.subsidioTrabajadoraTotal).toBe(Math.round(baseEsperada * 0.2)); // $26.974
    expect(r.anticipoMensual75).toBe(Math.round(baseEsperada * 0.2 * 0.75)); // $20.230
    expect(r.reliquidacionAnual25).toBe(r.subsidioTrabajadoraTotal - r.anticipoMensual75);
    expect(r.subsidioEmpleador).toBe(Math.round(baseEsperada * 0.1)); // $13.487
  });

  it('renta mensual igual o superior al tope ($684.868) queda fuera de tramo con $0', () => {
    const enTope = calculateBonoMujerTrabajadora({
      rentaBruta: BTM_TRAMOS_MENSUAL_2026.tramoCMax,
      modalidadPago: 'mensual',
      tipoTrabajadora: 'dependiente',
      edad: 35,
    });
    expect(enTope.tramo).toBe('fuera_tramo');
    expect(enTope.subsidioTrabajadoraTotal).toBe(0);
    expect(enTope.anticipoMensual75).toBe(0);
    expect(enTope.subsidioEmpleador).toBe(0);
    expect(enTope.avisos.some((a) => a.includes('tope legal'))).toBe(true);
  });

  it('golden modalidad anual 2026: Tramo A, B (tope $730.526), C y sobre tope ($8.218.418)', () => {
    const a = calculateBonoMujerTrabajadora({
      rentaBruta: 3_000_000,
      modalidadPago: 'anual',
      tipoTrabajadora: 'dependiente',
      edad: 30,
    });
    expect(a.tramo).toBe('A');
    expect(a.pagoAnualEstimadoTrabajadora).toBe(600_000);
    expect(a.anticipoMensual75).toBe(0);
    expect(a.reliquidacionAnual25).toBe(0);
    expect(a.subsidioEmpleador).toBe(300_000);

    const b = calculateBonoMujerTrabajadora({
      rentaBruta: 4_000_000,
      modalidadPago: 'anual',
      tipoTrabajadora: 'dependiente',
      edad: 30,
    });
    expect(b.tramo).toBe('B');
    expect(b.pagoAnualEstimadoTrabajadora).toBe(BTM_MAX_ANUAL_2026); // $730.526

    const c = calculateBonoMujerTrabajadora({
      rentaBruta: 6_500_000,
      modalidadPago: 'anual',
      tipoTrabajadora: 'dependiente',
      edad: 30,
    });
    expect(c.tramo).toBe('C');
    expect(c.pagoAnualEstimadoTrabajadora).toBeGreaterThan(0);
    expect(c.pagoAnualEstimadoTrabajadora).toBeLessThan(BTM_MAX_ANUAL_2026);

    const sobre = calculateBonoMujerTrabajadora({
      rentaBruta: BTM_TRAMOS_ANUAL_2026.tramoCMax,
      modalidadPago: 'anual',
      tipoTrabajadora: 'dependiente',
      edad: 30,
    });
    expect(sobre.tramo).toBe('fuera_tramo');
    expect(sobre.pagoAnualEstimadoTrabajadora).toBe(0);
  });

  it('trabajadora independiente: sin aporte empleador ($0) y sin anticipo mensual 75%', () => {
    const rMensual = calculateBonoMujerTrabajadora({
      rentaBruta: 350_000,
      modalidadPago: 'mensual',
      tipoTrabajadora: 'independiente',
      edad: 38,
    });
    expect(rMensual.subsidioEmpleador).toBe(0);
    expect(rMensual.anticipoMensual75).toBe(0);
    expect(rMensual.subsidioTrabajadoraTotal).toBe(BTM_MAX_DEVENGADO_MENSUAL_2026);
    expect(rMensual.reliquidacionAnual25).toBe(BTM_MAX_DEVENGADO_MENSUAL_2026);
    expect(rMensual.avisos.some((a) => a.includes('independientes'))).toBe(true);

    const rAnual = calculateBonoMujerTrabajadora({
      rentaBruta: 4_000_000,
      modalidadPago: 'anual',
      tipoTrabajadora: 'independiente',
      edad: 38,
    });
    expect(rAnual.subsidioEmpleador).toBe(0);
    expect(rAnual.pagoAnualEstimadoTrabajadora).toBe(BTM_MAX_ANUAL_2026);
  });

  it('verificación orientativa de edad: 24 y 60 quedan fuera de rango ($0), 25 y 59 cumplen', () => {
    for (const edadValida of [25, 59]) {
      const r = calculateBonoMujerTrabajadora({
        rentaBruta: 350_000,
        modalidadPago: 'mensual',
        tipoTrabajadora: 'dependiente',
        edad: edadValida,
      });
      expect(r.cumpleEdad).toBe(true);
      expect(r.subsidioTrabajadoraTotal).toBe(BTM_MAX_DEVENGADO_MENSUAL_2026);
    }

    for (const edadInvalida of [24, 60]) {
      const r = calculateBonoMujerTrabajadora({
        rentaBruta: 350_000,
        modalidadPago: 'mensual',
        tipoTrabajadora: 'dependiente',
        edad: edadInvalida,
      });
      expect(r.cumpleEdad).toBe(false);
      expect(r.subsidioTrabajadoraTotal).toBe(0);
      expect(r.anticipoMensual75).toBe(0);
      expect(r.subsidioEmpleador).toBe(0);
    }
  });

  it('maneja valores en cero, negativos o NaN sin producir NaN ni negativos', () => {
    const r = calculateBonoMujerTrabajadora({
      rentaBruta: Number.NaN,
      modalidadPago: 'mensual',
      tipoTrabajadora: 'dependiente',
      edad: -5,
    });
    expect(r.rentaBruta).toBe(0);
    expect(r.tramo).toBe('fuera_tramo');
    expect(r.subsidioTrabajadoraTotal).toBe(0);
    expect(r.anticipoMensual75).toBe(0);
    expect(r.edad).toBeNull();
    expect(Number.isNaN(r.porcentajeEfectivoTrabajadora)).toBe(false);
  });

  it('bonoMujerTrabajadoraToResults incluye resultados destacados, tramo y disclaimer YMYL/SUE', () => {
    const r = calculateBonoMujerTrabajadora({
      rentaBruta: 350_000,
      modalidadPago: 'mensual',
      tipoTrabajadora: 'dependiente',
      edad: 30,
    });
    const rows = bonoMujerTrabajadoraToResults(r);
    expect(rows.some((row) => row.highlight && row.value === BTM_MAX_ANTICIPO_MENSUAL_2026)).toBe(
      true,
    );
    expect(rows.some((row) => row.label.includes('Tramo SENCE 2026'))).toBe(true);
    expect(
      rows.some(
        (row) =>
          row.advisory === true &&
          row.note?.href === '/calculadoras/calculadora-subsidio-unificado-empleo',
      ),
    ).toBe(true);

    const rowsFueraEdad = bonoMujerTrabajadoraToResults(
      calculateBonoMujerTrabajadora({
        rentaBruta: 350_000,
        modalidadPago: 'mensual',
        tipoTrabajadora: 'dependiente',
        edad: 22,
      }),
    );
    expect(rowsFueraEdad.some((row) => row.label.includes('Verificación orientativa de edad'))).toBe(
      true,
    );
  });
});

describe('oceano-azul-2027 — metadata, adapter y SEO/YMYL para bono-mujer-trabajadora', () => {
  it('adapter ejecuta inputs de formulario (strings) y coincide con el motor', () => {
    const rows = runBonoMujerTrabajadoraAdapter({
      rentaBruta: '350000',
      modalidadPago: 'mensual',
      tipoTrabajadora: 'dependiente',
      edad: '30',
    });
    expect(rows.some((row) => row.value === BTM_MAX_ANTICIPO_MENSUAL_2026)).toBe(true);
  });

  it('cumple límites SEO de ctr-seo.test.ts (title + marca <= 60, description 80..155) y 0 fantasmas YMYL', () => {
    const calc = OCEANO_AZUL_CALCULATORS.find((c) => c.id === 'bono-mujer-trabajadora')!;
    const override = OCEANO_AZUL_SEO_OVERRIDES[calc.slug];
    expect(override).toBeDefined();
    expect(`${override.seoTitle} | ${SITE_NAME}`.length).toBeLessThanOrEqual(60);
    expect(override.seoDescription.length).toBeGreaterThanOrEqual(80);
    expect(override.seoDescription.length).toBeLessThanOrEqual(155);
    expect(calc.sources?.length).toBe(4);

    const qa = OCEANO_AZUL_QUICK_ANSWERS['bono-mujer-trabajadora']({ uf: 40_000, utm: 72_000 });
    expect(qa.lead).toContain('$45.658');
    expect(qa.example?.rows.length).toBe(4);

    const meth = OCEANO_AZUL_METHODOLOGIES['bono-mujer-trabajadora'];
    expect(meth.workedExample?.result).toContain('$45.658');
    expect(OCEANO_AZUL_RELATED[calc.slug]).toContain('calculadora-subsidio-unificado-empleo');
    expect(OCEANO_AZUL_CLUSTER_LINKS['bono-mujer-trabajadora'].length).toBeGreaterThanOrEqual(4);

    const matrix = OCEANO_AZUL_YMYL_MATRIX.find((m) => m.id === 'bono-mujer-trabajadora')!;
    expect(matrix.phantoms).toEqual([]);
    expect(matrix.catalogInputs).toEqual(calc.inputs.map((i) => i.id));
  });
});

it.each([0, -1, NaN, Infinity])('una edad inválida (%s) no equivale a edad omitida', (edad) => {
  const r = calculateBonoMujerTrabajadora({ rentaBruta: 250_000, edad });
  expect(r.cumpleEdad).toBe(false);
  expect(r.subsidioTrabajadoraTotal).toBe(0);
  expect(bonoMujerTrabajadoraToResults(r).some((row) => row.textValue?.includes('edad válida'))).toBe(true);
  expect(calculateBonoMujerTrabajadora({ rentaBruta: 250_000 }).cumpleEdad).toBe(true);
});
