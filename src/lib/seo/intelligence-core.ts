// ============================================
// SEO Intelligence Core — Mini-DinoRANK (CalculaChile)
// --------------------------------------------
// Helpers puros y tipados para:
//   1. Internal PageRank (Power Iteration con dangling nodes)
//   2. Parser CSV de Google Search Console (ES / EN)
//   3. Detector de "Keywords Invisibles" (curación de contenido)
//   4. Detector de Canibalizaciones (GSC query+page y catálogo estático)
//   5. Scorer de GEO Readiness (0–100 pts en 5 criterios objetivos)
// ============================================

export const SPANISH_STOPWORDS = new Set([
  'a',
  'al',
  'algo',
  'algunas',
  'algunos',
  'ante',
  'antes',
  'asi',
  'aun',
  'bajo',
  'bien',
  'cada',
  'casi',
  'como',
  'con',
  'contra',
  'cual',
  'cuales',
  'cuando',
  'cuanta',
  'cuantas',
  'cuanto',
  'cuantos',
  'de',
  'del',
  'desde',
  'donde',
  'dos',
  'el',
  'ella',
  'ellas',
  'ellos',
  'en',
  'entre',
  'era',
  'es',
  'esa',
  'esas',
  'ese',
  'eso',
  'esos',
  'esta',
  'estaba',
  'estan',
  'estas',
  'este',
  'esto',
  'estos',
  'fue',
  'fueron',
  'ha',
  'haber',
  'hacer',
  'hacia',
  'han',
  'hasta',
  'hay',
  'la',
  'las',
  'le',
  'les',
  'lo',
  'los',
  'mas',
  'me',
  'mi',
  'mis',
  'mucho',
  'muy',
  'ni',
  'no',
  'nos',
  'o',
  'otra',
  'otras',
  'otro',
  'otros',
  'para',
  'pero',
  'poco',
  'por',
  'porque',
  'puede',
  'pueden',
  'puedo',
  'que',
  'quien',
  'quienes',
  'se',
  'sea',
  'segun',
  'ser',
  'si',
  'siempre',
  'sin',
  'sobre',
  'solo',
  'son',
  'su',
  'sus',
  'tambien',
  'tan',
  'te',
  'tiene',
  'tienen',
  'todo',
  'todos',
  'tu',
  'tus',
  'un',
  'una',
  'unas',
  'uno',
  'unos',
  'usted',
  'va',
  'van',
  'ver',
  'vez',
  'y',
  'ya',
  'yo',
]);

/** Palabras envolventes genéricas del sitio que no distinguen intención SEO. */
export const GENERIC_SEO_STOPWORDS = new Set([
  'calculadora',
  'calculadoras',
  'calcular',
  'calculo',
  'calculos',
  'calculachile',
  'chile',
  'chileno',
  'chilenos',
  'chilena',
  'chilenas',
  'online',
  'gratis',
  'gratuita',
  'gratuito',
  'simulador',
  'simular',
  'simulacion',
  'guia',
  'completa',
  'completo',
  'ejemplo',
  'ejemplos',
  'paso',
  'actualizado',
  'actualizada',
  'tabla',
  'valores',
  'valor',
  'oficial',
  'oficiales',
  'clp',
]);

/** Dominios institucionales / primarios chilenos válidos para citación GEO/YMYL. */
const OFFICIAL_DOMAIN_PATTERNS: RegExp[] = [
  /(?:^|\.)gob\.cl$/i,
  /(?:^|\.)bcentral\.cl$/i,
  /(?:^|\.)sii\.cl$/i,
  /(?:^|\.)bcn\.cl$/i,
  /(?:^|\.)spensiones\.cl$/i,
  /(?:^|\.)dt\.gob\.cl$/i,
  /(?:^|\.)suseso\.gob\.cl$/i,
  /(?:^|\.)cmfchile\.cl$/i,
  /(?:^|\.)afc\.cl$/i,
  /(?:^|\.)tgr\.cl$/i,
  /(?:^|\.)registrocivil\.cl$/i,
  /(?:^|\.)demre\.cl$/i,
  /(?:^|\.)ingresa\.cl$/i,
  /(?:^|\.)sernac\.cl$/i,
  /(?:^|\.)cne\.cl$/i,
  /(?:^|\.)enap\.cl$/i,
  /(?:^|\.)fonasa\.cl$/i,
];

/** Normaliza texto: minúsculas, sin diacríticos (NFD) y espacios colapsados. */
export function normalizeText(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/** Elimina etiquetas HTML y decodifica entidades básicas a texto plano. */
export function stripHtml(html: string): string {
  if (!html) return '';
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&mdash;|&ndash;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Normaliza una URL o ruta interna al pathname limpio (sin trailing slash salvo `/`). */
export function normalizeInternalPath(rawUrlOrPath: string): string | null {
  const trimmed = rawUrlOrPath.trim();
  if (!trimmed) return null;

  let pathname = trimmed;
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      if (!/calculadorachile\.cl$/i.test(parsed.hostname)) {
        return null;
      }
      pathname = parsed.pathname;
    } catch {
      return null;
    }
  } else if (!trimmed.startsWith('/')) {
    return null;
  }

  // Quita query string y hash
  pathname = pathname.split('#')[0].split('?')[0];
  if (!pathname.startsWith('/')) return null;

  // Ignora assets estáticos y endpoints API
  if (
    pathname.startsWith('/api/') ||
    pathname.startsWith('/_next/') ||
    /\.(?:png|jpg|jpeg|svg|webp|ico|xml|json|txt|css|js|pdf)$/i.test(pathname)
  ) {
    return null;
  }

  const cleaned = pathname.replace(/\/+$/, '') || '/';
  return cleaned;
}

/** Extrae todos los destinos internos `<a href="/...">` o del dominio propio desde HTML. */
export function extractInternalHrefs(html: string): string[] {
  if (!html) return [];
  const found = new Set<string>();
  const regex = /href\s*=\s*["']([^"']+)["']/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    const normalized = normalizeInternalPath(match[1]);
    if (normalized) found.add(normalized);
  }
  return Array.from(found);
}

/** Extrae URLs externas `https://...` de un bloque de texto o HTML. */
export function extractExternalUrls(input: string): string[] {
  if (!input) return [];
  const found = new Set<string>();
  const regex = /https?:\/\/[^\s"'<>)]+/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(input)) !== null) {
    const cleaned = match[0].replace(/[.,;:]+$/, '');
    found.add(cleaned);
  }
  return Array.from(found);
}

/** Verifica si una URL pertenece a una fuente oficial primaria chilena. */
export function isOfficialChileanSource(url: string): boolean {
  try {
    const hostname = new URL(url).hostname.toLowerCase();
    return OFFICIAL_DOMAIN_PATTERNS.some((pattern) => pattern.test(hostname));
  } catch {
    return false;
  }
}

/** Tokeniza texto en palabras significativas sin tildes ni stopwords. */
export function tokenizeSignificant(
  input: string,
  options?: { excludeGenericSeo?: boolean; minLength?: number },
): string[] {
  const minLength = options?.minLength ?? 2;
  const excludeGenericSeo = options?.excludeGenericSeo ?? false;
  const normalized = normalizeText(input);
  const rawTokens = normalized.split(/[^a-z0-9]+/).filter(Boolean);

  const out: string[] = [];
  for (const token of rawTokens) {
    const isNumeric = /^\d+$/.test(token);
    if (!isNumeric && token.length < minLength) continue;
    if (SPANISH_STOPWORDS.has(token)) continue;
    if (excludeGenericSeo && GENERIC_SEO_STOPWORDS.has(token)) continue;
    out.push(token);
  }
  return out;
}

// ============================================
// 1. Internal PageRank — Power Iteration
// ============================================

export interface PageRankEdge {
  from: string;
  to: string;
}

export interface PageRankOptions {
  damping?: number;
  maxIterations?: number;
  tolerance?: number;
  deduplicateEdges?: boolean;
  orphanMaxInDegree?: number;
}

export interface PageRankNodeResult {
  url: string;
  rawScore: number;
  score: number;
  inDegree: number;
  outDegree: number;
  isOrphan: boolean;
}

export interface PageRankResult {
  nodes: PageRankNodeResult[];
  byUrl: Record<string, PageRankNodeResult>;
  iterations: number;
  converged: boolean;
  delta: number;
  totalNodes: number;
  totalEdges: number;
  danglingNodes: string[];
  orphans: string[];
}

export function computeInternalPageRank(
  nodes: string[],
  edges: PageRankEdge[],
  options: PageRankOptions = {},
): PageRankResult {
  const damping = options.damping ?? 0.85;
  const maxIterations = options.maxIterations ?? 100;
  const tolerance = options.tolerance ?? 1e-7;
  const deduplicateEdges = options.deduplicateEdges ?? true;
  const orphanMaxInDegree = options.orphanMaxInDegree ?? 2;

  const uniqueNodes = Array.from(new Set(nodes));
  const n = uniqueNodes.length;

  if (n === 0) {
    return {
      nodes: [],
      byUrl: {},
      iterations: 0,
      converged: true,
      delta: 0,
      totalNodes: 0,
      totalEdges: 0,
      danglingNodes: [],
      orphans: [],
    };
  }

  const indexByUrl = new Map<string, number>();
  uniqueNodes.forEach((url, idx) => indexByUrl.set(url, idx));

  const outLinks: number[][] = Array.from({ length: n }, () => []);
  const inDegree = new Array<number>(n).fill(0);
  const outDegree = new Array<number>(n).fill(0);
  const seenEdges = new Set<string>();
  let totalEdges = 0;

  for (const edge of edges) {
    const fromIdx = indexByUrl.get(edge.from);
    const toIdx = indexByUrl.get(edge.to);
    if (fromIdx === undefined || toIdx === undefined || fromIdx === toIdx) continue;

    if (deduplicateEdges) {
      const key = `${fromIdx}->${toIdx}`;
      if (seenEdges.has(key)) continue;
      seenEdges.add(key);
    }

    outLinks[fromIdx].push(toIdx);
    outDegree[fromIdx] += 1;
    inDegree[toIdx] += 1;
    totalEdges += 1;
  }

  const danglingIndices: number[] = [];
  for (let i = 0; i < n; i++) {
    if (outDegree[i] === 0) danglingIndices.push(i);
  }

  let rank = new Float64Array(n).fill(1 / n);
  let nextRank = new Float64Array(n);
  let iterations = 0;
  let delta = Number.POSITIVE_INFINITY;
  let converged = false;

  for (let iter = 1; iter <= maxIterations; iter++) {
    iterations = iter;
    let danglingMass = 0;
    for (let k = 0; k < danglingIndices.length; k++) {
      danglingMass += rank[danglingIndices[k]];
    }

    const base = (1 - damping) / n + (damping * danglingMass) / n;
    nextRank.fill(base);

    for (let i = 0; i < n; i++) {
      const deg = outDegree[i];
      if (deg === 0) continue;
      const share = (damping * rank[i]) / deg;
      const targets = outLinks[i];
      for (let j = 0; j < targets.length; j++) {
        nextRank[targets[j]] += share;
      }
    }

    delta = 0;
    for (let i = 0; i < n; i++) {
      delta += Math.abs(nextRank[i] - rank[i]);
    }

    const tmp = rank;
    rank = nextRank;
    nextRank = tmp;

    if (delta < tolerance) {
      converged = true;
      break;
    }
  }

  let maxRaw = 0;
  for (let i = 0; i < n; i++) {
    if (rank[i] > maxRaw) maxRaw = rank[i];
  }

  const results: PageRankNodeResult[] = uniqueNodes.map((url, i) => ({
    url,
    rawScore: rank[i],
    score: maxRaw > 0 ? Number(((rank[i] / maxRaw) * 100).toFixed(2)) : 0,
    inDegree: inDegree[i],
    outDegree: outDegree[i],
    isOrphan: inDegree[i] <= orphanMaxInDegree,
  }));

  results.sort((a, b) => b.rawScore - a.rawScore || a.url.localeCompare(b.url));

  const byUrl: Record<string, PageRankNodeResult> = {};
  for (const item of results) {
    byUrl[item.url] = item;
  }

  return {
    nodes: results,
    byUrl,
    iterations,
    converged,
    delta,
    totalNodes: n,
    totalEdges,
    danglingNodes: danglingIndices.map((idx) => uniqueNodes[idx]),
    orphans: results.filter((item) => item.isOrphan).map((item) => item.url),
  };
}

// ============================================
// 2. Parser CSV de Google Search Console (ES / EN)
// ============================================

export interface GscRow {
  query?: string;
  page?: string;
  path?: string;
  clicks: number;
  impressions: number;
  /** CTR como proporción decimal 0..1 (ej. 0.0203 para 2,03%). */
  ctr: number;
  /** CTR en porcentaje 0..100 (ej. 2.03 para 2,03%). */
  ctrPercent: number;
  position: number;
}

export interface ParsedGscCsv {
  kind: 'queries' | 'pages' | 'query-page' | 'unknown';
  headers: string[];
  rows: GscRow[];
}

function parseCsvMatrix(csvText: string): string[][] {
  const cleaned = csvText.replace(/^\uFEFF/, '');
  const firstLineEnd = cleaned.search(/\r?\n/);
  const headerLine = firstLineEnd === -1 ? cleaned : cleaned.slice(0, firstLineEnd);
  const delimiter = !headerLine.includes(',') && headerLine.includes(';') ? ';' : ',';

  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (inQuotes) {
      if (ch === '"') {
        if (cleaned[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field.trim());
      field = '';
    } else if (ch === '\r') {
      // handled on \n or standalone \r
      if (cleaned[i + 1] === '\n') continue;
      row.push(field.trim());
      if (row.some((cell) => cell.length > 0)) rows.push(row);
      row = [];
      field = '';
    } else if (ch === '\n') {
      row.push(field.trim());
      if (row.some((cell) => cell.length > 0)) rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    if (row.some((cell) => cell.length > 0)) rows.push(row);
  }

  return rows;
}

function parseGscInteger(raw: string | undefined): number {
  if (!raw) return 0;
  const trimmed = raw.trim().replace(/\s+/g, '');
  if (!trimmed) return 0;
  // Detecta miles estilo 1.234 o 1,234
  if (/^\d{1,3}(?:\.\d{3})+$/.test(trimmed)) {
    return Number(trimmed.replace(/\./g, ''));
  }
  if (/^\d{1,3}(?:,\d{3})+$/.test(trimmed)) {
    return Number(trimmed.replace(/,/g, ''));
  }
  const normalized = trimmed.replace(',', '.');
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? Math.round(parsed) : 0;
}

function parseGscDecimal(raw: string | undefined): number {
  if (!raw) return 0;
  const trimmed = raw.trim().replace(/\s+/g, '');
  if (!trimmed) return 0;
  // Si tiene ambos separadores, el último es el decimal
  const lastComma = trimmed.lastIndexOf(',');
  const lastDot = trimmed.lastIndexOf('.');
  let normalized = trimmed;
  if (lastComma !== -1 && lastDot !== -1) {
    if (lastComma > lastDot) {
      normalized = trimmed.replace(/\./g, '').replace(',', '.');
    } else {
      normalized = trimmed.replace(/,/g, '');
    }
  } else if (lastComma !== -1) {
    normalized = trimmed.replace(',', '.');
  }
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
}

function parseGscCtr(raw: string | undefined): { ctr: number; ctrPercent: number } {
  if (!raw) return { ctr: 0, ctrPercent: 0 };
  const trimmed = raw.trim();
  if (!trimmed) return { ctr: 0, ctrPercent: 0 };
  if (trimmed.endsWith('%')) {
    const pct = parseGscDecimal(trimmed.slice(0, -1));
    return {
      ctr: Number((pct / 100).toFixed(6)),
      ctrPercent: Number(pct.toFixed(4)),
    };
  }
  const value = parseGscDecimal(trimmed);
  // Sin signo %, si es <= 1 asumimos proporción (ej. 0.045 -> 4.5%)
  if (value <= 1) {
    return {
      ctr: Number(value.toFixed(6)),
      ctrPercent: Number((value * 100).toFixed(4)),
    };
  }
  return {
    ctr: Number((value / 100).toFixed(6)),
    ctrPercent: Number(value.toFixed(4)),
  };
}

export function parseGscCsv(csvText: string): ParsedGscCsv {
  const matrix = parseCsvMatrix(csvText);
  if (matrix.length === 0) {
    return { kind: 'unknown', headers: [], rows: [] };
  }

  const headers = matrix[0];
  const normHeaders = headers.map((h) => normalizeText(h));

  const findCol = (aliases: string[]) =>
    normHeaders.findIndex((h) => aliases.includes(h));

  const queryCol = findCol([
    'consultas principales',
    'consulta',
    'consultas',
    'top queries',
    'query',
    'queries',
    'keyword',
  ]);
  const pageCol = findCol([
    'paginas principales',
    'pagina',
    'paginas',
    'top pages',
    'page',
    'pages',
    'url',
  ]);
  const clicksCol = findCol(['clics', 'clicks']);
  const impressionsCol = findCol(['impresiones', 'impressions']);
  const ctrCol = findCol(['ctr']);
  const positionCol = findCol([
    'posicion',
    'position',
    'posicion media',
    'average position',
  ]);

  let kind: ParsedGscCsv['kind'] = 'unknown';
  if (queryCol !== -1 && pageCol !== -1) kind = 'query-page';
  else if (queryCol !== -1) kind = 'queries';
  else if (pageCol !== -1) kind = 'pages';

  const rows: GscRow[] = [];
  for (let i = 1; i < matrix.length; i++) {
    const cells = matrix[i];
    const query = queryCol !== -1 ? cells[queryCol] : undefined;
    const page = pageCol !== -1 ? cells[pageCol] : undefined;

    if (kind === 'queries' && !query) continue;
    if (kind === 'pages' && !page) continue;
    if (kind === 'query-page' && !query && !page) continue;

    const clicks = clicksCol !== -1 ? parseGscInteger(cells[clicksCol]) : 0;
    const impressions = impressionsCol !== -1 ? parseGscInteger(cells[impressionsCol]) : 0;
    const { ctr, ctrPercent } =
      ctrCol !== -1
        ? parseGscCtr(cells[ctrCol])
        : impressions > 0
          ? {
              ctr: Number((clicks / impressions).toFixed(6)),
              ctrPercent: Number(((clicks / impressions) * 100).toFixed(4)),
            }
          : { ctr: 0, ctrPercent: 0 };
    const position = positionCol !== -1 ? parseGscDecimal(cells[positionCol]) : 0;

    let path: string | undefined;
    if (page) {
      path = normalizeInternalPath(page) ?? undefined;
      if (!path) {
        try {
          path = new URL(page).pathname.replace(/\/+$/, '') || '/';
        } catch {
          path = page.startsWith('/') ? page.replace(/\/+$/, '') || '/' : undefined;
        }
      }
    }

    rows.push({
      ...(query !== undefined ? { query } : {}),
      ...(page !== undefined ? { page } : {}),
      ...(path !== undefined ? { path } : {}),
      clicks,
      impressions,
      ctr,
      ctrPercent,
      position,
    });
  }

  return { kind, headers, rows };
}

// ============================================
// 3. Detector de Keywords Invisibles
// ============================================

export interface PageCorpusEntry {
  path: string;
  title: string;
  h1?: string;
  description?: string;
  keywords?: string[];
  faqText?: string;
  contentText: string;
}

export type PageCorpusInput =
  | Map<string, PageCorpusEntry | string>
  | Record<string, PageCorpusEntry | string>;

export interface InvisibleKeywordsOptions {
  minImpressions?: number;
  maxResults?: number;
}

export interface InvisibleKeywordFinding {
  query: string;
  normalizedQuery: string;
  targetPath: string;
  targetTitle: string;
  impressions: number;
  clicks: number;
  ctr: number;
  position: number;
  exactPhrasePresent: boolean;
  missingTokens: string[];
  matchedTokens: string[];
  reason: 'missing_tokens' | 'missing_exact_phrase';
  opportunityScore: number;
}

interface PreparedPageCorpus {
  path: string;
  title: string;
  fullNormalized: string;
  fullTokenSet: Set<string>;
  slugTokenSet: Set<string>;
  titleTokenSet: Set<string>;
  keywordTokenSet: Set<string>;
}

function prepareCorpus(pageCorpusMap: PageCorpusInput): PreparedPageCorpus[] {
  const entries: Array<[string, PageCorpusEntry | string]> =
    pageCorpusMap instanceof Map
      ? Array.from(pageCorpusMap.entries())
      : Object.entries(pageCorpusMap);

  return entries.map(([rawPath, rawEntry]) => {
    const entry: PageCorpusEntry =
      typeof rawEntry === 'string'
        ? { path: rawPath, title: rawPath, contentText: rawEntry }
        : rawEntry;

    const path = entry.path || rawPath;
    const combined = [
      entry.title,
      entry.h1 ?? '',
      entry.description ?? '',
      (entry.keywords ?? []).join(' '),
      entry.faqText ?? '',
      entry.contentText,
    ]
      .filter(Boolean)
      .join(' ');

    const fullNormalized = normalizeText(stripHtml(combined));
    const fullTokenSet = new Set(tokenizeSignificant(fullNormalized));
    const slugTokenSet = new Set(tokenizeSignificant(path.replace(/[/\-_]/g, ' ')));
    const titleTokenSet = new Set(
      tokenizeSignificant(`${entry.title} ${entry.h1 ?? ''}`),
    );
    const keywordTokenSet = new Set(
      tokenizeSignificant((entry.keywords ?? []).join(' ')),
    );

    return {
      path,
      title: entry.title,
      fullNormalized,
      fullTokenSet,
      slugTokenSet,
      titleTokenSet,
      keywordTokenSet,
    };
  });
}

function findBestTargetPage(
  queryTokens: string[],
  domainTokens: string[],
  corpus: PreparedPageCorpus[],
): PreparedPageCorpus | null {
  const scoringTokens = domainTokens.length > 0 ? domainTokens : queryTokens;
  let best: PreparedPageCorpus | null = null;
  let bestScore = 0;

  for (const page of corpus) {
    let score = 0;
    let domainHits = 0;

    for (const token of scoringTokens) {
      let matchedHere = false;
      if (page.slugTokenSet.has(token)) {
        score += 3.5;
        matchedHere = true;
      }
      if (page.titleTokenSet.has(token)) {
        score += 2.5;
        matchedHere = true;
      }
      if (page.keywordTokenSet.has(token)) {
        score += 2.0;
        matchedHere = true;
      }
      if (page.fullTokenSet.has(token)) {
        score += 1.0;
        matchedHere = true;
      }
      if (matchedHere) domainHits += 1;
    }

    if (domainHits === 0) continue;

    // Bonus por cobertura proporcional de la query
    const coverage = domainHits / scoringTokens.length;
    const totalScore = score * (0.5 + coverage);

    if (totalScore > bestScore) {
      bestScore = totalScore;
      best = page;
    }
  }

  return best;
}

export function findInvisibleKeywords(
  queries: GscRow[],
  pageCorpusMap: PageCorpusInput,
  options: InvisibleKeywordsOptions = {},
): InvisibleKeywordFinding[] {
  const minImpressions = options.minImpressions ?? 20;
  const maxResults = options.maxResults ?? 200;

  const prepared = prepareCorpus(pageCorpusMap);
  if (prepared.length === 0) return [];

  const byPath = new Map<string, PreparedPageCorpus>();
  for (const item of prepared) {
    byPath.set(item.path, item);
  }

  const findings: InvisibleKeywordFinding[] = [];

  for (const row of queries) {
    if (!row.query || row.impressions < minImpressions) continue;

    const normalizedQuery = normalizeText(row.query);
    if (!normalizedQuery) continue;

    const significantTokens = Array.from(new Set(tokenizeSignificant(normalizedQuery)));
    if (significantTokens.length === 0) continue;

    const domainTokens = Array.from(
      new Set(tokenizeSignificant(normalizedQuery, { excludeGenericSeo: true })),
    );

    const explicitPath =
      row.path ?? (row.page ? normalizeInternalPath(row.page) ?? undefined : undefined);

    const target =
      (explicitPath ? byPath.get(explicitPath) : undefined) ??
      findBestTargetPage(significantTokens, domainTokens, prepared);

    if (!target) continue;

    const exactPhrasePresent = target.fullNormalized.includes(normalizedQuery);
    const missingTokens = significantTokens.filter(
      (token) => !target.fullTokenSet.has(token),
    );
    const matchedTokens = significantTokens.filter((token) =>
      target.fullTokenSet.has(token),
    );

    // Si la frase exacta está presente y no faltan tokens, ya está cubierta
    if (exactPhrasePresent && missingTokens.length === 0) continue;
    // Si solo es 1 token y ya existe en el corpus, está cubierta
    if (significantTokens.length === 1 && missingTokens.length === 0) continue;

    const reason: InvisibleKeywordFinding['reason'] =
      missingTokens.length > 0 ? 'missing_tokens' : 'missing_exact_phrase';

    const weight = reason === 'missing_tokens' ? 1.5 : 1.0;
    const opportunityScore = Number(
      (row.impressions * weight * Math.max(0.1, 1 - row.ctr)).toFixed(2),
    );

    findings.push({
      query: row.query,
      normalizedQuery,
      targetPath: target.path,
      targetTitle: target.title,
      impressions: row.impressions,
      clicks: row.clicks,
      ctr: row.ctr,
      position: row.position,
      exactPhrasePresent,
      missingTokens,
      matchedTokens,
      reason,
      opportunityScore,
    });
  }

  findings.sort(
    (a, b) =>
      b.opportunityScore - a.opportunityScore ||
      b.impressions - a.impressions ||
      a.query.localeCompare(b.query),
  );

  return findings.slice(0, maxResults);
}

// ============================================
// 4. Detector de Canibalizaciones (GSC + Estático)
// ============================================

export type CannibalizationSeverity = 'ALTA' | 'MEDIA';

export interface GscCannibalizationUrl {
  path: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
  impressionShare: number;
}

export interface GscCannibalizationFinding {
  mode: 'gsc';
  query: string;
  totalImpressions: number;
  totalClicks: number;
  urls: GscCannibalizationUrl[];
  secondaryShare: number;
  severity: CannibalizationSeverity;
}

export interface StaticCatalogPage {
  path: string;
  title: string;
  seoTitle?: string;
  keywords?: string[];
  type?: 'calculator' | 'article' | 'guia' | 'page';
}

export interface StaticCannibalizationFinding {
  mode: 'static';
  urlA: string;
  titleA: string;
  typeA?: StaticCatalogPage['type'];
  urlB: string;
  titleB: string;
  typeB?: StaticCatalogPage['type'];
  jaccard: number;
  sharedTokens: string[];
  severity: CannibalizationSeverity;
}

export type CannibalizationFinding =
  | GscCannibalizationFinding
  | StaticCannibalizationFinding;

export interface CannibalizationOptions {
  /** Modo GSC: impresiones mínimas totales de la query (default 20). */
  minImpressions?: number;
  /** Modo GSC: impresiones mínimas para que una URL secundaria cuente (default 5). */
  minUrlImpressions?: number;
  /** Modo estático: similitud Jaccard mínima (default 0.4). */
  minJaccard?: number;
  /** Modo estático: mínimo de tokens significativos compartidos (default 2). */
  minSharedTokens?: number;
}

function isGscQueryPageRow(item: unknown): item is GscRow {
  if (!item || typeof item !== 'object') return false;
  const record = item as Record<string, unknown>;
  return (
    typeof record.query === 'string' &&
    typeof record.impressions === 'number' &&
    (typeof record.page === 'string' || typeof record.path === 'string')
  );
}

export function detectGscCannibalization(
  rows: GscRow[],
  options: CannibalizationOptions = {},
): GscCannibalizationFinding[] {
  const minImpressions = options.minImpressions ?? 20;
  const minUrlImpressions = options.minUrlImpressions ?? 5;

  const grouped = new Map<
    string,
    {
      displayQuery: string;
      urls: Map<
        string,
        { clicks: number; impressions: number; weightedPos: number }
      >;
    }
  >();

  for (const row of rows) {
    if (!row.query) continue;
    const rawPath = row.path ?? (row.page ? normalizeInternalPath(row.page) : null);
    if (!rawPath) continue;

    const key = normalizeText(row.query);
    if (!key) continue;

    let entry = grouped.get(key);
    if (!entry) {
      entry = { displayQuery: row.query, urls: new Map() };
      grouped.set(key, entry);
    }

    const prev = entry.urls.get(rawPath) ?? {
      clicks: 0,
      impressions: 0,
      weightedPos: 0,
    };
    prev.clicks += row.clicks;
    prev.impressions += row.impressions;
    prev.weightedPos += row.position * Math.max(1, row.impressions);
    entry.urls.set(rawPath, prev);
  }

  const findings: GscCannibalizationFinding[] = [];

  for (const [, group] of Array.from(grouped.entries())) {
    const activeUrls = Array.from(group.urls.entries())
      .filter(([, stats]) => stats.impressions >= minUrlImpressions)
      .sort((a, b) => b[1].impressions - a[1].impressions);

    if (activeUrls.length < 2) continue;

    const totalImpressions = activeUrls.reduce(
      (acc, [, stats]) => acc + stats.impressions,
      0,
    );
    if (totalImpressions < minImpressions) continue;

    const totalClicks = activeUrls.reduce((acc, [, stats]) => acc + stats.clicks, 0);

    const urls: GscCannibalizationUrl[] = activeUrls.map(([path, stats]) => ({
      path,
      clicks: stats.clicks,
      impressions: stats.impressions,
      ctr: stats.impressions > 0 ? Number((stats.clicks / stats.impressions).toFixed(4)) : 0,
      position: Number(
        (stats.weightedPos / Math.max(1, stats.impressions)).toFixed(2),
      ),
      impressionShare: Number((stats.impressions / totalImpressions).toFixed(4)),
    }));

    const topShare = urls[0].impressionShare;
    const secondShare = urls[1].impressionShare;
    const secondaryShare = Number((1 - topShare).toFixed(4));

    const severity: CannibalizationSeverity =
      secondShare >= 0.25 ||
      (urls.length >= 3 && topShare < 0.7) ||
      (totalImpressions >= 500 && secondShare >= 0.15)
        ? 'ALTA'
        : 'MEDIA';

    findings.push({
      mode: 'gsc',
      query: group.displayQuery,
      totalImpressions,
      totalClicks,
      urls,
      secondaryShare,
      severity,
    });
  }

  findings.sort((a, b) => {
    if (a.severity !== b.severity) return a.severity === 'ALTA' ? -1 : 1;
    return b.totalImpressions - a.totalImpressions;
  });

  return findings;
}

export function detectStaticCannibalization(
  pages: StaticCatalogPage[],
  options: CannibalizationOptions = {},
): StaticCannibalizationFinding[] {
  const minJaccard = options.minJaccard ?? 0.4;
  const minSharedTokens = options.minSharedTokens ?? 2;

  const prepared = pages.map((page) => {
    const primaryTitle = page.seoTitle ?? page.title;
    const text = [primaryTitle, page.title, ...(page.keywords ?? [])].join(' ');
    const tokens = new Set(
      tokenizeSignificant(text, { excludeGenericSeo: true, minLength: 2 }),
    );
    return { page, primaryTitle, tokens };
  });

  const findings: StaticCannibalizationFinding[] = [];

  for (let i = 0; i < prepared.length; i++) {
    const a = prepared[i];
    if (a.tokens.size < minSharedTokens) continue;

    for (let j = i + 1; j < prepared.length; j++) {
      const b = prepared[j];
      if (b.tokens.size < minSharedTokens) continue;
      if (a.page.path === b.page.path) continue;

      const shared: string[] = [];
      for (const token of Array.from(a.tokens)) {
        if (b.tokens.has(token)) shared.push(token);
      }

      if (shared.length < minSharedTokens) continue;

      const unionSize = a.tokens.size + b.tokens.size - shared.length;
      const jaccard = unionSize > 0 ? shared.length / unionSize : 0;

      if (jaccard < minJaccard) continue;

      const severity: CannibalizationSeverity = jaccard >= 0.6 ? 'ALTA' : 'MEDIA';

      findings.push({
        mode: 'static',
        urlA: a.page.path,
        titleA: a.primaryTitle,
        typeA: a.page.type,
        urlB: b.page.path,
        titleB: b.primaryTitle,
        typeB: b.page.type,
        jaccard: Number(jaccard.toFixed(4)),
        sharedTokens: shared.sort(),
        severity,
      });
    }
  }

  findings.sort((a, b) => {
    if (a.severity !== b.severity) return a.severity === 'ALTA' ? -1 : 1;
    return b.jaccard - a.jaccard || a.urlA.localeCompare(b.urlA);
  });

  return findings;
}

export function detectCannibalization(
  rowsOrPages: GscRow[] | StaticCatalogPage[],
  options: CannibalizationOptions = {},
): CannibalizationFinding[] {
  if (rowsOrPages.length === 0) return [];
  if (isGscQueryPageRow(rowsOrPages[0])) {
    return detectGscCannibalization(rowsOrPages as GscRow[], options);
  }
  return detectStaticCannibalization(rowsOrPages as StaticCatalogPage[], options);
}

// ============================================
// 5. Scorer GEO Readiness (0–100 pts)
// ============================================

export interface GeoDocumentInput {
  path: string;
  seoTitle: string;
  noIndex?: boolean;
  /** Respuesta directa / QuickAnswer explícito arriba del fold. */
  leadText?: string;
  /** Descripción o primer párrafo fallback si no existe lead dedicado. */
  fallbackLeadText?: string;
  /** Texto plano completo del cuerpo de la página. */
  bodyText: string;
  /** HTML opcional para detectar enlaces oficiales o preguntas en encabezados. */
  bodyHtml?: string;
  /** URLs de fuentes oficiales estructuradas de la página. */
  sourceUrls?: string[];
  /** FAQs o respuestas cortas estructuradas. */
  faq?: Array<{ question: string; answer: string }>;
  /** Hechos obligatorios esperados por un prompt del benchmark GEO. */
  mustContainFacts?: string[];
}

export interface GeoReadinessBreakdown {
  directAnswer: number;    // max 25
  concreteData: number;    // max 20
  officialSources: number; // max 20
  structuredFaq: number;   // max 20
  seoTitleClean: number;   // max 15
}

export interface GeoReadinessResult {
  path: string;
  score: number;
  breakdown: GeoReadinessBreakdown;
  gaps: string[];
  officialSourcesFound: string[];
  concreteMarkersFound: string[];
  factsMatched: string[];
  factsMissing: string[];
}

export function scoreGeoReadiness(doc: GeoDocumentInput): GeoReadinessResult {
  const gaps: string[] = [];

  // (a) Respuesta directa / lead claro arriba (25 pts)
  const cleanLead = stripHtml(doc.leadText ?? '');
  const cleanFallback = stripHtml(doc.fallbackLeadText ?? '');
  let directAnswer = 0;

  if (cleanLead.length >= 60) {
    directAnswer = 25;
  } else if (cleanLead.length >= 25) {
    directAnswer = 15;
    gaps.push('Lead directo demasiado breve (<60 caracteres)');
  } else if (cleanFallback.length >= 80) {
    directAnswer = 15;
    gaps.push('Sin QuickAnswer/lead directo dedicado arriba (solo descripción fallback)');
  } else {
    directAnswer = 0;
    gaps.push('Falta respuesta directa / lead claro arriba del fold');
  }

  // (b) Presencia de cifras concretas: $, %, UF, UTM o fechas 2026/2027 (20 pts)
  const fullText = `${cleanLead} ${cleanFallback} ${stripHtml(doc.bodyText)} ${
    doc.bodyHtml ? stripHtml(doc.bodyHtml) : ''
  } ${(doc.faq ?? []).map((f) => `${f.question} ${f.answer}`).join(' ')}`;

  const concreteMarkersFound: string[] = [];
  if (/\$\s?\d/.test(fullText)) concreteMarkersFound.push('$');
  if (/\d+(?:[.,]\d+)?\s?%/.test(fullText)) concreteMarkersFound.push('%');
  if (/\b(?:UF|UTM|UTA|IMM)\b/.test(fullText)) concreteMarkersFound.push('UF/UTM');
  if (/\b202[67]\b/.test(fullText)) concreteMarkersFound.push('2026/2027');

  let concreteData = 0;
  if (concreteMarkersFound.length >= 3) concreteData = 20;
  else if (concreteMarkersFound.length === 2) concreteData = 14;
  else if (concreteMarkersFound.length === 1) concreteData = 8;
  else concreteData = 0;

  if (concreteData < 20) {
    const missingMarkers = ['$', '%', 'UF/UTM', '2026/2027'].filter(
      (m) => !concreteMarkersFound.includes(m),
    );
    gaps.push(`Faltan cifras/fechas concretas (${missingMarkers.join(', ')})`);
  }

  // (c) Fuentes oficiales primarias enlazadas (20 pts)
  const candidateUrls = new Set<string>(doc.sourceUrls ?? []);
  if (doc.bodyHtml) {
    for (const url of extractExternalUrls(doc.bodyHtml)) candidateUrls.add(url);
  }
  for (const url of extractExternalUrls(doc.bodyText)) candidateUrls.add(url);

  const officialSourcesFound = Array.from(candidateUrls).filter((url) =>
    isOfficialChileanSource(url),
  );

  let officialSources = 0;
  if (officialSourcesFound.length >= 2) officialSources = 20;
  else if (officialSourcesFound.length === 1) {
    officialSources = 12;
    gaps.push('Solo 1 fuente oficial primaria enlazada (ideal >=2)');
  } else {
    officialSources = 0;
    gaps.push('Sin fuentes oficiales primarias (.gob.cl / sii.cl / bcentral.cl / bcn.cl)');
  }

  // (d) FAQ / preguntas directas estructuradas (20 pts)
  const faqCount = (doc.faq ?? []).filter(
    (item) => item.question.trim().length > 0 && item.answer.trim().length > 0,
  ).length;
  const questionMarksInBody = (fullText.match(/¿[^?]{10,160}\?/g) ?? []).length;

  let structuredFaq = 0;
  if (faqCount >= 3) {
    structuredFaq = 20;
  } else if (faqCount >= 1) {
    structuredFaq = 12;
    gaps.push(`FAQ limitado (${faqCount} pregunta(s); ideal >=3)`);
  } else if (questionMarksInBody >= 2) {
    structuredFaq = 10;
    gaps.push('Preguntas en texto pero sin bloque FAQ estructurado (JSON-LD FAQPage)');
  } else {
    structuredFaq = 0;
    gaps.push('Sin FAQ ni preguntas directas estructuradas');
  }

  // (e) Título SEO limpio <=60 chars y sin noIndex (15 pts)
  const trimmedTitle = (doc.seoTitle ?? '').trim();
  let seoTitleClean = 0;
  if (doc.noIndex) {
    seoTitleClean = 0;
    gaps.push('Página marcada noIndex (excluida de buscadores y citas IA)');
  } else if (trimmedTitle.length > 0 && trimmedTitle.length <= 60) {
    seoTitleClean = 15;
  } else if (trimmedTitle.length > 60 && trimmedTitle.length <= 70) {
    seoTitleClean = 8;
    gaps.push(`Título SEO ligeramente largo (${trimmedTitle.length} chars > 60)`);
  } else {
    seoTitleClean = 0;
    gaps.push(
      trimmedTitle.length === 0
        ? 'Título SEO vacío'
        : `Título SEO demasiado largo (${trimmedTitle.length} chars > 60)`,
    );
  }

  // Verificación opcional de hechos del prompt GEO
  const normalizedFull = normalizeText(`${trimmedTitle} ${fullText}`);
  const factsMatched: string[] = [];
  const factsMissing: string[] = [];
  for (const fact of doc.mustContainFacts ?? []) {
    const normFact = normalizeText(fact);
    if (!normFact) continue;
    if (normalizedFull.includes(normFact)) {
      factsMatched.push(fact);
    } else {
      factsMissing.push(fact);
    }
  }

  const score =
    directAnswer + concreteData + officialSources + structuredFaq + seoTitleClean;

  return {
    path: doc.path,
    score,
    breakdown: {
      directAnswer,
      concreteData,
      officialSources,
      structuredFaq,
      seoTitleClean,
    },
    gaps,
    officialSourcesFound,
    concreteMarkersFound,
    factsMatched,
    factsMissing,
  };
}
