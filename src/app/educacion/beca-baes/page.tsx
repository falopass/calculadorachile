import Link from 'next/link';
import DisclaimerYMYL from '@/components/DisclaimerYMYL';
import { BAES_AMOUNTS, BAES_YEAR } from '@/lib/educacion/baes';
import { formatCLP } from '@/lib/formatters';
import { buildPageMetadata } from '@/lib/seo/metadata';
import ProgrammaticPage from '@/app/conversor/ProgrammaticPage';
import { textLinkClass } from '@/app/conversor/styles';
import BaesCalculator from './BaesCalculator';

const path = '/educacion/beca-baes';
const title = 'Beca BAES 2027: monto ref. 2026 y presupuesto diario';
const description =
  'La BAES entregó ' +
  formatCLP(BAES_AMOUNTS.resto) +
  ' mensuales (' +
  formatCLP(BAES_AMOUNTS.magallanes) +
  ' en Magallanes) en ' +
  BAES_YEAR +
  '. Revisa requisitos y calcula tu presupuesto diario para 2027 (monto 2027 por confirmar JUNAEB).';
export const metadata = buildPageMetadata({ path, title, description });

const faq = [
  {
    question: '¿Tengo que postular a la BAES?',
    answer:
      'No se postula por separado: Junaeb asigna automáticamente la BAES a estudiantes que obtienen Gratuidad, becas de arancel del Mineduc, Fondo Solidario de Crédito Universitario o CAE y pertenecen a los deciles socioeconómicos elegibles (1 al 6, acreditados mediante FUAS y Registro Social de Hogares).',
  },
  {
    question: '¿Dónde se puede usar la BAES y qué productos restringe?',
    answer:
      'Solo en supermercados, locales de comida, almacenes y casinos adheridos a la red Junaeb (Pluxee en la Región Metropolitana y Edenred en las demás regiones). No permite comprar alcohol, tabaco, productos no alimenticios ni alimentos con tres o más sellos «Alto en» según la normativa de Junaeb.',
  },
  {
    question: '¿Cuándo se recarga la BAES y el saldo se acumula?',
    answer:
      'Se entrega normalmente de marzo a diciembre (10 cargas al año). El saldo mensual vence al cierre de cada ciclo (habitualmente el día 5 del mes siguiente) y no se acumula para el mes posterior; revisa tus fechas exactas en la app de Pluxee o Edenred.',
  },
];

export default function BecaBaesPage() {
  return (
    <ProgrammaticPage
      path={path}
      title={title}
      description={description}
      crumbs={[{ label: 'Beca BAES' }]}
      faq={faq}
    >
      <BaesCalculator />
      <section aria-labelledby="recargas-baes">
        <h2 id="recargas-baes" className="mb-2 text-2xl font-bold">
          Fechas de recarga 2026
        </h2>
        <p className="mb-3">
          La primera recarga depende de la confirmación de la matrícula. A modo de referencia, la
          UNAB informó estas fechas para sus estudiantes:
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <time dateTime="2026-03-09">9 de marzo</time> para estudiantes matriculados hasta el 10
            de febrero.
          </li>
          <li>
            <time dateTime="2026-03-20">20 de marzo</time> para nuevas asignaciones de beneficios de
            arancel publicadas en marzo.
          </li>
          <li>
            Día 1 de cada mes después de marzo, sujeto al cierre mensual de Junaeb informado por la
            institución.
          </li>
        </ul>
        <p className="mt-3">
          La beca solo se puede gastar en <strong>comercios adheridos a la red Junaeb</strong>{' '}
          (supermercados, locales de comida y casinos universitarios autorizados). Para revisar tu
          saldo, fecha exacta de vencimiento mensual y locales cercanos, usa la app de{' '}
          <strong>Pluxee</strong> en la Región Metropolitana o <strong>Edenred</strong> en las demás
          regiones.
        </p>
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-3">
          <li>
            <a className={textLinkClass} href="https://baes.junaeb.cl/BAES/servlet/hantecedentes">
              Resultados en Junaeb
            </a>
          </li>
          <li>
            <a
              className={textLinkClass}
              href="https://ayudamineduc.cl/ficha/beca-de-alimentacion-para-la-educacion-superior-baes"
            >
              Montos y requisitos en Ayuda Mineduc
            </a>
          </li>
          <li>
            <a className={textLinkClass} href="https://www.unab.cl/servicioestudiante/beca-baes/">
              Fechas informadas por la UNAB
            </a>
          </li>
        </ul>
      </section>
      <DisclaimerYMYL organismo="Junaeb" />
      <Link className={textLinkClass} href="/educacion/arancel-referencia">
        Comparar arancel real y de referencia
      </Link>
    </ProgrammaticPage>
  );
}
