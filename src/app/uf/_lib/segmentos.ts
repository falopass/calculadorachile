// Segmentos de /uf/[segmento]: años históricos («2019») y montos frecuentes
// («100-uf-a-pesos»). Módulo puro: lo usan la ruta y el sitemap.

import { PRIMER_ANIO_UF, ULTIMO_ANIO_UF_UTM } from '@/data/uf-utm-historico';

export const MONTOS_UF = [1, 2, 3, 4, 5, 10, 15, 20, 25, 30, 50, 100, 200, 300, 500, 1000, 2000, 3000, 5000, 10000] as const;

export type SegmentoUf = { tipo: 'anio'; anio: number } | { tipo: 'monto'; monto: number };

export function slugMontoUf(monto: number): string {
  return `${monto}-uf-a-pesos`;
}

export function parseSegmentoUf(segmento: string): SegmentoUf | null {
  if (/^\d{4}$/.test(segmento)) {
    const anio = Number(segmento);
    return anio >= PRIMER_ANIO_UF && anio <= ULTIMO_ANIO_UF_UTM ? { tipo: 'anio', anio } : null;
  }
  const m = /^(\d{1,5})-uf-a-pesos$/.exec(segmento);
  if (m) {
    const monto = Number(m[1]);
    return (MONTOS_UF as readonly number[]).includes(monto) ? { tipo: 'monto', monto } : null;
  }
  return null;
}

export function todosLosSegmentosUf(): string[] {
  const anios: string[] = [];
  for (let a = ULTIMO_ANIO_UF_UTM; a >= PRIMER_ANIO_UF; a--) anios.push(String(a));
  return [...anios, ...MONTOS_UF.map(slugMontoUf)];
}

/** Los 20 segmentos de mayor demanda que se pre-generan en build. */
export const SEGMENTOS_UF_TOP: string[] = [
  ...[2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017].map(String),
  ...[1, 5, 10, 50, 100, 500, 1000, 2000, 3000, 5000].map(slugMontoUf),
];
