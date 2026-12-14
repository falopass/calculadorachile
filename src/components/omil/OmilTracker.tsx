'use client';

import { useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { analyticsBlocked, event as gaEvent } from '@/lib/analytics';
import type { OmilChannel } from '@/lib/omil/metrics';

function resolveChannel(medium: string | null): OmilChannel {
  if (medium === 'qr') return 'qr';
  if (medium === 'redes' || medium === 'social') return 'redes';
  return 'directo';
}

function postBeacon(payload: Record<string, unknown>): void {
  try {
    const json = JSON.stringify(payload);
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([json], { type: 'application/json' });
      if (navigator.sendBeacon('/api/omil/track', blob)) return;
    }
    void fetch('/api/omil/track', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: json,
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    // silencioso
  }
}

export function trackOmilCalculatorClick(
  partner: string,
  channel: OmilChannel,
  calculatorSlug: string,
): void {
  if (analyticsBlocked()) return;
  gaEvent('omil_calculator_clicked', {
    partner,
    channel,
    calculator_slug: calculatorSlug,
  });
  postBeacon({
    partner,
    event: 'calc_click',
    channel,
    target: calculatorSlug,
  });
}

export default function OmilTracker({ partner }: { partner: string }) {
  const searchParams = useSearchParams();
  const startedAtRef = useRef<number>(0);
  const sentStayRef = useRef<boolean>(false);

  const channel = resolveChannel(searchParams?.get('utm_medium') ?? null);

  useEffect(() => {
    if (analyticsBlocked()) return;
    startedAtRef.current = Date.now();
    sentStayRef.current = false;

    gaEvent('omil_landing_viewed', { partner, channel });
    postBeacon({ partner, event: 'page_open', channel });

    const flushStay = () => {
      if (sentStayRef.current || startedAtRef.current === 0) return;
      const elapsedSec = Math.round((Date.now() - startedAtRef.current) / 1000);
      if (elapsedSec < 1) return;
      sentStayRef.current = true;
      gaEvent('omil_session_stay', {
        partner,
        channel,
        stay_seconds: Math.min(1800, elapsedSec),
      });
      postBeacon({
        partner,
        event: 'stay',
        channel,
        staySeconds: Math.min(1800, elapsedSec),
      });
    };

    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flushStay();
    };
    window.addEventListener('pagehide', flushStay);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      flushStay();
      window.removeEventListener('pagehide', flushStay);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [partner, channel]);

  return null;
}
