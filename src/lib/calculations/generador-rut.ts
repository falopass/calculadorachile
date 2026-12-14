// ============================================
// Generador de RUT de prueba (QA / testing)
// --------------------------------------------
// Genera RUT sintéticos con dígito verificador módulo 11 válido,
// reutilizando el mismo algoritmo del validador del sitio. Son
// números aleatorios para formularios de prueba: no identifican
// a personas reales verificadas ni sirven para trámites.
// ============================================

import { calcularDigitoVerificador, formatearRut } from './validador-rut';

export type FormatoRut = 'puntos' | 'guion' | 'limpio';

export interface GeneradorRutOpciones {
  cantidad: number;
  /** Cuerpo mínimo (sin DV). Default 5.000.000. */
  minimo?: number;
  /** Cuerpo máximo (sin DV). Default 29.999.999. */
  maximo?: number;
  formato?: FormatoRut;
  /** Fuente de aleatoriedad inyectable para tests (0 ≤ r < 1). */
  random?: () => number;
}

export const MAX_RUTS_POR_LOTE = 500;

export function formatearRutGenerado(cuerpo: number, formato: FormatoRut): string {
  const texto = String(cuerpo);
  const dv = calcularDigitoVerificador(texto);
  if (formato === 'puntos') return formatearRut(texto, dv);
  if (formato === 'guion') return `${texto}-${dv}`;
  return `${texto}${dv}`;
}

export function generarRuts(opciones: GeneradorRutOpciones): string[] {
  const cantidad = Math.max(1, Math.min(MAX_RUTS_POR_LOTE, Math.floor(opciones.cantidad || 1)));
  const minimo = Math.max(1_000_000, Math.floor(opciones.minimo ?? 5_000_000));
  const maximo = Math.min(99_999_999, Math.floor(opciones.maximo ?? 29_999_999));
  if (!Number.isFinite(minimo) || !Number.isFinite(maximo)) throw new Error('Rango inválido.');
  if (minimo > maximo) throw new Error('El rango mínimo no puede superar al máximo.');
  const random = opciones.random ?? Math.random;
  const formato = opciones.formato ?? 'puntos';
  const usados = new Set<number>();
  const salida: string[] = [];
  const rango = maximo - minimo + 1;
  if (cantidad > rango) throw new Error('El rango no permite generar tantos RUT distintos.');
  // Muestreo de Floyd: una extracción por RUT, incluso si el rango se agota.
  for (let limite = maximo - cantidad + 1; limite <= maximo; limite++) {
    const candidato = minimo + Math.floor(random() * (limite - minimo + 1));
    const cuerpo = usados.has(candidato) ? limite : candidato;
    usados.add(cuerpo);
    salida.push(formatearRutGenerado(cuerpo, formato));
  }
  return salida;
}
