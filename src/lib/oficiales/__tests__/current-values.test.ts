import { describe, expect, it } from 'vitest';
import { currentValuesFromOfficialDocument } from '../current-values';
import type { IndicadorOficial, OfficialDataDocument } from '../types';

function ind(key: IndicadorOficial['key'], valor: number, fuente: IndicadorOficial['fuente'] = 'bcentral'): IndicadorOficial {
  return {
    key,
    valor,
    unidad: 'CLP',
    fecha: '2026-11-30',
    fuente,
    fuenteNombre: 'fuente de prueba',
    fuenteUrl: 'https://example.test',
    frecuencia: 'diaria',
  };
}

describe('currentValuesFromOfficialDocument', () => {
  it('adapta los valores centrales del store cron-fed sin consultar fuentes', () => {
    const doc: OfficialDataDocument = {
      version: 1,
      generatedAt: '2026-11-30T12:00:00.000Z',
      indicadores: {
        uf: ind('uf', 39_000),
        utm: ind('utm', 70_000),
        dolar: ind('dolar', 930),
        dolarVenta: ind('dolarVenta', 936),
        euro: ind('euro', 1_020),
      },
      health: [],
    };

    const current = currentValuesFromOfficialDocument(doc);

    expect(current?.values).toMatchObject({
      uf: 39_000,
      utm: 70_000,
      dolar: { observado: 930, venta: 936 },
      euro: 1_020,
      source: 'bcentral',
    });
    expect(current?.indicatorSources).toEqual({ uf: 'bcentral', utm: 'bcentral', dolar: 'bcentral' });
  });

  it('incluye divisasExtra y su fecha más reciente cuando existen en el documento oficial', () => {
    const doc: OfficialDataDocument = {
      version: 1,
      generatedAt: '2026-12-07T12:00:00.000Z',
      indicadores: {
        uf: ind('uf', 39_000),
        utm: ind('utm', 70_000),
        dolar: ind('dolar', 930),
        yenJapones: { ...ind('yenJapones', 6.41), fecha: '2026-12-06' },
        libraEsterlina: { ...ind('libraEsterlina', 1335.1), fecha: '2026-12-07' },
        bitcoin: { ...ind('bitcoin', 48_792_211, 'coingecko'), fecha: '2026-12-07' },
        usdt: { ...ind('usdt', 1026.5, 'coingecko'), fecha: '2026-12-07' },
      },
      health: [],
    };

    const current = currentValuesFromOfficialDocument(doc);
    expect(current?.values.divisasExtra).toEqual({
      JPY: 6.41,
      GBP: 1335.1,
      BTC: 48_792_211,
      USDT: 1026.5,
    });
    expect(current?.values.divisasExtraFecha).toBe('2026-12-07');
  });

  it('devuelve null si falta un valor central en vez de inventarlo', () => {
    const doc: OfficialDataDocument = {
      version: 1,
      generatedAt: '2026-11-30T12:00:00.000Z',
      indicadores: { uf: ind('uf', 39_000), utm: ind('utm', 70_000) },
      health: [],
    };
    expect(currentValuesFromOfficialDocument(doc)).toBeNull();
  });
});
