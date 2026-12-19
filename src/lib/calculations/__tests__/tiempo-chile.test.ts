import { describe, expect, it } from 'vitest';
import {
  cambiosHoraVigentes,
  fechaLargaConDia,
  formatearOffset,
  horaLocalDelCambio,
  instanteDesdeHoraLocal,
  offsetContinentalSegunDecreto,
  offsetMinutos,
  partesLocales,
  primerSabado,
  proximoCambioHora,
  transicionesOffset,
} from '../tiempo-chile';

describe('tiempo-chile (DS 98/2026)', () => {
  it('calcula el primer sábado del mes', () => {
    expect(primerSabado(2027, 4)).toBe(3);
    expect(primerSabado(2027, 9)).toBe(4);
    expect(primerSabado(2028, 4)).toBe(1);
  });

  it('el próximo cambio desde diciembre de 2026 es el sábado 3 de abril de 2027', () => {
    const cambio = proximoCambioHora(new Date('2026-12-07T12:00:00Z'));
    expect(cambio?.tipo).toBe('invierno');
    expect(cambio?.sabado).toBe('2027-04-03');
  });

  it('aplica los offsets del decreto en Chile continental', () => {
    expect(offsetContinentalSegunDecreto(new Date('2027-01-15T12:00:00Z'))).toBe(-180);
    expect(offsetContinentalSegunDecreto(new Date('2027-06-15T12:00:00Z'))).toBe(-240);
    expect(offsetContinentalSegunDecreto(new Date('2026-01-15T12:00:00Z'))).toBeNull();
  });

  it('formatea el offset con signo tipográfico', () => {
    expect(formatearOffset(-180)).toBe('UTC−3');
    expect(formatearOffset(-300)).toBe('UTC−5');
  });

  it('Magallanes queda en UTC−3 todo el año', () => {
    expect(offsetMinutos('America/Punta_Arenas', new Date('2027-06-15T12:00:00Z'))).toBe(-180);
  });
});

describe('conversión entre Santiago, Madrid y Canarias', () => {
  const desde = new Date('2027-01-01T00:00:00Z');
  const hasta = new Date('2028-01-01T00:00:00Z');

  it('lee los cambios de hora de España en 2027 (último domingo de marzo y de octubre)', () => {
    const madrid = transicionesOffset('Europe/Madrid', desde, hasta);
    expect(madrid.map((t) => [t.instante.toISOString(), t.antes, t.despues])).toEqual([
      ['2027-03-28T01:00:00.000Z', 60, 120],
      ['2027-10-31T01:00:00.000Z', 120, 60],
    ]);
    const canarias = transicionesOffset('Atlantic/Canary', desde, hasta);
    expect(canarias.map((t) => t.instante.toISOString())).toEqual(
      madrid.map((t) => t.instante.toISOString()),
    );
  });

  it('los cambios de Chile coinciden con el calendario del DS 98/2026', () => {
    const chile = transicionesOffset('America/Santiago', desde, hasta);
    const decreto = cambiosHoraVigentes().filter(
      (c) => c.instante >= desde && c.instante < hasta,
    );
    expect(chile.map((t) => t.instante.toISOString())).toEqual(
      decreto.map((c) => c.instante.toISOString()),
    );
    expect(horaLocalDelCambio('America/Santiago', chile[0].instante)).toEqual({
      fecha: '2027-04-03',
      hora: '24:00',
    });
    expect(horaLocalDelCambio('Europe/Madrid', new Date('2027-03-28T01:00:00Z'))).toEqual({
      fecha: '2027-03-28',
      hora: '02:00',
    });
  });

  it('convierte una hora de pared en un instante y lo vuelve a leer en otra zona', () => {
    const santiago = instanteDesdeHoraLocal('America/Santiago', '2026-12-19', '10:30')!;
    expect(santiago.existe).toBe(true);
    expect(santiago.instante.toISOString()).toBe('2026-12-19T13:30:00.000Z');
    expect(partesLocales('Europe/Madrid', santiago.instante)).toEqual({
      fecha: '2026-12-19',
      hora: '14:30',
    });
    expect(partesLocales('Atlantic/Canary', santiago.instante).hora).toBe('13:30');
    // Cruce de día: 21:00 en Santiago (julio, UTC−4) son las 03:00 del día siguiente en Madrid.
    const julio = instanteDesdeHoraLocal('America/Santiago', '2027-07-10', '21:00')!;
    expect(partesLocales('Europe/Madrid', julio.instante)).toEqual({
      fecha: '2027-07-11',
      hora: '03:00',
    });
  });

  it('marca la hora inexistente del salto de horario y rechaza fechas inválidas', () => {
    const salto = instanteDesdeHoraLocal('Europe/Madrid', '2027-03-28', '02:30')!;
    expect(salto.existe).toBe(false);
    expect(partesLocales('Europe/Madrid', salto.instante).hora).toBe('03:30');
    expect(instanteDesdeHoraLocal('Europe/Madrid', '2027-02-30', '10:00')).toBeNull();
    expect(instanteDesdeHoraLocal('Europe/Madrid', '2027-02-10', '25:00')).toBeNull();
    expect(instanteDesdeHoraLocal('Europe/Madrid', '', '')).toBeNull();
  });

  it('escribe la fecha larga con el día de la semana', () => {
    expect(fechaLargaConDia('2027-03-28')).toBe('domingo 28 de marzo de 2027');
    expect(fechaLargaConDia('2026-12-19')).toBe('sábado 19 de diciembre de 2026');
  });
});
