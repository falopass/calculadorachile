// ============================================
// Cerámica y porcelanato por m²
// --------------------------------------------
// m² con merma = largo × ancho × (1 + merma). Cajas = m² con merma ÷
// m² por caja (hacia arriba). Palmetas = m² con merma ÷ área de pieza.
// Adhesivo = m² con merma × 1,6 kg/m² por mm de cama (ficha Bekron).
// ============================================

import type { CalculatorResult } from '@/types/calculator';

export const BEKRON_AC_URL = 'https://datasheets.tdx.henkel.com/BEKRON-AC-es_CL.pdf';
export const KG_ADHESIVO_POR_MM = 1.6;

export interface CalculadoraCeramicaM2Input {
  largo: number;
  ancho: number;
  largoPalmetaCm: number;
  anchoPalmetaCm: number;
  m2PorCaja: number;
  merma: number;
  espesorAdhesivoMm: number;
}

export interface CalculadoraCeramicaM2Result {
  superficie: number;
  superficieConMerma: number;
  cajas: number;
  palmetas: number;
  adhesivoKg: number;
  sacosAdhesivo: number;
}

export function calculateCalculadoraCeramicaM2(input: CalculadoraCeramicaM2Input): CalculadoraCeramicaM2Result {
  if (!(input.largo > 0 && input.ancho > 0)) throw new Error('Ingresa el largo y el ancho del recinto en metros.');
  if (!(input.largoPalmetaCm > 0 && input.anchoPalmetaCm > 0)) throw new Error('Ingresa las medidas de la palmeta en cm.');
  const superficie = input.largo * input.ancho;
  const merma = Math.min(Math.max(input.merma, 0), 50);
  const conMerma = superficie * (1 + merma / 100);
  const areaPieza = (input.largoPalmetaCm / 100) * (input.anchoPalmetaCm / 100);
  const m2Caja = input.m2PorCaja > 0 ? input.m2PorCaja : 0;
  const espesor = input.espesorAdhesivoMm > 0 ? input.espesorAdhesivoMm : 5;
  const adhesivoKg = conMerma * KG_ADHESIVO_POR_MM * espesor;
  return {
    superficie: Math.round(superficie * 100) / 100,
    superficieConMerma: Math.round(conMerma * 100) / 100,
    cajas: m2Caja > 0 ? Math.ceil(conMerma / m2Caja - 1e-9) : 0,
    palmetas: Math.ceil(conMerma / areaPieza - 1e-9),
    adhesivoKg: Math.round(adhesivoKg),
    sacosAdhesivo: Math.ceil(adhesivoKg / 25 - 1e-9),
  };
}

export function calculadoraCeramicaM2ToResults(r: CalculadoraCeramicaM2Result): CalculatorResult[] {
  const filas: CalculatorResult[] = [];
  if (r.cajas > 0) filas.push({ label: 'Cajas a comprar', value: r.cajas, format: 'number', highlight: true });
  filas.push(
    { label: 'Palmetas (piezas)', value: r.palmetas, format: 'number', highlight: r.cajas === 0 },
    { label: 'Superficie del recinto (m²)', value: r.superficie, format: 'number' },
    { label: 'Superficie con merma (m²)', value: r.superficieConMerma, format: 'number' },
    {
      label: 'Adhesivo cementicio (kg)',
      value: r.adhesivoKg,
      format: 'number',
      note: {
        text: 'Consumo de 1,6 kg/m² por cada mm de cama de adhesivo.',
        source: { name: 'Henkel — ficha técnica Bekron AC', url: BEKRON_AC_URL },
      },
    },
    { label: 'Sacos de adhesivo de 25 kg', value: r.sacosAdhesivo, format: 'number' },
  );
  return filas;
}
