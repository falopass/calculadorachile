// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/oficiales/current-values', () => ({
  readCurrentValuesFromOfficialStore: vi.fn(async () => null),
}));

vi.mock('@/lib/api/current-values', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/api/current-values')>();
  return {
    ...actual,
    getCurrentValues: vi.fn(async () => ({
      values: {
        uf: 41446.78,
        utm: 72802,
        dolar: { observado: 1034.97, venta: 1041.7 },
        euro: 1125.21,
        updatedAt: '2026-12-03T12:00:00.000Z',
        ufFecha: '2026-12-03',
        source: 'bcentral' as const,
        freshness: {
          uf: 'bcentral' as const,
          utm: 'bcentral' as const,
          dolarObservado: 'bcentral' as const,
          dolarVenta: 'bcentral' as const,
          euro: 'bcentral' as const,
        },
      },
      dates: {
        uf: '2026-12-03T12:00:00.000Z',
        utm: '2026-12-01T12:00:00.000Z',
        dolar: '2026-12-03T12:00:00.000Z',
      },
      indicatorSources: {
        uf: 'bcentral' as const,
        utm: 'bcentral' as const,
        dolar: 'bcentral' as const,
      },
    })),
  };
});

import { GET as getProximoFeriado } from '../proximo-feriado/route';
import { GET as getHonorarios } from '../honorarios/route';
import { GET as getSueldoMinimo } from '../sueldo-minimo/route';
import { GET as getReajusteArriendo } from '../reajuste-arriendo/route';
import { GET as getCuentaLuz } from '../cuenta-luz/route';
import { calculateCuentaLuz } from '@/lib/calculations/cuenta-luz';
import { formatCLP } from '@/lib/formatters';
import { INGRESO_MINIMO } from '@/lib/values/constants';
import { WIDGET_CATALOG } from '@/lib/widget/catalog';
import { renderProximoFeriadoEmbed } from '@/lib/widget/embeds';
import {
  EMBED_HEADERS_SOURCE,
  EMBED_WIDGET_PATHS,
  SITE_HEADERS_SOURCE,
  WIDGET_HEADER_NAMES,
  getWidgetSecurityHeaderRules,
  isEmbedPath,
} from '@/lib/widget/security-headers';

function assertCleanEmbedHtml(html: string, expectedLink: string) {
  expect(html).toContain('<!doctype html>');
  expect(html).toContain('<html lang="es-CL">');
  expect(html).toContain('color-scheme: light');
  expect(html).toContain('<meta name="robots" content="noindex, follow"/>');
  expect(html).toContain(`href="${expectedLink}"`);
  expect(html).toContain('target="_blank" rel="noopener"');
  // Sin tracking, sin AdSense, sin scripts externos, sin cookies/storage
  expect(html).not.toMatch(/adsbygoogle|googlesyndication|googletagmanager|gtag\(/i);
  expect(html).not.toMatch(/<script[^>]+src=/i);
  expect(html).not.toMatch(/document\.cookie|localStorage|sessionStorage/i);
}

describe('Suite de 5 nuevos route handlers /embed/*', () => {
  it('/embed/proximo-feriado entrega HTML estático limpio con atribución', async () => {
    const res = await getProximoFeriado(new Request('https://calculadorachile.cl/embed/proximo-feriado'));
    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toBe('text/html; charset=utf-8');
    const html = await res.text();
    assertCleanEmbedHtml(html, 'https://calculadorachile.cl/proximo-feriado');
    expect(html).not.toContain('<script');
  });

  it('renderProximoFeriadoEmbed muestra badge irrenunciable en feriados Ley 19.973', () => {
    const html = renderProximoFeriadoEmbed(new Date('2026-12-20T15:00:00Z'));
    expect(html).toContain('Navidad');
    expect(html).toContain('Faltan 5 días');
    expect(html).toContain('Irrenunciable · Ley 19.973');
  });

  it('/embed/honorarios incluye tasas 2026 (15,25%) y 2027 (16%) y cálculo inicial', async () => {
    const res = await getHonorarios(new Request('https://calculadorachile.cl/embed/honorarios'));
    expect(res.status).toBe(200);
    const html = await res.text();
    assertCleanEmbedHtml(
      html,
      'https://calculadorachile.cl/calculadoras/calculadora-boleta-honorarios',
    );
    expect(html).toContain('15,25%');
    expect(html).toContain('16%');
    expect(html).toContain('$847.500');
    expect(html).toContain('Bruto → Líquido');
    expect(html).toContain('Líquido → Bruto');
  });

  it('/embed/sueldo-minimo muestra bruto oficial y rango líquido Fonasa sin JS', async () => {
    const res = await getSueldoMinimo(new Request('https://calculadorachile.cl/embed/sueldo-minimo'));
    expect(res.status).toBe(200);
    const html = await res.text();
    assertCleanEmbedHtml(
      html,
      'https://calculadorachile.cl/calculadoras/calculadora-sueldo-liquido',
    );
    expect(html).not.toContain('<script');
    expect(html).toContain(formatCLP(INGRESO_MINIMO.mensual));
    expect(html).toContain('Fonasa 7%');
  });

  it('/embed/reajuste-arriendo muestra UF del día y simulador rápido UF a CLP', async () => {
    const res = await getReajusteArriendo(
      new Request('https://calculadorachile.cl/embed/reajuste-arriendo'),
    );
    expect(res.status).toBe(200);
    const html = await res.text();
    assertCleanEmbedHtml(
      html,
      'https://calculadorachile.cl/calculadoras/calculadora-reajuste-arriendo',
    );
    expect(html).toContain('$41.446,78');
    expect(html).toContain(formatCLP(Math.round(15 * 41446.78)));
  });

  it('/embed/cuenta-luz calcula consumo BT1 residencial con constantes oficiales', async () => {
    const res = await getCuentaLuz(new Request('https://calculadorachile.cl/embed/cuenta-luz'));
    expect(res.status).toBe(200);
    const html = await res.text();
    assertCleanEmbedHtml(
      html,
      'https://calculadorachile.cl/calculadoras/calculadora-cuenta-luz',
    );
    const expected = calculateCuentaLuz({
      consumoKWH: 200,
      tipoTarifa: 'bt1_residencial',
      zona: 'central',
    });
    expect(html).toContain(formatCLP(expected.total));
    expect(html).toContain('Zona Central');
  });
});

describe('Security headers y catálogo de los 6 widgets', () => {
  it('cubre los 6 widgets bajo /embed/:path* sin X-Frame-Options y con frame-ancestors', () => {
    expect(EMBED_WIDGET_PATHS).toHaveLength(6);
    const rules = getWidgetSecurityHeaderRules();
    const embedRule = rules.find((r) => r.source === EMBED_HEADERS_SOURCE);
    const siteMatcher = new RegExp(`^${SITE_HEADERS_SOURCE}$`);

    expect(embedRule).toBeDefined();
    const embedHeaders = Object.fromEntries(
      embedRule!.headers.map(({ key, value }) => [key, value]),
    );
    expect(embedHeaders).not.toHaveProperty(WIDGET_HEADER_NAMES.frame);
    expect(embedHeaders[WIDGET_HEADER_NAMES.csp]).toContain('frame-ancestors');
    expect(embedHeaders[WIDGET_HEADER_NAMES.robots]).toBe('noindex, follow');

    for (const path of EMBED_WIDGET_PATHS) {
      expect(isEmbedPath(path)).toBe(true);
      expect(siteMatcher.test(path)).toBe(false);
    }
  });

  it('catálogo expone exactamente los 6 widgets con snippets seguros y atribución limpia', () => {
    expect(WIDGET_CATALOG).toHaveLength(6);
    expect(WIDGET_CATALOG.map((w) => w.embedPath)).toEqual([...EMBED_WIDGET_PATHS]);

    for (const widget of WIDGET_CATALOG) {
      expect(widget.snippet).toContain(`src="${widget.embedUrl}"`);
      expect(widget.snippet).toContain(`height="${widget.height}"`);
      expect(widget.snippet).toContain('loading="lazy"');
      expect(widget.snippet).toContain('referrerpolicy="strict-origin-when-cross-origin"');
      expect(widget.snippet).toContain(`href="${widget.targetUrl}"`);
      expect(widget.snippet).toContain('rel="noopener"');
      expect(widget.snippet).not.toMatch(/nofollow|sponsored|ugc/);
      expect(widget.snippet).not.toContain('allow-same-origin');
      if (widget.interactive) {
        expect(widget.snippet).toContain('allow-scripts');
      } else {
        expect(widget.snippet).not.toContain('allow-scripts');
      }
    }
  });
});

function runEmbedInDom(html: string): void {
  const bodyMatch = html.match(/<body>([\s\S]*?)<script>([\s\S]*?)<\/script><\/body>/);
  if (!bodyMatch) throw new Error('No se encontró cuerpo y script inline en el embed');
  document.body.innerHTML = bodyMatch[1];
  const fn = new Function(bodyMatch[2]);
  fn();
}

describe('Ejecución vanilla JS real de los 3 widgets interactivos', () => {
  it('honorarios calcula líquido→bruto 2027 (16%) idéntico a calculateBoletaHonorarios', async () => {
    const res = await getHonorarios(new Request('https://calculadorachile.cl/embed/honorarios'));
    runEmbedInDom(await res.text());

    (document.getElementById('m-liq') as HTMLButtonElement).click();
    const yearEl = document.getElementById('h-anio') as HTMLSelectElement;
    yearEl.value = '2027';
    yearEl.dispatchEvent(new Event('change'));

    const amountEl = document.getElementById('h-monto') as HTMLInputElement;
    amountEl.value = '840000';
    amountEl.dispatchEvent(new Event('input'));

    expect(document.getElementById('o-prim')?.textContent).toBe('$1.000.000');
    expect(document.getElementById('o-sec')?.textContent).toBe('$840.000');
    expect(document.getElementById('o-ret')?.textContent).toContain('16%');
    expect(document.getElementById('o-ret')?.textContent).toContain('$160.000');
  });

  it('reajuste-arriendo recalcula UF→CLP al editar el input', async () => {
    const res = await getReajusteArriendo(
      new Request('https://calculadorachile.cl/embed/reajuste-arriendo'),
    );
    runEmbedInDom(await res.text());

    const ufEl = document.getElementById('a-uf') as HTMLInputElement;
    ufEl.value = '20';
    ufEl.dispatchEvent(new Event('input'));

    expect(document.getElementById('a-clp')?.textContent).toBe(
      formatCLP(Math.round(20 * 41446.78)),
    );
  });

  it('cuenta-luz recalcula kWh y zona idéntico a calculateCuentaLuz', async () => {
    const res = await getCuentaLuz(new Request('https://calculadorachile.cl/embed/cuenta-luz'));
    runEmbedInDom(await res.text());

    const kwhEl = document.getElementById('l-kwh') as HTMLInputElement;
    kwhEl.value = '350';
    kwhEl.dispatchEvent(new Event('input'));

    const zonaEl = document.getElementById('l-zona') as HTMLSelectElement;
    zonaEl.value = 'norte';
    zonaEl.dispatchEvent(new Event('change'));

    const expected = calculateCuentaLuz({
      consumoKWH: 350,
      tipoTarifa: 'bt1_residencial',
      zona: 'norte',
    });
    expect(document.getElementById('l-total')?.textContent).toBe(formatCLP(expected.total));
  });
});
