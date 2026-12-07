import { describe, expect, it } from 'vitest';
import { COMUNAS_POSTALES } from '@/data/codigos-postales-chile';
import { PLANTAS_REVISION_TECNICA, TOP_COMUNAS_PRT } from '@/data/plantas-revision-tecnica';
import { SITE_URL } from '@/lib/seo/sitemap-helpers';
import { GET } from '../route';

describe('sitemap-territorio', () => {
  it('incluye las 346 fichas postales y todas las comunas con PRT una sola vez', async () => {
    const response = await GET();
    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Type')).toContain('application/xml');
    const paths = Array.from(
      (await response.text()).matchAll(/<loc>([^<]+)<\/loc>/g),
      (match) => match[1],
    );
    expect(paths).toEqual(
      [
        '/codigo-postal',
        ...COMUNAS_POSTALES.map(({ slug }) => '/codigo-postal/' + slug),
        '/revision-tecnica',
        ...PLANTAS_REVISION_TECNICA.map(({ slug }) => '/revision-tecnica/' + slug),
      ].map((path) => SITE_URL + path),
    );
    expect(new Set(paths).size).toBe(paths.length);
    expect(paths.filter((path) => path.startsWith(SITE_URL + '/codigo-postal/'))).toHaveLength(346);
  });

  it('publica solamente comunas con plantas y genera 30 fichas al compilar', () => {
    const comunas = new Set(PLANTAS_REVISION_TECNICA.map(({ slug }) => slug));
    expect(TOP_COMUNAS_PRT).toHaveLength(30);
    expect(new Set(TOP_COMUNAS_PRT).size).toBe(30);
    for (const slug of TOP_COMUNAS_PRT) expect(comunas.has(slug)).toBe(true);
    for (const { plantas } of PLANTAS_REVISION_TECNICA) {
      expect(plantas.length).toBeGreaterThan(0);
      for (const planta of plantas) {
        if (planta.direccion === null) expect(planta.fuente).toBeTruthy();
        else expect(planta.direccion).not.toMatch(/�/);
        expect(['A', 'B', 'A y B']).toContain(planta.clase);
      }
    }
  });
});
