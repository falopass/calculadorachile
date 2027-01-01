// ============================================
// Impuesto de Primera Categoría (IDPC) — Chile 2026–2029
// Ley 21.850 (D.O. 17-10-2026) y Ley 21.866 (D.O. 24-12-2026)
// ============================================

import { IMPUESTO_PRIMERA_CATEGORIA } from '@/lib/values/constants';
import type { CalculatorResult } from '@/types/calculator';

export type RegimenImpuestoPrimeraCategoria = '14a' | '14d3';
export type AnioComercialIDPC = 2026 | 2027 | 2028 | 2029;

export interface ImpuestoPrimeraCategoriaInput {
  /** Renta líquida imponible o utilidad tributaria anual (CLP). */
  rli: number;
  regimen: RegimenImpuestoPrimeraCategoria;
  anioComercial: AnioComercialIDPC | number;
  /** PPM mensual de diciembre del año anterior (opcional, solo 14 A). */
  ppmDiciembreAnterior?: number;
}

export interface ImpuestoPrimeraCategoriaResult {
  rli: number;
  regimen: RegimenImpuestoPrimeraCategoria;
  anioComercial: AnioComercialIDPC;
  tasaPct: number;
  impuesto: number;
  /** Solo 14 A, años 2027–2029 y si se informa PPM base. */
  ppmDiciembreAnterior?: number;
  ppmEneroMarzo?: number;
  rebajaPpmPct?: number;
  /** Aviso explícito de año comercial y Operación Renta. */
  avisoOperacionRenta: string;
}

const ANIOS_VALIDOS: readonly AnioComercialIDPC[] = [2026, 2027, 2028, 2029];

function normalizarAnio(value: number): AnioComercialIDPC {
  const anio = Number(value);
  return (ANIOS_VALIDOS as readonly number[]).includes(anio)
    ? (anio as AnioComercialIDPC)
    : 2027;
}

export function calculateImpuestoPrimeraCategoria(
  input: ImpuestoPrimeraCategoriaInput,
): ImpuestoPrimeraCategoriaResult {
  const rli =
    Number.isFinite(input.rli) && input.rli > 0 ? input.rli : 0;
  const regimen: RegimenImpuestoPrimeraCategoria =
    input.regimen === '14d3' ? '14d3' : '14a';
  const anioComercial = normalizarAnio(input.anioComercial);
  const tasas =
    regimen === '14d3'
      ? IMPUESTO_PRIMERA_CATEGORIA.tasas14D3
      : IMPUESTO_PRIMERA_CATEGORIA.tasas14A;
  const tasaPct = tasas[anioComercial];
  const impuesto = Math.round(rli * (tasaPct / 100));

  let ppmDiciembreAnterior: number | undefined;
  let ppmEneroMarzo: number | undefined;
  let rebajaPpmPct: number | undefined;
  if (regimen === '14a' && anioComercial !== 2026) {
    const ppm = input.ppmDiciembreAnterior ?? 0;
    if (Number.isFinite(ppm) && ppm > 0) {
      rebajaPpmPct =
        IMPUESTO_PRIMERA_CATEGORIA.rebajaPpm14A[
          anioComercial as 2027 | 2028 | 2029
        ];
      ppmDiciembreAnterior = ppm;
      ppmEneroMarzo = Math.round(ppm * (1 - rebajaPpmPct / 100));
    }
  }

  const avisoOperacionRenta =
    `La Operación Renta de abril de 2027 declara el año comercial 2026 a la tasa de 27 % (14 A) o 12,5 % (14 D N.º 3). ` +
    `Las rentas del año comercial ${anioComercial} se declaran en abril de ${anioComercial + 1} con la tasa de ${String(tasaPct).replace('.', ',')} % ` +
    `(${regimen === '14d3' ? 'Pro Pyme 14 D N.º 3' : 'régimen general 14 A'}).`;

  return {
    rli,
    regimen,
    anioComercial,
    tasaPct,
    impuesto,
    ...(ppmDiciembreAnterior !== undefined
      ? { ppmDiciembreAnterior, ppmEneroMarzo, rebajaPpmPct }
      : {}),
    avisoOperacionRenta,
  };
}

const LEY_21850_URL = 'https://www.bcn.cl/leychile/navegar?idNorma=1229250';
const GUIA_IDPC_URL = '/guias/impuesto-primera-categoria-2027-calendario';

export function impuestoPrimeraCategoriaToResults(
  result: ImpuestoPrimeraCategoriaResult,
): CalculatorResult[] {
  const results: CalculatorResult[] = [
    {
      label: 'Impuesto de Primera Categoría (IDPC)',
      value: result.impuesto,
      format: 'CLP',
      highlight: true,
      note: {
        text:
          result.regimen === '14d3'
            ? 'Tasa del régimen Pro Pyme 14 D N.º 3 (Ley 21.755, art. 25, y Ley 21.850). '
            : 'Tasa del régimen general 14 A (Ley 21.850, art. sexto transitorio). ',
        linkText: 'Guía y calendario 2026–2029',
        href: GUIA_IDPC_URL,
        source: { name: 'BCN — Ley 21.850', url: LEY_21850_URL },
      },
    },
    { label: 'Tasa IDPC aplicable', value: result.tasaPct, format: 'percentage' },
    {
      label: 'Renta líquida imponible / utilidad tributaria',
      value: result.rli,
      format: 'CLP',
    },
  ];

  if (result.ppmEneroMarzo !== undefined && result.rebajaPpmPct !== undefined) {
    results.push({
      label: `PPM enero–marzo ${result.anioComercial} con rebaja`,
      value: result.ppmEneroMarzo,
      format: 'CLP',
      note: {
        text: `Rebaja de ${String(result.rebajaPpmPct).replace('.', ',')} % sobre tu PPM de diciembre del año anterior (Ley 21.850, art. séptimo transitorio). La tasa definitiva se confirma en tu propuesta F29 del SII.`,
        source: { name: 'BCN — Ley 21.850', url: LEY_21850_URL },
      },
    });
    results.push({
      label: 'Rebaja transitoria de PPM aplicada',
      value: result.rebajaPpmPct,
      format: 'percentage',
    });
  }

  results.push({
    label: 'Operación Renta y año comercial',
    value: 0,
    format: 'text',
    advisory: true,
    note: {
      text: result.avisoOperacionRenta,
      source: { name: 'BCN — Ley 21.850', url: LEY_21850_URL },
    },
  });

  return results;
}
