import { describe, expect, it } from 'vitest';
import { OG_DESCRIPTIONS } from '@/data/og-descriptions';
import { clampOgDescription, OG_DESCRIPTION_MAX } from '../og-description';

describe('og:description', () => {
  it('los textos por ruta caben sin recorte', () => {
    for (const [path, texto] of Object.entries(OG_DESCRIPTIONS)) {
      expect(texto.length, path).toBeLessThanOrEqual(OG_DESCRIPTION_MAX);
    }
  });

  it('recorta en límite de palabra, sin puntos suspensivos', () => {
    const largo = 'Calcula tu liquidación de sueldo con AFP, salud y cesantía para '.repeat(4);
    const corto = clampOgDescription(largo);
    expect(corto.length).toBeLessThanOrEqual(OG_DESCRIPTION_MAX);
    expect(corto).not.toContain('…');
    expect(corto.endsWith('.')).toBe(true);
    expect(largo).toContain(`${corto.slice(0, -1)}`);
    expect(' ,').toContain(largo[corto.length - 1]);
  });

  it('no toca los textos que ya caben', () => {
    expect(clampOgDescription('Texto corto.')).toBe('Texto corto.');
  });
});
