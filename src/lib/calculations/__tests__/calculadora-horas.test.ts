import { describe, expect, it } from 'vitest';
import { calculateCalculadoraHoras } from '../calculadora-horas';

describe('calculateCalculadoraHoras', () => {
  it('suma horas y minutos con carry', () => {
    const r = calculateCalculadoraHoras({ modo: 'sumar', horas1: 7, minutos1: 45, horas2: 2, minutos2: 30 });
    expect(r.minutosTotales).toBe(615);
    expect(r.horasDecimales).toBe(10.25);
  });
  it('calcula jornada con descanso y cruce de medianoche', () => {
    expect(calculateCalculadoraHoras({ modo: 'trabajadas', horaInicio: '08:30', horaFin: '18:00', descansoMinutos: 60 }).horasDecimales).toBe(8.5);
    const noche = calculateCalculadoraHoras({ modo: 'trabajadas', horaInicio: '22:00', horaFin: '06:00', descansoMinutos: 30 });
    expect(noche.cruzoMedianoche).toBe(true);
    expect(noche.horasDecimales).toBe(7.5);
  });
  it('rechaza horas inválidas', () => {
    expect(() => calculateCalculadoraHoras({ modo: 'trabajadas', horaInicio: '25:00', horaFin: '08:00' })).toThrow();
  });
});
