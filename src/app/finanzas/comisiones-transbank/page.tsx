import { buildPageMetadata } from '@/lib/seo/metadata';
import { Pagina } from '@/app/tramites/_components/pagina';
import { FICHAS_FINANZAS, FINANZAS } from '../fichas';
import { HerramientasFinanzas } from '../herramientas';

const ficha = FICHAS_FINANZAS.transbank;
export const metadata = buildPageMetadata(ficha);

export default function Page() {
  return (
    <Pagina ficha={{ ...ficha, padres: [FINANZAS] }}>
      <HerramientasFinanzas tipo="transbank" />
      <p className="max-w-3xl leading-relaxed">
        Transbank publica sus tarifas <strong>más 19% de IVA</strong>: por ejemplo, una comisión
        base de 2,35% + IVA representa un descuento efectivo cercano al 2,80% sobre la venta. Los
        valores precargados corresponden a tarifas referenciales para comercios nuevos en Webpay y
        Smart POS, pero puedes reemplazar el porcentaje por el de tu contrato. El cálculo excluye el
        arriendo mensual del terminal POS.
      </p>
      <section aria-labelledby="faq-tbk" className="max-w-3xl">
        <h2 id="faq-tbk" className="mb-2 text-2xl font-semibold">
          Preguntas frecuentes sobre Transbank
        </h2>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿Por qué se aplica una comisión mínima en UF en ventas chicas?
          </summary>
          <p className="mt-2 leading-relaxed">
            Cuando el porcentaje sobre una venta pequeña queda por debajo del piso mínimo en UF
            (0,003515 UF en crédito o 0,00226 UF en débito/prepago, más 19% de IVA), Transbank cobra
            ese mínimo fijo por transacción. Por eso en tickets bajos el porcentaje efectivo sube.
          </p>
        </details>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿El IVA de la comisión Transbank sirve como crédito fiscal?
          </summary>
          <p className="mt-2 leading-relaxed">
            Si tu comercio es contribuyente de IVA (afecto), Transbank emite factura mensual por las
            comisiones cobradas, cuyo 19% de IVA puede revisarse como crédito fiscal con tu
            contador. Si emites solo boletas exentas o de honorarios, ese IVA pasa a ser costo total.
          </p>
        </details>
      </section>
    </Pagina>
  );
}
