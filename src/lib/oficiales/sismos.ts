const CSN_EVENT_API = 'https://eew.csn.uchile.cl/fdsnws/event/1/query';
const USGS_EVENT_API = 'https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&minlatitude=-56&maxlatitude=-17&minlongitude=-76&maxlongitude=-66&limit=30&orderby=time';
const FETCH_TIMEOUT_MS = 6_000;

export const ZONAS_SISMICAS = ['Norte Grande', 'Norte Chico', 'Zona Central', 'Zona Sur', 'Zona Austral'] as const;
export type ZonaSismica = (typeof ZONAS_SISMICAS)[number];

export interface SismoEvento {
  id: string;
  fechaUtc: string;
  magnitud: number;
  tipoMagnitud?: string;
  profundidadKm: number;
  latitud: number;
  longitud: number;
  referencia: string;
  fuente: 'CSN' | 'USGS';
  zona: ZonaSismica;
}

// Bandas aproximadas por latitud, aplicables también a epicentros mar adentro.
export function zonaSismica(latitud: number): ZonaSismica {
  if (latitud >= -26) return 'Norte Grande';
  if (latitud >= -32) return 'Norte Chico';
  if (latitud >= -37) return 'Zona Central';
  if (latitud >= -44) return 'Zona Sur';
  return 'Zona Austral';
}

export function esReferenciaClaramenteChilena(referencia: string): boolean {
  const texto = referencia
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  if (/\b(argentina|peru|bolivia|frontera|border)\b/.test(texto)) return false;
  return /\bchile\b/.test(texto);
}

export function seleccionarSismoDestacado(eventos: SismoEvento[]): {
  evento: SismoEvento | undefined;
  coberturaUsgs: boolean;
  usaEventoChilenoPosterior: boolean;
} {
  const [first] = eventos;
  if (!first) {
    return { evento: undefined, coberturaUsgs: false, usaEventoChilenoPosterior: false };
  }
  if (first.fuente !== 'USGS' || esReferenciaClaramenteChilena(first.referencia)) {
    return { evento: first, coberturaUsgs: false, usaEventoChilenoPosterior: false };
  }
  const chileno = eventos.find((evento) => esReferenciaClaramenteChilena(evento.referencia));
  return {
    evento: chileno ?? first,
    coberturaUsgs: !chileno,
    usaEventoChilenoPosterior: Boolean(chileno),
  };
}

export const MERCALLI_REFERENCIAL = [
  { magnitud: '1,0–2,9', intensidad: 'I', efecto: 'Generalmente imperceptible.' },
  { magnitud: '3,0–3,9', intensidad: 'III', efecto: 'Puede sentirse en interiores.' },
  { magnitud: '4,0–4,9', intensidad: 'IV–V', efecto: 'Vibran ventanas y objetos livianos.' },
  { magnitud: '5,0–5,9', intensidad: 'VI–VII', efecto: 'Pueden caer objetos y aparecer daños leves.' },
  { magnitud: '6,0–6,9', intensidad: 'VII–IX', efecto: 'Puede haber daños considerables.' },
  { magnitud: '7,0 o más', intensidad: 'VIII o mayor', efecto: 'Puede causar daños graves cerca del epicentro.' },
];

const RUMBOS: Record<string, string> = {
  N: 'norte', NNE: 'nornoreste', NE: 'noreste', ENE: 'estenoreste',
  E: 'este', ESE: 'estesureste', SE: 'sureste', SSE: 'sursureste',
  S: 'sur', SSW: 'sursuroeste', SW: 'suroeste', WSW: 'oestesuroeste',
  W: 'oeste', WNW: 'oestenoroeste', NW: 'noroeste', NNW: 'nornoroeste',
};

/** El USGS escribe «17 km ENE of San Clemente, Chile»; lo que no calce con ese formato queda igual. */
export function referenciaEnEspanol(lugar: string): string {
  return lugar.trim()
    .replace(/^(\d+) km ([NSEW]{1,3}) of /, (original, km: string, rumbo: string) =>
      RUMBOS[rumbo] ? km + ' km al ' + RUMBOS[rumbo] + ' de ' : original)
    .replace(/\bPeru$/, 'Perú');
}

function numero(texto?: string) {
  return texto?.trim() ? Number(texto) : NaN;
}

function coordenadasValidas(latitud: number, longitud: number) {
  return Math.abs(latitud) <= 90 && Math.abs(longitud) <= 180;
}

/** Formato FDSN texto: EventID, Time, Latitude, Longitude, Depth, … Magnitude, … EventLocationName. */
export function parseSismosText(text: string): SismoEvento[] {
  const out: SismoEvento[] = [];
  for (const line of text.split(/\r?\n/)) {
    const parts = line.trim().split('|');
    if (parts.length < 12 || !parts[0] || parts[0].startsWith('#')) continue;
    const magnitud = numero(parts[10]);
    const profundidadKm = numero(parts[4]);
    const latitud = numero(parts[2]);
    const longitud = numero(parts[3]);
    const tiempo = parts[1].trim();
    if (!/^\d{4}-\d{2}-\d{2}T/.test(tiempo)) continue;
    const fecha = Date.parse(/(?:Z|[+-]\d{2}:?\d{2})$/i.test(tiempo) ? tiempo : tiempo + 'Z');
    if (![fecha, magnitud, profundidadKm].every(Number.isFinite) || !coordenadasValidas(latitud, longitud)) continue;
    out.push({
      id: parts[0], fechaUtc: new Date(fecha).toISOString(), magnitud, profundidadKm, latitud, longitud,
      tipoMagnitud: parts[9] || undefined, referencia: parts[12]?.trim() || 'Chile', fuente: 'CSN',
      zona: zonaSismica(latitud),
    });
  }
  return out;
}

export function parseSismosGeoJson(payload: unknown): SismoEvento[] {
  const features = (payload as { features?: unknown } | null)?.features;
  if (!Array.isArray(features)) return [];
  const out: SismoEvento[] = [];
  for (const feature of features as Array<{
    id?: unknown;
    properties?: { type?: unknown; time?: unknown; mag?: unknown; magType?: unknown; place?: unknown };
    geometry?: { type?: unknown; coordinates?: unknown };
  } | null>) {
    const { id, properties, geometry } = feature ?? {};
    if (typeof id !== 'string' || !id || !properties || geometry?.type !== 'Point' || !Array.isArray(geometry.coordinates)) continue;
    if (properties.type && properties.type !== 'earthquake') continue;
    const [longitud, latitud, profundidadKm]: unknown[] = geometry.coordinates;
    const { time, mag, magType, place } = properties;
    if (typeof time !== 'number' || typeof mag !== 'number' || typeof profundidadKm !== 'number' ||
        typeof latitud !== 'number' || typeof longitud !== 'number' ||
        ![time, mag, profundidadKm].every(Number.isFinite) || !coordenadasValidas(latitud, longitud)) continue;
    const fecha = new Date(time);
    if (!Number.isFinite(fecha.getTime())) continue;
    out.push({
      id, fechaUtc: fecha.toISOString(), magnitud: mag, profundidadKm, latitud, longitud,
      tipoMagnitud: typeof magType === 'string' ? magType : undefined,
      referencia: typeof place === 'string' && place.trim() ? referenciaEnEspanol(place) : 'Área de consulta regional (sin localidad informada)',
      fuente: 'USGS', zona: zonaSismica(latitud),
    });
  }
  return out;
}

export async function fetchUltimosSismos(limit = 50): Promise<SismoEvento[]> {
  const cantidad = Number.isFinite(limit) ? Math.max(1, Math.min(50, Math.floor(limit))) : 50;
  const csnParams = new URLSearchParams({ format: 'text', limit: String(cantidad), orderby: 'time' });
  const fuentes = [
    { nombre: 'CSN', url: CSN_EVENT_API + '?' + csnParams, parse: async (response: Response) => parseSismosText(await response.text()) },
    { nombre: 'USGS', url: USGS_EVENT_API, parse: async (response: Response) => parseSismosGeoJson(await response.json()) },
  ];

  for (const fuente of fuentes) {
    try {
      const response = await fetch(fuente.url, {
        next: { revalidate: 300 },
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      });
      if (response.status === 204) continue;
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const eventos = await fuente.parse(response);
      if (eventos.length) return eventos.sort((a, b) => b.fechaUtc.localeCompare(a.fechaUtc)).slice(0, cantidad);
    } catch (error) {
      console.warn('[' + fuente.nombre + '] ' + (error instanceof Error ? error.message : 'Error al consultar sismos'));
    }
  }
  return [];
}

const horaChile = new Intl.DateTimeFormat('es-CL', {
  timeZone: 'America/Santiago', dateStyle: 'medium', timeStyle: 'short',
});

export function fechaSismo(iso: string) {
  return horaChile.format(new Date(iso));
}

export function filtrarSismos(eventos: SismoEvento[], ahora: number, horas: number, umbral: number, zona: string) {
  const desde = ahora - horas * 3_600_000;
  return eventos.filter((evento) => {
    const tiempo = Date.parse(evento.fechaUtc);
    return tiempo >= desde && tiempo <= ahora && evento.magnitud >= umbral && (!zona || evento.zona === zona);
  });
}
