// ============================================
// Estacionamiento del Aeropuerto de Santiago (SCL)
// --------------------------------------------
// Tarifa oficial vigente desde el 1 de febrero de 2025 (IVA incluido):
// Expreso 1 y 2: $49,50 por minuto. Pehuén y Patagua: $21,46 por minuto.
// Menos de 10 minutos: gratis. Tope diario: equivalente a 10 horas.
// El total se redondea a la centena más cercana. Se reajusta por IPC
// cada 1 de febrero; la tarifa por minuto es editable.
// ============================================

import type { CalculatorResult } from '@/types/calculator';

export const NUEVO_PUDAHUEL_TARIFAS_URL = 'https://www.nuevopudahuel.cl/tarifas-corporativas?language=es';
export const SCL_ESTACIONAMIENTO_URL = 'https://www.aeropuertosantiagodechile.cl/es/estacionamiento';

export type ZonaEstacionamientoScl = 'expreso' | 'pehuen-patagua';

export const TARIFA_MINUTO_SCL: Record<ZonaEstacionamientoScl, { nombre: string; porMinuto: number }> = {
  expreso: { nombre: 'Expreso 1 y Expreso 2', porMinuto: 49.5 },
  'pehuen-patagua': { nombre: 'Pehuén y Patagua', porMinuto: 21.46 },
};

export const MINUTOS_GRATIS = 10;
export const MINUTOS_TOPE_DIARIO = 600;

export interface CalculadoraEstacionamientoAeropuertoSantiagoInput {
  zona: ZonaEstacionamientoScl;
  dias: number;
  horas: number;
  minutos: number;
  tarifaMinuto: number;
}

export interface CalculadoraEstacionamientoAeropuertoSantiagoResult {
  zona: ZonaEstacionamientoScl;
  minutosTotales: number;
  porMinuto: number;
  topeDiario: number;
  total: number;
  sinTope: number;
  promedioPorDia: number;
}

export function redondearCentena(valor: number): number {
  return Math.round(valor / 100) * 100;
}

export function calculateCalculadoraEstacionamientoAeropuertoSantiago(
  input: CalculadoraEstacionamientoAeropuertoSantiagoInput,
): CalculadoraEstacionamientoAeropuertoSantiagoResult {
  const zona: ZonaEstacionamientoScl = input.zona === 'pehuen-patagua' ? 'pehuen-patagua' : 'expreso';
  const porMinuto = input.tarifaMinuto > 0 ? input.tarifaMinuto : TARIFA_MINUTO_SCL[zona].porMinuto;
  const minutosTotales =
    Math.max(0, Math.round(input.dias)) * 1440 +
    Math.max(0, Math.round(input.horas)) * 60 +
    Math.max(0, Math.round(input.minutos));
  if (!(minutosTotales > 0)) throw new Error('Ingresa cuánto tiempo dejarás el auto estacionado.');
  const topeDiario = MINUTOS_TOPE_DIARIO * porMinuto;
  let total = 0;
  if (minutosTotales >= MINUTOS_GRATIS) {
    const bloques = Math.floor(minutosTotales / 1440);
    const resto = minutosTotales % 1440;
    total = bloques * topeDiario + Math.min(resto, MINUTOS_TOPE_DIARIO) * porMinuto;
  }
  const dias = minutosTotales / 1440;
  return {
    zona,
    minutosTotales,
    porMinuto,
    topeDiario: redondearCentena(topeDiario),
    total: redondearCentena(total),
    sinTope: minutosTotales >= MINUTOS_GRATIS ? redondearCentena(minutosTotales * porMinuto) : 0,
    promedioPorDia: dias >= 1 ? redondearCentena(total / dias) : redondearCentena(total),
  };
}

export function calculadoraEstacionamientoAeropuertoSantiagoToResults(
  r: CalculadoraEstacionamientoAeropuertoSantiagoResult,
): CalculatorResult[] {
  return [
    {
      label: 'Total a pagar',
      value: r.total,
      format: 'CLP',
      highlight: true,
      note: {
        text: `${TARIFA_MINUTO_SCL[r.zona].nombre}: tarifa referencial de $${r.porMinuto.toLocaleString('es-CL')} por minuto (gratis bajo 10 min, tope diario de 10 h). Confirma tarifa vigente y promociones online en Nuevo Pudahuel antes de viajar.`,
        source: { name: 'Nuevo Pudahuel — tarifas de estacionamiento', url: NUEVO_PUDAHUEL_TARIFAS_URL },
      },
    },
    { label: 'Tope por cada 24 horas', value: r.topeDiario, format: 'CLP' },
    { label: 'Costo promedio por día', value: r.promedioPorDia, format: 'CLP' },
    { label: 'Lo que costaría sin tope diario', value: r.sinTope, format: 'CLP' },
    { label: 'Minutos estacionado', value: r.minutosTotales, format: 'number' },
  ];
}
