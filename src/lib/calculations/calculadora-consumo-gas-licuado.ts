// ============================================
// Consumo de gas licuado (GLP) en cilindros
// --------------------------------------------
// kg/hora de cada artefacto = potencia (kW) ÷ poder calorífico del GLP
// (≈12,8 kWh/kg, poder calorífico inferior típico). Potencias medias
// de referencia: quemador de cocina 2 kW, calefont de 11 L/min 20 kW,
// estufa a gas en uso medio 2,5 kW.
// ============================================

import type { CalculatorResult } from '@/types/calculator';

export const ABASTIBLE_CILINDROS_URL = 'https://abastible.cl/gas-cilindro';
export const GLP_KWH_POR_KG = 12.8;
export const POTENCIA_KW = { cocina: 2, calefont: 20, estufa: 2.5 } as const;
export const CILINDROS_KG = [5, 11, 15, 45] as const;

export interface CalculadoraConsumoGasLicuadoInput {
  cilindroKg: number;
  precioCilindro: number;
  horasCocinaDia: number;
  minutosCalefontDia: number;
  horasEstufaDia: number;
}

export interface CalculadoraConsumoGasLicuadoResult {
  kgDia: number;
  kgMes: number;
  diasPorCilindro: number;
  cilindrosMes: number;
  costoMes: number;
  costoKg: number;
}

export function kgPorHora(potenciaKw: number): number {
  return potenciaKw / GLP_KWH_POR_KG;
}

export function calculateCalculadoraConsumoGasLicuado(
  input: CalculadoraConsumoGasLicuadoInput,
): CalculadoraConsumoGasLicuadoResult {
  const cilindro = (CILINDROS_KG as readonly number[]).includes(input.cilindroKg) ? input.cilindroKg : 15;
  const horasCocina = Math.max(0, input.horasCocinaDia);
  const horasCalefont = Math.max(0, input.minutosCalefontDia) / 60;
  const horasEstufa = Math.max(0, input.horasEstufaDia);
  const kgDia =
    horasCocina * kgPorHora(POTENCIA_KW.cocina) +
    horasCalefont * kgPorHora(POTENCIA_KW.calefont) +
    horasEstufa * kgPorHora(POTENCIA_KW.estufa);
  if (!(kgDia > 0)) throw new Error('Ingresa al menos un uso diario de cocina, calefont o estufa.');
  const kgMes = kgDia * 30.4;
  const cilindrosMes = kgMes / cilindro;
  const precio = Math.max(0, input.precioCilindro);
  return {
    kgDia: Math.round(kgDia * 100) / 100,
    kgMes: Math.round(kgMes * 10) / 10,
    diasPorCilindro: Math.round((cilindro / kgDia) * 10) / 10,
    cilindrosMes: Math.round(cilindrosMes * 100) / 100,
    costoMes: Math.round(cilindrosMes * precio),
    costoKg: precio > 0 ? Math.round(precio / cilindro) : 0,
  };
}

export function calculadoraConsumoGasLicuadoToResults(r: CalculadoraConsumoGasLicuadoResult): CalculatorResult[] {
  const filas: CalculatorResult[] = [
    { label: 'Duración estimada del cilindro', value: r.diasPorCilindro, format: 'days', highlight: true },
    { label: 'Consumo diario (kg)', value: r.kgDia, format: 'number' },
    {
      label: 'Consumo mensual (kg)',
      value: r.kgMes,
      format: 'number',
      note: {
        text: 'Contenido de cada cilindro: 5, 11, 15 o 45 kg de gas licuado.',
        source: { name: 'Abastible — cilindros de gas', url: ABASTIBLE_CILINDROS_URL },
      },
    },
    { label: 'Cilindros al mes', value: r.cilindrosMes, format: 'number' },
  ];
  if (r.costoMes > 0) {
    filas.push(
      { label: 'Gasto mensual en gas', value: r.costoMes, format: 'CLP' },
      { label: 'Precio por kilo de gas', value: r.costoKg, format: 'CLP' },
    );
  }
  return filas;
}
