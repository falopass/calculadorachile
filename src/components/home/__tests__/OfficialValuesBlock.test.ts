import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';

Object.assign(globalThis, { React });

let OfficialValuesBlock: typeof import('../OfficialValuesBlock').default;
let DisclaimerYMYL: typeof import('@/components/DisclaimerYMYL').default;

beforeAll(async () => {
  OfficialValuesBlock = (await import('../OfficialValuesBlock')).default;
  DisclaimerYMYL = (await import('@/components/DisclaimerYMYL')).default;
}, 20_000);

describe('OfficialValuesBlock fechas por indicador', () => {
  it('muestra la vigencia real de la UF y nunca le pega la fecha de consulta si la UF es del día anterior', () => {
    const html = renderToStaticMarkup(
      React.createElement(OfficialValuesBlock, {
        initial: {
          uf: 41582.1,
          utm: 72802,
          dolar: { observado: 1012.7, venta: 1019.28 },
          euro: 1084.96,
          lastUpdated: '2026-12-20T15:00:00.000Z',
          ufFecha: '2026-12-19',
          utmFecha: '2026-12-01',
          dolarFecha: '2026-12-18',
          source: 'bcentral',
        },
      }),
    );

    const ufCard = html.match(/<div[^>]*>\s*<p[^>]*>UF<\/p>[\s\S]*?<\/div>/)?.[0] ?? '';
    expect(ufCard).toContain('$41.582,10');
    expect(ufCard).toContain('Vigencia 19 dic 2026');
    expect(ufCard).not.toContain('20 dic 2026');

    expect(html).toContain('Mes dic 2026');
    expect(html).toContain('Observado 18 dic 2026');
    expect(html).toContain('Banco Central de Chile · Consulta: 20 dic 2026');
  });
});

describe('DisclaimerYMYL contracción gramatical', () => {
  it('contrae "de el" a "del" y mantiene "de la"', () => {
    const bc = renderToStaticMarkup(
      React.createElement(DisclaimerYMYL, { organismo: 'el Banco Central de Chile y el SII' }),
    );
    expect(bc).toContain('del Banco Central de Chile y el SII');
    expect(bc).not.toContain('de el ');

    const dt = renderToStaticMarkup(
      React.createElement(DisclaimerYMYL, { organismo: 'la Dirección del Trabajo' }),
    );
    expect(dt).toContain('de la Dirección del Trabajo');
  });
});
