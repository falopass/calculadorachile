'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { AUTHOR } from '@/lib/seo/author';
import PremiumCalculatorShell from '@/components/calculator/PremiumCalculatorShell';
import SeoStructuredData from '@/components/calculator/SeoStructuredData';
import CalculatorPageLayout, {
  type CalculatorDataDate,
} from '@/components/calculator/CalculatorPageLayout';
import LiveValuesSection from '@/components/calculator/LiveValuesSection';
import RelatedCalculators, {
  type RelatedCalculatorsProps,
} from '@/components/calculator/RelatedCalculators';
import OfficialSources from '@/components/calculator/OfficialSources';
import CalculatorMethodology from '@/components/calculator/CalculatorMethodology';
import CalculatorNormativeTable from '@/components/calculator/CalculatorNormativeTable';
import CalculatorEditorial from '@/components/calculator/CalculatorEditorial';
import { useCalculationFn } from '@/lib/hooks/useCalculationFn';
import type { ClusterLink } from '@/lib/seo/category-clusters';
import type { LiveKind } from '@/lib/seo/live-value-title';
import type { QuickAnswer, QuickAnswerLink } from '@/data/calculator-quick-answers';
import type { ModoLibreta } from '@/lib/calculations/libreta-notas';

// Aparte para que las demás calculadoras no descarguen la libreta.
const LibretaNotas = dynamic(() => import('@/components/calculator/LibretaNotas'));

/** Calculadoras de notas que abren la libreta en vez del formulario común. */
const MODO_LIBRETA: Record<string, ModoLibreta> = {
  'promedio-notas': 'promedio',
  'notas-porcentajes': 'porcentajes',
  'calculadora-nota-para-aprobar': 'examen',
};

/** Valor en vivo resuelto server-side (UTM/UF/dólar) para el bloque SSR. */
export interface LiveValueBlock {
  kind: LiveKind;
  value: number;
  /** H2 ya formateado, ej. "Valor UTM septiembre 2026: $71.721". */
  heading: string;
  /** Fecha formateada dd-mm-aaaa (America/Santiago). */
  date: string;
  sourceLabel: string;
  /** URL oficial de la fuente, si existe. */
  sourceUrl?: string;
  rows: { label: string; value: string }[];
  /** UTM del mes siguiente cuando el SII ya la publicó. */
  siguiente?: { titulo: string; detalle: string; enlace: string; href: string };
}

interface CalculatorPageClientProps {
  calculator: import('@/types/calculator').Calculator;
  canonicalUrl?: string;
  /** URL absoluta de la imagen OG dinámica para esta calculadora. */
  ogImageUrl?: string;
  /** URL absoluta de la guía pillar relacionada (si existe). */
  guideUrl?: string;
  /** Título de la guía pillar relacionada para mostrar en el bloque. */
  guideTitle?: string;
  /** Tiempo de lectura estimado en minutos (para mostrar en el bloque). */
  guideReadingTime?: number;
  /** Valor en vivo fresco (solo conversores UTM/UF/dólar). */
  liveValue?: LiveValueBlock;
  /** Contenido answer-first para calculadoras hero. */
  quickAnswer?: QuickAnswer | null;
  // Se calculan en el servidor: importar el catálogo aquí lo mete entero en el JS del cliente.
  clusterLinks: ClusterLink[];
  related: RelatedCalculatorsProps['calculators'];
  /** Fecha del dato (UF, cotización) separada de la revisión editorial. */
  dataDate?: CalculatorDataDate;
}

function buildSeoIntro(calculator: import('@/types/calculator').Calculator): string {
  const baseDesc = calculator.description.trim();
  const categoryText = (() => {
    switch (calculator.category) {
      case 'sueldo':
        return 'cálculos de sueldo y remuneraciones';
      case 'impuestos':
        return 'cálculos tributarios e impuestos chilenos';
      case 'beneficios':
        return 'cálculos de beneficios laborales y derechos del Código del Trabajo';
      case 'conversiones':
        return 'conversores entre unidades chilenas';
      case 'familia':
        return 'cálculos familiares y dependientes';
      case 'vivienda':
        return 'cálculos de vivienda y bienes raíces';
      case 'vehiculos':
        return 'cálculos vehiculares y permisos de circulación';
      case 'empresas':
        return 'cálculos para empresas y PYMEs';
      case 'pension':
        return 'cálculos previsionales y pensiones';
      case 'educacion':
        return 'cálculos educacionales y créditos';
      case 'hogar':
        return 'cálculos del hogar y servicios básicos';
      default:
        return 'cálculos chilenos';
    }
  })();
  const legalContext = calculator.faq?.[0]?.answer
    ? calculator.faq[0].answer
        .split(/\. (?=[A-ZÁÉÍÓÚÑ¿¡«])/)
        .slice(0, 2)
        .join('. ')
        .trim()
    : '';

  return `${baseDesc} Forma parte del catálogo de ${categoryText} de CalculaChile. Revisa la metodología, los supuestos, las limitaciones y las fuentes declaradas antes de usar la estimación.${legalContext ? ` ${legalContext}.` : ''}`;
}

function QuickAnswerTextLink({ link }: { link: QuickAnswerLink }) {
  const isExternal = /^https?:\/\//.test(link.href);
  return (
    <a
      href={link.href}
      target={isExternal ? '_blank' : undefined}
      rel={isExternal ? 'noopener' : undefined}
      className="font-medium text-[var(--color-primary-600)] hover:underline"
    >
      {link.text}
    </a>
  );
}

function QuickAnswerReview({
  reviewNote,
  sources,
}: {
  reviewNote?: string;
  sources?: QuickAnswerLink[];
}) {
  if (!reviewNote && (!sources || sources.length === 0)) return null;
  return (
    <div className="mt-3 space-y-1 text-xs leading-relaxed text-[var(--foreground-muted)]">
      {reviewNote && <p>{reviewNote}</p>}
      {sources && sources.length > 0 && (
        <p>
          Fuentes y recursos:{' '}
          {sources.map((source, index) => (
            <span key={source.href + index}>
              {index > 0 && ' · '}
              <QuickAnswerTextLink link={source} />
            </span>
          ))}
        </p>
      )}
    </div>
  );
}

function EjemploTabla({
  tabla,
  captionId,
}: {
  tabla: NonNullable<QuickAnswer['example']>;
  captionId: string;
}) {
  return (
    <section
      id={tabla.id}
      className="mt-8 scroll-mt-24 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 md:mt-10 md:p-6"
    >
      <h2 className="text-lg font-semibold text-[var(--foreground)] md:text-xl">
        {tabla.title ?? 'Ejemplos calculados'}
      </h2>
      <div className="mt-4 overflow-x-auto">
        <table
          aria-labelledby={captionId}
          className={tabla.headers.length > 3 ? 'w-full min-w-[28rem] text-sm' : 'w-full text-sm'}
        >
          <caption
            id={captionId}
            className="caption-bottom pt-3 text-left text-xs text-[var(--foreground-muted)]"
          >
            {tabla.caption}
          </caption>
          <thead>
            <tr className="border-b border-[var(--border)]">
              {tabla.headers.map((h) => (
                <th
                  key={h}
                  scope="col"
                  className="py-2 pr-4 text-left font-semibold text-[var(--foreground)] last:pr-0"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tabla.rows.map((row, i) => (
              <tr key={i} className="border-b border-[var(--border)] last:border-0">
                {row.map((cell, j) =>
                  j === 0 ? (
                    <th
                      key={j}
                      scope="row"
                      className="py-2 pr-4 text-left font-medium text-[var(--foreground-secondary)]"
                    >
                      {cell}
                    </th>
                  ) : (
                    <td key={j} className="py-2 pr-4 tabular-nums text-[var(--foreground)] last:pr-0">
                      {cell}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <QuickAnswerReview reviewNote={tabla.reviewNote} sources={tabla.sources} />
    </section>
  );
}

function CalculatorReferenceContent({
  calculator,
}: {
  calculator: import('@/types/calculator').Calculator;
}) {
  return (
    <>
      {calculator.methodology && <CalculatorMethodology methodology={calculator.methodology} />}

      {calculator.sources && calculator.sources.length > 0 && (
        <OfficialSources sources={calculator.sources} className="mt-8 md:mt-10" />
      )}

      <p className="mt-4 text-xs text-[var(--foreground-muted)]">
        Revisado por{' '}
        <Link
          href="/acerca-de"
          className="font-medium text-[var(--color-primary-600)] hover:underline"
        >
          {AUTHOR.name}
        </Link>{' '}
        ·{' '}
        <Link
          href="/metodologia#reportar-correccion"
          className="font-medium text-[var(--color-primary-600)] hover:underline"
        >
          Reportar un dato o fuente que requiera revisión
        </Link>
      </p>
    </>
  );
}

export default function CalculatorPageClient({
  calculator,
  canonicalUrl,
  ogImageUrl,
  guideUrl,
  guideTitle,
  guideReadingTime,
  liveValue,
  quickAnswer,
  clusterLinks,
  related,
  dataDate,
}: CalculatorPageClientProps) {
  const { calculateFn, missing } = useCalculationFn(calculator.id);

  const seoIntroText = buildSeoIntro(calculator);
  const title = quickAnswer?.h1 ?? calculator.name;
  const modoLibreta = MODO_LIBRETA[calculator.id];
  const shortAnswersPlacement = quickAnswer?.shortAnswersPlacement ?? 'top';
  const shortAnswersBlock =
    quickAnswer?.shortAnswers && quickAnswer.shortAnswers.length > 0 ? (
      <div className="mb-6 max-w-3xl space-y-4">
        {quickAnswer.shortAnswers.map((qa) => (
          <div key={qa.question}>
            <h2 className="text-base font-semibold text-[var(--foreground)]">{qa.question}</h2>
            <p className="mt-1 text-sm leading-relaxed text-[var(--foreground-secondary)] sm:text-base">
              {qa.answer}
            </p>
            <p className="mt-1 text-xs text-[var(--foreground-muted)]">
              Fuente:{' '}
              {qa.sources.map((src, i) => (
                <span key={src.href + i}>
                  {i > 0 && ' · '}
                  <QuickAnswerTextLink link={src} />
                </span>
              ))}
            </p>
          </div>
        ))}
      </div>
    ) : null;

  if (missing) {
    return (
      <CalculatorPageLayout
        title={title}
        description={calculator.description}
        calculatorId={calculator.id}
        lastReviewed={calculator.lastReviewed}
        dataDate={dataDate}
      >
        {canonicalUrl && (
          <SeoStructuredData
            calculator={calculator}
            url={canonicalUrl}
            imageUrl={ogImageUrl}
            guideUrl={guideUrl}
          />
        )}

        <section className="rounded-2xl border border-[var(--color-warning-200)] bg-[var(--color-warning-50)] p-6 text-center shadow-sm md:p-8">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-warning-100)]">
            <svg
              className="w-8 h-8 text-[var(--color-warning-600)]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-[var(--foreground)]">
            No pudimos cargar la herramienta en este momento
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-[var(--foreground-secondary)]">
            Intenta recargar la página. Mientras lo resolvemos, puedes revisar cómo funciona esta
            estimación, sus fuentes oficiales y sus limitaciones antes de tomar una decisión.
          </p>
          <Link
            href="/metodologia#reportar-correccion"
            className="mt-5 inline-flex text-sm font-semibold text-[var(--color-primary-700)] hover:underline"
          >
            Informar un problema con esta calculadora
          </Link>
        </section>

        <CalculatorReferenceContent calculator={calculator} />
      </CalculatorPageLayout>
    );
  }

  return (
    <CalculatorPageLayout
      title={title}
      description={calculator.description}
      calculatorId={calculator.id}
      lastReviewed={calculator.lastReviewed}
      dataDate={dataDate}
    >
      {canonicalUrl && (
        <SeoStructuredData
          calculator={calculator}
          url={canonicalUrl}
          imageUrl={ogImageUrl}
          guideUrl={guideUrl}
        />
      )}

      {quickAnswer && (
        <p
          id={quickAnswer.anchorId}
          className="mb-6 max-w-3xl text-sm leading-relaxed text-[var(--foreground-secondary)] sm:text-base"
        >
          {quickAnswer.leadParts
            ? quickAnswer.leadParts.map((part, i) =>
                typeof part === 'string' ? part : <QuickAnswerTextLink key={i} link={part} />,
              )
            : quickAnswer.lead}
        </p>
      )}

      {shortAnswersPlacement === 'top' && shortAnswersBlock}

      {quickAnswer?.topTable && (
        <section
          id={quickAnswer.topTable.id}
          className="mb-6 max-w-3xl scroll-mt-24 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 md:p-6"
        >
          <h2 className="text-base font-semibold text-[var(--foreground)]">
            {quickAnswer.topTable.title}
          </h2>
          {quickAnswer.topTable.links && quickAnswer.topTable.links.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
              {quickAnswer.topTable.links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="font-medium text-[var(--color-primary-600)] hover:underline"
                >
                  {link.text}
                </a>
              ))}
            </div>
          )}
          <div className="mt-3 overflow-x-auto">
            <table aria-labelledby="respuesta-tabla" className="w-full text-sm">
              <caption
                id="respuesta-tabla"
                className="caption-bottom pt-3 text-left text-xs text-[var(--foreground-muted)]"
              >
                {quickAnswer.topTable.caption}
              </caption>
              <thead>
                <tr className="border-b border-[var(--border)]">
                  {quickAnswer.topTable.headers.map((h) => (
                    <th
                      key={h}
                      scope="col"
                      className="py-2 pr-4 text-left font-semibold text-[var(--foreground)] last:pr-0"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {quickAnswer.topTable.rows.map((row, i) => (
                  <tr key={i} className="border-b border-[var(--border)] last:border-0">
                    {row.map((cell, j) =>
                      j === 0 ? (
                        <th
                          key={j}
                          id={
                            quickAnswer.topTable?.rowAnchorPrefix
                              ? `${quickAnswer.topTable.rowAnchorPrefix}-${i + 1}-dias`
                              : undefined
                          }
                          scope="row"
                          className="scroll-mt-24 py-2 pr-4 text-left font-medium text-[var(--foreground-secondary)]"
                        >
                          {cell}
                        </th>
                      ) : (
                        <td
                          key={j}
                          className="py-2 pr-4 tabular-nums text-[var(--foreground)] last:pr-0"
                        >
                          {cell}
                        </td>
                      ),
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <QuickAnswerReview
            reviewNote={quickAnswer.topTable.reviewNote}
            sources={quickAnswer.topTable.sources}
          />
        </section>
      )}

      {liveValue && (
        <section
          className="mb-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 md:p-6"
          aria-label={liveValue.heading}
        >
          <h2 className="text-lg font-semibold text-[var(--foreground)] md:text-xl">
            {liveValue.heading}
          </h2>
          <p className="mt-1 text-xs text-[var(--foreground-muted)]">
            Fuente:{' '}
            {liveValue.sourceUrl ? (
              <a
                href={liveValue.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[var(--color-primary-600)] hover:underline"
              >
                {liveValue.sourceLabel}
              </a>
            ) : (
              liveValue.sourceLabel
            )}{' '}
            · actualizado {liveValue.date}
          </p>
          {liveValue.siguiente && (
            <p className="mt-3 rounded-xl bg-[var(--accent-muted)] p-3 text-sm text-[var(--foreground)]">
              <strong>{liveValue.siguiente.titulo}.</strong> {liveValue.siguiente.detalle}{' '}
              <Link
                href={liveValue.siguiente.href}
                className="font-semibold text-[var(--accent)] underline underline-offset-4"
              >
                {liveValue.siguiente.enlace}
              </Link>
            </p>
          )}
          <table aria-labelledby="indicador-tabla" className="mt-4 w-full text-sm">
            <caption id="indicador-tabla" className="sr-only">
              Equivalencias calculadas con el valor vigente del indicador.
            </caption>
            <thead className="sr-only">
              <tr>
                <th scope="col">Monto original</th>
                <th scope="col">Equivalencia</th>
              </tr>
            </thead>
            <tbody>
              {liveValue.rows.map((row) => (
                <tr key={row.label} className="border-b border-[var(--border)] last:border-0">
                  <th
                    scope="row"
                    className="py-2 pr-4 text-left font-medium text-[var(--foreground-secondary)]"
                  >
                    {row.label}
                  </th>
                  <td className="py-2 text-right tabular-nums font-semibold text-[var(--foreground)]">
                    {row.value}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <CalculatorEditorial calculatorId={calculator.id} position="top" />

      {modoLibreta ? (
        <LibretaNotas modo={modoLibreta} calculatorId={calculator.id} />
      ) : (
        <PremiumCalculatorShell calculator={calculator} calculateFn={calculateFn} />
      )}

      {shortAnswersPlacement === 'after-calculator' && shortAnswersBlock && (
        <div className="mt-8 md:mt-10">{shortAnswersBlock}</div>
      )}

      <CalculatorReferenceContent calculator={calculator} />

      {quickAnswer?.example && <EjemploTabla tabla={quickAnswer.example} captionId="ejemplos-tabla" />}
      {quickAnswer?.tablas?.map((tabla, i) => (
        <EjemploTabla key={tabla.title ?? i} tabla={tabla} captionId={`tabla-extra-${i + 1}`} />
      ))}

      <CalculatorEditorial calculatorId={calculator.id} position="bottom" />

      <CalculatorNormativeTable calculatorId={calculator.id} />

      <div className="mt-8 md:mt-10 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-7">
          <h2 className="flex items-center gap-2 text-lg md:text-xl font-semibold text-[var(--foreground)] mb-4">
            <svg
              className="w-5 h-5 text-[var(--color-primary-500)]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            Sobre {calculator.name.toLowerCase()}
          </h2>
          {!quickAnswer && (
            <p className="text-sm md:text-base text-[var(--foreground-secondary)] leading-relaxed">
              {seoIntroText}
            </p>
          )}
          <p className="mt-3 text-sm md:text-base text-[var(--foreground-secondary)] leading-relaxed">
            Ingresa los datos solicitados arriba y los resultados se mostrarán automáticamente, sin
            necesidad de hacer clic en ningún botón.
          </p>
          <LiveValuesSection />
        </section>

        {calculator.faq && calculator.faq.length > 0 && (
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-7">
            <h2 className="flex items-center gap-2 text-lg md:text-xl font-semibold text-[var(--foreground)] mb-4">
              <svg
                className="w-5 h-5 text-[var(--color-primary-500)]"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              Preguntas frecuentes
            </h2>
            <div className="space-y-4">
              {calculator.faq.slice(0, 5).map((faq, index) => (
                <div
                  key={index}
                  className="border-b border-[var(--border)] pb-4 last:border-0 last:pb-0"
                >
                  <h3 className="text-sm font-semibold text-[var(--foreground)] mb-1">
                    {faq.question}
                  </h3>
                  <p className="text-sm text-[var(--foreground-secondary)] leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
            {calculator.faq.length > 5 && (
              <details className="mt-4 pt-4 border-t border-[var(--border)]">
                <summary className="cursor-pointer text-sm font-medium text-[var(--color-primary-600)] hover:text-[var(--color-primary-700)]">
                  Ver más preguntas ({calculator.faq.length - 5})
                </summary>
                <div className="mt-4 space-y-4">
                  {calculator.faq.slice(5).map((faq, index) => (
                    <div
                      key={index}
                      className="border-b border-[var(--border)] pb-4 last:border-0 last:pb-0"
                    >
                      <h3 className="text-sm font-semibold text-[var(--foreground)] mb-1">
                        {faq.question}
                      </h3>
                      <p className="text-sm text-[var(--foreground-secondary)] leading-relaxed">
                        {faq.answer}
                      </p>
                    </div>
                  ))}
                </div>
              </details>
            )}
          </section>
        )}
      </div>

      {/* Enlazado interno semántico por clúster temático (100% de calculadoras cubiertas) */}
      {(() => {
        const links = clusterLinks;
        if (!links || links.length === 0) return null;
        return (
          <section className="mt-8 md:mt-10" aria-label="Calculadoras y recursos relacionados">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-[var(--color-primary-600)]">
              Herramientas y recursos relacionados
            </p>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {links.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="group block h-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5 transition-all hover:border-[var(--color-primary-500)]/30 hover:shadow-sm"
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-sm font-semibold text-[var(--foreground)] group-hover:text-[var(--color-primary-600)] transition-colors">
                        {item.label}
                      </span>
                      {item.badge && (
                        <span className="shrink-0 rounded-full bg-[var(--color-primary-500)]/10 px-2 py-0.5 text-xs font-semibold text-[var(--color-primary-600)]">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    {item.desc ? (
                      <span className="mt-1 block text-xs text-[var(--foreground-secondary)] line-clamp-2 leading-relaxed">
                        {item.desc}
                      </span>
                    ) : null}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })()}

      {guideUrl && guideTitle && (
        <section className="mt-8 md:mt-10">
          <a
            href={guideUrl}
            className="group block rounded-2xl border border-[var(--border)] bg-gradient-to-br from-[var(--color-primary-500)]/5 to-[var(--color-primary-500)]/[0.02] hover:from-[var(--color-primary-500)]/10 hover:to-[var(--color-primary-500)]/5 hover:border-[var(--color-primary-500)]/30 transition-all p-6 md:p-7"
          >
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-11 h-11 rounded-xl bg-[var(--color-primary-500)]/10 flex items-center justify-center">
                <svg
                  className="w-5 h-5 text-[var(--color-primary-500)]"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                  aria-hidden
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                  />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium uppercase tracking-wide text-[var(--color-primary-600)] mb-1">
                  Guía completa
                </p>
                <h2 className="text-base md:text-lg font-semibold text-[var(--foreground)] mb-1.5 group-hover:text-[var(--color-primary-600)] transition-colors leading-snug">
                  {guideTitle}
                </h2>
                <p className="text-sm text-[var(--foreground-secondary)] leading-relaxed">
                  Lee la guía completa con fórmulas, ejemplos numéricos en pesos chilenos y bases
                  legales citadas.
                  {guideReadingTime ? ` Tiempo estimado: ${guideReadingTime} minutos.` : ''}
                </p>
              </div>
              <div className="flex-shrink-0 self-center">
                <svg
                  className="w-5 h-5 text-[var(--foreground-muted)] group-hover:text-[var(--color-primary-500)] group-hover:translate-x-0.5 transition-all"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                  aria-hidden
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </div>
            </div>
          </a>
        </section>
      )}

      <RelatedCalculators calculators={related} title="También te puede interesar" />
    </CalculatorPageLayout>
  );
}
