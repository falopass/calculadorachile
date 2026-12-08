'use client';

import { useId, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  BECAS_ESTADO_2027,
  getBecaBySlug,
  normalizarTextoBeca,
  type OrganismoBeca,
} from '@/data/becas-estado-2027';
import {
  CONSTANTES_BECAS_2027,
  calcularBecaAnid2027,
  calcularBrechaArancelBeca,
  calcularEquivalenciaBprUtm,
  evaluarBecasEstado2027,
  formatearResumenBecas2027,
  type EstadoCalificacionBeca,
  type NivelEducacionalBecas,
  type TramoRshBecas,
} from '@/lib/becas/simulador-becas';
import { formatCLP } from '@/lib/formatters';
import { UTM } from '@/lib/values/constants';
import { Campo, claseCampo } from '@/app/tramites/_components/formulario';
import { claseEnlace } from '@/app/tramites/_components/pagina';

const ORGANISMOS: readonly ('Todos' | OrganismoBeca)[] = [
  'Todos',
  'JUNAEB',
  'Mineduc / FUAS',
  'ANID',
  'Créditos',
];

const ESTILO_ESTADO: Readonly<
  Record<EstadoCalificacionBeca, { etiqueta: string; badge: string; borde: string }>
> = {
  califica: {
    etiqueta: 'Califica',
    badge: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    borde: 'border-emerald-200',
  },
  revisar: {
    etiqueta: 'Revisar bases',
    badge: 'bg-amber-100 text-amber-900 border-amber-300',
    borde: 'border-amber-200',
  },
  no_califica: {
    etiqueta: 'No califica',
    badge: 'bg-slate-100 text-slate-800 border-slate-300',
    borde: 'border-slate-200',
  },
};

const NIVELES_OPCIONES: readonly { valor: NivelEducacionalBecas; texto: string }[] = [
  { valor: 'basica', texto: 'Educación Básica (1° a 8° básico)' },
  { valor: 'media', texto: 'Enseñanza Media (1° a 4° medio)' },
  { valor: 'pregrado_universidad', texto: 'Pregrado — Universidad' },
  { valor: 'pregrado_ip_cft', texto: 'Pregrado — Instituto Profesional (IP) o CFT' },
  { valor: 'magister', texto: 'Postgrado — Magíster en Chile (ANID)' },
  { valor: 'doctorado', texto: 'Postgrado — Doctorado en Chile (ANID)' },
];

const TRAMOS_RSH: readonly TramoRshBecas[] = [40, 50, 60, 70, 80, 90, 100];

function parseDecimalCL(texto: string): number {
  const limpio = texto.trim().replace(/\s+/g, '');
  if (!limpio) return Number.NaN;
  return Number(limpio.replace(',', '.'));
}

function parseEnteroCL(texto: string): number {
  const limpio = texto.trim().replace(/[$\s]/g, '');
  if (!limpio) return Number.NaN;
  const normalizado = /^-?\d{1,3}(\.\d{3})+$/.test(limpio)
    ? limpio.replaceAll('.', '')
    : limpio.replace(',', '.');
  return Number(normalizado);
}

function formatearDecimalCL(valor: number): string {
  return String(valor).replace('.', ',');
}

// ============================================
// 1. Calculadora ANID Magíster y Doctorado 2027 (reutilizable en hub y fichas)
// ============================================
export function CalculadoraAnidIndividual({
  tipoInicial = 'magister',
  bloquearTipo = false,
}: {
  tipoInicial?: 'magister' | 'doctorado';
  bloquearTipo?: boolean;
}) {
  const idBase = useId();
  const [tipo, setTipo] = useState<'magister' | 'doctorado'>(tipoInicial);
  const [anosTexto, setAnosTexto] = useState<string>(tipoInicial === 'magister' ? '2' : '4');
  const [hijosTexto, setHijosTexto] = useState<string>('0');
  const [arancelTexto, setArancelTexto] = useState<string>(
    tipoInicial === 'magister' ? '2800000' : '4200000',
  );
  const [manutencionVigenteTexto, setManutencionVigenteTexto] = useState<string>('');
  const [reajusteIpcTexto, setReajusteIpcTexto] = useState<string>('0');
  const [incluyeGastosOp, setIncluyeGastosOp] = useState<boolean>(tipoInicial === 'doctorado');
  const [anosGastosOp, setAnosGastosOp] = useState<1 | 2>(2);
  const [copiado, setCopiado] = useState<string>('');

  const handleCambioTipo = (nuevoTipo: 'magister' | 'doctorado') => {
    setTipo(nuevoTipo);
    setAnosTexto(nuevoTipo === 'magister' ? '2' : '4');
    setArancelTexto(nuevoTipo === 'magister' ? '2800000' : '4200000');
    setManutencionVigenteTexto('');
    setReajusteIpcTexto('0');
    setIncluyeGastosOp(nuevoTipo === 'doctorado');
    setCopiado('');
  };

  const baseRef =
    tipo === 'magister'
      ? CONSTANTES_BECAS_2027.anid.magister.manutencionBaseAnualClp
      : CONSTANTES_BECAS_2027.anid.doctorado.manutencionBaseAnualClp;
  const maxAnos =
    tipo === 'magister'
      ? CONSTANTES_BECAS_2027.anid.magister.maxAnos
      : CONSTANTES_BECAS_2027.anid.doctorado.maxAnos;

  const anosNumerico = parseDecimalCL(anosTexto);

  const calculo = useMemo(() => {
    const anos = parseDecimalCL(anosTexto);
    const hijos = Number(hijosTexto);
    const arancel = parseEnteroCL(arancelTexto);
    const manutencionCustom =
      manutencionVigenteTexto.trim() === '' ? undefined : parseEnteroCL(manutencionVigenteTexto);
    const ipcPct = reajusteIpcTexto.trim() === '' ? 0 : parseDecimalCL(reajusteIpcTexto);

    try {
      const data = calcularBecaAnid2027({
        tipo,
        anosDuracion: anos,
        numeroHijosMenores18: hijos,
        arancelAnualPrograma: arancel,
        manutencionAnualVigente: manutencionCustom,
        reajusteIpcPct: ipcPct,
        incluyeGastosOperacionales: tipo === 'doctorado' && incluyeGastosOp,
        anosGastosOperacionales: anosGastosOp,
      });
      return { error: '', data };
    } catch (err) {
      return {
        error: err instanceof Error ? err.message : 'Revisa los valores ingresados.',
        data: null,
      };
    }
  }, [
    tipo,
    anosTexto,
    hijosTexto,
    arancelTexto,
    manutencionVigenteTexto,
    reajusteIpcTexto,
    incluyeGastosOp,
    anosGastosOp,
  ]);

  const copiarResumen = async () => {
    if (!calculo.data) return;
    try {
      await navigator.clipboard.writeText(
        formatearResumenBecas2027({ modo: 'anid', resultado: calculo.data }),
      );
      setCopiado('Resumen ANID copiado al portapapeles.');
    } catch {
      setCopiado('No pudimos acceder al portapapeles en este navegador.');
    }
  };

  return (
    <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-4 text-slate-900 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        {!bloquearTipo && (
          <div className="sm:col-span-2">
            <fieldset className="space-y-2">
              <legend className="text-sm font-medium text-slate-900">
                Programa de Beca ANID Nacional
              </legend>
              <div
                className="flex flex-wrap gap-2"
                role="group"
                aria-label="Seleccionar programa de Beca ANID Nacional"
              >
                {(['magister', 'doctorado'] as const).map((opcion) => (
                  <button
                    key={opcion}
                    type="button"
                    onClick={() => handleCambioTipo(opcion)}
                    aria-pressed={tipo === opcion}
                    className={`min-h-11 rounded-lg border px-4 py-2 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                      tipo === opcion
                        ? 'border-blue-800 bg-blue-800 text-white'
                        : 'border-slate-300 bg-white text-slate-900 hover:border-blue-600'
                    }`}
                  >
                    {opcion === 'magister'
                      ? 'Magíster Nacional (máx. 2 años)'
                      : 'Doctorado Nacional (máx. 4 años)'}
                  </button>
                ))}
              </div>
            </fieldset>
          </div>
        )}

        <Campo label={`Duración financiada (1 a ${maxAnos} años)`}>
          <input
            id={`${idBase}-anos`}
            type="text"
            inputMode="decimal"
            placeholder={tipo === 'magister' ? 'Ej. 2 o 1,5' : 'Ej. 4 o 3,5'}
            className={claseCampo}
            value={anosTexto}
            onChange={(e) => {
              setAnosTexto(e.target.value);
              setCopiado('');
            }}
          />
        </Campo>

        <Campo label="Hijos/as menores de 18 años (5% c/u)">
          <input
            id={`${idBase}-hijos`}
            type="number"
            min={0}
            max={15}
            step={1}
            className={claseCampo}
            value={hijosTexto}
            onChange={(e) => {
              setHijosTexto(e.target.value);
              setCopiado('');
            }}
          />
        </Campo>

        <Campo label="Arancel anual real del programa (CLP)">
          <input
            id={`${idBase}-arancel`}
            type="text"
            inputMode="numeric"
            className={claseCampo}
            value={arancelTexto}
            onChange={(e) => {
              setArancelTexto(e.target.value);
              setCopiado('');
            }}
          />
        </Campo>

        <Campo
          label={`Manutención anual resolución ANID (opcional; base ${formatCLP(baseRef)})`}
        >
          <input
            id={`${idBase}-manutencion`}
            type="text"
            inputMode="numeric"
            placeholder={baseRef.toLocaleString('es-CL')}
            className={claseCampo}
            value={manutencionVigenteTexto}
            onChange={(e) => {
              setManutencionVigenteTexto(e.target.value);
              setCopiado('');
            }}
          />
        </Campo>

        {manutencionVigenteTexto.trim() === '' && (
          <Campo label="O simular % reajuste IPC acumulado sobre la base">
            <input
              id={`${idBase}-ipc`}
              type="text"
              inputMode="decimal"
              placeholder="Ej. 0 o 12,5"
              className={claseCampo}
              value={reajusteIpcTexto}
              onChange={(e) => {
                setReajusteIpcTexto(e.target.value);
                setCopiado('');
              }}
            />
          </Campo>
        )}

        {tipo === 'doctorado' && (
          <div className="space-y-2 sm:col-span-2">
            <label className="flex min-h-11 items-center gap-3 text-sm font-medium text-slate-900">
              <input
                type="checkbox"
                className="h-5 w-5 shrink-0 accent-blue-700"
                checked={incluyeGastosOp}
                onChange={(e) => {
                  setIncluyeGastosOp(e.target.checked);
                  setCopiado('');
                }}
              />
              Incluir gastos operacionales de tesis (concursable, hasta $2.678.000/año)
            </label>
            {incluyeGastosOp && (
              <div className="max-w-xs">
                <Campo label="Años con gastos operacionales (1 o 2 años)">
                  <select
                    id={`${idBase}-anos-gastos`}
                    className={claseCampo}
                    value={String(anosGastosOp)}
                    onChange={(e) => setAnosGastosOp(Number(e.target.value) === 1 ? 1 : 2)}
                  >
                    <option value="1">1 año ($2.678.000)</option>
                    <option value="2" disabled={!Number.isFinite(anosNumerico) || anosNumerico < 2}>
                      2 años ($5.356.000 renovado
                      {!Number.isFinite(anosNumerico) || anosNumerico < 2
                        ? ' — requiere ≥ 2 años'
                        : ''}
                      )
                    </option>
                  </select>
                </Campo>
              </div>
            )}
          </div>
        )}
      </div>

      <div aria-live="polite" aria-atomic="true" className="mt-5 border-t border-blue-200 pt-5">
        {calculo.error && (
          <p className="rounded-lg bg-red-50 p-3 text-sm font-medium text-red-900">
            {calculo.error}
          </p>
        )}

        {calculo.data && (
          <div className="space-y-4">
            <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-xl border border-blue-200 bg-white p-3.5">
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-600">
                  Ingreso mensual total (manutención + hijos)
                </dt>
                <dd className="mt-1 text-2xl font-bold text-blue-900">
                  {formatCLP(calculo.data.ingresoMensualTotalClp)}/mes
                </dd>
                <p className="mt-1 text-xs text-slate-600">
                  Base {formatCLP(calculo.data.manutencionMensualClp)} + hijos{' '}
                  {formatCLP(calculo.data.asignacionHijosMensualTotalClp)}
                </p>
              </div>

              <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5">
                <dt className="text-xs font-medium uppercase tracking-wide text-amber-950">
                  Brecha arancel de bolsillo anual
                </dt>
                <dd className="mt-1 text-2xl font-bold text-amber-950">
                  {formatCLP(calculo.data.brechaArancelAnualBolsilloClp)}/año
                </dd>
                <p className="mt-1 text-xs text-amber-900">
                  Total programa ({formatearDecimalCL(calculo.data.anosDuracion)}{' '}
                  {calculo.data.anosDuracion === 1 ? 'año' : 'años'}):{' '}
                  <strong>{formatCLP(calculo.data.brechaArancelTotalProgramaClp)}</strong> (~
                  {formatCLP(calculo.data.brechaArancelMensualReferencialClp)}/mes)
                </p>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5">
                <dt className="text-xs font-medium uppercase tracking-wide text-emerald-950">
                  Total beneficio estatal del programa
                </dt>
                <dd className="mt-1 text-2xl font-bold text-emerald-950">
                  {formatCLP(calculo.data.totalBeneficioEstatalProgramaClp)}
                </dd>
                <p className="mt-1 text-xs text-emerald-900">
                  Anual base: {formatCLP(calculo.data.totalBeneficioEstatalAnualBaseClp)}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                <dt className="text-xs text-slate-600">Manutención anual</dt>
                <dd className="mt-1 text-lg font-semibold text-slate-900">
                  {formatCLP(calculo.data.manutencionAnualClp)}
                </dd>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                <dt className="text-xs text-slate-600">
                  Aporte ANID al arancel (tope {formatCLP(calculo.data.topeArancelAnualAnidClp)})
                </dt>
                <dd className="mt-1 text-lg font-semibold text-slate-900">
                  {formatCLP(calculo.data.aporteArancelAnualAnidClp)}/año
                </dd>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                <dt className="text-xs text-slate-600">Cobertura de salud anual</dt>
                <dd className="mt-1 text-lg font-semibold text-slate-900">
                  {formatCLP(calculo.data.coberturaSaludAnualClp)}/año
                </dd>
              </div>

              {calculo.data.gastosOperacionalesTotalClp > 0 && (
                <div className="rounded-xl border border-slate-200 bg-white p-3.5 sm:col-span-2 lg:col-span-3">
                  <dt className="text-xs text-slate-600">
                    Gastos operacionales de tesis ({calculo.data.anosGastosOperacionalesAplicados}{' '}
                    {calculo.data.anosGastosOperacionalesAplicados === 1 ? 'año' : 'años'})
                  </dt>
                  <dd className="mt-1 text-lg font-semibold text-slate-900">
                    {formatCLP(calculo.data.gastosOperacionalesTotalClp)} (
                    {formatCLP(calculo.data.gastosOperacionalesAnualClp)}/año)
                  </dd>
                </div>
              )}
            </dl>

            <ul className="space-y-1.5 text-sm text-slate-700">
              {calculo.data.notas.map((nota) => (
                <li key={nota} className="leading-relaxed">
                  • {nota}
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={copiarResumen}
                className="min-h-11 rounded-lg bg-blue-800 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"
              >
                Copiar cálculo ANID
              </button>
              {copiado && <span className="text-sm font-medium text-emerald-900">{copiado}</span>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================
// 2. Calculadora BPR en UTM y cuotas (para /becas-2027/beca-presidente-de-la-republica)
// ============================================
export function CalculadoraBprUtm() {
  const idBase = useId();
  const [utmTexto, setUtmTexto] = useState<string>(String(UTM.valor));
  const valorNum = parseEnteroCL(utmTexto);
  const eq = calcularEquivalenciaBprUtm(
    Number.isFinite(valorNum) && valorNum > 0 ? valorNum : UTM.valor,
  );

  return (
    <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-4 text-slate-900 sm:p-6">
      <div className="max-w-sm">
        <Campo label={`Valor UTM de referencia (vigente: ${formatCLP(UTM.valor)})`}>
          <input
            id={`${idBase}-utm`}
            type="text"
            inputMode="numeric"
            className={claseCampo}
            value={utmTexto}
            onChange={(e) => setUtmTexto(e.target.value)}
          />
        </Campo>
      </div>
      <dl aria-live="polite" className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <dt className="text-sm font-medium text-slate-700">Enseñanza Media (6,2 UTM/año)</dt>
          <dd className="mt-1 text-2xl font-bold text-blue-900">
            {formatCLP(eq.mediaAnualClp)}/año
          </dd>
          <p className="mt-1 text-xs text-slate-600">
            Hasta 10 cuotas mar–dic de ~{formatCLP(eq.mediaCuotaMensual10Clp)} c/u
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <dt className="text-sm font-medium text-slate-700">
            Educación Superior — solo renovación (12,4 UTM/año)
          </dt>
          <dd className="mt-1 text-2xl font-bold text-blue-900">
            {formatCLP(eq.superiorAnualClp)}/año
          </dd>
          <p className="mt-1 text-xs text-slate-600">
            Hasta 10 cuotas mar–dic de ~{formatCLP(eq.superiorCuotaMensual10Clp)} c/u
          </p>
        </div>
      </dl>
      <p className="mt-3 text-xs text-slate-700">
        Calculado con UTM de {formatCLP(eq.valorUtm)} (actualizada al {UTM.fecha_actualizacion}).
        También puedes consultar la{' '}
        <Link className={claseEnlace} href="/calculadoras/calculadora-utm-clp">
          calculadora UTM a pesos chilenos
        </Link>
        .
      </p>
    </div>
  );
}

// ============================================
// 3. Comparador Arancel Real vs Beca/FSCU (para fichas Mineduc y FSCU)
// ============================================
export function CalculadoraArancelBecaIndividual({ becaSlug }: { becaSlug: string }) {
  const idBase = useId();
  const beca = getBecaBySlug(becaSlug);
  const modalidad = beca?.modalidadArancel ?? 'arancel_referencia';
  const [arancelReal, setArancelReal] = useState<string>('4800000');
  const [arancelRef, setArancelRef] = useState<string>('3700000');
  const [matricula, setMatricula] = useState<string>('240000');
  const [montoFijo, setMontoFijo] = useState<string>(
    String(beca?.montoFijoAnualClp ?? CONSTANTES_BECAS_2027.mineduc.bjgmAnualReferencialClp),
  );
  const [pctFscu, setPctFscu] = useState<string>('100');

  const res = useMemo(() => {
    const realNum = parseEnteroCL(arancelReal);
    const refNum = parseEnteroCL(arancelRef);
    const matNum = parseEnteroCL(matricula);
    const fijoNum = parseEnteroCL(montoFijo);
    const fscuNum = parseDecimalCL(pctFscu);
    return calcularBrechaArancelBeca({
      arancelRealAnual: Number.isFinite(realNum) ? realNum : 0,
      arancelReferenciaAnual: Number.isFinite(refNum) ? refNum : 0,
      matriculaAnual: Number.isFinite(matNum) ? matNum : 0,
      modalidad,
      montoFijoAnualClp: Number.isFinite(fijoNum) ? fijoNum : 0,
      porcentajeCoberturaFscu: Number.isFinite(fscuNum) ? fscuNum : 100,
    });
  }, [arancelReal, arancelRef, matricula, modalidad, montoFijo, pctFscu]);

  return (
    <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-4 text-slate-900 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo label="Arancel real anual de la carrera (CLP)">
          <input
            id={`${idBase}-real`}
            type="text"
            inputMode="numeric"
            className={claseCampo}
            value={arancelReal}
            onChange={(e) => setArancelReal(e.target.value)}
          />
        </Campo>

        <Campo label="Matrícula anual de la institución (CLP)">
          <input
            id={`${idBase}-mat`}
            type="text"
            inputMode="numeric"
            className={claseCampo}
            value={matricula}
            onChange={(e) => setMatricula(e.target.value)}
          />
        </Campo>

        {(modalidad === 'arancel_referencia' || modalidad === 'fscu') && (
          <Campo label="Arancel de referencia Mineduc (CLP)">
            <input
              id={`${idBase}-ref`}
              type="text"
              inputMode="numeric"
              className={claseCampo}
              value={arancelRef}
              onChange={(e) => setArancelRef(e.target.value)}
            />
          </Campo>
        )}

        {modalidad === 'monto_fijo' && (
          <Campo label="Aporte anual de la beca según tramo (CLP)">
            <input
              id={`${idBase}-fijo`}
              type="text"
              inputMode="numeric"
              className={claseCampo}
              value={montoFijo}
              onChange={(e) => setMontoFijo(e.target.value)}
            />
          </Campo>
        )}

        {modalidad === 'fscu' && (
          <Campo label="% de cobertura FSCU sobre arancel de referencia (50% a 100%)">
            <input
              id={`${idBase}-fscu`}
              type="number"
              min={50}
              max={100}
              step={5}
              className={claseCampo}
              value={pctFscu}
              onChange={(e) => setPctFscu(e.target.value)}
            />
          </Campo>
        )}
      </div>

      <div aria-live="polite" className="mt-5 border-t border-blue-200 pt-4">
        <dl className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-3.5">
            <dt className="text-xs text-slate-600">Cobertura anual del beneficio</dt>
            <dd className="mt-1 text-xl font-bold text-emerald-900">
              {formatCLP(res.coberturaArancelAnualClp + res.coberturaMatriculaClp)}
            </dd>
          </div>
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5">
            <dt className="text-xs text-amber-950">Copago anual total (brecha + matrícula)</dt>
            <dd className="mt-1 text-xl font-bold text-amber-950">
              {formatCLP(res.copagoTotalAnualClp)}
            </dd>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3.5">
            <dt className="text-xs text-slate-600">Referencia en 10 cuotas mar–dic</dt>
            <dd className="mt-1 text-xl font-bold text-slate-900">
              {formatCLP(res.copagoMensual10CuotasClp)}/mes
            </dd>
          </div>
        </dl>

        <p className="mt-3 text-sm leading-relaxed text-slate-700">
          {res.nota}{' '}
          <Link className={claseEnlace} href="/educacion/arancel-referencia">
            Abrir comparador completo de arancel real y de referencia
          </Link>
          .
        </p>
      </div>
    </div>
  );
}

// ============================================
// 4. Desglose por cuotas JUNAEB (Beca Indígena y BMES)
// ============================================
export function DesgloseCuotasJunaeb({ becaSlug }: { becaSlug: string }) {
  const [nivelIndigena, setNivelIndigena] = useState<'basica' | 'media' | 'superior'>('superior');

  if (becaSlug === 'beca-mantencion-educacion-superior') {
    const anual = CONSTANTES_BECAS_2027.bmes.anualClp;
    const cuotas = CONSTANTES_BECAS_2027.bmes.cuotas;
    return (
      <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-4 text-slate-900 sm:p-6">
        <dl className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-3.5">
            <dt className="text-xs text-slate-600">Monto anual referencial BMES</dt>
            <dd className="mt-1 text-xl font-bold text-blue-900">{formatCLP(anual)}</dd>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3.5">
            <dt className="text-xs text-slate-600">Cuotas mensuales (mar–dic)</dt>
            <dd className="mt-1 text-xl font-bold text-slate-900">{cuotas} cuotas</dd>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3.5">
            <dt className="text-xs text-slate-600">Monto mensual aproximado</dt>
            <dd className="mt-1 text-xl font-bold text-slate-900">
              {formatCLP(Math.round(anual / cuotas))}/mes
            </dd>
          </div>
        </dl>
      </div>
    );
  }

  const montos = {
    basica: {
      anual: CONSTANTES_BECAS_2027.indigena.basicaAnualClp,
      cuotas: CONSTANTES_BECAS_2027.indigena.basicaCuotas,
      nota: '5° a 8° básico (o desde 1° básico para pueblos Yagán y Kawésqar). Promedio ≥ 5,0 y RSH ≤ 60% (80% Rapa Nui).',
    },
    media: {
      anual: CONSTANTES_BECAS_2027.indigena.mediaAnualClp,
      cuotas: CONSTANTES_BECAS_2027.indigena.mediaCuotas,
      nota: '1° a 4° medio. Promedio ≥ 5,0 y RSH ≤ 60% (80% Rapa Nui). Pago en 2 cuotas semestrales.',
    },
    superior: {
      anual: CONSTANTES_BECAS_2027.indigena.superiorAnualClp,
      cuotas: CONSTANTES_BECAS_2027.indigena.superiorCuotasMax,
      nota: 'Educación Superior. Promedio ≥ 4,5 (≥ 5,0 si ingresas desde Media), RSH ≤ 60% postulación (70% renovación superior, 80% Rapa Nui).',
    },
  }[nivelIndigena];

  return (
    <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-4 text-slate-900 sm:p-6">
      <div
        className="flex flex-wrap gap-2"
        role="group"
        aria-label="Seleccionar nivel educacional para Beca Indígena"
      >
        {(
          [
            ['basica', 'Educación Básica'],
            ['media', 'Enseñanza Media'],
            ['superior', 'Educación Superior'],
          ] as const
        ).map(([clave, texto]) => (
          <button
            key={clave}
            type="button"
            onClick={() => setNivelIndigena(clave)}
            aria-pressed={nivelIndigena === clave}
            className={`min-h-11 rounded-lg border px-4 py-2 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
              nivelIndigena === clave
                ? 'border-blue-800 bg-blue-800 text-white'
                : 'border-slate-300 bg-white text-slate-900 hover:border-blue-600'
            }`}
          >
            {texto}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        <dl className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-3.5">
            <dt className="text-xs text-slate-600">Monto anual referencial</dt>
            <dd className="mt-1 text-xl font-bold text-blue-900">{formatCLP(montos.anual)}</dd>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3.5">
            <dt className="text-xs text-slate-600">Modalidad de pago</dt>
            <dd className="mt-1 text-xl font-bold text-slate-900">
              {montos.cuotas === 2 ? '2 cuotas semestrales' : 'Hasta 10 cuotas'}
            </dd>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3.5">
            <dt className="text-xs text-slate-600">Cuota referencial</dt>
            <dd className="mt-1 text-xl font-bold text-slate-900">
              {formatCLP(Math.round(montos.anual / montos.cuotas))}
            </dd>
          </div>
        </dl>
        <p className="mt-3 text-sm text-slate-700">{montos.nota}</p>
      </div>
    </div>
  );
}

// ============================================
// 5. Componente Hub Completo (/becas-2027)
// ============================================
export function SimuladorBecas2027() {
  const idBase = useId();
  const [nivel, setNivel] = useState<NivelEducacionalBecas>('pregrado_universidad');
  const [tramoRsh, setTramoRsh] = useState<TramoRshBecas>(60);
  const [promedioTexto, setPromedioTexto] = useState<string>('6,0');
  const [paesTexto, setPaesTexto] = useState<string>('620');
  const [acreditaConadi, setAcreditaConadi] = useState<boolean>(false);
  const [esCruch, setEsCruch] = useState<boolean>(true);
  const [adscritaGratuidad, setAdscritaGratuidad] = useState<boolean>(true);
  const [tieneBprMedia, setTieneBprMedia] = useState<boolean>(false);
  const [postulaPedagogia, setPostulaPedagogia] = useState<boolean>(false);
  const [esZonaAislada, setEsZonaAislada] = useState<boolean>(false);
  const [esRapaNui, setEsRapaNui] = useState<boolean>(false);
  const [egresadoEmtpPractica, setEgresadoEmtpPractica] = useState<boolean>(false);
  const [esRenovanteBmes, setEsRenovanteBmes] = useState<boolean>(false);

  const [filtroEstado, setFiltroEstado] = useState<'todos' | EstadoCalificacionBeca>('todos');
  const [copiadoEval, setCopiadoEval] = useState<string>('');

  // Directorio filtrable
  const [organismoDir, setOrganismoDir] = useState<'Todos' | OrganismoBeca>('Todos');
  const [busquedaDir, setBusquedaDir] = useState<string>('');

  const esPregrado = nivel === 'pregrado_universidad' || nivel === 'pregrado_ip_cft';

  const evaluacion = useMemo(() => {
    const nota = parseDecimalCL(promedioTexto);
    const paes = parseEnteroCL(paesTexto);
    return evaluarBecasEstado2027({
      nivel,
      tramoRsh,
      promedioNotas: Number.isFinite(nota) ? Math.min(7, Math.max(1, nota)) : 1.0,
      puntajePaes: Number.isFinite(paes) && paes >= 0 ? Math.min(1000, Math.round(paes)) : 0,
      acreditaConadi,
      esCruch,
      adscritaGratuidad,
      tieneBprMedia,
      postulaPedagogia,
      esZonaAislada,
      esRapaNui,
      egresadoEmtpPractica,
      esRenovanteBmes,
    });
  }, [
    nivel,
    tramoRsh,
    promedioTexto,
    paesTexto,
    acreditaConadi,
    esCruch,
    adscritaGratuidad,
    tieneBprMedia,
    postulaPedagogia,
    esZonaAislada,
    esRapaNui,
    egresadoEmtpPractica,
    esRenovanteBmes,
  ]);

  const resultadosFiltrados = useMemo(
    () =>
      filtroEstado === 'todos'
        ? evaluacion.evaluaciones
        : evaluacion.evaluaciones.filter((item) => item.estado === filtroEstado),
    [evaluacion.evaluaciones, filtroEstado],
  );

  const directorioFiltrado = useMemo(() => {
    const q = normalizarTextoBeca(busquedaDir);
    return BECAS_ESTADO_2027.filter((beca) => {
      if (organismoDir !== 'Todos' && beca.organismo !== organismoDir) return false;
      if (!q) return true;
      const texto = normalizarTextoBeca(
        `${beca.nombre} ${beca.organismo} ${beca.resumen} ${beca.nivelTexto}`,
      );
      return texto.includes(q);
    });
  }, [organismoDir, busquedaDir]);

  const copiarEvaluacion = async () => {
    try {
      await navigator.clipboard.writeText(
        formatearResumenBecas2027({ modo: 'elegibilidad', resultado: evaluacion }),
      );
      setCopiadoEval('Resumen de elegibilidad copiado al portapapeles.');
    } catch {
      setCopiadoEval('No pudimos acceder al portapapeles en este navegador.');
    }
  };

  return (
    <div className="space-y-10">
      {/* 1. SIMULADOR INTEGRAL DE BECAS Y CRÉDITOS 2027 */}
      <section aria-labelledby="simulador-integral-titulo" className="space-y-4">
        <div className="max-w-3xl space-y-1.5">
          <h2 id="simulador-integral-titulo" className="text-2xl font-bold text-slate-900">
            Simulador integral de Becas y Créditos del Estado 2027
          </h2>
          <p className="text-sm leading-relaxed text-slate-700">
            Ingresa tu nivel educacional, tramo RSH y antecedentes académicos para revisar en qué
            becas JUNAEB, Mineduc/FUAS, ANID y créditos (FSCU/CAE) calificas, junto con el valor en
            pesos según UTM vigente ({formatCLP(evaluacion.valorUtmUsado)}).
          </p>
        </div>

        <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-4 text-slate-900 sm:p-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2">
              <Campo label="Nivel educacional 2027">
                <select
                  id={`${idBase}-nivel`}
                  className={claseCampo}
                  value={nivel}
                  onChange={(e) => {
                    setNivel(e.target.value as NivelEducacionalBecas);
                    setCopiadoEval('');
                  }}
                >
                  {NIVELES_OPCIONES.map((op) => (
                    <option key={op.valor} value={op.valor}>
                      {op.texto}
                    </option>
                  ))}
                </select>
              </Campo>
            </div>

            <Campo label="Tramo Registro Social de Hogares (RSH)">
              <select
                id={`${idBase}-rsh`}
                className={claseCampo}
                value={String(tramoRsh)}
                onChange={(e) => {
                  setTramoRsh(Number(e.target.value) as TramoRshBecas);
                  setCopiadoEval('');
                }}
              >
                {TRAMOS_RSH.map((tramo) => (
                  <option key={tramo} value={tramo}>
                    {tramo === 100 ? '91% – 100% (tramo superior)' : `Hasta ${tramo}% RSH`}
                  </option>
                ))}
              </select>
            </Campo>

            <Campo label="Promedio de notas (1,0 a 7,0)">
              <input
                id={`${idBase}-nota`}
                type="text"
                inputMode="decimal"
                placeholder="Ej. 6,0"
                className={claseCampo}
                value={promedioTexto}
                onChange={(e) => {
                  setPromedioTexto(e.target.value);
                  setCopiadoEval('');
                }}
              />
            </Campo>

            {esPregrado && (
              <Campo label="Puntaje PAES promedio (CL + M1 · 0 si no aplica)">
                <input
                  id={`${idBase}-paes`}
                  type="number"
                  min={0}
                  max={1000}
                  step={5}
                  className={claseCampo}
                  value={paesTexto}
                  onChange={(e) => {
                    setPaesTexto(e.target.value);
                    setCopiadoEval('');
                  }}
                />
              </Campo>
            )}
          </div>

          <fieldset className="mt-5 border-t border-blue-200 pt-4">
            <legend className="text-sm font-semibold text-slate-900">
              Condiciones adicionales de tu perfil
            </legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {esPregrado && (
                <>
                  <label className="flex min-h-11 items-center gap-2.5 text-sm text-slate-900">
                    <input
                      type="checkbox"
                      className="h-5 w-5 shrink-0 accent-blue-700"
                      checked={adscritaGratuidad}
                      onChange={(e) => setAdscritaGratuidad(e.target.checked)}
                    />
                    Institución adscrita a Gratuidad
                  </label>
                  {nivel === 'pregrado_universidad' && (
                    <>
                      <label className="flex min-h-11 items-center gap-2.5 text-sm text-slate-900">
                        <input
                          type="checkbox"
                          className="h-5 w-5 shrink-0 accent-blue-700"
                          checked={esCruch}
                          onChange={(e) => setEsCruch(e.target.checked)}
                        />
                        Universidad perteneciente al CRUCH
                      </label>
                      <label className="flex min-h-11 items-center gap-2.5 text-sm text-slate-900">
                        <input
                          type="checkbox"
                          className="h-5 w-5 shrink-0 accent-blue-700"
                          checked={postulaPedagogia}
                          onChange={(e) => setPostulaPedagogia(e.target.checked)}
                        />
                        Postulo a Pedagogía (BVP)
                      </label>
                    </>
                  )}
                  <label className="flex min-h-11 items-center gap-2.5 text-sm text-slate-900">
                    <input
                      type="checkbox"
                      className="h-5 w-5 shrink-0 accent-blue-700"
                      checked={tieneBprMedia}
                      onChange={(e) => setTieneBprMedia(e.target.checked)}
                    />
                    Tuve Beca Presidente Rep. en Media
                  </label>
                  <label className="flex min-h-11 items-center gap-2.5 text-sm text-slate-900">
                    <input
                      type="checkbox"
                      className="h-5 w-5 shrink-0 accent-blue-700"
                      checked={esRenovanteBmes}
                      onChange={(e) => setEsRenovanteBmes(e.target.checked)}
                    />
                    Renovante cohorte vigente BMES
                  </label>
                </>
              )}

              {nivel !== 'magister' && nivel !== 'doctorado' && (
                <>
                  <label className="flex min-h-11 items-center gap-2.5 text-sm text-slate-900">
                    <input
                      type="checkbox"
                      className="h-5 w-5 shrink-0 accent-blue-700"
                      checked={acreditaConadi}
                      onChange={(e) => setAcreditaConadi(e.target.checked)}
                    />
                    Acreditación indígena CONADI
                  </label>
                  {acreditaConadi && (
                    <label className="flex min-h-11 items-center gap-2.5 text-sm text-slate-900">
                      <input
                        type="checkbox"
                        className="h-5 w-5 shrink-0 accent-blue-700"
                        checked={esRapaNui}
                        onChange={(e) => setEsRapaNui(e.target.checked)}
                      />
                      Residente Rapa Nui (RSH hasta 80%)
                    </label>
                  )}
                  {(nivel === 'media' || esPregrado) && (
                    <>
                      <label className="flex min-h-11 items-center gap-2.5 text-sm text-slate-900">
                        <input
                          type="checkbox"
                          className="h-5 w-5 shrink-0 accent-blue-700"
                          checked={esZonaAislada}
                          onChange={(e) => setEsZonaAislada(e.target.checked)}
                        />
                        Zona aislada con desplazamiento (BIT)
                      </label>
                      <label className="flex min-h-11 items-center gap-2.5 text-sm text-slate-900">
                        <input
                          type="checkbox"
                          className="h-5 w-5 shrink-0 accent-blue-700"
                          checked={egresadoEmtpPractica}
                          onChange={(e) => setEgresadoEmtpPractica(e.target.checked)}
                        />
                        Egresado EMTP en práctica (BPTP)
                      </label>
                    </>
                  )}
                </>
              )}
            </div>
          </fieldset>

          {/* Resumen y alertas globales */}
          <div aria-live="polite" className="mt-5 space-y-4 border-t border-blue-200 pt-5">
            {evaluacion.alertasGlobales.length > 0 && (
              <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-sm text-amber-950">
                <p className="font-bold">Avisos clave para tu perfil 2027</p>
                <ul className="mt-1.5 space-y-1">
                  {evaluacion.alertasGlobales.map((alerta) => (
                    <li key={alerta}>• {alerta}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar resultados">
                {(
                  [
                    ['todos', `Todos (${evaluacion.evaluaciones.length})`],
                    ['califica', `Califican (${evaluacion.resumen.califica})`],
                    ['revisar', `Revisar bases (${evaluacion.resumen.revisar})`],
                    ['no_califica', `No califican (${evaluacion.resumen.noCalifica})`],
                  ] as const
                ).map(([clave, texto]) => (
                  <button
                    key={clave}
                    type="button"
                    onClick={() => setFiltroEstado(clave)}
                    aria-pressed={filtroEstado === clave}
                    className={`min-h-10 rounded-full border px-3.5 py-1.5 text-xs font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                      filtroEstado === clave
                        ? 'border-blue-800 bg-blue-800 text-white'
                        : 'border-slate-300 bg-white text-slate-800 hover:border-blue-600'
                    }`}
                  >
                    {texto}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={copiarEvaluacion}
                  className="min-h-10 rounded-lg border border-blue-800 bg-white px-3.5 py-1.5 text-xs font-semibold text-blue-900 hover:bg-blue-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                >
                  Copiar resumen
                </button>
                {copiadoEval && (
                  <span className="text-xs font-medium text-emerald-900">{copiadoEval}</span>
                )}
              </div>
            </div>

            <ul className="grid gap-3 md:grid-cols-2">
              {resultadosFiltrados.map((item) => {
                const estilo = ESTILO_ESTADO[item.estado];
                return (
                  <li
                    key={item.slug}
                    className={`flex flex-col justify-between gap-3 rounded-xl border bg-white p-4 ${estilo.borde}`}
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <span className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                            {item.organismo}
                          </span>
                          <h3 className="text-base font-bold text-slate-900">{item.nombre}</h3>
                        </div>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${estilo.badge}`}
                        >
                          {estilo.etiqueta}
                        </span>
                      </div>

                      <p className="text-sm font-semibold text-blue-900">{item.montoTexto}</p>

                      <ul className="space-y-1 text-sm text-slate-700">
                        {item.motivos.map((motivo) => (
                          <li key={motivo} className="leading-snug">
                            • {motivo}
                          </li>
                        ))}
                      </ul>

                      {item.alertas.length > 0 && (
                        <div className="rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-950">
                          {item.alertas.map((alerta) => (
                            <p key={alerta} className="leading-relaxed">
                              <strong>Atención:</strong> {alerta}
                            </p>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1">
                      <Link className={claseEnlace} href={item.rutaDetalle}>
                        {item.slug === 'credito-cae-2027' ? (
                          'Abrir calculadora de Crédito CAE'
                        ) : (
                          <>
                            Ver requisitos, fechas y calculadora
                            <span className="sr-only"> de {item.nombre}</span>
                          </>
                        )}
                      </Link>
                      {(item.slug === 'beca-mantencion-educacion-superior' ||
                        item.slug === 'gratuidad-2027') && (
                        <Link className={claseEnlace} href="/educacion/beca-baes">
                          Ver Beca BAES
                        </Link>
                      )}
                      {(item.slug === 'beca-bicentenario-2027' ||
                        item.slug === 'fondo-solidario-credito-universitario') && (
                        <Link className={claseEnlace} href="/educacion/arancel-referencia">
                          Calcular brecha de arancel
                        </Link>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      {/* 2. CALCULADORA ANID MAGÍSTER Y DOCTORADO 2027 */}
      <section aria-labelledby="calculadora-anid-titulo" className="space-y-4">
        <div className="max-w-3xl space-y-1.5">
          <h2 id="calculadora-anid-titulo" className="text-2xl font-bold text-slate-900">
            Calculadora Beca ANID Magíster y Doctorado Nacional 2027
          </h2>
          <p className="text-sm leading-relaxed text-slate-700">
            Calcula tu manutención mensual y anual, asignación del 5% por cada hijo/a menor de 18
            años, cobertura de salud ($407.880/año), aporte al arancel ($1.000.000 en Magíster o
            $2.700.000 en Doctorado), gastos operacionales de tesis y la{' '}
            <strong>brecha real de arancel de bolsillo</strong>.
          </p>
        </div>
        <CalculadoraAnidIndividual tipoInicial="magister" />
      </section>

      {/* 3. DIRECTORIO FILTRABLE DE LAS 14 FICHAS */}
      <section aria-labelledby="directorio-becas-titulo" className="space-y-4">
        <div className="max-w-3xl space-y-1.5">
          <h2 id="directorio-becas-titulo" className="text-2xl font-bold text-slate-900">
            Directorio completo: las 14 becas, TNE y créditos 2027
          </h2>
          <p className="text-sm leading-relaxed text-slate-700">
            Filtra por organismo o busca un beneficio específico para abrir su ficha completa con
            requisitos, fechas 2027, preguntas frecuentes y calculadora dedicada.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por organismo">
            {ORGANISMOS.map((org) => (
              <button
                key={org}
                type="button"
                onClick={() => setOrganismoDir(org)}
                aria-pressed={organismoDir === org}
                className={`min-h-10 rounded-full border px-3.5 py-1.5 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                  organismoDir === org
                    ? 'border-blue-800 bg-blue-800 text-white'
                    : 'border-slate-300 bg-white text-slate-800 hover:border-blue-600'
                }`}
              >
                {org}
              </button>
            ))}
          </div>

          <div className="w-full sm:w-72">
            <Campo label="Buscar beca o beneficio">
              <input
                id={`${idBase}-buscar`}
                type="search"
                placeholder="Ej. Indígena, Gratuidad, ANID..."
                className={claseCampo}
                value={busquedaDir}
                onChange={(e) => setBusquedaDir(e.target.value)}
              />
            </Campo>
          </div>
        </div>

        <ul className="grid gap-4 sm:grid-cols-2">
          {directorioFiltrado.map((beca) => (
            <li
              key={beca.slug}
              className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 hover:border-blue-500"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-800">
                    {beca.organismo}
                  </span>
                  <span className="text-xs font-medium text-slate-600">{beca.topeRshTexto}</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900">
                  <Link
                    href={`/becas-2027/${beca.slug}`}
                    className="text-blue-900 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                  >
                    {beca.nombre}
                  </Link>
                </h3>
                <p className="text-sm leading-relaxed text-slate-700">{beca.resumen}</p>
                <p className="text-xs font-medium text-slate-600">
                  <strong>Ventana 2027:</strong> {beca.ventana2027}
                </p>
              </div>
              <div>
                <Link className={claseEnlace} href={`/becas-2027/${beca.slug}`}>
                  Abrir ficha completa<span className="sr-only"> de {beca.nombreCorto}</span> →
                </Link>
              </div>
            </li>
          ))}
        </ul>

        {directorioFiltrado.length === 0 && (
          <p className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
            No encontramos becas con ese filtro. Prueba limpiar la búsqueda o seleccionar «Todos».
          </p>
        )}
      </section>
    </div>
  );
}
