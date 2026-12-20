import { fechaUTC, isoUTC } from '@/lib/salud/fechas';

export const CLASES = ['B', 'C', 'A1', 'A2', 'A3', 'A4', 'A5'];
export const TARIFA_NUNOA = 0.68;

export const PORTALES_LICENCIA = [
  ['Puente Alto', 'https://servicios.mpuentealto.cl/'],
  ['Providencia', 'https://agendatuhora.providencia.cl/'],
  ['La Florida', 'https://www.laflorida.cl/sitio/licencia-de-conducir/'],
  ['Ñuñoa', 'https://www.nunoa.cl/servicios-y-tramites/renovacion-duplicado-y-otros-tramites-de-licencia-de-conducir/'],
  ['Maipú', 'https://www.municipalidadmaipu.cl/portal-servicios/renovacion-de-licencia-de-conducir'],
  ['Las Condes', 'https://www.lascondes.cl/tramites/transito/licencias-de-conducir/'],
  ['Viña del Mar', 'https://www.munivina.cl/licencia-de-conducir/'],
  ['Concepción', 'https://concepcion.cl/licencia-de-conducir/'],
] as const;

type Renovacion = {
  clase: string;
  antigua: boolean;
  vencimiento: string;
  hoy: string;
  utm: number;
  tarifa: number;
  extras: number;
};

export function verificarLicencia({ clase, antigua, vencimiento, hoy, utm, tarifa, extras }: Renovacion) {
  const fecha = fechaUTC(vencimiento);
  if (!fecha || !fechaUTC(hoy) || fecha.getUTCFullYear() < 2023) {
    throw new Error('Ingresa el vencimiento original desde 2023. Para fechas anteriores consulta al municipio.');
  }
  if (!CLASES.includes(clase) || (antigua && clase !== 'A1' && clase !== 'A2')) {
    throw new Error('Revisa la clase de licencia. Solo A1 y A2 tienen régimen antiguo.');
  }
  const costo = Math.round(utm * tarifa) + extras;
  if (
    !Number.isSafeInteger(utm) || utm <= 0 ||
    !Number.isFinite(tarifa) || tarifa <= 0 ||
    !Number.isSafeInteger(extras) || extras < 0 ||
    !Number.isSafeInteger(costo)
  ) {
    throw new Error('Revisa la UTM, la tarifa municipal y los cargos adicionales.');
  }

  // Ley 21.579 y art. 120 de la Ley 21.806. Fin de mes según art. 48 del Código Civil.
  const anio = fecha.getUTCFullYear();
  let limite = vencimiento;
  if (anio === 2025) {
    limite = '2026-12-31';
  } else if (anio === 2023 || anio === 2024 || anio === 2026) {
    const mes = fecha.getUTCMonth() + (anio === 2026 ? 6 : 12);
    const ultimoDia = new Date(Date.UTC(anio, mes + 1, 0)).getUTCDate();
    limite = isoUTC(new Date(Date.UTC(anio, mes, Math.min(fecha.getUTCDate(), ultimoDia))));
  }
  const estado = hoy > limite ? 'Vencida' : hoy > vencimiento ? 'En prórroga' : 'Vigente';
  return {
    estado,
    limite,
    costo,
    periodo: clase.startsWith('A') ? 4 : 6,
    teorico: antigua,
    examenes: 'Entrevista médica, examen sensométrico (vista y audición) y psicométrico (reflejos y coordinación).',
  };
}
