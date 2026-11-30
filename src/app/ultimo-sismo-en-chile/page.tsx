import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import DisclaimerYMYL from '@/components/DisclaimerYMYL';
import JsonLd from '@/components/seo/JsonLd';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { breadcrumbSchema, webPageSchema } from '@/lib/seo/schema';
import { fetchUltimosSismos } from '@/lib/oficiales/sismos';
import { absoluteUrl } from '@/lib/site';

export const revalidate = 300;

function fechaSismo(iso: string) {
  return new Intl.DateTimeFormat('es-CL', { timeZone: 'America/Santiago', dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso));
}

async function eventos() {
  return fetchUltimosSismos(10);
}

export async function generateMetadata() {
  const list = await eventos();
  const first = list[0];
  const title = first ? `Último sismo en Chile: M${first.magnitud.toFixed(1)}`.slice(0, 60) : 'Último sismo en Chile';
  return buildPageMetadata({
    path: '/ultimo-sismo-en-chile',
    title,
    description: first
      ? `Último evento reportado por el CSN: magnitud ${first.magnitud.toFixed(1)}, ${first.referencia}, ${fechaSismo(first.fechaUtc)}. Lista oficial de sismos recientes.`
      : 'Últimos sismos reportados por el Centro Sismológico Nacional de la Universidad de Chile, con magnitud, hora, profundidad y referencia.',
    keywords: ['último sismo en chile', 'temblor hoy', 'sismos chile', 'csn'],
    modifiedTime: first?.fechaUtc,
    noIndex: !first,
  });
}

export default async function UltimoSismoPage() {
  const list = await eventos();
  const first = list[0];
  const answer = first
    ? `El último evento publicado por el Centro Sismológico Nacional fue de magnitud ${first.magnitud.toFixed(1)}, a ${first.profundidadKm.toLocaleString('es-CL')} km de profundidad, con referencia ${first.referencia}, el ${fechaSismo(first.fechaUtc)}.`
    : 'El servicio público del Centro Sismológico Nacional no devolvió eventos recientes al actualizar esta página.';
  const description = 'Eventos sísmicos publicados por el Centro Sismológico Nacional de la Universidad de Chile.';
  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <JsonLd data={[
        webPageSchema({ url: absoluteUrl('/ultimo-sismo-en-chile'), name: 'Último sismo en Chile', description, dateModified: first?.fechaUtc, breadcrumb: [{ name: 'Inicio', path: '/' }, { name: 'Último sismo en Chile' }], speakableSelectors: ['#respuesta-directa'] }),
        breadcrumbSchema([{ name: 'Inicio', path: '/' }, { name: 'Último sismo en Chile' }]),
      ]} />
      <Breadcrumbs items={[{ label: 'Inicio', href: '/' }, { label: 'Último sismo en Chile' }]} />
      <p className="mt-5 text-sm font-semibold uppercase tracking-wide text-primary">Centro Sismológico Nacional</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">Último sismo en Chile</h1>
      <p id="respuesta-directa" className="mt-4 text-lg leading-8 text-neutral-700">{answer}</p>
      <DisclaimerYMYL organismo="el Centro Sismológico Nacional de la Universidad de Chile" className="mt-3" />
      <section className="mt-8 overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-sm">
        <div className="border-b border-neutral-200 p-5">
          <h2 className="text-xl font-bold text-neutral-900">Eventos recientes</h2>
          <p className="mt-1 text-sm text-neutral-600">Datos públicos FDSNWS del CSN. Esta página no emite alertas ni predicciones.</p>
        </div>
        {list.length ? (
          <div className="overflow-x-auto"><table className="min-w-full divide-y divide-neutral-200 text-sm">
            <thead className="bg-neutral-50 text-left text-neutral-600"><tr><th className="px-5 py-3 font-semibold">Fecha y hora</th><th className="px-5 py-3 font-semibold">Magnitud</th><th className="px-5 py-3 font-semibold">Referencia</th><th className="px-5 py-3 font-semibold">Profundidad</th></tr></thead>
            <tbody className="divide-y divide-neutral-100">{list.map((s) => <tr key={s.id}><td className="px-5 py-3">{fechaSismo(s.fechaUtc)}</td><td className="px-5 py-3 font-semibold">M{s.magnitud.toFixed(1)}</td><td className="px-5 py-3">{s.referencia}</td><td className="px-5 py-3">{s.profundidadKm.toLocaleString('es-CL')} km</td></tr>)}</tbody>
          </table></div>
        ) : <div className="p-6 text-neutral-700">Datos en actualización. Revisa la fuente oficial del CSN.</div>}
      </section>
      <section className="mt-8 rounded-3xl bg-neutral-50 p-6 text-sm leading-6 text-neutral-700">
        <h2 className="font-semibold text-neutral-900">Autoridad y uso responsable</h2>
        <p className="mt-2">El Centro Sismológico Nacional de la Universidad de Chile es la autoridad técnica de referencia. En emergencias sigue las instrucciones de ONEMI/SENAPRED y de las autoridades locales.</p>
        <a className="mt-3 inline-flex font-semibold text-primary underline underline-offset-4" href="https://csn.uchile.cl/" target="_blank" rel="noopener noreferrer">Ir al Centro Sismológico Nacional</a>
      </section>
    </main>
  );
}
