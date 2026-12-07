'use client';

import { useState } from 'react';
import { generarCombinacion, probabilidades, verificarCarton } from '@/lib/loterias/probabilidades';
import { JUEGOS, type JuegoLoteria } from '@/lib/loterias/types';

const entero = new Intl.NumberFormat('es-CL');
const porcentaje = new Intl.NumberFormat('es-CL', { style: 'percent', maximumFractionDigits: 8 });

export default function CalculadoraProbabilidades() {
  const [juego, setJuego] = useState<JuegoLoteria>('loto');
  const [cantidad, setCantidad] = useState(100);
  const [simulado, setSimulado] = useState<{ carton: number[]; premios: Record<string, number> }>();
  const categorias = probabilidades(juego);
  const total = categorias[0].total;
  const { universo, elegidos } = JUEGOS[juego];

  function simular() {
    const carton = generarCombinacion(juego).numeros;
    const premios: Record<string, number> = {};
    for (let i = 0; i < cantidad; i++) {
      const { numeros, comodin } = generarCombinacion(juego, true);
      const categoria = verificarCarton(juego, carton, numeros, comodin)?.categoria ?? 'Sin premio por aciertos';
      premios[categoria] = (premios[categoria] ?? 0) + 1;
    }
    setSimulado({ carton, premios });
  }

  const campo = 'mt-1 block min-h-11 rounded-lg border border-neutral-300 bg-white px-3';
  return (
    <>
      <section aria-labelledby="probabilidad-categoria" className="rounded-xl border border-neutral-200 p-4 sm:p-5">
        <h2 id="probabilidad-categoria" className="text-xl font-bold">Probabilidad por categoría</h2>
        <label className="mt-3 block text-sm font-semibold">Sorteo
          <select className={campo} value={juego} onChange={(event) => {
            setJuego(event.target.value === 'kino' ? 'kino' : 'loto');
            setSimulado(undefined);
          }}>
            <option value="loto">Loto · 6 de 41</option>
            <option value="kino">Kino · 14 de 25</option>
          </select>
        </label>
        <p aria-live="polite" className="mt-3 text-sm text-neutral-700">C({universo}, {elegidos}) = <strong>{entero.format(total)}</strong> combinaciones del juego principal.</p>
        <table className="mt-3 w-full divide-y divide-neutral-200 text-left text-sm">
          <caption className="pb-2 text-left text-neutral-700">Probabilidad de una combinación en un sorteo (casos favorables ÷ combinaciones totales).</caption>
          <thead className="bg-neutral-50">
            <tr><th scope="col" className="p-2">Categoría</th><th scope="col" className="p-2">Casos favorables</th><th scope="col" className="p-2">Probabilidad</th></tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {categorias.map(({ nombre, favorables }) => (
              <tr key={nombre}>
                <th scope="row" className="p-2 font-semibold">{nombre}</th>
                <td className="p-2 tabular-nums">{entero.format(favorables)}</td>
                <td className="p-2 tabular-nums">{porcentaje.format(Number(favorables) / Number(total))}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 text-sm leading-6 text-neutral-700">
          {juego === 'loto'
            ? 'Las categorías sin comodín excluyen las combinaciones que ya cumplen su categoría Súper. Recargado, Revancha y Desquite tienen extracciones propias. Para una extracción de seis números entre 41, acertar todos equivale a 1 entre 4.496.388. Los Jubilazos y el multiplicador se rigen por las bases del sorteo.'
            : 'El premio por número de cartón, Club Kino y los premios especiales dependen del mecanismo de cada sorteo. ReKino, RequeteKino, Chao Jefe y Súper Combo Marraqueta tienen extracciones propias. Acertar los 14 números de cualquiera de ellas equivale a 1 entre 4.457.400 por extracción.'}
        </p>
      </section>
      <section aria-labelledby="simulacion-jugadas" className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
        <h2 id="simulacion-jugadas" className="text-xl font-bold">Simulador de sorteos</h2>
        <p className="mt-2 text-sm leading-6 text-neutral-700">Genera una combinación al azar y compárala con extracciones simuladas e independientes. La simulación se ejecuta sin dinero.</p>
        <div className="mt-3 flex flex-wrap items-end gap-3">
          <label className="text-sm font-semibold">Cantidad de sorteos simulados
            <select value={cantidad} className={campo} onChange={(event) => {
              setCantidad(Number(event.target.value));
              setSimulado(undefined);
            }}>
              {[1, 10, 100, 1000].map((n) => <option value={n} key={n}>{entero.format(n)}</option>)}
            </select>
          </label>
          <button type="button" onClick={simular} className="min-h-11 rounded-lg bg-slate-800 px-4 text-sm font-semibold text-white hover:bg-slate-900">Simular extracciones</button>
        </div>
        <p className="mt-3 text-sm leading-6 text-neutral-700">Probabilidad teórica de acertar toda la combinación al menos una vez en {entero.format(cantidad)} sorteos: {porcentaje.format(-Math.expm1(cantidad * Math.log1p(-1 / Number(total))))}.</p>
        <div role="status" className="mt-3 text-sm leading-6 text-neutral-700">
          {simulado && (
            <>
              <p><strong>Combinación simulada</strong> · {simulado.carton.join(', ')}</p>
              <ul className="mt-1">{Object.entries(simulado.premios).map(([categoria, veces]) => <li key={categoria}>{categoria} · {entero.format(veces)}</li>)}</ul>
            </>
          )}
        </div>
      </section>
    </>
  );
}
