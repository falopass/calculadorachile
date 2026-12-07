'use client';

import { useState } from 'react';
import Link from 'next/link';
import { BONOS_PAD, normalizarPAD } from '@/data/bonos-pad-fonasa';
import { formatCLP } from '@/lib/formatters';
import { Campo, Opcion, claseCampo } from '@/app/tramites/_components/formulario';
import { PrestamoPAD } from './prestamo';

const especialidades = Array.from(new Set(BONOS_PAD.map(({ especialidad }) => especialidad))).sort(
  (a, b) => a.localeCompare(b, 'es-CL'),
);

const SINONIMOS_PAD: Readonly<Record<string, string>> = {
  '2501001': 'vesicula calculos biliares',
  '2501009': 'cesarea parto normal vaginal guagua maternidad',
  '2501014': 'amigdalas garganta',
  '2501016': 'prostata',
  '2501021': 'ojos vista catarata',
  '2501030': 'columna espalda disco',
  '2501033': 'laser miopia astigmatismo ojos',
  '2501035': 'meniscos rodilla',
  '2501036': 'calculos renales piedras rinon',
  '2501046': 'juanete pie',
  '2501058': 'bariatrica obesidad estomago',
  '2501059': 'bariatrica obesidad estomago',
  '2502022': 'esterilizacion masculina',
  '2502025': 'tea espectro autista',
  '2502026': 'tea espectro autista',
  '2502027': 'tea espectro autista',
  '2502028': 'tea espectro autista',
  '2503001': 'tapadura caries muela diente',
  '2503002': 'tapadura caries muela diente',
  '2503003': 'tapadura caries muela diente',
  '2503004': 'tratamiento conducto muela diente',
  '2503005': 'tratamiento conducto muela diente',
  '2503006': 'tratamiento conducto muela diente',
  '2505950': 'guatita delantal abdominoplastia',
};

export function CatalogoPAD() {
  const [busqueda, setBusqueda] = useState('');
  const [especialidad, setEspecialidad] = useState('');
  const consulta = normalizarPAD(busqueda).trim();
  const coincidencias = BONOS_PAD.filter((bono) => {
    const sinonimos = SINONIMOS_PAD[bono.codigo] ?? '';
    const texto = normalizarPAD(
      `${bono.nombre} ${bono.codigo} ${bono.codigo.replace(/^(\d{2})(\d{2})(\d{3})$/, '$1 $2 $3')} ${sinonimos}`,
    );
    return (!especialidad || bono.especialidad === especialidad) && texto.includes(consulta);
  });
  return (
    <section aria-labelledby="catalogo">
      <h2 id="catalogo" className="mb-4 text-2xl font-semibold">
        Buscar prestaciones del catálogo PAD 2026
      </h2>
      <div className="mb-4 grid gap-4 sm:grid-cols-2">
        <Campo label="Nombre, palabra clave o código PAD">
          <input
            type="search"
            className={claseCampo}
            placeholder="Ej: parto, cesárea, vasectomía, vesícula, TEA o 2501009"
            value={busqueda}
            onChange={(evento) => setBusqueda(evento.target.value)}
          />
        </Campo>
        <Campo label="Especialidad">
          <select
            className={claseCampo}
            value={especialidad}
            onChange={(evento) => setEspecialidad(evento.target.value)}
          >
            <option value="">Todas las especialidades</option>
            {especialidades.map((nombre) => (
              <option key={nombre}>{nombre}</option>
            ))}
          </select>
        </Campo>
      </div>
      <p className="mb-2 text-sm" aria-live="polite">
        {coincidencias.length === 1
          ? '1 prestación encontrada'
          : `${coincidencias.length} prestaciones encontradas`}
      </p>
      {coincidencias.length === 0 ? (
        <p className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-700">
          No encontramos prestaciones con ese filtro. Prueba con otro término o revisa todas las
          especialidades.
        </p>
      ) : (
        <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
          {coincidencias.map((bono) => (
            <li key={bono.codigo}>
              <Link
                href={`/bono-pad/${bono.slug}`}
                className="grid gap-1 px-4 py-3 text-blue-900 hover:bg-blue-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] sm:grid-cols-[1fr_auto]"
              >
                <span className="font-semibold">
                  {bono.nombre}
                  <span className="mt-1 block text-sm font-normal text-slate-700">
                    Código {bono.codigo} · {bono.especialidad}
                  </span>
                </span>
                <span className="font-medium">{formatCLP(bono.copago)} de copago</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function SimuladorCatalogoPAD() {
  const [codigo, setCodigo] = useState<string>('2501009');
  const bono = BONOS_PAD.find((item) => item.codigo === codigo) ?? BONOS_PAD[0];
  const opciones = [
    ['2501009', 'Parto o cesárea · 2501009'] as const,
    ...BONOS_PAD.filter((item) => item.codigo !== '2501009').map(
      (item) => [item.codigo, `${item.nombre} · ${item.codigo}`] as const,
    ),
  ];

  return (
    <div className="space-y-3">
      <Opcion
        nombre="prestacion"
        label="Prestación del catálogo"
        opciones={opciones}
        alCambiar={setCodigo}
      />
      <PrestamoPAD key={bono.codigo} copago={bono.copago} tope={bono.prestamo} />
    </div>
  );
}
