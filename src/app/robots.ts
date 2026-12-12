// ============================================
// Robots.txt dinámico para SEO
// ----------------------------------------------
// Reglas de crawling. Quitamos `host` que está deprecado y rutas
// inexistentes (`/private/`, `/admin/`).
// ============================================

import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

const SEARCH_AND_AI_CRAWLERS = [
  'Googlebot',
  'Google-Extended',
  'Bingbot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // Solo bloqueamos endpoints internos. /_next/ (assets estáticos)
        // debe quedar permitido para que Googlebot renderice el JS del sitio.
        disallow: ['/api/'],
      },
      ...SEARCH_AND_AI_CRAWLERS.map((userAgent) => ({
        userAgent,
        allow: '/',
        disallow: ['/api/'],
      })),
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
