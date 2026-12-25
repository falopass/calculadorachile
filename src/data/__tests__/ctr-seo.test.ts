import { afterEach, describe, expect, it, vi } from 'vitest';
import { generateMetadata as blogMetadata } from '@/app/blog/[slug]/page';
import { generateMetadata as calculatorMetadata } from '@/app/calculadoras/[slug]/page';
import { getCurrentValues, type CurrentValues } from '@/lib/api/current-values';
import { generateMetadata as ufMetadata } from '@/app/uf/[segmento]/page';
import { generateMetadata as kinoMetadata } from '@/app/loterias/kino/page';
import { readLoteriasChile } from '@/lib/loterias/store';
import { getBecaBySlug } from '../becas-estado-2027';
import { SITE_NAME, SITE_URL } from '@/lib/site';
import { seoOverrides } from '../seo-overrides';
import { CALCULATOR_CATEGORIES } from '@/lib/calculatorCategories';
import { getCategoryClusterLinks } from '@/lib/seo/category-clusters';
import { calculators } from '../calculators';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { formatCLP, formatCLP2 } from '@/lib/formatters';
import {
  CONTRIBUCIONES_BIENES_RAICES,
  PESO_ARGENTINO,
  PESO_MEXICANO,
  REAL_BRASILENO,
  SOL_PERUANO,
} from '@/lib/values/constants';
import { calculateBoletaHonorarios } from '@/lib/calculations/boleta-honorarios';
import { calculateSueldoLiquido } from '@/lib/calculations/sueldo-liquido';
import { getQuickAnswer } from '../calculator-quick-answers';

vi.mock('@/app/uf/_lib/uf-vigente', () => ({
  ufVigente: async () => ({ valor: 40901.94, fecha: '2026-11-19', desfasado: true }),
}));
vi.mock('@/lib/loterias/store', () => ({ readLoteriasChile: vi.fn() }));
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
    ['calculadora-sueldo-part-time', /Sueldo part time en Chile \d{4}: calcula 20, 30 o tus horas/],
    ['calculadora-licencia-medica', /cuántos días me pagan/],
    ['calculadora-uf-clp', /^Calculadora UF a pesos chilenos y pesos a UF con tabla$/],
    ['calculadora-horas', /horas trabajadas/],
    ['calculadora-porcentaje', /porcentaje/],
    ['calculadora-cuenta-luz', /cuenta de luz/],
    ['calculadora-patente-comercial', /Patente comercial/],
    ['sueldo-minimo-2026-calcular-liquido', /Sueldo mínimo Chile 2026: \$553\.553 bruto y \$[\d.]+ líquido/],
    ['calculadora-iva', /Calculadora IVA Chile 2027: sacar, agregar o quitar 19%/],
    ['calculadora-utm-clp', /UTM \w+ 2026: \$[\d.]+ \| UTM a pesos/],
    ['calculadora-sueldo-liquido', /Sueldo líquido 2026: liquidación \$750\.000→\$[\d.]+/],
    ['calculadora-renta-liquida', /Renta Líquida Imponible vs sueldo líquido/],
    ['calculadora-ppm', /Calculadora PPM Chile 2026–2027: tasas y F29/],
    ['calculadora-horas-extra', /Calculadora horas extra: monto total 50%\/100%/],
    ['calculadora-factor-hora-extra', /Factor hora extra 40, 42, 44 y 45 h: tabla DT/],
    ['calculadora-contribuciones', /Contribuciones 2027: calcula cuánto pagas por tu casa/],
    ['horas-extra-jornada-42-horas-chile-2026', /Ley 40 y 42 horas: normativa de horas extra/],
    ['calculadora-vacaciones-proporcionales', /6 meses = 7,5 días/],
    ['calculadora-gratificacion-legal', /Tope de gratificación/],
    ['revision-tecnica-chile-2026-calendario-patente', /Calendario revisión técnica 2026–2027 por dígito de patente/],
    ['calculadora-seguro-cesantia', /Simulador seguro de cesantía AFC 2027: primer giro 70%/],
    ['calculadora-ipc', /Calculadora IPC Chile: reajusta montos con datos del INE/],
    ['calculadora-promedio-notas', /Calcular promedio de notas en Chile, ramo por ramo/],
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
    if (['calculadora-licencia-medica', 'calculadora-uf-clp', 'calculadora-promedio-notas', 'calculadora-horas',
      'calculadora-porcentaje', 'calculadora-cuenta-luz', 'calculadora-patente-comercial'].includes(slug)) {
      expect(title?.length).toBeGreaterThanOrEqual(50);
      expect(metadata.description?.length).toBeGreaterThanOrEqual(135);
    }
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
    expect(guiaSueldo.seoTitle).toMatch(/Liquidación de sueldo/i);
    // R2: 58 caracteres — buildPageMetadata lo emite absolute (sin sufijo de marca).
    expect(guiaSueldo.seoTitle.length).toBeLessThanOrEqual(60);
    expect(guiaSueldo.seoDescription.length).toBeGreaterThanOrEqual(80);
    expect(guiaSueldo.seoDescription.length).toBeLessThanOrEqual(155);

    const guiaAfp = seoOverrides['afp-mas-barata-comisiones-chile'];
    expect(guiaAfp.seoTitle).toMatch(/cambiarse de AFP/i);
    expect(guiaAfp.seoTitle.length + ` | ${SITE_NAME}`.length).toBeLessThanOrEqual(60);
    expect(guiaAfp.seoDescription.length).toBeGreaterThanOrEqual(80);
    expect(guiaAfp.seoDescription.length).toBeLessThanOrEqual(155);
  });
});

describe('consultas con muchas impresiones y pocos clics', () => {
  it.each([10, 30, 50, 100, 200, 2000])('fecha el equivalente de %i UF aunque sea de respaldo', async (monto) => {
    const segmento = `${monto}-uf-a-pesos`;
    const meta = await ufMetadata({ params: Promise.resolve({ segmento }) });
    const total = formatCLP(Math.round(monto * 40901.94));
    expect(meta.title).toEqual({
      absolute: `${monto.toLocaleString('es-CL')} UF a pesos chilenos: ${total} al 19-11-2026`,
    });
    expect(meta.description).toContain(`${total} con la UF del 19-11-2026`);
    expect(meta.description?.length).toBeGreaterThanOrEqual(135);
    expect(meta.description?.length).toBeLessThanOrEqual(155);
    expect(meta.alternates?.canonical).toBe(`${SITE_URL}/uf/${segmento}`);
  });

  it.each([
    ['2026-12-24T15:00:00Z', 'Resultados Kino 3322 del 23 de diciembre: revisa tu cartón'],
    ['2027-01-05T15:00:00Z', 'Resultados del Kino: revisa tu cartón y los premios'],
  ])('Kino lleva el último sorteo al título solo si está al día (%s)', async (ahora, title) => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(ahora));
    vi.mocked(readLoteriasChile).mockResolvedValue({
      respaldo: false,
      documento: {
        version: 1,
        generadoEn: '2026-12-24T03:00:00Z',
        loto: [],
        kino: [{ numero: 3322, fecha: '2026-12-23', numeros: [2, 3, 4, 5, 6, 8, 10, 12, 13, 14, 15, 17, 20, 25] }],
      },
    });
    const kino = await kinoMetadata();
    expect(kino.title).toEqual({ absolute: title });
    expect(kino.description).not.toMatch(/en vivo/i);
    expect(kino.description?.length).toBeGreaterThanOrEqual(135);
    expect(kino.description?.length).toBeLessThanOrEqual(155);
    expect(kino.alternates?.canonical).toBe(`${SITE_URL}/loterias/kino`);
  });

  it('la BPR distingue postulación en media y renovación en superior', () => {
    const beca = getBecaBySlug('beca-presidente-de-la-republica')!;
    expect(beca.seoTitle.length).toBeLessThanOrEqual(60);
    expect(beca.seoDescription.length).toBeGreaterThanOrEqual(135);
    expect(beca.seoDescription.length).toBeLessThanOrEqual(155);
    expect(beca.respuestaDirecta).toContain('En educación superior solo puedes renovar');
  });
});

describe('metadata de indicadores en vivo', () => {
  it.each([
    ['2026-11-19T03:00:00Z', '19-11-2026'],
    ['2026-11-19T02:59:59Z', '18-11-2026'],
  ])('UF observada a las %s se etiqueta según el día de Santiago', async (date, fecha) => {
    vi.setSystemTime(new Date('2026-11-19T03:05:00Z'));
    vi.mocked(getCurrentValues).mockResolvedValue(indicatorValues(date));
    const slug = 'calculadora-uf-clp';

    const metadata = await calculatorMetadata({ params: Promise.resolve({ slug }) });

    // Piloto CTR 2026-12: title estático; la cifra y su fecha van en la meta.
    expect(metadata.title).toEqual({
      absolute: 'Calculadora UF a pesos chilenos y pesos a UF con tabla',
    });
    expect(metadata.description).toContain(`1 UF a pesos chilenos (${fecha})`);
    expect(metadata.description).toContain('$40.901,94');
    expect(metadata.description?.length).toBeGreaterThanOrEqual(135);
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

describe('metadata CTR Bonus Ronda 2 (diciembre 2026)', () => {
  // Congelado en diciembre 2026: honorarios en modo dual 2026-2027 y observaciones
  // BCCh del snapshot siempre «frescas» (la fecha congelada queda antes o dentro de
  // los 3 días hábiles desde la observación, incluso cuando el snapshot se actualiza).
  const FECHA_R2 = '2026-12-13T15:00:00Z';

  it.each([
    ['peso-mexicano-a-peso-chileno', /^Pesos mexicanos a chilenos: conversor de MXN a CLP$/],
    ['peso-argentino-a-chileno', /Peso argentino a peso chileno: 1 ARS = \$[\d.]+,\d{2}/],
    ['real-brasileno-a-peso-chileno', /Real brasileño a peso chileno: 1 BRL = \$[\d.]+,\d{2}/],
    ['sol-peruano-a-peso-chileno', /Sol peruano a peso chileno: 1 PEN = \$[\d.]+,\d{2}/],
    ['calculadora-boleta-honorarios', /Boleta de honorarios 2026-2027: retención 15,25% y 16%/],
    ['calculadora-finiquito', /Calculadora finiquito 2026: indemnización y vacaciones/],
  ] as const)('calculadora %s lleva la respuesta de la query en el title', async (slug, intent) => {
    vi.setSystemTime(new Date(FECHA_R2));
    vi.mocked(getCurrentValues).mockRejectedValue(new Error('Sin conexión a indicadores'));
    const metadata = await calculatorMetadata({ params: Promise.resolve({ slug }) });
    const title =
      typeof metadata.title === 'object' && metadata.title && 'absolute' in metadata.title
        ? metadata.title.absolute
        : `${metadata.title} | ${SITE_NAME}`;

    expect(title).toMatch(intent);
    expect(title?.length).toBeLessThanOrEqual(60);
    expect(metadata.description?.length).toBeGreaterThanOrEqual(135);
    expect(metadata.description?.length).toBeLessThanOrEqual(155);
    expect(metadata.alternates?.canonical).toBe(`${SITE_URL}/calculadoras/${slug}`);
    expect(metadata.robots).toMatchObject({ index: true, follow: true });
    const og = seoOverrides[slug].ogDescription;
    if (og) expect(og.length).toBeLessThanOrEqual(120);
  });

  it.each([
    [
      'fuas-2027-postulacion-gratuidad-becas-octubre-2026',
      /FUAS 2027: cuándo salen los resultados y cómo apelar/,
    ],
  ] as const)('blog %s lleva la respuesta de la query en el title', async (slug, intent) => {
    vi.setSystemTime(new Date(FECHA_R2));
    const metadata = await blogMetadata({ params: Promise.resolve({ slug }) });
    const title =
      typeof metadata.title === 'object' && metadata.title && 'absolute' in metadata.title
        ? metadata.title.absolute
        : `${metadata.title} | ${SITE_NAME}`;

    expect(title).toMatch(intent);
    expect(title?.length).toBeLessThanOrEqual(60);
    expect(metadata.description?.length).toBeGreaterThanOrEqual(135);
    expect(metadata.description?.length).toBeLessThanOrEqual(155);
    expect(metadata.alternates?.canonical).toBe(`${SITE_URL}/blog/${slug}`);
    expect(metadata.robots).toMatchObject({ index: true, follow: true });
  });

  it.each([
    ['admision-escolar-2027-sae', /Admisión escolar 2027 SAE: matrícula 9 al 22 de diciembre/],
    ['festival-vina-2027', /Festival de Viña 2027: parrilla día por día \(22–27 feb\)/],
    ['como-pagar-cotizaciones-previred', /Previred: pago de cotizaciones paso a paso y plazos/],
    ['sueldo-liquido-chile', /Liquidación de sueldo en Chile: total haberes y descuentos/],
  ] as const)('guía %s conserva canonical y longitudes CTR', (slug, intent) => {
    const override = seoOverrides[slug];
    expect(override).toBeDefined();
    expect(override.seoTitle).toMatch(intent);
    expect(override.seoTitle.length).toBeLessThanOrEqual(60);
    expect(override.seoDescription.length).toBeGreaterThanOrEqual(135);
    expect(override.seoDescription.length).toBeLessThanOrEqual(155);
    const metadata = buildPageMetadata({
      path: `/guias/${slug}`,
      title: override.seoTitle,
      description: override.seoDescription,
    });
    expect(metadata.alternates?.canonical).toBe(`${SITE_URL}/guias/${slug}`);
    const og = override.ogDescription;
    if (og) expect(og.length).toBeLessThanOrEqual(120);
  });

  it('divisas derivan la tasa del snapshot BCCh, nunca escrita a mano', () => {
    vi.setSystemTime(new Date(FECHA_R2));
    // Piloto CTR 2026-12: el title de MXN es estático; la tasa queda en la meta.
    const mxn = seoOverrides['peso-mexicano-a-peso-chileno'];
    expect(mxn.seoTitle).toBe('Pesos mexicanos a chilenos: conversor de MXN a CLP');
    expect(mxn.seoDescription).toContain(formatCLP(Math.round(100 * PESO_MEXICANO.valor)));
    expect(mxn.seoDescription).toContain('tipo de cambio nominal del Banco Central');
    expect(mxn.seoTitle.toLowerCase()).not.toContain('hoy');

    const ars = seoOverrides['peso-argentino-a-chileno'];
    expect(ars.seoTitle).toContain(formatCLP2(PESO_ARGENTINO.valor));
    expect(ars.seoDescription).toContain(formatCLP(Math.round(100 * PESO_ARGENTINO.valor)));
    expect(ars.seoTitle.toLowerCase()).not.toContain('hoy');

    const brl = seoOverrides['real-brasileno-a-peso-chileno'];
    expect(brl.seoTitle).toContain(formatCLP2(REAL_BRASILENO.valor));
    const pen = seoOverrides['sol-peruano-a-peso-chileno'];
    expect(pen.seoTitle).toContain(formatCLP2(SOL_PERUANO.valor));
  });

  it('boleta honorarios deriva la retención de $100.000 del motor de cálculo', () => {
    vi.setSystemTime(new Date(FECHA_R2));
    const override = seoOverrides['calculadora-boleta-honorarios'];
    const ret2026 = calculateBoletaHonorarios({ montoBruto: 100_000, ano: 2026 }).retencion;
    const ret2027 = calculateBoletaHonorarios({ montoBruto: 100_000, ano: 2027 }).retencion;
    expect(override.seoDescription).toContain(formatCLP(ret2026));
    expect(override.seoDescription).toContain(formatCLP(ret2027));
    expect(ret2026).toBe(15_250);
    expect(ret2027).toBe(16_000);
  });

  it('contribuciones lleva la exención habitacional vigente y las 4 cuotas', () => {
    const override = seoOverrides['calculadora-contribuciones'];
    expect(override.seoDescription).toContain(
      formatCLP(CONTRIBUCIONES_BIENES_RAICES.exencionHabitacional),
    );
    expect(override.seoDescription).toContain('4 cuotas');
    expect(override.seoTitle).toContain('Contribuciones 2027');
  });

  it('sueldo líquido nombra la liquidación y deriva el ejemplo del motor', () => {
    const override = seoOverrides['calculadora-sueldo-liquido'];
    const esperado = formatCLP(
      calculateSueldoLiquido({
        sueldoBruto: 750_000,
        afp: 'habitat',
        saludTipo: 'fonasa',
        contratoIndefinido: true,
      }).liquido,
    );
    expect(override.seoTitle).toContain('liquidación');
    expect(override.seoTitle).toContain(esperado);
    expect(override.seoDescription).toContain(esperado);
  });

  it('la respuesta rápida de divisas abre con la cifra y su fecha cuando está fresca', () => {
    vi.setSystemTime(new Date(FECHA_R2));
    const qa = getQuickAnswer('peso-mexicano-clp', { uf: 41_000, utm: 72_000 });
    expect(qa).not.toBeNull();
    expect(qa!.lead).toContain(`1 MXN = ${formatCLP2(PESO_MEXICANO.valor)}`);
    expect(qa!.lead).toContain('referencial');
    expect(qa!.lead).toContain('comisión');
  });
});

describe('metadata SEO Ronda 6 (ola 4, segundo bloque GSC)', () => {
  it.each([
    ['calculadora-costo-notaria', /Costos de notaría en Chile 2027/],
    ['calculadora-fechas', /días entre fechas/],
    ['calculadora-valor-hora-trabajo', /¿Cuánto vale la hora y el día de trabajo en Chile\? \d{4}/],
    ['calculadora-costo-viaje', /Costo de viaje en auto ida y vuelta: bencina y peajes \d{4}/],
    ['calculadora-credito-automotriz', /Simulador de crédito automotriz 2027/],
    ['calculadora-nota-para-aprobar', /Qué nota necesito en el examen para aprobar con 4,0/],
    ['calculadora-gratificacion-legal', /Tope de gratificación legal \d{4}/],
    ['calculadora-vacaciones-proporcionales', /Vacaciones proporcionales Chile: 6 meses = 7,5 días/],
    ['calculadora-asignacion-familiar', /Asignación familiar 2026 Chile: hasta \$22\.601\/carga/],
    ['calculadora-reajuste-arriendo', /Reajuste de arriendo Chile 2027/],
    ['calculadora-pension-alimenticia', /Pensión alimenticia Chile 2026/],
  ] as const)('calculadora %s cumple longitudes CTR (50–60 / 135–155 / OG ≤ 120)', async (slug, intent) => {
    vi.setSystemTime(new Date('2026-12-13T15:00:00Z'));
    vi.mocked(getCurrentValues).mockRejectedValue(new Error('Sin conexión a indicadores'));
    const metadata = await calculatorMetadata({ params: Promise.resolve({ slug }) });
    const title =
      typeof metadata.title === 'object' && metadata.title && 'absolute' in metadata.title
        ? metadata.title.absolute
        : `${metadata.title} | ${SITE_NAME}`;

    expect(title).toMatch(intent);
    expect(title?.length).toBeGreaterThanOrEqual(50);
    expect(title?.length).toBeLessThanOrEqual(60);
    expect(metadata.description).toBe(seoOverrides[slug].seoDescription);
    expect(metadata.description?.length).toBeGreaterThanOrEqual(135);
    expect(metadata.description?.length).toBeLessThanOrEqual(155);
    expect(metadata.alternates?.canonical).toBe(`${SITE_URL}/calculadoras/${slug}`);
    expect(metadata.robots).toMatchObject({ index: true, follow: true });
    expect(seoOverrides[slug].ogDescription!.length).toBeLessThanOrEqual(120);
  });

  it('guía hogar-servicios-basicos-chile cumple longitudes CTR y canonical', () => {
    const override = seoOverrides['hogar-servicios-basicos-chile'];
    expect(override.seoTitle).toMatch(/Servicios básicos en Chile 2027/);
    expect(override.seoTitle.length).toBeGreaterThanOrEqual(50);
    expect(override.seoTitle.length).toBeLessThanOrEqual(60);
    expect(override.seoDescription.length).toBeGreaterThanOrEqual(135);
    expect(override.seoDescription.length).toBeLessThanOrEqual(155);
    expect(override.ogDescription!.length).toBeLessThanOrEqual(120);
    const metadata = buildPageMetadata({
      path: '/guias/hogar-servicios-basicos-chile',
      title: override.seoTitle,
      description: override.seoDescription,
      ogDescription: override.ogDescription,
    });
    expect(metadata.alternates?.canonical).toBe(`${SITE_URL}/guias/hogar-servicios-basicos-chile`);
  });
});
