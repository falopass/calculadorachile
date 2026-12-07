import type { ReactNode } from 'react';
import Breadcrumbs, { type BreadcrumbItem } from '@/components/navigation/Breadcrumbs';
import JsonLd from '@/components/seo/JsonLd';
import { breadcrumbSchema, faqPageSchema, webPageSchema } from '@/lib/seo/schema';
import { absoluteUrl } from '@/lib/site';

type FAQ = { question: string; answer: string };

export default function ProgrammaticPage({
  path,
  title,
  description,
  crumbs,
  faq,
  children,
}: {
  path: string;
  title: string;
  description: string;
  crumbs: BreadcrumbItem[];
  faq: FAQ[];
  children: ReactNode;
}) {
  const breadcrumbs = [{ label: 'Inicio', href: '/' }, ...crumbs];
  return (
    <div className="container-base py-8 md:py-12">
      <JsonLd
        id="programmatic-page"
        data={[
          webPageSchema({ url: absoluteUrl(path), name: title, description }),
          breadcrumbSchema(breadcrumbs.map(({ label, href }) => ({ name: label, path: href }))),
          faqPageSchema(faq),
        ]}
      />
      <div className="mx-auto max-w-5xl">
        <Breadcrumbs items={breadcrumbs} />
        <header className="mb-7">
          <h1 className="heading-display text-3xl md:text-5xl">{title}</h1>
          <p className="mt-3 max-w-3xl text-lg leading-relaxed text-[var(--foreground-secondary)]">
            {description}
          </p>
        </header>
        <div className="space-y-8">{children}</div>
        <section className="mt-10" aria-labelledby="preguntas-frecuentes">
          <h2 id="preguntas-frecuentes" className="mb-3 text-2xl font-bold">
            Preguntas frecuentes
          </h2>
          {faq.map(({ question, answer }) => (
            <details key={question} className="border-b border-[var(--border)]">
              <summary className="min-h-11 cursor-pointer py-3 font-semibold">{question}</summary>
              <p className="pb-4 text-[var(--foreground-secondary)]">{answer}</p>
            </details>
          ))}
        </section>
      </div>
    </div>
  );
}
