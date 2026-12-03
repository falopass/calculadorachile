// ============================================
// Serie oficial diaria de UF y frescura en America/Santiago
// ----------------------------------------------
// Resuelve el valor oficial publicado de la UF para cualquier día
// calendario chileno presente en las series del repo (generadas
// desde el Banco Central / espejo Mindicador) y verifica la frescura
// por día calendario de Chile (America/Santiago) para evitar desfases
// de 24 h al cruzar la medianoche en UTC.
// ============================================

import ufDiaria2026 from './uf-diaria-2026.json';
import ufDiaria2027 from './uf-diaria-2027.json';
import { partesSantiago } from './fecha-santiago';
import type { CurrentValues } from '@/lib/api/current-values';
import { FALLBACK_VALUES } from './fallback';

export interface UfDiariaEntry {
  fecha: string;
  valor: number;
}

export interface UfMananaInfo {
  fecha: string;
  valor: number;
  variacionCLP?: number;
  variacionPct?: number;
}

interface UfSerieArchivo {
  serie: UfDiariaEntry[];
}

const UF_MIN = 10_000;
const UF_MAX = 100_000;
const STORE_MAX_AGE_MS = 6 * 60 * 60 * 1000;
const API_MAX_SMAXAGE_SEC = 15 * 60; // 15 min
const API_MAX_SWR_SEC = 5 * 60; // 5 min (nunca 86400 s cruzando medianoche)
const SNAPSHOT_STALE_HOURS = 48;
const ALL_FALLBACK_ALERT_HOURS = 24;

const UF_POR_FECHA: ReadonlyMap<string, number> = (() => {
  const map = new Map<string, number>();
  const archivos = [ufDiaria2026 as UfSerieArchivo, ufDiaria2027 as UfSerieArchivo];
  for (const archivo of archivos) {
    for (const item of archivo?.serie ?? []) {
      if (
        typeof item?.fecha === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(item.fecha) &&
        typeof item?.valor === 'number' &&
        Number.isFinite(item.valor) &&
        item.valor >= UF_MIN &&
        item.valor <= UF_MAX
      ) {
        map.set(item.fecha, item.valor);
      }
    }
  }
  return map;
})();

/** Día calendario actual en America/Santiago como YYYY-MM-DD. */
export function fechaHoySantiago(now: Date = new Date()): string {
  const { year, month, day } = partesSantiago(now);
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/** Día calendario en America/Santiago (YYYY-MM-DD) de una fecha ISO o solo-día. */
function diaCalendarioSantiago(date: string | undefined): string | undefined {
  if (!date) return undefined;
  if (/^\d{4}-\d{2}-\d{2}$/.test(date)) return date;
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return undefined;
  return fechaHoySantiago(parsed);
}

/** Suma `days` días calendario a una fecha ISO YYYY-MM-DD sin desvío por DST. */
export function sumarDiasISO(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T12:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/**
 * Segundos restantes hasta la próxima medianoche (00:00) en America/Santiago.
 * Permite acotar `s-maxage` y `stale-while-revalidate` para que el caché CDN
 * no arrastre valores del día anterior después de las 00:00 hora de Chile.
 */
export function segundosHastaMedianocheSantiago(now: Date = new Date()): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Santiago',
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(now);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  const hour = get('hour') % 24;
  const minute = get('minute');
  const second = get('second');
  const elapsed = hour * 3600 + minute * 60 + second;
  return Math.max(1, 86_400 - elapsed);
}

/** Busca el valor oficial publicado de la UF para un día YYYY-MM-DD exacto. */
export function getUfDiariaOficial(isoDate: string): UfDiariaEntry | null {
  const valor = UF_POR_FECHA.get(isoDate);
  if (valor === undefined) return null;
  return { fecha: isoDate, valor };
}

/**
 * Valor oficial de la UF para el día siguiente a `hoyIso` (YYYY-MM-DD),
 * solo si ya está publicado en la serie oficial del repo (BCCh publica
 * del día 10 al día 9 del mes siguiente). Nunca estima ni inventa cifras.
 */
export function getUfMananaOficial(hoyIso: string, valorHoy?: number): UfMananaInfo | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(hoyIso)) return null;
  const mananaIso = sumarDiasISO(hoyIso, 1);
  const entry = getUfDiariaOficial(mananaIso);
  if (!entry) return null;

  const base = valorHoy && valorHoy > 0 ? valorHoy : UF_POR_FECHA.get(hoyIso);
  if (base && base > 0) {
    const variacionCLP = Math.round((entry.valor - base) * 100) / 100;
    const variacionPct = Math.round(((entry.valor - base) / base) * 10_000) / 100;
    return { fecha: entry.fecha, valor: entry.valor, variacionCLP, variacionPct };
  }
  return { fecha: entry.fecha, valor: entry.valor };
}

/**
 * Comprueba si un `CurrentValues` leído desde R2 (`official-data.json` o
 * `last-live.json`) está realmente vigente para el día calendario actual
 * de Chile (`America/Santiago`).
 *
 * Previene el desfase de 24 h cuando el cron de R2 aún conserva el cierre
 * del día anterior (p. ej. 22:00 UTC del 2-dic servido el 3-dic).
 */
export function isStoredValuesFreshForSantiago(
  stored: CurrentValues | null | undefined,
  now: Date = new Date(),
): stored is CurrentValues {
  if (!stored) return false;
  if (stored.values.health?.allFallback) return false;
  if (stored.indicatorSources.uf === 'fallback') return false;

  const hoy = fechaHoySantiago(now);
  const ufFecha = stored.values.ufFecha ?? diaCalendarioSantiago(stored.dates.uf);
  if (!ufFecha || ufFecha < hoy) return false;

  const updatedAtMs = Date.parse(stored.values.updatedAt ?? '');
  if (!Number.isFinite(updatedAtMs)) return false;
  if (now.getTime() - updatedAtMs > STORE_MAX_AGE_MS) return false;
  if (fechaHoySantiago(new Date(updatedAtMs)) < hoy) return false;

  return true;
}

function computeHealth(
  freshness: CurrentValues['values']['freshness'],
  snapshotAsOf: string | undefined,
  now: Date,
) {
  const asOfMs = snapshotAsOf ? Date.parse(snapshotAsOf) : NaN;
  const snapshotAgeHours = Number.isFinite(asOfMs)
    ? Math.round(((now.getTime() - asOfMs) / 3_600_000) * 10) / 10
    : null;
  const stale = snapshotAgeHours === null || snapshotAgeHours > SNAPSHOT_STALE_HOURS;
  const allFallback = Object.values(freshness).every((s) => s === 'fallback');
  const alert =
    stale ||
    (allFallback && snapshotAgeHours !== null && snapshotAgeHours > ALL_FALLBACK_ALERT_HOURS);
  return {
    snapshotAsOf: snapshotAsOf ?? null,
    snapshotAgeHours,
    stale,
    allFallback,
    alert,
  };
}

/**
 * Si la UF resuelta corresponde a un día anterior a hoy en America/Santiago
 * (o cayó a respaldo), la concilia con la serie diaria oficial publicada del
 * Banco Central (`uf-diaria-*.json`) para hoy, sin alterar los demás campos.
 */
export function reconciliarUfDelDia(
  current: CurrentValues,
  now: Date = new Date(),
  opts: { onlyIfFallback?: boolean } = {},
): CurrentValues {
  const hoy = fechaHoySantiago(now);
  const ufFechaActual = current.values.ufFecha ?? diaCalendarioSantiago(current.dates.uf);
  const esRespaldo = current.indicatorSources.uf === 'fallback';
  const esAtrasada = !ufFechaActual || ufFechaActual < hoy;

  if (opts.onlyIfFallback ? !esRespaldo : !esRespaldo && !esAtrasada) {
    return current;
  }

  const oficialHoy = getUfDiariaOficial(hoy);
  if (!oficialHoy) return current;

  const freshness = {
    ...current.values.freshness,
    uf: 'bcentral' as const,
  };

  return {
    ...current,
    values: {
      ...current.values,
      uf: oficialHoy.valor,
      ufFecha: oficialHoy.fecha,
      source: 'bcentral',
      freshness,
      health: computeHealth(freshness, FALLBACK_VALUES.asOf, now),
    },
    dates: {
      ...current.dates,
      uf: `${oficialHoy.fecha}T12:00:00.000Z`,
    },
    indicatorSources: {
      ...current.indicatorSources,
      uf: 'bcentral',
    },
  };
}

/**
 * Headers de caché para `/api/values`: TTL máximo de 15 min y SWR de 5 min,
 * ambos acotados a la medianoche de America/Santiago para que el CDN nunca
 * sirva el valor del día anterior durante horas después del cambio de fecha.
 */
export function buildValuesCacheHeaders(
  allFallback: boolean,
  now: Date = new Date(),
): { 'Cache-Control': string; 'CDN-Cache-Control': string } {
  const untilMidnight = segundosHastaMedianocheSantiago(now);
  if (allFallback) {
    const sMaxAge = Math.min(120, untilMidnight);
    const swr = Math.min(180, Math.max(0, untilMidnight - sMaxAge));
    const swrPart = swr > 0 ? `, stale-while-revalidate=${swr}` : '';
    return {
      'Cache-Control': `public, max-age=30, s-maxage=${sMaxAge}${swrPart}`,
      'CDN-Cache-Control': `public, s-maxage=${sMaxAge}${swrPart}`,
    };
  }
  const sMaxAge = Math.min(API_MAX_SMAXAGE_SEC, untilMidnight);
  const swr = Math.min(API_MAX_SWR_SEC, Math.max(0, untilMidnight - sMaxAge));
  const swrPart = swr > 0 ? `, stale-while-revalidate=${swr}` : '';
  return {
    'Cache-Control': `public, s-maxage=${sMaxAge}${swrPart}`,
    'CDN-Cache-Control': `public, s-maxage=${sMaxAge}${swrPart}`,
  };
}
