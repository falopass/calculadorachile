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
  /** Tarifario de cada concesionaria que cobra en la ruta. */
  fuentes: readonly Fuente[];
};
type Fuente = { label: string; href: string };

const RUTA_68_COSTA = { label: 'Ruta 68 a la costa · Tarifas', href: 'https://ruta68.cl/tarifas/' };
const NUEVA_ACONCAGUA = {
  label: 'Nueva Aconcagua · Tarifas 2027 Santiago–Los Vilos',
  href: 'https://www.nuevaaconcagua.cl/wp-content/uploads/sites/13/2026/12/Grafica-Tarifario-Nueva-Aconcagua-2027.pdf',
};
const RUTA_ELQUI = {
  label: 'Ruta del Elqui · Tarifas Los Vilos–La Serena',
  href: 'https://rutadelelqui.sacyr.com/ubicacion-peaje-y-tarifas',
};
const RUTA_MAIPO = {
  label: 'Ruta del Maipo · Tarifas Santiago–Talca',
  href: 'https://www.rutamaipo.cl/tarifas/',
};
const SURVIAS = {
  label: 'Survías · Tarifas Talca–Chillán',
  href: 'https://www.survias.cl/tarifas/',
};
const ITATA = { label: 'Bosques del Itata · Tarifas', href: 'https://bosquesdelitata.cl/tarifas' };
const RUTA_SUR = {
  label: 'Ruta Sur · Tarifas Chillán–Collipulli',
  href: 'https://www.rutasur.cl/tarifas',
};
const ARAUCANIA = {
  label: 'Ruta de la Araucanía · Tarifas Collipulli–Temuco',
  href: 'https://www.rutaaraucania.cl/tarifas/',
};
const TEMUCO_RIO_BUENO = {
  label: 'Temuco–Río Bueno · Tarifas',
  href: 'https://www.temuco-riobueno.cl/tarifas/',
};
const LOS_LAGOS = {
  label: 'Ruta de Los Lagos · Tarifas Río Bueno–Puerto Montt',
  href: 'https://www.rutaloslagos.cl/tarifas/',
};

const RUTAS: readonly Omit<RutaPeajes, 'anio'>[] = [
  {
    slug: 'santiago-vina-del-mar',
    destino: 'Viña del Mar',
    recorrido:
      'Ruta 68 hasta el enlace Las Palmas hacia Viña del Mar. Considera los dos peajes troncales de la Ruta 68 (Lo Prado y Zapata), con tarifa punta desde el viernes a las 17:00 hasta el domingo y en fines de semana largos.',
    km: 122,
    plazas: RUTA_68,
    fuentes: [RUTA_68_COSTA],
  },
  {
    slug: 'santiago-la-serena',
    destino: 'La Serena',
    recorrido:
      'Ruta 5 Norte saliendo desde Quilicura hasta La Serena, incluido el Túnel El Melón. Los cuatro pórticos iniciales (Lo Marcoleta a Lo Pinto) dependen del acceso en que ingreses a la autopista.',
    km: 472,
    plazas: [...ACCESOS_RUTA_5_NORTE, ...HASTA_LA_SERENA],
    fuentes: [NUEVA_ACONCAGUA, RUTA_ELQUI],
  },
  {
    slug: 'santiago-concepcion',
    destino: 'Concepción',
    recorrido:
      'Ruta 5 Sur hasta el enlace Chillán y acceso norte a Concepción por la Autopista del Itata (peaje Agua Amarilla).',
    km: 500,
    plazas: HASTA_CONCEPCION,
    fuentes: [RUTA_MAIPO, SURVIAS, ITATA],
  },
  {
    slug: 'santiago-temuco',
    destino: 'Temuco',
    recorrido:
      'Ruta 5 Sur hasta el acceso norte a Temuco, pasando por siete plazas troncales. El peaje Quepe queda más al sur de la ciudad.',
    km: 676,
    plazas: HASTA_TEMUCO,
    fuentes: [RUTA_MAIPO, SURVIAS, RUTA_SUR, ARAUCANIA],
  },
  {
    slug: 'santiago-pucon',
    destino: 'Pucón',
    recorrido:
      'Ruta 5 Sur hasta Freire y desvío por la Ruta 199 hacia Villarrica y Pucón. Incluye el troncal Quepe antes de tomar el camino a la zona lacustre.',
    km: 785,
    plazas: HASTA_FREIRE,
    fuentes: [RUTA_MAIPO, SURVIAS, RUTA_SUR, ARAUCANIA],
  },
  {
    slug: 'santiago-puerto-montt',
    destino: 'Puerto Montt',
    recorrido:
      'Ruta 5 Sur completa hasta la Región de Los Lagos, incluyendo el cobro de acceso o Bypass Puerto Montt según el enlace por el que entres a la ciudad.',
    km: 1020,
    plazas: HASTA_PUERTO_MONTT,
    fuentes: [RUTA_MAIPO, SURVIAS, RUTA_SUR, ARAUCANIA, TEMUCO_RIO_BUENO, LOS_LAGOS],
  },
  {
    slug: 'santiago-rancagua',
    destino: 'Rancagua',
    recorrido:
      'Ruta 5 Sur por el tramo Santiago–Rancagua (Ruta del Maipo), considerando el peaje troncal Nueva Angostura.',
    km: 87,
    plazas: [ANGOSTURA],
    fuentes: [RUTA_MAIPO],
  },
  {
    slug: 'santiago-talca',
    destino: 'Talca',
    recorrido:
      'Ruta 5 Sur por el eje principal hasta Talca (Nueva Angostura, Quinta y Río Claro). Si entras o sales por un enlace lateral, verifica si aplica tarifa lateral.',
    km: 255,
    plazas: HASTA_TALCA,
    fuentes: [RUTA_MAIPO, SURVIAS],
  },
  {
    slug: 'santiago-algarrobo',
    destino: 'Algarrobo',
    recorrido:
      'Ruta 68 hasta el desvío de Casablanca y Ruta F-90 hacia el Litoral Central, sumando Lo Prado, Zapata y el troncal F-90, que sube a $2.050 (normal) y $3.050 (alta) el 10 de enero de 2027.',
    km: 108,
    plazas: [...RUTA_68, TRONCAL_F90],
    fuentes: [
      RUTA_68_COSTA,
      {
        label: 'Litoral Central · Tarifas F-90',
        href: 'https://www.litoralcentral.cl/tarifas/',
      },
    ],
  },
  {
    slug: 'santiago-los-andes',
    destino: 'Los Andes',
    recorrido:
      'Ruta 57 por la Autopista Los Libertadores (Las Canteras y Chacabuco). Tarifas con TAG habilitado o pago manual, vigentes hasta el 31 de enero de 2027.',
    km: 90,
    plazas: LOS_LIBERTADORES,
    fuentes: [
      {
        label: 'Autopista Los Libertadores · Tarifas',
        href: 'https://www.autopistaloslibertadores.cl/tarifas/',
      },
    ],
  },
];

export const RUTAS_PEAJES: readonly RutaPeajes[] = RUTAS.map((ruta) => {
  const { anio, plazas } = tarifarioVigente(ruta.plazas);
  return { ...ruta, anio, plazas };
});

/** Tarifarios de todas las concesionarias, sin repetir: fuentes de la calculadora de costo de viaje. */
export const TARIFARIOS_PEAJES: readonly Fuente[] = [
  ...new Map(RUTAS.flatMap(({ fuentes }) => fuentes).map((fuente) => [fuente.href, fuente] as const)).values(),
];
