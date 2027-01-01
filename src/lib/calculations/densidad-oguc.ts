// ============================================
// Densidad y estacionamientos OGUC — D.S. N.º 68 de 2026 (MINVU)
// D.O. 02-10-2026. Modifica los arts. 2.1.22 y 2.4.1 de la OGUC.
// ============================================

import type { CalculatorResult } from '@/types/calculator';

export type ProximidadOguc =
  | 'ninguna'
  | 'transporte_600m'
  | 'via_expresa'
  | 'via_troncal';

export interface DensidadOgucInput {
  /** Superficie del predio en metros cuadrados. */
  superficieM2: number;
  /** Densidad máxima que fija el plan regulador comunal. */
  densidadNorma: number;
  /** Unidad en que el PRC expresa la densidad. */
  unidadDensidad: 'hab_ha' | 'viv_ha';
  /** Condición de proximidad a transporte o vías del art. 2.1.22 inciso tercero. */
  proximidad: ProximidadOguc;
  /** Dotación de estacionamientos exigida por el PRC (opcional). */
  estacionamientosPRC?: number;
}

export interface DensidadOgucResult {
  superficieM2: number;
  superficieHa: number;
  densidadNorma: number;
  unidadDensidad: 'hab_ha' | 'viv_ha';
  /** Densidad de la norma convertida a habitantes por hectárea. */
  densidadHabHa: number;
  /** Coeficiente aplicable: 2,8 general o 1,4 en condición de proximidad. */
  coeficiente: number;
  /** Densidad máxima resultante en viviendas por hectárea. */
  densidadMaxVivHa: number;
  /** Viviendas máximas estimadas para el predio (redondeo hacia abajo). */
  viviendasMaximas: number;
  /** Población máxima estimada para el predio. */
  poblacionMaxima: number;
  aplicaProximidad: boolean;
  /** Hasta 50% de rebaja si hay condición de proximidad. */
  rebajaEstacionamientosPct: number;
  estacionamientosRebajaMax?: number;
  estacionamientosResultantes?: number;
  /** La superficie alcanza el mínimo de 2.500 m² para conjunto armónico. */
  conjuntoArmonicoAplica: boolean;
}

const COEFICIENTE_GENERAL = 2.8;
const COEFICIENTE_PROXIMIDAD = 1.4;
const SUPERFICIE_MIN_CONJUNTO_ARMONICO_M2 = 2500;

export function calculateDensidadOguc(input: DensidadOgucInput): DensidadOgucResult {
  const superficieM2 =
    Number.isFinite(input.superficieM2) && input.superficieM2 > 0 ? input.superficieM2 : 0;
  const densidadNorma =
    Number.isFinite(input.densidadNorma) && input.densidadNorma > 0 ? input.densidadNorma : 0;
  const unidadDensidad = input.unidadDensidad === 'viv_ha' ? 'viv_ha' : 'hab_ha';
  const proximidad = input.proximidad ?? 'ninguna';
  const superficieHa = superficieM2 / 10000;
  // En planes que fijan densidad en viviendas por hectárea, la OGUC manda
  // multiplicar el valor por 4 antes de aplicar los coeficientes.
  const densidadHabHa = unidadDensidad === 'viv_ha' ? densidadNorma * 4 : densidadNorma;
  const aplicaProximidad = proximidad !== 'ninguna';
  const coeficiente = aplicaProximidad ? COEFICIENTE_PROXIMIDAD : COEFICIENTE_GENERAL;
  const densidadMaxVivHa = densidadHabHa / coeficiente;
  const poblacionMaxima = densidadHabHa * superficieHa;
  const viviendasMaximas = Math.floor(densidadMaxVivHa * superficieHa + 1e-9);

  const estacionamientos =
    typeof input.estacionamientosPRC === 'number' &&
    Number.isFinite(input.estacionamientosPRC) &&
    input.estacionamientosPRC > 0
      ? input.estacionamientosPRC
      : undefined;
  const rebajaEstacionamientosPct = aplicaProximidad ? 50 : 0;
  const estacionamientosRebajaMax =
    aplicaProximidad && estacionamientos !== undefined
      ? estacionamientos * (rebajaEstacionamientosPct / 100)
      : undefined;
  const estacionamientosResultantes =
    estacionamientos !== undefined && estacionamientosRebajaMax !== undefined
      ? estacionamientos - estacionamientosRebajaMax
      : undefined;

  return {
    superficieM2,
    superficieHa,
    densidadNorma,
    unidadDensidad,
    densidadHabHa,
    coeficiente,
    densidadMaxVivHa,
    viviendasMaximas,
    poblacionMaxima,
    aplicaProximidad,
    rebajaEstacionamientosPct,
    ...(estacionamientosRebajaMax !== undefined
      ? { estacionamientosRebajaMax, estacionamientosResultantes }
      : {}),
    conjuntoArmonicoAplica: superficieM2 >= SUPERFICIE_MIN_CONJUNTO_ARMONICO_M2,
  };
}

const DO_DS68_URL =
  'https://www.diariooficial.interior.gob.cl/publicaciones/2026/10/02/44564-B/01/2882089.pdf';
const GUIA_OGUC_URL = '/guias/decreto-68-oguc-2027-densidad-estacionamientos';

export function densidadOgucToResults(result: DensidadOgucResult): CalculatorResult[] {
  const results: CalculatorResult[] = [
    {
      label: 'Viviendas máximas estimadas',
      value: result.viviendasMaximas,
      format: 'number',
      highlight: true,
      note: {
        text: 'Estimación referencial: depende del plan regulador comunal, del certificado de informaciones previas y de la Dirección de Obras Municipales. ',
        linkText: 'Guía del D.S. 68 (OGUC)',
        href: GUIA_OGUC_URL,
        source: { name: 'Diario Oficial — D.S. N.º 68 de 2026', url: DO_DS68_URL },
      },
    },
    {
      label: 'Población máxima estimada (habitantes)',
      value: result.poblacionMaxima,
      format: 'number',
    },
    {
      label: 'Coeficiente de densidad aplicable',
      value: result.coeficiente,
      format: 'number',
      base:
        result.coeficiente === COEFICIENTE_PROXIMIDAD
          ? '1,4 hab/vivienda por proximidad a transporte o vía (art. 2.1.22 OGUC)'
          : '2,8 hab/vivienda general (art. 2.1.22 OGUC)',
    },
    {
      label: 'Densidad máxima resultante (viviendas/ha)',
      value: result.densidadMaxVivHa,
      format: 'number',
    },
    {
      label: 'Densidad de la norma en habitantes/ha',
      value: result.densidadHabHa,
      format: 'number',
    },
    {
      label: 'Superficie del predio (hectáreas)',
      value: result.superficieHa,
      format: 'number',
    },
  ];

  if (result.estacionamientosResultantes !== undefined) {
    results.push({
      label: 'Estacionamientos con rebaja máxima (50%)',
      value: result.estacionamientosResultantes,
      format: 'number',
      note: {
        text: `La dotación exigida por el PRC puede rebajarse hasta la mitad (${result.rebajaEstacionamientosPct} %): desde ${result.estacionamientosResultantes + (result.estacionamientosRebajaMax ?? 0)} a ${result.estacionamientosResultantes} estacionamientos. Se excluyen los condominios de vivienda de interés público (art. 2.4.1 OGUC).`,
        source: { name: 'Diario Oficial — D.S. N.º 68 de 2026', url: DO_DS68_URL },
      },
    });
  }

  if (result.aplicaProximidad) {
    results.push({
      label: 'Rebaja de estacionamientos',
      value: 0,
      format: 'text',
      advisory: true,
      note: {
        text: 'Proyectos de vivienda o equipamiento clase servicio en las condiciones del art. 2.1.22 pueden rebajar hasta 50 % la dotación de estacionamientos exigida por el PRC (art. 2.4.1 OGUC), salvo los condominios de vivienda de interés público.',
        source: { name: 'Diario Oficial — D.S. N.º 68 de 2026', url: DO_DS68_URL },
      },
    });
  } else {
    results.push({
      label: 'Sin condición de proximidad',
      value: 0,
      format: 'text',
      advisory: true,
      note: {
        text: 'No se acredita distancia a estación de metro, tren o teleférico ni franja de vía expresa o troncal: se aplica el coeficiente general de 2,8 y no procede la rebaja de estacionamientos del art. 2.4.1.',
        source: { name: 'Diario Oficial — D.S. N.º 68 de 2026', url: DO_DS68_URL },
      },
    });
  }

  results.push({
    label: 'Conjunto armónico',
    value: 0,
    format: 'text',
    advisory: true,
    note: {
      text: result.conjuntoArmonicoAplica
        ? 'La superficie del predio alcanza el mínimo de 2.500 m² del art. 2.6.4 OGUC; el conjunto armónico exige además cumplir los demás requisitos de la norma (vía, rasantes y condiciones del PRC).'
        : 'La superficie del predio es inferior a 2.500 m², mínimo que exige el art. 2.6.4 OGUC para un conjunto armónico.',
      source: { name: 'Diario Oficial — D.S. N.º 68 de 2026', url: DO_DS68_URL },
    },
  });

  return results;
}
