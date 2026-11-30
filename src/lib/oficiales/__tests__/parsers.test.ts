import { describe, expect, it } from 'vitest';
import { parseCmfNumber, tmcTramoKey } from '../cmf';
import { parseSismosText } from '../sismos';
import { valorEnRango } from '../update';

describe('parseCmfNumber', () => {
  it('acepta formato chileno con miles y decimal coma', () => {
    expect(parseCmfNumber('39.000,50')).toBe(39000.5);
    expect(parseCmfNumber('0,5')).toBe(0.5);
    expect(parseCmfNumber('26.52')).toBe(26.52);
    expect(parseCmfNumber('36.679')).toBe(36_679);
  });
  it('rechaza entradas no numéricas', () => {
    expect(parseCmfNumber('')).toBeNull();
    expect(parseCmfNumber('abc')).toBeNull();
    expect(parseCmfNumber(null)).toBeNull();
  });
});

describe('tmcTramoKey', () => {
  it('mapea tramos CMF representativos', () => {
    expect(tmcTramoKey({ tipo: '35' })).toBe('no_reajustables_mayor_200uf_menor_5000uf_mayor_90d');
    expect(tmcTramoKey({ tipo: '45' })).toBe('no_reajustables_menor_50uf_mayor_90d');
    expect(tmcTramoKey({ tipo: '25' })).toBe('no_reajustables_mayor_5000uf_menor_90d');
    expect(tmcTramoKey({ tipo: '21' })).toBe('reajustables_uf_menor_1_anio');
    expect(tmcTramoKey({ tipo: '41' })).toBeNull();
  });
});

describe('parseSismosText', () => {
  it('parsea formato FDSN texto y descarta líneas inválidas', () => {
    const rows = parseSismosText('#EventID|Time|Latitude|Longitude|Depth/km|Author|Catalog|Contributor|ContributorID|MagType|Magnitude|MagAuthor|EventLocationName\nabc|2026-11-30T10:00:00|-33.5|-70.6|120|CSN|c|c|id|ML|4.2|CSN|10 km al norte de Santiago\ninvalid');
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ magnitud: 4.2, profundidadKm: 120, referencia: '10 km al norte de Santiago' });
  });
});

describe('valorEnRango', () => {
  it('valida rangos de cordura', () => {
    expect(valorEnRango('uf', 39_000)).toBe(true);
    expect(valorEnRango('uf', 100)).toBe(false);
    expect(valorEnRango('ipcMensual', -0.2)).toBe(true);
    expect(valorEnRango('ipcMensual', 30)).toBe(false);
  });
});
