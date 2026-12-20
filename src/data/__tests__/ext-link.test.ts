import { describe, expect, it } from 'vitest';
import { extLink } from '../ext-link';

const EXPECTED = '<a href="https://www.sii.cl/" target="_blank" rel="noopener noreferrer">SII</a>';

describe('extLink', () => {
  it('acepta (url, texto)', () => {
    expect(extLink('https://www.sii.cl/', 'SII')).toBe(EXPECTED);
  });

  it('ordena bien una llamada invertida (texto, url)', () => {
    expect(extLink('SII', 'https://www.sii.cl/')).toBe(EXPECTED);
  });

  it('lanza error si ningún argumento es una URL absoluta', () => {
    expect(() => extLink('centro de ayuda de LATAM', '/blog/otro')).toThrow(/URL absoluta/);
  });
});
