import Link from 'next/link';
import DisclaimerYMYL from '@/components/DisclaimerYMYL';
import { REGIONES_POSTALES } from '@/data/codigos-postales-chile';
import {
  PLANTAS_REVISION_TECNICA,
  PRT_DIRECTORIO_URL,
  PRT_URL,
} from '@/data/plantas-revision-tecnica';
import { buildPageMetadata } from '@/lib/seo/metadata';
import ComunaDirectory from '@/app/codigo-postal/ComunaDirectory';
import ProgrammaticPage from '@/app/conversor/ProgrammaticPage';
import { textLinkClass } from '@/app/conversor/styles';
import CalendarioPatente from './CalendarioPatente';
import RequisitosRevision from './RequisitosRevision';

const path = '/revision-tecnica';
const title = 'Revisión técnica 2027 por patente y comuna';
const description =
  'Consulta el mes de revisión técnica según el último dígito de tu patente, busca una planta por comuna y revisa los documentos requeridos.';
export const metadata = buildPageMetadata({ path, title, description });

const faq = [
  {
    question: '¿En qué mes me toca la revisión técnica?',
    answer:
      'Depende del último dígito de tu patente según el calendario oficial del MTT (por ejemplo, 9 en enero, 0 en febrero, 1 en abril, 2 en mayo). También puedes adelantarla el mes anterior sin multa. Si tu vehículo tiene revisión semestral (taxis, buses, transporte escolar o carga), revisa la fecha de vencimiento impresa en tu certificado.',
  },
  {
    question: '¿Los autos nuevos homologados deben hacer revisión técnica?',
    answer:
      'No el primer año. Los vehículos livianos nuevos con Certificado de Homologación Individual (CHI) están exentos inicialmente y deben hacer su primera revisión técnica al vencer el plazo indicado en el CHI (habitualmente a los 2 o 3 años según fecha de inscripción y último dígito de patente).',
  },
  {
    question: '¿Conviene reservar hora online y puedo ir a otra comuna?',
    answer:
      'Sí: los vehículos particulares pueden hacer la revisión en cualquier planta clase B o A y B del país, sin importar dónde sacaste el permiso de circulación. Reserva hora online en el sitio de la concesionaria o desde prt.cl para evitar filas, sobre todo la última semana del mes.',
  },
];

export default function RevisionTecnicaPage() {
  return (
    <ProgrammaticPage
      path={path}
      title={title}
      description={description}
      crumbs={[{ label: 'Revisión técnica' }]}
      faq={faq}
    >
      <CalendarioPatente />
      <section aria-labelledby="buscar-planta">
        <h2 id="buscar-planta" className="mb-3 text-2xl font-bold">
          Busca plantas por comuna
        </h2>
        <ComunaDirectory
          entries={PLANTAS_REVISION_TECNICA.map(({ slug, nombre, region }) => ({
            slug,
            nombre,
            region,
          }))}
          regions={REGIONES_POSTALES.map(({ nombre }) => nombre)}
          basePath={path}
        />
      </section>
      <RequisitosRevision />
      <ul className="flex flex-wrap gap-x-5 gap-y-3">
        <li>
          <a className={textLinkClass} href={PRT_URL}>
            Consultar vigencia y reservar en PRT.cl
          </a>
        </li>
        <li>
          <a className={textLinkClass} href={PRT_DIRECTORIO_URL}>
            Directorio oficial de plantas del MTT
          </a>
        </li>
        <li>
          <Link className={textLinkClass} href="/calculadoras/calculadora-permiso-circulacion">
            Calcular permiso de circulación
          </Link>
        </li>
      </ul>
      <DisclaimerYMYL organismo="el Ministerio de Transportes y Telecomunicaciones" />
    </ProgrammaticPage>
  );
}
