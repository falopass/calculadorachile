// ============================================
// BTU para aire acondicionado (método ENERGY STAR)
// --------------------------------------------
// 1) m² → pies² y capacidad base según la tabla de ENERGY STAR
//    (techo de 8 pies ≈ 2,44 m).
// 2) Ajustes: ±10 % por sol o sombra, +600 BTU por persona sobre 2,
//    +4.000 BTU si es cocina.
// 3) Escalado proporcional si el techo supera 2,44 m.
// 4) Se sugiere el equipo comercial inmediatamente superior.
// ============================================

import type { CalculatorResult } from '@/types/calculator';

export const ENERGY_STAR_ROOM_AC_URL = 'https://www.energystar.gov/most-efficient/me-certified-room-ac';
export const PIES2_POR_M2 = 10.7639;
export const BTU_POR_KW = 3412.14;
const ALTURA_REFERENCIA_M = 2.44;

export type ExposicionSol = 'sombra' | 'normal' | 'soleada';

export interface CalculadoraBtuAireAcondicionadoInput {
  superficie: number;
  alturaTecho: number;
  personas: number;
  exposicionSol: ExposicionSol;
  esCocina: boolean;
}

export interface CalculadoraBtuAireAcondicionadoResult {
  btuBase: number;
  btuCalculado: number;
  equipoSugerido: number;
  kw: number;
  frigorias: number;
}

/** [pies² máximos (excluyente), BTU/h] según la tabla de ENERGY STAR. */
const TABLA_ENERGY_STAR: [number, number][] = [
  [150, 5000],
  [250, 6000],
  [300, 7000],
  [350, 8000],
  [400, 9000],
  [450, 10000],
  [550, 12000],
  [700, 14000],
  [1000, 18000],
  [1200, 21000],
  [1400, 23000],
  [1500, 24000],
  [2000, 30000],
  [2500, 34000],
];

export const EQUIPOS_COMERCIALES_BTU = [9000, 12000, 18000, 24000, 30000, 36000, 48000, 60000];

export function btuBaseEnergyStar(m2: number): number {
  const pies2 = m2 * PIES2_POR_M2;
  for (const [maximo, btu] of TABLA_ENERGY_STAR) {
    if (pies2 < maximo) return btu;
  }
  // Sobre 2.500 pies² (≈232 m²) se extrapola con la última razón de la tabla.
  return Math.round((pies2 * 34000) / 2500);
}

export function calculateCalculadoraBtuAireAcondicionado(
  input: CalculadoraBtuAireAcondicionadoInput,
): CalculadoraBtuAireAcondicionadoResult {
  if (!(input.superficie > 0)) throw new Error('Ingresa la superficie del recinto en m².');
  const base = btuBaseEnergyStar(input.superficie);
  let btu = base;
  if (input.exposicionSol === 'soleada') btu *= 1.1;
  if (input.exposicionSol === 'sombra') btu *= 0.9;
  btu += Math.max(0, Math.round(input.personas) - 2) * 600;
  if (input.esCocina) btu += 4000;
  const altura = input.alturaTecho > 0 ? input.alturaTecho : ALTURA_REFERENCIA_M;
  if (altura > ALTURA_REFERENCIA_M) btu *= altura / ALTURA_REFERENCIA_M;
  const btuCalculado = Math.round(btu / 100) * 100;
  const equipoSugerido =
    EQUIPOS_COMERCIALES_BTU.find((e) => e >= btuCalculado) ?? Math.ceil(btuCalculado / 6000) * 6000;
  return {
    btuBase: base,
    btuCalculado,
    equipoSugerido,
    kw: Math.round((btuCalculado / BTU_POR_KW) * 100) / 100,
    frigorias: Math.round(btuCalculado * 0.252),
  };
}

export function calculadoraBtuAireAcondicionadoToResults(
  r: CalculadoraBtuAireAcondicionadoResult,
): CalculatorResult[] {
  return [
    {
      label: 'Equipo sugerido',
      value: r.equipoSugerido,
      format: 'text',
      textValue: `${r.equipoSugerido.toLocaleString('es-CL')} BTU/h`,
      highlight: true,
    },
    { label: 'Capacidad calculada (BTU/h)', value: r.btuCalculado, format: 'number' },
    { label: 'Capacidad base por superficie (BTU/h)', value: r.btuBase, format: 'number' },
    { label: 'Equivalente en kW de frío', value: r.kw, format: 'number' },
    {
      label: 'Equivalente en frigorías/h',
      value: r.frigorias,
      format: 'number',
      note: {
        text: 'Tabla y ajustes de dimensionamiento ENERGY STAR (EPA). En piezas con orientación poniente o norte en Santiago o techo poco aislado, usa «Muy soleado» o evalúa subir al equipo comercial siguiente.',
        source: { name: 'ENERGY STAR — Room AC sizing', url: ENERGY_STAR_ROOM_AC_URL },
      },
    },
  ];
}
