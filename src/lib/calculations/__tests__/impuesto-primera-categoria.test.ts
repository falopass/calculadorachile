import { describe, it, expect } from 'vitest';
import {
  calculateImpuestoPrimeraCategoria,
  impuestoPrimeraCategoriaToResults,
  type AnioComercialIDPC,
} from '../impuesto-primera-categoria';

describe('calculateImpuestoPrimeraCategoria — 14 A', () => {
  it.each([
    [2026, 27],
    [2027, 25.5],
    [2028, 24],
    [2029, 23],
  ] as const)('año comercial %i aplica tasa %s%% (Ley 21.850)', (anioComercial, tasa) => {
    const r = calculateImpuestoPrimeraCategoria({
      rli: 100_000_000,
      regimen: '14a',
      anioComercial,
    });
    expect(r.tasaPct).toBe(tasa);
    expect(r.impuesto).toBe(Math.round(100_000_000 * tasa / 100));
  });

  it('2027 con RLI $50.000.000 → $12.750.000', () => {
    const r = calculateImpuestoPrimeraCategoria({
      rli: 50_000_000,
      regimen: '14a',
      anioComercial: 2027,
    });
    expect(r.impuesto).toBe(12_750_000);
  });

  it('la Operación Renta de abril de 2027 declara 2026 al 27 %', () => {
    const r = calculateImpuestoPrimeraCategoria({
      rli: 100_000_000,
      regimen: '14a',
      anioComercial: 2027,
    });
    expect(r.avisoOperacionRenta).toContain('abril de 2027');
    expect(r.avisoOperacionRenta).toContain('2026');
    expect(r.avisoOperacionRenta).toContain('27 %');
    expect(r.avisoOperacionRenta).toContain('25,5 %');
  });
});

describe('calculateImpuestoPrimeraCategoria — Pro Pyme 14 D N.º 3', () => {
  it.each([
    [2026, 12.5],
    [2027, 12.5],
    [2028, 15],
    [2029, 23],
  ] as const)('año comercial %i aplica tasa %s%%', (anioComercial, tasa) => {
    const r = calculateImpuestoPrimeraCategoria({
      rli: 100_000_000,
      regimen: '14d3',
      anioComercial,
    });
    expect(r.tasaPct).toBe(tasa);
    expect(r.impuesto).toBe(Math.round(100_000_000 * tasa / 100));
  });

  it('no aplica rebaja de PPM del 14 A', () => {
    const r = calculateImpuestoPrimeraCategoria({
      rli: 50_000_000,
      regimen: '14d3',
      anioComercial: 2027,
      ppmDiciembreAnterior: 1_000_000,
    });
    expect(r.ppmEneroMarzo).toBeUndefined();
    expect(r.rebajaPpmPct).toBeUndefined();
  });
});

describe('calculateImpuestoPrimeraCategoria — efecto PPM 14 A', () => {
  it.each([
    [2027, 5.56, 944_400],
    [2028, 5.88, 941_200],
    [2029, 4.17, 958_300],
  ] as const)('año %i rebaja %s%% el PPM de diciembre anterior', (anio, rebaja, esperado) => {
    const r = calculateImpuestoPrimeraCategoria({
      rli: 50_000_000,
      regimen: '14a',
      anioComercial: anio as AnioComercialIDPC,
      ppmDiciembreAnterior: 1_000_000,
    });
    expect(r.rebajaPpmPct).toBe(rebaja);
    expect(r.ppmEneroMarzo).toBe(esperado);
  });

  it('2026 no tiene rebaja transitoria de PPM', () => {
    const r = calculateImpuestoPrimeraCategoria({
      rli: 50_000_000,
      regimen: '14a',
      anioComercial: 2026,
      ppmDiciembreAnterior: 1_000_000,
    });
    expect(r.ppmEneroMarzo).toBeUndefined();
  });
});

describe('calculateImpuestoPrimeraCategoria — bordes y resultados', () => {
  it('RLI negativa o NaN → impuesto 0; año inválido cae a 2027', () => {
    const r = calculateImpuestoPrimeraCategoria({
      rli: Number.NaN,
      regimen: '14a',
      anioComercial: 1999,
    });
    expect(r.impuesto).toBe(0);
    expect(r.anioComercial).toBe(2027);
    expect(r.tasaPct).toBe(25.5);
  });

  it('resultados incluyen aviso de Operación Renta y enlace a la guía', () => {
    const r = calculateImpuestoPrimeraCategoria({
      rli: 50_000_000,
      regimen: '14a',
      anioComercial: 2027,
      ppmDiciembreAnterior: 1_000_000,
    });
    const results = impuestoPrimeraCategoriaToResults(r);
    expect(results[0].label).toContain('Impuesto de Primera Categoría');
    expect(results[0].note?.href).toBe('/guias/impuesto-primera-categoria-2027-calendario');
    expect(results.some((row) => row.label === 'PPM enero–marzo 2027 con rebaja')).toBe(true);
    const aviso = results.find((row) => row.advisory);
    expect(aviso?.note?.text).toContain('abril de 2027');
  });
});
