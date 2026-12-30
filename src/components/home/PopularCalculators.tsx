import Link from 'next/link';
import { TrendingUp, ArrowRight } from 'lucide-react';
import { discoverableCalculators } from '@/data/calculators';

/**
 * Bloque home “Más buscadas” — pageviews de entrada + profundidad de sesión.
 * Orden basado en GSC (impresiones/clics) jul-2026, no en featured genérico.
 */
const POPULAR_SLUGS = [
  'calculadora-iva',
  'calculadora-patente-comercial',
  'calculadora-credito-cae',
  'calculadora-sueldo-liquido',
  'calculadora-vacaciones-proporcionales',
  'calculadora-permiso-circulacion',
  'calculadora-multas-transito',
  'calculadora-finiquito',
  'calculadora-imc',
  'calculadora-fechas',
  'calculadora-horas',
  'calculadora-descuentos',
] as const;

/**
 * Enlazado de empuje (bonus CTR 2026-12): landings en pos. 4–15 de GSC/Bing con
 * cientos o miles de impresiones y CTR < 3 %. Texto ancla = consulta real.
 */
export const SEASONAL_LINKS: ReadonlyArray<{ href: string; label: string }> = [
  { href: '/becas-2027/beca-presidente-de-la-republica', label: 'Beca Presidente de la República 2027' },
  { href: '/guias/feriados-chile-2027', label: 'feriados Chile 2027' },
  { href: '/blog/sueldo-minimo-2027-reajuste-simular-liquido', label: 'sueldo mínimo Chile 2027' },
  { href: '/calculadoras/calculadora-sueldo-part-time', label: 'sueldo part time 20 y 30 horas' },
  { href: '/calculadoras/calculadora-ipc', label: 'calculadora IPC' },
  { href: '/calculadoras/calculadora-promedio-notas', label: 'promedio de notas' },
  { href: '/calculadoras/validador-rut', label: 'validar RUT' },
  { href: '/codigo-postal', label: 'códigos postales por comuna' },
];

const SHORT: Record<string, string> = {
  'calculadora-iva': 'IVA 19% neto/bruto',
  'calculadora-patente-comercial': 'Patente comercial',
  'calculadora-credito-cae': 'Simulador CAE',
  'calculadora-sueldo-liquido': 'Sueldo líquido',
  'calculadora-vacaciones-proporcionales': 'Vacaciones proporcionales',
  'calculadora-permiso-circulacion': 'Permiso de circulación',
  'calculadora-multas-transito': 'Multas de tránsito',
  'calculadora-finiquito': 'Finiquito',
  'calculadora-imc': 'IMC',
  'calculadora-fechas': 'Días entre fechas',
  'calculadora-horas': 'Horas trabajadas',
  'calculadora-descuentos': 'Descuentos',
};

export default function PopularCalculators() {
  const items = POPULAR_SLUGS.map((slug) =>
    discoverableCalculators.find((c) => c.slug === slug),
  ).filter(Boolean) as typeof discoverableCalculators;

  if (items.length === 0) return null;

  return (
    <section
      className="border-b border-[var(--border)] bg-[var(--background)]"
      aria-labelledby="popular-calcs-heading"
    >
      <div className="container-base py-8 md:py-10">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--color-primary-600)]">
              <TrendingUp className="h-3.5 w-3.5" aria-hidden />
              Más buscadas
            </p>
            <h2
              id="popular-calcs-heading"
              className="mt-1 text-xl font-semibold tracking-[-0.02em] text-[var(--foreground)] md:text-2xl"
            >
              Calculadoras con más tráfico
            </h2>
            <p className="mt-1 text-sm text-[var(--foreground-secondary)]">
              Acceso directo a las herramientas que más se consultan en Chile.
            </p>
          </div>
          <Link
            href="/calculadoras"
            className="inline-flex items-center gap-1 text-sm font-medium text-[var(--color-primary-600)] hover:underline"
          >
            Ver catálogo
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>

        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((calc) => (
            <li key={calc.id}>
              <Link
                href={`/calculadoras/${calc.slug}`}
                className="group flex h-full flex-col rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[var(--color-primary-500)]/40 hover:shadow-md"
              >
                <span className="text-sm font-semibold text-[var(--foreground)] group-hover:text-[var(--color-primary-600)]">
                  {SHORT[calc.slug] ?? calc.name}
                </span>
                <span className="mt-1 line-clamp-2 text-xs leading-snug text-[var(--foreground-muted)]">
                  {calc.description}
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <p className="mt-5 text-sm text-[var(--foreground-secondary)]">
          <strong className="text-[var(--foreground)]">Herramientas nuevas:</strong>{' '}
          <Link href="/dolares-a-pesos-chilenos" className="font-medium text-[var(--color-primary-600)] hover:underline">dólar hoy a pesos</Link>,{' '}
          <Link href="/calculadora-cientifica" className="font-medium text-[var(--color-primary-600)] hover:underline">calculadora científica online</Link>{' '}y{' '}
          <Link href="/calculadoras/calculadora-notas-con-porcentajes" className="font-medium text-[var(--color-primary-600)] hover:underline">notas con porcentajes</Link>.{' '}
          <strong className="text-[var(--foreground)]">Guías de trámites:</strong>{' '}
          <Link href="/guias/como-pagar-cotizaciones-previred" className="font-medium text-[var(--color-primary-600)] hover:underline">pagar cotizaciones en Previred</Link>,{' '}
          <Link href="/guias/como-crear-empresa-en-un-dia" className="font-medium text-[var(--color-primary-600)] hover:underline">crear empresa en un día</Link>{' '}y{' '}
          <Link href="/guias/como-vender-al-estado-mercado-publico" className="font-medium text-[var(--color-primary-600)] hover:underline">vender al Estado en Mercado Público</Link>.
        </p>

        <p className="mt-3 text-sm text-[var(--foreground-secondary)]">
          <strong className="text-[var(--foreground)]">Lo más consultado ahora:</strong>{' '}
          {SEASONAL_LINKS.map((link, i) => (
            <span key={link.href}>
              <Link
                href={link.href}
                className="font-medium text-[var(--color-primary-600)] hover:underline"
              >
                {link.label}
              </Link>
              {i < SEASONAL_LINKS.length - 1 ? ', ' : '.'}
            </span>
          ))}
        </p>

        <p className="mt-3 text-sm text-[var(--foreground-secondary)]">
          <strong className="text-[var(--foreground)]">¿Te despidieron?</strong> Revisa{' '}
          <Link
            href="/blog/como-cobrar-seguro-cesantia-afc-2026"
            className="font-medium text-[var(--color-primary-600)] hover:underline"
          >
            cómo cobrar el seguro de cesantía
          </Link>{' '}
          y{' '}
          <Link
            href="/calculadoras/calculadora-seguro-cesantia"
            className="font-medium text-[var(--color-primary-600)] hover:underline"
          >
            simula cuánto te paga
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
