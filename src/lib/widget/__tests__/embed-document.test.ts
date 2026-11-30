import { describe, expect, it } from 'vitest';

import { renderIndicatorsEmbedDocument } from '@/components/widget/IndicatorsEmbed';
import type { IndicatorsWidgetViewModel } from '@/lib/widget/indicators';

function makeViewModel(): IndicatorsWidgetViewModel {
  return {
    indicators: [
      {
        id: 'uf',
        title: 'UF',
        value: 41433.25,
        valueText: '$41.433,25',
        dateLabel: 'observada el 29-11-2026',
        sourceLabel: 'Banco Central de Chile',
        status: 'available',
      },
      {
        id: 'utm',
        title: 'UTM',
        value: 72440,
        valueText: '$72.440',
        dateLabel: 'vigente para noviembre de 2026',
        sourceLabel: 'respaldo diario de CalculaChile',
        status: 'fallback',
      },
      {
        id: 'ingreso-minimo',
        title: 'Ingreso mínimo mensual',
        value: null,
        valueText: null,
        dateLabel: 'fecha no disponible',
        sourceLabel: 'no disponible',
        status: 'unavailable',
      },
    ],
    showOfficialSourceWarning: true,
    methodology: 'Valores referenciales.',
  };
}

describe('documento SSR del widget', () => {
  it('entrega un documento es-CL completo, sin JavaScript ni $0 de sustitución', () => {
    const html = renderIndicatorsEmbedDocument(makeViewModel());

    expect(html).toContain('<html lang="es-CL">');
    expect(html).toContain('$41.433,25');
    expect(html).toContain('valor de respaldo');
    expect(html).toContain('No pudimos actualizar este indicador');
    expect(html).toContain('verifica la fuente oficial');
    expect(html).not.toContain('<script');
    expect(html).not.toContain('$0<');
  });

  it('escapa los textos dinámicos antes de insertarlos en el HTML', () => {
    const model = makeViewModel();
    model.indicators[0].sourceLabel = '<img src=x onerror=alert(1)>';
    model.methodology = '<script>alert(1)</script>';

    const html = renderIndicatorsEmbedDocument(model);

    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(html).not.toContain('<img src=x');
    expect(html).not.toContain('<script>alert(1)</script>');
  });
});
