// ============================================
// Costo de un viaje en auto (combustible + peajes)
// ============================================

import type { CalculatorResult } from '@/types/calculator';
import {
  HASTA_CONCEPCION,
  HASTA_FREIRE,
  HASTA_LANCO,
  HASTA_LA_SERENA,
  LOS_LIBERTADORES,
  RUTA_68,
  tarifarioVigente,
  type Plaza,
} from '@/lib/values/peajes';

export const FUENTE_VIALIDAD_DISTANCIAS = 'https://vialidad.mop.gob.cl/distancias-ciudades/';

export type RutaPresetId =
  | 'personalizada'
  | 'santiago-vina'
  | 'santiago-la-serena'
  | 'santiago-concepcion'
  | 'santiago-pucon'
  | 'santiago-valdivia'
  | 'santiago-mendoza';

export type HorarioPeaje = 'normal' | 'punta';

export interface RutaViajePreset {
  id: Exclude<RutaPresetId, 'personalizada'>;
  nombre: string;
  /** Distancia aproximada de un trayecto (solo ida) en km, según MOP / Dirección de Vialidad. */
  distanciaKm: number;
  /** Suma de plazas troncales en horario normal (auto/camioneta, solo ida, sin TAG urbano RM). */
  peajesNormalCLP: number;
  /** Suma de plazas troncales en horario punta (auto/camioneta, solo ida, sin TAG urbano RM). */
  peajesPuntaCLP: number;
  /** Año del tarifario usado en ambas sumas. */
  anioPeajes: number;
  /** Indica si las plazas troncales de esta ruta distinguen tarifa punta. */
  tieneTarifaPunta: boolean;
  /** Detalle de plazas troncales consideradas en la referencia. */
  detallePeajes: string;
  /** Página propia que enlaza el tarifario de cada concesionaria de la ruta. */
  paginaPeajes: string;
}

/** Montos y año salen de `src/lib/values/peajes.ts`: las tarifas se editan solo ahí. */
function peajesDe(plazas: readonly Plaza[]) {
  const { anio, normal, punta } = tarifarioVigente(plazas);
  return {
    peajesNormalCLP: normal,
    peajesPuntaCLP: punta,
    anioPeajes: anio,
    tieneTarifaPunta: punta !== normal,
  };
}

/**
 * Rutas frecuentes de escapadas y viajes desde Santiago.
 * Distancias: Dirección de Vialidad MOP (y Autopista Los Libertadores para Paso Cristo Redentor).
 * Peajes: tarifarios troncales para autos y camionetas (solo ida, excluye autopistas urbanas RM).
 * Son valores referenciales y editables: pueden cambiar por horario normal/punta, desvíos o reajuste anual.
 */
export const RUTAS_VIAJE_PRESET: Record<Exclude<RutaPresetId, 'personalizada'>, RutaViajePreset> = {
  'santiago-vina': {
    id: 'santiago-vina',
    nombre: 'Santiago – Viña del Mar (Ruta 68)',
    distanciaKm: 120,
    ...peajesDe(RUTA_68),
    paginaPeajes: '/peajes-chile/santiago-vina-del-mar',
    detallePeajes: 'Lo Prado y Zapata (2 plazas troncales Ruta 68)',
  },
  'santiago-la-serena': {
    id: 'santiago-la-serena',
    nombre: 'Santiago – La Serena (Ruta 5 Norte)',
    distanciaKm: 470,
    ...peajesDe(HASTA_LA_SERENA),
    paginaPeajes: '/peajes-chile/santiago-la-serena',
    detallePeajes: 'Lampa, Las Vegas, Túnel El Melón, Pichidangui, Troncal Sur y Troncal Norte',
  },
  'santiago-concepcion': {
    id: 'santiago-concepcion',
    nombre: 'Santiago – Concepción (Ruta 5 Sur + Ruta del Itata)',
    distanciaKm: 500,
    ...peajesDe(HASTA_CONCEPCION),
    paginaPeajes: '/peajes-chile/santiago-concepcion',
    detallePeajes: 'Angostura, Quinta, Río Claro, Retiro y Agua Amarilla (vía Itata; vía Cabrero son ~515 km)',
  },
  'santiago-pucon': {
    id: 'santiago-pucon',
    nombre: 'Santiago – Pucón (Ruta 5 Sur + Ruta 199)',
    distanciaKm: 785,
    ...peajesDe(HASTA_FREIRE),
    paginaPeajes: '/peajes-chile/santiago-pucon',
    detallePeajes: 'Angostura, Quinta, Río Claro, Retiro, Santa Clara, Las Maicas, Púa y Quepe',
  },
  'santiago-valdivia': {
    id: 'santiago-valdivia',
    nombre: 'Santiago – Valdivia (Ruta 5 Sur + Ruta 202)',
    distanciaKm: 840,
    ...peajesDe(HASTA_LANCO),
    paginaPeajes: '/peajes-chile/santiago-puerto-montt',
    detallePeajes: 'Plazas troncales Ruta 5 Sur hasta Quepe más Lanco',
  },
  'santiago-mendoza': {
    id: 'santiago-mendoza',
    nombre: 'Santiago – Mendoza (Ruta 57 + Paso Los Libertadores)',
    distanciaKm: 354,
    ...peajesDe(LOS_LIBERTADORES), // el peaje argentino de Las Cuevas se paga aparte
    paginaPeajes: '/peajes-chile/santiago-los-andes',
    detallePeajes: 'Las Canteras y Chacabuco (solo lado chileno; peaje argentino en Las Cuevas se paga aparte)',
  },
};

/** Año que pueden anunciar título y textos: el del tarifario más antiguo entre las rutas precargadas. */
export const ANIO_PEAJES_VIAJE = Math.min(
  ...Object.values(RUTAS_VIAJE_PRESET).map((ruta) => ruta.anioPeajes),
);

/**
 * Bencina 93 promedio en la Región Metropolitana (CNE, Bencina en Línea). Solo para la tabla y los
 * ejemplos: el cálculo siempre usa el precio que ingresa la persona.
 */
export const BENCINA_REFERENCIA = { precio: 1_507, fecha: '22 de diciembre de 2026' };

export interface CostoViajeInput {
  /** Distancia por tramo (solo ida). Si se usa una rutaPreset, es opcional y permite sobreescribir el preset. */
  distanciaKm?: number;
  rendimientoKmL: number;
  /** Precio por litro que declara el usuario (sin valor por defecto). */
  precioCombustible: number;
  /** Peajes/TAG de un trayecto; se duplican si es ida y vuelta. Si se omite con rutaPreset, usa la referencia del preset. */
  peajes?: number;
  pasajeros?: number;
  idaYVuelta?: boolean;
  /** Ruta chilena precargada (opcional; por defecto 'personalizada'). */
  rutaPreset?: RutaPresetId;
  /** Horario de referencia para peajes del preset ('normal' por defecto; relevante en Ruta 68). */
  horarioPeaje?: HorarioPeaje;
}

export interface CostoViajeResult {
  distanciaTotal: number;
  litros: number;
  costoCombustible: number;
  costoPeajes: number;
  costoTotal: number;
  pasajeros: number;
  costoPorPasajero: number;
  costoPorKm: number;
  rutaPreset: RutaPresetId;
  rutaNombre?: string;
  horarioPeaje: HorarioPeaje;
  usandoDistanciaReferencial: boolean;
  usandoPeajesReferenciales: boolean;
}

function resolveRutaPreset(id: RutaPresetId | undefined): RutaViajePreset | undefined {
  if (!id || id === 'personalizada') return undefined;
  return RUTAS_VIAJE_PRESET[id];
}

/** Litros = km ÷ rendimiento; combustible = litros × precio; total = combustible + peajes. */
export function calculateCostoViaje(input: CostoViajeInput): CostoViajeResult {
  const preset = resolveRutaPreset(input.rutaPreset);
  const rutaPreset: RutaPresetId = preset ? preset.id : 'personalizada';
  const horarioPeaje: HorarioPeaje = input.horarioPeaje === 'punta' ? 'punta' : 'normal';
  const tramos = input.idaYVuelta ? 2 : 1;

  const distanciaIngresada =
    input.distanciaKm !== undefined && Number.isFinite(input.distanciaKm)
      ? Math.max(0, input.distanciaKm)
      : undefined;
  const usandoDistanciaReferencial = Boolean(
    preset && (distanciaIngresada === undefined || distanciaIngresada === 0),
  );
  const distanciaTramo = usandoDistanciaReferencial && preset
    ? preset.distanciaKm
    : (distanciaIngresada ?? 0);

  const peajesIngresados =
    input.peajes !== undefined && Number.isFinite(input.peajes)
      ? Math.max(0, input.peajes)
      : undefined;
  const usandoPeajesReferenciales = Boolean(preset && peajesIngresados === undefined);
  const peajesTramo = usandoPeajesReferenciales && preset
    ? horarioPeaje === 'punta'
      ? preset.peajesPuntaCLP
      : preset.peajesNormalCLP
    : (peajesIngresados ?? 0);

  const distanciaTotal = distanciaTramo * tramos;
  const rendimiento = Number.isFinite(input.rendimientoKmL) ? Math.max(0, input.rendimientoKmL) : 0;
  const precio = Number.isFinite(input.precioCombustible)
    ? Math.max(0, input.precioCombustible)
    : 0;
  const litrosExactos = rendimiento > 0 ? distanciaTotal / rendimiento : 0;
  const costoCombustible = Math.round(litrosExactos * precio);
  const costoPeajes = Math.round(peajesTramo * tramos);
  const costoTotal = costoCombustible + costoPeajes;
  const pasajeros = Math.max(1, Math.floor(input.pasajeros ?? 1));

  return {
    distanciaTotal,
    litros: Math.round(litrosExactos * 10) / 10,
    costoCombustible,
    costoPeajes,
    costoTotal,
    pasajeros,
    costoPorPasajero: Math.round(costoTotal / pasajeros),
    costoPorKm: distanciaTotal > 0 ? Math.round(costoTotal / distanciaTotal) : 0,
    rutaPreset,
    rutaNombre: preset?.nombre,
    horarioPeaje,
    usandoDistanciaReferencial,
    usandoPeajesReferenciales,
  };
}

export function costoViajeToResults(result: CostoViajeResult): CalculatorResult[] {
  const preset = resolveRutaPreset(result.rutaPreset);
  const peajesNote =
    result.usandoPeajesReferenciales && preset
      ? {
          text: `Peajes troncales referenciales ${preset.anioPeajes} para ${preset.nombre} (${preset.detallePeajes}${preset.tieneTarifaPunta ? `, horario ${result.horarioPeaje}` : ''}). Son editables y no incluyen autopistas urbanas de Santiago; confirma la tarifa vigente según horario normal o punta antes de viajar.`,
          source: { name: 'tarifario de cada concesionaria', url: preset.paginaPeajes },
        }
      : undefined;

  const distanciaNote =
    result.usandoDistanciaReferencial && preset
      ? {
          text: `Distancia referencial para ${preset.nombre} (${preset.distanciaKm} km por tramo). Puedes editarla según tu punto exacto de salida y destino.`,
          source: { name: 'Dirección de Vialidad MOP', url: FUENTE_VIALIDAD_DISTANCIAS },
        }
      : undefined;

  return [
    { label: 'Costo total del viaje', value: result.costoTotal, format: 'CLP', highlight: true },
    {
      label: `Costo por pasajero (${result.pasajeros})`,
      value: result.costoPorPasajero,
      format: 'CLP',
    },
    { label: 'Costo de combustible', value: result.costoCombustible, format: 'CLP' },
    {
      label: 'Peajes y TAG',
      value: result.costoPeajes,
      format: 'CLP',
      ...(peajesNote ? { note: peajesNote } : {}),
    },
    { label: 'Litros estimados', value: result.litros, format: 'number' },
    { label: 'Costo por km', value: result.costoPorKm, format: 'CLP' },
    {
      label: 'Distancia total (km)',
      value: result.distanciaTotal,
      format: 'number',
      ...(distanciaNote ? { note: distanciaNote } : {}),
    },
  ];
}
