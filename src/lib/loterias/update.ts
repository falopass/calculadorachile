import { avisarIndexNow } from '../indexnow';
import { writeLoteriasChile, type LoteriasEnv } from './store';
import { ADICIONALES, esSorteoKino, esSorteoLoto, numerosValidos, type JuegoLoteria, type PremioCategoria, type Sorteo } from './types';

// Fuente de republicación. Los operadores conservan la validación oficial.
const FUENTE = {
  loto: 'https://lotero.cl/resultados-loto/',
  kino: 'https://lotero.cl/resultados-kino/',
};
const MAX_HISTORIAL = 12;
const TIMEOUT_MS = 6_000;
const fechaChile = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Santiago' });
// Nombre de cada grupo en la fuente → clave guardada del juego adicional.
const ETIQUETAS: Record<JuegoLoteria, Record<string, string>> = {
  loto: { recargado: 'recargado', revancha: 'revancha', desquite: 'desquite' },
  kino: {
    rekino: 'rekino',
    requetekino: 'requetekino',
    'premios especiales': 'premioEspecial',
    'chao jefe $2 millones': 'chaoJefe2',
    'chao jefe $3 millones': 'chaoJefe3',
    'super combo marraqueta': 'superComboMarraqueta',
  },
};
const GRUPOS = ['loto', 'kino', ...Object.keys(ETIQUETAS.loto), ...Object.keys(ETIQUETAS.kino)];

const pesos = (texto: string) => (/^\$[\d.]+$/.test(texto) ? Number(texto.slice(1).replaceAll('.', '')) : null);

function extraerPremios(seccion: string) {
  const premios: PremioCategoria[] = [];
  for (const [, fila] of seccion.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const [categoria, total, ganadores, porGanador] = [...fila.matchAll(/<td\b[^>]*>([^<]*)<\/td>/gi)].map((celda) => celda[1].trim());
    const aciertos = categoria?.match(/^(\d{1,2}) aciertos$/i);
    const monto = pesos(total ?? '');
    if (!aciertos || monto === null || !/^[\d.]+$/.test(ganadores ?? '')) continue;
    premios.push({
      aciertos: Number(aciertos[1]),
      total: monto,
      ganadores: Number(ganadores.replaceAll('.', '')),
      porGanador: pesos(porGanador ?? ''),
    });
  }
  return premios;
}

function extraerSorteo(html: string) {
  const titulo = html.match(/<option\b[^>]*\sselected(?:="selected")?\s*>\s*Sorteo\s+(\d+)\s*-\s*(\d{2})\/(\d{2})\/(\d{4})\s*<\/option>/i);
  if (!titulo) return null;
  const [, numero, dia, mes, anio] = titulo;
  const secciones = html.split(/<div\b[^>]*\bclass="category-result-section"[^>]*>/i).slice(1);
  const grupos = new Map<string, { numeros: number[]; comodines: number[]; premios: PremioCategoria[] }>();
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
      premios: extraerPremios(seccion),
    });
  }
  return { numero: Number(numero), fecha: anio + '-' + mes + '-' + dia, grupos };
}

function extraerAdicionales(juego: JuegoLoteria, grupos: Map<string, { numeros: number[] }>) {
  const adicionales: Record<string, number[]> = {};
  for (const [etiqueta, clave] of Object.entries(ETIQUETAS[juego])) {
    const numeros = grupos.get(etiqueta)?.numeros;
    if (Object.hasOwn(ADICIONALES[juego], clave) && numerosValidos(juego, numeros)) adicionales[clave] = numeros;
  }
  return adicionales;
}

export function parseResultadoLoto(html: string) {
  const datos = extraerSorteo(html);
  const grupo = datos?.grupos.get('loto');
  if (!datos || !grupo || grupo.comodines.length !== 1) return null;
  const sorteo = {
    numero: datos.numero,
    fecha: datos.fecha,
    numeros: grupo.numeros,
    comodin: grupo.comodines[0],
    adicionales: extraerAdicionales('loto', datos.grupos),
  };
  return esSorteoLoto(sorteo) ? sorteo : null;
}

export function parseResultadoKino(html: string) {
  const datos = extraerSorteo(html);
  const grupo = datos?.grupos.get('kino');
  if (!datos || !grupo || grupo.comodines.length) return null;
  const sorteo: Sorteo = {
    numero: datos.numero,
    fecha: datos.fecha,
    numeros: grupo.numeros,
    adicionales: extraerAdicionales('kino', datos.grupos),
    ...(grupo.premios.length ? { premios: grupo.premios } : {}),
  };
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
  if (ultimo && (sorteo.numero <= ultimo.numero || sorteo.fecha <= ultimo.fecha)) return completarUltimo(historial, sorteo);
  return [sorteo, ...historial].slice(0, MAX_HISTORIAL);
}

const mismosNumeros = (a: number[], b: number[]) =>
  [...a].sort((x, y) => x - y).join(',') === [...b].sort((x, y) => x - y).join(',');

/** El medio puede publicar los juegos adicionales y los premios más tarde que la combinación principal. */
function completarUltimo<T extends Sorteo>(historial: T[], sorteo: T) {
  const ultimo = historial[0];
  if (sorteo.numero !== ultimo.numero || sorteo.fecha !== ultimo.fecha || !mismosNumeros(sorteo.numeros, ultimo.numeros)) return historial;
  const nuevos = Object.entries(sorteo.adicionales ?? {}).filter(([clave]) => !Object.hasOwn(ultimo.adicionales ?? {}, clave));
  const premios = sorteo.premios && JSON.stringify(sorteo.premios) !== JSON.stringify(ultimo.premios) ? sorteo.premios : undefined;
  if (!nuevos.length && !premios) return historial;
  return [{
    ...ultimo,
    ...(nuevos.length ? { adicionales: { ...ultimo.adicionales, ...Object.fromEntries(nuevos) } } : {}),
    ...(premios ? { premios } : {}),
  }, ...historial.slice(1)];
}

export async function updateLoteriasChile(env: LoteriasEnv) {
  const [loto, kino] = await Promise.all([
    consultar('loto', parseResultadoLoto),
    consultar('kino', parseResultadoKino),
  ]);
  if (!loto && !kino) return;

  let cambios: string[] = [];
  await writeLoteriasChile(env, (anterior) => {
    const lotoActualizado = guardarSorteo(anterior.loto, loto);
    const kinoActualizado = guardarSorteo(anterior.kino, kino);
    cambios = [
      ...(lotoActualizado === anterior.loto ? [] : ['/loterias/loto']),
      ...(kinoActualizado === anterior.kino ? [] : ['/loterias/kino']),
    ];
    if (!cambios.length) return anterior;
    return { version: 1, generadoEn: new Date().toISOString(), loto: lotoActualizado, kino: kinoActualizado };
  });
  await avisarIndexNow(cambios);
}
