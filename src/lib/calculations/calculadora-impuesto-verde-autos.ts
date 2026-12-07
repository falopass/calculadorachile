// ============================================
// Impuesto verde a vehículos nuevos (Ley 20.780, art. 3)
// --------------------------------------------
// Impuesto (UTM) = [(35 ÷ rendimiento urbano km/l) + (120 × g/km NOx)]
//                  × (precio de venta con IVA × 0,00000006)
// Fórmula publicada por el SII. Exentos sin pago inicial: eléctricos,
// más de 9 asientos, camiones y camionetas de 2.000 kg o más de carga
// útil, y camionetas nuevas de hasta 2.000 kg de carga útil incorporadas
// al activo fijo de contribuyentes afectos al IVA. Los taxis pagan al
// inscribir y luego solicitan la devolución ante la TGR tras registrar el
// vehículo como taxi en el Ministerio de Transportes (MTT).
// ============================================

import type { CalculatorResult } from '@/types/calculator';

export const SII_IMPUESTO_VERDE_FAQ_URL =
  'https://www.sii.cl/preguntas_frecuentes/tasac_fiscal_vehiculos/001_170_6636.htm';
export const SII_IMPUESTO_VERDE_URL = 'https://www.sii.cl/portales/reforma_tributaria/impuestoverde.html';
export const TGR_DEVOLUCION_TAXIS_URL =
  'https://tgr.gob.cl/solicitar-devolucion-pago-impuesto-verde-a-taxistas/';
export const UTM_REFERENCIA_DIC_2026 = 72802;

export type CondicionImpuestoVerde =
  | 'afecto'
  | 'taxi-devolucion'
  | 'electrico'
  | 'exento';

export interface CalculadoraImpuestoVerdeAutosInput {
  precioVenta: number;
  rendimientoUrbano: number;
  emisionNox: number;
  condicion: CondicionImpuestoVerde;
  valorUTM?: number;
}

export interface CalculadoraImpuestoVerdeAutosResult {
  exento: boolean;
  condicion: CondicionImpuestoVerde;
  impuestoUTM: number;
  impuestoCLP: number;
  valorUTM: number;
  porcentajePrecio: number;
  componenteRendimiento: number;
  componenteNox: number;
}

export function calculateCalculadoraImpuestoVerdeAutos(
  input: CalculadoraImpuestoVerdeAutosInput,
): CalculadoraImpuestoVerdeAutosResult {
  const valorUTM = input.valorUTM && input.valorUTM > 0 ? input.valorUTM : UTM_REFERENCIA_DIC_2026;
  const condicion: CondicionImpuestoVerde =
    input.condicion === 'electrico' ||
    input.condicion === 'exento' ||
    input.condicion === 'taxi-devolucion'
      ? input.condicion
      : 'afecto';
  const base = {
    condicion,
    valorUTM,
    componenteRendimiento: 0,
    componenteNox: 0,
  };
  if (condicion === 'electrico' || condicion === 'exento') {
    return { ...base, exento: true, impuestoUTM: 0, impuestoCLP: 0, porcentajePrecio: 0 };
  }
  if (!(input.precioVenta > 0)) throw new Error('Ingresa el precio de venta del vehículo con IVA.');
  if (!(input.rendimientoUrbano > 0)) throw new Error('Ingresa el rendimiento urbano en km/l (homologación del 3CV).');
  const nox = Math.max(0, input.emisionNox);
  const componenteRendimiento = 35 / input.rendimientoUrbano;
  const componenteNox = 120 * nox;
  const impuestoUTM = (componenteRendimiento + componenteNox) * (input.precioVenta * 0.00000006);
  const impuestoCLP = Math.round(impuestoUTM * valorUTM);
  return {
    ...base,
    exento: false,
    componenteRendimiento: Math.round(componenteRendimiento * 10000) / 10000,
    componenteNox: Math.round(componenteNox * 10000) / 10000,
    impuestoUTM: Math.round(impuestoUTM * 100) / 100,
    impuestoCLP,
    porcentajePrecio: Math.round((impuestoCLP / input.precioVenta) * 10000) / 100,
  };
}

export function calculadoraImpuestoVerdeAutosToResults(
  r: CalculadoraImpuestoVerdeAutosResult,
): CalculatorResult[] {
  if (r.exento) {
    return [
      {
        label: 'Impuesto verde',
        value: 0,
        format: 'CLP',
        highlight: true,
        note: {
          text:
            r.condicion === 'electrico'
              ? 'Los vehículos eléctricos no pagan impuesto verde.'
              : 'Exento sin pago inicial según el art. 3 de la Ley 20.780 (más de 9 asientos, carga útil de 2.000 kg o más, o camionetas nuevas de hasta 2.000 kg de carga útil incorporadas al activo fijo de contribuyentes afectos al IVA).',
          source: { name: 'SII — impuesto verde', url: SII_IMPUESTO_VERDE_URL },
        },
      },
    ];
  }
  const esTaxiDevolucion = r.condicion === 'taxi-devolucion';
  return [
    {
      label: esTaxiDevolucion ? 'Impuesto verde inicial' : 'Impuesto verde',
      value: r.impuestoCLP,
      format: 'CLP',
      highlight: true,
      ...(esTaxiDevolucion
        ? {
            note: {
              text: 'Los taxis pagan el impuesto verde en la primera inscripción y luego solicitan su devolución ante la Tesorería General de la República (TGR), tras registrar el vehículo como taxi en el Ministerio de Transportes (MTT), conforme al art. 3 de la Ley 20.780.',
              source: { name: 'TGR — devolución impuesto verde a taxistas', url: TGR_DEVOLUCION_TAXIS_URL },
            },
          }
        : {}),
    },
    {
      label: 'Impuesto verde en UTM',
      value: r.impuestoUTM,
      format: 'UTM',
      note: {
        text: `Convertido con UTM de $${r.valorUTM.toLocaleString('es-CL')}. Aplica a vehículos nuevos livianos y medianos en su primera inscripción; se paga en la Tesorería General de la República (TGR) según el cálculo del SII.`,
        source: { name: 'SII — fórmula del impuesto verde', url: SII_IMPUESTO_VERDE_FAQ_URL },
      },
    },
    { label: 'Porcentaje del precio del vehículo', value: r.porcentajePrecio, format: 'percentage' },
    { label: 'Componente rendimiento (35 ÷ km/l)', value: r.componenteRendimiento, format: 'number' },
    { label: 'Componente NOx (120 × g/km)', value: r.componenteNox, format: 'number' },
  ];
}
