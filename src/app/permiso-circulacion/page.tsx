import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  Calculator,
  Car,
  CheckCircle2,
  ExternalLink,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import DisclaimerYMYL from '@/components/DisclaimerYMYL';
import JsonLd from '@/components/seo/JsonLd';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { breadcrumbSchema, collectionPageSchema } from '@/lib/seo/schema';
import { absoluteUrl } from '@/lib/site';
import {
  COMUNAS_PERMISO_CIRCULACION,
  COMUNAS_UPDATED_AT,
  OFICIAL_URLS_PERMISO,
  getComunasAgrupadasPorRegion,
} from '@/data/comunas-permiso-circulacion';

const PAGE_TITLE = 'Permiso de Circulación 2027: pagar online por comuna';
const PAGE_DESCRIPTION =
  'Paga y verifica tu Permiso de Circulación 2027 en 36 comunas de Chile: portales municipales, precios SII, plazo 31 de marzo y pago atrasado.';

export const metadata: Metadata = buildPageMetadata({
  path: '/permiso-circulacion',
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  modifiedTime: COMUNAS_UPDATED_AT,
});

const FEATURED_TOOLS = [
  {
    href: '/calculadoras/calculadora-permiso-circulacion',
    title: 'Calculadora de Permiso de Circulación',
    description:
      'Estima el valor según tasación fiscal SII, escala progresiva y beneficio eléctrico.',
  },
  {
    href: '/calculadoras/calculadora-soap-2027',
    title: 'Calculadora SOAP 2027 (Ley Jacinta)',
    description:
      'Revisa coberturas legales de 600 UF en pesos, calendario y multa por circular sin SOAP.',
  },
  {
    href: '/blog/revision-tecnica-chile-2027-calendario-patente',
    title: 'Revisión Técnica 2027 por dígito',
    description:
      'Consulta qué mes te corresponde según el último dígito de tu patente y cuándo adelantar.',
  },
  {
    href: '/calculadoras/calculadora-multas-transito',
    title: 'Calculadora de Multas de Tránsito',
    description:
      'Convierte multas en UTM a pesos y calcula descuentos por pronto pago antes de renovar.',
  },
] as const;

export default function PermisoCirculacionHubPage() {
  const url = absoluteUrl('/permiso-circulacion');
  const regionGroups = getComunasAgrupadasPorRegion();

  const schemas = [
    collectionPageSchema({
      url,
      name: PAGE_TITLE,
      description: PAGE_DESCRIPTION,
      items: COMUNAS_PERMISO_CIRCULACION.map((c) => ({
        name: `Permiso de Circulación ${c.nombre} 2027`,
        url: absoluteUrl(`/permiso-circulacion/${c.slug}`),
        description: `Portal municipal oficial, requisitos 2027 y contexto local para renovar en ${c.nombre} (${c.region}).`,
      })),
    }),
    breadcrumbSchema([{ name: 'Inicio', path: '/' }, { name: 'Permiso de Circulación' }]),
  ];

  return (
    <>
      <JsonLd id="permiso-circulacion-index" data={schemas} />
      <div className="container-base py-8 md:py-12">
        <Breadcrumbs
          items={[{ label: 'Inicio', href: '/' }, { label: 'Permiso de Circulación' }]}
        />

        <header className="mx-auto mt-6 max-w-4xl text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent-muted)] text-[var(--accent)]">
            <Car className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="heading-display text-3xl md:text-5xl">{PAGE_TITLE}</h1>
          <p className="mt-4 text-lg leading-relaxed text-[var(--foreground-secondary)]">
            Accede al portal municipal oficial, requisitos obligatorios 2027 y contexto local de las
            30 comunas principales de Chile para renovar antes del 31 de marzo.
          </p>
        </header>

        {/* Respuesta directa y fechas clave 2027 */}
        <section
          aria-labelledby="resumen-2027"
          className="mx-auto mt-8 max-w-5xl rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 md:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="resumen-2027" className="text-xl font-bold">
              Claves del Permiso de Circulación 2027 en Chile
            </h2>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-muted)] px-3 py-1 text-xs font-semibold text-[var(--accent)]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              30 portales municipales verificados
            </span>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4">
              <p className="text-xs font-semibold uppercase text-[var(--foreground-muted)]">
                Plazo vehículos particulares
              </p>
              <p className="mt-1 text-lg font-bold">1 feb al 31 mar 2027</p>
              <p className="mt-1 text-xs text-[var(--foreground-secondary)]">
                Autos, SUV, camionetas, motos y carros de arrastre livianos.
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4">
              <p className="text-xs font-semibold uppercase text-[var(--foreground-muted)]">
                Pago en 2 cuotas
              </p>
              <p className="mt-1 text-lg font-bold">Marzo y agosto 2027</p>
              <p className="mt-1 text-xs text-[var(--foreground-secondary)]">
                1.ª cuota hasta el 31 de marzo (50%) y 2.ª cuota hasta el 31 de agosto con reajuste
                por IPC.
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4">
              <p className="text-xs font-semibold uppercase text-[var(--foreground-muted)]">
                Valor único nacional
              </p>
              <p className="mt-1 text-lg font-bold">Tasación fiscal SII</p>
              <p className="mt-1 text-xs text-[var(--foreground-secondary)]">
                El monto es igual en cualquier comuna de Chile; puedes trasladar tu permiso sin
                costo.
              </p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[var(--foreground-muted)]">
            <a
              href={OFICIAL_URLS_PERMISO.chileAtiendePermiso}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[var(--accent)] hover:underline"
            >
              Ficha oficial ChileAtiende
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
            <a
              href={OFICIAL_URLS_PERMISO.srceiMultas}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[var(--accent)] hover:underline"
            >
              Consultar multas impagas (SRCEI)
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
            <Link
              href="/calculadoras/calculadora-costo-tag"
              className="inline-flex items-center gap-1 font-medium text-[var(--accent)] hover:underline"
            >
              Calculadora de costo TAG
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
        </section>

        {/* Bloque destacado de herramientas conectadas */}
        <section aria-labelledby="herramientas-permiso" className="mx-auto mt-10 max-w-6xl">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="herramientas-permiso" className="text-2xl font-bold">
              Calculadoras y guías para preparar tu renovación 2027
            </h2>
            <span className="inline-flex items-center gap-1 text-xs text-[var(--foreground-muted)]">
              <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
              Gratis y sin registro
            </span>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURED_TOOLS.map((tool) => (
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
                  Abrir herramienta
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Navegación rápida por región */}
        <nav
          aria-label="Filtrar comunas por región"
          className="mx-auto mt-10 max-w-6xl rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
        >
          <div className="flex flex-wrap items-center gap-2">
            <MapPin className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            <h2 className="text-base font-bold">Ir directo a tu región</h2>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {regionGroups.map((group) => (
              <a
                key={group.regionSlug}
                href={`#region-${group.regionSlug}`}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--background)] px-3.5 py-1.5 text-xs font-semibold text-[var(--foreground)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <span>{group.region}</span>
                <span className="rounded-full bg-[var(--accent-muted)] px-1.5 py-0.5 text-[11px] text-[var(--accent)]">
                  {group.comunas.length}
                </span>
              </a>
            ))}
          </div>
        </nav>

        {/* Listado de las 30 comunas agrupadas por región */}
        <div className="mx-auto mt-10 max-w-6xl space-y-12">
          {regionGroups.map((group) => (
            <section
              key={group.regionSlug}
              id={`region-${group.regionSlug}`}
              className="scroll-mt-24"
            >
              <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border)] pb-3">
                <h2 className="text-2xl font-bold">
                  {group.region}{' '}
                  <span className="text-base font-normal text-[var(--foreground-muted)]">
                    ({group.regionNumero})
                  </span>
                </h2>
                <span className="text-xs font-medium text-[var(--foreground-muted)]">
                  {group.comunas.length}{' '}
                  {group.comunas.length === 1 ? 'comuna principal' : 'comunas principales'}
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {group.comunas.map((comuna) => (
                  <Link
                    key={comuna.slug}
                    href={`/permiso-circulacion/${comuna.slug}`}
                    className="group flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition hover:border-[var(--accent)] hover:shadow-sm"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-lg font-semibold group-hover:text-[var(--accent)]">
                          {comuna.nombre}
                        </h3>
                        <span className="shrink-0 rounded-full bg-[var(--background)] px-2 py-0.5 text-[11px] font-semibold text-[var(--foreground-muted)]">
                          {comuna.regionNumero}
                        </span>
                      </div>

                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {comuna.tieneRestriccionVehicularRM && (
                          <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800">
                            Restricción RM
                          </span>
                        )}
                        {comuna.tieneAutopistasTag && (
                          <span className="rounded-md bg-[var(--accent-muted)] px-2 py-0.5 text-[11px] font-medium text-[var(--accent)]">
                            Autopistas TAG
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-800">
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          Portal oficial
                        </span>
                      </div>

                      <p className="mt-3 line-clamp-2 text-sm text-[var(--foreground-secondary)]">
                        {comuna.notaLocal}
                      </p>
                    </div>

                    <p className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-[var(--accent)]">
                      Ver portal oficial y requisitos 2027
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* Bloque AEO visible: preguntas frecuentes P0 permiso de circulación 2027 */}
        <section aria-labelledby="faq-permiso-hub" className="mx-auto mt-12 max-w-4xl">
          <h2 id="faq-permiso-hub" className="text-2xl font-bold">
            Preguntas frecuentes sobre el Permiso de Circulación 2027
          </h2>
          <div className="mt-4 space-y-3">
            <details
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
              open
            >
              <summary className="cursor-pointer font-semibold text-[var(--foreground)]">
                ¿Cuándo se paga el permiso de circulación 2027?
              </summary>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--foreground-secondary)]">
                Para automóviles particulares, camionetas, SUV, motos y furgones, el plazo legal va
                del <strong>1 de febrero al 31 de marzo de 2027</strong>. Puedes pagarlo al contado
                o en <strong>2 cuotas</strong>: la primera (50%) hasta el 31 de marzo y la segunda
                entre el 1 y el 31 de agosto de 2027 con reajuste por IPC.
              </p>
            </details>

            <details
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
              open
            >
              <summary className="cursor-pointer font-semibold text-[var(--foreground)]">
                ¿Cuánto cuesta el permiso de circulación 2027?
              </summary>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--foreground-secondary)]">
                El precio depende de la <strong>tasación fiscal oficial del SII</strong> según
                marca, modelo y año de tu vehículo, no del municipio donde pagues. Se aplica una
                escala progresiva en UTM (con un piso mínimo legal). Puedes obtener una estimación
                referencial con la tabla y UTM de 2026 (mientras el SII publica la nómina oficial de
                2027) en nuestra{' '}
                <Link
                  href="/calculadoras/calculadora-permiso-circulacion"
                  className="font-semibold text-[var(--accent)] underline underline-offset-4"
                >
                  calculadora de permiso de circulación
                </Link>
                .
              </p>
            </details>

            <details className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <summary className="cursor-pointer font-semibold text-[var(--foreground)]">
                ¿Cómo pagar el permiso de circulación atrasado?
              </summary>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--foreground-secondary)]">
                Si venció el plazo del 31 de marzo, pierdes la opción de pagar en 2 cuotas y debes
                saldar el total con{' '}
                <strong>reajuste por IPC más el interés penal diario vigente</strong> establecido en
                el art. 48 del DL 3.063 y el art. 53 del Código Tributario (tasa variable modificada
                por la Ley 21.713, que reemplazó el antiguo 1,5% mensual fijo). El recargo exacto lo
                liquida tu municipalidad al momento del pago. Además, circular sin permiso vigente
                expone a una multa de 1 a 1,5 UTM y retiro del vehículo. Para regularizar años
                anteriores, consulta en la Dirección de Tránsito de tu municipalidad con SOAP y
                Revisión Técnica al día.
              </p>
            </details>

            <details className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <summary className="cursor-pointer font-semibold text-[var(--foreground)]">
                ¿Cómo verificar si mi permiso de circulación está pagado o vigente?
              </summary>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--foreground-secondary)]">
                Ingresa la patente en el portal oficial de la municipalidad donde renovaste para
                descargar o validar el comprobante digital (código QR). También puedes verificar
                multas anotadas que bloquean la renovación en el{' '}
                <a
                  href={OFICIAL_URLS_PERMISO.srceiMultas}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[var(--accent)] underline underline-offset-4"
                >
                  Registro de Multas del Registro Civil
                </a>{' '}
                y revisar el historial de la patente en el Certificado de Anotaciones Vigentes.
              </p>
            </details>
          </div>
        </section>

        <div className="mx-auto mt-12 max-w-4xl">
          <DisclaimerYMYL organismo="cada municipalidad, el SII y el Registro Civil" />
        </div>
      </div>
    </>
  );
}
