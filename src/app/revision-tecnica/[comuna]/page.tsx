import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import DisclaimerYMYL from '@/components/DisclaimerYMYL';
import { getComunaBySlug } from '@/data/comunas-permiso-circulacion';
import {
  PLANTAS_REVISION_TECNICA,
  PRT_DIRECTORIO_URL,
  PRT_URL,
  TOP_COMUNAS_PRT,
} from '@/data/plantas-revision-tecnica';
import { buildPageMetadata } from '@/lib/seo/metadata';
import ProgrammaticPage from '@/app/conversor/ProgrammaticPage';
import { textLinkClass } from '@/app/conversor/styles';
import CalendarioPatente from '../CalendarioPatente';
import RequisitosRevision from '../RequisitosRevision';

export const dynamic = 'force-static';
export const dynamicParams = true;
export const revalidate = 604800;

type Props = { params: Promise<{ comuna: string }> };

export function generateStaticParams() {
  return TOP_COMUNAS_PRT.map((comuna) => ({ comuna }));
}

async function getPage(params: Props['params']) {
  const { comuna: slug } = await params;
  const comuna = PLANTAS_REVISION_TECNICA.find((entry) => entry.slug === slug);
  if (!comuna) notFound();
  const path = '/revision-tecnica/' + comuna.slug;
  const title = 'Revisión técnica en ' + comuna.nombre;
  const description =
    'Consulta las plantas de revisión técnica de ' +
    comuna.nombre +
    ', sus clases y direcciones. Revisa el calendario 2027 por patente.';
  return { comuna, path, title, description };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { path, title, description } = await getPage(params);
  return buildPageMetadata({ path, title, description });
}

export default async function RevisionTecnicaComunaPage({ params }: Props) {
  const { comuna, path, title, description } = await getPage(params);
  const permiso = getComunaBySlug(comuna.slug);
  const faq = [
    {
      question: '¿Dónde hago la revisión técnica en ' + comuna.nombre + ' y cómo reservo hora?',
      answer:
        comuna.plantas
          .map(({ concesionaria, direccion }) =>
            direccion ? concesionaria + ' (' + direccion + ')' : concesionaria,
          )
          .join(', ') +
        '. Te conviene reservar hora online en el sitio de la concesionaria o desde prt.cl antes de ir, sobre todo a fin de mes.',
    },
    {
      question: '¿Qué clase de planta debo elegir y qué pasa con autos nuevos homologados?',
      answer:
        'Para autos particulares, SUV y camionetas livianas corresponde planta clase B (o A y B); las clase A atienden transporte público, taxis y carga pesada. Si tu auto es nuevo y tiene Certificado de Homologación Individual (CHI) vigente, revisa en ese documento el mes y año de tu primera revisión técnica.',
    },
  ];

  return (
    <ProgrammaticPage
      path={path}
      title={title}
      description={description}
      crumbs={[{ label: 'Revisión técnica', href: '/revision-tecnica' }, { label: comuna.nombre }]}
      faq={faq}
    >
      <section aria-labelledby="plantas-comuna">
        <h2 id="plantas-comuna" className="mb-2 text-2xl font-bold">
          Plantas de {comuna.nombre}
        </h2>
        <p className="mb-4 text-sm text-[var(--foreground-secondary)]">
          {comuna.region}. Datos referenciales del directorio del MTT y concesionarias. Para evitar
          filas —especialmente la última semana del mes—, reserva hora online en la web de la
          concesionaria o desde prt.cl y confirma su horario antes de ir.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">
              Directorio de plantas de revisión técnica en {comuna.nombre}
            </caption>
            <thead>
              <tr>
                <th scope="col" className="p-2">
                  Planta
                </th>
                <th scope="col" className="p-2">
                  Dirección
                </th>
                <th scope="col" className="p-2">
                  Clase
                </th>
                <th scope="col" className="p-2">
                  Horario referencial
                </th>
              </tr>
            </thead>
            <tbody>
              {comuna.plantas.map(
                ({ codigo, concesionaria, direccion, clase, laborable, sabado, fuente, nota }) => (
                  <tr className="border-t border-[var(--border)]" key={codigo}>
                    <th scope="row" className="p-2 align-top">
                      {concesionaria}
                      <span className="block font-mono font-normal">{codigo}</span>
                    </th>
                    <td className="p-2 align-top">
                      {direccion ?? 'Consulta el punto de atención'}
                      {nota && (
                        <span className="mt-1 block text-[var(--foreground-secondary)]">
                          {nota}
                        </span>
                      )}
                      {fuente && (
                        <a className={textLinkClass} href={fuente}>
                          Fuente de {codigo}
                        </a>
                      )}
                    </td>
                    <td className="p-2 align-top">{clase}</td>
                    <td className="p-2 align-top">
                      {laborable && <span className="block">Lun. a vie. {laborable}</span>}
                      {sabado && <span className="block">Sáb. {sabado}</span>}
                      {!laborable && !sabado && 'Consulta en PRT.cl'}
                    </td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-3">
          <a href={PRT_URL} className={textLinkClass}>
            Reservar hora o consultar vigencia en PRT.cl
          </a>
          <a href={PRT_DIRECTORIO_URL} className={textLinkClass}>
            Ver directorio oficial del MTT
          </a>
        </div>
      </section>
      <CalendarioPatente />
      <RequisitosRevision />
      <ul className="flex flex-wrap gap-x-5 gap-y-3">
        <li>
          <Link
            className={textLinkClass}
            href={permiso ? '/permiso-circulacion/' + permiso.slug : '/permiso-circulacion'}
          >
            Consultar permiso de circulación{permiso ? ' en ' + comuna.nombre : ''}
          </Link>
        </li>
        <li>
          <Link className={textLinkClass} href="/calculadoras/calculadora-permiso-circulacion">
            Calcular permiso de circulación
          </Link>
        </li>
        <li>
          <Link className={textLinkClass} href={'/codigo-postal/' + comuna.slug}>
            Código postal de {comuna.nombre}
          </Link>
        </li>
      </ul>
      <DisclaimerYMYL organismo="el Ministerio de Transportes y Telecomunicaciones" />
    </ProgrammaticPage>
  );
}
