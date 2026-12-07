import { BONOS_PAD, PAD_FUENTES, PAD_VIGENCIA } from '@/data/bonos-pad-fonasa';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { Pagina } from '@/app/tramites/_components/pagina';
import { CatalogoPAD, SimuladorCatalogoPAD } from './catalogo';

const ficha = {
  path: '/bono-pad',
  title: 'Bono PAD Fonasa: catálogo y copagos',
  description: `Consulta el copago fijo de las ${BONOS_PAD.length} prestaciones Bono PAD Fonasa 2026 y simula cuánto pagarías de pie y cuota con el Préstamo de Salud.`,
  organismo: 'Fonasa',
  fuentes: PAD_FUENTES,
  vigencia: PAD_VIGENCIA,
};

export const metadata = buildPageMetadata(ficha);

export default function BonoPadPage() {
  return (
    <Pagina ficha={ficha}>
      <section aria-labelledby="prestamo-pad">
        <h2 id="prestamo-pad" className="mb-2 text-2xl font-semibold">
          Simular copago y préstamo Fonasa
        </h2>
        <p className="mb-4 max-w-3xl leading-relaxed">
          El Bono PAD (Pago Asociado a Diagnóstico) te permite atenderte en clínicas privadas en
          convenio sabiendo el precio exacto desde antes de operarte. Elige una prestación para ver
          su copago fijo 2026 y simular cuotas con el Préstamo de Salud de Fonasa.
        </p>
        <SimuladorCatalogoPAD />
      </section>
      <CatalogoPAD />
      <section aria-labelledby="faq-pad-hub" className="max-w-3xl">
        <h2 id="faq-pad-hub" className="mb-2 text-2xl font-semibold">
          Preguntas frecuentes sobre el Bono PAD
        </h2>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿Puedo usar Bono PAD si estoy en Fonasa tramo A?
          </summary>
          <p className="mt-2 leading-relaxed">
            No. El tramo A cuenta con atención gratuita en la red pública (hospitales y CESFAM)
            mediante Copago Cero, pero no accede a Modalidad Libre Elección ni a Bono PAD. El PAD es
            exclusivo para titulares y cargas legales de los tramos B, C y D.
          </p>
        </details>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿Qué cubre el precio del Bono PAD y qué queda fuera?
          </summary>
          <p className="mt-2 leading-relaxed">
            Cubre la cirugía o procedimiento completo: honorarios médicos, derecho a pabellón, días
            cama, medicamentos, insumos básicos y controles postoperatorios habituales (hasta 15
            días tras el alta en la mayoría de los PAD quirúrgicos). Quedan fuera insumos excluidos
            en el arancel (como lentes intraoculares en cataratas o ciertas prótesis) y exámenes
            previos a la cirugía.
          </p>
        </details>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿Cómo funciona el Préstamo de Salud de Fonasa para pagar el copago?
          </summary>
          <p className="mt-2 leading-relaxed">
            Para las prestaciones que admiten préstamo, Fonasa puede financiar hasta el 85% del
            copago (y hasta el 100% en el PAD de Parto). El descuento se pacta en cuotas mensuales
            que no pueden superar el 10% de tus ingresos, cumpliendo requisitos de cotizaciones y
            codeudor solidario según las condiciones vigentes de Fonasa.
          </p>
        </details>
      </section>
    </Pagina>
  );
}
