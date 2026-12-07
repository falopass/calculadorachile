import { expect, it } from 'vitest';
import { BONOS_PAD, BONOS_PAD_TOP } from '@/data/bonos-pad-fonasa';
import { simularPrestamoPAD } from '../prestamo-pad';

it('acota el escenario al préstamo del código y conserva el copago entre pie y préstamo', () => {
  expect(simularPrestamoPAD(100000, 85000, 10, 85000)).toEqual({
    financiado: 85000,
    pie: 15000,
    cuota: 8500,
  });
  expect(() => simularPrestamoPAD(100000, 85001, 10, 85000)).toThrow();
});

it('lee BENEF como copago y mantiene los topes por prestación', () => {
  expect(BONOS_PAD).toHaveLength(99);
  expect(new Set(BONOS_PAD.map(({ codigo }) => codigo)).size).toBe(99);
  expect(BONOS_PAD_TOP).toHaveLength(25);
  expect(BONOS_PAD.find(({ codigo }) => codigo === '2501009')).toMatchObject({
    total: 1432730,
    bonificacion: 1074550,
    copago: 358180,
    prestamo: 358180,
  });
  expect(BONOS_PAD.find(({ codigo }) => codigo === '2502027')?.prestamo).toBe(0);
  for (const bono of BONOS_PAD) {
    expect(bono.bonificacion + bono.copago).toBe(bono.total);
    expect(bono.prestamo).toBeLessThanOrEqual(bono.copago);
  }
});
