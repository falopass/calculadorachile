// ============================================
// Tests de cuenta de luz BT1 por región
// ----------------------------------------------
// Con 180 kWh el resultado debe ser la cuenta tipo de la CNE más IVA.
// ============================================

import { describe, it, expect } from 'vitest';
import { calculateCuentaLuz } from '../cuenta-luz';
import { VARIACION_LUZ } from '@/lib/q1-2027/cuentas-luz-2027';
import { REGIONES_LUZ, cuentaTipoLuz } from '@/lib/values/tarifa-luz';

describe('calculateCuentaLuz', () => {
  it.each([
    ['Metropolitana', 44_061, 42_312],
    ['Antofagasta', 47_308, 42_099],
    ['Valparaíso', 50_781, 46_445],
    ['Los Ríos', 46_236, 49_011],
    ['Los Lagos', 46_643, 48_846],
  ])('180 kWh en %s: %i hasta diciembre y %i desde enero', (region, diciembre, enero) => {
    const total = (periodo: string) => calculateCuentaLuz({ consumoKWH: 180, region, periodo }).total;
    expect(total('2026-2')).toBe(diciembre);
    expect(total('2027-1')).toBe(enero);
  });

  it('las cuentas tipo cumplen la variación oficial de enero de 2027', () => {
    expect(REGIONES_LUZ).toHaveLength(17);
    for (const region of REGIONES_LUZ) {
      const variacion = cuentaTipoLuz(region, '2027-1') / cuentaTipoLuz(region, '2026-2') - 1;
      expect(Math.round(variacion * 1000) / 10, region).toBe(VARIACION_LUZ[region]);
    }
  });

  it('sin consumo cobra solo el cargo fijo con IVA', () => {
    expect(calculateCuentaLuz({ consumoKWH: 0 })).toMatchObject({
      cargoEnergia: 0,
      cargoFijo: 620,
      total: 738,
    });
  });

  it('suma energía, cargo fijo e IVA', () => {
    const r = calculateCuentaLuz({ consumoKWH: 250 });
    expect(r.subtotal).toBe(r.cargoFijo + r.cargoEnergia);
    expect(r.iva).toBe(Math.round(r.subtotal * 0.19));
    expect(r.total).toBe(r.subtotal + r.iva);
    expect(r.precioKWH).toBe(231);
  });

  it('usa la Metropolitana desde enero de 2027 si faltan la región o el período', () => {
    const base = calculateCuentaLuz({ consumoKWH: 180 });
    expect(base).toMatchObject({ region: 'Metropolitana', periodo: '2027-1' });
    expect(calculateCuentaLuz({ consumoKWH: 180, region: 'central', periodo: 'x' })).toEqual(base);
  });

  it('un consumo negativo o no numérico cuenta como 0', () => {
    expect(calculateCuentaLuz({ consumoKWH: -50 }).cargoEnergia).toBe(0);
    expect(calculateCuentaLuz({ consumoKWH: NaN }).cargoEnergia).toBe(0);
  });
});
