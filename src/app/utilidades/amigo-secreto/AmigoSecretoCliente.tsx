'use client';

import { useEffect, useState } from 'react';
import {
  MAX_PARTICIPANTES,
  codificarMensaje,
  decodificarMensaje,
  normalizarParticipantes,
  sortearAmigoSecreto,
  type Asignacion,
  type Exclusion,
  type MensajeAmigoSecreto,
} from '@/lib/calculations/amigo-secreto';
import { CLASE_BOTON, CLASE_BOTON_SECUNDARIO, CLASE_ETIQUETA, CLASE_INPUT, CLASE_TARJETA } from '../_components/estilos';

const RUTA = '/utilidades/amigo-secreto';

function parsearExclusiones(texto: string): Exclusion[] {
  return texto
    .split(/\r?\n/)
    .map((linea) => linea.split(/>|→/))
    .filter((partes) => partes.length === 2)
    .map(([de, a]) => ({ de: de.trim(), a: a.trim() }))
    .filter((ex) => ex.de && ex.a);
}

function Revelacion({ mensaje }: { mensaje: MensajeAmigoSecreto }) {
  const [visible, setVisible] = useState(false);
  return (
    <section className={CLASE_TARJETA} aria-labelledby="revelacion-amigo">
      <h2 id="revelacion-amigo" className="text-xl font-bold text-neutral-900">
        Hola, {mensaje.de}
      </h2>
      {mensaje.evento ? <p className="mt-1 text-neutral-600">{mensaje.evento}</p> : null}
      {visible ? (
        <div className="mt-5 rounded-2xl bg-neutral-900 p-6 text-center text-white" aria-live="polite">
          <p className="text-sm uppercase tracking-wide text-neutral-300">Te toca regalarle a</p>
          <p className="mt-2 text-3xl font-bold">{mensaje.para}</p>
          {mensaje.presupuesto ? <p className="mt-3 text-neutral-200">Presupuesto: {mensaje.presupuesto}</p> : null}
        </div>
      ) : (
        <button type="button" className={`${CLASE_BOTON} mt-5`} onClick={() => setVisible(true)}>
          Ver a quién le regalo
        </button>
      )}
      <p className="mt-5 text-sm text-neutral-600">
        No compartas este enlace: es solo para ti. <a className="font-semibold underline" href={RUTA}>Organizar otro sorteo</a>
      </p>
    </section>
  );
}

export default function AmigoSecretoCliente() {
  const [mensajeEnlace, setMensajeEnlace] = useState<MensajeAmigoSecreto | null>(null);
  const [enlaceInvalido, setEnlaceInvalido] = useState(false);
  const [nombres, setNombres] = useState('');
  const [exclusiones, setExclusiones] = useState('');
  const [evento, setEvento] = useState('Amigo secreto de Navidad');
  const [presupuesto, setPresupuesto] = useState('$10.000');
  const [evitarReciprocos, setEvitarReciprocos] = useState(true);
  const [resultado, setResultado] = useState<Asignacion[] | null>(null);
  const [error, setError] = useState('');
  const [copiado, setCopiado] = useState<string | null>(null);
  const [origen, setOrigen] = useState('');

  useEffect(() => {
    setOrigen(window.location.origin);
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const token = hashParams.get('t') ?? new URLSearchParams(window.location.search).get('t');
    if (!token) return;
    const mensaje = decodificarMensaje(token);
    if (mensaje) setMensajeEnlace(mensaje);
    else setEnlaceInvalido(true);
  }, []);

  if (mensajeEnlace) return <Revelacion mensaje={mensajeEnlace} />;

  const participantes = normalizarParticipantes(nombres.split(/\r?\n|,/));

  function sortear() {
    try {
      setError('');
      const asignacion = sortearAmigoSecreto({
        participantes,
        exclusiones: parsearExclusiones(exclusiones),
        evitarParesReciprocos: evitarReciprocos,
      });
      if (!asignacion) {
        setResultado(null);
        setError('Con esas exclusiones no hay una asignación posible. Quita alguna restricción e intenta de nuevo.');
        return;
      }
      setResultado(asignacion);
    } catch (e) {
      setResultado(null);
      setError(e instanceof Error ? e.message : 'No se pudo hacer el sorteo.');
    }
  }

  function enlacePara(a: Asignacion): string {
    const token = codificarMensaje({ de: a.quienRegala, para: a.recibe, evento: evento.trim() || undefined, presupuesto: presupuesto.trim() || undefined });
    return `${origen}${RUTA}#t=${token}`;
  }

  async function copiar(a: Asignacion) {
    try {
      await navigator.clipboard.writeText(enlacePara(a));
      setCopiado(a.quienRegala);
      window.setTimeout(() => setCopiado(null), 1500);
    } catch {
      setCopiado(null);
    }
  }

  return (
    <section className={CLASE_TARJETA} aria-labelledby="herramienta-amigo">
      <h2 id="herramienta-amigo" className="text-xl font-bold text-neutral-900">
        Organiza el sorteo
      </h2>
      {enlaceInvalido ? (
        <p className="mt-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-950">
          El enlace que abriste está incompleto o dañado. Pide a quien organizó el sorteo que te lo envíe de nuevo.
        </p>
      ) : null}
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className={`${CLASE_ETIQUETA} sm:col-span-2`}>
          Participantes (uno por línea, máximo {MAX_PARTICIPANTES})
          <textarea
            className={`${CLASE_INPUT} min-h-[10rem] resize-y`}
            value={nombres}
            onChange={(e) => setNombres(e.target.value)}
            placeholder={'Ana\nBenja\nCami\nDiego'}
          />
          <span className="mt-1 block text-xs text-neutral-500">{participantes.length} participantes</span>
        </label>
        <label className={CLASE_ETIQUETA}>
          Nombre del evento
          <input className={CLASE_INPUT} value={evento} onChange={(e) => setEvento(e.target.value)} maxLength={60} />
        </label>
        <label className={CLASE_ETIQUETA}>
          Presupuesto sugerido
          <input className={CLASE_INPUT} value={presupuesto} onChange={(e) => setPresupuesto(e.target.value)} maxLength={30} />
        </label>
        <label className={`${CLASE_ETIQUETA} sm:col-span-2`}>
          Exclusiones opcionales (una por línea, formato «Ana &gt; Benja» = Ana no le regala a Benja)
          <textarea
            className={`${CLASE_INPUT} min-h-[5rem] resize-y`}
            value={exclusiones}
            onChange={(e) => setExclusiones(e.target.value)}
            placeholder="Ana > Benja"
          />
        </label>
      </div>
      <label className="mt-4 inline-flex items-center gap-2 text-sm text-neutral-800">
        <input type="checkbox" checked={evitarReciprocos} onChange={(e) => setEvitarReciprocos(e.target.checked)} />
        Evitar que dos personas se regalen mutuamente
      </label>
      <div className="mt-5">
        <button type="button" className={CLASE_BOTON} onClick={sortear} disabled={participantes.length < 3}>
          Sortear
        </button>
      </div>
      <div className="mt-5" aria-live="polite">
        {error ? <p className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-950">{error}</p> : null}
        {resultado ? (
          <div>
            <p className="text-sm text-neutral-700">
              Envía a cada persona su enlace privado (por WhatsApp o correo). Así nadie, ni siquiera quien organiza, ve el resultado completo en pantalla.
            </p>
            <ul className="mt-3 space-y-2">
              {resultado.map((a) => (
                <li key={a.quienRegala} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-200 px-4 py-3">
                  <span className="font-semibold text-neutral-900">Enlace de {a.quienRegala}</span>
                  <button type="button" className={CLASE_BOTON_SECUNDARIO} onClick={() => copiar(a)}>
                    {copiado === a.quienRegala ? 'Copiado' : 'Copiar enlace'}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  );
}
