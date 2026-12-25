// ============================================
// Tracking anónimo first-party para alianzas OMIL (ej. OMIL Pudahuel)
// ----------------------------------------------
// Almacena eventos agregables y sin PII en R2 bajo `omil-metrics/{partner}/{YYYY-MM-DD}/`,
// fuera del prefijo `incremental-cache/` (no expira con la regla de 14 días).
// Cumple Ley 21.719: sin IPs, sin RUT, sin nombres ni cookies de rastreo.
// ============================================

import { getCloudflareContext } from '@opennextjs/cloudflare';

export type OmilChannel = 'qr' | 'redes' | 'directo';
export type OmilEventType =
  | 'redirect_click'
  | 'qr_scan'
  | 'page_open'
  | 'calc_click'
  | 'stay';

export interface OmilPartnerConfig {
  id: string;
  nombre: string;
  landingPath: string;
  utmSource: string;
  utmCampaign: string;
  slugs: Record<string, { channel: OmilChannel; event: 'redirect_click' | 'qr_scan' }>;
}

export const OMIL_PARTNERS: Record<string, OmilPartnerConfig> = {
  'omil-pudahuel': {
    id: 'omil-pudahuel',
    nombre: 'OMIL Pudahuel',
    landingPath: '/omil-pudahuel',
    utmSource: 'omil_pudahuel',
    utmCampaign: 'difusion_laboral_2026',
    slugs: {
      'omil-pudahuel': { channel: 'redes', event: 'redirect_click' },
      'omil-pudahuel-qr': { channel: 'qr', event: 'qr_scan' },
    },
  },
};

export const OMIL_ALLOWED_CALC_TARGETS = new Set<string>([
  'calculadora-sueldo-liquido',
  'calculadora-finiquito',
  'calculadora-seguro-cesantia',
  'calculadora-sueldo-part-time',
  'calculadora-boleta-honorarios',
  'calculadora-licencia-medica',
  'calculadora-horas-extra',
  'calculadora-subsidio-unificado-empleo',
  'calculadora-vacaciones-proporcionales',
]);

/** Palabra corta que va impresa en cada pieza -> calculadora a la que lleva. */
export const OMIL_SHORT_TOPICS: Record<string, string> = {
  sueldo: 'calculadora-sueldo-liquido',
  finiquito: 'calculadora-finiquito',
  cesantia: 'calculadora-seguro-cesantia',
  'horas-extra': 'calculadora-horas-extra',
  'part-time': 'calculadora-sueldo-part-time',
  honorarios: 'calculadora-boleta-honorarios',
  licencia: 'calculadora-licencia-medica',
  vacaciones: 'calculadora-vacaciones-proporcionales',
  subsidio: 'calculadora-subsidio-unificado-empleo',
};

export interface OmilMetricEvent {
  partner: string;
  event: OmilEventType;
  channel: OmilChannel;
  day: string;
  ts: string;
  target?: string;
  staySeconds?: number;
}

export interface OmilR2Bucket {
  put(objectId: string, value: string, options?: unknown): Promise<unknown>;
  get(objectId: string): Promise<{ json(): Promise<unknown> } | null>;
  list(options?: { prefix?: string; cursor?: string; limit?: number }): Promise<{
    objects: Array<{ key: string }>;
    truncated: boolean;
    cursor?: string;
  }>;
}

const BOT_UA_RE =
  /bot|crawl|spider|slurp|facebookexternalhit|facebot|whatsapp|telegrambot|twitterbot|linkedinbot|slackbot|discordbot|pinterest|preview|headless|lighthouse|pagespeed|curl|wget|python-urllib|uptime/i;

const VALID_EVENTS = new Set<OmilEventType>([
  'redirect_click',
  'qr_scan',
  'page_open',
  'calc_click',
  'stay',
]);
const VALID_CHANNELS = new Set<OmilChannel>(['qr', 'redes', 'directo']);

export function isAutomatedUserAgent(userAgent: string | null): boolean {
  if (!userAgent) return false;
  return BOT_UA_RE.test(userAgent);
}

export function santiagoDayIso(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Santiago',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const y = parts.find((p) => p.type === 'year')?.value ?? '2026';
  const m = parts.find((p) => p.type === 'month')?.value ?? '01';
  const d = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${y}-${m}-${d}`;
}

export interface OmilRedirectTarget {
  partner: OmilPartnerConfig;
  channel: OmilChannel;
  event: 'redirect_click' | 'qr_scan';
  destinationPath: string;
  /** Solo en enlaces cortos por tema. */
  calculatorSlug?: string;
}

/** Un tema desconocido o mal escrito lleva a la portada, nunca a un 404. */
export function resolveShortLink(
  partnerId: string,
  segments: readonly string[],
): OmilRedirectTarget {
  const partner = OMIL_PARTNERS[partnerId];
  const clean = segments.map((s) => s.trim().toLowerCase());
  const isQr = clean.at(-1) === 'qr';
  const calculatorSlug = Object.hasOwn(OMIL_SHORT_TOPICS, clean[0] ?? '')
    ? OMIL_SHORT_TOPICS[clean[0]]
    : undefined;
  const channel: OmilChannel = isQr ? 'qr' : 'redes';
  const qs = new URLSearchParams({
    utm_source: partner.utmSource,
    utm_medium: channel,
    utm_campaign: partner.utmCampaign,
  });
  const path = calculatorSlug ? `/calculadoras/${calculatorSlug}` : partner.landingPath;
  return {
    partner,
    channel,
    event: isQr ? 'qr_scan' : 'redirect_click',
    destinationPath: `${path}?${qs.toString()}`,
    ...(calculatorSlug ? { calculatorSlug } : {}),
  };
}

export function resolveRedirectSlug(slug: string): OmilRedirectTarget | null {
  const clean = slug.trim().toLowerCase();
  for (const partner of Object.values(OMIL_PARTNERS)) {
    const match = partner.slugs[clean];
    if (match) {
      const qs = new URLSearchParams({
        utm_source: partner.utmSource,
        utm_medium: match.channel,
        utm_campaign: partner.utmCampaign,
      });
      return {
        partner,
        channel: match.channel,
        event: match.event,
        destinationPath: `${partner.landingPath}?${qs.toString()}`,
      };
    }
  }
  return null;
}

function resolveBucket(bucket?: OmilR2Bucket): OmilR2Bucket | null {
  if (bucket) return bucket;
  try {
    const { env: bindings } = getCloudflareContext();
    const typed = bindings as { NEXT_INC_CACHE_R2_BUCKET?: OmilR2Bucket };
    return typed.NEXT_INC_CACHE_R2_BUCKET ?? null;
  } catch {
    return null;
  }
}

/**
 * Codifica metadatos agregables en el identificador de objeto R2 para poder
 * sumar decenas de miles de eventos solo con `r2.list()` (sin N lecturas `get`).
 */
export function buildOmilObjectId(payload: OmilMetricEvent, ms: number, rand: string): string {
  const stayPart = payload.staySeconds ? String(payload.staySeconds) : '0';
  const targetPart = payload.target ? payload.target.replace(/[^a-z0-9-]/gi, '') : '-';
  return `omil-metrics/${payload.partner}/${payload.day}/${ms}-${rand}~${payload.event}~${payload.channel}~${stayPart}~${targetPart}.json`;
}

export function parseOmilEventFromObjectId(
  partner: string,
  objectId: string,
): OmilMetricEvent | null {
  const prefix = `omil-metrics/${partner}/`;
  if (!objectId.startsWith(prefix) || !objectId.endsWith('.json')) return null;
  const rest = objectId.slice(prefix.length, -'.json'.length);
  const slashIdx = rest.indexOf('/');
  if (slashIdx <= 0) return null;
  const day = rest.slice(0, slashIdx);
  const filename = rest.slice(slashIdx + 1);
  const parts = filename.split('~');
  if (parts.length !== 5) return null;

  const [msRand, evRaw, chRaw, stayRaw, targetRaw] = parts;
  const ev = evRaw as OmilEventType;
  const ch = chRaw as OmilChannel;
  if (!VALID_EVENTS.has(ev) || !VALID_CHANNELS.has(ch)) return null;

  const ms = Number.parseInt(msRand.split('-')[0] ?? '0', 10);
  const ts = Number.isFinite(ms) && ms > 0 ? new Date(ms).toISOString() : `${day}T00:00:00.000Z`;
  const stayNum = Number.parseInt(stayRaw, 10);

  return {
    partner,
    event: ev,
    channel: ch,
    day,
    ts,
    ...(targetRaw && targetRaw !== '-' ? { target: targetRaw } : {}),
    ...(Number.isFinite(stayNum) && stayNum > 0 ? { staySeconds: stayNum } : {}),
  };
}

export async function recordOmilEvent(
  input: {
    partner: string;
    event: OmilEventType;
    channel: OmilChannel;
    target?: string;
    staySeconds?: number;
    now?: Date;
  },
  bucket?: OmilR2Bucket,
): Promise<boolean> {
  if (!OMIL_PARTNERS[input.partner]) return false;
  const r2 = resolveBucket(bucket);
  if (!r2) return false;

  const now = input.now ?? new Date();
  const day = santiagoDayIso(now);
  const rand = Math.random().toString(36).slice(2, 10);

  const payload: OmilMetricEvent = {
    partner: input.partner,
    event: input.event,
    channel: input.channel,
    day,
    ts: now.toISOString(),
    ...(input.target ? { target: input.target.slice(0, 80) } : {}),
    ...(typeof input.staySeconds === 'number' && Number.isFinite(input.staySeconds)
      ? { staySeconds: Math.max(1, Math.min(1800, Math.round(input.staySeconds))) }
      : {}),
  };

  const objectId = buildOmilObjectId(payload, now.getTime(), rand);

  try {
    await r2.put(objectId, JSON.stringify(payload), {
      httpMetadata: { contentType: 'application/json' },
    });
    return true;
  } catch {
    return false;
  }
}

export interface OmilStatsSummary {
  partner: string;
  generatedAt: string;
  eventsRead: number;
  truncated: boolean;
  nextCursor?: string;
  totals: {
    qrScans: number;
    linkClicks: number;
    totalRedirects: number;
    pageOpens: number;
    pageOpensByChannel: Record<OmilChannel, number>;
    calculatorClicks: number;
    staySamples: number;
    avgStaySeconds: number;
    medianStaySeconds: number;
  };
  topCalculators: Array<{ slug: string; clicks: number }>;
  /** Visitas desde los enlaces cortos por tema, separadas en QR y redes. */
  shortLinks: Array<{ slug: string; qr: number; redes: number }>;
  byDay: Array<{
    day: string;
    qrScans: number;
    linkClicks: number;
    pageOpens: number;
    calculatorClicks: number;
    avgStaySeconds: number;
  }>;
}

export function aggregateOmilEvents(
  partner: string,
  events: readonly OmilMetricEvent[],
  now: Date = new Date(),
  meta?: { truncated?: boolean; nextCursor?: string },
): OmilStatsSummary {
  let qrScans = 0;
  let linkClicks = 0;
  let pageOpens = 0;
  let calculatorClicks = 0;
  const pageOpensByChannel: Record<OmilChannel, number> = { qr: 0, redes: 0, directo: 0 };
  const stays: number[] = [];
  const calcMap = new Map<string, number>();
  const shortLinkMap = new Map<string, { qr: number; redes: number }>();
  const dayMap = new Map<
    string,
    { qrScans: number; linkClicks: number; pageOpens: number; calculatorClicks: number; stays: number[] }
  >();

  const getDay = (day: string) => {
    let entry = dayMap.get(day);
    if (!entry) {
      entry = { qrScans: 0, linkClicks: 0, pageOpens: 0, calculatorClicks: 0, stays: [] };
      dayMap.set(day, entry);
    }
    return entry;
  };

  for (const ev of events) {
    const d = getDay(ev.day);
    if ((ev.event === 'qr_scan' || ev.event === 'redirect_click') && ev.target) {
      const entry = shortLinkMap.get(ev.target) ?? { qr: 0, redes: 0 };
      entry[ev.event === 'qr_scan' ? 'qr' : 'redes']++;
      shortLinkMap.set(ev.target, entry);
    }
    if (ev.event === 'qr_scan') {
      qrScans++;
      d.qrScans++;
    } else if (ev.event === 'redirect_click') {
      linkClicks++;
      d.linkClicks++;
    } else if (ev.event === 'page_open') {
      pageOpens++;
      pageOpensByChannel[ev.channel] = (pageOpensByChannel[ev.channel] ?? 0) + 1;
      d.pageOpens++;
    } else if (ev.event === 'calc_click') {
      calculatorClicks++;
      d.calculatorClicks++;
      if (ev.target) calcMap.set(ev.target, (calcMap.get(ev.target) ?? 0) + 1);
    } else if (ev.event === 'stay' && typeof ev.staySeconds === 'number' && ev.staySeconds > 0) {
      stays.push(ev.staySeconds);
      d.stays.push(ev.staySeconds);
    }
  }

  const avg = (arr: number[]) =>
    arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 0;
  const median = (arr: number[]) => {
    if (!arr.length) return 0;
    const sorted = [...arr].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 === 1
      ? sorted[mid]
      : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
  };

  const topCalculators = [...calcMap.entries()]
    .map(([slug, clicks]) => ({ slug, clicks }))
    .sort((a, b) => b.clicks - a.clicks);

  const shortLinks = [...shortLinkMap.entries()]
    .map(([slug, n]) => ({ slug, ...n }))
    .sort((a, b) => b.qr + b.redes - (a.qr + a.redes));

  const byDay = [...dayMap.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([day, d]) => ({
      day,
      qrScans: d.qrScans,
      linkClicks: d.linkClicks,
      pageOpens: d.pageOpens,
      calculatorClicks: d.calculatorClicks,
      avgStaySeconds: avg(d.stays),
    }));

  return {
    partner,
    generatedAt: now.toISOString(),
    eventsRead: events.length,
    truncated: Boolean(meta?.truncated),
    ...(meta?.nextCursor ? { nextCursor: meta.nextCursor } : {}),
    totals: {
      qrScans,
      linkClicks,
      totalRedirects: qrScans + linkClicks,
      pageOpens,
      pageOpensByChannel,
      calculatorClicks,
      staySamples: stays.length,
      avgStaySeconds: avg(stays),
      medianStaySeconds: median(stays),
    },
    topCalculators,
    shortLinks,
    byDay,
  };
}

export async function readOmilStats(
  partner: string,
  options?: { dayPrefix?: string; maxObjects?: number; cursor?: string },
  bucket?: OmilR2Bucket,
): Promise<OmilStatsSummary | null> {
  if (!OMIL_PARTNERS[partner]) return null;
  const r2 = resolveBucket(bucket);
  if (!r2) return null;

  const prefix = options?.dayPrefix
    ? `omil-metrics/${partner}/${options.dayPrefix}`
    : `omil-metrics/${partner}/`;
  const maxObjects = options?.maxObjects ?? 50_000;
  const events: OmilMetricEvent[] = [];
  const legacyIds: string[] = [];
  let cursor = options?.cursor;
  let truncated = false;
  let nextCursor: string | undefined;

  while (events.length + legacyIds.length < maxObjects) {
    const remaining = maxObjects - (events.length + legacyIds.length);
    const page = await r2.list({ prefix, cursor, limit: Math.min(1000, remaining) });
    for (const { key: objId } of page.objects) {
      const parsed = parseOmilEventFromObjectId(partner, objId);
      if (parsed) {
        events.push(parsed);
      } else {
        legacyIds.push(objId);
      }
    }
    if (!page.truncated || !page.cursor) {
      truncated = false;
      nextCursor = undefined;
      break;
    }
    cursor = page.cursor;
    if (events.length + legacyIds.length >= maxObjects) {
      truncated = true;
      nextCursor = page.cursor;
      break;
    }
  }

  // Compatibilidad con objetos anteriores que no llevaban metadatos en la clave.
  const concurrency = 12;
  for (let i = 0; i < legacyIds.length; i += concurrency) {
    const batch = legacyIds.slice(i, i + concurrency);
    const docs = await Promise.all(
      batch.map(async (id) => {
        try {
          const obj = await r2.get(id);
          return obj ? ((await obj.json()) as OmilMetricEvent) : null;
        } catch {
          return null;
        }
      }),
    );
    for (const doc of docs) {
      if (doc && doc.partner === partner && doc.event) events.push(doc);
    }
  }

  return aggregateOmilEvents(partner, events, new Date(), { truncated, nextCursor });
}
