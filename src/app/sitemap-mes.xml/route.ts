import { mesesDisponibles, getMesData } from '@/lib/meses';
import {
  SITE_URL,
  renderUrlsetXml,
  SITEMAP_RESPONSE_HEADERS,
  type SitemapEntry,
} from '@/lib/seo/sitemap-helpers';

export const dynamic = 'force-static';
export const revalidate = 86400;

export async function GET() {
  const entries: SitemapEntry[] = [
    {
      url: `${SITE_URL}/mes`,
      lastModified: new Date('2026-11-29'),
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    ...mesesDisponibles.map((m) => {
      const data = getMesData(m);
      return {
        url: `${SITE_URL}/mes/${m.slug}`,
        lastModified: new Date(data.updatedAt),
        changeFrequency: 'monthly' as const,
        priority: 0.78,
      };
    }),
  ];
  return new Response(renderUrlsetXml(entries), { status: 200, headers: SITEMAP_RESPONSE_HEADERS });
}
