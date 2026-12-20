'use client';

import { useState } from 'react';
import { formatCLP, formatCLP2, formatPercentage } from '@/lib/formatters';
import {
  CANJES,
  CLP_FPUNTO,
  GIFT_CARD,
  compararCanje,
  referenciaCanje,
  valorarSaldo,
  type Canje,
  type Programa,
} from '@/lib/q1-2027/puntos-cmr-latam';

const campo =
  'mt-1 block min-h-11 w-full rounded-lg border border-slate-400 bg-white px-3 py-2 text-base text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700';

function mostrarValor(valor: number) {
  return Number.isInteger(valor) ? formatCLP(valor) : formatCLP2(valor);
}

function valoresIniciales(tipo: Canje) {
  const monto = tipo === 'gift' ? String(GIFT_CARD) : '';
  return { cantidad: monto, precio: monto, copago: '0', referencia: referenciaCanje(tipo) };
}

type Cotizaciones = Partial<Record<Canje, ReturnType<typeof valoresIniciales>>>;

export function PuntosCmrLatamClient() {
  const [programa, setPrograma] = useState<Programa>('cmr');
  const [tipo, setTipo] = useState<Canje>('gift');
  const [cotizaciones, setCotizaciones] = useState<Cotizaciones>({});
  const datos = cotizaciones[tipo] ?? valoresIniciales(tipo);
  const traspaso = tipo === 'traspaso';
  const millas = programa === 'latam';
  const unidad = millas ? 'milla' : 'Fpunto';
  const referenciaMilla = millas || traspaso;
  const cantidad = Number(datos.cantidad);
  const valor = valorarSaldo(cantidad, traspaso ? CLP_FPUNTO : datos.referencia);
  const resultado = datos.copago === ''
    ? null
    : compararCanje({
        tipo,
        cantidad,
        precio: Number(datos.precio),
        copago: Number(datos.copago),
        referencia: datos.referencia,
      });

  function editar(cambios: Partial<typeof datos>) {
    setCotizaciones({ ...cotizaciones, [tipo]: { ...datos, ...cambios } });
  }

  return (
    <section aria-labelledby="evaluar" className="space-y-5 rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="evaluar" className="text-2xl font-bold">¿Conviene pagar o canjear?</h2>
        <button
          type="button"
          className="min-h-11 rounded-lg border border-blue-800 px-4 font-semibold text-blue-800 hover:bg-blue-50 focus-visible:outline-blue-800"
          onClick={() => {
            setCotizaciones({});
            setPrograma('cmr');
            setTipo('gift');
          }}
        >
          Restablecer
        </button>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {(['cmr', 'latam'] as const).map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={programa === id}
            onClick={() => {
              if (id !== programa) {
                setPrograma(id);
                setTipo(CANJES[id][0][0]);
              }
            }}
            className="min-h-11 rounded-lg border border-blue-800 p-2 font-semibold text-blue-800 focus-visible:outline-offset-2 focus-visible:outline-blue-800 aria-pressed:bg-blue-800 aria-pressed:text-white"
          >
            {id === 'cmr' ? 'CMR Puntos · Fpuntos' : 'Millas LATAM Pass'}
          </button>
        ))}
      </div>
      <div className="grid items-start gap-5 md:grid-cols-[1.1fr_1fr]">
        <div className="min-w-0 space-y-4">
          <div>
            <label htmlFor="canje" className="font-semibold">Tipo de canje</label>
            <select
              id="canje"
              className={campo}
              value={tipo}
              onChange={(e) => {
                const opcion = CANJES[programa].find(([id]) => id === e.target.value);
                if (opcion) setTipo(opcion[0]);
              }}
            >
              {CANJES[programa].map(([id, nombre]) => (
                <option key={id} value={id}>{nombre}</option>
              ))}
            </select>
          </div>
          <p className="text-sm leading-relaxed text-slate-700">
            {traspaso
              ? 'Escenario hipotético. No se verificó un convenio de traspaso directo. Ingresa cuántas millas recibirías por los Fpuntos indicados.'
              : millas
                ? 'Cotiza el mismo vuelo con igual fecha, equipaje y condiciones. Incluye las tasas en el precio total y las que pagues al canjear en el copago.'
                : 'Usa los Fpuntos de tu cuenta actual. Para una gift card, indica el monto que realmente usarías. Para una compra, usa su precio final con descuentos.'}
          </p>
          {([
            ['cantidad', millas ? 'Millas solicitadas' : 'Fpuntos solicitados'],
            ['precio', traspaso ? 'Millas que recibirías' : 'Precio total sin canje (CLP)'],
            ['copago', traspaso ? 'Cargo del traspaso (CLP)' : 'Copago y tasas del canje (CLP)'],
          ] as const).map(([id, texto]) => (
            <div key={id}>
              <label htmlFor={id} className="text-sm font-semibold">{texto}</label>
              <input
                id={id}
                className={campo}
                type="number"
                inputMode="numeric"
                min={id === 'copago' ? 0 : 1}
                step="1"
                value={datos[id]}
                onChange={(e) => editar({ [id]: e.target.value })}
              />
            </div>
          ))}
          <div>
            <label htmlFor="referencia" className="font-semibold">
              Tu referencia por {referenciaMilla ? 'milla' : 'Fpunto'} · {formatCLP2(datos.referencia)}
            </label>
            <input
              type="range"
              id="referencia"
              min="0.01"
              max={referenciaMilla ? 50 : 10}
              step="0.01"
              value={datos.referencia}
              aria-valuetext={formatCLP2(datos.referencia) + ' CLP'}
              className="block min-h-11 w-full accent-blue-800 focus-visible:outline-blue-800"
              onChange={(e) => editar({ referencia: Number(e.target.value) })}
            />
            <p className="text-sm text-slate-700">
              {referenciaMilla
                ? 'El valor inicial proviene de una gift card Tottus. Ajusta según el canje alternativo que perderías.'
                : 'Banco Falabella publica $1 por Fpunto. Mueve el control para simular otro valor personal.'}
            </p>
          </div>
        </div>
        <div role="status" className="min-w-0 space-y-4 break-words rounded-xl bg-blue-50 p-5 tabular-nums text-blue-950">
          <h3 className="font-semibold">Valor de {millas ? 'las millas' : 'los Fpuntos'}</h3>
          <p className="text-3xl font-bold">{valor !== null && cantidad > 0 ? mostrarValor(valor) : '—'}</p>
          {resultado ? (
            <>
              <dl className="space-y-3">
                {resultado.millasPorPunto !== null && (
                  <div>
                    <dt>Millas por Fpunto</dt>
                    <dd className="font-semibold">{resultado.millasPorPunto.toLocaleString('es-CL', { maximumSignificantDigits: 5 })}</dd>
                  </div>
                )}
                <div>
                  <dt>{traspaso ? 'Valor estimado de las millas recibidas' : 'Pago en dinero'}</dt>
                  <dd className="font-semibold">{mostrarValor(resultado.equivalente)}</dd>
                </div>
                <div>
                  <dt>Valor entregado más copago</dt>
                  <dd className="font-semibold">{mostrarValor(resultado.costoCanje)}</dd>
                </div>
                <div>
                  <dt>Valor neto por {unidad}</dt>
                  <dd className="font-semibold">{formatCLP2(resultado.clpPorUnidad)}</dd>
                </div>
                <div>
                  <dt>Retorno sobre el valor entregado</dt>
                  <dd className="font-semibold">{formatPercentage(resultado.retornoPct, 2)}</dd>
                </div>
              </dl>
              <p className="border-t border-blue-200 pt-3 font-bold">
                {resultado.diferencia === 0
                  ? 'Las dos opciones tienen el mismo valor.'
                  : resultado.diferencia > 0
                    ? `El canje te favorece por ${mostrarValor(resultado.diferencia)}.`
                    : `${traspaso ? 'Conservar tus Fpuntos' : 'Pagar en dinero'} te favorece por ${mostrarValor(-resultado.diferencia)}.`}
              </p>
            </>
          ) : (
            <p>Ingresa cantidades y precios enteros positivos, sin separadores. El copago puede ser cero.</p>
          )}
        </div>
      </div>
    </section>
  );
}
