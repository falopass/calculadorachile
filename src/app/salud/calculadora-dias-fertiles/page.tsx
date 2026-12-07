import { buildPageMetadata } from '@/lib/seo/metadata';
import { Pagina } from '@/app/tramites/_components/pagina';
import { FICHAS_SALUD, SALUD } from '../fichas';
import { HerramientasSalud } from '../herramientas';

const ficha = FICHAS_SALUD.fertilidad;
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
      <HerramientasSalud tipo="fertilidad" />
      <p className="max-w-3xl leading-relaxed">
        La ventana fértil abarca los cinco días previos a la ovulación estimada y el mismo día de
        la ovulación, ya que los espermatozoides pueden sobrevivir varios días en el tracto
        reproductor. Incluso en ciclos regulares la ovulación puede adelantarse o atrasarse por
        estrés, viajes o cambios hormonales: <strong>no uses esta estimación como método
        anticonceptivo</strong>. Si buscas asesoría sobre fertilidad o anticoncepción, consulta con
        tu matrona o ginecólogo en CESFAM o consulta privada.
      </p>
    </Pagina>
  );
}
