// ============================================
// Motor Nativo de Auto-Interlinking Contextual
// ----------------------------------------------
// Inyecta enlaces internos contextuales en la primera mención de
// conceptos clave chilenos dentro del HTML de blog (/blog/[slug])
// y guías (/guias/[slug]) en tiempo de build/SSR.
//
// Invariantes:
//   - 100% determinista, sin dependencias externas.
//   - Solo apunta a rutas internas existentes e indexables
//     (nunca calculadoras `noIndex` como `/calculadoras/calculadora-pgu`).
//   - Cero corrupción HTML: tokeniza etiquetas vs texto plano y nunca
//     inyecta dentro de atributos ni etiquetas prohibidas.
//   - No duplica enlaces ya presentes en el HTML ni se auto-enlaza.
// ============================================

export interface AutoInterlinkRule {
  /** Identificador estable de la regla. */
  id: string;
  /** Ruta interna absoluta empezando por `/` (verificada e indexable). */
  href: string;
  /** Frases chilenas naturales (emparejamiento de palabra completa, sin distinguir mayúsculas). */
  phrases: readonly string[];
}

export interface InjectContextualLinksOptions {
  /** Ruta actual de la página (ej: `/blog/mi-articulo` o `/guias/mi-guia`). */
  currentPath: string;
  /** Máximo de enlaces contextuales a inyectar en este bloque HTML (default: 4). */
  maxLinks?: number;
  /**
   * Conjunto compartido de destinos ya usados; se actualiza con los `href`
   * insertados para evitar duplicados entre secciones de una misma página.
   */
  usedTargets?: Set<string>;
  /** Destinos adicionales que nunca deben enlazarse en esta invocación. */
  excludedTargets?: Set<string>;
}

export interface InjectContextualLinksResult {
  html: string;
  insertedTargets: string[];
}

export interface InterlinkableSection {
  html: string;
}

export interface AutoInterlinkGuideSectionsOptions {
  currentPath: string;
  /** Máximo de enlaces contextuales por sección (default: 2). */
  maxLinksPerSection?: number;
  /** Máximo de enlaces contextuales acumulados en toda la guía (default: 6). */
  maxLinksTotal?: number;
  /** Destinos adicionales excluidos globalmente en la guía. */
  excludedTargets?: Set<string>;
}

export interface AutoInterlinkGuideSectionsResult<T extends InterlinkableSection> {
  sections: T[];
  insertedTargets: string[];
}

/**
 * Reglas priorizadas de auto-interlinking.
 * Al inicio van las calculadoras dinero y las de mayor potencial/nuevas.
 * TODAS las rutas deben existir y ser indexables (`noIndex !== true`).
 */
export const AUTO_INTERLINK_RULES: readonly AutoInterlinkRule[] = [
  {
    id: 'finiquito',
    href: '/calculadoras/calculadora-finiquito',
    phrases: ['finiquito'],
  },
  {
    id: 'seguro-cesantia',
    href: '/calculadoras/calculadora-seguro-cesantia',
    phrases: ['seguro de cesantía', 'AFC'],
  },
  {
    id: 'sueldo-liquido',
    href: '/calculadoras/calculadora-sueldo-liquido',
    phrases: ['sueldo líquido'],
  },
  {
    id: 'boleta-honorarios',
    href: '/calculadoras/calculadora-boleta-honorarios',
    phrases: ['boletas de honorarios', 'boleta de honorarios'],
  },
  {
    id: 'iva',
    href: '/calculadoras/calculadora-iva',
    phrases: ['calculadora de IVA', 'calcular el IVA', 'calcular IVA', 'IVA del 19%', 'IVA 19%'],
  },
  {
    id: 'uf',
    href: '/calculadoras/calculadora-uf-clp',
    phrases: ['Unidad de Fomento', 'valor de la UF', 'UF hoy'],
  },
  {
    id: 'utm',
    href: '/calculadoras/calculadora-utm-clp',
    phrases: ['Unidad Tributaria Mensual', 'valor de la UTM', 'UTM hoy'],
  },
  {
    id: 'soap',
    href: '/calculadoras/calculadora-soap-2027',
    phrases: [
      'Seguro Obligatorio de Accidentes Personales',
      'seguro obligatorio SOAP',
      'seguro obligatorio automotriz',
      'SOAP',
    ],
  },
  {
    id: 'bono-mujer-trabajadora',
    href: '/calculadoras/calculadora-bono-mujer-trabajadora',
    phrases: ['Bono al Trabajo de la Mujer', 'Bono Mujer Trabajadora'],
  },
  {
    id: 'credito-cae',
    href: '/calculadoras/calculadora-credito-cae',
    phrases: ['Crédito con Aval del Estado', 'simulador CAE', 'crédito CAE'],
  },
  {
    id: 'ppm',
    href: '/calculadoras/calculadora-ppm',
    phrases: ['pagos provisionales mensuales', 'pago provisional mensual', 'PPM'],
  },
  {
    id: 'comparador-afp',
    href: '/calculadoras/calculadora-comparador-afp',
    phrases: ['comisiones de AFP', 'comisiones AFP', 'AFP más barata'],
  },
  {
    id: 'horas-extra',
    href: '/calculadoras/calculadora-horas-extra',
    phrases: ['horas extras', 'horas extra'],
  },
  {
    id: 'factor-hora-extra',
    href: '/calculadoras/calculadora-factor-hora-extra',
    phrases: ['factor de hora extra', 'factor hora extra'],
  },
  {
    id: 'sueldo-part-time',
    href: '/calculadoras/calculadora-sueldo-part-time',
    phrases: ['sueldo part-time', 'sueldo part time', 'jornada parcial'],
  },
  {
    id: 'licencia-medica',
    href: '/calculadoras/calculadora-licencia-medica',
    phrases: ['licencias médicas', 'licencia médica'],
  },
  {
    id: 'gratificacion-legal',
    href: '/calculadoras/calculadora-gratificacion-legal',
    phrases: ['gratificación legal'],
  },
  {
    id: 'vacaciones-proporcionales',
    href: '/calculadoras/calculadora-vacaciones-proporcionales',
    phrases: ['vacaciones proporcionales', 'feriado proporcional'],
  },
  {
    id: 'tope-imponible',
    href: '/calculadoras/calculadora-tope-imponible-90-uf',
    phrases: ['tope imponible'],
  },
  {
    id: 'asignacion-familiar',
    href: '/calculadoras/calculadora-asignacion-familiar',
    phrases: ['asignación familiar'],
  },
  {
    id: 'permiso-circulacion',
    href: '/calculadoras/calculadora-permiso-circulacion',
    phrases: ['permiso de circulación'],
  },
  {
    id: 'revision-tecnica',
    href: '/blog/revision-tecnica-chile-2027-calendario-patente',
    phrases: ['revisión técnica'],
  },
  {
    id: 'credito-hipotecario',
    href: '/calculadoras/calculadora-credito-hipotecario',
    phrases: ['créditos hipotecarios', 'crédito hipotecario'],
  },
  {
    id: 'arrendar-vs-comprar',
    href: '/calculadoras/calculadora-arrendar-vs-comprar',
    phrases: ['arrendar o comprar', 'arrendar vs comprar'],
  },
  {
    id: 'reajuste-arriendo',
    href: '/calculadoras/calculadora-reajuste-arriendo',
    phrases: ['reajuste del arriendo', 'reajuste de arriendo'],
  },
  {
    id: 'contribuciones',
    href: '/calculadoras/calculadora-contribuciones',
    phrases: ['contribuciones de bienes raíces', 'pago de contribuciones'],
  },
  {
    id: 'patente-comercial',
    href: '/calculadoras/calculadora-patente-comercial',
    phrases: ['patente comercial'],
  },
  {
    id: 'operacion-renta',
    href: '/calculadoras/calculadora-operacion-renta',
    phrases: ['Operación Renta'],
  },
  {
    id: 'simulador-apv',
    href: '/calculadoras/calculadora-simulador-apv',
    phrases: ['Ahorro Previsional Voluntario', 'APV'],
  },
  {
    id: 'pension-alimenticia',
    href: '/calculadoras/calculadora-pension-alimenticia',
    phrases: ['pensión de alimentos', 'pensión alimenticia'],
  },
  {
    id: 'multas-transito',
    href: '/calculadoras/calculadora-multas-transito',
    phrases: ['multas de tránsito', 'multa de tránsito'],
  },
  {
    id: 'costo-tag',
    href: '/calculadoras/calculadora-costo-tag',
    phrases: ['pasaste sin TAG', 'pasar sin TAG', 'pase diario TAG', 'cobro TAG'],
  },
  {
    id: 'compras-internacionales',
    href: '/calculadoras/calculadora-compras-internacionales',
    phrases: ['compras internacionales', 'Temu o Shein', 'Temu y Shein'],
  },
  {
    id: 'transferencia-auto-usado',
    href: '/calculadoras/calculadora-transferencia-auto-usado',
    phrases: [
      'transferencia de vehículo usado',
      'transferencia de auto usado',
      'transferencia vehicular',
    ],
  },
  {
    id: 'cuenta-luz',
    href: '/calculadoras/calculadora-cuenta-luz',
    phrases: ['cuenta de la luz', 'boleta de la luz', 'boleta de luz'],
  },
  {
    id: 'dias-habiles',
    href: '/calculadoras/calculadora-dias-habiles',
    phrases: ['días hábiles'],
  },
  {
    id: 'feriados-2027',
    href: '/guias/feriados-chile-2027',
    phrases: ['feriados en Chile 2027', 'feriados de 2027', 'feriados 2027'],
  },
  {
    id: 'indemnizacion-anos-servicio',
    href: '/calculadoras/calculadora-indemnizacion-anos-servicio',
    phrases: ['indemnización por años de servicio', 'indemnización por año de servicio'],
  },
  {
    id: 'aguinaldo',
    href: '/calculadoras/calculadora-aguinaldo',
    phrases: ['aguinaldo'],
  },
  {
    id: 'impuesto-segunda-categoria',
    href: '/calculadoras/calculadora-impuesto-segunda-categoria',
    phrases: ['impuesto único de segunda categoría', 'impuesto de segunda categoría'],
  },
  {
    id: 'subsidio-habitacional',
    href: '/calculadoras/calculadora-subsidio-habitacional',
    phrases: ['subsidios habitacionales', 'subsidio habitacional'],
  },
  {
    id: 'credito-automotriz',
    href: '/calculadoras/calculadora-credito-automotriz',
    phrases: ['crédito automotriz'],
  },
  {
    id: 'credito-consumo',
    href: '/calculadoras/calculadora-credito-consumo',
    phrases: ['créditos de consumo', 'crédito de consumo'],
  },
  {
    id: 'deposito-a-plazo',
    href: '/calculadoras/calculadora-deposito-a-plazo',
    phrases: ['depósitos a plazo', 'depósito a plazo'],
  },
  {
    id: 'interes-compuesto',
    href: '/calculadoras/calculadora-interes-compuesto',
    phrases: ['interés compuesto'],
  },
  {
    id: 'aporte-familiar-permanente',
    href: '/calculadoras/calculadora-aporte-familiar-permanente',
    phrases: ['Aporte Familiar Permanente', 'Bono Marzo'],
  },
  {
    id: 'subsidio-familiar-suf',
    href: '/calculadoras/calculadora-subsidio-familiar-suf',
    phrases: ['Subsidio Único Familiar'],
  },
  {
    id: 'subsidio-electrico',
    href: '/calculadoras/calculadora-subsidio-electrico',
    phrases: ['subsidio eléctrico'],
  },
  {
    id: 'trabajo-en-feriado',
    href: '/calculadoras/calculadora-trabajo-en-feriado',
    phrases: ['trabajar en feriado', 'trabajo en feriado'],
  },
  {
    id: 'feriado-progresivo',
    href: '/calculadoras/calculadora-feriado-progresivo',
    phrases: ['feriado progresivo'],
  },
  {
    id: 'prenatal-postnatal',
    href: '/calculadoras/calculadora-prenatal-postnatal',
    phrases: ['prenatal y postnatal', 'postnatal parental'],
  },
  {
    id: 'subsidio-arriendo',
    href: '/calculadoras/calculadora-subsidio-arriendo',
    phrases: ['subsidio de arriendo'],
  },
  {
    id: 'impuesto-herencia',
    href: '/calculadoras/calculadora-impuesto-herencia',
    phrases: ['impuesto a la herencia'],
  },
  {
    id: 'empresa-en-un-dia',
    href: '/guias/como-crear-empresa-en-un-dia',
    phrases: ['Empresa en un Día'],
  },
  {
    id: 'pagar-cotizaciones-previred',
    href: '/guias/como-pagar-cotizaciones-previred',
    phrases: ['pagar cotizaciones en Previred'],
  },
] as const;

/** Etiquetas donde nunca se debe inyectar un enlace contextual. */
const FORBIDDEN_TAGS = new Set([
  'a',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'code',
  'pre',
  'script',
  'style',
  'button',
  'summary',
  'thead',
  'th',
  'figcaption',
  'option',
  'textarea',
  'title',
]);

/**
 * Tokenizador seguro de HTML: separa comentarios, CDATA, declaraciones,
 * instrucciones de procesamiento y etiquetas (respetando comillas en atributos)
 * del texto plano.
 */
const HTML_TOKEN_RE =
  /<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>|<![A-Za-z][^>]*>|<\?[\s\S]*?\?>|<\/?[a-zA-Z][a-zA-Z0-9:-]*(?:\s+(?:[^>"']|"[^"]*"|'[^']*')*)?\s*\/?>/g;

const ANCHOR_HREF_RE = /\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i;

interface CompiledRule {
  id: string;
  href: string;
  normalizedHref: string;
  pattern: RegExp;
}

interface HtmlToken {
  type: 'tag' | 'text' | 'injected';
  raw: string;
  allowed?: boolean;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Normaliza un `href` o ruta interna quitando dominio, query string, hash
 * y trailing slash (salvo `/`). Retorna `null` para esquemas no-HTTP(S)
 * o anclas locales (`#...`).
 */
export function normalizeInternalPath(rawHref: string): string | null {
  const trimmed = rawHref.trim();
  if (!trimmed || trimmed.startsWith('#')) return null;
  if (/^(?:mailto|tel|javascript|data):/i.test(trimmed)) return null;

  let path = trimmed;

  if (/^https?:\/\//i.test(path) || path.startsWith('//')) {
    try {
      const parsed = new URL(path.startsWith('//') ? `https:${path}` : path);
      path = parsed.pathname;
    } catch {
      return null;
    }
  } else {
    const cutIdx = path.search(/[?#]/);
    if (cutIdx !== -1) {
      path = path.slice(0, cutIdx);
    }
  }

  if (!path.startsWith('/')) {
    return null;
  }

  path = path.replace(/\/{2,}/g, '/');
  if (path.length > 1 && path.endsWith('/')) {
    path = path.slice(0, -1);
  }

  return path.toLowerCase();
}

/**
 * Precompila cada regla en un RegExp Unicode con límites de palabra
 * compatibles con español (`\p{L}` / `\p{N}`), priorizando frases más largas.
 */
const COMPILED_RULES: readonly CompiledRule[] = AUTO_INTERLINK_RULES.map((rule) => {
  const sortedPhrases = [...rule.phrases].sort((a, b) => b.length - a.length);
  const alternation = sortedPhrases.map(escapeRegExp).join('|');
  const normalizedHref = normalizeInternalPath(rule.href) ?? rule.href.toLowerCase();
  return {
    id: rule.id,
    href: rule.href,
    normalizedHref,
    pattern: new RegExp(`(?<![\\p{L}\\p{N}])(${alternation})(?![\\p{L}\\p{N}])`, 'iu'),
  };
});

/**
 * Extrae y normaliza todos los `href` presentes en etiquetas `<a>` del HTML.
 */
export function extractExistingHrefs(html: string): Set<string> {
  const found = new Set<string>();
  if (!html) return found;

  HTML_TOKEN_RE.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = HTML_TOKEN_RE.exec(html)) !== null) {
    const rawTag = match[0];
    if (!/^<a(?:\s|>|\/)/i.test(rawTag)) continue;
    const hrefMatch = ANCHOR_HREF_RE.exec(rawTag);
    if (!hrefMatch) continue;
    const rawHref = hrefMatch[1] ?? hrefMatch[2] ?? hrefMatch[3] ?? '';
    const normalized = normalizeInternalPath(rawHref);
    if (normalized) {
      found.add(normalized);
    }
  }

  return found;
}

function tokenizeHtml(html: string): HtmlToken[] {
  const tokens: HtmlToken[] = [];
  const forbiddenStack: string[] = [];

  HTML_TOKEN_RE.lastIndex = 0;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = HTML_TOKEN_RE.exec(html)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({
        type: 'text',
        raw: html.slice(lastIndex, match.index),
        allowed: forbiddenStack.length === 0,
      });
    }

    const rawTag = match[0];
    tokens.push({ type: 'tag', raw: rawTag });

    if (!rawTag.startsWith('<!--') && !rawTag.startsWith('<!') && !rawTag.startsWith('<?')) {
      const tagMatch = /^<(\/?)([a-zA-Z][a-zA-Z0-9:-]*)/.exec(rawTag);
      if (tagMatch) {
        const isClosing = tagMatch[1] === '/';
        const tagName = tagMatch[2].toLowerCase();
        const isSelfClosing = rawTag.endsWith('/>');

        if (FORBIDDEN_TAGS.has(tagName)) {
          if (isClosing) {
            const idx = forbiddenStack.lastIndexOf(tagName);
            if (idx !== -1) {
              forbiddenStack.splice(idx);
            }
          } else if (!isSelfClosing) {
            forbiddenStack.push(tagName);
          }
        }
      }
    }

    lastIndex = match.index + rawTag.length;
  }

  if (lastIndex < html.length) {
    tokens.push({
      type: 'text',
      raw: html.slice(lastIndex),
      allowed: forbiddenStack.length === 0,
    });
  }

  return tokens;
}

/**
 * Inyecta enlaces internos contextuales en la primera mención elegible
 * de cada regla dentro del HTML recibido, sin corromper etiquetas ni atributos.
 */
export function injectContextualLinks(
  html: string,
  options: InjectContextualLinksOptions,
): InjectContextualLinksResult {
  const maxLinks = options.maxLinks ?? 4;
  if (!html || maxLinks <= 0) {
    return { html, insertedTargets: [] };
  }

  const blocked = new Set<string>();

  const normalizedCurrent = normalizeInternalPath(options.currentPath);
  if (normalizedCurrent) {
    blocked.add(normalizedCurrent);
  }

  for (const href of extractExistingHrefs(html)) {
    blocked.add(href);
  }

  if (options.usedTargets) {
    for (const target of options.usedTargets) {
      const normalized = normalizeInternalPath(target);
      if (normalized) blocked.add(normalized);
    }
  }

  if (options.excludedTargets) {
    for (const target of options.excludedTargets) {
      const normalized = normalizeInternalPath(target);
      if (normalized) blocked.add(normalized);
    }
  }

  const tokens = tokenizeHtml(html);
  const insertedTargets: string[] = [];

  for (const rule of COMPILED_RULES) {
    if (insertedTargets.length >= maxLinks) break;
    if (blocked.has(rule.normalizedHref)) continue;

    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];
      if (token.type !== 'text' || !token.allowed) continue;

      const match = rule.pattern.exec(token.raw);
      if (!match || match.index === undefined) continue;

      const matchedText = match[1];
      const before = token.raw.slice(0, match.index);
      const after = token.raw.slice(match.index + matchedText.length);

      const replacement: HtmlToken[] = [];
      if (before) {
        replacement.push({ type: 'text', raw: before, allowed: true });
      }
      replacement.push({
        type: 'injected',
        raw: `<a href="${rule.href}" class="auto-interlink" data-interlink="auto">${matchedText}</a>`,
      });
      if (after) {
        replacement.push({ type: 'text', raw: after, allowed: true });
      }

      tokens.splice(i, 1, ...replacement);
      blocked.add(rule.normalizedHref);
      options.usedTargets?.add(rule.normalizedHref);
      insertedTargets.push(rule.href);
      break;
    }
  }

  if (insertedTargets.length === 0) {
    return { html, insertedTargets };
  }

  return {
    html: tokens.map((t) => t.raw).join(''),
    insertedTargets,
  };
}

/**
 * Procesa las secciones de una guía en orden compartiendo `usedTargets` y
 * un inventario global de enlaces existentes en toda la guía.
 */
export function autoInterlinkGuideSections<T extends InterlinkableSection>(
  sections: readonly T[],
  options: AutoInterlinkGuideSectionsOptions,
): AutoInterlinkGuideSectionsResult<T> {
  const maxLinksPerSection = options.maxLinksPerSection ?? 2;
  const maxLinksTotal = options.maxLinksTotal ?? 6;

  const globalExcluded = new Set<string>();
  if (options.excludedTargets) {
    for (const target of options.excludedTargets) {
      const normalized = normalizeInternalPath(target);
      if (normalized) globalExcluded.add(normalized);
    }
  }

  for (const section of sections) {
    for (const href of extractExistingHrefs(section.html)) {
      globalExcluded.add(href);
    }
  }

  const sharedUsedTargets = new Set<string>();
  const insertedTargets: string[] = [];

  const processedSections = sections.map((section) => {
    const remainingTotal = maxLinksTotal - insertedTargets.length;
    if (remainingTotal <= 0 || maxLinksPerSection <= 0) {
      return { ...section };
    }

    const result = injectContextualLinks(section.html, {
      currentPath: options.currentPath,
      maxLinks: Math.min(maxLinksPerSection, remainingTotal),
      usedTargets: sharedUsedTargets,
      excludedTargets: globalExcluded,
    });

    if (result.insertedTargets.length > 0) {
      insertedTargets.push(...result.insertedTargets);
    }

    return {
      ...section,
      html: result.html,
    };
  });

  return {
    sections: processedSections,
    insertedTargets,
  };
}
