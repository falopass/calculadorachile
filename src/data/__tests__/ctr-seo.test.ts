import { afterEach, describe, expect, it, vi } from 'vitest';
import { generateMetadata as blogMetadata } from '@/app/blog/[slug]/page';
import { generateMetadata as calculatorMetadata } from '@/app/calculadoras/[slug]/page';
import { getCurrentValues, type CurrentValues } from '@/lib/api/current-values';
import { SITE_NAME, SITE_URL } from '@/lib/site';
import { seoOverrides } from '../seo-overrides';
import { CALCULATOR_CATEGORIES } from '@/lib/calculatorCategories';
import { getCategoryClusterLinks } from '@/lib/seo/category-clusters';
import { calculators } from '../calculators';

vi.mock('@/lib/api/current-values', () => ({ getCurrentValues: vi.fn() }));
vi.mock('@/app/calculadoras/[slug]/CalculatorPageClient', () => ({ default: () => null }));
vi.mock('@/components/calculator/EmbeddedCalculator', () => ({ default: () => null }));

afterEach(() => {
  vi.mocked(getCurrentValues).mockReset();
  vi.useRealTimers();
});

function indicatorValues(date: string): CurrentValues {
  return {
    values: {
      uf: 40901.94,
      utm: 72440,
      dolar: { observado: 0, venta: 0 },
      euro: 0,
      updatedAt: date,
      source: 'bcentral',
      freshness: {
        uf: 'bcentral',
        utm: 'bcentral',
        dolarObservado: 'fallback',
        dolarVenta: 'fallback',
        euro: 'fallback',
      },
    },
    dates: { uf: date, utm: date },
    indicatorSources: { uf: 'bcentral', utm: 'bcentral', dolar: 'fallback' },
  };
}

describe('metadata de páginas con alta impresión y bajo CTR', () => {
  it.each([
    ['calculadora-sueldo-part-time', /Sueldo part time 2026: 20 h = \$[\d.]+ y 30 h = \$[\d.]+/],
    ['calculadora-licencia-medica', /cuántos días me pagan/],
    ['calculadora-uf-clp', /Convertidor UF a pesos: valor UF Chile hoy/],
    ['sueldo-minimo-2026-calcular-liquido', /Sueldo mínimo Chile 2026: \$553\.553 bruto y \$[\d.]+ líquido/],
    ['calculadora-iva', /Calculadora IVA Chile 2026: sacar, agregar o quitar 19%/],
    ['calculadora-utm-clp', /UTM \w+ 2026: \$[\d.]+ \| UTM a pesos/],
    ['calculadora-sueldo-liquido', /Calculadora sueldo líquido: \$750\.000→/],
    ['calculadora-renta-liquida', /Renta Líquida Imponible vs sueldo líquido/],
    ['calculadora-ppm', /Calculadora PPM Chile 2026–2027: tasas y F29/],
    ['calculadora-horas-extra', /Calculadora horas extra: monto total 50%\/100%/],
    ['calculadora-factor-hora-extra', /Factor hora extra 40, 42, 44 y 45 h: tabla DT/],
    ['calculadora-contribuciones', /Contribuciones 2026–2027: avalúo SII y cuotas/],
    ['horas-extra-jornada-42-horas-chile-2026', /Ley 40 y 42 horas: normativa de horas extra/],
    ['calculadora-vacaciones-proporcionales', /6 meses = 7,5 días/],
    ['calculadora-gratificacion-legal', /Tope de gratificación/],
    ['revision-tecnica-chile-2026-calendario-patente', /calendario por patente/],
    ['calculadora-seguro-cesantia', /Simulador seguro de cesantía AFC 2026: primer giro 70%/],
    ['calculadora-ipc', /Calculadora IPC Chile: reajusta montos con datos del INE/],
    ['calculadora-promedio-notas', /Calcular promedio de notas: simple, ponderado y 4,0/],
    ['todo-sobre-uf-chile', /UF en Chile: qué es, cómo se reajusta y cómo pasarla a pesos/],
    ['como-cobrar-seguro-cesantia-afc-2026', /Cobrar seguro de cesantía AFC 2026/],
    ['calculadora-asignacion-familiar', /hasta \$22\.601\/carga/],
    ['calculadora-comparador-afp', /AFP más barata/],
  ] as const)('%s conserva su canonical e indexación', async (slug, intent) => {
    vi.setSystemTime(new Date('2026-11-19T12:00:00Z'));
    const isCalculator = slug.startsWith('calculadora-');
    vi.mocked(getCurrentValues).mockRejectedValue(new Error('Sin conexión a indicadores'));
    const metadata = await (isCalculator ? calculatorMetadata : blogMetadata)({
      params: Promise.resolve({ slug }),
    });
    const title =
      typeof metadata.title === 'object' && metadata.title && 'absolute' in metadata.title
        ? metadata.title.absolute
        : `${metadata.title} | ${SITE_NAME}`;

    expect(title).toMatch(intent);
    expect(title?.length).toBeLessThanOrEqual(60);
    if (slug === 'calculadora-utm-clp') {
      expect(metadata.description).toContain('1 UTM en');
    } else {
      expect(metadata.description).toBe(seoOverrides[slug].seoDescription);
    }
    expect(metadata.description?.length).toBeGreaterThanOrEqual(80);
    expect(metadata.description?.length).toBeLessThanOrEqual(155);
    expect(metadata.alternates?.canonical).toBe(
      `${SITE_URL}/${isCalculator ? 'calculadoras' : 'blog'}/${slug}`,
    );
    expect(metadata.robots).toMatchObject({ index: true, follow: true });
  });

  it('validador-rut usa el override de CTR y conserva canonical', async () => {
    vi.mocked(getCurrentValues).mockRejectedValue(new Error('Sin conexión a indicadores'));
    const metadata = await calculatorMetadata({ params: Promise.resolve({ slug: 'validador-rut' }) });
    expect(metadata.title).toEqual({
      absolute: 'Validar RUT y calcular dígito verificador (módulo 11)',
    });
    expect(metadata.description).toBe(seoOverrides['validador-rut'].seoDescription);
    expect(metadata.openGraph?.description).toBe(seoOverrides['validador-rut'].ogDescription);
    expect(metadata.alternates?.canonical).toBe(`${SITE_URL}/calculadoras/validador-rut`);
  });

  it('calculadora-ipc informa el IPC 12 meses calculado desde la serie INE', () => {
    const desc = seoOverrides['calculadora-ipc'].seoDescription;
    expect(desc).toMatch(/IPC 12 meses a [a-z]+ \d{4}: \d+,\d%/);
    expect(desc.length).toBeLessThanOrEqual(155);
  });

  it('todo og:description declarado en seoOverrides mide ≤ 120 caracteres', () => {
    vi.setSystemTime(new Date('2026-12-13T12:00:00Z'));
    const conOg = Object.entries(seoOverrides).filter(([, o]) => o.ogDescription);
    expect(conOg.length).toBeGreaterThanOrEqual(10);
    for (const [slug, o] of conOg) {
      expect(o.ogDescription!.length, slug).toBeLessThanOrEqual(120);
      expect(o.seoTitle.length, slug).toBeLessThanOrEqual(60);
      expect(o.seoDescription.length, slug).toBeLessThanOrEqual(155);
    }
  });

  it('seoOverrides de calculadora-pgu, sueldo-liquido-chile y afp-mas-barata-comisiones-chile están al día', () => {
    const pgu = seoOverrides['calculadora-pgu'];
    expect(pgu.seoTitle).toContain('$231.732');
    expect(pgu.seoTitle).toContain('$250.275');
    expect(pgu.seoDescription).not.toContain('214.296');
    expect(pgu.seoDescription.length).toBeGreaterThanOrEqual(80);
    expect(pgu.seoDescription.length).toBeLessThanOrEqual(155);

    const contrib = seoOverrides['calculadora-contribuciones'];
    expect(contrib.seoDescription).not.toMatch(/cuota de noviembre/i);

    const guiaSueldo = seoOverrides['sueldo-liquido-chile'];
    expect(guiaSueldo.seoTitle).toMatch(/Total haberes/i);
    expect(guiaSueldo.seoTitle.length + ` | ${SITE_NAME}`.length).toBeLessThanOrEqual(60);
    expect(guiaSueldo.seoDescription.length).toBeGreaterThanOrEqual(80);
    expect(guiaSueldo.seoDescription.length).toBeLessThanOrEqual(155);

    const guiaAfp = seoOverrides['afp-mas-barata-comisiones-chile'];
    expect(guiaAfp.seoTitle).toMatch(/cambiarse de AFP/i);
    expect(guiaAfp.seoTitle.length + ` | ${SITE_NAME}`.length).toBeLessThanOrEqual(60);
    expect(guiaAfp.seoDescription.length).toBeGreaterThanOrEqual(80);
    expect(guiaAfp.seoDescription.length).toBeLessThanOrEqual(155);
  });
});

describe('metadata de indicadores en vivo', () => {
  it.each([
    ['2026-11-19T03:00:00Z', 'Valor UF hoy: $40.901,94 (19-11-2026) | 1 UF a pesos'],
    ['2026-11-19T02:59:59Z', 'Valor UF: $40.901,94 (18-11-2026) | 1 UF a pesos'],
  ])('UF observada a las %s se etiqueta según el día de Santiago', async (date, title) => {
    vi.setSystemTime(new Date('2026-11-19T03:05:00Z'));
    vi.mocked(getCurrentValues).mockResolvedValue(indicatorValues(date));
    const slug = 'calculadora-uf-clp';

    const metadata = await calculatorMetadata({ params: Promise.resolve({ slug }) });

    expect(metadata.title).toEqual({ absolute: title });
    expect(metadata.description).toContain('1 UF a pesos chilenos');
    expect(metadata.description).toContain('$40.901,94');
    expect(metadata.description?.length).toBeLessThanOrEqual(155);
  });

  it('UTM cambia de noviembre a diciembre al entrar diciembre en Santiago', async () => {
    vi.setSystemTime(new Date('2026-12-01T02:59:59Z'));
    vi.mocked(getCurrentValues).mockResolvedValue(indicatorValues('2026-11-01T12:00:00Z'));
    const slug = 'calculadora-utm-clp';
    const params = Promise.resolve({ slug });

    const november = await calculatorMetadata({ params });
    expect(november.title).toBe('UTM noviembre 2026: $72.440 | UTM a pesos');
    expect(november.description).toContain('1 UTM en noviembre 2026: $72.440 (SII).');
    expect(november.description).toContain('1,5 UTM = $108.660');
    expect(november.description).toContain('10 UTM = $724.400');
    expect(november.description).toContain('Diciembre: $72.802.');
    expect(november.description?.length).toBeLessThanOrEqual(155);

    vi.setSystemTime(new Date('2026-12-01T03:00:00Z'));
    const december = await calculatorMetadata({ params });
    expect(december.title).toBe('UTM diciembre 2026: $72.802 | UTM a pesos');
    expect(december.description).toContain('1 UTM en diciembre 2026: $72.802 (SII).');
    expect(december.description?.length).toBeLessThanOrEqual(155);
  });
});

describe('descanibalización /categoria/conversiones y visibilidad /widget', () => {
  it('conversiones funciona como hub limpio sin competir por "UTM a pesos" ni "UF a CLP"', () => {
    const conv = CALCULATOR_CATEGORIES.conversiones;
    expect(conv.description).not.toMatch(/UTM a (CLP|pesos)|UF a (CLP|pesos)/i);
    expect(conv.keywords.join(' ')).not.toMatch(/UTM a pesos|UF a pesos/i);
  });

  it.each(['uf-clp', 'utm-clp', 'conversor-divisas'])(
    '%s incluye enlace interno al activo /widget en sus enlaces de clúster',
    (id) => {
      const calc = calculators.find((c) => c.id === id)!;
      const links = getCategoryClusterLinks(calc);
      expect(links.some((link) => link.href === '/widget')).toBe(true);
    },
  );
});
