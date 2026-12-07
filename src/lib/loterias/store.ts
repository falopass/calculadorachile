import { getCloudflareContext } from '@opennextjs/cloudflare';
import { esSorteoKino, esSorteoLoto, type LoteriasChileDocument, type Sorteo } from './types';

export const LOTERIAS_CHILE_KEY = 'app-values/loterias-chile.json';

export interface LoteriasEnv {
  NEXT_INC_CACHE_R2_BUCKET?: {
    get(key: string): Promise<{ httpEtag?: string; json(): Promise<unknown> } | null>;
    put(key: string, value: string, options?: unknown): Promise<unknown>;
  };
}

// Copia fechada del 6 de diciembre de 2026, contrastada con estas publicaciones:
// https://www.revisaloto.cl/sorteos/sorteo-5513.html
// https://www.epicentrochile.com/2026/12/07/resultados-kino-3315-del-domingo-6-de-diciembre-numeros-ganadores/
export const RESPALDO_LOTERIAS: LoteriasChileDocument = {
  version: 1,
  generadoEn: null,
  loto: [{ numero: 5513, fecha: '2026-12-06', numeros: [1, 4, 17, 21, 29, 39], comodin: 41 }],
  kino: [{
    numero: 3315,
    fecha: '2026-12-06',
    numeros: [1, 4, 6, 7, 8, 9, 10, 11, 13, 14, 16, 18, 22, 25],
    adicionales: {
      rekino: [1, 3, 4, 7, 10, 12, 13, 14, 16, 19, 20, 23, 24, 25],
      requetekino: [2, 3, 8, 9, 10, 11, 12, 14, 15, 17, 18, 19, 23, 25],
      superComboMarraqueta: [4, 5, 6, 8, 9, 13, 14, 15, 17, 18, 19, 20, 23, 25],
    },
  }],
};

function ordenados(sorteos: Sorteo[]) {
  return sorteos.every((sorteo, i) => i === 0 ||
    (sorteos[i - 1].numero > sorteo.numero && sorteos[i - 1].fecha > sorteo.fecha));
}

async function leerDocumento(object: { json(): Promise<unknown> }): Promise<LoteriasChileDocument> {
  const doc = await object.json() as Partial<LoteriasChileDocument> | null;
  if (doc?.version !== 1 ||
      (doc.generadoEn !== null && (typeof doc.generadoEn !== 'string' || !Number.isFinite(Date.parse(doc.generadoEn)))) ||
      !Array.isArray(doc.loto) || !doc.loto.every(esSorteoLoto) || !ordenados(doc.loto) ||
      !Array.isArray(doc.kino) || !doc.kino.every(esSorteoKino) || !ordenados(doc.kino)) {
    throw new Error('Documento de loterías inválido o de versión desconocida');
  }
  return { version: 1, generadoEn: doc.generadoEn, loto: doc.loto, kino: doc.kino };
}

export async function readLoteriasChile() {
  try {
    const { env: { NEXT_INC_CACHE_R2_BUCKET: bucket } } = getCloudflareContext();
    const object = await bucket?.get(LOTERIAS_CHILE_KEY);
    if (object) return { documento: await leerDocumento(object), respaldo: false };
  } catch {
    // En build o ante una falla de R2 se muestra la copia de archivo.
  }
  return { documento: RESPALDO_LOTERIAS, respaldo: true };
}

export async function writeLoteriasChile(
  env: LoteriasEnv,
  actualizar: (anterior: LoteriasChileDocument) => LoteriasChileDocument,
) {
  const bucket = env.NEXT_INC_CACHE_R2_BUCKET;
  if (!bucket) throw new Error('Falta el bucket R2 de loterías');

  for (let intento = 0; intento < 3; intento++) {
    const object = await bucket.get(LOTERIAS_CHILE_KEY);
    const anterior = object ? await leerDocumento(object) : RESPALDO_LOTERIAS;
    const siguiente = actualizar(anterior);
    if (object && anterior === siguiente) return;
    // Los crons pueden solaparse. Vuelve a leer y combinar si ganó otra escritura.
    if (object && !object.httpEtag) throw new Error('R2 no devolvió el ETag de loterías');
    const onlyIf = object?.httpEtag
      ? new Headers({ 'If-Match': object.httpEtag })
      : new Headers({ 'If-None-Match': '*' });
    const escrito = await bucket.put(LOTERIAS_CHILE_KEY, JSON.stringify(siguiente), {
      httpMetadata: { contentType: 'application/json' },
      onlyIf,
    });
    if (escrito !== null) return;
  }
  throw new Error('Conflicto concurrente al guardar loterías en R2');
}
