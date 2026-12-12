'use client';

import Link from 'next/link';
import React from 'react';
import { calculateUTMCLP } from '@/lib/calculations/utm-clp';
import { formatCLP } from '@/lib/formatters';

export default function ConversorUtmMes({ periodo, valorUTM }: { periodo: string; valorUTM: number }) {
  const [texto, setTexto] = React.useState('6,2');
  // No admitir separadores de miles ambiguos ni interpretar un campo vacío como cero.
  const valido = /^\d{1,8}([,.]\d{1,2})?$/.test(texto.trim());
  const pesos = valido
    ? calculateUTMCLP({
        monto: Number(texto.trim().replace(',', '.')),
        direccion: 'utm-a-clp',
        valorUTM,
      }).montoConvertido
    : null;

  return (
    <section
      id="convertir-utm"
      aria-labelledby="titulo-conversor"
      className="mx-auto mt-6 max-w-5xl scroll-mt-24 rounded-2xl border border-neutral-200 bg-white p-5"
    >
      <h2 id="titulo-conversor" className="text-xl font-bold">
        UTM a pesos en {periodo}
      </h2>
      <p id="regla-utm" className="mt-2 text-sm text-neutral-700">
        Una UTM de este mes equivale a {formatCLP(valorUTM)}. Ingresa hasta ocho dígitos enteros
        y dos decimales, sin separador de miles.
      </p>
      <div className="mt-4 flex flex-wrap items-end gap-4">
        <label className="flex w-full flex-col gap-2 font-medium sm:w-auto">
          Cantidad de UTM
          <input
            id="cantidad-utm"
            type="text"
            inputMode="decimal"
            aria-describedby="regla-utm"
            aria-invalid={!valido}
            className="min-h-11 rounded-xl border border-neutral-400 px-3"
            value={texto}
            onChange={(event) => setTexto(event.target.value)}
          />
        </label>
        <output htmlFor="cantidad-utm" className="py-2 text-lg font-bold tabular-nums">
          {pesos === null ? 'Ingresa un monto como 6,2' : `${formatCLP(pesos)} al peso más cercano`}
        </output>
      </div>
      <Link className="mt-4 inline-block font-semibold underline" href="/utm/a-pesos">
        Comparar montos en otros meses
      </Link>
    </section>
  );
}
