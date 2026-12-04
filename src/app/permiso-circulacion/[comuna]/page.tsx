import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Car,
  CheckCircle2,
  ExternalLink,
  MapPin,
  Route,
  ShieldCheck,
} from 'lucide-react';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import DisclaimerYMYL from '@/components/DisclaimerYMYL';
import JsonLd from '@/components/seo/JsonLd';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { breadcrumbSchema, faqPageSchema, webPageSchema } from '@/lib/seo/schema';
import { absoluteUrl } from '@/lib/site';
import {
  COMUNAS_PERMISO_CIRCULACION,
  COMUNAS_UPDATED_AT,
  OFICIAL_URLS_PERMISO,
  REQUISITOS_PERMISO_2027,
  REVISION_TECNICA_2027_CALENDARIO,
  buildComunaSeoDescription,
  buildComunaSeoTitle,
  getComunaBySlug,
  getComunasVecinas,
} from '@/data/comunas-permiso-circulacion';

interface Props {
  params: Promise<{ comuna: string }>;
}

export function generateStaticParams() {
  return COMUNAS_PERMISO_CIRCULACION.map((c) => ({ comuna: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { comuna: slug } = await params;
  const comuna = getComunaBySlug(slug);
  if (!comuna) {
    return buildPageMetadata({
      path: `/permiso-circulacion/${slug}`,
      title: 'Comuna no encontrada',
      description: 'La comuna solicitada no figura en el directorio de Permiso de Circulación.',
      noIndex: true,
    });
  }

  return buildPageMetadata({
    path: `/permiso-circulacion/${comuna.slug}`,
    title: buildComunaSeoTitle(comuna),
    description: buildComunaSeoDescription(comuna),
    modifiedTime: COMUNAS_UPDATED_AT,
  });
}

export default async function ComunaPermisoCirculacionPage({ params }: Props) {
  const { comuna: slug } = await params;
  const comuna = getComunaBySlug(slug);
  if (!comuna) notFound();

  const seoTitle = buildComunaSeoTitle(comuna);
  const seoDescription = buildComunaSeoDescription(comuna);
  const url = absoluteUrl(`/permiso-circulacion/${comuna.slug}`);
  const vecinas = getComunasVecinas(comuna);

  const faq = [
    {
      question: `¿Dónde pagar el Permiso de Circulación 2027 en ${comuna.nombre}?`,
      answer: `El pago oficial del Permiso de Circulación 2027 en ${comuna.nombre} se realiza en el portal institucional de la municipalidad (${comuna.portalMunicipalUrl}) entre el 1 de febrero y el 31 de marzo para vehículos particulares, en una cuota o en dos cuotas (marzo y agosto).`,
    },
    {
      question: `¿Cuesta distinto el Permiso de Circulación en ${comuna.nombre} que en otra comuna?`,
      answer: `No. El valor del Permiso de Circulación para un mismo vehículo es idéntico en todo Chile porque se calcula sobre la tasación fiscal oficial publicada por el SII. Si el año pasado pagaste en otro municipio y quieres pagar en ${comuna.nombre}, puedes solicitar el traslado de comuna sin costo adicional.`,
    },
    {
      question: `¿Qué documentos necesito para renovar en ${comuna.nombre} en 2027?`,
      answer: `Necesitas cuatro requisitos obligatorios: permiso de circulación anterior pagado, Revisión Técnica y de gases vigente (u homologación en autos nuevos), SOAP 2027 vigente bajo Ley Jacinta (600 UF muerte/incapacidad total, 400 UF parcial y 600 UF gastos médicos) y no registrar multas impagas en el Registro Civil ni figurar en el Registro de Pasajeros Infractores.`,
    },
    {
      question: comuna.tieneRestriccionVehicularRM
        ? `¿Aplica restricción vehicular y cobro TAG al circular en ${comuna.nombre}?`
        : `¿Cómo afectan las multas TAG o de tránsito al permiso en ${comuna.nombre}?`,
      answer: comuna.tieneRestriccionVehicularRM
        ? `Sí. ${comuna.nombre} forma parte de la zona afecta a restricción vehicular de la Región Metropolitana (habitualmente de mayo a agosto según calendario MTT) y conecta con autopistas urbanas concesionadas con TAG. Las multas TAG anotadas en el Registro Civil bloquean la renovación del permiso hasta ser regularizadas.`
        : `Aunque en ${comuna.nombre} no rige la restricción vehicular permanente de la Región Metropolitana, cualquier multa de tránsito o multa TAG impaga que esté anotada en el Registro Civil al 30 de noviembre del año anterior impide pagar el Permiso de Circulación 2027 hasta saldarla.`,
    },
    {
      question: `¿Cómo pagar el Permiso de Circulación atrasado en ${comuna.nombre}?`,
      answer: `Si pagas después del 31 de marzo pierdes la opción de 2 cuotas y debes pagar el total en una sola cuota con reajuste IPC y el interés penal diario vigente (art. 48 del DL 3.063 y art. 53 del Código Tributario, tasa variable según Ley 21.713), liquidado directamente por el municipio. Para regularizar en ${comuna.nombre}, verifica tu liquidación en ${comuna.portalMunicipalUrl} o en la Dirección de Tránsito municipal con SOAP y Revisión Técnica vigentes.`,
    },
    {
      question: `¿Cómo verificar si mi Permiso de Circulación de ${comuna.nombre} está vigente?`,
      answer: `Puedes verificar y descargar tu comprobante digital con la patente en el portal oficial de ${comuna.nombre} (${comuna.portalMunicipalUrl}). Antes de renovar, confirma también en consultamultas.srcei.cl que no existan multas anotadas que bloqueen el pago.`,
    },
  ];

  const schemas = [
    webPageSchema({
      url,
      name: seoTitle,
      description: seoDescription,
      dateModified: COMUNAS_UPDATED_AT,
    }),
    breadcrumbSchema([
      { name: 'Inicio', path: '/' },
      { name: 'Permiso de Circulación', path: '/permiso-circulacion' },
      { name: comuna.nombre },
    ]),
    faqPageSchema(faq),
  ];

  const connectedTools = [
    {
      href: '/calculadoras/calculadora-permiso-circulacion',
      title: 'Calculadora Permiso de Circulación',
      description: 'Estima el valor 2027 según tasación fiscal SII y escala progresiva.',
    },
    {
      href: '/calculadoras/calculadora-soap-2027',
      title: 'Calculadora SOAP 2027',
      description:
        'Coberturas Ley Jacinta (600 UF) en pesos, rangos orientativos y multa sin SOAP.',
    },
    {
      href: '/calculadoras/calculadora-multas-transito',
      title: 'Calculadora de Multas de Tránsito',
      description: 'Calcula el monto en UTM y el descuento por pronto pago antes de renovar.',
    },
    {
      href: '/blog/revision-tecnica-chile-2027-calendario-patente',
      title: 'Revisión Técnica 2027 por dígito',
      description: 'Revisa calendario completo, mes de adelanto y consulta oficial en PRT.cl.',
    },
  ];

  return (
    <>
      <JsonLd id={`permiso-comuna-${comuna.slug}`} data={schemas} />
      <div className="container-base py-8 md:py-12">
        <Breadcrumbs
          items={[
            { label: 'Inicio', href: '/' },
            { label: 'Permiso de Circulación', href: '/permiso-circulacion' },
            { label: comuna.nombre },
          ]}
        />

        {/* Cabecera + Respuesta Directa AEO */}
        <header className="mx-auto mt-6 max-w-4xl">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-muted)] px-3 py-1.5 text-sm font-semibold text-[var(--accent)]">
              <Car className="h-4 w-4" aria-hidden="true" />
              {comuna.region} ({comuna.regionNumero})
            </span>
            {comuna.tieneRestriccionVehicularRM && (
              <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                Zona con restricción vehicular RM
              </span>
            )}
            {comuna.tieneAutopistasTag && (
              <span className="rounded-full bg-[var(--surface)] px-3 py-1 text-xs font-semibold text-[var(--foreground-secondary)] border border-[var(--border)]">
                Conexión autopistas TAG
              </span>
            )}
          </div>

          <h1 className="heading-display text-3xl md:text-5xl">
            Permiso de Circulación {comuna.nombre} 2027
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-[var(--foreground-secondary)]">
            Guía práctica para renovar tu Permiso de Circulación 2027 en {comuna.nombre}: acceso al
            portal municipal oficial, requisitos obligatorios, pago en dos cuotas y traslado de
            comuna.
          </p>

          {/* Bloque AEO de respuesta directa */}
          <div className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 md:p-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent)]">
              Respuesta rápida 2027 · {comuna.nombre}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[var(--foreground-secondary)]">
              El plazo legal para vehículos particulares en{' '}
              <strong className="text-[var(--foreground)]">{comuna.nombre}</strong> va del{' '}
              <strong className="text-[var(--foreground)]">
                1 de febrero al 31 de marzo de 2027
              </strong>
              . Puedes pagar en <strong className="text-[var(--foreground)]">1 cuota</strong> o en{' '}
              <strong className="text-[var(--foreground)]">2 cuotas</strong> (50% hasta el 31 de
              marzo y el saldo hasta el 31 de agosto con reajuste por IPC). Si el año pasado pagaste
              en otra comuna, puedes solicitar el{' '}
              <strong className="text-[var(--foreground)]">traslado a {comuna.nombre}</strong>{' '}
              directamente en el portal municipal adjuntando tu permiso anterior: el impuesto es el
              mismo en todo Chile según tasación fiscal SII.
            </p>

            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href={comuna.portalMunicipalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-95"
              >
                Ir al portal oficial de {comuna.nombre}
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link
                href="/calculadoras/calculadora-permiso-circulacion"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm font-semibold text-[var(--foreground)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                Calcular valor estimado SII
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <p className="mt-3 text-xs text-[var(--foreground-muted)]">
              Enlace verificado: {comuna.portalMunicipalLabel} ({comuna.portalMunicipalUrl}).
            </p>
          </div>
        </header>

        {/* Checklist 4 requisitos obligatorios 2027 */}
        <section aria-labelledby="requisitos-2027" className="mx-auto mt-10 max-w-5xl">
          <h2 id="requisitos-2027" className="text-2xl font-bold">
            4 requisitos obligatorios para renovar en {comuna.nombre} (2027)
          </h2>
          <p className="mt-2 text-sm text-[var(--foreground-secondary)]">
            Antes de ingresar tu patente en el portal municipal, verifica estos cuatro puntos para
            evitar rechazos durante marzo.
          </p>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {REQUISITOS_PERMISO_2027.map((req) => (
              <article
                key={req.id}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
              >
                <div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]"
                      aria-hidden="true"
                    />
                    <h3 className="font-semibold text-[var(--foreground)]">{req.titulo}</h3>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--foreground-secondary)]">
                    {req.detalle}
                  </p>
                </div>
                <a
                  href={req.fuenteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline"
                >
                  {req.fuenteLabel}
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </article>
            ))}
          </div>
        </section>

        {/* Contexto local real de la comuna */}
        <section aria-labelledby="contexto-local" className="mx-auto mt-10 max-w-5xl">
          <h2 id="contexto-local" className="text-2xl font-bold">
            Contexto local al renovar en {comuna.nombre}
          </h2>
          <div className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 md:p-6">
            <p className="text-sm leading-relaxed text-[var(--foreground-secondary)]">
              {comuna.notaLocal}
            </p>

            <div className="mt-5 grid gap-4 md:grid-cols-3">
              <div className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <AlertTriangle className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                  Restricción vehicular RM
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[var(--foreground-secondary)]">
                  {comuna.tieneRestriccionVehicularRM
                    ? `Aplica en ${comuna.nombre} (perímetro RM). Revisa el calendario anual del MTT que opera normalmente de mayo a agosto.`
                    : `No aplica la restricción vehicular permanente de la RM en ${comuna.nombre}, salvo episodios ambientales críticos regionales cuando corresponda.`}
                </p>
              </div>

              <div className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Route className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                  Autopistas y deudas TAG
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[var(--foreground-secondary)]">
                  {comuna.tieneAutopistasTag
                    ? `En ${comuna.nombre} y sus accesos operan pórticos o telepeajes interoperables TAG. Confirma que no tengas multas TAG anotadas antes de pagar.`
                    : `${comuna.nombre} no tiene pórticos TAG urbanos, pero si circulaste por autopistas concesionadas en viajes, revisa multas en el Registro Civil.`}
                </p>
                <Link
                  href="/calculadoras/calculadora-costo-tag"
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline"
                >
                  Estimar costo mensual TAG
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </Link>
              </div>

              <div className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <ShieldCheck className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                  Traslado de comuna
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[var(--foreground-secondary)]">
                  Si el año anterior pagaste en otra municipalidad, puedes trasladar tu permiso a{' '}
                  {comuna.nombre} sin costo extra. Ten a mano copia del permiso anterior, padrón y
                  certificados vigentes.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Calendario Revisión Técnica 2027 por dígito */}
        <section aria-labelledby="revision-tecnica-2027" className="mx-auto mt-10 max-w-5xl">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="revision-tecnica-2027" className="text-2xl font-bold">
              Calendario Revisión Técnica 2027 por último dígito
            </h2>
            <Link
              href="/blog/revision-tecnica-chile-2027-calendario-patente"
              className="inline-flex items-center gap-1 text-sm font-medium text-[var(--accent)] hover:underline"
            >
              Ver guía completa 2027
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <p className="mt-2 text-sm text-[var(--foreground-secondary)]">
            Regla del Decreto Supremo 156 (art. 7) para vehículos livianos de revisión anual. Puedes
            adelantar el trámite un mes sin perder vigencia.
          </p>
          <div className="mt-4 overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--background)] text-xs uppercase text-[var(--foreground-muted)]">
                  <th className="p-3">Último dígito</th>
                  <th className="p-3">Mes asignado 2027</th>
                  <th className="p-3">Mes de adelanto permitido</th>
                </tr>
              </thead>
              <tbody>
                {REVISION_TECNICA_2027_CALENDARIO.map((row) => (
                  <tr key={row.mes} className="border-t border-[var(--border)]">
                    <td className="p-3 font-semibold tabular-nums">{row.digito}</td>
                    <td className="p-3">{row.mes}</td>
                    <td className="p-3 text-[var(--foreground-secondary)]">{row.mesAdelanto}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Mini-panel de herramientas conectadas */}
        <section aria-labelledby="herramientas-relacionadas" className="mx-auto mt-10 max-w-5xl">
          <h2 id="herramientas-relacionadas" className="text-2xl font-bold">
            Herramientas conectadas para tu vehículo
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {connectedTools.map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="group flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition hover:border-[var(--accent)] hover:shadow-sm"
              >
                <div>
                  <h3 className="font-semibold leading-snug group-hover:text-[var(--accent)]">
                    {tool.title}
                  </h3>
                  <p className="mt-2 text-sm text-[var(--foreground-secondary)]">
                    {tool.description}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-[var(--accent)]">
                  Abrir
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* FAQ específica */}
        <section
          aria-labelledby="faq-comuna"
          className="mx-auto mt-10 max-w-4xl rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6"
        >
          <h2 id="faq-comuna" className="text-2xl font-bold">
            Preguntas frecuentes sobre el permiso en {comuna.nombre}
          </h2>
          <div className="mt-5 space-y-4">
            {faq.map((item) => (
              <div
                key={item.question}
                className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4"
              >
                <h3 className="font-semibold text-[var(--foreground)]" itemProp="name">
                  {item.question}
                </h3>
                <p
                  className="mt-2 text-sm leading-relaxed text-[var(--foreground-secondary)]"
                  itemProp="text"
                >
                  {item.answer}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Comunas vecinas + enlace al directorio */}
        <section aria-labelledby="comunas-vecinas" className="mx-auto mt-10 max-w-5xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="comunas-vecinas" className="flex items-center gap-2 text-xl font-bold">
              <MapPin className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
              Otras comunas cercanas o relacionadas
            </h2>
            <Link
              href="/permiso-circulacion"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent)] hover:underline"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Ver las 30 comunas de Chile
            </Link>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {vecinas.map((v) => (
              <Link
                key={v.slug}
                href={`/permiso-circulacion/${v.slug}`}
                className="group rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 transition hover:border-[var(--accent)]"
              >
                <p className="font-semibold group-hover:text-[var(--accent)]">{v.nombre}</p>
                <p className="mt-1 text-xs text-[var(--foreground-muted)]">{v.region}</p>
                <span className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)]">
                  Ver portal 2027
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Fuentes oficiales y Disclaimer YMYL */}
        <footer className="mx-auto mt-10 max-w-5xl border-t border-[var(--border)] pt-6">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--foreground-muted)]">
            <span className="inline-flex items-center gap-1 font-semibold text-[var(--foreground)]">
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              Fuentes oficiales:
            </span>
            <a
              href={comuna.portalMunicipalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--accent)] hover:underline"
            >
              {comuna.portalMunicipalLabel}
            </a>
            <a
              href={OFICIAL_URLS_PERMISO.siiTasacion}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--accent)] hover:underline"
            >
              SII Tasación Vehicular
            </a>
            <a
              href={OFICIAL_URLS_PERMISO.srceiMultas}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--accent)] hover:underline"
            >
              Registro Civil (SRCEI)
            </a>
            <a
              href={OFICIAL_URLS_PERMISO.cmfSoap}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--accent)] hover:underline"
            >
              CMF Educa SOAP
            </a>
          </div>
          <DisclaimerYMYL
            organismo={`la Municipalidad de ${comuna.nombre}, el SII y el Registro Civil`}
            className="mt-3"
          />
        </footer>
      </div>
    </>
  );
}
