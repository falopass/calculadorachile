'use client';

import { useState } from 'react';

export default function CopyPostalCode({ codigo }: { codigo: string }) {
  const [status, setStatus] = useState('');

  async function copy() {
    try {
      await navigator.clipboard.writeText(codigo);
      setStatus('Código copiado.');
    } catch {
      setStatus('Selecciona el código para copiarlo manualmente.');
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={copy}
        className="min-h-11 rounded-lg bg-[var(--accent)] px-4 py-2 font-semibold text-white"
      >
        Copiar código
      </button>
      <p role="status" className="mt-2 text-sm">
        {status}
      </p>
    </div>
  );
}
