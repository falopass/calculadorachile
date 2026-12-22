// ============================================
// Cuenta de luz residencial BT1 por región
// ============================================

import type { RegionLuz } from '@/lib/q1-2027/cuentas-luz-2027';
import { IVA } from '@/lib/values/constants';
import {
  CARGO_FIJO_LUZ,
  FUENTE_TARIFA_LUZ,
  PERIODOS_LUZ,
  esPeriodoLuz,
  esRegionLuz,
  precioKwhLuz,
  type PeriodoLuz,
} from '@/lib/values/tarifa-luz';
import type { CalculatorResult } from '@/types/calculator';

export interface CuentaLuzInput {
  consumoKWH: number;
  /** Región de la CNE. Un valor desconocido usa la Metropolitana. */
  region?: string;
  /** Semestre tarifario. Un valor desconocido usa el que parte en enero de 2027. */
  periodo?: string;
}

export interface CuentaLuzResult {
  consumoKWH: number;
  region: RegionLuz;
  periodo: PeriodoLuz;
  /** Valor del kWh con IVA, redondeado al peso. */
  precioKWH: number;
  cargoFijo: number;
  cargoEnergia: number;
  subtotal: number;
  iva: number;
  total: number;
}

/**
 * Estima la cuenta mensual: kWh por el valor del kWh de la región, más cargo
 * fijo e IVA. El valor del kWh sale de la cuenta tipo de 180 kWh que informa la
 * CNE para la tarifa BT1, así que con 180 kWh el resultado es el de la CNE.
 */
export function calculateCuentaLuz(input: CuentaLuzInput): CuentaLuzResult {
  const consumoKWH = Number.isFinite(input.consumoKWH) ? Math.max(0, input.consumoKWH) : 0;
  const region = esRegionLuz(input.region) ? input.region : 'Metropolitana';
  const periodo = esPeriodoLuz(input.periodo) ? input.periodo : '2027-1';
  const precio = precioKwhLuz(region, periodo);

  const cargoEnergia = Math.round(consumoKWH * precio);
  const subtotal = CARGO_FIJO_LUZ + cargoEnergia;
  const iva = Math.round(subtotal * (IVA.tasa / 100));

  return {
    consumoKWH,
    region,
    periodo,
    precioKWH: Math.round(precio * (1 + IVA.tasa / 100)),
    cargoFijo: CARGO_FIJO_LUZ,
    cargoEnergia,
    subtotal,
    iva,
    total: subtotal + iva,
  };
}

export function cuentaLuzToResults(result: CuentaLuzResult): CalculatorResult[] {
  const lugar =
    result.region === 'Promedio nacional' ? 'Promedio nacional' : `Región: ${result.region}`;
  return [
    {
      label: 'Total de la cuenta',
      value: result.total,
      format: 'CLP',
      highlight: true,
      note: {
        text: `Tarifa BT1 de la CNE, ${PERIODOS_LUZ[result.periodo].toLowerCase()}. ${lugar}. Tu comuna y tu distribuidora pueden cobrar algo distinto.`,
        source: { name: 'Comisión Nacional de Energía', url: FUENTE_TARIFA_LUZ },
      },
    },
    { label: 'Valor del kWh con IVA', value: result.precioKWH, format: 'CLP' },
    { label: 'Energía sin IVA', value: result.cargoEnergia, format: 'CLP' },
    { label: 'Cargo fijo sin IVA', value: result.cargoFijo, format: 'CLP' },
    { label: 'Subtotal sin IVA', value: result.subtotal, format: 'CLP' },
    { label: 'IVA (19%)', value: result.iva, format: 'CLP' },
  ];
}
