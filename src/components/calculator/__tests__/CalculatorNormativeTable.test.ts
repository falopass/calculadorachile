import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import CalculatorNormativeTable from '../CalculatorNormativeTable';
import { calculateFactorHoraExtra } from '@/lib/calculations/factor-hora-extra';

describe('CalculatorNormativeTable — horas extra', () => {
  it('deriva los cuatro factores desde el mismo módulo de cálculo', () => {
    const html = renderToStaticMarkup(
      createElement(CalculatorNormativeTable, { calculatorId: 'horas-extra' }),
    );

    for (const jornadaSemanal of [40, 42, 44, 45]) {
      const { factor } = calculateFactorHoraExtra({ sueldoBase: 1, jornadaSemanal });
      const formatted = factor.toLocaleString('es-CL', {
        minimumFractionDigits: 7,
        maximumFractionDigits: 7,
      });
      expect(html).toContain(`${jornadaSemanal} horas semanales`);
      expect(html).toContain(formatted);
    }

    expect(html).toContain('0,0079545');
    expect(html).toContain('0,0077778');
    expect(html).not.toContain('0,0075757');
    expect(html).not.toContain('0,0074074');
  });
});
