import { describe, expect, it } from 'vitest';
import {
  calcularNota,
  calculateEscalaNotas,
  escalaToCsv,
  parseVarianteEscala,
  todasLasVariantesEscala,
  VARIANTES_ESCALA_TOP,
} from '../escala-notas-programatica';

describe('escala de notas programática', () => {
  it('al 60% de 100 puntos: 60 pts = 4,0, 30 pts = 2,5, 80 pts = 5,5 y 100 pts = 7,0', () => {
    const cfg = { puntajeMaximo: 100, exigencia: 60 };
    expect(calcularNota(0, cfg)).toBe(1);
    expect(calcularNota(30, cfg)).toBe(2.5);
    expect(calcularNota(60, cfg)).toBe(4);
    expect(calcularNota(80, cfg)).toBe(5.5);
    expect(calcularNota(100, cfg)).toBe(7);
  });

  it('al 50% el puntaje de aprobación es la mitad', () => {
    const r = calculateEscalaNotas({ puntajeMaximo: 40, exigencia: 50 });
    expect(r.puntajeAprobacion).toBe(20);
    expect(r.filas.find((f) => f.puntaje === 20)?.nota).toBe(4);
    expect(r.filas.find((f) => f.puntaje === 10)?.nota).toBe(2.5);
    expect(r.puntajeMinimoAprobatorio).toBe(20);
  });

  it('aproxima a la décima con 0,05 hacia arriba', () => {
    // 60%, 70 pts: Pa = 42. 41 pts → 1 + 3·41/42 = 3,928… → 3,9
    expect(calcularNota(41, { puntajeMaximo: 70 })).toBe(3.9);
    // 59 de 100 al 60% → 1 + 3·59/60 = 3,95 → 4,0 (redondeo escolar)
    expect(calcularNota(59, { puntajeMaximo: 100 })).toBe(4);
  });

  it('genera filas con incremento de 0,5 e incluye el puntaje máximo', () => {
    const r = calculateEscalaNotas({ puntajeMaximo: 25, incremento: 0.5 });
    expect(r.filas).toHaveLength(51);
    expect(r.filas[0]).toEqual({ puntaje: 0, nota: 1, aprobado: false });
    expect(r.filas.at(-1)).toEqual({ puntaje: 25, nota: 7, aprobado: true });
  });

  it('respeta escalas personalizadas (2,0 a 7,0 con aprobación 4,0)', () => {
    expect(calcularNota(0, { puntajeMaximo: 10, notaMinima: 2 })).toBe(2);
  });

  it('rechaza configuraciones inválidas', () => {
    expect(() => calculateEscalaNotas({ puntajeMaximo: 0 })).toThrow();
    expect(() => calculateEscalaNotas({ puntajeMaximo: 10, notaAprobacion: 8 })).toThrow();
    expect(() => calculateEscalaNotas({ puntajeMaximo: 10, exigencia: 0 })).toThrow(/1% y 99%/);
    expect(() => calculateEscalaNotas({ puntajeMaximo: 10, exigencia: 100 })).toThrow(/1% y 99%/);
  });

  it('CSV usa punto y coma y coma decimal', () => {
    const csv = escalaToCsv(calculateEscalaNotas({ puntajeMaximo: 2 }));
    expect(csv.split('\r\n')[0]).toBe('Puntaje;Nota;Estado');
    expect(csv).toContain('2;7,0;Aprobado');
  });

  it('parsea las variantes válidas y rechaza el resto', () => {
    expect(parseVarianteEscala('al-70')).toMatchObject({ exigencia: 70, puntajeMaximo: 100 });
    expect(parseVarianteEscala('36-puntos')).toMatchObject({ exigencia: 60, puntajeMaximo: 36 });
    expect(parseVarianteEscala('al-60-40-puntos')).toMatchObject({ exigencia: 60, puntajeMaximo: 40 });
    expect(parseVarianteEscala('al-65')).toBeNull();
    expect(parseVarianteEscala('13-puntos')).toBeNull();
    expect(parseVarianteEscala('al-60-35-puntos')).toBeNull();
    const todas = todasLasVariantesEscala();
    expect(todas).toHaveLength(4 + 27 + 6);
    expect(new Set(todas).size).toBe(todas.length);
    for (const slug of VARIANTES_ESCALA_TOP) expect(todas).toContain(slug);
  });
});
