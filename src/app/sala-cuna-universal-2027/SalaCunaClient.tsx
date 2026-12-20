'use client';

import { useState } from 'react';
import { claseCampo, Resultado } from '@/app/tramites/_components/formulario';
import { formatCLP } from '@/lib/formatters';
import { PLUXEE_2027, simularSalaCuna } from '@/lib/q1-2027/sala-cuna-universal';

const inicial = {
  edad: '12',
  mensualidad: String(PLUXEE_2027.mensualidad),
  matricula: String(PLUXEE_2027.matricula),
  aporte: '0',
  aporteMatricula: '0',
  suplemento: 'ninguno',
  imponible: '1000000',
};

export function SalaCunaClient() {
  const [datos, setDatos] = useState(inicial);
  const [valido, setValido] = useState(true);
  const r = simularSalaCuna({
    mensualidad: Number(datos.mensualidad),
    matricula: Number(datos.matricula),
    edadMeses: Number(datos.edad),
    aporteMensual: Number(datos.aporte),
    aporteMatricula: Number(datos.aporteMatricula),
    imponible: Number(datos.imponible),
    suplemento: datos.suplemento === 'hasta40' || datos.suplemento === 'hasta60'
      ? datos.suplemento
      : 'ninguno',
  });

  return (
    <section
      aria-labelledby="cuna-titulo"
      className="space-y-4 rounded-2xl border border-blue-200 bg-blue-50/60 p-4 text-slate-900 sm:p-6"
    >
      <h2 id="cuna-titulo" className="text-xl font-bold sm:text-2xl">
        Compara el costo de sala cuna con tu copago
      </h2>
      <p className="text-sm leading-relaxed text-slate-700">
        Parte con el promedio proyectado por Pluxee o usa tu presupuesto. Ingresa el aporte
        mensual que quieras simular. El ejemplo comienza en cero porque el monto definitivo
        del Fondo por niño está pendiente. Para simular los primeros meses de vigencia,
        deja el suplemento en cero. Solo se contempla desde el mes 18 tras la publicación.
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
            <label htmlFor="cuna-edad" className="block text-sm font-medium">
              Edad al iniciar la cobertura (meses cumplidos)
            </label>
            <input
              id="cuna-edad"
              className={claseCampo}
              value={datos.edad}
              onChange={(e) => setDatos({ ...datos, edad: e.target.value })}
              type="number"
              min="0"
              max="120"
              required
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="cuna-mensualidad" className="block text-sm font-medium">
              Mensualidad antes del aporte ($)
            </label>
            <input
              id="cuna-mensualidad"
              className={claseCampo}
              value={datos.mensualidad}
              onChange={(e) => setDatos({ ...datos, mensualidad: e.target.value })}
              type="number"
              min="0"
              max="99999999999"
              required
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="cuna-matricula" className="block text-sm font-medium">
              Matrícula por pagar una vez ($)
            </label>
            <input
              id="cuna-matricula"
              className={claseCampo}
              value={datos.matricula}
              onChange={(e) => setDatos({ ...datos, matricula: e.target.value })}
              type="number"
              min="0"
              max="99999999999"
              required
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="cuna-aporte" className="block text-sm font-medium">
              Aporte mensual hipotético del Fondo ($)
            </label>
            <input
              id="cuna-aporte"
              className={claseCampo}
              value={datos.aporte}
              onChange={(e) => setDatos({ ...datos, aporte: e.target.value })}
              type="number"
              min="0"
              max="99999999999"
              required
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="cuna-aporteMatricula" className="block text-sm font-medium">
              Aporte hipotético para matrícula ($)
            </label>
            <input
              id="cuna-aporteMatricula"
              className={claseCampo}
              value={datos.aporteMatricula}
              onChange={(e) => setDatos({ ...datos, aporteMatricula: e.target.value })}
              type="number"
              min="0"
              max="99999999999"
              required
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="cuna-suplemento" className="block text-sm font-medium">
              Suplemento solidario sobre la diferencia con tope
            </label>
            <select
              id="cuna-suplemento"
              className={claseCampo}
              value={datos.suplemento}
              onChange={(e) => setDatos({ ...datos, suplemento: e.target.value })}
            >
              <option value="ninguno">Sin suplemento</option>
              <option value="hasta40">RSH hasta 40% · cubre el 50%</option>
              <option value="hasta60">RSH de 41% a 60% · cubre el 30%</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="cuna-imponible" className="block text-sm font-medium">
              Base imponible mensual afecta a cotización ($)
            </label>
            <input
              id="cuna-imponible"
              className={claseCampo}
              value={datos.imponible}
              onChange={(e) => setDatos({ ...datos, imponible: e.target.value })}
              type="number"
              min="0"
              max="99999999999"
              required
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
              {r.meses > 0
                ? 'Ahorro del período (' + r.meses + (r.meses === 1 ? ' mes): ' : ' meses): ') + formatCLP(r.ahorroAnual)
                : 'Fuera del rango de edad para el aporte de sala cuna.'}
            </p>
            <Resultado
              filas={[
                ['Costo sin ayuda, incluida la matrícula', formatCLP(r.costoAnual)],
                ['Gasto familiar con ayuda en el período', formatCLP(r.gastoAnual)],
                ['Aporte aplicado al mes', formatCLP(r.aporte)],
                ['Suplemento mensual simulado', formatCLP(r.adicional)],
                ['Ahorro en matrícula', formatCLP(r.ahorroMatricula)],
                ['Copago mensual', formatCLP(r.copago)],
                ['Ahorro mensual', formatCLP(r.ahorroMensual)],
              ]}
            />
            <p className="text-sm">
              El empleador destinaría <strong>{formatCLP(r.cotizacion)} al mes</strong> al
              fondo común sobre la base indicada, independientemente de la edad de tu hijo.
              Esa cotización no se suma al ahorro.
            </p>
          </>
        ) : (
          <p className="font-medium text-red-900">
            Usa meses cumplidos y pesos enteros. Los valores deben ser iguales o superiores a cero.
          </p>
        )}
      </div>
    </section>
  );
}
