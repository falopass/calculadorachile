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

/**
 * Piloto CTR 2026-12: comunas cuyo snippet explica cómo buscar el código
 * exacto por calle y número (la búsqueda se hace en CorreosChile).
 */
const PILOTO_BUSQUEDA_POR_CALLE = new Set(['talca']);

export function generateStaticParams() {
  return TOP_COMUNAS_POSTALES.map((comuna) => ({ comuna }));
}

async function getPage(params: Props['params']) {
  const { comuna: slug } = await params;
  const comuna = getComunaPostal(slug);
  if (!comuna) notFound();
  const path = '/codigo-postal/' + comuna.slug;
  const piloto = PILOTO_BUSQUEDA_POR_CALLE.has(comuna.slug);
  const title = piloto
    ? `Código postal de ${comuna.nombre}: cómo buscarlo por calle y número`
    : 'Código postal de ' + comuna.nombre;
  const description = piloto
    ? `El código postal de referencia de ${comuna.nombre} es ${comuna.codigoPostal}. El código exacto de tu calle y número se busca en el sitio oficial de CorreosChile: aquí te explicamos cómo.`
    : 'El código postal de referencia de ' +
      comuna.nombre +
      ' es ' +
      comuna.codigoPostal +
      '. Busca el código exacto de tu calle y número en CorreosChile.';
  return { comuna, path, title, description, piloto };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { comuna, path, piloto } = await getPage(params);
  if (piloto) {
    return buildPageMetadata({
      path,
      title: `Código postal de ${comuna.nombre} | Cómo buscarlo por calle y número`,
      description: `Código de referencia de ${comuna.nombre}: ${comuna.codigoPostal}. El de tu calle y número exactos se busca en CorreosChile; te mostramos los pasos y el enlace oficial.`,
      ogDescription: `Código postal de ${comuna.nombre}: ${comuna.codigoPostal}. Busca el de tu calle y número en CorreosChile.`,
    });
  }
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
  const { comuna, path, title, description, piloto } = await getPage(params);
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
            Código comunal de 7 dígitos solo referencial. Cada calle y número de {comuna.nombre}{' '}
            tiene un código postal propio verificable en correos.cl.
          </p>
          {piloto ? (
            <>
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
              <p className="mt-2 text-sm text-[var(--foreground-secondary)]">
                CalculaChile no busca direcciones: el código exacto de tu calle y número lo entrega el
                buscador oficial de CorreosChile (comuna, calle y número).
              </p>
            </>
          ) : (
            <CopyPostalCode codigo={comuna.codigoPostal} />
          )}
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
