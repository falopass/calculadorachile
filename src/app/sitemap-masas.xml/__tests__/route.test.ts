import { describe, expect, it } from 'vitest';
import { GET } from '../route';
import { SITE_URL } from '@/lib/site';

describe('sitemap de astrología y loterías', () => {
  it('incluye las 33 rutas canónicas, sin duplicados ni fichas de otras secciones', async () => {
    const respuesta = GET();
    expect(respuesta.status).toBe(200);
    expect(respuesta.headers.get('Content-Type')).toContain('application/xml');
    const xml = await respuesta.text();
    expect(xml).toContain('http://www.sitemaps.org/schemas/sitemap/0.9');
    const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
    const rutas = [
      '/astrologia', '/astrologia/carta-astral', '/astrologia/calculadora-ascendente', '/astrologia/numerologia',
      ...'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(' ')
        .map((mes) => '/astrologia/signo-zodiacal/' + mes),
      ...'rata buey tigre conejo dragon serpiente caballo cabra mono gallo perro cerdo'.split(' ')
        .map((animal) => '/astrologia/horoscopo-chino/' + animal),
      '/loterias', '/loterias/loto', '/loterias/kino', '/loterias/probabilidades-impuesto-premios',
      '/ultimo-sismo-en-chile',
    ];
    expect(urls.sort()).toEqual(rutas.map((ruta) => SITE_URL + ruta).sort());
  });
});
