import {
  WIDGET_EMBED_URL,
  WIDGET_GUIDE_URL,
  WIDGET_IFRAME_HEIGHT,
  WIDGET_IFRAME_TITLE,
  WIDGET_SNIPPET,
} from './snippet';

export type WidgetCatalogId =
  | 'indicadores'
  | 'proximo-feriado'
  | 'honorarios'
  | 'sueldo-minimo'
  | 'reajuste-arriendo'
  | 'cuenta-luz';

export interface WidgetCatalogItem {
  id: WidgetCatalogId;
  name: string;
  shortName: string;
  description: string;
  audience: string;
  embedPath: string;
  embedUrl: string;
  targetUrl: string;
  attributionPrefix: string;
  iframeTitle: string;
  height: number;
  interactive: boolean;
  sandbox: string;
  snippet: string;
}

function buildEmbedSnippet(opts: {
  className: string;
  embedUrl: string;
  iframeTitle: string;
  height: number;
  sandbox: string;
  targetUrl: string;
  attributionPrefix: string;
}): string {
  const sandboxAttr = opts.sandbox ? `sandbox="${opts.sandbox}"` : 'sandbox';
  return `<div class="${opts.className}" style="max-width: 680px; margin: 1rem 0;">
  <iframe
    src="${opts.embedUrl}"
    title="${opts.iframeTitle}"
    width="100%"
    height="${opts.height}"
    loading="lazy"
    ${sandboxAttr}
    referrerpolicy="strict-origin-when-cross-origin"
    style="display: block; width: 100%; border: 0; background: transparent;"
  ></iframe>
  <p style="margin: 0.45rem 0 0; font: 0.875rem/1.4 system-ui, sans-serif;">
    ${opts.attributionPrefix}
    <a
      href="${opts.targetUrl}"
      target="_blank"
      rel="noopener"
    >CalculaChile</a>.
  </p>
</div>`;
}

export const WIDGET_CATALOG: readonly WidgetCatalogItem[] = [
  {
    id: 'indicadores',
    name: 'Indicadores económicos (UF, UTM, dólar e IMM)',
    shortName: 'Indicadores Chile',
    description:
      'UF, UTM, dólar observado e ingreso mínimo mensual con fecha real de observación y fuente oficial.',
    audience: 'Medios, estudios contables, sitios financieros y blogs.',
    embedPath: '/embed/indicadores',
    embedUrl: WIDGET_EMBED_URL,
    targetUrl: WIDGET_GUIDE_URL,
    attributionPrefix: 'Indicadores y calculadoras de',
    iframeTitle: WIDGET_IFRAME_TITLE,
    height: WIDGET_IFRAME_HEIGHT,
    interactive: false,
    sandbox: '',
    snippet: WIDGET_SNIPPET,
  },
  {
    id: 'proximo-feriado',
    name: 'Próximo feriado oficial de Chile',
    shortName: 'Próximo feriado',
    description:
      'Cuenta regresiva automática al próximo feriado nacional oficial, con norma legal y distintivo de feriado irrenunciable.',
    audience: 'Medios digitales, portales de RR. HH., comercio y turismo.',
    embedPath: '/embed/proximo-feriado',
    embedUrl: 'https://calculadorachile.cl/embed/proximo-feriado',
    targetUrl: 'https://calculadorachile.cl/proximo-feriado',
    attributionPrefix: 'Calendario oficial de feriados de',
    iframeTitle: 'Próximo feriado oficial en Chile — CalculaChile',
    height: 230,
    interactive: false,
    sandbox: 'allow-popups allow-popups-to-escape-sandbox',
    snippet: buildEmbedSnippet({
      className: 'calculachile-proximo-feriado',
      embedUrl: 'https://calculadorachile.cl/embed/proximo-feriado',
      iframeTitle: 'Próximo feriado oficial en Chile — CalculaChile',
      height: 230,
      sandbox: 'allow-popups allow-popups-to-escape-sandbox',
      targetUrl: 'https://calculadorachile.cl/proximo-feriado',
      attributionPrefix: 'Calendario oficial de feriados de',
    }),
  },
  {
    id: 'honorarios',
    name: 'Mini calculadora Boleta de Honorarios 2026–2027',
    shortName: 'Boleta honorarios',
    description:
      'Convierte líquido a bruto y bruto a líquido con las tasas oficiales de la Ley 21.133: 15,25% (2026) y 16% (2027).',
    audience: 'Contadores, estudios tributarios, freelancers y comunidades profesionales.',
    embedPath: '/embed/honorarios',
    embedUrl: 'https://calculadorachile.cl/embed/honorarios',
    targetUrl: 'https://calculadorachile.cl/calculadoras/calculadora-boleta-honorarios',
    attributionPrefix: 'Calculadora de boleta de honorarios de',
    iframeTitle: 'Calculadora de Boleta de Honorarios Chile 2026–2027 — CalculaChile',
    height: 340,
    interactive: true,
    sandbox: 'allow-scripts allow-popups allow-popups-to-escape-sandbox',
    snippet: buildEmbedSnippet({
      className: 'calculachile-honorarios',
      embedUrl: 'https://calculadorachile.cl/embed/honorarios',
      iframeTitle: 'Calculadora de Boleta de Honorarios Chile 2026–2027 — CalculaChile',
      height: 340,
      sandbox: 'allow-scripts allow-popups allow-popups-to-escape-sandbox',
      targetUrl: 'https://calculadorachile.cl/calculadoras/calculadora-boleta-honorarios',
      attributionPrefix: 'Calculadora de boleta de honorarios de',
    }),
  },
  {
    id: 'sueldo-minimo',
    name: 'Sueldo Mínimo Chile 2026–2027',
    shortName: 'Sueldo mínimo',
    description:
      'Tarjeta actualizada con ingreso mínimo bruto vigente (Ley 21.830), rango estimado líquido con Fonasa 7% y tramo menor 18 / mayor 65.',
    audience: 'Abogados laborales, sindicatos, medios y portales de empleo.',
    embedPath: '/embed/sueldo-minimo',
    embedUrl: 'https://calculadorachile.cl/embed/sueldo-minimo',
    targetUrl: 'https://calculadorachile.cl/calculadoras/calculadora-sueldo-liquido',
    attributionPrefix: 'Cálculo de sueldo líquido de',
    iframeTitle: 'Sueldo Mínimo Chile 2026–2027 bruto y líquido estimado — CalculaChile',
    height: 260,
    interactive: false,
    sandbox: 'allow-popups allow-popups-to-escape-sandbox',
    snippet: buildEmbedSnippet({
      className: 'calculachile-sueldo-minimo',
      embedUrl: 'https://calculadorachile.cl/embed/sueldo-minimo',
      iframeTitle: 'Sueldo Mínimo Chile 2026–2027 bruto y líquido estimado — CalculaChile',
      height: 260,
      sandbox: 'allow-popups allow-popups-to-escape-sandbox',
      targetUrl: 'https://calculadorachile.cl/calculadoras/calculadora-sueldo-liquido',
      attributionPrefix: 'Cálculo de sueldo líquido de',
    }),
  },
  {
    id: 'reajuste-arriendo',
    name: 'UF del día y simulador de arriendo UF a CLP',
    shortName: 'Arriendo UF → CLP',
    description:
      'Muestra la UF vigente del día y permite convertir al instante cualquier arriendo en UF a pesos chilenos.',
    audience: 'Corredoras de propiedades, portales inmobiliarios y administradores.',
    embedPath: '/embed/reajuste-arriendo',
    embedUrl: 'https://calculadorachile.cl/embed/reajuste-arriendo',
    targetUrl: 'https://calculadorachile.cl/calculadoras/calculadora-reajuste-arriendo',
    attributionPrefix: 'Calculadora de reajuste de arriendo de',
    iframeTitle: 'UF del día y simulador de arriendo en UF a pesos — CalculaChile',
    height: 300,
    interactive: true,
    sandbox: 'allow-scripts allow-popups allow-popups-to-escape-sandbox',
    snippet: buildEmbedSnippet({
      className: 'calculachile-reajuste-arriendo',
      embedUrl: 'https://calculadorachile.cl/embed/reajuste-arriendo',
      iframeTitle: 'UF del día y simulador de arriendo en UF a pesos — CalculaChile',
      height: 300,
      sandbox: 'allow-scripts allow-popups allow-popups-to-escape-sandbox',
      targetUrl: 'https://calculadorachile.cl/calculadoras/calculadora-reajuste-arriendo',
      attributionPrefix: 'Calculadora de reajuste de arriendo de',
    }),
  },
  {
    id: 'cuenta-luz',
    name: 'Estimador rápido Cuenta de Luz (kWh a CLP)',
    shortName: 'Cuenta de luz',
    description:
      'Estima el monto mensual referencial en CLP según consumo en kWh y zona geográfica con tarifa BT1 residencial e IVA 19%.',
    audience: 'Medios de consumo, comunidades de edificios, inmobiliarias y blogs hogar.',
    embedPath: '/embed/cuenta-luz',
    embedUrl: 'https://calculadorachile.cl/embed/cuenta-luz',
    targetUrl: 'https://calculadorachile.cl/calculadoras/calculadora-cuenta-luz',
    attributionPrefix: 'Calculadora de cuenta de luz de',
    iframeTitle: 'Estimador de cuenta de luz mensual en Chile (BT1) — CalculaChile',
    height: 330,
    interactive: true,
    sandbox: 'allow-scripts allow-popups allow-popups-to-escape-sandbox',
    snippet: buildEmbedSnippet({
      className: 'calculachile-cuenta-luz',
      embedUrl: 'https://calculadorachile.cl/embed/cuenta-luz',
      iframeTitle: 'Estimador de cuenta de luz mensual en Chile (BT1) — CalculaChile',
      height: 330,
      sandbox: 'allow-scripts allow-popups allow-popups-to-escape-sandbox',
      targetUrl: 'https://calculadorachile.cl/calculadoras/calculadora-cuenta-luz',
      attributionPrefix: 'Calculadora de cuenta de luz de',
    }),
  },
] as const;
