import type { Metadata } from 'next';

import OfficialValuesBlock from '@/components/home/OfficialValuesBlock';
import SearchHero from '@/components/home/SearchHero';
import { HOME_QUICK_LINKS } from '@/components/home/search-hero-links';
import { discoverableCalculators } from '@/data/calculators';
import PopularCalculators from '@/components/home/PopularCalculators';
import CategoryCatalog from '@/components/home/CategoryCatalog';
import TrustMethodSection from '@/components/home/TrustMethodSection';
import InternalResourceLinks, {
  CONSUMO_VIDA_DIARIA_LINKS,
  OFFICIAL_DATA_LINKS,
} from '@/components/seo/InternalResourceLinks';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { fechaIndicadorSantiago, getCurrentValues } from '@/lib/api/current-values';
import { reconciliarUfDelDia } from '@/lib/values/uf-diaria';

/**
 * Página principal — Server Component.
 *
 *   1. OfficialValuesBlock — valores oficiales (client island)
 *   2. SearchHero — buscador + enlaces rápidos (client island; índice lazy vía /api/search-index)
 *   3. PopularCalculators — grid de alto tráfico (server, GSC-driven)
 *   4. CategoryCatalog — catálogo por categoría (server)
 *
 * AdSense: script global en root layout (auto ads).
 */
export const metadata: Metadata = {
  ...buildPageMetadata({
    path: '/',
    // Bonus CTR 2026-12 (GSC 28d: «calculadora» 1.156 imp CTR 0,17 % pos. 5,1; «calcular»
    // 406 imp): la portada tiene calculadora básica arriba; se declara en title/meta.
    title: 'Calculadora online gratis: básica, IVA, sueldo y UF',
    description:
      'Calculadora online gratis para Chile: básica en pantalla, IVA 19%, sueldo líquido, finiquito, UF, CAE y permiso de circulación. Calcula sin registro.',
    ogDescription:
      'Calculadora básica y calculadoras chilenas gratis: IVA, sueldo líquido, finiquito, UF y más.',
  }),
  alternates: {
    canonical: '/',
  },
};

// Revalida cada hora: la portada prerenderizada incrusta los valores de
// referencia en el HTML; sin `revalidate`, Next la emite con
// `s-maxage=31536000` y CDN/browsers sirven indicadores de días atrás.
// Mismo TTL que /api/values y las páginas de calculadora.
export const revalidate = 3600;

export default async function HomePage() {
  // SSR seed: últimos valores vivos persistidos en R2 por /api/values
  // (sin fetch a fuentes en render estático — el Data Cache falla en el
  // Worker). Conciliamos la UF con la serie diaria oficial en hora de Chile
  // para que portada, /uf-hoy y /uf/[segmento] muestren el mismo valor del día.
  const raw = await getCurrentValues();
  const { values, dates } = reconciliarUfDelDia(raw, new Date());
  return (
    <>
      <OfficialValuesBlock
        initial={{
          uf: values.uf,
          utm: values.utm,
          dolar: values.dolar,
          euro: values.euro,
          lastUpdated: values.updatedAt,
          ufFecha: values.ufFecha ?? fechaIndicadorSantiago(dates.uf),
          utmFecha: values.utmFecha ?? fechaIndicadorSantiago(dates.utm),
          dolarFecha: values.dolarFecha ?? fechaIndicadorSantiago(dates.dolar),
          source: values.source,
          freshness: values.freshness,
        }}
      />
      <SearchHero
        quickLinks={HOME_QUICK_LINKS.filter((l) =>
          discoverableCalculators.some((c) => c.slug === l.slug),
        )}
      />
      <PopularCalculators />
      <InternalResourceLinks
        links={CONSUMO_VIDA_DIARIA_LINKS}
        title="Consumo, autos, viajes y vida diaria"
        description="Herramientas prácticas para decisiones cotidianas en Chile: cuotas con tarjeta, autos, viajes, TAG, bencina, vivienda, compras en el extranjero y salidas."
        className="container-base pt-8 pb-2 md:pt-10"
      />
      <InternalResourceLinks
        links={OFFICIAL_DATA_LINKS}
        description="Accede directamente a los datos oficiales vigentes y al calendario mensual con fuentes, fecha de publicación y calculadoras relacionadas."
        className="container-base py-8 md:py-10"
      />
      <TrustMethodSection />
      <CategoryCatalog />
    </>
  );
}
