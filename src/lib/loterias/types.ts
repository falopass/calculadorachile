export const JUEGOS = {
  loto: { nombre: 'Loto', elegidos: 6, universo: 41, oficial: 'https://www.polla.cl/', calendario: 'Domingo, martes y jueves a las 21:00 h (hora de Santiago).' },
  kino: { nombre: 'Kino', elegidos: 14, universo: 25, oficial: 'https://www.loteria.cl/', calendario: 'Domingo, miércoles y viernes desde las 22:30 h (hora de Santiago).' },
} as const;

export type JuegoLoteria = keyof typeof JUEGOS;

/** Juegos que se sortean junto al principal, en el orden en que se muestran. */
export const ADICIONALES: Record<JuegoLoteria, Record<string, string>> = {
  loto: {
    recargado: 'Recargado',
    revancha: 'Revancha',
    desquite: 'Desquite',
  },
  kino: {
    rekino: 'ReKino',
    requetekino: 'RequeteKino',
    premioEspecial: 'Premio Especial',
    chaoJefe2: 'Chao Jefe $2 millones',
    chaoJefe3: 'Chao Jefe $3 millones',
    superComboMarraqueta: 'Súper Combo Marraqueta',
  },
};

/** Fila de la tabla de premios por aciertos. Montos en pesos. */
export interface PremioCategoria {
  aciertos: number;
  total: number;
  ganadores: number;
  porGanador: number | null;
}

export interface Sorteo {
  numero: number;
  fecha: string;
  numeros: number[];
  adicionales?: Record<string, number[]>;
  premios?: PremioCategoria[];
}

export interface SorteoLoto extends Sorteo {
  comodin: number;
}

export interface SorteoKino extends Sorteo {
  comodin?: undefined;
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

const esMonto = (valor: unknown) => Number.isSafeInteger(valor) && (valor as number) >= 0;

function esPremio(juego: JuegoLoteria, valor: unknown): valor is PremioCategoria {
  const premio = valor as Partial<PremioCategoria> | null;
  return !!premio && Number.isInteger(premio.aciertos) && premio.aciertos! >= 1 &&
    premio.aciertos! <= JUEGOS[juego].elegidos && esMonto(premio.total) && esMonto(premio.ganadores) &&
    (premio.porGanador === null || esMonto(premio.porGanador));
}

function esSorteo(juego: JuegoLoteria, valor: unknown): valor is Sorteo {
  const sorteo = valor as Partial<Sorteo> | null;
  if (!sorteo || typeof sorteo.numero !== 'number' || !Number.isSafeInteger(sorteo.numero) || sorteo.numero < 1 ||
      typeof sorteo.fecha !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(sorteo.fecha) ||
      !numerosValidos(juego, sorteo.numeros)) return false;
  const { adicionales, premios } = sorteo;
  if (adicionales !== undefined && (adicionales === null || typeof adicionales !== 'object' || Array.isArray(adicionales) ||
      !Object.entries(adicionales).every(([clave, numeros]) => Object.hasOwn(ADICIONALES[juego], clave) && numerosValidos(juego, numeros)))) return false;
  if (premios !== undefined && (!Array.isArray(premios) || !premios.every((premio) => esPremio(juego, premio)))) return false;
  const fecha = new Date(sorteo.fecha + 'T00:00:00Z');
  return Number.isFinite(fecha.getTime()) && fecha.toISOString().slice(0, 10) === sorteo.fecha && sorteo.fecha >= '1987-01-01';
}

export function esSorteoLoto(valor: unknown): valor is SorteoLoto {
  if (!esSorteo('loto', valor)) return false;
  const { comodin } = valor as SorteoLoto;
  return Number.isInteger(comodin) && comodin >= 1 && comodin <= 41 && !valor.numeros.includes(comodin);
}

export function esSorteoKino(valor: unknown): valor is SorteoKino {
  return esSorteo('kino', valor);
}
