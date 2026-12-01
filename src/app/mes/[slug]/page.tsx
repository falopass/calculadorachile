import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CalendarDays, ExternalLink } from 'lucide-react';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import DisclaimerYMYL from '@/components/DisclaimerYMYL';
import JsonLd from '@/components/seo/JsonLd';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { breadcrumbSchema, faqPageSchema, webPageSchema } from '@/lib/seo/schema';
import { absoluteUrl } from '@/lib/site';
import { formatCLP, formatCLP2 } from '@/lib/formatters';
import { calculators } from '@/data/calculators';
import {
  descripcionMes,
  diaSemana,
  fechaLarga,
  getMesData,
  getMesRef,
  mesesDisponibles,
  nombreDiaCorto,
  tituloMes,
} from '@/lib/meses';
import InternalResourceLinks, { OFFICIAL_DATA_LINKS } from '@/components/seo/InternalResourceLinks';

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return mesesDisponibles.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const ref = getMesRef(slug);
  if (!ref)
    return buildPageMetadata({
      path: `/mes/${slug}`,
      title: 'Mes no encontrado',
      description: 'El mes solicitado no existe.',
      noIndex: true,
    });
  const data = getMesData(ref);
  return buildPageMetadata({
    path: `/mes/${slug}`,
    title: `${tituloMes(data)} en Chile: UF, UTM y feriados`,
    description: descripcionMes(data),
    modifiedTime: data.updatedAt,
  });
}

export default async function MesPage({ params }: Props) {
  const { slug } = await params;
  const ref = getMesRef(slug);
  if (!ref) notFound();
  const data = getMesData(ref);
  const title = `${tituloMes(data)} en Chile`;
  const url = absoluteUrl(`/mes/${slug}`);
  const calcSlugs = [
    ...new Set([
      'calculadora-uf-clp',
      'calculadora-utm-clp',
      ...data.vencimientos.flatMap((v) => v.calculadoras ?? []),
    ]),
  ];
  const calcLinks = calcSlugs.map((s) => calculators.find((c) => c.slug === s)).filter(Boolean);
  const articleSlugs = [...new Set(data.vencimientos.flatMap((v) => v.articulos ?? []))];
  const faq = [
    {
      question: `¿Cuántos feriados tiene ${data.nombre} de ${data.year}?`,
      answer:
        data.feriados.length > 0
          ? `${data.feriados.length} feriados nacionales con fecha confirmada${data.feriadosPendientes.length ? `, además de ${data.feriadosPendientes.length} pendiente(s) de confirmación oficial` : ''}.`
          : data.feriadosPendientes.length > 0
            ? `No hay feriados confirmados en el calendario publicado; hay ${data.feriadosPendientes.length} fecha(s) pendiente(s) de confirmación oficial.`
            : 'No hay feriados nacionales confirmados en este mes según los datos publicados.',
    },
    {
      question: `¿Cuál es la UTM de ${data.nombre} de ${data.year}?`,
      answer: data.utm
        ? `La UTM publicada para ${data.nombre} de ${data.year} es ${formatCLP(data.utm)}.`
        : 'Todavía no está publicada por el SII. Esta página la agregará cuando exista valor oficial.',
    },
    {
      question: `¿Cuál es el sueldo mínimo en ${data.nombre} de ${data.year}?`,
      answer: data.sueldoMinimo
        ? `El ingreso mínimo mensual general es ${formatCLP(data.sueldoMinimo.monto)}. ${data.sueldoMinimo.label}`
        : 'Aún está pendiente del decreto de Hacienda que debe publicarse a más tardar el 15 de enero de 2027; no se proyecta un monto.',
    },
  ];
  const resumenMes = `${tituloMes(data)} en Chile: ${data.utm ? `UTM ${formatCLP(data.utm)}` : 'UTM pendiente'}, ${data.feriados.length} feriado(s) confirmado(s) y vencimientos tributarios en una sola página.`;
  const schemas = [
    webPageSchema({
      url,
      name: `${title}: UF, UTM y feriados`,
      description: descripcionMes(data),
      dateModified: data.updatedAt,
    }),
    breadcrumbSchema([
      { name: 'Inicio', path: '/' },
      { name: 'Mes a mes', path: '/mes' },
      { name: tituloMes(data) },
    ]),
    faqPageSchema(faq),
  ];
  return (
    <>
      <JsonLd id="mes-schemas" data={schemas} />
      <div className="container-base py-8 md:py-12">
        <Breadcrumbs
          items={[
            { label: 'Inicio', href: '/' },
            { label: 'Mes a mes', href: '/mes' },
            { label: tituloMes(data) },
          ]}
        />
        <header className="mx-auto mt-6 max-w-4xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-[var(--accent-muted)] px-3 py-1.5 text-sm font-semibold text-[var(--accent)]">
            <CalendarDays className="h-4 w-4" /> Calendario mensual verificado
          </div>
          <h1 className="heading-display text-3xl md:text-5xl">
            {title}: UF, UTM, feriados y vencimientos
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-[var(--foreground-secondary)]">
            {descripcionMes(data)}
          </p>
          <p className="mt-3 text-sm text-[var(--foreground-muted)]">
            Actualizado con datos disponibles al {fechaLarga(data.updatedAt)} de{' '}
            {data.updatedAt.slice(0, 4)}. Lo no publicado oficialmente se marca como pendiente.
          </p>
          <p className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-sm leading-relaxed text-[var(--foreground-secondary)]">
            <strong className="text-[var(--foreground)]">Respuesta directa:</strong> {resumenMes}{' '}
            Enlaza cada tema con su calculadora o fuente; es un índice editorial del mes, no un
            reemplazo de las fichas oficiales.
          </p>
        </header>

        <section className="mx-auto mt-8 grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border bg-[var(--surface)] p-5">
            <p className="text-xs uppercase text-[var(--foreground-muted)]">UF del mes</p>
            <p className="mt-2 text-2xl font-bold">
              {data.ufResumen ? formatCLP2(data.ufResumen.valor) : 'Pendiente'}
            </p>
            <p className="mt-1 text-xs text-[var(--foreground-muted)]">
              {data.ufResumen
                ? `Valor para el ${fechaLarga(data.ufResumen.fecha)}`
                : 'Sin serie oficial 2027'}
            </p>
          </div>
          <div className="rounded-2xl border bg-[var(--surface)] p-5">
            <p className="text-xs uppercase text-[var(--foreground-muted)]">UTM</p>
            <p className="mt-2 text-2xl font-bold">
              {data.utm ? formatCLP(data.utm) : 'Pendiente'}
            </p>
            <p className="mt-1 text-xs text-[var(--foreground-muted)]">
              {data.utm ? 'Valor mensual SII' : 'Se publica mes a mes'}
            </p>
          </div>
          <div className="rounded-2xl border bg-[var(--surface)] p-5">
            <p className="text-xs uppercase text-[var(--foreground-muted)]">UTA</p>
            <p className="mt-2 text-2xl font-bold">
              {data.uta ? formatCLP(data.uta) : 'Pendiente'}
            </p>
            <p className="mt-1 text-xs text-[var(--foreground-muted)]">12 veces la UTM</p>
          </div>
          <div className="rounded-2xl border bg-[var(--surface)] p-5">
            <p className="text-xs uppercase text-[var(--foreground-muted)]">Sueldo mínimo</p>
            <p className="mt-2 text-2xl font-bold">
              {data.sueldoMinimo ? formatCLP(data.sueldoMinimo.monto) : 'Pendiente'}
            </p>
            <p className="mt-1 text-xs text-[var(--foreground-muted)]">
              {data.sueldoMinimo ? data.sueldoMinimo.label : 'Decreto a más tardar 15-01-2027'}
            </p>
          </div>
        </section>
        <div className="mx-auto mt-4 max-w-5xl">
          <DisclaimerYMYL organismo="los organismos oficiales citados en cada tarjeta" />
          <p className="mt-1 text-sm text-[var(--foreground-muted)]">
            Los plazos marcados como referenciales se calculan con la regla general y deben
            confirmarse con el calendario oficial del SII o el organismo correspondiente.
          </p>
        </div>

        <div className="mx-auto mt-10 grid max-w-6xl gap-8 lg:grid-cols-12">
          <section className="lg:col-span-7">
            <h2 className="text-2xl font-bold">
              Calendario de {data.nombre} de {data.year}
            </h2>
            <div className="mt-4 overflow-x-auto rounded-2xl border bg-[var(--surface)] p-3">
              <table className="w-full min-w-[560px] border-separate border-spacing-1 text-center text-sm">
                <thead>
                  <tr>
                    {Array.from({ length: 7 }, (_, i) => (
                      <th key={i} className="p-2 text-xs font-bold text-[var(--foreground-muted)]">
                        {nombreDiaCorto(i)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.calendario.map((week, wi) => (
                    <tr key={wi}>
                      {week.map((d) => (
                        <td
                          key={d.iso}
                          className={`rounded-lg p-2 align-top ${d.inMonth ? 'bg-[var(--background)]' : 'text-[var(--foreground-muted)] opacity-45'} ${d.feriado ? 'border border-[var(--accent)] bg-[var(--accent-muted)] font-semibold' : ''}`}
                          title={d.feriado}
                        >
                          <span className="block text-sm">{d.day}</span>
                          {d.feriado && (
                            <span className="block text-[10px] leading-tight text-[var(--accent)]">
                              {d.feriadoPendiente ? 'pendiente' : 'feriado'}
                            </span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-xs text-[var(--foreground-muted)]">
              Semana comenzando el lunes. Las fechas pendientes no deben tratarse como feriados
              confirmados.
            </p>

            <h2 className="mt-10 text-2xl font-bold">Feriados de {data.nombre}</h2>
            {data.feriados.length ? (
              <div className="mt-4 overflow-x-auto rounded-2xl border bg-[var(--surface)]">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left">
                      <th className="p-3">Fecha</th>
                      <th className="p-3">Día</th>
                      <th className="p-3">Feriado</th>
                      <th className="p-3">Irrenunciable</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.feriados.map((f) => (
                      <tr key={f.fecha} className="border-t">
                        <td className="p-3">{fechaLarga(f.fecha)}</td>
                        <td className="p-3 capitalize">{diaSemana(f.fecha)}</td>
                        <td className="p-3">{f.nombre}</td>
                        <td className="p-3">{f.irrenunciable ? 'Sí' : 'No'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="mt-3 text-[var(--foreground-secondary)]">
                No hay feriados nacionales confirmados en este mes.
              </p>
            )}
            {data.feriadosPendientes.length > 0 && (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm">
                <strong>Fechas pendientes:</strong>{' '}
                {data.feriadosPendientes
                  .map(
                    (f) =>
                      `${f.nombre} (${fechaLarga(f.fecha)} según la regla legal, pendiente de confirmación)`,
                  )
                  .join('; ')}
                .
              </div>
            )}
          </section>

          <aside className="lg:col-span-5">
            <section className="rounded-2xl border bg-[var(--surface)] p-5">
              <h2 className="text-xl font-bold">Vencimientos y pagos del mes</h2>
              <div className="mt-4 space-y-4">
                {data.vencimientos.map((v) => (
                  <article
                    key={`${v.titulo}-${v.fecha ?? 'sin-fecha'}`}
                    className="border-b pb-4 last:border-0 last:pb-0"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold">{v.titulo}</h3>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                        {v.estado}
                      </span>
                    </div>
                    {v.fecha && (
                      <p className="mt-1 text-sm font-medium text-[var(--accent)]">
                        {fechaLarga(v.fecha)} de {v.fecha.slice(0, 4)}
                      </p>
                    )}
                    <p className="mt-1 text-sm text-[var(--foreground-secondary)]">{v.detalle}</p>
                    <a
                      href={v.fuente.url}
                      target="_blank"
                      rel="noopener"
                      className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)]"
                    >
                      {v.fuente.label}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </article>
                ))}
              </div>
            </section>
            {data.pendientes.length > 0 && (
              <section className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5">
                <h2 className="text-lg font-bold">Datos aún pendientes</h2>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm">
                  {data.pendientes.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </section>
            )}
            {calcLinks.length > 0 && (
              <section className="mt-6 rounded-2xl border bg-[var(--surface)] p-5">
                <h2 className="text-lg font-bold">Calculadoras útiles este mes</h2>
                <div className="mt-3 grid gap-2">
                  {calcLinks.map((c) => (
                    <Link
                      key={c!.id}
                      href={`/calculadoras/${c!.slug}`}
                      className="rounded-xl border p-3 text-sm font-medium hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      {c!.name}
                    </Link>
                  ))}
                </div>
              </section>
            )}
            <section className="mt-6 rounded-2xl border bg-[var(--surface)] p-5">
              <h2 className="text-lg font-bold">Leer más</h2>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <Link
                    className="text-[var(--accent)] hover:underline"
                    href="/guias/feriados-chile-2027"
                  >
                    Feriados Chile 2027: calendario completo
                  </Link>
                </li>
                <li>
                  <Link
                    className="text-[var(--accent)] hover:underline"
                    href="/guias/preparacion-operacion-renta-2027-checklist"
                  >
                    Operación Renta 2027: checklist
                  </Link>
                </li>
                {articleSlugs.map((a) => (
                  <li key={a}>
                    <Link className="text-[var(--accent)] hover:underline" href={`/blog/${a}`}>
                      {a.replaceAll('-', ' ')}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </aside>
        </div>

        <section className="mx-auto mt-12 max-w-6xl">
          <h2 className="text-2xl font-bold">
            UF día a día en {data.nombre} de {data.year}
          </h2>
          {data.ufDias.length ? (
            <div className="mt-4 overflow-x-auto rounded-2xl border bg-[var(--surface)]">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left">
                    <th className="p-3">Fecha</th>
                    <th className="p-3">Día</th>
                    <th className="p-3">Valor UF</th>
                  </tr>
                </thead>
                <tbody>
                  {data.ufDias.map((d) => (
                    <tr key={d.fecha} className="border-t">
                      <td className="p-3">{fechaLarga(d.fecha)}</td>
                      <td className="p-3 capitalize">{diaSemana(d.fecha)}</td>
                      <td className="p-3 font-semibold">{formatCLP2(d.valor)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm">
              La serie diaria de UF de este mes aún no está publicada en los datos del sitio. Se
              agregará automáticamente cuando la fuente pública de valores la actualice.
            </p>
          )}
          <p className="mt-2 text-xs text-[var(--foreground-muted)]">
            Serie UF 2026 incorporada al repositorio desde mindicador.cl, espejo público utilizado
            por el pipeline de valores; la serie oficial de referencia es el Banco Central de Chile.
          </p>
        </section>

        <section className="mx-auto mt-12 max-w-3xl rounded-2xl border bg-[var(--surface)] p-6">
          <h2 className="text-2xl font-bold">Preguntas frecuentes</h2>
          <div className="mt-5 space-y-4">
            {faq.map((f) => (
              <div key={f.question} className="rounded-xl bg-[var(--background)] p-4">
                <h3 className="font-semibold" itemProp="name">
                  {f.question}
                </h3>
                <p className="mt-2 text-sm text-[var(--foreground-secondary)]" itemProp="text">
                  {f.answer}
                </p>
              </div>
            ))}
          </div>
        </section>

        <InternalResourceLinks
          links={OFFICIAL_DATA_LINKS.filter((link) =>
            ['/proximo-feriado', '/ipc-del-mes', '/dolares-a-pesos-chilenos'].includes(link.href),
          )}
          title="Datos oficiales relacionados"
          description="Indicadores vigentes que complementan el calendario de este mes."
          className="mx-auto mt-12 max-w-6xl"
        />
      </div>
    </>
  );
}
