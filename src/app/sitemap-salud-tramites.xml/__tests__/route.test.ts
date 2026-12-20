import { describe, expect, it } from 'vitest';
import { SITE_URL } from '@/lib/site';
import { GET } from '../route';

describe('sitemap salud y trámites', () => {
  it('sirve XML canónico con los 190 destinos de la Ola C y sin duplicados', async () => {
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

    expect(rutas).toHaveLength(200);
    expect(new Set(rutas).size).toBe(rutas.length);
    expect(rutas).toEqual(
      expect.arrayContaining([
        '/bono-pad',
        '/deposito-a-plazo',
        '/peajes-chile',
        '/pase-tardio-tag',
        '/restriccion-vehicular-santiago',
        '/ley-karin-chile',
        '/salud',
        '/salud/calculadora-embarazo',
        '/salud/calculadora-fecha-parto',
        '/salud/calculadora-dias-fertiles',
        '/salud/calculadora-deficit-calorico',
        '/salud/calculadora-calorias-macros',
        '/salud/calculadora-peso-ideal',
        '/salud/calculadora-ciclos-sueno',
        '/salud/calculadora-alcoholemia-chile',
        '/salud/edad-perro-gato',
        '/tramites',
        '/tramites/simulador-tramo-rsh',
        '/tramites/bono-logro-escolar',
        '/tramites/bono-control-nino-sano',
        '/tramites/subsidio-ds1-ds19',
        '/finanzas',
        '/finanzas/global-complementario',
        '/finanzas/comisiones-mercadolibre',
        '/finanzas/comisiones-transbank',
        '/finanzas/comisiones-paypal-chile',
        '/finanzas/impuesto-aduana-chile',
        '/movilidad',
        '/movilidad/tarifa-metro-bip',
        '/equipaje-aerolineas',
        '/equipaje-aerolineas/latam',
        '/equipaje-aerolineas/jetsmart',
        '/equipaje-aerolineas/sky',
        '/finanzas/calculadora-puntos-cmr-latam-pass',
        '/utiles-escolares-2027',
        '/salud/arancel-fonasa-isapres-2027',
        '/licencia-de-conducir-2027',
        '/bono-pad/parto',
        '/bono-pad/vasectomia',
        '/deposito-a-plazo/banco-estado',
        '/deposito-a-plazo/mercado-pago',
        '/peajes-chile/santiago-vina-del-mar',
        '/peajes-chile/santiago-puerto-montt',
      ]),
    );
    expect(rutas.filter((ruta) => ruta.startsWith('/bono-pad/'))).toHaveLength(99);
    expect(rutas.filter((ruta) => ruta.startsWith('/deposito-a-plazo/'))).toHaveLength(12);
    expect(rutas.filter((ruta) => ruta.startsWith('/peajes-chile/'))).toHaveLength(10);
    expect(rutas.filter((ruta) => ruta.startsWith('/salud/semanas-de-embarazo/'))).toHaveLength(40);
    for (let semana = 1; semana <= 40; semana++) {
      expect(rutas).toContain(`/salud/semanas-de-embarazo/${semana}`);
    }
  });
});
