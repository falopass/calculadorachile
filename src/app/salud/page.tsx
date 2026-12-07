import Link from 'next/link';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { Pagina, Tarjetas } from '@/app/tramites/_components/pagina';
import { GUIA_PRENATAL, SEMANAS_EMBARAZO } from '@/data/semanas-embarazo';
import { FICHAS_SALUD, OMS, SALUD } from './fichas';

const ficha = {
  path: SALUD.href,
  title: 'Calculadoras de salud y embarazo',
  description: 'Herramientas de embarazo, nutrición, sueño, alcoholemia y edad de mascotas.',
  organismo: 'un equipo de salud, según las orientaciones del MINSAL y la OMS',
  fuentes: [GUIA_PRENATAL, OMS],
};

export const metadata = buildPageMetadata(ficha);

export default function SaludPage() {
  return (
    <Pagina ficha={ficha}>
      <Tarjetas
        enlaces={Object.values(FICHAS_SALUD).map(({ path, title, description }) => ({
          href: path,
          label: title,
          descripcion: description,
        }))}
      />
      <section aria-labelledby="semanas">
        <h2 id="semanas" className="mb-3 text-2xl font-semibold">
          Semanas de embarazo
        </h2>
        <ol className="grid grid-cols-5 gap-2 sm:grid-cols-10">
          {SEMANAS_EMBARAZO.map(({ semana }) => (
            <li key={semana}>
              <Link
                href={`/salud/semanas-de-embarazo/${semana}`}
                aria-label={`Semana ${semana} de embarazo`}
                className="grid min-h-11 place-items-center rounded-lg border border-slate-200 bg-white font-semibold tabular-nums text-blue-900 hover:border-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-700"
              >
                {semana}
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </Pagina>
  );
}
