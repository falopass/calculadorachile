import Link from 'next/link';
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
import PuntajesTable from './PuntajesTable';

const path = '/puntajes-de-corte';
const title = 'Puntajes de corte PAES 2027 (referencia Admisión 2026)';
const description =
  'Compara tu puntaje ponderado con el último matriculado por vía regular en 18 universidades (Admisión ' +
  PAES_CUTS_YEAR +
  ') como referencia para la postulación PAES 2027 (4 al 7 de enero).';
export const metadata = buildPageMetadata({ path, title, description });

const faq = [
  {
    question: '¿Para qué carreras me alcanza el puntaje?',
    answer:
      'Ingresa tu puntaje ponderado y activa el filtro de carreras que alcanzas. La comparación usa la matrícula de 2026 y el puntaje puede variar entre carreras porque cada programa tiene ponderaciones propias.',
  },
  {
    question: '¿Qué significa último matriculado?',
    answer:
      'Es el menor puntaje ponderado entre quienes concretaron la matrícula por vía regular en ese programa en 2026. Puede ser distinto del último seleccionado.',
  },
  {
    question: '¿Superar el puntaje de corte 2026 asegura quedar seleccionado en 2027?',
    answer:
      'No. Los puntajes de corte son solo referenciales del último proceso de admisión y cambian cada año según los puntajes de quienes postulan, la demanda y las vacantes de cada carrera. Úsalos para ordenar tus preferencias, pero revisa las ponderaciones y requisitos definitivos de la Admisión 2027.',
  },
];

export default function PuntajesPage() {
  return (
    <ProgrammaticPage
      path={path}
      title={title}
      description={description}
      crumbs={[{ label: 'Puntajes de corte' }]}
      faq={faq}
    >
      <ul
        className="flex flex-wrap gap-x-5 gap-y-3"
        aria-label="Calculadoras para preparar tu puntaje"
      >
        <li>
          <Link className={textLinkClass} href="/calculadoras/calculadora-puntaje-ponderado-paes">
            Calculadora de puntaje ponderado PAES
          </Link>
        </li>
        <li>
          <Link className={textLinkClass} href="/calculadoras/calculadora-puntaje-nem-ranking">
            Calculadora de NEM y ranking
          </Link>
        </li>
      </ul>
      <aside className="rounded-lg border-l-4 border-sky-700 bg-sky-50 p-4 text-sm text-sky-950">
        <strong>Novedad Admisión 2028 (Mineduc):</strong> para el proceso 2027 de enero rigen las
        tablas actuales (y más de 318 mil postulantes califican socioeconómicamente a gratuidad,
        becas o créditos). Desde la Admisión 2028 cambian la escala NEM (piso 458), el Nuevo
        Ranking y las pruebas M1/M2:{' '}
        <Link className={textLinkClass} href="/guias/admision-universitaria-2028-cambios-nem-ranking">
          revisa todos los cambios de Admisión 2028
        </Link>
        .
      </aside>
      <PuntajesTable universidades={UNIVERSIDADES_PAES} />
      <section aria-labelledby="universidades-paes">
        <h2 className="mb-3 text-2xl font-bold" id="universidades-paes">
          Universidades y ponderaciones
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {UNIVERSIDADES_PAES.map(({ slug, nombre }) => (
            <li key={slug}>
              <Link className={textLinkClass} href={path + '/' + slug}>
                {nombre}
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="fuentes-paes">
        <h2 className="mb-2 text-xl font-bold" id="fuentes-paes">
          Cómo se obtienen los puntajes
        </h2>
        <p>
          Para cada código de carrera, tomamos el menor puntaje ponderado válido en la matrícula
          regular del proceso 2026. En cada universidad se muestran hasta diez carreras con más
          primeras preferencias regulares. Si la oferta repite el nombre de una carrera en varias
          sedes, aparece la de mayor demanda.
        </p>
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-3">
          <li>
            <a className={textLinkClass} href={PAES_DATABASE_URL}>
              Bases oficiales del Mineduc 2026
            </a>
          </li>
          <li>
            <a className={textLinkClass} href={PAES_OFFER_URL}>
              Oferta definitiva 2027
            </a>
          </li>
          <li>
            <a className={textLinkClass} href={DEMRE_URL}>
              Portal DEMRE
            </a>
          </li>
        </ul>
      </section>
      <ul className="flex flex-wrap gap-x-5 gap-y-3" aria-label="Apoyo para financiar tus estudios">
        <li>
          <Link className={textLinkClass} href="/educacion/beca-baes">
            Beca de alimentación BAES
          </Link>
        </li>
        <li>
          <Link className={textLinkClass} href="/educacion/arancel-referencia">
            Comparar el arancel real y el de referencia
          </Link>
        </li>
      </ul>
      <DisclaimerYMYL organismo="el DEMRE y las universidades" />
    </ProgrammaticPage>
  );
}
