import { afterEach, describe, expect, it, vi } from 'vitest';
import type { CurrentValues } from '@/lib/api/current-values';

vi.mock('@/lib/oficiales/current-values', () => ({
  readCurrentValuesFromOfficialStore: vi.fn(),
}));

vi.mock('@/lib/api/current-values', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/api/current-values')>();
  return {
    ...actual,
    getCurrentValues: vi.fn(),
  };
});

import { GET } from '../route';
import { readCurrentValuesFromOfficialStore } from '@/lib/oficiales/current-values';
import { getCurrentValues } from '@/lib/api/current-values';

function makeCurrent(uf: number, ufFecha: string, updatedAt: string): CurrentValues {
  return {
    values: {
      uf,
      utm: 72802,
      dolar: { observado: 1034.97, venta: 1041.7 },
      euro: 1125.21,
      updatedAt,
      ufFecha,
      source: 'bcentral',
      freshness: {
        uf: 'bcentral',
        utm: 'bcentral',
        dolarObservado: 'bcentral',
        dolarVenta: 'bcentral',
        euro: 'bcentral',
      },
      health: {
        snapshotAsOf: '2026-12-01T02:50:08.616Z',
        snapshotAgeHours: 30,
        stale: false,
        allFallback: false,
        alert: false,
      },
    },
    dates: {
      uf: `${ufFecha}T12:00:00.000Z`,
      utm: '2026-12-01T12:00:00.000Z',
      dolar: `${ufFecha}T12:00:00.000Z`,
    },
    indicatorSources: {
      uf: 'bcentral',
      utm: 'bcentral',
      dolar: 'bcentral',
    },
  };
}

describe('GET /api/values frescura diaria Chile', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.resetAllMocks();
  });

  it('refresca en vivo y entrega la UF del 3-dic cuando official-data en R2 aún tiene el 2-dic', async () => {
    // 3-dic 07:00 Santiago (antes del cron de las 11:00 UTC)
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-03T10:00:00.000Z'));

    vi.mocked(readCurrentValuesFromOfficialStore).mockResolvedValue(
      makeCurrent(41453.67, '2026-12-02', '2026-12-02T22:00:00.000Z'),
    );
    vi.mocked(getCurrentValues).mockResolvedValue(
      makeCurrent(41460.56, '2026-12-03', '2026-12-03T10:00:00.000Z'),
    );

    const res = await GET();
    const body = await res.json();

    expect(getCurrentValues).toHaveBeenCalledWith({ live: true });
    expect(body.uf).toBe(41460.56);
    expect(body.ufFecha).toBe('2026-12-03');
    expect(res.headers.get('Cache-Control')).toBe('public, s-maxage=900, stale-while-revalidate=300');
    expect(res.headers.get('CDN-Cache-Control')).toBe(
      'public, s-maxage=900, stale-while-revalidate=300',
    );
  });

  it('sirve official-data directamente sin refetch cuando corresponde al día vigente en Chile', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-03T14:00:00.000Z')); // 11:00 Santiago

    vi.mocked(readCurrentValuesFromOfficialStore).mockResolvedValue(
      makeCurrent(41460.56, '2026-12-03', '2026-12-03T11:00:00.000Z'),
    );

    const res = await GET();
    const body = await res.json();

    expect(getCurrentValues).not.toHaveBeenCalled();
    expect(body.uf).toBe(41460.56);
    expect(body.ufFecha).toBe('2026-12-03');
  });
});
