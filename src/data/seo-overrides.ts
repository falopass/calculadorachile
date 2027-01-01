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
      seoTitle: `Boleta de honorarios ${h.siguiente}: retención ${formatTasa(h.tasaSiguiente)} (${h.anio}: ${formatTasa(h.tasa)})`,
      seoDescription: `Desde el 1 de enero de ${h.siguiente} la retención SII sube a ${formatTasa(h.tasaSiguiente)} (${formatCLP(retSiguiente)} en $100.000; ${h.anio}: ${formatTasa(h.tasa)}). Calcula tu boleta bruto o líquido al instante.`,
      ogDescription: `Retención ${formatTasa(h.tasaSiguiente)} desde enero ${h.siguiente} (${formatTasa(h.tasa)} en ${h.anio}): calcula tu boleta gratis.`,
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
    seoTitle: `Sueldo líquido 2027: liquidación $750.000→${LIQ_750_HABITAT}`,
    seoDescription: `Calcula tu liquidación de sueldo en Chile 2027: de bruto a líquido con AFP, Fonasa o Isapre, cesantía e impuesto único. Ej: $750.000 = ${LIQ_750_HABITAT}.`,
    ogDescription:
      'De bruto a líquido con AFP, salud, cesantía e impuesto único: calcula tu liquidación 2027.',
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
    seoTitle: 'Impuesto 2ª Categoría 2027: calcula tu IUSC en pesos', // 52
    seoDescription:
      'Calcula el impuesto único de segunda categoría 2027 sobre tu sueldo, con los tramos del SII en UTM y pesos según la UTM del mes.',
  },

  'calculadora-comparador-afp': {
    seoTitle: 'AFP más barata 2027: compara comisiones de las 7 AFP',
    seoDescription: 'Compara la comisión mensual de las 7 AFP en Chile en 2027 (Uno 0,46% vs resto) y calcula cuánto ahorrarías al año según tu sueldo imponible.',
  },

  // --- BENEFICIOS LABORALES Y TÉRMINO DE CONTRATO ---
  // Bonus CTR 2026-12 R2 (Bing: «finiquitos 2026» 539 imp, CTR 0,19 %, pos. 6,3;
  // página 5.489 imp). Antes: «fechas y AFC», sin la respuesta que busca la query.
  'calculadora-finiquito': {
    seoTitle: 'Calculadora finiquito 2027: indemnización y vacaciones',
    seoDescription: 'Calcula tu finiquito 2027 en Chile por causal de despido: años de servicio (tope 90 UF), mes de aviso, vacaciones proporcionales y descuento AFC.',
  },

  'calculadora-indemnizacion-anos-servicio': {
    seoTitle: 'Indemnización por años 2027: tope 90 UF y 11 años',
    seoDescription: 'Calcula tu indemnización por años de servicio en Chile 2027 con el tope legal de 90 UF por año (11 años máximo) según art. 163 Código del Trabajo.',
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
    seoTitle: 'Gratificación legal 2027: calcula tu tope mensual', // 49
    seoDescription: `Gratificación legal 2027: 25% del sueldo con tope de 4,75 ingresos mínimos, hoy ${formatCLP(TOPE_GRAT.mensual)} al mes${TOPE_GRAT.anio < 2027 ? ' (reajuste pendiente)' : ''}. Calcula la tuya.`,
    ogDescription: `Gratificación legal 2027: 25% del sueldo con tope de 4,75 IMM (hoy ${formatCLP(TOPE_GRAT.mensual)} al mes). Calcula tu monto.`,
  },

  'calculadora-horas-extra': {
    seoTitle: 'Calculadora horas extra: monto total 50%/100%', // 45
    seoDescription:
      'Calcula el monto total en pesos de tus horas extra según sueldo, cantidad de horas y recargo legal del 50% o pactado al 100% (jornada 42 h, DT).', // 144
  },

  'calculadora-valor-hora-trabajo': {
    // 2026-12 (GSC 28d: «a cuanto esta la hora de trabajo en chile» 320 imp, «cuanto vale un
    // dia de trabajo en chile» 115, 0 clics): la pregunta va en el título con el año del IMM.
    seoTitle: '¿Cuánto vale la hora y el día de trabajo en Chile? 2027', // 55
    seoDescription: `Con el mínimo vigente, la hora vale ${formatCLP(VALOR_HORA_IMM.valorHora)} y el día ${formatCLP(VALOR_HORA_IMM.valorDia)} (${JORNADA_LEGAL.actual} horas). Ingresa tu sueldo y calcula tu hora, tu día y la hora extra con la fórmula DT.`,
    ogDescription:
      'Calcula el valor de tu hora ordinaria, día trabajado y hora extra con la fórmula oficial de la DT.',
  },

  'calculadora-asignacion-familiar': {
    seoTitle: 'Asignación familiar 2027: tramos y monto por carga',
    seoDescription: 'Calcula tu Asignación Familiar 2027 por carga acreditada según ingreso mensual y tramos IPS/SUSESO (actualiza tras decreto Ley 21.830).',
    ogDescription: `Tramos de asignación familiar 2026 (Ley 21.830): ${formatCLP(ASIGNACION_FAMILIAR.tramoA.montoPorCargaCLP)}, ${formatCLP(ASIGNACION_FAMILIAR.tramoB.montoPorCargaCLP)} o ${formatCLP(ASIGNACION_FAMILIAR.tramoC.montoPorCargaCLP)} por carga reconocida.`,
  },
  'calculadora-aguinaldo': {
    seoTitle: 'Aguinaldo 2027 Chile: Fiestas Patrias y sector público',
    seoDescription: 'Aguinaldo de Fiestas Patrias 2027 (Ley 21.866): $95.899 o $66.573 en el sector público y $25.280 a pensionados. Revisa montos y simula.',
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
    seoTitle: 'Operación Renta 2027 (AT 2027): calcula impuesto anual',
    seoDescription: 'Simula tu impuesto global complementario o devolución en la Operación Renta 2027 (AT 2027) con tramos SII vigentes y cotizaciones honorarios.',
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
    seoTitle: 'Calculadora PPM Chile 2027: tasas y cálculo F29 SII',
    seoDescription: 'Calcula tu PPM 2027 según régimen (incluye rebaja 14 A ene–mar) y ventas netas sin IVA para declarar en el F29 del SII.',
  },
  'calculadora-impuesto-primera-categoria': {
    seoTitle: 'Impuesto Primera Categoría 2027: calcula tu IDPC', // 52
    seoDescription: 'Calcula el IDPC 2027 sobre tu RLI o utilidad: tasa 14 A de 25,5 % o Pro Pyme 14 D N.º 3 de 12,5 %, calendario 2026–2029 y efecto PPM.',
  },
  'calculadora-densidad-oguc': {
    seoTitle: 'Densidad OGUC 2027: viviendas y estacionamientos', // 52
    seoDescription: 'Estima viviendas y población según densidad del PRC y coeficiente OGUC 2,8 o 1,4 (D.S. 68), con rebaja de estacionamientos de hasta 50 %.',
  },

  // --- EMPRESAS Y PYMES ---
  'calculadora-patente-comercial': {
    seoTitle: 'Patente comercial en Chile: cálculo anual y cuotas 2027',
    seoDescription:
      'Calcula tu patente comercial o municipal: 2,5 a 5 por mil del capital propio, mínimo 1 UTM y máximo 8.000 UTM al año. Cuotas de enero y julio.', // 142
  },

  'calculadora-costo-empleado-pyme': {
    seoTitle: 'Costo de un trabajador en Chile 2027: aporte empleador',
    seoDescription: 'Calcula el costo real de contratar en Chile en 2027: sueldo bruto, SIS, mutual, AFC y reforma previsional (3,5% hasta jul; 4,25% desde ago).',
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
    seoTitle: 'Crédito hipotecario 2027: simula dividendo en UF y CLP',
    seoDescription: 'Calcula dividendo hipotecario en UF y pesos 2027, pie mínimo (incluye reforma MK4 / FONAVI), tasa, CAE y sueldo exigido por banco en Chile.',
  },

  'calculadora-subsidio-habitacional': {
    seoTitle: 'Subsidio habitacional 2027: DS49, DS1 y DS19 MINVU',
    seoDescription: 'Compara los subsidios MINVU DS49, DS1 y DS19 en Chile 2027: ahorro mínimo UF, RSH, vivienda nueva sin IVA hasta dic 2027 y nueva reforma MK4.',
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
    seoTitle: 'Gastos comunes 2027: prorrateo por alícuota y depto',
    seoDescription: 'Calcula cuánto le corresponde pagar a cada departamento en un condominio de Chile según su alícuota (Ley 21.442 de Copropiedad Inmobiliaria).',
  },

  'calculadora-costo-notaria': {
    seoTitle: 'Costos de notaría en Chile 2027: aranceles y trámites',
    seoDescription:
      'Calcula costos de notaría en Chile 2027: traspaso de auto, finiquito, compraventa de casa y 20 trámites con arancel oficial Decreto 587 y precios.',
    ogDescription:
      'Arancel oficial (Decreto 587) y precios reales de notaría en Chile: traspaso auto, finiquito, casa y más.',
  },

  'calculadora-plusvalia': {
    seoTitle: 'Impuesto plusvalía inmobiliaria 2027: exención 8.000 UF',
    seoDescription: 'Estima el impuesto por mayor valor en la venta de una propiedad en Chile 2027: costo de adquisición reajustado por IPC y exención de 8.000 UF.',
  },

  // --- VEHÍCULOS Y TRANSPORTE ---
  'calculadora-permiso-circulacion': {
    seoTitle: 'Permiso de Circulación 2027: calcula valor y tasación',
    seoDescription: 'Estima el valor de tu Permiso de Circulación 2027 según tasación fiscal SII, escala progresiva y beneficio de autos eléctricos. Plazo: 31 mar.',
  },

  'calculadora-multas-transito': {
    seoTitle: 'Multas y Partes en UTM Chile: calcula en pesos y 25%', // 52
    seoDescription:
      'Calcula partes y multas de tránsito en UTM y pesos hoy: leves a gravísimas, TAG, restricción, celular, monto exacto en UTM y 25% pronto pago.', // 142
  },

  'calculadora-costo-tag': {
    seoTitle: 'Calculadora TAG y Pasaste sin TAG 2027: tarifas y multa',
    seoDescription: 'Estima tus cobros TAG y el valor del pase tardío o regularización si pasaste sin dispositivo por autopistas urbanas en Santiago durante 2027.',
  },
  'calculadora-costo-viaje': {
    // 2026-12 (GSC 28d: «calcular costo viaje en auto ida y vuelta» 186 imp, pos. 8,2).
    // El año sale de los peajes cargados en lib/values/peajes.ts y se muestra desde 2027.
    seoTitle: `Costo de viaje en auto ida y vuelta: bencina y peajes${ANIO_PEAJES_VIAJE >= 2027 ? ` ${ANIO_PEAJES_VIAJE}` : ''}`, // 53-58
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
    seoTitle: 'Pensión alimenticia Chile 2027: mínimo legal y tope 50%',
    seoDescription: 'Calcula la pensión de alimentos mínima en Chile (40% o 30% del IMM según hijos) y el máximo legal del 50% en pesos y UTM vigentes de 2027.',
    ogDescription: `Piso legal de pensión de alimentos (${PENSION_ALIMENTOS.minimo_imm_un_hijo}% o ${PENSION_ALIMENTOS.minimo_imm_dos_o_mas_por_hijo}% del IMM) y límite general del ${PENSION_ALIMENTOS.limite_general_ingreso}% (Ley 14.908).`,
  },

  'calculadora-subsidio-agua': {
    seoTitle: 'Subsidio de agua potable 2027: descuento municipal',
    seoDescription: 'Calcula tu posible rebaja en la boleta de agua potable (SAP) según tramo de consumo y municipio en Chile 2027. Requisitos RSH y dónde postular.',
  },

  // --- PENSIONES Y PREVISIÓN ---
  'calculadora-simulador-apv': {
    seoTitle: 'Simulador APV 2027: Régimen A (15%) vs Régimen B',
    seoDescription: 'Compara ahorro tributario entre APV Régimen A (bonificación estatal 15%) y Régimen B (rebaja impuesto único) en Chile 2027 según tu sueldo.',
  },

  'calculadora-pgu': {
    seoTitle: 'Calculadora PGU 2027: monto, requisitos y tramo 65+',
    seoDescription: 'Verifica requisitos de la PGU 2027 ($231.732/$250.275 base vigente) y el aumento al tramo de 65 años y más desde septiembre 2027 (Ley 21.735).',
  },

  'calculadora-cotizacion-independientes': {
    seoTitle: 'Cotización honorarios 2027: total vs parcial (AT 2027)',
    seoDescription: 'Compara cobertura total y parcial en Operación Renta 2027 para boletas de honorarios en Chile según porcentaje vigente de la Ley 21.133.',
  },

  // --- EDUCACIÓN ---
  'calculadora-credito-cae': {
    seoTitle: 'Simulador CAE 2027: cuota UF, 10% y prepago', // 43
    seoDescription:
      'Simula tu CAE en UF + 2%: futuro estudiante, deuda vigente con amortización, rebaja al 10% de renta (Ley 20.634), prepago y aviso TGR.', // 135
  },

  // --- HOGAR Y SERVICIOS ---
  'calculadora-fechas': {
    seoTitle: 'Calculadora de fechas y días entre dos fechas en Chile',
    seoDescription: 'Calcula días corridos y hábiles entre dos fechas en Chile o suma/resta días, semanas o meses descontando fines de semana y feriados 2027.',
    ogDescription: 'Cuenta días entre dos fechas, semanas y meses calendario o proyecta una fecha al instante.',
  },

  'calculadora-horas': {
    seoTitle: 'Calculadora de horas trabajadas: suma turnos y minutos',
    seoDescription: 'Suma y resta horas y minutos de turnos laborales, descuenta colación y convierte a decimal para liquidaciones o boletas. Resultado inmediato.',
    ogDescription: 'Ingresa entrada, salida y colación: obtén las horas trabajadas, incluso en turnos de noche.',
  },

  'calculadora-porcentaje': {
    seoTitle: 'Calculadora de porcentajes online: sacar % y descuentos',
    seoDescription: 'Calcula porcentajes al instante: qué porcentaje es X de Y, aumentos, descuentos e IVA en Chile. Fórmulas claras y ejemplos prácticos.',
    ogDescription: 'Calcula porcentajes, ahorro y precio final en pesos chilenos.',
  },

  'calculadora-cuenta-luz': {
    seoTitle: 'Calculadora de cuenta de luz en Chile: de kWh a pesos',
    seoDescription:
      'Calcula tu cuenta de luz en Chile: pasa tus kWh a pesos con la tarifa BT1 de tu región, antes y después de enero de 2027, con cargo fijo e IVA.',
    ogDescription: 'De kWh a pesos: estima tu cuenta de luz por región, con cargo fijo e IVA.',
  },

  'calculadora-intereses-mora': {
    seoTitle: 'Intereses por mora 2027 Chile: recargo y límite TMC',
    seoDescription: 'Calcula intereses moratorios en Chile 2027 aplicando la Tasa Máxima Convencional (CMF) vigente según monto, plazo y fecha de vencimiento.',
  },

  // --- BLOG ASOCIADO A CAE (MANTENER) ---
  'embargos-cae-tgr-2026-cuentas-bienes-raices': {
    seoTitle: 'Embargos CAE por TGR en Chile 2027: plazos y defensas',
    seoDescription: 'Cómo opera la cobranza judicial y retención de devolución de impuestos por mora CAE ante la TGR en Chile 2027 y opciones de reprogramación.',
  },

  // ══════════════════════════════════════════════════════════════════════════
  // BLOG (ya rankean o tienen imp sin clic)
  // ══════════════════════════════════════════════════════════════════════════

  'comparativa-comisiones-afp-2026': {
    seoTitle: 'Comisiones AFP 2027 en Chile: tabla de las 7 AFP',
    seoDescription: 'Ranking de comisiones AFP en Chile 2027 sobre sueldo imponible (desde Uno 0,46% hasta las más altas) y cuánto ahorras cambiando de administradora.',
  },

  'subsidios-minvu-2026-guia': {
    seoTitle: 'Subsidios MINVU 2027: DS49, DS1, DS19 y arriendo',
    seoDescription: 'Compara todos los subsidios habitacionales MINVU vigentes para 2027: ahorro mínimo, puntajes, tramo RSH y qué llamados ya están confirmados.',
  },

  'reajuste-arriendo-uf-2026': {
    seoTitle: 'Reajuste de arriendo por UF e IPC 2027: guía legal',
    seoDescription: 'Aprende cómo calcular el reajuste anual o semestral de tu arriendo en Chile por IPC o UF según contrato vigente y serie oficial INE 2027.',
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
    seoTitle: 'Tope imponible 2026 (90 UF): ver referencia 2027',
    seoDescription: 'Topes imponibles de 2026 en Chile (90 UF AFP/salud y 135,2 UF AFC). La Superintendencia de Pensiones publicará el ajuste anual 2027 en ene-feb.',
  },

  'cae-renegociacion-condonacion-2026': {
    seoTitle: 'CAE 2027: cuota, suspensión por cesantía y rebaja 10%',
    seoDescription: 'Opciones vigentes en 2027 para bajar tu cuota del CAE al 10% de tu renta, suspender pagos por cesantía y qué pasa con proyectos de reforma.',
  },

  'permiso-circulacion-segunda-cuota-agosto-2026': {
    seoTitle: 'Permiso de circulación 2ª cuota: vence 31 de agosto',
    seoDescription: 'Referencia de pago de la 2ª cuota del Permiso de Circulación (31 de agosto). Revisa plazos, multas y portales municipales para el proceso 2027.',
  },

  // Bonus CTR 2026-12 R2 (GSC 28d: «calendario revision tecnica 2026» 132 imp,
  // CTR 0,76 %, pos. 4,4): la query empieza por «calendario», el title también.
  // W19 (2026-12-20): sin cambiar el slug, el title cubre 2026 y 2027.
  'revision-tecnica-chile-2026-calendario-patente': {
    seoTitle: 'Revisión técnica 2026 (ver calendario 2027 por dígito)',
    seoDescription: 'Histórico del calendario 2026 de revisión técnica en Chile por patente. Consulta el calendario oficial 2027 actualizado y plantas PRT cercanas.',
  },

  'revision-tecnica-chile-2027-calendario-patente': {
    seoTitle: 'Revisión técnica 2027: calendario por dígito de patente',
    seoDescription:
      'Busca el último dígito de tu patente y mira el mes que te toca la revisión técnica en 2027. Calendario completo, mes de adelanto y consulta gratis.',
  },

  'cotizacion-empleador-3-5-agosto-2026-costo-pyme': {
    seoTitle: 'Aporte empleador 3,5% a 4,25% en ago 2027 (Ley 21.735)',
    seoDescription: 'Hasta julio 2027 el aporte empleador es 3,5%; desde agosto 2027 sube a 4,25% según Ley 21.735. Revisa desglose por cuenta, CRP y SIS para pymes.',
  },

  // --- #7 sprint: pico búsquedas 10–18 sep; indexar con anticipación ---
  'aguinaldo-fiestas-patrias-2026-pensionados-sector-publico': {
    seoTitle: 'Aguinaldo Fiestas Patrias 2026 (ver montos 2027)',
    seoDescription: 'Registro 2026 del aguinaldo de Fiestas Patrias. Ya están publicados los montos sector público 2027 (Ley 21.866: $95.899 y $66.573). Ver detalle.',
  },

  // --- #2 P1: jornada 42 h desde 26-04-2026 ---
  'horas-extra-jornada-42-horas-chile-2026': {
    seoTitle: 'Horas extra con jornada 42 horas (vigente en 2027)',
    seoDescription: 'En 2027 sigue vigente la jornada de 42 horas (Ley 21.561; baja a 40 h recién en abr 2028). Revisa el factor exacto de hora extra (+50%) DT.',
  },

  // --- Nuevos artículos 2026-09-23 ---
  'contribuciones-cuarta-cuota-noviembre-2026': {
    seoTitle: 'Contribuciones 4ª cuota nov 2026 (ver calendario 2027)',
    seoDescription: 'Registro de la 4ª cuota de contribuciones de noviembre 2026. Revisa aquí el cálculo y las cuatro cuotas del calendario SII para el año 2027.',
  },
  'feriado-irrenunciable-25-diciembre-2026': {
    seoTitle: 'Feriado irrenunciable 25 dic 2026: excepciones DT',
    seoDescription: 'Reglas del feriado irrenunciable del 25 de diciembre de 2026 en Chile (Ley 19.973). Revisa qué feriados irrenunciables vienen en 2027.',
  },
  'feriado-irrenunciable-1-enero-2027': {
    seoTitle: 'Feriado irrenunciable 1 de enero 2027: quién trabaja', // 55
    seoDescription:
      'El viernes 1 de enero de 2027 el comercio cierra (Ley 19.973). Excepciones, multas, salida a las 20:00 el 31 y descanso compensatorio.', // 139
  },
  'gratificacion-fin-de-ano-2026': {
    seoTitle: 'Gratificación legal 2027: 25% y tope 4,75 IMM (DT)',
    seoDescription: 'Cómo se calcula la gratificación legal anual o mensual en Chile 2027 (25% de remuneraciones con tope 4,75 IMM). Se ajusta con decreto IMM ene 2027.',
  },
  'boleta-honorarios-retencion-15-25-2026': {
    seoTitle: `Boleta de honorarios 2027: retención ${tasaHonorarios(getRetencionHonorarios(2027))} y alza a ${tasaHonorarios(getRetencionHonorarios(2028))}`, // 56
    seoDescription: `Desde enero de 2027 la retención de honorarios es ${tasaHonorarios(getRetencionHonorarios(2027))}; llega a ${tasaHonorarios(getRetencionHonorarios(2028))} en 2028 (Ley 21.133). Cuánto cambia tu líquido y cuánto bruto emitir.`, // 140
  },
  'aguinaldo-navidad-2026-sector-publico': {
    seoTitle: 'Aguinaldo Navidad 2026 sector público (Ley 21.866)',
    seoDescription: 'Montos oficiales de Navidad 2026 según Ley 21.866 ($74.481 y $39.399) para trabajadores públicos, topes de renta y requisitos de pago.',
  },
  'aguinaldo-navidad-pensionados-2026': {
    seoTitle: 'Aguinaldo Navidad pensionados 2026: monto y pago IPS',
    seoDescription: 'Referencia histórica del aguinaldo navideño de pensionados IPS en diciembre de 2026: montos, cargas acreditadas y calendario de pago.',
  },
  'patente-comercial-2027-calcular': {
    seoTitle: 'Patente comercial 2027: cálculo, cuota de enero y topes', // 55
    seoDescription:
      'Cómo se calcula la patente comercial: 2,5 a 5 por mil del capital propio (mínimo 1 UTM, máximo 8.000 UTM). La cuota de enero 2027 se reajusta por IPC.', // 143
  },

  // --- #3 P1: IMM mayo 2026 ---
  'sueldo-minimo-2026-calcular-liquido': {
    seoTitle: 'Sueldo mínimo 2026: $553.553 bruto (ver versión 2027)',
    seoDescription: 'Histórico 2026 del sueldo mínimo en Chile ($553.553 bruto, mayo-dic 2026). Consulta la actualización automática del reajuste de enero 2027 aquí.',
    ogDescription: `Sueldo mínimo 2026: ${IMM_MAYO_2026} bruto (Ley 21.830). Mira cuánto te queda líquido según tu AFP.`,
  },

  // --- #6 P1: finiquito × IMM ---
  'finiquito-2026-ejemplo-sueldo-minimo': {
    seoTitle: 'Finiquito 2026 ($553.553): ver ejemplo 2027 aquí',
    seoDescription: 'Cálculo histórico de finiquito con sueldo mínimo 2026 ($553.553). Usa nuestra calculadora actualizada al IMM vigente para simular tu finiquito 2027.',
  },

  // --- Hub cesantía + Seguro de Cesantía AFC ---
  'seguro-cesantia-finiquito-2026-afc': {
    seoTitle: 'Finiquito y descuento AFC 2027: cuánto te descuentan',
    seoDescription: 'Cómo funciona el descuento del aporte del empleador a la AFC en el finiquito (art. 13 Ley 19.728) con ejemplos actualizados para Chile 2027.',
  },
  // E-021 (brief 2026-10-29). Única fuente del title/meta: se borran seoTitle/seoDescription de articles.ts.
  'como-cobrar-seguro-cesantia-afc-2026': {
    seoTitle: 'Cobrar seguro de cesantía AFC 2027: pasos y pagos',
    seoDescription: 'Cómo cobrar el seguro de cesantía AFC en Chile (actualizado a 2027): requisitos, documentos, fecha de pago y porcentaje de giros según contrato.',
    ogDescription: 'Pide el seguro de cesantía en AFC desde el día siguiente al despido. Pasos, plazos y primer pago.',
  },
  // Brief "qué hacer si te despiden" (2026-10-29): title y meta hacia esa intención.
  'checklist-despues-despido-chile-2026': {
    seoTitle: 'Qué hacer si te despiden en Chile 2027: checklist',
    seoDescription: 'Guía paso a paso si te despiden en Chile 2027: plazos de carta aviso, finiquito (10 días hábiles), reserva de derechos, AFC y reclamo en la DT.',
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
    // title ofrece calcular la jornada propia. Los montos salen del ingreso mínimo vigente.
    seoTitle: 'Sueldo part time en Chile 2027: calcula 20, 30 o tus horas', // 58
    get seoDescription() {
      const imm = getIngresoMinimoVigente();
      const base = imm.vigente_desde < '2027' ? 'base vigente' : 'base';
      const pt20 = calculateSueldoPartTime({ horasSemanales: 20 }).minimoLegal;
      const pt30 = calculateSueldoPartTime({ horasSemanales: 30 }).minimoLegal;
      return `¿Cuánto gana un part time en Chile 2027? Mínimo legal: 20 h ${formatCLP(pt20)} y 30 h ${formatCLP(pt30)} (${base} ${formatCLP(imm.mensual)}). Calcula tus horas.`;
    },
    get ogDescription() {
      const pt20 = calculateSueldoPartTime({ horasSemanales: 20 }).minimoLegal;
      const pt30 = calculateSueldoPartTime({ horasSemanales: 30 }).minimoLegal;
      return `Mínimo legal part time 2027: 20 h ${formatCLP(pt20)} y 30 h ${formatCLP(pt30)}. Calcula tu sueldo por horas.`;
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
    seoTitle: 'Sueldo nana 2027 Chile: mínimo legal y cotizaciones',
    seoDescription: 'Calcula sueldo líquido, cotizaciones AFP/salud/AFC e indemnización para trabajadoras de casa particular en Chile 2027 (puertas adentro/afuera).',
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
    seoTitle: 'Bono Marzo 2027 (Aporte Familiar): calcula tu monto',
    seoDescription: 'Simula cuánto recibirás del Aporte Familiar Permanente 2027 por carga o familia. Ref. 2026: $66.834 (se reajusta 1 feb por IPC). Sin postulación.',
  },

  'calculadora-subsidio-familiar-suf': {
    seoTitle: 'Subsidio Familiar (SUF) 2027: montos y tramos RSH',
    seoDescription: 'Calcula el monto del Subsidio Único Familiar (SUF) 2027 por causante ($22.601 ref. / $45.202 discapacidad) y requisitos del 60% más vulnerable.',
  },

  'calculadora-subsidio-electrico': {
    seoTitle: 'Subsidio Eléctrico 2027: resultados y montos',
    seoDescription: '6ª convocatoria cerrada el 23-12-2026: resultados el 1 de marzo de 2027 (cuenta al día al 11-ene). Simula descuentos: $18.216 a $32.790.',
  },

  'calculadora-bono-30-mil-por-hijo': {
    seoTitle: 'Bono $30.000 por hijo 2027: requisitos y cómo cobrar',
    seoDescription: 'Revisa requisitos, beneficiarios y consulta del Bono $30.000 por hijo (Ley 21.840) y el nuevo Bono Apoyo a la Niñez 2027 ($50.000/$100.000).',
  },

  'calculadora-bono-bodas-oro': {
    seoTitle: 'Bono Bodas de Oro 2027: $482.295 por 50 años (IPS)',
    seoDescription: 'Revisa si cumples los requisitos del Bono Bodas de Oro IPS en 2027 ($482.295 vigentes hasta sep 2027, reajuste oct por IPC) y cómo solicitarlo.',
  },

  'calculadora-asignacion-por-muerte': {
    seoTitle: 'Asignación por muerte 2027: cuota mortuoria 15 UF',
    seoDescription: 'Calcula el monto en pesos de la asignación por muerte IPS y cuota mortuoria AFP (15 UF) con UF actual. Requisitos y plazo para cobrar en 2027.',
  },

  'calculadora-subsidio-arriendo': {
    seoTitle: 'Subsidio de arriendo 2027: monto, requisitos y fechas', // 53
    seoDescription:
      'Hasta 4,2 UF al mes (4,9 UF en RM y zonas extremas), 170 UF en total. El MINVU aún no publica el llamado 2027: calcula tu aporte con las reglas de 2026.', // 153
    ogDescription:
      'Calcula tu subsidio de arriendo con las reglas del último llamado y revisa los requisitos para 2027.',
  },

  'calculadora-tope-imponible-90-uf': {
    seoTitle: 'Tope imponible 2027 en Chile: AFP, salud y cesantía',
    seoDescription: 'Calcula tus topes imponibles mensuales en pesos para AFP, salud y seguro de cesantía (AFC) con UF actual. Se actualiza con resolución SP 2027.',
  },

  // Bonus CTR 2026-12 (Bing: página 2.414 imp, CTR 0,54 %; «promedio de notas» 386 imp,
  // GSC «calcular promedio de notas» 165 imp, pos. 9,4). Antes: título genérico.
  // 2026-12-22: «nota para el 4,0» y «con porcentajes» tienen su propia página.
  'calculadora-promedio-notas': {
    seoTitle: 'Promedio de notas Chile (1,0 a 7,0): simple y ponderado',
    seoDescription: 'Calcula tu promedio de notas chileno (escala 1,0 a 7,0) al instante: simple o con porcentajes por prueba. Agrega filas y guarda tu resultado.',
    ogDescription: 'Escribe tus notas de 1,0 a 7,0 y mira el promedio al instante, con varios ramos.',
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
    seoTitle: '¿Qué nota necesito para aprobar? (escala 1,0 a 7,0)',
    seoDescription: 'Ingresa tus notas actuales y ponderaciones para saber exactamente qué nota necesitas en el examen o última prueba para aprobar con 4,0 en Chile.',
    ogDescription: 'Calcula la nota mínima en el examen final para aprobar con 4,0 en escala chilena de 1,0 a 7,0.',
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
    seoTitle: 'Finiquito laboral Chile 2027: causales, plazos y cálculo',
    seoDescription: 'Cómo calcular y revisar tu finiquito en Chile 2027: plazo de 10 días hábiles, causales del art. 159-161, vacaciones, aviso y reserva de derechos.',
  },

  'iva-boleta-honorarios-chile': {
    seoTitle: 'Boleta de honorarios e IVA 2027: cuándo aplica (SII)',
    seoDescription: 'Aclaramos cuándo una boleta de honorarios paga IVA en Chile 2027, retención del 16% (Ley 21.133) y cómo emitirla correctamente en sii.cl.',
  },

  'uf-utm-indicadores-chile': {
    seoTitle: 'UF y UTM Chile 2027: qué son, diferencia y cómo calcular',
    seoDescription: 'Aprende qué son la UF, UTM, UTA e IPC en Chile 2027, quién las publica (Banco Central, SII, INE) y cómo convertir cada indicador a pesos hoy.',
  },
  'vehiculos-chile-permiso-multas': {
    seoTitle: 'Trámites de autos Chile 2027: permiso, multas y TAG',
    seoDescription: 'Guía de trámites vehiculares en Chile 2027: Permiso de Circulación, SOAP Ley Jacinta, revisión técnica por patente, multas de tránsito y TAG.',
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
    seoTitle: 'Semana Santa 2027 Chile: 26 y 27 de marzo (feriados)',
    seoDescription: 'Viernes Santo 26 y Sábado Santo 27 de marzo de 2027 son feriados en Chile, pero no irrenunciables. Revisa comercio, Pascua (28 mar) y reglas.',
    ogDescription: 'Semana Santa en Chile, del 26 al 28 de marzo de 2027. Feriados, turnos y apertura del comercio.',
  },

  // E-027: guía nueva /guias/feriados-chile-2027 (H1 = guia.title).
  'feriados-chile-2027': {
    seoTitle: 'Feriados 2027 en Chile: calendario y fines largos',
    seoDescription: 'Calendario completo de feriados 2027 en Chile con Semana Santa (26-27 mar), 17 de septiembre, irrenunciables, traslados al lunes y regionales.',
    ogDescription: 'Los feriados 2027 de Chile, fines de semana largos e irrenunciables en un solo calendario.',
  },
  // Bonus CTR 2026-12 R2 (Bing: «admisión escolar 2027» 958 imp, «postulación colegios
  // 2027» 358, «sae 2027» 332, «sistema de admisión escolar 2027» 274 — varias con CTR 0 %):
  // en diciembre la intención viva es la matrícula; fechas de la propia guía (REX 1210).
  'admision-escolar-2027-sae': {
    seoTitle: 'Admisión escolar 2027 SAE: Anótate en la Lista',
    seoDescription: 'Qué hacer tras la matrícula SAE 2027: fechas del proceso y cómo buscar vacantes disponibles en Anótate en la Lista del Mineduc.',
    ogDescription: 'Matrícula SAE 2027: del 9 al 22 de diciembre. Resultados, listas de espera y qué hacer.',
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
    seoTitle: 'Empresas y pymes en Chile 2027: costos e impuestos',
    seoDescription: 'Guía pyme Chile 2027: inicio de actividades, F29 mensual, PPM, patente municipal, costo de contratación y aporte empleador de reforma previsional.',
  },
  'credito-automotriz-chile': {
    seoTitle: 'Crédito automotriz en Chile 2027: CAE, pie y costo',
    seoDescription: 'Guía de crédito automotriz 2027 en Chile: cómo comparar CAE, cuota inteligente, pie mínimo y gastos operacionales antes de comprar auto.',
  },
  'comprar-vivienda-chile': {
    seoTitle: 'Comprar vivienda en Chile 2027: subsidios y escritura',
    seoDescription: 'Pasos reales para comprar casa o depto en Chile en 2027: ahorro, subsidios MINVU, crédito hipotecario, notaría, Conservador y contribuciones.',
  },
  'calculadora-bono-mujer-trabajadora': {
    seoTitle: 'Bono Mujer Trabajadora 2027: transición al SUE',
    seoDescription: 'El Subsidio Unificado al Empleo (SUE) reemplazó al BTM desde oct 2026. Revisa tramos históricos BTM, pago anual y tu nuevo aporte SUE 2027.',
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
    seoTitle: 'Bono Post Laboral 2027: requisitos y monto vigente',
    seoDescription: 'Quiénes pueden solicitar el Bono Post Laboral del sector público en Chile 2027, monto vigente ($102.123 ref. 2026) y plazo legal para postular.',
  },
  'bono-calefaccion-invierno-chile': {
    seoTitle: 'Bono de Invierno 2027: $81.257, requisitos y pago',
    seoDescription: 'Bono de Invierno 2027 de $81.257 en mayo para pensionados de 65+ (Ley 21.866). Requisitos, cómo consultar y Subsidio de Calefacción de Aysén.',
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
    seoTitle: 'Sueldo mínimo Chile 2027: reajuste ene e historial',
    seoDescription: 'Evolución del ingreso mínimo en Chile: $553.553 (may-dic 2026) y reajuste automático de enero 2027 según IPC (Ley 21.830). Incluye líquido.',
  },
  // ══════════════════════════════════════════════════════════════════════════
  // ACTUALIZACIÓN TOTAL 2027 (PR 1 — 2026-12-30)
  // ══════════════════════════════════════════════════════════════════════════
  'afp-pension-chile': {
    seoTitle: 'AFP, pensiones y reforma previsional en Chile 2027',
    seoDescription: 'Todo sobre tu AFP y la reforma previsional (Ley 21.735) en 2027: aporte empleador 4,25% desde agosto, PGU 65+ en septiembre y comisiones AFP.',
  },
  'aporte-familiar-permanente-2026-cobro-plazo': {
    seoTitle: 'Aporte Familiar 2026: plazo cobro (ver Bono Marzo 2027)',
    seoDescription: 'Cómo revisar pagos pendientes de 2026 (9 meses para cobrar). Para el nuevo proceso, consulta fechas y requisitos del Bono Marzo 2027 aquí.',
  },
  'aporte-familiar-permanente-2027-bono-marzo': {
    seoTitle: 'Aporte Familiar Permanente 2027: monto y requisitos',
    seoDescription: 'Todo sobre el Aporte Familiar Permanente (Bono Marzo) 2027: requisitos al 31 dic 2026, ref. $66.834, ajuste 1 feb y los 3 grupos de pago IPS.',
  },
  'apv-2026-simulador-ahorro-tributario': {
    seoTitle: 'APV 2027: beneficio tributario Régimen A y B (SII)',
    seoDescription: 'Cómo aprovechar la bonificación del 15% (Régimen A) o rebaja tributaria (Régimen B) de APV en Chile 2027. Plazos anuales hasta el 31 de diciembre.',
  },
  'asignacion-familiar-2026-tramos-montos': {
    seoTitle: 'Asignación Familiar 2026: tramos (ver ajuste 2027)',
    seoDescription: 'Tramos de ingreso y montos 2026 de la Asignación Familiar IPS. En enero 2027 los tramos se reajustan por IPC según decreto de Ley 21.830.',
  },
  'bono-bodas-de-oro-octubre-2026-monto-requisitos': {
    seoTitle: 'Bono Bodas de Oro: $482.295 (oct 2026 a sep 2027)',
    seoDescription: 'Monto vigente hasta septiembre de 2027 ($482.295 por 50 años de matrimonio), requisitos IPS, cómo postular y próximo reajuste IPC octubre 2027.',
  },
  'bono-marzo-2027-fecha-de-pago-quienes-reciben-monto': {
    seoTitle: 'Bono Marzo 2027: consultar con RUT y fecha de pago',
    seoDescription: 'Revisa cuándo pagan el Bono Marzo 2027 por grupo (febrero y marzo) y cómo consultar con tu RUT en aportefamiliar.cl. Requisitos y monto IPC.',
  },
  'bono-trabajo-mujer-sej-pago-anual-2026-sue': {
    seoTitle: 'BTM y SEJ: pago anual y transición al SUE en 2027',
    seoDescription: 'Desde el 1 de octubre de 2026 rige el Subsidio Unificado al Empleo (SUE) en reemplazo de BTM, SEJ y SPT. Revisa el pago anual y transición.',
  },
  'bonos-beneficios-diciembre-2026-pagos-ips': {
    seoTitle: 'Pagos diciembre 2026 IPS (ver pagos enero 2027 aquí)',
    seoDescription: 'Resumen de pagos IPS de diciembre 2026 (PGU, aguinaldo y SUF). Consulta aquí el calendario actualizado de pagos de pensiones y bonos 2027.',
  },
  'calculadora-beneficio-anos-cotizados': {
    seoTitle: 'Beneficio Años Cotizados (BAC) 2027: monto en UF',
    seoDescription: 'Calcula cuánto suma el Beneficio por Años Cotizados (BAC) de la reforma previsional (Ley 21.735) a tu pensión mensual en UF y pesos de 2027.',
  },
  'calculadora-feriado-progresivo': {
    seoTitle: 'Feriado progresivo Chile 2027: días por antigüedad',
    seoDescription: 'Calcula cuántos días de vacaciones progresivas te corresponden en Chile en 2027 según tus años cotizados y tiempo con el mismo empleador (DT).',
  },
  'calculadora-simulador-pension-afp': {
    seoTitle: 'Simulador pensión AFP 2027: PGU, BAC y retiro mensual',
    seoDescription: 'Proyecta tu pensión estimada en Chile 2027 con saldo AFP, expectativa de vida, PGU (tramo 65+ en sept 2027) y Beneficio por Años Cotizados.',
  },
  'calculadora-subsidio-unificado-empleo': {
    seoTitle: 'Subsidio Unificado al Empleo 2027: requisitos y monto',
    seoDescription: 'Estima el aporte mensual del Subsidio Unificado al Empleo (SUE) en Chile 2027 para trabajadores dependientes y revisa requisitos vigentes.',
  },
  'cambio-afp-2026-como-hacerlo': {
    seoTitle: 'Cómo cambiarse de AFP en Chile 2027: pasos y plazos',
    seoDescription: 'Trámite gratis en línea para cambiarte de AFP en Chile en 2027: plazos de traspaso, comisiones actuales de las 7 AFP y qué revisar antes.',
  },
  'como-calcular-finiquito-chile': {
    seoTitle: 'Cómo calcular tu finiquito en Chile 2027 paso a paso',
    seoDescription: 'Guía paso a paso con ejemplos en pesos para calcular tu finiquito 2027 en Chile: indemnización años de servicio, aviso previo y vacaciones.',
  },
  'contrato-indefinido-plazo-fijo-honorarios-2026': {
    seoTitle: 'Contrato indefinido, plazo fijo u honorarios 2027',
    seoDescription: 'Compara descuentos, cotizaciones, vacaciones, retención 16% (2027) e indemnización entre indefinido, plazo fijo y boleta de honorarios en Chile.',
  },
  'credito-cae-educacion-chile': {
    seoTitle: 'Crédito CAE en Chile 2027: cuota, 10% renta y rebaja',
    seoDescription: 'Todo sobre el Crédito con Garantía Estatal (CAE) 2027 en Chile: tasas, contingencia 10% de renta, suspensión por cesantía y prepago.',
  },
  'credito-hipotecario-chile': {
    seoTitle: 'Crédito hipotecario Chile 2027: tasas, UF y requisitos',
    seoDescription: 'Guía completa para elegir un crédito hipotecario en Chile 2027: comparación de tasas en UF, gastos operacionales, seguros y subsidios MINVU.',
  },
  'cupon-gas-licuado-vence-30-septiembre-2026': {
    seoTitle: 'Cupón Gas Licuado 2026: vencimiento 30 de sep 2026',
    seoDescription: 'Registro histórico del vencimiento del saldo del Cupón de Gas Licuado (30 de septiembre de 2026). Revisa otros subsidios de energía vigentes.',
  },
  'dicom-gratis-como-saber-si-estoy': {
    seoTitle: 'Cómo saber si estoy en DICOM gratis con mi RUT (2027)',
    seoDescription: 'Consulta gratis tu informe comercial (Ley 19.628/20.575 Equifax) y el Informe de Deudas CMF con ClaveÚnica. Diferencias y reglas vigentes 2027.',
  },
  'familia-pension-alimenticia-chile': {
    seoTitle: 'Pensión de alimentos y beneficios familia Chile 2027',
    seoDescription: 'Guía práctica de pensión alimenticia en Chile 2027: mínimos legales, tabla UTM, Registro Nacional de Deudores y beneficios familiares vigentes.',
  },
  'feriado-bancario-31-diciembre-2026': {
    seoTitle: 'Feriado bancario 31 dic 2026: último hábil fue el 30',
    seoDescription: 'Información del feriado bancario del 31 de diciembre de 2026 en Chile (Ley General de Bancos). Próximo feriado legal: 1 de enero de 2027.',
  },
  'guia-horas-extra-chile': {
    seoTitle: 'Guía de horas extra en Chile 2027: fórmula DT y topes',
    seoDescription: 'Todo sobre las horas extraordinarias en Chile 2027: recargo mínimo 50%, límite de 2 horas diarias y fórmula oficial DT para jornada de 42 horas.',
  },
  'guia-iva-chile-2026': {
    seoTitle: 'Guía del IVA 19% en Chile 2027: neto, bruto y F29',
    seoDescription: 'Cómo calcular, declarar y pagar el IVA del 19% en Chile 2027 (DL 825): diferencia entre exento y afecto, boleta, factura y plazos SII.',
  },
  'impuesto-segunda-categoria-2026-ejemplo': {
    seoTitle: 'Impuesto 2ª categoría 2027: tabla SII enero y ejemplo',
    seoDescription: 'Tabla oficial del impuesto único de segunda categoría en Chile (enero 2027: exento hasta $988.726,50) con ejemplo paso a paso en pesos y UTM.',
  },
  'impuestos-compras-temu-aliexpress-shein-navidad': {
    seoTitle: 'Impuestos Temu, AliExpress y Shein en Chile 2027',
    seoDescription: 'Cuánto pagas de IVA (19%) y arancel aduanero al comprar en Temu, AliExpress o Shein desde Chile en 2027 con las nuevas reglas de Aduanas y SII.',
  },
  'part-time-20-horas-sueldo-liquido': {
    seoTitle: 'Sueldo part time 20 horas 2027 en Chile: líquido real',
    seoDescription: 'Calcula cuánto gana en bruto y líquido un part time de 20 horas semanales en Chile en 2027 (proporcional al sueldo mínimo legal y AFP/salud).',
  },
  'pension-alimenticia-2026-ejemplo-calculo': {
    seoTitle: 'Pensión alimenticia 2027: ejemplo de cálculo en UTM',
    seoDescription: 'Ejemplo paso a paso de pensión alimenticia mínima en Chile 2027 (40% y 30% del IMM), conversión a UTM y qué pasa ante reajuste del sueldo.',
  },
  'pgu-aumento-septiembre-2026-75-anos': {
    seoTitle: 'PGU tramo 75+ (2026) y aumento 65+ en septiembre 2027',
    seoDescription: 'Resumen del alza de PGU a 75 años o más (sep 2026) y guía para el tramo final de 65 años y más que parte en septiembre de 2027 (Ley 21.735).',
  },
  'ppm-2026-calcular-independientes': {
    seoTitle: 'PPM 2027 independientes: tasas y cálculo mensual F29',
    seoDescription: 'Qué son los Pagos Provisionales Mensuales (PPM) en Chile 2027, cómo calcular el porcentaje obligatorio y dónde declararlos en el F29 del SII.',
  },
  'reajuste-sector-publico-2027-bono-termino-conflicto': {
    seoTitle: 'Reajuste sector público 2027: 4,6% y bonos (Ley 21.866)',
    seoDescription: 'Ley 21.866 publicada: reajuste de 2,3% en dic 2026 y 2,3% en sep 2027, bono término de conflicto ($180.000/$90.000), vacaciones y aguinaldos.',
  },
  'seguro-cesantia-cuanto-pagan-por-mes-2026': {
    seoTitle: 'Seguro de cesantía AFC 2027: cuánto pagan por mes',
    seoDescription: 'Tabla de porcentajes por mes del Seguro de Cesantía AFC en Chile (70%, 55%, 45%, 40%, 35%, 30%) con topes FCS vigentes y actualización mar 2027.',
  },
  'subsidio-electrico-2026-resultados-descuento-cuenta': {
    seoTitle: 'Subsidio Eléctrico 2026 resultados (ver etapa 2027)',
    seoDescription: 'Registro de resultados 2026 del Subsidio Eléctrico. Revisa montos oficiales y calendario de la 6ª convocatoria (descuento desde marzo 2027).',
  },
  'sueldo-part-time-30-horas-2026-minimo-proporcional': {
    seoTitle: 'Sueldo part time 30 horas (ref. 2026 y enlace a 2027)',
    seoDescription: 'Detalle del sueldo mínimo proporcional de 30 horas en 2026 ($395.395 bruto). Revisa el cálculo actualizado a 2027 en nuestra calculadora.',
  },
  'uf-a-pesos-chilenos-2026-cuanto-es': {
    seoTitle: 'UF a pesos chilenos 2027: qué es y valores referencia',
    seoDescription: 'Cómo convertir UF a pesos chilenos al valor diario del Banco Central en 2027, tabla de equivalencias rápidas y cómo se reajusta cada mes por IPC.',
  },
  'vacaciones-proporcionales-2026-calcular': {
    seoTitle: 'Vacaciones proporcionales 2027: cómo calcular pago',
    seoDescription: 'Fórmula paso a paso de vacaciones proporcionales en Chile 2027 según DT (1,25 días hábiles por mes trabajado) y ejemplo numérico en pesos.',
  },
  'vacaciones-proporcionales-guia': {
    seoTitle: 'Guía de vacaciones proporcionales en Chile 2027 (DT)',
    seoDescription: 'Aprende cómo se acumulan y pagan tus vacaciones proporcionales al terminar un contrato en Chile en 2027 según Dictámenes de la Dirección del Trabajo.',
  },
  'impuesto-primera-categoria-2027-calendario': {
    seoTitle: 'Impuesto Primera Categoría 2027: tasas y calendario', // 51
    seoDescription: 'Tasas del IDPC 2027–2029: 14 A de 27 % a 23 % y Pro Pyme 14 D N.º 3 de 12,5 % a 23 %, rebaja PPM y qué año declara cada Operación Renta.',
  },
  'decreto-68-oguc-2027-densidad-estacionamientos': {
    seoTitle: 'D.S. 68 OGUC: densidad y estacionamientos 2027', // 49
    seoDescription: 'Qué cambia el D.S. 68 de 2026: densidad 2,8 y 1,4 hab/vivienda, rebaja de estacionamientos hasta 50 %, conjunto armónico desde 2.500 m² y transición.',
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
