import { describe, expect, it } from 'vitest';
import { generateMetadata } from '../[comuna]/page';
import { SITE_URL } from '@/lib/site';
import {
  COMUNAS_POSTALES,
  REGIONES_POSTALES,
  TOP_COMUNAS_POSTALES,
} from '@/data/codigos-postales-chile';

describe('directorio postal de Chile', () => {
  it('cubre las 346 comunas y las 16 regiones sin slugs duplicados', () => {
    expect(COMUNAS_POSTALES).toHaveLength(346);
    expect(new Set(COMUNAS_POSTALES.map((comuna) => comuna.slug)).size).toBe(346);
    expect(new Set(COMUNAS_POSTALES.map((comuna) => comuna.region)).size).toBe(16);
    expect(new Set(COMUNAS_POSTALES.map((comuna) => comuna.provincia)).size).toBe(56);
    expect(REGIONES_POSTALES).toHaveLength(16);
    expect(TOP_COMUNAS_POSTALES).toHaveLength(35);

    const bySlug = new Map(COMUNAS_POSTALES.map((comuna) => [comuna.slug, comuna]));
    for (const comuna of COMUNAS_POSTALES) {
      expect(comuna.nombre).not.toMatch(/�/);
      expect(comuna.slug).toMatch(/^[a-z]+(?:-[a-z]+)*$/);
      expect(comuna.codigoPostal).toMatch(/^\d{7}$/);
      expect(comuna.codigoArea).toMatch(/^\d{1,2}$/);
      expect(comuna.vecinas).not.toContain(comuna.slug);
      for (const slug of comuna.vecinas) expect(bySlug.get(slug)?.vecinas).toContain(comuna.slug);
    }
    expect(new Set(TOP_COMUNAS_POSTALES).size).toBe(35);
    for (const slug of TOP_COMUNAS_POSTALES) expect(bySlug.has(slug)).toBe(true);
    for (const { nombre, capital } of REGIONES_POSTALES)
      expect(bySlug.get(capital)?.region).toBe(nombre);
  });

  it('Talca muestra la referencia comunal y deriva la búsqueda por dirección a CorreosChile', async () => {
    const meta = await generateMetadata({ params: Promise.resolve({ comuna: 'talca' }) });
    expect(meta.title).toEqual({ absolute: 'Código postal de Talca: 3460000 y búsqueda por dirección' });
    expect(meta.description).toContain('El código postal referencial de Talca es 3460000.');
    expect(meta.description).toContain('calle y número en CorreosChile');
    expect(meta.alternates?.canonical).toBe(`${SITE_URL}/codigo-postal/talca`);
  });

  it('conserva los códigos de referencia de casos representativos', () => {
    const bySlug = new Map(COMUNAS_POSTALES.map((comuna) => [comuna.slug, comuna]));
    expect(bySlug.get('santiago')?.codigoPostal).toBe('8320000');
    expect(bySlug.get('iquique')?.codigoPostal).toBe('1100000');
    expect(bySlug.get('alto-hospicio')?.codigoPostal).toBe('1130000');
    expect(bySlug.get('antartica')?.codigoPostal).toBe('6360000');
    expect(bySlug.get('providencia')?.vecinas).toContain('santiago');
  });
});
