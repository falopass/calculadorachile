import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { articles } from '@/data/articles';
import { calculators } from '@/data/calculators';
import { guias } from '@/data/guias';
import {
  computeInternalPageRank,
  detectCannibalization,
  findInvisibleKeywords,
  parseGscCsv,
  scoreGeoReadiness,
} from '@/lib/seo/intelligence-core';

describe('computeInternalPageRank', () => {
  it('converge, conserva masa total igual a 1 y rankea más alto al nodo más enlazado', () => {
    const nodes = ['/', '/dinero', '/blog-1', '/blog-2', '/blog-3'];
    const edges = [
      { from: '/', to: '/dinero' },
      { from: '/', to: '/blog-1' },
      { from: '/', to: '/blog-2' },
      { from: '/', to: '/blog-3' },
      { from: '/blog-1', to: '/dinero' },
      { from: '/blog-2', to: '/dinero' },
      { from: '/blog-3', to: '/dinero' },
      // Duplicados y self-loop deben ignorarse por defecto
      { from: '/blog-1', to: '/dinero' },
      { from: '/dinero', to: '/dinero' },
      { from: '/dinero', to: '/' },
    ];

    const result = computeInternalPageRank(nodes, edges);

    expect(result.converged).toBe(true);
    expect(result.iterations).toBeGreaterThan(0);

    const massSum = result.nodes.reduce((acc, n) => acc + n.rawScore, 0);
    expect(massSum).toBeCloseTo(1, 6);

    expect(result.nodes[0].url).toBe('/dinero');
    expect(result.nodes[0].score).toBe(100);
    expect(result.byUrl['/dinero'].inDegree).toBe(4);
    expect(result.byUrl['/blog-1'].inDegree).toBe(1);
    expect(result.orphans).toContain('/blog-1');
  });

  it('maneja dangling nodes redistribuyendo masa uniformemente sin perder masa', () => {
    const nodes = ['/', '/hub', '/dangling-a', '/dangling-b'];
    const edges = [
      { from: '/', to: '/hub' },
      { from: '/hub', to: '/dangling-a' },
      { from: '/hub', to: '/dangling-b' },
    ];

    const result = computeInternalPageRank(nodes, edges, { damping: 0.85 });

    expect(result.converged).toBe(true);
    expect(result.danglingNodes.sort()).toEqual(['/dangling-a', '/dangling-b']);

    const massSum = result.nodes.reduce((acc, n) => acc + n.rawScore, 0);
    expect(massSum).toBeCloseTo(1, 6);
    expect(result.byUrl['/dangling-a'].rawScore).toBeCloseTo(
      result.byUrl['/dangling-b'].rawScore,
      8,
    );
  });
});

describe('parseGscCsv', () => {
  it('parsea CSV en español con comillas, porcentajes con coma y decimales europeos', () => {
    const csv = [
      '\uFEFFConsultas principales,Clics,Impresiones,CTR,Posición',
      '"sueldo líquido, chile 2026",12,"1.250","2,03%","4,05"',
      'simulador cae,8,43,"18,6%","2,07"',
    ].join('\r\n');

    const parsed = parseGscCsv(csv);

    expect(parsed.kind).toBe('queries');
    expect(parsed.rows).toHaveLength(2);
    expect(parsed.rows[0]).toMatchObject({
      query: 'sueldo líquido, chile 2026',
      clicks: 12,
      impressions: 1250,
      ctrPercent: 2.03,
      position: 4.05,
    });
    expect(parsed.rows[0].ctr).toBeCloseTo(0.0203, 4);
    expect(parsed.rows[1].position).toBeCloseTo(2.07, 2);
  });

  it('parsea CSV en inglés (query+page y top pages) normalizando paths', () => {
    const csv = [
      'Query,Page,Clicks,Impressions,CTR,Position',
      'iva 19 chile,https://calculadorachile.cl/calculadoras/calculadora-iva,25,1100,2.27%,3.4',
      'calcular iva,https://calculadorachile.cl/guias/iva-boleta-honorarios-chile/,5,300,1.67%,7.1',
    ].join('\n');

    const parsed = parseGscCsv(csv);

    expect(parsed.kind).toBe('query-page');
    expect(parsed.rows[0]).toMatchObject({
      query: 'iva 19 chile',
      path: '/calculadoras/calculadora-iva',
      clicks: 25,
      impressions: 1100,
      ctrPercent: 2.27,
      position: 3.4,
    });
    expect(parsed.rows[1].path).toBe('/guias/iva-boleta-honorarios-chile');
  });
});

describe('findInvisibleKeywords', () => {
  const corpus = {
    '/calculadoras/calculadora-sueldo-part-time': {
      path: '/calculadoras/calculadora-sueldo-part-time',
      title: 'Calculadora de Sueldo Part-Time Chile 2026',
      h1: 'Sueldo mínimo part-time proporcional',
      keywords: ['sueldo part time', '30 horas', 'sueldo liquido'],
      faqText: '¿Cómo se calcula el sueldo part-time de 30 horas?',
      contentText:
        'Calcula tu sueldo líquido part-time de 30 horas semanales con descuentos AFP y Fonasa.',
    },
    '/calculadoras/calculadora-licencia-medica': {
      path: '/calculadoras/calculadora-licencia-medica',
      title: 'Calculadora de Licencia Médica Chile',
      h1: 'Subsidio por incapacidad laboral',
      keywords: ['licencia medica', 'dias pagados'],
      contentText:
        'Estima el pago de tu licencia médica según remuneración neta y días de reposo.',
    },
  };

  it('ignora tildes y descarta queries ya presentes literalmente', () => {
    const findings = findInvisibleKeywords(
      [
        {
          query: 'sueldo líquido part-time',
          clicks: 5,
          impressions: 120,
          ctr: 0.04,
          ctrPercent: 4,
          position: 3.5,
        },
        {
          query: 'licencia médica carencia 3 días',
          clicks: 2,
          impressions: 240,
          ctr: 0.008,
          ctrPercent: 0.8,
          position: 7.2,
        },
        {
          query: 'query con pocas impresiones',
          clicks: 0,
          impressions: 10,
          ctr: 0,
          ctrPercent: 0,
          position: 15,
        },
      ],
      corpus,
      { minImpressions: 20 },
    );

    // "sueldo líquido part-time" ya aparece normalizado ("sueldo liquido part-time") -> descartado
    expect(findings.some((f) => f.query === 'sueldo líquido part-time')).toBe(false);
    // "query con pocas impresiones" (<20) -> descartado
    expect(findings.some((f) => f.query === 'query con pocas impresiones')).toBe(false);

    // "licencia médica carencia 3 días" falta "carencia" y "3" en la página de licencia
    expect(findings).toHaveLength(1);
    expect(findings[0].targetPath).toBe('/calculadoras/calculadora-licencia-medica');
    expect(findings[0].reason).toBe('missing_tokens');
    expect(findings[0].missingTokens).toEqual(expect.arrayContaining(['carencia', '3']));
  });
});

describe('detectCannibalization', () => {
  it('Modo 1 (GSC): detecta query compartida entre >=2 URLs con share y severidad ALTA/MEDIA', () => {
    const rows = [
      // Severidad ALTA (60% vs 40%)
      {
        query: 'sueldo part time 30 horas',
        path: '/calculadoras/calculadora-sueldo-part-time',
        clicks: 20,
        impressions: 600,
        ctr: 0.033,
        ctrPercent: 3.3,
        position: 4.1,
      },
      {
        query: 'sueldo part time 30 horas',
        path: '/blog/sueldo-part-time-30-horas-2026-minimo-proporcional',
        clicks: 5,
        impressions: 400,
        ctr: 0.0125,
        ctrPercent: 1.25,
        position: 6.8,
      },
      // Severidad MEDIA (85% vs 15%, <500 total impr)
      {
        query: 'calcular patente comercial',
        path: '/calculadoras/calculadora-patente-comercial',
        clicks: 15,
        impressions: 170,
        ctr: 0.088,
        ctrPercent: 8.8,
        position: 3.2,
      },
      {
        query: 'calcular patente comercial',
        path: '/blog/patente-comercial-2027-calcular',
        clicks: 1,
        impressions: 30,
        ctr: 0.033,
        ctrPercent: 3.3,
        position: 9.4,
      },
      // Sin canibalización (1 sola URL)
      {
        query: 'simulador cae',
        path: '/calculadoras/calculadora-credito-cae',
        clicks: 30,
        impressions: 500,
        ctr: 0.06,
        ctrPercent: 6,
        position: 2.1,
      },
    ];

    const findings = detectCannibalization(rows, { minImpressions: 20 });

    expect(findings).toHaveLength(2);
    expect(findings[0].mode).toBe('gsc');
    if (findings[0].mode === 'gsc') {
      expect(findings[0].query).toBe('sueldo part time 30 horas');
      expect(findings[0].severity).toBe('ALTA');
      expect(findings[0].urls[0].impressionShare).toBeCloseTo(0.6, 2);
      expect(findings[0].urls[1].impressionShare).toBeCloseTo(0.4, 2);
    }
    if (findings[1].mode === 'gsc') {
      expect(findings[1].query).toBe('calcular patente comercial');
      expect(findings[1].severity).toBe('MEDIA');
    }
  });

  it('Modo 2 (estático): detecta choques de intención por Jaccard e ignora pares no relacionados', () => {
    const pages = [
      {
        path: '/calculadoras/calculadora-sueldo-part-time',
        title: 'Sueldo Part Time 30 Horas',
        keywords: ['sueldo part time', '30 horas', 'minimo proporcional'],
        type: 'calculator' as const,
      },
      {
        path: '/blog/sueldo-part-time-30-horas-2026-minimo-proporcional',
        title: 'Sueldo Part Time 30 Horas: Mínimo Proporcional',
        keywords: ['sueldo part time', '30 horas', 'minimo proporcional'],
        type: 'article' as const,
      },
      {
        path: '/calculadoras/calculadora-iva',
        title: 'Calculadora IVA 19% Chile',
        keywords: ['iva 19', 'neto a bruto'],
        type: 'calculator' as const,
      },
    ];

    const findings = detectCannibalization(pages, { minJaccard: 0.4 });

    expect(findings).toHaveLength(1);
    expect(findings[0].mode).toBe('static');
    if (findings[0].mode === 'static') {
      expect(findings[0].severity).toBe('ALTA');
      expect(findings[0].jaccard).toBeGreaterThanOrEqual(0.6);
      expect(findings[0].sharedTokens).toEqual(
        expect.arrayContaining(['sueldo', 'part', 'time', '30', 'horas']),
      );
    }
  });
});

describe('scoreGeoReadiness y catálogo de 35 prompts GEO', () => {
  it('otorga 100/100 a una página con los 5 criterios completos y penaliza brechas', () => {
    const perfect = scoreGeoReadiness({
      path: '/calculadoras/calculadora-iva',
      seoTitle: 'Calculadora IVA 19% Chile: Neto a Bruto | CalculaChile',
      noIndex: false,
      leadText:
        'El IVA en Chile es de 19% según DL 825. Para obtener el bruto multiplica el valor neto por 1,19; por ejemplo, $100.000 netos equivalen a $119.000 brutos en 2026.',
      bodyText:
        'Valores vigentes 2026 con referencia en UTM y UF del Banco Central y normativa SII.',
      sourceUrls: [
        'https://www.sii.cl/preguntas_frecuentes/iva/001_030_0572.htm',
        'https://www.bcn.cl/leychile/navegar?idNorma=6369',
      ],
      faq: [
        { question: '¿Cómo sacar el IVA?', answer: 'Divide el monto bruto por 1,19.' },
        { question: '¿Cómo agregar el IVA?', answer: 'Multiplica el neto por 1,19.' },
        { question: '¿Cuál es la tasa vigente?', answer: '19% según DL 825.' },
      ],
      mustContainFacts: ['19%', '1,19', 'SII'],
    });

    expect(perfect.score).toBe(100);
    expect(perfect.gaps).toHaveLength(0);
    expect(perfect.factsMissing).toHaveLength(0);

    const weak = scoreGeoReadiness({
      path: '/calculadoras/ejemplo-debil',
      seoTitle:
        'Este es un título SEO excesivamente largo que supera los setenta caracteres fácilmente',
      noIndex: true,
      leadText: '',
      bodyText: 'Texto genérico sin cifras ni fuentes.',
      sourceUrls: ['https://example.com/blog-sin-autoridad'],
      faq: [],
    });

    expect(weak.score).toBe(0);
    expect(weak.gaps.length).toBeGreaterThanOrEqual(4);
  });

  it('valida que los 35 prompts de scripts/seo-geo-prompts.json tienen targetPath existentes e indexables', () => {
    const promptsFile = path.resolve(process.cwd(), 'scripts/seo-geo-prompts.json');
    const prompts = JSON.parse(fs.readFileSync(promptsFile, 'utf8')) as Array<{
      id: string;
      category: string;
      prompt: string;
      targetPath: string;
      mustContainFacts: string[];
    }>;

    expect(prompts).toHaveLength(35);

    const uniqueIds = new Set(prompts.map((p) => p.id));
    expect(uniqueIds.size).toBe(35);

    const validIndexablePaths = new Set<string>([
      ...calculators.filter((c) => !c.noIndex).map((c) => `/calculadoras/${c.slug}`),
      ...articles.map((a) => `/blog/${a.slug}`),
      ...guias.map((g) => `/guias/${g.slug}`),
    ]);

    for (const prompt of prompts) {
      expect(prompt.prompt.trim().length).toBeGreaterThan(15);
      expect(prompt.mustContainFacts.length).toBeGreaterThanOrEqual(2);
      expect(
        validIndexablePaths.has(prompt.targetPath),
        `targetPath inválido o noIndex: ${prompt.targetPath} (prompt ${prompt.id})`,
      ).toBe(true);
    }
  });
});
