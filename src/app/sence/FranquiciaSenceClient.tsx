'use client';

import { useMemo, useState } from 'react';
import { formatCLP, formatPercentage, formatUTM } from '@/lib/formatters';
import {
  REGLAS_OBLIGATORIAS_SENCE,
  simularFranquiciaSence,
} from '@/lib/sence/franquicia-tributaria';
import { UTM } from '@/lib/values/constants';

const claseInput =
  'block min-h-11 w-full rounded-lg border border-slate-400 bg-white px-3 py-2 text-base text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700';

const claseCheck = 'h-5 w-5 shrink-0 accent-blue-800';

function BotonCopiar({ texto }: { texto: string }) {
  const [estado, setEstado] = useState<'idle' | 'ok' | 'error'>('idle');

  async function copiar() {
    try {
      await navigator.clipboard.writeText(texto);
      setEstado('ok');
      window.setTimeout(() => setEstado('idle'), 3000);
    } catch {
      setEstado('error');
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={copiar}
        className="inline-flex min-h-11 items-center justify-center rounded-lg border border-blue-800 bg-blue-800 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"
      >
        Copiar resumen
      </button>
      <span role="status" aria-live="polite" className="text-sm font-medium text-slate-800">
        {estado === 'ok'
          ? 'Resumen copiado al portapapeles.'
          : estado === 'error'
            ? 'No se pudo copiar automáticamente; selecciona los datos en pantalla.'
            : ''}
      </span>
    </div>
  );
}

const ETIQUETA_TRAMO_PLANILLA: Record<string, string> = {
  sin_derecho: 'Menor a 35 UTM (sin derecho a franquicia)',
  tramo_7_utm: '35 a menos de 45 UTM (tope fijo 7 UTM)',
  tramo_9_utm: '45 a 900 UTM (tope fijo 9 UTM)',
  porcentual: 'Mayor a 900 UTM (1,0% anterior → 0,7% Ley 21.850)',
};

const ETIQUETA_TRAMO_RENTA: Record<string, string> = {
  hasta_25_utm: 'Hasta 25 UTM (100% anterior → 80% Ley 21.850)',
  entre_25_y_50_utm: 'Más de 25 y hasta 50 UTM (50% cobertura)',
  sobre_50_utm: 'Más de 50 UTM (15% cobertura)',
};

export function FranquiciaSenceClient() {
  const [planillaAnual, setPlanillaAnual] = useState('120000000');
  const [rentaMensual, setRentaMensual] = useState('1100000');
  const [costoCurso, setCostoCurso] = useState('250000');
  const [montoImputable, setMontoImputable] = useState('');
  const [trabajadores, setTrabajadores] = useState('4');
  const [esPrimeraCategoria, setEsPrimeraCategoria] = useState(true);
  const [cotizacionesAlDia, setCotizacionesAlDia] = useState(true);

  const montoImputablePorTrabajadorCLP = useMemo(() => {
    const limpio = montoImputable.trim();
    if (limpio === '') return undefined;
    const numero = Number(limpio);
    return Number.isFinite(numero) ? numero : 0;
  }, [montoImputable]);

  const res = useMemo(
    () =>
      simularFranquiciaSence({
        planillaAnualImponibleCLP: Number(planillaAnual) || 0,
        rentaMensualTrabajadorCLP: Number(rentaMensual) || 0,
        costoCursoPorTrabajadorCLP: Number(costoCurso) || 0,
        montoImputablePorTrabajadorCLP,
        cantidadTrabajadores: Number(trabajadores) || 1,
        esPrimeraCategoria,
        cotizacionesAlDia,
        valorUTM: UTM.valor,
      }),
    [
      planillaAnual,
      rentaMensual,
      costoCurso,
      montoImputablePorTrabajadorCLP,
      trabajadores,
      esPrimeraCategoria,
      cotizacionesAlDia,
    ],
  );

  const resumenTexto = useMemo(() => {
    const lineas = [
      'Simulación Franquicia Tributaria SENCE 2027 (Ley N° 21.850) — CalculaChile',
      `UTM referencial usada: ${formatCLP(res.valorUTM)} (${UTM.fecha_actualizacion})`,
      `Planilla anual imponible: ${formatCLP(res.planillaAnualImponibleCLP)} (${formatUTM(res.planillaEnUTM)})`,
      `Renta imponible mensual trabajador: ${formatCLP(res.rentaMensualTrabajadorCLP)} (${formatUTM(res.rentaEnUTM)})`,
      `Costo capacitación: ${formatCLP(res.costoTotalCapacitacionCLP)} (${res.cantidadTrabajadores} trabajador(es) x ${formatCLP(res.costoCursoPorTrabajadorCLP)})`,
      ...(res.excedenteNoImputableCLP > 0
        ? [
            `Base imputable SENCE: ${formatCLP(res.baseImputableTotalCLP)} (${formatCLP(res.baseImputablePorTrabajadorCLP)} por trabajador) | Excedente no imputable (100% empresa): ${formatCLP(res.excedenteNoImputableCLP)}`,
          ]
        : []),
      `Elegible: ${res.elegible ? 'Sí' : 'No'}`,
      `Esquema anterior (hasta 2026): tope ${formatCLP(res.regimenAnterior.topeAnualCLP)} | cobertura ${res.regimenAnterior.coberturaPct}% | ahorro ${formatCLP(res.regimenAnterior.ahorroTributarioEfectivoCLP)} | copago empresa ${formatCLP(res.regimenAnterior.copagoEmpresaTotalCLP)}`,
      `Reforma Ley 21.850 (desde 2027): tope ${formatCLP(res.ley21850.topeAnualCLP)} | cobertura ${res.ley21850.coberturaPct}% | ahorro ${formatCLP(res.ley21850.ahorroTributarioEfectivoCLP)} | copago empresa ${formatCLP(res.ley21850.copagoEmpresaTotalCLP)}`,
      `Impacto reforma: diferencia ahorro ${formatCLP(res.impactoReforma.diferenciaAhorroTributarioCLP)} | mayor copago empresa ${formatCLP(res.impactoReforma.mayorCopagoEmpresaCLP)}`,
      'Recordatorio legal: prohibido trasladar el copago al trabajador.',
    ];
    return lineas.join('\n');
  }, [res]);

  return (
    <section
      aria-labelledby="simulador-franquicia-sence"
      className="space-y-6 rounded-2xl border border-blue-200 bg-blue-50/50 p-4 text-slate-900 sm:p-6"
    >
      <div className="space-y-1">
        <h2 id="simulador-franquicia-sence" className="text-xl font-bold text-slate-900 sm:text-2xl">
          Simulador Franquicia Tributaria SENCE: Antes vs Ley N° 21.850 (2027)
        </h2>
        <p className="text-sm text-slate-700">
          Calculado con UTM vigente referencial de{' '}
          <strong>{formatCLP(UTM.valor)}</strong> (actualización {UTM.fecha_actualizacion}). Compara
          el tope anual, la cobertura por renta y el copago mínimo obligatorio de la empresa.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="sence-planilla" className="block text-sm font-medium text-slate-900">
            Planilla anual de remuneraciones imponibles (CLP)
          </label>
          <input
            id="sence-planilla"
            type="number"
            min={0}
            step={100000}
            value={planillaAnual}
            onChange={(e) => setPlanillaAnual(e.target.value)}
            className={claseInput}
          />
          <p className="text-xs text-slate-700">
            Equivale a <strong>{formatUTM(res.planillaEnUTM)}</strong> ·{' '}
            {ETIQUETA_TRAMO_PLANILLA[res.tramoPlanilla]}
          </p>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="sence-renta" className="block text-sm font-medium text-slate-900">
            Renta imponible mensual promedio del trabajador (CLP)
          </label>
          <input
            id="sence-renta"
            type="number"
            min={0}
            step={10000}
            value={rentaMensual}
            onChange={(e) => setRentaMensual(e.target.value)}
            className={claseInput}
          />
          <p className="text-xs text-slate-700">
            Equivale a <strong>{formatUTM(res.rentaEnUTM)}</strong> ·{' '}
            {ETIQUETA_TRAMO_RENTA[res.tramoRenta]}
          </p>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="sence-curso" className="block text-sm font-medium text-slate-900">
            Costo del curso por trabajador (CLP)
          </label>
          <input
            id="sence-curso"
            type="number"
            min={0}
            step={10000}
            value={costoCurso}
            onChange={(e) => setCostoCurso(e.target.value)}
            className={claseInput}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="sence-trabajadores" className="block text-sm font-medium text-slate-900">
            Cantidad de trabajadores a capacitar
          </label>
          <input
            id="sence-trabajadores"
            type="number"
            min={1}
            max={5000}
            step={1}
            value={trabajadores}
            onChange={(e) => setTrabajadores(e.target.value)}
            className={claseInput}
          />
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <label htmlFor="sence-imputable" className="block text-sm font-medium text-slate-900">
            Monto imputable SENCE por trabajador (CLP, opcional)
          </label>
          <input
            id="sence-imputable"
            type="number"
            min={0}
            step={10000}
            placeholder="Vacío = usa el costo completo del curso"
            aria-describedby="sence-imputable-ayuda"
            value={montoImputable}
            onChange={(e) => setMontoImputable(e.target.value)}
            className={claseInput}
          />
          <p id="sence-imputable-ayuda" className="text-xs text-slate-700">
            Corresponde al valor-hora oficial SENCE × horas del curso según modalidad (presencial,
            sincrónico o e-learning). Si lo dejas vacío, se usa el precio completo del curso. Si el
            curso cuesta más que este tope, la diferencia no es franquiciable y pasa íntegra al
            copago de la empresa.
            {montoImputable.trim() !== '' && (
              <>
                {' '}
                Base imputable aplicada:{' '}
                <strong>{formatCLP(res.baseImputablePorTrabajadorCLP)}</strong> por trabajador (
                {formatCLP(res.baseImputableTotalCLP)} total).
              </>
            )}
          </p>
        </div>
      </div>

      <fieldset className="space-y-2 rounded-xl border border-slate-200 bg-white p-4">
        <legend className="px-1 text-sm font-semibold text-slate-900">
          Requisitos habilitantes obligatorios (SENCE / SII)
        </legend>
        <label className="flex min-h-11 items-center gap-3 text-sm text-slate-900">
          <input
            type="checkbox"
            checked={esPrimeraCategoria}
            onChange={(e) => setEsPrimeraCategoria(e.target.checked)}
            className={claseCheck}
          />
          Empresa es contribuyente de Primera Categoría de la Ley de la Renta
        </label>
        <label className="flex min-h-11 items-center gap-3 text-sm text-slate-900">
          <input
            type="checkbox"
            checked={cotizacionesAlDia}
            onChange={(e) => setCotizacionesAlDia(e.target.checked)}
            className={claseCheck}
          />
          Cotizaciones previsionales y de seguridad social pagadas al día
        </label>
      </fieldset>

      {!res.elegible && (
        <div
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-900"
        >
          <p className="font-bold">La empresa no cumple requisitos para imputar Franquicia SENCE:</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {res.motivosInhabilidad.map((motivo) => (
              <li key={motivo}>{motivo}</li>
            ))}
          </ul>
        </div>
      )}

      {res.alertaPlanillaLimite900UTM && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
          <p className="font-semibold">Zona de transición sobre 900 UTM (hasta 1.285,7 UTM):</p>
          <p className="mt-1">
            Con una planilla anual de {formatUTM(res.planillaEnUTM)}, el 0,7% equivale a{' '}
            {formatCLP(res.ley21850.topeAnualCLP)} ({formatUTM(res.ley21850.topeAnualUTM)}), por
            debajo del tope fijo de 9 UTM ({formatCLP(Math.round(9 * res.valorUTM))}) del tramo
            anterior. Verifica el criterio definitivo de liquidación en la circular SENCE/SII de la
            Ley N° 21.850 al cerrar tu año tributario.
          </p>
        </div>
      )}

      <div aria-live="polite" className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-600">
              Esquema anterior (hasta 2026)
            </p>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between gap-2">
                <dt className="text-slate-700">Tope anual de franquicia</dt>
                <dd className="font-semibold text-slate-900">
                  {formatCLP(res.regimenAnterior.topeAnualCLP)} (
                  {formatUTM(res.regimenAnterior.topeAnualUTM)})
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-700">Cobertura por trabajador</dt>
                <dd className="font-semibold text-slate-900">
                  {formatPercentage(res.regimenAnterior.coberturaPct, 0)}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-700">Ahorro tributario efectivo</dt>
                <dd className="font-semibold text-slate-900">
                  {formatCLP(res.regimenAnterior.ahorroTributarioEfectivoCLP)}
                </dd>
              </div>
              <div className="flex justify-between gap-2 border-t border-slate-200 pt-2">
                <dt className="font-medium text-slate-800">Copago neto empresa</dt>
                <dd className="font-bold text-slate-900">
                  {formatCLP(res.regimenAnterior.copagoEmpresaTotalCLP)}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-xl border-2 border-blue-700 bg-white p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-blue-800">
              Reforma Ley N° 21.850 (desde 2027)
            </p>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between gap-2">
                <dt className="text-slate-700">Tope anual de franquicia</dt>
                <dd className="font-semibold text-slate-900">
                  {formatCLP(res.ley21850.topeAnualCLP)} ({formatUTM(res.ley21850.topeAnualUTM)})
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-700">Cobertura / copago mínimo</dt>
                <dd className="font-semibold text-slate-900">
                  {formatPercentage(res.ley21850.coberturaPct, 0)} /{' '}
                  {formatPercentage(res.ley21850.copagoMinimoPct, 0)}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-700">Ahorro tributario efectivo</dt>
                <dd className="font-bold text-blue-900">
                  {formatCLP(res.ley21850.ahorroTributarioEfectivoCLP)}
                </dd>
              </div>
              <div className="flex justify-between gap-2 border-t border-slate-200 pt-2">
                <dt className="font-medium text-slate-800">Copago obligatorio empresa</dt>
                <dd className="text-lg font-bold text-slate-900">
                  {formatCLP(res.ley21850.copagoEmpresaTotalCLP)}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <dl className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <dt className="text-xs font-medium text-slate-700">Costo total capacitación</dt>
            <dd className="mt-1 text-lg font-bold text-slate-900">
              {formatCLP(res.costoTotalCapacitacionCLP)}
            </dd>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <dt className="text-xs font-medium text-slate-700">Diferencia en ahorro tributario</dt>
            <dd className="mt-1 text-lg font-bold text-slate-900">
              {formatCLP(res.impactoReforma.diferenciaAhorroTributarioCLP)}
            </dd>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <dt className="text-xs font-medium text-slate-700">Mayor copago empresa (2027)</dt>
            <dd className="mt-1 text-lg font-bold text-slate-900">
              {res.impactoReforma.mayorCopagoEmpresaCLP > 0 ? '+' : ''}
              {formatCLP(Math.max(0, res.impactoReforma.mayorCopagoEmpresaCLP))}
            </dd>
          </div>
        </dl>

        {res.elegible && res.excedenteNoImputableCLP > 0 && (
          <div className="rounded-xl border border-blue-200 bg-white p-4 text-sm text-slate-800">
            <p className="font-semibold text-slate-900">
              Tope por valor-hora SENCE aplicado ({formatCLP(res.baseImputablePorTrabajadorCLP)} por
              trabajador):
            </p>
            <p className="mt-1">
              La cobertura ({formatPercentage(res.ley21850.coberturaPct, 0)} Ley 21.850 /{' '}
              {formatPercentage(res.regimenAnterior.coberturaPct, 0)} esquema anterior) se aplica
              sobre la base imputable total de{' '}
              <strong>{formatCLP(res.baseImputableTotalCLP)}</strong>. El excedente no imputable de{' '}
              <strong>{formatCLP(res.excedenteNoImputableCLP)}</strong> queda 100% de cargo de la
              empresa y ya está incluido en el copago total.
            </p>
          </div>
        )}

        {res.ley21850.excedeTopeAnual && (
          <p className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950">
            El crédito bruto de esta capacitación ({formatCLP(res.ley21850.creditoBrutoTotalCLP)})
            supera el tope anual de {formatCLP(res.ley21850.topeAnualCLP)}. El excedente de{' '}
            <strong>{formatCLP(res.ley21850.excedenteSobreTopeCLP)}</strong> no es imputable como
            crédito SENCE y queda de cargo directo de la empresa (sujeto a reglas de gasto necesario
            ante el SII).
          </p>
        )}

        <BotonCopiar texto={resumenTexto} />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <h3 className="text-sm font-bold text-slate-900">
          Reglas de cumplimiento obligatorio (prohibido descontar al trabajador)
        </h3>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-slate-800">
          {REGLAS_OBLIGATORIAS_SENCE.map((regla) => (
            <li key={regla}>{regla}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
