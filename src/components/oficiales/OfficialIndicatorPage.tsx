import Link from 'next/link';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import DisclaimerYMYL from '@/components/DisclaimerYMYL';
import JsonLd from '@/components/seo/JsonLd';
import InternalResourceLinks from '@/components/seo/InternalResourceLinks';
import { absoluteUrl } from '@/lib/site';
import { breadcrumbSchema, faqPageSchema, webPageSchema } from '@/lib/seo/schema';
import {
  formatFechaDato,
  formatValorIndicador,
  resolveIndicator,
  type IndicatorPageConfig,
} from '@/lib/oficiales/seo';

export default async function OfficialIndicatorPage({ config }: { config: IndicatorPageConfig }) {
  const indicator = await resolveIndicator(config);
  const fecha = indicator ? formatFechaDato(indicator.fecha) : null;
  const valor = indicator ? formatValorIndicador(indicator) : null;
  const fuenteNombre = indicator?.fuenteNombre ?? 'fuente oficial';
  const description = indicator && valor
    ? config.descripcion(valor, indicator.fecha, fuenteNombre)
    : `${config.nombre}: datos oficiales en actualización. Vuelve pronto o revisa la fuente original.`;

  const faqs = indicator && valor && fecha
    ? [
        { question: `¿Cuál es ${config.nombre.toLowerCase()}?`, answer: config.respuesta(valor, indicator.fecha) },
        { question: '¿De dónde sale este valor?', answer: `El valor proviene de ${fuenteNombre}. CalculaChile muestra la fecha real de publicación y enlaza a la fuente oficial.` },
        { question: '¿Cada cuánto se actualiza?', answer: `El dato se actualiza automáticamente cuando la fuente publica una nueva observación ${indicator.frecuencia === 'mensual' ? 'mensual' : 'diaria'}.` },
      ]
    : [];

  const schemas = [
    webPageSchema({
      url: absoluteUrl(config.slug),
      name: config.tituloBase,
      description,
      dateModified: indicator?.fecha,
      breadcrumb: [{ name: 'Inicio', path: '/' }, { name: config.tituloBase }],
      speakableSelectors: ['#respuesta-directa'],
    }),
    breadcrumbSchema([{ name: 'Inicio', path: '/' }, { name: config.tituloBase }]),
    ...(faqs.length ? [faqPageSchema(faqs)] : []),
    ...(indicator
      ? [{
          '@context': 'https://schema.org',
          '@type': 'Dataset',
          name: config.nombre,
          description,
          url: absoluteUrl(config.slug),
          inLanguage: 'es-CL',
          license: 'https://creativecommons.org/licenses/by/4.0/',
          dateModified: indicator.fecha,
          creator: { '@type': 'Organization', name: fuenteNombre, url: indicator.fuenteUrl },
          variableMeasured: { '@type': 'PropertyValue', name: config.nombre, value: indicator.valor, unitText: indicator.unidad },
        }]
      : []),
  ];

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <JsonLd data={schemas} />
      <Breadcrumbs items={[{ label: 'Inicio', href: '/' }, { label: config.tituloBase }]} />
      <header className="mt-5">
        <p className="text-sm font-semibold uppercase tracking-wide text-primary">Dato oficial en vivo</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">{config.tituloBase}</h1>
        <p id="respuesta-directa" className="mt-4 max-w-2xl text-lg leading-8 text-neutral-700">
          {indicator && valor ? config.respuesta(valor, indicator.fecha) : 'Los datos oficiales están en actualización; no inventamos ni interpolamos valores.'}
        </p>
        <DisclaimerYMYL organismo="el organismo oficial citado como fuente" className="mt-3" />
      </header>

      {indicator && valor ? (
        <section className="mt-8 rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm" aria-labelledby="valor-actual">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 id="valor-actual" className="text-sm font-semibold uppercase tracking-wide text-neutral-500">Valor publicado</h2>
              <p className="mt-2 text-5xl font-bold tracking-tight text-neutral-950">{valor}</p>
              <p className="mt-2 text-sm text-neutral-600">{config.unidadTexto}</p>
            </div>
            <div className="rounded-2xl bg-neutral-50 p-4 text-sm text-neutral-700">
              <p><strong className="text-neutral-900">Actualizado el:</strong> {fecha}</p>
              <p className="mt-1"><strong className="text-neutral-900">Fuente:</strong> {fuenteNombre}</p>
              <a className="mt-2 inline-flex font-semibold text-primary underline underline-offset-4" href={indicator.fuenteUrl} target="_blank" rel="noopener noreferrer">Ver fuente oficial</a>
            </div>
          </div>
          {indicator.detalle ? <p className="mt-5 text-sm leading-6 text-neutral-600">{indicator.detalle}</p> : null}
        </section>
      ) : (
        <section className="mt-8 rounded-3xl border border-amber-200 bg-amber-50 p-6 text-amber-950">
          <h2 className="font-semibold">Datos en actualización</h2>
          <p className="mt-2 text-sm leading-6">La fuente oficial aún no entrega una observación válida al pipeline. Revisa directamente la autoridad o vuelve más tarde.</p>
          <a className="mt-3 inline-flex font-semibold underline" href={config.fuenteUrl} target="_blank" rel="noopener noreferrer">Fuente oficial</a>
        </section>
      )}

      {indicator?.serie?.length ? (
        <section className="mt-10 overflow-hidden rounded-3xl border border-neutral-200 bg-white" aria-labelledby="historia">
          <div className="border-b border-neutral-200 p-5">
            <h2 id="historia" className="text-xl font-bold text-neutral-900">Historia reciente</h2>
            <p className="mt-1 text-sm text-neutral-600">Serie oficial publicada, sin interpolación.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-neutral-200 text-sm">
              <thead className="bg-neutral-50 text-left text-neutral-600"><tr><th className="px-5 py-3 font-semibold">Fecha</th><th className="px-5 py-3 font-semibold">Valor</th></tr></thead>
              <tbody className="divide-y divide-neutral-100">
                {indicator.serie.slice(0, 18).map((row) => (
                  <tr key={`${row.fecha}-${row.valor}`}><td className="px-5 py-3">{formatFechaDato(row.fecha)}</td><td className="px-5 py-3 font-semibold">{row.valor.toLocaleString('es-CL', { maximumFractionDigits: 3 })}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      <section className="mt-10 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-neutral-200 bg-white p-5">
          <h2 className="text-lg font-semibold text-neutral-900">Qué mide este indicador</h2>
          <p className="mt-2 text-sm leading-relaxed text-neutral-700">{config.contexto}</p>
        </div>
        <div className="rounded-2xl border border-neutral-200 bg-white p-5">
          <h2 className="text-lg font-semibold text-neutral-900">Cómo lo publicamos</h2>
          <p className="mt-2 text-sm leading-relaxed text-neutral-700">{config.metodologia}</p>
        </div>
      </section>

      <InternalResourceLinks
        links={config.relatedLinks}
        title="Calculadoras y datos relacionados"
        description="Continúa con una herramienta o dato oficial conectado con este indicador."
        className="mt-10"
      />

      {faqs.length ? (
        <section className="mt-10" aria-labelledby="preguntas">
          <h2 id="preguntas" className="text-2xl font-bold text-neutral-900">Preguntas frecuentes</h2>
          <div className="mt-4 space-y-4">
            {faqs.map((faq) => (
              <details key={faq.question} className="rounded-2xl border border-neutral-200 bg-white p-5" itemScope itemProp="mainEntity" itemType="https://schema.org/Question">
                <summary className="cursor-pointer font-semibold text-neutral-900" itemProp="name">{faq.question}</summary>
                <div itemScope itemProp="acceptedAnswer" itemType="https://schema.org/Answer"><p className="mt-3 leading-7 text-neutral-700" itemProp="text">{faq.answer}</p></div>
              </details>
            ))}
          </div>
        </section>
      ) : null}

      <section className="mt-10 rounded-3xl bg-neutral-50 p-6 text-sm leading-6 text-neutral-700">
        <h2 className="font-semibold text-neutral-900">Uso responsable del dato</h2>
        <p className="mt-2">Este valor es referencial y corresponde a la publicación oficial indicada. Para decisiones financieras, comerciales o contractuales, verifica siempre la fuente primaria y las condiciones vigentes.</p>
        <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
          <Link className="font-semibold text-primary underline underline-offset-4" href="/metodologia">Metodología y fuentes</Link>
          <Link className="font-semibold text-primary underline underline-offset-4" href="/widget">Widget de indicadores para tu sitio</Link>
        </p>
      </section>
    </main>
  );
}
