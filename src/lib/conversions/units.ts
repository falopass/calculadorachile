export const FAMILIES = {
  longitud: 'Longitud',
  peso: 'Peso',
  presion: 'Presión',
  volumen: 'Volumen y cocina',
  area: 'Área',
  digital: 'Digital',
  calzado: 'Calzado',
} as const;

export type ConversionFamily = keyof typeof FAMILIES;
type ConversionKind = 'linear' | 'density' | 'dpi' | 'shoe';
type Unit = readonly [name: string, symbol: string];

export interface ConversionPair {
  slug: string;
  inverse: string;
  family: ConversionFamily;
  kind: ConversionKind;
  from: Unit;
  to: Unit;
  factor: number;
  reversed: boolean;
  values: readonly number[];
}

// prettier-ignore
const metricPairs = [
  ['longitud', 'pulgadas-a-cm', 'cm-a-pulgadas', ['Pulgadas', 'in'], ['Centímetros', 'cm'], 2.54, [1, 2, 5, 6, 10, 12, 15, 24, 27, 28, 32, 40, 42, 43, 48, 50, 55, 58, 60, 65, 70, 75, 77, 85], [1, 10, 20, 25, 30, 50, 100, 180]],
  ['longitud', 'pies-a-metros', 'metros-a-pies', ['Pies', 'ft'], ['Metros', 'm'], 0.3048, [1, 5, 6, 10], [1, 2, 5, 10]],
  ['longitud', 'mm-a-cm', 'cm-a-mm', ['Milímetros', 'mm'], ['Centímetros', 'cm'], 0.1, [1, 5, 10, 100], [1, 5, 10]],
  ['longitud', 'millas-a-km', 'km-a-millas', ['Millas', 'mi'], ['Kilómetros', 'km'], 1.609344, [1, 5, 10, 26.2, 100], [1, 5, 10, 42.195]],
  ['longitud', 'yardas-a-metros', 'metros-a-yardas', ['Yardas', 'yd'], ['Metros', 'm'], 0.9144, [1, 100], [1, 100]],
  ['longitud', 'metros-a-cm', 'cm-a-metros', ['Metros', 'm'], ['Centímetros', 'cm'], 100, [1, 1.5, 2, 5], [50, 100, 180, 200]],
  ['peso', 'libras-a-kilos', 'kilos-a-libras', ['Libras', 'lb'], ['Kilogramos', 'kg'], 0.45359237, [1, 2, 5, 10, 20, 25, 30, 40, 50, 60, 70, 75, 80, 90, 100, 110, 120, 130, 140, 150, 160, 170, 180, 190, 200], [1, 10, 20, 50, 60, 70, 80, 100]],
  ['peso', 'onzas-a-gramos', 'gramos-a-onzas', ['Onzas', 'oz'], ['Gramos', 'g'], 28.349523125, [1, 2, 4, 8, 16], [28, 50, 100, 500]],
  ['peso', 'kilos-a-gramos', 'gramos-a-kilos', ['Kilogramos', 'kg'], ['Gramos', 'g'], 1000, [0.5, 1, 5], [100, 500, 1000]],
  ['peso', 'toneladas-a-kilos', 'kilos-a-toneladas', ['Toneladas métricas', 't'], ['Kilogramos', 'kg'], 1000, [1, 2], [1000, 2000]],
  ['presion', 'psi-a-bar', 'bar-a-psi', ['Libras por pulgada cuadrada', 'psi'], ['Bares', 'bar'], 0.06894757293168361, [28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42], [1, 2, 2.2, 2.5]],
  ['presion', 'psi-a-kpa', 'kpa-a-psi', ['Libras por pulgada cuadrada', 'psi'], ['Kilopascales', 'kPa'], 6.894757293168361, [28, 32, 35, 42], [100, 200, 220, 250]],
  ['volumen', 'metros-cubicos-a-litros', 'litros-a-metros-cubicos', ['Metros cúbicos', 'm³'], ['Litros', 'L'], 1000, [1, 2, 10], [100, 500, 1000]],
  ['volumen', 'ml-a-litros', 'litros-a-ml', ['Mililitros', 'ml'], ['Litros', 'L'], 0.001, [50, 100, 250, 500, 1000], [0.25, 0.5, 1, 2]],
  ['volumen', 'tazas-a-ml', 'ml-a-tazas', ['Tazas de 240 ml', 'tazas'], ['Mililitros', 'ml'], 240, [0.25, 0.5, 0.75, 1, 1.5, 2, 4], [50, 100, 120, 200, 240, 250, 500, 1000]],
  ['volumen', 'tazas-a-gramos', 'gramos-a-tazas', ['Tazas de 240 ml', 'tazas'], ['Gramos', 'g'], 240, [0.25, 0.5, 1, 2, 3], [50, 100, 120, 250, 500], 'density'],
  ['volumen', 'ml-a-gramos', 'gramos-a-ml', ['Mililitros', 'ml'], ['Gramos', 'g'], 1, [50, 100, 120, 200, 250, 500, 1000], [50, 100, 250, 500], 'density'],
  ['volumen', 'galones-a-litros', 'litros-a-galones', ['Galones líquidos de EE. UU.', 'gal US'], ['Litros', 'L'], 3.785411784, [1, 5, 10], [1, 5, 20]],
  ['area', 'hectareas-a-metros-cuadrados', 'metros-cuadrados-a-hectareas', ['Hectáreas', 'ha'], ['Metros cuadrados', 'm²'], 10000, [0.5, 1, 2, 10], [1000, 5000, 10000]],
  ['digital', 'pixeles-a-cm', 'cm-a-pixeles', ['Píxeles', 'px'], ['Centímetros', 'cm'], 2.54, [96, 300, 600, 1080, 1920], [1, 10, 21, 29.7], 'dpi'],
  ['digital', 'mb-a-gb', 'gb-a-mb', ['Megabytes', 'MB'], ['Gigabytes', 'GB'], 0.001, [500, 1000, 1024, 5000], [1, 2, 10]],
] as const satisfies readonly (readonly [
  ConversionFamily, string, string, Unit, Unit, number, readonly number[], readonly number[], ConversionKind?,
])[];

// Referencia local por marca. Los grupos infantiles incluyen tallas US de niño y juvenil.
export const SHOE_SOURCE = 'https://www.bamers.cl/pages/guia-de-tallas';
export const SHOE_GROUPS = { hombre: 'Hombre', mujer: 'Mujer', ninos: 'Niños y niñas' } as const;
type ShoeGroup = keyof typeof SHOE_GROUPS;
type ShoeScale = 'CL' | 'US' | 'EU';
type ShoeRow = Record<ShoeScale, number> & { cm: number; youth?: boolean };

const shoeSizes: Record<
  ShoeGroup,
  readonly (readonly [number, number, number, number, boolean?])[]
> = {
  hombre: [
    [40, 41, 8.5, 26],
    [41, 42, 9.5, 26.6],
    [42, 43, 10, 27.3],
    [43, 44, 11, 28],
    [44, 45, 12, 28.6],
    [45, 46, 13, 29.3],
  ],
  mujer: [
    [35, 36, 5, 22.5],
    [36, 37, 6, 23.3],
    [37, 38, 6.5, 24],
    [38, 39, 7.5, 24.5],
    [39, 40, 8, 25],
    [40, 41, 9, 25.5],
    [41, 42, 10, 26.3],
  ],
  ninos: [
    [19, 20, 4, 12],
    [20, 21, 5, 12.6],
    [21, 22, 6, 13.3],
    [22, 23, 7, 14],
    [23, 24, 8, 14.6],
    [24, 25, 9, 15.3],
    [25, 26, 10, 16],
    [26, 27, 10.5, 16.6],
    [27, 28, 11, 17.3],
    [28, 29, 12, 18],
    [29, 30, 13, 18.6],
    [30, 31, 1, 19.3, true],
    [31, 32, 1.5, 20, true],
    [32, 33, 2, 20.6, true],
    [33, 34, 3, 21.3, true],
    [34, 35, 3.5, 22, true],
    [35, 36, 4, 22.6, true],
  ],
};

export function getShoeSizes(group: ShoeGroup): ShoeRow[] {
  return shoeSizes[group].map(([CL, EU, US, cm, youth]) => ({ CL, EU, US, cm, youth }));
}

const chile: Unit = ['Talla Chile', 'CL'];

const definitions: ReadonlyArray<
  readonly [
    ConversionFamily,
    string,
    string,
    Unit,
    Unit,
    number,
    readonly number[],
    readonly number[],
    ConversionKind?,
  ]
> = [
  ...metricPairs,
  [
    'calzado',
    'tallas-zapatos-usa-a-chile',
    'tallas-zapatos-chile-a-usa',
    ['Talla Estados Unidos', 'US'],
    chile,
    1,
    [5, 6, 7, 8, 8.5, 9, 9.5, 10, 11, 12, 13],
    [],
    'shoe',
  ],
  [
    'calzado',
    'tallas-zapatos-eu-a-chile',
    'tallas-zapatos-chile-a-eu',
    ['Talla Europea', 'EU'],
    chile,
    1,
    [20, 26, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46],
    [],
    'shoe',
  ],
];

export const CONVERSION_PAIRS: readonly ConversionPair[] = definitions.flatMap(
  ([family, slug, inverse, from, to, factor, values, inverseValues, kind = 'linear']) => [
    { family, slug, inverse, from, to, factor, values, kind, reversed: false },
    {
      family,
      slug: inverse,
      inverse: slug,
      from: to,
      to: from,
      factor,
      values: inverseValues,
      kind,
      reversed: true,
    },
  ],
);

export function getConversionPair(slug: string): ConversionPair | undefined {
  return CONVERSION_PAIRS.find((pair) => pair.slug === slug);
}

export const INGREDIENTS = {
  agua: 'Agua',
  harina: 'Harina sin polvos',
  azucar: 'Azúcar granulada',
} as const;
// Aproximaciones para cocina. Una taza de 240 ml contiene ≈120 g de harina o ≈198 g de azúcar.
const GRAMS_PER_ML = { agua: 1, harina: 120 / 240, azucar: 198 / 240 };
export const DPI_OPTIONS = [72, 96, 300] as const;

export interface ConversionOptions {
  dpi?: (typeof DPI_OPTIONS)[number];
  ingredient?: keyof typeof INGREDIENTS;
  group?: ShoeGroup;
}

const UNAMBIGUOUS_CHILEAN_THOUSANDS = /^\+?(?!0+\.)\d{1,3}(?:(?:\.\d{3}){2,}(?:,\d+)?|\.\d{3},\d+)$/;
const AMBIGUOUS_DOT_VALUE = /^\+?(?!0+\.)(\d{1,3})\.(\d{3})$/;

export interface AmbiguousDotValue {
  decimal: number;
  thousands: number;
  decimalInput: string;
  thousandsInput: string;
}

function parsePlainConversionValue(raw: string): number | null {
  if (!/^\+?(?:\d+(?:[.,]\d*)?|[.,]\d+)(?:e[+-]?\d+)?$/i.test(raw)) return null;
  const number = Number(raw.replace(',', '.'));
  return Number.isFinite(number) && number > 0 ? number : null;
}

export function getAmbiguousDotValue(raw: string): AmbiguousDotValue | null {
  const match = AMBIGUOUS_DOT_VALUE.exec(raw.trim());
  if (!match) return null;
  const [, left, right] = match;
  const decimal = Number(`${left}.${right}`);
  const thousands = Number(`${left}${right}`);
  if (!Number.isFinite(decimal) || !Number.isFinite(thousands) || decimal <= 0) return null;
  return {
    decimal,
    thousands,
    decimalInput: `${Number(left)},${right}`,
    thousandsInput: String(thousands),
  };
}

export function parseConversionValue(raw: string): number | null {
  const trimmed = raw.trim();
  if (UNAMBIGUOUS_CHILEAN_THOUSANDS.test(trimmed)) {
    const number = Number(trimmed.replace(/\./g, '').replace(',', '.'));
    return Number.isFinite(number) && number > 0 ? number : null;
  }
  if (AMBIGUOUS_DOT_VALUE.test(trimmed)) return null;
  return parsePlainConversionValue(trimmed);
}

export function parseConversionRouteValue(raw: string): number | null {
  return parsePlainConversionValue(raw);
}

export function getShoeMatches(pair: ConversionPair, value: number, group: ShoeGroup) {
  return getShoeSizes(group).filter((row) => row[pair.from[1] as ShoeScale] === value);
}

export function conversionFactor(pair: ConversionPair, options: ConversionOptions = {}): number {
  let factor = pair.factor;
  if (pair.kind === 'density') factor *= GRAMS_PER_ML[options.ingredient ?? 'agua'];
  if (pair.kind === 'dpi') factor /= options.dpi ?? 96;
  return pair.reversed ? 1 / factor : factor;
}

export function convert(
  pair: ConversionPair,
  value: number,
  options: ConversionOptions = {},
): number | null {
  if (!Number.isFinite(value) || value < 0) return null;
  if (pair.kind === 'shoe') {
    const matches = getShoeMatches(pair, value, options.group ?? 'hombre');
    return matches.length === 1 ? matches[0][pair.to[1] as ShoeScale] : null;
  }
  const result = value * conversionFactor(pair, options);
  return Number.isFinite(result) ? result : null;
}

export function formatConversion(value: number): string {
  const scientific = Math.abs(value) >= 1e12 || (Math.abs(value) < 0.0001 && value !== 0);
  return new Intl.NumberFormat('es-CL', {
    maximumSignificantDigits: 9,
    notation: scientific ? 'scientific' : 'standard',
  }).format(value);
}

export function lowercaseFirstLetter(value: string): string {
  return value.charAt(0).toLowerCase() + value.slice(1);
}

export const CURATED_CONVERSIONS = CONVERSION_PAIRS.flatMap(({ slug, values }) =>
  values.map((value) => ({ par: slug, valor: String(value) })),
);

const prebuiltValues: ReadonlyArray<readonly [string, readonly number[]]> = [
  ['pulgadas-a-cm', [24, 27, 32, 40, 43, 50, 55, 65, 75, 85]],
  ['libras-a-kilos', [1, 10, 50, 100, 150, 200]],
  ['psi-a-bar', [30, 32, 35, 36, 40]],
  ['tazas-a-ml', [0.5, 1, 2]],
  ['ml-a-tazas', [100, 250, 500]],
  ['tallas-zapatos-usa-a-chile', [8, 10, 12]],
];

export const PREBUILT_CONVERSIONS = prebuiltValues.flatMap(([par, values]) =>
  values.map((value) => ({ par, valor: String(value) })),
);
