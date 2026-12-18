'use client';

import { useMemo } from 'react';
import { useLiveValues, type LiveValues } from '@/lib/hooks/useLiveValues';
import { INGRESO_MINIMO } from '@/lib/values/constants';
import BasicCalculator from '@/components/home/BasicCalculator';

/**
 * OfficialValuesBlock — Bloque 1 de la home.
 *
 * Es lo primero que ve el usuario: los valores oficiales del día en
 * grilla horizontal (UF, UTM, dólar observado, ingreso mínimo 2026).
 * Cada monto se muestra en Geist Mono 500, grande, con la fecha de
 * actualización debajo.
 *
 * Client island: usa `useLiveValues()` directo (no hay ValuesProvider
 * en el root layout, igual que el LiveValuesStrip anterior). Hidrata
 * con fallback estático y refresca desde /api/values al montar.
 *
 * No hardcodea montos: UF/UTM/dólar vienen del hook, el ingreso mínimo
 * de `INGRESO_MINIMO` (constante oficial del proyecto).
 */
export default function OfficialValuesBlock({ initial }: { initial?: Partial<LiveValues> }) {
  const { uf, utm, dolar, lastUpdated, source } = useLiveValues({ initial });

  const updatedLabel = useMemo(() => {
    if (!lastUpdated) {
      return source === 'fallback'
        ? 'fecha de respaldo: verifica la fuente oficial'
        : 'fecha no disponible';
    }
    try {
      return new Date(lastUpdated).toLocaleDateString('es-CL', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        // Zona fija: SSR (UTC) y el navegador del visitante deben
        // renderizar el mismo día o React detecta mismatch de hidratación.
        timeZone: 'America/Santiago',
      });
    } catch {
      return 'fecha no disponible';
    }
  }, [lastUpdated, source]);

  const sourceLabel = useMemo(() => {
    if (source === 'cmf') return 'Comisión para el Mercado Financiero';
    if (source === 'bcentral') return 'Banco Central de Chile';
    if (source === 'mindicador') return 'Mindicador como referencia';
    return 'Respaldo local: confirma en la fuente oficial';
  }, [source]);

  const items = [
    { label: 'UF', value: formatCLP(uf, 2) },
    { label: 'UTM', value: formatCLP(utm) },
    { label: 'Dólar observado', value: formatCLP(dolar.observado, 2) },
    { label: 'Ingreso mínimo de referencia', value: formatCLP(INGRESO_MINIMO.mensual) },
  ];

  return (
    <section className="border-b border-[var(--border)]">
      <div className="container-base py-6 md:py-8">
        {/* p (no heading): queda antes del h1 de la página; un h2 aquí
            rompería la jerarquía de encabezados para lectores de pantalla. */}
        <p className="text-sm font-semibold text-[var(--foreground)]">
          Indicadores de referencia
        </p>
        <div className="mt-3 grid gap-px overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--border)] sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <div key={item.label} className="bg-[var(--surface)] p-5 md:p-6">
              <p className="text-xs font-medium uppercase tracking-wide text-[var(--foreground-muted)]">
                {item.label}
              </p>
              <p className="mt-3 font-mono text-3xl font-medium tracking-[-0.03em] text-[var(--foreground)] md:text-4xl">
                {item.value}
              </p>
              <p className="mt-2 text-xs text-[var(--foreground-muted)]">{updatedLabel}</p>
            </div>
          ))}
        </div>

        {/* min-h: el texto de respaldo ocupa 2 líneas en móvil y el de la
            fuente en vivo 1; reservar 2 evita que la página salte (CLS). */}
        <p className="mt-3 min-h-8 text-xs text-[var(--foreground-muted)] md:min-h-0">
          {sourceLabel} — {updatedLabel}
        </p>

        <div className="mt-8 grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(320px,390px)] lg:gap-10">
          <div className="max-w-2xl lg:pt-5">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--foreground-secondary)]">
              Plataforma web gratuita · calculadorachile.cl
            </p>

            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.02em] text-[var(--foreground)] md:text-5xl">
              Calculadora online gratis para Chile
            </h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-[var(--foreground-secondary)]">
              Calcula directo en el navegador, sin registro ni descargar apps: suma, resta,
              multiplica y divide en la calculadora básica, o usa el buscador y el catálogo para
              sueldo líquido, finiquito, UF e IVA en Chile.
            </p>
          </div>

          <BasicCalculator />
        </div>
      </div>
    </section>
  );
}

function formatCLP(value: number, decimals = 0) {
  return `$${value.toLocaleString('es-CL', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}
