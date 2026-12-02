// ============================================
// Presupuesto de telepeaje TAG, bandas horarias y tránsitos sin TAG
// ============================================

import { UTM } from '@/lib/values/constants';
import type { CalculatorResult } from '@/types/calculator';

export const FUENTE_MOP_TAG = 'https://concesiones.mop.gob.cl/peajes-y-porticos/';
export const FUENTE_PASASTE_SIN_TAG = 'https://www.pasastesintag.cl/';
export const FUENTE_LEY_TRANSITO_ART_114 = 'https://www.bcn.cl/leychile/navegar?idNorma=1007469';

/**
 * Factores de banda horaria de contratos urbanos MOP (Costanera Norte,
 * Autopista Central, Vespucio Norte y Vespucio Sur):
 * TBFP (normal) = 1x, TBP (punta) = 2x, TS (saturación) = 3x.
 */
export const FACTOR_BANDA_HORARIA_TAG = {
  normal: 1,
  punta: 2,
  saturacion: 3,
} as const;

/**
 * Desde el 1 de julio de 2025, el Pago Tardío de Transacciones (PTT) reemplazó
 * al Pase Diario Único Interoperable en autopistas urbanas: se calcula como la
 * suma de las tarifas de los pórticos transitados en un día calendario × 2,00,
 * pagable entre el día 11 y el día 30 corrido en pasastesintag.cl.
 */
export const FACTOR_PTT_SIN_TAG_URBANO = 2;
export const PLAZO_REGULARIZACION_SIN_TAG_DIAS = { desdeDia: 11, hastaDia: 30 } as const;

/**
 * Art. 114 y Art. 200 N° 7 de la Ley de Tránsito (DFL N° 1 / Ley 18.290):
 * infracción grave sancionada con multa de 1 UTM; si hay dos o más
 * contravenciones en un mismo día calendario se considera solo la primera.
 */
export const MULTA_SIN_TAG_ART_114_UTM = 1;

export type ModalidadTag = 'con_tag' | 'sin_tag_ptt' | 'sin_tag_sin_regularizar';
export type BandaHorariaTag = keyof typeof FACTOR_BANDA_HORARIA_TAG;

export interface CostoTagInput {
  /** Tarifa vigente del pórtico/peaje consultado (base fuera de punta si se aplica bandaHoraria). */
  tarifaPorPaso: number;
  pasadasMes: number;
  cargoFijoMensual?: number;
  otrosCargosMensuales?: number;
  /** Modalidad de circulación: con TAG (por defecto), sin TAG regularizado vía PTT o sin regularizar (>30 días). */
  modalidad?: ModalidadTag;
  /** Banda horaria MOP urbana aplicada sobre la tarifa base ('normal' 1x por defecto, 'punta' 2x, 'saturacion' 3x). */
  bandaHoraria?: BandaHorariaTag;
  /** Factor de recargo PTT personalizado en modalidad 'sin_tag_ptt' (por defecto 2,0 de autopistas urbanas). */
  factorSinTag?: number;
  /** Días calendario con tránsitos sin regularizar (>30 días) para estimar multas Art. 114 (1 UTM/día; por defecto 1). */
  diasSinRegularizar?: number;
  /** Valor de la UTM en CLP (si se omite, usa la UTM del snapshot vigente). */
  valorUTM?: number;
}

export interface CostoTagResult {
  tarifaPorPaso: number;
  pasadasMes: number;
  costoVariableMensual: number;
  cargoFijoMensual: number;
  otrosCargosMensuales: number;
  costoMensual: number;
  costoAnual: number;
  modalidad: ModalidadTag;
  bandaHoraria: BandaHorariaTag;
  factorBandaHoraria: number;
  factorSinTag: number;
  tarifaEfectivaPorPaso: number;
  recargoSinTagMensual: number;
  diasSinRegularizar: number;
  multaArt114UTM: number;
  multaArt114CLP: number;
  valorUTM: number;
}

/**
 * Proyecta el gasto de telepeaje desde la tarifa que el usuario obtiene del
 * tarifario de su concesionaria.
 * - En modalidad por defecto ('con_tag', banda 'normal'), multiplica tarifa × pasadas + cargos.
 * - Opcionalmente aplica factor horario MOP urbano (TBFP 1x / TBP 2x / TS 3x).
 * - En modalidad 'sin_tag_ptt', aplica Pago Tardío de Transacciones (factor 2,0 en
 *   autopistas urbanas dentro del plazo día 11 a día 30 en pasastesintag.cl).
 * - En modalidad 'sin_tag_sin_regularizar', estima la exposición a multa grave de
 *   1 UTM por día calendario (Art. 114 Ley de Tránsito), adicional a la deuda comercial Art. 42.
 */
export function calculateCostoTag(input: CostoTagInput): CostoTagResult {
  const tarifaPorPaso = Number.isFinite(input.tarifaPorPaso) ? Math.max(0, input.tarifaPorPaso) : 0;
  const pasadasMes = Number.isFinite(input.pasadasMes) ? Math.max(0, Math.round(input.pasadasMes)) : 0;
  const cargoFijoMensual = Number.isFinite(input.cargoFijoMensual)
    ? Math.max(0, input.cargoFijoMensual as number)
    : 0;
  const otrosCargosMensuales = Number.isFinite(input.otrosCargosMensuales)
    ? Math.max(0, input.otrosCargosMensuales as number)
    : 0;

  const modalidad: ModalidadTag =
    input.modalidad === 'sin_tag_ptt' || input.modalidad === 'sin_tag_sin_regularizar'
      ? input.modalidad
      : 'con_tag';
  const bandaHoraria: BandaHorariaTag =
    input.bandaHoraria === 'punta' || input.bandaHoraria === 'saturacion'
      ? input.bandaHoraria
      : 'normal';

  const factorBandaHoraria = FACTOR_BANDA_HORARIA_TAG[bandaHoraria];
  const valorUTM =
    input.valorUTM !== undefined && Number.isFinite(input.valorUTM) && input.valorUTM > 0
      ? input.valorUTM
      : UTM.valor;

  const tarifaConBanda = tarifaPorPaso * factorBandaHoraria;
  const factorSinTag =
    modalidad === 'sin_tag_ptt'
      ? input.factorSinTag !== undefined &&
        Number.isFinite(input.factorSinTag) &&
        input.factorSinTag > 0
        ? input.factorSinTag
        : FACTOR_PTT_SIN_TAG_URBANO
      : 1;

  const tarifaEfectiva = tarifaConBanda * factorSinTag;
  const costoBaseConBanda = tarifaConBanda * pasadasMes;
  const costoVariableExacto = tarifaEfectiva * pasadasMes;
  const recargoSinTagMensual =
    modalidad === 'sin_tag_ptt' ? Math.max(0, Math.round(costoVariableExacto - costoBaseConBanda)) : 0;

  const diasSinRegularizar =
    modalidad === 'sin_tag_sin_regularizar'
      ? Math.max(1, Math.round(input.diasSinRegularizar ?? 1))
      : 0;

  // En 'sin_tag_ptt' se informa 1 UTM como multa referencial preventiva si vence el plazo de 30 días.
  const multaArt114UTM =
    modalidad === 'sin_tag_sin_regularizar'
      ? diasSinRegularizar * MULTA_SIN_TAG_ART_114_UTM
      : modalidad === 'sin_tag_ptt'
        ? MULTA_SIN_TAG_ART_114_UTM
        : 0;
  const multaArt114CLP = Math.round(multaArt114UTM * valorUTM);

  const costoVariableMensual = Math.round(costoVariableExacto);
  const cargoFijoRedondeado = Math.round(cargoFijoMensual);
  const otrosCargosRedondeados = Math.round(otrosCargosMensuales);
  const costoMensualRaw =
    costoVariableExacto +
    cargoFijoMensual +
    otrosCargosMensuales +
    (modalidad === 'sin_tag_sin_regularizar' ? multaArt114CLP : 0);
  const costoMensual = Math.round(costoMensualRaw);

  return {
    tarifaPorPaso: Math.round(tarifaPorPaso),
    pasadasMes,
    costoVariableMensual,
    cargoFijoMensual: cargoFijoRedondeado,
    otrosCargosMensuales: otrosCargosRedondeados,
    costoMensual,
    costoAnual: costoMensual * 12,
    modalidad,
    bandaHoraria,
    factorBandaHoraria,
    factorSinTag,
    tarifaEfectivaPorPaso: Math.round(tarifaEfectiva),
    recargoSinTagMensual,
    diasSinRegularizar,
    multaArt114UTM,
    multaArt114CLP,
    valorUTM,
  };
}

const BANDA_LABEL: Record<BandaHorariaTag, string> = {
  normal: 'Tarifa Base Fuera de Punta (1×)',
  punta: 'Tarifa Base Punta (2×)',
  saturacion: 'Tarifa de Saturación (3×)',
};

export function costoTagToResults(result: CostoTagResult): CalculatorResult[] {
  const cargosAdicionales = result.cargoFijoMensual + result.otrosCargosMensuales;

  if (result.modalidad === 'sin_tag_ptt') {
    return [
      {
        label: 'Total a regularizar sin TAG (Pago Tardío PTT)',
        value: result.costoMensual,
        format: 'CLP',
        highlight: true,
        note: {
          text: `Desde el 1 de julio de 2025 el Pago Tardío de Transacciones (PTT) reemplazó al Pase Diario Único Interoperable en autopistas urbanas: aplica factor ${result.factorSinTag.toLocaleString('es-CL')} sobre la tarifa de los pórticos transitados y se regulariza entre el día ${PLAZO_REGULARIZACION_SIN_TAG_DIAS.desdeDia} y el día ${PLAZO_REGULARIZACION_SIN_TAG_DIAS.hastaDia} corrido en pasastesintag.cl. En autopistas interurbanas free flow el recargo puede variar según concesión.`,
          source: { name: 'Pasaste sin TAG (MOP / Concesionarias)', url: FUENTE_PASASTE_SIN_TAG },
        },
      },
      {
        label: 'Recargo por transitar sin TAG',
        value: result.recargoSinTagMensual,
        format: 'CLP',
      },
      {
        label: 'Tarifa efectiva por pasada (con PTT)',
        value: result.tarifaEfectivaPorPaso,
        format: 'CLP',
      },
      { label: 'Pasadas contabilizadas', value: result.pasadasMes, format: 'number' },
      {
        label: 'Multa de referencia si vences los 30 días (1 UTM/día)',
        value: result.multaArt114CLP,
        format: 'CLP',
        note: {
          text: 'Si no regularizas dentro de 30 días, el Art. 114 de la Ley de Tránsito (DFL N° 1) establece multa grave de 1 UTM (solo se considera la primera infracción en un mismo día calendario), adicional al cobro comercial de la concesionaria (Art. 42 Ley de Concesiones).',
          source: { name: 'BCN — Ley de Tránsito (Art. 114)', url: FUENTE_LEY_TRANSITO_ART_114 },
        },
      },
      ...(cargosAdicionales > 0
        ? [{ label: 'Cargos adicionales', value: cargosAdicionales, format: 'CLP' as const }]
        : []),
    ];
  }

  if (result.modalidad === 'sin_tag_sin_regularizar') {
    return [
      {
        label: 'Estimación total (peajes base + multa Art. 114)',
        value: result.costoMensual,
        format: 'CLP',
        highlight: true,
        note: {
          text: 'Incluye peajes base más la multa fiscal del Art. 114 (1 UTM por día calendario infractor). No incluye intereses, cobranza ni el recargo comercial del Art. 42 de la Ley de Concesiones, que depende de cada concesionaria.',
          source: { name: 'BCN — Ley de Tránsito (Art. 114)', url: FUENTE_LEY_TRANSITO_ART_114 },
        },
      },
      {
        label: `Multa Ley de Tránsito Art. 114 (${result.diasSinRegularizar} ${result.diasSinRegularizar === 1 ? 'día' : 'días'})`,
        value: result.multaArt114CLP,
        format: 'CLP',
      },
      {
        label: 'Multa estimada en UTM',
        value: result.multaArt114UTM,
        format: 'UTM',
      },
      {
        label: 'Peajes base (sin recargo Art. 42 concesionaria)',
        value: result.costoVariableMensual,
        format: 'CLP',
        note: {
          text: `Recuerda que el plazo para regularizar sin multa en pasastesintag.cl es entre el día ${PLAZO_REGULARIZACION_SIN_TAG_DIAS.desdeDia} y el día ${PLAZO_REGULARIZACION_SIN_TAG_DIAS.hastaDia} corrido desde el tránsito.`,
          source: { name: 'Pasaste sin TAG (MOP / Concesionarias)', url: FUENTE_PASASTE_SIN_TAG },
        },
      },
      { label: 'Pasadas contabilizadas', value: result.pasadasMes, format: 'number' },
      ...(cargosAdicionales > 0
        ? [{ label: 'Cargos adicionales', value: cargosAdicionales, format: 'CLP' as const }]
        : []),
    ];
  }

  const bandaNote =
    result.bandaHoraria !== 'normal'
      ? {
          text: `Banda aplicada: ${BANDA_LABEL[result.bandaHoraria]} sobre la tarifa base ingresada, siguiendo el esquema TBFP/TBP/TS de autopistas urbanas MOP. Si ya ingresaste el monto exacto de horario punta o saturación de tu tarifario, selecciona banda Normal (1×).`,
          source: { name: 'MOP — Peajes y pórticos 2026', url: FUENTE_MOP_TAG },
        }
      : undefined;

  return [
    { label: 'Presupuesto mensual', value: result.costoMensual, format: 'CLP', highlight: true },
    { label: 'Proyección anual', value: result.costoAnual, format: 'CLP' },
    { label: 'Costo variable del mes', value: result.costoVariableMensual, format: 'CLP' },
    {
      label:
        result.bandaHoraria === 'normal'
          ? 'Tarifa ingresada por pasada'
          : 'Tarifa aplicada por pasada',
      value: result.tarifaEfectivaPorPaso,
      format: 'CLP',
      ...(bandaNote ? { note: bandaNote } : {}),
    },
    { label: 'Pasadas al mes', value: result.pasadasMes, format: 'number' },
    { label: 'Cargos mensuales adicionales', value: cargosAdicionales, format: 'CLP' },
  ];
}
