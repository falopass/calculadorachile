import Link from 'next/link';
import { Pagina, Tarjetas, claseEnlace } from '@/app/tramites/_components/pagina';
import {
  COMPONENTES_REMUNERACION_EUS,
  ESTAMENTOS_EUS,
  GRADOS_EUS,
} from '@/lib/empleo/eus';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { SimuladorEusClient } from '../SimuladorEusClient';

const ficha = {
  path: '/empleo-chile/escala-unica-sueldos',
  title: 'Escala Única de Sueldos (EUS) Chile 2027',
  tituloVisible: 'Escala Única de Sueldos (EUS) Chile 2027: Grados 1–28 y Simulador',
  description:
    'Mapa oficial de estamentos y grados 1 al 28 de la Escala Única de Sueldos (DL 249 / Dipres) más simulador de asignaciones, líquido y reajuste escalonado referencial.',
  organismo: 'la Dirección de Presupuestos (DIPRES) y el Servicio Civil',
  vigencia: 'Estructura DL 249 vigente · Reajuste sector público sujeto a ley anual del Congreso',
  padres: [{ href: '/empleo-chile', label: 'Empleo Chile 2027' }],
  fuentes: [
    { href: 'https://www.dipres.gob.cl/', label: 'DIPRES · Escalas de Remuneraciones' },
    { href: 'https://www.empleospublicos.cl/', label: 'Portal Empleos Públicos · Servicio Civil' },
    { href: 'https://www.serviciocivil.cl/', label: 'Dirección Nacional del Servicio Civil' },
    { href: 'https://www.hacienda.cl/', label: 'Ministerio de Hacienda · Reajuste Sector Público' },
    { href: 'https://www.bcn.cl/leychile/navegar?idNorma=5904', label: 'BCN · Decreto Ley N° 249 (EUS)' },
  ],
};

export const metadata = buildPageMetadata(ficha);

const ETIQUETAS_ESTAMENTO: Record<string, string> = {
  directivos: 'Directivos',
  profesionales: 'Profesionales',
  tecnicos: 'Técnicos',
  administrativos: 'Administrativos',
  auxiliares: 'Auxiliares',
};

export default function EscalaUnicaSueldosPage() {
  return (
    <Pagina ficha={ficha}>
      <SimuladorEusClient />

      <section aria-labelledby="estamentos-eus" className="space-y-4">
        <h2 id="estamentos-eus" className="text-2xl font-bold text-slate-900">
          Estamentos y rangos referenciales de grados EUS (1 al 28)
        </h2>
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full border-collapse text-left text-sm text-slate-900">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th scope="col" className="px-4 py-3 font-semibold">
                  Estamento
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Grados referenciales
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Asignaciones habituales
                </th>
              </tr>
            </thead>
            <tbody>
              {ESTAMENTOS_EUS.map((est) => (
                <tr key={est.id} className="border-b border-slate-200 last:border-b-0">
                  <td className="px-4 py-3 font-semibold">{est.nombre}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    Grados {est.gradoMinimo} a {est.gradoMaximo}
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {est.asignacionesFrecuentes.join(' · ')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="componentes-eus" className="space-y-4">
        <h2 id="componentes-eus" className="text-2xl font-bold text-slate-900">
          Por qué el mismo grado EUS paga distinto entre servicios públicos
        </h2>
        <p className="max-w-3xl leading-relaxed text-slate-800">
          El <strong>Sueldo Base</strong> del DL 249 representa solo una parte de la liquidación.
          Dos cargos con el mismo grado pueden diferir en cientos de miles de pesos según la
          asignación de modernización / PMG del servicio, la asignación de zona territorial, los
          bienios acumulados o las leyes especiales de servicios fiscalizadores (como SII, Aduanas o
          Dirección del Trabajo). Por eso el dato exacto siempre se consulta en la oferta de{' '}
          <a
            href="https://www.empleospublicos.cl/"
            target="_blank"
            rel="noopener noreferrer"
            className={claseEnlace}
          >
            empleospublicos.cl
          </a>{' '}
          o en la planilla de Transparencia Activa del organismo.
        </p>
        <div className="grid gap-4 md:grid-cols-2">
          {COMPONENTES_REMUNERACION_EUS.map((comp) => (
            <div key={comp.id} className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-800">
                {comp.normaReferencial} · {comp.frecuencia}
              </p>
              <h3 className="mt-1 text-base font-bold text-slate-900">{comp.nombre}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{comp.descripcion}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="tabla-28-grados" className="space-y-4">
        <h2 id="tabla-28-grados" className="text-2xl font-bold text-slate-900">
          Mapa completo de los 28 grados EUS
        </h2>
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full border-collapse text-left text-sm text-slate-900">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th scope="col" className="px-4 py-2.5 font-semibold">
                  Grado
                </th>
                <th scope="col" className="px-4 py-2.5 font-semibold">
                  Estamentos compatibles
                </th>
                <th scope="col" className="px-4 py-2.5 font-semibold">
                  Nivel referencial
                </th>
              </tr>
            </thead>
            <tbody>
              {GRADOS_EUS.map((g) => (
                <tr key={g.grado} className="border-b border-slate-200 last:border-b-0">
                  <td className="px-4 py-2 font-semibold whitespace-nowrap">Grado {g.grado}</td>
                  <td className="px-4 py-2 text-slate-700">
                    {g.estamentosCompatibles.map((id) => ETIQUETAS_ESTAMENTO[id]).join(', ')}
                  </td>
                  <td className="px-4 py-2 text-slate-700">{g.nivelReferencial}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="relacionados-eus" className="space-y-3">
        <h2 id="relacionados-eus" className="text-2xl font-bold text-slate-900">
          Guías y calculadoras conectadas
        </h2>
        <Tarjetas
          enlaces={[
            {
              href: '/guias/empleos-publicos-escala-unica-sueldos-chile-2027',
              label: 'Guía Empleos Públicos y EUS 2027',
              descripcion:
                'Diferencia entre planta, contrata y honorarios, concursos ADP y consejos para aprobar la admisibilidad.',
            },
            {
              href: '/calculadoras/calculadora-sueldo-liquido',
              label: 'Calculadora de Sueldo Líquido (sector privado)',
              descripcion:
                'Compara una oferta estatal con una del sector privado considerando seguro de cesantía y gratificación.',
            },
          ]}
        />
        <p className="text-sm text-slate-700">
          ¿Buscas formación gratuita para fortalecer tu postulación? Revisa los{' '}
          <Link href="/empleo-chile/cursos-sence-gratis" className={claseEnlace}>
            cursos SENCE gratis 2027
          </Link>
          .
        </p>
      </section>
    </Pagina>
  );
}
