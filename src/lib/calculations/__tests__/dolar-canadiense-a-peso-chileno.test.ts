import { describe, expect, it } from 'vitest';
import { calculateDolarCanadienseAPesoChileno } from '../dolar-canadiense-a-peso-chileno';

describe('dolar-canadiense-a-peso-chileno', () => {
  it('convierte con la referencia fechada si no hay tasa disponible', () => {
    const r = calculateDolarCanadienseAPesoChileno({ monto: 100, direccion: 'a_clp' });
    expect(r.origen).toBe('referencia');
    expect(r.resultado).toBe(72307);
  });

  it('prioriza la tasa personalizada y descarta tasas fuera de rango', () => {
    expect(calculateDolarCanadienseAPesoChileno({ monto: 2, direccion: 'a_clp', tasaPersonalizada: 10 }).resultado).toBe(20);
    const r = calculateDolarCanadienseAPesoChileno({ monto: 1, direccion: 'a_clp', tasaDisponible: { valor: 1e12, origen: 'mercado' } });
    expect(r.origen).toBe('referencia');
  });
});
