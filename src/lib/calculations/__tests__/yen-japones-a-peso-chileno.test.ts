import { describe, expect, it } from 'vitest';
import { calculateYenJaponesAPesoChileno } from '../yen-japones-a-peso-chileno';

describe('yen-japones-a-peso-chileno', () => {
  it('convierte con la referencia fechada si no hay tasa disponible', () => {
    const r = calculateYenJaponesAPesoChileno({ monto: 10000, direccion: 'a_clp' });
    expect(r.origen).toBe('referencia');
    expect(r.resultado).toBe(64050);
  });

  it('prioriza la tasa personalizada y descarta tasas fuera de rango', () => {
    expect(calculateYenJaponesAPesoChileno({ monto: 2, direccion: 'a_clp', tasaPersonalizada: 10 }).resultado).toBe(20);
    const r = calculateYenJaponesAPesoChileno({ monto: 1, direccion: 'a_clp', tasaDisponible: { valor: 1e12, origen: 'mercado' } });
    expect(r.origen).toBe('referencia');
  });
});
