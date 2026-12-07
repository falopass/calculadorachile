import { describe, expect, it } from 'vitest';
import { costoMetro, costoRuta, paseTardio, restriccionSantiago } from '../movilidad';

describe('Movilidad', () => {
  it('aplica Dale QR a tarifa adulta y conserva las tarifas preferenciales', () => {
    expect(costoMetro('adulto', 50, 10, 0, 0, true)).toMatchObject({ normal: 52900, total: 42000 });
    expect(costoMetro('tne', 50, 10, 0, 0, true).total).toBe(15600);
  });

  it('suma solo una vez cada plaza y duplica distancia al volver', () => {
    expect(costoRuta([[1000, 1500]], true, true, 100, 10, 1200)).toEqual({
      combustible: 24000,
      peajes: 3000,
      total: 27000,
    });
  });

  it('cuenta 30 días corridos desde el tránsito y separa el recargo', () => {
    expect(paseTardio('2026-12-20', '2027-01-19', 1500, 2000)).toMatchObject({
      disponible: '2026-12-31',
      vence: '2027-01-19',
      estado: 'vigente',
      recargo: 500,
    });
    expect(paseTardio('2026-12-20', '2027-01-20', 1500, 2000).estado).toBe('vencido');
  });

  it('distingue fuera de temporada y feriados de días con restricción', () => {
    expect(restriccionSantiago('2026-05-01', '12:00', 8, 'antiguo', 'dentro')).toBe(
      'sin-restriccion',
    );
    expect(restriccionSantiago('2027-05-03', '12:00', 8, 'antiguo', 'dentro')).toBe(
      'sin-calendario',
    );
    expect(restriccionSantiago('2026-05-04', '07:30', 8, 'antiguo', 'fuera-anillo')).toBe(
      'restringido',
    );
    expect(restriccionSantiago('2026-05-04', '12:00', 0, 'sin-sello', 'dentro')).toBe(
      'restringido',
    );
    expect(restriccionSantiago('2026-05-04', '12:00', 0, 'sin-sello', 'fuera-anillo')).toBe(
      'sin-restriccion',
    );
  });
});
