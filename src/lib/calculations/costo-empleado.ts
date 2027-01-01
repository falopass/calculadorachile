// ============================================
// Costo mensual de contratación para empleadores 2026
// ============================================

import {
  AFP,
  AFP_OBLIGATORIA_PCT,
  GRATIFICACION,
  INGRESO_MINIMO,
  MUTUAL,
  SALUD,
  SEGURO_CESANTIA,
  TOPE_IMPOSITIVO,
  UF,
  getEscalonSeguroSocialPrevisional,
  getSisEmpleadorSeparado,
} from '@/lib/values/constants';
import type { CalculatorResult } from '@/types/calculator';

export type PeriodoCotizacionEmpleador =
  | 'hasta_julio_2026'
  | 'julio_2026'
  | 'desde_agosto_2026'
  | 'desde_agosto_2027';

export interface CostoEmpleadoInput {
  sueldoBruto: number;
  afp: keyof typeof AFP;
  saludTipo: 'fonasa' | 'isapre';
  contratoIndefinido: boolean;
  agregarGratificacion: boolean;
  periodoCotizacion: PeriodoCotizacionEmpleador;
  /** UF en vivo (UI) para los topes imponibles. Default: snapshot `UF.valor`. */
  valorUF?: number;
}

export interface CostoEmpleadoResult {
  sueldoBruto: number;
  gratificacion: number;
  totalHaberesImponibles: number;
  periodoCotizacion: PeriodoCotizacionEmpleador;
  descuentosTrabajador: { afp: number; salud: number; seguroCesantia: number };
  aportesEmpleador: {
    pensionReforma: number;
    sisSeparado: number;
    seguroCesantia: number;
    mutual: number;
  };
  costoTotalMensual: number;
  costoTotalAnual: number;
  factorCosto: number;
}

/**
 * Entre agosto de 2025 y julio de 2026, el empleador paga 1% por la reforma
 * previsional y el SIS por separado (abr–jun 2026: 1,62%; julio: 2,00%).
 * El valor legado hasta_julio_2026 representa ahora el tramo hasta junio;
 * julio_2026 identifica el mes con reajuste de la prima SIS.
 * Desde remuneraciones de agosto de 2026, la cotización total del empleador
 * es 3,5% (ChileAtiende 130987): 2,5% al Seguro Social Previsional —que
 * incluye el SIS, ahora recaudado por el IPS—, 0,9% a la CRP y 0,1% a la
 * cuenta de capitalización individual. El SIS no se cobra por separado.
 * Desde remuneraciones de agosto de 2027 sube a 4,25% total con SIS incluido
 * (Ley 21.735, mismo calendario), y a 5% desde agosto de 2028.
 */
export function calculateCostoEmpleado(input: CostoEmpleadoInput): CostoEmpleadoResult {
  // NaN/±Infinity/negativos → 0 (antes NaN se propagaba a todo el costo).
  const sueldoBruto =
    Number.isFinite(input.sueldoBruto) && input.sueldoBruto > 0 ? input.sueldoBruto : 0;
  const valorUF =
    typeof input.valorUF === 'number' && Number.isFinite(input.valorUF) && input.valorUF > 0
      ? input.valorUF
      : UF.valor;
  const topeGratificacionMensual = (INGRESO_MINIMO.mensual * GRATIFICACION.tope_475_inm) / 12;
  const gratificacion = input.agregarGratificacion
    ? Math.min(sueldoBruto * (GRATIFICACION.porcentaje / 100), topeGratificacionMensual)
    : 0;
  const totalHaberesImponibles = sueldoBruto + gratificacion;
  const afp = AFP[input.afp] ?? AFP.uno;

  // Topes imponibles (igual que sueldo-liquido): AFP, salud, SIS, cotización del
  // empleador Ley 21.735 y mutual Ley 16.744 → 90 UF; seguro de cesantía → 135,2 UF.
  // Antes se cotizaba sobre el total y el costo se inflaba en sueldos sobre el tope.
  const baseAfpSalud = Math.min(totalHaberesImponibles, TOPE_IMPOSITIVO.afp_salud * valorUF);
  const baseCesantia = Math.min(totalHaberesImponibles, TOPE_IMPOSITIVO.seguro_cesantia * valorUF);

  const descuentoAFP = baseAfpSalud * ((AFP_OBLIGATORIA_PCT + afp.comision) / 100);
  const tasaSalud = input.saludTipo === 'fonasa' ? SALUD.fonasa.tasa : SALUD.isapre.tasa_minima;
  const descuentoSalud = baseAfpSalud * (tasaSalud / 100);
  const descuentoCesantia = input.contratoIndefinido
    ? baseCesantia * (SEGURO_CESANTIA.contrato_indefinido.trabajador / 100)
    : 0;

  // El período seleccionado se traduce a una fecha representativa para
  // consultar el calendario oficial Ley 21.735 (sube cada 1° de agosto).
  const fechaRemuneracion =
    input.periodoCotizacion === 'desde_agosto_2027'
      ? new Date('2027-08-01T12:00:00')
      : input.periodoCotizacion === 'desde_agosto_2026'
        ? new Date('2026-08-01T12:00:00')
        : input.periodoCotizacion === 'julio_2026'
          ? new Date('2026-07-31T12:00:00')
          : new Date('2026-06-30T12:00:00');
  const escalon = getEscalonSeguroSocialPrevisional(fechaRemuneracion);
  const pensionReforma = baseAfpSalud * (escalon.tasa / 100);
  const sisSeparado = baseAfpSalud * (getSisEmpleadorSeparado(fechaRemuneracion) / 100);
  const seguroCesantia = input.contratoIndefinido
    ? baseCesantia * (SEGURO_CESANTIA.contrato_indefinido.empleador / 100)
    : baseCesantia * (SEGURO_CESANTIA.contrato_plazo_fijo.empleador / 100);
  const mutual = baseAfpSalud * (MUTUAL.total_referencial / 100);
  const costoTotalMensual =
    totalHaberesImponibles + pensionReforma + sisSeparado + seguroCesantia + mutual;

  return {
    sueldoBruto: Math.round(sueldoBruto),
    gratificacion: Math.round(gratificacion),
    totalHaberesImponibles: Math.round(totalHaberesImponibles),
    periodoCotizacion: input.periodoCotizacion,
    descuentosTrabajador: {
      afp: Math.round(descuentoAFP),
      salud: Math.round(descuentoSalud),
      seguroCesantia: Math.round(descuentoCesantia),
    },
    aportesEmpleador: {
      pensionReforma: Math.round(pensionReforma),
      sisSeparado: Math.round(sisSeparado),
      seguroCesantia: Math.round(seguroCesantia),
      mutual: Math.round(mutual),
    },
    costoTotalMensual: Math.round(costoTotalMensual),
    costoTotalAnual: Math.round(costoTotalMensual * 12),
    factorCosto: sueldoBruto > 0 ? Math.round((costoTotalMensual / sueldoBruto) * 100) / 100 : 0,
  };
}

export function costoEmpleadoToResults(result: CostoEmpleadoResult): CalculatorResult[] {
  const aportes = result.aportesEmpleador;
  return [
    {
      label: 'Costo mensual estimado',
      value: result.costoTotalMensual,
      format: 'CLP',
      highlight: true,
    },
    { label: 'Costo anual estimado', value: result.costoTotalAnual, format: 'CLP' },
    { label: 'Haberes imponibles', value: result.totalHaberesImponibles, format: 'CLP' },
    { label: 'Gratificación agregada', value: result.gratificacion, format: 'CLP' },
    { label: 'Cotización previsional del empleador', value: aportes.pensionReforma, format: 'CLP' },
    { label: 'SIS separado', value: aportes.sisSeparado, format: 'CLP' },
    { label: 'Seguro de cesantía del empleador', value: aportes.seguroCesantia, format: 'CLP' },
    { label: 'Mutual de seguridad estimada', value: aportes.mutual, format: 'CLP' },
    { label: 'Factor costo / sueldo', value: result.factorCosto, format: 'number' },
  ];
}
