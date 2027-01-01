// ============================================
// CONSTANTES CHILE 2026
// ----------------------------------------------
// Los valores monetarios diarios (UF, UTM, dólar)
// vienen de `snapshot.json`, que se actualiza
// automáticamente por GitHub Action.
//
// Las constantes regulatorias (tasas AFP, tramos
// de impuesto, topes legales, etc.) se mantienen
// aquí. Actualizar manualmente cuando cambie la
// ley o circular del SII / Superintendencia.
// ============================================

import snapshot from './snapshot.json';

/** Fecha de observación de un indicador (YYYY-MM-DD), no la del generate del snapshot. */
function observedAsOf(
  key:
    | 'dolarObservado'
    | 'euro'
    | 'pesoArgentino'
    | 'realBrasileno'
    | 'solPeruano'
    | 'pesoColombiano'
    | 'pesoMexicano'
    | 'boliviano'
    | 'uf'
    | 'utm',
): string {
  const map = (snapshot as { observedAsOf?: Partial<Record<string, string>> }).observedAsOf;
  const obs = map?.[key];
  if (obs && /^\d{4}-\d{2}-\d{2}$/.test(obs)) return obs;
  return snapshot.asOf.split('T')[0];
}

import tmcSnapshot from './tmc-snapshot.json';

/**
 * Ingreso mínimo mensual (IMM) por fecha de vigencia.
 *
 * Ley 21.830 art. 1: $553.553 desde el 01-05-2026; desde el 01-01-2027 se
 * reajusta por el IPC acumulado (INE) entre el 01-05-2026 y el 31-12-2026, y
 * el art. 6 exige un decreto de Hacienda a más tardar el 15-01-2027 con los
 * montos resultantes. Al publicarse el decreto se agrega una línea con
 * `vigente_desde: '2027-01-01'`; no se proyecta el monto antes.
 * Fuente: BCN https://www.bcn.cl/leychile/navegar?idNorma=1225354
 *
 * `INGRESO_MINIMO` sigue exponiendo los mismos campos, pero cada uno lee el
 * tramo vigente hoy en Chile (mismo patrón que `JORNADA_LEGAL.actual`).
 */
export interface TramoIngresoMinimo {
  /** ISO AAAA-MM-DD, fecha de Chile continental. */
  vigente_desde: string;
  ley: string;
  /** Mayores de 18 y hasta 65 años. */
  mensual: number;
  /** Menores de 18 y mayores de 65 años. */
  menor_18_mayor_65: number;
  /** Fines no remuneracionales. */
  no_remuneracional: number;
  /** Mensual ÷ 20 días. */
  jornal: number;
  /** Valor hora ordinaria con la jornada vigente en `hora_vigente_desde`. */
  hora: number;
  hora_vigente_desde: string;
  /** Magallanes, Aysén (106% del nacional). */
  zona_extrema: number;
}

export const CALENDARIO_INGRESO_MINIMO: readonly TramoIngresoMinimo[] = [
  {
    vigente_desde: '2026-05-01', // Ley 21.830 (DO 22-06-2026), DT w3-article-60141
    ley: '21.830',
    mensual: 553553,
    menor_18_mayor_65: 412938,
    no_remuneracional: 356815,
    jornal: 27678, // 553553 / 20 días
    // Valor hora ordinaria del IMM con jornada de 42 h (vigente desde 26-04-2026,
    // Ley 21.561): 553.553 ÷ 30 × 28 ÷ 168 = 3.075,29.
    // Fuente: DT, https://www.dt.gob.cl/portal/1628/w3-article-95182.html (act. 28-04-2026).
    hora: 3075.29,
    hora_vigente_desde: '2026-05-01', // ISO; IMM $553.553 (Ley 21.830, desde 01-05-2026) con jornada de 42 h (Ley 21.561, desde 26-04-2026)
    zona_extrema: 586766,
  },
  // { vigente_desde: '2027-01-01', ... } ← montos del decreto de Hacienda (Ley 21.830 art. 6).
];

/** Tramo del ingreso mínimo vigente en la fecha (default: hoy en Chile). */
export function getIngresoMinimoVigente(fecha: Date = new Date()): TramoIngresoMinimo {
  const hoy = fechaISOChile(fecha);
  let vigente = CALENDARIO_INGRESO_MINIMO[0];
  for (const tramo of CALENDARIO_INGRESO_MINIMO) {
    if (tramo.vigente_desde <= hoy) vigente = tramo;
    else break;
  }
  return vigente;
}

/**
 * Aviso legal mientras no exista un tramo 2027 en `CALENDARIO_INGRESO_MINIMO`.
 * Ley 21.830, art. 6: el decreto de Hacienda que fija el reajuste por IPC
 * acumulado mayo–diciembre 2026 debe dictarse a más tardar el 15-01-2027.
 */
export const AVISO_INGRESO_MINIMO_2027 =
  'Monto 2027 en actualización por decreto (plazo legal hasta el 15 de enero de 2027 según IPC mayo–dic 2026; valor vigente mientras se publica el decreto: $553.553)';

/** Devuelve el aviso de actualización del IMM 2027 mientras falte el tramo legal. */
export function getAvisoIngresoMinimo2027(): string | null {
  const hayTramo2027 = CALENDARIO_INGRESO_MINIMO.some(
    (tramo) => tramo.vigente_desde >= '2027-01-01',
  );
  return hayTramo2027 ? null : AVISO_INGRESO_MINIMO_2027;
}

export const INGRESO_MINIMO = {
  get mensual() {
    return getIngresoMinimoVigente().mensual;
  },
  get vigente_desde() {
    return getIngresoMinimoVigente().vigente_desde;
  },
  get ley() {
    return getIngresoMinimoVigente().ley;
  },
  get menor_18_mayor_65() {
    return getIngresoMinimoVigente().menor_18_mayor_65;
  },
  get no_remuneracional() {
    return getIngresoMinimoVigente().no_remuneracional;
  },
  get jornal() {
    return getIngresoMinimoVigente().jornal;
  },
  get hora() {
    return getIngresoMinimoVigente().hora;
  },
  get hora_vigente_desde() {
    return getIngresoMinimoVigente().hora_vigente_desde;
  },
  get zona_extrema() {
    return getIngresoMinimoVigente().zona_extrema;
  },
  calendario: CALENDARIO_INGRESO_MINIMO,
};

// ============================================
// Indicadores económicos (auto-actualizados)
// ============================================
//
// Estos objetos exponen el último snapshot. Para acceder al valor
// en vivo dentro de componentes React, usar `useValues()` que va
// a /api/values y prefiere fuentes externas si responden.

export const UF = {
  valor: snapshot.uf,
  fecha_actualizacion: snapshot.asOf.split('T')[0],
};

export const UTM = {
  valor: snapshot.utm,
  fecha_actualizacion: snapshot.asOf.split('T')[0],
};

export const DOLAR = {
  observado: snapshot.dolarObservado,
  venta: Math.round(snapshot.dolarObservado * 1.0065 * 100) / 100,
  /** Día de la observación BCCh/CMF, no el `asOf` del job. */
  fecha_actualizacion: observedAsOf('dolarObservado'),
};

/**
 * Paridad EUR/CLP (Euro observado).
 *
 * El snapshot diario incluye el valor desde mindicador.cl/euro y/o
 * la serie del Banco Central F072.CLP.EUR.N.O.D. Si por alguna razón
 * el snapshot no tiene EUR (versiones previas), se deriva del dólar
 * con un premium histórico de ~1.08 como respaldo.
 */
const EUR_PREMIUM_VS_USD_FALLBACK = 1.08;
const snapshotEuro = (snapshot as { euro?: number }).euro;

export const EURO = {
  valor:
    typeof snapshotEuro === 'number' && snapshotEuro > 0
      ? snapshotEuro
      : Math.round(snapshot.dolarObservado * EUR_PREMIUM_VS_USD_FALLBACK * 100) / 100,
  /** Día de la observación BCCh, no el `asOf` del job. */
  fecha_actualizacion: observedAsOf('euro'),
};

/**
 * Tipo de cambio nominal ARS→CLP (pesos chilenos por 1 peso argentino).
 * Serie BCCh F072.CLP.ARS.N.O.D — carácter **referencial** (no Diario Oficial).
 * El lead de la calculadora solo muestra este valor si la fuente del snapshot
 * no es `fallback` (ver E-050 / update-values).
 */
export const PESO_ARGENTINO = {
  valor: (snapshot as { pesoArgentino?: number }).pesoArgentino ?? 0,
  /** Día de la observación BCCh (serie F072), no el `asOf` del job. */
  fecha_actualizacion: observedAsOf('pesoArgentino'),
  /** Fuente del valor en snapshot.sources; `fallback` nunca se presenta como «hoy». */
  fuente_snapshot: ((snapshot as { sources?: { pesoArgentino?: string } }).sources?.pesoArgentino ??
    'fallback') as string,
  serie: 'F072.CLP.ARS.N.O.D' as const,
  referencial: true as const,
  fuente:
    'https://si3.bcentral.cl/siete/ES/Siete/Cuadro/CAP_TIPO_CAMBIO/MN_TIPO_CAMBIO4/TCB_520_TIPO_CAMBIO_NOMINAL?idSerie=F072.CLP.ARS.N.O.D',
};

/**
 * Monedas de viaje BCCh (serie F072.CLP.<ISO>.N.O.D, CLP por 1 unidad, referencial).
 * Mismo gate que PESO_ARGENTINO: `fallback`/`unknown` nunca se presenta como «hoy».
 */
function divisaViaje<S extends string>(
  key: 'realBrasileno' | 'solPeruano' | 'pesoColombiano' | 'pesoMexicano' | 'boliviano',
  serie: S,
) {
  const snap = snapshot as {
    realBrasileno?: number;
    solPeruano?: number;
    pesoColombiano?: number;
    pesoMexicano?: number;
    boliviano?: number;
    sources?: Partial<Record<string, string>>;
  };
  return {
    valor: snap[key] ?? 0,
    fecha_actualizacion: observedAsOf(key),
    fuente_snapshot: (snap.sources?.[key] ?? 'fallback') as string,
    serie,
    referencial: true as const,
    fuente: `https://si3.bcentral.cl/siete/ES/Siete/Cuadro/CAP_TIPO_CAMBIO/MN_TIPO_CAMBIO4/TCB_520_TIPO_CAMBIO_NOMINAL?idSerie=${serie}`,
  };
}

export const REAL_BRASILENO = divisaViaje('realBrasileno', 'F072.CLP.BRL.N.O.D');
export const SOL_PERUANO = divisaViaje('solPeruano', 'F072.CLP.PEN.N.O.D');
export const PESO_COLOMBIANO = divisaViaje('pesoColombiano', 'F072.CLP.COP.N.O.D');
export const PESO_MEXICANO = divisaViaje('pesoMexicano', 'F072.CLP.MXN.N.O.D');
// BCCh identifica al boliviano (ISO BOB) con BOL en sus códigos de serie.
export const BOLIVIANO = divisaViaje('boliviano', 'F072.CLP.BOL.N.O.D');

// ============================================
// Constantes regulatorias (manuales)
// ============================================

export const AFP = {
  // SIS 1,62% desde remuneraciones de abril 2026 (Oficio Ord. N° 7429 SP
  // del 14-abr-2026, Superintendencia de Pensiones). Antes 1,15%.
  // Desde remuneraciones de agosto 2026 el SIS se financia dentro del
  // 2,5% del Seguro Social (Ley 21.735, ChileAtiende 130987); este valor
  // es la referencia abr–jun; para el cargo patronal separado usar
  // getSisEmpleadorSeparado(fecha): julio sube a 2,00% (SP 12677/12934).
  // La SP fija el SIS en 1,78% desde
  // ago-2026 como parte de ese 2,5%, no como cargo adicional
  // (docs/research/cierre-plan-q4-2026.md §5).
  capital: { nombre: 'Capital', comision: 1.44, sis: 1.62 },
  cuprum: { nombre: 'Cuprum', comision: 1.44, sis: 1.62 },
  habitat: { nombre: 'Habitat', comision: 1.27, sis: 1.62 },
  modelo: { nombre: 'Modelo', comision: 0.58, sis: 1.62 },
  planvital: { nombre: 'PlanVital', comision: 1.16, sis: 1.62 },
  provida: { nombre: 'ProVida', comision: 1.45, sis: 1.62 },
  uno: { nombre: 'Uno', comision: 0.46, sis: 1.62 },
};

/**
 * Tasa SIS que cotizan las y los trabajadores independientes (Ley 21.133)
 * en la Operación Renta, por año tributario, sobre la renta imponible
 * (80% de los honorarios brutos, con tope imponible).
 *
 * Se usa la tasa que aplica el SII, que determina el monto en la Operación Renta.
 * - AT2025: SII, ejemplos de cálculo previsional Operación Renta 2025
 *   (https://www.sii.cl/destacados/renta/2025/ejemplo_pamela_cotizaciones_2025.pdf):
 *   SIS 1,50% sobre la base imponible.
 * - AT2026: SII, Guía Práctica Renta 2026, p. 60 ("1,5% de la base imponible
 *   de cotizaciones") y ejemplos p. 64 (1,50%)
 *   (https://www.sii.cl/servicios_online/renta/guia_practica_renta_2026.pdf).
 *   La SP publica 1,49% para el AT2026
 *   (https://www.spensiones.cl/portal/institucional/594/w3-propertyvalue-9917.html);
 *   no se adopta por tener una sola fuente (ver docs/research/cierre-plan-q4-2026.md).
 *
 * Es un % de la base imponible anual, no del bruto de la boleta: no es
 * comparable con `RETENCION_HONORARIOS_DISTRIBUCION[].sis` (reparto de la
 * retención sobre el bruto, por año comercial).
 *
 * Distinto de `AFP[].sis` (cargo del empleador en dependientes). Las
 * cotizaciones mensuales voluntarias de independientes usan la tasa
 * mensual vigente (1,78% desde ago-2026, misma ficha SP), no esta tabla.
 */
export const SIS_INDEPENDIENTES_POR_ANIO_TRIBUTARIO = {
  2025: 1.5,
  2026: 1.5,
} as const;

export type AnioTributarioSISIndependientes =
  keyof typeof SIS_INDEPENDIENTES_POR_ANIO_TRIBUTARIO;

/**
 * Tasa SIS de independientes para el año tributario indicado. Si el año
 * aún no tiene tasa publicada, usa la última publicada (`anioAplicado`
 * lo indica); antes del primer año con tasa usa ese primer año.
 */
export function getTasaSISIndependientes(anioTributario?: number): {
  tasa: number;
  anioAplicado: AnioTributarioSISIndependientes;
} {
  const anios = Object.keys(SIS_INDEPENDIENTES_POR_ANIO_TRIBUTARIO)
    .map(Number)
    .sort((a, b) => a - b) as AnioTributarioSISIndependientes[];
  const ultimo = anios[anios.length - 1];
  let anioAplicado = ultimo;
  if (anioTributario !== undefined && Number.isFinite(anioTributario)) {
    anioAplicado = anios[0];
    for (const anio of anios) {
      if (anio <= anioTributario) anioAplicado = anio;
    }
  }
  return { tasa: SIS_INDEPENDIENTES_POR_ANIO_TRIBUTARIO[anioAplicado], anioAplicado };
}

/** SIS patronal separado (%), según el mes de remuneración.
 * SP Oficios 7429 (14-04-2026), 12677 (08-07-2026) y 12934 (10-07-2026).
 * https://www.previred.com/wp-content/uploads/2026/07/Indicadores-Previsionales-Previred-Julio-2026.pdf
 * Desde agosto se financia dentro del escalón Ley 21.735 (ChileAtiende 130987).
 */
export function getSisEmpleadorSeparado(fecha: Date = new Date()): number {
  if (getEscalonSeguroSocialPrevisional(fecha).incluyeSIS) return 0;
  if (fecha.getTime() >= fechaLocal('2026-07-01').getTime()) return 2;
  return AFP.uno.sis;
}

export const SALUD = {
  fonasa: {
    tasa: 7,
    /**
     * Umbrales vigentes desde 01-05-2026 (fonasa.gob.cl/tramos).
     * La cotización legal es 7% única para todos los tramos; no existe
     * cotización diferenciada por tramo.
     * Ley 18.469 art. 29 (Ley 19.650 art. 2 N° 3): B ≤ IMM; C ≤ 1,46 IMM.
     * https://www.bcn.cl/leychile/navegar?idNorma=149846
     */
    tramos: {
      a: { nombre: 'A', descripcion: 'Sin ingresos / causantes de SUF' },
      b: { nombre: 'B', get ingresoMaximoCLP() { return INGRESO_MINIMO.mensual; } },
      c: {
        nombre: 'C',
        get ingresoMinimoCLP() { return INGRESO_MINIMO.mensual + 1; },
        get ingresoMaximoCLP() { return Math.floor(INGRESO_MINIMO.mensual * 1.46); },
      },
      d: {
        nombre: 'D',
        get ingresoMinimoCLP() { return Math.floor(INGRESO_MINIMO.mensual * 1.46) + 1; },
      },
    },
  },
  isapre: {
    tasa_minima: 7,
  },
  /**
   * Tope imponible AFP/Salud 2026: 90 UF mensuales.
   * Fuente: Superintendencia de Pensiones, Res. Exenta 237 (feb 2026).
   * (Antes de la reforma este tope era 87,8 UF; en 2025 era 84,3 UF.
   * En enero 2026 fue 89,9 UF; desde el 1 de febrero 2026 es 90 UF.)
   * Se ajusta anualmente por la variación real de las remuneraciones.
   */
  tope_imponible: 90,
};

export const SEGURO_CESANTIA = {
  contrato_indefinido: {
    trabajador: 0.6,
    /**
     * Aporte empleador a la cuenta individual de cesantía.
     * Reforma previsional (Ley 21.735) aumenta gradualmente el aporte
     * del empleador desde 1,5% (parte CIC) hasta 8,5% en 2033, sumado
     * al 0,8% del Fondo Solidario. Para el cálculo del seguro de
     * cesantía mantenemos el 2,4% original (1,6% CIC + 0,8% FCS) que
     * es la cifra correcta en este contexto. La nueva cotización
     * adicional de la reforma va a un seguro social separado, no al
     * seguro de cesantía.
     */
    empleador: 2.4,
  },
  contrato_plazo_fijo: {
    trabajador: 0,
    empleador: 3.0,
  },
  /** Tope imponible cesantía 2026: 135,2 UF desde feb 2026
   * (Res. Exenta N° 236 del 10-02-2026, Superintendencia de Pensiones).
   * Histórico: 135,1 UF (ene 2026) → 135,2 UF (desde feb 2026). */
  tope_imponible: 135.2,
};

/**
 * Beneficios del Seguro de Cesantía (Ley 19.728).
 *
 * Cuenta Individual de Cesantía (CIC) — ChileAtiende ficha 62932
 * https://www.chileatiende.gob.cl/fichas/62932-seguro-de-cesantia
 * "entre 1 y 13 pagos, según el saldo en su cuenta y el promedio de
 * sus últimas remuneraciones. El primer pago equivale al 70% del
 * promedio de sus últimas 5 remuneraciones si tuvo plazo fijo y 10 si
 * su contrato fue indefinido. Desde el segundo pago en adelante, los
 * montos disminuirán progresivamente (60%, 45%, 40%, 35%, 30%) hasta
 * agotar el saldo." Desde el 6° pago el 30% se repite.
 * Cotizaciones mínimas para cobrar CIC: 10 (indefinido / casa
 * particular) o 5 (plazo fijo, obra o servicio), cualquier causal.
 *
 * Fondo de Cesantía Solidario (FCS) — ChileAtiende ficha 36646 y
 * afc.cl. Solo si el saldo CIC no alcanza para cubrir al menos 5
 * pagos; exige causal con derecho (necesidades de la empresa, quiebra,
 * vencimiento del plazo, conclusión de la obra, caso fortuito/fuerza
 * mayor), 10 cotizaciones en los últimos 24 meses (las 3 últimas
 * continuas con el mismo empleador) e inscripción en la Bolsa
 * Nacional de Empleo. Cinco pagos mensuales que se financian primero
 * con el saldo CIC y se complementan con el Fondo.
 *
 * Porcentajes/mínimos/máximos FCS vigentes hasta el 28-02-2027
 * (Res. Ex. N°383 SP del 06-03-2026).
 */
export const SEGURO_CESANTIA_BENEFICIOS = {
  cic: {
    /** % del promedio de remuneraciones por pago (último se repite). */
    porcentajes: [70, 60, 45, 40, 35, 30],
    maxPagos: 13,
    minCotizaciones: { indefinido: 10, plazoFijo: 5 },
  },
  fcs: {
    vigenteHasta: '2027-02-28',
    minCotizaciones24m: 10,
    ultimasContinuasMismoEmpleador: 3,
    pagos: 5,
    indefinido: {
      porcentajes: [70, 60, 45, 40, 35],
      minimos: [301201, 258171, 193629, 172115, 150602],
      maximos: [1004003, 860574, 645429, 573718, 502002],
    },
    plazoFijo: {
      porcentajes: [60, 40, 35, 30, 30],
      minimos: [258161, 172115, 150602, 129085, 129085],
      maximos: [860574, 573718, 502002, 430288, 430288],
    },
  },
} as const;

/**
 * Desocupación nacional del INE (Encuesta Nacional de Empleo, ENE).
 * Contexto editorial del checklist de despido (brief 2026-10-29).
 * Se actualiza con cada boletín mensual o se quita el callout: el trimestre
 * octubre-diciembre 2026 sale a fines de enero.
 * Fuente: INE, boletín ENE n.º 338 (30-12-2026).
 */
export const DESEMPLEO_INE = {
  /** Tasa de desocupación nacional (%). */
  tasa: 9.7,
  trimestre: 'septiembre-noviembre de 2026',
  /** Personas desocupadas. */
  desocupados: 1008358,
  boletin: 338,
  /** Fecha de publicación del boletín (ISO). */
  publicado: '2026-12-30',
  /** Plazo para revisar el dato siguiente (ISO); no es la fecha exacta del INE. */
  proximaPublicacion: '2027-01-31',
  fuente:
    'https://www.ine.gob.cl/docs/default-source/ocupacion-y-desocupacion/boletines/2026/nacional/ene-nacional-338.pdf',
} as const;

/**
 * Parsea una fecha 'YYYY-MM-DD' como medianoche **local** (no UTC).
 * `new Date('2026-08-01')` se interpreta como UTC y en Chile (UTC-3/4)
 * corresponde a la noche del día anterior, lo que adelantaba ~3 h el
 * cambio de vigencia. Se usa en todos los calendarios por fecha.
 */
export const fechaLocal = (iso: string): Date => new Date(`${iso}T00:00:00`);

/**
 * Tasa de cotización total del empleador creada por la Ley 21.735
 * (reforma de pensiones). El empleador aporta un porcentaje adicional
 * sobre la base imponible que se incrementa cada 1° de agosto desde
 * 2025 hasta 2033.
 *
 * Fuente: ChileAtiende — Aportes del empleador al sistema de pensiones
 * https://www.chileatiende.gob.cl/fichas/130987-aportes-del-empleador-al-sistema-de-pensiones
 * "Desde las remuneraciones de agosto de 2026, el empleador deberá
 * cotizar un total del 3,5 %: 2,5 % corresponde al Seguro Social
 * Previsional (que incluye el Seguro de Invalidez y Sobrevivencia,
 * ahora recaudado por el IPS), 0,9 % a la CRP y 0,1 % a la cuenta de
 * capitalización individual."
 *
 * `incluyeSIS` indica que el SIS se financia dentro del escalón (2,5%
 * del Seguro Social) y no debe cobrarse por separado. Hasta julio de
 * 2026 el aporte es 1,0% y el SIS vigente se paga aparte.
 *
 * Para evitar tener que actualizar manualmente la tasa cada agosto,
 * el código debe llamar siempre a `getEscalonSeguroSocialPrevisional()`
 * o `getSeguroSocialPrevisionalVigente()` (definidos más abajo en este
 * archivo). El alias `tasaVigente2026` se mantiene **solo** por
 * compatibilidad con código que aún consulta directamente el valor —
 * apunta dinámicamente a la tasa vigente según la fecha del sistema,
 * así también se actualiza solo.
 */
export const SEGURO_SOCIAL_PREVISIONAL = {
  /** Calendario de tasas de aporte empleador (% sobre imponible). */
  calendario: [
    { vigenteDesde: '2025-08-01', tasa: 1.0, incluyeSIS: false },
    { vigenteDesde: '2026-08-01', tasa: 3.5, incluyeSIS: true },
    { vigenteDesde: '2027-08-01', tasa: 4.25, incluyeSIS: true },
    { vigenteDesde: '2028-08-01', tasa: 5.0, incluyeSIS: true },
    { vigenteDesde: '2029-08-01', tasa: 5.7, incluyeSIS: true },
    { vigenteDesde: '2030-08-01', tasa: 6.4, incluyeSIS: true },
    { vigenteDesde: '2031-08-01', tasa: 7.1, incluyeSIS: true },
    { vigenteDesde: '2032-08-01', tasa: 7.8, incluyeSIS: true },
    { vigenteDesde: '2033-08-01', tasa: 8.5, incluyeSIS: true },
  ],
  /**
   * Tasa vigente — alias dinámico que apunta al primer escalón del
   * calendario que está en vigor a la fecha actual. Antes era
   * `tasaVigente2026: 1.0` (constante, requería actualización manual
   * cada agosto). Ahora se calcula con `getSeguroSocialPrevisionalVigente()`,
   * que también es la fuente preferida para nuevo código.
   *
   * @deprecated Usa `getSeguroSocialPrevisionalVigente(fecha)`.
   */
  get tasaVigente2026(): number {
    return getSeguroSocialPrevisionalVigente();
  },
};

/**
 * Devuelve el escalón del aporte empleador de la Ley 21.735 vigente
 * en la fecha indicada: la tasa total y si el SIS ya está incluido
 * en ella.
 *
 * El calendario sube cada 1° de agosto desde 2025 hasta 2033. Si la
 * fecha es anterior a 2025-08-01, retorna `{ tasa: 0, incluyeSIS: false }`
 * (la tasa entra en vigor con el primer escalón). Si la fecha es
 * posterior a 2033-08-01, retorna la tasa máxima (8,5%).
 *
 * @param fecha Fecha para la cual obtener el escalón. Default: ahora.
 *
 * @example
 *   getEscalonSeguroSocialPrevisional(new Date('2026-07-31'))  // { tasa: 1.0, incluyeSIS: false }
 *   getEscalonSeguroSocialPrevisional(new Date('2026-08-01'))  // { tasa: 3.5, incluyeSIS: true }
 *   getEscalonSeguroSocialPrevisional(new Date('2034-01-01'))  // { tasa: 8.5, incluyeSIS: true }
 */
export function getEscalonSeguroSocialPrevisional(fecha: Date = new Date()): {
  tasa: number;
  incluyeSIS: boolean;
} {
  const t = fecha.getTime();

  // El calendario está ordenado cronológicamente. Buscamos el último
  // escalón cuyo `vigenteDesde` sea <= a la fecha solicitada.
  let vigente = { tasa: 0, incluyeSIS: false };
  for (const escalon of SEGURO_SOCIAL_PREVISIONAL.calendario) {
    if (fechaLocal(escalon.vigenteDesde).getTime() <= t) {
      vigente = { tasa: escalon.tasa, incluyeSIS: escalon.incluyeSIS };
    } else {
      break;
    }
  }
  return vigente;
}

/**
 * Devuelve la tasa de aporte del empleador (Ley 21.735) vigente en la
 * fecha indicada. Atajo sobre `getEscalonSeguroSocialPrevisional` para
 * quien solo necesita el porcentaje.
 *
 * @param fecha Fecha para la cual obtener la tasa. Default: ahora.
 * @returns Tasa porcentual (1.0 = 1%, 3.5 = 3,5%).
 *
 * @example
 *   getSeguroSocialPrevisionalVigente(new Date('2026-07-31'))  // 1.0
 *   getSeguroSocialPrevisionalVigente(new Date('2026-08-01'))  // 3.5
 *   getSeguroSocialPrevisionalVigente(new Date('2034-01-01'))  // 8.5
 */
export function getSeguroSocialPrevisionalVigente(fecha: Date = new Date()): number {
  return getEscalonSeguroSocialPrevisional(fecha).tasa;
}

export const GRATIFICACION = {
  porcentaje: 25,
  tope_475_inm: 4.75,
};

export const HORAS_EXTRA = {
  recargo_normal: 50,
  /** Máximo 2 horas extra diarias (Art. 31 CdT). */
  tope_diario: 2,
};

/**
 * Jornada laboral ordinaria máxima (art. 22 CdT).
 *
 * Calendario Ley 21.561 ("Ley 40 horas"), art. 1.º transitorio:
 *  - Desde 26-04-2024: 44 h/semana.
 *  - Desde 26-04-2026: 42 h. ← VIGENTE al 29-10-2026.
 *  - Desde 26-04-2028: 40 h.
 * Fuentes: DT https://dt.gob.cl/portal/1626/w3-article-129225.html ;
 * BCN https://www.bcn.cl/leychile/navegar?idNorma=1191554
 *
 * `JORNADA_LEGAL.actual` ya no es un número fijo: es un getter que lee
 * `calendario` con la fecha de hoy en Chile, así que el 26-04-2028 pasa
 * a 40 sin editar este archivo. Para cálculos con fecha propia, usar
 * `getJornadaLegalVigente(fecha)`.
 */
export interface TramoJornadaLegal {
  /** ISO AAAA-MM-DD, fecha de Chile continental. */
  vigenteDesde: string;
  horas: number;
}

const CALENDARIO_JORNADA_LEGAL: readonly TramoJornadaLegal[] = [
  { vigenteDesde: '1900-01-01', horas: 48 },
  { vigenteDesde: '2005-01-01', horas: 45 },
  { vigenteDesde: '2024-04-26', horas: 44 },
  { vigenteDesde: '2026-04-26', horas: 42 },
  { vigenteDesde: '2028-04-26', horas: 40 },
];

/**
 * Fecha calendario (AAAA-MM-DD) en America/Santiago. Evita que en el
 * servidor (UTC) el cambio se adelante a las 20:00/21:00 del día anterior.
 */
export function fechaISOChile(fecha: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Santiago',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(fecha);
}

/** Tramo del calendario vigente en la fecha indicada (default: hoy en Chile). */
export function getTramoJornadaLegal(fecha: Date = new Date()): TramoJornadaLegal {
  const hoy = fechaISOChile(fecha);
  let vigente = CALENDARIO_JORNADA_LEGAL[0];
  for (const tramo of CALENDARIO_JORNADA_LEGAL) {
    if (tramo.vigenteDesde <= hoy) vigente = tramo;
    else break;
  }
  return vigente;
}

/**
 * Horas semanales de la jornada ordinaria máxima vigente en la fecha.
 *
 * @example
 *   getJornadaLegalVigente(new Date('2026-10-29T12:00:00-03:00')) // 42
 *   getJornadaLegalVigente(new Date('2028-04-26T12:00:00-04:00')) // 40
 */
export function getJornadaLegalVigente(fecha: Date = new Date()): number {
  return getTramoJornadaLegal(fecha).horas;
}

/** Próximo cambio anunciado después de la fecha, o null si no hay. */
export function getProximoCambioJornada(fecha: Date = new Date()): TramoJornadaLegal | null {
  const hoy = fechaISOChile(fecha);
  return CALENDARIO_JORNADA_LEGAL.find((t) => t.vigenteDesde > hoy) ?? null;
}

export const JORNADA_LEGAL = {
  /** Jornada vigente hoy (42 h desde el 26-04-2026; 40 h desde el 26-04-2028). */
  get actual(): number {
    return getJornadaLegalVigente();
  },
  calendario: CALENDARIO_JORNADA_LEGAL,
};

/**
 * Trabajadoras/es de casa particular (Código del Trabajo, Libro I, Cap. V).
 * El ingreso mínimo es el general (art. 44 inc. 3, por Ley 20.279) y no
 * existe asignación legal propia del régimen.
 *
 * - Indemnización a todo evento: aporte del empleador de 1,11% de la
 *   remuneración mensual imponible, durante 11 años por trabajador
 *   (art. 163 inc. final letras a y b CdT).
 * - Seguro de cesantía: 3% íntegro de cargo del empleador, sin distinguir
 *   duración del contrato (2,2% cuenta individual + 0,8% Fondo Solidario).
 *   La trabajadora no aporta. Fuente: DT, minisitio Trabajo en casa particular.
 * - Desahucio: 30 días de aviso o indemnización equivalente a la última
 *   remuneración mensual devengada (art. 161 inc. 2 CdT).
 */
export const CASA_PARTICULAR = {
  indemnizacion_todo_evento: 1.11,
  indemnizacion_todo_evento_anios: 11,
  seguro_cesantia_empleador: {
    cuenta_individual: 2.2,
    fondo_solidario: 0.8,
  },
  desahucio_dias_aviso: 30,
};

export const INDEMNIZACION = {
  dias_por_año: 30,
  tope_años: 11,
  /** Tope imponible 90 UF (Art. 172 CdT). */
  tope_uf_mensual: 90,
};

export const VACACIONES = {
  dias_anuales: 15,
  dias_progresivos: 1,
};

export const PENSION_ALIMENTICIA = {
  tramos: [
    { min: 0, max: 1, porcentaje: 40 },
    { min: 1, max: 4, porcentaje: 30 },
    { min: 4, max: Infinity, porcentaje: 30 },
  ],
};

export const IVA = {
  tasa: 19,
};

export const TOPE_IMPOSITIVO = {
  afp_salud: 90, // UF — 2026 (Superintendencia de Pensiones, Res. 237)
  seguro_cesantia: 135.2, // UF — 2026 (Res. Exenta N° 236, 10-02-2026)
  // Tope de la indemnización (Art. 172 CdT), no de gratificación; la clave
  // se conserva por compatibilidad.
  gratificacion: 90, // UF (Art. 172 CdT)
};

/**
 * Tabla mensual del Impuesto Único de Segunda Categoría (Art. 43 N°1 LIR).
 * Tramos en UTM; `rebaja` es la cantidad a rebajar en UTM (invariante mes
 * a mes: lo que el SII publica en pesos es rebaja_UTM × UTM del mes).
 *
 * Fuente: https://www.sii.cl/valores_y_fechas/impuesto_2da_categoria/impuesto2026.htm
 * (vigente desde 01-11-2026; UTM noviembre 2026 $72.440 según
 * https://www.sii.cl/valores_y_fechas/utm/utm2026.htm)
 * Noviembre 2026: exento hasta $977.940 (13,5 UTM de $72.440); factor 0,04,
 * cantidad a rebajar $39.117,60 (= 0,54 UTM); tramo 310+ factor 0,4, rebaja
 * $2.812.120,80 (= 38,82 UTM).
 * Enero 2027 (revisado el 22-12-2026): mismos factores y rebajas en UTM.
 * https://www.sii.cl/valores_y_fechas/impuesto_2da_categoria/impuesto2027.htm
 * https://www.sii.cl/valores_y_fechas/utm/utm2027.htm
 */
export const IMPUESTO_SEGUNDA_CATEGORIA = {
  tramos: [
    { desde: 0, hasta: 13.5, exento: 0, factor: 0, rebaja: 0 },
    { desde: 13.5, hasta: 30, exento: 13.5, factor: 0.04, rebaja: 0.54 },
    { desde: 30, hasta: 50, exento: 30, factor: 0.08, rebaja: 1.74 },
    { desde: 50, hasta: 70, exento: 50, factor: 0.135, rebaja: 4.49 },
    { desde: 70, hasta: 90, exento: 70, factor: 0.23, rebaja: 11.14 },
    { desde: 90, hasta: 120, exento: 90, factor: 0.304, rebaja: 17.8 },
    { desde: 120, hasta: 310, exento: 120, factor: 0.35, rebaja: 23.32 },
    { desde: 310, hasta: Infinity, exento: 310, factor: 0.4, rebaja: 38.82 },
  ],
};

// UTA = 12 × UTM (derivado del snapshot)
export const UTA_2026 = UTM.valor * 12;

/**
 * Valores UTM mensuales 2026 publicados por el SII (pesos).
 * Fuente: https://www.sii.cl/valores_y_fechas/utm/utm2026.htm
 * Verificado 2026-11-09. Usar para tablas/avisos del mes siguiente;
 * el valor "de hoy" de la calculadora sigue saliendo del snapshot/vivo.
 */
export const UTM_SII_2026: Readonly<Record<number, number>> = {
  1: 69751,
  2: 69611,
  3: 69889,
  4: 69889,
  5: 70588,
  6: 71506,
  7: 71649,
  8: 71649,
  9: 71721,
  10: 72151,
  11: 72440,
  12: 72802,
};

// ============================================
// Subsidio Habitacional DS49 / DS01
// ============================================
/**
 * Montos de subsidio y topes de referencia MINVU (UF).
 * Topes de precio de vivienda por tramo se resuelven en el módulo
 * (TOPE_PROPIEDAD_UF) según ChileAtiende / llamados 2026.
 * subsidioMaximoUF = orden de magnitud del aporte (verificable por llamado).
 */
export const SUBSIDIO_HABITACIONAL = {
  /**
   * DS49 — aporte del Estado: subsidio base 314 UF que puede aumentar
   * según la ubicación de la vivienda, más complementarios (ChileAtiende
   * ficha 37960): localización en zonas urbanas 200 UF; factibilización
   * rural 120 UF; densificación en altura (desde tres pisos) 110 UF;
   * discapacidad 20 u 80 UF; superficie adicional (sobre 37,5 m²) hasta
   * 50 UF; premio al ahorro adicional (más de 10 UF al postular) hasta
   * 30 UF — 1,5 UF por cada UF adicional de ahorro (guía MINVU DS49
   * compra).
   */
  ds49: {
    /** Tope referencial precio vivienda DS49 (general ~950 UF). */
    montoMaximoUF: 950,
    subsidioBaseUF: 314,
    ahorroMinimoUF: 10,
    premioAhorro: { ufPorUfAdicional: 1.5, topeUF: 30 },
    complementarios: {
      localizacionUF: 200,
      factibilizacionRuralUF: 120,
      densificacionAlturaUF: 110,
      discapacidadUF: [20, 80],
      superficieAdicionalMaxUF: 50,
    },
  },
  ds01: {
    /** Tope T3 general 2.200 UF (ChileAtiende DS1 T3). */
    montoMaximoUF: 2200,
    tramo1: { ingresoMaximoUF: 15, subsidioMaximoUF: 600 },
    tramo2: { ingresoMaximoUF: 22, subsidioMaximoUF: 450 },
    /**
     * ChileAtiende ficha 5436 informa "monto promedio de subsidio de
     * 270 UF, para todas las regiones" (consulta 26-09-2026).
     */
    tramo3: { ingresoMaximoUF: 90, subsidioMaximoUF: 270 },
  },
};

// ============================================
// Bono Bodas de Oro (Ley 20.506)
// Beneficio único entregado a parejas que cumplen 50 años de
// matrimonio. Pago fijo por cada cónyuge, reajustado por el IPS.
// ============================================
export const BONO_BODAS_ORO = {
  /**
   * Montos vigentes por fecha de solicitud (reajuste 100% IPC cada
   * octubre). Fuente: ChileAtiende — Bono Bodas de Oro (IPS)
   * https://www.chileatiende.gob.cl/fichas/5369-bono-bodas-de-oro
   * "A partir del 1 de octubre de 2026, el valor del bono es de
   * $482.295... Se entrega una sola vez en dos cuotas ($241.148 para
   * la mujer y $241.147 para el hombre)... Una vez que cumplan su 50º aniversario,
   * tienen plazo de un año para realizar el trámite."
   */
  calendario: [
    { desde: '2025-10-01', montoTotalCLP: 463166, montoPorConyugeCLP: 231583 },
    { desde: '2026-10-01', montoTotalCLP: 482295, montoPorConyugeCLP: 241147 },
  ],
  requisitos: [
    'Cumplir 50 años de matrimonio y solicitar dentro del año siguiente',
    'No encontrarse separados o divorciados',
    'Pertenecer al 80% más vulnerable según RSH',
    'Convivir en el mismo hogar o acreditar residencia en hogares de larga estadía',
    'Residencia en Chile 4 años dentro de los últimos 5 anteriores a la solicitud',
  ],
};

/**
 * Devuelve el monto vigente del Bono Bodas de Oro en la fecha indicada.
 * El calendario está ordenado cronológicamente; antes del primer
 * escalón se retorna el primero (monto de referencia más antiguo
 * conocido).
 */
export function getMontoBodasOro(fecha: Date = new Date()): {
  desde: string;
  montoTotalCLP: number;
  montoPorConyugeCLP: number;
} {
  const t = fecha.getTime();
  let vigente = BONO_BODAS_ORO.calendario[0];
  for (const entrada of BONO_BODAS_ORO.calendario) {
    if (fechaLocal(entrada.desde).getTime() <= t) {
      vigente = entrada;
    } else {
      break;
    }
  }
  return vigente;
}

// ============================================
// Aporte Familiar Permanente 2026
// ============================================
/**
 * Aporte Familiar Permanente (ex "Bono Marzo") — ChileAtiende/IPS
 * ficha 38913
 * https://www.chileatiende.gob.cl/fichas/38913-aporte-familiar-permanente
 * "recibirás $66.834 por: cada carga familiar o persona que al 31 de
 * diciembre de 2025 te dio derecho a cobrar el Subsidio Familiar o
 * Maternal, o la Asignación Familiar o Maternal; tu grupo familiar,
 * si al 31 de diciembre de 2025 pertenecía a Chile Solidario o al
 * Subsistema de Seguridades y Oportunidades (Ingreso Ético Familiar).
 * Importante: si te encuentras en ambos casos, recibirás $66.834 por
 * cada una de tus cargas."
 * "Tienes 9 meses para cobrarlo desde que se genera el documento de
 * pago."
 * Excepción: la madre que recibe SUF por hijos menores de 18 que
 * viven con ella obtiene además el aporte propio como causante.
 */
export const APORTE_FAMILIAR_PERMANENTE = {
  anio: 2026,
  montoCLP: 66834,
  /** Fecha de corte de las cargas / grupo familiar causante. */
  fechaCorte: '2025-12-31',
  /** Meses para cobrar desde que se genera el documento de pago. */
  plazoCobroMeses: 9,
};

// ============================================
// Subsidio Familiar (SUF) — valores 2026
// ============================================
/**
 * Subsidio Familiar SUF — ChileAtiende ficha 33112
 * https://www.chileatiende.gob.cl/fichas/33112-subsidio-familiar-suf
 * "Recibirás $22.601 por cada carga familiar que acredites. Si se
 * trata de una persona con discapacidad, el monto será de $45.202."
 * Montos vigentes desde el 01-05-2026 (Ley 21.830). Beneficio
 * mensual, incompatible con la asignación familiar.
 */
export const SUBSIDIO_FAMILIAR = {
  vigenteDesde: '2026-05-01',
  montoPorCausanteCLP: 22601,
  montoDiscapacidadCLP: 45202,
};

// ============================================
// Subsidio Eléctrico — 5ª convocatoria (2º semestre 2026)
// ============================================
/**
 * Subsidio Eléctrico: descuento semestral en la cuenta de
 * electricidad durante 2024, 2025 y 2026 (beneficio transitorio).
 * ChileAtiende ficha 124375
 * https://www.chileatiende.gob.cl/fichas/124375-subsidio-electrico
 * y Ventanilla Única Social ficha 381.
 * 5ª convocatoria (jul–dic 2026, distribuido en 6 cuotas desde
 * septiembre de 2026): 1 integrante $17.346 ($2.891 por cuota);
 * 2 a 3 integrantes $22.548 ($3.758); 4 o más $31.224 ($5.204).
 * Requisitos: al día en el pago al 22-06-2026 y 40% más vulnerable
 * RSH, u hogar con persona electrodependiente registrada.
 */
export const SUBSIDIO_ELECTRICO = {
  convocatoria: 5,
  periodo: '2º semestre 2026',
  cuotas: 6,
  tramos: [
    { maxIntegrantes: 1, montoCLP: 17346, cuotaCLP: 2891 },
    { maxIntegrantes: 3, montoCLP: 22548, cuotaCLP: 3758 },
    { maxIntegrantes: Infinity, montoCLP: 31224, cuotaCLP: 5204 },
  ],
};

// ============================================
// Subsidio Unificado de Empleo (SUE) — Ley 21.808
// ============================================
/**
 * Ley 21.808, publicada en el Diario Oficial el 13-03-2026,
 * vigente desde el 01-10-2026:
 * https://www.diariooficial.interior.gob.cl/publicaciones/2026/03/13/44399/01/2782286.pdf
 * https://www.bcn.cl/leychile/navegar?idNorma=1222281
 * Art. 4 N°3: ingreso mínimo mensual del subsidio. El Decreto Exento
 * N.º 406 de Hacienda (D.O. 31-12-2026, CVE 2927933) lo reajusta en
 * 4,8% desde $529.000 a $554.392 a contar del 01-01-2027, solo para
 * postulaciones desde esa fecha: 1,25 IMM = $692.990; 2,25 IMM =
 * $1.247.382; tope del Tramo A = $554.392; piso del trabajador
 * (2,5%) = $13.860. No cambia los PV ni los beneficios ya otorgados.
 * PV primer año (art. 2° transitorio): 10% persona trabajadora,
 * 20% empresa. Topes de renta bruta: 1,25 IMM y 2,25 IMM.
 */
export const SUBSIDIO_UNIFICADO_EMPLEO = {
  vigenteDesde: '2026-10-01',
  /** Fecha desde la que rige el IMM del subsidio reajustado por Decreto 406. */
  immReajusteDesde: '2027-01-01',
  /** Ingreso mínimo mensual propio del subsidio (art. 4 N°3, Decreto 406). */
  immSubsidioCLP: 554392,
  /** Renta bruta hasta este factor IMM paga PV × min(RB, IMM). */
  tramoA_IMM: 1.25,
  /** Renta bruta sobre este factor IMM no genera subsidio ese mes. */
  tope_IMM: 2.25,
  /** Porcentaje de valorización primer año: trabajador / empresa. */
  pvTrabajador: 10,
  pvEmpresa: 20,
  /** Piso del aporte trabajador: % del IMM del subsidio. */
  pisoTrabajadorPctIMM: 2.5,
  duracionMeses: 12,
  duracionMesesPcD: 15,
};

/**
 * Impuesto de Primera Categoría (IDPC) por año comercial.
 * Ley 21.850 (D.O. 17-10-2026), art. sexto transitorio, modificada por
 * Ley 21.866 (D.O. 24-12-2026), art. 87:
 * https://www.bcn.cl/leychile/navegar?idNorma=1229250
 * - 14 A (régimen general): 27% (2026), 25,5% (2027), 24% (2028),
 *   23% (desde 2029).
 * - 14 D N.º 3 (Pro Pyme transparente, Ley 21.755 art. 25):
 *   12,5% (2026-2027), 15% (2028), 23% (desde 2029).
 * La reducción transitoria de PPM del art. séptimo transitorio de la
 * Ley 21.850 aplica solo al 14 A: 5,56% (ene-mar 2027), 5,88% (ene-mar
 * 2028) y 4,17% (ene-mar 2029) sobre la tasa de PPM de diciembre previo.
 */
export const IMPUESTO_PRIMERA_CATEGORIA = {
  tasas14A: {
    2026: 27,
    2027: 25.5,
    2028: 24,
    2029: 23,
  },
  tasas14D3: {
    2026: 12.5,
    2027: 12.5,
    2028: 15,
    2029: 23,
  },
  /** Rebaja porcentual de PPM 14 A en enero-marzo de cada año. */
  rebajaPpm14A: {
    2027: 5.56,
    2028: 5.88,
    2029: 4.17,
  },
} as const;

// ============================================
// Bono $30.000 por hijo — Ley 21.840
// ============================================
/**
 * Bono de $30.000 por niño o niña — ChileAtiende ficha 144481
 * https://www.chileatiende.gob.cl/fichas/144481-bono-30-mil-por-hijo
 * Ley 21.840 (04-09-2026): https://www.bcn.cl/leychile/navegar?idNorma=1227843
 * Automático, una sola vez, no se postula; pagado por el IPS; no
 * constituye remuneración ni renta. Beneficiarios: niños hasta 13
 * años al 01-06-2026 en el 80% más vulnerable RSH; madre de niños
 * nacidos entre el 02-06-2026 y el 15-03-2027 (80% RSH al 01-06-2026,
 * pago posterior al 15-03-2027); y niños hasta 13 años en cuidado
 * alternativo familiar (sin exigencia de vulnerabilidad). Plazo de
 * cobro: 9 meses desde la concesión.
 */
export const BONO_APOYO_NINEZ = {
  montoPorNinoCLP: 30000,
  fechaCorte: '2026-06-01',
  edadMaxima: 13,
  nacidosDesde: '2026-06-02',
  nacidosHasta: '2027-03-15',
  plazoCobroMeses: 9,
  ley: '21.840',
};

// ============================================
// Becas y Gratuidad educación superior — admisión 2027
// ============================================
/**
 * Portal Beneficios Estudiantiles Mineduc (verificado 26-09-2026):
 * https://portal.beneficiosestudiantiles.cl/gratuidad
 * FUAS admisión 2027: del 1 al 22 de octubre de 2026, con
 * extensión hasta el 6 de noviembre (verificado 22-11-2026).
 * Gratuidad: 60% de menores ingresos. Becas: Bicentenario y Juan
 * Gómez Millas 70% (≥510 pts PAES, PACE exime), Excelencia
 * Académica 80% (top 10% NEM del establecimiento), Nuevo Milenio
 * 70% con NEM ≥5,0; Nuevo Milenio II primer año 50%.
 */
export const BECAS_EDUCACION_SUPERIOR_2027 = {
  fuas: { desde: '2026-10-01', hasta: '2026-10-22', extensionHasta: '2026-11-06' },
  puntajePaesBecas: 510,
  nemMinimoTecnico: 5.0,
  gratuidad: { percentil: 60 },
  becas: {
    bicentenario: { percentil: 70 },
    juanGomezMillas: { percentil: 70, topeCLP: 1150000 },
    excelenciaAcademica: { percentil: 80, topeCLP: 1150000 },
    nuevoMilenio: { percentil: 70, topeCLP: 600000 },
    nuevoMilenioII: { percentil: 50, topeCLP: 860000 },
  },
};

// ============================================
// Subsidio de Arriendo — llamados 2026
// ============================================
/**
 * Regular (ChileAtiende ficha 29888, Res. Ex. N°809 de 2026):
 * https://www.chileatiende.gob.cl/fichas/29888-subsidio-de-arriendo-de-vivienda
 * subsidio total 170 UF entregado mensualmente con tope 4,2 UF
 * (4,9 UF en Arica y Parinacota, Tarapacá, Antofagasta, Atacama, RM,
 * Aysén y Magallanes, donde el arriendo máximo es 13 UF; en el resto 11 UF),
 * usable en máximo 8 años; ahorro mínimo 4 UF; RSH ≤ 70%; ingreso
 * familiar 7–25 UF (+8 UF de ingreso máximo por integrante sobre el
 * tercero). Postulación regular 2026 finalizó el 07-08-2026.
 * Especial personas mayores/PcD (MINVU, Res. Ex. N°808 de 2026):
 * subsidio único de 213 UF distribuido mensualmente, cobertura máxima
 * 90% del arriendo; postulación 08-09 al 08-10-2026; RSH ≤ 70%;
 * ingreso 5–25 UF (+8 UF por integrante sobre tres); sin ahorro
 * mínimo; >60 años (o cumplirlos en el año) o PcD ≥18 en el RND.
 */
export const SUBSIDIO_ARRIENDO_DS52 = {
  regular: {
    totalUF: 170,
    topeMensualUF: 4.2,
    topeMensualZonaUF: 4.9,
    arriendoMaxUF: 11,
    arriendoMaxZonaUF: 13,
    ahorroMinUF: 4,
    ingresoMinUF: 7,
    ingresoMaxUF: 25,
    plazoMaxMeses: 96,
  },
  especial: {
    totalUF: 213,
    coberturaMax: 0.9,
    ingresoMinUF: 5,
    ingresoMaxUF: 25,
    postulacion: { desde: '2026-09-08', hasta: '2026-10-08' },
  },
  ingresoAdicionalPorIntegranteUF: 8,
};

// ============================================
// Beneficio mortuorio — Asignación por Muerte / cuota mortuoria
// ============================================
/**
 * ChileAtiende ficha 5300 (IPS):
 * https://www.chileatiende.gob.cl/fichas/5300-asignacion-por-muerte
 * La Asignación por Muerte reembolsa gastos funerarios con tope de
 * 3 IMM para fines no remuneracionales vigentes a la fecha de la
 * defunción. Quienes reciben PGU (desde 01-02-2022) tienen cuota
 * mortuoria de 15 UF pagada por el IPS. Afiliados a AFP: cuota
 * mortuoria de hasta 15 UF financiada con el saldo de la cuenta (el
 * Estado cubre la diferencia hasta 15 UF si había aporte solidario
 * o PGU). Renta vitalicia: siempre cuota mortuoria.
 */
export const BENEFICIO_MORTUORIO = {
  /** Tope Asignación por Muerte: 3 × IMM no remuneracional. */
  asignacionMuerteIMMNoRemuneracional: 3,
  /** Cuota mortuoria AFP / PGU / renta vitalicia, en UF. */
  cuotaMortuoriaUF: 15,
};

// ============================================
// PGU 2026 (Ley 21.735, reajuste IPC febrero 2026)
// La PGU sube progresivamente hasta $250.000 según Ley 21.735.
// En febrero 2026 se reajustó por IPC 2025 (aprox. +4%).
// ============================================
export const PGU_2026 = {
  /** PGU base (reajuste IPC febrero 2026): aplica mientras la edad no llegue al umbral del monto máximo. */
  montoMaximo65a81CLP: 231732,
  /** PGU máxima (reajuste IPC febrero 2026): aplica desde la edad umbral vigente a la fecha. */
  montoMaximo82MasCLP: 250275,
  /**
   * Edad desde la que corresponde el monto máximo, según fecha.
   * Fuente: ChileAtiende ficha 130457 — "A partir de septiembre de
   * 2026, las personas de 75 años o más podrán acceder al monto máximo
   * de la PGU ($250.275)... Si cumples 75 años entre octubre de 2026 y
   * agosto de 2027, tendrás derecho al aumento desde el mes de tu
   * cumpleaños. A partir de septiembre de 2027: si tienes 65 años o
   * más, tu PGU aumentará al monto máximo."
   */
  edadMontoMaximo: [
    { desde: '2025-09-01', edad: 82 },
    { desde: '2026-09-01', edad: 75 },
    { desde: '2027-09-01', edad: 65 },
  ],
  edadMinima: 65,
  tramos: [
    /** Pensión base hasta este monto: PGU completa. */
    { ingresoMaximoCLP: 789139, pguCompleta: true },
    /** Pensión base hasta este monto: PGU se reduce linealmente a 0. */
    { ingresoMaximoCLP: 1252602, pguCompleta: false },
  ],
};

// ============================================
// Beneficio por Años Cotizados (BAC) — Reforma de Pensiones
// ============================================
/**
 * Beneficio por Años Cotizados (BAC).
 *
 * Fuente: ChileAtiende — ficha 130450
 * https://chileatiende.gob.cl/fichas/130450-beneficio-por-anos-cotizados
 * "0,1 UF por cada 12 meses cotizados, con un tope de 2,5 UF mensuales
 * (equivale a 25 años)... mujeres al menos 120 meses (10 años) y
 * hombres 240 meses (20 años)... máximo 300 meses continuos o
 * discontinuos... 65 años o más... pensionadas por vejez o invalidez
 * en AFP o compañías de seguros de vida."
 * Gradualidad mujeres (Norma de Carácter General N° 350, 12-09-2025,
 * Superintendencia de Pensiones): +12 meses cada 24 meses desde
 * enero de 2028 hasta 180 meses en enero de 2036.
 */
export const BENEFICIO_ANOS_COTIZADOS = {
  /** UF pagadas mensualmente por cada 12 meses cotizados completos. */
  ufPorAno: 0.1,
  /** Tope del beneficio en UF mensuales (equivale a 25 años). */
  topeUF: 2.5,
  /** Máximo de meses de cotizaciones computables (continuos o discontinuos). */
  mesesMaximos: 300,
  /** Edad mínima general del beneficio. */
  edadMinima: 65,
  /** Meses de cotizaciones mínimos exigidos a los hombres. */
  mesesMinimosHombre: 240,
  /**
   * Calendario del mínimo de meses exigidos a las mujeres: 120 hasta
   * dic-2027; luego +12 cada 24 meses hasta 180 en ene-2036.
   */
  mesesMinimosMujer: [
    { desde: '2026-01-01', meses: 120 },
    { desde: '2028-01-01', meses: 132 },
    { desde: '2030-01-01', meses: 144 },
    { desde: '2032-01-01', meses: 156 },
    { desde: '2034-01-01', meses: 168 },
    { desde: '2036-01-01', meses: 180 },
  ],
};

/**
 * Meses de cotizaciones mínimos exigidos a las mujeres según la fecha
 * de referencia (calendario NCG 350 de la Superintendencia).
 */
export function mesesMinimosMujerBAC(fecha: Date = new Date()): {
  desde: string;
  meses: number;
} {
  const t = fecha.getTime();
  let vigente = BENEFICIO_ANOS_COTIZADOS.mesesMinimosMujer[0];
  for (const entrada of BENEFICIO_ANOS_COTIZADOS.mesesMinimosMujer) {
    if (fechaLocal(entrada.desde).getTime() <= t) {
      vigente = entrada;
    } else {
      break;
    }
  }
  return vigente;
}

// ============================================
// Asignación Familiar 2026 (Ley 21.751)
// ============================================
export const ASIGNACION_FAMILIAR_2026 = {
  /** Valores vigentes desde el 1 de mayo de 2026 (Ley 21.830). */
  tramoA: { ingresoMaximoCLP: 649039, montoPorCargaCLP: 22601 },
  tramoB: { ingresoMaximoCLP: 947990, montoPorCargaCLP: 13870 },
  tramoC: { ingresoMaximoCLP: 1478539, montoPorCargaCLP: 4382 },
};

// ============================================
// Impuesto 2ª Categoría 2026 (alternativa por UTA)
// ============================================
/**
 * Tabla anual del Impuesto Único de Segunda Categoría, expresada en UTA
 * (tabla art. 52 LIR, AT2026). `factor` = cantidad a rebajar en UTA.
 *
 * Fuente: https://www.sii.cl/valores_y_fechas/renta/2026/personas_naturales.html
 * Exento hasta $11.265.804 (13,5 UTA de $834.504); tramo superior desde
 * $258.696.240 (310 UTA); rebajas desde $450.632,16 hasta $32.395.445,28.
 */
export const IMPUESTO_SEGUNDA_CATEGORIA_2026 = {
  tramos: [
    { limiteInferiorUTA: 0, limiteSuperiorUTA: 13.5, tasa: 0, factor: 0 },
    { limiteInferiorUTA: 13.5, limiteSuperiorUTA: 30, tasa: 0.04, factor: 0.54 },
    { limiteInferiorUTA: 30, limiteSuperiorUTA: 50, tasa: 0.08, factor: 1.74 },
    { limiteInferiorUTA: 50, limiteSuperiorUTA: 70, tasa: 0.135, factor: 4.49 },
    { limiteInferiorUTA: 70, limiteSuperiorUTA: 90, tasa: 0.23, factor: 11.14 },
    { limiteInferiorUTA: 90, limiteSuperiorUTA: 120, tasa: 0.304, factor: 17.8 },
    { limiteInferiorUTA: 120, limiteSuperiorUTA: 310, tasa: 0.35, factor: 23.32 },
    { limiteInferiorUTA: 310, limiteSuperiorUTA: Infinity, tasa: 0.4, factor: 38.82 },
  ],
};

// ============================================
// Aguinaldo / bonos 2026 (sector público — Ley 21.806)
// ============================================
/**
 * Aguinaldos / bonos del **sector público** (Ley 21.806 / Ley 21.724).
 *
 * Fiestas Patrias 2026 (pago con remuneración de septiembre):
 *  - Tramo 1: $91.682 (líquido ago ≤ $1.060.493)
 *  - Tramo 2: $63.645 (líquido ago superior; tope bruta permanente ≤ $3.511.800)
 *
 * Navidad — la Ley 21.724 art. 2 concede el aguinaldo «al 1 de diciembre de
 * cada anualidad» y ordena pagarlo «en diciembre de cada año». Montos de Navidad
 * 2026 (Ley 21.866 art. 2 n°1, Diario Oficial del 24-12-2026, CVE 2924757):
 * tramo 1 $74.481; tramo 2 $39.399; umbral $1.109.276; tope bruto $3.673.343.
 * Antes de esa ley eran $71.206 / $37.666 con umbral $1.060.493 (Ley 21.806).
 *
 * Bono de escolaridad 2026: $89.164 total (2×$44.582).
 *
 * Pensionados IPS: ver `AGUINALDO_PENSIONADOS_IPS_2026` (otro régimen).
 * Fuentes: https://www.bcn.cl/leychile/navegar?idNorma=1221118 ;
 * DO CVE 2766382 https://www.diariooficial.interior.gob.cl/publicaciones/2026/02/05/44368-B/01/2766382.pdf
 */
export const AGUINALDO_2026 = {
  fiestas_patrias: 91_682,
  fiestas_patrias_tramo2: 63_645,
  navidad: 74_481,
  navidad_tramo2: 39_399,
  navidad_umbral_liquido: 1_109_276,
  navidad_tope_bruto: 3_673_343,
  /** Umbral y tope de Fiestas Patrias 2026 (Ley 21.806). */
  umbral_liquido: 1_060_493,
  tope_bruto_elegibilidad: 3_511_800,
  escolar: 89_164,
};

/**
 * Aguinaldos IPS / pensionados (Ley 21.806 art. 5) — régimen distinto al SP.
 * No mezclar con `AGUINALDO_2026`.
 */
export const AGUINALDO_PENSIONADOS_IPS_2026 = {
  fiestas_patrias_base: 25_280,
  fiestas_patrias_por_carga: 12_969,
  navidad_base: 29_055,
  navidad_por_carga: 16_415,
};

// ============================================
// Tasas regulatorias adicionales 2026
// ============================================

/**
 * Mutual de Seguridad (Ley 16.744): cotización del empleador para
 * accidentes del trabajo y enfermedades profesionales.
 *  - Cotización básica: 0,90% sobre la remuneración imponible.
 *  - Cotización adicional: 0% – 3,4% según giro/siniestralidad.
 *
 * Para cálculos genéricos se usa solo la básica + un promedio
 * conservador para la adicional.
 */
export const MUTUAL = {
  basica: 0.9,
  adicional_promedio: 0.05, // referencial
  total_referencial: 0.95,
};

/**
 * Tasa Máxima Convencional (TMC) publicada mensualmente por la CMF.
 *
 * Aplica a operaciones de crédito de dinero según la Ley 18.010. El
 * valor varía por tipo de operación, plazo y monto.
 *
 * Fuente: CMF (cmfchile.cl), publicación mensual en el Diario Oficial.
 *
 * El snapshot `tmc-snapshot.json` se actualiza por el GitHub Action
 * (best-effort scraping del portal CMF). Si la CMF cambia el formato
 * del HTML, el último snapshot válido se mantiene como fallback.
 */
const tmcTramos = (tmcSnapshot as { tramos?: Record<string, number> }).tramos ?? {};

export const TMC_VIGENTE = {
  /** > 5.000 UF, plazo > 90 días. */
  no_reajustables_mayor_5000uf: tmcTramos.no_reajustables_mayor_5000uf_mayor_90d ?? 6.5,
  /** > 200 UF y ≤ 5.000 UF, plazo > 90 días — referencia hipotecaria/consumo. */
  no_reajustables_mayor_200uf: tmcTramos.no_reajustables_mayor_200uf_menor_5000uf_mayor_90d ?? 9.5,
  /** 50 - 200 UF, plazo > 90 días. */
  no_reajustables_50_200uf: tmcTramos.no_reajustables_50_200uf_mayor_90d ?? 22.5,
  /** ≤ 50 UF, plazo > 90 días — créditos de menor monto. */
  no_reajustables_menor_50uf: tmcTramos.no_reajustables_menor_50uf_mayor_90d ?? 38.4,
  /** Reajustables UF, plazo > 1 año. */
  reajustables_uf_mayor_1_anio: tmcTramos.reajustables_uf_mayor_1_anio ?? 5.2,
  /** Reajustables UF, plazo < 1 año. */
  reajustables_uf_menor_1_anio: tmcTramos.reajustables_uf_menor_1_anio ?? 4.8,
  asOf: tmcSnapshot.asOf,
  vigenteDesde: tmcSnapshot.vigenteDesde,
  fuente: tmcSnapshot.fuente,
};

/**
 * Alias por compatibilidad: el código existente importa `TMC_2026_MAYO`.
 * Apunta al snapshot mensual vigente (no es necesariamente mayo 2026,
 * pero conservamos el nombre para no romper imports). Los nuevos
 * usos deben preferir `TMC_VIGENTE`.
 */
export const TMC_2026_MAYO = {
  no_reajustables_mayor_200uf: TMC_VIGENTE.no_reajustables_mayor_200uf,
  no_reajustables_50_200uf: TMC_VIGENTE.no_reajustables_50_200uf,
  reajustables_uf_mayor_1_anio: TMC_VIGENTE.reajustables_uf_mayor_1_anio,
  fuente: TMC_VIGENTE.fuente,
};

/**
 * Calendario de tarifas de Boleta de Honorarios (Ley 21.133).
 * Calendario de retención progresiva 2025-2028.
 */
export const RETENCION_HONORARIOS_CALENDARIO = {
  2023: 13,
  2024: 13.75,
  2025: 14.5,
  2026: 15.25,
  2027: 16,
  2028: 17,
} as const;

/**
 * Tarifas referenciales mercado de seguros vehiculares para crédito
 * automotriz. Solo para estimación.
 */
export const SEGURO_VEHICULAR = {
  /** Tasa mensual sobre el valor del vehículo. */
  tasa_mensual_porcentaje: 0.15,
};

/**
 * Crédito con Aval del Estado (CAE):
 * Tasa fija 2% anual desde reforma 2022 (Ley 21.477).
 * Garantía estatal: 90% del monto. Ley 20.027.
 */
export const CREDITO_CAE = {
  tasa_anual_legal: 2.0,
  garantia_estatal: 90,
};

/**
 * Recargos sobre las indemnizaciones del Art. 168 CdT cuando el
 * tribunal declara que el despido fue injustificado/indebido.
 */
export const RECARGO_ART_168 = {
  /** a) Aplicación improcedente del art. 161 (necesidades de la empresa o desahucio). */
  necesidades_empresa: 30,
  /** b) Aplicación injustificada de las causales del art. 159, o sin causal legal. */
  causal_no_demostrada: 50,
  /** c) Aplicación indebida de las causales del art. 160. */
  falta_probidad: 80,
  /**
   * Art. 160 N° 1, 5 o 6 invocado y despido declarado además carente de
   * motivo plausible. (Antes decía "aplicación indebida del art. 161": error.)
   * Fuente: DT ORD. 296, cita el art. 168,
   * https://www.dt.gob.cl/legislacion/1624/w3-article-114437.html
   */
  aplicacion_indebida: 100,
};

/**
 * Recargos del despido indirecto o autodespido (art. 171), según la causal
 * del art. 160 que invoca el trabajador. Fuente: DT,
 * https://www.dt.gob.cl/portal/1628/w3-article-60579.html
 */
export const RECARGO_ART_171 = {
  /** Art. 160 N° 1 o N° 5. */
  conducta_grave_o_seguridad: 80,
  /** Art. 160 N° 7: incumplimiento grave de las obligaciones del contrato. */
  incumplimiento_grave: 50,
};

/**
 * Patente Comercial (DL 3063/1979 Art. 24).
 *  - Mínimo: 1 UTM ANUAL.
 *  - Máximo: 8.000 UTM ANUAL.
 */
export const PATENTE_COMERCIAL = {
  minimo_utm_anual: 1,
  maximo_utm_anual: 8000,
  tasas_comunales: {
    /** Tasas máximas que aplican municipios sobre capital propio (%). */
    rango_legal_min: 0.25,
    rango_legal_max: 0.5,
  },
};

/**
 * Permiso de circulación.
 *
 * Base legal: Ley 17.235 (Impuesto Territorial), DFL 1 (Ley de
 * Tránsito) y la **Tabla de Tasación de Vehículos** que el SII
 * publica anualmente (Resolución Exenta).
 *
 * El cálculo real es:
 *   permiso = tasacion_SII × tasa_progresiva (según tramos en UTM)
 *
 * Los tramos cambian todos los años. `PERMISO_CIRCULACION_TABLA_SII`
 * mantiene un calendario por año fiscal; `PERMISO_CIRCULACION` apunta
 * al año vigente (alias por compatibilidad con código existente).
 */
export const PERMISO_CIRCULACION_TABLA_SII = {
  /**
   * Tabla SII vigente por año (publicación anual del SII /
   * Tesorería). Si un año no está cargado, se usa el último
   * disponible como fallback.
   */
  2025: {
    fuente: 'SII Resolución Exenta N°6/2025 (Tabla anual de tasación)',
    tramos_utm: [
      { hasta_utm: 60, tasa: 1.0 },
      { hasta_utm: 120, tasa: 2.0 },
      { hasta_utm: 250, tasa: 3.0 },
      { hasta_utm: 400, tasa: 4.0 },
      { hasta_utm: Infinity, tasa: 4.5 },
    ],
    utmEneroCLP: 67294,
    permisoMinimoCLP: 33715,
    tasacionHastaPermisoMinimoCLP: 3371500,
    exencionElectricoPct: 50,
  },
  2026: {
    fuente: 'SII Resolución Exenta N°6/2026 (Tabla anual de tasación)',
    tramos_utm: [
      { hasta_utm: 60, tasa: 1.0 },
      { hasta_utm: 120, tasa: 2.0 },
      { hasta_utm: 250, tasa: 3.0 },
      { hasta_utm: 400, tasa: 4.0 },
      { hasta_utm: Infinity, tasa: 4.5 },
    ],
    utmEneroCLP: 69751,
    permisoMinimoCLP: 34876,
    tasacionHastaPermisoMinimoCLP: 3487600,
    exencionElectricoPct: 75,
  },
} as const;

/** Año fiscal vigente para el permiso de circulación. */
export const PERMISO_CIRCULACION_ANIO_VIGENTE = 2026;

/**
 * Permiso de circulación vigente (alias).
 *
 * Apunta al año fiscal definido en `PERMISO_CIRCULACION_ANIO_VIGENTE`.
 * Cuando el SII publique la tabla del próximo año, se agrega al
 * objeto `PERMISO_CIRCULACION_TABLA_SII` y se incrementa el año
 * vigente — sin tocar las calculadoras.
 */
export const PERMISO_CIRCULACION = (() => {
  const tabla = PERMISO_CIRCULACION_TABLA_SII as Record<
    number,
    {
      fuente: string;
      tramos_utm: ReadonlyArray<{ hasta_utm: number; tasa: number }>;
      utmEneroCLP: number;
      permisoMinimoCLP: number;
      tasacionHastaPermisoMinimoCLP: number;
      exencionElectricoPct: number;
    }
  >;
  const anio = PERMISO_CIRCULACION_ANIO_VIGENTE;
  const vigente =
    tabla[anio] ??
    tabla[
      Math.max(
        ...Object.keys(tabla)
          .map(Number)
          .filter((n) => n <= anio),
      )
    ];
  return {
    tramos_utm: vigente.tramos_utm,
    utmEneroCLP: vigente.utmEneroCLP,
    permisoMinimoCLP: vigente.permisoMinimoCLP,
    tasacionHastaPermisoMinimoCLP: vigente.tasacionHastaPermisoMinimoCLP,
    exencionElectricoPct: vigente.exencionElectricoPct,
    anio_vigente: anio,
    fuente: vigente.fuente,
  };
})();

/**
 * Plusvalía inmobiliaria (Ley 21.210, Art. 17 N°8 LIR).
 */
export const PLUSVALIA_INMOBILIARIA = {
  /** Exención acumulada para vivienda habitacional. */
  exencion_uf: 8000,
  /** Tasa del impuesto único sustitutivo sobre el exceso. */
  tasa_impuesto_unico: 10,
};

/**
 * Pensión de alimentos (Ley 14.908 / Ley 21.389).
 */
export const PENSION_ALIMENTOS = {
  /** Piso para un solo menor, como porcentaje del IMM (art. 3 Ley 14.908). */
  minimo_imm_un_hijo: 40,
  /** Piso por cada menor cuando son dos o más (art. 3 Ley 14.908). */
  minimo_imm_dos_o_mas_por_hijo: 30,
  /** Límite general; el tribunal puede superarlo por razones fundadas (art. 7). */
  limite_general_ingreso: 50,
};

/**
 * Bono Bodas de Oro (Ley 20.506).
 */
export const BODAS_ORO = {
  anios_requeridos: 50,
};

/**
 * Multa de tránsito (Ley 18.290 Art. 196-204; Ley 20.770 "Ley
 * Emilia"; Ley 20.580 "Tolerancia Cero").
 */
export const MULTA_TRANSITO_UTM = {
  leve: { minimo: 0.2, maximo: 0.5 },
  menos_grave: { minimo: 0.5, maximo: 1 },
  grave: { minimo: 1, maximo: 1.5 },
  gravisima: { minimo: 1.5, maximo: 3 },
};

/**
 * Operación Renta independientes - tasas referencial CAE.
 */
export const APV_REGIMEN_B = {
  /** Tope anual deducible Art. 42 bis LIR. */
  tope_uf_anual: 600,
};

/**
 * Recargo "ocasional" (sin TAG) sobre tarifa con TAG en autopistas.
 * El recargo real depende de cada concesionaria.
 */
// ============================================
// Tasa AFP obligatoria (10%)
// ----------------------------------------------
// Cotización obligatoria a la cuenta individual
// del trabajador (D.L. 3500 Art. 17). Es la
// misma para dependientes e independientes y se
// suma a la comisión variable de cada AFP.
//
// Centralizada aquí para evitar el "10" mágico
// repetido en sueldo-liquido, costo-empleado,
// cotizacion-independientes y horas-extra.
// ============================================
export const AFP_OBLIGATORIA_PCT = 10;

// ============================================
// Distribución de la retención de honorarios
// (Ley 21.133 — calendario por año)
// ----------------------------------------------
// La retención total se descompone en:
//   - Impuesto a la renta (PPM)
//   - AFP (escalonado)
//   - Salud 7%
//   - Seguro de Invalidez y Sobrevivencia
//   - Seguro de Accidentes del Trabajo
//
// La suma de los componentes debe igualar la
// tasa total del año correspondiente. Estos
// porcentajes los publica la Subsecretaría de
// Previsión Social cada año.
//
// Fuente: Subsecretaría de Previsión Social,
//   "Calendario Ley 21.133 cotizaciones
//   independientes 2025-2028".
// ============================================
export const RETENCION_HONORARIOS_DISTRIBUCION = {
  2025: {
    total: 14.5,
    impuesto_renta: 10.0,
    afp: 0.5,
    salud: 1.75,
    sis: 1.52,
    accidentes_trabajo: 0.73,
  },
  2026: {
    total: RETENCION_HONORARIOS_CALENDARIO[2026],
    impuesto_renta: 10.0,
    afp: 0.62,
    salud: 2.18,
    sis: 1.52,
    accidentes_trabajo: 0.93,
  },
  2027: {
    total: 16.0,
    impuesto_renta: 10.0,
    afp: 0.74,
    salud: 2.61,
    sis: 1.52,
    accidentes_trabajo: 1.13,
  },
  2028: {
    total: 17.0,
    impuesto_renta: 10.0,
    afp: 0.86,
    salud: 3.05,
    sis: 1.52,
    accidentes_trabajo: 1.57,
  },
} as const;

export type AnioRetencionHonorarios = keyof typeof RETENCION_HONORARIOS_DISTRIBUCION;

// ============================================
// Aranceles notariales (DFL 292/1931)
// ----------------------------------------------
// Tarifas referenciales para el cálculo del costo
// de escritura pública según tipo de trámite. Los
// notarios fijan rangos dentro del DFL 292; estos
// valores son promedios de mercado 2026.
//
// Mínimos y máximos en CLP, tasas en porcentaje
// sobre el valor de la operación.
// ============================================
/**
 * Aranceles oficiales vigentes de Notarios (Decreto Exento N° 587/1998,
 * mod. D.E. 201/2020) y Conservadores de Bienes Raíces (Decreto Exento
 * N° 588/1998, mod. D.E. 200/2020), más DL 3.475 (Timbres y Estampillas).
 */
export const ARANCEL_NOTARIOS = {
  /** Base por escritura pública (D.E. 587 art. 1° N° 1). */
  escritura_base_clp: 2_500,
  /** Recargo sobre cuantía en Santiago: 1‰ = 0,1% (D.E. 587 art. 1° N° 1 inc. 2). */
  escritura_recargo_santiago_pct: 0.1,
  /** Recargo en notarías fuera de Santiago: duplo = 2‰ = 0,2% (D.E. 587 art. 1° N° 1 inc. 5). */
  escritura_recargo_regiones_pct: 0.2,
  /** Límite de cuantía para el recargo de escritura (D.E. 587 art. 1° N° 1). */
  escritura_tope_cuantia_clp: 128_000_000,
  /** Recargo único para escrituras sin apreciación pecuniaria (D.E. 587 art. 1° N° 1 inc. 4). */
  escritura_sin_cuantia_recargo_clp: 2_500,
  /** Carillaje de escritura matriz y copias por página (D.E. 587 art. 2°). */
  carillaje_pagina_clp: 300,
  /** Compraventa de cosas muebles / vehículos (D.E. 587 art. 1° N° 11). */
  compraventa_mueble_base_clp: 2_500,
  compraventa_mueble_tasa_pct: 0.1,
  compraventa_mueble_tope_clp: 10_000,
  /** Autorización de firma con cuantía (D.E. 587 art. 1° N° 5). */
  autorizacion_firma_tramos: [
    { hasta_clp: 50_000, valor_clp: 500 },
    { hasta_clp: 150_000, valor_clp: 1_000 },
    { hasta_clp: 200_000, valor_clp: 1_500 },
    { hasta_clp: 500_000, valor_clp: 2_000 },
    { hasta_clp: Infinity, valor_clp: 3_000 },
  ],
  /** Autorización de firma sin cuantía (D.E. 587 art. 1° N° 5 inc. final). */
  autorizacion_firma_sin_cuantia_clp: 800,
  /** Testamento abierto / cerrado (D.E. 587 art. 1° N° 3). */
  testamento_abierto_clp: 7_500,
  testamento_cerrado_clp: 10_000,
  /** Autorización salida del país con 3 copias (D.E. 587 art. 1° N° 8). */
  viaje_menor_clp: 1_500,
  /** Carta poder simple (D.E. 587 art. 1° N° 9; $0 para pensiones/asig. familiar). */
  carta_poder_clp: 800,
  /** Declaración jurada con 1 o más firmas (D.E. 587 art. 1° N° 10). */
  declaracion_jurada_clp: 500,
  /** Certificación de documentos / copia autorizada (D.E. 587 art. 1° N° 13 y N° 18). */
  copia_certificada_clp: 500,
  /** Protocolización de instrumento (D.E. 587 art. 1° N° 17). */
  protocolizacion_clp: 2_000,
  /** Diligencia del notario fuera de oficina (D.E. 587 art. 1° N° 15 y N° 23). */
  diligencia_fuera_oficina_clp: 5_000,
  /** Suscripción ante notario en Tu Empresa en un Día (D.E. 11/2019 Economía, por acto). */
  empresa_en_un_dia_suscripcion_uf: 0.26,
  /** Conservador de Bienes Raíces (D.E. 588 art. 1° N° 1). */
  derechos_registrales_base_clp: 2_000,
  derechos_registrales_tasa: 0.2,
  derechos_registrales_regiones_tasa: 0.3,
  derechos_registrales_tope_cuantia_clp: 128_000_000,
  /** Tope arancelario puro D.E. 588 ($2.000 + 0,2% × $128M = $258.000; $264.200 con copia en CBRS). */
  derechos_registrales_tope_santiago_clp: 258_000,
  derechos_registrales_tope_regiones_clp: 386_000,
  /** Certificado de multas de tránsito no pagadas SRCeI 2026 (transferencia vehicular). */
  certificado_multas_vehiculo_clp: 1_430,
  /** Recargo estimado por redacción, copias extra o segunda notaría (%). */
  recargo_notaria_adicional: 15,
  /**
   * Impuesto de Timbres y Estampillas para mutuos hipotecarios
   * (DL 3.475 art. 1° N° 3): 0,066% mensual, tope 0,8%.
   * La compraventa de inmuebles está EXENTA (art. 24 N° 6).
   */
  timbres_hipoteca_anual: 0.8,
} as const;

// ============================================
// Contribuciones de bienes raíces
// (Ley 17.235 — Impuesto Territorial)
// ----------------------------------------------
// El SII reajusta semestralmente por IPC la
// exención habitacional y el umbral de cambio de
// tasa; las tasas son fijas por ley: 0,893%
// habitacional hasta el umbral y 1,042% sobre el
// exceso y para no habitacionales, más una
// sobretasa de beneficio fiscal de 0,025%.
//
// Las cuotas vencen en abril, junio, septiembre
// y noviembre (TGR).
// ============================================
// Parámetros oficiales 2º semestre 2026 (desde 01-07-2026,
// reajuste IPC factor 1,028). Fuentes:
// - Tabla "Reajustes y exenciones" SII:
//   https://www.sii.cl/ayudas/ayudas_por_servicios/2242-reajustes_exenciones-2468.html
// - FAQ SII tasas y sobretasa 0,025% (DS 437/2022):
//   https://www.sii.cl/preguntas_frecuentes/aval_contrib_bbrr/001_165_8150.htm
// Actualizar cada 1-ene y 1-jul con la tabla SII.
export const CONTRIBUCIONES_BIENES_RAICES = {
  vigencia: '2026-07-01',
  periodoLabel: '2º semestre 2026',
  /** Exención habitacional: avalúo fiscal hasta este monto no paga. */
  exencionHabitacional: 61_711_570,
  /**
   * Umbral de cambio de tasa habitacional: se compara contra el
   * avalúo TOTAL (no el avalúo afecto), según la guía SII.
   */
  umbralCambioTasa: 220_398_431,
  /** Tasa anual % habitacional hasta el umbral de cambio de tasa. */
  tasaHabitacionalBaja: 0.893,
  /** Tasa anual % general (no habitacional y exceso habitacional). */
  tasaGeneral: 1.042,
  /**
   * Sobretasa de beneficio fiscal %: no habitacionales (incl. sitios
   * no edificados) y habitacionales en la parte afecta a tasa 1,042%.
   */
  sobretasaFiscal: 0.025,
} as const;

// ============================================
// PPM — Presunción de gastos profesionales
// (Art. 50 inciso 3° LIR)
// ----------------------------------------------
// Cuando el profesional 2da categoría no declara
// gastos efectivos, puede deducir el 30% de sus
// ingresos como presunción, con tope de 15 UTA
// anuales.
// ============================================
export const PPM_PRESUNCION = {
  /** Porcentaje de presunción de gastos (Art. 50 LIR). */
  porcentaje: 30,
  /** Tope anual de la presunción en UTA. */
  tope_uta: 15,
} as const;

// ============================================
// Crédito automotriz — gastos asociados
// ----------------------------------------------
// Gastos operacionales típicos (comisiones,
// inscripción, seguros obligatorios) usados para
// estimar la CAE simple cuando el usuario no
// entrega un valor explícito. Referencial.
// ============================================
export const CREDITO_AUTOMOTRIZ = {
  /** Default % gastos asociados sobre el monto del crédito. */
  gastos_asociados_default: 2,
} as const;

// ============================================
// Subsidio habitacional — DS19 + ahorro mínimo
// ----------------------------------------------
// Complementa SUBSIDIO_HABITACIONAL (DS49 / DS01)
// con DS19 (Integración Social y Territorial,
// MINVU) y los montos de ahorro mínimo legales
// para postular a cada DS y tramo.
//
// Los ahorros son fijos por decreto (NO derivados
// del ingreso, como asumía la versión anterior).
// ============================================
/**
 * DS19 Integración Social y Territorial — Res. Ex. N°700 del
 * 06-05-2026 (llamado especial a concurso 2026, minvu.gob.cl).
 * Tres segmentos familiares; valores "mayoría de comunas" con zonas
 * extremas entre paréntesis. Gran Santiago y otras zonas definidas
 * tienen valores propios no modelados (p. ej. 1.600/1.300 UF;
 * 1.700–1.900/487,5; 1.900–3.000). Existen además el Bono de
 * Integración Social (200–300 UF) y el Bono por Captación (hasta
 * 250 UF), referenciales y no incluidos aquí.
 */
export const SUBSIDIO_HABITACIONAL_DS19 = {
  tramos: {
    /** Menores ingresos: precio hasta 1.500 UF (2.000 extrema). */
    tramo1: {
      subsidioUF: { general: 1200, extrema: 1700 },
      precioMaxUF: { general: 1500, extrema: 2000 },
    },
    /** Tramo intermedio: precio 1.600–1.800 UF (2.100–2.400 extrema). */
    tramo2: {
      subsidioUF: { general: 425, extrema: 537.5 },
      precioMaxUF: { general: 1800, extrema: 2400 },
    },
    /** Sectores medios: precio más de 1.800 y hasta 2.800 UF (hasta 4.000 extrema). */
    tramo3: {
      subsidioUF: { general: 350, extrema: 500 },
      precioMaxUF: { general: 2800, extrema: 4000 },
    },
  },
} as const;

/**
 * Ahorro mínimo en UF requerido para postular,
 * por tipo de subsidio y tramo. Montos fijos
 * según decreto MINVU (no son % del ingreso).
 *
 *  - DS49: 10 UF (ChileAtiende / SERVIU)
 *  - DS01 T1/T2/T3: 30 / 40 / 80 UF (ChileAtiende DS1)
 *  - DS19: 80 / 100 / 100 UF (depende del subsidio con que postula
 *    la familia; referencial)
 */
export const SUBSIDIO_HABITACIONAL_AHORRO_MINIMO_UF = {
  ds49: { tramo1: 10, tramo2: 10, tramo3: 10 },
  ds01: { tramo1: 30, tramo2: 40, tramo3: 80 },
  ds19: { tramo1: 80, tramo2: 100, tramo3: 100 },
} as const;

// ============================================
// Verificación de valores oficiales (Vigía YMYL)
// ============================================

export interface VerificacionValor {
  /** Nombre visible del valor. */
  valor: string;
  /** Constante(s) de este archivo o fuente de datos que contienen el valor. */
  constante: string;
  /** Fecha ISO (AAAA-MM-DD) de la última verificación documentada. */
  verificadoAl: string;
  /** Fuente oficial usada en la verificación. */
  fuente: string;
  /** IDs de calculadoras que usan el valor. */
  calculadoras: string[];
}

/**
 * Fechas de verificación tomadas del registro de Vigía YMYL
 * (valores-sitio.md). Solo valores con fuente oficial y fecha documentada;
 * no se agregan fechas supuestas. Metadata informativa: no afecta cálculos.
 */
export const VERIFICACION_VALORES: Record<string, VerificacionValor> = {
  uf: {
    valor: 'UF',
    constante: 'UF (en vivo vía /api/values; respaldo snapshot.json)',
    verificadoAl: '2026-12-22',
    fuente: 'https://www.sii.cl/valores_y_fechas/uf/uf2027.htm',
    calculadoras: [
      'uf-clp',
      'sueldo-liquido',
      'finiquito',
      'indemnizacion-anos-servicio',
      'credito-hipotecario',
      'credito-cae',
      'tope-imponible-90-uf',
      'reajuste-arriendo',
      'simulador-apv',
    ],
  },
  utm: {
    valor: 'UTM',
    constante: 'UTM (en vivo vía /api/values; respaldo snapshot.json)',
    verificadoAl: '2026-12-22',
    fuente: 'https://www.sii.cl/valores_y_fechas/utm/utm2027.htm',
    calculadoras: [
      'utm-clp',
      'impuesto-segunda-categoria',
      'sueldo-liquido',
      'boleta-honorarios',
      'multas-transito',
      'permiso-circulacion',
      'ppm',
      'patente-comercial',
      'operacion-renta',
    ],
  },
  dolar: {
    valor: 'Dólar observado',
    constante: 'DOLAR (en vivo vía /api/values)',
    verificadoAl: '2026-10-16',
    fuente: 'https://si3.bcentral.cl/Indicadoressiete/secure/Indicadoresdiarios.aspx',
    calculadoras: ['conversor-divisas'],
  },
  ingresoMinimo: {
    valor: 'Ingreso mínimo mensual',
    constante: 'INGRESO_MINIMO',
    verificadoAl: '2026-10-16',
    fuente: 'https://www.dt.gob.cl/portal/1628/w3-article-60141.html',
    calculadoras: [
      'sueldo-part-time',
      'gratificacion-legal',
      'finiquito',
      'costo-empleado-pyme',
      'licencia-medica',
      'pension-alimenticia',
      'sueldo-casa-particular',
      'asignacion-por-muerte',
    ],
  },
  comisionesAfp: {
    valor: 'Comisiones AFP',
    constante: 'AFP.*.comision',
    verificadoAl: '2026-10-16',
    fuente: 'https://www.spensiones.cl/portal/institucional/594/w3-propertyvalue-9897.html',
    calculadoras: [
      'sueldo-liquido',
      'comparador-afp',
      'costo-empleado-pyme',
      'cotizacion-independientes',
      'horas-extra',
      'sueldo-casa-particular',
    ],
  },
  topeAfpSalud: {
    valor: 'Tope imponible AFP y salud (90 UF)',
    constante: 'TOPE_IMPOSITIVO.afp_salud',
    verificadoAl: '2026-10-16',
    fuente: 'https://spensiones.cl/portal/institucional/594/w3-article-16921.html',
    calculadoras: [
      'sueldo-liquido',
      'tope-imponible-90-uf',
      'comparador-afp',
      'cotizacion-independientes',
      'sueldo-casa-particular',
    ],
  },
  topeCesantia: {
    valor: 'Tope imponible seguro de cesantía (135,2 UF)',
    constante: 'TOPE_IMPOSITIVO.seguro_cesantia',
    verificadoAl: '2026-10-16',
    fuente: 'https://www.spensiones.cl/portal/institucional/594/articles-16922_recurso_1.pdf',
    calculadoras: ['sueldo-liquido', 'tope-imponible-90-uf', 'costo-empleado-pyme'],
  },
  topeIndemnizacion: {
    valor: 'Tope de indemnización (90 UF y 11 años)',
    constante: 'INDEMNIZACION.tope_uf_mensual, INDEMNIZACION.tope_años',
    verificadoAl: '2026-10-16',
    fuente: 'https://www.dt.gob.cl/portal/1628/w3-article-60604.html',
    calculadoras: ['finiquito', 'indemnizacion-anos-servicio'],
  },
  impuestoUnico: {
    valor: 'Tramos del Impuesto Único de Segunda Categoría',
    constante: 'IMPUESTO_SEGUNDA_CATEGORIA',
    verificadoAl: '2026-12-22',
    fuente: 'https://www.sii.cl/valores_y_fechas/impuesto_2da_categoria/impuesto2027.htm',
    calculadoras: [
      'impuesto-segunda-categoria',
      'sueldo-liquido',
      'operacion-renta',
      'simulador-apv',
    ],
  },
  seguroCesantiaTasas: {
    valor: 'Tasas del seguro de cesantía',
    constante: 'SEGURO_CESANTIA',
    verificadoAl: '2026-10-16',
    fuente: 'https://www.chileatiende.gob.cl/fichas/36646-fondo-de-cesantia-solidario',
    calculadoras: ['sueldo-liquido', 'costo-empleado-pyme', 'horas-extra', 'seguro-cesantia'],
  },
  fondoCesantiaSolidario: {
    valor: 'Fondo de Cesantía Solidario: porcentajes, mínimos y máximos',
    constante: 'SEGURO_CESANTIA_BENEFICIOS',
    verificadoAl: '2026-10-16',
    fuente: 'https://www.spensiones.cl/portal/institucional/594/alt-propertyvalue-9925.html',
    calculadoras: ['seguro-cesantia'],
  },
  requisitosCic: {
    valor: 'Requisitos de la Cuenta Individual de Cesantía',
    constante: 'SEGURO_CESANTIA_BENEFICIOS',
    verificadoAl: '2026-10-16',
    fuente: 'https://www.chileatiende.gob.cl/fichas/62932-seguro-de-cesantia',
    calculadoras: ['seguro-cesantia'],
  },
  pgu: {
    valor: 'Pensión Garantizada Universal',
    constante: 'PGU_2026',
    verificadoAl: '2026-10-16',
    fuente: 'https://spensiones.cl/portal/institucional/594/w3-article-16886.html',
    calculadoras: ['pgu'],
  },
  beneficioAnosCotizados: {
    valor: 'Beneficio por Años Cotizados (0,1 UF por 12 meses, tope 2,5 UF, mínimos y gradualidad)',
    constante: 'BENEFICIO_ANOS_COTIZADOS',
    verificadoAl: '2026-11-22',
    fuente: 'https://chileatiende.gob.cl/fichas/130450-beneficio-por-anos-cotizados',
    calculadoras: ['beneficio-anos-cotizados'],
  },
  asignacionFamiliar: {
    valor: 'Tramos de asignación familiar',
    constante: 'ASIGNACION_FAMILIAR_2026',
    verificadoAl: '2026-10-16',
    fuente: 'https://www.dt.gob.cl/portal/1628/w3-article-85651.html',
    calculadoras: ['asignacion-familiar'],
  },
  topeGratificacion: {
    valor: 'Tope de gratificación (4,75 IMM)',
    constante: 'GRATIFICACION',
    verificadoAl: '2026-10-16',
    fuente: 'https://www.dt.gob.cl/portal/1626/w3-article-99034.html',
    calculadoras: ['gratificacion-legal', 'finiquito', 'costo-empleado-pyme'],
  },
  contribuciones: {
    valor: 'Exención y tasas del impuesto territorial habitacional',
    constante: 'CONTRIBUCIONES_BIENES_RAICES (exención, umbral y tasas; sobretasa no revisada)',
    verificadoAl: '2026-10-16',
    fuente: 'https://www.sii.cl/ayudas/ayudas_por_servicios/2242-reajustes_exenciones-2468.html',
    calculadoras: ['contribuciones'],
  },
  feriadoLegal: {
    valor: 'Feriado legal (15 días hábiles)',
    constante: 'VACACIONES',
    verificadoAl: '2026-10-16',
    fuente: 'https://www.dt.gob.cl/portal/1628/w3-article-60194.html',
    calculadoras: ['vacaciones-proporcionales', 'finiquito'],
  },
  feriados2026: {
    valor: 'Feriados nacionales 2026',
    constante: 'vacaciones.ts (lista de feriados 2026)',
    verificadoAl: '2026-10-16',
    fuente:
      'https://www.gob.cl/noticias/feriados-2026-revisa-cuantos-habra-y-cuales-son-irrenunciables/',
    calculadoras: ['vacaciones-proporcionales'],
  },
};

// ============================================
// Retiro Programado — TITRP y tablas TM2020
// ============================================
/**
 * Tasa de Interés Técnica de Retiro Programado (TITRP).
 * Fuente: Circular N° 2425 (02-10-2026) y
 * https://www.spensiones.cl/apps/tasas/tasdescto.php — 3,67% para
 * retiros programados y rentas temporales a pagar desde octubre-2026.
 * La SP la publica mensualmente (D.S. conjunto N° 47 de 2019);
 * actualizar esta constante cuando cambie.
 */
export const TITRP = {
  tasaAnual: 0.0367,
  vigenteDesde: '2026-10-01',
  circular: 'Circular N° 2425 SP',
};

/**
 * Aporte del empleador a la cuenta individual del afiliado (Ley 21.735).
 * Porcentaje de la remuneración imponible que entra a la cuenta AFP
 * (resto del 8,5% va al Seguro Social y al SIS). Calendario oficial
 * (Subsecretaría de Previsión Social, nota técnica Ley 21.735 y
 * cronograma empleadores ago-2025).
 */
export const APORTE_EMPLEADOR_AFP = [
  { desde: '2025-08-01', tasa: 0.001 },
  { desde: '2027-08-01', tasa: 0.0025 },
  { desde: '2028-08-01', tasa: 0.01 },
  { desde: '2029-08-01', tasa: 0.017 },
  { desde: '2030-08-01', tasa: 0.024 },
  { desde: '2031-08-01', tasa: 0.031 },
  { desde: '2032-08-01', tasa: 0.038 },
  { desde: '2033-08-01', tasa: 0.045 },
];
