import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { IndicadorOficial, IndicadorOficialKey } from '@/lib/oficiales/types';

const store = vi.hoisted(() => ({ data: {} as Partial<Record<string, IndicadorOficial>> }));

vi.mock('@/lib/oficiales/store', () => ({
  getOfficialIndicator: vi.fn(async (key: string) => store.data[key] ?? null),
}));

import { GET } from '../route';
import { indicatorPageMetadata } from '@/lib/oficiales/metadata';
import { INDICATOR_PAGES } from '@/lib/oficiales/seo';

function ind(key: IndicadorOficialKey, valor: number): IndicadorOficial {
  return {
    key,
    valor,
    unidad: '% anual',
    fecha: '2026-12-18',
    fuente: 'bcentral',
    fuenteNombre: 'fuente de prueba',
    fuenteUrl: 'https://example.test',
    frecuencia: 'diaria',
  };
}

async function sitemapPaths(): Promise<string[]> {
  const xml = await (await GET()).text();
  return [...xml.matchAll(/<loc>https?:\/\/[^/<]+([^<]*)<\/loc>/g)].map((m) => m[1]);
}

describe('sitemap-datos.xml', () => {
  beforeEach(() => {
    store.data = {};
  });

  it('solo lista páginas de indicadores indexables (sin contradicción sitemap + noindex)', async () => {
    store.data = { tpm: ind('tpm', 4.5) };
    const paths = await sitemapPaths();

    for (const config of Object.values(INDICATOR_PAGES)) {
      const meta = await indicatorPageMetadata(config);
      const indexable = (meta.robots as { index?: boolean } | null)?.index !== false;
      expect(paths.includes(config.slug), config.slug).toBe(indexable);
    }

    expect(paths).toContain('/tasa-de-politica-monetaria-hoy');
    // Sin dato en el store ni snapshot local, la TMC sale noindex y fuera del sitemap.
    expect(paths).not.toContain('/tasa-maxima-convencional');
    // Las páginas que no dependen de un indicador se listan siempre.
    expect(paths).toContain('/valor-bencina-hoy');
    expect(paths).toContain('/proximo-feriado');
  });
});
