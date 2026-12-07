export const JUEGOS = {
  loto: { nombre: 'Loto', elegidos: 6, universo: 41, oficial: 'https://www.polla.cl/', calendario: 'Domingo, martes y jueves a las 21:00 h (hora de Santiago).' },
  kino: { nombre: 'Kino', elegidos: 14, universo: 25, oficial: 'https://www.loteria.cl/', calendario: 'Domingo, miércoles y viernes (hora de Chile continental).' },
} as const;

export type JuegoLoteria = keyof typeof JUEGOS;

export const ADICIONALES_KINO = {
  rekino: 'ReKino',
  requetekino: 'RequeteKino',
  superComboMarraqueta: 'Súper Combo Marraqueta',
} as const;

export interface Sorteo {
  numero: number;
  fecha: string;
  numeros: number[];
}

export interface SorteoLoto extends Sorteo {
  comodin: number;
}

export interface SorteoKino extends Sorteo {
  adicionales?: Partial<Record<keyof typeof ADICIONALES_KINO, number[]>>;
}

export interface LoteriasChileDocument {
  version: 1;
  generadoEn: string | null;
  loto: SorteoLoto[];
  kino: SorteoKino[];
}

export function numerosValidos(juego: JuegoLoteria, numeros: unknown): numeros is number[] {
  const { elegidos, universo } = JUEGOS[juego];
  return Array.isArray(numeros) && numeros.length === elegidos &&
    [...numeros].every((numero) => Number.isInteger(numero) && numero >= 1 && numero <= universo) &&
    new Set(numeros).size === elegidos;
}

function esSorteo(juego: JuegoLoteria, valor: unknown): valor is Sorteo {
  const sorteo = valor as Partial<Sorteo> | null;
  if (!sorteo || typeof sorteo.numero !== 'number' || !Number.isSafeInteger(sorteo.numero) || sorteo.numero < 1 ||
      typeof sorteo.fecha !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(sorteo.fecha) ||
      !numerosValidos(juego, sorteo.numeros)) return false;
  const fecha = new Date(sorteo.fecha + 'T00:00:00Z');
  return Number.isFinite(fecha.getTime()) && fecha.toISOString().slice(0, 10) === sorteo.fecha && sorteo.fecha >= '1987-01-01';
}

export function esSorteoLoto(valor: unknown): valor is SorteoLoto {
  if (!esSorteo('loto', valor)) return false;
  const { comodin } = valor as SorteoLoto;
  return Number.isInteger(comodin) && comodin >= 1 && comodin <= 41 && !valor.numeros.includes(comodin);
}

export function esSorteoKino(valor: unknown): valor is SorteoKino {
  if (!esSorteo('kino', valor)) return false;
  const { adicionales } = valor as SorteoKino;
  return adicionales === undefined || (adicionales !== null && typeof adicionales === 'object' && !Array.isArray(adicionales) &&
    Object.entries(adicionales).every(([clave, numeros]) => Object.hasOwn(ADICIONALES_KINO, clave) && numerosValidos('kino', numeros)));
}
