// ============================================
// Sitemap-index principal — /sitemap.xml
// ----------------------------------------------
// Route handler que sirve un <sitemapindex> apuntando a los
// sub-sitemaps por sección:
//
//   /sitemap-pages.xml         estáticas + categorías
//   /sitemap-calculadoras.xml  40 calculadoras
//   /sitemap-guias.xml         guías pillar
//   /sitemap-blog.xml          artículos del blog
//
// Beneficios del split:
//   - Google/Bing pueden priorizar secciones independientemente.
//   - Soporta crecimiento hasta 50.000 URLs por sub-sitemap
//     (límite del spec) sin tocar infraestructura.
//   - Cada sección puede invalidar su cache por separado.
//
// Implementación: Route Handler en lugar del `app/sitemap.ts`
// nativo de Next.js, porque la API nativa solo emite <urlset>.
// Para que Google trate este archivo como sitemap-index, debe
// retornar la estructura `<sitemapindex>` exacta del estándar 0.9.
// ============================================

import { articles } from '@/data/articles';
import { calculators } from '@/data/calculators';
import { guias } from '@/data/guias';
import { getMesData, mesesDisponibles } from '@/lib/meses';
import {
  SITE_URL,
  latestValidDate,
  renderSitemapIndexXml,
  SITEMAP_RESPONSE_HEADERS,
} from '@/lib/seo/sitemap-helpers';

export const revalidate = 3600;

export async function GET() {
  const blogLastMod = latestValidDate(articles.map((a) => a.updatedAt ?? a.date));
  const guiasLastMod = latestValidDate(guias.map((g) => g.updatedAt));
  // Misma fecha real más reciente que emite el sub-sitemap: el
  // `lastReviewed` máximo de las calculadoras indexables (las
  // `noIndex` no aparecen en /sitemap-calculadoras.xml).
  const mesLastMod = latestValidDate(mesesDisponibles.map((m) => getMesData(m).updatedAt));
  const calculadorasLastMod = latestValidDate(
    calculators.filter((c) => !c.noIndex).map((c) => c.lastReviewed),
  );

  const xml = renderSitemapIndexXml([
    // Las páginas sin fecha editorial confiable no deben heredar una fecha global.
    { loc: `${SITE_URL}/sitemap-pages.xml` },
    { loc: `${SITE_URL}/sitemap-calculadoras.xml`, lastmod: calculadorasLastMod ?? undefined },
    { loc: `${SITE_URL}/sitemap-guias.xml`, lastmod: guiasLastMod ?? undefined },
    { loc: `${SITE_URL}/sitemap-mes.xml`, lastmod: mesLastMod ?? undefined },
    { loc: `${SITE_URL}/sitemap-blog.xml`, lastmod: blogLastMod ?? undefined },
    { loc: `${SITE_URL}/sitemap-datos.xml` },
    { loc: `${SITE_URL}/sitemap-comunas.xml` },
    { loc: `${SITE_URL}/sitemap-utilidades.xml` },
    { loc: `${SITE_URL}/sitemap-territorio.xml` },
    { loc: `${SITE_URL}/sitemap-conversores.xml` },
    { loc: `${SITE_URL}/sitemap-masas.xml` },
    { loc: `${SITE_URL}/sitemap-salud-tramites.xml` },
    { loc: `${SITE_URL}/sitemap-estado-2027.xml` },
  ]);

  return new Response(xml, {
    status: 200,
    headers: SITEMAP_RESPONSE_HEADERS,
  });
}
