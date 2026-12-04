// Cliente de precios oficiales de combustibles en Chile (CNE Bencina en Línea)
// y calendario normativo ENAP / MEPCO / FEPP.
//
// Fuentes primarias verificadas:
// - CNE Bencina en Línea (export zonal público de libre acceso):
//   https://api.bencinaenlinea.cl/api/estaciones/precios_combustibles/export_zonal
//   Nota: el endpoint https://api.cne.cl/api/v4/estaciones exige registro y
//   autorización; por eso este módulo consume el export zonal público de
//   Bencina en Línea.
// - ENAP Informe Semanal de Precios (publicado cada miércoles):
//   https://www.enap.cl/informe-semanal-de-precios
// - Normativa MEPCO / FEPP:
//   * Ley N° 20.765 (MEPCO: gasolinas, diésel, GLP y GNC vehicular)
//   * Ley N° 21.537 (ajustes MEPCO cada 21 días / 3 semanas, día jueves)
//   * Ley N° 21.857 (tope transitorio gasolinas y diésel hasta el 7-abr-2027)
//   * Ley N° 19.030 (FEPP: kerosene doméstico / parafina, variación semanal)

import { withDeadline } from '@/lib/api/deadline';
import { formatCLP } from '@/lib/formatters';

export const CNE_EXPORT_ZONAL_URL =
  'https://api.bencinaenlinea.cl/api/estaciones/precios_combustibles/export_zonal';
export const CNE_BENCINA_WEB_URL = 'https://www.bencinaenlinea.cl/';
export const ENAP_INFORMES_URL = 'https://www.enap.cl/informe-semanal-de-precios';

const DEFAULT_FETCH_TIMEOUT_MS = 5_000;
const CHILE_TIMEZONE = 'America/Santiago';

/**
 * Jueves ancla verificado del ciclo de 21 días del MEPCO (Ley N° 20.765 y
 * Ley N° 21.537). Confirmado por los boletines oficiales de ENAP:
 * 2026-09-10 -> 2026-10-01 -> 2026-10-22 -> 2026-11-12 -> 2026-12-03.
 */
export const MEPCO_ANCHOR_THURSDAY_ISO = '2026-11-12';
export const MEPCO_CYCLE_DAYS = 21;

/** Vigencia del tope transitorio de la Ley N° 21.857 (art. 1°). */
export const LEY_21857_START_ISO = '2026-11-17';
export const LEY_21857_END_ISO = '2027-04-07';

export type CombustibleCodigo = '93' | '95' | '97' | 'diesel' | 'parafina' | 'glp' | 'gnc';
export type CombustiblePrincipalCodigo = '93' | '95' | '97' | 'diesel' | 'parafina';
export type ZonaCombustibleCodigo = 'norte' | 'centro' | 'metropolitana' | 'sur';

export const COMBUSTIBLES_PRINCIPALES: readonly CombustiblePrincipalCodigo[] = [
  '93',
  '95',
  '97',
  'diesel',
  'parafina',
] as const;

export interface CombustibleMeta {
  codigo: CombustibleCodigo;
  nombre: string;
  nombreCorto: string;
  unidad: '$/L' | '$/m3';
  mecanismo: 'MEPCO' | 'FEPP';
}

export const COMBUSTIBLE_META: Record<CombustibleCodigo, CombustibleMeta> = {
  '93': {
    codigo: '93',
    nombre: 'Gasolina 93 octanos',
    nombreCorto: 'Bencina 93',
    unidad: '$/L',
    mecanismo: 'MEPCO',
  },
  '95': {
    codigo: '95',
    nombre: 'Gasolina 95 octanos',
    nombreCorto: 'Bencina 95',
    unidad: '$/L',
    mecanismo: 'MEPCO',
  },
  '97': {
    codigo: '97',
    nombre: 'Gasolina 97 octanos',
    nombreCorto: 'Bencina 97',
    unidad: '$/L',
    mecanismo: 'MEPCO',
  },
  diesel: {
    codigo: 'diesel',
    nombre: 'Petróleo Diésel',
    nombreCorto: 'Diésel',
    unidad: '$/L',
    mecanismo: 'MEPCO',
  },
  parafina: {
    codigo: 'parafina',
    nombre: 'Parafina (Kerosene)',
    nombreCorto: 'Parafina',
    unidad: '$/L',
    mecanismo: 'FEPP',
  },
  glp: {
    codigo: 'glp',
    nombre: 'GLP Vehicular',
    nombreCorto: 'GLP',
    unidad: '$/m3',
    mecanismo: 'MEPCO',
  },
  gnc: {
    codigo: 'gnc',
    nombre: 'GNC Vehicular',
    nombreCorto: 'GNC',
    unidad: '$/m3',
    mecanismo: 'MEPCO',
  },
};

export interface ZonaMeta {
  codigo: ZonaCombustibleCodigo;
  zonaId: number;
  nombre: string;
  regiones: string;
}

/** Agrupación oficial de regiones por macrozona según `api.bencinaenlinea.cl/api/region`. */
export const ZONAS_CNE: readonly ZonaMeta[] = [
  {
    codigo: 'norte',
    zonaId: 1,
    nombre: 'Zona Norte',
    regiones: 'Arica y Parinacota, Tarapacá, Antofagasta, Atacama y Coquimbo',
  },
  {
    codigo: 'centro',
    zonaId: 2,
    nombre: 'Zona Centro',
    regiones: "Valparaíso, O'Higgins, Maule, Ñuble y Biobío",
  },
  {
    codigo: 'metropolitana',
    zonaId: 3,
    nombre: 'Región Metropolitana',
    regiones: 'Región Metropolitana de Santiago',
  },
  {
    codigo: 'sur',
    zonaId: 4,
    nombre: 'Zona Sur',
    regiones: 'La Araucanía, Los Ríos, Los Lagos, Aysén y Magallanes',
  },
] as const;

export interface PrecioCombustibleZona {
  combustible: CombustibleCodigo;
  unidad: '$/L' | '$/m3';
  precioPromedio: number;
  /** Mínimo zonal solo si supera el filtro anti-errores de digitación; si no, null. */
  precioMin: number | null;
  /** Máximo zonal solo si supera el filtro anti-errores de digitación; si no, null. */
  precioMax: number | null;
}

export interface PreciosZonaCne {
  zona: ZonaCombustibleCodigo;
  zonaId: number;
  nombre: string;
  regiones: string;
  precios: Partial<Record<CombustibleCodigo, PrecioCombustibleZona>>;
}

export type ResumenCombustibles = Partial<Record<CombustibleCodigo, number>>;

export interface ParsedCneZonalResult {
  zonas: PreciosZonaCne[];
  resumenRM: ResumenCombustibles | null;
  /** Promedio aritmético simple de las zonas CNE disponibles (no ponderado por ventas). */
  resumenNacional: ResumenCombustibles | null;
  filasValidas: number;
  extremosDescartados: number;
}

export interface EnapUltimoInforme {
  url: string;
  titulo: string;
  periodo: string | null;
}

export interface CalendarioCombustibles {
  /** Fecha calendario actual en zona horaria America/Santiago (AAAA-MM-DD). */
  hoyIso: string;
  /** Próximo miércoles de publicación ENAP (hoy mismo si es miércoles). */
  proximoInformeEnap: string;
  diasParaInformeEnap: number;
  esDiaDeInformeEnap: boolean;
  /** Próximo jueves de vigencia semanal (aplica siempre a parafina bajo FEPP). */
  proximoJuevesSemanal: string;
  diasParaJuevesSemanal: number;
  /** Próximo jueves del ciclo de 21 días MEPCO (hoy mismo si hoy es jueves MEPCO). */
  proximoCambioMepco: string;
  /** Miércoles previo al próximo jueves de cambio MEPCO. */
  informeProximoCambioMepco: string;
  diasParaCambioMepco: number;
  hoyCambiaMepco: boolean;
  /** True si el jueves de esta semana calendario corresponde a cambio MEPCO. */
  esSemanaDeCambioMepco: boolean;
  /** True si el `proximoInformeEnap` (próximo miércoles) precede a un jueves con cambio MEPCO. */
  proximoInformeIncluyeMepco: boolean;
  /** Último jueves de ciclo MEPCO anterior a `proximoCambioMepco`. */
  ultimoCambioMepco: string;
  /** Siguiente jueves MEPCO posterior a `proximoCambioMepco` (+21 días). */
  siguienteCambioMepco: string;
  /** True entre el 17-nov-2026 y el 7-abr-2027 (tope transitorio Ley N° 21.857). */
  topeLey21857Vigente: boolean;
}

export interface BencinaChileSnapshot {
  estado: 'live' | 'no_disponible';
  fuenteNombre: string;
  fuenteUrl: string;
  /** Timestamp ISO real entregado por el header Last-Modified/Date de CNE (o null si no hubo respuesta). */
  actualizadoEn: string | null;
  /** Fecha AAAA-MM-DD en America/Santiago correspondiente a `actualizadoEn`. */
  fechaObservada: string | null;
  zonas: PreciosZonaCne[];
  resumenRM: ResumenCombustibles | null;
  resumenNacional: ResumenCombustibles | null;
  extremosDescartados: number;
  enapUltimoInforme: EnapUltimoInforme | null;
  calendario: CalendarioCombustibles;
  errorDetalle?: string;
}

export interface FetchBencinaOptions {
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  now?: Date;
}

const GRUPO_A_COMBUSTIBLE: Record<string, CombustibleCodigo> = {
  '1,8': '93',
  '7,9': '95',
  '2,10': '97',
  '3,11': 'diesel',
  '4,12': 'parafina',
  '6': 'glp',
  '5': 'gnc',
};

const CORTO_A_COMBUSTIBLE: Record<string, CombustibleCodigo> = {
  '93': '93',
  A93: '93',
  '95': '95',
  A95: '95',
  '97': '97',
  A97: '97',
  DI: 'diesel',
  ADI: 'diesel',
  KE: 'parafina',
  AKE: 'parafina',
  GLP: 'glp',
  GNC: 'gnc',
};

const ZONA_ID_MAP = new Map<number, ZonaMeta>(ZONAS_CNE.map((z) => [z.zonaId, z]));

/** Separa una línea CSV RFC 4180 respetando comas dentro de comillas dobles. */
export function splitCsvLine(line: string): string[] {
  const fields: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      fields.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  fields.push(current.trim());
  return fields;
}

function resolveCombustibleCodigo(
  grupo: string,
  corto: string,
  largo: string,
): CombustibleCodigo | null {
  const g = grupo.replace(/\s+/g, '');
  if (g && GRUPO_A_COMBUSTIBLE[g]) return GRUPO_A_COMBUSTIBLE[g];

  const c = corto.trim().toUpperCase();
  if (c && CORTO_A_COMBUSTIBLE[c]) return CORTO_A_COMBUSTIBLE[c];

  const l = largo.toLowerCase();
  if (l.includes('93')) return '93';
  if (l.includes('95')) return '95';
  if (l.includes('97')) return '97';
  if (l.includes('diesel') || l.includes('diésel')) return 'diesel';
  if (l.includes('kerosene') || l.includes('parafina')) return 'parafina';
  if (l.includes('glp')) return 'glp';
  if (l.includes('gnc')) return 'gnc';
  return null;
}

function resolveZonaMeta(zonaIdRaw: string, zonaNombreRaw: string): ZonaMeta | null {
  const zonaId = Number.parseInt(zonaIdRaw, 10);
  if (Number.isInteger(zonaId) && ZONA_ID_MAP.has(zonaId)) {
    return ZONA_ID_MAP.get(zonaId) ?? null;
  }
  const normalized = zonaNombreRaw.toLowerCase();
  if (normalized.includes('norte')) return ZONAS_CNE[0];
  if (normalized.includes('centro')) return ZONAS_CNE[1];
  if (normalized.includes('metro')) return ZONAS_CNE[2];
  if (normalized.includes('sur')) return ZONAS_CNE[3];
  return null;
}

function isValidAverage(codigo: CombustibleCodigo, value: number): boolean {
  if (!Number.isFinite(value)) return false;
  const isGas = codigo === 'glp' || codigo === 'gnc';
  return isGas ? value >= 150 && value <= 2_500 : value >= 400 && value <= 4_000;
}

function sanitizeExtreme(value: number, average: number, kind: 'min' | 'max'): number | null {
  if (!Number.isFinite(value) || value <= 0) return null;
  if (kind === 'min' && (value > average || value < average * 0.5)) return null;
  if (kind === 'max' && (value < average || value > average * 1.5)) return null;
  return Math.round(value * 10) / 10;
}

/**
 * Parsea el CSV público `export_zonal` de CNE Bencina en Línea.
 * Valida rangos de cordura en promedios y descarta extremos imposibles
 * (como errores de digitación de $1/L o sobre $10.000/L).
 */
export function parseCneExportZonalCsv(csvText: string): ParsedCneZonalResult {
  const empty: ParsedCneZonalResult = {
    zonas: [],
    resumenRM: null,
    resumenNacional: null,
    filasValidas: 0,
    extremosDescartados: 0,
  };

  const cleaned = csvText.replace(/^\uFEFF/, '').trim();
  if (!cleaned) return empty;

  const lines = cleaned.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return empty;

  const headers = splitCsvLine(lines[0]).map((h) => h.toLowerCase());
  const idxZonaId = headers.indexOf('zona_geografica_id');
  const idxZonaNombre = headers.indexOf('zona_geografica_nombre');
  const idxCorto = headers.indexOf('combustible_nombre_corto');
  const idxLargo = headers.indexOf('combustible_nombre_largo');
  const idxPromedio = headers.indexOf('precio_promedio');
  const idxMin = headers.indexOf('precio_min');
  const idxMax = headers.indexOf('precio_max');
  const idxGrupo = headers.indexOf('grupo_tipo_combustible');

  if (idxPromedio === -1 || (idxZonaId === -1 && idxZonaNombre === -1)) {
    return empty;
  }

  const byZone = new Map<ZonaCombustibleCodigo, PreciosZonaCne>();
  let filasValidas = 0;
  let extremosDescartados = 0;

  for (let i = 1; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i]);
    if (cols.length <= idxPromedio) continue;

    const zonaMeta = resolveZonaMeta(
      idxZonaId >= 0 ? (cols[idxZonaId] ?? '') : '',
      idxZonaNombre >= 0 ? (cols[idxZonaNombre] ?? '') : '',
    );
    if (!zonaMeta) continue;

    const combCodigo = resolveCombustibleCodigo(
      idxGrupo >= 0 ? (cols[idxGrupo] ?? '') : '',
      idxCorto >= 0 ? (cols[idxCorto] ?? '') : '',
      idxLargo >= 0 ? (cols[idxLargo] ?? '') : '',
    );
    if (!combCodigo) continue;

    const promedio = Number.parseFloat(cols[idxPromedio] ?? '');
    if (!isValidAverage(combCodigo, promedio)) continue;

    const rawMin = idxMin >= 0 ? Number.parseFloat(cols[idxMin] ?? '') : Number.NaN;
    const rawMax = idxMax >= 0 ? Number.parseFloat(cols[idxMax] ?? '') : Number.NaN;
    const precioMin = sanitizeExtreme(rawMin, promedio, 'min');
    const precioMax = sanitizeExtreme(rawMax, promedio, 'max');

    if (Number.isFinite(rawMin) && precioMin === null) extremosDescartados++;
    if (Number.isFinite(rawMax) && precioMax === null) extremosDescartados++;

    let zoneEntry = byZone.get(zonaMeta.codigo);
    if (!zoneEntry) {
      zoneEntry = {
        zona: zonaMeta.codigo,
        zonaId: zonaMeta.zonaId,
        nombre: zonaMeta.nombre,
        regiones: zonaMeta.regiones,
        precios: {},
      };
      byZone.set(zonaMeta.codigo, zoneEntry);
    }

    const roundedPromedio = Math.round(promedio * 10) / 10;
    const existing = zoneEntry.precios[combCodigo];
    if (!existing) {
      zoneEntry.precios[combCodigo] = {
        combustible: combCodigo,
        unidad: COMBUSTIBLE_META[combCodigo].unidad,
        precioPromedio: roundedPromedio,
        precioMin,
        precioMax,
      };
      filasValidas++;
    }
  }

  const zonas = ZONAS_CNE.map((meta) => byZone.get(meta.codigo)).filter(
    (entry): entry is PreciosZonaCne => Boolean(entry),
  );
  if (zonas.length === 0) return empty;

  const rmEntry = byZone.get('metropolitana');
  const resumenRM: ResumenCombustibles | null = rmEntry
    ? Object.fromEntries(
        Object.entries(rmEntry.precios).map(([k, v]) => [k, v.precioPromedio]),
      )
    : null;

  const resumenNacional: ResumenCombustibles = {};
  const allCodigos: CombustibleCodigo[] = ['93', '95', '97', 'diesel', 'parafina', 'glp', 'gnc'];
  for (const codigo of allCodigos) {
    const values = zonas
      .map((z) => z.precios[codigo]?.precioPromedio)
      .filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
    if (values.length > 0) {
      const avg = values.reduce((acc, v) => acc + v, 0) / values.length;
      resumenNacional[codigo] = Math.round(avg * 10) / 10;
    }
  }

  return {
    zonas,
    resumenRM,
    resumenNacional: Object.keys(resumenNacional).length > 0 ? resumenNacional : null,
    filasValidas,
    extremosDescartados,
  };
}

/** Extrae el enlace y período del último informe semanal publicado en enap.cl. */
export function parseEnapLatestReportHtml(html: string): EnapUltimoInforme | null {
  if (!html) return null;
  const regex =
    /<a\b[^>]*href=["'](https:\/\/www\.enap\.cl\/files\/get\/\d+|\/files\/get\/\d+)["'][^>]*>([\s\S]*?)<\/a>/gi;

  for (const match of html.matchAll(regex)) {
    const rawHref = match[1];
    const text = match[2]
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!/informe\s+de\s+precios\s+estimados/i.test(text)) continue;

    const url = rawHref.startsWith('http') ? rawHref : `https://www.enap.cl${rawHref}`;
    const cleanedTitle = text.replace(/\s+\d+(?:[.,]\d+)?\s*(?:kb|mb)\b.*$/i, '').trim();
    const dashParts = cleanedTitle.split(/\s*-\s*/);
    const periodo = dashParts.length > 1 ? dashParts.slice(1).join(' - ').trim() : null;

    return {
      url,
      titulo: cleanedTitle,
      periodo: periodo || null,
    };
  }
  return null;
}

// ============================================
// Calendario oficial ENAP / MEPCO / FEPP
// Zona horaria: America/Santiago
// ============================================

function toSantiagoIsoDate(date: Date): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: CHILE_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const year = parts.find((p) => p.type === 'year')?.value ?? '2026';
  const month = parts.find((p) => p.type === 'month')?.value ?? '01';
  const day = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${year}-${month}-${day}`;
}

function parseIsoNoonUtc(isoDate: string): number {
  const [y, m, d] = isoDate.split('-').map(Number);
  return Date.UTC(y, m - 1, d, 12, 0, 0);
}

function addCalendarDays(isoDate: string, days: number): string {
  const ms = parseIsoNoonUtc(isoDate) + days * 86_400_000;
  const d = new Date(ms);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function diffCalendarDays(fromIso: string, toIso: string): number {
  return Math.round((parseIsoNoonUtc(toIso) - parseIsoNoonUtc(fromIso)) / 86_400_000);
}

function weekdayFromIso(isoDate: string): number {
  return new Date(parseIsoNoonUtc(isoDate)).getUTCDay();
}

/**
 * Calcula las próximas fechas del informe semanal ENAP (miércoles), vigencia
 * semanal de parafina/FEPP (jueves) y ciclo cada 21 días del MEPCO (jueves)
 * usando siempre fecha calendario en `America/Santiago`.
 */
export function calcularCalendarioCombustibles(now: Date = new Date()): CalendarioCombustibles {
  const hoyIso = toSantiagoIsoDate(now);
  const weekday = weekdayFromIso(hoyIso); // 0=dom, 1=lun, 2=mar, 3=mié, 4=jue, 5=vie, 6=sáb

  // Miércoles más próximo (hoy mismo si es miércoles).
  const diasParaInformeEnap = (3 - weekday + 7) % 7;
  const proximoInformeEnap = addCalendarDays(hoyIso, diasParaInformeEnap);

  // Jueves semanal más próximo (hoy mismo si es jueves).
  const diasParaJuevesSemanal = (4 - weekday + 7) % 7;
  const proximoJuevesSemanal = addCalendarDays(hoyIso, diasParaJuevesSemanal);

  // Ciclo de 21 días MEPCO anclado al jueves verificado MEPCO_ANCHOR_THURSDAY_ISO.
  const diffFromAnchor = diffCalendarDays(MEPCO_ANCHOR_THURSDAY_ISO, hoyIso);
  const remainder = ((diffFromAnchor % MEPCO_CYCLE_DAYS) + MEPCO_CYCLE_DAYS) % MEPCO_CYCLE_DAYS;
  const diasParaCambioMepco = remainder === 0 ? 0 : MEPCO_CYCLE_DAYS - remainder;
  const proximoCambioMepco = addCalendarDays(hoyIso, diasParaCambioMepco);
  const informeProximoCambioMepco = addCalendarDays(proximoCambioMepco, -1);
  const ultimoCambioMepco = addCalendarDays(proximoCambioMepco, -MEPCO_CYCLE_DAYS);
  const siguienteCambioMepco = addCalendarDays(proximoCambioMepco, MEPCO_CYCLE_DAYS);
  const juevesDelProximoInforme = addCalendarDays(proximoInformeEnap, 1);
  const proximoInformeIncluyeMepco =
    juevesDelProximoInforme === proximoCambioMepco ||
    juevesDelProximoInforme === siguienteCambioMepco;

  return {
    hoyIso,
    proximoInformeEnap,
    diasParaInformeEnap,
    esDiaDeInformeEnap: diasParaInformeEnap === 0,
    proximoJuevesSemanal,
    diasParaJuevesSemanal,
    proximoCambioMepco,
    informeProximoCambioMepco,
    diasParaCambioMepco,
    hoyCambiaMepco: diasParaCambioMepco === 0,
    esSemanaDeCambioMepco: proximoJuevesSemanal === proximoCambioMepco,
    proximoInformeIncluyeMepco,
    ultimoCambioMepco,
    siguienteCambioMepco,
    topeLey21857Vigente: hoyIso >= LEY_21857_START_ISO && hoyIso <= LEY_21857_END_ISO,
  };
}

export function formatFechaLargaChile(isoDate: string): string {
  const date = new Date(parseIsoNoonUtc(isoDate));
  return new Intl.DateTimeFormat('es-CL', {
    timeZone: CHILE_TIMEZONE,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatFechaHoraChile(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) return isoTimestamp;
  return new Intl.DateTimeFormat('es-CL', {
    timeZone: CHILE_TIMEZONE,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatPrecioLitro(value: number): string {
  return `${formatCLP(Math.round(value))}/L`;
}

/**
 * Construye título (<= 45 chars sin sufijo para garantizar <= 60 con " | CalculaChile")
 * y descripción (<= 155 chars) consistentes para SEO.
 */
export function buildBencinaSeoCopy(snapshot: BencinaChileSnapshot): {
  title: string;
  description: string;
} {
  const rm93 = snapshot.resumenRM?.['93'];
  const rm95 = snapshot.resumenRM?.['95'];
  const rm97 = snapshot.resumenRM?.['97'];
  const rmDiesel = snapshot.resumenRM?.diesel;
  const nac93 = snapshot.resumenNacional?.['93'];

  if (snapshot.estado === 'live' && rm93 != null) {
    const candidateTitle = `Valor bencina hoy: 93 a ${formatPrecioLitro(rm93)} en RM`;
    const title =
      candidateTitle.length <= 45 ? candidateTitle : 'Valor bencina hoy en Chile: 93, 95 y 97';

    const parts: string[] = [`93 a ${formatPrecioLitro(rm93)}`];
    if (rm95 != null) parts.push(`95 a ${formatPrecioLitro(rm95)}`);
    if (rm97 != null) parts.push(`97 a ${formatPrecioLitro(rm97)}`);
    if (rmDiesel != null) parts.push(`diésel a ${formatPrecioLitro(rmDiesel)}`);

    const fullDesc = `Bencinas hoy en RM (CNE): ${parts.join(', ')}. Revisa valor 93 por zona, descuentos y próximo cambio ENAP/MEPCO.`;
    const description =
      fullDesc.length <= 155
        ? fullDesc
        : `Precio promedio en RM según CNE: ${parts.slice(0, 2).join(', ')}. Valores por zona y calendario oficial ENAP/MEPCO.`;
    return { title, description };
  }

  if (snapshot.estado === 'live' && nac93 != null) {
    const candidateTitle = `Valor bencina hoy: 93 a ${formatPrecioLitro(nac93)}`;
    const title =
      candidateTitle.length <= 45 ? candidateTitle : 'Valor bencina hoy en Chile: 93, 95 y 97';
    const description = `Precio promedio referencial CNE en Chile: gasolina 93 a ${formatPrecioLitro(nac93)}. Zonas del país y calendario oficial ENAP/MEPCO.`;
    return { title, description };
  }

  return {
    title: 'Valor bencina hoy en Chile: 93, 95 y 97',
    description:
      'Precio de la bencina 93, 95, 97, diésel y parafina en Chile según CNE Bencina en Línea, calendario oficial ENAP/MEPCO y calculadoras de auto.',
  };
}

async function requestCneExportZonal(
  fetchImpl: typeof fetch,
  timeoutMs: number,
): Promise<{ csv: string; observedIso: string | null } | null> {
  try {
    const response = await fetchImpl(CNE_EXPORT_ZONAL_URL, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(timeoutMs),
      headers: {
        Accept: 'text/plain, text/csv, */*',
        'User-Agent': 'CalculaChile/1.0 (+https://calculadorachile.cl)',
      },
    });
    if (!response.ok) return null;
    const csv = await response.text();
    const headerTimestamp = response.headers.get('last-modified') ?? response.headers.get('date');
    let observedIso: string | null = null;
    if (headerTimestamp) {
      const parsedDate = new Date(headerTimestamp);
      if (!Number.isNaN(parsedDate.getTime())) {
        observedIso = parsedDate.toISOString();
      }
    }
    return { csv, observedIso };
  } catch {
    return null;
  }
}

async function requestEnapLatestReport(
  fetchImpl: typeof fetch,
  timeoutMs: number,
): Promise<EnapUltimoInforme | null> {
  try {
    const response = await fetchImpl(ENAP_INFORMES_URL, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(timeoutMs),
      headers: {
        Accept: 'text/html, */*',
        'User-Agent': 'CalculaChile/1.0 (+https://calculadorachile.cl)',
      },
    });
    if (!response.ok) return null;
    const html = await response.text();
    return parseEnapLatestReportHtml(html);
  } catch {
    return null;
  }
}

/**
 * Obtiene precios promedio zonales en vivo desde CNE Bencina en Línea,
 * el enlace al último informe semanal de ENAP y el calendario oficial MEPCO/FEPP.
 * Si CNE falla o excede el timeout, degrada limpiamente sin inventar precios.
 */
export async function fetchBencinaChile(
  opts: FetchBencinaOptions = {},
): Promise<BencinaChileSnapshot> {
  const fetchImpl = opts.fetchImpl ?? fetch;
  const timeoutMs = opts.timeoutMs ?? DEFAULT_FETCH_TIMEOUT_MS;
  const deadlineMs = timeoutMs + Math.min(1_000, timeoutMs);
  const now = opts.now ?? new Date();
  const calendario = calcularCalendarioCombustibles(now);

  const [cneResult, enapUltimoInforme] = await Promise.all([
    withDeadline(requestCneExportZonal(fetchImpl, timeoutMs), deadlineMs, null),
    withDeadline(requestEnapLatestReport(fetchImpl, Math.min(timeoutMs, 4_000)), deadlineMs, null),
  ]);

  if (!cneResult) {
    return {
      estado: 'no_disponible',
      fuenteNombre: 'Comisión Nacional de Energía (CNE) — Bencina en Línea',
      fuenteUrl: CNE_BENCINA_WEB_URL,
      actualizadoEn: null,
      fechaObservada: null,
      zonas: [],
      resumenRM: null,
      resumenNacional: null,
      extremosDescartados: 0,
      enapUltimoInforme,
      calendario,
      errorDetalle: 'La fuente pública de CNE Bencina en Línea no respondió dentro del plazo.',
    };
  }

  const parsed = parseCneExportZonalCsv(cneResult.csv);
  const hasCorePrices = COMBUSTIBLES_PRINCIPALES.some(
    (c) => parsed.resumenRM?.[c] != null || parsed.resumenNacional?.[c] != null,
  );

  if (!hasCorePrices || parsed.zonas.length === 0) {
    return {
      estado: 'no_disponible',
      fuenteNombre: 'Comisión Nacional de Energía (CNE) — Bencina en Línea',
      fuenteUrl: CNE_BENCINA_WEB_URL,
      actualizadoEn: null,
      fechaObservada: null,
      zonas: [],
      resumenRM: null,
      resumenNacional: null,
      extremosDescartados: parsed.extremosDescartados,
      enapUltimoInforme,
      calendario,
      errorDetalle: 'El archivo zonal de CNE no entregó precios válidos en esta consulta.',
    };
  }

  const observadoIso = cneResult.observedIso ?? now.toISOString();
  return {
    estado: 'live',
    fuenteNombre: 'Comisión Nacional de Energía (CNE) — Bencina en Línea',
    fuenteUrl: CNE_BENCINA_WEB_URL,
    actualizadoEn: observadoIso,
    fechaObservada: toSantiagoIsoDate(new Date(observadoIso)),
    zonas: parsed.zonas,
    resumenRM: parsed.resumenRM,
    resumenNacional: parsed.resumenNacional,
    extremosDescartados: parsed.extremosDescartados,
    enapUltimoInforme,
    calendario,
  };
}
