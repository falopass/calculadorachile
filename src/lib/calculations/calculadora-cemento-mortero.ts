// ============================================
// Cemento, arena y grava por m³ (mezcla en obra)
// --------------------------------------------
// Sacos de cemento de 25 kg por m³ según la tabla de dosificación de
// Cementos Bío Bío (CBB). Arena, grava y agua son volúmenes
// referenciales para áridos que cumplan NCh 163.
// ============================================

import type { CalculatorResult } from '@/types/calculator';

export const CBB_DOSIFICACION_URL = 'https://cbb.cl/wp-content/uploads/2022/05/catalogo_cementos_v.2.pdf';

export type ElementoMezcla = 'cimientos' | 'radier' | 'pilares' | 'pavimento' | 'mortero-pega';

export interface DosificacionM3 {
  nombre: string;
  sacos25: number;
  arenaM3: number;
  gravaM3: number;
  aguaL: number;
}

export const DOSIFICACIONES: Record<ElementoMezcla, DosificacionM3> = {
  cimientos: { nombre: 'Cimientos y emplantillados', sacos25: 8, arenaM3: 0.55, gravaM3: 0.8, aguaL: 160 },
  radier: { nombre: 'Radieres', sacos25: 12.5, arenaM3: 0.5, gravaM3: 0.7, aguaL: 175 },
  pilares: { nombre: 'Cadenas, muros y pilares', sacos25: 14, arenaM3: 0.48, gravaM3: 0.68, aguaL: 185 },
  pavimento: { nombre: 'Pavimentos de bajo tránsito', sacos25: 17, arenaM3: 0.45, gravaM3: 0.63, aguaL: 190 },
  'mortero-pega': { nombre: 'Mortero de pega', sacos25: 17, arenaM3: 1.05, gravaM3: 0, aguaL: 240 },
};

export interface CalculadoraCementoMorteroInput {
  elemento: ElementoMezcla;
  largo: number;
  ancho: number;
  espesorCm: number;
  merma: number;
}

export interface CalculadoraCementoMorteroResult {
  elemento: ElementoMezcla;
  volumenM3: number;
  volumenConMermaM3: number;
  sacosCemento: number;
  kgCemento: number;
  arenaM3: number;
  gravaM3: number;
  aguaL: number;
}

export function calculateCalculadoraCementoMortero(
  input: CalculadoraCementoMorteroInput,
): CalculadoraCementoMorteroResult {
  const dos = DOSIFICACIONES[input.elemento] ?? DOSIFICACIONES.radier;
  if (!(input.largo > 0 && input.ancho > 0 && input.espesorCm > 0)) {
    throw new Error('Ingresa largo, ancho y espesor mayores a cero.');
  }
  const volumen = input.largo * input.ancho * (input.espesorCm / 100);
  const merma = Math.min(Math.max(input.merma, 0), 50);
  const v = volumen * (1 + merma / 100);
  const sacosExactos = v * dos.sacos25;
  return {
    elemento: input.elemento in DOSIFICACIONES ? input.elemento : 'radier',
    volumenM3: Math.round(volumen * 1000) / 1000,
    volumenConMermaM3: Math.round(v * 1000) / 1000,
    sacosCemento: Math.ceil(sacosExactos - 1e-9),
    kgCemento: Math.round(sacosExactos * 25),
    arenaM3: Math.round(v * dos.arenaM3 * 100) / 100,
    gravaM3: Math.round(v * dos.gravaM3 * 100) / 100,
    aguaL: Math.round(v * dos.aguaL),
  };
}

export function calculadoraCementoMorteroToResults(r: CalculadoraCementoMorteroResult): CalculatorResult[] {
  const dos = DOSIFICACIONES[r.elemento];
  const filas: CalculatorResult[] = [
    {
      label: 'Sacos de cemento de 25 kg',
      value: r.sacosCemento,
      format: 'number',
      highlight: true,
      note: {
        text: `Dosificación de ${dos.nombre.toLowerCase()}: ${dos.sacos25.toLocaleString('es-CL')} sacos por m³ (tabla CBB).`,
        source: { name: 'Cementos Bío Bío — tabla de dosificación', url: CBB_DOSIFICACION_URL },
      },
    },
    { label: 'Volumen de mezcla (m³)', value: r.volumenM3, format: 'number' },
    { label: 'Volumen con merma (m³)', value: r.volumenConMermaM3, format: 'number' },
    { label: 'Cemento (kg)', value: r.kgCemento, format: 'number' },
    { label: 'Arena (m³, referencial)', value: r.arenaM3, format: 'number' },
  ];
  if (r.gravaM3 > 0) filas.push({ label: 'Grava o gravilla (m³, referencial)', value: r.gravaM3, format: 'number' });
  filas.push({ label: 'Agua (litros, referencial)', value: r.aguaL, format: 'number' });
  return filas;
}
