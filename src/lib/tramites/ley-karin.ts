import { FERIADOS_NACIONALES_CALCULO } from '@/lib/feriados';
import { fechaUTC, isoUTC, sumarDias } from '@/lib/salud/fechas';

export type EscenarioLeyKarin = 'interna' | 'dt-directa' | 'dt-derivada';

export interface PlazosLeyKarinInput {
  denuncia: string;
  escenario: EscenarioLeyKarin;
  feriados?: readonly string[];
  finInvestigacion?: string;
  recepcionInformeDT?: string;
  fechaRecepcionDT?: string;
}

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

function esHabil(fecha: Date, adicionales: readonly string[]): boolean {
  const iso = isoUTC(fecha);
  return (
    fecha.getUTCDay() % 6 !== 0 &&
    !FERIADOS_NACIONALES_CALCULO.has(iso) &&
    !adicionales.includes(iso)
  );
}

function inicioHabil(fecha: string, adicionales: readonly string[]): string {
  let actual = fechaUTC(fecha);
  if (!actual) throw new Error('Ingresa una fecha válida.');
  while (!esHabil(actual, adicionales)) actual = sumarDias(actual, 1);
  return isoUTC(actual);
}

function plazoHabil(fecha: string, dias: number, adicionales: readonly string[]): string {
  return sumarHabiles(inicioHabil(fecha, adicionales), dias, adicionales);
}

export function plazosLeyKarin({
  denuncia,
  escenario,
  feriados = [],
  finInvestigacion,
  recepcionInformeDT,
  fechaRecepcionDT,
}: PlazosLeyKarinInput) {
  const escenarios: readonly EscenarioLeyKarin[] = ['interna', 'dt-directa', 'dt-derivada'];
  if (
    !fechaUTC(denuncia) ||
    !escenarios.includes(escenario) ||
    (finInvestigacion && !fechaUTC(finInvestigacion)) ||
    (recepcionInformeDT && !fechaUTC(recepcionInformeDT)) ||
    (fechaRecepcionDT && !fechaUTC(fechaRecepcionDT)) ||
    (finInvestigacion && finInvestigacion < denuncia) ||
    (recepcionInformeDT && recepcionInformeDT < (finInvestigacion || denuncia)) ||
    (fechaRecepcionDT && fechaRecepcionDT < denuncia)
  ) {
    throw new Error('Revisa el orden de las fechas.');
  }

  const derivacion = plazoHabil(denuncia, 3, feriados);
  const ingresoDT =
    escenario === 'dt-directa'
      ? denuncia
      : escenario === 'dt-derivada'
        ? fechaRecepcionDT || derivacion
        : null;
  const baseInvestigacion = escenario === 'interna' ? denuncia : ingresoDT || denuncia;

  return {
    escenario,
    resguardo: denuncia,
    derivacion,
    inicioDerivacion: inicioHabil(denuncia, feriados),
    solicitudResguardoDT: ingresoDT ? plazoHabil(ingresoDT, 2, feriados) : null,
    investigacion: plazoHabil(baseInvestigacion, 30, feriados),
    inicioInvestigacion: inicioHabil(baseInvestigacion, feriados),
    investigacionEstimada: escenario === 'dt-derivada' && !fechaRecepcionDT,
    remisionInforme:
      escenario === 'interna' && finInvestigacion
        ? plazoHabil(finInvestigacion, 2, feriados)
        : null,
    pronunciamiento:
      escenario === 'interna' && recepcionInformeDT
        ? plazoHabil(recepcionInformeDT, 30, feriados)
        : null,
  };
}
