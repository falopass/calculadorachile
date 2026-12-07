import { describe, expect, it } from 'vitest';
import {
  calculateCalculadoraImpuestoVerdeAutos,
  calculadoraImpuestoVerdeAutosToResults,
} from '../calculadora-impuesto-verde-autos';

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

  it.each(['electrico', 'exento'] as const)(
    'devuelve $0 sin exigir datos de cálculo en modo %s',
    (condicion) => {
      const r = calculateCalculadoraImpuestoVerdeAutos({
        precioVenta: 0,
        rendimientoUrbano: 0,
        emisionNox: 0,
        condicion,
      });
      expect(r.exento).toBe(true);
      expect(r.impuestoCLP).toBe(0);
    },
  );

  it('los taxis pagan el impuesto inicial y el resultado indica devolución ante el SII', () => {
    const r = calculateCalculadoraImpuestoVerdeAutos({
      precioVenta: 15_000_000,
      rendimientoUrbano: 15,
      emisionNox: 0.04,
      condicion: 'taxi-devolucion',
      valorUTM: 72802,
    });
    expect(r.exento).toBe(false);
    expect(r.impuestoUTM).toBe(6.42);
    expect(r.impuestoCLP).toBe(467389);

    const results = calculadoraImpuestoVerdeAutosToResults(r);
    expect(results[0]).toMatchObject({ label: 'Impuesto verde inicial', value: 467389 });
    expect(results[0].note?.text).toContain('devolución ante el SII');
  });
});
