import React from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

describe('página del artículo de situación tributaria', () => {
  it('muestra el disclaimer YMYL declarado por el artículo', async () => {
    Object.assign(globalThis, { React });
    const { default: BlogArticlePage } = await import('../page');
    const page = await BlogArticlePage({
      params: Promise.resolve({ slug: 'situacion-tributaria-terceros-consulta-rut-sii' }),
    });
    const html = renderToString(page);

    expect(html).toContain('role="note"');
    expect(html).toContain('Estimación referencial.');
    expect(html).toContain('el SII');
  });
});
