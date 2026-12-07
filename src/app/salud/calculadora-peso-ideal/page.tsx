import { buildPageMetadata } from '@/lib/seo/metadata';
import { Pagina, Tarjetas } from '@/app/tramites/_components/pagina';
import { FICHAS_SALUD, SALUD } from '../fichas';
import { HerramientasSalud } from '../herramientas';

const ficha = FICHAS_SALUD.peso;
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
      <HerramientasSalud tipo="peso" />
      <p className="max-w-3xl leading-relaxed">
        No existe un único «peso ideal» válido para todas las personas de la misma estatura. Aquí
        ves el rango asociado a un IMC adulto de referencia (18,5 a 24,9) junto a las fórmulas
        históricas de Devine y Robinson, creadas originalmente con fines clínicos generales. La masa
        muscular, la edad, la contextura ósea y tus exámenes de salud importan mucho más que un
        número aislado en la balanza.
      </p>
      <Tarjetas
        enlaces={[{ href: '/calculadoras/calculadora-imc', label: 'Calculadora de IMC' }]}
      />
    </Pagina>
  );
}
