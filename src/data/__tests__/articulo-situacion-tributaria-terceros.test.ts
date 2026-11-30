import { describe, expect, it } from 'vitest';

import { getArticleBySlug } from '../articles';
import { getCalculatorBySlug } from '../calculators';

const slug = 'situacion-tributaria-terceros-consulta-rut-sii';

describe('artículo de situación tributaria de terceros', () => {
  it('enlaza el validador de RUT existente y declara su aviso YMYL', () => {
    const article = getArticleBySlug(slug);

    expect(article).toBeDefined();
    expect(article?.relatedCalculators).toContain('validador-rut');
    expect(article?.relatedCalculators).not.toContain('calculadora-validador-rut');
    expect(article?.content).toContain('href="/calculadoras/validador-rut"');
    expect(article?.content).not.toContain('href="/calculadoras/calculadora-validador-rut"');
    expect(article?.disclaimerOrganismo).toBe('el SII');

    for (const calculatorSlug of article?.relatedCalculators ?? []) {
      expect(getCalculatorBySlug(calculatorSlug), calculatorSlug).toBeDefined();
    }
  });
});
