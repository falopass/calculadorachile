'use client';

import { useState } from 'react';
import { fechaSismo, filtrarSismos, ZONAS_SISMICAS, type SismoEvento } from '@/lib/oficiales/sismos';

export default function SismosInteractiveList({ eventos, ahora }: { eventos: SismoEvento[]; ahora: number }) {
  const [zona, setZona] = useState('');
  const [umbral, setUmbral] = useState('');
  const [horas, setHoras] = useState('168');
  const visibles = filtrarSismos(eventos, ahora, Number(horas), umbral === '' ? -Infinity : Number(umbral), zona);
  const select = 'mt-1 min-h-11 w-full rounded-lg border border-neutral-300 bg-white px-3 text-neutral-900';

  return (
    <section aria-labelledby="sismos-recientes" className="mt-8 border-t border-neutral-200 pt-6">
      <h2 id="sismos-recientes" className="text-xl font-bold">Eventos recientes</h2>
      <p className="mt-2 text-sm text-neutral-600">Filtros sobre los últimos eventos que entregó la fuente. Las zonas son aproximadas por latitud.</p>
      <div className="my-5 grid gap-3 sm:grid-cols-3">
        <label className="text-sm font-semibold">Zona
          <select className={select} value={zona} onChange={(event) => setZona(event.target.value)}>
            <option value="">Todas</option>
            {ZONAS_SISMICAS.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <label className="text-sm font-semibold">Magnitud mínima
          <select className={select} value={umbral} onChange={(event) => setUmbral(event.target.value)}>
            <option value="">Todas</option>
            {[3, 4, 5].map((item) => <option key={item} value={item}>≥ {item.toLocaleString('es-CL', { minimumFractionDigits: 1 })}</option>)}
          </select>
        </label>
        <label className="text-sm font-semibold">Ventana
          <select className={select} value={horas} onChange={(event) => setHoras(event.target.value)}>
            <option value="24">24 h</option>
            <option value="168">7 días</option>
          </select>
        </label>
      </div>
      <p role="status" className="mb-2 text-sm text-neutral-600">{visibles.length ? 'Eventos mostrados: ' + visibles.length : 'Sin eventos para estos filtros.'}</p>
      {visibles.length > 0 && (
        <>
          {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Región desplazable horizontalmente que requiere foco de teclado en Safari */}
          <div className="overflow-x-auto rounded-xl border border-neutral-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900" tabIndex={0} role="region" aria-label="Tabla de eventos recientes">
            <table className="w-full divide-y divide-neutral-200 text-left text-sm">
              <thead className="bg-neutral-50">
                <tr>{['Hora de Santiago', 'Magnitud', 'Referencia y zona', 'Profundidad', 'Fuente'].map((label) => <th scope="col" key={label} className="px-3 py-3">{label}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {visibles.map((evento) => (
                  <tr key={evento.fuente + evento.id}>
                    <td className="px-3 py-3"><time dateTime={evento.fechaUtc}>{fechaSismo(evento.fechaUtc)}</time></td>
                    <td className="whitespace-nowrap px-3 py-3 font-semibold">{evento.magnitud.toLocaleString('es-CL', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} {evento.tipoMagnitud}</td>
                    <td className="px-3 py-3">{evento.referencia}<span className="block text-neutral-600">{evento.zona}</span></td>
                    <td className="whitespace-nowrap px-3 py-3">{evento.profundidadKm.toLocaleString('es-CL')} km</td>
                    <td className="px-3 py-3">{evento.fuente}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
