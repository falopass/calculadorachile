import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { discoverableCalculators } from '@/data/calculators';
import OmilTracker from '@/components/omil/OmilTracker';
import OmilCalculatorGrid from '@/components/omil/OmilCalculatorGrid';

export const metadata: Metadata = buildPageMetadata({
  path: '/omil-pudahuel',
  title: 'Orientación Laboral Gratuita — Acceso OMIL Pudahuel',
  description:
    'Calculadoras laborales gratuitas y sin registro compartidas junto a OMIL Pudahuel: sueldo líquido, finiquito, seguro de cesantía, part-time y honorarios con fuentes oficiales de Chile.',
  noIndex: true,
});

export default function OmilPudahuelPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
      <Suspense fallback={null}>
        <OmilTracker partner="omil-pudahuel" />
      </Suspense>

      <header>
        <p className="text-sm font-medium text-[var(--accent)]">
          Difusión OMIL Pudahuel · Orientación laboral gratuita
        </p>
        <h1 className="mt-2 text-3xl font-bold leading-tight tracking-tight text-[var(--foreground)] sm:text-4xl">
          Saca la cuenta antes de firmar
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-[var(--foreground-secondary)]">
          Sueldo líquido, finiquito, seguro de cesantía, part-time u honorarios, con los parámetros
          vigentes de la Dirección del Trabajo, el SII, la AFC y Previred. Gratis y sin registro: no
          te pedimos RUT ni correo.
        </p>
      </header>

      <section className="mt-8" aria-labelledby="omil-calcs-heading">
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 id="omil-calcs-heading" className="text-lg font-semibold text-[var(--foreground)]">
            Las más consultadas
          </h2>
          <Link
            href="/calculadoras"
            className="text-sm font-medium text-[var(--accent)] underline-offset-2 hover:underline"
          >
            Ver las {discoverableCalculators.length} calculadoras →
          </Link>
        </div>

        <Suspense fallback={null}>
          <OmilCalculatorGrid partner="omil-pudahuel" />
        </Suspense>
      </section>

      <section className="mt-10 rounded-2xl bg-[var(--accent-muted)] p-5 sm:p-6">
        <h2 className="text-base font-semibold text-[var(--foreground)]">
          ¿Preparando tu currículum o una entrevista?
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-[var(--foreground-secondary)]">
          En CVListo.cl hay 8 herramientas gratuitas y sin registro: plantilla Word compatible con
          ATS, nota de tu CV de 1 a 7, cartas de presentación y práctica de entrevista.
        </p>
        <a
          href="https://cvlisto.cl/herramientas?utm_source=calculachile&utm_medium=omil_pudahuel&utm_campaign=difusion_laboral_2026"
          target="_blank"
          rel="noopener"
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
        >
          Ir a herramientas CV
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </section>

      <p className="mt-8 text-xs leading-relaxed text-[var(--foreground-muted)]">
        CalculaChile entrega estimaciones referenciales basadas en normativa oficial vigente. Los
        datos que ingresas se calculan en tu navegador y no se almacenan perfiles individuales. No
        reemplaza una liquidación formal ni un pronunciamiento de la Dirección del Trabajo.
      </p>
    </main>
  );
}
