// ============================================
// Fases de la Luna (cálculo astronómico determinístico)
// --------------------------------------------
// Algoritmo de Jean Meeus, «Astronomical Algorithms» (2.ª ed.),
// cap. 49: fases verdaderas con los términos periódicos principales.
// Precisión típica de ±2 minutos (se omiten las 14 correcciones
// planetarias menores). JDE (tiempo dinámico) → UT con ΔT ≈ 69 s.
// Sin llamadas externas: sirve para SSR/ISR y cliente.
// ============================================

export type TipoFase = 'nueva' | 'cuarto-creciente' | 'llena' | 'cuarto-menguante';

export interface FaseLunar {
  tipo: TipoFase;
  fecha: Date;
}

export const NOMBRE_FASE: Record<TipoFase, string> = {
  nueva: 'Luna nueva',
  'cuarto-creciente': 'Cuarto creciente',
  llena: 'Luna llena',
  'cuarto-menguante': 'Cuarto menguante',
};

export const MES_SINODICO = 29.530588861;
const DELTA_T_DIAS = 69 / 86_400;
const RAD = Math.PI / 180;

export function jdADate(jd: number): Date {
  return new Date((jd - 2440587.5) * 86_400_000);
}

export function dateAJd(fecha: Date): number {
  return fecha.getTime() / 86_400_000 + 2440587.5;
}

/** JDE de la fase para un k (entero = nueva; +0,25 creciente; +0,5 llena; +0,75 menguante). */
export function jdeFase(k: number): number {
  const T = k / 1236.85;
  const T2 = T * T;
  const T3 = T2 * T;
  const T4 = T3 * T;
  let jde = 2451550.09766 + 29.530588861 * k + 0.00015437 * T2 - 0.00000015 * T3 + 0.00000000073 * T4;
  const E = 1 - 0.002516 * T - 0.0000074 * T2;
  const M = (2.5534 + 29.1053567 * k - 0.0000014 * T2 - 0.00000011 * T3) * RAD;
  const Mp = (201.5643 + 385.81693528 * k + 0.0107582 * T2 + 0.00001238 * T3 - 0.000000058 * T4) * RAD;
  const F = (160.7108 + 390.67050284 * k - 0.0016118 * T2 - 0.00000227 * T3 + 0.000000011 * T4) * RAD;
  const Om = (124.7746 - 1.56375588 * k + 0.0020672 * T2 + 0.00000215 * T3) * RAD;
  const s = Math.sin;
  const fraccion = Math.round((k - Math.floor(k)) * 4) % 4;

  const comunes =
    -0.00007 * s(Mp + 2 * M) +
    0.00004 * s(2 * Mp - 2 * F) +
    0.00004 * s(3 * M) +
    0.00003 * s(Mp + M - 2 * F) +
    0.00003 * s(2 * Mp + 2 * F) -
    0.00003 * s(Mp + M + 2 * F) +
    0.00003 * s(Mp - M + 2 * F) -
    0.00002 * s(Mp - M - 2 * F) -
    0.00002 * s(3 * Mp + M) +
    0.00002 * s(4 * Mp);

  if (fraccion === 0 || fraccion === 2) {
    const nueva = fraccion === 0;
    jde +=
      (nueva ? -0.4072 : -0.40614) * s(Mp) +
      (nueva ? 0.17241 : 0.17302) * E * s(M) +
      (nueva ? 0.01608 : 0.01614) * s(2 * Mp) +
      (nueva ? 0.01039 : 0.01043) * s(2 * F) +
      (nueva ? 0.00739 : 0.00734) * E * s(Mp - M) -
      (nueva ? 0.00514 : 0.00515) * E * s(Mp + M) +
      (nueva ? 0.00208 : 0.00209) * E * E * s(2 * M) -
      0.00111 * s(Mp - 2 * F) -
      0.00057 * s(Mp + 2 * F) +
      0.00056 * E * s(2 * Mp + M) -
      0.00042 * s(3 * Mp) +
      0.00042 * E * s(M + 2 * F) +
      0.00038 * E * s(M - 2 * F) -
      0.00024 * E * s(2 * Mp - M) -
      0.00017 * s(Om) +
      comunes;
  } else {
    jde +=
      -0.62801 * s(Mp) +
      0.17172 * E * s(M) -
      0.01183 * E * s(Mp + M) +
      0.00862 * s(2 * Mp) +
      0.00804 * s(2 * F) +
      0.00454 * E * s(Mp - M) +
      0.00204 * E * E * s(2 * M) -
      0.0018 * s(Mp - 2 * F) -
      0.0007 * s(Mp + 2 * F) -
      0.0004 * s(3 * Mp) -
      0.00034 * E * s(2 * Mp - M) +
      0.00032 * E * s(M + 2 * F) +
      0.00032 * E * s(M - 2 * F) -
      0.00028 * E * E * s(Mp + 2 * M) +
      0.00027 * E * s(2 * Mp + M) -
      0.00017 * s(Om) -
      0.00005 * s(Mp - M - 2 * F) +
      0.00004 * s(2 * Mp + 2 * F) -
      0.00004 * s(Mp + M + 2 * F) +
      0.00004 * s(Mp - 2 * M) +
      0.00003 * s(Mp + M - 2 * F) +
      0.00003 * s(3 * M) +
      0.00002 * s(2 * Mp - 2 * F) +
      0.00002 * s(Mp - M + 2 * F) -
      0.00002 * s(3 * Mp + M);
    const c = Math.cos;
    const W =
      0.00306 -
      0.00038 * E * c(M) +
      0.00026 * c(Mp) -
      0.00002 * c(Mp - M) +
      0.00002 * c(Mp + M) +
      0.00002 * c(2 * F);
    jde += fraccion === 1 ? W : -W;
  }
  return jde;
}

const TIPOS: TipoFase[] = ['nueva', 'cuarto-creciente', 'llena', 'cuarto-menguante'];

/** Fases (en UT) entre dos instantes, en orden cronológico. */
export function fasesEntre(inicio: Date, fin: Date): FaseLunar[] {
  const kInicio = Math.floor((dateAJd(inicio) - 2451550.09766) / MES_SINODICO) - 1;
  const kFin = Math.ceil((dateAJd(fin) - 2451550.09766) / MES_SINODICO) + 1;
  const salida: FaseLunar[] = [];
  for (let k = kInicio; k <= kFin; k++) {
    for (let q = 0; q < 4; q++) {
      const fecha = jdADate(jdeFase(k + q / 4) - DELTA_T_DIAS);
      if (fecha >= inicio && fecha < fin) salida.push({ tipo: TIPOS[q], fecha });
    }
  }
  return salida.sort((a, b) => a.fecha.getTime() - b.fecha.getTime());
}

export interface EstadoLunar {
  /** Días desde la última luna nueva. */
  edad: number;
  /** Fracción iluminada aproximada (0 a 1). */
  iluminacion: number;
  nombre: string;
  /** true mientras crece (de nueva a llena). */
  creciente: boolean;
  ultimaNueva: Date;
  proximaLlena: Date;
  proximaNueva: Date;
}

export function estadoLunar(fecha: Date): EstadoLunar {
  const desde = new Date(fecha.getTime() - 32 * 86_400_000);
  const hasta = new Date(fecha.getTime() + 32 * 86_400_000);
  const fases = fasesEntre(desde, hasta);
  const nuevas = fases.filter((f) => f.tipo === 'nueva');
  const ultimaNueva = [...nuevas].reverse().find((f) => f.fecha <= fecha)?.fecha ?? nuevas[0].fecha;
  const proximaNueva = nuevas.find((f) => f.fecha > fecha)?.fecha ?? nuevas[nuevas.length - 1].fecha;
  const proximaLlena =
    fases.find((f) => f.tipo === 'llena' && f.fecha > fecha)?.fecha ?? proximaNueva;
  const edad = (fecha.getTime() - ultimaNueva.getTime()) / 86_400_000;
  const iluminacion = (1 - Math.cos((2 * Math.PI * edad) / MES_SINODICO)) / 2;
  const creciente = edad < MES_SINODICO / 2;
  let nombre: string;
  if (edad < 1) nombre = 'Luna nueva';
  else if (edad < 6.4) nombre = 'Luna creciente';
  else if (edad < 8.4) nombre = 'Cuarto creciente';
  else if (edad < 13.8) nombre = 'Gibosa creciente';
  else if (edad < 15.8) nombre = 'Luna llena';
  else if (edad < 21.1) nombre = 'Gibosa menguante';
  else if (edad < 23.1) nombre = 'Cuarto menguante';
  else if (edad < 28.5) nombre = 'Luna menguante';
  else nombre = 'Luna nueva';
  return {
    edad: Math.round(edad * 10) / 10,
    iluminacion: Math.round(iluminacion * 1000) / 1000,
    nombre,
    creciente,
    ultimaNueva,
    proximaLlena,
    proximaNueva,
  };
}

/** Fases de un mes calendario según la hora de Chile continental. */
export function fasesDelMes(anio: number, mes: number): FaseLunar[] {
  // Margen de un día a cada lado y filtro por fecha local de Santiago.
  const inicio = new Date(Date.UTC(anio, mes - 1, 1) - 86_400_000);
  const fin = new Date(Date.UTC(anio, mes, 1) + 86_400_000);
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Santiago',
    year: 'numeric',
    month: '2-digit',
  });
  const objetivo = `${anio}-${String(mes).padStart(2, '0')}`;
  return fasesEntre(inicio, fin).filter((f) => fmt.format(f.fecha).slice(0, 7) === objetivo);
}
