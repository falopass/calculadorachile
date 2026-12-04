import { describe, expect, it } from 'vitest';
import {
  COMUNAS_PERMISO_CIRCULACION,
  REVISION_TECNICA_2027_CALENDARIO,
  REQUISITOS_PERMISO_2027,
  buildComunaSeoDescription,
  buildComunaSeoTitle,
  getComunaBySlug,
  getComunasAgrupadasPorRegion,
  getComunasVecinas,
} from '../comunas-permiso-circulacion';

const TITLE_SUFFIX = ' | CalculaChile';

describe('comunas-permiso-circulacion', () => {
  it('contiene exactamente 36 comunas principales con slugs y nombres únicos', () => {
    expect(COMUNAS_PERMISO_CIRCULACION).toHaveLength(36);

    const slugs = new Set(COMUNAS_PERMISO_CIRCULACION.map((c) => c.slug));
    const nombres = new Set(COMUNAS_PERMISO_CIRCULACION.map((c) => c.nombre));

    expect(slugs.size).toBe(36);
    expect(nombres.size).toBe(36);
  });

  it('incluye las 15 comunas de RM (14 con restricción vehicular RM) y 21 de regiones sin restricción RM', () => {
    const rm = COMUNAS_PERMISO_CIRCULACION.filter((c) => c.regionNumero === 'RM');
    const regiones = COMUNAS_PERMISO_CIRCULACION.filter((c) => c.regionNumero !== 'RM');

    expect(rm).toHaveLength(15);
    expect(regiones).toHaveLength(21);
    expect(rm.filter((c) => c.tieneRestriccionVehicularRM)).toHaveLength(14);
    expect(regiones.every((c) => !c.tieneRestriccionVehicularRM)).toBe(true);
  });

  it('todas las comunasVecinas existen en el catálogo, no se auto-referencian y no tienen duplicados', () => {
    const validSlugs = new Set(COMUNAS_PERMISO_CIRCULACION.map((c) => c.slug));

    for (const comuna of COMUNAS_PERMISO_CIRCULACION) {
      expect(comuna.comunasVecinas.length).toBeGreaterThanOrEqual(3);
      expect(comuna.comunasVecinas.length).toBeLessThanOrEqual(4);

      const uniqueNeighbors = new Set(comuna.comunasVecinas);
      expect(uniqueNeighbors.size).toBe(comuna.comunasVecinas.length);

      for (const neighbor of comuna.comunasVecinas) {
        expect(validSlugs.has(neighbor)).toBe(true);
        expect(neighbor).not.toBe(comuna.slug);
      }

      expect(getComunasVecinas(comuna)).toHaveLength(comuna.comunasVecinas.length);
    }
  });

  it('todas las URLs municipales y de requisitos usan https:// válido y sin duplicados municipales', () => {
    const urls = new Set<string>();

    for (const comuna of COMUNAS_PERMISO_CIRCULACION) {
      expect(comuna.portalMunicipalUrl.startsWith('https://')).toBe(true);
      expect(() => new URL(comuna.portalMunicipalUrl)).not.toThrow();
      urls.add(comuna.portalMunicipalUrl);
    }

    expect(urls.size).toBe(36);

    for (const req of REQUISITOS_PERMISO_2027) {
      expect(req.fuenteUrl.startsWith('https://')).toBe(true);
      expect(() => new URL(req.fuenteUrl)).not.toThrow();
    }
  });

  it('todos los títulos SEO quedan estrictamente < 60 chars con " | CalculaChile" y sin duplicados', () => {
    const titles = new Set<string>();

    for (const comuna of COMUNAS_PERMISO_CIRCULACION) {
      const title = buildComunaSeoTitle(comuna);
      const fullTitle = `${title}${TITLE_SUFFIX}`;
      expect(title.length).toBeLessThanOrEqual(45);
      expect(fullTitle.length).toBeLessThan(60);
      titles.add(title);
    }

    expect(titles.size).toBe(36);
  });

  it('todas las descripciones SEO tienen entre 110 y 155 caracteres (y dentro de 80–155) sin duplicados', () => {
    const descriptions = new Set<string>();

    for (const comuna of COMUNAS_PERMISO_CIRCULACION) {
      const desc = buildComunaSeoDescription(comuna);
      expect(desc.length).toBeGreaterThanOrEqual(110);
      expect(desc.length).toBeLessThanOrEqual(155);
      descriptions.add(desc);
    }

    expect(descriptions.size).toBe(36);
  });

  it('resuelve correctamente búsqueda por slug, agrupación por región y calendario de Revisión Técnica 2027', () => {
    expect(getComunaBySlug('las-condes')?.nombre).toBe('Las Condes');
    expect(getComunaBySlug('comuna-inexistente')).toBeUndefined();

    const groups = getComunasAgrupadasPorRegion();
    const totalGrouped = groups.reduce((acc, g) => acc + g.comunas.length, 0);
    expect(totalGrouped).toBe(36);
    expect(groups[0].regionNumero).toBe('RM');

    expect(REVISION_TECNICA_2027_CALENDARIO).toHaveLength(12);
    expect(REQUISITOS_PERMISO_2027).toHaveLength(4);
  });
});
