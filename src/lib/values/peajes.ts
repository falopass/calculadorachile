// ============================================
// Peajes interurbanos: tarifas por plaza (autos y camionetas)
// ----------------------------------------------
// Única fuente de montos para /peajes-chile y la calculadora de costo de viaje.
// `tarifa2027` se carga solo con el tarifario del MOP o de la concesionaria (nunca con prensa ni
// proyectando el IPC). Cada ruta pasa a 2027 cuando TODAS sus plazas la tienen, para no sumar
// tarifas de dos años distintos.
// Fuentes consultadas el 22-12-2026 y el 02-01-2027. El MOP todavía lista los PDF de 2026: las
// tarifas de 2027 salen del tarifario que publica cada concesionaria.
// MOP: https://concesiones.mop.gob.cl/peajes-y-porticos/
// ============================================

/** [normal, punta] en CLP. */
type Tarifa = readonly [normal: number, punta: number];

export interface Plaza {
  nombre: string;
  tarifa: Tarifa;
  tarifa2027?: Tarifa;
}

const plaza = (
  nombre: string,
  normal: number,
  punta = normal,
  tarifa2027?: Tarifa,
): Plaza => ({ nombre, tarifa: [normal, punta], tarifa2027 });

/** Suma una ruta con un solo tarifario e informa de qué año es. */
export function tarifarioVigente(plazas: readonly Plaza[]) {
  const completa2027 = plazas.every(({ tarifa2027 }) => tarifa2027);
  const vigentes = completa2027
    ? plazas.map((item) => ({ ...item, tarifa: item.tarifa2027 ?? item.tarifa }))
    : plazas;
  return {
    anio: completa2027 ? 2027 : 2026,
    plazas: vigentes,
    normal: vigentes.reduce((suma, { tarifa }) => suma + tarifa[0], 0),
    punta: vigentes.reduce((suma, { tarifa }) => suma + tarifa[1], 0),
  };
}

// Ruta 68 a la costa, desde el 01-01-2027. Punta: viernes 17:00 a lunes 00:00 y fines de semana largos.
// https://ruta68.cl/tarifas/
export const RUTA_68 = [
  plaza('Lo Prado', 2700, 4000, [2800, 4200]),
  plaza('Zapata', 2700, 4000, [2800, 4200]),
];

// 2027: tarifario oficial de Nueva Aconcagua, vigente del 01-01-2027 al 31-12-2027.
// https://www.nuevaaconcagua.cl/wp-content/uploads/sites/13/2026/12/Grafica-Tarifario-Nueva-Aconcagua-2027.pdf
export const ACCESOS_RUTA_5_NORTE = [
  plaza('Lo Marcoleta', 181, 362, [190, 380]),
  plaza('Buenaventura', 218, 436, [229, 458]),
  plaza('La Montaña', 397, 794, [416, 832]),
  plaza('Lo Pinto', 486, 972, [510, 1020]),
];
export const HASTA_LA_SERENA = [
  plaza('Lampa', 900, 900, [900, 900]),
  plaza('Las Vegas', 2900, 2900, [3100, 3100]),
  plaza('Túnel El Melón', 2900, 2900, [3100, 3100]),
  plaza('Pichidangui', 2900, 2900, [3100, 3100]),
  // Ruta del Elqui (Los Vilos–La Serena), del 01-01-2027 al 31-12-2027.
  // https://rutadelelqui.sacyr.com/ubicacion-peaje-y-tarifas
  plaza('Troncal Sur · Puerto Oscuro', 4250, 4250, [4500, 4500]),
  plaza('Troncal Norte · Cerrillos Bajos', 4250, 4250, [4500, 4500]),
];

// Ruta 5 Sur, tarifas 2027 por concesión:
// Santiago–Talca (Nueva Angostura y Quinta): https://www.rutamaipo.cl/tarifas/
// Talca–Chillán (Río Claro y Retiro): https://www.survias.cl/tarifas/
// Ruta del Itata (Agua Amarilla, con TAG): https://bosquesdelitata.cl/tarifas
// Chillán–Collipulli (Santa Clara y Las Maicas): https://www.rutasur.cl/tarifas
// Collipulli–Temuco (Púa y Quepe): https://www.rutaaraucania.cl/tarifas/
// Río Bueno–Puerto Montt (Cuatro Vientos y bypass): https://www.rutaloslagos.cl/tarifas/
export const ANGOSTURA = plaza('Nueva Angostura', 3800, 3800, [4000, 4000]);
export const HASTA_TALCA = [
  ANGOSTURA,
  plaza('Quinta', 3800, 3800, [4000, 4000]),
  plaza('Río Claro', 3300, 3300, [3500, 3500]),
];
export const HASTA_CHILLAN = [...HASTA_TALCA, plaza('Retiro', 3300, 3300, [3500, 3500])];
export const HASTA_CONCEPCION = [
  ...HASTA_CHILLAN,
  plaza('Agua Amarilla', 4400, 4400, [4600, 4600]),
];
export const HASTA_TEMUCO = [
  ...HASTA_CHILLAN,
  plaza('Santa Clara', 3400, 3400, [3600, 3600]),
  plaza('Las Maicas', 3400, 3400, [3600, 3600]),
  plaza('Púa', 3600, 3600, [3700, 3700]),
];
export const HASTA_FREIRE = [...HASTA_TEMUCO, plaza('Quepe', 3600, 3600, [3700, 3700])];

// Temuco–Río Bueno, troncales desde el 01-01-2027 (autos y camionetas).
// https://www.temuco-riobueno.cl/tarifas/
// https://www.temuco-riobueno.cl/wp-content/uploads/2026/12/TRB_Aviso_Tarifas_2027.pdf
export const HASTA_LANCO = [...HASTA_FREIRE, plaza('Lanco', 3600, 3600, [3800, 3800])];
export const HASTA_PUERTO_MONTT = [
  ...HASTA_LANCO,
  plaza('La Unión', 3600, 3600, [3800, 3800]),
  plaza('Cuatro Vientos', 3600, 3600, [3800, 3800]),
  plaza('Bypass Puerto Montt', 1100, 1100, [1200, 1200]),
];

// F-90: hasta el 09-01-2027 se cobra $1.950 y $2.900. El 10-01-2027 cambiar `tarifa2027` a
// [2050, 3050] (el valor mayor es de temporada alta y fines de semana largos).
// https://www.litoralcentral.cl/wp-content/uploads/2026/12/LC_Aviso_Tarifas_2027.pdf
export const TRONCAL_F90 = plaza('Troncal F-90', 1950, 2900, [1950, 2900]);

// Autopista Los Libertadores: el tarifario rige hasta el 31-01-2027; actualizar el 1 de febrero.
// https://www.autopistaloslibertadores.cl/tarifas/
export const LOS_LIBERTADORES = [
  plaza('Las Canteras', 1400, 1400, [1400, 1400]),
  plaza('Chacabuco', 3300, 3300, [3300, 3300]),
];
