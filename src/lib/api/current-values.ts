// ============================================
// Valores económicos actuales (server-side)
// ----------------------------------------------
// Lógica compartida entre `GET /api/values` y las
// páginas SSR que necesitan UF/UTM/dólar frescos
// (ej. conversores con valor en el HTML).
//
// Prioridad por campo: BCentral → Mindicador →
// FALLBACK_VALUES (snapshot diario del repo).
// ============================================

import { PHASE_PRODUCTION_BUILD } from 'next/constants';
import { getCloudflareContext } from '@opennextjs/cloudflare';
import { fetchAllCurrentValues } from './bcentral';
import { fetchMindicadorValores } from './mindicador';
import { FALLBACK_VALUES } from '@/lib/values/fallback';
import { fetchCmfLatest } from '@/lib/oficiales/cmf';

/** Origen de cada campo en la respuesta. */
export type ValuesSource = 'cmf' | 'bcentral' | 'mindicador' | 'fallback';

export interface ValuesResponse {
  uf: number;
  utm: number;
  dolar: { observado: number; venta: number };
  /** Paridad EUR/CLP (Euro observado). */
  euro: number;
  updatedAt: string;
  /**
   * Día (AAAA-MM-DD, America/Santiago) al que corresponde `uf` según la
   * fuente que lo entregó (el del snapshot si cayó al respaldo). Opcional
   * y aditivo: los consumidores anteriores lo ignoran.
   */
  ufFecha?: string;
  /** Fuente "predominante" (la que entregó UF). Compatible con la API anterior. */
  source: ValuesSource;
  /** Detalle por campo: útil para diagnóstico. */
  freshness: {
    uf: ValuesSource;
    utm: ValuesSource;
    dolarObservado: ValuesSource;
    dolarVenta: ValuesSource;
    euro: ValuesSource;
  };
  /** Salud del pipeline de valores. Los consumidores UI la ignoran. */
  health?: ValuesHealth;
}

export interface ValuesHealth {
  /** ISO del snapshot de fallback que está en uso (o null si no hay). */
  snapshotAsOf: string | null;
  /** Horas desde `snapshotAsOf`, 1 decimal. null si falta o es inválido. */
  snapshotAgeHours: number | null;
  /** Snapshot más viejo que SNAPSHOT_STALE_HOURS (o sin fecha). */
  stale: boolean;
  /** Todos los campos salieron del fallback estático. */
  allFallback: boolean;
  /** `stale` o (todo en fallback y snapshot con más de ALL_FALLBACK_ALERT_HOURS). */
  alert: boolean;
}

/** Horas de antigüedad del snapshot que lo declaran obsoleto. */
export const SNAPSHOT_STALE_HOURS = 48;
/** Horas de antigüedad que alertan cuando todas las fuentes cayeron al fallback. */
export const ALL_FALLBACK_ALERT_HOURS = 24;

/**
 * Evalúa la frescura del pipeline de valores a partir del detalle por
 * campo (`freshness`) y la fecha del snapshot estático.
 *
 * Pensado para telemetría server-side: el resultado se adjunta como
 * `values.health` y, cuando `alert` es true, se loguea una vez por
 * request. Pura y determinista (inyectar `now` en tests).
 */
export function getValuesHealth(
  freshness: ValuesResponse['freshness'],
  snapshotAsOf: string | undefined,
  now = new Date(),
): ValuesHealth {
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

export interface CurrentValues {
  /** Contrato exacto que expone `GET /api/values`. */
  values: ValuesResponse;
  /** Fecha del dato según la fuente que lo entregó (ISO). Solo uso interno. */
  dates: { uf?: string; utm?: string; dolar?: string };
  /** Fuente por indicador, alineada con `dates`. */
  indicatorSources: { uf: ValuesSource; utm: ValuesSource; dolar: ValuesSource };
}

/**
 * Últimos valores en vivo persistidos por los route handlers en el bucket
 * R2 del incremental cache. Los renders estáticos ISR no pueden llamar a
 * las fuentes (el fetch enruta al Data Cache, que falla en el Worker),
 * pero el binding R2 sí responde en ese contexto: así el SSR muestra
 * valores frescos sin tocar la red.
 */
const LAST_LIVE_KEY = 'app-values/last-live.json';
/** Edad máxima de lo persistido para usarlo en SSR (ms). */
const LAST_LIVE_MAX_AGE_MS = 6 * 60 * 60 * 1000;

async function readLastLiveValues(): Promise<CurrentValues | null> {
  try {
    const bucket = getCloudflareContext().env.NEXT_INC_CACHE_R2_BUCKET;
    const object = await bucket?.get(LAST_LIVE_KEY);
    if (!object) return null;
    const stored = (await object.json()) as CurrentValues;
    const updatedAtMs = Date.parse(stored?.values?.updatedAt ?? '');
    if (!Number.isFinite(updatedAtMs)) return null;
    if (Date.now() - updatedAtMs > LAST_LIVE_MAX_AGE_MS) return null;
    // `updatedAt` queda como la hora de origen del dato, no la del render.
    stored.values.health = getValuesHealth(stored.values.freshness, FALLBACK_VALUES.asOf);
    return stored;
  } catch {
    return null;
  }
}

function persistLastLiveValues(current: CurrentValues): void {
  try {
    const { env, ctx } = getCloudflareContext();
    const put = env.NEXT_INC_CACHE_R2_BUCKET?.put(LAST_LIVE_KEY, JSON.stringify(current), {
      httpMetadata: { contentType: 'application/json' },
    });
    if (put) ctx.waitUntil(put);
  } catch {
    // Fuera de contexto Cloudflare (tests, build): persistir es best-effort.
  }
}

/**
 * Normaliza una fecha de indicador para compararla en America/Santiago.
 *
 * BCentral entrega solo el día (`YYYY-MM-DD`); `new Date('2026-09-23')`
 * cae a medianoche UTC, que en Santiago es el día anterior (21:00 del
 * 22-09). Para no correr la fecha, un valor "solo fecha" se convierte al
 * instante `YYYY-MM-DDT12:00:00.000Z`, que sigue siendo el mismo día
 * calendario en America/Santiago. Los instantes ISO completos (ej. los de
 * Mindicador `2026-09-23T03:00:00.000Z`) se devuelven sin cambios.
 */
export function normalizeIndicatorDate(date: string | null | undefined): string | undefined {
  if (!date) return undefined;
  if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return `${date}T12:00:00.000Z`;
  }
  return date;
}

/**
 * Día calendario en America/Santiago ('AAAA-MM-DD') de una fecha de
 * indicador ya normalizada con `normalizeIndicatorDate`.
 */
export function fechaIndicadorSantiago(date: string | undefined): string | undefined {
  if (!date) return undefined;
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return undefined;
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Santiago' }).format(d);
}

/**
 * Obtiene UF, UTM, dólar y euro con la misma estrategia del route
 * handler: BCentral (si hay credenciales) → Mindicador → fallback.
 *
 * El prerender solo usa el snapshot: Next espera las revalidaciones del
 * fetch-cache aunque la aplicación ya haya devuelto el respaldo.
 */
export async function getCurrentValues(opts: { live?: boolean } = {}): Promise<CurrentValues> {
  // En un render estático ISR los fetch a las fuentes no corren en vivo
  // (Next los enruta al Data Cache, que en el Worker caía a respaldo):
  // las páginas prerenderizadas usan los últimos valores vivos guardados
  // en R2 por los route handlers (o el snapshot si aún no hay) y el
  // cliente hidrata desde /api/values.
  const isBuild = process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD;
  const useLiveSources = (opts.live ?? false) && !isBuild;
  if (!useLiveSources && !isBuild) {
    const stored = await readLastLiveValues();
    if (stored) return stored;
  }
  const [cmfUf, cmfUtm, cmfDolar, cmfEuro, bcentral, mindicador] = useLiveSources
    ? await Promise.all([
        fetchCmfLatest('uf').catch(() => null),
        fetchCmfLatest('utm').catch(() => null),
        fetchCmfLatest('dolar').catch(() => null),
        fetchCmfLatest('euro').catch(() => null),
        fetchAllCurrentValues().catch((error) => {
          console.error('[/api/values] BCentral error:', error);
          return null;
        }),
        fetchMindicadorValores(),
      ])
    : [null, null, null, null, null, null];

  // 3. Resolver cada campo con prioridad CMF → BCentral → Mindicador → fallback
  const pick = <T>(
    cmfVal: T | null | undefined,
    bcentralVal: T | null | undefined,
    mindicadorVal: T | null | undefined,
    fallback: T,
  ): { value: T; source: ValuesSource } => {
    if (cmfVal != null) return { value: cmfVal, source: 'cmf' };
    if (bcentralVal != null) return { value: bcentralVal, source: 'bcentral' };
    if (mindicadorVal != null) return { value: mindicadorVal, source: 'mindicador' };
    return { value: fallback, source: 'fallback' };
  };

  const uf = pick(cmfUf?.valor, bcentral?.uf, mindicador?.uf, FALLBACK_VALUES.uf);
  const utm = pick(cmfUtm?.valor, bcentral?.utm, mindicador?.utm, FALLBACK_VALUES.utm);
  const dolarObs = pick(
    cmfDolar?.valor,
    bcentral?.dolar.observado,
    mindicador?.dolar,
    FALLBACK_VALUES.dolar.observado,
  );
  // Dólar venta: BCentral lo entrega separado, Mindicador no.
  // Si BCentral falla, derivamos venta a partir del observado de
  // Mindicador con un margen conservador del 0.65% (típico spread).
  const venta = pick(
    null,
    bcentral?.dolar.venta,
    mindicador?.dolar != null ? Math.round(mindicador.dolar * 1.0065 * 100) / 100 : null,
    FALLBACK_VALUES.dolar.venta,
  );
  // Euro: BCentral expone serie diaria oficial; Mindicador la replica.
  const euro = pick(cmfEuro?.valor, bcentral?.euro, mindicador?.euro, FALLBACK_VALUES.euro);

  // Fecha del dato según la fuente ganadora por indicador. Si el valor
  // vino del fallback estático, usamos su día de observación en el
  // snapshot (no el `asOf` del job, que puede ser posterior).
  const pickDate = (
    source: ValuesSource,
    cmfFecha: string | null | undefined,
    bcentralFecha: string | null | undefined,
    mindicadorFecha: string | null | undefined,
    fallbackFecha: string | undefined,
  ): string | undefined => {
    if (source === 'cmf') return cmfFecha ?? undefined;
    if (source === 'bcentral') return bcentralFecha ?? undefined;
    if (source === 'mindicador') return mindicadorFecha ?? mindicador?.asOf ?? undefined;
    return fallbackFecha ?? FALLBACK_VALUES.asOf;
  };

  const freshness = {
    uf: uf.source,
    utm: utm.source,
    dolarObservado: dolarObs.source,
    dolarVenta: venta.source,
    euro: euro.source,
  };
  const health = getValuesHealth(freshness, FALLBACK_VALUES.asOf);
  if (health.alert) {
    // Telemetría: un log por request cuando el pipeline está degradado.
    // Sin credenciales ni URLs: solo orígenes por campo y edad del snapshot.
    console.error('[values-alert]', JSON.stringify({ ...health, sources: freshness }));
  }

  const ufDate = normalizeIndicatorDate(
    pickDate(
      uf.source,
      cmfUf?.fecha,
      bcentral?.fechas.uf,
      mindicador?.fechas.uf,
      FALLBACK_VALUES.observedAsOf.uf,
    ),
  );

  const current: CurrentValues = {
    values: {
      uf: uf.value,
      utm: utm.value,
      dolar: {
        observado: dolarObs.value,
        venta: venta.value,
      },
      euro: euro.value,
      updatedAt: new Date().toISOString(),
      ufFecha: fechaIndicadorSantiago(ufDate),
      // La "fuente predominante" sigue la del UF, que es la más visible.
      source: uf.source,
      freshness,
      health,
    },
    dates: {
      uf: ufDate,
      utm: normalizeIndicatorDate(
        pickDate(
          utm.source,
          cmfUtm?.fecha,
          bcentral?.fechas.utm,
          mindicador?.fechas.utm,
          FALLBACK_VALUES.observedAsOf.utm,
        ),
      ),
      dolar: normalizeIndicatorDate(
        pickDate(
          dolarObs.source,
          cmfDolar?.fecha,
          bcentral?.fechas.dolar,
          mindicador?.fechas.dolar,
          FALLBACK_VALUES.observedAsOf.dolarObservado,
        ),
      ),
    },
    indicatorSources: {
      uf: uf.source,
      utm: utm.source,
      dolar: dolarObs.source,
    },
  };

  // Persistir solo si hay al menos un campo vivo: un resultado íntegramente
  // de respaldo no debe pisar los últimos valores reales guardados.
  if (useLiveSources && !health.allFallback) persistLastLiveValues(current);
  return current;
}
