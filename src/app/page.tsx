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
import { getCurrentValues } from '@/lib/api/current-values';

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
    title: 'Calculadora online gratis: IVA, sueldo, UF y más',
    description:
      'Calculadora online gratis para Chile: IVA 19%, sueldo líquido, finiquito, UF, permiso de circulación, CAE y operaciones básicas. Actualizadas y sin registro.',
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
  // Worker). El cliente rehidrata desde /api/values con anti-retroceso.
  const { values } = await getCurrentValues();
  return (
    <>
      <OfficialValuesBlock
        initial={{
          uf: values.uf,
          utm: values.utm,
          dolar: values.dolar,
          euro: values.euro,
          lastUpdated: values.updatedAt,
          ufFecha: values.ufFecha,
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
