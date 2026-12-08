'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { formatCLP } from '@/lib/formatters';
import {
  BONO_MARZO_2027_BASE,
  PGU_2027_REF,
  SUBSIDIO_ELECTRICO_6A_2027,
  evaluarBonosPerfil2027,
  evaluarSubsidioElectrico2027,
  simularBonoMarzo2027,
  simularPgu2027,
  type EstadoPgu2027,
  type EtapaPgu2027,
  type TipoCausanteBonoMarzo2027,
  type TramoRshValido,
} from '@/lib/estado-2027/bonos-2027';

export type ModoSimuladorBonos2027 = 'hub' | 'electrico' | 'marzo' | 'pgu';

const TRAMOS_RSH: readonly TramoRshValido[] = [40, 50, 60, 70, 80, 90, 100];

const claseInput =
  'block min-h-11 w-full rounded-lg border border-slate-400 bg-white px-3 py-2 text-base text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700';

const claseCheck = 'h-5 w-5 shrink-0 accent-blue-800';

function parseDecimalCL(valor: string): number {
  const normalizado = valor.trim().replace(',', '.');
  if (normalizado === '') return 0;
  const num = Number(normalizado);
  return Number.isFinite(num) ? num : 0;
}

function formatPctCL(valor: number): string {
  return valor.toLocaleString('es-CL', { maximumFractionDigits: 2 });
}

function BotonCopiar({ texto }: { texto: string }) {
  const [copiado, setCopiado] = useState(false);
  const [errorCopia, setErrorCopia] = useState(false);

  async function manejarCopia() {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      setErrorCopia(false);
      window.setTimeout(() => setCopiado(false), 3000);
    } catch {
      setErrorCopia(true);
      setCopiado(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={manejarCopia}
        className="inline-flex min-h-11 items-center justify-center rounded-lg border border-blue-800 bg-blue-800 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"
      >
        Copiar resumen para WhatsApp
      </button>
      <span role="status" aria-live="polite" className="text-sm font-medium text-slate-800">
        {copiado
          ? 'Resumen copiado al portapapeles.'
          : errorCopia
            ? 'No se pudo copiar automáticamente; selecciona el resultado manualmente.'
            : ''}
      </span>
    </div>
  );
}

function SimuladorHub() {
  const [tramoRsh, setTramoRsh] = useState<TramoRshValido>(40);
  const [edad, setEdad] = useState('36');
  const [integrantesHogar, setIntegrantesHogar] = useState('3');
  const [cantidadCargas, setCantidadCargas] = useState('2');
  const [ingresoMensualBruto, setIngresoMensualBruto] = useState('620000');
  const [pensionBase, setPensionBase] = useState('0');
  const [cuentaLuzAlDia, setCuentaLuzAlDia] = useState(true);
  const [tieneElectrodependiente, setTieneElectrodependiente] = useState(false);
  const [recibeSufOAf, setRecibeSufOAf] = useState(true);
  const [enSsyoo, setEnSsyoo] = useState(false);
  const [empleoFormal, setEmpleoFormal] = useState(true);
  const [esMujer, setEsMujer] = useState(true);

  const resultado = useMemo(
    () =>
      evaluarBonosPerfil2027({
        tramoRsh,
        edad: Number(edad) || 0,
        integrantesHogar: Number(integrantesHogar) || 1,
        cantidadCargas: Number(cantidadCargas) || 0,
        cuentaLuzAlDia,
        tieneElectrodependiente,
        recibeSufOAsignacionFamiliar: recibeSufOAf,
        enSsyooChileSolidario: enSsyoo,
        empleoFormal,
        esMujer,
        ingresoMensualBrutoCLP: Number(ingresoMensualBruto) || 0,
        pensionBaseCLP: Number(pensionBase) || 0,
      }),
    [
      tramoRsh,
      edad,
      integrantesHogar,
      cantidadCargas,
      cuentaLuzAlDia,
      tieneElectrodependiente,
      recibeSufOAf,
      enSsyoo,
      empleoFormal,
      esMujer,
      ingresoMensualBruto,
      pensionBase,
    ],
  );

  const edadNumero = Number(edad) || 0;

  return (
    <section
      aria-labelledby="titulo-simulador-hub"
      className="space-y-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-slate-900 sm:p-6"
    >
      <div className="space-y-1">
        <h2 id="titulo-simulador-hub" className="text-xl font-bold text-slate-900 sm:text-2xl">
          Evalúa tu perfil de bonos y subsidios 2027
        </h2>
        <p className="text-sm text-slate-700">
          Cruza tu tramo RSH, edad, cargas familiares y situación laboral para ordenar los beneficios
          estatales 2027 según prioridad y calendario.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="space-y-1.5">
          <label htmlFor="hub-rsh" className="block text-sm font-medium text-slate-900">
            Tramo Registro Social de Hogares (RSH)
          </label>
          <select
            id="hub-rsh"
            className={claseInput}
            value={tramoRsh}
            onChange={(e) => setTramoRsh(Number(e.target.value) as TramoRshValido)}
          >
            {TRAMOS_RSH.map((t) => (
              <option key={t} value={t}>
                Hasta {t}%
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="hub-edad" className="block text-sm font-medium text-slate-900">
            Edad del titular (años)
          </label>
          <input
            id="hub-edad"
            type="number"
            min={18}
            max={110}
            className={claseInput}
            value={edad}
            onChange={(e) => setEdad(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="hub-integrantes" className="block text-sm font-medium text-slate-900">
            Integrantes en tu Cartola Hogar
          </label>
          <input
            id="hub-integrantes"
            type="number"
            min={1}
            max={20}
            className={claseInput}
            value={integrantesHogar}
            onChange={(e) => setIntegrantesHogar(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="hub-cargas" className="block text-sm font-medium text-slate-900">
            Cargas familiares o hijos a cargo
          </label>
          <input
            id="hub-cargas"
            type="number"
            min={0}
            max={15}
            className={claseInput}
            value={cantidadCargas}
            onChange={(e) => setCantidadCargas(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="hub-ingreso" className="block text-sm font-medium text-slate-900">
            Ingreso mensual bruto aproximado (CLP)
          </label>
          <input
            id="hub-ingreso"
            type="number"
            min={0}
            step={10000}
            className={claseInput}
            value={ingresoMensualBruto}
            onChange={(e) => setIngresoMensualBruto(e.target.value)}
          />
        </div>

        {edadNumero >= 60 && (
          <div className="space-y-1.5">
            <label htmlFor="hub-pension" className="block text-sm font-medium text-slate-900">
              Pensión base autofinanciada mensual (CLP)
            </label>
            <input
              id="hub-pension"
              type="number"
              min={0}
              step={10000}
              className={claseInput}
              value={pensionBase}
              onChange={(e) => setPensionBase(e.target.value)}
            />
          </div>
        )}
      </div>

      <fieldset className="rounded-xl border border-slate-200 bg-white p-4">
        <legend className="px-1 text-sm font-semibold text-slate-900">
          Condiciones del hogar y previsión
        </legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-slate-900">
            <input
              type="checkbox"
              className={claseCheck}
              checked={cuentaLuzAlDia}
              onChange={(e) => setCuentaLuzAlDia(e.target.checked)}
            />
            Cuenta de luz al día o con convenio de pago vigente
          </label>
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-slate-900">
            <input
              type="checkbox"
              className={claseCheck}
              checked={tieneElectrodependiente}
              onChange={(e) => setTieneElectrodependiente(e.target.checked)}
            />
            Hogar con paciente electrodependiente inscrito
          </label>
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-slate-900">
            <input
              type="checkbox"
              className={claseCheck}
              checked={recibeSufOAf}
              onChange={(e) => setRecibeSufOAf(e.target.checked)}
            />
            Acredita SUF o Asignación Familiar al 31-12-2026
          </label>
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-slate-900">
            <input
              type="checkbox"
              className={claseCheck}
              checked={enSsyoo}
              onChange={(e) => setEnSsyoo(e.target.checked)}
            />
            Pertenece a Seguridades y Oportunidades / Chile Solidario
          </label>
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-slate-900">
            <input
              type="checkbox"
              className={claseCheck}
              checked={empleoFormal}
              onChange={(e) => setEmpleoFormal(e.target.checked)}
            />
            Tiene contrato laboral formal con cotizaciones
          </label>
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-slate-900">
            <input
              type="checkbox"
              className={claseCheck}
              checked={esMujer}
              onChange={(e) => setEsMujer(e.target.checked)}
            />
            Titular mujer (referencia para SUE y reliquidación BTM)
          </label>
        </div>
      </fieldset>

      <div aria-live="polite" className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4">
          <div>
            <p className="text-sm font-medium text-blue-950">Beneficios priorizados para tu perfil</p>
            <p className="text-2xl font-bold text-blue-950">
              {resultado.cantidadCompatibles} programa(s) compatibles o por revisar
            </p>
          </div>
          <BotonCopiar texto={resultado.textoResumenWhatsapp} />
        </div>

        <ul className="grid gap-3 md:grid-cols-2">
          {resultado.beneficiosPriorizados.map((item) => {
            const badgeClase =
              item.estado === 'alta_probabilidad'
                ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                : item.estado === 'revisar_condiciones'
                  ? 'border-amber-300 bg-amber-50 text-amber-900'
                  : 'border-slate-300 bg-slate-100 text-slate-800';
            const badgeTexto =
              item.estado === 'alta_probabilidad'
                ? 'Alta probabilidad'
                : item.estado === 'revisar_condiciones'
                  ? 'Revisar condiciones'
                  : 'No aplica con estos datos';

            return (
              <li
                key={item.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="text-base font-bold text-slate-900">{item.nombre}</h3>
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeClase}`}
                    >
                      {badgeTexto}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-blue-900">{item.montoReferencia}</p>
                  <p className="text-xs font-medium text-slate-700">
                    {item.organismo} · {item.postulacion} · {item.calendario}
                  </p>
                  <p className="text-sm leading-relaxed text-slate-800">{item.motivo}</p>
                </div>
                <div>
                  <Link
                    href={item.rutaCalculaChile}
                    className="inline-flex min-h-11 items-center text-sm font-semibold text-blue-800 underline underline-offset-4 hover:text-blue-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"
                  >
                    Abrir simulador detallado
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="border-b border-slate-200 bg-slate-50 px-4 py-3 text-left font-semibold text-slate-900">
              Calendario 2027 personalizado según tu perfil
            </caption>
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-900">
                <th scope="col" className="px-4 py-2.5 font-semibold">
                  Mes
                </th>
                <th scope="col" className="px-4 py-2.5 font-semibold">
                  Hito oficial
                </th>
                <th scope="col" className="px-4 py-2.5 font-semibold">
                  Tu perfil
                </th>
              </tr>
            </thead>
            <tbody>
              {resultado.calendarioAnual.map((fila) => (
                <tr key={fila.mes} className="border-b border-slate-200 last:border-b-0">
                  <td className="whitespace-nowrap px-4 py-2.5 font-semibold text-slate-900">
                    {fila.mes}
                  </td>
                  <td className="px-4 py-2.5 text-slate-800">{fila.hito}</td>
                  <td className="whitespace-nowrap px-4 py-2.5">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                        fila.aplicaAlPerfil
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                          : 'border-slate-300 bg-slate-100 text-slate-700'
                      }`}
                    >
                      {fila.aplicaAlPerfil ? 'Revisar / Aplicar' : 'Informativo'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function SimuladorElectrico() {
  const [edadTitular, setEdadTitular] = useState('35');
  const [tramoRsh, setTramoRsh] = useState<TramoRshValido>(40);
  const [integrantesHogar, setIntegrantesHogar] = useState('3');
  const [esClienteResidencial, setEsClienteResidencial] = useState(true);
  const [cuentaAlDiaOConvenio, setCuentaAlDiaOConvenio] = useState(true);
  const [tieneElectrodependiente, setTieneElectrodependiente] = useState(false);

  const res = useMemo(
    () =>
      evaluarSubsidioElectrico2027({
        edadTitular: Number(edadTitular) || 0,
        esClienteResidencial,
        tramoRsh,
        integrantesHogar: Number(integrantesHogar) || 1,
        cuentaAlDiaOConvenio,
        tieneElectrodependiente,
      }),
    [
      edadTitular,
      esClienteResidencial,
      tramoRsh,
      integrantesHogar,
      cuentaAlDiaOConvenio,
      tieneElectrodependiente,
    ],
  );

  const textoCopiar = [
    'Subsidio Eléctrico 2027 — 6ª Convocatoria (CalculaChile)',
    `Estado: ${res.elegible ? 'Cumple requisitos principales' : 'No cumple requisitos actuales'}`,
    `Tramo hogar: ${res.tramoIntegrantes} (${res.integrantesHogar} integrante/s)`,
    `Descuento semestral oficial: ${formatCLP(res.elegible ? res.montoSemestralCLP : res.montoPotencialTramoCLP)} (ref. 6 cuotas: ${formatCLP(res.elegible ? res.cuotaMensualReferencialCLP : Math.round(res.montoPotencialTramoCLP / 6))})`,
    `Plazo postulación: ${res.plazoPostulacion.texto} en subsidioelectrico.cl`,
    `Aplicación en cuentas: ${res.aplicacionBoletas}`,
    ...(res.razonesRechazo.length > 0 ? [`Observaciones: ${res.razonesRechazo.join(' | ')}`] : []),
  ].join('\n');

  return (
    <section
      aria-labelledby="titulo-sim-electrico"
      className="space-y-6 rounded-2xl border border-blue-200 bg-blue-50/60 p-4 text-slate-900 sm:p-6"
    >
      <div className="space-y-1">
        <h2 id="titulo-sim-electrico" className="text-xl font-bold text-slate-900 sm:text-2xl">
          Evaluador 6ª Convocatoria Subsidio Eléctrico 2027
        </h2>
        <p className="text-sm text-slate-700">
          Postulaciones abiertas del {SUBSIDIO_ELECTRICO_6A_2027.plazoTexto}. Resultados y descuento
          en boletas desde marzo de 2027.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <label htmlFor="elec-edad" className="block text-sm font-medium text-slate-900">
            Edad del titular (años)
          </label>
          <input
            id="elec-edad"
            type="number"
            min={0}
            max={120}
            className={claseInput}
            value={edadTitular}
            onChange={(e) => setEdadTitular(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="elec-rsh" className="block text-sm font-medium text-slate-900">
            Tramo RSH actual
          </label>
          <select
            id="elec-rsh"
            className={claseInput}
            value={tramoRsh}
            onChange={(e) => setTramoRsh(Number(e.target.value) as TramoRshValido)}
          >
            {TRAMOS_RSH.map((t) => (
              <option key={t} value={t}>
                Hasta {t}%
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="elec-integrantes" className="block text-sm font-medium text-slate-900">
            Integrantes del hogar
          </label>
          <input
            id="elec-integrantes"
            type="number"
            min={1}
            max={20}
            className={claseInput}
            value={integrantesHogar}
            onChange={(e) => setIntegrantesHogar(e.target.value)}
          />
        </div>
      </div>

      <fieldset className="rounded-xl border border-slate-200 bg-white p-4">
        <legend className="px-1 text-sm font-semibold text-slate-900">
          Condiciones del suministro eléctrico
        </legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-slate-900">
            <input
              type="checkbox"
              className={claseCheck}
              checked={esClienteResidencial}
              onChange={(e) => setEsClienteResidencial(e.target.checked)}
            />
            Cliente residencial regulado
          </label>
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-slate-900">
            <input
              type="checkbox"
              className={claseCheck}
              checked={cuentaAlDiaOConvenio}
              onChange={(e) => setCuentaAlDiaOConvenio(e.target.checked)}
            />
            Cuenta al día o convenio vigente
          </label>
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-slate-900">
            <input
              type="checkbox"
              className={claseCheck}
              checked={tieneElectrodependiente}
              onChange={(e) => setTieneElectrodependiente(e.target.checked)}
            />
            Paciente electrodependiente inscrito
          </label>
        </div>
      </fieldset>

      <div aria-live="polite" className="space-y-4">
        <div
          className={`rounded-xl border p-4 ${
            res.elegible
              ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
              : 'border-amber-300 bg-amber-50 text-amber-950'
          }`}
        >
          <p className="text-sm font-semibold">
            {res.elegible
              ? 'Cumples los requisitos principales para postular a la 6ª convocatoria'
              : 'Con los datos ingresados existen requisitos pendientes'}
          </p>
          <dl className="mt-3 grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg bg-white p-3 text-slate-900">
              <dt className="text-xs font-medium text-slate-700">
                Descuento semestral oficial ({res.tramoIntegrantes})
              </dt>
              <dd className="text-2xl font-bold text-slate-900">
                {formatCLP(res.elegible ? res.montoSemestralCLP : res.montoPotencialTramoCLP)}
              </dd>
            </div>
            <div className="rounded-lg bg-white p-3 text-slate-900">
              <dt className="text-xs font-medium text-slate-700">Referencia en 6 cuotas mensuales</dt>
              <dd className="text-xl font-bold text-slate-900">
                {formatCLP(
                  res.elegible
                    ? res.cuotaMensualReferencialCLP
                    : Math.round(res.montoPotencialTramoCLP / 6),
                )}
              </dd>
            </div>
            <div className="rounded-lg bg-white p-3 text-slate-900">
              <dt className="text-xs font-medium text-slate-700">Plazo de postulación</dt>
              <dd className="text-base font-bold text-slate-900">{res.plazoPostulacion.texto}</dd>
            </div>
          </dl>
        </div>

        {res.razonesRechazo.length > 0 && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-950">
            <p className="font-semibold">Qué debes resolver para acceder:</p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {res.razonesRechazo.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
        )}

        {res.advertencias.length > 0 && (
          <ul className="space-y-1.5 rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-800">
            {res.advertencias.map((adv) => (
              <li key={adv}>{adv}</li>
            ))}
          </ul>
        )}

        <BotonCopiar texto={textoCopiar} />
      </div>
    </section>
  );
}

function SimuladorBonoMarzo() {
  const [tipoCausante, setTipoCausante] =
    useState<TipoCausanteBonoMarzo2027>('asignacion_familiar_empleador');
  const [cantidadCargas, setCantidadCargas] = useState('2');
  const [esMadreSuf, setEsMadreSuf] = useState(false);
  const [ipcReferencial, setIpcReferencial] = useState('0');

  const res = useMemo(
    () =>
      simularBonoMarzo2027({
        tipoCausante,
        cantidadCargas: Number(cantidadCargas) || 0,
        esMadreSufConHijosMenores: esMadreSuf,
        variacionIpcReferencialPct: parseDecimalCL(ipcReferencial),
      }),
    [tipoCausante, cantidadCargas, esMadreSuf, ipcReferencial],
  );

  const textoCopiar = [
    'Aporte Familiar Permanente 2027 — Ex Bono Marzo (CalculaChile)',
    `Estado: ${res.elegible ? 'Con derecho estimado' : 'Sin causantes acreditados'}`,
    `Modalidad: ${res.modalidadPago === 'por_carga' ? 'Por carga acreditada' : res.modalidadPago === 'por_familia' ? 'Por grupo familiar' : 'No aplica'} (${res.numeroAportes} aporte/s)`,
    `Total base 2026 verificada ($66.834 c/u): ${formatCLP(res.totalBase2026CLP)}`,
    ...(res.esEstimacionReferencial
      ? [
          `Escenario referencial con +${formatPctCL(res.variacionIpcAplicadaPct)}% IPC: ${formatCLP(res.totalEstimado2027CLP)} (${formatCLP(res.montoUnitarioEstimado2027CLP)} c/u — NO oficial)`,
        ]
      : []),
    `Nómina probable: ${res.nominaProbable ? `Nómina ${res.nominaProbable} (${res.ventanaNomina})` : 'Sin nómina'}`,
    'El monto oficial 2027 se publica en febrero 2027 tras el reajuste IPC (SUSESO/IPS).',
  ].join('\n');

  return (
    <section
      aria-labelledby="titulo-sim-marzo"
      className="space-y-6 rounded-2xl border border-blue-200 bg-blue-50/60 p-4 text-slate-900 sm:p-6"
    >
      <div className="space-y-1">
        <h2 id="titulo-sim-marzo" className="text-xl font-bold text-slate-900 sm:text-2xl">
          Simulador Bono Marzo 2027 (Aporte Familiar Permanente)
        </h2>
        <p className="text-sm text-slate-700">
          Base 2026 verificada: {formatCLP(BONO_MARZO_2027_BASE.montoBase2026CLP)} por carga o
          familia. El valor definitivo 2027 se reajusta el 1 de febrero de 2027 por IPC 2026.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="marzo-causante" className="block text-sm font-medium text-slate-900">
            Tipo de causante vigente al 31-12-2026
          </label>
          <select
            id="marzo-causante"
            className={claseInput}
            value={tipoCausante}
            onChange={(e) => setTipoCausante(e.target.value as TipoCausanteBonoMarzo2027)}
          >
            <option value="suf">Subsidio Familiar (SUF) o Maternal — pago por carga</option>
            <option value="asignacion_familiar_ips">
              Pensionado IPS con Asignación Familiar — pago por carga
            </option>
            <option value="asignacion_familiar_empleador">
              Trabajador / AFP / Caja con Asignación Familiar — pago por carga
            </option>
            <option value="ssyoo_chile_solidario">
              Seguridades y Oportunidades / Chile Solidario — pago por familia
            </option>
            <option value="ninguno">Ninguno de los anteriores</option>
          </select>
        </div>

        {tipoCausante !== 'ssyoo_chile_solidario' && tipoCausante !== 'ninguno' && (
          <div className="space-y-1.5">
            <label htmlFor="marzo-cargas" className="block text-sm font-medium text-slate-900">
              Cargas acreditadas con pago al 31-12-2026
            </label>
            <input
              id="marzo-cargas"
              type="number"
              min={0}
              max={15}
              className={claseInput}
              value={cantidadCargas}
              onChange={(e) => setCantidadCargas(e.target.value)}
            />
          </div>
        )}

        <div className="space-y-1.5">
          <label htmlFor="marzo-ipc" className="block text-sm font-medium text-slate-900">
            Variación IPC 2026 referencial (%) — opcional, no oficial
          </label>
          <input
            id="marzo-ipc"
            type="number"
            min={0}
            max={15}
            step={0.1}
            className={claseInput}
            value={ipcReferencial}
            onChange={(e) => setIpcReferencial(e.target.value)}
          />
        </div>

        {tipoCausante === 'suf' && (
          <div className="flex items-end">
            <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-slate-900">
              <input
                type="checkbox"
                className={claseCheck}
                checked={esMadreSuf}
                onChange={(e) => setEsMadreSuf(e.target.checked)}
              />
              Madre SUF con hijos menores de 18 viviendo con ella (+1 aporte propio)
            </label>
          </div>
        )}
      </div>

      <div aria-live="polite" className="space-y-4">
        <dl className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <dt className="text-xs font-medium text-slate-700">
              Total base verificada 2026 ({res.numeroAportes} aporte/s)
            </dt>
            <dd className="mt-1 text-2xl font-bold text-slate-900">
              {formatCLP(res.totalBase2026CLP)}
            </dd>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <dt className="text-xs font-medium text-slate-700">
              {res.esEstimacionReferencial
                ? `Escenario referencial (+${formatPctCL(res.variacionIpcAplicadaPct)}% IPC)`
                : 'Reajuste IPC 2027 (pendiente decreto)'}
            </dt>
            <dd className="mt-1 text-2xl font-bold text-blue-900">
              {res.esEstimacionReferencial
                ? formatCLP(res.totalEstimado2027CLP)
                : 'Se publica feb 2027'}
            </dd>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <dt className="text-xs font-medium text-slate-700">Nómina probable de pago</dt>
            <dd className="mt-1 text-base font-bold text-slate-900">
              {res.nominaProbable ? `Nómina ${res.nominaProbable} · ${res.ventanaNomina}` : 'No aplica'}
            </dd>
          </div>
        </dl>

        <p className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-800">
          <strong>Detalle de nómina:</strong> {res.detalleNomina} Plazo de cobro presencial:{' '}
          {res.plazoCobroMeses} meses desde la emisión del pago.
        </p>

        {res.razonesNoAplica.length > 0 && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
            {res.razonesNoAplica.join(' ')}
          </div>
        )}

        <p className="text-xs leading-relaxed text-slate-700">{res.avisoOficial}</p>

        <BotonCopiar texto={textoCopiar} />
      </div>
    </section>
  );
}

const ETIQUETA_ESTADO_PGU: Record<EstadoPgu2027, string> = {
  completa: 'PGU completa',
  proporcional: 'PGU proporcional',
  excluida_pension: 'Excluida por tope de pensión',
  excluida_edad: 'Excluida por edad (< 65 años)',
  excluida_focalizacion: 'Excluida (10% más rico)',
  excluida_residencia: 'Excluida por residencia',
};

function SimuladorPgu() {
  const [edad, setEdad] = useState('68');
  const [pensionBase, setPensionBase] = useState('300000');
  const [etapa, setEtapa] = useState<EtapaPgu2027>('desde_sep_2027');
  const [enDiezMasRico, setEnDiezMasRico] = useState(false);
  const [cumpleResidencia, setCumpleResidencia] = useState(true);
  const [ipcReferencial, setIpcReferencial] = useState('0');

  const res = useMemo(
    () =>
      simularPgu2027({
        edad: Number(edad) || 0,
        pensionBaseAutofinanciadaCLP: Number(pensionBase) || 0,
        enDiezPorCientoMasRico: enDiezMasRico,
        cumpleResidenciaChile: cumpleResidencia,
        etapa,
        variacionIpcFeb2027Pct: parseDecimalCL(ipcReferencial),
      }),
    [edad, pensionBase, enDiezMasRico, cumpleResidencia, etapa, ipcReferencial],
  );

  const proy = res.escenarioIpcFeb2027;
  const etiquetaProyeccionEtapa =
    res.etapa === 'desde_sep_2027'
      ? 'Proyección desde sep 2027 (con IPC feb 2027)'
      : 'Proyección feb–ago 2027 (con IPC feb 2027)';
  const mostrarTramoFebAgo65a74 =
    res.esEstimacionReferencial &&
    res.etapa === 'desde_sep_2027' &&
    res.edad >= 65 &&
    res.edad < 75 &&
    proy.elegible;

  const textoCopiar = [
    'Simulación PGU 2027 — Ley 21.419 y Reforma Ley 21.735 (CalculaChile)',
    `Edad: ${res.edad} años · Etapa: ${res.etapa === 'desde_sep_2027' ? 'Desde septiembre 2027 (tope 65+)' : 'Antes de septiembre 2027 (tope 75+)'}`,
    `Estado base feb 2026: ${ETIQUETA_ESTADO_PGU[res.estado]}`,
    `PGU mensual (base feb 2026): ${formatCLP(res.montoMensualBaseFeb2026CLP)}`,
    `Pensión total estimada (base feb 2026): ${formatCLP(res.pensionTotalBaseFeb2026CLP)}`,
    ...(res.diferenciaPorHitoSep2027CLP > 0
      ? [`Incremento por hito septiembre 2027 (65–74 años): +${formatCLP(res.diferenciaPorHitoSep2027CLP)}/mes base 2026`]
      : []),
    ...(res.esEstimacionReferencial
      ? [
          `${etiquetaProyeccionEtapa} (+${formatPctCL(res.variacionIpcAplicadaPct)}% ref., NO oficial): ${ETIQUETA_ESTADO_PGU[proy.estado]} | PGU ${formatCLP(proy.montoMensualCLP)}/mes | Pensión total ${formatCLP(proy.pensionTotalCLP)}`,
          ...(mostrarTramoFebAgo65a74
            ? [
                `Tramo feb–ago 2027 (65–74 años, antes del aumento de sep; supone edad ingresada ≥ 65 años ya cumplida al inicio de febrero; si cumple 65 durante 2027, el beneficio aplica solo desde que los cumple): PGU ${formatCLP(proy.montoMensualFebAgo2027CLP)}/mes | Pensión total ${formatCLP(proy.pensionTotalFebAgo2027CLP)}`,
              ]
            : []),
          `Umbrales proyectados feb 2027 (Ley 21.419): pensión inferior ${formatCLP(proy.pensionInferiorCLP)} · pensión superior ${formatCLP(proy.pensionSuperiorCLP)}`,
          ...(proy.diferenciaPorHitoSep2027CLP > 0
            ? [
                `Incremento proyectado hito septiembre 2027 (65–74 años): +${formatCLP(proy.diferenciaPorHitoSep2027CLP)}/mes`,
              ]
            : []),
        ]
      : []),
  ].join('\n');

  return (
    <section
      aria-labelledby="titulo-sim-pgu"
      className="space-y-6 rounded-2xl border border-blue-200 bg-blue-50/60 p-4 text-slate-900 sm:p-6"
    >
      <div className="space-y-1">
        <h2 id="titulo-sim-pgu" className="text-xl font-bold text-slate-900 sm:text-2xl">
          Simulador PGU 2027 y aumento de septiembre 2027 (65+ años)
        </h2>
        <p className="text-sm text-slate-700">
          Base oficial de febrero 2026 ({formatCLP(PGU_2027_REF.montoBaseFeb2026CLP)} general y{' '}
          {formatCLP(PGU_2027_REF.montoMaximoFeb2026CLP)} monto máximo; tramos{' '}
          {formatCLP(PGU_2027_REF.pensionInferiorFeb2026CLP)} a{' '}
          {formatCLP(PGU_2027_REF.pensionSuperiorFeb2026CLP)}). El reajuste IPC del 1 de febrero de
          2027 actualiza tanto el monto como los umbrales de pensión (Ley 21.419).
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="pgu-edad" className="block text-sm font-medium text-slate-900">
            Edad (años cumplidos)
          </label>
          <input
            id="pgu-edad"
            type="number"
            min={50}
            max={115}
            className={claseInput}
            value={edad}
            onChange={(e) => setEdad(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="pgu-pension" className="block text-sm font-medium text-slate-900">
            Pensión base autofinanciada mensual (CLP)
          </label>
          <input
            id="pgu-pension"
            type="number"
            min={0}
            step={10000}
            className={claseInput}
            value={pensionBase}
            onChange={(e) => setPensionBase(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="pgu-etapa" className="block text-sm font-medium text-slate-900">
            Etapa del calendario 2027 (Ley 21.735)
          </label>
          <select
            id="pgu-etapa"
            className={claseInput}
            value={etapa}
            onChange={(e) => setEtapa(e.target.value as EtapaPgu2027)}
          >
            <option value="desde_sep_2027">Desde septiembre 2027 (monto máximo para 65+ años)</option>
            <option value="antes_sep_2027">Enero a agosto 2027 (monto máximo para 75+ años)</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="pgu-ipc" className="block text-sm font-medium text-slate-900">
            Reajuste IPC febrero 2027 referencial (%) — opcional
          </label>
          <input
            id="pgu-ipc"
            type="number"
            min={0}
            max={15}
            step={0.1}
            aria-describedby="pgu-ipc-ayuda"
            className={claseInput}
            value={ipcReferencial}
            onChange={(e) => setIpcReferencial(e.target.value)}
          />
          <p id="pgu-ipc-ayuda" className="text-xs text-slate-700">
            Reajusta el monto PGU y los umbrales de pensión inferior y superior, re-evaluando
            elegibilidad y proporción desde febrero 2027.
          </p>
        </div>
      </div>

      <fieldset className="rounded-xl border border-slate-200 bg-white p-4">
        <legend className="px-1 text-sm font-semibold text-slate-900">
          Requisitos de residencia y focalización
        </legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-slate-900">
            <input
              type="checkbox"
              className={claseCheck}
              checked={cumpleResidencia}
              onChange={(e) => setCumpleResidencia(e.target.checked)}
            />
            Cumplo residencia en Chile (20 años desde los 20 y 4 de los últimos 5)
          </label>
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-slate-900">
            <input
              type="checkbox"
              className={claseCheck}
              checked={enDiezMasRico}
              onChange={(e) => setEnDiezMasRico(e.target.checked)}
            />
            Integro un hogar del 10% más rico de la población
          </label>
        </div>
      </fieldset>

      <div aria-live="polite" className="space-y-4">
        <dl className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <dt className="text-xs font-medium text-slate-700">PGU mensual (pesos base feb 2026)</dt>
            <dd className="mt-1 text-2xl font-bold text-slate-900">
              {formatCLP(res.montoMensualBaseFeb2026CLP)}
            </dd>
            <p className="mt-1 text-xs text-slate-600">{ETIQUETA_ESTADO_PGU[res.estado]}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <dt className="text-xs font-medium text-slate-700">Pensión total estimada (base 2026)</dt>
            <dd className="mt-1 text-2xl font-bold text-blue-900">
              {formatCLP(res.pensionTotalBaseFeb2026CLP)}
            </dd>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <dt className="text-xs font-medium text-slate-700">
              {res.esEstimacionReferencial
                ? `${etiquetaProyeccionEtapa} (+${formatPctCL(res.variacionIpcAplicadaPct)}% ref.)`
                : 'Salto extra en septiembre 2027'}
            </dt>
            <dd className="mt-1 text-2xl font-bold text-emerald-900">
              {res.esEstimacionReferencial
                ? formatCLP(res.montoMensualConIpcReferencialCLP)
                : res.diferenciaPorHitoSep2027CLP > 0
                  ? `+${formatCLP(res.diferenciaPorHitoSep2027CLP)}/mes`
                  : res.elegible
                    ? 'Ya en tope'
                    : 'No aplica'}
            </dd>
            {res.esEstimacionReferencial && (
              <p className="mt-1 text-xs text-slate-600">
                Total: {formatCLP(res.pensionTotalConIpcReferencialCLP)} ·{' '}
                {ETIQUETA_ESTADO_PGU[proy.estado]}
              </p>
            )}
            {mostrarTramoFebAgo65a74 && (
              <p className="mt-1 text-xs font-medium text-emerald-800">
                Feb–ago 2027 (65–74 años): {formatCLP(proy.montoMensualFebAgo2027CLP)}/mes → desde
                sep 2027: {formatCLP(proy.montoMensualCLP)}/mes. Referencia supone edad ingresada
                (≥ 65 años) ya cumplida al inicio de febrero; si cumples 65 durante 2027, el
                beneficio aplica solo desde que los cumples.
              </p>
            )}
          </div>
        </dl>

        {res.esEstimacionReferencial && proy.ingresaPorReajusteUmbrales && (
          <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-950">
            <p className="font-semibold">
              Ingresa al beneficio con los umbrales reajustados de febrero 2027:
            </p>
            <p className="mt-1">
              Con los topes vigentes de febrero 2026 tu pensión base supera el límite superior (
              {formatCLP(PGU_2027_REF.pensionSuperiorFeb2026CLP)}). Sin embargo, con un reajuste IPC
              referencial de +{formatPctCL(res.variacionIpcAplicadaPct)}%, el límite superior subiría
              a <strong>{formatCLP(proy.pensionSuperiorCLP)}</strong>, habilitando{' '}
              <strong>{ETIQUETA_ESTADO_PGU[proy.estado]}</strong> estimada de{' '}
              <strong>{formatCLP(proy.montoMensualCLP)}/mes</strong> (pensión total{' '}
              {formatCLP(proy.pensionTotalCLP)}).
            </p>
          </div>
        )}

        {res.esEstimacionReferencial && (
          <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm">
            <h3 className="font-bold text-slate-900">
              Umbrales y tramo proyectados desde febrero 2027 (+
              {formatPctCL(res.variacionIpcAplicadaPct)}% IPC referencial, Ley 21.419)
            </h3>
            <dl className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <dt className="text-xs text-slate-600">Pensión Base Inferior proy.</dt>
                <dd className="font-semibold text-slate-900">
                  {formatCLP(proy.pensionInferiorCLP)}
                </dd>
                <p className="text-xs text-slate-500">
                  Base 2026: {formatCLP(PGU_2027_REF.pensionInferiorFeb2026CLP)}
                </p>
              </div>
              <div>
                <dt className="text-xs text-slate-600">Pensión Base Superior proy.</dt>
                <dd className="font-semibold text-slate-900">
                  {formatCLP(proy.pensionSuperiorCLP)}
                </dd>
                <p className="text-xs text-slate-500">
                  Base 2026: {formatCLP(PGU_2027_REF.pensionSuperiorFeb2026CLP)}
                </p>
              </div>
              <div>
                <dt className="text-xs text-slate-600">
                  Tope PGU proyectado ({res.etapa === 'desde_sep_2027' ? 'desde sep 2027' : 'feb–ago 2027'})
                </dt>
                <dd className="font-semibold text-slate-900">
                  {formatCLP(proy.topePguAplicadoCLP)}
                </dd>
                {proy.diferenciaPorHitoSep2027CLP > 0 && (
                  <p className="text-xs text-emerald-800">
                    Salto sep 2027: +{formatCLP(proy.diferenciaPorHitoSep2027CLP)}/mes
                  </p>
                )}
              </div>
              <div>
                <dt className="text-xs text-slate-600">Tramo proyectado feb 2027</dt>
                <dd className="font-semibold text-slate-900">{ETIQUETA_ESTADO_PGU[proy.estado]}</dd>
              </div>
            </dl>
          </div>
        )}

        {res.razonesExclusion.length > 0 && (
          <div
            className={
              proy.ingresaPorReajusteUmbrales
                ? 'rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950'
                : 'rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-950'
            }
          >
            <p className="font-semibold">
              {proy.ingresaPorReajusteUmbrales
                ? 'Motivo de exclusión con los umbrales vigentes de febrero 2026:'
                : 'Motivos de exclusión detectados:'}
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {res.razonesExclusion.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
        )}

        <p className="text-xs leading-relaxed text-slate-700">{res.avisoOficial}</p>

        <BotonCopiar texto={textoCopiar} />
      </div>
    </section>
  );
}

export function SimuladorBonos2027({ modo }: { modo: ModoSimuladorBonos2027 }) {
  if (modo === 'electrico') return <SimuladorElectrico />;
  if (modo === 'marzo') return <SimuladorBonoMarzo />;
  if (modo === 'pgu') return <SimuladorPgu />;
  return <SimuladorHub />;
}
