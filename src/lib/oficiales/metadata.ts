import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { formatValorIndicador, resolveIndicator, type IndicatorPageConfig } from './seo';

export async function indicatorPageMetadata(config: IndicatorPageConfig): Promise<Metadata> {
  const indicator = await resolveIndicator(config);
  if (!indicator) {
    return buildPageMetadata({
      path: config.slug,
      title: config.tituloBase,
      description: `${config.nombre}: datos oficiales en actualización, con fecha real y enlace a la fuente primaria.`,
      keywords: config.keywords,
      noIndex: true,
    });
  }
  const valor = formatValorIndicador(indicator);
  const title = config.tituloConValor(valor, indicator.fecha).slice(0, 60);
  return buildPageMetadata({
    path: config.slug,
    title,
    description: config.descripcion(valor, indicator.fecha, indicator.fuenteNombre),
    keywords: config.keywords,
    modifiedTime: indicator.fecha.length === 10 ? `${indicator.fecha}T12:00:00Z` : indicator.fecha,
  });
}
