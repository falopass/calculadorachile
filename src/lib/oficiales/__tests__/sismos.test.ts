import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  esReferenciaClaramenteChilena,
  fetchUltimosSismos,
  filtrarSismos,
  parseSismosGeoJson,
  parseSismosText,
  referenciaEnEspanol,
  seleccionarSismoDestacado,
  zonaSismica,
  type SismoEvento,
} from '../sismos';

const csn = 'event-1|2026-12-06T15:00:00|-33.5|-70.6|110|CSN||||ML|4.1||Santiago';
const usgs = { features: [{
  id: 'us1',
  geometry: { type: 'Point', coordinates: [-73, -38, 20] },
  properties: { time: Date.parse('2026-12-06T14:00:00Z'), mag: 4.7, magType: 'mb', place: 'Arauco' },
}] };
const eventoUsgsBase: SismoEvento = {
  id: 'us-base',
  fechaUtc: '2026-12-06T14:00:00.000Z',
  magnitud: 4.7,
  profundidadKm: 20,
  latitud: -38,
  longitud: -73,
  referencia: 'Arauco, Chile',
  fuente: 'USGS',
  zona: 'Zona Sur',
};

afterEach(() => vi.unstubAllGlobals());

describe('sismos recientes', () => {
  it('normaliza UTC, conserva el tipo de magnitud y descarta fechas y coordenadas inválidas', () => {
    expect(parseSismosText([csn, csn.replace('2026-12-06T15:00:00', 'invalida'), csn.replace('-33.5', '-99')].join('\n')))
      .toEqual([expect.objectContaining({ fechaUtc: '2026-12-06T15:00:00.000Z', fuente: 'CSN', zona: 'Zona Central', tipoMagnitud: 'ML' })]);
    expect(parseSismosGeoJson({ features: [{ ...usgs.features[0], properties: { mag: null } }] })).toEqual([]);
    expect([-22, -29, -33, -40, -49].map(zonaSismica)).toEqual(['Norte Grande', 'Norte Chico', 'Zona Central', 'Zona Sur', 'Zona Austral']);
  });

  it('identifica referencias claramente chilenas y descarta vecindad o ambigüedad', () => {
    expect(esReferenciaClaramenteChilena('74 km al oeste de Los Vilos, Chile')).toBe(true);
    expect(esReferenciaClaramenteChilena('off the coast of Tarapaca, Chile')).toBe(true);
    expect(esReferenciaClaramenteChilena('21 km al este de San Antonio de los Cobres, Argentina')).toBe(false);
    expect(esReferenciaClaramenteChilena('35 km al sur de Tacna, Perú')).toBe(false);
    expect(esReferenciaClaramenteChilena('12 km al norte de Potosí, Bolivia')).toBe(false);
    expect(esReferenciaClaramenteChilena('Chilecito, Argentina')).toBe(false);
    expect(esReferenciaClaramenteChilena('Frontera Chile-Argentina')).toBe(false);
    expect(esReferenciaClaramenteChilena('Océano Pacífico suroriental')).toBe(false);
  });

  it('traduce la ubicación del USGS y deja igual lo que no reconoce', () => {
    expect(referenciaEnEspanol('17 km ENE of San Clemente, Chile')).toBe('17 km al estenoreste de San Clemente, Chile');
    expect(referenciaEnEspanol('35 km S of Tacna, Peru')).toBe('35 km al sur de Tacna, Perú');
    expect(referenciaEnEspanol('Chile-Argentina border region')).toBe('Chile-Argentina border region');
    expect(esReferenciaClaramenteChilena(referenciaEnEspanol('35 km S of Tacna, Peru'))).toBe(false);
  });

  it('prefiere un evento claramente chileno cuando el respaldo USGS abre con uno fronterizo', () => {
    const fronterizo = { ...eventoUsgsBase, id: 'us-frontera', referencia: '18 km al este de San Antonio de los Cobres, Argentina' };
    const chileno = { ...eventoUsgsBase, id: 'us-chile', fechaUtc: '2026-12-06T13:00:00.000Z', referencia: '35 km al oeste de Arauco, Chile' };
    expect(seleccionarSismoDestacado([fronterizo, chileno])).toEqual({
      evento: chileno,
      coberturaUsgs: false,
      usaEventoChilenoPosterior: true,
    });
  });

  it('marca cobertura regional cuando USGS no tiene un evento claramente chileno', () => {
    const fronterizo = { ...eventoUsgsBase, id: 'us-frontera', referencia: '18 km al este de San Antonio de los Cobres, Argentina' };
    expect(seleccionarSismoDestacado([fronterizo])).toEqual({
      evento: fronterizo,
      coberturaUsgs: true,
      usaEventoChilenoPosterior: false,
    });

    const [sinLocalidad] = parseSismosGeoJson({
      features: [{ ...usgs.features[0], properties: { ...usgs.features[0].properties, place: '' } }],
    });
    expect(esReferenciaClaramenteChilena(sinLocalidad.referencia)).toBe(false);
    expect(seleccionarSismoDestacado([sinLocalidad])).toEqual({
      evento: sinLocalidad,
      coberturaUsgs: true,
      usaEventoChilenoPosterior: false,
    });

    const [eventoCsn] = parseSismosText(csn);
    expect(seleccionarSismoDestacado([eventoCsn])).toEqual({
      evento: eventoCsn,
      coberturaUsgs: false,
      usaEventoChilenoPosterior: false,
    });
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
