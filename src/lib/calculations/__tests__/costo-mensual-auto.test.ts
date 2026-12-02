import { describe, expect, it } from 'vitest';
import {
  calculateCostoMensualAuto,
  costoMensualAutoToResults,
} from '../costo-mensual-auto';

describe('calculateCostoMensualAuto', () => {
  it('golden: desglose completo mensual, anual y por kilómetro', () => {
    const r = calculateCostoMensualAuto({
      kmMensuales: 1_200,
      rendimientoKmL: 12,
      precioCombustible: 1_300,
      tagPeajesMensual: 40_000,
      seguroAutomotrizMensual: 50_000,
      permisoCirculacionAnual: 180_000,
      soapAnual: 6_000,
      revisionTecnicaAnual: 24_000,
      mantencionesAnual: 360_000,
    });
    expect(r.kmMensuales).toBe(1_200);
    expect(r.kmAnuales).toBe(14_400);
    expect(r.litrosMensuales).toBe(100);
    expect(r.combustibleMensual).toBe(130_000);
    expect(r.costoCombustiblePorKm).toBe(108);
    expect(r.permisoCirculacionMensual).toBe(15_000);
    expect(r.soapMensual).toBe(500);
    expect(r.revisionTecnicaMensual).toBe(2_000);
    expect(r.mantencionesMensual).toBe(30_000);
    expect(r.gastosAnualesProrrateadosMensual).toBe(47_500);
    expect(r.gastosAnualesTotales).toBe(570_000);
    expect(r.costoMensualTotal).toBe(267_500);
    expect(r.costoAnualTotal).toBe(3_210_000);
    expect(r.costoPorKm).toBe(223);
    expect(r.participacionCombustiblePct).toBe(48.6);
  });

  it('evita deriva de redondeo al anualizar gastos anuales no divisibles por 12', () => {
    const r = calculateCostoMensualAuto({
      kmMensuales: 0,
      rendimientoKmL: 12,
      precioCombustible: 1_300,
      permisoCirculacionAnual: 100_000,
      soapAnual: 5_000,
      revisionTecnicaAnual: 25_000,
      mantencionesAnual: 200_000,
    });
    // Suma anual exacta = 330.000; mensual exacto = 27.500
    expect(r.gastosAnualesTotales).toBe(330_000);
    expect(r.costoMensualTotal).toBe(27_500);
    expect(r.costoAnualTotal).toBe(330_000);
    expect(r.costoPorKm).toBe(0);
    expect(r.participacionCombustiblePct).toBe(0);
  });

  it('rendimiento 0 o negativo no divide por cero y conserva los demás costos', () => {
    const r = calculateCostoMensualAuto({
      kmMensuales: 800,
      rendimientoKmL: 0,
      precioCombustible: 1_350,
      tagPeajesMensual: 20_000,
      seguroAutomotrizMensual: 40_000,
    });
    expect(r.litrosMensuales).toBe(0);
    expect(r.combustibleMensual).toBe(0);
    expect(r.costoCombustiblePorKm).toBe(0);
    expect(r.costoMensualTotal).toBe(60_000);
    expect(r.costoAnualTotal).toBe(720_000);
    expect(r.costoPorKm).toBe(75);
  });

  it('entradas negativas se sanean a 0 sin NaN ni Infinity', () => {
    const r = calculateCostoMensualAuto({
      kmMensuales: -500,
      rendimientoKmL: -10,
      precioCombustible: -1_000,
      tagPeajesMensual: -10_000,
      seguroAutomotrizMensual: -20_000,
      permisoCirculacionAnual: -100_000,
      soapAnual: -5_000,
      revisionTecnicaAnual: -20_000,
      mantencionesAnual: -150_000,
    });
    expect(r.costoMensualTotal).toBe(0);
    expect(r.costoAnualTotal).toBe(0);
    expect(r.costoPorKm).toBe(0);
    for (const v of Object.values(r)) {
      expect(Number.isFinite(v)).toBe(true);
    }
  });

  it('costoMensualAutoToResults devuelve CalculatorResult[] con destacados, fuentes y enlaces internos', () => {
    const r = calculateCostoMensualAuto({
      kmMensuales: 1_000,
      rendimientoKmL: 10,
      precioCombustible: 1_300,
      tagPeajesMensual: 30_000,
      seguroAutomotrizMensual: 45_000,
      permisoCirculacionAnual: 120_000,
      soapAnual: 6_000,
      revisionTecnicaAnual: 24_000,
      mantencionesAnual: 240_000,
    });
    const rows = costoMensualAutoToResults(r);
    expect(rows.length).toBe(13);
    expect(rows[0]).toMatchObject({
      label: 'Costo mensual total estimado',
      value: r.costoMensualTotal,
      format: 'CLP',
      highlight: true,
    });
    expect(rows[1]).toMatchObject({
      label: 'Costo anual total estimado',
      value: r.costoAnualTotal,
      format: 'CLP',
      highlight: true,
    });
    expect(rows[2]).toMatchObject({
      label: 'Costo real por kilómetro',
      value: r.costoPorKm,
      format: 'CLP',
      highlight: true,
    });
    const permisoRow = rows.find((row) => row.label.includes('Permiso'));
    expect(permisoRow?.note?.href).toBe('/calculadoras/calculadora-permiso-circulacion');
    expect(permisoRow?.note?.source?.url).toContain('sii.cl');
    const tagRow = rows.find((row) => row.label.includes('TAG'));
    expect(tagRow?.note?.href).toBe('/calculadoras/calculadora-costo-tag');
  });
});
