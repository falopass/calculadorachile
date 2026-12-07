import { buildPageMetadata } from '@/lib/seo/metadata';
import { Pagina } from '@/app/tramites/_components/pagina';
import { FICHAS_FINANZAS, FINANZAS } from '../fichas';
import { HerramientasFinanzas } from '../herramientas';

const ficha = FICHAS_FINANZAS.paypal;
export const metadata = buildPageMetadata(ficha);

export default function Page() {
  return (
    <Pagina ficha={{ ...ficha, padres: [FINANZAS] }}>
      <HerramientasFinanzas tipo="paypal" />
      <p className="max-w-3xl leading-relaxed">
        La tarifa comercial estándar de PayPal en Chile es 5,4% + USD 0,30 por pago recibido, pero
        además existe una diferencia cambiaria al pasar tus dólares a pesos chilenos. Ingresa el
        tipo de cambio efectivo que te entrega PayPal o tu plataforma de retiro local (como cuenta
        bancaria chilena o billeteras en convenio) para ver cuánto llegará realmente a tu bolsillo.
      </p>
      <section aria-labelledby="faq-paypal" className="max-w-3xl">
        <h2 id="faq-paypal" className="mb-2 text-2xl font-semibold">
          Preguntas frecuentes
        </h2>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿Por qué el dólar de PayPal suele ser menor al dólar observado?
          </summary>
          <p className="mt-2 leading-relaxed">
            Al convertir USD a CLP dentro de PayPal se aplica un margen por conversión de divisa
            sobre el tipo de cambio mayorista. Si retiras mediante un proveedor externo o cuenta
            local, compara tanto la comisión fija de retiro como el tipo de cambio final ofrecido.
          </p>
        </details>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿Cómo calculo cuánto cobrar si quiero recibir un monto líquido exacto?
          </summary>
          <p className="mt-2 leading-relaxed">
            Con la tarifa de 5,4% + USD 0,30, puedes ajustar el campo «Pago recibido (USD)» hasta
            que el saldo convertido iguale el monto que necesitas, recordando además tu eventual
            retención si emites boleta de honorarios en el SII por servicios al extranjero.
          </p>
        </details>
      </section>
    </Pagina>
  );
}
