// ============================================
// CONAF — Catálogo de 20 Áreas Silvestres Protegidas verificadas de norte a sur
// Fuentes: conaf.cl, pasesparques.cl, bcn.cl (Ley SBAP)
// Nota YMYL: Las tarifas se reajustan anualmente por IPC y se confirman
// directamente al emitir el pase nominativo en pasesparques.cl.
// ============================================

export type MacrozonaConaf = 'Norte' | 'Centro' | 'Sur' | 'Austral';

export interface ParqueConaf {
  slug: string;
  nombre: string;
  categoria: 'Parque Nacional' | 'Reserva Nacional';
  region: string;
  macrozona: MacrozonaConaf;
  atractivosPrincipales: readonly string[];
  modalidadAcceso: string;
  exigenciasEspeciales: string;
  requiereRegistroComplementario: boolean;
  urlPasesParques: string;
  urlConaf: string;
}

const URL_PASES = 'https://www.pasesparques.cl/';
const URL_CONAF_PARQUES = 'https://www.conaf.cl/parques-nacionales/';

export const PARQUES_CONAF: readonly ParqueConaf[] = [
  {
    slug: 'lauca',
    nombre: 'Parque Nacional Lauca',
    categoria: 'Parque Nacional',
    region: 'Arica y Parinacota',
    macrozona: 'Norte',
    atractivosPrincipales: ['Lago Chungará', 'Volcanes Payachata', 'Lagunas de Cotacotani'],
    modalidadAcceso: 'Control de ingreso en ruta internacional CH-11 y registro por sector en pasesparques.cl.',
    exigenciasEspeciales:
      'Altitud superior a 4.500 m s. n. m. (aclimatación por puna obligatoria), prohibición absoluta de mascotas y respeto estricto de fauna altiplánica.',
    requiereRegistroComplementario: false,
    urlPasesParques: URL_PASES,
    urlConaf: URL_CONAF_PARQUES,
  },
  {
    slug: 'pan-de-azucar',
    nombre: 'Parque Nacional Pan de Azúcar',
    categoria: 'Parque Nacional',
    region: 'Antofagasta / Atacama',
    macrozona: 'Norte',
    atractivosPrincipales: ['Isla Pan de Azúcar', 'Mirador Pan de Azúcar', 'Playa Blanca y fauna costera'],
    modalidadAcceso: 'Compra anticipada digital en pasesparques.cl; llevar QR descargado por baja señal costera.',
    exigenciasEspeciales:
      'Sin ingreso de mascotas (protección de pingüino de Humboldt y zorro culpeo), agua potable propia y uso exclusivo de zonas habilitadas.',
    requiereRegistroComplementario: false,
    urlPasesParques: URL_PASES,
    urlConaf: URL_CONAF_PARQUES,
  },
  {
    slug: 'bosque-fray-jorge',
    nombre: 'Parque Nacional Bosque Fray Jorge',
    categoria: 'Parque Nacional',
    region: 'Coquimbo',
    macrozona: 'Norte',
    atractivosPrincipales: ['Bosque hidrófilo relictual de neblina', 'Sendero interpretativo inclusivo', 'Reserva de la Biósfera'],
    modalidadAcceso: 'Compra anticipada obligatoria en pasesparques.cl con control estricto de aforo diario y horarios de subida al bosque.',
    exigenciasEspeciales:
      'Días de apertura definidos por temporada (revisar calendario vigente), cero mascotas y prohibición de uso de fuego.',
    requiereRegistroComplementario: false,
    urlPasesParques: URL_PASES,
    urlConaf: URL_CONAF_PARQUES,
  },
  {
    slug: 'la-campana',
    nombre: 'Parque Nacional La Campana',
    categoria: 'Parque Nacional',
    region: 'Valparaíso',
    macrozona: 'Centro',
    atractivosPrincipales: ['Palmar de Ocoa', 'Sector Granizo y Cajón Grande', 'Cerro La Campana'],
    modalidadAcceso: 'Compra anticipada digital en pasesparques.cl eligiendo sector específico (Granizo, Cajón Grande u Ocoa) y aforo.',
    exigenciasEspeciales:
      'Cierres preventivos por alerta de calor extremo o riesgo de incendios forestales; prohibición total de fogatas, cocinillas y mascotas.',
    requiereRegistroComplementario: false,
    urlPasesParques: URL_PASES,
    urlConaf: URL_CONAF_PARQUES,
  },
  {
    slug: 'rio-clarillo',
    nombre: 'Parque Nacional Río Clarillo',
    categoria: 'Parque Nacional',
    region: 'Región Metropolitana',
    macrozona: 'Centro',
    atractivosPrincipales: ['Bosque esclerófilo precordillerano', 'Sendero Quebrada Jorquera', 'Pozones del río Clarillo'],
    modalidadAcceso: 'Compra anticipada digital obligatoria en pasesparques.cl con aforo acotado en fines de semana y verano.',
    exigenciasEspeciales:
      'No se permite bañarse en sectores restringidos, prohibición absoluta de mascotas, parrillas, fuego y drones sin autorización.',
    requiereRegistroComplementario: false,
    urlPasesParques: URL_PASES,
    urlConaf: URL_CONAF_PARQUES,
  },
  {
    slug: 'radal-siete-tazas',
    nombre: 'Parque Nacional Radal Siete Tazas',
    categoria: 'Parque Nacional',
    region: 'Maule',
    macrozona: 'Centro',
    atractivosPrincipales: ['Salto de la Leona', 'Mirador Siete Tazas', 'Parque Inglés y Bolsón'],
    modalidadAcceso: 'Compra anticipada digital en pasesparques.cl por sector (Siete Tazas / Parque Inglés) con QR offline.',
    exigenciasEspeciales:
      'En verano el estacionamiento y los aforos se completan temprano; prohibido el ingreso de mascotas y el uso de fuego fuera de concesiones autorizadas.',
    requiereRegistroComplementario: false,
    urlPasesParques: URL_PASES,
    urlConaf: URL_CONAF_PARQUES,
  },
  {
    slug: 'altos-de-lircay',
    nombre: 'Reserva Nacional Altos de Lircay',
    categoria: 'Reserva Nacional',
    region: 'Maule',
    macrozona: 'Centro',
    atractivosPrincipales: ['Enladrillado', 'Laguna del Alto', 'Mirador Valle del Venado'],
    modalidadAcceso: 'Compra anticipada digital en pasesparques.cl con registro obligatorio en portería Vilches Alto.',
    exigenciasEspeciales:
      'Registro de hora de ingreso y retorno en senderos largos; porte de vestuario de montaña, cero mascotas y prohibición de fuego.',
    requiereRegistroComplementario: false,
    urlPasesParques: URL_PASES,
    urlConaf: URL_CONAF_PARQUES,
  },
  {
    slug: 'laguna-del-laja',
    nombre: 'Parque Nacional Laguna del Laja',
    categoria: 'Parque Nacional',
    region: 'Biobío',
    macrozona: 'Sur',
    atractivosPrincipales: ['Volcán Antuco', 'Sierra Velluda', 'Saltos Las Chilcas y Torbellino'],
    modalidadAcceso: 'Compra anticipada digital en pasesparques.cl; verificación en guardería Chacay sin depender de señal.',
    exigenciasEspeciales:
      'En invierno exige porte de cadenas y vehículo apto por nieve/hielo; prohibición estricta de mascotas y residuos.',
    requiereRegistroComplementario: false,
    urlPasesParques: URL_PASES,
    urlConaf: URL_CONAF_PARQUES,
  },
  {
    slug: 'nahuelbuta',
    nombre: 'Parque Nacional Nahuelbuta',
    categoria: 'Parque Nacional',
    region: 'La Araucanía / Biobío',
    macrozona: 'Sur',
    atractivosPrincipales: ['Piedra del Águila', 'Araucarias milenarias costeras', 'Cerro Anay'],
    modalidadAcceso: 'Compra anticipada digital en pasesparques.cl; descargar QR antes de subir desde Angol o Cañete.',
    exigenciasEspeciales:
      'Camino de ripio cordillerano con nieve en invierno; prohibido el ingreso de mascotas por protección del zorro de Darwin.',
    requiereRegistroComplementario: false,
    urlPasesParques: URL_PASES,
    urlConaf: URL_CONAF_PARQUES,
  },
  {
    slug: 'tolhuaca',
    nombre: 'Parque Nacional Tolhuaca',
    categoria: 'Parque Nacional',
    region: 'La Araucanía',
    macrozona: 'Sur',
    atractivosPrincipales: ['Laguna Malleco', 'Salto de la Culebra', 'Bosques de araucarias y coigües'],
    modalidadAcceso: 'Compra anticipada en pasesparques.cl según temporada habilitada; QR descargado obligatorio.',
    exigenciasEspeciales:
      'Acceso sujeto a condiciones climáticas invernales y disponibilidad de sectores; prohibición de mascotas y fogatas.',
    requiereRegistroComplementario: false,
    urlPasesParques: URL_PASES,
    urlConaf: URL_CONAF_PARQUES,
  },
  {
    slug: 'conguillio',
    nombre: 'Parque Nacional Conguillío',
    categoria: 'Parque Nacional',
    region: 'La Araucanía',
    macrozona: 'Sur',
    atractivosPrincipales: ['Volcán Llaima', 'Lago Conguillío', 'Sendero Sierra Nevada y Laguna Arcoíris'],
    modalidadAcceso: 'Compra anticipada digital en pasesparques.cl eligiendo acceso (Truful-Truful o Captrén) y fecha.',
    exigenciasEspeciales:
      'Alta demanda estival; reserva de cabañas/camping concesionado garantiza acceso; cero mascotas y control de velocidad por fauna.',
    requiereRegistroComplementario: false,
    urlPasesParques: URL_PASES,
    urlConaf: URL_CONAF_PARQUES,
  },
  {
    slug: 'villarrica',
    nombre: 'Parque Nacional Villarrica',
    categoria: 'Parque Nacional',
    region: 'La Araucanía / Los Ríos',
    macrozona: 'Sur',
    atractivosPrincipales: ['Volcán Villarrica (Rukapillán)', 'Sector Puesco y Quetrupillán', 'Lagos Andinos'],
    modalidadAcceso: 'Compra anticipada en pasesparques.cl por sector (Rucapillán, Puesco, Quetrupillán).',
    exigenciasEspeciales:
      'Ascenso al volcán sujeto a alertas SERNAGEOMIN y requisitos de montaña/guía autorizado; prohibición de mascotas.',
    requiereRegistroComplementario: false,
    urlPasesParques: URL_PASES,
    urlConaf: URL_CONAF_PARQUES,
  },
  {
    slug: 'huerquehue',
    nombre: 'Parque Nacional Huerquehue',
    categoria: 'Parque Nacional',
    region: 'La Araucanía',
    macrozona: 'Sur',
    atractivosPrincipales: ['Sendero Los Lagos (Chico, Toro y Verde)', 'Lago Tinquilco', 'Bosques de araucarias'],
    modalidadAcceso: 'Compra anticipada digital en pasesparques.cl con aforo diario controlado en portería Tinquilco.',
    exigenciasEspeciales:
      'Horario límite de inicio para sendero Los Lagos; llevar QR offline, calzado de trekking y cero mascotas.',
    requiereRegistroComplementario: false,
    urlPasesParques: URL_PASES,
    urlConaf: URL_CONAF_PARQUES,
  },
  {
    slug: 'alerce-costero',
    nombre: 'Parque Nacional Alerce Costero',
    categoria: 'Parque Nacional',
    region: 'Los Ríos',
    macrozona: 'Sur',
    atractivosPrincipales: ['Alerce Milenario ("El Abuelo")', 'Mirador Chaihuín', 'Selva valdiviana costera'],
    modalidadAcceso: 'Compra anticipada en pasesparques.cl por sector (Mirador / Chaihuín) con QR offline.',
    exigenciasEspeciales:
      'Caminos con barro o lluvia frecuente; sin señal celular en gran parte del tramo; prohibición absoluta de mascotas.',
    requiereRegistroComplementario: false,
    urlPasesParques: URL_PASES,
    urlConaf: URL_CONAF_PARQUES,
  },
  {
    slug: 'vicente-perez-rosales',
    nombre: 'Parque Nacional Vicente Pérez Rosales',
    categoria: 'Parque Nacional',
    region: 'Los Lagos',
    macrozona: 'Sur',
    atractivosPrincipales: ['Saltos del Petrohué', 'Lago Todos los Santos', 'Volcán Osorno'],
    modalidadAcceso: 'Compra anticipada digital en pasesparques.cl especialmente recomendada en temporada alta de Saltos del Petrohué.',
    exigenciasEspeciales:
      'Unidad más visitada de Chile; llevar QR descargado y documento de identidad para agilizar control; cero mascotas.',
    requiereRegistroComplementario: false,
    urlPasesParques: URL_PASES,
    urlConaf: URL_CONAF_PARQUES,
  },
  {
    slug: 'puyehue',
    nombre: 'Parque Nacional Puyehue',
    categoria: 'Parque Nacional',
    region: 'Los Lagos / Los Ríos',
    macrozona: 'Sur',
    atractivosPrincipales: ['Sector Aguas Calientes', 'Antillanca', 'Sendero El Pionero y Salto del Indio'],
    modalidadAcceso: 'Compra anticipada en pasesparques.cl para sectores con control tarifario vigente y registro en guardería.',
    exigenciasEspeciales:
      'Clima lluvioso todo el año y nieve en Antillanca durante invierno; prohibición estricta de mascotas y fuego.',
    requiereRegistroComplementario: false,
    urlPasesParques: URL_PASES,
    urlConaf: URL_CONAF_PARQUES,
  },
  {
    slug: 'chiloe',
    nombre: 'Parque Nacional Chiloé',
    categoria: 'Parque Nacional',
    region: 'Los Lagos',
    macrozona: 'Sur',
    atractivosPrincipales: ['Sector Cucao y Chanquín', 'Sendero El Tepual', 'Dunas de Cucao y Cole-Cole'],
    modalidadAcceso: 'Compra anticipada en pasesparques.cl por sector; descargar QR antes de llegar a Cucao.',
    exigenciasEspeciales:
      'Equipamiento impermeable obligatorio por alta pluviosidad; prohibido el ingreso de mascotas por fauna nativa (pudú y zorro chilote).',
    requiereRegistroComplementario: false,
    urlPasesParques: URL_PASES,
    urlConaf: URL_CONAF_PARQUES,
  },
  {
    slug: 'queulat',
    nombre: 'Parque Nacional Queulat',
    categoria: 'Parque Nacional',
    region: 'Aysén',
    macrozona: 'Austral',
    atractivosPrincipales: ['Ventisquero Colgante', 'Laguna Témpanos', 'Bosque encantado y Carretera Austral'],
    modalidadAcceso: 'Compra anticipada digital obligatoria en pasesparques.cl con aforo diario acotado en sector Ventisquero Colgante.',
    exigenciasEspeciales:
      'Casi nula cobertura móvil en la zona (QR descargado indispensable); cierres de mirador por condiciones climáticas; sin mascotas.',
    requiereRegistroComplementario: false,
    urlPasesParques: URL_PASES,
    urlConaf: URL_CONAF_PARQUES,
  },
  {
    slug: 'cerro-castillo',
    nombre: 'Parque Nacional Cerro Castillo',
    categoria: 'Parque Nacional',
    region: 'Aysén',
    macrozona: 'Austral',
    atractivosPrincipales: ['Laguna Cerro Castillo', 'Travesía Las Horquetas', 'Avistamiento de huemul'],
    modalidadAcceso: 'Compra anticipada digital en pasesparques.cl y registro de ingreso por portería según sendero.',
    exigenciasEspeciales:
      'Zona prioritaria de conservación del huemul: prohibición estricta de mascotas, uso de fuego y desvío de senderos oficiales.',
    requiereRegistroComplementario: false,
    urlPasesParques: URL_PASES,
    urlConaf: URL_CONAF_PARQUES,
  },
  {
    slug: 'torres-del-paine',
    nombre: 'Parque Nacional Torres del Paine',
    categoria: 'Parque Nacional',
    region: 'Magallanes y de la Antártica Chilena',
    macrozona: 'Austral',
    atractivosPrincipales: ['Base Torres', 'Cuernos del Paine y Valle del Francés', 'Glaciar Grey y Circuito Macizo Paine'],
    modalidadAcceso:
      'Compra anticipada digital en pasesparques.cl (pase hasta 3 días o más de 3 días) con QR offline y RUT/pasaporte nominativo.',
    exigenciasEspeciales:
      'Circuitos largos (Macizo Paine / "La O" y tramos de pernoctación) exigen registro complementario y reservas confirmadas de campamentos/refugios; prohibición absoluta de fuego y mascotas.',
    requiereRegistroComplementario: true,
    urlPasesParques: URL_PASES,
    urlConaf: URL_CONAF_PARQUES,
  },
];

export function buscarParqueConaf(slug: string): ParqueConaf {
  return PARQUES_CONAF.find((p) => p.slug === slug) ?? PARQUES_CONAF[PARQUES_CONAF.length - 1];
}
