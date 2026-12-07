import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchUltimosSismos, filtrarSismos, parseSismosGeoJson, parseSismosText, zonaSismica } from '../sismos';

const csn = 'event-1|2026-12-06T15:00:00|-33.5|-70.6|110|CSN||||ML|4.1||Santiago';
const usgs = { features: [{
  id: 'us1',
  geometry: { type: 'Point', coordinates: [-73, -38, 20] },
  properties: { time: Date.parse('2026-12-06T14:00:00Z'), mag: 4.7, magType: 'mb', place: 'Arauco' },
}] };

afterEach(() => vi.unstubAllGlobals());

describe('sismos recientes', () => {
  it('normaliza UTC, conserva el tipo de magnitud y descarta fechas y coordenadas inválidas', () => {
    expect(parseSismosText([csn, csn.replace('2026-12-06T15:00:00', 'invalida'), csn.replace('-33.5', '-99')].join('\n')))
      .toEqual([expect.objectContaining({ fechaUtc: '2026-12-06T15:00:00.000Z', fuente: 'CSN', zona: 'Zona Central', tipoMagnitud: 'ML' })]);
    expect(parseSismosGeoJson({ features: [{ ...usgs.features[0], properties: { mag: null } }] })).toEqual([]);
    expect([-22, -29, -33, -40, -49].map(zonaSismica)).toEqual(['Norte Grande', 'Norte Chico', 'Zona Central', 'Zona Sur', 'Zona Austral']);
  });

  it('usa CSN con límite 50 y evita una consulta innecesaria a USGS', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(csn));
    vi.stubGlobal('fetch', fetchMock);
    expect(await fetchUltimosSismos()).toEqual([expect.objectContaining({ fuente: 'CSN' })]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toContain('limit=50');
  });

  it.each([200, 204, 403])('usa USGS cuando el CSN devuelve %i', async (status) => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(null, { status }))
      .mockResolvedValueOnce(Response.json(usgs));
    vi.stubGlobal('fetch', fetchMock);
    expect(await fetchUltimosSismos()).toEqual([expect.objectContaining({ fuente: 'USGS', zona: 'Zona Sur' })]);
    expect(fetchMock.mock.calls[1][0]).toContain('minlatitude=-56&maxlatitude=-17&minlongitude=-76&maxlongitude=-66&limit=30');
  });

  it('usa USGS si CSN expira y devuelve un arreglo vacío si falla el respaldo', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValueOnce(new Error('timeout')).mockResolvedValueOnce(new Response(null, { status: 503 })));
    await expect(fetchUltimosSismos()).resolves.toEqual([]);
  });

  it('filtra por ventana, magnitud y zona en conjunto', () => {
    const eventos = [...parseSismosText(csn), ...parseSismosGeoJson(usgs)];
    const ahora = Date.parse('2026-12-07T14:30:00Z');
    expect(filtrarSismos(eventos, ahora, 24, 4, '').map((e) => e.id)).toEqual(['event-1']);
    expect(filtrarSismos(eventos, ahora, 168, 4.5, 'Zona Sur').map((e) => e.id)).toEqual(['us1']);
  });
});
