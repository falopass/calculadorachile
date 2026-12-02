// ============================================
// Calculadora de Asado Chileno (Viernes–Domingo y Fiestas Patrias)
// --------------------------------------------
// Estima cantidades de carne (sin hueso y equivalente con hueso),
// embutidos/choripanes, marraquetas/panes, carbón y presupuesto en CLP.
//
// Criterio práctico (no normativo):
//   - Raciones por adulto según apetito (niño = 50% de un adulto).
//   - Cortes con hueso: +30% sobre el peso sin hueso.
//   - Carbón: ~1 kg por cada 1 kg de carne + embutidos, mínimo 1 bolsa de 2,5 kg.
//   - Costo: usa exclusivamente el precio/kg de carne y presupuesto extras
//     ingresados por el usuario (embutidos estimados al 50% del precio/kg de carne).
// ============================================

import { formatCLP } from '@/lib/formatters';
import type { CalculatorResult } from '@/types/calculator';
import { aproximar } from './promedio-notas';

export type ApetitoAsado = 'moderado' | 'normal' | 'comelon';

/** Factor de ajuste al comprar cortes con hueso (costillar, asado de tira, pollo). */
export const FACTOR_CARNE_CON_HUESO = 1.3;
/** Peso comercial estándar de una bolsa de carbón en Chile (kg). */
export const BOLSA_CARBON_KG = 2.5;
/** Razón referencial entre precio/kg de embutidos y precio/kg de carne de vacuno. */
export const FACTOR_PRECIO_EMBUTIDOS = 0.5;

interface RacionPerfil {
  carneAdultoKg: number;
  carneNinoKg: number;
  embutidosAdultoKg: number;
  embutidosNinoKg: number;
  panesAdulto: number;
  panesNino: number;
}

export const RACIONES_ASADO: Record<
  ApetitoAsado,
  { conEmbutidos: RacionPerfil; sinEmbutidos: RacionPerfil }
> = {
  moderado: {
    conEmbutidos: {
      carneAdultoKg: 0.3,
      carneNinoKg: 0.15,
      embutidosAdultoKg: 0.1,
      embutidosNinoKg: 0.05,
      panesAdulto: 1.5,
      panesNino: 1,
    },
    sinEmbutidos: {
      carneAdultoKg: 0.35,
      carneNinoKg: 0.175,
      embutidosAdultoKg: 0,
      embutidosNinoKg: 0,
      panesAdulto: 1,
      panesNino: 0.5,
    },
  },
  normal: {
    conEmbutidos: {
      carneAdultoKg: 0.35,
      carneNinoKg: 0.175,
      embutidosAdultoKg: 0.15,
      embutidosNinoKg: 0.075,
      panesAdulto: 2,
      panesNino: 1,
    },
    sinEmbutidos: {
      carneAdultoKg: 0.45,
      carneNinoKg: 0.225,
      embutidosAdultoKg: 0,
      embutidosNinoKg: 0,
      panesAdulto: 1,
      panesNino: 0.5,
    },
  },
  comelon: {
    conEmbutidos: {
      carneAdultoKg: 0.45,
      carneNinoKg: 0.225,
      embutidosAdultoKg: 0.2,
      embutidosNinoKg: 0.1,
      panesAdulto: 2.5,
      panesNino: 1.5,
    },
    sinEmbutidos: {
      carneAdultoKg: 0.55,
      carneNinoKg: 0.275,
      embutidosAdultoKg: 0,
      embutidosNinoKg: 0,
      panesAdulto: 1.5,
      panesNino: 1,
    },
  },
};

export interface AsadoChilenoInput {
  /** Número de adultos asistentes. */
  adultos: number;
  /** Número de niños asistentes (opcional, default 0). */
  ninos?: number;
  /** Nivel de apetito o duración del asado. */
  apetito?: ApetitoAsado;
  /** Incluir choripanes / longanizas en la previa. */
  incluirEmbutidos?: boolean;
  /** Precio referencial por kg de carne en CLP (editable). */
  precioKgCarne?: number;
  /** Presupuesto adicional para bebidas, carbón, pan, ensaladas y hielo (CLP). */
  presupuestoExtras?: number;
}

export interface AsadoChilenoResult {
  adultos: number;
  ninos: number;
  totalPersonas: number;
  apetito: ApetitoAsado;
  incluirEmbutidos: boolean;
  /** Kg recomendados de carne sin hueso (lomo, sobrecostilla, abastero, punta picana). */
  kgCarneSinHueso: number;
  /** Equivalente en kg si se compran cortes con hueso (+30%). */
  kgCarneConHueso: number;
  /** Kg recomendados de chorizos / longanizas (0 si no se incluyen). */
  kgEmbutidos: number;
  /** Total de proteína a la parrilla (carne sin hueso + embutidos). */
  kgProteinaTotal: number;
  /** Unidades estimadas de pan / marraquetas (choripán y pebre). */
  marraquetasPanes: number;
  /** Kg recomendados de carbón (~1 kg por kg de carne/embutidos, mínimo 2,5 kg). */
  kgCarbon: number;
  /** Cantidad de bolsas estándar de 2,5 kg de carbón necesarias. */
  bolsasCarbon25Kg: number;
  precioKgCarne: number;
  costoCarne: number;
  costoEmbutidos: number;
  costoExtras: number;
  costoTotal: number;
  /** Costo prorrateado por adulto (0 si solo hay niños). */
  costoPorAdulto: number;
  /** Costo prorrateado entre todos los asistentes. */
  costoPorPersona: number;
  /** Resumen conciso listo para copiar y pegar por WhatsApp. */
  resumenWhatsapp: string;
}

function formatKg(valor: number): string {
  return `${valor.toLocaleString('es-CL', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })} kg`;
}

function buildResumenWhatsapp(data: {
  adultos: number;
  ninos: number;
  kgCarneSinHueso: number;
  kgCarneConHueso: number;
  kgEmbutidos: number;
  incluirEmbutidos: boolean;
  marraquetasPanes: number;
  kgCarbon: number;
  bolsasCarbon25Kg: number;
  costoTotal: number;
  costoPorAdulto: number;
  costoPorPersona: number;
}): string {
  const asistentes: string[] = [];
  if (data.adultos > 0) {
    asistentes.push(`${data.adultos} ${data.adultos === 1 ? 'adulto' : 'adultos'}`);
  }
  if (data.ninos > 0) {
    asistentes.push(`${data.ninos} ${data.ninos === 1 ? 'niño' : 'niños'}`);
  }

  const compras: string[] = [
    `${formatKg(data.kgCarneSinHueso)} carne sin hueso (${formatKg(data.kgCarneConHueso)} si es con hueso)`,
  ];
  if (data.incluirEmbutidos && data.kgEmbutidos > 0) {
    compras.push(`${formatKg(data.kgEmbutidos)} chorizos/longanizas`);
  }
  compras.push(`${data.marraquetasPanes} ${data.marraquetasPanes === 1 ? 'pan' : 'panes'}`);
  compras.push(
    `${formatKg(data.kgCarbon)} carbón (${data.bolsasCarbon25Kg} ${
      data.bolsasCarbon25Kg === 1 ? 'bolsa' : 'bolsas'
    } de 2,5 kg)`,
  );

  let resumen = `Asado (${asistentes.join(' y ')}): ${compras.join(', ')}.`;
  if (data.costoTotal > 0) {
    const cuotaTexto =
      data.adultos > 0
        ? `${formatCLP(data.costoPorAdulto)}/adulto`
        : `${formatCLP(data.costoPorPersona)}/persona`;
    resumen += ` Total est.: ${formatCLP(data.costoTotal)} (${cuotaTexto}).`;
  }
  return resumen;
}

/**
 * Calcula cantidades recomendadas y presupuesto estimado para un asado chileno.
 */
export function calculateAsadoChileno(input: AsadoChilenoInput): AsadoChilenoResult {
  if (!Number.isFinite(input.adultos) || input.adultos < 0) {
    throw new Error('La cantidad de adultos debe ser 0 o mayor.');
  }
  const ninosRaw = input.ninos ?? 0;
  if (!Number.isFinite(ninosRaw) || ninosRaw < 0) {
    throw new Error('La cantidad de niños debe ser 0 o mayor.');
  }

  const adultos = Math.floor(input.adultos);
  const ninos = Math.floor(ninosRaw);
  const totalPersonas = adultos + ninos;

  if (totalPersonas < 1) {
    throw new Error('Ingresa al menos un asistente (adulto o niño) para calcular el asado.');
  }

  const apetito: ApetitoAsado =
    input.apetito === 'moderado' || input.apetito === 'comelon' ? input.apetito : 'normal';
  const incluirEmbutidos = input.incluirEmbutidos ?? true;
  const racion = incluirEmbutidos
    ? RACIONES_ASADO[apetito].conEmbutidos
    : RACIONES_ASADO[apetito].sinEmbutidos;

  const kgCarneSinHueso = aproximar(
    adultos * racion.carneAdultoKg + ninos * racion.carneNinoKg,
    2,
  );
  const kgCarneConHueso = aproximar(kgCarneSinHueso * FACTOR_CARNE_CON_HUESO, 2);
  const kgEmbutidos = incluirEmbutidos
    ? aproximar(adultos * racion.embutidosAdultoKg + ninos * racion.embutidosNinoKg, 2)
    : 0;
  const kgProteinaTotal = aproximar(kgCarneSinHueso + kgEmbutidos, 2);

  const marraquetasPanes = Math.max(
    1,
    Math.ceil(adultos * racion.panesAdulto + ninos * racion.panesNino - 1e-9),
  );

  // Regla práctica: ~1 kg carbón por 1 kg de carne/embutidos, ajustado en pasos de 0,5 kg con mínimo de 2,5 kg.
  const kgCarbon = Math.max(
    BOLSA_CARBON_KG,
    Math.ceil((kgProteinaTotal - 1e-9) * 2) / 2,
  );
  const bolsasCarbon25Kg = Math.ceil((kgCarbon - 1e-9) / BOLSA_CARBON_KG);

  const precioKgCarne = Math.max(
    0,
    Math.round(Number.isFinite(input.precioKgCarne ?? 0) ? (input.precioKgCarne ?? 0) : 0),
  );
  const costoExtras = Math.max(
    0,
    Math.round(Number.isFinite(input.presupuestoExtras ?? 0) ? (input.presupuestoExtras ?? 0) : 0),
  );

  const costoCarne = Math.round(kgCarneSinHueso * precioKgCarne);
  const costoEmbutidos = incluirEmbutidos
    ? Math.round(kgEmbutidos * precioKgCarne * FACTOR_PRECIO_EMBUTIDOS)
    : 0;
  const costoTotal = costoCarne + costoEmbutidos + costoExtras;
  const costoPorAdulto = adultos > 0 ? Math.round(costoTotal / adultos) : 0;
  const costoPorPersona = Math.round(costoTotal / totalPersonas);

  const resumenWhatsapp = buildResumenWhatsapp({
    adultos,
    ninos,
    kgCarneSinHueso,
    kgCarneConHueso,
    kgEmbutidos,
    incluirEmbutidos,
    marraquetasPanes,
    kgCarbon,
    bolsasCarbon25Kg,
    costoTotal,
    costoPorAdulto,
    costoPorPersona,
  });

  return {
    adultos,
    ninos,
    totalPersonas,
    apetito,
    incluirEmbutidos,
    kgCarneSinHueso,
    kgCarneConHueso,
    kgEmbutidos,
    kgProteinaTotal,
    marraquetasPanes,
    kgCarbon,
    bolsasCarbon25Kg,
    precioKgCarne,
    costoCarne,
    costoEmbutidos,
    costoExtras,
    costoTotal,
    costoPorAdulto,
    costoPorPersona,
    resumenWhatsapp,
  };
}

/**
 * Convierte el resultado de `calculateAsadoChileno` en filas `CalculatorResult[]`.
 */
export function asadoChilenoToResults(result: AsadoChilenoResult): CalculatorResult[] {
  const results: CalculatorResult[] = [
    {
      label: 'Carne sin hueso recomendada (kg)',
      value: result.kgCarneSinHueso,
      format: 'number',
      highlight: true,
      note: {
        text: `Para cortes sin hueso (lomo vetado, sobrecostilla, abastero o punta picana). Si compras cortes con hueso, sube a ${formatKg(result.kgCarneConHueso)} (+30%).`,
      },
    },
    {
      label: 'Equivalente si compras carne con hueso (kg)',
      value: result.kgCarneConHueso,
      format: 'number',
      note: {
        text: 'Referencia para costillar, asado de tira o trutros de pollo (+30% por peso del hueso).',
      },
    },
  ];

  if (result.incluirEmbutidos) {
    results.push({
      label: 'Chorizos / longanizas (kg)',
      value: result.kgEmbutidos,
      format: 'number',
      note: {
        text: 'Previa de choripanes estimada según el nivel de apetito seleccionado.',
      },
    });
  }

  results.push(
    {
      label: 'Marraquetas / panes (unidades)',
      value: result.marraquetasPanes,
      format: 'number',
      note: {
        text: result.incluirEmbutidos
          ? 'Considera pan para choripanes (media marraqueta por unidad) y acompañamiento con pebre.'
          : 'Considera pan de acompañamiento con pebre y ensaladas.',
      },
    },
    {
      label: 'Carbón recomendado (kg)',
      value: result.kgCarbon,
      format: 'number',
      note: {
        text: `Regla práctica ~1 kg de carbón por cada 1 kg de carne/embutidos (mínimo 2,5 kg). Equivale a ${result.bolsasCarbon25Kg} ${
          result.bolsasCarbon25Kg === 1 ? 'bolsa' : 'bolsas'
        } estándar de 2,5 kg.`,
      },
    },
    {
      label: 'Costo total estimado',
      value: result.costoTotal,
      format: 'CLP',
      note: {
        text: result.incluirEmbutidos
          ? `Carne: ${formatCLP(result.costoCarne)} · Embutidos (est. 50% precio/kg carne): ${formatCLP(result.costoEmbutidos)} · Bebidas/extras: ${formatCLP(result.costoExtras)}.`
          : `Carne: ${formatCLP(result.costoCarne)} · Bebidas/extras: ${formatCLP(result.costoExtras)}.`,
      },
    },
    {
      label:
        result.adultos > 0
          ? `Costo por adulto (${result.adultos})`
          : `Costo por asistente (${result.totalPersonas})`,
      value: result.adultos > 0 ? result.costoPorAdulto : result.costoPorPersona,
      format: 'CLP',
    },
    {
      label: 'Resumen para WhatsApp',
      value: 0,
      format: 'text',
      textValue: result.resumenWhatsapp,
    },
  );

  return results;
}
