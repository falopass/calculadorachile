// ============================================
// Gasto común de una unidad por prorrateo (Ley 21.442)
// ============================================

import type { CalculatorResult } from '@/types/calculator';
import { formatPercentage } from '@/lib/formatters';

/** Recargo mínimo sobre el gasto común para el fondo de reserva (Ley 21.442, art. 39). */
export const FONDO_RESERVA_MINIMO = 5;

const LEY_21442 = 'https://www.bcn.cl/leychile/navegar?idNorma=1174663';

export interface GastosComunesInput {
  /** Gasto común total del condominio en el mes. */
  gastoComunTotal: number;
  /** Porcentaje de la unidad en los bienes comunes, según el reglamento de copropiedad. */
  prorrateo: number;
  /** Porcentaje de recargo para el fondo de reserva. */
  fondoReserva?: number;
  /** Consumos de la unidad que cobra la administración, como el agua caliente. */
  consumosPropios?: number;
}

export interface GastosComunesResult {
  prorrateo: number;
  tasaFondoReserva: number;
  gastoComun: number;
  fondoReserva: number;
  consumosPropios: number;
  totalMensual: number;
}

const entre = (valor: number, maximo: number) =>
  Number.isFinite(valor) ? Math.min(maximo, Math.max(0, valor)) : 0;

/**
 * Cada unidad paga en proporción a su derecho en los bienes comunes (art. 6),
 * que fija el reglamento de copropiedad según el avalúo fiscal (art. 3). Sobre
 * ese monto se recarga el fondo de reserva (art. 39).
 */
export function calculateGastosComunes(input: GastosComunesInput): GastosComunesResult {
  const prorrateo = entre(input.prorrateo, 100);
  const tasaFondoReserva = entre(input.fondoReserva ?? FONDO_RESERVA_MINIMO, 100);
  const gastoComun = Math.round((entre(input.gastoComunTotal, Infinity) * prorrateo) / 100);
  const fondoReserva = Math.round((gastoComun * tasaFondoReserva) / 100);
  const consumosPropios = Math.round(entre(input.consumosPropios ?? 0, Infinity));

  return {
    prorrateo,
    tasaFondoReserva,
    gastoComun,
    fondoReserva,
    consumosPropios,
    totalMensual: gastoComun + fondoReserva + consumosPropios,
  };
}

export function gastosComunesToResults(result: GastosComunesResult): CalculatorResult[] {
  return [
    {
      label: 'Total del mes',
      value: result.totalMensual,
      format: 'CLP',
      highlight: true,
      note: {
        text:
          result.tasaFondoReserva < FONDO_RESERVA_MINIMO
            ? `La ley pide un fondo de reserva de al menos ${FONDO_RESERVA_MINIMO}% del gasto común.`
            : 'Sin deudas anteriores, intereses ni multas. El monto oficial es el del aviso de cobro.',
        source: { name: 'Ley 21.442', url: LEY_21442 },
      },
    },
    { label: 'Gasto común según tu prorrateo', value: result.gastoComun, format: 'CLP' },
    {
      label: `Fondo de reserva (${formatPercentage(result.tasaFondoReserva, 1)})`,
      value: result.fondoReserva,
      format: 'CLP',
    },
    { label: 'Consumos propios', value: result.consumosPropios, format: 'CLP' },
  ];
}
