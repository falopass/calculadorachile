'use client';

import { useState, type FormEvent } from 'react';
import { calcularCarta, horaLocalAUtc } from '@/lib/astrologia/carta-astral';
import { CIUDADES } from '@/lib/astrologia/ciudades';
import { SIGNOS, signoPorLongitud } from '@/lib/astrologia/zodiaco';

const angulo = (grados: number, radio: number) => {
  const rad = grados * Math.PI / 180;
  return { x: 152 - radio * Math.cos(rad), y: 152 + radio * Math.sin(rad) };
};

const puntos = [
  { clave: 'sol', label: 'Sol', sigla: 'S', color: '#9a3412', lectura: 'En la tradición astrológica simboliza la identidad y el propósito central.' },
  { clave: 'luna', label: 'Luna', sigla: 'L', color: '#1e40af', lectura: 'Refleja el mundo emocional, los hábitos y la necesidad de refugio.' },
  { clave: 'ascendente', label: 'Ascendente', sigla: 'A', color: '#6b21a8', lectura: 'Describe la primera impresión y la forma en que enfrentas lo nuevo.' },
  { clave: 'medioCielo', label: 'Medio Cielo', sigla: 'MC', color: '#155e75', lectura: 'Habla de vocación, metas visibles y proyección pública.' },
] as const;

type Carta = NonNullable<ReturnType<typeof calcularCarta>>;

function Rueda({ carta }: { carta: Carta }) {
  return (
    <svg viewBox="0 0 304 304" role="img" aria-label="Rueda zodiacal con las posiciones del Sol, la Luna, el Ascendente y el Medio Cielo" className="mx-auto w-full max-w-sm">
      <circle cx="152" cy="152" r="139" fill="#f5f3ff" stroke="#6d28d9" />
      <circle cx="152" cy="152" r="102" fill="white" stroke="#c4b5fd" />
      {[82, 62, 42, 22].map((radio) => <circle key={radio} cx="152" cy="152" r={radio} fill="none" stroke="#e5e7eb" />)}
      {SIGNOS.map((signo, i) => {
        const longitud = i * 30 - carta.ascendente;
        const interior = angulo(longitud, 102);
        const exterior = angulo(longitud, 139);
        const texto = angulo(longitud + 15, 120);
        return (
          <g key={signo.nombre}>
            <line x1={interior.x} y1={interior.y} x2={exterior.x} y2={exterior.y} stroke="#c4b5fd" />
            <text x={texto.x} y={texto.y} textAnchor="middle" dominantBaseline="central" fill="#4c1d95" fontSize="19">{signo.glifo}</text>
          </g>
        );
      })}
      {puntos.map((punto, i) => {
        const posicion = carta[punto.clave] - carta.ascendente;
        const interior = angulo(posicion, 82 - i * 20);
        const exterior = angulo(posicion, 102);
        return (
          <g key={punto.clave}>
            <line x1={interior.x} y1={interior.y} x2={exterior.x} y2={exterior.y} stroke={punto.color} strokeDasharray="2 3" />
            <circle cx={interior.x} cy={interior.y} r="9" fill={punto.color} />
            <text x={interior.x} y={interior.y} textAnchor="middle" dominantBaseline="central" fill="white" fontWeight="bold" fontSize="9">{punto.sigla}</text>
          </g>
        );
      })}
    </svg>
  );
}

export default function CartaForm({ soloAscendente = false }: { soloAscendente?: boolean }) {
  const [resultado, setResultado] = useState<{ carta: Carta; utc: string; ciudad: string } | null>();
  const campo = 'mt-1 block min-h-11 w-full rounded-lg border border-neutral-300 bg-white px-3 text-neutral-900';
  function calcular(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const datos = new FormData(event.currentTarget);
    const ciudad = CIUDADES.find((item) => item.id === datos.get('ciudad'));
    const utc = ciudad && horaLocalAUtc(String(datos.get('fecha')), String(datos.get('hora')), ciudad.zona);
    const carta = ciudad && utc && calcularCarta(utc, ciudad.lat, ciudad.lon);
    setResultado(carta && ciudad && utc ? { carta, utc: utc.toISOString(), ciudad: ciudad.nombre } : null);
  }

  return (
    <>
      <form method="dialog" onSubmit={calcular} className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 sm:p-5">
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="min-w-0 text-sm font-semibold">Fecha de nacimiento
            <input className={campo} name="fecha" type="date" min="1900-01-01" max="2099-12-31" required />
          </label>
          <label className="min-w-0 text-sm font-semibold">Hora local de nacimiento
            <input className={campo} name="hora" type="time" required />
          </label>
          <label className="min-w-0 text-sm font-semibold">Ciudad de nacimiento
            <select className={campo} name="ciudad" defaultValue="santiago" required>
              {CIUDADES.map((ciudad) => <option value={ciudad.id} key={ciudad.id}>{ciudad.nombre}</option>)}
            </select>
          </label>
        </div>
        <p className="mt-3 text-sm leading-6 text-neutral-700">Usamos la zona horaria histórica disponible en tu navegador. Si una hora se repitió por cambio de horario, el cálculo toma la primera ocurrencia. Los datos del formulario se procesan en tu dispositivo.</p>
        <button className="mt-3 min-h-11 rounded-lg bg-violet-800 px-4 font-semibold text-white hover:bg-violet-900">{soloAscendente ? 'Calcular ascendente' : 'Calcular carta astral'}</button>
      </form>
      <div aria-live="polite" className="mt-4">
        {resultado === null && <p className="text-sm font-semibold text-red-800">Revisa la fecha y la hora local. Es posible que esa hora se haya omitido por un cambio de horario.</p>}
        {resultado && (
          <section className="rounded-xl border border-violet-100 bg-violet-50 p-4 sm:p-5" aria-labelledby="resultado-carta">
            <h2 id="resultado-carta" className="text-xl font-bold">{soloAscendente ? 'Tu ascendente' : 'Tu carta astral'}</h2>
            <p className="mt-1 text-sm text-neutral-700">{resultado.ciudad} · <time dateTime={resultado.utc}>{resultado.utc.slice(0, 16).replace('T', ' ')} UTC</time></p>
            <div className={soloAscendente ? 'mt-4' : 'mt-4 grid items-center gap-4 md:grid-cols-2'}>
              {!soloAscendente && <Rueda carta={resultado.carta} />}
              <dl className="space-y-3">
                {puntos.filter((punto) => !soloAscendente || punto.clave === 'ascendente').map((punto) => {
                  const grados = resultado.carta[punto.clave];
                  const signo = signoPorLongitud(grados);
                  return (
                    <div key={punto.clave}>
                      <dt className="font-bold text-violet-900">{punto.label} · {signo.nombre} ({(Math.floor((grados % 30) * 10) / 10).toLocaleString('es-CL')}°)</dt>
                      <dd className="text-sm leading-6 text-neutral-700">{punto.lectura} {signo.lectura}</dd>
                    </div>
                  );
                })}
              </dl>
            </div>
            {!soloAscendente && (
              <details className="mt-4 border-t border-violet-200 pt-3">
                <summary className="min-h-11 cursor-pointer py-2 font-semibold text-violet-900">Ver las doce casas iguales</summary>
                <p className="mb-2 text-sm text-neutral-700">La casa 1 comienza en el Ascendente. Cada casa siguiente empieza 30° más adelante en la eclíptica.</p>
                <ol className="grid list-inside list-decimal grid-cols-2 gap-x-2 gap-y-1 text-sm text-neutral-700 sm:grid-cols-3">
                  {SIGNOS.map((signo, i) => {
                    const grados = (resultado.carta.ascendente + i * 30) % 360;
                    return <li key={signo.nombre}>{signoPorLongitud(grados).nombre} · {Math.floor(grados % 30)}°</li>;
                  })}
                </ol>
              </details>
            )}
          </section>
        )}
      </div>
    </>
  );
}
