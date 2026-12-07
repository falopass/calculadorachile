import type { ReactNode } from 'react';
import Link from 'next/link';
import DisclaimerYMYL from '@/components/DisclaimerYMYL';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import JsonLd from '@/components/seo/JsonLd';
import { breadcrumbSchema, webPageSchema } from '@/lib/seo/schema';
import { absoluteUrl } from '@/lib/site';
import { JUEGOS } from '@/lib/loterias/types';

export default function LoteriasPage({ title, path, description, children, organismo }: {
  title: string;
  path: string;
  description: string;
  children: ReactNode;
  organismo: string;
}) {
  const hub = path === '/loterias';
  const crumbs = [
    { name: 'Inicio', path: '/' },
    ...(hub ? [] : [{ name: 'Loterías', path: '/loterias' }]),
    { name: title },
  ];
  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <JsonLd data={[
        webPageSchema({ url: absoluteUrl(path), name: title, description }),
        breadcrumbSchema(crumbs),
      ]} />
      <Breadcrumbs items={crumbs.map(({ name, path }) => ({ label: name, href: path }))} />
      <header className="mb-6 border-b border-neutral-200 pb-5">
        <h1 className="text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">{title}</h1>
        <p className="mt-2 max-w-2xl leading-7 text-neutral-700">{description}</p>
        <p className="mt-3 text-sm leading-6 text-neutral-700"><strong>+18 · Juego responsable.</strong> Contenido estrictamente informativo y matemático: CalculaChile no vende boletos, no promueve apuestas ni sugiere combinaciones «ganadoras».</p>
      </header>
      {children}
      <section className="mt-8 border-t border-neutral-200 pt-5" aria-labelledby="fuentes-loterias">
        <h2 id="fuentes-loterias" className="font-bold">Fuentes oficiales y juego responsable</h2>
        <DisclaimerYMYL organismo={organismo} className="mt-2" />
        <p className="mt-2 max-w-3xl text-sm leading-6 text-neutral-700">Valida siempre tus cartones y plazos de cobro en los sitios oficiales de Polla Chilena de Beneficencia y Lotería de Concepción. Cada sorteo es independiente del anterior: ninguna frecuencia pasada predice los próximos números. Si sientes que el juego dejó de ser un pasatiempo, revisa los <a href="https://www.pollachilena.cl/el-valor-del-juego-responsable/" className="font-semibold text-primary underline underline-offset-4">recursos de juego responsable de Polla Chilena</a> o busca orientación general en Salud Responde al 600 360 7777.</p>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-primary">
          <li><a href={JUEGOS.loto.oficial} className="underline underline-offset-4">Polla Chilena de Beneficencia</a></li>
          <li><a href={JUEGOS.kino.oficial} className="underline underline-offset-4">Lotería de Concepción</a></li>
          {!hub && <li><Link href="/loterias" className="underline underline-offset-4">Ir a Loterías en Chile</Link></li>}
        </ul>
      </section>
    </main>
  );
}
