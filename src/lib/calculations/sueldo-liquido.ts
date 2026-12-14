// ============================================
// Cálculo de Sueldo Líquido Chile 2026
// ============================================

import { coerceNumber } from './input-coerce';
import {
  AFP,
  AFP_OBLIGATORIA_PCT,
  SALUD,
  SEGURO_CESANTIA,
  TOPE_IMPOSITIVO,
  IMPUESTO_SEGUNDA_CATEGORIA,
  UTM,
  UF,
  MUTUAL,
  getEscalonSeguroSocialPrevisional,
  getSisEmpleadorSeparado,
} from '@/lib/values/constants';
import type { CalculatorResult } from '@/types/calculator';

export interface SueldoLiquidoInput {
  sueldoBruto: number;
  afp: keyof typeof AFP;
  saludTipo: 'fonasa' | 'isapre';
  saludTramo?: 'A' | 'B' | 'C' | 'D';
  /** Monto adicional del plan isapre en UF. Si supera el 7% legal, se descuenta lo mayor. */
  isapreMonto?: number;
  contratoIndefinido?: boolean;
  bonoMovilizacion?: number;
  bonoColacion?: number;
  bonoPerdidaCaja?: number;
  comisiones?: number;
  asignacionFamiliar?: number;
  prestamoEmpleador?: number;
  descuentoSindical?: number;
  descuentoCajaCompensacion?: number;
  /** Si es true, `sueldoBruto` se interpreta como líquido objetivo y se busca el bruto que lo produce. */
  calculoInverso?: boolean;
  /** UF en vivo (UI). Default: snapshot `UF.valor`. */
  valorUF?: number;
  /** UTM en vivo (UI). Default: snapshot `UTM.valor`. */
  valorUTM?: number;
  /**
   * Fecha de la remuneración para el calendario del aporte empleador
   * Ley 21.735 (Seguro Social Previsional). Default: hoy.
   */
  fecha?: Date;
}

export interface SueldoLiquidoResult {
  bruto: number;
  liquido: number;
  /** Líquido / Bruto × 100. */
  factorConversion: number;
  ingresosAdicionales: {
    bonoMovilizacion: number;
    bonoColacion: number;
    bonoPerdidaCaja: number;
    comisiones: number;
    asignacionFamiliar: number;
  };
  descuentos: {
    afp: number;
    /** Salud realmente pagada (Isapre: el mayor entre 7% y el plan en UF). */
    salud: number;
    /**
     * Cotización de salud deducible de la renta líquida imponible (art. 42
     * N°1 LIR): FONASA el 7% del imponible topado; Isapre lo efectivamente
     * cotizado con tope del 7% del tope imponible (6,3 UF). El exceso del
     * plan sobre ese tope se paga, pero no reduce la base del IUSC.
     */
    saludTributable: number;
    seguroCesantia: number;
    impuesto: number;
    prestamoEmpleador: number;
    descuentoSindical: number;
    descuentoCajaCompensacion: number;
  };
  /** Aporte del empleador (no se descuenta del trabajador). Se muestra para referencia del costo total. */
  aportesEmpleador: {
    sis: number;
    seguroCesantia: number;
    mutual: number;
    /** Cotización adicional del empleador Ley 21.735 (Seguro Social Previsional). */
    reformaPrevisional: number;
    /** Tasa del escalón vigente a `fecha` (3.5 = 3,5%). */
    tasaReforma: number;
    /** Si el escalón vigente ya incluye el SIS (desde ago-2026). */
    incluyeSIS: boolean;
    total: number;
  };
  totalIngresos: number;
  totalDescuentos: number;
  totalIngresosImponibles: number;
  /** Renta líquida imponible mensual: imponible menos cotizaciones obligatorias (base del IUSC). */
  baseTributable: number;
}

const topeCLP = (topeUF: number, valorUF: number) => topeUF * valorUF;

function calcularAFP(imponible: number, afpKey: keyof typeof AFP, valorUF: number) {
  const cfg = AFP[afpKey];
  if (!cfg) return 0;
  const tope = topeCLP(TOPE_IMPOSITIVO.afp_salud, valorUF);
  // 10% obligatorio (D.L. 3500 Art. 17) + comisión variable de la AFP.
  // SIS NO se descuenta al trabajador desde Ley 20.255 (2009): lo paga
  // 100% el empleador.
  const tasa = (AFP_OBLIGATORIA_PCT + cfg.comision) / 100;
  return Math.min(imponible, tope) * tasa;
}

function calcularSalud(
  imponible: number,
  saludTipo: 'fonasa' | 'isapre',
  saludTramo: 'A' | 'B' | 'C' | 'D',
  isapreMontoUF: number,
  valorUF: number,
) {
  const tope = topeCLP(TOPE_IMPOSITIVO.afp_salud, valorUF);
  const base = Math.min(imponible, tope);

  if (saludTipo === 'fonasa') {
    // FONASA: 7% único (los tramos A/B/C/D del SIS antiguo no aplican como
    // descuento al trabajador). Mantenemos el parámetro por compatibilidad.
    void saludTramo;
    return base * (SALUD.fonasa.tasa / 100);
  }
  // Isapre: 7% del imponible o el plan, lo que sea mayor.
  const minimo = base * (SALUD.isapre.tasa_minima / 100);
  const planCLP = (isapreMontoUF || 0) * valorUF;
  return Math.max(minimo, planCLP);
}

function calcularSeguroCesantiaTrabajador(
  imponible: number,
  contratoIndefinido: boolean,
  valorUF: number,
) {
  if (!contratoIndefinido) return 0; // Plazo fijo: el trabajador no aporta.
  const tope = topeCLP(TOPE_IMPOSITIVO.seguro_cesantia, valorUF);
  return Math.min(imponible, tope) * (SEGURO_CESANTIA.contrato_indefinido.trabajador / 100);
}

function calcularImpuestoSegundaCategoria(baseTributable: number, valorUTM: number) {
  if (baseTributable <= 0) return 0;
  const baseUTM = baseTributable / valorUTM;
  for (const tramo of IMPUESTO_SEGUNDA_CATEGORIA.tramos) {
    if (baseUTM > tramo.desde && baseUTM <= tramo.hasta) {
      const impuestoUTM = baseUTM * tramo.factor - tramo.rebaja;
      return Math.max(0, impuestoUTM * valorUTM);
    }
  }
  return 0;
}

export function calculateSueldoLiquido(input: SueldoLiquidoInput): SueldoLiquidoResult {
  if (input.calculoInverso) {
    const { calculoInverso: _ci, sueldoBruto: _sb, ...rest } = input;
    void _ci;
    return calculateSueldoBrutoFromLiquido(input.sueldoBruto, rest);
  }

  const {
    afp,
    saludTipo,
    saludTramo = 'A',
    contratoIndefinido = true,
  } = input;
  const sueldoBruto = Math.max(0, coerceNumber(input.sueldoBruto));
  const isapreMonto = Math.max(0, coerceNumber(input.isapreMonto));
  const bonoMovilizacion = Math.max(0, coerceNumber(input.bonoMovilizacion));
  const bonoColacion = Math.max(0, coerceNumber(input.bonoColacion));
  const bonoPerdidaCaja = Math.max(0, coerceNumber(input.bonoPerdidaCaja));
  const comisiones = Math.max(0, coerceNumber(input.comisiones));
  const asignacionFamiliar = Math.max(0, coerceNumber(input.asignacionFamiliar));
  const prestamoEmpleador = Math.max(0, coerceNumber(input.prestamoEmpleador));
  const descuentoSindical = Math.max(0, coerceNumber(input.descuentoSindical));
  const descuentoCajaCompensacion = Math.max(0, coerceNumber(input.descuentoCajaCompensacion));

  const valorUF =
    input.valorUF && input.valorUF > 0 && Number.isFinite(input.valorUF) ? input.valorUF : UF.valor;
  const valorUTM =
    input.valorUTM && input.valorUTM > 0 && Number.isFinite(input.valorUTM) ? input.valorUTM : UTM.valor;

  const totalIngresosImponibles = sueldoBruto + comisiones;
  const totalIngresosNoImponibles = bonoMovilizacion + bonoColacion + bonoPerdidaCaja;
  const totalIngresos = totalIngresosImponibles + totalIngresosNoImponibles + asignacionFamiliar;

  const descAFP = calcularAFP(totalIngresosImponibles, afp, valorUF);
  const descSalud = calcularSalud(
    totalIngresosImponibles,
    saludTipo,
    saludTramo,
    isapreMonto,
    valorUF,
  );
  const descCesantia = calcularSeguroCesantiaTrabajador(
    totalIngresosImponibles,
    contratoIndefinido,
    valorUF,
  );

  // Base tributable: sueldo imponible menos cotizaciones obligatorias.
  // Salud deducible: lo efectivamente cotizado con tope del 7% del tope
  // imponible (6,3 UF). El exceso de un plan Isapre sobre ese tope sale
  // del bolsillo del trabajador, no del SII.
  const descSaludTributable = Math.min(
    descSalud,
    topeCLP(TOPE_IMPOSITIVO.afp_salud, valorUF) * (SALUD.fonasa.tasa / 100),
  );
  const baseTributable =
    totalIngresosImponibles - descAFP - descSaludTributable - descCesantia;
  const impuesto = calcularImpuestoSegundaCategoria(baseTributable, valorUTM);

  const totalDescuentos =
    Math.round(descAFP) +
    Math.round(descSalud) +
    Math.round(descCesantia) +
    Math.round(impuesto) +
    prestamoEmpleador +
    descuentoSindical +
    descuentoCajaCompensacion;

  const liquido = totalIngresos - totalDescuentos;
  const factorConversion = sueldoBruto > 0 ? (liquido / sueldoBruto) * 100 : 0;

  // Aportes del empleador (se reportan para mostrar costo total, NO descuentos al trabajador).
  const tope = topeCLP(TOPE_IMPOSITIVO.afp_salud, valorUF);
  const baseEmpleador = Math.min(totalIngresosImponibles, tope);
  // Ley 21.735: desde remuneraciones de ago-2026 el escalón (3,5%)
  // ya incluye el financiamiento del SIS; antes el SIS se paga aparte.
  const fechaRemuneracion = input.fecha ?? new Date();
  const escalonReforma = getEscalonSeguroSocialPrevisional(fechaRemuneracion);
  const reformaPrevisional = baseEmpleador * (escalonReforma.tasa / 100);
  const sisEmpleador = baseEmpleador * (getSisEmpleadorSeparado(fechaRemuneracion) / 100);
  const cesantiaEmpleador =
    Math.min(totalIngresosImponibles, topeCLP(TOPE_IMPOSITIVO.seguro_cesantia, valorUF)) *
    ((contratoIndefinido
      ? SEGURO_CESANTIA.contrato_indefinido.empleador
      : SEGURO_CESANTIA.contrato_plazo_fijo.empleador) /
      100);
  const mutualEmpleador = baseEmpleador * (MUTUAL.total_referencial / 100);

  return {
    bruto: sueldoBruto,
    liquido: Math.round(liquido),
    factorConversion: Math.round(factorConversion * 100) / 100,
    ingresosAdicionales: {
      bonoMovilizacion,
      bonoColacion,
      bonoPerdidaCaja,
      comisiones,
      asignacionFamiliar,
    },
    descuentos: {
      afp: Math.round(descAFP),
      salud: Math.round(descSalud),
      saludTributable: Math.round(descSaludTributable),
      seguroCesantia: Math.round(descCesantia),
      impuesto: Math.round(impuesto),
      prestamoEmpleador,
      descuentoSindical,
      descuentoCajaCompensacion,
    },
    aportesEmpleador: {
      sis: Math.round(sisEmpleador),
      seguroCesantia: Math.round(cesantiaEmpleador),
      mutual: Math.round(mutualEmpleador),
      reformaPrevisional: Math.round(reformaPrevisional),
      tasaReforma: escalonReforma.tasa,
      incluyeSIS: escalonReforma.incluyeSIS,
      total:
        Math.round(sisEmpleador) + Math.round(cesantiaEmpleador) +
        Math.round(mutualEmpleador) + Math.round(reformaPrevisional),
    },
    totalIngresos,
    totalDescuentos: Math.round(totalDescuentos),
    totalIngresosImponibles,
    baseTributable: Math.round(baseTributable),
  };
}

export function sueldoLiquidoToResults(result: SueldoLiquidoResult, calculoInverso = false): CalculatorResult[] {
  const r: CalculatorResult[] = [
    ...(calculoInverso
      ? [
          { label: 'Sueldo bruto necesario', value: result.bruto, format: 'CLP' as const, highlight: true },
          { label: 'Sueldo Líquido', value: result.liquido, format: 'CLP' as const },
        ]
      : [
          { label: 'Sueldo Líquido', value: result.liquido, format: 'CLP' as const, highlight: true },
          { label: 'Sueldo Bruto', value: result.bruto, format: 'CLP' as const },
        ]),
    { label: 'Total Descuentos', value: result.totalDescuentos, format: 'CLP' },
    { label: 'Factor de conversión', value: result.factorConversion, format: 'percentage' },

    { label: 'AFP (10% + comisión)', value: result.descuentos.afp, format: 'CLP' },
    { label: 'Salud (7% o plan Isapre)', value: result.descuentos.salud, format: 'CLP' },
    { label: 'Seguro Cesantía (0,6% si corresponde)', value: result.descuentos.seguroCesantia, format: 'CLP' },
    { label: 'Impuesto 2ª Categoría', value: result.descuentos.impuesto, format: 'CLP' },
  ];

  if (result.descuentos.prestamoEmpleador > 0) {
    r.push({
      label: 'Préstamo empleador',
      value: result.descuentos.prestamoEmpleador,
      format: 'CLP',
    });
  }
  if (result.descuentos.descuentoSindical > 0) {
    r.push({
      label: 'Descuento sindical',
      value: result.descuentos.descuentoSindical,
      format: 'CLP',
    });
  }
  if (result.descuentos.descuentoCajaCompensacion > 0) {
    r.push({
      label: 'Descuento caja compensación',
      value: result.descuentos.descuentoCajaCompensacion,
      format: 'CLP',
    });
  }

  // Ingresos adicionales (sólo si el usuario los puso)
  const ia = result.ingresosAdicionales;
  if (ia.bonoMovilizacion > 0)
    r.push({ label: 'Bono movilización', value: ia.bonoMovilizacion, format: 'CLP' });
  if (ia.bonoColacion > 0)
    r.push({ label: 'Bono colación', value: ia.bonoColacion, format: 'CLP' });
  if (ia.bonoPerdidaCaja > 0)
    r.push({ label: 'Bono pérdida de caja', value: ia.bonoPerdidaCaja, format: 'CLP' });
  if (ia.comisiones > 0) r.push({ label: 'Comisiones', value: ia.comisiones, format: 'CLP' });
  if (ia.asignacionFamiliar > 0)
    r.push({ label: 'Asignación familiar', value: ia.asignacionFamiliar, format: 'CLP' });

  // Aportes del empleador (informativo)
  r.push({
    label: 'Costo total empleador (haberes sin asignación familiar + aportes)',
    value: result.totalIngresos - ia.asignacionFamiliar + result.aportesEmpleador.total,
    format: 'CLP',
  });
  r.push({
    label: `Aporte empleador Ley 21.735 (${result.aportesEmpleador.tasaReforma.toLocaleString('es-CL')}%${result.aportesEmpleador.incluyeSIS ? ', incluye SIS' : ''})`,
    value: result.aportesEmpleador.reformaPrevisional,
    format: 'CLP',
  });
  if (result.aportesEmpleador.sis > 0) {
    r.push({
      label: 'SIS (paga empleador, no descuenta al trabajador)',
      value: result.aportesEmpleador.sis,
      format: 'CLP',
    });
  }
  r.push({
    label: 'Seguro cesantía empleador',
    value: result.aportesEmpleador.seguroCesantia,
    format: 'CLP',
  });
  r.push({
    label: 'Mutual de seguridad (empleador)',
    value: result.aportesEmpleador.mutual,
    format: 'CLP',
  });

  return r;
}

/**
 * Cálculo inverso: dado un líquido objetivo, encuentra el bruto que lo produce.
 * Busca en pesos enteros desde cero, considerando bonos y descuentos fijos.
 */
export function calculateSueldoBrutoFromLiquido(
  liquidoObjetivo: number,
  inputParcial: Omit<SueldoLiquidoInput, 'sueldoBruto' | 'calculoInverso'>,
  precision: number = 1, // tolerancia en CLP
): SueldoLiquidoResult {
  const objetivo = Math.max(0, coerceNumber(liquidoObjetivo));
  let lo = 0;
  let result = calculateSueldoLiquido({ ...inputParcial, sueldoBruto: 0 });
  if (result.liquido >= objetivo) return result;
  let hi = Math.min(Number.MAX_SAFE_INTEGER, Math.max(1, Math.ceil(objetivo - result.liquido)));
  while (hi < Number.MAX_SAFE_INTEGER) {
    result = calculateSueldoLiquido({ ...inputParcial, sueldoBruto: hi });
    if (result.liquido >= objetivo) break;
    hi = Math.min(Number.MAX_SAFE_INTEGER, hi * 2);
  }

  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    result = calculateSueldoLiquido({ ...inputParcial, sueldoBruto: mid });
    const diff = result.liquido - objetivo;
    if (Math.abs(diff) <= precision) return result;
    if (diff > 0) hi = mid - 1;
    else lo = mid + 1;
  }
  return result;
}
