import { describe, expect, it } from 'vitest';

import {
  EMBED_HEADERS_SOURCE,
  SITE_CONTENT_SECURITY_POLICY,
  SITE_HEADERS_SOURCE,
  WIDGET_HEADER_NAMES as names,
  getWidgetSecurityHeaderRules,
} from '@/lib/widget/security-headers';

describe('security headers del widget', () => {
  it('separa /embed del resto y conserva las protecciones existentes', () => {
    const rules = getWidgetSecurityHeaderRules();
    expect(rules).toHaveLength(2);
    const embedRule = rules.find((rule) => rule.source === EMBED_HEADERS_SOURCE);
    const siteRule = rules.find((rule) => rule.source === SITE_HEADERS_SOURCE);

    if (!embedRule || !siteRule) throw new Error('Faltan los matchers mutuamente excluyentes');

    const embed = Object.fromEntries(embedRule.headers.map(({ key, value }) => [key, value]));
    const site = Object.fromEntries(siteRule.headers.map(({ key, value }) => [key, value]));

    expect(embed).not.toHaveProperty(names.frame);
    expect(embed[names.csp]).toBe('frame-ancestors https:');
    expect(embed[names.robots]).toBe('noindex, follow');
    expect(site[names.frame]).toBe('SAMEORIGIN');
    expect(site[names.csp]).toBe(SITE_CONTENT_SECURITY_POLICY);
    expect(site).not.toHaveProperty(names.robots);

    for (const key of [names.contentType, names.referrer, names.transport, names.permissions]) {
      expect(site[key]).toBe(embed[key]);
      expect(site[key]).toBeTruthy();
    }
    expect(embed[names.contentType]).toBe('nosniff');
    expect(embed[names.referrer]).toBe('strict-origin-when-cross-origin');
    expect(embed[names.transport]).toBe('max-age=63072000; includeSubDomains; preload');
    expect(embed[names.permissions]).toBe(
      'camera=(), microphone=(), geolocation=(), interest-cohort=()',
    );

    for (const rule of [embedRule, siteRule]) {
      const keys = rule.headers.map(({ key }) => key);
      expect(new Set(keys).size).toBe(keys.length);
    }
  });

  it('limita la excepción HTTP de la vista previa a localhost en desarrollo', () => {
    const rules = getWidgetSecurityHeaderRules({ allowLocalDevelopment: true });
    const embedRule = rules.find((rule) => rule.source === EMBED_HEADERS_SOURCE);
    const csp = embedRule?.headers.find(({ key }) => key === names.csp)?.value;

    expect(csp).toBe('frame-ancestors https: http://localhost:* http://127.0.0.1:*');
    expect(
      getWidgetSecurityHeaderRules()[0].headers.find(({ key }) => key === names.csp)?.value,
    ).toBe('frame-ancestors https:');
  });

  it('excluye toda la familia /embed sin excluir rutas que solo comparten el prefijo', () => {
    const matchesSite = new RegExp(`^${SITE_HEADERS_SOURCE}$`);
    for (const path of ['/', '/widget', '/calculadoras/calculadora-uf-clp', '/embedly']) {
      expect(matchesSite.test(path)).toBe(true);
    }
    for (const path of ['/embed', '/embed/indicadores', '/embed/otro']) {
      expect(matchesSite.test(path)).toBe(false);
    }
  });
});
