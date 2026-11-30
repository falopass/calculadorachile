import { describe, expect, it } from 'vitest';

import { articles } from '@/data/articles';
import { latestValidDate, SITE_URL } from '@/lib/seo/sitemap-helpers';
import { GET } from '../route';

function sitemapBlock(xml: string, path: string): string {
  const block = xml
    .split('<sitemap>')
    .find((candidate) => candidate.includes(`<loc>${SITE_URL}${path}</loc>`));
  expect(block, `Bloque de ${path}`).toBeDefined();
  return block!;
}

describe('/sitemap.xml', () => {
  it('omite la fecha fija de páginas y deriva la última revisión del blog', async () => {
    const response = await GET();
    const xml = await response.text();

    expect(sitemapBlock(xml, '/sitemap-pages.xml')).not.toContain('<lastmod>');

    const blogLastMod = latestValidDate(
      articles.map((article) => article.updatedAt ?? article.date),
    )?.toISOString();
    expect(blogLastMod).toBeDefined();
    expect(sitemapBlock(xml, '/sitemap-blog.xml')).toContain(`<lastmod>${blogLastMod}</lastmod>`);
  });
});
