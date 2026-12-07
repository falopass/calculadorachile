import { describe, expect, it } from 'vitest';
import { calculatePesoUruguayoAPesoChileno } from '../peso-uruguayo-a-peso-chileno';

describe('peso-uruguayo-a-peso-chileno', () => {
  it('convierte con la referencia fechada si no hay tasa disponible', () => {
    const r = calculatePesoUruguayoAPesoChileno({ monto: 1000, direccion: 'a_clp' });
    expect(r.origen).toBe('referencia');
    expect(r.resultado).toBe(25180);
  });

  it('prioriza la tasa personalizada y descarta tasas fuera de rango', () => {
    expect(calculatePesoUruguayoAPesoChileno({ monto: 2, direccion: 'a_clp', tasaPersonalizada: 10 }).resultado).toBe(20);
    const r = calculatePesoUruguayoAPesoChileno({ monto: 1, direccion: 'a_clp', tasaDisponible: { valor: 1e12, origen: 'mercado' } });
    expect(r.origen).toBe('referencia');
  });
});
