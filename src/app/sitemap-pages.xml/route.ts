// ============================================
// Sub-sitemap: páginas estáticas + categorías
// ----------------------------------------------
// Incluye home, /calculadoras, /blog, /guias, /faq, /acerca-de, /metodologia,
// /prensa, /cookies, /widget y todas las páginas de categoría con calculadoras
// asignadas.
//
// `/buscar`, `/privacidad` y `/terminos` NO se incluyen: tienen noindex
// y agregarlas al sitemap es contraproducente (Google las rechazaría
// como "indexed but blocked", confundiendo el crawl budget).
// ============================================

import { discoverableCalculators } from '@/data/calculators';
import { articles } from '@/data/articles';
import { guias } from '@/data/guias';
import { CALCULATOR_CATEGORY_LIST } from '@/lib/calculatorCategories';
import {
  SITE_URL,
  latestValidDate,
  renderUrlsetXml,
  SITEMAP_RESPONSE_HEADERS,
  type SitemapEntry,
} from '@/lib/seo/sitemap-helpers';

export const dynamic = 'force-static';
export const revalidate = 86400;

export async function GET() {
  const calculatorsLastModified = latestValidDate(
    discoverableCalculators.map((calculator) => calculator.lastReviewed),
  );
  const blogLastModified = latestValidDate(
    articles.map((article) => article.updatedAt ?? article.date),
  );
  const guiasLastModified = latestValidDate(guias.map((guia) => guia.updatedAt));

  // Páginas estáticas principales
  const staticPages: SitemapEntry[] = [
    {
      url: SITE_URL,
      changeFrequency: 'weekly',
      priority: 1.0,
      images: [`${SITE_URL}/og-image.png`],
    },
    {
      url: `${SITE_URL}/calculadoras`,
      lastModified: calculatorsLastModified ?? undefined,
      changeFrequency: 'weekly',
      priority: 0.95,
      images: [`${SITE_URL}/og-image.png`],
    },
    {
      url: `${SITE_URL}/categoria`,
      lastModified: calculatorsLastModified ?? undefined,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/blog`,
      lastModified: blogLastModified ?? undefined,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/guias`,
      lastModified: guiasLastModified ?? undefined,
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/faq`,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/dolares-a-pesos-chilenos`,
      lastModified: new Date('2026-11-30'),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/calculadora-cientifica`,
      lastModified: new Date('2026-11-30'),
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/cesantia`,
      lastModified: new Date('2026-07-10'),
      changeFrequency: 'weekly',
      priority: 0.88,
    },
    {
      url: `${SITE_URL}/widget`,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/api-publica`,
      changeFrequency: 'daily',
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/acerca-de`,
      changeFrequency: 'yearly',
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/metodologia`,
      lastModified: new Date('2026-08-12'),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/prensa`,
      lastModified: new Date('2026-10-08'),
      changeFrequency: 'daily',
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/cookies`,
      lastModified: new Date('2026-03-31'),
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ];

  // Páginas de categoría: una por cada categoría con calculadoras
  // asignadas. No incluimos categorías vacías para no diluir el
  // crawl budget.
  const categoryCounts = discoverableCalculators.reduce<Record<string, number>>((acc, c) => {
    acc[c.category] = (acc[c.category] ?? 0) + 1;
    return acc;
  }, {});
  const categoryPages: SitemapEntry[] = CALCULATOR_CATEGORY_LIST.filter(
    (cat) => (categoryCounts[cat.id] ?? 0) > 0,
  ).map((cat) => ({
    url: `${SITE_URL}/categoria/${cat.id}`,
    lastModified:
      latestValidDate(
        discoverableCalculators
          .filter((calculator) => calculator.category === cat.id)
          .map((calculator) => calculator.lastReviewed),
      ) ?? undefined,
    changeFrequency: 'monthly' as const,
    priority: 0.75,
  }));

  const xml = renderUrlsetXml([...staticPages, ...categoryPages]);

  return new Response(xml, {
    status: 200,
    headers: SITEMAP_RESPONSE_HEADERS,
  });
}
