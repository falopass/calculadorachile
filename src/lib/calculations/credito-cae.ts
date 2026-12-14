// ============================================
// Cálculo de Crédito con Aval del Estado (CAE) Chile 2026 (v2.0)
// --------------------------------------------
// Base legal:
// - Ley 20.027 (crea el CAE, garantía estatal 90%, prepago >= 10% capital).
// - Ley 20.634 (fija tasa real UF + 2% anual y rebaja de cuota al 10% de la
//   renta bruta promedio de los últimos 12 meses, con subsidio estatal).
// - Cobranza fiscal TGR (tgr.cl) en caso de mora y ejecución de garantía.
// ============================================

import type { CalculatorResult } from '@/types/calculator';
import { CREDITO_CAE, UF } from '@/lib/values/constants';

export type ModoCreditoCAE =
  | 'futuro_estudiante'
  | 'deuda_vigente'
  | 'rebaja_tgr_prepago';

export interface HitoAmortizacionCAE {
  etiqueta: 'anio_1' | 'mitad' | 'final';
  titulo: string;
  cuotaNumero: number;
  anio: number;
  saldoRestanteUF: number;
  saldoRestanteCLP: number;
  capitalAmortizadoUF: number;
  capitalAmortizadoCLP: number;
  interesesAcumuladosUF: number;
  interesesAcumuladosCLP: number;
}

export interface RebajaDiezPctCAE {
  rentaBrutaPromedio12m: number;
  cuotaPactadaCLP: number;
  cuotaTope10PctCLP: number;
  cuotaEfectivaCLP: number;
  subsidioEstatalMensualCLP: number;
  subsidioEstatalSemestralCLP: number;
  subsidioEstatalAnualCLP: number;
  aplicaRebaja: boolean;
}

export interface PrepagoCAE {
  montoPrepagoCLP: number;
  montoPrepagoUF: number;
  prepagoMinimoLegalCLP: number;
  prepagoMinimoLegalUF: number;
  cumpleMinimoLegal: boolean;
  esPrepagoTotal: boolean;
  saldoPostPrepagoCLP: number;
  saldoPostPrepagoUF: number;
  nuevaCuotaMensualCLP: number;
  nuevaCuotaMensualUF: number;
  ahorroMensualCuotaCLP: number;
  ahorroInteresesTotalCLP: number;
  ahorroInteresesTotalUF: number;
}

export interface CreditoCAEInput {
  /**
   * Modo de simulación:
   * - 'futuro_estudiante' (default): estima crédito futuro por monto o arancel × años.
   * - 'deuda_vigente': cuota actual en UF/CLP y calendario resumido sobre saldo vigente.
   * - 'rebaja_tgr_prepago': rebaja al 10% de renta (Ley 20.634), prepago (>= 10% capital) y aviso TGR.
   */
  modo?: ModoCreditoCAE;
  /** Monto total del crédito o saldo vigente en CLP (opcional si se pasa arancelAnual+aniosCarrera o saldoVigenteUF). */
  montoCredito?: number;
  /** Arancel anual financiado con CAE en CLP (modo 'futuro_estudiante'). */
  arancelAnual?: number;
  /** Años de carrera financiados con CAE (modo 'futuro_estudiante'). */
  aniosCarrera?: number;
  /** Saldo vigente adeudado en UF (modos 'deuda_vigente' y 'rebaja_tgr_prepago'). */
  saldoVigenteUF?: number;
  /** Tasa anual real de referencia (legal 2% UF+2%, Ley 20.634). */
  tasaAnual?: number;
  /** Plazo en meses (en 'deuda_vigente' puede usarse `cuotasRestantes`). */
  plazoMeses?: number;
  /** Cuotas mensuales restantes (alias prioritario en 'deuda_vigente' / 'rebaja_tgr_prepago'). */
  cuotasRestantes?: number;
  tieneGarantiaEstatal?: boolean;
  /**
   * Meses de gracia antes de la 1.ª cuota (típico: ~18 m post-egreso).
   * Solo afecta el calendario estimado.
   */
  mesesGracia?: number;
  /**
   * Ingreso bruto mensual opcional: estima cuota como % del ingreso
   * (referencia educativa al tope 10% Ley 20.634 / Ingresa).
   */
  ingresoMensualBruto?: number;
  /**
   * Renta bruta promedio mensual de los últimos 12 meses (Ley 20.634).
   * Usada en modo 'rebaja_tgr_prepago'; si se omite, recurre a `ingresoMensualBruto`.
   */
  rentaBrutaPromedio12m?: number;
  /** Monto a prepagar en CLP (modo 'rebaja_tgr_prepago'; mínimo legal 10% del capital para prepago parcial). */
  montoPrepago?: number;
  /** Monto a prepagar en UF (si se entrega > 0, se convierte a CLP con `valorUF`). */
  prepagoUF?: number;
  valorUF?: number;
}

export interface CreditoCAEResult {
  modo: ModoCreditoCAE;
  montoCredito: number;
  saldoUF: number;
  arancelAnual: number;
  aniosCarrera: number;
  tasaAnual: number;
  plazoMeses: number;
  plazoAnios: number;
  dividendoMensual: number;
  dividendoUF: number;
  dividendoAnual: number;
  totalIntereses: number;
  totalInteresesUF: number;
  totalPago: number;
  totalPagoUF: number;
  costoCredito: number;
  pctIntereses: number;
  montoGarantiaEstatal: number;
  mesesGracia: number;
  mesPrimeraCuota: number;
  valorUF: number;
  ingresoMensualBruto: number;
  /** Cuota estimada / ingreso × 100 (0 si no hay ingreso). */
  cuotaSobreIngresoPct: number;
  /** Tope referencial 10% del ingreso (si se ingresó ingreso). */
  topeDiezPctIngreso: number;
  /** Cuánto excedería la cuota PMT sobre el 10% (0 si no aplica). */
  excesoSobreTopeIngreso: number;
  /** Calendario resumido de amortización (año 1, mitad del plazo y final). */
  calendarioResumido: HitoAmortizacionCAE[];
  /** Cálculo de rebaja de cuota al 10% de la renta (Ley 20.634). */
  rebajaDiezPct: RebajaDiezPctCAE;
  /** Simulación de prepago parcial/total (Ley 20.027, mínimo 10% del capital). */
  prepago: PrepagoCAE;
  aviso: string;
  avisoCobranza: string;
}

const TASA_CAE_LEGAL = CREDITO_CAE.tasa_anual_legal;
const GARANTIA_ESTATAL_PCT = CREDITO_CAE.garantia_estatal / 100;
const TOPE_INGRESO_PCT = 10;
const PREPAGO_MINIMO_PCT = 10;

const AVISO_SIMULACION =
  'Simulación educativa de cuota CAE (amortización francesa en UF, tasa real fija UF + 2% anual según Ley 20.027 y Ley 20.634). No es estado de cuenta Ingresa ni FES. Confirma saldo y reglas de pago en ingresa.cl.';

const AVISO_COBRANZA =
  'Derivación a TGR por mora: si acumulas cuotas impagas y el banco hace efectiva la garantía estatal del 90%, la deuda pasa a la Tesorería General de la República (TGR), que puede retener devoluciones de renta, ofrecer convenios o iniciar cobro judicial/embargos. Revisa tgr.cl/cae. Esto no simula embargos.';

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}

function calcularPMT(monto: number, tasaMensual: number, plazoMeses: number): number {
  if (monto <= 0) return 0;
  if (tasaMensual === 0) return monto / plazoMeses;
  return (monto * tasaMensual) / -Math.expm1(-plazoMeses * Math.log1p(tasaMensual));
}

function construirCalendarioResumido(
  saldoInicialUF: number,
  tasaMensual: number,
  plazoMeses: number,
  cuotaUF: number,
  uf: number,
): HitoAmortizacionCAE[] {
  if (saldoInicialUF <= 0 || plazoMeses <= 0) return [];

  const cuotaAnio1 = Math.min(12, plazoMeses);
  const cuotaMitad = Math.max(1, Math.ceil(plazoMeses / 2));
  const cuotaFinal = plazoMeses;

  const hitos: HitoAmortizacionCAE[] = [];
  let saldo = saldoInicialUF;
  let interesesAcum = 0;
  let capitalAcum = 0;

  for (let k = 1; k <= plazoMeses; k++) {
    const interesMes = saldo * tasaMensual;
    const amortMes = k === plazoMeses ? saldo : Math.min(saldo, Math.max(0, cuotaUF - interesMes));
    saldo = Math.max(0, saldo - amortMes);
    interesesAcum += interesMes;
    capitalAcum += amortMes;

    const pushHito = (etiqueta: HitoAmortizacionCAE['etiqueta'], titulo: string) => {
      hitos.push({
        etiqueta,
        titulo,
        cuotaNumero: k,
        anio: Math.ceil(k / 12),
        saldoRestanteUF: round2(saldo),
        saldoRestanteCLP: Math.round(saldo * uf),
        capitalAmortizadoUF: round2(capitalAcum),
        capitalAmortizadoCLP: Math.round(capitalAcum * uf),
        interesesAcumuladosUF: round2(interesesAcum),
        interesesAcumuladosCLP: Math.round(interesesAcum * uf),
      });
    };

    if (k === cuotaAnio1) {
      pushHito('anio_1', `Año 1 (cuota ${k})`);
    }
    if (k === cuotaMitad && cuotaMitad !== cuotaAnio1 && cuotaMitad !== cuotaFinal) {
      pushHito('mitad', `Mitad del plazo (cuota ${k})`);
    }
    if (k === cuotaFinal && cuotaFinal !== cuotaAnio1) {
      pushHito('final', `Final del plazo (cuota ${k})`);
    }
  }

  return hitos;
}

/**
 * Estima dividendo CAE con amortización francesa a tasa real fija (UF + 2% anual).
 * Soporta 3 modos:
 * 1. `futuro_estudiante`: arancel × años de carrera o monto total del crédito.
 * 2. `deuda_vigente`: cuota mensual en UF/CLP sobre saldo vigente + calendario resumido.
 * 3. `rebaja_tgr_prepago`: tope 10% renta bruta 12m (Ley 20.634), subsidio estatal,
 *    impacto de prepago parcial/total (>= 10% capital, Ley 20.027) y nota TGR.
 */
export function calculateCreditoCAE(input: CreditoCAEInput): CreditoCAEResult {
  const {
    modo = 'futuro_estudiante',
    montoCredito,
    arancelAnual = 0,
    aniosCarrera = 0,
    saldoVigenteUF,
    tasaAnual = TASA_CAE_LEGAL,
    plazoMeses = 180,
    cuotasRestantes,
    tieneGarantiaEstatal = true,
    mesesGracia = 0,
    ingresoMensualBruto = 0,
    rentaBrutaPromedio12m,
    montoPrepago = 0,
    prepagoUF,
    valorUF = UF.valor,
  } = input;

  const uf = valorUF > 0 ? valorUF : UF.valor;
  const arancelValido = Math.max(0, arancelAnual);
  const aniosValidos = Math.max(0, aniosCarrera);

  // Determinación del capital según modo (preservando 100% retrocompatibilidad).
  let montoValido = Math.max(0, montoCredito ?? 0);
  if (modo === 'futuro_estudiante' && arancelValido > 0 && aniosValidos > 0) {
    montoValido = arancelValido * aniosValidos;
  } else if (
    (modo === 'deuda_vigente' || modo === 'rebaja_tgr_prepago') &&
    saldoVigenteUF !== undefined &&
    saldoVigenteUF > 0
  ) {
    montoValido = saldoVigenteUF * uf;
  }

  const saldoUF =
    (modo === 'deuda_vigente' || modo === 'rebaja_tgr_prepago') &&
    saldoVigenteUF !== undefined &&
    saldoVigenteUF > 0
      ? saldoVigenteUF
      : uf > 0
        ? montoValido / uf
        : 0;

  const tasaValida = Math.max(0, Math.min(100, tasaAnual));
  const plazoFuente =
    (modo === 'deuda_vigente' || modo === 'rebaja_tgr_prepago') &&
    cuotasRestantes !== undefined &&
    cuotasRestantes > 0
      ? cuotasRestantes
      : plazoMeses;
  if (!Number.isFinite(plazoFuente) || plazoFuente > 240) {
    throw new Error('El plazo de la simulación no puede superar 240 meses.');
  }
  const plazoValido = Math.max(1, Math.round(plazoFuente));
  const gracia = modo === 'futuro_estudiante' ? Math.max(0, Math.round(mesesGracia)) : 0;

  const rentaBase =
    rentaBrutaPromedio12m !== undefined && rentaBrutaPromedio12m > 0
      ? rentaBrutaPromedio12m
      : ingresoMensualBruto;
  const ingreso = Math.max(0, rentaBase);

  const tasaMensual = tasaValida / 100 / 12;
  const dividendoMensual = calcularPMT(montoValido, tasaMensual, plazoValido);
  const dividendoUFRaw = calcularPMT(saldoUF, tasaMensual, plazoValido);

  const totalPago = dividendoMensual * plazoValido;
  const totalIntereses = Math.max(0, totalPago - montoValido);
  const totalPagoUF = dividendoUFRaw * plazoValido;
  const totalInteresesUF = Math.max(0, totalPagoUF - saldoUF);

  const costoCredito =
    montoValido > 0 ? round2(totalPago / montoValido) : 0;
  const pctIntereses =
    montoValido > 0 ? Math.round((totalIntereses / montoValido) * 1000) / 10 : 0;
  const montoGarantiaEstatal = tieneGarantiaEstatal
    ? montoValido * GARANTIA_ESTATAL_PCT
    : 0;

  const dividendoMensualRound = Math.round(dividendoMensual);
  const dividendoUF = uf > 0 ? dividendoMensual / uf : 0;
  const dividendoAnual = dividendoMensualRound * 12;

  const topeDiezPctIngreso = ingreso > 0 ? ingreso * (TOPE_INGRESO_PCT / 100) : 0;
  const topeDiezPctRound = Math.round(topeDiezPctIngreso);
  const cuotaSobreIngresoPct =
    ingreso > 0 ? Math.round((dividendoMensual / ingreso) * 1000) / 10 : 0;
  const excesoSobreTopeIngreso =
    ingreso > 0 && dividendoMensual > topeDiezPctIngreso
      ? Math.round(dividendoMensual - topeDiezPctIngreso)
      : 0;

  // Rebaja al 10% de la renta bruta promedio últimos 12 meses (Ley 20.634)
  const aplicaRebaja = ingreso > 0 && dividendoMensual > topeDiezPctIngreso;
  const cuotaEfectivaCLP =
    ingreso > 0 ? Math.min(dividendoMensualRound, topeDiezPctRound) : dividendoMensualRound;
  const subsidioEstatalMensualCLP = aplicaRebaja
    ? Math.max(0, dividendoMensualRound - topeDiezPctRound)
    : 0;

  const rebajaDiezPct: RebajaDiezPctCAE = {
    rentaBrutaPromedio12m: Math.round(ingreso),
    cuotaPactadaCLP: dividendoMensualRound,
    cuotaTope10PctCLP: topeDiezPctRound,
    cuotaEfectivaCLP,
    subsidioEstatalMensualCLP,
    subsidioEstatalSemestralCLP: subsidioEstatalMensualCLP * 6,
    subsidioEstatalAnualCLP: subsidioEstatalMensualCLP * 12,
    aplicaRebaja,
  };

  // Prepago parcial/total (Ley 20.027: mínimo 10% del capital adeudado)
  const prepagoCLPRaw =
    prepagoUF !== undefined && prepagoUF > 0
      ? prepagoUF * uf
      : Math.max(0, montoPrepago);
  const prepagoEfectivoCLP = Math.min(montoValido, Math.max(0, prepagoCLPRaw));
  const prepagoEfectivoUF = uf > 0 ? prepagoEfectivoCLP / uf : 0;
  const prepagoMinimoLegalCLP = Math.round(montoValido * (PREPAGO_MINIMO_PCT / 100));
  const prepagoMinimoLegalUF = round3(saldoUF * (PREPAGO_MINIMO_PCT / 100));
  const esPrepagoTotal = montoValido > 0 && prepagoCLPRaw >= montoValido;
  const cumpleMinimoLegal =
    prepagoEfectivoCLP > 0 &&
    (esPrepagoTotal || prepagoEfectivoCLP >= prepagoMinimoLegalCLP);

  const saldoPostPrepagoCLP = Math.max(0, montoValido - prepagoEfectivoCLP);
  const saldoPostPrepagoUF = uf > 0 ? saldoPostPrepagoCLP / uf : 0;
  const nuevaCuotaRawCLP =
    saldoPostPrepagoCLP > 0
      ? calcularPMT(saldoPostPrepagoCLP, tasaMensual, plazoValido)
      : 0;
  const nuevaCuotaMensualCLP = Math.round(nuevaCuotaRawCLP);
  const nuevaCuotaMensualUF = uf > 0 ? round3(nuevaCuotaRawCLP / uf) : 0;
  const ahorroMensualCuotaCLP =
    prepagoEfectivoCLP > 0
      ? Math.max(0, dividendoMensualRound - nuevaCuotaMensualCLP)
      : 0;
  const nuevoTotalInteresesCLP =
    saldoPostPrepagoCLP > 0
      ? Math.max(0, nuevaCuotaRawCLP * plazoValido - saldoPostPrepagoCLP)
      : 0;
  const ahorroInteresesTotalCLP =
    prepagoEfectivoCLP > 0
      ? Math.max(0, Math.round(totalIntereses - nuevoTotalInteresesCLP))
      : 0;
  const ahorroInteresesTotalUF = uf > 0 ? round2(ahorroInteresesTotalCLP / uf) : 0;

  const prepago: PrepagoCAE = {
    montoPrepagoCLP: Math.round(prepagoEfectivoCLP),
    montoPrepagoUF: round2(prepagoEfectivoUF),
    prepagoMinimoLegalCLP,
    prepagoMinimoLegalUF,
    cumpleMinimoLegal,
    esPrepagoTotal,
    saldoPostPrepagoCLP: Math.round(saldoPostPrepagoCLP),
    saldoPostPrepagoUF: round2(saldoPostPrepagoUF),
    nuevaCuotaMensualCLP,
    nuevaCuotaMensualUF,
    ahorroMensualCuotaCLP,
    ahorroInteresesTotalCLP,
    ahorroInteresesTotalUF,
  };

  const calendarioResumido = construirCalendarioResumido(
    saldoUF,
    tasaMensual,
    plazoValido,
    dividendoUFRaw,
    uf,
  );

  return {
    modo,
    montoCredito: Math.round(montoValido),
    saldoUF: round2(saldoUF),
    arancelAnual: Math.round(arancelValido),
    aniosCarrera: aniosValidos,
    tasaAnual: tasaValida,
    plazoMeses: plazoValido,
    plazoAnios: Math.round((plazoValido / 12) * 10) / 10,
    dividendoMensual: dividendoMensualRound,
    dividendoUF: round3(dividendoUF),
    dividendoAnual,
    totalIntereses: Math.round(totalIntereses),
    totalInteresesUF: round2(totalInteresesUF),
    totalPago: Math.round(totalPago),
    totalPagoUF: round2(totalPagoUF),
    costoCredito,
    pctIntereses,
    montoGarantiaEstatal: Math.round(montoGarantiaEstatal),
    mesesGracia: gracia,
    mesPrimeraCuota: gracia + 1,
    valorUF: uf,
    ingresoMensualBruto: Math.round(ingreso),
    cuotaSobreIngresoPct,
    topeDiezPctIngreso: topeDiezPctRound,
    excesoSobreTopeIngreso,
    calendarioResumido,
    rebajaDiezPct,
    prepago,
    aviso: AVISO_SIMULACION,
    avisoCobranza: AVISO_COBRANZA,
  };
}

export function creditoCAEToResults(result: CreditoCAEResult): CalculatorResult[] {
  if (result.modo === 'deuda_vigente') {
    const results: CalculatorResult[] = [
      {
        label: 'Cuota mensual vigente (CLP)',
        value: result.dividendoMensual,
        format: 'CLP',
        highlight: true,
      },
      {
        label: 'Cuota mensual vigente (UF)',
        value: result.dividendoUF,
        format: 'UF',
        highlight: true,
      },
      {
        label: 'Saldo vigente (UF)',
        value: result.saldoUF,
        format: 'UF',
      },
      {
        label: 'Saldo vigente equivalente (CLP)',
        value: result.montoCredito,
        format: 'CLP',
      },
      {
        label: 'Cuotas restantes',
        value: result.plazoMeses,
        format: 'number',
      },
      {
        label: 'Total restante a pagar (CLP)',
        value: result.totalPago,
        format: 'CLP',
      },
      {
        label: 'Intereses totales restantes (CLP)',
        value: result.totalIntereses,
        format: 'CLP',
      },
      {
        label: 'Intereses totales restantes (UF)',
        value: result.totalInteresesUF,
        format: 'UF',
      },
    ];

    for (const hito of result.calendarioResumido) {
      results.push({
        label: `Calendario · ${hito.titulo} — saldo restante`,
        value: hito.saldoRestanteUF,
        format: 'UF',
        note: {
          text: `Equivale aprox. a $${hito.saldoRestanteCLP.toLocaleString('es-CL')} · Intereses acumulados: ${hito.interesesAcumuladosUF.toLocaleString('es-CL')} UF ($${hito.interesesAcumuladosCLP.toLocaleString('es-CL')}).`,
        },
      });
    }

    results.push({
      label: 'Tasa real anual aplicada (UF + %)',
      value: result.tasaAnual,
      format: 'percentage',
    });
    results.push({
      label: 'UF usada en la simulación',
      value: result.valorUF,
      format: 'CLP',
    });

    return results;
  }

  if (result.modo === 'rebaja_tgr_prepago') {
    const results: CalculatorResult[] = [
      {
        label: 'Cuota pactada sin rebaja (PMT)',
        value: result.dividendoMensual,
        format: 'CLP',
      },
      {
        label: 'Cuota pactada en UF',
        value: result.dividendoUF,
        format: 'UF',
      },
    ];

    if (result.rebajaDiezPct.rentaBrutaPromedio12m > 0) {
      results.push(
        {
          label: 'Cuota con rebaja 10% renta (Ley 20.634)',
          value: result.rebajaDiezPct.cuotaEfectivaCLP,
          format: 'CLP',
          highlight: true,
          note: {
            text: result.rebajaDiezPct.aplicaRebaja
              ? 'Postulación semestral en ingresa.cl (requiere estar al día). El subsidio estatal no se devuelve.'
              : 'Tu cuota pactada ya es igual o inferior al 10% de tu renta bruta promedio de los últimos 12 meses.',
            source: {
              name: 'Comisión Ingresa — Rebaja al 10%',
              url: 'https://portal.ingresa.cl/como-pagar/beneficios-para-pagar/rebaja-de-cuotas-al-10-de-la-renta/',
            },
          },
        },
        {
          label: 'Subsidio estatal mensual (Fisco)',
          value: result.rebajaDiezPct.subsidioEstatalMensualCLP,
          format: 'CLP',
          highlight: result.rebajaDiezPct.aplicaRebaja,
        },
        {
          label: 'Subsidio estatal semestral (×6 meses)',
          value: result.rebajaDiezPct.subsidioEstatalSemestralCLP,
          format: 'CLP',
        },
      );
    }

    results.push({
      label: 'Prepago parcial mínimo legal (10% del capital)',
      value: result.prepago.prepagoMinimoLegalCLP,
      format: 'CLP',
    });

    if (result.prepago.montoPrepagoCLP > 0) {
      results.push(
        {
          label: result.prepago.esPrepagoTotal
            ? 'Prepago total simulado'
            : 'Prepago parcial simulado',
          value: result.prepago.montoPrepagoCLP,
          format: 'CLP',
          note: result.prepago.cumpleMinimoLegal
            ? undefined
            : {
                text: 'Ley 20.027 exige que un prepago parcial sea al menos el 10% del capital adeudado.',
              },
        },
        {
          label: 'Saldo restante tras prepago (CLP)',
          value: result.prepago.saldoPostPrepagoCLP,
          format: 'CLP',
        },
        {
          label: 'Nueva cuota mensual tras prepago',
          value: result.prepago.nuevaCuotaMensualCLP,
          format: 'CLP',
          highlight: true,
        },
        {
          label: 'Ahorro mensual en cuota',
          value: result.prepago.ahorroMensualCuotaCLP,
          format: 'CLP',
        },
        {
          label: 'Ahorro estimado en intereses totales',
          value: result.prepago.ahorroInteresesTotalCLP,
          format: 'CLP',
        },
      );
    }

    results.push({
      label: 'Aviso derivación a TGR por mora',
      value: 0,
      format: 'text',
      advisory: true,
      textValue: result.avisoCobranza,
      note: {
        text: 'En caso de mora y ejecución de la garantía estatal, revisa convenios y estado de deuda fiscal en ',
        linkText: 'tgr.cl/cae',
        href: 'https://portal-ayuda.tgr.cl/ayuda/convenios-particulares/crear-convenio-de-pago-para-el-credito-de-educacion-superior-con-aval-del-estado-cae',
        textAfter: '.',
      },
    });

    return results;
  }

  // Modo 'futuro_estudiante' (mantiene estructura 100% retrocompatible)
  const results: CalculatorResult[] = [
    {
      label: 'Dividendo mensual estimado (PMT)',
      value: result.dividendoMensual,
      format: 'CLP',
      highlight: true,
    },
    {
      label: 'Dividendo en UF (ref.)',
      value: result.dividendoUF,
      format: 'UF',
    },
    {
      label: 'Carga anual de cuotas (×12)',
      value: result.dividendoAnual,
      format: 'CLP',
    },
    {
      label: 'Total a pagar (solo período de cuotas)',
      value: result.totalPago,
      format: 'CLP',
      highlight: true,
    },
    {
      label: 'Total intereses',
      value: result.totalIntereses,
      format: 'CLP',
    },
    {
      label: 'Intereses / capital (%)',
      value: result.pctIntereses,
      format: 'percentage',
    },
    {
      label: 'Monto del crédito',
      value: result.montoCredito,
      format: 'CLP',
    },
    {
      label: `Garantía estatal mostrada (${CREDITO_CAE.garantia_estatal}%)`,
      value: result.montoGarantiaEstatal,
      format: 'CLP',
    },
    {
      label: 'Tasa anual (ref. legal 2%)',
      value: result.tasaAnual,
      format: 'percentage',
    },
    {
      label: 'Plazo (meses)',
      value: result.plazoMeses,
      format: 'number',
    },
    {
      label: 'Plazo (años)',
      value: result.plazoAnios,
      format: 'number',
    },
    {
      label: 'Meses de gracia (antes 1.ª cuota)',
      value: result.mesesGracia,
      format: 'number',
    },
    {
      label: 'N.º mes estimado 1.ª cuota',
      value: result.mesPrimeraCuota,
      format: 'number',
    },
    {
      label: 'UF usada en la simulación',
      value: result.valorUF,
      format: 'CLP',
    },
    {
      label: 'Costo del crédito (× capital)',
      value: result.costoCredito,
      format: 'number',
    },
  ];

  if (result.ingresoMensualBruto > 0) {
    results.push(
      {
        label: 'Ingreso bruto mensual (tu dato)',
        value: result.ingresoMensualBruto,
        format: 'CLP',
      },
      {
        label: 'Cuota PMT como % del ingreso',
        value: result.cuotaSobreIngresoPct,
        format: 'percentage',
        highlight: result.cuotaSobreIngresoPct > 10,
      },
      {
        label: 'Tope ref. 10% del ingreso (Ley 20.634)',
        value: result.topeDiezPctIngreso,
        format: 'CLP',
      },
    );
    if (result.excesoSobreTopeIngreso > 0) {
      results.push({
        label: 'Subsidio estatal mensual estimado (exceso sobre 10%)',
        value: result.excesoSobreTopeIngreso,
        format: 'CLP',
      });
    }
  }

  return results;
}
