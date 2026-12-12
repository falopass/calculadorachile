'use client';

import { useState } from 'react';
import { DESCUENTO_PRONTO_PAGO_PCT } from '@/lib/calculations/multas-transito';
import { formatCLP } from '@/lib/formatters';

interface ConversorParteUtmProps {
  valorUTM: number;
  periodo: string;
}

const ATAJOS_UTM = [0.2, 0.5, 0.75, 1, 1.25, 1.5, 2, 3, 5, 10];

export default function ConversorParteUtm({ valorUTM, periodo }: ConversorParteUtmProps) {
  const [utmTexto, setUtmTexto] = useState('1,5');
  const [conDescuento, setConDescuento] = useState(false);

  const parsed = Number(utmTexto.replace(',', '.'));
  const utmValida = Number.isFinite(parsed) && parsed > 0 ? Math.min(500, parsed) : 0;
  const totalBruto = Math.round(utmValida * valorUTM);
  const totalConRebaja = Math.round(totalBruto * (1 - DESCUENTO_PRONTO_PAGO_PCT));
  const ahorro = totalBruto - totalConRebaja;

  return (
    <section
      aria-labelledby="conversor-utm-parte"
      className="my-6 rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm"
    >
      <h2 id="conversor-utm-parte" className="text-xl font-bold text-neutral-900">
        Convierte las UTM de tu parte o multa a pesos ({periodo})
      </h2>
      <p className="mt-1 text-sm text-neutral-600">
        Ingresa la cantidad de UTM que figura en tu parte o citación del Juzgado de Policía Local
        (1 UTM = {formatCLP(valorUTM)}).
      </p>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Montos frecuentes en UTM">
        {ATAJOS_UTM.map((valor) => {
          const etiqueta = valor.toLocaleString('es-CL');
          const activo = utmValida === valor;
          return (
            <button
              key={valor}
              type="button"
              onClick={() => setUtmTexto(etiqueta)}
              className={`rounded-lg border px-3 py-1.5 text-sm font-semibold transition-colors ${
                activo
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                  : 'border-neutral-300 bg-neutral-50 text-neutral-800 hover:bg-neutral-100'
              }`}
            >
              {etiqueta} UTM
            </button>
          );
        })}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-semibold text-neutral-800">
          UTM del parte o multa
          <input
            type="text"
            inputMode="decimal"
            value={utmTexto}
            onChange={(e) => setUtmTexto(e.target.value)}
            placeholder="Ej: 1,5"
            className="mt-1.5 block w-full rounded-xl border border-neutral-400 bg-white px-3.5 py-2.5 text-base font-medium text-neutral-900"
          />
        </label>

        <label className="flex cursor-pointer items-center gap-3 self-end rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-3 text-sm font-medium text-neutral-800">
          <input
            type="checkbox"
            checked={conDescuento}
            onChange={(e) => setConDescuento(e.target.checked)}
            className="h-4 w-4 accent-[var(--accent)]"
          />
          <span>
            Simular 25% pronto pago (solo leves, menos graves o graves sin lesiones/daños; excluye
            gravísimas y TAG Art. 114)
          </span>
        </label>
      </div>

      <output
        aria-live="polite"
        className="mt-5 grid gap-3 rounded-xl border border-neutral-200 bg-[var(--background)] p-4 sm:grid-cols-3"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Monto normal ({utmValida.toLocaleString('es-CL')} UTM)
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-900">
            {formatCLP(totalBruto)}
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
            {conDescuento ? 'Con 25% pronto pago' : 'Sin descuento aplicado'}
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-[var(--color-primary-600)]">
            {formatCLP(conDescuento ? totalConRebaja : totalBruto)}
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
            Ahorro por pronto pago
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-neutral-800">
            {formatCLP(conDescuento ? ahorro : 0)}
          </p>
        </div>
      </output>
    </section>
  );
}
