import { describe, expect, it } from 'vitest';
import { calculateCalculadoraEstacionamientoAeropuertoSantiago } from '../calculadora-estacionamiento-aeropuerto-santiago';

const calc = calculateCalculadoraEstacionamientoAeropuertoSantiago;

describe('calculadora-estacionamiento-aeropuerto-santiago', () => {
  it('no cobra bajo 10 minutos', () => {
    expect(calc({ zona: 'expreso', dias: 0, horas: 0, minutos: 9, tarifaMinuto: 0 }).total).toBe(0);
  });

  it('cobra por minuto y redondea a la centena', () => {
    expect(calc({ zona: 'expreso', dias: 0, horas: 2, minutos: 0, tarifaMinuto: 0 }).total).toBe(5900);
  });

  it('aplica el tope diario de 10 horas por cada 24 horas', () => {
    const r = calc({ zona: 'pehuen-patagua', dias: 5, horas: 3, minutos: 0, tarifaMinuto: 0 });
    expect(r.topeDiario).toBe(12900);
    expect(r.total).toBe(68200);
  });
});
