'use client';

import { useEffect, useRef } from 'react';
import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import { getPartnerOffer } from '@/lib/partners';
import { event } from '@/lib/analytics';

export interface NextStepPartnerCardProps {
  /** ID de calculadora (allowlist en `PARTNER_CALCULATOR_IDS`). */
  calculatorId: string;
  /** Posición de ubicación para segmentación en analytics. */
  position?: 'after_result' | 'below_calculator' | 'sidebar';
  /** Variante visual compacta opcional. */
  compact?: boolean;
  className?: string;
}

function getSafeHost(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return 'unknown';
  }
}

/**
 * Bloque de siguiente paso contextual para calculadoras de alta intención.
 * - Sin env var configurada: muestra un recurso editorial neutro hacia el
 *   organismo oficial correspondiente (SII, DT, CMF) sin `rel="sponsored"`.
 * - Con env var `https://` válida: muestra divulgación transparente de
 *   afiliado/socio comercial, `rel="sponsored noopener noreferrer"` y
 *   envía eventos limpios a GA4.
 */
export default function NextStepPartnerCard({
  calculatorId,
  position = 'after_result',
  compact = false,
  className = '',
}: NextStepPartnerCardProps) {
  const viewedKeyRef = useRef<string | null>(null);
  const offer = getPartnerOffer(calculatorId);

  useEffect(() => {
    if (!offer) return;
    const trackingKey = `${offer.calculatorId}:${offer.mode}:${position}`;
    if (viewedKeyRef.current === trackingKey) return;
    viewedKeyRef.current = trackingKey;

    event('partner_offer_viewed', {
      calculator_id: offer.calculatorId,
      mode: offer.mode,
      partner_group: offer.group,
      position,
    });
  }, [offer, position]);

  if (!offer) {
    return null;
  }

  const handleClick = () => {
    event('partner_offer_clicked', {
      calculator_id: offer.calculatorId,
      mode: offer.mode,
      partner_group: offer.group,
      position,
      destination_host: getSafeHost(offer.href),
    });
  };

  return (
    <aside
      className={`rounded-2xl border border-[var(--border)] bg-[var(--surface)] ${
        compact ? 'p-4' : 'p-4 md:p-5'
      } ${className}`.trim()}
      aria-label={`${offer.badge}: ${offer.title}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--foreground-muted)]">
          {offer.eyebrow}
        </p>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
            offer.mode === 'sponsored'
              ? 'bg-amber-50 text-amber-800'
              : 'bg-[var(--accent-muted)] text-[var(--accent)]'
          }`}
        >
          {offer.mode === 'official' && <ShieldCheck className="h-3 w-3" aria-hidden="true" />}
          {offer.badge}
        </span>
      </div>

      <h3 className="mt-2 text-sm font-semibold leading-snug text-[var(--foreground)] md:text-base">
        {offer.title}
      </h3>

      <p
        className={`mt-1.5 leading-relaxed text-[var(--foreground-secondary)] ${
          compact ? 'text-xs' : 'text-sm'
        }`}
      >
        {offer.description}
      </p>

      <div className="mt-3">
        <a
          href={offer.href}
          target="_blank"
          rel={offer.rel}
          onClick={handleClick}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--accent)] bg-[var(--background)] px-4 py-2 text-sm font-semibold text-[var(--accent)] transition hover:bg-[var(--accent)] hover:text-white"
        >
          <span>{offer.ctaLabel}</span>
          <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </a>
      </div>

      {offer.mode === 'sponsored' && offer.disclosure ? (
        <p className="mt-3 text-xs leading-relaxed text-[var(--foreground-muted)]">
          {offer.disclosure}
        </p>
      ) : (
        <p className="mt-3 text-xs leading-relaxed text-[var(--foreground-muted)]">
          Enlace directo gratuito a {offer.sourceName}. CalculaChile no cobra comisiones por este
          recurso oficial.
        </p>
      )}
    </aside>
  );
}
