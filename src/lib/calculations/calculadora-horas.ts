// Calculadora de horas y minutos: suma de duraciones y horas trabajadas entre dos horas.
import type { CalculatorResult } from '@/types/calculator';

export type ModoHoras = 'sumar' | 'trabajadas';

export interface CalculadoraHorasInput {
  modo: ModoHoras;
  horas1?: number;
  minutos1?: number;
  horas2?: number;
  minutos2?: number;
  horaInicio?: string;
  horaFin?: string;
  descansoMinutos?: number;
}

export interface CalculadoraHorasResult {
  modo: ModoHoras;
  minutosTotales: number;
  horas: number;
  minutos: number;
  horasDecimales: number;
  cruzoMedianoche: boolean;
}

function nonNegativeInt(value: number | undefined, label: string, max: number): number {
  const n = value ?? 0;
  if (!Number.isInteger(n) || n < 0 || n > max) throw new Error(`${label} debe ser un número entero entre 0 y ${max}.`);
  return n;
}

function parseHora(value: string | undefined, label: string): number {
  const v = value?.trim() ?? '';
  const match = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(v);
  if (!match) throw new Error(`${label} debe tener formato HH:MM, por ejemplo 08:30.`);
  return Number(match[1]) * 60 + Number(match[2]);
}

export function formatHorasMinutos(minutosTotales: number): string {
  const signo = minutosTotales < 0 ? '-' : '';
  const abs = Math.abs(minutosTotales);
  return `${signo}${Math.floor(abs / 60)} h ${abs % 60} min`;
}

export function calculateCalculadoraHoras(input: CalculadoraHorasInput): CalculadoraHorasResult {
  if (input.modo === 'trabajadas') {
    const inicio = parseHora(input.horaInicio, 'La hora de inicio');
    const fin = parseHora(input.horaFin, 'La hora de término');
    const descanso = nonNegativeInt(input.descansoMinutos, 'El descanso', 24 * 60);
    const cruzoMedianoche = fin <= inicio;
    const bruto = (cruzoMedianoche ? fin + 24 * 60 : fin) - inicio;
    const total = bruto - descanso;
    if (total < 0) throw new Error('El descanso no puede ser mayor que el tiempo trabajado.');
    return {
      modo: input.modo,
      minutosTotales: total,
      horas: Math.floor(total / 60),
      minutos: total % 60,
      horasDecimales: Math.round((total / 60) * 100) / 100,
      cruzoMedianoche,
    };
  }

  const h1 = nonNegativeInt(input.horas1, 'Las horas del primer tiempo', 10_000);
  const m1 = nonNegativeInt(input.minutos1, 'Los minutos del primer tiempo', 59);
  const h2 = nonNegativeInt(input.horas2, 'Las horas del segundo tiempo', 10_000);
  const m2 = nonNegativeInt(input.minutos2, 'Los minutos del segundo tiempo', 59);
  const total = h1 * 60 + m1 + h2 * 60 + m2;
  return {
    modo: 'sumar',
    minutosTotales: total,
    horas: Math.floor(total / 60),
    minutos: total % 60,
    horasDecimales: Math.round((total / 60) * 100) / 100,
    cruzoMedianoche: false,
  };
}

export function calculadoraHorasToResults(r: CalculadoraHorasResult): CalculatorResult[] {
  return [
    {
      label: r.modo === 'trabajadas' ? 'Horas trabajadas netas' : 'Tiempo total',
      value: r.horasDecimales,
      format: 'number',
      highlight: true,
      note: {
        text: `${formatHorasMinutos(r.minutosTotales)}${r.cruzoMedianoche ? ' · la jornada cruza medianoche' : ''}`,
      },
    },
    { label: 'Horas completas', value: r.horas, format: 'number' },
    { label: 'Minutos restantes', value: r.minutos, format: 'number' },
    { label: 'Minutos totales', value: r.minutosTotales, format: 'number' },
  ];
}
