'use client';

import { useEffect, useState } from 'react';

export interface RelojZona {
  id: string;
  nombre: string;
  timeZone: string;
  offsetTexto: string;
}

function formatear(timeZone: string, fecha: Date) {
  const hora = new Intl.DateTimeFormat('es-CL', { timeZone, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).format(fecha);
  const dia = new Intl.DateTimeFormat('es-CL', { timeZone, weekday: 'long', day: 'numeric', month: 'long' }).format(fecha);
  return { hora, dia };
}

/** Relojes en vivo. En el servidor se muestra la hora del render (sin segundos) para evitar desajustes de hidratación. */
export default function RelojesCliente({ zonas, renderIso }: { zonas: RelojZona[]; renderIso: string }) {
  const [ahora, setAhora] = useState<Date | null>(null);

  useEffect(() => {
    setAhora(new Date());
    const id = window.setInterval(() => setAhora(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const base = ahora ?? new Date(renderIso);

  return (
    <ul className="grid gap-4 sm:grid-cols-3">
      {zonas.map((z, i) => {
        const { hora, dia } = formatear(z.timeZone, base);
        return (
          <li key={z.id} className={i === 0 ? 'rounded-3xl bg-neutral-900 p-5 text-white' : 'rounded-3xl border border-neutral-200 bg-white p-5'}>
            <p className={i === 0 ? 'text-sm font-semibold text-neutral-300' : 'text-sm font-semibold text-neutral-600'}>{z.nombre}</p>
            <p className="mt-2 font-mono text-4xl font-bold tabular-nums" suppressHydrationWarning>
              {ahora ? hora : hora.slice(0, 5)}
            </p>
            <p className={i === 0 ? 'mt-1 text-sm capitalize text-neutral-300' : 'mt-1 text-sm capitalize text-neutral-600'} suppressHydrationWarning>
              {dia} · {z.offsetTexto}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
