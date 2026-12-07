import { buildPageMetadata } from '@/lib/seo/metadata';
import { Pagina } from '@/app/tramites/_components/pagina';
import { FICHAS_SALUD, SALUD } from '../fichas';
import { HerramientasSalud } from '../herramientas';

const ficha = FICHAS_SALUD.embarazo;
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
      <HerramientasSalud tipo="embarazo" />
      <p className="max-w-3xl leading-relaxed">
        En obstetricia el embarazo se mide en semanas cumplidas y días (por ejemplo, 14 semanas y 3
        días) a partir del primer día de tu última menstruación (FUM). Si conoces el día de
        concepción, sumamos 14 días para expresarlo en la misma escala clínica; y si ya tienes una
        ecografía precoz, ingresa la edad gestacional que figura en el informe, que es la referencia
        más precisa usada en controles prenatales en Chile.
      </p>
      <section aria-labelledby="faq-embarazo" className="max-w-3xl">
        <h2 id="faq-embarazo" className="mb-2 text-2xl font-semibold">
          Preguntas frecuentes
        </h2>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿Qué fecha manda si mi FUM no coincide con la ecografía?
          </summary>
          <p className="mt-2 leading-relaxed">
            Cuando tus ciclos son irregulares o existe diferencia relevante entre la FUM y la
            ecografía del primer trimestre (11 a 14 semanas), tu matrona o gineco-obstetra suele
            ajustar la edad gestacional usando la ecografía precoz, que es la más exacta.
          </p>
        </details>
        <details className="border-b border-slate-200 py-3">
          <summary className="min-h-6 cursor-pointer font-medium">
            ¿Cuándo debo pedir mi primer control prenatal en el CESFAM?
          </summary>
          <p className="mt-2 leading-relaxed">
            Apenas tengas un test positivo o sospecha fundada de embarazo: lo recomendable en la
            Guía Perinatal del MINSAL es ingresar al control prenatal antes de la semana 14 para
            tomar exámenes iniciales y programar a tiempo la primera ecografía.
          </p>
        </details>
      </section>
    </Pagina>
  );
}
