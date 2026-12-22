// ============================================
// Costo de un viaje en auto (combustible + peajes)
// ============================================

import type { CalculatorResult } from '@/types/calculator';

export const FUENTE_MOP_PEAJES = 'https://concesiones.mop.gob.cl/peajes-y-porticos/';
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
  /** Suma referencial 2026 de plazas troncales en horario normal (auto/camioneta, solo ida, sin TAG urbano RM). */
  peajesNormalCLP: number;
  /** Suma referencial 2026 de plazas troncales en horario punta (auto/camioneta, solo ida, sin TAG urbano RM). */
  peajesPuntaCLP: number;
  /** Indica si las plazas troncales de esta ruta distinguen tarifa punta en los tarifarios MOP 2026. */
  tieneTarifaPunta: boolean;
  /** Detalle de plazas troncales consideradas en la referencia. */
  detallePeajes: string;
}

/**
 * Rutas frecuentes de escapadas y viajes desde Santiago.
 * Distancias: Dirección de Vialidad MOP (y Autopista Los Libertadores para Paso Cristo Redentor).
 * Peajes: tarifarios troncales 2026 MOP para autos y camionetas (solo ida, excluye autopistas urbanas RM).
 * Son valores referenciales y editables: pueden cambiar por horario normal/punta, desvíos o reajuste anual.
 */
export const RUTAS_VIAJE_PRESET: Record<Exclude<RutaPresetId, 'personalizada'>, RutaViajePreset> = {
  'santiago-vina': {
    id: 'santiago-vina',
    nombre: 'Santiago – Viña del Mar (Ruta 68)',
    distanciaKm: 120,
    peajesNormalCLP: 5_400, // Lo Prado ($2.700) + Zapata ($2.700)
    peajesPuntaCLP: 8_000, // Lo Prado ($4.000) + Zapata ($4.000)
    tieneTarifaPunta: true,
    detallePeajes: 'Lo Prado y Zapata (2 plazas troncales Ruta 68)',
  },
  'santiago-la-serena': {
    id: 'santiago-la-serena',
    nombre: 'Santiago – La Serena (Ruta 5 Norte)',
    distanciaKm: 470,
    peajesNormalCLP: 18_100, // Lampa ($900) + Las Vegas ($2.900) + Túnel El Melón ($2.900) + Pichidangui ($2.900) + Troncal Sur ($4.250) + Troncal Norte ($4.250)
    peajesPuntaCLP: 18_100,
    tieneTarifaPunta: false,
    detallePeajes: 'Lampa, Las Vegas, Túnel El Melón, Pichidangui, Troncal Sur y Troncal Norte',
  },
  'santiago-concepcion': {
    id: 'santiago-concepcion',
    nombre: 'Santiago – Concepción (Ruta 5 Sur + Ruta del Itata)',
    distanciaKm: 500,
    peajesNormalCLP: 18_600, // Angostura ($3.800) + Quinta ($3.800) + Río Claro ($3.300) + Retiro ($3.300) + Agua Amarilla ($4.400)
    peajesPuntaCLP: 18_600,
    tieneTarifaPunta: false,
    detallePeajes: 'Angostura, Quinta, Río Claro, Retiro y Agua Amarilla (vía Itata; vía Cabrero son ~515 km)',
  },
  'santiago-pucon': {
    id: 'santiago-pucon',
    nombre: 'Santiago – Pucón (Ruta 5 Sur + Ruta 199)',
    distanciaKm: 785,
    peajesNormalCLP: 28_200, // Angostura ($3.800) + Quinta ($3.800) + Río Claro ($3.300) + Retiro ($3.300) + Santa Clara ($3.400) + Las Maicas ($3.400) + Púa ($3.600) + Quepe ($3.600)
    peajesPuntaCLP: 28_200,
    tieneTarifaPunta: false,
    detallePeajes: 'Angostura, Quinta, Río Claro, Retiro, Santa Clara, Las Maicas, Púa y Quepe',
  },
  'santiago-valdivia': {
    id: 'santiago-valdivia',
    nombre: 'Santiago – Valdivia (Ruta 5 Sur + Ruta 202)',
    distanciaKm: 840,
    peajesNormalCLP: 31_800, // 8 plazas hasta Quepe ($28.200) + Lanco ($3.600)
    peajesPuntaCLP: 31_800,
    tieneTarifaPunta: false,
    detallePeajes: 'Plazas troncales Ruta 5 Sur hasta Quepe más Lanco',
  },
  'santiago-mendoza': {
    id: 'santiago-mendoza',
    nombre: 'Santiago – Mendoza (Ruta 57 + Paso Los Libertadores)',
    distanciaKm: 354,
    peajesNormalCLP: 4_700, // Las Canteras ($1.400) + Chacabuco ($3.300); peaje argentino Las Cuevas se paga aparte
    peajesPuntaCLP: 4_700,
    tieneTarifaPunta: false,
    detallePeajes: 'Las Canteras y Chacabuco (solo lado chileno; peaje argentino en Las Cuevas se paga aparte)',
  },
};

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
  /** Peajes/TAG de un trayecto; se duplican si es ida y vuelta. Si se omite con rutaPreset, usa la referencia MOP del preset. */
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
          text: `Peajes troncales referenciales 2026 para ${preset.nombre} (${preset.detallePeajes}${preset.tieneTarifaPunta ? `, horario ${result.horarioPeaje}` : ''}). Son editables y no incluyen autopistas urbanas de Santiago; confirma la tarifa vigente según horario normal o punta antes de viajar.`,
          source: { name: 'MOP — Peajes y pórticos 2026', url: FUENTE_MOP_PEAJES },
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
