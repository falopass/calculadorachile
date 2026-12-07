import { describe, expect, it } from 'vitest';
import { calculateCalculadoraImpuestoVerdeAutos } from '../calculadora-impuesto-verde-autos';

describe('calculadora-impuesto-verde-autos', () => {
  it('reproduce el ejemplo del SII: $15.000.000, 15 km/l y 0,04 g/km NOx = 6,42 UTM', () => {
    const r = calculateCalculadoraImpuestoVerdeAutos({
      precioVenta: 15_000_000,
      rendimientoUrbano: 15,
      emisionNox: 0.04,
      condicion: 'afecto',
      valorUTM: 72802,
    });
    expect(r.impuestoUTM).toBe(6.42);
    expect(r.impuestoCLP).toBe(467389);
  });

  it('los eléctricos están exentos', () => {
    const r = calculateCalculadoraImpuestoVerdeAutos({
      precioVenta: 30_000_000,
      rendimientoUrbano: 0,
      emisionNox: 0,
      condicion: 'electrico',
    });
    expect(r.exento).toBe(true);
    expect(r.impuestoCLP).toBe(0);
  });
});
