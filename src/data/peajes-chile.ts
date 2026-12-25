import {
  ACCESOS_RUTA_5_NORTE,
  ANGOSTURA,
  HASTA_CONCEPCION,
  HASTA_FREIRE,
  HASTA_LA_SERENA,
  HASTA_PUERTO_MONTT,
  HASTA_TALCA,
  HASTA_TEMUCO,
  LOS_LIBERTADORES,
  RUTA_68,
  TRONCAL_F90,
  tarifarioVigente,
  type Plaza,
} from '@/lib/values/peajes';

export const MOP_PEAJES = {
  label: 'MOP · Tarifas de peajes y pórticos',
  href: 'https://concesiones.mop.gob.cl/peajes-y-porticos/',
};

type RutaPeajes = {
  slug: string;
  destino: string;
  recorrido: string;
  km: number;
  /** Año del tarifario que se muestra. */
  anio: number;
  plazas: readonly Plaza[];
  fuente: string;
};
const sur = 'https://concesiones.mop.gob.cl/uploads/sites/4/2026/04/SANTIAGO-TALCA.pdf';
const costa = 'https://concesiones.mop.gob.cl/uploads/sites/4/2026/01/RUTA-68.pdf';

const RUTAS: readonly Omit<RutaPeajes, 'anio'>[] = [
  {
    slug: 'santiago-vina-del-mar',
    destino: 'Viña del Mar',
    recorrido:
      'Ruta 68 hasta el enlace Las Palmas hacia Viña del Mar. Considera los dos peajes troncales de la Ruta 68 (Lo Prado y Zapata), con tarifa punta en salidas y retornos masivos.',
    km: 122,
    plazas: RUTA_68,
    fuente: costa,
  },
  {
    slug: 'santiago-la-serena',
    destino: 'La Serena',
    recorrido:
      'Ruta 5 Norte saliendo desde Quilicura hasta La Serena, incluido el Túnel El Melón. Los cuatro pórticos iniciales (Lo Marcoleta a Lo Pinto) dependen del acceso en que ingreses a la autopista.',
    km: 472,
    plazas: [...ACCESOS_RUTA_5_NORTE, ...HASTA_LA_SERENA],
    fuente: 'https://concesiones.mop.gob.cl/uploads/sites/4/2026/05/STGO-LOS-VILOS.pdf',
  },
  {
    slug: 'santiago-concepcion',
    destino: 'Concepción',
    recorrido:
      'Ruta 5 Sur hasta el enlace Chillán y acceso norte a Concepción por la Autopista del Itata (peaje Agua Amarilla).',
    km: 500,
    plazas: HASTA_CONCEPCION,
    fuente: 'https://concesiones.mop.gob.cl/uploads/sites/4/2026/01/ITATA.pdf',
  },
  {
    slug: 'santiago-temuco',
    destino: 'Temuco',
    recorrido:
      'Ruta 5 Sur hasta el acceso norte a Temuco, pasando por siete plazas troncales. El peaje Quepe queda más al sur de la ciudad.',
    km: 676,
    plazas: HASTA_TEMUCO,
    fuente: 'https://concesiones.mop.gob.cl/uploads/sites/4/2026/01/COLLIPULLI-TEMUCO.pdf',
  },
  {
    slug: 'santiago-pucon',
    destino: 'Pucón',
    recorrido:
      'Ruta 5 Sur hasta Freire y desvío por la Ruta 199 hacia Villarrica y Pucón. Incluye el troncal Quepe antes de tomar el camino a la zona lacustre.',
    km: 785,
    plazas: HASTA_FREIRE,
    fuente: 'https://concesiones.mop.gob.cl/uploads/sites/4/2026/01/COLLIPULLI-TEMUCO.pdf',
  },
  {
    slug: 'santiago-puerto-montt',
    destino: 'Puerto Montt',
    recorrido:
      'Ruta 5 Sur completa hasta la Región de Los Lagos, incluyendo el cobro de acceso o Bypass Puerto Montt según el enlace por el que entres a la ciudad.',
    km: 1020,
    plazas: HASTA_PUERTO_MONTT,
    fuente: 'https://concesiones.mop.gob.cl/uploads/sites/4/2026/01/RIO-BUENO-PTO-MONTT.pdf',
  },
  {
    slug: 'santiago-rancagua',
    destino: 'Rancagua',
    recorrido:
      'Ruta 5 Sur por el tramo Santiago–Rancagua (Ruta del Maipo), considerando el peaje troncal Nueva Angostura.',
    km: 87,
    plazas: [ANGOSTURA],
    fuente: sur,
  },
  {
    slug: 'santiago-talca',
    destino: 'Talca',
    recorrido:
      'Ruta 5 Sur por el eje principal hasta Talca (Nueva Angostura, Quinta y Río Claro). Si entras o sales por un enlace lateral, verifica si aplica tarifa lateral.',
    km: 255,
    plazas: HASTA_TALCA,
    fuente: sur,
  },
  {
    slug: 'santiago-algarrobo',
    destino: 'Algarrobo',
    recorrido:
      'Ruta 68 hasta el desvío de Casablanca y Ruta F-90 hacia el Litoral Central, sumando Lo Prado, Zapata y el troncal F-90.',
    km: 108,
    plazas: [...RUTA_68, TRONCAL_F90],
    fuente: 'https://concesiones.mop.gob.cl/uploads/sites/4/2026/01/RED-VIAL.pdf',
  },
  {
    slug: 'santiago-los-andes',
    destino: 'Los Andes',
    recorrido:
      'Ruta 57 por la Autopista Los Libertadores (Las Canteras y Chacabuco). Tarifas con TAG habilitado o pago manual, vigentes hasta el 31 de enero de 2027.',
    km: 90,
    plazas: LOS_LIBERTADORES,
    fuente: 'https://www.autopistaloslibertadores.cl/wp-content/uploads/sites/11/2026/01/LIBERTADORES_LUN_25x16-cm_ajuste2-2026.pdf',
  },
];

export const RUTAS_PEAJES: readonly RutaPeajes[] = RUTAS.map((ruta) => {
  const { anio, plazas } = tarifarioVigente(ruta.plazas);
  return { ...ruta, anio, plazas };
});
