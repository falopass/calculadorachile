import { describe, expect, it } from 'vitest';
import { BECAS_ESTADO_2027 } from '@/data/becas-estado-2027';
import { FONDOS_CONCURSABLES_2027 } from '@/data/fondos-concursables-2027';
import { SITE_URL } from '@/lib/site';
import { GET } from '../route';

describe('sitemap estado 2027 (Camino 2)', () => {
  it('sirve XML canónico con las 44 rutas de Camino 2 y sin duplicados', async () => {
    const respuesta = await GET();
    expect(respuesta.status).toBe(200);
    expect(respuesta.headers.get('content-type')).toBe('application/xml; charset=utf-8');

    const xml = await respuesta.text();
    expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"');

    const rutas = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g), ([, url]) => {
      const destino = new URL(url);
      expect(destino.origin).toBe(new URL(SITE_URL).origin);
      expect(destino.search).toBe('');
      expect(destino.hash).toBe('');
      return destino.pathname;
    });

    expect(rutas).toHaveLength(48);
    expect(new Set(rutas).size).toBe(rutas.length);
    expect(rutas).toEqual(
      expect.arrayContaining([
        '/bonos-2027',
        '/bonos-2027/subsidio-electrico-2027',
        '/bonos-2027/bono-marzo-2027',
        '/bonos-2027/pgu-2027',
        '/bonos-2027/bono-apoyo-ninez-2027',
        '/reajuste-sector-publico-2027',
        '/cuentas-de-luz-enero-2027',
        '/sala-cuna-universal-2027',
        '/fondos-concursables',
        '/becas-2027',
        '/sence',
        '/sence/franquicia-tributaria',
        '/empleo-chile',
        '/empleo-chile/escala-unica-sueldos',
        '/empleo-chile/cursos-sence-gratis',
        '/conaf',
        '/conaf/parques-nacionales',
        '/conaf/brigadistas',
      ]),
    );

    expect(rutas.filter((ruta) => ruta.startsWith('/fondos-concursables/'))).toHaveLength(16);
    expect(rutas.filter((ruta) => ruta.startsWith('/becas-2027/'))).toHaveLength(14);
    for (const { slug } of FONDOS_CONCURSABLES_2027) {
      expect(rutas).toContain(`/fondos-concursables/${slug}`);
    }
    for (const { slug } of BECAS_ESTADO_2027) {
      expect(rutas).toContain(`/becas-2027/${slug}`);
    }
  });
});
