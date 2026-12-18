import {
  COMUNAS_PERMISO_CIRCULACION,
  COMUNAS_UPDATED_AT,
} from '@/data/comunas-permiso-circulacion';
import {
  SITE_URL,
  SITEMAP_RESPONSE_HEADERS,
  renderUrlsetXml,
  type SitemapEntry,
} from '@/lib/seo/sitemap-helpers';

export const dynamic = 'force-static';
export const revalidate = 86400;

export async function GET() {
  const lastModified = new Date(COMUNAS_UPDATED_AT);

  const entries: SitemapEntry[] = [
    {
      url: `${SITE_URL}/permiso-circulacion`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    ...COMUNAS_PERMISO_CIRCULACION.map((comuna) => ({
      url: `${SITE_URL}/permiso-circulacion/${comuna.slug}`,
      lastModified,
      changeFrequency: 'monthly' as const,
      priority: 0.78,
    })),
  ];

  return new Response(renderUrlsetXml(entries), {
    status: 200,
    headers: SITEMAP_RESPONSE_HEADERS,
  });
}
