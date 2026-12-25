// ============================================
// Libreta de notas: lectura de lo que se escribe o se pega y resumen del ramo
// --------------------------------------------
// No agrega fórmulas: el promedio sale de `calculatePromedioNotas` y la nota
// que falta, de `calculateNotaParaAprobar`. Escala 1,0 a 7,0 con aprobación
// 4,0: Decreto 67/2018 Mineduc, art. 8.
// https://www.bcn.cl/leychile/navegar?idNorma=1127255
// ============================================

import { ESCALA_NOTAS } from '@/lib/values/educacion';
import { aproximar, calculatePromedioNotas } from './promedio-notas';
import { calculateNotaParaAprobar, type NotaParaAprobarResult } from './nota-para-aprobar';

/** Modo en que cada página abre la libreta. */
export type ModoLibreta = 'promedio' | 'porcentajes' | 'examen';

/** `decima`: 3,95 sube a 4,0. `exacto`: se exige 4,00 y se muestran centésimas. */
export type RedondeoLibreta = 'decima' | 'exacto';

export interface FilaLibreta {
  id: string;
  nombre: string;
  /** Texto tal como se escribió: «5,5», «55», «». */
  nota: string;
  /** Texto tal como se escribió: «30», «». */
  porcentaje: string;
}

export interface RamoLibreta {
  id: string;
  nombre: string;
  conPorcentajes: boolean;
  filas: FilaLibreta[];
  meta: string;
  porcentajeExamen: string;
  redondeo: RedondeoLibreta;
}

export interface LibretaGuardada {
  ramos: RamoLibreta[];
  activo: string;
}

/** Valor leído de un campo: `null` si está vacío, `NaN` si no se entiende. */
export type ValorLeido = number | null;

/** 5.5 → «5,5»; 5.25 → «5,25». */
export function formatNota(valor: number, decimales = 1): string {
  return valor.toFixed(decimales).replace('.', ',');
}

/** 30 → «30»; 33.33 → «33,33». */
export function formatPorcentaje(valor: number): string {
  return String(aproximar(valor, 2)).replace('.', ',');
}

/**
 * Lee una nota: «5,5», «5.5», «55» y «6» valen 5,5; 5,5; 5,5 y 6,0. Tres
 * cifras sin coma se leen con centésimas («545» → 5,45), como llegan algunos
 * promedios. Fuera de 1,0 a 7,0 devuelve NaN.
 */
export function leerNota(texto: string): ValorLeido {
  const limpio = texto.trim().replace(',', '.');
  if (limpio === '') return null;
  if (!/^\d+(\.\d*)?$/.test(limpio)) return NaN;
  let valor = Number(limpio);
  if (/^[1-7]\d$/.test(limpio)) valor /= 10;
  else if (/^[1-7]\d\d$/.test(limpio)) valor /= 100;
  return valor >= ESCALA_NOTAS.minima && valor <= ESCALA_NOTAS.maxima ? valor : NaN;
}

/** Lee un porcentaje entre 0 y 100: «30», «30%», «33,3». */
export function leerPorcentaje(texto: string): ValorLeido {
  const limpio = texto.replace(/[\s%]/g, '').replace(',', '.');
  if (limpio === '') return null;
  if (!/^\d+(\.\d{0,3})?$/.test(limpio)) return NaN;
  const valor = Number(limpio);
  return valor <= 100 ? valor : NaN;
}

/** Al salir del campo, «55» queda escrito «5,5». Lo que no se entiende no se toca. */
export function ordenarNota(texto: string): string {
  const valor = leerNota(texto);
  if (valor === null || Number.isNaN(valor) || /[.,]\d{3}/.test(texto)) return texto.trim();
  return formatNota(valor, Number.isInteger(aproximar(valor * 10, 6)) ? 1 : 2);
}

// --------------------------------------------
// Pegar una lista
// --------------------------------------------

export type FilaPegada = Omit<FilaLibreta, 'id'>;

export interface ListaPegada {
  filas: FilaPegada[];
  /** Números que no se pudieron leer como nota de 1,0 a 7,0. */
  ignorados: string[];
}

const NUMERO = /(\d+(?:[.,]\d+)?)\s*(%?)/g;

/** Deja la coma solo donde es decimal: «5.5,6.0» y «55,60» son listas. */
function separarComas(texto: string): string {
  const sinSeparadores = texto.replace(/,(?=\s|$)/gm, ' ');
  if (/\d\.\d/.test(sinSeparadores)) return sinSeparadores.replace(/,(?!\d+\s*%)/g, ' ');
  return sinSeparadores.replace(/(\d{2}),(?=\d{2}(?!\d*\s*%))/g, '$1 ');
}

/**
 * Lee una lista de notas copiada de un chat, una planilla o el portal del
 * colegio. Acepta notas seguidas («5,5 6,0 43») o una por línea, con nombre y
 * porcentaje («Prueba 1: 5,5 30%»). En `conPorcentajes`, dos columnas de
 * números se leen como nota y porcentaje.
 */
export function leerListaNotas(texto: string, conPorcentajes = false): ListaPegada {
  const lineas = separarComas(texto)
    .split(/\r?\n/)
    // «1. 5,5» y «2) 6,0»: la numeración de la lista no es una nota.
    .map((linea) => linea.trim().replace(/^\d{1,2}[.)]\s+/, ''))
    .filter((linea) => /\d/.test(linea));
  const dosColumnas =
    conPorcentajes &&
    lineas.length > 1 &&
    !texto.includes('%') &&
    lineas.every((linea) => (linea.match(/\d+(?:[.,]\d+)?/g) ?? []).length === 2);

  const filas: FilaPegada[] = [];
  const ignorados: string[] = [];

  for (const linea of lineas) {
    const partes = [...linea.matchAll(NUMERO)].map((m) => ({
      texto: m[1],
      esPorcentaje: m[2] === '%',
      posicion: m.index ?? 0,
    }));
    if (dosColumnas) partes[1].esPorcentaje = true;

    // «Prueba 1: 5,5» trae un número que es parte del nombre.
    const notas = partes.filter((p) => !p.esPorcentaje);
    const conLetras = /[a-záéíóúüñ]/i.test(linea.slice(0, notas[0]?.posicion ?? 0));
    let nombre = '';
    if (conLetras && notas.length > 0) {
      const numeroDelNombre = notas.length === 2 && /^\d{1,2}$/.test(notas[0].texto);
      const inicioNota = notas[numeroDelNombre ? 1 : 0].posicion;
      nombre = linea.slice(0, inicioNota).replace(/[\s:;=|\-–]+$/, '').slice(0, 40);
      if (numeroDelNombre) partes.splice(partes.indexOf(notas[0]), 1);
    }

    const deLaLinea: FilaPegada[] = [];
    let porcentajeSuelto = '';
    for (const parte of partes) {
      if (parte.esPorcentaje) {
        const ultima = deLaLinea.at(-1);
        if (ultima && ultima.porcentaje === '') ultima.porcentaje = parte.texto.replace('.', ',');
        else porcentajeSuelto = parte.texto.replace('.', ',');
        continue;
      }
      const valor = leerNota(parte.texto);
      if (valor === null || Number.isNaN(valor)) {
        ignorados.push(parte.texto);
        continue;
      }
      deLaLinea.push({ nombre: '', nota: ordenarNota(parte.texto), porcentaje: porcentajeSuelto });
      porcentajeSuelto = '';
    }
    if (deLaLinea.length === 1) deLaLinea[0].nombre = nombre;
    filas.push(...deLaLinea);
  }

  return { filas, ignorados };
}

// --------------------------------------------
// Resumen de un ramo
// --------------------------------------------

export interface ResumenRamo {
  /** Promedio aproximado según la regla elegida; `null` si aún no hay notas. */
  promedio: number | null;
  promedioExacto: number | null;
  promedioTexto: string;
  aprueba: boolean;
  /** Notas que entraron en el promedio. */
  consideradas: number;
  /** Notas válidas que no entraron por no tener porcentaje. */
  sinPorcentaje: number;
  /** Notas o porcentajes que no se entienden. */
  invalidas: number;
  /** El promedio se calculó con porcentajes. */
  ponderado: boolean;
  /** Suma de todos los porcentajes escritos, también los de notas pendientes. */
  sumaPorcentajes: number;
  /** Porcentaje que falta por evaluar; 0 si no corresponde. */
  pendiente: number;
  /** Qué pasa con los porcentajes y qué se hizo. `null` si no hay nada que avisar. */
  aviso: { tono: 'info' | 'alerta'; texto: string } | null;
}

function cuantasNotas(cantidad: number): string {
  return cantidad === 1 ? '1 nota' : `${cantidad} notas`;
}

function avisoPorcentajes(datos: {
  algunPorcentaje: boolean;
  sumaTotal: number;
  sumaEvaluada: number;
  sinPorcentaje: number;
}): ResumenRamo['aviso'] {
  const { algunPorcentaje, sumaTotal, sumaEvaluada, sinPorcentaje } = datos;
  if (!algunPorcentaje) {
    return {
      tono: 'info',
      texto: 'Aún no escribes porcentajes: por ahora todas las notas valen lo mismo.',
    };
  }
  const suma = formatPorcentaje(sumaTotal);
  const faltaPeso =
    sinPorcentaje > 0
      ? ` Además, ${cuantasNotas(sinPorcentaje)} sin porcentaje ${sinPorcentaje === 1 ? 'no cuenta' : 'no cuentan'} hasta que lo escribas.`
      : '';
  if (sumaTotal > 100) {
    return {
      tono: 'alerta',
      texto: `Los porcentajes suman ${suma}%: sobran ${formatPorcentaje(sumaTotal - 100)} puntos. Mientras lo corriges, el promedio reparte el peso en proporción.${faltaPeso}`,
    };
  }
  if (sumaEvaluada < 100) {
    return {
      tono: sinPorcentaje > 0 ? 'alerta' : 'info',
      texto: `Los porcentajes con nota suman ${formatPorcentaje(sumaEvaluada)}%, no 100%: el promedio es solo de esa parte y falta un ${formatPorcentaje(100 - sumaEvaluada)}%.${faltaPeso}`,
    };
  }
  return sinPorcentaje > 0
    ? {
        tono: 'alerta',
        texto: `Los porcentajes ya suman 100%, pero ${cuantasNotas(sinPorcentaje)} sin porcentaje ${sinPorcentaje === 1 ? 'no cuenta' : 'no cuentan'}.`,
      }
    : null;
}

/** Calcula el promedio de un ramo con lo que haya escrito hasta ahora. */
export function resumirRamo(ramo: RamoLibreta): ResumenRamo {
  const leidas = ramo.filas.map((fila) => ({
    nota: leerNota(fila.nota),
    porcentaje: ramo.conPorcentajes ? leerPorcentaje(fila.porcentaje) : null,
  }));
  const invalidas = leidas.filter(
    (f) => Number.isNaN(f.nota) || Number.isNaN(f.porcentaje),
  ).length;

  const conNota = leidas.filter((f) => f.nota !== null && !Number.isNaN(f.nota));
  const pesoDe = (f: { porcentaje: ValorLeido }) =>
    f.porcentaje !== null && !Number.isNaN(f.porcentaje) ? f.porcentaje : 0;
  const sumaTotal = aproximar(leidas.reduce((suma, f) => suma + pesoDe(f), 0), 4);
  const algunPorcentaje = sumaTotal > 0;

  const evaluadas = algunPorcentaje ? conNota.filter((f) => pesoDe(f) > 0) : conNota;
  const sumaEvaluada = algunPorcentaje
    ? aproximar(evaluadas.reduce((suma, f) => suma + pesoDe(f), 0), 4)
    : 0;
  // Con 0% la nota no pesa, y eso lo decidió quien la escribió: no se avisa.
  const sinPorcentaje = algunPorcentaje
    ? conNota.filter((f) => f.porcentaje === null || Number.isNaN(f.porcentaje)).length
    : 0;
  const aviso =
    ramo.conPorcentajes && conNota.length > 0
      ? avisoPorcentajes({ algunPorcentaje, sumaTotal, sumaEvaluada, sinPorcentaje })
      : null;

  const base = {
    invalidas,
    sinPorcentaje,
    ponderado: algunPorcentaje,
    sumaPorcentajes: sumaTotal,
    aviso,
  };

  if (evaluadas.length === 0) {
    return {
      ...base,
      promedio: null,
      promedioExacto: null,
      promedioTexto: '–',
      aprueba: false,
      consideradas: 0,
      pendiente: 0,
    };
  }

  // Sobre 100% se conserva la proporción entre las notas.
  const escala = sumaEvaluada > 100 ? 100 / sumaEvaluada : 1;
  const r = calculatePromedioNotas({
    notas: evaluadas.map((f) => f.nota ?? 0),
    pesos: evaluadas.map((f) => pesoDe(f) * escala),
    redondeo: ramo.redondeo === 'exacto' ? 'centesima' : 'decima',
    notaObjetivo: ESCALA_NOTAS.aprobacion,
  });

  return {
    ...base,
    promedio: r.promedio,
    promedioExacto: r.promedioExacto,
    promedioTexto: formatNota(r.promedio, ramo.redondeo === 'exacto' ? 2 : 1),
    aprueba:
      ramo.redondeo === 'exacto'
        ? r.promedioExacto >= ESCALA_NOTAS.aprobacion
        : r.aprueba,
    consideradas: r.cantidadNotas,
    pendiente: algunPorcentaje && sumaTotal <= 100 ? aproximar(100 - sumaEvaluada, 4) : 0,
  };
}

/** Promedio simple de los promedios de cada ramo, a la décima. */
export function promedioGeneral(resumenes: ResumenRamo[]): number | null {
  const promedios = resumenes.flatMap((r) => (r.promedio === null ? [] : [r.promedio]));
  if (promedios.length < 2) return null;
  return calculatePromedioNotas({
    notas: promedios,
    pesos: [],
    redondeo: 'decima',
    notaObjetivo: ESCALA_NOTAS.aprobacion,
  }).promedio;
}

// --------------------------------------------
// Qué nota necesito
// --------------------------------------------

export interface NotaNecesaria {
  estado: NotaParaAprobarResult['estado'];
  /** Nota mínima de 1,0 a 7,0; `null` si no alcanza ni con 7,0. */
  nota: number | null;
  titulo: string;
  detalle: string;
  /** Qué cambia con la otra regla de aproximación; `null` si da lo mismo. */
  otraRegla: string | null;
}

/** Nota mínima que falta en una evaluación que vale `porcentaje` para llegar a `meta`. */
export function calcularNotaNecesaria(datos: {
  promedio: number;
  porcentaje: number;
  meta: number;
  redondeo: RedondeoLibreta;
  /** «en el examen», «en el 30% que falta». */
  donde: string;
}): NotaNecesaria {
  const { promedio, porcentaje, meta, redondeo, donde } = datos;
  const calcular = (regla: RedondeoLibreta) =>
    calculateNotaParaAprobar({
      promedioPresentacion: promedio,
      ponderacionExamen: porcentaje,
      notaAprobacion: meta,
      redondeo: regla,
    });
  const r = calcular(redondeo);
  const decimales = redondeo === 'exacto' ? 2 : 1;
  const metaTexto = formatNota(meta, Number.isInteger(aproximar(meta * 10, 6)) ? 1 : 2);
  const final = formatNota(r.promedioFinalEsperado, decimales);

  let titulo: string;
  let detalle: string;
  if (r.estado === 'ya-aprobado') {
    titulo = `Ya tienes el ${metaTexto}`;
    detalle = `Con un 1,0 ${donde} cierras en ${final}. Revisa si tu reglamento exige una nota mínima.`;
  } else if (r.estado === 'imposible') {
    titulo = `No alcanzas el ${metaTexto}`;
    detalle = `Necesitarías un ${formatNota(r.notaExactaRequerida, 2)} ${donde} y la escala llega a 7,0. Con un 7,0 cierras en ${final}.`;
  } else {
    titulo = `Necesitas un ${formatNota(r.notaExamenMinima ?? ESCALA_NOTAS.maxima)}`;
    detalle = `Con esa nota ${donde} cierras en ${final}.`;
  }

  const otra = calcular(redondeo === 'exacto' ? 'decima' : 'exacto');
  let otraRegla: string | null = null;
  if (otra.estado !== r.estado || otra.notaExamenMinima !== r.notaExamenMinima) {
    const resultado =
      otra.estado === 'imposible'
        ? 'no alcanza ni con un 7,0'
        : otra.estado === 'ya-aprobado'
          ? 'ya lo tienes'
          : `necesitas un ${formatNota(otra.notaExamenMinima ?? ESCALA_NOTAS.maxima)}`;
    otraRegla =
      redondeo === 'exacto'
        ? `Si tu ramo aproxima a la décima, ${resultado}.`
        : `Si tu ramo no aproxima, ${resultado}.`;
  }

  return { estado: r.estado, nota: r.notaExamenMinima, titulo, detalle, otraRegla };
}

// --------------------------------------------
// Texto para copiar y lectura de lo guardado
// --------------------------------------------

/** Meta escrita, o 4,0 si está vacía o no se entiende. */
export function leerMeta(texto: string): number {
  const valor = leerNota(texto);
  return valor === null || Number.isNaN(valor) ? ESCALA_NOTAS.aprobacion : valor;
}

export function nombreRamo(ramo: RamoLibreta, indice: number): string {
  return ramo.nombre.trim() || `Ramo ${indice + 1}`;
}

/** Resumen en texto plano de todos los ramos con notas. */
export function resumenParaCopiar(ramos: RamoLibreta[], incluirExamen: boolean): string {
  const bloques: string[] = [];
  const resumenes = ramos.map(resumirRamo);
  ramos.forEach((ramo, i) => {
    const r = resumenes[i];
    if (r.promedioExacto === null) return;
    const lineas = [`${nombreRamo(ramo, i)}: promedio ${r.promedioTexto}`];
    ramo.filas.forEach((fila, j) => {
      const nota = leerNota(fila.nota);
      if (nota === null || Number.isNaN(nota)) return;
      const peso = r.ponderado ? leerPorcentaje(fila.porcentaje) : null;
      const pesoTexto =
        peso !== null && !Number.isNaN(peso) ? ` (${formatPorcentaje(peso)}%)` : '';
      lineas.push(`- ${fila.nombre.trim() || `Nota ${j + 1}`}: ${ordenarNota(fila.nota)}${pesoTexto}`);
    });
    if (r.aviso?.tono === 'alerta' || r.pendiente > 0) {
      if (r.aviso) lineas.push(r.aviso.texto);
    }
    const meta = leerMeta(ramo.meta);
    const examen = leerPorcentaje(ramo.porcentajeExamen);
    if (incluirExamen && examen !== null && examen > 0) {
      const n = calcularNotaNecesaria({
        promedio: r.promedioExacto,
        porcentaje: examen,
        meta,
        redondeo: ramo.redondeo,
        donde: 'en el examen',
      });
      lineas.push(`Examen de ${formatPorcentaje(examen)}%, meta ${ordenarNota(String(meta))}: ${n.titulo}. ${n.detalle}`);
    } else if (!incluirExamen && r.pendiente > 0) {
      const n = calcularNotaNecesaria({
        promedio: r.promedioExacto,
        porcentaje: r.pendiente,
        meta,
        redondeo: ramo.redondeo,
        donde: 'en lo que falta',
      });
      lineas.push(`Meta ${ordenarNota(String(meta))}: ${n.titulo}. ${n.detalle}`);
    }
    bloques.push(lineas.join('\n'));
  });
  const general = promedioGeneral(resumenes);
  if (general !== null) bloques.push(`Promedio de los ramos: ${formatNota(general)}`);
  return bloques.join('\n\n');
}

const recortar = (valor: unknown, maximo: number): string =>
  typeof valor === 'string' ? valor.slice(0, maximo) : '';

/** Reconstruye la libreta guardada en el equipo; descarta lo que no calce. */
export function leerLibretaGuardada(json: string | null): LibretaGuardada | null {
  if (!json) return null;
  let datos: unknown;
  try {
    datos = JSON.parse(json);
  } catch {
    return null;
  }
  if (typeof datos !== 'object' || datos === null) return null;
  const { ramos, activo } = datos as { ramos?: unknown; activo?: unknown };
  if (!Array.isArray(ramos)) return null;

  const limpios: RamoLibreta[] = [];
  ramos.forEach((crudo: unknown, i) => {
    if (typeof crudo !== 'object' || crudo === null) return;
    const r = crudo as Record<string, unknown>;
    const filas = Array.isArray(r.filas) ? r.filas : [];
    limpios.push({
      id: recortar(r.id, 60) || `ramo-${i}`,
      nombre: recortar(r.nombre, 60),
      conPorcentajes: r.conPorcentajes === true,
      filas: filas.flatMap((cruda: unknown, j): FilaLibreta[] => {
        if (typeof cruda !== 'object' || cruda === null) return [];
        const f = cruda as Record<string, unknown>;
        return [
          {
            id: recortar(f.id, 60) || `fila-${i}-${j}`,
            nombre: recortar(f.nombre, 40),
            nota: recortar(f.nota, 8),
            porcentaje: recortar(f.porcentaje, 8),
          },
        ];
      }),
      meta: recortar(r.meta, 8),
      porcentajeExamen: recortar(r.porcentajeExamen, 8),
      redondeo: r.redondeo === 'exacto' ? 'exacto' : 'decima',
    });
  });
  if (limpios.length === 0) return null;
  const existe = limpios.some((r) => r.id === activo);
  return { ramos: limpios, activo: existe ? String(activo) : limpios[0].id };
}
