// ============================================
// Cálculo de Pagos Provisionales Mensuales (PPM) Chile 2026–2027
// ============================================

import { getRetencionHonorarios } from '@/lib/values/honorarios-anio';
import type { CalculatorResult } from '@/types/calculator';

export type RegimenPPM =
  | 'referencia'
  | '14a_ene_mar_2027'
  | '14a_desde_abril_2027';

export interface PPMInput {
  /** Ingresos brutos anuales sin IVA; para profesionales, honorarios brutos. */
  ingresosBrutosAnuales: number;
  actividad: 'profesional' | 'comercio' | 'transporte' | 'construccion';
  /**
   * Modo de cálculo. `referencia` mantiene las tasas referenciales por
   * actividad; los modos `14a_*` aplican la regla transitoria del art.
   * séptimo transitorio de la Ley 21.850 a contribuyentes del 14 A.
   */
  regimen?: RegimenPPM;
  /** Tasa PPM mensual de diciembre de 2026 (%), informada en la propuesta F29. */
  tasaDiciembre2026?: number;
  /** Tasa recalculada por el SII con IDPC 25,5% desde abril de 2027 (%). */
  tasaRecalculadaF29?: number;
}

export interface PPMResult {
  baseTributable: number;
  tasaPPM: number;
  ppmMensual: number;
  ppmAnual: number;
  actividad: string;
  /** Modo usado, para que la UI muestre las notas correctas. */
  regimen: RegimenPPM;
  /** Rebaja transitoria aplicada sobre la tasa de diciembre previo (%). */
  rebajaPpmPct?: number;
}

const TASAS_PPM: Record<Exclude<PPMInput['actividad'], 'profesional'>, number> = {
  comercio: 1,
  transporte: 0.3,
  construccion: 0.2,
};

const NOMBRES_ACTIVIDAD: Record<PPMInput['actividad'], string> = {
  profesional: 'Profesional / Independiente (2da Categoría)',
  comercio: 'Comercio (1ra Categoría)',
  transporte: 'Transporte (1ra Categoría)',
  construccion: 'Construcción (1ra Categoría)',
};

/** Ley 21.850, art. séptimo transitorio, letra a): rebaja de PPM ene–mar 2027. */
const REBAJA_PPM_14A_ENE_MAR_2027_PCT = 5.56;

/** Redondea tasas a 4 decimales para evitar ruido de punto flotante. */
const redondearTasa = (valor: number) => Math.round(valor * 10000) / 10000;

export function calculatePPM(input: PPMInput): PPMResult {
  const { ingresosBrutosAnuales, actividad } = input;
  const regimen: RegimenPPM = input.regimen ?? 'referencia';

  // Base bruta sin IVA, sin deducir gastos: https://www.sii.cl/preguntas_frecuentes/impuestos_mensuales/001_130_1908.htm
  const baseTributable = Math.max(0, ingresosBrutosAnuales);

  let tasaPPM: number;
  let actividadNombre: string = NOMBRES_ACTIVIDAD[actividad];
  let rebajaPpmPct: number | undefined;

  if (regimen === '14a_ene_mar_2027') {
    // Rebaja porcentual sobre la tasa de PPM de diciembre de 2026.
    const tasaBase = Math.max(0, input.tasaDiciembre2026 ?? 0);
    rebajaPpmPct = REBAJA_PPM_14A_ENE_MAR_2027_PCT;
    tasaPPM = redondearTasa(tasaBase * (1 - REBAJA_PPM_14A_ENE_MAR_2027_PCT / 100));
    actividadNombre = 'Régimen 14 A — Primera Categoría';
  } else if (regimen === '14a_desde_abril_2027') {
    // El SII recalcula la tasa con el IDPC de 25,5%; se usa la tasa que
    // aparezca en la propuesta F29 del contribuyente.
    tasaPPM = redondearTasa(Math.max(0, input.tasaRecalculadaF29 ?? 0));
    actividadNombre = 'Régimen 14 A — Primera Categoría';
  } else {
    tasaPPM = actividad === 'profesional' ? getRetencionHonorarios() : TASAS_PPM[actividad];
  }

  const ppmAnual = Math.round(baseTributable * (tasaPPM / 100));
  const ppmMensual = Math.round(ppmAnual / 12);

  return {
    baseTributable,
    tasaPPM,
    ppmMensual,
    ppmAnual,
    actividad: actividadNombre,
    regimen,
    ...(rebajaPpmPct !== undefined ? { rebajaPpmPct } : {}),
  };
}

const LEY_21850_URL = 'https://www.bcn.cl/leychile/navegar?idNorma=1229250';

/**
 * Convierte el resultado a formato de CalculatorResult[]
 */
export function ppmToResults(result: PPMResult): CalculatorResult[] {
  const results: CalculatorResult[] = [
    { label: 'PPM Mensual', value: result.ppmMensual, format: 'CLP', highlight: true },
    { label: 'PPM Anual', value: result.ppmAnual, format: 'CLP' },
    { label: 'Base Tributable', value: result.baseTributable, format: 'CLP' },
    {
      label: 'Tasa PPM',
      value: result.tasaPPM,
      format: 'percentage',
      ...(result.regimen === '14a_ene_mar_2027'
        ? {
            note: {
              text: `Tasa de diciembre de 2026 reducida en ${result.rebajaPpmPct}% (Ley 21.850, art. séptimo transitorio). La tasa definitiva se confirma en tu propuesta F29 del SII. `,
              linkText: 'Calcula el IDPC 2027',
              href: '/calculadoras/calculadora-impuesto-primera-categoria',
              source: { name: 'BCN — Ley 21.850', url: LEY_21850_URL },
            },
          }
        : result.regimen === '14a_desde_abril_2027'
          ? {
              note: {
                text: 'Desde abril de 2027 el SII recalcula tu PPM con el IDPC de 25,5 %; verifica la tasa definitiva en tu F29. ',
                linkText: 'Calcula el IDPC 2027',
                href: '/calculadoras/calculadora-impuesto-primera-categoria',
                source: { name: 'BCN — Ley 21.850', url: LEY_21850_URL },
              },
            }
          : {}),
    },
  ];

  return results;
}
