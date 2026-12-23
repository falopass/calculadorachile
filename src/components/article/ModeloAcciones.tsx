'use client';

import { useState } from 'react';

interface ModeloAccionesProps {
  /** `id` de la sección que contiene el modelo en su primer `blockquote`. */
  seccionId: string;
  /** Los documentos se pueden imprimir; los mensajes solo se copian. */
  imprimible: boolean;
}

function buscarModelo(seccionId: string): HTMLElement | null {
  return document.getElementById(seccionId)?.querySelector('blockquote') ?? null;
}

/** Copia o imprime solo el modelo, con lo que la persona haya escrito en él. */
export default function ModeloAcciones({ seccionId, imprimible }: ModeloAccionesProps) {
  const [estado, setEstado] = useState('');

  async function copiar() {
    const modelo = buscarModelo(seccionId);
    if (!modelo) return;
    try {
      await navigator.clipboard.writeText(modelo.innerText.trim());
      setEstado('Texto copiado.');
    } catch {
      setEstado('No se pudo copiar. Selecciona el texto y cópialo a mano.');
    }
  }

  function imprimir() {
    const modelo = buscarModelo(seccionId);
    if (!modelo) return;
    const marco = document.createElement('iframe');
    marco.title = 'Modelo para imprimir';
    marco.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
    marco.onload = () => {
      const ventana = marco.contentWindow;
      const hoja = marco.contentDocument;
      if (!ventana || !hoja) return;
      const copia = modelo.cloneNode(true) as HTMLElement;
      copia.removeAttribute('contenteditable');
      copia.style.margin = '0';
      hoja.body.style.cssText = 'margin:2cm;font:12pt/1.7 Georgia,serif;color:#000';
      hoja.body.append(copia);
      ventana.onafterprint = () => marco.remove();
      ventana.focus();
      ventana.print();
    };
    document.body.append(marco);
  }

  const boton =
    'min-h-11 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--foreground)] hover:bg-[var(--accent-muted)]';

  return (
    <div className="mb-6 mt-3">
      <p className="text-sm leading-relaxed text-[var(--foreground-muted)]">
        Puedes escribir sobre el texto para completarlo. Lo que escribas queda solo en esta página.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={copiar} className={boton}>
          Copiar texto
        </button>
        {imprimible ? (
          <button type="button" onClick={imprimir} className={boton}>
            Imprimir
          </button>
        ) : null}
      </div>
      <p role="status" className="mt-2 text-sm text-[var(--foreground-secondary)]">
        {estado}
      </p>
    </div>
  );
}
