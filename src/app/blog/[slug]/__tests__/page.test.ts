import React from 'react';
import { renderToString } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';

Object.assign(globalThis, { React });

let BlogArticlePage: typeof import('../page').default;

beforeAll(async () => {
  BlogArticlePage = (await import('../page')).default;
}, 20_000);

describe('página del artículo de situación tributaria', () => {
  it('muestra el disclaimer YMYL declarado por el artículo', async () => {
    const page = await BlogArticlePage({
      params: Promise.resolve({ slug: 'situacion-tributaria-terceros-consulta-rut-sii' }),
    });
    const html = renderToString(page);

    expect(html).toContain('role="note"');
    expect(html).toContain('Estimación referencial.');
    expect(html).toContain('el SII');
  });
});
