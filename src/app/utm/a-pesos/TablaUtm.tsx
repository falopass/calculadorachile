'use client';

import Link from 'next/link';
import { useState } from 'react';
import { calculateUTMCLP } from '@/lib/calculations/utm-clp';
import { formatCLP } from '@/lib/formatters';

interface Serie {
  anio: number;
  fuente: string;
  meses: { nombre: string; utm: number }[];
}

const montos = [0.5, 1.5, 3, 3.5, 5, 6.2, 10, 12.4, 50, 100];
const control = 'mt-2 block w-full rounded-xl border border-neutral-400 bg-white p-3 text-base';

export default function TablaUtm({ series }: { series: Serie[] }) {
  const [anio, setAnio] = useState(series[0].anio);
  const [monto, setMonto] = useState(6.2);
  const seleccion = series.find((fila) => fila.anio === anio) ?? series[0];
  const cantidad = monto.toLocaleString('es-CL');

  return (
    <section aria-labelledby="comparar-utm">
      <h2 id="comparar-utm" className="text-xl font-bold text-neutral-900">
        Compara un monto en UTM durante el año
      </h2>
      <div className="my-5 grid grid-cols-2 gap-3 font-semibold">
        <label>
          Año
          <select className={control} value={anio} onChange={(e) => setAnio(Number(e.target.value))}>
            {series.map((fila) => (
              <option key={fila.anio} value={fila.anio}>{fila.anio}</option>
            ))}
          </select>
        </label>
        <label>
          Cantidad
          <select className={control} value={monto} onChange={(e) => setMonto(Number(e.target.value))}>
            {montos.map((n) => (
              <option key={n} value={n}>{n.toLocaleString('es-CL')} UTM</option>
            ))}
          </select>
        </label>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-neutral-200">
        <table className="w-full text-right text-sm tabular-nums">
          <caption className="p-3 text-left font-semibold" aria-live="polite">
            {cantidad} UTM en pesos chilenos durante {seleccion.anio}
          </caption>
          <thead>
            <tr className="bg-neutral-50">
              <th scope="col" className="p-2 text-left">Mes</th>
              <th scope="col" className="p-2">1 UTM</th>
              <th scope="col" className="p-2">{cantidad} UTM</th>
            </tr>
          </thead>
          <tbody>
            {seleccion.meses.map(({ nombre, utm }) => {
              const { montoConvertido } = calculateUTMCLP({ monto, direccion: 'utm-a-clp', valorUTM: utm });
              return (
                <tr key={nombre} className="border-t border-neutral-100">
                  <th scope="row" className="p-2 text-left font-normal capitalize">{nombre}</th>
                  <td className="p-2">{formatCLP(utm)}</td>
                  <td className="p-2 font-semibold">{formatCLP(montoConvertido)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <nav aria-label="Fuentes del año seleccionado" className="mt-4 flex flex-wrap gap-4 text-sm font-semibold underline">
        <a href={seleccion.fuente}>Tabla del SII de {seleccion.anio}</a>
        <Link href={`/utm/${seleccion.anio}`}>UTM y UTA de {seleccion.anio}</Link>
      </nav>
    </section>
  );
}
