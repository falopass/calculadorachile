import { describe, expect, it } from 'vitest';
import { UNIVERSIDADES_PAES } from '@/data/puntajes-corte-demre';
import { CONVERSION_PAIRS, CURATED_CONVERSIONS } from '@/lib/conversions/units';
import { SITE_URL } from '@/lib/seo/sitemap-helpers';
import { GET } from '../route';

describe('sitemap-conversores', () => {
  it('incluye todos los pares, valores curados y rutas de educación sin duplicados', async () => {
    const response = await GET();
    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Type')).toContain('application/xml');
    const paths = Array.from(
      (await response.text()).matchAll(/<loc>([^<]+)<\/loc>/g),
      (match) => match[1],
    );
    expect(paths).toEqual(
      [
        '/conversor',
        ...CONVERSION_PAIRS.map(({ slug }) => '/conversor/' + slug),
        ...CURATED_CONVERSIONS.map(({ par, valor }) => '/conversor/' + par + '/' + valor),
        '/puntajes-de-corte',
        ...UNIVERSIDADES_PAES.map(({ slug }) => '/puntajes-de-corte/' + slug),
        '/educacion/beca-baes',
        '/educacion/arancel-referencia',
      ].map((path) => SITE_URL + path),
    );
    expect(new Set(paths).size).toBe(paths.length);
    expect(paths).not.toContain(SITE_URL + '/conversor/pulgadas-a-cm/123.4');
    expect(UNIVERSIDADES_PAES).toHaveLength(18);
  });

  it('referencia solo los resultados de matrícula regular y sus ponderaciones del 2026', () => {
    const careers = UNIVERSIDADES_PAES.flatMap(({ carreras }) => carreras);
    expect(careers).toHaveLength(180);
    expect(new Set(careers.map(({ codigo }) => codigo)).size).toBe(careers.length);
    expect(careers.find(({ codigo }) => codigo === '11083')).toMatchObject({
      nombre: 'Medicina',
      ultimoMatriculado: 930.4,
      ponderaciones: [10, 20, 15, 20, 0, 35, 0],
    });
    for (const { ultimoMatriculado, ponderaciones } of careers) {
      const [nem, ranking, lectora, m1, historia, ciencias, m2] = ponderaciones;
      expect(ultimoMatriculado).toBeGreaterThanOrEqual(100);
      expect(ultimoMatriculado).toBeLessThanOrEqual(1000);
      expect(nem + ranking + lectora + m1 + Math.max(historia, ciencias) + m2).toBe(100);
    }
  });
});
