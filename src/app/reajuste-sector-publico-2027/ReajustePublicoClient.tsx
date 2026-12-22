'use client';

import { useState } from 'react';
import { claseCampo, Resultado } from '@/app/tramites/_components/formulario';
import { formatCLP, formatPercentage } from '@/lib/formatters';
import { REAJUSTE, simularReajuste } from '@/lib/q1-2027/reajuste-sector-publico';

const inicial = { bruto: '1300000', liquido: '1010000', tramo: 'general' };

export function ReajustePublicoClient() {
  const [datos, setDatos] = useState(inicial);
  const [valido, setValido] = useState(true);
  const r = simularReajuste(Number(datos.bruto), Number(datos.liquido), datos.tramo === 'zona');

  return (
    <section
      aria-labelledby="reajuste-titulo"
      className="space-y-4 rounded-2xl border border-blue-200 bg-blue-50/60 p-4 text-slate-900 sm:p-6"
    >
      <h2 id="reajuste-titulo" className="text-xl font-bold sm:text-2xl">
        Proyecta tu sueldo y tus bonos por tramo
      </h2>
      <p className="text-sm leading-relaxed text-slate-700">
        Usa la liquidación de noviembre de 2026. Excluye los bonos por desempeño y descuenta
        solo cotizaciones obligatorias e impuestos para calcular el líquido. El ejemplo supone
        que todo el bruto permanente recibe el reajuste general.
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
            <label htmlFor="reajuste-bruto" className="block text-sm font-medium">
              Bruto mensual permanente ($)
            </label>
            <input
              id="reajuste-bruto"
              className={claseCampo}
              value={datos.bruto}
              onChange={(e) => setDatos({ ...datos, bruto: e.target.value })}
              type="number"
              min="0"
              max="99999999999"
              required
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="reajuste-liquido" className="block text-sm font-medium">
              Líquido permanente de noviembre ($)
            </label>
            <input
              id="reajuste-liquido"
              className={claseCampo}
              value={datos.liquido}
              onChange={(e) => setDatos({ ...datos, liquido: e.target.value })}
              type="number"
              min="0"
              max="99999999999"
              required
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="reajuste-tramo" className="block text-sm font-medium">
              Tramo de remuneración
            </label>
            <select
              id="reajuste-tramo"
              className={claseCampo}
              value={datos.tramo}
              onChange={(e) => setDatos({ ...datos, tramo: e.target.value })}
            >
              <option value="general">General</option>
              <option value="zona">Con asignación de zona del art. 7 del DL 249</option>
            </select>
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
        {valido && r.valido ? (
          <>
            <p className="text-lg font-semibold text-blue-900">
              Alza bruta mensual con cláusula de IPC: {formatCLP(r.alzaMensual)}
            </p>
            <Resultado
              filas={[
                ['Diciembre 2026 (+' + formatPercentage(REAJUSTE.diciembrePct) + ')', formatCLP(r.diciembre)],
                ['Septiembre 2027 (+' + formatPercentage(r.septiembrePct, 2) + ')', formatCLP(r.septiembre)],
                ['Bono de término de conflicto', formatCLP(r.especial)],
                ['Aguinaldo de Navidad 2026', formatCLP(r.navidad)],
                ['Bono de vacaciones 2027', formatCLP(r.vacaciones)],
                ['Septiembre sin cláusula de IPC', formatCLP(r.septiembreSinClausula)],
              ]}
            />
            <p className="text-sm">
              {Number(datos.bruto) > r.tope
                ? 'Tu bruto supera el tope de ' + formatCLP(r.tope) + ' para estos bonos.'
                : 'El tramo de mayor pago llega hasta ' + formatCLP(r.corteEspecial) +
                  ' líquidos para el bono especial y ' + formatCLP(r.corteAguinaldo) +
                  ' para Navidad y vacaciones. Tope bruto: ' + formatCLP(r.tope) + '.'}
            </p>
          </>
        ) : (
          <p className="font-medium text-red-900">
            Ingresa montos positivos en pesos enteros. El líquido no puede superar al bruto.
          </p>
        )}
      </div>
    </section>
  );
}
