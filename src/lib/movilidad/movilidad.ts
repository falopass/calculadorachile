import { FERIADOS_NACIONALES_CALCULO } from '@/lib/feriados';
import { fechaUTC, isoUTC, sumarDias } from '@/lib/salud/fechas';

export const TARIFAS_METRO = {
  punta: 895,
  valle: 815,
  bajo: 735,
  bus: 795,
  tne: 260,
  bipMayor: 390,
  tamMetro: 260,
  daleQr: 42000,
};
export type PerfilMetro = 'adulto' | 'tne' | 'bipMayor' | 'tamMetro';

export function costoMetro(
  perfil: PerfilMetro,
  punta: number,
  valle: number,
  bajo: number,
  bus: number,
  qr: boolean,
) {
  const tarifa = TARIFAS_METRO;
  const normal =
    perfil === 'adulto'
      ? punta * tarifa.punta + valle * tarifa.valle + bajo * tarifa.bajo + bus * tarifa.bus
      : (punta + valle + bajo + (perfil === 'tamMetro' ? 0 : bus)) * tarifa[perfil];
  return { normal, total: perfil === 'adulto' && qr ? Math.min(normal, tarifa.daleQr) : normal };
}

export function costoRuta(
  plazas: readonly (readonly [number, number])[],
  punta: boolean,
  vuelta: boolean,
  km: number,
  rendimiento: number,
  litro: number,
) {
  const sentido = vuelta ? 2 : 1;
  const peajes = plazas.reduce((suma, tarifa) => suma + tarifa[punta ? 1 : 0], 0) * sentido;
  const combustible = ((km * sentido) / rendimiento) * litro;
  return { peajes, combustible, total: peajes + combustible };
}

export function paseTardio(
  transito: string,
  consulta: string,
  tarifaTAG: number,
  tarifaSinTAG: number,
) {
  const fecha = fechaUTC(transito);
  if (!fecha || !fechaUTC(consulta) || consulta < transito)
    throw new Error('La consulta debe ser igual o posterior al tránsito.');
  const vence = isoUTC(sumarDias(fecha, 30));
  return {
    vence,
    disponible: isoUTC(sumarDias(fecha, 11)),
    estado: consulta > vence ? 'vencido' : 'vigente',
    recargo: Math.max(0, tarifaSinTAG - tarifaTAG),
  };
}

export const SELLO_VERDE = [
  [8, 9],
  [0, 1],
  [2, 3],
  [4, 5],
  [6, 7],
];
export const SIN_SELLO = [
  [6, 7, 8, 9],
  [0, 1, 2, 3],
  [4, 5, 6, 7],
  [8, 9, 0, 1],
  [2, 3, 4, 5],
];
export type VehiculoRestriccion = 'antiguo' | 'nuevo' | 'sin-sello';
export type ZonaRestriccion = 'dentro' | 'fuera-anillo' | 'fuera-zona';

export function restriccionSantiago(
  iso: string,
  hora: string,
  digito: number,
  vehiculo: VehiculoRestriccion,
  zona: ZonaRestriccion,
) {
  const fecha = fechaUTC(iso);
  if (
    !fecha ||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(hora) ||
    !Number.isInteger(digito) ||
    digito < 0 ||
    digito > 9
  ) {
    throw new Error('Ingresa la fecha, la hora y el último dígito de la patente.');
  }
  if (!iso.startsWith('2026-')) return 'sin-calendario';
  const dia = fecha.getUTCDay();
  if (
    iso < '2026-05-01' ||
    iso > '2026-08-31' ||
    dia % 6 === 0 ||
    FERIADOS_NACIONALES_CALCULO.has(iso) ||
    hora < '07:30' ||
    hora >= '21:00' ||
    vehiculo === 'nuevo' ||
    zona === 'fuera-zona'
  )
    return 'sin-restriccion';
  const restringido =
    vehiculo === 'sin-sello'
      ? zona === 'dentro' || SIN_SELLO[dia - 1].includes(digito)
      : SELLO_VERDE[dia - 1].includes(digito);
  return restringido ? 'restringido' : 'sin-restriccion';
}
