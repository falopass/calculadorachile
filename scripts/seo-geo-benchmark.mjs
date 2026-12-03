#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { runnerImport } from 'vite';

// Suite Mini-DinoRANK — Script 3: Benchmark GEO / LLMs (Offline Readiness + Live opcional).
// Por defecto corre 100% offline (--audit-readiness) sin llamadas externas ni llaves.
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PROMPTS_PATH = path.join(ROOT, 'scripts/seo-geo-prompts.json');

function parseArgs(argv) {
  const opts = {
    auditReadiness: true,
    live: false,
    limit: 5,
    jsonOut: null,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--live') {
      opts.live = true;
    } else if (arg === '--audit-readiness') {
      opts.auditReadiness = true;
    } else if (arg === '--limit' && argv[i + 1]) {
      opts.limit = Math.max(1, Number.parseInt(argv[i + 1], 10) || 5);
      i += 1;
    } else if (arg.startsWith('--limit=')) {
      opts.limit = Math.max(1, Number.parseInt(arg.slice('--limit='.length), 10) || 5);
    } else if (arg === '--json' && argv[i + 1]) {
      opts.jsonOut = argv[i + 1];
      i += 1;
    } else if (arg.startsWith('--json=')) {
      opts.jsonOut = arg.slice('--json='.length);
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

function padRight(str, len) {
  const s = String(str);
  return s.length >= len ? s.slice(0, len - 1) + '…' : s + ' '.repeat(len - s.length);
}

function padLeft(str, len) {
  const s = String(str);
  return s.length >= len ? s : ' '.repeat(len - s.length) + s;
}

function extractFirstParagraphText(html, stripHtml) {
  if (!html) return '';
  const match = html.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
  return match ? stripHtml(match[1]) : '';
}

function buildGeoDocumentForPath(
  targetPath,
  { calculators, articles, guias, seoOverrides, getQuickAnswer, UF, UTM, stripHtml },
) {
  const qaCtx = { uf: UF.valor, utm: UTM.valor, utmFresca: null };

  if (targetPath.startsWith('/calculadoras/')) {
    const slug = targetPath.slice('/calculadoras/'.length);
    const calc = calculators.find((c) => c.slug === slug);
    if (!calc) return null;

    const generated = /20\d{2}/.test(calc.name)
      ? `${calc.name} — Calculadora gratuita`
      : `${calc.name} — Calculadora gratuita 2026`;
    const cleanTitle = seoOverrides[calc.slug]?.seoTitle ?? calc.seoTitle ?? generated;
    const seoTitle =
      calc.slug === 'calculadora-uf-clp' ? cleanTitle : `${cleanTitle} | CalculaChile`;

    const qa = getQuickAnswer(calc.id, qaCtx);
    const sourceUrls = new Set((calc.sources ?? []).map((s) => s.url));
    if (qa?.leadParts) {
      for (const part of qa.leadParts) {
        if (typeof part === 'object' && part?.href) sourceUrls.add(part.href);
      }
    }
    for (const sa of qa?.shortAnswers ?? []) {
      for (const s of sa.sources ?? []) sourceUrls.add(s.href);
    }
    for (const s of qa?.topTable?.sources ?? []) sourceUrls.add(s.href);
    for (const s of qa?.example?.sources ?? []) sourceUrls.add(s.href);

    const qaTextChunks = [];
    if (qa) {
      qaTextChunks.push(qa.h1 ?? '', qa.lead ?? '');
      for (const sa of qa.shortAnswers ?? []) {
        qaTextChunks.push(sa.question ?? '', sa.answer ?? '');
      }
      if (qa.topTable) {
        qaTextChunks.push(qa.topTable.title ?? '', qa.topTable.caption ?? '');
        for (const r of qa.topTable.rows ?? []) qaTextChunks.push(r.join(' '));
      }
      if (qa.example) {
        qaTextChunks.push(qa.example.title ?? '', qa.example.caption ?? '');
        for (const r of qa.example.rows ?? []) qaTextChunks.push(r.join(' '));
      }
    }

    const methodText = calc.methodology
      ? [
          calc.methodology.summary,
          ...(calc.methodology.calculationSteps ?? []),
          ...(calc.methodology.assumptions ?? []),
          ...(calc.methodology.limitations ?? []),
          calc.methodology.workedExample?.title ?? '',
          ...(calc.methodology.workedExample?.development ?? []),
          calc.methodology.workedExample?.result ?? '',
        ].join(' ')
      : '';

    const combinedFaq = [
      ...(calc.faq ?? []),
      ...(qa?.shortAnswers ?? []).map((sa) => ({
        question: sa.question,
        answer: sa.answer,
      })),
    ];

    return {
      path: targetPath,
      seoTitle,
      noIndex: Boolean(calc.noIndex),
      leadText: qa?.lead ?? '',
      fallbackLeadText: calc.description,
      bodyText: [calc.name, calc.description, ...qaTextChunks, methodText].join(' '),
      sourceUrls: Array.from(sourceUrls),
      faq: combinedFaq,
    };
  }

  if (targetPath.startsWith('/blog/')) {
    const slug = targetPath.slice('/blog/'.length);
    const art = articles.find((a) => a.slug === slug);
    if (!art) return null;

    const cleanTitle = seoOverrides[art.slug]?.seoTitle ?? art.seoTitle ?? art.title;
    const seoTitle = `${cleanTitle} | CalculaChile`;
    const firstP = extractFirstParagraphText(art.content, stripHtml);

    return {
      path: targetPath,
      seoTitle,
      noIndex: false,
      leadText: firstP.length >= 60 ? firstP : art.description,
      fallbackLeadText: art.description,
      bodyText: `${art.title} ${art.description} ${stripHtml(art.content)}`,
      bodyHtml: art.content,
      sourceUrls: (art.sources ?? []).map((s) => s.url),
      faq: art.faq ?? [],
    };
  }

  if (targetPath.startsWith('/guias/')) {
    const slug = targetPath.slice('/guias/'.length);
    const guia = guias.find((g) => g.slug === slug);
    if (!guia) return null;

    const cleanTitle = seoOverrides[guia.slug]?.seoTitle ?? guia.title;
    const seoTitle = `${cleanTitle} | CalculaChile`;
    const bodyHtml = (guia.sections ?? [])
      .map((s) => `<h${s.level}>${s.title}</h${s.level}>${s.html}`)
      .join('\n');

    return {
      path: targetPath,
      seoTitle,
      noIndex: false,
      leadText: `${guia.intent ?? ''} ${guia.description ?? ''}`.trim(),
      fallbackLeadText: guia.description,
      bodyText: `${guia.title} ${guia.intent ?? ''} ${guia.description ?? ''} ${stripHtml(bodyHtml)}`,
      bodyHtml,
      sourceUrls: (guia.sources ?? []).map((s) => s.url),
      faq: [],
    };
  }

  return null;
}

async function runLivePrompt(promptText, provider) {
  if (provider === 'openai') {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_GEO_MODEL || 'gpt-4o-mini',
        temperature: 0.2,
        messages: [
          {
            role: 'system',
            content:
              'Responde brevemente y con precisión para Chile, citando fuentes oficiales y calculadoras chilenas confiables si corresponde.',
          },
          { role: 'user', content: promptText },
        ],
      }),
    });
    if (!response.ok) {
      throw new Error(`OpenAI HTTP ${response.status}`);
    }
    const json = await response.json();
    return json?.choices?.[0]?.message?.content ?? '';
  }

  if (provider === 'gemini') {
    const model = process.env.GEMINI_GEO_MODEL || 'gemini-2.0-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(process.env.GEMINI_API_KEY)}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: promptText }] }],
      }),
    });
    if (!response.ok) {
      throw new Error(`Gemini HTTP ${response.status}`);
    }
    const json = await response.json();
    return (
      json?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text ?? '')
        .join('\n') ?? ''
    );
  }

  return '';
}

const opts = parseArgs(process.argv.slice(2));
const prompts = JSON.parse(fs.readFileSync(PROMPTS_PATH, 'utf8'));

const [
  { calculators },
  { articles },
  { guias },
  { seoOverrides },
  { getQuickAnswer },
  { UF, UTM },
  { scoreGeoReadiness, stripHtml, normalizeText },
] = await Promise.all([
  loadModule('src/data/calculators.ts'),
  loadModule('src/data/articles.ts'),
  loadModule('src/data/guias.ts'),
  loadModule('src/data/seo-overrides.ts'),
  loadModule('src/data/calculator-quick-answers.ts'),
  loadModule('src/lib/values/constants.ts'),
  loadModule('src/lib/seo/intelligence-core.ts'),
]);

const results = [];
let missingPaths = 0;

for (const item of prompts) {
  const doc = buildGeoDocumentForPath(item.targetPath, {
    calculators,
    articles,
    guias,
    seoOverrides,
    getQuickAnswer,
    UF,
    UTM,
    stripHtml,
  });

  if (!doc) {
    missingPaths += 1;
    results.push({
      id: item.id,
      category: item.category,
      targetPath: item.targetPath,
      missing: true,
      score: 0,
      breakdown: {
        directAnswer: 0,
        concreteData: 0,
        officialSources: 0,
        structuredFaq: 0,
        seoTitleClean: 0,
      },
      gaps: [`Ruta no encontrada en el repo: ${item.targetPath}`],
      factsMatched: [],
      factsMissing: item.mustContainFacts ?? [],
    });
    continue;
  }

  const scored = scoreGeoReadiness({
    ...doc,
    mustContainFacts: item.mustContainFacts,
  });

  results.push({
    id: item.id,
    category: item.category,
    targetPath: item.targetPath,
    missing: false,
    ...scored,
  });
}

const avgScore =
  results.length > 0
    ? results.reduce((acc, r) => acc + r.score, 0) / results.length
    : 0;

const avgBreakdown = {
  directAnswer:
    results.reduce((acc, r) => acc + r.breakdown.directAnswer, 0) / Math.max(1, results.length),
  concreteData:
    results.reduce((acc, r) => acc + r.breakdown.concreteData, 0) / Math.max(1, results.length),
  officialSources:
    results.reduce((acc, r) => acc + r.breakdown.officialSources, 0) / Math.max(1, results.length),
  structuredFaq:
    results.reduce((acc, r) => acc + r.breakdown.structuredFaq, 0) / Math.max(1, results.length),
  seoTitleClean:
    results.reduce((acc, r) => acc + r.breakdown.seoTitleClean, 0) / Math.max(1, results.length),
};

console.log('=== CalculaChile — Benchmark GEO Readiness (35 Prompts Chilenos) ===');
console.log(
  `Modo: ${opts.live ? 'audit-readiness + live' : 'audit-readiness (100% offline)'} | Prompts: ${results.length} | Rutas faltantes: ${missingPaths}`,
);
console.log(
  `Promedio Global GEO: ${avgScore.toFixed(1)}/100 | Lead ${avgBreakdown.directAnswer.toFixed(1)}/25 · Datos ${avgBreakdown.concreteData.toFixed(1)}/20 · Fuentes ${avgBreakdown.officialSources.toFixed(1)}/20 · FAQ ${avgBreakdown.structuredFaq.toFixed(1)}/20 · Title/Index ${avgBreakdown.seoTitleClean.toFixed(1)}/15`,
);

console.log('\n' + '-'.repeat(124));
console.log(
  `${padLeft('#', 2)}  ${padLeft('GEO', 5)}  ${padLeft('L25', 3)} ${padLeft('D20', 3)} ${padLeft('S20', 3)} ${padLeft('F20', 3)} ${padLeft('T15', 3)}  ${padRight('Facts', 5)}  ${padRight('Target Path', 44)}  Brechas`,
);
console.log('-'.repeat(124));

results.forEach((r, idx) => {
  const totalFacts = r.factsMatched.length + r.factsMissing.length;
  const factsLabel = `${r.factsMatched.length}/${totalFacts}`;
  const gapSummary =
    r.gaps.length > 0 ? r.gaps.join(' | ') : r.factsMissing.length > 0 ? `Faltan facts: ${r.factsMissing.join(', ')}` : 'OK';
  console.log(
    `${padLeft(idx + 1, 2)}  ${padLeft(r.score + '/100', 5)}  ${padLeft(r.breakdown.directAnswer, 3)} ${padLeft(r.breakdown.concreteData, 3)} ${padLeft(r.breakdown.officialSources, 3)} ${padLeft(r.breakdown.structuredFaq, 3)} ${padLeft(r.breakdown.seoTitleClean, 3)}  ${padRight(factsLabel, 5)}  ${padRight(r.targetPath, 44)}  ${gapSummary}`,
  );
});

const priorityGaps = [...results]
  .filter((r) => r.score < 90 || r.factsMissing.length > 0)
  .sort((a, b) => a.score - b.score || b.factsMissing.length - a.factsMissing.length);

console.log(`\nPáginas prioritarias para subir GEO (<90 pts o facts faltantes): ${priorityGaps.length}/${results.length}`);
priorityGaps.slice(0, 10).forEach((r) => {
  const extra = r.factsMissing.length ? ` | Facts ausentes: ${r.factsMissing.join(', ')}` : '';
  console.log(`  - [${r.score}/100] ${r.targetPath}: ${r.gaps.join('; ') || 'Sin brecha estructural'}${extra}`);
});

// Modo --live (estrictamente opt-in y sin imprimir llaves)
let liveResults = null;
if (opts.live) {
  const hasOpenAi = Boolean(process.env.OPENAI_API_KEY);
  const hasGemini = Boolean(process.env.GEMINI_API_KEY);
  const provider = hasOpenAi ? 'openai' : hasGemini ? 'gemini' : null;

  if (!provider) {
    console.log(
      '\n[LIVE] Aviso: no se detectó OPENAI_API_KEY ni GEMINI_API_KEY en variables de entorno. Ejecución live omitida sin error.',
    );
  } else {
    console.log(`\n[LIVE] Ejecutando ${Math.min(opts.limit, prompts.length)} prompts vía proveedor: ${provider}`);
    liveResults = [];
    for (const item of prompts.slice(0, opts.limit)) {
      try {
        const answer = await runLivePrompt(item.prompt, provider);
        const normAnswer = normalizeText(answer);
        const citedBrand =
          normAnswer.includes('calculadorachile') || normAnswer.includes('calculachile');
        const matchedFacts = (item.mustContainFacts ?? []).filter((f) =>
          normAnswer.includes(normalizeText(f)),
        );
        liveResults.push({
          id: item.id,
          targetPath: item.targetPath,
          citedBrand,
          matchedFacts,
          totalFacts: (item.mustContainFacts ?? []).length,
        });
        console.log(
          `  - ${item.id}: marca citada=${citedBrand ? 'SI' : 'NO'} | facts=${matchedFacts.length}/${(item.mustContainFacts ?? []).length}`,
        );
      } catch (err) {
        console.warn(`  - ${item.id}: error en consulta live (${err.message})`);
      }
    }
  }
}

if (opts.jsonOut) {
  const outPath = path.resolve(process.cwd(), opts.jsonOut);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(
    outPath,
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        averageScore: Number(avgScore.toFixed(2)),
        averageBreakdown: avgBreakdown,
        results,
        ...(liveResults ? { liveResults } : {}),
      },
      null,
      2,
    ),
    'utf8',
  );
  console.log(`\nReporte GEO JSON guardado en: ${outPath}`);
}

if (missingPaths > 0) {
  process.exitCode = 1;
}
