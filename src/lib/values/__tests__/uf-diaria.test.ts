import { describe, expect, it } from 'vitest';
import uf2026 from '../uf-diaria-2026.json';
import uf2027 from '../uf-diaria-2027.json';
import type { CurrentValues } from '@/lib/api/current-values';
import {
  buildValuesCacheHeaders,
  fechaHoySantiago,
  getUfDiariaOficial,
  getUfMananaOficial,
  isStoredValuesFreshForSantiago,
  reconciliarUfDelDia,
  segundosHastaMedianocheSantiago,
  sumarDiasISO,
} from '../uf-diaria';

function makeCurrentValues(overrides: {
  uf: number;
  ufFecha: string;
  updatedAt: string;
  source?: 'cmf' | 'bcentral' | 'mindicador' | 'fallback';
  allFallback?: boolean;
}): CurrentValues {
  const source = overrides.source ?? 'bcentral';
  return {
    values: {
      uf: overrides.uf,
      utm: 72802,
      dolar: { observado: 1034.97, venta: 1041.7 },
      euro: 1125.21,
      updatedAt: overrides.updatedAt,
      ufFecha: overrides.ufFecha,
      source,
      freshness: {
        uf: source,
        utm: source,
        dolarObservado: source,
        dolarVenta: source,
        euro: source,
      },
      health: {
        snapshotAsOf: '2026-12-01T02:50:08.616Z',
        snapshotAgeHours: 24,
        stale: false,
        allFallback: overrides.allFallback ?? source === 'fallback',
        alert: false,
      },
    },
    dates: {
      uf: `${overrides.ufFecha}T12:00:00.000Z`,
      utm: '2026-12-01T12:00:00.000Z',
      dolar: `${overrides.ufFecha}T12:00:00.000Z`,
    },
    indicatorSources: {
      uf: source,
      utm: source,
      dolar: source,
    },
  };
}

describe('uf-diaria y frescura America/Santiago', () => {
  it('resuelve el día calendario según America/Santiago y no UTC', () => {
    // 2026-12-03 02:59:59Z = 2026-12-02 23:59:59 en Chile (UTC-3 verano)
    expect(fechaHoySantiago(new Date('2026-12-03T02:59:59.000Z'))).toBe('2026-12-02');
    // 2026-12-03 03:00:00Z = 2026-12-03 00:00:00 en Chile
    expect(fechaHoySantiago(new Date('2026-12-03T03:00:00.000Z'))).toBe('2026-12-03');
    expect(sumarDiasISO('2026-12-03', 1)).toBe('2026-12-04');
  });

  it('entrega UF oficial de hoy y de mañana desde la serie publicada sin inventar fechas', () => {
    expect(getUfDiariaOficial('2026-12-03')).toEqual({ fecha: '2026-12-03', valor: 41460.56 });

    const manana = getUfMananaOficial('2026-12-03', 41460.56);
    expect(manana).toEqual({
      fecha: '2026-12-04',
      valor: 41467.45,
      variacionCLP: 6.89,
      variacionPct: 0.02,
    });

    // El SII ya publicó el 10 de diciembre. El límite cambia al ampliar la serie.
    expect(getUfMananaOficial('2026-12-09')).toMatchObject({
      fecha: '2026-12-10',
      valor: 41509.95,
    });
    const ultima = [...uf2026.serie, ...uf2027.serie].map(({ fecha }) => fecha).sort().at(-1)!;
    expect(getUfDiariaOficial(ultima)).not.toBeNull();
    expect(getUfMananaOficial(ultima)).toBeNull();
    expect(getUfDiariaOficial(sumarDiasISO(ultima, 1))).toBeNull();
  });

  it('rechaza store R2 del 2-dic cuando ya es 3-dic en America/Santiago (evita desfase de 24 h)', () => {
    // 3-dic 00:05 Santiago (03:05Z): el cron de las 22:00 UTC del 2-dic tiene solo 5 h,
    // pero su UF corresponde al 2-dic ($41.453,67) y NO al 3-dic ($41.460,56).
    const now = new Date('2026-12-03T03:05:00.000Z');
    const storeAyer = makeCurrentValues({
      uf: 41453.67,
      ufFecha: '2026-12-02',
      updatedAt: '2026-12-02T22:00:00.000Z',
    });

    expect(isStoredValuesFreshForSantiago(storeAyer, now)).toBe(false);
  });

  it('acepta store R2 del mismo día en America/Santiago con menos de 6 horas', () => {
    const now = new Date('2026-12-03T15:00:00.000Z'); // 12:00 Santiago
    const storeHoy = makeCurrentValues({
      uf: 41460.56,
      ufFecha: '2026-12-03',
      updatedAt: '2026-12-03T11:00:00.000Z', // 08:00 Santiago (4 h atrás)
    });

    expect(isStoredValuesFreshForSantiago(storeHoy, now)).toBe(true);
  });

  it('concilia una UF rezagada del 2-dic con el valor oficial del 3-dic ($41.460,56)', () => {
    const now = new Date('2026-12-03T13:00:00.000Z');
    const rezagado = makeCurrentValues({
      uf: 41453.67,
      ufFecha: '2026-12-02',
      updatedAt: '2026-12-03T13:00:00.000Z',
      source: 'mindicador',
    });

    const conciliado = reconciliarUfDelDia(rezagado, now);
    expect(conciliado.values.uf).toBe(41460.56);
    expect(conciliado.values.ufFecha).toBe('2026-12-03');
    expect(conciliado.indicatorSources.uf).toBe('bcentral');
    expect(conciliado.dates.uf).toBe('2026-12-03T12:00:00.000Z');
  });

  it('con onlyIfFallback solo reemplaza cuando la UF vino del respaldo estático', () => {
    const now = new Date('2026-12-03T13:00:00.000Z');
    const vivoAyer = makeCurrentValues({
      uf: 41453.67,
      ufFecha: '2026-12-02',
      updatedAt: '2026-12-03T13:00:00.000Z',
      source: 'bcentral',
    });
    expect(reconciliarUfDelDia(vivoAyer, now, { onlyIfFallback: true }).values.uf).toBe(41453.67);

    const fallback = makeCurrentValues({
      uf: 41446.78,
      ufFecha: '2026-12-01',
      updatedAt: '2026-12-03T13:00:00.000Z',
      source: 'fallback',
    });
    const fixed = reconciliarUfDelDia(fallback, now, { onlyIfFallback: true });
    expect(fixed.values.uf).toBe(41460.56);
    expect(fixed.values.ufFecha).toBe('2026-12-03');
  });

  it('acota Cache-Control y CDN-Cache-Control a medianoche de Santiago sin SWR de 24 h', () => {
    // 12:00 Santiago (15:00Z): TTL máximo 900 s y SWR máximo 300 s
    const mediodia = new Date('2026-12-03T15:00:00.000Z');
    const headersMediodia = buildValuesCacheHeaders(false, mediodia);
    expect(headersMediodia['Cache-Control']).toBe('public, s-maxage=900, stale-while-revalidate=300');
    expect(headersMediodia['CDN-Cache-Control']).toBe('public, s-maxage=900, stale-while-revalidate=300');

    // 23:55 Santiago (02:55Z del día siguiente UTC): faltan exactamente 300 s para medianoche Chile
    const casiMedianoche = new Date('2026-12-03T02:55:00.000Z');
    expect(segundosHastaMedianocheSantiago(casiMedianoche)).toBe(300);
    const headersCasiMedianoche = buildValuesCacheHeaders(false, casiMedianoche);
    expect(headersCasiMedianoche['Cache-Control']).toBe('public, s-maxage=300');
    expect(headersCasiMedianoche['CDN-Cache-Control']).toBe('public, s-maxage=300');
  });

  it('renderiza SSR UfConversionTable con 1/10/30/100 UF, tabla rápida y UF de mañana sin inventar datos', async () => {
    const React = await import('react');
    const { renderToStaticMarkup } = await import('react-dom/server');
    const { default: UfConversionTable } = await import(
      '@/components/calculator/UfConversionTable'
    );

    const htmlConManana = renderToStaticMarkup(
      React.createElement(UfConversionTable, {
        ufValue: 41460.56,
        ufFechaISO: '2026-12-03',
        sourceLabel: 'Banco Central de Chile',
        tomorrow: getUfMananaOficial('2026-12-03', 41460.56),
      }),
    );

    expect(htmlConManana).toContain('Valor UF de mañana (04-12-2026): $41.467,45');
    expect(htmlConManana).toContain('1 UF a pesos chilenos');
    expect(htmlConManana).toContain('10 UF a pesos chilenos');
    expect(htmlConManana).toContain('30 UF a pesos chilenos');
    expect(htmlConManana).toContain('100 UF a pesos chilenos');
    expect(htmlConManana).toContain('3.000 UF');
    expect(htmlConManana).toContain('$41.460,56');
    expect(htmlConManana).toContain('$4.146.056');

    const htmlSinManana = renderToStaticMarkup(
      React.createElement(UfConversionTable, {
        ufValue: 41501.94,
        ufFechaISO: '2026-12-09',
        sourceLabel: 'Banco Central de Chile',
        tomorrow: null, // La rama sin dato no depende del calendario de publicación.
      }),
    );

    expect(htmlSinManana).toContain('Valor UF de mañana y actualización diaria');
    expect(htmlSinManana).toContain('America/Santiago');
    expect(htmlSinManana).toContain('no estimamos ni proyectamos cifras');
  });

  it('next.config.ts incluye redirect 301 www → apex y CDN-Cache-Control corto para UF/UTM/divisas', async () => {
    const { default: nextConfig } = await import('../../../../next.config');
    const redirects = await nextConfig.redirects!();
    const wwwRule = redirects.find(
      (r) =>
        r.source === '/:path*' &&
        r.has?.some((h) => h.type === 'host' && h.value === 'www.calculadorachile.cl'),
    );
    expect(wwwRule).toMatchObject({
      destination: 'https://calculadorachile.cl/:path*',
      statusCode: 301,
    });

    const headers = await nextConfig.headers!();
    const dailyRule = headers.find((h) => h.source.includes('calculadora-uf-clp'));
    expect(dailyRule?.source).toContain('calculadora-utm-clp');
    expect(dailyRule?.headers).toContainEqual({
      key: 'CDN-Cache-Control',
      value: 'public, s-maxage=900, stale-while-revalidate=300',
    });
    expect(nextConfig.expireTime).toBe(86400);
  });
});
