'use client';

import { useState } from 'react';
import { REVISION_TECNICA_2027_CALENDARIO } from '@/data/comunas-permiso-circulacion';
import { fieldClass, panelClass, textLinkClass } from '@/app/conversor/styles';

export default function CalendarioPatente() {
  const [digit, setDigit] = useState('');
  const month = REVISION_TECNICA_2027_CALENDARIO.find((row) => row.digito === digit);
  return (
    <section className={panelClass} aria-labelledby="calendario-patente">
      <h2 id="calendario-patente" className="mb-3 text-2xl font-bold">
        Calendario por patente 2027
      </h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-semibold">
          Último dígito de la patente
          <select
            value={digit}
            onChange={(event) => setDigit(event.target.value)}
            className={fieldClass}
          >
            <option value="">Selecciona un dígito</option>
            {Array.from({ length: 10 }, (_, number) => (
              <option key={number} value={number}>
                {number}
              </option>
            ))}
          </select>
        </label>
        <p className="rounded-xl bg-[var(--accent-muted)] p-4" role="status">
          {month ? (
            <>
              <strong>{month.mes}</strong>
              <br />
              Puedes adelantarla en {month.mesAdelanto.toLowerCase()}.
            </>
          ) : (
            'Selecciona un dígito para conocer el mes correspondiente.'
          )}
        </p>
      </div>
      <p className="mt-3 text-sm text-[var(--foreground-secondary)]">
        Referencia para vehículos particulares de revisión anual. Revisa la vigencia de tu
        certificado si tu vehículo sigue otro calendario.{' '}
        <a className={textLinkClass} href="https://www.bcn.cl/leychile/navegar?idNorma=10183">
          Decreto 156, art. 7
        </a>
        .
      </p>
      <details className="mt-3">
        <summary className="min-h-11 cursor-pointer py-3 font-semibold">
          Ver calendario completo
        </summary>
        <dl className="grid gap-x-5 gap-y-2 sm:grid-cols-2">
          {REVISION_TECNICA_2027_CALENDARIO.filter(({ digito }) => digito !== '—').map(
            ({ digito, mes }) => (
              <div
                key={digito}
                className="flex justify-between gap-2 border-t border-[var(--border)] pt-2"
              >
                <dt>Patente termina en {digito}</dt>
                <dd>{mes}</dd>
              </div>
            ),
          )}
        </dl>
      </details>
    </section>
  );
}
