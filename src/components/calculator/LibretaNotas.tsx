'use client';

// ============================================
// Libreta de notas
// --------------------------------------------
// Un solo componente para tres páginas: promedio simple, notas con
// porcentajes y nota para aprobar. Cada una lo abre en su modo. Los ramos se
// guardan en localStorage y no salen del equipo. El cálculo vive en
// `@/lib/calculations/libreta-notas`.
// ============================================

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import Link from 'next/link';
import { Check, ClipboardPaste, Copy, Plus, Trash2, Undo2 } from 'lucide-react';
import DisclaimerYMYL from '@/components/DisclaimerYMYL';
import { trackEvents } from '@/lib/analytics';
import {
  calcularNotaNecesaria,
  formatNota,
  formatPorcentaje,
  leerLibretaGuardada,
  leerListaNotas,
  leerMeta,
  leerNota,
  leerPorcentaje,
  nombreRamo,
  ordenarNota,
  promedioGeneral,
  resumenParaCopiar,
  resumirRamo,
  type FilaLibreta,
  type LibretaGuardada,
  type ModoLibreta,
  type NotaNecesaria,
  type RamoLibreta,
} from '@/lib/calculations/libreta-notas';

const CLAVE_GUARDADO = 'calculachile_libreta_notas';
const FILAS_INICIALES: Record<ModoLibreta, number> = { promedio: 4, porcentajes: 4, examen: 1 };

const TITULO: Record<ModoLibreta, string> = {
  promedio: 'Tu promedio',
  porcentajes: 'Promedio con porcentajes',
  examen: 'La nota que necesitas',
};

const INSTRUCCION: Record<ModoLibreta, string> = {
  promedio: 'Escribe tus notas: 55 se lee como 5,5.',
  porcentajes: 'Escribe cada nota y cuánto vale. Deja la nota vacía si aún no la tienes.',
  examen: 'Escribe tu promedio de presentación, o todas tus notas y lo calculamos.',
};

/* ============================================
   Datos
   ============================================ */

function filaVacia(id: string): FilaLibreta {
  return { id, nombre: '', nota: '', porcentaje: '' };
}

function ramoVacio(id: string, modo: ModoLibreta): RamoLibreta {
  return {
    id,
    nombre: '',
    conPorcentajes: modo === 'porcentajes',
    filas: Array.from({ length: FILAS_INICIALES[modo] }, (_, i) => filaVacia(`${id}-${i + 1}`)),
    meta: '4,0',
    porcentajeExamen: '30',
    redondeo: 'decima',
  };
}

/** Mismos ids en el servidor y en el navegador para el primer dibujo. */
function libretaInicial(modo: ModoLibreta): LibretaGuardada {
  return { ramos: [ramoVacio('ramo-1', modo)], activo: 'ramo-1' };
}

function nuevoId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

const filaConDatos = (f: FilaLibreta) => Boolean(f.nombre || f.nota || f.porcentaje);
const ramoConPorcentajes = (r: RamoLibreta) => r.filas.some((f) => f.porcentaje.trim() !== '');
const ramoConDatos = (r: RamoLibreta) => r.nombre.trim() !== '' || r.filas.some(filaConDatos);

/** Los ramos sin porcentajes escritos se abren en el modo de la página. */
function abrirEnModo(libreta: LibretaGuardada, modo: ModoLibreta): LibretaGuardada {
  return {
    ...libreta,
    ramos: libreta.ramos.map((r) => ({
      ...r,
      conPorcentajes: ramoConPorcentajes(r) ? r.conPorcentajes : modo === 'porcentajes',
      filas: r.filas.length > 0 ? r.filas : [filaVacia(`${r.id}-1`)],
    })),
  };
}

const PARAMETROS_ENLACE = [
  ...Array.from({ length: 8 }, (_, i) => [`nota${i + 1}`, `peso${i + 1}`]).flat(),
  'promedioPresentacion',
  'ponderacionExamen',
  'notaAprobacion',
  'notaObjetivo',
  'redondeo',
];

/** Enlaces compartidos con la versión anterior (`?nota1=5.5&peso1=30`). */
function ramoDesdeEnlace(search: string, modo: ModoLibreta): RamoLibreta | null {
  const q = new URLSearchParams(search);
  const nota = (clave: string) => {
    const valor = leerNota(q.get(clave) ?? '');
    return valor === null || Number.isNaN(valor) ? '' : ordenarNota(q.get(clave) ?? '');
  };
  const porcentaje = (clave: string) => {
    const valor = leerPorcentaje(q.get(clave) ?? '');
    return valor === null || Number.isNaN(valor) || valor === 0 ? '' : formatPorcentaje(valor);
  };
  const id = `enlace-${nuevoId()}`;
  const filas = Array.from({ length: 8 }, (_, i): FilaLibreta => ({
    id: `${id}-${i + 1}`,
    nombre: '',
    nota: nota(`nota${i + 1}`),
    porcentaje: porcentaje(`peso${i + 1}`),
  })).filter(filaConDatos);
  const presentacion = nota('promedioPresentacion');
  if (filas.length === 0 && presentacion) {
    filas.push({ id: `${id}-1`, nombre: '', nota: presentacion, porcentaje: '' });
  }
  if (filas.length === 0) return null;
  const base = ramoVacio(id, modo);
  const redondeo = q.get('redondeo');
  return {
    ...base,
    filas,
    conPorcentajes: modo === 'porcentajes' || filas.some((f) => f.porcentaje !== ''),
    meta: nota('notaAprobacion') || nota('notaObjetivo') || base.meta,
    porcentajeExamen: porcentaje('ponderacionExamen') || base.porcentajeExamen,
    redondeo: redondeo === 'exacto' || redondeo === 'centesima' ? 'exacto' : 'decima',
  };
}

function quitarParametrosEnlace(): void {
  const url = new URL(window.location.href);
  PARAMETROS_ENLACE.forEach((clave) => url.searchParams.delete(clave));
  window.history.replaceState(window.history.state, '', url);
}

/* ============================================
   Piezas
   ============================================ */

const CAMPO =
  'block w-full min-w-0 min-h-12 scroll-mt-44 rounded-lg border bg-[var(--surface)] px-2.5 text-[var(--foreground)] placeholder:text-[var(--foreground-muted)] focus:outline-none focus:ring-2';
const CAMPO_OK =
  'border-[var(--border-strong)] focus:border-[var(--color-primary-500)] focus:ring-[var(--color-primary-500)]/30';
const CAMPO_ERROR =
  'border-[var(--color-error-500)] focus:border-[var(--color-error-500)] focus:ring-[var(--color-error-500)]/30';
const BOTON =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-4 text-sm font-semibold text-[var(--foreground)] hover:bg-[var(--background-secondary)]';
const ENLACE =
  'font-medium text-[var(--color-primary-600)] underline underline-offset-2 hover:no-underline';

const soloNumero = (texto: string, largo: number) => texto.replace(/[^\d.,]/g, '').slice(0, largo);
const conError = (valor: number | null) => valor !== null && Number.isNaN(valor);

function CampoCorto({
  id,
  etiqueta,
  valor,
  onChange,
  onBlur,
  error,
  sufijo,
}: {
  id: string;
  etiqueta: string;
  valor: string;
  onChange: (valor: string) => void;
  onBlur?: () => void;
  error: string | null;
  sufijo?: string;
}) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-[var(--foreground)]">
        {etiqueta}
      </label>
      <div className="relative">
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={valor}
          onChange={(e) => onChange(soloNumero(e.target.value, 5))}
          onBlur={onBlur}
          aria-invalid={error !== null}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`${CAMPO} ${error ? CAMPO_ERROR : CAMPO_OK} text-lg tabular-nums`}
        />
        {sufijo && (
          <span
            aria-hidden
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--foreground-secondary)]"
          >
            {sufijo}
          </span>
        )}
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs text-[var(--color-error-600)]">
          {error}
        </p>
      )}
    </div>
  );
}

function RespuestaNecesaria({ necesaria }: { necesaria: NotaNecesaria }) {
  const imposible = necesaria.estado === 'imposible';
  return (
    <div
      className={`rounded-xl p-4 ${
        imposible ? 'bg-[var(--color-error-50)]' : 'bg-[var(--color-primary-50)]'
      }`}
    >
      <p
        className={`text-xl font-bold ${
          imposible ? 'text-[var(--color-error-600)]' : 'text-[var(--color-primary-800)]'
        }`}
      >
        {necesaria.titulo}
      </p>
      <p className="mt-1 text-sm leading-relaxed text-[var(--foreground)]">{necesaria.detalle}</p>
      {necesaria.otraRegla && (
        <p className="mt-1 text-sm leading-relaxed text-[var(--foreground-secondary)]">
          {necesaria.otraRegla}
        </p>
      )}
    </div>
  );
}

const ENLACES_OTRAS_PAGINAS: Record<ModoLibreta, ReactNode> = {
  promedio: (
    <>
      ¿Tus pruebas valen distinto? Usa{' '}
      <Link href="/calculadoras/calculadora-notas-con-porcentajes" className={ENLACE}>
        notas con porcentajes
      </Link>
      . ¿Te falta el examen? Mira{' '}
      <Link href="/calculadoras/calculadora-nota-para-aprobar" className={ENLACE}>
        qué nota necesitas
      </Link>
      .
    </>
  ),
  porcentajes: (
    <>
      ¿Todas valen lo mismo? Usa el{' '}
      <Link href="/calculadoras/calculadora-promedio-notas" className={ENLACE}>
        promedio simple
      </Link>
      . ¿Te falta el examen? Mira{' '}
      <Link href="/calculadoras/calculadora-nota-para-aprobar" className={ENLACE}>
        qué nota necesitas
      </Link>
      .
    </>
  ),
  examen: (
    <>
      ¿Aún no sabes con qué promedio te presentas? Calcula tu{' '}
      <Link href="/calculadoras/calculadora-promedio-notas" className={ENLACE}>
        promedio simple
      </Link>{' '}
      o tus{' '}
      <Link href="/calculadoras/calculadora-notas-con-porcentajes" className={ENLACE}>
        notas con porcentajes
      </Link>
      .
    </>
  ),
};

/* ============================================
   Componente
   ============================================ */

interface LibretaNotasProps {
  modo: ModoLibreta;
  /** Id del catálogo, para las métricas que ya existen. */
  calculatorId: string;
}

export default function LibretaNotas({ modo, calculatorId }: LibretaNotasProps) {
  const [libreta, setLibreta] = useState<LibretaGuardada>(() => libretaInicial(modo));
  const [cargada, setCargada] = useState(false);
  const [sinGuardar, setSinGuardar] = useState(false);
  const [verExamen, setVerExamen] = useState(modo === 'examen');
  const [pegando, setPegando] = useState(false);
  const [textoPegado, setTextoPegado] = useState('');
  const [mensaje, setMensaje] = useState<{ texto: string; previa?: LibretaGuardada } | null>(null);
  const [copiado, setCopiado] = useState<'no' | 'si' | 'manual'>('no');
  const [anuncio, setAnuncio] = useState('');
  const porEnfocar = useRef<string | null>(null);
  const empezo = useRef(false);
  const termino = useRef(false);

  // Lo guardado y los enlaces antiguos solo existen en el navegador.
  useEffect(() => {
    let guardada: LibretaGuardada | null = null;
    try {
      guardada = leerLibretaGuardada(window.localStorage.getItem(CLAVE_GUARDADO));
    } catch {
      setSinGuardar(true);
    }
    const enlazado = ramoDesdeEnlace(window.location.search, modo);
    if (enlazado) quitarParametrosEnlace();
    if (guardada || enlazado) {
      const base = guardada ? abrirEnModo(guardada, modo) : null;
      setLibreta(
        enlazado
          ? { ramos: [...(base?.ramos ?? []), enlazado], activo: enlazado.id }
          : (base ?? libretaInicial(modo)),
      );
    }
    setCargada(true);
  }, [modo]);

  useEffect(() => {
    if (!cargada) return;
    try {
      if (libreta.ramos.some(ramoConDatos)) {
        window.localStorage.setItem(CLAVE_GUARDADO, JSON.stringify(libreta));
      } else {
        window.localStorage.removeItem(CLAVE_GUARDADO);
      }
      setSinGuardar(false);
    } catch {
      setSinGuardar(true);
    }
  }, [libreta, cargada]);

  // Lleva el foco a la fila recién creada.
  useEffect(() => {
    if (!porEnfocar.current) return;
    document.getElementById(porEnfocar.current)?.focus();
    porEnfocar.current = null;
  });

  const indiceActivo = Math.max(
    0,
    libreta.ramos.findIndex((r) => r.id === libreta.activo),
  );
  const ramo = libreta.ramos[indiceActivo];
  const resumenes = useMemo(() => libreta.ramos.map(resumirRamo), [libreta.ramos]);
  const resumen = resumenes[indiceActivo];
  const general = promedioGeneral(resumenes);
  const meta = leerMeta(ramo.meta);
  const metaConError = conError(leerNota(ramo.meta));
  const porcentajeExamen = leerPorcentaje(ramo.porcentajeExamen);
  const pesoExamen = porcentajeExamen !== null && porcentajeExamen > 0 ? porcentajeExamen : 0;
  const examenValido = pesoExamen > 0;

  const necesaria = (objetivo: number, porcentaje: number, donde: string) =>
    resumen.promedioExacto === null
      ? null
      : calcularNotaNecesaria({
          promedio: resumen.promedioExacto,
          porcentaje,
          meta: objetivo,
          redondeo: ramo.redondeo,
          donde,
        });
  const enExamen = verExamen && examenValido ? necesaria(meta, pesoExamen, 'en el examen') : null;
  const enPendiente =
    !verExamen && resumen.pendiente > 0
      ? necesaria(
          meta,
          resumen.pendiente,
          `en el ${formatPorcentaje(resumen.pendiente)}% que falta`,
        )
      : null;

  const etiquetaPrincipal = enExamen
    ? 'Necesitas en el examen'
    : resumen.ponderado && resumen.pendiente > 0
      ? 'Promedio hasta ahora'
      : 'Promedio';
  const valorPrincipal = enExamen
    ? enExamen.nota === null
      ? 'más de 7,0'
      : formatNota(enExamen.nota)
    : resumen.promedioTexto;
  const colorPrincipal =
    resumen.promedio === null
      ? 'text-[var(--foreground-secondary)]'
      : (enExamen ? enExamen.estado !== 'imposible' : resumen.aprueba)
        ? 'text-[var(--color-primary-600)]'
        : 'text-[var(--color-error-600)]';
  const notasTexto =
    resumen.consideradas === 1 ? '1 nota' : `${resumen.consideradas} notas`;
  const exactoTexto =
    resumen.promedioExacto === null
      ? ''
      : String(resumen.promedioExacto).replace('.', ',');
  const lineaPrincipal =
    resumen.promedio === null
      ? 'Se calcula mientras escribes'
      : enExamen
        ? `Te presentas con ${exactoTexto} · meta ${ordenarNota(String(meta))}`
        : `${notasTexto} · exacto ${exactoTexto} · ${resumen.aprueba ? 'alcanza' : 'bajo'} el 4,0`;

  // El lector de pantalla oye el resultado al dejar de escribir, no en cada tecla.
  const textoAnuncio =
    resumen.promedio === null
      ? ''
      : [
          `${etiquetaPrincipal}: ${valorPrincipal}.`,
          enPendiente ? `${enPendiente.titulo} en lo que falta.` : '',
          resumen.aviso?.tono === 'alerta' ? resumen.aviso.texto : '',
        ].join(' ');
  useEffect(() => {
    const espera = window.setTimeout(() => setAnuncio(textoAnuncio), 900);
    return () => window.clearTimeout(espera);
  }, [textoAnuncio]);

  useEffect(() => {
    if (!empezo.current || termino.current || resumen.promedio === null) return;
    termino.current = true;
    trackEvents.calculatorCompleted(calculatorId);
  }, [resumen.promedio, calculatorId]);

  /** Toda edición pasa por aquí. Con `aviso` se puede deshacer. */
  const editar = (siguiente: LibretaGuardada, aviso?: string) => {
    if (!empezo.current) {
      empezo.current = true;
      trackEvents.calculatorStarted(calculatorId);
    }
    setMensaje(aviso ? { texto: aviso, previa: libreta } : null);
    setCopiado('no');
    setLibreta(siguiente);
  };
  const editarRamo = (cambio: Partial<RamoLibreta>, aviso?: string) =>
    editar(
      {
        ...libreta,
        ramos: libreta.ramos.map((r) => (r.id === ramo.id ? { ...r, ...cambio } : r)),
      },
      aviso,
    );
  /** Deja «55» escrito «5,5» al salir del campo; no cuenta como edición. */
  const ordenarRamo = (cambio: (r: RamoLibreta) => RamoLibreta) =>
    setLibreta((actual) => ({
      ...actual,
      ramos: actual.ramos.map((r) => (r.id === ramo.id ? cambio(r) : r)),
    }));
  const ordenarFila = (id: string) =>
    ordenarRamo((r) => ({
      ...r,
      filas: r.filas.map((f) => (f.id === id ? { ...f, nota: ordenarNota(f.nota) } : f)),
    }));
  const ordenarMeta = () => ordenarRamo((r) => ({ ...r, meta: ordenarNota(r.meta) || '4,0' }));
  const editarFila = (id: string, cambio: Partial<FilaLibreta>) =>
    editarRamo({ filas: ramo.filas.map((f) => (f.id === id ? { ...f, ...cambio } : f)) });

  const agregarFila = () => {
    const fila = filaVacia(nuevoId());
    porEnfocar.current = `nota-${fila.id}`;
    editarRamo({ filas: [...ramo.filas, fila] });
  };
  const quitarFila = (id: string) => {
    const indice = ramo.filas.findIndex((f) => f.id === id);
    const filas = ramo.filas.filter((f) => f.id !== id);
    const destino = filas[Math.min(indice, filas.length - 1)];
    porEnfocar.current = destino ? `nota-${destino.id}` : 'agregar-nota';
    editarRamo({ filas }, filaConDatos(ramo.filas[indice]) ? 'Nota quitada.' : undefined);
  };

  const agregarLista = (texto: string): boolean => {
    const { filas, ignorados } = leerListaNotas(texto, ramo.conPorcentajes);
    const noLeidos =
      ignorados.length > 0
        ? ` No son notas de 1,0 a 7,0: ${ignorados.slice(0, 5).join('; ')}.`
        : '';
    if (filas.length === 0) {
      setMensaje({ texto: `No encontré notas en ese texto.${noLeidos}` });
      return false;
    }
    editarRamo(
      {
        conPorcentajes: ramo.conPorcentajes || filas.some((f) => f.porcentaje !== ''),
        filas: [
          ...ramo.filas.filter(filaConDatos),
          ...filas.map((f) => ({ ...f, id: nuevoId() })),
        ],
      },
      `${filas.length === 1 ? 'Agregué 1 nota.' : `Agregué ${filas.length} notas.`}${noLeidos}`,
    );
    return true;
  };

  const agregarRamo = () => {
    const nuevo = ramoVacio(nuevoId(), modo);
    porEnfocar.current = `nota-${nuevo.filas[0].id}`;
    editar({ ramos: [...libreta.ramos, nuevo], activo: nuevo.id });
  };
  const quitarRamo = () => {
    const ramos = libreta.ramos.filter((r) => r.id !== ramo.id);
    const siguiente = ramos[Math.min(indiceActivo, ramos.length - 1)];
    porEnfocar.current = 'agregar-nota';
    editar({ ramos, activo: siguiente.id }, `${nombreRamo(ramo, indiceActivo)} borrado.`);
  };

  const irSiguiente = (e: KeyboardEvent<HTMLInputElement>, indice: number, campo: 'nota' | 'porcentaje') => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    if (campo === 'nota' && ramo.conPorcentajes) {
      document.getElementById(`porcentaje-${ramo.filas[indice].id}`)?.focus();
      return;
    }
    const siguiente = ramo.filas[indice + 1];
    if (siguiente) document.getElementById(`nota-${siguiente.id}`)?.focus();
    else agregarFila();
  };

  const textoCopia = resumenParaCopiar(libreta.ramos, verExamen);
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(textoCopia);
      setCopiado('si');
      trackEvents.resultCopied(calculatorId);
    } catch {
      setCopiado('manual');
    }
  };

  const columnas = ramo.conPorcentajes
    ? 'grid-cols-[minmax(0,1fr)_4.25rem_4.25rem_2.75rem]'
    : 'grid-cols-[minmax(0,1fr)_5.5rem_2.75rem]';
  const avisoNotas =
    resumen.invalidas > 0
      ? 'Revisa lo marcado en rojo: las notas van de 1,0 a 7,0 y los porcentajes, de 0 a 100. Mientras tanto no cuenta.'
      : null;
  const errorMeta = metaConError ? 'Usa una nota de 1,0 a 7,0.' : null;
  const cambiarMeta = (valor: string) => editarRamo({ meta: valor });
  const otrasMetas = enExamen ? [4, 5, 6].filter((m) => m !== meta) : [];

  return (
    <section
      id="calculator-form"
      aria-labelledby="libreta-titulo"
      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm"
    >
      {/* El resultado queda a la vista sobre el teclado del teléfono. */}
      <div className="sticky top-16 z-20 flex min-h-[5.5rem] items-center justify-between gap-3 rounded-t-2xl border-b border-[var(--border)] bg-[var(--surface)] px-4 py-3 md:px-6">
        <div className="min-w-0">
          <h2 id="libreta-titulo" className="text-base font-semibold leading-snug text-[var(--foreground)] md:text-lg">
            {TITULO[modo]}
          </h2>
          <p className="mt-0.5 min-h-[2.1rem] text-xs leading-snug text-[var(--foreground-secondary)] sm:min-h-0 sm:text-sm">
            {lineaPrincipal}
          </p>
        </div>
        <div className="flex-none text-right">
          <p className="text-xs text-[var(--foreground-secondary)]">{etiquetaPrincipal}</p>
          <p
            className={`whitespace-nowrap font-bold leading-none tabular-nums ${colorPrincipal} ${
              valorPrincipal.length > 5 ? 'text-2xl' : 'text-4xl'
            }`}
          >
            {valorPrincipal}
          </p>
        </div>
      </div>
      <p className="sr-only" role="status">
        {anuncio}
      </p>

      <div className="space-y-5 p-4 md:p-6">
        {/* Con un solo ramo, lo primero que se ve son las notas. */}
        {libreta.ramos.length > 1 && (
          <div>
            <div role="group" aria-label="Tus ramos" className="flex flex-wrap gap-2">
              {libreta.ramos.map((r, i) => (
                <button
                  key={r.id}
                  type="button"
                  aria-pressed={r.id === ramo.id}
                  onClick={() => {
                    setMensaje(null);
                    setLibreta({ ...libreta, activo: r.id });
                  }}
                  className={`inline-flex min-h-12 max-w-full items-center gap-2 rounded-lg border px-3 text-sm ${
                    r.id === ramo.id
                      ? 'border-[var(--color-primary-500)] bg-[var(--color-primary-50)] font-semibold text-[var(--foreground)]'
                      : 'border-[var(--border-strong)] bg-[var(--surface)] text-[var(--foreground)] hover:bg-[var(--background-secondary)]'
                  }`}
                >
                  <span className="truncate">{nombreRamo(r, i)}</span>
                  <span className="tabular-nums">{resumenes[i].promedioTexto}</span>
                </button>
              ))}
            </div>
            {general !== null && (
              <p className="mt-2 text-sm text-[var(--foreground-secondary)]">
                Promedio de tus ramos:{' '}
                <strong className="tabular-nums text-[var(--foreground)]">{formatNota(general)}</strong>,
                si todos valen lo mismo.
              </p>
            )}
          </div>
        )}

        {/* Notas */}
        <div>
          <p id="libreta-instruccion" className="text-sm leading-relaxed text-[var(--foreground-secondary)]">
            {INSTRUCCION[modo]}
          </p>
          <div role="group" aria-label="Cuánto vale cada nota" className="mt-3 grid grid-cols-2 gap-2">
            {[false, true].map((conPorcentajes) => (
              <button
                key={String(conPorcentajes)}
                type="button"
                aria-pressed={ramo.conPorcentajes === conPorcentajes}
                onClick={() => editarRamo({ conPorcentajes })}
                className={`min-h-12 rounded-lg border px-2 text-sm ${
                  ramo.conPorcentajes === conPorcentajes
                    ? 'border-[var(--color-primary-500)] bg-[var(--color-primary-50)] font-semibold text-[var(--foreground)]'
                    : 'border-[var(--border-strong)] bg-[var(--surface)] text-[var(--foreground)] hover:bg-[var(--background-secondary)]'
                }`}
              >
                {conPorcentajes ? 'Con porcentajes' : 'Valen lo mismo'}
              </button>
            ))}
          </div>

          <div
            aria-hidden
            className={`mt-4 grid ${columnas} gap-1.5 text-xs font-medium text-[var(--foreground-secondary)]`}
          >
            <span>Evaluación</span>
            <span>Nota</span>
            {ramo.conPorcentajes && <span>Vale %</span>}
            <span />
          </div>
          <ul className="mt-1 space-y-2">
            {ramo.filas.map((fila, i) => {
              const nombre = fila.nombre.trim() || `Nota ${i + 1}`;
              const notaMala = conError(leerNota(fila.nota));
              const pesoMalo = conError(leerPorcentaje(fila.porcentaje));
              return (
                <li key={fila.id} className={`grid ${columnas} items-center gap-1.5`}>
                  <input
                    type="text"
                    autoComplete="off"
                    maxLength={40}
                    aria-label={`Nombre de la evaluación ${i + 1}`}
                    value={fila.nombre}
                    onChange={(e) => editarFila(fila.id, { nombre: e.target.value })}
                    placeholder={modo === 'examen' && ramo.filas.length === 1 ? 'Presentación' : `Nota ${i + 1}`}
                    className={`${CAMPO} ${CAMPO_OK} text-base`}
                  />
                  <input
                    id={`nota-${fila.id}`}
                    type="text"
                    inputMode="decimal"
                    enterKeyHint="next"
                    autoComplete="off"
                    aria-label={`${nombre}: nota`}
                    aria-invalid={notaMala}
                    aria-describedby={notaMala ? 'libreta-aviso' : 'libreta-instruccion'}
                    value={fila.nota}
                    onChange={(e) => editarFila(fila.id, { nota: soloNumero(e.target.value, 5) })}
                    onBlur={() => ordenarFila(fila.id)}
                    onKeyDown={(e) => irSiguiente(e, i, 'nota')}
                    onPaste={(e) => {
                      const pegado = e.clipboardData.getData('text');
                      const { filas } = leerListaNotas(pegado, ramo.conPorcentajes);
                      const unaSolaNota =
                        filas.length < 2 && !filas[0]?.porcentaje && !filas[0]?.nombre;
                      if (unaSolaNota) return;
                      e.preventDefault();
                      agregarLista(pegado);
                    }}
                    className={`${CAMPO} ${notaMala ? CAMPO_ERROR : CAMPO_OK} text-center text-lg font-semibold tabular-nums`}
                  />
                  {ramo.conPorcentajes && (
                    <input
                      id={`porcentaje-${fila.id}`}
                      type="text"
                      inputMode="decimal"
                      enterKeyHint="next"
                      autoComplete="off"
                      aria-label={`${nombre}: porcentaje`}
                      aria-invalid={pesoMalo}
                      aria-describedby={pesoMalo ? 'libreta-aviso' : undefined}
                      value={fila.porcentaje}
                      onChange={(e) => editarFila(fila.id, { porcentaje: soloNumero(e.target.value, 6) })}
                      onKeyDown={(e) => irSiguiente(e, i, 'porcentaje')}
                      className={`${CAMPO} ${pesoMalo ? CAMPO_ERROR : CAMPO_OK} text-center text-lg tabular-nums`}
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => quitarFila(fila.id)}
                    aria-label={`Quitar ${nombre}`}
                    className="grid h-12 w-11 place-items-center rounded-lg text-[var(--foreground-secondary)] hover:bg-[var(--background-secondary)] hover:text-[var(--foreground)]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden />
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <button id="agregar-nota" type="button" onClick={agregarFila} className={BOTON}>
              <Plus className="h-4 w-4" aria-hidden />
              Agregar nota
            </button>
            <button
              type="button"
              aria-expanded={pegando}
              aria-controls="libreta-pegar"
              onClick={() => {
                if (!pegando) porEnfocar.current = 'libreta-lista';
                setPegando(!pegando);
              }}
              className={BOTON}
            >
              <ClipboardPaste className="h-4 w-4" aria-hidden />
              Pegar lista
            </button>
          </div>

          <div id="libreta-pegar" hidden={!pegando} className="mt-3">
            <label htmlFor="libreta-lista" className="mb-1 block text-sm font-medium text-[var(--foreground)]">
              Pega tus notas, seguidas o una por línea
            </label>
            <textarea
              id="libreta-lista"
              rows={4}
              value={textoPegado}
              onChange={(e) => setTextoPegado(e.target.value)}
              placeholder={'5,5 6,0 43\nPrueba 1: 5,5 30%'}
              className={`${CAMPO} ${CAMPO_OK} py-2 text-base`}
            />
            <button
              type="button"
              disabled={textoPegado.trim() === ''}
              onClick={() => {
                if (!agregarLista(textoPegado)) return;
                setTextoPegado('');
                setPegando(false);
                porEnfocar.current = 'agregar-nota';
              }}
              className="btn-primary mt-2 min-h-12 w-full sm:w-auto"
            >
              Agregar a la libreta
            </button>
          </div>

          {/* Alto reservado: los avisos no mueven lo que viene abajo. */}
          <div id="libreta-aviso" className="mt-3 min-h-[4.5rem] space-y-1 text-sm leading-relaxed">
            {avisoNotas && <p className="text-[var(--color-error-600)]">{avisoNotas}</p>}
            {resumen.aviso && (
              <p
                className={
                  resumen.aviso.tono === 'alerta'
                    ? 'font-medium text-[var(--color-warning-700)]'
                    : 'text-[var(--foreground-secondary)]'
                }
              >
                {resumen.aviso.texto}
              </p>
            )}
            {!ramo.conPorcentajes && ramoConPorcentajes(ramo) && (
              <p className="font-medium text-[var(--color-warning-700)]">
                Escribiste porcentajes en este ramo, pero ahora no se usan: todas las notas valen lo mismo.
              </p>
            )}
            <div role="status">
              {mensaje && (
                <p className="flex flex-wrap items-center gap-x-3 text-[var(--foreground)]">
                  {mensaje.texto}
                  {mensaje.previa && (
                    <button
                      type="button"
                      onClick={() => {
                        if (mensaje.previa) setLibreta(mensaje.previa);
                        setMensaje(null);
                        porEnfocar.current = 'agregar-nota';
                      }}
                      className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-[var(--color-primary-600)] underline underline-offset-2"
                    >
                      <Undo2 className="h-4 w-4" aria-hidden />
                      Deshacer
                    </button>
                  )}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Lo que falta del ramo */}
        {!verExamen && resumen.pendiente > 0 && enPendiente && (
          <div className="space-y-3 border-t border-[var(--border)] pt-5">
            <h3 className="text-base font-semibold text-[var(--foreground)]">
              ¿Qué nota necesitas en el {formatPorcentaje(resumen.pendiente)}% que falta?
            </h3>
            <div className="max-w-[12rem]">
              <CampoCorto
                id="libreta-meta"
                etiqueta="Quiero terminar con"
                valor={ramo.meta}
                onChange={cambiarMeta}
                onBlur={ordenarMeta}
                error={errorMeta}
              />
            </div>
            <RespuestaNecesaria necesaria={enPendiente} />
          </div>
        )}

        {/* Examen */}
        <div className="border-t border-[var(--border)] pt-5">
          {modo === 'examen' ? (
            <h3 className="text-base font-semibold text-[var(--foreground)]">Tu examen</h3>
          ) : (
            <button
              type="button"
              aria-expanded={verExamen}
              aria-controls="libreta-examen"
              onClick={() => {
                setCopiado('no');
                setVerExamen(!verExamen);
              }}
              className={`${BOTON} w-full sm:w-auto`}
            >
              {verExamen ? 'Quitar el examen' : 'Tengo examen: ¿qué nota necesito?'}
            </button>
          )}
          <div id="libreta-examen" hidden={!verExamen} className="mt-3 space-y-3">
            <div className="grid max-w-md grid-cols-2 gap-3">
              <CampoCorto
                id="libreta-porcentaje-examen"
                etiqueta="El examen vale"
                valor={ramo.porcentajeExamen}
                onChange={(valor) => editarRamo({ porcentajeExamen: valor })}
                error={examenValido ? null : 'Escribe un porcentaje de 1 a 100.'}
                sufijo="%"
              />
              <CampoCorto
                id="libreta-meta-examen"
                etiqueta="Quiero terminar con"
                valor={ramo.meta}
                onChange={cambiarMeta}
                onBlur={ordenarMeta}
                error={errorMeta}
              />
            </div>
            <p className="text-sm leading-relaxed text-[var(--foreground-secondary)]">
              Para aprobar es 4,0. Si buscas eximirte, escribe la nota que pide tu ramo, por ejemplo 5,0.
            </p>
            <div className="min-h-[7rem]">
              {enExamen ? (
                <RespuestaNecesaria necesaria={enExamen} />
              ) : (
                <p className="rounded-xl bg-[var(--background-secondary)] p-4 text-sm text-[var(--foreground-secondary)]">
                  Escribe arriba tu promedio de presentación para ver la nota que necesitas.
                </p>
              )}
            </div>
            {otrasMetas.length > 0 && examenValido && (
              <ul className="space-y-1 text-sm text-[var(--foreground-secondary)]">
                {otrasMetas.map((objetivo) => {
                  const n = necesaria(objetivo, pesoExamen, 'en el examen');
                  if (!n) return null;
                  return (
                    <li key={objetivo}>
                      Para terminar con {formatNota(objetivo)}:{' '}
                      <strong className="text-[var(--foreground)]">
                        {n.nota === null
                          ? 'no alcanza ni con un 7,0'
                          : n.estado === 'ya-aprobado'
                            ? 'basta un 1,0'
                            : formatNota(n.nota)}
                      </strong>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        <div className="border-t border-[var(--border)] pt-5">
          <label htmlFor="libreta-redondeo" className="mb-1 block text-sm font-medium text-[var(--foreground)]">
            Cómo aproxima tu ramo
          </label>
          <select
            id="libreta-redondeo"
            value={ramo.redondeo}
            onChange={(e) => editarRamo({ redondeo: e.target.value === 'exacto' ? 'exacto' : 'decima' })}
            className={`${CAMPO} ${CAMPO_OK} max-w-md text-base`}
          >
            <option value="decima">A la décima: 3,95 sube a 4,0</option>
            <option value="exacto">No aproxima: exige 4,00</option>
          </select>
        </div>

        <div className="border-t border-[var(--border)] pt-5">
          <label htmlFor="nombre-ramo" className="mb-1 block text-sm font-medium text-[var(--foreground)]">
            Nombre del ramo (opcional)
          </label>
          <div className="flex flex-wrap gap-2">
            <input
              id="nombre-ramo"
              type="text"
              autoComplete="off"
              maxLength={40}
              value={ramo.nombre}
              onChange={(e) => editarRamo({ nombre: e.target.value })}
              placeholder={`Ramo ${indiceActivo + 1}`}
              className={`${CAMPO} ${CAMPO_OK} text-base sm:max-w-xs`}
            />
            <button type="button" onClick={agregarRamo} className={BOTON}>
              <Plus className="h-4 w-4" aria-hidden />
              Agregar otro ramo
            </button>
            {libreta.ramos.length > 1 && (
              <button type="button" onClick={quitarRamo} className={BOTON}>
                <Trash2 className="h-4 w-4" aria-hidden />
                Borrar este
              </button>
            )}
          </div>
        </div>

        {/* Copiar y guardar */}
        <div className="space-y-3 border-t border-[var(--border)] pt-5">
          <button
            type="button"
            onClick={copiar}
            disabled={textoCopia === ''}
            className="btn-primary min-h-12 w-full sm:w-auto"
          >
            {copiado === 'si' ? (
              <Check className="h-4 w-4" aria-hidden />
            ) : (
              <Copy className="h-4 w-4" aria-hidden />
            )}
            <span aria-live="polite">{copiado === 'si' ? 'Resumen copiado' : 'Copiar resumen'}</span>
          </button>
          {copiado === 'manual' && (
            <div>
              <label htmlFor="libreta-resumen" className="mb-1 block text-sm font-medium text-[var(--foreground)]">
                Tu navegador no dejó copiar. Selecciona el texto:
              </label>
              <textarea
                id="libreta-resumen"
                readOnly
                rows={6}
                value={textoCopia}
                onFocus={(e) => e.currentTarget.select()}
                className={`${CAMPO} ${CAMPO_OK} py-2 text-base`}
              />
            </div>
          )}
          <p className="text-sm leading-relaxed text-[var(--foreground-secondary)]">
            {sinGuardar
              ? 'Tu navegador no permite guardar: las notas se borrarán al cerrar esta página.'
              : 'Tus ramos quedan guardados solo en este equipo. No se envían a ningún lado.'}
          </p>
          {libreta.ramos.some(ramoConDatos) && (
            <button
              type="button"
              onClick={() => {
                porEnfocar.current = 'agregar-nota';
                editar(libretaInicial(modo), 'Libreta borrada.');
              }}
              className="inline-flex min-h-11 items-center text-sm font-medium text-[var(--color-error-600)] underline underline-offset-2"
            >
              Borrar toda la libreta
            </button>
          )}
          <p className="text-sm leading-relaxed text-[var(--foreground)]">{ENLACES_OTRAS_PAGINAS[modo]}</p>
          <DisclaimerYMYL organismo="tu establecimiento según su reglamento de evaluación" />
        </div>
      </div>
    </section>
  );
}
