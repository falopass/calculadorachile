import { describe, expect, it } from 'vitest';
import {
  bitsFormato,
  bitsVersion,
  capacidadBytes,
  codificarQr,
  qrASvg,
  restoReedSolomon,
  versionMinima,
} from '../qr-encoder';

describe('codificador QR', () => {
  it('Reed-Solomon coincide con el ejemplo canónico 1-M (HELLO WORLD)', () => {
    const datos = [32, 91, 11, 120, 209, 114, 220, 77, 67, 64, 236, 17, 236, 17, 236, 17];
    expect(restoReedSolomon(datos, 10)).toEqual([196, 35, 39, 119, 235, 215, 231, 226, 93, 23]);
  });

  it('bits de formato y de versión coinciden con las tablas de la norma', () => {
    expect(bitsFormato('L', 0)).toBe(0b111011111000100);
    expect(bitsFormato('M', 0)).toBe(0b101010000010010);
    expect(bitsFormato('Q', 0)).toBe(0b011010101011111);
    expect(bitsFormato('H', 0)).toBe(0b001011010001001);
    expect(bitsVersion(7)).toBe(0b000111110010010100);
  });

  it('capacidades en modo byte (versión 1 y 10)', () => {
    expect(capacidadBytes(1, 'L')).toBe(17);
    expect(capacidadBytes(1, 'M')).toBe(14);
    expect(capacidadBytes(1, 'H')).toBe(7);
    expect(capacidadBytes(10, 'L')).toBe(271);
    expect(capacidadBytes(10, 'M')).toBe(213);
    expect(versionMinima(272, 'L')).toBeNull();
  });

  it('elige la versión mínima y dibuja los patrones buscadores', () => {
    const qr = codificarQr('https://calculadorachile.cl');
    expect(qr.version).toBe(3);
    expect(qr.tamano).toBe(29);
    // Esquina superior izquierda del buscador: anillo oscuro, separador claro.
    expect(qr.modulos[0][0]).toBe(true);
    expect(qr.modulos[1][1]).toBe(false);
    expect(qr.modulos[3][3]).toBe(true);
    expect(qr.modulos[7][7]).toBe(false);
    // Módulo oscuro fijo (8, 4V+9).
    expect(qr.modulos[qr.tamano - 8][8]).toBe(true);
  });

  it('textos con tildes usan UTF-8 y una máscara forzada se respeta', () => {
    const qr = codificarQr('Ñuñoa — año 2027', { nivel: 'H', mascara: 5 });
    expect(qr.mascara).toBe(5);
    expect(qr.nivel).toBe('H');
  });

  it('rechaza textos vacíos o demasiado largos', () => {
    expect(() => codificarQr('')).toThrow();
    expect(() => codificarQr('a'.repeat(300), { nivel: 'L' })).toThrow(/271 bytes/);
  });

  it('genera un SVG con zona de silencio', () => {
    const svg = qrASvg(codificarQr('hola'), { borde: 4, escala: 4 });
    expect(svg.startsWith('<svg')).toBe(true);
    expect(svg).toContain('viewBox="0 0 29 29"');
  });
});
