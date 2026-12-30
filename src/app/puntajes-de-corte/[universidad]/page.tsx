import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import DisclaimerYMYL from '@/components/DisclaimerYMYL';
import {
  DEMRE_URL,
  PAES_CUTS_YEAR,
  PAES_DATABASE_URL,
  PAES_OFFER_URL,
  UNIVERSIDADES_PAES,
} from '@/data/puntajes-corte-demre';
import { buildPageMetadata } from '@/lib/seo/metadata';
import ProgrammaticPage from '@/app/conversor/ProgrammaticPage';
import { textLinkClass } from '@/app/conversor/styles';
import PuntajesTable from '../PuntajesTable';

type Props = { params: Promise<{ universidad: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return UNIVERSIDADES_PAES.map(({ slug }) => ({ universidad: slug }));
}

async function getPage(params: Props['params']) {
  const { universidad: slug } = await params;
  const universidad = UNIVERSIDADES_PAES.find((item) => item.slug === slug);
  if (!universidad) notFound();
  const path = '/puntajes-de-corte/' + universidad.slug;
  const fullTitle = `Puntajes de corte ${universidad.sigla} 2027 (referencia Admisión ${PAES_CUTS_YEAR})`;
  const title =
    fullTitle.length <= 60
      ? fullTitle
      : `Puntajes de corte ${universidad.sigla} 2027 (ref. Admisión ${PAES_CUTS_YEAR})`;
  const description =
    `Últimos puntajes matriculados ${universidad.sigla} (Admisión ${PAES_CUTS_YEAR}) como referencia para tu postulación PAES 2027 (4 al 7 de enero). Compara ponderaciones por carrera.`;
  return { universidad, path, title, description };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { path, title, description } = await getPage(params);
  return buildPageMetadata({ path, title, description });
}

export default async function UniversidadPage({ params }: Props) {
  const { universidad, path, title, description } = await getPage(params);
  const faq = [
    {
      question: '¿Qué diferencia muestra el simulador y qué tan seguro es el corte?',
      answer:
        'Resta el puntaje del último matriculado vía regular de 2026 a tu puntaje ponderado. Es una referencia del último proceso: el corte real cambia cada año según los puntajes de los postulantes y las vacantes disponibles, por lo que quedar sobre el corte anterior no garantiza la selección.',
    },
    {
      question: '¿Son las ponderaciones de la Admisión 2027?',
      answer:
        'La tabla muestra las ponderaciones del proceso 2026 para dar contexto al puntaje histórico. Para postular en 2027 usa la Oferta Definitiva del nuevo proceso.',
    },
  ];
  return (
    <ProgrammaticPage
      path={path}
      title={title}
      description={description}
      crumbs={[
        { label: 'Puntajes de corte', href: '/puntajes-de-corte' },
        { label: universidad.nombre },
      ]}
      faq={faq}
    >
      <PuntajesTable universidades={[universidad]} />
      <p>
        Los puntajes corresponden al menor puntaje válido de matrícula regular por código de
        carrera. Comprueba si cambiaron los porcentajes, las sedes o los requisitos en la oferta de
        2027.
      </p>
      <ul className="flex flex-wrap gap-x-5 gap-y-3">
        <li>
          <Link className={textLinkClass} href="/calculadoras/calculadora-puntaje-ponderado-paes">
            Calcular mi puntaje ponderado PAES
          </Link>
        </li>
        <li>
          <a className={textLinkClass} href={PAES_DATABASE_URL}>
            Base de matrícula y ponderaciones 2026
          </a>
        </li>
        <li>
          <a className={textLinkClass} href={PAES_OFFER_URL}>
            Oferta definitiva 2027
          </a>
        </li>
        <li>
          <a className={textLinkClass} href={DEMRE_URL}>
            Ver calendario y resultados en el DEMRE
          </a>
        </li>
      </ul>
      <DisclaimerYMYL organismo="el DEMRE y la universidad" />
    </ProgrammaticPage>
  );
}
