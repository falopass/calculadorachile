'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  CONVERSION_PAIRS,
  FAMILIES,
  lowercaseFirstLetter,
  type ConversionFamily,
} from '@/lib/conversions/units';
import Converter from './Converter';
import { fieldClass, textLinkClass } from './styles';

export default function ConversionDirectory() {
  const [family, setFamily] = useState<ConversionFamily>('longitud');
  const [selected, setSelected] = useState('');
  const pairs = CONVERSION_PAIRS.filter((pair) => pair.family === family);
  const pair = pairs.find((item) => item.slug === selected) ?? pairs[0];

  return (
    <div className="space-y-4">
      <div role="group" aria-label="Familia de unidades" className="flex flex-wrap gap-2">
        {Object.entries(FAMILIES).map(([key, familyLabel]) => (
          <button
            key={key}
            type="button"
            aria-pressed={family === key}
            onClick={() => setFamily(key as ConversionFamily)}
            className="min-h-11 rounded-lg border border-[var(--border)] px-3 py-2 text-sm font-medium aria-pressed:border-[var(--accent)] aria-pressed:bg-[var(--accent-muted)]"
          >
            {familyLabel}
          </button>
        ))}
      </div>
      <label className="block max-w-lg text-sm font-semibold">
        Conversión
        <select
          className={fieldClass}
          value={pair.slug}
          onChange={(event) => setSelected(event.target.value)}
        >
          {pairs.map((item) => (
            <option key={item.slug} value={item.slug}>
              {item.from[0]} → {lowercaseFirstLetter(item.to[0])}
            </option>
          ))}
        </select>
      </label>
      <Converter key={pair.slug} pair={pair} />
      <Link className={textLinkClass} href={'/conversor/' + pair.slug}>
        Ver tabla y ejemplos de esta conversión
      </Link>
    </div>
  );
}
