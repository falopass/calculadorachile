import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, CheckCircle2, FileCheck2, Lock, Sparkles } from 'lucide-react';
import { buildPageMetadata } from '@/lib/seo/metadata';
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
    <main className="mx-auto max-w-4xl px-4 py-8 sm:py-12">
      <Suspense fallback={null}>
        <OmilTracker partner="omil-pudahuel" />
      </Suspense>

      <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-sm)] sm:p-8">
        <div className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-muted)] px-3.5 py-1 text-xs font-semibold text-[var(--accent)]">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Orientación laboral gratuita · Difusión OMIL Pudahuel
        </div>

        <h1 className="mt-4 text-2xl font-bold tracking-tight text-[var(--foreground)] sm:text-3xl">
          Resuelve tus dudas laborales de Chile en segundos
        </h1>
        <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[var(--foreground-secondary)] sm:text-base">
          Calcula tu sueldo líquido, finiquito, seguro de cesantía, jornada part-time o boleta de
          honorarios con los parámetros legales vigentes en Chile (Dirección del Trabajo, SII, AFC y
          Previred).
        </p>

        <div className="mt-5 flex flex-wrap gap-3 text-xs font-medium text-[var(--foreground)]">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--surface-muted)] px-3 py-1.5">
            <CheckCircle2 className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            100% gratis
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--surface-muted)] px-3 py-1.5">
            <Lock className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            Sin registro ni RUT
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--surface-muted)] px-3 py-1.5">
            <FileCheck2 className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            Valores oficiales 2026
          </span>
        </div>
      </section>

      <section className="mt-7" aria-labelledby="omil-calcs-heading">
        <div className="mb-4 flex items-baseline justify-between gap-4">
          <h2 id="omil-calcs-heading" className="text-lg font-semibold text-[var(--foreground)]">
            Calculadoras laborales más consultadas
          </h2>
          <Link
            href="/calculadoras"
            className="text-sm font-medium text-[var(--accent)] hover:underline"
          >
            Ver las 120 calculadoras →
          </Link>
        </div>

        <Suspense fallback={null}>
          <OmilCalculatorGrid partner="omil-pudahuel" />
        </Suspense>
      </section>

      <section className="mt-7 rounded-2xl border border-[var(--border)] bg-[var(--accent-muted)] p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent)]">
              Complemento de empleabilidad gratuito
            </p>
            <h2 className="mt-1 text-base font-semibold text-[var(--foreground)]">
              ¿Necesitas preparar tu currículum o una entrevista?
            </h2>
            <p className="mt-1 text-sm text-[var(--foreground-secondary)]">
              En <strong>CVListo.cl</strong> tienes 8 herramientas gratuitas sin registro (plantilla
              Word ATS, nota de CV de 1 a 7, cartas y práctica de entrevista).
            </p>
          </div>
          <a
            href="https://cvlisto.cl/herramientas?utm_source=calculachile&utm_medium=omil_pudahuel&utm_campaign=difusion_laboral_2026"
            target="_blank"
            rel="noopener"
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)]"
          >
            Ir a herramientas CV
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </section>

      <p className="mt-6 text-center text-xs leading-relaxed text-[var(--foreground-muted)]">
        CalculaChile entrega estimaciones referenciales basadas en normativa oficial vigente. Los
        datos que ingresas se calculan en tu navegador y no se almacenan perfiles individuales. No
        reemplaza una liquidación formal ni un pronunciamiento de la Dirección del Trabajo.
      </p>
    </main>
  );
}
