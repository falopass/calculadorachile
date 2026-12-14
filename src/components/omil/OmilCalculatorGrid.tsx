'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowRight,
  Briefcase,
  Calculator,
  Clock,
  FileSpreadsheet,
  FileText,
  HeartPulse,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { trackOmilCalculatorClick } from './OmilTracker';
import type { OmilChannel } from '@/lib/omil/metrics';

interface OmilCalcItem {
  slug: string;
  title: string;
  subtitle: string;
  tag: string;
  icon: 'wallet' | 'file' | 'shield' | 'clock' | 'receipt' | 'heart' | 'briefcase' | 'calc';
}

const OMIL_CALCULATORS: readonly OmilCalcItem[] = [
  {
    slug: 'calculadora-sueldo-liquido',
    title: 'Sueldo Líquido 2026',
    subtitle: 'Calcula cuánto recibes en mano (AFP, Fonasa/Isapre, AFC e impuesto) o cuánto bruto pedir en entrevista.',
    tag: 'Más usada',
    icon: 'wallet',
  },
  {
    slug: 'calculadora-finiquito',
    title: 'Finiquito Laboral',
    subtitle: 'Estima indemnización por años de servicio, vacaciones proporcionales, mes de aviso y descuento AFC.',
    tag: 'Desvinculación',
    icon: 'file',
  },
  {
    slug: 'calculadora-seguro-cesantia',
    title: 'Seguro de Cesantía (AFC)',
    subtitle: 'Proyecta tus giros y montos desde tu Cuenta Individual y Fondo Solidario según contrato.',
    tag: 'Cesantía',
    icon: 'shield',
  },
  {
    slug: 'calculadora-sueldo-part-time',
    title: 'Sueldo Part-Time',
    subtitle: 'Sueldo proporcional para jornadas de 20 a 30 horas semanales ajustado a la jornada vigente de 42 h.',
    tag: 'Jornada parcial',
    icon: 'clock',
  },
  {
    slug: 'calculadora-boleta-honorarios',
    title: 'Boleta de Honorarios',
    subtitle: 'Calcula retención vigente 15,25% (2026) y el cambio legal a 16% desde enero 2027.',
    tag: 'Independientes',
    icon: 'receipt',
  },
  {
    slug: 'calculadora-licencia-medica',
    title: 'Licencia Médica',
    subtitle: 'Revisa los días de carencia y estima el monto del subsidio por incapacidad laboral.',
    tag: 'Salud laboral',
    icon: 'heart',
  },
  {
    slug: 'calculadora-horas-extra',
    title: 'Horas Extra y Feriados',
    subtitle: 'Calcula el valor hora ordinaria y el recargo mínimo del 50% según el Código del Trabajo.',
    tag: 'Remuneraciones',
    icon: 'calc',
  },
  {
    slug: 'calculadora-subsidio-unificado-empleo',
    title: 'Subsidio al Empleo y Bonos',
    subtitle: 'Revisa requisitos y montos estimados para incentivos estatales al empleo formal.',
    tag: 'Beneficios',
    icon: 'briefcase',
  },
];

function IconFor({ kind }: { kind: OmilCalcItem['icon'] }) {
  const cls = 'h-5 w-5 text-[var(--accent)]';
  switch (kind) {
    case 'wallet': return <Wallet className={cls} aria-hidden="true" />;
    case 'file': return <FileText className={cls} aria-hidden="true" />;
    case 'shield': return <ShieldCheck className={cls} aria-hidden="true" />;
    case 'clock': return <Clock className={cls} aria-hidden="true" />;
    case 'receipt': return <FileSpreadsheet className={cls} aria-hidden="true" />;
    case 'heart': return <HeartPulse className={cls} aria-hidden="true" />;
    case 'briefcase': return <Briefcase className={cls} aria-hidden="true" />;
    default: return <Calculator className={cls} aria-hidden="true" />;
  }
}

export default function OmilCalculatorGrid({ partner }: { partner: string }) {
  const searchParams = useSearchParams();
  const medium = searchParams?.get('utm_medium');
  const channel: OmilChannel =
    medium === 'qr' ? 'qr' : medium === 'redes' || medium === 'social' ? 'redes' : 'directo';

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {OMIL_CALCULATORS.map((item) => (
        <Link
          key={item.slug}
          href={`/calculadoras/${item.slug}`}
          onClick={() => trackOmilCalculatorClick(partner, channel, item.slug)}
          className="group flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-xs)] transition-all hover:border-[var(--accent)] hover:shadow-[var(--shadow-md)]"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-muted)]">
                <IconFor kind={item.icon} />
              </span>
              <span className="rounded-full bg-[var(--surface-muted)] px-2.5 py-0.5 text-xs font-medium text-[var(--foreground-secondary)]">
                {item.tag}
              </span>
            </div>
            <h2 className="mt-3.5 text-base font-semibold text-[var(--foreground)] group-hover:text-[var(--accent)]">
              {item.title}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--foreground-secondary)]">
              {item.subtitle}
            </p>
          </div>
          <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)]">
            Abrir calculadora
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </span>
        </Link>
      ))}
    </div>
  );
}
