// ============================================
// Tarifa eléctrica residencial BT1 por región
// ----------------------------------------------
// Cuenta tipo de 180 kWh, sin IVA, que la CNE informa con cada fijación
// semestral del precio de nudo promedio. Para actualizarla se agrega el
// semestre nuevo y se quita el que terminó. No estimar.
// Verificado 22-12-2026.
// ============================================

import type { RegionLuz } from '@/lib/q1-2027/cuentas-luz-2027';

export const FUENTE_TARIFA_LUZ =
  'https://www.cne.cl/tarificacion/electrica/precio-nudo-promedio/fijaciones-2027/';

export const PERIODOS_LUZ = {
  '2027-1': 'Desde enero de 2027',
  '2026-2': 'Hasta diciembre de 2026',
} as const;

export type PeriodoLuz = keyof typeof PERIODOS_LUZ;

/** Consumo mensual de la cuenta tipo de la CNE. */
export const KWH_CUENTA_TIPO = 180;

/**
 * Cargo fijo mensual sin IVA: $738 con IVA en el pliego de Enel Distribución
 * de diciembre de 2026. Cada distribuidora tiene el suyo.
 */
export const CARGO_FIJO_LUZ = 620;

/** Pesos sin IVA por 180 kWh al mes: [hasta diciembre de 2026, desde enero de 2027]. */
const CUENTA_TIPO: Record<RegionLuz, readonly [number, number]> = {
  'Arica y Parinacota': [41_742, 37_592],
  Tarapacá: [40_491, 37_516],
  Antofagasta: [39_755, 35_377],
  Atacama: [39_716, 35_671],
  Coquimbo: [40_716, 37_294],
  Valparaíso: [42_673, 39_029],
  Metropolitana: [37_026, 35_556],
  'O’Higgins': [38_435, 37_391],
  Maule: [39_839, 38_436],
  Ñuble: [42_591, 40_621],
  Biobío: [39_903, 38_303],
  'La Araucanía': [42_933, 41_063],
  'Los Ríos': [38_854, 41_186],
  'Los Lagos': [39_196, 41_047],
  Aysén: [43_323, 41_994],
  Magallanes: [37_904, 38_806],
  'Promedio nacional': [39_008, 37_286],
};

/** Regiones de norte a sur y, al final, el promedio nacional. */
export const REGIONES_LUZ = Object.keys(CUENTA_TIPO) as RegionLuz[];

export const esRegionLuz = (valor: unknown): valor is RegionLuz =>
  typeof valor === 'string' && Object.hasOwn(CUENTA_TIPO, valor);

export const esPeriodoLuz = (valor: unknown): valor is PeriodoLuz =>
  typeof valor === 'string' && Object.hasOwn(PERIODOS_LUZ, valor);

/** Cuenta tipo de 180 kWh sin IVA de una región. */
export function cuentaTipoLuz(region: RegionLuz, periodo: PeriodoLuz): number {
  return CUENTA_TIPO[region][periodo === '2027-1' ? 1 : 0];
}

/** Valor del kWh sin IVA que resulta de la cuenta tipo, descontado el cargo fijo. */
export function precioKwhLuz(region: RegionLuz, periodo: PeriodoLuz): number {
  return (cuentaTipoLuz(region, periodo) - CARGO_FIJO_LUZ) / KWH_CUENTA_TIPO;
}
