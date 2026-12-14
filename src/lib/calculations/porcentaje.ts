// ============================================
// Porcentajes, descuentos y ofertas de supermercado/Cyber
// ----------------------------------------------
// Aritmética de porcentajes de uso general y modos reales de ofertas
// en Chile (porcentaje simple/sucesivo, 2x1, 3x2, segunda unidad al 50%
// y comparador de Precio por Unidad de Medida — PPUM).
// Fuentes de contexto: SERNAC (ofertas y liquidaciones; Dictamen PPUM 2026)
// y Decreto Supremo N° 38 (2024, Min. Economía — Reglamento PPUM).
// ============================================

import type { CalculatorResult } from '@/types/calculator';

export const FUENTE_SERNAC_OFERTAS = 'https://www.sernac.cl/portal/617/w3-article-58272.html';
export const FUENTE_SERNAC_PPUM = 'https://www.sernac.cl/portal/604/w3-article-88175.html';
export const FUENTE_DECRETO_38_PPUM = 'https://www.bcn.cl/leychile/navegar?idNorma=1209198';

export type TipoPorcentaje =
  | 'porcentaje-de'
  | 'que-porcentaje'
  | 'variacion'
  | 'descuento'
  | 'aumento';

export type ModoOferta =
  | 'porcentaje'
  | '2x1'
  | '3x2'
  | 'segunda_unidad_50'
  | 'precio_por_unidad';

export type UnidadMedidaOferta = 'g' | 'kg' | 'ml' | 'l' | 'unidad';
export type UnidadReferenciaPPUM = 'kg' | 'litro' | 'unidad';

export interface PorcentajeInput {
  tipo: TipoPorcentaje;
  /** Monto o primer valor (precio original, total, parte o precio Opción A en PPUM). */
  valorA: number;
  /** Segundo valor según el modo (total en que-porcentaje, valor nuevo en variacion, o precio Opción B en PPUM). */
  valorB?: number;
  /** Porcentaje a aplicar (porcentaje-de, descuento, aumento). */
  porcentaje?: number;
  /** Segundo descuento sucesivo en porcentaje (solo modo descuento + porcentaje). */
  descuentoAdicional?: number;
  /** Modo de oferta para tipo 'descuento' ('porcentaje' por defecto). */
  modoOferta?: ModoOferta;
  /** Descuento % de la segunda unidad en modo 'segunda_unidad_50' (50 por defecto). */
  descuentoSegundaUnidad?: number;
  /** Cantidad/contenido del envase A (modo 'precio_por_unidad', ej. gramos, ml o unidades). */
  cantidadA?: number;
  /** Precio de la Opción B para comparar en 'precio_por_unidad' (si se omite, intenta usar valorB). */
  precioB?: number;
  /** Cantidad/contenido del envase B (modo 'precio_por_unidad'). */
  cantidadB?: number;
  /** Unidad de medida para 'precio_por_unidad' ('g' por defecto → normaliza a kg). */
  unidadMedida?: UnidadMedidaOferta;
}

export interface PorcentajeResult {
  tipo: TipoPorcentaje;
  /** true cuando faltan inputs mínimos o hay división por cero. */
  indefinido: boolean;
  /** Resultado principal del modo. */
  principal?: number;
  /** Porcentaje calculado (que-porcentaje, variacion, efectivo en descuento o ahorro PPUM). */
  porcentajeResultado?: number;
  /** Diferencia monetaria (variacion, descuento, aumento o ahorro total del pack). */
  diferencia?: number;
  /** Precio tras el primer descuento (modo descuento sucesivo) o precio de la 2ª unidad. */
  intermedio?: number;
  valorA: number;
  valorB?: number;
  porcentaje?: number;
  descuentoAdicional?: number;
  /** Modo de oferta aplicado cuando tipo === 'descuento'. */
  modoOferta?: ModoOferta;
  /** Unidades totales llevadas en promociones multiunidad (2x1, 3x2, segunda_unidad_50). */
  unidadesTotales?: number;
  /** Total a pagar por el pack en promociones multiunidad. */
  totalOferta?: number;
  /** Costo normal sin oferta de las mismas unidades. */
  precioNormalTotal?: number;
  /** Descuento aplicado a la segunda unidad (modo segunda_unidad_50). */
  descuentoSegundaUnidad?: number;
  /** PPUM de la Opción A en CLP por kg, litro o unidad. */
  precioPorUnidadMedidaA?: number;
  /** PPUM de la Opción B en CLP por kg, litro o unidad (si se ingresó Opción B). */
  precioPorUnidadMedidaB?: number;
  /** Unidad de referencia normalizada para PPUM. */
  unidadReferencia?: UnidadReferenciaPPUM;
  /** Opción más conveniente al comparar A y B por unidad de medida. */
  mejorOpcion?: 'A' | 'B' | 'empate';
  /** Diferencia en CLP por kg/litro/unidad entre la opción más cara y la más barata. */
  diferenciaUnidadMedida?: number;
}

const redondeo = (n: number) => Math.round(n * 100) / 100;

function roundPercentOf(base: number, pct: number): number {
  if (!Number.isFinite(base) || !Number.isFinite(pct)) return 0;
  // Escala el porcentaje a enteros (10^-6) para preservar los ,5 exactos en porcentajes decimales
  // (ej. 9,2% de $375 = 34,5 exacto → 35; 16,4% descuento sobre $375 = 313,5 → 314).
  if (Math.abs(base) <= 9_000_000_000 && Math.abs(pct) <= 1_000_000) {
    const scaledPct = Math.round(pct * 1_000_000);
    return Math.round((base * scaledPct) / 100_000_000);
  }
  return Math.round((base * pct) / 100);
}

function resolveModoOferta(modo: ModoOferta | undefined): ModoOferta {
  if (
    modo === '2x1' ||
    modo === '3x2' ||
    modo === 'segunda_unidad_50' ||
    modo === 'precio_por_unidad'
  ) {
    return modo;
  }
  return 'porcentaje';
}

function resolveUnidadPPUM(unidad: UnidadMedidaOferta | undefined): {
  factor: number;
  referencia: UnidadReferenciaPPUM;
} {
  switch (unidad) {
    case 'kg':
      return { factor: 1, referencia: 'kg' };
    case 'ml':
      return { factor: 1000, referencia: 'litro' };
    case 'l':
      return { factor: 1, referencia: 'litro' };
    case 'unidad':
      return { factor: 1, referencia: 'unidad' };
    case 'g':
    default:
      return { factor: 1000, referencia: 'kg' };
  }
}

export function calculatePorcentaje(input: PorcentajeInput): PorcentajeResult {
  const { tipo, valorA } = input;
  const porcentaje = input.porcentaje ?? 0;
  const valorB = input.valorB ?? 0;
  const descuentoAdicional = input.descuentoAdicional ?? 0;

  const base: PorcentajeResult = {
    tipo,
    indefinido: false,
    valorA,
    valorB: input.valorB,
    porcentaje: input.porcentaje,
    descuentoAdicional: input.descuentoAdicional,
  };

  switch (tipo) {
    case 'porcentaje-de': {
      return { ...base, principal: roundPercentOf(valorA, porcentaje) };
    }

    case 'que-porcentaje': {
      if (input.valorB === undefined || valorB === 0)
        return { ...base, indefinido: true };
      return {
        ...base,
        principal: redondeo((valorA / valorB) * 100),
        porcentajeResultado: redondeo((valorA / valorB) * 100),
      };
    }

    case 'variacion': {
      if (input.valorB === undefined || valorA === 0)
        return { ...base, indefinido: true };
      const pct = ((valorB - valorA) / valorA) * 100;
      return {
        ...base,
        principal: redondeo(pct),
        porcentajeResultado: redondeo(pct),
        diferencia: Math.round(valorB - valorA),
      };
    }

    case 'descuento': {
      const modoOferta = resolveModoOferta(input.modoOferta);

      if (modoOferta === '2x1') {
        const precio = Math.max(0, Math.round(valorA));
        const precioNormalTotal = precio * 2;
        const totalOferta = precio;
        const ahorro = precioNormalTotal - totalOferta;
        return {
          ...base,
          modoOferta,
          principal: Math.round(totalOferta / 2),
          diferencia: ahorro,
          unidadesTotales: 2,
          totalOferta,
          precioNormalTotal,
          porcentajeResultado: precio > 0 ? 50 : 0,
        };
      }

      if (modoOferta === '3x2') {
        const precio = Math.max(0, Math.round(valorA));
        const precioNormalTotal = precio * 3;
        const totalOferta = precio * 2;
        const ahorro = precioNormalTotal - totalOferta;
        return {
          ...base,
          modoOferta,
          principal: Math.round(totalOferta / 3),
          diferencia: ahorro,
          unidadesTotales: 3,
          totalOferta,
          precioNormalTotal,
          porcentajeResultado: precio > 0 ? redondeo((ahorro / precioNormalTotal) * 100) : 0,
        };
      }

      if (modoOferta === 'segunda_unidad_50') {
        const precio = Math.max(0, Math.round(valorA));
        const pctSegunda = Math.min(Math.max(input.descuentoSegundaUnidad ?? 50, 0), 100);
        const precioSegunda = roundPercentOf(precio, 100 - pctSegunda);
        const precioNormalTotal = precio * 2;
        const totalOferta = precio + precioSegunda;
        const ahorro = precioNormalTotal - totalOferta;
        return {
          ...base,
          modoOferta,
          principal: Math.round(totalOferta / 2),
          diferencia: ahorro,
          intermedio: precioSegunda,
          unidadesTotales: 2,
          totalOferta,
          precioNormalTotal,
          descuentoSegundaUnidad: pctSegunda,
          porcentajeResultado:
            precioNormalTotal > 0 ? redondeo((ahorro / precioNormalTotal) * 100) : 0,
        };
      }

      if (modoOferta === 'precio_por_unidad') {
        const cantidadA = input.cantidadA;
        if (!Number.isFinite(valorA) || valorA <= 0 || !Number.isFinite(cantidadA) || (cantidadA as number) <= 0) {
          return { ...base, modoOferta, indefinido: true };
        }
        const { factor, referencia } = resolveUnidadPPUM(input.unidadMedida);
        const exactA = (valorA / (cantidadA as number)) * factor;
        const ppumA = Math.round(exactA);

        const precioB = input.precioB ?? input.valorB;
        const cantidadB = input.cantidadB;
        const tieneB =
          Number.isFinite(precioB) &&
          (precioB as number) > 0 &&
          Number.isFinite(cantidadB) &&
          (cantidadB as number) > 0;

        if (!tieneB) {
          return {
            ...base,
            modoOferta,
            principal: ppumA,
            precioPorUnidadMedidaA: ppumA,
            unidadReferencia: referencia,
          };
        }

        const exactB = ((precioB as number) / (cantidadB as number)) * factor;
        const ppumB = Math.round(exactB);
        const diffExact = Math.abs(exactA - exactB);
        const mejorOpcion: 'A' | 'B' | 'empate' =
          diffExact < 0.005 ? 'empate' : exactA < exactB ? 'A' : 'B';
        const maxExact = Math.max(exactA, exactB);
        const ahorroPct = maxExact > 0 ? redondeo((diffExact / maxExact) * 100) : 0;
        const diferenciaUnidadMedida = Math.abs(ppumA - ppumB);

        return {
          ...base,
          modoOferta,
          principal: Math.min(ppumA, ppumB),
          diferencia: diferenciaUnidadMedida,
          porcentajeResultado: ahorroPct,
          precioPorUnidadMedidaA: ppumA,
          precioPorUnidadMedidaB: ppumB,
          unidadReferencia: referencia,
          mejorOpcion,
          diferenciaUnidadMedida,
        };
      }

      // Modo 'porcentaje' (comportamiento exacto por defecto):
      // La base se redondea primero para que precio final + ahorro = precio original.
      const precio = Math.round(valorA);
      const p1 = Math.min(Math.max(porcentaje, 0), 100);
      const p2 = Math.min(Math.max(descuentoAdicional, 0), 100);
      const intermedio = roundPercentOf(precio, 100 - p1);
      const final = roundPercentOf(intermedio, 100 - p2);
      const ahorro = precio - final;
      return {
        ...base,
        principal: final,
        diferencia: ahorro,
        intermedio: p2 > 0 ? intermedio : undefined,
        porcentajeResultado: precio > 0 ? redondeo((ahorro / precio) * 100) : 0,
      };
    }

    case 'aumento': {
      const precio = Math.round(valorA);
      const final = roundPercentOf(precio, 100 + porcentaje);
      return {
        ...base,
        principal: final,
        diferencia: final - precio,
      };
    }
  }
}

export function porcentajeToResults(result: PorcentajeResult): CalculatorResult[] {
  // División por cero u operando faltante: aviso parcial, no se guarda en historial.
  if (result.indefinido)
    return [
      {
        label: 'No definido: revisa que los valores requeridos no sean cero',
        value: 0,
        format: 'number',
        partial: true,
        advisory: true,
      },
    ];
  const results: CalculatorResult[] = [];

  switch (result.tipo) {
    case 'porcentaje-de':
      results.push({
        label: `${(result.porcentaje ?? 0).toLocaleString('es-CL')}% de ${result.valorA.toLocaleString('es-CL')}`,
        value: result.principal ?? 0,
        format: 'CLP',
        highlight: true,
      });
      results.push({
        label: 'Valor base',
        value: Math.round(result.valorA),
        format: 'CLP',
      });
      break;

    case 'que-porcentaje':
      results.push({
        label: `${result.valorA.toLocaleString('es-CL')} como % de ${(
          result.valorB ?? 0
        ).toLocaleString('es-CL')}`,
        value: result.principal ?? 0,
        format: 'percentage',
        highlight: true,
      });
      results.push({
        label: 'Diferencia (B − A)',
        value: Math.round((result.valorB ?? 0) - result.valorA),
        format: 'number',
      });
      break;

    case 'variacion':
      results.push({
        label: 'Variación porcentual',
        value: result.principal ?? 0,
        format: 'percentage',
        highlight: true,
      });
      results.push({
        label: 'Diferencia (valor nuevo − inicial)',
        value: result.diferencia ?? 0,
        format: 'CLP',
      });
      break;

    case 'descuento': {
      if (result.modoOferta === '2x1' || result.modoOferta === '3x2') {
        const promo = result.modoOferta === '2x1' ? '2×1' : '3×2';
        const unidades = result.unidadesTotales ?? (result.modoOferta === '2x1' ? 2 : 3);
        results.push({
          label: `Precio efectivo por unidad (${promo})`,
          value: result.principal ?? 0,
          format: 'CLP',
          highlight: true,
        });
        results.push({
          label: `Total a pagar por las ${unidades} unidades`,
          value: result.totalOferta ?? 0,
          format: 'CLP',
        });
        results.push({
          label: 'Ahorro total frente a precio normal',
          value: result.diferencia ?? 0,
          format: 'CLP',
        });
        results.push({
          label: 'Descuento efectivo real',
          value: result.porcentajeResultado ?? 0,
          format: 'percentage',
          note: {
            text: `En una promoción ${promo}, llevas ${unidades} unidades y el descuento real por unidad es ${(result.porcentajeResultado ?? 0).toLocaleString('es-CL')}%. Según el Decreto 38 y SERNAC, los comercios deben informar el Precio por Unidad de Medida (PPUM) sobre el costo efectivo de la promoción.`,
            source: { name: 'SERNAC — Reglamento PPUM', url: FUENTE_SERNAC_PPUM },
          },
        });
        break;
      }

      if (result.modoOferta === 'segunda_unidad_50') {
        const pctSegunda = result.descuentoSegundaUnidad ?? 50;
        results.push({
          label: `Precio efectivo por unidad (2ª al ${pctSegunda.toLocaleString('es-CL')}%)`,
          value: result.principal ?? 0,
          format: 'CLP',
          highlight: true,
        });
        results.push({
          label: 'Total a pagar por las 2 unidades',
          value: result.totalOferta ?? 0,
          format: 'CLP',
        });
        results.push({
          label: `Precio de la 2ª unidad (${pctSegunda.toLocaleString('es-CL')}% dcto.)`,
          value: result.intermedio ?? 0,
          format: 'CLP',
        });
        results.push({
          label: 'Ahorro total frente a precio normal',
          value: result.diferencia ?? 0,
          format: 'CLP',
        });
        results.push({
          label: 'Descuento efectivo real',
          value: result.porcentajeResultado ?? 0,
          format: 'percentage',
          note: {
            text: `Una segunda unidad con ${pctSegunda.toLocaleString('es-CL')}% de descuento equivale a ${(result.porcentajeResultado ?? 0).toLocaleString('es-CL')}% real sobre el par (no ${pctSegunda.toLocaleString('es-CL')}% sobre toda la compra). Revisa el PPUM efectivo en góndola.`,
            source: { name: 'SERNAC — Reglamento PPUM', url: FUENTE_SERNAC_PPUM },
          },
        });
        break;
      }

      if (result.modoOferta === 'precio_por_unidad') {
        const unidad = result.unidadReferencia ?? 'kg';
        if (result.precioPorUnidadMedidaB === undefined) {
          results.push({
            label: `Precio por ${unidad} (Opción A)`,
            value: result.precioPorUnidadMedidaA ?? 0,
            format: 'CLP',
            highlight: true,
            note: {
              text: 'Ingresa también precio y contenido de la Opción B para comparar qué formato o marca rinde más por kilo, litro o unidad (Decreto Supremo N° 38, Reglamento PPUM).',
              source: { name: 'BCN — Decreto 38 (PPUM)', url: FUENTE_DECRETO_38_PPUM },
            },
          });
          break;
        }

        const labelPrincipal =
          result.mejorOpcion === 'empate'
            ? `Empate: mismo precio por ${unidad}`
            : `Más conveniente: Opción ${result.mejorOpcion} (por ${unidad})`;

        results.push({
          label: labelPrincipal,
          value: result.principal ?? 0,
          format: 'CLP',
          highlight: true,
          note: {
            text:
              result.mejorOpcion === 'empate'
                ? `Ambas opciones tienen el mismo Precio por Unidad de Medida (PPUM) por ${unidad}.`
                : `La Opción ${result.mejorOpcion} ahorra ${(result.diferenciaUnidadMedida ?? 0).toLocaleString('es-CL')} pesos por ${unidad} (${(result.porcentajeResultado ?? 0).toLocaleString('es-CL')}% menos que la otra opción).`,
            source: { name: 'SERNAC — Reglamento PPUM', url: FUENTE_SERNAC_PPUM },
          },
        });
        results.push({
          label: `Opción A (precio por ${unidad})`,
          value: result.precioPorUnidadMedidaA ?? 0,
          format: 'CLP',
        });
        results.push({
          label: `Opción B (precio por ${unidad})`,
          value: result.precioPorUnidadMedidaB ?? 0,
          format: 'CLP',
        });
        results.push({
          label: `Ahorro por ${unidad}`,
          value: result.diferenciaUnidadMedida ?? 0,
          format: 'CLP',
        });
        results.push({
          label: 'Ahorro porcentual',
          value: result.porcentajeResultado ?? 0,
          format: 'percentage',
        });
        break;
      }

      results.push({
        label: 'Precio final con descuento',
        value: result.principal ?? 0,
        format: 'CLP',
        highlight: true,
      });
      results.push({
        label: 'Ahorro total',
        value: result.diferencia ?? 0,
        format: 'CLP',
      });
      if (result.intermedio !== undefined) {
        results.push({
          label: `Precio tras el primer descuento (${(result.porcentaje ?? 0).toLocaleString('es-CL')}%)`,
          value: result.intermedio,
          format: 'CLP',
        });
      }
      results.push({
        label: 'Descuento efectivo total',
        value: result.porcentajeResultado ?? 0,
        format: 'percentage',
        note:
          (result.descuentoAdicional ?? 0) > 0
            ? {
                text: 'Los descuentos sucesivos se aplican uno tras otro, no se suman.',
              }
            : undefined,
      });
      break;
    }

    case 'aumento':
      results.push({
        label: 'Precio final con aumento',
        value: result.principal ?? 0,
        format: 'CLP',
        highlight: true,
      });
      results.push({
        label: 'Monto del aumento',
        value: result.diferencia ?? 0,
        format: 'CLP',
      });
      break;
  }

  return results;
}
