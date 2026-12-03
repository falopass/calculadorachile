'use client';

import { useRef, useState } from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import { WIDGET_CATALOG, type WidgetCatalogId } from './catalog';

type CopyStatus = 'idle' | 'success' | 'error';

export default function WidgetShowcase() {
  const [selectedId, setSelectedId] = useState<WidgetCatalogId>('indicadores');
  const [copyStatus, setCopyStatus] = useState<CopyStatus>('idle');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const selected = WIDGET_CATALOG.find((item) => item.id === selectedId) ?? WIDGET_CATALOG[0];

  const handleSelect = (id: WidgetCatalogId) => {
    setSelectedId(id);
    setCopyStatus('idle');
  };

  const selectSnippet = () => {
    textareaRef.current?.focus();
    textareaRef.current?.select();
  };

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(selected.snippet);
      } else {
        selectSnippet();
        if (!document.execCommand('copy')) throw new Error('Copia no disponible');
      }
      setCopyStatus('success');
    } catch {
      selectSnippet();
      setCopyStatus('error');
    }
  };

  return (
    <div className="mt-10 space-y-10">
      {/* Selector de 6 widgets */}
      <section aria-labelledby="selector-title">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="selector-title" className="text-2xl font-semibold tracking-[-0.02em]">
            1. Elige un widget ({WIDGET_CATALOG.length} disponibles)
          </h2>
          <p className="text-sm text-[var(--foreground-muted)]">
            Todos sin cookies, sin anuncios ni scripts de terceros
          </p>
        </div>

        <div
          role="group"
          aria-label="Selector de widgets embebibles"
          className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
        >
          {WIDGET_CATALOG.map((item) => {
            const active = item.id === selected.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => handleSelect(item.id)}
                className={`flex flex-col items-start rounded-2xl border p-4 text-left transition-colors ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-muted)] shadow-sm'
                    : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[var(--foreground)]">
                    {item.shortName}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                      item.interactive
                        ? 'bg-blue-50 text-blue-800 border border-blue-200'
                        : 'bg-neutral-100 text-neutral-700 border border-neutral-200'
                    }`}
                  >
                    {item.interactive ? 'Interactivo' : 'Solo lectura'}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[var(--foreground-secondary)]">
                  {item.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Vista previa en vivo */}
      <section aria-labelledby="preview-title">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 id="preview-title" className="text-2xl font-semibold tracking-[-0.02em]">
              2. Vista previa en vivo: {selected.shortName}
            </h2>
            <p className="mt-1 text-sm text-[var(--foreground-secondary)]">
              Ideal para: {selected.audience}
            </p>
          </div>
          <a
            href={selected.embedPath}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent)] hover:underline"
          >
            Abrir embed directo
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="mt-5 max-w-[680px] rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-muted)] p-3 sm:p-4">
          <iframe
            key={selected.id}
            src={selected.embedPath}
            title={selected.iframeTitle}
            width="100%"
            height={selected.height}
            loading="lazy"
            sandbox={selected.sandbox}
            referrerPolicy="strict-origin-when-cross-origin"
            className="block w-full rounded-lg border-0 bg-white"
            style={{ height: selected.height }}
          />
          <p className="mt-2 text-sm leading-relaxed text-[var(--foreground-secondary)]">
            {selected.attributionPrefix}{' '}
            <a
              href={selected.targetUrl}
              target="_blank"
              rel="noopener"
              className="font-medium text-[var(--accent)] hover:underline"
            >
              CalculaChile
            </a>
            .
          </p>
        </div>
      </section>

      {/* Código iframe listo para copiar */}
      <section aria-labelledby="snippet-title" className="max-w-4xl">
        <h2 id="snippet-title" className="text-2xl font-semibold tracking-[-0.02em]">
          3. Código HTML listo para pegar
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[var(--foreground-secondary)]">
          Pega este bloque en una página HTTPS. La altura de{' '}
          <strong className="font-mono">{selected.height} px</strong> evita saltos de diseño sin
          necesidad de scripts externos de redimensionado.
        </p>

        <div className="mt-4">
          <label htmlFor="widget-snippet" className="mb-2 block text-sm font-semibold">
            Código <code>&lt;iframe&gt;</code> ({selected.shortName})
          </label>
          <textarea
            ref={textareaRef}
            id="widget-snippet"
            aria-describedby="widget-copy-status"
            className="min-h-[18rem] w-full max-w-full resize-y rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] p-4 font-mono text-xs leading-relaxed text-[var(--foreground)] shadow-inner"
            readOnly
            spellCheck={false}
            value={selected.snippet}
          />
          <div className="mt-3 flex flex-col items-start gap-2 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={handleCopy}
              className="btn-primary inline-flex min-h-11 items-center gap-2 px-5"
            >
              {copyStatus === 'success' ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  Código copiado
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  Copiar código &lt;iframe&gt;
                </>
              )}
            </button>
            <p
              id="widget-copy-status"
              role="status"
              aria-live="polite"
              aria-atomic="true"
              className={`min-h-6 text-sm ${
                copyStatus === 'error'
                  ? 'text-[var(--error)]'
                  : 'text-[var(--foreground-secondary)]'
              }`}
            >
              {copyStatus === 'success' && 'Código <iframe> copiado al portapapeles.'}
              {copyStatus === 'error' &&
                'No se pudo copiar automáticamente. El código quedó seleccionado: usa Ctrl+C.'}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
