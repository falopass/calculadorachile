// ============================================
// Calculadora para Dividir la Cuenta en Chile (CLP)
// --------------------------------------------
// Divide cuentas de restaurante, delivery o gastos compartidos
// (cabaña, paseo, asado) entre amigos en pesos chilenos,
// con propina sugerida configurable (Ley 20.918: 10% voluntaria)
// y redondeo práctico a $100 o $500 CLP.
// ============================================

import { formatCLP, formatCLP2 } from '@/lib/formatters';
import type { CalculatorResult } from '@/types/calculator';
import { aproximar } from './promedio-notas';

export const LEY_20918_URL = 'https://www.bcn.cl/leychile/navegar?idNorma=1090828';

export type RedondeoCuentaCLP = 'sin-redondeo' | '100' | '500';

export interface DividirCuentaInput {
  /** Subtotal de consumo antes de propina (CLP). */
  montoSubtotal: number;
  /** Porcentaje de propina sugerida (default 10% según Ley 20.918; acepta 0%). */
  porcentajePropina?: number;
  /** Número de personas entre las que se divide la cuenta (mínimo 1). */
  personas: number;
  /** Gastos adicionales opcionales sin propina (ej. despacho/delivery, estacionamiento, hielo). */
  gastosExtra?: number;
  /** Descuento o cupón opcional en CLP. */
  descuento?: number;
  /** Redondeo práctico por persona en pesos chilenos ('100', '500' o 'sin-redondeo'). */
  redondeo?: RedondeoCuentaCLP;
}

export interface DividirCuentaResult {
  subtotal: number;
  porcentajePropina: number;
  propina: number;
  /** Subtotal + propina (antes de gastos extra o descuentos). */
  totalConPropina: number;
  gastosExtra: number;
  descuento: number;
  /** Monto total final a pagar (nunca negativo). */
  totalFinal: number;
  personas: number;
  redondeo: RedondeoCuentaCLP;
  /** División matemática exacta por persona (hasta 2 decimales). */
  porPersonaExacto: number;
  /** Monto redondeado por persona en CLP (hacia arriba a $100/$500 para cubrir la cuenta). */
  porPersonaRedondeado: number;
  /** Total efectivamente recaudado al multiplicar porPersonaRedondeado × personas. */
  totalRecaudado: number;
  /** Diferencia = totalRecaudado − totalFinal (positiva = sobrante a favor). */
  diferenciaRedondeo: number;
  /** En Chile la propina del 10% es sugerida y voluntaria (Ley 20.918). */
  esPropinaObligatoria: false;
}

function parseRedondeo(valor?: RedondeoCuentaCLP): RedondeoCuentaCLP {
  if (valor === '500' || valor === 'sin-redondeo') return valor;
  return '100';
}

function redondearPorPersona(montoExacto: number, redondeo: RedondeoCuentaCLP): number {
  if (montoExacto <= 0) return 0;
  if (redondeo === '100') {
    return Math.ceil((montoExacto - 1e-9) / 100) * 100;
  }
  if (redondeo === '500') {
    return Math.ceil((montoExacto - 1e-9) / 500) * 500;
  }
  return Math.round(montoExacto);
}

/**
 * Calcula propina total, total final, cuota exacta y cuota redondeada en CLP
 * para dividir una cuenta entre amigos en Chile.
 */
export function calculateDividirCuenta(input: DividirCuentaInput): DividirCuentaResult {
  if (!Number.isFinite(input.montoSubtotal) || input.montoSubtotal < 0) {
    throw new Error('El monto subtotal debe ser un número mayor o igual a 0.');
  }

  if (!Number.isFinite(input.personas) || Math.floor(input.personas) < 1) {
    throw new Error('Ingresa al menos 1 persona para dividir la cuenta.');
  }

  const subtotal = Math.round(input.montoSubtotal);
  const personas = Math.floor(input.personas);

  const porcentajeRaw = input.porcentajePropina ?? 10;
  const porcentajePropina = Number.isFinite(porcentajeRaw)
    ? Math.max(0, Math.min(100, porcentajeRaw))
    : 10;

  const gastosExtra = Math.max(
    0,
    Math.round(Number.isFinite(input.gastosExtra ?? 0) ? (input.gastosExtra ?? 0) : 0),
  );
  const descuento = Math.max(
    0,
    Math.round(Number.isFinite(input.descuento ?? 0) ? (input.descuento ?? 0) : 0),
  );
  const redondeo = parseRedondeo(input.redondeo);

  const consumoNeto = Math.max(0, subtotal - descuento);
  const propina = Math.round(consumoNeto * (porcentajePropina / 100));
  const totalConPropina = consumoNeto + propina;
  const totalFinal = Math.max(0, totalConPropina + gastosExtra);

  const divisionRaw = totalFinal / personas;
  const porPersonaExacto = aproximar(divisionRaw, 2);
  const porPersonaRedondeado = redondearPorPersona(divisionRaw, redondeo);
  const totalRecaudado = porPersonaRedondeado * personas;
  const diferenciaRedondeo = totalRecaudado - totalFinal;

  return {
    subtotal,
    porcentajePropina,
    propina,
    totalConPropina,
    gastosExtra,
    descuento,
    totalFinal,
    personas,
    redondeo,
    porPersonaExacto,
    porPersonaRedondeado,
    totalRecaudado,
    diferenciaRedondeo,
    esPropinaObligatoria: false,
  };
}

/**
 * Convierte el resultado de `calculateDividirCuenta` en filas `CalculatorResult[]`.
 */
export function dividirCuentaToResults(result: DividirCuentaResult): CalculatorResult[] {
  const etiquetaPersonas = result.personas === 1 ? '1 persona' : `${result.personas} personas`;
  const esFraccionario = !Number.isInteger(result.porPersonaExacto);
  const exactoTexto = esFraccionario
    ? formatCLP2(result.porPersonaExacto)
    : formatCLP(result.porPersonaExacto);

  const labelPrincipal =
    result.redondeo === 'sin-redondeo'
      ? `Monto por persona (${etiquetaPersonas})`
      : `Monto por persona (redondeado a $${result.redondeo})`;

  const results: CalculatorResult[] = [
    {
      label: labelPrincipal,
      value: result.porPersonaRedondeado,
      format: 'CLP',
      highlight: true,
      note: {
        text:
          result.redondeo === 'sin-redondeo'
            ? `División entre ${etiquetaPersonas}. Monto exacto: ${exactoTexto}.`
            : `Redondeo hacia arriba al múltiplo de $${result.redondeo} para cubrir el 100% de la cuenta (exacto: ${exactoTexto} por persona).`,
      },
    },
    {
      label: 'Total a pagar (con propina y ajustes)',
      value: result.totalFinal,
      format: 'CLP',
    },
    {
      label: 'Subtotal de consumo',
      value: result.subtotal,
      format: 'CLP',
    },
    {
      label: `Propina sugerida (${result.porcentajePropina.toLocaleString('es-CL')}%)`,
      value: result.propina,
      format: 'CLP',
      note: {
        text: 'En Chile la propina del 10% es sugerida y voluntaria, nunca obligatoria (Ley 20.918).',
        source: {
          name: 'BCN — Ley 20.918',
          url: LEY_20918_URL,
        },
      },
    },
  ];

  if (result.gastosExtra > 0) {
    results.push({
      label: 'Gastos extra (envío / otros)',
      value: result.gastosExtra,
      format: 'CLP',
    });
  }

  if (result.descuento > 0) {
    results.push({
      label: 'Descuento aplicado',
      value: result.descuento,
      format: 'CLP',
    });
  }

  results.push(
    {
      label: 'Monto exacto por persona',
      value: Math.round(result.porPersonaExacto),
      format: 'CLP',
      note: esFraccionario
        ? { text: `División matemática exacta: ${exactoTexto} por persona.` }
        : undefined,
    },
    {
      label: 'Diferencia por redondeo',
      value: result.diferenciaRedondeo,
      format: 'CLP',
      note: {
        text:
          result.diferenciaRedondeo > 0
            ? `Total recaudado: ${formatCLP(result.totalRecaudado)} (sobran ${formatCLP(result.diferenciaRedondeo)} sobre el total; puede quedar como propina extra o vuelto).`
            : result.diferenciaRedondeo < 0
              ? `Total recaudado: ${formatCLP(result.totalRecaudado)} (faltan ${formatCLP(Math.abs(result.diferenciaRedondeo))} por aproximación al peso).`
              : `Total recaudado: ${formatCLP(result.totalRecaudado)} (división exacta sin diferencia).`,
      },
    },
  );

  return results;
}
