import { describe, it, expect } from 'vitest';
import {
  aggregateOmilEvents,
  isAutomatedUserAgent,
  recordOmilEvent,
  readOmilStats,
  resolveRedirectSlug,
  type OmilR2Bucket,
} from '../metrics';

function createMemoryR2(pageSize = 500): OmilR2Bucket {
  const store = new Map<string, string>();
  return {
    async put(id, value) {
      store.set(id, value);
    },
    async get(id) {
      const val = store.get(id);
      if (!val) return null;
      return { async json() { return JSON.parse(val); } };
    },
    async list(opts) {
      const prefix = opts?.prefix ?? '';
      const all = [...store.keys()].filter((k) => k.startsWith(prefix)).sort();
      const start = opts?.cursor ? Number.parseInt(opts.cursor, 10) : 0;
      const limit = Math.min(pageSize, opts?.limit ?? pageSize);
      const slice = all.slice(start, start + limit);
      const nextIdx = start + slice.length;
      const truncated = nextIdx < all.length;
      return {
        objects: slice.map((key) => ({ key })),
        truncated,
        ...(truncated ? { cursor: String(nextIdx) } : {}),
      };
    },
  };
}

describe('OMIL Pudahuel metrics & redirects', () => {
  it('resuelve /ir/omil-pudahuel (redes) y /ir/omil-pudahuel-qr (qr) con UTMs distintos', () => {
    const link = resolveRedirectSlug('omil-pudahuel');
    const qr = resolveRedirectSlug('omil-pudahuel-qr');
    expect(link?.channel).toBe('redes');
    expect(link?.event).toBe('redirect_click');
    expect(link?.destinationPath).toBe(
      '/omil-pudahuel?utm_source=omil_pudahuel&utm_medium=redes&utm_campaign=difusion_laboral_2026',
    );
    expect(qr?.channel).toBe('qr');
    expect(qr?.event).toBe('qr_scan');
    expect(qr?.destinationPath).toBe(
      '/omil-pudahuel?utm_source=omil_pudahuel&utm_medium=qr&utm_campaign=difusion_laboral_2026',
    );
    expect(resolveRedirectSlug('desconocido')).toBeNull();
  });

  it('filtra bots de vista previa de redes sociales y buscadores', () => {
    expect(isAutomatedUserAgent('facebookexternalhit/1.1')).toBe(true);
    expect(isAutomatedUserAgent('WhatsApp/2.24.0 A')).toBe(true);
    expect(isAutomatedUserAgent('Mozilla/5.0 (compatible; Googlebot/2.1)')).toBe(true);
    expect(isAutomatedUserAgent('Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/130.0 Mobile')).toBe(false);
  });

  it('registra y agrega escaneos QR, clics de enlace, aperturas, calculadoras y estadía en R2', async () => {
    const r2 = createMemoryR2();
    const d1 = new Date('2026-12-15T15:00:00Z');
    await recordOmilEvent({ partner: 'omil-pudahuel', event: 'qr_scan', channel: 'qr', now: d1 }, r2);
    await recordOmilEvent({ partner: 'omil-pudahuel', event: 'qr_scan', channel: 'qr', now: d1 }, r2);
    await recordOmilEvent({ partner: 'omil-pudahuel', event: 'redirect_click', channel: 'redes', now: d1 }, r2);
    await recordOmilEvent({ partner: 'omil-pudahuel', event: 'page_open', channel: 'qr', now: d1 }, r2);
    await recordOmilEvent({ partner: 'omil-pudahuel', event: 'page_open', channel: 'redes', now: d1 }, r2);
    await recordOmilEvent({ partner: 'omil-pudahuel', event: 'calc_click', channel: 'qr', target: 'calculadora-sueldo-liquido', now: d1 }, r2);
    await recordOmilEvent({ partner: 'omil-pudahuel', event: 'calc_click', channel: 'redes', target: 'calculadora-finiquito', now: d1 }, r2);
    await recordOmilEvent({ partner: 'omil-pudahuel', event: 'stay', channel: 'qr', staySeconds: 90, now: d1 }, r2);
    await recordOmilEvent({ partner: 'omil-pudahuel', event: 'stay', channel: 'redes', staySeconds: 150, now: d1 }, r2);

    const summary = await readOmilStats('omil-pudahuel', undefined, r2);
    expect(summary).not.toBeNull();
    expect(summary!.truncated).toBe(false);
    expect(summary!.eventsRead).toBe(9);
    expect(summary!.totals.qrScans).toBe(2);
    expect(summary!.totals.linkClicks).toBe(1);
    expect(summary!.totals.totalRedirects).toBe(3);
    expect(summary!.totals.pageOpens).toBe(2);
    expect(summary!.totals.pageOpensByChannel).toEqual({ qr: 1, redes: 1, directo: 0 });
    expect(summary!.totals.calculatorClicks).toBe(2);
    expect(summary!.totals.avgStaySeconds).toBe(120);
    expect(summary!.totals.medianStaySeconds).toBe(120);
    expect(summary!.topCalculators).toHaveLength(2);
    expect(summary!.byDay).toHaveLength(1);
  });

  it('pagina más de 2.000 eventos en múltiples días sin congelar el informe y expone truncated/nextCursor si se acota', async () => {
    const r2 = createMemoryR2(500);
    const day1 = new Date('2026-12-15T15:00:00Z');
    const day2 = new Date('2026-12-16T15:00:00Z');

    for (let i = 0; i < 2100; i++) {
      await recordOmilEvent(
        { partner: 'omil-pudahuel', event: 'qr_scan', channel: 'qr', now: new Date(day1.getTime() + i) },
        r2,
      );
    }
    await recordOmilEvent({ partner: 'omil-pudahuel', event: 'redirect_click', channel: 'redes', now: day2 }, r2);

    // Lectura completa > 2.000 eventos incluye ambos días
    const full = await readOmilStats('omil-pudahuel', undefined, r2);
    expect(full!.truncated).toBe(false);
    expect(full!.eventsRead).toBe(2101);
    expect(full!.totals.qrScans).toBe(2100);
    expect(full!.totals.linkClicks).toBe(1);
    expect(full!.byDay.map((d) => d.day)).toEqual(['2026-12-15', '2026-12-16']);

    // Con límite explícito reporta truncated + nextCursor y permite recorrer el resto
    const page1 = await readOmilStats('omil-pudahuel', { maxObjects: 1000 }, r2);
    expect(page1!.truncated).toBe(true);
    expect(page1!.nextCursor).toBeDefined();
    const page2 = await readOmilStats('omil-pudahuel', { maxObjects: 2000, cursor: page1!.nextCursor }, r2);
    expect(page2!.truncated).toBe(false);
    expect(page1!.eventsRead + page2!.eventsRead).toBe(2101);
  });

  it('calcula correctamente la mediana con número impar de estadías', () => {
    const agg = aggregateOmilEvents('omil-pudahuel', [
      { partner: 'omil-pudahuel', event: 'stay', channel: 'qr', day: '2026-12-15', ts: '2026-12-15T15:00:00Z', staySeconds: 20 },
      { partner: 'omil-pudahuel', event: 'stay', channel: 'qr', day: '2026-12-15', ts: '2026-12-15T15:01:00Z', staySeconds: 45 },
      { partner: 'omil-pudahuel', event: 'stay', channel: 'qr', day: '2026-12-15', ts: '2026-12-15T15:02:00Z', staySeconds: 300 },
    ]);
    expect(agg.totals.medianStaySeconds).toBe(45);
    expect(agg.totals.avgStaySeconds).toBe(122);
  });
});
