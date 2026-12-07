import { describe, expect, it } from 'vitest';
import { calculateUsdtAPesoChileno } from '../usdt-a-peso-chileno';

describe('usdt-a-peso-chileno', () => {
  it('convierte con la referencia fechada si no hay tasa disponible', () => {
    const r = calculateUsdtAPesoChileno({ monto: 100, direccion: 'a_clp' });
    expect(r.origen).toBe('referencia');
    expect(r.resultado).toBe(102652);
  });

  it('prioriza la tasa personalizada y descarta tasas fuera de rango', () => {
    expect(calculateUsdtAPesoChileno({ monto: 2, direccion: 'a_clp', tasaPersonalizada: 10 }).resultado).toBe(20);
    const r = calculateUsdtAPesoChileno({ monto: 1, direccion: 'a_clp', tasaDisponible: { valor: 1e12, origen: 'mercado' } });
    expect(r.origen).toBe('referencia');
  });
});
