'use client';

import { useState, type ChangeEvent, type ReactNode } from 'react';

export const claseCampo =
  'block min-h-11 w-full rounded-lg border border-slate-500 bg-white px-3 py-2 text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700';

export function Campo({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-1.5 text-sm font-medium">
      <span>{label}</span>
      {children}
    </label>
  );
}

export function Numero({
  nombre,
  label,
  inicial,
  min = 0,
  max,
  paso = 1,
  valor,
  alCambiar,
}: {
  nombre: string;
  label: string;
  inicial?: number;
  min?: number;
  max?: number;
  paso?: number | 'any';
  valor?: string;
  alCambiar?: (valor: string) => void;
}) {
  return (
    <Campo label={label}>
      <input
        className={claseCampo}
        name={nombre}
        type="number"
        {...(valor === undefined
          ? { defaultValue: inicial }
          : {
              value: valor,
              onChange: (evento: ChangeEvent<HTMLInputElement>) => alCambiar?.(evento.target.value),
            })}
        min={min}
        max={max}
        step={paso}
        required
      />
    </Campo>
  );
}

export function Fecha({
  nombre,
  label,
  opcional = false,
}: {
  nombre: string;
  label: string;
  opcional?: boolean;
}) {
  return (
    <Campo label={label}>
      <input className={claseCampo} name={nombre} type="date" required={!opcional} />
    </Campo>
  );
}

export function Opcion({
  nombre,
  label,
  opciones,
  alCambiar,
}: {
  nombre: string;
  label: string;
  opciones: readonly (readonly [string, string])[];
  alCambiar?: (valor: string) => void;
}) {
  return (
    <Campo label={label}>
      <select
        className={claseCampo}
        name={nombre}
        onChange={alCambiar ? (evento) => alCambiar(evento.target.value) : undefined}
      >
        {opciones.map(([valor, texto]) => (
          <option key={valor} value={valor}>
            {texto}
          </option>
        ))}
      </select>
    </Campo>
  );
}

export function Casilla({
  nombre,
  label,
  inicial = false,
}: {
  nombre: string;
  label: string;
  inicial?: boolean;
}) {
  return (
    <label className="flex min-h-11 items-center gap-3 text-sm">
      <input
        className="h-5 w-5 shrink-0 accent-blue-700"
        type="checkbox"
        name={nombre}
        defaultChecked={inicial}
      />
      {label}
    </label>
  );
}

export function Formulario({
  children,
  resolver,
  boton = 'Calcular',
}: {
  children: ReactNode;
  resolver: (datos: FormData) => ReactNode;
  boton?: string;
}) {
  const [resultado, setResultado] = useState<ReactNode>(null);
  const [error, setError] = useState('');
  return (
    <section
      className="rounded-2xl border border-blue-200 bg-blue-50/60 p-4 text-slate-900 sm:p-6"
      aria-label="Simulador"
    >
      {/* Los datos se usan en el navegador. El método dialog evita envíos sin JavaScript. */}
      <form
        method="dialog"
        onChange={() => {
          setResultado(null);
          setError('');
        }}
        onSubmit={(evento) => {
          evento.preventDefault();
          setError('');
          try {
            setResultado(resolver(new FormData(evento.currentTarget)));
          } catch (problema) {
            setResultado(null);
            setError(problema instanceof Error ? problema.message : 'Revisa los datos ingresados.');
          }
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">{children}</div>
        <button
          className="mt-5 min-h-11 rounded-lg bg-blue-800 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"
          type="submit"
        >
          {boton}
        </button>
      </form>
      <div aria-live="polite" aria-atomic="true">
        {error && (
          <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm font-medium text-red-900">{error}</p>
        )}
        {resultado && (
          <div className="mt-5 space-y-3 border-t border-blue-200 pt-4">{resultado}</div>
        )}
      </div>
    </section>
  );
}

export function Resultado({ filas }: { filas: readonly (readonly [string, ReactNode])[] }) {
  return (
    <dl className="grid gap-3 sm:grid-cols-2">
      {filas.map(([label, valor]) => (
        <div key={label} className="rounded-lg bg-white p-3">
          <dt className="text-sm text-slate-700">{label}</dt>
          <dd className="break-words text-lg font-semibold">{valor}</dd>
        </div>
      ))}
    </dl>
  );
}

export const valor = (datos: FormData, nombre: string) => String(datos.get(nombre) ?? '');
export const cifra = (datos: FormData, nombre: string) => Number(valor(datos, nombre));
