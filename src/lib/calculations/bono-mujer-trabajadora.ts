// ============================================
// Calculadora Bono al Trabajo de la Mujer (BTM — Chile 2026)
// Base legal: Ley N° 20.595 (art. 21) y Ley N° 20.338 (arts. 1–4),
// con tramos oficiales SENCE 2026 reajustados por IPC.
// Transición normativa: Ley N° 21.808 (Subsidio Unificado de Empleo, SUE)
// cerró nuevas postulaciones al BTM; esta calculadora permite simular y
// verificar liquidaciones, anticipos mensuales (75%) y reliquidación anual.
// ============================================

import { formatCLP } from '@/lib/formatters';
import type { CalculatorResult } from '@/types/calculator';

/**
 * Tramos oficiales de renta bruta mensual 2026 publicados por SENCE
 * para el Bono al Trabajo de la Mujer (BTM) y SEJ (reajustados por IPC).
 * Fuente: https://sence.gob.cl/subsidio/bono-al-trabajo-de-la-mujer
 */
export const BTM_TRAMOS_MENSUAL_2026 = {
  /** Tramo A (creciente): renta bruta mensual <= $304.386 */
  tramoAMax: 304_386,
  /** Tramo B (constante): renta bruta mensual > $304.386 y <= $380.482 */
  tramoBMax: 380_482,
  /** Tramo C (decreciente): renta bruta mensual > $380.482 e inferior a $684.868 */
  tramoCMax: 684_868,
} as const;

/**
 * Tramos oficiales de renta bruta anual 2026 publicados por SENCE
 * para el Bono al Trabajo de la Mujer (BTM).
 * Fuente: https://sence.gob.cl/subsidio/bono-al-trabajo-de-la-mujer
 */
export const BTM_TRAMOS_ANUAL_2026 = {
  /** Tramo A (creciente): renta bruta anual <= $3.652.631 */
  tramoAMax: 3_652_631,
  /** Tramo B (constante): renta bruta anual > $3.652.631 y <= $4.565.789 */
  tramoBMax: 4_565_789,
  /** Tramo C (decreciente): renta bruta anual > $4.565.789 e inferior a $8.218.418 */
  tramoCMax: 8_218_418,
} as const;

/** Porcentaje total legal del subsidio (trabajadora 2/3 + empleador 1/3, Ley 20.338 art. 3). */
export const BTM_TASA_TOTAL_PCT = 30;

/** Fracción del subsidio que recibe la trabajadora (2/3 del 30% = 20%). */
export const BTM_TASA_TRABAJADORA_PCT = 20;

/** Fracción del subsidio que recibe el empleador en trabajadoras dependientes (1/3 del 30% = 10%). */
export const BTM_TASA_EMPLEADOR_PCT = 10;

/** Porcentaje pagado como anticipo provisional mensual (años 1 a 3); el 25% restante se reliquida en agosto. */
export const BTM_ANTICIPO_MENSUAL_PCT = 75;

/** Saldo retenido para la reliquidación anual en agosto cuando se opta por pago mensual. */
export const BTM_RELIQUIDACION_ANUAL_PCT = 25;

/** Rango etario legal del BTM: 25 años hasta 59 años y 11 meses (Ley 20.595 art. 21). */
export const BTM_EDAD_MIN = 25;
export const BTM_EDAD_MAX = 59;

/** Topes máximos oficiales 2026 para la trabajadora (Tramo B). */
export const BTM_MAX_DEVENGADO_MENSUAL_2026 = Math.round(
  BTM_TRAMOS_MENSUAL_2026.tramoAMax * (BTM_TASA_TRABAJADORA_PCT / 100),
); // $60.877
export const BTM_MAX_ANTICIPO_MENSUAL_2026 = Math.round(
  BTM_TRAMOS_MENSUAL_2026.tramoAMax *
    (BTM_TASA_TRABAJADORA_PCT / 100) *
    (BTM_ANTICIPO_MENSUAL_PCT / 100),
); // $45.658 (cifra oficial SENCE 2026)
export const BTM_MAX_ANUAL_2026 = Math.round(
  BTM_TRAMOS_ANUAL_2026.tramoAMax * (BTM_TASA_TRABAJADORA_PCT / 100),
); // $730.526

export const FUENTE_SENCE_BTM =
  'https://sence.gob.cl/subsidio/bono-al-trabajo-de-la-mujer';
export const FUENTE_SENCE_FAQ =
  'https://sence.gob.cl/personas/subsidio-preguntas-frecuentes';
export const FUENTE_CHILEATIENDE_BTM =
  'https://www.chileatiende.gob.cl/fichas/12725-pago-anual-bono-al-trabajo-de-la-mujer-btm';
export const FUENTE_LEY_20338 =
  'https://www.bcn.cl/leychile/navegar?idNorma=288479';
export const FUENTE_LEY_20595 =
  'https://www.bcn.cl/leychile/navegar?idNorma=1040157';
export const FUENTE_LEY_21808 =
  'https://www.bcn.cl/leychile/navegar?idNorma=1222281';

export type ModalidadPagoBTM = 'mensual' | 'anual';
export type TipoTrabajadoraBTM = 'dependiente' | 'independiente';
export type TramoBTM = 'A' | 'B' | 'C' | 'fuera_tramo';

export interface BonoMujerTrabajadoraInput {
  /** Renta bruta del período en CLP (mensual si `modalidadPago === 'mensual'`, anual si `'anual'`). */
  rentaBruta: number;
  /** Modalidad de cálculo: `'mensual'` (anticipo 75% + reliquidación 25%) o `'anual'` (100% en agosto). */
  modalidadPago?: ModalidadPagoBTM;
  /** Tipo de trabajadora: `'dependiente'` (con aporte empleador 1/3) o `'independiente'` (solo pago anual, sin aporte empleador). */
  tipoTrabajadora?: TipoTrabajadoraBTM;
  /** Edad actual en años para verificación orientativa del rango legal (25 a 59 años y 11 meses). */
  edad?: number;
}

export interface BonoMujerTrabajadoraResult {
  rentaBruta: number;
  modalidadPago: ModalidadPagoBTM;
  tipoTrabajadora: TipoTrabajadoraBTM;
  /** Edad ingresada (entero en años) o null si no se informó. */
  edad: number | null;
  /** True si la edad está entre 25 y 59 años (o no se informó edad). */
  cumpleEdad: boolean;
  /** Tramo SENCE 2026 resultante según la renta bruta del período. */
  tramo: TramoBTM;
  tramoDescripcion: string;
  topeTramoA: number;
  topeTramoB: number;
  topeTramoC: number;
  /** Beneficio devengado 100% para la trabajadora en el período (2/3 del subsidio total = curva 20%). */
  subsidioTrabajadoraTotal: number;
  /** Anticipo provisional mensual (75% del beneficio mensual) para trabajadoras dependientes en modalidad mensual. */
  anticipoMensual75: number;
  /** Saldo mensual (25%) reservado para la reliquidación anual de agosto (en independientes mensuales, 100% pasa a anual). */
  reliquidacionAnual25: number;
  /** Referencia anual de beneficio trabajadora (100% en modalidad anual; 12 meses iguales en modalidad mensual). */
  pagoAnualEstimadoTrabajadora: number;
  /** Aporte del empleador (1/3 del subsidio total = curva 10%); $0 para independientes o fuera de requisitos. */
  subsidioEmpleador: number;
  /** Suma del subsidio trabajadora (2/3) y empleador (1/3). */
  subsidioTotalCombinado: number;
  /** Beneficio devengado trabajadora como porcentaje de su renta bruta (% con 1 decimal). */
  porcentajeEfectivoTrabajadora: number;
  /** Avisos YMYL y observaciones normativas aplicables al caso simulado. */
  avisos: string[];
}

function safeNonNegativeInt(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.round(value)) : 0;
}

const TRAMO_DESCRIPCIONES: Record<TramoBTM, string> = {
  A: 'Tramo A (creciente: 20% trabajadora + 10% empleador)',
  B: 'Tramo B (constante: tope máximo del subsidio)',
  C: 'Tramo C (decreciente hasta el tope legal)',
  fuera_tramo: 'Fuera de tramo (renta en $0 o igual/superior al tope legal)',
};

/**
 * Estima el Bono al Trabajo de la Mujer (BTM — Ley N° 20.595 y Ley N° 20.338)
 * aplicando los tramos oficiales SENCE 2026 (mensual y anual).
 *
 * Fórmula legal (Ley 20.338 art. 3, aplicable al BTM por remisión del art. 21 de la Ley 20.595):
 * - Total subsidio = 30% sobre base de tramo: 2/3 para la trabajadora (20%) y 1/3 para el empleador (10%, solo dependientes).
 * - Tramo A (0 < R <= T_A): base = R (creciente).
 * - Tramo B (T_A < R <= T_B): base = T_A (constante; tope mensual trabajadora 100% = $60.877, anticipo 75% = $45.658; anual = $730.526).
 * - Tramo C (T_B < R < T_C): base = T_A × (T_C − R) / (T_C − T_B) (decreciente lineal hasta $0 en T_C).
 *   En mensual 2026, T_C − T_B = 684.868 − 380.482 = 304.386 = T_A, por lo que base = T_C − R exacto.
 * - R >= T_C o R <= 0: sin subsidio ($0).
 *
 * Restricciones reflejadas:
 * - Edad orientativa: 25 a 59 años y 11 meses (enteros 25..59). Si está fuera de rango, los montos se devuelven en $0 con aviso.
 * - Independientes: sin aporte empleador ($0) y solo acceden a modalidad de pago anual en agosto (sin anticipo mensual del 75%).
 * - Transición SUE (Ley 21.808): nuevas postulaciones al BTM cerradas; válido como simulador orientativo de liquidaciones/reliquidaciones.
 */
export function calculateBonoMujerTrabajadora(
  input: BonoMujerTrabajadoraInput,
): BonoMujerTrabajadoraResult {
  const rentaBruta = safeNonNegativeInt(input.rentaBruta);
  const modalidadPago: ModalidadPagoBTM =
    input.modalidadPago === 'anual' ? 'anual' : 'mensual';
  const tipoTrabajadora: TipoTrabajadoraBTM =
    input.tipoTrabajadora === 'independiente' ? 'independiente' : 'dependiente';

  const edad =
    input.edad !== undefined && Number.isFinite(input.edad) && input.edad > 0
      ? Math.floor(input.edad)
      : null;
  const cumpleEdad =
    input.edad === undefined || (edad !== null && edad >= BTM_EDAD_MIN && edad <= BTM_EDAD_MAX);

  const tramos =
    modalidadPago === 'mensual' ? BTM_TRAMOS_MENSUAL_2026 : BTM_TRAMOS_ANUAL_2026;
  const { tramoAMax: topeTramoA, tramoBMax: topeTramoB, tramoCMax: topeTramoC } = tramos;

  let tramo: TramoBTM = 'fuera_tramo';
  let baseSubsidio = 0;

  if (rentaBruta > 0 && rentaBruta < topeTramoC) {
    if (rentaBruta <= topeTramoA) {
      tramo = 'A';
      baseSubsidio = rentaBruta;
    } else if (rentaBruta <= topeTramoB) {
      tramo = 'B';
      baseSubsidio = topeTramoA;
    } else {
      tramo = 'C';
      baseSubsidio = topeTramoA * ((topeTramoC - rentaBruta) / (topeTramoC - topeTramoB));
    }
  }

  const avisos: string[] = [];

  if (!cumpleEdad && edad === null) avisos.push('Ingresa una edad válida para verificar el beneficio.');
  if (!cumpleEdad && edad !== null) {
    if (edad < BTM_EDAD_MIN) {
      avisos.push(
        `Con ${edad} años estás bajo la edad mínima legal del BTM (${BTM_EDAD_MIN} años). Para jóvenes de 18 a 24 años revisa el Subsidio Unificado de Empleo (SUE, Ley 21.808).`,
      );
    } else {
      avisos.push(
        `Con ${edad} años superas el límite legal del BTM (hasta 59 años y 11 meses). Personas desde 55 años pueden evaluar el Subsidio Unificado de Empleo (SUE, Ley 21.808).`,
      );
    }
  }

  if (rentaBruta >= topeTramoC) {
    avisos.push(
      `La renta bruta ingresada (${formatCLP(rentaBruta)}) alcanza o supera el tope legal ${modalidadPago === 'mensual' ? 'mensual' : 'anual'} de ${formatCLP(topeTramoC)}, por lo que no corresponde subsidio en este período.`,
    );
  }

  if (tipoTrabajadora === 'independiente' && modalidadPago === 'mensual') {
    avisos.push(
      'Las trabajadoras independientes (honorarios) no reciben anticipos mensuales del 75%: SENCE liquida el 100% en un pago anual único en agosto previa acreditación de rentas (Art. 42 N° 2 LIR) y cotizaciones al día.',
    );
  }

  avisos.push(
    'Aviso normativo SUE (Ley 21.808): SENCE cerró nuevas postulaciones al BTM por la entrada en vigencia del Subsidio Unificado de Empleo (SUE). Esta herramienta estima liquidaciones y tramos SENCE 2026, y no verifica tu 40% en el Registro Social de Hogares (RSH) ni el pago de cotizaciones.',
  );

  const elegibleCalculo = cumpleEdad && baseSubsidio > 0;

  const subsidioTrabajadoraTotal = elegibleCalculo
    ? Math.round(baseSubsidio * (BTM_TASA_TRABAJADORA_PCT / 100))
    : 0;

  const subsidioEmpleador =
    elegibleCalculo && tipoTrabajadora === 'dependiente'
      ? Math.round(baseSubsidio * (BTM_TASA_EMPLEADOR_PCT / 100))
      : 0;

  let anticipoMensual75 = 0;
  let reliquidacionAnual25 = 0;
  let pagoAnualEstimadoTrabajadora = 0;

  if (modalidadPago === 'mensual') {
    if (tipoTrabajadora === 'dependiente') {
      anticipoMensual75 = elegibleCalculo
        ? Math.round(
            baseSubsidio *
              (BTM_TASA_TRABAJADORA_PCT / 100) *
              (BTM_ANTICIPO_MENSUAL_PCT / 100),
          )
        : 0;
      reliquidacionAnual25 = Math.max(0, subsidioTrabajadoraTotal - anticipoMensual75);
    } else {
      anticipoMensual75 = 0;
      reliquidacionAnual25 = subsidioTrabajadoraTotal;
    }
    pagoAnualEstimadoTrabajadora = subsidioTrabajadoraTotal * 12;
  } else {
    anticipoMensual75 = 0;
    reliquidacionAnual25 = 0;
    pagoAnualEstimadoTrabajadora = subsidioTrabajadoraTotal;
  }

  const subsidioTotalCombinado = subsidioTrabajadoraTotal + subsidioEmpleador;
  const porcentajeEfectivoTrabajadora =
    rentaBruta > 0
      ? Math.round((subsidioTrabajadoraTotal / rentaBruta) * 1000) / 10
      : 0;

  return {
    rentaBruta,
    modalidadPago,
    tipoTrabajadora,
    edad,
    cumpleEdad,
    tramo,
    tramoDescripcion: TRAMO_DESCRIPCIONES[tramo],
    topeTramoA,
    topeTramoB,
    topeTramoC,
    subsidioTrabajadoraTotal,
    anticipoMensual75,
    reliquidacionAnual25,
    pagoAnualEstimadoTrabajadora,
    subsidioEmpleador,
    subsidioTotalCombinado,
    porcentajeEfectivoTrabajadora,
    avisos,
  };
}

export function bonoMujerTrabajadoraToResults(
  result: BonoMujerTrabajadoraResult,
): CalculatorResult[] {
  const results: CalculatorResult[] = [];

  if (result.modalidadPago === 'mensual') {
    if (result.tipoTrabajadora === 'dependiente') {
      results.push({
        label: 'Anticipo mensual trabajadora (75%)',
        value: result.anticipoMensual75,
        format: 'CLP',
        highlight: true,
        note: {
          text: 'Pago provisional mensual equivalente al 75% del beneficio (años 1 a 3; desde el 4.° año SENCE reduce el anticipo al 50%). Sujeto a reliquidación anual en agosto, pudiendo existir saldo a favor o devolución si varían tus rentas.',
          source: { name: 'SENCE — Bono al Trabajo de la Mujer', url: FUENTE_SENCE_BTM },
        },
      });
      results.push({
        label: 'Saldo mensual para reliquidación anual (25%)',
        value: result.reliquidacionAnual25,
        format: 'CLP',
        note: {
          text: 'Fracción mensual retenida (25%) que se liquida en el pago anual de agosto una vez consolidadas todas las rentas del año.',
        },
      });
      results.push({
        label: 'Beneficio mensual devengado trabajadora (100%)',
        value: result.subsidioTrabajadoraTotal,
        format: 'CLP',
        highlight: true,
        note: {
          text: 'Corresponde a 2/3 del subsidio total (20% sobre la base de tramo según Ley 20.338 art. 3 y Ley 20.595 art. 21).',
          source: { name: 'BCN Ley Chile — Ley 20.338', url: FUENTE_LEY_20338 },
        },
      });
    } else {
      results.push({
        label: 'Beneficio mensual devengado (pago anual en agosto)',
        value: result.subsidioTrabajadoraTotal,
        format: 'CLP',
        highlight: true,
        note: {
          text: 'Las trabajadoras independientes no reciben anticipo mensual (75%): el 100% devengado se liquida en el pago anual de agosto con boletas y cotizaciones al día.',
          source: { name: 'SENCE — Bono al Trabajo de la Mujer', url: FUENTE_SENCE_BTM },
        },
      });
    }

    results.push({
      label: 'Proyección anual trabajadora (12 meses iguales)',
      value: result.pagoAnualEstimadoTrabajadora,
      format: 'CLP',
      note: {
        text: 'Estimación orientativa multiplicando 12 meses con igual renta bruta; el pago anual real se calcula sobre la suma anual de rentas brutas.',
      },
    });
  } else {
    results.push({
      label: 'Pago anual estimado trabajadora (100%)',
      value: result.pagoAnualEstimadoTrabajadora,
      format: 'CLP',
      highlight: true,
      note: {
        text: 'Pago único anual en agosto según tramos SENCE 2026 (2/3 del subsidio total, tope $730.526 en Tramo B). Sin riesgo de devolución por anticipos mensuales.',
        source: { name: 'ChileAtiende — Pago anual BTM', url: FUENTE_CHILEATIENDE_BTM },
      },
    });
  }

  results.push({
    label: 'Tramo SENCE 2026',
    value: 0,
    format: 'text',
    textValue: result.tramoDescripcion,
    note: {
      text: `Topes ${result.modalidadPago === 'mensual' ? 'mensuales' : 'anuales'} SENCE 2026: Tramo A hasta ${formatCLP(result.topeTramoA)}, Tramo B hasta ${formatCLP(result.topeTramoB)} y Tramo C inferior a ${formatCLP(result.topeTramoC)}.`,
      source: { name: 'SENCE — Preguntas frecuentes', url: FUENTE_SENCE_FAQ },
    },
  });

  results.push({
    label: 'Aporte empleador (1/3 del subsidio)',
    value: result.subsidioEmpleador,
    format: 'CLP',
    note: {
      text:
        result.tipoTrabajadora === 'dependiente'
          ? 'Corresponde a 1/3 del subsidio total (10% sobre base de tramo) pagado al empleador cuando mantiene las cotizaciones pagadas dentro de plazo.'
          : 'En modalidad independiente (honorarios) no existe empleador, por lo que este componente es $0.',
      source: { name: 'BCN Ley Chile — Ley 20.338', url: FUENTE_LEY_20338 },
    },
  });

  results.push({
    label: 'Subsidio total combinado (trabajadora + empleador)',
    value: result.subsidioTotalCombinado,
    format: 'CLP',
    note: {
      text: 'Suma del beneficio de la trabajadora (2/3) y el incentivo al empleador (1/3 si es dependiente).',
    },
  });

  results.push({
    label: 'Porcentaje efectivo sobre renta bruta (trabajadora)',
    value: result.porcentajeEfectivoTrabajadora,
    format: 'percentage',
  });

  if (!result.cumpleEdad) {
    results.push({
      label: 'Verificación orientativa de edad (25–59 años)',
      value: 0,
      format: 'text',
      advisory: true,
      textValue: result.edad === null
        ? 'Ingresa una edad válida para verificar el beneficio.'
        : `Edad ingresada (${result.edad} años) fuera del rango legal BTM (25 a 59 años y 11 meses)`,
      note: {
        text: 'El BTM exige entre 25 años y 59 años con 11 meses. Para revisar el nuevo régimen vigente desde octubre de 2026, prueba la ',
        linkText: 'calculadora del Subsidio Unificado de Empleo (SUE)',
        href: '/calculadoras/calculadora-subsidio-unificado-empleo',
        textAfter: '.',
      },
    });
  }

  results.push({
    label: 'Disclaimer YMYL y transición al SUE (Ley 21.808)',
    value: 0,
    format: 'text',
    advisory: true,
    textValue:
      'Estimación orientativa: no valida RSH 40% ni cotizaciones en SENCE; nuevas postulaciones migraron al SUE.',
    note: {
      text: 'SENCE cerró nuevas postulaciones al BTM tras la Ley 21.808 (vigente desde el 1 de octubre de 2026). Si buscas postular por primera vez, evalúa tu caso en la ',
      linkText: 'calculadora del Subsidio Unificado de Empleo (SUE)',
      href: '/calculadoras/calculadora-subsidio-unificado-empleo',
      textAfter:
        '. Para beneficiarias anteriores, las liquidaciones y reclamos vigentes se revisan solo en SENCE.',
      source: { name: 'BCN Ley Chile — Ley 21.808', url: FUENTE_LEY_21808 },
    },
  });

  return results;
}
