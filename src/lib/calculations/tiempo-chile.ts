// ============================================
// Hora oficial de Chile y cambios de horario
// --------------------------------------------
// Fuente normativa: DS N° 98 de 2026 (Interior, D.O. 02-07-2026),
// que reemplazó el artículo único del DS N° 1.286 de 2018 y fijó el
// adelanto de 60 minutos de la hora oficial de Chile Continental y
// Chile Insular Occidental desde las 24:00 del primer sábado de
// septiembre hasta las 24:00 del primer sábado de abril siguiente,
// para los períodos 2026-2027, 2027-2028 y 2028-2029. Aysén y
// Magallanes quedan en UTC-3 permanente (DS N° 93 de 2025). El DS
// N° 224 de 2022 rigió el calendario anterior, vencido en abril de 2026.
// Los offsets en vivo se leen con Intl (tzdata del navegador/servidor).
// ============================================

export const DS_98_2026_URL =
  'https://www.bcn.cl/leychile/Navegar?idNorma=1225724&idParte=10600879&idVersion=2026-07-02';
export const DS_1286_2018_URL = 'https://www.bcn.cl/leychile/navegar?idNorma=1125760';

export interface ZonaChile {
  id: string;
  nombre: string;
  /** Zona IANA usada para leer la hora con Intl. */
  timeZone: string;
  detalle: string;
}

export const ZONAS_CHILE: ZonaChile[] = [
  {
    id: 'continental',
    nombre: 'Chile continental (Santiago)',
    timeZone: 'America/Santiago',
    detalle: 'Arica y Parinacota a Los Lagos. Cambia de hora en abril y septiembre.',
  },
  {
    id: 'magallanes-aysen',
    nombre: 'Aysén y Magallanes (Punta Arenas, Coyhaique)',
    timeZone: 'America/Punta_Arenas',
    detalle: 'UTC-3 todo el año: no cambian la hora (DS 93/2025 y DS 98/2026).',
  },
  {
    id: 'insular',
    nombre: 'Isla de Pascua (Rapa Nui)',
    timeZone: 'Pacific/Easter',
    detalle: 'Chile Insular Occidental: dos horas menos que Santiago; cambia junto al continente.',
  },
];

// Un formateador por zona: crear Intl.DateTimeFormat es caro y las
// transiciones de horario lo consultan cientos de veces por render.
const FORMATEADORES_OFFSET = new Map<string, Intl.DateTimeFormat>();

function formateadorOffset(timeZone: string): Intl.DateTimeFormat {
  let f = FORMATEADORES_OFFSET.get(timeZone);
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    FORMATEADORES_OFFSET.set(timeZone, f);
  }
  return f;
}

/** Offset respecto de UTC en minutos (ej. −180 para UTC−3) leído con Intl. */
export function offsetMinutos(timeZone: string, fecha: Date): number {
  const partes = formateadorOffset(timeZone).formatToParts(fecha);
  const get = (t: string) => Number(partes.find((p) => p.type === t)?.value ?? 0);
  const comoUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour') % 24, get('minute'), get('second'));
  const base = Math.floor(fecha.getTime() / 1000) * 1000;
  return Math.round((comoUtc - base) / 60_000);
}

export function formatearOffset(minutos: number): string {
  const signo = minutos < 0 ? '−' : '+';
  const abs = Math.abs(minutos);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return `UTC${signo}${h}${m ? `:${String(m).padStart(2, '0')}` : ''}`;
}

/** Primer sábado (día del mes) de un mes dado (mes 1–12). */
export function primerSabado(anio: number, mes: number): number {
  const dow = new Date(Date.UTC(anio, mes - 1, 1)).getUTCDay(); // 0 = domingo
  return 1 + ((6 - dow + 7) % 7);
}

export interface CambioHora {
  tipo: 'verano' | 'invierno';
  /** Sábado del cambio (YYYY-MM-DD, hora local). */
  sabado: string;
  /** Instante exacto del cambio (24:00 hora local del continente). */
  instante: Date;
  /** Qué hacer con el reloj en el continente. */
  accion: string;
}

/** Años de inicio de los períodos de horario de verano fijados por el DS 98/2026. */
export const PERIODOS_VERANO_DS98 = [2026, 2027, 2028] as const;

function iso(anio: number, mes: number, dia: number): string {
  return `${anio}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
}

/** Todos los cambios de hora fijados por la norma vigente, en orden cronológico. */
export function cambiosHoraVigentes(): CambioHora[] {
  const lista: CambioHora[] = [];
  for (const anio of PERIODOS_VERANO_DS98) {
    const sep = primerSabado(anio, 9);
    // 24:00 del sábado en UTC−4 = domingo 04:00 UTC.
    lista.push({
      tipo: 'verano',
      sabado: iso(anio, 9, sep),
      instante: new Date(Date.UTC(anio, 8, sep + 1, 4, 0, 0)),
      accion: 'Adelantar el reloj 60 minutos: a las 24:00 del sábado pasa a la 01:00 del domingo (UTC−4 → UTC−3).',
    });
    const abr = primerSabado(anio + 1, 4);
    // 24:00 del sábado en UTC−3 = domingo 03:00 UTC.
    lista.push({
      tipo: 'invierno',
      sabado: iso(anio + 1, 4, abr),
      instante: new Date(Date.UTC(anio + 1, 3, abr + 1, 3, 0, 0)),
      accion: 'Atrasar el reloj 60 minutos: a las 24:00 del sábado vuelve a las 23:00 (UTC−3 → UTC−4).',
    });
  }
  return lista;
}

/** Próximo cambio de hora desde `ahora`, o null si la norma vigente no fija más cambios. */
export function proximoCambioHora(ahora: Date = new Date()): CambioHora | null {
  return cambiosHoraVigentes().find((c) => c.instante.getTime() > ahora.getTime()) ?? null;
}

/** Offset oficial del continente según el DS 98/2026 (null fuera del calendario fijado). */
export function offsetContinentalSegunDecreto(fecha: Date): -180 | -240 | null {
  const cambios = cambiosHoraVigentes();
  const t = fecha.getTime();
  // Antes del 05-04-2026 03:00 UTC (fin del último verano del DS 224/2022) no aplica.
  if (t < Date.UTC(2026, 3, 5, 3, 0, 0)) return null;
  if (t >= cambios[cambios.length - 1].instante.getTime()) return null;
  let offset: -180 | -240 = -240;
  for (const c of cambios) {
    if (t >= c.instante.getTime()) offset = c.tipo === 'verano' ? -180 : -240;
  }
  return offset;
}

export function diasHasta(destino: Date, ahora: Date = new Date()): number {
  return Math.max(0, Math.ceil((destino.getTime() - ahora.getTime()) / 86_400_000));
}

// ---------- Diferencia horaria con otros países ----------

/** Diferencia (horas) de `timeZone` respecto de Chile continental en una fecha. */
export function diferenciaConChile(timeZone: string, fecha: Date): number {
  return (offsetMinutos(timeZone, fecha) - offsetMinutos('America/Santiago', fecha)) / 60;
}

export function describirDiferencia(horas: number, lugar: string): string {
  if (horas === 0) return `${lugar} tiene la misma hora que Chile continental.`;
  const abs = Math.abs(horas);
  const txt = Number.isInteger(abs) ? `${abs}` : abs.toLocaleString('es-CL', { maximumFractionDigits: 2 });
  const unidad = abs === 1 ? 'hora' : 'horas';
  return horas > 0
    ? `${lugar} está ${txt} ${unidad} adelante de Chile continental.`
    : `${lugar} está ${txt} ${unidad} atrás de Chile continental.`;
}

// ---------- Conversión de fecha y hora entre zonas ----------

const DIAS_SEMANA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MESES_LARGOS = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];

export interface PartesLocales {
  /** YYYY-MM-DD en la zona. */
  fecha: string;
  /** HH:MM (00–23) en la zona. */
  hora: string;
}

/** Fecha y hora de pared de un instante en `timeZone`. */
export function partesLocales(timeZone: string, instante: Date): PartesLocales {
  const partes = formateadorOffset(timeZone).formatToParts(instante);
  const get = (t: string) => partes.find((p) => p.type === t)?.value ?? '00';
  const hora = String(Number(get('hour')) % 24).padStart(2, '0');
  return { fecha: `${get('year')}-${get('month')}-${get('day')}`, hora: `${hora}:${get('minute')}` };
}

/** «2027-03-28» → «domingo 28 de marzo de 2027» (sin depender del ICU del entorno). */
export function fechaLargaConDia(fecha: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fecha);
  if (!m) return fecha;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12));
  return `${DIAS_SEMANA[d.getUTCDay()]} ${d.getUTCDate()} de ${MESES_LARGOS[d.getUTCMonth()]} de ${d.getUTCFullYear()}`;
}

export interface InstanteLocal {
  instante: Date;
  /**
   * false si esa hora no existe en la zona (salto del horario de verano):
   * `instante` corresponde entonces a la hora equivalente tras el salto.
   */
  existe: boolean;
}

/** Instante de una fecha (YYYY-MM-DD) y hora (HH:MM) de pared en `timeZone`, o null si no es válida. */
export function instanteDesdeHoraLocal(
  timeZone: string,
  fecha: string,
  hora: string,
): InstanteLocal | null {
  const f = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fecha);
  const h = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(hora);
  if (!f || !h) return null;
  const [anio, mes, dia] = [Number(f[1]), Number(f[2]), Number(f[3])];
  const comoUtc = Date.UTC(anio, mes - 1, dia, Number(h[1]), Number(h[2]));
  if (new Date(comoUtc).getUTCDate() !== dia) return null;
  // Dos pasadas: el offset correcto es el del instante resultante.
  let t = comoUtc - offsetMinutos(timeZone, new Date(comoUtc)) * 60_000;
  t = comoUtc - offsetMinutos(timeZone, new Date(t)) * 60_000;
  const instante = new Date(t);
  const vuelta = partesLocales(timeZone, instante);
  return { instante, existe: vuelta.fecha === fecha && vuelta.hora === hora };
}

export interface TransicionOffset {
  /** Primer instante con el offset nuevo. */
  instante: Date;
  antes: number;
  despues: number;
}

/**
 * Cambios de offset de `timeZone` entre dos instantes, leídos de la tzdata
 * del entorno (Intl) con precisión de un minuto. Revisa por semanas: los
 * cambios de horario de una misma zona están separados por meses.
 */
export function transicionesOffset(timeZone: string, desde: Date, hasta: Date): TransicionOffset[] {
  const MINUTO = 60_000;
  const PASO = 7 * 86_400_000;
  const lista: TransicionOffset[] = [];
  const fin = hasta.getTime();
  let t0 = Math.floor(desde.getTime() / MINUTO) * MINUTO;
  let o0 = offsetMinutos(timeZone, new Date(t0));
  while (t0 < fin) {
    const t1 = Math.min(t0 + PASO, Math.ceil(fin / MINUTO) * MINUTO);
    const o1 = offsetMinutos(timeZone, new Date(t1));
    if (o1 !== o0) {
      let lo = t0;
      let hi = t1;
      while (hi - lo > MINUTO) {
        const mid = lo + Math.floor((hi - lo) / (2 * MINUTO)) * MINUTO;
        if (offsetMinutos(timeZone, new Date(mid)) === o0) lo = mid;
        else hi = mid;
      }
      lista.push({ instante: new Date(hi), antes: o0, despues: o1 });
    }
    t0 = t1;
    o0 = o1;
  }
  return lista;
}

/** Fecha y hora local con que se anuncia un cambio (p. ej. «24:00» del sábado en Chile). */
export function horaLocalDelCambio(timeZone: string, instante: Date): PartesLocales {
  const previo = partesLocales(timeZone, new Date(instante.getTime() - 60_000));
  const [h, m] = previo.hora.split(':').map(Number);
  const total = h * 60 + m + 1;
  return {
    fecha: previo.fecha,
    hora: `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`,
  };
}
