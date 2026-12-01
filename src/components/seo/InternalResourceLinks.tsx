import Link from 'next/link';

export interface InternalResourceLink {
  href: string;
  label: string;
  description: string;
}

export const OFFICIAL_DATA_LINKS: InternalResourceLink[] = [
  {
    href: '/mes',
    label: 'Calendario mes a mes',
    description: 'UF, UTM, feriados y vencimientos tributarios por mes.',
  },
  {
    href: '/proximo-feriado',
    label: 'Próximo feriado en Chile',
    description: 'Fecha verificada, cuenta regresiva y norma legal.',
  },
  {
    href: '/dolares-a-pesos-chilenos',
    label: 'Dólar hoy en Chile',
    description: 'Dólar observado, tabla rápida y conversor a pesos.',
  },
  {
    href: '/euro-hoy',
    label: 'Euro hoy en Chile',
    description: 'Euro observado publicado para Chile con fecha y fuente.',
  },
  {
    href: '/ipc-del-mes',
    label: 'IPC del mes',
    description: 'Variación mensual publicada por el INE.',
  },
  {
    href: '/tasa-de-politica-monetaria-hoy',
    label: 'Tasa de Política Monetaria',
    description: 'TPM vigente publicada por el Banco Central.',
  },
  {
    href: '/tasa-maxima-convencional',
    label: 'Tasa Máxima Convencional',
    description: 'TMC publicada por la CMF con tramo y vigencia.',
  },
  {
    href: '/precio-del-cobre-hoy',
    label: 'Precio del cobre hoy',
    description: 'Cotización publicada en la serie estadística del Banco Central.',
  },
  {
    href: '/ultimo-sismo-en-chile',
    label: 'Último sismo en Chile',
    description: 'Eventos recientes reportados por el Centro Sismológico Nacional.',
  },
];

export const WIDGET_RESOURCE_LINK: InternalResourceLink = {
  href: '/widget',
  label: 'Widget de indicadores para tu sitio',
  description: 'Inserta UF, UTM, dólar e ingreso mínimo con fecha y fuente oficial sin registro.',
};

interface InternalResourceLinksProps {
  links: InternalResourceLink[];
  title?: string;
  description?: string;
  className?: string;
}

export default function InternalResourceLinks({
  links,
  title = 'Datos oficiales y calendario',
  description,
  className = '',
}: InternalResourceLinksProps) {
  if (links.length === 0) return null;

  return (
    <section className={className} aria-label={title}>
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 md:p-6">
        <h2 className="text-xl font-bold text-[var(--foreground)]">{title}</h2>
        {description && (
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--foreground-secondary)]">
            {description}
          </p>
        )}
        <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="block h-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 transition-colors hover:border-[var(--color-primary-500)]/40 hover:bg-[var(--background-secondary)]/40"
              >
                <span className="block text-sm font-semibold text-[var(--foreground)]">
                  {link.label}
                </span>
                <span className="mt-1 block text-xs leading-relaxed text-[var(--foreground-secondary)]">
                  {link.description}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
