/**
 * Puente CalculaChile → CVListo
 *
 * URLs, allowlist de calculadoras y copy contextual para CTAs post-resultado.
 * No hardcodear enlaces a CVListo fuera de este módulo.
 */

export const CVLISTO_BASE_URL = 'https://cvlisto.cl';
export const CVLISTO_LANDING_PATH = '/desde-calculachile';
/** Herramienta gratuita de carta de presentación (sin registro). */
export const CVLISTO_CARTA_PATH = '/herramientas/carta-presentacion';
/** Guía "Buscar trabajo en Chile" de CVListo (E-024, checklist de despido). */
export const CVLISTO_BUSCAR_TRABAJO_PATH = '/buscar-trabajo-chile';

/** Creador de CV desde cero de CVListo (se completa sin cuenta). */
export const CVLISTO_CREAR_CV_PATH = '/herramientas/crear-cv';
/** Renta publicada y requisitos por cargo, según avisos chilenos. */
export const CVLISTO_SUELDOS_PATH = '/mercado-laboral';
export const CVLISTO_SUELDOS_DOCENTE_PATH = '/mercado-laboral/docente-educacion';

export type CvlistoPlacement =
  | 'after_result'
  | 'below_guide'
  | 'blog_footer'
  | 'blog_inline'
  | 'guia_footer'
  | 'hub_step';

/** Mismos valores que acepta `/desde-calculachile` en CVListo: cambiar uno exige tocar ambos repos. */
export type CvlistoOrigen =
  | 'finiquito'
  | 'cesantia'
  | 'indemnizacion'
  | 'vacaciones'
  | 'sueldo'
  | 'horas'
  | 'docente'
  | 'honorarios'
  | 'default';

/** Destinos posibles de cada botón del CTA. */
export type CvlistoAccion = 'cv' | 'crear' | 'sueldos' | 'sueldos_docente' | 'carta';

export interface CvlistoBoton {
  accion: CvlistoAccion;
  label: string;
}

export interface CvlistoCtaCopy {
  eyebrow: string;
  title: string;
  body: string;
  principal: CvlistoBoton;
  secundario: CvlistoBoton;
  origen: CvlistoOrigen;
}

/** Calculadoras de trabajo donde el siguiente paso puede ser postular o comparar sueldos. */
const ORIGEN_BY_CALCULATOR = {
  finiquito: 'finiquito',
  'indemnizacion-anos-servicio': 'indemnizacion',
  'seguro-cesantia': 'cesantia',
  'vacaciones-proporcionales': 'vacaciones',
  'sueldo-liquido': 'sueldo',
  'gratificacion-legal': 'sueldo',
  'sueldo-part-time': 'horas',
  'valor-hora-trabajo': 'horas',
  'horas-extra': 'horas',
  'trabajo-en-feriado': 'horas',
  'semana-corrida': 'horas',
  'sueldo-casa-particular': 'horas',
  'sueldo-docente': 'docente',
  'boleta-honorarios': 'honorarios',
} as const satisfies Record<string, CvlistoOrigen>;

export type CvlistoCalculatorId = keyof typeof ORIGEN_BY_CALCULATOR;

export const CVLISTO_CTA_CALCULATOR_IDS = Object.keys(
  ORIGEN_BY_CALCULATOR,
) as CvlistoCalculatorId[];

const BOTON_ANALIZAR: CvlistoBoton = { accion: 'cv', label: 'Analizar mi CV gratis' };
const BOTON_CREAR: CvlistoBoton = { accion: 'crear', label: 'No tengo CV, crear uno' };
const BOTON_SUELDOS: CvlistoBoton = { accion: 'sueldos', label: 'Ver sueldos por cargo' };

const COPY_BY_ORIGEN: Record<CvlistoOrigen, CvlistoCtaCopy> = {
  finiquito: {
    eyebrow: 'Si vas a buscar trabajo',
    title: 'Parte por tu CV: mira qué le falta para el aviso que te interesa',
    body: 'Súbelo, pega el aviso y ve qué requisitos no aparecen. El análisis es gratis y no pide cuenta.',
    principal: BOTON_ANALIZAR,
    secundario: BOTON_CREAR,
    origen: 'finiquito',
  },
  cesantia: {
    eyebrow: 'Mientras cobras el seguro',
    title: 'Deja tu CV listo para el próximo aviso',
    body: 'Súbelo, pega el aviso que te interesa y ve qué requisitos no aparecen. El análisis es gratis y no pide cuenta.',
    principal: BOTON_ANALIZAR,
    secundario: BOTON_CREAR,
    origen: 'cesantia',
  },
  indemnizacion: {
    eyebrow: 'Si vas a buscar trabajo',
    title: 'Tus años de servicio también tienen que verse en el CV',
    body: 'Compara tu CV con un aviso real y ve qué requisitos no aparecen. El análisis es gratis y no pide cuenta.',
    principal: BOTON_ANALIZAR,
    secundario: BOTON_CREAR,
    origen: 'indemnizacion',
  },
  vacaciones: {
    eyebrow: 'Si estás por cambiar de trabajo',
    title: 'Revisa tu CV antes de avisar que te vas',
    body: 'Compáralo con un aviso que te interese y ve qué requisitos no aparecen. El análisis es gratis y no pide cuenta.',
    principal: BOTON_ANALIZAR,
    secundario: BOTON_SUELDOS,
    origen: 'vacaciones',
  },
  sueldo: {
    eyebrow: '¿Es un buen sueldo?',
    title: 'Mira cuánto ofrecen los avisos para tu cargo',
    body: 'CVListo reúne la renta que publican las empresas en Chile, cargo por cargo, junto con lo que piden.',
    principal: BOTON_SUELDOS,
    secundario: BOTON_ANALIZAR,
    origen: 'sueldo',
  },
  horas: {
    eyebrow: '¿Pagan más en otra parte?',
    title: 'Mira cuánto ofrecen los avisos para tu cargo',
    body: 'CVListo reúne la renta que publican las empresas en Chile, cargo por cargo, junto con lo que piden.',
    principal: BOTON_SUELDOS,
    secundario: BOTON_ANALIZAR,
    origen: 'horas',
  },
  docente: {
    eyebrow: '¿Buscas otro colegio?',
    title: 'Mira qué ofrecen y qué piden los avisos para docentes',
    body: 'Renta publicada, requisitos y palabras que se repiten en los avisos de educación en Chile.',
    principal: { accion: 'sueldos_docente', label: 'Ver avisos para docentes' },
    secundario: BOTON_ANALIZAR,
    origen: 'docente',
  },
  honorarios: {
    eyebrow: '¿Honorarios o contrato?',
    title: 'Mira cuánto ofrecen los avisos con contrato para tu cargo',
    body: 'CVListo reúne la renta que publican las empresas en Chile, cargo por cargo, junto con lo que piden.',
    principal: BOTON_SUELDOS,
    secundario: BOTON_ANALIZAR,
    origen: 'honorarios',
  },
  default: {
    eyebrow: 'Si estás postulando',
    title: 'Mira qué le falta a tu CV para el aviso que te interesa',
    body: 'Súbelo, pega el aviso y ve qué requisitos no aparecen. El análisis es gratis y no pide cuenta.',
    principal: BOTON_ANALIZAR,
    secundario: BOTON_CREAR,
    origen: 'default',
  },
};

export function isCvlistoCtaCalculator(id: string): id is CvlistoCalculatorId {
  return (CVLISTO_CTA_CALCULATOR_IDS as readonly string[]).includes(id);
}

export function getCvlistoOrigenForCalculator(calculatorId: string): CvlistoOrigen {
  if (isCvlistoCtaCalculator(calculatorId)) {
    return ORIGEN_BY_CALCULATOR[calculatorId];
  }
  return 'default';
}

export function getCvlistoCtaCopy(calculatorId: string): CvlistoCtaCopy {
  const origen = getCvlistoOrigenForCalculator(calculatorId);
  return COPY_BY_ORIGEN[origen];
}

export function getCvlistoCtaCopyByOrigen(origen: string): CvlistoCtaCopy {
  if (origen in COPY_BY_ORIGEN) {
    return COPY_BY_ORIGEN[origen as CvlistoOrigen];
  }
  return COPY_BY_ORIGEN.default;
}

/** Guías pillar donde el CTA laboral aporta valor. */
export const CVLISTO_CTA_GUIA_SLUGS = [
  'finiquito-laboral-chile',
  'sueldo-liquido-chile',
  'iva-boleta-honorarios-chile',
] as const;

const ORIGEN_BY_GUIA: Record<string, CvlistoOrigen> = {
  'finiquito-laboral-chile': 'finiquito',
  'sueldo-liquido-chile': 'sueldo',
  'iva-boleta-honorarios-chile': 'honorarios',
};

/**
 * Detecta si un artículo/guía debe mostrar CTA a CVListo y con qué origen.
 * Prioriza calculadoras relacionadas, luego guía pillar, luego categoría laboral.
 */
export function resolveCvlistoContentOrigen(input: {
  relatedCalculators?: string[];
  relatedGuia?: string;
  category?: string;
  guiaSlug?: string;
}): CvlistoOrigen | null {
  if (input.guiaSlug && ORIGEN_BY_GUIA[input.guiaSlug]) {
    return ORIGEN_BY_GUIA[input.guiaSlug];
  }

  const calcs = input.relatedCalculators ?? [];
  for (const slug of calcs) {
    if (slug.includes('finiquito')) return 'finiquito';
    if (slug.includes('indemnizacion')) return 'indemnizacion';
    if (slug.includes('seguro-cesantia')) return 'cesantia';
    if (slug.includes('vacaciones')) return 'vacaciones';
    if (slug.includes('docente')) return 'docente';
    if (slug.includes('hora') || slug.includes('part-time') || slug.includes('trabajo-en-feriado')) {
      return 'horas';
    }
    if (slug.includes('sueldo')) return 'sueldo';
    if (slug.includes('honorarios') || slug.includes('boleta')) return 'honorarios';
  }

  if (input.relatedGuia && ORIGEN_BY_GUIA[input.relatedGuia]) {
    return ORIGEN_BY_GUIA[input.relatedGuia];
  }

  const cat = (input.category ?? '').toLowerCase();
  if (cat === 'laboral' || cat === 'empleo' || cat === 'beneficios') {
    return 'default';
  }

  return null;
}

export interface BuildCvlistoUrlOptions {
  origen: CvlistoOrigen | string;
  placement: CvlistoPlacement;
  calculatorId?: string;
  /** Variante de experimento, p.ej. FIN_CTA_01_B */
  experiment?: string;
}

/**
 * Construye la URL de landing en CVListo con UTM y contexto de origen.
 */
export function buildCvlistoUrl(options: BuildCvlistoUrlOptions): string {
  const { origen, placement, calculatorId, experiment } = options;
  const url = new URL(CVLISTO_LANDING_PATH, CVLISTO_BASE_URL);

  url.searchParams.set('origen', origen);
  url.searchParams.set('utm_source', 'calculachile');
  url.searchParams.set('utm_medium', 'referral');
  url.searchParams.set('utm_campaign', 'ecosistema_laboral');
  url.searchParams.set(
    'utm_content',
    calculatorId ? `${calculatorId}_${placement}` : `${origen}_${placement}`,
  );
  url.searchParams.set('posicion', placement);

  if (calculatorId) {
    url.searchParams.set('calc', calculatorId);
  }
  if (experiment) {
    url.searchParams.set('exp', experiment);
  }

  return url.toString();
}

const ACCION_PATH: Record<Exclude<CvlistoAccion, 'cv'>, string> = {
  crear: CVLISTO_CREAR_CV_PATH,
  sueldos: CVLISTO_SUELDOS_PATH,
  sueldos_docente: CVLISTO_SUELDOS_DOCENTE_PATH,
  carta: CVLISTO_CARTA_PATH,
};

/** URL de cada botón del CTA, con la misma atribución y el destino en `utm_content`. */
export function buildCvlistoAccionUrl(
  accion: CvlistoAccion,
  options: BuildCvlistoUrlOptions,
): string {
  if (accion === 'cv') return buildCvlistoUrl(options);
  const url = new URL(buildCvlistoUrl(options));
  url.pathname = ACCION_PATH[accion];
  url.searchParams.set('utm_content', `${url.searchParams.get('utm_content')}_${accion}`);
  return url.toString();
}

/** URL de la herramienta de carta de CVListo con la misma atribución UTM. */
export function buildCvlistoCartaUrl(options: BuildCvlistoUrlOptions): string {
  return buildCvlistoAccionUrl('carta', options);
}

/** URL de la guía "Buscar trabajo en Chile" de CVListo con la misma atribución UTM. */
export function buildCvlistoBuscarTrabajoUrl(options: BuildCvlistoUrlOptions): string {
  const url = new URL(buildCvlistoUrl(options));
  url.pathname = CVLISTO_BUSCAR_TRABAJO_PATH;
  url.searchParams.set('utm_content', `${url.searchParams.get('utm_content')}_buscar_trabajo`);
  return url.toString();
}

/**
 * Páginas profundas de CVListo enlazables desde el texto de artículos.
 * Lista cerrada: un slug renombrado en CVListo se corrige solo aquí.
 */
export const CVLISTO_CONTENT_PAGES = {
  'seguro-cesantia-cv': '/blog/seguro-cesantia-chile-2026-afc-y-cv',
  'cv-despues-despido': '/blog/cv-despues-despido-que-poner-chile',
  'despido-48-horas': '/blog/me-despidieron-adaptar-cv-48-horas-chile',
  'que-piden-avisos': '/blog/que-piden-los-avisos-de-trabajo-en-chile-2026',
  'ejemplos-cv': '/ejemplos-cv',
} as const;

export type CvlistoContentPage = keyof typeof CVLISTO_CONTENT_PAGES;

/** URL de una página profunda de CVListo con la misma atribución UTM. */
export function buildCvlistoContentUrl(
  page: CvlistoContentPage,
  options: BuildCvlistoUrlOptions,
): string {
  const url = new URL(buildCvlistoUrl(options));
  url.pathname = CVLISTO_CONTENT_PAGES[page];
  url.searchParams.set('utm_content', `${url.searchParams.get('utm_content')}_${page}`);
  return url.toString();
}
