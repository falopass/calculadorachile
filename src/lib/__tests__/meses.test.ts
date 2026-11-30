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

  it('mantiene el día 28 sin prórroga para F29 sin pago y sí prorroga pagos', () => {
    const noviembre = mesesDisponibles.find((m) => m.slug === 'noviembre-2026');
    const data = getMesData(noviembre!);
    expect(data.vencimientos.find((v) => v.titulo === 'F29 sin movimiento ni pago')?.fecha).toBe(
      '2026-11-28',
    );
    expect(data.vencimientos.find((v) => v.titulo === 'F29: plazo general')?.fecha).toBe(
      '2026-11-12',
    );
  });

  it('separa aguinaldo sector público y pensionados en diciembre 2026', () => {
    const diciembre = mesesDisponibles.find((m) => m.slug === 'diciembre-2026');
    const data = getMesData(diciembre!);
    expect(
      data.vencimientos.some((v) => v.titulo === 'Aguinaldo de Navidad del sector público'),
    ).toBe(true);
    expect(
      data.vencimientos.some((v) => v.titulo === 'Aguinaldo de Navidad de pensionados IPS'),
    ).toBe(true);
  });
});
