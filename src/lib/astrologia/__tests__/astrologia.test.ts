import { describe, expect, it } from 'vitest';
import { calcularCarta, diaJuliano, horaLocalAUtc } from '../carta-astral';
import { CIUDADES } from '../ciudades';
import { anioPersonal, caminoDeVida, numeroExpresion, reducirPitagorico } from '../numerologia';
import { fichaMes, MESES_ZODIACO, signoPorLongitud } from '../zodiaco';
import { fechaAnioNuevoChino, signoChino } from '../horoscopo-chino';

describe('astrología determinística', () => {
  it('genera dos signos por ficha y mantiene el cambio de diciembre', () => {
    expect(MESES_ZODIACO.map(fichaMes).filter(Boolean)).toHaveLength(12);
    expect(fichaMes('enero')).toMatchObject({ cambio: 20, primero: { nombre: 'Capricornio' }, segundo: { nombre: 'Acuario' } });
    expect(fichaMes('diciembre')).toMatchObject({ cambio: 22, segundo: { nombre: 'Capricornio' } });
    expect(signoPorLongitud(-1).nombre).toBe('Piscis');
    expect(signoPorLongitud(360).nombre).toBe('Aries');
  });

  it('resuelve el año lunar a ambos lados del límite y cubre todos los años del conjunto', () => {
    expect(fechaAnioNuevoChino(1920)).toBe('1920-02-20');
    expect(fechaAnioNuevoChino(2035)).toBe('2035-02-08');
    expect(Array.from({ length: 116 }, (_, i) => fechaAnioNuevoChino(1920 + i)).every(Boolean)).toBe(true);
    expect(signoChino('2024-02-09')).toMatchObject({ anioLunar: 2023, animal: { slug: 'conejo' }, elemento: 'Agua' });
    expect(signoChino('2024-02-10')).toMatchObject({ anioLunar: 2024, animal: { slug: 'dragon' }, elemento: 'Madera' });
    expect(signoChino('1920-01-01')).toMatchObject({ anioLunar: 1919, animal: { slug: 'cabra' } });
    expect(signoChino('2025-02-29')).toBeNull();
    expect(signoChino('2036-01-01')).toBeNull();
  });

  it('convierte hora civil, usa la primera hora repetida y detecta horas omitidas', () => {
    expect(horaLocalAUtc('2025-01-10', '12:30', 'America/Santiago')?.toISOString()).toBe('2025-01-10T15:30:00.000Z');
    expect(horaLocalAUtc('2025-07-10', '12:30', 'America/Santiago')?.toISOString()).toBe('2025-07-10T16:30:00.000Z');
    expect(horaLocalAUtc('2025-11-02', '01:30', 'America/New_York')?.toISOString()).toBe('2025-11-02T05:30:00.000Z');
    expect(horaLocalAUtc('2025-03-09', '02:30', 'America/New_York')).toBeNull();
    expect(horaLocalAUtc('2025-02-30', '12:00', 'America/Santiago')).toBeNull();
    expect(CIUDADES.every(({ zona }) => horaLocalAUtc('2025-01-10', '12:00', zona) instanceof Date)).toBe(true);
    expect(horaLocalAUtc('2025-07-10', '12:30', 'America/Coyhaique')?.toISOString()).toBe('2025-07-10T15:30:00.000Z');
  });

  it('obtiene las efemérides aproximadas J2000 y el ascendente oriental', () => {
    const utc = new Date('2000-01-01T12:00:00Z');
    expect(diaJuliano(utc)).toBe(2451545);
    const carta = calcularCarta(utc, 0, -280.46061837 + 360);
    expect(carta?.sol).toBeCloseTo(280.37, 1);
    expect(carta?.luna).toBeCloseTo(223.32, 1);
    expect(carta?.lst).toBeCloseTo(0, 4);
    expect(carta?.ascendente).toBeCloseTo(90, 4);
    expect(carta?.medioCielo).toBeCloseTo(0, 4);
  });

  it('normaliza nombres y preserva 11, 22 y 33 donde aplica la reducción', () => {
    expect([29, 22, 33, 47].map(reducirPitagorico)).toEqual([11, 22, 33, 11]);
    expect(caminoDeVida('1990-01-03')).toBe(5);
    expect(anioPersonal('1990-01-01', 2025)).toBe(11);
    expect(numeroExpresion('Ána Ñ')).toBe(numeroExpresion('ANA N'));
    expect(numeroExpresion('123')).toBeNull();
  });
});
