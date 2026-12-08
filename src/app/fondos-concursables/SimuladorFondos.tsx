'use client';

import { useId, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  FONDOS_CONCURSABLES_2027,
  getFondoBySlug,
  normalizarTextoFondo,
  type InstitucionFondo,
} from '@/data/fondos-concursables-2027';
import {
  calcularCofinanciamientoFondo,
  evaluarElegibilidadFondos,
  formatearResumenFondos,
  type EstadoElegibilidad,
  type GeneroPostulante,
  type PerfilPostulante,
  type TipoPostulante,
  type TramoRsh,
} from '@/lib/fondos/elegibilidad';
import { formatCLP } from '@/lib/formatters';
import { Campo, claseCampo } from '@/app/tramites/_components/formulario';

const INSTITUCIONES: readonly ('Todas' | InstitucionFondo)[] = [
  'Todas',
  'SERCOTEC',
  'CORFO',
  'FOSIS',
  'Estado / GORE',
];

const ESTILO_ESTADO: Readonly<
  Record<EstadoElegibilidad, { etiqueta: string; badge: string; borde: string }>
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

function parseDecimalCL(valor: string): number {
  const normalizado = valor.trim().replace(',', '.');
  if (normalizado === '') return Number.NaN;
  return Number(normalizado);
}

function montoInicialFondo(slug: string): number {
  const fondo = getFondoBySlug(slug);
  if (!fondo) return 3_500_000;
  if (fondo.montoMaxClp !== null) return fondo.montoMaxClp;
  if (fondo.esGarantia) return 20_000_000;
  return 2_000_000;
}

export function CalculadoraFondoIndividual({
  fondoSlug,
  mostrarSelector = false,
  alCambiarFondo,
}: {
  fondoSlug: string;
  mostrarSelector?: boolean;
  alCambiarFondo?: (nuevoSlug: string) => void;
}) {
  const idBase = useId();
  const fondoActual = getFondoBySlug(fondoSlug) ?? FONDOS_CONCURSABLES_2027[0];
  const [montoTexto, setMontoTexto] = useState<string>(String(montoInicialFondo(fondoActual.slug)));
  const [liderazgoFemenino, setLiderazgoFemenino] = useState<boolean>(false);
  const [aportePersonalizado, setAportePersonalizado] = useState<string>('');
  const [pctAfectasIva, setPctAfectasIva] = useState<string>('100');
  const [esContribuyenteIva, setEsContribuyenteIva] = useState<boolean>(
    fondoActual.requierePrimeraCategoria === 'si',
  );
  const [copiado, setCopiado] = useState<string>('');

  const handleCambioFondo = (nuevoSlug: string) => {
    const destino = getFondoBySlug(nuevoSlug);
    if (destino) {
      setMontoTexto(String(montoInicialFondo(destino.slug)));
      setLiderazgoFemenino(false);
      setAportePersonalizado('');
      setPctAfectasIva('100');
      setEsContribuyenteIva(destino.requierePrimeraCategoria === 'si');
    }
    alCambiarFondo?.(nuevoSlug);
  };

  const handleToggleFemenino = (activo: boolean) => {
    setLiderazgoFemenino(activo);
    if (fondoActual.bonusLiderazgoFemenino) {
      const montoNum = Number(montoTexto);
      if (activo && montoNum === fondoActual.montoMaxClp) {
        setMontoTexto(String(fondoActual.bonusLiderazgoFemenino.montoMaxClp));
      } else if (!activo && montoNum === fondoActual.bonusLiderazgoFemenino.montoMaxClp) {
        setMontoTexto(String(fondoActual.montoMaxClp ?? 15_000_000));
      }
    }
  };

  const resultado = useMemo(() => {
    const monto = Number(montoTexto);
    if (!Number.isFinite(monto) || monto < 0) {
      return { error: 'Ingresa un monto en pesos chilenos mayor o igual a cero.', data: null };
    }
    const aporteNum =
      aportePersonalizado.trim() === '' ? undefined : parseDecimalCL(aportePersonalizado);
    const pctIvaNum = parseDecimalCL(pctAfectasIva);
    try {
      const data = calcularCofinanciamientoFondo({
        fondoSlug: fondoActual.slug,
        montoSolicitadoClp: monto,
        liderazgoFemenino,
        aportePropioPctPersonalizado:
          aporteNum !== undefined && Number.isFinite(aporteNum) ? aporteNum : undefined,
        porcentajeComprasAfectasIva: Number.isFinite(pctIvaNum) ? pctIvaNum : 100,
        esContribuyenteIva,
      });
      return { error: '', data };
    } catch (err) {
      return {
        error: err instanceof Error ? err.message : 'No pudimos calcular este escenario.',
        data: null,
      };
    }
  }, [
    fondoActual.slug,
    montoTexto,
    liderazgoFemenino,
    aportePersonalizado,
    pctAfectasIva,
    esContribuyenteIva,
  ]);

  const copiarCalculo = async () => {
    if (!resultado.data) return;
    const d = resultado.data;
    const lineas = [
      `Cálculo de Aporte Propio e IVA — ${d.fondo.nombre} (${d.fondo.institucion})`,
      d.esGarantiaCrediticia
        ? `Crédito evaluado: ${formatCLP(d.totalNetoProyectoClp)} (Garantía estatal FOGAIN, no es subsidio en efectivo)`
        : `Subsidio estatal estimado: ${formatCLP(d.subsidioEstatalClp)}`,
    ];
    if (!d.esGarantiaCrediticia) {
      lineas.push(
        `Aporte propio mínimo (${d.aportePropioPct}%): ${formatCLP(d.aportePropioClp)}`,
        `Total neto del proyecto: ${formatCLP(d.totalNetoProyectoClp)}`,
        `IVA estimado (${d.tasaIvaPct}% sobre ${d.porcentajeComprasAfectasIva}% afecto): ${formatCLP(d.ivaEstimadoClp)}`,
        `Desembolso total de bolsillo: ${formatCLP(d.desembolsoBolsilloClp)}`,
        `Costo total bruto del proyecto: ${formatCLP(d.totalBrutoProyectoClp)}`,
      );
    }
    lineas.push('Fuente referencial: CalculaChile (/fondos-concursables). Verificar bases 2027.');

    try {
      await navigator.clipboard.writeText(lineas.join('\n'));
      setCopiado('Resumen copiado al portapapeles.');
    } catch {
      setCopiado('No pudimos acceder al portapapeles en este navegador.');
    }
  };

  return (
    <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-4 text-slate-900 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        {mostrarSelector && (
          <div className="sm:col-span-2">
            <Campo label="Selecciona un fondo concursable">
              <select
                id={`${idBase}-fondo`}
                className={claseCampo}
                value={fondoActual.slug}
                onChange={(e) => handleCambioFondo(e.target.value)}
              >
                {FONDOS_CONCURSABLES_2027.map((item) => (
                  <option key={item.slug} value={item.slug}>
                    {item.institucion} · {item.nombre}
                  </option>
                ))}
              </select>
            </Campo>
          </div>
        )}

        <Campo
          label={
            fondoActual.esGarantia
              ? 'Monto del crédito bancario a respaldar (CLP)'
              : 'Subsidio estatal solicitado (CLP netos)'
          }
        >
          <input
            id={`${idBase}-monto`}
            type="number"
            min={0}
            step={50_000}
            className={claseCampo}
            value={montoTexto}
            onChange={(e) => {
              setMontoTexto(e.target.value);
              setCopiado('');
            }}
          />
        </Campo>

        {!fondoActual.esGarantia && fondoActual.modalidadAporte !== 'sin_aporte' && (
          <Campo
            label={`% de aporte propio (mínimo ref. ${
              liderazgoFemenino && fondoActual.bonusLiderazgoFemenino
                ? 100 - fondoActual.bonusLiderazgoFemenino.cofinanciamientoPct
                : fondoActual.aportePropioMinPct
            }%)`}
          >
            <input
              id={`${idBase}-aporte`}
              type="number"
              min={
                liderazgoFemenino && fondoActual.bonusLiderazgoFemenino
                  ? 100 - fondoActual.bonusLiderazgoFemenino.cofinanciamientoPct
                  : fondoActual.aportePropioMinPct
              }
              max={95}
              step={1}
              placeholder={String(
                liderazgoFemenino && fondoActual.bonusLiderazgoFemenino
                  ? 100 - fondoActual.bonusLiderazgoFemenino.cofinanciamientoPct
                  : fondoActual.aportePropioMinPct,
              )}
              className={claseCampo}
              value={aportePersonalizado}
              onChange={(e) => {
                setAportePersonalizado(e.target.value);
                setCopiado('');
              }}
            />
          </Campo>
        )}

        {!fondoActual.cubreIva && !fondoActual.esGarantia && (
          <Campo label="% del proyecto en compras afectas a IVA (19%)">
            <input
              id={`${idBase}-pct-iva`}
              type="number"
              min={0}
              max={100}
              step={5}
              className={claseCampo}
              value={pctAfectasIva}
              onChange={(e) => {
                setPctAfectasIva(e.target.value);
                setCopiado('');
              }}
            />
          </Campo>
        )}

        <div className="flex flex-col justify-center gap-2 sm:col-span-2">
          {fondoActual.bonusLiderazgoFemenino && (
            <label className="flex min-h-11 items-center gap-3 text-sm font-medium text-slate-900">
              <input
                type="checkbox"
                className="h-5 w-5 shrink-0 accent-blue-700"
                checked={liderazgoFemenino}
                onChange={(e) => {
                  handleToggleFemenino(e.target.checked);
                  setCopiado('');
                }}
              />
              Aplicar liderazgo femenino CORFO (85% cofinanciamiento · hasta{' '}
              {formatCLP(fondoActual.bonusLiderazgoFemenino.montoMaxClp)})
            </label>
          )}

          {!fondoActual.cubreIva && !fondoActual.esGarantia && (
            <label className="flex min-h-11 items-center gap-3 text-sm font-medium text-slate-900">
              <input
                type="checkbox"
                className="h-5 w-5 shrink-0 accent-blue-700"
                checked={esContribuyenteIva}
                onChange={(e) => {
                  setEsContribuyenteIva(e.target.checked);
                  setCopiado('');
                }}
              />
              Mi empresa es contribuyente afecta a IVA en 1ª categoría (crédito fiscal F29)
            </label>
          )}
        </div>
      </div>

      <div aria-live="polite" aria-atomic="true" className="mt-5 border-t border-blue-200 pt-4">
        {resultado.error && (
          <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-900">
            {resultado.error}
          </p>
        )}

        {resultado.data && (
          <div className="space-y-4">
            {resultado.data.esGarantiaCrediticia ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
                <p className="font-semibold">
                  Garantía crediticia estatal (no entrega dinero no reembolsable)
                </p>
                <p className="mt-1 leading-relaxed">
                  Crédito referencial consultado:{' '}
                  <strong>{formatCLP(resultado.data.totalNetoProyectoClp)}</strong>.{' '}
                  {resultado.data.notas[0]}
                </p>
              </div>
            ) : (
              <>
                <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                    <dt className="text-sm text-slate-700">Subsidio estatal estimado</dt>
                    <dd className="mt-1 text-xl font-bold text-slate-900">
                      {formatCLP(resultado.data.subsidioEstatalClp)}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                    <dt className="text-sm text-slate-700">
                      Aporte propio ({resultado.data.aportePropioPct}%)
                    </dt>
                    <dd className="mt-1 text-xl font-bold text-slate-900">
                      {formatCLP(resultado.data.aportePropioClp)}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                    <dt className="text-sm text-slate-700">
                      IVA estimado ({resultado.data.tasaIvaPct}%)
                    </dt>
                    <dd className="mt-1 text-xl font-bold text-slate-900">
                      {formatCLP(resultado.data.ivaEstimadoClp)}
                    </dd>
                  </div>
                  <div className="rounded-xl border-2 border-blue-700 bg-white p-3.5 sm:col-span-2 lg:col-span-2">
                    <dt className="text-sm font-semibold text-blue-900">
                      Desembolso total de bolsillo del emprendedor (aporte + IVA)
                    </dt>
                    <dd className="mt-1 text-2xl font-bold text-blue-950">
                      {formatCLP(resultado.data.desembolsoBolsilloClp)}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                    <dt className="text-sm text-slate-700">Costo total bruto proyecto</dt>
                    <dd className="mt-1 text-xl font-bold text-slate-900">
                      {formatCLP(resultado.data.totalBrutoProyectoClp)}
                    </dd>
                  </div>
                </dl>

                <p className="rounded-xl border border-slate-200 bg-white p-3.5 text-sm leading-relaxed text-slate-800">
                  <strong>Tratamiento del IVA:</strong> {resultado.data.ivaRecuperableNota}
                </p>
              </>
            )}

            {resultado.data.notas.length > 0 && !resultado.data.esGarantiaCrediticia && (
              <ul className="list-disc space-y-1 pl-5 text-sm text-slate-800">
                {resultado.data.notas.map((nota) => (
                  <li key={nota}>{nota}</li>
                ))}
              </ul>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={copiarCalculo}
                className="min-h-11 rounded-lg bg-blue-800 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"
              >
                Copiar cálculo
              </button>
              {copiado && (
                <span className="text-sm font-medium text-blue-900" role="status">
                  {copiado}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function SimuladorFondos() {
  const idBase = useId();
  const [perfil, setPerfil] = useState<PerfilPostulante>({
    tipoPostulante: 'persona_sin_inicio',
    genero: 'femenino',
    tramoRsh: 60,
    antiguedadMeses: 0,
    tieneVentas: false,
    ventasAnualesUF: 0,
    tieneInnovacion: false,
    esDeudorAlimentos: false,
    tieneDeudasMorosas: false,
  });

  const [fondoCalculadora, setFondoCalculadora] = useState<string>('capital-semilla-sercotec');
  const [filtroInstitucion, setFiltroInstitucion] = useState<'Todas' | InstitucionFondo>('Todas');
  const [busqueda, setBusqueda] = useState<string>('');
  const [estadoCopia, setEstadoCopia] = useState<string>('');

  const resultadoElegibilidad = useMemo(() => evaluarElegibilidadFondos(perfil), [perfil]);

  const fondosFiltrados = useMemo(() => {
    const q = normalizarTextoFondo(busqueda.trim());
    return FONDOS_CONCURSABLES_2027.filter((fondo) => {
      if (filtroInstitucion !== 'Todas' && fondo.institucion !== filtroInstitucion) {
        return false;
      }
      if (!q) return true;
      const texto = normalizarTextoFondo(
        `${fondo.nombre} ${fondo.institucion} ${fondo.perfilObjetivo} ${fondo.resumen}`,
      );
      return texto.includes(q);
    });
  }, [filtroInstitucion, busqueda]);

  const copiarResumenCompleto = async () => {
    const fondoActivo = getFondoBySlug(fondoCalculadora) ?? FONDOS_CONCURSABLES_2027[0];
    const calculo = calcularCofinanciamientoFondo({
      fondoSlug: fondoActivo.slug,
      montoSolicitadoClp: montoInicialFondo(fondoActivo.slug),
      liderazgoFemenino: perfil.genero === 'femenino',
      esContribuyenteIva: perfil.tipoPostulante === 'pyme_formalizada',
    });
    const texto = formatearResumenFondos(resultadoElegibilidad, calculo);
    try {
      await navigator.clipboard.writeText(texto);
      setEstadoCopia('Resumen de elegibilidad copiado al portapapeles.');
    } catch {
      setEstadoCopia('No pudimos copiar automáticamente en este navegador.');
    }
  };

  return (
    <div className="space-y-12">
      {/* 1. Simulador de Elegibilidad */}
      <section aria-labelledby="simulador-elegibilidad" className="space-y-5">
        <div className="max-w-3xl space-y-2">
          <h2 id="simulador-elegibilidad" className="text-2xl font-semibold text-slate-900">
            1. Simulador de elegibilidad (16 fondos 2027)
          </h2>
          <p className="leading-relaxed text-slate-700">
            Completa tu situación tributaria, tramo del Registro Social de Hogares y etapa del
            proyecto para ver a cuáles instrumentos de SERCOTEC, CORFO, FOSIS y GORE calificas hoy.
          </p>
        </div>

        <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-4 text-slate-900 sm:p-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Campo label="Situación tributaria / tipo de postulante">
              <select
                id={`${idBase}-tipo`}
                className={claseCampo}
                value={perfil.tipoPostulante}
                onChange={(e) => {
                  const tipo = e.target.value as TipoPostulante;
                  setPerfil((prev) => ({
                    ...prev,
                    tipoPostulante: tipo,
                    antiguedadMeses: tipo === 'pyme_formalizada' ? Math.max(prev.antiguedadMeses, 6) : 0,
                  }));
                  setEstadoCopia('');
                }}
              >
                <option value="persona_sin_inicio">
                  Persona natural SIN 1ª categoría SII
                </option>
                <option value="pyme_formalizada">
                  Pyme o persona CON 1ª categoría SII
                </option>
                <option value="organizacion_social">
                  Organización social sin fines de lucro
                </option>
              </select>
            </Campo>

            <Campo label="Género / liderazgo principal">
              <select
                id={`${idBase}-genero`}
                className={claseCampo}
                value={perfil.genero}
                onChange={(e) => {
                  setPerfil((prev) => ({ ...prev, genero: e.target.value as GeneroPostulante }));
                  setEstadoCopia('');
                }}
              >
                <option value="femenino">Femenino (activa Capital Abeja y bono CORFO)</option>
                <option value="masculino">Masculino</option>
                <option value="otro">Otro / no especifica</option>
              </select>
            </Campo>

            <Campo label="Tramo Registro Social de Hogares (RSH)">
              <select
                id={`${idBase}-rsh`}
                className={claseCampo}
                value={perfil.tramoRsh}
                onChange={(e) => {
                  setPerfil((prev) => ({
                    ...prev,
                    tramoRsh: Number(e.target.value) as TramoRsh,
                  }));
                  setEstadoCopia('');
                }}
              >
                <option value={40}>Hasta 40% (prioridad FOSIS Semilla)</option>
                <option value={50}>41% a 50%</option>
                <option value={60}>51% a 60% (límite FOSIS Emprendamos)</option>
                <option value={70}>61% a 70%</option>
                <option value={80}>71% a 80%</option>
                <option value={90}>81% a 90%</option>
                <option value={100}>91% a 100% o sin RSH</option>
              </select>
            </Campo>

            {perfil.tipoPostulante === 'pyme_formalizada' && (
              <>
                <Campo label="Antigüedad en 1ª categoría SII (meses)">
                  <input
                    id={`${idBase}-meses`}
                    type="number"
                    min={0}
                    max={600}
                    className={claseCampo}
                    value={perfil.antiguedadMeses}
                    onChange={(e) => {
                      setPerfil((prev) => ({
                        ...prev,
                        antiguedadMeses: Math.max(0, Number(e.target.value) || 0),
                      }));
                      setEstadoCopia('');
                    }}
                  />
                </Campo>

                <Campo label="Ventas netas anuales estimadas (UF)">
                  <input
                    id={`${idBase}-ventas-uf`}
                    type="number"
                    min={0}
                    max={500_000}
                    step={50}
                    className={claseCampo}
                    value={perfil.ventasAnualesUF}
                    onChange={(e) => {
                      const parsedUf = parseDecimalCL(e.target.value);
                      const uf = Math.max(0, Number.isFinite(parsedUf) ? parsedUf : 0);
                      setPerfil((prev) => ({
                        ...prev,
                        ventasAnualesUF: uf,
                        tieneVentas: uf > 0 ? true : prev.tieneVentas,
                      }));
                      setEstadoCopia('');
                    }}
                  />
                </Campo>
              </>
            )}

            <fieldset className="rounded-xl border border-slate-200 bg-white p-4 sm:col-span-2 lg:col-span-3">
              <legend className="px-1 text-sm font-semibold text-slate-900">
                Situación comercial y filtros legales
              </legend>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {perfil.tipoPostulante !== 'organizacion_social' && (
                  <>
                    <label className="flex min-h-11 items-center gap-3 text-sm font-medium text-slate-900">
                      <input
                        type="checkbox"
                        className="h-5 w-5 shrink-0 accent-blue-700"
                        checked={perfil.tieneVentas}
                        onChange={(e) => {
                          setPerfil((prev) => ({ ...prev, tieneVentas: e.target.checked }));
                          setEstadoCopia('');
                        }}
                      />
                      El negocio o proyecto ya registra ventas
                    </label>

                    <label className="flex min-h-11 items-center gap-3 text-sm font-medium text-slate-900">
                      <input
                        type="checkbox"
                        className="h-5 w-5 shrink-0 accent-blue-700"
                        checked={perfil.tieneInnovacion}
                        onChange={(e) => {
                          setPerfil((prev) => ({ ...prev, tieneInnovacion: e.target.checked }));
                          setEstadoCopia('');
                        }}
                      />
                      Incluye componente de innovación / escalamiento (CORFO)
                    </label>
                  </>
                )}

                <label className="flex min-h-11 items-center gap-3 text-sm font-medium text-red-900">
                  <input
                    type="checkbox"
                    className="h-5 w-5 shrink-0 accent-red-700"
                    checked={perfil.esDeudorAlimentos}
                    onChange={(e) => {
                      setPerfil((prev) => ({ ...prev, esDeudorAlimentos: e.target.checked }));
                      setEstadoCopia('');
                    }}
                  />
                  Inscripción vigente en Registro Nacional de Deudores de Alimentos
                </label>

                <label className="flex min-h-11 items-center gap-3 text-sm font-medium text-red-900">
                  <input
                    type="checkbox"
                    className="h-5 w-5 shrink-0 accent-red-700"
                    checked={Boolean(perfil.tieneDeudasMorosas)}
                    onChange={(e) => {
                      setPerfil((prev) => ({ ...prev, tieneDeudasMorosas: e.target.checked }));
                      setEstadoCopia('');
                    }}
                  />
                  Deudas tributarias, laborales o previsionales morosas
                </label>
              </div>
            </fieldset>
          </div>

          {/* Resumen de resultados */}
          <div aria-live="polite" className="mt-6 space-y-4 border-t border-blue-200 pt-5">
            {resultadoElegibilidad.alertasGlobales.length > 0 && (
              <div
                role="alert"
                className="space-y-2 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-950"
              >
                <p className="font-bold">Bloqueos detectados antes de postular:</p>
                <ul className="list-disc space-y-1 pl-5">
                  {resultadoElegibilidad.alertasGlobales.map((alerta) => (
                    <li key={alerta}>{alerta}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2 text-sm font-semibold">
                <span className="rounded-full border border-emerald-300 bg-emerald-100 px-3 py-1 text-emerald-900">
                  Califica: {resultadoElegibilidad.resumen.califica}
                </span>
                <span className="rounded-full border border-amber-300 bg-amber-100 px-3 py-1 text-amber-900">
                  Revisar bases: {resultadoElegibilidad.resumen.revisar}
                </span>
                <span className="rounded-full border border-slate-300 bg-slate-100 px-3 py-1 text-slate-800">
                  No califica: {resultadoElegibilidad.resumen.noCalifica}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={copiarResumenCompleto}
                  className="min-h-11 rounded-lg bg-blue-800 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"
                >
                  Copiar resumen
                </button>
                {estadoCopia && (
                  <span className="text-sm font-medium text-blue-900" role="status">
                    {estadoCopia}
                  </span>
                )}
              </div>
            </div>

            <ul className="grid gap-3 md:grid-cols-2">
              {resultadoElegibilidad.evaluaciones.map((item) => {
                const estilo = ESTILO_ESTADO[item.estado];
                return (
                  <li
                    key={item.fondo.slug}
                    className={`flex flex-col justify-between rounded-xl border bg-white p-4 ${estilo.borde}`}
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <span className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                            {item.fondo.institucion}
                          </span>
                          <h3 className="text-base font-semibold text-slate-900">
                            <Link
                              href={`/fondos-concursables/${item.fondo.slug}`}
                              className="text-blue-900 underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                            >
                              {item.fondo.nombre}
                            </Link>
                          </h3>
                        </div>
                        <span
                          className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${estilo.badge}`}
                        >
                          {estilo.etiqueta}
                        </span>
                      </div>

                      <p className="text-sm font-medium text-slate-900">
                        {item.montoMaxAplicableClp !== null
                          ? `Hasta ${formatCLP(item.montoMaxAplicableClp)}${
                              item.aplicaBonusFemenino ? ' (con liderazgo femenino 85%)' : ''
                            }`
                          : item.fondo.montoReferencialTexto}
                      </p>

                      <ul className="space-y-1 text-sm text-slate-700">
                        {item.motivos.slice(0, 2).map((motivo) => (
                          <li key={motivo}>• {motivo}</li>
                        ))}
                      </ul>

                      {item.alertas.length > 0 && item.estado !== 'no_califica' && (
                        <p className="rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs text-amber-950">
                          {item.alertas[0]}
                        </p>
                      )}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3 text-sm">
                      <Link
                        href={`/fondos-concursables/${item.fondo.slug}`}
                        className="font-semibold text-blue-800 underline underline-offset-4 hover:text-blue-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                      >
                        Ver requisitos y ficha
                      </Link>
                      {!item.fondo.esGarantia && (
                        <button
                          type="button"
                          onClick={() => {
                            setFondoCalculadora(item.fondo.slug);
                            const el = document.getElementById('calculadora-cofinanciamiento');
                            el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                          }}
                          className="min-h-8 rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-900 hover:bg-blue-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                        >
                          Simular aporte e IVA
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      {/* 2. Calculadora de Aporte Propio e IVA */}
      <section aria-labelledby="calculadora-cofinanciamiento" className="space-y-4">
        <div className="max-w-3xl space-y-2">
          <h2 id="calculadora-cofinanciamiento" className="text-2xl font-semibold text-slate-900">
            2. Calculadora de aporte propio e IVA (desembolso real de bolsillo)
          </h2>
          <p className="leading-relaxed text-slate-700">
            En fondos netos como SERCOTEC y CORFO, el Estado no subsidia el 19% de IVA. Simula
            cuánto dinero en efectivo necesitas reunir entre aporte empresarial e impuesto antes de
            adjudicar.
          </p>
        </div>

        <CalculadoraFondoIndividual
          key={fondoCalculadora}
          fondoSlug={fondoCalculadora}
          mostrarSelector
          alCambiarFondo={setFondoCalculadora}
        />
      </section>

      {/* 3. Directorio filtrable de los 16 fondos */}
      <section aria-labelledby="directorio-fondos" className="space-y-4">
        <div className="max-w-3xl space-y-2">
          <h2 id="directorio-fondos" className="text-2xl font-semibold text-slate-900">
            3. Directorio completo de fondos concursables 2027
          </h2>
          <p className="leading-relaxed text-slate-700">
            Filtra por organismo o busca por requisito para abrir la ficha detallada con pasos de
            postulación, cursos previos y preguntas frecuentes de cada programa.
          </p>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por institución">
          {INSTITUCIONES.map((inst) => {
            const activo = filtroInstitucion === inst;
            const total =
              inst === 'Todas'
                ? FONDOS_CONCURSABLES_2027.length
                : FONDOS_CONCURSABLES_2027.filter((f) => f.institucion === inst).length;
            return (
              <button
                key={inst}
                type="button"
                aria-pressed={activo}
                onClick={() => setFiltroInstitucion(inst)}
                className={`min-h-11 rounded-lg border px-3.5 py-2 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                  activo
                    ? 'border-blue-800 bg-blue-800 text-white'
                    : 'border-slate-300 bg-white text-slate-900 hover:border-blue-600'
                }`}
              >
                {inst} ({total})
              </button>
            );
          })}
        </div>

        <div className="max-w-md">
          <Campo label="Buscar fondo por nombre, rubro o requisito">
            <input
              id={`${idBase}-buscar`}
              type="search"
              placeholder="Ej: Semilla, mujeres, RSH 40%, almacenes, I+D, GORE"
              className={claseCampo}
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </Campo>
        </div>

        <p className="text-sm font-medium text-slate-700" aria-live="polite">
          {fondosFiltrados.length === 1
            ? '1 fondo concursable encontrado'
            : `${fondosFiltrados.length} fondos concursables encontrados`}
        </p>

        {fondosFiltrados.length === 0 ? (
          <p className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-700">
            No encontramos fondos con ese criterio. Prueba cambiando el filtro de institución o usando
            términos más generales.
          </p>
        ) : (
          <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
            {fondosFiltrados.map((fondo) => (
              <li key={fondo.slug}>
                <Link
                  href={`/fondos-concursables/${fondo.slug}`}
                  className="grid gap-2 px-4 py-4 hover:bg-blue-50/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-700 sm:grid-cols-[1fr_auto] sm:items-center"
                >
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                      {fondo.institucion} ·{' '}
                      {fondo.requierePrimeraCategoria === 'no'
                        ? 'Sin 1ª categoría SII'
                        : fondo.requierePrimeraCategoria === 'si'
                          ? 'Con 1ª categoría SII'
                          : fondo.requierePrimeraCategoria === 'organizacion'
                            ? 'Organizaciones sin fines de lucro'
                            : 'Con o sin 1ª categoría'}
                    </span>
                    <span className="mt-0.5 block text-base font-semibold text-blue-900">
                      {fondo.nombre}
                    </span>
                    <span className="mt-1 block text-sm text-slate-700">{fondo.resumen}</span>
                  </div>
                  <div className="text-sm font-semibold text-slate-900 sm:text-right">
                    {fondo.montoMaxClp !== null
                      ? `Hasta ${formatCLP(fondo.montoMaxClp)}`
                      : fondo.esGarantia
                        ? 'Aval estatal'
                        : 'Según bases regionales'}
                    <span className="mt-0.5 block text-xs font-normal text-slate-700">
                      {fondo.esGarantia ? 'Garantía bancaria' : fondo.cubreIva ? 'IVA incluido' : 'Neto (+ IVA 19%)'}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
