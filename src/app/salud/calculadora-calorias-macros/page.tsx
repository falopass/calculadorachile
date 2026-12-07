import { buildPageMetadata } from '@/lib/seo/metadata';
import { Pagina } from '@/app/tramites/_components/pagina';
import { FICHAS_SALUD, SALUD } from '../fichas';
import { HerramientasSalud } from '../herramientas';

const ficha = FICHAS_SALUD.macros;
export const metadata = buildPageMetadata(ficha);

export default function Page() {
  return (
    <Pagina
      ficha={{
        ...ficha,
        padres: [SALUD],
        organismo: 'un equipo de salud, según las orientaciones de la OMS',
      }}
    >
      <HerramientasSalud tipo="macros" />
      <p className="max-w-3xl leading-relaxed">
        La distribución orientativa reparte las calorías diarias en 25% proteínas (4 kcal/g), 45%
        carbohidratos (4 kcal/g) y 30% grasas (9 kcal/g), a partir de tu gasto energético estimado
        con la ecuación de Mifflin–St Jeor. Según tu entrenamiento, salud metabólica o metas, un
        nutricionista puede ajustar estos porcentajes a tu realidad sin caer en restricciones
        extremas.
      </p>
    </Pagina>
  );
}
