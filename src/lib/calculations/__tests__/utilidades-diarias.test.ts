import { describe, expect, it } from 'vitest';
import { calculateValidadorRut } from '../validador-rut';
import { formatearRutGenerado, generarRuts } from '../generador-rut';
import { contarTexto, formatearDuracion } from '../contador-palabras';
import {
  codificarMensaje,
  decodificarMensaje,
  normalizarParticipantes,
  sortearAmigoSecreto,
} from '../amigo-secreto';

function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

describe('generador de RUT', () => {
  it('formatea con DV módulo 11 conocido', () => {
    expect(formatearRutGenerado(12_345_678, 'puntos')).toBe('12.345.678-5');
    expect(formatearRutGenerado(12_345_678, 'guion')).toBe('12345678-5');
    expect(formatearRutGenerado(12_345_678, 'limpio')).toBe('123456785');
  });

  it('todos los RUT generados son válidos para el validador del sitio y únicos', () => {
    const ruts = generarRuts({ cantidad: 50, random: seeded(7) });
    expect(ruts).toHaveLength(50);
    expect(new Set(ruts).size).toBe(50);
    for (const rut of ruts) expect(calculateValidadorRut({ rut }).esValido).toBe(true);
  });

  it('completa rangos estrechos sin duplicados y rechaza lotes imposibles', () => {
    const rango = { minimo: 5_000_000, maximo: 5_000_002, random: () => 0 };
    expect(new Set(generarRuts({ ...rango, cantidad: 3 })).size).toBe(3);
    expect(() => generarRuts({ ...rango, cantidad: 4 })).toThrow();
    expect(() => generarRuts({ cantidad: 1, minimo: NaN })).toThrow();
  });

  it('respeta el tope por lote y valida el rango', () => {
    expect(generarRuts({ cantidad: 10_000, random: seeded(1) }).length).toBeLessThanOrEqual(500);
    expect(() => generarRuts({ cantidad: 1, minimo: 20_000_000, maximo: 10_000_000 })).toThrow();
  });
});

describe('contador de palabras', () => {
  it('cuenta palabras, caracteres, oraciones y párrafos', () => {
    const c = contarTexto('Hola, Chile. ¿Cómo estás?\n\nSegundo párrafo con año 2027.');
    expect(c.palabras).toBe(9);
    expect(c.oraciones).toBe(3);
    expect(c.parrafos).toBe(2);
    expect(c.caracteres).toBe(56);
    expect(c.caracteresSinEspacios).toBe(47);
  });

  it('texto vacío da cero y estima tiempos a 200/130 ppm', () => {
    expect(contarTexto('   ').palabras).toBe(0);
    const c = contarTexto(Array.from({ length: 400 }, () => 'palabra').join(' '));
    expect(c.segundosLectura).toBe(120);
    expect(c.segundosHabla).toBe(185);
    expect(formatearDuracion(c.segundosLectura)).toBe('2 min');
    expect(formatearDuracion(185)).toBe('3 min 5 s');
  });
});

describe('amigo secreto', () => {
  const personas = ['Ana', 'Bruno', 'Carla', 'Diego', 'Eva'];

  it('nadie se regala a sí mismo y todos regalan y reciben una vez', () => {
    for (let seed = 1; seed <= 25; seed++) {
      const r = sortearAmigoSecreto({ participantes: personas, random: seeded(seed) })!;
      expect(r).toHaveLength(5);
      for (const a of r) expect(a.quienRegala).not.toBe(a.recibe);
      expect(new Set(r.map((a) => a.recibe)).size).toBe(5);
    }
  });

  it('respeta exclusiones', () => {
    const exclusiones = [
      { de: 'Ana', a: 'Bruno' },
      { de: 'Bruno', a: 'Ana' },
      { de: 'Carla', a: 'Diego' },
    ];
    for (let seed = 1; seed <= 25; seed++) {
      const r = sortearAmigoSecreto({ participantes: personas, exclusiones, random: seeded(seed) })!;
      const mapa = new Map(r.map((a) => [a.quienRegala, a.recibe]));
      expect(mapa.get('Ana')).not.toBe('Bruno');
      expect(mapa.get('Bruno')).not.toBe('Ana');
      expect(mapa.get('Carla')).not.toBe('Diego');
    }
  });

  it('devuelve null cuando es imposible y exige 3 personas', () => {
    const imposible = sortearAmigoSecreto({
      participantes: ['A', 'B', 'C'],
      exclusiones: [
        { de: 'A', a: 'B' },
        { de: 'A', a: 'C' },
      ],
    });
    expect(imposible).toBeNull();
    expect(() => sortearAmigoSecreto({ participantes: ['A', 'a', 'B'] })).toThrow();
    expect(normalizarParticipantes([' Ana ', 'ana', '', 'Luis'])).toEqual(['Ana', 'Luis']);
  });

  it('codifica y decodifica enlaces con tildes sin backend', () => {
    const token = codificarMensaje({ de: 'María José', para: 'Ñuñoa Pérez', presupuesto: '$15.000' });
    expect(token).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(decodificarMensaje(token)).toEqual({
      de: 'María José',
      para: 'Ñuñoa Pérez',
      evento: undefined,
      presupuesto: '$15.000',
    });
    expect(decodificarMensaje('no-es-valido!!')).toBeNull();
  });
});
