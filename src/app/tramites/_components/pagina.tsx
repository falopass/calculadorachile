import type { ReactNode } from 'react';
import Link from 'next/link';
import DisclaimerYMYL from '@/components/DisclaimerYMYL';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import JsonLd from '@/components/seo/JsonLd';
import { breadcrumbSchema, webPageSchema } from '@/lib/seo/schema';
import { absoluteUrl } from '@/lib/site';

export type Enlace = { href: string; label: string; descripcion?: string };
export type Ficha = {
  path: string;
  title: string;
  description: string;
  organismo: string;
  fuentes: readonly Enlace[];
  vigencia?: string;
  padres?: readonly Enlace[];
  tituloVisible?: string;
};

export function Pagina({ ficha, children }: { ficha: Ficha; children: ReactNode }) {
  const titulo = ficha.tituloVisible ?? ficha.title;
  const padres = ficha.padres ?? [];
  const migas = [
    { name: 'Inicio', path: '/' },
    ...padres.map(({ label, href }) => ({ name: label, path: href })),
    { name: titulo, path: ficha.path },
  ];
  return (
    <article className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <JsonLd
        data={[
          breadcrumbSchema(migas),
          webPageSchema({
            url: absoluteUrl(ficha.path),
            name: titulo,
            description: ficha.description,
          }),
        ]}
      />
      <Breadcrumbs items={[...padres, { label: titulo }]} />
      <header className="mb-8 max-w-3xl space-y-3 border-l-4 border-[var(--color-primary-500)] pl-4 sm:pl-6">
        <h1 className="break-words text-3xl font-bold tracking-tight sm:text-5xl">{titulo}</h1>
        <p className="text-base leading-relaxed text-[var(--foreground-muted)] sm:text-lg">
          {ficha.description}
        </p>
        {ficha.vigencia && <p className="text-sm font-medium">{ficha.vigencia}</p>}
        <DisclaimerYMYL organismo={ficha.organismo} />
      </header>
      <div className="space-y-8">{children}</div>
      <footer className="mt-10 border-t border-slate-200 pt-5">
        <h2 className="mb-2 text-lg font-semibold">Fuentes</h2>
        <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
          {ficha.fuentes.map(({ href, label }) => (
            <li key={href}>
              <a className={claseEnlace} href={href}>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </footer>
    </article>
  );
}

export const claseEnlace =
  'inline-flex min-h-6 items-center font-medium text-blue-800 underline underline-offset-4 hover:text-blue-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';

export function Tarjetas({ enlaces }: { enlaces: readonly Enlace[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {enlaces.map(({ href, label, descripcion }) => (
        <li key={href}>
          <Link
            href={href}
            className="flex h-full flex-col gap-1 rounded-xl border border-slate-200 bg-white p-4 hover:border-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            <span className="font-semibold text-blue-900">{label}</span>
            {descripcion && <span className="text-sm text-slate-700">{descripcion}</span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}
