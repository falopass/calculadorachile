// Sub-sitemap de páginas alimentadas por datos oficiales. `lastmod` usa la
// fecha real de la observación; si no hay dato válido se omite.

import { getOfficialIndicator } from '@/lib/oficiales/store';
import type { IndicadorOficialKey } from '@/lib/oficiales/types';
import { SITE_URL, renderUrlsetXml, SITEMAP_RESPONSE_HEADERS, type SitemapEntry } from '@/lib/seo/sitemap-helpers';

export const revalidate = 3600;

const PAGES: { path: string; key?: IndicadorOficialKey; priority: number }[] = [
  { path: '/euro-hoy', key: 'euro', priority: 0.9 },
  { path: '/ipc-del-mes', key: 'ipcMensual', priority: 0.88 },
  { path: '/valor-bencina-hoy', priority: 0.88 },
  { path: '/tasa-de-politica-monetaria-hoy', key: 'tpm', priority: 0.86 },
  { path: '/precio-del-cobre-hoy', key: 'cobre', priority: 0.86 },
  { path: '/tasa-maxima-convencional', key: 'tmc', priority: 0.84 },
  { path: '/proximo-feriado', priority: 0.84 },
  { path: '/ultimo-sismo-en-chile', priority: 0.8 },
];

function parseDate(value?: string): Date | undefined {
  if (!value) return undefined;
  const date = new Date(value.length === 10 ? `${value}T12:00:00Z` : value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

export async function GET() {
  const entries: SitemapEntry[] = [];
  for (const page of PAGES) {
    const indicator = page.key ? await getOfficialIndicator(page.key) : null;
    entries.push({
      url: `${SITE_URL}${page.path}`,
      lastModified: parseDate(indicator?.fecha),
      changeFrequency: page.key ? 'daily' : 'hourly',
      priority: page.priority,
    });
  }
  return new Response(renderUrlsetXml(entries), { status: 200, headers: SITEMAP_RESPONSE_HEADERS });
}
