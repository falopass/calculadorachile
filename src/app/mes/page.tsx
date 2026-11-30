import type { Metadata } from 'next';
import Link from 'next/link';
import { CalendarDays } from 'lucide-react';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import JsonLd from '@/components/seo/JsonLd';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { breadcrumbSchema, collectionPageSchema } from '@/lib/seo/schema';
import { absoluteUrl } from '@/lib/site';
import { mesesDisponibles, tituloMes, getMesData } from '@/lib/meses';

const title = 'Calendario mensual Chile 2026 y 2027';
const description =
  'Calendario mes a mes de Chile con UF, UTM, feriados, sueldo mínimo y vencimientos tributarios. Datos oficiales y estados pendientes marcados.';

export const metadata: Metadata = buildPageMetadata({
  path: '/mes',
  title,
  description,
  keywords: [
    'calendario mensual chile',
    'calendario 2026',
    'calendario 2027',
    'uf del mes',
    'utm del mes',
    'feriados por mes',
  ],
});

export default function MesIndexPage() {
  const url = absoluteUrl('/mes');
  const schemas = [
    collectionPageSchema({
      url,
      name: title,
      description,
      items: mesesDisponibles.map((m) => ({
        name: tituloMes(m),
        url: absoluteUrl(`/mes/${m.slug}`),
      })),
    }),
    breadcrumbSchema([{ name: 'Inicio', path: '/' }, { name: 'Mes a mes' }]),
  ];
  return (
    <>
      <JsonLd id="mes-index" data={schemas} />
      <main className="container-base py-8 md:py-12">
        <Breadcrumbs items={[{ label: 'Inicio', href: '/' }, { label: 'Mes a mes' }]} />
        <div className="mx-auto mt-6 max-w-4xl text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent-muted)] text-[var(--accent)]">
            <CalendarDays className="h-7 w-7" />
          </div>
          <h1 className="heading-display text-3xl md:text-4xl">{title}</h1>
          <p className="mt-4 text-lg text-[var(--foreground-secondary)]">{description}</p>
          <p className="mt-3 text-sm text-[var(--foreground-muted)]">
            Las cifras se generan desde los datos de valores del sitio. Lo que aún no tiene
            publicación oficial aparece como pendiente, nunca estimado.
          </p>
        </div>
        {[2026, 2027].map((year) => (
          <section key={year} className="mx-auto mt-12 max-w-6xl">
            <h2 className="mb-5 text-2xl font-bold">Calendario {year}</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {mesesDisponibles
                .filter((m) => m.year === year)
                .map((m) => {
                  const data = getMesData(m);
                  return (
                    <Link
                      key={m.slug}
                      href={`/mes/${m.slug}`}
                      className="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition hover:border-[var(--accent)] hover:shadow-sm"
                    >
                      <h3 className="text-lg font-semibold group-hover:text-[var(--accent)]">
                        {tituloMes(data)}
                      </h3>
                      <p className="mt-2 text-sm text-[var(--foreground-secondary)]">
                        {data.utm ? `UTM ${data.utm.toLocaleString('es-CL')}` : 'UTM pendiente'} ·{' '}
                        {data.feriados.length} feriados confirmados
                      </p>
                      <p className="mt-3 text-sm font-medium text-[var(--accent)]">
                        Ver calendario, UF y vencimientos →
                      </p>
                    </Link>
                  );
                })}
            </div>
          </section>
        ))}
      </main>
    </>
  );
}
