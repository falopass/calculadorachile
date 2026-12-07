import Link from 'next/link';
import DisclaimerYMYL from '@/components/DisclaimerYMYL';
import { buildPageMetadata } from '@/lib/seo/metadata';
import ProgrammaticPage from '@/app/conversor/ProgrammaticPage';
import { textLinkClass } from '@/app/conversor/styles';
import ArancelCalculator from './ArancelCalculator';

const path = '/educacion/arancel-referencia';
const title = 'Arancel de referencia y real: calcula la brecha';
const description =
  'Compara el arancel real de tu carrera con el arancel de referencia del Mineduc y estima la brecha que debes cubrir con Gratuidad, CAE, Fondo Solidario o becas estatales.';
export const metadata = buildPageMetadata({ path, title, description });

const faq = [
  {
    question: '¿Qué diferencia hay entre arancel real y arancel de referencia?',
    answer:
      'El arancel real es el valor anual que cobra la universidad, IP o CFT por tu carrera. El arancel de referencia lo fija el Mineduc cada año como tope máximo de financiamiento para créditos (CAE, Fondo Solidario) y varias becas estatales. Si el arancel real es más alto, la diferencia se llama «brecha» y corre por cuenta del estudiante.',
  },
  {
    question: '¿Cómo funciona la brecha en Gratuidad, CAE, Fondo Solidario y Becas Mineduc?',
    answer:
      'Con Gratuidad en una institución adscrita no pagas brecha ni matrícula durante la duración nominal de la carrera. En cambio, el CAE (hasta 100 % del arancel de referencia), el Fondo Solidario (50 % a 100 % del arancel de referencia) y becas como la Bicentenario dejan la brecha y la matrícula como copago —salvo que la institución otorgue una beca interna o complementes con otro beneficio. Becas como Juan Gómez Millas o Nuevo Milenio cubren montos anuales fijos con tope.',
  },
  {
    question: '¿Se puede cubrir la brecha combinando CAE con una beca o Fondo Solidario?',
    answer:
      'Sí. El CAE por sí solo financia hasta el arancel de referencia, pero la ficha oficial señala que puede complementar una beca de arancel o el Fondo Solidario hasta cubrir el valor real de la carrera. En la práctica, primero considera el saldo del arancel real que quede después de esos beneficios: el CAE puede financiarlo dentro de su propio tope; si el saldo supera ese tope, la diferencia restante sigue siendo copago. Este simulador calcula cada beneficio por separado; confirma la combinación final en la ficha oficial del CAE y en tu institución.',
  },
];

export default function ArancelReferenciaPage() {
  return (
    <ProgrammaticPage
      path={path}
      title={title}
      description={description}
      crumbs={[{ label: 'Arancel de referencia' }]}
      faq={faq}
    >
      <ArancelCalculator />
      <section aria-labelledby="fuentes-arancel">
        <h2 id="fuentes-arancel" className="mb-2 text-2xl font-bold">
          Dónde consultar tus aranceles
        </h2>
        <p>
          Busca la carrera, sede y año académico en la tabla del Mineduc. Pide a la institución el
          arancel real anual del mismo programa antes de comparar.
        </p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          <li>
            <a
              className={textLinkClass}
              href="https://portal.beneficiosestudiantiles.cl/aranceles-de-referencia"
            >
              Aranceles de referencia del Mineduc
            </a>
          </li>
          <li>
            <a className={textLinkClass} href="https://portal.beneficiosestudiantiles.cl/gratuidad">
              Requisitos de Gratuidad
            </a>
          </li>
          <li>
            <a
              className={textLinkClass}
              href="https://portal.beneficiosestudiantiles.cl/becas-y-creditos/credito-con-garantia-estatal-cae"
            >
              Ficha oficial del CAE en Beneficios Estudiantiles
            </a>
          </li>
          <li>
            <a
              className={textLinkClass}
              href="https://portal.ingresa.cl/el-credito/aranceles-de-referencia/"
            >
              Tope del CAE en Comisión Ingresa
            </a>
          </li>
          <li>
            <a
              className={textLinkClass}
              href="https://portal.beneficiosestudiantiles.cl/becas-y-creditos/fondo-solidario-de-credito-universitario-fscu"
            >
              Cobertura del Fondo Solidario
            </a>
          </li>
        </ul>
      </section>
      <DisclaimerYMYL organismo="el Mineduc y la Comisión Ingresa" />
      <Link className={textLinkClass} href="/educacion/beca-baes">
        Revisar el monto de la Beca BAES
      </Link>
    </ProgrammaticPage>
  );
}
