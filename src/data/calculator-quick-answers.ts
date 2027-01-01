// ============================================
// Quick Answers por calculadora (SSR)
// ----------------------------------------------
// Contenido "answer-first" para las calculadoras
// con más tracción: un H1 orientado a la tarea,
// un lead con la respuesta directa y un ejemplo
// tabulado calculado con las funciones puras del
// repo (nunca montos escritos a mano).
//
// Regla YMYL: los leads solo afirman lo que ya
// está documentado en `constants.ts`,
// `calculator-methodologies.ts`, las FAQ del
// catálogo o los artículos/guías del repo.
// ============================================

import { formatCLP, formatPercentage, formatUF } from '@/lib/formatters';
import { getOceanoAzulQuickAnswer } from '@/data/oceano-azul-2027';
import { buildCreditoCaeQuickAnswerV2 } from '@/data/upgrades-bloque13-definitions';
import {
  formatCLP2,
  formatDDMMYYYY,
  MESES_ES_CL,
  toSantiagoParts,
} from '@/lib/seo/live-value-title';
import {
  INGRESO_MINIMO,
  getIngresoMinimoVigente,
  JORNADA_LEGAL,
  getTramoJornadaLegal,
  getProximoCambioJornada,
  ARANCEL_NOTARIOS,
  ASIGNACION_FAMILIAR_2026,
  CONTRIBUCIONES_BIENES_RAICES,
  TOPE_IMPOSITIVO,
  UTM,
  VERIFICACION_VALORES,
  INDEMNIZACION,
  SEGURO_CESANTIA_BENEFICIOS,
  AGUINALDO_2026,
  AGUINALDO_PENSIONADOS_IPS_2026,
  PLUSVALIA_INMOBILIARIA,
  HORAS_EXTRA,
  PENSION_ALIMENTOS,
  PERMISO_CIRCULACION,
  IVA,
  REAL_BRASILENO,
  SOL_PERUANO,
  PESO_COLOMBIANO,
  PESO_MEXICANO,
  BOLIVIANO,
  PESO_ARGENTINO,
  AFP_OBLIGATORIA_PCT,
  SALUD,
  SEGURO_CESANTIA,
  SUBSIDIO_UNIFICADO_EMPLEO,
} from '@/lib/values/constants';
import { calculateSubsidioUnificadoEmpleo } from '@/lib/calculations/subsidio-unificado-empleo';
import { calculateSemanaCorrida, DT_SEMANA_CORRIDA_URL } from '@/lib/calculations/semana-corrida';
import { calculateContribuciones } from '@/lib/calculations/contribuciones';
import { calculateCreditoCAE } from '@/lib/calculations/credito-cae';
import { calculatePatenteComercial } from '@/lib/calculations/patente-comercial';
import { calculateIVA } from '@/lib/calculations/iva';
import { calculateComparadorAFP } from '@/lib/calculations/comparador-afp';
import { calculatePPM } from '@/lib/calculations/ppm';
import { calculateRentaLiquida } from '@/lib/calculations/renta-liquida';
import { calculateMultasTransito } from '@/lib/calculations/multas-transito';
import { obtenerUtmVigenteSantiago } from '@/app/utm/multas-y-partes/utm-vigente';
import { calculateBoletaHonorarios } from '@/lib/calculations/boleta-honorarios';
import { calculateCreditoAutomotriz } from '@/lib/calculations/credito-automotriz';
import { calculateCreditoHipotecario } from '@/lib/calculations/credito-hipotecario';
import { calculateCostoNotaria } from '@/lib/calculations/costo-notaria';
import { calculateReajusteArriendo } from '@/lib/calculations/reajuste-arriendo';
import { calculateAsignacionFamiliar } from '@/lib/calculations/asignacion-familiar';
import { calculateValorHoraTrabajo } from '@/lib/calculations/valor-hora-trabajo';
import { calculatePensionAlimenticia } from '@/lib/calculations/pension-alimenticia';
import { calculateVacaciones } from '@/lib/calculations/vacaciones';
import { calculateFeriadoProgresivo } from '@/lib/calculations/feriado-progresivo';
import { calculateGratificacion } from '@/lib/calculations/gratificacion';
import { topeGratificacion } from '@/lib/values/gratificacion-tope';
import { calculateImpuestoSegundaCategoria } from '@/lib/calculations/impuesto-segunda-categoria';
import {
  calculateSueldoLiquido,
  calculateSueldoBrutoFromLiquido,
} from '@/lib/calculations/sueldo-liquido';
import { calculateHorasExtra } from '@/lib/calculations/horas-extra';
import { calculateFiniquito } from '@/lib/calculations/finiquito';
import { calculateIndemnizacion } from '@/lib/calculations/indemnizacion';
import { calculateUTMCLP } from '@/lib/calculations/utm-clp';
import { calculateUFCLP } from '@/lib/calculations/uf-clp';
import { calculateSueldoPartTime } from '@/lib/calculations/sueldo-part-time';
import { VMHC_2026 } from '@/lib/calculations/sueldo-docente';
import {
  calculateDivisaViajeClp,
  isDivisaViajePresentableComoHoy,
} from '@/lib/calculations/divisa-viaje-clp';
import { isPesoArgentinoPresentableComoHoy } from '@/lib/calculations/peso-argentino-clp';
import { calculateFactorHoraExtra } from '@/lib/calculations/factor-hora-extra';
import { REAJUSTE } from '@/lib/q1-2027/reajuste-sector-publico';
import { calculateTopeImponible } from '@/lib/calculations/tope-imponible-90-uf';
import { calculateSueldoCasaParticular } from '@/lib/calculations/sueldo-casa-particular';
import { calculateLicenciaMedica } from '@/lib/calculations/licencia-medica';
import { calculateSeguroCesantia } from '@/lib/calculations/seguro-cesantia';
import { calculateCalculadoraFechas } from '@/lib/calculations/calculadora-fechas';
import { calculateCalculadoraHoras, formatHorasMinutos } from '@/lib/calculations/calculadora-horas';
import { calculateCuentaLuz } from '@/lib/calculations/cuenta-luz';
import { FUENTE_TARIFA_LUZ, KWH_CUENTA_TIPO, PERIODOS_LUZ } from '@/lib/values/tarifa-luz';
import { calculateIMC } from '@/lib/calculations/imc';
import {
  calculatePorcentaje,
  FUENTE_DECRETO_38_PPUM,
  FUENTE_SERNAC_OFERTAS,
  FUENTE_SERNAC_PPUM,
} from '@/lib/calculations/porcentaje';
import { calculatePromedioNotas } from '@/lib/calculations/promedio-notas';
import {
  ANIO_PEAJES_VIAJE,
  BENCINA_REFERENCIA,
  calculateCostoViaje,
  FUENTE_MOP_PEAJES,
  RUTAS_VIAJE_PRESET,
  type RutaPresetId,
} from '@/lib/calculations/costo-viaje';
import {
  calculateCostoTag,
  FACTOR_PTT_SIN_TAG_URBANO,
  FUENTE_LEY_TRANSITO_ART_114,
  FUENTE_MOP_TAG,
  FUENTE_PASASTE_SIN_TAG,
  MULTA_SIN_TAG_ART_114_UTM,
  PLAZO_REGULARIZACION_SIN_TAG_DIAS,
} from '@/lib/calculations/costo-tag';
import {
  calculateCuotasTarjetaCredito,
  FUENTE_CMF_TARJETA,
  FUENTE_DL_3475,
  FUENTE_SERNAC_CAE,
  TIMBRES_TASA_MENSUAL_PCT,
  TIMBRES_TOPE_PCT,
} from '@/lib/calculations/cuotas-tarjeta-credito';
import {
  ARANCEL_DECLARACION_CONSENSUAL_2026,
  ARANCEL_INSCRIPCION_RVM_2026,
  calculateTransferenciaAutoUsado,
  FUENTE_DE_690_2026,
  FUENTE_DL_3063,
  FUENTE_SII_TASACION,
  IMPUESTO_TRANSFERENCIA_PCT,
} from '@/lib/calculations/transferencia-auto-usado';
import {
  calculateCostoMensualAuto,
  FUENTE_CNE_COMBUSTIBLES,
} from '@/lib/calculations/costo-mensual-auto';
import {
  calculateArrendarVsComprar,
  FUENTE_CMF_GASTOS_HIPOTECARIO,
} from '@/lib/calculations/arrendar-vs-comprar';
import {
  calculateNotaParaAprobar,
  DECRETO_67_URL,
} from '@/lib/calculations/nota-para-aprobar';
import { calculateAsadoChileno } from '@/lib/calculations/asado-chileno';
import {
  calculateDividirCuenta,
  LEY_20918_URL,
} from '@/lib/calculations/dividir-cuenta';
import { AFP, RETENCION_HONORARIOS_CALENDARIO } from '@/lib/values/constants';
import {
  contextoHonorarios,
  formatTasa,
  getRetencionHonorarios,
} from '@/lib/values/honorarios-anio';
import {
  calculateComprasInternacionales,
  DERECHO_AD_VALOREM_GENERAL,
  FUENTE_ADUANAS,
  FUENTE_SII_IVA_BIENES,
  FUENTE_SII_PLATAFORMAS_INSCRITAS,
  UMBRAL_REGIMEN_ESPECIAL_USD,
} from '@/lib/calculations/compras-internacionales';
import { PAES } from '@/lib/values/educacion';
import { puntajeNem } from '@/lib/calculations/ponderado-paes';
import { calculatePuntajeNemRanking } from '@/lib/calculations/puntaje-nem-ranking';
import {
  IPC_FECHA_PUBLICACION,
  IPC_FUENTE_URL,
  IPC_METODOLOGIA_URL,
  IPC_ULTIMO_MES,
  ipcIndiceMes,
  variacionIpcEntreMeses,
} from '@/lib/values/ipc-serie';

export interface QuickAnswerLink {
  text: string;
  href: string;
}

/** Fragmento del lead: texto plano o enlace a una fuente oficial. */
export type QuickAnswerPart = string | QuickAnswerLink;

export interface QuickAnswer {
  /** H1 de la página; si se omite se usa `calculator.name`. */
  h1?: string;
  /** Ancla durable del bloque de respuesta directa. */
  anchorId?: string;
  /** Párrafo con la respuesta directa, bajo el header (texto plano). */
  lead: string;
  /**
   * Mismo lead en fragmentos, para renderizar las fuentes oficiales como
   * enlaces. Si existe, `lead` es su texto concatenado.
   */
  leadParts?: QuickAnswerPart[];
  /** Respuestas cortas visibles bajo el lead (sin schema). */
  shortAnswers?: {
    question: string;
    answer: string;
    sources: QuickAnswerLink[];
  }[];
  /**
   * Dónde van las respuestas cortas: bajo el lead (por defecto) o después
   * de la calculadora, para que el formulario quede en el primer pantallazo.
   */
  shortAnswersPlacement?: 'top' | 'after-calculator';
  /** Ejemplo representativo renderizado como tabla con caption. */
  example?: {
    /** Ancla opcional para enlazar la tabla desde arriba. */
    id?: string;
    title?: string;
    caption: string;
    headers: string[];
    rows: string[][];
    /** Supuestos, procedencia, limitación y fecha de revisión visible. */
    reviewNote?: string;
    sources?: QuickAnswerLink[];
  };
  /** Tablas adicionales bajo `example`, con el mismo formato. */
  tablas?: NonNullable<QuickAnswer['example']>[];
  /**
   * Tabla corta en la parte superior (bajo el lead y las respuestas
   * cortas), para responder una consulta concreta de un vistazo.
   * Generada con las funciones puras del repo; nunca montos a mano.
   */
  topTable?: {
    /** Ancla opcional para enlazar la tabla desde respuestas exactas. */
    id?: string;
    title: string;
    caption: string;
    /** Enlaces visibles a filas/anchor de la tabla. */
    links?: QuickAnswerLink[];
    /** Prefijo de ancla para filas correlativas (`prefix-N-dias`). */
    rowAnchorPrefix?: string;
    headers: string[];
    rows: string[][];
    /** Supuestos, limitación y fecha de revisión visible. */
    reviewNote?: string;
    sources?: QuickAnswerLink[];
  };
}

interface QuickAnswerContext {
  /** UF vigente (o snapshot). */
  uf: number;
  /** UTM vigente (o snapshot). */
  utm: number;
  /**
   * UTM en vivo solo si pasó `isLiveValueFresh` (mes en curso). Nunca el
   * snapshot ni `FALLBACK_VALUES`: si falta, el lead de UTM va sin monto.
   */
  utmFresca?: { value: number; date: string } | null;
  /** Fecha del valor de `utm` (dato en vivo o snapshot), para indicar su mes. */
  utmFecha?: string;
  /** Fecha del valor de `uf` (dato en vivo o snapshot). */
  ufFecha?: string;
  /**
   * true solo si la UF viene del Banco Central y su fecha es hoy en Santiago.
   * Solo entonces el lead dice "Hoy" y atribuye el valor al Banco Central.
   */
  ufFresca?: boolean;
}

/** " (octubre de 2026)" según la fecha del valor usado en la tabla de UTM. */
function mesUTMEjemplo(ctx: QuickAnswerContext): string {
  const fecha = ctx.utmFresca?.date ?? ctx.utmFecha;
  const parts = fecha ? toSantiagoParts(new Date(fecha)) : null;
  if (!parts) return '';
  return ` (${MESES_ES_CL[parts.month - 1]} de ${parts.year})`;
}

function withLinks(parts: QuickAnswerPart[]): Pick<QuickAnswer, 'lead' | 'leadParts'> {
  return {
    lead: parts.map((p) => (typeof p === 'string' ? p : p.text)).join(''),
    leadParts: parts,
  };
}

const tablaUtmSii = (anio?: number) =>
  anio ? `https://www.sii.cl/valores_y_fechas/utm/utm${anio}.htm` : VERIFICACION_VALORES.utm.fuente;

function tablaImpuestoSii(ctx: QuickAnswerContext) {
  const fecha = ctx.utmFresca?.date ?? ctx.utmFecha;
  const anio = fecha?.match(/^([0-9]{4})-/)?.[1] ?? UTM.fecha_actualizacion.slice(0, 4);
  return `https://www.sii.cl/valores_y_fechas/impuesto_2da_categoria/impuesto${anio}.htm`;
}
const BCN_CODIGO_TRABAJO_URL = 'https://www.bcn.cl/leychile/navegar?idNorma=207436';
const DT_ORD_596_URL = 'https://dt.gob.cl/legislacion/1624/w3-article-124097.html';
const BCCH_INDICADORES_URL =
  'https://si3.bcentral.cl/Indicadoressiete/secure/Indicadoresdiarios.aspx';

function respuestaDivisa(
  nombre: string,
  serie: string,
  tasa?: { iso: string; valor: number; fechaYmd: string; fresh: boolean },
): QuickAnswer {
  const partes: QuickAnswerPart[] = [
    `Para pasar ${nombre} a pesos chilenos, multiplica el monto por el tipo de cambio nominal del `,
    { text: 'Banco Central', href: BCCH_INDICADORES_URL },
    ` (serie ${serie}); para el camino inverso, divide los pesos por esa tasa. Es un valor referencial de la fecha informada: casas de cambio y tarjetas pueden cotizar otro precio y cobrar comisión.`,
  ];
  // Bonus CTR 2026-12 R2: con observación fresca (gate E-050) la respuesta abre
  // con la cifra concreta y su fecha de observación. Sin «hoy»: F072 es referencial.
  if (tasa?.fresh) {
    const [y, m, d] = tasa.fechaYmd.split('-');
    partes.unshift(
      `1 ${tasa.iso} = ${formatCLP2(tasa.valor)} y 100 ${tasa.iso} = ${formatCLP(Math.round(100 * tasa.valor))} al ${d}-${m}-${y}. `,
    );
  }
  return withLinks(partes);
}
const BCCH_UF_METODOLOGIA_URL =
  'https://si3.bcentral.cl/estadisticas/Principal1/Metodologias/EMF/UF.pdf';
const BCCH_UF_SERIE_URL = 'https://si3.bcentral.cl/Indicadoressiete/secure/Serie.aspx?gcode=UF';
/** Montos de la tabla UF a pesos (E-018: búsquedas "N uf a pesos" en GSC). */
const UF_MONTOS_TABLA = [
  1, 10, 24, 30, 50, 80, 90, 100, 200, 400, 500, 1_000, 1_100, 1_200, 2_000, 2_500, 3_000, 5_000,
  6_000, 6_500,
];
const DT_GRATIFICACION_URL = 'https://www.dt.gob.cl/portal/1626/w3-article-99034.html';
const DT_IMM_URL = 'https://www.dt.gob.cl/portal/1628/w3-article-60141.html';
const BCN_LEY_21830_URL = 'https://www.bcn.cl/leychile/navegar?idNorma=1225354';
/** Vigencia del IMM fijado por la Ley 21.830 (E-014). */
const IMM_LEY_21830_DESDE = '2026-05-01';
/** Aviso mientras falte en `CALENDARIO_INGRESO_MINIMO` el monto de 2027 (Ley 21.830, art. 6). */
const avisoIngresoMinimo2027 = () =>
  INGRESO_MINIMO.vigente_desde === IMM_LEY_21830_DESDE
    ? ' El ingreso mínimo de 2027 se fija por decreto a más tardar el 15 de enero; hasta entonces, este es el último monto oficial.'
    : '';
const DT_HORA_DOCENTE_URL = 'https://www.dt.gob.cl/portal/1628/w3-article-61527.html';
const DT_FERIADO_PROPORCIONAL_URL = 'https://www.dt.gob.cl/portal/1628/w3-article-60200.html';
const DT_FERIADO_PROGRESIVO_URL = 'https://www.dt.gob.cl/portal/1628/w3-article-60194.html';
const DT_ORD_826_URL = 'https://www.dt.gob.cl/legislacion/1624/w3-article-94453.html';
const DT_INDEMNIZACION_URL = 'https://www.dt.gob.cl/portal/1628/w3-article-60593.html';
const DT_BASE_INDEMNIZACION_URL = 'https://www.dt.gob.cl/portal/1628/w3-article-60585.html';
const DT_TOPE_UF_URL = 'https://www.dt.gob.cl/portal/1628/w3-article-60604.html';
const DT_AVISO_PREVIO_URL = 'https://www.dt.gob.cl/portal/1628/w3-article-60531.html';
const DT_ORD_296_URL = 'https://www.dt.gob.cl/legislacion/1624/w3-article-114437.html';
const DT_PART_TIME_URL = 'https://www.dt.gob.cl/portal/1628/w3-article-60136.html';
const DT_JORNADA_PARCIAL_URL = 'https://www.dt.gob.cl/portal/1628/w3-article-60756.html';
const DT_LICENCIA_CARENCIA_URL = 'https://www.dt.gob.cl/consultas/1613/w3-article-95277.html';
const SUSESO_SIL_URL = 'https://www.suseso.gob.cl/606/w3-article-19931.html';
const SUSESO_QUIEN_PAGA_URL = 'https://www.suseso.gob.cl/622/w3-propertyvalue-768472.html';
const AFC_FECHAS_PAGO_URL = 'https://www.afc.cl/mi-seguro-de-cesantia/fechas-y-medios-de-pago/';
const AFC_SIMULE_URL = 'https://www.afc.cl/mi-seguro-de-cesantia/simule-su-cobro/';
const CA_SEGURO_CESANTIA_URL = 'https://www.chileatiende.gob.cl/fichas/62932-seguro-de-cesantia';
const SII_AUMENTO_GRADUAL_URL =
  'https://www.sii.cl/destacados/boletas_honorarios/aumento_gradual.html';
const SII_FAQ_TASA_ANIO_URL =
  'https://www.sii.cl/preguntas_frecuentes/declaracion_renta/001_140_3611.htm';
const BCN_LEY_21806_URL = 'https://www.bcn.cl/leychile/navegar?idNorma=1221118';
const SP_FCS_URL = 'https://www.spensiones.cl/portal/institucional/594/w3-propertyvalue-9925.html';

/** Remuneración neta del ejemplo de licencia médica (igual que la metodología). */
export const LICENCIA_EJEMPLO_NETA = 900_000;
/** Remuneración promedio del ejemplo del seguro de cesantía (brief 16-10). */
export const CESANTIA_EJEMPLO_PROMEDIO = 800_000;

/** Respuesta directa de la calculadora UTM (E-016). Exportada para tests. */
export function buildUTMLeadParts(
  utmFresca: { value: number; date: string } | null | undefined,
): QuickAnswerPart[] {
  const parts = utmFresca ? toSantiagoParts(new Date(utmFresca.date)) : null;
  if (!utmFresca || !parts) {
    return [
      'Una UTM vale el monto que fija el ',
      { text: 'SII', href: tablaUtmSii() },
      ' para cada mes y rige del primer al último día de ese mes. Se reajusta cada mes según el IPC, y 12 UTM forman 1 UTA.',
    ];
  }
  const mes = MESES_ES_CL[parts.month - 1];
  const ultimoDia = new Date(Date.UTC(parts.year, parts.month, 0)).getUTCDate();
  const uta = calculateUTMCLP({ monto: 12, direccion: 'utm-a-clp', valorUTM: utmFresca.value });
  return [
    `Una UTM vale ${formatCLP(utmFresca.value)} en ${mes} de ${parts.year}: es el valor que fija el `,
    { text: 'SII', href: tablaUtmSii(parts.year) },
    ` y rige del 1 al ${ultimoDia} de ${mes}. Se reajusta cada mes según el IPC, y 12 UTM forman 1 UTA (${formatCLP(Math.round(uta.montoConvertido))}).`,
  ];
}

function formatNum(value: number, decimals = 2): string {
  return value.toLocaleString('es-CL', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/** Días con hasta 2 decimales y sin ceros sobrantes (10,5; 7; 13,75). */
function formatDias(value: number): string {
  return value.toLocaleString('es-CL', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

/** '2026-04-26' → '26 de abril de 2026'. */
function fechaLargaISO(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number);
  return `${day} de ${MESES_ES_CL[month - 1]} de ${year}`;
}

/**
 * Devuelve el quick answer de una calculadora, o `null` si la
 * calculadora no tiene entrada (las demás páginas no cambian).
 */
export function getQuickAnswer(calculatorId: string, ctx: QuickAnswerContext): QuickAnswer | null {
  switch (calculatorId) {
    case 'boleta-honorarios': {
      // E-028: año, tasas y montos generados desde el calendario y la fecha (Chile).
      const hon = contextoHonorarios();
      const anios = [hon.anio, ...(hon.siguiente ? [hon.siguiente] : [])];
      const montos = [100_000, 500_000, 1_000_000];
      const rows = montos.map((bruto) => [
        formatCLP(bruto),
        ...anios.flatMap((ano) => {
          const r = calculateBoletaHonorarios({ montoBruto: bruto, ano });
          return [formatCLP(r.retencion), formatCLP(r.montoLiquido)];
        }),
      ]);
      const b100 = calculateBoletaHonorarios({ montoBruto: 100_000, ano: hon.anioSelector });
      const tasaSel = formatTasa(RETENCION_HONORARIOS_CALENDARIO[hon.anioSelector]);
      const h1 = hon.modoCambioDeAnio
        ? `Calcular boleta de honorarios ${hon.anio} y ${hon.siguiente}`
        : `Calcular boleta de honorarios ${hon.anio} (retención ${formatTasa(hon.tasa)})`;
      const intro = hon.modoCambioDeAnio
        ? `En ${hon.anio} la retención de la boleta de honorarios es ${formatTasa(hon.tasa)} del monto bruto y desde el 1 de enero de ${hon.siguiente} es ${formatTasa(hon.tasaSiguiente!)}. Se aplica la tasa del año en que emites la boleta, aunque el trabajo sea del año anterior (`
        : `En ${hon.anio} la retención de la boleta de honorarios es ${formatTasa(hon.tasa)} del monto bruto${
            hon.siguiente ? ` y en ${hon.siguiente} será ${formatTasa(hon.tasaSiguiente!)}` : ''
          }, según el calendario de la Ley 21.133 (`;
      return {
        h1,
        ...withLinks([
          intro,
          hon.modoCambioDeAnio
            ? { text: 'SII', href: SII_FAQ_TASA_ANIO_URL }
            : { text: 'SII', href: SII_AUMENTO_GRADUAL_URL },
          `). Con ${tasaSel}, por una boleta de ${formatCLP(b100.montoBruto)} brutos se retienen ${formatCLP(b100.retencion)} y recibes ${formatCLP(b100.montoLiquido)} líquidos.`,
        ]),
        example: {
          caption: `Retención y líquido por año de emisión de la boleta (${anios
            .map((a) => `${formatTasa(RETENCION_HONORARIOS_CALENDARIO[a])} en ${a}`)
            .join(' y ')}).`,
          headers: ['Bruto', ...anios.flatMap((a) => [`Retención ${a}`, `Líquido ${a}`])],
          rows,
        },
      };
    }

    case 'iva': {
      const SII_IVA_URL = 'https://www.sii.cl/destacados/iva/';
      const DL_825_URL = 'https://www.bcn.cl/leychile/navegar?idNorma=6369';
      const fuentesIVA: QuickAnswerLink[] = [
        { text: 'SII — Impuesto al Valor Agregado (IVA 19%)', href: SII_IVA_URL },
        { text: 'BCN — Decreto Ley 825 (Ley sobre Impuesto a las Ventas y Servicios)', href: DL_825_URL },
        { text: 'Metodología', href: '/metodologia' },
      ];
      const netos = [10_000, 50_000, 100_000, 500_000, 1_000_000];
      const rows = netos.map((neto) => {
        const r = calculateIVA({ monto: neto, tipo: 'agregar-iva' });
        return [formatCLP(neto), formatCLP(r.iva), formatCLP(r.montoConIVA)];
      });
      const quitar119 = calculateIVA({ monto: 119_000, tipo: 'quitar-iva' });
      rows.push([
        `${formatCLP(119_000)} (IVA incluido)`,
        formatCLP(quitar119.iva),
        `${formatCLP(quitar119.montoSinIVA)} neto`,
      ]);
      const ejAgregar = calculateIVA({ monto: 100_000, tipo: 'agregar-iva' });
      const ejQuitar100 = calculateIVA({ monto: 100_000, tipo: 'quitar-iva' });
      const ejSoloIva = calculateIVA({ monto: 100_000, tipo: 'solo-iva' });
      return {
        h1: 'Calculadora de IVA Chile 19%: agregar, quitar o calcular solo el IVA',
        anchorId: 'como-calcular-iva-chile-19',
        ...withLinks([
          `En Chile la tasa general de IVA es ${IVA.tasa}% según el `,
          { text: 'Decreto Ley 825', href: DL_825_URL },
          ' del ',
          { text: 'SII', href: SII_IVA_URL },
          ': para agregar IVA a un precio neto multiplica por 1,19, para quitar IVA a un precio bruto divide por 1,19 y para calcular solo el IVA desde un neto multiplica por 0,19. Esta tasa aplica a ventas y servicios afectos, salvo exenciones legales.',
          ' Si la cotización está en UF del día, ',
          { text: 'convierte UF a pesos', href: '/calculadoras/calculadora-uf-clp' },
          '; para otra fecha, consulta la ',
          { text: 'serie oficial de la UF', href: 'https://si3.bcentral.cl/Indicadoressiete/secure/Serie.aspx?gcode=UF' },
          ' y multiplica el valor de ese día antes de calcular el IVA.',
        ]),
        shortAnswers: [
          {
            question: '¿Cómo agregar el 19% de IVA a un precio neto?',
            answer: `Multiplica el precio neto por 1,19 para obtener el total bruto con IVA (Bruto = Neto × 1,19). Por ejemplo, ${formatCLP(100_000)} netos generan ${formatCLP(ejAgregar.iva)} de IVA y un total bruto de ${formatCLP(ejAgregar.montoConIVA)}.`,
            sources: [
              { text: 'SII — IVA', href: SII_IVA_URL },
              { text: 'BCN — DL 825', href: DL_825_URL },
            ],
          },
          {
            question: '¿Cómo quitar el IVA a un precio que ya lo incluye?',
            answer: `Divide el precio bruto por 1,19 para recuperar el monto neto (Neto = Bruto ÷ 1,19) y resta el neto al bruto para conocer el IVA. Nunca restes 19% directo al total: ${formatCLP(119_000)} con IVA equivalen a ${formatCLP(quitar119.montoSinIVA)} netos y ${formatCLP(quitar119.iva)} de IVA; ${formatCLP(100_000)} con IVA equivalen a ${formatCLP(ejQuitar100.montoSinIVA)} netos y ${formatCLP(ejQuitar100.iva)} de IVA.`,
            sources: [
              { text: 'SII — IVA', href: SII_IVA_URL },
              { text: 'BCN — DL 825', href: DL_825_URL },
            ],
          },
          {
            question: '¿Cómo calcular solo el IVA de un monto en Chile?',
            answer: `Si el monto es neto, multiplica por 0,19 (IVA = Neto × 0,19): sobre ${formatCLP(100_000)} netos, solo el IVA es ${formatCLP(ejSoloIva.iva)}. Si el monto ya incluye IVA (bruto), calcula Bruto − (Bruto ÷ 1,19): en ${formatCLP(100_000)} brutos, solo el IVA es ${formatCLP(ejQuitar100.iva)}.`,
            sources: [
              { text: 'SII — IVA', href: SII_IVA_URL },
              { text: 'BCN — DL 825', href: DL_825_URL },
            ],
          },
        ],
        topTable: {
          id: 'formulas-iva-chile',
          title: 'Fórmulas oficiales de IVA Chile (19%, DL 825 SII)',
          caption:
            'Los tres modos de cálculo de IVA sobre la tasa general de 19% redondeados a pesos chilenos.',
          headers: ['Modo de cálculo', 'Fórmula DL 825', 'Ejemplo con $100.000'],
          rows: [
            [
              'Agregar IVA (neto a bruto)',
              'Bruto = Neto × 1,19',
              `${formatCLP(100_000)} neto → ${formatCLP(ejAgregar.montoConIVA)} bruto`,
            ],
            [
              'Quitar IVA (bruto a neto)',
              'Neto = Bruto ÷ 1,19',
              `${formatCLP(100_000)} bruto → ${formatCLP(ejQuitar100.montoSinIVA)} neto`,
            ],
            [
              'Solo IVA (desde neto)',
              'IVA = Neto × 0,19',
              `${formatCLP(100_000)} neto → ${formatCLP(ejSoloIva.iva)} de IVA`,
            ],
          ],
          reviewNote:
            'Fórmulas derivadas de calculateIVA con IVA.tasa (19%, DL 825); no incluye exenciones ni impuestos adicionales. Revisión: 22 de diciembre de 2026.',
          sources: fuentesIVA,
        },
        example: {
          title: 'Tabla rápida de IVA 19% en pesos chilenos',
          caption: 'Ejemplos calculados con la tasa general de IVA de 19% (DL 825 SII), redondeados al peso.',
          headers: ['Monto ingresado', 'IVA', 'Total'],
          rows,
          reviewNote:
            'Montos generados con calculateIVA y IVA.tasa = 19%. Revisión editorial: 22 de diciembre de 2026.',
          sources: fuentesIVA,
        },
      };
    }

    case 'ppm': {
      const SII_PPM_BASE_URL =
        'https://www.sii.cl/preguntas_frecuentes/impuestos_mensuales/001_130_1908.htm';
      const SII_F29_URL = 'https://www.sii.cl/pagina/iva/guia_f29.htm';
      const SII_F29_PLAZOS_URL =
        'https://www.sii.cl/preguntas_frecuentes/impuestos_mensuales/001_130_1060.htm';
      const BCN_LEY_21133_URL = 'https://www.bcn.cl/leychile/navegar?idNorma=1128420';
      const BCN_LEY_21850_URL = 'https://www.bcn.cl/leychile/navegar?idNorma=1229250';
      const tasaHon2026 = getRetencionHonorarios(2026);
      const tasaHon2027 = getRetencionHonorarios(2027);
      const fuentesPPM: QuickAnswerLink[] = [
        { text: 'BCN — Ley 21.850 (PPM 14 A 2027)', href: BCN_LEY_21850_URL },
        { text: 'SII — Base imponible de PPM', href: SII_PPM_BASE_URL },
        { text: 'SII — Guía Formulario 29', href: SII_F29_URL },
        { text: 'SII — Plazos Formulario 29', href: SII_F29_PLAZOS_URL },
        { text: 'Calculadora Impuesto de Primera Categoría 2027', href: '/calculadoras/calculadora-impuesto-primera-categoria' },
        { text: 'Guía PPM 2026 para independientes y pymes', href: '/blog/ppm-2026-calcular-independientes' },
        { text: 'Metodología', href: '/metodologia' },
      ];
      const ejProf = calculatePPM({ ingresosBrutosAnuales: 12_000_000, actividad: 'profesional' });
      const ejComercio = calculatePPM({ ingresosBrutosAnuales: 24_000_000, actividad: 'comercio' });
      const ejTransporte = calculatePPM({
        ingresosBrutosAnuales: 18_000_000,
        actividad: 'transporte',
      });
      const ejConstruccion = calculatePPM({
        ingresosBrutosAnuales: 30_000_000,
        actividad: 'construccion',
      });
      return {
        h1: 'Calculadora de PPM Chile 2026–2027: tasas SII, fórmula F29 y ejemplos',
        anchorId: 'como-calcular-ppm-chile-f29',
        ...withLinks([
          'El Pago Provisional Mensual (PPM) se calcula aplicando tu tasa sobre los ingresos brutos del mes sin IVA y sin deducir gastos, y se declara cada mes en el ',
          { text: 'Formulario 29 del SII', href: SII_F29_URL },
          ` (PPM = Ingresos brutos sin IVA × tasa). Para profesionales independientes (2ª categoría) la tasa es ${formatTasa(tasaHon2026)} en 2026 y ${formatTasa(tasaHon2027)} desde 2027 (`,
          { text: 'Ley 21.133', href: BCN_LEY_21133_URL },
          '); en Primera Categoría la calculadora usa tasas referenciales (1% comercio, 0,3% transporte y 0,2% construcción), pero la tasa definitiva de Pro Pyme General o Régimen General la confirma el ',
          { text: 'SII', href: SII_PPM_BASE_URL },
          '. En el régimen 14 A, la ',
          { text: 'Ley 21.850', href: BCN_LEY_21850_URL },
          ' rebaja 5,56% la tasa PPM de diciembre de 2026 en enero–marzo de 2027 y el SII la recalcula con el IDPC de 25,5% desde abril de 2027.',
        ]),
        shortAnswers: [
          {
            question: '¿Cuál es la fórmula del PPM en el Formulario 29 y cuándo vence?',
            answer: `Multiplica tus ingresos brutos mensuales sin IVA por tu tasa PPM (sin descontar gastos). Por ejemplo, en comercio con ${formatCLP(24_000_000)} anuales al 1% referencial, el PPM anual es ${formatCLP(ejComercio.ppmAnual)} (${formatCLP(ejComercio.ppmMensual)} promedio mensual). El F29 vence el día 12 del mes siguiente (o el día 20 para facturadores y emisores electrónicos en sii.cl).`,
            sources: [
              { text: 'SII — Base imponible de PPM', href: SII_PPM_BASE_URL },
              { text: 'SII — Plazos Formulario 29', href: SII_F29_PLAZOS_URL },
            ],
          },
          {
            question: '¿Qué tasa PPM pagan empresas Pro Pyme / Primera Categoría vs independientes?',
            answer: `Los independientes (2ª categoría) que emiten boleta sin retención pagan ${formatTasa(tasaHon2026)} en 2026 y ${formatTasa(tasaHon2027)} en 2027 según el calendario de la Ley 21.133. En Primera Categoría (incluyendo régimen Pro Pyme General), la tasa vigente depende de los ingresos brutos y régimen del ejercicio anterior informado por el SII; esta calculadora entrega referencias de 1% (comercio), 0,3% (transporte) y 0,2% (construcción).`,
            sources: [
              { text: 'SII — Guía Formulario 29', href: SII_F29_URL },
              { text: 'BCN — Ley 21.133', href: BCN_LEY_21133_URL },
            ],
          },
          {
            question: '¿Cuánto baja el PPM del régimen 14 A en enero–marzo de 2027?',
            answer:
              'La Ley 21.850 (art. séptimo transitorio) rebaja 5,56% la tasa de PPM de diciembre de 2026 para los meses de enero, febrero y marzo de 2027. Desde abril de 2027 el SII recalcula la tasa con el Impuesto de Primera Categoría de 25,5%. La tasa definitiva se verifica en tu propuesta F29 del SII y puedes estimar el IDPC en la calculadora de Impuesto de Primera Categoría.',
            sources: [
              { text: 'BCN — Ley 21.850', href: BCN_LEY_21850_URL },
              { text: 'Calculadora Impuesto de Primera Categoría 2027', href: '/calculadoras/calculadora-impuesto-primera-categoria' },
            ],
          },
        ],
        topTable: {
          id: 'tasas-ppm-sii',
          title: 'Tasas de PPM usadas en la calculadora y regla F29',
          caption:
            'La base del PPM siempre es el ingreso bruto sin IVA. Para Primera Categoría / Pro Pyme General, confirma tu tasa definitiva en sii.cl antes de declarar el F29.',
          headers: ['Actividad / categoría', 'Tasa aplicada', 'Regla y base SII'],
          rows: [
            [
              'Profesional / Independiente (2ª cat.)',
              `${formatTasa(tasaHon2026)} (2026) · ${formatTasa(tasaHon2027)} (2027)`,
              'Calendario Ley 21.133 sobre honorarios brutos sin retención',
            ],
            [
              'Comercio (1ª cat., referencial)',
              '1%',
              'Tasa referencial sobre ventas netas sin IVA; confirmar en SII',
            ],
            [
              'Transporte (1ª cat., referencial)',
              '0,3%',
              'Tasa referencial sobre ingresos brutos sin IVA; confirmar en SII',
            ],
            [
              'Construcción (1ª cat., referencial)',
              '0,2%',
              'Tasa referencial sobre ingresos brutos sin IVA; confirmar en SII',
            ],
            [
              'Régimen 14 A (1ª cat.)',
              'Rebaja 5,56% ene–mar 2027',
              'Sobre la tasa PPM de diciembre de 2026 (Ley 21.850, art. séptimo transitorio); desde abril de 2027 se recalcula con IDPC 25,5%',
            ],
          ],
          reviewNote:
            'Tasas alineadas con calculatePPM y RETENCION_HONORARIOS_CALENDARIO. Las tasas de 1ª categoría son referenciales y no reemplazan la tasa determinada por el SII. Revisión: 1 de enero de 2027.',
          sources: fuentesPPM,
        },
        example: {
          title: 'Ejemplos de PPM anual y promedio mensual en pesos',
          caption:
            'Cifras referenciales sobre ingresos brutos anuales sin IVA. Todo lo abonado como PPM se descuenta del impuesto anual en la Operación Renta (F22).',
          headers: ['Actividad', 'Ingresos anuales (sin IVA)', 'Tasa', 'PPM anual', 'Promedio mensual'],
          rows: [ejProf, ejComercio, ejTransporte, ejConstruccion].map((r, i) => [
            r.actividad,
            formatCLP([12_000_000, 24_000_000, 18_000_000, 30_000_000][i]),
            formatTasa(r.tasaPPM),
            formatCLP(r.ppmAnual),
            formatCLP(r.ppmMensual),
          ]),
          reviewNote:
            'Calculado con calculatePPM sobre base bruta sin IVA, sin deducir gastos. Revisión: 3 de diciembre de 2026.',
          sources: fuentesPPM,
        },
      };
    }

    case 'subsidio-unificado-empleo': {
      const SUE_BCN_URL = 'https://www.bcn.cl/leychile/navegar?idNorma=1222281';
      const SUE_DECRETO_406_URL =
        'https://www.diariooficial.interior.gob.cl/publicaciones/2026/12/31/44637/01/2927933.pdf';
      const SUE_DECRETO_273_URL =
        'https://www.diariooficial.interior.gob.cl/publicaciones/2026/10/01/44563/01/2881073.pdf';
      const SUE = SUBSIDIO_UNIFICADO_EMPLEO;
      const imm = SUE.immSubsidioCLP;
      const tramoA = Math.round(imm * SUE.tramoA_IMM);
      const tope = Math.round(imm * SUE.tope_IMM);
      const piso = Math.round((imm * SUE.pisoTrabajadorPctIMM) / 100);
      const maxTrabajador = Math.round((imm * SUE.pvTrabajador) / 100);
      const montos = [500_000, 600_000, 900_000, 1_150_000];
      const rows = montos.map((rentaBruta) => {
        const r = calculateSubsidioUnificadoEmpleo({
          rentaBruta,
          tipoVinculo: 'dependiente',
          grupoPrioritario: 'joven-18-24',
          desempleoPrevio: true,
          rsh40: true,
        });
        return [
          formatCLP(rentaBruta),
          formatCLP(r.aporteTrabajador),
          formatCLP(r.aporteEmpresa),
          formatCLP(r.pagoProvisionalMensual),
        ];
      });
      const fuentesSue: QuickAnswerLink[] = [
        { text: 'BCN — Ley 21.808', href: SUE_BCN_URL },
        { text: 'Diario Oficial — Decreto 406 (31-12-2026)', href: SUE_DECRETO_406_URL },
        { text: 'Diario Oficial — Decreto 273 (01-10-2026)', href: SUE_DECRETO_273_URL },
        { text: 'Guía de la Ley 21.808', href: '/blog/subsidio-unificado-empleo-ley-21808-octubre-2026' },
        { text: 'Metodología', href: '/metodologia' },
      ];
      return {
        h1: 'Calculadora del Subsidio Unificado de Empleo (SUE) 2027',
        anchorId: 'subsidio-unificado-empleo-2027',
        ...withLinks([
          `El Subsidio Unificado de Empleo (Ley 21.808) paga en el primer año el 10% de la renta bruta a la persona trabajadora y el 20% a la empresa, con un ingreso mínimo del subsidio de ${formatCLP(imm)} desde el 1 de enero de 2027 (Decreto Exento N.º 406, `,
          { text: 'Diario Oficial del 31-12-2026', href: SUE_DECRETO_406_URL },
          `). Los tramos son 1,25 IMM (${formatCLP(tramoA)}) y 2,25 IMM (${formatCLP(tope)}), con piso de ${formatCLP(piso)} para la persona trabajadora. `,
          { text: 'Ley 21.808 en BCN', href: SUE_BCN_URL },
          '.',
        ]),
        shortAnswers: [
          {
            question: '¿Quiénes pueden recibir el SUE 2027?',
            answer:
              'Personas trabajadoras dependientes del sector privado que pertenezcan a un grupo prioritario (jóvenes de 18 a 24 años, mujeres de 25 a 54, personas desde 55 o personas con discapacidad inscritas en el RND), acrediten 6 meses de desempleo continuos u 8 discontinuos en los 18 meses anteriores y, durante el primer año, estén en el 40% más vulnerable del RSH (no se exige a personas con discapacidad).',
            sources: fuentesSue,
          },
          {
            question: '¿Cuánto paga y hasta qué sueldo?',
            answer: `Hasta 1,25 IMM (${formatCLP(tramoA)}) la persona recibe 10% de la renta con tope de ${formatCLP(maxTrabajador)} y la empresa 20%. Entre 1,25 y 2,25 IMM (${formatCLP(tope)}) el aporte baja gradualmente y el del trabajador nunca es inferior a ${formatCLP(piso)}. Sobre 2,25 IMM no hay aporte ese mes. El pago mensual al trabajador es provisional del 90% y se reliquida en agosto del año siguiente.`,
            sources: fuentesSue,
          },
        ],
        topTable: {
          id: 'tramos-sue-2027',
          title: 'Tramos del SUE 2027 con el IMM del subsidio de ' + formatCLP(imm),
          caption:
            'Valores fijados por el Decreto Exento N.º 406 (D.O. 31-12-2026), aplicables solo a postulaciones desde el 1 de enero de 2027; no modifican beneficios ya otorgados.',
          headers: ['Tramo de renta bruta', 'Aporte trabajador', 'Aporte empresa'],
          rows: [
            [
              `Hasta ${formatCLP(tramoA)} (1,25 IMM)`,
              `10% de la renta, máximo ${formatCLP(maxTrabajador)}`,
              '20% de la renta',
            ],
            [
              `Sobre ${formatCLP(tramoA)} y hasta ${formatCLP(tope)} (2,25 IMM)`,
              `${formatCLP(maxTrabajador)} menos 10% del exceso sobre ${formatCLP(tramoA)}; piso ${formatCLP(piso)}`,
              `${formatCLP(Math.round(tramoA * SUE.pvEmpresa / 100))} menos 25% del exceso sobre ${formatCLP(tramoA)}`,
            ],
            [
              `Sobre ${formatCLP(tope)}`,
              'Sin aporte ese mes',
              'Sin aporte ese mes',
            ],
          ],
          reviewNote:
            'Tramos calculados con calculateSubsidioUnificadoEmpleo y el IMM del subsidio de $554.392 (Decreto Exento N.º 406). Revisión: 1 de enero de 2027.',
          sources: fuentesSue,
        },
        example: {
          title: 'Ejemplos de aporte mensual SUE 2027 en pesos',
          caption:
            'Supuestos: vínculo dependiente, grupo prioritario, desempleo previo y RSH 40% cumplidos. El pago mensual al trabajador es provisional al 90% y se reliquida anualmente.',
          headers: ['Renta bruta mensual', 'Aporte trabajador', 'Aporte empresa', 'Pago provisional 90%'],
          rows,
          reviewNote:
            'Montos calculados con calculateSubsidioUnificadoEmpleo (IMM $554.392, PV primer año 10%/20%, piso 2,5%). Revisión: 1 de enero de 2027.',
          sources: fuentesSue,
        },
      };
    }

    case 'renta-liquida': {
      const SII_IUSC_URL = tablaImpuestoSii(ctx);
      const BCN_LIR_URL = 'https://www.bcn.cl/leychile/navegar?idNorma=6368';
      const fuentesRLI: QuickAnswerLink[] = [
        { text: 'SII — Impuesto único de segunda categoría', href: SII_IUSC_URL },
        { text: 'BCN — Ley de Impuesto a la Renta, art. 42 N°1', href: BCN_LIR_URL },
        { text: 'Calculadora de sueldo líquido', href: '/calculadoras/calculadora-sueldo-liquido' },
        { text: 'Metodología', href: '/metodologia' },
      ];
      const ej1500 = calculateRentaLiquida({
        sueldoBruto: 1_500_000,
        afp: 'habitat',
        saludTipo: 'fonasa',
        contratoIndefinido: true,
        valorUF: ctx.uf,
        valorUTM: ctx.utm,
      });
      const montos = [800_000, 1_500_000, 2_500_000, 4_000_000];
      const rows = montos.map((sueldoBruto) => {
        const r = calculateRentaLiquida({
          sueldoBruto,
          afp: 'habitat',
          saludTipo: 'fonasa',
          contratoIndefinido: true,
          valorUF: ctx.uf,
          valorUTM: ctx.utm,
        });
        return [
          formatCLP(r.totalImponible),
          formatCLP(r.cotizacionesObligatorias),
          formatCLP(r.rentaLiquidaMensual),
          formatCLP(r.impuestoSegundaCategoria),
          formatCLP(r.sueldoLiquidoAPagar),
        ];
      });
      return {
        h1: 'Calculadora de Renta Líquida Imponible (RLI) vs sueldo líquido',
        anchorId: 'renta-liquida-imponible-vs-sueldo-liquido',
        ...withLinks([
          'Tu Renta Líquida Imponible (RLI) de segunda categoría es la remuneración imponible menos las cotizaciones obligatorias deducibles (AFP, salud hasta 6,3 UF y seguro de cesantía), y sirve como base para calcular el ',
          { text: 'Impuesto Único de Segunda Categoría del SII', href: SII_IUSC_URL },
          ' y la Operación Renta. No es lo mismo que el sueldo líquido a pago (que además descuenta el impuesto y suma asignaciones no imponibles): si buscas cuánto depositan en tu cuenta, usa la ',
          { text: 'calculadora de sueldo líquido', href: '/calculadoras/calculadora-sueldo-liquido' },
          '.',
        ]),
        shortAnswers: [
          {
            question: '¿Cuál es la diferencia entre Renta Líquida Imponible (RLI) y sueldo líquido?',
            answer: `La RLI (base tributable) descuenta solo las cotizaciones previsionales obligatorias hasta los topes legales (${TOPE_IMPOSITIVO.afp_salud} UF AFP/salud y ${TOPE_IMPOSITIVO.seguro_cesantia} UF cesantía) y sirve para aplicar los tramos de impuesto del SII. El sueldo líquido a pago resta además el Impuesto Único y otros descuentos personales, y suma colación o movilización no imponibles.`,
            sources: [
              { text: 'SII — Impuesto 2ª categoría', href: SII_IUSC_URL },
              {
                text: 'Calculadora de sueldo líquido',
                href: '/calculadoras/calculadora-sueldo-liquido',
              },
            ],
          },
          {
            question: '¿Cómo se calcula la RLI paso a paso?',
            answer: `Con ${formatCLP(1_500_000)} de remuneración imponible (AFP Habitat 1,27%, Fonasa 7%, contrato indefinido), las cotizaciones obligatorias suman ${formatCLP(ej1500.cotizacionesObligatorias)}, dejando una RLI mensual de ${formatCLP(ej1500.rentaLiquidaMensual)}. Sobre esa RLI se calcula el impuesto único (${formatCLP(ej1500.impuestoSegundaCategoria)}), resultando un sueldo líquido a pago de ${formatCLP(ej1500.sueldoLiquidoAPagar)}.`,
            sources: [
              { text: 'SII — Impuesto 2ª categoría', href: SII_IUSC_URL },
              { text: 'BCN — Art. 42 N°1 LIR', href: BCN_LIR_URL },
            ],
          },
        ],
        example: {
          title: 'Comparación: Renta Líquida Imponible (RLI) vs sueldo líquido a pago',
          caption:
            'Supuestos: AFP Habitat (1,27%), Fonasa 7%, contrato indefinido, sin haberes no imponibles, con UF y UTM del contexto. Nota cómo cuando aplica IUSC la RLI es mayor que el sueldo líquido a pago.',
          headers: [
            'Imponible',
            'Cotizaciones',
            'Renta Líquida Imponible (RLI)',
            'Impuesto único',
            'Sueldo líquido',
          ],
          rows,
          reviewNote:
            'Cifras derivadas con calculateRentaLiquida y topes vigentes (90 UF AFP/salud, 135,2 UF cesantía). Revisión: 3 de diciembre de 2026.',
          sources: fuentesRLI,
        },
      };
    }

    case 'credito-hipotecario': {
      const escenarios = [
        { montoUF: 2_000, pieUF: 0, plazoAnos: 25, tasaAnual: 4.5 },
        { montoUF: 2_000, pieUF: 200, plazoAnos: 25, tasaAnual: 4.5 },
        { montoUF: 2_000, pieUF: 200, plazoAnos: 20, tasaAnual: 4.5 },
      ];
      const rows = escenarios.map((input) => {
        const r = calculateCreditoHipotecario({ ...input, valorUF: ctx.uf });
        return [
          `${formatNum(input.montoUF, 0)} UF`,
          input.pieUF > 0 ? `${formatNum(input.pieUF, 0)} UF` : 'Sin pie',
          `${input.plazoAnos} años`,
          `${formatNum(r.dividendoMensualUF, 2)} UF`,
          formatCLP(r.dividendoMensualCLP),
        ];
      });
      return {
        h1: 'Simulador de crédito hipotecario en UF',
        ...withLinks([
          'Calcula el dividendo base con amortización francesa a partir del monto, el pie, el plazo y la tasa. La cuota se mantiene en UF dentro del escenario; su equivalente en pesos cambia con la ',
          { text: 'UF del Banco Central', href: BCCH_INDICADORES_URL },
          '. No incluye seguros, CAE contractual ni aprobación bancaria.',
        ]),
        example: {
          caption: `Escenarios hipotéticos con tasa anual de 4,5% y UF de referencia de ${formatCLP2(ctx.uf)}. Dividendos base redondeados a 2 decimales UF y al peso; no incluyen seguros ni otros cargos.`,
          headers: ['Monto', 'Pie', 'Plazo', 'Dividendo base', 'Equivalente en pesos'],
          rows,
        },
      };
    }

    case 'credito-automotriz': {
      const valorVehiculo = 15_000_000;
      const simular = (piePct: number, plazoMeses: number) =>
        calculateCreditoAutomotriz({
          valorVehiculo,
          pie: (valorVehiculo * piePct) / 100,
          tasaAnual: 12,
          plazoMeses,
        });
      const rows = [10, 20, 30].flatMap((piePct) =>
        [36, 48, 60].map((plazoMeses) => {
          const r = simular(piePct, plazoMeses);
          return [
            `${piePct}% (${formatCLP(r.pie)})`,
            `${plazoMeses} meses`,
            formatCLP(r.dividendoMensual),
            formatCLP(r.totalIntereses),
            formatCLP(r.totalPago + r.pie),
          ];
        }),
      );
      const base = simular(20, 48);
      return {
        h1: 'Simulador de crédito automotriz: cuota mensual y costo total',
        ...withLinks([
          `Un auto de ${formatCLP(valorVehiculo)} con 20% de pie, a 48 meses y 12% anual, queda en una cuota de ${formatCLP(base.dividendoMensual)} y ${formatCLP(base.totalIntereses)} de intereses, sin seguros ni gastos. Ingresa tu precio, pie, plazo y la tasa de tu cotización para ver tu cuota. La CAE de esta página es una aproximación: la legal aparece en la hoja de resumen del crédito (`,
          { text: 'SERNAC', href: FUENTE_SERNAC_CAE },
          '). Antes de comprar un auto usado, estima también la ',
          { text: 'transferencia vehicular', href: '/calculadoras/calculadora-transferencia-auto-usado' },
          ' y el ',
          { text: 'costo mensual de mantener un auto', href: '/calculadoras/calculadora-costo-mensual-auto' },
          '.',
        ]),
        example: {
          title: 'Cuota de un auto de $15.000.000 según pie y plazo',
          caption:
            'Tasa anual nominal de 12% a modo de ejemplo, sin seguros ni gastos. La tasa real depende de tu cotización.',
          headers: ['Pie', 'Plazo', 'Cuota mensual', 'Intereses totales', 'Costo total (pie + cuotas)'],
          rows,
        },
      };
    }

    case 'comparador-afp': {
      const resultados = (Object.keys(AFP) as (keyof typeof AFP)[])
        .map((afp) => ({
          afp,
          resultado: calculateSueldoLiquido({
            sueldoBruto: 1_000_000,
            afp,
            saludTipo: 'fonasa',
            contratoIndefinido: true,
            valorUF: ctx.uf,
            valorUTM: ctx.utm,
          }),
        }))
        .sort((a, b) => AFP[a.afp].comision - AFP[b.afp].comision);
      const liquidoUno = resultados.find(({ afp }) => afp === 'uno')!.resultado.liquido;
      const rows = resultados.map(({ afp, resultado }) => [
        AFP[afp].nombre,
        formatPercentage(AFP[afp].comision, 2),
        formatCLP(resultado.descuentos.afp),
        formatCLP(resultado.liquido),
        formatCLP(resultado.liquido - liquidoUno),
      ]);
      const iusc = resultados.every(({ resultado }) => resultado.descuentos.impuesto === 0)
        ? `IUSC ${formatCLP(resultados[0].resultado.descuentos.impuesto)} en los siete casos`
        : 'IUSC derivado con la UTM del contexto para cada caso';
      const comp1M = calculateComparadorAFP({
        sueldoBruto: 1_000_000,
        afpActual: resultados.at(-1)!.afp,
        anosPension: 1,
      });
      const masBarata = comp1M.desgloseAFP[0];
      const masCara = comp1M.desgloseAFP.at(-1)!;
      const SP_COMISIONES_URL =
        'https://www.spensiones.cl/portal/institucional/594/w3-propertyvalue-9893.html';
      return {
        h1: 'Comparador de comisiones AFP 2026: ¿cuál es la más barata?',
        anchorId: 'cual-es-la-afp-mas-barata-chile',
        ...withLinks([
          `La AFP más barata de Chile es AFP ${AFP[resultados[0].afp].nombre}, con una comisión de ${formatPercentage(AFP[resultados[0].afp].comision, 2)} del sueldo imponible, seguida de AFP ${AFP[resultados[1].afp].nombre} con ${formatPercentage(AFP[resultados[1].afp].comision, 2)}. Las más caras son ${AFP[resultados.at(-1)!.afp].nombre} (${formatPercentage(AFP[resultados.at(-1)!.afp].comision, 2)}) y ${AFP[resultados.at(-2)!.afp].nombre} junto a ${AFP[resultados.at(-3)!.afp].nombre} (${formatPercentage(AFP[resultados.at(-2)!.afp].comision, 2)}). Son las comisiones vigentes publicadas por la `,
          {
            text: 'Superintendencia de Pensiones',
            href: SP_COMISIONES_URL,
          },
          '. La cotización obligatoria del 10% es la misma en todas las AFP: lo que varía es la comisión, que se descuenta además de ese 10%.',
        ]),
        shortAnswers: [
          {
            question: '¿Cuánto cuesta la comisión de cada AFP para un sueldo de $1.000.000?',
            answer: `Con un sueldo imponible de ${formatCLP(1_000_000)}, la comisión mensual va desde ${formatCLP(masBarata.costoMensual)} (${formatCLP(masBarata.costoAnual)} al año) en AFP ${masBarata.nombre} (${formatPercentage(masBarata.comision, 2)}) hasta ${formatCLP(masCara.costoMensual)} (${formatCLP(masCara.costoAnual)} al año) en AFP ${masCara.nombre} (${formatPercentage(masCara.comision, 2)}): una diferencia de ${formatCLP(comp1M.ahorroAnual)} al año.`,
            sources: [
              { text: 'Superintendencia de Pensiones — comisiones', href: SP_COMISIONES_URL },
              {
                text: 'Cómo cambiarse de AFP paso a paso',
                href: '/guias/afp-mas-barata-comisiones-chile',
              },
            ],
          },
        ],
        topTable: {
          id: 'tabla-comisiones-7-afp',
          title: 'Comisiones de las 7 AFP en Chile 2026 (base $1.000.000 imponible)',
          caption: `Comisión porcentual oficial (Superintendencia de Pensiones) y costo mensual y anual sobre ${formatCLP(1_000_000)} imponibles, con tope imponible de ${TOPE_IMPOSITIVO.afp_salud} UF. La comisión es aparte del 10% obligatorio y no mide rentabilidad.`,
          headers: ['AFP', 'Comisión (%)', 'Costo mensual', 'Costo anual'],
          rows: comp1M.desgloseAFP.map((item) => [
            item.nombre,
            formatPercentage(item.comision, 2),
            formatCLP(item.costoMensual),
            formatCLP(item.costoAnual),
          ]),
          reviewNote:
            'Valores calculados con calculateComparadorAFP y las comisiones vigentes de AFP (SP). Revisión: 3 de diciembre de 2026.',
          sources: [
            { text: 'Superintendencia de Pensiones — comisiones', href: SP_COMISIONES_URL },
            {
              text: 'Guía: cómo cambiarse de AFP paso a paso',
              href: '/guias/afp-mas-barata-comisiones-chile',
            },
            { text: 'Metodología', href: '/metodologia' },
          ],
        },
        example: {
          title: 'Mismo bruto, distinta AFP',
          caption: `Supuestos comunes: ${formatCLP(1_000_000)} imponible, Fonasa, contrato indefinido, sin bonos ni otros descuentos, con UF y UTM del contexto. ${iusc}. La comisión no es una recomendación de AFP ni una comparación de rentabilidad, servicio o pensión futura.`,
          headers: [
            'AFP',
            'Comisión',
            'Descuento AFP total',
            'Líquido estimado',
            'Diferencia frente a Uno',
          ],
          rows,
          reviewNote:
            'Montos derivados de AFP y calculateSueldoLiquido; redondeados al peso por el módulo. Revisión editorial: 29 de noviembre de 2026.',
          sources: [
            {
              text: 'Superintendencia de Pensiones — comisiones',
              href: 'https://www.spensiones.cl/portal/institucional/594/w3-propertyvalue-9893.html',
            },
            {
              text: 'Comparador de AFP',
              href: '/calculadoras/calculadora-comparador-afp',
            },
            { text: 'Metodología', href: '/metodologia' },
          ],
        },
      };
    }

    case 'vacaciones-proporcionales': {
      // E-017: cifras generadas con calculateVacaciones (incluye ORD. 826/13).
      // Mantención: antes del 01-01-2027 mover FECHA_EJEMPLO a 2027 y revisar los textos.
      const FECHA_EJEMPLO = '2026-11-30'; // lunes
      const vac = (sueldoBruto: number, mesesTrabajados: number, fechaTermino?: string) =>
        calculateVacaciones({ sueldoBruto, mesesTrabajados, fechaTermino });
      const rows = Array.from({ length: 11 }, (_, i) => {
        const m = i + 1;
        const rIMM = vac(INGRESO_MINIMO.mensual, m, FECHA_EJEMPLO);
        const r800 = vac(800_000, m, FECHA_EJEMPLO);
        return [
          `${m}`,
          formatDias(rIMM.diasHabilesTotales),
          formatDias(rIMM.diasCorridosIndemnizables),
          formatCLP(rIMM.totalVacaciones),
          formatCLP(r800.totalVacaciones),
        ];
      });
      const e6 = vac(800_000, 6, FECHA_EJEMPLO);
      const e6SinFecha = vac(800_000, 6);
      const e6Dic = vac(800_000, 6, '2026-12-31');
      const e8 = vac(800_000, 8, FECHA_EJEMPLO);
      return {
        h1: 'Calculadora de vacaciones proporcionales: días y pesos según meses trabajados',
        ...withLinks([
          'Por cada mes trabajado se acumulan 1,25 días hábiles de vacaciones (15 ÷ 12). Al terminar el contrato, esos días se cuentan en el calendario desde el día siguiente al término y se suman los sábados, domingos y festivos que caen en ese período: se paga ese total de días corridos × sueldo ÷ 30 (',
          { text: 'Dirección del Trabajo', href: DT_FERIADO_PROPORCIONAL_URL },
          '; ',
          { text: 'Código del Trabajo, art. 73', href: BCN_CODIGO_TRABAJO_URL },
          `). Ejemplo: 6 meses son ${formatDias(e6.diasHabilesTotales)} días hábiles; si el contrato termina el lunes 30-11-2026, son ${formatDias(e6.diasCorridosIndemnizables)} días corridos, es decir ${formatCLP(e6.totalVacaciones)} con un sueldo de $800.000. Para sumar indemnización y aviso previo usa la `,
          { text: 'calculadora de finiquito', href: '/calculadoras/calculadora-finiquito' },
          '.',
        ]),
        shortAnswers: [
          {
            question: '¿Si trabajo 6 meses, cuántos días de vacaciones me corresponden?',
            answer: `${formatDias(e6.diasHabilesTotales)} días hábiles (6 × 1,25). Al pagarlos en el finiquito se convierten en días corridos: con término el lunes 30-11-2026 son ${formatDias(e6.diasCorridosIndemnizables)} días, porque se agregan el fin de semana del 5 y 6 de diciembre y el feriado del martes 8. Con $800.000 de sueldo: $800.000 ÷ 30 = ${formatCLP(e6.valorDiaCorrida)} por día × ${formatDias(e6.diasCorridosIndemnizables)} = ${formatCLP(e6.totalVacaciones)}. Si solo se pagaran los días hábiles saldrían ${formatCLP(e6SinFecha.totalVacaciones)}: la DT exige sumar los sábados, domingos y festivos.`,
            sources: [
              {
                text: 'Dirección del Trabajo, feriado proporcional',
                href: DT_FERIADO_PROPORCIONAL_URL,
              },
              { text: 'Dirección del Trabajo, ORD. 826/13', href: DT_ORD_826_URL },
            ],
          },
          {
            question: '¿Cuántos días de vacaciones me tocan con 8 meses de trabajo?',
            answer: `${formatDias(e8.diasHabilesTotales)} días hábiles (8 × 1,25). Con término el 30-11-2026 equivalen a ${formatDias(e8.diasCorridosIndemnizables)} días corridos. La DT da un ejemplo oficial: 8 meses y 2 días son 10,08 días hábiles, más 4 inhábiles, o sea 14,08 días corridos.`,
            sources: [
              {
                text: 'Dirección del Trabajo, feriado proporcional',
                href: DT_FERIADO_PROPORCIONAL_URL,
              },
            ],
          },
          {
            question: '¿Por qué importa la fecha de término?',
            answer: `Porque los días se cuentan desde el día siguiente al término. Si 6 meses terminan el 31-12-2026, el conteo parte el 1 de enero (feriado) y son ${formatDias(e6Dic.diasCorridosIndemnizables)} días corridos (${formatCLP(e6Dic.totalVacaciones)} con $800.000), en vez de ${formatDias(e6.diasCorridosIndemnizables)}. Además, si una fracción de día no alcanza a caber antes de un fin de semana o festivo, pasa al día hábil siguiente y esos días intermedios también se pagan.`,
            sources: [
              {
                text: 'Dirección del Trabajo, feriado proporcional',
                href: DT_FERIADO_PROPORCIONAL_URL,
              },
              { text: 'Dirección del Trabajo, ORD. 826/13', href: DT_ORD_826_URL },
            ],
          },
        ],
        example: {
          caption:
            'Vacaciones proporcionales de 1 a 11 meses, con término el lunes 30-11-2026: días hábiles (1,25 por mes), días corridos con los sábados, domingos y feriados nacionales que caen en el período (incluye el 8-12 y el 25-12), y monto con sueldo ÷ 30 por día corrido. Con otra fecha de término cambian los días corridos. Con 12 meses corresponde el feriado anual completo.',
          headers: [
            'Meses trabajados',
            'Días hábiles',
            'Días corridos',
            `Con ingreso mínimo (${formatCLP(INGRESO_MINIMO.mensual)})`,
            'Con $800.000',
          ],
          rows,
        },
      };
    }

    case 'feriado-progresivo': {
      const e = calculateFeriadoProgresivo({
        aniosEmpleadorActual: 6,
        aniosEmpleadoresAnteriores: 10,
        sueldoBruto: 900_000,
      });
      const e13 = calculateFeriadoProgresivo({ aniosEmpleadorActual: 13 });
      const rows = [3, 4, 5, 6, 7, 8, 9, 12, 15, 20].map((anios) => {
        const r = calculateFeriadoProgresivo({
          aniosEmpleadorActual: anios,
          aniosEmpleadoresAnteriores: 10,
        });
        return [`${anios}`, `${r.diasProgresivos}`, `${r.feriadoAnualTotal}`];
      });
      return {
        h1: 'Calculadora de feriado progresivo: días extra por antigüedad',
        ...withLinks([
          'El feriado progresivo suma 1 día hábil por cada 3 años nuevos trabajados para tu empleador actual, una vez que completas 10 años trabajados con uno o más empleadores, continuos o no (',
          { text: 'Dirección del Trabajo', href: DT_FERIADO_PROGRESIVO_URL },
          '; ',
          { text: 'Código del Trabajo, art. 68', href: BCN_CODIGO_TRABAJO_URL },
          `). Ejemplo: con 10 años anteriores y 6 años en tu empresa son ${e.diasProgresivos} días progresivos, ${e.feriadoAnualTotal} días hábiles de feriado anual en total.`,
        ]),
        shortAnswers: [
          {
            question: '¿Cuántos días de feriado progresivo me corresponden?',
            answer: `Tras los 10 años de base, cada 3 años nuevos con el empleador actual suman 1 día hábil. Sin años anteriores, con 13 años en tu empresa son ${e13.diasProgresivos} día progresivo (${e13.feriadoAnualTotal} días anuales); con 10 años anteriores y 6 en la actual, ${e.diasProgresivos} días (${e.feriadoAnualTotal} anuales). No hay tope legal de días.`,
            sources: [
              {
                text: 'Dirección del Trabajo, feriado progresivo',
                href: DT_FERIADO_PROGRESIVO_URL,
              },
            ],
          },
          {
            question: '¿Cuánto vale un día progresivo?',
            answer: `Como referencia, lo mismo que un día de feriado: tu sueldo mensual dividido por 30. Con ${formatCLP(900_000)} brutos son ${formatCLP(e.valorDiaFeriado)} por día. Se toma como descanso; el exceso sobre el feriado básico se puede negociar con el empleador y, si termina el contrato, se paga en el finiquito.`,
            sources: [
              { text: 'Código del Trabajo, arts. 68 y 73', href: BCN_CODIGO_TRABAJO_URL },
            ],
          },
          {
            question: '¿Los años con otros empleadores cuentan?',
            answer:
              'Sí, pero solo para completar los 10 años de base y hasta ese tope; se acreditan con cotizaciones previsionales. Los días progresivos se generan únicamente con períodos de 3 años nuevos en el empleador actual, según la interpretación de la Dirección del Trabajo.',
            sources: [
              {
                text: 'Dirección del Trabajo, feriado progresivo',
                href: DT_FERIADO_PROGRESIVO_URL,
              },
            ],
          },
        ],
        example: {
          caption:
            'Días progresivos con la base de 10 años ya completada (años anteriores = 10): cada 3 años nuevos con el empleador actual suman 1 día hábil sobre los 15 del feriado anual.',
          headers: ['Años con empleador actual', 'Días progresivos', 'Feriado anual total'],
          rows,
        },
      };
    }

    case 'asignacion-familiar': {
      const SUSESO_AF_URL = 'https://www.suseso.gob.cl/606/w3-article-498133.html';
      const t = ASIGNACION_FAMILIAR_2026;
      const tramos: {
        label: string;
        ingresoTxt: string;
        tramo: 'a' | 'b' | 'c' | 'd';
        sueldoRef: number;
      }[] = [
        {
          label: 'Tramo A',
          ingresoTxt: `hasta ${formatCLP(t.tramoA.ingresoMaximoCLP)}`,
          tramo: 'a',
          sueldoRef: t.tramoA.ingresoMaximoCLP,
        },
        {
          label: 'Tramo B',
          ingresoTxt: `hasta ${formatCLP(t.tramoB.ingresoMaximoCLP)}`,
          tramo: 'b',
          sueldoRef: t.tramoB.ingresoMaximoCLP,
        },
        {
          label: 'Tramo C',
          ingresoTxt: `hasta ${formatCLP(t.tramoC.ingresoMaximoCLP)}`,
          tramo: 'c',
          sueldoRef: t.tramoC.ingresoMaximoCLP,
        },
        {
          label: 'Tramo D',
          ingresoTxt: `sobre ${formatCLP(t.tramoC.ingresoMaximoCLP)}`,
          tramo: 'd',
          sueldoRef: t.tramoC.ingresoMaximoCLP + 1,
        },
      ];
      const rows = tramos.map(({ label, ingresoTxt, tramo, sueldoRef }) => {
        const r1 = calculateAsignacionFamiliar({ sueldoBruto: sueldoRef, numeroHijos: 1, tramo });
        const r2 = calculateAsignacionFamiliar({ sueldoBruto: sueldoRef, numeroHijos: 2, tramo });
        return [label, ingresoTxt, formatCLP(r1.asignacionMensual), formatCLP(r2.asignacionMensual)];
      });
      return {
        h1: 'Asignación familiar 2026: tramos y monto por carga',
        ...withLinks([
          `Desde el 1 de mayo de 2026 la asignación familiar es de ${formatCLP(t.tramoA.montoPorCargaCLP)}, ${formatCLP(t.tramoB.montoPorCargaCLP)} o ${formatCLP(t.tramoC.montoPorCargaCLP)} por cada carga reconocida, según el tramo de ingreso (`,
          { text: 'Ley 21.830, artículo 4', href: BCN_LEY_21830_URL },
          '; ',
          { text: 'SUSESO', href: SUSESO_AF_URL },
          `). Sobre ${formatCLP(t.tramoC.ingresoMaximoCLP)} no hay pago. El 1 de enero de 2027 los tramos de ingreso se reajustan en la misma proporción que el ingreso mínimo mensual; los valores exactos de 2027 los fija un decreto, a más tardar el 15 de enero de 2027. Esta calculadora sigue usando la tabla 2026 hasta que ese decreto se publique. Si no cotizas para asignación familiar revisa el `,
          { text: 'Subsidio Familiar (SUF)', href: '/calculadoras/calculadora-subsidio-familiar-suf' },
          ' o estima tu ',
          { text: 'sueldo líquido', href: '/calculadoras/calculadora-sueldo-liquido' },
          '.',
        ]),
        example: {
          caption:
            'Tramos y montos por carga vigentes desde el 1 de mayo de 2026 (Ley 21.830), calculados para 1 y 2 cargas reconocidas.',
          headers: ['Tramo', 'Ingreso mensual', '1 carga / mes', '2 cargas / mes'],
          rows,
        },
      };
    }

    case 'gratificacion-legal': {
      // E-014: todas las cifras salen de topeGratificacion() (constantes).
      const t = topeGratificacion();
      const tope2026 = topeGratificacion(
        getIngresoMinimoVigente(new Date('2026-12-31T12:00:00-03:00')).mensual,
      );
      const sueldos = [INGRESO_MINIMO.mensual, 800_000, t.umbral, 1_500_000];
      const rows = sueldos.map((sueldoBruto) => {
        const r = calculateGratificacion({
          sueldoBruto,
          mesesTrabajados: 12,
          tipoGratificacion: 'mensual',
        });
        return [
          formatCLP(sueldoBruto),
          formatCLP(r.gratificacionMensual),
          formatCLP(r.gratificacionAnual),
          r.metodo,
        ];
      });
      return {
        h1: `Calculadora de gratificación legal y tope ${t.anio} (4,75 IMM)`,
        ...withLinks([
          'En el sistema del artículo 50 del Código del Trabajo, la gratificación es el 25% de lo devengado por remuneraciones mensuales, con un tope de 4,75 ingresos mínimos mensuales al año (',
          { text: 'Dirección del Trabajo', href: DT_GRATIFICACION_URL },
          `). Con el ingreso mínimo de ${formatCLP(t.imm)}, vigente desde el ${t.vigenteDesdeTexto} (`,
          // La ficha BCN enlazada es la de la Ley 21.830; con otra ley, la ficha DT del IMM.
          { text: `Ley ${t.ley}`, href: t.ley === '21.830' ? BCN_LEY_21830_URL : DT_IMM_URL },
          `), el tope es ${formatCLP(t.anual)} al año, o ${formatCLP(t.mensual)} al mes. Desde un sueldo bruto de unos ${formatCLP(t.umbral)} al mes, la gratificación queda en el tope. Como es imponible, puedes revisar su efecto en tu `,
          { text: 'sueldo líquido', href: '/calculadoras/calculadora-sueldo-liquido' },
          '.',
        ]),
        shortAnswers: [
          {
            question: '¿Cuánto es 4,75 ingresos mínimos mensuales?',
            answer: `4,75 × ${formatCLP(t.imm)} = ${formatCLP(t.anual)} al año. Dividido en 12 son ${formatCLP(t.mensual)} al mes. Es el máximo de gratificación por trabajador en el sistema del artículo 50.`,
            sources: [
              { text: 'Dirección del Trabajo, gratificación legal', href: DT_GRATIFICACION_URL },
              { text: 'Dirección del Trabajo, ingreso mínimo mensual', href: DT_IMM_URL },
            ],
          },
          // Hasta que se cargue el IMM de 2027 explica el cambio; después responde
          // el tope de 2026, que se usa en el pago de abril de 2027.
          ...(t.vigenteDesde === IMM_LEY_21830_DESDE
            ? [
                {
                  question: 'El tope cambia el 1 de enero de 2027',
                  answer: `La Ley 21.830 reajusta el ingreso mínimo desde el 1 de enero de 2027 según la variación del IPC entre el 1 de mayo y el 31 de diciembre de 2026 (art. 1). Para la gratificación del año 2026, que se paga a más tardar en abril de 2027, el tope sigue siendo ${formatCLP(t.anual)}, porque se usa el ingreso mínimo vigente al 31 de diciembre de cada año. El tope de 2027 se calculará con el ingreso mínimo vigente al 31 de diciembre de 2027. Ese monto todavía no se conoce, y además la ley obliga a enviar un proyecto para un nuevo reajuste desde el 1 de julio de 2027 (art. 7). Actualizaremos esta página cuando se publique el valor oficial.`,
                  sources: [
                    { text: 'BCN, Ley 21.830', href: BCN_LEY_21830_URL },
                    {
                      text: 'Dirección del Trabajo, gratificación legal',
                      href: DT_GRATIFICACION_URL,
                    },
                  ],
                },
              ]
            : [
                {
                  question: '¿Cuál es el tope de la gratificación de 2026?',
                  answer: `${formatCLP(tope2026.anual)} al año, o ${formatCLP(tope2026.mensual)} al mes. Es el que se usa para la gratificación de 2026, que se paga a más tardar en abril de 2027, porque cuenta el ingreso mínimo vigente al 31 de diciembre de cada año (${formatCLP(tope2026.imm)}). El tope definitivo de 2027 dependerá del ingreso mínimo que rija el 31 de diciembre de 2027.`,
                  sources: [
                    {
                      text: 'Dirección del Trabajo, gratificación legal',
                      href: DT_GRATIFICACION_URL,
                    },
                    { text: 'BCN, Ley 21.830', href: BCN_LEY_21830_URL },
                  ],
                },
              ]),
          {
            question: '¿Si no trabajé el año completo?',
            answer:
              'El tope se aplica en proporción al tiempo trabajado. Pero si estuviste con licencia médica algunos meses, el tope no se reduce.',
            sources: [
              { text: 'Dirección del Trabajo, gratificación legal', href: DT_GRATIFICACION_URL },
            ],
          },
        ],
        example: {
          caption: `12 meses trabajados, ingreso mínimo de ${formatCLP(t.imm)} vigente desde el ${t.vigenteDesdeTexto} (tope mensual ${formatCLP(t.mensual)}). La fila de ${formatCLP(t.umbral)} muestra el sueldo desde el que se llega al tope.`,
          headers: ['Sueldo bruto', 'Gratificación mensual', 'Gratificación anual', 'Método'],
          rows,
        },
      };
    }

    case 'impuesto-herencia':
      return withLinks([
        'Cada heredero paga impuesto sobre su propia asignación líquida, con una escala progresiva de 1 % a 25 % en UTA (',
        { text: 'Ley 16.271, art. 2', href: 'https://www.bcn.cl/leychile/navegar?idNorma=172986' },
        '). Cónyuge, conviviente civil, hijos, nietos, padres y abuelos tienen exentas las primeras 50 UTA; hermanos, tíos, sobrinos y primos, 5 UTA con un recargo de 20 %; otras personas no tienen exención y pagan 40 % de recargo.',
      ]);

    case 'impuesto-segunda-categoria': {
      const sueldos = [800_000, 1_500_000, 2_500_000];
      const rows = sueldos.map((sueldoBrutoMensual) => {
        const r = calculateImpuestoSegundaCategoria({
          sueldoBrutoMensual,
          descontarCotizaciones: true,
          valorUF: ctx.uf,
          valorUTM: ctx.utm,
        });
        return [
          formatCLP(sueldoBrutoMensual),
          formatNum(r.rentaEnUTM),
          formatCLP(r.impuestoMensual),
          formatPercentage(r.tasaEfectiva, 2),
        ];
      });
      return {
        h1: 'Calculadora de impuesto de segunda categoría (impuesto único)',
        lead: 'El impuesto único de segunda categoría se calcula con tramos progresivos sobre la renta líquida imponible mensual (sueldo imponible menos AFP, salud y cesantía) expresada en UTM: el primer tramo, hasta 13,5 UTM, está exento; las tasas marginales van de 4% a 40%.',
        example: {
          caption:
            'Tabla mensual en UTM y 12 meses trabajados. Antes de aplicar la tabla se descuentan AFP Habitat (11,27%), Fonasa 7% y cesantía 0,6% (contrato indefinido), igual que en la calculadora de sueldo líquido. La UTM cambia cada mes, así que los límites en pesos también varían.',
          headers: [
            'Sueldo bruto mensual',
            'Base tributable en UTM',
            'Impuesto mensual',
            'Tasa efectiva',
          ],
          rows,
        },
      };
    }

    case 'sueldo-liquido': {
      const inverso = calculateSueldoBrutoFromLiquido(1_000_000, {
        afp: 'habitat',
        saludTipo: 'fonasa',
        contratoIndefinido: true,
        valorUF: ctx.uf,
        valorUTM: ctx.utm,
      });
      const immProvida = calculateSueldoLiquido({
        sueldoBruto: INGRESO_MINIMO.mensual,
        afp: 'provida',
        saludTipo: 'fonasa',
        contratoIndefinido: true,
        valorUF: ctx.uf,
        valorUTM: ctx.utm,
      });
      const immUno = calculateSueldoLiquido({
        sueldoBruto: INGRESO_MINIMO.mensual,
        afp: 'uno',
        saludTipo: 'fonasa',
        contratoIndefinido: true,
        valorUF: ctx.uf,
        valorUTM: ctx.utm,
      });
      const immHabitat = calculateSueldoLiquido({
        sueldoBruto: INGRESO_MINIMO.mensual,
        afp: 'habitat',
        saludTipo: 'fonasa',
        contratoIndefinido: true,
        valorUF: ctx.uf,
        valorUTM: ctx.utm,
      });
      const brutos = [500_000, INGRESO_MINIMO.mensual, 610_000, 750_000, 800_000, 1_200_000];
      const rows = brutos.map((sueldoBruto) => {
        const r = calculateSueldoLiquido({
          sueldoBruto,
          afp: 'habitat',
          saludTipo: 'fonasa',
          contratoIndefinido: true,
          valorUF: ctx.uf,
          valorUTM: ctx.utm,
        });
        return [
          formatCLP(sueldoBruto),
          formatCLP(r.totalDescuentos),
          formatCLP(r.liquido),
          formatPercentage(r.factorConversion, 1),
        ];
      });
      const fuentesCalculo: QuickAnswerLink[] = [
        {
          text: 'Superintendencia de Pensiones — cotizaciones y comisiones',
          href: 'https://www.spensiones.cl/portal/institucional/594/w3-propertyvalue-9893.html',
        },
        {
          text: 'SII — Impuesto único de segunda categoría',
          href: tablaImpuestoSii(ctx),
        },
        {
          text: 'AFC — Seguro de cesantía',
          href: 'https://www.afc.cl/que-es-el-seguro-de-cesantia/preguntas-frecuentes/seguro-de-cesantia/',
        },
        { text: 'Metodología', href: '/metodologia' },
        { text: 'Reportar una corrección', href: '/metodologia#reportar-correccion' },
      ];
      return {
        h1: 'Calcular sueldo líquido: calculadora de bruto a líquido',
        anchorId: 'como-calcular-sueldo-liquido-2026',
        shortAnswers: [
          {
            question: '¿Cuánto es el sueldo mínimo líquido en 2026?',
            answer: `Con el ingreso mínimo vigente de ${formatCLP(INGRESO_MINIMO.mensual)} brutos (Ley ${INGRESO_MINIMO.ley}), Fonasa 7% y contrato indefinido quedan entre ${formatCLP(immProvida.liquido)} (AFP ProVida, 1,45%) y ${formatCLP(immUno.liquido)} (AFP Uno, 0,46%) líquidos — ${formatCLP(immHabitat.liquido)} con AFP Habitat (1,27%) — sin impuesto único ni otros descuentos. En contrato a plazo fijo no se descuenta el 0,6% de cesantía, por lo que el líquido sube.`,
            sources: [
              {
                text: 'Dirección del Trabajo — Ingreso mínimo mensual',
                href: 'https://www.dt.gob.cl/portal/1628/w3-article-60141.html',
              },
              {
                text: 'Superintendencia de Pensiones — comisiones AFP',
                href: 'https://www.spensiones.cl/portal/institucional/594/w3-propertyvalue-9893.html',
              },
              {
                text: 'Sueldo mínimo 2026: tramos, valor día y hora',
                href: '/blog/sueldo-minimo-2026-calcular-liquido',
              },
            ],
          },
          {
            question: '¿Cómo calcular sueldo bruto desde el líquido?',
            answer: `Activa «Calcular sueldo bruto desde el líquido». Para ${formatCLP(1_000_000)} líquidos, con AFP Habitat, Fonasa y contrato indefinido, sin bonos ni descuentos adicionales, se estiman ${formatCLP(inverso.bruto)} brutos; la comprobación entrega ${formatCLP(inverso.liquido)} líquidos. Se consideran los topes e impuesto mediante búsqueda iterativa.`,
            sources: [
              {
                text: 'SII — Impuesto único de segunda categoría',
                href: tablaImpuestoSii(ctx),
              },
            ],
          },
          {
            question: '¿Qué es el sueldo imponible y cómo se diferencia del líquido?',
            answer:
              'El sueldo imponible es la suma de remuneraciones sobre las que se calculan tus cotizaciones (sueldo base, gratificación legal, horas extra, comisiones y bonos imponibles), excluyendo asignaciones no imponibles como colación, movilización o asignación familiar. El sueldo líquido es el monto final que recibes en tu cuenta tras restar AFP, salud, seguro de cesantía e impuesto único.',
            sources: [
              { text: 'Guía: total haberes, imponible y líquido', href: '/guias/sueldo-liquido-chile' },
              { text: 'Guía: sueldo mínimo Chile 2026–2027', href: '/guias/sueldo-minimo-chile-2026-2027' },
            ],
          },
          {
            question: '¿Cómo ver o hacer una liquidación de sueldo (formato Chile)?',
            answer:
              'El empleador está obligado por el artículo 54 del Código del Trabajo a entregar un comprobante (liquidación de sueldo) junto con cada pago, en formato papel o digital (portal de RR.HH. o correo). Un formato estándar de liquidación de sueldo incluye: datos del trabajador y empleador, haberes imponibles, haberes no imponibles, total haberes, descuentos legales (AFP, salud, cesantía, IUSC), otros descuentos y alcance líquido a pagar.',
            sources: [
              {
                text: 'Dirección del Trabajo — Comprobante de pago de remuneraciones (Ord. 4794/325)',
                href: 'https://www.dt.gob.cl/legislacion/1624/w3-article-60920.html',
              },
            ],
          },
        ],
        ...withLinks([
          'Para calcular tu sueldo líquido 2026 en Chile, descuenta del bruto imponible 10% de AFP más su comisión, 7% de salud (o el plan Isapre si supera el 7% con tope imponible), 0,6% de seguro de cesantía en contrato indefinido e impuesto único si aplica. No uses un porcentaje fijo; ',
          { text: 'convierte tu plan UF a pesos', href: '/calculadoras/calculadora-uf-clp' },
          '.',
        ]),
        topTable: {
          title: 'Descuentos del sueldo bruto: tasa y base',
          caption:
            'El impuesto único se calcula después de las cotizaciones. Los topes se expresan en UF y su equivalente en pesos cambia con el indicador.',
          headers: ['Concepto', 'Tasa o regla', 'Base y condición'],
          rows: [
            [
              'AFP',
              `${AFP_OBLIGATORIA_PCT}% + comisión de tu AFP`,
              `Renta imponible, hasta ${TOPE_IMPOSITIVO.afp_salud} UF`,
            ],
            [
              'FONASA',
              `${SALUD.fonasa.tasa}%`,
              `Renta imponible, hasta ${TOPE_IMPOSITIVO.afp_salud} UF`,
            ],
            [
              'Isapre',
              `${SALUD.isapre.tasa_minima}% o el plan, lo que sea mayor`,
              `La salud deducible del IUSC se limita a ${formatPercentage(SALUD.fonasa.tasa, 0)} de ${formatUF(TOPE_IMPOSITIVO.afp_salud, 0)}, equivalente a ${formatUF((SALUD.fonasa.tasa / 100) * TOPE_IMPOSITIVO.afp_salud, 1)}; el plan se ingresa en UF`,
            ],
            [
              'Seguro de cesantía',
              `${formatPercentage(SEGURO_CESANTIA.contrato_indefinido.trabajador, 1)} solo en contrato indefinido`,
              `Renta imponible, hasta ${TOPE_IMPOSITIVO.seguro_cesantia} UF`,
            ],
            [
              'Impuesto único',
              'Tramos progresivos',
              'Base después de AFP, salud y cesantía; el primer tramo está exento',
            ],
          ],
          reviewNote:
            'Supuestos y limitación: reglas para trabajador dependiente; AFP, salud, contrato, bonos y topes cambian el resultado, por lo que no existe un porcentaje fijo de descuento. Revisión: 29 de noviembre de 2026.',
          sources: fuentesCalculo,
        },
        example: {
          caption:
            'AFP Habitat (1,27%), Fonasa 7%, contrato indefinido, sin bonos ni otros descuentos; topes de 90 UF y 135,2 UF según corresponda.',
          headers: ['Sueldo bruto', 'Descuentos', 'Sueldo líquido', '% del bruto'],
          rows,
          reviewNote:
            'Procedencia: filas calculadas con calculateSueldoLiquido y las UF/UTM del contexto; los supuestos son los del caption y no representan todas las liquidaciones. Revisado el 29 de noviembre de 2026.',
          sources: fuentesCalculo,
        },
      };
    }

    case 'horas-extra': {
      const DT_HE_URL = 'https://www.dt.gob.cl/portal/1628/w3-article-95182.html';
      const BCN_CDT_URL = 'https://www.bcn.cl/leychile/navegar?idNorma=207436';
      const sueldos = [INGRESO_MINIMO.mensual, 800_000, 1_200_000];
      const rows = sueldos.map((sueldoBruto) => {
        const r50 = calculateHorasExtra({
          sueldoBruto,
          horasExtra: 10,
          jornadaSemanal: 42,
        });
        const r100 = calculateHorasExtra({
          sueldoBruto,
          horasExtra: 10,
          jornadaSemanal: 42,
          recargoPersonalizado: 100,
        });
        return [
          formatCLP(sueldoBruto),
          formatCLP(r50.valorHoraExtra),
          formatCLP(r50.totalHorasExtra),
          formatCLP(r100.totalHorasExtra),
        ];
      });
      const ej800_50 = calculateHorasExtra({
        sueldoBruto: 800_000,
        horasExtra: 10,
        jornadaSemanal: 42,
      });
      const ej800_100 = calculateHorasExtra({
        sueldoBruto: 800_000,
        horasExtra: 10,
        jornadaSemanal: 42,
        recargoPersonalizado: 100,
      });
      return {
        h1: 'Calculadora de horas extra en pesos: monto total con recargo 50% o 100%',
        anchorId: 'calcular-monto-horas-extra-clp',
        ...withLinks([
          'Calcula el monto total en pesos que te corresponde por tus horas extraordinarias según tu sueldo mensual, la cantidad de horas trabajadas y el recargo legal mínimo de 50% (',
          { text: 'Código del Trabajo, art. 32', href: BCN_CDT_URL },
          ') o un recargo contractual superior como 100%, usando el método de la ',
          { text: 'Dirección del Trabajo', href: DT_HE_URL },
          '. Si solo necesitas la tabla de multiplicadores por jornada, revisa el ',
          { text: 'factor hora extra (40, 42, 44 y 45 h)', href: '/calculadoras/calculadora-factor-hora-extra' },
          '.',
        ]),
        shortAnswers: [
          {
            question: '¿Cuánto pagan por 10 horas extra con recargo del 50% vs 100%?',
            answer: `Con un sueldo base mensual de ${formatCLP(800_000)} y jornada de 42 horas, 10 horas extra con el recargo legal mínimo del 50% suman ${formatCLP(ej800_50.totalHorasExtra)} brutos (${formatCLP(ej800_50.valorHoraExtra)}/hora). Si tu contrato o convenio pacta un recargo del 100%, esas mismas 10 horas suman ${formatCLP(ej800_100.totalHorasExtra)} brutos (${formatCLP(ej800_100.valorHoraExtra)}/hora). La ley no fija un 100% automático por domingo o festivo.`,
            sources: [
              { text: 'Dirección del Trabajo — cálculo horas extra', href: DT_HE_URL },
              { text: 'Normativa Ley 40 y 42 horas', href: '/blog/horas-extra-jornada-42-horas-chile-2026' },
            ],
          },
        ],
        example: {
          title: 'Total a pagar por 10 horas extra (recargo 50% legal vs 100% pactado)',
          caption:
            'Montos brutos imponibles con jornada de 42 horas semanales (vigente desde el 26 de abril de 2026, Ley 21.561). El 100% aplica solo si está pactado por contrato o convenio.',
          headers: [
            'Sueldo bruto',
            'Valor hora extra (50%)',
            'Total 10 h (50%)',
            'Total 10 h (100% pactado)',
          ],
          rows,
          reviewNote:
            'Cifras calculadas con calculateHorasExtra según fórmula oficial DT. Revisión: 3 de diciembre de 2026.',
          sources: [
            { text: 'Dirección del Trabajo — cálculo horas extra', href: DT_HE_URL },
            { text: 'Tabla de factores 40/42/44/45 h', href: '/calculadoras/calculadora-factor-hora-extra' },
          ],
        },
      };
    }

    case 'indemnizacion-anos-servicio': {
      // E-026: cifras generadas con el cálculo real y las constantes.
      const casos: [number, number, number][] = [
        [800_000, 5, 0],
        [900_000, 5, 7],
        [1_500_000, 12, 0],
      ];
      const rows = casos.map(([ultimoSueldo, añosTrabajados, mesesTrabajados]) => {
        const r = calculateIndemnizacion({
          ultimoSueldo,
          añosTrabajados,
          mesesTrabajados,
          incluyeGratificacion: false,
          valorUF: ctx.uf,
        });
        return [
          formatCLP(ultimoSueldo),
          mesesTrabajados
            ? `${añosTrabajados} años y ${mesesTrabajados} meses`
            : `${añosTrabajados} años`,
          `${r.añosIndemnizables}`,
          formatCLP(r.indemnizacionTotal),
        ];
      });
      const topeCLP = formatCLP(Math.round(INDEMNIZACION.tope_uf_mensual * ctx.uf));
      // 'AAAA-MM-DD' se formatea tal cual (new Date() lo leería como UTC y en Chile daría el día anterior).
      const isoDia = ctx.ufFecha?.match(/^(\d{4})-(\d{2})-(\d{2})$/);
      const ufFechaObj = ctx.ufFecha && !isoDia ? new Date(ctx.ufFecha) : null;
      const ufFechaTxt = isoDia
        ? `del ${isoDia[3]}-${isoDia[2]}-${isoDia[1]}`
        : ufFechaObj && !Number.isNaN(ufFechaObj.getTime())
          ? `del ${formatDDMMYYYY(ufFechaObj)}`
          : 'de hoy';
      return {
        ...withLinks([
          `Si te despiden por necesidades de la empresa o desahucio (art. 161) y llevabas un año o más, te corresponden ${INDEMNIZACION.dias_por_año} días de tu última remuneración mensual por cada año de servicio y fracción superior a seis meses, con un máximo de ${INDEMNIZACION.tope_años} años (`,
          { text: 'Dirección del Trabajo', href: DT_INDEMNIZACION_URL },
          `). La remuneración que se usa tiene un tope de ${INDEMNIZACION.tope_uf_mensual} UF (${topeCLP} con la UF ${ufFechaTxt}; `,
          { text: 'DT', href: DT_TOPE_UF_URL },
          '). Si no te avisaron con 30 días, se suma un mes de remuneración como indemnización sustitutiva del aviso previo (',
          { text: 'DT', href: DT_AVISO_PREVIO_URL },
          ').',
        ]),
        shortAnswers: [
          {
            question: '¿Qué entra en la remuneración que se usa para calcularla?',
            answer:
              'Todo lo que recibías cada mes: sueldo, gratificación mensual, comisiones, bonos mensuales, colación y movilización. No entran las horas extra, la asignación familiar ni los pagos esporádicos o anuales.',
            sources: [{ text: 'Dirección del Trabajo', href: DT_BASE_INDEMNIZACION_URL }],
          },
          {
            question: '¿Qué pasa si el despido es injustificado?',
            answer:
              'Puedes demandar dentro de 60 días hábiles desde la separación. Si el juez te da la razón, ordena pagar la indemnización por años de servicio con un recargo de 30%, 50%, 80% o 100% según la causal invocada.',
            sources: [{ text: 'Dirección del Trabajo, ORD. 296 (art. 168)', href: DT_ORD_296_URL }],
          },
        ],
        example: {
          caption: `Despido por art. 161 con aviso de 30 días, sin gratificación. Tope de ${INDEMNIZACION.tope_años} años y de ${INDEMNIZACION.tope_uf_mensual} UF con la UF usada en esta página.`,
          headers: ['Última remuneración', 'Antigüedad', 'Años indemnizables', 'Indemnización'],
          rows,
        },
      };
    }

    case 'finiquito': {
      const casos: [number, number][] = [
        [INGRESO_MINIMO.mensual, 2],
        [800_000, 5],
        [1_200_000, 8],
      ];
      const rows = casos.map(([ultimoSueldo, añosTrabajados]) => {
        const r = calculateFiniquito({
          ultimoSueldo,
          añosTrabajados,
          mesesTrabajados: 6,
          causaTermino: 'necesidades_empresa',
          incluyeAvisoPrevio: true,
          tieneGratificacion: false,
          fechaTermino: '2026-10-16',
        });
        return [
          formatCLP(ultimoSueldo),
          `${añosTrabajados}`,
          formatCLP(r.indemnizacionAniosServicio),
          formatCLP(r.totalFiniquito),
        ];
      });
      // Tres casos con término el martes 15-12-2026 y 15 días trabajados ese mes.
      const sueldosResueltos = [700_000, 900_000, INGRESO_MINIMO.mensual];
      const resueltos = [
        calculateFiniquito({
          causaTermino: 'renuncia',
          ultimoSueldo: sueldosResueltos[0],
          añosTrabajados: 1,
          mesesTrabajados: 4,
          diasTrabajadosUltimoMes: 15,
          tieneGratificacion: false,
          fechaTermino: '2026-12-15',
        }),
        calculateFiniquito({
          causaTermino: 'necesidades_empresa',
          ultimoSueldo: sueldosResueltos[1],
          añosTrabajados: 3,
          mesesTrabajados: 7,
          diasTrabajadosUltimoMes: 15,
          incluyeAvisoPrevio: true,
          aporteEmpleadorAfc: 620_000,
          tieneGratificacion: false,
          fechaTermino: '2026-12-15',
        }),
        calculateFiniquito({
          causaTermino: 'vencimiento_plazo',
          ultimoSueldo: sueldosResueltos[2],
          añosTrabajados: 0,
          mesesTrabajados: 6,
          diasTrabajadosUltimoMes: 15,
          tieneGratificacion: false,
          fechaTermino: '2026-12-15',
        }),
      ];
      const montoONada = (monto: number) => (monto > 0 ? formatCLP(monto) : 'No corresponde');
      return {
        h1: 'Calcular finiquito 2026: cálculo de indemnización, vacaciones y aviso',
        ...withLinks([
          `Si te despiden por necesidades de la empresa o desahucio y llevabas al menos un año, el finiquito incluye ${INDEMNIZACION.dias_por_año} días de tu última remuneración mensual por cada año trabajado (máximo ${INDEMNIZACION.tope_años} años y con una base de hasta ${INDEMNIZACION.tope_uf_mensual} UF del último día del mes anterior al pago), un mes más si no te avisaron con 30 días de anticipación, y siempre el feriado proporcional y los días trabajados del mes (`,
          { text: 'Código del Trabajo, arts. 163 y 172', href: BCN_CODIGO_TRABAJO_URL },
          '). El empleador debe pagarlo dentro de 10 días hábiles desde tu salida (',
          { text: 'art. 177, Dirección del Trabajo', href: DT_ORD_596_URL },
          ').',
        ]),
        shortAnswersPlacement: 'after-calculator',
        shortAnswers: [
          {
            question: '¿Qué significa "me reservo el derecho" en el finiquito?',
            answer:
              'Puedes firmar el finiquito y dejar escrita una reserva de derechos sobre los conceptos o montos con los que no estás de acuerdo, de forma específica, para reclamarlos después. No necesitas que el empleador lo acepte, y igual te deben pagar lo no disputado.',
            sources: [
              {
                text: 'Dirección del Trabajo, Dictamen ORD. N° 1315/26 del 04-08-2022 (Ley 21.361)',
                href: 'https://dt.gob.cl/legislacion/1624/w3-article-122511.html',
              },
            ],
          },
          {
            question: '¿Cuánto tiempo tiene el empleador para pagar el finiquito?',
            answer:
              'Diez días hábiles desde que terminas de trabajar para firmarlo y poner el pago a tu disposición. Solo puede pagarse en cuotas si ambas partes lo acuerdan.',
            sources: [
              { text: 'Código del Trabajo, art. 177', href: BCN_CODIGO_TRABAJO_URL },
              { text: 'Dirección del Trabajo, ORD. 596 de 21-04-2023', href: DT_ORD_596_URL },
            ],
          },
          {
            question: '¿Con qué sueldo se calcula el finiquito?',
            answer: `Con la última remuneración mensual: todo lo que recibías cada mes al terminar el contrato (sueldo, comisiones, bonos mensuales, colación, movilización, gratificación si se paga mes a mes y cotizaciones de cargo del trabajador). No cuentan las horas extra, la asignación familiar ni los pagos esporádicos o anuales. Tiene tope de ${INDEMNIZACION.tope_uf_mensual} UF del último día del mes anterior al pago. Si tu remuneración es variable, se usa el promedio de los últimos 3 meses calendario completos (art. 172).`,
            sources: [
              { text: 'Código del Trabajo, art. 172', href: BCN_CODIGO_TRABAJO_URL },
              {
                text: 'Dirección del Trabajo',
                href: 'https://www.dt.gob.cl/portal/1628/w3-article-60585.html',
              },
            ],
          },
        ],
        example: {
          caption:
            'Despido por necesidades de la empresa (Art. 161) con término el viernes 16-10-2026, 6 meses del último año, sin aviso previo de 30 días y sin gratificación proporcional. El feriado proporcional (7,5 días hábiles) se paga en días corridos: 11,5 desde el 17-10-2026. No incluye recargos judiciales.',
          headers: ['Último sueldo', 'Años', 'Indemnización por años', 'Total finiquito estimado'],
          rows,
        },
        tablas: [
          {
            id: 'finiquitos-resueltos',
            title: 'Tres finiquitos resueltos, línea por línea',
            caption:
              'Todos terminan el martes 15-12-2026, con 15 días trabajados en el mes y sin horas extra ni gratificación pendiente. En el segundo no hubo aviso de 30 días y el certificado de la AFC muestra $620.000 aportados por el empleador. El sueldo del tercero es el ingreso mínimo vigente.',
            headers: ['Línea', 'Renuncia', 'Necesidades de la empresa', 'Vencimiento del plazo'],
            rows: [
              ['Sueldo mensual', ...sueldosResueltos.map((sueldo) => formatCLP(sueldo))],
              ['Antigüedad', '1 año y 4 meses', '3 años y 7 meses', '6 meses'],
              ['15 días trabajados (art. 63 bis)', ...resueltos.map((r) => formatCLP(r.sueldoPendiente))],
              [
                'Vacaciones proporcionales (art. 73)',
                ...resueltos.map(
                  (r) =>
                    `${formatCLP(r.vacacionesProporcionales)} (${r.desglose.diasVacaciones.toLocaleString('es-CL')} días corridos)`,
                ),
              ],
              [
                'Años de servicio (art. 163)',
                ...resueltos.map((r) =>
                  r.indemnizacion > 0
                    ? `${formatCLP(r.indemnizacion)} (${r.desglose.añosIndemnizacion} años)`
                    : 'No corresponde',
                ),
              ],
              ['Aviso previo (art. 162)', ...resueltos.map((r) => montoONada(r.indemnizacionAvisoPrevio))],
              [
                'Descuento del aporte AFC (Ley 19.728, art. 13)',
                ...resueltos.map((r) =>
                  r.descuentoAporteEmpleadorAfc > 0
                    ? `−${formatCLP(r.descuentoAporteEmpleadorAfc)}`
                    : 'No corresponde',
                ),
              ],
              ['Total', ...resueltos.map((r) => formatCLP(r.totalFiniquito))],
            ],
            reviewNote:
              'En el segundo caso, 3 años y 7 meses cuentan como 4 años, porque la fracción pasa de 6 meses.',
            sources: [
              { text: 'Código del Trabajo', href: BCN_CODIGO_TRABAJO_URL },
              { text: 'Ley 19.728', href: 'https://www.bcn.cl/leychile/navegar?idNorma=184979' },
              { text: 'Dirección del Trabajo, feriado proporcional', href: DT_FERIADO_PROPORCIONAL_URL },
            ],
          },
        ],
      };
    }

    case 'utm-clp': {
      // Ejemplo con el valor fresco si existe; si no, el valor de contexto
      // (comportamiento previo). El lead nunca usa el snapshot.
      const valorUTM = ctx.utmFresca?.value ?? ctx.utm;
      const montos = [0.5, 1, 1.5, 2, 3, 5, 10, 12, 20, 50, 100];
      const aPesosUTM = (monto: number, valor: number) =>
        Math.round(calculateUTMCLP({ monto, direccion: 'utm-a-clp', valorUTM: valor }).montoConvertido);
      const rows = montos.map((monto) => [
        monto === 12
          ? '12 UTM (1 UTA)'
          : `${formatNum(monto, Number.isInteger(monto) ? 0 : 1)} UTM`,
        formatCLP(aPesosUTM(monto, valorUTM)),
      ]);
      const partsFresca = ctx.utmFresca ? toSantiagoParts(new Date(ctx.utmFresca.date)) : null;
      const respuestaMontosUTM =
        ctx.utmFresca && partsFresca
          ? `Con la UTM de ${MESES_ES_CL[partsFresca.month - 1]} de ${partsFresca.year} (${formatCLP(ctx.utmFresca.value)} según el SII): 1 UTM = ${formatCLP(aPesosUTM(1, ctx.utmFresca.value))}, 1,5 UTM = ${formatCLP(aPesosUTM(1.5, ctx.utmFresca.value))} y 10 UTM = ${formatCLP(aPesosUTM(10, ctx.utmFresca.value))}. Para cualquier otro valor, multiplica las UTM por el valor vigente del mes.`
          : 'Multiplica la cantidad de UTM (como 1, 1,5 o 10 UTM) por el valor mensual vigente publicado por el SII. Usa el conversor de esta página para calcular cualquier monto en pesos chilenos y revisa la tabla de equivalencias más abajo.';
      return {
        h1: 'Valor UTM hoy en Chile: conversor UTM a pesos chilenos',
        anchorId: 'valor-utm-pesos-chilenos',
        ...withLinks(buildUTMLeadParts(ctx.utmFresca)),
        shortAnswers: [
          {
            question: '¿Cuál es el valor de la UTM hoy en Chile?',
            answer:
              ctx.utmFresca && partsFresca
                ? `El valor de la UTM vigente en ${MESES_ES_CL[partsFresca.month - 1]} de ${partsFresca.year} es ${formatCLP(ctx.utmFresca.value)} pesos chilenos, según la publicación mensual oficial del SII. La UTM se mantiene fija durante todo el mes calendario y cambia el día 1 de cada mes según la variación del IPC.`
                : 'El valor de la UTM en Chile cambia el día 1 de cada mes según la variación del IPC informada por el INE y es publicado oficialmente por el Servicio de Impuestos Internos (SII). Usa la calculadora de arriba para convertir cualquier monto en UTM a pesos.',
            sources: [
              {
                text: 'SII, tabla oficial UTM y UTA',
                href: tablaUtmSii(partsFresca?.year),
              },
              { text: 'Guía UF y UTM en Chile', href: '/guias/uf-utm-indicadores-chile' },
            ],
          },
          {
            question: '¿Cuánto es 1 UTM, 1,5 UTM y 10 UTM en pesos chilenos?',
            answer: respuestaMontosUTM,
            sources: [
              {
                text: 'SII, valores UTM y UTA',
                href: tablaUtmSii(partsFresca?.year),
              },
              { text: 'Calendario UTM por mes', href: '/mes' },
            ],
          },
          {
            question: '¿Y la UF?',
            answer:
              'La UF es la otra unidad de cuenta reajustable de Chile: cambia todos los días según el IPC y se usa en créditos hipotecarios, arriendos y contratos. Para convertir UF a pesos con el valor del día, usa el conversor UF a pesos.',
            sources: [
              { text: 'Conversor UF a pesos', href: '/calculadoras/calculadora-uf-clp' },
              { text: 'Banco Central, metodología de la UF', href: BCCH_UF_METODOLOGIA_URL },
            ],
          },
        ],
        example: {
          caption: `Equivalencias con UTM de ${formatCLP(valorUTM)}${mesUTMEjemplo(ctx)}. El valor se reajusta cada mes según el IPC.`,
          headers: ['Monto en UTM', 'Equivalente en pesos'],
          rows,
        },
      };
    }

    case 'uf-clp': {
      // E-018: todas las cifras salen de la UF del contexto; nunca a mano.
      const uf = ctx.uf;
      const fechaObj = ctx.ufFecha ? new Date(ctx.ufFecha) : null;
      const fecha = fechaObj && !Number.isNaN(fechaObj.getTime()) ? formatDDMMYYYY(fechaObj) : '';
      const aPesos = (monto: number) =>
        Math.round(calculateUFCLP({ monto, direccion: 'uf-a-clp', valorUF: uf }).montoConvertido);
      const rows = UF_MONTOS_TABLA.map((monto) => [
        `${formatNum(monto, 0)} UF`,
        formatCLP(aPesos(monto)),
      ]);
      const diezMillonesEnUF = calculateUFCLP({
        monto: 10_000_000,
        direccion: 'clp-a-uf',
        valorUF: uf,
      }).montoConvertido;
      const conversion: QuickAnswerPart[] = [
        ' Para pasar pesos a UF, divide por ese valor. Para convertir UF a pesos, multiplica. Por ejemplo, ',
        { text: '30 UF', href: '/uf/30-uf-a-pesos' },
        ` equivalen a ${formatCLP(aPesos(30))} y 1.000 UF a ${formatCLP(aPesos(1_000))}.`,
      ];
      const leadParts: QuickAnswerPart[] =
        ctx.ufFresca && fecha
          ? [
              `Hoy ${fecha} la UF vale ${formatCLP2(uf)} pesos chilenos según el `,
              { text: 'Banco Central de Chile', href: BCCH_INDICADORES_URL },
              '.',
              ...conversion,
            ]
          : [
              `Valor de referencia: la UF${fecha ? ` del ${fecha}` : ''} es ${formatCLP2(uf)} pesos chilenos.`,
              ...conversion,
              ' Antes de pagar, confirma la UF del día en el ',
              { text: 'Banco Central de Chile', href: BCCH_INDICADORES_URL },
              '.',
            ];
      const conLaUF = fecha ? `con la UF del ${fecha}` : `con una UF de ${formatCLP2(uf)}`;
      const aUF = (pesos: number) =>
        calculateUFCLP({ monto: pesos, direccion: 'clp-a-uf', valorUF: uf }).montoConvertido;
      return {
        h1: 'Calculadora UF a pesos chilenos y pesos a UF con tabla',
        anchorId: 'valor-uf-pesos-chilenos',
        ...withLinks(leadParts),
        // El formulario y la conversión en ambos sentidos quedan arriba.
        shortAnswersPlacement: 'after-calculator',
        topTable: {
          id: 'uf-ambos-sentidos',
          title: 'UF a pesos y pesos a UF',
          caption: `Calculado ${conLaUF}${fecha ? ` (${formatCLP2(uf)})` : ''}. Para otro monto usa la calculadora; la tabla completa va de 1 a 6.500 UF.`,
          links: [
            { text: 'Ver tabla de 1 a 6.500 UF', href: '#tabla-uf-pesos' },
            { text: 'Ir a la calculadora', href: '#calculator-form' },
          ],
          headers: ['Conversión', 'Resultado'],
          rows: [
            ['1 UF a pesos', formatCLP2(uf)],
            ['10 UF a pesos', formatCLP(aPesos(10))],
            ['100 UF a pesos', formatCLP(aPesos(100))],
            [`${formatCLP(100_000)} a UF`, `${formatNum(aUF(100_000), 2)} UF`],
            [`${formatCLP(1_000_000)} a UF`, `${formatNum(aUF(1_000_000), 2)} UF`],
            [`${formatCLP(10_000_000)} a UF`, `${formatNum(aUF(10_000_000), 2)} UF`],
          ],
        },
        shortAnswers: [
          {
            question: '¿Cuál es el valor de la UF hoy en Chile?',
            answer:
              ctx.ufFresca && fecha
                ? `El valor de la UF hoy (${fecha}) en Chile es ${formatCLP2(uf)} pesos chilenos, según el Banco Central de Chile. Usa este convertidor de UF para pasar de UF a pesos o de pesos a UF al instante.`
                : `El valor de referencia disponible de la UF${fecha ? ` (${fecha})` : ''} es ${formatCLP2(uf)} pesos chilenos. Para operaciones oficiales, confirma el valor diario en el Banco Central de Chile o el SII.`,
            sources: [
              { text: 'Banco Central, indicadores diarios', href: BCCH_INDICADORES_URL },
              { text: 'Metodología del Banco Central', href: BCCH_UF_METODOLOGIA_URL },
              { text: 'Guía UF y UTM en Chile', href: '/guias/uf-utm-indicadores-chile' },
            ],
          },
          {
            question: '¿Cuánto es 1 UF en pesos chilenos?',
            answer: `1 UF equivale a ${formatCLP2(uf)} pesos chilenos ${conLaUF}. Para pasar cualquier monto de UF a pesos, multiplica las UF por ese valor diario oficial.`,
            sources: [{ text: 'Banco Central, indicadores diarios', href: BCCH_INDICADORES_URL }],
          },
          {
            question: '¿Dónde veo la UF de una fecha pasada?',
            answer:
              'En la tabla oficial de valores diarios de la UF del Servicio de Impuestos Internos, organizada por año y mes, y en la serie histórica del Banco Central de Chile. Para una escritura, un crédito o un contrato, usa siempre el valor del día exacto de la operación.',
            sources: [
              { text: 'SII, valores de la UF 2027', href: VERIFICACION_VALORES.uf.fuente },
              { text: 'SII, valores de la UF 2026', href: 'https://www.sii.cl/valores_y_fechas/uf/uf2026.htm' },
              { text: 'Banco Central, serie de la UF', href: BCCH_UF_SERIE_URL },
            ],
          },
          {
            question: '¿Cuánto son 3.000 UF en pesos?',
            answer: `${formatCLP(aPesos(3_000))} ${conLaUF}. La equivalencia completa está en la tabla de esta página y cambia cada día con el valor oficial.`,
            sources: [{ text: 'Banco Central, indicadores diarios', href: BCCH_INDICADORES_URL }],
          },
          {
            question: '¿Cuánto son 1.000 UF en pesos?',
            answer: `${formatCLP(aPesos(1_000))} ${conLaUF}.`,
            sources: [{ text: 'Banco Central, indicadores diarios', href: BCCH_INDICADORES_URL }],
          },
          {
            question: '¿Cuánto son 200 UF en pesos?',
            answer: `${formatCLP(aPesos(200))} ${conLaUF}.`,
            sources: [{ text: 'Banco Central, indicadores diarios', href: BCCH_INDICADORES_URL }],
          },
          {
            question: '¿Cuánto son 90 UF en pesos?',
            answer: `${formatCLP(aPesos(90))} ${conLaUF}. Si buscas el tope imponible en pesos, usa la calculadora de tope imponible.`,
            sources: [
              {
                text: 'Calculadora de tope imponible',
                href: '/calculadoras/calculadora-tope-imponible-90-uf',
              },
              { text: 'Banco Central, indicadores diarios', href: BCCH_INDICADORES_URL },
            ],
          },
          {
            question: '¿Cómo convierto pesos a UF?',
            answer: `Divide el monto en pesos por el valor de la UF del día. Por ejemplo, $10.000.000 ÷ ${formatCLP2(uf)} = ${formatNum(diezMillonesEnUF, 2)} UF (con 2 decimales).`,
            sources: [{ text: 'Banco Central, indicadores diarios', href: BCCH_INDICADORES_URL }],
          },
        ],
        example: {
          id: 'tabla-uf-pesos',
          title: 'Tabla de montos: UF a pesos',
          caption: `Tabla de UF a pesos ${fecha ? `con la UF del ${fecha}: ${formatCLP2(uf)}` : `con una UF de ${formatCLP2(uf)}`}${ctx.ufFresca ? ' (Banco Central de Chile)' : ''}. Montos redondeados al peso. La UF cambia todos los días.`,
          headers: ['Monto en UF', 'Equivalente en pesos'],
          rows,
        },
      };
    }

    case 'ipc': {
      // Todas las cifras salen de IPC_SERIE_2023 (INE, base 2023 = 100);
      // nunca escritas a mano.
      const mesLargo = (clave: string) => {
        const [y, m] = clave.split('-').map(Number);
        return `${MESES_ES_CL[m - 1]} de ${y}`;
      };
      const ultimo = IPC_ULTIMO_MES;
      const [ultY, ultM] = ultimo.split('-').map(Number);
      const prev = ultM === 1 ? `${ultY - 1}-12` : `${ultY}-${String(ultM - 1).padStart(2, '0')}`;
      const dicAnterior = `${ultY - 1}-12`;
      const mismoMesAnioAntes = `${ultY - 1}-${String(ultM).padStart(2, '0')}`;
      const indiceTxt = ipcIndiceMes(ultimo)!.toLocaleString('es-CL', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
      const varMensual = variacionIpcEntreMeses(prev, ultimo).variacionRedondeadaPct;
      const varAcumulada = variacionIpcEntreMeses(dicAnterior, ultimo).variacionRedondeadaPct;
      const varInteranual = variacionIpcEntreMeses(
        mismoMesAnioAntes,
        ultimo,
      ).variacionRedondeadaPct;
      const fechaBoletin = fechaLargaISO(IPC_FECHA_PUBLICACION);
      const factorEjemplo = ipcIndiceMes(ultimo)! / ipcIndiceMes(dicAnterior)!;
      const montosEjemplo = [100_000, 500_000, 1_000_000];
      const leadParts: QuickAnswerPart[] = [
        `El último IPC publicado por el INE es el de ${mesLargo(ultimo)} (índice ${indiceTxt}, boletín del ${fechaBoletin}): la variación interanual a ese mes es ${formatPercentage(varInteranual)} y la acumulada del año, ${formatPercentage(varAcumulada)}. Reajusta un monto entre dos meses con la misma `,
        { text: 'serie oficial del INE base 2023 = 100', href: IPC_FUENTE_URL },
        '.',
      ];
      return {
        h1: 'Calculadora IPC Chile: variación entre meses y monto reajustado',
        ...withLinks(leadParts),
        topTable: {
          title: 'Variaciones de referencia del IPC',
          caption: `Serie oficial del INE, base anual 2023 = 100. El INE publica la variación con un decimal.`,
          headers: ['Período', 'Variación del IPC'],
          rows: [
            [`Último mes (${mesLargo(prev)} → ${mesLargo(ultimo)})`, formatPercentage(varMensual)],
            [
              `Acumulada ${ultY} (diciembre de ${ultY - 1} → ${mesLargo(ultimo)})`,
              formatPercentage(varAcumulada),
            ],
            [
              `Interanual (${mesLargo(mismoMesAnioAntes)} → ${mesLargo(ultimo)})`,
              formatPercentage(varInteranual),
            ],
          ],
        },
        shortAnswers: [
          {
            question: '¿Cómo se calcula el reajuste por IPC?',
            answer:
              'La variación porcentual es (IPC final ÷ IPC inicial − 1) × 100, y el monto reajustado es monto × (IPC final ÷ IPC inicial), con los índices de la serie oficial del INE base 2023 = 100. El INE publica la variación con un decimal.',
            sources: [
              { text: 'INE, uso de la Calculadora IPC', href: IPC_METODOLOGIA_URL },
              { text: 'INE, calculadora oficial del IPC', href: IPC_FUENTE_URL },
            ],
          },
          {
            question: '¿Qué mes inicial elijo para un reajuste de arriendo o contrato?',
            answer:
              'Según la guía del INE, para incluir la inflación del primer mes del período el mes inicial es el inmediatamente anterior; para la variación acumulada del año, diciembre del año anterior. Si el contrato fija otro mes, usa el que indique el contrato.',
            sources: [{ text: 'INE, uso de la Calculadora IPC', href: IPC_METODOLOGIA_URL }],
          },
          {
            question: '¿La UF también se reajusta con el IPC?',
            answer:
              'Sí: el Banco Central reajusta la UF cada día según la variación del IPC del mes anterior. Para convertir UF a pesos con el valor del día, usa el conversor UF a pesos.',
            sources: [
              { text: 'Conversor UF a pesos', href: '/calculadoras/calculadora-uf-clp' },
              { text: 'Banco Central, metodología de la UF', href: BCCH_UF_METODOLOGIA_URL },
            ],
          },
        ],
        example: {
          caption: `Reajuste por IPC entre diciembre de ${ultY - 1} y ${mesLargo(ultimo)} (serie INE base 2023 = 100). Montos redondeados al peso.`,
          headers: [`Monto en diciembre de ${ultY - 1}`, `Equivalente en ${mesLargo(ultimo)}`],
          rows: montosEjemplo.map((monto) => [
            formatCLP(monto),
            formatCLP(Math.round(monto * factorEjemplo)),
          ]),
        },
      };
    }

    case 'contribuciones': {
      const P = CONTRIBUCIONES_BIENES_RAICES;
      const montos = [60_000_000, 100_000_000, 150_000_000, 250_000_000, 400_000_000];
      const rows = montos.map((avaluo) => {
        const r = calculateContribuciones({ avaluoFiscal: avaluo, destino: 'habitacional' });
        return [
          `Habitacional ${formatCLP(avaluo)}`,
          formatCLP(r.contribucionAnual),
          formatCLP(r.contribucionCuota),
        ];
      });
      const casa100 = calculateContribuciones({
        avaluoFiscal: 100_000_000,
        destino: 'habitacional',
      });
      const comercial = calculateContribuciones({
        avaluoFiscal: 100_000_000,
        destino: 'comercial',
      });
      rows.push([
        'Comercial $100.000.000',
        formatCLP(comercial.contribucionAnual),
        formatCLP(comercial.contribucionCuota),
      ]);
      return {
        h1: 'Calculadora de contribuciones: estima tu cuota con el avalúo fiscal',
        lead: `Una casa con avalúo fiscal de ${formatCLP(casa100.avaluoFiscal)} paga unos ${formatCLP(casa100.contribucionAnual)} de contribuciones al año, en cuatro cuotas de ${formatCLP(casa100.contribucionCuota)}. Las viviendas no pagan por los primeros ${formatCLP(P.exencionHabitacional)} de avalúo (${P.periodoLabel}). Sobre ese monto se aplica ${formatPercentage(P.tasaHabitacionalBaja, 3)} anual hasta un avalúo total de ${formatCLP(P.umbralCambioTasa)} y ${formatPercentage(P.tasaGeneral, 3)} más una sobretasa de ${formatPercentage(P.sobretasaFiscal, 3)} sobre el exceso. El total anual se paga en cuatro cuotas.`,
        example: {
          caption: `Estimación con las reglas SII del ${P.periodoLabel}.`,
          headers: ['Avalúo fiscal', 'Contribución anual', 'Cuota (1 de 4)'],
          rows,
        },
      };
    }

    case 'credito-cae': {
      return buildCreditoCaeQuickAnswerV2({
        uf: ctx.uf,
        utm: ctx.utm,
        ufFecha: ctx.ufFecha,
      });
    }

    case 'patente-comercial': {
      const capitales = [10_000_000, 50_000_000, 150_000_000, 500_000_000];
      const rows = capitales.map((c) => {
        const baja = calculatePatenteComercial({
          capitalInvertido: c,
          actividad: 'comercio',
          comuna: 'otra',
        });
        const alta = calculatePatenteComercial({
          capitalInvertido: c,
          actividad: 'comercio',
          comuna: 'santiago',
        });
        return [formatCLP(c), formatCLP(baja.patenteAnual), formatCLP(alta.patenteAnual)];
      });
      // La 2.ª cuota se reajusta por el IPC del 1 de junio al 30 de noviembre (art. 29).
      const ipcSegundaCuota = variacionIpcEntreMeses('2026-05', '2026-11').variacionRedondeadaPct;
      const fuenteRentas: QuickAnswerLink = {
        text: 'Ley de Rentas Municipales, arts. 24 y 29',
        href: 'https://www.bcn.cl/leychile/navegar?idNorma=18967',
      };
      return {
        h1: 'Patente comercial municipal: cómo se calcula y cuánto pagar',
        ...withLinks([
          `La patente comercial se calcula aplicando la tasa de tu municipalidad, entre 2,5 y 5 por mil, sobre el capital propio tributario. El monto anual no puede ser menor a 1 UTM (${formatCLP(UTM.valor)}) ni mayor a 8.000 UTM. Se paga una vez al año, al contado en julio o en dos cuotas, en julio y enero. El `,
          { text: 'IVA de tus ventas', href: '/calculadoras/calculadora-iva' },
          ' se calcula por separado.',
        ]),
        shortAnswers: [
          {
            question: '¿Cuándo se paga la patente comercial en 2027?',
            answer: `La segunda cuota del período julio 2026–junio 2027 se paga dentro de enero de 2027 y la patente del período siguiente, al contado o su primera cuota, dentro de julio de 2027. El 31 de enero de 2027 cae domingo: paga antes o confirma el último día con tu municipalidad.`,
            sources: [
              fuenteRentas,
              { text: 'Patente comercial 2027: cuota de enero', href: '/blog/patente-comercial-2027-calcular' },
            ],
          },
          {
            question: '¿Cuánto sube la cuota de enero?',
            answer: `La segunda cuota se reajusta por el IPC del 1 de junio al 30 de noviembre, que en 2026 acumuló ${formatPercentage(ipcSegundaCuota, 1)}. Si tu patente anual es de $150.000, la mitad son $75.000 y con ese reajuste quedan en unos ${formatCLP(Math.round(750 * (1 + ipcSegundaCuota / 100)) * 100)}. El monto exacto lo informa tu municipalidad.`,
            sources: [fuenteRentas, { text: 'INE, calculadora del IPC', href: IPC_FUENTE_URL }],
          },
          {
            question: '¿Cuánto es lo mínimo que se paga?',
            answer: `1 UTM al año (${formatCLP(UTM.valor)}), aunque la tasa sobre tu capital dé menos. Es lo que pagan los capitales pequeños y quienes no están obligados a llevar balance.`,
            sources: [fuenteRentas],
          },
        ],
        example: {
          caption: `Montos anuales con UTM de ${formatCLP(UTM.valor)}; aplican los topes de 1 y 8.000 UTM. La tasa exacta la fija cada municipalidad.`,
          headers: ['Capital propio', 'Anual con 2,5 por mil', 'Anual con 5 por mil'],
          rows,
        },
      };
    }

    case 'sueldo-part-time': {
      // Tabla de jornadas (brief 2026-10-29): montos desde
      // calculateSueldoPartTime; la última fila sigue la jornada vigente.
      const jornadaVigente = getTramoJornadaLegal();
      const proximo = getProximoCambioJornada();
      const jornadas = [18, 20, 25, 30, 36, jornadaVigente.horas];
      const rows = jornadas.map((horas) => {
        const r = calculateSueldoPartTime({ horasSemanales: horas });
        const tipo = r.esJornadaParcial
          ? 'Parcial: mínimo proporcional'
          : r.esJornadaIntermedia
            ? 'Intermedia: mínimo íntegro'
            : 'Completa (vigente)';
        return [`${horas} horas`, tipo, formatCLP(r.minimoLegal), formatCLP(r.valorHora)];
      });
      const cambio = proximo
        ? ` y baja a ${proximo.horas} horas el ${fechaLargaISO(proximo.vigenteDesde)} (Ley 21.561)`
        : ' (Ley 21.561)';
      const r20 = calculateSueldoPartTime({ horasSemanales: 20 });
      const r30 = calculateSueldoPartTime({ horasSemanales: 30 });
      return {
        h1: 'Sueldo part time 20 y 30 horas en Chile: mínimo legal y valor hora',
        anchorId: 'respuesta-sueldo-part-time',
        ...withLinks([
          `Un trabajador part time de 20 horas gana como mínimo ${formatCLP(r20.minimoLegal)} brutos al mes y uno de 30 horas ${formatCLP(r30.minimoLegal)}, con el ingreso mínimo de ${formatCLP(INGRESO_MINIMO.mensual)} vigente desde el ${fechaLargaISO(INGRESO_MINIMO.vigente_desde)}. Con una jornada parcial de 30 horas o menos, el sueldo mínimo es proporcional (${formatCLP(INGRESO_MINIMO.mensual)} × horas ÷ ${JORNADA_LEGAL.actual}); con más de 30 y menos de ${JORNADA_LEGAL.actual} horas corresponde el mínimo íntegro (${formatCLP(INGRESO_MINIMO.mensual)}, `,
          { text: 'Dirección del Trabajo', href: DT_PART_TIME_URL },
          '). Para estimar cuánto recibirás después de las cotizaciones, ingresa el bruto en la ',
          { text: 'calculadora de sueldo líquido', href: '/calculadoras/calculadora-sueldo-liquido' },
          `.${avisoIngresoMinimo2027()}`,
        ]),
        shortAnswers: [
          {
            question: '¿Cuánto es el sueldo mínimo part time de 20 horas en Chile?',
            answer: `Para una jornada parcial de 20 horas semanales, el mínimo legal bruto mensual es ${formatCLP(r20.minimoLegal)} (valor hora referencial ${formatCLP(r20.valorHora)}), calculado proporcionalmente sobre el ingreso mínimo de ${formatCLP(INGRESO_MINIMO.mensual)} dividido por la jornada ordinaria de ${JORNADA_LEGAL.actual} horas.`,
            sources: [
              { text: 'Dirección del Trabajo, jornada parcial', href: DT_PART_TIME_URL },
              {
                text: 'Part time 20 horas: mínimo y sueldo líquido',
                href: '/blog/part-time-20-horas-sueldo-liquido',
              },
            ],
          },
          {
            question: '¿Cuánto gana un part time de 30 horas en Chile?',
            answer: `El mínimo legal bruto mensual para 30 horas semanales es ${formatCLP(r30.minimoLegal)} (valor hora referencial ${formatCLP(r30.valorHora)}). Es el límite máximo de jornada parcial (art. 40 bis): si pactas entre 31 y ${jornadaVigente.horas - 1} horas semanales, corresponde el ingreso mínimo íntegro de ${formatCLP(INGRESO_MINIMO.mensual)}.`,
            sources: [
              { text: 'Dirección del Trabajo, art. 40 bis', href: DT_JORNADA_PARCIAL_URL },
              {
                text: 'Sueldo part time 30 horas y mínimo proporcional',
                href: '/blog/sueldo-part-time-30-horas-2026-minimo-proporcional',
              },
            ],
          },
        ],
        example: {
          caption: `Mínimo legal y valor hora con el ingreso mínimo de ${formatCLP(INGRESO_MINIMO.mensual)}, vigente desde el ${fechaLargaISO(INGRESO_MINIMO.vigente_desde)} (Ley ${INGRESO_MINIMO.ley}). La jornada completa vigente es de ${jornadaVigente.horas} horas desde el ${fechaLargaISO(jornadaVigente.vigenteDesde)}${cambio}. Hasta 30 horas el mínimo es proporcional; desde 31 y hasta ${jornadaVigente.horas - 1} horas corresponde el mínimo íntegro.`,
          headers: ['Jornada semanal', 'Tipo de jornada', 'Mínimo legal mensual', 'Valor hora'],
          rows,
        },
      };
    }

    case 'sueldo-docente': {
      // GSC 28d al 20-12-2026: «simulador sueldo carrera docente 2026» (82 imp) y
      // «valor hora docente 2026» (39): el valor hora abre la respuesta.
      const { basica, media } = VMHC_2026;
      return {
        h1: 'Sueldo docente 2027: simulador de Carrera Docente y valor hora',
        ...withLinks([
          `La hora docente vale ${formatCLP(basica)} en prebásica, básica y especial, y ${formatCLP(media)} en media, desde el 1 de junio de 2026 (`,
          { text: 'Dirección del Trabajo', href: DT_HORA_DOCENTE_URL },
          `). Con 44 horas, el sueldo base es de ${formatCLP(44 * basica)} en básica y ${formatCLP(44 * media)} en media. A eso se suman bienios, tramo, BRP y alumnos prioritarios: ingresa tus datos y el simulador calcula tu líquido.`,
        ]),
        shortAnswers: [
          {
            question: '¿Cuánto sube la hora docente en 2027?',
            answer: `Sube en la misma fecha y porcentaje que los sueldos del sector público. La Ley 21.866, publicada en el Diario Oficial el 24 de diciembre de 2026, contempla un ${formatPercentage(REAJUSTE.diciembrePct)} desde diciembre de 2026 y un ${formatPercentage(REAJUSTE.septiembrePct)} base desde septiembre de 2027, más el ajuste por inflación que corresponda. El simulador usa los valores vigentes mientras se actualizan los decretos de escala.`,
            sources: [
              { text: 'Dirección del Trabajo, hora docente', href: DT_HORA_DOCENTE_URL },
              {
                text: 'Senado, ley de reajuste del sector público',
                href: 'https://www.senado.cl/comunicaciones/noticias/ley-reajuste-para-el-sector-publico',
              },
              { text: 'Reajuste del sector público 2027', href: '/reajuste-sector-publico-2027' },
            ],
          },
        ],
        example: {
          title: 'Sueldo base docente según horas de contrato',
          caption:
            'Remuneración Básica Mínima Nacional: valor de la hora por las horas de contrato. Montos brutos desde el 1 de junio de 2026 (Ley 21.806), sin asignaciones.',
          headers: ['Horas de contrato', 'Prebásica, básica y especial', 'Media'],
          rows: [20, 30, 40, 44].map((horas) => [
            `${horas} horas`,
            formatCLP(horas * basica),
            formatCLP(horas * media),
          ]),
        },
      };
    }

    case 'factor-hora-extra': {
      const DT_FACTOR_URL = 'https://www.dt.gob.cl/portal/1628/w3-article-95182.html';
      const fmtFactor = (f: number) =>
        f.toLocaleString('es-CL', {
          minimumFractionDigits: 7,
          maximumFractionDigits: 7,
        });
      const sueldos = [INGRESO_MINIMO.mensual, 800_000, 1_200_000, 2_000_000];
      const rows = sueldos.map((sueldoBase) => {
        const r = calculateFactorHoraExtra({ sueldoBase });
        return [
          formatCLP(sueldoBase),
          formatCLP(r.valorHoraOrdinaria),
          formatCLP(r.valorHoraExtra),
        ];
      });
      const jornadas = [40, 42, 44, 45] as const;
      const factorRows = jornadas.map((j) => {
        const r = calculateFactorHoraExtra({ sueldoBase: 1_000_000, jornadaSemanal: j });
        return [
          `${j} horas`,
          `${j * 4} h (${j} × 4)`,
          fmtFactor(r.factor),
          formatCLP(r.valorHoraExtra),
        ];
      });
      const factorTxt = fmtFactor(calculateFactorHoraExtra({ sueldoBase: 1_000_000 }).factor);
      return {
        h1: `Factor hora extra 40, 42, 44 y 45 horas: tabla oficial DT y divisor`,
        anchorId: 'tabla-factor-hora-extra-dt',
        ...withLinks([
          `Con la jornada legal vigente de ${JORNADA_LEGAL.actual} horas, el factor de hora extra con recargo del 50% es sueldo × ${factorTxt} (divisor ${JORNADA_LEGAL.actual * 4} horas en 4 semanas), según la fórmula de la `,
          { text: 'Dirección del Trabajo', href: DT_FACTOR_URL },
          ': (sueldo ÷ 30 × 28) ÷ (jornada × 4) × 1,5. Para calcular el monto total en pesos por cantidad de horas y recargo 50% o 100%, usa la ',
          { text: 'calculadora de horas extra', href: '/calculadoras/calculadora-horas-extra' },
          '.',
        ]),
        topTable: {
          id: 'factores-jornadas-dt',
          title: 'Tabla oficial de factores hora extra y divisores (40, 42, 44 y 45 h)',
          caption:
            'Factores directos sobre sueldo mensual con recargo mínimo de 50% (DT). Cada factor ya incluye el ×1,5: no vuelvas a multiplicar por 1,5.',
          headers: [
            'Jornada semanal',
            'Divisor (4 semanas)',
            'Factor hora extra (50%)',
            'Valor 1 h extra ($1.000.000)',
          ],
          rows: factorRows,
          reviewNote:
            'Factores derivados con calculateFactorHoraExtra (fórmula DT ficha 95182). Revisión: 3 de diciembre de 2026.',
          sources: [
            { text: 'Dirección del Trabajo — fórmula sueldo mensual', href: DT_FACTOR_URL },
            { text: 'Calculadora de horas extra en CLP', href: '/calculadoras/calculadora-horas-extra' },
            { text: 'Normativa Ley 40 y 42 horas', href: '/blog/horas-extra-jornada-42-horas-chile-2026' },
          ],
        },
        example: {
          title: `Valor de 1 hora extra por sueldo mensual (jornada ${JORNADA_LEGAL.actual} h)`,
          caption: `Valor hora ordinaria y hora extra con jornada de ${JORNADA_LEGAL.actual} horas, vigente desde el 26 de abril de 2026 (Ley 21.561).`,
          headers: ['Sueldo mensual', 'Valor hora ordinaria', 'Valor hora extra'],
          rows,
        },
      };
    }

    case 'tope-imponible-90-uf': {
      const sueldos = [2_000_000, 3_500_000, 4_000_000, 6_000_000];
      const rows = sueldos.map((sueldoImponible) => {
        const r = calculateTopeImponible({ sueldoImponible, valorUF: ctx.uf });
        return [
          formatCLP(sueldoImponible),
          formatCLP(r.imponibleConsideradoCLP),
          formatCLP(r.excesoSobreTopeCLP),
        ];
      });
      const tope = calculateTopeImponible({ sueldoImponible: 0, valorUF: ctx.uf });
      return {
        h1: 'Tope imponible 2026–2027: 90 UF en AFP, salud y cesantía',
        ...withLinks([
          `El tope imponible vigente en 2026 es de ${TOPE_IMPOSITIVO.afp_salud.toLocaleString('es-CL')} UF para AFP y salud (${formatCLP(tope.topeAfpSaludCLP)} con la UF de referencia) y ${TOPE_IMPOSITIVO.seguro_cesantia.toLocaleString('es-CL')} UF para seguro de cesantía (${formatCLP(tope.topeCesantiaCLP)}). Para 2027, la Superintendencia de Pensiones reajusta estos topes en enero–febrero según la variación del Índice de Remuneraciones Reales (IRR) del INE; mientras no se publique la resolución 2027, rigen los topes vigentes. `,
          { text: '¿Solo quieres convertir 90 UF a pesos?', href: '/calculadoras/calculadora-uf-clp' },
        ]),
        example: {
          caption: `Topes y bases calculados con UF de ${formatCLP2(ctx.uf)}. Sobre el exceso del tope no se descuentan AFP ni salud.`,
          headers: ['Sueldo imponible', 'Base de cotización', 'Exceso sin cotizar'],
          rows,
        },
      };
    }

    case 'sueldo-casa-particular': {
      const casos: [string, 'puertas-adentro' | 'puertas-afuera', number][] = [
        ['Puertas adentro', 'puertas-adentro', 0],
        [`Puertas afuera ${JORNADA_LEGAL.actual} h`, 'puertas-afuera', JORNADA_LEGAL.actual],
        ['Puertas afuera 30 h', 'puertas-afuera', 30],
        ['Puertas afuera 20 h', 'puertas-afuera', 20],
      ];
      const rows = casos.map(([label, modalidad, horasSemanales]) => {
        const r = calculateSueldoCasaParticular({
          modalidad,
          horasSemanales,
          afp: 'habitat',
          valorUF: ctx.uf,
          valorUTM: ctx.utm,
        });
        return [
          label,
          formatCLP(r.minimoLegal),
          formatCLP(r.liquido),
          formatCLP(r.costoTotalMensual),
        ];
      });
      return {
        h1: 'Sueldo de trabajadora de casa particular (nana) 2026: mínimo, líquido y costo',
        lead: `Una trabajadora de casa particular gana como mínimo el ingreso mínimo general: ${formatCLP(INGRESO_MINIMO.mensual)} al mes, puertas adentro o puertas afuera con jornada completa. Puertas afuera con 30 horas semanales o menos, el mínimo es proporcional. La comida y la habitación no se descuentan, y el empleador paga además 1,11% de indemnización a todo evento y 3% de seguro de cesantía.`,
        example: {
          caption: `Con el sueldo mínimo de cada jornada, AFP Habitat (1,27%) y Fonasa 7%. El costo del empleador suma 1,11% de indemnización a todo evento, 3% de cesantía, la cotización vigente de la reforma de pensiones y 0,95% de accidentes del trabajo.`,
          headers: ['Modalidad', 'Sueldo mínimo', 'Sueldo líquido', 'Costo empleador'],
          rows,
        },
      };
    }

    case 'prenatal-postnatal':
      return withLinks([
        'El prenatal empieza 6 semanas (42 días) antes de la fecha probable de parto y el postnatal dura 12 semanas (84 días) desde el día del parto; luego vienen 12 semanas de postnatal parental, o 18 a media jornada (',
        {
          text: 'Código del Trabajo, arts. 195 a 197 bis',
          href: 'https://www.bcn.cl/leychile/navegar?idNorma=207436',
        },
        '). Si el bebé nace antes de la semana 33 o pesa menos de 1.500 g, el postnatal es de 18 semanas; en partos múltiples se suman 7 días por hijo desde el segundo.',
      ]);

    case 'licencia-medica': {
      // E-020 (brief 2026-10-29): tabla de 1 a 15 días generada con
      // calculateLicenciaMedica; nunca montos escritos a mano.
      const rows = Array.from({ length: 15 }, (_, i) => {
        const r = calculateLicenciaMedica({
          remuneracionNetaPromedio: LICENCIA_EJEMPLO_NETA,
          diasLicencia: i + 1,
        });
        return [
          `${r.diasLicencia} ${r.diasLicencia === 1 ? 'día' : 'días'}`,
          `${r.diasPagados}`,
          formatCLP(r.totalSubsidio),
        ];
      });
      const base = calculateLicenciaMedica({
        remuneracionNetaPromedio: LICENCIA_EJEMPLO_NETA,
        diasLicencia: 1,
      });
      const calcLic = (dias: number) =>
        calculateLicenciaMedica({
          remuneracionNetaPromedio: LICENCIA_EJEMPLO_NETA,
          diasLicencia: dias,
        });
      const pagados = (dias: number) => calcLic(dias).diasPagados;
      const ej5 = calcLic(5);
      const ej7 = calcLic(7);
      return {
        h1: 'Calculadora de licencia médica: cuánto y cuántos días te pagan',
        anchorId: 'cuantos-dias-pagan-licencia-medica',
        ...withLinks([
          'Si tu licencia común aislada dura 5 días te pagan 2; si dura 7 días, te pagan 4. En licencias de 10 días o menos los 3 primeros días no se pagan (carencia); desde 11 días se pagan todos desde el día 1 (',
          { text: 'Dirección del Trabajo', href: DT_LICENCIA_CARENCIA_URL },
          '). Cada día pagado vale 1/30 de tu remuneración neta promedio de los 3 meses anteriores (',
          { text: 'SUSESO', href: SUSESO_SIL_URL },
          '). Lo paga la COMPIN o tu Caja de Compensación si estás en Fonasa, o tu Isapre (',
          { text: 'SUSESO, Compendio', href: SUSESO_QUIEN_PAGA_URL },
          ').',
        ]),
        shortAnswers: [
          {
            question: 'Si tengo 5 días de licencia médica, ¿cuántos me pagan?',
            answer: `En una licencia aislada de origen común te pagan ${ej5.diasPagados} días de subsidio (del 4.º al 5.º día), porque en licencias de 10 días o menos se descuentan los 3 primeros días de carencia. Con una remuneración neta de ${formatCLP(LICENCIA_EJEMPLO_NETA)}, el subsidio estimado es ${formatCLP(ej5.totalSubsidio)}. Si es continuación inmediata por el mismo diagnóstico y juntas suman 11 días o más, se pagan todos los días.`,
            sources: [
              { text: 'Dirección del Trabajo, días de carencia', href: DT_LICENCIA_CARENCIA_URL },
              { text: 'SUSESO, subsidio por incapacidad laboral', href: SUSESO_SIL_URL },
            ],
          },
          {
            question: 'Si tengo 7 días de licencia médica, ¿cuántos me pagan?',
            answer: `En una licencia aislada de origen común te pagan ${ej7.diasPagados} días de subsidio (del 4.º al 7.º día), ya que se aplican 3 días de carencia. Con una remuneración neta de ${formatCLP(LICENCIA_EJEMPLO_NETA)}, equivale a ${formatCLP(ej7.totalSubsidio)} estimados. Si continúa otra licencia consecutiva o se extiende sin interrupción por el mismo diagnóstico hasta 11 días o más, se pagan todos desde el día 1.`,
            sources: [
              { text: 'Dirección del Trabajo, días de carencia', href: DT_LICENCIA_CARENCIA_URL },
              { text: 'SUSESO, subsidio por incapacidad laboral', href: SUSESO_SIL_URL },
            ],
          },
          {
            question: '¿Cómo funciona la carencia legal (1–3, 4–10 y 11 o más días)?',
            answer: `De 1 a 3 días no hay subsidio (${pagados(3)} días pagados) porque todo el reposo cae en carencia. De 4 a 10 días se descuentan los 3 primeros y se paga desde el 4.º (4 días pagan ${pagados(4)}, 5 días pagan ${pagados(5)}, 7 días pagan ${pagados(7)} y 10 días pagan ${pagados(10)}). Desde 11 días o más no hay carencia y se pagan todos los días desde el día 1 (11 días pagan ${pagados(11)}), para licencias aisladas de origen común.`,
            sources: [
              { text: 'Dirección del Trabajo, días de carencia', href: DT_LICENCIA_CARENCIA_URL },
              { text: 'SUSESO, subsidio por incapacidad laboral', href: SUSESO_SIL_URL },
            ],
          },
        ],
        // Consulta GSC: "si tengo 3/5/6/7/8/10/11/15 días de licencia cuántos me
        // pagan". Filas generadas con calculateLicenciaMedica.
        topTable: {
          id: 'tabla-dias-licencia',
          title: 'Tabla de licencia médica: cuántos días te pagan de 1 a 15 días',
          caption:
            'Con 10 días de licencia o menos, los 3 primeros días no se pagan (carencia). Con 11 días o más, se pagan todos desde el día 1. La regla no depende del sueldo; el monto diario sí. Supone una licencia aislada de origen común: continuaciones inmediatas por el mismo diagnóstico se cuentan juntas.',
          links: [3, 5, 6, 7, 8, 10, 11, 15].map((d) => ({
            text: `si tengo ${d} días de licencia médica, ¿cuántos me pagan?`,
            href: `#licencia-${d}-dias`,
          })),
          rowAnchorPrefix: 'licencia',
          headers: ['Días de licencia', 'Días de carencia', 'Días que te pagan'],
          rows: Array.from({ length: 15 }, (_, i) => {
            const dias = i + 1;
            const carencia = dias <= 10 ? Math.min(3, dias) : 0;
            return [`${dias} ${dias === 1 ? 'día' : 'días'}`, `${carencia}`, `${pagados(dias)}`];
          }),
        },
        example: {
          caption: `Días pagados y subsidio estimado con una remuneración neta de ${formatCLP(LICENCIA_EJEMPLO_NETA)} (${formatCLP(Math.round(base.montoDiario))} por día). Con 10 días te pagan ${pagados(10)}; con 11, te pagan ${pagados(11)}.`,
          headers: ['Días de licencia', 'Días pagados', 'Subsidio estimado'],
          rows,
        },
      };
    }

    case 'seguro-cesantia': {
      // E-022 (brief 2026-10-29): sin h1 (se mantiene calculator.name).
      // Montos generados con calculateSeguroCesantia y SEGURO_CESANTIA_BENEFICIOS.
      const cic = SEGURO_CESANTIA_BENEFICIOS.cic;
      const fcs = SEGURO_CESANTIA_BENEFICIOS.fcs;
      const ind = calculateSeguroCesantia({
        tipoContrato: 'indefinido',
        remuneracionPromedio: CESANTIA_EJEMPLO_PROMEDIO,
        cotizaciones: fcs.minCotizaciones24m,
        ultimas3Continuas: true,
        causalFCS: true,
      });
      const pf = calculateSeguroCesantia({
        tipoContrato: 'plazo-fijo',
        remuneracionPromedio: CESANTIA_EJEMPLO_PROMEDIO,
        cotizaciones: fcs.minCotizaciones24m,
        ultimas3Continuas: true,
        causalFCS: true,
      });
      const rows = ind.pagos.map((p, i) => [
        `${p.numero}.º`,
        `${fcs.indefinido.porcentajes[i]}% · ${formatCLP(p.total)}`,
        `${fcs.plazoFijo.porcentajes[i]}% · ${formatCLP(pf.pagos[i].total)}`,
      ]);
      const [cic1] = cic.porcentajes;
      return {
        anchorId: 'simular-seguro-cesantia',
        ...withLinks([
          `Para simular tu seguro de cesantía con cuenta individual (CIC), el primer pago es el ${cic1}% de tu remuneración promedio y baja mes a mes hasta donde alcance tu saldo. Si tu cuenta no alcanza y cumples los requisitos, el Fondo Solidario completa los pagos con porcentajes, mínimos y máximos por giro (`,
          { text: 'ChileAtiende', href: CA_SEGURO_CESANTIA_URL },
          ' · ',
          { text: 'Superintendencia de Pensiones', href: SP_FCS_URL },
          '). Es una estimación: el monto real lo calcula la AFC al aprobar tu solicitud (',
          { text: 'AFC', href: AFC_SIMULE_URL },
          ').',
        ]),
        shortAnswers: [
          {
            question: '¿Cuándo llega el primer pago?',
            answer:
              'Los pagos se hacen los jueves. Si pides el seguro antes de cumplir 30 días corridos sin trabajo, el primer pago llega el jueves siguiente a ese día 30; si lo pides después, el jueves siguiente a la aprobación. En autodespido o despido indirecto (artículo 171 del Código del Trabajo), el primer pago llega al menos 60 días corridos después del término.',
            sources: [{ text: 'AFC, fechas y medios de pago', href: AFC_FECHAS_PAGO_URL }],
          },
          {
            question: '¿Cómo se simula el seguro de cesantía según tipo de contrato?',
            answer: `En contrato indefinido la cuenta individual exige al menos ${cic.minCotizaciones.indefinido} cotizaciones y el Fondo Solidario paga ${fcs.pagos} giros (${fcs.indefinido.porcentajes.join('%, ')}%, primer giro entre ${formatCLP(fcs.indefinido.minimos[0])} y ${formatCLP(fcs.indefinido.maximos[0])}). En plazo fijo, obra o servicio exige ${cic.minCotizaciones.plazoFijo} cotizaciones en cuenta individual y el Fondo Solidario paga ${fcs.plazoFijo.porcentajes.join('%, ')}% (primer giro entre ${formatCLP(fcs.plazoFijo.minimos[0])} y ${formatCLP(fcs.plazoFijo.maximos[0])}).`,
            sources: [
              { text: 'Superintendencia de Pensiones, montos FCS', href: SP_FCS_URL },
              { text: 'AFC, simule su cobro', href: AFC_SIMULE_URL },
              { text: 'Guía de cesantía', href: '/cesantia' },
            ],
          },
        ],
        example: {
          caption: `Ejemplo: remuneración promedio de ${formatCLP(CESANTIA_EJEMPLO_PROMEDIO)}, despido con derecho al Fondo Solidario y cuenta individual que no alcanza para 5 pagos. Todos los montos quedan dentro de los mínimos y máximos vigentes hasta el ${fechaLargaISO(fcs.vigenteHasta)}.`,
          headers: ['Pago', 'Contrato indefinido', 'Plazo fijo, obra o servicio'],
          rows,
        },
      };
    }

    case 'semana-corrida': {
      const r = calculateSemanaCorrida({
        remuneracionVariableSemanal: 150_000,
        diasDebioTrabajar: 5,
        domingosYFestivos: 1,
      });
      return withLinks([
        'La semana corrida paga los domingos y festivos a quien gana remuneración variable diaria (comisiones o trato): lo variable ganado en la semana se divide por los días que legalmente debías trabajar y se multiplica por los domingos y festivos (',
        { text: 'DT', href: DT_SEMANA_CORRIDA_URL },
        `). Con ${formatCLP(r.remuneracionVariableSemanal)} de comisiones en una semana de ${r.diasDebioTrabajar} días y un domingo, corresponden ${formatCLP(r.semanaCorrida)}. No se cuentan gratificaciones, aguinaldos ni bonos extraordinarios.`,
      ]);
    }

    case 'aguinaldo': {
      const ips = AGUINALDO_PENSIONADOS_IPS_2026;
      return withLinks([
        `En el sector privado el aguinaldo no es obligatorio por ley: depende del contrato, del convenio colectivo o de la empresa. En el sector público lo fija la ley de reajuste (`,
        { text: 'Ley 21.806', href: BCN_LEY_21806_URL },
        ` para Fiestas Patrias y Ley 21.866 para Navidad): Fiestas Patrias 2026 es ${formatCLP(AGUINALDO_2026.fiestas_patrias)} y Navidad 2026 es ${formatCLP(AGUINALDO_2026.navidad)} en el tramo 1. Los pensionados IPS reciben en Navidad 2026 ${formatCLP(ips.navidad_base)} más ${formatCLP(ips.navidad_por_carga)} por carga.`,
      ]);
    }

    case 'capacidad-credito-hipotecario':
      return withLinks([
        'Ninguna ley fija cuánto de tu sueldo puede ir al dividendo: cada banco tiene su política. La ',
        { text: 'CMF', href: 'https://www.cmfchile.cl/educa/621/w3-article-27502.html' },
        ' indica que varias instituciones recomiendan un dividendo de hasta 25 % del ingreso, descontando antes tus otras deudas. Con ese dividendo, la tasa y el plazo se obtiene el crédito máximo en UF.',
      ]);

    case 'plusvalia':
      return withLinks([
        `Si vendes una vivienda habitacional como persona natural, el mayor valor está exento hasta ${PLUSVALIA_INMOBILIARIA.exencion_uf.toLocaleString('es-CL')} UF acumuladas en tu vida; sobre el exceso pagas un impuesto único sustitutivo del ${PLUSVALIA_INMOBILIARIA.tasa_impuesto_unico}% o lo declaras en el Global Complementario, según los requisitos del `,
        {
          text: 'SII',
          href: 'https://www.sii.cl/destacados/renta/2026/personas/documents/pap_venta_bienes_raices_2026.pdf',
        },
        '. La ganancia es el precio de venta menos el de compra y las mejoras.',
      ]);

    case 'compras-internacionales': {
      const fmtUSD = (n: number) => `US$${n.toFixed(2).replace('.', ',')}`;
      const ejTemu = calculateComprasInternacionales({
        precioUSD: 60,
        envioUSD: 0,
        escenarioTienda: 'aliexpress-temu-shein',
      });
      const ejNoInscrita = calculateComprasInternacionales({
        precioUSD: 120,
        envioUSD: 15,
        escenarioTienda: 'tienda-no-inscrita',
      });
      const ejSobre500 = calculateComprasInternacionales({
        precioUSD: 600,
        envioUSD: 40,
        escenarioTienda: 'compra-mayor-500',
        tratamientoArancel: 'general',
      });
      const ejTlc = calculateComprasInternacionales({
        precioUSD: 600,
        envioUSD: 40,
        escenarioTienda: 'amazon-usa',
        tratamientoArancel: 'preferencial',
      });
      return {
        ...withLinks([
          `Una compra en el extranjero cuyos productos valen hasta US$${UMBRAL_REGIMEN_ESPECIAL_USD} paga IVA de ${IVA.tasa} % y no paga arancel: si la tienda está inscrita en el `,
          { text: 'SII', href: FUENTE_SII_IVA_BIENES },
          ' (revisa la ',
          { text: 'nómina de plataformas inscritas', href: FUENTE_SII_PLATAFORMAS_INSCRITAS },
          `), el IVA se cobra en el checkout al pagar; si no, lo pagas al llegar el envío. Sobre US$${UMBRAL_REGIMEN_ESPECIAL_USD}, el derecho general es ${DERECHO_AD_VALOREM_GENERAL} % sobre el valor CIF (producto, flete y seguro) y luego ${IVA.tasa} % de IVA sobre CIF más derecho (`,
          { text: 'Aduanas', href: FUENTE_ADUANAS },
          '). Un TLC con origen acreditado puede rebajar el derecho; no se incluyen cargos de gestión del courier ni impuestos adicionales por mercancía.',
        ]),
        example: {
          title: 'Ejemplos por tienda y monto: pago en checkout vs al llegar a Aduanas',
          caption:
            'Montos calculados en dólares según la Ley 21.713 (vigente desde el 25-10-2025) y el régimen general de Aduanas. No incluye comisiones de gestión del courier.',
          headers: ['Escenario', 'CIF', 'Impuestos en checkout', 'Impuestos en Aduanas', 'Total impuestos'],
          rows: [
            [
              'AliExpress / Temu / Shein (US$60, inscrita SII)',
              fmtUSD(ejTemu.valorCifUSD),
              fmtUSD(ejTemu.ivaEnCompraUSD),
              fmtUSD(ejTemu.impuestosAlLlegarUSD),
              fmtUSD(ejTemu.totalImpuestosUSD),
            ],
            [
              'Tienda no inscrita (US$120 + US$15 envío)',
              fmtUSD(ejNoInscrita.valorCifUSD),
              fmtUSD(ejNoInscrita.ivaEnCompraUSD),
              fmtUSD(ejNoInscrita.impuestosAlLlegarUSD),
              fmtUSD(ejNoInscrita.totalImpuestosUSD),
            ],
            [
              'Sobre US$500 sin TLC (US$600 + US$40 envío)',
              fmtUSD(ejSobre500.valorCifUSD),
              fmtUSD(ejSobre500.ivaEnCompraUSD),
              fmtUSD(ejSobre500.impuestosAlLlegarUSD),
              fmtUSD(ejSobre500.totalImpuestosUSD),
            ],
            [
              'Sobre US$500 con TLC acreditado (0% arancel)',
              fmtUSD(ejTlc.valorCifUSD),
              fmtUSD(ejTlc.ivaEnCompraUSD),
              fmtUSD(ejTlc.impuestosAlLlegarUSD),
              fmtUSD(ejTlc.totalImpuestosUSD),
            ],
          ],
          sources: [
            { text: 'SII — IVA a bienes remotos', href: FUENTE_SII_IVA_BIENES },
            { text: 'SII — Plataformas inscritas', href: FUENTE_SII_PLATAFORMAS_INSCRITAS },
            { text: 'Aduanas — Impuestos al importar', href: FUENTE_ADUANAS },
          ],
        },
      };
    }

    case 'conversor-divisas':
      return withLinks([
        'Para convertir dólares estadounidenses o euros a pesos chilenos, multiplica el monto por su tasa nominal en CLP; para convertir desde pesos, divide por esa tasa. La referencia es el dólar observado o el euro del ',
        { text: 'Banco Central', href: BCCH_INDICADORES_URL },
        ', o la fuente de respaldo informada. Casas de cambio y tarjetas pueden aplicar otra cotización y comisiones.',
      ]);

    case 'puntaje-ponderado-paes':
      return withLinks([
        'El puntaje ponderado PAES es la suma de cada puntaje multiplicado por el porcentaje que exige tu carrera: NEM, ranking, Competencia Lectora, M1, electiva y M2 cuando corresponda (',
        { text: 'DEMRE', href: 'https://demre.cl/paes/factores-seleccion/' },
        `). Si la carrera pondera M2, su peso mínimo es ${PAES.pesoMinimoM2} %. Ingresa las ponderaciones de tu carrera: las precargadas son un ejemplo, no aseguran la admisión.`,
      ]);

    case 'puntaje-nem-ranking': {
      const r = calculatePuntajeNemRanking({
        grupoNem: 'a',
        prom1: 6.2,
        prom2: 6.3,
        prom3: 6.3,
        prom4: 6.3,
      });
      const promedios = Array.from({ length: 21 }, (_, i) => (50 + i) / 10);
      const lead = withLinks([
        'El puntaje NEM se obtiene convirtiendo tu promedio de enseñanza media con la tabla oficial de tu grupo del ',
        {
          text: 'DEMRE',
          href: 'https://demre.cl/paes/factores-seleccion/tabla-transformacion-nem',
        },
        `: por ejemplo, notas anuales 6,2; 6,3; 6,3 y 6,3 en el grupo A dan promedio ${r.promedioNem.toLocaleString('es-CL')} y ${r.puntajeNem} puntos. El `,
        { text: 'ranking', href: 'https://demre.cl/paes/factores-seleccion/puntaje-ranking' },
        ' depende además de los antecedentes históricos de tu colegio; sin ellos se usa el NEM como estimación conservadora, no como ranking oficial.',
      ]);
      return {
        ...lead,
        shortAnswersPlacement: 'after-calculator',
        shortAnswers: [
          {
            question: '¿La calculadora me da mi ranking exacto?',
            answer:
              'No. El ranking depende de tu colegio: compara tu promedio de cada curso con el promedio y el máximo de las tres generaciones anteriores del mismo colegio, no con el de tus compañeros. Si tu colegio te da esos dos datos, escríbelos en «Opciones avanzadas» y el resultado se acerca más. Sin ellos, la calculadora repite tu puntaje NEM, que es lo mínimo esperable. Para postular vale el que informa el DEMRE.',
            sources: [
              { text: 'DEMRE, puntaje ranking', href: 'https://demre.cl/paes/factores-seleccion/puntaje-ranking' },
            ],
          },
          {
            question: '¿Cuándo salen los resultados de la PAES y hasta cuándo postulo?',
            answer:
              'Los resultados de la PAES Regular salen el 04-01-2027 a las 08:00. Ese día a las 09:00 abre la postulación, que cierra el 07-01-2027 a las 13:00. Para ver tu ponderado en cada carrera, usa el enlace bajo la calculadora: lleva tu NEM al simulador y allá solo agregas tus puntajes.',
            sources: [
              {
                text: 'DEMRE, calendario de la Admisión 2027',
                href: 'https://demre.cl/calendario/calendario-proceso-2027',
              },
            ],
          },
        ],
        tablas: [
          {
            id: 'tabla-nem-2027',
            title: 'Tabla NEM 2027: de promedio a puntaje',
            caption:
              'Grupo A: científico-humanista diurno. Grupo B: adultos, vespertino, nocturno, exámenes libres o estudios en el extranjero. Grupo C: técnico-profesional o artística.',
            headers: ['Promedio', 'Grupo A', 'Grupo B', 'Grupo C'],
            rows: promedios.map((promedio) => [
              promedio.toFixed(1).replace('.', ','),
              ...(['a', 'b', 'c'] as const).map((grupo) => puntajeNem(promedio, grupo).toLocaleString('es-CL')),
            ]),
            reviewNote:
              'Puntajes de la Admisión 2027, comparados con la tabla del DEMRE el 22-12-2026. Si tu promedio tiene dos decimales, como 6,28, escríbelo en la calculadora.',
            sources: [
              {
                text: 'DEMRE, tabla de transformación NEM',
                href: 'https://demre.cl/paes/factores-seleccion/tabla-transformacion-nem',
              },
            ],
          },
        ],
      };
    }

    case 'real-brasileno-clp':
      return respuestaDivisa('reales brasileños', REAL_BRASILENO.serie, {
        iso: 'BRL',
        valor: REAL_BRASILENO.valor,
        fechaYmd: REAL_BRASILENO.fecha_actualizacion,
        fresh: isDivisaViajePresentableComoHoy('BRL'),
      });

    case 'sol-peruano-clp':
      return respuestaDivisa('soles peruanos', SOL_PERUANO.serie, {
        iso: 'PEN',
        valor: SOL_PERUANO.valor,
        fechaYmd: SOL_PERUANO.fecha_actualizacion,
        fresh: isDivisaViajePresentableComoHoy('PEN'),
      });

    case 'peso-colombiano-clp':
      return respuestaDivisa('pesos colombianos', PESO_COLOMBIANO.serie, {
        iso: 'COP',
        valor: PESO_COLOMBIANO.valor,
        fechaYmd: PESO_COLOMBIANO.fecha_actualizacion,
        fresh: isDivisaViajePresentableComoHoy('COP'),
      });

    case 'peso-mexicano-clp': {
      const h1 = 'Pesos mexicanos a chilenos: conversor de MXN a CLP';
      if (!isDivisaViajePresentableComoHoy('MXN')) {
        return { h1, ...respuestaDivisa('pesos mexicanos', PESO_MEXICANO.serie) };
      }
      const [y, m, d] = PESO_MEXICANO.fecha_actualizacion.split('-');
      const fechaCotizacion = `${d}-${m}-${y}`;
      const aClp = (monto: number) =>
        calculateDivisaViajeClp({ codigo: 'MXN', monto, aClp: true }).resultado;
      const aMxn = (monto: number) =>
        calculateDivisaViajeClp({ codigo: 'MXN', monto, aClp: false }).resultado;
      return {
        h1,
        ...withLinks([
          `1 MXN = ${formatCLP2(PESO_MEXICANO.valor)} y 100 MXN equivalen a ${formatCLP(aClp(100))} al ${fechaCotizacion}. Multiplica los pesos mexicanos por el tipo de cambio referencial del `,
          { text: 'Banco Central', href: BCCH_INDICADORES_URL },
          ` (serie ${PESO_MEXICANO.serie}). Para pasar de pesos chilenos a mexicanos, divide por la misma tasa. Tu banco puede aplicar una comisión.`,
        ]),
        topTable: {
          id: 'montos-mxn-clp',
          title: '2.500, 6.500 y 15.000 pesos mexicanos en pesos chilenos',
          caption: `Cotización BCCh del ${fechaCotizacion}: 1 MXN = ${formatCLP2(PESO_MEXICANO.valor)} (referencial). Casas de cambio y tarjetas cobran otro precio y comisión.`,
          headers: ['Monto', 'Equivalente'],
          rows: [
            ...[2_500, 6_500, 15_000].map((monto) => [
              `${formatNum(monto, 0)} MXN`,
              formatCLP(aClp(monto)),
            ]),
            [formatCLP(100_000), `${formatNum(aMxn(100_000), 2)} MXN`],
          ],
        },
      };
    }

    case 'boliviano-clp':
      return respuestaDivisa('bolivianos', BOLIVIANO.serie, {
        iso: 'BOB',
        valor: BOLIVIANO.valor,
        fechaYmd: BOLIVIANO.fecha_actualizacion,
        fresh: isDivisaViajePresentableComoHoy('BOB'),
      });

    case 'peso-argentino-clp':
      return respuestaDivisa('pesos argentinos', PESO_ARGENTINO.serie, {
        iso: 'ARS',
        valor: PESO_ARGENTINO.valor,
        fechaYmd: PESO_ARGENTINO.fecha_actualizacion,
        fresh: isPesoArgentinoPresentableComoHoy(
          PESO_ARGENTINO.fuente_snapshot,
          PESO_ARGENTINO.fecha_actualizacion,
        ),
      });

    case 'calculadora-fechas': {
      const dif = calculateCalculadoraFechas({
        modo: 'diferencia',
        fechaInicio: '2026-01-01',
        fechaFin: '2027-03-02',
      });
      const sumar90 = calculateCalculadoraFechas({
        modo: 'sumar',
        fechaInicio: '2026-06-01',
        dias: 90,
      });
      const restar30 = calculateCalculadoraFechas({
        modo: 'restar',
        fechaInicio: '2026-12-31',
        dias: 30,
      });
      return {
        ...withLinks([
          'Para contar días entre dos fechas, el día inicial queda fuera y el final sí se cuenta en el total de días corridos. La calculadora también muestra semanas completas, meses calendario, lunes a viernes y fines de semana; para proyectar una fecha, suma o resta el plazo correspondiente (',
          { text: 'Código Civil, art. 46', href: 'https://www.bcn.cl/leychile/navegar?idNorma=172986' },
          '). Si necesitas descontar feriados legales usa la ',
          { text: 'calculadora de días hábiles', href: '/calculadoras/calculadora-dias-habiles' },
          '; para turnos y jornadas, revisa la ',
          { text: 'calculadora de horas trabajadas', href: '/calculadoras/calculadora-horas' },
          '.',
        ]),
        topTable: {
          title: 'Ejemplos de conteo y proyección de fechas',
          caption: 'Ejemplos aritméticos calculados en UTC, sin descontar feriados nacionales ni reglas procesales especiales.',
          headers: ['Operación', 'Resultado principal', 'Detalle calendario'],
          rows: [
            [
              '01-01-2026 al 02-03-2027',
              `${dif.diasCorridos} días corridos`,
              `${dif.anosCompletos} año, ${dif.mesesCompletos} meses y ${dif.diasRestantesMes} día (${dif.diasEntreSemana} lun–vie)`,
            ],
            [
              'Sumar 90 días a 01-06-2026',
              fechaLargaISO(sumar90.fechaResultado!),
              `${sumar90.semanasCompletas} semanas y ${sumar90.diasRestantesSemana} días`,
            ],
            [
              'Restar 30 días a 31-12-2026',
              fechaLargaISO(restar30.fechaResultado!),
              `${restar30.semanasCompletas} semanas y ${restar30.diasRestantesSemana} días`,
            ],
          ],
        },
      };
    }

    case 'cuenta-luz': {
      const tipo = calculateCuentaLuz({ consumoKWH: KWH_CUENTA_TIPO });
      const rows = [0, 100, KWH_CUENTA_TIPO, 250, 400].map((consumoKWH) => [
        `${consumoKWH} kWh`,
        formatCLP(calculateCuentaLuz({ consumoKWH, periodo: '2026-2' }).total),
        formatCLP(calculateCuentaLuz({ consumoKWH, periodo: '2027-1' }).total),
      ]);
      return {
        ...withLinks([
          `Desde enero de 2027, cada kWh cuesta cerca de ${formatCLP(tipo.precioKWH)} con IVA en la Región Metropolitana. Una cuenta de ${KWH_CUENTA_TIPO} kWh queda en ${formatCLP(tipo.total)}, con cargo fijo e `,
          { text: 'IVA', href: '/calculadoras/calculadora-iva' },
          ' incluidos. Usa los kWh del mes que aparecen en tu boleta, no la lectura acumulada del medidor.',
        ]),
        example: {
          title: `¿Cuánto cuesta consumir 100, ${KWH_CUENTA_TIPO}, 250 o 400 kWh al mes?`,
          caption: 'Región Metropolitana, tarifa BT1, con cargo fijo e IVA. Sin subsidios ni saldos anteriores. Tu distribuidora puede cobrar algo distinto.',
          headers: ['Consumo', PERIODOS_LUZ['2026-2'], PERIODOS_LUZ['2027-1']],
          rows,
          sources: [{ text: 'CNE', href: FUENTE_TARIFA_LUZ }],
        },
      };
    }

    case 'porcentaje': {
      const valorA = 50_000;
      const rows = [10, 20, 30].map((porcentaje) => {
        const oferta = calculatePorcentaje({ tipo: 'descuento', valorA, porcentaje });
        return [`${porcentaje}%`, formatCLP(oferta.diferencia!), formatCLP(oferta.principal!)];
      });
      return {
        ...withLinks([
          'Para sacar un porcentaje, multiplica el monto por el porcentaje y divide por 100. Si es un descuento, resta ese resultado al precio original. Para separar el ',
          { text: 'IVA incluido en un precio', href: '/calculadoras/calculadora-iva' },
          ' no restes el porcentaje al total: el impuesto se aplica al neto. Si cada prueba vale un porcentaje distinto, calcula tu ',
          { text: 'promedio ponderado de notas', href: '/calculadoras/calculadora-promedio-notas' },
          '.',
        ]),
        example: {
          title: `¿Cuánto es el 10%, 20% y 30% de ${formatCLP(valorA)}?`,
          caption: `Cada descuento se aplica al precio original de ${formatCLP(valorA)}, no al precio de la fila anterior.`,
          headers: ['Descuento', 'Ahorro', 'Precio final'],
          rows,
        },
      };
    }

    case 'calculadora-horas': {
      const rows = [
        { horaInicio: '09:00', horaFin: '18:00', descansoMinutos: 60 },
        { horaInicio: '08:30', horaFin: '14:00', descansoMinutos: 0 },
        { horaInicio: '22:00', horaFin: '06:00', descansoMinutos: 30 },
      ].map((turno) => {
        const r = calculateCalculadoraHoras({ modo: 'trabajadas', ...turno });
        return [
          `${turno.horaInicio} a ${turno.horaFin}`,
          `${turno.descansoMinutos} min`,
          formatHorasMinutos(r.minutosTotales),
        ];
      });
      return {
        h1: 'Calcula tus horas trabajadas con colación y turno nocturno',
        ...withLinks([
          'Para calcular horas trabajadas, resta la hora de entrada de la hora de salida y descuenta la colación o descanso. Si el turno cruza medianoche, la calculadora suma 24 horas antes de hacer la diferencia. La jornada laboral legal tiene reglas propias en la ',
          { text: 'Dirección del Trabajo', href: 'https://www.dt.gob.cl/portal/1628/w3-article-60058.html' },
          '; esta herramienta hace la aritmética horaria. Con las horas semanales pactadas puedes estimar tu ',
          { text: 'sueldo part time', href: '/calculadoras/calculadora-sueldo-part-time' },
          '.',
        ]),
        topTable: {
          title: 'Horas trabajadas por turno',
          caption: 'Tiempo efectivo después de descontar la colación. El turno de las 22:00 termina al día siguiente.',
          headers: ['Turno', 'Colación', 'Tiempo efectivo'],
          rows,
        },
      };
    }

    case 'imc': {
      const ejemplo = calculateIMC({ pesoKg: 70, estaturaCm: 170 });
      return {
        ...withLinks([
          `El IMC se calcula dividiendo el peso en kilogramos por la estatura en metros al cuadrado. La OMS clasifica bajo peso bajo 18,5; normal de 18,5 a 24,9; sobrepeso de 25 a 29,9; y obesidad desde 30 en adultos (`,
          { text: 'OMS', href: 'https://www.who.int/es/news-room/fact-sheets/detail/obesity-and-overweight' },
          '). Es un antecedente poblacional, no un diagnóstico médico.',
        ]),
        topTable: {
          title: 'Rangos OMS de IMC en adultos',
          caption: `Ejemplo: 70 kg y 170 cm dan IMC ${ejemplo.imc.toLocaleString('es-CL')}, dentro del rango normal. No aplica igual a embarazo, menores o adultos mayores con composición corporal distinta.`,
          headers: ['IMC', 'Clasificación OMS'],
          rows: [
            ['Menos de 18,5', 'Bajo peso'],
            ['18,5 a 24,9', 'Peso normal'],
            ['25 a 29,9', 'Sobrepeso'],
            ['30 o más', 'Obesidad'],
          ],
        },
      };
    }

    case 'descuentos': {
      const sucesivo = calculatePorcentaje({
        tipo: 'descuento',
        modoOferta: 'porcentaje',
        valorA: 100_000,
        porcentaje: 30,
        descuentoAdicional: 10,
      });
      const dosPorUno = calculatePorcentaje({
        tipo: 'descuento',
        modoOferta: '2x1',
        valorA: 10_000,
      });
      const tresPorDos = calculatePorcentaje({
        tipo: 'descuento',
        modoOferta: '3x2',
        valorA: 10_000,
      });
      const segunda50 = calculatePorcentaje({
        tipo: 'descuento',
        modoOferta: 'segunda_unidad_50',
        valorA: 10_000,
        descuentoSegundaUnidad: 50,
      });
      return {
        ...withLinks([
          'Dos descuentos sucesivos no se suman: 30% + 10% equivalen a ',
          `${formatPercentage(sucesivo.porcentajeResultado ?? 0, 0)}`,
          ' efectivo. En supermercados y Cyber, un 2x1 equivale a 50% real, un 3x2 a 33,3% y la 2ª unidad al 50% a 25%. Para comparar envases de distinto tamaño usa el Precio por Unidad de Medida (PPUM) del ',
          { text: 'SERNAC', href: FUENTE_SERNAC_PPUM },
          ' (',
          { text: 'D.S. N° 38/2024', href: FUENTE_DECRETO_38_PPUM },
          ') y revisa las reglas de ',
          { text: 'ofertas y liquidaciones', href: FUENTE_SERNAC_OFERTAS },
          '.',
        ]),
        topTable: {
          title: 'Equivalencia real de ofertas y descuentos',
          caption:
            'Descuento efectivo calculado sobre precios referenciales ($100.000 en sucesivo y $10.000 por unidad en multiunidad).',
          headers: ['Tipo de oferta', 'Precio por unidad / final', 'Total del pack', 'Descuento real'],
          rows: [
            [
              '30% + 10% sucesivo ($100.000)',
              formatCLP(sucesivo.principal ?? 0),
              formatCLP(sucesivo.principal ?? 0),
              formatPercentage(sucesivo.porcentajeResultado ?? 0, 1),
            ],
            [
              '2x1 (unidad $10.000)',
              formatCLP(dosPorUno.principal ?? 0),
              formatCLP(dosPorUno.totalOferta ?? 0),
              formatPercentage(dosPorUno.porcentajeResultado ?? 0, 1),
            ],
            [
              '3x2 (unidad $10.000)',
              formatCLP(Math.round(tresPorDos.principal ?? 0)),
              formatCLP(tresPorDos.totalOferta ?? 0),
              formatPercentage(tresPorDos.porcentajeResultado ?? 0, 1),
            ],
            [
              '2ª unidad al 50% (unidad $10.000)',
              formatCLP(segunda50.principal ?? 0),
              formatCLP(segunda50.totalOferta ?? 0),
              formatPercentage(segunda50.porcentajeResultado ?? 0, 1),
            ],
          ],
        },
      };
    }

    case 'escala-notas': {
      const puntajesMax = [20, 30, 40, 50, 60, 80, 100];
      const rows = puntajesMax.map((max) => [
        `${max} puntos`,
        `${Math.round(max * 0.6 * 10) / 10} pts (4,0)`,
        `${Math.round(max * 0.7 * 10) / 10} pts (4,0)`,
        `${max} pts (7,0)`,
      ]);
      return {
        h1: 'Generar escala de notas al 60%: puntaje a nota (1,0 a 7,0)',
        anchorId: 'generar-escala-notas-60',
        lead: 'Para generar una escala de notas del 60% en Chile (escala de 1,0 a 7,0 con nota mínima de aprobación 4,0, Decreto 67/2018 Mineduc), el 60% del puntaje máximo equivale al 4,0. Bajo ese umbral la nota sube linealmente de 1,0 a 4,0; sobre ese puntaje sube de 4,0 a 7,0. También puedes cambiar la exigencia a 50%, 65% o 70% según tu colegio o universidad.',
        shortAnswers: [
          {
            question: '¿Cómo funciona la escala de notas del 60%?',
            answer:
              'En una escala al 60% necesitas obtener al menos el 60% del puntaje total para aprobar con nota 4,0. Por ejemplo, en una prueba de 50 puntos el 4,0 se logra con 30 puntos, y en una de 60 puntos con 36 puntos.',
            sources: [
              {
                text: 'BCN — Decreto 67/2018 Mineduc (evaluación escolar)',
                href: 'https://www.bcn.cl/leychile/navegar?idNorma=1127255',
              },
              {
                text: '¿Qué nota necesito en el examen para aprobar?',
                href: '/calculadoras/calculadora-nota-para-aprobar',
              },
            ],
          },
        ],
        example: {
          caption:
            'Puntaje mínimo para obtener nota 4,0 con exigencia del 60% y del 70% en la escala chilena de 1,0 a 7,0.',
          headers: ['Puntaje máximo', 'Nota 4,0 al 60%', 'Nota 4,0 al 70%', 'Nota 7,0'],
          rows,
        },
      };
    }

    case 'notas-porcentajes': {
      const ejemplo = calculatePromedioNotas({ notas: [5, 6, 4.5], pesos: [40, 30, 30], redondeo: 'decima', notaObjetivo: 0 });
      return {
        h1: 'Calcular notas con porcentajes',
        ...withLinks([
          `Multiplica cada nota por lo que vale y suma: 5,0 × 40% + 6,0 × 30% + 4,5 × 30% da ${formatNum(ejemplo.promedioExacto)}. Si todavía falta una prueba, el promedio es solo de lo ya evaluado. Las notas van de 1,0 a 7,0, según el `,
          { text: 'Decreto 67/2018 del Mineduc', href: 'https://www.bcn.cl/leychile/navegar?idNorma=1127255' },
          '.',
        ]),
        example: {
          title: 'Promedio ponderado, paso a paso',
          caption: `Notas 5,0; 6,0 y 4,5 que valen 40%, 30% y 30%. Aproximado a la décima, el promedio es ${ejemplo.promedio.toFixed(1).replace('.', ',')}.`,
          headers: ['Nota', 'Vale', 'Aporta al promedio'],
          rows: [
            ...[[5, 40], [6, 30], [4.5, 30]].map(([nota, peso]) => [
              nota.toFixed(1).replace('.', ','),
              `${peso}%`,
              formatNum((nota * peso) / 100),
            ]),
            ['Promedio', '100%', formatNum(ejemplo.promedioExacto)],
          ],
        },
      };
    }

    case 'costo-viaje': {
      const rendimientoRef = 12;
      const viaje = (rutaPreset: RutaPresetId, idaYVuelta: boolean) =>
        calculateCostoViaje({
          rutaPreset,
          rendimientoKmL: rendimientoRef,
          precioCombustible: BENCINA_REFERENCIA.precio,
          idaYVuelta,
        });
      const rows = Object.values(RUTAS_VIAJE_PRESET).map((ruta) => {
        const ida = viaje(ruta.id, false);
        return [
          `${ruta.nombre} · ${ruta.anioPeajes}`,
          `${ida.distanciaTotal} km`,
          formatCLP(ida.costoPeajes),
          formatCLP(ida.costoCombustible),
          formatCLP(ida.costoTotal),
          formatCLP(viaje(ruta.id, true).costoTotal),
        ];
      });
      const vina = viaje('santiago-vina', true);
      const laSerena = viaje('santiago-la-serena', true);
      return {
        h1: 'Costo de viaje en auto: bencina y peajes, ida y vuelta',
        ...withLinks([
          `Ir y volver en auto desde Santiago cuesta unos ${formatCLP(vina.costoTotal)} a Viña del Mar y ${formatCLP(laSerena.costoTotal)} a La Serena, sumando bencina y peajes ${ANIO_PEAJES_VIAJE}. Es un auto que rinde ${rendimientoRef} km por litro, con la 93 a ${formatCLP(BENCINA_REFERENCIA.precio)} (`,
          { text: 'promedio de la CNE', href: '/valor-bencina-hoy' },
          ` en la Región Metropolitana al ${BENCINA_REFERENCIA.fecha}). Elige una ruta con los peajes del `,
          { text: 'MOP Concesiones', href: FUENTE_MOP_PEAJES },
          ' o ingresa tus kilómetros, y marca «ida y vuelta» para ver el total del viaje y por pasajero. No incluye las autopistas urbanas de Santiago: súmalas con la ',
          { text: 'calculadora de TAG', href: '/calculadoras/calculadora-costo-tag' },
          '.',
        ]),
        example: {
          title: 'Cuánto cuesta viajar en auto desde Santiago: ida e ida y vuelta',
          caption: `Cálculo referencial con rendimiento de ${rendimientoRef} km/L, bencina 93 a ${formatCLP(BENCINA_REFERENCIA.precio)}/L (promedio CNE en la Región Metropolitana al ${BENCINA_REFERENCIA.fecha}) y peajes troncales en horario normal para auto o camioneta. El año indica el tarifario de cada ruta.`,
          headers: ['Ruta', 'Km de ida', 'Peajes de ida', 'Bencina de ida', 'Total ida', 'Ida y vuelta'],
          rows,
          sources: [
            { text: 'Peajes en Chile por ruta', href: '/peajes-chile' },
            { text: 'Peajes a Talca', href: '/peajes-chile/santiago-talca' },
            { text: 'Peajes a Temuco', href: '/peajes-chile/santiago-temuco' },
            { text: 'Peajes a Pucón', href: '/peajes-chile/santiago-pucon' },
            { text: 'Peajes a Puerto Montt', href: '/peajes-chile/santiago-puerto-montt' },
          ],
        },
      };
    }

    case 'costo-tag': {
      const tarifaBase = 600;
      const pasadas = 40;
      const normal = calculateCostoTag({
        tarifaPorPaso: tarifaBase,
        pasadasMes: pasadas,
        modalidad: 'con_tag',
        bandaHoraria: 'normal',
        valorUTM: ctx.utm,
      });
      const punta = calculateCostoTag({
        tarifaPorPaso: tarifaBase,
        pasadasMes: pasadas,
        modalidad: 'con_tag',
        bandaHoraria: 'punta',
        valorUTM: ctx.utm,
      });
      const saturacion = calculateCostoTag({
        tarifaPorPaso: tarifaBase,
        pasadasMes: pasadas,
        modalidad: 'con_tag',
        bandaHoraria: 'saturacion',
        valorUTM: ctx.utm,
      });
      const ptt = calculateCostoTag({
        tarifaPorPaso: tarifaBase,
        pasadasMes: pasadas,
        modalidad: 'sin_tag_ptt',
        bandaHoraria: 'normal',
        valorUTM: ctx.utm,
      });
      const sinRegularizar = calculateCostoTag({
        tarifaPorPaso: tarifaBase,
        pasadasMes: pasadas,
        modalidad: 'sin_tag_sin_regularizar',
        bandaHoraria: 'normal',
        diasSinRegularizar: 1,
        valorUTM: ctx.utm,
      });
      return {
        ...withLinks([
          'En autopistas urbanas concesionadas de Santiago, las tarifas TAG aplican bandas horarias de referencia del ',
          { text: 'MOP', href: FUENTE_MOP_TAG },
          ' (1x fuera de punta, 2x punta y 3x saturación). Si circulaste sin TAG, desde julio de 2025 el Pago Tardío de Transacciones (PTT) cobra ',
          `${FACTOR_PTT_SIN_TAG_URBANO}x`,
          ' entre el día ',
          `${PLAZO_REGULARIZACION_SIN_TAG_DIAS.desdeDia} y el ${PLAZO_REGULARIZACION_SIN_TAG_DIAS.hastaDia}`,
          ' en ',
          { text: 'pasastesintag.cl', href: FUENTE_PASASTE_SIN_TAG },
          '; fuera de plazo arriesgas multa grave de ',
          `${MULTA_SIN_TAG_ART_114_UTM} UTM`,
          ' por día calendario (',
          { text: 'Art. 114 Ley de Tránsito', href: FUENTE_LEY_TRANSITO_ART_114 },
          ').',
        ]),
        example: {
          title: 'Comparación mensual por banda horaria y tránsito sin TAG',
          caption: `Ejemplo referencial con tarifa base ${formatCLP(tarifaBase)}/pórtico, ${pasadas} pasadas al mes y UTM de ${formatCLP(ctx.utm)}.`,
          headers: ['Modalidad / banda', 'Tarifa efectiva', 'Mensual peajes', 'Multa Art. 114 (1 día)'],
          rows: [
            ['Con TAG — Normal (1x)', formatCLP(normal.tarifaEfectivaPorPaso), formatCLP(normal.costoMensual), '$0'],
            ['Con TAG — Punta (2x)', formatCLP(punta.tarifaEfectivaPorPaso), formatCLP(punta.costoMensual), '$0'],
            ['Con TAG — Saturación (3x)', formatCLP(saturacion.tarifaEfectivaPorPaso), formatCLP(saturacion.costoMensual), '$0'],
            ['Sin TAG — PTT (2x, día 11–30)', formatCLP(ptt.tarifaEfectivaPorPaso), formatCLP(ptt.costoMensual), '$0'],
            [
              'Sin TAG — Sin regularizar (>30 días)',
              formatCLP(sinRegularizar.tarifaEfectivaPorPaso),
              formatCLP(sinRegularizar.costoMensual),
              formatCLP(sinRegularizar.multaArt114CLP),
            ],
          ],
        },
      };
    }

    case 'calculadora-cuotas-tarjeta-credito': {
      const monto = 500_000;
      const escenarios = [
        {
          label: '3 cuotas sin interés (exento)',
          res: calculateCuotasTarjetaCredito({
            montoCompra: monto,
            cuotas: 3,
            tasaMensual: 0,
            cuotasSinInteres: true,
            incluirImpuestoTimbres: false,
          }),
        },
        {
          label: '6 cuotas (2,5% mensual)',
          res: calculateCuotasTarjetaCredito({
            montoCompra: monto,
            cuotas: 6,
            tasaMensual: 2.5,
            incluirImpuestoTimbres: true,
          }),
        },
        {
          label: '12 cuotas (2,5% mensual)',
          res: calculateCuotasTarjetaCredito({
            montoCompra: monto,
            cuotas: 12,
            tasaMensual: 2.5,
            incluirImpuestoTimbres: true,
          }),
        },
        {
          label: '24 cuotas (2,5% mensual)',
          res: calculateCuotasTarjetaCredito({
            montoCompra: monto,
            cuotas: 24,
            tasaMensual: 2.5,
            incluirImpuestoTimbres: true,
          }),
        },
      ];
      return {
        ...withLinks([
          'Al dividir una compra en cuotas con tarjeta de crédito pagas amortización francesa según la tasa mensual informada por tu emisor, más el Impuesto de Timbres y Estampillas (',
          `${formatPercentage(TIMBRES_TASA_MENSUAL_PCT, 3)}`,
          ' mensual con tope ',
          `${formatPercentage(TIMBRES_TOPE_PCT, 1)}`,
          ', ',
          { text: 'DL 3.475', href: FUENTE_DL_3475 },
          ') y eventuales comisiones de mantención. Compara siempre Costo Total del Crédito (CTC) y CAE aproximada según las guías de ',
          { text: 'CMF Educa', href: FUENTE_CMF_TARJETA },
          ' y ',
          { text: 'SERNAC', href: FUENTE_SERNAC_CAE },
          '.',
        ]),
        example: {
          title: `Ejemplo de compra de ${formatCLP(monto)} en cuotas`,
          caption: 'Simulación referencial sin comisión mensual de mantención; verifica siempre tasa y CAE contractuales de tu tarjeta.',
          headers: ['Modalidad', 'Cuota mensual', 'Timbres DL 3.475', 'Costo Total (CTC)', 'CAE aprox.'],
          rows: escenarios.map(({ label, res }) => [
            label,
            formatCLP(res.cuotaMensualTotal),
            formatCLP(res.impuestoTimbres),
            formatCLP(res.costoTotalCredito),
            formatPercentage(res.caeAnualAproximada, 2),
          ]),
        },
      };
    }

    case 'calculadora-transferencia-auto-usado': {
      const precios = [6_000_000, 10_000_000, 15_000_000];
      const arancelesSrcei = ARANCEL_INSCRIPCION_RVM_2026 + ARANCEL_DECLARACION_CONSENSUAL_2026;
      const rows = precios.map((precio) => {
        const res = calculateTransferenciaAutoUsado({
          precioCompraventa: precio,
          tasacionFiscal: precio,
          modalidad: 'registro_civil',
        });
        return [
          formatCLP(res.baseImponible),
          formatCLP(res.impuestoTransferencia),
          formatCLP(res.arancelInscripcion + res.costoContrato),
          formatCLP(res.totalAPagar),
        ];
      });
      const ejemplo = calculateTransferenciaAutoUsado({
        precioCompraventa: 10_000_000,
        tasacionFiscal: 10_000_000,
        modalidad: 'registro_civil',
      });
      return {
        ...withLinks([
          `Transferir un auto usado de ${formatCLP(10_000_000)} en el Registro Civil cuesta ${formatCLP(ejemplo.totalAPagar)}: ${formatCLP(ejemplo.impuestoTransferencia)} de impuesto y ${formatCLP(arancelesSrcei)} de aranceles. El impuesto municipal es de `,
          `${formatPercentage(IMPUESTO_TRANSFERENCIA_PCT, 1)}`,
          ' (',
          { text: 'DL 3.063 art. 41 N° 7', href: FUENTE_DL_3063 },
          ') calculado sobre el mayor valor entre el precio de venta y la ',
          { text: 'tasación fiscal del SII', href: FUENTE_SII_TASACION },
          ', más la inscripción en el Registro de Vehículos Motorizados (',
          formatCLP(ARANCEL_INSCRIPCION_RVM_2026),
          ') y la declaración consensual ante Oficial Civil (',
          formatCLP(ARANCEL_DECLARACION_CONSENSUAL_2026),
          ', total aranceles ',
          formatCLP(arancelesSrcei),
          ' vigentes según ',
          { text: 'Decreto Exento N° 690/2026', href: FUENTE_DE_690_2026 },
          ').',
        ]),
        example: {
          title: 'Costo estimado en Registro Civil (aranceles vigentes)',
          caption: 'Asume precio de compraventa igual o superior a la tasación fiscal SII; en notaría o plataforma digital suma el arancel comercial del servicio.',
          headers: ['Base imponible', 'Impuesto 1,5%', 'Aranceles Registro Civil', 'Total a pagar'],
          rows,
        },
      };
    }

    case 'calculadora-costo-mensual-auto': {
      const perfiles = [
        { label: 'Uso bajo (800 km/mes)', km: 800 },
        { label: 'Uso medio (1.200 km/mes)', km: 1_200 },
        { label: 'Uso intensivo (2.000 km/mes)', km: 2_000 },
      ];
      const rows = perfiles.map(({ label, km }) => {
        const res = calculateCostoMensualAuto({
          kmMensuales: km,
          rendimientoKmL: 12,
          precioCombustible: 1_300,
          tagPeajesMensual: 30_000,
          seguroAutomotrizMensual: 45_000,
          permisoCirculacionAnual: 180_000,
          soapAnual: 7_000,
          revisionTecnicaAnual: 25_000,
          mantencionesAnual: 240_000,
        });
        return [
          label,
          formatCLP(res.combustibleMensual),
          formatCLP(res.tagPeajesMensual + res.seguroAutomotrizMensual + res.gastosAnualesProrrateadosMensual),
          formatCLP(res.costoMensualTotal),
          `${formatCLP(res.costoPorKm)}/km`,
        ];
      });
      return {
        ...withLinks([
          'El costo real mensual de mantener un auto en Chile incluye bencina, TAG/peajes, seguro automotriz y el prorrateo en 12 meses del permiso de circulación, SOAP, revisión técnica y mantenciones anuales. Usa precios locales de combustible consultables en ',
          { text: 'CNE Estadísticas de Hidrocarburos', href: FUENTE_CNE_COMBUSTIBLES },
          ' y ajusta cada partida a tu vehículo.',
        ]),
        example: {
          title: 'Presupuesto mensual estimado por kilometraje',
          caption: 'Referencia con rendimiento 12 km/L, bencina $1.300/L, TAG $30.000, seguro $45.000 y $452.000/año en permiso, SOAP, revisión técnica y mantenciones.',
          headers: ['Perfil de uso', 'Combustible', 'Fijos + prorrateo', 'Total mensual', 'Costo por km'],
          rows,
        },
      };
    }

    case 'calculadora-arrendar-vs-comprar': {
      const horizontes = [5, 10, 20];
      const escenarios = horizontes.map((horizonteAnos) =>
        calculateArrendarVsComprar({
          valorPropiedadUF: 3_500,
          piePct: 20,
          tasaAnualHipotecario: 4.8,
          plazoHipotecarioAnos: 25,
          arriendoMensualCLP: 650_000,
          valorUF: ctx.uf,
          horizonteAnos,
        }),
      );
      return {
        ...withLinks([
          'Comparar arriendo y compra en UF constante evita distorsiones de inflación: el dividendo hipotecario incluye una fracción que amortiza capital (patrimonio) y otra irrecuperable (intereses, gastos operacionales, contribuciones y mantención). Con la UF de referencia de ',
          formatCLP2(ctx.uf),
          ', el punto de equilibrio depende del horizonte y de la brecha entre arriendo y dividendo. Revisa los ',
          { text: 'gastos operacionales hipotecarios en CMF Educa', href: FUENTE_CMF_GASTOS_HIPOTECARIO },
          '.',
        ]),
        example: {
          title: 'Propiedad de 3.500 UF (20% pie, 4,8% a 25 años) vs. arriendo $650.000',
          caption: `Valores en pesos reales al valor UF de referencia (${formatCLP2(ctx.uf)}), con 2% de gastos operacionales y 1% anual de contribuciones y mantención; sin plusvalía especulativa ni seguros bancarios.`,
          headers: ['Horizonte', 'Desembolso comprar', 'Patrimonio acumulado', 'Costo neto comprar', 'Arriendo acumulado'],
          rows: escenarios.map((res) => [
            `${res.horizonteAnos} años`,
            formatCLP(res.costoAcumuladoComprarCLP),
            formatCLP(res.patrimonioAcumuladoHorizonteCLP),
            formatCLP(res.costoNetoComprarCLP),
            formatCLP(res.costoAcumuladoArrendarCLP),
          ]),
        },
      };
    }

    case 'calculadora-nota-para-aprobar': {
      const casos = [
        { pres: 3.5, peso: 30 },
        { pres: 3.5, peso: 40 },
        { pres: 3.8, peso: 30 },
        { pres: 4.2, peso: 30 },
      ];
      const rows = casos.map(({ pres, peso }) => {
        const res = calculateNotaParaAprobar({
          promedioPresentacion: pres,
          ponderacionExamen: peso,
          notaAprobacion: 4.0,
          redondeo: 'decima',
        });
        const notaTxt =
          res.notaExamenMinima === null
            ? 'Sobre 7,0 (imposible)'
            : res.notaExamenMinima.toFixed(1).replace('.', ',');
        const estadoTxt =
          res.estado === 'ya-aprobado'
            ? 'Aprobado incluso con 1,0'
            : res.estado === 'alcanzable'
              ? 'Alcanzable'
              : 'Requiere > 7,0';
        return [pres.toFixed(1).replace('.', ','), `${peso}%`, notaTxt, estadoTxt];
      });
      const notaEjemplo = (redondeo: 'decima' | 'exacto') =>
        calculateNotaParaAprobar({ promedioPresentacion: 3.8, ponderacionExamen: 30, redondeo })
          .notaExamenMinima?.toFixed(1)
          .replace('.', ',') ?? 'más de 7,0';
      return {
        h1: '¿Qué nota necesito en el examen?',
        ...withLinks([
          `Si te presentas con 3,8 y el examen vale 30%, necesitas un ${notaEjemplo('decima')} para terminar con 4,0. Si tu ramo no aproxima el 3,95, necesitas un ${notaEjemplo('exacto')}. La nota mínima de aprobación es 4,0 según el `,
          { text: 'Decreto 67/2018 Mineduc', href: DECRETO_67_URL },
          '. ¿Te falta el promedio de presentación? Sácalo en ',
          { text: 'promedio de notas', href: '/calculadoras/calculadora-promedio-notas' },
          '. ¿Tienes puntajes? Pásalos a nota con la ',
          { text: 'escala de notas al 60%', href: '/calculadoras/calculadora-escala-notas' },
          '.',
        ]),
        example: {
          title: 'Qué nota necesitas en el examen para aprobar con 4,0',
          caption: 'Calculado con redondeo a 1 decimal (3,95 aproxima a 4,0). En universidades con promedio exacto el requisito sube levemente.',
          headers: ['Promedio presentación', 'Peso examen', 'Nota mínima examen', 'Resultado'],
          rows,
        },
      };
    }

    case 'calculadora-asado-chileno': {
      const grupos = [
        { label: '6 adultos', adultos: 6, ninos: 0, extras: 15_000 },
        { label: '10 adultos + 2 niños', adultos: 10, ninos: 2, extras: 25_000 },
        { label: '16 adultos + 4 niños', adultos: 16, ninos: 4, extras: 40_000 },
      ];
      const fmtKg = (n: number) =>
        `${n.toLocaleString('es-CL', { minimumFractionDigits: 1, maximumFractionDigits: 2 })} kg`;
      const rows = grupos.map((g) => {
        const res = calculateAsadoChileno({
          adultos: g.adultos,
          ninos: g.ninos,
          apetito: 'normal',
          incluirEmbutidos: true,
          precioKgCarne: 11_000,
          presupuestoExtras: g.extras,
        });
        return [
          g.label,
          fmtKg(res.kgCarneSinHueso),
          fmtKg(res.kgEmbutidos),
          `${fmtKg(res.kgCarbon)} (${res.bolsasCarbon25Kg} bolsas)`,
          formatCLP(res.costoPorAdulto),
        ];
      });
      return {
        lead:
          'Para un asado chileno estándar con choripanes calcula 350 g de carne sin hueso y 150 g de embutidos por adulto (la mitad para niños), 30% más de peso si compras cortes con hueso y ~1 kg de carbón por cada kilo de carne y embutidos. Ajusta el precio del kilo y el presupuesto de bebidas y ensaladas para obtener la cuota por adulto.',
        example: {
          title: 'Cantidades y presupuesto referencial (apetito normal con choripanes)',
          caption: 'Referencia con carne a $11.000/kg, embutidos estimados al 50% del precio/kg y extras editables; no son precios oficiales.',
          headers: ['Asistentes', 'Carne sin hueso', 'Embutidos', 'Carbón (2,5 kg)', 'Cuota por adulto'],
          rows,
        },
      };
    }

    case 'calculadora-dividir-cuenta': {
      const cuentas = [
        { subtotal: 60_000, personas: 4 },
        { subtotal: 120_000, personas: 6 },
        { subtotal: 180_000, personas: 8 },
      ];
      const rows = cuentas.map(({ subtotal, personas }) => {
        const res = calculateDividirCuenta({
          montoSubtotal: subtotal,
          porcentajePropina: 10,
          personas,
          redondeo: '100',
        });
        return [
          formatCLP(res.subtotal),
          formatCLP(res.propina),
          formatCLP(res.totalFinal),
          `${res.personas}`,
          formatCLP(res.porPersonaRedondeado),
        ];
      });
      return {
        ...withLinks([
          'Para dividir una cuenta en Chile suma la propina que acuerden (en restaurantes el 10% es sugerido y voluntario según la ',
          { text: 'Ley 20.918', href: LEY_20918_URL },
          '), agrega gastos extra sin propina o resta descuentos y divide por el número de personas con redondeo práctico a $100 o $500.',
        ]),
        example: {
          title: 'Ejemplos de cuenta compartida con 10% de propina sugerida',
          caption: 'Redondeo hacia arriba a $100 CLP para cubrir el total sin que falte efectivo en la mesa.',
          headers: ['Subtotal', 'Propina 10%', 'Total final', 'Personas', 'Cuota por persona'],
          rows,
        },
      };
    }

    case 'bono-mujer-trabajadora':
    case 'soap-2027':
      return getOceanoAzulQuickAnswer(calculatorId, {
        uf: ctx.uf,
        utm: ctx.utm,
        ufFecha: ctx.ufFecha,
      });

    case 'multas-transito': {
      const utmMes = obtenerUtmVigenteSantiago();
      const utmActual = utmMes?.utm ?? (ctx.utm || UTM.valor);
      const periodoUtm = utmMes ? `${utmMes.mesNombre} de ${utmMes.anio}` : 'el mes de referencia';
      const leve = calculateMultasTransito({ tipoMulta: 'leve', prontoPago5Dias: true, valorUTM: utmActual });
      const menosGrave = calculateMultasTransito({ tipoMulta: 'menos_grave', prontoPago5Dias: true, valorUTM: utmActual });
      const tag = calculateMultasTransito({ tipoMulta: 'sin_tag', prontoPago5Dias: true, valorUTM: utmActual });
      const grave = calculateMultasTransito({ tipoMulta: 'grave', prontoPago5Dias: true, valorUTM: utmActual });
      const gravisima = calculateMultasTransito({ tipoMulta: 'gravisima', prontoPago5Dias: true, valorUTM: utmActual });
      const extremo = calculateMultasTransito({ tipoMulta: 'exceso_mas_60', prontoPago5Dias: true, valorUTM: utmActual });

      return {
        h1: 'Calculadora de multas y partes de tránsito en UTM y pesos',
        anchorId: 'multas-partes-utm-chile',
        ...withLinks([
          `Con la UTM de ${periodoUtm} (${formatCLP(utmActual)}), un parte de tránsito en Chile va desde ${formatCLP(leve.minimoCLP)} (0,2 UTM, leve) hasta ${formatCLP(gravisima.maximoCLP)} (3 UTM, gravísima). En faltas leves, menos graves y graves sin lesiones ni daños, pagar dentro de 5 días hábiles rebaja un 25% según el art. 22 de la `,
          { text: 'Ley 18.287', href: 'https://www.bcn.cl/leychile/navegar?idNorma=29705' },
          '; las gravísimas no tienen este descuento. Consulta también la ',
          { text: 'tabla completa de multas y partes en UTM', href: '/utm/multas-y-partes' },
          '.',
        ]),
        shortAnswers: [
          {
            question: '¿Cuánto vale un parte grave y uno gravísimo hoy en Chile?',
            answer: `Con 1 UTM = ${formatCLP(utmActual)}, un parte grave (1 a 1,5 UTM, como restricción vehicular, sin revisión técnica o sin permiso de circulación) va de ${formatCLP(grave.minimoCLP)} a ${formatCLP(grave.maximoCLP)} (${formatCLP(grave.totalMinimoConDescuentoCLP)} a ${formatCLP(grave.totalMaximoConDescuentoCLP)} con 25% de pronto pago). Un parte gravísimo (1,5 a 3 UTM, como celular, luz roja o exceso sobre 20 km/h) va de ${formatCLP(gravisima.minimoCLP)} a ${formatCLP(gravisima.maximoCLP)}, sin descuento del 25%.`,
            sources: [
              { text: 'BCN — Ley 18.290 (Ley de Tránsito)', href: 'https://www.bcn.cl/leychile/navegar?idNorma=1007469' },
              { text: 'Tabla de multas y partes en UTM hoy', href: '/utm/multas-y-partes' },
            ],
          },
          {
            question: '¿A qué multas aplica el descuento del 25% en 5 días hábiles?',
            answer: 'El artículo 22 de la Ley 18.287 otorga 25% de rebaja en Tesorería Municipal dentro de los primeros 5 días hábiles solo para infracciones leves, menos graves y graves sin lesiones ni daños. Quedan excluidas las infracciones gravísimas y el delito de exceso sobre 60 km/h.',
            sources: [
              { text: 'BCN — Ley 18.287 Art. 22', href: 'https://www.bcn.cl/leychile/navegar?idNorma=29705' },
            ],
          },
          {
            question: '¿Cuánto cuesta la multa por circular sin TAG (Art. 114)?',
            answer: `Si pasas sin TAG y no regularizas con Pago Tardío (PTT) en pasastesintag.cl dentro de 30 días, la multa es de 1 UTM por día calendario (${formatCLP(tag.minimoCLP)} hoy). El Art. 22 excluye estas multas del 25% general; el Art. 43 bis de la Ley 18.287 contempla rebajas especiales del 30% (${formatCLP(Math.round(utmActual * 0.7))}) en 5 días y hasta 80% (${formatCLP(Math.round(utmActual * 0.2))}) bajo condiciones.`,
            sources: [
              { text: 'Calculadora de TAG y Pasaste sin TAG', href: '/calculadoras/calculadora-costo-tag' },
            ],
          },
        ],
        example: {
          caption: `Escala legal Ley 18.290 y Ley 18.287 con UTM de ${periodoUtm} (${formatCLP(utmActual)}). Montos redondeados al peso.`,
          headers: ['Categoría / parte', 'UTM', 'Valor normal (CLP)', 'Con 25% pronto pago'],
          rows: [
            ['Leve', '0,2 – 0,5 UTM', `${formatCLP(leve.minimoCLP)} – ${formatCLP(leve.maximoCLP)}`, `${formatCLP(leve.totalMinimoConDescuentoCLP)} – ${formatCLP(leve.totalMaximoConDescuentoCLP)}`],
            ['Menos grave', '0,5 – 1 UTM', `${formatCLP(menosGrave.minimoCLP)} – ${formatCLP(menosGrave.maximoCLP)}`, `${formatCLP(menosGrave.totalMinimoConDescuentoCLP)} – ${formatCLP(menosGrave.totalMaximoConDescuentoCLP)}`],
            ['Sin TAG (Art. 114)', '1 UTM / día', formatCLP(tag.minimoCLP), `30% (${formatCLP(Math.round(utmActual * 0.7))}) · Art. 43 bis`],
            ['Grave', '1 – 1,5 UTM', `${formatCLP(grave.minimoCLP)} – ${formatCLP(grave.maximoCLP)}`, `${formatCLP(grave.totalMinimoConDescuentoCLP)} – ${formatCLP(grave.totalMaximoConDescuentoCLP)}`],
            ['Gravísima', '1,5 – 3 UTM', `${formatCLP(gravisima.minimoCLP)} – ${formatCLP(gravisima.maximoCLP)}`, 'No aplica'],
            ['Exceso > 60 km/h', '2 – 10 UTM', `${formatCLP(extremo.minimoCLP)} – ${formatCLP(extremo.maximoCLP)}`, 'No aplica'],
          ],
        },
      };
    }

    case 'costo-notaria': {
      const BCN_DECRETO_587_URL = 'https://www.bcn.cl/leychile/navegar?idNorma=127917';
      const BCN_DECRETO_588_URL = 'https://www.bcn.cl/leychile/navegar?idNorma=127921';
      const BCN_LEY_21772_URL = 'https://www.bcn.cl/leychile/navegar?idNorma=1217156';
      const escenarios: {
        label: string;
        valorPropiedad: number;
        tipo: 'compraventa' | 'hipoteca' | 'donacion' | 'traspaso_vehiculo' | 'finiquito';
      }[] = [
        { label: 'Compraventa $80.000.000', valorPropiedad: 80_000_000, tipo: 'compraventa' },
        { label: 'Compraventa $150.000.000', valorPropiedad: 150_000_000, tipo: 'compraventa' },
        { label: 'Mutuo hipotecario ≥12 meses ($100.000.000)', valorPropiedad: 100_000_000, tipo: 'hipoteca' },
        { label: 'Donación $100.000.000', valorPropiedad: 100_000_000, tipo: 'donacion' },
        { label: 'Traspaso vehículo $10.000.000', valorPropiedad: 10_000_000, tipo: 'traspaso_vehiculo' },
        { label: 'Finiquito laboral $2.000.000 (notaría)', valorPropiedad: 2_000_000, tipo: 'finiquito' },
      ];
      const rows = escenarios.map(({ label, valorPropiedad, tipo }) => {
        const r = calculateCostoNotaria({ valorPropiedad, tipo });
        const impuestos = r.impuestoTimbres + r.impuestoTransferencia + r.certificados;
        return [
          label,
          formatCLP(r.costoNotarial),
          formatCLP(r.derechosRegistrales),
          formatCLP(impuestos),
          formatCLP(r.costoTotal),
        ];
      });
      return {
        anchorId: 'aranceles-notariales-compraventa-chile',
        ...withLinks([
          'Los costos de notaría en Chile tienen un arancel oficial máximo fijado por el ',
          { text: 'Decreto Exento N° 587', href: BCN_DECRETO_587_URL },
          ' (complementado por el ',
          { text: 'Decreto Exento N° 588', href: BCN_DECRETO_588_URL },
          ' del Conservador y la publicidad de tarifas de la ',
          { text: 'Ley 21.772', href: BCN_LEY_21772_URL },
          `). En inmuebles se suma notaría, Conservador (${formatPercentage(ARANCEL_NOTARIOS.derechos_registrales_tasa, 1)} con tope $264.200 en Santiago) y timbres solo en mutuo hipotecario (tope ${formatPercentage(ARANCEL_NOTARIOS.timbres_hipoteca_anual, 1)}, DL 3.475); en autos aplica 1,5% + $39.240 RVM; y el finiquito es gratis en Mi DT. También puedes `,
          { text: 'convertir UF a pesos', href: '/calculadoras/calculadora-uf-clp' },
          ', simular tu ',
          { text: 'crédito hipotecario', href: '/calculadoras/calculadora-credito-hipotecario' },
          ' o revisar el ',
          { text: 'traspaso de auto usado', href: '/calculadoras/calculadora-transferencia-auto-usado' },
          '.',
        ]),
        example: {
          title: 'Ejemplos de costos de notaría, registros e impuestos en Chile',
          caption:
            'Escenarios en Santiago con precios publicados por notarías en 2026, los últimos disponibles (más abajo verás también el arancel oficial máximo Decreto 587 y comparativa por ciudad). Compraventa inmueble exenta de timbres (DL 3.475 art. 24 N° 6); hipoteca paga tope 0,8%; traspaso de auto suma 1,5% + RVM $39.240 + certificados $2.990.',
          headers: ['Trámite y valor', 'Notaría (ref.)', 'CBR / Reg. Civil', 'Impuestos / Cert.', 'Total estimado'],
          rows,
        },
      };
    }

    case 'valor-hora-trabajo': {
      const DT_HE_URL = 'https://www.dt.gob.cl/portal/1628/w3-article-95182.html';
      const jornada = JORNADA_LEGAL.actual;
      const sueldos = [INGRESO_MINIMO.mensual, 800_000, 1_200_000];
      const rows = sueldos.map((sueldoBruto) => {
        const r = calculateValorHoraTrabajo({ sueldoBruto, jornadaSemanal: jornada });
        return [
          formatCLP(sueldoBruto),
          formatCLP(r.valorDia),
          formatCLP(r.valorHora),
          formatCLP(r.valorHoraExtra),
        ];
      });
      // GSC 28d al 20-12-2026: «a cuanto esta la hora de trabajo en chile» (320 imp),
      // «cuanto vale un dia de trabajo en chile» (115): la cifra del mínimo abre la respuesta.
      const anioImm = INGRESO_MINIMO.vigente_desde.slice(0, 4);
      return {
        h1: `¿Cuánto vale la hora y el día de trabajo en Chile en ${anioImm}?`,
        anchorId: 'valor-hora-trabajo-chile',
        shortAnswers: [
          {
            question: '¿Cuánto vale un día de trabajo en Chile?',
            answer: `Con sueldo mensual, el día se obtiene dividiendo el sueldo bruto por 30. Con el sueldo mínimo son ${rows[0][1]}; con ${rows[1][0]} brutos, ${rows[1][1]}, y con ${rows[2][0]}, ${rows[2][1]}.`,
            sources: [{ text: 'Dirección del Trabajo', href: DT_HE_URL }],
          },
          {
            question: '¿Cuánto vale la hora si gano más que el mínimo?',
            answer: `Con jornada de ${jornada} horas, un sueldo de ${rows[1][0]} brutos da ${rows[1][2]} por hora ordinaria y ${rows[1][3]} por hora extra. Con ${rows[2][0]}, la hora vale ${rows[2][2]} y la extra ${rows[2][3]}.`,
            sources: [{ text: 'Dirección del Trabajo', href: DT_HE_URL }],
          },
        ],
        ...withLinks([
          `Con el sueldo mínimo de ${rows[0][0]}, vigente desde el ${fechaLargaISO(INGRESO_MINIMO.vigente_desde)}, y una jornada de ${jornada} horas, la hora de trabajo vale ${rows[0][2]}, el día ${rows[0][1]} y la hora extra ${rows[0][3]}. Son montos brutos. Si ganas otra cifra, ingresa tu sueldo: usamos la fórmula de la `,
          { text: 'Dirección del Trabajo', href: DT_HE_URL },
          ` (sueldo ÷ 30 × 28 ÷ horas de cuatro semanas) y el recargo mínimo de ${HORAS_EXTRA.recargo_normal}% para la hora extra. Para ver el monto tras descuentos legales revisa tu `,
          { text: 'sueldo líquido', href: '/calculadoras/calculadora-sueldo-liquido' },
          ', tu ',
          { text: 'sueldo part time', href: '/calculadoras/calculadora-sueldo-part-time' },
          ' o el total de ',
          { text: 'horas extra', href: '/calculadoras/calculadora-horas-extra' },
          `.${avisoIngresoMinimo2027()}`,
        ]),
        example: {
          title: `Valor del día y de la hora ordinaria con jornada de ${jornada} horas`,
          caption: `Calculado con la fórmula de la Dirección del Trabajo sobre sueldo bruto mensual y jornada vigente de ${jornada} horas semanales. El recargo de hora extra corresponde al mínimo legal de ${HORAS_EXTRA.recargo_normal}%.`,
          headers: [
            'Sueldo bruto',
            'Valor día (÷ 30)',
            'Hora ordinaria',
            `Hora extra (+${HORAS_EXTRA.recargo_normal}%)`,
          ],
          rows,
        },
      };
    }

    case 'reajuste-arriendo': {
      const BCN_LEY_18101_URL =
        'https://www.bcn.cl/leychile/Navegar?idNorma=29526&idVersion=2022-02-12';
      const [ultY, ultM] = IPC_ULTIMO_MES.split('-').map(Number);
      const mesHace12 = `${ultY - 1}-${String(ultM).padStart(2, '0')}`;
      const mesNombre = `${MESES_ES_CL[ultM - 1]} ${ultY}`;
      const mesInicialNombre = `${MESES_ES_CL[ultM - 1]} ${ultY - 1}`;
      const arriendos = [400_000, 550_000, 750_000];
      const rows = arriendos.map((arriendoActual) => {
        const r = calculateReajusteArriendo({
          arriendoActual,
          arriendoEnUF: false,
          mesesDesdeUltimoReajuste: 12,
          mesInicial: mesHace12,
          mesFinal: IPC_ULTIMO_MES,
        });
        return [
          formatCLP(arriendoActual),
          formatPercentage(r.variacionIPC, 2),
          formatCLP(r.incrementoMensual),
          formatCLP(r.nuevoArriendoCLP),
        ];
      });
      const arriendo500 = calculateReajusteArriendo({
        arriendoActual: 500_000,
        arriendoEnUF: false,
        mesesDesdeUltimoReajuste: 12,
        mesInicial: mesHace12,
        mesFinal: IPC_ULTIMO_MES,
      });
      return {
        h1: 'Calculadora de reajuste de arriendo por IPC y UF',
        anchorId: 'reajuste-arriendo-ipc-uf-chile',
        ...withLinks([
          `Un arriendo en pesos con reajuste anual por IPC sube ${formatPercentage(arriendo500.variacionIPC, 1)} con el último dato del `,
          { text: 'INE', href: IPC_FUENTE_URL },
          ` (${mesInicialNombre} a ${mesNombre}): ${formatCLP(500_000)} pasan a ${formatCLP(arriendo500.nuevoArriendoCLP)}. Si está pactado en UF, se actualiza con el valor de la UF y no se le suma IPC. El reajuste corresponde solo si está en tu contrato (`,
          { text: 'Ley 18.101', href: BCN_LEY_18101_URL },
          '). También puedes revisar la ',
          { text: 'calculadora de IPC', href: '/calculadoras/calculadora-ipc' },
          ' o convertir tu arriendo en el ',
          { text: 'conversor UF a pesos', href: '/calculadoras/calculadora-uf-clp' },
          '.',
        ]),
        example: {
          title: `Ejemplos de reajuste anual por IPC (${mesInicialNombre} a ${mesNombre})`,
          caption: `Calculado con la serie oficial del IPC del INE (base 2023 = 100) entre ${mesInicialNombre} y ${mesNombre} para contratos en pesos con reajuste cada 12 meses.`,
          headers: ['Arriendo actual', 'Variación IPC', 'Subida mensual', 'Nuevo arriendo'],
          rows,
        },
      };
    }

    case 'pension-alimenticia': {
      const BCN_LEY_14908_URL =
        'https://www.bcn.cl/leychile/navegar?idNorma=172986&idParte=8720734';
      const sueldoRef = 1_000_000;
      const rows = [1, 2, 3].map((numeroHijos) => {
        const r = calculatePensionAlimenticia({
          sueldoBruto: sueldoRef,
          numeroHijos,
          tieneOtroIngreso: false,
        });
        return [
          numeroHijos === 1 ? '1 menor' : `${numeroHijos} menores`,
          `${r.porcentajeMinimoPorHijo}% del IMM (${formatCLP(r.pisoLegalPorHijo)})`,
          formatCLP(r.pisoLegalTotal),
          formatCLP(r.limiteGeneralIngresos),
        ];
      });
      return {
        anchorId: 'piso-legal-pension-alimenticia-chile',
        ...withLinks([
          `Para un menor, el piso legal de referencia es el ${PENSION_ALIMENTOS.minimo_imm_un_hijo}% del ingreso mínimo mensual; para dos o más, es el ${PENSION_ALIMENTOS.minimo_imm_dos_o_mas_por_hijo}% por cada uno (`,
          { text: 'Ley 14.908, art. 3', href: BCN_LEY_14908_URL },
          `). No es un porcentaje del sueldo. El límite general es el ${PENSION_ALIMENTOS.limite_general_ingreso}% de los ingresos del alimentante, con excepciones fundadas. El tribunal puede rebajar el piso si se acredita falta de medios: esta estimación no fija la pensión. Para revisar tus ingresos revisa `,
          { text: 'sueldo líquido', href: '/calculadoras/calculadora-sueldo-liquido' },
          ' y ',
          { text: 'asignación familiar', href: '/calculadoras/calculadora-asignacion-familiar' },
          '.',
        ]),
        example: {
          title: `Pisos legales referenciales con IMM vigente (${formatCLP(INGRESO_MINIMO.mensual)})`,
          caption: `Referencias según Ley 14.908 (arts. 3 y 7) con ingreso mínimo vigente de ${formatCLP(INGRESO_MINIMO.mensual)} e ingreso de ejemplo de ${formatCLP(sueldoRef)}. El monto definitivo lo fija el tribunal según necesidades y capacidad económica.`,
          headers: ['Menores', 'Piso por menor', 'Piso total referencial', 'Límite 50% (ej. $1.000.000)'],
          rows,
        },
      };
    }

    default:
      return Object.prototype.hasOwnProperty.call(ADDITIONAL_QUICK_ANSWERS, calculatorId)
        ? ADDITIONAL_QUICK_ANSWERS[calculatorId]
        : null;
  }
}

const ADDITIONAL_QUICK_ANSWERS: Record<string, QuickAnswer> = {
  'trabajo-en-feriado': {
    h1: 'Trabajo en feriado o domingo: cuánto te pagan o qué descanso te toca',
    ...withLinks([
      `El pago por trabajar un festivo depende de si corresponde descanso compensatorio o remuneración con recargo. La calculadora distingue ambas opciones: si se paga con recargo, aplica como mínimo un ${HORAS_EXTRA.recargo_normal}% sobre la hora ordinaria y lo multiplica por las horas trabajadas. Si se compensa con descanso, no suma un pago adicional. El viernes 25 de diciembre de 2026 y el viernes 1 de enero de 2027 son feriados irrenunciables para los dependientes del comercio (Ley 19.973): no se pueden trabajar ni con recargo, salvo en rubros exceptuados como restaurantes, cines, bencineras, aeropuertos o farmacias de turno. Revisa quién trabaja y qué corresponde en las guías del `,
      { text: 'feriado irrenunciable del 25 de diciembre', href: '/blog/feriado-irrenunciable-25-diciembre-2026' },
      ' y del ',
      { text: 'feriado irrenunciable del 1 de enero de 2027', href: '/blog/feriado-irrenunciable-1-enero-2027' },
      '.',
    ]),
  },
  'permiso-circulacion': {
    lead: `El permiso de un vehículo liviano se estima con la tasación fiscal del SII, no con su precio comercial. Se aplica la escala progresiva con la UTM de enero usada por el simulador, de ${formatCLP(PERMISO_CIRCULACION.utmEneroCLP)}, y el permiso mínimo cuando corresponde. La rebaja para eléctricos e híbridos exige figurar en la nómina elegible del SII. Confirma el monto por código SII o en tu municipalidad.`,
  },
  'auto-electrico-vs-bencina': {
    lead: 'Compara solo energía: divide el precio de bencina por el rendimiento en km/L y compara con el consumo eléctrico en kWh/100 km dividido por 100 y multiplicado por tu tarifa por kWh. Multiplica cada costo por tus km mensuales. La diferencia es bencina menos eléctrico: negativa significa que el eléctrico cuesta más. Los precios los ingresas tú; consulta bencinaenlinea.cl (CNE) y tu boleta o tarifa eléctrica (CNE/SEC). No incluye compra ni mantención del auto.',
  },
  'operacion-renta': {
    h1: 'Simulador Operación Renta 2027 (ingresos 2026): SII',
    lead: 'En la Operación Renta 2027 (que se declara en abril de 2027 por las rentas percibidas durante 2026), el impuesto anual se calcula sobre los ingresos menos gastos, cotizaciones obligatorias y ahorro previsional, aplicando la tabla progresiva del Impuesto Global Complementario en UTA. La retención estimada se muestra por separado y no reemplaza tu propuesta oficial de Formulario 22 en el SII.',
  },
  'dias-administrativos': {
    lead: 'Para consultar tu saldo de días administrativos, descuenta del cupo anual los días completos y medios días ya usados en el mismo año calendario. El DFL 29, art. 109, y la Ley 18.883, art. 108, permiten solicitar hasta seis días hábiles con goce de remuneraciones, fraccionables por días o medios días. Que una solicitud quepa en el saldo no implica autorización: la autoridad competente puede concederla o denegarla.',
  },
  'dias-habiles': {
    lead: 'Para contar días hábiles, excluye domingos y feriados nacionales; en el cómputo administrativo también se excluyen los sábados, mientras que en el judicial se incluyen. La calculadora no cuenta la fecha inicial y sí la final si es hábil. También permite sumar un plazo y advierte si faltan calendarios de feriados o hay feriados pendientes de confirmación. Verifica el régimen aplicable a tu trámite.',
  },
  // Bonus CTR 2026-12: «calcular promedio de notas» (GSC) y «promedio de notas» (Bing).
  'promedio-notas': {
    h1: 'Calcular promedio de notas',
    anchorId: 'como-calcular-promedio-notas',
    example: {
      title: '¿Cómo cambia el promedio si una prueba vale más?',
      caption: 'Las notas son 5,0; 6,0 y 4,5, en ese orden. Promedios aproximados a la centésima.',
      headers: ['Peso de cada nota', 'Promedio'],
      rows: [[], [30, 30, 40], [30, 50, 20]].map((pesos) => {
        const { promedio } = calculatePromedioNotas({
          notas: [5, 6, 4.5], pesos, redondeo: 'centesima', notaObjetivo: 0,
        });
        return [
          pesos.length ? pesos.map((peso) => `${peso}%`).join(' / ') : 'Todas por igual',
          formatNum(promedio),
        ];
      }),
    },
    ...withLinks([
      'Suma tus notas y divide por cuántas son: con un 5,0, un 6,0 y un 4,5 el promedio es 5,17. Si una prueba vale más que otra, usa la ',
      { text: 'calculadora de notas con porcentajes', href: '/calculadoras/calculadora-notas-con-porcentajes' },
      ', porque el promedio cambia.',
    ]),
  },
  'validador-rut': {
    lead: 'Para validar un RUT, ingrésalo con o sin puntos y con guion: el verificador recalcula el dígito con el algoritmo módulo 11 (factores 2 a 7 de derecha a izquierda) y lo compara con el que escribiste. Si no coincide, te muestra el dígito que corresponde y el RUT con formato estándar. Un dígito correcto solo confirma la regla matemática, no que el RUT esté asignado en el Registro Civil.',
  },
};
