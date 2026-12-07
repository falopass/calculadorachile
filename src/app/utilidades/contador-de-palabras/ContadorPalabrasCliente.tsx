'use client';

import { useMemo, useState } from 'react';
import { contarTexto, formatearDuracion } from '@/lib/calculations/contador-palabras';
import { CLASE_BOTON_SECUNDARIO, CLASE_INPUT, CLASE_TARJETA } from '../_components/estilos';

export default function ContadorPalabrasCliente() {
  const [texto, setTexto] = useState('');
  const conteo = useMemo(() => contarTexto(texto), [texto]);

  const datos = [
    { etiqueta: 'Palabras', valor: conteo.palabras.toLocaleString('es-CL') },
    { etiqueta: 'Caracteres', valor: conteo.caracteres.toLocaleString('es-CL') },
    { etiqueta: 'Sin espacios', valor: conteo.caracteresSinEspacios.toLocaleString('es-CL') },
    { etiqueta: 'Oraciones', valor: conteo.oraciones.toLocaleString('es-CL') },
    { etiqueta: 'Párrafos', valor: conteo.parrafos.toLocaleString('es-CL') },
    { etiqueta: 'Lectura', valor: formatearDuracion(conteo.segundosLectura) },
    { etiqueta: 'En voz alta', valor: formatearDuracion(conteo.segundosHabla) },
  ];

  return (
    <section className={CLASE_TARJETA} aria-labelledby="herramienta-contador">
      <h2 id="herramienta-contador" className="text-xl font-bold text-neutral-900">
        Pega o escribe tu texto
      </h2>
      <label htmlFor="texto-contador" className="sr-only">
        Texto a contar
      </label>
      <textarea
        id="texto-contador"
        className={`${CLASE_INPUT} min-h-[14rem] resize-y`}
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        placeholder="Escribe o pega aquí tu ensayo, post o discurso…"
      />
      <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4" aria-live="polite">
        {datos.map((d) => (
          <div key={d.etiqueta} className="rounded-2xl bg-neutral-50 p-3">
            <dt className="text-xs font-semibold uppercase tracking-wide text-neutral-500">{d.etiqueta}</dt>
            <dd className="mt-1 text-xl font-bold tabular-nums text-neutral-900">{d.valor}</dd>
          </div>
        ))}
      </dl>
      {texto ? (
        <button type="button" className={`${CLASE_BOTON_SECUNDARIO} mt-4`} onClick={() => setTexto('')}>
          Borrar texto
        </button>
      ) : null}
    </section>
  );
}
