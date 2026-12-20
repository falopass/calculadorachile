'use client';

import { useState } from 'react';
import { claseCampo, Resultado } from '@/app/tramites/_components/formulario';
import { formatCLP, formatPercentage } from '@/lib/formatters';
import { simularCuentaLuz, VARIACION_LUZ, type RegionLuz } from '@/lib/q1-2027/cuentas-luz-2027';

const inicial = {
  region: 'Promedio nacional',
  cuenta: '45000',
  kwh: '',
  costo: '',
  hogar: '0',
};

export function CuentasLuz2027Client() {
  const [datos, setDatos] = useState(inicial);
  const [valido, setValido] = useState(true);
  const usaKwh = datos.kwh !== '' || datos.costo !== '';
  const r = simularCuentaLuz(
    datos.region as RegionLuz,
    usaKwh
      ? { kwh: Number(datos.kwh), costoEfectivoKwh: Number(datos.costo) }
      : { cuenta: Number(datos.cuenta) },
    Number(datos.hogar),
  );
  const completo = usaKwh
    ? datos.kwh !== '' && Number(datos.costo) > 0
    : datos.cuenta !== '' && Number(datos.cuenta) >= 0 && Number(datos.cuenta) <= 999_999_999 &&
      Number.isInteger(Number(datos.cuenta));

  return (
    <section
      aria-labelledby="luz-titulo"
      className="space-y-4 rounded-2xl border border-blue-200 bg-blue-50/60 p-4 text-slate-900 sm:p-6"
    >
      <h2 id="luz-titulo" className="text-xl font-bold sm:text-2xl">
        Compara tu boleta con la de enero
      </h2>
      <p className="text-sm leading-relaxed text-slate-700">
        Ingresa el total antes de subsidios, deudas y otros cobros. También puedes usar kWh
        y tu costo efectivo por kWh (total con IVA y cargos fijos dividido por el consumo).
        Al llenar esos dos campos se usa el consumo en lugar del total.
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
            <label htmlFor="luz-region" className="block text-sm font-medium">
              Región del suministro
            </label>
            <select
              id="luz-region"
              className={claseCampo}
              value={datos.region}
              onChange={(e) => setDatos({ ...datos, region: e.target.value })}
            >
              {Object.entries(VARIACION_LUZ).map(([region, tasa]) => (
                <option key={region} value={region}>
                  {region} ({tasa > 0 ? '+' : ''}{formatPercentage(tasa)})
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="luz-cuenta" className="block text-sm font-medium">
              Boleta actual sin subsidio ($)
            </label>
            <input
              id="luz-cuenta"
              className={claseCampo}
              value={datos.cuenta}
              onChange={(e) => setDatos({ ...datos, cuenta: e.target.value })}
              type="number"
              min="0"
              max="999999999"
              disabled={usaKwh}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="luz-kwh" className="block text-sm font-medium">
              Consumo mensual (kWh, opcional)
            </label>
            <input
              id="luz-kwh"
              className={claseCampo}
              value={datos.kwh}
              onChange={(e) => setDatos({ ...datos, kwh: e.target.value })}
              type="number"
              min="0"
              step="0.01"
              max="1000000"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="luz-costo" className="block text-sm font-medium">
              Costo efectivo actual ($ por kWh)
            </label>
            <input
              id="luz-costo"
              className={claseCampo}
              value={datos.costo}
              onChange={(e) => setDatos({ ...datos, costo: e.target.value })}
              type="number"
              min="0"
              step="0.01"
              max="1000000"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="luz-hogar" className="block text-sm font-medium">
              Simular Subsidio Eléctrico según integrantes
            </label>
            <select
              id="luz-hogar"
              className={claseCampo}
              value={datos.hogar}
              onChange={(e) => setDatos({ ...datos, hogar: e.target.value })}
            >
              <option value="0">Sin subsidio</option>
              <option value="1">1 integrante</option>
              <option value="2">2 o 3 integrantes</option>
              <option value="4">4 o más integrantes</option>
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
        {valido && completo ? (
          <>
            <p className="text-lg font-semibold text-blue-900">
              Enero de 2027 en {datos.region}: {formatCLP(r.enero)}
              {' '}({r.porcentaje > 0 ? '+' : ''}{formatPercentage(r.porcentaje)})
            </p>
            <Resultado
              filas={[
                ['Cuenta de referencia', formatCLP(r.actual)],
                ['Cambio mensual', formatCLP(r.diferencia)],
                ['Cambio en 12 meses a igual tarifa', formatCLP(r.diferenciaAnual)],
                ['Cuenta de enero sin subsidio', formatCLP(r.enero)],
              ]}
            />
            {r.cuota > 0 && (
              <p className="rounded-lg bg-white p-3 text-sm">
                Si recibes el subsidio de {formatCLP(r.subsidioSemestral)} semestrales, una
                cuota de referencia de {formatCLP(r.cuota)} dejaría una boleta similar en{' '}
                <strong>{formatCLP(r.conCuota)}</strong>. La asignación se publica en marzo.
                No se ha descontado de enero ni se incluyen eventuales aportes regionales extra.
              </p>
            )}
          </>
        ) : (
          <p className="font-medium text-red-900">
            Ingresa la boleta o completa el consumo y el costo positivo por kWh. Evita montos negativos.
          </p>
        )}
      </div>
    </section>
  );
}
