import { describe, expect, it } from 'vitest';

import {
  WIDGET_EMBED_URL,
  WIDGET_GUIDE_URL,
  WIDGET_IFRAME_HEIGHT,
  WIDGET_SNIPPET,
} from '@/lib/widget/snippet';

describe('WIDGET_SNIPPET', () => {
  it('reserva altura y mantiene el iframe estático y aislado', () => {
    expect(WIDGET_SNIPPET).toContain(`src="${WIDGET_EMBED_URL}"`);
    expect(WIDGET_IFRAME_HEIGHT).toBe(320);
    expect(WIDGET_SNIPPET).toContain(`height="${WIDGET_IFRAME_HEIGHT}"`);
    expect(WIDGET_SNIPPET).toContain('loading="lazy"');
    expect(WIDGET_SNIPPET).toContain('    sandbox\n');
    expect(WIDGET_SNIPPET).toContain('referrerpolicy="strict-origin-when-cross-origin"');
    expect(WIDGET_SNIPPET).not.toContain('<script');
  });

  it('deja el crédito de marca fuera del iframe y sin directivas de no seguimiento', () => {
    const iframeEnd = WIDGET_SNIPPET.indexOf('</iframe>');
    const linkStart = WIDGET_SNIPPET.indexOf('<a');

    expect(iframeEnd).toBeGreaterThan(-1);
    expect(linkStart).toBeGreaterThan(iframeEnd);
    expect(WIDGET_SNIPPET.slice(iframeEnd)).toContain(`href="${WIDGET_GUIDE_URL}"`);
    expect(WIDGET_SNIPPET.slice(iframeEnd)).toContain('target="_blank"');
    expect(WIDGET_SNIPPET.slice(iframeEnd)).toContain('rel="noopener"');
    expect(WIDGET_SNIPPET).not.toMatch(/nofollow|sponsored|ugc/);
  });
});
