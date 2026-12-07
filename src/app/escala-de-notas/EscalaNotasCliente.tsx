'use client';

import { useMemo, useState } from 'react';
import { calculateEscalaNotas, escalaToCsv, type EscalaNotasResult } from '@/lib/calculations/escala-notas-programatica';
import { CLASE_BOTON_SECUNDARIO, CLASE_ETIQUETA, CLASE_INPUT, CLASE_TARJETA } from '../utilidades/_components/estilos';

interface Props {
  puntajeMaximoInicial?: number;
  exigenciaInicial?: number;
}

const nota1 = (n: number) => n.toLocaleString('es-CL', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const puntos = (n: number) => n.toLocaleString('es-CL', { maximumFractionDigits: 1 });

export default function EscalaNotasCliente({ puntajeMaximoInicial = 60, exigenciaInicial = 60 }: Props) {
  const [puntajeMaximo, setPuntajeMaximo] = useState(puntajeMaximoInicial);
  const [exigencia, setExigencia] = useState(exigenciaInicial);
  const [incremento, setIncremento] = useState<1 | 0.5>(1);
  const [notaMinima, setNotaMinima] = useState(1);
  const [notaMaxima, setNotaMaxima] = useState(7);
  const [notaAprobacion, setNotaAprobacion] = useState(4);

  const resultado = useMemo((): { ok: EscalaNotasResult } | { error: string } => {
    try {
      return { ok: calculateEscalaNotas({ puntajeMaximo, exigencia, incremento, notaMinima, notaMaxima, notaAprobacion }) };
    } catch (e) {
      return { error: e instanceof Error ? e.message : 'Revisa los datos de la escala.' };
    }
  }, [puntajeMaximo, exigencia, incremento, notaMinima, notaMaxima, notaAprobacion]);

  function descargarCsv() {
    if ('error' in resultado) return;
    const blob = new Blob([`﻿${escalaToCsv(resultado.ok)}`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `escala-notas-${puntajeMaximo}-puntos-${exigencia}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const num = (valor: string, defecto: number) => {
    const n = Number(valor.replace(',', '.'));
    return Number.isFinite(n) ? n : defecto;
  };

  return (
    <section className={CLASE_TARJETA} aria-labelledby="herramienta-escala">
      <h2 id="herramienta-escala" className="text-xl font-bold text-neutral-900">
        Arma tu escala
      </h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <label className={CLASE_ETIQUETA}>
          Puntaje máximo
          <input className={CLASE_INPUT} type="number" min={1} max={1000} value={puntajeMaximo} onChange={(e) => setPuntajeMaximo(num(e.target.value, 1))} />
        </label>
        <label className={CLASE_ETIQUETA}>
          Exigencia (%)
          <input className={CLASE_INPUT} type="number" min={1} max={99} value={exigencia} onChange={(e) => setExigencia(num(e.target.value, 60))} />
        </label>
        <label className={CLASE_ETIQUETA}>
          Puntajes de
          <select className={CLASE_INPUT} value={incremento} onChange={(e) => setIncremento(e.target.value === '0.5' ? 0.5 : 1)}>
            <option value="1">1 en 1</option>
            <option value="0.5">0,5 en 0,5</option>
          </select>
        </label>
        <label className={CLASE_ETIQUETA}>
          Nota mínima
          <input className={CLASE_INPUT} type="number" step={0.1} value={notaMinima} onChange={(e) => setNotaMinima(num(e.target.value, 1))} />
        </label>
        <label className={CLASE_ETIQUETA}>
          Nota de aprobación
          <input className={CLASE_INPUT} type="number" step={0.1} value={notaAprobacion} onChange={(e) => setNotaAprobacion(num(e.target.value, 4))} />
        </label>
        <label className={CLASE_ETIQUETA}>
          Nota máxima
          <input className={CLASE_INPUT} type="number" step={0.1} value={notaMaxima} onChange={(e) => setNotaMaxima(num(e.target.value, 7))} />
        </label>
      </div>

      <div className="mt-6" aria-live="polite">
        {'error' in resultado ? (
          <p className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-950">{resultado.error}</p>
        ) : (
          <>
            <p className="rounded-2xl bg-neutral-50 p-4 text-neutral-800">
              Con {puntos(resultado.ok.puntajeMaximo)} puntos y {resultado.ok.exigencia}% de exigencia, el {nota1(resultado.ok.notaAprobacion)} se obtiene con{' '}
              <strong>{puntos(resultado.ok.puntajeAprobacion)} puntos</strong>; el primer puntaje aprobatorio de la tabla es{' '}
              <strong>{puntos(resultado.ok.puntajeMinimoAprobatorio)}</strong>
              {resultado.ok.puntajeMinimoAprobatorio < resultado.ok.puntajeAprobacion ? ' (por aproximación a la décima)' : ''}.
            </p>
            <button type="button" className={`${CLASE_BOTON_SECUNDARIO} mt-4`} onClick={descargarCsv}>
              Descargar CSV (Excel)
            </button>
            <div className="mt-4 max-h-[32rem] overflow-y-auto rounded-2xl border border-neutral-200">
              <table className="min-w-full text-sm">
                <caption className="sr-only">Escala de notas: puntaje y nota</caption>
                <thead className="sticky top-0 bg-white">
                  <tr className="border-b border-neutral-200">
                    <th scope="col" className="px-3 py-2 text-left font-semibold text-neutral-700">
                      Puntaje
                    </th>
                    <th scope="col" className="px-3 py-2 text-left font-semibold text-neutral-700">
                      Nota
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {resultado.ok.filas.map((f) => (
                    <tr key={f.puntaje} className={f.aprobado ? 'border-b border-neutral-100' : 'border-b border-neutral-100 bg-red-50/60'}>
                      <td className="px-3 py-1.5 tabular-nums text-neutral-800">{puntos(f.puntaje)}</td>
                      <td className={`px-3 py-1.5 font-semibold tabular-nums ${f.aprobado ? 'text-neutral-900' : 'text-red-700'}`}>{nota1(f.nota)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
