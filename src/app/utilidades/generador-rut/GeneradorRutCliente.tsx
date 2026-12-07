'use client';

import { useState } from 'react';
import { MAX_RUTS_POR_LOTE, generarRuts, type FormatoRut } from '@/lib/calculations/generador-rut';
import { CLASE_BOTON, CLASE_BOTON_SECUNDARIO, CLASE_ETIQUETA, CLASE_INPUT, CLASE_TARJETA } from '../_components/estilos';

export default function GeneradorRutCliente() {
  const [cantidad, setCantidad] = useState(10);
  const [formato, setFormato] = useState<FormatoRut>('puntos');
  const [ruts, setRuts] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [copiado, setCopiado] = useState(false);

  function generar() {
    try {
      setError('');
      setRuts(generarRuts({ cantidad, formato }));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo generar la lista.');
    }
  }

  async function copiar() {
    try {
      await navigator.clipboard.writeText(ruts.join('\n'));
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 1500);
    } catch {
      setCopiado(false);
    }
  }

  return (
    <section className={CLASE_TARJETA} aria-labelledby="herramienta-rut">
      <h2 id="herramienta-rut" className="text-xl font-bold text-neutral-900">
        Genera RUT de prueba
      </h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className={CLASE_ETIQUETA}>
          Cantidad (máximo {MAX_RUTS_POR_LOTE})
          <input
            className={CLASE_INPUT}
            type="number"
            min={1}
            max={MAX_RUTS_POR_LOTE}
            value={cantidad}
            onChange={(e) => setCantidad(Math.max(1, Math.min(MAX_RUTS_POR_LOTE, Number(e.target.value) || 1)))}
          />
        </label>
        <label className={CLASE_ETIQUETA}>
          Formato
          <select className={CLASE_INPUT} value={formato} onChange={(e) => setFormato(e.target.value as FormatoRut)}>
            <option value="puntos">12.345.678-5</option>
            <option value="guion">12345678-5</option>
            <option value="limpio">123456785</option>
          </select>
        </label>
      </div>
      <div className="mt-5 flex flex-wrap gap-3">
        <button type="button" className={CLASE_BOTON} onClick={generar}>
          Generar RUT de prueba
        </button>
        {ruts.length > 0 ? (
          <button type="button" className={CLASE_BOTON_SECUNDARIO} onClick={copiar}>
            {copiado ? 'Copiados' : `Copiar ${ruts.length}`}
          </button>
        ) : null}
      </div>
      <div className="mt-5" aria-live="polite">
        {error ? <p className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-950">{error}</p> : null}
        {ruts.length > 0 ? (
          <ol className="grid max-h-96 grid-cols-1 gap-1 overflow-y-auto rounded-2xl bg-neutral-50 p-4 font-mono text-sm text-neutral-900 sm:grid-cols-2">
            {ruts.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ol>
        ) : null}
      </div>
    </section>
  );
}
