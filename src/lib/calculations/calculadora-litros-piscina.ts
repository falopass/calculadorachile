// ============================================
// Litros de una piscina
// --------------------------------------------
// Volumen = área de la forma × profundidad media.
// Rectangular: largo × ancho. Circular: π × (diámetro ÷ 2)².
// Ovalada (elipse): π × (largo ÷ 2) × (ancho ÷ 2).
// Costo de llenado = m³ × precio del m³ (agua potable + alcantarillado).
// ============================================

import type { CalculatorResult } from '@/types/calculator';

export const SISS_TARIFAS_URL = 'https://www.siss.gob.cl/589/w3-propertyvalue-9034.html';

export type FormaPiscina = 'rectangular' | 'circular' | 'ovalada';

export interface CalculadoraLitrosPiscinaInput {
  forma: FormaPiscina;
  largo: number;
  ancho: number;
  profundidadMinima: number;
  profundidadMaxima: number;
  precioM3: number;
}

export interface CalculadoraLitrosPiscinaResult {
  areaM2: number;
  profundidadMedia: number;
  m3: number;
  litros: number;
  costoLlenado: number;
}

export function calculateCalculadoraLitrosPiscina(input: CalculadoraLitrosPiscinaInput): CalculadoraLitrosPiscinaResult {
  if (!(input.largo > 0)) throw new Error('Ingresa el largo o el diámetro de la piscina.');
  const forma: FormaPiscina = input.forma === 'circular' || input.forma === 'ovalada' ? input.forma : 'rectangular';
  if (forma !== 'circular' && !(input.ancho > 0)) throw new Error('Ingresa el ancho de la piscina.');
  const pMin = Math.max(0, input.profundidadMinima);
  const pMax = input.profundidadMaxima > 0 ? input.profundidadMaxima : pMin;
  if (!(pMin > 0 || pMax > 0)) throw new Error('Ingresa la profundidad de la piscina.');
  const profundidadMedia = pMin > 0 ? (pMin + pMax) / 2 : pMax;
  let area: number;
  if (forma === 'circular') area = Math.PI * (input.largo / 2) ** 2;
  else if (forma === 'ovalada') area = Math.PI * (input.largo / 2) * (input.ancho / 2);
  else area = input.largo * input.ancho;
  const m3 = area * profundidadMedia;
  return {
    areaM2: Math.round(area * 100) / 100,
    profundidadMedia: Math.round(profundidadMedia * 100) / 100,
    m3: Math.round(m3 * 100) / 100,
    litros: Math.round(m3 * 1000),
    costoLlenado: input.precioM3 > 0 ? Math.round(m3 * input.precioM3) : 0,
  };
}

export function calculadoraLitrosPiscinaToResults(r: CalculadoraLitrosPiscinaResult): CalculatorResult[] {
  const filas: CalculatorResult[] = [
    { label: 'Capacidad (litros)', value: r.litros, format: 'number', highlight: true },
    { label: 'Volumen (m³)', value: r.m3, format: 'number' },
    { label: 'Superficie del espejo de agua (m²)', value: r.areaM2, format: 'number' },
    { label: 'Profundidad media (m)', value: r.profundidadMedia, format: 'number' },
  ];
  if (r.costoLlenado > 0) {
    filas.push({
      label: 'Costo estimado del agua para llenarla',
      value: r.costoLlenado,
      format: 'CLP',
      note: {
        text: 'Usa el precio del m³ de tu sanitaria (agua potable más alcantarillado). En verano puede regir sobreconsumo.',
        source: { name: 'SISS — tarifas vigentes', url: SISS_TARIFAS_URL },
      },
    });
  }
  return filas;
}
