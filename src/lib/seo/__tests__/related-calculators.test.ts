import { describe, expect, it } from 'vitest';
import { calculators } from '@/data/calculators';
import { getRelatedCalculators } from '../related-calculators';

function relatedSlugs(slug: string): string[] {
  const current = calculators.find((calculator) => calculator.slug === slug);
  if (!current) throw new Error(`Calculadora desconocida: ${slug}`);
  return getRelatedCalculators(current, calculators).map((calculator) => calculator.slug);
}

describe('related-calculators', () => {
  it('enlaza crédito de consumo desde crédito automotriz', () => {
    expect(relatedSlugs('calculadora-credito-automotriz')).toContain('calculadora-credito-consumo');
  });

  it('enlaza porcentaje desde IVA', () => {
    expect(relatedSlugs('calculadora-iva')).toContain('calculadora-porcentaje');
  });
});
