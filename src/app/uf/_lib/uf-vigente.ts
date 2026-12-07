// Resuelve la UF vigente para un día de Chile sin inventar valores:
// 1) serie diaria oficial del repo, 2) documento oficial en R2 (CMF/BCCh),
// 3) último valor mensual publicado por el SII en el histórico.

import { fuenteUfAnio, ultimoUfConocido } from '@/data/uf-utm-historico';
import { getOfficialIndicator } from '@/lib/oficiales/store';
import { getUfDiariaOficial, getUfMananaOficial, type UfMananaInfo } from '@/lib/values/uf-diaria';

export interface UfVigente {
  valor: number;
  /** Fecha real del dato (YYYY-MM-DD). */
  fecha: string;
  fuente: { name: string; url: string };
  /** true si el valor no corresponde al día consultado (respaldo). */
  desfasado: boolean;
}

export async function ufVigente(hoyIso: string): Promise<UfVigente | null> {
  const diaria = getUfDiariaOficial(hoyIso);
  if (diaria) {
    return { valor: diaria.valor, fecha: diaria.fecha, fuente: fuenteUfAnio(Number(hoyIso.slice(0, 4))), desfasado: false };
  }
  const oficial = await getOfficialIndicator('uf');
  if (oficial) {
    const fecha = oficial.fecha.slice(0, 10);
    return { valor: oficial.valor, fecha, fuente: { name: oficial.fuenteNombre, url: oficial.fuenteUrl }, desfasado: fecha !== hoyIso };
  }
  const ultimo = ultimoUfConocido();
  if (!ultimo) return null;
  return {
    valor: ultimo.valor,
    fecha: `${ultimo.anio}-${String(ultimo.mes).padStart(2, '0')}`,
    fuente: fuenteUfAnio(ultimo.anio),
    desfasado: true,
  };
}

export function ufManana(hoyIso: string, valorHoy: number): UfMananaInfo | null {
  return getUfMananaOficial(hoyIso, valorHoy);
}

export function fechaLargaIso(iso: string): string {
  if (/^\d{4}-\d{2}$/.test(iso)) {
    const d = new Date(`${iso}-15T12:00:00Z`);
    return new Intl.DateTimeFormat('es-CL', { timeZone: 'UTC', month: 'long', year: 'numeric' }).format(d);
  }
  const d = new Date(`${iso.slice(0, 10)}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat('es-CL', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' }).format(d);
}
