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
  const title = 'Código postal de ' + comuna.nombre;
  const description =
    'El código postal de referencia de ' +
    comuna.nombre +
    ' es ' +
    comuna.codigoPostal +
    '. Busca el código exacto de tu calle y número en CorreosChile.';
  return { comuna, path, title, description };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { comuna, path } = await getPage(params);
  // Bonus CTR 2026-12 (GSC 28d: «codigo postal copiapo» 385 imp, «san antonio» 233,
  // «peñalolen» 205, pos. 6,8–8, CTR < 0,5 %): el código va en el title del snippet.
  return buildPageMetadata({
    path,
    title: `Código postal de ${comuna.nombre}: ${comuna.codigoPostal}`,
    description: `El código postal de referencia de ${comuna.nombre} es ${comuna.codigoPostal}. Cópialo en un clic y busca el de tu calle y número exactos en CorreosChile.`,
    ogDescription: `Código postal de ${comuna.nombre}: ${comuna.codigoPostal}. Cópialo en un clic.`,
  });
}

export default async function CodigoPostalComunaPage({ params }: Props) {
  const { comuna, path, title, description } = await getPage(params);
  const permiso = getComunaBySlug(comuna.slug);
  const tienePrt = PLANTAS_REVISION_TECNICA.some((entry) => entry.slug === comuna.slug);
  const faq = [
    {
      question: '¿Cuál es el código postal de ' + comuna.nombre + '?',
      answer:
        'El código postal comunal de referencia de ' +
        comuna.nombre +
        ' es ' +
        comuna.codigoPostal +
        ' (7 dígitos). Recuerda que en Chile cada dirección exacta —calle y número— tiene su propio código postal, verificable en correos.cl.',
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
      <div className="grid gap-6 sm:grid-cols-2">
        <section className={panelClass} aria-labelledby="codigo-de-referencia">
          <h2 id="codigo-de-referencia" className="font-semibold">
            Código comunal de referencia
          </h2>
          <p className="mb-4 mt-2 font-mono text-4xl font-semibold tabular-nums">
            {comuna.codigoPostal}
          </p>
          <p className="mb-4 text-sm text-[var(--foreground-secondary)]">
            Código comunal de 7 dígitos solo referencial. Cada calle y número de {comuna.nombre}{' '}
            tiene un código postal propio verificable en correos.cl.
          </p>
          <CopyPostalCode codigo={comuna.codigoPostal} />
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
            <li>Selecciona {comuna.nombre} e ingresa tu calle y número exacto.</li>
            <li>Copia los 7 dígitos que entrega el sistema para tu envío o compra online.</li>
          </ol>
          <a href={CORREOS_URL} className={textLinkClass}>
            Verificar dirección exacta en correos.cl
          </a>
        </section>
      </div>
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
