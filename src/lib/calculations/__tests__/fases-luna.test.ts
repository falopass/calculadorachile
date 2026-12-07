import { describe, expect, it } from 'vitest';
import { estadoLunar, fasesDelMes, fasesEntre } from '../fases-luna';

const minutos = (a: Date, iso: string) => Math.abs(a.getTime() - new Date(iso).getTime()) / 60_000;

describe('fases-luna (Meeus cap. 49)', () => {
  it('coincide con las fases publicadas de enero de 2025 (±3 min)', () => {
    const fases = fasesEntre(new Date('2025-01-10T00:00:00Z'), new Date('2025-01-31T00:00:00Z'));
    const llena = fases.find((f) => f.tipo === 'llena');
    const nueva = fases.find((f) => f.tipo === 'nueva');
    expect(llena && minutos(llena.fecha, '2025-01-13T22:27:00Z')).toBeLessThan(3);
    expect(nueva && minutos(nueva.fecha, '2025-01-29T12:36:00Z')).toBeLessThan(3);
  });

  it('devuelve las fases de diciembre de 2026 en orden', () => {
    const fases = fasesDelMes(2026, 12);
    expect(fases.map((f) => f.tipo)).toEqual([
      'cuarto-menguante',
      'nueva',
      'cuarto-creciente',
      'llena',
      'cuarto-menguante',
    ]);
  });

  it('calcula edad e iluminación coherentes', () => {
    const estado = estadoLunar(new Date('2026-12-07T12:00:00Z'));
    expect(estado.edad).toBeGreaterThan(27);
    expect(estado.iluminacion).toBeLessThan(0.1);
    expect(estado.creciente).toBe(false);
    expect(estado.proximaNueva.toISOString().slice(0, 10)).toBe('2026-12-09');
  });
});
