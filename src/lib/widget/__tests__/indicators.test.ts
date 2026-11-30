import { describe, expect, it } from 'vitest';

import type { CurrentValues } from '@/lib/api/current-values';
import { buildIndicatorsWidgetViewModel } from '@/lib/widget/indicators';

const minimum = {
  mensual: 553553,
  vigente_desde: '2026-05-01',
  ley: '21.830',
};

function makeCurrentValues(): CurrentValues {
  return {
    values: {
      uf: 41433.25,
      utm: 72440,
      dolar: { observado: 930.12, venta: 936.17 },
      euro: 1075.4,
      updatedAt: '2026-11-30T12:00:00.000Z',
      ufFecha: '2026-11-29',
      source: 'bcentral',
      freshness: {
        uf: 'bcentral',
        utm: 'bcentral',
        dolarObservado: 'bcentral',
        dolarVenta: 'bcentral',
        euro: 'bcentral',
      },
      health: {
        snapshotAsOf: '2026-11-29T00:00:00.000Z',
        snapshotAgeHours: 12,
        stale: false,
        allFallback: false,
        alert: false,
      },
    },
    dates: {
      uf: '2026-11-29T12:00:00.000Z',
      utm: '2026-11-01T12:00:00.000Z',
      dolar: '2026-11-29T12:00:00.000Z',
    },
    indicatorSources: { uf: 'bcentral', utm: 'bcentral', dolar: 'bcentral' },
  };
}

describe('buildIndicatorsWidgetViewModel', () => {
  it('expone valores, fechas, fuentes y vigencia legal en el estado normal', () => {
    const model = buildIndicatorsWidgetViewModel(makeCurrentValues(), minimum);

    expect(model.indicators.map((item) => item.valueText)).toEqual([
      '$41.433,25',
      '$72.440',
      '$930,12',
      '$553.553',
    ]);
    expect(model.indicators[0]).toMatchObject({
      dateLabel: 'observada el 29-11-2026',
      sourceLabel: 'Banco Central de Chile',
      status: 'available',
    });
    expect(model.indicators[1].dateLabel).toBe('vigente para noviembre de 2026');
    expect(model.indicators[2]).toMatchObject({
      id: 'dolar',
      title: 'Dólar observado',
      dateLabel: 'observado el 29-11-2026',
      sourceLabel: 'Banco Central de Chile',
      status: 'available',
    });
    expect(model.indicators[3]).toMatchObject({
      dateLabel: 'vigente desde el 01-05-2026',
      sourceLabel: 'Dirección del Trabajo · Ley 21.830',
    });
    expect(model.showOfficialSourceWarning).toBe(false);
  });

  it('declara el respaldo y conserva su fecha real de observación', () => {
    const current = makeCurrentValues();
    current.values.freshness.uf = 'fallback';
    current.indicatorSources.uf = 'fallback';
    current.dates.uf = '2026-11-20T12:00:00.000Z';

    const model = buildIndicatorsWidgetViewModel(current, minimum);

    expect(model.indicators[0]).toMatchObject({
      dateLabel: 'observada el 20-11-2026',
      sourceLabel: 'respaldo diario de CalculaChile',
      status: 'fallback',
    });
  });

  it('declara el respaldo del dólar observado con su fecha real', () => {
    const current = makeCurrentValues();
    current.values.freshness.dolarObservado = 'fallback';
    current.indicatorSources.dolar = 'fallback';
    current.dates.dolar = '2026-11-21T12:00:00.000Z';

    const model = buildIndicatorsWidgetViewModel(current, minimum);

    expect(model.indicators[2]).toMatchObject({
      id: 'dolar',
      valueText: '$930,12',
      dateLabel: 'observado el 21-11-2026',
      sourceLabel: 'respaldo diario de CalculaChile',
      status: 'fallback',
    });
  });

  it.each(['stale', 'alert'] as const)('solicita verificar la fuente con health.%s', (key) => {
    const current = makeCurrentValues();
    current.values.health![key] = true;

    const model = buildIndicatorsWidgetViewModel(current, minimum);

    expect(model.showOfficialSourceWarning).toBe(true);
    expect(model.indicators[0].dateLabel).toBe('observada el 29-11-2026');
  });

  it('degrada una fecha ausente o inválida sin usar la fecha del render', () => {
    const current = makeCurrentValues();
    current.dates.uf = undefined;
    current.dates.utm = 'fecha-invalida';

    const model = buildIndicatorsWidgetViewModel(current, minimum);

    expect(model.indicators[0].dateLabel).toBe('fecha no disponible');
    expect(model.indicators[1].dateLabel).toBe('fecha no disponible');
    expect(model.indicators[0].valueText).toBe('$41.433,25');
  });

  it('sustituye valores no confiables por estados no disponibles, nunca por $0', () => {
    const current = makeCurrentValues();
    current.values.uf = 0;
    current.values.utm = Number.NaN;

    const model = buildIndicatorsWidgetViewModel(current, minimum);

    expect(model.indicators[0].status).toBe('unavailable');
    expect(model.indicators[1].status).toBe('unavailable');
    expect(model.indicators[0].valueText).toBeNull();
    expect(model.indicators[1].valueText).toBeNull();
    expect(JSON.stringify(model)).not.toContain('$0');
    expect(model.indicators[3].valueText).toBe('$553.553');
  });

  it('marca el dólar no disponible cuando el observado no es confiable', () => {
    const current = makeCurrentValues();
    current.values.dolar = { observado: 0, venta: 0 };

    const model = buildIndicatorsWidgetViewModel(current, minimum);

    expect(model.indicators[2].status).toBe('unavailable');
    expect(model.indicators[2].valueText).toBeNull();
  });

  it('mantiene el IMM cuando toda la consulta de indicadores falla', () => {
    const model = buildIndicatorsWidgetViewModel(null, minimum);

    expect(model.indicators[0].status).toBe('unavailable');
    expect(model.indicators[1].status).toBe('unavailable');
    expect(model.indicators[2].status).toBe('unavailable');
    expect(model.indicators[3]).toMatchObject({
      status: 'available',
      valueText: '$553.553',
      dateLabel: 'vigente desde el 01-05-2026',
    });
  });
});
