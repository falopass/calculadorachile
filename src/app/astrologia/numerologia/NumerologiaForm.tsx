'use client';

import { useState, type FormEvent } from 'react';
import { anioPersonal, caminoDeVida, LECTURAS_NUMERO, numeroExpresion } from '@/lib/astrologia/numerologia';

export default function NumerologiaForm({ anioInicial }: { anioInicial: number }) {
  const [resultado, setResultado] = useState<(number | null)[]>();
  function calcular(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const datos = new FormData(event.currentTarget);
    const fecha = String(datos.get('fecha'));
    setResultado([caminoDeVida(fecha), numeroExpresion(String(datos.get('nombre'))), anioPersonal(fecha, Number(datos.get('anio')))]);
  }
  const campo = 'mt-1 block min-h-11 w-full rounded-lg border border-neutral-300 bg-white px-3';
  return (
    <form method="dialog" onSubmit={calcular} className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 sm:p-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="min-w-0 text-sm font-semibold">Fecha de nacimiento
          <input className={campo} type="date" name="fecha" min="1900-01-01" max="2099-12-31" required />
        </label>
        <label className="min-w-0 text-sm font-semibold">Nombre completo (opcional)
          <input className={campo} name="nombre" autoComplete="off" maxLength={160} />
        </label>
        <label className="min-w-0 text-sm font-semibold">Año de consulta
          <input className={campo} type="number" name="anio" defaultValue={anioInicial} min={1900} max={2099} required />
        </label>
      </div>
      <p className="mt-3 text-sm text-neutral-700">El formulario se procesa en tu dispositivo.</p>
      <button className="mt-3 min-h-11 rounded-lg bg-violet-800 px-4 font-semibold text-white hover:bg-violet-900">Calcular números</button>
      <div aria-live="polite">
        {resultado && <dl className="mt-4 grid gap-3 sm:grid-cols-3">
          {['Camino de vida', 'Expresión', 'Año personal'].map((label, i) => (
            <div className="rounded-lg border border-violet-100 bg-violet-50 p-3" key={label}>
              <dt className="font-bold text-violet-900">{label}</dt>
              <dd className="mt-1 text-sm text-neutral-700">{resultado[i] == null ? (i === 1 ? 'Agrega un nombre con letras para calcularlo.' : 'Revisa la fecha ingresada.') : <><strong>{resultado[i]}</strong> · {LECTURAS_NUMERO[resultado[i] as number]}</>}</dd>
            </div>
          ))}
        </dl>}
      </div>
    </form>
  );
}
