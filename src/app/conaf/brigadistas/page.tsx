import Link from 'next/link';
import { Pagina, Tarjetas, claseEnlace } from '@/app/tramites/_components/pagina';
import { CARGOS_BRIGADISTA_CONAF } from '@/lib/conaf/pases-parques';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { SimuladorBrigadistasClient } from '../SimuladorBrigadistasClient';

const ficha = {
  path: '/conaf/brigadistas',
  title: 'Brigadistas CONAF 2027: sueldos y requisitos',
  tituloVisible: 'Brigadistas Forestales CONAF 2027: Sueldos Referenciales, Requisitos y Simulador',
  description:
    'Verifica si cumples los requisitos de convocatoria nacional CONAF (Atacama a Magallanes) y simula el ingreso mensual de brigadistas con horas extra al 50%.',
  organismo: 'la Corporación Nacional Forestal (CONAF)',
  vigencia: 'Montos base referenciales según convocatorias CONAF · Sujeto a bases vigentes del llamado',
  padres: [{ href: '/conaf', label: 'CONAF 2027' }],
  fuentes: [
    { href: 'https://www.conaf.cl/', label: 'CONAF · Convocatorias de Brigadistas Forestales' },
    { href: 'https://www.empleospublicos.cl/', label: 'Portal Empleos Públicos' },
    { href: 'https://www.dt.gob.cl/', label: 'Dirección del Trabajo · Cálculo de Horas Extraordinarias' },
  ],
};

export const metadata = buildPageMetadata(ficha);

export default function BrigadistasConafPage() {
  return (
    <Pagina ficha={ficha}>
      <SimuladorBrigadistasClient />

      <section aria-labelledby="tabla-cargos-brigadistas" className="space-y-4">
        <h2 id="tabla-cargos-brigadistas" className="text-2xl font-bold text-slate-900">
          Cargos y sueldos brutos base referenciales en brigadas CONAF
        </h2>
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full border-collapse text-left text-sm text-slate-900">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th scope="col" className="px-4 py-3 font-semibold">
                  Cargo
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Sueldo bruto base referencial
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Funciones principales
                </th>
              </tr>
            </thead>
            <tbody>
              {CARGOS_BRIGADISTA_CONAF.map((c) => (
                <tr key={c.id} className="border-b border-slate-200 last:border-b-0">
                  <td className="px-4 py-3 font-semibold whitespace-nowrap">{c.nombre}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{c.rangoTexto}</td>
                  <td className="px-4 py-3 text-slate-700">{c.descripcion}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-800">
          Los montos anteriores corresponden a sueldos brutos base referenciales{' '}
          <strong>antes de recargos por turnos, asignación de zona y horas extraordinarias</strong>{' '}
          generadas durante la temporada de combate de incendios forestales (desde Atacama hasta
          Magallanes). Confirma siempre el sueldo exacto en la convocatoria de tu región en{' '}
          <a
            href="https://www.conaf.cl/"
            target="_blank"
            rel="noopener noreferrer"
            className={claseEnlace}
          >
            conaf.cl
          </a>{' '}
          o{' '}
          <a
            href="https://www.empleospublicos.cl/"
            target="_blank"
            rel="noopener noreferrer"
            className={claseEnlace}
          >
            empleospublicos.cl
          </a>
          .
        </p>
      </section>

      <section aria-labelledby="herramientas-relacionadas-brig" className="space-y-3">
        <h2 id="herramientas-relacionadas-brig" className="text-2xl font-bold text-slate-900">
          Otras herramientas laborales relacionadas
        </h2>
        <Tarjetas
          enlaces={[
            {
              href: '/calculadoras/calculadora-horas-extra',
              label: 'Calculadora de Horas Extraordinarias',
              descripcion:
                'Calcula el valor hora con recargo del 50% o superior sobre cualquier remuneración mensual.',
            },
            {
              href: '/empleo-chile',
              label: 'Hub Empleo Chile 2027',
              descripcion:
                'Acceso a Empleos Públicos, Escala Única de Sueldos (EUS), BNE y cursos SENCE gratis.',
            },
          ]}
        />
        <p className="text-sm text-slate-700">
          ¿Planificas una visita recreativa a un parque? Revisa el{' '}
          <Link href="/conaf/parques-nacionales" className={claseEnlace}>
            planificador de pasesparques.cl 2027
          </Link>
          .
        </p>
      </section>
    </Pagina>
  );
}
