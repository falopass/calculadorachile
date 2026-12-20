// Sub-sitemap de páginas alimentadas por datos oficiales. `lastmod` usa la
// fecha real de la observación.
//
// Coherencia sitemap ↔ robots: una página de indicador sin dato válido se
// publica con `noindex` (ver `indicatorPageMetadata`). Por eso se resuelve el
// dato con la MISMA función (`resolveIndicator`: store R2 + snapshot local) y
// la URL solo se lista cuando la página es indexable.

import { INDICATOR_PAGES, resolveIndicator, type IndicatorPageConfig } from '@/lib/oficiales/seo';
import { SITE_URL, renderUrlsetXml, SITEMAP_RESPONSE_HEADERS, type SitemapEntry } from '@/lib/seo/sitemap-helpers';

export const revalidate = 3600;

const PAGES: { path: string; config?: IndicatorPageConfig; priority: number }[] = [
  { path: '/euro-hoy', config: INDICATOR_PAGES['euro-hoy'], priority: 0.9 },
  { path: '/ipc-del-mes', config: INDICATOR_PAGES['ipc-del-mes'], priority: 0.88 },
  { path: '/valor-bencina-hoy', priority: 0.88 },
  { path: '/tasa-de-politica-monetaria-hoy', config: INDICATOR_PAGES['tasa-de-politica-monetaria-hoy'], priority: 0.86 },
  { path: '/precio-del-cobre-hoy', config: INDICATOR_PAGES['precio-del-cobre-hoy'], priority: 0.86 },
  { path: '/tasa-maxima-convencional', config: INDICATOR_PAGES['tasa-maxima-convencional'], priority: 0.84 },
  { path: '/proximo-feriado', priority: 0.84 },
];

function parseDate(value?: string): Date | undefined {
  if (!value) return undefined;
  const date = new Date(value.length === 10 ? `${value}T12:00:00Z` : value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

export async function GET() {
  const entries: SitemapEntry[] = [];
  for (const page of PAGES) {
    let lastModified: Date | undefined;
    if (page.config) {
      const indicator = await resolveIndicator(page.config);
      // Sin dato la página sale con noindex: no se lista en el sitemap.
      if (!indicator) continue;
      lastModified = parseDate(indicator.fecha);
    }
    entries.push({
      url: `${SITE_URL}${page.path}`,
      lastModified,
      changeFrequency: page.config ? 'daily' : 'hourly',
      priority: page.priority,
    });
  }
  return new Response(renderUrlsetXml(entries), { status: 200, headers: SITEMAP_RESPONSE_HEADERS });
}
