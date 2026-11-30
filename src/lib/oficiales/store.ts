// Acceso al documento consolidado de datos oficiales en R2.

import { getCloudflareContext } from '@opennextjs/cloudflare';
import type { IndicadorOficial, IndicadorOficialKey, OfficialDataDocument } from './types';

export const OFFICIAL_DATA_KEY = 'app-values/official-data.json';
const MAX_AGE_MS = 36 * 60 * 60 * 1000;

export async function readOfficialData(env?: {
  NEXT_INC_CACHE_R2_BUCKET?: { get(key: string): Promise<{ json(): Promise<unknown> } | null> };
}): Promise<OfficialDataDocument | null> {
  try {
    const bucket = env?.NEXT_INC_CACHE_R2_BUCKET ?? getCloudflareContext().env.NEXT_INC_CACHE_R2_BUCKET;
    const object = await bucket?.get(OFFICIAL_DATA_KEY);
    if (!object) return null;
    const doc = (await object.json()) as OfficialDataDocument;
    if (doc?.version !== 1 || !doc.indicadores) return null;
    return doc;
  } catch {
    return null;
  }
}

export async function writeOfficialData(
  doc: OfficialDataDocument,
  env?: { NEXT_INC_CACHE_R2_BUCKET?: { put(key: string, value: string, options?: unknown): Promise<unknown> } },
): Promise<boolean> {
  try {
    const bucket = env?.NEXT_INC_CACHE_R2_BUCKET ?? getCloudflareContext().env.NEXT_INC_CACHE_R2_BUCKET;
    if (!bucket) return false;
    await bucket.put(OFFICIAL_DATA_KEY, JSON.stringify(doc), {
      httpMetadata: { contentType: 'application/json' },
    });
    return true;
  } catch {
    return false;
  }
}

export async function getOfficialIndicator(
  key: IndicadorOficialKey,
): Promise<IndicadorOficial | null> {
  const doc = await readOfficialData();
  const indicator = doc?.indicadores[key];
  if (!indicator || !Number.isFinite(indicator.valor) || !indicator.fecha) return null;
  const generated = Date.parse(doc?.generatedAt ?? '');
  // El dato mensual puede tener semanas de antigüedad; el límite aplica al pipeline,
  // no a la fecha de observación.
  if (Number.isFinite(generated) && Date.now() - generated > MAX_AGE_MS) return null;
  return indicator;
}
