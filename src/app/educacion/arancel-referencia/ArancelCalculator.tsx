'use client';

import { useState } from 'react';
import { calcularBrechaArancel } from '@/lib/educacion/arancel';
import { formatCLP } from '@/lib/formatters';
import { fieldClass, panelClass } from '@/app/conversor/styles';

export default function ArancelCalculator() {
  const [real, setReal] = useState('');
  const [referencia, setReferencia] = useState('');
  const [fondo, setFondo] = useState('100');
  const filled = real !== '' && referencia !== '' && fondo !== '';
  const result = filled
    ? calcularBrechaArancel(Number(real), Number(referencia), Number(fondo))
    : null;

  return (
    <section className={panelClass} aria-labelledby="simular-arancel">
      <h2 className="mb-4 text-xl font-bold" id="simular-arancel">
        Simula el costo anual
      </h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-semibold">
          Arancel real anual en pesos
          <input
            type="number"
            min={0}
            step={1}
            inputMode="numeric"
            className={fieldClass}
            placeholder="Ej. 5000000"
            value={real}
            onChange={(event) => setReal(event.target.value)}
          />
        </label>
        <label className="text-sm font-semibold">
          Arancel de referencia anual en pesos
          <input
            type="number"
            min={0}
            step={1}
            inputMode="numeric"
            className={fieldClass}
            placeholder="Ej. 3500000"
            value={referencia}
            onChange={(event) => setReferencia(event.target.value)}
          />
        </label>
        <label className="text-sm font-semibold">
          Cobertura del Fondo Solidario (%)
          <input
            type="number"
            min={50}
            max={100}
            step="any"
            inputMode="decimal"
            className={fieldClass}
            value={fondo}
            onChange={(event) => setFondo(event.target.value)}
          />
        </label>
      </div>
      <div className="mt-5 rounded-xl bg-[var(--accent-muted)] p-4" aria-live="polite">
        {result ? (
          <>
            <p className="text-lg font-semibold">
              {result.diferencia > 0
                ? 'El arancel real supera al de referencia en '
                : result.diferencia < 0
                  ? 'El arancel real es menor que el de referencia por '
                  : 'Ambos aranceles tienen el mismo valor. '}
              {result.diferencia !== 0 && (
                <span className="font-mono">{formatCLP(Math.abs(result.diferencia))}</span>
              )}
            </p>
            <dl className="mt-3 grid gap-4 sm:grid-cols-3">
              <div>
                <dt className="font-semibold">Con Gratuidad</dt>
                <dd>{formatCLP(result.saldoGratuidad)} de arancel durante la duración nominal.</dd>
              </div>
              <div>
                <dt className="font-semibold">Con CAE al máximo</dt>
                <dd>
                  {formatCLP(result.saldoCae)} de copago de arancel con hasta{' '}
                  {formatCLP(result.caeMaximo)} de crédito aplicado al arancel.
                </dd>
              </div>
              <div>
                <dt className="font-semibold">Con Fondo Solidario</dt>
                <dd>
                  {formatCLP(result.saldoFondo)} de copago de arancel con{' '}
                  {formatCLP(result.fondoSolidario)} de crédito estimado.
                </dd>
              </div>
            </dl>
          </>
        ) : (
          <p>
            {filled
              ? 'Usa montos enteros no negativos y una cobertura entre 50% y 100%.'
              : 'Completa los aranceles y la cobertura para comparar los escenarios.'}
          </p>
        )}
      </div>
      <p className="mt-3 text-sm text-[var(--foreground-secondary)]">
        Cada escenario compara el beneficio por separado (también sirve como referencia para becas
        Mineduc con tope en arancel de referencia, como la Beca Bicentenario). Deja fuera matrícula,
        becas internas de la institución e intereses del crédito.
      </p>
    </section>
  );
}
