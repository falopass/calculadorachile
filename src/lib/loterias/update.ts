import { writeLoteriasChile, type LoteriasEnv } from './store';
import { esSorteoKino, esSorteoLoto, numerosValidos, type JuegoLoteria, type Sorteo, type SorteoKino } from './types';

// Fuente de republicación. Los operadores conservan la validación oficial.
const FUENTE = {
  loto: 'https://lotero.cl/resultados-loto/',
  kino: 'https://lotero.cl/resultados-kino/',
};
const MAX_HISTORIAL = 12;
const TIMEOUT_MS = 6_000;
const fechaChile = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Santiago' });
const GRUPOS = ['loto', 'kino', 'rekino', 'requetekino', 'super combo marraqueta'];

function extraerSorteo(html: string) {
  const titulo = html.match(/<option\b[^>]*\sselected(?:="selected")?\s*>\s*Sorteo\s+(\d+)\s*-\s*(\d{2})\/(\d{2})\/(\d{4})\s*<\/option>/i);
  if (!titulo) return null;
  const [, numero, dia, mes, anio] = titulo;
  const secciones = html.split(/<div\b[^>]*\bclass="category-result-section"[^>]*>/i).slice(1);
  const grupos = new Map<string, { numeros: number[]; comodines: number[] }>();
  for (const seccion of secciones) {
    const etiqueta = seccion.match(/<img\b[^>]*\balt="([^"]+)"[^>]*>|<h2\b[^>]*>\s*([^<]+)<\/h2>/i);
    if (!etiqueta) continue;
    const clave = (etiqueta[1] ?? etiqueta[2]).trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (!GRUPOS.includes(clave)) continue;
    const bolas = [...seccion.matchAll(/<div\b[^>]*\bclass="draw-ball"[^>]*>\s*(\d{1,2})\s*<\/div>(?:\s*<div\b[^>]*>\s*(Comod[ií]n)\s*<\/div>)?/gi)];
    if (grupos.has(clave)) return null;
    grupos.set(clave, {
      numeros: bolas.filter((bola) => !bola[2]).map((bola) => Number(bola[1])),
      comodines: bolas.filter((bola) => bola[2]).map((bola) => Number(bola[1])),
    });
  }
  return { numero: Number(numero), fecha: anio + '-' + mes + '-' + dia, grupos };
}

export function parseResultadoLoto(html: string) {
  const datos = extraerSorteo(html);
  const grupo = datos?.grupos.get('loto');
  if (!datos || !grupo || grupo.comodines.length !== 1) return null;
  const sorteo = { numero: datos.numero, fecha: datos.fecha, numeros: grupo.numeros, comodin: grupo.comodines[0] };
  return esSorteoLoto(sorteo) ? sorteo : null;
}

export function parseResultadoKino(html: string) {
  const datos = extraerSorteo(html);
  const grupo = datos?.grupos.get('kino');
  if (!datos || !grupo || grupo.comodines.length) return null;
  const adicionales: NonNullable<SorteoKino['adicionales']> = {};
  for (const [clave, etiqueta] of [
    ['rekino', 'rekino'],
    ['requetekino', 'requetekino'],
    ['superComboMarraqueta', 'super combo marraqueta'],
  ] as const) {
    const numeros = datos.grupos.get(etiqueta)?.numeros;
    if (numerosValidos('kino', numeros)) adicionales[clave] = numeros;
  }
  const sorteo = { numero: datos.numero, fecha: datos.fecha, numeros: grupo.numeros, adicionales };
  return esSorteoKino(sorteo) ? sorteo : null;
}

async function consultar<T extends Sorteo>(juego: JuegoLoteria, parse: (html: string) => T | null) {
  try {
    const response = await fetch(FUENTE[juego], { signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const sorteo = parse(await response.text());
    if (!sorteo || sorteo.fecha > fechaChile.format(new Date())) throw new Error('Sorteo inválido');
    return sorteo;
  } catch (error) {
    console.warn('[loterías/' + juego + '] ' + (error instanceof Error ? error.message : 'Error de la fuente'));
    return null;
  }
}

function guardarSorteo<T extends Sorteo>(historial: T[], sorteo: T | null) {
  if (!sorteo) return historial;
  const ultimo = historial[0];
  if (ultimo && (sorteo.numero <= ultimo.numero || sorteo.fecha <= ultimo.fecha)) return historial;
  return [sorteo, ...historial].slice(0, MAX_HISTORIAL);
}

export async function updateLoteriasChile(env: LoteriasEnv) {
  const [loto, kino] = await Promise.all([
    consultar('loto', parseResultadoLoto),
    consultar('kino', parseResultadoKino),
  ]);
  if (!loto && !kino) return;

  await writeLoteriasChile(env, (anterior) => {
    const lotoActualizado = guardarSorteo(anterior.loto, loto);
    let kinoActualizado = guardarSorteo(anterior.kino, kino);
    const ultimo = anterior.kino[0];
    // El medio puede publicar los juegos adicionales más tarde que la combinación principal.
    if (kinoActualizado === anterior.kino && kino && ultimo && kino.numero === ultimo.numero && kino.fecha === ultimo.fecha &&
        [...kino.numeros].sort((a, b) => a - b).join(',') === [...ultimo.numeros].sort((a, b) => a - b).join(',')) {
      const nuevos = Object.entries(kino.adicionales).filter(([clave]) => !Object.hasOwn(ultimo.adicionales ?? {}, clave));
      if (nuevos.length) {
        kinoActualizado = [{ ...ultimo, adicionales: { ...ultimo.adicionales, ...Object.fromEntries(nuevos) } }, ...anterior.kino.slice(1)];
      }
    }
    if (lotoActualizado === anterior.loto && kinoActualizado === anterior.kino) return anterior;
    return { version: 1, generadoEn: new Date().toISOString(), loto: lotoActualizado, kino: kinoActualizado };
  });
}
