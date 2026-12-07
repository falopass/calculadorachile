import { describe, expect, it } from 'vitest';
import {
  CONVERSION_PAIRS,
  CURATED_CONVERSIONS,
  PREBUILT_CONVERSIONS,
  convert,
  formatConversion,
  getAmbiguousDotValue,
  getConversionPair,
  parseConversionRouteValue,
  parseConversionValue,
  type ConversionOptions,
} from '../units';

describe('conversores universales', () => {
  it.each([
    ['pulgadas-a-cm', 55, 139.7],
    ['pies-a-metros', 1, 0.3048],
    ['yardas-a-metros', 1, 0.9144],
    ['mm-a-cm', 10, 1],
    ['metros-a-cm', 1, 100],
    ['millas-a-km', 1, 1.609344],
    ['libras-a-kilos', 100, 45.359237],
    ['onzas-a-gramos', 1, 28.349523125],
    ['kilos-a-gramos', 1, 1000],
    ['toneladas-a-kilos', 1, 1000],
    ['psi-a-bar', 32, 2.2063223338138756],
    ['psi-a-kpa', 1, 6.894757293168361],
    ['metros-cubicos-a-litros', 1, 1000],
    ['ml-a-litros', 500, 0.5],
    ['tazas-a-ml', 2, 480],
    ['galones-a-litros', 1, 3.785411784],
    ['hectareas-a-metros-cuadrados', 1, 10000],
    ['mb-a-gb', 1000, 1],
    ['ml-a-gramos', 240, 240],
  ] as const)('%s convierte %s a %s', (slug, input, result) => {
    expect(convert(getConversionPair(slug)!, input)).toBeCloseTo(result, 10);
  });

  it('invierte todos los pares lineales con las mismas opciones', () => {
    const options: ConversionOptions[] = [
      {},
      { dpi: 72, ingredient: 'harina' },
      { dpi: 96, ingredient: 'azucar' },
      { dpi: 300, ingredient: 'agua' },
    ];
    for (const pair of CONVERSION_PAIRS) {
      expect(getConversionPair(pair.inverse)?.inverse).toBe(pair.slug);
      if (pair.kind === 'shoe') continue;
      for (const option of options) {
        const result = convert(pair, 123.45, option)!;
        expect(convert(getConversionPair(pair.inverse)!, result, option)).toBeCloseTo(123.45, 10);
      }
    }
  });

  it('utiliza la densidad y la resolución seleccionadas', () => {
    expect(convert(getConversionPair('tazas-a-gramos')!, 2, { ingredient: 'harina' })).toBe(240);
    expect(convert(getConversionPair('gramos-a-ml')!, 198, { ingredient: 'azucar' })).toBeCloseTo(
      240,
    );
    for (const dpi of [72, 96, 300] as const) {
      expect(convert(getConversionPair('pixeles-a-cm')!, dpi, { dpi })).toBeCloseTo(2.54, 12);
    }
  });

  it('consulta tallas por categoría y deja explícitas las equivalencias ambiguas', () => {
    const usa = getConversionPair('tallas-zapatos-usa-a-chile')!;
    const eu = getConversionPair('tallas-zapatos-eu-a-chile')!;
    expect(convert(usa, 10, { group: 'hombre' })).toBe(42);
    expect(convert(usa, 10, { group: 'mujer' })).toBe(41);
    expect(convert(usa, 4, { group: 'ninos' })).toBeNull();
    expect(convert(eu, 26, { group: 'ninos' })).toBe(25);
    expect(convert(getConversionPair(usa.inverse)!, 42, { group: 'hombre' })).toBe(10);
    expect(convert(usa, 100)).toBeNull();
  });

  it('interpreta miles inequívocos en formato chileno sin perder decimales ordinarios', () => {
    expect(parseConversionValue('1.250.000')).toBe(1250000);
    expect(parseConversionValue('01.250.000')).toBe(1250000);
    expect(parseConversionValue('10.000,5')).toBe(10000.5);
    expect(parseConversionValue('01.250,5')).toBe(1250.5);
    expect(parseConversionValue('0.001')).toBe(0.001);
    expect(parseConversionValue('12.5')).toBe(12.5);
    expect(parseConversionValue('12,5')).toBe(12.5);
    expect(parseConversionValue('42,195')).toBe(42.195);
    expect(parseConversionValue('42195')).toBe(42195);
  });

  it('marca como ambiguos los valores con un solo punto y tres cifras para ofrecer elección explícita', () => {
    expect(parseConversionValue('42.195')).toBeNull();
    expect(parseConversionValue('10.000')).toBeNull();
    expect(getAmbiguousDotValue('42.195')).toEqual({
      decimal: 42.195,
      thousands: 42195,
      decimalInput: '42,195',
      thousandsInput: '42195',
    });
    expect(getAmbiguousDotValue('10.000')).toEqual({
      decimal: 10,
      thousands: 10000,
      decimalInput: '10,000',
      thousandsInput: '10000',
    });
    expect(parseConversionValue('01.250')).toBeNull();
    expect(getAmbiguousDotValue('01.250')).toEqual({
      decimal: 1.25,
      thousands: 1250,
      decimalInput: '1,250',
      thousandsInput: '1250',
    });
    expect(getAmbiguousDotValue('0.001')).toBeNull();
    expect(getAmbiguousDotValue('00.001')).toBeNull();
    expect(getAmbiguousDotValue('1.250.000')).toBeNull();
  });

  it('conserva el punto decimal machine-readable de las rutas curadas', () => {
    expect(parseConversionRouteValue('42.195')).toBe(42.195);
  });

  it('completa el flujo redondo entre metros y centímetros al copiar o elegir miles explícitos', () => {
    const meters = getConversionPair('metros-a-cm')!;
    const centimeters = getConversionPair(meters.inverse)!;
    const result = convert(meters, 100)!;
    expect(formatConversion(result)).toBe('10.000');
    const copied = String(result).replace('.', ',');
    expect(parseConversionValue(copied)).toBe(10000);
    expect(convert(centimeters, parseConversionValue(copied)!)).toBeCloseTo(100, 10);
    const disambiguated = getAmbiguousDotValue(formatConversion(result))!;
    expect(convert(centimeters, disambiguated.thousands)).toBeCloseTo(100, 10);
  });

  it('valida valores y genera rutas curadas positivas y únicas', () => {
    for (const invalid of ['', '0', '-1', 'Infinity', 'NaN', '0x20', '1.2.3', '1e999']) {
      expect(parseConversionValue(invalid)).toBeNull();
    }
    expect(parseConversionValue('2,5')).toBe(2.5);
    expect(parseConversionValue('1e-8')).toBe(0.00000001);
    expect(CONVERSION_PAIRS).toHaveLength(46);
    expect(CURATED_CONVERSIONS.length).toBeGreaterThanOrEqual(240);
    expect(CURATED_CONVERSIONS.length).toBeLessThanOrEqual(260);
    expect(new Set(CURATED_CONVERSIONS.map(({ par, valor }) => par + '/' + valor)).size).toBe(
      CURATED_CONVERSIONS.length,
    );
    expect(PREBUILT_CONVERSIONS).toHaveLength(30);
    for (const entry of PREBUILT_CONVERSIONS) expect(CURATED_CONVERSIONS).toContainEqual(entry);
  });
});
