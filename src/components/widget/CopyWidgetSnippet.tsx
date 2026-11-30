'use client';

import { useRef, useState } from 'react';

type CopyStatus = 'idle' | 'success' | 'error';

export default function CopyWidgetSnippet({ snippet }: { snippet: string }) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [status, setStatus] = useState<CopyStatus>('idle');

  const selectSnippet = () => {
    textareaRef.current?.focus();
    textareaRef.current?.select();
  };

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(snippet);
      } else {
        selectSnippet();
        if (!document.execCommand('copy')) throw new Error('Copia no disponible');
      }
      setStatus('success');
    } catch {
      selectSnippet();
      setStatus('error');
    }
  };

  return (
    <div>
      <label htmlFor="widget-snippet" className="mb-2 block text-sm font-semibold">
        Código HTML
      </label>
      <textarea
        ref={textareaRef}
        id="widget-snippet"
        aria-describedby="widget-copy-status"
        className="min-h-[22rem] w-full max-w-full resize-y rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] p-4 font-mono text-xs leading-relaxed text-[var(--foreground)] shadow-inner"
        readOnly
        spellCheck={false}
        value={snippet}
      />
      <div className="mt-3 flex flex-col items-start gap-2 sm:flex-row sm:items-center">
        <button type="button" onClick={handleCopy} className="btn-primary min-h-11 min-w-36">
          {status === 'success' ? 'Copiado' : 'Copiar snippet'}
        </button>
        <p
          id="widget-copy-status"
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className={`min-h-6 text-sm ${
            status === 'error' ? 'text-[var(--error)]' : 'text-[var(--foreground-secondary)]'
          }`}
        >
          {status === 'success' && 'Snippet copiado al portapapeles.'}
          {status === 'error' &&
            'No se pudo copiar automáticamente. El código quedó seleccionado: usa Ctrl+C.'}
        </p>
      </div>
    </div>
  );
}
