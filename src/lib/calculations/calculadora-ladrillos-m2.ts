// ============================================
// Ladrillos por m² de muro
// --------------------------------------------
// Unidades/m² = 1 ÷ ((largo + cantería) × (alto + cantería)), en metros,
// para muro a soga. Con cantería de 1,5 cm reproduce el rendimiento de
// la ficha de Cerámica Santiago (S7: 39 un/m²; S9: 31; S11: 26).
// Mortero = volumen del muro − volumen de ladrillos (mínimo geométrico).
// ============================================

import type { CalculatorResult } from '@/types/calculator';

export const CERAMICA_SANTIAGO_URL = 'https://ceramicasantiago.cl/ladrillos/princesa-santiago';

export interface CalculadoraLadrillosM2Input {
  superficie: number;
  largoCm: number;
  altoCm: number;
  anchoCm: number;
  canteriaCm: number;
  merma: number;
}

export interface CalculadoraLadrillosM2Result {
  unidadesPorM2: number;
  unidadesNetas: number;
  unidadesConMerma: number;
  morteroLitrosPorM2: number;
  morteroTotalM3: number;
  hiladasPorMetro: number;
}

export function calculateCalculadoraLadrillosM2(input: CalculadoraLadrillosM2Input): CalculadoraLadrillosM2Result {
  const { superficie, largoCm, altoCm, anchoCm } = input;
  if (!(superficie > 0)) throw new Error('Ingresa la superficie del muro en m².');
  if (!(largoCm > 0 && altoCm > 0 && anchoCm > 0)) throw new Error('Ingresa las dimensiones del ladrillo en cm.');
  const junta = Math.max(0, input.canteriaCm);
  const modulo = ((largoCm + junta) / 100) * ((altoCm + junta) / 100);
  const porM2 = 1 / modulo;
  const volLadrillo = (largoCm / 100) * (altoCm / 100) * (anchoCm / 100);
  const morteroM3PorM2 = Math.max(0, anchoCm / 100 - porM2 * volLadrillo);
  const merma = Math.min(Math.max(input.merma, 0), 50);
  const netas = porM2 * superficie;
  return {
    unidadesPorM2: Math.ceil(porM2 - 1e-9),
    unidadesNetas: Math.ceil(netas - 1e-9),
    unidadesConMerma: Math.ceil(netas * (1 + merma / 100) - 1e-9),
    morteroLitrosPorM2: Math.round(morteroM3PorM2 * 1000),
    morteroTotalM3: Math.round(morteroM3PorM2 * superficie * (1 + merma / 100) * 100) / 100,
    hiladasPorMetro: Math.round((100 / (altoCm + junta)) * 10) / 10,
  };
}

export function calculadoraLadrillosM2ToResults(r: CalculadoraLadrillosM2Result): CalculatorResult[] {
  return [
    { label: 'Ladrillos a comprar (con merma)', value: r.unidadesConMerma, format: 'number', highlight: true },
    { label: 'Ladrillos netos del muro', value: r.unidadesNetas, format: 'number' },
    {
      label: 'Ladrillos por m²',
      value: r.unidadesPorM2,
      format: 'number',
      note: {
        text: 'Geometría de muro a soga; coincide con el rendimiento publicado por el fabricante para cantería de 1,5 cm.',
        source: { name: 'Cerámica Santiago — Ladrillo Princesa', url: CERAMICA_SANTIAGO_URL },
      },
    },
    { label: 'Hiladas por metro de altura', value: r.hiladasPorMetro, format: 'number' },
    {
      label: 'Mortero de pega por m² (litros, mínimo geométrico)',
      value: r.morteroLitrosPorM2,
      format: 'number',
      note: {
        text: 'Solo rellena las canterías. Con ladrillo perforado el fabricante informa más mortero (por ejemplo, 47,5 L/m² para el S7) porque la mezcla entra en las perforaciones.',
      },
    },
    { label: 'Mortero mínimo total (m³)', value: r.morteroTotalM3, format: 'number' },
  ];
}
