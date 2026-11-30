// Cliente CMF API Bancos v3. Documentación oficial:
// https://api.cmfchile.cl/documentacion/index.html
// La clave nunca se registra ni se incluye en logs.

import { withDeadline } from '@/lib/api/deadline';

const CMF_API = 'https://api.cmfchile.cl/api-sbifv3/recursos_api';
const FETCH_TIMEOUT_MS = 5_000;
const DEADLINE_MS = FETCH_TIMEOUT_MS + 1_000;

type CmfResource = 'uf' | 'utm' | 'dolar' | 'euro' | 'ipc' | 'tip' | 'tmc' | 'tab';

const PLURAL: Record<CmfResource, string> = {
  uf: 'UFs',
  utm: 'UTMs',
  dolar: 'Dolares',
  euro: 'Euros',
  ipc: 'IPCs',
  tip: 'TIPs',
  tmc: 'TMCs',
  tab: 'TABs',
};

export interface CmfEntry {
  valor: number;
  fecha: string;
  titulo?: string;
  subtitulo?: string;
  tipo?: string;
  hasta?: string;
}

/**
 * Convierte números CMF: "39.000,50", "36.679", "26.52" o "0,5" → number.
 * Regla de separadores: con decimal coma, los puntos son miles; sin coma,
 * un punto seguido de exactamente 3 dígitos es miles (UTM), mientras uno
 * seguido de 1–2 dígitos es decimal (tasas).
 */
export function parseCmfNumber(input: unknown): number | null {
  if (typeof input === 'number') return Number.isFinite(input) ? input : null;
  if (typeof input !== 'string') return null;
  const clean = input.trim();
  if (!clean) return null;
  let normalized: string;
  if (clean.includes(',')) {
    normalized = clean.replace(/\./g, '').replace(',', '.');
  } else if (/^-?\d{1,3}(\.\d{3})+$/.test(clean)) {
    normalized = clean.replace(/\./g, '');
  } else {
    normalized = clean;
  }
  const value = Number.parseFloat(normalized);
  return Number.isFinite(value) ? value : null;
}

function entriesFromPayload(resource: CmfResource, payload: unknown): CmfEntry[] {
  if (!payload || typeof payload !== 'object') return [];
  const rows = (payload as Record<string, unknown>)[PLURAL[resource]];
  if (!Array.isArray(rows)) return [];
  const out: CmfEntry[] = [];
  for (const row of rows) {
    if (!row || typeof row !== 'object') continue;
    const r = row as Record<string, unknown>;
    const valor = parseCmfNumber(r.Valor);
    const fecha = typeof r.Fecha === 'string' ? r.Fecha : '';
    if (valor == null || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) continue;
    out.push({
      valor,
      fecha,
      titulo: typeof r.Titulo === 'string' ? r.Titulo : undefined,
      subtitulo: typeof r.SubTitulo === 'string' ? r.SubTitulo : undefined,
      tipo: r.Tipo == null ? undefined : String(r.Tipo),
      hasta: typeof r.Hasta === 'string' ? r.Hasta : undefined,
    });
  }
  return out.sort((a, b) => b.fecha.localeCompare(a.fecha));
}

async function requestCmf(resource: CmfResource, suffix: string, apiKey: string): Promise<unknown> {
  const params = new URLSearchParams({ apikey: apiKey, formato: 'json' });
  const response = await fetch(`${CMF_API}/${resource}${suffix}?${params}`, {
    cache: 'no-store',
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    headers: { Accept: 'application/json', 'User-Agent': 'CalculaChile/1.0' },
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

/** Recurso CMF actual o mensual. Devuelve [] si falta clave o la fuente falla. */
export async function fetchCmfResource(
  resource: CmfResource,
  opts: { apiKey?: string; year?: number; month?: number } = {},
): Promise<CmfEntry[]> {
  const apiKey = opts.apiKey ?? process.env.CMF_API_KEY ?? '';
  if (!apiKey) return [];
  const suffix =
    opts.year && opts.month
      ? `/${opts.year}/${String(opts.month).padStart(2, '0')}`
      : opts.year
        ? `/${opts.year}`
        : '';
  try {
    return await withDeadline(
      requestCmf(resource, suffix, apiKey).then((payload) => entriesFromPayload(resource, payload)),
      DEADLINE_MS,
      [],
    );
  } catch (error) {
    console.error(`[CMF] ${resource}: ${error instanceof Error ? error.message : 'error'}`);
    return [];
  }
}

/** Última observación de un recurso simple. */
export async function fetchCmfLatest(
  resource: Exclude<CmfResource, 'tmc'>,
  apiKey?: string,
): Promise<CmfEntry | null> {
  const entries = await fetchCmfResource(resource, { apiKey });
  return entries[0] ?? null;
}

const TIPO_TMC_A_TRAMO: Record<string, string> = {
  // Códigos publicados por la CMF en la documentación TMC (15-03-2021).
  '45': 'no_reajustables_menor_50uf_mayor_90d',
  '44': 'no_reajustables_50_200uf_mayor_90d',
  '27': 'no_reajustables_mayor_200uf_menor_5000uf_mayor_90d',
  '35': 'no_reajustables_mayor_200uf_menor_5000uf_mayor_90d',
  '29': 'no_reajustables_mayor_5000uf_mayor_90d',
  '34': 'no_reajustables_mayor_5000uf_mayor_90d',
  '25': 'no_reajustables_mayor_5000uf_menor_90d',
  '21': 'reajustables_uf_menor_1_anio',
  '13': 'reajustables_uf_mayor_1_anio',
  '14': 'reajustables_uf_mayor_1_anio',
  '20': 'reajustables_uf_mayor_1_anio',
  '22': 'reajustables_uf_mayor_1_anio',
  '23': 'reajustables_uf_mayor_1_anio',
  '24': 'reajustables_uf_mayor_1_anio',
};

/**
 * Mapea una fila TMC al tramo interno usando el código oficial `Tipo`.
 * No se infiere por texto: los códigos cambiaron históricamente y las
 * descripciones por sí solas mezclan moneda, plazo y monto.
 */
export function tmcTramoKey(entry: Pick<CmfEntry, 'tipo'>): string | null {
  return entry.tipo ? (TIPO_TMC_A_TRAMO[entry.tipo] ?? null) : null;
}


/** Serie mensual de IPC de los últimos `years` años calendario, más reciente primero. */
export async function fetchCmfIpcSerie(apiKey?: string, years = 2): Promise<CmfEntry[]> {
  const year = new Date().getUTCFullYear();
  const groups = await Promise.all(
    Array.from({ length: years }, (_, i) => fetchCmfResource('ipc', { apiKey, year: year - i })),
  );
  return groups.flat().sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, years * 12);
}

/** TMC del mes actual como mapa de tramos; conserva la fecha de vigencia. */
export async function fetchCmfTmc(apiKey?: string): Promise<{
  fecha: string;
  tramos: Record<string, number>;
  filas: CmfEntry[];
} | null> {
  const now = new Date();
  const entries = await fetchCmfResource('tmc', {
    apiKey,
    year: now.getUTCFullYear(),
    month: now.getUTCMonth() + 1,
  });
  if (!entries.length) return null;
  const latestDate = entries[0].fecha;
  const current = entries.filter((e) => e.fecha === latestDate);
  const tramos: Record<string, number> = {};
  for (const entry of current) {
    const key = tmcTramoKey(entry);
    if (key && tramos[key] == null) tramos[key] = entry.valor;
  }
  return Object.keys(tramos).length ? { fecha: latestDate, tramos, filas: current } : null;
}
