import Link from 'next/link';
import { notFound } from 'next/navigation';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { ANIMALES_CHINOS, ELEMENTOS_CHINOS, fechaAnioNuevoChino, signoChino } from '@/lib/astrologia/horoscopo-chino';
import AstrologiaPage from '../../AstrologiaPage';
import FechaHoroscopoChino from '../FechaHoroscopoChino';

export const dynamicParams = false;
export function generateStaticParams() {
  return ANIMALES_CHINOS.map(({ slug }) => ({ animal: slug }));
}

type Props = { params: Promise<{ animal: string }> };

async function obtenerFicha(params: Props['params']) {
  const { animal } = await params;
  const ficha = ANIMALES_CHINOS.find(({ slug }) => slug === animal);
  if (!ficha) notFound();
  return {
    ficha,
    info: {
      path: '/astrologia/horoscopo-chino/' + ficha.slug,
      title: ficha.nombre + ' en el horóscopo chino',
      description: 'Consulta los años lunares de ' + ficha.nombre + ', su significado tradicional y el elemento que corresponde a tu fecha de nacimiento.',
    },
  };
}

export async function generateMetadata({ params }: Props) {
  return buildPageMetadata((await obtenerFicha(params)).info);
}

export default async function FichaAnimal({ params }: Props) {
  const { ficha, info } = await obtenerFicha(params);
  const anios = Array.from({ length: 116 }, (_, i) => {
    const inicio = fechaAnioNuevoChino(1920 + i);
    return inicio ? signoChino(inicio) : null;
  }).filter((item) => item?.animal.slug === ficha.slug).map((item) => item?.anioLunar).join(', ');
  return (
    <AstrologiaPage {...info}>
      <section className="mb-5 rounded-xl border border-violet-100 bg-violet-50 p-5">
        <h2 className="text-xl font-bold">Años lunares de {ficha.nombre}</h2>
        <p className="mt-2 font-semibold text-violet-900">{anios}</p>
        <p className="mt-2 leading-7 text-neutral-700">{ficha.lectura} El ciclo de animales se combina con cinco elementos ({ELEMENTOS_CHINOS.join(', ')}). Para nacimientos en enero o febrero, la fecha de Año Nuevo Lunar determina el año que corresponde.</p>
        <p className="mt-2 text-sm"><a className="font-semibold text-primary underline underline-offset-4" href="https://www.hko.gov.hk/en/gts/time/conversion.htm">Calendario del Hong Kong Observatory</a></p>
      </section>
      <FechaHoroscopoChino />
      <nav className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-sm" aria-label="Otros animales del horóscopo chino">
        {ANIMALES_CHINOS.filter((animal) => animal.slug !== ficha.slug).map((animal) => (
          <Link key={animal.slug} href={'/astrologia/horoscopo-chino/' + animal.slug} className="inline-flex min-h-11 items-center text-primary underline underline-offset-4">{animal.nombre}</Link>
        ))}
      </nav>
    </AstrologiaPage>
  );
}
