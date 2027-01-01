import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { runnerImport } from 'vite';

// Auditoría offline y de solo lectura. Ejecuta los route handlers en memoria:
// no inicia servidor, no hace requests y no toca producción ni IndexNow.
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FOCUS = [
  '/calculadoras/calculadora-ipc',
  '/calculadoras/calculadora-credito-consumo',
  '/calculadoras/calculadora-interes-compuesto',
  '/calculadoras/calculadora-deposito-a-plazo',
  '/calculadoras/calculadora-porcentaje',
];
const OTHER_PR = new Set([
  '/calculadoras/calculadora-sueldo-part-time',
  '/calculadoras/calculadora-licencia-medica',
  '/calculadoras/calculadora-sueldo-liquido',
  '/blog/sueldo-minimo-2026-calcular-liquido',
  '/calculadoras/calculadora-uf-clp',
  '/calculadoras/calculadora-utm-clp',
  '/calculadoras/calculadora-iva',
]);

async function loadModule(relativePath) {
  const { module } = await runnerImport(path.join(ROOT, relativePath), {
    configFile: false,
    root: ROOT,
    logLevel: 'error',
    resolve: { alias: { '@': path.join(ROOT, 'src') } },
  });
  return module;
}

function decodeXml(value) {
  return value.replace(
    /&(?:amp|apos|gt|lt|quot);/g,
    (entity) => ({ '&amp;': '&', '&apos;': "'", '&gt;': '>', '&lt;': '<', '&quot;': '"' })[entity],
  );
}

function parseSitemap(xml, source) {
  return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((match) => {
    const block = match[1];
    const loc = block.match(/<loc>([\s\S]*?)<\/loc>/)?.[1];
    if (!loc) throw new Error(`URL sin loc en ${source}`);
    return {
      source,
      url: decodeXml(loc),
      lastmod: block.match(/<lastmod>([\s\S]*?)<\/lastmod>/)?.[1],
    };
  });
}

function pathOf(url) {
  const parsed = new URL(url);
  return parsed.pathname.replace(/\/$/, '') || '/';
}

const [
  { calculators },
  { articles, RETIRED_ARTICLE_REDIRECTS },
  { guias },
  { seoOverrides },
  { UTILIDADES_PATHS },
  { ANIMALES_CHINOS },
  { MESES_ZODIACO },
  { BONOS_PAD },
  { BANCOS_DAP },
  { RUTAS_PEAJES },
  { SEMANAS_EMBARAZO },
  { COMUNAS_POSTALES },
  { PLANTAS_REVISION_TECNICA },
  { CONVERSION_PAIRS, CURATED_CONVERSIONS },
  { UNIVERSIDADES_PAES },
  { FONDOS_CONCURSABLES_2027 },
  { BECAS_ESTADO_2027 },
] = await Promise.all([
  loadModule('src/data/calculators.ts'),
  loadModule('src/data/articles.ts'),
  loadModule('src/data/guias.ts'),
  loadModule('src/data/seo-overrides.ts'),
  loadModule('src/app/sitemap-utilidades.xml/paths.ts'),
  loadModule('src/lib/astrologia/horoscopo-chino.ts'),
  loadModule('src/lib/astrologia/zodiaco.ts'),
  loadModule('src/data/bonos-pad-fonasa.ts'),
  loadModule('src/data/bancos-dap.ts'),
  loadModule('src/data/peajes-chile.ts'),
  loadModule('src/data/semanas-embarazo.ts'),
  loadModule('src/data/codigos-postales-chile.ts'),
  loadModule('src/data/plantas-revision-tecnica.ts'),
  loadModule('src/lib/conversions/units.ts'),
  loadModule('src/data/puntajes-corte-demre.ts'),
  loadModule('src/data/fondos-concursables-2027.ts'),
  loadModule('src/data/becas-estado-2027.ts'),
]);
const sitemapFiles = [
  'src/app/sitemap-pages.xml/route.ts',
  'src/app/sitemap-calculadoras.xml/route.ts',
  'src/app/sitemap-blog.xml/route.ts',
  'src/app/sitemap-guias.xml/route.ts',
  'src/app/sitemap-utilidades.xml/route.ts',
  'src/app/sitemap-territorio.xml/route.ts',
  'src/app/sitemap-conversores.xml/route.ts',
  'src/app/sitemap-masas.xml/route.ts',
  'src/app/sitemap-salud-tramites.xml/route.ts',
  'src/app/sitemap-estado-2027.xml/route.ts',
];
const entries = [];
for (const file of sitemapFiles) {
  const { GET } = await loadModule(file);
  const response = await GET();
  if (response.status !== 200) throw new Error(`${file}: HTTP ${response.status}`);
  entries.push(...parseSitemap(await response.text(), file));
}

const failures = [];
const warnings = [];
const counts = new Map();
for (const entry of entries) counts.set(entry.url, (counts.get(entry.url) ?? 0) + 1);
const duplicates = [...counts].filter(([, count]) => count > 1).map(([url]) => url);
if (duplicates.length) failures.push(`URLs duplicadas: ${duplicates.join(', ')}`);
const paths = new Set(entries.map((entry) => pathOf(entry.url)));
for (const focus of FOCUS) {
  if (!paths.has(focus)) failures.push(`URL foco ausente: ${focus}`);
}

const indexableCalculators = calculators.filter((calculator) => !calculator.noIndex);
const expectedCalculatorPaths = indexableCalculators.map(
  (calculator) => `/calculadoras/${calculator.slug}`,
);
const expectedBlogPaths = articles.map((article) => `/blog/${article.slug}`);
const expectedGuiaPaths = guias.map((guia) => `/guias/${guia.slug}`);
const categories = new Set(indexableCalculators.map((calculator) => calculator.category));
const expectedPagePaths = [
  '/',
  '/calculadoras',
  '/categoria',
  '/blog',
  '/guias',
  '/faq',
  '/dolares-a-pesos-chilenos',
  '/calculadora-cientifica',
  '/cesantia',
  '/widget',
  '/api-publica',
  '/acerca-de',
  '/metodologia',
  '/prensa',
  '/cookies',
  ...[...categories].map((category) => `/categoria/${category}`),
];
const expectedTerritorioConversoresPaths = [
  '/codigo-postal',
  ...COMUNAS_POSTALES.map(({ slug }) => `/codigo-postal/${slug}`),
  '/revision-tecnica',
  ...PLANTAS_REVISION_TECNICA.map(({ slug }) => `/revision-tecnica/${slug}`),
  '/conversor',
  ...CONVERSION_PAIRS.map(({ slug }) => `/conversor/${slug}`),
  ...CURATED_CONVERSIONS.map(({ par, valor }) => `/conversor/${par}/${valor}`),
  '/puntajes-de-corte',
  ...UNIVERSIDADES_PAES.map(({ slug }) => `/puntajes-de-corte/${slug}`),
  '/educacion/beca-baes',
  '/educacion/arancel-referencia',
];
const expectedMasasPaths = [
  '/ultimo-sismo-en-chile',
  '/astrologia',
  '/astrologia/carta-astral',
  '/astrologia/calculadora-ascendente',
  '/astrologia/numerologia',
  ...MESES_ZODIACO.map((mes) => `/astrologia/signo-zodiacal/${mes}`),
  ...ANIMALES_CHINOS.map(({ slug }) => `/astrologia/horoscopo-chino/${slug}`),
  '/loterias',
  '/loterias/loto',
  '/loterias/kino',
  '/loterias/probabilidades-impuesto-premios',
];
const expectedSaludTramitesPaths = [
  '/bono-pad',
  '/deposito-a-plazo',
  '/peajes-chile',
  '/pase-tardio-tag',
  '/restriccion-vehicular-santiago',
  '/ley-karin-chile',
  '/salud',
  '/salud/calculadora-embarazo',
  '/salud/calculadora-fecha-parto',
  '/salud/calculadora-dias-fertiles',
  '/salud/calculadora-deficit-calorico',
  '/salud/calculadora-calorias-macros',
  '/salud/calculadora-peso-ideal',
  '/salud/calculadora-ciclos-sueno',
  '/salud/calculadora-alcoholemia-chile',
  '/salud/edad-perro-gato',
  '/tramites',
  '/tramites/simulador-tramo-rsh',
  '/tramites/bono-logro-escolar',
  '/tramites/bono-control-nino-sano',
  '/tramites/subsidio-ds1-ds19',
  '/finanzas',
  '/finanzas/global-complementario',
  '/finanzas/comisiones-mercadolibre',
  '/finanzas/comisiones-transbank',
  '/finanzas/comisiones-paypal-chile',
  '/finanzas/impuesto-aduana-chile',
  '/movilidad',
  '/movilidad/tarifa-metro-bip',
  '/equipaje-aerolineas',
  '/equipaje-aerolineas/latam',
  '/equipaje-aerolineas/jetsmart',
  '/equipaje-aerolineas/sky',
  '/equipaje-aerolineas/iberia',
  '/equipaje-aerolineas/copa',
  '/finanzas/calculadora-puntos-cmr-latam-pass',
  '/utiles-escolares-2027',
  '/salud/arancel-fonasa-isapres-2027',
  '/licencia-de-conducir-2027',
  ...BONOS_PAD.map(({ slug }) => `/bono-pad/${slug}`),
  ...BANCOS_DAP.map(({ slug }) => `/deposito-a-plazo/${slug}`),
  ...RUTAS_PEAJES.map(({ slug }) => `/peajes-chile/${slug}`),
  ...SEMANAS_EMBARAZO.map(({ semana }) => `/salud/semanas-de-embarazo/${semana}`),
];
const expectedEstado2027Paths = [
  '/bonos-2027',
  '/bonos-2027/subsidio-electrico-2027',
  '/bonos-2027/bono-marzo-2027',
  '/bonos-2027/pgu-2027',
  '/bonos-2027/bono-apoyo-ninez-2027',
  '/bonos-2027/apoyo-contratacion-2027',
  '/reajuste-sector-publico-2027',
  '/cuentas-de-luz-enero-2027',
  '/sala-cuna-universal-2027',
  '/fondos-concursables',
  ...FONDOS_CONCURSABLES_2027.map(({ slug }) => `/fondos-concursables/${slug}`),
  '/becas-2027',
  ...BECAS_ESTADO_2027.map(({ slug }) => `/becas-2027/${slug}`),
  '/sence',
  '/sence/franquicia-tributaria',
  '/empleo-chile',
  '/empleo-chile/escala-unica-sueldos',
  '/empleo-chile/cursos-sence-gratis',
  '/conaf',
  '/conaf/parques-nacionales',
  '/conaf/brigadistas',
];
const expected = new Set([
  ...expectedPagePaths,
  ...expectedCalculatorPaths,
  ...expectedBlogPaths,
  ...expectedGuiaPaths,
  ...UTILIDADES_PATHS,
  ...expectedTerritorioConversoresPaths,
  ...expectedMasasPaths,
  ...expectedSaludTramitesPaths,
  ...expectedEstado2027Paths,
]);
const missing = [...expected].filter((url) => !paths.has(url));
const unexpected = [...paths].filter((url) => !expected.has(url));
if (missing.length) failures.push(`URLs ausentes: ${missing.join(', ')}`);
if (unexpected.length) failures.push(`URLs sobrantes: ${unexpected.join(', ')}`);

for (const calculator of calculators.filter((item) => item.noIndex)) {
  const url = `/calculadoras/${calculator.slug}`;
  if (paths.has(url)) failures.push(`noIndex incluido en sitemap: ${url}`);
}
for (const slug of Object.keys(RETIRED_ARTICLE_REDIRECTS)) {
  if (paths.has(`/blog/${slug}`)) failures.push(`Artículo retirado en sitemap: ${slug}`);
}
for (const [type, collection] of [
  ['calculadora', calculators],
  ['artículo', articles],
  ['guía', guias],
]) {
  const slugs = collection.map((item) => item.slug);
  const repeated = slugs.filter((slug, index) => slugs.indexOf(slug) !== index);
  if (repeated.length)
    failures.push(`Slugs duplicados de ${type}: ${[...new Set(repeated)].join(', ')}`);
}

const tomorrow = new Date();
tomorrow.setUTCHours(23, 59, 59, 999);
for (const entry of entries) {
  if (!entry.lastmod) continue;
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(entry.lastmod)) {
    failures.push(`lastmod no ISO: ${entry.url} = ${entry.lastmod}`);
    continue;
  }
  const date = new Date(entry.lastmod);
  if (Number.isNaN(date.getTime())) failures.push(`lastmod inválido: ${entry.url}`);
  else if (date > tomorrow) failures.push(`lastmod futuro: ${entry.url} = ${entry.lastmod}`);
  if (entry.lastmod === '2026-05-16T00:00:00.000Z') {
    warnings.push(`Posible fallback genérico: ${entry.url}`);
  }
}

const titleRows = [];
for (const calculator of indexableCalculators) {
  const generated = /20\d{2}/.test(calculator.name)
    ? `${calculator.name} — Calculadora gratuita`
    : `${calculator.name} — Calculadora gratuita 2026`;
  const clean = seoOverrides[calculator.slug]?.seoTitle ?? calculator.seoTitle ?? generated;
  const url = `/calculadoras/${calculator.slug}`;
  const title = calculator.slug === 'calculadora-uf-clp' ? clean : `${clean} | CalculaChile`;
  titleRows.push({ url, title });
  const description =
    seoOverrides[calculator.slug]?.seoDescription ??
    calculator.seoDescription ??
    calculator.description;
  if (!description?.trim()) failures.push(`Descripción vacía: ${url}`);
}
for (const [prefix, collection] of [
  ['/blog', articles],
  ['/guias', guias],
]) {
  for (const item of collection) {
    const url = `${prefix}/${item.slug}`;
    const clean = seoOverrides[item.slug]?.seoTitle ?? item.seoTitle ?? item.title;
    titleRows.push({ url, title: `${clean} | CalculaChile` });
    const description =
      seoOverrides[item.slug]?.seoDescription ?? item.seoDescription ?? item.description;
    if (!description?.trim()) failures.push(`Descripción vacía: ${url}`);
  }
}
const longTitles = titleRows.filter(({ title }) => title.length > 60);
for (const { url, title } of longTitles) {
  if (!OTHER_PR.has(url)) warnings.push(`Title >60 (${title.length}): ${url}`);
}

const { getRelatedCalculators } = await loadModule('src/lib/seo/related-calculators.ts');
for (const focus of FOCUS) {
  const slug = focus.split('/').at(-1);
  const incoming = calculators.filter((calculator) =>
    getRelatedCalculators(calculator, calculators).some((related) => related.slug === slug),
  );
  if (incoming.length === 0) warnings.push(`Sin enlaces relacionados entrantes: ${focus}`);
  else console.log(`Relacionados entrantes ${focus}: ${incoming.length} (explícitos o fallback)`);
}

const catalogSource = fs.readFileSync(path.join(ROOT, 'src/app/calculadoras/page.tsx'), 'utf8');
for (const marker of [
  'id="como-elegir-calculadora"',
  'href="/metodologia"',
  'href="/guias/sueldo-liquido-chile"',
]) {
  if (!catalogSource.includes(marker))
    failures.push(`/calculadoras sin contenido único requerido: ${marker}`);
}
for (const marker of ['<CalculatorsCatalog groups={groups} />', 'aria-label="Migas de pan"']) {
  if (!catalogSource.includes(marker))
    failures.push(`/calculadoras perdió estructura requerida: ${marker}`);
}

console.log(
  `Sitemaps: ${sitemapFiles.length} | URLs únicas: ${paths.size} | URLs foco: ${FOCUS.length}`,
);
console.log(`Modo: offline, solo lectura; sin renderizado, red ni IndexNow.`);
for (const warning of warnings) console.warn(`WARN ${warning}`);
for (const failure of failures) console.error(`FAIL ${failure}`);
console.log(
  `Resumen: ${failures.length} fallos, ${warnings.length} advertencias, ${longTitles.length} titles estáticos >60 (${longTitles.filter((row) => OTHER_PR.has(row.url)).length} excluidos de otra PR; variantes dinámicas no medidas).`,
);
if (failures.length) process.exitCode = 1;
else console.log('Auditoría SEO técnica: OK');
