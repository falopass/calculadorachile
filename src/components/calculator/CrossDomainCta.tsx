'use client';

import { useEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  buildCvlistoAccionUrl,
  getCvlistoCtaCopy,
  getCvlistoCtaCopyByOrigen,
  isCvlistoCtaCalculator,
  type CvlistoAccion,
  type CvlistoOrigen,
  type CvlistoPlacement,
} from '@/lib/cvlisto';
import { trackEvents } from '@/lib/analytics';

export interface CrossDomainCtaProps {
  /** ID de calculadora (allowlist laboral). */
  calculatorId?: string;
  /** Origen manual para guías/blog cuando no hay calc. */
  origen?: CvlistoOrigen | string;
  /**
   * Identificador de página de contenido para analytics
   * (ej. `blog:checklist-despido`, `guia:finiquito-laboral-chile`).
   */
  contentId?: string;
  placement?: CvlistoPlacement;
  /** Variante A/B opcional */
  experiment?: string;
  className?: string;
  /** Variante visual más compacta para footers de artículo */
  compact?: boolean;
}

/**
 * CTA contextual hacia CVListo (calculadoras laborales, guías y blog).
 */
export default function CrossDomainCta({
  calculatorId,
  origen: origenProp,
  contentId,
  placement = 'after_result',
  experiment,
  className = '',
  compact = false,
}: CrossDomainCtaProps) {
  const viewedRef = useRef(false);

  const fromCalc = calculatorId && isCvlistoCtaCalculator(calculatorId);
  const copy = fromCalc
    ? getCvlistoCtaCopy(calculatorId)
    : origenProp
      ? getCvlistoCtaCopyByOrigen(origenProp)
      : null;

  const trackingId =
    calculatorId && fromCalc
      ? calculatorId
      : contentId || (origenProp ? `content:${origenProp}` : 'content');

  useEffect(() => {
    if (!copy || viewedRef.current) return;
    viewedRef.current = true;
    trackEvents.employmentCtaViewed({
      calculatorId: trackingId,
      origin: copy.origen,
      position: placement,
      message: copy.title,
    });
  }, [copy, trackingId, placement]);

  if (!copy) {
    return null;
  }

  const urlOptions = {
    origen: copy.origen,
    placement,
    calculatorId: fromCalc ? calculatorId : undefined,
    experiment,
  };

  const handleClick = (link: CvlistoAccion) => {
    trackEvents.employmentCtaClicked({
      calculatorId: trackingId,
      origin: copy.origen,
      position: placement,
      experiment,
      message: copy.title,
      link,
    });
  };

  return (
    <aside
      className={`rounded-xl border border-[var(--color-primary-200)] bg-[var(--accent-muted)] ${
        compact ? 'p-4 md:p-5' : 'p-4 md:p-6'
      } ${className}`}
      aria-label="Siguiente paso en CVListo"
    >
      <p className="text-sm font-medium text-[var(--foreground-secondary)]">{copy.eyebrow}</p>
      <h3 className="mt-1 text-lg font-semibold leading-snug text-[var(--foreground)]">
        {copy.title}
      </h3>
      <p className="mt-1.5 text-sm leading-relaxed text-[var(--foreground-secondary)]">
        {copy.body}
      </p>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-5">
        <a
          href={buildCvlistoAccionUrl(copy.principal.accion, urlOptions)}
          target="_blank"
          rel="noopener"
          onClick={() => handleClick(copy.principal.accion)}
          className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-lg bg-[var(--color-primary-600)] px-5 text-base font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary-600)]"
        >
          {copy.principal.label}
          <ArrowUpRight className="h-4 w-4" aria-hidden />
        </a>
        <a
          href={buildCvlistoAccionUrl(copy.secundario.accion, urlOptions)}
          target="_blank"
          rel="noopener"
          onClick={() => handleClick(copy.secundario.accion)}
          className="inline-flex min-h-11 items-center justify-center text-sm font-semibold text-[var(--color-primary-600)] underline underline-offset-4 sm:justify-start"
        >
          {copy.secundario.label}
        </a>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-[var(--foreground-secondary)]">
        CVListo es del mismo creador de CalculaChile. Con cuenta gratis corrige 3 veces tu CV, sin
        tarjeta y sin inventar experiencia.
      </p>
    </aside>
  );
}
