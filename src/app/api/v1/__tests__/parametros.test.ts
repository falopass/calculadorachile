import { describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/oficiales/current-values', () => ({
  readCurrentValuesFromOfficialStore: vi.fn(async () => null),
}));

vi.mock('@/lib/api/current-values', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/api/current-values')>();
  return {
    ...actual,
    getCurrentValues: vi.fn(async () => ({
      values: {
        uf: 41446.78,
        utm: 72802,
        dolar: { observado: 1034.97, venta: 1041.7 },
        euro: 1125.21,
        updatedAt: '2026-12-03T12:00:00.000Z',
        ufFecha: '2026-12-03',
        source: 'bcentral' as const,
        freshness: {
          uf: 'bcentral' as const,
          utm: 'bcentral' as const,
          dolarObservado: 'bcentral' as const,
          dolarVenta: 'bcentral' as const,
          euro: 'bcentral' as const,
        },
      },
      dates: {
        uf: '2026-12-03T12:00:00.000Z',
        utm: '2026-12-01T12:00:00.000Z',
        dolar: '2026-12-03T12:00:00.000Z',
      },
      indicatorSources: {
        uf: 'bcentral' as const,
        utm: 'bcentral' as const,
        dolar: 'bcentral' as const,
      },
    })),
  };
});

import { GET as getParametros, OPTIONS as optionsParametros } from '../parametros/route';
import { GET as getOpenApi, OPTIONS as optionsOpenApi } from '../openapi.json/route';
import { buildParametrosChilePayload, getFeriadosSnapshot } from '@/lib/widget/parametros';
import { AFP, INGRESO_MINIMO, TOPE_IMPOSITIVO } from '@/lib/values/constants';

describe('API Pública /api/v1/parametros', () => {
  it('responde 200 con headers CORS abiertos y Cache-Control de 1 hora', async () => {
    const res = await getParametros();
    expect(res.status).toBe(200);
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe('*');
    expect(res.headers.get('Access-Control-Allow-Methods')).toBe('GET, OPTIONS');
    expect(res.headers.get('Cache-Control')).toBe(
      'public, s-maxage=3600, stale-while-revalidate=3600',
    );
    expect(res.headers.get('Content-Type')).toContain('application/json');

    const data = await res.json();
    expect(data.meta).toMatchObject({
      version: '1.0',
      pais: 'CL',
      atribucion: 'CalculaChile (calculadorachile.cl)',
      licencia: 'CC BY 4.0',
      documentacion: 'https://calculadorachile.cl/api-publica',
      openapi: 'https://calculadorachile.cl/api/v1/openapi.json',
    });
    expect(Number.isNaN(Date.parse(data.meta.generado_en))).toBe(false);
  });

  it('responde 204 en preflight OPTIONS con CORS abierto', () => {
    const res = optionsParametros();
    expect(res.status).toBe(204);
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe('*');
    expect(res.headers.get('Access-Control-Allow-Methods')).toBe('GET, OPTIONS');
  });

  it('expone indicadores, parámetros laborales, tributarios, 7 AFP y feriados con valores sanos', async () => {
    const res = await getParametros();
    const data = await res.json();

    // Indicadores
    expect(data.indicadores.uf.valor).toBeGreaterThan(10_000);
    expect(data.indicadores.utm.valor).toBeGreaterThan(20_000);
    expect(data.indicadores.dolar_observado.valor).toBeGreaterThan(300);
    expect(data.indicadores.euro.valor).toBeGreaterThan(300);
    expect(typeof data.indicadores.ipc.valor).toBe('number');
    expect(data.indicadores.ipc.indice_base_2023).toBeGreaterThan(90);

    for (const key of ['uf', 'utm', 'dolar_observado', 'euro', 'ipc'] as const) {
      const ind = data.indicadores[key];
      expect(ind.unidad).toBeTruthy();
      expect(ind.fecha).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(ind.fuente).toBeTruthy();
      expect(ind.url_fuente).toMatch(/^https:\/\//);
    }

    // Laboral
    expect(data.laboral.sueldo_minimo.valor).toBe(INGRESO_MINIMO.mensual);
    expect(data.laboral.sueldo_minimo.fecha_vigencia).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(data.laboral.tope_imponible_afp_uf.valor).toBe(TOPE_IMPOSITIVO.afp_salud);
    expect(data.laboral.tope_imponible_afc_uf.valor).toBe(TOPE_IMPOSITIVO.seguro_cesantia);
    expect(data.laboral.gratificacion_tope_imm.valor).toBe(4.75);
    expect(data.laboral.factor_horas_extra['40h']).toBeGreaterThan(
      data.laboral.factor_horas_extra['42h'],
    );
    expect(data.laboral.factor_horas_extra['42h']).toBeGreaterThan(
      data.laboral.factor_horas_extra['44h'],
    );
    expect(data.laboral.factor_horas_extra['44h']).toBeGreaterThan(
      data.laboral.factor_horas_extra['45h'],
    );
    expect(data.laboral.factor_horas_extra['42h']).toBeCloseTo(0.0083333, 6);
    expect(data.laboral.factor_horas_extra['40h']).toBeCloseTo(0.00875, 6);

    // Tributario
    expect(data.tributario.iva_tasa.valor).toBe(0.19);
    expect(data.tributario.retencion_honorarios_2026.valor).toBe(0.1525);
    expect(data.tributario.retencion_honorarios_2027.valor).toBe(0.16);
    expect(data.tributario.retencion_honorarios_2028.valor).toBe(0.17);
    for (const key of [
      'iva_tasa',
      'retencion_honorarios_2026',
      'retencion_honorarios_2027',
      'retencion_honorarios_2028',
    ] as const) {
      expect(data.tributario[key].fuente).toBeTruthy();
      expect(data.tributario[key].fecha_vigencia).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }

    // Previsional (7 AFP)
    expect(data.previsional.comisiones_afp).toHaveLength(Object.keys(AFP).length);
    expect(data.previsional.comisiones_afp).toHaveLength(7);
    for (const afp of data.previsional.comisiones_afp) {
      expect(afp.comision_pct).toBeGreaterThan(0);
      expect(afp.comision_pct).toBeLessThan(5);
      expect(afp.fuente).toContain('Superintendencia de Pensiones');
    }

    // Feriados
    expect(data.feriados.feriados_irrenunciables.length).toBeGreaterThanOrEqual(5);
  });

  it('calcula correctamente próximo feriado e irrenunciables desde src/lib/feriados.ts', () => {
    const dic3 = getFeriadosSnapshot(new Date('2026-12-03T15:00:00Z'));
    expect(dic3.proximo_feriado).toMatchObject({
      fecha: '2026-12-08',
      nombre: 'Inmaculada Concepción',
      dias_restantes: 5,
      irrenunciable: false,
    });

    const dic20 = getFeriadosSnapshot(new Date('2026-12-20T15:00:00Z'));
    expect(dic20.proximo_feriado).toMatchObject({
      fecha: '2026-12-25',
      nombre: 'Navidad',
      dias_restantes: 5,
      irrenunciable: true,
    });
  });

  it('degrada limpiamente a FALLBACK_VALUES si current es null', () => {
    const payload = buildParametrosChilePayload(null, new Date('2026-12-03T15:00:00Z'));
    expect(payload.indicadores.uf.valor).toBeGreaterThan(10_000);
    expect(payload.indicadores.utm.valor).toBeGreaterThan(20_000);
    expect(payload.indicadores.dolar_observado.valor).toBeGreaterThan(300);
    expect(payload.indicadores.euro.valor).toBeGreaterThan(300);
  });
});

describe('Especificación OpenAPI /api/v1/openapi.json', () => {
  it('entrega un documento OpenAPI 3.1 válido con CORS abierto', async () => {
    const res = getOpenApi();
    expect(res.status).toBe(200);
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe('*');
    expect(res.headers.get('Access-Control-Allow-Methods')).toBe('GET, OPTIONS');

    const spec = await res.json();
    expect(spec.openapi).toBe('3.1.0');
    expect(spec.info.title).toContain('Parámetros Chile');
    expect(spec.info.license.name).toBe('CC BY 4.0');
    expect(spec.servers[0].url).toBe('https://calculadorachile.cl');
    expect(spec.paths['/api/v1/parametros'].get.responses['200']).toBeDefined();
    expect(spec.components.schemas.ParametrosChileResponse.required).toEqual([
      'meta',
      'indicadores',
      'laboral',
      'tributario',
      'previsional',
      'feriados',
    ]);
  });

  it('responde 204 en preflight OPTIONS', () => {
    const res = optionsOpenApi();
    expect(res.status).toBe(204);
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe('*');
  });
});
