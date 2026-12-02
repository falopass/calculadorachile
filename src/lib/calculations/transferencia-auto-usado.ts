// ============================================
// Calculadora de Transferencia de Auto Usado (Chile 2026)
// Impuesto municipal 1,5% (DL 3.063 / D.S. 2.385 art. 41 N° 7)
// sobre el mayor valor entre precio de compraventa y tasación fiscal SII,
// más aranceles oficiales del Registro Civil (D.E. N° 690/2026)
// y costo de contrato / notaría / plataforma digital.
// ============================================

import type { CalculatorResult } from '@/types/calculator';

/** Tasa legal del impuesto municipal a la transferencia de vehículos usados (D.S. 2.385 / DL 3.063 art. 41 N° 7). */
export const IMPUESTO_TRANSFERENCIA_PCT = 1.5;

/**
 * Arancel oficial de inscripción de transferencia de vehículos usados en el
 * Registro de Vehículos Motorizados (SRCeI), incluyendo el correspondiente certificado.
 * Fuente: Decreto Exento N° 690 (Ministerio de Justicia y DD.HH.), Diario Oficial
 * 25-03-2026 (CVE 2782656), vigente desde el 1 de abril de 2026 (antes $36.030).
 */
export const ARANCEL_INSCRIPCION_RVM_2026 = 39_240;

/**
 * Arancel oficial de certificación y autorización de la declaración consensual ante
 * Oficial Civil del SRCeI (Decreto Exento N° 690, D.O. 25-03-2026; antes $8.820).
 */
export const ARANCEL_DECLARACION_CONSENSUAL_2026 = 9_610;

/**
 * Arancel oficial de certificados del Registro de Vehículos Motorizados (ej. CAV).
 * Fuente: Decreto Exento N° 690, D.O. 25-03-2026 (antes $1.430). Referencia informativa.
 */
export const ARANCEL_CAV_2026 = 1_560;

export const FUENTE_DL_3063 =
  'https://www.bcn.cl/leychile/navegar?idNorma=18967';
export const FUENTE_DE_690_2026 =
  'https://www.diariooficial.interior.gob.cl/publicaciones/2026/03/25/44409/01/2782656.pdf';
export const FUENTE_CHILEATIENDE_TRANSFERENCIA =
  'https://www.chileatiende.gob.cl/fichas/3343-transferencia-de-dominio-de-vehiculos-motorizados-ante-un-oficial-civil';
export const FUENTE_SII_TASACION =
  'https://www.sii.cl/destacados/tasacion_vehiculos/2026/';

export type ModalidadTransferencia = 'registro_civil' | 'notaria' | 'digital';

export type CriterioBaseImponible =
  | 'precio_compraventa'
  | 'tasacion_fiscal'
  | 'iguales';

export interface TransferenciaAutoUsadoInput {
  /** Precio de compraventa pactado entre las partes en CLP. */
  precioCompraventa: number;
  /** Tasación fiscal vigente del vehículo según nómina SII en CLP. */
  tasacionFiscal: number;
  /**
   * Modalidad de formalización del contrato:
   * - `'registro_civil'`: declaración consensual ante Oficial Civil ($9.610 oficial si no se sobrescribe).
   * - `'notaria'`: compraventa privada autorizada ante notario (tarifa ingresada por el usuario).
   * - `'digital'`: transferencia en línea mediante plataforma / firma electrónica (tarifa ingresada por el usuario).
   */
  modalidad?: ModalidadTransferencia;
  /**
   * Arancel de inscripción en el Registro de Vehículos Motorizados en CLP.
   * Editable; por defecto aplica el valor oficial vigente ($39.240, D.E. 690/2026).
   */
  arancelInscripcion?: number;
  /**
   * Arancel de contrato / autorización de firmas (Oficial Civil, notaría o servicio digital) en CLP.
   * Si se omite en `'registro_civil'`, usa $9.610 (D.E. 690/2026). En `'notaria'` o `'digital'`,
   * usa 0 cuando no se ingresa valor (tarifas comerciales variables según proveedor).
   */
  costoContrato?: number;
}

export interface TransferenciaAutoUsadoResult {
  precioCompraventa: number;
  tasacionFiscal: number;
  /** Base imponible sobre la cual se calcula el 1,5%: el mayor entre precio y tasación fiscal SII. */
  baseImponible: number;
  criterioBaseImponible: CriterioBaseImponible;
  /** Tasa legal del impuesto municipal (1,5%). */
  tasaImpuestoPct: number;
  /** Impuesto municipal de transferencia (1,5% × baseImponible), redondeado al peso. */
  impuestoTransferencia: number;
  /** Arancel de inscripción en el Registro de Vehículos Motorizados (SRCeI) en CLP. */
  arancelInscripcion: number;
  modalidad: ModalidadTransferencia;
  /** Arancel de declaración consensual, notaría o transferencia digital en CLP. */
  costoContrato: number;
  /** Total a pagar por la transferencia (`impuestoTransferencia + arancelInscripcion + costoContrato`). */
  totalAPagar: number;
  /** Porcentaje que representa el costo total de la transferencia respecto del precio de compraventa (%). */
  porcentajeSobrePrecio: number;
}

function safeNonNegativeInt(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.round(value)) : 0;
}

/**
 * Calcula el costo total de transferir un vehículo motorizado usado en Chile.
 *
 * Base legal y redondeo:
 * - Impuesto municipal de transferencia: 1,5% sobre el mayor valor entre el precio de
 *   compraventa y la tasación fiscal SII (D.S. N° 2.385/1996, texto refundido del DL N° 3.063,
 *   art. 41 N° 7 y art. 12 letra a)), redondeado al peso chileno (`Math.round`).
 * - Inscripción en el Registro de Vehículos Motorizados (SRCeI): $39.240 oficial vigente
 *   (Decreto Exento N° 690, D.O. 25-03-2026), editable por el usuario.
 * - Declaración consensual ante Oficial Civil: $9.610 oficial vigente (D.E. N° 690/2026).
 *   En modalidades de notaría o transferencia digital el arancel comercial es variable y debe
 *   ingresarlo el usuario.
 */
export function calculateTransferenciaAutoUsado(
  input: TransferenciaAutoUsadoInput,
): TransferenciaAutoUsadoResult {
  const precioCompraventa = safeNonNegativeInt(input.precioCompraventa);
  const tasacionFiscal = safeNonNegativeInt(input.tasacionFiscal);
  const modalidad: ModalidadTransferencia = input.modalidad ?? 'registro_civil';

  const baseImponible = Math.max(precioCompraventa, tasacionFiscal);
  const criterioBaseImponible: CriterioBaseImponible =
    precioCompraventa > tasacionFiscal
      ? 'precio_compraventa'
      : tasacionFiscal > precioCompraventa
        ? 'tasacion_fiscal'
        : 'iguales';

  const impuestoTransferencia = Math.round(
    baseImponible * (IMPUESTO_TRANSFERENCIA_PCT / 100),
  );

  const arancelInscripcion =
    input.arancelInscripcion !== undefined && Number.isFinite(input.arancelInscripcion)
      ? Math.max(0, Math.round(input.arancelInscripcion))
      : ARANCEL_INSCRIPCION_RVM_2026;

  const defaultCostoContrato =
    modalidad === 'registro_civil' ? ARANCEL_DECLARACION_CONSENSUAL_2026 : 0;
  const costoContrato =
    input.costoContrato !== undefined && Number.isFinite(input.costoContrato)
      ? Math.max(0, Math.round(input.costoContrato))
      : defaultCostoContrato;

  const totalAPagar = impuestoTransferencia + arancelInscripcion + costoContrato;
  const porcentajeSobrePrecio =
    precioCompraventa > 0
      ? Math.round((totalAPagar / precioCompraventa) * 1000) / 10
      : 0;

  return {
    precioCompraventa,
    tasacionFiscal,
    baseImponible,
    criterioBaseImponible,
    tasaImpuestoPct: IMPUESTO_TRANSFERENCIA_PCT,
    impuestoTransferencia,
    arancelInscripcion,
    modalidad,
    costoContrato,
    totalAPagar,
    porcentajeSobrePrecio,
  };
}

const MODALIDAD_LABELS: Record<ModalidadTransferencia, string> = {
  registro_civil: 'Declaración consensual (Registro Civil)',
  notaria: 'Contrato de compraventa (Notaría)',
  digital: 'Servicio de transferencia digital',
};

export function transferenciaAutoUsadoToResults(
  result: TransferenciaAutoUsadoResult,
): CalculatorResult[] {
  const textoBaseImponible =
    result.criterioBaseImponible === 'tasacion_fiscal'
      ? 'Se aplica la tasación fiscal del SII porque supera el precio pactado (DL 3.063 art. 41 N° 7 fija la tasación como mínimo imponible).'
      : result.criterioBaseImponible === 'precio_compraventa'
        ? 'Se aplica el precio de compraventa porque supera la tasación fiscal del SII.'
        : 'El precio de compraventa y la tasación fiscal SII son iguales.';

  const notaContrato =
    result.modalidad === 'registro_civil'
      ? 'Arancel oficial de certificación de declaración consensual ante Oficial Civil ($9.610 según Decreto Exento N° 690, D.O. 25-03-2026). Si ingresaste otro valor, se respeta tu monto.'
      : result.costoContrato > 0
        ? 'Tarifa comercial ingresada por el usuario (varía según notaría o plataforma de transferencia en línea).'
        : 'Sin costo ingresado: las notarías y plataformas digitales fijan tarifas variables según proveedor; ingresa el monto cotizado para reflejarlo en el total.';

  return [
    {
      label: 'Total a pagar por la transferencia',
      value: result.totalAPagar,
      format: 'CLP',
      highlight: true,
      note: {
        text: `Incluye impuesto municipal 1,5%, inscripción en Registro Civil y contrato (${MODALIDAD_LABELS[result.modalidad]}). No incluye Certificado de Anotaciones Vigentes ($${ARANCEL_CAV_2026.toLocaleString('es-CL')} oficial) ni eventuales multas impagas.`,
        source: {
          name: 'Diario Oficial — Decreto Exento N° 690/2026',
          url: FUENTE_DE_690_2026,
        },
      },
    },
    {
      label: 'Base imponible usada (mayor valor)',
      value: result.baseImponible,
      format: 'CLP',
      note: {
        text: textoBaseImponible,
        source: { name: 'SII — Tasación Fiscal de Vehículos 2026', url: FUENTE_SII_TASACION },
      },
    },
    {
      label: 'Impuesto municipal de transferencia (1,5%)',
      value: result.impuestoTransferencia,
      format: 'CLP',
      highlight: true,
      note: {
        text: 'Según el art. 41 N° 7 del D.S. 2.385 (DL 3.063), el impuesto es de cargo del vendedor salvo pacto en contrario (en la práctica suele acordarse que lo pague el comprador).',
        source: { name: 'BCN Ley Chile — D.S. 2.385 / DL 3.063', url: FUENTE_DL_3063 },
      },
    },
    {
      label: 'Inscripción Registro Civil (RVM)',
      value: result.arancelInscripcion,
      format: 'CLP',
      note: {
        text: `Arancel oficial vigente: $${ARANCEL_INSCRIPCION_RVM_2026.toLocaleString('es-CL')} desde el 1 de abril de 2026 (Decreto Exento N° 690, Ministerio de Justicia).`,
        source: {
          name: 'ChileAtiende — Transferencia de vehículos',
          url: FUENTE_CHILEATIENDE_TRANSFERENCIA,
        },
      },
    },
    {
      label: MODALIDAD_LABELS[result.modalidad],
      value: result.costoContrato,
      format: 'CLP',
      note: {
        text: notaContrato,
      },
    },
    {
      label: 'Costo total sobre el precio de venta (%)',
      value: result.porcentajeSobrePrecio,
      format: 'percentage',
    },
  ];
}
