import { describe, expect, it } from 'vitest';
import { combinaciones, generarCombinacion, probabilidades, verificarCarton } from '../probabilidades';
import { numerosValidos } from '../types';

describe('combinatoria de Loto y Kino', () => {
  it('calcula exactamente las combinaciones y las categorías excluyentes', () => {
    expect(combinaciones(41, 6)).toBe(BigInt(4496388));
    expect(combinaciones(25, 14)).toBe(BigInt(4457400));
    expect(combinaciones(5, -1)).toBe(BigInt(0));
    expect(probabilidades('loto').map(({ favorables }) => Number(favorables))).toEqual([1, 6, 204, 510, 8415, 11220, 119680, 89760]);
    expect(probabilidades('kino').map(({ favorables }) => Number(favorables))).toEqual([1, 154, 5005, 60060, 330330]);
  });

  it('distingue aciertos y comodín, y rechaza números repetidos o fuera de rango', () => {
    const extraidos = [1, 2, 3, 4, 5, 6];
    expect(verificarCarton('loto', [1, 2, 3, 4, 5, 41], extraidos, 41)).toMatchObject({ acertoComodin: true, categoria: 'Súper Quina' });
    expect(verificarCarton('loto', [1, 2, 3, 4, 5, 40], extraidos, 41)?.categoria).toBe('Quina');
    expect(verificarCarton('loto', [1, 1, 3, 4, 5, 41], extraidos, 41)).toBeNull();
    expect(verificarCarton('loto', [1, 2, 3, 4, 5, 42], extraidos, 41)).toBeNull();
    expect(verificarCarton('loto', extraidos, extraidos, 6)).toBeNull();
  });

  it('genera combinaciones válidas sin reemplazo para los dos juegos', () => {
    const loto = generarCombinacion('loto', true);
    expect(numerosValidos('loto', loto.numeros)).toBe(true);
    expect(loto.comodin).toBeGreaterThanOrEqual(1);
    expect(loto.comodin).toBeLessThanOrEqual(41);
    expect(loto.numeros).not.toContain(loto.comodin);
    expect(numerosValidos('kino', generarCombinacion('kino').numeros)).toBe(true);
  });
});
