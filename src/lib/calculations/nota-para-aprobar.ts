// ============================================
// Calculadora de Nota Necesaria en el Examen para Aprobar (Chile)
// --------------------------------------------
// Escala de calificaciones 1,0 a 7,0 y aprobación mínima 4,0:
// Decreto 67/2018 Mineduc, art. 8.
// https://www.bcn.cl/leychile/navegar?idNorma=1127255
//
// Fórmula base:
//   promedioFinal = promedioPresentacion × (1 − w) + notaExamen × w
//   notaExamenExacta = (umbral − promedioPresentacion × (1 − w)) / w
//
// Soporta dos reglas de redondeo institucional:
//   - 'decima': promedio final aproximado a 1 decimal (3,95 → 4,0).
//   - 'exacto': promedio final sin aproximación previa (requiere ≥ 4,00).
// ============================================

import { ESCALA_NOTAS } from '@/lib/values/educacion';
import type { CalculatorResult } from '@/types/calculator';
import { aproximar } from './promedio-notas';

export const DECRETO_67_URL = 'https://www.bcn.cl/leychile/navegar?idNorma=1127255';

export type RedondeoNotaExamen = 'decima' | 'exacto';
export type EstadoNotaExamen = 'ya-aprobado' | 'alcanzable' | 'imposible';

export interface NotaParaAprobarInput {
  /** Promedio actual de presentación antes del examen (escala 1,0 a 7,0). */
  promedioPresentacion: number;
  /** Ponderación del examen final en porcentaje (1% a 100%, ej. 30 o 40). */
  ponderacionExamen: number;
  /** Nota mínima de aprobación (por defecto 4,0 según Decreto 67/2018 Mineduc). */
  notaAprobacion?: number;
  /** Regla institucional de redondeo final: a 1 decimal (3,95 → 4,0) o exacto. */
  redondeo?: RedondeoNotaExamen;
}

export interface MetaNotaExamen {
  /** Promedio final objetivo (ej. 4,0; 5,0 o 6,0). */
  objetivo: number;
  /** Estado de alcanzabilidad en escala chilena 1,0 a 7,0. */
  estado: EstadoNotaExamen;
  /** Nota matemática exacta requerida en el examen (2 decimales; puede ser < 1,0 o > 7,0). */
  notaExactaRequerida: number;
  /** Nota mínima a 1 decimal (1,0 a 7,0) para lograr la meta, o null si supera 7,0. */
  notaExamenMinima: number | null;
  /** Promedio final alcanzado con la nota mínima (o con 7,0 si la meta es imposible). */
  promedioFinalAlcanzado: number;
}

export interface NotaParaAprobarResult {
  promedioPresentacion: number;
  ponderacionPresentacion: number;
  ponderacionExamen: number;
  notaAprobacion: number;
  redondeo: RedondeoNotaExamen;
  /** Umbral numérico efectivo para cumplir la nota de aprobación (ej. 3,95 en modo décima). */
  umbralAprobacionEfectivo: number;
  estado: EstadoNotaExamen;
  /** Nota matemática exacta requerida en el examen (2 decimales). */
  notaExactaRequerida: number;
  /** Nota mínima de examen en escala 1,0 a 7,0 (1 decimal), o null si supera 7,0. */
  notaExamenMinima: number | null;
  /** Promedio final si obtienes 1,0 en el examen (según regla de redondeo). */
  promedioConUno: number;
  /** Promedio final exacto (2 decimales) si obtienes 1,0 en el examen. */
  promedioConUnoExacto: number;
  /** Promedio máximo alcanzable si obtienes 7,0 en el examen (según regla de redondeo). */
  promedioMaximoAlcanzable: number;
  /** Promedio máximo exacto (2 decimales) si obtienes 7,0 en el examen. */
  promedioMaximoExacto: number;
  /** Promedio final esperado al obtener notaExamenMinima (o con 7,0 si es imposible). */
  promedioFinalEsperado: number;
  /** Nota necesaria en el examen para lograr promedio final 5,0. */
  metaCinco: MetaNotaExamen;
  /** Nota necesaria en el examen para lograr promedio final 6,0. */
  metaSeis: MetaNotaExamen;
}

function formatNota(valor: number, decimales = 1): string {
  return valor.toFixed(decimales).replace('.', ',');
}

function promedioFinalRaw(promedioPresentacion: number, pesoExamen: number, notaExamen: number): number {
  return promedioPresentacion * (1 - pesoExamen) + notaExamen * pesoExamen;
}

function aplicarRedondeo(valorRaw: number, redondeo: RedondeoNotaExamen): number {
  return redondeo === 'decima' ? aproximar(valorRaw, 1) : aproximar(valorRaw, 2);
}

function cumpleObjetivo(valorRaw: number, objetivo: number, redondeo: RedondeoNotaExamen): boolean {
  if (redondeo === 'decima') {
    return aproximar(valorRaw, 1) + 1e-9 >= objetivo;
  }
  return valorRaw + 1e-9 >= objetivo;
}

function umbralParaObjetivo(objetivo: number, redondeo: RedondeoNotaExamen): number {
  if (redondeo === 'exacto') {
    return aproximar(objetivo, 2);
  }
  const metaDecima = Math.ceil((objetivo - 1e-9) * 10) / 10;
  return aproximar(Math.max(ESCALA_NOTAS.minima, metaDecima - 0.05), 2);
}

function evaluarMeta(
  promedioPresentacion: number,
  pesoExamen: number,
  objetivo: number,
  redondeo: RedondeoNotaExamen,
): MetaNotaExamen {
  const umbral = umbralParaObjetivo(objetivo, redondeo);
  const notaExactaRaw = (umbral - promedioPresentacion * (1 - pesoExamen)) / pesoExamen;
  const notaExactaRequerida = aproximar(notaExactaRaw, 2);

  const conUnoRaw = promedioFinalRaw(promedioPresentacion, pesoExamen, ESCALA_NOTAS.minima);
  if (cumpleObjetivo(conUnoRaw, objetivo, redondeo)) {
    return {
      objetivo,
      estado: 'ya-aprobado',
      notaExactaRequerida,
      notaExamenMinima: ESCALA_NOTAS.minima,
      promedioFinalAlcanzado: aplicarRedondeo(conUnoRaw, redondeo),
    };
  }

  const conSieteRaw = promedioFinalRaw(promedioPresentacion, pesoExamen, ESCALA_NOTAS.maxima);
  if (!cumpleObjetivo(conSieteRaw, objetivo, redondeo)) {
    return {
      objetivo,
      estado: 'imposible',
      notaExactaRequerida,
      notaExamenMinima: null,
      promedioFinalAlcanzado: aplicarRedondeo(conSieteRaw, redondeo),
    };
  }

  // Búsqueda exacta sobre los 61 valores válidos de la escala chilena (1,0 a 7,0 con 1 decimal).
  let notaExamenMinima: number = ESCALA_NOTAS.maxima;
  let promedioAlcanzadoRaw = conSieteRaw;
  for (let decimas = 10; decimas <= 70; decimas += 1) {
    const candidata = decimas / 10;
    const finalRaw = promedioFinalRaw(promedioPresentacion, pesoExamen, candidata);
    if (cumpleObjetivo(finalRaw, objetivo, redondeo)) {
      notaExamenMinima = candidata;
      promedioAlcanzadoRaw = finalRaw;
      break;
    }
  }

  return {
    objetivo,
    estado: 'alcanzable',
    notaExactaRequerida,
    notaExamenMinima,
    promedioFinalAlcanzado: aplicarRedondeo(promedioAlcanzadoRaw, redondeo),
  };
}

/**
 * Calcula la nota mínima necesaria en el examen final para aprobar una asignatura
 * en escala chilena (1,0 a 7,0), considerando ponderación del examen y regla de
 * redondeo institucional.
 */
export function calculateNotaParaAprobar(input: NotaParaAprobarInput): NotaParaAprobarResult {
  const { promedioPresentacion, ponderacionExamen } = input;
  const notaAprobacion = input.notaAprobacion ?? ESCALA_NOTAS.aprobacion;
  const redondeo: RedondeoNotaExamen = input.redondeo === 'exacto' ? 'exacto' : 'decima';

  if (
    !Number.isFinite(promedioPresentacion) ||
    promedioPresentacion < ESCALA_NOTAS.minima ||
    promedioPresentacion > ESCALA_NOTAS.maxima
  ) {
    throw new Error('El promedio de presentación debe estar entre 1,0 y 7,0.');
  }

  if (
    !Number.isFinite(ponderacionExamen) ||
    ponderacionExamen <= 0 ||
    ponderacionExamen > 100
  ) {
    throw new Error('La ponderación del examen debe estar entre 1% y 100%.');
  }

  if (
    !Number.isFinite(notaAprobacion) ||
    notaAprobacion < ESCALA_NOTAS.minima ||
    notaAprobacion > ESCALA_NOTAS.maxima
  ) {
    throw new Error('La nota de aprobación debe estar entre 1,0 y 7,0.');
  }

  const pesoExamen = ponderacionExamen / 100;
  const ponderacionPresentacion = aproximar(100 - ponderacionExamen, 2);

  const metaAprobacion = evaluarMeta(promedioPresentacion, pesoExamen, notaAprobacion, redondeo);
  const metaCinco = evaluarMeta(promedioPresentacion, pesoExamen, 5.0, redondeo);
  const metaSeis = evaluarMeta(promedioPresentacion, pesoExamen, 6.0, redondeo);

  const conUnoRaw = promedioFinalRaw(promedioPresentacion, pesoExamen, ESCALA_NOTAS.minima);
  const conSieteRaw = promedioFinalRaw(promedioPresentacion, pesoExamen, ESCALA_NOTAS.maxima);

  return {
    promedioPresentacion: aproximar(promedioPresentacion, 2),
    ponderacionPresentacion,
    ponderacionExamen: aproximar(ponderacionExamen, 2),
    notaAprobacion: aproximar(notaAprobacion, 2),
    redondeo,
    umbralAprobacionEfectivo: umbralParaObjetivo(notaAprobacion, redondeo),
    estado: metaAprobacion.estado,
    notaExactaRequerida: metaAprobacion.notaExactaRequerida,
    notaExamenMinima: metaAprobacion.notaExamenMinima,
    promedioConUno: aplicarRedondeo(conUnoRaw, redondeo),
    promedioConUnoExacto: aproximar(conUnoRaw, 2),
    promedioMaximoAlcanzable: aplicarRedondeo(conSieteRaw, redondeo),
    promedioMaximoExacto: aproximar(conSieteRaw, 2),
    promedioFinalEsperado: metaAprobacion.promedioFinalAlcanzado,
    metaCinco,
    metaSeis,
  };
}

function metaToResultRow(meta: MetaNotaExamen): CalculatorResult {
  const etiquetaObjetivo = formatNota(meta.objetivo, 1);
  if (meta.estado === 'ya-aprobado') {
    return {
      label: `Nota en examen para promedio ${etiquetaObjetivo}`,
      value: ESCALA_NOTAS.minima,
      format: 'text',
      textValue: 'Ya asegurado (basta 1,0)',
      note: {
        text: `Incluso con 1,0 en el examen obtienes ${formatNota(meta.promedioFinalAlcanzado, 1)}.`,
      },
    };
  }
  if (meta.estado === 'imposible') {
    return {
      label: `Nota en examen para promedio ${etiquetaObjetivo}`,
      value: meta.notaExactaRequerida,
      format: 'text',
      textValue: `No alcanzable (requiere ${formatNota(meta.notaExactaRequerida, 2)})`,
      note: {
        text: `Supera la nota máxima 7,0; con 7,0 en el examen alcanzas ${formatNota(meta.promedioFinalAlcanzado, 1)}.`,
      },
    };
  }
  return {
    label: `Nota en examen para promedio ${etiquetaObjetivo}`,
    value: meta.notaExamenMinima ?? ESCALA_NOTAS.maxima,
    format: 'number',
    note: {
      text: `Cálculo exacto: ${formatNota(meta.notaExactaRequerida, 2)}. Con ${formatNota(meta.notaExamenMinima ?? ESCALA_NOTAS.maxima, 1)} cierras en ${formatNota(meta.promedioFinalAlcanzado, 1)}.`,
    },
  };
}

/**
 * Convierte el resultado de `calculateNotaParaAprobar` en filas `CalculatorResult[]`.
 */
export function notaParaAprobarToResults(result: NotaParaAprobarResult): CalculatorResult[] {
  const fuenteDecreto = {
    name: 'Decreto 67/2018 Mineduc (escala 1,0 a 7,0)',
    url: DECRETO_67_URL,
  };

  const notaMetaTexto = formatNota(result.notaAprobacion, 1);
  const reglaRedondeoTexto =
    result.redondeo === 'decima'
      ? `aproximación institucional a 1 decimal (umbral ${formatNota(result.umbralAprobacionEfectivo, 2)} → ${notaMetaTexto})`
      : `criterio exacto sin redondeo previo (${formatNota(result.umbralAprobacionEfectivo, 2)})`;

  let principal: CalculatorResult;
  if (result.estado === 'ya-aprobado') {
    principal = {
      label: `Nota mínima en el examen (${result.ponderacionExamen}%) para aprobar`,
      value: ESCALA_NOTAS.minima,
      format: 'text',
      textValue: 'Ya aprobado (1,0 basta)',
      highlight: true,
      note: {
        text: `Incluso sacando 1,0 en el examen cierras en ${formatNota(result.promedioConUno, result.redondeo === 'decima' ? 1 : 2)}, cumpliendo la meta de ${notaMetaTexto} con ${reglaRedondeoTexto}. Verifica si tu reglamento exige nota mínima en el examen.`,
        source: fuenteDecreto,
      },
    };
  } else if (result.estado === 'imposible') {
    principal = {
      label: `Nota mínima en el examen (${result.ponderacionExamen}%) para aprobar`,
      value: result.notaExactaRequerida,
      format: 'text',
      textValue: `Imposible (supera 7,0: requiere ${formatNota(result.notaExactaRequerida, 2)})`,
      highlight: true,
      note: {
        text: `Aun sacando 7,0 en el examen tu promedio máximo alcanzable es ${formatNota(result.promedioMaximoAlcanzable, result.redondeo === 'decima' ? 1 : 2)} (bajo ${notaMetaTexto} con ${reglaRedondeoTexto}).`,
        source: fuenteDecreto,
      },
    };
  } else {
    const notaMinima = result.notaExamenMinima ?? ESCALA_NOTAS.maxima;
    principal = {
      label: `Nota mínima en el examen (${result.ponderacionExamen}%) para aprobar`,
      value: notaMinima,
      format: 'number',
      highlight: true,
      note: {
        text: `Con ${formatNota(notaMinima, 1)} en el examen cierras en ${formatNota(result.promedioFinalEsperado, result.redondeo === 'decima' ? 1 : 2)} usando ${reglaRedondeoTexto}. Escala chilena 1,0 a 7,0 (Decreto 67/2018, art. 8).`,
        source: fuenteDecreto,
      },
    };
  }

  const results: CalculatorResult[] = [
    principal,
    {
      label: 'Nota exacta matemática requerida',
      value: result.notaExactaRequerida,
      format: 'number',
      note: {
        text: `Calculada con presentación de ${formatNota(result.promedioPresentacion, 1)} (${result.ponderacionPresentacion}%) y examen de ${result.ponderacionExamen}%.`,
      },
    },
    {
      label: 'Promedio máximo alcanzable (si sacas 7,0)',
      value: result.promedioMaximoAlcanzable,
      format: 'number',
      note: {
        text: `Valor exacto sin aproximar: ${formatNota(result.promedioMaximoExacto, 2)}.`,
      },
    },
    {
      label: 'Promedio mínimo asegurado (si sacas 1,0)',
      value: result.promedioConUno,
      format: 'number',
      note: {
        text: `Valor exacto sin aproximar: ${formatNota(result.promedioConUnoExacto, 2)}.`,
      },
    },
  ];

  if (result.notaAprobacion < 5.0) {
    results.push(metaToResultRow(result.metaCinco));
  }
  if (result.notaAprobacion < 6.0) {
    results.push(metaToResultRow(result.metaSeis));
  }

  return results;
}
