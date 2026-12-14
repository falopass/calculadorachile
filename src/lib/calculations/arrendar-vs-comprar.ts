// ============================================
// Calculadora Arrendar vs. Comprar Vivienda (Chile 2026)
// Comparación en moneda real (UF/pesos de hoy) entre arrendar y
// comprar con crédito hipotecario: dividendo francés en UF,
// desembolso inicial (pie + gastos operacionales), flujo mensual,
// desembolso acumulado, patrimonio amortizado y costo neto
// irrecuperable en el horizonte elegido.
// ============================================

import { UF } from '@/lib/values/constants';
import { formatCLP } from '@/lib/formatters';
import type { CalculatorResult } from '@/types/calculator';

/** Referencia editable para gastos operacionales (Conservador, notaría, tasación, escritura, timbres). */
export const GASTOS_OPERACIONALES_DEFAULT_PCT = 2.0;

/** Referencia editable para contribuciones (Ley 17.235) y mantención anual de la vivienda. */
export const CONTRIBUCIONES_MANTENCION_DEFAULT_PCT = 1.0;

export const FUENTE_CMF_GASTOS_HIPOTECARIO =
  'https://www.cmfchile.cl/educa/621/w3-article-967.html';
export const FUENTE_BCCH_UF =
  'https://si3.bcentral.cl/Indicadoressiete/secure/Indicadoresdiarios.aspx';
export const FUENTE_SII_CONTRIBUCIONES =
  'https://www.sii.cl/ayudas/ayudas_por_servicios/2242-reajustes_exenciones-2468.html';
export const FUENTE_DL_3475 =
  'https://www.bcn.cl/leychile/navegar?idNorma=7137';

export type ConclusionArrendarComprar = 'comprar' | 'arrendar' | 'empate';

export interface ArrendarVsComprarInput {
  /** Valor de la propiedad en UF. */
  valorPropiedadUF: number;
  /** Porcentaje de pie inicial (0 a 100%, habitual 10% a 20%). */
  piePct: number;
  /** Tasa anual real del crédito hipotecario en UF (%). */
  tasaAnualHipotecario: number;
  /** Plazo del crédito hipotecario en años (1 a 40). */
  plazoHipotecarioAnos: number;
  /** Arriendo mensual equivalente en CLP. */
  arriendoMensualCLP: number;
  /**
   * Valor UF del día en CLP, inyectado desde `liveValues.uf` en la UI.
   * Si se omite o es <= 0, usa `UF.valor` del snapshot solo como respaldo técnico.
   */
  valorUF?: number;
  /**
   * Gastos operacionales de compraventa e hipoteca como % del valor de la propiedad
   * (tasación, estudio de títulos, escritura, notaría, Conservador de Bienes Raíces e
   * impuesto de timbres y estampillas). Editable; default referencial 2%.
   */
  gastosOperacionalesPct?: number;
  /**
   * Contribuciones y mantención anual estimada como % del valor de la propiedad por año.
   * Editable; default referencial 1% anual.
   */
  contribucionesMantencionAnualPct?: number;
  /** Horizonte de comparación en años (1 a 40). */
  horizonteAnos: number;
}

export interface ArrendarVsComprarResult {
  valorPropiedadUF: number;
  valorPropiedadCLP: number;
  valorUF: number;
  piePct: number;
  pieUF: number;
  pieCLP: number;
  montoCreditoUF: number;
  montoCreditoCLP: number;
  tasaAnualHipotecario: number;
  plazoHipotecarioAnos: number;
  gastosOperacionalesPct: number;
  gastosOperacionalesCLP: number;
  /** Pie + gastos operacionales iniciales requeridos para comprar (CLP). */
  desembolsoInicialCLP: number;
  /** Dividendo mensual base del hipotecario en UF (amortización francesa, 2 decimales). */
  dividendoMensualUF: number;
  /** Dividendo mensual base del hipotecario en CLP (al valor UF recibido). */
  dividendoMensualCLP: number;
  contribucionesMantencionAnualPct: number;
  /** Costo mensual prorrateado de contribuciones y mantención en CLP. */
  contribucionesMantencionMensualCLP: number;
  /** Salida mensual del propietario durante el crédito (`dividendo + contribuciones/mantención`). */
  costoMensualPropietarioCLP: number;
  arriendoMensualCLP: number;
  /** Diferencia mensual de flujo (`costoMensualPropietarioCLP − arriendoMensualCLP`). */
  diferenciaMensualFlujoCLP: number;
  horizonteAnos: number;
  /** Total de dividendos pagados durante el horizonte (CLP reales). */
  dividendosHorizonteCLP: number;
  /** Intereses hipotecarios pagados en el horizonte (costo irrecuperable, CLP reales). */
  interesesHorizonteCLP: number;
  /** Capital amortizado en el horizonte (pasa a patrimonio del dueño, CLP reales). */
  capitalAmortizadoHorizonteCLP: number;
  /** Saldo insoluto del crédito al finalizar el horizonte (CLP reales). */
  saldoRemanenteHorizonteCLP: number;
  /** Patrimonio acumulado en la vivienda al final del horizonte (`pie + capital amortizado`, sin asumir plusvalía). */
  patrimonioAcumuladoHorizonteCLP: number;
  /** Contribuciones y mantención acumuladas en el horizonte (CLP reales). */
  contribucionesMantencionHorizonteCLP: number;
  /** Desembolso total acumulado por comprar en el horizonte (`inicial + dividendos + contribuciones/mantención`). */
  costoAcumuladoComprarCLP: number;
  /** Costo neto irrecuperable de comprar (`gastos operacionales + intereses + contribuciones/mantención`). */
  costoNetoComprarCLP: number;
  /** Gasto acumulado en arriendo en el horizonte (100% irrecuperable, CLP reales). */
  costoAcumuladoArrendarCLP: number;
  /** Diferencia de desembolso acumulado (`costoAcumuladoComprarCLP − costoAcumuladoArrendarCLP`). */
  diferenciaDesembolsoCLP: number;
  /**
   * Diferencia de costo neto irrecuperable (`costoNetoComprarCLP − costoAcumuladoArrendarCLP`).
   * Negativa: comprar ahorra en costo neto. Positiva: arrendar ahorra en costo neto.
   */
  diferenciaCostoNetoCLP: number;
  /** Primer año en que el costo neto acumulado de comprar iguala o baja del arriendo acumulado (o `null` si no ocurre en el plazo evaluado). */
  anioEquilibrioCostoNeto: number | null;
  conclusion: ConclusionArrendarComprar;
  conclusionTexto: string;
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, value));
}

function safeNonNegative(value: number): number {
  return Number.isFinite(value) ? Math.max(0, value) : 0;
}

/**
 * Compara arrendar vs. comprar vivienda en Chile en moneda real (pesos de hoy / UF constante).
 *
 * Supuestos y metodología:
 * - La comparación trabaja en términos reales (al `valorUF` entregado por parámetro): tanto el
 *   dividendo en UF como el arriendo en Chile suelen reajustarse por inflación/UF, lo que evita
 *   asumir una inflación futura especulativa.
 * - Dividendo base mediante amortización francesa en UF (sin seguros bancarios obligatorios de
 *   desgravamen/incendio, que varían por banco y edad).
 * - Separa claramente el **desembolso acumulado** (flujo total de caja) del **costo neto
 *   irrecuperable** (gastos operacionales + intereses + contribuciones/mantención), descontando
 *   el pie y el capital amortizado que quedan como patrimonio en la propiedad sin suponer plusvalía
 *   ni rentabilidad alternativa del pie.
 */
export function calculateArrendarVsComprar(
  input: ArrendarVsComprarInput,
): ArrendarVsComprarResult {
  const valorUF =
    typeof input.valorUF === 'number' && Number.isFinite(input.valorUF) && input.valorUF > 0
      ? input.valorUF
      : UF.valor;

  const valorPropiedadUF = safeNonNegative(input.valorPropiedadUF);
  const piePct = clamp(input.piePct, 0, 100);
  const tasaAnualHipotecario = clamp(input.tasaAnualHipotecario, 0, 50);
  const plazoHipotecarioAnos = clamp(Math.round(input.plazoHipotecarioAnos), 1, 40);
  const horizonteAnos = clamp(Math.round(input.horizonteAnos), 1, 40);
  const arriendoMensualCLP = Math.round(safeNonNegative(input.arriendoMensualCLP));
  const gastosOperacionalesPct = clamp(
    input.gastosOperacionalesPct ?? GASTOS_OPERACIONALES_DEFAULT_PCT,
    0,
    20,
  );
  const contribucionesMantencionAnualPct = clamp(
    input.contribucionesMantencionAnualPct ?? CONTRIBUCIONES_MANTENCION_DEFAULT_PCT,
    0,
    10,
  );

  const valorPropiedadCLP = Math.round(valorPropiedadUF * valorUF);
  const pieUFExacto = valorPropiedadUF * (piePct / 100);
  const pieCLP = Math.round(pieUFExacto * valorUF);
  const montoCreditoUFExacto = Math.max(0, valorPropiedadUF - pieUFExacto);
  const montoCreditoCLP = Math.round(montoCreditoUFExacto * valorUF);

  const gastosOperacionalesUFExacto = valorPropiedadUF * (gastosOperacionalesPct / 100);
  const gastosOperacionalesCLP = Math.round(gastosOperacionalesUFExacto * valorUF);
  const desembolsoInicialCLP = pieCLP + gastosOperacionalesCLP;

  const plazoMeses = plazoHipotecarioAnos * 12;
  const horizonteMeses = horizonteAnos * 12;
  const tasaMensual = tasaAnualHipotecario / 100 / 12;

  let dividendoMensualUFExacto = 0;
  if (montoCreditoUFExacto > 0) {
    dividendoMensualUFExacto =
      tasaMensual === 0
        ? montoCreditoUFExacto / plazoMeses
        : (montoCreditoUFExacto * tasaMensual) /
          -Math.expm1(-plazoMeses * Math.log1p(tasaMensual));
  }

  const dividendoMensualUF = Math.round(dividendoMensualUFExacto * 100) / 100;
  const dividendoMensualCLP = Math.round(dividendoMensualUFExacto * valorUF);

  const contribMantAnualExactoCLP =
    valorPropiedadUF * valorUF * (contribucionesMantencionAnualPct / 100);
  const contribucionesMantencionMensualCLP = Math.round(contribMantAnualExactoCLP / 12);
  const costoMensualPropietarioCLP =
    dividendoMensualCLP + contribucionesMantencionMensualCLP;
  const diferenciaMensualFlujoCLP = costoMensualPropietarioCLP - arriendoMensualCLP;

  // Simulación mes a mes para obtener amortización exacta e hitos anuales.
  const maxMeses = Math.max(horizonteMeses, plazoMeses);
  let saldoUF = montoCreditoUFExacto;
  let interesesAcumUF = 0;
  let capitalAmortizadoAcumUF = 0;
  let dividendosAcumUF = 0;

  let dividendosHorizonteUF = 0;
  let interesesHorizonteUF = 0;
  let capitalAmortizadoHorizonteUF = 0;
  let saldoRemanenteHorizonteUF = montoCreditoUFExacto;
  let anioEquilibrioCostoNeto: number | null = null;

  for (let mes = 1; mes <= maxMeses; mes++) {
    if (mes <= plazoMeses && saldoUF > 1e-9) {
      const interesMes = saldoUF * tasaMensual;
      const pagoMes = Math.min(dividendoMensualUFExacto, saldoUF + interesMes);
      const capitalMes = Math.max(0, pagoMes - interesMes);
      saldoUF = Math.max(0, saldoUF - capitalMes);
      interesesAcumUF += interesMes;
      capitalAmortizadoAcumUF += capitalMes;
      dividendosAcumUF += pagoMes;
    }

    if (mes === horizonteMeses) {
      dividendosHorizonteUF = dividendosAcumUF;
      interesesHorizonteUF = interesesAcumUF;
      capitalAmortizadoHorizonteUF = capitalAmortizadoAcumUF;
      saldoRemanenteHorizonteUF = saldoUF;
    }

    if (mes % 12 === 0 && anioEquilibrioCostoNeto === null && valorPropiedadUF > 0 && arriendoMensualCLP > 0) {
      const anio = mes / 12;
      const costoNetoComprarAnioCLP =
        gastosOperacionalesCLP +
        Math.round(interesesAcumUF * valorUF) +
        Math.round(contribMantAnualExactoCLP * anio);
      const costoArrendarAnioCLP = arriendoMensualCLP * mes;
      if (costoNetoComprarAnioCLP <= costoArrendarAnioCLP) {
        anioEquilibrioCostoNeto = anio;
      }
    }
  }

  const dividendosHorizonteCLP = Math.round(dividendosHorizonteUF * valorUF);
  const interesesHorizonteCLP = Math.round(interesesHorizonteUF * valorUF);
  const capitalAmortizadoHorizonteCLP = Math.round(capitalAmortizadoHorizonteUF * valorUF);
  const saldoRemanenteHorizonteCLP = Math.round(saldoRemanenteHorizonteUF * valorUF);
  const patrimonioAcumuladoHorizonteCLP = pieCLP + capitalAmortizadoHorizonteCLP;
  const contribucionesMantencionHorizonteCLP = Math.round(
    contribMantAnualExactoCLP * horizonteAnos,
  );

  const costoAcumuladoComprarCLP =
    desembolsoInicialCLP +
    dividendosHorizonteCLP +
    contribucionesMantencionHorizonteCLP;
  const costoNetoComprarCLP =
    gastosOperacionalesCLP +
    interesesHorizonteCLP +
    contribucionesMantencionHorizonteCLP;
  const costoAcumuladoArrendarCLP = arriendoMensualCLP * horizonteMeses;

  const diferenciaDesembolsoCLP = costoAcumuladoComprarCLP - costoAcumuladoArrendarCLP;
  const diferenciaCostoNetoCLP = costoNetoComprarCLP - costoAcumuladoArrendarCLP;

  const aniosLabel = horizonteAnos === 1 ? '1 año' : `${horizonteAnos} años`;
  let conclusion: ConclusionArrendarComprar;
  let conclusionTexto: string;

  if (diferenciaCostoNetoCLP < 0) {
    conclusion = 'comprar';
    conclusionTexto = `Comprar conviene más en costo neto a ${aniosLabel}: ahorras ${formatCLP(Math.abs(diferenciaCostoNetoCLP))} en gastos irrecuperables frente a arrendar (descontando pie y capital amortizado).`;
  } else if (diferenciaCostoNetoCLP > 0) {
    conclusion = 'arrendar';
    conclusionTexto = `Arrendar conviene más en costo neto a ${aniosLabel}: ahorras ${formatCLP(diferenciaCostoNetoCLP)} en gastos irrecuperables frente a comprar.`;
  } else {
    conclusion = 'empate';
    conclusionTexto = `Empate en costo neto a ${aniosLabel}: el costo irrecuperable de comprar iguala al arriendo acumulado.`;
  }

  return {
    valorPropiedadUF: Math.round(valorPropiedadUF * 100) / 100,
    valorPropiedadCLP,
    valorUF,
    piePct: Math.round(piePct * 100) / 100,
    pieUF: Math.round(pieUFExacto * 100) / 100,
    pieCLP,
    montoCreditoUF: Math.round(montoCreditoUFExacto * 100) / 100,
    montoCreditoCLP,
    tasaAnualHipotecario: Math.round(tasaAnualHipotecario * 100) / 100,
    plazoHipotecarioAnos,
    gastosOperacionalesPct: Math.round(gastosOperacionalesPct * 100) / 100,
    gastosOperacionalesCLP,
    desembolsoInicialCLP,
    dividendoMensualUF,
    dividendoMensualCLP,
    contribucionesMantencionAnualPct:
      Math.round(contribucionesMantencionAnualPct * 100) / 100,
    contribucionesMantencionMensualCLP,
    costoMensualPropietarioCLP,
    arriendoMensualCLP,
    diferenciaMensualFlujoCLP,
    horizonteAnos,
    dividendosHorizonteCLP,
    interesesHorizonteCLP,
    capitalAmortizadoHorizonteCLP,
    saldoRemanenteHorizonteCLP,
    patrimonioAcumuladoHorizonteCLP,
    contribucionesMantencionHorizonteCLP,
    costoAcumuladoComprarCLP,
    costoNetoComprarCLP,
    costoAcumuladoArrendarCLP,
    diferenciaDesembolsoCLP,
    diferenciaCostoNetoCLP,
    anioEquilibrioCostoNeto,
    conclusion,
    conclusionTexto,
  };
}

export function arrendarVsComprarToResults(
  result: ArrendarVsComprarResult,
): CalculatorResult[] {
  const aniosLabel =
    result.horizonteAnos === 1 ? '1 año' : `${result.horizonteAnos} años`;

  const notaEquilibrio =
    result.anioEquilibrioCostoNeto !== null && result.anioEquilibrioCostoNeto <= result.horizonteAnos
      ? `Punto de equilibrio en costo neto: año ${result.anioEquilibrioCostoNeto} (desde ese año el costo irrecuperable de comprar baja del arriendo acumulado). Comparación en pesos reales con UF = ${formatCLP(Math.round(result.valorUF))}, sin asumir plusvalía ni rentabilidad del pie.`
      : result.anioEquilibrioCostoNeto !== null
        ? `No alcanza equilibrio dentro del horizonte de ${aniosLabel}; recién en el año ${result.anioEquilibrioCostoNeto} el costo irrecuperable de comprar baja del arriendo acumulado. Comparación en pesos reales con UF = ${formatCLP(Math.round(result.valorUF))}, sin asumir plusvalía ni rentabilidad del pie.`
        : `Dentro del plazo evaluado el costo irrecuperable de comprar no alcanza a bajar del arriendo acumulado. Comparación en pesos reales con UF = ${formatCLP(Math.round(result.valorUF))}, sin asumir plusvalía ni rentabilidad del pie.`;

  return [
    {
      label: `Conclusión a ${aniosLabel} (costo neto)`,
      value: Math.abs(result.diferenciaCostoNetoCLP),
      format: 'text',
      textValue: result.conclusionTexto,
      highlight: true,
      note: {
        text: notaEquilibrio,
      },
    },
    {
      label: 'Dividendo mensual estimado (CLP)',
      value: result.dividendoMensualCLP,
      format: 'CLP',
      highlight: true,
      note: {
        text: `Equivale a ${result.dividendoMensualUF.toLocaleString('es-CL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} UF mensuales (sin seguros de desgravamen ni incendio). Para más detalle usa el `,
        linkText: 'simulador de crédito hipotecario',
        href: '/calculadoras/calculadora-credito-hipotecario',
        textAfter: '.',
        source: { name: 'Banco Central — Valor UF', url: FUENTE_BCCH_UF },
      },
    },
    {
      label: 'Desembolso inicial (pie + gastos operacionales)',
      value: result.desembolsoInicialCLP,
      format: 'CLP',
      highlight: true,
      note: {
        text: `Pie (${result.piePct.toLocaleString('es-CL')}% = ${formatCLP(result.pieCLP)}) más gastos operacionales estimados (${result.gastosOperacionalesPct.toLocaleString('es-CL')}% = ${formatCLP(result.gastosOperacionalesCLP)}: tasación, escritura, notaría, Conservador e impuesto de timbres).`,
        source: {
          name: 'CMF Educa — Gastos del crédito hipotecario',
          url: FUENTE_CMF_GASTOS_HIPOTECARIO,
        },
      },
    },
    {
      label: `Costo acumulado de comprar (${aniosLabel}, desembolso total)`,
      value: result.costoAcumuladoComprarCLP,
      format: 'CLP',
      note: {
        text: 'Suma de desembolso inicial, dividendos pagados y contribuciones/mantención durante el horizonte. Incluye pie y capital amortizado que permanecen como patrimonio.',
      },
    },
    {
      label: `Costo neto irrecuperable de comprar (${aniosLabel})`,
      value: result.costoNetoComprarCLP,
      format: 'CLP',
      note: {
        text: 'Solo gastos que no se recuperan: gastos operacionales iniciales, intereses hipotecarios del período y contribuciones/mantención.',
        source: { name: 'SII — Contribuciones Bienes Raíces', url: FUENTE_SII_CONTRIBUCIONES },
      },
    },
    {
      label: `Costo acumulado de arrendar (${aniosLabel})`,
      value: result.costoAcumuladoArrendarCLP,
      format: 'CLP',
      note: {
        text: 'Total pagado en arriendo durante el horizonte en moneda real (pesos de hoy, suponiendo que el arriendo sigue la inflación/UF).',
      },
    },
    {
      label: `Patrimonio acumulado en la vivienda (${aniosLabel})`,
      value: result.patrimonioAcumuladoHorizonteCLP,
      format: 'CLP',
      note: {
        text: `Pie (${formatCLP(result.pieCLP)}) más capital amortizado del crédito (${formatCLP(result.capitalAmortizadoHorizonteCLP)}). Saldo pendiente del crédito: ${formatCLP(result.saldoRemanenteHorizonteCLP)}.`,
      },
    },
    {
      label: 'Costo mensual propietario (dividendo + contrib./mant.)',
      value: result.costoMensualPropietarioCLP,
      format: 'CLP',
      note: {
        text: `Diferencia mensual frente al arriendo (${formatCLP(result.arriendoMensualCLP)}): ${result.diferenciaMensualFlujoCLP >= 0 ? '+' : ''}${formatCLP(result.diferenciaMensualFlujoCLP)} al mes durante la vigencia del crédito.`,
      },
    },
    {
      label: 'Dividendo mensual base (UF)',
      value: result.dividendoMensualUF,
      format: 'UF',
    },
    {
      label: 'Intereses hipotecarios pagados en el horizonte',
      value: result.interesesHorizonteCLP,
      format: 'CLP',
    },
    {
      label: 'Contribuciones y mantención acumuladas',
      value: result.contribucionesMantencionHorizonteCLP,
      format: 'CLP',
      note: {
        text: `Estimado al ${result.contribucionesMantencionAnualPct.toLocaleString('es-CL')}% anual del valor de la propiedad. Puedes estimar tu impuesto territorial exacto en la `,
        linkText: 'calculadora de contribuciones',
        href: '/calculadoras/calculadora-contribuciones',
        textAfter: '.',
      },
    },
    {
      label: 'Valor UF usado en la simulación',
      value: Math.round(result.valorUF),
      format: 'CLP',
      note: {
        text: `Valor exacto aplicado: $${result.valorUF.toLocaleString('es-CL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}.`,
        source: { name: 'Banco Central — Indicadores diarios', url: FUENTE_BCCH_UF },
      },
    },
  ];
}
