import type { ReactNode } from 'react';
import Link from 'next/link';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import JsonLd from '@/components/seo/JsonLd';
import { breadcrumbSchema, webPageSchema } from '@/lib/seo/schema';
import { absoluteUrl } from '@/lib/site';

export default function AstrologiaPage({ title, path, description, children }: {
  title: string;
  path: string;
  description: string;
  children: ReactNode;
}) {
  const hub = path === '/astrologia';
  const crumbs = [
    { name: 'Inicio', path: '/' },
    ...(hub ? [] : [{ name: 'Astrología', path: '/astrologia' }]),
    { name: title },
  ];
  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <JsonLd data={[
        webPageSchema({ url: absoluteUrl(path), name: title, description }),
        breadcrumbSchema(crumbs),
      ]} />
      <Breadcrumbs items={crumbs.map(({ name, path }) => ({ label: name, href: path }))} />
      <header className="mb-7 border-b border-neutral-200 pb-6">
        <h1 className="text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">{title}</h1>
        <p className="mt-3 max-w-2xl leading-7 text-neutral-700">{description}</p>
        <p role="note" className="mt-2 text-sm text-neutral-600">Contenido cultural y de entretenimiento. La astrología y la numerología no tienen respaldo científico como método de predicción ni reemplazan asesoría médica, psicológica o financiera.</p>
      </header>
      {children}
      {!hub && <Link className="mt-8 inline-block font-semibold text-primary underline underline-offset-4" href="/astrologia">Ver todas las herramientas de astrología</Link>}
    </main>
  );
}
