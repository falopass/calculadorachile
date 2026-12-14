import { describe, expect, it } from 'vitest';
import { bitcoinAPesoChilenoToResults, calculateBitcoinAPesoChileno } from '../bitcoin-a-peso-chileno';

describe('bitcoin-a-peso-chileno', () => {
  it('convierte con la referencia fechada si no hay tasa disponible', () => {
    const r = calculateBitcoinAPesoChileno({ monto: 0.01, direccion: 'a_clp' });
    expect(r.origen).toBe('referencia');
    expect(r.resultado).toBe(487922);
  });

  it('prioriza la tasa personalizada y descarta tasas fuera de rango', () => {
    expect(calculateBitcoinAPesoChileno({ monto: 2, direccion: 'a_clp', tasaPersonalizada: 10 }).resultado).toBe(20);
    const r = calculateBitcoinAPesoChileno({ monto: 1, direccion: 'a_clp', tasaDisponible: { valor: 1e12, origen: 'mercado' } });
    expect(r.origen).toBe('referencia');
  });
});

it('muestra el monto original con precisión de satoshis', () => {
  const r = calculateBitcoinAPesoChileno({ monto: 0.00001234, direccion: 'a_clp' });
  expect(bitcoinAPesoChilenoToResults(r)[0].label).toContain('0,00001234 BTC');
});
