import Link from 'next/link';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { ANIMALES_CHINOS } from '@/lib/astrologia/horoscopo-chino';
import { MESES_ZODIACO, NOMBRE_MESES } from '@/lib/astrologia/zodiaco';
import AstrologiaPage from './AstrologiaPage';
import FechaHoroscopoChino from './horoscopo-chino/FechaHoroscopoChino';

const info = {
  path: '/astrologia',
  title: 'Astrología y herramientas por fecha de nacimiento',
  description: 'Consulta tu signo solar, ascendente, zodiaco chino o numerología con herramientas de uso recreativo.',
};

export const metadata = buildPageMetadata(info);

const herramientas = [
  { href: '/astrologia/carta-astral', title: 'Carta astral', detail: 'Ubica el Sol, la Luna y el Ascendente en la rueda zodiacal.' },
  { href: '/astrologia/calculadora-ascendente', title: 'Ascendente', detail: 'Calcula el signo que aparecía en el horizonte oriental.' },
  { href: '/astrologia/numerologia', title: 'Numerología', detail: 'Explora el camino de vida, la expresión y el año personal.' },
];

export default function AstrologiaHub() {
  const link = 'flex min-h-11 items-center rounded-lg border border-violet-100 bg-violet-50 px-3 font-semibold text-violet-900 hover:bg-violet-100';
  return (
    <AstrologiaPage {...info}>
      <ul className="grid gap-3 sm:grid-cols-3">
        {herramientas.map((item) => (
          <li key={item.href} className="rounded-xl border border-neutral-200 p-4">
            <Link href={item.href} className="font-bold text-primary underline underline-offset-4">{item.title}</Link>
            <p className="mt-2 text-sm leading-6 text-neutral-700">{item.detail}</p>
          </li>
        ))}
      </ul>
      <section className="mt-8" aria-labelledby="signos-mes">
        <h2 id="signos-mes" className="mb-3 text-xl font-bold">Signos zodiacales por mes</h2>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
          {MESES_ZODIACO.map((mes, i) => <li key={mes}><Link className={link} href={'/astrologia/signo-zodiacal/' + mes}>{NOMBRE_MESES[i]}</Link></li>)}
        </ul>
      </section>
      <section className="mt-8" aria-labelledby="horoscopo-chino">
        <h2 id="horoscopo-chino" className="mb-3 text-xl font-bold">Horóscopo chino</h2>
        <FechaHoroscopoChino />
        <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
          {ANIMALES_CHINOS.map((animal) => <li key={animal.slug}><Link className={link} href={'/astrologia/horoscopo-chino/' + animal.slug}>{animal.nombre}</Link></li>)}
        </ul>
      </section>
    </AstrologiaPage>
  );
}
