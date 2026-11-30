import { describe, expect, it } from 'vitest';
import {
  construirCalendarioMes,
  getMesData,
  mesesDisponibles,
  siguienteDiaHabil,
} from '@/lib/meses';

describe('meses', () => {
  it('genera 24 meses con slugs únicos', () => {
    expect(mesesDisponibles).toHaveLength(24);
    expect(new Set(mesesDisponibles.map((m) => m.slug)).size).toBe(24);
    expect(mesesDisponibles[0].slug).toBe('enero-2026');
  });

  it('construye calendarios de semana lun-dom con fechas iniciales correctas', () => {
    const dic = construirCalendarioMes(2026, 12).flat();
    expect(dic.find((d) => d.iso === '2026-12-01')).toMatchObject({ inMonth: true, day: 1 });
    expect(dic.filter((d) => d.inMonth)).toHaveLength(31);
    expect(dic.find((d) => d.iso === '2026-12-25')?.feriado).toBe('Navidad');
  });

  it('corre vencimientos al siguiente día hábil sin feriados ni fin de semana', () => {
    expect(siguienteDiaHabil('2026-12-12')).toBe('2026-12-14');
    expect(siguienteDiaHabil('2026-12-25')).toBe('2026-12-28');
  });

  it('marca fechas 2027 sin datos económicos como pendientes y no inventa UF/UTM', () => {
    const enero = mesesDisponibles.find((m) => m.slug === 'enero-2027');
    const data = getMesData(enero!);
    expect(data.ufDias).toHaveLength(0);
    expect(data.utm).toBeUndefined();
    expect(data.sueldoMinimo).toBeUndefined();
    expect(data.pendientes.join(' ')).toContain('Sueldo mínimo 2027');
  });
});
