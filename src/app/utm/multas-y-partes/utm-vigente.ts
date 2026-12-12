import { aniosUtm, fuenteUtmAnio, resumenUtmAnio } from '@/data/uf-utm-historico';
import { partesSantiago } from '@/lib/values/fecha-santiago';

export interface UtmVigenteMes {
  anio: number;
  mes: number;
  mesNombre: string;
  utm: number;
  fuente: { name: string; url: string };
}

/**
 * Resuelve la UTM aplicable al mes calendario actual en America/Santiago
 * (no toma meses futuros ya publicados por el SII como enero del año siguiente).
 * Si el mes en curso aún no está en la serie, retrocede al último mes ≤ mes actual.
 */
export function obtenerUtmVigenteSantiago(now: Date = new Date()): UtmVigenteMes | null {
  const { year, month } = partesSantiago(now);
  const actual = resumenUtmAnio(year)?.meses.find((m) => m.mes === month);
  if (actual) {
    return {
      anio: year,
      mes: actual.mes,
      mesNombre: actual.nombre.toLowerCase(),
      utm: actual.utm,
      fuente: fuenteUtmAnio(year),
    };
  }

  for (const anio of aniosUtm()) {
    if (anio > year) continue;
    const resumen = resumenUtmAnio(anio);
    if (!resumen) continue;
    const elegibles = resumen.meses.filter((m) => anio < year || m.mes <= month);
    const ultimo = elegibles.at(-1);
    if (ultimo) {
      return {
        anio,
        mes: ultimo.mes,
        mesNombre: ultimo.nombre.toLowerCase(),
        utm: ultimo.utm,
        fuente: fuenteUtmAnio(anio),
      };
    }
  }
  return null;
}
