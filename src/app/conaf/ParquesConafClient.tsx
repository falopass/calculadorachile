'use client';

import { useMemo, useRef, useState } from 'react';
import { PARQUES_CONAF, type MacrozonaConaf } from '@/data/parques-conaf';
import {
  planificarVisitaParqueConaf,
  type MedioPagoPasesParques,
} from '@/lib/conaf/pases-parques';

const claseInput =
  'block min-h-11 w-full rounded-lg border border-slate-400 bg-white px-3 py-2 text-base text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700';

const claseCheck = 'h-5 w-5 shrink-0 accent-blue-800';

const MACROZONAS: readonly ('Todas' | MacrozonaConaf)[] = [
  'Todas',
  'Norte',
  'Centro',
  'Sur',
  'Austral',
];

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

export function ParquesConafClient() {
  const selectParqueRef = useRef<HTMLSelectElement>(null);
  const [parqueSlug, setParqueSlug] = useState('torres-del-paine');
  const [ninos, setNinos] = useState('1');
  const [adolescentes, setAdolescentes] = useState('0');
  const [adultos, setAdultos] = useState('2');
  const [mayores60, setMayores60] = useState('1');
  const [discapacidad, setDiscapacidad] = useState('0');
  const [extranjeros, setExtranjeros] = useState('0');
  const [extranjeros60, setExtranjeros60] = useState('0');
  const [medioPago, setMedioPago] = useState<MedioPagoPasesParques>('online');
  const [horasAnticipacion, setHorasAnticipacion] = useState('72');
  const [llevaMascota, setLlevaMascota] = useState(false);
  const [reservaConcesion, setReservaConcesion] = useState(false);
  const [circuitoMacizo, setCircuitoMacizo] = useState(false);

  const [filtroZona, setFiltroZona] = useState<'Todas' | MacrozonaConaf>('Todas');
  const [busqueda, setBusqueda] = useState('');

  const plan = useMemo(
    () =>
      planificarVisitaParqueConaf({
        parqueSlug,
        ninosMenores12Nacionales: Number(ninos) || 0,
        adolescentes13a17Nacionales: Number(adolescentes) || 0,
        adultos18a59Nacionales: Number(adultos) || 0,
        adultosMayores60Nacionales: Number(mayores60) || 0,
        personasDiscapacidadNacionales: Number(discapacidad) || 0,
        visitantesExtranjeros: Number(extranjeros) || 0,
        extranjerosMayores60: Number(extranjeros60) || 0,
        medioPago,
        horasAnticipacion: Number(horasAnticipacion) || 0,
        llevaMascota,
        tieneReservaAlojamientoConcesionado: reservaConcesion,
        haraCircuitoLargoMacizoPaine: circuitoMacizo,
      }),
    [
      parqueSlug,
      ninos,
      adolescentes,
      adultos,
      mayores60,
      discapacidad,
      extranjeros,
      extranjeros60,
      medioPago,
      horasAnticipacion,
      llevaMascota,
      reservaConcesion,
      circuitoMacizo,
    ],
  );

  function seleccionarParqueDesdeDirectorio(slug: string) {
    setParqueSlug(slug);
    selectParqueRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    selectParqueRef.current?.focus({ preventScroll: true });
  }

  const parquesFiltrados = useMemo(() => {
    const q = busqueda.trim().toLocaleLowerCase('es-CL');
    return PARQUES_CONAF.filter((p) => {
      if (filtroZona !== 'Todas' && p.macrozona !== filtroZona) return false;
      if (!q) return true;
      return (
        p.nombre.toLocaleLowerCase('es-CL').includes(q) ||
        p.region.toLocaleLowerCase('es-CL').includes(q) ||
        p.atractivosPrincipales.some((a) => a.toLocaleLowerCase('es-CL').includes(q))
      );
    });
  }, [filtroZona, busqueda]);

  const resumenTexto = useMemo(() => {
    const lineas = [
      `Plan de visita CONAF (pasesparques.cl) — ${plan.parque.nombre} (${plan.parque.region})`,
      `Total visitantes: ${plan.totalVisitantes} | Tickets nominativos a emitir: ${plan.totalTicketsNominativosEmitir}`,
      `- Cortesía $0 obligatorios (<=12 y >=60 nacionales): ${plan.boletosCortesiaObligatorios}`,
      `- Pagados nacionales (adultos + adolescentes 13–17): ${plan.boletosPagadosNacionales}`,
      `- Personas con discapacidad (credencial): ${plan.boletosDiscapacidadNacionales}`,
      `- Visitantes extranjeros: ${plan.boletosExtranjeros}${plan.detalleExtranjeros.mayores60NoExentos > 0 ? ` (incluye ${plan.detalleExtranjeros.mayores60NoExentos} extranjero(s) 60+ en tarifa general)` : ''}`,
      `Medio de pago: ${medioPago === 'sencillito_efectivo' ? `Sencillito efectivo (${horasAnticipacion} h antes · ${plan.cumplePlazoSencillito ? 'cumple >=48h' : 'NO cumple 48h'})` : 'Pago online pasesparques.cl'}`,
      `Mascotas: ${plan.bloqueoMascotas ? 'BLOQUEO — Prohibido por Ley SBAP' : 'Sin mascotas (OK)'}`,
      'Recordatorio: descargar QR offline antes de viajar y verificar tarifa vigente IPC 2027 en pasesparques.cl.',
    ];
    return lineas.join('\n');
  }, [plan, medioPago, horasAnticipacion]);

  return (
    <div className="space-y-8">
      <section
        aria-labelledby="planificador-pasesparques"
        className="space-y-6 rounded-2xl border border-blue-200 bg-blue-50/50 p-4 text-slate-900 sm:p-6"
      >
        <div className="space-y-1">
          <h2
            id="planificador-pasesparques"
            className="text-xl font-bold text-slate-900 sm:text-2xl"
          >
            Planificador de Grupo y Checklist para pasesparques.cl (2027)
          </h2>
          <p className="text-sm text-slate-700">
            Determina cuántos boletos digitales de cortesía (&lt;= 12 y &gt;= 60 años nacionales) y
            cuántos pagados debes emitir con RUT/pasaporte, revisa el plazo de 48 horas en
            Sencillito y evita rechazos en portería.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <label htmlFor="conaf-parque" className="block text-sm font-medium text-slate-900">
              Parque Nacional o Reserva CONAF
            </label>
            <select
              ref={selectParqueRef}
              id="conaf-parque"
              value={parqueSlug}
              onChange={(e) => setParqueSlug(e.target.value)}
              className={claseInput}
            >
              {PARQUES_CONAF.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.nombre} ({p.region})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="conaf-adultos" className="block text-sm font-medium text-slate-900">
              Adultos 18–59 años (chilenos o residentes)
            </label>
            <input
              id="conaf-adultos"
              type="number"
              min={0}
              max={50}
              value={adultos}
              onChange={(e) => setAdultos(e.target.value)}
              className={claseInput}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="conaf-adolescentes" className="block text-sm font-medium text-slate-900">
              Adolescentes 13–17 años (chilenos o residentes)
            </label>
            <input
              id="conaf-adolescentes"
              type="number"
              min={0}
              max={50}
              value={adolescentes}
              onChange={(e) => setAdolescentes(e.target.value)}
              className={claseInput}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="conaf-ninos" className="block text-sm font-medium text-slate-900">
              Niños/as hasta 12 años nacionales (gratis · ticket cortesía)
            </label>
            <input
              id="conaf-ninos"
              type="number"
              min={0}
              max={50}
              value={ninos}
              onChange={(e) => setNinos(e.target.value)}
              className={claseInput}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="conaf-mayores" className="block text-sm font-medium text-slate-900">
              Adultos mayores 60+ nacionales (gratis · ticket cortesía)
            </label>
            <input
              id="conaf-mayores"
              type="number"
              min={0}
              max={50}
              value={mayores60}
              onChange={(e) => setMayores60(e.target.value)}
              className={claseInput}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="conaf-discapacidad" className="block text-sm font-medium text-slate-900">
              Personas con credencial de discapacidad (nacionales)
            </label>
            <input
              id="conaf-discapacidad"
              type="number"
              min={0}
              max={50}
              value={discapacidad}
              onChange={(e) => setDiscapacidad(e.target.value)}
              className={claseInput}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="conaf-extranjeros" className="block text-sm font-medium text-slate-900">
              Visitantes extranjeros 13–59 años (no residentes)
            </label>
            <input
              id="conaf-extranjeros"
              type="number"
              min={0}
              max={50}
              value={extranjeros}
              onChange={(e) => setExtranjeros(e.target.value)}
              className={claseInput}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="conaf-extranjeros-60"
              className="block text-sm font-medium text-slate-900"
            >
              Extranjeros 60+ años (no residentes · tarifa general)
            </label>
            <input
              id="conaf-extranjeros-60"
              type="number"
              min={0}
              max={50}
              value={extranjeros60}
              onChange={(e) => setExtranjeros60(e.target.value)}
              className={claseInput}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="conaf-pago" className="block text-sm font-medium text-slate-900">
              Medio de pago previsto
            </label>
            <select
              id="conaf-pago"
              value={medioPago}
              onChange={(e) => setMedioPago(e.target.value as MedioPagoPasesParques)}
              className={claseInput}
            >
              <option value="online">Tarjeta / transferencia online en pasesparques.cl</option>
              <option value="sencillito_efectivo">
                Efectivo en puntos Sencillito (+3.000 locales · mín. 48 h antes)
              </option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="conaf-horas" className="block text-sm font-medium text-slate-900">
              Horas de anticipación antes de la visita
            </label>
            <input
              id="conaf-horas"
              type="number"
              min={0}
              max={2000}
              value={horasAnticipacion}
              onChange={(e) => setHorasAnticipacion(e.target.value)}
              className={claseInput}
            />
          </div>
        </div>

        <fieldset className="space-y-2 rounded-xl border border-slate-200 bg-white p-4">
          <legend className="px-1 text-sm font-semibold text-slate-900">
            Condiciones del viaje
          </legend>
          <label className="flex min-h-11 items-center gap-3 text-sm text-slate-900">
            <input
              type="checkbox"
              checked={llevaMascota}
              onChange={(e) => setLlevaMascota(e.target.checked)}
              className={claseCheck}
            />
            Planeo llevar mascota (perro, gato u otro animal de compañía)
          </label>
          <label className="flex min-h-11 items-center gap-3 text-sm text-slate-900">
            <input
              type="checkbox"
              checked={reservaConcesion}
              onChange={(e) => setReservaConcesion(e.target.checked)}
              className={claseCheck}
            />
            Tengo reserva confirmada de alojamiento o camping concesionado al interior
          </label>
          {plan.parque.requiereRegistroComplementario && (
            <label className="flex min-h-11 items-center gap-3 text-sm text-slate-900">
              <input
                type="checkbox"
                checked={circuitoMacizo}
                onChange={(e) => setCircuitoMacizo(e.target.checked)}
                className={claseCheck}
              />
              Haré circuito largo Macizo Paine (&ldquo;La O&rdquo;) con pernoctación en montaña
            </label>
          )}
        </fieldset>

        <div aria-live="polite" className="space-y-4">
          <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border-2 border-blue-700 bg-white p-4">
              <dt className="text-xs font-semibold text-blue-800">
                Tickets nominativos a emitir
              </dt>
              <dd className="mt-1 text-2xl font-bold text-blue-900">
                {plan.totalTicketsNominativosEmitir}
              </dd>
              <p className="mt-0.5 text-xs text-slate-600">Con RUT o pasaporte individual</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <dt className="text-xs font-medium text-slate-700">Cortesía $0 obligatorios</dt>
              <dd className="mt-1 text-2xl font-bold text-slate-900">
                {plan.boletosCortesiaObligatorios}
              </dd>
              <p className="mt-0.5 text-xs text-slate-600">
                Hasta 12 años ({plan.detalleCortesia.ninosMenores12Nacionales}) y 60+ nac. (
                {plan.detalleCortesia.adultosMayores60Nacionales})
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <dt className="text-xs font-medium text-slate-700">Pagados nacionales</dt>
              <dd className="mt-1 text-2xl font-bold text-slate-900">
                {plan.boletosPagadosNacionales}
              </dd>
              <p className="mt-0.5 text-xs text-slate-600">
                Adultos ({plan.detallePagadosNacionales.adultos18a59Nacionales}) + 13–17 (
                {plan.detallePagadosNacionales.adolescentes13a17Nacionales})
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <dt className="text-xs font-medium text-slate-700">Extranjeros / Discapacidad</dt>
              <dd className="mt-1 text-2xl font-bold text-slate-900">
                {plan.boletosExtranjeros} / {plan.boletosDiscapacidadNacionales}
              </dd>
              <p className="mt-0.5 text-xs text-slate-600">Tarifa diferenciada en portal</p>
            </div>
          </dl>

          {plan.alertas.length > 0 && (
            <div className="space-y-2">
              {plan.alertas.map((alerta) => (
                <div
                  key={alerta.titulo}
                  role={alerta.nivel === 'critica' ? 'alert' : undefined}
                  className={
                    alerta.nivel === 'critica'
                      ? 'rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-950'
                      : alerta.nivel === 'advertencia'
                        ? 'rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950'
                        : 'rounded-xl border border-blue-200 bg-white p-4 text-sm text-slate-800'
                  }
                >
                  <p className="font-bold">{alerta.titulo}</p>
                  <p className="mt-1 leading-relaxed">{alerta.detalle}</p>
                </div>
              ))}
            </div>
          )}

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <h3 className="text-sm font-bold text-slate-900">
              Ficha operativa: {plan.parque.nombre} ({plan.parque.region})
            </h3>
            <p className="mt-1 text-sm text-slate-700">
              <strong>Atractivos:</strong> {plan.parque.atractivosPrincipales.join(' · ')}
            </p>
            <p className="mt-1 text-sm text-slate-700">
              <strong>Modalidad de acceso:</strong> {plan.parque.modalidadAcceso}
            </p>
            <p className="mt-1 text-sm text-slate-700">
              <strong>Exigencias especiales:</strong> {plan.parque.exigenciasEspeciales}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">{plan.notaTarifas2027}</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <h3 className="text-sm font-bold text-slate-900">
              Checklist obligatorio antes de salir (sin depender de señal)
            </h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-slate-800">
              {plan.checklistObligatorio.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <BotonCopiar texto={resumenTexto} />
            <a
              href={plan.parque.urlPasesParques}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-400 bg-white px-4 py-2 text-sm font-semibold text-blue-900 hover:border-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"
            >
              Emitir pase oficial en pasesparques.cl
            </a>
          </div>
        </div>
      </section>

      <section aria-labelledby="directorio-20-parques" className="space-y-4">
        <div className="space-y-1">
          <h2 id="directorio-20-parques" className="text-2xl font-bold text-slate-900">
            Directorio de 20 Parques y Reservas CONAF (de norte a sur)
          </h2>
          <p className="text-sm text-slate-700">
            Filtra por macrozona o busca por nombre, región o atractivo para revisar modalidad de
            aforo y exigencias antes de emitir tu entrada.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1 space-y-1.5">
            <label htmlFor="buscar-parque" className="block text-sm font-medium text-slate-900">
              Buscar parque, región o atractivo
            </label>
            <input
              id="buscar-parque"
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Ej: Torres del Paine, Maule, Ventisquero, Conguillío..."
              className={claseInput}
            />
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por macrozona">
            {MACROZONAS.map((zona) => (
              <button
                key={zona}
                type="button"
                onClick={() => setFiltroZona(zona)}
                aria-pressed={filtroZona === zona}
                className={
                  filtroZona === zona
                    ? 'min-h-11 rounded-lg bg-blue-800 px-3 py-2 text-sm font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800'
                    : 'min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 hover:border-blue-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800'
                }
              >
                {zona}
              </button>
            ))}
          </div>
        </div>

        <p aria-live="polite" className="text-xs font-medium text-slate-700">
          Mostrando {parquesFiltrados.length} de {PARQUES_CONAF.length} áreas silvestres protegidas.
        </p>

        {parquesFiltrados.length === 0 ? (
          <p className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-700">
            No encontramos parques ni reservas con ese filtro. Prueba limpiar la búsqueda o
            seleccionar &ldquo;Todas&rdquo; las macrozonas.
          </p>
        ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {parquesFiltrados.map((parque) => (
            <article
              key={parque.slug}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-900">
                    {parque.macrozona} · {parque.region}
                  </span>
                  <span className="text-xs font-medium text-slate-600">{parque.categoria}</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900">{parque.nombre}</h3>
                <p className="text-sm text-slate-700">
                  <strong>Atractivos:</strong> {parque.atractivosPrincipales.join(', ')}.
                </p>
                <p className="text-xs leading-relaxed text-slate-700">
                  <strong>Acceso:</strong> {parque.modalidadAcceso}
                </p>
                <p className="text-xs leading-relaxed text-slate-700">
                  <strong>Exigencias:</strong> {parque.exigenciasEspeciales}
                </p>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => seleccionarParqueDesdeDirectorio(parque.slug)}
                  className="min-h-11 rounded-lg border border-blue-700 px-3 py-2 text-xs font-semibold text-blue-900 hover:bg-blue-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"
                >
                  Cargar en planificador
                </button>
                <a
                  href={parque.urlPasesParques}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center text-xs font-semibold text-blue-800 underline underline-offset-4 hover:text-blue-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"
                >
                  pasesparques.cl
                </a>
              </div>
            </article>
          ))}
        </div>
        )}
      </section>
    </div>
  );
}
