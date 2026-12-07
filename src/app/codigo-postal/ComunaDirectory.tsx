'use client';

import Link from 'next/link';
import { useState } from 'react';
import { fieldClass, panelClass, textLinkClass } from '@/app/conversor/styles';

const normalize = (value: string) =>
  value
    .toLocaleLowerCase('es-CL')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

type DirectoryEntry = { slug: string; nombre: string; region: string; codigoPostal?: string };

export default function ComunaDirectory({
  entries,
  regions,
  basePath,
}: {
  entries: DirectoryEntry[];
  regions: string[];
  basePath: string;
}) {
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState('');
  const label =
    basePath === '/codigo-postal' ? 'Comuna, región o código postal' : 'Comuna o región';
  const normalizedQuery = normalize(query.trim());
  const matches = entries.filter((entry) => {
    if (region && entry.region !== region) return false;
    const text = [
      entry.nombre,
      entry.slug.replace(/-/g, ' '),
      entry.region,
      entry.codigoPostal,
    ].join(' ');
    return normalize(text).includes(normalizedQuery);
  });

  return (
    <section className={panelClass} aria-label="Directorio por comuna">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-semibold">
          {label}
          <input
            type="search"
            value={query}
            className={fieldClass}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <label className="text-sm font-semibold">
          Filtrar por región
          <select
            value={region}
            className={fieldClass}
            onChange={(event) => setRegion(event.target.value)}
          >
            <option value="">Todas las regiones</option>
            {regions.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p role="status" className="mb-3 mt-4 text-sm text-[var(--foreground-secondary)]">
        {matches.length === 0
          ? 'No hay comunas que coincidan con la búsqueda.'
          : matches.length === 1
            ? '1 comuna'
            : matches.length + ' comunas'}
      </p>
      <ul className="grid gap-x-4 sm:grid-cols-2 lg:grid-cols-3">
        {matches.map((entry) => (
          <li key={entry.slug} className="border-t border-[var(--border)]">
            <Link
              href={basePath + '/' + entry.slug}
              prefetch={false}
              className={textLinkClass + ' block min-h-11 py-3 text-sm'}
            >
              {entry.nombre}
              {entry.codigoPostal && <span className="ml-2 font-mono">{entry.codigoPostal}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
