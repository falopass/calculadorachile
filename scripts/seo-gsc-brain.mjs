#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { runnerImport } from 'vite';

// Suite Mini-DinoRANK — Script 2: Cerebro GSC (Keywords Invisibles + Canibalizaciones + CTR Bajo).
// Si no se pasa --queries, corre el detector estático de canibalizaciones sobre el catálogo real sin fallar.
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function parseArgs(argv) {
  const opts = {
    queriesPath: null,
    pagesPath: null,
    queryPagePath: null,
    minImpr: 20,
    outPath: null,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const next = argv[i + 1];
    if (arg === '--queries' && next) {
      opts.queriesPath = next;
      i += 1;
    } else if (arg.startsWith('--queries=')) {
      opts.queriesPath = arg.slice('--queries='.length);
    } else if (arg === '--pages' && next) {
      opts.pagesPath = next;
      i += 1;
    } else if (arg.startsWith('--pages=')) {
      opts.pagesPath = arg.slice('--pages='.length);
    } else if (arg === '--query-page' && next) {
      opts.queryPagePath = next;
      i += 1;
    } else if (arg.startsWith('--query-page=')) {
      opts.queryPagePath = arg.slice('--query-page='.length);
    } else if (arg === '--min-impr' && next) {
      opts.minImpr = Math.max(1, Number.parseInt(next, 10) || 20);
      i += 1;
    } else if (arg.startsWith('--min-impr=')) {
      opts.minImpr = Math.max(1, Number.parseInt(arg.slice('--min-impr='.length), 10) || 20);
    } else if (arg === '--out' && next) {
      opts.outPath = next;
      i += 1;
    } else if (arg.startsWith('--out=')) {
      opts.outPath = arg.slice('--out='.length);
    }
  }
  return opts;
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

function readCsvIfProvided(filePath, label) {
  if (!filePath) return null;
  const resolved = path.resolve(process.cwd(), filePath);
  if (!fs.existsSync(resolved)) {
    throw new Error(`No se encontró el archivo ${label}: ${resolved}`);
  }
  return fs.readFileSync(resolved, 'utf8');
}

function buildQuickAnswerText(qa) {
  if (!qa) return '';
  const chunks = [qa.h1 ?? '', qa.lead ?? ''];
  if (Array.isArray(qa.shortAnswers)) {
    for (const sa of qa.shortAnswers) {
      chunks.push(sa.question ?? '', sa.answer ?? '');
    }
  }
  if (qa.topTable) {
    chunks.push(qa.topTable.title ?? '', qa.topTable.caption ?? '');
    for (const row of qa.topTable.rows ?? []) chunks.push(row.join(' '));
  }
  if (qa.example) {
    chunks.push(qa.example.title ?? '', qa.example.caption ?? '');
    for (const row of qa.example.rows ?? []) chunks.push(row.join(' '));
  }
  return chunks.filter(Boolean).join(' ');
}

function padRight(str, len) {
  const s = String(str);
  return s.length >= len ? s.slice(0, len - 1) + '…' : s + ' '.repeat(len - s.length);
}

function padLeft(str, len) {
  const s = String(str);
  return s.length >= len ? s : ' '.repeat(len - s.length) + s;
}

const opts = parseArgs(process.argv.slice(2));

const [
  { calculators },
  { articles },
  { guias },
  { seoOverrides },
  { getQuickAnswer },
  { mesesDisponibles, tituloSeoMes, descripcionMes, getMesData },
  { UF, UTM },
  {
    parseGscCsv,
    findInvisibleKeywords,
    detectGscCannibalization,
    detectStaticCannibalization,
    stripHtml,
  },
] = await Promise.all([
  loadModule('src/data/calculators.ts'),
  loadModule('src/data/articles.ts'),
  loadModule('src/data/guias.ts'),
  loadModule('src/data/seo-overrides.ts'),
  loadModule('src/data/calculator-quick-answers.ts'),
  loadModule('src/lib/meses.ts'),
  loadModule('src/lib/values/constants.ts'),
  loadModule('src/lib/seo/intelligence-core.ts'),
]);

const qaCtx = { uf: UF.valor, utm: UTM.valor, utmFresca: null };
const pageCorpusMap = new Map();
const staticCatalogPages = [];

// Calculadoras indexables
for (const calc of calculators) {
  if (calc.noIndex) continue;
  const pagePath = `/calculadoras/${calc.slug}`;
  const seoTitle = seoOverrides[calc.slug]?.seoTitle ?? calc.seoTitle ?? calc.name;
  const seoDesc =
    seoOverrides[calc.slug]?.seoDescription ?? calc.seoDescription ?? calc.description;
  const qa = getQuickAnswer(calc.id, qaCtx);
  const faqText = (calc.faq ?? []).map((f) => `${f.question} ${f.answer}`).join(' ');
  const methodText = calc.methodology
    ? [
        calc.methodology.summary,
        ...(calc.methodology.calculationSteps ?? []),
        ...(calc.methodology.assumptions ?? []),
      ].join(' ')
    : '';

  pageCorpusMap.set(pagePath, {
    path: pagePath,
    title: seoTitle,
    h1: qa?.h1 ?? calc.name,
    description: seoDesc,
    keywords: calc.keywords ?? [],
    faqText,
    contentText: [calc.name, calc.description, buildQuickAnswerText(qa), methodText].join(' '),
  });

  staticCatalogPages.push({
    path: pagePath,
    title: calc.name,
    seoTitle,
    keywords: calc.keywords ?? [],
    type: 'calculator',
  });
}

// Blog
for (const art of articles) {
  const pagePath = `/blog/${art.slug}`;
  const seoTitle = seoOverrides[art.slug]?.seoTitle ?? art.seoTitle ?? art.title;
  const seoDesc = seoOverrides[art.slug]?.seoDescription ?? art.seoDescription ?? art.description;
  const faqText = (art.faq ?? []).map((f) => `${f.question} ${f.answer}`).join(' ');

  pageCorpusMap.set(pagePath, {
    path: pagePath,
    title: seoTitle,
    h1: art.title,
    description: seoDesc,
    keywords: art.keywords ?? [],
    faqText,
    contentText: `${art.title} ${art.description} ${stripHtml(art.content)}`,
  });

  staticCatalogPages.push({
    path: pagePath,
    title: art.title,
    seoTitle,
    keywords: art.keywords ?? [],
    type: 'article',
  });
}

// Guías
for (const guia of guias) {
  const pagePath = `/guias/${guia.slug}`;
  const seoTitle = seoOverrides[guia.slug]?.seoTitle ?? guia.title;
  const seoDesc = seoOverrides[guia.slug]?.seoDescription ?? guia.description;
  const body = (guia.sections ?? [])
    .map((s) => `${s.title} ${stripHtml(s.html)}`)
    .join(' ');

  pageCorpusMap.set(pagePath, {
    path: pagePath,
    title: seoTitle,
    h1: guia.title,
    description: seoDesc,
    keywords: guia.keywords ?? [],
    faqText: guia.intent ?? '',
    contentText: `${guia.title} ${guia.intent ?? ''} ${guia.description} ${body}`,
  });

  staticCatalogPages.push({
    path: pagePath,
    title: guia.title,
    seoTitle,
    keywords: guia.keywords ?? [],
    type: 'guia',
  });
}

// Calendarios mensuales (/mes/<slug>) para consultas de UF/UTM/feriados por mes
for (const mesRef of mesesDisponibles) {
  const pagePath = `/mes/${mesRef.slug}`;
  try {
    const mesData = getMesData(mesRef);
    const title = tituloSeoMes(mesData);
    const desc = descripcionMes(mesData);
    pageCorpusMap.set(pagePath, {
      path: pagePath,
      title,
      h1: title,
      description: desc,
      keywords: [
        `uf ${mesRef.nombre} ${mesRef.year}`,
        `utm ${mesRef.nombre} ${mesRef.year}`,
        `feriados ${mesRef.nombre} ${mesRef.year}`,
      ],
      contentText: `${title} ${desc} ${(mesData.vencimientos ?? []).map((v) => `${v.titulo} ${v.detalle}`).join(' ')}`,
    });
  } catch {
    // Fallback si un mes no tiene data extendida
  }
}

const queriesRaw = readCsvIfProvided(opts.queriesPath, '--queries');
const pagesRaw = readCsvIfProvided(opts.pagesPath, '--pages');
const queryPageRaw = readCsvIfProvided(opts.queryPagePath, '--query-page');

const parsedQueries = queriesRaw ? parseGscCsv(queriesRaw) : null;
const parsedPages = pagesRaw ? parseGscCsv(pagesRaw) : null;
const parsedQueryPage = queryPageRaw ? parseGscCsv(queryPageRaw) : null;

// 1. Keywords invisibles
const queryRows = parsedQueryPage?.rows.length
  ? parsedQueryPage.rows
  : (parsedQueries?.rows ?? []);

const invisibleKeywords = queryRows.length
  ? findInvisibleKeywords(queryRows, pageCorpusMap, {
      minImpressions: opts.minImpr,
      maxResults: 25,
    })
  : [];

// 2. Canibalizaciones (GSC si hay --query-page, y estático sobre el catálogo real)
const gscCannibalizations = parsedQueryPage?.rows.length
  ? detectGscCannibalization(parsedQueryPage.rows, { minImpressions: opts.minImpr }).slice(0, 20)
  : [];

const staticCannibalizations = detectStaticCannibalization(staticCatalogPages, {
  minJaccard: 0.4,
  minSharedTokens: 2,
}).slice(0, 20);

// 3. Páginas con altas impresiones y CTR bajo
const pageRows = parsedPages?.rows ?? [];
const lowCtrPages = pageRows
  .filter((row) => row.impressions >= Math.max(opts.minImpr, 100) && row.ctrPercent < 2.5)
  .sort((a, b) => b.impressions * (1 - b.ctr) - a.impressions * (1 - a.ctr))
  .slice(0, 20);

// Consola + Markdown
const mdLines = [];
const pushBoth = (line = '') => {
  console.log(line);
  mdLines.push(line);
};

pushBoth('# CalculaChile — Cerebro GSC + Detector de Canibalizaciones');
pushBoth(
  `Catálogo analizado: ${staticCatalogPages.length} páginas indexables (${calculators.filter((c) => !c.noIndex).length} calculadoras, ${articles.length} blog, ${guias.length} guías) | minImpr=${opts.minImpr}`,
);
if (!queriesRaw && !queryPageRaw && !pagesRaw) {
  pushBoth(
    'Modo offline (sin CSV GSC): ejecutando detector estático de canibalizaciones sobre el catálogo actual.',
  );
}

// Sección 1: Keywords Invisibles
pushBoth('\n## 1. Top 25 Keywords Invisibles (oportunidades de curación de contenido)');
if (queryRows.length === 0) {
  pushBoth('No se cargó CSV de consultas (--queries o --query-page).');
} else if (invisibleKeywords.length === 0) {
  pushBoth(`Sin keywords invisibles con impresiones >= ${opts.minImpr}.`);
} else {
  console.log('-'.repeat(118));
  console.log(
    `${padLeft('#', 2)}  ${padLeft('Impr', 6)}  ${padLeft('Pos', 5)}  ${padRight('Query GSC', 34)}  ${padRight('URL Destino', 38)}  Faltante`,
  );
  console.log('-'.repeat(118));
  mdLines.push('| # | Impr | Clics | Pos | Query GSC | URL Destino | Brecha |');
  mdLines.push('|---:|---:|---:|---:|---|---|---|');

  invisibleKeywords.forEach((item, idx) => {
    const gap =
      item.missingTokens.length > 0
        ? `tokens: ${item.missingTokens.join(', ')}`
        : 'frase exacta ausente';
    console.log(
      `${padLeft(idx + 1, 2)}  ${padLeft(item.impressions, 6)}  ${padLeft(item.position.toFixed(1), 5)}  ${padRight(item.query, 34)}  ${padRight(item.targetPath, 38)}  ${gap}`,
    );
    mdLines.push(
      `| ${idx + 1} | ${item.impressions} | ${item.clicks} | ${item.position.toFixed(1)} | ${item.query} | \`${item.targetPath}\` | ${gap} |`,
    );
  });
}

// Sección 2: Canibalizaciones
pushBoth('\n## 2. Top 20 Canibalizaciones Detectadas');
if (gscCannibalizations.length > 0) {
  pushBoth('\n### Modo GSC (query compartida entre >=2 URLs)');
  mdLines.push('| # | Sev | Impr | Query | URLs en conflicto (share) |');
  mdLines.push('|---:|:---:|---:|---|---|');
  gscCannibalizations.forEach((c, idx) => {
    const urlsText = c.urls
      .map((u) => `${u.path} (${(u.impressionShare * 100).toFixed(0)}%, pos ${u.position})`)
      .join(' vs ');
    console.log(
      `  ${padLeft(idx + 1, 2)}. [${c.severity}] (${c.totalImpressions} impr) "${c.query}" -> ${urlsText}`,
    );
    mdLines.push(`| ${idx + 1} | ${c.severity} | ${c.totalImpressions} | ${c.query} | ${urlsText} |`);
  });
}

pushBoth('\n### Modo Estático (choques de intención por similitud Jaccard en catálogo)');
if (staticCannibalizations.length === 0) {
  pushBoth('Sin choques estáticos >= 0.40 Jaccard.');
} else {
  console.log('-'.repeat(118));
  console.log(
    `${padLeft('#', 2)}  ${padRight('Sev', 5)}  ${padLeft('Jacc', 5)}  ${padRight('URL A', 44)}  ${padRight('URL B', 44)}  Tokens`,
  );
  console.log('-'.repeat(118));
  mdLines.push('| # | Sev | Jaccard | URL A | URL B | Tokens compartidos |');
  mdLines.push('|---:|:---:|---:|---|---|---|');

  staticCannibalizations.forEach((c, idx) => {
    console.log(
      `${padLeft(idx + 1, 2)}  ${padRight(c.severity, 5)}  ${padLeft(c.jaccard.toFixed(2), 5)}  ${padRight(c.urlA, 44)}  ${padRight(c.urlB, 44)}  ${c.sharedTokens.join(', ')}`,
    );
    mdLines.push(
      `| ${idx + 1} | ${c.severity} | ${c.jaccard.toFixed(2)} | \`${c.urlA}\` | \`${c.urlB}\` | ${c.sharedTokens.join(', ')} |`,
    );
  });
}

// Sección 3: Páginas con altas impresiones y CTR bajo
pushBoth('\n## 3. Páginas con Altas Impresiones y CTR Bajo (<2.5%)');
if (!pagesRaw) {
  pushBoth('No se cargó CSV de páginas (--pages).');
} else if (lowCtrPages.length === 0) {
  pushBoth('No se detectaron páginas con impresiones altas y CTR < 2.5%.');
} else {
  console.log('-'.repeat(104));
  console.log(
    `${padLeft('#', 2)}  ${padLeft('Impr', 7)}  ${padLeft('Clics', 5)}  ${padLeft('CTR%', 6)}  ${padLeft('Pos', 5)}  URL`,
  );
  console.log('-'.repeat(104));
  mdLines.push('| # | Impr | Clics | CTR % | Pos | URL |');
  mdLines.push('|---:|---:|---:|---:|---:|---|');

  lowCtrPages.forEach((p, idx) => {
    const label = p.path ?? p.page ?? '(sin url)';
    console.log(
      `${padLeft(idx + 1, 2)}  ${padLeft(p.impressions, 7)}  ${padLeft(p.clicks, 5)}  ${padLeft(p.ctrPercent.toFixed(2) + '%', 6)}  ${padLeft(p.position.toFixed(2), 5)}  ${label}`,
    );
    mdLines.push(
      `| ${idx + 1} | ${p.impressions} | ${p.clicks} | ${p.ctrPercent.toFixed(2)}% | ${p.position.toFixed(2)} | \`${label}\` |`,
    );
  });
}

if (opts.outPath) {
  const resolvedOut = path.resolve(process.cwd(), opts.outPath);
  fs.mkdirSync(path.dirname(resolvedOut), { recursive: true });
  fs.writeFileSync(resolvedOut, mdLines.join('\n') + '\n', 'utf8');
  console.log(`\nReporte Markdown guardado en: ${resolvedOut}`);
}
