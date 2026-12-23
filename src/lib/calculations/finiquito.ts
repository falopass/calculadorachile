// ============================================
// Cálculo de Finiquito Chile (v2.0)
// --------------------------------------------
// Base legal:
// - Código del Trabajo Arts. 67 (15 días hábiles/año; 20 días en zona extrema:
//   regiones XI, XII y Provincia de Palena), 73 (feriado proporcional),
//   159, 161 (necesidades de la empresa), 162 (aviso previo), 163 (indemnización
//   por años de servicio, fracción > 6 meses = 1 año, tope 11 años desde 14-ago-1981),
//   168 (recargos judiciales), 172 (tope 90 UF y promedio últimas 3 remuneraciones
//   íntegras en renta variable).
// - Ley 19.728 Art. 13 (imputación/descuento del aporte del empleador a la CIC
//   de AFC sobre la indemnización por años de servicio solo en causal Art. 161).
// ============================================

import { coerceNumber } from './input-coerce';
import {
  INDEMNIZACION,
  VACACIONES,
  GRATIFICACION,
  INGRESO_MINIMO,
  UF,
  RECARGO_ART_168,
} from '@/lib/values/constants';
import type { CalculatorResult, CalculatorResultNote } from '@/types/calculator';
import { calculateVacaciones } from './vacaciones';

/**
 * Recargos por despido injustificado (Art. 168 CdT) sobre la
 * indemnización por años de servicio. Definidos en
 * `RECARGO_ART_168` en constants.ts.
 *
 * El recargo va sobre la indemnización por años, NO sobre el sueldo.
 */
export type RecargoArt168 = 0 | 30 | 50 | 80 | 100;

/** Art. 67 inc. 2 CdT: 20 días hábiles anuales en XI, XII y provincia de Palena. */
export const DIAS_FERIADO_ZONA_EXTREMA = 20;

/** Art. 7° transitorio CdT: tope de 11 años aplica a contratos desde el 14-ago-1981. */
export const FECHA_CORTE_TOPE_11_ANIOS = '1981-08-14';

export interface FiniquitoInput {
  ultimoSueldo: number;
  añosTrabajados?: number;
  mesesTrabajados?: number;
  diasVacacionesPendientes?: number;
  causaTermino:
    | 'renuncia'
    | 'despido'
    | 'mutuo_acuerdo'
    | 'necesidades_empresa'
    | 'incumplimiento'
    | 'vencimiento_plazo'
    | 'obra_faena'
    | 'caso_fortuito'
    | 'muerte_trabajador'
    | 'jubilacion';
  tieneGratificacion?: boolean;
  horasExtraPromedio?: number;
  bonosHabituales?: number;
  diasTrabajadosUltimoMes?: number;
  sueldoBase?: number;
  /** Alias histórico de fecha de ingreso (AAAA-MM-DD). */
  fechaInicio?: string;
  /** Fecha exacta de ingreso al contrato (AAAA-MM-DD). Prioritaria sobre `fechaInicio`. */
  fechaIngreso?: string;
  /** Fecha exacta de término del contrato (AAAA-MM-DD). */
  fechaTermino?: string;
  /** true para regiones XI, XII y Provincia de Palena (20 días hábiles/año, Art. 67 CdT). */
  zonaExtrema?: boolean;
  /** Promedio mensual de renta variable (compatibilidad). */
  sueldoVariablePromedio?: number;
  /** Últimas 3 remuneraciones íntegras mensuales para renta variable (Art. 172 CdT). */
  remuneracionMes1?: number;
  remuneracionMes2?: number;
  remuneracionMes3?: number;
  /**
   * Saldo aportado por el empleador a la CIC (AFC Chile, certificado de saldo).
   * Solo se descuenta si `causaTermino === 'necesidades_empresa'` (Art. 13 Ley 19.728),
   * con tope igual a la indemnización por años de servicio (nunca negativo).
   */
  aporteEmpleadorAfc?: number;
  /** UF vigente (opcional; default snapshot `UF.valor`). Usada para el tope legal de 90 UF. */
  valorUF?: number;
  /**
   * Si el despido fue sin aviso previo de 30 días, se debe pagar la
   * indemnización sustitutiva (1 mes de sueldo). Por defecto FALSE
   * (asume que el empleador sí avisó).
   */
  incluyeAvisoPrevio?: boolean;
  /**
   * Recargo Art. 168 sobre la indemnización por años de servicio
   * cuando el juez declara el despido injustificado.
   * Valores válidos: 0 | 30 | 50 | 80 | 100. Por defecto 0.
   */
  recargoArt168Pct?: RecargoArt168;
  mostrarDesgloseFormulas?: boolean;
  tipoContrato?: 'indefinido' | 'plazo_fijo' | 'obra_faena';
  vacacionesAniosAnteriores?: number;
  sueldoPromedio?: number;
  diasAdicionalesConvenio?: number;
}

export interface FiniquitoResult {
  causaTermino: FiniquitoInput['causaTermino'];
  ultimoSueldo: number;
  /** Promedio calculado de últimas 3 remuneraciones variables (0 si no se ingresaron). */
  promedioRentaVariable3m: number;
  /** Base mensual efectivamente usada para indemnizaciones (topeada a 90 UF). */
  baseIndemnizacionTopeada: number;
  /** true si la remuneración base superó el tope legal de 90 UF (Art. 172 CdT). */
  tope90UFAplicado: boolean;
  /** UF usada para calcular el tope legal de 90 UF. */
  valorUF: number;
  /** true si se aplicó feriado de zona extrema (20 días hábiles/año, Art. 67 CdT). */
  zonaExtrema: boolean;
  /** Días hábiles anuales de feriado legal aplicados (15 o 20). */
  diasFeriadoAnuales: number;
  /** Indemnización por años de servicio (Art. 163 CdT). */
  indemnizacion: number;
  /** Compatibilidad con el campo histórico. */
  indemnizacionAniosServicio: number;
  indemnizacionAvisoPrevio: number;
  vacacionesProporcionales: number;
  vacacionesPendientesAniosAnteriores: number;
  gratificacionProporcional: number;
  sueldoPendiente: number;
  horasExtraPendientes: number;
  bonosPendientes: number;
  /** Recargo Art. 168 (porcentaje sobre la indemnización por años). */
  multaArt168: number;
  recargoArt168Pct: number;
  diasTrabajados: number;
  /** Suma bruta de todos los haberes del finiquito antes del descuento AFC. */
  totalFiniquitoBruto: number;
  /** Descuento efectivo por aporte empleador AFC (Art. 13 Ley 19.728, solo Art. 161). */
  descuentoAporteEmpleadorAfc: number;
  /** Total líquido final a recibir (totalFiniquitoBruto - descuentoAporteEmpleadorAfc, nunca < 0). */
  totalLiquidoARecibir: number;
  /** Alias del total final a recibir (idéntico al bruto si no hay descuento AFC). */
  totalFiniquito: number;
  desglose: {
    añosIndemnizacion: number;
    /** true si el contrato está sujeto al tope de 11 años (desde 14-ago-1981). */
    tope11AniosAplicable: boolean;
    /** true si la antigüedad se derivó automáticamente de fechaIngreso + fechaTermino. */
    calculadoPorFechasExactas: boolean;
    diasVacaciones: number;
    /** Días hábiles devengados (antes de proyectar a corridos). */
    diasVacacionesHabiles: number;
    /** true si el feriado se proyectó a días corridos con la fecha de término. */
    feriadoEnDiasCorridos: boolean;
    diasVacacionesAniosAnteriores: number;
    mesesGratificacion: number;
    diasSueldoPendiente: number;
    horasExtraPendientes: number;
    bonosPendientes: number;
    diasTrabajados: number;
    fechaInicio: string;
    fechaIngreso: string;
    fechaTermino: string;
    antiguedadExacta: string;
    diasFraccionAntiguedad: number;
  };
}

/** Acepta solo fechas AAAA-MM-DD que existen en el calendario (rechaza 2026-02-30). */
function fechaValida(fecha?: string): string | undefined {
  if (!fecha || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return undefined;
  const d = new Date(`${fecha}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === fecha ? fecha : undefined;
}

interface AntiguedadCalendario {
  anios: number;
  meses: number;
  dias: number;
}

/**
 * Calcula antigüedad exacta en años, meses y días calendario entre dos fechas ISO válidas.
 * Devuelve null si `fechaTermino < fechaIngreso`.
 */
export function calcularAntiguedadExacta(
  fechaIngresoIso: string,
  fechaTerminoIso: string,
): AntiguedadCalendario | null {
  const f1 = fechaValida(fechaIngresoIso);
  const f2 = fechaValida(fechaTerminoIso);
  if (!f1 || !f2 || f2 < f1) return null;

  const [y1, m1, d1] = f1.split('-').map(Number);
  const [y2, m2, d2] = f2.split('-').map(Number);

  let anios = y2 - y1;
  let meses = m2 - m1;
  // Art. 48 Código Civil. El aniversario se ajusta al último día del mes corto.
  const aniversario = Math.min(d1, new Date(Date.UTC(y2, m2, 0)).getUTCDate());
  let dias = d2 - aniversario;
  if (dias < 0) {
    meses -= 1;
    const ultimoAnterior = new Date(Date.UTC(y2, m2 - 1, 0)).getUTCDate();
    dias = d2 + ultimoAnterior - Math.min(d1, ultimoAnterior);
  }

  if (meses < 0) {
    anios -= 1;
    meses += 12;
  }

  return { anios, meses, dias };
}

/**
 * Años que cuentan para la indemnización (Art. 163 inc. 2 CdT), antes del
 * tope: con menos de 1 año no hay indemnización; desde 1 año, la fracción
 * superior a 6 meses cuenta como 1 año adicional.
 *  - Años enteros + meses (+ días calendario opcionales): se suma 1 si
 *    `meses > 6` o `meses === 6 && diasFraccion > 0`.
 *  - Años con decimales (la fracción ya viene incluida y no se suman los
 *    meses otra vez): parte entera + 1 si la fracción es mayor a 0,5.
 *    Ej.: 1,5 → 1; 1,8 → 2; 0,9 → 0.
 * Fuente: https://www.bcn.cl/leychile/navegar?idNorma=207436
 */
export function añosArt163SinTope(
  añosTrabajados: number,
  mesesTrabajados = 0,
  diasFraccion = 0,
): number {
  if (!(añosTrabajados >= 1)) return 0;
  if (Number.isInteger(añosTrabajados)) {
    const fraccionSuperiorA6Meses =
      mesesTrabajados > 6 || (mesesTrabajados === 6 && diasFraccion > 0);
    return fraccionSuperiorA6Meses ? añosTrabajados + 1 : añosTrabajados;
  }
  const enteros = Math.floor(añosTrabajados);
  return añosTrabajados - enteros > 0.5 ? enteros + 1 : enteros;
}

/**
 * Años indemnizables (Art. 163) con el tope de 11 años aplicado después
 * (para contratos celebrados desde el 14-ago-1981; antes rige sin tope,
 * Art. 7° transitorio CdT).
 */
export function calcularAñosIndemnizacion(
  añosTrabajados: number,
  mesesTrabajados: number,
  diasFraccion = 0,
  aplicarTope11Anios = true,
): number {
  const sinTope = añosArt163SinTope(añosTrabajados, mesesTrabajados, diasFraccion);
  return aplicarTope11Anios ? Math.min(sinTope, INDEMNIZACION.tope_años) : sinTope;
}

function calcularIndemnizacionAniosServicio(
  baseTopeada: number,
  añosIndemnizables: number,
  causaTermino: FiniquitoInput['causaTermino'],
): number {
  if (causaTermino !== 'necesidades_empresa' && causaTermino !== 'despido') {
    return 0;
  }
  const diasIndemnizacion = añosIndemnizables * INDEMNIZACION.dias_por_año;
  const sueldoDiario = baseTopeada / 30;
  return diasIndemnizacion * sueldoDiario;
}

/**
 * Indemnización sustitutiva de aviso previo (Art. 162 CdT): 1 mes de
 * sueldo cuando el empleador no avisa con 30 días de anticipación.
 * Solo aplica para despido por necesidades de la empresa o causal
 * genérica de "despido". Tope de 90 UF (Art. 172 inciso final CdT).
 */
function calcularIndemnizacionAvisoPrevio(
  baseTopeada: number,
  causaTermino: FiniquitoInput['causaTermino'],
): number {
  if (causaTermino === 'necesidades_empresa' || causaTermino === 'despido') {
    return baseTopeada;
  }
  return 0;
}

/**
 * Feriado proporcional (Art. 67 y Art. 73 CdT).
 * - Normal: 15 días hábiles anuales (1,25 días/mes).
 * - Zona extrema (XI, XII y provincia de Palena): 20 días hábiles anuales (20/12 días/mes).
 * Proyecta los días hábiles desde el día siguiente al término sumando sábados,
 * domingos y feriados nacionales (DT: w3-article-60200, ORD. 826/13) usando `calculateVacaciones`.
 */
function calcularVacacionesProporcionales(
  ultimoSueldo: number,
  mesesTrabajados: number,
  diasFraccion: number,
  diasPendientes: number,
  diasFeriadoAnuales: number,
  fechaTermino?: string,
) {
  const factorMensual = diasFeriadoAnuales / 12;
  const diasHabilesProporcionales =
    Math.max(0, mesesTrabajados) * factorMensual +
    Math.max(0, diasFraccion) * (factorMensual / 30);
  const diasHabilesTotales = diasHabilesProporcionales + Math.max(0, diasPendientes);

  const feriado = calculateVacaciones({
    sueldoBruto: ultimoSueldo,
    mesesTrabajados: 0,
    diasVacacionesPendientes: diasHabilesTotales,
    fechaTermino: fechaValida(fechaTermino),
  });

  return {
    ...feriado,
    diasHabilesCalculados: Math.round(diasHabilesTotales * 100) / 100,
  };
}

/**
 * Gratificación proporcional. La gratificación legal es ANUAL (25%
 * del sueldo o tope 4,75 IMM, lo menor — Art. 50 CdT). Al término
 * del contrato se paga proporcional a los meses trabajados del año.
 */
function calcularGratificacionProporcional(
  ultimoSueldo: number,
  mesesTrabajados: number,
  tieneGratificacion: boolean,
): number {
  if (!tieneGratificacion || mesesTrabajados <= 0) return 0;
  const topeAnual = INGRESO_MINIMO.mensual * GRATIFICACION.tope_475_inm;
  const gratificacionAnualPorPorcentaje =
    ultimoSueldo * 12 * (GRATIFICACION.porcentaje / 100);
  const gratificacionAnual = Math.min(gratificacionAnualPorPorcentaje, topeAnual);
  const meses = Math.min(mesesTrabajados, 12);
  return (gratificacionAnual / 12) * meses;
}

function calcularSueldoPendiente(
  ultimoSueldo: number,
  diasTrabajadosUltimoMes: number,
): number {
  if (!diasTrabajadosUltimoMes || diasTrabajadosUltimoMes <= 0) return 0;
  const sueldoDiario = ultimoSueldo / 30;
  return sueldoDiario * diasTrabajadosUltimoMes;
}

function clampRecargo(pct: number): RecargoArt168 {
  if (pct >= RECARGO_ART_168.aplicacion_indebida) return 100;
  if (pct >= RECARGO_ART_168.falta_probidad) return 80;
  if (pct >= RECARGO_ART_168.causal_no_demostrada) return 50;
  if (pct >= RECARGO_ART_168.necesidades_empresa) return 30;
  return 0;
}

/**
 * Calcula el finiquito completo (v2.0).
 *
 * Retrocompatibilidad 100%: todos los campos nuevos (`fechaIngreso`, `zonaExtrema`,
 * `remuneracionMes1..3`, `aporteEmpleadorAfc`, `valorUF`) son opcionales con defaults seguros.
 */
export function calculateFiniquito(input: FiniquitoInput): FiniquitoResult {
  const {
    causaTermino,
    tieneGratificacion = true,
    fechaInicio,
    fechaIngreso,
    fechaTermino,
    zonaExtrema = false,
    remuneracionMes1,
    remuneracionMes2,
    remuneracionMes3,
    incluyeAvisoPrevio = false,
    recargoArt168Pct = 0,
  } = input;
  const ultimoSueldo = Math.max(0, coerceNumber(input.ultimoSueldo));
  const añosTrabajados = Math.max(0, coerceNumber(input.añosTrabajados));
  const mesesTrabajados = Math.max(0, coerceNumber(input.mesesTrabajados));
  const diasVacacionesPendientes = Math.max(0, coerceNumber(input.diasVacacionesPendientes));
  const horasExtraPromedio = Math.max(0, coerceNumber(input.horasExtraPromedio));
  const bonosHabituales = Math.max(0, coerceNumber(input.bonosHabituales));
  const diasTrabajadosUltimoMes = Math.max(0, coerceNumber(input.diasTrabajadosUltimoMes));
  const sueldoVariablePromedio = Math.max(0, coerceNumber(input.sueldoVariablePromedio));
  const aporteEmpleadorAfc = Math.max(0, coerceNumber(input.aporteEmpleadorAfc));
  const vacacionesAniosAnteriores = Math.max(0, coerceNumber(input.vacacionesAniosAnteriores));
  const sueldoPromedio = Math.max(0, coerceNumber(input.sueldoPromedio));
  const diasAdicionalesConvenio = Math.max(0, coerceNumber(input.diasAdicionalesConvenio));

  const uf = input.valorUF && input.valorUF > 0 && Number.isFinite(input.valorUF) ? input.valorUF : UF.valor;

  // 1. Fechas exactas (si se entregan fechaIngreso/fechaInicio y fechaTermino válidas)
  const ingresoIso = fechaValida(fechaIngreso) ?? fechaValida(fechaInicio);
  const terminoIso = fechaValida(fechaTermino);
  const antiguedadFechas =
    ingresoIso && terminoIso ? calcularAntiguedadExacta(ingresoIso, terminoIso) : null;
  const calculadoPorFechasExactas = antiguedadFechas !== null;

  const aniosEfectivos = calculadoPorFechasExactas ? antiguedadFechas.anios : añosTrabajados;
  const mesesEfectivos = calculadoPorFechasExactas ? antiguedadFechas.meses : mesesTrabajados;
  const diasFraccion = calculadoPorFechasExactas ? antiguedadFechas.dias : 0;

  // Tope 11 años aplica a contratos celebrados desde el 14-ago-1981 (Art. 7° transitorio CdT).
  const tope11AniosAplicable = !ingresoIso || ingresoIso >= FECHA_CORTE_TOPE_11_ANIOS;
  const añosIndemnizacion = calcularAñosIndemnizacion(
    aniosEfectivos,
    mesesEfectivos,
    diasFraccion,
    tope11AniosAplicable,
  );

  // 2. Base de remuneración (renta variable 3 meses Art. 172 CdT → sueldoPromedio → ultimoSueldo)
  const mesesVariables = [remuneracionMes1, remuneracionMes2, remuneracionMes3].filter(
    (v): v is number => typeof v === 'number' && Number.isFinite(v) && v > 0,
  );
  const promedioRentaVariable3m =
    mesesVariables.length > 0
      ? mesesVariables.reduce((acc, v) => acc + v, 0) / mesesVariables.length
      : sueldoVariablePromedio > 0
        ? sueldoVariablePromedio
        : 0;

  const sueldoBaseCalculo =
    promedioRentaVariable3m > 0
      ? promedioRentaVariable3m
      : sueldoPromedio > 0
        ? sueldoPromedio
        : ultimoSueldo;

  // Tope legal de 90 UF para indemnizaciones (Art. 172 CdT)
  const tope90UFCLP = INDEMNIZACION.tope_uf_mensual * uf;
  const baseIndemnizacionTopeada = Math.min(Math.max(0, sueldoBaseCalculo), tope90UFCLP);
  const tope90UFAplicado = sueldoBaseCalculo > tope90UFCLP;

  // 3. Indemnización por años de servicio (Art. 163)
  const indemnizacion = calcularIndemnizacionAniosServicio(
    baseIndemnizacionTopeada,
    añosIndemnizacion,
    causaTermino,
  );

  // 4. Aviso previo opt-in (Art. 162, también topeado a 90 UF por Art. 172 inc. final)
  const indemnizacionAvisoPrevio = incluyeAvisoPrevio
    ? calcularIndemnizacionAvisoPrevio(baseIndemnizacionTopeada, causaTermino)
    : 0;

  // 5. Vacaciones proporcionales (Art. 67: 15 días/año o 20 días/año en zona extrema)
  const diasFeriadoAnuales = zonaExtrema ? DIAS_FERIADO_ZONA_EXTREMA : VACACIONES.dias_anuales;
  const feriado = calcularVacacionesProporcionales(
    sueldoBaseCalculo,
    mesesEfectivos,
    diasFraccion,
    diasVacacionesPendientes + diasAdicionalesConvenio,
    diasFeriadoAnuales,
    terminoIso,
  );
  const vacacionesProporcionales = feriado.totalVacaciones;

  const gratificacionProporcional = calcularGratificacionProporcional(
    sueldoBaseCalculo,
    mesesEfectivos,
    tieneGratificacion,
  );

  const sueldoPendiente = calcularSueldoPendiente(sueldoBaseCalculo, diasTrabajadosUltimoMes);

  const horasExtraPendientes = horasExtraPromedio || 0;
  const bonosPendientes = bonosHabituales || 0;

  // 6. Recargo Art. 168 sobre la indemnización por años (no sobre el sueldo)
  const recargoPct = clampRecargo(coerceNumber(recargoArt168Pct));
  const multaArt168 = indemnizacion * (recargoPct / 100);

  const vacacionesPendientesAniosAnteriores =
    (vacacionesAniosAnteriores || 0) * (sueldoBaseCalculo / 30);

  const totalFiniquitoBrutoRaw =
    indemnizacion +
    indemnizacionAvisoPrevio +
    vacacionesProporcionales +
    gratificacionProporcional +
    sueldoPendiente +
    horasExtraPendientes +
    bonosPendientes +
    multaArt168 +
    vacacionesPendientesAniosAnteriores;

  const indemnizacionRedondeada = Math.round(indemnizacion);
  const totalFiniquitoBruto = Math.round(totalFiniquitoBrutoRaw);

  // 7. Descuento aporte empleador AFC (Art. 13 Ley 19.728)
  // Aplicable SOLO cuando la causal es Art. 161 (necesidades_empresa),
  // con tope igual a la indemnización por años de servicio y nunca negativo.
  const aporteAfcValido = Math.max(0, Math.round(aporteEmpleadorAfc || 0));
  const descuentoAporteEmpleadorAfc =
    causaTermino === 'necesidades_empresa'
      ? Math.min(aporteAfcValido, indemnizacionRedondeada)
      : 0;
  const totalLiquidoARecibir = Math.max(0, totalFiniquitoBruto - descuentoAporteEmpleadorAfc);

  let antiguedadExacta = `${aniosEfectivos} años`;
  if (mesesEfectivos > 0) {
    antiguedadExacta += ` y ${mesesEfectivos} meses`;
  }
  if (diasFraccion > 0) {
    antiguedadExacta += ` y ${diasFraccion} días`;
  }

  return {
    causaTermino,
    ultimoSueldo: Math.round(sueldoBaseCalculo),
    promedioRentaVariable3m: Math.round(promedioRentaVariable3m),
    baseIndemnizacionTopeada: Math.round(baseIndemnizacionTopeada),
    tope90UFAplicado,
    valorUF: uf,
    zonaExtrema,
    diasFeriadoAnuales,
    indemnizacion: indemnizacionRedondeada,
    indemnizacionAniosServicio: indemnizacionRedondeada,
    indemnizacionAvisoPrevio: Math.round(indemnizacionAvisoPrevio),
    vacacionesProporcionales: Math.round(vacacionesProporcionales),
    vacacionesPendientesAniosAnteriores: Math.round(vacacionesPendientesAniosAnteriores),
    gratificacionProporcional: Math.round(gratificacionProporcional),
    sueldoPendiente: Math.round(sueldoPendiente),
    horasExtraPendientes: Math.round(horasExtraPendientes),
    bonosPendientes: Math.round(bonosPendientes),
    multaArt168: Math.round(multaArt168),
    recargoArt168Pct: recargoPct,
    diasTrabajados: diasTrabajadosUltimoMes,
    totalFiniquitoBruto,
    descuentoAporteEmpleadorAfc,
    totalLiquidoARecibir,
    totalFiniquito: totalLiquidoARecibir,
    desglose: {
      añosIndemnizacion,
      tope11AniosAplicable,
      calculadoPorFechasExactas,
      diasVacaciones: feriado.calendarioAplicado
        ? feriado.diasCorridosIndemnizables
        : feriado.diasHabilesCalculados,
      diasVacacionesHabiles: feriado.diasHabilesCalculados,
      feriadoEnDiasCorridos: feriado.calendarioAplicado,
      diasVacacionesAniosAnteriores: vacacionesAniosAnteriores || 0,
      mesesGratificacion: mesesEfectivos,
      diasSueldoPendiente: diasTrabajadosUltimoMes,
      horasExtraPendientes: horasExtraPromedio,
      bonosPendientes: bonosHabituales,
      diasTrabajados: diasTrabajadosUltimoMes,
      fechaInicio: ingresoIso || fechaInicio || '',
      fechaIngreso: ingresoIso || '',
      fechaTermino: terminoIso || fechaTermino || '',
      antiguedadExacta,
      diasFraccionAntiguedad: diasFraccion,
    },
  };
}

/**
 * Nota que acompaña al feriado proporcional cuando no se ingresó fecha de
 * término y el monto queda en días hábiles (aprobada por Diego, 20-10-2026).
 */
export const NOTA_FERIADO_DIAS_HABILES: CalculatorResultNote = {
  text:
    'Este monto está en días hábiles. La Dirección del Trabajo ordena contarlos desde el día siguiente al término y sumar sábados, domingos y festivos, así que el monto real es mayor. Calcula el exacto en la ',
  linkText: 'calculadora de vacaciones proporcionales',
  href: '/calculadoras/calculadora-vacaciones-proporcionales',
  textAfter: '.',
  source: {
    name: 'Dirección del Trabajo',
    url: 'https://www.dt.gob.cl/portal/1628/w3-article-60200.html',
  },
};

export const NOTA_DESCUENTO_AFC_ART13: CalculatorResultNote = {
  text:
    'Imputable exclusivamente sobre la indemnización por años de servicio cuando la causal es Art. 161 (Necesidades de la Empresa), según Art. 13 de la Ley 19.728. El monto exacto se obtiene del certificado de saldo de aporte del empleador en AFC Chile.',
  source: {
    name: 'BCN — Ley 19.728 (Art. 13)',
    url: 'https://www.bcn.cl/leychile/navegar?idNorma=184979',
  },
};

/** Art. 163 inc. 3 CdT: pago propio del contrato por obra o faena, que aquí no se suma. */
export const NOTA_OBRA_FAENA: CalculatorResultNote = {
  text:
    'Falta sumar la indemnización por término de obra o faena: 2,5 días de remuneración por cada mes trabajado y fracción superior a 15 días, si el contrato duró un mes o más (art. 163). Esta calculadora no la incluye.',
  source: {
    name: 'BCN — Código del Trabajo',
    url: 'https://www.bcn.cl/leychile/navegar?idNorma=207436',
  },
};

/**
 * Convierte el resultado a formato de CalculatorResult[]
 */
export function finiquitoToResults(result: FiniquitoResult): CalculatorResult[] {
  const results: CalculatorResult[] = [];

  if (result.descuentoAporteEmpleadorAfc > 0) {
    results.push({
      label: 'Total líquido a recibir',
      value: result.totalLiquidoARecibir,
      format: 'CLP',
      highlight: true,
    });
    results.push({
      label: 'Finiquito bruto (antes de descuento AFC)',
      value: result.totalFiniquitoBruto,
      format: 'CLP',
    });
    results.push({
      label: 'Descuento aporte empleador AFC (Art. 13 Ley 19.728)',
      value: result.descuentoAporteEmpleadorAfc,
      format: 'CLP',
      note: NOTA_DESCUENTO_AFC_ART13,
    });
  } else {
    results.push({
      label: 'Total Finiquito',
      value: result.totalFiniquito,
      format: 'CLP',
      highlight: true,
      ...(result.causaTermino === 'obra_faena' ? { note: NOTA_OBRA_FAENA } : {}),
    });
  }

  if (result.indemnizacion > 0) {
    results.push({
      label: `Indemnización por años de servicio (${result.desglose.añosIndemnizacion} años)`,
      value: result.indemnizacion,
      format: 'CLP',
      base: 'Art. 163 del Código del Trabajo',
      ...(result.tope90UFAplicado
        ? {
            note: {
              text: `Base mensual topeada en ${INDEMNIZACION.tope_uf_mensual} UF ($${result.baseIndemnizacionTopeada.toLocaleString('es-CL')}) conforme al Art. 172 del Código del Trabajo.`,
              source: {
                name: 'DT — Tope 90 UF (Art. 172)',
                url: 'https://www.dt.gob.cl/portal/1628/w3-article-60604.html',
              },
            },
          }
        : {}),
    });
  }

  if (result.indemnizacionAvisoPrevio > 0) {
    results.push({
      label: 'Indemnización sustitutiva del aviso previo',
      value: result.indemnizacionAvisoPrevio,
      format: 'CLP',
      base: 'Art. 162 del Código del Trabajo',
    });
  }

  const etiquetaZona = result.zonaExtrema ? ' · zona extrema 20 d/año' : '';
  results.push({
    label: `Vacaciones proporcionales (${String(result.desglose.diasVacaciones).replace('.', ',')} días${
      result.desglose.feriadoEnDiasCorridos ? ' corridos' : ''
    }${etiquetaZona})`,
    value: result.vacacionesProporcionales,
    format: 'CLP',
    base: 'Art. 73 del Código del Trabajo',
    ...(result.desglose.feriadoEnDiasCorridos ? {} : { note: NOTA_FERIADO_DIAS_HABILES }),
  });

  if (result.vacacionesPendientesAniosAnteriores > 0) {
    results.push({
      label: `Vacaciones pendientes años anteriores (${result.desglose.diasVacacionesAniosAnteriores} días)`,
      value: result.vacacionesPendientesAniosAnteriores,
      format: 'CLP',
      base: 'Art. 73 del Código del Trabajo',
    });
  }

  if (result.gratificacionProporcional > 0) {
    results.push({
      label: 'Gratificación proporcional',
      value: result.gratificacionProporcional,
      format: 'CLP',
      base: 'Art. 50 del Código del Trabajo',
    });
  }

  if (result.sueldoPendiente > 0) {
    results.push({
      label: `Sueldo pendiente (${result.desglose.diasSueldoPendiente} días)`,
      value: result.sueldoPendiente,
      format: 'CLP',
      base: 'Art. 63 bis del Código del Trabajo',
    });
  }

  if (result.horasExtraPendientes > 0) {
    results.push({
      label: 'Horas extra pendientes',
      value: result.horasExtraPendientes,
      format: 'CLP',
      base: 'Art. 63 bis del Código del Trabajo',
    });
  }

  if (result.bonosPendientes > 0) {
    results.push({
      label: 'Bonos pendientes',
      value: result.bonosPendientes,
      format: 'CLP',
      base: 'Art. 63 bis del Código del Trabajo',
    });
  }

  if (result.multaArt168 > 0) {
    results.push({
      label: `Recargo Art. 168 (+${result.recargoArt168Pct}% sobre indemnización)`,
      value: result.multaArt168,
      format: 'CLP',
    });
  }

  results.push({
    label:
      result.promedioRentaVariable3m > 0
        ? 'Remuneración base (promedio renta variable 3m)'
        : 'Último Sueldo Bruto',
    value: result.ultimoSueldo,
    format: 'CLP',
  });

  return results;
}
