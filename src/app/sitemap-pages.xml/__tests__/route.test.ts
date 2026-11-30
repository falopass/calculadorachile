import { describe, expect, it } from 'vitest';
import { articles } from '@/data/articles';
import { discoverableCalculators } from '@/data/calculators';
import { guias } from '@/data/guias';
import { latestValidDate } from '@/lib/seo/sitemap-helpers';
import { GET } from '../route';

function entry(xml: string, path: string): string {
  const match = xml.match(
    new RegExp(`  <url>\\n    <loc>https://calculadorachile.cl${path}</loc>[\\s\\S]*?  </url>`),
  );
  if (!match) throw new Error(`No existe la entrada ${path}`);
  return match[0];
}

describe('sitemap-pages', () => {
  it('omite lastmod en páginas sin fecha editorial fiable', async () => {
    const xml = await (await GET()).text();

    expect(entry(xml, '')).not.toContain('<lastmod>');
    expect(entry(xml, '/acerca-de')).not.toContain('<lastmod>');
    expect(entry(xml, '/widget')).not.toContain('<lastmod>');
  });

  it('incluye el widget público y excluye el embed del sitemap', async () => {
    const xml = await (await GET()).text();

    expect(entry(xml, '/widget')).toContain('<loc>https://calculadorachile.cl/widget</loc>');
    expect(xml).not.toContain('<loc>https://calculadorachile.cl/embed/indicadores</loc>');
  });

  it('deriva los índices de las colecciones y prefiere updatedAt en blog', async () => {
    const xml = await (await GET()).text();
    const expectedBlog = latestValidDate(
      articles.map((article) => article.updatedAt ?? article.date),
    );
    const expectedCalculators = latestValidDate(
      discoverableCalculators.map((calculator) => calculator.lastReviewed),
    );
    const expectedGuias = latestValidDate(guias.map((guia) => guia.updatedAt));

    expect(entry(xml, '/blog')).toContain(`<lastmod>${expectedBlog?.toISOString()}</lastmod>`);
    expect(entry(xml, '/calculadoras')).toContain(
      `<lastmod>${expectedCalculators?.toISOString()}</lastmod>`,
    );
    expect(entry(xml, '/guias')).toContain(`<lastmod>${expectedGuias?.toISOString()}</lastmod>`);
    for (const category of new Set(
      discoverableCalculators.map((calculator) => calculator.category),
    )) {
      const expected = latestValidDate(
        discoverableCalculators
          .filter((calculator) => calculator.category === category)
          .map((calculator) => calculator.lastReviewed),
      );
      expect(entry(xml, `/categoria/${category}`)).toContain(
        `<lastmod>${expected?.toISOString()}</lastmod>`,
      );
    }
  });
});
