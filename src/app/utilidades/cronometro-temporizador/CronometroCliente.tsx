'use client';

import { useEffect, useState } from 'react';
import { duracionTemporizador, fasePomodoro, formatearCronometro, type FasePomodoro } from '@/lib/calculations/cronometro';
import { CLASE_BOTON, CLASE_BOTON_SECUNDARIO, CLASE_ETIQUETA, CLASE_INPUT, CLASE_TARJETA } from '../_components/estilos';

type Modo = 'cronometro' | 'temporizador' | 'pomodoro';

const NOMBRE_FASE: Record<FasePomodoro, string> = {
  trabajo: 'Concentración',
  'pausa-corta': 'Pausa corta',
  'pausa-larga': 'Pausa larga',
};

function sonar() {
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    [0, 0.35, 0.7].forEach((t) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.25, ctx.currentTime + t);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.3);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + t);
      osc.stop(ctx.currentTime + t + 0.3);
    });
    window.setTimeout(() => void ctx.close(), 1500);
  } catch {
    // Sin audio disponible: el aviso visual basta.
  }
}

/** Reloj que avanza con Date.now() para no desfasarse si la pestaña se duerme. */
function useTic(activo: boolean): number {
  const [ahora, setAhora] = useState(() => Date.now());
  useEffect(() => {
    if (!activo) return;
    const id = window.setInterval(() => setAhora(Date.now()), 50);
    return () => window.clearInterval(id);
  }, [activo]);
  return ahora;
}

function Cronometro() {
  const [inicio, setInicio] = useState<number | null>(null);
  const [acumulado, setAcumulado] = useState(0);
  const [vueltas, setVueltas] = useState<number[]>([]);
  const ahora = useTic(inicio !== null);
  const transcurrido = acumulado + (inicio !== null ? ahora - inicio : 0);

  return (
    <div>
      <p className="text-center font-mono text-6xl font-bold tabular-nums text-neutral-900" aria-live="off">
        {formatearCronometro(transcurrido)}
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        {inicio === null ? (
          <button type="button" className={CLASE_BOTON} onClick={() => setInicio(Date.now())}>
            {acumulado > 0 ? 'Continuar' : 'Iniciar'}
          </button>
        ) : (
          <button
            type="button"
            className={CLASE_BOTON}
            onClick={() => {
              setAcumulado(transcurrido);
              setInicio(null);
            }}
          >
            Pausar
          </button>
        )}
        <button type="button" className={CLASE_BOTON_SECUNDARIO} onClick={() => setVueltas((v) => [transcurrido, ...v])} disabled={transcurrido === 0}>
          Vuelta
        </button>
        <button
          type="button"
          className={CLASE_BOTON_SECUNDARIO}
          onClick={() => {
            setInicio(null);
            setAcumulado(0);
            setVueltas([]);
          }}
        >
          Reiniciar
        </button>
      </div>
      {vueltas.length > 0 ? (
        <ol className="mx-auto mt-5 max-w-sm space-y-1 font-mono text-sm text-neutral-800">
          {vueltas.map((v, i) => {
            const anterior = vueltas[i + 1] ?? 0;
            return (
              <li key={`${v}-${i}`} className="flex justify-between rounded-lg bg-neutral-50 px-3 py-1">
                <span>Vuelta {vueltas.length - i}</span>
                <span>+{formatearCronometro(v - anterior)}</span>
                <span>{formatearCronometro(v)}</span>
              </li>
            );
          })}
        </ol>
      ) : null}
    </div>
  );
}

function Temporizador() {
  const [horas, setHoras] = useState(0);
  const [minutos, setMinutos] = useState(5);
  const [segundos, setSegundos] = useState(0);
  const [fin, setFin] = useState<number | null>(null);
  const [restantePausado, setRestantePausado] = useState<number | null>(null);
  const [terminado, setTerminado] = useState(false);
  const ahora = useTic(fin !== null);
  const restante = fin !== null ? Math.max(0, fin - ahora) : restantePausado ?? duracionTemporizador(horas, minutos, segundos);

  useEffect(() => {
    if (fin !== null && ahora >= fin) {
      setFin(null);
      setRestantePausado(null);
      setTerminado(true);
      sonar();
    }
  }, [ahora, fin]);

  return (
    <div>
      {fin === null && restantePausado === null ? (
        <div className="mx-auto grid max-w-sm grid-cols-3 gap-3">
          <label className={CLASE_ETIQUETA}>
            Horas
            <input className={CLASE_INPUT} type="number" min={0} max={99} value={horas} onChange={(e) => setHoras(Number(e.target.value) || 0)} />
          </label>
          <label className={CLASE_ETIQUETA}>
            Minutos
            <input className={CLASE_INPUT} type="number" min={0} max={59} value={minutos} onChange={(e) => setMinutos(Number(e.target.value) || 0)} />
          </label>
          <label className={CLASE_ETIQUETA}>
            Segundos
            <input className={CLASE_INPUT} type="number" min={0} max={59} value={segundos} onChange={(e) => setSegundos(Number(e.target.value) || 0)} />
          </label>
        </div>
      ) : null}
      <p className="mt-5 text-center font-mono text-6xl font-bold tabular-nums text-neutral-900">{formatearCronometro(restante, false)}</p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        {fin === null ? (
          <button
            type="button"
            className={CLASE_BOTON}
            disabled={restante <= 0}
            onClick={() => {
              setTerminado(false);
              setFin(Date.now() + restante);
            }}
          >
            {restantePausado !== null ? 'Continuar' : 'Iniciar'}
          </button>
        ) : (
          <button
            type="button"
            className={CLASE_BOTON}
            onClick={() => {
              setRestantePausado(restante);
              setFin(null);
            }}
          >
            Pausar
          </button>
        )}
        <button
          type="button"
          className={CLASE_BOTON_SECUNDARIO}
          onClick={() => {
            setFin(null);
            setRestantePausado(null);
            setTerminado(false);
          }}
        >
          Reiniciar
        </button>
      </div>
      <div aria-live="assertive">
        {terminado ? <p className="mt-5 rounded-2xl bg-neutral-900 p-4 text-center text-lg font-bold text-white">¡Tiempo cumplido!</p> : null}
      </div>
    </div>
  );
}

function Pomodoro() {
  const [indice, setIndice] = useState(0);
  const [fin, setFin] = useState<number | null>(null);
  const [restantePausado, setRestantePausado] = useState<number | null>(null);
  const fase = fasePomodoro(indice);
  const ahora = useTic(fin !== null);
  const restante = fin !== null ? Math.max(0, fin - ahora) : restantePausado ?? fase.minutos * 60_000;

  useEffect(() => {
    if (fin !== null && ahora >= fin) {
      sonar();
      const siguiente = fasePomodoro(indice + 1);
      setIndice((i) => i + 1);
      setRestantePausado(null);
      setFin(Date.now() + siguiente.minutos * 60_000);
    }
  }, [ahora, fin, indice]);

  return (
    <div className="text-center">
      <p className="text-sm font-semibold uppercase tracking-wide text-neutral-500" aria-live="polite">
        {NOMBRE_FASE[fase.fase]} · ciclo {fase.cicloTrabajo}
      </p>
      <p className="mt-2 font-mono text-6xl font-bold tabular-nums text-neutral-900">{formatearCronometro(restante, false)}</p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        {fin === null ? (
          <button type="button" className={CLASE_BOTON} onClick={() => setFin(Date.now() + restante)}>
            {restantePausado !== null ? 'Continuar' : 'Iniciar'}
          </button>
        ) : (
          <button
            type="button"
            className={CLASE_BOTON}
            onClick={() => {
              setRestantePausado(restante);
              setFin(null);
            }}
          >
            Pausar
          </button>
        )}
        <button
          type="button"
          className={CLASE_BOTON_SECUNDARIO}
          onClick={() => {
            setFin(null);
            setRestantePausado(null);
            setIndice((i) => i + 1);
          }}
        >
          Saltar fase
        </button>
        <button
          type="button"
          className={CLASE_BOTON_SECUNDARIO}
          onClick={() => {
            setFin(null);
            setRestantePausado(null);
            setIndice(0);
          }}
        >
          Reiniciar
        </button>
      </div>
    </div>
  );
}

export default function CronometroCliente() {
  const [modo, setModo] = useState<Modo>('cronometro');
  const pestanas: { id: Modo; nombre: string }[] = [
    { id: 'cronometro', nombre: 'Cronómetro' },
    { id: 'temporizador', nombre: 'Temporizador' },
    { id: 'pomodoro', nombre: 'Pomodoro' },
  ];

  return (
    <section className={CLASE_TARJETA} aria-label="Cronómetro y temporizador">
      <div role="tablist" aria-label="Modo" className="mb-6 flex flex-wrap justify-center gap-2">
        {pestanas.map((p) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={modo === p.id}
            className={
              modo === p.id
                ? 'rounded-full bg-neutral-900 px-4 py-2 text-sm font-semibold text-white'
                : 'rounded-full border border-neutral-300 px-4 py-2 text-sm font-semibold text-neutral-700 hover:bg-neutral-50'
            }
            onClick={() => setModo(p.id)}
          >
            {p.nombre}
          </button>
        ))}
      </div>
      <div role="tabpanel">
        {modo === 'cronometro' ? <Cronometro /> : null}
        {modo === 'temporizador' ? <Temporizador /> : null}
        {modo === 'pomodoro' ? <Pomodoro /> : null}
      </div>
    </section>
  );
}
