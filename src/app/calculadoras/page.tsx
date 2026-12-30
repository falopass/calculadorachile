// ============================================
// Catálogo de calculadoras — /calculadoras
// ----------------------------------------------
// Lista todas las calculadoras agrupadas por categoría. Incluye:
//  - Metadata SEO completo (canonical, OG, twitter, keywords).
//  - JSON-LD CollectionPage + ItemList con todas las calculadoras.
//  - BreadcrumbList accesible con schema.
// ============================================

import type { Metadata } from 'next';
import Link from 'next/link';

import { discoverableCalculators } from '@/data/calculators';
import type { Calculator } from '@/types/calculator';
import { absoluteUrl } from '@/lib/site';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { toSearchItem } from '@/lib/search-items';
import CalculatorsCatalog, { type CatalogItem } from '@/components/home/CalculatorsCatalog';
import InternalResourceLinks, {
  CONSUMO_VIDA_DIARIA_LINKS,
} from '@/components/seo/InternalResourceLinks';
import JsonLd from '@/components/seo/JsonLd';
import { collectionPageSchema, breadcrumbSchema } from '@/lib/seo/schema';
import { CATEGORY_LABELS } from '@/lib/calculatorCategories';

const PAGE_TITLE = 'Calculadoras de Chile 2027: sueldo, IVA, UF y trámites';
const PAGE_DESC = `${discoverableCalculators.length} calculadoras laborales, tributarias y financieras de Chile 2027: sueldo líquido, finiquito, IVA 19%, boleta honorarios 16%, UF y más.`;

export const metadata: Metadata = buildPageMetadata({
  path: '/calculadoras',
  title: PAGE_TITLE,
  description: PAGE_DESC,
});

export default function CalculadorasPage() {
  const url = absoluteUrl('/calculadoras');

  // Build-time: agrupo por categoría
  const grouped = discoverableCalculators.reduce<Record<Calculator['category'], CatalogItem[]>>(
    (acc, c) => {
      (acc[c.category] ??= []).push(toSearchItem(c));
      return acc;
    },
    {} as Record<Calculator['category'], CatalogItem[]>,
  );

  const categoryOrder = (Object.keys(grouped) as Calculator['category'][]).sort(
    (a, b) => grouped[b].length - grouped[a].length,
  );

  const groups = categoryOrder.map((cat) => ({
    category: cat,
    label: CATEGORY_LABELS[cat] ?? cat,
    items: grouped[cat],
  }));

  // Schema: CollectionPage con ItemList completo + BreadcrumbList
  const schemas = [
    collectionPageSchema({
      url,
      name: PAGE_TITLE,
      description: PAGE_DESC,
      items: discoverableCalculators.map((c) => ({
        name: c.name,
        url: absoluteUrl(`/calculadoras/${c.slug}`),
        description: c.description,
      })),
    }),
    breadcrumbSchema([{ name: 'Inicio', path: '/' }, { name: 'Calculadoras' }]),
  ];

  return (
    <>
      <JsonLd id="catalog-schemas" data={schemas} />

      {/* Hero del catálogo */}
      <section className="relative overflow-hidden border-b border-[var(--border)]">
        <div aria-hidden className="absolute inset-0 bg-grid opacity-[0.04]" />
        <div
          aria-hidden
          className="absolute -top-32 left-1/2 h-96 w-[800px] -translate-x-1/2 rounded-full bg-[var(--color-primary-500)]/10 blur-[100px]"
        />
        <div className="container-base relative pt-12 pb-10 md:pt-16 md:pb-12">
          <nav aria-label="Migas de pan" className="mb-6 text-xs">
            <ol className="flex items-center gap-1.5 text-[var(--foreground-muted)]">
              <li>
                <Link href="/" className="hover:text-[var(--foreground)] transition-colors">
                  Inicio
                </Link>
              </li>
              <li aria-hidden>/</li>
              <li className="text-[var(--foreground)] font-medium">Calculadoras</li>
            </ol>
          </nav>

          <h1 className="heading-display text-3xl md:text-5xl">
            Todas las <span className="text-gradient">calculadoras</span>
          </h1>
          <p className="mt-3 text-base md:text-lg text-[var(--foreground-secondary)] max-w-2xl">
            {discoverableCalculators.length} herramientas gratuitas para sueldo, impuestos,
            vivienda, pensiones y más. Cada herramienta indica sus fuentes, fecha de revisión,
            supuestos y limitaciones.
          </p>
          <p className="mt-3 text-sm leading-6">
            Para cotizar un arriendo, convierte{' '}
            <Link className="underline underline-offset-4" href="/calculadoras/calculadora-uf-clp">
              UF a pesos chilenos
            </Link>
            . Si viajas a México, calcula el cambio de{' '}
            <Link className="underline underline-offset-4" href="/calculadoras/peso-mexicano-a-peso-chileno">
              pesos mexicanos a chilenos
            </Link>.
          </p>
        </div>
      </section>

      <CalculatorsCatalog groups={groups} />

      <InternalResourceLinks
        links={CONSUMO_VIDA_DIARIA_LINKS}
        title="Consumo, autos, viajes y vida diaria"
        description="Acceso directo a nuestras calculadoras de consumo, autos, viajes, TAG, vivienda, estudios y salidas, más los precios de bencina en Chile."
        className="container-base pb-10 md:pb-12"
      />

      <section
        aria-labelledby="como-elegir-calculadora"
        className="border-t border-[var(--border)] bg-[var(--surface)]"
      >
        <div className="container-base py-10 md:py-12">
          <div className="max-w-3xl">
            <h2 id="como-elegir-calculadora" className="text-2xl font-semibold tracking-tight">
              Cómo elegir la calculadora adecuada
            </h2>
            <p className="mt-3 leading-relaxed text-[var(--foreground-secondary)]">
              Parte por el resultado que necesitas: conoce tu sueldo bruto para estimar el líquido,
              reúne capital, tasa y plazo para comparar un crédito, y ten a mano el período que
              quieres reajustar para usar IPC o UF. El resultado es referencial: revisa los
              supuestos y las fuentes antes de tomar una decisión laboral o financiera.
            </p>
            <ul className="mt-5 space-y-2 text-sm leading-relaxed text-[var(--foreground-secondary)]">
              <li>
                <strong className="text-[var(--foreground)]">Remuneraciones:</strong> distingue
                bruto, imponible y líquido en la{' '}
                <Link
                  className="font-medium text-[var(--accent)] hover:underline"
                  href="/guias/sueldo-liquido-chile"
                >
                  guía de sueldo líquido
                </Link>
                .
              </li>
              <li>
                <strong className="text-[var(--foreground)]">Vivienda:</strong> compara dividendo,
                pie y costo total con la{' '}
                <Link
                  className="font-medium text-[var(--accent)] hover:underline"
                  href="/guias/credito-hipotecario-chile"
                >
                  guía de crédito hipotecario
                </Link>
                .
              </li>
              <li>
                <strong className="text-[var(--foreground)]">Confiabilidad:</strong> consulta cómo
                seleccionamos fuentes y revisamos fórmulas en{' '}
                <Link
                  className="font-medium text-[var(--accent)] hover:underline"
                  href="/metodologia"
                >
                  nuestra metodología
                </Link>
                .
              </li>
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
