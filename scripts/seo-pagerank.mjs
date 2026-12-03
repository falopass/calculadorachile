#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { runnerImport } from 'vite';

// Suite Mini-DinoRANK — Script 1: PageRank Interno real de CalculaChile.
// Offline y de solo lectura: carga el catálogo y helpers TS vía Vite runnerImport.
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const HOME_POPULAR_SLUGS = [
  'calculadora-iva',
  'calculadora-patente-comercial',
  'calculadora-credito-cae',
  'calculadora-sueldo-liquido',
  'calculadora-vacaciones-proporcionales',
  'calculadora-permiso-circulacion',
  'calculadora-multas-transito',
  'calculadora-finiquito',
  'calculadora-imc',
  'calculadora-fechas',
  'calculadora-horas',
  'calculadora-descuentos',
];

const HOME_EXTRA_LINKS = [
  '/calculadoras',
  '/categoria',
  '/blog',
  '/guias',
  '/widget',
  '/api-publica',
  '/mes',
  '/cesantia',
  '/dolares-a-pesos-chilenos',
  '/calculadora-cientifica',
  '/proximo-feriado',
  '/euro-hoy',
  '/ipc-del-mes',
  '/tasa-de-politica-monetaria-hoy',
  '/tasa-maxima-convencional',
  '/precio-del-cobre-hoy',
  '/valor-bencina-hoy',
  '/ultimo-sismo-en-chile',
  '/acerca-de',
  '/metodologia',
  '/prensa',
  '/cookies',
  '/calculadoras/calculadora-notas-con-porcentajes',
  '/calculadoras/calculadora-cuotas-tarjeta-credito',
  '/calculadoras/calculadora-transferencia-auto-usado',
  '/calculadoras/calculadora-costo-mensual-auto',
  '/calculadoras/calculadora-costo-viaje',
  '/calculadoras/calculadora-costo-tag',
  '/calculadoras/calculadora-arrendar-vs-comprar',
  '/calculadoras/calculadora-compras-internacionales',
  '/calculadoras/calculadora-nota-para-aprobar',
  '/calculadoras/calculadora-asado-chileno',
  '/calculadoras/calculadora-dividir-cuenta',
  '/calculadoras/calculadora-seguro-cesantia',
  '/guias/como-pagar-cotizaciones-previred',
  '/guias/como-crear-empresa-en-un-dia',
  '/guias/como-vender-al-estado-mercado-publico',
  '/blog/como-cobrar-seguro-cesantia-afc-2026',
];

const MONEY_PAGES = [
  '/calculadoras/calculadora-sueldo-liquido',
  '/calculadoras/calculadora-sueldo-part-time',
  '/calculadoras/calculadora-licencia-medica',
  '/calculadoras/calculadora-finiquito',
  '/calculadoras/calculadora-seguro-cesantia',
  '/calculadoras/calculadora-iva',
  '/calculadoras/calculadora-boleta-honorarios',
  '/calculadoras/calculadora-credito-cae',
  '/calculadoras/calculadora-patente-comercial',
  '/calculadoras/calculadora-permiso-circulacion',
  '/calculadoras/calculadora-uf-clp',
  '/calculadoras/calculadora-utm-clp',
  '/calculadoras/calculadora-contribuciones',
  '/calculadoras/calculadora-credito-hipotecario',
  '/calculadoras/calculadora-soap-2027',
  '/calculadoras/calculadora-bono-mujer-trabajadora',
];

function parseArgs(argv) {
  let jsonOut = null;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--json' && argv[i + 1]) {
      jsonOut = argv[i + 1];
      i += 1;
    } else if (argv[i].startsWith('--json=')) {
      jsonOut = argv[i].slice('--json='.length);
    }
  }
  return { jsonOut };
}

async function loadModule(relativePath) {
  const { module } = await runnerImport(path.join(ROOT, relativePath), {
    configFile: false,
    root: ROOT,
    logLevel: 'error',
    resolve: { alias: { '@': path.join(ROOT, 'src') } },
  });
  return module;
}

function extractQuickAnswerInternalLinks(qa, extractInternalHrefs, normalizeInternalPath) {
  if (!qa) return [];
  const targets = new Set();

  const addHref = (href) => {
    if (!href) return;
    const norm = normalizeInternalPath(href);
    if (norm) targets.add(norm);
  };

  const addHtml = (str) => {
    if (!str) return;
    for (const h of extractInternalHrefs(str)) targets.add(h);
  };

  addHtml(qa.lead);
  if (Array.isArray(qa.leadParts)) {
    for (const part of qa.leadParts) {
      if (typeof part === 'string') addHtml(part);
      else if (part && typeof part.href === 'string') addHref(part.href);
    }
  }
  if (Array.isArray(qa.shortAnswers)) {
    for (const sa of qa.shortAnswers) {
      addHtml(sa.answer);
      for (const src of sa.sources ?? []) addHref(src.href);
    }
  }
  if (qa.topTable) {
    for (const l of qa.topTable.links ?? []) addHref(l.href);
    for (const src of qa.topTable.sources ?? []) addHref(src.href);
  }
  if (qa.example) {
    for (const src of qa.example.sources ?? []) addHref(src.href);
  }

  return Array.from(targets);
}

function resolveAutoInterlinker(mod) {
  if (!mod) return null;
  if (typeof mod.injectContextualLinks === 'function') {
    return {
      name: 'injectContextualLinks',
      applyArticle: (html, currentPath) => {
        const res = mod.injectContextualLinks(html, { currentPath });
        return typeof res === 'string' ? res : (res?.html ?? html);
      },
      applyGuideSections: (sections, currentPath) => {
        if (typeof mod.autoInterlinkGuideSections === 'function') {
          const res = mod.autoInterlinkGuideSections(sections, { currentPath });
          return res?.sections ?? sections;
        }
        return sections.map((s) => ({
          ...s,
          html: mod.injectContextualLinks(s.html, { currentPath })?.html ?? s.html,
        }));
      },
    };
  }
  const candidateNames = [
    'autoInterlinkHtml',
    'applyAutoInterlinks',
    'injectAutoInterlinks',
    'autoLinkHtml',
    'autoInterlink',
    'default',
  ];
  for (const name of candidateNames) {
    if (typeof mod[name] === 'function') {
      const applyGeneric = (html, currentPath) => {
        try {
          const out = mod[name](html, { currentPath });
          if (typeof out === 'string') return out;
          if (out && typeof out.html === 'string') return out.html;
        } catch {
          try {
            const out = mod[name](html, currentPath);
            if (typeof out === 'string') return out;
            if (out && typeof out.html === 'string') return out.html;
          } catch {
            return html;
          }
        }
        return html;
      };
      return {
        name,
        applyArticle: applyGeneric,
        applyGuideSections: (sections, currentPath) =>
          sections.map((s) => ({ ...s, html: applyGeneric(s.html, currentPath) })),
      };
    }
  }
  return null;
}

function buildGraph({
  calculators,
  articles,
  guias,
  mesesDisponibles,
  getMesData,
  getQuickAnswer,
  getRelatedCalculators,
  getCategoryClusterLinks,
  getGuiaForCalculator,
  UF,
  UTM,
  extractInternalHrefs,
  normalizeInternalPath,
  autoInterlinker = null,
}) {
  const indexableCalculators = calculators.filter((c) => !c.noIndex);
  const categories = Array.from(new Set(indexableCalculators.map((c) => c.category)));
  const calcById = new Map(calculators.map((c) => [c.id, c]));

  const nodes = new Set([
    '/',
    ...HOME_EXTRA_LINKS,
    ...categories.map((cat) => `/categoria/${cat}`),
    ...calculators.map((c) => `/calculadoras/${c.slug}`),
    ...articles.map((a) => `/blog/${a.slug}`),
    ...guias.map((g) => `/guias/${g.slug}`),
    ...mesesDisponibles.map((m) => `/mes/${m.slug}`),
  ]);

  const edges = [];
  const addEdge = (from, rawTo) => {
    const to = normalizeInternalPath(rawTo);
    if (!to || from === to) return;
    if (!nodes.has(to)) return;
    edges.push({ from, to });
  };

  // 1. Home `/` -> categorías, calculadoras destacadas/populares, guías, blog, hubs
  for (const link of HOME_EXTRA_LINKS) addEdge('/', link);
  for (const cat of categories) addEdge('/', `/categoria/${cat}`);
  for (const slug of HOME_POPULAR_SLUGS) addEdge('/', `/calculadoras/${slug}`);
  for (const calc of indexableCalculators) {
    if (calc.featured) addEdge('/', `/calculadoras/${calc.slug}`);
  }

  // 2. Hubs estructurales
  for (const cat of categories) {
    addEdge('/calculadoras', `/categoria/${cat}`);
    addEdge('/categoria', `/categoria/${cat}`);
  }
  addEdge('/calculadoras', '/metodologia');
  addEdge('/calculadoras', '/guias/sueldo-liquido-chile');
  for (const calc of indexableCalculators) {
    addEdge('/calculadoras', `/calculadoras/${calc.slug}`);
    addEdge(`/categoria/${calc.category}`, `/calculadoras/${calc.slug}`);
  }
  for (const cat of categories) {
    addEdge(`/categoria/${cat}`, '/calculadoras');
  }
  for (const art of articles) addEdge('/blog', `/blog/${art.slug}`);
  for (const guia of guias) addEdge('/guias', `/guias/${guia.slug}`);

  // Hub /cesantia
  for (const dest of [
    '/calculadoras/calculadora-finiquito',
    '/calculadoras/calculadora-seguro-cesantia',
    '/calculadoras/calculadora-indemnizacion-anos-servicio',
    '/calculadoras/calculadora-vacaciones-proporcionales',
    '/blog/seguro-cesantia-finiquito-2026-afc',
    '/blog/como-cobrar-seguro-cesantia-afc-2026',
    '/blog/checklist-despues-despido-chile-2026',
    '/guias/finiquito-laboral-chile',
  ]) {
    addEdge('/cesantia', dest);
  }

  // Hub /mes y cada /mes/<slug>
  for (const mesRef of mesesDisponibles) {
    const mesPath = `/mes/${mesRef.slug}`;
    addEdge('/mes', mesPath);
    addEdge(mesPath, '/mes');
    addEdge(mesPath, '/calculadoras/calculadora-uf-clp');
    addEdge(mesPath, '/calculadoras/calculadora-utm-clp');
    try {
      const data = getMesData(mesRef);
      for (const venc of data.vencimientos ?? []) {
        for (const calcSlug of venc.calculadoras ?? []) {
          addEdge(mesPath, `/calculadoras/${calcSlug}`);
        }
        for (const artSlug of venc.articulos ?? []) {
          addEdge(mesPath, `/blog/${artSlug}`);
        }
      }
    } catch {
      // Fallback silencioso si un mes no tiene datos extendidos
    }
  }

  // 3. Calculadoras -> related, category clusters, guia, quick-answers
  const qaCtx = { uf: UF.valor, utm: UTM.valor, utmFresca: null };
  for (const calc of calculators) {
    const from = `/calculadoras/${calc.slug}`;
    addEdge(from, `/categoria/${calc.category}`);

    for (const rel of getRelatedCalculators(calc, calculators)) {
      addEdge(from, `/calculadoras/${rel.slug}`);
    }
    for (const clusterLink of getCategoryClusterLinks(calc)) {
      addEdge(from, clusterLink.href);
    }
    const guia = getGuiaForCalculator(calc);
    if (guia) addEdge(from, `/guias/${guia.slug}`);

    const qa = getQuickAnswer(calc.id, qaCtx);
    for (const href of extractQuickAnswerInternalLinks(
      qa,
      extractInternalHrefs,
      normalizeInternalPath,
    )) {
      addEdge(from, href);
    }
  }

  // 4. Blog -> relatedCalculators, relatedGuia, relatedArticles (misma categoría, top 3), links en content
  for (const article of articles) {
    const from = `/blog/${article.slug}`;
    addEdge(from, '/blog');

    for (const calcSlug of article.relatedCalculators ?? []) {
      addEdge(from, `/calculadoras/${calcSlug}`);
    }
    if (article.embedCalculatorId) {
      const embedded = calcById.get(article.embedCalculatorId);
      if (embedded) addEdge(from, `/calculadoras/${embedded.slug}`);
    }
    if (article.relatedGuia) {
      addEdge(from, `/guias/${article.relatedGuia}`);
    }

    const sameCategory = articles
      .filter((other) => other.category === article.category && other.slug !== article.slug)
      .slice(0, 3);
    for (const relArt of sameCategory) {
      addEdge(from, `/blog/${relArt.slug}`);
    }

    const html = autoInterlinker
      ? autoInterlinker.applyArticle(article.content, from)
      : article.content;
    for (const href of extractInternalHrefs(html)) {
      addEdge(from, href);
    }
  }

  // 5. Guías -> relatedCalculators, relatedArticles, links en section.html
  for (const guia of guias) {
    const from = `/guias/${guia.slug}`;
    addEdge(from, '/guias');

    for (const calcSlug of guia.relatedCalculators ?? []) {
      addEdge(from, `/calculadoras/${calcSlug}`);
    }
    if (guia.embedCalculatorId) {
      const embedded = calcById.get(guia.embedCalculatorId);
      if (embedded) addEdge(from, `/calculadoras/${embedded.slug}`);
    }
    for (const artSlug of guia.relatedArticles ?? []) {
      addEdge(from, `/blog/${artSlug}`);
    }

    const sections = autoInterlinker
      ? autoInterlinker.applyGuideSections(guia.sections ?? [], from)
      : (guia.sections ?? []);
    for (const section of sections) {
      for (const href of extractInternalHrefs(section.html)) {
        addEdge(from, href);
      }
    }
  }

  return { nodes: Array.from(nodes), edges };
}

function padRight(str, len) {
  const s = String(str);
  return s.length >= len ? s.slice(0, len) : s + ' '.repeat(len - s.length);
}

function padLeft(str, len) {
  const s = String(str);
  return s.length >= len ? s : ' '.repeat(len - s.length) + s;
}

function printNodeTable(title, rows) {
  console.log(`\n${title}`);
  console.log('-'.repeat(92));
  console.log(
    `${padLeft('#', 3)}  ${padLeft('Score', 6)}  ${padLeft('Raw PR', 9)}  ${padLeft('In', 4)}  ${padLeft('Out', 4)}  URL`,
  );
  console.log('-'.repeat(92));
  rows.forEach((row, idx) => {
    console.log(
      `${padLeft(idx + 1, 3)}  ${padLeft(row.score.toFixed(2), 6)}  ${padLeft(row.rawScore.toFixed(6), 9)}  ${padLeft(row.inDegree, 4)}  ${padLeft(row.outDegree, 4)}  ${row.url}`,
    );
  });
}

const { jsonOut } = parseArgs(process.argv.slice(2));

const [
  { calculators },
  { articles },
  { guias },
  { getQuickAnswer },
  { getRelatedCalculators },
  { getCategoryClusterLinks },
  { getGuiaForCalculator },
  { mesesDisponibles, getMesData },
  { UF, UTM },
  { computeInternalPageRank, extractInternalHrefs, normalizeInternalPath },
] = await Promise.all([
  loadModule('src/data/calculators.ts'),
  loadModule('src/data/articles.ts'),
  loadModule('src/data/guias.ts'),
  loadModule('src/data/calculator-quick-answers.ts'),
  loadModule('src/lib/seo/related-calculators.ts'),
  loadModule('src/lib/seo/category-clusters.ts'),
  loadModule('src/lib/seo/calculator-guia-map.ts'),
  loadModule('src/lib/meses.ts'),
  loadModule('src/lib/values/constants.ts'),
  loadModule('src/lib/seo/intelligence-core.ts'),
]);

const autoInterlinkFile = path.join(ROOT, 'src/lib/seo/auto-interlink.ts');
let autoInterlinker = null;
if (fs.existsSync(autoInterlinkFile)) {
  const mod = await loadModule('src/lib/seo/auto-interlink.ts');
  autoInterlinker = resolveAutoInterlinker(mod);
}

const sharedDeps = {
  calculators,
  articles,
  guias,
  mesesDisponibles,
  getMesData,
  getQuickAnswer,
  getRelatedCalculators,
  getCategoryClusterLinks,
  getGuiaForCalculator,
  UF,
  UTM,
  extractInternalHrefs,
  normalizeInternalPath,
};

const baseGraph = buildGraph({ ...sharedDeps, autoInterlinker: null });
const baseResult = computeInternalPageRank(baseGraph.nodes, baseGraph.edges);

let withAutoResult = null;
let autoDeltaRows = null;
if (autoInterlinker) {
  const autoGraph = buildGraph({ ...sharedDeps, autoInterlinker });
  withAutoResult = computeInternalPageRank(autoGraph.nodes, autoGraph.edges);
  autoDeltaRows = MONEY_PAGES.filter((url) => baseResult.byUrl[url] && withAutoResult.byUrl[url])
    .map((url) => {
      const before = baseResult.byUrl[url];
      const after = withAutoResult.byUrl[url];
      return {
        url,
        inBefore: before.inDegree,
        inAfter: after.inDegree,
        inDelta: after.inDegree - before.inDegree,
        scoreBefore: before.score,
        scoreAfter: after.score,
        scoreDelta: Number((after.score - before.score).toFixed(2)),
      };
    })
    .sort((a, b) => b.inDelta - a.inDelta || b.scoreDelta - a.scoreDelta);
}

const activeResult = withAutoResult ?? baseResult;
const indexableCalcSet = new Set(
  calculators.filter((c) => !c.noIndex).map((c) => `/calculadoras/${c.slug}`),
);

const top15 = activeResult.nodes.slice(0, 15);
const bottom20Calculators = activeResult.nodes
  .filter((n) => indexableCalcSet.has(n.url))
  .slice(-20)
  .reverse();

const orphansExclHome = activeResult.nodes.filter(
  (n) => n.isOrphan && n.url !== '/',
);

console.log('=== CalculaChile — Auditoría de PageRank Interno (Mini-DinoRANK) ===');
console.log(
  `Nodos: ${activeResult.totalNodes} | Aristas únicas: ${activeResult.totalEdges} | Iteraciones: ${activeResult.iterations} (converged=${activeResult.converged}, delta=${activeResult.delta.toExponential(2)})`,
);
console.log(
  `Dangling nodes (out=0): ${activeResult.danglingNodes.length} | Huérfanas (in<=2, sin /): ${orphansExclHome.length} | Auto-interlink: ${autoInterlinker ? `ACTIVO (${autoInterlinker.name})` : 'no detectado (modo base)'}`,
);

printNodeTable('TOP 15 — Mayor PageRank Interno', top15);
printNodeTable(
  'BOTTOM 20 — Calculadoras indexables con menor PageRank (oportunidades de enlazado)',
  bottom20Calculators,
);

console.log(`\nHUÉRFANAS O SUB-ENLAZADAS (inDegree <= 2, excl. /): ${orphansExclHome.length}`);
if (orphansExclHome.length > 0) {
  orphansExclHome.slice(0, 25).forEach((n) => {
    console.log(`  - [in=${n.inDegree}, out=${n.outDegree}, score=${n.score.toFixed(2)}] ${n.url}`);
  });
  if (orphansExclHome.length > 25) {
    console.log(`  ... y ${orphansExclHome.length - 25} más (usa --json <ruta> para ver todas).`);
  }
}

if (autoDeltaRows) {
  console.log('\nDELTA AUTO-INTERLINKING — Páginas dinero (SIN vs CON auto-interlink.ts)');
  console.log('-'.repeat(92));
  console.log(
    `${padRight('URL', 50)}  ${padLeft('In SIN', 6)}  ${padLeft('In CON', 6)}  ${padLeft('Delta', 6)}  ${padLeft('PR Δ', 7)}`,
  );
  console.log('-'.repeat(92));
  for (const row of autoDeltaRows) {
    const signIn = row.inDelta >= 0 ? `+${row.inDelta}` : String(row.inDelta);
    const signPr = row.scoreDelta >= 0 ? `+${row.scoreDelta.toFixed(2)}` : row.scoreDelta.toFixed(2);
    console.log(
      `${padRight(row.url, 50)}  ${padLeft(row.inBefore, 6)}  ${padLeft(row.inAfter, 6)}  ${padLeft(signIn, 6)}  ${padLeft(signPr, 7)}`,
    );
  }
}

if (jsonOut) {
  const outPath = path.resolve(process.cwd(), jsonOut);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const payload = {
    generatedAt: new Date().toISOString(),
    autoInterlinkActive: Boolean(autoInterlinker),
    summary: {
      totalNodes: activeResult.totalNodes,
      totalEdges: activeResult.totalEdges,
      iterations: activeResult.iterations,
      converged: activeResult.converged,
      delta: activeResult.delta,
      danglingCount: activeResult.danglingNodes.length,
      orphanCountExclHome: orphansExclHome.length,
    },
    top15,
    bottom20Calculators,
    orphans: orphansExclHome,
    ...(autoDeltaRows ? { autoInterlinkDelta: autoDeltaRows } : {}),
    nodes: activeResult.nodes,
  };
  fs.writeFileSync(outPath, JSON.stringify(payload, null, 2), 'utf8');
  console.log(`\nReporte JSON guardado en: ${outPath}`);
}
