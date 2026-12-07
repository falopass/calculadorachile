'use client';

import { useState, type FormEvent } from 'react';
import { verificarCarton } from '@/lib/loterias/probabilidades';
import { JUEGOS, type JuegoLoteria, type Sorteo } from '@/lib/loterias/types';

export default function VerificadorCarton({ juego, historial }: { juego: JuegoLoteria; historial: (Sorteo & { comodin?: number })[] }) {
  const [resultado, setResultado] = useState<{ texto: string; error: boolean }>();
  const { elegidos, universo } = JUEGOS[juego];

  function verificar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const datos = new FormData(event.currentTarget);
    const sorteo = historial.find((item) => item.numero === Number(datos.get('sorteo')));
    const entrada = String(datos.get('carton')).trim();
    const formatoValido = /^\d{1,2}(?:[\s,;]+\d{1,2})*$/.test(entrada);
    const carton = formatoValido ? entrada.split(/[\s,;]+/).map(Number) : [];
    const cotejo = sorteo && verificarCarton(juego, carton, sorteo.numeros, sorteo.comodin);

    if (!cotejo || !sorteo) {
      setResultado({ texto: 'Ingresa ' + elegidos + ' números distintos entre 1 y ' + universo + '.', error: true });
      return;
    }
    const coincidencias = cotejo.aciertos.length ? ' (' + cotejo.aciertos.join(', ') + ')' : '';
    const comodin = juego === 'loto' ? (cotejo.acertoComodin ? ' · acertaste el comodín' : ' · sin comodín') : '';
    setResultado({
      texto: 'Sorteo ' + sorteo.numero + ' · ' + cotejo.aciertos.length + ' aciertos' + coincidencias + comodin +
        ' · ' + (cotejo.categoria ?? 'Sin categoría por aciertos en el juego principal.'),
      error: false,
    });
  }
  return (
    <section aria-labelledby="verificador-carton" className="mt-6 rounded-xl border border-neutral-200 p-4 sm:p-5">
      <h2 id="verificador-carton" className="text-xl font-bold">Verificar números de un cartón</h2>
      <p className="mt-2 text-sm text-neutral-700">Compara tus números con un sorteo del juego principal. Confirma cualquier premio con el operador.</p>
      <form method="dialog" onSubmit={verificar} onChange={() => setResultado(undefined)} className="mt-3 grid items-end gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto]">
        <label className="min-w-0 text-sm font-semibold">Sorteo
          <select name="sorteo" className="mt-1 block min-h-11 w-full rounded-lg border border-neutral-300 bg-white px-2">
            {historial.map((sorteo) => <option value={sorteo.numero} key={sorteo.numero}>{sorteo.numero} · {sorteo.fecha.split('-').reverse().join('/')}</option>)}
          </select>
        </label>
        <label className="min-w-0 text-sm font-semibold">{elegidos} números separados por espacios o comas
          <input
            name="carton"
            type="text"
            autoComplete="off"
            maxLength={120}
            placeholder={juego === 'loto' ? 'Ej: 4 12 19 25 31 40' : 'Ej: 1 3 5 7 9 11 12 14 16 18 20 21 23 25'}
            required
            className="mt-1 block min-h-11 w-full rounded-lg border border-neutral-300 bg-white px-3"
          />
        </label>
        <button className="min-h-11 rounded-lg bg-slate-800 px-4 text-sm font-semibold text-white hover:bg-slate-900">Comparar cartón</button>
      </form>
      <p role="status" className={resultado ? 'mt-3 text-sm font-semibold ' + (resultado.error ? 'text-red-800' : 'text-slate-900') : 'sr-only'}>{resultado?.texto}</p>
    </section>
  );
}
