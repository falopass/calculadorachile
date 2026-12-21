// ============================================
// Monedas de viaje ↔ CLP (real brasileño, sol peruano y otras monedas)
// --------------------------------------------
// Mismo patrón y gate que peso-argentino-clp (E-050):
// tasa BCCh F072.CLP.<ISO>.N.O.D (referencial); si
// source=fallback/unknown o la observación tiene más
// de 3 días hábiles, NO se presenta como «hoy».
// ============================================

import {
  REAL_BRASILENO,
  SOL_PERUANO,
  PESO_COLOMBIANO,
  PESO_MEXICANO,
  BOLIVIANO,
} from '@/lib/values/constants';
import type { CalculatorResult } from '@/types/calculator';
import { formatCLP, formatCLP2 } from '@/lib/formatters';
import { businessDaysSince } from './peso-argentino-clp';

export type CodigoDivisaViaje = 'BRL' | 'PEN' | 'COP' | 'MXN' | 'BOB';

const DIVISAS = {
  BRL: {
    constante: () => REAL_BRASILENO,
    nombre: 'reales brasileños',
    singular: 'real brasileño',
    pais: 'Brasil',
  },
  PEN: {
    constante: () => SOL_PERUANO,
    nombre: 'soles peruanos',
    singular: 'sol peruano',
    pais: 'Perú',
  },
  COP: {
    constante: () => PESO_COLOMBIANO,
    nombre: 'pesos colombianos',
    singular: 'peso colombiano',
    pais: 'Colombia',
  },
  MXN: {
    constante: () => PESO_MEXICANO,
    nombre: 'pesos mexicanos',
    singular: 'peso mexicano',
    pais: 'México',
  },
  BOB: {
    constante: () => BOLIVIANO,
    nombre: 'bolivianos',
    singular: 'boliviano',
    pais: 'Bolivia',
  },
} as const;

export interface DivisaViajeClpInput {
  codigo: CodigoDivisaViaje;
  monto: number;
  /** true: moneda extranjera → CLP; false: CLP → moneda extranjera. */
  aClp: boolean;
  /** Si se entrega (>0), anula la tasa del snapshot solo para el cálculo. */
  tasaPersonalizada?: number;
}

export interface DivisaViajeClpResult {
  codigo: CodigoDivisaViaje;
  monto: number;
  tasaCambio: number;
  resultado: number;
  resultadoEnCLP: boolean;
  usoTasaSitio: boolean;
  /** false → no decir «hoy» en UI/title. */
  presentableComoHoy: boolean;
  etiquetaTasa: string;
}

function formatDDMMYYYY(ymd: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : ymd;
}

export function isDivisaViajePresentableComoHoy(
  codigo: CodigoDivisaViaje,
  now: Date = new Date(),
): boolean {
  const c = DIVISAS[codigo].constante();
  if (c.fuente_snapshot === 'fallback' || c.fuente_snapshot === 'unknown' || !c.fuente_snapshot)
    return false;
  if (!(c.valor > 0)) return false;
  return businessDaysSince(c.fecha_actualizacion, now) <= 3;
}

export function calculateDivisaViajeClp(
  input: DivisaViajeClpInput,
  now: Date = new Date(),
): DivisaViajeClpResult {
  const c = DIVISAS[input.codigo].constante();
  const monto = Math.max(0, input.monto);
  const personalizada = input.tasaPersonalizada ?? null;
  const tasa = personalizada ?? (c.valor > 0 ? c.valor : 0);
  if (!(tasa > 0)) {
    throw new Error(
      `No hay tipo de cambio ${input.codigo}/CLP disponible. Revisa el valor del Banco Central e inténtalo de nuevo.`,
    );
  }
  const resultado = input.aClp ? Math.round(monto * tasa) : Number((monto / tasa).toFixed(2));
  const presentable = personalizada == null && isDivisaViajePresentableComoHoy(input.codigo, now);
  const etiquetaTasa =
    personalizada != null
      ? 'Tasa personalizada ingresada por el usuario (no es la del Banco Central).'
      : presentable
        ? `Tipo de cambio nominal referencial del Banco Central de Chile (serie ${c.serie}), observación reciente.`
        : `Valor referencial del ${formatDDMMYYYY(c.fecha_actualizacion)} (BCCh serie ${c.serie}). No corresponde a la cotización del día en curso.`;
  return {
    codigo: input.codigo,
    monto,
    tasaCambio: Math.round(tasa * 10000) / 10000,
    resultado,
    resultadoEnCLP: input.aClp,
    usoTasaSitio: personalizada == null,
    presentableComoHoy: presentable,
    etiquetaTasa,
  };
}

export function divisaViajeClpToResults(r: DivisaViajeClpResult): CalculatorResult[] {
  const c = DIVISAS[r.codigo].constante();
  return [
    {
      label: 'Resultado',
      value: r.resultado,
      format: r.resultadoEnCLP ? 'CLP' : 'number',
      highlight: true,
    },
    {
      label: `Tipo de cambio usado (CLP por 1 ${r.codigo})`,
      value: r.tasaCambio,
      format: 'number',
      note: {
        text: r.etiquetaTasa,
        source: {
          name: `BCCh — tipo de cambio nominal ${DIVISAS[r.codigo].singular}`,
          url: c.fuente,
        },
      },
    },
  ];
}

/** Title/meta: nunca «hoy» si el gate falla. */
export function seoDivisaViaje(
  codigo: CodigoDivisaViaje,
  now: Date = new Date(),
): { seoTitle: string; seoDescription: string; ogDescription: string } {
  const d = DIVISAS[codigo];
  const c = d.constante();
  const nombre = d.singular[0].toUpperCase() + d.singular.slice(1);
  // Bonus CTR 2026-12 R2: con observación fresca la tasa va en el title y la
  // meta (Bing: «pesos mexicanos a chilenos» 527 imp, 0 clics en pos. 4,3).
  // Sin «hoy» ni cifra si el gate falla (E-050): la tasa F072 es referencial.
  if (isDivisaViajePresentableComoHoy(codigo, now)) {
    const tasa = formatCLP2(c.valor);
    const cien = formatCLP(Math.round(100 * c.valor));
    return {
      seoTitle: `${nombre} a peso chileno: 1 ${codigo} = ${tasa}`,
      seoDescription: codigo === 'MXN'
        ? `1 MXN = ${tasa} y 100 MXN = ${cien} con el tipo de cambio nominal del Banco Central (referencial). Convierte de MXN a CLP y de pesos chilenos a MXN.`
        : `1 ${codigo} = ${tasa} y 100 ${codigo} = ${cien} con el tipo de cambio nominal del Banco Central (referencial). Convierte ${d.nombre} a pesos chilenos gratis.`,
      ogDescription: `1 ${codigo} = ${tasa} CLP (tipo de cambio referencial BCCh). Conversor bidireccional gratis.`,
    };
  }
  return {
    seoTitle: `${nombre} a peso chileno: conversor ${codigo}↔CLP BCCh`,
    seoDescription: `Convierte ${d.nombre} a pesos chilenos y al revés con el tipo de cambio nominal referencial del BCCh (valor del ${formatDDMMYYYY(c.fecha_actualizacion)}). Para viajes a ${d.pais}.`,
    ogDescription: `Conversor ${codigo}↔CLP con el tipo de cambio referencial del Banco Central de Chile.`,
  };
}
