import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LOTERIAS_CHILE_KEY, readLoteriasChile, RESPALDO_LOTERIAS } from '../store';
import { parseResultadoKino, parseResultadoLoto, updateLoteriasChile } from '../update';

const bucket = vi.hoisted(() => ({ get: vi.fn(), put: vi.fn() }));
vi.mock('@opennextjs/cloudflare', () => ({
  getCloudflareContext: () => ({ env: { NEXT_INC_CACHE_R2_BUCKET: bucket } }),
}));

const env = { NEXT_INC_CACHE_R2_BUCKET: bucket };
const lotoNumeros = [8, 11, 12, 30, 39, 40];
const kinoNumeros = [2, 3, 4, 9, 10, 12, 13, 17, 19, 20, 21, 22, 23, 25];

function grupo(nombre: string, numeros: number[], comodin?: number) {
  const bolas = numeros.map((numero) => '<div class="draw-ball" style="width: 20px">' + numero + '</div>').join('');
  return '<div class="category-result-section"><div class="category-title"><img alt="' + nombre + '"></div>' + bolas +
    (comodin === undefined ? '' : '<div class="draw-ball">' + comodin + '</div><div>Comodín</div>') + '</div>';
}

const seleccion = (numero: number, fecha: string) => '<option value="./todos/#fecha" selected>Sorteo ' + numero + ' - ' + fecha + '</option>';
const htmlLoto = seleccion(5514, '08/12/2026') + grupo('Loto', lotoNumeros, 35);
const htmlKino = seleccion(3316, '09/12/2026') + grupo('Kino', kinoNumeros) + grupo('ReKino', kinoNumeros);

beforeEach(() => {
  vi.resetAllMocks();
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-12-10T15:00:00Z'));
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('documento de resultados de loterías', () => {
  it('valida las bolillas, fecha, comodín y modalidades por separado', () => {
    expect(parseResultadoLoto(htmlLoto)).toMatchObject({ numero: 5514, fecha: '2026-12-08', comodin: 35, numeros: lotoNumeros });
    expect(parseResultadoKino(htmlKino)).toMatchObject({ numero: 3316, adicionales: { rekino: kinoNumeros } });
    expect(parseResultadoLoto(seleccion(5514, '31/11/2026') + grupo('Loto', lotoNumeros, 35))).toBeNull();
    expect(parseResultadoLoto(seleccion(5514, '08/12/2026') + grupo('Loto', lotoNumeros, 40))).toBeNull();
    expect(parseResultadoKino(seleccion(3316, '09/12/2026') + grupo('Kino', [...kinoNumeros.slice(1), 26]))).toBeNull();
    expect(parseResultadoKino(seleccion(3316, '09/12/2026') + grupo('Kino', [...kinoNumeros.slice(1), 25]))).toBeNull();
    expect(parseResultadoKino(htmlKino + grupo('Súper Combo Marraqueta', [1, 2]))?.adicionales)
      .toEqual({ rekino: kinoNumeros });
  });

  it('guarda premios y juegos adicionales, los completa después y avisa a IndexNow solo si hay cambios', async () => {
    const fila = (celdas: string[]) => '<tr>' + celdas.map((celda) => '<td style="padding: 12px">' + celda + '</td>').join('') + '</tr>';
    const tabla = '<table><tr><th>Categoría</th></tr>' + fila(['14 Aciertos', '$208.978.960', '0', '-']) +
      fila(['11 Aciertos', '$12.540.500', '3.583', '$3.500']) + '</table>';
    const conPremios = seleccion(3316, '09/12/2026') + grupo('Kino', kinoNumeros).replace(/<\/div>$/, tabla + '</div>') +
      grupo('ReKino', kinoNumeros) + grupo('Chao Jefe $2 Millones', kinoNumeros);
    const premios = [
      { aciertos: 14, total: 208_978_960, ganadores: 0, porGanador: null },
      { aciertos: 11, total: 12_540_500, ganadores: 3583, porGanador: 3500 },
    ];
    const completo = parseResultadoKino(conPremios);
    expect(completo).toMatchObject({ premios, adicionales: { rekino: kinoNumeros, chaoJefe2: kinoNumeros } });

    const fetchMock = vi.fn((url: string) => Promise.resolve(url.includes('-kino/')
      ? new Response(conPremios) : new Response(null, { status: 403 })));
    vi.stubGlobal('fetch', fetchMock);
    const avisos = () => fetchMock.mock.calls.filter(([url]) => url.includes('indexnow'));
    const sinPremios = { ...RESPALDO_LOTERIAS, kino: [parseResultadoKino(htmlKino), ...RESPALDO_LOTERIAS.kino] };
    bucket.get.mockResolvedValue({ httpEtag: '"parcial"', json: async () => sinPremios });
    bucket.put.mockResolvedValue({});
    await updateLoteriasChile(env);
    const guardado = JSON.parse(bucket.put.mock.calls[0][1]);
    expect(guardado.kino).toHaveLength(2);
    expect(guardado.kino[0]).toEqual(completo);
    expect(avisos()).toHaveLength(1);

    bucket.get.mockResolvedValue({ httpEtag: '"completo"', json: async () => guardado });
    await updateLoteriasChile(env);
    expect(bucket.put).toHaveBeenCalledTimes(1);
    expect(avisos()).toHaveLength(1);
  });

  it('conserva el histórico íntegro de Kino cuando su fuente responde 403', async () => {
    vi.stubGlobal('fetch', vi.fn((url: string) => Promise.resolve(url.includes('-loto/')
      ? new Response(htmlLoto) : new Response(null, { status: 403 }))));
    bucket.get.mockResolvedValue({ httpEtag: '"anterior"', json: async () => RESPALDO_LOTERIAS });
    bucket.put.mockResolvedValue({});
    await updateLoteriasChile(env);
    expect(bucket.put).toHaveBeenCalledTimes(1);
    const [key, json, options] = bucket.put.mock.calls[0];
    expect(key).toBe(LOTERIAS_CHILE_KEY);
    expect(options.onlyIf.get('If-Match')).toBe('"anterior"');
    expect(JSON.parse(json)).toMatchObject({ kino: RESPALDO_LOTERIAS.kino });
    expect(JSON.parse(json).loto.map((sorteo: { numero: number }) => sorteo.numero)).toEqual([5514, 5513]);
  });

  it('relee R2 si otro cron se adelanta y conserva ambos resultados', async () => {
    vi.stubGlobal('fetch', vi.fn((url: string) => Promise.resolve(url.includes('-kino/')
      ? new Response(htmlKino) : new Response(null, { status: 403 }))));
    const sorteosLoto = [parseResultadoLoto(htmlLoto), ...RESPALDO_LOTERIAS.loto];
    bucket.get
      .mockResolvedValueOnce({ httpEtag: '"original"', json: async () => RESPALDO_LOTERIAS })
      .mockResolvedValueOnce({ httpEtag: '"nuevo"', json: async () => ({ ...RESPALDO_LOTERIAS, loto: sorteosLoto }) });
    bucket.put.mockResolvedValueOnce(null).mockResolvedValueOnce({});
    await updateLoteriasChile(env);
    expect(bucket.put).toHaveBeenCalledTimes(2);
    const [, json, options] = bucket.put.mock.calls[1];
    expect(options.onlyIf.get('If-Match')).toBe('"nuevo"');
    expect(JSON.parse(json)).toMatchObject({ loto: sorteosLoto, kino: [{ numero: 3316 }, { numero: 3315 }] });
  });

  it('si ambas fuentes fallan y R2 no responde, la página conserva la copia de respaldo', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('timeout')));
    await updateLoteriasChile(env);
    expect(bucket.get).not.toHaveBeenCalled();
    expect(bucket.put).not.toHaveBeenCalled();
    bucket.get.mockRejectedValue(new Error('R2 no responde'));
    await expect(readLoteriasChile()).resolves.toEqual({ documento: RESPALDO_LOTERIAS, respaldo: true });
  });

  it('no sobrescribe una versión de R2 que desconoce', async () => {
    vi.stubGlobal('fetch', vi.fn((url: string) => Promise.resolve(new Response(url.includes('-kino/') ? htmlKino : htmlLoto))));
    bucket.get.mockResolvedValue({ httpEtag: '"nuevo-esquema"', json: async () => ({ ...RESPALDO_LOTERIAS, version: 2 }) });
    await expect(updateLoteriasChile(env)).rejects.toThrow('versión desconocida');
    expect(bucket.put).not.toHaveBeenCalled();
  });
});
