/**
 * Impuestos de compras internacionales (Temu, AliExpress, Shein, Amazon, etc.).
 *
 * Fuente: Servicio Nacional de Aduanas, «¿Cuánto impuesto se paga al importar?»
 * y SII «IVA a bienes comprados en el extranjero» (Ley 21.713, desde 25-10-2025).
 * - Hasta US$500: IVA 19 %, exenta de arancel. Plataforma inscrita en el SII lo
 *   cobra al pagar; si no está inscrita (o no acredita el IVA), se paga al llegar.
 * - Sobre US$500: derecho ad valorem 6 % sobre CIF + IVA 19 % sobre (CIF + derecho).
 *   Un acuerdo comercial (TLC) con origen acreditado puede rebajar el derecho.
 */
import { DOLAR, IVA } from '@/lib/values/constants';
import type { CalculatorResult } from '@/types/calculator';

export const UMBRAL_REGIMEN_ESPECIAL_USD = 500;
export const DERECHO_AD_VALOREM_GENERAL = 6;
export const FUENTE_ADUANAS =
  'https://www.aduana.cl/cuanto-impuesto-se-paga-al-importar/aduana/2018-12-12/233227.html';
export const FUENTE_SII_IVA_BIENES = 'https://www.sii.cl/destacados/iva_bienes/index.html';
export const FUENTE_SII_PLATAFORMAS_INSCRITAS =
  'https://www.sii.cl/destacados/iva_bienes/plataformas_inscritas.html';

export type TratamientoArancel = 'general' | 'preferencial';

export type EscenarioTienda =
  | 'personalizado'
  | 'aliexpress-temu-shein'
  | 'amazon-usa'
  | 'tienda-no-inscrita'
  | 'compra-mayor-500';

export interface EscenarioTiendaMeta {
  id: Exclude<EscenarioTienda, 'personalizado'>;
  nombre: string;
  /** true si la plataforma figura en la nómina de inscritos del SII (Ley 21.713). */
  inscritaSII: boolean;
  nota: string;
}

export const ESCENARIOS_TIENDA: Record<
  Exclude<EscenarioTienda, 'personalizado'>,
  EscenarioTiendaMeta
> = {
  'aliexpress-temu-shein': {
    id: 'aliexpress-temu-shein',
    nombre: 'AliExpress, Temu o Shein (inscritas en SII)',
    inscritaSII: true,
    nota: 'AliExpress, Temu y Shein figuran en la nómina de plataformas inscritas en el SII (Ley 21.713): hasta US$500 cobran el 19 % de IVA al pagar y el envío queda exento de arancel e IVA al llegar a Chile.',
  },
  'amazon-usa': {
    id: 'amazon-usa',
    nombre: 'Amazon EE. UU. (inscrita en SII)',
    inscritaSII: true,
    nota: 'Amazon (amazon.com) está inscrita en el SII para ventas hasta US$500 (cobra IVA 19 % en el pago, sin arancel). Sobre US$500 aplica régimen general (6 % arancel + 19 % IVA), salvo que acredites origen EE. UU. bajo TLC.',
  },
  'tienda-no-inscrita': {
    id: 'tienda-no-inscrita',
    nombre: 'Tienda extranjera no inscrita en SII',
    inscritaSII: false,
    nota: 'Si la tienda no está inscrita en el SII o no acredita el cobro del IVA, el impuesto se paga al llegar a Chile a través de Correos de Chile o del courier.',
  },
  'compra-mayor-500': {
    id: 'compra-mayor-500',
    nombre: 'Compra sobre US$500 (importación general)',
    inscritaSII: false,
    nota: 'Sobre US$500 aplica el régimen general de importación en Aduanas: derecho ad valorem de 6 % sobre CIF más IVA de 19 % sobre CIF + derecho (salvo TLC con certificado de origen).',
  },
};

export interface ComprasInternacionalesInput {
  /** Valor de los productos en US$. */
  precioUSD: number;
  envioUSD?: number;
  seguroUSD?: number;
  /** Si la plataforma está inscrita en el SII; opcional si se indica `escenarioTienda`. */
  plataformaInscrita?: boolean;
  /** Solo aplica sobre US$500: «preferencial» = derecho 0 % por TLC con origen acreditado. */
  tratamientoArancel?: TratamientoArancel;
  /** CLP por US$1; si falta o no es positivo se usa el dólar observado del snapshot. */
  valorDolar?: number;
  /** Escenario o tienda precargada (opcional; por defecto 'personalizado'). */
  escenarioTienda?: EscenarioTienda;
}

export type RegimenCompra = 'hasta500_inscrita' | 'hasta500_no_inscrita' | 'sobre500';

export interface ComprasInternacionalesResult {
  regimen: RegimenCompra;
  escenarioTienda: EscenarioTienda;
  plataformaInscritaEfectiva: boolean;
  valorCifUSD: number;
  derechoUSD: number;
  ivaUSD: number;
  /** IVA cobrado por la plataforma al pagar (régimen ≤ US$500 inscrita). */
  ivaEnCompraUSD: number;
  /** IVA cobrado por la plataforma al pagar, convertido a CLP. */
  ivaEnCompraCLP: number;
  /** Derecho + IVA pagados al llegar a Chile (Aduanas / courier). */
  impuestosAlLlegarUSD: number;
  /** Derecho + IVA pagados al llegar a Chile, convertido a CLP. */
  impuestosAlLlegarCLP: number;
  /** Total pagado en el checkout de la plataforma (CIF + IVA si inscrita ≤ US$500). */
  pagoEnPlataformaUSD: number;
  pagoEnPlataformaCLP: number;
  totalImpuestosUSD: number;
  costoTotalUSD: number;
  valorDolar: number;
  totalImpuestosCLP: number;
  costoTotalCLP: number;
}

const usd = (n: number) => Math.round(n * 100) / 100;
const nonNeg = (n: number | undefined) =>
  Number.isFinite(n) && (n as number) > 0 ? (n as number) : 0;

function resolveEscenarioTienda(
  escenario: EscenarioTienda | undefined,
): EscenarioTiendaMeta | undefined {
  if (!escenario || escenario === 'personalizado') return undefined;
  return ESCENARIOS_TIENDA[escenario];
}

export function calculateComprasInternacionales(
  input: ComprasInternacionalesInput,
): ComprasInternacionalesResult {
  const precio = nonNeg(input.precioUSD);
  if (precio <= 0) throw new Error('Ingresa el valor de los productos en dólares (mayor a 0).');
  const valorCifUSD = usd(precio + nonNeg(input.envioUSD) + nonNeg(input.seguroUSD));
  const tasaIva = IVA.tasa / 100;

  const escenarioMeta = resolveEscenarioTienda(input.escenarioTienda);
  const escenarioTienda: EscenarioTienda = escenarioMeta ? escenarioMeta.id : 'personalizado';
  const plataformaInscritaEfectiva =
    escenarioTienda === 'aliexpress-temu-shein' || escenarioTienda === 'amazon-usa'
      ? true
      : escenarioTienda === 'tienda-no-inscrita'
        ? false
        : escenarioTienda === 'compra-mayor-500'
          ? (input.plataformaInscrita ?? false)
          : (input.plataformaInscrita ?? true);

  // El umbral se mide sobre el valor de los bienes (SII: «bienes cuyo valor no supere US$500»).
  let regimen: RegimenCompra;
  let derechoUSD = 0;
  if (precio <= UMBRAL_REGIMEN_ESPECIAL_USD) {
    regimen = plataformaInscritaEfectiva ? 'hasta500_inscrita' : 'hasta500_no_inscrita';
  } else {
    regimen = 'sobre500';
    const tasaDerecho =
      input.tratamientoArancel === 'preferencial' ? 0 : DERECHO_AD_VALOREM_GENERAL / 100;
    derechoUSD = usd(valorCifUSD * tasaDerecho);
  }
  const ivaUSD = usd((valorCifUSD + derechoUSD) * tasaIva);
  const ivaEnCompraUSD = regimen === 'hasta500_inscrita' ? ivaUSD : 0;
  const impuestosAlLlegarUSD = regimen === 'hasta500_inscrita' ? 0 : usd(derechoUSD + ivaUSD);
  const pagoEnPlataformaUSD = usd(valorCifUSD + ivaEnCompraUSD);
  const totalImpuestosUSD = usd(derechoUSD + ivaUSD);
  const costoTotalUSD = usd(valorCifUSD + totalImpuestosUSD);

  const valorDolar = input.valorDolar && input.valorDolar > 0 ? input.valorDolar : DOLAR.observado;
  if (!(valorDolar > 0))
    throw new Error('No hay dólar observado disponible para convertir a pesos.');

  return {
    regimen,
    escenarioTienda,
    plataformaInscritaEfectiva,
    valorCifUSD,
    derechoUSD,
    ivaUSD,
    ivaEnCompraUSD,
    ivaEnCompraCLP: Math.round(ivaEnCompraUSD * valorDolar),
    impuestosAlLlegarUSD,
    impuestosAlLlegarCLP: Math.round(impuestosAlLlegarUSD * valorDolar),
    pagoEnPlataformaUSD,
    pagoEnPlataformaCLP: Math.round(pagoEnPlataformaUSD * valorDolar),
    totalImpuestosUSD,
    costoTotalUSD,
    valorDolar,
    totalImpuestosCLP: Math.round(totalImpuestosUSD * valorDolar),
    costoTotalCLP: Math.round(costoTotalUSD * valorDolar),
  };
}

const REGIMEN_TEXTO: Record<RegimenCompra, string> = {
  hasta500_inscrita:
    'Compra de hasta US$500 en plataforma inscrita en el SII (Ley 21.713, vigente desde el 25-10-2025): el IVA de 19 % se cobra al pagar y la importación queda exenta de arancel e IVA.',
  hasta500_no_inscrita:
    'Compra de hasta US$500 en plataforma no inscrita (o que no acredita el IVA): pagas el IVA de 19 % cuando el envío llega a Chile, sin arancel. La empresa de envío gestiona el cobro.',
  sobre500:
    'Compra sobre US$500: derecho aduanero de 6 % sobre el valor CIF (producto + flete + seguro) y luego IVA de 19 % sobre CIF + derecho (salvo TLC con certificado de origen).',
};

export function comprasInternacionalesToResults(
  r: ComprasInternacionalesResult,
): CalculatorResult[] {
  const enClp = (n: number) => Math.round(n * r.valorDolar);
  const escenarioMeta = resolveEscenarioTienda(r.escenarioTienda);

  const notaPrincipal =
    r.escenarioTienda === 'compra-mayor-500' && r.regimen !== 'sobre500'
      ? `El valor de los productos no supera US$${UMBRAL_REGIMEN_ESPECIAL_USD}, por lo que aplica el régimen especial de la Ley 21.713 (solo IVA 19 %, sin arancel de 6 %). ${REGIMEN_TEXTO[r.regimen]}`
      : escenarioMeta
        ? `${escenarioMeta.nota} ${REGIMEN_TEXTO[r.regimen]}`
        : REGIMEN_TEXTO[r.regimen];

  const notaPlataforma =
    r.regimen === 'hasta500_inscrita'
      ? 'La plataforma inscrita retiene el 19 % de IVA en el carrito y lo declara al SII. Revisa que el comprobante detalle el IVA cobrado.'
      : r.regimen === 'hasta500_no_inscrita'
        ? 'La tienda no retiene el IVA en el pago: deberás pagarlo al ingresar el envío a Chile.'
        : 'Sobre US$500 no opera la retención simplificada del SII (aunque algunas tiendas como Amazon pueden pedir un depósito estimado de importación en el carrito).';

  const notaAduanas =
    r.regimen === 'hasta500_inscrita'
      ? 'Exenta de arancel (6 %) e IVA a la importación porque el IVA ya fue cobrado por la plataforma inscrita en el SII.'
      : 'Monto estimado de impuestos a liquidar en la importación (Aduanas). No incluye eventuales cargos de gestión o almacenaje de Correos de Chile o del courier.';

  return [
    {
      label: 'Total de impuestos',
      value: r.totalImpuestosCLP,
      format: 'CLP',
      highlight: true,
      note: { text: notaPrincipal, source: { name: 'Aduanas', url: FUENTE_ADUANAS } },
    },
    { label: 'Costo total (compra + impuestos)', value: r.costoTotalCLP, format: 'CLP' },
    {
      label: 'IVA cobrado por la plataforma al pagar',
      value: r.ivaEnCompraCLP,
      format: 'CLP',
      note: {
        text: notaPlataforma,
        source: { name: 'SII — Plataformas inscritas', url: FUENTE_SII_PLATAFORMAS_INSCRITAS },
      },
    },
    {
      label: 'Impuestos a pagar en Aduanas al llegar a Chile',
      value: r.impuestosAlLlegarCLP,
      format: 'CLP',
      note: { text: notaAduanas, source: { name: 'SII — IVA Bienes', url: FUENTE_SII_IVA_BIENES } },
    },
    { label: 'Valor CIF (producto + flete + seguro)', value: enClp(r.valorCifUSD), format: 'CLP' },
    { label: 'Derecho aduanero (arancel)', value: enClp(r.derechoUSD), format: 'CLP' },
    { label: 'IVA 19 %', value: enClp(r.ivaUSD), format: 'CLP' },
    { label: 'Total de impuestos en US$', value: r.totalImpuestosUSD, format: 'number' },
    {
      label: 'Dólar usado (CLP por US$1)',
      value: r.valorDolar,
      format: 'number',
      note: {
        text: 'Conversión referencial con el dólar observado. Aduanas liquida con el tipo de cambio vigente a la fecha de aceptación de la declaración, por lo que el monto en pesos puede variar.',
      },
    },
  ];
}
