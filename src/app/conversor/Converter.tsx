'use client';

import { useEffect, useId, useRef, useState } from 'react';
import {
  conversionFactor,
  convert,
  DPI_OPTIONS,
  formatConversion,
  getAmbiguousDotValue,
  getConversionPair,
  lowercaseFirstLetter,
  getShoeMatches,
  getShoeSizes,
  INGREDIENTS,
  parseConversionValue,
  SHOE_GROUPS,
  type ConversionOptions,
  type ConversionPair,
} from '@/lib/conversions/units';
import { fieldClass, panelClass } from './styles';

export default function Converter({
  pair,
  initialValue,
  showReference = false,
}: {
  pair: ConversionPair;
  initialValue?: number;
  showReference?: boolean;
}) {
  const id = useId();
  const [rawValue, setRawValue] = useState(
    initialValue === undefined ? '' : String(initialValue).replace('.', ','),
  );
  const [reverse, setReverse] = useState(false);
  const active = reverse ? (getConversionPair(pair.inverse) ?? pair) : pair;
  const [dpi, setDpi] = useState<NonNullable<ConversionOptions['dpi']>>(96);
  const [ingredient, setIngredient] =
    useState<NonNullable<ConversionOptions['ingredient']>>('agua');
  const [group, setGroup] = useState<NonNullable<ConversionOptions['group']>>(() => {
    if (pair.kind === 'shoe' && initialValue !== undefined) {
      const groups = Object.keys(SHOE_GROUPS) as NonNullable<ConversionOptions['group']>[];
      return groups.find((key) => getShoeMatches(pair, initialValue, key).length > 0) ?? 'hombre';
    }
    return 'hombre';
  });
  const [copyStatus, setCopyStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const copyTimeout = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimeout.current !== null) window.clearTimeout(copyTimeout.current);
    };
  }, []);

  const trimmed = rawValue.trim();
  const ambiguousDot = getAmbiguousDotValue(trimmed);
  const zero = /^\+?(?:0+(?:[.,]0*)?|[.,]0+)$/.test(trimmed);
  const value = zero ? 0 : parseConversionValue(trimmed);
  const options = { dpi, ingredient, group };
  const isShoe = active.kind === 'shoe';
  const result = value === null ? null : convert(active, value, options);
  const matches = isShoe && value !== null ? getShoeMatches(active, value, group) : [];

  function swap() {
    setRawValue(result === null ? '' : String(result).replace('.', ','));
    setReverse(!reverse);
  }

  async function copyResult() {
    if (result === null) return;
    if (copyTimeout.current !== null) window.clearTimeout(copyTimeout.current);
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Copia no disponible');
      await navigator.clipboard.writeText(String(result).replace('.', ','));
      setCopyStatus('success');
      copyTimeout.current = window.setTimeout(() => setCopyStatus('idle'), 2000);
    } catch {
      setCopyStatus('error');
    }
  }

  return (
    <section aria-label="Conversión en vivo" className={panelClass}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={id + '-value'} className="mb-1 block text-sm font-semibold">
            {active.from[0]} ({active.from[1]})
          </label>
          <input
            className={fieldClass}
            id={id + '-value'}
            inputMode="decimal"
            value={rawValue}
            onChange={(event) => setRawValue(event.target.value)}
            placeholder="Ingresa un valor"
          />
          {ambiguousDot && (
            <div
              role="group"
              aria-label="Elegir interpretación del punto"
              className="mt-2 rounded-lg border border-[var(--border)] bg-[var(--background)] p-3 text-sm"
            >
              <p className="text-[var(--foreground-secondary)]">
                «{trimmed}» puede leerse como decimal o miles. Elige una opción:
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  className="btn-secondary min-h-11 px-3 text-sm"
                  onClick={() => setRawValue(ambiguousDot.decimalInput)}
                >
                  Usar {ambiguousDot.decimalInput} (decimal)
                </button>
                <button
                  type="button"
                  className="btn-secondary min-h-11 px-3 text-sm"
                  onClick={() => setRawValue(ambiguousDot.thousandsInput)}
                >
                  Usar {ambiguousDot.thousandsInput} (miles)
                </button>
              </div>
            </div>
          )}
          <button
            type="button"
            className="mt-2 min-h-11 font-semibold text-[var(--accent)] underline underline-offset-4"
            onClick={swap}
          >
            Invertir a {lowercaseFirstLetter(active.to[0])} → {lowercaseFirstLetter(active.from[0])}
          </button>
        </div>
        <div className="min-w-0 rounded-xl bg-[var(--accent-muted)] p-4">
          <p className="text-sm font-semibold">
            {active.to[0]} ({active.to[1]})
          </p>
          <output
            aria-live="polite"
            htmlFor={id + '-value'}
            className="mt-1 block break-words font-mono text-xl font-semibold tabular-nums sm:text-2xl"
          >
            {isShoe && matches.length > 0
              ? matches
                  .map((row) => {
                    const outputSize =
                      active.to[1] === 'CL' ? row.CL : active.to[1] === 'EU' ? row.EU : row.US;
                    const youth = row.youth ? ' juvenil' : '';
                    return (
                      formatConversion(outputSize) +
                      ' ' +
                      active.to[1] +
                      youth +
                      ' · ' +
                      formatConversion(row.cm) +
                      ' cm'
                    );
                  })
                  .join(' / ')
              : result !== null
                ? formatConversion(result) + ' ' + active.to[1]
                : !trimmed
                  ? '—'
                  : ambiguousDot
                    ? 'Valor ambiguo: elige decimal o miles.'
                    : value === null
                      ? 'Ingresa un número válido.'
                      : isShoe
                        ? 'Talla fuera de la tabla.'
                        : 'Resultado fuera de rango.'}
          </output>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="btn-secondary min-h-11 px-4"
              disabled={result === null}
              aria-describedby={id + '-copy-status'}
              onClick={copyResult}
            >
              Copiar número
            </button>
            <p
              id={id + '-copy-status'}
              role="status"
              aria-live="polite"
              aria-atomic="true"
              className={`min-h-5 text-sm ${
                copyStatus === 'error'
                  ? 'text-[var(--error)]'
                  : 'text-[var(--foreground-secondary)]'
              }`}
            >
              {copyStatus === 'success' && 'Copiado'}
              {copyStatus === 'error' && 'No se pudo copiar.'}
            </p>
          </div>
        </div>
        {active.kind === 'dpi' && (
          <label className="text-sm font-semibold">
            Resolución (DPI)
            <select
              className={fieldClass}
              value={dpi}
              onChange={(event) => setDpi(Number(event.target.value) as typeof dpi)}
            >
              {DPI_OPTIONS.map((value) => (
                <option key={value} value={value}>
                  {value} DPI
                </option>
              ))}
            </select>
          </label>
        )}
        {active.kind === 'density' && (
          <label className="text-sm font-semibold">
            Ingrediente
            <select
              className={fieldClass}
              value={ingredient}
              onChange={(event) => setIngredient(event.target.value as typeof ingredient)}
            >
              {Object.entries(INGREDIENTS).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        )}
        {isShoe && (
          <label className="text-sm font-semibold">
            Tipo de calzado
            <select
              className={fieldClass}
              value={group}
              onChange={(event) => setGroup(event.target.value as typeof group)}
            >
              {Object.entries(SHOE_GROUPS).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      {!isShoe && (
        <p className="mt-3 text-sm text-[var(--foreground-secondary)]">
          Multiplica {active.from[1]} por {formatConversion(conversionFactor(active, options))} para
          obtener {active.to[1]}.
          {active.kind === 'density' &&
            (active.slug.includes('tazas')
              ? ' Taza estándar de 240 ml; el peso en cocina varía entre ingredientes secos y líquidos y según si se tamiza o compacta.'
              : ' La equivalencia entre volumen y peso depende de la densidad del ingrediente (1 ml de agua = 1 g; harina y azúcar pesan distinto).')}
          {active.kind === 'linear' &&
            active.slug.includes('tazas') &&
            ' Basado en la taza medidora estándar de 240 ml (una taza de desayuno común suele variar entre 200 y 300 ml).'}
          {active.kind === 'dpi' && ' La resolución determina el tamaño físico impreso.'}
          {active.family === 'digital' &&
            active.kind === 'linear' &&
            ' Se usa el sistema decimal: 1 GB equivale a 1.000 MB.'}
        </p>
      )}
      {isShoe && showReference && (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-left text-sm tabular-nums">
            <caption className="mb-2 text-left font-semibold">
              Tabla de referencia · {SHOE_GROUPS[group]}
            </caption>
            <thead>
              <tr>
                <th scope="col" className="p-2">
                  Chile
                </th>
                <th scope="col" className="p-2">
                  EE. UU.
                </th>
                <th scope="col" className="p-2">
                  Europa
                </th>
                <th scope="col" className="p-2">
                  Largo del pie
                </th>
              </tr>
            </thead>
            <tbody>
              {getShoeSizes(group).map((row) => (
                <tr key={row.CL} className="border-t border-[var(--border)]">
                  <th scope="row" className="p-2">
                    {row.CL}
                  </th>
                  <td className="p-2">
                    {formatConversion(row.US)}
                    {row.youth ? ' juvenil' : ''}
                  </td>
                  <td className="p-2">{row.EU}</td>
                  <td className="p-2">{formatConversion(row.cm)} cm</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-xs text-[var(--foreground-secondary)]">
            Equivalencia referencial: las tallas Chile, US y EU pueden variar hasta en medio o un
            número según la marca y la horma. Confirma siempre con el largo de tu pie en cm.
          </p>
        </div>
      )}
    </section>
  );
}
