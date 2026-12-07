'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { signoChino } from '@/lib/astrologia/horoscopo-chino';

export default function FechaHoroscopoChino() {
  const [resultado, setResultado] = useState<ReturnType<typeof signoChino>>();
  function consultar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fecha = new FormData(event.currentTarget).get('fecha');
    setResultado(signoChino(String(fecha)));
  }
  return (
    <form method="dialog" onSubmit={consultar} className="rounded-xl border border-neutral-200 p-4">
      <label className="block text-sm font-semibold">Fecha de nacimiento (1920–2035)
        <input className="mt-1 block min-h-11 rounded-lg border border-neutral-300 px-3" type="date" name="fecha" required min="1920-01-01" max="2035-12-31" />
      </label>
      <button className="mt-3 min-h-11 rounded-lg bg-violet-800 px-4 font-semibold text-white hover:bg-violet-900">Consultar animal</button>
      <div role="status" className="mt-2 text-sm">
        {resultado === null && 'Escribe una fecha válida entre 1920 y 2035.'}
        {resultado && <>
          Tu animal es <Link className="font-semibold text-primary underline underline-offset-4" href={'/astrologia/horoscopo-chino/' + resultado.animal.slug}>{resultado.animal.nombre}</Link> de {resultado.elemento} (año lunar {resultado.anioLunar}).
        </>}
      </div>
    </form>
  );
}
