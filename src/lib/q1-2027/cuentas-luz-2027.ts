import { SUBSIDIO_ELECTRICO_6A_2027 } from '@/lib/estado-2027/bonos-2027';

// Promedios residenciales difundidos por Energía, enero de 2027.
// https://www.cne.cl/tarificacion/electrica/precio-nudo-promedio/fijaciones-2027/
export const VARIACION_LUZ = {
  'Promedio nacional': -4.4,
  'Arica y Parinacota': -9.9,
  Tarapacá: -7.3,
  Antofagasta: -11,
  Atacama: -10.2,
  Coquimbo: -8.4,
  Valparaíso: -8.5,
  Metropolitana: -4,
  'O’Higgins': -2.7,
  Maule: -3.5,
  Ñuble: -4.6,
  Biobío: -4,
  'La Araucanía': -4.4,
  'Los Ríos': 6,
  'Los Lagos': 4.7,
  Aysén: -3.1,
  Magallanes: 2.4,
} as const;

export type RegionLuz = keyof typeof VARIACION_LUZ;

type Consumo = { cuenta: number } | { kwh: number; costoEfectivoKwh: number };

function positivo(valor: number) {
  return Number.isFinite(valor) ? Math.max(0, valor) : 0;
}

export function simularCuentaLuz(region: RegionLuz, consumo: Consumo, integrantes = 0) {
  const actual = Math.round(
    'cuenta' in consumo
      ? positivo(consumo.cuenta)
      : positivo(consumo.kwh) * positivo(consumo.costoEfectivoKwh),
  );
  const porcentaje = VARIACION_LUZ[region];
  const enero = Math.round((actual * (1000 + Math.round(porcentaje * 10))) / 1000);
  const diferencia = enero - actual;
  const tramo =
    Number.isInteger(integrantes) && integrantes > 0
      ? SUBSIDIO_ELECTRICO_6A_2027.tramos.find((item) => integrantes <= item.maxIntegrantes)
      : undefined;
  const cuota = tramo?.cuotaMensualReferencialCLP ?? 0;
  return {
    actual,
    porcentaje,
    enero,
    diferencia,
    diferenciaAnual: diferencia * 12,
    subsidioSemestral: tramo?.montoSemestralCLP ?? 0,
    cuota,
    conCuota: Math.max(0, enero - cuota),
  };
}
