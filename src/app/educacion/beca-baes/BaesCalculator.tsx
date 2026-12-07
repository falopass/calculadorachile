'use client';

import { useState } from 'react';
import { BAES_AMOUNTS, presupuestoBaes, type BaesZone } from '@/lib/educacion/baes';
import { formatCLP } from '@/lib/formatters';
import { fieldClass, panelClass } from '@/app/conversor/styles';

export default function BaesCalculator() {
  const [zona, setZona] = useState<BaesZone>('resto');
  const [dias, setDias] = useState('20');
  const presupuesto = presupuestoBaes(zona, Number(dias));

  return (
    <section className={panelClass} aria-labelledby="presupuesto-baes">
      <h2 className="mb-4 text-xl font-bold" id="presupuesto-baes">
        Presupuesto por día hábil
      </h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-semibold">
          Región de estudios
          <select
            className={fieldClass}
            value={zona}
            onChange={(event) => setZona(event.target.value as BaesZone)}
          >
            <option value="resto">Resto de Chile</option>
            <option value="magallanes">Magallanes y de la Antártica Chilena</option>
          </select>
        </label>
        <label className="text-sm font-semibold">
          Días hábiles que vas a cubrir
          <input
            className={fieldClass}
            type="number"
            min={1}
            max={23}
            step={1}
            value={dias}
            onChange={(event) => setDias(event.target.value)}
          />
        </label>
      </div>
      <div className="mt-4 rounded-xl bg-[var(--accent-muted)] p-4" aria-live="polite">
        <p>
          Carga mensual de <strong>{formatCLP(BAES_AMOUNTS[zona])}</strong>
        </p>
        <output className="mt-1 block font-mono text-lg font-semibold">
          {presupuesto === null
            ? 'Ingresa entre 1 y 23 días hábiles.'
            : formatCLP(presupuesto) + ' por día hábil'}
        </output>
      </div>
      <p className="mt-3 text-sm text-[var(--foreground-secondary)]">
        Divide la carga del mes entre tus días hábiles y redondea hacia abajo al peso para respetar
        el saldo.
      </p>
    </section>
  );
}
