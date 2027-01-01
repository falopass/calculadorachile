'use client';

import { useMemo } from 'react';
import { useLiveValues, type LiveValues } from '@/lib/hooks/useLiveValues';
import { INGRESO_MINIMO, getAvisoIngresoMinimo2027 } from '@/lib/values/constants';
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
  const { uf, utm, dolar, lastUpdated, ufFecha, utmFecha, dolarFecha, source } = useLiveValues({
    initial,
  });

  const updatedLabel = useMemo(() => {
    if (!lastUpdated) {
      return source === 'fallback'
        ? 'fecha de respaldo: verifica la fuente oficial'
        : 'fecha no disponible';
    }
    return formatFechaSantiago(lastUpdated, 'dia') ?? 'fecha no disponible';
  }, [lastUpdated, source]);

  const sourceLabel = useMemo(() => {
    if (source === 'cmf') return 'Comisión para el Mercado Financiero';
    if (source === 'bcentral') return 'Banco Central de Chile';
    if (source === 'mindicador') return 'Mindicador como referencia';
    return 'Respaldo local: confirma en la fuente oficial';
  }, [source]);

  const ufDateLabel = useMemo(() => {
    const formatted = formatFechaSantiago(ufFecha, 'dia');
    return formatted ? `Vigencia ${formatted}` : 'Vigencia por confirmar';
  }, [ufFecha]);

  const utmDateLabel = useMemo(() => {
    const formatted = formatFechaSantiago(utmFecha, 'mes');
    return formatted ? `Mes ${formatted}` : 'Mes de vigencia por confirmar';
  }, [utmFecha]);

  const dolarDateLabel = useMemo(() => {
    const formatted = formatFechaSantiago(dolarFecha, 'dia');
    return formatted ? `Observado ${formatted}` : 'Fecha de observación por confirmar';
  }, [dolarFecha]);

  const immDateLabel = useMemo(() => {
    const formatted = formatFechaSantiago(INGRESO_MINIMO.vigente_desde, 'dia');
    return formatted
      ? `Vigente desde ${formatted} (Ley ${INGRESO_MINIMO.ley})`
      : `Ley ${INGRESO_MINIMO.ley}`;
  }, []);

  const items = [
    { label: 'UF', value: formatCLP(uf, 2), dateLabel: ufDateLabel },
    { label: 'UTM', value: formatCLP(utm), dateLabel: utmDateLabel },
    { label: 'Dólar observado', value: formatCLP(dolar.observado, 2), dateLabel: dolarDateLabel },
    {
      label: 'Ingreso mínimo de referencia',
      value: formatCLP(INGRESO_MINIMO.mensual),
      dateLabel: immDateLabel,
    },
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
              <p className="mt-2 text-xs text-[var(--foreground-muted)]">{item.dateLabel}</p>
            </div>
          ))}
        </div>

        {/* min-h: el texto de respaldo ocupa 2 líneas en móvil y el de la
            fuente en vivo 1; reservar 2 evita que la página salte (CLS). */}
        <p className="mt-3 min-h-8 text-xs text-[var(--foreground-muted)] md:min-h-0">
          {sourceLabel} · Consulta: {updatedLabel}
        </p>
        {getAvisoIngresoMinimo2027() && (
          <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium leading-snug text-amber-950">
            {getAvisoIngresoMinimo2027()}.
          </p>
        )}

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

const MESES_CORTOS = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
] as const;

/**
 * Formatea una fecha ISO (solo día `AAAA-MM-DD` o timestamp completo) en hora
 * de Chile (`America/Santiago`). Una fecha solo-día se ancla a mediodía UTC
 * para no correrse al día anterior en UTC-3/UTC-4 ni romper hidratación SSR.
 * Usa meses fijos para evitar diferencias de puntuación ICU entre servidor y navegador.
 */
function formatFechaSantiago(iso: string | null | undefined, mode: 'dia' | 'mes'): string | null {
  if (!iso) return null;
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(iso) ? `${iso}T12:00:00.000Z` : iso;
  try {
    const parsed = new Date(normalized);
    if (Number.isNaN(parsed.getTime())) return null;
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Santiago',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(parsed);
    const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
    const year = get('year');
    const monthIdx = Number(get('month')) - 1;
    const day = get('day');
    const month = MESES_CORTOS[monthIdx];
    if (!year || !month) return null;
    return mode === 'mes' ? `${month} ${year}` : `${day} ${month} ${year}`;
  } catch {
    return null;
  }
}

function formatCLP(value: number, decimals = 0) {
  return `$${value.toLocaleString('es-CL', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}
