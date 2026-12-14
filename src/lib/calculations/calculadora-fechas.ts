// Calculadora de días entre fechas y proyección de fechas.
// Aritmética calendario en UTC para evitar errores por cambio de hora en Chile.

import type { CalculatorResult } from '@/types/calculator';

export type ModoFechas = 'diferencia' | 'sumar' | 'restar';

export interface CalculadoraFechasInput {
  modo: ModoFechas;
  fechaInicio: string;
  fechaFin?: string;
  dias?: number;
}

export interface CalculadoraFechasResult {
  modo: ModoFechas;
  fechaInicio: string;
  fechaFin?: string;
  fechaResultado?: string;
  diasCorridos: number;
  diasIncluyendoAmbos: number;
  semanasCompletas: number;
  diasRestantesSemana: number;
  mesesCompletos: number;
  diasRestantesMes: number;
  anosCompletos: number;
  diasEntreSemana: number;
  finesDeSemana: number;
}

const MS_DIA = 86_400_000;
const DIAS_SEMANA = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];

function parseISO(fecha: string | undefined): Date | null {
  if (!fecha || !/^\d{4}-\d{2}-\d{2}$/.test(fecha.trim())) return null;
  const f = fecha.trim();
  const d = new Date(`${f}T00:00:00Z`);
  return Number.isFinite(d.getTime()) && d.getUTCFullYear() > 0 && iso(d) === f ? d : null;
}

function iso(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function addDays(d: Date, days: number): Date {
  return new Date(d.getTime() + days * MS_DIA);
}

/** Descompone una diferencia positiva en años y meses calendario + días. */
function descomponerCalendario(inicio: Date, fin: Date): { anos: number; meses: number; dias: number } {
  const diaInicio = inicio.getUTCDate();
  const mesInicio = inicio.getUTCFullYear() * 12 + inicio.getUTCMonth();
  let meses = 0;
  let cursor = new Date(inicio);
  while (true) {
    const n = meses + 1;
    const absoluto = mesInicio + n;
    const y = Math.floor(absoluto / 12);
    const m = absoluto % 12;
    // Date.UTC interpreta los años 0–99 como 1900–1999.
    const candidato = new Date(inicio);
    candidato.setUTCFullYear(y, m + 1, 0);
    candidato.setUTCDate(Math.min(diaInicio, candidato.getUTCDate()));
    if (candidato.getTime() > fin.getTime()) break;
    meses = n;
    cursor = candidato;
  }
  return { anos: Math.floor(meses / 12), meses: meses % 12, dias: Math.round((fin.getTime() - cursor.getTime()) / MS_DIA) };
}

function contarFinDeSemana(inicioExclusive: Date, finInclusive: Date): { entreSemana: number; finDeSemana: number } {
  let entreSemana = 0;
  let finDeSemana = 0;
  for (let t = inicioExclusive.getTime() + MS_DIA; t <= finInclusive.getTime(); t += MS_DIA) {
    const dow = new Date(t).getUTCDay();
    if (dow === 0 || dow === 6) finDeSemana += 1;
    else entreSemana += 1;
  }
  return { entreSemana, finDeSemana };
}

export function fechaLargaISO(fecha: string): string {
  const d = parseISO(fecha);
  if (!d) return fecha;
  const [a, m, dia] = fecha.split('-');
  return `${DIAS_SEMANA[d.getUTCDay()]} ${dia}-${m}-${a}`;
}

export function calculateCalculadoraFechas(input: CalculadoraFechasInput): CalculadoraFechasResult {
  const inicio = parseISO(input.fechaInicio);
  if (!inicio) throw new Error('Ingresa la fecha de inicio en formato AAAA-MM-DD.');

  if (input.modo === 'sumar' || input.modo === 'restar') {
    const dias = input.dias;
    if (!Number.isInteger(dias) || dias === undefined || dias < 0 || dias > 36_500) {
      throw new Error('Ingresa una cantidad de días entre 0 y 36.500.');
    }
    const destino = addDays(inicio, input.modo === 'sumar' ? dias : -dias);
    if (destino.getUTCFullYear() < 1 || destino.getUTCFullYear() > 9999) {
      throw new Error('La fecha resultante debe estar entre los años 0001 y 9999.');
    }
    return {
      modo: input.modo,
      fechaInicio: input.fechaInicio.trim(),
      fechaResultado: iso(destino),
      diasCorridos: dias,
      diasIncluyendoAmbos: dias + 1,
      semanasCompletas: Math.floor(dias / 7),
      diasRestantesSemana: dias % 7,
      mesesCompletos: 0,
      diasRestantesMes: dias,
      anosCompletos: 0,
      diasEntreSemana: 0,
      finesDeSemana: 0,
    };
  }

  const fin = parseISO(input.fechaFin);
  if (!fin) throw new Error('Ingresa la fecha de término en formato AAAA-MM-DD.');
  if (fin.getTime() < inicio.getTime()) throw new Error('La fecha de término debe ser igual o posterior a la inicial.');

  const diasCorridos = Math.round((fin.getTime() - inicio.getTime()) / MS_DIA);
  const partes = descomponerCalendario(inicio, fin);
  const semana = contarFinDeSemana(inicio, fin);
  return {
    modo: 'diferencia',
    fechaInicio: input.fechaInicio.trim(),
    fechaFin: input.fechaFin?.trim(),
    diasCorridos,
    diasIncluyendoAmbos: diasCorridos + 1,
    semanasCompletas: Math.floor(diasCorridos / 7),
    diasRestantesSemana: diasCorridos % 7,
    mesesCompletos: partes.meses,
    diasRestantesMes: partes.dias,
    anosCompletos: partes.anos,
    diasEntreSemana: semana.entreSemana,
    finesDeSemana: semana.finDeSemana,
  };
}

export function calculadoraFechasToResults(r: CalculadoraFechasResult): CalculatorResult[] {
  if (r.fechaResultado) {
    return [
      {
        label: `Fecha resultante: ${fechaLargaISO(r.fechaResultado)}`,
        value: r.diasCorridos,
        format: 'days',
        highlight: true,
      },
      { label: 'Días corridos desplazados', value: r.diasCorridos, format: 'days' },
    ];
  }
  return [
    {
      label: 'Días entre las fechas (sin contar el día inicial)',
      value: r.diasCorridos,
      format: 'days',
      highlight: true,
      note: {
        text: `Equivale a ${r.semanasCompletas} semanas y ${r.diasRestantesSemana} días; en calendario, a ${r.anosCompletos} años, ${r.mesesCompletos} meses y ${r.diasRestantesMes} días.`,
      },
    },
    { label: 'Días contando ambas fechas', value: r.diasIncluyendoAmbos, format: 'days' },
    { label: 'Días de lunes a viernes en el período', value: r.diasEntreSemana, format: 'days' },
    { label: 'Sábados y domingos en el período', value: r.finesDeSemana, format: 'days' },
  ];
}
