// ============================================
// Contador de palabras y caracteres
// --------------------------------------------
// Cuenta palabras, caracteres (con y sin espacios), oraciones,
// párrafos y estima tiempos de lectura (200 ppm) y de habla
// (130 ppm), referencias usuales de lectura silenciosa y discurso
// en español. Puro y sin dependencias.
// ============================================

export const PALABRAS_POR_MINUTO_LECTURA = 200;
export const PALABRAS_POR_MINUTO_HABLA = 130;

export interface ConteoTexto {
  palabras: number;
  caracteres: number;
  caracteresSinEspacios: number;
  oraciones: number;
  parrafos: number;
  /** Segundos estimados de lectura silenciosa. */
  segundosLectura: number;
  /** Segundos estimados de lectura en voz alta. */
  segundosHabla: number;
}

export function contarTexto(texto: string): ConteoTexto {
  const limpio = texto.replace(/\r\n?/g, '\n');
  // Grafemas aproximados: cuenta puntos de código, no unidades UTF-16 (emoji = 1).
  const caracteres = Array.from(limpio).length;
  const caracteresSinEspacios = Array.from(limpio.replace(/\s/g, '')).length;
  const palabras = limpio.match(/[\p{L}\p{N}]+(?:[-'’.][\p{L}\p{N}]+)*/gu)?.length ?? 0;
  const oraciones = palabras === 0 ? 0 : limpio.split(/[.!?¡¿…]+(?:\s|$)/).filter((s) => /[\p{L}\p{N}]/u.test(s)).length;
  const parrafos = limpio.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length;
  return {
    palabras,
    caracteres,
    caracteresSinEspacios,
    oraciones,
    parrafos,
    segundosLectura: Math.round((palabras / PALABRAS_POR_MINUTO_LECTURA) * 60),
    segundosHabla: Math.round((palabras / PALABRAS_POR_MINUTO_HABLA) * 60),
  };
}

export function formatearDuracion(segundos: number): string {
  if (segundos <= 0) return '0 s';
  const min = Math.floor(segundos / 60);
  const s = segundos % 60;
  if (min === 0) return `${s} s`;
  return s === 0 ? `${min} min` : `${min} min ${s} s`;
}
