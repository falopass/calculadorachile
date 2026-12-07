import { buildPageMetadata } from '@/lib/seo/metadata';
import { Pagina } from '../_components/pagina';
import { HerramientasTramites } from '../herramientas';

const ficha = {
  path: '/tramites/bono-control-nino-sano',
  title: 'Calculadora de Bono por Control Niño Sano',
  description:
    'Estima el pago mensual para niños y niñas menores de 6 años del Subsistema Chile Seguridades y Oportunidades.',
  organismo: 'el Ministerio de Desarrollo Social y Familia',
  vigencia: 'Ficha oficial actualizada el 28 de septiembre de 2026',
  padres: [{ href: '/tramites', label: 'Trámites' }],
  fuentes: [
    {
      label: 'Ventanilla Única Social · Bono Control Niño Sano',
      href: 'https://www.ventanillaunicasocial.gob.cl/ficha/325/bono-control-nino-sano',
    },
    {
      label: 'ChileAtiende · Requisitos del bono',
      href: 'https://www.chileatiende.gob.cl/fichas/20073-bono-control-de-nino-sano',
    },
  ],
};

export const metadata = buildPageMetadata(ficha);

export default function Page() {
  return (
    <Pagina ficha={ficha}>
      <HerramientasTramites tipo="control" />
      <p className="max-w-3xl leading-relaxed">
        Este aporte entrega $10.000 mensuales (hasta por 24 meses) por cada niño o niña menor de 6
        años al 31 de marzo del año respectivo, dentro de familias participantes de Chile
        Seguridades y Oportunidades. No se postula: el pago se suma automáticamente al Bono de
        Protección y al Bono Base Familiar (en CuentaRUT o pago presencial en BancoEstado / Caja Los
        Héroes), siempre que acredites el control sano al día en tu municipalidad.
      </p>
      <section aria-labelledby="faq-nino-sano" className="max-w-3xl">
        <h2 id="faq-nino-sano" className="mb-2 text-2xl font-semibold">
          Preguntas frecuentes
        </h2>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿Cómo acredito que el control niño sano está al día?
          </summary>
          <p className="mt-2 leading-relaxed">
            Debes presentar el carné de control de salud del niño o niña en la oficina social de tu
            municipalidad, dentro de los plazos que te indique tu programa de acompañamiento.
          </p>
        </details>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿Puedo recibir este bono solo por atenderme en el CESFAM?
          </summary>
          <p className="mt-2 leading-relaxed">
            No basta con llevar los controles al día: la familia debe formar parte activa del
            Subsistema Chile Seguridades y Oportunidades y estar recibiendo el Bono de Protección y
            el Bono Base Familiar.
          </p>
        </details>
      </section>
    </Pagina>
  );
}
