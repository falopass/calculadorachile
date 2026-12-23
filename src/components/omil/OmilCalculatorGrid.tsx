'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { trackOmilCalculatorClick } from './OmilTracker';
import type { OmilChannel } from '@/lib/omil/metrics';

interface OmilCalcItem {
  slug: string;
  title: string;
  subtitle: string;
}

const OMIL_CALCULATORS: readonly OmilCalcItem[] = [
  {
    slug: 'calculadora-sueldo-liquido',
    title: 'Sueldo líquido',
    subtitle: 'Cuánto recibes en mano tras AFP, salud, AFC e impuesto, o cuánto bruto pedir.',
  },
  {
    slug: 'calculadora-finiquito',
    title: 'Finiquito',
    subtitle: 'Años de servicio, vacaciones proporcionales, mes de aviso y descuento AFC.',
  },
  {
    slug: 'calculadora-seguro-cesantia',
    title: 'Seguro de cesantía (AFC)',
    subtitle: 'Giros y montos desde tu cuenta individual y el Fondo Solidario.',
  },
  {
    slug: 'calculadora-sueldo-part-time',
    title: 'Sueldo part-time',
    subtitle: 'Sueldo proporcional a tus horas semanales según la jornada vigente.',
  },
  {
    slug: 'calculadora-boleta-honorarios',
    title: 'Boleta de honorarios',
    subtitle: 'Retención vigente y el líquido que te queda por cada boleta.',
  },
  {
    slug: 'calculadora-licencia-medica',
    title: 'Licencia médica',
    subtitle: 'Días de carencia y monto estimado del subsidio.',
  },
  {
    slug: 'calculadora-horas-extra',
    title: 'Horas extra',
    subtitle: 'Valor de la hora ordinaria y recargo mínimo del 50%.',
  },
  {
    slug: 'calculadora-vacaciones-proporcionales',
    title: 'Vacaciones',
    subtitle: 'Días que te corresponden y cuánto te pagan por ellos si termina tu contrato.',
  },
  {
    slug: 'calculadora-subsidio-unificado-empleo',
    title: 'Subsidio al empleo',
    subtitle: 'Requisitos y montos estimados de los incentivos al empleo formal.',
  },
];

export default function OmilCalculatorGrid({ partner }: { partner: string }) {
  const searchParams = useSearchParams();
  const medium = searchParams?.get('utm_medium');
  const channel: OmilChannel =
    medium === 'qr' ? 'qr' : medium === 'redes' || medium === 'social' ? 'redes' : 'directo';

  return (
    <ul className="grid grid-cols-1 border-t border-[var(--border)] sm:grid-cols-2 sm:gap-x-8">
      {OMIL_CALCULATORS.map((item) => (
        <li key={item.slug} className="border-b border-[var(--border)]">
          <Link
            href={`/calculadoras/${item.slug}`}
            onClick={() => trackOmilCalculatorClick(partner, channel, item.slug)}
            className="group flex items-center gap-3 py-4"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-base font-semibold text-[var(--foreground)] group-hover:text-[var(--accent)]">
                {item.title}
              </span>
              <span className="mt-0.5 block text-sm leading-snug text-[var(--foreground-secondary)]">
                {item.subtitle}
              </span>
            </span>
            <ChevronRight
              className="h-5 w-5 shrink-0 text-[var(--foreground-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent)]"
              aria-hidden="true"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}
