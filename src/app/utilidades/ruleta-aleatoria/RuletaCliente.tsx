'use client';

import { useMemo, useRef, useState } from 'react';
import { girarRuleta, normalizarOpcionesRuleta } from '@/lib/calculations/ruleta';
import { CLASE_BOTON, CLASE_ETIQUETA, CLASE_INPUT, CLASE_TARJETA } from '../_components/estilos';

const COLORES = ['#1f6f43', '#e9a23b', '#2f5d8a', '#c4553f', '#6b4f9e', '#3a8f8a', '#b5832c', '#8a3b5c'];
const DURACION_MS = 4200;

function sectorPath(i: number, n: number, r: number): string {
  // Ángulos medidos en sentido horario desde arriba (puntero).
  const a0 = ((i * 360) / n - 90) * (Math.PI / 180);
  const a1 = (((i + 1) * 360) / n - 90) * (Math.PI / 180);
  const x0 = r + r * Math.cos(a0);
  const y0 = r + r * Math.sin(a0);
  const x1 = r + r * Math.cos(a1);
  const y1 = r + r * Math.sin(a1);
  const grande = 360 / n > 180 ? 1 : 0;
  return `M ${r} ${r} L ${x0} ${y0} A ${r} ${r} 0 ${grande} 1 ${x1} ${y1} Z`;
}

export default function RuletaCliente() {
  const [texto, setTexto] = useState('Ana\nBenja\nCami\nDiego\nEli\nFran');
  const [rotacion, setRotacion] = useState(0);
  const [girando, setGirando] = useState(false);
  const [ganador, setGanador] = useState<string | null>(null);
  const [error, setError] = useState('');
  const temporizador = useRef<number | null>(null);

  const opciones = useMemo(() => normalizarOpcionesRuleta(texto), [texto]);
  const n = opciones.length;
  const R = 150;

  function girar() {
    try {
      setError('');
      setGanador(null);
      const reducirMovimiento =
        typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const giro = girarRuleta(n, rotacion);
      setRotacion(giro.rotacionFinal);
      setGirando(true);
      if (temporizador.current) window.clearTimeout(temporizador.current);
      temporizador.current = window.setTimeout(
        () => {
          setGirando(false);
          setGanador(opciones[giro.indice] ?? null);
        },
        reducirMovimiento ? 50 : DURACION_MS,
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo girar la ruleta.');
    }
  }

  return (
    <section className={CLASE_TARJETA} aria-labelledby="herramienta-ruleta">
      <h2 id="herramienta-ruleta" className="text-xl font-bold text-neutral-900">
        Gira la ruleta
      </h2>
      <div className="mt-4 grid gap-6 md:grid-cols-[1fr_minmax(0,320px)] md:items-start">
        <div className="mx-auto w-full max-w-[320px]">
          <div className="relative">
            <div
              aria-hidden="true"
              className="absolute left-1/2 top-0 z-10 h-0 w-0 -translate-x-1/2 -translate-y-1 border-x-[12px] border-t-[20px] border-x-transparent border-t-neutral-900"
            />
            <svg
              viewBox={`0 0 ${R * 2} ${R * 2}`}
              className="h-auto w-full motion-reduce:transition-none"
              style={{
                transform: `rotate(${rotacion}deg)`,
                transition: girando ? `transform ${DURACION_MS}ms cubic-bezier(0.17, 0.67, 0.12, 0.99)` : 'none',
              }}
              role="img"
              aria-label={`Ruleta con ${n} opciones`}
            >
              {n === 0 ? <circle cx={R} cy={R} r={R} fill="#e5e5e5" /> : null}
              {n === 1 ? <circle cx={R} cy={R} r={R} fill={COLORES[0]} /> : null}
              {n > 1
                ? opciones.map((op, i) => {
                    const medio = ((i + 0.5) * 360) / n;
                    return (
                      <g key={`${op}-${i}`}>
                        <path d={sectorPath(i, n, R)} fill={COLORES[i % COLORES.length]} stroke="#fff" strokeWidth={1.5} />
                        <text
                          x={R}
                          y={R}
                          fill="#fff"
                          fontSize={n > 16 ? 9 : 13}
                          fontWeight={600}
                          textAnchor="end"
                          dominantBaseline="middle"
                          transform={`rotate(${medio - 90} ${R} ${R}) translate(${R - 12} 0)`}
                        >
                          {op.length > 14 ? `${op.slice(0, 13)}…` : op}
                        </text>
                      </g>
                    );
                  })
                : null}
              <circle cx={R} cy={R} r={14} fill="#fff" stroke="#171717" strokeWidth={2} />
            </svg>
          </div>
          <button type="button" className={`${CLASE_BOTON} mt-5 w-full`} onClick={girar} disabled={girando || n < 2}>
            {girando ? 'Girando…' : 'Girar'}
          </button>
        </div>
        <label className={CLASE_ETIQUETA}>
          Opciones (una por línea o separadas por coma)
          <textarea
            className={`${CLASE_INPUT} min-h-[14rem] resize-y`}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            disabled={girando}
          />
          <span className="mt-1 block text-xs text-neutral-500">{n} opciones · máximo 100</span>
        </label>
      </div>
      <div className="mt-5" aria-live="assertive">
        {error ? <p className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-950">{error}</p> : null}
        {ganador ? (
          <p className="rounded-2xl bg-neutral-900 p-4 text-center text-lg font-bold text-white">Resultado: {ganador}</p>
        ) : null}
      </div>
    </section>
  );
}
