import { buildPageMetadata } from '@/lib/seo/metadata';
import { Pagina, Tarjetas } from '@/app/tramites/_components/pagina';
import { FICHAS_FINANZAS, FINANZAS } from '../fichas';
import { HerramientasFinanzas } from '../herramientas';

const ficha = FICHAS_FINANZAS.aduana;
export const metadata = buildPageMetadata(ficha);

export default function Page() {
  return (
    <Pagina ficha={{ ...ficha, padres: [FINANZAS] }}>
      <HerramientasFinanzas tipo="aduana" />
      <div className="max-w-3xl space-y-3 leading-relaxed">
        <p>
          Con la entrada en vigencia de la{' '}
          <strong>Ley 21.713 (Ley de Cumplimiento Tributario)</strong> el 25 de octubre de 2025, se
          eliminó la antigua exención de USD 41: hoy{' '}
          <strong>todas las compras de bienes desde el extranjero pagan 19% de IVA</strong>, sin
          importar si cuestan USD 5 o USD 400.
        </p>
        <p>
          Para compras remotas de <strong>hasta USD 500</strong> en plataformas inscritas en el SII
          (como AliExpress, Shein, Temu o Amazon), la tienda cobra el 19% de IVA directamente al
          pagar y el paquete queda exento del arancel aduanero del 6%, pasando más rápido por
          Aduanas. Si la tienda no está inscrita en el SII, el cobro se hace al llegar a Chile
          (donde el courier o CorreosChile además puede sumar cargos de desaduanamiento o
          almacenaje). Sobre <strong>USD 500</strong> rige el régimen general: 6% de derecho ad
          valorem sobre el valor CIF (salvo tratado de libre comercio con certificado de origen) más
          19% de IVA sobre la suma de CIF y arancel.
        </p>
      </div>
      <section aria-labelledby="faq-aduana" className="max-w-3xl">
        <h2 id="faq-aduana" className="mb-2 text-2xl font-semibold">
          Preguntas frecuentes sobre Aduana e IVA 19%
        </h2>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿Todavía existe el límite libre de impuestos de 41 dólares?
          </summary>
          <p className="mt-2 leading-relaxed">
            No. La Ley 21.713 eliminó la franquicia de USD 41 a partir del 25 de octubre de 2025.
            Desde esa fecha toda compra internacional paga el 19% de IVA en Chile.
          </p>
        </details>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿Si AliExpress, Shein o Amazon ya me cobró el 19% de IVA, me volverán a cobrar en
            Aduanas?
          </summary>
          <p className="mt-2 leading-relaxed">
            No debería existir doble cobro en compras elegibles de hasta USD 500 cuando el comercio
            está inscrito en el SII y acredita el pago del IVA en el envío. Conserva siempre tu
            comprobante o boleta digital donde aparezca desglosado el IVA chileno pagado.
          </p>
        </details>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿El flete y el seguro cuentan para el tope de USD 500?
          </summary>
          <p className="mt-2 leading-relaxed">
            Solo cuentan cuando la misma plataforma o vendedor remoto los cobra en la operación de
            compra. Si contratas el flete o el seguro por separado, no se suman al tope de USD 500
            del régimen de plataforma inscrita, aunque sí integran el valor CIF cuando corresponde
            aplicar el régimen general de Aduanas. Además, los couriers privados pueden cobrar
            tarifas propias de gestión aduanera aparte de los impuestos fiscales.
          </p>
        </details>
      </section>
      <Tarjetas
        enlaces={[
          {
            href: '/calculadoras/calculadora-compras-internacionales',
            label: 'Calculadora de compras internacionales',
          },
        ]}
      />
    </Pagina>
  );
}
