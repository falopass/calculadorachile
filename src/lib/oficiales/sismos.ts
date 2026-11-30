// Cliente del servicio público FDSNWS del Centro Sismológico Nacional (U. de Chile).
// Documentación oficial del servicio: https://eew.csn.uchile.cl/fdsnws/event/1/

const CSN_EVENT_API = 'https://eew.csn.uchile.cl/fdsnws/event/1/query';
const FETCH_TIMEOUT_MS = 6_000;

export interface SismoEvento {
  id: string;
  fechaUtc: string;
  magnitud: number;
  profundidadKm: number;
  latitud: number;
  longitud: number;
  referencia: string;
}

/** Parser del formato texto FDSN: #EventID|Time|Latitude|Longitude|Depth/km|Author|Catalog|Contributor|ContributorID|MagType|Magnitude|MagAuthor|EventLocationName */
export function parseSismosText(text: string): SismoEvento[] {
  const out: SismoEvento[] = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim() || line.startsWith('#')) continue;
    const parts = line.split('|');
    if (parts.length < 13) continue;
    const magnitud = Number.parseFloat(parts[10]);
    const profundidadKm = Number.parseFloat(parts[4]);
    const latitud = Number.parseFloat(parts[2]);
    const longitud = Number.parseFloat(parts[3]);
    if (![magnitud, profundidadKm, latitud, longitud].every(Number.isFinite)) continue;
    out.push({
      id: parts[0],
      fechaUtc: parts[1],
      latitud,
      longitud,
      profundidadKm,
      magnitud,
      referencia: parts[12] || 'Chile',
    });
  }
  return out;
}

export async function fetchUltimosSismos(limit = 10): Promise<SismoEvento[]> {
  try {
    const params = new URLSearchParams({
      format: 'text',
      limit: String(limit),
      orderby: 'time',
    });
    const response = await fetch(`${CSN_EVENT_API}?${params}`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      headers: { Accept: 'text/plain', 'User-Agent': 'CalculaChile/1.0' },
    });
    if (response.status === 204) return [];
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return parseSismosText(await response.text()).slice(0, limit);
  } catch (error) {
    console.error(`[CSN] ${error instanceof Error ? error.message : 'error'}`);
    return [];
  }
}
