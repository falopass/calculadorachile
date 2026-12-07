import { buildPageMetadata } from '@/lib/seo/metadata';
import { Pagina } from '@/app/tramites/_components/pagina';
import { FICHAS_SALUD, SALUD } from '../fichas';
import { HerramientasSalud } from '../herramientas';

const ficha = FICHAS_SALUD.mascota;
export const metadata = buildPageMetadata(ficha);

export default function Page() {
  return (
    <Pagina ficha={{ ...ficha, padres: [SALUD], organismo: 'un profesional veterinario' }}>
      <HerramientasSalud tipo="mascota" />
      <p className="max-w-3xl leading-relaxed">
        El viejo mito de «multiplicar por 7» no refleja cómo envejecen los animales: perros y gatos
        maduran muy rápido durante sus dos primeros años de vida y luego avanzan de forma más pareja.
        En perros mostramos el modelo epigenético desarrollado en labradores junto a una equivalencia
        orientativa por tamaño (las razas gigantes envejecen más rápido que las pequeñas); en gatos
        se calcula 15 años humanos al primer año, 24 al segundo y 4 por cada año siguiente.
      </p>
      <p className="max-w-3xl text-sm leading-relaxed text-slate-700">
        Recuerda mantener al día sus vacunas, desparasitación y la inscripción con microchip en el
        Registro Nacional de Mascotas (Ley de Tenencia Responsable / Ley Cholito).
      </p>
    </Pagina>
  );
}
