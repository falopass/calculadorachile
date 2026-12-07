// ============================================
// Ruleta aleatoria (sorteos con nombres editables)
// --------------------------------------------
// El ganador se elige primero de forma uniforme y luego se
// calcula el giro para que la animación termine sobre ese
// sector: la animación nunca decide el resultado.
// Convención: puntero arriba (0°), sectores en sentido horario
// desde el puntero, rotación positiva = horaria.
// ============================================

export interface GiroRuleta {
  indice: number;
  /** Rotación absoluta final en grados (acumula vueltas completas). */
  rotacionFinal: number;
}

export function normalizarOpcionesRuleta(texto: string): string[] {
  return texto
    .split(/\r?\n|,/)
    .map((s) => s.trim().slice(0, 40))
    .filter(Boolean)
    .slice(0, 100);
}

/** Sector bajo el puntero para una rotación dada. */
export function indiceBajoPuntero(rotacionGrados: number, n: number): number {
  if (n <= 0) return -1;
  const sector = 360 / n;
  const relativo = (((-rotacionGrados % 360) + 360) % 360);
  return Math.floor(relativo / sector) % n;
}

export function girarRuleta(
  n: number,
  rotacionActual: number,
  random: () => number = Math.random,
  vueltas = 6,
): GiroRuleta {
  if (n < 2) throw new Error('Agrega al menos 2 opciones para girar la ruleta.');
  const indice = Math.min(n - 1, Math.floor(random() * n));
  const sector = 360 / n;
  // Punto dentro del sector (evita bordes) medido en sentido horario desde el puntero.
  const dentro = sector * (0.15 + 0.7 * random());
  const objetivo = indice * sector + dentro;
  // Rotación necesaria: el punto `objetivo` debe quedar bajo el puntero (0°).
  const destinoModulo = (360 - objetivo) % 360;
  const actualModulo = ((rotacionActual % 360) + 360) % 360;
  let delta = destinoModulo - actualModulo;
  if (delta < 0) delta += 360;
  return { indice, rotacionFinal: rotacionActual + vueltas * 360 + delta };
}
