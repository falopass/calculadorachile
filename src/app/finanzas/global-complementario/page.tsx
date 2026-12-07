import { buildPageMetadata } from '@/lib/seo/metadata';
import { Pagina } from '@/app/tramites/_components/pagina';
import { FICHAS_FINANZAS, FINANZAS } from '../fichas';
import { HerramientasFinanzas, TablaGlobal } from '../herramientas';

const ficha = FICHAS_FINANZAS.global;
export const metadata = buildPageMetadata(ficha);

export default function Page() {
  return (
    <Pagina ficha={{ ...ficha, padres: [FINANZAS] }}>
      <HerramientasFinanzas tipo="global" />
      <p className="max-w-3xl leading-relaxed">
        La tabla corresponde al artículo 52 de la Ley sobre Impuesto a la Renta para la{' '}
        <strong>Operación Renta AT 2026</strong> (rentas percibidas durante 2025, con UTA de
        diciembre de 2025 igual a $834.504). Ingresa tu base imponible anual consolidada y el
        crédito por Impuesto Único de Segunda Categoría (ya descontado en tus liquidaciones de
        sueldo) para estimar el saldo por pagar o eventual exceso de crédito a revisar en tu
        Formulario 22 del SII.
      </p>
      <TablaGlobal />
      <section aria-labelledby="faq-igc" className="max-w-3xl">
        <h2 id="faq-igc" className="mb-2 text-2xl font-semibold">
          Preguntas frecuentes
        </h2>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿Si solo tuve un empleador con sueldo, debo pagar Global Complementario?
          </summary>
          <p className="mt-2 leading-relaxed">
            En general no: si durante todo el año solo recibiste sueldos de un único empleador, el
            Impuesto Único de Segunda Categoría descontado mes a mes ya cubre tu obligación. Sueles
            reliquidar en Global Complementario cuando tuviste dos empleadores simultáneos, boletas
            de honorarios, retiros o intereses afectos.
          </p>
        </details>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿La tasa marginal se aplica sobre toda mi renta anual?
          </summary>
          <p className="mt-2 leading-relaxed">
            No. El impuesto es progresivo por tramos: las primeras 13,5 UTA quedan exentas (0%) y
            cada peso adicional paga solo la tasa del tramo correspondiente. La columna de rebaja
            del SII ajusta el cálculo para no cobrar la tasa alta sobre los tramos inferiores.
          </p>
        </details>
      </section>
    </Pagina>
  );
}
