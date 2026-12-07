import { buildPageMetadata } from '@/lib/seo/metadata';
import { Pagina } from '@/app/tramites/_components/pagina';
import { FICHAS_SALUD, SALUD } from '../fichas';
import { HerramientasSalud } from '../herramientas';

const ficha = FICHAS_SALUD.deficit;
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
      <HerramientasSalud tipo="deficit" />
      <p className="max-w-3xl leading-relaxed">
        Calculamos tu gasto basal y de mantenimiento con la ecuación Mifflin–St Jeor ajustada por
        nivel de actividad. Por seguridad, la herramienta está pensada para adultos y evita bajar
        del gasto en reposo estimado: un déficit moderado (por ejemplo, 300 a 500 kcal diarias)
        suele ser más sostenible que recortes bruscos. Si estás embarazada, en lactancia, tienes
        antecedentes de trastornos de la conducta alimentaria o una condición médica, define tu plan
        junto a un nutricionista o médico.
      </p>
    </Pagina>
  );
}
