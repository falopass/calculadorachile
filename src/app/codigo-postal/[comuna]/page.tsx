import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  CORREOS_URL,
  GEONAMES_URL,
  getComunaPostal,
  TOP_COMUNAS_POSTALES,
} from '@/data/codigos-postales-chile';
import { getComunaBySlug } from '@/data/comunas-permiso-circulacion';
import { PLANTAS_REVISION_TECNICA } from '@/data/plantas-revision-tecnica';
import { buildPageMetadata } from '@/lib/seo/metadata';
import ProgrammaticPage from '@/app/conversor/ProgrammaticPage';
import { panelClass, textLinkClass } from '@/app/conversor/styles';
import CopyPostalCode from '../CopyPostalCode';

export const dynamic = 'force-static';
export const dynamicParams = true;
export const revalidate = 604800;

type Props = { params: Promise<{ comuna: string }> };

export function generateStaticParams() {
  return TOP_COMUNAS_POSTALES.map((comuna) => ({ comuna }));
}

async function getPage(params: Props['params']) {
  const { comuna: slug } = await params;
  const comuna = getComunaPostal(slug);
  if (!comuna) notFound();
  const path = '/codigo-postal/' + comuna.slug;
  const title = `Código postal de ${comuna.nombre}`;
  const description = `El código postal referencial de ${comuna.nombre} es ${comuna.codigoPostal}. Para recibir una encomienda, busca los 7 dígitos de tu calle y número en CorreosChile.`;
  return { comuna, path, title, description };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { comuna, path, title, description } = await getPage(params);
  const referencia = `${title}: ${comuna.codigoPostal}`;
  const conDireccion = `${referencia} y búsqueda por dirección`;
  return buildPageMetadata({
    path,
    title: conDireccion.length <= 60 ? conDireccion : referencia,
    description,
    ogDescription: `${referencia}. Busca el código exacto por calle y número en CorreosChile.`,
  });
}

export default async function CodigoPostalComunaPage({ params }: Props) {
  const { comuna, path, title, description } = await getPage(params);
  const permiso = getComunaBySlug(comuna.slug);
  const tienePrt = PLANTAS_REVISION_TECNICA.some((entry) => entry.slug === comuna.slug);
  const faq = [
    {
      question: '¿Cuál es el código postal de ' + comuna.nombre + '?',
      answer: description,
    },
    {
      question: '¿Cómo encuentro el código postal exacto de mi casa en ' + comuna.nombre + '?',
      answer:
        'Entra al buscador oficial de CorreosChile en correos.cl, selecciona ' +
        comuna.nombre +
        ' y escribe tu calle y numeración. Ese código exacto es el más recomendable para encomiendas y compras internacionales.',
    },
  ];

  return (
    <ProgrammaticPage
      path={path}
      title={title}
      description={description}
      crumbs={[{ label: 'Códigos postales', href: '/codigo-postal' }, { label: comuna.nombre }]}
      faq={faq}
    >
      {comuna.slug === 'chillan-viejo' && (
        <p className="mb-4 text-sm text-[var(--foreground-secondary)]">
          <Link className={textLinkClass} href="/codigo-postal/chillan">
            ¿Buscabas Chillán?
          </Link>{' '}
          Chillán y Chillán Viejo son comunas distintas, con códigos postales propios.
        </p>
      )}
      <div className="grid gap-6 sm:grid-cols-2">
        <section className={panelClass} aria-labelledby="codigo-de-referencia">
          <h2 id="codigo-de-referencia" className="font-semibold">
            Código comunal de referencia
          </h2>
          <p className="mb-4 mt-2 font-mono text-4xl font-semibold tabular-nums">
            {comuna.codigoPostal}
          </p>
          <p className="mb-4 text-sm text-[var(--foreground-secondary)]">
            Úsalo si el formulario pide una referencia comunal. Para despachos, confirma la
            dirección con CorreosChile.
          </p>
          <div className="flex flex-wrap items-start gap-3">
            <CopyPostalCode codigo={comuna.codigoPostal} />
            <a
              href={CORREOS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center rounded-lg border border-[var(--accent)] px-4 py-2 font-semibold text-[var(--accent)]"
            >
              Buscar por calle y número en CorreosChile
            </a>
          </div>
          <dl className="mt-4 space-y-2 text-sm">
            <div>
              <dt className="font-semibold">Región</dt>
              <dd>{comuna.region}</dd>
            </div>
            <div>
              <dt className="font-semibold">Provincia</dt>
              <dd>{comuna.provincia}</dd>
            </div>
            <div>
              <dt className="font-semibold">Código de área de telefonía fija</dt>
              <dd>+56 {comuna.codigoArea}</dd>
            </div>
          </dl>
        </section>
        <section className={panelClass} aria-labelledby="codigo-por-domicilio">
          <h2 id="codigo-por-domicilio" className="text-xl font-bold">
            Busca el código exacto de una dirección
          </h2>
          <ol className="my-4 list-decimal space-y-2 pl-5">
            <li>Entra al buscador oficial de CorreosChile (correos.cl).</li>
            <li>Elige la comuna de {comuna.nombre} y escribe el nombre completo de la calle.</li>
            <li>Ingresa el número de la casa o del edificio. Si vives en departamento, agrega su número en los datos del despacho.</li>
            <li>Presiona «Buscar» y copia los 7 dígitos que entrega CorreosChile para tu envío.</li>
          </ol>
          <a href={CORREOS_URL} className={textLinkClass}>
            Verificar dirección exacta en correos.cl
          </a>
        </section>
      </div>
      {comuna.slug === 'talca' && (
        <section className={panelClass}>
          <table className="w-full text-left text-sm">
            <caption className="mb-3 text-left text-xl font-bold">
              Cómo buscar una dirección en Talca
            </caption>
            <thead>
              <tr>
                <th scope="col" className="p-2">Sector o calle</th>
                <th scope="col" className="p-2">Qué ingresar en CorreosChile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              <tr>
                <th scope="row" className="p-2">Centro, calle 1 Sur</th>
                <td className="p-2">Escribe «1 Sur» en calle. El 1 es parte del nombre. En número va el de la puerta del local o la casa.</td>
              </tr>
              <tr>
                <th scope="row" className="p-2">1 Norte con 1 Oriente</th>
                <td className="p-2">La esquina sirve para ubicarse. Pide al destinatario la calle de acceso y el número municipal del inmueble.</td>
              </tr>
              <tr>
                <th scope="row" className="p-2">Villa o condominio</th>
                <td className="p-2">Confirma la calle y numeración del acceso. Incluye la villa y el número de casa en las indicaciones de entrega.</td>
              </tr>
            </tbody>
          </table>
          <p className="mt-3 text-sm">
            El nombre del sector por sí solo no determina el código. Referencias de la Municipalidad
            de Talca en <a className={textLinkClass} href="https://www.talca.cl/?p=11303">1 Sur</a>{' '}
            y <a className={textLinkClass} href="https://www.talca.cl/?page_id=9226">1 Norte</a>.
          </p>
        </section>
      )}
      {comuna.vecinas.length > 0 && (
        <section aria-labelledby="comunas-vecinas">
          <h2 id="comunas-vecinas" className="mb-3 text-2xl font-bold">
            Comunas vecinas
          </h2>
          <ul className="flex flex-wrap gap-x-5 gap-y-3">
            {comuna.vecinas.map((slug) => (
              <li key={slug}>
                <Link className={textLinkClass} href={'/codigo-postal/' + slug}>
                  {getComunaPostal(slug)?.nombre}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {(permiso || tienePrt) && (
        <ul className="flex flex-wrap gap-4" aria-label="Trámites de la comuna">
          {permiso && (
            <li>
              <Link className={textLinkClass} href={'/permiso-circulacion/' + permiso.slug}>
                Permiso de circulación en {comuna.nombre}
              </Link>
            </li>
          )}
          {tienePrt && (
            <li>
              <Link className={textLinkClass} href={'/revision-tecnica/' + comuna.slug}>
                Revisión técnica en {comuna.nombre}
              </Link>
            </li>
          )}
        </ul>
      )}
      <p className="text-sm text-[var(--foreground-secondary)]">
        Referencia comunal de{' '}
        <a className={textLinkClass} href={GEONAMES_URL}>
          GeoNames (CC BY 4.0)
        </a>
        .
      </p>
    </ProgrammaticPage>
  );
}
