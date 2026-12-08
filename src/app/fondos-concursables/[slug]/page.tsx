import { notFound } from 'next/navigation';
import {
  FONDOS_CONCURSABLES_2027,
  FONDOS_VIGENCIA,
  getFondoBySlug,
  type FondoConcursable,
} from '@/data/fondos-concursables-2027';
import { Pagina, Tarjetas, claseEnlace } from '@/app/tramites/_components/pagina';
import JsonLd from '@/components/seo/JsonLd';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { faqPageSchema } from '@/lib/seo/schema';
import { formatCLP } from '@/lib/formatters';
import { CalculadoraFondoIndividual } from '../SimuladorFondos';

export const dynamicParams = true;
export const revalidate = 86400;

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return FONDOS_CONCURSABLES_2027.map(({ slug }) => ({ slug }));
}

async function buscarFondo({ params }: Props): Promise<FondoConcursable> {
  const { slug } = await params;
  const fondo = getFondoBySlug(slug);
  if (!fondo) notFound();
  return fondo;
}

function fichaFondo(fondo: FondoConcursable) {
  return {
    path: `/fondos-concursables/${fondo.slug}`,
    title: fondo.seoTitle,
    tituloVisible: `${fondo.nombre} — Bases, requisitos y calculadora 2027`,
    description: fondo.seoDescription,
    organismo: fondo.institucion,
    fuentes: fondo.fuentes,
    vigencia: FONDOS_VIGENCIA,
    padres: [{ href: '/fondos-concursables', label: 'Fondos concursables 2027' }],
  };
}

function guiaRecomendada(fondo: FondoConcursable): { href: string; label: string; descripcion: string } {
  if (fondo.institucion === 'SERCOTEC') {
    return {
      href: '/guias/sercotec-2027-capital-semilla-abeja-crece',
      label: 'Guía completa SERCOTEC 2027',
      descripcion: 'Compara Capital Semilla, Capital Abeja, Crece y cursos previos obligatorios.',
    };
  }
  if (fondo.institucion === 'CORFO') {
    return {
      href: '/guias/corfo-2027-fondos-emprendimiento-innovacion',
      label: 'Guía completa CORFO 2027',
      descripcion: 'Ruta de fondos equity-free desde Semilla Inicia hasta Crea y Valida I+D.',
    };
  }
  return {
    href: '/guias/fondos-concursables-chile-2027-calendario',
    label: 'Calendario Fondos Concursables 2027',
    descripcion: 'Ventanas habituales de postulación para FOSIS, SERCOTEC, CORFO y FNDR 8%.',
  };
}

export async function generateMetadata(props: Props) {
  const fondo = await buscarFondo(props);
  const ficha = fichaFondo(fondo);
  return buildPageMetadata({
    path: ficha.path,
    title: ficha.title,
    description: ficha.description,
    keywords: [
      fondo.nombre.toLowerCase(),
      `${fondo.institucion.toLowerCase()} 2027`,
      'fondos concursables chile 2027',
      'requisitos y monto',
    ],
  });
}

export default async function FondoConcursableDetallePage(props: Props) {
  const fondo = await buscarFondo(props);
  const ficha = fichaFondo(fondo);

  const relacionados = FONDOS_CONCURSABLES_2027.filter(
    (otro) => otro.institucion === fondo.institucion && otro.slug !== fondo.slug,
  ).slice(0, 4);

  const otrosFondos =
    relacionados.length >= 2
      ? relacionados
      : [
          ...relacionados,
          ...FONDOS_CONCURSABLES_2027.filter(
            (otro) => otro.slug !== fondo.slug && !relacionados.some((r) => r.slug === otro.slug),
          ).slice(0, 4 - relacionados.length),
        ];

  const etiquetaPrimeraCat =
    fondo.requierePrimeraCategoria === 'no'
      ? 'SIN inicio en 1ª categoría SII'
      : fondo.requierePrimeraCategoria === 'si'
        ? 'CON 1ª categoría SII'
        : fondo.requierePrimeraCategoria === 'organizacion'
          ? 'Organización sin fines de lucro'
          : 'Con o sin 1ª categoría según línea';

  return (
    <Pagina ficha={ficha}>
      {/* Pagina ya inyecta BreadcrumbList y WebPage; aquí sumamos FAQPage */}
      <JsonLd id={`faq-${fondo.slug}`} data={faqPageSchema(fondo.faq)} />

      {/* Resumen de cifras clave */}
      <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <dt className="text-sm text-slate-700">Tope referencial</dt>
          <dd className="mt-1 text-xl font-bold text-slate-900">
            {fondo.montoMaxClp !== null
              ? `Hasta ${formatCLP(fondo.montoMaxClp)}`
              : fondo.esGarantia
                ? 'Garantía estatal'
                : 'Según bases regionales'}
          </dd>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <dt className="text-sm text-slate-700">Aporte propio ref.</dt>
          <dd className="mt-1 text-xl font-bold text-slate-900">
            {fondo.esGarantia
              ? 'Crédito bancario'
              : fondo.aportePropioMinPct === 0
                ? '0% (sin aporte obligatorio)'
                : `${fondo.aportePropioMinPct}% mínimo`}
          </dd>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <dt className="text-sm text-slate-700">Tratamiento del IVA (19%)</dt>
          <dd className="mt-1 text-xl font-bold text-slate-900">
            {fondo.esGarantia
              ? 'No aplica'
              : fondo.cubreIva
                ? 'Incluido (bruto)'
                : 'A cargo del beneficiario'}
          </dd>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <dt className="text-sm text-slate-700">Situación tributaria</dt>
          <dd className="mt-1 text-base font-bold text-slate-900">{etiquetaPrimeraCat}</dd>
        </div>
      </dl>

      {/* Perfil y alcance */}
      <section aria-labelledby="perfil-fondo" className="max-w-3xl space-y-3">
        <h2 id="perfil-fondo" className="text-2xl font-semibold text-slate-900">
          A quién está dirigido y montos referenciales
        </h2>
        <p className="leading-relaxed text-slate-800">{fondo.perfilObjetivo}</p>
        <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-800 space-y-2">
          <p>
            <strong>Financiamiento referencial:</strong> {fondo.montoReferencialTexto}.
          </p>
          <p>
            <strong>Ventana habitual de postulación:</strong> {fondo.ventanaHabitual}.
          </p>
          {fondo.topeRsh !== undefined && (
            <p>
              <strong>Tope Registro Social de Hogares (RSH):</strong> hasta el tramo del{' '}
              {fondo.topeRsh}%.
            </p>
          )}
          {fondo.bonusLiderazgoFemenino && (
            <p>
              <strong>Bonificación por liderazgo femenino:</strong> hasta{' '}
              {formatCLP(fondo.bonusLiderazgoFemenino.montoMaxClp)} con{' '}
              {fondo.bonusLiderazgoFemenino.cofinanciamientoPct}% de cofinanciamiento CORFO (15%
              aporte del proyecto).
            </p>
          )}
        </div>
      </section>

      {/* Aviso obligatorio cursos SERCOTEC cuando aplica */}
      {fondo.requiereCursosSercotec && (
        <aside
          aria-labelledby="cursos-sercotec"
          className="max-w-3xl rounded-2xl border border-amber-300 bg-amber-50 p-5 text-amber-950"
        >
          <h2 id="cursos-sercotec" className="text-lg font-bold">
            Requisito previo obligatorio: cursos en Portal de Capacitación SERCOTEC
          </h2>
          <p className="mt-2 text-sm leading-relaxed">
            Para quedar habilitado al postular a <strong>{fondo.nombre}</strong>, las bases exigen
            aprobar previamente los cursos virtuales gratuitos en{' '}
            <a
              className={claseEnlace}
              href="https://capacitacion.sercotec.cl/"
              target="_blank"
              rel="noopener"
            >
              capacitacion.sercotec.cl
            </a>
            . No esperes a la semana de cierre: completar los módulos con anticipación evita que el
            sistema bloquee tu envío o que la saturación del último día deje tu certificado fuera.
          </p>
        </aside>
      )}

      {/* Calculadora pre-configurada para este fondo */}
      <section aria-labelledby="simulador-fondo" className="space-y-3">
        <div className="max-w-3xl space-y-1.5">
          <h2 id="simulador-fondo" className="text-2xl font-semibold text-slate-900">
            Calculadora de aporte propio e IVA para {fondo.nombre}
          </h2>
          <p className="text-sm leading-relaxed text-slate-700">
            Ajusta el monto a solicitar y el porcentaje de compras afectas a IVA para estimar el
            efectivo real que necesitarás reunir antes de ejecutar tus compras.
          </p>
        </div>
        <CalculadoraFondoIndividual fondoSlug={fondo.slug} />
      </section>

      {/* Checklist de requisitos */}
      <section aria-labelledby="checklist-requisitos" className="max-w-3xl space-y-3">
        <h2 id="checklist-requisitos" className="text-2xl font-semibold text-slate-900">
          Checklist de requisitos antes de postular
        </h2>
        <ul className="space-y-2 rounded-xl border border-slate-200 bg-white p-5 text-slate-800">
          {fondo.requisitos.map((requisito) => (
            <li key={requisito} className="flex items-start gap-2.5 leading-relaxed">
              <span
                aria-hidden="true"
                className="mt-1 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-900"
              >
                ✓
              </span>
              <span>{requisito}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Pasos de postulación */}
      <section aria-labelledby="pasos-postulacion" className="max-w-3xl space-y-3">
        <h2 id="pasos-postulacion" className="text-2xl font-semibold text-slate-900">
          Paso a paso para postular en 2027
        </h2>
        <ol className="list-decimal space-y-2.5 pl-5 leading-relaxed text-slate-800">
          {fondo.pasosPostulacion.map((paso) => (
            <li key={paso}>{paso}</li>
          ))}
        </ol>
      </section>

      {/* Preguntas frecuentes */}
      <section aria-labelledby="faq-fondo" className="max-w-3xl space-y-2">
        <h2 id="faq-fondo" className="text-2xl font-semibold text-slate-900">
          Preguntas frecuentes sobre {fondo.nombre}
        </h2>
        {fondo.faq.map((item) => (
          <details key={item.question} className="border-b border-slate-200 py-3">
            <summary className="min-h-6 cursor-pointer font-medium text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700">
              {item.question}
            </summary>
            <p className="mt-2 leading-relaxed text-slate-700">{item.answer}</p>
          </details>
        ))}
      </section>

      {/* Fondos relacionados y calculadoras */}
      <section aria-labelledby="relacionados-fondo" className="space-y-4">
        <h2 id="relacionados-fondo" className="text-2xl font-semibold text-slate-900">
          Fondos relacionados y herramientas complementarias
        </h2>
        <Tarjetas
          enlaces={[
            ...otrosFondos.map((otro) => ({
              href: `/fondos-concursables/${otro.slug}`,
              label: otro.nombre,
              descripcion: otro.resumen,
            })),
            guiaRecomendada(fondo),
            {
              href: '/calculadoras/calculadora-iva',
              label: 'Calculadora de IVA 19%',
              descripcion: 'Calcula valor neto, IVA y precio bruto de tus cotizaciones.',
            },
            {
              href: '/calculadoras/calculadora-patente-comercial',
              label: 'Calculadora de patente comercial',
              descripcion: 'Estima el pago municipal semestral al formalizar tu negocio.',
            },
            {
              href: '/guias/como-crear-empresa-en-un-dia',
              label: 'Cómo crear tu empresa en un día',
              descripcion: 'Guía oficial del Registro de Empresas y Sociedades e inicio en SII.',
            },
            {
              href: '/fondos-concursables',
              label: 'Volver al simulador de los 16 fondos 2027',
              descripcion: 'Evalúa tu perfil completo en SERCOTEC, CORFO, FOSIS y GORE.',
            },
          ]}
        />
      </section>
    </Pagina>
  );
}
