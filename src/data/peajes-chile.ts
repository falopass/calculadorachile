export const MOP_PEAJES = {
  label: 'MOP · Tarifas de peajes y pórticos 2026',
  href: 'https://concesiones.mop.gob.cl/peajes-y-porticos/',
};

type Plaza = { nombre: string; tarifa: readonly [normal: number, punta: number] };
const plaza = (nombre: string, normal: number, punta = normal): Plaza => ({
  nombre,
  tarifa: [normal, punta],
});

const ruta68 = [plaza('Lo Prado', 2700, 4000), plaza('Zapata', 2700, 4000)];
const ruta5Norte = [
  plaza('Lo Marcoleta', 181, 362),
  plaza('Buenaventura', 218, 436),
  plaza('La Montaña', 397, 794),
  plaza('Lo Pinto', 486, 972),
  plaza('Lampa', 900),
  plaza('Las Vegas', 2900),
  plaza('Túnel El Melón', 2900),
  plaza('Pichidangui', 2900),
  plaza('Troncal Sur · Puerto Oscuro', 4250),
  plaza('Troncal Norte · Cerrillos Bajos', 4250),
];
const angostura = plaza('Nueva Angostura', 3800);
const hastaTalca = [angostura, plaza('Quinta', 3800), plaza('Río Claro', 3300)];
const hastaChillan = [...hastaTalca, plaza('Retiro', 3300)];
const hastaTemuco = [
  ...hastaChillan,
  plaza('Santa Clara', 3400),
  plaza('Las Maicas', 3400),
  plaza('Púa', 3600),
];
const hastaFreire = [...hastaTemuco, plaza('Quepe', 3600)];

type RutaPeajes = {
  slug: string;
  destino: string;
  recorrido: string;
  km: number;
  plazas: readonly Plaza[];
  fuente: string;
};
const sur = 'https://concesiones.mop.gob.cl/uploads/sites/4/2026/04/SANTIAGO-TALCA.pdf';
const costa = 'https://concesiones.mop.gob.cl/uploads/sites/4/2026/01/RUTA-68.pdf';

export const RUTAS_PEAJES: readonly RutaPeajes[] = [
  {
    slug: 'santiago-vina-del-mar',
    destino: 'Viña del Mar',
    recorrido:
      'Ruta 68 hasta el enlace Las Palmas hacia Viña del Mar. Considera los dos peajes troncales de la Ruta 68 (Lo Prado y Zapata), con tarifa punta en salidas y retornos masivos.',
    km: 122,
    plazas: ruta68,
    fuente: costa,
  },
  {
    slug: 'santiago-la-serena',
    destino: 'La Serena',
    recorrido:
      'Ruta 5 Norte saliendo desde Quilicura hasta La Serena, incluido el Túnel El Melón. Los cuatro pórticos iniciales (Lo Marcoleta a Lo Pinto) dependen del acceso en que ingreses a la autopista.',
    km: 472,
    plazas: ruta5Norte,
    fuente: 'https://concesiones.mop.gob.cl/uploads/sites/4/2026/05/STGO-LOS-VILOS.pdf',
  },
  {
    slug: 'santiago-concepcion',
    destino: 'Concepción',
    recorrido:
      'Ruta 5 Sur hasta el enlace Chillán y acceso norte a Concepción por la Autopista del Itata (peaje Agua Amarilla).',
    km: 500,
    plazas: [...hastaChillan, plaza('Agua Amarilla', 4400)],
    fuente: 'https://concesiones.mop.gob.cl/uploads/sites/4/2026/01/ITATA.pdf',
  },
  {
    slug: 'santiago-temuco',
    destino: 'Temuco',
    recorrido:
      'Ruta 5 Sur hasta el acceso norte a Temuco, pasando por siete plazas troncales. El peaje Quepe queda más al sur de la ciudad.',
    km: 676,
    plazas: hastaTemuco,
    fuente: 'https://concesiones.mop.gob.cl/uploads/sites/4/2026/01/COLLIPULLI-TEMUCO.pdf',
  },
  {
    slug: 'santiago-pucon',
    destino: 'Pucón',
    recorrido:
      'Ruta 5 Sur hasta Freire y desvío por la Ruta 199 hacia Villarrica y Pucón. Incluye el troncal Quepe antes de tomar el camino a la zona lacustre.',
    km: 785,
    plazas: hastaFreire,
    fuente: 'https://concesiones.mop.gob.cl/uploads/sites/4/2026/01/COLLIPULLI-TEMUCO.pdf',
  },
  {
    slug: 'santiago-puerto-montt',
    destino: 'Puerto Montt',
    recorrido:
      'Ruta 5 Sur completa hasta la Región de Los Lagos, incluyendo el cobro de acceso o Bypass Puerto Montt según el enlace por el que entres a la ciudad.',
    km: 1020,
    plazas: [
      ...hastaFreire,
      plaza('Lanco', 3600),
      plaza('La Unión', 3600),
      plaza('Cuatro Vientos', 3600),
      plaza('Bypass Puerto Montt', 2000),
    ],
    fuente: 'https://concesiones.mop.gob.cl/uploads/sites/4/2026/01/RIO-BUENO-PTO-MONTT.pdf',
  },
  {
    slug: 'santiago-rancagua',
    destino: 'Rancagua',
    recorrido:
      'Ruta 5 Sur por el tramo Santiago–Rancagua (Ruta del Maipo), considerando el peaje troncal Nueva Angostura.',
    km: 87,
    plazas: [angostura],
    fuente: sur,
  },
  {
    slug: 'santiago-talca',
    destino: 'Talca',
    recorrido:
      'Ruta 5 Sur por el eje principal hasta Talca (Nueva Angostura, Quinta y Río Claro). Si entras o sales por un enlace lateral, verifica si aplica tarifa lateral.',
    km: 255,
    plazas: hastaTalca,
    fuente: sur,
  },
  {
    slug: 'santiago-algarrobo',
    destino: 'Algarrobo',
    recorrido:
      'Ruta 68 hasta el desvío de Casablanca y Ruta F-90 hacia el Litoral Central, sumando Lo Prado, Zapata y el troncal F-90.',
    km: 108,
    plazas: [...ruta68, plaza('Troncal F-90', 1950, 2900)],
    fuente: 'https://concesiones.mop.gob.cl/uploads/sites/4/2026/01/RED-VIAL.pdf',
  },
  {
    slug: 'santiago-los-andes',
    destino: 'Los Andes',
    recorrido:
      'Ruta 57 por la Autopista Los Libertadores (Las Canteras y Chacabuco). Las tarifas mostradas aplican con TAG habilitado o en vía manual.',
    km: 90,
    plazas: [plaza('Las Canteras', 1400), plaza('Chacabuco', 3300)],
    fuente: 'https://www.autopistaloslibertadores.cl/tarifas/',
  },
];
