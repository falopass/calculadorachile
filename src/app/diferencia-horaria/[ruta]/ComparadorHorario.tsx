'use client';

// ============================================
// Relojes para todas las rutas y conversor para Chile–España
// --------------------------------------------
// Relojes y conversor de fecha y hora que no dependen de la hora del
// render: el HTML del servidor no trae hora ni día (la página tiene caché
// de un día) y el cliente los completa al hidratar.
// ============================================

import { useEffect, useMemo, useState } from 'react';
import {
  fechaLargaConDia,
  formatearOffset,
  instanteDesdeHoraLocal,
  offsetMinutos,
  partesLocales,
} from '@/lib/calculations/tiempo-chile';

export interface ZonaComparador {
  id: string;
  nombre: string;
  timeZone: string;
}

function horasTxt(h: number): string {
  const abs = Math.abs(h);
  return `${abs.toLocaleString('es-CL', { maximumFractionDigits: 2 })} ${abs === 1 ? 'hora' : 'horas'}`;
}

function relojDe(timeZone: string, fecha: Date) {
  const hora = new Intl.DateTimeFormat('es-CL', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).format(fecha);
  return { hora, dia: fechaLargaConDia(partesLocales(timeZone, fecha).fecha) };
}

/** Relojes en vivo sin hora ni fecha en el HTML del servidor. */
export function RelojesEnVivo({ zonas }: { zonas: ZonaComparador[] }) {
  const [ahora, setAhora] = useState<Date | null>(null);

  useEffect(() => {
    setAhora(new Date());
    const id = window.setInterval(() => setAhora(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <ul className="grid gap-4 sm:grid-cols-3" aria-live="off">
      {zonas.map((z, i) => {
        const reloj = ahora ? relojDe(z.timeZone, ahora) : null;
        const offset = ahora ? formatearOffset(offsetMinutos(z.timeZone, ahora)) : null;
        return (
          <li
            key={z.id}
            className={
              i === 0
                ? 'rounded-3xl bg-neutral-900 p-5 text-white'
                : 'rounded-3xl border border-neutral-200 bg-white p-5'
            }
          >
            <p className={i === 0 ? 'text-sm font-semibold text-neutral-300' : 'text-sm font-semibold text-neutral-600'}>
              {z.nombre}
            </p>
            <p className="mt-2 font-mono text-4xl font-bold tabular-nums sm:text-2xl md:text-4xl">
              {reloj ? reloj.hora : '--:--:--'}
            </p>
            <p
              className={`mt-1 min-h-10 text-sm sm:min-h-[3.75rem] md:min-h-10 ${i === 0 ? 'text-neutral-300' : 'text-neutral-600'}`}
            >
              {reloj && offset ? `${reloj.dia} · ${offset}` : 'Cargando la hora local…'}
            </p>
          </li>
        );
      })}
    </ul>
  );
}

/** Conversor de una fecha y hora de una zona a las demás. */
export default function ComparadorHorario({ zonas }: { zonas: ZonaComparador[] }) {
  const [origen, setOrigen] = useState(zonas[0]?.id ?? '');
  const [fecha, setFecha] = useState('');
  const [hora, setHora] = useState('');

  const zonaOrigen = zonas.find((z) => z.id === origen) ?? zonas[0];

  const usarHoraActual = (zona: ZonaComparador | undefined = zonaOrigen) => {
    if (!zona) return;
    const partes = partesLocales(zona.timeZone, new Date());
    setFecha(partes.fecha);
    setHora(partes.hora);
  };

  // Valores iniciales solo en el cliente: el HTML cacheado no fija una fecha.
  useEffect(() => {
    const zona = zonas[0];
    if (!zona) return;
    const partes = partesLocales(zona.timeZone, new Date());
    setFecha(partes.fecha);
    setHora(partes.hora);
  }, [zonas]);

  const resultado = useMemo(() => {
    if (!zonaOrigen || !fecha || !hora) return null;
    return instanteDesdeHoraLocal(zonaOrigen.timeZone, fecha, hora);
  }, [zonaOrigen, fecha, hora]);

  return (
    <section
      aria-labelledby="comparador-horario"
      className="rounded-3xl border border-neutral-200 bg-white p-5 sm:p-6"
    >
      <h2 id="comparador-horario" className="text-2xl font-bold text-neutral-900">
        Convierte una fecha y hora entre Santiago, Madrid y Canarias
      </h2>
      <p className="mt-2 text-sm text-neutral-600">
        Elige la ciudad de la hora que conoces, la fecha y la hora. El cálculo usa la zona horaria
        oficial de cada lugar en esa fecha, con sus cambios de horario de verano.
      </p>
      <form className="mt-4 grid gap-3 sm:grid-cols-3" onSubmit={(e) => e.preventDefault()}>
        <label className="flex flex-col gap-1 text-sm font-medium text-neutral-800">
          La hora que conoces es de
          <select
            value={origen}
            onChange={(e) => setOrigen(e.target.value)}
            className="min-h-[44px] rounded-xl border border-neutral-300 bg-white px-3 text-base"
          >
            {zonas.map((z) => (
              <option key={z.id} value={z.id}>
                {z.nombre}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium text-neutral-800">
          Fecha
          <input
            type="date"
            value={fecha}
            onChange={(e) => setFecha(e.target.value)}
            className="min-h-[44px] rounded-xl border border-neutral-300 px-3 text-base"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium text-neutral-800">
          Hora
          <input
            type="time"
            step={60}
            value={hora}
            onChange={(e) => setHora(e.target.value.slice(0, 5))}
            className="min-h-[44px] rounded-xl border border-neutral-300 px-3 text-base"
          />
        </label>
      </form>
      <button
        type="button"
        onClick={() => usarHoraActual()}
        className="mt-3 inline-flex min-h-[44px] items-center rounded-full border border-neutral-300 px-4 text-sm font-medium text-neutral-800 hover:bg-neutral-50"
      >
        Usar la hora actual de {zonaOrigen?.nombre ?? 'la ciudad elegida'}
      </button>

      <div className="mt-5" aria-live="polite">
        {!resultado ? (
          <p className="text-sm text-neutral-600">
            Ingresa una fecha y una hora válidas para ver la equivalencia en cada ciudad.
          </p>
        ) : (
          <>
            {!resultado.existe && zonaOrigen && (
              <p className="mb-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
                Esa hora no existe en {zonaOrigen.nombre}: ese día el reloj se adelanta una hora. Se
                muestra la hora equivalente después del cambio.
              </p>
            )}
            <ul className="grid gap-3 sm:grid-cols-3">
              {zonas.map((z) => {
                const partes = partesLocales(z.timeZone, resultado.instante);
                const offset = formatearOffset(offsetMinutos(z.timeZone, resultado.instante));
                const dif = zonaOrigen
                  ? (offsetMinutos(z.timeZone, resultado.instante) -
                      offsetMinutos(zonaOrigen.timeZone, resultado.instante)) /
                    60
                  : 0;
                return (
                  <li key={z.id} className="rounded-2xl bg-neutral-50 p-4">
                    <p className="text-sm font-semibold text-neutral-700">{z.nombre}</p>
                    <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-neutral-900">
                      {partes.hora}
                    </p>
                    <p className="mt-1 text-sm text-neutral-700">{fechaLargaConDia(partes.fecha)}</p>
                    <p className="mt-1 text-xs text-neutral-500">
                      {offset}
                      {z.id !== zonaOrigen?.id && dif !== 0
                        ? ` · ${dif > 0 ? '+' : '−'}${horasTxt(dif)} respecto de ${zonaOrigen?.nombre}`
                        : ''}
                    </p>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}
