import { beforeEach, describe, expect, it, vi } from 'vitest';
import { updateOfficialData } from '../update';
import { fetchLatestEntry } from '@/lib/api/bcentral';
import { fetchMindicadorValores } from '@/lib/api/mindicador';
import { fetchCmfIpcSerie, fetchCmfLatest, fetchCmfTmc } from '../cmf';
import { readOfficialData, writeOfficialData } from '../store';

vi.mock('@/lib/api/bcentral', () => ({ fetchBCentral: vi.fn(), fetchLatestEntry: vi.fn() }));
vi.mock('@/lib/api/mindicador', () => ({ fetchMindicadorValores: vi.fn() }));
vi.mock('@/lib/api/current-values', () => ({ writeLastLiveValues: vi.fn() }));
vi.mock('../current-values', () => ({ currentValuesFromOfficialDocument: vi.fn(() => null) }));
vi.mock('../cmf', () => ({ fetchCmfIpcSerie: vi.fn(), fetchCmfLatest: vi.fn(), fetchCmfTmc: vi.fn() }));
vi.mock('../store', () => ({ readOfficialData: vi.fn(), writeOfficialData: vi.fn() }));

const MINDICADOR_OK = {
  uf: 39_000.5,
  utm: 70_000,
  dolar: 930.5,
  euro: 1_010.2,
  asOf: '2026-11-30T12:00:00.000Z',
  fechas: { uf: '2026-11-30T12:00:00.000Z', utm: '2026-11-01T12:00:00.000Z', dolar: '2026-11-30T12:00:00.000Z', euro: '2026-11-30T12:00:00.000Z' },
};

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(fetchCmfLatest).mockResolvedValue(null);
  vi.mocked(fetchCmfIpcSerie).mockResolvedValue([]);
  vi.mocked(fetchCmfTmc).mockResolvedValue(null);
  vi.mocked(fetchLatestEntry).mockResolvedValue(null);
  vi.mocked(readOfficialData).mockResolvedValue(null);
  vi.mocked(writeOfficialData).mockResolvedValue(true);
});

describe('updateOfficialData', () => {
  it('usa mindicador como último respaldo en vivo antes del snapshot', async () => {
    vi.mocked(fetchMindicadorValores).mockResolvedValue(MINDICADOR_OK);

    const result = await updateOfficialData({ CMF_API_KEY: 'test-key' });

    expect(result.document.indicadores.uf).toMatchObject({ valor: 39_000.5, fuente: 'mindicador' });
    expect(result.document.indicadores.utm).toMatchObject({ valor: 70_000, fuente: 'mindicador' });
    expect(result.document.indicadores.dolar).toMatchObject({ valor: 930.5, fuente: 'mindicador' });
    expect(result.document.indicadores.euro).toMatchObject({ valor: 1_010.2, fuente: 'mindicador' });
    expect(result.document.health.find((h) => h.fuente === 'mindicador.cl')?.estado).toBe('ok');
  });

  it('conserva el último valor persistido cuando todas las fuentes fallan', async () => {
    vi.mocked(fetchMindicadorValores).mockResolvedValue({
      uf: null,
      utm: null,
      dolar: null,
      euro: null,
      asOf: null,
      fechas: { uf: null, utm: null, dolar: null },
    });
    vi.mocked(readOfficialData).mockResolvedValue({
      version: 1,
      generatedAt: '2026-11-29T12:00:00.000Z',
      indicadores: {
        uf: {
          key: 'uf', valor: 38_999, unidad: 'CLP', fecha: '2026-11-29', fuente: 'bcentral',
          fuenteNombre: 'Banco Central de Chile', fuenteUrl: 'https://si3.bcentral.cl/', frecuencia: 'diaria',
        },
      },
      health: [],
    });

    const result = await updateOfficialData({ CMF_API_KEY: 'test-key' });

    expect(result.document.indicadores.uf).toMatchObject({ valor: 38_999, fecha: '2026-11-29', fuente: 'bcentral' });
  });
});
