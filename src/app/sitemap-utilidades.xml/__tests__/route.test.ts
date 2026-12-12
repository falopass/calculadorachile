import { describe, expect, it } from 'vitest';
import { GET } from '../route';
import { UTILIDADES_PATHS } from '../paths';
import { SITE_URL } from '@/lib/site';

describe('sitemap de utilidades (PR 1)', () => {
  it('lista solo URLs canónicas, sin duplicados ni variantes que redirigen', async () => {
    const respuesta = GET();
    expect(respuesta.status).toBe(200);
    expect(respuesta.headers.get('Content-Type')).toContain('application/xml');
    const xml = await respuesta.text();
    const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(urls).toHaveLength(UTILIDADES_PATHS.length);
    expect(new Set(urls).size).toBe(urls.length);
    expect(urls).toContain(`${SITE_URL}/uf-hoy`);
    expect(urls).toContain(`${SITE_URL}/escala-de-notas/al-60`);
    expect(urls).toContain(`${SITE_URL}/uf/1990`);
    expect(urls).toContain(`${SITE_URL}/uf/100-uf-a-pesos`);
    expect(urls).toContain(`${SITE_URL}/utm/2010`);
    expect(urls).toContain(`${SITE_URL}/utm/a-pesos`);
    expect(urls).toContain(`${SITE_URL}/utm/multas-y-partes`);
    expect(urls).toContain(`${SITE_URL}/utm/2027`);
    expect(urls).not.toContain(`${SITE_URL}/escala-de-notas/100-puntos`);
    expect(urls.some((u) => /\/escala-de-notas\/al-60-\d+-puntos$/.test(u))).toBe(false);
    expect(urls.some((u) => u.includes('/calculadoras/'))).toBe(false);
  });
});
