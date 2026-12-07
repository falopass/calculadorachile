// ============================================
// Pintura por m²
// --------------------------------------------
// Superficie neta = superficie de muros − vanos (puertas y ventanas).
// Galones = superficie neta × manos ÷ rendimiento (m²/galón/mano).
// El rendimiento por defecto (35 m²/galón/mano) es el valor central
// que publican las fichas de esmalte al agua en Chile (35 ± 5).
// ============================================

import type { CalculatorResult } from '@/types/calculator';

export const LITROS_POR_GALON = 3.785;
export const CERESITA_ESMALTE_URL = 'https://www.ceresita.com/nuestros-productos/esmalte-al-agua';

export interface CalculadoraPinturaM2Input {
  superficie: number;
  vanos: number;
  manos: number;
  rendimiento: number;
  precioGalon: number;
}

export interface CalculadoraPinturaM2Result {
  superficieNeta: number;
  litros: number;
  galonesExactos: number;
  galonesComprar: number;
  tinetas4: number;
  costo: number;
}

export function calculateCalculadoraPinturaM2(input: CalculadoraPinturaM2Input): CalculadoraPinturaM2Result {
  if (!(input.superficie > 0)) throw new Error('Ingresa la superficie a pintar en m².');
  const neta = Math.max(0, input.superficie - Math.max(0, input.vanos));
  const manos = Math.min(Math.max(Math.round(input.manos) || 2, 1), 5);
  const rendimiento = input.rendimiento > 0 ? input.rendimiento : 35;
  const galones = (neta * manos) / rendimiento;
  const galonesComprar = Math.ceil(galones - 1e-9);
  return {
    superficieNeta: Math.round(neta * 100) / 100,
    litros: Math.round(galones * LITROS_POR_GALON * 10) / 10,
    galonesExactos: Math.round(galones * 100) / 100,
    galonesComprar,
    tinetas4: Math.round((galones / 4) * 100) / 100,
    costo: input.precioGalon > 0 ? Math.round(galonesComprar * input.precioGalon) : 0,
  };
}

export function calculadoraPinturaM2ToResults(r: CalculadoraPinturaM2Result): CalculatorResult[] {
  const filas: CalculatorResult[] = [
    { label: 'Galones a comprar', value: r.galonesComprar, format: 'number', highlight: true },
    { label: 'Pintura necesaria (galones)', value: r.galonesExactos, format: 'number' },
    { label: 'Pintura necesaria (litros)', value: r.litros, format: 'number' },
    { label: 'Equivalente en tinetas de 4 galones', value: r.tinetas4, format: 'number' },
    {
      label: 'Superficie neta a pintar (m²)',
      value: r.superficieNeta,
      format: 'number',
      note: {
        text: 'Rendimiento de referencia: 35 a 45 m² por galón y por mano según ficha del fabricante.',
        source: { name: 'Ceresita — esmaltes al agua', url: CERESITA_ESMALTE_URL },
      },
    },
  ];
  if (r.costo > 0) filas.push({ label: 'Costo estimado de pintura', value: r.costo, format: 'CLP' });
  return filas;
}
