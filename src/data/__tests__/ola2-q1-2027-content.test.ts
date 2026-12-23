import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ARTICULOS_Q1_2027_OLA2 } from '../articles-q1-2027-ola2';
import { GUIAS_Q1_2027_OLA2 } from '../guias-q1-2027-ola2';
import { articles, RETIRED_ARTICLE_REDIRECTS } from '../articles';
import { guias } from '../guias';
import { calculators } from '../calculators';
import { RUTAS_PEAJES } from '../peajes-chile';
import { AEROLINEAS } from '@/lib/q1-2027/equipaje-aerolineas';

const FECHA = '2026-12-19';
const MIN_WORDS = 1500;
const MIN_WORDS_GUIA = 2000;

const ARTICLE_CATEGORIES = new Set([
  'laboral',
  'beneficios',
  'familia',
  'hogar',
  'impuestos',
  'vivienda',
  'vehiculos',
  'previsional',
  'educacion',
  'educacion-financiera',
  'empresas',
  'finanzas',
  'pension',
]);
const GUIDE_CATEGORIES = new Set([
  'laboral',
  'tributario',
  'vivienda',
  'vehiculos',
  'previsional',
  'finanzas',
  'familia',
  'educacion',
  'chile2027',
]);

const BROKEN_INTERPOLATION = /\b(?:undefined|NaN|Infinity)\b|\[object Object\]|\$\{/;
const BALANCED_TAGS = ['p', 'ul', 'ol', 'li', 'table', 'thead', 'tbody', 'tr', 'div', 'h2', 'h3', 'strong'];
const SAFE_HREF = /^(?:\/|#|https?:\/\/)/;
const ABSOLUTE_HREF = /^https?:\/\//;

const guideHtml = (slug: string) =>
  GUIAS_Q1_2027_OLA2.find((guia) => guia.slug === slug)!.sections.map((section) => section.html).join('\n');

const pieces = [
  ...GUIAS_Q1_2027_OLA2.map((guia) => ({
    kind: 'guía',
    slug: guia.slug,
    html: guideHtml(guia.slug),
    item: guia,
    minWords: MIN_WORDS_GUIA,
  })),
  ...ARTICULOS_Q1_2027_OLA2.map((article) => ({
    kind: 'blog',
    slug: article.slug,
    html: article.content,
    item: article,
    minWords: MIN_WORDS,
  })),
];

function plainText(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function wordCount(html: string): number {
  return plainText(html).match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu)?.length ?? 0;
}

function visibleStrings(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(visibleStrings);
  if (value && typeof value === 'object') return Object.values(value).flatMap(visibleStrings);
  return [];
}

// Funciona antes y después de cablear los barrels de guias.ts y articles.ts.
const articleSlugs = new Set([...articles, ...ARTICULOS_Q1_2027_OLA2].map((article) => article.slug));
const guideSlugs = new Set([...guias, ...GUIAS_Q1_2027_OLA2].map((guia) => guia.slug));
const calculatorSlugs = new Set(calculators.map((calc) => calc.slug));
const dynamicRoutes: Record<string, Set<string>> = {
  calculadoras: calculatorSlugs,
  blog: articleSlugs,
  guias: guideSlugs,
  'peajes-chile': new Set(RUTAS_PEAJES.map((ruta) => ruta.slug)),
  'equipaje-aerolineas': new Set(AEROLINEAS.map((aerolinea) => aerolinea.slug)),
};

function resolvesInternalHref(href: string): boolean {
  const parts = href.replace(/[?#].*$/, '').split('/').filter(Boolean);
  if (parts.length === 2 && parts[0] in dynamicRoutes) return dynamicRoutes[parts[0]].has(parts[1]);
  return existsSync(path.join(process.cwd(), 'src', 'app', ...parts, 'page.tsx'));
}

describe('Ola 2 Q1 2027: guías y artículos', () => {
  it('exporta 4 guías y 6 artículos con slugs únicos que no chocan con el catálogo', () => {
    expect(GUIAS_Q1_2027_OLA2).toHaveLength(4);
    expect(ARTICULOS_Q1_2027_OLA2).toHaveLength(6);
    for (const guia of GUIAS_Q1_2027_OLA2) {
      expect(guias.filter((other) => other.slug === guia.slug && other !== guia)).toEqual([]);
      expect(GUIAS_Q1_2027_OLA2.filter((other) => other.slug === guia.slug)).toHaveLength(1);
    }
    for (const article of ARTICULOS_Q1_2027_OLA2) {
      // `articles` deriva de articleCatalog vía .map(), así que la identidad de objeto no se
      // preserva: la unicidad se verifica contando apariciones del slug en el catálogo compuesto.
      expect(articles.filter((other) => other.slug === article.slug)).toHaveLength(1);
      expect(ARTICULOS_Q1_2027_OLA2.filter((other) => other.slug === article.slug)).toHaveLength(1);
      expect(article.slug in RETIRED_ARTICLE_REDIRECTS).toBe(false);
    }
  });

  it.each(GUIAS_Q1_2027_OLA2.map((guia) => [guia.slug, guia] as const))(
    'guía %s: categoría, fechas, secciones, fuentes y SEO',
    (_slug, guia) => {
      expect(GUIDE_CATEGORIES.has(guia.category)).toBe(true);
      expect(guia.publishedAt).toBe(FECHA);
      expect(guia.updatedAt).toBe(
        guia.slug === 'afp-y-dicom-chile-2027-consultar-afiliacion-certificados' ? '2026-12-23' : FECHA,
      );
      expect(guia.sections.length).toBeGreaterThanOrEqual(6);
      expect(new Set(guia.sections.map((section) => section.id)).size).toBe(guia.sections.length);
      for (const section of guia.sections) {
        expect(section.title.trim()).not.toBe('');
        expect(section.html.trim()).not.toBe('');
      }
      expect(guia.sources.length).toBeGreaterThanOrEqual(3);
      expect(guia.sources.every((source) => source.label.trim() && source.url.startsWith('https://'))).toBe(true);
      expect(guia.relatedArticles.length).toBeGreaterThan(0);
      expect(guia.relatedArticles.filter((slug) => !articleSlugs.has(slug))).toEqual([]);
      expect(guia.title.length).toBeLessThanOrEqual(60);
      expect(guia.description.length).toBeGreaterThanOrEqual(80);
      expect(guia.description.length).toBeLessThanOrEqual(155);
    },
  );

  it.each(ARTICULOS_Q1_2027_OLA2.map((article) => [article.slug, article] as const))(
    'artículo %s: categoría, fechas, FAQ, fuentes y SEO',
    (_slug, article) => {
      expect(ARTICLE_CATEGORIES.has(article.category)).toBe(true);
      expect(article.date).toBe(FECHA);
      expect(article.updatedAt).toBe(FECHA);
      expect(article.faq?.length ?? 0).toBeGreaterThanOrEqual(4);
      expect(article.faq!.every((item) => item.question.trim() && item.answer.trim())).toBe(true);
      expect(article.sources.length).toBeGreaterThanOrEqual(3);
      expect(article.sources.every((source) => source.label.trim() && source.url.startsWith('https://'))).toBe(true);
      expect(article.relatedGuia && guideSlugs.has(article.relatedGuia)).toBe(true);
      expect((article.seoTitle ?? article.title).length).toBeLessThanOrEqual(60);
      expect(article.description.length).toBeGreaterThanOrEqual(80);
      expect(article.description.length).toBeLessThanOrEqual(155);
    },
  );

  it.each(pieces.map((piece) => [`${piece.kind} ${piece.slug}`, piece] as const))(
    '%s: calculadoras y enlaces internos existen, HTML balanceado y sin interpolaciones rotas',
    (_label, piece) => {
      expect(piece.item.relatedCalculators.length).toBeGreaterThan(0);
      expect(piece.item.relatedCalculators.filter((slug) => !calculatorSlugs.has(slug))).toEqual([]);

      const hrefs = [...piece.html.matchAll(/href="(\/[^"]*)"/g)].map((match) => match[1]);
      expect(hrefs.length).toBeGreaterThan(0);
      expect(hrefs.filter((href) => !resolvesInternalHref(href))).toEqual([]);
      for (const retired of Object.keys(RETIRED_ARTICLE_REDIRECTS)) {
        expect(piece.html).not.toContain(`/blog/${retired}"`);
      }

      for (const tag of BALANCED_TAGS) {
        const open = piece.html.match(new RegExp(`<${tag}(?:\\s[^>]*)?>`, 'g'))?.length ?? 0;
        const close = piece.html.match(new RegExp(`</${tag}>`, 'g'))?.length ?? 0;
        expect({ tag, open }).toEqual({ tag, open: close });
      }

      expect(visibleStrings(piece.item).filter((value) => BROKEN_INTERPOLATION.test(value))).toEqual([]);
      expect(wordCount(piece.html)).toBeGreaterThanOrEqual(piece.minWords);
    },
  );

  it('los artículos enlazan las páginas que exige el brief', () => {
    const requeridos: Record<string, string[]> = {
      'equipaje-de-mano-latam-2027-medidas-peso-bolso': ['/equipaje-aerolineas/latam'],
      'equipaje-de-mano-jetsmart-sky-2027-medidas-precios': ['/equipaje-aerolineas/jetsmart', '/equipaje-aerolineas/sky'],
      'cuanto-valen-puntos-cmr-falabella-millas-latam-2027': ['/finanzas/calculadora-puntos-cmr-latam-pass'],
      'estacionamiento-aeropuerto-santiago-2027-tarifas-alternativas': [
        '/calculadoras/calculadora-estacionamiento-aeropuerto-santiago',
      ],
      'dias-de-vacaciones-legales-progresivas-chile-2027': [
        '/calculadoras/calculadora-vacaciones-proporcionales',
        '/calculadoras/calculadora-feriado-progresivo',
      ],
      'impuesto-verde-autos-nuevos-chile-2027-como-calcular': [
        '/calculadoras/calculadora-impuesto-verde-autos',
        '/permiso-circulacion',
      ],
    };
    for (const [slug, hrefs] of Object.entries(requeridos)) {
      const article = ARTICULOS_Q1_2027_OLA2.find((item) => item.slug === slug);
      expect(article, slug).toBeDefined();
      for (const href of hrefs) expect(article!.content).toContain(`href="${href}"`);
    }
  });

  it.each(pieces.map((piece) => [`${piece.kind} ${piece.slug}`, piece] as const))(
    '%s: todo href es interno, ancla o URL absoluta y ningún texto de enlace es una URL cruda',
    (_label, piece) => {
      const anchors = [...piece.html.matchAll(/<a\s[^>]*?href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].map((match) => ({
        href: match[1],
        text: match[2].replace(/<[^>]+>/g, '').trim(),
      }));
      expect(anchors.length).toBeGreaterThan(0);
      expect(anchors.filter(({ href }) => !SAFE_HREF.test(href)).map(({ href }) => href)).toEqual([]);
      expect(
        anchors.filter(({ href, text }) => !ABSOLUTE_HREF.test(href) && ABSOLUTE_HREF.test(text)).map(({ href }) => href),
      ).toEqual([]);
    },
  );
});
