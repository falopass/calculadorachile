import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import { COMMISSIONS_URL, CONTACT_EMAIL, SITE_NAME } from '@/lib/site';
import { discoverableCalculators } from '@/data/calculators';
import { mesActualHref } from '@/lib/meses';

type FooterLink = { href: string; label: string };
type FooterGroup = { title: string; links: FooterLink[]; viewAll?: FooterLink };

/*
 * Footer global. Antes listaba ~50 enlaces en columnas que en móvil se apilaban
 * en una sola tira interminable. Ahora muestra cuatro grupos cortos (dos columnas
 * en móvil) y deja el resto de recursos en un <details>: siguen en el HTML para el
 * enlazado interno, pero no alargan el scroll.
 */
const groups: FooterGroup[] = [
  {
    title: 'Calculadoras',
    links: [
      { href: '/calculadoras/calculadora-sueldo-liquido', label: 'Sueldo líquido' },
      { href: '/calculadoras/calculadora-finiquito', label: 'Finiquito' },
      {
        href: '/calculadoras/calculadora-vacaciones-proporcionales',
        label: 'Vacaciones proporcionales',
      },
      { href: '/calculadoras/calculadora-iva', label: 'IVA 19%' },
      { href: '/calculadoras/calculadora-credito-cae', label: 'Simulador CAE' },
      { href: '/calculadoras/calculadora-permiso-circulacion', label: 'Permiso de circulación' },
      { href: '/calculadoras/calculadora-patente-comercial', label: 'Patente comercial' },
    ],
    viewAll: { href: '/calculadoras', label: `Las ${discoverableCalculators.length}` },
  },
  {
    title: 'Guías',
    links: [
      { href: '/guias/sueldo-liquido-chile', label: 'Sueldo líquido en Chile' },
      { href: '/guias/finiquito-laboral-chile', label: 'Finiquito paso a paso' },
      { href: '/guias/uf-utm-indicadores-chile', label: 'UF, UTM e IPC' },
      { href: '/guias/afp-pension-chile', label: 'AFP y pensión' },
      { href: '/guias/credito-hipotecario-chile', label: 'Crédito hipotecario' },
    ],
    viewAll: { href: '/guias', label: 'Todas las guías' },
  },
  {
    title: 'Datos de hoy',
    links: [
      { href: '/uf-hoy', label: 'UF hoy' },
      { href: '/utm/a-pesos', label: 'UTM a pesos' },
      { href: '/valor-bencina-hoy', label: 'Bencina hoy' },
      { href: '/permiso-circulacion', label: 'Permiso por comuna' },
      { href: '/bonos-2027', label: 'Bonos 2027' },
      { href: '/cesantia', label: 'Me despidieron' },
    ],
    viewAll: { href: '/utilidades', label: 'Utilidades' },
  },
  {
    title: SITE_NAME,
    links: [
      { href: '/acerca-de', label: 'Acerca de' },
      { href: '/metodologia', label: 'Método y correcciones' },
      { href: '/blog', label: 'Blog' },
      { href: '/faq', label: 'Preguntas frecuentes' },
      { href: '/widget', label: 'Widgets' },
      { href: '/api-publica', label: 'API pública' },
      { href: '/prensa', label: 'Prensa' },
    ],
  },
];

const moreLinks: FooterLink[] = [
  { href: '/tramites', label: 'Trámites y bonos' },
  { href: '/fondos-concursables', label: 'Fondos concursables 2027' },
  { href: '/becas-2027', label: 'Becas del Estado 2027' },
  { href: '/sence', label: 'SENCE y franquicia' },
  { href: '/empleo-chile', label: 'Empleo público y EUS' },
  { href: '/bono-pad', label: 'Bonos PAD Fonasa' },
  { href: '/salud', label: 'Salud y embarazo' },
  { href: '/deposito-a-plazo', label: 'Depósitos a plazo' },
  { href: '/utm/multas-y-partes', label: 'Multas en UTM' },
  { href: '/descuentos-bencina-hoy', label: 'Descuentos bencina' },
  { href: '/peajes-chile', label: 'Peajes y TAG' },
  { href: '/revision-tecnica', label: 'Revisión técnica' },
  { href: '/conaf', label: 'CONAF y parques' },
  { href: '/escala-de-notas', label: 'Escala de notas' },
  { href: '/puntajes-de-corte', label: 'Puntajes PAES' },
  { href: '/hora-en-chile', label: 'Hora en Chile' },
  { href: '/codigo-postal', label: 'Códigos postales' },
  { href: '/conversor', label: 'Conversor de unidades' },
  { href: '/ultimo-sismo-en-chile', label: 'Último sismo' },
  { href: '/loterias', label: 'Loto y Kino' },
  { href: '/astrologia', label: 'Carta astral' },
  { href: '/categoria', label: 'Categorías' },
  { href: '/buscar', label: 'Buscar' },
];

const linkClass =
  'text-sm text-[var(--foreground-secondary)] transition-colors duration-150 hover:text-[var(--accent)] hover:underline underline-offset-2';

export default function Footer() {
  const year = new Date().getFullYear();
  // Enlace directo al mes vigente (hora de Chile): `/mes/actual` responde 307 y
  // enlazarlo desde el footer sumaba un redirect interno en cada página.
  const mesLink: FooterLink = { href: mesActualHref(), label: 'Calendario del mes' };
  const footerMoreLinks = moreLinks.flatMap((link) =>
    link.href === '/hora-en-chile' ? [link, mesLink] : [link],
  );

  return (
    <footer
      role="contentinfo"
      className="border-t border-[var(--border)] bg-[var(--surface-muted)]"
    >
      <div className="container-base py-8 md:py-12">
        <div className="flex flex-col gap-3 md:flex-row md:items-baseline md:justify-between md:gap-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 self-start"
            aria-label={`${SITE_NAME} - Inicio`}
          >
            <img
              src="/logo-calculator-icon.png"
              alt="CalculadoraChile"
              width={28}
              height={28}
              draggable={false}
              className="h-7 w-7 rounded-md"
            />
            <span className="inline-flex items-baseline whitespace-nowrap font-heading text-lg font-bold leading-none tracking-tight">
              <span className="text-[var(--foreground)]">Calculadora</span>
              <span className="text-[var(--color-primary-500)]">Chile</span>
            </span>
          </Link>
          <p className="max-w-md text-sm leading-relaxed text-[var(--foreground-secondary)] md:text-right">
            Cálculos laborales, tributarios y financieros de Chile, con fuente y fecha de revisión
            en cada herramienta.
          </p>
        </div>

        <nav
          aria-label="Pie de página"
          className="mt-8 grid grid-cols-2 gap-x-6 gap-y-8 border-t border-[var(--border)] pt-8 lg:grid-cols-4"
        >
          {groups.map((group) => (
            <div key={group.title}>
              <h2 className="text-sm font-semibold text-[var(--foreground)]">{group.title}</h2>
              <ul className="mt-3 space-y-2">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className={linkClass}>
                      {link.label}
                    </Link>
                  </li>
                ))}
                {group.viewAll && (
                  <li>
                    <Link
                      href={group.viewAll.href}
                      className="text-sm font-medium text-[var(--accent)] underline-offset-2 hover:underline"
                    >
                      {group.viewAll.label} →
                    </Link>
                  </li>
                )}
              </ul>
            </div>
          ))}
        </nav>

        <details className="group mt-8 border-t border-[var(--border)] pt-4">
          <summary className="flex cursor-pointer list-none items-center gap-1.5 text-sm font-medium text-[var(--foreground)] [&::-webkit-details-marker]:hidden">
            Más trámites y datos
            <ChevronDown
              className="h-4 w-4 transition-transform duration-200 group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3 lg:grid-cols-6">
            {footerMoreLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={linkClass}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </details>

        {COMMISSIONS_URL && (
          <p className="mt-6 text-sm text-[var(--foreground-secondary)]">
            ¿Necesitas una calculadora a medida para tu pyme?{' '}
            <a
              href={COMMISSIONS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[var(--accent)] underline underline-offset-2 hover:text-[var(--accent-hover)]"
            >
              Cotiza aquí
            </a>
          </p>
        )}
      </div>

      <div className="border-t border-[var(--border)] bg-[var(--surface)]">
        <div className="container-base flex flex-col gap-2 py-4 text-xs text-[var(--foreground-muted)] md:flex-row md:items-center md:justify-between md:gap-6">
          <p>
            © {year} {SITE_NAME}. Valores referenciales: para decisiones formales consulta con un
            profesional.
          </p>
          <ul className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <li>
              <Link href="/privacidad" className="hover:text-[var(--foreground-secondary)]">
                Privacidad
              </Link>
            </li>
            <li>
              <Link href="/terminos" className="hover:text-[var(--foreground-secondary)]">
                Términos
              </Link>
            </li>
            <li>
              <Link href="/cookies" className="hover:text-[var(--foreground-secondary)]">
                Cookies
              </Link>
            </li>
            <li>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="hover:text-[var(--foreground-secondary)]"
              >
                Contacto
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
