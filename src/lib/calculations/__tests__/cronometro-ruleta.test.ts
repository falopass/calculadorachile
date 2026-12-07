import { describe, expect, it } from 'vitest';
import { duracionTemporizador, fasePomodoro, formatearCronometro } from '../cronometro';
import { girarRuleta, indiceBajoPuntero, normalizarOpcionesRuleta } from '../ruleta';

describe('cronómetro y Pomodoro', () => {
  it('formatea minutos, horas y centésimas', () => {
    expect(formatearCronometro(0)).toBe('00:00,00');
    expect(formatearCronometro(61_230)).toBe('01:01,23');
    expect(formatearCronometro(3_726_000, false)).toBe('01:02:06');
  });

  it('alterna trabajo/pausa y da pausa larga cada 4 ciclos', () => {
    expect(fasePomodoro(0)).toEqual({ fase: 'trabajo', minutos: 25, cicloTrabajo: 1 });
    expect(fasePomodoro(1)).toEqual({ fase: 'pausa-corta', minutos: 5, cicloTrabajo: 1 });
    expect(fasePomodoro(7)).toEqual({ fase: 'pausa-larga', minutos: 15, cicloTrabajo: 4 });
    expect(fasePomodoro(8).fase).toBe('trabajo');
  });

  it('convierte el temporizador a milisegundos con topes', () => {
    expect(duracionTemporizador(0, 25, 0)).toBe(1_500_000);
    expect(duracionTemporizador(1, 90, 90)).toBe((60 + 59) * 60_000 + 59_000);
  });
});

describe('ruleta', () => {
  it('el giro siempre termina sobre el sector ganador elegido', () => {
    let seed = 3;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    let rotacion = 0;
    for (let i = 0; i < 200; i++) {
      const n = 2 + (i % 11);
      const giro = girarRuleta(n, rotacion, random);
      expect(giro.rotacionFinal).toBeGreaterThan(rotacion);
      expect(indiceBajoPuntero(giro.rotacionFinal, n)).toBe(giro.indice);
      rotacion = giro.rotacionFinal;
    }
  });

  it('normaliza opciones y exige al menos dos', () => {
    expect(normalizarOpcionesRuleta(' Ana \n\nBruno, Carla ')).toEqual(['Ana', 'Bruno', 'Carla']);
    expect(() => girarRuleta(1, 0)).toThrow();
    expect(indiceBajoPuntero(0, 4)).toBe(0);
    expect(indiceBajoPuntero(-100, 4)).toBe(1);
  });
});
