import { FERIADOS_NACIONALES_CALCULO } from '@/lib/feriados';
import { fechaUTC, isoUTC, sumarDias } from '@/lib/salud/fechas';

export function sumarHabiles(
  fecha: string,
  dias: number,
  adicionales: readonly string[] = [],
): string {
  let actual = fechaUTC(fecha);
  if (!actual || !Number.isInteger(dias) || dias < 0)
    throw new Error('Ingresa una fecha y un plazo válidos.');
  while (dias > 0) {
    actual = sumarDias(actual, 1);
    const iso = isoUTC(actual);
    if (
      actual.getUTCDay() % 6 !== 0 &&
      !FERIADOS_NACIONALES_CALCULO.has(iso) &&
      !adicionales.includes(iso)
    )
      dias--;
  }
  return isoUTC(actual);
}

export function plazosLeyKarin(
  denuncia: string,
  feriados: readonly string[],
  fin?: string,
  recepcionDT?: string,
) {
  if (
    !fechaUTC(denuncia) ||
    (fin && fin < denuncia) ||
    (recepcionDT && recepcionDT < (fin || denuncia))
  ) {
    throw new Error('Revisa el orden de las fechas.');
  }

  return {
    resguardo: denuncia,
    derivacion: sumarHabiles(denuncia, 3, feriados),
    solicitudResguardoDT: sumarHabiles(denuncia, 2, feriados),
    investigacion: sumarHabiles(denuncia, 30, feriados),
    remisionInforme: fin ? sumarHabiles(fin, 2, feriados) : null,
    pronunciamiento: recepcionDT ? sumarHabiles(recepcionDT, 30, feriados) : null,
  };
}
