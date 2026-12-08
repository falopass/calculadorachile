'use client';

import { useMemo, useState } from 'react';
import { formatCLP, formatPercentage } from '@/lib/formatters';
import {
  CARGOS_BRIGADISTA_CONAF,
  evaluarPostulacionBrigadistaConaf,
  obtenerCargoBrigadista,
  simularSueldoBrigadistaConaf,
  type CargoBrigadistaId,
} from '@/lib/conaf/pases-parques';
import { AFP, JORNADA_LEGAL } from '@/lib/values/constants';

const claseInput =
  'block min-h-11 w-full rounded-lg border border-slate-400 bg-white px-3 py-2 text-base text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700';

const claseCheck = 'h-5 w-5 shrink-0 accent-blue-800';

const OPCIONES_AFP = Object.entries(AFP).map(([id, cfg]) => ({
  id: id as keyof typeof AFP,
  label: `${cfg.nombre} (${formatPercentage(cfg.comision, 2)})`,
}));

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
            ? 'No se pudo copiar automáticamente; selecciona el resultado en pantalla.'
            : ''}
      </span>
    </div>
  );
}

export function SimuladorBrigadistasClient() {
  // Verificador de requisitos
  const [edad, setEdad] = useState('24');
  const [octavoBasico, setOctavoBasico] = useState(true);
  const [saludCompatible, setSaludCompatible] = useState(true);
  const [sinInhabilidades, setSinInhabilidades] = useState(true);
  const [disponibilidadTurnos, setDisponibilidadTurnos] = useState(true);

  // Simulador salarial
  const [cargo, setCargo] = useState<CargoBrigadistaId>('brigadista');
  const [sueldoBase, setSueldoBase] = useState('550000');
  const [horasExtra, setHorasExtra] = useState('32');
  const [bonosOtros, setBonosOtros] = useState('0');
  const [afp, setAfp] = useState<keyof typeof AFP>('uno');
  const [saludTipo, setSaludTipo] = useState<'fonasa' | 'isapre'>('fonasa');
  const [isaprePlanUF, setIsaprePlanUF] = useState('2.5');

  function cambiarCargo(nuevoCargo: CargoBrigadistaId) {
    setCargo(nuevoCargo);
    const info = obtenerCargoBrigadista(nuevoCargo);
    setSueldoBase(String(info.sueldoBaseSugeridoCLP));
  }

  const evalReq = useMemo(
    () =>
      evaluarPostulacionBrigadistaConaf({
        edad: Number(edad) || 0,
        octavoBasicoRendido: octavoBasico,
        saludFisicaCompatible: saludCompatible,
        sinInhabilidadesNiDestituciones: sinInhabilidades,
        disponibilidadTurnosEmergencia: disponibilidadTurnos,
      }),
    [edad, octavoBasico, saludCompatible, sinInhabilidades, disponibilidadTurnos],
  );

  const simSueldo = useMemo(
    () =>
      simularSueldoBrigadistaConaf({
        cargo,
        sueldoBaseCLP: Number(sueldoBase) || undefined,
        horasExtraMes: Number(horasExtra) || 0,
        jornadaSemanal: JORNADA_LEGAL.actual as 40 | 42 | 44 | 45,
        bonosTurnosOtrosCLP: Number(bonosOtros) || 0,
        afp,
        saludTipo,
        isaprePlanUF: Number(isaprePlanUF) || 0,
      }),
    [cargo, sueldoBase, horasExtra, bonosOtros, afp, saludTipo, isaprePlanUF],
  );

  const resumenTexto = useMemo(() => {
    const lineas = [
      'Simulación Brigadista Forestal CONAF — CalculaChile',
      `Requisitos generales: ${evalReq.habilitadoReferencial ? 'Cumple criterios base referenciales' : `Faltan ${evalReq.requisitosFaltantes.length} requisito(s)`}`,
      `Cargo: ${simSueldo.cargo.nombre} (${simSueldo.cargo.rangoTexto})`,
      `Sueldo base usado: ${formatCLP(simSueldo.sueldoBaseCLP)}`,
      `Horas extra simuladas (${simSueldo.horasExtraMes} h al +${simSueldo.recargoHorasExtraPct}% · ${formatCLP(simSueldo.valorHoraExtraCLP)}/h): ${formatCLP(simSueldo.montoHorasExtraCLP)}`,
      `Bruto mensual estimado: ${formatCLP(simSueldo.brutoMensualEstimadoCLP)}`,
      `Líquido mensual estimado (AFP ${AFP[afp].nombre}, ${saludTipo.toUpperCase()}): ${formatCLP(simSueldo.liquidoMensualEstimadoCLP)}`,
      'Postulación oficial: conaf.cl y empleospublicos.cl.',
    ];
    return lineas.join('\n');
  }, [evalReq, simSueldo, afp, saludTipo]);

  return (
    <div className="space-y-8">
      <section
        aria-labelledby="simulador-sueldo-brigadistas"
        className="space-y-6 rounded-2xl border border-blue-200 bg-blue-50/50 p-4 text-slate-900 sm:p-6"
      >
        <div className="space-y-1">
          <h2
            id="simulador-sueldo-brigadistas"
            className="text-xl font-bold text-slate-900 sm:text-2xl"
          >
            Simulador de Sueldo Mensual y Horas Extra (Brigadista CONAF)
          </h2>
          <p className="text-sm text-slate-700">
            Calcula una estimación mensual combinando el sueldo base referencial de convocatoria con
            horas extraordinarias (recargo mínimo legal del 50%, fórmula Dirección del Trabajo con
            jornada vigente de {JORNADA_LEGAL.actual} h).
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-1.5">
            <label htmlFor="brig-cargo" className="block text-sm font-medium text-slate-900">
              Cargo en brigada CONAF
            </label>
            <select
              id="brig-cargo"
              value={cargo}
              onChange={(e) => cambiarCargo(e.target.value as CargoBrigadistaId)}
              className={claseInput}
            >
              {CARGOS_BRIGADISTA_CONAF.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre} ({c.rangoTexto})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="brig-base" className="block text-sm font-medium text-slate-900">
              Sueldo bruto base referencial (CLP)
            </label>
            <input
              id="brig-base"
              type="number"
              min={0}
              step={10000}
              value={sueldoBase}
              onChange={(e) => setSueldoBase(e.target.value)}
              className={claseInput}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="brig-he" className="block text-sm font-medium text-slate-900">
              Horas extraordinarias estimadas al mes
            </label>
            <input
              id="brig-he"
              type="number"
              min={0}
              max={200}
              step={1}
              value={horasExtra}
              onChange={(e) => setHorasExtra(e.target.value)}
              className={claseInput}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="brig-bonos" className="block text-sm font-medium text-slate-900">
              Otros bonos / asignaciones de turno o zona (CLP)
            </label>
            <input
              id="brig-bonos"
              type="number"
              min={0}
              step={5000}
              value={bonosOtros}
              onChange={(e) => setBonosOtros(e.target.value)}
              className={claseInput}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="brig-afp" className="block text-sm font-medium text-slate-900">
              AFP
            </label>
            <select
              id="brig-afp"
              value={afp}
              onChange={(e) => setAfp(e.target.value as keyof typeof AFP)}
              className={claseInput}
            >
              {OPCIONES_AFP.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="brig-salud" className="block text-sm font-medium text-slate-900">
              Sistema de salud
            </label>
            <select
              id="brig-salud"
              value={saludTipo}
              onChange={(e) => setSaludTipo(e.target.value as 'fonasa' | 'isapre')}
              className={claseInput}
            >
              <option value="fonasa">Fonasa (7%)</option>
              <option value="isapre">Isapre (7% o plan UF)</option>
            </select>
          </div>

          {saludTipo === 'isapre' && (
            <div className="space-y-1.5">
              <label htmlFor="brig-isapre-uf" className="block text-sm font-medium text-slate-900">
                Plan Isapre (en UF)
              </label>
              <input
                id="brig-isapre-uf"
                type="number"
                min={0}
                step={0.1}
                value={isaprePlanUF}
                onChange={(e) => setIsaprePlanUF(e.target.value)}
                className={claseInput}
              />
            </div>
          )}
        </div>

        <div aria-live="polite" className="space-y-4">
          <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <dt className="text-xs font-medium text-slate-700">Valor hora extra (+50%)</dt>
              <dd className="mt-1 text-xl font-bold text-slate-900">
                {formatCLP(simSueldo.valorHoraExtraCLP)}
              </dd>
              <p className="mt-0.5 text-xs text-slate-600">
                Hora ordinaria: {formatCLP(simSueldo.valorHoraOrdinariaCLP)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <dt className="text-xs font-medium text-slate-700">
                Total horas extra ({simSueldo.horasExtraMes} h)
              </dt>
              <dd className="mt-1 text-xl font-bold text-slate-900">
                {formatCLP(simSueldo.montoHorasExtraCLP)}
              </dd>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <dt className="text-xs font-medium text-slate-700">Bruto mensual estimado</dt>
              <dd className="mt-1 text-xl font-bold text-slate-900">
                {formatCLP(simSueldo.brutoMensualEstimadoCLP)}
              </dd>
            </div>
            <div className="rounded-xl border-2 border-blue-700 bg-white p-4">
              <dt className="text-xs font-semibold text-blue-800">Líquido mensual estimado</dt>
              <dd className="mt-1 text-xl font-bold text-blue-900">
                {formatCLP(simSueldo.liquidoMensualEstimadoCLP)}
              </dd>
              <p className="mt-0.5 text-xs text-slate-600">
                Descuentos: {formatCLP(simSueldo.descuentos.totalDescuentosCLP)}
              </p>
            </div>
          </dl>

          <p className="text-xs leading-relaxed text-slate-700">{simSueldo.notaReferencial}</p>
        </div>
      </section>

      <section
        aria-labelledby="verificador-requisitos-brigadista"
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-4 text-slate-900 sm:p-6"
      >
        <div className="space-y-1">
          <h2
            id="verificador-requisitos-brigadista"
            className="text-xl font-bold text-slate-900 sm:text-2xl"
          >
            Verificador de Requisitos de Postulación CONAF
          </h2>
          <p className="text-sm text-slate-700">
            Revisa si cumples las condiciones base exigidas en las convocatorias nacionales desde
            Atacama hasta Magallanes.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="brig-edad" className="block text-sm font-medium text-slate-900">
              Edad actual (años)
            </label>
            <input
              id="brig-edad"
              type="number"
              min={14}
              max={80}
              value={edad}
              onChange={(e) => setEdad(e.target.value)}
              className={claseInput}
            />
          </div>
        </div>

        <fieldset className="space-y-2">
          <legend className="text-sm font-semibold text-slate-900">
            Condiciones médicas, educacionales y administrativas
          </legend>
          <label className="flex min-h-11 items-center gap-3 text-sm text-slate-900">
            <input
              type="checkbox"
              checked={octavoBasico}
              onChange={(e) => setOctavoBasico(e.target.checked)}
              className={claseCheck}
            />
            Tengo al menos 8° año básico rendido y acreditable
          </label>
          <label className="flex min-h-11 items-center gap-3 text-sm text-slate-900">
            <input
              type="checkbox"
              checked={saludCompatible}
              onChange={(e) => setSaludCompatible(e.target.checked)}
              className={claseCheck}
            />
            Salud física compatible (sin vértigo severo, epilepsia, dolencias cardíacas/respiratorias
            crónicas invalidantes ni problemas graves de movilidad)
          </label>
          <label className="flex min-h-11 items-center gap-3 text-sm text-slate-900">
            <input
              type="checkbox"
              checked={sinInhabilidades}
              onChange={(e) => setSinInhabilidades(e.target.checked)}
              className={claseCheck}
            />
            Sin inhabilidades para cargos públicos ni destituciones previas
          </label>
          <label className="flex min-h-11 items-center gap-3 text-sm text-slate-900">
            <input
              type="checkbox"
              checked={disponibilidadTurnos}
              onChange={(e) => setDisponibilidadTurnos(e.target.checked)}
              className={claseCheck}
            />
            Disponibilidad para turnos rotativos, acuartelamiento y trabajo en emergencias
          </label>
        </fieldset>

        <div
          aria-live="polite"
          className={
            evalReq.habilitadoReferencial
              ? 'rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-950'
              : 'rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950'
          }
        >
          <p className="font-bold">
            {evalReq.habilitadoReferencial
              ? 'Cumples los criterios base para postular a brigadista CONAF.'
              : 'Hay requisitos obligatorios que impiden habilitar la postulación:'}
          </p>
          {evalReq.requisitosFaltantes.length > 0 && (
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {evalReq.requisitosFaltantes.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          )}
          <ul className="mt-2 list-disc space-y-1 pl-5 text-slate-800">
            {evalReq.observaciones.map((obs) => (
              <li key={obs}>{obs}</li>
            ))}
          </ul>
        </div>

        <BotonCopiar texto={resumenTexto} />
      </section>
    </div>
  );
}
