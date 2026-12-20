'use client';

import { useState } from 'react';
import { formatCLP } from '@/lib/formatters';
import {
  AEROLINEAS,
  compararTarifas,
  verificarEquipaje,
  type Aerolinea,
  type Maleta,
} from '@/lib/q1-2027/equipaje-aerolineas';

const campo =
  'mt-1 block min-h-11 w-full rounded-lg border border-slate-400 bg-white px-3 py-2 text-base text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700';
const inicial = { alto: '45', ancho: '35', fondo: '25', peso: '8' };
const preciosVacios = { base: '', adicional: '', paquete: '' };

function Volumen({ alto, ancho, fondo }: Omit<Maleta, 'peso'>) {
  const escala = 100 / Math.max(alto + fondo * 0.35, ancho + fondo * 0.6);
  const x = ancho * escala;
  const y = alto * escala;
  const dx = fondo * escala * 0.6;
  const dy = fondo * escala * 0.35;
  return (
    <svg viewBox="-45 -20 190 148" aria-hidden="true" className="h-36 w-full">
      <g transform={`translate(${(100 - x - dx) / 2} ${(100 - y + dy) / 2})`}>
        <g stroke="#1e40af" strokeLinejoin="round">
          <rect width={x} height={y} fill="#dbeafe" />
          <path d={`M0 0l${dx} ${-dy}h${x}l${-dx} ${dy}Z`} fill="#eff6ff" />
          <path d={`M${x} 0l${dx} ${-dy}v${y}l${-dx} ${dy}Z`} fill="#93c5fd" />
        </g>
        <g fontSize="12" fill="#1e3a8a">
          <text x="-5" y={y / 2} textAnchor="end">Alto</text>
          <text x={x / 2} y={y + 16} textAnchor="middle">Ancho</text>
          <text x={x + dx} y={-dy - 5} textAnchor="middle">Fondo</text>
        </g>
      </g>
    </svg>
  );
}

function Resultado({
  titulo,
  pieza,
}: {
  titulo: string;
  pieza: { cumple: boolean; excesos: Record<string, number | null> };
}) {
  const detalle = Object.entries(pieza.excesos)
    .filter(([, valor]) => valor)
    .map(([eje, valor]) =>
      `+${valor?.toLocaleString('es-CL')} ${eje === 'peso' ? 'kg' : 'cm ' + eje}`,
    );
  return (
    <div>
      <dt className="text-sm font-medium text-slate-700">{titulo}</dt>
      <dd>
        <span
          className={`inline-block rounded-md px-2 py-1 text-sm font-semibold ${pieza.cumple ? 'bg-emerald-100 text-emerald-950' : 'bg-rose-100 text-rose-950'}`}
        >
          {pieza.cumple ? 'Cumple' : 'Excede'}
        </span>
        {pieza.excesos.peso === null && <span className="text-sm"> Solo medidas</span>}
        {detalle.length > 0 && <p className="mt-1 text-sm">{detalle.join(' · ')}</p>}
      </dd>
    </div>
  );
}

export function EquipajeCheckerClient({ aerolinea }: { aerolinea?: Aerolinea }) {
  const [filtro, setFiltro] = useState(aerolinea);
  const [medidas, setMedidas] = useState(inicial);
  const [precios, setPrecios] = useState(preciosVacios);
  const maleta = {
    alto: Number(medidas.alto),
    ancho: Number(medidas.ancho),
    fondo: Number(medidas.fondo),
    peso: Number(medidas.peso),
  };
  const resultados = verificarEquipaje(maleta, filtro);
  const costos = Object.values(precios).includes('')
    ? null
    : compararTarifas(Number(precios.base), Number(precios.adicional), Number(precios.paquete));

  return (
    <section aria-labelledby="medir" className="space-y-5 rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="medir" className="text-2xl font-bold">¿Dónde cabe tu maleta?</h2>
        <button
          type="button"
          className="min-h-11 rounded-lg border border-blue-800 px-4 font-semibold text-blue-800 hover:bg-blue-50 focus-visible:outline-blue-800"
          onClick={() => {
            setMedidas(inicial);
            setFiltro(aerolinea);
            setPrecios(preciosVacios);
          }}
        >
          Restablecer
        </button>
      </div>
      <p>Mide la pieza llena con ruedas, asas y bolsillos. Usa la orientación del dibujo.</p>
      <div className="grid items-center gap-3 sm:grid-cols-[1fr_12rem]">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {([
            ['alto', 'Alto (cm)'],
            ['ancho', 'Ancho (cm)'],
            ['fondo', 'Fondo (cm)'],
            ['peso', 'Peso (kg)'],
          ] as const).map(([id, texto]) => (
            <div key={id}>
              <label htmlFor={id} className="text-sm font-semibold">{texto}</label>
              <input
                id={id}
                className={campo}
                type="number"
                inputMode="decimal"
                min="0.01"
                max="1000"
                step="0.01"
                value={medidas[id]}
                onChange={(e) => setMedidas({ ...medidas, [id]: e.target.value })}
              />
            </div>
          ))}
          <div className="col-span-full">
            <label htmlFor="aerolinea" className="text-sm font-semibold">Aerolínea</label>
            <select
              id="aerolinea"
              className={campo}
              value={filtro ?? ''}
              onChange={(e) => setFiltro(AEROLINEAS.find((a) => a.slug === e.target.value)?.slug)}
            >
              <option value="">Comparar las cinco</option>
              {AEROLINEAS.map(({ slug, nombre }) => (
                <option key={slug} value={slug}>{nombre}</option>
              ))}
            </select>
          </div>
        </div>
        {resultados && <Volumen {...maleta} />}
      </div>
      <p className="text-sm text-slate-700">
        Cada resultado evalúa la misma pieza por separado. Cumplir el límite no garantiza que la
        tarifa lo incluya. En puerta pueden cobrarte el adicional y enviar la maleta a bodega.
      </p>
      <div aria-live="polite" className="divide-y divide-slate-200 tabular-nums">
        {!resultados && <p>Completa los cuatro campos entre 0,01 y 1.000 con hasta dos decimales.</p>}
        {resultados?.map(({ regla, bolso, cabina, bodega }) => (
          <div key={regla.slug} className="grid gap-2 py-3 md:grid-cols-[8rem_1fr]">
            <h3 className="font-bold text-blue-950">{regla.nombre}</h3>
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Resultado titulo="Bolso bajo asiento" pieza={bolso} />
              <Resultado titulo="Maleta de cabina" pieza={cabina} />
              {bodega.map((pieza) => (
                <Resultado key={pieza.kg} titulo={`Bodega · ${pieza.kg} kg`} pieza={pieza} />
              ))}
            </dl>
          </div>
        ))}
      </div>
      <fieldset className="min-w-0 space-y-3">
        <legend className="text-xl font-bold">¿Light más equipaje o tarifa con maleta?</legend>
        <p className="text-sm">
          Copia los precios finales en pesos por pasajero para el mismo tramo, con impuestos.
          Si la tarifa base ya cubre tu pieza, ingresa 0 en el adicional.
        </p>
        <div className="grid gap-3 sm:grid-cols-3">
          {([
            ['base', 'Pasaje base (CLP)'],
            ['adicional', 'Equipaje adicional (CLP)'],
            ['paquete', 'Tarifa con maleta (CLP)'],
          ] as const).map(([id, texto]) => (
            <div key={id}>
              <label htmlFor={id} className="text-sm font-semibold">{texto}</label>
              <input
                id={id}
                className={campo}
                type="number"
                inputMode="numeric"
                min="0"
                step="1"
                value={precios[id]}
                onChange={(e) => setPrecios({ ...precios, [id]: e.target.value })}
              />
            </div>
          ))}
        </div>
        <div role="status" className="rounded-lg bg-blue-50 p-4 tabular-nums text-blue-950">
          {costos ? (
            <>
              <p>Por separado {formatCLP(costos.separado)} · Con maleta {formatCLP(costos.paquete)}</p>
              <strong>
                {costos.ahorroPaquete === 0
                  ? 'Ambas opciones cuestan lo mismo.'
                  : `Ahorras ${formatCLP(Math.abs(costos.ahorroPaquete))} ${costos.ahorroPaquete > 0 ? 'con la tarifa que incluye maleta' : 'comprando por separado'}.`}
              </strong>
            </>
          ) : 'Ingresa los tres montos en pesos enteros, sin puntos ni valores negativos.'}
        </div>
      </fieldset>
    </section>
  );
}
