// ============================================
// Tipos compartidos para calculadoras
// ============================================

/**
 * Unidad explícita de un input numérico.
 *
 * Antes el shell deducía la unidad del label haciendo
 * `label.includes('sueldo')`, `label.includes('UF')`, etc. Era
 * frágil y agregaba 60 keywords hardcoded. Ahora cada input
 * declara su unidad explícitamente.
 */
export type CalculatorInputUnit =
  | 'CLP'
  | 'UF'
  | 'UTM'
  | 'percent'
  | 'years'
  | 'months'
  | 'days'
  | 'kWh'
  | 'count' // cantidad sin unidad (ej. nº de hijos)
  | 'grade' // nota escolar 1,0–7,0 (acepta decimales)
  | 'm2'
  | 'm3';

export interface CalculatorInput {
  id: string;
  label: string;
  type: 'number' | 'text' | 'select' | 'boolean';
  /** Unidad de medida (sólo para inputs numéricos). */
  unit?: CalculatorInputUnit;
  /** Acepta punto decimal al pegar números, además de la coma chilena. */
  allowDotDecimal?: boolean;
  /** Rechaza texto no numérico en vez de convertirlo a cero. */
  rejectInvalidNumber?: boolean;
  placeholder?: string;
  required?: boolean;
  /** Permite cero explícito en un campo numérico requerido, sin aceptar vacío. */
  allowZero?: boolean;
  min?: number;
  max?: number;
  options?: { value: string; label: string }[];
  defaultValue?: string | number | boolean;
  /** Si es false, el valor no viaja en enlaces compartidos. */
  shareable?: boolean;
  /** Tooltip de ayuda contextual para campos complejos */
  tooltip?: string;
  /** El campo solo se muestra cuando otro input tiene este valor. */
  visibleWhen?: { inputId: string; value: string | string[] };
}

/** Nota aclaratoria que se muestra bajo una fila de resultado. */
export interface CalculatorResultNote {
  /** Texto antes del enlace interno. */
  text: string;
  /** Texto enlazado (opcional) y su ruta interna. */
  linkText?: string;
  href?: string;
  /** Texto después del enlace. */
  textAfter?: string;
  /** Fuente oficial citada en la nota. */
  source?: { name: string; url: string };
}

export interface CalculatorResult {
  label: string;
  value: number;
  format: 'CLP' | 'UF' | 'UTM' | 'percentage' | 'days' | 'number' | 'text';
  /** Texto mostrado cuando `format` es 'text' (validadores, códigos, dígitos K). */
  textValue?: string;
  highlight?: boolean;
  /** Señala un cálculo parcial que no se debe guardar en el historial. */
  partial?: boolean;
  /** Aviso sin valor numérico: la tarjeta no muestra cifra ni lo exporta. */
  advisory?: boolean;
  note?: CalculatorResultNote;
  /** Artículo que respalda la línea; se muestra bajo la etiqueta. */
  base?: string;
  /** Id del input que recibe este valor en la calculadora de `postResultLink`. */
  llevaA?: string;
}

/**
 * Monto rápido: un botón que completa varios inputs de una vez
 * (p. ej. «2.500 MXN» o «$1.000.000 → UF»). Solo se muestra en las
 * calculadoras que lo declaran.
 */
export interface CalculatorPreset {
  label: string;
  values: Record<string, string | number | boolean>;
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface CalculatorMethodology {
  summary: string;
  calculationSteps: string[];
  assumptions: string[];
  limitations: string[];
  workedExample?: {
    title: string;
    inputs: string[];
    development: string[];
    result: string;
  };
}

export interface Calculator {
  id: string;
  name: string;
  description: string;
  slug: string;
  category:
    | 'sueldo'
    | 'impuestos'
    | 'beneficios'
    | 'conversiones'
    | 'familia'
    | 'vivienda'
    | 'vehiculos'
    | 'empresas'
    | 'servicios'
    | 'pension'
    | 'educacion'
    | 'hogar';
  inputs: CalculatorInput[];
  icon?: string;
  /** Preguntas frecuentes para SEO y usuarios */
  faq?: FAQItem[];
  /** Keywords para metadata SEO */
  keywords?: string[];
  /** Para destacar calculadoras en la home */
  featured: boolean;
  /** Para organizar por prioridad: 1 (core), 2 (nicho), 3 (complementarias) */
  phase: 1 | 2 | 3;
  /**
   * Título SEO opcional que reemplaza al generado por defecto
   * (`<name> — Calculadora gratuita 2026`) en `<title>` y OG. Útil
   * para subir CTR en calculadoras con tracción real sin alterar
   * el H1 visible. Si se omite, se usa el título generado.
   */
  seoTitle?: string;
  /**
   * Descripción SEO opcional que reemplaza a `description` en meta
   * y OG. Si se omite, se usa `description` (enriquecida si es
   * corta, según la lógica existente en generateMetadata).
   */
  seoDescription?: string;
  /**
   * Marca la calculadora como `noindex, follow` (no indexable pero
   * el link equity fluye). Se usa para excluir calculadoras delgadas
   * del índice de Google durante la revisión de AdSense sin romper
   * la ruta. También se excluyen del sitemap.
   */
  noIndex?: boolean;
  /**
   * Fecha de la última revisión de fórmulas/constantes en formato
   * ISO (YYYY-MM-DD). Se muestra como texto visible al usuario
   * ("Actualizado: julio de 2026") y refuerza la señal E-E-A-T de
   * contenido actualizado. Debe reflejar un review real, no la fecha
   * del deploy.
   */
  lastReviewed?: string;
  /**
   * Fuentes oficiales (SII, DT, BCentral, SPensiones, etc.) que
   * respaldan las fórmulas y constantes usadas en el cálculo. Se
   * muestran como enlaces salientes en la página de la calculadora
   * para reforzar la señal E-E-A-T (YMYL). Máximo 4, priorizar por
   * relevancia al cálculo específico. Las URLs deben apuntar a la
   * sub-página específica cuando exista, no a la home institucional.
   */
  sources?: Array<{
    name: string;
    url: string;
    note?: string;
  }>;
  /**
   * Explicación visible de cómo se obtiene el resultado. Es obligatoria
   * para las calculadoras indexables y debe describir su lógica concreta,
   * supuestos y límites sin presentar la estimación como asesoría.
   */
  methodology?: CalculatorMethodology;
  /** Montos rápidos sobre el formulario (opcional). */
  presets?: CalculatorPreset[];
  /** Rótulo visible del grupo de presets; por defecto «Montos rápidos». */
  presetsLabel?: string;
  /** Enlace de siguiente paso que se muestra bajo el resultado (opcional). */
  postResultLink?: {
    text: string;
    href: string;
    /**
     * Si existe, el enlace siempre está a la vista y lleva los datos escritos
     * a la calculadora de destino. Lista los inputs que solo existen allá, para
     * devolverlos intactos cuando la persona vuelve.
     */
    conserva?: string[];
  };
}
