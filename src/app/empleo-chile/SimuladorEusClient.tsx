'use client';

import { useMemo, useState } from 'react';
import { formatCLP, formatPercentage } from '@/lib/formatters';
import {
  ESTAMENTOS_EUS,
  GRADOS_EUS,
  REAJUSTE_SECTOR_PUBLICO_REFERENCIAL,
  simularRemuneracionEus,
  type EstamentoEusId,
  type ModoEntradaEus,
} from '@/lib/empleo/eus';
import { AFP } from '@/lib/values/constants';

const claseInput =
  'block min-h-11 w-full rounded-lg border border-slate-400 bg-white px-3 py-2 text-base text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700';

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

export function SimuladorEusClient() {
  const [modoEntrada, setModoEntrada] = useState<ModoEntradaEus>('bruto_publicado');
  const [estamento, setEstamento] = useState<EstamentoEusId>('profesionales');
  const [grado, setGrado] = useState('10');

  const [rentaBrutaPublicada, setRentaBrutaPublicada] = useState('1850000');

  const [sueldoBase, setSueldoBase] = useState('520000');
  const [asigProfesional, setAsigProfesional] = useState('510000');
  const [modernizacionTrimestral, setModernizacionTrimestral] = useState('960000');
  const [asigBienios, setAsigBienios] = useState('0');
  const [asigZona, setAsigZona] = useState('0');
  const [otrasAsignaciones, setOtrasAsignaciones] = useState('180000');

  const [tramo1Pct, setTramo1Pct] = useState(String(REAJUSTE_SECTOR_PUBLICO_REFERENCIAL.tramo1Pct));
  const [tramo2Pct, setTramo2Pct] = useState(String(REAJUSTE_SECTOR_PUBLICO_REFERENCIAL.tramo2Pct));
  const [afp, setAfp] = useState<keyof typeof AFP>('uno');
  const [saludTipo, setSaludTipo] = useState<'fonasa' | 'isapre'>('fonasa');
  const [isaprePlanUF, setIsaprePlanUF] = useState('4.5');

  const res = useMemo(
    () =>
      simularRemuneracionEus({
        modoEntrada,
        grado: Number(grado) || 10,
        estamento,
        rentaBrutaPublicadaCLP: Number(rentaBrutaPublicada) || 0,
        sueldoBaseCLP: Number(sueldoBase) || 0,
        asignacionProfesionalCLP: Number(asigProfesional) || 0,
        modernizacionTrimestralCLP: Number(modernizacionTrimestral) || 0,
        asignacionAntiguedadBieniosCLP: Number(asigBienios) || 0,
        asignacionZonaCLP: Number(asigZona) || 0,
        otrasAsignacionesCLP: Number(otrasAsignaciones) || 0,
        reajusteTramo1Pct: Number(tramo1Pct),
        reajusteTramo2Pct: Number(tramo2Pct),
        afp,
        saludTipo,
        isaprePlanUF: Number(isaprePlanUF) || 0,
      }),
    [
      modoEntrada,
      grado,
      estamento,
      rentaBrutaPublicada,
      sueldoBase,
      asigProfesional,
      modernizacionTrimestral,
      asigBienios,
      asigZona,
      otrasAsignaciones,
      tramo1Pct,
      tramo2Pct,
      afp,
      saludTipo,
      isaprePlanUF,
    ],
  );

  const resumenTexto = useMemo(() => {
    const lineas = [
      'Simulación Escala Única de Sueldos (EUS) — CalculaChile',
      `Grado EUS ${res.gradoInfo.grado} · Estamento: ${res.estamentoInfo.nombre}`,
      `Bruto mensual promedio ingresado: ${formatCLP(res.brutoMensualPromedioActualCLP)}`,
      ...(res.descuentosActual.asignacionZonaExentaCLP > 0
        ? [
            `Base imponible/tributable mensual: ${formatCLP(res.descuentosActual.baseImponibleCLP)} | Asignación de Zona exenta (art. 7° DL 249): ${formatCLP(res.descuentosActual.asignacionZonaExentaCLP)} (íntegra al líquido, sin AFP/salud/impuesto)`,
          ]
        : []),
      `Líquido estimado actual (AFP ${AFP[afp].nombre}, ${saludTipo.toUpperCase()}, sin 0,6% cesantía): ${formatCLP(res.descuentosActual.liquidoEstimadoCLP)}`,
      `Descuentos estimados sobre base imponible (${formatCLP(res.descuentosActual.baseImponibleCLP)}): AFP ${formatCLP(res.descuentosActual.afpCLP)} | Salud ${formatCLP(res.descuentosActual.saludCLP)} | Impuesto Único ${formatCLP(res.descuentosActual.impuestoUnicoCLP)}`,
      `Escenario editable reajuste tramo 1 (+${formatPercentage(res.reajuste.tramo1Pct, 1)}): bruto ${formatCLP(res.reajuste.brutoTrasTramo1CLP)} / líquido ${formatCLP(res.reajuste.liquidoTrasTramo1CLP)}`,
      `Escenario editable reajuste tramo 2 (+${formatPercentage(res.reajuste.tramo2Pct, 1)}, acumulado +${formatPercentage(res.reajuste.variacionAcumuladaPct, 2)}): bruto ${formatCLP(res.reajuste.brutoTrasTramo2CLP)} / líquido ${formatCLP(res.reajuste.liquidoTrasTramo2CLP)}`,
      'Nota: simulación referencial sobre la cifra ingresada (reajuste sujeto a ley promulgada en el Diario Oficial).',
    ];
    return lineas.join('\n');
  }, [res, afp, saludTipo]);

  return (
    <section
      aria-labelledby="simulador-eus-titulo"
      className="space-y-6 rounded-2xl border border-blue-200 bg-blue-50/50 p-4 text-slate-900 sm:p-6"
    >
      <div className="space-y-1">
        <h2 id="simulador-eus-titulo" className="text-xl font-bold text-slate-900 sm:text-2xl">
          Simulador de Remuneración EUS, Asignaciones y Reajuste Escalonado
        </h2>
        <p className="text-sm text-slate-700">
          Ingresa el monto bruto mensual publicado en <strong>empleospublicos.cl</strong> o desglosa
          las asignaciones de <strong>Transparencia Activa</strong> del servicio al que postulas. No
          usamos montos ficticios por grado porque cada organismo tiene asignaciones y PMG propios.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <label htmlFor="eus-modo" className="block text-sm font-medium text-slate-900">
            Modo de ingreso de datos
          </label>
          <select
            id="eus-modo"
            value={modoEntrada}
            onChange={(e) => setModoEntrada(e.target.value as ModoEntradaEus)}
            className={claseInput}
          >
            <option value="bruto_publicado">Renta bruta publicada en oferta</option>
            <option value="desglose_componentes">Desglose por asignaciones (Dipres)</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="eus-estamento" className="block text-sm font-medium text-slate-900">
            Estamento
          </label>
          <select
            id="eus-estamento"
            value={estamento}
            onChange={(e) => setEstamento(e.target.value as EstamentoEusId)}
            className={claseInput}
          >
            {ESTAMENTOS_EUS.map((est) => (
              <option key={est.id} value={est.id}>
                {est.nombre} (Grados {est.gradoMinimo}–{est.gradoMaximo})
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="eus-grado" className="block text-sm font-medium text-slate-900">
            Grado EUS (1 al 28)
          </label>
          <select
            id="eus-grado"
            value={grado}
            onChange={(e) => setGrado(e.target.value)}
            className={claseInput}
          >
            {GRADOS_EUS.map((g) => (
              <option key={g.grado} value={g.grado}>
                Grado {g.grado} — {g.nivelReferencial}
              </option>
            ))}
          </select>
        </div>
      </div>

      {!res.estamentoCompatibleConGrado && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950">
          <strong>Referencia de estamento:</strong> el estamento {res.estamentoInfo.nombre} suele
          ubicarse entre los grados {res.estamentoInfo.gradoMinimo} y {res.estamentoInfo.gradoMaximo}
          . Verifica en las bases del concurso si el servicio utiliza una escala fiscalizadora o
          especial.
        </div>
      )}

      {modoEntrada === 'bruto_publicado' ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <label htmlFor="eus-bruto" className="block text-sm font-medium text-slate-900">
              Renta bruta mensual promedio publicada en empleospublicos.cl (CLP)
            </label>
            <input
              id="eus-bruto"
              type="number"
              min={0}
              step={10000}
              value={rentaBrutaPublicada}
              onChange={(e) => setRentaBrutaPublicada(e.target.value)}
              className={claseInput}
            />
            <p className="text-xs text-slate-600">
              Valor inicial de ejemplo editable: reemplázalo por el monto publicado en la oferta o
              en Transparencia Activa (el grado seleccionado no fija un sueldo automático).
            </p>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-1.5">
            <label htmlFor="eus-base" className="block text-sm font-medium text-slate-900">
              Sueldo Base EUS mensual (CLP)
            </label>
            <input
              id="eus-base"
              type="number"
              min={0}
              step={5000}
              value={sueldoBase}
              onChange={(e) => setSueldoBase(e.target.value)}
              className={claseInput}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="eus-prof" className="block text-sm font-medium text-slate-900">
              Asignación Profesional mensual (CLP)
            </label>
            <input
              id="eus-prof"
              type="number"
              min={0}
              step={5000}
              value={asigProfesional}
              onChange={(e) => setAsigProfesional(e.target.value)}
              className={claseInput}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="eus-mod" className="block text-sm font-medium text-slate-900">
              Modernización / PMG trimestral (CLP cada 3 meses)
            </label>
            <input
              id="eus-mod"
              type="number"
              min={0}
              step={10000}
              value={modernizacionTrimestral}
              onChange={(e) => setModernizacionTrimestral(e.target.value)}
              className={claseInput}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="eus-bienios" className="block text-sm font-medium text-slate-900">
              Asignación Antigüedad / Bienios mensual (CLP)
            </label>
            <input
              id="eus-bienios"
              type="number"
              min={0}
              step={5000}
              value={asigBienios}
              onChange={(e) => setAsigBienios(e.target.value)}
              className={claseInput}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="eus-zona" className="block text-sm font-medium text-slate-900">
              Asignación de Zona mensual (CLP)
            </label>
            <input
              id="eus-zona"
              type="number"
              min={0}
              step={5000}
              aria-describedby="eus-zona-ayuda"
              value={asigZona}
              onChange={(e) => setAsigZona(e.target.value)}
              className={claseInput}
            />
            <p id="eus-zona-ayuda" className="text-xs text-slate-700">
              Art. 7° DL 249: no imponible ni tributable. Se suma íntegra al líquido sin descuentos
              de AFP, salud ni impuesto único.
            </p>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="eus-otras" className="block text-sm font-medium text-slate-900">
              Otras asignaciones / fiscalizadores (CLP)
            </label>
            <input
              id="eus-otras"
              type="number"
              min={0}
              step={5000}
              value={otrasAsignaciones}
              onChange={(e) => setOtrasAsignaciones(e.target.value)}
              className={claseInput}
            />
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-1.5">
          <label htmlFor="eus-afp" className="block text-sm font-medium text-slate-900">
            AFP (10% + comisión)
          </label>
          <select
            id="eus-afp"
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
          <label htmlFor="eus-salud" className="block text-sm font-medium text-slate-900">
            Sistema de salud
          </label>
          <select
            id="eus-salud"
            value={saludTipo}
            onChange={(e) => setSaludTipo(e.target.value as 'fonasa' | 'isapre')}
            className={claseInput}
          >
            <option value="fonasa">Fonasa (7% legal)</option>
            <option value="isapre">Isapre (7% o plan UF)</option>
          </select>
        </div>

        {saludTipo === 'isapre' && (
          <div className="space-y-1.5">
            <label htmlFor="eus-isapre-uf" className="block text-sm font-medium text-slate-900">
              Plan Isapre (en UF)
            </label>
            <input
              id="eus-isapre-uf"
              type="number"
              min={0}
              step={0.1}
              value={isaprePlanUF}
              onChange={(e) => setIsaprePlanUF(e.target.value)}
              className={claseInput}
            />
          </div>
        )}

        <div className="space-y-1.5">
          <label htmlFor="eus-t1" className="block text-sm font-medium text-slate-900">
            Reajuste tramo 1 (% escenario editable)
          </label>
          <input
            id="eus-t1"
            type="number"
            min={0}
            max={30}
            step={0.1}
            value={tramo1Pct}
            onChange={(e) => setTramo1Pct(e.target.value)}
            className={claseInput}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="eus-t2" className="block text-sm font-medium text-slate-900">
            Reajuste tramo 2 (% escenario editable)
          </label>
          <input
            id="eus-t2"
            type="number"
            min={0}
            max={30}
            step={0.1}
            value={tramo2Pct}
            onChange={(e) => setTramo2Pct(e.target.value)}
            className={claseInput}
          />
        </div>
      </div>

      <div aria-live="polite" className="space-y-4">
        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <dt className="text-xs font-medium text-slate-700">Bruto mensual promedio actual</dt>
            <dd className="mt-1 text-xl font-bold text-slate-900">
              {formatCLP(res.brutoMensualPromedioActualCLP)}
            </dd>
          </div>
          <div className="rounded-xl border-2 border-blue-700 bg-white p-4">
            <dt className="text-xs font-semibold text-blue-800">Líquido estimado actual</dt>
            <dd className="mt-1 text-xl font-bold text-blue-900">
              {formatCLP(res.descuentosActual.liquidoEstimadoCLP)}
            </dd>
            <p className="mt-1 text-xs text-slate-600">
              Descuentos totales: {formatPercentage(res.descuentosActual.porcentajeDescuentoTotal, 1)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <dt className="text-xs font-medium text-slate-700">
              Escenario tramo 1 (+{formatPercentage(res.reajuste.tramo1Pct, 1)} editable)
            </dt>
            <dd className="mt-1 text-lg font-bold text-slate-900">
              {formatCLP(res.reajuste.liquidoTrasTramo1CLP)} líq.
            </dd>
            <p className="mt-0.5 text-xs text-slate-600">
              Bruto: {formatCLP(res.reajuste.brutoTrasTramo1CLP)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <dt className="text-xs font-medium text-slate-700">
              Escenario tramo 2 (+{formatPercentage(res.reajuste.variacionAcumuladaPct, 2)} acum.)
            </dt>
            <dd className="mt-1 text-lg font-bold text-slate-900">
              {formatCLP(res.reajuste.liquidoTrasTramo2CLP)} líq.
            </dd>
            <p className="mt-0.5 text-xs text-slate-600">
              Bruto: {formatCLP(res.reajuste.brutoTrasTramo2CLP)}
              {res.reajuste.alzaLiquidaMensualTotalCLP > 0
                ? ` (+${formatCLP(res.reajuste.alzaLiquidaMensualTotalCLP)} líq.)`
                : ''}
            </p>
          </div>
        </dl>

        {modoEntrada === 'desglose_componentes' && (
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-700">Mes normal (sin bono trimestral)</p>
              <p className="mt-1 text-lg font-bold text-slate-900">
                {formatCLP(res.brutoMesSinTrimestralCLP)} bruto
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-700">
                Mes con bono trimestral (mar/jun/sep/dic)
              </p>
              <p className="mt-1 text-lg font-bold text-slate-900">
                {formatCLP(res.brutoMesConTrimestralCLP)} bruto
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-700">Modernización mensualizada (÷ 3)</p>
              <p className="mt-1 text-lg font-bold text-slate-900">
                {formatCLP(res.desglose.modernizacionMensualizadaCLP)} / mes
              </p>
            </div>
          </div>
        )}

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <h3 className="text-sm font-bold text-slate-900">
            Detalle de descuentos legales estimados (Estatuto Administrativo)
          </h3>
          {res.descuentosActual.asignacionZonaExentaCLP > 0 && (
            <p className="mt-2 rounded-lg border border-blue-200 bg-blue-50/70 px-3 py-2 text-xs text-slate-800">
              Cotizaciones e Impuesto Único calculados solo sobre la base imponible de{' '}
              <strong>{formatCLP(res.descuentosActual.baseImponibleCLP)}</strong>. La Asignación de
              Zona del art. 7° DL 249 (
              <strong>+{formatCLP(res.descuentosActual.asignacionZonaExentaCLP)}</strong>) es no
              imponible ni tributable y se suma íntegra al sueldo líquido en el escenario actual y
              en los reajustes.
            </p>
          )}
          <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-4">
            <div>
              <dt className="text-slate-600">AFP ({AFP[afp].nombre})</dt>
              <dd className="font-semibold text-slate-900">
                {formatCLP(res.descuentosActual.afpCLP)}
              </dd>
            </div>
            <div>
              <dt className="text-slate-600">Salud ({saludTipo === 'fonasa' ? 'Fonasa 7%' : 'Isapre'})</dt>
              <dd className="font-semibold text-slate-900">
                {formatCLP(res.descuentosActual.saludCLP)}
              </dd>
            </div>
            <div>
              <dt className="text-slate-600">Impuesto Único 2ª Cat.</dt>
              <dd className="font-semibold text-slate-900">
                {formatCLP(res.descuentosActual.impuestoUnicoCLP)}
              </dd>
            </div>
            <div>
              <dt className="text-slate-600">Seguro de Cesantía</dt>
              <dd className="font-semibold text-slate-900">$0 (no aplica EUS)</dd>
            </div>
          </dl>
          <p className="mt-3 text-xs leading-relaxed text-slate-700">
            {res.notaEstatutoAdministrativo} {REAJUSTE_SECTOR_PUBLICO_REFERENCIAL.notaLegal}
          </p>
        </div>

        <BotonCopiar texto={resumenTexto} />
      </div>
    </section>
  );
}
