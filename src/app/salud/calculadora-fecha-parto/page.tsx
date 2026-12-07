import { buildPageMetadata } from '@/lib/seo/metadata';
import { Pagina } from '@/app/tramites/_components/pagina';
import { FICHAS_SALUD, SALUD } from '../fichas';
import { HerramientasSalud } from '../herramientas';

const ficha = FICHAS_SALUD.parto;
export const metadata = buildPageMetadata(ficha);

export default function Page() {
  return (
    <Pagina
      ficha={{
        ...ficha,
        padres: [SALUD],
        organismo: 'un equipo de salud, según las orientaciones del MINSAL',
      }}
    >
      <HerramientasSalud tipo="parto" />
      <p className="max-w-3xl leading-relaxed">
        La fecha probable de parto (FPP) corresponde a 40 semanas (280 días) desde el primer día de
        tu última regla según la regla de Naegele, o 266 días desde la concepción. Recuerda que es
        solo una referencia: un embarazo de término abarca normalmente entre las semanas 37 y 41, y
        solo una minoría de guaguas nace exactamente el día calculado.
      </p>
      <section aria-labelledby="faq-parto" className="max-w-3xl">
        <h2 id="faq-parto" className="mb-2 text-2xl font-semibold">
          Preguntas frecuentes
        </h2>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿Cómo se calcula el inicio de la licencia prenatal en Chile?
          </summary>
          <p className="mt-2 leading-relaxed">
            En Chile el descanso prenatal legal comienza 6 semanas antes de la fecha probable de
            parto (alrededor de la semana 34 de gestación), y la licencia médica es emitida por tu
            matrona o gineco-obstetra con la FPP confirmada en tus controles.
          </p>
        </details>
      </section>
    </Pagina>
  );
}
