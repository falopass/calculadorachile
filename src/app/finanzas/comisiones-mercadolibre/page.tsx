import { buildPageMetadata } from '@/lib/seo/metadata';
import { Pagina } from '@/app/tramites/_components/pagina';
import { FICHAS_FINANZAS, FINANZAS } from '../fichas';
import { HerramientasFinanzas } from '../herramientas';

const ficha = FICHAS_FINANZAS.mercadoLibre;
export const metadata = buildPageMetadata(ficha);

export default function Page() {
  return (
    <Pagina ficha={{ ...ficha, padres: [FINANZAS] }}>
      <HerramientasFinanzas tipo="mercadoLibre" />
      <p className="max-w-3xl leading-relaxed">
        Ingresa el porcentaje de comisión de tu categoría (Clásica o Premium) según el simulador
        oficial de Mercado Libre Chile. En productos bajo el umbral de envío gratis ($19.990 de
        referencia), Mercado Envíos 2 solo suma cargo fijo cuando operas con Flex. Activa la casilla
        de IVA si tus tasas ingresadas no incluyen el 19%.
      </p>
      <section aria-labelledby="faq-ml" className="max-w-3xl">
        <h2 id="faq-ml" className="mb-2 text-2xl font-semibold">
          Preguntas frecuentes
        </h2>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿Cuándo conviene publicar en Premium en vez de Clásica?
          </summary>
          <p className="mt-2 leading-relaxed">
            Premium cobra una comisión más alta, pero ofrece mayor exposición y cuotas sin interés
            para tus compradores. Compara el neto de ambas columnas: si tu margen aguanta la
            diferencia, suele ayudar a cerrar ventas de ticket medio o alto.
          </p>
        </details>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿Desde qué precio asume el vendedor el envío gratis?
          </summary>
          <p className="mt-2 leading-relaxed">
            En publicaciones nuevas desde $19.990 el envío gratis suele ser obligatorio con aporte
            del vendedor (el monto exacto depende de tu reputación, peso volumétrico y categoría).
            Puedes editar el umbral y el costo de envío para calzarlo con tu publicación real.
          </p>
        </details>
      </section>
    </Pagina>
  );
}
