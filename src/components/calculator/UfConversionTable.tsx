// ============================================
// Tabla SSR de equivalencias UF → CLP y bloque "Valor UF de mañana"
// ----------------------------------------------
// Server Component (light-only, sin JS cliente) renderizado en
// `/calculadoras/calculadora-uf-clp` para responder búsquedas directas
// de 1 / 10 / 30 / 100 UF a pesos chilenos, tabla rápida hasta 3.000 UF
// y valor oficial de la UF de mañana cuando está publicado por el BCCh.
// ============================================

import React from 'react';
import Link from 'next/link';
import { calculateUFCLP } from '@/lib/calculations/uf-clp';
import { formatCLP, formatCLP2 } from '@/lib/formatters';
import { fechaLarga } from '@/lib/feriados';
import { mesActualHref } from '@/lib/meses';
import type { UfMananaInfo } from '@/lib/values/uf-diaria';
import { MONTOS_UF, slugMontoUf } from '@/app/uf/_lib/segmentos';

export interface UfConversionTableProps {
  /** Valor vigente de 1 UF en CLP. */
  ufValue: number;
  /** Día calendario de vigencia en America/Santiago (YYYY-MM-DD). */
  ufFechaISO: string;
  /** Etiqueta legible de la fuente oficial. */
  sourceLabel: string;
  /** Valor oficial de la UF de mañana, solo si está publicado en la serie. */
  tomorrow: UfMananaInfo | null;
}

const FEATURED_UF_AMOUNTS = [
  {
    uf: 1,
    heading: '1 UF a pesos chilenos',
    context: 'Valor oficial diario de referencia para contratos, dividendos y arriendos.',
  },
  {
    uf: 10,
    heading: '10 UF a pesos chilenos',
    context: 'Referencia habitual en seguros, deducibles, arriendos y tarifas profesionales.',
  },
  {
    uf: 30,
    heading: '30 UF a pesos chilenos',
    context: 'Rango común en cuotas hipotecarias, planes de salud y garantías.',
  },
  {
    uf: 100,
    heading: '100 UF a pesos chilenos',
    context: 'Referencia para ahorro habitacional, pies de vivienda y topes laborales (90 UF).',
  },
] as const;

const QUICK_TABLE_AMOUNTS = [1, 5, 10, 30, 50, 80, 100, 500, 1000, 3000] as const;

/**
 * Montos con página propia `/uf/<N>-uf-a-pesos` enlazados desde esta tabla.
 * 30 UF queda fuera a propósito: su página está en un piloto de CTR activo
 * (19-12-2026) y no se le cambian las señales de enlazado interno.
 */
const MONTOS_EXCLUIDOS_DEL_ENLACE = new Set<number>([30]);

function hrefMontoUf(uf: number): string | null {
  if (MONTOS_EXCLUIDOS_DEL_ENLACE.has(uf)) return null;
  return (MONTOS_UF as readonly number[]).includes(uf) ? `/uf/${slugMontoUf(uf)}` : null;
}

function formatDDMMYYYYFromISO(iso: string): string {
  const [year, month, day] = iso.split('-');
  if (!year || !month || !day) return iso;
  return `${day}-${month}-${year}`;
}

function formatSignedCLP2(delta: number): string {
  const sign = delta > 0 ? '+' : delta < 0 ? '-' : '';
  return `${sign}${formatCLP2(Math.abs(delta))}`;
}

function formatSignedPct(pct: number): string {
  const sign = pct > 0 ? '+' : pct < 0 ? '-' : '';
  return `${sign}${Math.abs(pct).toLocaleString('es-CL', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}%`;
}

export default function UfConversionTable({
  ufValue,
  ufFechaISO,
  sourceLabel,
  tomorrow,
}: UfConversionTableProps) {
  if (!(ufValue > 0)) return null;

  const fechaHoyLabel = formatDDMMYYYYFromISO(ufFechaISO);
  const fechaHoyLarga = `${fechaLarga(ufFechaISO)} de ${ufFechaISO.slice(0, 4)}`;

  return (
    <div className="min-w-0 overflow-x-clip bg-[var(--background)]">
      <div className="container-base space-y-8 pb-10 md:space-y-10 md:pb-12">
        {/* Bloque SSR: Valor UF de mañana */}
        <section
          id="uf-manana"
          aria-labelledby="uf-manana-heading"
          className="scroll-mt-24 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 md:p-6"
        >
          <h2
            id="uf-manana-heading"
            className="text-lg font-semibold text-[var(--foreground)] md:text-xl"
          >
            {tomorrow
              ? `Valor UF de mañana (${formatDDMMYYYYFromISO(tomorrow.fecha)}): ${formatCLP2(tomorrow.valor)}`
              : 'Valor UF de mañana y actualización diaria'}
          </h2>

          {tomorrow ? (
            <div className="mt-3 space-y-3 text-sm leading-relaxed text-[var(--foreground-secondary)]">
              <p>
                Para el{' '}
                <strong className="text-[var(--foreground)]">
                  {fechaLarga(tomorrow.fecha)} de {tomorrow.fecha.slice(0, 4)}
                </strong>{' '}
                (hora de Chile continental), la Unidad de Fomento publicada por el Banco Central de
                Chile es de{' '}
                <strong className="tabular-nums text-[var(--foreground)]">
                  {formatCLP2(tomorrow.valor)}
                </strong>
                {tomorrow.variacionCLP !== undefined && tomorrow.variacionPct !== undefined ? (
                  <>
                    {' '}
                    (variación diaria de{' '}
                    <span className="tabular-nums font-medium text-[var(--foreground)]">
                      {formatSignedCLP2(tomorrow.variacionCLP)}
                    </span>{' '}
                    o{' '}
                    <span className="tabular-nums font-medium text-[var(--foreground)]">
                      {formatSignedPct(tomorrow.variacionPct)}
                    </span>{' '}
                    respecto del {fechaHoyLabel}).
                  </>
                ) : (
                  '.'
                )}
              </p>
              <p className="text-xs text-[var(--foreground-muted)]">
                El Banco Central de Chile publica cada mes la serie diaria de la UF para el tramo
                comprendido entre el día 10 y el día 9 del mes siguiente, reajustándola diariamente
                según la variación del IPC informada por el INE. Fuente:{' '}
                <a
                  href="https://si3.bcentral.cl/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-[var(--color-primary-600)] hover:underline"
                >
                  Banco Central de Chile (SIETE)
                </a>
                .
              </p>
            </div>
          ) : (
            <div className="mt-3 space-y-2 text-sm leading-relaxed text-[var(--foreground-secondary)]">
              <p>
                Valor vigente al{' '}
                <strong className="text-[var(--foreground)]">
                  {fechaHoyLarga} (America/Santiago)
                </strong>
                :{' '}
                <strong className="tabular-nums text-[var(--foreground)]">
                  {formatCLP2(ufValue)}
                </strong>{' '}
                (fuente: {sourceLabel}). El valor del día siguiente se publica automáticamente en
                esta sección una vez disponible en la serie oficial del Banco Central de Chile; no
                estimamos ni proyectamos cifras antes de su publicación oficial.
              </p>
              <p className="text-xs text-[var(--foreground-muted)]">
                Cómo se calcula la variación diaria: el Banco Central publica el día 9 de cada mes
                los valores diarios desde el día 10 hasta el día 9 del mes siguiente aplicando la
                tasa geométrica diaria derivada del IPC del mes anterior informada por el INE.
              </p>
            </div>
          )}
        </section>

        {/* Bloques indexables H2 / H3 para 1, 10, 30 y 100 UF */}
        <section
          id="equivalencias-uf-destacadas"
          aria-labelledby="uf-equivalencias-heading"
          className="scroll-mt-24 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 md:p-6"
        >
          <h2
            id="uf-equivalencias-heading"
            className="text-lg font-semibold text-[var(--foreground)] md:text-xl"
          >
            Conversión rápida de UF a pesos chilenos hoy ({fechaHoyLabel})
          </h2>
          <p className="mt-1 text-sm text-[var(--foreground-secondary)]">
            Cálculos en vivo con el valor oficial de 1 UF = {formatCLP2(ufValue)} vigente en Chile (
            {fechaHoyLabel}).
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {FEATURED_UF_AMOUNTS.map(({ uf, heading, context }) => {
              const exacto = calculateUFCLP({
                monto: uf,
                direccion: 'uf-a-clp',
                valorUF: ufValue,
              }).montoConvertido;
              const redondeado = Math.round(exacto);
              const href = hrefMontoUf(uf);
              return (
                <article
                  key={uf}
                  id={`uf-${uf}-a-pesos`}
                  className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4"
                >
                  <h3 className="text-base font-semibold text-[var(--foreground)]">
                    {href ? (
                      <Link href={href} className="hover:text-[var(--color-primary-600)] hover:underline">
                        {heading}
                      </Link>
                    ) : (
                      heading
                    )}
                  </h3>
                  <p className="mt-2 text-2xl font-bold tabular-nums text-[var(--color-primary-600)]">
                    {uf === 1 ? formatCLP2(exacto) : formatCLP(redondeado)}
                  </p>
                  <p className="mt-1 text-xs tabular-nums text-[var(--foreground-muted)]">
                    {uf === 1
                      ? `Redondeado sin decimales: ${formatCLP(redondeado)}`
                      : `Valor exacto con centavos: ${formatCLP2(exacto)}`}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--foreground-secondary)]">
                    {context}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        {/* Tabla rápida 1 a 3.000 UF */}
        <section
          id="tabla-rapida-uf"
          aria-labelledby="tabla-rapida-uf-heading"
          className="scroll-mt-24 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 md:p-6"
        >
          <h2
            id="tabla-rapida-uf-heading"
            className="text-lg font-semibold text-[var(--foreground)] md:text-xl"
          >
            Tabla rápida de UF a pesos chilenos ({fechaHoyLabel})
          </h2>
          <p className="mt-1 text-sm text-[var(--foreground-secondary)]">
            Equivalencias de 1 a 3.000 UF calculadas con 1 UF = {formatCLP2(ufValue)} ({sourceLabel}
            ).
          </p>

          <div className="mt-4 overflow-x-auto">
            <table aria-labelledby="conversion-uf-tabla" className="w-full min-w-[24rem] text-sm">
              <caption
                id="conversion-uf-tabla"
                className="caption-bottom pt-3 text-left text-xs text-[var(--foreground-muted)]"
              >
                Conversión referencial de UF a pesos chilenos (CLP) vigente al {fechaHoyLabel}{' '}
                (America/Santiago). Fuente: {sourceLabel}.
              </caption>
              <thead>
                <tr className="border-b border-[var(--border)]">
                  <th
                    scope="col"
                    className="py-2.5 pr-4 text-left font-semibold text-[var(--foreground)]"
                  >
                    Monto en UF
                  </th>
                  <th
                    scope="col"
                    className="py-2.5 pr-4 text-right font-semibold text-[var(--foreground)]"
                  >
                    Equivalente en CLP (redondeado)
                  </th>
                  <th
                    scope="col"
                    className="py-2.5 text-right font-semibold text-[var(--foreground)]"
                  >
                    Valor exacto
                  </th>
                </tr>
              </thead>
              <tbody>
                {QUICK_TABLE_AMOUNTS.map((uf) => {
                  const exacto = calculateUFCLP({
                    monto: uf,
                    direccion: 'uf-a-clp',
                    valorUF: ufValue,
                  }).montoConvertido;
                  const href = hrefMontoUf(uf);
                  const label = `${uf.toLocaleString('es-CL')} UF`;
                  return (
                    <tr key={uf} className="border-b border-[var(--border)] last:border-0">
                      <th
                        scope="row"
                        className="py-2.5 pr-4 text-left font-medium text-[var(--foreground-secondary)]"
                      >
                        {href ? (
                          <Link
                            href={href}
                            className="text-[var(--color-primary-600)] hover:underline"
                          >
                            {label}
                          </Link>
                        ) : (
                          label
                        )}
                      </th>
                      <td className="py-2.5 pr-4 text-right font-semibold tabular-nums text-[var(--foreground)]">
                        {formatCLP(Math.round(exacto))}
                      </td>
                      <td className="py-2.5 text-right tabular-nums text-[var(--foreground-secondary)]">
                        {formatCLP2(exacto)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-[var(--border)] pt-4 text-xs">
            <Link
              href={mesActualHref()}
              className="font-medium text-[var(--color-primary-600)] hover:underline"
            >
              Ver UF día a día y calendario del mes →
            </Link>
            <Link
              href="/calculadoras/calculadora-utm-clp"
              className="font-medium text-[var(--color-primary-600)] hover:underline"
            >
              Convertir UTM a pesos chilenos →
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
