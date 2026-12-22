import { getRetencionHonorarios, formatTasa as tasaHonorarios } from '@/lib/values/honorarios-anio';
/**
 * ============================================================================
 * SEO OVERRIDES — CTR + posición (CalculaChile)
 * Optimización de seoTitle + seoDescription para mobile chileno
 * Actualizado: 2026-07-08 · GSC últimas 24 h (imp altas / CTR bajo / pos media)
 * Actualizado: 2026-10-08 · GSC 3 meses (baseline): cobertura de las 13 nuevas + demandas cero-clics
 * ============================================================================
 *
 * PRIORIDAD DE KEYS: slug de URL sin path
 *   - calculadoras: calculadora-iva, calculadora-credito-cae, …
 *   - blog: slug del artículo
 *   - guías: slug de la guía
 *
 * CONTEXTO MOBILE CHILE:
 * - Title truncado ~55-58 caracteres: dato clave en los primeros ~40.
 * - Preferir ":" o "|" antes que "—".
 * - Description ~120-130 visibles: gancho al inicio.
 * - Responde a: cifras en $, año "2026", "cuánto", "gratis", SII/DT/SP.
 *
 * REGLAS YMYL:
 * - CAE ≠ pago contingente al ingreso (eso es FES / proyecto).
 * - Tope imponible 90 UF (no 89,9) desde feb-2026.
 * - Patente: capital propio tributario; pago anual (opción 2 cuotas).
 * - IVA = 19% (DL 825).
 *
 * 1 UTM referencial snapshot jul-2026 ≈ $71.649 (no hardcodear en UI live).
 * ============================================================================
 */

import { formatCLP, formatPercentage } from '@/lib/formatters';
import {
  AFP,
  AGUINALDO_2026,
  AGUINALDO_PENSIONADOS_IPS_2026,
  ASIGNACION_FAMILIAR_2026,
  CONTRIBUCIONES_BIENES_RAICES,
  JORNADA_LEGAL,
  PENSION_ALIMENTOS,
  PGU_2026,
  SEGURO_CESANTIA_BENEFICIOS,
  getIngresoMinimoVigente,
} from '@/lib/values/constants';
import { topeGratificacion } from '@/lib/values/gratificacion-tope';
import { contextoHonorarios, formatTasa } from '@/lib/values/honorarios-anio';
import { seoPesoArgentino } from '@/lib/calculations/peso-argentino-clp';
import { seoDivisaViaje } from '@/lib/calculations/divisa-viaje-clp';
import { calculateSueldoLiquido } from '@/lib/calculations/sueldo-liquido';
import { calculateSueldoPartTime } from '@/lib/calculations/sueldo-part-time';
import { calculateLicenciaMedica } from '@/lib/calculations/licencia-medica';
import { calculateIVA } from '@/lib/calculations/iva';
import { calculateValorHoraTrabajo } from '@/lib/calculations/valor-hora-trabajo';
import { ANIO_PEAJES_VIAJE } from '@/lib/calculations/costo-viaje';
import { calculateBoletaHonorarios } from '@/lib/calculations/boleta-honorarios';
import { IPC_ULTIMO_MES, variacionIpcEntreMeses } from '@/lib/values/ipc-serie';
import { MESES_ES_CL } from '@/lib/seo/live-value-title';

const TOPE_GRAT = topeGratificacion();
// Hora y día con el ingreso mínimo vigente: siguen al calendario del IMM.
const VALOR_HORA_IMM = calculateValorHoraTrabajo({ sueldoBruto: TOPE_GRAT.imm });
const IMM_MAYO_2026_NUM = getIngresoMinimoVigente(new Date('2026-05-01T12:00:00Z')).mensual;
const IMM_MAYO_2026 = formatCLP(IMM_MAYO_2026_NUM);

const LICENCIA_5_PAGADOS = calculateLicenciaMedica({
  remuneracionNetaPromedio: 900_000,
  diasLicencia: 5,
}).diasPagados;
const LICENCIA_7_PAGADOS = calculateLicenciaMedica({
  remuneracionNetaPromedio: 900_000,
  diasLicencia: 7,
}).diasPagados;
const IVA_100_NETO = calculateIVA({ monto: 100_000, tipo: 'agregar-iva' });
const LIQ_750_HABITAT = formatCLP(
  calculateSueldoLiquido({
    sueldoBruto: 750_000,
    afp: 'habitat',
    saludTipo: 'fonasa',
    contratoIndefinido: true,
  }).liquido,
);
const AFP_ORDENADAS = (Object.keys(AFP) as (keyof typeof AFP)[]).sort(
  (a, b) => AFP[a].comision - AFP[b].comision,
);
const AFP_MIN = AFP[AFP_ORDENADAS[0]];
const AFP_2DA = AFP[AFP_ORDENADAS[1]];
const FCS_PRIMER_GIRO = SEGURO_CESANTIA_BENEFICIOS.fcs.indefinido;
const ASIGNACION_FAMILIAR = ASIGNACION_FAMILIAR_2026;

// Líquido de referencia del IMM con la misma función de la calculadora
// (Fonasa, contrato indefinido), nunca escrito a mano.
const liquidoInm2026 = (afp: 'uno' | 'provida' | 'habitat'): string =>
  formatCLP(
    calculateSueldoLiquido({
      sueldoBruto: IMM_MAYO_2026_NUM,
      afp,
      saludTipo: 'fonasa',
      contratoIndefinido: true,
    }).liquido,
  );
const LIQ_IMM_PROVIDA = liquidoInm2026('provida');
const LIQ_IMM_UNO = liquidoInm2026('uno');
const LIQ_IMM_HABITAT = liquidoInm2026('habitat');

// IPC 12 meses al último mes publicado de la serie INE (base 2023 = 100).
const IPC_12M = (() => {
  const [y, m] = IPC_ULTIMO_MES.split('-').map(Number);
  const v = variacionIpcEntreMeses(`${y - 1}-${String(m).padStart(2, '0')}`, IPC_ULTIMO_MES);
  return {
    mes: `${MESES_ES_CL[m - 1]} ${y}`,
    pct: `${v.variacionRedondeadaPct.toLocaleString('es-CL', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`,
  };
})();

/**
 * E-028 + E-053: title/meta honorarios según fecha en Chile.
 * Dic (si hay año siguiente): "Boleta de honorarios 2026-2027: retención SII".
 * Tasas solo en la meta, desde RETENCION_HONORARIOS_CALENDARIO.
 */
export function seoBoletaHonorarios(date: Date = new Date()): {
  seoTitle: string;
  seoDescription: string;
  ogDescription: string;
} {
  const h = contextoHonorarios(date);
  // Bonus CTR 2026-12 R2 (Bing: página 6.263 imp, CTR 0,83 %): ejemplo concreto
  // de retención en la meta, calculado con la misma función de la calculadora.
  const retActual = calculateBoletaHonorarios({ montoBruto: 100_000, ano: h.anio }).retencion;
  if (h.modoCambioDeAnio && h.siguiente && h.tasaSiguiente !== null) {
    const retSiguiente = calculateBoletaHonorarios({
      montoBruto: 100_000,
      ano: h.siguiente,
    }).retencion;
    return {
      seoTitle: `Boleta de honorarios ${h.anio}-${h.siguiente}: retención ${formatTasa(h.tasa)} y ${formatTasa(h.tasaSiguiente)}`,
      seoDescription: `De una boleta de $100.000 te retienen ${formatCLP(retActual)} en ${h.anio} y ${formatCLP(retSiguiente)} en ${h.siguiente} (SII). Calcula bruto a líquido o líquido a bruto con la tasa del año de emisión.`,
      ogDescription: `Retención ${formatTasa(h.tasa)} en ${h.anio} y ${formatTasa(h.tasaSiguiente)} desde enero ${h.siguiente}: calcula tu boleta de honorarios gratis.`,
    };
  }
  return {
    seoTitle: `Calcular boleta de honorarios ${h.anio}: retención ${formatTasa(h.tasa)}`,
    seoDescription: `De una boleta de $100.000 te retienen ${formatCLP(retActual)} en ${h.anio} (SII). Calcula bruto a líquido o líquido a bruto con la tasa del año de emisión de la boleta.`,
    ogDescription: `Retención ${formatTasa(h.tasa)} en ${h.anio}: calcula tu boleta de honorarios de bruto a líquido, gratis.`,
  };
}

export const seoOverrides: Record<
  string,
  {
    seoTitle: string;
    seoDescription: string;
    /** og:description/twitter corto (≤120). Si falta, se usa seoDescription. */
    ogDescription?: string;
  }
> = {
  // ══════════════════════════════════════════════════════════════════════════
  // CALCULADORAS — GSC 24 h: alta impresión / bajo CTR o pos media
  // ══════════════════════════════════════════════════════════════════════════

  // ══════════════════════════════════════════════════════════════════════════
  // CALCULADORAS — 39 ACTIVAS (100% COBERTURA CTR MOBILE CHILE)
  // ══════════════════════════════════════════════════════════════════════════

  // --- SUELDO Y REMUNERACIONES ---
  // Bonus CTR 2026-12 R2 (Bing: «liquidaciones 2026» 736 imp, 0 clics; página
  // 2.640 imp, CTR 1,25 %): «liquidación» y el ejemplo en pesos van en el title.
  'calculadora-sueldo-liquido': {
    seoTitle: `Sueldo líquido 2026: liquidación $750.000→${LIQ_750_HABITAT}`,
    seoDescription: `Calcula tu liquidación de sueldo en Chile 2026–2027: de bruto a líquido con AFP, Fonasa o Isapre, cesantía e impuesto único. Ej: $750.000 = ${LIQ_750_HABITAT}.`,
    ogDescription:
      'De bruto a líquido con AFP, salud, cesantía e impuesto único: calcula tu liquidación 2026.',
  },

  'calculadora-renta-liquida': {
    seoTitle: 'Renta Líquida Imponible vs sueldo líquido',
    seoDescription:
      'Calcula tu Renta Líquida Imponible (RLI) en Chile 2026: base del impuesto único (IUSC) y Operación Renta SII, distinta del sueldo líquido a pago.',
  },

  'calculadora-impuesto-herencia': {
    seoTitle: 'Impuesto a la herencia: calcula cuánto pagas',
    seoDescription:
      'Calcula el impuesto a la herencia por heredero: escala de 1 % a 25 %, exención de 50 UTA para hijos y cónyuge, recargos para hermanos y otros (Ley 16.271).',
  },
  'calculadora-impuesto-segunda-categoria': {
    seoTitle: 'Impuesto 2ª Categoría 2026: calcula tu IUSC en pesos', // 52
    seoDescription:
      'Calcula el impuesto único de segunda categoría 2026 sobre tu sueldo. Tramos oficiales del SII en UTM y pesos. Gratis y al día.', // 129
  },

  'calculadora-comparador-afp': {
    seoTitle: `AFP más barata 2026: ${AFP_MIN.nombre} (${formatPercentage(AFP_MIN.comision, 2)}) | 7 AFP`,
    seoDescription: `La AFP más barata en Chile es AFP ${AFP_MIN.nombre} (${formatPercentage(AFP_MIN.comision, 2)}), seguida de ${AFP_2DA.nombre} (${formatPercentage(AFP_2DA.comision, 2)}). Compara las 7 AFP (SP) y calcula tu ahorro mensual y anual.`,
  },

  // --- BENEFICIOS LABORALES Y TÉRMINO DE CONTRATO ---
  // Bonus CTR 2026-12 R2 (Bing: «finiquitos 2026» 539 imp, CTR 0,19 %, pos. 6,3;
  // página 5.489 imp). Antes: «fechas y AFC», sin la respuesta que busca la query.
  'calculadora-finiquito': {
    seoTitle: 'Calculadora finiquito 2026: indemnización y vacaciones', // 54
    seoDescription:
      'El finiquito por despido incluye 30 días de sueldo por año (tope 11 años y 90 UF), mes de aviso si no te avisaron y vacaciones. Calcúlalo gratis.', // 145
    ogDescription:
      'Indemnización por años (tope 90 UF), mes de aviso y vacaciones: calcula tu finiquito 2026.',
  },

  'calculadora-indemnizacion-anos-servicio': {
    seoTitle: 'Indemnización por Años 2026: tope legal 90 UF', // 48
    seoDescription:
      'Calcula tu indemnización por años de servicio en Chile: 30 días por año, tope 11 años y 90 UF imponible. Ideal finiquito. Gratis DT.', // 135
  },

  'calculadora-vacaciones-proporcionales': {
    seoTitle: 'Vacaciones proporcionales Chile: 6 meses = 7,5 días',
    seoDescription:
      '1,25 días hábiles por mes trabajado. En el finiquito se pagan en días corridos desde el día siguiente al término; calcula días y pesos con tu sueldo.',
    ogDescription:
      'Calcula vacaciones proporcionales en días hábiles, días corridos y pesos para tu finiquito en Chile.',
  },

  // título y meta generados: cambian solos cuando se actualice INGRESO_MINIMO
  'calculadora-gratificacion-legal': {
    // 2026-12 (GSC 28d: «tope gratificacion 2026» 237 imp, CTR 0 %): el monto queda en la
    // descripción; el título ofrece el cálculo.
    seoTitle: `Tope de gratificación legal ${TOPE_GRAT.anio}: calcula tu pago mensual`, // 57
    seoDescription: `Tope de gratificación legal ${TOPE_GRAT.anio}: 4,75 ingresos mínimos al año, ${formatCLP(TOPE_GRAT.anual)} o ${formatCLP(TOPE_GRAT.mensual)} al mes. Calcula el 25% de tu sueldo${TOPE_GRAT.vigenteDesde === '2026-05-01' ? ' y revisa el cambio de 2027' : ''}.`,
    ogDescription: `Gratificación legal ${TOPE_GRAT.anio}: 25% del sueldo con tope de 4,75 IMM (${formatCLP(TOPE_GRAT.mensual)}/mes). Calcula tu monto.`,
  },

  'calculadora-horas-extra': {
    seoTitle: 'Calculadora horas extra: monto total 50%/100%', // 45
    seoDescription:
      'Calcula el monto total en pesos de tus horas extra según sueldo, cantidad de horas y recargo legal del 50% o pactado al 100% (jornada 42 h, DT).', // 144
  },

  'calculadora-valor-hora-trabajo': {
    // 2026-12 (GSC 28d: «a cuanto esta la hora de trabajo en chile» 320 imp, «cuanto vale un
    // dia de trabajo en chile» 115, 0 clics): la pregunta va en el título con el año del IMM.
    seoTitle: `¿Cuánto vale la hora y el día de trabajo en Chile? ${TOPE_GRAT.anio}`, // 55
    seoDescription: `Con el sueldo mínimo, la hora vale ${formatCLP(VALOR_HORA_IMM.valorHora)} y el día ${formatCLP(VALOR_HORA_IMM.valorDia)} (${JORNADA_LEGAL.actual} horas). Ingresa tu sueldo y calcula tu hora, tu día y la hora extra con la fórmula DT.`,
    ogDescription:
      'Calcula el valor de tu hora ordinaria, día trabajado y hora extra con la fórmula oficial de la DT.',
  },

  'calculadora-asignacion-familiar': {
    seoTitle: `Asignación familiar 2026 Chile: hasta ${formatCLP(ASIGNACION_FAMILIAR.tramoA.montoPorCargaCLP)}/carga`,
    seoDescription: `Desde mayo 2026 paga ${formatCLP(ASIGNACION_FAMILIAR.tramoA.montoPorCargaCLP)}, ${formatCLP(ASIGNACION_FAMILIAR.tramoB.montoPorCargaCLP)} o ${formatCLP(ASIGNACION_FAMILIAR.tramoC.montoPorCargaCLP)} por carga según tramo; sobre ${formatCLP(ASIGNACION_FAMILIAR.tramoC.ingresoMaximoCLP)} no hay pago. Calcula tu tramo y monto mensual (Ley 21.830).`,
    ogDescription: `Tramos de asignación familiar 2026 (Ley 21.830): ${formatCLP(ASIGNACION_FAMILIAR.tramoA.montoPorCargaCLP)}, ${formatCLP(ASIGNACION_FAMILIAR.tramoB.montoPorCargaCLP)} o ${formatCLP(ASIGNACION_FAMILIAR.tramoC.montoPorCargaCLP)} por carga reconocida.`,
  },
  'calculadora-aguinaldo': {
    // Ventana diciembre: montos IPS y sector público de la ley vigente, desde constantes.
    seoTitle: 'Aguinaldo de Navidad 2026: monto IPS y sector público', // 53
    seoDescription: `Navidad 2026 IPS: ${formatCLP(AGUINALDO_PENSIONADOS_IPS_2026.navidad_base)} + ${formatCLP(AGUINALDO_PENSIONADOS_IPS_2026.navidad_por_carga)} por carga. Sector público: ${formatCLP(AGUINALDO_2026.navidad)} o ${formatCLP(AGUINALDO_2026.navidad_tramo2)} con la ley vigente, según tu sueldo líquido de noviembre.`, // 138
  },
  // --- TRIBUTARIO Y HONORARIOS ---
  'vacaciones-feriado-legal-chile': {
    // E-004: head term «vacaciones progresivas»
    seoTitle: 'Vacaciones progresivas en Chile: cómo se calculan', // 49
    seoDescription:
      'Feriado progresivo: 1 día extra cada 3 años después de 10 trabajados (art. 68 CT). Ejemplos y diferencia con el feriado legal de 15 días.', // 137
  },

  'calculadora-iva': {
    // Bonus CTR 2026-12 (Bing 28d: «calculadora iva» 3.001 imp, «calcular iva» 2.753,
    // «sacar iva» 270 con CTR 8,9 %): «sacar» y «Chile» al frente.
    seoTitle: 'Calculadora IVA Chile 2027: sacar, agregar o quitar 19%', // 55
    seoDescription: `Calcula el IVA ${IVA_100_NETO.tasaPct}% en Chile gratis: agrega IVA (neto × 1,19), quita IVA (bruto ÷ 1,19) o saca solo el impuesto. Ej: ${formatCLP(100_000)} + IVA = ${formatCLP(IVA_100_NETO.montoConIVA)}.`, // 142
    ogDescription: `Agrega, quita o saca el IVA ${IVA_100_NETO.tasaPct}% de cualquier monto al instante: neto, bruto e IVA, gratis.`,
  },

  'calculadora-boleta-honorarios': {
    // E-028: generado desde RETENCION_HONORARIOS_CALENDARIO y la fecha.
    get seoTitle() {
      return seoBoletaHonorarios().seoTitle;
    },
    get seoDescription() {
      return seoBoletaHonorarios().seoDescription;
    },
    get ogDescription() {
      return seoBoletaHonorarios().ogDescription;
    },
  },

  'calculadora-operacion-renta': {
    seoTitle: 'Operación Renta 2027: estima el impuesto anual',
    seoDescription:
      'Estima el Impuesto Global Complementario por tus ingresos de 2026. La retención sugerida no calcula una devolución ni un saldo a pagar al SII.',
  },

  'calculadora-dias-habiles': {
    seoTitle: 'Días hábiles en Chile: cuenta plazos sin feriados',
    seoDescription:
      'Cuenta días hábiles entre fechas o suma un plazo en Chile. Descuenta feriados nacionales y elige cómputo de lunes a viernes o de lunes a sábado.',
  },

  'calculadora-trabajo-en-feriado': {
    seoTitle: '¿Cuánto pagan por trabajar un feriado en Chile? Calcúlalo', // 57
    seoDescription:
      'Calcula el pago por trabajar un feriado o domingo en Chile según tu jornada. Revisa el valor hora y el descanso compensatorio que corresponda.',
  },

  'calculadora-ppm': {
    seoTitle: 'Calculadora PPM Chile 2026–2027: tasas y F29', // 44
    seoDescription: `Calcula tu PPM mensual y anual en Chile (F29 SII): honorarios ${tasaHonorarios(getRetencionHonorarios(2026))} en 2026 (${tasaHonorarios(getRetencionHonorarios(2027))} en 2027) y tasas referenciales de Primera Categoría.`, // 134
  },

  // --- EMPRESAS Y PYMES ---
  'calculadora-patente-comercial': {
    seoTitle: 'Patente comercial en Chile: cálculo anual y cuotas 2027',
    seoDescription:
      'Calcula tu patente comercial o municipal: 2,5 a 5 por mil del capital propio, mínimo 1 UTM y máximo 8.000 UTM al año. Cuotas de enero y julio.', // 142
  },

  'calculadora-costo-empleado-pyme': {
    seoTitle: 'Costo Empleado PYME 2026: cotización 3,5% y SIS', // 47
    seoDescription:
      'Calcula el costo total de contratar en Chile 2026: sueldo bruto, gratificación, SIS, mutual, cesantía y nueva cotización 3,5%. PYME.', // 134
  },

  'calculadora-propina-legal': {
    seoTitle: 'Propina Legal 10% Chile: calcula el total con boleta', // 52
    seoDescription:
      'Calcula la propina sugerida del 10% en restaurantes y bares de Chile según el Código del Trabajo. Monto voluntario y total a pagar.', // 132
  },

  // --- CONVERSIONES E INDICADORES ECONÓMICOS ---
  // Piloto CTR 2026-12: title estático (sin cifra); la UF del día va en la meta.
  'calculadora-uf-clp': {
    seoTitle: 'Calculadora UF a pesos chilenos y pesos a UF con tabla',
    seoDescription:
      'Convierte UF a pesos chilenos o pesos a UF. Revisa cuánto valen 1, 30, 100 y 2.000 UF con la fecha del dato y consulta la tabla para otros montos.',
    ogDescription: 'Convierte UF a pesos y pesos a UF, con tabla de montos de 1 a 6.500 UF.',
  },

  // Bonus CTR 2026-12 (Bing 28d: «calculadora ipc» 2.860 imp, CTR 0,14 %, pos. 6,1).
  // Antes caía al título genérico «Calculadora de IPC — Calculadora gratuita 2026».
  'calculadora-ipc': {
    seoTitle: 'Calculadora IPC Chile: reajusta montos con datos del INE', // 56
    get seoDescription() {
      return `Reajusta cualquier monto por IPC entre dos meses con la serie oficial del INE. IPC 12 meses a ${IPC_12M.mes}: ${IPC_12M.pct}. Gratis, sin registro y al instante.`;
    },
    ogDescription:
      'Reajusta arriendos, deudas o sueldos por IPC entre dos meses con la serie oficial del INE.',
  },

  'calculadora-utm-clp': {
    seoTitle: 'Valor UTM hoy en Chile: conversor UTM a pesos',
    seoDescription:
      'Consulta el valor de la UTM hoy en Chile (SII) y convierte 1 UTM, 1,5 UTM, 10 UTM o cualquier monto a pesos chilenos y UTA al instante.',
  },

  'calculadora-compras-internacionales': {
    seoTitle: 'Impuesto compras extranjeras: Temu y Shein',
    seoDescription:
      'Calcula IVA 19% y arancel 6% en Temu, AliExpress, Shein o Amazon: cuánto pagas en el checkout (inscritas SII) vs al llegar a Aduanas en Chile.',
  },

  'real-brasileno-a-peso-chileno': {
    // Mismo gate que E-050: sin «hoy» si source=fallback/unknown o observación >3 días hábiles
    get seoTitle() {
      return seoDivisaViaje('BRL').seoTitle;
    },
    get seoDescription() {
      return seoDivisaViaje('BRL').seoDescription;
    },
    get ogDescription() {
      return seoDivisaViaje('BRL').ogDescription;
    },
  },

  'sol-peruano-a-peso-chileno': {
    // Mismo gate que E-050: sin «hoy» si source=fallback/unknown o observación >3 días hábiles
    get seoTitle() {
      return seoDivisaViaje('PEN').seoTitle;
    },
    get seoDescription() {
      return seoDivisaViaje('PEN').seoDescription;
    },
    get ogDescription() {
      return seoDivisaViaje('PEN').ogDescription;
    },
  },

  'peso-colombiano-a-peso-chileno': {
    // Mismo gate que E-050: sin «hoy» si source=fallback/unknown o observación >3 días hábiles
    get seoTitle() {
      return seoDivisaViaje('COP').seoTitle;
    },
    get seoDescription() {
      return seoDivisaViaje('COP').seoDescription;
    },
    get ogDescription() {
      return seoDivisaViaje('COP').ogDescription;
    },
  },

  'peso-mexicano-a-peso-chileno': {
    // Piloto CTR 2026-12: title estático; la tasa sigue en la meta con el
    // mismo gate que E-050 (sin «hoy» si source=fallback/unknown o >3 días hábiles).
    seoTitle: 'Pesos mexicanos a chilenos: conversor de MXN a CLP',
    get seoDescription() {
      return seoDivisaViaje('MXN').seoDescription;
    },
    get ogDescription() {
      return seoDivisaViaje('MXN').ogDescription;
    },
  },

  'boliviano-a-peso-chileno': {
    // Mismo gate que E-050: sin «hoy» si source=fallback/unknown o observación >3 días hábiles
    get seoTitle() {
      return seoDivisaViaje('BOB').seoTitle;
    },
    get seoDescription() {
      return seoDivisaViaje('BOB').seoDescription;
    },
    get ogDescription() {
      return seoDivisaViaje('BOB').ogDescription;
    },
  },

  'peso-argentino-a-chileno': {
    // E-050: meta sin «hoy» si source=fallback o observación >3 días hábiles
    get seoTitle() {
      return seoPesoArgentino().seoTitle;
    },
    get seoDescription() {
      return seoPesoArgentino().seoDescription;
    },
    get ogDescription() {
      return seoPesoArgentino().ogDescription;
    },
  },

  'calculadora-conversor-divisas': {
    seoTitle: 'Dólar a pesos chilenos: valor BCCh y conversor', // 48
    seoDescription:
      'Pasa dólares o euros a pesos chilenos con el tipo de cambio del Banco Central. Bidireccional, con ejemplos de 300 y 1.500 dólares.', // 130
  },

  // --- VIVIENDA Y BIENES RAÍCES ---
  'calculadora-capacidad-credito-hipotecario': {
    seoTitle: '¿Cuánto me prestan para una casa según mi sueldo?',
    seoDescription:
      'Calcula tu crédito hipotecario máximo según tu sueldo: dividendo que cabe en tu renta, monto en UF y pesos, valor de vivienda y pie. Porcentaje editable.',
  },
  'calculadora-credito-hipotecario': {
    seoTitle: 'Crédito Hipotecario 2026: simula dividendo en UF', // 50
    seoDescription:
      'Simula tu dividendo hipotecario en UF y pesos: monto, pie, tasa y plazo. Estima capacidad de pago y costo total. Gratis, no es banco.', // 136
  },

  'calculadora-subsidio-habitacional': {
    seoTitle: 'Subsidio Habitacional 2026: DS49, DS1 y DS19 MINVU', // 50
    seoDescription:
      'Estima subsidio de vivienda MINVU 2026 según tramo, ahorro en UF y valor de la propiedad. Requisitos DS49, DS1 y DS19 actualizados.', // 133
  },

  // Bonus CTR 2026-12 R2 (Bing: «contribuciones 2026» 983 imp, CTR 0,1 %, pos. 7,1):
  // la query con año pide cuánto se paga; la exención es la respuesta para la mayoría.
  'calculadora-contribuciones': {
    seoTitle: 'Contribuciones 2027: calcula cuánto pagas por tu casa', // 53
    seoDescription: `Viviendas con avalúo fiscal bajo ${formatCLP(CONTRIBUCIONES_BIENES_RAICES.exencionHabitacional)} quedan exentas. Sobre eso pagan ${formatPercentage(CONTRIBUCIONES_BIENES_RAICES.tasaHabitacionalBaja, 3)} o ${formatPercentage(CONTRIBUCIONES_BIENES_RAICES.tasaGeneral, 3)} más sobretasa, en 4 cuotas al año. Estima tu cuota aquí.`,
    ogDescription:
      'Exención habitacional, tasas SII y cuota trimestral: estima tus contribuciones 2027.',
  },

  'calculadora-reajuste-arriendo': {
    seoTitle: 'Reajuste de arriendo Chile 2027: calcula por IPC o UF',
    seoDescription:
      'Calcula cuánto sube tu arriendo en Chile con la serie oficial del IPC (INE) o en UF según tu contrato (Ley 18.101 / 21.461). Sin doble reajuste en UF.',
    ogDescription:
      'Calcula el reajuste de tu arriendo en pesos con la serie oficial del IPC (INE) o su equivalencia en UF.',
  },

  'calculadora-gastos-comunes': {
    seoTitle: 'Gastos Comunes 2026: prorrateo por alícuota y depto', // 51
    seoDescription:
      'Calcula y prorratea gastos comunes en condominios según alícuota y fondo de reserva (Ley 21.442). Desglose en pesos por unidad.', // 129
  },

  'calculadora-costo-notaria': {
    seoTitle: 'Costos de notaría en Chile 2027: aranceles y trámites',
    seoDescription:
      'Calcula costos de notaría en Chile 2027: traspaso de auto, finiquito, compraventa de casa y 20 trámites con arancel oficial Decreto 587 y precios.',
    ogDescription:
      'Arancel oficial (Decreto 587) y precios reales de notaría en Chile: traspaso auto, finiquito, casa y más.',
  },

  'calculadora-plusvalia': {
    seoTitle: 'Plusvalía Inmobiliaria 2026: impuesto y exención UF', // 51
    seoDescription:
      'Calcula la ganancia de capital e impuesto SII por venta de inmuebles en Chile. Exención de 8.000 UF y tasa 10% F22. Referencial.', // 129
  },

  // --- VEHÍCULOS Y TRANSPORTE ---
  'calculadora-permiso-circulacion': {
    seoTitle: 'Permiso de Circulación: tasación SII y valor', // 44
    seoDescription:
      'Estima cuánto cuesta el permiso de circulación con la tabla y UTM de referencia 2026 hasta la nómina oficial 2027 del SII. Confirma en tu municipio.', // 148
  },

  'calculadora-multas-transito': {
    seoTitle: 'Multas y Partes en UTM Chile: calcula en pesos y 25%', // 52
    seoDescription:
      'Calcula partes y multas de tránsito en UTM y pesos hoy: leves a gravísimas, TAG, restricción, celular, monto exacto en UTM y 25% pronto pago.', // 142
  },

  'calculadora-costo-tag': {
    seoTitle: 'Calculadora TAG y Pasaste sin TAG 2026',
    seoDescription:
      'Calcula tu gasto mensual en TAG por horario (1x, 2x, 3x), Pago Tardío sin TAG (PTT 2x en pasastesintag.cl) y multa de 1 UTM por día sin regularizar.',
  },
  'calculadora-costo-viaje': {
    // 2026-12 (GSC 28d: «calcular costo viaje en auto ida y vuelta» 186 imp, pos. 8,2).
    // El año sale de los peajes cargados en lib/values/peajes.ts.
    seoTitle: `Costo de viaje en auto ida y vuelta: bencina y peajes ${ANIO_PEAJES_VIAJE}`, // 58
    seoDescription:
      'Calcula cuánto gastas en bencina y peajes, ida y vuelta: Viña, La Serena, Talca, Concepción, Pucón, Puerto Montt y más. Divide el total por pasajero.',
    ogDescription:
      'Bencina y peajes de tu viaje en auto por Chile, ida y vuelta, y cuánto le toca a cada pasajero.',
  },

  'calculadora-credito-automotriz': {
    seoTitle: 'Simulador de crédito automotriz 2027: cuota, pie y CAE',
    seoDescription:
      'Simula la cuota de tu crédito automotriz en Chile: pie %, plazo, tasa nominal, intereses y CAE aproximada. Compara costo total antes de firmar contrato.',
    ogDescription:
      'Simula cuota, intereses, pie y costo total de tu crédito automotriz en Chile antes de cotizar.',
  },

  // --- FAMILIA Y BENEFICIOS SOCIALES ---
  'calculadora-pension-alimenticia': {
    seoTitle: `Pensión alimenticia Chile 2026: piso legal y límite ${PENSION_ALIMENTOS.limite_general_ingreso}%`,
    seoDescription: `Consulta el piso legal de pensión de alimentos en Chile (${PENSION_ALIMENTOS.minimo_imm_un_hijo}% o ${PENSION_ALIMENTOS.minimo_imm_dos_o_mas_por_hijo}% del IMM de ${IMM_MAYO_2026}) y el límite general del ${PENSION_ALIMENTOS.limite_general_ingreso}% de ingresos según la Ley 14.908.`,
    ogDescription: `Piso legal de pensión de alimentos (${PENSION_ALIMENTOS.minimo_imm_un_hijo}% o ${PENSION_ALIMENTOS.minimo_imm_dos_o_mas_por_hijo}% del IMM) y límite general del ${PENSION_ALIMENTOS.limite_general_ingreso}% (Ley 14.908).`,
  },

  'calculadora-subsidio-agua': {
    seoTitle: 'Subsidio de Agua 2026: descuento municipal en boleta', // 52
    seoDescription:
      'Estima tu subsidio de agua potable 2026 según RSH y porcentaje de descuento municipal (25% a 100%). Ahorro en pesos en tu boleta.', // 131
  },

  // --- PENSIONES Y PREVISIÓN ---
  'calculadora-simulador-apv': {
    seoTitle: 'Simulador APV 2026: compara Régimen A vs Régimen B', // 50
    seoDescription:
      'Simula tu Ahorro Previsional Voluntario 2026: bonificación fiscal 15% (Régimen A) vs rebaja de impuestos (Régimen B). Ahorro real.', // 132
  },

  'calculadora-pgu': {
    seoTitle: `PGU 2026: ${formatCLP(PGU_2026.montoMaximo65a81CLP)} a ${formatCLP(PGU_2026.montoMaximo82MasCLP)} | Requisitos`, // 42
    seoDescription: `Estima tu PGU 2026: monto base ${formatCLP(PGU_2026.montoMaximo65a81CLP)} y máximo ${formatCLP(PGU_2026.montoMaximo82MasCLP)} según edad (Ley 21.735), tramos de pensión base y requisitos IPS/ChileAtiende.`, // 136
  },

  'calculadora-cotizacion-independientes': {
    seoTitle: 'Cotización Independientes 2026: total vs parcial', // 49
    seoDescription:
      'Calcula tus cotizaciones obligatorias en la Operación Renta 2026: AFP, salud, SIS y seguro de accidentes. Cobertura total o parcial.', // 134
  },

  // --- EDUCACIÓN ---
  'calculadora-credito-cae': {
    seoTitle: 'Simulador CAE 2027: cuota UF, 10% y prepago', // 43
    seoDescription:
      'Simula tu CAE en UF + 2%: futuro estudiante, deuda vigente con amortización, rebaja al 10% de renta (Ley 20.634), prepago y aviso TGR.', // 135
  },

  // --- HOGAR Y SERVICIOS ---
  'calculadora-fechas': {
    seoTitle: 'Calculadora de días entre fechas: suma, resta y meses',
    seoDescription:
      'Cuenta días corridos entre dos fechas, semanas, lunes a viernes y meses calendario reales, o suma y resta días a cualquier fecha. Gratis y sin registro.',
    ogDescription:
      'Cuenta días entre dos fechas, semanas y meses calendario o proyecta una fecha al instante.',
  },

  'calculadora-horas': {
    seoTitle: 'Calcula tus horas trabajadas con colación y turno nocturno', // 58
    seoDescription:
      'Calcula horas trabajadas entre entrada y salida, descuenta la colación y resuelve turnos nocturnos que cruzan medianoche. También suma horas y minutos.', // 151
    ogDescription: 'Ingresa entrada, salida y colación: obtén las horas trabajadas, incluso en turnos de noche.',
  },

  'calculadora-porcentaje': {
    seoTitle: 'Calculadora de porcentaje: descuentos y aumentos en Chile',
    seoDescription:
      'Calcula el porcentaje de un monto en pesos chilenos, el precio final con descuento o aumento y la variación entre dos precios. Incluye ejemplos.',
    ogDescription: 'Calcula porcentajes, ahorro y precio final en pesos chilenos.',
  },

  'calculadora-cuenta-luz': {
    seoTitle: 'Calculadora de cuenta de luz en Chile: de kWh a pesos',
    seoDescription:
      'Calcula tu cuenta de luz en Chile: pasa tus kWh a pesos con la tarifa BT1 de tu región, antes y después de enero de 2027, con cargo fijo e IVA.',
    ogDescription: 'De kWh a pesos: estima tu cuenta de luz por región, con cargo fijo e IVA.',
  },

  'calculadora-intereses-mora': {
    seoTitle: 'Intereses por Mora 2026: calcula recargo de deudas', // 50
    seoDescription:
      'Estima intereses por mora de sueldos impagos, deudas comerciales o multas en Chile según tasa máxima convencional y días de atraso.', // 134
  },

  // --- BLOG ASOCIADO A CAE (MANTENER) ---
  'embargos-cae-tgr-2026-cuentas-bienes-raices': {
    seoTitle: 'Embargos CAE 2026: TGR, cuentas y bienes raíces', // 52
    seoDescription:
      'Cómo la TGR cobró deudas CAE morosas en 2026: cuentas, inmuebles, convenios y tramo >$5 millones. Fuentes oficiales.', // 128
  },

  // ══════════════════════════════════════════════════════════════════════════
  // BLOG (ya rankean o tienen imp sin clic)
  // ══════════════════════════════════════════════════════════════════════════

  'comparativa-comisiones-afp-2026': {
    seoTitle: 'AFP más barata 2026: Uno 0,46% y tabla de las 7', // 46
    seoDescription:
      'AFP Uno cobra 0,46% y ProVida 1,45% en 2026. Compara las 7 comisiones y calcula cuánto pierdes al año en la AFP equivocada. Dato oficial SP.', // 140
  },

  'subsidios-minvu-2026-guia': {
    seoTitle: 'Subsidio MINVU 2026: ¿cuál me corresponde? Simula aquí', // 51
    seoDescription:
      'Descubre qué subsidio de vivienda te corresponde en 2026 según tu ahorro y RSH. DS49, DS1 y DS19 desde 10 UF de ahorro. Simula gratis.', // 140
  },

  'reajuste-arriendo-uf-2026': {
    seoTitle: 'Reajuste de Arriendo 2026: ¿cuánto puede subir según UF', // 52
    seoDescription:
      '¿Te subieron el arriendo? Calcula el reajuste 2026 por UF o IPC según tu contrato y verifica cuánto te corresponde pagar realmente. Con ejemplo.', // 144
  },

  // Bonus CTR 2026-12 (Bing: página 5.145 imp, CTR 0,64 %; «uf» 1.903 imp y «uf chile» 342
  // con CTR ≈ 0 %). Antes: «Todo sobre la UF en Chile: qué es y cómo se usa».
  'todo-sobre-uf-chile': {
    seoTitle: 'UF en Chile: qué es, cómo se reajusta y cómo pasarla a pesos', // 60
    seoDescription:
      'La UF es una unidad de cuenta reajustable por IPC que el Banco Central publica a diario. Qué es, cómo se calcula, para qué se usa y conversor UF a pesos.', // 153
    ogDescription: 'Qué es la UF, cómo se reajusta por IPC y cómo convertirla a pesos chilenos al instante.',
  },

  'tope-imponible-2026': {
    seoTitle: 'Tope Imponible 2026: 90 UF en AFP y Salud, calcula', // 51
    seoDescription:
      'El tope imponible 2026 es 90 UF (no 89,9) desde febrero, y 135,2 UF en cesantía. Mira cuánto cotizas si tu sueldo supera el tope, con ejemplo.', // 142
  },

  'cae-renegociacion-condonacion-2026': {
    seoTitle: 'CAE 2026: cuota, renegociación y condonación', // 46
    seoDescription:
      'Cómo funciona el CAE en 2026: tasa 2%, plazos, condonación a 20 años y opciones si no puedes pagar. Simula tu cuota gratis.', // 130
  },

  'permiso-circulacion-segunda-cuota-agosto-2026': {
    seoTitle: 'Permiso de circulación 2ª cuota 2026: hasta el 31 de agosto', // 58
    seoDescription:
      'Segunda cuota del permiso de circulación 2026: del 1 al 31 de agosto. Requisitos, multas por atraso y cómo estimar el valor. ChileAtiende.', // 142
  },

  // Bonus CTR 2026-12 R2 (GSC 28d: «calendario revision tecnica 2026» 132 imp,
  // CTR 0,76 %, pos. 4,4): la query empieza por «calendario», el title también.
  // W19 (2026-12-20): sin cambiar el slug, el title cubre 2026 y 2027.
  'revision-tecnica-chile-2026-calendario-patente': {
    seoTitle: 'Calendario revisión técnica 2026–2027 por dígito de patente', // 59
    seoDescription:
      'Busca el último dígito de tu patente y mira el mes que te toca la revisión técnica 2026. Calendario completo y qué hacer si se te pasó la fecha.', // 144
  },

  'revision-tecnica-chile-2027-calendario-patente': {
    seoTitle: 'Revisión técnica 2027: calendario por dígito de patente',
    seoDescription:
      'Busca el último dígito de tu patente y mira el mes que te toca la revisión técnica en 2027. Calendario completo, mes de adelanto y consulta gratis.',
  },

  'cotizacion-empleador-3-5-agosto-2026-costo-pyme': {
    seoTitle: 'Cotización empleador 3,5% agosto 2026: costo empresa Chile', // 58
    seoDescription:
      'Desde agosto 2026 la cotización del empleador sube a 3,5% (Ley 21.735). Ejemplos en CLP y cómo estimar el costo PYME. No se descuenta al trabajador.', // 150
  },

  // --- #7 sprint: pico búsquedas 10–18 sep; indexar con anticipación ---
  'aguinaldo-fiestas-patrias-2026-pensionados-sector-publico': {
    seoTitle: 'Aguinaldo Fiestas Patrias 2026: IPS y sector público', // 54
    seoDescription:
      'Montos 2026: pensionados IPS $25.280 + $12.969/carga; sector público $91.682 o $63.645. Fechas, tramos y fuentes ChileAtiende / Ley 21.806.', // 145
  },

  // --- #2 P1: jornada 42 h desde 26-04-2026 ---
  'horas-extra-jornada-42-horas-chile-2026': {
    seoTitle: 'Ley 40 y 42 horas: normativa de horas extra', // 43
    seoDescription:
      'Normativa Ley 21.561 (44, 42 y 40 horas): tope de 2 horas diarias, pacto escrito, compensación por feriado y qué entra en la base según la DT.', // 142
  },

  // --- Nuevos artículos 2026-09-23 ---
  'contribuciones-cuarta-cuota-noviembre-2026': {
    seoTitle: 'Contribuciones: cuarta cuota vence 30 de noviembre 2026', // 57
    seoDescription:
      'La cuarta cuota de contribuciones 2026 vence el lunes 30 de noviembre. Exención $61.711.570, tasas 0,893% y 1,042%, ejemplos y canales TGR.', // 140
  },
  'feriado-irrenunciable-25-diciembre-2026': {
    seoTitle: 'Feriado irrenunciable 25 de diciembre 2026: quién trabaja', // 57
    seoDescription:
      'El viernes 25 de diciembre de 2026 el comercio cierra (Ley 19.973). Excepciones, multas, salida a las 20:00 el 24 y descanso compensatorio.', // 139
  },
  'feriado-irrenunciable-1-enero-2027': {
    seoTitle: 'Feriado irrenunciable 1 de enero 2027: quién trabaja', // 55
    seoDescription:
      'El viernes 1 de enero de 2027 el comercio cierra (Ley 19.973). Excepciones, multas, salida a las 20:00 el 31 y descanso compensatorio.', // 139
  },
  'gratificacion-fin-de-ano-2026': {
    seoTitle: 'Gratificación fin de año 2026: 25% y tope de 4,75 IMM', // 53
    seoDescription:
      'Gratificación legal 2026: 25% de lo devengado con tope anual de $2.629.377 (4,75 IMM de $553.553). Anticipos, reliquidación y ejemplo con sueldo mínimo.', // 152
  },
  'boleta-honorarios-retencion-15-25-2026': {
    seoTitle: `Boleta de honorarios 2027: retención ${tasaHonorarios(getRetencionHonorarios(2027))} y alza a ${tasaHonorarios(getRetencionHonorarios(2028))}`, // 56
    seoDescription: `Desde enero de 2027 la retención de honorarios es ${tasaHonorarios(getRetencionHonorarios(2027))}; llega a ${tasaHonorarios(getRetencionHonorarios(2028))} en 2028 (Ley 21.133). Cuánto cambia tu líquido y cuánto bruto emitir.`, // 140
  },
  'aguinaldo-navidad-2026-sector-publico': {
    seoTitle: 'Aguinaldo Navidad 2026 sector público: monto y requisitos', // 57
    seoDescription:
      'Ley 21.724 vigente: $71.206 con líquida de noviembre hasta $1.060.493 y $37.666 sobre ese monto. Tope $3.511.800 y qué cambia con el reajuste 2026.', // 147
  },
  'aguinaldo-navidad-pensionados-2026': {
    seoTitle: 'Aguinaldo Navidad 2026: pensionados IPS y sector público', // 56
    seoDescription:
      'Pensionados IPS: $29.055 + $16.415 por carga (Ley 21.806). Sector público: $71.206 o $37.666 según el texto vigente. Bono de vacaciones, con fuente.', // 149
  },
  'patente-comercial-2027-calcular': {
    seoTitle: 'Patente comercial 2027: cálculo, cuota de enero y topes', // 55
    seoDescription:
      'Cómo se calcula la patente comercial: 2,5 a 5 por mil del capital propio (mínimo 1 UTM, máximo 8.000 UTM). La cuota de enero 2027 se reajusta por IPC.', // 143
  },

  // --- #3 P1: IMM mayo 2026 ---
  'sueldo-minimo-2026-calcular-liquido': {
    // Bonus CTR 2026-12 (Bing 28d: «sueldo mínimo chile 2026» 4.605 imp, CTR 0,26 %,
    // pos. 3,2; «sueldo minimo en chile» 1.986): «Chile» y bruto + líquido en el title.
    seoTitle: `Sueldo mínimo Chile 2026: ${IMM_MAYO_2026} bruto y ${LIQ_IMM_HABITAT} líquido`,
    seoDescription: `Sueldo mínimo Chile 2026: ${IMM_MAYO_2026} bruto desde mayo (Ley 21.830). Líquido con Fonasa: ${LIQ_IMM_PROVIDA}–${LIQ_IMM_UNO} según AFP. Calcula el tuyo y el reajuste 2027.`,
    ogDescription: `Sueldo mínimo 2026: ${IMM_MAYO_2026} bruto (Ley 21.830). Mira cuánto te queda líquido según tu AFP.`,
  },

  // --- #6 P1: finiquito × IMM ---
  'finiquito-2026-ejemplo-sueldo-minimo': {
    seoTitle: 'Finiquito 2026 con sueldo mínimo $553.553: ejemplos', // 54
    seoDescription:
      'Finiquito con IMM $553.553: despido vs renuncia, indemnización, aviso y vacaciones. Plazo 10 días hábiles. DT y Código del Trabajo.', // 140
  },

  // --- Hub cesantía + Seguro de Cesantía AFC ---
  'seguro-cesantia-finiquito-2026-afc': {
    seoTitle: 'Finiquito y AFC 2026: cuánto pueden descontar', // 45
    seoDescription:
      'Despido por necesidades de la empresa: pueden descontar de la indemnización el aporte del empleador a tu cuenta AFC, no lo que tú cotizaste. Cómo revisarlo.', // 156
  },
  // E-021 (brief 2026-10-29). Única fuente del title/meta: se borran seoTitle/seoDescription de articles.ts.
  'como-cobrar-seguro-cesantia-afc-2026': {
    // Bonus CTR 2026-12 (Bing 28d: «afc seguro cesantía» 619 imp, CTR 0 %, pos. 8): «AFC» al frente.
    seoTitle: 'Cobrar seguro de cesantía AFC 2026: pasos y cuándo pagan', // 56
    seoDescription:
      'Pide el seguro en AFC desde el día siguiente al término. Si lo pides antes del día 30, el 1.er pago llega el jueves siguiente a ese día. Pasos y saldo.', // 151
    ogDescription:
      'Pide el seguro de cesantía en AFC desde el día siguiente al despido. Pasos, plazos y primer pago.',
  },
  // Brief "qué hacer si te despiden" (2026-10-29): title y meta hacia esa intención.
  'checklist-despues-despido-chile-2026': {
    seoTitle: 'Qué hacer si te despiden en Chile 2026: checklist y plazos', // 58
    seoDescription:
      'Qué hacer si te despiden: el finiquito se paga en 10 días hábiles, pide el seguro de cesantía en la AFC, activa la BNE y busca trabajo. Checklist 2026.', // 151
  },
  // Nota: hub /cesantia usa buildPageMetadata en page.tsx (title/desc allí).

  // ══════════════════════════════════════════════════════════════════════════
  // CALCULADORAS NUEVAS Q4 2026 — COBERTURA CTR COMPLETA
  // GSC 2026-10-08: demandas "sueldo part time 30 horas", "factor hora extra
  // 42 horas", "tope imponible" → cifra o factor exacto primero (mobile Chile).
  // ══════════════════════════════════════════════════════════════════════════

  // --- SUELDO Y JORNADA ---
  'calculadora-sueldo-part-time': {
    // 2026-12: con las cifras en el title la página siguió bajo 1 % de CTR en pos. 4–6
    // (GSC 28d, 281 + 277 + 244 imp y 2 clics). Las cifras quedan en la descripción y el
    // title ofrece calcular la jornada propia. El año sale del ingreso mínimo vigente.
    get seoTitle() {
      const anio = getIngresoMinimoVigente().vigente_desde.slice(0, 4);
      return `Sueldo part time en Chile ${anio}: calcula 20, 30 o tus horas`; // 58
    },
    get seoDescription() {
      const imm = getIngresoMinimoVigente();
      const anio = imm.vigente_desde.slice(0, 4);
      const pt20 = calculateSueldoPartTime({ horasSemanales: 20 }).minimoLegal;
      const pt30 = calculateSueldoPartTime({ horasSemanales: 30 }).minimoLegal;
      return `¿Cuánto gana un part time en Chile ${anio}? Mínimo legal: 20 h ${formatCLP(pt20)} y 30 h ${formatCLP(pt30)} (base ${formatCLP(imm.mensual)} / ${JORNADA_LEGAL.actual} h). Calcula tus horas.`;
    },
    get ogDescription() {
      const anio = getIngresoMinimoVigente().vigente_desde.slice(0, 4);
      const pt20 = calculateSueldoPartTime({ horasSemanales: 20 }).minimoLegal;
      const pt30 = calculateSueldoPartTime({ horasSemanales: 30 }).minimoLegal;
      return `Mínimo legal part time ${anio}: 20 h ${formatCLP(pt20)} y 30 h ${formatCLP(pt30)}. Calcula tu sueldo por horas.`;
    },
  },

  'calculadora-factor-hora-extra': {
    seoTitle: 'Factor hora extra 40, 42, 44 y 45 h: tabla DT', // 45
    seoDescription:
      'Tabla oficial DT de factores y divisores para jornada de 40, 42, 44 y 45 horas (42 h = sueldo × 0,0083333 con recargo 50%). Calcula tu factor exacto.', // 149
  },

  // GSC/autocomplete 2026-10-08: "calculadora sueldo nana", "cuánto gana una nana";
  // competidores muestran montos 2025 → cifra 2026 primero.
  'calculadora-sueldo-casa-particular': {
    seoTitle: 'Sueldo Nana 2026: mínimo $553.553, líquido y cotizaciones',
    seoDescription:
      '¿Cuánto gana una nana? Mínimo $553.553 puertas adentro o afuera con jornada completa; proporcional con 30 h o menos. Calcula líquido y costo empleador.',
  },

  // --- BENEFICIOS Y SEGURIDAD SOCIAL ---
  // E-022 (brief 2026-10-29): "simulador seguro de cesantía". No cambia name ni H1.
  'calculadora-seguro-cesantia': {
    // Bonus CTR 2026-12 (GSC 28d: «simular seguro de cesantia» 208 imp, pos. 9,1, CTR 1,4 %;
    // «simulador afc» / «simular afc» 74 imp): «AFC» y año en el title.
    seoTitle: 'Simulador seguro de cesantía AFC 2027: primer giro 70%', // 54
    seoDescription: `Simula tu seguro de cesantía AFC: primer giro hasta 70% indefinido (${formatCLP(FCS_PRIMER_GIRO.minimos[0])}–${formatCLP(FCS_PRIMER_GIRO.maximos[0])} FCS) o 60% plazo fijo en Fondo Solidario.`,
    ogDescription:
      'Simula cuánto te paga el seguro de cesantía AFC mes a mes: cuenta individual y Fondo Solidario.',
  },

  // E-020 (brief 2026-10-29): "si me dan 5/7/10 días de licencia cuántos me pagan".
  'calculadora-prenatal-postnatal': {
    seoTitle: 'Calculadora prenatal y postnatal: fechas y subsidio',
    seoDescription:
      'Calcula las fechas de tu prenatal, postnatal y postnatal parental. Estima el monto del subsidio maternal en pesos según las reglas de la SUSESO.',
  },
  'calculadora-licencia-medica': {
    seoTitle: 'Licencia médica en Chile 2027: ¿cuántos días me pagan?',
    seoDescription: `En una licencia común aislada de 5 días te pagan ${LICENCIA_5_PAGADOS}; de 7 días, ${LICENCIA_7_PAGADOS}. Desde 11 días se paga desde el primer día. Estima tu subsidio en pesos chilenos.`,
    ogDescription: 'Calcula cuántos días de licencia común te pagan y estima el subsidio en Chile.',
  },

  'calculadora-aporte-familiar-permanente': {
    seoTitle: 'Aporte Familiar Permanente 2026: $66.834 por carga',
    seoDescription:
      'El Aporte Familiar Permanente (ex Bono Marzo) paga $66.834 por cada carga familiar acreditada al 31 de diciembre. Revisa requisitos y estima tu monto. IPS.',
  },

  'calculadora-subsidio-familiar-suf': {
    seoTitle: 'Subsidio Familiar (SUF) 2026: $22.601 por causante',
    seoDescription:
      'El SUF paga $22.601 por cada causante acreditado y $45.202 si tiene discapacidad, según el tramo de ingresos del hogar. Requisitos y simulación. IPS.',
  },

  'calculadora-subsidio-electrico': {
    seoTitle: 'Subsidio Eléctrico 2026–2027: tramos y descuento',
    seoDescription:
      'Simula el Subsidio Eléctrico: tramos vigentes 2026 ($17.346 a $31.224), requisitos RSH 40% y estado oficial de convocatorias 2027 en Chile.',
  },

  'calculadora-bono-30-mil-por-hijo': {
    seoTitle: 'Bono $30.000 por Hijo 2026: requisitos y pago',
    seoDescription:
      'Revisa si te corresponde el Bono de $30.000 por hijo (Ley 21.840): pago automático vía IPS para hogares en el Registro Social de Hogares. Simula tu caso.',
  },

  'calculadora-bono-bodas-oro': {
    seoTitle: 'Bono Bodas de Oro 2026: $482.295 por 50 años',
    seoDescription:
      'El bono por 50 años de matrimonio paga $482.295 en total ($241.147 por cónyuge), con 80% en el Registro Social de Hogares. Requisitos y simulación.',
  },

  'calculadora-asignacion-por-muerte': {
    seoTitle: 'Asignación por Muerte 2026: cuota mortuoria 15 UF',
    seoDescription:
      'La asignación por muerte reembolsa gastos funerarios hasta $1.070.445 (3 IMM) y la cuota mortuoria cubre 15 UF del funeral. Requisitos y solicitud IPS.',
  },

  'calculadora-subsidio-arriendo': {
    seoTitle: 'Subsidio de arriendo 2027: monto, requisitos y fechas', // 53
    seoDescription:
      'Hasta 4,2 UF al mes (4,9 UF en RM y zonas extremas), 170 UF en total. El MINVU aún no publica el llamado 2027: calcula tu aporte con las reglas de 2026.', // 153
    ogDescription:
      'Calcula tu subsidio de arriendo con las reglas del último llamado y revisa los requisitos para 2027.',
  },

  'calculadora-tope-imponible-90-uf': {
    seoTitle: 'Tope Imponible 2026–2027: 90 UF AFP y salud',
    seoDescription:
      'Calcula tu base topada con el tope imponible vigente (90 UF AFP/salud y 135,2 UF cesantía) y revisa cuándo la SP publica el ajuste 2027.',
  },

  // Bonus CTR 2026-12 (Bing: página 2.414 imp, CTR 0,54 %; «promedio de notas» 386 imp,
  // GSC «calcular promedio de notas» 165 imp, pos. 9,4). Antes: título genérico.
  // W02 (2026-12-20): la intención dominante es «qué nota necesito para el 4,0».
  'calculadora-promedio-notas': {
    seoTitle: 'Promedio de notas en Chile: simple o con porcentajes',
    seoDescription:
      'Calcula tu promedio de notas de 1,0 a 7,0 con o sin porcentajes. Compara el promedio simple con el ponderado y averigua qué nota te falta para el 4,0.',
    ogDescription: 'Promedio simple o ponderado de 1,0 a 7,0 y la nota que te falta para el 4,0.',
  },

  // Bonus CTR 2026-12 (Bing 28d: «rut verificador» 518 imp, CTR 0,39 %, pos. 6,1).
  'validador-rut': {
    seoTitle: 'Validar RUT y calcular dígito verificador (módulo 11)', // 53
    seoDescription:
      'Ingresa un RUT con o sin puntos y comprueba al instante si es válido o calcula su dígito verificador con el algoritmo módulo 11. Gratis y sin registro.', // 151
    ogDescription: 'Valida un RUT chileno o calcula su dígito verificador al instante con el módulo 11.',
  },

  'calculadora-escala-notas': {
    seoTitle: 'Generar escala de notas al 60%: puntaje a nota',
    seoDescription:
      'Genera tu escala de notas del 60% (o cualquier exigencia) de 1,0 a 7,0 en Chile: convierte puntaje a nota y calcula el mínimo para el 4,0.',
  },

  'calculadora-becas-gratuidad': {
    seoTitle: 'Becas y Gratuidad 2027: ¿a qué beneficios optas?',
    seoDescription:
      'Estima tu gratuidad y becas de arancel 2027 según nivel socioeconómico, carrera, institución, puntaje PAES y NEM. Postulación vía FUAS.',
  },

  // --- CONSUMO, AUTOS, VIVIENDA Y VIDA DIARIA (OLA CONSUMO) ---
  'calculadora-descuentos': {
    seoTitle: 'Calculadora descuentos, 2x1, 3x2 y PPUM',
    seoDescription:
      'Calcula descuentos sucesivos, 2x1, 3x2, segunda unidad al 50% y compara precio por kilo o litro (PPUM) en supermercados y CyberDay Chile.',
  },
  'calculadora-cuotas-tarjeta-credito': {
    seoTitle: 'Cuotas tarjeta de crédito: cuota, CTC y CAE',
    seoDescription:
      'Calcula cuota mensual, intereses, Impuesto de Timbres (DL 3.475), Costo Total del Crédito (CTC) y CAE aproximada de tus compras en cuotas en Chile.',
  },
  'calculadora-transferencia-auto-usado': {
    seoTitle: 'Transferencia auto usado 2027: 1,5% y costo',
    seoDescription:
      'Calcula el impuesto de transferencia 1,5% (DL 3.063), inscripción $39.240 y declaración consensual $9.610 (D.E. 690/2026) o notaría en Chile.',
  },
  'calculadora-costo-mensual-auto': {
    seoTitle: 'Costo mensual de mantener un auto en Chile',
    seoDescription:
      'Calcula cuánto gastas al mes y al año en mantener un auto en Chile: bencina, TAG, seguro, permiso de circulación, SOAP, revisión técnica y mantenciones.',
  },
  'calculadora-arrendar-vs-comprar': {
    seoTitle: 'Arrendar vs Comprar casa en Chile (en UF)',
    seoDescription:
      'Compara arrendar vs comprar vivienda en Chile en UF: dividendo hipotecario, pie, gastos operacionales, contribuciones y punto de equilibrio en años.',
  },
  'calculadora-nota-para-aprobar': {
    seoTitle: 'Qué nota necesito en el examen para aprobar con 4,0',
    seoDescription:
      'Calcula qué nota necesitas en el examen final para aprobar con 4,0 o subir a 5,0, 5,5 o 6,0 en escala chilena 1,0 a 7,0 (con o sin redondeo 3,95 a 4,0).',
    ogDescription:
      'Calcula la nota mínima en el examen final para aprobar con 4,0 en escala chilena de 1,0 a 7,0.',
  },
  'calculadora-asado-chileno': {
    seoTitle: 'Calculadora de asado chileno: carne y carbón',
    seoDescription:
      'Calcula kilos de carne con y sin hueso, choripanes, pan, bolsas de carbón y cuota por adulto para tu asado en Chile según asistentes y apetito.',
  },
  'calculadora-dividir-cuenta': {
    seoTitle: 'Dividir la cuenta y propina 10% en Chile',
    seoDescription:
      'Divide la cuenta entre amigos con propina sugerida del 10% (Ley 20.918, voluntaria), gastos extra, descuentos y redondeo práctico en pesos chilenos.',
  },

  // ══════════════════════════════════════════════════════════════════════════
  // GUÍAS PILLAR
  // ══════════════════════════════════════════════════════════════════════════

  'licencia-medica-chile': {
    seoTitle: 'Licencia médica en Chile: quién paga, plazos y cómo cobrar', // 58
    seoDescription:
      'Quién paga tu licencia (Compin, Caja o Isapre), desde qué día, plazos para entregarla, cuándo pagan y cómo reclamar si la rechazan. SUSESO y DT.', // 144
  },
  // Bonus CTR 2026-12 R2 (Bing: «liquidaciones 2026» 736 imp, 0 clics): la guía
  // responde cómo leer la liquidación; «liquidación de sueldo» primero en el title.
  'sueldo-liquido-chile': {
    seoTitle: 'Liquidación de sueldo en Chile: total haberes y descuentos', // 58
    seoDescription:
      'Cómo leer tu liquidación: qué es el total haberes y en qué se diferencia del sueldo bruto, el imponible y el líquido. AFP, salud y cesantía con ejemplos.', // 153
    ogDescription:
      'Total haberes, bruto, imponible y líquido: cómo leer tu liquidación de sueldo en Chile.',
  },

  'afp-mas-barata-comisiones-chile': {
    seoTitle: 'Cómo cambiarse de AFP paso a paso en Chile', // 42 (+ | CalculaChile = 57)
    seoDescription:
      'Paso a paso para cambiarte de AFP en Chile: orden de traspaso irrevocable, plazos de 30 días, regla de 24 meses y cómo comparar comisiones. Fuente: SP.', // 151
  },

  'finiquito-laboral-chile': {
    seoTitle: 'Cómo calcular el finiquito en Chile 2026: ejemplos en $', // 55
    seoDescription:
      'Paso a paso: indemnización de 30 días por año (tope 11 años y 90 UF), vacaciones proporcionales y aviso previo. Ejemplos por causal y calculadora gratis.', // 153
  },

  'iva-boleta-honorarios-chile': {
    seoTitle: 'IVA y Boleta de Honorarios Chile 2026: guía SII', // 48
    seoDescription: `IVA 19% y boleta de honorarios con retención ${tasaHonorarios(getRetencionHonorarios())} según año de emisión. Ejemplos y calculadoras gratis. Bases SII y Ley 21.133.`, // 124
  },

  'uf-utm-indicadores-chile': {
    seoTitle: 'UF y UTM Chile 2026: qué son y cómo convertir', // 46
    seoDescription:
      'Guía de UF, UTM e IPC en Chile 2026: para qué se usan y cómo pasar a pesos. Conversores gratis con valor del día.', // 122
  },
  'vehiculos-chile-permiso-multas': {
    seoTitle: 'Vehículos en Chile 2026: permiso, multas y TAG', // 46
    seoDescription:
      'Guía verificada 2026 de permiso de circulación, SOAP, revisión técnica, multas, TAG, peajes y compra de un vehículo usado en Chile.',
  },
  'hogar-servicios-basicos-chile': {
    // GSC 28 días al 20-12-2026: «cuales son los servicios basicos en chile» (pos. 4,6 sin
    // clics) y «cuanto cuesta el agua en chile al mes»: el título responde ambas.
    seoTitle: 'Servicios básicos en Chile 2027: cuáles son y cuánto cuestan',
    seoDescription:
      'Una casa en Santiago paga cerca de $100.000 al mes de luz, agua y gas. Valores por región y ciudad, subsidios y si los gastos comunes incluyen agua y luz.',
    ogDescription:
      'Cuánto se paga al mes de luz, agua y gas en Chile, por región y ciudad, y qué subsidios existen.',
  },
  'semana-santa-2027-chile': {
    seoTitle: 'Semana Santa 2027 en Chile: fechas, feriados y comercio',
    seoDescription:
      'Viernes Santo 26 y Sábado Santo 27 de marzo de 2027 son feriados en Chile. Pascua cae el domingo 28. ¿Abren los supermercados y cuántos días libres hay?',
    ogDescription: 'Semana Santa en Chile, del 26 al 28 de marzo de 2027. Feriados, turnos y apertura del comercio.',
  },

  // E-027: guía nueva /guias/feriados-chile-2027 (H1 = guia.title).
  'feriados-chile-2027': {
    // Bonus CTR 2026-12 (Bing 28d: «feriados chile 2027» 2.154 imp CTR 0,37 %, «calendario
    // 2027 chile» 1.522, «feriados 2027» 1.411, «calendario 2027 chile con feriados» 1.072).
    seoTitle: 'Feriados Chile 2027: calendario y fines de semana largos', // 56
    seoDescription:
      'Calendario 2027 Chile con feriados: fechas, día de la semana, fines de semana largos e irrenunciables (1 ene, 1 may, 18-19 sep y 25 dic). Planifica aquí.', // 153
    ogDescription:
      'Los feriados 2027 de Chile, fines de semana largos e irrenunciables en un solo calendario.',
  },
  // Bonus CTR 2026-12 R2 (Bing: «admisión escolar 2027» 958 imp, «postulación colegios
  // 2027» 358, «sae 2027» 332, «sistema de admisión escolar 2027» 274 — varias con CTR 0 %):
  // en diciembre la intención viva es la matrícula; fechas de la propia guía (REX 1210).
  'admision-escolar-2027-sae': {
    seoTitle: 'Admisión escolar 2027 SAE: matrícula 9 al 22 de diciembre', // 57
    seoDescription:
      'Resultados, listas de espera y matrícula SAE 2027: la matrícula va del 9 al 22 de diciembre (hasta el 29 en Aysén y Magallanes). Qué hacer si no quedaste.', // 154
    ogDescription:
      'Matrícula SAE 2027: del 9 al 22 de diciembre. Resultados, listas de espera y qué hacer.',
  },

  // Bonus CTR 2026-12 R2 (Bing: «festival de viña 2027» 354 imp, 0 clics, pos. 7,1):
  // fechas y artistas confirmados de la parrilla oficial ya publicada en la guía.
  'festival-vina-2027': {
    seoTitle: 'Festival de Viña 2027: parrilla día por día (22–27 feb)', // 55
    seoDescription:
      'Del 22 al 27 de febrero en la Quinta Vergara: Laura Pausini, Reik, La Ley, Pablo Alborán, Arcángel y más. Parrilla oficial día por día y datos del viaje.', // 153
    ogDescription:
      '22 al 27 de febrero en la Quinta Vergara: parrilla oficial día por día.',
  },

  'preparacion-operacion-renta-2027-checklist': {
    seoTitle: 'Operación Renta 2027: checklist y documentos para el SII',
    seoDescription:
      'Prepara tu Operación Renta 2027 por ingresos de 2026: documentos, retenciones y declaraciones juradas. Fechas de F22 y devolución aún pendientes.',
  },
  // Bonus CTR 2026-12 R2 (Bing: «previred pago» 314 imp, 0 clics, pos. 9):
  // query navegacional — «Previred» y «pago» al frente; upside limitado por posición.
  'como-pagar-cotizaciones-previred': {
    seoTitle: 'Previred: pago de cotizaciones paso a paso y plazos', // 51
    seoDescription:
      'Cómo pagar cotizaciones en Previred: empresas, independientes y casa particular. Plazo hasta el día 10, o 13 con declaración y pago electrónico.', // 144
  },
  'como-crear-empresa-en-un-dia': {
    seoTitle: 'Cómo crear tu empresa en un día en Chile',
    seoDescription:
      'Paso a paso oficial para crear una empresa en un día: ClaveÚnica, firma, tipo de sociedad, RUT, inicio de actividades y próximos trámites.',
  },
  'como-vender-al-estado-mercado-publico': {
    seoTitle: 'Cómo vender al Estado por Mercado Público',
    seoDescription:
      'Registro, búsqueda de licitaciones, lectura de bases y preparación de ofertas para vender al Estado por Mercado Público. Guía con fuentes oficiales.',
  },
  'empresas-pymes-chile': {
    seoTitle: 'Empresas y pymes en Chile 2026: costos e impuestos', // 50
    seoDescription:
      'Guía 2026 para empresas y pymes en Chile: costo empleador, régimen 14D/14A, IVA, PPM, patente comercial, contribuciones y boletas de honorarios.',
  },
  'credito-automotriz-chile': {
    seoTitle: 'Crédito automotriz en Chile 2026: CAE, pie y costo total', // 56
    seoDescription:
      'Guía del crédito automotriz en Chile: cuota, pie, tasa vs CAE, impuesto de timbres, seguros y cómo comparar ofertas con la hoja de resumen.',
  },
  'comprar-vivienda-chile': {
    seoTitle: 'Comprar vivienda en Chile 2026: subsidios y escritura', // 53
    seoDescription:
      'Guía verificada para comprar vivienda en Chile: promesa, estudio de títulos, subsidios 2026, contribuciones, gastos comunes, escritura e inscripción.',
  },
  'calculadora-bono-mujer-trabajadora': {
    seoTitle: 'Bono Mujer Trabajadora 2026: tramos y monto', // 43
    seoDescription:
      'Calcula tu Bono al Trabajo de la Mujer (BTM) 2026 por tramo SENCE (A, B o C), anticipo mensual 75% y pago anual. Incluye aviso transición SUE.', // 142
  },
  'calculadora-soap-2027': {
    seoTitle: 'SOAP 2027 Chile: coberturas UF y precios', // 40
    seoDescription:
      'Calcula coberturas legales SOAP 2027 en UF y pesos (Ley 18.490 y Ley Jacinta), rangos referenciales por vehículo, calendario y multa sin SOAP.', // 142
  },
  // Bonus CTR 2026-12 R2 (Bing: «fuas 2027» 756 imp, CTR 0,4 %, pos. 6,4; página
  // 4.316 imp): la pregunta real es cuándo salen los resultados; fechas oficiales Mineduc.
  'fuas-2027-postulacion-gratuidad-becas-octubre-2026': {
    seoTitle: 'FUAS 2027: cuándo salen los resultados y cómo apelar', // 52
    seoDescription:
      'Resultados FUAS 2027: nivel socioeconómico el 17-12-2026, preselección de gratuidad y becas el 15-01-2027 y asignación el 10-03-2027. Cómo apelar.', // 146
    ogDescription:
      'Fechas FUAS 2027: nivel socioeconómico 17-12, preselección 15-01 y asignación 10-03.',
  },

  // --- GUÍAS PILLAR WAVE 2 (BONOS Y SUELDO MÍNIMO 2026–2027) ---
  'bonos-pendientes-por-cobrar-chile': {
    seoTitle: 'Bonos pendientes por cobrar Chile: consulta RUT',
    seoDescription:
      'Revisa bonos pendientes por cobrar con tu RUT en BancoEstado (No lo Cobraste) e IPS/ChileAtiende, y verifica si perteneces a Chile Seguridades y Oportunidades.',
  },
  'bono-post-laboral-chile': {
    seoTitle: 'Bono Post Laboral 2026–2027: $102.123 y requisitos',
    seoDescription:
      'Bono Post Laboral (Ley 20.305): monto vigente 2026 de $102.123 mensuales (DIPRES/TGR), requisitos para funcionarios públicos y reajuste 2027.',
  },
  'bono-calefaccion-invierno-chile': {
    seoTitle: 'Bono de Invierno y Bono Calefacción 2026–2027',
    seoDescription:
      'Bono de Invierno IPS ($81.257 en 2026) y Subsidio de Calefacción Aysén / ex Bono Leña ($100.000): requisitos, fechas de pago y vigencia 2027.',
  },
  'bono-por-hijo-chile': {
    seoTitle: 'Bono por Hijo en Chile: monto, requisitos y consulta',
    seoDescription:
      'Cómo funciona el Bono por Hijo (Ley 20.255): 10% de 18 ingresos mínimos + rentabilidad desde el nacimiento, requisitos 65+ años y consulta IPS.',
  },
  'bono-de-reconocimiento-chile': {
    seoTitle: 'Bono de Reconocimiento Chile: requisitos y cálculo',
    seoDescription:
      'Qué es el Bono de Reconocimiento (DL 3.500), requisitos por cotizaciones en ex cajas INP, reajuste IPC + 4% anual y cómo consultarlo en tu AFP o IPS.',
  },
  'sueldo-minimo-chile-2026-2027': {
    seoTitle: `Sueldo mínimo Chile 2026–2027: ${IMM_MAYO_2026} bruto`,
    seoDescription: `¿Cuánto es el sueldo mínimo en Chile? ${IMM_MAYO_2026} bruto vigente (Ley 21.830), sueldo líquido según AFP, reajuste enero 2027 por IPC y proyecto 2027.`,
  },
};

/**
 * ============================================================================
 * GSC 24 h (2026-07-08) → acciones de este archivo
 * ============================================================================
 *  URL / tema                         | Imp ~ | CTR ~  | Acción
 *  -----------------------------------|-------|--------|------------------
 *  calculadora-iva                    | 585   | 0,2%   | Override fuerte (neto/bruto 19%)
 *  calculadora-patente-comercial      | 483   | 3,7%   | Afirmar gancho "¿cuánto pagar?"
 *  blog AFP / tope / arriendo / MINVU | 40-144| <2%    | Overrides numéricos
 *  guía sueldo líquido                | 120   | 1,7%   | Override + cifra
 *  calculadora-cae                    | 80    | 7,5%   | "Simulador" + tasa 2% + no FES
 *  vacaciones / multas / permiso      | 30-90 | medio  | Titles con 2026 + verbo
 * ============================================================================
 */
