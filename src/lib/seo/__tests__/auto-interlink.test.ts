// @vitest-environment jsdom

import { describe, expect, it } from 'vitest';

import { articles } from '@/data/articles';
import { calculators } from '@/data/calculators';
import { guias } from '@/data/guias';
import {
  AUTO_INTERLINK_RULES,
  autoInterlinkGuideSections,
  extractExistingHrefs,
  injectContextualLinks,
  normalizeInternalPath,
} from '../auto-interlink';

function countAnchorTags(html: string): { open: number; close: number } {
  const open = (html.match(/<a(?:\s|>)/gi) ?? []).length;
  const close = (html.match(/<\/a\s*>/gi) ?? []).length;
  return { open, close };
}

function assertDomIntegrity(html: string, expectedAutoCount: number) {
  const doc = new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html');
  const autoLinks = Array.from(doc.querySelectorAll<HTMLAnchorElement>('a[data-interlink="auto"]'));

  expect(autoLinks).toHaveLength(expectedAutoCount);

  const forbiddenAncestors =
    'a, h1, h2, h3, h4, h5, h6, code, pre, script, style, button, summary, thead, th, figcaption, option, textarea, title';

  for (const link of autoLinks) {
    expect(link.classList.contains('auto-interlink')).toBe(true);
    expect(link.getAttribute('rel')).toBeNull();
    expect(link.getAttribute('href')?.startsWith('/')).toBe(true);
    expect(link.textContent?.trim().length).toBeGreaterThan(0);

    // Ningún enlace auto-inyectado debe estar anidado dentro de otro <a> ni etiqueta prohibida
    const parent = link.parentElement;
    expect(parent?.closest(forbiddenAncestors)).toBeNull();
  }
}

describe('AUTO_INTERLINK_RULES — integridad contra el catálogo real', () => {
  it('define al menos 35 reglas con IDs y hrefs únicos y frases válidas', () => {
    expect(AUTO_INTERLINK_RULES.length).toBeGreaterThanOrEqual(35);

    const ids = new Set<string>();
    const hrefs = new Set<string>();

    for (const rule of AUTO_INTERLINK_RULES) {
      expect(rule.id.trim().length).toBeGreaterThan(0);
      expect(ids.has(rule.id)).toBe(false);
      ids.add(rule.id);

      expect(rule.href.startsWith('/')).toBe(true);
      expect(rule.href.endsWith('/')).toBe(false);
      expect(hrefs.has(rule.href)).toBe(false);
      hrefs.add(rule.href);

      expect(rule.phrases.length).toBeGreaterThan(0);
      for (const phrase of rule.phrases) {
        expect(phrase.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('el 100% de los href existen en calculators.ts, articles.ts o guias.ts y NO tienen noIndex: true', () => {
    const calculatorBySlug = new Map(calculators.map((c) => [c.slug, c]));
    const articleSlugs = new Set(articles.map((a) => a.slug));
    const guiaSlugs = new Set(guias.map((g) => g.slug));

    for (const rule of AUTO_INTERLINK_RULES) {
      if (rule.href.startsWith('/calculadoras/')) {
        const slug = rule.href.slice('/calculadoras/'.length);
        const calc = calculatorBySlug.get(slug);
        expect(calc, `Calculadora inexistente en regla ${rule.id}: ${rule.href}`).toBeDefined();
        expect(
          calc?.noIndex,
          `Calculadora noIndex prohibida en regla ${rule.id}: ${rule.href}`,
        ).not.toBe(true);
      } else if (rule.href.startsWith('/blog/')) {
        const slug = rule.href.slice('/blog/'.length);
        expect(
          articleSlugs.has(slug),
          `Artículo inexistente en regla ${rule.id}: ${rule.href}`,
        ).toBe(true);
      } else if (rule.href.startsWith('/guias/')) {
        const slug = rule.href.slice('/guias/'.length);
        expect(guiaSlugs.has(slug), `Guía inexistente en regla ${rule.id}: ${rule.href}`).toBe(
          true,
        );
      } else {
        throw new Error(`Ruta no reconocida en regla ${rule.id}: ${rule.href}`);
      }
    }

    // Comprobación explícita de que ninguna calculadora noIndex (como calculadora-pgu) fue incluida
    const noIndexHrefs = new Set(
      calculators.filter((c) => c.noIndex).map((c) => `/calculadoras/${c.slug}`),
    );
    expect(noIndexHrefs.has('/calculadoras/calculadora-pgu')).toBe(true);
    for (const rule of AUTO_INTERLINK_RULES) {
      expect(noIndexHrefs.has(rule.href)).toBe(false);
    }
  });
});

describe('normalizeInternalPath y extractExistingHrefs', () => {
  it('normaliza rutas relativas, URLs absolutas, trailing slash, query y hash', () => {
    expect(normalizeInternalPath('/calculadoras/calculadora-finiquito/')).toBe(
      '/calculadoras/calculadora-finiquito',
    );
    expect(normalizeInternalPath('/calculadoras/calculadora-finiquito#faq')).toBe(
      '/calculadoras/calculadora-finiquito',
    );
    expect(normalizeInternalPath('/calculadoras/calculadora-finiquito?utm_source=blog#top')).toBe(
      '/calculadoras/calculadora-finiquito',
    );
    expect(
      normalizeInternalPath('https://calculadorachile.cl/calculadoras/calculadora-iva/'),
    ).toBe('/calculadoras/calculadora-iva');
    expect(normalizeInternalPath('#ancla-interna')).toBeNull();
    expect(normalizeInternalPath('mailto:hola@calculadorachile.cl')).toBeNull();
    expect(normalizeInternalPath('tel:+56912345678')).toBeNull();
  });

  it('extrae hrefs existentes solo desde etiquetas <a>', () => {
    const html = `
      <p>Ver <a href="https://calculadorachile.cl/calculadoras/calculadora-finiquito/#tabla">aquí</a>
      y <a class="x" href='/calculadoras/calculadora-iva?ref=1'>IVA</a>.</p>
      <p>Texto plano con href="/calculadoras/calculadora-uf-clp"</p>
    `;
    const hrefs = extractExistingHrefs(html);
    expect(hrefs.has('/calculadoras/calculadora-finiquito')).toBe(true);
    expect(hrefs.has('/calculadoras/calculadora-iva')).toBe(true);
    expect(hrefs.has('/calculadoras/calculadora-uf-clp')).toBe(false);
  });
});

describe('injectContextualLinks — seguridad HTML, límites y Unicode español', () => {
  it('no inyecta dentro de <a>, <h2>, <h3>, <code>, <pre>, <thead>, <th>, <summary>, <button>, <figcaption>, <script>, <style>', () => {
    const html = `
      <h1>Cómo revisar tu finiquito</h1>
      <h2>Cálculo del finiquito y sueldo líquido</h2>
      <h3>Detalle de boleta de honorarios</h3>
      <p>Mira la <a href="/otra-ruta">guía de finiquito y sueldo líquido</a>.</p>
      <p>Fórmula en <code>finiquito + sueldo líquido</code></p>
      <pre>boleta de honorarios = bruto * 0.8475</pre>
      <table>
        <thead><tr><th>Finiquito</th><th>Sueldo líquido</th></tr></thead>
        <tbody><tr><th>Gratificación legal</th><td>Texto normal sobre licencia médica.</td></tr></tbody>
      </table>
      <details><summary>Qué pasa con el seguro de cesantía</summary></details>
      <button>Calcular finiquito</button>
      <figure><figcaption>Ejemplo de permiso de circulación</figcaption></figure>
      <script>const x = "finiquito";</script>
      <style>/* finiquito */</style>
    `;

    const result = injectContextualLinks(html, {
      currentPath: '/blog/prueba',
      maxLinks: 10,
    });

    // Solo "licencia médica" está dentro de <td> permitido
    expect(result.insertedTargets).toEqual(['/calculadoras/calculadora-licencia-medica']);
    expect(result.html).toContain(
      '<td>Texto normal sobre <a href="/calculadoras/calculadora-licencia-medica" class="auto-interlink" data-interlink="auto">licencia médica</a>.</td>',
    );
    assertDomIntegrity(result.html, 1);
  });

  it('no corrompe atributos HTML (alt, title, href, data-*) ni comentarios HTML', () => {
    const html = `
      <!-- finiquito y sueldo líquido en comentario -->
      <img src="/img.png" alt="Ejemplo de finiquito y sueldo líquido" title="Calcular finiquito > $500.000" />
      <div data-label="boleta de honorarios" title="seguro de cesantía">
        <p>Puedes estimar tu finiquito antes de firmar.</p>
      </div>
    `;

    const result = injectContextualLinks(html, {
      currentPath: '/blog/prueba',
      maxLinks: 4,
    });

    expect(result.insertedTargets).toEqual(['/calculadoras/calculadora-finiquito']);
    expect(result.html).toContain('<!-- finiquito y sueldo líquido en comentario -->');
    expect(result.html).toContain('alt="Ejemplo de finiquito y sueldo líquido"');
    expect(result.html).toContain('title="Calcular finiquito > $500.000"');
    expect(result.html).toContain('data-label="boleta de honorarios"');
    expect(result.html).toContain('title="seguro de cesantía"');
    expect(result.html).toContain(
      '<p>Puedes estimar tu <a href="/calculadoras/calculadora-finiquito" class="auto-interlink" data-interlink="auto">finiquito</a> antes de firmar.</p>',
    );
    assertDomIntegrity(result.html, 1);
  });

  it('respeta maxLinks, prioriza reglas principales y enlaza solo la primera mención', () => {
    const html = `
      <p>Si te despiden, revisa el finiquito (un finiquito mal calculado se puede reservar),
      el seguro de cesantía, tu sueldo líquido, la boleta de honorarios,
      la gratificación legal y el aguinaldo.</p>
    `;

    const result = injectContextualLinks(html, {
      currentPath: '/blog/prueba',
      maxLinks: 3,
    });

    expect(result.insertedTargets).toEqual([
      '/calculadoras/calculadora-finiquito',
      '/calculadoras/calculadora-seguro-cesantia',
      '/calculadoras/calculadora-sueldo-liquido',
    ]);
    // Segunda mención de finiquito queda sin enlace
    expect(result.html).toContain('(un finiquito mal calculado se puede reservar)');
    assertDomIntegrity(result.html, 3);
  });

  it('no duplica destinos ya enlazados manualmente (con o sin dominio, hash o trailing slash)', () => {
    const html = `
      <p>Calcula tu finiquito y tu sueldo líquido en nuestra herramienta.</p>
      <p>También revisa <a href="https://calculadorachile.cl/calculadoras/calculadora-finiquito/#ejemplo">la calculadora de finiquito</a>
      y <a href="/calculadoras/calculadora-sueldo-liquido/">sueldo líquido</a>.</p>
      <p>Además puedes consultar tu gratificación legal.</p>
    `;

    const result = injectContextualLinks(html, {
      currentPath: '/blog/prueba',
      maxLinks: 4,
    });

    expect(result.insertedTargets).toEqual(['/calculadoras/calculadora-gratificacion-legal']);
    assertDomIntegrity(result.html, 1);
  });

  it('nunca se auto-enlaza a currentPath ni enlaza destinos en excludedTargets o usedTargets', () => {
    const html = `
      <p>Revisa el calendario de revisión técnica, los feriados 2027,
      el finiquito y tu sueldo líquido.</p>
    `;

    const sharedUsed = new Set<string>(['/calculadoras/calculadora-finiquito/']);
    const excluded = new Set<string>(['/guias/feriados-chile-2027#tabla']);

    const result = injectContextualLinks(html, {
      currentPath: '/blog/revision-tecnica-chile-2027-calendario-patente/',
      maxLinks: 4,
      usedTargets: sharedUsed,
      excludedTargets: excluded,
    });

    expect(result.insertedTargets).toEqual(['/calculadoras/calculadora-sueldo-liquido']);
    expect(sharedUsed.has('/calculadoras/calculadora-sueldo-liquido')).toBe(true);
  });

  it('preserva tildes, mayúsculas y respeta límites de palabra Unicode español', () => {
    const html = `
      <p>Los finiquitos y el aguinaldos parcial no deben enlazar como palabra parcial.</p>
      <p>En cambio, FINIQUITO, Seguro de Cesantía, Operación Renta y Pensión Alimenticia sí.</p>
    `;

    const result = injectContextualLinks(html, {
      currentPath: '/blog/prueba',
      maxLinks: 4,
    });

    expect(result.insertedTargets).toEqual([
      '/calculadoras/calculadora-finiquito',
      '/calculadoras/calculadora-seguro-cesantia',
      '/calculadoras/calculadora-operacion-renta',
      '/calculadoras/calculadora-pension-alimenticia',
    ]);
    expect(result.html).toContain('Los finiquitos y el aguinaldos parcial');
    expect(result.html).toContain('>FINIQUITO</a>');
    expect(result.html).toContain('>Seguro de Cesantía</a>');
    expect(result.html).toContain('>Operación Renta</a>');
    expect(result.html).toContain('>Pensión Alimenticia</a>');
    assertDomIntegrity(result.html, 4);
  });
});

describe('autoInterlinkGuideSections', () => {
  it('comparte usedTargets y existingHrefs global entre secciones y respeta maxLinksPerSection y maxLinksTotal', () => {
    const originalSections = [
      {
        id: 'sec-1',
        title: 'Sección 1',
        level: 2 as const,
        html: '<p>Revisa tu finiquito, tu sueldo líquido, la boleta de honorarios y las horas extra.</p>',
      },
      {
        id: 'sec-2',
        title: 'Sección 2',
        level: 2 as const,
        html: '<p>En esta sección vuelve a aparecer sueldo líquido, licencia médica, gratificación legal y tope imponible.</p>',
      },
      {
        id: 'sec-3',
        title: 'Sección 3',
        level: 3 as const,
        html: '<p>Aquí ya existe <a href="/calculadoras/calculadora-finiquito">enlace manual a finiquito</a>, más permiso de circulación y patente comercial.</p>',
      },
    ];

    const snapshotBefore = JSON.stringify(originalSections);

    const { sections, insertedTargets } = autoInterlinkGuideSections(originalSections, {
      currentPath: '/guias/mi-guia',
      maxLinksPerSection: 2,
      maxLinksTotal: 4,
    });

    // No muta la entrada ni altera ids/titles/levels
    expect(JSON.stringify(originalSections)).toBe(snapshotBefore);
    expect(sections.map((s) => ({ id: s.id, title: s.title, level: s.level }))).toEqual([
      { id: 'sec-1', title: 'Sección 1', level: 2 },
      { id: 'sec-2', title: 'Sección 2', level: 2 },
      { id: 'sec-3', title: 'Sección 3', level: 3 },
    ]);

    // finiquito estaba enlazado manualmente en sec-3 => bloqueado globalmente incluso en sec-1
    expect(insertedTargets).not.toContain('/calculadoras/calculadora-finiquito');
    // Tope global = 4 (2 en sec-1 + 2 en sec-2, 0 en sec-3)
    expect(insertedTargets).toHaveLength(4);
    expect(new Set(insertedTargets).size).toBe(4);
    expect(sections[0].html).toContain('/calculadoras/calculadora-sueldo-liquido');
    expect(sections[0].html).toContain('/calculadoras/calculadora-boleta-honorarios');
    expect(sections[1].html).not.toContain('data-interlink="auto">sueldo líquido</a>');
    expect(sections[2].html).not.toContain('data-interlink="auto"');
  });
});

describe('Validación sobre el corpus real de artículos y guías del repositorio', () => {
  it('procesa todos los artículos reales sin romper HTML, sin auto-enlaces ni duplicados', () => {
    let totalInserted = 0;

    for (const article of articles) {
      const currentPath = `/blog/${article.slug}`;
      const beforeAnchors = countAnchorTags(article.content);
      const existingHrefs = extractExistingHrefs(article.content);

      const result = injectContextualLinks(article.content, {
        currentPath,
        maxLinks: 4,
      });

      const afterAnchors = countAnchorTags(result.html);

      expect(result.insertedTargets.length, article.slug).toBeLessThanOrEqual(4);
      expect(new Set(result.insertedTargets).size, article.slug).toBe(
        result.insertedTargets.length,
      );
      expect(result.insertedTargets, article.slug).not.toContain(currentPath);

      for (const target of result.insertedTargets) {
        expect(existingHrefs.has(normalizeInternalPath(target)!), `${article.slug} -> ${target}`).toBe(
          false,
        );
      }

      expect(afterAnchors.open - beforeAnchors.open, article.slug).toBe(
        result.insertedTargets.length,
      );
      expect(afterAnchors.close - beforeAnchors.close, article.slug).toBe(
        result.insertedTargets.length,
      );

      assertDomIntegrity(result.html, result.insertedTargets.length);
      totalInserted += result.insertedTargets.length;
    }

    expect(totalInserted).toBeGreaterThan(0);
  });

  it('procesa todas las guías reales sin romper HTML, sin auto-enlaces ni duplicados', () => {
    let totalInserted = 0;

    for (const guia of guias) {
      const currentPath = `/guias/${guia.slug}`;
      const existingGuideHrefs = new Set<string>();
      for (const sec of guia.sections) {
        for (const href of extractExistingHrefs(sec.html)) {
          existingGuideHrefs.add(href);
        }
      }

      const result = autoInterlinkGuideSections(guia.sections, {
        currentPath,
        maxLinksPerSection: 2,
        maxLinksTotal: 6,
      });

      expect(result.sections).toHaveLength(guia.sections.length);
      expect(result.insertedTargets.length, guia.slug).toBeLessThanOrEqual(6);
      expect(new Set(result.insertedTargets).size, guia.slug).toBe(result.insertedTargets.length);
      expect(result.insertedTargets, guia.slug).not.toContain(currentPath);

      for (const target of result.insertedTargets) {
        expect(
          existingGuideHrefs.has(normalizeInternalPath(target)!),
          `${guia.slug} -> ${target}`,
        ).toBe(false);
      }

      result.sections.forEach((processed, idx) => {
        const original = guia.sections[idx];
        expect(processed.id).toBe(original.id);
        expect(processed.title).toBe(original.title);
        expect(processed.level).toBe(original.level);

        const beforeAnchors = countAnchorTags(original.html);
        const afterAnchors = countAnchorTags(processed.html);
        const deltaOpen = afterAnchors.open - beforeAnchors.open;
        const deltaClose = afterAnchors.close - beforeAnchors.close;

        expect(deltaOpen, `${guia.slug}#${processed.id}`).toBe(deltaClose);
        expect(deltaOpen, `${guia.slug}#${processed.id}`).toBeLessThanOrEqual(2);
        assertDomIntegrity(processed.html, deltaOpen);
      });

      totalInserted += result.insertedTargets.length;
    }

    expect(totalInserted).toBeGreaterThan(0);
  });
});
