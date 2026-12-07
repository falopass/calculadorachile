import { describe, expect, it } from 'vitest';
import { calculateCalculadoraPinturaM2 } from '../calculadora-pintura-m2';

describe('calculadora-pintura-m2', () => {
  it('descuenta vanos y redondea galones hacia arriba', () => {
    const r = calculateCalculadoraPinturaM2({ superficie: 50, vanos: 5, manos: 2, rendimiento: 35, precioGalon: 20000 });
    expect(r.superficieNeta).toBe(45);
    expect(r.galonesExactos).toBe(2.57);
    expect(r.galonesComprar).toBe(3);
    expect(r.costo).toBe(60000);
  });
});
