import { SUBSIDIO_HABITACIONAL_AHORRO_MINIMO_UF } from '@/lib/values/constants';

export function bonoLogro(
  edad: number,
  curso: number,
  ranking: number,
  vulnerable: boolean,
  reconocido: boolean,
) {
  if (
    edad < 0 ||
    edad >= 24 ||
    curso < 5 ||
    curso > 12 ||
    ranking <= 0 ||
    ranking > 30 ||
    !vulnerable ||
    !reconocido
  )
    return 0;
  return ranking <= 15 ? 85057 : 51036;
}

export function bonoControlNino(
  edad: number,
  subsistema: boolean,
  alDia: boolean,
  bonosBase: boolean,
) {
  return edad >= 0 && edad < 6 && subsistema && alDia && bonosBase ? 10000 : 0;
}

const ahorro = SUBSIDIO_HABITACIONAL_AHORRO_MINIMO_UF.ds01;
export const OPCIONES_VIVIENDA = {
  'ds1-1': { ahorro: ahorro.tramo1, tope: 60, valor: 1100, nombre: 'DS1 Tramo 1' },
  'ds1-2': { ahorro: ahorro.tramo2, tope: 80, valor: 1600, nombre: 'DS1 Tramo 2' },
  'ds1-3': { ahorro: ahorro.tramo3, tope: 90, valor: 2200, nombre: 'DS1 Tramo 3' },
  'ds19-2': {
    ahorro: ahorro.tramo2,
    tope: 90,
    valor: null,
    nombre: 'DS19 sin subsidio, referencia DS1 Tramo 2',
  },
  'ds19-3': {
    ahorro: ahorro.tramo3,
    tope: 90,
    valor: null,
    nombre: 'DS19 sin subsidio, referencia DS1 Tramo 3',
  },
};

export function subsidioVivienda(
  programa: keyof typeof OPCIONES_VIVIENDA,
  ahorroUF: number,
  tramoRSH: number,
  adultoMayor: boolean,
) {
  const opcion = OPCIONES_VIVIENDA[programa];
  const tope = adultoMayor && programa.startsWith('ds1') ? 90 : opcion.tope;
  const soloInscripcionRsh = programa === 'ds1-3';
  return {
    ...opcion,
    tope,
    faltante: Math.max(0, opcion.ahorro - ahorroUF),
    rsh: soloInscripcionRsh || tramoRSH <= tope,
    requiereRevisionIngreso: soloInscripcionRsh && tramoRSH > 90,
  };
}
