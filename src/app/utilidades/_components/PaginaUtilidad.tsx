import type { ReactNode } from 'react';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import DisclaimerYMYL from '@/components/DisclaimerYMYL';
import JsonLd from '@/components/seo/JsonLd';
import InternalResourceLinks, { type InternalResourceLink } from '@/components/seo/InternalResourceLinks';
import { breadcrumbSchema, faqPageSchema, webPageSchema } from '@/lib/seo/schema';
import { absoluteUrl } from '@/lib/site';

// Esqueleto compartido de las páginas de PR 1 (utilidades, tiempo, UF/UTM,
// escala de notas): respuesta directa, JSON-LD, fuentes y preguntas frecuentes.
// Vive en una carpeta privada (_components) para no generar ruta.

export interface MigaUtilidad {
  name: string;
  path?: string;
}

export interface FaqUtilidad {
  question: string;
  answer: string;
}

export interface FuenteUtilidad {
  name: string;
  url: string;
}

interface PaginaUtilidadProps {
  path: string;
  migas: MigaUtilidad[];
  eyebrow: string;
  titulo: string;
  /** Respuesta directa (también se usa como descripción del WebPage). */
  respuesta: string;
  dateModified: string;
  /** Si se indica, muestra el aviso YMYL con ese organismo. */
  organismo?: string;
  fuentes?: FuenteUtilidad[];
  enlaces?: InternalResourceLink[];
  enlacesTitulo?: string;
  faqs: FaqUtilidad[];
  schemasExtra?: Record<string, unknown>[];
  children: ReactNode;
  /** Contenido explicativo después de la herramienta. */
  despues?: ReactNode;
}

export default function PaginaUtilidad({
  path,
  migas,
  eyebrow,
  titulo,
  respuesta,
  dateModified,
  organismo,
  fuentes = [],
  enlaces = [],
  enlacesTitulo = 'También te puede servir',
  faqs,
  schemasExtra = [],
  children,
  despues,
}: PaginaUtilidadProps) {
  const schemas: Record<string, unknown>[] = [
    webPageSchema({
      url: absoluteUrl(path),
      name: titulo,
      description: respuesta,
      dateModified,
      breadcrumb: migas,
      speakableSelectors: ['#respuesta-directa'],
    }),
    breadcrumbSchema(migas),
    ...schemasExtra,
  ];
  if (faqs.length > 0) schemas.push(faqPageSchema(faqs));

  return (
    <article className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <JsonLd data={schemas} />
      <Breadcrumbs items={migas.map((m) => ({ label: m.name, href: m.path }))} />
      <p className="mt-5 text-sm font-semibold uppercase tracking-wide text-[var(--color-primary-600)]">{eyebrow}</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">{titulo}</h1>
      <p id="respuesta-directa" className="mt-4 text-lg leading-8 text-neutral-700">
        {respuesta}
      </p>
      {organismo ? <DisclaimerYMYL organismo={organismo} className="mt-3" /> : null}

      <div className="mt-8">{children}</div>

      {despues ? <div className="mt-10 space-y-6 leading-7 text-neutral-700">{despues}</div> : null}

      {fuentes.length > 0 ? (
        <section className="mt-10 rounded-3xl bg-neutral-50 p-6" aria-labelledby="fuentes-utilidad">
          <h2 id="fuentes-utilidad" className="text-xl font-bold text-neutral-900">
            Fuentes
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-neutral-700">
            {fuentes.map((f) => (
              <li key={f.url}>
                <a href={f.url} target="_blank" rel="noopener noreferrer" className="font-medium text-[var(--color-primary-600)] underline underline-offset-4">
                  {f.name}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {enlaces.length > 0 ? <InternalResourceLinks links={enlaces} title={enlacesTitulo} className="mt-10" /> : null}

      {faqs.length > 0 ? (
        <section className="mt-10" aria-labelledby="faq-utilidad">
          <h2 id="faq-utilidad" className="text-2xl font-bold text-neutral-900">
            Preguntas frecuentes
          </h2>
          <div className="mt-4 space-y-4">
            {faqs.map((faq) => (
              <details key={faq.question} className="rounded-2xl border border-neutral-200 bg-white p-5">
                <summary className="cursor-pointer font-semibold text-neutral-900">{faq.question}</summary>
                <p className="mt-3 leading-7 text-neutral-700">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}

/** Día calendario actual en Chile (YYYY-MM-DD). */
export function hoyIsoChile(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Santiago',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}
