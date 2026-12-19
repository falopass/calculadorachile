// ============================================
// Rutas de /diferencia-horaria/[ruta]
// --------------------------------------------
// Zonas IANA por país. La diferencia se calcula en vivo con Intl, de modo
// que los cambios de horario de verano de ambos lados quedan cubiertos.
// ============================================

export interface CiudadZona {
  ciudad: string;
  timeZone: string;
}

export interface RutaDiferenciaHoraria {
  slug: string;
  pais: string;
  /** «en España», «en Estados Unidos». */
  enPais: string;
  principal: CiudadZona;
  otras: CiudadZona[];
  nota: string;
  /** Title propio (sin sufijo de marca si supera 60 con él). */
  seoTitle?: string;
  /** H1 propio; si falta, «Diferencia horaria entre Chile y {país}». */
  h1?: string;
  /**
   * Piloto CTR 2026-12: comparador de fecha y hora, tabla de cambios de
   * horario y relojes sin fecha en el HTML del servidor.
   */
  comparador?: boolean;
}

export const RUTAS_DIFERENCIA_HORARIA: RutaDiferenciaHoraria[] = [
  {
    slug: 'chile-espana',
    pais: 'España',
    enPais: 'en España',
    principal: { ciudad: 'Madrid', timeZone: 'Europe/Madrid' },
    otras: [{ ciudad: 'Islas Canarias', timeZone: 'Atlantic/Canary' }],
    nota: 'España cambia de hora el último domingo de marzo y el último de octubre, en sentido inverso a Chile, por lo que la diferencia varía entre 4 y 6 horas durante el año.',
    seoTitle: 'Hora en Chile y España | Convierte entre Santiago y Madrid',
    h1: 'Hora en Chile y España: convierte entre Santiago y Madrid',
    comparador: true,
  },
  {
    slug: 'chile-mexico',
    pais: 'México',
    enPais: 'en México',
    principal: { ciudad: 'Ciudad de México', timeZone: 'America/Mexico_City' },
    otras: [
      { ciudad: 'Cancún', timeZone: 'America/Cancun' },
      { ciudad: 'Tijuana', timeZone: 'America/Tijuana' },
    ],
    nota: 'La mayor parte de México eliminó el horario de verano en 2022; la frontera norte (Tijuana) aún lo aplica junto a Estados Unidos.',
  },
  {
    slug: 'chile-peru',
    pais: 'Perú',
    enPais: 'en Perú',
    principal: { ciudad: 'Lima', timeZone: 'America/Lima' },
    otras: [],
    nota: 'Perú está en UTC−5 todo el año, sin horario de verano.',
  },
  {
    slug: 'chile-colombia',
    pais: 'Colombia',
    enPais: 'en Colombia',
    principal: { ciudad: 'Bogotá', timeZone: 'America/Bogota' },
    otras: [],
    nota: 'Colombia está en UTC−5 todo el año, sin horario de verano.',
  },
  {
    slug: 'chile-argentina',
    pais: 'Argentina',
    enPais: 'en Argentina',
    principal: { ciudad: 'Buenos Aires', timeZone: 'America/Argentina/Buenos_Aires' },
    otras: [{ ciudad: 'Mendoza', timeZone: 'America/Argentina/Mendoza' }],
    nota: 'Argentina usa UTC−3 todo el año. En verano coincide con Chile continental y en invierno va una hora adelante.',
  },
  {
    slug: 'chile-estados-unidos',
    pais: 'Estados Unidos',
    enPais: 'en Estados Unidos',
    principal: { ciudad: 'Nueva York', timeZone: 'America/New_York' },
    otras: [
      { ciudad: 'Miami', timeZone: 'America/New_York' },
      { ciudad: 'Chicago', timeZone: 'America/Chicago' },
      { ciudad: 'Denver', timeZone: 'America/Denver' },
      { ciudad: 'Los Ángeles', timeZone: 'America/Los_Angeles' },
      { ciudad: 'Honolulu', timeZone: 'Pacific/Honolulu' },
    ],
    nota: 'Estados Unidos cambia de hora el segundo domingo de marzo y el primer domingo de noviembre. Hawái y la mayor parte de Arizona no aplican horario de verano.',
  },
  {
    slug: 'chile-brasil',
    pais: 'Brasil',
    enPais: 'en Brasil',
    principal: { ciudad: 'São Paulo', timeZone: 'America/Sao_Paulo' },
    otras: [
      { ciudad: 'Manaos', timeZone: 'America/Manaus' },
      { ciudad: 'Fernando de Noronha', timeZone: 'America/Noronha' },
    ],
    nota: 'Brasil no aplica horario de verano desde 2019. São Paulo y Río de Janeiro están en UTC−3.',
  },
  {
    slug: 'chile-australia',
    pais: 'Australia',
    enPais: 'en Australia',
    principal: { ciudad: 'Sídney', timeZone: 'Australia/Sydney' },
    otras: [
      { ciudad: 'Melbourne', timeZone: 'Australia/Melbourne' },
      { ciudad: 'Brisbane', timeZone: 'Australia/Brisbane' },
      { ciudad: 'Perth', timeZone: 'Australia/Perth' },
    ],
    nota: 'Sídney y Melbourne cambian de hora el primer domingo de octubre y el primero de abril; Brisbane y Perth no tienen horario de verano.',
  },
  {
    slug: 'chile-japon',
    pais: 'Japón',
    enPais: 'en Japón',
    principal: { ciudad: 'Tokio', timeZone: 'Asia/Tokyo' },
    otras: [],
    nota: 'Japón está en UTC+9 todo el año, sin horario de verano.',
  },
  {
    slug: 'chile-reino-unido',
    pais: 'Reino Unido',
    enPais: 'en el Reino Unido',
    principal: { ciudad: 'Londres', timeZone: 'Europe/London' },
    otras: [],
    nota: 'El Reino Unido usa GMT en invierno y BST (UTC+1) desde el último domingo de marzo hasta el último de octubre.',
  },
  {
    slug: 'chile-alemania',
    pais: 'Alemania',
    enPais: 'en Alemania',
    principal: { ciudad: 'Berlín', timeZone: 'Europe/Berlin' },
    otras: [],
    nota: 'Alemania usa UTC+1 en invierno y UTC+2 en verano europeo.',
  },
  {
    slug: 'chile-francia',
    pais: 'Francia',
    enPais: 'en Francia',
    principal: { ciudad: 'París', timeZone: 'Europe/Paris' },
    otras: [],
    nota: 'Francia metropolitana usa UTC+1 en invierno y UTC+2 en verano europeo.',
  },
  {
    slug: 'chile-italia',
    pais: 'Italia',
    enPais: 'en Italia',
    principal: { ciudad: 'Roma', timeZone: 'Europe/Rome' },
    otras: [],
    nota: 'Italia usa UTC+1 en invierno y UTC+2 en verano europeo.',
  },
  {
    slug: 'chile-canada',
    pais: 'Canadá',
    enPais: 'en Canadá',
    principal: { ciudad: 'Toronto', timeZone: 'America/Toronto' },
    otras: [
      { ciudad: 'Montreal', timeZone: 'America/Toronto' },
      { ciudad: 'Vancouver', timeZone: 'America/Vancouver' },
      { ciudad: 'Calgary', timeZone: 'America/Edmonton' },
    ],
    nota: 'Canadá sigue el calendario de cambio de hora de Estados Unidos en casi todo su territorio.',
  },
  {
    slug: 'chile-china',
    pais: 'China',
    enPais: 'en China',
    principal: { ciudad: 'Pekín', timeZone: 'Asia/Shanghai' },
    otras: [{ ciudad: 'Hong Kong', timeZone: 'Asia/Hong_Kong' }],
    nota: 'China usa un solo huso oficial, UTC+8, todo el año.',
  },
  {
    slug: 'chile-nueva-zelanda',
    pais: 'Nueva Zelanda',
    enPais: 'en Nueva Zelanda',
    principal: { ciudad: 'Auckland', timeZone: 'Pacific/Auckland' },
    otras: [],
    nota: 'Nueva Zelanda adelanta la hora el último domingo de septiembre y la atrasa el primer domingo de abril.',
  },
];

export function getRutaDiferenciaHoraria(slug: string): RutaDiferenciaHoraria | undefined {
  return RUTAS_DIFERENCIA_HORARIA.find((r) => r.slug === slug);
}
