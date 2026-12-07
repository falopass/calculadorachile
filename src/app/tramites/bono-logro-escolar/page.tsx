import { buildPageMetadata } from '@/lib/seo/metadata';
import { Pagina } from '../_components/pagina';
import { HerramientasTramites } from '../herramientas';

const ficha = {
  path: '/tramites/bono-logro-escolar',
  title: 'Calculadora de Bono Logro Escolar',
  description:
    'Estima el pago 2026 según el curso, la edad, el rendimiento y el requisito socioeconómico informado por el Ministerio.',
  organismo: 'el Ministerio de Desarrollo Social y Familia',
  vigencia: 'Montos del pago 2026',
  padres: [{ href: '/tramites', label: 'Trámites' }],
  fuentes: [
    {
      label: 'MDSF · Bono Logro Escolar 2026',
      href: 'https://www.midesof.gob.cl/mas-de-277-mil-estudiantes-recibieron-el-bono-logro-escolar-2026/',
    },
    {
      label: 'MDSF · Consulta de beneficiarios',
      href: 'https://bonologroescolar.ministeriodesarrollosocial.gob.cl/consulta',
    },
  ],
};

export const metadata = buildPageMetadata(ficha);

export default function Page() {
  return (
    <Pagina ficha={ficha}>
      <HerramientasTramites tipo="logro" />
      <p className="max-w-3xl leading-relaxed">
        El Bono Logro Escolar no requiere postulación: el Ministerio de Desarrollo Social y Familia
        cruza los promedios de notas del año escolar anterior con la información socioeconómica al
        31 de marzo del año previo al pago. Para 2026 entrega $85.057 al primer 15% de mejor
        rendimiento de la promoción y $51.036 al segundo 15% (entre 15% y 30%). Ten presente que
        figurar en el tramo 40% del RSH no garantiza estar dentro del 30% más vulnerable exigido por
        la ley.
      </p>
      <section aria-labelledby="faq-logro" className="max-w-3xl">
        <h2 id="faq-logro" className="mb-2 text-2xl font-semibold">
          Preguntas frecuentes
        </h2>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿Cómo se cobra el Bono Logro Escolar?
          </summary>
          <p className="mt-2 leading-relaxed">
            Se deposita automáticamente en la CuentaRUT de BancoEstado de la persona cobradora
            asignada al hogar. Si no tiene cuenta activa, el sistema gestiona su apertura sin costo
            para retirar el dinero.
          </p>
        </details>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿Qué pasa si hay más de un estudiante destacado en la misma familia?
          </summary>
          <p className="mt-2 leading-relaxed">
            El beneficio es acumulativo por estudiante: si dos o más integrantes del hogar cumplen
            los requisitos de edad, curso y rendimiento, los montos se suman en el pago familiar.
          </p>
        </details>
      </section>
    </Pagina>
  );
}
