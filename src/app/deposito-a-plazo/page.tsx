import { BANCOS_DAP, CMF_DAP, REVISION_DAP } from '@/data/bancos-dap';
import { Pagina, Tarjetas } from '@/app/tramites/_components/pagina';
import { buildPageMetadata } from '@/lib/seo/metadata';
import { SimuladorDAP } from './simulador';

const ficha = {
  path: '/deposito-a-plazo',
  title: 'Simulador de depósito a plazo por banco',
  description:
    'Compara el rendimiento de una cotización a plazo fijo en pesos o UF. Ingresa la tasa ofrecida y el plazo.',
  fuentes: [
    CMF_DAP,
    {
      label: 'Ley General de Bancos · artículos 144, 145 y 150',
      href: 'https://www.bcn.cl/leychile/navegar?idNorma=83135',
    },
  ],
  vigencia: REVISION_DAP,
  organismo: 'la entidad financiera',
};

export const metadata = buildPageMetadata(ficha);

export default function DepositoPage() {
  return (
    <Pagina ficha={ficha}>
      <SimuladorDAP />
      <div className="max-w-3xl space-y-3 leading-relaxed">
        <p>
          <strong>Tasas referenciales:</strong> los bancos en Chile actualizan sus tasas de depósito
          a plazo a diario según la Tasa de Política Monetaria (TPM) del Banco Central, el monto y
          el canal digital o sucursal. Por eso aquí ingresas la tasa exacta que te ofrece tu banco
          hoy para calcular el rescate exacto sin distorsiones.
        </p>
        <p>
          Por norma general en Chile, el plazo mínimo es de <strong>7 días</strong> en depósitos en
          pesos (no reajustables) y de <strong>90 días</strong> en depósitos en UF (reajustables).
          Los depósitos a plazo nominativos de personas naturales en bancos fiscalizados por la CMF
          cuentan con Garantía Estatal del 100% del capital, reajustes e intereses elegibles, con
          tope de 200 UF por persona en cada institución y 400 UF por persona en todo el sistema
          financiero durante el año calendario, conforme a los artículos 144, 145 y 150 de la Ley
          General de Bancos.
        </p>
      </div>
      <Tarjetas
        enlaces={BANCOS_DAP.map(({ slug, nombre, detalle }) => ({
          href: `/deposito-a-plazo/${slug}`,
          label: nombre,
          descripcion: detalle,
        }))}
      />
      <section aria-labelledby="faq-dap" className="max-w-3xl">
        <h2 id="faq-dap" className="mb-2 text-2xl font-semibold">
          Preguntas frecuentes sobre depósitos a plazo
        </h2>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿Qué diferencia hay entre tasa base 30 días y tasa anual (360 días)?
          </summary>
          <p className="mt-2 leading-relaxed">
            En Chile es habitual que los bancos muestren la tasa de los DAP en pesos en base mensual
            (30 días, por ejemplo 0,42% mensual) y los DAP en UF en base anual (360 días, por
            ejemplo UF + 1,5% anual). Selecciona en el simulador la misma base que informa tu banco.
          </p>
        </details>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿Conviene más un depósito a plazo fijo o renovable?
          </summary>
          <p className="mt-2 leading-relaxed">
            El depósito fijo termina en la fecha pactada y te deposita capital e intereses en tu
            cuenta; si no lo cobras, deja de ganar intereses. El renovable se vuelve a invertir
            automáticamente a la tasa vigente ese día si no lo rescatas dentro de la ventana de
            aviso (habitualmente 3 días hábiles desde el vencimiento).
          </p>
        </details>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿Los intereses de un depósito a plazo pagan impuestos en Chile?
          </summary>
          <p className="mt-2 leading-relaxed">
            Solo tributa el interés real positivo (es decir, lo que supera la variación del IPC en
            el año), y existen franquicias tributarias para personas naturales bajo ciertos topes
            anuales (Art. 57 de la Ley sobre Impuesto a la Renta). El SII suele prellenar esa
            información en tu propuesta de Operación Renta.
          </p>
        </details>
      </section>
    </Pagina>
  );
}
