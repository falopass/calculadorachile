// ============================================
// Fechas de eventos: utilidades puras
// --------------------------------------------
// Computus (domingo de Pascua, algoritmo anónimo gregoriano),
// n-ésimo día de la semana de un mes y cuenta regresiva en días
// calendario. Todo trabaja con fechas ISO (YYYY-MM-DD) para no
// depender de la zona horaria del servidor.
// ============================================

export type TipoFechaEvento = 'oficial' | 'estimada' | 'regla';

export interface HitoEvento {
  /** Nombre del hito, p. ej. «Resultados PAES Regular». */
  etiqueta: string;
  inicio: string;
  fin?: string;
  tipo: TipoFechaEvento;
  nota?: string;
}

export function isoDesdeUTC(anio: number, mes: number, dia: number): string {
  const d = new Date(Date.UTC(anio, mes - 1, dia));
  return d.toISOString().slice(0, 10);
}

function utcDesdeIso(iso: string): number {
  const [a, m, d] = iso.split('-').map(Number);
  return Date.UTC(a, m - 1, d);
}

/** Domingo de Pascua (calendario gregoriano). */
export function domingoDePascua(anio: number): string {
  const a = anio % 19;
  const b = Math.floor(anio / 100);
  const c = anio % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31);
  const dia = ((h + l - 7 * m + 114) % 31) + 1;
  return isoDesdeUTC(anio, mes, dia);
}

export function sumarDias(iso: string, dias: number): string {
  return new Date(utcDesdeIso(iso) + dias * 86_400_000).toISOString().slice(0, 10);
}

/**
 * n-ésimo día de la semana del mes (diaSemana: 0 = domingo … 6 = sábado).
 * n = -1 devuelve el último.
 */
export function enesimoDiaSemana(anio: number, mes: number, diaSemana: number, n: number): string {
  if (n === -1) {
    const ultimo = new Date(Date.UTC(anio, mes, 0));
    const retroceso = (ultimo.getUTCDay() - diaSemana + 7) % 7;
    return isoDesdeUTC(anio, mes, ultimo.getUTCDate() - retroceso);
  }
  const primero = new Date(Date.UTC(anio, mes - 1, 1)).getUTCDay();
  const dia = 1 + ((diaSemana - primero + 7) % 7) + (n - 1) * 7;
  return isoDesdeUTC(anio, mes, dia);
}

/** Días calendario entre dos fechas ISO (positivo si destino es posterior). */
export function diasEntreIso(desde: string, hasta: string): number {
  return Math.round((utcDesdeIso(hasta) - utcDesdeIso(desde)) / 86_400_000);
}

export interface ProximoHito {
  hito: HitoEvento;
  /** Días que faltan para el inicio (0 si es hoy o está en curso). */
  dias: number;
  enCurso: boolean;
}

/** Primer hito que aún no termina respecto a hoy (ISO). */
export function proximoHito(hitos: HitoEvento[], hoy: string): ProximoHito | null {
  const vigentes = hitos
    .filter((h) => (h.fin ?? h.inicio) >= hoy)
    .sort((a, b) => (a.inicio < b.inicio ? -1 : a.inicio > b.inicio ? 1 : 0));
  const hito = vigentes[0];
  if (!hito) return null;
  const enCurso = hito.inicio <= hoy;
  return { hito, dias: enCurso ? 0 : diasEntreIso(hoy, hito.inicio), enCurso };
}

/** Título de Google con la fecha: «Día del Padre 2027: 20 de junio, faltan 177 días» (máx. 60). */
export function tituloConFecha(nombre: string, { hito, dias, enCurso }: ProximoHito): string {
  const fecha = new Intl.DateTimeFormat('es-CL', { timeZone: 'UTC', day: 'numeric', month: 'long' }).format(utcDesdeIso(hito.inicio));
  const base = `${nombre} ${hito.inicio.slice(0, 4)}: ${fecha}${hito.tipo === 'estimada' ? ' (estimado)' : ''}`;
  if (enCurso) return base;
  const cuenta = `${dias} ${dias === 1 ? 'día' : 'días'}`;
  const largo = `${base}, faltan ${cuenta}`;
  return largo.length <= 60 ? largo : `${base}, en ${cuenta}`;
}

/** Desglose aproximado en semanas y días para textos. */
export function semanasYDias(dias: number): { semanas: number; dias: number } {
  return { semanas: Math.floor(dias / 7), dias: dias % 7 };
}
