// ============================================
// Escala de notas programática (Chile, 1,0 a 7,0)
// --------------------------------------------
// Motor puro para /escala-de-notas y /escala-de-notas/[variante].
// Fórmula lineal por tramos usada en el sistema escolar chileno
// (Decreto 67/2018 Mineduc fija la escala 1,0–7,0 con aprobación 4,0):
//   Puntaje de aprobación  Pa = exigencia × puntaje máximo
//   p < Pa  → nota = Nmin + (Naprob − Nmin) × p / Pa
//   p ≥ Pa  → nota = Naprob + (Nmax − Naprob) × (p − Pa) / (Pmax − Pa)
// La nota se aproxima a la décima (0,05 sube), como en el aula.
// ============================================

export const DECRETO_67_URL = 'https://www.bcn.cl/leychile/navegar?idNorma=1127255';

export interface EscalaNotasConfig {
  /** Puntaje máximo de la prueba (> 0). */
  puntajeMaximo: number;
  /** Exigencia en porcentaje (1 a 99). Default 60. */
  exigencia?: number;
  notaMinima?: number;
  notaMaxima?: number;
  notaAprobacion?: number;
  /** Paso entre puntajes de la tabla (0,5 o 1). Default 1. */
  incremento?: number;
}

export interface FilaEscala {
  puntaje: number;
  nota: number;
  aprobado: boolean;
}

export interface EscalaNotasResult {
  puntajeMaximo: number;
  exigencia: number;
  notaMinima: number;
  notaMaxima: number;
  notaAprobacion: number;
  incremento: number;
  /** Puntaje exacto que equivale a la nota de aprobación. */
  puntajeAprobacion: number;
  /** Primer puntaje de la tabla que obtiene nota ≥ aprobación. */
  puntajeMinimoAprobatorio: number;
  filas: FilaEscala[];
}

const MAX_FILAS = 2_001;

function redondearDecima(valor: number): number {
  return Math.round(valor * 10 + 1e-9) / 10;
}

function finitoEn(valor: number | undefined, defecto: number, min: number, max: number): number {
  if (typeof valor !== 'number' || !Number.isFinite(valor)) return defecto;
  return Math.min(max, Math.max(min, valor));
}

/** Nota (sin redondear) para un puntaje dado. */
export function notaExacta(
  puntaje: number,
  cfg: Required<Omit<EscalaNotasConfig, 'incremento'>>,
): number {
  const pa = (cfg.exigencia / 100) * cfg.puntajeMaximo;
  const p = Math.min(cfg.puntajeMaximo, Math.max(0, puntaje));
  if (p < pa) {
    return cfg.notaMinima + ((cfg.notaAprobacion - cfg.notaMinima) * p) / pa;
  }
  const resto = cfg.puntajeMaximo - pa;
  if (resto <= 0) return cfg.notaMaxima;
  return cfg.notaAprobacion + ((cfg.notaMaxima - cfg.notaAprobacion) * (p - pa)) / resto;
}

/** Nota aproximada a la décima para un puntaje. */
export function calcularNota(puntaje: number, config: EscalaNotasConfig): number {
  const cfg = normalizarConfig(config);
  return redondearDecima(notaExacta(puntaje, cfg));
}

function normalizarConfig(config: EscalaNotasConfig): Required<Omit<EscalaNotasConfig, 'incremento'>> {
  if (!Number.isFinite(config.puntajeMaximo) || config.puntajeMaximo <= 0) {
    throw new Error('El puntaje máximo debe ser mayor que 0.');
  }
  const notaMinima = finitoEn(config.notaMinima, 1, 0, 10);
  const notaMaxima = finitoEn(config.notaMaxima, 7, 0, 100);
  const notaAprobacion = finitoEn(config.notaAprobacion, 4, 0, 100);
  if (!(notaMinima < notaAprobacion && notaAprobacion < notaMaxima)) {
    throw new Error('La nota de aprobación debe quedar entre la nota mínima y la máxima.');
  }
  const exigencia = typeof config.exigencia === 'number' ? config.exigencia : 60;
  if (!Number.isFinite(exigencia) || exigencia < 1 || exigencia > 99) {
    throw new Error('La exigencia debe estar entre 1% y 99%.');
  }
  return {
    puntajeMaximo: config.puntajeMaximo,
    exigencia,
    notaMinima,
    notaMaxima,
    notaAprobacion,
  };
}

/** Genera la tabla completa de puntaje → nota. */
export function calculateEscalaNotas(config: EscalaNotasConfig): EscalaNotasResult {
  const cfg = normalizarConfig(config);
  const incremento = config.incremento === 0.5 ? 0.5 : 1;
  const totalFilas = Math.floor(cfg.puntajeMaximo / incremento) + 1;
  if (totalFilas > MAX_FILAS) {
    throw new Error('La tabla es demasiado grande: usa un puntaje máximo de hasta 1.000 puntos.');
  }
  const filas: FilaEscala[] = [];
  for (let i = 0; i < totalFilas; i++) {
    const puntaje = Math.round(i * incremento * 10) / 10;
    const nota = redondearDecima(notaExacta(puntaje, cfg));
    filas.push({ puntaje, nota, aprobado: nota >= cfg.notaAprobacion });
  }
  if (filas[filas.length - 1].puntaje < cfg.puntajeMaximo) {
    filas.push({ puntaje: cfg.puntajeMaximo, nota: cfg.notaMaxima, aprobado: true });
  }
  const puntajeAprobacion = Math.round((cfg.exigencia / 100) * cfg.puntajeMaximo * 100) / 100;
  const primera = filas.find((f) => f.aprobado);
  return {
    ...cfg,
    incremento,
    puntajeAprobacion,
    puntajeMinimoAprobatorio: primera ? primera.puntaje : cfg.puntajeMaximo,
    filas,
  };
}

/** Exporta la tabla como CSV con separador «;» y coma decimal (Excel en español). */
export function escalaToCsv(result: EscalaNotasResult): string {
  const num = (n: number, d: number) =>
    n.toLocaleString('es-CL', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: false });
  const lineas = ['Puntaje;Nota;Estado'];
  for (const f of result.filas) {
    const dec = Number.isInteger(f.puntaje) ? 0 : 1;
    lineas.push(`${num(f.puntaje, dec)};${num(f.nota, 1)};${f.aprobado ? 'Aprobado' : 'Reprobado'}`);
  }
  return `${lineas.join('\r\n')}\r\n`;
}

// ---------- Variantes programáticas (/escala-de-notas/[variante]) ----------

export const EXIGENCIAS_VARIANTE = [50, 60, 70, 75] as const;
export const PUNTAJES_VARIANTE = [
  10, 12, 15, 18, 20, 24, 25, 28, 30, 32, 35, 36, 40, 42, 45, 48, 50, 55, 60, 65, 70, 75, 80, 85,
  90, 95, 100,
] as const;
export const COMBINACIONES_60 = [20, 30, 40, 50, 60, 100] as const;

export interface VarianteEscala {
  slug: string;
  exigencia: number;
  puntajeMaximo: number;
  titulo: string;
}

export function parseVarianteEscala(slug: string): VarianteEscala | null {
  let m = /^al-(\d{2})$/.exec(slug);
  if (m) {
    const exigencia = Number(m[1]);
    if (!(EXIGENCIAS_VARIANTE as readonly number[]).includes(exigencia)) return null;
    return {
      slug,
      exigencia,
      puntajeMaximo: 100,
      titulo: `Escala de notas al ${exigencia}%`,
    };
  }
  m = /^(\d{2,3})-puntos$/.exec(slug);
  if (m) {
    const puntajeMaximo = Number(m[1]);
    if (!(PUNTAJES_VARIANTE as readonly number[]).includes(puntajeMaximo)) return null;
    return {
      slug,
      exigencia: 60,
      puntajeMaximo,
      titulo: `Escala de notas de ${puntajeMaximo} puntos`,
    };
  }
  m = /^al-60-(\d{2,3})-puntos$/.exec(slug);
  if (m) {
    const puntajeMaximo = Number(m[1]);
    if (!(COMBINACIONES_60 as readonly number[]).includes(puntajeMaximo)) return null;
    return {
      slug,
      exigencia: 60,
      puntajeMaximo,
      titulo: `Escala de notas al 60% de ${puntajeMaximo} puntos`,
    };
  }
  return null;
}

export function todasLasVariantesEscala(): string[] {
  return [
    ...EXIGENCIAS_VARIANTE.map((e) => `al-${e}`),
    ...PUNTAJES_VARIANTE.map((p) => `${p}-puntos`),
    ...COMBINACIONES_60.map((p) => `al-60-${p}-puntos`),
  ];
}

/** Top de mayor demanda que se pre-genera en build (el resto va por ISR). */
export const VARIANTES_ESCALA_TOP = [
  'al-60',
  'al-50',
  'al-70',
  'al-75',
  '10-puntos',
  '20-puntos',
  '25-puntos',
  '30-puntos',
  '35-puntos',
  '40-puntos',
  '45-puntos',
  '50-puntos',
  '60-puntos',
  '70-puntos',
  '80-puntos',
  '100-puntos',
] as const;
