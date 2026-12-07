import { buildPageMetadata } from '@/lib/seo/metadata';
import { Pagina } from '@/app/tramites/_components/pagina';
import { FICHAS_SALUD, SALUD } from '../fichas';
import { HerramientasSalud } from '../herramientas';

const ficha = FICHAS_SALUD.sueno;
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
      <HerramientasSalud tipo="sueno" />
      <p className="max-w-3xl leading-relaxed">
        Cada ciclo de sueño dura en promedio unos 90 minutos y la calculadora suma 15 minutos
        estimados para quedarte dormido. En la práctica los ciclos varían de una persona a otra, así
        que toma estas horas como una guía práctica para evitar despertar en medio del sueño
        profundo y prioriza dormir las horas totales que necesitas (habitualmente entre 7 y 9 horas
        en adultos).
      </p>
    </Pagina>
  );
}
