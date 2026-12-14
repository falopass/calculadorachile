// ============================================
// Cálculo de Bono Bodas de Oro Chile 2026
// Beneficio único por 50 años de matrimonio (Ley 20.506)
// ============================================

import { coerceNumber } from './input-coerce';
import {
  BODAS_ORO,
  getMontoBodasOro,
} from '@/lib/values/constants';
import type { CalculatorResult } from '@/types/calculator';

export type SituacionConyuges =
  | 'ambos-vivos'
  | 'viudez-en-plazo'
  | 'viudez-fuera-plazo';

export interface BonoBodasOroInput {
  /** Años de matrimonio cumplidos a la fecha de postulación. */
  anosMatrimonio: number;
  /** Indica si pertenece al 80% más vulnerable según RSH. */
  perteneceAl80Vulnerable: boolean;
  /**
   * Los cónyuges no están separados ni divorciados y conviven en el
   * mismo hogar (o acreditan residencia en hogares de larga estadía).
   */
  convivenSinSeparacion: boolean;
  /** Residencia en Chile 4 años dentro de los últimos 5 anteriores a la solicitud. */
  residencia4de5: boolean;
  /**
   * ambos-vivos: solicitud conjunta.
   * viudez-en-plazo: el cónyuge falleció dentro del año de plazo para
   *   solicitar (el sobreviviente puede optar a su parte del bono).
   * viudez-fuera-plazo: fallecimiento fuera de ese plazo.
   */
  situacionConyuges: SituacionConyuges;
  /** Fecha de referencia para el monto vigente (reajuste cada octubre). Default: hoy. */
  fecha?: Date;
}

export interface BonoBodasOroResult {
  anosMatrimonio: number;
  aplica: boolean;
  /** Cuota menor cuando el total es impar. */
  montoPorConyuge: number;
  /** Total del matrimonio o cuota individual estimada en viudez. */
  montoTotal: number;
  esViudez?: boolean;
  cuotaMayor?: number;
  /** Campo histórico. No se suma una herencia al bono individual. */
  parteConyugeFallecido: number;
  baseCalculo: string;
  motivosNoAplica: string[];
  /** Fecha ISO desde la que rige el monto aplicado. */
  montoVigenteDesde: string;
}

const ANOS_REQUERIDOS = BODAS_ORO.anios_requeridos;

/**
 * Calcula el Bono Bodas de Oro (Ley 20.506), administrado por el IPS.
 *
 * Reglas (ChileAtiende ficha 5369):
 *  - 50 años de matrimonio y solicitud dentro del año siguiente al
 *    50º aniversario (cumplir 51 o más años implica plazo vencido).
 *  - No separados ni divorciados; convivencia en el mismo hogar o
 *    residencia acreditada en hogares de larga estadía.
 *  - 80% más vulnerable según RSH; residencia en Chile 4 de los
 *    últimos 5 años.
 *  - Viudez dentro del plazo: solo corresponde la cuota del sobreviviente
 *    (https://www.bcn.cl/leychile/navegar?i=1024068).
 */
export function calculateBonoBodasOro(input: BonoBodasOroInput): BonoBodasOroResult {
  const anos = Math.max(0, Math.floor(coerceNumber(input.anosMatrimonio)));
  const situacion = input.situacionConyuges;
  const monto = getMontoBodasOro(input.fecha ?? new Date());

  const motivosNoAplica: string[] = [];

  if (anos < ANOS_REQUERIDOS) {
    motivosNoAplica.push(
      `Aún no cumplen ${ANOS_REQUERIDOS} años de matrimonio (tienen ${anos}).`,
    );
  } else if (anos > ANOS_REQUERIDOS) {
    motivosNoAplica.push(
      'El plazo de un año desde el 50º aniversario venció: ya no pueden realizar el trámite.',
    );
  }
  if (situacion === 'viudez-fuera-plazo') {
    motivosNoAplica.push(
      'El fallecimiento del cónyuge ocurrió fuera del plazo de un año para solicitar el beneficio.',
    );
  }
  if (input.perteneceAl80Vulnerable !== true) {
    motivosNoAplica.push('Debe pertenecer al 80% más vulnerable según RSH.');
  }
  if (input.convivenSinSeparacion !== true) {
    motivosNoAplica.push(
      situacion === 'ambos-vivos'
        ? 'Los cónyuges no deben estar separados ni divorciados y deben convivir en el mismo hogar (o acreditar residencia en hogares de larga estadía).'
        : 'Al momento del fallecimiento los cónyuges no debían estar separados ni divorciados y debían acreditar convivencia (o residencia en hogar de larga estadía).',
    );
  }
  if (input.residencia4de5 !== true) {
    motivosNoAplica.push(
      'Se exige residencia en Chile por 4 años dentro de los últimos 5 anteriores a la solicitud.',
    );
  }

  const aplica = motivosNoAplica.length === 0;

  const esViudez = situacion === 'viudez-en-plazo';
  const montoPorConyuge = aplica ? monto.montoPorConyugeCLP : 0;
  const cuotaMayor = aplica ? monto.montoTotalCLP - montoPorConyuge : 0;
  const montoTotal = esViudez ? montoPorConyuge : montoPorConyuge + cuotaMayor;
  const menor = montoPorConyuge.toLocaleString('es-CL');
  const mayor = cuotaMayor.toLocaleString('es-CL');
  const baseCalculo = aplica
    ? esViudez
      ? `Solo corresponde la cuota propia (Ley 20.506). Mujer $${mayor}, hombre $${menor}. Se estima la menor.`
      : `Pago único por matrimonio. Mujer $${mayor}, hombre $${menor}.`
    : motivosNoAplica.join(' ');

  return {
    anosMatrimonio: anos,
    aplica,
    montoPorConyuge,
    montoTotal,
    esViudez,
    cuotaMayor,
    parteConyugeFallecido: 0,
    baseCalculo,
    motivosNoAplica,
    montoVigenteDesde: monto.desde,
  };
}

/**
 * Convierte el resultado a formato de CalculatorResult[]
 */
export function bonoBodasOroToResults(result: BonoBodasOroResult): CalculatorResult[] {
  const results: CalculatorResult[] = [];

  if (result.aplica) {
    results.push({
      label: result.esViudez ? 'Cuota propia estimada en viudez' : 'Bono total matrimonio',
      value: result.montoTotal,
      format: 'CLP',
      highlight: true,
      note: { text: result.baseCalculo },
    });
    if (!result.esViudez) {
      results.push(
        { label: 'Cuota mujer', value: result.cuotaMayor ?? result.montoPorConyuge, format: 'CLP' },
        { label: 'Cuota hombre', value: result.montoPorConyuge, format: 'CLP' },
      );
    }
  } else {
    results.push({
      label: 'No aplica',
      value: 0,
      format: 'CLP',
      highlight: true,
    });
  }

  results.push({
    label: 'Años de matrimonio',
    value: result.anosMatrimonio,
    format: 'number',
  });

  results.push({
    label: 'Requisito legal (años de matrimonio)',
    value: ANOS_REQUERIDOS,
    format: 'number',
  });

  return results;
}
