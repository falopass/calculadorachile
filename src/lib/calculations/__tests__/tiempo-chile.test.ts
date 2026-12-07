import { describe, expect, it } from 'vitest';
import {
  formatearOffset,
  offsetContinentalSegunDecreto,
  offsetMinutos,
  primerSabado,
  proximoCambioHora,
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
