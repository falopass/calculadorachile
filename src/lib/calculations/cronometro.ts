// ============================================
// Cronómetro, temporizador y Pomodoro (helpers puros)
// --------------------------------------------
// Formato de tiempo y fases del método Pomodoro (25 min de
// trabajo, 5 min de pausa corta y 15 min de pausa larga cada
// 4 ciclos). La UI mide con performance.now()/Date.now().
// ============================================

export function formatearCronometro(ms: number, conCentesimas = true): string {
  const total = Math.max(0, Math.floor(ms));
  const h = Math.floor(total / 3_600_000);
  const m = Math.floor((total % 3_600_000) / 60_000);
  const s = Math.floor((total % 60_000) / 1000);
  const cs = Math.floor((total % 1000) / 10);
  const dos = (n: number) => String(n).padStart(2, '0');
  const base = h > 0 ? `${dos(h)}:${dos(m)}:${dos(s)}` : `${dos(m)}:${dos(s)}`;
  return conCentesimas ? `${base},${dos(cs)}` : base;
}

export type FasePomodoro = 'trabajo' | 'pausa-corta' | 'pausa-larga';

export interface ConfigPomodoro {
  trabajoMin: number;
  pausaCortaMin: number;
  pausaLargaMin: number;
  ciclosAntesPausaLarga: number;
}

export const POMODORO_CLASICO: ConfigPomodoro = {
  trabajoMin: 25,
  pausaCortaMin: 5,
  pausaLargaMin: 15,
  ciclosAntesPausaLarga: 4,
};

/** Fase número `indice` (0, 1, 2…) de una sesión Pomodoro. */
export function fasePomodoro(
  indice: number,
  cfg: ConfigPomodoro = POMODORO_CLASICO,
): { fase: FasePomodoro; minutos: number; cicloTrabajo: number } {
  const i = Math.max(0, Math.floor(indice));
  const cicloTrabajo = Math.floor(i / 2) + 1;
  if (i % 2 === 0) return { fase: 'trabajo', minutos: cfg.trabajoMin, cicloTrabajo };
  const larga = cicloTrabajo % cfg.ciclosAntesPausaLarga === 0;
  return larga
    ? { fase: 'pausa-larga', minutos: cfg.pausaLargaMin, cicloTrabajo }
    : { fase: 'pausa-corta', minutos: cfg.pausaCortaMin, cicloTrabajo };
}

/** Convierte horas/minutos/segundos del temporizador a milisegundos (máx. 99 h). */
export function duracionTemporizador(horas: number, minutos: number, segundos: number): number {
  const h = Math.min(99, Math.max(0, Math.floor(horas || 0)));
  const m = Math.min(59, Math.max(0, Math.floor(minutos || 0)));
  const s = Math.min(59, Math.max(0, Math.floor(segundos || 0)));
  return ((h * 60 + m) * 60 + s) * 1000;
}
