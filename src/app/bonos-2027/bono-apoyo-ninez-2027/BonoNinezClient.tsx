'use client';

import { useState } from 'react';
import { claseCampo, Resultado } from '@/app/tramites/_components/formulario';
import { formatCLP } from '@/lib/formatters';
import { PROPUESTA_NINEZ, simularBonoNinez } from '@/lib/q1-2027/bono-ninez-subsidios';

const inicial = { hijos: '2', cesantia: 'no', rsh: '', sej: '' };

export function BonoNinezClient() {
  const [datos, setDatos] = useState(inicial);
  const [valido, setValido] = useState(true);
  const r = simularBonoNinez(
    Number(datos.hijos),
    datos.cesantia === 'si',
    datos.rsh ? Number(datos.rsh) : null,
    datos.sej ? Number(datos.sej) : null,
  );

  return (
    <section
      aria-labelledby="ninez-titulo"
      className="space-y-4 rounded-2xl border border-blue-200 bg-blue-50/60 p-4 text-slate-900 sm:p-6"
    >
      <h2 id="ninez-titulo" className="text-xl font-bold sm:text-2xl">
        Calcula el aporte propuesto para tu hogar
      </h2>
      <p className="text-sm leading-relaxed text-slate-700">
        Cuenta solo a los hijos de hasta {PROPUESTA_NINEZ.edadMaxima} años. Si desconoces tu
        tramo del Registro Social de Hogares (RSH), verás un escenario condicional.
      </p>
      <form
        method="dialog"
        onSubmit={(e) => e.preventDefault()}
        onChange={(e) => setValido(e.currentTarget.checkValidity())}
        onReset={() => {
          setDatos(inicial);
          setValido(true);
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="ninez-hijos" className="block text-sm font-medium">
              Número de hijos que cumplen la edad
            </label>
            <input
              id="ninez-hijos"
              className={claseCampo}
              value={datos.hijos}
              onChange={(e) => setDatos({ ...datos, hijos: e.target.value })}
              type="number"
              min="0"
              max="999"
              required
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="ninez-cesantia" className="block text-sm font-medium">
              ¿El padre o la madre lleva más de seis meses cesante?
            </label>
            <select
              id="ninez-cesantia"
              className={claseCampo}
              value={datos.cesantia}
              onChange={(e) => setDatos({ ...datos, cesantia: e.target.value })}
            >
              <option value="no">No, o lleva seis meses o menos</option>
              <option value="si">Sí, más de seis meses</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="ninez-rsh" className="block text-sm font-medium">
              Tramo de tu Cartola Hogar
            </label>
            <select
              id="ninez-rsh"
              className={claseCampo}
              value={datos.rsh}
              onChange={(e) => setDatos({ ...datos, rsh: e.target.value })}
            >
              <option value="">No lo sé</option>
              <option value="40">Hasta el 40%</option>
              <option value="50">41% a 50%</option>
              <option value="60">51% a 60%</option>
              <option value="70">61% a 70%</option>
              <option value="80">71% a 80%</option>
              <option value="90">81% a 90%</option>
              <option value="100">91% a 100%</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="ninez-sej" className="block text-sm font-medium">
              Anticipo mensual del Empleo Joven recibido ($, opcional)
            </label>
            <input
              id="ninez-sej"
              className={claseCampo}
              value={datos.sej}
              onChange={(e) => setDatos({ ...datos, sej: e.target.value })}
              type="number"
              min="0"
              max="999999999"
            />
          </div>
        </div>
        <button
          type="reset"
          className="mt-4 min-h-11 rounded-lg border border-blue-800 bg-white px-4 py-2 text-sm font-semibold text-blue-900 hover:bg-blue-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"
        >
          Restablecer ejemplo
        </button>
      </form>
      <div aria-live="polite" aria-atomic="true" className="space-y-3 border-t border-blue-200 pt-4">
        {valido ? (
          <>
            <p className="text-lg font-semibold text-blue-900">
              {r.total === null
                ? 'Si cumples el tramo RSH: ' + formatCLP(r.potencial)
                : 'Total propuesto para el hogar: ' + formatCLP(r.total)}
            </p>
            <p className="text-sm">
              {r.enTramo === false
                ? 'Tu tramo supera el límite anunciado del ' + PROPUESTA_NINEZ.limiteRsh + '%.'
                : 'La propuesta considera ' + formatCLP(r.porHijo) + ' por hijo elegible.'}
            </p>
            <h3 className="font-semibold">Otros beneficios, sin sumarlos al bono</h3>
            <Resultado
              filas={[
                ['Bono Marzo por cargas (base 2026)', formatCLP(r.marzoBase2026)],
                ['SUF ordinario mensual (base 2026)', formatCLP(r.sufMensual)],
                ['Subsidio al Empleo Joven mensual', r.sejMensual === null ? 'Sin dato' : formatCLP(r.sejMensual)],
              ]}
            />
            <p className="text-sm">
              La comparación supone una carga acreditada por cada hijo. El anticipo del SEJ
              corresponde al monto que indicaste para la persona trabajadora.
            </p>
          </>
        ) : (
          <p className="font-medium text-red-900">
            Revisa la cantidad de hijos y el anticipo. Usa números enteros desde cero.
          </p>
        )}
      </div>
    </section>
  );
}
