// ============================================
// Eventos con cuenta regresiva (/cuantos-dias-faltan/[evento])
// --------------------------------------------
// Cada evento combina hitos conocidos (oficiales o estimados) con una
// regla anual cuando la fecha es fija o calculable. «estimada» marca
// fechas que el organizador aún no confirma; se muestran con aviso.
// Revisado: 2026-12-07.
// ============================================

import {
  domingoDePascua,
  enesimoDiaSemana,
  isoDesdeUTC,
  sumarDias,
  type HitoEvento,
} from '@/lib/calculations/fechas-eventos';

export interface FuenteEvento {
  nombre: string;
  url: string;
}

export interface EventoChile {
  slug: string;
  nombre: string;
  /** Frase para «Cuántos días faltan para …». */
  para: string;
  /** La fecha cambia cada año y la gente la busca («black friday 2027»): va en el título. */
  fechaEnTitulo?: true;
  descripcion: string;
  hitosConocidos: HitoEvento[];
  regla?: (anio: number) => HitoEvento;
  fuente: FuenteEvento;
  contexto: string;
  enlaces: { href: string; label: string }[];
}

const MINEDUC_CALENDARIO: FuenteEvento = {
  nombre: 'Mineduc: calendario escolar 2027',
  url: 'https://www.mineduc.cl/ministerio-de-educacion-publica-el-calendario-escolar-2027',
};

function fechaCortaEs(iso: string): string {
  return new Intl.DateTimeFormat('es-CL', {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${iso}T12:00:00Z`));
}

export const EVENTOS_CHILE: EventoChile[] = [
  {
    slug: 'navidad',
    nombre: 'Navidad',
    para: 'Navidad',
    descripcion: 'Cuenta regresiva al 25 de diciembre, feriado nacional irrenunciable para el comercio.',
    hitosConocidos: [],
    regla: (anio) => ({ etiqueta: 'Navidad', inicio: isoDesdeUTC(anio, 12, 25), tipo: 'regla' }),
    fuente: { nombre: 'Ley 19.973 (feriados)', url: 'https://www.bcn.cl/leychile/navegar?idNorma=230132' },
    contexto:
      'El 25 de diciembre es feriado legal en todo Chile y feriado irrenunciable para los trabajadores del comercio (Ley 19.973). El 24 de diciembre el comercio cierra a las 20:00.',
    enlaces: [
      { href: '/proximo-feriado', label: 'Próximo feriado en Chile' },
      { href: '/calculadoras/calculadora-aguinaldo', label: 'Calculadora de aguinaldo' },
    ],
  },
  {
    slug: 'ano-nuevo',
    nombre: 'Año Nuevo',
    para: 'Año Nuevo',
    descripcion: 'Cuenta regresiva al 1 de enero, feriado irrenunciable en Chile.',
    hitosConocidos: [],
    regla: (anio) => ({ etiqueta: 'Año Nuevo', inicio: isoDesdeUTC(anio, 1, 1), tipo: 'regla' }),
    fuente: { nombre: 'Ley 19.973 (feriados)', url: 'https://www.bcn.cl/leychile/navegar?idNorma=230132' },
    contexto:
      'El 1 de enero es feriado legal e irrenunciable para el comercio. El 31 de diciembre el comercio cierra a las 20:00.',
    enlaces: [{ href: '/proximo-feriado', label: 'Próximo feriado en Chile' }],
  },
  {
    slug: '18-de-septiembre',
    nombre: 'Fiestas Patrias',
    para: 'el 18 de septiembre',
    descripcion: 'Cuenta regresiva a las Fiestas Patrias: Independencia (18) y Glorias del Ejército (19).',
    hitosConocidos: [],
    regla: (anio) => ({
      etiqueta: 'Fiestas Patrias',
      inicio: isoDesdeUTC(anio, 9, 18),
      fin: isoDesdeUTC(anio, 9, 19),
      tipo: 'regla',
    }),
    fuente: { nombre: 'Ley 2.977 (feriados)', url: 'https://www.bcn.cl/leychile/navegar?idNorma=23639' },
    contexto:
      'El 18 y 19 de septiembre son feriados irrenunciables para el comercio. Según el día de la semana en que caen, la ley puede sumar el 17 o el 20 como feriado adicional; revisa el calendario de feriados del año.',
    enlaces: [
      { href: '/proximo-feriado', label: 'Próximo feriado en Chile' },
      { href: '/calculadoras/calculadora-aguinaldo', label: 'Calculadora de aguinaldo' },
    ],
  },
  {
    slug: 'semana-santa',
    nombre: 'Semana Santa',
    para: 'Semana Santa',
    fechaEnTitulo: true,
    descripcion: 'Cuenta regresiva al Viernes Santo 26 de marzo de 2027, calculado con el cómputo eclesiástico de la Pascua y Ley 2.977.',
    hitosConocidos: [],
    regla: (anio) => {
      const pascua = domingoDePascua(anio);
      return {
        etiqueta: 'Viernes y Sábado Santo',
        inicio: sumarDias(pascua, -2),
        fin: sumarDias(pascua, -1),
        tipo: 'regla',
        nota: `Domingo de Resurrección: ${fechaCortaEs(pascua)}.`,
      };
    },
    fuente: { nombre: 'Ley 2.977 (feriados religiosos)', url: 'https://www.bcn.cl/leychile/navegar?idNorma=23639' },
    contexto:
      'Viernes Santo y Sábado Santo son feriados nacionales. La fecha cambia cada año porque depende del primer domingo después de la primera luna llena de otoño en el hemisferio sur (equinoccio de marzo).',
    enlaces: [
      { href: '/guias/semana-santa-2027-chile', label: 'Guía Semana Santa 2027 en Chile' },
      { href: '/guias/comercio-supermercados-semana-santa-2027', label: 'Supermercados y comercio' },
      { href: '/guias/que-no-se-puede-hacer-semana-santa-chile', label: 'Qué está prohibido y alcohol' },
      { href: '/guias/que-comer-semana-santa-chile-menu-economico', label: 'Qué comer y menú económico' },
      { href: '/blog/peajes-rebajados-plan-contingencia-semana-santa-2027', label: 'Peajes y contingencia MOP' },
      { href: '/blog/pascua-de-resurreccion-huevitos-2027-chile', label: 'Pascua y huevitos 2027' },
      { href: '/proximo-feriado', label: 'Próximo feriado en Chile' },
    ],
  },
  {
    slug: 'vacaciones-de-invierno',
    nombre: 'Vacaciones de invierno',
    para: 'las vacaciones de invierno',
    fechaEnTitulo: true,
    descripcion: 'Cuenta regresiva a las vacaciones de invierno escolares 2027 según el calendario Mineduc.',
    hitosConocidos: [
      {
        etiqueta: 'Vacaciones de invierno (RM y mayoría de regiones)',
        inicio: '2027-07-05',
        fin: '2027-07-16',
        tipo: 'oficial',
        nota:
          'Arica y Parinacota y Tarapacá: 12 al 23 de julio. Aysén y Magallanes: 5 al 23 de julio. La Araucanía: 12 al 30 de julio.',
      },
    ],
    fuente: MINEDUC_CALENDARIO,
    contexto:
      'El calendario escolar 2027 publicado por el Mineduc fija dos semanas de vacaciones de invierno para la mayoría de las regiones, con variaciones en el extremo norte, el extremo sur y La Araucanía. Las clases comienzan el 3 de marzo de 2027.',
    enlaces: [
      { href: '/guias/vacaciones-de-invierno-2027-chile-por-region', label: 'Vacaciones de invierno 2027 por región (Mineduc)' },
      { href: '/guias/vacaciones-en-chile-2027-destinos-playas-presupuesto', label: 'Destinos y presupuesto 2027' },
      { href: '/escala-de-notas', label: 'Generador de escala de notas' },
      { href: '/calculadoras/calculadora-promedio-notas', label: 'Calculadora de promedio de notas' },
    ],
  },
  {
    slug: 'cyberday',
    nombre: 'CyberDay',
    para: 'el CyberDay',
    fechaEnTitulo: true,
    descripcion: 'Cuenta regresiva al CyberDay Chile, el evento de comercio electrónico de la Cámara de Comercio de Santiago.',
    hitosConocidos: [
      {
        etiqueta: 'CyberDay 2027',
        inicio: '2027-05-31',
        fin: '2027-06-02',
        tipo: 'estimada',
        nota: 'Estimación según el patrón de 2024 a 2026 (primer lunes de junio o último de mayo). La CCS aún no publica la fecha.',
      },
    ],
    fuente: { nombre: 'Cámara de Comercio de Santiago (CyberDay)', url: 'https://www.cyber.cl/' },
    contexto:
      'El CyberDay se realizó del 3 al 5 de junio de 2024, del 2 al 4 de junio de 2025 y del 1 al 3 de junio de 2026. Dura tres días y parte a las 00:00 del lunes.',
    enlaces: [
      { href: '/calculadoras/calculadora-descuentos', label: 'Calculadora de descuentos' },
      { href: '/cuantos-dias-faltan/cybermonday', label: 'Cuántos días faltan para el CyberMonday' },
    ],
  },
  {
    slug: 'cybermonday',
    nombre: 'CyberMonday',
    para: 'el CyberMonday',
    fechaEnTitulo: true,
    descripcion: 'Cuenta regresiva al CyberMonday Chile de octubre.',
    hitosConocidos: [
      {
        etiqueta: 'CyberMonday 2027',
        inicio: '2027-10-04',
        fin: '2027-10-06',
        tipo: 'estimada',
        nota: 'Estimación según el patrón de los últimos años (primer lunes de octubre). La CCS aún no publica la fecha.',
      },
    ],
    fuente: { nombre: 'Cámara de Comercio de Santiago (CyberMonday)', url: 'https://www.cybermonday.cl/' },
    contexto: 'El CyberMonday 2026 se realizó del 5 al 7 de octubre. Dura tres días desde el lunes a las 00:00.',
    enlaces: [
      { href: '/calculadoras/calculadora-descuentos', label: 'Calculadora de descuentos' },
      { href: '/cuantos-dias-faltan/black-friday', label: 'Cuántos días faltan para el Black Friday' },
    ],
  },
  {
    slug: 'black-friday',
    nombre: 'Black Friday',
    para: 'el Black Friday',
    fechaEnTitulo: true,
    descripcion: 'Cuenta regresiva al Black Friday en Chile, el viernes siguiente al cuarto jueves de noviembre.',
    hitosConocidos: [],
    regla: (anio) => {
      const viernes = sumarDias(enesimoDiaSemana(anio, 11, 4, 4), 1);
      return {
        etiqueta: `Black Friday ${anio}`,
        inicio: viernes,
        fin: sumarDias(viernes, 3),
        tipo: 'estimada',
        nota: 'El viernes sigue la regla internacional; la duración en Chile (viernes a lunes) depende de cada tienda.',
      };
    },
    fuente: { nombre: 'Cámara de Comercio de Santiago', url: 'https://www.ccs.cl/' },
    contexto:
      'En Chile el Black Friday 2026 fue del 27 al 30 de noviembre. No tiene organizador oficial único: cada comercio define su duración.',
    enlaces: [{ href: '/calculadoras/calculadora-descuentos', label: 'Calculadora de descuentos' }],
  },
  {
    slug: 'dia-de-la-madre',
    nombre: 'Día de la Madre',
    para: 'el Día de la Madre',
    fechaEnTitulo: true,
    descripcion: 'Cuenta regresiva al Día de la Madre en Chile: segundo domingo de mayo.',
    hitosConocidos: [],
    regla: (anio) => ({ etiqueta: 'Día de la Madre', inicio: enesimoDiaSemana(anio, 5, 0, 2), tipo: 'regla' }),
    fuente: { nombre: 'Biblioteca del Congreso Nacional', url: 'https://www.bcn.cl/historiapolitica/' },
    contexto: 'En Chile se celebra el segundo domingo de mayo por costumbre; no es feriado legal.',
    enlaces: [{ href: '/cuantos-dias-faltan/dia-del-padre', label: 'Cuántos días faltan para el Día del Padre' }],
  },
  {
    slug: 'dia-del-padre',
    nombre: 'Día del Padre',
    para: 'el Día del Padre',
    fechaEnTitulo: true,
    descripcion: 'Cuenta regresiva al Día del Padre en Chile: tercer domingo de junio.',
    hitosConocidos: [],
    regla: (anio) => ({ etiqueta: 'Día del Padre', inicio: enesimoDiaSemana(anio, 6, 0, 3), tipo: 'regla' }),
    fuente: { nombre: 'Biblioteca del Congreso Nacional', url: 'https://www.bcn.cl/historiapolitica/' },
    contexto: 'En Chile se celebra el tercer domingo de junio; no es feriado legal.',
    enlaces: [{ href: '/cuantos-dias-faltan/dia-de-la-madre', label: 'Cuántos días faltan para el Día de la Madre' }],
  },
  {
    slug: 'dia-del-nino',
    nombre: 'Día del Niño',
    para: 'el Día del Niño',
    fechaEnTitulo: true,
    descripcion: 'Cuenta regresiva al Día del Niño en Chile: segundo domingo de agosto.',
    hitosConocidos: [],
    regla: (anio) => ({ etiqueta: 'Día del Niño', inicio: enesimoDiaSemana(anio, 8, 0, 2), tipo: 'regla' }),
    fuente: { nombre: 'Biblioteca del Congreso Nacional', url: 'https://www.bcn.cl/historiapolitica/' },
    contexto:
      'En Chile se celebra el segundo domingo de agosto; no es feriado legal. Es una de las fechas de mayor venta de juguetes del año.',
    enlaces: [{ href: '/cuantos-dias-faltan/navidad', label: 'Cuántos días faltan para Navidad' }],
  },
  {
    slug: 'paes',
    nombre: 'PAES',
    para: 'la PAES',
    descripcion: 'Cuenta regresiva a los próximos hitos de la PAES: resultados, postulación y próximas rendiciones.',
    hitosConocidos: [
      { etiqueta: 'Resultados PAES Regular (Admisión 2027)', inicio: '2027-01-04', tipo: 'oficial', nota: 'Publicación a las 08:00.' },
      { etiqueta: 'Postulaciones Admisión 2027', inicio: '2027-01-04', fin: '2027-01-07', tipo: 'oficial' },
      {
        etiqueta: 'PAES de Invierno 2027',
        inicio: '2027-06-14',
        fin: '2027-06-16',
        tipo: 'estimada',
        nota: 'Estimación según la PAES de Invierno 2026 (15 al 17 de junio). DEMRE aún no publica la fecha.',
      },
      {
        etiqueta: 'PAES Regular (Admisión 2028)',
        inicio: '2027-11-29',
        fin: '2027-12-01',
        tipo: 'estimada',
        nota: 'Estimación según la PAES Regular 2026 (30 de noviembre al 2 de diciembre). DEMRE aún no publica la fecha.',
      },
    ],
    fuente: { nombre: 'DEMRE: calendario Admisión 2027', url: 'https://demre.cl/calendario/calendario-proceso-2027' },
    contexto:
      'La PAES Regular del proceso de Admisión 2027 se rindió del 30 de noviembre al 2 de diciembre de 2026. Los resultados se publican el 4 de enero de 2027 y las postulaciones son del 4 al 7 de enero.',
    enlaces: [
      { href: '/calculadoras/calculadora-promedio-notas', label: 'Calculadora de promedio de notas' },
      { href: '/escala-de-notas', label: 'Generador de escala de notas' },
    ],
  },
];

export function getEventoChile(slug: string): EventoChile | undefined {
  return EVENTOS_CHILE.find((e) => e.slug === slug);
}

/** Hitos del evento para el año actual y el siguiente. */
export function hitosDelEvento(evento: EventoChile, anioActual: number): HitoEvento[] {
  const reglas = evento.regla ? [evento.regla(anioActual), evento.regla(anioActual + 1)] : [];
  return [...evento.hitosConocidos, ...reglas];
}
